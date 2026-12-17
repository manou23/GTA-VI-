import { reply, fail, currentUser, safeUser, bodyJson, validOrigin, cleanText } from "../../_lib.js";
export async function onRequestGet({request,env}){
 const user=await currentUser({request,env});
 return reply({user:user?safeUser(user):null});
}
export async function onRequestPatch({request,env}){
 if(!validOrigin(request)) return fail("مصدر الطلب غير صالح.",403);
 const user=await currentUser({request,env}); if(!user)return fail("سجّل الدخول أولاً.",401);
 let data;try{data=await bodyJson(request,4096)}catch(e){return fail(e.message)}
 const display=cleanText(data.displayName,32), platform=cleanText(data.platform,24), bio=cleanText(data.bio,180), progressPublic=data.progressPublic===true?1:0;
 if(display.length<2)return fail("اسم العرض يجب ألا يقل عن حرفين.");
 await env.COMMUNITY_DB.prepare("UPDATE users SET display_name=?,platform=?,bio=?,progress_public=?,updated_at=? WHERE id=?")
 .bind(display,platform,bio,progressPublic,new Date().toISOString(),user.id).run();
 const updated=await env.COMMUNITY_DB.prepare("SELECT id,username,display_name,platform,bio,progress_public,created_at FROM users WHERE id=?").bind(user.id).first();
 return reply({user:safeUser(updated)});
}
