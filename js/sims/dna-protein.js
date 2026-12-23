// From DNA to protein in four scenes: one short gene copied and read letter by letter, the whole human
// code as a wall of books, the same genes switched on differently in three cells, and an mRNA vaccine.
import { fmt, clamp, lerp } from '../kit.js';
import { person, dna, virus } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const ease = (x) => x * x * (3 - 2 * x), ramp = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
// The genetic code: first, second and third letter in the order U C A G.
const WORDS = 'Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr STOP STOP Cys Cys STOP Trp Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'.split(' ');
const word = (c) => WORDS[[...c].reduce((n, l) => n * 4 + 'UCAG'.indexOf(l), 0)];
const GENE = 'ATGGCTTTCGGTAAGTGCGACTAA', TYPOS = { none: GENE, silent: 'ATGGCCTTCGGTAAGTGCGACTAA', swap: 'ATGGCTTTCGATAAGTGCGACTAA', stop: 'ATGGCTTTCGGTTAGTGCGACTAA', lost: 'ATGGTTTCGGTAAGTGCGACTAA' };
/** Several nets as one (positions, normals, and colours if all of them have some). */
const merged = (s, list) => s.THREE.mergeGeometries(list.map((g) => { const h = new s.THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) if (k !== 'color' || list.every((q) => q.attributes.color)) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index || Array.from({ length: g.attributes.position.count }, (_, i) => i)); return h; }));
/** The two halves of a ribosome, lumpy like the real thing: proteins sit on a core of folded RNA. */
const LARGE = [{ ball: [0, 0, 0], r: [0.72, 0.56, 0.5] }, { ball: [0, 0.56, 0], r: [0.2, 0.22, 0.2] }, { limb: [[0.5, 0.2, 0], [0.86, 0.5, 0.05]], r: [0.2, 0.12] }, { limb: [[-0.5, 0.2, 0], [-0.82, 0.42, 0]], r: [0.22, 0.17] }, ...Array.from({ length: 16 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 16, a = i * 2.4, k = Math.sqrt(1 - y * y); return { ball: [Math.cos(a) * k * 0.62, y * 0.48, Math.sin(a) * k * 0.44], r: 0.17 + 0.05 * Math.sin(i * 5), melt: 0.04 }; })];
const SMALL = [{ ball: [0, 0, 0], r: [0.56, 0.3, 0.36] }, { ball: [-0.44, 0.12, 0.03], r: [0.26, 0.24, 0.24] }, { limb: [[0.3, -0.05, 0], [0.62, 0.12, 0.05]], r: [0.2, 0.13] }, ...Array.from({ length: 12 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 12, a = i * 2.4 + 1, k = Math.sqrt(1 - y * y); return { ball: [Math.cos(a) * k * 0.48, y * 0.26, Math.sin(a) * k * 0.32], r: 0.13 + 0.03 * Math.sin(i * 4), melt: 0.03 }; })];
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
    drop: { from: [-2.5, 3.2, 2.2], at: [-2.75, 0.02, -0.85] },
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
    lamp: { title: 'Genes along the thread', text: 'Each lamp stands for a few hundred genes. Green ones are used by almost every kind of cell, orange ones only by this kind.' },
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
  root.add(s.box(8.6, 0.12, 2.6, 'wood', { at: [0, -0.07, 0] })); const tileShape = s.box(0.262, 0.345, 0.17, 'white', { r: 0.035 }).geometry, mats = Object.fromEntries(Object.keys(tint).map((l) => [l, s.textured(tileShape, print(l, tint[l])).material]));
  const tile = () => { const m = new s.THREE.Mesh(tileShape, mats.A); root.add(m); return m; }, top = [], low = [], msg = []; for (let i = 0; i < 24; i++) { top.push(tile()); low.push(tile()); msg.push(tile()); }
  const railA = s.rope(60, 'accent', { r: 0.055 }), railB = s.rope(60, 'steel', { r: 0.055 }), spine = s.rope(30, 'orange', { r: 0.045 }); for (const r of [railA, railB, spine]) root.add(r.bodies.mesh, r.joints.mesh);
  // The rails are chains too: sugar and phosphate in turn. The phosphates show as beads.
  const knots = [railA, railB, spine].map((_, i) => { const k = s.many('ball', 24, ['accent', 'steel', 'orange'][i], { r: 0.085, seg: 2, rough: 0.5 }); root.add(k.mesh); return k; }), beadsOn = (k, pts) => { for (let i = 0; i < 24; i++) if (i + 1 < pts.length) k.at(i, (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, pts[i][2]); else k.hide(i); k.done(); };
  // The copying machine: a claw that closes round the strand, with a groove for it.
  const copier = s.sculpt([{ ball: [0, 0, 0], r: [0.5, 0.42, 0.4] }, { ball: [-0.3, 0.3, 0.05], r: 0.28 }, { ball: [0.28, 0.34, 0], r: 0.24 }, { ball: [0.36, -0.2, 0], r: 0.26 }, { ball: [-0.3, -0.3, 0.02], r: 0.27 }, { limb: [[-0.36, 0.42, 0.1], [-0.1, 0.55, 0.26], [0.1, 0.55, 0.33]], r: [0.2, 0.14, 0.09] }, { limb: [[-0.3, -0.42, 0.1], [0, -0.55, 0.28]], r: [0.2, 0.12] }, { limb: [[-0.9, 0, 0.36], [0.9, 0, 0.36]], r: 0.15, cut: true, melt: 0.06 }], 'violet', { cell: 0.075, melt: 0.1, rough: 0.5 }); copier.material = copier.material.clone(); root.add(copier);
  const ribo = s.group(s.sculpt([...LARGE, { limb: [[-0.9, -0.5, 0.42], [0.9, -0.5, 0.42]], r: 0.2, cut: true, melt: 0.05 }], 'brown', { cell: 0.09, melt: 0.08, rough: 0.6, tex: false, at: [0, 0.5, -0.62] }), s.sculpt(SMALL, 'gold', { cell: 0.075, melt: 0.07, rough: 0.55, metal: 0, at: [0, -0.4, -0.5] })); root.add(ribo);
  const names = Object.keys(FULL), shades = ['teal', 'yellow', 'violet', 'white', 'blue', 'green', 'red', 'orange', 'pink', 'gold'], bead = s.box(0.46, 0.32, 0.3, 'white', { r: 0.07 }).geometry, acid = Object.fromEntries(names.map((n, i) => [n, s.textured(bead, print(n, shades[i], 92, 38)).material])), beads = Array.from({ length: 8 }, () => { const m = new s.THREE.Mesh(bead, acid.Met); root.add(m); return m; }), link = s.rope(10, 'black', { r: 0.03 }); root.add(link.bodies.mesh, link.joints.mesh);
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
      railA.set(A); railB.set(B); beadsOn(knots[0], A); beadsOn(knots[1], B); copier.rotation.x = 0.08 * Math.sin(t * 1.3); copier.visible = copying && p.part > 0; copier.position.set(X(at), 2.92, -0.5); copier.rotation.y = 0.12 * Math.sin(t * 0.9);
      const M = []; for (let i = 0; i < 24; i++) { const on = i < n && !!code[i], fresh = copying ? clamp((n - i) / 4, 0, 1) : 1; msg[i].visible = on; if (on) { msg[i].position.set(X(i), lerp(2.3, CY, ease(fresh)) + 0.02 * Math.sin(t * 1.4 + i * 0.5), 0.02); M.push([X(i), msg[i].position.y - 0.21, 0.02]); } } if (M.length > 1) spine.set(M); beadsOn(knots[2], M); spine.bodies.mesh.visible = spine.joints.mesh.visible = M.length > 1;
      const d = done(), end = list.length - (list[list.length - 1] === 'STOP' ? 1 : 0), k = Math.min(d, end), slot = Math.min(Math.floor(d), list.length - 1), into = d - Math.floor(d); ribo.visible = p.part > 43; const rx = lerp(X(slot * 3 + 1), X(Math.min(slot + 1, list.length - 1) * 3 + 1), ramp(into, 0.6, 1)), off = d > list.length - 0.05 || (list[slot] === 'STOP' && into > 0.7); ribo.position.set(rx, CY + (off ? -0.12 : 0), off ? -0.35 : 0);
      mark.position.set(rx, CY, 0.12); const L = []; const made = Math.min(end, Math.floor(k + 0.55));
      beads.forEach((b, i) => { b.visible = i < made; if (!b.visible) return; b.material = acid[list[i]]; const back = made - 1 - i; b.position.lerp(new s.THREE.Vector3(off ? rx - 0.9 - back * 0.52 + 0.4 : rx - 0.05 - back * 0.5, off ? 0.45 + 0.12 * Math.sin(i * 1.5 + t) : CY - 0.62 - 0.1 * Math.sin(back * 1.3), off ? 0.5 : 0.35 + 0.12 * Math.cos(back)), b.userData.on ? Math.min(1, dt * 5) : 1); b.userData.on = true; L.push(b.position.toArray()); });
      beads.forEach((b) => { if (!b.visible) b.userData.on = false; }); if (L.length > 1) link.set(L); link.bodies.mesh.visible = link.joints.mesh.visible = L.length > 1; flag.show(p.typo !== 'none');
    },
    read() {
      const d = done(), slot = Math.min(Math.floor(d), list.length - 1), c = code.replace(/T/g, 'U').slice(slot * 3, slot * 3 + 3), n = list.filter((w) => w !== 'STOP').length;
      s.read('a', p.part < 43 ? 'Copying the gene into a message' : d < list.length ? 'Reading the message' : 'Finished'); s.read('b', p.part < 43 ? `${fmt(copied(), 0)} of ${code.length} copied` : `${c} means ${list[slot] === 'STOP' ? 'stop' : FULL[list[slot]]}`);
      s.read('c', p.part < 43 ? 'No chain yet' : d < list.length ? `${Math.min(n, Math.floor(d))} of ${n} building blocks hooked on` : { none: `A chain of ${n} building blocks`, silent: 'GCC also means alanine: same chain', swap: 'One building block is different', stop: `Cut short after ${n} building blocks`, lost: 'Every block after the first is wrong' }[p.typo]);
    },
  };
}

