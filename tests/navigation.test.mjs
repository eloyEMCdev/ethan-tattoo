import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const routes = ['estudio', 'proceso', 'disponibles', 'preguntas-frecuentes', 'contacto', 'aviso-legal', 'privacidad', 'cookies'];
test('all interior pages are reachable from the homepage and link back', () => {
  const home = readFileSync('dist/index.html', 'utf8');
  for (const route of routes) {
    assert.ok(home.includes(`href="/${route}/"`), route);
    const page = readFileSync(`dist/${route}/index.html`, 'utf8');
    assert.match(page, /href="\/"/);
    assert.equal((page.match(/<h1\b/g) || []).length, 1, route);
    assert.match(page, /<html lang="es"/);
  }
});
