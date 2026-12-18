(()=>{
  'use strict';
  const menu=document.querySelector('.menu-btn');
  const nav=document.querySelector('.main-nav');
  const closeMenu=()=>{if(!menu||!nav)return;nav.classList.remove('open');menu.setAttribute('aria-expanded','false');};
  if(menu&&nav){
    menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
    nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
    document.addEventListener('click',event=>{if(nav.classList.contains('open')&&!nav.contains(event.target)&&!menu.contains(event.target))closeMenu();});
  }

  const currentFile=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.main-nav a').forEach(link=>{
    const target=new URL(link.href,location.href).pathname.split('/').pop()||'index.html';
    if(target===currentFile)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });

  const cards=[...document.querySelectorAll('[data-searchable]')];
  let search=document.querySelector('[data-search]');
  const empty=document.querySelector('.empty');
  const normalize=value=>String(value||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/ـ/g,'').toLocaleLowerCase('ar').trim();
  if(!search&&cards.length>=4){
    const first=cards[0];
    const host=first.closest('.grid,.checklist')||first.parentElement;
    if(host){
      const toolbar=document.createElement('div');
      toolbar.className='toolbar auto-toolbar';
      toolbar.innerHTML='<input class="search" data-search placeholder="ابحث داخل هذا القسم..." aria-label="ابحث داخل هذا القسم"><span class="search-count" aria-live="polite"></span>';
      host.parentNode.insertBefore(toolbar,host);
      search=toolbar.querySelector('[data-search]');
    }
  }
  let countLabel=search?.parentElement?.querySelector('.search-count');
  if(search&&!countLabel){
    countLabel=document.createElement('span');
    countLabel.className='search-count';
    countLabel.setAttribute('aria-live','polite');
    search.insertAdjacentElement('afterend',countLabel);
  }
  const filter=()=>{
    const query=normalize(search?.value);
    let visible=0;
    cards.forEach(card=>{
      const matches=!query||normalize(card.textContent).includes(query);
      card.hidden=!matches;
      if(matches)visible++;
    });
    if(empty)empty.hidden=visible!==0||cards.length===0;
    if(countLabel)countLabel.textContent=query?visible+' / '+cards.length+' نتيجة':'';
  };
  search?.addEventListener('input',filter);

  const checks=[...document.querySelectorAll('[data-progress-key]')];
  const storageKey='leonida-progress-'+(document.body.dataset.page||currentFile);
  let saved=[];
  try{const parsed=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(parsed))saved=parsed.filter(value=>typeof value==='string');}catch(error){saved=[];}
  const count=document.querySelector('[data-count]');
  const bar=document.querySelector('[data-bar]');
  const renderProgress=done=>{
    if(count)count.textContent=done+' / '+checks.length;
    if(bar)bar.style.width=(checks.length?done/checks.length*100:0)+'%';
  };
  const persist=()=>{
    const next=checks.filter(check=>check.checked).map(check=>check.dataset.progressKey);
    try{localStorage.setItem(storageKey,JSON.stringify(next));}catch(error){}
    renderProgress(next.length);
  };
  checks.forEach(item=>{
    item.checked=saved.includes(item.dataset.progressKey);
    item.addEventListener('change',persist);
  });
  renderProgress(checks.filter(item=>item.checked).length);
  const reset=document.querySelector('[data-progress-reset]');
  reset?.addEventListener('click',()=>{
    checks.forEach(item=>{item.checked=false;item.dispatchEvent(new Event('change',{bubbles:true}));});
    try{localStorage.removeItem(storageKey);}catch(error){}
    renderProgress(0);
    reset.textContent='أُعيد ضبط التقدم';
    reset.disabled=true;
    window.setTimeout(()=>{reset.textContent='إعادة ضبط التقدم';reset.disabled=false;},1600);
  });
})();
/* LEONIDA pause-menu layer: game-inspired, lightweight and keyboard accessible. */
(()=>{
 'use strict';
 if(document.getElementById('leonida-pause'))return;
 const links=[['مركز اللاعب','player-hub.html','PLAYER'],['الرئيسية','index.html','HOME'],['الخريطة','map.html','MAP'],['المهمات','missions.html','STORY'],['المرآب','garage.html','GARAGE'],['الأسلحة','weapons.html','ARSENAL'],['المظهر','style.html','STYLE'],['المقتنيات','collectibles.html','COLLECT'],['التروفيات','trophies.html','AWARDS'],['إكمال 100%','completion.html','CHECKLIST'],['دفتر الاكتشافات','discoveries.html','FIELD NOTES'],['المجتمع','community.html','SOCIAL']];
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
