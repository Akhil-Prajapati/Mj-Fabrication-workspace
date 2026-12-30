<?php
/**
 * MJ Fabrication — Dashboard KPIs, GST Reports & GSTR-1 / GSTR-2 Exports API
 * GET /api/reports.php?action=dashboard&month=YYYY-MM
 * GET /api/reports.php?action=gst&period=month|fy&month=YYYY-MM&fy=YYYY-YY
 * GET /api/reports.php?action=gstr_export&return=gstr1|gstr2&format=excel|json&period=month|fy&month=YYYY-MM&fy=YYYY-YY
 * GET /api/reports.php?action=export_csv&type=invoices|vendor_bills&period=month|fy&month=YYYY-MM&fy=YYYY-YY
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
$pdo = mj_db();
$action = trim((string) ($_GET['action'] ?? 'dashboard'));
if (in_array($action, ['gst', 'gstr_export', 'export_csv'], true)) {
    mj_require_role(['owner', 'accountant']);
} else {
    mj_require_role(['owner']);
}

/* ------------------------- Period Resolution (Month / FY) ------------------------- */

$period = in_array($_GET['period'] ?? 'month', ['month', 'fy', 'all'], true) ? $_GET['period'] : 'month';
$month = trim((string) ($_GET['month'] ?? date('Y-m')));
if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
    $month = date('Y-m');
}

function mj_current_fy(): string
{
    $y = (int) date('Y');
    $m = (int) date('n');
    return $m >= 4 ? "{$y}-" . substr((string) ($y + 1), -2) : ($y - 1) . '-' . substr((string) $y, -2);
}

$fy = trim((string) ($_GET['fy'] ?? mj_current_fy()));
if (!preg_match('/^(\d{4})-(\d{2})$/', $fy, $fyMatch)) {
    $fy = mj_current_fy();
    preg_match('/^(\d{4})-(\d{2})$/', $fy, $fyMatch);
}

if ($period === 'fy') {
    $startYear = (int) $fyMatch[1];
    $start = sprintf('%04d-04-01', $startYear);
    $end = sprintf('%04d-03-31', $startYear + 1);
    $periodLabel = "FY {$fy}";
    $fileSlug = "FY-{$fy}";
    $fpCode = "FY{$startYear}";
} else {
    $start = $month . '-01';
    $end = date('Y-m-t', strtotime($start));
    $periodLabel = $month;
    $fileSlug = $month;
    $fpCode = substr($month, 5, 2) . substr($month, 0, 4); // MMYYYY (GST Portal format)
}

function mj_xml(string $s): string
{
    return htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
}

function mj_dmy_dash(string $iso): string
{
    $ts = strtotime(substr($iso, 0, 10));
    return $ts ? date('d-m-Y', $ts) : $iso;
}

function mj_state_pos(string $code): string
{
    static $states = [
        '01' => 'Jammu & Kashmir', '02' => 'Himachal Pradesh', '03' => 'Punjab',
        '04' => 'Chandigarh', '05' => 'Uttarakhand', '06' => 'Haryana', '07' => 'Delhi',
        '08' => 'Rajasthan', '09' => 'Uttar Pradesh', '10' => 'Bihar', '11' => 'Sikkim',
        '12' => 'Arunachal Pradesh', '13' => 'Nagaland', '14' => 'Manipur', '15' => 'Mizoram',
        '16' => 'Tripura', '17' => 'Meghalaya', '18' => 'Assam', '19' => 'West Bengal',
        '20' => 'Jharkhand', '21' => 'Odisha', '22' => 'Chhattisgarh', '23' => 'Madhya Pradesh',
        '24' => 'Gujarat', '26' => 'Dadra & Nagar Haveli and Daman & Diu', '27' => 'Maharashtra',
        '29' => 'Karnataka', '30' => 'Goa', '31' => 'Lakshadweep', '32' => 'Kerala',
        '33' => 'Tamil Nadu', '34' => 'Puducherry', '35' => 'Andaman & Nicobar Islands',
        '36' => 'Telangana', '37' => 'Andhra Pradesh', '38' => 'Ladakh',
    ];
    $c = str_pad($code, 2, '0', STR_PAD_LEFT);
    return isset($states[$c]) ? "{$c}-{$states[$c]}" : $c;
}

