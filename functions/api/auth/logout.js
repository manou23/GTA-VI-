import { json, requireSameOrigin, clearSession } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' }, 403);
  try {
    const cookie = await clearSession(request, env);
    return json({ ok: true }, 200, { 'set-cookie': cookie });
  } catch { return json({ error: 'logout_unavailable' }, 503); }
}
export async function onRequest(context) {
  if (context.request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  return onRequestPost(context);
}
