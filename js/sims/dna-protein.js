// From DNA to protein in four scenes: one short gene copied and read letter by letter, the whole human
// code as a wall of books, the same genes switched on differently in three cells, and an mRNA vaccine.
import { fmt, clamp, lerp } from '../kit.js';
import { person, dna, virus } from '../sim/props.js';

const ease = (x) => x * x * (3 - 2 * x), ramp = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
// The genetic code: first, second and third letter in the order U C A G.
const WORDS = 'Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr STOP STOP Cys Cys STOP Trp Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'.split(' ');
const word = (c) => WORDS[[...c].reduce((n, l) => n * 4 + 'UCAG'.indexOf(l), 0)];
const GENE = 'ATGGCTTTCGGTAAGTGCGACTAA', TYPOS = { none: GENE, silent: 'ATGGCCTTCGGTAAGTGCGACTAA', swap: 'ATGGCTTTCGATAAGTGCGACTAA', stop: 'ATGGCTTTCGGTTAGTGCGACTAA', lost: 'ATGGTTTCGGTAAGTGCGACTAA' };
const FULL = { Met: 'methionine', Ala: 'alanine', Phe: 'phenylalanine', Gly: 'glycine', Lys: 'lysine', Cys: 'cysteine', Asp: 'aspartate', Val: 'valine', Ser: 'serine', Thr: 'threonine' };

export default {
  id: 'dna-protein',
  label: 'A short gene as a ladder of letters, copied into a message that a ribosome turns into a chain',
  shadow: 7,
  views: {
    home: { from: [0.9, 2.9, 8.6], at: [0, 1.75, 0] },
    ladder: { from: [-1.6, 3.3, 5.4], at: [-1.5, 2.55, 0] },
    chain: { from: [1.7, 2.1, 6.2], at: [0.9, 1.2, 0] },
    library: { from: [1.2, 2.1, 6.3], at: [0, 1.42, 0] },
    cells: { from: [0.7, 3, 8.2], at: [0.1, 1.5, 0] },
    vaccine: { from: [-0.4, 7.3, 6], at: [-0.7, 0, 0.1] },
    message: { from: [0.3, 4.5, 3.8], at: [0.3, 0, -0.1] },
    drop: { from: [-1.9, 3.1, 2.3], at: [-2.2, 0.15, -0.75] },
    outside: { from: [-1.7, 5, 4.2], at: [-1.75, 0, 0.1] },
  },
  params: {
    mode: { label: 'Show', value: 'read', options: [{ value: 'read', label: 'Read a gene', view: 'home' }, { value: 'library', label: 'The whole code', view: 'library' }, { value: 'cells', label: 'Three kinds of cell', view: 'cells' }, { value: 'vaccine', label: 'mRNA vaccine', view: 'vaccine' }] },
    part: { label: 'Progress', min: 0, max: 100, step: 1, value: 72, unit: '%', when: (p) => p.mode === 'read' },
    typo: { label: 'Spelling of the gene', value: 'none', options: [{ value: 'none', label: 'Correct' }, { value: 'silent', label: 'Harmless swap' }, { value: 'swap', label: 'Harmful swap' }, { value: 'stop', label: 'Early stop' }, { value: 'lost', label: 'One letter lost' }], when: (p) => p.mode === 'read' },
    recipes: { label: 'Pull out the recipes', value: false, when: (p) => p.mode === 'library' },
    cell: { label: 'Cell', value: 'nerve', options: [{ value: 'nerve', label: 'Nerve cell' }, { value: 'muscle', label: 'Muscle cell' }, { value: 'skin', label: 'Skin cell' }], when: (p) => p.mode === 'cells' },
    time: { label: 'Time since the jab', min: 0, max: 6, step: 0.05, value: 0, digits: 1, when: (p) => p.mode === 'vaccine' },
  },
  actions: { go: { label: 'Read the gene', primary: true }, word: 'Next three letters' },
  readouts: { a: 'Now', b: 'Letters', c: 'Result' },
  notes: {
    pair: { title: 'Letter pairs', text: 'A always sits opposite T, and C opposite G. So each side of the ladder fixes the other.' },
    ribo: { title: 'The ribosome', text: 'It reads three letters at a time and hooks on the building block they stand for.' },
    shelf: { title: 'A thousand thick books', text: 'All 3.1 billion letters of human DNA would fill about this many books of a thousand pages each.' },
    lamp: { title: 'Genes along the thread', text: 'Each lamp stands for a few hundred genes. Green ones are used by almost every cell, orange ones only by this kind.' },
    core: { title: 'The nucleus', text: 'Your DNA stays in here. The message from the vaccine never goes in.' },
  },
  anchors: ['copy', 'word', 'chainEnd', 'typoAt', 'recipe', 'person', 'cellAt', 'special', 'bubble', 'message', 'spike', 'watcher', 'antibody', 'caught'],

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { read: gene(s), library: library(s), cells: cells(s), vaccine: vaccine(s) }; let tick = 1, auto = false, mine = false;
    const put = (v) => { mine = true; s.set('part', v); mine = false; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; tick = 1; }, part() { if (!mine) auto = false; }, typo: () => scenes.read.spell(), cell: () => scenes.cells.pick(), recipes() {} },
      act: { go() { s.set('mode', 'read'); put(0); auto = true; }, word() { s.set('mode', 'read'); auto = false; put(p.part < 40 ? 45 : p.part >= 99 ? 45 : Math.min(100, 45 + (Math.floor((p.part - 45) / 6.875 + 0.05) + 1) * 6.875)); } },
      update(dt, t) { if (auto && p.mode === 'read') { put(Math.min(100, p.part + dt * 8)); if (p.part >= 100) auto = false; } const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
    };
  },
};

