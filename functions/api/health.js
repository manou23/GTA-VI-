const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  }
});

export async function onRequestGet({ env }) {
  if (!env.COMMUNITY_DB) {
    return json({
      ok: false,
      service: 'leonida-community-api',
      database: 'not_configured',
      message: 'The existing community database binding is unavailable in this environment.'
    }, 503);
  }

  try {
    await env.COMMUNITY_DB.prepare('SELECT 1 AS ready').first();
    return json({
      ok: true,
      service: 'leonida-community-api',
      database: 'connected'
    });
  } catch {
    return json({
      ok: false,
      service: 'leonida-community-api',
      database: 'unavailable'
    }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== 'GET') {
    return json({ error: 'method_not_allowed' }, 405);
  }
  return onRequestGet(context);
}
