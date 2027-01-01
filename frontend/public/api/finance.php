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
$method = mj_method();
if ($method === 'GET') {
    $authUser = mj_require_role(['owner', 'accountant']);
} else {
    $authUser = mj_require_role(['owner']);
}
$isAccountant = strtolower(trim((string) ($authUser['role'] ?? ''))) === 'accountant';
$pdo = mj_db();
$action = trim((string) ($_GET['action'] ?? ''));

/* ------------------------- Helper: INR Words & Zybra HTML for ZIP ------------------------- */

function mj_inr_words(float $amount): string
{
    $num = (int) round($amount);
    if ($num <= 0) return 'Zero Rupees only';
    $a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    $b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    $two = fn(int $n): string => $n < 20 ? $a[$n] : $b[intdiv($n, 10)] . ($n % 10 ? ' ' . $a[$n % 10] : '');
    $three = function (int $n) use ($a, $two): string {
        $h = intdiv($n, 100);
        $r = $n % 100;
        return ($h ? $a[$h] . ' Hundred' : '') . ($h && $r ? ' ' : '') . ($r ? $two($r) : '');
    };
    $parts = [];
    $crore = intdiv($num, 10000000); $num %= 10000000;
    $lakh = intdiv($num, 100000); $num %= 100000;
    $thousand = intdiv($num, 1000); $num %= 1000;
    if ($crore) $parts[] = $three($crore) . ' Crore';
    if ($lakh) $parts[] = $two($lakh) . ' Lakh';
    if ($thousand) $parts[] = $two($thousand) . ' Thousand';
    if ($num) $parts[] = $three($num);
    return implode(' ', $parts) . ' Rupees only';
}

