import './styles.css';
import './atlas.css';

const records=[
{id:'druthers-bank',name:'Druthers State Bank',category:'bank',label:'بنك',region:'Belville',description:'اسم موقع مصرفي وارد في فهرس مواقع المجتمع. لم نثبت هنا المدخل أو الإحداثيات الدقيقة.',source:'Leonida Waypoint',url:'https://leonidawaypoint.com/map',map:'https://gtarookie.com/gta-6/map/'},
{id:'phils-ammunation',name:"Phil's Ammu-Nation",category:'weapons',label:'متجر أسلحة',region:'Leonida',description:'فرع Ammu-Nation مذكور في دليل المواقع المجتمعي؛ تفاصيل الخدمات والموقع الدقيق تحتاج مراجعة داخل اللعبة.',source:'Leonida Waypoint',url:'https://leonidawaypoint.com/map',map:'https://gtarookie.com/gta-6/map/'},
{id:'electric-fang',name:'Electric Fang Tattoo',category:'tattoo',label:'استوديو وشوم',region:'Stockyard, Vice City',description:'استوديو وشوم مدرج ضمن المواقع الداخلية القابلة للزيارة بحسب فهرس المجتمع.',source:'Leonida Waypoint',url:'https://leonidawaypoint.com/map',map:'https://gtarookie.com/gta-6/map/'},
{id:'jasons-house',name:"Jason's House",category:'safehouse',label:'منزل / ملاذ',region:'Key Lento',description:'منزل جيسون كما يسميه فهرس المواقع المجتمعي. لا نضيف وصفاً للداخل أو شروط الوصول دون دليل مستقل.',source:'Leonida Waypoint',url:'https://leonidawaypoint.com/map',map:'https://gtarookie.com/gta-6/map/'},
{id:'gators-piano-bar',name:"Gator's Piano Bar",category:'nightlife',label:'بار وموسيقى',region:'Vice City International Airport',description:'موقع ترفيهي مدرج في فهرس المجتمع؛ ساعات العمل أو الأنشطة المتاحة غير موثقة في هذا السجل.',source:'Leonida Waypoint',url:'https://leonidawaypoint.com/map',map:'https://gtarookie.com/gta-6/map/'},
{id:'suburban',name:'Suburban',category:'style',label:'ملابس',region:'Downtown Vice City',description:'متجر ملابس مذكور في فهرس المواقع. أشار تقرير صحفي إلى تنوع متاجر الملابس ومخزونها، لكن لا نستنتج من ذلك تفاصيل هذا الفرع.',source:'Leonida Waypoint',url:'https://leonidawaypoint.com/map',map:'https://gtarookie.com/gta-6/map/'}
];
const labels={all:'الكل',style:'الأزياء والمظهر',bank:'البنوك',weapons:'الأسلحة',tattoo:'الوشوم',safehouse:'المنازل',nightlife:'الترفيه'};
const KEY='leonida-atlas-found-v1';
let found=new Set();
try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))found=new Set(raw.filter(x=>records.some(r=>r.id===x)))}catch{}
let category='all';
const grid=document.querySelector('#atlas-location-grid'),search=document.querySelector('#atlas-search');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function updateProgress(){const n=found.size,total=records.length;document.querySelector('#atlas-found').textContent=n;document.querySelector('#progress-label').textContent=n+' / '+total;document.querySelector('#progress-fill').style.width=(n/total*100)+'%'}
function render(){const q=search.value.trim().toLocaleLowerCase('ar');const rows=records.filter(r=>(category==='all'||r.category===category)&&(!q||[r.name,r.region,r.label,r.description].join(' ').toLocaleLowerCase('ar').includes(q)));document.querySelector('#atlas-results-count').textContent=rows.length+' مواقع';document.querySelector('#atlas-no-results').hidden=rows.length>0;grid.innerHTML=rows.map(r=>'<article class="atlas-location"><div class="location-top"><span class="location-category">'+esc(r.label)+'</span><span class="location-region">'+esc(r.region)+'</span></div><h3>'+esc(r.name)+'</h3><p>'+esc(r.description)+'</p><div class="location-evidence">المصدر: '+esc(r.source)+' · موقع تقريبي غير مثبت هنا</div><div class="location-actions"><a href="'+r.map+'" target="_blank" rel="noopener noreferrer">افتح خريطة المجتمع ↗</a><button type="button" data-found="'+r.id+'" aria-pressed="'+found.has(r.id)+'">'+(found.has(r.id)?'✓ أنجزته':'علّم كمنجز')+'</button></div></article>').join('');updateProgress()}
document.querySelector('#atlas-filters').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;document.querySelectorAll('[data-category]').forEach(x=>x.classList.toggle('active',x===b));render()});
grid.addEventListener('click',e=>{const b=e.target.closest('[data-found]');if(!b)return;const id=b.dataset.found;found.has(id)?found.delete(id):found.add(id);localStorage.setItem(KEY,JSON.stringify([...found]));render()});
search.addEventListener('input',render);document.querySelector('#atlas-reset').addEventListener('click',()=>{category='all';search.value='';document.querySelectorAll('[data-category]').forEach(x=>x.classList.toggle('active',x.dataset.category==='all'));render()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();search.focus()}});
render();