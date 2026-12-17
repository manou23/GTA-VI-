import { reply, fail, currentUser, bodyJson, validOrigin, cleanText, validImageUrl } from "../../_lib.js";
export async function onRequestGet({request,env}){
 const user=await currentUser({request,env});
 const url=new URL(request.url),kind=url.searchParams.get("kind")||"all";
 const valid=["all","outfit","discovery","exploration"];
 if(!valid.includes(kind))return fail("نوع المنشور غير صالح.");
 const where=kind==="all"?"p.status='published'":"p.status='published' AND p.kind=?";
 const query="SELECT p.id,p.kind,p.title,p.body,p.image_url,p.created_at,u.username,u.display_name,u.platform, (SELECT COUNT(*) FROM post_likes l WHERE l.post_id=p.id) AS likes,(SELECT COUNT(*) FROM post_comments c WHERE c.post_id=p.id AND c.status='visible') AS comments, EXISTS(SELECT 1 FROM post_likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked FROM posts p JOIN users u ON u.id=p.user_id WHERE "+where+" ORDER BY p.created_at DESC LIMIT 50";
 const rows=kind==="all"?await env.COMMUNITY_DB.prepare(query).bind(user?.id||"").all():await env.COMMUNITY_DB.prepare(query).bind(user?.id||"",kind).all();
 return reply({posts:rows.results||[],user:user?{username:user.username,displayName:user.display_name}:null});
}
export async function onRequestPost({request,env}){
 if(!validOrigin(request))return fail("مصدر الطلب غير صالح.",403);
 const user=await currentUser({request,env});if(!user)return fail("سجّل الدخول للنشر.",401);
 let data;try{data=await bodyJson(request,8000)}catch(e){return fail(e.message)}
 const kind=data.kind,title=cleanText(data.title,90),body=cleanText(data.body,1400),imageUrl=cleanText(data.imageUrl,2048);
 if(!["outfit","discovery","exploration"].includes(kind))return fail("اختر نوع مشاركة صالحاً.");
 if(title.length<3||body.length<3)return fail("أضف عنواناً ووصفاً واضحين.");
 if(!validImageUrl(imageUrl))return fail("رابط الصورة يجب أن يكون HTTPS وينتهي بـ JPG أو PNG أو WEBP.");
 const recent=await env.COMMUNITY_DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE user_id=? AND created_at>?").bind(user.id,new Date(Date.now()-86400000).toISOString()).first();
 if((recent?.n||0)>=5)return fail("حد النشر اليومي هو 5 منشورات للحساب.",429);
 const id=crypto.randomUUID(),now=new Date().toISOString();
 await env.COMMUNITY_DB.prepare("INSERT INTO posts(id,user_id,kind,title,body,image_url,status,created_at,updated_at) VALUES(?,?,?,?,?,?,'published',?,?)")
 .bind(id,user.id,kind,title,body,imageUrl||null,now,now).run();
 return reply({ok:true,id},201);
}
