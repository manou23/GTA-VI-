const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=15, s-maxage=30', 'x-content-type-options': 'nosniff' }
});

const sortOptions = {
  latest: 't.is_pinned DESC, t.last_activity_at DESC',
  popular: 't.is_pinned DESC, like_count DESC, reply_count DESC, t.last_activity_at DESC',
  unanswered: 't.is_pinned DESC, t.last_activity_at DESC'
};

export async function onRequestGet({ request, env }) {
  if (!env.COMMUNITY_DB) return json({ error: 'database_unavailable' }, 503);
  const url = new URL(request.url);
  const category = url.searchParams.get('category');
  const categorySlug = category && category !== 'all' ? category : null;
  const requestedSort = url.searchParams.get('sort');
  const sort = sortOptions[requestedSort] ? requestedSort : 'latest';
  const requestedLimit = Number.parseInt(url.searchParams.get('limit') || '30', 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 30;
  const unansweredClause = sort === 'unanswered' ? "AND NOT EXISTS (SELECT 1 FROM forum_replies ur WHERE ur.topic_id = t.id AND ur.status = 'published')" : '';
  try {
    const result = await env.COMMUNITY_DB.prepare(`
      SELECT t.id, t.title, t.body, c.slug AS category,
        u.username AS author, u.display_name AS author_name,
        CASE WHEN dm.user_id IS NULL THEN 0 ELSE 1 END AS author_is_demo,
        t.created_at AS created, t.last_activity_at AS last_activity,
        t.is_pinned AS pinned, t.views_count AS views,
        (SELECT COUNT(*) FROM forum_replies r WHERE r.topic_id = t.id AND r.status = 'published') AS reply_count,
        (SELECT COUNT(*) FROM forum_topic_likes l WHERE l.topic_id = t.id) AS like_count
      FROM forum_topics t
      INNER JOIN forum_categories c ON c.id = t.category_id
      INNER JOIN users u ON u.id = t.user_id
      LEFT JOIN forum_demo_members dm ON dm.user_id = u.id
      WHERE t.status = 'published' AND c.is_active = 1 AND u.status = 'active'
        AND (? IS NULL OR c.slug = ?) ${unansweredClause}
      ORDER BY ${sortOptions[sort]} LIMIT ?
    `).bind(categorySlug, categorySlug, limit).all();
    const rows = result.results || [];
    const ids = rows.map((row) => row.id);
    let replyRows = [];
    if (ids.length) {
      const placeholders = ids.map(() => '?').join(',');
      const replies = await env.COMMUNITY_DB.prepare(`
        SELECT id, topic_id, body, created_at, author_name, author_is_demo FROM (
          SELECT r.id, r.topic_id, r.body, r.created_at,
            COALESCE(u.display_name, u.username) AS author_name,
            CASE WHEN dm.user_id IS NULL THEN 0 ELSE 1 END AS author_is_demo,
            ROW_NUMBER() OVER (PARTITION BY r.topic_id ORDER BY r.created_at DESC) AS row_number
          FROM forum_replies r INNER JOIN users u ON u.id = r.user_id
          LEFT JOIN forum_demo_members dm ON dm.user_id = u.id
          WHERE r.status = 'published' AND r.topic_id IN (${placeholders})
        ) WHERE row_number <= 2 ORDER BY created_at DESC
      `).bind(...ids).all();
      replyRows = replies.results || [];
    }
    const replyMap = new Map();
    for (const reply of replyRows) {
      const list = replyMap.get(reply.topic_id) || [];
      list.push({ id: reply.id, body: reply.body, author: reply.author_name, authorIsDemo: Boolean(reply.author_is_demo), created: Date.parse(reply.created_at) || 0 });
      replyMap.set(reply.topic_id, list);
    }
    return json({ topics: rows.map((row) => ({
      id: row.id, title: row.title, body: row.body, category: row.category,
      author: row.author_name || row.author, authorIsDemo: Boolean(row.author_is_demo),
      replies: Number(row.reply_count || 0), recentReplies: replyMap.get(row.id) || [],
      views: Number(row.views || 0), likes: Number(row.like_count || 0), pinned: Boolean(row.pinned),
      created: Date.parse(row.created) || 0, time: row.created || ''
    })) });
  } catch { return json({ error: 'topics_unavailable' }, 503); }
}

export async function onRequest(context) {
  if (context.request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
  return onRequestGet(context);
}
