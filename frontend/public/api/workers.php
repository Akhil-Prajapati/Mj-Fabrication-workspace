<?php
/**
 * MJ Fabrication — Worker Management & Hired Teams API
 * GET    /api/workers.php?month=YYYY-MM                          -> Workers + monthly attendance/wage/advance summary
 * GET    /api/workers.php?action=attendance&date=YYYY-MM-DD      -> Daily attendance sheet
 * GET    /api/workers.php?action=attendance_month&month=YYYY-MM  -> Monthly calendar counts per date
 * GET    /api/workers.php?action=transactions&id=X               -> Worker advance/payout ledger
 * GET    /api/workers.php?action=teams                           -> Hired teams list + work/paid/due summary
 * GET    /api/workers.php?action=team_detail&id=X                -> Single team + jobs + payments
 * POST   /api/workers.php                                        -> Add worker (defaults to monthly)
 * POST   /api/workers.php?action=attendance                      -> Save daily attendance (batch)
 * POST   /api/workers.php?action=transaction                     -> Record advance/payout/bonus/deduction
 * POST   /api/workers.php?action=team                            -> Add hired team
 * POST   /api/workers.php?action=team_job                        -> Add work order for hired team
 * POST   /api/workers.php?action=team_payment                    -> Record advance/payout for hired team
 * PUT    /api/workers.php?id=X                                   -> Update worker
 * PUT    /api/workers.php?action=transaction&id=X                -> Update advance/payout/bonus/deduction
 * PUT    /api/workers.php?action=team&id=X                       -> Update hired team
 * PUT    /api/workers.php?action=team_job&id=X                   -> Update team job
 * PUT    /api/workers.php?action=team_payment&id=X               -> Update team payment
 * DELETE /api/workers.php?id=X                                   -> Delete worker
 * DELETE /api/workers.php?action=transaction&id=X                -> Delete advance/payout/bonus/deduction
 * DELETE /api/workers.php?action=team&id=X                       -> Delete hired team
 * DELETE /api/workers.php?action=team_job&id=X                   -> Delete team job
 * DELETE /api/workers.php?action=team_payment&id=X               -> Delete team payment
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_require_role(['owner']);
$pdo = mj_db();
$method = mj_method();
$action = trim((string) ($_GET['action'] ?? ''));

/* -------------------------------------------------------------------------- */
/*                     Monthly Attendance Calendar Counts                     */
/* -------------------------------------------------------------------------- */
if ($method === 'GET' && $action === 'attendance_month') {
    $month = trim((string) ($_GET['month'] ?? date('Y-m')));
    if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
        $month = date('Y-m');
    }
    $start = $month . '-01';
    $end = date('Y-m-t', strtotime($start));
    $stmt = $pdo->prepare('
        SELECT work_date,
          SUM(CASE WHEN status = "present" THEN 1 ELSE 0 END) AS present_count,
          SUM(CASE WHEN status = "half_day" THEN 1 ELSE 0 END) AS half_day_count,
          SUM(CASE WHEN status = "absent" THEN 1 ELSE 0 END) AS absent_count,
          COUNT(*) AS total_marked
        FROM worker_attendance
        WHERE work_date BETWEEN ? AND ?
        GROUP BY work_date
        ORDER BY work_date ASC
    ');
    $stmt->execute([$start, $end]);
    mj_json(['success' => true, 'month' => $month, 'data' => $stmt->fetchAll()]);
}

