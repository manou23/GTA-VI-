import './styles.css';
import './forum.css';
import './vice-city-shell.js';
const $=s=>document.querySelector(s);
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const actions={topic:[['hide','إخفاء'],['lock','قفل'],['pin','تثبيت'],['restore','استعادة'],['remove','حذف من العرض']],reply:[['hide','إخفاء الرد'],['restore','استعادة'],['remove','إزالة']]};
async function load(){
 try{
  const response=await fetch('/api/admin/reports',{credentials:'same-origin'});
  const data=await response.json();
  if(response.status===401){$('#admin-state').innerHTML='يلزم تسجيل الدخول. <a href="/account.html">تسجيل الدخول</a>';return;}
  if(response.status===403){$('#admin-state').textContent='هذه الصفحة مخصصة للمشرفين والإدارة فقط.';return;}
  if(!response.ok)throw new Error();
  const rows=data.reports||[];
  $('#admin-state').hidden=rows.length>0;
  $('#admin-state').textContent='لا توجد بلاغات مفتوحة حالياً.';
  $('#admin-reports').hidden=false;
  $('#admin-reports').innerHTML=rows.map(r=>`<article class="admin-report" data-report="${safe(r.id)}"><div class="admin-report-meta"><span>${safe(r.target_type==='topic'?'موضوع':'رد')}</span><small>${safe(r.reporter_name)} · ${safe(new Intl.DateTimeFormat('ar',{dateStyle:'medium',timeStyle:'short'}).format(new Date(r.created_at)))}</small></div><h2>${safe(r.topic_title||'محتوى محذوف أو غير متاح')}</h2><p class="admin-reason"><b>سبب البلاغ:</b> ${safe(r.reason)}</p><p class="admin-excerpt">${safe(String(r.target_body||'').slice(0,400))}</p><div class="admin-actions">${(actions[r.target_type]||[]).map(([action,label])=>`<button type="button" data-action="${action}" data-type="${safe(r.target_type)}" data-target="${safe(r.target_id)}" data-report-id="${safe(r.id)}">${label}</button>`).join('')}<button type="button" class="dismiss-report" data-action="warn" data-type="${safe(r.target_type)}" data-target="${safe(r.target_id)}" data-report-id="${safe(r.id)}">إغلاق البلاغ دون إجراء</button></div></article>`).join('');
  $('#admin-reports').querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>moderate(button)));
 }catch{$('#admin-state').textContent='تعذر تحميل لوحة الإشراف.';}
}
async function moderate(button){
 const action=button.dataset.action;
 const reason=action==='warn'?'تمت مراجعة البلاغ دون اتخاذ إجراء.':'إجراء إشرافي بناءً على البلاغ.';
 button.disabled=true;
 try{
  const response=await fetch('/api/admin/action',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({reportId:button.dataset.reportId,targetType:button.dataset.type,targetId:button.dataset.target,action,reason})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error==='forbidden'?'ليست لديك صلاحية تنفيذ هذا الإجراء.':'تعذر تنفيذ الإجراء.');
  await load();
 }catch(error){alert(error.message||'تعذر تنفيذ الإجراء.');button.disabled=false;}
}
load();
