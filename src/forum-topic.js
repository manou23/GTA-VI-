import './styles.css';
import './forum.css';
import './vice-city-shell.js';
const $=s=>document.querySelector(s);
const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?'وقت غير محدد':new Intl.DateTimeFormat('ar',{dateStyle:'medium',timeStyle:'short'}).format(d)};
const id=new URLSearchParams(location.search).get('id');
async function load(){
 if(!id){$('#topic-loading').hidden=true;$('#topic-error').hidden=false;return;}
 try{
  const response=await fetch('/api/forum/topic?id='+encodeURIComponent(id),{headers:{accept:'application/json'}});
  if(!response.ok)throw new Error('not_found');
  const data=await response.json(),t=data.topic;
  $('#topic-category-link').textContent=t.category_name;
  $('#topic-category-link').href='/forum-category.html?slug='+encodeURIComponent(t.category);
  $('#detail-category').textContent=t.category_name+(t.is_pinned?' · موضوع مثبت':'');
  $('#detail-title').textContent=t.title;
  $('#detail-meta').textContent='بواسطة '+t.author_name+(t.authorIsDemo?' · حساب تجريبي':'')+' · '+time(t.created_at)+' · '+t.views+' مشاهدة · '+t.replies+' رد';
  const posts=[{id:'opening',body:t.body,author_name:t.author_name,author_username:t.author_username,created_at:t.created_at,authorIsDemo:t.authorIsDemo},...(data.replies||[])];
  $('#post-list').innerHTML=posts.map((p,i)=>`<article class="forum-post"><aside class="post-author"><div class="post-avatar">${safe((p.author_name||'ع').slice(0,1))}</div><a class="post-author-name" href="/profile.html?username=${encodeURIComponent(p.author_username||'')}">${safe(p.author_name)}</a><small>${safe(p.author_username||'عضو')}</small>${p.authorIsDemo?'<em>حساب تجريبي</em>':''}<span>${i===0?'صاحب الموضوع':'عضو'}</span></aside><div class="post-content"><div class="post-head"><b>${i===0?'المشاركة الأصلية':'رد رقم '+i}</b><time>${safe(time(p.created_at))}</time></div><div class="post-body">${safe(p.body).replace(/\n/g,'<br>')}</div><div class="post-foot">LEONIDA COMMUNITY · ${String(i+1).padStart(2,'0')} ${i>0?`<button type="button" data-quote="${safe(p.id)}">اقتباس</button><button type="button" data-report-type="reply" data-report-id="${safe(p.id)}">إبلاغ</button>`:''}</div></div></article>`).join('');
  $('#topic-loading').hidden=true;$('#topic-detail').hidden=false;
  try { const session = await fetch('/api/auth/me',{credentials:'same-origin'}).then(r=>r.json()); $('#reply-form').hidden = !session.authenticated; $('#reply-auth-note').hidden = Boolean(session.authenticated); } catch { $('#reply-form').hidden=true; $('#reply-auth-note').hidden=false; }
  document.querySelectorAll('[data-quote]').forEach(button=>button.addEventListener('click',()=>{ if($('#reply-form').hidden){location.href='/account.html';return;} $('#reply-form').hidden=false; $('#reply-auth-note').hidden=true; $('#reply-form [name=quotedReplyId]').value=button.dataset.quote; $('#quote-preview').hidden=false; $('#quote-preview').textContent='رد مقتبس: '+button.dataset.quote; $('#reply-form textarea').focus(); }));
 }catch{$('#topic-loading').hidden=true;$('#topic-error').hidden=false;}
}

$('#reply-form')?.addEventListener('submit', async (event) => {
 event.preventDefault();
 const form=event.currentTarget,button=form.querySelector('[type=submit]'),status=$('#reply-form-status');
 const body=String(new FormData(form).get('body')||'').trim();
 if(!body)return;
 button.disabled=true;status.textContent='جارٍ نشر الرد...';
 try{
  const response=await fetch('/api/forum/replies',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({topicId:id,body,quotedReplyId:form.elements.quotedReplyId.value||null})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.message||(data.error==='authentication_required'?'سجّل الدخول أولاً.':'تعذر نشر الرد.'));
  form.reset();$('#quote-preview').hidden=true;status.textContent='تم نشر ردك.';await load();
 }catch(error){status.textContent=error.message||'تعذر نشر الرد.';}
 finally{button.disabled=false;}
});


const reportDialog=$('#report-dialog');
function openReport(type,targetId){$('#report-form [name=targetType]').value=type;$('#report-form [name=targetId]').value=targetId;$('#report-status').textContent='';reportDialog.showModal();}
$('#report-topic').addEventListener('click',()=>openReport('topic',id));
document.addEventListener('click',(event)=>{const button=event.target.closest('[data-report-type=reply]');if(button)openReport('reply',button.dataset.reportId);});
$('#report-close').addEventListener('click',()=>reportDialog.close());
$('#report-cancel').addEventListener('click',()=>reportDialog.close());
$('#report-form').addEventListener('submit',async(event)=>{
 event.preventDefault();
 const session=await fetch('/api/auth/me',{credentials:'same-origin'}).then(r=>r.json()).catch(()=>({authenticated:false}));
 if(!session.authenticated){location.href='/account.html';return;}
 const form=event.currentTarget,button=event.submitter,values=Object.fromEntries(new FormData(form));
 button.disabled=true;$('#report-status').textContent='جارٍ إرسال البلاغ...';
 try{
  const response=await fetch('/api/forum/report',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({targetType:values.targetType,targetId:values.targetId,reason:values.reason})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.message||'تعذر إرسال البلاغ.');
  form.reset();reportDialog.close();alert('تم إرسال البلاغ إلى فريق الإشراف.');
 }catch(error){$('#report-status').textContent=error.message||'تعذر إرسال البلاغ.';}
 finally{button.disabled=false;}
});

load();