import './styles.css';
import './guides.css';
import './vice-city-shell.js';

const records = [
 {id:'release-platforms',category:'game',type:'الإصدار والمنصات',title:'الإصدار الرسمي والمنصات المتاحة',summary:'أعلنت Rockstar أن Grand Theft Auto VI أصبحت متاحة عالمياً في 19 نوفمبر 2026 على PlayStation 5 وXbox Series X|S.',detail:'تاريخ الإتاحة والمنصات هنا من إعلان Rockstar الرسمي. لا نستنتج من ذلك وجود نسخة للحاسب الشخصي؛ لا نضيف منصة غير مذكورة في المصدر.',source:'Rockstar Games — Grand Theft Auto VI Now Available',url:'https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available',date:'19 نوفمبر 2026',tags:'تاريخ الإصدار المنصات بلايستيشن اكس بوكس ps5 xbox series'},
 {id:'leonida-setting',category:'world',type:'العالم والمكان',title:'ليونيدا: الولاية التي تدور فيها الأحداث',summary:'تصف Rockstar عالم اللعبة بأنه ولاية ليونيدا الخيالية، وتذكر Vice City بوصفها المدينة المرتبطة بهذا العالم.',detail:'هذا وصف رسمي للإطار العام. لا نضع أسماء أحياء أو إحداثيات أو نقاط اهتمام على الخريطة إلا عند توفر دليل مستقل يثبتها.',source:'Rockstar Games — الموقع الرسمي لـ GTA VI',url:'https://www.rockstargames.com/VI',date:'الموقع الرسمي',tags:'ليونيدا vice city فايس سيتي العالم الخريطة ولاية فلوريدا'},
 {id:'jason-lucia-premise',category:'story',type:'القصة والشخصيات',title:'Jason وLucia: ثنائي في قلب القصة',summary:'تقدم Rockstar جيسون ولوسيا كشخصيتين محوريتين، تجمعهما علاقة اعتماد متبادل بعد تعثر عملية سهلة وامتداد الأحداث إلى مؤامرة إجرامية عبر ليونيدا.',detail:'نلتزم هنا بالملخص المنشور رسمياً فقط. لا نضيف تفاصيل المهمات أو نهايات القصة أو الحوارات غير الموثقة في المصدر.',source:'Rockstar Games — الموقع الرسمي لـ GTA VI',url:'https://www.rockstargames.com/VI',date:'الموقع الرسمي',tags:'jason lucia جيسون لوسيا القصة الشخصيات'}
];
const grid=document.querySelector('#results-grid'),search=document.querySelector('#guide-search'),count=document.querySelector('#result-count'),savedCount=document.querySelector('#saved-count'),empty=document.querySelector('#empty-state');
let active='all',saved=new Set(JSON.parse(localStorage.getItem('leonida-saved-guides')||'[]'));
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 const q=search.value.trim().toLocaleLowerCase('ar');
 const rows=records.filter(r=>(active==='all'||(active==='saved'?saved.has(r.id):r.category===active))&&(!q||[r.title,r.summary,r.type,r.tags].join(' ').toLocaleLowerCase('ar').includes(q)));
 count.textContent=rows.length;savedCount.textContent=saved.size;empty.hidden=rows.length>0;
 grid.innerHTML=rows.map(r=>`<article class="record-card"><div class="record-meta"><span>${escapeHtml(r.type)}</span><span class="verified"><i></i> مؤكد رسمياً</span></div><h3>${escapeHtml(r.title)}</h3><p>${escapeHtml(r.summary)}</p><details><summary>اقرأ ملاحظة التوثيق</summary><p>${escapeHtml(r.detail)}</p><div class="source-line">المصدر: <a href="${r.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.source)} ↗</a><small>${escapeHtml(r.date)}</small></div></details><div class="record-actions"><a href="${r.url}" target="_blank" rel="noopener noreferrer">فتح المصدر الأصلي ↗</a><button data-save="${r.id}" aria-pressed="${saved.has(r.id)}">${saved.has(r.id)?'★ محفوظ':'☆ احفظ السجل'}</button></div></article>`).join('');
}
grid.addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(!b)return;const id=b.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);localStorage.setItem('leonida-saved-guides',JSON.stringify([...saved]));render();});
document.querySelector('#filter-row').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;active=b.dataset.filter;document.querySelectorAll('.filter-chip').forEach(x=>x.classList.toggle('active',x===b));render();});
search.addEventListener('input',render);document.querySelector('#reset-filters').addEventListener('click',()=>{active='all';search.value='';document.querySelectorAll('.filter-chip').forEach(x=>x.classList.toggle('active',x.dataset.filter==='all'));render();});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}});
render();
