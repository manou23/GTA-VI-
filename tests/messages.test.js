import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest, onRequestGet, onRequestPost } from '../functions/api/forum/messages.js';

const unavailable = { COMMUNITY_DB: null };

test('private inbox fails closed when the database binding is absent', async () => {
  const response = await onRequestGet({ request: new Request('https://forum.example/api/forum/messages'), env: unavailable });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, 'service_unavailable');
});

test('private message writes reject cross-origin requests before touching the database', async () => {
  const request = new Request('https://forum.example/api/forum/messages', {
    method: 'POST',
    headers: { origin: 'https://attacker.example', 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'start', username: 'someone' })
  });
  const response = await onRequestPost({ request, env: { COMMUNITY_DB: {} } });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error, 'origin_rejected');
});

test('private inbox requires an authenticated session', async () => {
  const request = new Request('https://forum.example/api/forum/messages');
  const response = await onRequestGet({ request, env: { COMMUNITY_DB: {} } });
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, 'authentication_required');
});

test('private messaging endpoint rejects unsupported methods', async () => {
  const response = await onRequest({ request: new Request('https://forum.example/api/forum/messages', { method: 'DELETE' }), env: unavailable });
  assert.equal(response.status, 405);
  assert.equal((await response.json()).error, 'method_not_allowed');
});