// ---------- 2. the whole code as books ----------

function library(s) { // 1 unit = 1 metre: a thousand books, 4 centimetres thick, on ten shelves
  const { p } = s, root = s.add(s.group()), rand = s.rng(2), W = 4.1, H = 2.95; root.add(s.box(W + 0.1, H + 0.06, 0.03, 'darkwood', { at: [0, H / 2 + 0.03, -0.32] }));
  for (let k = 0; k <= 10; k++) root.add(s.box(W, 0.025, 0.3, 'wood', { at: [0, 0.02 + k * 0.293, -0.17] })); for (const x of [-1, 1]) root.add(s.box(0.05, H + 0.06, 0.32, 'wood', { at: [x * (W / 2 + 0.02), H / 2 + 0.03, -0.16] }));
  root.add(s.box(6.2, 0.1, 3.2, 'planks', { at: [0, -0.06, 0.75] }), s.box(W + 0.26, 0.09, 0.42, 'wood', { at: [0, H + 0.1, -0.15] }), s.box(W + 0.14, 0.08, 0.34, 'darkwood', { at: [0, 0.02, -0.15] }));
  // A book: a rounded back with raised bands and a pale title field; the paper shows on top.
  const tome = () => { const g = new s.THREE.BoxGeometry(0.036, 0.235, 0.19, s.low ? 1 : 4, s.low ? 1 : 24, 1), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / 0.018, y = P.getY(i) / 0.1175, front = P.getZ(i) > 0, band = [-0.78, -0.42, 0.3, 0.8].some((b) => Math.abs(y - b) < 0.05), title = y > 0.42 && y < 0.7; if (front) P.setZ(i, 0.095 - 0.007 * x * x + (band ? 0.0025 : 0)); const v = !front ? 0.85 : band ? 1.45 : title ? 1.75 : 0.92 - 0.14 * x * x; C.push(v, v, title && front ? v * 0.85 : v); } g.setAttribute('color', new s.THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
  const books = s.many(tome(), 1000, 'white', { vertexColors: true, rough: 0.55 }), covers = ['blue', 'teal', 'grey', 'brown', 'steel'].map((n) => s.tone(n).lerp(s.tone('white'), 0.15)), B = Array.from({ length: 1000 }, (_, i) => ({ x: -W / 2 + 0.045 + (i % 100) * 0.0406, y: 0.153 + Math.floor(i / 100) * 0.293, h: rand.range(0.9, 1.05), c: covers[rand.int(0, 4)] })); root.add(books.mesh);
  const picks = Array.from({ length: 15 }, (_, i) => 33 + i * 66 + (i * 17) % 23), hot = s.tone('orange'), q = new s.THREE.Quaternion(); let out = p.recipes ? 1 : 0; const who = person(s, { h: 1.75, shirt: 'yellow' }); who.position.set(1.35, 0, 0.75); who.rotation.y = -0.5 + Math.PI; root.add(who);
  s.anchor('shelf', () => root.visible && [-0.95, 1.62, 0]); s.anchor('recipe', () => root.visible && [B[picks[6]].x, B[picks[6]].y, 0.18]); s.anchor('person', () => root.visible && [1.35, 1.4, 0.75]);
  return {
    root,
    update(dt) { out += clamp((p.recipes ? 1 : 0) - out, -dt * 1.5, dt * 1.5); B.forEach((b, i) => { const k = picks.includes(i); books.turn(i, b.x, b.y, -0.14 + (k ? 0.17 * ease(out) : 0), b.h, q).tint(i, k ? b.c.clone().lerp(hot, ease(out)) : b.c.clone().lerp(s.tone('white'), 0.55 * ease(out))); }); books.done(); },
    read() { s.read('a', '1,000 books of 1,000 pages'); s.read('b', '3.1 billion, in almost every kind of cell'); s.read('c', p.recipes ? 'Recipes for proteins fill only about 15 of the books' : 'All of this fits into a speck you cannot see'); },
  };
}

// ---------- 3. three kinds of cell, one code ----------

function cells(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(27), at = (i) => { const row = Math.floor(i / 10), k = i % 10; return [-3.35 + (row % 2 ? 9 - k : k) * 0.33, 2.75 - row * 0.45, 0]; };
  const path = []; for (let i = 0; i < 60; i++) { path.push(at(i)); if (i % 10 === 9 && i < 59) { const [x, y] = at(i); path.push([x + (Math.floor(i / 10) % 2 ? -0.2 : 0.2), y - 0.22, 0]); } } root.add(s.tube(path, 0.05, 'steel', { seg: 420 }));
  const lamps = s.many('ball', 60, 'white', { r: 0.115, seg: 2 }); root.add(lamps.mesh); const kinds = ['nerve', 'muscle', 'skin'], order = Array.from({ length: 60 }, (_, i) => i).sort(() => rand() - 0.5), role = (i) => { const r = order.indexOf(i); return r < 24 ? 'all' : r < 42 ? kinds[(r - 24) % 3] : 'off'; }, roles = Array.from({ length: 60 }, (_, i) => role(i));
  // Nerve cell: a body with tapering, branching arms; a piece is cut away in front of the nucleus.
  const arms = [], pale = s.tone('yellow').lerp(s.tone('fat'), 0.45), nerve = s.group(), muscle = s.group(), skin = s.group();
  for (let i = 0; i < 6; i++) { const a = 0.75 + i * 0.75, l = [0.92, 0.78, 0.98, 0.82, 0.9, 0.76][i], at2 = (b, r, z = 0) => [Math.cos(b) * r, Math.sin(b) * r * 0.92, z]; arms.push({ limb: [at2(a, 0.2), at2(a, 0.5, 0.03), at2(a + 0.05, 0.4 + l * 0.6, 0.05), at2(a, 0.45 + l, 0.12 * Math.sin(i * 2))], r: [0.17, 0.1, 0.066, 0.034], melt: 0.1 }, { limb: [at2(a, 0.62, 0.03), at2(a + 0.22, 0.46 + l * 0.62, 0.08), at2(a + 0.32, 0.5 + l, 0.1)], r: [0.06, 0.045, 0.03], melt: 0.05 }, { limb: [at2(a + 0.02, 0.52 + l * 0.3, 0.05), at2(a - 0.26, 0.5 + l * 0.6, 0), at2(a - 0.34, 0.52 + l * 0.95, -0.05)], r: [0.055, 0.04, 0.03], melt: 0.05 }); }
  nerve.add(s.sculpt([{ ball: [0, 0, 0], r: [0.46, 0.43, 0.4] }, ...arms, { limb: [[0.2, -0.18, 0], [0.55, -0.45, 0.04], [0.8, -0.65, 0.06]], r: [0.2, 0.1, 0.07], melt: 0.1 }, { ball: [0.03, 0.03, 0.44], r: [0.27, 0.27, 0.22], cut: true, melt: 0.04 }], pale, { cell: 0.055, melt: 0.08, rough: 0.5 }), s.sculpt([{ ball: [0, 0, 0], r: 0.19 }, { ball: [0.05, 0.05, 0.15], r: 0.07, name: 'night' }], 'violet', { cell: 0.022, melt: 0.02, at: [0.04, 0.03, 0.24], rough: 0.5 }));
  // The long wire, wrapped in a row of fatty sleeves with gaps in between.
  const wire = (u) => [0.75 + u * 1.2, -0.62 - 0.5 * Math.sin(u * 1.35), 0.06 - 0.06 * u]; nerve.add(s.tube([0, 0.25, 0.5, 0.75, 1].map(wire), 0.042, pale), ...[0.06, 0.38, 0.7].map((u) => s.loft([0, 0.02, 0.05, 0.14, 0.23, 0.26, 0.28].map((d, i) => ({ at: wire(u + d), r: [0.045, 0.085, 0.1, 0.105, 0.1, 0.085, 0.045][i] })), s.tone('white').lerp(s.tone('fat'), 0.25), { seg: 20, rough: 0.35 }))); nerve.position.set(1.65, 1.75, 0);
  // Muscle cell: a fibre with its fine stripes; the cut end shows the bundle of rods that slide past each other.
  const striped = (() => { const nu = s.low ? 60 : 230, nv = 40, P = [], C = [], I = [], red = s.tone('muscle'), dark = s.tone('blood').lerp(s.tone('night'), 0.15), light = s.tone('skin').lerp(s.tone('muscle'), 0.25), c = red.clone(); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, x = -1.45 + 2.75 * u, a = (j / nv) * 2 * Math.PI, r = 0.41 * (u < 0.12 ? Math.sqrt(1 - (1 - u / 0.12) ** 2 * 0.9) : 1) * (1 + 0.02 * Math.cos(a * 9) + 0.012 * wobble(x * 3, a, 1)), w = (((x / 0.115) % 1) + 1) % 1; P.push(x, r * Math.cos(a), r * Math.sin(a)); c.copy(red).lerp(w < 0.5 ? dark : light, w < 0.5 ? 0.75 : Math.abs(w - 0.75) < 0.05 ? 0 : 0.5); c.toArray(C, C.length); if (i < nu && j < nv) { const q = i * (nv + 1) + j; I.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1); } } const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new s.THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  muscle.add(s.mesh(striped, '#ffffff', { vertexColors: true, side: 'double', rough: 0.45 }), s.disc(0.405, 'blood', { rot: [0, Math.PI / 2, 0], at: [1.28, 0, 0] })); const rods = s.many(new s.THREE.CylinderGeometry(0.052, 0.052, 1, 14).rotateZ(Math.PI / 2), 37, s.tone('muscle').lerp(s.tone('skin'), 0.35), { rough: 0.5 }), still = new s.THREE.Quaternion(); for (let i = 0; i < 37; i++) { const a = i * 2.39996, r = 0.355 * Math.sqrt((i + 0.3) / 37), l = 0.12 + 0.2 * Math.abs(Math.sin(i * 3.3)); rods.turn(i, 1.2 + l / 2, r * Math.cos(a), r * Math.sin(a), [l, 1, 1], still); } rods.done(); muscle.add(rods.mesh);
  for (const [x, y] of [[-0.85, 0.2], [0.05, 0.05], [0.85, 0.24]]) { const n = s.sculpt([{ ball: [0, 0, 0], r: [0.2, 0.1, 0.06] }], 'violet', { cell: 0.02, melt: 0, at: [x, y, Math.sqrt(0.41 ** 2 - y * y) - 0.015], rot: [-y * 2, 0, 0], rough: 0.45 }); muscle.add(n); } muscle.position.set(1.85, 1.55, 0); muscle.rotation.set(0, -0.32, 0.12);
  const hex = (r) => Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * 2 * Math.PI) * r, Math.sin((i / 6) * 2 * Math.PI) * r]); for (const [x, z, y] of [[0, 0, 0], [0.98, 0.56, 0], [0.98, -0.56, 0], [-0.98, 0.56, 0], [-0.98, -0.56, 0], [0, 1.12, 0], [0, -1.12, 0]]) { const main = !x && !z; const h = s.extrude(hex(0.56).flatMap(([a, b], i, h) => { const [c, d] = h[(i + 1) % 6]; return [0, 0.25, 0.5, 0.75].map((u) => { const k = 1 + 0.035 * Math.sin((i + u) * 5 + x * 3 + z * 2); return [(a + (c - a) * u) * k, (b + (d - b) * u) * k]; }); }), main ? 0.36 : 0.2, main ? 'orange' : 'skin', { bevel: 0.085, rough: 0.45, tex: false, rot: [-Math.PI / 2, 0, 0], at: [x, y, z] }); skin.add(h); skin.add(s.sculpt([{ ball: [0, 0, 0], r: [0.19, 0.07, 0.15] }, { ball: [0.05, 0.05, 0.02], r: 0.045, name: 'night' }], 'violet', { cell: 0.018, melt: 0.01, at: [x, main ? 0.45 : 0.29, z], rough: 0.45 })); } skin.add(s.disc(1.95, s.tone('skin').lerp(s.tone('muscle'), 0.35), { at: [0, -0.2, 0], tex: 'leather', texSize: 0.7 })); skin.position.set(1.85, 1.15, 0); skin.rotation.x = 0.45;
  const M = { nerve, muscle, skin }; root.add(nerve, muscle, skin); const grey = s.tone('grey').lerp(s.tone('white'), 0.35), green = s.tone('green'), warm = s.tone('orange'); let glow = 0;
  const flow = s.many('ball', 26, 'orange', { r: 0.05, seg: 1, cast: false }); root.add(flow.mesh); const lit = () => roles.map((r, i) => (r === p.cell ? i : -1)).filter((i) => i >= 0); let own = lit();
  root.add(s.box(7.6, 0.12, 3, 'wood', { at: [0.1, -0.07, 0] }));
  s.label('the same DNA', () => root.visible && [-1.9, 3.0, 0], { side: 'top', plain: true }); s.label('nerve cell', () => root.visible && p.cell === 'nerve' && [1.7, 0.45, 0], { side: 'bottom', plain: true }); s.label('muscle cell', () => root.visible && p.cell === 'muscle' && [1.85, 0.95, 0], { side: 'bottom', plain: true }); s.label('skin cell', () => root.visible && p.cell === 'skin' && [1.85, 0.3, 1], { side: 'bottom', plain: true });
  s.anchor('lamp', () => root.visible && at(roles.indexOf('all'))); s.anchor('special', () => root.visible && at(own[1])); s.anchor('cellAt', () => root.visible && [p.cell === 'nerve' ? 1.75 : 1.9, p.cell === 'skin' ? 1.55 : 1.8, 0.45]);
  return {
    root, pick() { own = lit(); glow = 0; },
    update(dt, t) { glow = Math.min(1, glow + dt * 1.6); for (const k of kinds) { M[k].visible = k === p.cell; M[k].scale.setScalar(0.7 + 0.3 * ease(glow)); } nerve.rotation.y = 0.15 * Math.sin(t * 0.4); roles.forEach((r, i) => { const on = r === 'all' || r === p.cell; lamps.at(i, ...at(i), on ? 1.15 : 0.8).tint(i, r === 'all' ? green : on ? warm : grey); }); lamps.done(); for (let i = 0; i < 26; i++) { const f = (i / 26 + t * 0.16) % 1, [x, y] = at(own[i % own.length]), e = ease(f); flow.at(i, lerp(x, 1.5, e), lerp(y, 1.5, e) + 0.35 * Math.sin(f * Math.PI), 0.35 * Math.sin(f * Math.PI) + 0.25, Math.sin(f * Math.PI) * 1.1 + 0.01); } flow.done(); },
    read() { s.read('a', { nerve: 'Nerve cell: carries signals', muscle: 'Muscle cell: pulls', skin: 'Skin cell: makes a tough cover' }[p.cell]); s.read('b', 'The same 3.1 billion in all three'); s.read('c', 'About half of the genes are on: most of them everywhere, some only here'); },
  };
}

