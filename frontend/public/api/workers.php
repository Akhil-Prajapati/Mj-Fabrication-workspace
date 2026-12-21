<?php
/**
 * MJ Fabrication — Worker Management API (Directory, Attendance, Advances & Payroll Summary)
 * GET    /api/workers.php?month=YYYY-MM                  -> Workers + monthly attendance/wage summary
 * GET    /api/workers.php?action=attendance&date=YYYY-MM-DD -> Daily attendance sheet
 * GET    /api/workers.php?action=transactions&id=X       -> Worker advance/payout ledger
 * POST   /api/workers.php                                -> Add worker
 * POST   /api/workers.php?action=attendance              -> Save daily attendance (batch or single)
 * POST   /api/workers.php?action=transaction             -> Record advance/upad/payout/bonus/deduction
 * PUT    /api/workers.php?id=X                           -> Update worker
 * DELETE /api/workers.php?id=X                           -> Delete worker
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_require_auth();
$pdo = mj_db();
$method = mj_method();
$action = trim((string) ($_GET['action'] ?? ''));

if ($method === 'GET' && $action === 'attendance') {
    $date = trim((string) ($_GET['date'] ?? date('Y-m-d')));
    $stmt = $pdo->prepare('
        SELECT w.id AS worker_id, w.name, w.role_skill, w.wage_type, w.wage_rate,
               a.status, a.overtime_hours, a.site_note
        FROM workers w
        LEFT JOIN worker_attendance a ON a.worker_id = w.id AND a.work_date = ?
        WHERE w.status = "active"
        ORDER BY w.name ASC
    ');
    $stmt->execute([$date]);
    mj_json(['success' => true, 'date' => $date, 'data' => $stmt->fetchAll()]);
}

if ($method === 'GET' && $action === 'transactions') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id > 0) {
        $stmt = $pdo->prepare('SELECT t.*, w.name AS worker_name FROM worker_transactions t JOIN workers w ON w.id = t.worker_id WHERE t.worker_id = ? ORDER BY t.tx_date DESC, t.id DESC');
        $stmt->execute([$id]);
    } else {
        $stmt = $pdo->query('SELECT t.*, w.name AS worker_name FROM worker_transactions t JOIN workers w ON w.id = t.worker_id ORDER BY t.tx_date DESC, t.id DESC LIMIT 100');
    }
    mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
}

if ($method === 'GET') {
    $month = trim((string) ($_GET['month'] ?? date('Y-m')));
    if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
        $month = date('Y-m');
    }
    $start = $month . '-01';
    $end = date('Y-m-t', strtotime($start));
    $daysInMonth = (int) date('t', strtotime($start));

    $workers = $pdo->query('SELECT * FROM workers ORDER BY status ASC, name ASC')->fetchAll();

    $attStmt = $pdo->prepare('
        SELECT worker_id,
          SUM(CASE WHEN status = "present" THEN 1 WHEN status = "half_day" THEN 0.5 ELSE 0 END) AS days_worked,
          SUM(CASE WHEN status = "absent" THEN 1 ELSE 0 END) AS days_absent,
          COALESCE(SUM(overtime_hours), 0) AS ot_hours
        FROM worker_attendance
        WHERE work_date BETWEEN ? AND ?
        GROUP BY worker_id
    ');
    $attStmt->execute([$start, $end]);
    $attMap = [];
    foreach ($attStmt->fetchAll() as $a) {
        $attMap[(int) $a['worker_id']] = $a;
    }

    $txStmt = $pdo->prepare('
        SELECT worker_id,
          COALESCE(SUM(CASE WHEN tx_type = "advance" THEN amount ELSE 0 END), 0) AS advances,
          COALESCE(SUM(CASE WHEN tx_type = "payout" THEN amount ELSE 0 END), 0) AS payouts,
          COALESCE(SUM(CASE WHEN tx_type = "bonus" THEN amount ELSE 0 END), 0) AS bonuses,
          COALESCE(SUM(CASE WHEN tx_type = "deduction" THEN amount ELSE 0 END), 0) AS deductions
        FROM worker_transactions
        WHERE tx_date BETWEEN ? AND ?
        GROUP BY worker_id
    ');
    $txStmt->execute([$start, $end]);
    $txMap = [];
    foreach ($txStmt->fetchAll() as $tx) {
        $txMap[(int) $tx['worker_id']] = $tx;
    }

    foreach ($workers as &$w) {
        $wid = (int) $w['id'];
        $att = $attMap[$wid] ?? ['days_worked' => 0, 'days_absent' => 0, 'ot_hours' => 0];
        $tx = $txMap[$wid] ?? ['advances' => 0, 'payouts' => 0, 'bonuses' => 0, 'deductions' => 0];
        $daysWorked = (float) $att['days_worked'];
        $otHours = (float) $att['ot_hours'];
        $rate = (float) $w['wage_rate'];

        $dailyRate = $w['wage_type'] === 'monthly' ? ($rate / max(1, $daysInMonth)) : $rate;
        $earned = round($daysWorked * $dailyRate, 2);
        $otPay = round($otHours * ($dailyRate / 8), 2);
        $advances = (float) $tx['advances'];
        $payouts = (float) $tx['payouts'];
        $bonuses = (float) $tx['bonuses'];
        $deductions = (float) $tx['deductions'];

        $w['month_days_worked'] = $daysWorked;
        $w['month_absent'] = (int) $att['days_absent'];
        $w['month_ot_hours'] = $otHours;
        $w['month_earned'] = round($earned + $otPay + $bonuses, 2);
        $w['month_advances'] = $advances;
        $w['month_payouts'] = $payouts;
        $w['month_deductions'] = $deductions;
        $w['month_net_due'] = round($earned + $otPay + $bonuses - $advances - $payouts - $deductions, 2);
    }
    unset($w);

    mj_json(['success' => true, 'month' => $month, 'data' => $workers]);
}

if ($method === 'POST' && $action === 'attendance') {
    $b = mj_input();
    $date = trim((string) ($b['work_date'] ?? date('Y-m-d')));
    $records = is_array($b['records'] ?? null) ? $b['records'] : [$b];

    $stmt = $pdo->prepare('
        INSERT INTO worker_attendance (worker_id, work_date, status, overtime_hours, site_note)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          status = VALUES(status),
          overtime_hours = VALUES(overtime_hours),
          site_note = VALUES(site_note)
    ');
    $pdo->beginTransaction();
    try {
        foreach ($records as $r) {
            $wid = (int) ($r['worker_id'] ?? 0);
            if ($wid <= 0) {
                continue;
            }
            $st = in_array($r['status'] ?? '', ['present', 'half_day', 'absent'], true) ? $r['status'] : 'present';
            $ot = max(0.0, (float) ($r['overtime_hours'] ?? 0));
            $note = trim((string) ($r['site_note'] ?? ''));
            $stmt->execute([$wid, $date, $st, $ot, $note]);
        }
        $pdo->commit();
        mj_json(['success' => true, 'work_date' => $date]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mj_json(['success' => false, 'error' => 'Failed to save attendance.'], 500);
    }
}

if ($method === 'POST' && $action === 'transaction') {
    $b = mj_input();
    $wid = (int) ($b['worker_id'] ?? 0);
    $type = in_array($b['tx_type'] ?? '', ['advance', 'payout', 'bonus', 'deduction'], true) ? $b['tx_type'] : 'advance';
    $amount = round((float) ($b['amount'] ?? 0), 2);
    $date = trim((string) ($b['tx_date'] ?? date('Y-m-d')));
    $mode = in_array($b['payment_mode'] ?? '', ['cash', 'upi', 'bank'], true) ? $b['payment_mode'] : 'cash';
    $notes = trim((string) ($b['notes'] ?? ''));

    if ($wid <= 0 || $amount <= 0) {
        mj_json(['success' => false, 'error' => 'Worker and positive amount are required.'], 422);
    }

    $stmt = $pdo->prepare('
        INSERT INTO worker_transactions (worker_id, tx_type, amount, tx_date, payment_mode, notes)
        VALUES (?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([$wid, $type, $amount, $date, $mode, $notes]);
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId()], 201);
}

if ($method === 'POST') {
    $b = mj_input();
    $name = trim((string) ($b['name'] ?? ''));
    if ($name === '') {
        mj_json(['success' => false, 'error' => 'Worker name is required.'], 422);
    }
    $stmt = $pdo->prepare('
        INSERT INTO workers (name, phone, role_skill, wage_type, wage_rate, join_date, status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $name,
        trim((string) ($b['phone'] ?? '')),
        trim((string) ($b['role_skill'] ?? 'Welder')) ?: 'Welder',
        ($b['wage_type'] ?? 'daily') === 'monthly' ? 'monthly' : 'daily',
        max(0.0, (float) ($b['wage_rate'] ?? 0)),
        trim((string) ($b['join_date'] ?? '')) ?: date('Y-m-d'),
        ($b['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        trim((string) ($b['notes'] ?? '')),
    ]);
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId()], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Worker ID required.'], 422);
    }
    $b = mj_input();
    $stmt = $pdo->prepare('
        UPDATE workers SET
          name = ?, phone = ?, role_skill = ?, wage_type = ?, wage_rate = ?, status = ?, notes = ?
        WHERE id = ?
    ');
    $stmt->execute([
        trim((string) ($b['name'] ?? '')),
        trim((string) ($b['phone'] ?? '')),
        trim((string) ($b['role_skill'] ?? 'Welder')) ?: 'Welder',
        ($b['wage_type'] ?? 'daily') === 'monthly' ? 'monthly' : 'daily',
        max(0.0, (float) ($b['wage_rate'] ?? 0)),
        ($b['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        trim((string) ($b['notes'] ?? '')),
        $id,
    ]);
    mj_json(['success' => true]);
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Worker ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM workers WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
