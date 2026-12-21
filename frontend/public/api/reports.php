<?php
/**
 * MJ Fabrication — Dashboard KPIs & GST / Financial Reports API
 * GET /api/reports.php?action=dashboard&month=YYYY-MM
 * GET /api/reports.php?action=gst&month=YYYY-MM
 * GET /api/reports.php?action=export_csv&type=invoices|vendor_bills&month=YYYY-MM
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_require_auth();
$pdo = mj_db();
$action = trim((string) ($_GET['action'] ?? 'dashboard'));
$month = trim((string) ($_GET['month'] ?? date('Y-m')));
if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
    $month = date('Y-m');
}
$start = $month . '-01';
$end = date('Y-m-t', strtotime($start));

if ($action === 'export_csv') {
    $type = ($_GET['type'] ?? 'invoices') === 'vendor_bills' ? 'vendor_bill' : 'invoice';
    $stmt = $pdo->prepare('
        SELECT d.doc_number, d.doc_date, p.name AS party, p.gstin, d.place_of_supply,
               d.taxable_total, d.cgst_total, d.sgst_total, d.igst_total,
               d.grand_total, d.paid_amount, d.status
        FROM documents d
        JOIN parties p ON p.id = d.party_id
        WHERE d.doc_type = ? AND d.doc_date BETWEEN ? AND ? AND d.status != "cancelled"
        ORDER BY d.doc_date ASC
    ');
    $stmt->execute([$type, $start, $end]);
    header('Content-Type: text/csv; charset=utf-8');
    header("Content-Disposition: attachment; filename=\"mjf-{$type}-{$month}.csv\"");
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Doc Number', 'Date', 'Party', 'GSTIN', 'POS', 'Taxable', 'CGST', 'SGST', 'IGST', 'Grand Total', 'Paid', 'Status']);
    foreach ($stmt->fetchAll() as $row) {
        fputcsv($out, array_values($row));
    }
    fclose($out);
    exit;
}

if ($action === 'gst') {
    $salesStmt = $pdo->prepare('
        SELECT COALESCE(SUM(taxable_total),0) AS taxable, COALESCE(SUM(cgst_total),0) AS cgst,
               COALESCE(SUM(sgst_total),0) AS sgst, COALESCE(SUM(igst_total),0) AS igst,
               COALESCE(SUM(grand_total),0) AS total, COUNT(*) AS count
        FROM documents
        WHERE doc_type = "invoice" AND doc_date BETWEEN ? AND ? AND status != "cancelled"
    ');
    $salesStmt->execute([$start, $end]);
    $sales = $salesStmt->fetch();

    $purStmt = $pdo->prepare('
        SELECT COALESCE(SUM(taxable_total),0) AS taxable, COALESCE(SUM(cgst_total),0) AS cgst,
               COALESCE(SUM(sgst_total),0) AS sgst, COALESCE(SUM(igst_total),0) AS igst,
               COALESCE(SUM(grand_total),0) AS total, COUNT(*) AS count
        FROM documents
        WHERE doc_type = "vendor_bill" AND doc_date BETWEEN ? AND ? AND status != "cancelled"
    ');
    $purStmt->execute([$start, $end]);
    $purchases = $purStmt->fetch();

    // Last 6 months sales vs vendor bills
    $trendStmt = $pdo->query('
        SELECT DATE_FORMAT(doc_date, "%Y-%m") AS ym,
               SUM(CASE WHEN doc_type = "invoice" THEN grand_total ELSE 0 END) AS sales,
               SUM(CASE WHEN doc_type = "vendor_bill" THEN grand_total ELSE 0 END) AS vendor_bills
        FROM documents
        WHERE status != "cancelled" AND doc_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY ym
        ORDER BY ym ASC
    ');

    mj_json([
        'success' => true,
        'month' => $month,
        'sales' => $sales,
        'purchases' => $purchases,
        'net_gst_payable' => round(
            ((float) $sales['cgst'] + (float) $sales['sgst'] + (float) $sales['igst']) -
            ((float) $purchases['cgst'] + (float) $purchases['sgst'] + (float) $purchases['igst']),
            2
        ),
        'trend' => $trendStmt->fetchAll(),
    ]);
}

// Default: Dashboard KPIs
$monthSales = $pdo->prepare('SELECT COALESCE(SUM(grand_total), 0) FROM documents WHERE doc_type = "invoice" AND doc_date BETWEEN ? AND ? AND status != "cancelled"');
$monthSales->execute([$start, $end]);

$monthBills = $pdo->prepare('SELECT COALESCE(SUM(grand_total), 0) FROM documents WHERE doc_type = "vendor_bill" AND doc_date BETWEEN ? AND ? AND status != "cancelled"');
$monthBills->execute([$start, $end]);

$monthCollected = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM payments WHERE direction = "in" AND payment_date BETWEEN ? AND ?');
$monthCollected->execute([$start, $end]);

$totalReceivable = (float) $pdo->query('
    SELECT COALESCE(SUM(grand_total - paid_amount), 0)
    FROM documents WHERE doc_type = "invoice" AND status IN ("unpaid","partially_paid","overdue")
')->fetchColumn();

$totalPayable = (float) $pdo->query('
    SELECT COALESCE(SUM(grand_total - paid_amount), 0)
    FROM documents WHERE doc_type = "vendor_bill" AND status IN ("unpaid","partially_paid","overdue")
')->fetchColumn();

$openQuotes = (int) $pdo->query('SELECT COUNT(*) FROM documents WHERE doc_type = "quotation" AND status IN ("draft","sent","accepted")')->fetchColumn();
$newEnquiries = (int) $pdo->query('SELECT COUNT(*) FROM enquiries WHERE status = "new"')->fetchColumn();
$lowStock = (int) $pdo->query('SELECT COUNT(*) FROM materials WHERE stock_qty <= min_stock_qty')->fetchColumn();
$activeWorkers = (int) $pdo->query('SELECT COUNT(*) FROM workers WHERE status = "active"')->fetchColumn();
$stockValue = (float) $pdo->query('SELECT COALESCE(SUM(stock_qty * buy_rate), 0) FROM materials')->fetchColumn();

$recentDocs = $pdo->query('
    SELECT d.id, d.doc_type, d.doc_number, d.doc_date, d.grand_total, d.paid_amount, d.status, p.name AS party_name
    FROM documents d JOIN parties p ON p.id = d.party_id
    ORDER BY d.id DESC LIMIT 6
')->fetchAll();

$recentEnq = $pdo->query('SELECT id, name, phone, project_type, status, created_at FROM enquiries ORDER BY id DESC LIMIT 5')->fetchAll();

mj_json([
    'success' => true,
    'month' => $month,
    'kpis' => [
        'month_sales' => round((float) $monthSales->fetchColumn(), 2),
        'month_collected' => round((float) $monthCollected->fetchColumn(), 2),
        'month_vendor_bills' => round((float) $monthBills->fetchColumn(), 2),
        'total_receivable' => round($totalReceivable, 2),
        'total_payable' => round($totalPayable, 2),
        'open_quotes' => $openQuotes,
        'new_enquiries' => $newEnquiries,
        'low_stock' => $lowStock,
        'active_workers' => $activeWorkers,
        'stock_value' => round($stockValue, 2),
    ],
    'recent_documents' => $recentDocs,
    'recent_enquiries' => $recentEnq,
]);
