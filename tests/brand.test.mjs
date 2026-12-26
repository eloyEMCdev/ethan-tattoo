import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('homepage footer shows the signature instead of the old text mark', () => {
  const footer = readFileSync('dist/index.html', 'utf8').match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)[1];
  assert.match(footer, /<img\b[^>]*src="\/brand\/ethan-martinez\.png"/);
  assert.doesNotMatch(footer, /ETHAN \/ TATTOO/);
});

test('homepage and interior header display the studio logo and favicon', () => {
  for (const page of ['dist/index.html', 'dist/estudio/index.html']) {
    const html = readFileSync(page, 'utf8');
    assert.match(html, /<header\b[^>]*>\s*<a\b[^>]*href="\/"[^>]*>\s*<img\b[^>]*src="\/brand\/ethan-martinez\.png"[^>]*alt="Ethan Tattoo, inicio"/);
    assert.match(html, /<link\b[^>]*rel="icon"[^>]*href="\/brand\/ethan-inicial\.png"/);
  }
});
