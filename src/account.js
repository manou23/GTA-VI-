import './styles.css';
import './forum.css';
import './vice-city-shell.js';
const $ = (selector) => document.querySelector(selector);
const message = $('#account-message');
const showMessage = (text, error = false) => { message.textContent = text; message.classList.toggle('error', error); };
function setMode(mode) {
  $('#login-form').hidden = mode !== 'login';
  $('#register-form').hidden = mode !== 'register';
  document.querySelectorAll('[data-mode]').forEach((button) => button.classList.toggle('active', button.dataset.mode === mode));
  showMessage('');
}
document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
async function request(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { accept: 'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const messages = {
      invalid_username: 'اسم المستخدم يجب أن يتكون من 3 إلى 24 حرفاً إنجليزياً أو رقماً أو _ فقط.',
      invalid_display_name: 'الاسم الظاهر يجب أن يتكون من حرفين على الأقل وبحد أقصى 40 حرفاً.',
      weak_password: 'كلمة المرور يجب أن تكون بين 12 و128 حرفاً.',
      username_taken: 'اسم المستخدم مستخدم بالفعل. اختر اسماً آخر.',
      rate_limited: 'وصلت إلى الحد المؤقت للمحاولات. انتظر 15 دقيقة ثم حاول مجدداً.',
      origin_rejected: 'تعذر التحقق من مصدر الطلب. حدّث الصفحة وحاول مجدداً.',
      service_unavailable: 'خدمة التسجيل غير متاحة مؤقتاً. حاول بعد قليل.',
      registration_unavailable: 'تعذر إنشاء الحساب بسبب مشكلة مؤقتة في الخادم. لم يتم إنشاء الحساب؛ حاول لاحقاً.',
      payload_too_large: 'البيانات المرسلة أطول من المسموح بها.',
      invalid_request: 'تعذر قراءة البيانات. حدّث الصفحة وأعد المحاولة.'
    };
    throw new Error(data.message || messages[data.error] || 'تعذر إكمال الطلب. تحقق من البيانات وحاول مجدداً.');
  }
  return data;
}
async function refreshSession() {
  try {
    const data = await request('/api/auth/me');
    if (!data.authenticated) return;
    $('#account-forms').hidden = true;
    $('#account-session').hidden = false;
    $('#account-name').textContent = data.user.display_name;
    $('#account-username').textContent = '@' + data.user.username + ' · ' + data.user.role;
    $('#profile-link').href = '/profile.html?username=' + encodeURIComponent(data.user.username);
    $('#admin-link').hidden = !['moderator','admin'].includes(data.user.role);
    const profileForm = $('#profile-form');
    profileForm.elements.displayName.value = data.user.display_name || '';
    profileForm.elements.platform.value = data.user.platform || '';
    profileForm.elements.bio.value = data.user.bio || '';
  } catch { /* The public login form remains available when no session exists. */ }
}
$('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const button = event.submitter; button.disabled = true; showMessage('جارٍ التحقق من بيانات الدخول...');
  const data = Object.fromEntries(new FormData(event.currentTarget));
  try { await request('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); showMessage('تم تسجيل الدخول.'); await refreshSession(); }
  catch (error) { showMessage(error.message, true); }
  finally { button.disabled = false; }
});
$('#register-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const button = event.submitter; button.disabled = true; showMessage('جارٍ إنشاء حسابك...');
  const data = Object.fromEntries(new FormData(event.currentTarget));
  try { await request('/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); showMessage('تم إنشاء الحساب وتسجيل الدخول.'); await refreshSession(); }
  catch (error) { showMessage(error.message, true); }
  finally { button.disabled = false; }
});

$('#profile-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const button=event.submitter;button.disabled=true;showMessage('جارٍ حفظ الملف الشخصي...');
  const data=Object.fromEntries(new FormData(event.currentTarget));
  try { await request('/api/forum/profile-update',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});$('#account-name').textContent=data.displayName;showMessage('تم تحديث ملفك الشخصي.'); }
  catch(error){showMessage(error.message,true);}
  finally{button.disabled=false;}
});

$('#logout-button').addEventListener('click', async () => {
  try { await request('/api/auth/logout', { method: 'POST' }); $('#account-session').hidden = true; $('#account-forms').hidden = false; setMode('login'); showMessage('تم تسجيل الخروج.'); }
  catch (error) { showMessage(error.message, true); }
});
refreshSession();
