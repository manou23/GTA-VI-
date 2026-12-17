export async function onRequest({ request, env, next }) {
  const pathname = new URL(request.url).pathname;
  if (pathname === "/api/health") return next();
  if (!env.COMMUNITY_DB) {
    return new Response(JSON.stringify({
      error: "خدمات المجتمع غير مفعّلة في بيئة الإنتاج حالياً.",
      code: "community_unavailable"
    }), {
      status: 503,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }
  return next();
}
