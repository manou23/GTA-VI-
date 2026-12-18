import { json, requireSameOrigin, currentUser, rateLimit } from '../../_lib/auth.js';
export async function onRequestPost({request,env}){
 if(!env.COMMUNITY_DB)return json({error:'service_unavailable'},503);
 if(!requireSameOrigin(request))return json({error:'origin_rejected'},403);
 try{
  const user=await currentUser(request,env);
  if(!user)return json({error:'authentication_required'},401);
  if(!(await rateLimit(env,request,'profile-edit',user.id,8,3600)))return json({error:'rate_limited'},429);
  const input=await request.json();
  const displayName=String(input.displayName||'').trim();
  const bio=String(input.bio||'').trim();
  const platform=['','PC','PlayStation','Xbox','Other'].includes(input.platform)?input.platform:'';
  if(displayName.length<2||displayName.length>40||bio.length>500)return json({error:'invalid_profile',message:'الاسم من حرفين إلى 40، والنبذة لا تتجاوز 500 حرف.'},400);
  await env.COMMUNITY_DB.prepare('UPDATE users SET display_name=?,platform=?,bio=?,updated_at=? WHERE id=? AND status=\'active\'')
   .bind(displayName,platform,bio,new Date().toISOString(),user.id).run();
  return json({ok:true,profile:{username:user.username,displayName,platform,bio}});
 }catch{return json({error:'profile_update_failed'},503);}
}
export async function onRequest(context){if(context.request.method!=='POST')return json({error:'method_not_allowed'},405);return onRequestPost(context);}
