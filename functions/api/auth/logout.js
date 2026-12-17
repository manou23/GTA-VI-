import { reply, validOrigin, clearCookie, sha256 } from "../../_lib.js";
export async function onRequestPost({request,env}){
 if(!validOrigin(request)) return reply({error:"مصدر الطلب غير صالح."},403);
 const token=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("lc_session="))?.slice(11);
 if(token) await env.COMMUNITY_DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
 return reply({ok:true},200,{"set-cookie":clearCookie()});
}
