import { reply, fail, currentUser, bodyJson, validOrigin, cleanText } from "../_lib.js";
export async function onRequestGet({request,env}){
 const user=await currentUser({request,env});if(!user)return fail("سجّل الدخول لمزامنة تقدمك.",401);
 const rows=await env.COMMUNITY_DB.prepare("SELECT item_key,category,completed,updated_at FROM progress WHERE user_id=?").bind(user.id).all();
 return reply({items:rows.results||[]});
}
export async function onRequestPut({request,env}){
 if(!validOrigin(request))return fail("مصدر الطلب غير صالح.",403);
 const user=await currentUser({request,env});if(!user)return fail("سجّل الدخول أولاً.",401);
 let data;try{data=await bodyJson(request,2048)}catch(e){return fail(e.message)}
 const itemKey=cleanText(data.itemKey,120),category=cleanText(data.category,24),completed=data.completed===true?1:data.completed===false?0:null;
 if(!/^[a-zA-Z0-9:_-]{2,120}$/.test(itemKey)||!["trophy","story","collectible","activity","other"].includes(category)||completed===null)return fail("بيانات التقدم غير صالحة.");
 const now=new Date().toISOString();
 await env.COMMUNITY_DB.prepare("INSERT INTO progress(user_id,item_key,category,completed,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,item_key) DO UPDATE SET category=excluded.category,completed=excluded.completed,updated_at=excluded.updated_at")
 .bind(user.id,itemKey,category,completed,now).run();
 return reply({ok:true,updatedAt:now});
}
