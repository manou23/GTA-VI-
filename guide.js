(()=>{
  'use strict';

  const menu=document.querySelector('.menu-btn');
  const nav=document.querySelector('.main-nav');
  if(menu&&nav){
    menu.addEventListener('click',()=>{
      const open=nav.classList.toggle('open');
      menu.setAttribute('aria-expanded',String(open));
    });
    nav.addEventListener('click',event=>{
      if(event.target.closest('a')){
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded','false');
      }
    });
  }

  const currentFile=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.main-nav a').forEach(link=>{
    const target=new URL(link.href,location.href).pathname.split('/').pop()||'index.html';
    if(target===currentFile){
      link.setAttribute('aria-current','page');
    }else{
      link.removeAttribute('aria-current');
    }
  });

  const search=document.querySelector('[data-search]');
  const cards=[...document.querySelectorAll('[data-searchable]')];
  const empty=document.querySelector('.empty');
  const filter=()=>{
    const query=(search?.value||'').trim().toLocaleLowerCase('ar');
    let visible=0;
    cards.forEach(card=>{
      const matches=card.textContent.toLocaleLowerCase('ar').includes(query);
      card.hidden=!matches;
      if(matches)visible++;
    });
    if(empty)empty.hidden=visible!==0||cards.length===0;
    if(search)search.setAttribute('aria-label',query?'البحث في النتائج':'البحث في القسم');
  };
  search?.addEventListener('input',filter);

  const checks=[...document.querySelectorAll('[data-progress-key]')];
  const storageKey='leonida-progress-'+(document.body.dataset.page||currentFile);
  let saved=[];
  try{
    const parsed=JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(Array.isArray(parsed))saved=parsed.filter(value=>typeof value==='string');
  }catch(error){
    saved=[];
  }
  checks.forEach(item=>{
    item.checked=saved.includes(item.dataset.progressKey);
    item.addEventListener('change',()=>{
      const next=checks.filter(check=>check.checked).map(check=>check.dataset.progressKey);
      try{localStorage.setItem(storageKey,JSON.stringify(next));}catch(error){}
      renderProgress(next.length);
    });
  });
  const count=document.querySelector('[data-count]');
  const bar=document.querySelector('[data-bar]');
  function renderProgress(done){
    if(count)count.textContent=done+' / '+checks.length;
    if(bar)bar.style.width=(checks.length?done/checks.length*100:0)+'%';
  }
  renderProgress(checks.filter(item=>item.checked).length);

  const reset=document.querySelector('[data-progress-reset]');
  reset?.addEventListener('click',()=>{
    checks.forEach(item=>{item.checked=false;});
    try{localStorage.removeItem(storageKey);}catch(error){}
    renderProgress(0);
    reset.textContent='تمت إعادة ضبط القائمة';
    reset.disabled=true;
  });
})();