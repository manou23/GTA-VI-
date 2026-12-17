(()=>{
"use strict";
const regions=[
{id:"vice",name:"Vice City",en:"VICE CITY",tag:"مدينة كبرى",desc:"المركز الحضري الأشهر في Leonida؛ شواطئ وأحياء حضرية ومشهد ليلي متنوع.",highlights:["المدينة والشواطئ","الأحياء الحضرية","المشهد الليلي"],note:"المعلومات التفصيلية عن الأحياء والمعالم تُضاف بعد مطابقتها مع خريطة Rockstar الرسمية."},
{id:"keys",name:"Leonida Keys",en:"LEONIDA KEYS",tag:"أرخبيل ساحلي",desc:"سلسلة جزر استوائية وممرات ساحلية ومرافئ ومياه مفتوحة.",highlights:["الجزر والسواحل","المرافئ","الطرق الساحلية"],note:"نضيف المواقع الدقيقة بعد التحقق من الخريطة الرسمية أو اللعب."},
{id:"grass",name:"Grassrivers",en:"GRASSRIVERS",tag:"أراضٍ رطبة",desc:"بيئة طبيعية رطبة وممرات مائية ونباتات وحياة برية.",highlights:["الأراضي الرطبة","الممرات المائية","الحياة البرية"],note:"لا نضع نقاط جمع أو إحداثيات قبل توثيقها."},
{id:"gellhorn",name:"Port Gellhorn",en:"PORT GELLHORN",tag:"مدينة ساحلية",desc:"وجهة ساحلية بطابع صناعي وسياحي قديم ومرافق ومناطق مفتوحة.",highlights:["الساحل","المرافق الصناعية","المناطق المفتوحة"],note:"المعالم الفرعية تحتاج إلى مطابقة موقعية."},
{id:"ambrosia",name:"Ambrosia",en:"AMBROSIA",tag:"منطقة داخلية",desc:"منطقة داخلية ذات طابع صناعي وريفـي حول محيط Lake Leonida.",highlights:["الطابع الصناعي","الريف","محيط البحيرة"],note:"نميز بين اسم المنطقة وأسماء المواقع الفرعية داخلها."},
{id:"kalaga",name:"Mount Kalaga",en:"MOUNT KALAGA",tag:"حديقة وطنية",desc:"منطقة شمالية طبيعية تضم تضاريس جبلية وغابات وبحيرات.",highlights:["الجبال والغابات","البحيرات","المسارات الطبيعية"],note:"لا تُضاف مسارات أو مواقع صيد أو مقتنيات إلا بدليل."}
];
const regionCards=document.getElementById("regionCards");
const info=document.getElementById("regionInfo");
function selectRegion(id){
 const region=regions.find(item=>item.id===id);
 if(!region||!info)return;
 info.innerHTML='<div class="info-number">'+region.en+' / LEONIDA</div><p class="section-tag">'+region.tag+'</p><h3>'+region.name+'</h3><p>'+region.desc+'</p><div class="info-divider"></div><b class="highlights-title">محاور الاستكشاف</b><div class="highlight-tags">'+region.highlights.map(item=>'<span>'+item+'</span>').join("")+'</div><p class="region-note">'+region.note+'</p>';
 document.querySelectorAll(".map-pin").forEach(button=>button.classList.toggle("active",button.dataset.region===id));
}
if(regionCards){
 regionCards.innerHTML=regions.map((region,index)=>'<button class="region-card" data-code="'+region.id.toUpperCase()+'" data-region-card="'+region.id+'"><span class="region-num">0'+(index+1)+' / '+region.en+'</span><h3>'+region.name+'</h3><p>'+region.desc+'</p><small>عرض تفاصيل المنطقة ←</small></button>').join("");
 regionCards.querySelectorAll("[data-region-card]").forEach(button=>button.addEventListener("click",()=>{selectRegion(button.dataset.regionCard);document.getElementById("map")?.scrollIntoView({behavior:"smooth"});}));
}
document.querySelectorAll(".map-pin").forEach(button=>button.addEventListener("click",()=>selectRegion(button.dataset.region)));
selectRegion("vice");
const taskList=["زيارة المناطق الست","إكمال فصول القصة","استكشاف الأنشطة الجانبية","تجربة ورش تعديل المركبات","تجربة تنسيقات الملابس","جمع المقتنيات التي تم التحقق منها","مراجعة التروفيات","مراجعة متطلبات إكمال 100%"];
const tracker=document.getElementById("exploreTracker");
function readTasks(){try{const value=JSON.parse(localStorage.getItem("leonida-tasks")||"[]");return Array.isArray(value)?value.filter(Number.isInteger):[];}catch{return [];}}
if(tracker){
 const saved=readTasks();
 tracker.innerHTML=taskList.map((task,index)=>'<label><input type="checkbox" data-task="'+index+'" '+(saved.includes(index)?"checked":"")+'> '+task+'</label>').join("");
 tracker.querySelectorAll("[data-task]").forEach(input=>input.addEventListener("change",()=>{
  const next=new Set(readTasks());
  input.checked?next.add(Number(input.dataset.task)):next.delete(Number(input.dataset.task));
  try{localStorage.setItem("leonida-tasks",JSON.stringify([...next]));}catch{}
 }));
}
const menuToggle=document.getElementById("menuToggle");
const mainNav=document.getElementById("mainNav");
if(menuToggle&&mainNav){
 menuToggle.addEventListener("click",()=>{
  const open=mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded",String(open));
 });
 mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded","false");
 }));
}
})();
/* LEONIDA pause-menu layer: game-inspired, lightweight and keyboard accessible. */
(()=>{
 'use strict';
 if(document.getElementById('leonida-pause'))return;
 const links=[['الرئيسية','index.html','HOME'],['الخريطة','map.html','MAP'],['المهمات','missions.html','STORY'],['المرآب','garage.html','GARAGE'],['الأسلحة','weapons.html','ARSENAL'],['المظهر','style.html','STYLE'],['المقتنيات','collectibles.html','COLLECT'],['التروفيات','trophies.html','AWARDS'],['إكمال 100%','completion.html','CHECKLIST'],['المجتمع','community.html','SOCIAL']];
 const current=location.pathname.split('/').pop()||'index.html';
 const root=document.createElement('div');root.id='leonida-pause';root.className='leonida-pause';root.hidden=true;
 root.innerHTML='<div class="pause-backdrop"></div><section class="pause-shell" role="dialog" aria-modal="true" aria-label="قائمة LEONIDA"><header class="pause-top"><span class="pause-brand">LEONIDA <i>FIELD SYSTEM</i></span><span class="pause-hint">ESC <b>إغلاق</b></span></header><div class="pause-body"><aside class="pause-rail"><span>STATE MENU</span><strong>VI</strong><small>FIELD<br>GUIDE</small></aside><nav class="pause-list" aria-label="قائمة اللعبة">'+links.map(([label,url,code])=>'<a href="'+url+'" '+(url===current?'aria-current="page"':'')+'><span>'+label+'</span><small>'+code+'</small><b>›</b></a>').join('')+'</nav><div class="pause-side"><div class="pause-overline">PLAYER SESSION</div><h2>رحلتك في<br><em>ليونيدا</em></h2><p>اجمع تقدمك، خطط لوجهتك، وسجّل اكتشافاتك في ملف واحد.</p><div class="pause-shortcuts"><a href="completion.html">متابعة التقدم <b>↗</b></a><a href="community.html">شبكة اللاعبين <b>↗</b></a><a href="map.html">فتح الأطلس <b>↗</b></a></div><div class="pause-foot">LEONIDA · 2026<br>UNOFFICIAL COMMUNITY DATABASE</div></div></div><footer class="pause-bottom"><span>تنقل باستخدام الروابط أو مفاتيح لوحة المفاتيح</span><span>LEONIDA FIELD SYSTEM <b>● ONLINE</b></span></footer></section>';
 document.body.append(root);
 const open=()=>{root.hidden=false;document.body.classList.add('pause-active');root.querySelector('a')?.focus();};
 const close=()=>{root.hidden=true;document.body.classList.remove('pause-active');trigger?.focus();};
 const trigger=document.createElement('button');trigger.type='button';trigger.className='pause-trigger';trigger.setAttribute('aria-label','فتح قائمة النظام');trigger.innerHTML='<span>☰</span><small>MENU</small>';document.body.append(trigger);trigger.addEventListener('click',open);
 root.querySelector('.pause-backdrop').addEventListener('click',close);
 root.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{root.hidden=true;document.body.classList.remove('pause-active');}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!root.hidden){close();return;}if((e.key.toLowerCase()==='m'||e.key==='F10')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')){e.preventDefault();root.hidden?open():close();}});
})();
