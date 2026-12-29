// Old studio short names keep working after a rename.
import test from 'node:test';
import assert from 'node:assert/strict';
import { movedStudio, RENAMED_STUDIOS, isShortName } from '../share/routes.mjs';

test('an old short name leads to the new one, for the studio and its classes', () => {
  assert.equal(movedStudio('/zafir'), '/zafir-monsef');
  assert.equal(movedStudio('/Zafir/'), '/zafir-monsef');
  assert.equal(movedStudio('/zafir/morning-flow'), '/zafir-monsef/morning-flow');
});

test('other addresses are left alone', () => {
  for (const p of ['/', '/zafir-monsef', '/zafir-batroun', '/zafir-monsef/morning-flow', '/explore/', '/classes/yoga-beirut', '/class/zafir', '/constructor', '/zafir/a/b']) {
    assert.equal(movedStudio(p), null, p);
  }
});

test('new names are valid and never lead to another old name', () => {
  for (const to of Object.values(RENAMED_STUDIOS)) {
    assert.ok(isShortName(to));
    assert.ok(!Object.hasOwn(RENAMED_STUDIOS, to));
  }
});
