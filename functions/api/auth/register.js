import { reply, fail, bodyJson, validOrigin, passwordHash, createSession, cookieHeader, authRateLimit, clientIp, cleanText, validUsername, safeUser } from "../../_lib.js";
export async function onRequestPost({ request, env }) {
  if (!validOrigin(request)) return fail("مصدر الطلب غير صالح.",403);
  let data; try { data=await bodyJson(request,4096); } catch(e){ return fail(e.message); }
  const username=cleanText(data.username,20);
  const displayName=cleanText(data.displayName || username,32);
  const password=typeof data.password==="string"?data.password:"";
  if(!validUsername(username)) return fail("اسم المستخدم يجب أن يتكون من 3 إلى 20 حرفاً إنجليزياً أو رقماً أو _.");
  if(password.length<10 || password.length>128) return fail("كلمة المرور يجب أن تكون بين 10 و128 حرفاً.");
  if(displayName.length<2) return fail("اسم العرض قصير جداً.");
  if(!await authRateLimit(env.COMMUNITY_DB,"register",clientIp(request),5,60)) return fail("محاولات التسجيل كثيرة من هذا الاتصال. حاول لاحقاً.",429);
  const exists=await env.COMMUNITY_DB.prepare("SELECT id FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
  if(exists) return fail("اسم المستخدم مستخدم بالفعل.",409);
  const {salt,hash}=await passwordHash(password);
  const id=crypto.randomUUID(), now=new Date().toISOString();
  try {
    await env.COMMUNITY_DB.prepare("INSERT INTO users(id,username,display_name,password_hash,password_salt,status,progress_public,created_at,updated_at) VALUES(?,?,?,?,?,'active',0,?,?)")
      .bind(id,username,displayName,hash,salt,now,now).run();
  } catch { return fail("تعذر إنشاء الحساب. جرّب اسماً آخر.",409); }
  const token=await createSession(env.COMMUNITY_DB,id);
  return reply({user:safeUser({id,username,display_name:displayName,created_at:now,progress_public:0})},201,{ "set-cookie":cookieHeader(token) });
}
