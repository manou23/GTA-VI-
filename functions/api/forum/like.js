import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';

export async function onRequestPost({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 if(!requireSameOrigin(request))return json({error:'origin_rejected'},403);
 try{
  const user=await currentUser(request,env);
  if(!user)return json({error:'authentication_required'},401);
  if(!(await rateLimit(env,request,'reaction',user.id,60,3600)))return json({error:'rate_limited'},429);
  const input=await request.json();
  const type=String(input.targetType||'');
  const targetId=String(input.targetId||'').trim();
  if(!['topic','reply'].includes(type)||!targetId||targetId.length>100)return json({error:'invalid_target'},400);
  let ownerId,topicId=null,table,column;
  if(type==='topic'){
   const target=await env.COMMUNITY_DB.prepare("SELECT id,user_id FROM forum_topics WHERE id=? AND status='published'").bind(targetId).first();
   if(!target)return json({error:'target_not_found'},404);
   ownerId=target.user_id;topicId=target.id;table='forum_topic_likes';column='topic_id';
  }else{
   const target=await env.COMMUNITY_DB.prepare("SELECT id,user_id,topic_id FROM forum_replies WHERE id=? AND status='published'").bind(targetId).first();
   if(!target)return json({error:'target_not_found'},404);
   ownerId=target.user_id;topicId=target.topic_id;table='forum_reply_likes';column='reply_id';
  }
  const existing=await env.COMMUNITY_DB.prepare(`SELECT 1 AS liked FROM ${table} WHERE ${column}=? AND user_id=?`).bind(targetId,user.id).first();
  let liked;
  if(existing){
   await env.COMMUNITY_DB.prepare(`DELETE FROM ${table} WHERE ${column}=? AND user_id=?`).bind(targetId,user.id).run();
   liked=false;
  }else{
   await env.COMMUNITY_DB.prepare(`INSERT INTO ${table} (${column},user_id) VALUES (?,?)`).bind(targetId,user.id).run();
   liked=true;
   if(ownerId!==user.id){
    await env.COMMUNITY_DB.prepare(`
     INSERT INTO forum_notifications (id,user_id,actor_id,kind,topic_id,reply_id)
     VALUES (?,?,?,'like',?,?)
    `).bind(crypto.randomUUID(),ownerId,user.id,topicId,type==='reply'?targetId:null).run();
   }
  }
  const count=type==='topic'
   ? await env.COMMUNITY_DB.prepare('SELECT COUNT(*) AS total FROM forum_topic_likes WHERE topic_id=?').bind(targetId).first()
   : await env.COMMUNITY_DB.prepare('SELECT COUNT(*) AS total FROM forum_reply_likes WHERE reply_id=?').bind(targetId).first();
  return json({ok:true,liked,likes:Number(count?.total||0)});
 }catch{return json({error:'reaction_unavailable'},503);}
}
export async function onRequest(context){if(context.request.method!=='POST')return json({error:'method_not_allowed'},405);return onRequestPost(context);}
