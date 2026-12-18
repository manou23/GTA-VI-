const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=15, s-maxage=30','x-content-type-options':'nosniff'}});
export async function onRequestGet({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'database_unavailable'},503);
 const username=(new URL(request.url).searchParams.get('username')||'').trim().toLowerCase();
 if(!/^[a-z0-9_]{3,24}$/.test(username))return json({error:'invalid_username'},400);
 try{
  const user=await env.COMMUNITY_DB.prepare(`
   SELECT u.id,u.username,u.display_name,u.platform,u.bio,u.created_at,
    COALESCE(r.role,'member') AS role,CASE WHEN d.user_id IS NULL THEN 0 ELSE 1 END AS is_demo
   FROM users u LEFT JOIN forum_member_roles r ON r.user_id=u.id
   LEFT JOIN forum_demo_members d ON d.user_id=u.id
   WHERE u.username=? AND u.status='active' LIMIT 1
  `).bind(username).first();
  if(!user)return json({error:'profile_not_found'},404);
  const [stats,topics]=await Promise.all([
   env.COMMUNITY_DB.prepare(`
    SELECT (SELECT COUNT(*) FROM forum_topics WHERE user_id=? AND status='published') AS topics,
     (SELECT COUNT(*) FROM forum_replies WHERE user_id=? AND status='published') AS replies
   `).bind(user.id,user.id).first(),
   env.COMMUNITY_DB.prepare(`
    SELECT t.id,t.title,c.slug AS category,c.name_ar AS category_name,t.created_at,
     (SELECT COUNT(*) FROM forum_replies r WHERE r.topic_id=t.id AND r.status='published') AS replies
    FROM forum_topics t JOIN forum_categories c ON c.id=t.category_id
    WHERE t.user_id=? AND t.status='published' ORDER BY t.created_at DESC LIMIT 10
   `).bind(user.id).all()
  ]);
  return json({profile:{username:user.username,displayName:user.display_name,platform:user.platform,bio:user.bio,joinedAt:user.created_at,role:user.role,isDemo:Boolean(user.is_demo),topics:Number(stats?.topics||0),replies:Number(stats?.replies||0)},topics:topics.results||[]});
 }catch{return json({error:'profile_unavailable'},503);}
}
export async function onRequest(context){if(context.request.method!=='GET')return json({error:'method_not_allowed'},405);return onRequestGet(context);}
