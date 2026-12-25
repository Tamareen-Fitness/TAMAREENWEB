// Class names link to the lasting weekly page; Book keeps the exact date.
import test from 'node:test';
import assert from 'node:assert/strict';
import { toTonightData, renderTonight } from '../share/tonight.mjs';
import { classSharePath } from '../share/routes.mjs';

const NOW = Date.parse('2026-12-17T08:00:00Z');
const at = (h) => new Date(NOW + h * 3600_000).toISOString();
const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const C = '33333333-3333-4333-8333-333333333333';
const page = () => {
  const data = toTonightData({
    classes: [
      { uuid: A, name: 'Sweat & Tone', startTime: at(4), gymId: 's1', credits: 34 },
      { uuid: B, name: 'Full Moon Night', startTime: at(5), gymId: 's1', credits: 50, isEvent: true },
      { uuid: C, name: 'Morning Flow', startTime: at(6), gymId: 's2', credits: 40 },
    ],
    studios: [{ uuid: 's1', name: 'Vélo Beirut', slug: 'velo-beirut' }, { uuid: 's2', name: 'No Short Name' }],
  }, NOW);
  return renderTonight(data, NOW, {});
};

test('a class name opens its weekly page and Book opens the exact date', () => {
  const html = page();
  assert.match(html, /<a class="nm" href="\/velo-beirut\/sweat-and-tone">/);
  assert.ok(html.includes(`<a class="btn" href="${classSharePath(A)}" rel="nofollow"`));
  assert.ok(!html.includes(`<a class="nm" href="${classSharePath(A)}"`));
});

test('events and studios without a short name keep their own page, open to search engines', () => {
  const html = page();
  for (const id of [B, C]) {
    assert.ok(html.includes(`<a class="nm" href="${classSharePath(id)}"`));
    assert.ok(html.includes(`<a class="btn" href="${classSharePath(id)}" aria-label`));
  }
});
