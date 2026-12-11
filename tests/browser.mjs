// Browser smoke test: opens every page, drives every lab control and checks that nothing throws,
// every lab draws something, and no page scrolls sideways on a phone.
// Local run: npm ci --ignore-scripts && npx playwright install chromium && npm run test:browser
// (or point BROWSER_EXECUTABLE_PATH at an existing Chromium).
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { startServer } from './serve.mjs';
import { TOPICS } from '../js/topics.js';

const { chromium, devices } = await import('playwright');
// Topic ids as arguments (npm run test:browser -- atoms energy) or ONLY=atoms,energy limit the run;
// a partial run also skips topics whose module does not exist yet.
const args = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const only = args.length ? new Set(args) : process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const allowMissing = process.env.ALLOW_MISSING === '1' || Boolean(only);
const shots = process.env.SCREENSHOTS !== '0';
// SHARD=1/2 runs every second topic, starting with the first (CI splits the labs over two jobs).
const [shard, shards] = (process.env.SHARD || '1/1').split('/').map(Number);
const topics = TOPICS
  .filter((t) => (!only || only.has(t.id)) && (!allowMissing || existsSync(new URL(`../js/topics/${t.id}.js`, import.meta.url))))
  .filter((_, i) => i % shards === shard - 1);
const CI = Boolean(process.env.CI);
const T = (ms) => ms * (CI ? 3 : 1);

