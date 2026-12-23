import './styles.css';
import './forum.css';
import './vice-city-shell.js';
const $=s=>document.querySelector(s);
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const username=(new URLSearchParams(location.search).get('username')||'').trim();
async function load(){
 try{
  const response=await fetch('/api/forum/profile?username='+encodeURIComponent(username));
  const data=await response.json();
  if(!response.ok)throw new Error('not_found');
  const p=data.profile;
  $('#profile-name').textContent=p.displayName;
  $('#profile-username').textContent='@'+p.username;
  $('#profile-avatar').textContent=(p.displayName||'L').slice(0,1);
  $('#profile-bio').textContent=p.bio||'لم يضف العضو نبذة تعريفية بعد.';
  $('#profile-tags').innerHTML=`<span>${safe(p.platform||'المنصة غير محددة')}</span><span>${safe(p.role)}</span>${p.isDemo?'<span class="demo-member-label">حساب تجريبي</span>':''}`;
  $('#profile-stats').innerHTML=`<div><b>${p.topics}</b><small>موضوع</small></div><div><b>${p.replies}</b><small>رد</small></div><div><b>${safe(new Intl.DateTimeFormat('ar',{dateStyle:'medium'}).format(new Date(p.joinedAt)))}</b><small>تاريخ الانضمام</small></div>`;
  $('#profile-topics').innerHTML=(data.topics||[]).map(t=>`<article class="topic-card"><div class="topic-content"><div class="topic-meta"><span class="topic-category">${safe(t.category_name)}</span></div><h3><a class="topic-title-link" href="/forum-topic.html?id=${encodeURIComponent(t.id)}">${safe(t.title)}</a></h3><div class="topic-bottom"><span>${safe(new Intl.DateTimeFormat('ar',{dateStyle:'medium'}).format(new Date(t.created_at)))}</span><span>·</span><span>${t.replies} ردود</span></div></div></article>`).join('');
  if(!(data.topics||[]).length)$('#profile-topics').innerHTML='<div class="topic-state">لم ينشر هذا العضو مواضيع بعد.</div>';
  $('#profile-state').hidden=true;$('#profile-content').hidden=false;document.title=p.displayName+' | LEONIDA';
 }catch{$('#profile-state').textContent='تعذر العثور على الملف الشخصي.';}
}
load();
