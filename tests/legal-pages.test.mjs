import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const [route, phrases] of Object.entries({
  'aviso-legal': ['provisional', 'responsable', 'enlaces externos'],
  privacidad: ['provisional', 'WhatsApp', 'derechos'],
  cookies: ['provisional', 'cookies opcionales', 'servicios externos'],
})) {
  test(`${route} uses the shared layout and explains the preview`, () => {
    const source = readFileSync(`src/pages/${route}.astro`, 'utf8');
    assert.match(source, /import Page from '\.\.\/layouts\/Page\.astro'/);
    assert.match(source, /<Page title="[^"]+" description="[^"]+" eyebrow="[^"]+">/);
    assert.doesNotMatch(source, /<h1\b/i);
    for (const phrase of phrases) assert.ok(source.includes(phrase), phrase);
  });
}
