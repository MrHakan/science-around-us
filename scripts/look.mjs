// Shows what a simulation looks like: renders views and story steps into one contact sheet.
//
//   npm run look -- atoms                      every view, then every story step (test-results/look-atoms.png)
//   npm run look -- atoms views                views only
//   npm run look -- atoms story                all story steps       (story:2 = only the second story)
//   npm run look -- atoms set:mode=pump,squeeze=0.8 view:pump wait:3      one hand-made shot
// Options: dark · phone · low (as slow devices draw it) · webgpu (checks the WebGPU backend; slower) · wait:<seconds the model runs first>
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { writeIndexes } from './index.mjs';
import { stepSeconds } from '../js/sim/story.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [id, ...opts] = process.argv.slice(2);
if (!id) { console.error('usage: npm run look -- <sim> [views|story|story:n|set:a=1,b=2 view:x] [dark] [phone] [webgpu] [wait:s]'); process.exit(2); }
const has = (k) => opts.includes(k);
const opt = (k) => opts.find((o) => o.startsWith(`${k}:`))?.slice(k.length + 1);
const phone = has('phone'), gpu = has('webgpu');
const wait = Number(opt('wait') ?? 1.6);
const W = phone ? 390 : 760, H = phone ? 700 : 560;

// Software rendering is heavy: at most three of these run at the same time, the others wait.
const slots = [0, 1, 2].map((n) => `${tmpdir()}/around-us-look-${n}`);
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
let slot = null;
for (let tries = 0; !slot && tries < 400; tries++) {
  for (const dir of slots) {
    try { await mkdir(dir); await writeFile(`${dir}/pid`, String(process.pid)); slot = dir; break; } catch {
      const pid = Number(await readFile(`${dir}/pid`, 'utf8').catch(() => 0));
      if (pid && !alive(pid)) await rm(dir, { recursive: true, force: true });
    }
  }
  if (!slot) await new Promise((r) => setTimeout(r, 300));
}