// ---------- 4. an mRNA vaccine ----------

const WHEN = ['The jab goes into a muscle', 'First hours: the bubble is taken in', 'First day: ribosomes read the message', 'Days 1 to 7: spikes on show', 'Weeks 1 to 2: the immune system reacts', 'After some weeks: message and spikes are gone', 'Months later: the real virus arrives'];

function vaccine(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(31), T = s.THREE, CX = 0.95, RX = 2.25, RZ = 1.72, V = (x, y, z) => new T.Vector3(x, y, z), up = V(0, 1, 0), q = new T.Quaternion();
  const oval = (rx, rz) => Array.from({ length: 96 }, (_, i) => [Math.cos((i / 96) * 2 * Math.PI) * rx, Math.sin((i / 96) * 2 * Math.PI) * rz]), ring = (rx, rz, y, r, name) => s.tube(oval(rx, rz).map(([x, z]) => [x, y, z]), r, name, { closed: true, seg: 200, rough: 0.45 });
  const bowl = (rx, rz, deep, name) => { const g = new T.SphereGeometry(1, 72, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.03 * Math.min(1, -y * 5) * wobble(x * 5, y * 5, z * 5); P.setXYZ(i, x * k * rx, y * k * deep, z * k * rz); } g.computeVertexNormals(); return s.mesh(g, name, { side: 'double' }); };
  const pool = (rx, rz, name, y, wave, opts) => { const pts = oval(rx, rz), n = pts.length, J = 14, P = [0, y, 0], I = []; for (let j = 1; j <= J; j++) for (let i = 0; i < n; i++) { const f = j / J, x = pts[i][0] * f, z = pts[i][1] * f, o = 1 + (j - 1) * n, m = (i + 1) % n; P.push(x, y + wave * wobble(x * 3, z * 3, 1), z); if (j === 1) I.push(0, o + m, o + i); else I.push(o - n + i, o + m, o + i, o - n + i, o - n + m, o + m); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return s.mesh(g, name, { rough: 0.6, ...opts }); };
  const cell = s.group(bowl(RX, RZ, 1.1, 'skin'), ring(RX, RZ, 0, 0.06, 'orange'), ring(RX - 0.095, RZ - 0.095, 0.005, 0.045, s.tone('orange').lerp(s.tone('white'), 0.45)), pool(RX - 0.09, RZ - 0.09, s.tone('skin').lerp(s.tone('white'), 0.42), -0.04, 0.025, { tex: 'bone', texSize: 1.2 })); cell.position.set(CX, 0, 0);
  // Power plants and stacks in the background; they play no part here.
  cell.add(s.sculpt([[-0.2, 1.1, 0.3], [-1.25, 0.75, -0.7], [0.7, -1.15, 0.1], [-0.35, 0.45, 1.1], [1.75, -0.35, 1.3]].flatMap(([x, z, a]) => [{ limb: [[x - 0.13 * Math.cos(a), 0, z - 0.13 * Math.sin(a)], [x, 0.02, z + 0.03], [x + 0.13 * Math.cos(a), 0, z + 0.13 * Math.sin(a)]], r: 0.085 }]), s.tone('orange').lerp(s.tone('red'), 0.15), { cell: 0.05, melt: 0.02, rough: 0.45 }), ...[0, 1, 2, 3].map((k) => s.loft([-1, -0.8, 0, 0.8, 1].map((u) => ({ at: [0.55 + u * (0.34 - k * 0.03), 0.02, 0.62 + k * 0.1 + 0.1 * (1 - u * u)], r: Math.abs(u) === 1 ? [0.03, 0.02] : [0.06, 0.03 + 0.014 * Math.abs(u)] })), s.tone('gold').lerp(s.tone('sand'), 0.35), { seg: 12 }))); root.add(cell);
  const core = s.group(ring(0.68, 0.6, 0, 0.042, 'violet'), ring(0.61, 0.53, 0.004, 0.032, s.tone('violet').lerp(s.tone('white'), 0.35)), pool(0.62, 0.54, s.tone('violet').lerp(s.tone('white'), 0.45), -0.01, 0.01)), code = dna(s, { pairs: 14, r: 0.17, rise: 0.075, turn: 0.55 }); code.rotation.z = Math.PI / 2; code.position.y = 0.14; core.add(code); core.position.set(CX + 1.1, 0.03, 0.25); root.add(core);
  // A bubble of fat with the message coiled up inside.
  const bubble = s.group(), skinA = s.ball(0.52, 'yellow', { opacity: 0.25, cast: false }), dots = s.many('ball', 130, 'gold', { r: 0.048, seg: 2, metal: 0, rough: 0.45 }); for (let i = 0; i < 130; i++) { const y = 1 - (2 * (i + 0.5)) / 130, a = i * 2.39996, k = Math.sqrt(1 - y * y); dots.at(i, Math.cos(a) * k * 0.52, y * 0.52, Math.sin(a) * k * 0.52); } dots.done(); bubble.add(skinA, dots.mesh); root.add(bubble);
  const strand = s.rope(44, 'red', { r: 0.035 }), ticks = s.many('ball', 44, 'red', { r: 0.055, seg: 1 }); root.add(strand.bodies.mesh, strand.joints.mesh, ticks.mesh); const coil = Array.from({ length: 44 }, (_, i) => { const a = i * 0.9, y = -0.8 + (1.6 * i) / 43; return V(Math.cos(a) * 0.3 * Math.sqrt(1 - y * y * 0.8), y * 0.34, Math.sin(a) * 0.3 * Math.sqrt(1 - y * y * 0.8)); }), line = Array.from({ length: 44 }, (_, i) => V(CX - 1.65 + (i / 43) * 1.95, 0.13, -0.35 + 0.16 * Math.sin(i * 0.42)));
  const robots = [0.2, 0.5, 0.8].map(() => { const a = s.sculpt(LARGE, 'brown', { cell: 0.11, melt: 0.08, rough: 0.6, tex: false, at: [0, 0.05, -0.09], rot: [-1.2, 0, 0] }), b = s.sculpt(SMALL, 'gold', { cell: 0.09, melt: 0.07, rough: 0.55, metal: 0, at: [0, 0.05, 0.13], rot: [-1.2, 0, 0] }), g = s.group(a, b); a.scale.setScalar(0.27); b.scale.setScalar(0.25); root.add(g); return g; });
  // Spike proteins: made at the ribosomes, then shown on the outside of the cell.
  const NS = 13, club = s.group; const spikes = Array.from({ length: NS }, (_, i) => { const g = club(s.sculpt([{ limb: [[0, 0, 0], [0, 0.2, 0]], r: [0.03, 0.042] }, ...[0, 1, 2].map((k) => ({ ball: [0.06 * Math.cos(k * 2.0944), 0.285, 0.06 * Math.sin(k * 2.0944)], r: [0.066, 0.08, 0.066] }))], 'teal', { cell: 0.026, melt: 0.03, rough: 0.45 })), a = Math.PI * (0.62 + (0.76 * i) / (NS - 1)); root.add(g); return { g, i, to: V(CX + Math.cos(a) * RX, 0.02, Math.sin(a) * RZ), dir: V(Math.cos(a) / RX, 0.12, Math.sin(a) / RZ).normalize() }; });
  // Y-shaped antibodies as one shape used many times.
  const yShape = s.sculpt([{ limb: [[0, 0, 0], [0, 0.17, 0]], r: 0.032 }, ...[-1, 1].map((k) => ({ limb: [[0, 0.17, 0], [k * 0.105, 0.31, 0]], r: [0.03, 0.036] }))], 'blue', { cell: 0.02, melt: 0.02 }).geometry, NAB = 40, anti = s.many(yShape, NAB, 'blue'); root.add(anti.mesh);
  const fuzz = merged(s, [s.sculpt([{ ball: [0, 0, 0], r: 0.42 }, ...Array.from({ length: 10 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 10, a = i * 2.4 + 0.7, k = Math.sqrt(1 - y * y); return { ball: [0.36 * k * Math.cos(a), 0.36 * y, 0.36 * k * Math.sin(a)], r: 0.14 }; })], 'blue', { cell: 0.06, melt: 0.08 }).geometry, ...Array.from({ length: s.low ? 0 : 130 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 130, a = i * 2.39996, k = Math.sqrt(1 - y * y), l = 0.52 + 0.02 * Math.sin(i * 7), d = [k * Math.cos(a), y, k * Math.sin(a)]; return new T.ConeGeometry(0.02, 0.13, 6).translate(0, l - 0.06, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(up, V(...d))); })]);
  const guard = s.group(s.mesh(fuzz, 'blue', { rough: 0.5 }), ...Array.from({ length: 14 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 14, a = i * 2.39996, k = Math.sqrt(1 - y * y), m = new T.Mesh(yShape, s.mat('blue')); const v = V(Math.cos(a) * k, y, Math.sin(a) * k); m.position.copy(v).multiplyScalar(0.44); m.quaternion.setFromUnitVectors(up, v); m.scale.setScalar(0.75); return m; })); root.add(guard); const twins = [0, 1].map(() => { const g = guard.clone(); root.add(g); return g; });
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
