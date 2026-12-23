-- Demo-only seed data for the isolated LEONIDA Preview environment.
-- All members are synthetic, clearly disclosed by forum_demo_members.
-- Password verifier values are deliberately non-authenticatable placeholders.
-- Never apply this seed to production or permit demo members to authenticate.

CREATE TABLE IF NOT EXISTS forum_demo_members (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  demo_label TEXT NOT NULL DEFAULT 'حساب تجريبي',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_forum_demo_members_user ON forum_demo_members(user_id);

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-01', 'leonida_demo_01', 'ليلى — عضوة تجريبية', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'PC', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-01', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-02', 'leonida_demo_02', 'عمر — عضو تجريبي', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'PlayStation', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-02', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-03', 'leonida_demo_03', 'ريان — عضو تجريبي', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'Xbox', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-03', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-04', 'leonida_demo_04', 'نور — عضوة تجريبية', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'PC', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-04', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-05', 'leonida_demo_05', 'آدم — عضو تجريبي', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'PlayStation', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-05', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-06', 'leonida_demo_06', 'سارة — عضوة تجريبية', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'Xbox', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-06', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-07', 'leonida_demo_07', 'ياسين — عضو تجريبي', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'PC', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-07', 'حساب تجريبي');

INSERT OR IGNORE INTO users (id, username, display_name, password_hash, password_salt, platform, bio, progress_public, status, created_at, updated_at)
 VALUES ('demo-user-08', 'leonida_demo_08', 'مريم — عضوة تجريبية', 'DEMO_DISABLED_NO_PASSWORD_LOGIN', 'DEMO_NO_AUTH_SALT', 'PlayStation', 'حساب توضيحي غير حقيقي لعرض تصميم المجتمع. لا يمكن تسجيل الدخول به.', 0, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

INSERT OR IGNORE INTO forum_demo_members (user_id, demo_label) VALUES ('demo-user-08', 'حساب تجريبي');

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-01', 'demo-user-01', id, 'هل تفضلون استكشاف المدينة أم التوجه مباشرة للمهمات؟', 'أحب أن أبدأ بالتجول وملاحظة تفاصيل العالم قبل التقدم في القصة. كيف تخططون لقضاء الساعات الأولى؟', 'published', 1, 111, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days') FROM forum_categories WHERE slug='general';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-01', 'demo-topic-01', 'demo-user-03', 'تجربة الاستكشاف تصنع انطباعاً أولياً أفضل عندي، خصوصاً إذا كان العالم مليئاً بالتفاصيل.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-02', 'demo-topic-01', 'demo-user-04', 'أتفق، لكن سأوازن بين التجول والتقدم في القصة حتى لا أفوت المحتوى.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-02', 'demo-user-02', id, 'ما الذي يجعل مجتمع اللعبة مفيداً فعلاً؟', 'أقترح أن نجمع هنا النصائح المؤكدة ونفصلها عن التوقعات، حتى يستفيد اللاعب الجديد ولا تضيع المعلومات بين الشائعات.', 'published', 0, 37, strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days') FROM forum_categories WHERE slug='general';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-03', 'demo-topic-02', 'demo-user-05', 'وجود مصادر وتصنيف للمعلومة سيجعل المنتدى مرجعاً أفضل من تجميع المنشورات فقط.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-04', 'demo-topic-02', 'demo-user-06', 'فكرة ممتازة، ويمكن تثبيت قواعد التوثيق في أعلى القسم.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-03', 'demo-user-04', id, 'كيف نناقش القصة دون حرق الأحداث؟', 'ما رأيكم بإنشاء وسم واضح للحرق، ووسم آخر للنظريات؟ أريد مساحة لتحليل الشخصيات من دون إفساد التجربة على الآخرين.', 'published', 0, 74, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days') FROM forum_categories WHERE slug='story';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-05', 'demo-topic-03', 'demo-user-08', 'وسم الحرق ضروري، وأفضل أن يكون عنوان الموضوع نفسه خالياً من التفاصيل الحساسة.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-06', 'demo-topic-03', 'demo-user-01', 'وأقترح إخفاء النص المحروق داخل تنسيق منفصل عندما ندعم هذه الميزة.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-04', 'demo-user-05', id, 'ما نوع تطور الشخصيات الذي تتمنونه؟', 'أفضل أن تكون قرارات الشخصيات مترابطة ولها نتائج، بدلاً من أن تكون مجرد مشاهد منفصلة. ما الذي يجعل كتابة الشخصيات مقنعة بالنسبة لكم؟', 'published', 0, 148, strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days') FROM forum_categories WHERE slug='story';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-07', 'demo-topic-04', 'demo-user-07', 'أحب الشخصيات التي تتغير مع التجارب، وليس فقط مع اختيارات اللاعب المباشرة.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-08', 'demo-topic-04', 'demo-user-08', 'الاستمرارية في الكتابة أهم شيء بالنسبة لي.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-05', 'demo-user-03', id, 'كيف نوثق اكتشافات خريطة ليونيدا؟', 'أقترح أن يرفق كل اكتشاف بوصف للمكان وطريقة الوصول إليه، مع تمييز ما تم التحقق منه داخل اللعبة عما هو مجرد توقع.', 'published', 0, 37, strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days') FROM forum_categories WHERE slug='world';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-09', 'demo-topic-05', 'demo-user-06', 'التوثيق بالصور والوصف أفضل من كتابة اسم مكان غير دقيق.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-10', 'demo-topic-05', 'demo-user-07', 'ويجب أن نضع علامة واضحـة إذا كانت الإحداثيات أو المعلومة غير مؤكدة.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-06', 'demo-user-06', id, 'ما التفاصيل البيئية التي تستحق التوثيق؟', 'اللافتات، المتاجر، حركة المرور وتغيرات الطقس كلها قد تصنع فارقاً. ما نوع التفاصيل التي تحبون جمعها ومقارنتها؟', 'published', 0, 74, strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days') FROM forum_categories WHERE slug='world';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-11', 'demo-topic-06', 'demo-user-02', 'التفاصيل الصغيرة قد تساعدنا على فهم العالم أكثر من الخرائط وحدها.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-12', 'demo-topic-06', 'demo-user-03', 'يمكن فتح موضوع مستقل لكل منطقة عندما تتوفر أدلة فعلية.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-07', 'demo-user-01', id, 'ما فئة المركبات التي ستجربونها أولاً؟', 'أنا أميل إلى السيارات الكلاسيكية والرياضية. سيكون جميلاً لو أنشأنا لاحقاً سجلاً لإعدادات التعديل مع صور قبل وبعد.', 'published', 0, 111, strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days') FROM forum_categories WHERE slug='vehicles';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-13', 'demo-topic-07', 'demo-user-03', 'قالب التعديل سيساعد على مقارنة الإعدادات بين اللاعبين.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-14', 'demo-topic-07', 'demo-user-04', 'وأتمنى أن نضيف لاحقاً معرضاً بصرياً لكل إعداد.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-08', 'demo-user-07', id, 'كيف ننظم مشاركات تعديلات السيارات؟', 'حتى تكون المقارنات مفيدة، ما رأيكم بقالب موحد يذكر نوع المركبة، الأجزاء المعدلة، الألوان، والتكلفة داخل اللعبة بعد التأكد منها؟', 'published', 0, 185, strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days') FROM forum_categories WHERE slug='vehicles';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-15', 'demo-topic-08', 'demo-user-02', 'من المهم ذكر ما إذا كانت القطعة أو المعلومة مؤكدة أم مجرد تصور.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-16', 'demo-topic-08', 'demo-user-03', 'سأستخدم القالب إذا أصبح متاحاً.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-09', 'demo-user-02', id, 'كيف نكتب دليلاً واضحاً للمهمات؟', 'أقترح أن يتضمن الدليل الهدف، المتطلبات، الخطوات التي تم اختبارها، والتنبيه إلى الحرق. لا نريد نشر خطوات غير مؤكدة.', 'published', 0, 148, strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days') FROM forum_categories WHERE slug='missions';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-17', 'demo-topic-09', 'demo-user-06', 'الخطوات المختبرة أفضل من أدلة طويلة مليئة بالتخمين.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-18', 'demo-topic-09', 'demo-user-07', 'مع تحديث الدليل إذا تغيرت الطريقة بعد اكتشاف جديد.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-10', 'demo-user-08', id, 'هل نحتاج قسماً مستقلاً للتحديات؟', 'يمكن أن نجمع التحديات التي يبتكرها اللاعبون، مع شروط واضحة وطريقة احتساب النتيجة، ونترك خانة لتوثيق المحاولة.', 'published', 0, 222, strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days') FROM forum_categories WHERE slug='missions';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-19', 'demo-topic-10', 'demo-user-02', 'التحديات المجتمعية قد تجعل المنتدى مفيداً بعد إنهاء القصة أيضاً.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-20', 'demo-topic-10', 'demo-user-03', 'لنحدد قواعد عادلة حتى لا تعتمد النتيجة على اختلاف المنصات.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-11', 'demo-user-04', id, 'ما أفضل طريقة لتنظيم الأسئلة المتكررة؟', 'لنضع إجابة مختصرة ومحدثة لكل سؤال متكرر، ثم نربطها بموضوع تفصيلي. هكذا لا نعيد نفس النقاش كل مرة.', 'published', 0, 259, strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days') FROM forum_categories WHERE slug='help';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-21', 'demo-topic-11', 'demo-user-07', 'الأسئلة المتكررة تحتاج مراجعة دورية حتى لا تصبح الإجابات قديمة.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-22', 'demo-topic-11', 'demo-user-08', 'ومن المفيد أن نربط كل إجابة بالمصدر أو التجربة التي تدعمها.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-12', 'demo-user-03', id, 'كيف أميز المعلومة الرسمية من الإشاعة؟', 'أقترح إضافة مصدر وتاريخ لكل معلومة، مع تصنيف: رسمي، مؤكد داخل اللعبة، أو غير مؤكد. هل لديكم اقتراحات أخرى؟', 'published', 0, 296, strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 days') FROM forum_categories WHERE slug='help';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-23', 'demo-topic-12', 'demo-user-07', 'التاريخ مهم جداً، فقد تتغير التفاصيل قبل الإصدار أو بعد التحديثات.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-24', 'demo-topic-12', 'demo-user-08', 'التصنيفات الثلاثة واضحة وسهلة الفهم.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-0 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-13', 'demo-user-05', id, 'شاركوا لقطاتكم مع وصف واضح', 'عندما يبدأ اللاعبون بمشاركة الصور والفيديو، من المفيد ذكر المنصة وإعدادات الالتقاط والسياق، مع احترام حقوق أصحاب المحتوى.', 'published', 0, 74, strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days') FROM forum_categories WHERE slug='media';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-25', 'demo-topic-13', 'demo-user-07', 'أؤيد ذكر صاحب الصورة والمنصة، وعدم إعادة نشر أي محتوى دون إذن.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-26', 'demo-topic-13', 'demo-user-08', 'ويمكن إضافة وصف نصي ليسهل البحث عن اللقطة.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'));

INSERT OR IGNORE INTO forum_topics (id,user_id,category_id,title,body,status,is_pinned,views_count,created_at,updated_at,last_activity_at)
 SELECT 'demo-topic-14', 'demo-user-06', id, 'فكرة لأرشيف صور المجتمع', 'ما رأيكم بتجميع الصور حسب المناطق والمركبات واللحظات الطريفة؟ يجب أن تكون المشاركات أصلية أو مأذوناً بمشاركتها.', 'published', 0, 37, strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days') FROM forum_categories WHERE slug='media';

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-27', 'demo-topic-14', 'demo-user-01', 'التصنيف حسب الموضوع سيجعل الأرشيف أسهل في التصفح.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 days'));

INSERT OR IGNORE INTO forum_replies (id,topic_id,user_id,body,status,created_at,updated_at)
  VALUES ('demo-reply-28', 'demo-topic-14', 'demo-user-02', 'لنبدأ بالصور الأصلية التي يرفعها أعضاء المجتمع.', 'published', strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'), strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 days'));
