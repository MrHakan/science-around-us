// The measurable rules for topic texts, simulations and question stories. Each function returns a
// list of problems (empty = fine). Used by `npm test` and by `npm run check -- <id>`.
// The rules themselves are explained in docs/topic-modules.md and docs/sims.md.
import { existsSync, readFileSync } from 'node:fs';
import { TOPICS, topicById } from '../js/topics.js';

export const fileOf = (dir, id) => new URL(`../js/${dir}/${id}.js`, import.meta.url);
export const has = (dir, id) => existsSync(fileOf(dir, id));
export const load = async (dir, id) => (await import(fileOf(dir, id).href)).default;

// Words of an HTML string, ignoring tags (and definitions inside data-def attributes).
export const plainWords = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
const wc = (x) => plainWords(x).length;
// Sentences of an HTML string: split at . ! ? followed by space/end, and at block-level tags.
const splitSentences = (html) => html
  .replace(/<\/(p|li|h\d|td|th|figcaption)>/g, ' ¶ ').replace(/<[^>]+>/g, ' ')
  .split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘(])|¶/).map((x) => x.trim()).filter((x) => wc(x) > 2);

/** Collects failed conditions instead of stopping at the first one. */
const collector = () => { const list = []; const need = (ok, msg) => { if (!ok) list.push(msg); return Boolean(ok); }; return { list, need }; };

// Openings that make texts sound machine-made or talk down to the reader.
const BANNED = /\b(simply|obviously|delve|fascinating|unlock the|in a nutshell|it'?s important to note|let'?s dive|embark|tapestry|testament to)\b/i;

const sourceRules = (need, where, sources, min) => {
  if (!need(Array.isArray(sources) && sources.length >= min, `${where}: at least ${min} sources`)) return;
  for (const x of sources) {
    need(x.title && /^https:\/\/[^\s]+$/.test(x.url || ''), `${where}: source "${x.title}" needs a title and an https address`);
    need(!/\/pages\/([0-9]+-)?introduction/.test(x.url || ''), `${where}: "${x.title}" is the opening page of a chapter; name the section that says it`);
    need(x.year === undefined || (Number.isInteger(x.year) && x.year > 1600 && x.year < 2100), `${where}: source "${x.title}": year must be a number`);
  }
  need(new Set(sources.map((x) => x.url)).size === sources.length, `${where}: the same source twice`);
};

// ---------- js/topics/<id>.js ----------

