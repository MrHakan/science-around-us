// Browser tests: opens every page, drives every 3D lab and plays every question story.
//
//   npm run test:browser                      everything
//   npm run test:browser -- atoms energy      only these ideas (their labs and stories)
//   PART=pages|labs|stories npm run test:browser      one part       SHARD=1/4 …      a quarter of the labs/stories
//
// First time: npm ci --ignore-scripts && npx playwright install chromium
// (or point BROWSER_EXECUTABLE_PATH at an existing Chromium).
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { startServer } from './serve.mjs';
import { TOPICS } from '../js/topics.js';
import { QUESTIONS } from '../js/questions.js';
import { stepSeconds } from '../js/sim/story.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright'); // also finds a global install
const args = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const only = args.length ? new Set(args) : null;
const parts = new Set((process.env.PART || 'pages,labs,stories').split(','));
const shots = process.env.SCREENSHOTS !== '0';
const [shard, shards] = (process.env.SHARD || '1/1').split('/').map(Number);
const mine = (_, i) => i % shards === shard - 1;
const CI = Boolean(process.env.CI);
const T = (ms) => ms * (CI ? 4 : 2);
const LANES = Number(process.env.LANES) || (CI ? 2 : 3);
const present = (id) => existsSync(new URL(`../js/sims/${id}.js`, import.meta.url)) && existsSync(new URL(`../js/topics/${id}.js`, import.meta.url));
const topics = TOPICS.filter((t) => (!only || only.has(t.id)) && (process.env.ALLOW_MISSING !== '1' || present(t.id))).filter(mine);
const stories = QUESTIONS.filter((q) => !only || only.has(q.sim)).filter(mine);