function mj_zybra_sheet_html(array $doc, array $items, array $company): string
{
    $esc = fn($v): string => htmlspecialchars((string) ($v ?? ''), ENT_QUOTES, 'UTF-8');
    $titles = ['invoice' => 'Invoice', 'quotation' => 'Quotation', 'challan' => 'Delivery Challan', 'vendor_bill' => 'Vendor Bill'];
    $docTitle = $titles[$doc['doc_type']] ?? 'Invoice';
    $dmy = fn($s): string => ($ts = strtotime(substr((string) $s, 0, 10))) ? date('d/m/Y', $ts) : (string) $s;
    $fmt = fn($n): string => number_format((float) $n, 2, '.', ',');
    $compGstin = trim((string) ($company['gstin'] ?? ''));
    $compPan = trim((string) ($company['pan'] ?? '')) ?: (strlen($compGstin) === 15 ? substr($compGstin, 2, 10) : '');
    $partyGstin = trim((string) ($doc['party_gstin'] ?? ''));
    $partyPan = strlen($partyGstin) === 15 ? substr($partyGstin, 2, 10) : '';
    $pos = str_pad(trim((string) ($doc['place_of_supply'] ?? '24')), 2, '0', STR_PAD_LEFT);
    $totalQty = array_reduce($items, fn($s, $i) => $s + (float) $i['quantity'], 0.0);
    $filler = max(0, 10 - count($items));
    $rowsHtml = '';
    foreach ($items as $idx => $it) {
        $rowsHtml .= '<tr>'
            . '<td class="br px">' . ($idx + 1) . '</td>'
            . '<td class="br px">' . $esc($it['item_name']) . ($it['description'] ? '<div class="sub">' . $esc($it['description']) . '</div>' : '') . '</td>'
            . '<td class="br px tc">' . $esc($it['hsn_code']) . '</td>'
            . '<td class="br px tr">' . number_format((float) $it['quantity'], 2, '.', '') . ' <span class="u">' . $esc(strtoupper((string) $it['unit'])) . '</span></td>'
            . '<td class="br px tr">' . $fmt($it['rate']) . '</td>'
            . '<td class="px tr">' . $fmt($it['taxable_amount']) . '</td>'
            . '</tr>';
    }
    for ($i = 0; $i < $filler; $i++) {
        $rowsHtml .= '<tr class="pad"><td class="br"></td><td class="br"></td><td class="br"></td><td class="br"></td><td class="br"></td><td></td></tr>';
    }
    $taxHtml = (int) $doc['is_interstate'] === 1
        ? '<div class="sum-row"><b>IGST:</b><span>₹' . $fmt($doc['igst_total']) . '</span></div>'
        : '<div class="sum-row"><b>CGST 9%:</b><span>₹' . $fmt($doc['cgst_total']) . '</span></div>'
          . '<div class="sum-row"><b>SGST 9%:</b><span>₹' . $fmt($doc['sgst_total']) . '</span></div>';
    $bankHtml = !empty($company['bank_name'])
        ? '<div class="blk"><b>Bank Details:</b><br>Bank Name: ' . $esc($company['bank_name']) . '<br>Account Number: ' . $esc($company['bank_account']) . '<br>IFSC: ' . $esc($company['bank_ifsc']) . '</div>'
        : '';

    return '<div class="sheet">'
        . '<div class="hdr">'
        . '<div class="hdr-left"><img src="https://mjfabrication.in/images/mj-logo-clean.webp" class="logo" alt="MJ" /><div>'
        . '<div class="cname">' . $esc($company['business_name'] ?? 'MJ FABRICATION') . '</div>'
        . '<div>' . $esc($company['address'] ?? '') . '</div>'
        . '<div>M: ' . $esc($company['phone'] ?? '') . ' , Email: ' . $esc($company['email'] ?? '') . '</div>'
        . '<div><b>GSTIN: ' . $esc($compGstin) . '</b>' . ($compPan ? ' , PAN: ' . $esc($compPan) : '') . '</div>'
        . '</div></div><div class="dtype">' . $esc($docTitle) . '</div></div>'
        . '<div class="meta">'
        . '<div class="br"><div class="billto">' . ($doc['doc_type'] === 'vendor_bill' ? 'Vendor' : 'Bill To') . '</div>'
        . '<div class="mbody"><b>' . $esc($doc['party_name']) . '</b><br>'
        . ($doc['party_address'] ? nl2br($esc($doc['party_address'])) . '<br>' : '')
        . ($partyPan ? 'PAN: ' . $esc($partyPan) . '<br>' : '')
        . '<b>Place of Supply: ' . $esc($pos) . '</b><br>'
        . ($partyGstin ? '<b>GSTIN: ' . $esc($partyGstin) . '</b>' : '')
        . '</div></div>'
        . '<div class="mbody"><b>' . $esc($docTitle) . ' No:</b> ' . $esc($doc['doc_number']) . '<br>'
        . '<b>' . $esc($docTitle) . ' Date:</b> ' . $esc($dmy($doc['doc_date'])) . '<br>'
        . '<b>Payment Terms:</b> Due on Receipt<br>'
        . '<b>' . $esc($docTitle) . ' Due Date:</b> ' . $esc($dmy($doc['due_date'] ?: $doc['doc_date']))
        . '</div></div>'
        . '<table><thead><tr class="blue">'
        . '<th class="br" style="width:4.5%">Sr.</th>'
        . '<th class="br tc" style="width:35.5%">Item &amp; Description</th>'
        . '<th class="br tc" style="width:13%">HSN / SAC</th>'
        . '<th class="br tc" style="width:14%">Qty</th>'
        . '<th class="br tc" style="width:16%">Rate</th>'
        . '<th class="tc" style="width:17%">Amount</th></tr></thead>'
        . '<tbody>' . $rowsHtml . '</tbody>'
        . '<tfoot><tr class="blue bold"><td class="br"></td><td class="br px">Total</td><td class="br"></td>'
        . '<td class="br px tr">' . number_format($totalQty, 2, '.', '') . '</td><td class="br"></td>'
        . '<td class="px tr">₹ ' . $fmt($doc['taxable_total']) . '</td></tr></tfoot></table>'
        . '<div class="btm"><div class="br left">'
        . '<div><b>Total in words:</b><br>' . $esc(mj_inr_words((float) $doc['grand_total'])) . '</div>'
        . $bankHtml
        . '<div class="blk"><b>Notes:</b><br>' . nl2br($esc($doc['notes'] ?: 'Thank you for your business.')) . '</div>'
        . '<div class="blk"><b>Terms &amp; Conditions:</b><br>' . nl2br($esc($doc['terms'] ?: ($company['terms'] ?? 'General Terms & Conditions apply.'))) . '</div>'
        . '</div><div class="right">'
        . '<div><div class="sum-row"><b>Subtotal:</b><span>₹' . $fmt($doc['taxable_total']) . '</span></div>'
        . $taxHtml
        . '<div class="sum-row blue bold by"><span>Total :</span><span>₹' . $fmt($doc['grand_total']) . '</span></div></div>'
        . '<div class="sig"><span>For, ' . $esc($company['business_name'] ?? 'MJ FABRICATION') . '</span><div class="sig-gap"></div><b>Authorized signature</b></div>'
        . '</div></div></div><div class="foot">*This is a computer generated receipt</div>';
}