export function checkTopic(id, mod) {
  const { list, need } = collector();
  const t = topicById(id);
  need(mod.id === t.id && mod.field === t.field, 'id and field must match js/topics.js');
  need(mod.title === t.title, `title must match js/topics.js ("${t.title}")`);
  need(!mod.mount, 'topic modules hold text only; the lab is js/sims/<id>.js');
  if (!need(Array.isArray(mod.sections) && mod.sections.length >= 4, 'at least four sections')) return list;
  for (const s of mod.sections) need(s.title && /^<(p|ul|ol|table|figure)/.test((s.body || '').trim()), `section "${s.title}" needs a title and an HTML body`);
  const words = mod.sections.reduce((n, s) => n + wc(s.body), 0);
  need(words >= 350, `article is only ${words} words (350 or more)`);
  const leavesOut = mod.sections.find((s) => /leaves out|left out|simplif/i.test(s.title));
  need(leavesOut?.deeper, 'needs a "What the lab leaves out" section with deeper: true');

  need(Array.isArray(mod.simple) && mod.simple.length === 3, '`simple` must hold exactly three plain-words points');
  for (const x of mod.simple || []) need(wc(x) >= 6 && wc(x) <= 32, `simple point has ${wc(x)} words (6–32): ${x}`);
  const basic = mod.sections.filter((s) => !s.deeper);
  need(basic.length >= 2 && basic.length <= 5, `2–5 main sections, found ${basic.length}`);
  const basicText = basic.map((s) => s.body).join(' '), basicWords = wc(basicText);
  need(basicWords >= 200 && basicWords <= 700, `main sections have ${basicWords} words (200–700)`);
  const sentences = splitSentences(basicText), avg = basicWords / sentences.length;
  need(avg <= 19, `main text averages ${avg.toFixed(1)} words per sentence (max 19)`);
  for (const sn of sentences) need(wc(sn) <= 38, `sentence too long (${wc(sn)} words): ${sn.slice(0, 90)}…`);
  const all = [...(mod.simple || []), ...mod.sections.map((s) => s.body), ...(mod.everyday || [])].join(' ');
  const terms = [...all.matchAll(/<span class="term" data-def="([^"]*)">([^<]+)<\/span>/g)];
  need(terms.length >= 3, `define at least three terms with <span class="term" data-def="…">, found ${terms.length}`);
  for (const [, def, word] of terms) need(def.length >= 10 && def.length <= 200, `definition of "${word}" is ${def.length} characters (10–200)`);
  need(Array.isArray(mod.tryThis) && mod.tryThis.length >= 3, 'at least three try-this prompts');
  for (const x of mod.tryThis || []) need(wc(x) <= 40, `try-this step has ${wc(x)} words (max 40): ${x}`);
  need(Array.isArray(mod.everyday) && mod.everyday.length >= 3, 'at least three everyday examples');
  need(mod.misconception?.wrong && mod.misconception?.right, 'misconception wrong/right');
  need(mod.relation?.formula && mod.relation?.meaning, 'key relation');
  sourceRules(need, 'sources', mod.sources, 2);

  const choice = (where, { options, answer }, min, max) => {
    if (!need(Array.isArray(options) && options.length >= min && options.length <= max, `${where}: ${min}–${max} options`)) return;
    need(Number.isInteger(answer) && answer >= 0 && answer < options.length, `${where}: answer must index an option`);
    need(new Set(options.map((o) => o.trim().toLowerCase())).size === options.length, `${where}: duplicate options`);
    for (const o of options) {
      need(wc(o) >= 1 && wc(o) <= 16, `${where}: option has ${wc(o)} words (max 16): ${o}`);
      need(!/all of the above|none of the above/i.test(o), `${where}: no "all/none of the above"`);
      need(!/<(?!\/?(i|sub|sup)>)/.test(o), `${where}: only <i>, <sub>, <sup> allowed in options`);
    }
    const len = (o) => o.replace(/<[^>]+>/g, '').length;
    need(len(options[answer] || '') <= Math.max(...options.filter((_, i) => i !== answer).map(len)) * 1.6 + 8, `${where}: the right option is much longer than the others`);
  };
  const pr = mod.predict;
  if (need(pr?.question && pr.check && pr.explain, 'predict needs question, options, answer, check, explain')) {
    need(wc(pr.question) <= 35, `predict question has ${wc(pr.question)} words (max 35)`);
    need(wc(pr.check) <= 30, `predict check has ${wc(pr.check)} words (max 30)`);
    need(wc(pr.explain) <= 45, `predict explain has ${wc(pr.explain)} words (max 45)`);
    choice('predict', pr, 2, 4);
  }
  if (need(Array.isArray(mod.quiz) && mod.quiz.length === 3, 'quiz must hold exactly three questions')) {
    mod.quiz.forEach((x, i) => {
      need(x.q && x.why, `quiz ${i + 1}: needs q, options, answer, why`);
      need(wc(x.q) <= 35, `quiz ${i + 1}: question has ${wc(x.q)} words (max 35)`);
      need(wc(x.why) <= 45, `quiz ${i + 1}: why has ${wc(x.why)} words (max 45)`);
      choice(`quiz ${i + 1}`, x, 3, 4);
    });
    need(new Set(mod.quiz.map((x) => x.answer)).size >= 2, 'quiz: put the right answers in different positions');
  }
  return list;
}

// ---------- js/sims/<id>.js ----------

const kind = (d) => (d.options ? 'choice' : typeof d.value === 'boolean' ? 'toggle' : 'range');
export const anchorNames = (spec) => new Set([...Object.keys(spec.notes || {}), ...(spec.anchors || [])]);

