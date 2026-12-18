-- Additive forum schema for the existing leonida-community-preview D1 database.
-- Reuses the existing users and sessions tables; never recreates or alters them.

CREATE TABLE IF NOT EXISTS forum_member_roles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS forum_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_ar TEXT NOT NULL,
  description_ar TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS forum_topics (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  category_id INTEGER NOT NULL REFERENCES forum_categories(id) ON DELETE RESTRICT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 4 AND 110),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 12000),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden', 'locked', 'removed')),
  is_pinned INTEGER NOT NULL DEFAULT 0 CHECK (is_pinned IN (0, 1)),
  views_count INTEGER NOT NULL DEFAULT 0 CHECK (views_count >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  last_activity_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS forum_replies (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES forum_topics(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  quoted_reply_id TEXT REFERENCES forum_replies(id) ON DELETE SET NULL,
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 8000),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden', 'removed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS forum_topic_likes (
  topic_id TEXT NOT NULL REFERENCES forum_topics(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (topic_id, user_id)
);

CREATE TABLE IF NOT EXISTS forum_reply_likes (
  reply_id TEXT NOT NULL REFERENCES forum_replies(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (reply_id, user_id)
);

CREATE TABLE IF NOT EXISTS forum_conversations (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS forum_conversation_members (
  conversation_id TEXT NOT NULL REFERENCES forum_conversations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  last_read_at TEXT,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS forum_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES forum_conversations(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 4000),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS forum_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('reply', 'mention', 'like', 'message', 'moderation')),
  topic_id TEXT REFERENCES forum_topics(id) ON DELETE CASCADE,
  reply_id TEXT REFERENCES forum_replies(id) ON DELETE CASCADE,
  message_id TEXT REFERENCES forum_messages(id) ON DELETE CASCADE,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS forum_reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  target_type TEXT NOT NULL CHECK (target_type IN ('topic', 'reply', 'message', 'user')),
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (length(reason) BETWEEN 5 AND 1000),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  resolved_at TEXT
);

CREATE TABLE IF NOT EXISTS forum_moderation_actions (
  id TEXT PRIMARY KEY,
  moderator_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'topic', 'reply', 'message')),
  target_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('warn', 'hide', 'restore', 'lock', 'pin', 'unpin', 'suspend', 'unsuspend', 'remove')),
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS forum_reputation_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  points INTEGER NOT NULL CHECK (points BETWEEN -100 AND 100),
  reason TEXT NOT NULL,
  topic_id TEXT REFERENCES forum_topics(id) ON DELETE SET NULL,
  reply_id TEXT REFERENCES forum_replies(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_forum_roles_role ON forum_member_roles(role);
CREATE INDEX IF NOT EXISTS idx_forum_topics_category_activity ON forum_topics(category_id, status, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_forum_topics_user_created ON forum_topics(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_forum_replies_topic_created ON forum_replies(topic_id, status, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_forum_notifications_user_unread ON forum_notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_forum_reports_status_created ON forum_reports(status, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_forum_messages_conversation_created ON forum_messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_forum_reputation_user_created ON forum_reputation_events(user_id, created_at DESC);

INSERT OR IGNORE INTO forum_categories (slug, name_ar, description_ar, sort_order) VALUES
  ('general', 'ساحة اللاعبين', 'نقاشات عامة حول اللعبة والمجتمع', 1),
  ('story', 'القصة والشخصيات', 'تحليلات القصة والشخصيات والنظريات', 2),
  ('world', 'عالم ليونيدا', 'المناطق والاستكشاف والاكتشافات', 3),
  ('vehicles', 'المركبات والتعديل', 'المركبات والتخصيص والإعدادات', 4),
  ('missions', 'المهمات والتحديات', 'المهمات والإنجازات والتحديات', 5),
  ('help', 'المساعدة والأسئلة', 'أسئلة اللاعبين ومساعدة المبتدئين', 6),
  ('media', 'الصور والفيديو', 'مشاركة الوسائط واللقطات الموثقة', 7);
