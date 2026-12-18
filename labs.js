(()=> {
'use strict';
const page=document.body.dataset.page;
const config=page==='GARAGE'
 ? {key:'leonida-garage-builds-v1',title:'ورشة بناء المركبات',intro:'أنشئ نسخة تخيلية من التعديلات التي تريد تجربتها، واحتفظ بها في هذا المتصفح.',fields:[['vehicle','المركبة الأساسية','select'],['paint','اللون والطلاء','text'],['wheels','العجلات والإطارات','text'],['performance','التعديلات الميكانيكية','text'],['details','تفاصيل إضافية','textarea']]}
 : page==='STYLE LAB'
 ? {key:'leonida-style-looks-v1',title:'استوديو الإطلالات',intro:'نسّق إطلالة لجيسون أو لوسيا واحفظ القطع التي تريد تجربتها. هذه تركيبات شخصية وليست تأكيداً لتوفر القطع داخل اللعبة.',fields:[['character','الشخصية','select'],['top','القطعة العلوية','text'],['bottom','السروال أو القطعة السفلية','text'],['shoes','الحذاء','text'],['accessories','الإكسسوارات','text'],['notes','ملاحظات ومصدر الصورة','textarea']]}
 : null;
if(!config)return;
const main=document.querySelector('main');
if(!main)return;
const section=document.createElement('section');
section.className='lab-workbench';
section.innerHTML='<div class="section-head"><div><div class="kicker">LEONIDA / PERSONAL WORKBENCH</div><h2></h2></div><p></p></div><form class="lab-form"><label class="lab-name-label">اسم التصميم<input name="name" maxlength="60" required placeholder="اكتب اسماً يسهل تذكره"></label><div class="lab-fields"></div><div class="lab-actions"><button class="action-btn" type="submit">حفظ التصميم</button><button class="action-btn lab-export" type="button">تصدير تصاميمي JSON</button></div><p class="lab-feedback" role="status" aria-live="polite"></p></form><div class="lab-library-head"><h3>تصاميمي المحفوظة</h3><span class="lab-count">0</span></div><div class="lab-library"></div><p class="notice">الحفظ محلي وخاص بهذا المتصفح والجهاز. لا يتم رفع التصاميم إلى الخادم أو ربطها بحسابك بعد. استخدم التصدير للاحتفاظ بنسخة احتياطية.</p>';
section.querySelector('h2').textContent=config.title;
section.querySelector('.section-head p').textContent=config.intro;
const fields=section.querySelector('.lab-fields');
const make=(tag,attrs={},value)=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!==undefined)el.textContent=value;return el};
for(const [name,label,type] of config.fields){
 const wrap=make('label',{class:'lab-field'},label);
 let input;
 if(type==='select'){
  input=make('select',{name,required:''});
  const choices=name==='vehicle'?['’95 Grotti Cheetah','’67 Vapid Dominator Buggy','Dinka Enduro','Shitzu Squalo','Crest Kayak','Vapid Ganado Retro Build']:['Jason','Lucia'];
  input.append(make('option',{value:''},'اختر'));
  for(const choice of choices)input.append(make('option',{value:choice},choice));
 }else if(type==='textarea'){
  input=make('textarea',{name,rows:'3',maxlength:'500',placeholder:'أضف تفاصيل اختيارية...'});
 }else{
  input=make('input',{name,type:'text',maxlength:'100',placeholder:'اكتب اختيارك...'});
 }
 wrap.append(input);fields.append(wrap);
}
const storage=()=>{try{const v=JSON.parse(localStorage.getItem(config.key)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'):[]}catch{return []}};
const save=list=>{try{localStorage.setItem(config.key,JSON.stringify(list));return true}catch{return false}};
const library=section.querySelector('.lab-library');
function render(){
 const items=storage();section.querySelector('.lab-count').textContent=String(items.length);
 library.replaceChildren();
 if(!items.length){const empty=make('p',{class:'lab-empty'},'لم تحفظ أي تصميم بعد. ابدأ بإنشاء أول تصميم لك.');library.append(empty);return}
 for(const item of items){
  const card=make('article',{class:'lab-saved-card'});
  const head=make('div',{class:'lab-saved-head'});
  head.append(make('h4',{},item.name),make('time',{},new Date(item.updatedAt).toLocaleDateString('ar')));
  const list=make('dl',{class:'lab-saved-details'});
  for(const [key,label] of config.fields){const value=item.values?.[key];if(value){list.append(make('dt',{},label),make('dd',{},value))}}
  const remove=make('button',{type:'button',class:'action-btn lab-delete','data-id':item.id},'حذف');
  remove.addEventListener('click',()=>{if(save(storage().filter(x=>x.id!==item.id))){render();feedback.textContent='تم حذف التصميم من هذا الجهاز.'}});
  card.append(head,list,remove);library.append(card);
 }
}
const feedback=section.querySelector('.lab-feedback');
section.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();const form=event.currentTarget;const data=new FormData(form);
 const values={};for(const [key] of config.fields)values[key]=String(data.get(key)||'').trim();
 if(config.fields.some(([key,,type])=>type==='select'&&!values[key])){feedback.textContent='يرجى اختيار العنصر الأساسي أولاً.';return}
 const items=storage();const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2),name:String(data.get('name')||'').trim(),values,updatedAt:new Date().toISOString()};
 if(items.length>=50){feedback.textContent='وصلت إلى الحد المحلي البالغ 50 تصميماً. صدّر تصاميمك أو احذف بعضها أولاً.';return}
 if(!save([item,...items])){feedback.textContent='تعذر الحفظ. قد تكون مساحة التخزين في المتصفح ممتلئة.';return}
 form.reset();feedback.textContent='حُفظ التصميم على هذا الجهاز.';render();
});
section.querySelector('.lab-export').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify({product:'LEONIDA',type:page,exportedAt:new Date().toISOString(),items:storage()},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const link=make('a',{href:url,download:page==='GARAGE'?'leonida-garage-builds.json':'leonida-style-looks.json'});
 document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
});
main.insertBefore(section,main.firstElementChild?.nextElementSibling||null);
render();
})();