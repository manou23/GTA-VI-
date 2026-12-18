-- Additive LEONIDA forum hierarchy and Preview auth throttling.
-- Does not alter existing users or sessions and contains no seed member credentials.
ALTER TABLE forum_categories ADD COLUMN parent_id INTEGER REFERENCES forum_categories(id) ON DELETE SET NULL;

INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'general-chat','الدردشة العامة','مساحة مفتوحة للأحاديث اليومية بين اللاعبين',11,id FROM forum_categories WHERE slug='general';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'community-news','أخبار المجتمع','أخبار وتحديثات مجتمع اللاعبين',12,id FROM forum_categories WHERE slug='general';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'story-theories','نظريات القصة','تحليلات وتوقعات مع تمييز المعلومات المؤكدة',21,id FROM forum_categories WHERE slug='story';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'characters','الشخصيات والعلاقات','نقاشات الشخصيات وتطورها وعلاقاتها',22,id FROM forum_categories WHERE slug='story';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'map-locations','الخريطة والمناطق','مواقع المدن والمناطق والمعالم',31,id FROM forum_categories WHERE slug='world';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'secrets-discoveries','الأسرار والاكتشافات','الأماكن المخفية والأسرار والاكتشافات',32,id FROM forum_categories WHERE slug='world';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'vehicle-showcase','معرض المركبات','عرض المركبات المفضلة والنماذج',41,id FROM forum_categories WHERE slug='vehicles';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'vehicle-customization','التعديل والتخصيص','إعدادات وتعديلات المركبات',42,id FROM forum_categories WHERE slug='vehicles';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'story-missions','مهمات القصة','نقاشات المهمات والحلول',51,id FROM forum_categories WHERE slug='missions';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'challenges-activities','التحديات والأنشطة','التحديات والأنشطة الجانبية',52,id FROM forum_categories WHERE slug='missions';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'beginner-help','مساعدة المبتدئين','أسئلة البداية والإرشادات الأساسية',61,id FROM forum_categories WHERE slug='help';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'technical-support','الدعم التقني','مشكلات الأداء والإعدادات والحلول',62,id FROM forum_categories WHERE slug='help';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'screenshots-gallery','معرض الصور','لقطات الشاشة والمشاهد المميزة',71,id FROM forum_categories WHERE slug='media';
INSERT OR IGNORE INTO forum_categories (slug,name_ar,description_ar,sort_order,parent_id)
 SELECT 'video-clips','مقاطع الفيديو','مقاطع اللعب واللحظات المميزة',72,id FROM forum_categories WHERE slug='media';

CREATE INDEX IF NOT EXISTS idx_forum_categories_parent_sort ON forum_categories(parent_id,sort_order);
CREATE TABLE IF NOT EXISTS forum_auth_rate_limits (
  key_hash TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0)
);
CREATE INDEX IF NOT EXISTS idx_forum_auth_rate_limits_window ON forum_auth_rate_limits(window_started_at);