const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/science-around-us/`;
await mkdir(new URL('../test-results/', import.meta.url), { recursive: true });
const executablePath = process.env.BROWSER_EXECUTABLE_PATH || undefined;
const browser = await chromium.launch({ executablePath, args: ['--mute-audio'] });
const failures = [];
const slow = [];

/** A page that reports every error it meets under the name in `page.where`. */
async function openPage({ renderer = 'webgl', ...options } = {}, owner = browser) {
  const context = await owner.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'no-preference', ...options });
  // Software rendering: fewer particles, smaller shadows.
  await context.addInitScript((r) => { localStorage.setItem('around-us:quality', 'low'); localStorage.setItem('around-us:renderer', r); }, renderer);
  const page = await context.newPage();
  // Two pages share one software renderer: a heavy neighbour (the 40,000 stars of the galaxies) can hold up a plain click for longer than the usual 30 s.
  page.setDefaultTimeout(T(20000));
  page.where = 'start';
  page.on('pageerror', (e) => failures.push(`${page.where}: ${e.message}`));
  page.on('console', (m) => {
    const text = m.text();
    if (m.type() === 'error' || (m.type() === 'warning' && /THREE|TSL|WebGPU|Too many active WebGL/.test(text) && !/GPU stall/.test(text))) failures.push(`${page.where}: console: ${text.slice(0, 240)}`);
  });
  return page;
}

/** Move inside the running site, the way a reader does. */
async function visit(page, route) {
  if (page.url().startsWith(base)) {
    await page.evaluate((r) => { const a = document.createElement('a'); a.href = r; document.body.append(a); a.click(); a.remove(); }, `${base}${route ? `${route}/` : ''}`);
  } else await page.goto(`${base}${route ? `${route}/` : ''}`);
}

const simReady = (page) => page.waitForFunction(() => {
  document.querySelector('.lab-stage, .world-stage')?.scrollIntoView({ block: 'center' });
  return window.__SIM__?.frames > 0 || document.querySelector('.lab-error');
}, null, { timeout: T(20000), polling: 100 });

/** Run the model for some seconds of model time without drawing; returns milliseconds per 1/60 s frame. */
const advance = (page, seconds) => page.evaluate((sec) => {
  const n = Math.max(1, Math.round(sec * 20)), t0 = performance.now();
  for (let i = 0; i < n; i++) window.__SIM__.advance(1 / 20);
  return (performance.now() - t0) / n;
}, seconds);

/** Is there a picture, and is the model free of broken numbers? */
const inspect = (page) => page.evaluate(async () => {
  const S = window.__SIM__;
  if (!S) return { spread: 0, broken: ['no simulation'] };
  const img = new Image();
  img.src = await S.snapshot(160, 100);
  await img.decode();
  const c = document.createElement('canvas'); c.width = 160; c.height = 100;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, 160, 100).data;
  let sum = 0, sq = 0;
  for (let i = 0; i < d.length; i += 4) { const v = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; sum += v; sq += v * v; }
  const n = d.length / 4, broken = [];
  S.scene.traverse((o) => { if (![...o.position.toArray(), ...o.scale.toArray(), o.quaternion.w].every(Number.isFinite)) broken.push(o.name || o.type); });
  return { spread: Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2)), broken };
});
const healthy = async (page, when) => {
  const r = await inspect(page);
  assert.deepEqual(r.broken.slice(0, 3), [], `${when}: broken positions`);
  assert.ok(r.spread > 1.5, `${when}: the picture is blank`);
};
const fitsPhone = async (page) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await page.setViewportSize({ width: 1280, height: 860 });
  assert.ok(over <= 1, `page is ${over}px wider than a phone screen`);
};

/** Work through a list with a few pages side by side. Every page is renewed now and then. */
async function lanes(list, options, work) {
  const queue = [...list];
  await Promise.all(Array.from({ length: Math.min(LANES, list.length) }, async () => {
    let page = null, used = 0;
    while (queue.length) {
      const item = queue.shift(), name = item.slug || item.id;
      if (!page || used >= 25) { await page?.context().close(); page = await openPage(options); used = 0; }
      used += 1;
      page.where = name;
      try { await work(page, item); console.log(`PASS: ${name}`); } catch (err) {
        const line = err.message.split('\n')[0];
        failures.push(`${name}: ${line}`);
        console.log(`FAIL: ${name}: ${line}`);
        await page.context().close(); page = null;
      }
    }
    await page?.context().close();
  }));
}

// ---------- pages without a lab, navigation, search ----------

async function pages() {
  const page = await openPage();
  page.where = 'home';
  await page.goto(base);
  await page.waitForFunction(() => window.__AROUND_US__?.ready);
  assert.equal(await page.locator('.toc li').count(), TOPICS.length, 'home lists every topic');
  await simReady(page);
  assert.equal(await page.locator('.lab-error').count(), 0, 'the island did not start');
  assert.ok(process.env.ALLOW_MISSING === '1' || await page.locator('.sim-pin:visible').count() >= 4, 'the island shows its question signs');
  await healthy(page, 'island');
  if (shots) await page.screenshot({ path: 'test-results/home.png', fullPage: true });
  await fitsPhone(page);

  page.where = 'navigation';
  await page.evaluate(() => { window.__noReload = true; });
  await page.locator('.basics a').first().click();
  await page.waitForSelector('.topic-head h1');
  assert.ok(await page.evaluate(() => window.__noReload === true), 'clicking a link reloaded the page');
  await page.goto(`${base}#/atoms`);
  await page.waitForFunction(() => location.pathname.endsWith('/atoms/') && document.querySelector('.topic-head h1'));
  for (const route of ['physics', 'chemistry', 'biology', 'earth', 'questions', 'textbooks', 'about', 'sources']) {
    page.where = route;
    await page.goto(`${base}${route}/`);
    await page.waitForSelector('main h1');
    if (route !== 'sources') assert.equal(await page.locator('.nav a[aria-current="page"]').count(), 1, 'navigation marks the current section');
    await fitsPhone(page);
  }
  page.where = 'sources';
  await page.waitForSelector('.src-list details');
  assert.ok(await page.locator('.src-list a').count() > 100, 'sources page lists the references');

  page.where = 'textbooks';
  await visit(page, 'textbooks');
  await page.waitForSelector('.units li'); // the map of the books is loaded on its own
  const chapters = await page.locator('.units li').count();
  await page.locator('#b-filter').fill('hucre');
  const found = await page.locator('.units li').count();
  assert.ok(chapters > 150 && found > 0 && found < chapters, 'the textbook filter works, also without Turkish letters');
  page.where = 'question list';
  await visit(page, 'questions');
  assert.equal(await page.locator('.q-cards li').count(), QUESTIONS.length, 'every question is listed');
  await page.locator('#q-filter').fill('ship');
  const left = await page.locator('.q-cards li').count();
  assert.ok(left > 0 && left < QUESTIONS.length, 'the filter narrows the list');
  await page.locator('#search-input').fill('steel ship');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => /questions|pressure/.test(location.pathname));
  page.where = 'unknown page';
  await visit(page, 'no-such-idea');
  await page.waitForFunction(() => /No page called/.test(document.querySelector('main h1')?.textContent));
  await page.context().close();
  console.log('PASS: home, field pages, questions, sources, about, search, addresses');

  // Readers who ask for less motion: nothing plays by itself, everything is still there.
  const calm = await openPage({ reducedMotion: 'reduce' });
  calm.where = 'reduced motion';
  await calm.goto(`${base}atoms/`);
  await simReady(calm);
  assert.equal(await calm.locator('.lab-pause').getAttribute('aria-pressed'), 'true', 'the lab starts paused');
  await healthy(calm, 'reduced motion');
  await calm.goto(`${base}questions/${QUESTIONS[0].slug}/`);
  await calm.waitForFunction(() => window.__STORY__);
  assert.equal(await calm.evaluate(() => window.__STORY__.playing), false, 'the story waits for the reader');
  await calm.locator('.story-next').click();
  assert.equal(await calm.evaluate(() => window.__STORY__.step), 1, 'the next button works while paused');
  await calm.context().close();
  console.log('PASS: reduced motion');

  // A real phone profile: touch, small screen.
  const phone = await openPage(devices['Pixel 7']);
  for (const route of ['', 'atoms', `questions/${QUESTIONS[0].slug}`, 'questions', 'sources']) {
    phone.where = `phone ${route || 'home'}`;
    await phone.goto(`${base}${route ? `${route}/` : ''}`);
    await phone.waitForSelector('main h1');
    if (/^$|atoms|\//.test(route)) await simReady(phone);
    const over = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(over <= 1, `${phone.where}: ${over}px wider than the screen`);
  }
  await phone.context().close();
  console.log('PASS: phone');

  // No 3D at all: the page says so and the text stays.
  const flat = await openPage();
  flat.where = 'without 3D';
  await flat.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; Object.defineProperty(navigator, 'gpu', { value: undefined }); });
  flat.removeAllListeners('console');
  flat.removeAllListeners('pageerror');
  await flat.goto(`${base}atoms/`);
  await flat.waitForSelector('.lab-error', { timeout: T(15000) });
  assert.ok(await flat.locator('.article h2').count() >= 2, 'the article stays readable without 3D');
  await flat.context().close();
  console.log('PASS: without 3D');

  // The same models on the WebGPU backend (software adapter, drawn off screen).
  const gpu = await chromium.launch({ executablePath: executablePath || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined), channel: executablePath || existsSync('/opt/pw-browsers/chromium') ? undefined : 'chromium', args: ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader'] });
  try {
    const g = await openPage({ renderer: 'offscreen' }, gpu);
    g.where = 'webgpu';
    await g.goto(`${base}atoms/`);
    await simReady(g);
    if (await g.evaluate(() => window.__SIM__?.backend) !== 'webgpu') console.log('SKIP: WebGPU is not available in this browser');
    else {
      for (const id of ['atoms', 'galaxies', 'pressure-buoyancy'].filter(present)) {
        g.where = `webgpu ${id}`;
        await visit(g, id);
        await g.waitForFunction((x) => window.__SIM__?.spec.id === x, id, { timeout: T(20000) });
        await advance(g, 1);
        await healthy(g, id);
      }
      console.log('PASS: WebGPU backend');
    }
  } finally { await gpu.close(); }
}

