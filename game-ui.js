(()=>{
'use strict';
const nav=[...document.querySelectorAll('.main-nav a')];if(!nav.length||document.querySelector('.leonida-menu'))return;
const groups=[{label:'العالم',keys:['الرئيسية','الخريطة','الأنشطة','المقتنيات']},{label:'القصة والعتاد',keys:['المهمات','الشخصيات','الأسلحة','المركبات','الأموال','المظهر']},{label:'الإنجازات والمجتمع',keys:['إكمال 100%','التروفيات','المجتمع']}];
const all=nav.map(a=>({label:a.textContent.trim(),href:a.getAttribute('href'),active:a.getAttribute('aria-current')==='page'}));
const trigger=document.createElement('button');trigger.type='button';trigger.className='leonida-menu-trigger';trigger.textContent='قائمة اللعبة';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
const host=document.querySelector('.topbar')||document.querySelector('.head-inner')||document.querySelector('.site-head');if(host)host.append(trigger);
const overlay=document.createElement('div');overlay.className='leonida-menu';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','قائمة LEONIDA');
const win=document.createElement('div');win.className='leonida-menu__window';const rail=document.createElement('aside');rail.className='leonida-menu__rail';
const brand=document.createElement('div');brand.className='leonida-menu__brand';brand.textContent='LEONIDA';
const eyebrow=document.createElement('p');eyebrow.className='leonida-menu__eyebrow';eyebrow.textContent='PAUSE MENU / FIELD GUIDE';rail.append(brand,eyebrow);
const main=document.createElement('section');main.className='leonida-menu__main';const top=document.createElement('div');top.className='leonida-menu__top';
const heading=document.createElement('h2');heading.textContent='اختر وجهتك';const close=document.createElement('button');close.type='button';close.className='leonida-menu__close';close.setAttribute('aria-label','إغلاق القائمة');close.textContent='×';top.append(heading,close);
const search=document.createElement('input');search.className='leonida-menu__search';search.type='search';search.placeholder='ابحث في الدليل...';search.setAttribute('aria-label','ابحث في أقسام الدليل');
const links=document.createElement('div');links.className='leonida-menu__links';const footer=document.createElement('div');footer.className='leonida-menu__footer';footer.innerHTML='<span>LEONIDA FIELD SYSTEM</span><span>ESC / إغلاق</span>';
main.append(top,search,links,footer);win.append(rail,main);overlay.append(win);document.body.append(overlay);let activeGroup=groups[0].label;
function render(){const group=groups.find(g=>g.label===activeGroup)||groups[0];const q=search.value.trim().toLocaleLowerCase('ar');const selected=all.filter(x=>group.keys.some(k=>x.label.includes(k))&&(!q||x.label.toLocaleLowerCase('ar').includes(q)));links.replaceChildren();if(!selected.length){const empty=document.createElement('div');empty.className='leonida-menu__empty';empty.textContent='لا توجد أقسام مطابقة.';links.append(empty)}selected.forEach(item=>{const a=document.createElement('a');a.className='leonida-menu__link';a.href=item.href;if(item.active)a.setAttribute('aria-current','page');const text=document.createElement('span');const b=document.createElement('b');b.textContent=item.label;const small=document.createElement('small');small.textContent='OPEN SECTION';text.append(b,small);const arrow=document.createElement('span');arrow.textContent='↗';a.append(text,arrow);links.append(a)})}
groups.forEach((g,i)=>{const b=document.createElement('button');b.type='button';b.textContent=g.label;b.setAttribute('aria-selected',String(i===0));b.addEventListener('click',()=>{activeGroup=g.label;rail.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));render()});rail.append(b)});
function open(){overlay.classList.add('is-open');trigger.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';search.focus()}
function shut(){overlay.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');document.body.style.overflow='';trigger.focus()}
trigger.addEventListener('click',open);close.addEventListener('click',shut);overlay.addEventListener('click',e=>{if(e.target===overlay)shut()});search.addEventListener('input',render);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('is-open'))shut();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
render();
})();