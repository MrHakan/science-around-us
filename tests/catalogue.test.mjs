// Static checks on the catalogue and every topic module. Runs in plain Node (no browser):
// modules only touch the DOM inside mount(), so importing them here is safe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FIELDS, TOPICS, QUESTIONS, START_PATH, topicById } from '../js/topics.js';

const allowMissing = process.env.ALLOW_MISSING === '1';
// ONLY=atoms,energy checks just those modules (used while several people work on different topics).
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;

// Words of an HTML string, ignoring tags (and definitions inside data-def attributes).
const plainWords = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
// Sentences of an HTML string: split at . ! ? followed by space/end, and at block-level tags.
const splitSentences = (html) => html
  .replace(/<\/(p|li|h\d|td|th|figcaption)>/g, ' ¶ ').replace(/<[^>]+>/g, ' ')
  .split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘(])|¶/).map((x) => x.trim()).filter((x) => plainWords(x).length > 2);
const file = (id) => new URL(`../js/topics/${id}.js`, import.meta.url);

test('catalogue ids are unique, fields are known and links resolve', () => {
  const ids = TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
  for (const t of TOPICS) {
    assert.ok(FIELDS[t.field], `${t.id}: unknown field ${t.field}`);
    assert.match(t.id, /^[a-z0-9-]+$/, `${t.id}: id must be kebab-case`);
    assert.ok(!FIELDS[t.id] && !['questions', 'about'].includes(t.id), `${t.id}: collides with a route`);
    assert.ok(t.short.length > 20 && t.short.length < 140, `${t.id}: short text length ${t.short.length}`);
    assert.ok(t.related.length >= 2, `${t.id}: needs at least two related topics`);
    for (const r of t.related) assert.ok(topicById(r), `${t.id}: related topic ${r} does not exist`);
    assert.ok(!t.related.includes(t.id), `${t.id}: relates to itself`);
  }
  for (const q of QUESTIONS) for (const id of q.path) assert.ok(topicById(id), `question "${q.q}": ${id} missing`);
  for (const id of START_PATH) assert.ok(topicById(id), `start path: ${id} missing`);
});

for (const t of TOPICS) {
  const skip = only && !only.has(t.id) ? 'not in ONLY' : allowMissing && !existsSync(file(t.id)) ? 'not written yet' : false;
  test(`topic module: ${t.id}`, { skip }, async () => {
    assert.ok(existsSync(file(t.id)), `js/topics/${t.id}.js is missing`);
    const mod = (await import(file(t.id).href)).default;
    assert.equal(mod.id, t.id);
    assert.equal(mod.field, t.field);
    assert.equal(mod.title, t.title, 'title must match js/topics.js');
    assert.equal(typeof mod.mount, 'function');
    assert.ok(Array.isArray(mod.sections) && mod.sections.length >= 4, 'at least four sections');
    for (const s of mod.sections) {
      assert.ok(s.title && s.body, 'section needs title and body');
      assert.match(s.body.trim(), /^<(p|ul|ol|table|figure)/, `section "${s.title}" body must be HTML`);
    }
    const words = mod.sections.map((s) => s.body.replace(/<[^>]+>/g, ' ')).join(' ').split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 350, `article is only ${words} words`);
    const leavesOut = mod.sections.find((s) => /leaves out|left out|simplif/i.test(s.title));
    assert.ok(leavesOut, 'needs a "What the lab leaves out" section');

    // Clarity rules (docs/topic-modules.md, "Writing for clarity").
    assert.ok(Array.isArray(mod.simple) && mod.simple.length === 3, '`simple` must hold exactly three plain-words points');
    for (const x of mod.simple) {
      const n = plainWords(x).length;
      assert.ok(n >= 6 && n <= 32, `simple point has ${n} words (6–32): ${x}`);
    }
    assert.ok(leavesOut.deeper, '"What the lab leaves out" belongs under Go deeper (deeper: true)');
    const basic = mod.sections.filter((s) => !s.deeper);
    assert.ok(basic.length >= 2 && basic.length <= 5, `2–5 main sections, found ${basic.length}`);
    const basicText = basic.map((s) => s.body).join(' ');
    const basicWords = plainWords(basicText).length;
    assert.ok(basicWords >= 200 && basicWords <= 700, `main sections have ${basicWords} words (200–700)`);
    const sentences = splitSentences(basicText);
    const avg = basicWords / sentences.length;
    assert.ok(avg <= 19, `main text averages ${avg.toFixed(1)} words per sentence (max 19)`);
    for (const sn of sentences) assert.ok(plainWords(sn).length <= 38, `sentence too long (${plainWords(sn).length} words): ${sn.slice(0, 90)}…`);
    const all = [...mod.simple, ...mod.sections.map((s) => s.body), ...mod.everyday].join(' ');
    const terms = [...all.matchAll(/<span class="term" data-def="([^"]*)">([^<]+)<\/span>/g)];
    assert.ok(terms.length >= 3, `define at least three terms with <span class="term" data-def="…">, found ${terms.length}`);
    for (const [, def, word] of terms) assert.ok(def.length >= 10 && def.length <= 200, `definition of "${word}" is ${def.length} chars (10–200)`);
    assert.ok(Array.isArray(mod.tryThis) && mod.tryThis.length >= 3, 'at least three try-this prompts');
    for (const x of mod.tryThis) assert.ok(plainWords(x).length <= 40, `try-this step too long: ${x}`);
    assert.ok(Array.isArray(mod.everyday) && mod.everyday.length >= 3, 'at least three everyday examples');
    assert.ok(mod.misconception?.wrong && mod.misconception?.right, 'misconception wrong/right');
    assert.ok(mod.relation?.formula && mod.relation?.meaning, 'key relation');
    assert.ok(Array.isArray(mod.sources) && mod.sources.length >= 2, 'at least two sources');
    for (const s of mod.sources) assert.match(s.url, /^https:\/\//, `source ${s.title} must be https`);
    const src = readFileSync(file(t.id), 'utf8');
    assert.ok(!/console\.log\(/.test(src), 'no console.log left in module');
    assert.ok(!/\bfetch\(|XMLHttpRequest|import\(\s*['"`]https?:/.test(src), 'labs must run offline (no network calls)');
    for (const line of src.match(/^import .+$/gm) || []) {
      assert.match(line, / from '\.\.\/(kit|data\/[a-z-]+)\.js';$/, `imports only from ../kit.js or ../data/: ${line}`);
    }
  });
}
