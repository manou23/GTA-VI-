import { json, requireSameOrigin, verifyPassword, issueSession, rateLimit, sessionCookie } from '../../_lib/auth.js';

const DUMMY_HASH = 'pbkdf2-sha256$600000$bGVvbmlkYS1hdXRoLWR1bW15$2X_6wcFyVYqzpuvzTG8IgZOtmP4BNL2jY6vbcNsagVg';

export async function onRequestPost({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'service_unavailable' }, 503);
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' }, 403);
  if (Number(request.headers.get('content-length') || 0) > 4096) return json({ error: 'payload_too_large' }, 413);
  let input;
  try { input = await request.json(); } catch { return json({ error: 'invalid_request' }, 400); }
  const username = String(input.username || '').trim().toLowerCase();
  const password = String(input.password || '');
  if (!/^[a-z0-9_]{3,24}$/.test(username) || !password || password.length > 128) return json({ error: 'invalid_credentials', message: 'اسم المستخدم أو كلمة المرور غير صحيحة.' }, 401);

  try {
    if (!(await rateLimit(env, request, 'login-ip', 'global', 15, 900))) return json({ error: 'rate_limited' }, 429);
    if (!(await rateLimit(env, request, 'login-user', username, 6, 900))) return json({ error: 'rate_limited' }, 429);
    const user = await env.COMMUNITY_DB.prepare(`
      SELECT u.id,u.username,u.display_name,u.platform,u.password_hash,u.status
      FROM users u LEFT JOIN forum_demo_members d ON d.user_id=u.id
      WHERE u.username=? AND d.user_id IS NULL LIMIT 1
    `).bind(username).first();
    const validHash = await verifyPassword(password, user?.password_hash || DUMMY_HASH);
    const valid = Boolean(user && user.status === 'active' && validHash);
    if (!valid) return json({ error: 'invalid_credentials', message: 'اسم المستخدم أو كلمة المرور غير صحيحة.' }, 401);
    const token = await issueSession(env, user.id, request);
    const role = await env.COMMUNITY_DB.prepare("SELECT role FROM forum_member_roles WHERE user_id=?").bind(user.id).first();
    return json({ ok: true, user: { id: user.id, username: user.username, display_name: user.display_name, platform: user.platform, role: role?.role || 'member' } }, 200, { 'set-cookie': sessionCookie(token) });
  } catch { return json({ error: 'login_unavailable' }, 503); }
}

export async function onRequest(context) {
  if (context.request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  return onRequestPost(context);
}