function mj_zybra_wrap_doc(string $title, string $body, int $docCount = 1): string
{
    $css = '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}'
        . 'body{font-family:"Segoe UI",Arial,Helvetica,sans-serif;font-size:11px;color:#000;margin:0;background:#EEF2F7;padding:24px 14px 40px;}'
        . '.topbar{max-width:840px;margin:0 auto 18px;display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #D8E1EC;border-radius:10px;padding:10px 16px;box-shadow:0 2px 8px rgba(15,23,42,0.05);}'
        . '.topbar-title{font-size:13px;font-weight:700;color:#0F172A;}.topbar-sub{font-size:11px;color:#64748B;}'
        . '.btn-print{background:#1558B0;color:#fff;border:0;border-radius:7px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;}'
        . '.btn-print:hover{background:#0F458C;}'
        . '.paper{background:#fff;max-width:840px;margin:0 auto 24px;padding:28px 30px;box-shadow:0 10px 30px rgba(15,23,42,0.09);border-radius:2px;}'
        . '.sheet{border:1px solid #000;background:#fff;}'
        . '.hdr{display:flex;justify-content:space-between;gap:12px;padding:12px 14px;border-bottom:1px solid #000;}'
        . '.hdr-left{display:flex;gap:16px;align-items:center;min-width:0;flex:1;}.logo{height:42px;width:auto;object-fit:contain;display:block;flex-shrink:0;}'
        . '.cname{font-size:19px;font-weight:700;letter-spacing:-0.01em;}.dtype{font-size:12px;font-weight:700;flex-shrink:0;}'
        . '.meta{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #000;}'
        . '.billto{background:#E3E7FF;font-weight:700;padding:3px 8px;border-bottom:1px solid #000;}'
        . '.mbody{padding:7px 9px;line-height:1.42;}.br{border-right:1px solid #000;}.by{border-top:1px solid #000;border-bottom:1px solid #000;}'
        . 'table{width:100%;border-collapse:collapse;table-layout:fixed;}th,td{padding:4px 6px;vertical-align:top;}'
        . '.blue{background:#5AA9F8;border-bottom:1px solid #000;font-weight:700;}.bold{font-weight:700;}'
        . '.pad td{height:30px;}.tc{text-align:center;}.tr{text-align:right;}.px{padding:5px 7px;}.u{font-size:8.5px;}.sub{font-size:9.5px;color:#333;}'
        . '.btm{display:grid;grid-template-columns:7fr 5fr;}.left{padding:8px 9px;line-height:1.42;}.blk{margin-top:8px;}'
        . '.right{display:flex;flex-direction:column;justify-content:space-between;}.sum-row{display:flex;justify-content:space-between;padding:3px 10px;}'
        . '.sig{text-align:center;padding:14px 10px 12px;min-height:168px;display:flex;flex-direction:column;justify-content:space-between;}.sig-gap{flex:1;min-height:104px;}.foot{margin:5px 0 0;font-size:9.5px;color:#111;}'
        . '.pb{page-break-after:always;}'
        . '@media print{body{background:#fff;padding:0;margin:0;}.topbar{display:none!important;}.paper{max-width:none;padding:0;margin:0;box-shadow:none;border-radius:0;}@page{size:A4 portrait;margin:8mm;}}';
    $label = $docCount > 1 ? "MJ Fabrication · {$docCount} Documents Ready to Print" : "MJ Fabrication · {$title}";
    $toolbar = '<div class="topbar"><div><div class="topbar-title">' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8')
        . '</div><div class="topbar-sub">Click Print / Save PDF (choose "Save as PDF", A4 portrait)</div></div>'
        . '<button class="btn-print" onclick="window.print()">Print / Save PDF</button></div>';
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>'
        . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</title><style>' . $css . '</style></head><body>'
        . $toolbar . $body . '</body></html>';
}

/* ------------------------- Bulk ZIP Download Endpoint ------------------------- */

