import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(new URL("../supabase/migrations/20261218000100_player_platform.sql", import.meta.url), "utf8");

test("every player-facing table has row level security enabled", () => {
  for (const table of [
    "profiles", "player_progress", "achievement_catalog", "player_achievements",
    "discoveries", "comments", "likes", "reports"
  ]) {
    assert.match(sql, new RegExp("alter table public\\." + table + " enable row level security", "i"), table);
  }
});

test("progress writes are revision checked and not directly granted to clients", () => {
  assert.match(sql, /save_player_progress[\\s\\S]*p_expected_revision/);
  assert.match(sql, /where current_progress\\.revision = p_expected_revision/);
  assert.match(sql, /revoke insert, update, delete on public\\.player_progress from anon, authenticated/i);
});

test("admin membership cannot be edited by ordinary client roles", () => {
  assert.match(sql, /revoke all on private\\.admin_users from anon, authenticated/i);
  assert.match(sql, /grant all on private\\.admin_users to service_role/i);
  assert.match(sql, /create or replace function private\\.is_admin\\(\\)/i);
});

test("uploads are restricted by bucket size and MIME type", () => {
  assert.match(sql, /'discovery-media', 'discovery-media', true, 8388608/);
  assert.match(sql, /image\\/jpeg.*image\\/png.*image\\/webp/);
  assert.match(sql, /storage\\.foldername\\(name\\)/);
});

test("server-side daily limits exist for posts, reports, and comments", () => {
  for (const trigger of ["discoveries_daily_limit", "reports_daily_limit", "comments_daily_limit"]) {
    assert.match(sql, new RegExp("create trigger " + trigger, "i"), trigger);
  }
});
