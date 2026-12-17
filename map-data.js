(()=>{
'use strict';
const places=[
{name:'Vice City',region:'Vice City',kind:'مدينة',basis:'اسم منطقة رسمي',detail:'المنطقة الحضرية الرئيسية في جنوب شرق Leonida.'},
{name:'Downtown',region:'Vice City',kind:'حي',basis:'اسم على الخريطة',detail:'حي مسمى ضمن نطاق Vice City.'},
{name:'Little Cuba',region:'Vice City',kind:'حي',basis:'اسم على الخريطة',detail:'منطقة مسماة في Vice City.'},
{name:'Ocean Beach',region:'Vice City',kind:'منطقة ساحلية',basis:'اسم رسمي وموقع موصوف',detail:'منطقة شاطئية في الجهة الشرقية من Vice City.'},
{name:'Vice Beach',region:'Vice City',kind:'منطقة ساحلية',basis:'اسم على الخريطة',detail:'منطقة ساحلية مرتبطة بنطاق Vice City.'},
{name:'Washington Beach',region:'Vice City',kind:'منطقة ساحلية',basis:'اسم على الخريطة',detail:'منطقة ساحلية مسماة في Vice City.'},
{name:'Salton',region:'Vice City',kind:'حي / منطقة',basis:'اسم على الخريطة',detail:'اسم منطقة ضمن مجموعة أحياء Vice City.'},
{name:'Tequesta',region:'Vice City',kind:'حي / منطقة',basis:'اسم على الخريطة',detail:'اسم منطقة ضمن مجموعة أحياء Vice City.'},
{name:'Crosstown',region:'Vice City',kind:'حي / منطقة',basis:'اسم على الخريطة',detail:'اسم منطقة ضمن مجموعة أحياء Vice City.'},
{name:'Port Vice City',region:'Vice City',kind:'ميناء / منطقة',basis:'اسم على الخريطة',detail:'منطقة ميناء مسماة على جزيرة في الخليج.'},
{name:'Vice City International Airport (VCIA)',region:'Vice City',kind:'مطار',basis:'اسم رسمي على الخريطة',detail:'المطار الدولي للمدينة.'},
{name:'Leonida Keys',region:'Leonida Keys',kind:'أرخبيل',basis:'اسم منطقة رسمي',detail:'سلسلة جزر جنوب الولاية.'},
{name:'Key Lento',region:'Leonida Keys',kind:'جزيرة / بلدة',basis:'اسم على الخريطة',detail:'أحد الأسماء المسماة في سلسلة الجزر.'},
{name:'Shoeless Keys',region:'Leonida Keys',kind:'جزر',basis:'اسم على الخريطة',detail:'مجموعة جزر ضمن سلسلة Leonida Keys.'},
{name:'Riquezas Keys',region:'Leonida Keys',kind:'جزر',basis:'اسم على الخريطة',detail:'مجموعة جزر مسماة ضمن الأرخبيل.'},
{name:'Permit Keys',region:'Leonida Keys',kind:'جزر',basis:'اسم على الخريطة',detail:'مجموعة جزر مسماة ضمن الأرخبيل.'},
{name:'Maroon Key',region:'Leonida Keys',kind:'جزيرة',basis:'اسم على الخريطة',detail:'جزيرة مسماة ضمن الأرخبيل.'},
{name:'Abismo Key',region:'Leonida Keys',kind:'جزيرة',basis:'اسم على الخريطة',detail:'جزيرة مسماة ضمن الأرخبيل.'},
{name:'Southwind',region:'Leonida Keys',kind:'بلدة / منطقة',basis:'اسم على الخريطة',detail:'منطقة مسماة في الطرف الجنوبي من سلسلة الجزر.'},
{name:'Mile Zero Air Station',region:'Leonida Keys',kind:'مطار / منشأة جوية',basis:'اسم على الخريطة',detail:'منشأة جوية مسماة في نطاق الجزر.'},
{name:'Grassrivers',region:'Grassrivers',kind:'منطقة طبيعية',basis:'اسم منطقة رسمي',detail:'منطقة الأراضي الرطبة في جنوب غرب Leonida.'},
{name:'Big Pine',region:'Grassrivers',kind:'بلدة / منطقة',basis:'اسم على الخريطة',detail:'اسم جغرافي ضمن نطاق Grassrivers.'},
{name:'Watson Bay',region:'Grassrivers',kind:'خليج',basis:'اسم على الخريطة',detail:'خليج مسمى في Mariana County.'},
{name:'Hamlet',region:'Grassrivers',kind:'بلدة',basis:'اسم على الخريطة',detail:'بلدة مسماة قرب نطاق الأراضي الرطبة وسلسلة الجزر.'},
{name:'Port Gellhorn',region:'Port Gellhorn',kind:'مدينة ساحلية',basis:'اسم منطقة رسمي',detail:'مدينة ساحلية ذات طابع صناعي وسياحي متراجع.'},
{name:'Draper Island',region:'Port Gellhorn',kind:'جزيرة',basis:'اسم على الخريطة',detail:'جزيرة مقابلة لساحل Port Gellhorn.'},
{name:'Gellhorn Raceway',region:'Port Gellhorn',kind:'حلبة سباق',basis:'اسم على الخريطة',detail:'حلبة سباق مسماة في نطاق Port Gellhorn.'},
{name:'Ambrosia',region:'Ambrosia',kind:'بلدة صناعية',basis:'اسم منطقة رسمي',detail:'بلدة داخلية قرب Lake Leonida.'},
{name:'Lake Leonida',region:'Ambrosia',kind:'بحيرة',basis:'اسم على الخريطة',detail:'بحيرة كبيرة في وسط الولاية؛ Ambrosia تقع على جانبها الغربي وفق مرجع الخريطة.'},
{name:'Ambrosia Raceway Park',region:'Ambrosia',kind:'حلبة / معلم',basis:'اسم على الخريطة',detail:'معلم مسمى في Ambrosia.'},
{name:'Ambrosia Rodeo Association',region:'Ambrosia',kind:'معلم',basis:'اسم على الخريطة',detail:'معلم مسمى في Ambrosia.'},
{name:'Mount Kalaga National Park',region:'Mount Kalaga',kind:'متنزه وطني',basis:'اسم رسمي',detail:'منطقة جبلية وغابات في شمال Leonida.'},
{name:'Grayson',region:'Mount Kalaga',kind:'بلدة',basis:'اسم على الخريطة',detail:'بلدة مسماة قرب نطاق Mount Kalaga.'},
{name:'Bonanza',region:'Mount Kalaga',kind:'بلدة',basis:'اسم على الخريطة',detail:'بلدة مسماة في شمال Leonida.'},
{name:'MacAlister Gold Mine',region:'Mount Kalaga',kind:'منجم',basis:'اسم على الخريطة',detail:'منجم ذهب مسمى في النطاق الشمالي.'},
{name:'Lake Tallaloko',region:'Mount Kalaga',kind:'بحيرة',basis:'اسم على الخريطة',detail:'بحيرة مسماة قرب Mount Kalaga.'},
{name:'Belville',region:'غير مصنف',kind:'مدينة',basis:'اسم على الخريطة',detail:'اسم مدينة وارد في فهرس الخريطة الرسمية؛ لم نربطه بمنطقة فرعية هنا.'},
{name:'Millport',region:'غير مصنف',kind:'مدينة',basis:'اسم على الخريطة',detail:'اسم مدينة وارد في فهرس الخريطة الرسمية؛ لم نربطه بمنطقة فرعية هنا.'},
{name:'Waning Sands',region:'غير مصنف',kind:'منطقة',basis:'اسم على الخريطة',detail:'اسم منطقة وارد في فهرس الخريطة الرسمية؛ لم نثبت تصنيفها الفرعي هنا.'},
{name:'Henry J Edwards Airport',region:'غير مصنف',kind:'مطار',basis:'اسم على الخريطة',detail:'مطار مسمى في الخريطة؛ لم نربطه بمنطقة فرعية في هذا الفهرس.'},
{name:'Wild Hog Airfield',region:'غير مصنف',kind:'مطار',basis:'اسم على الخريطة',detail:'مهبط جوي مسمى في الخريطة؛ لم نربطه بمنطقة فرعية في هذا الفهرس.'},
{name:'Tisha-Wocka Flea Market',region:'غير مصنف',kind:'سوق',basis:'اسم في وصف Rockstar الإعلامي',detail:'اسم ورد في وصف مواد Rockstar؛ لا نثبت موقعه الدقيق هنا.'},
{name:'The Rusty Anchor',region:'غير مصنف',kind:'بار',basis:'اسم في وصف Rockstar الإعلامي',detail:'اسم ورد في وصف صورة رسمية؛ لا يثبت ذلك وحده موقعه أو خدماته.'},
{name:'Delights Cabaret',region:'غير مصنف',kind:'ملهى',basis:'اسم في وصف Rockstar الإعلامي',detail:'اسم ورد في وصف صورة رسمية؛ لا نثبت موقعه الدقيق هنا.'},
{name:'Fleeca bank branch',region:'غير مصنف',kind:'فرع بنك',basis:'اسم في وصف Rockstar الإعلامي',detail:'صورة رسمية تذكر فرعاً للبنك؛ لا نثبت موقع الفرع هنا.'}
];
const grid=document.getElementById('place-grid');
if(!grid)return;
const search=document.getElementById('place-search');
const region=document.getElementById('region-filter');
const count=document.getElementById('place-count');
const total=document.getElementById('place-total');
const found=document.getElementById('place-found');
const empty=document.getElementById('place-empty');
const key='leonida-saved-places-v1';
let saved=[];
try{const value=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(value))saved=value.filter(x=>typeof x==='string')}catch(e){}
total.textContent=String(places.length);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 const q=(search.value||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').toLocaleLowerCase('ar').trim();
 const r=region.value;
 const list=places.filter(p=>(!r||p.region===r)&&(!q||[p.name,p.region,p.kind,p.detail].join(' ').toLocaleLowerCase('ar').includes(q)));
 grid.innerHTML=list.map(p=>{
 const checked=saved.includes(p.name);
 return '<article class="panel place-card" data-place="'+esc(p.name)+'"><span class="num">'+esc(p.region.toUpperCase())+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.detail)+'</p><small>'+esc(p.kind)+' · '+esc(p.basis)+'</small><button class="action-btn save-place" type="button" aria-pressed="'+checked+'">'+(checked?'✓ محفوظ في قائمتك':'＋ أضف إلى قائمة الزيارة')+'</button></article>';
 }).join('');
 count.textContent=list.length+' / '+places.length+' مكان';
 found.textContent=String(saved.length);
 empty.hidden=list.length!==0;
}
grid.addEventListener('click',event=>{
 const button=event.target.closest('.save-place');
 if(!button)return;
 const name=button.closest('[data-place]').dataset.place;
 saved=saved.includes(name)?saved.filter(x=>x!==name):[...saved,name];
 try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}
 render();
});
search.addEventListener('input',render);
region.addEventListener('change',render);
render();
})();