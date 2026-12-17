import { reply, fail, currentUser, bodyJson, validOrigin, cleanText } from "../../../_lib.js";
export async function onRequestGet({request,env,params}){
 const rows=await env.COMMUNITY_DB.prepare("SELECT c.id,c.body,c.created_at,u.username,u.display_name FROM post_comments c JOIN users u ON u.id=c.user_id JOIN posts p ON p.id=c.post_id WHERE c.post_id=? AND c.status='visible' AND p.status='published' ORDER BY c.created_at ASC LIMIT 80").bind(params.id).all();
 return reply({comments:rows.results||[]});
}
export async function onRequestPost({request,env,params}){
 if(!validOrigin(request))return fail("مصدر الطلب غير صالح.",403);
 const user=await currentUser({request,env});if(!user)return fail("سجّل الدخول للتعليق.",401);
 const post=await env.COMMUNITY_DB.prepare("SELECT id FROM posts WHERE id=? AND status='published'").bind(params.id).first();if(!post)return fail("المنشور غير موجود.",404);
 let data;try{data=await bodyJson(request,2048)}catch(e){return fail(e.message)}
 const body=cleanText(data.body,500);if(body.length<2)return fail("التعليق قصير جداً.");
 const recent=await env.COMMUNITY_DB.prepare("SELECT COUNT(*) AS n FROM post_comments WHERE user_id=? AND created_at>?").bind(user.id,new Date(Date.now()-3600000).toISOString()).first();
 if((recent?.n||0)>=20)return fail("تجاوزت حد التعليقات المؤقت.",429);
 await env.COMMUNITY_DB.prepare("INSERT INTO post_comments(id,post_id,user_id,body,status,created_at) VALUES(?,?,?,?,'visible',?)").bind(crypto.randomUUID(),post.id,user.id,body,new Date().toISOString()).run();
 return reply({ok:true},201);
}