/* -------------------------------------------------------------------------- */
/*                       Daily Attendance Sheet                               */
/* -------------------------------------------------------------------------- */
if ($method === 'GET' && $action === 'attendance') {
    $date = trim((string) ($_GET['date'] ?? date('Y-m-d')));
    $stmt = $pdo->prepare('
        SELECT w.id AS worker_id, w.name, w.role_skill, w.wage_type, w.wage_rate,
               a.status, a.overtime_hours, a.site_note
        FROM workers w
        LEFT JOIN worker_attendance a ON a.worker_id = w.id AND a.work_date = ?
        WHERE w.status = "active"
        ORDER BY w.wage_type DESC, w.name ASC
    ');
    $stmt->execute([$date]);
    mj_json(['success' => true, 'date' => $date, 'data' => $stmt->fetchAll()]);
}

/* -------------------------------------------------------------------------- */
/*                        Worker Transactions Ledger                          */
/* -------------------------------------------------------------------------- */
if ($method === 'GET' && $action === 'transactions') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id > 0) {
        $stmt = $pdo->prepare('SELECT t.*, w.name AS worker_name FROM worker_transactions t JOIN workers w ON w.id = t.worker_id WHERE t.worker_id = ? ORDER BY t.tx_date DESC, t.id DESC');
        $stmt->execute([$id]);
    } else {
        $stmt = $pdo->query('SELECT t.*, w.name AS worker_name FROM worker_transactions t JOIN workers w ON w.id = t.worker_id ORDER BY t.tx_date DESC, t.id DESC LIMIT 150');
    }
    mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
}

/* -------------------------------------------------------------------------- */
/*                        Hired Teams & Contractors                           */
/* -------------------------------------------------------------------------- */
if ($method === 'GET' && $action === 'teams') {
    try {
        $rows = $pdo->query('
            SELECT t.*,
              COALESCE((SELECT SUM(j.total_amount) FROM team_jobs j WHERE j.team_id = t.id), 0) AS total_work,
              COALESCE((SELECT SUM(p.amount) FROM team_payments p WHERE p.team_id = t.id), 0) AS total_paid,
              (SELECT COUNT(*) FROM team_jobs j WHERE j.team_id = t.id) AS jobs_count
            FROM teams t
            ORDER BY t.status ASC, t.team_name ASC
        ')->fetchAll();
        foreach ($rows as &$r) {
            $r['balance_due'] = round((float) $r['total_work'] - (float) $r['total_paid'], 2);
        }
        unset($r);
        mj_json(['success' => true, 'data' => $rows]);
    } catch (Throwable $e) {
        mj_json(['success' => false, 'error' => 'Teams tables not found yet. Import the latest schema.sql / migration SQL in phpMyAdmin.'], 500);
    }
}

if ($method === 'GET' && $action === 'team_detail') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Team ID required.'], 422);
    }
    try {
        $tStmt = $pdo->prepare('SELECT * FROM teams WHERE id = ?');
        $tStmt->execute([$id]);
        $team = $tStmt->fetch();
        if (!$team) {
            mj_json(['success' => false, 'error' => 'Team not found.'], 404);
        }
        $jStmt = $pdo->prepare('SELECT * FROM team_jobs WHERE team_id = ? ORDER BY work_date DESC, id DESC');
        $jStmt->execute([$id]);
        $pStmt = $pdo->prepare('SELECT * FROM team_payments WHERE team_id = ? ORDER BY payment_date DESC, id DESC');
        $pStmt->execute([$id]);
        mj_json([
            'success' => true,
            'team' => $team,
            'jobs' => $jStmt->fetchAll(),
            'payments' => $pStmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        mj_json(['success' => false, 'error' => 'Could not load team details.'], 500);
    }
}

if ($method === 'POST' && $action === 'team') {
    $b = mj_input();
    $teamName = trim((string) ($b['team_name'] ?? ''));
    if ($teamName === '') {
        mj_json(['success' => false, 'error' => 'Team name is required.'], 422);
    }
    $stmt = $pdo->prepare('
        INSERT INTO teams (team_name, leader_name, phone, work_specialty, default_rate, rate_unit, status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $teamName,
        trim((string) ($b['leader_name'] ?? '')),
        trim((string) ($b['phone'] ?? '')),
        trim((string) ($b['work_specialty'] ?? 'Shed Erection')) ?: 'Shed Erection',
        max(0.0, (float) ($b['default_rate'] ?? 0)),
        trim((string) ($b['rate_unit'] ?? 'fixed')) ?: 'fixed',
        ($b['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        trim((string) ($b['notes'] ?? '')),
    ]);
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId()], 201);
}

if (($method === 'PUT' || $method === 'PATCH') && $action === 'team') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Team ID required.'], 422);
    }
    $b = mj_input();
    $stmt = $pdo->prepare('
        UPDATE teams SET
          team_name = ?, leader_name = ?, phone = ?, work_specialty = ?,
          default_rate = ?, rate_unit = ?, status = ?, notes = ?
        WHERE id = ?
    ');
    $stmt->execute([
        trim((string) ($b['team_name'] ?? '')),
        trim((string) ($b['leader_name'] ?? '')),
        trim((string) ($b['phone'] ?? '')),
        trim((string) ($b['work_specialty'] ?? 'Shed Erection')) ?: 'Shed Erection',
        max(0.0, (float) ($b['default_rate'] ?? 0)),
        trim((string) ($b['rate_unit'] ?? 'fixed')) ?: 'fixed',
        ($b['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        trim((string) ($b['notes'] ?? '')),
        $id,
    ]);
    mj_json(['success' => true]);
}

if ($method === 'DELETE' && $action === 'team') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Team ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM teams WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

if ($method === 'POST' && $action === 'team_job') {
    $b = mj_input();
    $teamId = (int) ($b['team_id'] ?? 0);
    $siteName = trim((string) ($b['site_name'] ?? ''));
    if ($teamId <= 0 || $siteName === '') {
        mj_json(['success' => false, 'error' => 'Team and site/work name are required.'], 422);
    }
    $allowedModes = ['fixed', 'per_sqft', 'per_kg', 'per_day', 'members_x_days'];
    $mode = in_array($b['pricing_mode'] ?? '', $allowedModes, true) ? $b['pricing_mode'] : 'fixed';
    $qty = max(0.0, (float) ($b['qty'] ?? 1));
    $members = max(1, (int) ($b['members'] ?? 1));
    $rate = max(0.0, (float) ($b['rate'] ?? 0));
    $total = $mode === 'fixed'
        ? $rate
        : ($mode === 'members_x_days' ? $qty * $members * $rate : $qty * $rate);
    $total = round($total, 2);

    $stmt = $pdo->prepare('
        INSERT INTO team_jobs (team_id, site_name, work_date, pricing_mode, qty, members, rate, total_amount, status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $teamId,
        $siteName,
        trim((string) ($b['work_date'] ?? date('Y-m-d'))),
        $mode,
        $qty,
        $members,
        $rate,
        $total,
        ($b['status'] ?? 'active') === 'completed' ? 'completed' : 'active',
        trim((string) ($b['notes'] ?? '')),
    ]);
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId(), 'total_amount' => $total], 201);
}

