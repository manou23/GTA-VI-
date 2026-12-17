import { reply, fail } from "../../_lib.js";
export async function onRequestGet({request,env,params}){
 const username=String(params.username||"").slice(0,20);
 if(!/^[A-Za-z0-9_]{3,20}$/.test(username))return fail("ملف اللاعب غير موجود.",404);
 const user=await env.COMMUNITY_DB.prepare("SELECT id,username,display_name,platform,bio,progress_public,created_at FROM users WHERE username=? COLLATE NOCASE AND status='active'").bind(username).first();
 if(!user)return fail("ملف اللاعب غير موجود.",404);
 const posts=await env.COMMUNITY_DB.prepare("SELECT id,kind,title,body,image_url,created_at,(SELECT COUNT(*) FROM post_likes l WHERE l.post_id=p.id) AS likes FROM posts p WHERE user_id=? AND status='published' ORDER BY created_at DESC LIMIT 20").bind(user.id).all();
 let progress={public:false,trophies:0,chapters:0,total:0};
 if(user.progress_public){
  const rows=await env.COMMUNITY_DB.prepare("SELECT category,COUNT(*) AS n FROM progress WHERE user_id=? AND completed=1 GROUP BY category").bind(user.id).all();
  const by=Object.fromEntries((rows.results||[]).map(x=>[x.category,x.n]));
  progress={public:true,trophies:by.trophy||0,chapters:by.story||0,total:Object.values(by).reduce((a,b)=>a+b,0)};
 }
 return reply({user:{username:user.username,displayName:user.display_name,platform:user.platform,bio:user.bio,createdAt:user.created_at},progress,posts:posts.results||[]});
}
