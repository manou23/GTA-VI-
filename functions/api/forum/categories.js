const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'public, max-age=30, s-maxage=60',
    'x-content-type-options': 'nosniff'
  }
});

export async function onRequestGet({ env }) {
  if (!env.COMMUNITY_DB) {
    return json({ error: 'database_unavailable' }, 503);
  }

  try {
    const result = await env.COMMUNITY_DB.prepare(
      'SELECT slug, name_ar AS name, description_ar AS description, sort_order FROM forum_categories WHERE is_active = 1 ORDER BY sort_order ASC'
    ).all();

    return json({ categories: result.results || [] });
  } catch {
    return json({ error: 'categories_unavailable' }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== 'GET') {
    return json({ error: 'method_not_allowed' }, 405);
  }
  return onRequestGet(context);
}