// ---------- every lab ----------

async function lab(page, t) {
  await visit(page, t.id);
  await page.waitForSelector(`main article h1:text-is(${JSON.stringify(t.title)})`);
  await simReady(page);
  assert.equal(await page.locator('.lab-error').count(), 0, 'the lab did not start');
  await page.evaluate(() => window.__SIM__.lab.setPaused(true));
  await advance(page, 0.5);
  await healthy(page, 'start');

  // The page around it.
  assert.ok(await page.locator('.article h2').count() >= 2, 'article rendered');
  assert.equal(await page.locator('.plain:visible li').count(), 3, '"In plain words" box shows three points');
  assert.equal(await page.locator('.deeper:visible').count(), 1, '"Go deeper" box rendered');
  assert.equal(await page.locator('.watch:visible li').count(), QUESTIONS.filter((q) => q.sim === t.id).length, 'the page lists its questions');
  const term = page.locator('.term[data-def]:visible').first();
  await term.focus();
  assert.equal(await page.locator('.def-pop:visible').count(), 1, 'term definition did not appear');
  await page.keyboard.press('Escape');
  await page.locator('.predict .opt').first().click();
  await page.locator('.predict .reveal').click();
  assert.equal(await page.locator('.predict-answer:visible').count(), 1, 'predict answer did not appear');
  for (let i = 0; i < 3; i++) await page.locator('.quiz-q').nth(i).locator('.opt').first().click();
  assert.equal(await page.locator('.quiz-score:visible').count(), 1, 'quiz score did not appear');

  // Every value of every control, every button in every mode; the model must stay sound.
  const cost = await page.evaluate(async () => {
    const S = window.__SIM__, { params = {}, actions = {} } = S.spec;
    const steps = [];
    const run = (sec) => { const n = Math.round(sec * 20), t0 = performance.now(); for (let i = 0; i < n; i++) S.advance(1 / 20); steps.push((performance.now() - t0) / n); };
    const values = (d) => (d.options ? d.options.map((o) => (typeof o === 'object' ? o.value : o)) : typeof d.value === 'boolean' ? [!d.value, d.value] : [d.max, d.min, d.value]);
    const choices = Object.entries(params).filter(([, d]) => d.options);
    const modes = choices[0] ? values(choices[0][1]).map((v) => ({ [choices[0][0]]: v })) : [{}];
    for (const m of modes) {
      S.set(m, { seconds: 0 }); run(0.3);
      for (const [k, d] of Object.entries(params)) {
        if (k in m || (d.when && !d.when(S.p))) continue;
        for (const v of values(d)) { S.set({ [k]: v }, { seconds: 0 }); run(0.15); }
      }
      for (const a of Object.keys(actions)) { S.act(a); run(0.5); }
      S.draw();
    }
    S.reset(); run(0.2); S.draw();
    return steps.sort((a, b) => a - b)[Math.floor(steps.length * 0.9)];
  });
  if (cost > 8) slow.push(`${t.id} ${cost.toFixed(1)} ms`);
  // A control that this view hides belongs to another one: it must not write under the scene now.
  const mixed = await page.evaluate(() => {
    const S = window.__SIM__, params = S.spec.params || {}, out = [];
    const told = () => [...document.querySelectorAll('.readouts dd')].map((el) => el.textContent).join(' | ');
    for (const m of params.mode?.options || []) {
      S.set({ mode: m.value ?? m }, { seconds: 0 }); for (let i = 0; i < 6; i++) S.advance(1 / 20);
      for (const [k, d] of Object.entries(params)) {
        if (!d.when || d.when(S.p)) continue;
        const was = S.p[k], next = d.options ? d.options.map((o) => o.value ?? o).find((v) => v !== was) : typeof was === 'boolean' ? !was : was === d.max ? d.min : d.max, before = told();
        S.set({ [k]: next }, { seconds: 0 }); if (told() !== before) out.push(`${m.value ?? m}: ${k}`);
        S.set({ [k]: was }, { seconds: 0 });
      }
    }
    S.reset(); return out;
  });
  assert.deepEqual(mixed, [], 'a hidden control changed the numbers of another view');
  await healthy(page, 'after using every control');

  // The controls on the page drive the model, and the picture takes the pointer and the keyboard.
  await page.evaluate(() => window.__SIM__.lab.setPaused(false));
  const range = page.locator('.lab-controls input[type=range]:visible').first();
  if (await range.count()) { await range.focus(); await page.keyboard.press('End'); await page.keyboard.press('Home'); }
  const seg = page.locator('.lab-controls .seg-btn:visible').last();
  if (await seg.count()) await seg.click();
  const box = await page.locator('.lab-stage canvas').first().boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4, { steps: 4 });
  await page.mouse.up();
  // The notes: back to the starting state and camera, where at least one can be seen (others may be behind the model).
  // They move with their parts, so look for a visible one until its card is open.
  await page.evaluate(() => window.__SIM__.reset());
  await page.locator('.sim-tools button').last().evaluate((el) => el.click());
  await page.waitForFunction(() => {
    if (document.querySelector('.sim-memo')) return true;
    const spots = [...document.querySelectorAll('.sim-spot')].filter((el) => !el.hidden && el.offsetParent);
    spots[0]?.click();
    return window.__SIM__.frames > 2 && !document.querySelector('.sim-spot');
  }, null, { timeout: T(8000), polling: 300 });
  await healthy(page, 'after pointer and keyboard');
  if (shots) await page.locator('.lab-stage').screenshot({ path: `test-results/lab-${t.id}.png`, animations: 'disabled' });
  await fitsPhone(page);
}

