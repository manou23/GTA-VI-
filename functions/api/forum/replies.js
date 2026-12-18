import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'service_unavailable' }, 503);
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' }, 403);
  if (Number(request.headers.get('content-length') || 0) > 10000) return json({ error: 'payload_too_large' }, 413);
  try {
    const user = await currentUser(request, env);
    if (!user) return json({ error: 'authentication_required' }, 401);
    if (!(await rateLimit(env, request, 'reply-create', user.id, 20, 3600))) return json({ error: 'rate_limited' }, 429);
    const input = await request.json();
    const topicId = String(input.topicId || '').trim();
    const body = String(input.body || '').trim();
    const quotedReplyId = input.quotedReplyId ? String(input.quotedReplyId).trim() : null;
    if (!topicId || topicId.length > 100 || body.length < 1 || body.length > 8000) return json({ error: 'invalid_reply' }, 400);
    const topic = await env.COMMUNITY_DB.prepare(`
      SELECT t.id,t.user_id,t.status FROM forum_topics t
      JOIN forum_categories c ON c.id=t.category_id
      WHERE t.id=? AND c.is_active=1
    `).bind(topicId).first();
    if (!topic || topic.status !== 'published') return json({ error: 'topic_not_available' }, 404);
    if (quotedReplyId) {
      const quoted = await env.COMMUNITY_DB.prepare("SELECT id FROM forum_replies WHERE id=? AND topic_id=? AND status='published'").bind(quotedReplyId, topicId).first();
      if (!quoted) return json({ error: 'invalid_quote' }, 400);
    }
    const replyId = crypto.randomUUID();
    const now = new Date().toISOString();
    await env.COMMUNITY_DB.prepare(`
      INSERT INTO forum_replies (id,topic_id,user_id,quoted_reply_id,body,status,created_at,updated_at)
      VALUES (?,?,?,?,?,'published',?,?)
    `).bind(replyId, topicId, user.id, quotedReplyId, body, now, now).run();
    await env.COMMUNITY_DB.prepare("UPDATE forum_topics SET last_activity_at=?,updated_at=? WHERE id=?").bind(now, now, topicId).run();
    if (topic.user_id !== user.id) {
      await env.COMMUNITY_DB.prepare(`
        INSERT INTO forum_notifications (id,user_id,actor_id,kind,topic_id,reply_id)
        VALUES (?,?,?,'reply',?,?)
      `).bind(crypto.randomUUID(), topic.user_id, user.id, topicId, replyId).run();
    }
    return json({ ok: true, reply: { id: replyId, topicId, body, createdAt: now } }, 201);
  } catch { return json({ error: 'reply_create_unavailable' }, 503); }
}

export async function onRequest(context) {
  if (context.request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  return onRequestPost(context);
}
