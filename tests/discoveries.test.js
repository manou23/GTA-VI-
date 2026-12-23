import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDiscovery, onRequest } from '../functions/api/player/discoveries.js';

test('discovery validation accepts bounded private field notes', () => {
  const item = validateDiscovery({
    id: '8d31cce2-3e4a-4f2b-9f3a-9c2e',
    title: 'موقع يستحق المراجعة',
    category: 'location',
    status: 'observed',
    notes: 'شوهد في مقطع واضح، لكن الإحداثيات غير مؤكدة.',
    evidence: 'https://example.com/evidence',
    created: '2026-12-22T12:00:00.000Z'
  });
  assert.equal(item.title, 'موقع يستحق المراجعة');
  assert.equal(item.status, 'observed');
  assert.equal(item.evidence, 'https://example.com/evidence');
});

test('discovery validation rejects unsafe URLs, invalid states, and oversized notes', () => {
  const base = { id:'8d31cce2-3e4a-4f2b-9f3a-9c2e', title:'ملاحظة', category:'location', status:'unverified', notes:'' };
  assert.equal(validateDiscovery({...base, evidence:'javascript:alert(1)'}), null);
  assert.equal(validateDiscovery({...base, status:'admin-approved'}), null);
  assert.equal(validateDiscovery({...base, notes:'x'.repeat(1201)}), null);
  assert.equal(validateDiscovery({...base, title:'x'}), null);
});

test('discovery API rejects unsupported methods', async () => {
  const response = await onRequest({ request:new Request('https://leonida.example/api/player/discoveries',{method:'PUT'}), env:{} });
  assert.equal(response.status, 405);
});