function mj_fetch_available_fys(PDO $pdo): array
{
    $rows = $pdo->query('SELECT DISTINCT financial_year FROM documents WHERE financial_year IS NOT NULL AND financial_year != "" ORDER BY financial_year DESC')->fetchAll(PDO::FETCH_COLUMN);
    $cur = mj_current_fy();
    if (!in_array($cur, $rows, true)) {
        array_unshift($rows, $cur);
    }
    return array_values(array_unique($rows));
}

function mj_excel_sheet(string $name, array $headers, array $rows, array $numericCols = []): string
{
    $xml = '<Worksheet ss:Name="' . mj_xml(substr($name, 0, 31)) . '"><Table>';
    foreach ($headers as $i => $h) {
        $width = strlen((string) $h) > 16 ? 150 : 115;
        $xml .= '<Column ss:Width="' . $width . '"/>';
    }
    $xml .= '<Row ss:StyleID="hdr">';
    foreach ($headers as $h) {
        $xml .= '<Cell><Data ss:Type="String">' . mj_xml((string) $h) . '</Data></Cell>';
    }
    $xml .= '</Row>';
    foreach ($rows as $row) {
        $xml .= '<Row>';
        foreach (array_values($row) as $idx => $val) {
            if (in_array($idx, $numericCols, true) && is_numeric($val)) {
                $xml .= '<Cell ss:StyleID="num"><Data ss:Type="Number">' . round((float) $val, 2) . '</Data></Cell>';
            } else {
                $xml .= '<Cell><Data ss:Type="String">' . mj_xml((string) ($val ?? '')) . '</Data></Cell>';
            }
        }
        $xml .= '</Row>';
    }
    $xml .= '</Table></Worksheet>';
    return $xml;
}

function mj_output_excel(string $filename, array $sheets): void
{
    header('Content-Type: application/vnd.ms-excel; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Cache-Control: max-age=0');
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    echo '<?mso-application progid="Excel.Sheet"?>' . "\n";
    echo '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" '
        . 'xmlns:o="urn:schemas-microsoft-com:office:office" '
        . 'xmlns:x="urn:schemas-microsoft-com:office:excel" '
        . 'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'
        . '<Styles>'
        . '<Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Calibri" ss:Size="10"/></Style>'
        . '<Style ss:ID="hdr"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>'
        . '<Interior ss:Color="#1558B0" ss:Pattern="Solid"/></Style>'
        . '<Style ss:ID="num"><NumberFormat ss:Format="#,##0.00"/></Style>'
        . '</Styles>';
    foreach ($sheets as $s) {
        echo mj_excel_sheet($s['name'], $s['headers'], $s['rows'], $s['numericCols'] ?? []);
    }
    echo '</Workbook>';
    exit;
}

/**
 * Only genuine GST Tax Invoices (INV-* or MJF/INV*) are included in GST returns,
 * GSTR-1 exports, and invoice CSVs. Local/non-GST bills (e.g. REF-*, numeric '43')
 * remain visible to the owner in Billing but are excluded from GST filing totals.
 */
function mj_gst_invoice_filter_sql(string $docAlias = 'd'): string
{
    return "({$docAlias}.doc_number LIKE 'INV%' OR {$docAlias}.doc_number LIKE 'MJF/INV%')";
}

