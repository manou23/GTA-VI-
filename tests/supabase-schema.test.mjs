import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(new URL("../supabase/migrations/20261218000100_player_platform.sql", import.meta.url), "utf8");

test("every player-facing table has row level security enabled", () => {
  for (const table of [
    "profiles", "player_progress", "achievement_catalog", "player_achievements",
    "discoveries", "comments", "likes", "reports"
  ]) {
    assert.ok(sql.includes("alter table public." + table + " enable row level security"), table);
  }
});

test("progress writes use revision checks and are not directly granted to clients", () => {
  assert.ok(sql.includes("save_player_progress"));
  assert.ok(sql.includes("p_expected_revision"));
  assert.ok(sql.includes("where current_progress.revision = p_expected_revision"));
  assert.ok(sql.includes("revoke all on public.profiles, public.player_progress"));
});

test("admin membership cannot be edited by ordinary client roles", () => {
  assert.ok(sql.includes("revoke all on private.admin_users from anon, authenticated"));
  assert.ok(sql.includes("grant all on private.admin_users to service_role"));
  assert.ok(sql.includes("create or replace function private.is_admin()"));
  assert.ok(sql.includes("create policy discoveries_admin_manage"));
  assert.ok(sql.includes("create policy comments_admin_manage"));
  assert.ok(sql.includes("create policy reports_admin_update"));
  assert.ok(sql.includes("and status = 'open'"));
  assert.ok(sql.includes("and reviewed_at is null"));
});

test("uploads are restricted by bucket size, MIME type, and owner folder", () => {
  assert.ok(sql.includes("'discovery-media', 'discovery-media', true, 8388608"));
  assert.ok(sql.includes("'image/jpeg'") && sql.includes("'image/png'") && sql.includes("'image/webp'"));
  assert.ok(sql.includes("storage.foldername(name)"));
});

test("server-side daily limits use an immutable event ledger", () => {
  assert.ok(sql.includes("private.player_write_events"));
  assert.ok(sql.includes("create table if not exists private.player_write_events"));
  assert.ok(sql.includes("revoke all on private.player_write_events from public, anon, authenticated"));
  for (const trigger of ["discoveries_daily_limit", "reports_daily_limit", "comments_daily_limit"]) {
    assert.ok(sql.includes("create trigger " + trigger), trigger);
  }
});


test("client grants protect system columns and moderation fields", () => {
  assert.ok(sql.includes("revoke all on public.profiles, public.player_progress"));
  assert.ok(sql.includes("grant update (title, body, image_path, region, location_label, latitude, longitude)"));
  assert.ok(sql.includes("grant update (body) on public.comments to authenticated"));
  assert.ok(sql.includes("grant insert (discovery_id, reporter_id, reason)"));
  assert.ok(sql.includes("grant insert (user_id, discovery_id) on public.likes"));
});

test("comment edits remain attached to published discoveries", () => {
  const start = sql.indexOf("create policy comments_update_self");
  const end = sql.indexOf(";", start);
  assert.ok(start >= 0 && end > start);
  const policy = sql.slice(start, end);
  assert.ok(policy.includes("d.status = 'published'"));
});


test("discovery media paths are bound to the author and reject traversal", () => {
  assert.ok(sql.includes("constraint discoveries_image_owner_path"));
  assert.ok(sql.includes("split_part(image_path, '/', 1) = user_id::text"));
  assert.ok(sql.includes("image_path !~ '(^/|\\\\.\\\\.|[?#])'"));
});

test("reports can only target published discoveries", () => {
  const start = sql.indexOf("create policy reports_insert_self");
  const end = sql.indexOf(";", start);
  assert.ok(start >= 0 && end > start);
  assert.ok(sql.slice(start, end).includes("d.status = 'published'"));
});