// ---------- every story ----------

async function story(page, q) {
  const data = (await import(`../js/stories/${q.sim}.js`)).default.find((x) => x.slug === q.slug);
  await visit(page, `questions/${q.slug}`);
  await page.waitForFunction((s) => window.__STORY__ && document.querySelector('main h1')?.textContent === s, q.q, { timeout: T(20000), polling: 100 });
  assert.equal(await page.locator('.story-steps li').count(), data.steps.length, 'every step is listed');
  assert.ok(await page.locator('.connections .sources a').count() >= 2, 'the sources are listed');
  assert.ok((await page.locator('.answer .short').textContent()).length > 60, 'the short answer is shown');
  await page.evaluate(() => { window.__STORY__.play(false); window.__SIM__.lab.setPaused(true); });
  for (const [i, st] of data.steps.entries()) {
    await page.evaluate((n) => window.__STORY__.show(n), i);
    await advance(page, stepSeconds(st) * 0.75);
    const seen = await page.evaluate(() => window.__SIM__.overlay.memoCount);
    assert.equal(seen, st.memos?.length || 0, `step ${i + 1}: memos on the scene`);
  }
  await healthy(page, 'last step');
  // Going back replays the earlier steps; "Try it yourself" hands over the controls.
  await page.locator('.story-back').click();
  assert.equal(await page.evaluate(() => window.__STORY__.step), data.steps.length - 2, 'back goes one step back');
  const cam = data.steps.slice(0, -1).findLast((st) => st.view)?.view ?? 'home';
  assert.equal(await page.evaluate(() => window.__SIM__.currentView), cam, 'back also moves the camera back');
  await page.locator('[data-tab=try]').click();
  assert.ok(await page.locator('.lab-controls:visible').count(), 'the controls appear');
  await advance(page, 0.2);
  await healthy(page, 'try it yourself');
  await fitsPhone(page);
}

const parallel = [];
const guard = (fn, name) => fn().catch((err) => { failures.push(`${name}: ${err.message.split('\n')[0]}`); console.log(`FAIL: ${name}: ${err.message.split('\n')[0]}`); });
try {
  if (parts.has('pages') && !only && shard === 1) parallel.push(guard(pages, 'pages'));
  await Promise.all(parallel);
  if (parts.has('labs')) await lanes(topics, {}, lab);
  if (parts.has('stories')) await lanes(stories, {}, story);
} finally {
  await browser.close();
  server.close();
}

if (slow.length) console.log(`\nSlow models (JavaScript per frame, 90th percentile, on this machine): ${slow.join(', ')}`);
const all = [...new Set(failures)];
if (all.length) {
  console.error(`\n${all.length} problem(s):\n${all.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`\nAll browser checks passed (${parts.has('labs') ? topics.length : 0} labs, ${parts.has('stories') ? stories.length : 0} stories).`);
