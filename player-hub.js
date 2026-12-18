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

// Restore only LEONIDA-owned local data. Existing records are merged, never blindly cleared.
const importTrigger=document.getElementById('hub-import-trigger');
const importInput=document.getElementById('hub-import-file');
importTrigger?.addEventListener('click',()=>importInput?.click());
importInput?.addEventListener('change',async()=>{
 const file=importInput.files?.[0];
 importInput.value='';
 if(!file)return;
 if(file.size>2*1024*1024){put('hub-feedback','حجم الملف يتجاوز الحد الآمن (2 ميغابايت).');return}
 try{
  const backup=JSON.parse(await file.text());
  if(!backup||backup.format!=='leonida-player-backup'||backup.version!==1||!backup.progress||typeof backup.progress!=='object'||Array.isArray(backup.progress)){
   throw new Error('صيغة النسخة الاحتياطية غير معروفة.');
  }
  let restored=0;
  for(const [key,value] of Object.entries(backup.progress)){
   if(!key.startsWith(keys.progress)||key.length>160)continue;
   if(key.endsWith('-meta')){
    if(!value||typeof value!=='object'||Array.isArray(value))continue;
    const current=safeRead(key,{});
    const merged={...(current&&typeof current==='object'&&!Array.isArray(current)?current:{})};
    for(const [id,record] of Object.entries(value)){
     if(id.length>160||!record||typeof record!=='object'||typeof record.completed!=='boolean')continue;
     const old=merged[id];
     if(!old||String(record.updatedAt||'')>=String(old.updatedAt||''))merged[id]={completed:record.completed,updatedAt:String(record.updatedAt||'')};
    }
    localStorage.setItem(key,JSON.stringify(merged));restored++;
   }else if(Array.isArray(value)){
    const current=safeRead(key,[]);
    const merged=[...new Set([...(Array.isArray(current)?current:[]),...value.filter(x=>typeof x==='string'&&x.length<=160)])].slice(0,5000);
    localStorage.setItem(key,JSON.stringify(merged));restored++;
   }
  }
  for(const [name,storageKey] of [['garage',keys.garage],['style',keys.style]]){
   const incoming=Array.isArray(backup[name])?backup[name]:[];
   const current=validItems(safeRead(storageKey,[]));
   const byId=new Map(current.map(item=>[item.id,item]));
   for(const item of incoming){
    if(!item||typeof item!=='object'||typeof item.id!=='string'||typeof item.name!=='string')continue;
    const clean={};
    for(const [field,value] of Object.entries(item)){
     if(typeof value==='string')clean[field]=value.slice(0,1200);
     else if(typeof value==='number'||typeof value==='boolean')clean[field]=value;
    }
    if(clean.id&&clean.name)byId.set(clean.id,clean);
   }
   localStorage.setItem(storageKey,JSON.stringify([...byId.values()].slice(-50)));
  }
  put('hub-feedback','تم دمج النسخة الاحتياطية مع البيانات الحالية دون حذف السجلات الموجودة. أعد تحميل الصفحة لتحديث الملخص.');
 }catch(error){put('hub-feedback',error.message||'تعذر استعادة النسخة الاحتياطية.')}
});


const accountStatus=document.getElementById('hub-account-status');
const profileForm=document.getElementById('hub-profile-form');
const accountFeedback=document.getElementById('hub-account-feedback');
const accountMessage=(message)=>{if(accountFeedback)accountFeedback.textContent=message};
const accountApi=async(url,options={})=>{
 const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...options,headers:{'content-type':'application/json',...(options.headers||{})}});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'خدمة الحساب غير متاحة حالياً.');
 return data;
};
(async()=>{
 try{
  const data=await accountApi('/api/auth/me');
  if(!data.user){
   accountStatus.textContent='لا توجد جلسة حساب نشطة. خدمات إنشاء الحساب وتسجيل الدخول غير مفعّلة في الإنتاج حالياً.';
   return;
  }
  const user=data.user;
  accountStatus.replaceChildren();
  const summary=document.createElement('div');
  const title=document.createElement('b');title.textContent=user.displayName+' · @'+user.username;
  const note=document.createElement('p');note.textContent='حساب متصل. يمكنك تعديل بيانات الملف والتحكم في ظهور ملخص تقدمك.';
  summary.append(title,note);accountStatus.append(summary);
  profileForm.hidden=false;
  profileForm.elements.displayName.value=user.displayName||'';
  profileForm.elements.platform.value=user.platform||'';
  profileForm.elements.bio.value=user.bio||'';
  profileForm.elements.progressPublic.checked=Boolean(user.progressPublic);
 }catch(error){
  accountStatus.textContent='الحسابات السحابية غير متاحة حالياً. بيانات تقدمك المحلية لا تتأثر.';
 }
})();
profileForm?.addEventListener('submit',async event=>{
 event.preventDefault();
 const form=event.currentTarget,button=form.querySelector('[type="submit"]');button.disabled=true;accountMessage('جارٍ حفظ إعدادات الملف...');
 try{
  const result=await accountApi('/api/auth/me',{method:'PATCH',body:JSON.stringify({
   displayName:form.elements.displayName.value,
   platform:form.elements.platform.value,
   bio:form.elements.bio.value,
   progressPublic:form.elements.progressPublic.checked
  })});
  const user=result.user;
  accountStatus.textContent='تم تحديث ملف @'+user.username+'. إعداد الخصوصية: '+(user.progressPublic?'التقدم عام':'التقدم خاص')+'.';
  accountMessage('تم حفظ التغييرات بنجاح.');
 }catch(error){accountMessage(error.message)}
 finally{button.disabled=false}
});
document.getElementById('hub-logout')?.addEventListener('click',async event=>{
 const button=event.currentTarget;button.disabled=true;
 try{
  await accountApi('/api/auth/logout',{method:'POST',body:'{}'});
  profileForm.hidden=true;
  accountStatus.textContent='تم تسجيل الخروج. بقيت بيانات التقدم المحلية محفوظة على هذا الجهاز.';
 }catch(error){accountMessage(error.message)}
 finally{button.disabled=false}
});

(async()=>{try{const response=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});if(!response.ok)throw new Error('offline');const data=await response.json();if(data.user)put('storage-status','جلسة حساب نشطة · التقدم المعروض محلي')}catch(error){/* Keep the local-first dashboard available if account services are offline. */}})();
})();