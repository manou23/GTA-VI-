import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';
const allowed=new Set(['hide','restore','lock','pin','unpin','suspend','unsuspend','remove','warn']);
export async function onRequestPost({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 if(!requireSameOrigin(request))return json({error:'origin_rejected'},403);
 if(Number(request.headers.get('content-length')||0)>4096)return json({error:'payload_too_large'},413);
 try{
  const moderator=await currentUser(request,env);
  if(!moderator)return json({error:'authentication_required'},401);
  if(!['moderator','admin'].includes(moderator.role))return json({error:'forbidden'},403);
  if(!(await rateLimit(env,request,'moderation-action',moderator.id,30,3600)))return json({error:'rate_limited'},429);
  const input=await request.json();
  const reportId=String(input.reportId||'').trim();
  const type=String(input.targetType||'');
  const targetId=String(input.targetId||'').trim();
  const action=String(input.action||'');
  const reason=String(input.reason||'').trim().slice(0,500);
  if(!reportId||!targetId||!['topic','reply','user'].includes(type)||!allowed.has(action))return json({error:'invalid_action'},400);
  const report=await env.COMMUNITY_DB.prepare("SELECT id FROM forum_reports WHERE id=? AND target_type=? AND target_id=? AND status IN ('open','reviewing')").bind(reportId,type,targetId).first();
  if(!report)return json({error:'report_not_found'},404);
  if(type==='topic'){
   if(action==='hide'||action==='restore'||action==='lock'||action==='remove'){
    const status=action==='hide'?'hidden':action==='lock'?'locked':action==='remove'?'removed':'published';
    await env.COMMUNITY_DB.prepare('UPDATE forum_topics SET status=?,updated_at=? WHERE id=?').bind(status,new Date().toISOString(),targetId).run();
   }else if(action==='pin'||action==='unpin'){
    await env.COMMUNITY_DB.prepare('UPDATE forum_topics SET is_pinned=?,updated_at=? WHERE id=?').bind(action==='pin'?1:0,new Date().toISOString(),targetId).run();
   }else if(action!=='warn')return json({error:'action_not_supported'},400);
  }else if(type==='reply'){
   if(!['hide','restore','remove','warn'].includes(action))return json({error:'action_not_supported'},400);
   if(action!=='warn')await env.COMMUNITY_DB.prepare('UPDATE forum_replies SET status=?,updated_at=? WHERE id=?').bind(action==='hide'?'hidden':action==='remove'?'removed':'published',new Date().toISOString(),targetId).run();
  }else{
   if(!['suspend','unsuspend','warn'].includes(action))return json({error:'action_not_supported'},400);
   if(action!=='warn')await env.COMMUNITY_DB.prepare('UPDATE users SET status=?,updated_at=? WHERE id=?').bind(action==='suspend'?'suspended':'active',new Date().toISOString(),targetId).run();
  }
  await env.COMMUNITY_DB.prepare(`
   INSERT INTO forum_moderation_actions (id,moderator_id,target_type,target_id,action,reason)
   VALUES (?,?,?,?,?,?)
  `).bind(crypto.randomUUID(),moderator.id,type,targetId,action,reason).run();
  await env.COMMUNITY_DB.prepare("UPDATE forum_reports SET status='resolved',resolved_at=? WHERE id=?").bind(new Date().toISOString(),reportId).run();
  return json({ok:true});
 }catch{return json({error:'moderation_failed'},503);}
}
export async function onRequest(context){if(context.request.method!=='POST')return json({error:'method_not_allowed'},405);return onRequestPost(context);}