const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/science-around-us/`;
await mkdir(new URL('../test-results/', import.meta.url), { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_EXECUTABLE_PATH || undefined,
  headless: true,
  args: ['--mute-audio', '--disable-audio-output'],
});
const failures = [];
const errors = [];
const watch = (page, where) => {
  page.on('pageerror', (e) => errors.push(`${where()}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${where()}: console: ${m.text()}`); });
};

async function labDrew(page) {
  return page.evaluate(() => {
    const canvases = [...document.querySelectorAll('.lab-stage canvas')];
    const hasHtml = document.querySelector('.lab-stage')?.children.length > 0 && !document.querySelector('.lab-loading, .lab-error');
    if (!canvases.length) return hasHtml;
    return canvases.some((c) => {
      if (!c.width || !c.height) return false;
      const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < data.length; i += 4 * 97) if (data[i] > 0) return true;
      return false;
    });
  });
}

let where = 'home';
try {
  const context = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  watch(page, () => where);
  await page.goto(base);
  await page.waitForFunction(() => window.__AROUND_US__?.ready);
  assert.equal(await page.locator('.toc li').count(), TOPICS.length, 'home lists every topic');
  await page.waitForTimeout(300);
  if (shots) await page.screenshot({ path: 'test-results/home.png', fullPage: true });
  // Links switch pages without reloading; old #/ links move to the new address.
  where = 'navigation';
  await page.evaluate(() => { window.__noReload = true; });
  await page.locator('.basics a').first().click();
  await page.waitForFunction(() => document.querySelector('.topic-head h1'));
  assert.ok(await page.evaluate(() => window.__noReload === true), 'clicking a link reloaded the page');
  assert.ok(!(await page.evaluate(() => location.hash)), 'topic address still uses #/');
  const old = topics[0]?.id || 'atoms';
  await page.goto(`${base}#/${old}`);
  await page.waitForFunction((id) => location.pathname.endsWith(`/${id}/`) && document.querySelector('.topic-head h1'), old);
  for (const route of ['physics', 'chemistry', 'biology', 'earth', 'questions', 'about']) {
    where = route;
    await page.goto(`${base}${route}/`);
    await page.waitForSelector('main h1');
    assert.equal(await page.locator('.nav a[aria-current="page"]').count(), 1, 'navigation marks the current section');
  }
  console.log('PASS: home, field pages, questions, about, addresses');

  for (const t of topics) {
    where = t.id;
    await page.goto(`${base}${t.id}/`);
    try {
      await page.waitForFunction(() => !document.querySelector('.lab-loading'), null, { timeout: T(8000) });
      await page.waitForTimeout(T(700));
      assert.ok(await labDrew(page), 'lab drew nothing');
      assert.ok(await page.locator('.article h2').count() >= 2, 'article rendered');
      assert.equal(await page.locator('.plain:visible li').count(), 3, '"In plain words" box shows three points');
      assert.ok(await page.locator('.deeper:visible').count() === 1, '"Go deeper" box rendered');
      // Glossary terms explain themselves on click/tap.
      const term = page.locator('.term[data-def]:visible').first();
      assert.ok(await term.count(), 'no glossary term visible');
      await term.click();
      assert.ok(await page.locator('.def-pop:visible').count() === 1, 'term definition did not appear');
      await page.keyboard.press('Escape');
      // Guess first: pick, then reveal. Check yourself: answer all three, then see the score.
      assert.equal(await page.locator('.predict:visible').count(), 1, '"Guess first" box rendered');
      await page.locator('.predict .opt').first().click();
      await page.locator('.predict .reveal').click();
      assert.equal(await page.locator('.predict-answer:visible').count(), 1, 'predict answer did not appear');
      assert.equal(await page.locator('.quiz-q').count(), 3, 'quiz has three questions');
      for (let i = 0; i < 3; i++) await page.locator('.quiz-q').nth(i).locator('.opt').first().click();
      assert.equal(await page.locator('.quiz-score:visible').count(), 1, 'quiz score did not appear');
      const pause = page.locator('.lab-pause');
      if (await pause.count()) { await pause.click(); await pause.click(); }
      // Drive every control once: sliders to both ends, every toggle, every choice and button.
      const ranges = page.locator('.lab-controls input[type=range]');
      for (let i = 0; i < await ranges.count(); i++) {
        for (const end of ['max', 'min', 'max']) {
          await ranges.nth(i).evaluate((el, which) => { el.value = el[which]; el.dispatchEvent(new Event('input', { bubbles: true })); }, end);
          await page.waitForTimeout(60);
        }
      }
      // Multi-mode labs may hide controls that belong to another mode, so only visible ones are clicked.
      for (const sel of ['.lab-controls input[type=checkbox]', '.lab-controls .seg-btn', '.lab-controls .btn']) {
        const items = page.locator(`${sel}:visible`);
        for (let i = 0; i < await items.count(); i++) { await items.nth(i).click(); await page.waitForTimeout(80); }
      }
      // Pointer gestures across the canvas, for labs with draggable parts.
      const canvas = page.locator('.lab-stage canvas').first();
      if (await canvas.count()) {
        const box = await canvas.boundingBox();
        if (box) {
          await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
          await page.mouse.down();
          await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4, { steps: 5 });
          await page.mouse.up();
          await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
        }
      }
      // Keyboard: every draggable canvas is focusable and moves with the arrow keys.
      const dragCanvases = page.locator('.lab-stage canvas[data-drag]');
      for (let i = 0; i < await dragCanvases.count(); i++) {
        const c = dragCanvases.nth(i);
        assert.equal(await c.getAttribute('data-drag'), 'keys', 'draggable canvas has no keyboard support (pass keys() to lab.drag)');
        await c.focus();
        for (const key of ['ArrowRight', 'ArrowRight', 'Shift+ArrowUp', 'n', 'ArrowLeft', 'ArrowDown']) await page.keyboard.press(key);
      }
      await page.waitForTimeout(T(400));
      assert.ok(await labDrew(page), 'lab blank after interaction');
      if (shots) {
        // The sticky masthead would cover the top of tall labs in element screenshots.
        await page.evaluate(() => { document.querySelector('.masthead').style.position = 'static'; });
        await page.locator('.lab').screenshot({ path: `test-results/lab-${t.id}.png` });
      }
      console.log(`PASS: ${t.id}`);
    } catch (err) {
      failures.push(`${t.id}: ${err.message.split('\n')[0]}`);
      console.log(`FAIL: ${t.id}: ${err.message.split('\n')[0]}`);
    }
  }
  await context.close();

  // Readers who ask for reduced motion get moving labs paused, still drawn, and still interactive.
  const calm = await browser.newContext({ viewport: { width: 1200, height: 860 }, reducedMotion: 'reduce' });
  const cp = await calm.newPage();
  watch(cp, () => `reduced motion ${where}`);
  for (const t of topics.slice(0, 4)) {
    where = t.id;
    await cp.goto(`${base}${t.id}/`);
    await cp.waitForFunction(() => !document.querySelector('.lab-loading'), null, { timeout: T(8000) });
    await cp.waitForTimeout(T(300));
    const pause = cp.locator('.lab-pause');
    if (await pause.count()) assert.equal(await pause.getAttribute('aria-pressed'), 'true', `${t.id}: lab should start paused for reduced motion`);
    if (!(await labDrew(cp))) failures.push(`reduced motion ${t.id}: paused lab drew nothing`);
  }
  await calm.close();
  console.log('PASS: reduced motion');

  // Phone layout: nothing may overflow sideways.
  const phone = await browser.newContext({ ...devices['Pixel 7'] });
  const mp = await phone.newPage();
  watch(mp, () => `phone ${where}`);
  for (const route of ['', ...topics.map((t) => t.id)]) {
    where = route || 'home';
    await mp.goto(`${base}${route ? `${route}/` : ''}`);
    await mp.waitForFunction(() => !document.querySelector('.lab-loading'), null, { timeout: T(8000) }).catch(() => {});
    await mp.waitForTimeout(150);
    const over = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) failures.push(`phone ${where}: page is ${over}px wider than the screen`);
  }
  if (shots) { await mp.goto(`${base}${topics[0] ? `${topics[0].id}/` : ''}`); await mp.waitForTimeout(500); await mp.screenshot({ path: 'test-results/phone-topic.png', fullPage: false }); }
  await phone.close();
  console.log('PASS: phone layout checked');
} finally {
  await browser.close();
  server.close();
}

const all = [...failures, ...errors];
if (all.length) {
  console.error(`\n${all.length} problem(s):\n${all.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`\nAll browser checks passed (${topics.length} labs).`);
