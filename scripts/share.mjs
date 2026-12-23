// Draws the pictures shown when somebody shares a link to one idea or question: its own 3D scene next to its title.
//   npm run share -- atoms how-do-you-fly-to-mars     these pages (ids of ideas, slugs of questions)
//   npm run share -- only atoms                       an idea without its questions
//   npm run share -- new                              every page that has no picture yet
//   npm run share -- all [2/4]                        all of them, or one part of four (run the parts side by side)
// They land in share/<address>.jpg. A question shows the first step of its story and an idea the first view of its lab.
// scripts/share-steps.json names a better step where that says too little: "slug": 3, or for an idea "id": "slug:3".
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { startServer } from '../tests/serve.mjs';
import { TOPICS } from '../js/topics.js';
import { QUESTIONS } from '../js/questions.js';
import { stepSeconds } from '../js/sim/story.js';

const repo = new URL('../', import.meta.url);
export const PAGES = [...TOPICS.map((t) => ({ route: t.id, name: t.id, title: t.title, field: t.field })), ...QUESTIONS.map((q) => ({ route: `questions/${q.slug}`, name: q.slug, title: q.q, field: q.field, sim: q.sim }))];
const SHOW = JSON.parse(await readFile(new URL('scripts/share-steps.json', repo), 'utf8'));
const file = (p) => new URL(`share/${p.route}.jpg`, repo);

const args = process.argv.slice(2), part = args.find((a) => /^\d+\/\d+$/.test(a)), names = args.filter((a) => a !== part);
if (!names.length) { console.error('usage: npm run share -- <ids and slugs> | new | all [n/m]'); process.exit(2); }
const missing = async (p) => access(file(p)).then(() => false, () => true);
let list = names.includes('all') ? PAGES : names.includes('new') ? (await Promise.all(PAGES.map(async (p) => (await missing(p)) && p))).filter(Boolean) : PAGES.filter((p) => names.includes(p.name) || (!names.includes('only') && names.includes(p.sim)));
if (part) { const [n, m] = part.split('/').map(Number); list = list.filter((_, i) => i % m === n - 1); }

const CSS = `
  header.site-header, .site-header, footer, .sim-overlay, .sim-tools, .skip-link, .sim-chart, .lab-stage > :not(.sim) { display: none !important; }
  body { overflow: hidden !important; }
  .cover { position: fixed; inset: 0; z-index: 900; background: var(--paper); }
  .lab-stage { position: fixed !important; inset: 0 0 12px 452px !important; width: 748px !important; height: 618px !important; max-height: none !important; z-index: 950; border: 0 !important; border-radius: 0 !important; margin: 0 !important; background: var(--paper); }
  .lab-stage .sim { --sim-height: 618; position: absolute !important; inset: 0 !important; width: 748px !important; height: 618px !important; max-height: none !important; aspect-ratio: auto !important; border: 0 !important; border-radius: 0 !important; }
  .card { position: fixed; inset: 0; z-index: 960; pointer-events: none; }
  .card div { position: absolute; left: 0; top: 0; bottom: 12px; width: 452px; box-sizing: border-box; padding: 52px 34px 40px 52px; background: var(--paper); display: flex; flex-direction: column; }
  .card b { font: 700 30px/1 var(--font-serif); letter-spacing: -0.01em; } .card b i { font-weight: 400; color: var(--muted); }
  .card h1 { line-height: 1.1; margin: auto 0; letter-spacing: -0.015em; text-wrap: balance; }
  .card p { font: 20px/1.4 var(--font-ui); margin: 0; color: var(--muted); }
  .card u { position: absolute; left: 0; right: 0; bottom: 0; height: 12px; }`;

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/science-around-us/`, browser = await chromium.launch();
const problems = [];
let done = 0, bytes = 0;
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' });
  await context.addInitScript(() => { localStorage.setItem('around-us:renderer', 'webgl'); localStorage.setItem('around-us:quality', 'high'); });
  for (const p of list) {
    // The story and the step to show, if any.
    const pick = SHOW[p.name], slug = p.sim ? p.name : pick?.split(':')[0], n = Number(p.sim ? pick ?? 1 : pick?.split(':')[1] ?? 1) - 1;
    const from = slug && QUESTIONS.find((q) => q.slug === slug);
    if (slug && !from) { problems.push(`${p.route}: no question ${slug}`); continue; }
    const page = await context.newPage();
    page.on('pageerror', (e) => problems.push(`${p.route}: ${e.message}`));
    try {
      await page.goto(`${base}${slug ? `questions/${slug}` : p.route}/`);
      await page.waitForFunction((story) => { document.querySelector('.lab-stage')?.scrollIntoView({ block: 'center' }); return window.__SIM__?.frames > 1 && (!story || window.__STORY__); }, Boolean(slug), { timeout: 60000, polling: 150 });
      await page.addStyleTag({ content: CSS });
      await page.evaluate(([title, colour, line]) => {
        const cover = document.createElement('div'), card = document.createElement('div');
        cover.className = 'cover'; card.className = 'card';
        card.innerHTML = '<div><b>Around <i>Us</i></b><h1></h1><p></p></div><u></u>';
        card.querySelector('h1').textContent = title; card.querySelector('p').textContent = line; card.querySelector('u').style.background = colour;
        document.body.append(cover, card);
        const h = card.querySelector('h1'); // as large as fits
        for (let s = 58; s > 30; s -= 2) { h.style.fontSize = `${s}px`; if (h.scrollWidth <= h.clientWidth && h.offsetHeight < 390) break; }
        if (window.__STORY__) window.__STORY__.play(false);
        window.__SIM__.lab.setPaused(true);
      }, [p.title, `var(--${p.field})`, p.sim ? 'Answered step by step on a moving 3D model.' : 'In plain words, with a 3D lab to play with.']);
      await page.waitForFunction(() => { const c = document.querySelector('.lab-stage .sim-canvas'); return Math.abs(c.width / c.height - 748 / 618) < 0.02; }, null, { timeout: 10000 }); // the stage measures its new size
      let seconds = 3;
      if (slug) {
        const story = (await import(new URL(`js/stories/${from.sim}.js`, repo))).default.find((x) => x.slug === slug);
        for (let i = 0; i <= n; i++) { await page.evaluate((k) => window.__STORY__.show(k), i); await page.evaluate((s) => { for (let t = 0; t < s; t += 0.05) window.__SIM__.advance(0.05); }, stepSeconds(story.steps[i]) * (i === n ? 0.75 : 1)); }
        seconds = 0;
      }
      await page.evaluate(async (s) => { const S = window.__SIM__; for (let t = 0; t < s; t += 0.05) S.advance(0.05); S.draw(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); S.draw(); await new Promise((r) => setTimeout(r, 60)); }, seconds);
      const jpg = await page.screenshot({ type: 'jpeg', quality: 62, animations: 'disabled' });
      await mkdir(new URL('.', file(p)), { recursive: true });
      await writeFile(file(p), jpg); done++; bytes += jpg.length;
    } catch (e) { problems.push(`${p.route}: ${e.message.split('\n')[0]}`); } finally { await page.close(); }
  }
} finally { await browser.close(); server.close(); }
console.log(`${done} of ${list.length} pictures, ${Math.round(bytes / 1024 / Math.max(1, done))} KB each`);
if (problems.length) { console.error([...new Set(problems)].map((x) => `PROBLEM: ${x}`).join('\n')); process.exitCode = 1; }
