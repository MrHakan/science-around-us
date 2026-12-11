// Pre-built pages for search engines, link previews and readers without JavaScript.
// The site itself needs no build: index.html + js/ run as they are. This script only adds a real
// HTML file for every address (./atoms/, ./physics/, …) holding the page's title, description,
// link-preview tags and the full article text, plus sitemap.xml and 404.html.
//
//   node scripts/site.mjs [outDir]     build the deployable site (default _site/)
//   (Pages serves a project site under /science-around-us/, so robots.txt there is advisory only;
//    search engines find the sitemap through it or through Search Console.)
//
// tests/serve.mjs renders the same pages on the fly, so local previews match what is deployed.
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { FIELDS, TOPICS, QUESTIONS, topicById, topicsIn } from '../js/topics.js';

export const SITE_URL = 'https://mrhakan.github.io/science-around-us/';
const BASE = new URL(SITE_URL).pathname; // '/science-around-us/'
const repo = new URL('../', import.meta.url);
const OG_IMAGE = `${SITE_URL}og.png`;
/** Files and folders that make up the deployed site. */
export const SITE_FILES = ['index.html', 'favicon.svg', 'og.png', 'css', 'js'];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const strip = (html) => String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Every address of the site, as routes ('' is the home page). */
export const ROUTES = ['', ...Object.keys(FIELDS), 'questions', 'about', ...TOPICS.map((t) => t.id)];

const loadModule = async (id) => (await import(new URL(`js/topics/${id}.js`, repo).href)).default;

// Links inside pre-built content are relative to the page: '' at the root, '../' one level down.
const link = (up, route) => `${up}${route ? `${route}/` : ''}`;

async function content(route, up) {
  const topic = topicById(route);
  if (route === '') {
    return {
      title: 'Around Us — the science behind everything you see',
      description: `An interactive field guide to the core ideas of physics, chemistry, biology and Earth & space: ${TOPICS.length} ideas in plain words, each with a hands-on lab.`,
      body: `<div class="page"><h1>The science of everything around you</h1>
        <p>${TOPICS.length} big ideas explain most of what you see every day. Each one gets a short, plain explanation and a lab you can play with.</p>
        ${Object.entries(FIELDS).map(([k, f]) => `<h2><a href="${link(up, k)}">${esc(f.name)}</a></h2><p>${esc(f.blurb)}</p>
          <ul>${topicsIn(k).map((t) => `<li><a href="${link(up, t.id)}">${esc(t.title)}</a> — ${esc(t.short)}</li>`).join('')}</ul>`).join('')}</div>`,
    };
  }
  if (FIELDS[route]) {
    const f = FIELDS[route];
    const list = topicsIn(route);
    return {
      title: `${f.name} — Around Us`,
      description: `${f.blurb} ${list.length} ideas, each with a plain explanation and a hands-on lab.`,
      body: `<div class="page"><h1>${esc(f.name)}</h1><p>${esc(f.blurb)}</p>
        <ol>${list.map((t) => `<li><a href="${link(up, t.id)}">${esc(t.title)}</a> — ${esc(t.short)}</li>`).join('')}</ol></div>`,
    };
  }
  if (route === 'questions') {
    return {
      title: 'Everyday questions — Around Us',
      description: 'Why does a steel ship float? Why is the sky blue? Start from something you have seen and follow a short trail of ideas.',
      body: `<div class="page"><h1>Everyday questions</h1><ul>${QUESTIONS.map((q) => `<li><p>${esc(q.q)}</p><p>${q.path.map((id) => `<a href="${link(up, id)}">${esc(topicById(id).title)}</a>`).join(' → ')}</p></li>`).join('')}</ul></div>`,
    };
  }
  if (route === 'about') {
    return {
      title: 'About — Around Us',
      description: 'How the ideas on Around Us were chosen, how each page works, and how the labs can be used with a keyboard.',
      body: '<div class="page"><h1>How the topics were chosen</h1><p>The list is the smallest set of ideas that, together, explain most of what an ordinary day puts in front of you. It was chosen by comparing the major attempts to name science’s core ideas.</p></div>',
    };
  }
  if (topic) {
    let mod;
    try { mod = await loadModule(topic.id); } catch {
      // Module not written yet (or broken): the app shows its own error; keep the page minimal.
      return { title: `${topic.title} — Around Us`, description: topic.short, body: `<h1>${esc(topic.title)}</h1><p>${esc(topic.short)}</p>` };
    }
    const field = FIELDS[topic.field];
    const main = mod.sections.filter((s) => !s.deeper);
    const deeper = mod.sections.filter((s) => s.deeper);
    const description = `${topic.short} A plain-words explanation with a hands-on lab.`;
    return {
      title: `${topic.title} — Around Us`,
      description,
      article: true,
      jsonld: {
        '@context': 'https://schema.org', '@type': 'LearningResource', name: topic.title, description,
        url: `${SITE_URL}${topic.id}/`, inLanguage: 'en', isAccessibleForFree: true,
        learningResourceType: ['explanation', 'interactive simulation', 'quiz'],
        about: field.name, educationalLevel: 'beginner',
        isPartOf: { '@type': 'WebSite', name: 'Around Us', url: SITE_URL },
      },
      body: `<article class="page" data-field="${topic.field}">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="${link(up, '')}">Home</a> / <a href="${link(up, topic.field)}">${esc(field.name)}</a></nav>
        <h1>${esc(topic.title)}</h1>
        <p class="big-idea">${esc(topic.short)}</p>
        <h2>In plain words</h2><ul>${mod.simple.map((x) => `<li>${x}</li>`).join('')}</ul>
        <p><em>This page has an interactive lab; it needs JavaScript.</em></p>
        ${main.map((s) => `<h2>${esc(s.title)}</h2>${s.body}`).join('')}
        <h2>You meet it when…</h2><ul>${mod.everyday.map((x) => `<li>${x}</li>`).join('')}</ul>
        <h2>Common misconception</h2><p>${mod.misconception.wrong}</p><p>${mod.misconception.right}</p>
        <h2>Go deeper</h2><p>${mod.relation.formula}</p><p>${mod.relation.meaning}</p>
        ${deeper.map((s) => `<h3>${esc(s.title)}</h3>${s.body}`).join('')}
        <h2>Related ideas</h2><ul>${topic.related.map((id) => `<li><a href="${link(up, id)}">${esc(topicById(id).title)}</a></li>`).join('')}</ul>
        <h2>Sources and further reading</h2><ul>${mod.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('')}</ul>
      </article>`,
    };
  }
  return null;
}

