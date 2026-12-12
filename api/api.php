<?php
// Mandarin API (koncepcja §14): register, login, logout, state GET/PUT, word reports. PHP 8 + PDO MySQL.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const MAX_STATE = 1048576;      // 1 MB
const MAX_ATTEMPTS = 10;        // failed logins per 15 min, per IP and per email
const WINDOW_MIN = 15;
const MAX_REPORTS = 60;         // word reports per hour, per IP
const REPORT_KINDS = ['audio', 'wrongaudio', 'pinyin', 'meaning', 'other'];

function out(array $data, int $code = 200): never {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}
function fail(string $msg, int $code = 400): never { out(['error' => $msg], $code); }

$cfg = require __DIR__ . '/config.php';
try {
  $db = new PDO($cfg['dsn'], $cfg['user'], $cfg['pass'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
} catch (Throwable $e) {
  fail('Database unavailable', 503);
}

function q(string $sql, array $args = []): PDOStatement {
  global $db;
  $st = $db->prepare($sql);
  $st->execute($args);
  return $st;
}

function body(): array {
  $raw = file_get_contents('php://input', false, null, 0, MAX_STATE + 4096);
  $data = json_decode($raw ?: '{}', true);
  if (!is_array($data)) fail('Invalid JSON');
  return $data;
}

function newToken(int $userId): string {
  $token = bin2hex(random_bytes(32));
  q('INSERT INTO sessions (token_hash, user_id) VALUES (?, ?)', [hash('sha256', $token), $userId]);
  return $token;
}

function bearer(): ?string {
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
  return preg_match('/^Bearer\s+([a-f0-9]{64})$/i', $h, $m) ? strtolower($m[1]) : null;
}

function userId(): int {
  $t = bearer() ?? fail('Not signed in', 401);
  $hash = hash('sha256', $t);
  $row = q('SELECT user_id FROM sessions WHERE token_hash = ?', [$hash])->fetch() ?: fail('Session expired', 401);
  q('UPDATE sessions SET last_used = NOW() WHERE token_hash = ?', [$hash]);
  return (int)$row['user_id'];
}

function credentials(): array {
  $b = body();
  $email = strtolower(trim((string)($b['email'] ?? '')));
  $pass = (string)($b['password'] ?? '');
  if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) fail('Please enter a valid email');
  if (strlen($pass) < 8) fail('Password must have at least 8 characters');
  if (strlen($pass) > 200) fail('Password is too long');
  return [$email, $pass];
}

function limited(string $email): void {
  $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
  q('DELETE FROM attempts WHERE at < NOW() - INTERVAL ' . WINDOW_MIN . ' MINUTE');
  $n = q('SELECT COUNT(*) c FROM attempts WHERE k IN (?, ?)', ["ip:$ip", "em:$email"])->fetch()['c'];
  if ($n >= MAX_ATTEMPTS) fail('Too many attempts. Try again in 15 minutes.', 429);
}
function failedAttempt(string $email): void {
  $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
  q('INSERT INTO attempts (k) VALUES (?), (?)', ["ip:$ip", "em:$email"]);
}

$a = $_GET['a'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

switch ("$method $a") {
  case 'POST register':
    [$email, $pass] = credentials();
    limited($email);
    if (q('SELECT id FROM users WHERE email = ?', [$email])->fetch()) {
      failedAttempt($email);
      fail('An account with this email already exists. Log in instead.', 409);
    }
    q('INSERT INTO users (email, pass_hash) VALUES (?, ?)', [$email, password_hash($pass, PASSWORD_DEFAULT)]);
    $id = (int)$db->lastInsertId();
    out(['token' => newToken($id), 'email' => $email]);

  case 'POST login':
    [$email, $pass] = credentials();
    limited($email);
    $u = q('SELECT id, pass_hash FROM users WHERE email = ?', [$email])->fetch();
    if (!$u || !password_verify($pass, $u['pass_hash'])) {
      failedAttempt($email);
      fail('Wrong email or password', 401);
    }
    if (password_needs_rehash($u['pass_hash'], PASSWORD_DEFAULT)) {
      q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    }
    out(['token' => newToken((int)$u['id']), 'email' => $email]);

  case 'POST logout':
    if ($t = bearer()) q('DELETE FROM sessions WHERE token_hash = ?', [hash('sha256', $t)]);
    out(['ok' => true]);

  case 'GET state':
    $row = q('SELECT data, updated FROM states WHERE user_id = ?', [userId()])->fetch();
    out(['data' => $row['data'] ?? null, 'updated' => $row['updated'] ?? null]);

  case 'PUT state':
    $uid = userId();
    $data = body()['data'] ?? null;
    if (!is_string($data) || strlen($data) > MAX_STATE) fail('State too large or missing', 413);
    if (!is_array(json_decode($data, true))) fail('State must be JSON');
    q('INSERT INTO states (user_id, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)', [$uid, $data]);
    out(['ok' => true]);

  case 'POST report':
    // "Report a problem" on a word (no account needed). Exact duplicates within a day are ignored.
    $b = body();
    $word = mb_substr(trim((string)($b['word'] ?? '')), 0, 80);
    $kind = (string)($b['kind'] ?? '');
    $note = mb_substr(trim((string)($b['note'] ?? '')), 0, 500);
    if ($word === '' || !in_array($kind, REPORT_KINDS, true)) fail('Invalid report');
    $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
    q('DELETE FROM attempts WHERE at < NOW() - INTERVAL 1 HOUR AND k LIKE ?', ['rp:%']);
    if (q('SELECT COUNT(*) c FROM attempts WHERE k = ?', ["rp:$ip"])->fetch()['c'] >= MAX_REPORTS) fail('Too many reports. Try again later.', 429);
    q('INSERT INTO attempts (k) VALUES (?)', ["rp:$ip"]);
    $dup = q('SELECT id FROM reports WHERE word = ? AND kind = ? AND note = ? AND created > NOW() - INTERVAL 1 DAY', [$word, $kind, $note])->fetch();
    if (!$dup) q('INSERT INTO reports (word, kind, note) VALUES (?, ?, ?)', [$word, $kind, $note]);
    out(['ok' => true]);

  case 'GET reports':
    // For the owner only (config.php → admin_key), e.g. to record missing audio.
    $key = $cfg['admin_key'] ?? '';
    if ($key === '' || !hash_equals($key, (string)($_SERVER['HTTP_X_ADMIN_KEY'] ?? ''))) fail('Forbidden', 403);
    out(['reports' => q('SELECT word, kind, note, created FROM reports ORDER BY created DESC LIMIT 1000')->fetchAll()]);

  default:
    fail('Unknown action', 404);
}
