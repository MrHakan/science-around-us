// Static checks on the catalogue, every topic text, simulation and question story. Plain Node, no
// browser: modules only touch the DOM and the 3D engine inside build(), so importing them is safe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FIELDS, TOPICS, START_PATH, SEA_PATH, GROUPS, groupsIn, topicById, topicsIn } from '../js/topics.js';
import { TEXTBOOKS } from '../js/textbooks.js';
import { QUESTIONS } from '../js/questions.js';
import { findPages } from '../js/find.js';
import { indexes } from '../scripts/index.mjs';
import { checkIdea, checkSim, load } from './rules.mjs';

const partial = process.env.ALLOW_MISSING === '1';

test('catalogue ids are unique, fields are known and links resolve', () => {
  const ids = TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
  for (const t of TOPICS) {
    assert.ok(FIELDS[t.field], `${t.id}: unknown field ${t.field}`);
    assert.match(t.id, /^[a-z0-9-]+$/, `${t.id}: id must be kebab-case`);
    assert.ok(!FIELDS[t.id] && !['questions', 'about', 'sources', 'textbooks'].includes(t.id), `${t.id}: collides with a route`);
    assert.ok(t.short.length > 20 && t.short.length < 140, `${t.id}: short text length ${t.short.length}`);
    assert.ok(t.related.length >= 2, `${t.id}: needs at least two related topics`);
    for (const r of t.related) assert.ok(topicById(r), `${t.id}: related topic ${r} does not exist`);
    assert.ok(!t.related.includes(t.id), `${t.id}: relates to itself`);
  }
  for (const id of [...START_PATH, ...SEA_PATH]) assert.ok(topicById(id), `learning path: ${id} missing`);
});

test('every idea stands in a group and in a textbook chapter', () => {
  for (const f of Object.keys(FIELDS)) {
    assert.ok(GROUPS[f][topicsIn(f)[0].id], `${f}: the first idea must start a group`);
    assert.equal(groupsIn(f).length, Object.keys(GROUPS[f]).length, `${f}: a group starts at an idea that does not exist`);
    assert.equal(groupsIn(f).flatMap((g) => g.topics).length, topicsIn(f).length);
  }
  const used = new Set();
  for (const book of TEXTBOOKS) {
    assert.match(book.url, /^https:\/\//, book.id);
    for (const [unit, ideas] of book.units) {
      assert.ok(unit.length > 3 && unit.length < 110, `${book.id}: ${unit}`);
      for (const id of ideas.split(' ')) { assert.ok(topicById(id), `${book.id}, ${unit}: ${id} does not exist`); used.add(id); }
    }
  }
  for (const t of TOPICS) assert.ok(used.has(t.id), `${t.id}: in no textbook chapter`);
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

test('no code hides behind a line comment', () => {
  // A line such as `x = 1; // why for (…) draw()` never draws. Three labs had one; nothing else notices it.
  const code = /\b(for|if|while) \((let|const|!|[a-z]+[.( ])|;\s*(const|let|return)\b|(^|\s)[a-z]\w*(\.\w+)+(\(| [-+*]?= )[^;]*;/;
  for (const dir of ['sims', 'sim', 'sim/props']) for (const f of readdirSync(new URL(`../js/${dir}/`, import.meta.url)).filter((x) => x.endsWith('.js'))) {
    readFileSync(new URL(`../js/${dir}/${f}`, import.meta.url), 'utf8').split('\n').forEach((line, i) => {
      const note = /\S.*?[;,{}()\]]\s+\/\/ (.*)$/.exec(line)?.[1];
      assert.ok(!note || !code.test(note), `js/${dir}/${f}:${i + 1}: this looks like code that never runs: ${note?.slice(0, 80)}`);
    });
  }
});

test('the search finds every idea by its name, and a question by its words', () => {
  for (const t of TOPICS) assert.equal(findPages(t.id.replaceAll('-', ' '), TOPICS, QUESTIONS).find((x) => !x.q)?.id, t.id, `searching for “${t.id}”`);
  assert.equal(findPages('steel ship', TOPICS, QUESTIONS)[0].slug, 'why-does-a-steel-ship-float');
  assert.equal(findPages('water', TOPICS, QUESTIONS)[0].id, 'water');
  assert.deepEqual(findPages('  ', TOPICS, QUESTIONS), []);
});

test('question and source indexes are up to date (npm run index)', async () => {
  for (const [path, text] of Object.entries(await indexes())) assert.equal(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'), text, `${path} is out of date: run npm run index`);
});

test('the home page scene', async () => { assert.deepEqual(checkSim('_world', await load('sims', '_world')), []); });

for (const t of TOPICS) test(`idea: ${t.id}`, async () => { assert.deepEqual(await checkIdea(t.id, { partial }), []); });
