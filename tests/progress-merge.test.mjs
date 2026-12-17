import test from "node:test";
import assert from "node:assert/strict";
import { resolveProgress } from "../scripts/progress-merge.mjs";

test("remote wins when its revision is newer", () => {
  assert.deepEqual(
    resolveProgress({ completed: false, updatedAt: "2026-12-17T10:00:00.000Z" }, { completed: true, updated_at: "2026-12-17T10:01:00.000Z" }),
    { completed: true, updatedAt: "2026-12-17T10:01:00.000Z", source: "remote" }
  );
});

test("local wins when its revision is newer, including an unchecked state", () => {
  assert.deepEqual(
    resolveProgress({ completed: false, updatedAt: "2026-12-17T10:02:00.000Z" }, { completed: true, updated_at: "2026-12-17T10:01:00.000Z" }),
    { completed: false, updatedAt: "2026-12-17T10:02:00.000Z", source: "local" }
  );
});

test("local-only progress is retained for upload", () => {
  assert.deepEqual(
    resolveProgress({ completed: true, updatedAt: "2026-12-17T10:00:00.000Z" }, null),
    { completed: true, updatedAt: "2026-12-17T10:00:00.000Z", source: "local" }
  );
});

test("remote-only progress is adopted", () => {
  assert.deepEqual(
    resolveProgress(null, { completed: false, updated_at: "2026-12-17T10:00:00.000Z" }),
    { completed: false, updatedAt: "2026-12-17T10:00:00.000Z", source: "remote" }
  );
});

test("remote wins equal timestamps deterministically", () => {
  assert.equal(
    resolveProgress({ completed: false, updatedAt: "2026-12-17T10:00:00.000Z" }, { completed: true, updated_at: "2026-12-17T10:00:00.000Z" }).completed,
    true
  );
});

test("legacy local progress without a timestamp does not overwrite a server revision", () => {
  assert.equal(
    resolveProgress({ completed: true, updatedAt: "1970-01-01T00:00:00.000Z" }, { completed: false, updated_at: "2026-12-17T10:00:00.000Z" }).completed,
    false
  );
});
