// Hydrogen ions change hands. Red cabbage juice as a pH scale; a pan of red cabbage with its dye molecule;
// a stomach with an antacid tablet; and a piece of sea that takes up carbon dioxide.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { ATOM, fish, table, vessel } from '../sim/props.js';

const sup = (n) => String(n).replace(/./g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻'), sm = (u) => u * u * (3 - 2 * u);
const JUICE = [[1, '#d2203c'], [3, '#dd4a78'], [5, '#b0589d'], [6.5, '#84529f'], [7.5, '#5a5cb0'], [8.5, '#2f74b5'], [10, '#2f9488'], [11.5, '#5ba348'], [13, '#dcc540']];
const LIKE = [[0.8, 'battery acid'], [2, 'stomach acid or lemon juice'], [3, 'vinegar'], [4.3, 'tomatoes'], [5, 'black coffee'], [6.5, 'milk'], [7, 'pure water'], [7.4, 'blood'], [8.1, 'sea water'], [8.4, 'baking soda in water'], [10, 'soapy water'], [11.5, 'ammonia cleaner'], [12.6, 'bleach'], [14, 'drain cleaner']];

/** Surface sea water in balance with air holding `ppm` of CO2 (18 °C, salinity 35, alkalinity 2300 µmol/kg). */
function seaWater(ppm) {
  const S = 35, T = 291.15, ln = Math.log, K0 = Math.exp(-60.2409 + 9345.17 / T + 23.3585 * ln(T / 100) + S * (0.023517 - 0.00023656 * T + 0.0047036 * (T / 100) ** 2)), K1 = 10 ** -(3633.86 / T - 61.2172 + 9.6777 * ln(T) - 0.011555 * S + 0.0001152 * S * S), K2 = 10 ** -(471.78 / T + 25.929 - 3.16967 * ln(T) - 0.01781 * S + 0.0001122 * S * S), c = K0 * ppm * 1e-6;
  let lo = 1e-10, hi = 1e-6; for (let i = 0; i < 48; i++) { const h = Math.sqrt(lo * hi), A = (c * K1) / h + (2 * c * K1 * K2) / h / h + (416e-6 * 10 ** -8.62) / (10 ** -8.62 + h) + 10 ** -13.35 / h - h; if (A > 2300e-6) lo = h; else hi = h; }
  const h = Math.sqrt(lo * hi), co3 = (c * K1 * K2) / h / h * 1e6; return { pH: -Math.log10(h), h, co3, over: (co3 * 0.01028) / 10 ** -6.19 };
}

export default {
  id: 'acids-bases',
  label: 'Thirteen tubes of red cabbage juice from red to yellow, and a glass whose colour follows the pH slider',
  shadow: 7,
  views: {
    home: { from: [0.4, 3.7, 9.4], at: [0, 1.55, 0] },
    cube: { from: [1.9, 1.9, 5.6], at: [1.7, 1, 0.9] },
    pan: { from: [0.1, 4.4, 10.6], at: [0, 1.5, 0] },
    dye: { from: [2.2, 2.4, 6.6], at: [2.2, 1.85, 0] },
    stomach: { from: [0.6, 3.3, 10.2], at: [0.55, 2.35, 0] },
    belly: { from: [-0.6, 3.2, 8.4], at: [-0.8, 2.65, 0] },
    gullet: { from: [-0.6, 3.9, 5.6], at: [-0.7, 3.5, 0] },
    react: { from: [3, 2.4, 5.2], at: [2.95, 2, 0] },
    sea: { from: [0.8, 3.7, 11], at: [0, 2, 0] },
    coral: { from: [-0.9, 2.1, 5.6], at: [-1, 1.15, 0] },
    drop: { from: [2.2, 2.2, 5.4], at: [2.15, 1.85, 1.5] },
  },
  params: {
    mode: { label: 'Show', value: 'scale', options: [{ value: 'scale', label: 'pH scale', view: 'home' }, { value: 'pan', label: 'Red cabbage', view: 'pan' }, { value: 'stomach', label: 'Stomach', view: 'stomach' }, { value: 'sea', label: 'Sea', view: 'sea' }] },
    pH: { label: 'pH', min: 0, max: 14, step: 0.5, value: 5, digits: 1, when: (p) => p.mode === 'scale' },
    add: { label: 'Stir in', value: 'none', options: [{ value: 'acid', label: 'Vinegar' }, { value: 'none', label: 'Nothing' }, { value: 'soda', label: 'Baking soda' }], when: (p) => p.mode === 'pan' },
    valve: { label: 'Valve closed', value: true, when: (p) => p.mode === 'stomach' },
    co2: { label: 'Carbon dioxide in the air', min: 280, max: 1000, step: 5, value: 425, unit: 'ppm', hint: 'About 280 before factories, about 425 today.', when: (p) => p.mode === 'sea' },
  },
  actions: { tablet: { label: 'Swallow an antacid', primary: true }, again: 'Show the reaction again' },
  readouts: { a: 'pH', b: 'Hydrogen ions', c: { scale: 'Hydroxide ions', pan: 'The cabbage', stomach: 'The gullet', sea: 'For shells' }, d: { scale: 'That is', pan: 'The dye', stomach: 'The tablet', sea: 'Corals' } },
  chart: { height: 132, label: 'Ions against pH, light swallowed by the dye, stomach pH over time, or sea pH against carbon dioxide' },
  notes: {
    tubes: { title: 'Red cabbage juice', text: 'The same juice in every tube. Only the pH differs, from 1 on the left to 13 on the right.' },
    cube: { title: 'A tiny cube of the drink', text: 'It is 55 millionths of a millimetre wide. Orange dots are hydrogen ions, blue dots their opposites, hydroxide ions.' },
    pan: { title: 'The pan', text: 'Cooking breaks the cells open. The dye leaks out and meets whatever is in the water.' },
    dye: { title: 'The dye', text: 'An anthocyanin. In the plant it carries sugars as well, which we leave out.' },
    acid: { title: 'Stomach acid', text: 'It helps to digest protein and kills germs. A thick slime protects the stomach wall.' },
    valve: { title: 'The valve', text: 'A ring of muscle. It should open only when you swallow.' },
    air: { title: 'The air', text: 'Every second, some of its carbon dioxide dissolves in the sea and some comes back.' },
    coral: { title: 'A coral', text: 'It builds its skeleton from calcium and carbonate, both taken out of the water.' },
  },
  anchors: ['glass', 'ions', 'lost', 'strips', 'burn', 'tablet', 'fizz', 'grab', 'leave', 'hion', 'dots', 'carbonate', 'shell'],

  build(s) {
    const { p } = s;
    const stops = JUICE.map(([v, c]) => [v, s.tone(c)]), mixed = new s.THREE.Color();
    s.juice = (v) => { let i = 1; while (i < stops.length - 1 && v > stops[i][0]) i++; const [a, A] = stops[i - 1], [b, B] = stops[i]; return mixed.lerpColors(A, B, clamp((v - a) / (b - a), 0, 1)); };
    const scenes = { scale: scale(s), pan: pan(s), stomach: stomach(s), sea: sea(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, add: () => scenes.pan.pour() },
      act: { tablet() { if (p.mode !== 'stomach') s.set('mode', 'stomach'); scenes.stomach.swallow(); }, again() { if (p.mode !== 'sea' && p.mode !== 'stomach') s.set('mode', 'stomach'); scenes[p.mode].again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A few atoms that move through frames: [time, [[x,y,z] per atom]]. Loops with a pause. */
function atomFilm(s, root, at, size, els, frames, loose, pause = 1.6) {
  const g = s.group(), balls = els.map((e) => s.ball(ATOM[e][1] * 1.25, ATOM[e][0], { rough: 0.5, seg: 24 })); g.add(...balls); g.position.set(...at); g.scale.setScalar(size); root.add(g); els.forEach((e, i) => { if (e === 'H') balls[i].material = balls[i].material.clone(); }); const white = s.tone(ATOM.H[0]), orange = s.tone('orange');
  const last = frames[frames.length - 1][0]; g.t = 0; g.atom = (i, dy = 0, dx = 0) => { const b = balls[i].position; return [at[0] + (b.x + dx) * size, at[1] + (b.y + dy) * size, at[2] + b.z * size + 0.2]; };
  g.run = (dt) => { g.t = g.t > last + pause ? 0 : g.t + dt; let i = 1; while (i < frames.length - 1 && g.t > frames[i][0]) i++; const [a, A] = frames[i - 1], [b, B] = frames[i], u = sm(clamp((g.t - a) / (b - a), 0, 1)); balls.forEach((m, j) => { m.position.set(lerp(A[j][0], B[j][0], u), lerp(A[j][1], B[j][1], u), lerp(A[j][2] || 0, B[j][2] || 0, u)); m.scale.setScalar(clamp(g.t * 3, 0, 1) * clamp((last + pause - g.t) * 3, 0, 1)); if (els[j] === 'H') m.material.color.copy(loose(j, g.t) ? orange : white); }); };
  return g;
}

const floor = (s, root, y) => s.add(s.ground(y), undefined, undefined, undefined, root);

// ---------- 1. the scale ----------

function scale(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(3), tubes = [];
  floor(s, root, -1.86); root.add(table(s, { w: 9.8, d: 5.6, h: 0.16, name: 'planks', legs: 1.7 }));
  const Y = 1.5; root.add(s.box(8.6, 0.14, 1.3, 'darkwood', { r: 0.04, at: [0, Y - 0.08, -1.5] }), ...[-3.6, 3.6].map((x) => s.box(0.16, Y - 0.15, 1.1, 'darkwood', { r: 0.03, at: [x, (Y - 0.15) / 2, -1.5] })), s.box(8, 0.12, 0.7, 'wood', { r: 0.03, at: [0, Y + 0.42, -1.5] }), s.box(8, 0.1, 0.9, 'wood', { r: 0.03, at: [0, Y + 0.05, -1.5] }), ...[-3.9, 3.9].map((x) => s.box(0.12, 0.8, 0.8, 'wood', { r: 0.02, at: [x, Y + 0.42, -1.5] })));
  for (let i = 1; i <= 13; i++) { const t = vessel(s, { kind: 'tube', r: 0.2, h: 1.7, level: 0.75, liquid: JUICE[0][1] }); t.liquid.material.color.copy(s.juice(i)); t.liquid.material.opacity = 0.85; t.position.set((i - 7) * 0.58, Y + 0.12, -1.5); root.add(t); tubes.push(t); s.label(String(i), () => root.visible && [(i - 7) * 0.58, Y + 0.04, -0.85], { side: 'bottom' }); }
  const glass = vessel(s, { kind: 'glass', r: 0.95, h: 1.9, level: 0.78, liquid: JUICE[0][1] }); glass.position.set(-1.9, 0, 1); glass.liquid.material.opacity = 0.85; root.add(glass);
  const tag = s.label('', () => root.visible && [-1.9, 0, 2], { side: 'bottom' });
  const W = 1.7, C = [1.75, 0.95, 1], cube = s.box(W, W, W, 'ice', { opacity: 0.16, cast: false, at: C }); cube.renderOrder = 4; root.add(cube); for (let a = 0; a < 3; a++) for (const i of [-1, 1]) for (const j of [-1, 1]) { const at = [...C], q = [(a + 1) % 3, (a + 2) % 3]; at[q[0]] += (i * W) / 2; at[q[1]] += (j * W) / 2; root.add(s.cyl(0.013, W, 'muted', { at, rot: a === 0 ? [0, 0, Math.PI / 2] : a === 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0], cast: false })); }
  for (const y of [-1, 1]) root.add(s.tube([[-1.15, 0.95 + y * 0.03, 1.25], [C[0] - W / 2, C[1] + (y * W) / 2, C[2] + W / 2]], 0.012, 'muted', { cast: false }));
  const N = 1000, m = s.many('ball', N, 'orange', { r: 0.036, seg: 1, cast: false }), P = Array.from({ length: N }, () => [rand.range(-0.8, 0.8), rand.range(-0.8, 0.8), rand.range(-0.8, 0.8), rand() * 6, rand.range(0.5, 1.4)]); root.add(m.mesh);
  s.anchor('tubes', () => root.visible && [2.32, Y + 1.3, -1.3]); s.anchor('cube', () => root.visible && [C[0] + 0.72, C[1] + 0.72, C[2] + 0.85]); s.anchor('glass', () => root.visible && [-1.4, 1, 1.8]); s.anchor('ions', () => root.visible && [C[0] + P[0][0] * 0.4, C[1], C[2] + 0.5]);
  let v = 5, was = null, clock = 1; const hot = s.tone('orange'), cold = s.tone('cold');
  const count = (x) => 10 ** (5 - x); // hydrogen ions in a cube 55 nm wide
  return {
    root,
    update(dt, t) {
      v += (p.pH - v) * Math.min(1, dt * 5); glass.liquid.material.color.copy(s.juice(v)); const acid = v <= 7, n = Math.min(N, Math.round(acid ? count(v) : count(14 - v)));
      if (was !== acid) { was = acid; for (let i = 0; i < N; i++) m.tint(i, acid ? hot : cold); }
      for (let i = 0; i < N; i++) { if (i >= n) { m.hide(i); continue; } const [x, y, z, f, w] = P[i]; m.at(i, C[0] + x + Math.sin(t * w + f) * 0.05, C[1] + y + Math.cos(t * w * 0.8 + f) * 0.05, C[2] + z + Math.sin(t * w * 0.6 + f * 2) * 0.05, n < 30 ? 1.7 : 1); } m.done();
      tubes.forEach((q, i) => { q.position.y = Y + 0.12 + 0.35 * clamp(1 - Math.abs(i + 1 - v) * 1.6, 0, 1); });
      if ((clock += dt) < 0.12) return; clock = 0; const like = LIKE.reduce((a, b) => (Math.abs(b[0] - p.pH) < Math.abs(a[0] - p.pH) ? b : a)), a = count(p.pH), b = count(14 - p.pH), say = (x) => (x >= 1 ? fmt(x, x < 10 ? 1 : 0) : x >= 0.001 ? `one in every ${fmt(1 / x, 0)} cubes` : 'next to none');
      tag.set(`pH ${fmt(p.pH, 1)}: like ${like[1]}`); s.read('a', `${fmt(p.pH, 1)}, ${p.pH < 6.75 ? 'acidic' : p.pH > 7.25 ? 'basic' : 'neutral'}`); s.read('b', `${say(a)} in the cube`); s.read('c', `${say(b)} in the cube`); s.read('d', `${fmt(10 ** (Math.ceil(p.pH) - p.pH), 1)} × 10${sup(-Math.ceil(p.pH))} moles per litre`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 70, y: 12, w: w - 180, h: h - 38, xmax: 14, ymin: -14, ymax: 0, grid: 2, c, xlabel: 'pH from 0 to 14', series: [{ data: [[0, 0], [14, -14]], color: c.accent }, { data: [[0, -14], [14, 0]], color: c.cold }, { data: [[v, -14], [v, 0]], color: c.muted, dash: [3, 4], width: 1 }] });
      for (const [y, t] of [[0, 'very many'], [-7, 'few'], [-14, 'very few']]) label(ctx, t, 64, my(y) + (y ? 4 : 9), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'hydroxide', mx(14) + 6, my(0) + 9, { color: c.cold }); label(ctx, 'hydrogen ions', mx(14) + 6, my(-14) + 2, { color: c.accent }); for (const [y, k] of [[-v, c.accent], [v - 14, c.cold]]) { ctx.fillStyle = k; ctx.beginPath(); ctx.arc(mx(v), my(y), 4, 0, 7); ctx.fill(); }
    },
  };
}

// ---------- 2. the pan ----------

function pan(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(14), X = -2, R = 1.75, AIM = { acid: 3.2, none: 6.5, soda: 8.4 };
  floor(s, root, -1.96); root.add(table(s, { w: 10, d: 5.6, h: 0.16, name: 'planks', legs: 1.8 }));
  // Table hob: enamelled body, glass plate, two knobs; then the pan with its riveted handle.
  root.add(s.box(4.3, 0.13, 3.9, '#d6d2c8', { r: 0.05, at: [X, 0.08, 0], rough: 0.4 }), s.box(4.1, 0.04, 3.4, 'black', { r: 0.015, rough: 0.12, at: [X, 0.15, -0.16] }), ...[0.5, 0.75, 1.0, 1.25].map((r) => s.ring(r, 0.03, 'hot', { at: [X, 0.165, 0], rot: [Math.PI / 2, 0, 0], glow: 0.5, cast: false })));
  for (const x of [-1.5, -1.05]) root.add(s.cyl(0.14, 0.08, 'black', { at: [X + x, 0.18, 1.73] }), s.box(0.035, 0.03, 0.2, 'white', { at: [X + x, 0.23, 1.73], rot: [0, x * 2, 0] }));
  root.add(s.lathe([[0.001, 0.18], [R * 0.84, 0.18], [R * 0.92, 0.24], [R * 0.97, 0.5], [R + 0.06, 1.02], [R + 0.12, 1.07], [R + 0.1, 1.1], [R + 0.02, 1.08], [R * 0.94, 0.52], [R * 0.88, 0.3], [R * 0.8, 0.24], [0.001, 0.24]], 'steel', { rough: 0.28, at: [X, 0, 0], seg: 80 }));
  root.add(s.loft([{ at: [X - R + 0.02, 0.8, 0.16], r: [0.18, 0.045] }, { at: [X - R - 0.18, 0.9, 0.24], r: [0.11, 0.045] }, { at: [X - R - 0.5, 0.97, 0.4], r: [0.07, 0.055] }], 'steel'), s.loft([{ at: [X - R - 0.42, 0.96, 0.36], r: 0.08 }, { at: [X - R - 0.6, 0.99, 0.45], r: 0.105 }, { at: [X - R - 1.1, 1.03, 0.68], r: 0.095 }, { at: [X - R - 1.6, 1.08, 0.92], r: 0.12 }, { at: [X - R - 1.75, 1.09, 0.99], r: 0.07 }], 'darkwood'));
  halfCabbage(s, root);
  const broth = s.disc(R * 0.95, 'violet', { at: [X, 0.62, 0], rough: 0.25 }); broth.material = broth.material.clone(); root.add(broth);
  const strips = s.many(new THREE.TorusGeometry(0.27, 0.036, 6, 16, 3.6), 190, 'white', { rough: 0.55 }), Q = Array.from({ length: 190 }, () => { const a = rand() * 6.283, r = Math.sqrt(rand()) * R * 0.82; return [X + Math.cos(a) * r, 0.62 + rand() * 0.26 * (1.2 - r / R), Math.sin(a) * r, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.57 + rand.gauss() * 0.45, rand.gauss() * 0.45, rand() * 6.283)), rand.range(0.6, 1.15), rand.range(-0.1, 0.12)]; }); root.add(strips.mesh); Q.forEach((q, i) => strips.turn(i, q[0], q[1], q[2], q[4], q[3])); strips.done();
  // What is poured in: a bottle of vinegar or a spoon of baking soda.
  const bottle = vessel(s, { kind: 'bottle', r: 0.27, h: 1.05, liquid: 'yellow', level: 0.55 }), spoon = s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.25, 0.085, 0.18] }, { ball: [0, 0.075, 0], r: [0.22, 0.085, 0.15], cut: true, melt: 0.015 }, { limb: [[0.22, 0.02, 0], [0.38, 0.06, 0], [0.9, 0.07, 0], [1.35, 0.04, 0]], r: [0.04, 0.03, 0.032, 0.055], flat: [1, 0.45, 1] }], 'steel', { cell: 0.028, melt: 0.05, rough: 0.22 }), s.blob(0.16, 'white', { squash: [1.15, 0.5, 0.82], bump: 0.12, seed: 4, tex: 'snow' })); spoon.children[1].position.y = 0.04; bottle.add(s.cyl(0.276, 0.32, '#f2e8d2', { open: true, r: 0, side: 'double', at: [0, 0.36, 0], rough: 0.9 })); root.add(bottle, spoon);
  const drops = s.many('ball', 40, 'white', { r: 0.045 }), DR = Array.from({ length: 40 }, () => [rand.gauss() * 0.12, rand() * 1.2, rand.gauss() * 0.12]); root.add(drops.mesh);
  // The dye molecule: cyanidin, C15 H11 O6 with one positive charge. Coordinates in bond lengths.
  const H3 = 0.866, G = s.group(), K = 0.4, M = [2.15, 1.75, 0], at = [['C', 0, 1], ['C', -H3, 0.5], ['C', -H3, -0.5], ['C', 0, -1], ['C', H3, -0.5], ['C', H3, 0.5], ['O', 2 * H3, 1], ['C', 3 * H3, 0.5], ['C', 3 * H3, -0.5], ['C', 2 * H3, -1], ['C', 4 * H3, 1], ['C', 4 * H3, 2], ['C', 5 * H3, 2.5], ['C', 6 * H3, 2], ['C', 6 * H3, 1], ['C', 5 * H3, 0.5], ['O', -2 * H3, 1], ['O', 0, -2], ['O', 4 * H3, -1], ['O', 5 * H3, 3.5], ['O', 7 * H3, 2.5], ['H', 0, 1.75], ['H', -1.52, -0.87], ['H', 2 * H3, -1.75], ['H', 2.82, 2.37], ['H', 5.85, 0.63], ['H', 5 * H3, -0.25], ['H', -2.35, 0.62], ['H', 0.62, -2.35], ['H', 4.12, -0.7], ['H', 3.7, 3.85], ['H', 6.7, 2.15]].map(([e, x, y]) => [e, (x - 2.2) * K, (y - 0.7) * K]);
  const near = (a, b) => { const d = Math.hypot(a[1] - b[1], a[2] - b[2]) / K; return d < 1.05 && d > 0.5 && !(a[0] === 'H' && b[0] === 'H'); }; for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (near(at[i], at[j]) && j < 27) { const a = at[i], b = at[j], L = Math.hypot(a[1] - b[1], a[2] - b[2]); G.add(s.cyl(0.04, L, 'grey', { at: [(a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0], rot: [0, 0, Math.atan2(b[2] - a[2], b[1] - a[1]) - Math.PI / 2] })); }
  const balls = at.map(([e, x, y]) => { const b = s.ball(ATOM[e][1] * 0.42, ATOM[e][0], { at: [x, y, 0], rough: 0.5, seg: 20 }); G.add(b); return b; }); G.position.set(...M); root.add(G);
  const halo = s.extrude(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.2832, k = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return [k(Math.cos(a)) * 2.15 + 0.1, k(Math.sin(a)) * 1.62 + 0.12]; }), 0.06, 'violet', { opacity: 0.42, bevel: 0.03, cast: false }); halo.material = halo.material.clone(); halo.position.set(M[0], M[1], -0.3); root.add(halo);
  s.label('one dye molecule', () => root.visible && [M[0] - 0.4, 0.12, 0], { side: 'bottom' });
  const LOOSE = [31, 27, 30], free = s.many('ball', 40, 'orange', { r: 0.075, rough: 0.5 }), FR = Array.from({ length: 40 }, () => [rand.range(0.1, 4.2), rand.range(0.25, 3.7), rand.range(0.25, 0.9), rand() * 6]); root.add(free.mesh);
  const steam = s.many('ball', 14, 'foam', { r: 0.2, opacity: 0.3, cast: false }); root.add(steam.mesh); { const T = s.TSL, m = steam.mesh.material = steam.mesh.material.clone(); m.depthWrite = false; m.opacityNode = T.pow(T.abs(T.normalView.z), 2.2).mul(0.36); }
  let v = 6.5, pourT = 9, clock = 1; const kept = [1, 1, 1], skinH = balls[21].material, gone = skinH.clone(); gone.color.copy(s.tone('orange')); const now = new THREE.Color(), pale = s.tone('white'), dark = s.tone('black');
  s.anchor('pan', () => root.visible && [X + 0.6, 0.95, 0.8]); s.anchor('strips', () => root.visible && [X + 0.2, 0.85, 1]); s.anchor('dye', () => root.visible && [M[0] - 0.7, M[1] - 0.2, 0.15]); s.anchor('lost', () => { const b = balls[31].position; return root.visible && [M[0] + b.x, M[1] + b.y, 0.1]; });
  return {
    root, pour() { pourT = p.add === 'none' ? 9 : 0; },
    update(dt, t) {
      pourT += dt; if (pourT > 0.7) v += (AIM[p.add] - v) * Math.min(1, dt * 1.1); now.copy(s.juice(v)); broth.material.color.copy(now); halo.material.color.copy(now);
      Q.forEach((q, i) => { strips.tint(i, s.juice(clamp(v + q[5] * 3, 1, 13)).lerp(q[5] > 0.05 ? pale : dark, q[5] > 0.05 ? 0.35 : 0.12)); }); strips.done();
      bottle.visible = p.add === 'acid' && pourT < 2.8; spoon.visible = p.add === 'soda' && pourT < 2.8; const tip = clamp(pourT * 2.5, 0, 1); bottle.position.set(X + 1.1, 2.1, 0.2); bottle.rotation.z = tip * 1.9; spoon.position.set(X + 0.2, 2, 0.2); spoon.rotation.x = tip * 1.2;
      const x0 = p.add === 'acid' ? X + 0.12 : X + 0.2; DR.forEach((d, i) => { const u = pourT - 0.45 - d[1], y = 1.85 - 2.4 * u * u; if (p.add !== 'none' && u > 0 && y > 0.7) drops.at(i, x0 + d[0], y, 0.25 + d[2], 1); else drops.hide(i); }); drops.done();
      [4.6, 7.4, 9.6].forEach((lim, k) => { kept[k] += ((v < lim ? 1 : 0) - kept[k]) * Math.min(1, dt * 1.6); const [, x, y] = at[LOOSE[k]], u = 1 - kept[k], b = balls[LOOSE[k]]; b.material = u > 0.1 ? gone : skinH; b.position.set(x + u * (0.55 + k * 0.1) * (k === 1 ? -1 : 1), y + u * (0.5 + 0.2 * k), u * 0.5); }); 
      const n = Math.round(clamp(26 * 10 ** ((3.2 - v) * 0.28), 0, 30) * (v > 8 ? 0.2 : 1)); FR.forEach((f, i) => { if (i < n) free.at(i, f[0] + Math.sin(t * 0.7 + f[3]) * 0.12, f[1] + Math.cos(t * 0.6 + f[3]) * 0.12, f[2], 1); else free.hide(i); }); free.done(); G.rotation.y = halo.rotation.y = Math.sin(t * 0.5) * 0.12;
      for (let i = 0; i < 14; i++) { const u = (t * 0.28 + i / 14) % 1; steam.at(i, X + Math.sin(i * 2.4) * 0.9 + Math.sin(t + i) * 0.1, 0.9 + u * 1.9, Math.cos(i * 2.4) * 0.8, Math.sin(u * 3.1) * (0.6 + u)); } steam.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', fmt(v, 1)); s.read('b', v < 4.5 ? 'Plenty' : v < 7.4 ? 'Few' : 'Very few'); s.read('c', v < 4.5 ? 'Red' : v < 7.4 ? 'Violet' : 'Blue'); s.read('d', v < 4.5 ? 'Holds on to all its hydrogens' : v < 7.4 ? 'Has let one hydrogen go' : 'Has let two hydrogens go');
    },
    chart(ctx, w, h, c) { // light swallowed: one broad hump whose place moves with the pH
      const x0 = 24, W = w - 48, y1 = h - 34, y0 = 14; for (let i = 0; i < W; i += 2) { const nm = 400 + (i / W) * 300; ctx.fillStyle = `hsl(${nm < 440 ? 270 : nm < 490 ? 270 - (nm - 440) * 1.3 : nm < 580 ? 205 - (nm - 490) * 1.6 : nm < 645 ? 61 - (nm - 580) * 0.94 : 0} 75% 55%)`; ctx.fillRect(x0 + i, y1, 2.5, 9); }
      const top = v < 6.5 ? lerp(525, 552, clamp((v - 3) / 3.5, 0, 1)) : lerp(552, 606, clamp((v - 6.5) / 2, 0, 1)); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= W; i += 3) { const nm = 400 + (i / W) * 300, y = Math.exp(-(((nm - top) / 44) ** 2)); ctx[i ? 'lineTo' : 'moveTo'](x0 + i, y1 - 3 - y * (y1 - y0 - 16)); } ctx.stroke();
      const X0 = x0 + ((top - 400) / 300) * W; label(ctx, 'this light is swallowed', X0, y0 + 2, { color: c.ink, size: 12, align: 'center' }); label(ctx, 'blue light', x0, h - 8, { color: c.muted, size: 11 }); label(ctx, 'red light', x0 + W, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

/** Half a red cabbage on a board, its cut side up: tight wavy leaves around a white stalk; and the knife. */
function halfCabbage(s, root) {
  const { THREE } = s, cut = s.paint(256, 256, (ctx) => {
    ctx.fillStyle = '#5e2a68'; ctx.fillRect(0, 0, 256, 256); const ring = (r, k) => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * 6.2832, q = r * (1 + 0.045 * Math.sin(a * 5 + k) + 0.03 * Math.sin(a * 9 - k * 2) + 0.018 * Math.sin(a * 17 + k * 3)); ctx.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } ctx.closePath(); };
    for (let r = 119, k = 0; r > 10; r -= 8.5, k++) { ring(r, k * 1.3); ctx.fillStyle = k % 2 ? '#7d3f88' : '#6b3177'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#eadcea'; ctx.stroke(); }
    ctx.fillStyle = '#f3ecdf'; ctx.beginPath(); ctx.moveTo(110, 250); ctx.quadraticCurveTo(118, 170, 126, 110); ctx.quadraticCurveTo(140, 170, 148, 250); ctx.fill(); ctx.strokeStyle = '#f3ecdf'; ctx.lineWidth = 5; for (const [x, y] of [[70, 150], [186, 146], [84, 104], [172, 100]]) { ctx.beginPath(); ctx.moveTo(128, 196); ctx.quadraticCurveTo((128 + x) / 2, 178, x, y); ctx.stroke(); }
  });
  const dome = new THREE.SphereGeometry(0.52, 56, 24, 0, Math.PI * 2, 0, Math.PI / 2), P = dome.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), k = 1 + 0.025 * Math.sin(a * 7 + y * 6) * Math.min(1, y * 4); P.setXYZ(i, x * k, y * 0.92, z * k); } dome.computeVertexNormals();
  const face = s.textured(new THREE.CircleGeometry(0.52, 56), cut, { rough: 0.6 }); face.rotation.x = Math.PI / 2; const half = s.group(s.mesh(dome, '#6a3a7c', { rough: 0.42 }), face); half.rotation.set(Math.PI + 0.72, 0, 0.12); half.position.set(1.0, 0.5, 2.05); root.add(half);
  root.add(s.box(2.1, 0.07, 1.1, 'wood', { r: 0.03, at: [1.35, 0.035, 2.02] }), s.extrude([[0, 0], [0.92, 0], [0.86, 0.08], [0.7, 0.15], [0, 0.17]], 0.012, 'steel', { at: [1.62, 0.085, 1.95], rot: [-Math.PI / 2, 0, 0.35], rough: 0.2 }), s.box(0.5, 0.05, 0.12, 'black', { r: 0.02, at: [1.4, 0.1, 1.93], rot: [0, 0.35, 0] }));
}

