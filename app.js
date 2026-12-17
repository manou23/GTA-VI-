const regions=[
{id:"vice",name:"Vice City",en:"VICE CITY",code:"VC",tag:"مدينة النيون",desc:"المدينة الكبرى المستوحاة من ميامي؛ شوارع مزدحمة وشواطئ وأحياء حضرية ومشهد ليلي نابض.",highlights:["Ocean Beach","Vice Beach","Little Cuba","Downtown","المطار الدولي"],note:"المركز الحضري الرئيسي في جنوب شرق Leonida."},
{id:"keys",name:"Leonida Keys",en:"LEONIDA KEYS",code:"LK",tag:"سلسلة الجزر",desc:"جزر ممتدة جنوباً، طرق ساحلية ومرافئ ومياه مفتوحة وأجواء فلوريدا كيز.",highlights:["Key Lento","Maroon Key","Abismo Key","المرافئ","الجسور الساحلية"],note:"منطقة مرتبطة ببدايات رحلة Jason."},
{id:"grass",name:"Grassrivers",en:"GRASSRIVERS",code:"GR",tag:"الأراضي الرطبة",desc:"مستنقعات وممرات مائية وطبيعة برية في قلب جنوب Leonida.",highlights:["Watson Bay","Pelican Valley","قنوات مائية","الحياة البرية"],note:"استكشفها بهدوء؛ لا تعتمد على مواقع مقتنيات غير موثقة."},
{id:"gellhorn",name:"Port Gellhorn",en:"PORT GELLHORN",code:"PG",tag:"ميناء الساحل الغربي",desc:"مدينة ساحلية ذات طابع صناعي وموتيلات قديمة ومرافئ وطرق مفتوحة.",highlights:["Gellhorn Raceway","الميناء","الموتيلات","Kelly County"],note:"منطقة ذات طابع مختلف عن بريق Vice City."},
{id:"ambrosia",name:"Ambrosia",en:"AMBROSIA",code:"AM",tag:"قلب صناعي",desc:"بلدة داخلية قرب Lake Leonida، ترتبط بالمشهد الصناعي والطرق والسباقات.",highlights:["Lake Leonida","Allied Sugar","Ambrosia Raceway","طرق ريفية"],note:"تجمع بين الصناعة والريف والأنشطة الخارجية."},
{id:"kalaga",name:"Mount Kalaga",en:"MOUNT KALAGA",code:"MK",tag:"الحديقة الوطنية",desc:"منطقة شمالية جبلية وغابات وبحيرات ومسارات طبيعية.",highlights:["Mount Kalaga National Park","Lake Tallaloko","Grayson","مسارات برية"],note:"وجهة الاستكشاف والطبيعة في شمال الولاية."}
];
const regionCards=document.getElementById("regionCards"),info=document.getElementById("regionInfo");
function selectRegion(id){const r=regions.find(x=>x.id===id);if(!r)return;info.innerHTML='<div class="info-number">'+r.en+' / LEONIDA</div><p class="section-tag">'+r.tag+'</p><h3>'+r.name+'</h3><p>'+r.desc+'</p><div class="info-divider"></div><b class="highlights-title">أماكن ومعالم بارزة</b><div class="highlight-tags">'+r.highlights.map(x=>'<span>'+x+'</span>').join("")+'</div><p class="region-note">'+r.note+'</p>';document.querySelectorAll(".map-pin").forEach(b=>b.classList.toggle("active",b.dataset.region===id));}
regionCards.innerHTML=regions.map((r,i)=>'<button class="region-card" data-code="'+r.code+'" data-region-card="'+r.id+'"><span class="region-num">0'+(i+1)+' / '+r.en+'</span><h3>'+r.name+'</h3><p>'+r.desc+'</p><small>عرض تفاصيل المنطقة ←</small></button>').join("");
document.querySelectorAll(".map-pin").forEach(b=>b.addEventListener("click",()=>selectRegion(b.dataset.region)));
document.querySelectorAll("[data-region-card]").forEach(b=>b.addEventListener("click",()=>{selectRegion(b.dataset.regionCard);document.getElementById("map").scrollIntoView({behavior:"smooth"});}));
selectRegion("vice");
const knownTrophies=[
{id:"t01",name:"Just Like Paradise",grade:"B",type:"القصة",desc:"إكمال مهمة Gone Fishing. تروفي مرتبط بتقدم القصة.",spoiler:true},
{id:"t02",name:"Paradise Lost",grade:"B",type:"القصة",desc:"إكمال الفصل الأول.",spoiler:true},
{id:"t03",name:"T**s Ass Drug Money",grade:"B",type:"القصة",desc:"إكمال الفصل الثاني. الاسم معروض كما ورد في القائمة المنشورة.",spoiler:true},
{id:"t04",name:"Vice City, Baby!",grade:"B",type:"القصة",desc:"إكمال الفصل الثالث.",spoiler:true},
{id:"t05",name:"Top Of The World, Ma",grade:"B",type:"القصة",desc:"إكمال الفصل الرابع.",spoiler:true},
{id:"t06",name:"You Gotta Know When to Get Off",grade:"G",type:"القصة",desc:"إكمال المهمة النهائية.",spoiler:true},
{id:"t07",name:"Trust",grade:"B",type:"القصة",desc:"إكمال Breakfast Run.",spoiler:true},
{id:"t08",name:"Break the Bank",grade:"B",type:"القصة",desc:"إكمال The Cartel Heist.",spoiler:true},
{id:"t09",name:"Family Matters",grade:"B",type:"القصة",desc:"إكمال Child's Play.",spoiler:true},
{id:"t10",name:"DWNFALL",grade:"B",type:"القصة",desc:"إكمال Headliners.",spoiler:true},
{id:"t11",name:"Hi-Jacked",grade:"B",type:"القصة",desc:"إكمال VCIA Takedown.",spoiler:true},
{id:"t12",name:"Snow Storm",grade:"B",type:"القصة",desc:"إكمال Operation Savage Glory.",spoiler:true},
{id:"t13",name:"Vice Got a Price!",grade:"P",type:"الإكمال",desc:"فتح جميع التروفيات الأخرى.",spoiler:false},
{id:"t14",name:"A Long Road",grade:"G",type:"الإكمال",desc:"الوصول إلى نسبة إكمال 100% وفق قوائم الأدلة المنشورة.",spoiler:false}
];
const trophyList=document.getElementById("trophyList"),trophySearch=document.getElementById("trophySearch"),showSpoilers=document.getElementById("showSpoilers");
function trophySaved(){return JSON.parse(localStorage.getItem("leonida-trophies")||"[]");}
function renderTrophies(){const saved=trophySaved(),query=trophySearch.value.trim().toLowerCase();const filtered=knownTrophies.filter(t=>(!t.spoiler||showSpoilers.checked)&&(t.name+" "+t.desc+" "+t.type).toLowerCase().includes(query));trophyList.innerHTML=filtered.length?filtered.map(t=>'<label class="trophy-item '+(saved.includes(t.id)?"done":"")+'"><input type="checkbox" data-trophy="'+t.id+'" '+(saved.includes(t.id)?"checked":"")+'><span class="trophy-grade">'+t.grade+'</span><span><b>'+(t.spoiler&&!showSpoilers.checked?"تروفي قصة مخفي":t.name)+'</b><small>'+(t.spoiler&&!showSpoilers.checked?"أظهر تفاصيل القصة من خيار الحرق":t.desc)+'</small></span></label>').join(""):'<p class="editorial-note">لا توجد نتائج مطابقة في العناصر الموثقة حالياً.</p>';document.getElementById("trophyCount").textContent=saved.length;document.getElementById("trophyPercent").textContent=Math.round(saved.length/55*100)+"%";document.getElementById("trophyBar").style.width=Math.min(100,saved.length/55*100)+"%";trophyList.querySelectorAll("[data-trophy]").forEach(input=>input.addEventListener("change",()=>{const next=new Set(trophySaved());input.checked?next.add(input.dataset.trophy):next.delete(input.dataset.trophy);localStorage.setItem("leonida-trophies",JSON.stringify([...next]));renderTrophies();}));}
trophySearch.addEventListener("input",renderTrophies);showSpoilers.addEventListener("change",renderTrophies);renderTrophies();
const tasks=["زيارة المناطق الست","إكمال فصول القصة","استكشاف الأنشطة الجانبية","تجربة ورش تعديل المركبات","تجربة تنسيقات الملابس","جمع المقتنيات المؤكدة","مراجعة التروفيات المخفية","الوصول إلى إكمال 100%"],tracker=document.getElementById("exploreTracker");
function renderTasks(){const saved=JSON.parse(localStorage.getItem("leonida-tasks")||"[]");tracker.innerHTML=tasks.map((t,i)=>'<label><input type="checkbox" data-task="'+i+'" '+(saved.includes(i)?"checked":"")+'> '+t+'</label>').join("");tracker.querySelectorAll("[data-task]").forEach(el=>el.addEventListener("change",()=>{const s=new Set(JSON.parse(localStorage.getItem("leonida-tasks")||"[]"));el.checked?s.add(Number(el.dataset.task)):s.delete(Number(el.dataset.task));localStorage.setItem("leonida-tasks",JSON.stringify([...s]));}));}
renderTasks();
const menuToggle=document.getElementById("menuToggle"),mainNav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));});
mainNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));