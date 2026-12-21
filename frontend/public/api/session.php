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
    $user = $_SESSION['mjf_user'] ?? null;
    if (!is_array($user) || empty($user['id'])) {
        mj_json(['success' => true, 'authenticated' => false, 'user' => null]);
    }
    mj_json(['success' => true, 'authenticated' => true, 'user' => $user]);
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

mj_json(['success' => false, 'error' => 'Unknown action.'], 400);