// ---------- 1. one short gene ----------

function gene(s) {
  const { p } = s, root = s.add(s.group()), STEP = 0.29, X = (i) => (i - 11.5) * STEP, tint = { A: 'green', T: 'red', G: 'yellow', C: 'blue', U: 'orange' }, pair = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const print = (text, name, w = 64, size = 44) => s.paint(w, 64, (ctx) => { const c = s.tone(name).lerp(s.tone('white'), 0.32); ctx.fillStyle = `#${c.getHexString()}`; ctx.fillRect(0, 0, w, 64); ctx.fillStyle = '#15130f'; ctx.font = `700 ${size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, w / 2, 35); });
  const tileShape = new s.THREE.BoxGeometry(0.25, 0.34, 0.16), mats = Object.fromEntries(Object.keys(tint).map((l) => [l, s.textured(tileShape, print(l, tint[l])).material]));
  const tile = () => { const m = new s.THREE.Mesh(tileShape, mats.A); root.add(m); return m; }, top = [], low = [], msg = []; for (let i = 0; i < 24; i++) { top.push(tile()); low.push(tile()); msg.push(tile()); }
  const railA = s.rope(60, 'accent', { r: 0.055 }), railB = s.rope(60, 'steel', { r: 0.055 }), spine = s.rope(30, 'orange', { r: 0.045 }); for (const r of [railA, railB, spine]) root.add(r.bodies.mesh, r.joints.mesh);
  const copier = s.blob(0.62, 'violet', { bump: 0.18, seed: 3, squash: [1, 0.95, 1] }); copier.material = copier.material.clone(); root.add(copier);
  const ribo = s.group(s.blob(0.86, 'brown', { bump: 0.14, seed: 6, squash: [1, 0.85, 1], at: [0, 0.42, -0.62] }), s.blob(0.62, 'gold', { bump: 0.14, seed: 9, squash: [1, 0.62, 1], at: [0, -0.36, -0.5] })); root.add(ribo);
  const names = Object.keys(FULL), shades = ['teal', 'yellow', 'violet', 'white', 'blue', 'green', 'red', 'orange', 'pink', 'gold'], bead = new s.THREE.BoxGeometry(0.46, 0.32, 0.3), acid = Object.fromEntries(names.map((n, i) => [n, s.textured(bead, print(n, shades[i], 92, 38)).material])), beads = Array.from({ length: 8 }, () => { const m = new s.THREE.Mesh(bead, acid.Met); root.add(m); return m; }), link = s.rope(10, 'ink', { r: 0.03 }); root.add(link.bodies.mesh, link.joints.mesh);
  const words = () => { const code = TYPOS[p.typo].replace(/T/g, 'U'), out = []; for (let i = 0; i + 3 <= code.length; i += 3) { const w = word(code.slice(i, i + 3)); out.push(w); if (w === 'STOP') break; } return out; };
  let list = words(), code = GENE; const CY = 1.33, mark = s.box(3 * STEP + 0.03, 0.44, 0.02, 'ink', { opacity: 0.0, cast: false }); root.add(mark);
  const spell = () => { code = TYPOS[p.typo]; list = words(); for (let i = 0; i < 24; i++) { const l = code[i]; top[i].visible = low[i].visible = !!l; if (!l) continue; top[i].material = mats[l]; low[i].material = mats[pair[l]]; msg[i].material = mats[l === 'T' ? 'U' : l]; } };
  spell(); const spot = { silent: 5, swap: 10, stop: 12, lost: 4 }, copied = () => clamp(p.part / 42, 0, 1) * code.length, done = () => clamp((p.part - 45) / 55, 0, 1) * 8;
  s.label('DNA', () => root.visible && [X(-1.2), 2.95, 0], { side: 'left', plain: true }); s.label('message', () => root.visible && p.part > 6 && [X(-0.9), CY, 0.1], { side: 'left', plain: true }); s.label('ribosome', () => root.visible && ribo.visible && [ribo.position.x + 0.72, CY + 0.5, -0.4], { side: 'right', plain: true });
  const flag = s.label('changed here', () => root.visible && p.typo !== 'none' && [X(spot[p.typo]), 3.42, 0], { side: 'top', tone: 'bad' }); s.anchor('typoAt', () => root.visible && p.typo !== 'none' && [X(spot[p.typo]), 3.1, 0.15]);
  s.anchor('pair', () => root.visible && [X(4), 2.78, 0.12]); s.anchor('ribo', () => root.visible && ribo.visible && [ribo.position.x + 0.5, CY + 0.62, -0.1]); s.anchor('copy', () => root.visible && p.part > 4 && [X(clamp(copied() - 5, 0, 22)), CY + 0.12, 0.12]);
  s.anchor('word', () => root.visible && p.part > 44 && [ribo.position.x, CY + 0.12, 0.12]); s.anchor('chainEnd', () => root.visible && p.part > 60 && [beads[0].position.x, beads[0].position.y, 0.2]);
  return {
    root, spell,
    update(dt, t) {
      // The ladder is open around the copying machine and closed elsewhere.
      const n = copied(), at = n - 0.5, copying = p.part < 43; const A = [], B = [];
      for (let i = 0; i < 24; i++) { const gap = copying && p.part > 0 ? 0.32 * Math.exp(-(((i - at) / 2.6) ** 2)) : 0, y = 2.92 + 0.03 * Math.sin(t + i * 0.4); top[i].position.set(X(i), y + 0.18 + gap, 0); low[i].position.set(X(i), y - 0.18 - gap * 0.6, 0); if (code[i]) { A.push([X(i), y + 0.4 + gap, 0]); B.push([X(i), y - 0.4 - gap * 0.6, 0]); } }
      railA.set(A); railB.set(B); copier.visible = copying && p.part > 0; copier.position.set(X(at), 2.92, -0.5); copier.rotation.y = t * 0.2;
      const M = []; for (let i = 0; i < 24; i++) { const on = i < n && !!code[i], fresh = copying ? clamp((n - i) / 4, 0, 1) : 1; msg[i].visible = on; if (on) { msg[i].position.set(X(i), lerp(2.3, CY, ease(fresh)) + 0.02 * Math.sin(t * 1.4 + i * 0.5), 0.02); M.push([X(i), msg[i].position.y - 0.21, 0.02]); } } if (M.length > 1) spine.set(M); spine.bodies.mesh.visible = spine.joints.mesh.visible = M.length > 1;
      const d = done(), end = list.length - (list[list.length - 1] === 'STOP' ? 1 : 0), k = Math.min(d, end), slot = Math.min(Math.floor(d), list.length - 1), into = d - Math.floor(d); ribo.visible = p.part > 43; const rx = lerp(X(slot * 3 + 1), X(Math.min(slot + 1, list.length - 1) * 3 + 1), ramp(into, 0.6, 1)), off = d > list.length - 0.05 || (list[slot] === 'STOP' && into > 0.7); ribo.position.set(rx, CY + (off ? -0.12 : 0), off ? -0.35 : 0);
      mark.position.set(rx, CY, 0.12); const L = []; const made = Math.min(end, Math.floor(k + 0.55));
      beads.forEach((b, i) => { b.visible = i < made; if (!b.visible) return; b.material = acid[list[i]]; const back = made - 1 - i; b.position.lerp(new s.THREE.Vector3(off ? rx - 0.9 - back * 0.52 + 0.4 : rx - 0.05 - back * 0.5, off ? 0.45 + 0.12 * Math.sin(i * 1.5 + t) : CY - 0.62 - 0.1 * Math.sin(back * 1.3), off ? 0.5 : 0.35 + 0.12 * Math.cos(back)), b.userData.on ? Math.min(1, dt * 5) : 1); b.userData.on = true; L.push(b.position.toArray()); });
      beads.forEach((b) => { if (!b.visible) b.userData.on = false; }); if (L.length > 1) link.set(L); link.bodies.mesh.visible = link.joints.mesh.visible = L.length > 1; flag.show(p.typo !== 'none');
    },
    read() {
      const d = done(), slot = Math.min(Math.floor(d), list.length - 1), c = code.replace(/T/g, 'U').slice(slot * 3, slot * 3 + 3), n = list.filter((w) => w !== 'STOP').length;
      s.read('a', p.part < 43 ? 'Copying the gene into a message' : d < list.length ? 'Reading the message' : 'Finished'); s.read('b', p.part < 43 ? `${fmt(copied(), 0)} of ${code.length} copied` : `${c} means ${list[slot] === 'STOP' ? 'stop' : FULL[list[slot]]}`);
      s.read('c', { none: `A chain of ${n} building blocks`, silent: 'GCC also means alanine: same chain', swap: 'One building block is different', stop: `Cut short after ${n} building blocks`, lost: 'Every block after the first is wrong' }[p.typo]);
    },
  };
}

// ---------- 2. the whole code as books ----------

function library(s) { // 1 unit = 1 metre: a thousand books, 4 centimetres thick, on ten shelves
  const { p } = s, root = s.add(s.group()), rand = s.rng(2), W = 4.1, H = 2.95; root.add(s.box(W + 0.1, H + 0.06, 0.03, 'darkwood', { at: [0, H / 2 + 0.03, -0.32] }));
  for (let k = 0; k <= 10; k++) root.add(s.box(W, 0.025, 0.3, 'wood', { at: [0, 0.02 + k * 0.293, -0.17] })); for (const x of [-1, 1]) root.add(s.box(0.05, H + 0.06, 0.32, 'wood', { at: [x * (W / 2 + 0.02), H / 2 + 0.03, -0.16] }));
  const books = s.many(new s.THREE.BoxGeometry(0.036, 0.235, 0.19), 1000, 'white'), covers = ['blue', 'teal', 'grey', 'brown', 'steel'].map((n) => s.tone(n).lerp(s.tone('white'), 0.15)), B = Array.from({ length: 1000 }, (_, i) => ({ x: -W / 2 + 0.045 + (i % 100) * 0.0406, y: 0.153 + Math.floor(i / 100) * 0.293, h: rand.range(0.9, 1.05), c: covers[rand.int(0, 4)] })); root.add(books.mesh);
  const picks = Array.from({ length: 15 }, (_, i) => 33 + i * 66 + (i * 17) % 23), hot = s.tone('orange'), q = new s.THREE.Quaternion(); let out = p.recipes ? 1 : 0; const who = person(s, { h: 1.75, shirt: 'yellow' }); who.position.set(1.35, 0, 0.75); who.rotation.y = -0.5 + Math.PI; root.add(who);
  s.anchor('shelf', () => root.visible && [-0.95, 1.62, 0]); s.anchor('recipe', () => root.visible && [B[picks[6]].x, B[picks[6]].y, 0.18]); s.anchor('person', () => root.visible && [1.35, 1.4, 0.75]);
  return {
    root,
    update(dt) { out += clamp((p.recipes ? 1 : 0) - out, -dt * 1.5, dt * 1.5); B.forEach((b, i) => { const k = picks.includes(i); books.turn(i, b.x, b.y, -0.14 + (k ? 0.17 * ease(out) : 0), b.h, q).tint(i, k ? b.c.clone().lerp(hot, ease(out)) : b.c.clone().lerp(s.tone('white'), 0.55 * ease(out))); }); books.done(); },
    read() { s.read('a', '1,000 books of 1,000 pages'); s.read('b', '3.1 billion, copied into almost every cell'); s.read('c', p.recipes ? 'Recipes for proteins fill only about 15 of the books' : 'All of this fits into a speck you cannot see'); },
  };
}

// ---------- 3. three kinds of cell, one code ----------

function cells(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(27), at = (i) => { const row = Math.floor(i / 10), k = i % 10; return [-3.35 + (row % 2 ? 9 - k : k) * 0.33, 2.75 - row * 0.45, 0]; };
  const path = []; for (let i = 0; i < 60; i++) { path.push(at(i)); if (i % 10 === 9 && i < 59) { const [x, y] = at(i); path.push([x + (Math.floor(i / 10) % 2 ? -0.2 : 0.2), y - 0.22, 0]); } } root.add(s.tube(path, 0.05, 'steel', { seg: 420 }));
  const lamps = s.many('ball', 60, 'white', { r: 0.115, seg: 2 }); root.add(lamps.mesh); const kinds = ['nerve', 'muscle', 'skin'], order = Array.from({ length: 60 }, (_, i) => i).sort(() => rand() - 0.5), role = (i) => { const r = order.indexOf(i); return r < 24 ? 'all' : r < 42 ? kinds[(r - 24) % 3] : 'off'; }, roles = Array.from({ length: 60 }, (_, i) => role(i));
  const nerve = s.group(s.blob(0.5, 'yellow', { bump: 0.2, seed: 2 }), s.ball(0.2, 'violet', { at: [0.05, 0.05, 0.36] })), muscle = s.group(), skin = s.group();
  for (let i = 0; i < 7; i++) { const a = 0.7 + i * 0.75, l = rand.range(0.7, 1.0), c = Math.cos(a), d = Math.sin(a), tip = [c * (0.4 + l), d * (0.4 + l) * 0.9, rand.range(-0.2, 0.2)]; if (i < 6) { nerve.add(s.tube([[c * 0.3, d * 0.3, 0], [c * 0.75, d * 0.7 + 0.08, 0.05], tip], 0.07, 'yellow')); for (const b of [-0.35, 0.35]) nerve.add(s.tube([[c * 0.8, d * 0.75, 0.04], [Math.cos(a + b) * (0.5 + l * 0.7), Math.sin(a + b) * (0.45 + l * 0.7), 0.1], [Math.cos(a + b) * (0.55 + l), Math.sin(a + b) * (0.5 + l), 0.1]], 0.04, 'yellow')); } }
  nerve.add(s.tube([[0.3, -0.25, 0], [0.9, -0.75, 0.1], [1.35, -1.0, 0], [1.9, -1.1, 0]], 0.075, 'yellow')); nerve.position.set(1.65, 1.75, 0);
  muscle.add(s.capsule(0.42, 2.3, 'muscle', { rot: [0, 0, Math.PI / 2] })); for (let i = 0; i < 17; i++) { const x = -1.15 + i * 0.144; muscle.add(s.ring(0.418, 0.022, i % 2 ? 'blood' : 'skin', { rot: [0, Math.PI / 2, 0], at: [x, 0, 0] })); } for (const x of [-0.7, 0.2, 0.95]) { const n = s.ball(0.14, 'violet', { at: [x, 0.12, 0.38] }); n.scale.set(1.5, 0.8, 0.5); muscle.add(n); } muscle.position.set(1.85, 1.55, 0); muscle.rotation.z = 0.12;
  const hex = (r) => Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * 2 * Math.PI) * r, Math.sin((i / 6) * 2 * Math.PI) * r]); for (const [x, z, y] of [[0, 0, 0], [0.98, 0.56, 0], [0.98, -0.56, 0], [-0.98, 0.56, 0], [-0.98, -0.56, 0], [0, 1.12, 0], [0, -1.12, 0]]) { const main = !x && !z; const h = s.extrude(hex(0.61), main ? 0.42 : 0.26, main ? 'orange' : 'skin', { bevel: 0.04, rot: [-Math.PI / 2, 0, 0], at: [x, y, z] }); skin.add(h); const n = s.ball(0.17, 'violet', { at: [x, (main ? 0.46 : 0.3), z] }); n.scale.y = 0.35; skin.add(n); } skin.position.set(1.85, 1.15, 0); skin.rotation.x = 0.45;
  const M = { nerve, muscle, skin }; root.add(nerve, muscle, skin); const grey = s.tone('grey').lerp(s.tone('white'), 0.35), green = s.tone('green'), warm = s.tone('orange'); let glow = 0;
  const flow = s.many('ball', 26, 'orange', { r: 0.05, seg: 1, cast: false }); root.add(flow.mesh); const lit = () => roles.map((r, i) => (r === p.cell ? i : -1)).filter((i) => i >= 0); let own = lit();
  s.label('the same DNA', () => root.visible && [-1.9, 3.0, 0], { side: 'top', plain: true }); s.label('nerve cell', () => root.visible && p.cell === 'nerve' && [1.7, 0.45, 0], { side: 'bottom', plain: true }); s.label('muscle cell', () => root.visible && p.cell === 'muscle' && [1.85, 0.95, 0], { side: 'bottom', plain: true }); s.label('skin cell', () => root.visible && p.cell === 'skin' && [1.85, 0.3, 1], { side: 'bottom', plain: true });
  s.anchor('lamp', () => root.visible && at(roles.indexOf('all'))); s.anchor('special', () => root.visible && at(own[1])); s.anchor('cellAt', () => root.visible && [p.cell === 'nerve' ? 1.75 : 1.9, p.cell === 'skin' ? 1.55 : 1.8, 0.45]);
  return {
    root, pick() { own = lit(); glow = 0; },
    update(dt, t) { glow = Math.min(1, glow + dt * 1.6); for (const k of kinds) { M[k].visible = k === p.cell; M[k].scale.setScalar(0.7 + 0.3 * ease(glow)); } nerve.rotation.y = 0.15 * Math.sin(t * 0.4); roles.forEach((r, i) => { const on = r === 'all' || r === p.cell; lamps.at(i, ...at(i), on ? 1.15 : 0.8).tint(i, r === 'all' ? green : on ? warm : grey); }); lamps.done(); for (let i = 0; i < 26; i++) { const f = (i / 26 + t * 0.16) % 1, [x, y] = at(own[i % own.length]), e = ease(f); flow.at(i, lerp(x, 1.5, e), lerp(y, 1.5, e) + 0.35 * Math.sin(f * Math.PI), 0.35 * Math.sin(f * Math.PI) + 0.25, Math.sin(f * Math.PI) * 1.1 + 0.01); } flow.done(); },
    read() { s.read('a', { nerve: 'Nerve cell: carries signals', muscle: 'Muscle cell: pulls', skin: 'Skin cell: makes a tough cover' }[p.cell]); s.read('b', 'The same 3.1 billion in all three'); s.read('c', 'About half of the genes are on, a different half in each'); },
  };
}

// ---------- 4. an mRNA vaccine ----------

const WHEN = ['The jab goes into a muscle', 'First hours: the bubble is taken in', 'First day: ribosomes read the message', 'Days 1 to 7: spikes on show', 'Weeks 1 to 2: the immune system reacts', 'After 2 weeks: message and spikes are gone', 'Months later: the real virus arrives'];

function vaccine(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(31), T = s.THREE, CX = 0.95, RX = 2.25, RZ = 1.72, V = (x, y, z) => new T.Vector3(x, y, z), up = V(0, 1, 0), q = new T.Quaternion();
  const bowl = (rx, rz, deep, name) => { const m = s.mesh(new T.SphereGeometry(1, 56, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), name, { side: 'double' }); m.scale.set(rx, deep, rz); return m; }, oval = (rx, rz) => Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * 2 * Math.PI) * rx, Math.sin((i / 72) * 2 * Math.PI) * rz]), lid = (rx, rz, fill, edge, r) => s.group(s.extrude(oval(rx, rz), 0.04, fill, { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0] }), s.tube(oval(rx, rz).map(([x, z]) => [x, 0, z]), r, edge, { closed: true, seg: 160 }));
  const cell = s.group(bowl(RX, RZ, 1.1, 'skin'), lid(RX, RZ, s.tone('skin').lerp(s.tone('white'), 0.6), 'orange', 0.075)); cell.position.set(CX, 0, 0); root.add(cell);
  const core = s.group(lid(0.68, 0.6, s.tone('violet').lerp(s.tone('white'), 0.5), 'violet', 0.05)), code = dna(s, { pairs: 14, r: 0.17, rise: 0.075, turn: 0.55 }); code.rotation.z = Math.PI / 2; code.position.y = 0.14; core.add(code); core.position.set(CX + 1.1, 0.03, 0.25); root.add(core);
  // A bubble of fat with the message coiled up inside.
  const bubble = s.group(), skinA = s.ball(0.52, 'yellow', { opacity: 0.25, cast: false }), dots = s.many('ball', 70, 'gold', { r: 0.045, seg: 1 }); for (let i = 0; i < 70; i++) { const y = 1 - (2 * (i + 0.5)) / 70, a = i * 2.39996, k = Math.sqrt(1 - y * y); dots.at(i, Math.cos(a) * k * 0.52, y * 0.52, Math.sin(a) * k * 0.52); } dots.done(); bubble.add(skinA, dots.mesh); root.add(bubble);
  const strand = s.rope(44, 'red', { r: 0.035 }), ticks = s.many('ball', 44, 'red', { r: 0.055, seg: 1 }); root.add(strand.bodies.mesh, strand.joints.mesh, ticks.mesh); const coil = Array.from({ length: 44 }, (_, i) => { const a = i * 0.9, y = -0.8 + (1.6 * i) / 43; return V(Math.cos(a) * 0.3 * Math.sqrt(1 - y * y * 0.8), y * 0.34, Math.sin(a) * 0.3 * Math.sqrt(1 - y * y * 0.8)); }), line = Array.from({ length: 44 }, (_, i) => V(CX - 1.65 + (i / 43) * 1.95, 0.13, -0.35 + 0.16 * Math.sin(i * 0.42)));
  const robots = [0.2, 0.5, 0.8].map(() => { const g = s.group(s.ball(0.17, 'brown', { at: [0, 0.03, -0.08] }), s.ball(0.12, 'gold', { at: [0, 0.03, 0.13] })); root.add(g); return g; });
  // Spike proteins: made at the ribosomes, then shown on the outside of the cell.
  const NS = 13, club = s.group; const spikes = Array.from({ length: NS }, (_, i) => { const g = club(s.cyl(0.035, 0.24, 'teal', { at: [0, 0.12, 0] }), ...[0, 1, 2].map((k) => s.ball(0.075, 'teal', { at: [0.055 * Math.cos(k * 2.1), 0.28, 0.055 * Math.sin(k * 2.1)], seg: 14 }))), a = Math.PI * (0.62 + (0.76 * i) / (NS - 1)); root.add(g); return { g, i, to: V(CX + Math.cos(a) * RX, 0.02, Math.sin(a) * RZ), dir: V(Math.cos(a) / RX, 0.12, Math.sin(a) / RZ).normalize() }; });
  // Y-shaped antibodies as one shape used many times.
  const yShape = (() => { const parts = [[0, 0, 0, 0, 0.17], [0, 0.17, -0.1, 0.31, 0.17], [0, 0.17, 0.1, 0.31, 0.17]].map(([x0, y0, x1, y1]) => [V(x0, y0, 0), V(x1, y1 || 0.17, 0)]); parts[0][1].set(0, 0.17, 0); const P = [], N = []; for (const [a, b] of parts) { const g = new T.CylinderGeometry(0.028, 0.028, a.distanceTo(b), 8).toNonIndexed(), d = b.clone().sub(a).normalize(); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d)); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, 0); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; })(), NAB = 40, anti = s.many(yShape, NAB, 'blue'); root.add(anti.mesh);
  const guard = s.group(s.ball(0.46, 'blue', { seg: 36 }), ...Array.from({ length: 14 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 14, a = i * 2.39996, k = Math.sqrt(1 - y * y), m = new T.Mesh(yShape, s.mat('blue')); const v = V(Math.cos(a) * k, y, Math.sin(a) * k); m.position.copy(v).multiplyScalar(0.44); m.quaternion.setFromUnitVectors(up, v); m.scale.setScalar(0.75); return m; })); root.add(guard); const twins = [0, 1].map(() => { const g = guard.clone(); root.add(g); return g; });
  const germs = [0, 1].map((i) => { const g = virus(s, { r: 0.34, name: 'red', spike: 'teal', n: 22 }); root.add(g); return { g, a: V(-4.2 + i * 0.5, 0.35, i ? 2.9 : -2.7), b: V(-2.75 + i * 0.35, 0.3, i ? 1.35 : -0.95) }; });
  const A = Array.from({ length: NAB }, (_, i) => { const y = 1 - (2 * ((i % 11) + 0.5)) / 11, a = i * 2.39996, k = Math.sqrt(1 - y * y); return { i, home: V(rand.range(-3.9, -1.85), 0.15, rand.range(-1.9, 2)), v: V(Math.cos(a) * k, y, Math.sin(a) * k), w: rand() * 6 }; }), spot = {}; A[13].home.set(-1.75, 0.15, 1.75);
  s.label('vaccine', () => root.visible && p.time < 1 && bubble.position.clone().add(V(0, 0, -0.55)), { side: 'top', plain: true }); s.label('your cell', () => root.visible && [CX + 0.2, 0, RZ + 0.1], { side: 'bottom', plain: true }); s.label('your DNA', () => root.visible && [CX + 1.1, 0, 0.95], { side: 'bottom', plain: true }); s.label('immune cell', () => root.visible && p.time > 3.4 && p.time < 5.6 && guard.position.clone().add(V(0, 0, 0.55)), { side: 'bottom', plain: true }); s.label('virus', () => root.visible && p.time > 5.4 && germs[0].g.position.clone().add(V(0, 0, -0.45)), { side: 'top', tone: 'bad' });
  s.anchor('core', () => root.visible && [CX + 1.35, 0.2, 0.1]); s.anchor('bubble', () => root.visible && p.time < 1.4 && bubble.position.clone().add(V(-0.1, 0.45, 0.1))); s.anchor('message', () => root.visible && p.time > 1.4 && p.time < 4.6 && spot.msg); s.anchor('spike', () => root.visible && p.time > 2.6 && p.time < 5 && spikes[4].g.position.clone().addScaledVector(spikes[4].dir, 0.28)); s.anchor('watcher', () => root.visible && p.time > 3.2 && p.time < 5.8 && guard.position.clone().add(V(0.05, 0.42, 0.1))); s.anchor('antibody', () => root.visible && p.time > 4 && spot.anti); s.anchor('caught', () => root.visible && p.time > 5.2 && germs[1].g.position.clone().add(V(0, 0.3, 0.1)));
  return {
    root,
    update(dt, t) {
      const h = p.time, sink = ramp(h, 0.25, 1.1), melt = ramp(h, 1.05, 1.5), open = ramp(h, 1.25, 1.9), rot = ramp(h, 4.2, 5), home = V(lerp(-3.1, CX - 1.55, sink), 0.3 - 0.1 * sink, lerp(-1.1, -0.35, sink)); code.rotation.x = t * 0.4;
      bubble.position.copy(home); bubble.visible = melt < 0.99; bubble.scale.setScalar(1 - 0.35 * melt); dots.mesh.scale.setScalar(1 + 0.9 * melt);
      const pts = coil.map((c, i) => c.clone().add(home).lerp(line[i], open)); pts.forEach((v, i) => { v.y += 0.02 * Math.sin(t * 2 + i * 0.5) * open; }); strand.set(pts.map((v) => v.toArray())); strand.bodies.mesh.visible = strand.joints.mesh.visible = rot < 0.15; pts.forEach((v, i) => { const gone = rot * 1.4 - (i % 7) * 0.06; if (gone > 1) ticks.hide(i); else ticks.at(i, v.x + Math.sin(i * 7) * rot * 0.35, v.y, v.z + Math.cos(i * 5) * rot * 0.35, 1 - 0.8 * clamp(gone, 0, 1)); }); ticks.done(); spot.msg = pts[12].clone().add(V(0, 0.08, 0));
      const work = ramp(h, 1.7, 2.1) * (1 - ramp(h, 4.2, 4.6)); robots.forEach((g, i) => { g.visible = work > 0.02; g.scale.setScalar(Math.max(0.01, work)); const f = (i / 3 + t * 0.05) % 1, v = line[Math.floor(f * 43)]; g.position.set(v.x, 0.16, v.z); });
      const fade = 1 - ramp(h, 4.5, 5.1); spikes.forEach((k) => { const m = ramp(h, 2.05 + k.i * 0.06, 2.5 + k.i * 0.06), from = line[Math.floor((k.i * 7) % 40)]; k.g.visible = m > 0.01 && fade > 0.02; k.g.position.set(from.x, 0.2, from.z).lerp(k.to, m); k.g.quaternion.setFromUnitVectors(up, k.dir); k.g.scale.setScalar(Math.max(0.01, Math.min(1, m * 3) * fade)); });
      const come = ramp(h, 3.1, 3.7), many = ramp(h, 3.9, 4.4), gone = ramp(h, 5.6, 6); guard.position.set(lerp(-4.6, -2.05, come) - 0.35 * many, 0.3, lerp(2.6, 0.45, come)); guard.visible = come > 0.01; guard.rotation.set(t * 0.15, t * 0.2, 0); twins.forEach((g, i) => { g.visible = many > 0.02; g.position.copy(guard.position).add(V((i ? -0.95 : -0.85) * many, 0, (i ? 0.75 : -0.8) * many)); g.scale.setScalar(Math.max(0.01, many) * (1 - 0.3 * gone)); });
      const meet = ramp(h, 5.05, 5.5), stick = ramp(h, 5.5, 5.9), made = ramp(h, 4.1, 4.9) * NAB; germs.forEach(({ g, a, b }, i) => { g.visible = meet > 0.01; g.position.copy(a).lerp(b, meet); g.position.y += 0.05 * Math.sin(t * 1.3 + i); g.rotation.set(0.3 * Math.sin(t * 0.5), t * 0.2, 0); });
      A.forEach((o, i) => { if (i >= made) { anti.hide(i); return; } const free = V(o.home.x + 0.12 * Math.sin(t * 0.9 + o.w), 0.2 + 0.08 * Math.sin(t + o.w), o.home.z + 0.12 * Math.cos(t * 0.8 + o.w)); let pos = free, d = V(Math.cos(o.w + t * 0.3), 0.7, Math.sin(o.w + t * 0.3)).normalize(); if (i < 22 && i !== 13 && stick > 0) { const g = germs[i < 11 ? 0 : 1].g, v = o.v.clone().applyQuaternion(g.quaternion); pos = free.clone().lerp(g.position.clone().addScaledVector(v, 0.76), stick); d = d.lerp(v.negate(), stick).normalize(); } if (i === 13) spot.anti = pos.clone().add(V(0, 0.15, 0)); anti.turn(i, pos.x, pos.y, pos.z, 1.05, q.setFromUnitVectors(up, d)); }); anti.done(); if (!spot.anti) spot.anti = V(-3, 0.2, 0.4);
    },
    read() { const h = p.time; s.read('a', WHEN[Math.min(6, Math.round(h))]); s.read('b', h < 4.6 ? 'About 4,000 letters: the recipe for one spike' : 'The message has fallen apart'); s.read('c', h < 2.1 ? 'Your DNA is not touched' : h < 3.2 ? 'Your cell builds only the spike, not a virus' : h < 5 ? 'Immune cells learn what the spike looks like' : 'Antibodies cover the spikes: the virus cannot dock'); },
  };
}
