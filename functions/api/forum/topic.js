const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=10, s-maxage=20','x-content-type-options':'nosniff'}});
export async function onRequestGet({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'database_unavailable'},503);
 const id=new URL(request.url).searchParams.get('id');
 if(!id||id.length>100)return json({error:'topic_id_required'},400);
 try{
  const topic=await env.COMMUNITY_DB.prepare(`
   SELECT t.id,t.title,t.body,t.created_at,t.last_activity_at,t.views_count,t.is_pinned,\n    (SELECT COUNT(*) FROM forum_replies rc WHERE rc.topic_id=t.id AND rc.status='published') AS reply_count,
    c.slug AS category,c.name_ar AS category_name,u.username AS author_username,
    COALESCE(u.display_name,u.username) AS author_name,
    CASE WHEN dm.user_id IS NULL THEN 0 ELSE 1 END AS author_is_demo
   FROM forum_topics t JOIN forum_categories c ON c.id=t.category_id JOIN users u ON u.id=t.user_id
   LEFT JOIN forum_demo_members dm ON dm.user_id=u.id
   WHERE t.id=? AND t.status='published' AND c.is_active=1 AND u.status='active'
  `).bind(id).first();
  if(!topic)return json({error:'topic_not_found'},404);
  const result=await env.COMMUNITY_DB.prepare(`
   SELECT r.id,r.body,r.created_at,COALESCE(u.display_name,u.username) AS author_name,u.username AS author_username,
    CASE WHEN dm.user_id IS NULL THEN 0 ELSE 1 END AS author_is_demo
   FROM forum_replies r JOIN users u ON u.id=r.user_id LEFT JOIN forum_demo_members dm ON dm.user_id=u.id
   WHERE r.topic_id=? AND r.status='published' AND u.status='active' ORDER BY r.created_at ASC LIMIT 100
  `).bind(id).all();
  const replies=(result.results||[]).map(r=>({...r,authorIsDemo:Boolean(r.author_is_demo)}));
  return json({topic:{...topic,authorIsDemo:Boolean(topic.author_is_demo),views:Number(topic.views_count||0),replies:Number(topic.reply_count||replies.length)},replies});
 }catch{return json({error:'topic_unavailable'},503);}
}
export async function onRequest(context){if(context.request.method!=='GET')return json({error:'method_not_allowed'},405);return onRequestGet(context);}