// Pre-built pages (scripts/site.mjs): every address has a real HTML file with its own title,
// description, canonical address, link-preview tags and the article text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { ROUTES, SITE_URL, renderRoute, render404, sitemap } from '../scripts/site.mjs';
import { TOPICS } from '../js/topics.js';
import { QUESTIONS } from '../js/questions.js';
import { reportUrl } from '../js/report.js';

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

test('every idea and question has its own picture for shared links (npm run share -- new)', async () => {
  const want = [...TOPICS.map((t) => t.id), ...QUESTIONS.map((q) => `questions/${q.slug}`)], dir = new URL('../share/', import.meta.url);
  const have = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.jpg')).map((f) => f.slice(0, -4).replaceAll('\\', '/'));
  assert.deepEqual(want.filter((x) => !have.includes(x)), [], 'pages without a picture');
  assert.deepEqual(have.filter((x) => !want.includes(x)), [], 'pictures without a page');
  for (const x of want) {
    const jpg = readFileSync(new URL(`${x}.jpg`, dir));
    assert.ok(jpg[0] === 0xff && jpg[1] === 0xd8 && jpg.length > 12000 && jpg.length < 160000, `${x}.jpg: ${jpg.length} bytes`);
  }
  assert.ok((await renderRoute('atoms')).includes(`content="${SITE_URL}share/atoms.jpg"`));
  assert.ok((await renderRoute('')).includes(`content="${SITE_URL}og.png"`));
});

test('every idea and question can be reported with its name filled in', async () => {
  for (const [title, route] of [[TOPICS[0].title, TOPICS[0].id], [QUESTIONS[0].q, `questions/${QUESTIONS[0].slug}`]]) {
    const url = new URL(reportUrl(title, route));
    assert.equal(url.pathname, '/MrHakan/science-around-us/issues/new');
    assert.equal(url.searchParams.get('title'), `Correction: ${title}`);
    assert.ok(url.searchParams.get('body').startsWith(`Page: ${SITE_URL}${route}/\n`));
    assert.ok((await renderRoute(route)).includes('class="report"'), route);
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
