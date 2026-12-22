<?php
/**
 * MJ Fabrication — Zybra-style Quotations, Invoices, Challans, Vendor Bills & Payments API
 * GET    /api/finance.php?type=all|quotation|invoice|challan|vendor_bill
 * GET    /api/finance.php?id=X                        -> Single document + items + payments
 * POST   /api/finance.php                             -> Create document (server-side GST calc)
 * POST   /api/finance.php?action=convert              -> Convert quotation -> invoice / challan
 * POST   /api/finance.php?action=record_payment       -> Record client receipt / vendor payout
 * DELETE /api/finance.php?action=delete_payment&id=X  -> Delete payment & recalculate status
 * PUT    /api/finance.php?id=X                        -> Update document status / items
 * DELETE /api/finance.php?id=X                        -> Delete document
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_require_auth();
$pdo = mj_db();
$method = mj_method();
$action = trim((string) ($_GET['action'] ?? ''));

if ($method === 'GET' && !empty($_GET['id'])) {
    $id = (int) $_GET['id'];
    $stmt = $pdo->prepare('
        SELECT d.*, p.name AS party_name, p.company_name AS party_company,
               p.phone AS party_phone, p.email AS party_email, p.gstin AS party_gstin,
               p.state_code AS party_state_code, p.address AS party_address
        FROM documents d
        JOIN parties p ON p.id = d.party_id
        WHERE d.id = ?
    ');
    $stmt->execute([$id]);
    $doc = $stmt->fetch();
    if (!$doc) {
        mj_json(['success' => false, 'error' => 'Document not found.'], 404);
    }

    $iStmt = $pdo->prepare('SELECT * FROM document_items WHERE document_id = ? ORDER BY sort_order ASC, id ASC');
    $iStmt->execute([$id]);
    $doc['items'] = $iStmt->fetchAll();

    $payStmt = $pdo->prepare('SELECT * FROM payments WHERE document_id = ? ORDER BY payment_date DESC, id DESC');
    $payStmt->execute([$id]);
    $doc['payments'] = $payStmt->fetchAll();

    mj_json(['success' => true, 'data' => $doc]);
}

if ($method === 'GET') {
    $type = trim((string) ($_GET['type'] ?? 'all'));
    $sql = '
        SELECT d.*, p.name AS party_name, p.company_name AS party_company, p.phone AS party_phone
        FROM documents d
        JOIN parties p ON p.id = d.party_id
    ';
    $params = [];
    if (in_array($type, ['quotation', 'invoice', 'challan', 'vendor_bill'], true)) {
        $sql .= ' WHERE d.doc_type = ?';
        $params[] = $type;
    }
    $sql .= ' ORDER BY d.doc_date DESC, d.id DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
}

if ($method === 'POST' && $action === 'record_payment') {
    $b = mj_input();
    $partyId = (int) ($b['party_id'] ?? 0);
    $docId = !empty($b['document_id']) ? (int) $b['document_id'] : null;
    $amount = round((float) ($b['amount'] ?? 0), 2);
    $direction = ($b['direction'] ?? 'in') === 'out' ? 'out' : 'in';
    $date = trim((string) ($b['payment_date'] ?? date('Y-m-d')));
    $mode = in_array($b['payment_mode'] ?? '', ['cash', 'upi', 'bank', 'cheque'], true) ? $b['payment_mode'] : 'bank';
    $ref = trim((string) ($b['reference_no'] ?? ''));
    $notes = trim((string) ($b['notes'] ?? ''));

    if ($partyId <= 0 || $amount <= 0) {
        mj_json(['success' => false, 'error' => 'Party and positive amount are required.'], 422);
    }

    $pdo->beginTransaction();
    try {
        if ($docId) {
            $dStmt = $pdo->prepare('SELECT party_id, doc_type FROM documents WHERE id = ?');
            $dStmt->execute([$docId]);
            $doc = $dStmt->fetch();
            if ($doc) {
                $partyId = (int) $doc['party_id'];
                $direction = $doc['doc_type'] === 'vendor_bill' ? 'out' : 'in';
            }
        }

        $ins = $pdo->prepare('
            INSERT INTO payments (party_id, document_id, direction, amount, payment_date, payment_mode, reference_no, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $ins->execute([$partyId, $docId, $direction, $amount, $date, $mode, $ref, $notes]);
        $payId = (int) $pdo->lastInsertId();

        if ($docId) {
            mj_sync_document_payment_status($pdo, $docId);
        }
        $pdo->commit();
        mj_json(['success' => true, 'id' => $payId], 201);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mj_json(['success' => false, 'error' => 'Could not record payment.'], 500);
    }
}

if ($method === 'DELETE' && $action === 'delete_payment') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Payment ID required.'], 422);
    }
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT document_id FROM payments WHERE id = ?');
        $stmt->execute([$id]);
        $docId = $stmt->fetchColumn();
        $pdo->prepare('DELETE FROM payments WHERE id = ?')->execute([$id]);
        if ($docId) {
            mj_sync_document_payment_status($pdo, (int) $docId);
        }
        $pdo->commit();
        mj_json(['success' => true]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mj_json(['success' => false, 'error' => 'Failed to delete payment.'], 500);
    }
}

if ($method === 'POST' && $action === 'convert') {
    $b = mj_input();
    $sourceId = (int) ($b['source_id'] ?? 0);
    $targetType = in_array($b['target_type'] ?? '', ['invoice', 'challan'], true) ? $b['target_type'] : 'invoice';
    $docDate = trim((string) ($b['doc_date'] ?? date('Y-m-d')));

    $pdo->beginTransaction();
    try {
        $sStmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
        $sStmt->execute([$sourceId]);
        $src = $sStmt->fetch();
        if (!$src) {
            $pdo->rollBack();
            mj_json(['success' => false, 'error' => 'Source document not found.'], 404);
        }
        $seq = mj_next_doc_number($pdo, $targetType, $docDate);
        $newStatus = $targetType === 'invoice' ? 'unpaid' : 'sent';

        $ins = $pdo->prepare('
            INSERT INTO documents (
              doc_type, doc_number, financial_year, party_id, doc_date, due_date,
              place_of_supply, is_interstate, subtotal, discount_total, taxable_total,
              cgst_total, sgst_total, igst_total, round_off, grand_total, paid_amount,
              status, converted_from_id, site_name, notes, terms
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ');
        $ins->execute([
            $targetType, $seq['number'], $seq['fy'], $src['party_id'], $docDate,
            date('Y-m-d', strtotime($docDate . ' +15 days')),
            $src['place_of_supply'], $src['is_interstate'], $src['subtotal'], $src['discount_total'],
            $src['taxable_total'], $src['cgst_total'], $src['sgst_total'], $src['igst_total'],
            $src['round_off'], $src['grand_total'], 0.0, $newStatus, $sourceId,
            $src['site_name'], $src['notes'], $src['terms'],
        ]);
        $newId = (int) $pdo->lastInsertId();

        $iStmt = $pdo->prepare('SELECT * FROM document_items WHERE document_id = ? ORDER BY sort_order ASC');
        $iStmt->execute([$sourceId]);
        $copyItem = $pdo->prepare('
            INSERT INTO document_items (document_id, material_id, item_name, description, hsn_code, quantity, unit, rate, discount_percent, taxable_amount, gst_rate, tax_amount, total_amount, sort_order)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ');
        foreach ($iStmt->fetchAll() as $it) {
            $copyItem->execute([
                $newId, $it['material_id'], $it['item_name'], $it['description'], $it['hsn_code'],
                $it['quantity'], $it['unit'], $it['rate'], $it['discount_percent'], $it['taxable_amount'],
                $it['gst_rate'], $it['tax_amount'], $it['total_amount'], $it['sort_order'],
            ]);
        }

        if ($src['doc_type'] === 'quotation') {
            $pdo->prepare('UPDATE documents SET status = "converted" WHERE id = ?')->execute([$sourceId]);
        }

        $pdo->commit();
        mj_json(['success' => true, 'id' => $newId, 'doc_number' => $seq['number']], 201);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mj_json(['success' => false, 'error' => 'Conversion failed.'], 500);
    }
}

if ($method === 'POST') {
    $b = mj_input();
    $docType = in_array($b['doc_type'] ?? '', ['quotation', 'invoice', 'challan', 'vendor_bill'], true)
        ? $b['doc_type']
        : 'quotation';
    $partyId = (int) ($b['party_id'] ?? 0);
    $docDate = trim((string) ($b['doc_date'] ?? date('Y-m-d')));
    $dueDate = trim((string) ($b['due_date'] ?? '')) ?: date('Y-m-d', strtotime($docDate . ' +15 days'));
    $rawItems = is_array($b['items'] ?? null) ? $b['items'] : [];

    if ($partyId <= 0 || count($rawItems) === 0) {
        mj_json(['success' => false, 'error' => 'Party and at least one line item are required.'], 422);
    }

    $companyState = (string) ($pdo->query('SELECT state_code FROM company_profile WHERE id = 1')->fetchColumn() ?: '24');
    $pStmt = $pdo->prepare('SELECT state_code FROM parties WHERE id = ?');
    $pStmt->execute([$partyId]);
    $pos = trim((string) ($b['place_of_supply'] ?? '')) ?: ((string) $pStmt->fetchColumn() ?: $companyState);
    $isInterstate = $pos !== $companyState;

    $calc = mj_calculate_items($rawItems, $isInterstate);
    $defaultStatus = in_array($docType, ['invoice', 'vendor_bill'], true) ? 'unpaid' : 'draft';

    $pdo->beginTransaction();
    try {
        $seq = mj_next_doc_number($pdo, $docType, $docDate);
        $docNum = trim((string) ($b['doc_number'] ?? '')) ?: $seq['number'];

        $ins = $pdo->prepare('
            INSERT INTO documents (
              doc_type, doc_number, financial_year, party_id, doc_date, due_date,
              place_of_supply, is_interstate, subtotal, discount_total, taxable_total,
              cgst_total, sgst_total, igst_total, round_off, grand_total, paid_amount,
              status, site_name, notes, terms
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ');
        $ins->execute([
            $docType, $docNum, $seq['fy'], $partyId, $docDate, $dueDate,
            $pos, $isInterstate ? 1 : 0, $calc['subtotal'], $calc['discount_total'], $calc['taxable_total'],
            $calc['cgst_total'], $calc['sgst_total'], $calc['igst_total'], $calc['round_off'],
            $calc['grand_total'], 0.0, $defaultStatus,
            trim((string) ($b['site_name'] ?? '')),
            trim((string) ($b['notes'] ?? '')),
            trim((string) ($b['terms'] ?? '')),
        ]);
        $docId = (int) $pdo->lastInsertId();

        $itemStmt = $pdo->prepare('
            INSERT INTO document_items (document_id, material_id, item_name, description, hsn_code, quantity, unit, rate, discount_percent, taxable_amount, gst_rate, tax_amount, total_amount, sort_order)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ');
        foreach ($calc['items'] as $it) {
            $itemStmt->execute([
                $docId, $it['material_id'], $it['item_name'], $it['description'], $it['hsn_code'],
                $it['quantity'], $it['unit'], $it['rate'], $it['discount_percent'], $it['taxable_amount'],
                $it['gst_rate'], $it['tax_amount'], $it['total_amount'], $it['sort_order'],
            ]);
        }

        if (!empty($b['enquiry_id'])) {
            $pdo->prepare('UPDATE enquiries SET status = "quoted", converted_document_id = ? WHERE id = ?')
                ->execute([$docId, (int) $b['enquiry_id']]);
        }

        $pdo->commit();
        mj_json(['success' => true, 'id' => $docId, 'doc_number' => $docNum, 'grand_total' => $calc['grand_total']], 201);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mj_json(['success' => false, 'error' => 'Could not save document. Check unique number or party.'], 500);
    }
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Document ID required.'], 422);
    }
    $b = mj_input();

    // Full document + line-item edit mode
    if (is_array($b['items'] ?? null) && count($b['items']) > 0) {
        $stmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) {
            mj_json(['success' => false, 'error' => 'Document not found.'], 404);
        }

        $docType = in_array($b['doc_type'] ?? '', ['quotation', 'invoice', 'challan', 'vendor_bill'], true)
            ? $b['doc_type']
            : $existing['doc_type'];
        $partyId = !empty($b['party_id']) ? (int) $b['party_id'] : (int) $existing['party_id'];
        $docDate = trim((string) ($b['doc_date'] ?? $existing['doc_date']));
        $dueDate = trim((string) ($b['due_date'] ?? $existing['due_date'])) ?: $docDate;
        $docNum = trim((string) ($b['doc_number'] ?? $existing['doc_number'])) ?: $existing['doc_number'];

        $companyState = (string) ($pdo->query('SELECT state_code FROM company_profile WHERE id = 1')->fetchColumn() ?: '24');
        $pStmt = $pdo->prepare('SELECT state_code FROM parties WHERE id = ?');
        $pStmt->execute([$partyId]);
        $pos = trim((string) ($b['place_of_supply'] ?? '')) ?: ((string) $pStmt->fetchColumn() ?: $companyState);
        $isInterstate = $pos !== $companyState;

        $calc = mj_calculate_items($b['items'], $isInterstate);

        $pdo->beginTransaction();
        try {
            $upd = $pdo->prepare('
                UPDATE documents SET
                  doc_type = ?, doc_number = ?, party_id = ?, doc_date = ?, due_date = ?,
                  place_of_supply = ?, is_interstate = ?, subtotal = ?, discount_total = ?,
                  taxable_total = ?, cgst_total = ?, sgst_total = ?, igst_total = ?,
                  round_off = ?, grand_total = ?, site_name = ?, notes = ?, terms = ?
                WHERE id = ?
            ');
            $upd->execute([
                $docType, $docNum, $partyId, $docDate, $dueDate,
                $pos, $isInterstate ? 1 : 0, $calc['subtotal'], $calc['discount_total'],
                $calc['taxable_total'], $calc['cgst_total'], $calc['sgst_total'], $calc['igst_total'],
                $calc['round_off'], $calc['grand_total'],
                trim((string) ($b['site_name'] ?? '')),
                trim((string) ($b['notes'] ?? '')),
                trim((string) ($b['terms'] ?? '')),
                $id,
            ]);

            $pdo->prepare('DELETE FROM document_items WHERE document_id = ?')->execute([$id]);
            $itemStmt = $pdo->prepare('
                INSERT INTO document_items (document_id, material_id, item_name, description, hsn_code, quantity, unit, rate, discount_percent, taxable_amount, gst_rate, tax_amount, total_amount, sort_order)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            ');
            foreach ($calc['items'] as $it) {
                $itemStmt->execute([
                    $id, $it['material_id'], $it['item_name'], $it['description'], $it['hsn_code'],
                    $it['quantity'], $it['unit'], $it['rate'], $it['discount_percent'], $it['taxable_amount'],
                    $it['gst_rate'], $it['tax_amount'], $it['total_amount'], $it['sort_order'],
                ]);
            }

            if (in_array($docType, ['invoice', 'vendor_bill'], true)) {
                mj_sync_document_payment_status($pdo, $id);
            }

            $pdo->commit();
            mj_json(['success' => true, 'id' => $id, 'doc_number' => $docNum, 'grand_total' => $calc['grand_total']]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            mj_json(['success' => false, 'error' => 'Could not update document. Check unique number or party.'], 500);
        }
    }

    // Status-only update fallback
    $allowed = ['draft', 'sent', 'accepted', 'unpaid', 'partially_paid', 'paid', 'overdue', 'converted', 'cancelled'];
    if (!empty($b['status']) && in_array($b['status'], $allowed, true)) {
        $pdo->prepare('UPDATE documents SET status = ? WHERE id = ?')->execute([$b['status'], $id]);
        mj_json(['success' => true]);
    }
    mj_json(['success' => false, 'error' => 'No valid update data supplied.'], 422);
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Document ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM documents WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