if (($method === 'PUT' || $method === 'PATCH') && $action === 'team_job') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Job ID required.'], 422);
    }
    $b = mj_input();
    $siteName = trim((string) ($b['site_name'] ?? ''));
    if ($siteName === '') {
        mj_json(['success' => false, 'error' => 'Site/work name is required.'], 422);
    }
    $allowedModes = ['fixed', 'per_sqft', 'per_kg', 'per_day', 'members_x_days'];
    $mode = in_array($b['pricing_mode'] ?? '', $allowedModes, true) ? $b['pricing_mode'] : 'fixed';
    $qty = max(0.0, (float) ($b['qty'] ?? 1));
    $members = max(1, (int) ($b['members'] ?? 1));
    $rate = max(0.0, (float) ($b['rate'] ?? 0));
    $total = $mode === 'fixed'
        ? $rate
        : ($mode === 'members_x_days' ? $qty * $members * $rate : $qty * $rate);
    $total = round($total, 2);

    $stmt = $pdo->prepare('
        UPDATE team_jobs SET
          site_name = ?, work_date = ?, pricing_mode = ?, qty = ?, members = ?,
          rate = ?, total_amount = ?, status = ?, notes = ?
        WHERE id = ?
    ');
    $stmt->execute([
        $siteName,
        trim((string) ($b['work_date'] ?? date('Y-m-d'))),
        $mode,
        $qty,
        $members,
        $rate,
        $total,
        ($b['status'] ?? 'active') === 'completed' ? 'completed' : 'active',
        trim((string) ($b['notes'] ?? '')),
        $id,
    ]);
    mj_json(['success' => true, 'total_amount' => $total]);
}

