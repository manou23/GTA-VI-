import { reply, fail, bodyJson, validOrigin, passwordHash, createSession, cookieHeader, authRateLimit, clientIp, cleanText, sha256, safeUser } from "../../_lib.js";
export async function onRequestPost({ request, env }) {
  if(!validOrigin(request)) return fail("مصدر الطلب غير صالح.",403);
  let data; try{data=await bodyJson(request,4096)}catch(e){return fail(e.message)}
  const username=cleanText(data.username,20), password=typeof data.password==="string"?data.password:"";
  if(!username || !password) return fail("أدخل اسم المستخدم وكلمة المرور.");
  const key=clientIp(request)+":"+username.toLowerCase();
  if(!await authRateLimit(env.COMMUNITY_DB,"login",key,12,15)) return fail("تم تجاوز عدد محاولات الدخول. انتظر 15 دقيقة.",429);
  const user=await env.COMMUNITY_DB.prepare("SELECT * FROM users WHERE username=? COLLATE NOCASE AND status='active'").bind(username).first();
  if(!user) return fail("بيانات الدخول غير صحيحة.",401);
  const result=await passwordHash(password,user.password_salt);
  if(result.hash!==user.password_hash) return fail("بيانات الدخول غير صحيحة.",401);
  const token=await createSession(env.COMMUNITY_DB,user.id);
  return reply({user:safeUser(user) },200,{ "set-cookie":cookieHeader(token) });
}
