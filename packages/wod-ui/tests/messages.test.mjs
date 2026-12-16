import test from 'node:test';
import assert from 'node:assert/strict';
import { messages, resolveLanguage, translate } from '../src/messages.ts';

test('French locales use French and other languages fall back to English', () => {
  for (const locale of ['fr', 'fr-FR', 'fr_CA']) assert.equal(resolveLanguage(locale), 'fr');
  for (const locale of ['en', 'de', null, undefined]) assert.equal(resolveLanguage(locale), 'en');
});

test('both translations have the same interpolation fields', () => {
  const fields = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  for (const [key, [en, fr]] of Object.entries(messages)) {
    assert.ok(en && fr, key);
    assert.deepEqual(fields(en), fields(fr), key);
  }
  assert.equal(translate('fr', 'timer.round', { round: 2, total: 8 }), 'TOUR 2 / 8');
  assert.equal(translate('en', 'timer.round', { round: 2, total: 8 }), 'ROUND 2 / 8');
});
