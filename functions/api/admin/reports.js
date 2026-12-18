import { json, currentUser } from '../../_lib/auth.js';
export async function onRequestGet({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 try{
  const user=await currentUser(request,env);
  if(!user)return json({error:'authentication_required'},401);
  if(!['moderator','admin'].includes(user.role))return json({error:'forbidden'},403);
  const rows=await env.COMMUNITY_DB.prepare(`
   SELECT r.id,r.target_type,r.target_id,r.reason,r.status,r.created_at,
    COALESCE(u.display_name,u.username) AS reporter_name,
    CASE WHEN r.target_type='topic' THEN (SELECT t.title FROM forum_topics t WHERE t.id=r.target_id)
     WHEN r.target_type='reply' THEN (SELECT t.title FROM forum_replies p JOIN forum_topics t ON t.id=p.topic_id WHERE p.id=r.target_id)
     ELSE '' END AS topic_title,
    CASE WHEN r.target_type='topic' THEN (SELECT t.body FROM forum_topics t WHERE t.id=r.target_id)
     WHEN r.target_type='reply' THEN (SELECT p.body FROM forum_replies p WHERE p.id=r.target_id)
     ELSE '' END AS target_body
   FROM forum_reports r JOIN users u ON u.id=r.reporter_id
   WHERE r.status IN ('open','reviewing') ORDER BY r.created_at ASC LIMIT 100
  `).all();
  return json({reports:rows.results||[]});
 }catch{return json({error:'reports_unavailable'},503);}
}
export async function onRequest(context){if(context.request.method!=='GET')return json({error:'method_not_allowed'},405);return onRequestGet(context);}
