# LEONIDA — Product goals and delivery plan

## Product vision
مرجع عربي أولاً لـ GTA VI يساعد اللاعب على الاستكشاف والتخطيط والتوثيق والتفاعل، وليس مجرد مجموعة صفحات معلومات.

## Product pillars
1. **Knowledge base:** مناطق، شخصيات، مهمات، مركبات، أسلحة، أنشطة، مقتنيات، ملابس، تروفيات وإكمال اللعبة.
2. **Interactive Leonida atlas:** خريطة قابلة للبحث والتصفية، مع مصادر وإحداثيات موثقة وحالة ثقة لكل نقطة.
3. **Player identity:** حسابات آمنة، ملف لاعب، قوائم متابعة، تقدم ومزامنة عبر الأجهزة.
4. **Community intelligence:** اكتشافات وصور/روابط ومناقشات وإبلاغات ومراجعة قبل النشر العام.
5. **Customization studios:** عارض مركبات وشخصيات ثلاثي الأبعاد؛ أجزاء منفصلة قابلة للتعديل، أصول مرخصة، rigging وحركات فعلية واختبار توافق.
6. **Editorial quality:** أدلة عربية دقيقة، مصادر أولية، سجل تحديثات، تمييز المؤكد من غير المؤكد.

## Delivery sequence
### Phase 0 — Foundation
- Clean Vite project, responsive RTL design system, CI build, accessibility and performance baseline.
- Define data contracts and source/verification metadata.

### Phase 1 — Core guide
- Information architecture and reusable page templates.
- Search, filters, source cards, update timestamps and verified content model.

### Phase 2 — Interactive map
- Map engine, region layers, filters, saved places and evidence states.
- No invented coordinates; every point references evidence.

### Phase 3 — Player and community
- Cloudflare Pages Functions, D1 schema, secure sessions, rate limits, moderation and privacy controls.
- Apply migrations only after schema review and environment verification.

### Phase 4 — 3D studios
- Select CC0/appropriately licensed assets with direct downloadable files.
- Validate file loading, CORS, mesh names, material slots, skeleton, animation clips and mobile performance.
- Build part-level customization and save/share builds only after end-to-end tests.

### Phase 5 — Release hardening
- Browser tests, accessibility, security, performance, backups and deployment verification.

## Definition of done
A feature is complete only when its intended interaction is demonstrated in a real browser, errors are handled, mobile layout is checked, and production deployment is verified. A successful build alone is not proof of feature functionality.

## Trust labels
- **Officially confirmed:** supported by Rockstar/official platform material.
- **Observed:** directly visible in an attributable media source, without claiming unseen mechanics.
- **Community-reported:** player evidence, pending independent verification.
- **Unverified:** collected lead; not presented as fact.
