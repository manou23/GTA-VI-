(()=>{
'use strict';
const evidence={
 'ATLAS':{level:'PRIMARY MAP + SECONDARY INDEX',label:'أسماء جغرافية مرجعية',text:'الأسماء الجغرافية مستندة إلى خريطة Rockstar الرسمية وفهرسة مستقلة. لم تُختبر نقاط المهمات أو المتاجر أو المقتنيات داخل اللعبة.',links:[['خريطة Rockstar','https://www.rockstargames.com/VI/media'],['فهرس الخريطة','https://actugta6.fr/en/map?lieu=key-lento']]},
 'MISSIONS':{level:'MULTI-SOURCE GUIDE CROSS-CHECK',label:'قائمة أدلة وليست قاعدة لعب مكتملة',text:'بنية الفصول والأعداد مأخوذة من أدلة مستقلة. خطوات الحل والمكافآت والأهداف الاختيارية تحتاج مراجعة لكل مهمة على حدة.',links:[['PC Gamer','https://www.pcgamer.com/games/grand-theft-auto/gta-6-mission-list/'],['GTA 6 Codebook','https://gta6codebook.com/mission-list/']]},
 'GARAGE':{level:'OFFICIAL PROMOTIONAL REFERENCES',label:'نماذج مسماة وليست قائمة كاملة',text:'المركبات المعروضة أمثلة مسماة في مواد PlayStation الرسمية. الأسعار والإحصاءات ومواقع الظهور لم تُعمم دون دليل مستقل.',links:[['PlayStation GTA VI','https://www.playstation.com/en-us/games/grand-theft-auto-vi/']]},
 'WEAPONS':{level:'REFERENCE HUB / NOT EXHAUSTIVE',label:'فهرس قيد التوسعة',text:'لا نعرض هذه الصفحة كقائمة كاملة للأسلحة. أسماء النماذج والذخائر والإحصاءات ومواقع الالتقاط تحتاج مصادر منفصلة قبل إدراجها كسجلات.',links:[['دليل VI Field Guide','https://vifieldguide.com/']]},
 'MONEY':{level:'GUIDE TOPICS / PRICES REQUIRE CHECK',label:'معلومات مالية تتطلب تحققاً',text:'نميز بين طرق كسب المال العامة وبين الأسعار والمبالغ ومواقع الخزائن التي يجب إسنادها إلى دليل محدد ومحدث.',links:[['The VI Field Guide','https://vifieldguide.com/']]},
 'COLLECTIBLES':{level:'COLLECTION CATEGORIES / LOCATIONS PENDING',label:'الفئات ليست مواقع مؤكدة',text:'وجود فئة مقتنيات لا يثبت عدد عناصرها أو أماكنها. لن نضيف إحداثيات أو عدداً إجمالياً دون مرجع قابل للمراجعة.',links:[['The VI Field Guide','https://vifieldguide.com/']]},
 'STYLE LAB':{level:'OFFICIAL MEDIA REFERENCES',label:'مراجع صور رسمية + اكتشاف مجتمعي',text:'أسماء المواد المرئية من مكتبة Rockstar. حسابات المجتمع مثل TikTok مصادر اكتشاف فقط، ولا تثبت الموقع أو طريقة الفتح بمفردها.',links:[['Rockstar Media','https://www.rockstargames.com/VI/media'],['TikTok proksi74','https://www.tiktok.com/@proksi74']]},
 'ACTIVITIES':{level:'ACTIVITY HUB / SPOT DATA PENDING',label:'أنواع أنشطة لا تعني اكتمال مواقعها',text:'يجب توثيق كل نشاط بموقعه ومتطلباته وطريقة احتسابه في التقدم قبل تقديمه كدليل مكتمل.',links:[['The VI Field Guide','https://vifieldguide.com/']]},
 'COMPLETION':{level:'100% REQUIREMENTS / CROSS-CHECK',label:'قائمة إكمال تحتاج مطابقة',text:'نفرق بين نسبة إكمال اللعبة والتروفيات. لا نثبت متطلبات أو أعداداً نهائية إلا عند تطابق مصادر موثوقة.',links:[['The VI Field Guide','https://vifieldguide.com/'],['PowerPyx','https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/']]},
 'CHARACTERS':{level:'CHARACTER DIRECTORY / SOURCE ATTRIBUTION',label:'ملف الشخصيات',text:'نميز بين الشخصيات التي قدمتها Rockstar رسمياً وبين الأسماء والتفاصيل التي تظهر في أدلة المجتمع أو أحداث القصة.',links:[['Rockstar GTA VI','https://www.rockstargames.com/VI']]},
 'TROPHY ROOM':{level:'GUIDE CROSS-CHECKED',label:'قائمة تروفيات من أدلة مستقلة',text:'الأسماء والدرجات وشروط الفتح من أدلة تروفيات مستقلة. قد تتغير التفاصيل مع تحديثات اللعبة؛ راجع المصدر عند التخطيط لتروفي قابل للفوات.',links:[['PowerPyx','https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/'],['GTA Mapped','https://gtamapped.com/trophies']]}
};
const page=document.body.dataset.page;
const item=evidence[page];
const hero=document.querySelector('.page-hero');
if(!item||!hero||document.querySelector('.evidence-strip'))return;
const section=document.createElement('aside');
section.className='evidence-strip wrap';
section.setAttribute('aria-label','منهجية توثيق هذا القسم');
section.innerHTML='<div class="evidence-mark">SOURCE STANDARD / '+item.level+'</div><div><strong>'+item.label+'</strong><p>'+item.text+'</p><div class="evidence-links">'+item.links.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+label+' ↗</a>').join('')+'</div></div>';
hero.insertAdjacentElement('afterend',section);
})();