<?php
/**
 * MJ Fabrication — Unique AI Blog Draft Generator (Free Google Gemini API)
 * POST /api/ai_draft.php -> Auth required
 * Body: { topic?: string, category?: string }
 * Reads `gemini_api_key` safely from ../private/config.php (never exposed to browser).
 */

declare(strict_types=1);
require_once __DIR__ . '/db.php';

mj_init_headers();
mj_require_role(['owner']);

if (mj_method() !== 'POST') {
    mj_json(['success' => false, 'error' => 'Method not allowed.'], 405);
}

$cfg = mj_config();
$apiKey = trim((string) ($cfg['gemini_api_key'] ?? ''));
$model = trim((string) ($cfg['gemini_model'] ?? 'gemini-3.5-flash-lite')) ?: 'gemini-3.5-flash-lite';

if ($apiKey === '') {
    mj_json([
        'success' => false,
        'configured' => false,
        'error' => 'Gemini API key not configured yet. Add a free key from aistudio.google.com/apikey as "gemini_api_key" in private/config.php.',
    ], 400);
}

$body = mj_input();
$userTopic = trim((string) ($body['topic'] ?? ''));
$userCategory = trim((string) ($body['category'] ?? ''));

// Fetch recent existing titles so Gemini never repeats topics
$existingTitles = [];
try {
    $pdo = mj_db();
    $stmt = $pdo->query('SELECT title FROM blog_posts ORDER BY id DESC LIMIT 40');
    foreach ($stmt->fetchAll() as $row) {
        if (!empty($row['title'])) {
            $existingTitles[] = (string) $row['title'];
        }
    }
} catch (Throwable $e) {
    // Table may not exist yet — safe to continue with empty list
}

$allowedCategories = [
    'Steel Fabrication',
    'Industrial Design & CAD',
    'Houston, TX Insights',
    'Dallas–Fort Worth Insights',
    'Coatings & Finishing',
    'Warehouse Racks',
    'Export & Packing',
    'Workshop Updates',
];

$categoriesList = implode(', ', $allowedCategories);
$avoidList = $existingTitles
    ? "Do NOT repeat or closely paraphrase any of these already-written titles:\n- " . implode("\n- ", $existingTitles)
    : "No posts exist yet — pick a strong high-intent B2B topic.";

$topicInstruction = $userTopic !== ''
    ? "Focus specifically on this topic/angle: {$userTopic}."
    : "Pick ONE fresh, specific, practical topic not yet covered (rotate between industrial design/CAD, steel & metal fabrication, coatings, warehouse racks, canopies, brackets/weldments, export packing, Houston TX buyers, and Dallas–Fort Worth TX buyers).";

$categoryInstruction = ($userCategory !== '' && in_array($userCategory, $allowedCategories, true))
    ? "Use this exact category: {$userCategory}."
    : "Choose the single best category from: {$categoriesList}.";

