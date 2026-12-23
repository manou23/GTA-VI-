import './styles.css';
import './discoveries.css';
import './vice-city-shell.js';

const KEY = 'leonida-field-notes-v1';
let storageKey = KEY;
const form = document.querySelector('#entry-form');
const list = document.querySelector('#journal-entries');
const empty = document.querySelector('#journal-empty');
const syncStatus = document.querySelector('#sync-status');
const labels = { location:'موقع / منطقة', vehicle:'مركبة', character:'شخصية', mission:'مهمة / نشاط', collectible:'مقتنى', other:'أخرى' };
const states = { unverified:'غير متحقق', observed:'شوهد داخل اللعبة', confirmed:'تحقق منه صاحبه بمصدر' };
const categories = new Set(Object.keys(labels));
const statuses = new Set(Object.keys(states));
let entries = load();
let signedIn = false;
let cloudReady = false;

function normalize(item) {
  if (!item || typeof item !== 'object' || typeof item.title !== 'string') return null;
  const title = item.title.trim().slice(0, 90);
  if (title.length < 2) return null;
  const evidence = safeUrl(item.evidence || '');
  return {
    id: /^[a-zA-Z0-9-]{8,80}$/.test(String(item.id || '')) ? String(item.id) : crypto.randomUUID(),
    title,
    category: categories.has(item.category) ? item.category : 'other',
    status: statuses.has(item.status) ? item.status : 'unverified',
    notes: String(item.notes || '').trim().slice(0, 1200),
    evidence,
    created: Number.isFinite(Date.parse(item.created)) ? new Date(item.created).toISOString() : new Date().toISOString(),
    _synced: Boolean(item._synced)
  };
}
function safeUrl(value) {
  if (!value) return '';
  try { const url = new URL(String(value)); return ['http:', 'https:'].includes(url.protocol) ? url.href.slice(0, 500) : ''; }
  catch { return ''; }
}
function load(key = storageKey) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.map(normalize).filter(Boolean).slice(0, 500) : [];
  } catch { return []; }
}
function persistLocal() {
  try { localStorage.setItem(storageKey, JSON.stringify(entries)); } catch { setSync('تعذر الحفظ المحلي؛ مساحة المتصفح قد تكون ممتلئة.', true); }
}
function setSync(message, error = false) {
  if (!syncStatus) return;
  syncStatus.textContent = message;
  syncStatus.classList.toggle('error', error);
}
async function api(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { accept:'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'request_failed');
  return data;
}
async function saveCloud(item) {
  if (!cloudReady) return;
  try {
    await api('/api/player/discoveries', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(item) });
    item._synced = true;
  } catch { cloudReady = false; setSync('تعذرت المزامنة الآن. بقيت ملاحظاتك محفوظة على هذا الجهاز.', true); }
}
function stats() {
  document.querySelector('#total-count').textContent = entries.length;
  document.querySelector('#verified-count').textContent = entries.filter(x => x.status === 'confirmed').length;
  document.querySelector('#pending-count').textContent = entries.filter(x => x.status !== 'confirmed').length;
}
function render() {
  const q = document.querySelector('#journal-search').value.trim().toLocaleLowerCase('ar');
  const filter = document.querySelector('#journal-filter').value;
  const rows = entries.filter(x => (filter === 'all' || x.status === filter) && (!q || [x.title,x.notes,x.category].join(' ').toLocaleLowerCase('ar').includes(q)));
  list.innerHTML = rows.map(x => {
    const evidence = x.evidence ? '<a class="evidence-link" href="' + x.evidence.replace(/&/g,'&amp;').replace(/"/g,'&quot;') + '" target="_blank" rel="noopener noreferrer">فتح رابط الدليل ↗</a>' : '';
    return '<article class="journal-entry"><div class="entry-meta"><span>' + labels[x.category] + '</span><span class="state-' + x.status + '">' + states[x.status] + '</span></div><h3>' + esc(x.title) + '</h3><p>' + esc(x.notes || 'لا توجد ملاحظات إضافية.') + '</p>' + evidence + '<div class="entry-bottom"><time>' + new Date(x.created).toLocaleDateString('ar') + '</time><div><button data-action="status" data-id="' + x.id + '">تغيير الحالة</button><button data-action="delete" data-id="' + x.id + '">حذف</button></div></div></article>';
  }).join('');
  empty.hidden = rows.length > 0;
  stats();
}
function esc(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function persist() {
  persistLocal();
  render();
  if (cloudReady) {
    const pending = entries.filter(x => !x._synced);
    for (const item of pending) {
      await saveCloud(item);
      if (!cloudReady) break;
      item._synced = true;
    }
    persistLocal();
  }
}
async function bootstrap() {
  try {
    const session = await api('/api/auth/me');
    signedIn = Boolean(session.authenticated);
    if (signedIn && /^[a-zA-Z0-9_.-]{2,32}$/.test(String(session.user?.username || ''))) {
      storageKey = KEY + ':' + session.user.username;
      const accountEntries = load(storageKey);
      const merged = new Map(accountEntries.map(item => [item.id, item]));
      entries.forEach(item => { if (!merged.has(item.id)) merged.set(item.id, item); });
      entries = [...merged.values()].sort((a,b) => Date.parse(b.created) - Date.parse(a.created)).slice(0,500);
    }
  } catch { signedIn = false; }
  if (!signedIn) {
    setSync('ملاحظاتك محفوظة على هذا الجهاز فقط. سجّل الدخول لمزامنتها بين أجهزتك.');
    return;
  }
  try {
    const remote = await api('/api/player/discoveries');
    cloudReady = true;
    const cloudEntries = (remote.discoveries || []).map(row => normalize({...row, _synced:true})).filter(Boolean);
    const cloudIds = new Set(cloudEntries.map(x => x.id));
    const localOnly = entries.filter(x => !cloudIds.has(x.id));
    for (const item of localOnly) {
      await saveCloud(item);
      if (!cloudReady) return;
      item._synced = true;
      cloudEntries.push(item);
    }
    entries = cloudEntries.sort((a,b) => Date.parse(b.created) - Date.parse(a.created));
    persistLocal();
    render();
    setSync('مزامنة الحساب مفعّلة. ملاحظاتك الخاصة متاحة عند تسجيل الدخول من أجهزتك.');
  } catch {
    cloudReady = false;
    setSync('تعذر الوصول إلى التخزين السحابي حالياً. ستستمر الملاحظات محلياً دون فقدانها.', true);
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(form);
  const item = normalize({ id:crypto.randomUUID(), title:data.get('title'), category:data.get('category'), status:data.get('status'), notes:data.get('notes'), evidence:data.get('evidence'), created:new Date().toISOString() });
  if (!item) return;
  entries.unshift(item);
  await persist();
  form.reset();
});
list.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const index = entries.findIndex(x => x.id === button.dataset.id);
  if (index < 0) return;
  if (button.dataset.action === 'delete') {
    if (!confirm('هل تريد حذف هذا السجل نهائياً؟')) return;
    const [removed] = entries.splice(index, 1);
    if (cloudReady) {
      try { await api('/api/player/discoveries?id=' + encodeURIComponent(removed.id), { method:'DELETE' }); }
      catch { setSync('حُذف محلياً، لكن تعذّر تأكيد الحذف السحابي. أعد المزامنة لاحقاً.', true); }
    }
  } else {
    const order = ['unverified','observed','confirmed'];
    entries[index].status = order[(order.indexOf(entries[index].status) + 1) % order.length];
    entries[index]._synced = false;
  }
  await persist();
});
document.querySelector('#journal-search').addEventListener('input', render);
document.querySelector('#journal-filter').addEventListener('change', render);
document.querySelector('#export-data').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({format:'leonida-field-notes',version:1,entries},null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'leonida-field-notes.json'; a.click(); URL.revokeObjectURL(url);
});
document.querySelector('#import-trigger').addEventListener('click', () => document.querySelector('#import-file').click());
document.querySelector('#import-file').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text()), incoming = Array.isArray(data) ? data : data.entries;
    if (!Array.isArray(incoming) || incoming.length > 5000) throw Error('invalid');
    const map = new Map(entries.map(x => [x.id,x]));
    incoming.map(normalize).filter(Boolean).forEach(item => { if (!map.has(item.id)) map.set(item.id,item); });
    entries = [...map.values()].sort((a,b) => Date.parse(b.created)-Date.parse(a.created)).slice(0,500);
    await persist();
    alert('تم استيراد السجلات ودمجها دون حذف سجلاتك الحالية.');
  } catch { alert('تعذر قراءة الملف. استخدم نسخة JSON صادرة من دفتر LEONIDA.'); }
  event.target.value = '';
});
render();
bootstrap();
