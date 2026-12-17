(()=>{
'use strict';
const host=document.querySelector('#player-profile'),posts=document.querySelector('#player-posts');
const esc=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
(async()=>{
 const username=new URLSearchParams(location.search).get('u')||'';
 try{
  const r=await fetch('/api/users/'+encodeURIComponent(username),{cache:'no-store'}),d=await r.json();
  if(!r.ok)throw new Error(d.error||'لم يتم العثور على اللاعب.');
  const card=esc('div','community-user');card.append(esc('div','community-avatar',d.user.displayName.slice(0,1).toUpperCase()));
  const info=esc('div');info.append(esc('h2','',d.user.displayName),esc('small','', '@'+d.user.username+(d.user.platform?' · '+d.user.platform:'')));card.append(info);
  host.replaceChildren(card,esc('p','',d.user.bio||'لم يضف اللاعب نبذة بعد.'));
  const stats=esc('div','stat-row');
  if(d.progress.public){stats.append(esc('div','stat',undefined));stats.lastChild.append(esc('b','',String(d.progress.trophies)),esc('span','','تروفي مكتمل'),esc('b','',d.progress.chapters+'/5'),esc('span','','فصول القصة'),esc('b','',String(d.progress.total)),esc('span','','سجلات تقدم'))}
  else stats.append(esc('p','','اختار اللاعب إبقاء تقدمه خاصاً.'));
  host.append(stats);
  posts.replaceChildren();
  if(!d.posts.length)posts.append(esc('div','community-panel','لا توجد مشاركات منشورة بعد.'));
  for(const p of d.posts){
   const article=esc('article','feed-post');article.append(esc('div','kicker',p.kind.toUpperCase()),esc('h3','',p.title),esc('p','',p.body));
   if(p.image_url){const img=esc('img');img.src=p.image_url;img.alt=p.title;img.loading='lazy';img.referrerPolicy='no-referrer';article.append(img)}
   article.append(esc('small','',p.likes+' إعجاب · '+new Date(p.created_at).toLocaleDateString('ar')));posts.append(article);
  }
 }catch(e){host.textContent=e.message;posts.replaceChildren()}
})();
})();