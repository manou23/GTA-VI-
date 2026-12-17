import test from "node:test";
import assert from "node:assert/strict";
import { bodyJson } from "../functions/_lib.js";

function requestWithStream(chunks, headers = { "content-type": "application/json" }) {
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    }
  });
  return new Request("https://example.test/api/test", { method: "POST", headers, body: stream, duplex: "half" });
}

test("bodyJson parses valid JSON without Content-Length", async () => {
  const request = requestWithStream(['{"ok":', "true}"]);
  assert.deepEqual(await bodyJson(request, 32), { ok: true });
});

test("bodyJson rejects an oversized streamed body before reading it all", async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    pull(controller) { controller.enqueue(new Uint8Array(16).fill(65)); },
    cancel() { cancelled = true; }
  });
  const request = new Request("https://example.test/api/test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: stream,
    duplex: "half"
  });
  await assert.rejects(() => bodyJson(request, 24), /حجم الطلب أكبر من المسموح/);
  assert.equal(cancelled, true);
});

test("bodyJson rejects malformed JSON", async () => {
  await assert.rejects(() => bodyJson(requestWithStream(["{bad}"]), 32), /صيغة JSON غير صحيحة/);
});

test("bodyJson rejects non-object JSON values", async () => {
  await assert.rejects(() => bodyJson(requestWithStream(["[]"]), 32), /صيغة البيانات غير صحيحة/);
});

test("bodyJson rejects non-JSON content types", async () => {
  const request = requestWithStream(["{}"], { "content-type": "text/plain" });
  await assert.rejects(() => bodyJson(request, 32), /نوع الطلب غير مدعوم/);
});
