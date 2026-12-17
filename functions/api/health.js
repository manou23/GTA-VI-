export async function onRequestGet({env}){
 try{
  const row=await env.COMMUNITY_DB.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('users','sessions','progress','posts','post_likes','post_comments','post_reports')").first();
  return new Response(JSON.stringify({ok:(row?.n||0)===7,tables:row?.n||0}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
 }catch{return new Response(JSON.stringify({ok:false,error:"database_unavailable"}),{status:503,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}})}
}