<?php
/**
 * MJ Fabrication — Materials & Raw Stock Management API
 * GET    /api/materials.php                         -> List all materials + stock value
 * GET    /api/materials.php?action=movements&id=X   -> Movement history
 * POST   /api/materials.php                         -> Create material
 * POST   /api/materials.php?action=move             -> Atomic Stock In / Out / Adjust
 * PUT    /api/materials.php?id=X                    -> Update material
 * DELETE /api/materials.php?id=X                    -> Delete material
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_require_role(['owner']);
$pdo = mj_db();
$method = mj_method();
$action = trim((string) ($_GET['action'] ?? ''));

if ($method === 'GET' && $action === 'movements') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id > 0) {
        $stmt = $pdo->prepare('SELECT m.*, mt.name AS material_name, mt.unit FROM material_movements m JOIN materials mt ON mt.id = m.material_id WHERE m.material_id = ? ORDER BY m.movement_date DESC, m.id DESC LIMIT 100');
        $stmt->execute([$id]);
    } else {
        $stmt = $pdo->query('SELECT m.*, mt.name AS material_name, mt.unit FROM material_movements m JOIN materials mt ON mt.id = m.material_id ORDER BY m.movement_date DESC, m.id DESC LIMIT 100');
    }
    mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
}

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM materials ORDER BY category ASC, name ASC')->fetchAll();
    foreach ($rows as &$r) {
        $r['is_low'] = (float) $r['stock_qty'] <= (float) $r['min_stock_qty'];
        $r['stock_value'] = round((float) $r['stock_qty'] * (float) $r['buy_rate'], 2);
    }
    unset($r);
    mj_json(['success' => true, 'data' => $rows]);
}

if ($method === 'POST' && $action === 'move') {
    $b = mj_input();
    $matId = (int) ($b['material_id'] ?? 0);
    $type = in_array($b['movement_type'] ?? '', ['in', 'out', 'adjust'], true) ? $b['movement_type'] : 'in';
    $qty = (float) ($b['qty'] ?? 0);
    $unitRate = (float) ($b['unit_rate'] ?? 0);
    $date = trim((string) ($b['movement_date'] ?? date('Y-m-d')));
    $note = trim((string) ($b['note'] ?? ''));

    if ($matId <= 0 || $qty <= 0) {
        mj_json(['success' => false, 'error' => 'Material and positive quantity are required.'], 422);
    }

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT stock_qty, buy_rate FROM materials WHERE id = ? FOR UPDATE');
        $stmt->execute([$matId]);
        $mat = $stmt->fetch();
        if (!$mat) {
            $pdo->rollBack();
            mj_json(['success' => false, 'error' => 'Material not found.'], 404);
        }

        $current = (float) $mat['stock_qty'];
        $next = $type === 'in'
            ? $current + $qty
            : ($type === 'out' ? max(0.0, $current - $qty) : $qty);

        $upd = $pdo->prepare('UPDATE materials SET stock_qty = ?, buy_rate = ? WHERE id = ?');
        $upd->execute([
            round($next, 3),
            ($type === 'in' && $unitRate > 0) ? $unitRate : (float) $mat['buy_rate'],
            $matId,
        ]);

        $ins = $pdo->prepare('
            INSERT INTO material_movements (material_id, movement_type, qty, unit_rate, note, movement_date)
            VALUES (?, ?, ?, ?, ?, ?)
        ');
        $ins->execute([$matId, $type, $qty, $unitRate > 0 ? $unitRate : (float) $mat['buy_rate'], $note, $date]);

        $pdo->commit();
        mj_json(['success' => true, 'stock_qty' => round($next, 3)], 201);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mj_json(['success' => false, 'error' => 'Failed to update stock.'], 500);
    }
}

if ($method === 'POST') {
    $b = mj_input();
    $name = trim((string) ($b['name'] ?? ''));
    if ($name === '') {
        mj_json(['success' => false, 'error' => 'Material name is required.'], 422);
    }
    $stmt = $pdo->prepare('
        INSERT INTO materials (name, category, sku, hsn_code, unit, grade_spec, stock_qty, min_stock_qty, buy_rate, sell_rate, gst_rate, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $name,
        trim((string) ($b['category'] ?? 'Raw Steel')) ?: 'Raw Steel',
        trim((string) ($b['sku'] ?? '')),
        trim((string) ($b['hsn_code'] ?? '')),
        trim((string) ($b['unit'] ?? 'kg')) ?: 'kg',
        trim((string) ($b['grade_spec'] ?? '')),
        max(0.0, (float) ($b['stock_qty'] ?? 0)),
        max(0.0, (float) ($b['min_stock_qty'] ?? 0)),
        max(0.0, (float) ($b['buy_rate'] ?? 0)),
        max(0.0, (float) ($b['sell_rate'] ?? 0)),
        max(0.0, min(28.0, (float) ($b['gst_rate'] ?? 18))),
        trim((string) ($b['notes'] ?? '')),
    ]);
    mj_json(['success' => true, 'id' => (int) $pdo->lastInsertId()], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Material ID required.'], 422);
    }
    $b = mj_input();
    $stmt = $pdo->prepare('
        UPDATE materials SET
          name = ?, category = ?, sku = ?, hsn_code = ?, unit = ?, grade_spec = ?,
          min_stock_qty = ?, buy_rate = ?, sell_rate = ?, gst_rate = ?, notes = ?
        WHERE id = ?
    ');
    $stmt->execute([
        trim((string) ($b['name'] ?? '')),
        trim((string) ($b['category'] ?? 'Raw Steel')) ?: 'Raw Steel',
        trim((string) ($b['sku'] ?? '')),
        trim((string) ($b['hsn_code'] ?? '')),
        trim((string) ($b['unit'] ?? 'kg')) ?: 'kg',
        trim((string) ($b['grade_spec'] ?? '')),
        max(0.0, (float) ($b['min_stock_qty'] ?? 0)),
        max(0.0, (float) ($b['buy_rate'] ?? 0)),
        max(0.0, (float) ($b['sell_rate'] ?? 0)),
        max(0.0, min(28.0, (float) ($b['gst_rate'] ?? 18))),
        trim((string) ($b['notes'] ?? '')),
        $id,
    ]);
    mj_json(['success' => true]);
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Material ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM materials WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
