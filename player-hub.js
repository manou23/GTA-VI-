(()=> {
'use strict';
const keys={progress:'leonida-progress-',garage:'leonida-garage-builds-v1',style:'leonida-style-looks-v1'};
const destinations={COMPLETION:['إكمال 100%','completion.html'],MISSIONS:['القصة والمهمات','missions.html'],TROPHIES:['التروفيات','trophies.html'],COLLECTIBLES:['المقتنيات','collectibles.html'],ACTIVITIES:['الأنشطة','activities.html'],MAP:['الخريطة','map.html'],WEAPONS:['الأسلحة','weapons.html']};
const safeRead=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key)||'');return value??fallback}catch{return fallback}};
const allProgress=[];
for(let i=0;i<localStorage.length;i++){
 const key=localStorage.key(i);
 if(!key||!key.startsWith(keys.progress)||key.endsWith('-meta'))continue;
 const page=key.slice(keys.progress.length),old=safeRead(key,[]),meta=safeRead(key+'-meta',{});
 const completed=new Set(Array.isArray(old)?old.filter(x=>typeof x==='string'):[]);
 if(meta&&typeof meta==='object'&&!Array.isArray(meta)){for(const [item,record] of Object.entries(meta)){if(record&&record.completed===true)completed.add(item);else if(record&&record.completed===false)completed.delete(item)}}
 const total=Object.keys(meta&&typeof meta==='object'&&!Array.isArray(meta)?meta:{}).length;
 const label=destinations[page]||[page.replace(/[-_]/g,' '),'completion.html'];
 allProgress.push({page,label:label[0],href:label[1],completed:completed.size,total});
}
allProgress.sort((a,b)=>a.label.localeCompare(b.label,'ar'));
const validItems=value=>Array.isArray(value)?value.filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&typeof x.name==='string'):[];
const builds=validItems(safeRead(keys.garage,[])),looks=validItems(safeRead(keys.style,[]));
const completed=allProgress.reduce((n,x)=>n+x.completed,0),known=allProgress.reduce((n,x)=>n+x.total,0),percent=known?Math.round(completed/known*100):0;
const put=(id,value)=>{const node=document.getElementById(id);if(node)node.textContent=String(value)};
put('hub-completed',completed);put('hub-lists',allProgress.length);put('hub-garage',builds.length);put('hub-style',looks.length);
put('hub-progress-detail',known?'من '+known+' علامة مسجلة':'لا توجد عناصر محددة بعد');put('hub-percent',percent+'%');
const bar=document.getElementById('hub-bar');if(bar)bar.style.width=percent+'%';
put('hub-progress-note',known?'أكملت '+completed+' من '+known+' علامة تقدم محلية. هذه نسبة من العناصر التي سجلتها فقط، وليست نسبة إكمال اللعبة.':completed?'لديك '+completed+' علامات محفوظة من سجل قديم؛ لا نعرض نسبة مئوية لأن إجمالي عناصر القائمة غير معروف.':'لا توجد بيانات تقدم محفوظة بعد. افتح أحد الأدلة وابدأ بتحديد ما أنجزته.');
put('garage-recent',builds.length?builds.length+' تصميم محفوظ':'لا توجد تصاميم محفوظة بعد');put('style-recent',looks.length?looks.length+' إطلالة محفوظة':'لا توجد إطلالات محفوظة بعد');
const ledger=document.getElementById('hub-ledger');
if(ledger){
 ledger.replaceChildren();
 if(!allProgress.length){const p=document.createElement('p');p.className='hub-empty';p.textContent='لا توجد سجلات تقدم محلية حتى الآن. ابدأ من دليل القصة أو التروفيات أو المقتنيات.';ledger.append(p)}
 for(const item of allProgress){
  const row=document.createElement('a');row.className='hub-ledger-row';row.href=item.href;
  const name=document.createElement('b');name.textContent=item.label;
  const detail=document.createElement('small');detail.textContent=item.completed+' مكتمل'+(item.total?' · '+item.total+' علامة':' · الإجمالي غير معروف');
  const meter=document.createElement('span');meter.className='hub-ledger-meter';
  const fill=document.createElement('i');fill.style.width=(item.total?Math.min(100,Math.round(item.completed/item.total*100)):0)+'%';meter.append(fill);
  const arrow=document.createElement('span');arrow.textContent='فتح القائمة ↗';row.append(name,detail,meter,arrow);ledger.append(row);
 }
}
put('storage-status','تخزين محلي · '+(allProgress.length+builds.length+looks.length)+' سجلات');
document.getElementById('hub-export')?.addEventListener('click',()=>{
 const data={format:'leonida-player-backup',version:1,exportedAt:new Date().toISOString(),notice:'Local browser data only. Not an in-game save file.',progress:{},garage:builds,style:looks};
 for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith(keys.progress)){data.progress[key]=safeRead(key,null)}}
 try{
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='leonida-player-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
  put('hub-feedback','تم تجهيز ملف النسخة الاحتياطية على جهازك.');
 }catch(error){put('hub-feedback','تعذر إنشاء النسخة الاحتياطية في هذا المتصفح.')}
});
(async()=>{try{const response=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});if(!response.ok)throw new Error('offline');const data=await response.json();if(data.user)put('storage-status','جلسة حساب نشطة · التقدم المعروض محلي')}catch(error){/* Keep the local-first dashboard available if account services are offline. */}})();
})();