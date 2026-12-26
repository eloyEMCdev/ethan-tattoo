import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

test('photos progressively enhance into a local accessible viewer', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const photos = [...main.matchAll(/<a\b([^>]*)>\s*<img\b([^>]*)>\s*(?:<svg\b[^>]*>[\s\S]*?<\/svg>\s*)?<\/a>/g)];
  assert.equal(photos.length, 15);
  for (const [, attrs, img] of photos) {
    const src = img.match(/src="([^"]+-960\.webp)"/)[1];
    assert.ok(attrs.includes(`href="${src}"`));
    assert.match(attrs, /data-photo-viewer/);
  }
  assert.match(html, /<dialog\b[^>]*aria-label="Visor de fotografías"/);
  const controls = html.match(/<dialog\b[^>]*>([\s\S]*?)<\/dialog>/)[1];
  assert.match(controls, /<a href="https:\/\/wa\.me\/34744718291" target="_blank" rel="noopener noreferrer" aria-label="[^"]*WhatsApp[^"]*"[^>]*>\s*<svg\b/);
  assert.match(controls, /<button[^>]*aria-label="Cerrar"[^>]*>\s*<svg\b[\s\S]*?<\/svg>\s*<\/button>/);
  assert.match(controls, /<a[^>]*aria-label="[^"]*Instagram[^"]*"[^>]*>\s*<svg\b[\s\S]*?<\/svg>\s*<\/a>/);
  assert.match(html, /href="https:\/\/www\.instagram\.com\/ethanntattoo\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /src="\/scripts\/photo-viewer\.js"/);
  const script = readFileSync('public/scripts/photo-viewer.js', 'utf8');
  assert.match(script, /showModal\(\)/);
  assert.match(script, /\.focus\(/);
  const cssPath = html.match(/href="(\/_astro\/[^"]+\.css)"/)[1];
  assert.match(readFileSync(`dist${cssPath}`, 'utf8'), /object-fit:\s*contain/);
});

test('only the homepage cover enables the local lightning effect', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  assert.equal((html.match(/<a\b[^>]*data-zeus-cover/g) || []).length, 1);
  assert.match(html, /src="\/scripts\/zeus-cover\.js"/);
  const cover = html.match(/<a\b[^>]*data-zeus-cover[^>]*>([\s\S]*?)<\/a>/)[1];
  assert.match(cover, /<svg\b[^>]*aria-hidden="true"/);
  assert.match(cover, /<path\b/);
});

test('portfolio uses local responsive accessible images', () => {
  const html = readFileSync('dist/index.html', 'utf8').match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(m => m[0]);
  assert.equal(images.length, 15);
  const forearm = images.filter(img => img.includes('/portfolio/antebrazo-realista-960.webp'));
  assert.equal(forearm.length, 1);
  assert.match(forearm[0], /width="960" height="1280"/);
  assert.doesNotMatch(html, /<figcaption\b/);
  const page = readFileSync('dist/index.html', 'utf8');
  const graph = JSON.parse(page.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
  const gallery = graph.find(node => node['@type'] === 'ImageGallery');
  assert.equal(gallery.image.length, images.length - 1);
  for (const [i, photo] of gallery.image.entries()) {
    assert.ok(images[i + 1].includes(`src="${new URL(photo.contentUrl).pathname}"`));
    assert.ok(images[i + 1].includes(`alt="${photo.description.replaceAll('&', '&amp;')}"`) || images[i + 1].includes(`alt="${photo.description}"`));
  }
  assert.ok(graph.some(node => node['@type'] === 'Person' && node['@id'] === gallery.about['@id']));
  assert.match(images[0], /alt="[^"]*Zeus/);
  const sleeve = images.slice(1).filter(img => img.includes('/portfolio/manga-zeus-960.webp'));
  assert.equal(sleeve.length, 1);
  assert.match(sleeve[0], /alt="Manga de Zeus/);
  for (const id of ['b-03', 'b-06', 'b-07', 'b-08', 'b-09', 'b-10']) {
    assert.equal(images.filter(img => img.includes(`/portfolio/${id}-960.webp`)).length, 1);
  }
  assert.match(images[0], /src="\/portfolio\/detalle-cuervo-960\.webp"/);
  assert.match(images[0], /width="960" height="960"/);
  assert.doesNotMatch(html, /Archivo de la web|portada-original/);
  assert.equal(images.filter(i => /loading="eager"/.test(i)).length, 1);
  for (const [n, img] of images.entries()) {
    for (const attr of ['alt', 'width', 'height', 'srcset', 'sizes']) assert.match(img, new RegExp(`${attr}="[^"]+"`));
    if (n) assert.match(img, /loading="lazy"/);
    for (const [, path] of img.matchAll(/(\/portfolio\/[^\s",]+\.webp)/g)) assert.ok(existsSync(`dist${path}`), path);
  }
});
