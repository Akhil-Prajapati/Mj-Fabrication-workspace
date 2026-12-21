<?php
/**
 * MJ Fabrication — Database & App Configuration Template
 * Copy this file to `config.php` on your server and fill in real credentials.
 * NEVER commit `config.php` with real passwords to Git.
 */

return [
    'db' => [
        'host' => getenv('MJ_DB_HOST') ?: '127.0.0.1',
        'port' => (int) (getenv('MJ_DB_PORT') ?: 3306),
        'name' => getenv('MJ_DB_NAME') ?: 'mj_fabrication',
        'user' => getenv('MJ_DB_USER') ?: 'root',
        'pass' => getenv('MJ_DB_PASS') ?: '',
        'charset' => 'utf8mb4',
    ],
    // Allowed CORS origins for local dev (same-origin production calls always work)
    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://mjfabrication.in',
        'https://www.mjfabrication.in',
    ],
    // Set to true on HTTPS production hosting
    'cookie_secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on',
    // Used ONLY once to initialize the first admin account if admin_users table is empty.
    // Remove or leave blank after first setup!
    'setup_token' => getenv('MJ_SETUP_TOKEN') ?: '',
];
