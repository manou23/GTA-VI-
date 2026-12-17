import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/_middleware.js";

test("community API returns a clear 503 when the database binding is absent", async () => {
  const response = await onRequest({
    request: new Request("https://example.test/api/posts"),
    env: {},
    next: () => { throw new Error("next should not run without the database"); }
  });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), {
    error: "خدمات المجتمع غير مفعّلة في بيئة الإنتاج حالياً.",
    code: "community_unavailable"
  });
});

test("health endpoint bypasses the database gate so it can report readiness", async () => {
  let called = false;
  const response = await onRequest({
    request: new Request("https://example.test/api/health"),
    env: {},
    next: () => { called = true; return new Response("health"); }
  });
  assert.equal(called, true);
  assert.equal(await response.text(), "health");
});

test("community API continues when a database binding exists", async () => {
  let called = false;
  const response = await onRequest({
    request: new Request("https://example.test/api/posts"),
    env: { COMMUNITY_DB: {} },
    next: () => { called = true; return new Response("ok"); }
  });
  assert.equal(called, true);
  assert.equal(await response.text(), "ok");
});
