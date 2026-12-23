import './styles.css';
import './forum.css';
import './vice-city-shell.js';
const $=s=>document.querySelector(s);
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={reply:'رد جديد على موضوعك',like:'إعجاب بمشاركتك',mention:'تمت الإشارة إليك',message:'رسالة خاصة جديدة',moderation:'إشعار من الإشراف'};
async function load(){
 try{
  const response=await fetch('/api/forum/notifications',{credentials:'same-origin'});
  const data=await response.json();
  if(response.status===401){$('#notifications-state').innerHTML='سجّل الدخول لعرض إشعاراتك. <a href="/account.html">تسجيل الدخول</a>';return;}
  if(!response.ok)throw new Error('unavailable');
  const rows=data.notifications||[];
  $('#notifications-state').hidden=rows.length>0;
  $('#notifications-state').textContent='لا توجد إشعارات حتى الآن.';
  $('#mark-read').hidden=!data.unread;
  $('#notifications-list').innerHTML=rows.map(n=>`<article class="notification-item ${n.is_read?'is-read':'is-unread'}"><div class="notification-mark">${n.kind==='like'?'♡':n.kind==='reply'?'↩':'•'}</div><div><b>${safe(labels[n.kind]||'تحديث في المنتدى')}</b><p>${safe(n.actor_name)}  ${n.kind==='reply'?'رد على موضوعك':n.kind==='like'?'أعجب بمشاركتك':n.kind==='message'?'أرسل لك رسالة خاصة':'أرسل إليك تحديثاً'}: <a href="${n.kind==='message'?'/messages.html':'/forum-topic.html?id='+encodeURIComponent(n.topic_id||'')}">${safe(n.kind==='message'?'فتح الرسائل':n.topic_title||'عرض النقاش')}</a></p><small>${safe(new Intl.DateTimeFormat('ar',{dateStyle:'medium',timeStyle:'short'}).format(new Date(n.created_at)))}</small></div></article>`).join('');
 }catch{$('#notifications-state').textContent='تعذر تحميل الإشعارات حالياً.';}
}
$('#mark-read').addEventListener('click',async()=>{
 const button=$('#mark-read');button.disabled=true;
 try{const response=await fetch('/api/forum/notifications',{method:'POST',credentials:'same-origin',headers:{accept:'application/json'}});if(!response.ok)throw new Error();await load();}
 catch{$('#notifications-state').hidden=false;$('#notifications-state').textContent='تعذر تحديث الإشعارات.';}
 finally{button.disabled=false;}
});
load();
