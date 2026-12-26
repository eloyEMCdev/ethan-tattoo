import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const route of ['estudio', 'proceso', 'disponibles', 'preguntas-frecuentes', 'contacto']) {
  test(`${route} uses the shared layout and offers a booking path`, () => {
    const source = readFileSync(`src/pages/${route}.astro`, 'utf8');
    assert.match(source, /import Page from '\.\.\/layouts\/Page\.astro'/);
    assert.match(source, /<Page title="[^"]+" description="[^"]+" eyebrow="[^"]+">/);
    assert.match(source, /<h2>/);
    assert.match(source, /https:\/\/wa\.me\/34744718291/);
    assert.doesNotMatch(source, /<h1\b|<iframe\b/);
  });
}
