// Pre-built pages (scripts/site.mjs): every address has a real HTML file with its own title,
// description, canonical address, link-preview tags and the article text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ROUTES, SITE_URL, renderRoute, render404, sitemap } from '../scripts/site.mjs';
import { TOPICS } from '../js/topics.js';

const written = (id) => existsSync(new URL(`../js/topics/${id}.js`, import.meta.url));

test('every route has a page with its own title, description and canonical address', async () => {
  const titles = new Set();
  for (const route of ROUTES) {
    if (TOPICS.some((t) => t.id === route) && !written(route)) continue;
    const html = await renderRoute(route);
    assert.ok(html, `no page for "${route}"`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), `"${route}": missing or duplicate title`);
    titles.add(title);
    const desc = html.match(/<meta name="description" content="([^"]+)">/)?.[1] || '';
    assert.ok(desc.length >= 50 && desc.length <= 300, `"${route}": description is ${desc.length} characters`);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE_URL}${route ? `${route}/` : ''}">`), `"${route}": canonical address`);
    assert.ok(html.includes('property="og:image"') && html.includes('name="twitter:card"'), `"${route}": link-preview tags`);
    assert.ok(/<div class="prerender">[\s\S]*<h1>/.test(html), `"${route}": pre-built text with a heading`);
    assert.ok(!html.includes('<!--seo-->') && !html.includes('<!--prerender-->'), `"${route}": placeholder left in the page`);
    assert.ok(!html.includes('href="#/'), `"${route}": old #/ link`);
    if (route) {
      const up = '../'.repeat(route.split('/').length);
      assert.ok(html.includes(`src="${up}js/app.js"`) && html.includes(`href="${up}css/style.css"`), `"${route}": assets must load from ${up}`);
    }
  }
});

test('a topic page carries the full article text for readers without JavaScript', async () => {
  const t = TOPICS.find((x) => written(x.id));
  const mod = (await import(`../js/topics/${t.id}.js`)).default;
  const html = await renderRoute(t.id);
  for (const s of mod.sections) assert.ok(html.includes(`>${s.title.replace(/&/g, '&amp;').replace(/'/g, '&#39;')}<`), `section "${s.title}" missing`);
  assert.ok(html.includes('"@type":"LearningResource"'), 'structured data');
});

test('unknown routes have no page; 404 and sitemap are complete', async () => {
  assert.equal(await renderRoute('no-such-idea'), null);
  const nf = await render404();
  assert.ok(nf.includes('noindex') && nf.includes(`src="${new URL(SITE_URL).pathname}js/app.js"`));
  const map = sitemap('2026-01-01');
  assert.equal((map.match(/<loc>/g) || []).length, ROUTES.length);
  for (const t of TOPICS) assert.ok(map.includes(`<loc>${SITE_URL}${t.id}/</loc>`), `sitemap misses ${t.id}`);
});
