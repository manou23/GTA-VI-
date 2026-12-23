import { json, requireSameOrigin, hashPassword, issueSession, rateLimit, sessionCookie } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'service_unavailable' }, 503);
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' }, 403);
  if (Number(request.headers.get('content-length') || 0) > 8192) return json({ error: 'payload_too_large' }, 413);
  let input;
  try { input = await request.json(); } catch { return json({ error: 'invalid_request' }, 400); }
  if (input.website) return json({ ok: true, message: 'تم استلام الطلب.' }, 202);

  const username = String(input.username || '').trim().toLowerCase();
  const displayName = String(input.displayName || '').trim();
  const password = String(input.password || '');
  const platform = ['PC', 'PlayStation', 'Xbox', 'Other'].includes(input.platform) ? input.platform : '';
  if (!/^[a-z0-9_]{3,24}$/.test(username)) return json({ error: 'invalid_username', message: 'اسم المستخدم: 3 إلى 24 حرفاً إنجليزياً أو رقماً أو _.' }, 400);
  if (displayName.length < 2 || displayName.length > 40) return json({ error: 'invalid_display_name', message: 'الاسم الظاهر يجب أن يتكون من حرفين على الأقل وبحد أقصى 40 حرفاً.' }, 400);
  if ([...password].length < 12 || [...password].length > 128) return json({ error: 'weak_password', message: 'كلمة المرور يجب أن تكون بين 12 و128 حرفاً.' }, 400);

  try {
    if (!(await rateLimit(env, request, 'register-ip', 'global', 4, 900))) return json({ error: 'rate_limited' }, 429);
    if (!(await rateLimit(env, request, 'register-user', username, 3, 86400))) return json({ error: 'rate_limited' }, 429);
    const passwordData = await hashPassword(password);
    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    await env.COMMUNITY_DB.batch([
      env.COMMUNITY_DB.prepare(`
        INSERT INTO users (id,username,display_name,password_hash,password_salt,platform,bio,progress_public,status,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,0,'active',?,?)
      `).bind(userId, username, displayName, passwordData.encoded, passwordData.salt, platform, '', now, now),
      env.COMMUNITY_DB.prepare("INSERT INTO forum_member_roles (user_id,role) VALUES (?,'member')").bind(userId)
    ]);
    const token = await issueSession(env, userId, request);
    return json({ ok: true, user: { id: userId, username, display_name: displayName, platform, role: 'member' } }, 201, { 'set-cookie': sessionCookie(token) });
  } catch (error) {
    const message = String(error?.message || '');
    if (/UNIQUE constraint failed: users.username/i.test(message)) return json({ error: 'username_taken', message: 'اسم المستخدم مستخدم بالفعل.' }, 409);
    console.error('LEONIDA registration failed:', error);\n    return json({ error: 'registration_unavailable', message: 'تعذر إنشاء الحساب بسبب مشكلة مؤقتة في الخادم. حاول لاحقاً.' }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  return onRequestPost(context);
}
