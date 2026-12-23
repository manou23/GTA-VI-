import './styles.css';
import './forum.css';
import './vice-city-dashboard.css';

const categories = {
  general: 'ساحة اللاعبين',
  story: 'القصة والشخصيات',
  world: 'عالم ليونيدا',
  vehicles: 'المركبات والتعديل',
  missions: 'المهمات والتحديات',
  help: 'المساعدة والأسئلة',
  media: 'الصور والفيديو'
};

const storageKey = 'leonida-forum-local-topics-v1';
const list = document.querySelector('#topic-list');
const search = document.querySelector('#topic-search');
const empty = document.querySelector('#no-topics');
const statusNote = document.querySelector('#feed-status');
const dialog = document.querySelector('#composer-dialog');
const form = document.querySelector('#topic-form');

let activeCategory = 'all';
let sortMode = 'latest';
let userTopics = loadTopics();
let publicTopics = [];
let currentUser = null;
let apiError = false;
let requestVersion = 0;

function loadTopics() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value)
      ? value.filter((topic) => topic && typeof topic.id === 'string' && typeof topic.title === 'string')
      : [];
  } catch {
    return [];
  }
}

function safe(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function relativeTime(timestamp) {
  if (!timestamp) return 'وقت غير محدد';
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return 'الآن';
  if (minutes < 60) return `منذ ${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} يوم`;
}

function topicCard(topic) {
  const author = topic.author || 'عضو';
  const category = categories[topic.category] || 'ساحة اللاعبين';
  return `<article class="topic-card ${topic.pinned ? 'is-pinned' : ''}">
    <div class="topic-avatar avatar-${safe(topic.category)}">${safe(author.slice(0, 1).toUpperCase())}</div>
    <div class="topic-content">
      <div class="topic-meta">
        <span class="topic-category">${safe(category)}</span>
        ${topic.pinned ? '<span class="pinned-label">موضوع مثبت</span>' : ''}
        ${topic.local ? '<span class="local-label">محلي على جهازك</span>' : ''}
      </div>
      <h3><a class="topic-title-link" href="/forum-topic.html?id=${encodeURIComponent(topic.id)}">${safe(topic.title)}</a></h3>
      <p>${safe(topic.body)}</p>
      <div class="topic-bottom">
        <a class="topic-author" href="/profile.html?username=${encodeURIComponent(topic.authorUsername || '')}">${safe(author)}</a>
        ${topic.authorIsDemo ? '<span class="demo-member-label">حساب تجريبي</span>' : ''}
        <span class="topic-dot">·</span>
        <span>${safe(topic.local ? 'محفوظ محلياً' : relativeTime(topic.created))}</span>
      </div>
    </div>
    ${(topic.recentReplies || []).length ? `<div class="topic-reply-preview"><span>آخر الردود</span>${topic.recentReplies.map((reply) => `<p><b>${safe(reply.author)}</b> ${reply.authorIsDemo ? '<i>تجريبي</i>' : ''}: ${safe(reply.body)}</p>`).join('')}</div>` : ''}
    <div class="topic-stats">
      <div><b>${Number(topic.replies || 0)}</b><small>ردود</small></div>
      <div><b>${Number(topic.views || 0).toLocaleString('en')}</b><small>مشاهدة</small></div>
      ${topic.local ? `<div class="topic-like">♡ ${Number(topic.likes || 0)}</div>` : `<button class="topic-like topic-like-button" type="button" data-like-topic="${safe(topic.id)}" aria-label="إعجاب بالموضوع">♡ <span>${Number(topic.likes || 0)}</span></button>`}
    </div>
  </article>`;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase('ar');
  let rows = [...userTopics, ...publicTopics].filter((topic) =>
    (activeCategory === 'all' || topic.category === activeCategory) &&
    (!query || [topic.title, topic.body, topic.author, categories[topic.category]]
      .join(' ').toLocaleLowerCase('ar').includes(query))
  );

  if (sortMode === 'popular') {
    rows.sort((a, b) => (b.likes + b.replies * 2) - (a.likes + a.replies * 2));
  } else if (sortMode === 'unanswered') {
    rows = rows.filter((topic) => !topic.replies).sort((a, b) => b.created - a.created);
  } else {
    rows.sort((a, b) => b.created - a.created);
  }

  list.innerHTML = rows.map(topicCard).join('');
  list.querySelectorAll('[data-like-topic]').forEach((button) => button.addEventListener('click', async () => {
    if (!currentUser) await loadCurrentUser();
    if (!currentUser) { location.href = '/account.html'; return; }
    button.disabled = true;
    try {
      const response = await fetch('/api/forum/like', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ targetType: 'topic', targetId: button.dataset.likeTopic }) });
      const data = await response.json();
      if (response.status === 401) { location.href = '/account.html'; return; }
      if (!response.ok) throw new Error('تعذر تسجيل الإعجاب.');
      const topic = publicTopics.find((item) => item.id === button.dataset.likeTopic);
      if (topic) topic.likes = data.likes;
      button.setAttribute('aria-pressed', String(data.liked));
      button.querySelector('span').textContent = String(data.likes);
    } catch { alert('تعذر تسجيل الإعجاب حالياً.'); }
    finally { button.disabled = false; }
  }));
  empty.hidden = rows.length > 0;
  document.querySelector('#active-filter').hidden = activeCategory === 'all';
  document.querySelector('#filter-name').textContent = categories[activeCategory] || '';

  if (apiError) {
    statusNote.textContent = 'تعذر الاتصال بقاعدة بيانات المنتدى. تُعرض فقط المواضيع المحلية المحفوظة على هذا الجهاز.';
    statusNote.hidden = false;
  } else if (userTopics.length > 0) {
    statusNote.textContent = 'المواضيع الموسومة «محلي» محفوظة على جهازك فقط ولا يراها بقية الأعضاء.';
    statusNote.hidden = false;
  } else {
    statusNote.hidden = true;
  }
}

