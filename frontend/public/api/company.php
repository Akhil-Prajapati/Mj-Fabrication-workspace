<?php
/**
 * MJ Fabrication — Company Profile API
 * GET / PUT /api/company.php
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
$pdo = mj_db();
$method = mj_method();

if ($method === 'GET') {
    mj_require_role(['owner', 'accountant']);
} else {
    mj_require_role(['owner']);
}

// Safely check whether the optional `pan` column exists in company_profile
$hasPanCol = false;
try {
    $colCheck = $pdo->query("SHOW COLUMNS FROM company_profile LIKE 'pan'")->fetch();
    $hasPanCol = (bool) $colCheck;
} catch (Throwable $e) {
    $hasPanCol = false;
}

if ($method === 'GET') {
    $row = $pdo->query('SELECT * FROM company_profile WHERE id = 1')->fetch();
    if ($row && !isset($row['pan'])) {
        $row['pan'] = '';
    }
    mj_json(['success' => true, 'data' => $row ?: []]);
}

if ($method === 'PUT' || $method === 'POST') {
    $b = mj_input();
    $params = [
        trim((string) ($b['business_name'] ?? 'MJ Fabrication')),
        trim((string) ($b['tagline'] ?? '')),
        strtoupper(trim((string) ($b['gstin'] ?? ''))),
    ];
    $panSql = '';
    if ($hasPanCol) {
        $panSql = 'pan = ?, ';
        $params[] = strtoupper(trim((string) ($b['pan'] ?? '')));
    }
    $params = array_merge($params, [
        trim((string) ($b['state_code'] ?? '24')) ?: '24',
        trim((string) ($b['state_name'] ?? 'Gujarat')) ?: 'Gujarat',
        trim((string) ($b['address'] ?? '')),
        trim((string) ($b['phone'] ?? '')),
        trim((string) ($b['email'] ?? '')),
        trim((string) ($b['bank_name'] ?? '')),
        trim((string) ($b['bank_account'] ?? '')),
        strtoupper(trim((string) ($b['bank_ifsc'] ?? ''))),
        trim((string) ($b['bank_branch'] ?? '')),
        trim((string) ($b['quote_prefix'] ?? 'MJF/QT')) ?: 'MJF/QT',
        trim((string) ($b['invoice_prefix'] ?? 'MJF/INV')) ?: 'MJF/INV',
        trim((string) ($b['challan_prefix'] ?? 'MJF/CH')) ?: 'MJF/CH',
        trim((string) ($b['bill_prefix'] ?? 'MJF/BILL')) ?: 'MJF/BILL',
        trim((string) ($b['terms'] ?? '')),
    ]);

    $stmt = $pdo->prepare("
        UPDATE company_profile SET
          business_name = ?, tagline = ?, gstin = ?, {$panSql}state_code = ?, state_name = ?,
          address = ?, phone = ?, email = ?, bank_name = ?, bank_account = ?,
          bank_ifsc = ?, bank_branch = ?, quote_prefix = ?, invoice_prefix = ?,
          challan_prefix = ?, bill_prefix = ?, terms = ?
        WHERE id = 1
    ");
    $stmt->execute($params);
    $row = $pdo->query('SELECT * FROM company_profile WHERE id = 1')->fetch();
    if ($row && !isset($row['pan'])) {
        $row['pan'] = '';
    }
    mj_json(['success' => true, 'data' => $row]);
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
