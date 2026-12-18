import { json, currentUser } from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'service_unavailable' }, 503);
  try {
    const user = await currentUser(request, env);
    return json({ authenticated: Boolean(user), user: user || null });
  } catch { return json({ error: 'session_unavailable' }, 503); }
}
export async function onRequest(context) {
  if (context.request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
  return onRequestGet(context);
}
