<?php
/**
 * MJ Fabrication — Session Authentication API (bcrypt + HttpOnly cookie)
 * GET  /api/session.php           -> Restore active session
 * POST /api/session.php           -> { action: login | logout | change_password | setup }
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_start_session();

$method = mj_method();
$pdo = mj_db();

if ($method === 'GET') {
    $reqAction = strtolower(trim((string) ($_GET['action'] ?? '')));
    if ($reqAction === 'users') {
        mj_require_role(['owner']);
        $rows = $pdo->query('
            SELECT id, username, display_name, email, role, last_login, created_at
            FROM admin_users
            ORDER BY FIELD(role, "owner", "accountant", "staff"), id ASC
        ')->fetchAll();
        $users = array_map(fn(array $r): array => [
            'id' => (int) $r['id'],
            'username' => $r['username'],
            'displayName' => $r['display_name'],
            'email' => $r['email'] ?? '',
            'role' => $r['role'],
            'lastLogin' => $r['last_login'],
            'createdAt' => $r['created_at'],
        ], $rows);
        mj_json(['success' => true, 'data' => $users]);
    }

    $user = $_SESSION['mjf_user'] ?? null;
    if (!is_array($user) || empty($user['id'])) {
        mj_json(['success' => true, 'authenticated' => false, 'user' => null]);
    }
    // Refresh role & display name from DB so owner edits apply immediately
    $chk = $pdo->prepare('SELECT id, username, display_name, email, role FROM admin_users WHERE id = ? LIMIT 1');
    $chk->execute([(int) $user['id']]);
    $row = $chk->fetch();
    if (!$row) {
        $_SESSION = [];
        mj_json(['success' => true, 'authenticated' => false, 'user' => null]);
    }
    $safeUser = [
        'id' => (int) $row['id'],
        'username' => $row['username'],
        'displayName' => $row['display_name'],
        'email' => $row['email'],
        'role' => $row['role'],
    ];
    $_SESSION['mjf_user'] = $safeUser;
    mj_json(['success' => true, 'authenticated' => true, 'user' => $safeUser]);
}

if ($method !== 'POST') {
    mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
}

$body = mj_input();
$action = strtolower(trim((string) ($body['action'] ?? 'login')));

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    mj_json(['success' => true]);
}

if ($action === 'setup') {
    $count = (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
    if ($count > 0) {
        mj_json(['success' => false, 'error' => 'Admin account already exists.'], 403);
    }
    $cfgToken = (string) (mj_config()['setup_token'] ?? '');
    if ($cfgToken !== '' && !hash_equals($cfgToken, (string) ($body['setup_token'] ?? ''))) {
        mj_json(['success' => false, 'error' => 'Invalid setup token.'], 403);
    }
    $username = trim((string) ($body['username'] ?? 'admin'));
    $password = (string) ($body['password'] ?? '');
    $displayName = trim((string) ($body['display_name'] ?? 'MJ Fabrication Owner'));
    if (strlen($username) < 3 || strlen($password) < 8) {
        mj_json(['success' => false, 'error' => 'Username min 3 chars and password min 8 chars required.'], 422);
    }
    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare('INSERT INTO admin_users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)');
    $stmt->execute([$username, $hash, $displayName, 'owner']);
    mj_json(['success' => true, 'message' => 'Initial owner account created. Please sign in.'], 201);
}

if ($action === 'login') {
    $username = trim((string) ($body['username'] ?? ''));
    $password = (string) ($body['password'] ?? '');
    if ($username === '' || $password === '') {
        mj_json(['success' => false, 'error' => 'Username and password are required.'], 422);
    }

    $stmt = $pdo->prepare('SELECT id, username, password_hash, display_name, email, role FROM admin_users WHERE username = ? LIMIT 1');
    $stmt->execute([$username]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($password, (string) $row['password_hash'])) {
        mj_json(['success' => false, 'error' => 'Invalid username or password.'], 401);
    }

    session_regenerate_id(true);
    $pdo->prepare('UPDATE admin_users SET last_login = NOW() WHERE id = ?')->execute([$row['id']]);

    $safeUser = [
        'id' => (int) $row['id'],
        'username' => $row['username'],
        'displayName' => $row['display_name'],
        'email' => $row['email'],
        'role' => $row['role'],
    ];
    $_SESSION['mjf_user'] = $safeUser;

    mj_json(['success' => true, 'authenticated' => true, 'user' => $safeUser]);
}

if ($action === 'change_password') {
    $user = mj_require_auth();
    $current = (string) ($body['current_password'] ?? '');
    $newPass = (string) ($body['new_password'] ?? '');
    if (strlen($newPass) < 8) {
        mj_json(['success' => false, 'error' => 'New password must be at least 8 characters.'], 422);
    }
    $stmt = $pdo->prepare('SELECT password_hash FROM admin_users WHERE id = ?');
    $stmt->execute([$user['id']]);
    $hash = (string) $stmt->fetchColumn();
    if (!password_verify($current, $hash)) {
        mj_json(['success' => false, 'error' => 'Current password is incorrect.'], 401);
    }
    $newHash = password_hash($newPass, PASSWORD_BCRYPT);
    $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([$newHash, $user['id']]);
    mj_json(['success' => true, 'message' => 'Password updated successfully.']);
}

if ($action === 'create_user') {
    mj_require_role(['owner']);
    $username = trim((string) ($body['username'] ?? ''));
    $displayName = trim((string) ($body['display_name'] ?? ''));
    $email = trim((string) ($body['email'] ?? ''));
    $role = strtolower(trim((string) ($body['role'] ?? 'accountant')));
    $password = (string) ($body['password'] ?? '');

    if (!preg_match('/^[a-zA-Z0-9._-]{3,60}$/', $username)) {
        mj_json(['success' => false, 'error' => 'Username must be 3–60 characters (letters, numbers, dot, underscore, hyphen).'], 422);
    }
    if ($displayName === '') {
        mj_json(['success' => false, 'error' => 'Display name is required.'], 422);
    }
    if (!in_array($role, ['owner', 'accountant', 'staff'], true)) {
        mj_json(['success' => false, 'error' => 'Invalid role selected.'], 422);
    }
    if (strlen($password) < 8) {
        mj_json(['success' => false, 'error' => 'Password must be at least 8 characters.'], 422);
    }

    $exists = $pdo->prepare('SELECT id FROM admin_users WHERE username = ? LIMIT 1');
    $exists->execute([$username]);
    if ($exists->fetch()) {
        mj_json(['success' => false, 'error' => 'Username already exists.'], 409);
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare('INSERT INTO admin_users (username, password_hash, display_name, email, role) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$username, $hash, $displayName, $email, $role]);
    $newId = (int) $pdo->lastInsertId();

    mj_json([
        'success' => true,
        'message' => 'User account created.',
        'data' => [
            'id' => $newId,
            'username' => $username,
            'displayName' => $displayName,
            'email' => $email,
            'role' => $role,
        ],
    ], 201);
}

if ($action === 'update_user') {
    $actor = mj_require_role(['owner']);
    $targetId = (int) ($body['id'] ?? 0);
    $displayName = trim((string) ($body['display_name'] ?? ''));
    $email = trim((string) ($body['email'] ?? ''));
    $role = strtolower(trim((string) ($body['role'] ?? 'accountant')));

    if ($targetId <= 0 || $displayName === '') {
        mj_json(['success' => false, 'error' => 'User ID and display name are required.'], 422);
    }
    if (!in_array($role, ['owner', 'accountant', 'staff'], true)) {
        mj_json(['success' => false, 'error' => 'Invalid role selected.'], 422);
    }
    if ($targetId === (int) $actor['id'] && $role !== 'owner') {
        mj_json(['success' => false, 'error' => 'You cannot remove your own owner role.'], 422);
    }

    $stmt = $pdo->prepare('UPDATE admin_users SET display_name = ?, email = ?, role = ? WHERE id = ?');
    $stmt->execute([$displayName, $email, $role, $targetId]);
    mj_json(['success' => true, 'message' => 'User updated.']);
}

if ($action === 'reset_password') {
    mj_require_role(['owner']);
    $targetId = (int) ($body['id'] ?? 0);
    $newPass = (string) ($body['new_password'] ?? '');
    if ($targetId <= 0 || strlen($newPass) < 8) {
        mj_json(['success' => false, 'error' => 'Valid user ID and password (min 8 chars) required.'], 422);
    }
    $hash = password_hash($newPass, PASSWORD_BCRYPT);
    $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([$hash, $targetId]);
    mj_json(['success' => true, 'message' => 'Password reset successfully.']);
}

if ($action === 'delete_user') {
    $actor = mj_require_role(['owner']);
    $targetId = (int) ($body['id'] ?? 0);
    if ($targetId <= 0) {
        mj_json(['success' => false, 'error' => 'User ID is required.'], 422);
    }
    if ($targetId === (int) $actor['id']) {
        mj_json(['success' => false, 'error' => 'You cannot delete your own active account.'], 422);
    }
    $pdo->prepare('DELETE FROM admin_users WHERE id = ?')->execute([$targetId]);
    mj_json(['success' => true, 'message' => 'User removed.']);
}

mj_json(['success' => false, 'error' => 'Unknown action.'], 400);
