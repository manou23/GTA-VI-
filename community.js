(()=>{
'use strict';
const $=s=>document.querySelector(s);
const authPanel=$('#auth-panel'),profilePanel=$('#profile-panel'),authStatus=$('#auth-status');
let currentUser=null,currentKind='all';
async function api(url,options={}){const res=await fetch(url,{credentials:'same-origin',cache:'no-store',...options,headers:{'content-type':'application/json',...(options.headers||{})}});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'حدث خطأ غير متوقع.');return data;}
function status(node,message){if(node)node.textContent=message||''}
function showTab(tab){
 document.querySelectorAll('[data-auth-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.authTab===tab)));
 $('#login-form').hidden=tab!=='login';$('#register-form').hidden=tab!=='register';status(authStatus,'');
}
document.querySelectorAll('[data-auth-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.authTab)));
function formData(form){return Object.fromEntries(new FormData(form).entries())}
function setProfile(user){
 currentUser=user;authPanel.hidden=Boolean(user);profilePanel.hidden=!user;
 if(!user){status(authStatus,'');return}
 $('#profile-name').textContent=user.displayName;$('#profile-handle').textContent='@'+user.username;$('#profile-avatar').textContent=(user.displayName||user.username).slice(0,1).toUpperCase();
 const f=$('#profile-form');f.elements.displayName.value=user.displayName;f.elements.platform.value=user.platform||'';f.elements.bio.value=user.bio||'';f.elements.progressPublic.checked=user.progressPublic;
 document.dispatchEvent(new CustomEvent('leonida:auth-changed'));
 loadProgress();
}
async function loadMe(){try{const d=await api('/api/auth/me');setProfile(d.user)}catch{setProfile(null)}}
async function loadProgress(){
 try{const d=await api('/api/progress'),items=d.items||[];$('#trophy-progress').textContent=items.filter(x=>x.category==='trophy'&&x.completed).length;$('#story-progress').textContent=items.filter(x=>x.category==='story'&&x.completed).length+'/5';$('#saved-progress').textContent=items.filter(x=>x.completed).length}catch{}
}
$('#login-form').addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;const button=form.querySelector('button');button.disabled=true;status(authStatus,'جارٍ تسجيل الدخول...');
 try{const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify(formData(form))});setProfile(d.user);form.reset();status($('#profile-status'),'تم تسجيل الدخول. تتم مزامنة تقدمك.');await loadFeed()}
 catch(err){status(authStatus,err.message)}finally{button.disabled=false}
});
$('#register-form').addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;const button=form.querySelector('button');button.disabled=true;status(authStatus,'جارٍ إنشاء الحساب...');
 try{const d=await api('/api/auth/register',{method:'POST',body:JSON.stringify(formData(form))});setProfile(d.user);form.reset();status($('#profile-status'),'تم إنشاء حسابك. مرحباً بك في مجتمع Leonida.');await loadFeed()}
 catch(err){status(authStatus,err.message)}finally{button.disabled=false}
});
$('#profile-form').addEventListener('submit',async e=>{
 e.preventDefault();try{const f=e.currentTarget,d=await api('/api/auth/me',{method:'PATCH',body:JSON.stringify({displayName:f.elements.displayName.value,platform:f.elements.platform.value,bio:f.elements.bio.value,progressPublic:f.elements.progressPublic.checked})});setProfile(d.user);status($('#profile-status'),'تم حفظ الملف الشخصي.')}catch(err){status($('#profile-status'),err.message)}
});
$('#logout-button').addEventListener('click',async()=>{try{await api('/api/auth/logout',{method:'POST',body:'{}'})}catch{}setProfile(null);status(authStatus,'تم تسجيل الخروج.');document.dispatchEvent(new CustomEvent('leonida:auth-changed'))});
$('#post-form').addEventListener('submit',async e=>{
 e.preventDefault();const f=e.currentTarget,button=f.querySelector('button');button.disabled=true;status($('#post-status'),'جارٍ نشر المشاركة...');
 try{await api('/api/posts',{method:'POST',body:JSON.stringify(formData(f))});f.reset();status($('#post-status'),'نُشرت مشاركتك.');await loadFeed()}
 catch(err){status($('#post-status'),err.message)}finally{button.disabled=false}
});
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{currentKind=b.dataset.kind;document.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));loadFeed()}));
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
async function loadFeed(){
 const host=$('#feed');host.replaceChildren(el('div','community-panel','جارٍ تحميل المشاركات...'));
 try{
  const d=await api('/api/posts?kind='+encodeURIComponent(currentKind));host.replaceChildren();
  if(!d.posts.length){host.append(el('div','community-panel','لا توجد مشاركات في هذا القسم بعد. كن أول من يشارك.'));return}
  for(const post of d.posts){
   const card=el('article','feed-post');const meta=el('div','feed-meta');
   const author=el('a','',post.display_name+' · @'+post.username+(post.platform?' · '+post.platform:''));author.href='player.html?u='+encodeURIComponent(post.username);author.style.color='var(--cyan)';meta.append(author,el('time','',new Date(post.created_at).toLocaleString('ar')));
   card.append(meta,el('div','kicker',post.kind==='outfit'?'OUTFIT / CUSTOMIZATION':post.kind==='discovery'?'DISCOVERY / SECRET':'EXPLORATION / LOCATION'),el('h3','',post.title),el('p','',post.body));
   if(post.image_url){const img=el('img');img.src=post.image_url;img.alt='صورة مشاركة '+post.title;img.loading='lazy';img.referrerPolicy='no-referrer';card.append(img)}
   const actions=el('div','feed-actions');
   const like=el('button','',(post.liked?'♥':'♡')+' '+post.likes+' إعجاب');like.type='button';like.addEventListener('click',async()=>{try{await api('/api/posts/'+post.id+'/like',{method:'POST',body:'{}'});loadFeed()}catch(err){alert(err.message)}});actions.append(like);
   const comments=el('button','','التعليقات ('+post.comments+')');comments.type='button';comments.addEventListener('click',()=>toggleComments(card,post.id));actions.append(comments);
   const report=el('button','','إبلاغ');report.type='button';report.addEventListener('click',async()=>{if(!confirm('إرسال بلاغ عن هذا المنشور؟'))return;try{await api('/api/posts/'+post.id+'/report',{method:'POST',body:JSON.stringify({reason:'other'})});report.textContent='تم الإبلاغ'}catch(err){alert(err.message)}});actions.append(report);
   card.append(actions);host.append(card);
  }
 }catch(err){host.replaceChildren(el('div','community-panel','تعذر تحميل المجتمع: '+err.message))}
}
async function toggleComments(card,id){
 let area=card.querySelector('.feed-comments');if(area){area.remove();return}
 area=el('div','feed-comments','جارٍ تحميل التعليقات...');card.append(area);
 try{
  const d=await api('/api/posts/'+id+'/comments');area.replaceChildren();
  (d.comments||[]).forEach(c=>{const row=el('div','feed-comment');row.append(el('small','',c.display_name+' · @'+c.username),document.createTextNode(c.body));area.append(row)});
  const form=el('form','community-form');const label=el('label','','أضف تعليقاً');const input=el('textarea');input.name='body';input.maxLength=500;input.required=true;input.rows=2;label.append(input);const submit=el('button','action-btn','إرسال التعليق');submit.type='submit';form.append(label,submit);
  form.addEventListener('submit',async e=>{e.preventDefault();try{await api('/api/posts/'+id+'/comments',{method:'POST',body:JSON.stringify({body:input.value})});area.remove();toggleComments(card,id)}catch(err){alert(err.message)}});area.append(form);
 }catch(err){area.textContent=err.message}
}
async function communityBackendReady(){
 try{
  const response=await fetch('/api/health',{cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  return response.ok&&data.ok===true;
 }catch{return false}
}
function showCommunityUnavailable(){
 const notice='خدمات المجتمع السحابية غير مفعّلة في نسخة الإنتاج حالياً. نُبقي الحسابات والمنشورات متوقفة إلى أن تُجهّز قاعدة بيانات إنتاج مستقلة؛ يمكنك متابعة تقدمك محلياً من صفحات الدليل.';
 authPanel.querySelectorAll('form,.community-tabs').forEach(node=>node.hidden=true);
 const guidance=authPanel.querySelector('.community-guidelines');
 if(guidance)guidance.textContent=notice;
 const compose=$('#compose-panel');
 if(compose)compose.hidden=true;
 const feed=$('#feed');
 if(feed)feed.replaceChildren(el('div','community-panel',notice));
 document.querySelectorAll('[data-kind]').forEach(button=>button.disabled=true);
}
communityBackendReady().then(ready=>{
 if(ready){
  const tabs=authPanel.querySelector('.community-tabs');if(tabs)tabs.hidden=false;
  showTab('login');
  const compose=$('#compose-panel');if(compose)compose.hidden=false;
  loadMe();loadFeed();
 }
 else showCommunityUnavailable();
});
})();