// ---------- 3. the stomach ----------

function stomach(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(25), X = -0.9;
  // Outline of a stomach cut open from the front: gullet at the top, way out at the lower left.
  const O = [[0.1, 4.7], [0.1, 3.75], [0.35, 3.8], [0.85, 4.0], [1.45, 3.75], [1.7, 3.05], [1.55, 2.15], [1.1, 1.35], [0.35, 0.85], [-0.55, 0.75], [-1.3, 1], [-1.95, 1.05], [-1.95, 1.4], [-1.35, 1.45], [-0.75, 1.5], [-0.25, 1.85], [-0.12, 2.5], [-0.2, 3.1], [-0.32, 3.55], [-0.32, 4.7]].map(([x, y]) => [x + X, y]);
  const curve = new THREE.CatmullRomCurve3(O.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(110).map((v) => [v.x, v.y]);
  // The body itself, sculpted along its middle line and cut open at the front: a muscle wall, then the folded pink lining.
  const LINE = [[0.62, 3.28], [0.76, 2.95], [0.74, 2.45], [0.53, 1.86], [0.1, 1.33], [-0.55, 1.13], [-1.25, 1.22], [-2.6, 1.22]].map(([x, y]) => [x + X, y]), HALF = [0.72, 0.92, 0.86, 0.75, 0.61, 0.38, 0.22, 0.19], bag = (d, z = 0) => ({ limb: LINE.map(([x, y]) => [x, y, z]), r: HALF.map((q) => q + d) }), pipe = (r, y) => ({ limb: [[X - 0.11, 5.4, 0], [X - 0.11, 3.7, 0], [X + 0.25, y, 0]], r: [r, r, r + 0.05] });
  const ends = [{ ball: [X, 24.75, 0], r: 20, cut: true, melt: 0 }, { ball: [X - 22.05, 1.22, 0], r: 20, cut: true, melt: 0 }], front = (z) => ({ ball: [X, 2.5, 60 + z], r: 60, cut: true, melt: 0.07 }), fine = { cell: 0.066, melt: 0.1 };
  const folds = [-0.5, -0.24, 0.02, 0.28, 0.52].map((k) => ({ limb: LINE.slice(0, 6).map(([x, y], i) => { const r = HALF[i] - 0.13, n = [0.1, -0.05, -0.2, -0.75, -1.15, -1.45][i], w = k * r * 1.35 + 0.03 * Math.sin(i * 2.4 + k * 9); return [x + Math.cos(n) * w, y + Math.sin(n) * w, -Math.sqrt(Math.max(0.01, r * r - w * w)) + 0.01]; }), r: [0.05, 0.07, 0.075, 0.07, 0.06, 0.03], melt: 0.07 }));
  root.add(s.sculpt([bag(0.17), { ...pipe(0.36, 3.4), melt: 0.25 }, { ...bag(-0.08), cut: true, melt: 0.02 }, { ...pipe(0.2, 3.3), cut: true, melt: 0.02 }, ...ends, front(0.06)], 'muscle', { ...fine, rough: 0.42 }), s.sculpt([bag(0.04), { ...pipe(0.29, 3.3), melt: 0.1 }, { ...bag(-0.13), cut: true, melt: 0.02 }, { ...pipe(0.17, 3.3), cut: true, melt: 0.04 }, ...folds, ...ends, front(0.115)], 'pink', { ...fine, rough: 0.35 }));
  // A smooth lip along the outer edge of the cut, on both sides from the gullet to the way out.
  const lip = curve.map(([x, y], i) => { const [a, b] = [curve[Math.max(0, i - 1)], curve[Math.min(curve.length - 1, i + 1)]], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [x - (v / l) * 0.075, y + (u / l) * 0.075, 0.025]; }), far = lip.map(([x]) => x > X - 1.75), m = far.indexOf(false), n = far.lastIndexOf(false);
  for (const side of [[...lip.slice(0, m), [X - 2.04, lip[m - 1][1], 0.025]], [[X - 2.04, lip[n + 1][1], 0.025], ...lip.slice(n + 1)]]) root.add(s.tube(side, 0.105, 'muscle', { seg: 150, rough: 0.42 }));
  // On a stand, like a model in a school collection.
  floor(s, root, -0.01); root.add(s.lathe([[0.001, 0.14], [0.8, 0.14], [0.86, 0.11], [0.88, 0.05], [0.95, 0], [0.001, 0]], 'darkwood', { at: [X - 0.05, 0, -0.35] }), s.cyl(0.05, 0.75, 'steel', { at: [X - 0.05, 0.45, -0.35] }));
  const LEVEL = 2.45, wet = curve.map(([x, y]) => [x, Math.min(y, LEVEL)]).filter(([x, y], i, a) => !(y === LEVEL && i && a[i - 1][1] === LEVEL && a[i + 1]?.[1] === LEVEL)); const juice = s.sculpt([bag(-0.11), { ball: [X, LEVEL + 40, 0], r: 40, cut: true, melt: 0 }, ends[1], front(0.09)], 'yellow', { cell: 0.09, opacity: 0.32, cast: false, rough: 0.15 }); juice.renderOrder = 3; root.add(juice);
  const inside = (x, y, pad = 0) => { if (y > LEVEL - 0.05) return false; let c = false, d = 9; for (let i = 0, j = wet.length - 1; i < wet.length; j = i++) { const [a, b] = wet[i], [e, f] = wet[j]; if (b > y !== f > y && x < ((e - a) * (y - b)) / (f - b) + a) c = !c; d = Math.min(d, (a - x) ** 2 + (b - y) ** 2); } return c && d > pad * pad; };
  const ring = [-1, 1].map((k) => { const b = s.ball(0.21, 'red', { at: [X - 0.1 + k * 0.33, 3.62, 0.02] }); root.add(b); return b; });
  const N = 170, ions = s.many('ball', N, 'orange', { r: 0.06, seg: 2 }), P = []; root.add(ions.mesh); while (P.length < N) { const x = rand.range(-3, 1), y = rand.range(0.8, LEVEL); if (inside(x, y, 0.27)) P.push({ x, y, z: rand.range(-0.2, 0.16), a: rand() * 6.283, up: 0 }); }
  const pill = s.group(s.lathe([[0.001, -0.075], [0.2, -0.065], [0.24, -0.04], [0.24, 0.04], [0.2, 0.065], [0.001, 0.075]], 'white', { rough: 0.7 }), s.box(0.36, 0.012, 0.02, 'grey', { at: [0, 0.072, 0], r: 0, cast: false })); root.add(pill); const bub = s.many('ball', 40, 'foam', { r: 0.075, opacity: 0.75, cast: false }), B = Array.from({ length: 40 }, () => ({ on: 0 })); root.add(bub.mesh);
  // The reaction, enlarged: CaCO3 + 2 H⁺ → Ca²⁺ + H2O + CO2.
  const film = atomFilm(s, root, [3, 2.05, 0], 0.62, ['Ca', 'C', 'O', 'O', 'O', 'H', 'H'], [[0, [[-0.95, -0.2], [0.1, 0], [-0.32, 0.36], [-0.3, -0.38], [0.66, 0], [1.9, 1.35], [2, -1.3]]], [1.2, [[-0.95, -0.2], [0.1, 0], [-0.32, 0.36], [-0.3, -0.38], [0.66, 0], [1.9, 1.35], [2, -1.3]]], [2.6, [[-1.1, -0.25], [0.1, 0], [-0.34, 0.36], [-0.32, -0.38], [0.66, 0], [0.98, 0.34], [0.98, -0.34]]], [3.6, [[-1.2, -0.3], [0.05, 0], [-0.36, 0.38], [-0.34, -0.4], [0.72, 0], [1.04, 0.32], [1.04, -0.32]]], [5.4, [[-1.6, -0.9], [-0.35, 0.9], [-0.35, 1.46], [-0.35, 0.34], [1.3, -0.5], [1.6, -0.2], [1.6, -0.8]]], [6.6, [[-1.4, -0.9], [-0.35, 1.05], [-0.35, 1.61], [-0.35, 0.49], [1.2, -0.6], [1.5, -0.3], [1.5, -0.9]]]], (i, t) => t < 2.5);
  const lens = s.group(film); root.add(lens); lens.add(s.ring(1.42, 0.035, 'muted', { at: [3, 2.05, -0.35] }), s.cyl(1.42, 0.05, 'foam', { at: [3, 2.05, -0.42], rot: [Math.PI / 2, 0, 0], cast: false }), s.tube([[X + 0.45, 1.2, 0.35], [1.62, 1.7, 0]], 0.012, 'muted', { cast: false }));
  lens.visible = false; s.label('calcium', () => root.visible && lens.visible && film.t > 0.2 && film.t < 8 && film.atom(0, -0.6), { side: 'bottom', plain: true }); s.label('hydrogen ion', () => root.visible && lens.visible && film.t < 2.4 && film.t > 0.3 && film.atom(5, 0.3), { side: 'top', plain: true }); s.label('water', () => root.visible && lens.visible && film.t > 5 && film.t < 8 && film.atom(4, -0.5), { side: 'bottom', plain: true }); s.label('carbon dioxide', () => root.visible && lens.visible && film.t > 5 && film.t < 8 && film.atom(1, 0, 0.42), { side: 'right', plain: true });
  // Acid in millimoles in a fifth of a litre; the stomach keeps making more. One second is two minutes.
  const V = 0.2, FULL = V * 10 ** 0.5 * 10 ** -2 * 1000; let acid = FULL, base = 0, time = 0, hist = [], fall = -1, clock = 1, open = 0; const pH = () => -Math.log10(Math.max(0.0008, acid) / 1000 / V);
  s.anchor('acid', () => root.visible && [X + 0.75, 1.75, 0.3]); s.anchor('valve', () => root.visible && [X + 0.28, 3.66, 0.2]); s.anchor('burn', () => root.visible && !p.valve && [X - 0.08, 4.15, 0.12]); s.anchor('tablet', () => root.visible && fall >= 0 && pill.visible && pill.position.toArray()); s.anchor('fizz', () => { const b = B.find((q) => q.on && q.y > 1.6); return root.visible && (b ? [b.x, b.y, 0.2] : false); }); s.anchor('grab', () => root.visible && lens.visible && film.atom(5)); s.anchor('leave', () => root.visible && lens.visible && film.atom(1));
  return {
    root, again() { film.t = 0; lens.visible = true; }, swallow() { fall = 0; film.t = 0; lens.visible = true; },
    update(dt, t) {
      open += ((p.valve ? 0 : 1) - open) * Math.min(1, dt * 3); ring.forEach((b, i) => { b.position.x = X - 0.1 + (i ? 1 : -1) * (0.17 + 0.11 * open); b.scale.setScalar(1 - 0.38 * open); }); film.run(dt);
      const h = dt / 30; time += dt * 2; if (fall >= 0) { const was = fall; fall += dt; if (was < 1.6 && fall >= 1.6) base += 10; } // half a gram of chalk binds ten millimoles
      const eat = Math.min(base, acid * Math.min(1, dt * 2.5)); base -= eat; acid -= eat; acid += (FULL - acid) * h * 0.7; const low = base > 0.05 ? Math.max(acid, 0.0008) : acid; acid = low;
      if (!hist.length || time - hist[hist.length - 1][0] > 1) { hist.push([time, pH()]); while (time - hist[0][0] > 120) hist.shift(); }
      const y = fall < 0.15 ? 5.2 : Math.max(1.12, 5.2 - (fall - 0.15) ** 2 * (fall < 1.3 ? 2.2 : 2.5)); pill.visible = fall >= 0 && (fall < 1.7 || base > 0.3); pill.position.set(X - 0.1 + clamp(3.4 - y, 0, 1) * 0.35, y, 0.12); pill.rotation.set(0.5 + fall, 0, 0.4); pill.scale.setScalar(fall < 1.7 ? 1 : clamp(Math.cbrt(base / 10), 0.2, 1));
      const n = Math.round(N * clamp(10 ** (1.5 - pH()), 0, 1)) || 1; P.forEach((o, i) => {
        if (i >= n) { ions.hide(i); return; } o.a += rand.gauss() * dt * 5; const nx = o.x + Math.cos(o.a) * dt * 0.35, ny = o.y + Math.sin(o.a) * dt * 0.35; if (inside(nx, ny, 0.24)) { o.x = nx; o.y = ny; } else o.a += 2.2;
        if (i < 26 && open > 0.3) { const u = (t * 0.22 + i / 26) % 1, a = Math.sin(u * Math.PI), q = clamp(a * 1.5, 0, 1); ions.at(i, lerp(o.x, X - 0.1 + Math.sin(i * 7) * 0.13, sm(q)), lerp(o.y, 2.6 + a * 1.9, sm(q)), 0.06, 1); } else ions.at(i, o.x, o.y, o.z, 1);
      }); ions.done();
      if (base > 0.2 && acid > 0.05 && fall > 1.6 && rand() < dt * (acid > 0.6 ? 26 : 11)) { const b = B.find((q) => !q.on); if (b) Object.assign(b, { on: 1, x: pill.position.x + rand.gauss() * 0.12, y: 1.2, f: rand() * 6 }); } B.forEach((b, i) => { if (!b.on) { bub.hide(i); return; } b.y += dt * 0.75; b.x += Math.sin(t * 4 + b.f) * dt * 0.12; if (b.y > LEVEL) { b.on = 0; bub.hide(i); return; } bub.at(i, b.x, b.y, 0.16, 0.6 + (b.y - 1.2) * 0.5); }); bub.done();
      if ((clock += dt) < 0.15) return; clock = 0; const a = pH(); s.read('a', fmt(a, 1)); s.read('b', a < 1.6 ? 'Full strength' : a < 1.85 ? 'Nearly as many as before' : `${fmt(10 ** (a - 1.5), 0)} times fewer than before`); s.read('c', p.valve ? 'Safe: the valve is shut' : a < 3 ? 'Burns: acid comes up' : 'Hardly burns any more'); s.read('d', base > 0.05 ? 'Is still working' : a < 1.6 ? 'Not taken yet, or used up' : 'Used up: the stomach makes new acid');
    },
    chart(ctx, w, h, c) { const t0 = Math.max(0, time - 120), { mx, my } = plot(ctx, { x: 74, y: 12, w: w - 130, h: h - 38, xmin: t0, xmax: t0 + 120, ymin: 1, ymax: 7, grid: 3, c, xlabel: 'two hours', series: [{ data: hist, color: c.accent, width: 2.5 }] }); for (const [v, t] of [[7, 'neutral'], [1, 'very acidic']]) label(ctx, t, 68, my(v) + (v > 5 ? 9 : 2), { color: c.muted, size: 11, align: 'right' }); const q = hist[hist.length - 1]; if (q) label(ctx, `pH ${fmt(q[1], 1)}`, mx(q[0]) + 6, my(q[1]) + 4, { color: c.accent }); },
  };
}

// ---------- 4. the sea ----------

/** Block of rippled sand. */
function seabed(s, w, d) {
  const { THREE } = s, g = new THREE.BoxGeometry(w, 0.34, d, 90, 1, 36), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { const x = P.getX(i), z = P.getZ(i); P.setY(i, 0.15 + 0.022 * Math.sin(z * 11 + Math.sin(x * 1.7) * 1.6 + x * 1.2) + 0.03 * Math.sin(x * 0.9 + 1) * Math.cos(z * 1.4)); } g.computeVertexNormals();
  return s.mesh(g, 'sand', { at: [0, 0.17, 0], tex: 'sand' });
}
/** One valve of a mussel: a long drop with growth lines, pointed at one end. */
function shell(s) {
  const { THREE } = s, P = [], C = [], I = [], n = 16, m = 24, a = s.tone('#1f2a48'), b = s.tone('#5f74a6'), c = new THREE.Color();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, q = (j / m) * Math.PI * 2, x = Math.cos(q), y = Math.sin(q), wide = 0.13 + 0.035 * x, R = [0.3 * x * u + (1 - u) * 0.2, y * wide * u * (x > 0.6 ? 1 - (x - 0.6) * 1.1 : 1), 0.1 * Math.sqrt(Math.max(0, 1 - u * u))]; P.push(R[0], 0.12 + R[1], R[2]); c.lerpColors(a, b, 0.5 + 0.5 * Math.sin(u * 26)).lerp(a, 0.45).toArray(C, C.length); if (i < n && j < m) { const k = i * (m + 1) + j; I.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** What else lives there: rocks with a round coral, and swaying sea grass at the back. */
function reefLife(s, root) {
  const { THREE } = s, r = s.rng(9); for (const [x, z, k, name] of [[-2.7, -0.5, 0.42, 'rock'], [-0.2, -0.85, 0.34, 'rock'], [2.5, -0.7, 0.45, 'rock'], [0.35, 0.05, 0.22, 'rock']]) root.add(s.blob(k, name, { seg: 4, seed: x * 5, bump: 0.25, squash: [1.25, 0.75, 1], at: [x, 0.34 + k * 0.35, z] }));
  const dome = new THREE.SphereGeometry(0.4, 90, 45, 0, Math.PI * 2, 0, Math.PI * 0.6), P = dome.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.05 * Math.sin(16 * x + 5 * Math.sin(9 * z)) * Math.cos(12 * y + 4 * Math.sin(8 * x)); P.setXYZ(i, x * k, y * k * 0.85, z * k); } dome.computeVertexNormals(); root.add(s.mesh(dome, '#9fb06a', { at: [0.55, 0.4, -0.5], rough: 0.8 }));
  const blade = new THREE.PlaneGeometry(0.05, 1, 1, 8).translate(0, 0.5, 0), B = blade.attributes.position; for (let i = 0; i < B.count; i++) { const y = B.getY(i); B.setX(i, B.getX(i) * (1 - y * 0.7) + 0.16 * Math.sin(y * 2.6)); } blade.computeVertexNormals();
  const m = s.many(blade, 70, 'leaf', { side: 'double', cast: false }), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), c = s.tone('leaf'); root.add(m.mesh); for (let i = 0; i < 70; i++) { const x = i < 40 ? 1.3 + r() * 1.7 : -0.9 + r() * 0.5; m.turn(i, x, 0.33, -0.95 + r.range(-0.22, 0.25), [1, r.range(0.4, 1.0), 1], q.setFromAxisAngle(Y, r() * 6.3)).tint(i, c.clone().multiplyScalar(r.range(0.75, 1.2))); } m.done();
}

function sea(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(71), W = 6.6, D = 2.7, H = 2.35, BASE = seaWater(280);
  floor(s, root, -0.17); root.add(s.box(W + 0.5, 0.16, D + 0.5, 'darkwood', { r: 0.04, at: [0, -0.08, 0] }), seabed(s, W, D)); const water = s.box(W, H, D, 'water', { opacity: 0.24, at: [0, 0.34 + H / 2, 0], cast: false }); water.renderOrder = 4; root.add(water); const top = s.disc(1, 'water', { opacity: 0.35 }); top.geometry = new s.THREE.PlaneGeometry(W, D); top.position.y = 0.345 + H; top.renderOrder = 5; root.add(top);
  // Coral: branching tubes; mussels: two halves each.
  const tips = []; let limbs = []; const grow = (x, y, z, a, b, r, n) => { const L = 0.3 + n * 0.09, q = [x + Math.sin(a) * L * 0.8, y + L, z + Math.sin(b) * L * 0.6]; limbs.push({ limb: [[x, y, z], [(x + q[0]) / 2 + 0.03, (y + q[1]) / 2, (z + q[2]) / 2], q], r: [r, r * 0.9, r * 0.86] }); if (!n) limbs.push({ ball: q, r: r * 1.12 }); if (n) { grow(...q, a + rand.range(0.3, 0.8), b + rand.range(-0.6, 0.6), r * 0.8, n - 1); grow(...q, a - rand.range(0.3, 0.8), b + rand.range(-0.6, 0.6), r * 0.8, n - 1); } else tips.push(q); };
  for (const [x, z, name] of [[-1.5, 0.1, 'pink'], [-0.85, 0.35, '#e08a5e'], [-2.1, 0.45, '#c46fa8']]) { limbs = [{ ball: [x, 0.33, z], r: [0.26, 0.1, 0.22] }]; grow(x, 0.3, z, rand.range(-0.2, 0.2), 0, 0.12, 3); root.add(s.sculpt(limbs, name, { cell: 0.045, melt: 0.06, rough: 0.85, tex: 'sand', texSize: 0.5 })); }
  reefLife(s, root); const swimmers = [['orange', 0.62, 1.7, -0.75, 0.32], ['#e7c84a', 0.45, 2.15, -0.5, -0.26]].map(([name, size, y, z, v], i) => { const f = fish(s, { size, name }); root.add(f); f.go = (t) => { const u = Math.sin(t * Math.abs(v) + i * 2), c = Math.cos(t * Math.abs(v) + i * 2); f.position.set(u * 2.4, y + Math.sin(t * 0.7 + i) * 0.08, z); f.rotation.y += ((c > 0 ? 0 : Math.PI) - f.rotation.y) * 0.08; f.swim(t * 1.4 + i); }; return f; });
  const mussel = shell(s); for (const [x, z, r] of [[0.7, 0.8, 0.4], [1.25, 0.5, -0.5], [1.7, 0.95, 1]]) { const g = s.group(); for (const k of [-1, 1]) { const b = s.mesh(mussel, '#ffffff', { rough: 0.3, vertexColors: true, side: 'double' }); b.scale.z = k; b.rotation.x = k * 0.16; g.add(b); } g.add(s.ball(0.17, '#e08a4a', { at: [-0.02, 0.1, 0], seg: 20 })); g.children[2].scale.set(1, 0.35, 0.25); g.position.set(x, 0.38, z); g.rotation.y = r; root.add(g); }
  const air = s.many('ball', 50 * 3, 'grey', { r: 1, seg: 2, rough: 0.5 }), A = Array.from({ length: 50 }, () => ({ x: rand.range(-3.1, 3.1), y: rand.range(3.05, 4.3), z: rand.range(-1.1, 1.1), vx: rand.gauss() * 0.3, vy: rand.gauss() * 0.3, a: rand() * 6 })), cC = s.tone(ATOM.C[0]), cO = s.tone(ATOM.O[0]); root.add(air.mesh);
  const co3 = s.many('ball', 46 * 4, 'grey', { r: 1, seg: 2, rough: 0.5 }), Q = Array.from({ length: 46 }, () => ({ x: rand.range(-3, 3), y: rand.range(0.8, 2.5), z: rand.range(-1.1, 1.15), a: rand() * 6, w: rand.range(0.2, 0.6) })); root.add(co3.mesh); for (let i = 0; i < 46; i++) { co3.tint(i * 4, cC); for (let k = 1; k < 4; k++) co3.tint(i * 4 + k, cO); }
  const hi = s.many('ball', 70, 'orange', { r: 0.07, rough: 0.5 }), HI = Array.from({ length: 70 }, () => ({ x: rand.range(-3, 3), y: rand.range(0.7, 2.55), z: rand.range(-1.1, 1.2), a: rand() * 6 })); root.add(hi.mesh);
  const brick = s.many('ball', 12 * 4, 'grey', { r: 1, seg: 2 }), BR = Array.from({ length: 12 }, (_, i) => ({ u: i / 12, k: rand.int(0, tips.length - 1), dx: rand.range(-0.5, 0.5), dz: rand.range(0.2, 0.8) })); root.add(brick.mesh); for (let i = 0; i < 12; i++) { brick.tint(i * 4, cC); for (let k = 1; k < 4; k++) brick.tint(i * 4 + k, cO); }
  // CO2 + H2O → HCO3⁻ + H⁺, and the H⁺ joins a carbonate: H⁺ + CO3²⁻ → HCO3⁻. b = how far the CO2 has bent open.
  const seaFrame = (c, b, o, h1, h2) => { const a = ((90 + 30 * b) * Math.PI) / 180, q = [0.55, -0.95]; return [c, [c[0] + Math.cos(a) * 0.56, c[1] + Math.sin(a) * 0.56], [c[0] + Math.cos(a) * 0.56, c[1] - Math.sin(a) * 0.56], o, h2, h1, q, [q[0] + 0.28, q[1] + 0.48], [q[0] - 0.56, q[1]], [q[0] + 0.28, q[1] - 0.48]]; };
  const film = atomFilm(s, root, [2.15, 1.85, 1.75], 0.4, ['C', 'O', 'O', 'O', 'H', 'H', 'C', 'O', 'O', 'O'], [[0, seaFrame([-1, 1.35], 0, [0.75, 0.95], [1.02, 0.6], [1.2, 1.25])], [1.8, seaFrame([-0.75, 0.75], 0.6, [0.25, 0.85], [0.6, 0.55], [0.55, 1.2])], [3, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [0.3, 0.42], [0.22, 1.1])], [4.4, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.35, 0.35], [0.22, 1.1])], [5.6, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.3, 0.1], [0.22, 1.1])], [6.8, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.02, -0.62], [0.22, 1.1])], [8, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.02, -0.62], [0.22, 1.1])]], (i, t) => i === 5 && t > 3.3 && t < 6.7);
  const disc = s.cyl(0.98, 0.04, 'foam', { at: [2.15, 1.85, 1.45], rot: [Math.PI / 2, 0, 0], cast: false }); root.add(disc, s.ring(0.98, 0.03, 'muted', { at: [2.15, 1.85, 1.48] }));
  s.label('hydrogen ion', () => root.visible && film.t > 3.6 && film.t < 5.8 && film.atom(5, 0.3), { side: 'top', plain: true }); s.label('carbonate', () => root.visible && film.t > 0.3 && film.t < 6.4 && film.atom(6, -0.75), { side: 'bottom', plain: true });
  s.anchor('air', () => root.visible && [-2.1, 3.7, 0.3]); s.anchor('coral', () => root.visible && [-1.5, 0.95, 0.35]); s.anchor('hion', () => root.visible && film.t > 3.4 && film.atom(5)); s.anchor('carbonate', () => root.visible && [Q[0].x, Q[0].y, Q[0].z]); s.anchor('dots', () => root.visible && [HI[0].x, HI[0].y, HI[0].z + 0.05]); HI[0].x = 0.55; HI[0].y = 1.5; HI[0].z = 1.2; s.anchor('shell', () => root.visible && [1.25, 0.6, 0.62]); Q[0].x = 0.1; Q[0].y = 1.7; Q[0].z = 0.9;
  let clock = 1, now = seaWater(425), ppm = 425; const rate = () => clamp((now.over - 1) / (BASE.over - 1), 0, 1.2);
  return {
    root, again() { film.t = 0; },
    update(dt, t) {
      swimmers.forEach((f) => f.go(t)); ppm += (p.co2 - ppm) * Math.min(1, dt * 4); now = seaWater(ppm); film.run(dt); const na = Math.round(ppm / 20), nc = Math.round(now.co3 / 5), nh = Math.round((now.h / BASE.h) * 20);
      A.forEach((o, i) => { if (i >= na) { for (let k = 0; k < 3; k++) air.hide(i * 3 + k); return; } o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 0.6; if (Math.abs(o.x) > 3.15) o.vx = -Math.sign(o.x) * Math.abs(o.vx); if (o.y < 2.95) o.vy = Math.abs(o.vy); if (o.y > 4.4) o.vy = -Math.abs(o.vy); const u = Math.cos(o.a) * 0.13, v = Math.sin(o.a) * 0.13; air.at(i * 3, o.x, o.y, o.z, 0.1).at(i * 3 + 1, o.x + u, o.y + v, o.z, 0.092).at(i * 3 + 2, o.x - u, o.y - v, o.z, 0.092); air.tint(i * 3, cC).tint(i * 3 + 1, cO).tint(i * 3 + 2, cO); }); air.done();
      const ion = (m, i, x, y, z, a, k) => { m.at(i * 4, x, y, z, 0.075 * k); for (let j = 0; j < 3; j++) { const b = a + j * 2.094; m.at(i * 4 + 1 + j, x + Math.cos(b) * 0.115 * k, y + Math.sin(b) * 0.115 * k, z, 0.07 * k); } };
      Q.forEach((o, i) => { if (i >= nc) { for (let k = 0; k < 4; k++) co3.hide(i * 4 + k); return; } o.a += dt * o.w; ion(co3, i, o.x + Math.sin(t * o.w + i) * 0.12, o.y + Math.cos(t * o.w * 0.8 + i) * 0.1, o.z, o.a, 1); }); co3.done();
      HI.forEach((o, i) => { if (i < nh) hi.at(i, o.x + Math.sin(t * 0.9 + o.a) * 0.16, o.y + Math.cos(t * 0.8 + o.a) * 0.14, o.z, 1); else hi.hide(i); }); hi.done();
      const r = rate(); BR.forEach((b, i) => { b.u += dt * 0.32; if (b.u > 1) { b.u = 0; b.k = rand.int(0, tips.length - 1); b.go = rand() < r; } const q = tips[b.k], u = sm(b.u); if (!b.go) { for (let k = 0; k < 4; k++) brick.hide(i * 4 + k); return; } ion(brick, i, q[0] + b.dx * (1 - u), q[1] + 0.9 * (1 - u), q[2] + b.dz * (1 - u), b.u * 3, clamp((1 - b.u) * 6, 0, 1) * clamp(b.u * 6, 0, 1)); }); brick.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(now.pH, 2)}, still basic`); s.read('b', now.h / BASE.h < 1.02 ? 'As before the age of factories' : `About ${fmt(Math.round((now.h / BASE.h - 1) * 20) * 5, 0)} % more than before factories`); s.read('c', `${fmt((now.co3 / BASE.co3) * 100, 0)} % of the carbonate is left`); s.read('d', now.co3 / BASE.co3 > 0.95 ? 'Build easily' : now.co3 / BASE.co3 > 0.6 ? 'Building costs them more effort' : 'Many can hardly keep up');
    },
    chart(ctx, w, h, c) { const L = Array.from({ length: 37 }, (_, i) => 280 + i * 20), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 80, h: h - 38, xmin: 280, xmax: 1000, ymin: 7.6, ymax: 8.2, grid: 3, c, xlabel: 'carbon dioxide in the air, 280 to 1,000 ppm', series: [{ data: L.map((v) => [v, seaWater(v).pH]), color: c.accent, width: 2.5 }, { data: [[425, 7.6], [425, 8.2]], color: c.muted, dash: [3, 4], width: 1 }] }); for (const v of [8.2, 8, 7.8, 7.6]) label(ctx, fmt(v, 1), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'today', mx(425) + 5, my(7.63), { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(ppm), my(now.pH), 5, 0, 7); ctx.fill(); label(ctx, 'pH of the sea', mx(620), my(7.98), { color: c.accent }); },
  };
}
