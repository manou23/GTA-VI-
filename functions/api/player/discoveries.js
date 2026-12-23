import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';

const categories = new Set(['location', 'vehicle', 'character', 'mission', 'collectible', 'other']);
const statuses = new Set(['unverified', 'observed', 'confirmed']);
const MAX_BODY = 16000;

export function validateDiscovery(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const id = String(input.id || '').trim();
  const title = String(input.title || '').trim();
  const category = String(input.category || 'other');
  const status = String(input.status || 'unverified');
  const notes = String(input.notes || '').trim();
  const evidence = String(input.evidence || '').trim();
  const created = String(input.created || '');
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(id) || title.length < 2 || title.length > 90) return null;
  if (!categories.has(category) || !statuses.has(status) || notes.length > 1200 || evidence.length > 500) return null;
  if (evidence) {
    try {
      const url = new URL(evidence);
      if (!['http:', 'https:'].includes(url.protocol)) return null;
    } catch { return null; }
  }
  const date = created && Number.isFinite(Date.parse(created)) ? new Date(created).toISOString() : new Date().toISOString();
  return { id, title, category, status, notes, evidence, created: date };
}

export async function onRequestGet({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'database_unavailable' }, 503);
  try {
    const user = await currentUser(request, env);
    if (!user) return json({ error: 'authentication_required' }, 401);
    const result = await env.COMMUNITY_DB.prepare(
      'SELECT id,title,category,status,notes,evidence,created_at AS created,updated_at AS updated FROM player_discoveries WHERE user_id=? ORDER BY created_at DESC LIMIT 500'
    ).bind(user.id).all();
    return json({ discoveries: result.results || [] });
  } catch { return json({ error: 'discoveries_unavailable' }, 503); }
}

export async function onRequestPost({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'database_unavailable' }, 503);
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' }, 403);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY) return json({ error: 'payload_too_large' }, 413);
  try {
    const user = await currentUser(request, env);
    if (!user) return json({ error: 'authentication_required' }, 401);
    if (!(await rateLimit(env, request, 'player-discovery-write', user.id, 40, 3600))) return json({ error: 'rate_limited' }, 429);
    let input;
    try { input = JSON.parse(raw); } catch { return json({ error: 'invalid_json' }, 400); }
    const item = validateDiscovery(input);
    if (!item) return json({ error: 'invalid_discovery' }, 400);
    await env.COMMUNITY_DB.prepare(`
      INSERT INTO player_discoveries (id,user_id,title,category,status,notes,evidence,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,category=excluded.category,status=excluded.status,
        notes=excluded.notes,evidence=excluded.evidence,updated_at=excluded.updated_at
      WHERE player_discoveries.user_id=excluded.user_id
    `).bind(item.id,user.id,item.title,item.category,item.status,item.notes,item.evidence,item.created,new Date().toISOString()).run();
    return json({ ok: true, discovery: item });
  } catch { return json({ error: 'discovery_save_unavailable' }, 503); }
}

export async function onRequestDelete({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'database_unavailable' }, 503);
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' }, 403);
  try {
    const user = await currentUser(request, env);
    if (!user) return json({ error: 'authentication_required' }, 401);
    if (!(await rateLimit(env, request, 'player-discovery-write', user.id, 40, 3600))) return json({ error: 'rate_limited' }, 429);
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!/^[a-zA-Z0-9-]{8,80}$/.test(id)) return json({ error: 'invalid_discovery_id' }, 400);
    await env.COMMUNITY_DB.prepare('DELETE FROM player_discoveries WHERE id=? AND user_id=?').bind(id,user.id).run();
    return json({ ok: true });
  } catch { return json({ error: 'discovery_delete_unavailable' }, 503); }
}

export async function onRequest(context) {
  if (context.request.method === 'GET') return onRequestGet(context);
  if (context.request.method === 'POST') return onRequestPost(context);
  if (context.request.method === 'DELETE') return onRequestDelete(context);
  return json({ error: 'method_not_allowed' }, 405);
}
