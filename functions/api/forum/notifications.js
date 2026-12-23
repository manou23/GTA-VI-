import { json, requireSameOrigin, currentUser } from '../../_lib/auth.js';
export async function onRequestGet({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 try{
  const user=await currentUser(request,env);
  if(!user)return json({error:'authentication_required'},401);
  const [count,items]=await Promise.all([
   env.COMMUNITY_DB.prepare('SELECT COUNT(*) AS total FROM forum_notifications WHERE user_id=? AND is_read=0').bind(user.id).first(),
   env.COMMUNITY_DB.prepare(`
    SELECT n.id,n.kind,n.is_read,n.created_at,n.topic_id,n.reply_id,
     COALESCE(a.display_name,a.username,'إدارة المنتدى') AS actor_name,t.title AS topic_title
    FROM forum_notifications n
    LEFT JOIN users a ON a.id=n.actor_id
    LEFT JOIN forum_topics t ON t.id=n.topic_id
    WHERE n.user_id=? ORDER BY n.created_at DESC LIMIT 50
   `).bind(user.id).all()
  ]);
  return json({unread:Number(count?.total||0),notifications:items.results||[]});
 }catch{return json({error:'notifications_unavailable'},503);}
}
export async function onRequestPost({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 if(!requireSameOrigin(request))return json({error:'origin_rejected'},403);
 try{
  const user=await currentUser(request,env);
  if(!user)return json({error:'authentication_required'},401);
  await env.COMMUNITY_DB.prepare('UPDATE forum_notifications SET is_read=1 WHERE user_id=? AND is_read=0').bind(user.id).run();
  return json({ok:true});
 }catch{return json({error:'notifications_update_failed'},503);}
}
export async function onRequest(context){
 if(context.request.method==='GET')return onRequestGet(context);
 if(context.request.method==='POST')return onRequestPost(context);
 return json({error:'method_not_allowed'},405);
}
