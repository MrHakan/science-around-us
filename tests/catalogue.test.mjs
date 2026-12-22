// Static checks on the catalogue, every topic text, simulation and question story. Plain Node, no
// browser: modules only touch the DOM and the 3D engine inside build(), so importing them is safe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FIELDS, TOPICS, START_PATH, SEA_PATH, topicById } from '../js/topics.js';
import { QUESTIONS } from '../js/questions.js';
import { indexes } from '../scripts/index.mjs';
import { checkIdea, checkSim, load } from './rules.mjs';

const partial = process.env.ALLOW_MISSING === '1';

test('catalogue ids are unique, fields are known and links resolve', () => {
  const ids = TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
  for (const t of TOPICS) {
    assert.ok(FIELDS[t.field], `${t.id}: unknown field ${t.field}`);
    assert.match(t.id, /^[a-z0-9-]+$/, `${t.id}: id must be kebab-case`);
    assert.ok(!FIELDS[t.id] && !['questions', 'about', 'sources'].includes(t.id), `${t.id}: collides with a route`);
    assert.ok(t.short.length > 20 && t.short.length < 140, `${t.id}: short text length ${t.short.length}`);
    assert.ok(t.related.length >= 2, `${t.id}: needs at least two related topics`);
    for (const r of t.related) assert.ok(topicById(r), `${t.id}: related topic ${r} does not exist`);
    assert.ok(!t.related.includes(t.id), `${t.id}: relates to itself`);
  }
  for (const id of [...START_PATH, ...SEA_PATH]) assert.ok(topicById(id), `learning path: ${id} missing`);
});

test('no stray files and no duplicate questions', () => {
  for (const dir of ['topics', 'sims', 'stories']) {
    for (const f of readdirSync(new URL(`../js/${dir}/`, import.meta.url))) {
      const id = f.replace(/\.js$/, '');
      assert.ok(id.startsWith('_') || topicById(id), `js/${dir}/${f} belongs to no topic`);
    }
  }
  assert.equal(new Set(QUESTIONS.map((q) => q.slug)).size, QUESTIONS.length, 'duplicate question slug');
  assert.equal(new Set(QUESTIONS.map((q) => q.q.toLowerCase())).size, QUESTIONS.length, 'duplicate question');
});

test('question and source indexes are up to date (npm run index)', async () => {
  for (const [path, text] of Object.entries(await indexes())) assert.equal(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'), text, `${path} is out of date: run npm run index`);
});

test('the home page scene', async () => { assert.deepEqual(checkSim('_world', await load('sims', '_world')), []); });

for (const t of TOPICS) test(`idea: ${t.id}`, async () => { assert.deepEqual(await checkIdea(t.id, { partial }), []); });
