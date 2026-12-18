const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=20, s-maxage=45','x-content-type-options':'nosniff'}});
export async function onRequestGet({env}){
 if(!env.COMMUNITY_DB)return json({error:'database_unavailable'},503);
 try{
  const result=await env.COMMUNITY_DB.prepare(`
   SELECT c.id,c.parent_id,c.slug,c.name_ar AS name,c.description_ar AS description,c.sort_order,
    (SELECT COUNT(*) FROM forum_topics t WHERE t.category_id IN (SELECT id FROM forum_categories WHERE id=c.id OR parent_id=c.id) AND t.status='published') AS topic_count,
    (SELECT COUNT(*) FROM forum_replies r JOIN forum_topics t ON t.id=r.topic_id WHERE t.category_id IN (SELECT id FROM forum_categories WHERE id=c.id OR parent_id=c.id) AND t.status='published' AND r.status='published') AS reply_count,
    (SELECT t.id FROM forum_topics t WHERE t.category_id IN (SELECT id FROM forum_categories WHERE id=c.id OR parent_id=c.id) AND t.status='published' ORDER BY t.is_pinned DESC,t.last_activity_at DESC LIMIT 1) AS latest_topic_id,
    (SELECT t.title FROM forum_topics t WHERE t.category_id IN (SELECT id FROM forum_categories WHERE id=c.id OR parent_id=c.id) AND t.status='published' ORDER BY t.last_activity_at DESC LIMIT 1) AS latest_topic_title,
    (SELECT COALESCE(u.display_name,u.username) FROM forum_topics t JOIN users u ON u.id=t.user_id WHERE t.category_id IN (SELECT id FROM forum_categories WHERE id=c.id OR parent_id=c.id) AND t.status='published' ORDER BY t.last_activity_at DESC LIMIT 1) AS latest_author,
    (SELECT t.last_activity_at FROM forum_topics t WHERE t.category_id IN (SELECT id FROM forum_categories WHERE id=c.id OR parent_id=c.id) AND t.status='published' ORDER BY t.last_activity_at DESC LIMIT 1) AS latest_at
   FROM forum_categories c WHERE c.is_active=1 ORDER BY c.sort_order
  `).all();
  return json({categories:(result.results||[]).map(r=>({...r,topic_count:Number(r.topic_count||0),reply_count:Number(r.reply_count||0)}))});
 }catch{return json({error:'categories_unavailable'},503);}
}
export async function onRequest(context){if(context.request.method!=='GET')return json({error:'method_not_allowed'},405);return onRequestGet(context);}