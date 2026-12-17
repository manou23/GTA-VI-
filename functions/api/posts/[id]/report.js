import { reply, fail, currentUser, bodyJson, validOrigin, cleanText } from "../../../_lib.js";
export async function onRequestPost({request,env,params}){
 if(!validOrigin(request))return fail("مصدر الطلب غير صالح.",403);
 const user=await currentUser({request,env});if(!user)return fail("سجّل الدخول للإبلاغ.",401);
 let data;try{data=await bodyJson(request,1024)}catch(e){return fail(e.message)}
 const reason=cleanText(data.reason,80);if(!["spam","abuse","spoiler","copyright","other"].includes(reason))return fail("اختر سبباً صالحاً.");
 const post=await env.COMMUNITY_DB.prepare("SELECT id FROM posts WHERE id=? AND status='published'").bind(params.id).first();if(!post)return fail("المنشور غير موجود.",404);
 await env.COMMUNITY_DB.prepare("INSERT OR IGNORE INTO post_reports(id,post_id,user_id,reason,created_at) VALUES(?,?,?,?,?)").bind(crypto.randomUUID(),post.id,user.id,reason,new Date().toISOString()).run();
 const count=await env.COMMUNITY_DB.prepare("SELECT COUNT(*) AS n FROM post_reports WHERE post_id=?").bind(post.id).first();
 if((count?.n||0)>=3)await env.COMMUNITY_DB.prepare("UPDATE posts SET status='hidden',updated_at=? WHERE id=?").bind(new Date().toISOString(),post.id).run();
 return reply({ok:true,hidden:(count?.n||0)>=3});
}
