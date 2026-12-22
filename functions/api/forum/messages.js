import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';

const id = () => crypto.randomUUID();
const clean = (value, max = 100) => String(value || '').trim().slice(0, max);

async function listConversations(env, userId) {
  const result = await env.COMMUNITY_DB.prepare(`
    SELECT c.id,c.updated_at,
      other.username AS other_username,
      COALESCE(other.display_name,other.username) AS other_name,
      latest.body AS last_message,
      latest.created_at AS last_message_at,
      (SELECT COUNT(*) FROM forum_messages unread
       WHERE unread.conversation_id=c.id AND unread.sender_id<>? AND unread.deleted_at IS NULL
       AND unread.created_at>COALESCE(mine.last_read_at,'1970-01-01T00:00:00.000Z')) AS unread
    FROM forum_conversations c
    JOIN forum_conversation_members mine ON mine.conversation_id=c.id AND mine.user_id=?
    JOIN forum_conversation_members theirs ON theirs.conversation_id=c.id AND theirs.user_id<>?
    JOIN users other ON other.id=theirs.user_id AND other.status='active'
    LEFT JOIN forum_messages latest ON latest.id=(
      SELECT m.id FROM forum_messages m
      WHERE m.conversation_id=c.id AND m.deleted_at IS NULL
      ORDER BY m.created_at DESC LIMIT 1
    )
    WHERE (SELECT COUNT(*) FROM forum_conversation_members cm WHERE cm.conversation_id=c.id)=2
    ORDER BY COALESCE(latest.created_at,c.updated_at) DESC LIMIT 50
  `).bind(userId,userId,userId).all();
  return result.results || [];
}

async function getConversation(env, userId, conversationId) {
  const member = await env.COMMUNITY_DB.prepare(`
    SELECT u.id,u.username,COALESCE(u.display_name,u.username) AS display_name
    FROM forum_conversation_members cm JOIN users u ON u.id=cm.user_id
    WHERE cm.conversation_id=? AND cm.user_id<>? AND u.status='active'\n      AND (SELECT COUNT(*) FROM forum_conversation_members all_members WHERE all_members.conversation_id=cm.conversation_id)=2 LIMIT 1
  `).bind(conversationId,userId).first();
  const ownMembership = await env.COMMUNITY_DB.prepare(`
    SELECT conversation_id FROM forum_conversation_members
    WHERE conversation_id=? AND user_id=?
      AND (SELECT COUNT(*) FROM forum_conversation_members all_members WHERE all_members.conversation_id=forum_conversation_members.conversation_id)=2
  `).bind(conversationId,userId).first();
  if (!member || !ownMembership) return null;
  const messages = await env.COMMUNITY_DB.prepare(`
    SELECT m.id,m.body,m.created_at,m.sender_id,
      COALESCE(u.display_name,u.username) AS sender_name,u.username AS sender_username
    FROM forum_messages m JOIN users u ON u.id=m.sender_id
    WHERE m.conversation_id=? AND m.deleted_at IS NULL
    ORDER BY m.created_at DESC LIMIT 100
  `).bind(conversationId).all();
  return { member, messages: (messages.results || []).reverse() };
}

export async function onRequestGet({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'service_unavailable' },503);
  try {
    const user = await currentUser(request,env);
    if (!user) return json({ error: 'authentication_required' },401);
    const conversationId = clean(new URL(request.url).searchParams.get('conversationId'),100);
    if (!conversationId) return json({ conversations: await listConversations(env,user.id) });
    const conversation = await getConversation(env,user.id,conversationId);
    if (!conversation) return json({ error: 'conversation_not_found' },404);
    return json({ conversationId, ...conversation });
  } catch { return json({ error: 'messages_unavailable' },503); }
}

