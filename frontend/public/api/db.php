<?php
/**
 * MJ Fabrication — Core Database, Session, CORS & Billing Helpers (PHP 8 + PDO MySQL)
 */

declare(strict_types=1);

function mj_config(): array
{
    static $cfg = null;
    if ($cfg !== null) {
        return $cfg;
    }
    // Preferred: outside public_html (immune to wiping public_html during deploys)
    $outsidePath = dirname(__DIR__, 2) . '/private/config.php';
    $localPath = __DIR__ . '/config.php';
    $examplePath = __DIR__ . '/config.example.php';

    if (@is_readable($outsidePath)) {
        $cfg = require $outsidePath;
    } elseif (@is_readable($localPath)) {
        $cfg = require $localPath;
    } else {
        $cfg = require $examplePath;
    }
    return $cfg;
}

function mj_init_headers(): void
{
    $cfg = mj_config();
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = $cfg['allowed_origins'] ?? [];

    if ($origin && in_array($origin, $allowed, true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
    header('Content-Type: application/json; charset=utf-8');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function mj_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $cfg = mj_config();
    $secure = (bool) ($cfg['cookie_secure'] ?? false);
    session_name('MJF_SESSID');
    session_set_cookie_params([
        'lifetime' => 60 * 60 * 24 * 7,
        'path' => '/',
        'httponly' => true,
        'secure' => $secure,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function mj_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $db = mj_config()['db'];
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $db['host'],
        $db['port'],
        $db['name'],
        $db['charset'] ?? 'utf8mb4'
    );
    try {
        $pdo = new PDO($dsn, $db['user'], $db['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (Throwable $e) {
        mj_json(['success' => false, 'error' => 'Database connection failed. Check api/config.php.'], 500);
    }
    return $pdo;
}

function mj_json(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function mj_input(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function mj_method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

function mj_require_auth(): array
{
    mj_start_session();
    $user = $_SESSION['mjf_user'] ?? null;
    if (!is_array($user) || empty($user['id'])) {
        mj_json(['success' => false, 'error' => 'Authentication required.'], 401);
    }
    return $user;
}

function mj_require_role(array $allowedRoles): array
{
    $user = mj_require_auth();
    $role = strtolower(trim((string) ($user['role'] ?? '')));
    $allowed = array_map('strtolower', $allowedRoles);
    if (!in_array($role, $allowed, true)) {
        mj_json([
            'success' => false,
            'error' => 'Access denied. Your account role does not have permission for this action.',
        ], 403);
    }
    return $user;
}

function mj_financial_year(string $dateStr): string
{
    $ts = strtotime($dateStr) ?: time();
    $year = (int) date('Y', $ts);
    $month = (int) date('n', $ts);
    $start = $month >= 4 ? $year : $year - 1;
    $end = $start + 1;
    return $start . '-' . substr((string) $end, -2);
}

function mj_next_doc_number(PDO $pdo, string $docType, string $docDate): array
{
    $fy = mj_financial_year($docDate);
    $shortFy = substr($fy, -5); // e.g. '26-27' for legacy rows
    $profile = $pdo->query('SELECT quote_prefix, invoice_prefix, challan_prefix, bill_prefix FROM company_profile WHERE id = 1')->fetch();

    // GST Tax Invoices use clean FY-resetting series: INV-001, INV-002, ...
    // Automatically resets to INV-001 on April 1 of every new Financial Year.
    if ($docType === 'invoice') {
        $stmt = $pdo->prepare("
            SELECT doc_number FROM documents
            WHERE doc_type = 'invoice'
              AND (financial_year = ? OR financial_year = ?)
              AND (doc_number LIKE 'INV-%' OR doc_number LIKE 'MJF/INV%')
        ");
        $stmt->execute([$fy, $shortFy]);
        $maxSeq = 0;
        foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $num) {
            if (is_string($num) && preg_match('/(\d+)$/', $num, $m)) {
                $val = (int) $m[1];
                if ($val > $maxSeq) {
                    $maxSeq = $val;
                }
            }
        }
        return [
            'fy' => $fy,
            'number' => 'INV-' . str_pad((string) ($maxSeq + 1), 3, '0', STR_PAD_LEFT),
        ];
    }

    $prefixMap = [
        'quotation' => $profile['quote_prefix'] ?? 'QTN',
        'challan' => $profile['challan_prefix'] ?? 'DC',
        'vendor_bill' => $profile['bill_prefix'] ?? 'BILL',
    ];
    $basePrefix = rtrim((string) ($prefixMap[$docType] ?? 'DOC'), '/-');
    $stmt = $pdo->prepare('SELECT doc_number FROM documents WHERE doc_type = ? AND (financial_year = ? OR financial_year = ?)');
    $stmt->execute([$docType, $fy, $shortFy]);
    $maxSeq = 0;
    foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $num) {
        if (is_string($num) && preg_match('/(\d+)$/', $num, $m)) {
            $val = (int) $m[1];
            if ($val > $maxSeq) {
                $maxSeq = $val;
            }
        }
    }
    return [
        'fy' => $fy,
        'number' => $basePrefix . '-' . str_pad((string) ($maxSeq + 1), 3, '0', STR_PAD_LEFT),
    ];
}

/** Recalculate GST document totals server-side (CGST+SGST for intra-state, IGST for inter-state). */
function mj_calculate_items(array $rawItems, bool $isInterstate): array
{
    $items = [];
    $subtotal = 0.0;
    $discountTotal = 0.0;
    $taxableTotal = 0.0;
    $taxTotal = 0.0;

    foreach ($rawItems as $idx => $row) {
        $qty = max(0.0, (float) ($row['quantity'] ?? 0));
        $rate = max(0.0, (float) ($row['rate'] ?? 0));
        $discPct = max(0.0, min(100.0, (float) ($row['discount_percent'] ?? 0)));
        $gstRate = max(0.0, min(28.0, (float) ($row['gst_rate'] ?? 18)));

        $lineBase = round($qty * $rate, 2);
        $lineDisc = round($lineBase * ($discPct / 100), 2);
        $taxable = round($lineBase - $lineDisc, 2);
        $tax = round($taxable * ($gstRate / 100), 2);
        $total = round($taxable + $tax, 2);

        $subtotal += $lineBase;
        $discountTotal += $lineDisc;
        $taxableTotal += $taxable;
        $taxTotal += $tax;

        $items[] = [
            'material_id' => !empty($row['material_id']) ? (int) $row['material_id'] : null,
            'item_name' => trim((string) ($row['item_name'] ?? 'Item')),
            'description' => trim((string) ($row['description'] ?? '')),
            'hsn_code' => trim((string) ($row['hsn_code'] ?? '')),
            'quantity' => $qty,
            'unit' => trim((string) ($row['unit'] ?? 'pcs')) ?: 'pcs',
            'rate' => $rate,
            'discount_percent' => $discPct,
            'taxable_amount' => $taxable,
            'gst_rate' => $gstRate,
            'tax_amount' => $tax,
            'total_amount' => $total,
            'sort_order' => (int) $idx,
        ];
    }

    $cgst = $isInterstate ? 0.0 : round($taxTotal / 2, 2);
    $sgst = $isInterstate ? 0.0 : round($taxTotal - $cgst, 2);
    $igst = $isInterstate ? round($taxTotal, 2) : 0.0;
    $exactGrand = $taxableTotal + $cgst + $sgst + $igst;
    $roundedGrand = round($exactGrand);
    $roundOff = round($roundedGrand - $exactGrand, 2);

    return [
        'items' => $items,
        'subtotal' => round($subtotal, 2),
        'discount_total' => round($discountTotal, 2),
        'taxable_total' => round($taxableTotal, 2),
        'cgst_total' => $cgst,
        'sgst_total' => $sgst,
        'igst_total' => $igst,
        'round_off' => $roundOff,
        'grand_total' => $roundedGrand,
    ];
}

function mj_sync_document_payment_status(PDO $pdo, int $docId): void
{
    $stmt = $pdo->prepare('SELECT doc_type, grand_total, status FROM documents WHERE id = ?');
    $stmt->execute([$docId]);
    $doc = $stmt->fetch();
    if (!$doc || in_array($doc['status'], ['cancelled', 'converted'], true)) {
        return;
    }

    $pStmt = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM payments WHERE document_id = ?');
    $pStmt->execute([$docId]);
    $paid = round((float) $pStmt->fetchColumn(), 2);
    $grand = (float) $doc['grand_total'];

    $newStatus = $doc['status'];
    if (in_array($doc['doc_type'], ['invoice', 'vendor_bill'], true)) {
        if ($paid >= $grand && $grand > 0) {
            $newStatus = 'paid';
        } elseif ($paid > 0) {
            $newStatus = 'partially_paid';
        } else {
            $newStatus = 'unpaid';
        }
    }

    $upd = $pdo->prepare('UPDATE documents SET paid_amount = ?, status = ? WHERE id = ?');
    $upd->execute([$paid, $newStatus, $docId]);
}