if ($method === 'GET' && $action === 'bulk_zip') {
    if (!class_exists('ZipArchive')) {
        mj_json(['success' => false, 'error' => 'ZipArchive PHP extension is not enabled on this server.'], 500);
    }
    $idsParam = trim((string) ($_GET['ids'] ?? ''));
    $from = trim((string) ($_GET['from'] ?? ''));
    $to = trim((string) ($_GET['to'] ?? ''));
    $type = trim((string) ($_GET['type'] ?? 'all'));

    $sql = 'SELECT d.*, p.name AS party_name, p.gstin AS party_gstin, p.address AS party_address
            FROM documents d JOIN parties p ON p.id = d.party_id WHERE 1=1';
    $params = [];
    if ($isAccountant) {
        $sql .= " AND d.doc_type = 'invoice' AND (d.doc_number LIKE 'INV%' OR d.doc_number LIKE 'MJF/INV%')";
    }
    if ($idsParam !== '') {
        $ids = array_values(array_filter(array_map('intval', explode(',', $idsParam)), fn($x) => $x > 0));
        if (!$ids) {
            mj_json(['success' => false, 'error' => 'No valid document IDs provided.'], 422);
        }
        $ph = implode(',', array_fill(0, count($ids), '?'));
        $sql .= " AND d.id IN ({$ph})";
        $params = $ids;
    } else {
        if (!$isAccountant && in_array($type, ['quotation', 'invoice', 'challan', 'vendor_bill'], true)) {
            $sql .= ' AND d.doc_type = ?';
            $params[] = $type;
        }
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $from)) {
            $sql .= ' AND d.doc_date >= ?';
            $params[] = $from;
        }
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $to)) {
            $sql .= ' AND d.doc_date <= ?';
            $params[] = $to;
        }
    }
    $sql .= ' ORDER BY d.doc_date ASC, d.id ASC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $docs = $stmt->fetchAll();

    if (!$docs) {
        mj_json(['success' => false, 'error' => 'No documents matched your selection or date range.'], 404);
    }

    $company = $pdo->query('SELECT * FROM company_profile WHERE id = 1')->fetch() ?: [];
    $zipPath = tempnam(sys_get_temp_dir(), 'mjf_zip_');
    $zip = new ZipArchive();
    if ($zip->open($zipPath, ZipArchive::OVERWRITE | ZipArchive::CREATE) !== true) {
        mj_json(['success' => false, 'error' => 'Could not create ZIP archive.'], 500);
    }

    $itemStmt = $pdo->prepare('SELECT * FROM document_items WHERE document_id = ? ORDER BY sort_order ASC, id ASC');
    $allHtml = '';
    $csvStream = fopen('php://temp', 'r+');
    fputcsv($csvStream, ['Number', 'Type', 'Date', 'Party', 'GSTIN', 'POS', 'Taxable', 'CGST', 'SGST', 'IGST', 'Grand Total', 'Paid', 'Status']);

    foreach ($docs as $idx => $d) {
        $itemStmt->execute([(int) $d['id']]);
        $its = $itemStmt->fetchAll();
        $sheet = '<div class="paper">' . mj_zybra_sheet_html($d, $its, $company) . '</div>';
        $safeNo = preg_replace('/[^A-Za-z0-9_-]+/', '-', (string) $d['doc_number']) ?: ('doc-' . $d['id']);
        $zip->addFromString("invoices/{$safeNo}.html", mj_zybra_wrap_doc((string) $d['doc_number'], $sheet, 1));
        $allHtml .= '<div class="' . ($idx < count($docs) - 1 ? 'pb' : '') . '">' . $sheet . '</div>';
        fputcsv($csvStream, [
            $d['doc_number'], $d['doc_type'], $d['doc_date'], $d['party_name'], $d['party_gstin'],
            $d['place_of_supply'], $d['taxable_total'], $d['cgst_total'], $d['sgst_total'],
            $d['igst_total'], $d['grand_total'], $d['paid_amount'], $d['status'],
        ]);
    }

    $zip->addFromString('ALL-PRINT.html', mj_zybra_wrap_doc('MJ Fabrication — Bulk Invoices', $allHtml, count($docs)));
    rewind($csvStream);
    $zip->addFromString('summary.csv', stream_get_contents($csvStream) ?: '');
    fclose($csvStream);
    $zip->close();

    $slug = $idsParam !== '' ? 'selected-' . count($docs) : (($from ?: 'start') . '-to-' . ($to ?: 'latest'));
    header('Content-Type: application/zip');
    header("Content-Disposition: attachment; filename=\"MJF-Invoices-{$slug}.zip\"");
    header('Content-Length: ' . filesize($zipPath));
    readfile($zipPath);
    @unlink($zipPath);
    exit;
}

