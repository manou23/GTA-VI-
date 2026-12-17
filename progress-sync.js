(()=>{
'use strict';
const boxes=[...document.querySelectorAll('[data-progress-key]')];
if(!boxes.length)return;
const page=document.body.dataset.page||location.pathname.split('/').pop();
const storageKey='leonida-progress-'+page;
const metaKey=storageKey+'-meta';
const categoryFor=key=>key.startsWith('trophy-')?'trophy':key.startsWith('story-')?'story':key.startsWith('collectible-')?'collectible':key.startsWith('activity-')?'activity':'other';
async function api(url,options={}){const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...options,headers:{'content-type':'application/json',...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'تعذر الاتصال بالخادم.');return data;}
function localState(){try{const value=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(value)?value.filter(x=>typeof x==='string'):[]}catch{return []}}
function readMeta(){try{const value=JSON.parse(localStorage.getItem(metaKey)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
function writeMeta(value){try{localStorage.setItem(metaKey,JSON.stringify(value))}catch{}}
function saveCheckedList(){try{localStorage.setItem(storageKey,JSON.stringify(boxes.filter(x=>x.checked).map(x=>x.dataset.progressKey)))}catch{}}
function renderProgress(){const done=boxes.filter(x=>x.checked).length;const count=document.querySelector('[data-count]');const bar=document.querySelector('[data-bar]');if(count)count.textContent=done+' / '+boxes.length;if(bar)bar.style.width=(boxes.length?done/boxes.length*100:0)+'%'}
async function sync(resolveProgress){
 try{
  const me=await api('/api/auth/me');
  if(!me.user)return;
  const result=await api('/api/progress');
  const remote=new Map((result.items||[]).map(x=>[x.item_key,x]));
  const legacy=new Set(localState());
  const meta=readMeta();
  for(const box of boxes){
   const key=box.dataset.progressKey;
   const localRecord=meta[key]|| (legacy.has(key)?{completed:true,updatedAt:'1970-01-01T00:00:00.000Z'}:null);
   const resolved=resolveProgress(localRecord,remote.get(key)||null);
   if(!resolved)continue;
   if(resolved.source==='local'){
    box.checked=resolved.completed;
    const saved=await api('/api/progress',{method:'PUT',body:JSON.stringify({itemKey:key,category:categoryFor(key),completed:resolved.completed})});
    meta[key]={completed:resolved.completed,updatedAt:saved.updatedAt||new Date().toISOString()};
   }else{
    box.checked=resolved.completed;
    meta[key]={completed:resolved.completed,updatedAt:resolved.updatedAt||new Date(0).toISOString()};
   }
  }
  writeMeta(meta);
  saveCheckedList();
  renderProgress();
  document.dispatchEvent(new CustomEvent('leonida:progress-synced'));
 }catch(error){/* Local progress remains available when the account service is offline. */}
}
for(const box of boxes)box.addEventListener('change',async()=>{
 const key=box.dataset.progressKey;
 const changedAt=new Date().toISOString();
 const meta=readMeta();
 meta[key]={completed:box.checked,updatedAt:changedAt};
 writeMeta(meta);
 saveCheckedList();
 renderProgress();
 try{
  const saved=await api('/api/progress',{method:'PUT',body:JSON.stringify({itemKey:key,category:categoryFor(key),completed:box.checked})});
  const latest=readMeta();
  if(latest[key]?.updatedAt===changedAt){latest[key].updatedAt=saved.updatedAt||changedAt;writeMeta(latest)}
 }catch(error){/* The timestamped local change will sync after the next sign-in or reconnect. */}
});
document.addEventListener('leonida:auth-changed',()=>import('./scripts/progress-merge.mjs').then(module=>sync(module.resolveProgress)));
import('./scripts/progress-merge.mjs').then(module=>sync(module.resolveProgress)).catch(()=>{/* Keep local-only progress if the merge helper cannot load. */});
})();