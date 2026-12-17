PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY,
 username TEXT NOT NULL COLLATE NOCASE UNIQUE,
 display_name TEXT NOT NULL,
 password_hash TEXT NOT NULL,
 password_salt TEXT NOT NULL,
 platform TEXT NOT NULL DEFAULT '',
 bio TEXT NOT NULL DEFAULT '',
 progress_public INTEGER NOT NULL DEFAULT 0 CHECK(progress_public IN (0,1)),
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended')),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE,
 expires_at TEXT NOT NULL,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS auth_events (
 id TEXT PRIMARY KEY,
 scope TEXT NOT NULL,
 key_hash TEXT NOT NULL,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_events_lookup_idx ON auth_events(scope,key_hash,created_at);
CREATE TABLE IF NOT EXISTS progress (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item_key TEXT NOT NULL,
 category TEXT NOT NULL,
 completed INTEGER NOT NULL CHECK(completed IN (0,1)),
 updated_at TEXT NOT NULL,
 PRIMARY KEY(user_id,item_key)
);
CREATE INDEX IF NOT EXISTS progress_user_category_idx ON progress(user_id,category);
CREATE TABLE IF NOT EXISTS posts (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('outfit','discovery','exploration')),
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 image_url TEXT,
 status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','hidden','removed')),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS posts_feed_idx ON posts(status,created_at DESC);
CREATE INDEX IF NOT EXISTS posts_user_idx ON posts(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS post_likes (
 id TEXT PRIMARY KEY,
 post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at TEXT NOT NULL,
 UNIQUE(post_id,user_id)
);
CREATE TABLE IF NOT EXISTS post_comments (
 id TEXT PRIMARY KEY,
 post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 body TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'visible' CHECK(status IN ('visible','hidden','removed')),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS comments_post_idx ON post_comments(post_id,status,created_at);
CREATE TABLE IF NOT EXISTS post_reports (
 id TEXT PRIMARY KEY,
 post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 reason TEXT NOT NULL,
 created_at TEXT NOT NULL,
 UNIQUE(post_id,user_id)
);