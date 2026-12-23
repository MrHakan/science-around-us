// Reads the live numbers of the lab in every story step, at a quarter, half, three quarters and the end of its
// time, next to the text of the step. Text and lab can both look right and still contradict each other.
//
//   npm run steps -- skin                                all stories of an idea
//   npm run steps -- skin why-do-you-get-goosebumps      one story
import { createRequire } from 'node:module';
import { startServer } from '../tests/serve.mjs';
import { stepSeconds } from '../js/sim/story.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const [id, only] = process.argv.slice(2);
if (!id) { console.error('usage: npm run steps -- <idea> [question-slug]'); process.exit(2); }
const stories = (await import(`../js/stories/${id}.js`)).default.filter((s) => !only || s.slug === only);
if (!stories.length) { console.error(`${id} has no story "${only}"`); process.exit(2); }

const server = await startServer(0);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 700, height: 500 }, reducedMotion: 'reduce' });
await context.addInitScript(() => { localStorage.setItem('around-us:renderer', 'webgl'); localStorage.setItem('around-us:quality', 'low'); });

for (const story of stories) {
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/science-around-us/questions/${story.slug}/`);
  await page.waitForFunction(() => window.__STORY__ && window.__SIM__, null, { timeout: 60000 });
  await page.evaluate(() => { window.__STORY__.play(false); window.__SIM__.lab.setPaused(true); });
  console.log(`\n# ${story.slug}`);
  for (const [i, step] of story.steps.entries()) {
    const seconds = stepSeconds(step);
    console.log(`\n${i + 1}. ${step.title}: ${step.text.replace(/<[^>]+>/g, '')}`);
    await page.evaluate((n) => window.__STORY__.show(n), i);
    for (const part of [25, 50, 75, 100]) {
      const line = await page.evaluate((s) => {
        for (let t = 0; t < s; t += 0.05) window.__SIM__.advance(0.05);
        return [...document.querySelectorAll('.readouts > div')].map((row) => `${row.children[0].textContent}: ${row.children[1].textContent}`).join(' | ');
      }, seconds / 4);
      console.log(`   ${String(part).padStart(3)} %  ${line}`);
    }
  }
  await page.close();
}
await browser.close();
server.close();
