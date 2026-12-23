import './vice-city-unified.css';

const links = [
  ['/','⌂','الموسوعة'],
  ['/guides.html','▤','المعلومات الموثقة'],
  ['/discoveries.html','⌖','دفتر الاكتشافات'],
  ['/forum-category.html?slug=general','◉','المجتمع'],
  ['/notifications.html','♧','الإشعارات'],
  ['/messages.html','✉','الرسائل'],
  ['/account.html','◎','الحساب'],
  ['/admin.html','⚙','الإدارة']
];

if (!document.body.classList.contains('vice-dashboard')) {
  const path = location.pathname;
  const rail = document.createElement('aside');
  rail.className = 'vc-global-rail';
  rail.setAttribute('aria-label', 'التنقل الرئيسي');
  rail.innerHTML = '<a class="rail-mark" href="/" aria-label="LEONIDA">VI</a><nav>' +
    links.map(([href, icon, label]) => {
      const active = href === '/' ? path === '/' || path === '/index.html' :
        (href.split('?')[0] === path || (path.startsWith('/forum-') && href.includes('forum-category')));
      return '<a href="' + href + '"' + (active ? ' class="active" aria-current="page"' : '') +
        '><span aria-hidden="true">' + icon + '</span><b>' + label + '</b></a>';
    }).join('') +
    '</nav><a class="rail-join" href="/account.html">＋ انضم</a>';
  const topbar = document.createElement('header');
  topbar.className = 'vc-global-topbar';
  topbar.innerHTML = '<a class="vc-global-brand" href="/"><i>VI</i> LEONIDA</a>' +
    '<div class="vc-global-crumb">LEONIDA NETWORK <b>/</b> VICE CITY</div>' +
    '<div class="vc-global-actions"><a href="/notifications.html">الإشعارات</a><a class="primary" href="/account.html">دخول / حساب جديد</a></div>';
  document.body.prepend(topbar, rail);
}