function mj_build_gstr_payload(PDO $pdo, string $returnType, string $start, string $end, string $fpCode, string $periodLabel): array
{
    $docType = $returnType === 'gstr2' ? 'vendor_bill' : 'invoice';
    $invOnlySql = $docType === 'invoice' ? ' AND ' . mj_gst_invoice_filter_sql('d') : '';
    $companyGstin = (string) ($pdo->query('SELECT gstin FROM company_profile WHERE id = 1')->fetchColumn() ?: '');

    $dStmt = $pdo->prepare("
        SELECT d.*, p.name AS party_name, p.gstin AS party_gstin
        FROM documents d
        JOIN parties p ON p.id = d.party_id
        WHERE d.doc_type = ? AND d.doc_date BETWEEN ? AND ? AND d.status != \"cancelled\"{$invOnlySql}
        ORDER BY d.doc_date ASC, d.id ASC
    ");
    $dStmt->execute([$docType, $start, $end]);
    $docs = $dStmt->fetchAll();

    $iStmt = $pdo->prepare("
        SELECT di.*, d.doc_number, d.doc_date, d.is_interstate, d.place_of_supply,
               p.name AS party_name, p.gstin AS party_gstin
        FROM document_items di
        JOIN documents d ON d.id = di.document_id
        JOIN parties p ON p.id = d.party_id
        WHERE d.doc_type = ? AND d.doc_date BETWEEN ? AND ? AND d.status != \"cancelled\"{$invOnlySql}
        ORDER BY d.doc_date ASC, di.document_id ASC, di.sort_order ASC
    ");
    $iStmt->execute([$docType, $start, $end]);
    $items = $iStmt->fetchAll();

    $itemsByDoc = [];
    $hsnMap = [];
    foreach ($items as $it) {
        $itemsByDoc[(int) $it['document_id']][] = $it;
        $hsn = trim((string) ($it['hsn_code'] ?? '')) ?: 'UNSPEC';
        $uqc = strtoupper(trim((string) ($it['unit'] ?? 'NOS'))) ?: 'NOS';
        $rt = round((float) ($it['gst_rate'] ?? 0), 2);
        $taxable = (float) ($it['taxable_amount'] ?? 0);
        $tax = (float) ($it['tax_amount'] ?? 0);
        $isInter = (int) ($it['is_interstate'] ?? 0) === 1;
        $key = "{$hsn}|{$uqc}|{$rt}";
        if (!isset($hsnMap[$key])) {
            $hsnMap[$key] = [
                'hsn_sc' => $hsn,
                'desc' => (string) ($it['item_name'] ?? ''),
                'uqc' => $uqc,
                'qty' => 0.0,
                'val' => 0.0,
                'rt' => $rt,
                'txval' => 0.0,
                'iamt' => 0.0,
                'camt' => 0.0,
                'samt' => 0.0,
                'csamt' => 0.0,
            ];
        }
        $hsnMap[$key]['qty'] += (float) ($it['quantity'] ?? 0);
        $hsnMap[$key]['val'] += $taxable + $tax;
        $hsnMap[$key]['txval'] += $taxable;
        if ($isInter) {
            $hsnMap[$key]['iamt'] += $tax;
        } else {
            $hsnMap[$key]['camt'] += $tax / 2.0;
            $hsnMap[$key]['samt'] += $tax / 2.0;
        }
    }

    $b2bByGstin = [];
    $b2bFlat = [];
    $b2csMap = [];
    $b2cl = [];
    $unregFlat = [];
    $totals = ['taxable' => 0.0, 'cgst' => 0.0, 'sgst' => 0.0, 'igst' => 0.0, 'grand' => 0.0, 'count' => count($docs)];

    foreach ($docs as $d) {
        $gstin = strtoupper(trim((string) ($d['party_gstin'] ?? '')));
        $hasGstin = strlen($gstin) === 15;
        $pos = str_pad(trim((string) ($d['place_of_supply'] ?? '24')), 2, '0', STR_PAD_LEFT);
        $isInter = (int) ($d['is_interstate'] ?? 0) === 1;
        $docItems = $itemsByDoc[(int) $d['id']] ?? [];

        // Group line items of this invoice by GST rate (official GST JSON structure)
        $rateBuckets = [];
        foreach ($docItems as $it) {
            $rt = round((float) ($it['gst_rate'] ?? 0), 2);
            $txval = (float) ($it['taxable_amount'] ?? 0);
            $tax = (float) ($it['tax_amount'] ?? 0);
            if (!isset($rateBuckets[$rt])) {
                $rateBuckets[$rt] = ['txval' => 0.0, 'iamt' => 0.0, 'camt' => 0.0, 'samt' => 0.0];
            }
            $rateBuckets[$rt]['txval'] += $txval;
            if ($isInter) {
                $rateBuckets[$rt]['iamt'] += $tax;
            } else {
                $rateBuckets[$rt]['camt'] += $tax / 2.0;
                $rateBuckets[$rt]['samt'] += $tax / 2.0;
            }
        }
        if (empty($rateBuckets)) {
            $rateBuckets[18.0] = [
                'txval' => (float) $d['taxable_total'],
                'iamt' => (float) $d['igst_total'],
                'camt' => (float) $d['cgst_total'],
                'samt' => (float) $d['sgst_total'],
            ];
        }

        $totals['taxable'] += (float) $d['taxable_total'];
        $totals['cgst'] += (float) $d['cgst_total'];
        $totals['sgst'] += (float) $d['sgst_total'];
        $totals['igst'] += (float) $d['igst_total'];
        $totals['grand'] += (float) $d['grand_total'];

        if ($hasGstin) {
            $jsonItems = [];
            $num = 1;
            foreach ($rateBuckets as $rt => $b) {
                $det = [
                    'rt' => $rt,
                    'txval' => round($b['txval'], 2),
                    'iamt' => round($b['iamt'], 2),
                    'camt' => round($b['camt'], 2),
                    'samt' => round($b['samt'], 2),
                    'csamt' => 0,
                ];
                $jsonItems[] = ['num' => $num++, 'itm_det' => $det];
                $b2bFlat[] = [
                    $gstin,
                    (string) $d['party_name'],
                    (string) $d['doc_number'],
                    mj_dmy_dash((string) $d['doc_date']),
                    round((float) $d['grand_total'], 2),
                    mj_state_pos($pos),
                    'N',
                    'Regular B2B',
                    $rt,
                    round($b['txval'], 2),
                    round($b['iamt'], 2),
                    round($b['camt'], 2),
                    round($b['samt'], 2),
                    0.0,
                ];
            }
            $b2bByGstin[$gstin][] = [
                'inum' => (string) $d['doc_number'],
                'idt' => mj_dmy_dash((string) $d['doc_date']),
                'val' => round((float) $d['grand_total'], 2),
                'pos' => $pos,
                'rchrg' => 'N',
                'inv_typ' => 'R',
                'itms' => $jsonItems,
            ];
        } else {
            foreach ($rateBuckets as $rt => $b) {
                $unregFlat[] = [
                    (string) $d['party_name'],
                    (string) $d['doc_number'],
                    mj_dmy_dash((string) $d['doc_date']),
                    mj_state_pos($pos),
                    round((float) $d['grand_total'], 2),
                    $rt,
                    round($b['txval'], 2),
                    round($b['iamt'], 2),
                    round($b['camt'], 2),
                    round($b['samt'], 2),
                ];

                if ($returnType === 'gstr1' && $isInter && (float) $d['grand_total'] > 250000) {
                    $b2cl[] = [
                        'pos' => $pos,
                        'inv' => [[
                            'inum' => (string) $d['doc_number'],
                            'idt' => mj_dmy_dash((string) $d['doc_date']),
                            'val' => round((float) $d['grand_total'], 2),
                            'itms' => [[
                                'num' => 1,
                                'itm_det' => [
                                    'rt' => $rt,
                                    'txval' => round($b['txval'], 2),
                                    'iamt' => round($b['iamt'], 2),
                                    'csamt' => 0,
                                ],
                            ]],
                        ]],
                    ];
                } else {
                    $sk = ($isInter ? 'INTER' : 'INTRA') . "|{$pos}|{$rt}";
                    if (!isset($b2csMap[$sk])) {
                        $b2csMap[$sk] = [
                            'sply_ty' => $isInter ? 'INTER' : 'INTRA',
                            'typ' => 'OE',
                            'pos' => $pos,
                            'rt' => $rt,
                            'txval' => 0.0,
                            'iamt' => 0.0,
                            'camt' => 0.0,
                            'samt' => 0.0,
                            'csamt' => 0.0,
                        ];
                    }
                    $b2csMap[$sk]['txval'] += $b['txval'];
                    $b2csMap[$sk]['iamt'] += $b['iamt'];
                    $b2csMap[$sk]['camt'] += $b['camt'];
                    $b2csMap[$sk]['samt'] += $b['samt'];
                }
            }
        }
    }

    $b2bJson = [];
    foreach ($b2bByGstin as $ctin => $invs) {
        $b2bJson[] = ['ctin' => $ctin, 'inv' => $invs];
    }

    $hsnData = [];
    $hsnRows = [];
    $num = 1;
    foreach ($hsnMap as $h) {
        $entry = [
            'num' => $num++,
            'hsn_sc' => $h['hsn_sc'],
            'desc' => $h['desc'],
            'uqc' => $h['uqc'],
            'qty' => round($h['qty'], 2),
            'val' => round($h['val'], 2),
            'rt' => $h['rt'],
            'txval' => round($h['txval'], 2),
            'iamt' => round($h['iamt'], 2),
            'camt' => round($h['camt'], 2),
            'samt' => round($h['samt'], 2),
            'csamt' => 0,
        ];
        $hsnData[] = $entry;
        $hsnRows[] = [
            $entry['hsn_sc'],
            $entry['desc'],
            $entry['uqc'],
            $entry['qty'],
            $entry['val'],
            $entry['rt'],
            $entry['txval'],
            $entry['iamt'],
            $entry['camt'],
            $entry['samt'],
            0.0,
        ];
    }

    $b2csJson = array_map(function ($r) {
        return [
            'sply_ty' => $r['sply_ty'],
            'typ' => $r['typ'],
            'pos' => $r['pos'],
            'rt' => $r['rt'],
            'txval' => round($r['txval'], 2),
            'iamt' => round($r['iamt'], 2),
            'camt' => round($r['camt'], 2),
            'samt' => round($r['samt'], 2),
            'csamt' => 0,
        ];
    }, array_values($b2csMap));

    return [
        'gstin' => $companyGstin,
        'fp' => $fpCode,
        'period' => $periodLabel,
        'return' => strtoupper($returnType),
        'totals' => array_map(fn($v) => is_float($v) ? round($v, 2) : $v, $totals),
        'b2b_count' => count($b2bFlat),
        'unreg_count' => count($unregFlat),
        'b2b_json' => $b2bJson,
        'b2cl_json' => $b2cl,
        'b2cs_json' => $b2csJson,
        'hsn_json' => ['data' => $hsnData],
        'b2b_rows' => $b2bFlat,
        'unreg_rows' => $unregFlat,
        'hsn_rows' => $hsnRows,
    ];
}

/* ------------------------- GSTR-1 / GSTR-2 Export Endpoint ------------------------- */

if ($action === 'gstr_export') {
    $returnType = ($_GET['return'] ?? 'gstr1') === 'gstr2' ? 'gstr2' : 'gstr1';
    $format = ($_GET['format'] ?? 'excel') === 'json' ? 'json' : 'excel';
    $payload = mj_build_gstr_payload($pdo, $returnType, $start, $end, $fpCode, $periodLabel);
    $retUpper = strtoupper($returnType);

    if ($format === 'json') {
        $jsonDoc = [
            'gstin' => $payload['gstin'],
            'fp' => $payload['fp'],
            'return_type' => $retUpper,
            'period_label' => $payload['period'],
            'gt' => $payload['totals']['grand'],
            'cur_gt' => $payload['totals']['grand'],
            'b2b' => $payload['b2b_json'],
        ];
        if ($returnType === 'gstr1') {
            $jsonDoc['b2cl'] = $payload['b2cl_json'];
            $jsonDoc['b2cs'] = $payload['b2cs_json'];
        } else {
            $jsonDoc['unregistered_inward'] = $payload['unreg_rows'];
            $jsonDoc['itc_summary'] = $payload['totals'];
        }
        $jsonDoc['hsn'] = $payload['hsn_json'];

        header('Content-Type: application/json; charset=utf-8');
        header("Content-Disposition: attachment; filename=\"MJF-{$retUpper}-{$fileSlug}.json\"");
        echo json_encode($jsonDoc, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    $summaryRows = [
        ['Return Type', $retUpper === 'GSTR1' ? 'GSTR-1 (Outward Supplies / Sales)' : 'GSTR-2 (Inward Supplies / Vendor ITC)'],
        ['Business GSTIN', $payload['gstin'] ?: 'Not set'],
        ['Period', $payload['period']],
        ['Date Range', "{$start} to {$end}"],
        ['Total Invoices / Bills', $payload['totals']['count']],
        ['Registered B2B Rows', $payload['b2b_count']],
        ['Unregistered / B2C Rows', $payload['unreg_count']],
        ['Total Taxable Value (INR)', $payload['totals']['taxable']],
        ['Total CGST (INR)', $payload['totals']['cgst']],
        ['Total SGST (INR)', $payload['totals']['sgst']],
        ['Total IGST (INR)', $payload['totals']['igst']],
        ['Grand Total Value (INR)', $payload['totals']['grand']],
    ];

    $b2bTitle = $returnType === 'gstr2' ? 'B2B (ITC)' : 'B2B';
    $partyLabel = $returnType === 'gstr2' ? 'Supplier Name' : 'Receiver Name';
    $b2bHeaders = [
        'GSTIN/UIN', $partyLabel, 'Invoice Number', 'Invoice Date', 'Invoice Value',
        'Place Of Supply', 'Reverse Charge', 'Invoice Type', 'Rate (%)',
        'Taxable Value', 'Integrated Tax (IGST)', 'Central Tax (CGST)', 'State/UT Tax (SGST)', 'Cess',
    ];
    $unregTitle = $returnType === 'gstr2' ? 'Unregistered' : 'B2CS & Unregistered';
    $unregHeaders = [
        'Party Name', 'Invoice Number', 'Invoice Date', 'Place Of Supply',
        'Invoice Value', 'Rate (%)', 'Taxable Value', 'IGST', 'CGST', 'SGST',
    ];
    $hsnHeaders = [
        'HSN / SAC', 'Description', 'UQC', 'Total Quantity', 'Total Value',
        'Rate (%)', 'Taxable Value', 'Integrated Tax (IGST)', 'Central Tax (CGST)', 'State/UT Tax (SGST)', 'Cess',
    ];

    mj_output_excel("MJF-{$retUpper}-{$fileSlug}.xls", [
        ['name' => 'Summary', 'headers' => ['Metric', 'Value'], 'rows' => $summaryRows, 'numericCols' => [1]],
        ['name' => $b2bTitle, 'headers' => $b2bHeaders, 'rows' => $payload['b2b_rows'], 'numericCols' => [4, 8, 9, 10, 11, 12, 13]],
        ['name' => $unregTitle, 'headers' => $unregHeaders, 'rows' => $payload['unreg_rows'], 'numericCols' => [4, 5, 6, 7, 8, 9]],
        ['name' => 'HSN Summary', 'headers' => $hsnHeaders, 'rows' => $payload['hsn_rows'], 'numericCols' => [3, 4, 5, 6, 7, 8, 9, 10]],
    ]);
}

/* ------------------------- Legacy CSV Export (Month / FY) ------------------------- */

if ($action === 'export_csv') {
    $type = ($_GET['type'] ?? 'invoices') === 'vendor_bills' ? 'vendor_bill' : 'invoice';
    $invOnlySql = $type === 'invoice' ? ' AND ' . mj_gst_invoice_filter_sql('d') : '';
    $stmt = $pdo->prepare("
        SELECT d.doc_number, d.doc_date, p.name AS party, p.gstin, d.place_of_supply,
               d.taxable_total, d.cgst_total, d.sgst_total, d.igst_total,
               d.grand_total, d.paid_amount, d.status
        FROM documents d
        JOIN parties p ON p.id = d.party_id
        WHERE d.doc_type = ? AND d.doc_date BETWEEN ? AND ? AND d.status != \"cancelled\"{$invOnlySql}
        ORDER BY d.doc_date ASC
    ");
    $stmt->execute([$type, $start, $end]);
    header('Content-Type: text/csv; charset=utf-8');
    header("Content-Disposition: attachment; filename=\"mjf-{$type}-{$fileSlug}.csv\"");
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Doc Number', 'Date', 'Party', 'GSTIN', 'POS', 'Taxable', 'CGST', 'SGST', 'IGST', 'Grand Total', 'Paid', 'Status']);
    foreach ($stmt->fetchAll() as $row) {
        fputcsv($out, array_values($row));
    }
    fclose($out);
    exit;
}

/* ------------------------- GST Summary & Trend Endpoint ------------------------- */

if ($action === 'gst') {
    $gstInvCond = mj_gst_invoice_filter_sql('d');
    $gstInvCondPlain = mj_gst_invoice_filter_sql('documents');
    $salesStmt = $pdo->prepare("
        SELECT COALESCE(SUM(d.taxable_total),0) AS taxable, COALESCE(SUM(d.cgst_total),0) AS cgst,
               COALESCE(SUM(d.sgst_total),0) AS sgst, COALESCE(SUM(d.igst_total),0) AS igst,
               COALESCE(SUM(d.grand_total),0) AS total, COUNT(*) AS count,
               SUM(CASE WHEN LENGTH(TRIM(COALESCE(p.gstin, \"\"))) = 15 THEN 1 ELSE 0 END) AS b2b_count,
               SUM(CASE WHEN LENGTH(TRIM(COALESCE(p.gstin, \"\"))) != 15 THEN 1 ELSE 0 END) AS b2c_count
        FROM documents d
        JOIN parties p ON p.id = d.party_id
        WHERE d.doc_type = \"invoice\" AND {$gstInvCond} AND d.doc_date BETWEEN ? AND ? AND d.status != \"cancelled\"
    ");
    $salesStmt->execute([$start, $end]);
    $sales = $salesStmt->fetch();

    $purStmt = $pdo->prepare('
        SELECT COALESCE(SUM(d.taxable_total),0) AS taxable, COALESCE(SUM(d.cgst_total),0) AS cgst,
               COALESCE(SUM(d.sgst_total),0) AS sgst, COALESCE(SUM(d.igst_total),0) AS igst,
               COALESCE(SUM(d.grand_total),0) AS total, COUNT(*) AS count,
               SUM(CASE WHEN LENGTH(TRIM(COALESCE(p.gstin, ""))) = 15 THEN 1 ELSE 0 END) AS b2b_count,
               SUM(CASE WHEN LENGTH(TRIM(COALESCE(p.gstin, ""))) != 15 THEN 1 ELSE 0 END) AS b2c_count
        FROM documents d
        JOIN parties p ON p.id = d.party_id
        WHERE d.doc_type = "vendor_bill" AND d.doc_date BETWEEN ? AND ? AND d.status != "cancelled"
    ');
    $purStmt->execute([$start, $end]);
    $purchases = $purStmt->fetch();

    if ($period === 'fy') {
        $trendStmt = $pdo->prepare("
            SELECT DATE_FORMAT(doc_date, \"%Y-%m\") AS ym,
                   SUM(CASE WHEN doc_type = \"invoice\" AND {$gstInvCondPlain} THEN grand_total ELSE 0 END) AS sales,
                   SUM(CASE WHEN doc_type = \"vendor_bill\" THEN grand_total ELSE 0 END) AS vendor_bills
            FROM documents
            WHERE status != \"cancelled\" AND doc_date BETWEEN ? AND ?
            GROUP BY ym
            ORDER BY ym ASC
        ");
        $trendStmt->execute([$start, $end]);
        $trend = $trendStmt->fetchAll();
    } elseif ($period === 'all') {
        $trendStmt = $pdo->query("
            SELECT financial_year AS ym,
                   SUM(CASE WHEN doc_type = \"invoice\" AND {$gstInvCondPlain} THEN grand_total ELSE 0 END) AS sales,
                   SUM(CASE WHEN doc_type = \"vendor_bill\" THEN grand_total ELSE 0 END) AS vendor_bills
            FROM documents
            WHERE status != \"cancelled\" AND financial_year IS NOT NULL AND financial_year != \"\"
            GROUP BY financial_year
            ORDER BY financial_year ASC
        ");
        $trend = $trendStmt->fetchAll();
    } else {
        $trendStmt = $pdo->query("
            SELECT DATE_FORMAT(doc_date, \"%Y-%m\") AS ym,
                   SUM(CASE WHEN doc_type = \"invoice\" AND {$gstInvCondPlain} THEN grand_total ELSE 0 END) AS sales,
                   SUM(CASE WHEN doc_type = \"vendor_bill\" THEN grand_total ELSE 0 END) AS vendor_bills
            FROM documents
            WHERE status != \"cancelled\" AND doc_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY ym
            ORDER BY ym ASC
        ");
        $trend = $trendStmt->fetchAll();
    }

    // Cast SQL DECIMAL strings to real JSON floats so Recharts scales Y-axis accurately
    $trend = array_map(fn($r) => [
        'ym' => (string) $r['ym'],
        'sales' => round((float) $r['sales'], 2),
        'vendor_bills' => round((float) $r['vendor_bills'], 2),
    ], $trend);

    mj_json([
        'success' => true,
        'period' => $period,
        'month' => $month,
        'fy' => $fy,
        'period_label' => $periodLabel,
        'available_fys' => mj_fetch_available_fys($pdo),
        'sales' => $sales,
        'purchases' => $purchases,
        'net_gst_payable' => round(
            ((float) $sales['cgst'] + (float) $sales['sgst'] + (float) $sales['igst']) -
            ((float) $purchases['cgst'] + (float) $purchases['sgst'] + (float) $purchases['igst']),
            2
        ),
        'trend' => $trend,
    ]);
}

/* ------------------------- Default: Dashboard KPIs ------------------------- */

$monthSales = $pdo->prepare('SELECT COALESCE(SUM(grand_total), 0) FROM documents WHERE doc_type = "invoice" AND doc_date BETWEEN ? AND ? AND status != "cancelled"');
$monthSales->execute([$start, $end]);

$monthBills = $pdo->prepare('SELECT COALESCE(SUM(grand_total), 0) FROM documents WHERE doc_type = "vendor_bill" AND doc_date BETWEEN ? AND ? AND status != "cancelled"');
$monthBills->execute([$start, $end]);

$monthCollected = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM payments WHERE direction = "in" AND payment_date BETWEEN ? AND ?');
$monthCollected->execute([$start, $end]);

$totalReceivable = (float) $pdo->query('
    SELECT COALESCE(SUM(grand_total - paid_amount), 0)
    FROM documents WHERE doc_type = "invoice" AND status IN ("unpaid","partially_paid","overdue","sent")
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
