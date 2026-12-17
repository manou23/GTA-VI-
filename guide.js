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
;(()=>{const s=document.createElement('script');s.src='game-ui.js';s.defer=true;document.head.append(s)})();