let templateCache = null;
const template = async () => (templateCache ??= await readFile(new URL('index.html', repo), 'utf8'));

// Relative asset and link paths in the page shell, moved to work from another folder.
const rebase = (html, prefix) => html.replace(/\b(href|src)="(?![a-z]+:|#|\/)([^"]*)"/g, (m, attr, path) => `${attr}="${prefix}${path}"`);

/** HTML for one route, or null if the route does not exist. */
export async function renderRoute(route) {
  const up = route ? '../' : '';
  const c = await content(route, up);
  if (!c) return null;
  const url = `${SITE_URL}${route ? `${route}/` : ''}`;
  const seo = [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${c.article ? 'article' : 'website'}">`,
    '<meta property="og:site_name" content="Around Us">',
    `<meta property="og:title" content="${esc(c.title)}">`,
    `<meta property="og:description" content="${esc(c.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${OG_IMAGE}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Around Us — the science behind everything you see">',
    '<meta name="twitter:card" content="summary_large_image">',
    c.jsonld ? `<script type="application/ld+json">${JSON.stringify(c.jsonld).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean).join('\n  ');
  let html = rebase(await template(), up)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(c.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(c.description)}">`)
    .replace('<!--seo-->', seo)
    .replace('<!--prerender-->', `<div class="prerender">${c.body}</div>`);
  return html;
}

/** The page GitHub Pages shows for unknown addresses: the app, loaded from absolute paths. */
export async function render404() {
  return rebase(await template(), BASE)
    .replace('<!--seo-->', '<meta name="robots" content="noindex">')
    .replace('<!--prerender-->', '');
}

export function sitemap(date = new Date().toISOString().slice(0, 10)) {
  const urls = ROUTES.map((r) => `  <url><loc>${SITE_URL}${r ? `${r}/` : ''}</loc><lastmod>${date}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export async function build(outDir = new URL('_site/', repo)) {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  for (const f of SITE_FILES) await cp(new URL(f, repo), new URL(f, outDir), { recursive: true });
  for (const route of ROUTES) {
    const dir = new URL(route ? `${route}/` : '', outDir);
    await mkdir(dir, { recursive: true });
    await writeFile(new URL('index.html', dir), await renderRoute(route));
  }
  await writeFile(new URL('404.html', outDir), await render404());
  await writeFile(new URL('sitemap.xml', outDir), sitemap());
  await writeFile(new URL('robots.txt', outDir), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
  return ROUTES.length;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = process.argv[2] ? new URL(`${process.argv[2].replace(/\/?$/, '/')}`, `file://${process.cwd()}/`) : undefined;
  const n = await build(out);
  console.log(`Built ${n} pages, 404.html and sitemap.xml`);
}
