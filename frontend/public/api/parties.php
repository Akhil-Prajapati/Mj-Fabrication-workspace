<?php
/**
 * MJ Fabrication — Unified Parties API (Clients & Local Vendors + Running Ledger)
 * GET    /api/parties.php?type=client|vendor   -> List with billed/paid/balance
 * GET    /api/parties.php?action=ledger&id=X   -> Full party ledger statement
 * POST   /api/parties.php                      -> Create party
 * PUT    /api/parties.php?id=X                 -> Update party
 * DELETE /api/parties.php?id=X                 -> Delete party (only if no docs/payments)
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
$method = mj_method();
if ($method === 'GET') {
    mj_require_role(['owner', 'accountant']);
} else {
    mj_require_role(['owner']);
}
$pdo = mj_db();

if ($method === 'GET' && ($_GET['action'] ?? '') === 'ledger') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Party ID required.'], 422);
    }
    $pStmt = $pdo->prepare('SELECT * FROM parties WHERE id = ?');
    $pStmt->execute([$id]);
    $party = $pStmt->fetch();
    if (!$party) {
        mj_json(['success' => false, 'error' => 'Party not found.'], 404);
    }

    $docsStmt = $pdo->prepare('
        SELECT id, doc_type, doc_number, doc_date AS tx_date, grand_total AS amount, status, notes
        FROM documents
        WHERE party_id = ? AND doc_type IN ("invoice","vendor_bill") AND status != "cancelled"
    ');
    $docsStmt->execute([$id]);
    $docs = $docsStmt->fetchAll();

    $payStmt = $pdo->prepare('
        SELECT id, direction, payment_date AS tx_date, amount, payment_mode, reference_no, notes, document_id
        FROM payments
        WHERE party_id = ?
    ');
    $payStmt->execute([$id]);
    $pays = $payStmt->fetchAll();

    $entries = [];
    if ((float) $party['opening_balance'] != 0.0) {
        $entries[] = [
            'tx_date' => substr((string) $party['created_at'], 0, 10),
            'entry_type' => 'opening',
            'label' => 'Opening Balance',
            'reference' => '-',
            'debit' => (float) $party['opening_balance'] > 0 ? (float) $party['opening_balance'] : 0.0,
            'credit' => (float) $party['opening_balance'] < 0 ? abs((float) $party['opening_balance']) : 0.0,
        ];
    }
    foreach ($docs as $d) {
        $isClientBill = $d['doc_type'] === 'invoice';
        $entries[] = [
            'tx_date' => $d['tx_date'],
            'entry_type' => $d['doc_type'],
            'label' => $isClientBill ? 'Sales Invoice' : 'Vendor Bill',
            'reference' => $d['doc_number'],
            'debit' => $isClientBill ? (float) $d['amount'] : 0.0,
            'credit' => !$isClientBill ? (float) $d['amount'] : 0.0,
        ];
    }
    foreach ($pays as $pay) {
        $isIn = $pay['direction'] === 'in';
        $entries[] = [
            'tx_date' => $pay['tx_date'],
            'entry_type' => 'payment_' . $pay['direction'],
            'label' => ($isIn ? 'Payment Received' : 'Vendor Payment') . ' (' . strtoupper((string) $pay['payment_mode']) . ')',
            'reference' => $pay['reference_no'] ?: ('PAY-' . $pay['id']),
            'debit' => !$isIn ? (float) $pay['amount'] : 0.0,
            'credit' => $isIn ? (float) $pay['amount'] : 0.0,
            'payment_id' => (int) $pay['id'],
        ];
    }

    usort($entries, fn($a, $b) => strcmp((string) $a['tx_date'], (string) $b['tx_date']));
    $running = 0.0;
    foreach ($entries as &$e) {
        $running = round($running + $e['debit'] - $e['credit'], 2);
        $e['balance'] = $running;
    }
    unset($e);

    mj_json([
        'success' => true,
        'party' => $party,
        'entries' => $entries,
        'closing_balance' => $running,
    ]);
}

if ($method === 'GET') {
    $type = trim((string) ($_GET['type'] ?? 'all'));
    $sql = '
        SELECT p.*,
          COALESCE((
            SELECT SUM(d.grand_total) FROM documents d
            WHERE d.party_id = p.id AND d.doc_type = "invoice" AND d.status != "cancelled"
          ), 0) AS total_invoiced,
          COALESCE((
            SELECT SUM(d.grand_total) FROM documents d
            WHERE d.party_id = p.id AND d.doc_type = "vendor_bill" AND d.status != "cancelled"
          ), 0) AS total_billed,
          COALESCE((
            SELECT SUM(pay.amount) FROM payments pay
            WHERE pay.party_id = p.id AND pay.direction = "in"
          ), 0) AS total_received,
          COALESCE((
            SELECT SUM(pay.amount) FROM payments pay
            WHERE pay.party_id = p.id AND pay.direction = "out"
          ), 0) AS total_paid
        FROM parties p
    ';
    $params = [];
    if ($type === 'client') {
        $sql .= ' WHERE p.party_type IN ("client","both")';
    } elseif ($type === 'vendor') {
        $sql .= ' WHERE p.party_type IN ("vendor","both")';
    }
    $sql .= ' ORDER BY p.name ASC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    foreach ($rows as &$r) {
        $invoiced = (float) $r['total_invoiced'];
        $billed = (float) $r['total_billed'];
        $received = (float) $r['total_received'];
        $paid = (float) $r['total_paid'];
        $open = (float) $r['opening_balance'];
        // Positive = party owes us (receivable); Negative = we owe party (payable)
        $r['balance'] = round($open + $invoiced - $received - $billed + $paid, 2);
    }
    unset($r);

    mj_json(['success' => true, 'data' => $rows]);
}

function mj_party_columns(PDO $pdo): array
{
    $cols = [];
    foreach ($pdo->query('SHOW COLUMNS FROM parties')->fetchAll() as $row) {
        $cols[$row['Field']] = true;
    }
    return $cols;
}

function mj_party_payload(array $b, array $cols, string $fallbackType = 'client'): array
{
    $type = in_array($b['party_type'] ?? '', ['client', 'vendor', 'both'], true) ? $b['party_type'] : $fallbackType;
    $gstin = strtoupper(trim((string) ($b['gstin'] ?? '')));
    $pan = strtoupper(trim((string) ($b['pan'] ?? '')));
    if ($pan === '' && strlen($gstin) === 15) {
        $pan = substr($gstin, 2, 10);
    }
    $rawName = trim((string) ($b['name'] ?? ''));
    $rawCompany = trim((string) ($b['company_name'] ?? ''));
    $name = $rawName !== '' ? $rawName : $rawCompany;

    $map = [
        'party_type' => $type,
        'name' => $name,
        'company_name' => $rawCompany,
        'phone' => trim((string) ($b['phone'] ?? '')),
        'phone_work' => trim((string) ($b['phone_work'] ?? '')),
        'email' => trim((string) ($b['email'] ?? '')),
        'gstin' => $gstin,
        'gst_type' => trim((string) ($b['gst_type'] ?? 'Regular')) ?: 'Regular',
        'pan' => $pan,
        'state_code' => trim((string) ($b['state_code'] ?? '24')) ?: '24',
        'address' => trim((string) ($b['address'] ?? '')),
        'opening_balance' => (float) ($b['opening_balance'] ?? 0),
        'payment_terms' => trim((string) ($b['payment_terms'] ?? 'Due on Receipt')) ?: 'Due on Receipt',
        'discount_percent' => (float) ($b['discount_percent'] ?? 0),
        'credit_limit' => (float) ($b['credit_limit'] ?? 0),
        'tags' => trim((string) ($b['tags'] ?? '')),
        'billing_attention' => trim((string) ($b['billing_attention'] ?? '')),
        'billing_city' => trim((string) ($b['billing_city'] ?? '')),
        'billing_pincode' => trim((string) ($b['billing_pincode'] ?? '')),
        'billing_country' => trim((string) ($b['billing_country'] ?? 'India')) ?: 'India',
        'shipping_attention' => trim((string) ($b['shipping_attention'] ?? '')),
        'shipping_address' => trim((string) ($b['shipping_address'] ?? '')),
        'shipping_city' => trim((string) ($b['shipping_city'] ?? '')),
        'shipping_state_code' => trim((string) ($b['shipping_state_code'] ?? '24')) ?: '24',
        'shipping_gstin' => strtoupper(trim((string) ($b['shipping_gstin'] ?? ''))),
        'shipping_pincode' => trim((string) ($b['shipping_pincode'] ?? '')),
        'shipping_country' => trim((string) ($b['shipping_country'] ?? 'India')) ?: 'India',
        'bank_name' => trim((string) ($b['bank_name'] ?? '')),
        'bank_branch' => trim((string) ($b['bank_branch'] ?? '')),
        'bank_ifsc' => strtoupper(trim((string) ($b['bank_ifsc'] ?? ''))),
        'bank_account' => trim((string) ($b['bank_account'] ?? '')),
        'notes' => trim((string) ($b['notes'] ?? '')),
    ];

    return array_filter($map, fn($v, $k) => isset($cols[$k]), ARRAY_FILTER_USE_BOTH);
}

if ($method === 'POST') {
    $b = mj_input();
    $cols = mj_party_columns($pdo);
    $data = mj_party_payload($b, $cols, 'client');
    if (($data['name'] ?? '') === '') {
        mj_json(['success' => false, 'error' => 'Contact or business name is required.'], 422);
    }
    $fields = array_keys($data);
    $placeholders = implode(', ', array_fill(0, count($fields), '?'));
    $stmt = $pdo->prepare('INSERT INTO parties (' . implode(', ', $fields) . ') VALUES (' . $placeholders . ')');
    $stmt->execute(array_values($data));
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId()], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Party ID required.'], 422);
    }
    $b = mj_input();
    $cols = mj_party_columns($pdo);
    $data = mj_party_payload($b, $cols, 'client');
    if (($data['name'] ?? '') === '') {
        mj_json(['success' => false, 'error' => 'Contact or business name is required.'], 422);
    }
    $sets = implode(', ', array_map(fn($f) => "{$f} = ?", array_keys($data)));
    $values = array_values($data);
    $values[] = $id;
    $stmt = $pdo->prepare("UPDATE parties SET {$sets} WHERE id = ?");
    $stmt->execute($values);
    mj_json(['success' => true]);
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Party ID required.'], 422);
    }
    try {
        $pdo->prepare('DELETE FROM parties WHERE id = ?')->execute([$id]);
        mj_json(['success' => true]);
    } catch (Throwable $e) {
        mj_json(['success' => false, 'error' => 'Cannot delete party with existing bills or payments.'], 409);
    }
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