if ($method === 'DELETE' && $action === 'team_job') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Job ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM team_jobs WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

if ($method === 'POST' && $action === 'team_payment') {
    $b = mj_input();
    $teamId = (int) ($b['team_id'] ?? 0);
    $amount = round((float) ($b['amount'] ?? 0), 2);
    if ($teamId <= 0 || $amount <= 0) {
        mj_json(['success' => false, 'error' => 'Team and positive amount are required.'], 422);
    }
    $txType = ($b['tx_type'] ?? 'payout') === 'advance' ? 'advance' : 'payout';
    $mode = in_array($b['payment_mode'] ?? '', ['cash', 'upi', 'bank'], true) ? $b['payment_mode'] : 'bank';
    $jobId = !empty($b['job_id']) ? (int) $b['job_id'] : null;

    $stmt = $pdo->prepare('
        INSERT INTO team_payments (team_id, job_id, tx_type, amount, payment_date, payment_mode, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $teamId,
        $jobId,
        $txType,
        $amount,
        trim((string) ($b['payment_date'] ?? date('Y-m-d'))),
        $mode,
        trim((string) ($b['notes'] ?? '')),
    ]);
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId()], 201);
}

if (($method === 'PUT' || $method === 'PATCH') && $action === 'team_payment') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Payment ID required.'], 422);
    }
    $b = mj_input();
    $amount = round((float) ($b['amount'] ?? 0), 2);
    if ($amount <= 0) {
        mj_json(['success' => false, 'error' => 'Positive amount is required.'], 422);
    }
    $txType = ($b['tx_type'] ?? 'payout') === 'advance' ? 'advance' : 'payout';
    $mode = in_array($b['payment_mode'] ?? '', ['cash', 'upi', 'bank'], true) ? $b['payment_mode'] : 'bank';
    $stmt = $pdo->prepare('
        UPDATE team_payments SET
          tx_type = ?, amount = ?, payment_date = ?, payment_mode = ?, notes = ?
        WHERE id = ?
    ');
    $stmt->execute([
        $txType,
        $amount,
        trim((string) ($b['payment_date'] ?? date('Y-m-d'))),
        $mode,
        trim((string) ($b['notes'] ?? '')),
        $id,
    ]);
    mj_json(['success' => true]);
}

if ($method === 'DELETE' && $action === 'team_payment') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Payment ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM team_payments WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

/* -------------------------------------------------------------------------- */
/*                    Workers Directory & Monthly Payroll                     */
/* -------------------------------------------------------------------------- */
if ($method === 'GET') {
    $month = trim((string) ($_GET['month'] ?? date('Y-m')));
    if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
        $month = date('Y-m');
    }
    $start = $month . '-01';
    $end = date('Y-m-t', strtotime($start));
    $daysInMonth = (int) date('t', strtotime($start));

    $workers = $pdo->query('SELECT * FROM workers ORDER BY status ASC, wage_type DESC, name ASC')->fetchAll();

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

        // Monthly workers: base salary prorated by present days (if attendance marked); Daily: days * rate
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

if (($method === 'PUT' || $method === 'PATCH') && $action === 'transaction') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Transaction ID required.'], 422);
    }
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
        UPDATE worker_transactions SET
          worker_id = ?, tx_type = ?, amount = ?, tx_date = ?, payment_mode = ?, notes = ?
        WHERE id = ?
    ');
    $stmt->execute([$wid, $type, $amount, $date, $mode, $notes, $id]);
    mj_json(['success' => true]);
}

if ($method === 'DELETE' && $action === 'transaction') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Transaction ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM worker_transactions WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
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
        ($b['wage_type'] ?? 'monthly') === 'daily' ? 'daily' : 'monthly',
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
        ($b['wage_type'] ?? 'monthly') === 'daily' ? 'daily' : 'monthly',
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
