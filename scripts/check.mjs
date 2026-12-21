// Fast check of the text, simulation and stories of one or more ideas (no browser):
//   npm run check -- atoms energy        npm run check          (everything)
import { TOPICS, checkIdea } from '../tests/rules.mjs';
const ids = process.argv.slice(2).filter((a) => !a.startsWith('-'));
let bad = 0;
for (const id of ids.length ? ids : TOPICS.map((t) => t.id)) {
  if (!TOPICS.some((t) => t.id === id)) { console.log(`${id}: not in js/topics.js`); bad += 1; continue; }
  const problems = await checkIdea(id);
  bad += problems.length;
  console.log(problems.length ? problems.map((p) => `✗ ${p}`).join('\n') : `✓ ${id}`);
}
if (bad) { console.log(`${bad} problem(s)`); process.exitCode = 1; }
