import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

test('static output has Spanish content, native navigation and real contact links', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  assert.match(html, /lang="es"/);
  assert.match(html, /<details/);
  const bookingLinks = [...html.matchAll(/<a\b[^>]*\bhref="(https:\/\/wa\.me\/[^"]+)"/g)];
  assert.deepEqual(bookingLinks.map(link => link[1]), Array(3).fill('https://wa.me/34744718291'));
  assert.match(html, /https:\/\/www\.instagram\.com\/ethanntattoo\//);
  assert.match(html, /Valencia/);
  assert.doesNotMatch(html, /<(?:iframe|script)[^>]+src="https?:/i);
});
test('homepage targets local realism searches without changing the editorial heading', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  assert.match(html, /<title>Tatuador de realismo en Valencia \| Ethan Tattoo<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*tatuajes realistas en Valencia[^"]*"/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/ethantattoo\.com\/"/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>Lo que te marcó…<br[^>]*><em[^>]*>en tu piel\.<\/em><\/h1>/);
});
test('labelled social links use the matching decorative SVG rather than an arrow', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const links = [...html.matchAll(/<a\b[^>]*href="(https:\/\/(?:wa\.me|www\.instagram\.com)\/[^\"]+)"[^>]*>([\s\S]*?)<\/a>/g)].filter(([, , body]) => /WhatsApp|Instagram/.test(body.replace(/<[^>]+>/g, '')));
  assert.equal(links.length, 5);
  for (const [, href, body] of links) {
    assert.doesNotMatch(body, /↗/);
    assert.match(body, /<svg\b[^>]*aria-hidden="true"/);
    assert.match(body, href.includes('wa.me') ? /bi-whatsapp/ : /bi-instagram/);
  }
});
test('external links preserve the site tab and internal navigation stays in place', () => {
  const pages = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html'));
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, 'utf8');
    for (const [tag, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)) {
      if (/^(?:https?:)?\/\//i.test(href)) {
        assert.match(tag, /target="_blank"/, `${page}: ${href}`);
        assert.match(tag, /rel="noopener noreferrer"/, `${page}: ${href}`);
      } else {
        assert.doesNotMatch(tag, /target="_blank"/, `${page}: ${href}`);
      }
    }
  }
});
test('host headers restrict external resources', () => {
  const headers = readFileSync('dist/_headers', 'utf8');
  assert.match(headers, /Content-Security-Policy:/);
  assert.match(headers, /frame-src 'none'/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
});