await writeIndexes().catch((e) => console.error(`index not updated: ${e.message}`));
const { startServer } = await import('../tests/serve.mjs');
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/science-around-us/`;
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE_PATH || (gpu ? '/opt/pw-browsers/chromium' : undefined), args: gpu ? ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader'] : [] });
const problems = [];
const shots = [];
const newPage = async () => {
  const context = await browser.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1, colorScheme: has('dark') ? 'dark' : 'light' });
  await context.addInitScript(([g, q]) => { localStorage.setItem('around-us:quality', q); localStorage.setItem('around-us:renderer', g ? 'offscreen' : 'webgl'); }, [gpu, has('low') ? 'low' : 'high']);
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if ((m.type() === 'error' && !/404/.test(m.text())) || (m.type() === 'warning' && /THREE|WebGPU|TSL/.test(m.text()) && !/GPU stall/.test(m.text()))) problems.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  return page;
};
const ready = (page) => page.waitForFunction(() => { document.querySelector('.lab-stage, .world-stage')?.scrollIntoView({ block: 'center' }); return window.__SIM__?.frames > 1 || document.querySelector('.lab-error'); }, null, { timeout: 60000, polling: 200 });
const shoot = async (page, title) => {
  const lab = page.locator('.lab-stage, .world-stage').first();
  if (gpu) shots.push([title, await page.evaluate(() => window.__SIM__.snapshot(640, 400))]);
  else shots.push([title, `data:image/jpeg;base64,${(await lab.screenshot({ type: 'jpeg', quality: 82, timeout: 30000, animations: 'disabled' })).toString('base64')}`]);
};
// Run the model for some seconds of model time, however slow this machine draws.
const run = (page, seconds) => page.evaluate(async (sec) => { const { lab } = window.__SIM__; for (let t = 0; t < sec; t += 1 / 20) { window.__SIM__.advance(1 / 20); } window.__SIM__.draw();
  // Shadows are drawn once per animation frame: let two pass, so that they belong to this moment.
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); window.__SIM__.draw(); await new Promise((r) => setTimeout(r, 60)); }, seconds);

try {
  const manual = opts.some((o) => /^(set|view|act):/.test(o));
  const wantViews = manual || has('views') || !opts.some((o) => o.startsWith('story'));
  const wantStory = !manual && !has('views');
  const jobs = [];
  if (wantViews) jobs.push(async () => {
    const page = await newPage();
    await page.goto(id.startsWith('_') ? base : `${base}${id}/`);
    await ready(page);
    if (await page.locator('.lab-error').count()) { problems.push('the lab did not start'); return; }
    await page.evaluate(() => window.__SIM__.lab.setPaused(true));
    if (manual) {
      const set = Object.fromEntries((opt('set') || '').split(',').filter(Boolean).map((kv) => { const [k, v] = kv.split('='); return [k, v === 'true' ? true : v === 'false' ? false : v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v]; }));
      await page.evaluate(([v, st, a]) => { const S = window.__SIM__; S.set(st, { seconds: 0 }); if (v) S.view(v, 0); if (a) S.act(a); }, [opt('view'), set, opt('act')]);
      await run(page, wait);
      await shoot(page, opts.join(' '));
    } else {
      const views = await page.evaluate(() => Object.keys(window.__SIM__.spec.views));
      // Show each view with the scene it belongs to: the choice that names it, or the option with the same name.
      const scene = (n) => page.evaluate((name) => {
        const S = window.__SIM__;
        for (const [key, q] of Object.entries(S.spec.params || {})) {
          const o = q.options?.find((x) => x.view === name) || q.options?.find((x) => x.value === name);
          if (o && S.p[key] !== o.value) { S.set({ [key]: o.value }, { seconds: 0 }); return; }
        }
      }, n);
      for (const v of views) { await scene(v); await page.evaluate((n) => window.__SIM__.view(n, 0), v); await run(page, shots.length ? 0.4 : wait); await shoot(page, `view: ${v}`); }
    }
    console.log(`backend ${await page.evaluate(() => window.__SIM__.backend)}`);
  });
  if (wantStory) {
    const { default: stories } = await import(new URL(`../js/stories/${id}.js`, import.meta.url)).catch(() => ({ default: [] }));
    const only = Number(opt('story')) || 0;
    stories.forEach((st, k) => {
      if (only && only !== k + 1) return;
      jobs.push(async () => {
        const page = await newPage();
        await page.goto(`${base}questions/${st.slug}/`);
        if (!(await page.waitForFunction(() => window.__STORY__, null, { timeout: 60000 }).catch(() => null))) { problems.push(`${st.slug}: story did not start (is js/questions.js up to date? npm run index)`); return; }
        await page.evaluate(() => { window.__STORY__.play(false); window.__SIM__.lab.setPaused(true); });
        for (let i = 0; i < st.steps.length; i++) {
          await page.evaluate((n) => window.__STORY__.show(n), i);
          await run(page, stepSeconds(st.steps[i]) * 0.75);
          const n = st.steps[i].memos?.length || 0, seen = await page.evaluate(() => window.__SIM__.overlay.memoCount);
          if (seen < n) problems.push(`${st.slug} step ${i + 1}: ${n - seen} memo(s) not visible (anchor hidden or behind the camera)`);
          await shoot(page, `${k + 1}.${i + 1} ${st.steps[i].title}`);
        }
      });
    });
  }
  // One at a time per kind keeps the software renderer from starving.
  for (const j of jobs) await j();
  const sheet = await browser.newPage({ viewport: { width: phone ? 1240 : 1420, height: 400 } });
  await sheet.setContent(`<style>body{margin:8px;font:600 13px sans-serif;display:grid;grid-template-columns:repeat(${phone ? 3 : 3},1fr);gap:8px}figure{margin:0}img{width:100%;display:block;border:1px solid #ccc}figcaption{padding:2px 0}</style>${shots.map(([t, u]) => `<figure><figcaption>${t.replace(/</g, '&lt;')}</figcaption><img src="${u}"></figure>`).join('')}`);
  await sheet.waitForFunction(() => [...document.images].every((i) => i.complete));
  await mkdir(new URL('../test-results/', import.meta.url), { recursive: true });
  const out = new URL(`../test-results/look-${id}${phone ? '-phone' : ''}${has('dark') ? '-dark' : ''}.png`, import.meta.url);
  const png = await sheet.screenshot({ fullPage: true });
  await writeFile(out, png);
  // Complete story sheets are kept under their own name, so a later single shot does not replace them.
  if (wantStory && !opt('story') && !phone && !has('dark')) await writeFile(new URL(`../test-results/story-${id}.png`, import.meta.url), png);
  console.log(`${shots.length} shots → ${out.pathname}`);
} catch (err) { problems.push(err.message.split('\n')[0]); } finally { await browser.close(); server.close(); if (slot) await rm(slot, { recursive: true, force: true }); }
if (problems.length) { console.error([...new Set(problems)].map((x) => `PROBLEM: ${x}`).join('\n')); process.exitCode = 1; }
