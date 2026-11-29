import assert from 'node:assert/strict';
import test from 'node:test';
import { messages, resolveLanguage } from '../lib/i18n.mjs';

test('Ogni lingua contiene tutte le etichette', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'es', 'it']);
  for (const catalog of Object.values(messages)) {
    assert.deepEqual(Object.keys(catalog).sort(), Object.keys(messages.it).sort());
    for (const value of Object.values(catalog)) assert.ok(value.trim());
  }
});
test('Preferenza esplicita, pesi del browser, varianti regionali e fallback', () => {
  assert.equal(resolveLanguage('es', 'en-US'), 'es');
  assert.equal(resolveLanguage(null, 'fr,en-GB;q=0.7,es-MX;q=0.9'), 'es');
  assert.equal(resolveLanguage(null, 'en;q=0,de'), 'it');
});
