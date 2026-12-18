# LEONIDA — GTA VI Field Guide

مشروع مستقل لبناء مرجع عربي موثّق وتفاعلي للعبة Grand Theft Auto VI.

## التقنية
- Vite + JavaScript modules للواجهة متعددة الصفحات.
- Cloudflare Pages للنشر.
- Cloudflare Pages Functions + D1 للواجهات الخلفية عند تفعيلها.
- Three.js للاستوديوهات ثلاثية الأبعاد بعد اعتماد أصول مرخّصة واختبارها فعلياً.

## التطوير
```bash
npm install
npm run dev
npm run build
npm run preview
```

## قواعد المشروع
1. لا تُختلق مواقع أو مهمات أو خصائص أو أرقام داخل اللعبة.
2. كل معلومة لها مصدر وحالة تحقق وتاريخ مراجعة.
3. افصل المحتوى الرسمي عن استنتاجات المجتمع.
4. لا تعرض ميزة حسابات أو مزامنة أو 3D على أنها تعمل قبل اختبارها في المتصفح والإنتاج.
5. لا تستخدم أصولاً غير مرخّصة أو توحي بأنها أصول GTA VI الأصلية.

## النشر
Cloudflare Pages: Build command `npm run build`, output directory `dist`.
