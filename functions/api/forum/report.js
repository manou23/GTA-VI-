import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';
export async function onRequestPost({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 if(!requireSameOrigin(request))return json({error:'origin_rejected'},403);
 if(Number(request.headers.get('content-length')||0)>4096)return json({error:'payload_too_large'},413);
 try{
  const user=await currentUser(request,env);
  if(!user)return json({error:'authentication_required'},401);
  if(!(await rateLimit(env,request,'report',user.id,5,3600)))return json({error:'rate_limited'},429);
  const input=await request.json();
  const type=String(input.targetType||'');
  const targetId=String(input.targetId||'').trim();
  const reason=String(input.reason||'').trim();
  if(!['topic','reply'].includes(type)||!targetId||targetId.length>100||reason.length<5||reason.length>1000)return json({error:'invalid_report'},400);
  const target=type==='topic'
   ? await env.COMMUNITY_DB.prepare("SELECT id FROM forum_topics WHERE id=? AND status='published'").bind(targetId).first()
   : await env.COMMUNITY_DB.prepare("SELECT id FROM forum_replies WHERE id=? AND status='published'").bind(targetId).first();
  if(!target)return json({error:'target_not_found'},404);
  const id=crypto.randomUUID();
  await env.COMMUNITY_DB.prepare("INSERT INTO forum_reports (id,reporter_id,target_type,target_id,reason,status) VALUES (?,?,?,?,?,'open')")
   .bind(id,user.id,type,targetId,reason).run();
  return json({ok:true,reportId:id},201);
 }catch{return json({error:'report_unavailable'},503);}
}
export async function onRequest(context){if(context.request.method!=='POST')return json({error:'method_not_allowed'},405);return onRequestPost(context);}
