import './styles.css';
import './forum.css';
import './vice-city-shell.js';

const $ = (selector) => document.querySelector(selector);
const safe = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[char]);
const params = new URLSearchParams(location.search);
const slug = (params.get('slug') || '').trim().slice(0, 80);
let page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
let sort = 'latest';
let query = '';
let categories = [];
let currentCategory = null;

function renderTopic(topic) {
  return `<article class="topic-card">
    <div class="topic-avatar">${safe((topic.author || 'ع').slice(0,1))}</div>
    <div class="topic-content"><div class="topic-meta"><span class="topic-category">${safe(categories.find((item) => item.slug === topic.category)?.name || '')}</span>${topic.pinned ? '<span class="pinned-label">موضوع مثبت</span>' : ''}</div>
    <h3><a class="topic-title-link" href="/forum-topic.html?id=${encodeURIComponent(topic.id)}">${safe(topic.title)}</a></h3>
    <p>${safe(topic.body)}</p><div class="topic-bottom"><a class="topic-author" href="/profile.html?username=${encodeURIComponent(topic.authorUsername || '')}">${safe(topic.author)}</a>${topic.authorIsDemo ? '<span class="demo-member-label">حساب تجريبي</span>' : ''}<span>·</span><span>${safe(topic.time || '')}</span></div></div>
    <div class="topic-stats"><div><b>${topic.replies}</b><small>ردود</small></div><div><b>${topic.views}</b><small>مشاهدة</small></div><button class="topic-like topic-like-button" type="button" data-like-topic="${safe(topic.id)}" aria-label="إعجاب بالموضوع">♡ <span>${topic.likes}</span></button></div></article>`;
}
function renderPagination(meta) {
  const nav = $('#forum-pagination');
  if (!meta || meta.pages <= 1) { nav.innerHTML = ''; return; }
  const start = Math.max(1, Math.min(meta.pages - 4, page - 2));
  const end = Math.min(meta.pages, start + 4);
  let html = `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>السابق</button>`;
  for (let n = start; n <= end; n++) html += `<button type="button" data-page="${n}" class="${n === page ? 'active' : ''}" aria-current="${n === page ? 'page' : 'false'}">${n}</button>`;
  html += `<button type="button" data-page="${page + 1}" ${page >= meta.pages ? 'disabled' : ''}>التالي</button><span>صفحة ${page} من ${meta.pages} · ${meta.total} موضوعاً</span>`;
  nav.innerHTML = html;
  nav.querySelectorAll('[data-page]').forEach((button) => button.addEventListener('click', () => {
    const next = Number(button.dataset.page);
    if (next < 1 || next > meta.pages || next === page) return;
    page = next;
    const nextUrl = new URL(location.href); nextUrl.searchParams.set('page', String(page)); history.pushState({}, '', nextUrl);
    loadTopics();
  }));
}
async function loadCategory() {
  try {
    const response = await fetch('/api/forum/categories');
    if (!response.ok) throw new Error('categories_unavailable');
    const data = await response.json();
    categories = data.categories || [];
    const category = categories.find((item) => item.slug === slug);
    currentCategory = category;
    if (!category) throw new Error('category_not_found');
    $('#category-title').textContent = category.name;
    $('#category-breadcrumb').textContent = category.name;
    $('#category-description').textContent = category.description || '';
    $('#category-stats').innerHTML = `<span>${Number(category.topic_count || 0)} موضوع</span><span>${Number(category.reply_count || 0)} مشاركة</span>`;
    document.title = category.name + ' | منتديات LEONIDA';
    const children = categories.filter((item) => Number(item.parent_id) === Number(category.id));
    if (children.length) {
      $('#category-subforums').hidden = false;
      $('#category-subforums').innerHTML = `<b>الأقسام الفرعية</b><div>${children.map((child) => `<a href="/forum-category.html?slug=${encodeURIComponent(child.slug)}">${safe(child.name)} <small>${Number(child.topic_count || 0)}</small></a>`).join('')}</div>`;
    }
    await loadTopics();
  } catch {
    $('#category-state').textContent = 'تعذر العثور على هذا القسم أو تحميل بياناته. < العودة إلى فهرس المنتديات.';
  }
}
async function loadTopics() {
  $('#category-state').hidden = false;
  $('#category-state').textContent = 'جارٍ تحميل المواضيع...';
  const searchParams = new URLSearchParams({ category: slug, sort, page: String(page), limit: '20' });
  if (query) searchParams.set('q', query);
  try {
    const response = await fetch('/api/forum/topics?' + searchParams);
    if (!response.ok) throw new Error('topics_unavailable');
    const data = await response.json();
    $('#category-topics').innerHTML = (data.topics || []).map(renderTopic).join('');
    $('#category-topics').querySelectorAll('[data-like-topic]').forEach((button) => button.addEventListener('click', async () => {
      try {
        const session = await fetch('/api/auth/me', { credentials: 'same-origin' }).then((r) => r.json());
        if (!session.authenticated) { location.href = '/account.html'; return; }
        button.disabled = true;
        const response = await fetch('/api/forum/like', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ targetType: 'topic', targetId: button.dataset.likeTopic }) });
        const result = await response.json();
        if (!response.ok) throw new Error('تعذر تسجيل الإعجاب.');
        button.setAttribute('aria-pressed', String(result.liked)); button.querySelector('span').textContent = String(result.likes);
      } catch { $('#category-state').hidden = false; $('#category-state').textContent = 'تعذر تسجيل الإعجاب حالياً.'; }
      finally { button.disabled = false; }
    }));
    $('#category-state').hidden = Boolean(data.topics?.length);
    if (!data.topics?.length) $('#category-state').textContent = 'لا توجد مواضيع مطابقة. كن أول من يبدأ النقاش.';
    renderPagination(data.pagination);
  } catch {
    $('#category-state').hidden = false;
    $('#category-state').textContent = 'تعذر تحميل المواضيع حالياً. حاول مرة أخرى.';
  }
}
$('#category-search').addEventListener('input', (event) => {
  query = event.target.value.trim();
  page = 1;
  loadTopics();
});
document.querySelectorAll('[data-sort]').forEach((button) => button.addEventListener('click', () => {
  sort = button.dataset.sort; page = 1;
  document.querySelectorAll('[data-sort]').forEach((item) => item.classList.toggle('active', item === button));
  loadTopics();
}));
window.addEventListener('popstate', () => {
  page = Math.max(1, Number.parseInt(new URLSearchParams(location.search).get('page') || '1', 10) || 1);
  loadTopics();
});

const composer=$('#category-composer');
$('#category-new-topic').addEventListener('click',()=>composer.showModal());
$('#category-composer-close').addEventListener('click',()=>composer.close());
$('#category-composer-cancel').addEventListener('click',()=>composer.close());
$('#category-topic-form').addEventListener('submit',async(event)=>{
 event.preventDefault();
 const form=event.currentTarget,button=event.submitter;
 const session=await fetch('/api/auth/me',{credentials:'same-origin'}).then(r=>r.json()).catch(()=>({authenticated:false}));
 if(!session.authenticated){location.href='/account.html';return;}
 const values=Object.fromEntries(new FormData(form));
 button.disabled=true;
 try{
  const response=await fetch('/api/forum/topics',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({title:values.title,body:values.body,category:currentCategory?.slug||slug})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.message||'تعذر نشر الموضوع.');
  composer.close();form.reset();page=1;await loadTopics();
 }catch(error){alert(error.message||'تعذر نشر الموضوع.');}
 finally{button.disabled=false;}
});

if (!slug) $('#category-state').textContent = 'رابط القسم غير مكتمل. اختر قسماً من فهرس المنتديات.';
else loadCategory();
