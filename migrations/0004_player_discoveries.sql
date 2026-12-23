-- Member-owned field notes. Each record is private to its creator.
-- Apply to the Preview D1 database only after reviewing the migration.
CREATE TABLE IF NOT EXISTS player_discoveries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 2 AND 90),
  category TEXT NOT NULL CHECK (category IN ('location','vehicle','character','mission','collectible','other')),
  status TEXT NOT NULL DEFAULT 'unverified' CHECK (status IN ('unverified','observed','confirmed')),
  notes TEXT NOT NULL DEFAULT '' CHECK (length(notes) <= 1200),
  evidence TEXT NOT NULL DEFAULT '' CHECK (length(evidence) <= 500),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_player_discoveries_owner_created
  ON player_discoveries(user_id, created_at DESC);