async function loadCategories() {
  try {
    const response = await fetch('/api/forum/categories', { headers: { accept: 'application/json' } });
    if (!response.ok) return;
    const data = await response.json();
    const rows = data.categories || [];
    for (const category of rows) {
      if (category.slug && category.name) categories[category.slug] = category.name;
    }
    const board = document.querySelector('#category-board');
    const roots = rows.filter((category) => !category.parent_id);
    if (board) board.innerHTML = roots.map((category) => `
      <article class="board-row">
        <div class="board-symbol">${safe((category.name || 'م').slice(0,1))}</div>
        <div class="board-name"><a href="/forum-category.html?slug=${encodeURIComponent(category.slug)}">${safe(category.name)}</a><p>${safe(category.description || '')}</p></div>
        <div class="board-count"><b>${Number(category.topic_count || 0)}</b><small>موضوع</small></div>
        <div class="board-count"><b>${Number(category.reply_count || 0)}</b><small>مشاركة</small></div>
        <div class="board-latest">${category.latest_topic_id ? `<a href="/forum-topic.html?id=${encodeURIComponent(category.latest_topic_id)}">${safe(category.latest_topic_title || 'آخر موضوع')}</a><small>${safe(category.latest_author || '')}</small>` : '<span>لا توجد مواضيع بعد</span>'}</div>
        <div class="board-subforums">${rows.filter((child) => Number(child.parent_id) === Number(category.id)).map((child) => `<a href="/forum-category.html?slug=${encodeURIComponent(child.slug)}">${safe(child.name)}</a>`).join('')}</div>
      </article>`).join('');
    render();
  } catch {
    // Category labels in the static shell remain available offline.
  }
}

async function loadPublicTopics() {
  const version = ++requestVersion;
  const params = new URLSearchParams({
    category: activeCategory,
    sort: sortMode,
    limit: '50'
  });

  try {
    const response = await fetch(`/api/forum/topics?${params}`, {
      headers: { accept: 'application/json' }
    });
    if (!response.ok) throw new Error('forum_api_unavailable');
    const data = await response.json();
    if (version !== requestVersion) return;

    publicTopics = (data.topics || []).map((topic) => ({
      ...topic,
      created: Number(topic.created) || 0,
      replies: Number(topic.replies) || 0,
      views: Number(topic.views) || 0,
      likes: Number(topic.likes) || 0,
      local: false,
      authorIsDemo: Boolean(topic.authorIsDemo),
      recentReplies: Array.isArray(topic.recentReplies) ? topic.recentReplies : []
    }));
    apiError = false;
    render();
  } catch {
    if (version !== requestVersion) return;
    publicTopics = [];
    apiError = true;
    render();
  }
}

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll('[data-category]').forEach((link) => {
    link.classList.toggle('active', link.dataset.category === category);
  });
  render();
  loadPublicTopics();
}

document.querySelectorAll('.side-link[data-category]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    setCategory(link.dataset.category);
    document.querySelector('#feed').scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelectorAll('.feed-tab').forEach((button) => {
  button.addEventListener('click', () => {
    sortMode = button.dataset.sort;
    document.querySelectorAll('.feed-tab').forEach((tab) => tab.classList.toggle('active', tab === button));
    render();
    loadPublicTopics();
  });
});

search.addEventListener('input', render);
document.querySelector('#clear-filter').addEventListener('click', () => setCategory('all'));
document.querySelector('#empty-compose').addEventListener('click', openComposer);

function openComposer() {
  dialog.showModal?.();
}

document.querySelectorAll('#open-composer, #open-composer-2').forEach((button) => {
  button.addEventListener('click', openComposer);
});

function closeComposer() {
  dialog.close?.();
}

document.querySelector('#close-composer').addEventListener('click', closeComposer);
document.querySelector('#cancel-composer').addEventListener('click', closeComposer);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeComposer();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const title = String(data.get('title') || '').trim();
  const body = String(data.get('body') || '').trim();
  if (!title || !body) return;
  if (!currentUser) await loadCurrentUser();
  if (!currentUser) {
    alert('يلزم تسجيل الدخول لنشر موضوع. سيتم تحويلك إلى صفحة العضوية.');
    location.href = '/account.html';
    return;
  }
  const submitButton = form.querySelector('[type=submit]');
  submitButton.disabled = true;
  try {
    const response = await fetch('/api/forum/topics', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ title, body, category: String(data.get('category') || 'general') })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'تعذر نشر الموضوع.');
    form.reset(); closeComposer(); setCategory('all'); search.value = '';
    await loadPublicTopics();
    document.querySelector('#feed').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    alert(error.message || 'تعذر نشر الموضوع.');
  } finally {
    submitButton.disabled = false;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === 'Escape' && dialog.open) closeComposer();
});

async function loadCurrentUser() {
  try { const response = await fetch('/api/auth/me', { credentials: 'same-origin' }); const data = await response.json(); currentUser = data.authenticated ? data.user : null; }
  catch { currentUser = null; }
}
render();
loadCategories();
loadPublicTopics();
loadCurrentUser();
