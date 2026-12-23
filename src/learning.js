import './styles.css';
import './vice-city-dashboard.css';
import './learning.css';

const modules = [
  {id:'start',n:'01',icon:'◈',cat:'basics',level:'مبتدئ',title:'ابدأ رحلتك في ليونيدا',desc:'تعرف على اللعبة، المنصات الرسمية، بنية الدليل وكيف تميّز المعلومات المؤكدة من الشائعات.',topics:['نظرة عامة على GTA VI','المنصات والإصدار','كيف تستخدم الموسوعة'],status:'موثق',time:'5 دقائق'},
  {id:'story',n:'02',icon:'♙',cat:'story',level:'مبتدئ',title:'القصة والشخصيات',desc:'ملف تعليمي للشخصيات الرئيسية والعلاقات والخلفية القصصية، مع فصل ما كشفته Rockstar عما لم تكشفه.',topics:['Jason Duval','Lucia Caminos','العلاقة والخلفية القصصية'],status:'موثق جزئياً',time:'8 دقائق'},
  {id:'world',n:'03',icon:'⌖',cat:'world',level:'مبتدئ',title:'جغرافيا ولاية ليونيدا',desc:'تعرف على العالم والمناطق والمدن والمعالم التي ثبت وجودها في المواد الرسمية، دون اختراع مواقع أو إحداثيات.',topics:['ولاية ليونيدا','Vice City','المناطق والمعالم المؤكدة'],status:'قيد التوسيع',time:'10 دقائق'},
  {id:'missions',n:'04',icon:'◎',cat:'play',level:'متوسط',title:'المهمات والتقدم',desc:'دليل منظم للمهمات والأهداف والتقدم، يضاف إليه المحتوى بعد التحقق من تفاصيل اللعبة الفعلية.',topics:['بنية المهمات','الأهداف والأنشطة','التقدم والحفظ'],status:'قيد التوسيع',time:'12 دقيقة'},
  {id:'vehicles',n:'05',icon:'⌁',cat:'play',level:'متوسط',title:'المركبات والقيادة',desc:'موسوعة للمركبات وأنواعها وخصائص القيادة والتخصيص، مع توثيق كل معلومة بمصدر أو تجربة قابلة للتحقق.',topics:['فئات المركبات','القيادة والتحكم','التخصيص والصيانة'],status:'قيد التوسيع',time:'12 دقيقة'},
  {id:'systems',n:'06',icon:'⚙',cat:'play',level:'متقدم',title:'أنظمة اللعب والميكانيكيات',desc:'شرح الأنظمة الأساسية والقتال والتخفي والتفاعل والاقتصاد عندما تتوفر أدلة دقيقة عليها.',topics:['القتال والتصويب','التخفي والتفاعل','الاقتصاد والأنشطة'],status:'قيد التوسيع',time:'15 دقيقة'},
  {id:'collectibles',n:'07',icon:'✧',cat:'world',level:'متوسط',title:'الأسرار والمقتنيات',desc:'قاعدة بيانات للأسرار والمقتنيات والتحديات. لن نضيف مواقع أو حلولاً غير مثبتة.',topics:['المقتنيات','الأحداث العشوائية','الأسرار والتحديات'],status:'بانتظار التوثيق',time:'10 دقائق'},
  {id:'faq',n:'08',icon:'?',cat:'basics',level:'مبتدئ',title:'الأسئلة الشائعة',desc:'إجابات واضحة حول المنصات والتحديثات والمحتوى وطريقة استخدام الدليل.',topics:['المنصات والتوافق','التحديثات والمحتوى','المعلومات غير المؤكدة'],status:'قيد التحديث',time:'4 دقائق'}
];
const grid=document.querySelector('#learning-grid');
const search=document.querySelector('#learning-search');
const count=document.querySelector('#learning-count');
const filters=document.querySelector('#learning-filters');
const progressKey='leonida-learning-progress-v1';
let completed=new Set();
try{completed=new Set(JSON.parse(localStorage.getItem(progressKey)||'[]'));}catch{}
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let active='all';
function render(){
 const q=search.value.trim().toLocaleLowerCase('ar');
 const rows=modules.filter(m=>(active==='all'||m.cat===active)&&(!q||[m.title,m.desc,m.topics.join(' ')].join(' ').toLocaleLowerCase('ar').includes(q)));
 count.textContent=rows.length;
 grid.innerHTML=rows.map(m=>`<article class="learn-card ${completed.has(m.id)?'is-done':''}">
  <div class="learn-card-top"><span class="learn-number">${m.n} / LEARNING PATH</span><span class="learn-level">${safe(m.level)}</span></div>
  <div class="learn-icon">${m.icon}</div><h3>${safe(m.title)}</h3><p>${safe(m.desc)}</p>
  <ul>${m.topics.map(t=>`<li>${safe(t)}</li>`).join('')}</ul>
  <div class="learn-card-foot"><span>${safe(m.status)} · ${safe(m.time)}</span><button type="button" data-complete="${m.id}" aria-pressed="${completed.has(m.id)}">${completed.has(m.id)?'✓ أُنجز الدرس':'＋ أضف إلى تقدمي'}</button></div>
 </article>`).join('');
 document.querySelector('#no-learning-results').hidden=rows.length>0;
 updateProgress();
}
function updateProgress(){
 const total=modules.length,done=completed.size;
 document.querySelector('#progress-value').textContent=done+'/'+total;
 document.querySelector('#progress-bar').style.width=(done/total*100)+'%';
 document.querySelector('#progress-percent').textContent=Math.round(done/total*100)+'%';
}
grid.addEventListener('click',e=>{
 const b=e.target.closest('[data-complete]');if(!b)return;
 const id=b.dataset.complete;completed.has(id)?completed.delete(id):completed.add(id);
 localStorage.setItem(progressKey,JSON.stringify([...completed]));render();
});
filters.addEventListener('click',e=>{
 const b=e.target.closest('[data-filter]');if(!b)return;
 active=b.dataset.filter;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render();
});
search.addEventListener('input',render);
document.querySelector('#reset-progress').addEventListener('click',()=>{
 if(!confirm('هل تريد تصفير تقدمك التعليمي على هذا الجهاز؟'))return;
 completed.clear();localStorage.removeItem(progressKey);render();
});
document.querySelector('#start-learning').addEventListener('click',()=>document.querySelector('#learning-paths').scrollIntoView({behavior:'smooth'}));
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}});
render();
