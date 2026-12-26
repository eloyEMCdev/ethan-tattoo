import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = path => readFileSync(`dist/${path}index.html`, 'utf8');
test('design articles connect the blog to real portfolio pieces and booking information', () => {
  for (const [slug, image] of [['manga-zeus-realismo','manga-zeus'],['tatuaje-lettering','10']]) {
    const path = `blog/${slug}/`;
    assert.ok(html('blog/').includes(`href="/${path}"`));
    const page = html(path);
    assert.equal((page.match(/<h1\b/g) || []).length, 1);
    assert.ok(page.includes(`src="/portfolio/${image}-960.webp"`));
    assert.match(page, /href="\/contacto\/"/);
    assert.doesNotMatch(page, /<figcaption\b/);
  }
});
test('each article has its own editorial hero', () => {
  for (const [slug, style] of [['manga-zeus-realismo','adil'], ['tatuaje-lettering','lettering'], ['duele-hacerse-un-tatuaje','pain'], ['cuidados-tatuaje-recien-hecho','care'], ['cuanto-tarda-en-curar-un-tatuaje','healing']]) {
    const page = html(`blog/${slug}/`);
    const hero = page.match(/<section[^>]*data-hero="([^"]+)"[^>]*>([\s\S]*?)<\/section>/);
    assert.ok(hero, slug);
    assert.equal(hero[1], style);
    assert.match(hero[2], /<h1\b/);
    assert.match(hero[2], /<img\b/);
  }
});
test('first tattoo guide opens its own reel from a local play poster', () => {
  const path = 'blog/como-elegir-tu-primer-tatuaje/';
  assert.ok(html('blog/').includes(`href="/${path}"`));
  const poster = html(path).match(/<a\b[^>]*href="https:\/\/www\.instagram\.com\/reel\/Df18SeAqRMM\/"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(poster);
  for (const part of ['target="_blank"', 'rel="noopener noreferrer"', '/portfolio/primer-tatuaje-reel.webp', 'class="play"']) assert.ok(poster.includes(part));
  assert.ok(readFileSync('dist/portfolio/primer-tatuaje-reel.webp').length > 0);
});
test('project guides are discoverable and link to a consultation', () => {
  const titles = new Set(), descriptions = new Set();
  for (const slug of ['planificar-manga-tatuaje', 'tatuaje-pierna-completa', 'tatuaje-espalda-completa', 'tatuaje-recien-hecho-y-curado', 'realismo-tonos-de-piel']) {
    const path = `blog/${slug}/`;
    assert.ok(html('blog/').includes(`href="/${path}"`), slug);
    const page = html(path);
    assert.match(page, /data-hero=/);
    assert.equal((page.match(/<h1\b/g) || []).length, 1);
    titles.add(page.match(/<title>(.*?)<\/title>/)[1]);
    descriptions.add(page.match(/name="description" content="([^"]+)"/)[1]);
    assert.match(page, /href="\/contacto\/"/);
  }
  assert.equal(titles.size, 5);
  assert.equal(descriptions.size, 5);
  assert.match(html('blog/cuanto-tarda-en-curar-un-tatuaje/'), /¿Cuándo consultar por un repaso/);
});
test('Adil story links a local reel poster to the original Instagram publication', () => {
  const page = html('blog/manga-zeus-realismo/');
  const poster = page.match(/<a\b[^>]*href="https:\/\/www\.instagram\.com\/reel\/DhGRyVdt5fl\/"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(poster);
  for (const part of ['target="_blank"', 'rel="noopener noreferrer"', '/portfolio/adil-reel.webp', '<svg']) assert.ok(poster.includes(part));
  assert.ok(readFileSync('dist/portfolio/adil-reel.webp').length > 0);
  assert.doesNotMatch(page, /<(iframe|video)\b/);
});
test('homepage links to the blog and all three guides have distinct headings and descriptions', () => {
  assert.match(html(''), /href="\/blog\/"/);
  const index = html('blog/');
  const descriptions = new Set();
  for (const [slug, heading] of [['cuidados-tatuaje-recien-hecho','Cómo cuidar'],['duele-hacerse-un-tatuaje','¿Duele'],['cuanto-tarda-en-curar-un-tatuaje','¿Cuánto tarda']]) {
    assert.ok(index.includes(`href="/blog/${slug}/"`));
    const guide = html(`blog/${slug}/`);
    assert.equal((guide.match(/<h1\b/g) || []).length, 1);
    assert.match(guide, new RegExp(`<h1[^>]*>${heading}`));
    descriptions.add(guide.match(/name="description" content="([^"]+)"/)[1]);
    assert.match(guide, /href="\/blog\/"/);
  }
  assert.equal(descriptions.size, 3);
  assert.match(html('blog/cuidados-tatuaje-recien-hecho/'), /¿Me puedo duchar/);
});
