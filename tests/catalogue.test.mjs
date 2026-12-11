// Static checks on the catalogue and every topic module. Runs in plain Node (no browser):
// modules only touch the DOM inside mount(), so importing them here is safe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FIELDS, TOPICS, QUESTIONS, START_PATH, topicById } from '../js/topics.js';

const allowMissing = process.env.ALLOW_MISSING === '1';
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
  test(`topic module: ${t.id}`, { skip: allowMissing && !existsSync(file(t.id)) ? 'not written yet' : false }, async () => {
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
    assert.ok(mod.sections.some((s) => /leaves out|left out|simplif/i.test(s.title)), 'needs a "What the lab leaves out" section');
    assert.ok(Array.isArray(mod.everyday) && mod.everyday.length >= 3, 'at least three everyday examples');
    assert.ok(mod.misconception?.wrong && mod.misconception?.right, 'misconception wrong/right');
    assert.ok(mod.relation?.formula && mod.relation?.meaning, 'key relation');
    assert.ok(Array.isArray(mod.tryThis) && mod.tryThis.length >= 3, 'at least three try-this prompts');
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
