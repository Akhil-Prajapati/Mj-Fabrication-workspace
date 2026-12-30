<?php
/**
 * MJ Fabrication — Website Inquiry Form API
 * POST   /api/enquiries.php          -> PUBLIC (website ContactForm submits here)
 * GET    /api/enquiries.php          -> Auth required (list + status filter)
 * PUT    /api/enquiries.php?id=X     -> Auth required (update status / admin_notes)
 * DELETE /api/enquiries.php?id=X     -> Auth required
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
$pdo = mj_db();
$method = mj_method();

if ($method === 'POST') {
    $b = mj_input();
    $name = trim((string) ($b['name'] ?? ''));
    $phone = trim((string) ($b['phone'] ?? ''));
    $email = trim((string) ($b['email'] ?? ''));
    $projectType = trim((string) ($b['project_type'] ?? $b['projectType'] ?? ''));
    $description = trim((string) ($b['description'] ?? $b['message'] ?? ''));
    $budget = trim((string) ($b['budget_range'] ?? $b['budgetRange'] ?? ''));

    if ($name === '' || $phone === '') {
        mj_json(['success' => false, 'error' => 'Name and phone number are required.'], 422);
    }

    $stmt = $pdo->prepare('
        INSERT INTO enquiries (name, phone, email, project_type, description, budget_range, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([$name, $phone, $email, $projectType, $description, $budget, 'new']);
    mj_json([
        'success' => true,
        'id' => (int) $pdo->lastInsertId(),
        'message' => 'Thank you! Your inquiry has been received.',
    ], 201);
}

mj_require_role(['owner']);

if ($method === 'GET') {
    $status = trim((string) ($_GET['status'] ?? ''));
    if ($status !== '' && $status !== 'all') {
        $stmt = $pdo->prepare('SELECT * FROM enquiries WHERE status = ? ORDER BY created_at DESC');
        $stmt->execute([$status]);
    } else {
        $stmt = $pdo->query('SELECT * FROM enquiries ORDER BY created_at DESC');
    }
    mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Valid enquiry ID required.'], 422);
    }
    $b = mj_input();
    $allowed = ['new', 'contacted', 'quoted', 'won', 'lost'];
    $status = in_array($b['status'] ?? '', $allowed, true) ? $b['status'] : 'new';
    $notes = trim((string) ($b['admin_notes'] ?? ''));
    $stmt = $pdo->prepare('UPDATE enquiries SET status = ?, admin_notes = ? WHERE id = ?');
    $stmt->execute([$status, $notes, $id]);
    mj_json(['success' => true]);
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Valid enquiry ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM enquiries WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