export async function onRequestPost({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'service_unavailable' },503);
  if (!requireSameOrigin(request)) return json({ error: 'origin_rejected' },403);
  if (Number(request.headers.get('content-length') || 0) > 6000) return json({ error: 'payload_too_large' },413);
  try {
    const user = await currentUser(request,env);
    if (!user) return json({ error: 'authentication_required' },401);
    if (!(await rateLimit(env,request,'private-message',user.id,30,3600))) return json({ error: 'rate_limited' },429);
    const input = await request.json();
    const action = clean(input.action,20);

    if (action === 'start') {
      const username = clean(input.username,24).toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(username) || username === user.username) return json({ error: 'invalid_recipient' },400);
      const recipient = await env.COMMUNITY_DB.prepare(`
        SELECT u.id FROM users u LEFT JOIN forum_demo_members d ON d.user_id=u.id
        WHERE u.username=? AND u.status='active' AND d.user_id IS NULL LIMIT 1
      `).bind(username).first();
      if (!recipient) return json({ error: 'recipient_not_found' },404);
      const existing = await env.COMMUNITY_DB.prepare(`
        SELECT c.id FROM forum_conversations c
        JOIN forum_conversation_members mine ON mine.conversation_id=c.id AND mine.user_id=?
        JOIN forum_conversation_members theirs ON theirs.conversation_id=c.id AND theirs.user_id=?
        WHERE (SELECT COUNT(*) FROM forum_conversation_members cm WHERE cm.conversation_id=c.id)=2
        LIMIT 1
      `).bind(user.id,recipient.id).first();
      if (existing) return json({ ok:true, conversationId:existing.id, existing:true });
      const conversationId = id();
      await env.COMMUNITY_DB.batch([
        env.COMMUNITY_DB.prepare('INSERT INTO forum_conversations (id) VALUES (?)').bind(conversationId),
        env.COMMUNITY_DB.prepare('INSERT INTO forum_conversation_members (conversation_id,user_id) VALUES (?,?)').bind(conversationId,user.id),
        env.COMMUNITY_DB.prepare('INSERT INTO forum_conversation_members (conversation_id,user_id) VALUES (?,?)').bind(conversationId,recipient.id)
      ]);
      return json({ ok:true, conversationId, existing:false },201);
    }

    const conversationId = clean(input.conversationId,100);
    if (!conversationId) return json({ error:'conversation_required' },400);
    const member = await env.COMMUNITY_DB.prepare(`
      SELECT cm.user_id FROM forum_conversation_members cm
      WHERE cm.conversation_id=? AND cm.user_id=?
        AND (SELECT COUNT(*) FROM forum_conversation_members all_members WHERE all_members.conversation_id=cm.conversation_id)=2
    `).bind(conversationId,user.id).first();
    if (!member) return json({ error:'conversation_not_found' },404);

    if (action === 'read') {
      await env.COMMUNITY_DB.prepare(`
        UPDATE forum_conversation_members SET last_read_at=?
        WHERE conversation_id=? AND user_id=?
      `).bind(new Date().toISOString(),conversationId,user.id).run();
      return json({ ok:true });
    }

    if (action !== 'send') return json({ error:'invalid_action' },400);
    const body = String(input.body || '').trim();
    if (!body || [...body].length > 4000) return json({ error:'invalid_message' },400);
    const recipient = await env.COMMUNITY_DB.prepare(`
      SELECT u.id FROM forum_conversation_members cm JOIN users u ON u.id=cm.user_id
      WHERE cm.conversation_id=? AND cm.user_id<>? AND u.status='active'
        AND (SELECT COUNT(*) FROM forum_conversation_members all_members WHERE all_members.conversation_id=cm.conversation_id)=2 LIMIT 1
    `).bind(conversationId,user.id).first();
    if (!recipient) return json({ error:'recipient_unavailable' },404);
    const messageId = id();
    const now = new Date().toISOString();
    await env.COMMUNITY_DB.batch([
      env.COMMUNITY_DB.prepare('INSERT INTO forum_messages (id,conversation_id,sender_id,body,created_at) VALUES (?,?,?,?,?)').bind(messageId,conversationId,user.id,body,now),
      env.COMMUNITY_DB.prepare('UPDATE forum_conversations SET updated_at=? WHERE id=?').bind(now,conversationId),
      env.COMMUNITY_DB.prepare(`
        UPDATE forum_conversation_members SET last_read_at=?
        WHERE conversation_id=? AND user_id=?
      `).bind(now,conversationId,user.id),
      env.COMMUNITY_DB.prepare(`
        INSERT INTO forum_notifications (id,user_id,actor_id,kind,message_id)
        VALUES (?,?,?,'message',?)
      `).bind(id(),recipient.id,user.id,messageId)
    ]);
    return json({ ok:true, message:{id:messageId,body,created_at:now,sender_id:user.id,sender_name:user.display_name} },201);
  } catch { return json({ error:'message_action_unavailable' },503); }
}

export async function onRequest(context) {
  if (context.request.method==='GET') return onRequestGet(context);
  if (context.request.method==='POST') return onRequestPost(context);
  return json({ error:'method_not_allowed' },405);
}
