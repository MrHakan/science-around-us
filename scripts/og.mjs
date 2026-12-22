// Draws og.png, the picture shown when somebody shares a link: the 3D island of the home page next to the title.
//   npm run og
import { createRequire } from 'node:module';
import { startServer } from '../tests/serve.mjs';
import { TOPICS } from '../js/topics.js';
import { QUESTIONS } from '../js/questions.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await startServer(0), browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
  await context.addInitScript(() => localStorage.setItem('around-us:renderer', 'webgl'));
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error(e.message)); page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
  await page.goto(`http://127.0.0.1:${server.address().port}/science-around-us/`);
  await page.waitForFunction(() => { document.querySelector('.world-stage')?.scrollIntoView({ block: 'center' }); return window.__SIM__?.frames > 1; }, null, { polling: 200, timeout: 30000 });
  await page.addStyleTag({ content: `
    header, footer, .sim-tools, .skip-link { display: none !important; }
    body { overflow: hidden; }
    .world-stage { position: fixed !important; top: 62px !important; left: 340px !important; width: 900px !important; z-index: 50; background: var(--paper); border: 0 !important; }
    .og { position: fixed; inset: 0; z-index: 60; padding: 64px 64px 56px; pointer-events: none; display: flex; flex-direction: column; }
    .og b { font: 700 34px/1 var(--font-serif); letter-spacing: -0.01em; } .og b i { font-weight: 400; color: var(--muted); }
    .og h1 { font-size: 56px; line-height: 1.08; margin: 40px 0 0; max-width: 8ch; letter-spacing: -0.02em; }
    .og p { font-size: 22px; line-height: 1.4; margin: auto 0 0; max-width: 15.5em; color: var(--muted); }
    .og u { position: absolute; left: 0; right: 0; bottom: 0; height: 12px; background: linear-gradient(90deg, #2458a8 0 25%, #b5501b 25% 50%, #2b7a4b 50% 75%, #7a3e8e 75%); }` });
  await page.evaluate(([ideas, questions]) => {
    const cover = document.createElement('div');
    cover.style.cssText = 'position:fixed;inset:0;z-index:40;background:var(--paper)';
    const og = document.createElement('div');
    og.className = 'og';
    og.innerHTML = `<b>Around <i>Us</i></b><h1>The science behind everything you see</h1><p>${ideas} big ideas and ${questions} everyday questions, answered on moving 3D models.</p><u></u>`;
    document.body.append(cover, og);
  }, [TOPICS.length, QUESTIONS.length]);
  await page.waitForTimeout(400); // the stage measures its new size
  await page.evaluate(() => { const S = window.__SIM__; S.lab.setPaused(true); for (let i = 0; i < 60; i++) S.advance(0.05); S.draw(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: new URL('../og.png', import.meta.url).pathname, animations: 'disabled' });
  console.log('og.png');
} finally { await browser.close(); server.close(); }
