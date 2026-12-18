import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, requireSameOrigin, sessionCookie, readCookie, sha256 } from '../functions/_lib/auth.js';

test('password hashes are salted, versioned, and verifiable', async () => {
  const first = await hashPassword('correct horse battery staple 42');
  const second = await hashPassword('correct horse battery staple 42');
  assert.match(first.encoded, /^pbkdf2-sha256\$600000\$/);
  assert.notEqual(first.encoded, second.encoded);
  assert.equal(await verifyPassword('correct horse battery staple 42', first.encoded), true);
  assert.equal(await verifyPassword('wrong password', first.encoded), false);
  assert.equal(await verifyPassword('anything', 'legacy-unknown-format'), false);
});

test('mutating requests require an exact same-origin Origin header', () => {
  assert.equal(requireSameOrigin(new Request('https://forum.example/api/auth/register', { headers: { origin: 'https://forum.example' } })), true);
  assert.equal(requireSameOrigin(new Request('https://forum.example/api/auth/register', { headers: { origin: 'https://attacker.example' } })), false);
  assert.equal(requireSameOrigin(new Request('https://forum.example/api/auth/register')), false);
});

test('session cookie is host-only, secure, and HttpOnly', () => {
  const cookie = sessionCookie('opaque-token');
  assert.match(cookie, /^__Host-leonida_session=opaque-token;/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\//);
});

test('session token is read from the dedicated cookie only', () => {
  const request = new Request('https://forum.example/', { headers: { cookie: 'theme=dark; __Host-leonida_session=abc123; lang=ar' } });
  assert.equal(readCookie(request), 'abc123');
  assert.equal(readCookie(new Request('https://forum.example/', { headers: { cookie: 'other=value' } })), '');
});

test('SHA-256 token digests have a fixed 64-character hexadecimal form', async () => {
  assert.match(await sha256('test-token'), /^[a-f0-9]{64}$/);
});