$prompt = <<<PROMPT
You are a technical B2B content writer for MJ Fabrication (https://mjfabrication.in).

Strict factual & positioning rules (MUST follow):
- MJ Fabrication is a steel & metal fabrication workshop based in Nava Naroda, Ahmedabad, Gujarat, India (founded 2003).
- Sister engineering firm D&K Scientific (https://dandkscientific.com/) handles industrial design, engineering design, 2D/3D CAD modeling, and technical development.
- Workflow: D&K Scientific (industrial design & CAD) -> MJ Fabrication (steel & metal fabrication in India).
- Target audience: US B2B buyers in Houston, Texas and Dallas–Fort Worth, Texas (natural US English), plus industrial buyers in India.
- NEVER claim MJ Fabrication has a Texas/US office, warehouse, local team, erection crew, PE stamp, US certifications, completed Texas projects, fake prices, fake delivery guarantees, or fake reviews.
- Write genuinely useful, concise, practical engineering/procurement advice (zero fluff, zero keyword stuffing).

{$topicInstruction}
{$categoryInstruction}
{$avoidList}

Return ONLY valid JSON with these exact string keys:
{
  "title": "Clear, specific SEO title (55-80 chars)",
  "category": "One exact value from the allowed categories list",
  "excerpt": "Compelling 1-2 sentence meta description (120-180 chars)",
  "content": "Well-structured article body (320-480 words) using plain markdown-lite only: ## Section Headings, - bullet points, **bold**, and short paragraphs. Include 1 natural prompt line like [Optional: Add 1-2 real lines from a recent workshop job.] so the owner can personalize it.",
  "image_prompt": "Detailed photorealistic 16:9 industrial photography prompt describing the real scene, lighting, steel material, and framing. No text, no watermarks, no brand logos."
}
PROMPT;

if (!function_exists('curl_init')) {
    mj_json(['success' => false, 'error' => 'PHP cURL extension is required on this server.'], 500);
}

$candidates = array_values(array_unique([
    $model,
    'gemini-3.5-flash-lite',
]));

$payload = json_encode([
    'contents' => [
        [
            'parts' => [['text' => $prompt]],
        ],
    ],
    'generationConfig' => [
        'temperature' => 0.9,
        'responseMimeType' => 'application/json',
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

$rawResponse = false;
$decoded = null;
$httpCode = 0;
$lastError = 'Gemini API temporarily unavailable. Please try again in a moment.';
$usedModel = $model;

// Up to 2 attempts per model (brief pause on temporary 429/503 overload)
$attempts = [];
foreach ($candidates as $m) {
    $attempts[] = $m;
    $attempts[] = $m;
}

foreach ($attempts as $idx => $tryModel) {
    if ($idx > 0 && ($httpCode === 429 || $httpCode === 503 || $httpCode === 500)) {
        usleep(900000);
    }
    $endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/'
        . rawurlencode($tryModel)
        . ':generateContent?key='
        . rawurlencode($apiKey);

    $ch = curl_init($endpoint);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => $payload,
    ]);
    $rawResponse = curl_exec($ch);
    $curlErr = curl_error($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($rawResponse === false || $curlErr !== '') {
        $lastError = 'Could not reach Gemini API: ' . $curlErr;
        continue;
    }

    $decoded = json_decode((string) $rawResponse, true);
    if ($httpCode >= 200 && $httpCode < 300) {
        $usedModel = $tryModel;
        break;
    }

    $lastError = (string) ($decoded['error']['message'] ?? "Gemini API returned HTTP {$httpCode}.");
    // Fail fast on bad key / permissions; fall back on overload / quota / retired model
    if ($httpCode === 401 || $httpCode === 403) {
        break;
    }
}

if ($httpCode < 200 || $httpCode >= 300 || !is_array($decoded)) {
    mj_json(['success' => false, 'error' => $lastError], 502);
}

$text = (string) ($decoded['candidates'][0]['content']['parts'][0]['text'] ?? '');
$text = trim($text);
// Strip accidental markdown code fences if present
$text = preg_replace('/^```(?:json)?\s*/i', '', $text) ?? $text;
$text = preg_replace('/\s*```$/', '', $text) ?? $text;

$draft = json_decode($text, true);
if (!is_array($draft) || empty($draft['title']) || empty($draft['content'])) {
    mj_json(['success' => false, 'error' => 'Gemini returned an unexpected format. Please try again.'], 502);
}

$cat = trim((string) ($draft['category'] ?? 'Steel Fabrication'));
if (!in_array($cat, $allowedCategories, true)) {
    $cat = 'Steel Fabrication';
}

mj_json([
    'success' => true,
    'data' => [
        'title' => trim((string) $draft['title']),
        'category' => $cat,
        'excerpt' => trim((string) ($draft['excerpt'] ?? '')),
        'content' => trim((string) $draft['content']),
        'image_prompt' => trim((string) ($draft['image_prompt'] ?? '')),
    ],
]);
