<?php
/**
 * MJ Fabrication — Blog / Workshop Updates API
 * GET    /api/blog.php                  -> PUBLIC (published posts only; optional ?category=...)
 * GET    /api/blog.php?slug=xxx         -> PUBLIC (single published post; auth can preview drafts)
 * GET    /api/blog.php?format=rss       -> PUBLIC RSS 2.0 XML feed of published posts
 * GET    /api/blog.php?all=1            -> Auth required (all posts including drafts)
 * POST   /api/blog.php?action=upload    -> Auth required (image upload to /uploads/blog/)
 * POST   /api/blog.php                  -> Auth required (create post)
 * PUT    /api/blog.php?id=X             -> Auth required (update post)
 * DELETE /api/blog.php?id=X             -> Auth required (delete post)
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

$method = mj_method();
$format = strtolower(trim((string) ($_GET['format'] ?? '')));

if ($format !== 'rss' && $format !== 'sitemap') {
    mj_init_headers();
}

$pdo = mj_db();

function mj_ensure_blog_table(PDO $pdo): void
{
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `blog_posts` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `slug` VARCHAR(180) NOT NULL,
          `title` VARCHAR(220) NOT NULL,
          `category` VARCHAR(80) NOT NULL DEFAULT 'Steel Fabrication',
          `excerpt` VARCHAR(400) NOT NULL DEFAULT '',
          `content` LONGTEXT NOT NULL,
          `image_url` VARCHAR(500) NOT NULL DEFAULT '',
          `image_prompt` TEXT NULL,
          `author` VARCHAR(100) NOT NULL DEFAULT 'MJ Fabrication Team',
          `status` ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
          `published_at` DATETIME NULL,
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uniq_blog_slug` (`slug`),
          KEY `idx_blog_status_pub` (`status`, `published_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

function mj_slugify(string $text): string
{
    $text = strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?? '';
    $text = trim($text, '-');
    if ($text === '') {
        $text = 'post-' . date('Ymd-His');
    }
    return substr($text, 0, 160);
}

function mj_unique_slug(PDO $pdo, string $raw, int $excludeId = 0): string
{
    $base = mj_slugify($raw);
    $slug = $base;
    $i = 2;
    while (true) {
        if ($excludeId > 0) {
            $stmt = $pdo->prepare('SELECT id FROM blog_posts WHERE slug = ? AND id <> ? LIMIT 1');
            $stmt->execute([$slug, $excludeId]);
        } else {
            $stmt = $pdo->prepare('SELECT id FROM blog_posts WHERE slug = ? LIMIT 1');
            $stmt->execute([$slug]);
        }
        if (!$stmt->fetch()) {
            return $slug;
        }
        $slug = substr($base, 0, 150) . '-' . $i;
        $i++;
    }
}

function mj_is_valid_image_url(string $url): bool
{
    if ($url === '') {
        return true;
    }
    if (str_starts_with($url, '/')) {
        return !str_contains($url, '..');
    }
    return (bool) preg_match('/^https?:\/\//i', $url);
}

function mj_ping_indexnow(string $slug): void
{
    if (!function_exists('curl_init')) {
        return;
    }
    $key = '80942ccf5b882d8c2da86ce095e3e526';
    $payload = json_encode([
        'host' => 'mjfabrication.in',
        'key' => $key,
        'keyLocation' => "https://mjfabrication.in/{$key}.txt",
        'urlList' => [
            'https://mjfabrication.in/blog',
            'https://mjfabrication.in/blog/' . rawurlencode($slug),
        ],
    ], JSON_UNESCAPED_SLASHES);

    $ch = @curl_init('https://api.indexnow.org/indexnow');
    if (!$ch) {
        return;
    }
    @curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 5,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json; charset=utf-8'],
        CURLOPT_POSTFIELDS => $payload,
    ]);
    @curl_exec($ch);
    @curl_close($ch);
}

mj_ensure_blog_table($pdo);

// Dynamic XML Sitemap for Google Search Console & Bing (public)
if ($method === 'GET' && $format === 'sitemap') {
    header('Content-Type: application/xml; charset=utf-8');
    $stmt = $pdo->query("
        SELECT slug, title, image_url, published_at, updated_at, created_at
        FROM blog_posts
        WHERE status = 'published'
        ORDER BY COALESCE(published_at, created_at) DESC
    ");
    $rows = $stmt->fetchAll();

    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";
    echo "  <url>\n";
    echo "    <loc>https://mjfabrication.in/blog</loc>\n";
    echo '    <lastmod>' . date('Y-m-d') . "</lastmod>\n";
    echo "    <changefreq>daily</changefreq>\n";
    echo "    <priority>0.85</priority>\n";
    echo "  </url>\n";

    foreach ($rows as $row) {
        $loc = 'https://mjfabrication.in/blog/' . rawurlencode((string) $row['slug']);
        $dateRaw = (string) ($row['updated_at'] ?: $row['published_at'] ?: $row['created_at']);
        $lastmod = date('Y-m-d', strtotime($dateRaw) ?: time());
        $imgUrl = trim((string) ($row['image_url'] ?? ''));
        if ($imgUrl !== '' && str_starts_with($imgUrl, '/')) {
            $imgUrl = 'https://mjfabrication.in' . $imgUrl;
        }
        echo "  <url>\n";
        echo '    <loc>' . htmlspecialchars($loc, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</loc>\n";
        echo '    <lastmod>' . $lastmod . "</lastmod>\n";
        echo "    <changefreq>monthly</changefreq>\n";
        echo "    <priority>0.8</priority>\n";
        if ($imgUrl !== '') {
            echo "    <image:image>\n";
            echo '      <image:loc>' . htmlspecialchars($imgUrl, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</image:loc>\n";
            echo '      <image:title>' . htmlspecialchars((string) $row['title'], ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</image:title>\n";
            echo "    </image:image>\n";
        }
        echo "  </url>\n";
    }
    echo "</urlset>\n";
    exit;
}

// RSS Feed (public)
if ($method === 'GET' && $format === 'rss') {
    header('Content-Type: application/rss+xml; charset=utf-8');
    $stmt = $pdo->query("
        SELECT slug, title, category, excerpt, published_at, created_at
        FROM blog_posts
        WHERE status = 'published'
        ORDER BY COALESCE(published_at, created_at) DESC
        LIMIT 30
    ");
    $rows = $stmt->fetchAll();

    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    echo '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>' . "\n";
    echo '<title>MJ Fabrication — Workshop Updates &amp; Insights</title>' . "\n";
    echo '<link>https://mjfabrication.in/blog</link>' . "\n";
    echo '<description>Steel &amp; metal fabrication updates, CAD-to-fabrication notes, and B2B export insights from MJ Fabrication (Ahmedabad, India) and D&amp;K Scientific.</description>' . "\n";
    echo '<language>en-us</language>' . "\n";
    echo '<atom:link href="https://mjfabrication.in/api/blog.php?format=rss" rel="self" type="application/rss+xml" />' . "\n";

    foreach ($rows as $row) {
        $link = 'https://mjfabrication.in/blog/' . rawurlencode((string) $row['slug']);
        $pubTs = strtotime((string) ($row['published_at'] ?: $row['created_at'])) ?: time();
        echo "<item>\n";
        echo '  <title>' . htmlspecialchars((string) $row['title'], ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</title>\n";
        echo '  <link>' . htmlspecialchars($link, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</link>\n";
        echo '  <guid isPermaLink="true">' . htmlspecialchars($link, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</guid>\n";
        echo '  <category>' . htmlspecialchars((string) $row['category'], ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</category>\n";
        echo '  <description>' . htmlspecialchars((string) $row['excerpt'], ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</description>\n";
        echo '  <pubDate>' . gmdate('r', $pubTs) . "</pubDate>\n";
        echo "</item>\n";
    }
    echo "</channel></rss>\n";
    exit;
}

if ($method === 'GET') {
    $all = ($_GET['all'] ?? '') === '1';
    if ($all) {
        mj_require_role(['owner']);
        $stmt = $pdo->query('SELECT * FROM blog_posts ORDER BY COALESCE(published_at, created_at) DESC, id DESC');
        mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
    }

    $slug = trim((string) ($_GET['slug'] ?? ''));
    if ($slug !== '') {
        $stmt = $pdo->prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published' LIMIT 1");
        $stmt->execute([$slug]);
        $post = $stmt->fetch();
        if (!$post) {
            mj_json(['success' => false, 'error' => 'Post not found.'], 404);
        }
        mj_json(['success' => true, 'data' => $post]);
    }

    $category = trim((string) ($_GET['category'] ?? ''));
    if ($category !== '' && strtolower($category) !== 'all') {
        $stmt = $pdo->prepare("
            SELECT id, slug, title, category, excerpt, image_url, author, status, published_at, created_at, updated_at
            FROM blog_posts
            WHERE status = 'published' AND category = ?
            ORDER BY COALESCE(published_at, created_at) DESC, id DESC
        ");
        $stmt->execute([$category]);
    } else {
        $stmt = $pdo->query("
            SELECT id, slug, title, category, excerpt, image_url, author, status, published_at, created_at, updated_at
            FROM blog_posts
            WHERE status = 'published'
            ORDER BY COALESCE(published_at, created_at) DESC, id DESC
        ");
    }
    mj_json(['success' => true, 'data' => $stmt->fetchAll()]);
}

// All mutating routes require owner authentication
mj_require_role(['owner']);

if ($method === 'POST' && ($_GET['action'] ?? '') === 'upload') {
    if (!isset($_FILES['image']) || !is_array($_FILES['image'])) {
        mj_json(['success' => false, 'error' => 'No image file provided.'], 422);
    }
    $file = $_FILES['image'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        mj_json(['success' => false, 'error' => 'Upload failed.'], 422);
    }
    $maxBytes = 5 * 1024 * 1024; // 5 MB
    if ((int) ($file['size'] ?? 0) > $maxBytes) {
        mj_json(['success' => false, 'error' => 'Image must be under 5 MB.'], 422);
    }

    $tmpPath = (string) $file['tmp_name'];
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string) $finfo->file($tmpPath);
    $mimeMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!isset($mimeMap[$mime])) {
        mj_json(['success' => false, 'error' => 'Only JPG, PNG, or WebP images are allowed.'], 422);
    }

    $uploadsRoot = dirname(__DIR__) . '/uploads';
    $blogDir = $uploadsRoot . '/blog';
    if (!is_dir($blogDir) && !mkdir($blogDir, 0755, true) && !is_dir($blogDir)) {
        mj_json(['success' => false, 'error' => 'Could not create upload directory.'], 500);
    }

    // Prevent script execution inside uploads/
    $htaccessPath = $uploadsRoot . '/.htaccess';
    if (!file_exists($htaccessPath)) {
        @file_put_contents(
            $htaccessPath,
            "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|php5|php7|php8|phtml|phar|sh|pl|py)$\">\n  Require all denied\n</FilesMatch>\n"
        );
    }

    $ext = $mimeMap[$mime];
    $filename = 'blog-' . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
    $dest = $blogDir . '/' . $filename;
    if (!move_uploaded_file($tmpPath, $dest)) {
        mj_json(['success' => false, 'error' => 'Could not save uploaded image.'], 500);
    }

    mj_json(['success' => true, 'url' => '/uploads/blog/' . $filename]);
}

if ($method === 'POST') {
    $b = mj_input();
    $title = trim((string) ($b['title'] ?? ''));
    $category = trim((string) ($b['category'] ?? 'Steel Fabrication')) ?: 'Steel Fabrication';
    $excerpt = trim((string) ($b['excerpt'] ?? ''));
    $content = trim((string) ($b['content'] ?? ''));
    $imageUrl = trim((string) ($b['image_url'] ?? ''));
    $imagePrompt = trim((string) ($b['image_prompt'] ?? ''));
    $author = trim((string) ($b['author'] ?? 'MJ Fabrication Team')) ?: 'MJ Fabrication Team';
    $status = ($b['status'] ?? 'draft') === 'published' ? 'published' : 'draft';
    $rawSlug = trim((string) ($b['slug'] ?? '')) ?: $title;

    if ($title === '' || $content === '') {
        mj_json(['success' => false, 'error' => 'Title and content are required.'], 422);
    }
    if (!mj_is_valid_image_url($imageUrl)) {
        mj_json(['success' => false, 'error' => 'Invalid image URL.'], 422);
    }

    $slug = mj_unique_slug($pdo, $rawSlug);
    $publishedAt = null;
    if ($status === 'published') {
        $reqDate = trim((string) ($b['published_at'] ?? ''));
        $ts = $reqDate !== '' ? strtotime($reqDate) : false;
        $publishedAt = $ts ? date('Y-m-d H:i:s', $ts) : date('Y-m-d H:i:s');
    }

    $stmt = $pdo->prepare('
        INSERT INTO blog_posts (slug, title, category, excerpt, content, image_url, image_prompt, author, status, published_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $slug,
        $title,
        $category,
        substr($excerpt, 0, 400),
        $content,
        $imageUrl,
        $imagePrompt,
        $author,
        $status,
        $publishedAt,
    ]);

    if ($status === 'published') {
        mj_ping_indexnow($slug);
    }

    mj_json([
        'success' => true,
        'id' => (int) $pdo->lastInsertId(),
        'slug' => $slug,
        'status' => $status,
    ], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Valid post ID required.'], 422);
    }
    $existingStmt = $pdo->prepare('SELECT * FROM blog_posts WHERE id = ? LIMIT 1');
    $existingStmt->execute([$id]);
    $existing = $existingStmt->fetch();
    if (!$existing) {
        mj_json(['success' => false, 'error' => 'Post not found.'], 404);
    }

    $b = mj_input();
    $title = trim((string) ($b['title'] ?? $existing['title']));
    $category = trim((string) ($b['category'] ?? $existing['category'])) ?: 'Steel Fabrication';
    $excerpt = trim((string) ($b['excerpt'] ?? $existing['excerpt']));
    $content = trim((string) ($b['content'] ?? $existing['content']));
    $imageUrl = trim((string) ($b['image_url'] ?? $existing['image_url']));
    $imagePrompt = trim((string) ($b['image_prompt'] ?? ($existing['image_prompt'] ?? '')));
    $author = trim((string) ($b['author'] ?? $existing['author'])) ?: 'MJ Fabrication Team';
    $status = array_key_exists('status', $b)
        ? (($b['status'] === 'published') ? 'published' : 'draft')
        : (string) $existing['status'];
    $rawSlug = trim((string) ($b['slug'] ?? $existing['slug'])) ?: $title;

    if ($title === '' || $content === '') {
        mj_json(['success' => false, 'error' => 'Title and content are required.'], 422);
    }
    if (!mj_is_valid_image_url($imageUrl)) {
        mj_json(['success' => false, 'error' => 'Invalid image URL.'], 422);
    }

    $slug = mj_unique_slug($pdo, $rawSlug, $id);
    $publishedAt = $existing['published_at'];
    if ($status === 'published') {
        $reqDate = trim((string) ($b['published_at'] ?? ''));
        if ($reqDate !== '') {
            $ts = strtotime($reqDate);
            $publishedAt = $ts ? date('Y-m-d H:i:s', $ts) : date('Y-m-d H:i:s');
        } elseif (!$publishedAt) {
            $publishedAt = date('Y-m-d H:i:s');
        }
    }

    $stmt = $pdo->prepare('
        UPDATE blog_posts
        SET slug = ?, title = ?, category = ?, excerpt = ?, content = ?, image_url = ?, image_prompt = ?, author = ?, status = ?, published_at = ?
        WHERE id = ?
    ');
    $stmt->execute([
        $slug,
        $title,
        $category,
        substr($excerpt, 0, 400),
        $content,
        $imageUrl,
        $imagePrompt,
        $author,
        $status,
        $publishedAt,
        $id,
    ]);

    if ($status === 'published') {
        mj_ping_indexnow($slug);
    }

    mj_json(['success' => true, 'slug' => $slug, 'status' => $status]);
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mj_json(['success' => false, 'error' => 'Valid post ID required.'], 422);
    }
    $pdo->prepare('DELETE FROM blog_posts WHERE id = ?')->execute([$id]);
    mj_json(['success' => true]);
}

mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
