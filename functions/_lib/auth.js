const encoder = new TextEncoder();
const SESSION_COOKIE = '__Host-leonida_session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const PBKDF2_ITERATIONS = 600000;

const base64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const fromBase64url = (value) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4)), (char) => char.charCodeAt(0));
const randomBytes = (size) => crypto.getRandomValues(new Uint8Array(size));
const hex = (bytes) => Array.from(new Uint8Array(bytes), (value) => value.toString(16).padStart(2, '0')).join('');

export const json = (body, status = 200, extraHeaders = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extraHeaders }
});

export function requireSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export function readCookie(request) {
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(new RegExp('(?:^|;\\s*)' + SESSION_COOKIE + '=([^;]+)'));
  return match ? match[1] : '';
}

export function sessionCookie(token, maxAge = SESSION_SECONDS) {
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

export async function sha256(value) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS }, key, 256);
  return { encoded: `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${base64url(salt)}$${base64url(bits)}`, salt: base64url(salt) };
}

export async function verifyPassword(password, encoded) {
  const parts = String(encoded || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2-sha256' || Number(parts[1]) !== PBKDF2_ITERATIONS) return false;
  try {
    const salt = fromBase64url(parts[2]);
    const expected = fromBase64url(parts[3]);
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const actual = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS }, key, 256));
    if (actual.length !== expected.length) return false;
    let mismatch = 0;
    for (let i = 0; i < actual.length; i++) mismatch |= actual[i] ^ expected[i];
    return mismatch === 0;
  } catch { return false; }
}

export async function rateLimit(env, request, action, subject, limit, windowSeconds) {
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const keyHash = await sha256(`leonida-auth-v1|${action}|${subject}|${ip}`);
  const now = Math.floor(Date.now() / 1000);
  const result = await env.COMMUNITY_DB.prepare(`
    INSERT INTO forum_auth_rate_limits (key_hash, window_started_at, attempts)
    VALUES (?, ?, 1)
    ON CONFLICT(key_hash) DO UPDATE SET
      attempts = CASE WHEN window_started_at <= ? THEN 1 ELSE attempts + 1 END,
      window_started_at = CASE WHEN window_started_at <= ? THEN excluded.window_started_at ELSE window_started_at END
    RETURNING attempts
  `).bind(keyHash, now, now - windowSeconds, now - windowSeconds).first();
  return Number(result?.attempts || 0) <= limit;
}

export async function issueSession(env, userId, request) {
  const previous = readCookie(request);
  if (previous) await env.COMMUNITY_DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(previous)).run();
  const token = base64url(randomBytes(32));
  const tokenHash = await sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  await env.COMMUNITY_DB.prepare('INSERT INTO sessions (id,user_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)')
    .bind(crypto.randomUUID(), userId, tokenHash, expiresAt, new Date().toISOString()).run();
  return token;
}

export async function currentUser(request, env) {
  const token = readCookie(request);
  if (!token || !env.COMMUNITY_DB) return null;
  const tokenHash = await sha256(token);
  return env.COMMUNITY_DB.prepare(`
    SELECT u.id,u.username,u.display_name,u.platform,u.bio,u.created_at,
      COALESCE(r.role,'member') AS role
    FROM sessions s JOIN users u ON u.id=s.user_id
    LEFT JOIN forum_member_roles r ON r.user_id=u.id
    LEFT JOIN forum_demo_members d ON d.user_id=u.id
    WHERE s.token_hash=? AND s.expires_at>? AND u.status='active' AND d.user_id IS NULL
    LIMIT 1
  `).bind(tokenHash, new Date().toISOString()).first();
}

export async function clearSession(request, env) {
  const token = readCookie(request);
  if (token && env.COMMUNITY_DB) await env.COMMUNITY_DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return sessionCookie('', 0);
}

export const passwordIterations = PBKDF2_ITERATIONS;
