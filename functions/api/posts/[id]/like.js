import { reply, fail, currentUser, validOrigin } from "../../../_lib.js";
export async function onRequestPost({request,env,params}){
 if(!validOrigin(request))return fail("مصدر الطلب غير صالح.",403);
 const user=await currentUser({request,env});if(!user)return fail("سجّل الدخول للتفاعل.",401);
 const post=await env.COMMUNITY_DB.prepare("SELECT id FROM posts WHERE id=? AND status='published'").bind(params.id).first();
 if(!post)return fail("المنشور غير موجود.",404);
 const exists=await env.COMMUNITY_DB.prepare("SELECT id FROM post_likes WHERE post_id=? AND user_id=?").bind(post.id,user.id).first();
 if(exists)await env.COMMUNITY_DB.prepare("DELETE FROM post_likes WHERE post_id=? AND user_id=?").bind(post.id,user.id).run();
 else await env.COMMUNITY_DB.prepare("INSERT INTO post_likes(id,post_id,user_id,created_at) VALUES(?,?,?,?)").bind(crypto.randomUUID(),post.id,user.id,new Date().toISOString()).run();
 return reply({liked:!exists});
}
