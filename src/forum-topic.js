import './styles.css';
import './forum.css';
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
  $('#topic-category-link').href='/#feed';
  $('#detail-category').textContent=t.category_name+(t.is_pinned?' · موضوع مثبت':'');
  $('#detail-title').textContent=t.title;
  $('#detail-meta').textContent='بواسطة '+t.author_name+(t.authorIsDemo?' · حساب تجريبي':'')+' · '+time(t.created_at)+' · '+t.views+' مشاهدة · '+t.replies+' رد';
  const posts=[{id:'opening',body:t.body,author_name:t.author_name,author_username:t.author_username,created_at:t.created_at,authorIsDemo:t.authorIsDemo},...(data.replies||[])];
  $('#post-list').innerHTML=posts.map((p,i)=>`<article class="forum-post"><aside class="post-author"><div class="post-avatar">${safe((p.author_name||'ع').slice(0,1))}</div><b>${safe(p.author_name)}</b><small>${safe(p.author_username||'عضو')}</small>${p.authorIsDemo?'<em>حساب تجريبي</em>':''}<span>${i===0?'صاحب الموضوع':'عضو'}</span></aside><div class="post-content"><div class="post-head"><b>${i===0?'المشاركة الأصلية':'رد رقم '+i}</b><time>${safe(time(p.created_at))}</time></div><div class="post-body">${safe(p.body).replace(/\n/g,'<br>')}</div><div class="post-foot">LEONIDA COMMUNITY · ${String(i+1).padStart(2,'0')}</div></div></article>`).join('');
  $('#topic-loading').hidden=true;$('#topic-detail').hidden=false;
 }catch{$('#topic-loading').hidden=true;$('#topic-error').hidden=false;}
}
load();