export function checkSim(id, spec) {
  const { list, need } = collector();
  need(spec.id === id, 'spec.id must match the file name');
  need(typeof spec.build === 'function', 'build(s) is missing');
  need(spec.label?.length >= 25 && spec.label.length <= 160, 'label: say in 25–160 characters what is on screen');
  need(spec.views?.home, 'views.home is missing');
  for (const [k, v] of Object.entries(spec.views || {})) need([v.from, v.at].every((q) => Array.isArray(q) && q.length === 3 && q.every(Number.isFinite)), `view "${k}" needs from: [x,y,z] and at: [x,y,z]`);
  for (const [k, l] of Object.entries(spec.readouts || {})) need(typeof l === 'string' || (spec.params?.mode?.options || []).every((o) => l[o.value ?? o]), `readout "${k}" needs a label, or one for every value of mode`);
  need(!spec.mood || ['paper', 'page', 'sky', 'sea', 'night', 'warm', 'body'].includes(spec.mood), `unknown mood "${spec.mood}"`);
  for (const [k, d] of Object.entries(spec.params || {})) {
    need(d.label, `param "${k}" needs a label`);
    if (kind(d) === 'range') need([d.min, d.max, d.value].every(Number.isFinite) && d.min < d.max && d.value >= d.min && d.value <= d.max, `param "${k}": min < max and value between them`);
    if (kind(d) === 'choice') {
      need(d.options.some((o) => (typeof o === 'object' ? o.value : o) === d.value), `param "${k}": value must be one of the options`);
      for (const o of d.options) need(!o.view || spec.views?.[o.view], `param "${k}": unknown view "${o.view}"`);
    }
  }
  // What a reader sees at once: controls whose `when` is satisfied by the starting values.
  const start = Object.fromEntries(Object.entries(spec.params || {}).map(([k, d]) => [k, d.value]));
  const shown = Object.values(spec.params || {}).filter((d) => !d.when || d.when(start)).length;
  need(shown <= 5, `${shown} controls at once: hide some behind a "Show" choice with when: (p) => … (max 5)`);
  need(Object.keys(spec.actions || {}).length <= 6, 'at most six buttons');
  for (const [k, n] of Object.entries(spec.notes || {})) need(n.title && n.text && wc(n.text) <= 32, `note "${k}" needs a title and a text of at most 32 words`);
  need(id.startsWith('_') || Object.keys(spec.notes || {}).length >= 2, 'at least two notes (the i markers on the scene)');
  const src = readFileSync(fileOf('sims', id), 'utf8');
  for (const line of src.match(/^import .+$/gm) || []) need(/ from '\.\.\/(kit|questions|nav|sim\/[a-z]+|vendor\/three|vendor\/land|data\/[a-z-]+)\.js';$/.test(line), `imports only from ../kit.js, ../sim/*.js or ../data/*.js: ${line}`);
  need(!/console\.log\(/.test(src), 'console.log left in the module');
  need(!/\bfetch\(|XMLHttpRequest|setInterval|setTimeout|requestAnimationFrame/.test(src), 'no network calls and no timers: animate in update(dt, t)');
  return list;
}

// ---------- js/stories/<id>.js ----------

export function checkStories(id, stories, spec) {
  const { list, need } = collector();
  if (!need(Array.isArray(stories) && stories.length >= 1, 'export default [ …stories ]')) return list;
  const names = spec && anchorNames(spec);
  for (const st of stories) {
    const at = st.slug || st.q;
    need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(st.slug || ''), `${at}: slug must be kebab-case`);
    need(st.q?.endsWith('?') && wc(st.q) <= 16, `${at}: q must be a question of at most 16 words`);
    need(Array.isArray(st.path) && st.path.length >= 1 && st.path.length <= 4 && st.path.every(topicById), `${at}: path needs 1–4 topic ids`);
    need(st.path?.includes(id), `${at}: path must include "${id}"`);
    need(wc(st.answer) >= 15 && wc(st.answer) <= 62, `${at}: answer has ${wc(st.answer)} words (15–62)`);
    sourceRules(need, at, st.sources, 2);
    if (!need(Array.isArray(st.steps) && st.steps.length >= 3 && st.steps.length <= 7, `${at}: 3–7 steps`)) continue;
    need(st.steps.some((x) => x.memos?.length) && st.steps.filter((x) => x.memos?.length).length >= st.steps.length - 1, `${at}: nearly every step needs a memo on the scene`);
    st.steps.forEach((x, i) => {
      const w = `${at} step ${i + 1}`;
      need(x.title && wc(x.title) <= 8, `${w}: title of at most 8 words`);
      need(wc(x.text) >= 10 && wc(x.text) <= 62, `${w}: text has ${wc(x.text)} words (10–62)`);
      need((x.memos || []).length <= 2, `${w}: at most two memos`);
      for (const m of x.memos || []) need(m.text && wc(m.text) <= 24 && wc(m.title || '') <= 7, `${w}: memo "${m.title || m.text}" too long (title ≤ 7, text ≤ 24 words)`);
      if (!spec) return;
      need(!x.view || spec.views[x.view], `${w}: unknown view "${x.view}"`);
      for (const [k, v] of Object.entries(x.set || {})) {
        const d = spec.params?.[k];
        if (!need(d, `${w}: unknown parameter "${k}"`)) continue;
        if (kind(d) === 'choice') need(d.options.some((o) => (typeof o === 'object' ? o.value : o) === v), `${w}: "${k}" has no option ${JSON.stringify(v)}`);
        else need(typeof v === typeof d.value && (kind(d) !== 'range' || (v >= d.min && v <= d.max)), `${w}: "${k}" = ${JSON.stringify(v)} is out of range`);
      }
      for (const a of [].concat(x.act || [])) need(spec.actions?.[a], `${w}: unknown action "${a}"`);
      for (const m of x.memos || []) need(names.has(m.at), `${w}: unknown anchor "${m.at}" (declare it in notes or anchors)`);
    });
    const all = [st.answer, ...st.steps.flatMap((x) => [x.title, x.text, ...(x.memos || []).flatMap((m) => [m.title || '', m.text])])].join(' ');
    need(!BANNED.test(all), `${at}: avoid "${all.match(BANNED)?.[0]}"`);
    need(!/<(?!\/?(i|b|em|strong|sub|sup)>)/.test(all), `${at}: only <i>, <b>, <em>, <strong>, <sub>, <sup> in texts`);
  }
  return list;
}

/** Names in “…” in the instructions must exist in the model, or readers look for a button that is not there. */
export function checkQuoted(topic, simSource) {
  const src = simSource.toLowerCase(), out = [];
  for (const text of [...(topic.tryThis || []), topic.predict?.check || '']) {
    for (const [, name] of text.matchAll(/“([^”]+)”/g)) {
      if (!src.includes(name.toLowerCase().replace(/[.,…]$/, ''))) out.push(`the instructions name “${name}”, which the 3D model does not have`);
    }
  }
  return out;
}

/** Everything about one idea; missing files are problems unless `partial`. */
export async function checkIdea(id, { partial = false } = {}) {
  const out = [];
  const add = (where, list) => out.push(...list.map((x) => `${where}: ${x}`));
  const missing = (dir) => { if (!partial) out.push(`js/${dir}/${id}.js is missing`); };
  let spec = null;
  if (has('topics', id)) add(`topics/${id}`, checkTopic(id, await load('topics', id))); else missing('topics');
  if (has('sims', id)) { spec = await load('sims', id); add(`sims/${id}`, checkSim(id, spec)); } else missing('sims');
  if (spec && has('topics', id)) add(`topics/${id}`, checkQuoted(await load('topics', id), readFileSync(fileOf('sims', id), 'utf8')));
  if (has('stories', id)) add(`stories/${id}`, checkStories(id, await load('stories', id), spec)); else missing('stories');
  return out;
}

export { TOPICS };
