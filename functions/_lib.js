const SESSION_COOKIE = "lc_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const encoder = new TextEncoder();

export function reply(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
export function fail(message, status = 400) { return reply({ error: message }, status); }
export function validOrigin(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}
export async function bodyJson(request, max = 12000) {
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) throw new Error("نوع الطلب غير مدعوم.");
  const lengthHeader = request.headers.get("content-length");
  if (lengthHeader !== null) {
    const declaredLength = Number(lengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength >= 0 && declaredLength > max) {
      throw new Error("حجم الطلب أكبر من المسموح.");
    }
  }
  const reader = request.body?.getReader();
  const chunks = [];
  let total = 0;
  if (reader) {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > max) {
          await reader.cancel("Request body limit exceeded.");
          throw new Error("حجم الطلب أكبر من المسموح.");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let raw;
  try { raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { throw new Error("ترميز الطلب غير صالح."); }
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error("صيغة JSON غير صحيحة."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("صيغة البيانات غير صحيحة.");
  return value;
}
const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
export async function sha256(value) { return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value))); }
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export function randomToken() { const bytes = new Uint8Array(32); crypto.getRandomValues(bytes); return b64(bytes); }
export async function passwordHash(password, saltHex) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/.{2}/g).map(x => parseInt(x,16))) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name:"PBKDF2", hash:"SHA-256", salt, iterations:150000 }, key, 256);
  return { salt: hex(salt), hash: hex(bits) };
}
export function cookieHeader(token, maxAge = SESSION_SECONDS) {
  return SESSION_COOKIE + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}
export function clearCookie() { return SESSION_COOKIE + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"; }
function cookieValue(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0,i).trim() === name) return part.slice(i+1).trim();
  }
  return "";
}
export async function currentUser(context) {
  const token = cookieValue(context.request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await context.env.COMMUNITY_DB.prepare(
    "SELECT u.id,u.username,u.display_name,u.platform,u.bio,u.progress_public,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.status='active' LIMIT 1"
  ).bind(tokenHash, new Date().toISOString()).first();
  return row || null;
}
export async function requireUser(context) {
  const user = await currentUser(context);
  return user || null;
}
export async function createSession(db, userId) {
  const now = new Date().toISOString();
  await db.prepare("DELETE FROM sessions WHERE user_id=? AND expires_at<=?").bind(userId, now).run();
  const token = randomToken();
  const expires = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  await db.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at,created_at) VALUES(?,?,?,?,?)")
    .bind(crypto.randomUUID(), userId, await sha256(token), expires, now).run();
  return token;
}
export function safeUser(user) {
  return { id:user.id, username:user.username, displayName:user.display_name, platform:user.platform || "", bio:user.bio || "", progressPublic:Boolean(user.progress_public), createdAt:user.created_at };
}
export async function authRateLimit(db, scope, key, max, windowMinutes) {
  const keyHash = await sha256(key);
  const since = new Date(Date.now() - windowMinutes * 60000).toISOString();
  await db.prepare("DELETE FROM auth_events WHERE scope=? AND key_hash=? AND created_at<=?").bind(scope,keyHash,since).run();
  const row = await db.prepare("SELECT COUNT(*) AS n FROM auth_events WHERE scope=? AND key_hash=? AND created_at>?").bind(scope,keyHash,since).first();
  if ((row?.n || 0) >= max) return false;
  await db.prepare("INSERT INTO auth_events(id,scope,key_hash,created_at) VALUES(?,?,?,?)")
    .bind(crypto.randomUUID(),scope,keyHash,new Date().toISOString()).run();
  return true;
}
export function clientIp(request) { return request.headers.get("CF-Connecting-IP") || "unknown"; }
export function cleanText(value, max) { return typeof value === "string" ? value.normalize("NFC").trim().slice(0,max) : ""; }
export function validImageUrl(value) {
  if (!value) return true;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password && /\.(jpg|jpeg|png|webp)$/i.test(u.pathname) && value.length <= 2048;
  } catch { return false; }
}
export function validUsername(value) { return /^[A-Za-z0-9_]{3,20}$/.test(value); }