function mj_filter_valid_items(array $rawItems): array
{
    $valid = [];
    foreach ($rawItems as $row) {
        if (!is_array($row)) {
            continue;
        }
        $name = trim((string) ($row['item_name'] ?? ''));
        if ($name === '') {
            continue;
        }
        $row['item_name'] = $name;
        $valid[] = $row;
    }
    return $valid;
}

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
    if ($isAccountant && (($doc['doc_type'] ?? '') !== 'invoice' || !preg_match('/^(INV|MJF\/INV)/i', (string) ($doc['doc_number'] ?? '')))) {
        mj_json(['success' => false, 'error' => 'Access denied. Accountant role can only view GST tax invoices.'], 403);
    }

    $iStmt = $pdo->prepare('SELECT * FROM document_items WHERE document_id = ? ORDER BY sort_order ASC, id ASC');
    $iStmt->execute([$id]);
    $doc['items'] = $iStmt->fetchAll();
    $doc['items_missing'] = (count($doc['items']) === 0 && ((float) $doc['taxable_total'] > 0 || (float) $doc['grand_total'] > 0));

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
    if ($isAccountant) {
        $sql .= " WHERE d.doc_type = 'invoice' AND (d.doc_number LIKE 'INV%' OR d.doc_number LIKE 'MJF/INV%')";
    } elseif (in_array($type, ['quotation', 'invoice', 'challan', 'vendor_bill'], true)) {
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

    $newId = 0;
    $pdo->beginTransaction();
    try {
        $sStmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
        $sStmt->execute([$sourceId]);
        $src = $sStmt->fetch();
        if (!$src) {
            $pdo->rollBack();
            mj_json(['success' => false, 'error' => 'Source document not found.'], 404);
        }

        $iStmt = $pdo->prepare('SELECT * FROM document_items WHERE document_id = ? ORDER BY sort_order ASC, id ASC');
        $iStmt->execute([$sourceId]);
        $srcItems = $iStmt->fetchAll();
        if (count($srcItems) === 0) {
            $pdo->rollBack();
            mj_json(['success' => false, 'error' => 'Source document has no line items to convert. Add line items first.'], 422);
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
        if ($newId <= 0) {
            throw new RuntimeException('Failed to obtain converted document ID.');
        }

        $copyItem = $pdo->prepare('
            INSERT INTO document_items (document_id, material_id, item_name, description, hsn_code, quantity, unit, rate, discount_percent, taxable_amount, gst_rate, tax_amount, total_amount, sort_order)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ');
        foreach ($srcItems as $it) {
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
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        // Defensive cleanup in case a table engine (e.g. MyISAM) does not roll back writes
        if ($newId > 0) {
            try {
                $pdo->prepare('DELETE FROM document_items WHERE document_id = ?')->execute([$newId]);
                $pdo->prepare('DELETE FROM documents WHERE id = ?')->execute([$newId]);
            } catch (Throwable $ignored) {}
        }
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
    $rawItems = is_array($b['items'] ?? null) ? mj_filter_valid_items($b['items']) : [];

    if ($partyId <= 0 || count($rawItems) === 0) {
        mj_json(['success' => false, 'error' => 'Party and at least one named line item are required.'], 422);
    }

    $companyState = (string) ($pdo->query('SELECT state_code FROM company_profile WHERE id = 1')->fetchColumn() ?: '24');
    $pStmt = $pdo->prepare('SELECT state_code FROM parties WHERE id = ?');
    $pStmt->execute([$partyId]);
    $pos = trim((string) ($b['place_of_supply'] ?? '')) ?: ((string) $pStmt->fetchColumn() ?: $companyState);
    $isInterstate = $pos !== $companyState;

    $calc = mj_calculate_items($rawItems, $isInterstate);
    $defaultStatus = in_array($docType, ['invoice', 'vendor_bill'], true) ? 'unpaid' : 'draft';

    $docId = 0;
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
        if ($docId <= 0) {
            throw new RuntimeException('Failed to obtain document ID.');
        }

        $itemStmt = $pdo->prepare('
            INSERT INTO document_items (document_id, material_id, item_name, description, hsn_code, quantity, unit, rate, discount_percent, taxable_amount, gst_rate, tax_amount, total_amount, sort_order)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ');
        $insertedCount = 0;
        foreach ($calc['items'] as $it) {
            $itemStmt->execute([
                $docId, $it['material_id'], $it['item_name'], $it['description'], $it['hsn_code'],
                $it['quantity'], $it['unit'], $it['rate'], $it['discount_percent'], $it['taxable_amount'],
                $it['gst_rate'], $it['tax_amount'], $it['total_amount'], $it['sort_order'],
            ]);
            $insertedCount++;
        }
        if ($insertedCount !== count($calc['items'])) {
            throw new RuntimeException('Incomplete line-item insert.');
        }

        if (!empty($b['enquiry_id'])) {
            $pdo->prepare('UPDATE enquiries SET status = "quoted", converted_document_id = ? WHERE id = ?')
                ->execute([$docId, (int) $b['enquiry_id']]);
        }

        $pdo->commit();
        mj_json(['success' => true, 'id' => $docId, 'doc_number' => $docNum, 'grand_total' => $calc['grand_total']], 201);
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        // Prevent orphan header-only documents even if a table uses MyISAM
        if ($docId > 0) {
            try {
                $pdo->prepare('DELETE FROM document_items WHERE document_id = ?')->execute([$docId]);
                $pdo->prepare('DELETE FROM documents WHERE id = ?')->execute([$docId]);
            } catch (Throwable $ignored) {}
        }
        if (($e->getCode() === '23000') || str_contains($e->getMessage(), '1062')) {
            mj_json(['success' => false, 'error' => "Document number already exists in this financial year. Note: to reset INV-001 each FY, run the FY unique index SQL migration."], 409);
        }
        mj_json(['success' => false, 'error' => 'Could not save document. Check unique number or party.'], 500);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($docId > 0) {
            try {
                $pdo->prepare('DELETE FROM document_items WHERE document_id = ?')->execute([$docId]);
                $pdo->prepare('DELETE FROM documents WHERE id = ?')->execute([$docId]);
            } catch (Throwable $ignored) {}
        }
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
    if (array_key_exists('items', $b) && is_array($b['items'])) {
        $validItems = mj_filter_valid_items($b['items']);
        if (count($validItems) === 0) {
            mj_json(['success' => false, 'error' => 'At least one named line item is required.'], 422);
        }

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

        $calc = mj_calculate_items($validItems, $isInterstate);

        // Insert-first, delete-old-last: even on non-transactional MyISAM tables,
        // existing line items are NEVER dropped if an update or item insert fails.
        $newItemIds = [];
        $pdo->beginTransaction();
        try {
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
                $newItemId = (int) $pdo->lastInsertId();
                if ($newItemId <= 0) {
                    throw new RuntimeException('Failed to persist updated line item.');
                }
                $newItemIds[] = $newItemId;
            }
            if (count($newItemIds) !== count($calc['items'])) {
                throw new RuntimeException('Incomplete line-item update.');
            }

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

            $placeholders = implode(',', array_fill(0, count($newItemIds), '?'));
            $delParams = array_merge([$id], $newItemIds);
            $pdo->prepare("DELETE FROM document_items WHERE document_id = ? AND id NOT IN ({$placeholders})")
                ->execute($delParams);

            if (in_array($docType, ['invoice', 'vendor_bill'], true)) {
                mj_sync_document_payment_status($pdo, $id);
            }

            $pdo->commit();
            mj_json(['success' => true, 'id' => $id, 'doc_number' => $docNum, 'grand_total' => $calc['grand_total']]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            // Remove only the newly attempted rows so original line items stay untouched (MyISAM-safe)
            if (count($newItemIds) > 0) {
                try {
                    $placeholders = implode(',', array_fill(0, count($newItemIds), '?'));
                    $pdo->prepare("DELETE FROM document_items WHERE id IN ({$placeholders})")->execute($newItemIds);
                } catch (Throwable $ignored) {}
            }
            mj_json(['success' => false, 'error' => 'Could not update document. Existing line items were kept intact.'], 500);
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
