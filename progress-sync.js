(()=>{
'use strict';
const boxes=[...document.querySelectorAll('[data-progress-key]')];
const page=document.body.dataset.page||location.pathname.split('/').pop();
const storageKey='leonida-progress-'+page;
const categoryFor=key=>key.startsWith('trophy-')?'trophy':key.startsWith('story-')?'story':key.startsWith('collectible-')?'collectible':key.startsWith('activity-')?'activity':'other';
async function api(url,options={}){const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...options,headers:{'content-type':'application/json',...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'تعذر الاتصال بالخادم.');return data;}
function localState(){try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return []}}
function saveLocal(){try{localStorage.setItem(storageKey,JSON.stringify(boxes.filter(x=>x.checked).map(x=>x.dataset.progressKey)))}catch{}}
async function sync(){
 if(!boxes.length)return;
 try{
  const me=await api('/api/auth/me');
  if(!me.user)return;
  const result=await api('/api/progress');
  const remote=new Map((result.items||[]).map(x=>[x.item_key,x]));
  const local=new Set(localState());
  for(const box of boxes){
   const key=box.dataset.progressKey;
   if(remote.has(key))box.checked=Boolean(remote.get(key).completed);
   else if(local.has(key)){
    await api('/api/progress',{method:'PUT',body:JSON.stringify({itemKey:key,category:categoryFor(key),completed:true})});
    box.checked=true;
   }
  }
  saveLocal();
  const done=boxes.filter(x=>x.checked).length;const count=document.querySelector('[data-count]');const bar=document.querySelector('[data-bar]');if(count)count.textContent=done+' / '+boxes.length;if(bar)bar.style.width=(boxes.length?done/boxes.length*100:0)+'%';
  document.dispatchEvent(new CustomEvent('leonida:progress-synced'));
 }catch(error){/* local-only mode remains available */}
}
for(const box of boxes)box.addEventListener('change',async()=>{
 saveLocal();
 try{
  await api('/api/progress',{method:'PUT',body:JSON.stringify({itemKey:box.dataset.progressKey,category:categoryFor(box.dataset.progressKey),completed:box.checked})});
 }catch(error){/* account sign-in is optional; local progress is retained */}
});
document.addEventListener('leonida:auth-changed',sync);
sync();
})();