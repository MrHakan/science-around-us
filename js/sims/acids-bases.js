// Hydrogen ions change hands. Red cabbage juice as a pH scale; a pan of red cabbage with its dye molecule;
// a stomach with an antacid tablet; and a piece of sea that takes up carbon dioxide.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { ATOM, vessel } from '../sim/props.js';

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
  readouts: { a: 'pH', b: 'Hydrogen ions', c: 'State', d: 'Also' },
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
    s.ground(-0.01);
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

// ---------- 1. the scale ----------

function scale(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(3), tubes = [];
  const Y = 1.5; root.add(s.box(8.6, 0.14, 1.3, 'darkwood', { r: 0.04, at: [0, Y - 0.08, -1.5] }), ...[-3.6, 3.6].map((x) => s.box(0.16, Y - 0.15, 1.1, 'darkwood', { r: 0.03, at: [x, (Y - 0.15) / 2, -1.5] })), s.box(8, 0.12, 0.7, 'wood', { r: 0.03, at: [0, Y + 0.42, -1.5] }), s.box(8, 0.1, 0.9, 'wood', { r: 0.03, at: [0, Y + 0.05, -1.5] }), ...[-3.9, 3.9].map((x) => s.box(0.12, 0.8, 0.8, 'wood', { r: 0.02, at: [x, Y + 0.42, -1.5] })));
  for (let i = 1; i <= 13; i++) { const t = vessel(s, { kind: 'tube', r: 0.2, h: 1.7, level: 0.75, liquid: JUICE[0][1] }); t.liquid.material.color.copy(s.juice(i)); t.liquid.material.opacity = 0.85; t.position.set((i - 7) * 0.58, Y + 0.12, -1.5); root.add(t); tubes.push(t); s.label(String(i), () => root.visible && [(i - 7) * 0.58, Y + 0.06, -0.85], { side: 'bottom', plain: true }); }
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
      tag.set(`pH ${fmt(p.pH, 1)}: like ${like[1]}`); s.read('a', `${fmt(p.pH, 1)}, ${p.pH < 6.75 ? 'acidic' : p.pH > 7.25 ? 'basic' : 'neutral'}`); s.read('b', `${say(a)} in the cube`); s.read('c', `Hydroxide ions: ${say(b)}`); s.read('d', `${fmt(10 ** (Math.ceil(p.pH) - p.pH), 1)} × 10${sup(-Math.ceil(p.pH))} moles per litre`);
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
  root.add(s.box(4.3, 0.18, 3.8, 'black', { r: 0.06, at: [X, 0.09, 0] }), s.ring(1.1, 0.06, 'hot', { at: [X, 0.2, 0], rot: [Math.PI / 2, 0, 0], glow: 0.5 }));
  root.add(s.lathe([[0, 0.24], [R * 0.86, 0.24], [R, 1.05], [R + 0.05, 1.05], [R * 0.9, 0.18], [0, 0.18]], 'steel', { rough: 0.35, metal: 0.15, at: [X, 0, 0] }), s.capsule(0.11, 1.5, 'darkwood', { rot: [0, 0.5, Math.PI / 2], at: [X - R - 0.65, 1, 0.45] }));
  const broth = s.disc(R * 0.95, 'violet', { at: [X, 0.62, 0], rough: 0.25 }); broth.material = broth.material.clone(); root.add(broth);
  const strips = s.many(new THREE.TorusGeometry(0.27, 0.036, 6, 16, 3.6), 190, 'white', { rough: 0.55 }), Q = Array.from({ length: 190 }, () => { const a = rand() * 6.283, r = Math.sqrt(rand()) * R * 0.82; return [X + Math.cos(a) * r, 0.62 + rand() * 0.26 * (1.2 - r / R), Math.sin(a) * r, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.57 + rand.gauss() * 0.45, rand.gauss() * 0.45, rand() * 6.283)), rand.range(0.6, 1.15), rand.range(-0.1, 0.12)]; }); root.add(strips.mesh); Q.forEach((q, i) => strips.turn(i, q[0], q[1], q[2], q[4], q[3])); strips.done();
  // What is poured in: a bottle of vinegar or a spoon of baking soda.
  const bottle = s.group(s.lathe([[0, 0], [0.24, 0], [0.25, 0.05], [0.25, 0.6], [0.09, 0.85], [0.09, 1.05]], 'glass', { opacity: 0.55 }), s.cyl(0.21, 0.5, 'yellow', { at: [0, 0.28, 0], opacity: 0.7 })), spoon = s.group(s.capsule(0.035, 1.2, 'steel', { rot: [0, 0, Math.PI / 2], at: [0.75, 0, 0] }), s.ball(0.2, 'steel', {}), s.ball(0.17, 'white', { at: [0, 0.07, 0] })); spoon.children[1].scale.y = 0.45; root.add(bottle, spoon);
  const drops = s.many('ball', 40, 'white', { r: 0.045 }), DR = Array.from({ length: 40 }, () => [rand.gauss() * 0.12, rand() * 1.2, rand.gauss() * 0.12]); root.add(drops.mesh);
  // The dye molecule: cyanidin, C15 H11 O6 with one positive charge. Coordinates in bond lengths.
  const H3 = 0.866, G = s.group(), K = 0.4, M = [2.15, 1.75, 0], at = [['C', 0, 1], ['C', -H3, 0.5], ['C', -H3, -0.5], ['C', 0, -1], ['C', H3, -0.5], ['C', H3, 0.5], ['O', 2 * H3, 1], ['C', 3 * H3, 0.5], ['C', 3 * H3, -0.5], ['C', 2 * H3, -1], ['C', 4 * H3, 1], ['C', 4 * H3, 2], ['C', 5 * H3, 2.5], ['C', 6 * H3, 2], ['C', 6 * H3, 1], ['C', 5 * H3, 0.5], ['O', -2 * H3, 1], ['O', 0, -2], ['O', 4 * H3, -1], ['O', 5 * H3, 3.5], ['O', 7 * H3, 2.5], ['H', 0, 1.75], ['H', -1.52, -0.87], ['H', 2 * H3, -1.75], ['H', 2.82, 2.37], ['H', 5.85, 0.63], ['H', 5 * H3, -0.25], ['H', -2.35, 0.62], ['H', 0.62, -2.35], ['H', 4.12, -0.7], ['H', 3.7, 3.85], ['H', 6.7, 2.15]].map(([e, x, y]) => [e, (x - 2.2) * K, (y - 0.7) * K]);
  const near = (a, b) => { const d = Math.hypot(a[1] - b[1], a[2] - b[2]) / K; return d < 1.05 && d > 0.5 && !(a[0] === 'H' && b[0] === 'H'); }; for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (near(at[i], at[j]) && j < 27) { const a = at[i], b = at[j], L = Math.hypot(a[1] - b[1], a[2] - b[2]); G.add(s.cyl(0.04, L, 'grey', { at: [(a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0], rot: [0, 0, Math.atan2(b[2] - a[2], b[1] - a[1]) - Math.PI / 2] })); }
  const balls = at.map(([e, x, y]) => { const b = s.ball(ATOM[e][1] * 0.42, ATOM[e][0], { at: [x, y, 0], rough: 0.5, seg: 20 }); G.add(b); return b; }); G.position.set(...M); root.add(G);
  const halo = s.extrude(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.2832, k = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return [k(Math.cos(a)) * 2.15 + 0.1, k(Math.sin(a)) * 1.62 + 0.12]; }), 0.06, 'violet', { opacity: 0.42, bevel: 0.03, cast: false }); halo.material = halo.material.clone(); halo.position.set(M[0], M[1], -0.3); root.add(halo);
  s.label('one dye molecule', () => root.visible && [M[0] - 0.4, 0.12, 0], { side: 'bottom', plain: true });
  const LOOSE = [31, 27, 30], free = s.many('ball', 40, 'orange', { r: 0.075, rough: 0.5 }), FR = Array.from({ length: 40 }, () => [rand.range(0.1, 4.2), rand.range(0.25, 3.7), rand.range(0.25, 0.9), rand() * 6]); root.add(free.mesh);
  const steam = s.many('ball', 14, 'foam', { r: 0.16, opacity: 0.3, cast: false }); root.add(steam.mesh);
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
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', fmt(v, 1)); s.read('b', v < 4.5 ? 'Plenty: the dye holds on to all of its own' : v < 7.4 ? 'Few: the dye has let one go' : 'Very few: the dye has let two go'); s.read('c', v < 4.5 ? 'Red cabbage' : v < 7.4 ? 'Violet cabbage' : 'Blue cabbage'); s.read('d', 'Stir in the other one and it changes back');
    },
    chart(ctx, w, h, c) { // light swallowed: one broad hump whose place moves with the pH
      const x0 = 24, W = w - 48, y1 = h - 34, y0 = 14; for (let i = 0; i < W; i += 2) { const nm = 400 + (i / W) * 300; ctx.fillStyle = `hsl(${nm < 440 ? 270 : nm < 490 ? 270 - (nm - 440) * 1.3 : nm < 580 ? 205 - (nm - 490) * 1.6 : nm < 645 ? 61 - (nm - 580) * 0.94 : 0} 75% 55%)`; ctx.fillRect(x0 + i, y1, 2.5, 9); }
      const top = v < 6.5 ? lerp(525, 552, clamp((v - 3) / 3.5, 0, 1)) : lerp(552, 606, clamp((v - 6.5) / 2, 0, 1)); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= W; i += 3) { const nm = 400 + (i / W) * 300, y = Math.exp(-(((nm - top) / 44) ** 2)); ctx[i ? 'lineTo' : 'moveTo'](x0 + i, y1 - 3 - y * (y1 - y0 - 16)); } ctx.stroke();
      const X0 = x0 + ((top - 400) / 300) * W; label(ctx, 'this light is swallowed', X0, y0 + 2, { color: c.ink, size: 12, align: 'center' }); label(ctx, 'blue light', x0, h - 8, { color: c.muted, size: 11 }); label(ctx, 'red light', x0 + W, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. the stomach ----------

function stomach(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(25), X = -0.9;
  // Outline of a stomach cut open from the front: gullet at the top, way out at the lower left.
  const O = [[0.1, 4.7], [0.1, 3.75], [0.35, 3.8], [0.85, 4.0], [1.45, 3.75], [1.7, 3.05], [1.55, 2.15], [1.1, 1.35], [0.35, 0.85], [-0.55, 0.75], [-1.3, 1], [-1.95, 1.05], [-1.95, 1.4], [-1.35, 1.45], [-0.75, 1.5], [-0.25, 1.85], [-0.12, 2.5], [-0.2, 3.1], [-0.32, 3.55], [-0.32, 4.7]].map(([x, y]) => [x + X, y]);
  const curve = new THREE.CatmullRomCurve3(O.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(110).map((v) => [v.x, v.y]);
  root.add(s.extrude(curve, 0.12, 'pink', { at: [0, 0, -0.42], cast: false }), s.tube(curve.map(([x, y]) => [x, y, 0]), 0.17, 'muscle', { seg: 200 }), s.tube(curve.map(([x, y]) => [x, y, -0.24]), 0.17, 'muscle', { seg: 200 }));
  const LEVEL = 2.45, wet = curve.map(([x, y]) => [x, Math.min(y, LEVEL)]).filter(([x, y], i, a) => !(y === LEVEL && i && a[i - 1][1] === LEVEL && a[i + 1]?.[1] === LEVEL)); const juice = s.extrude(wet, 0.42, 'yellow', { opacity: 0.32, cast: false, at: [0, 0, -0.12] }); juice.renderOrder = 3; root.add(juice);
  const inside = (x, y, pad = 0) => { if (y > LEVEL - 0.05) return false; let c = false, d = 9; for (let i = 0, j = wet.length - 1; i < wet.length; j = i++) { const [a, b] = wet[i], [e, f] = wet[j]; if (b > y !== f > y && x < ((e - a) * (y - b)) / (f - b) + a) c = !c; d = Math.min(d, (a - x) ** 2 + (b - y) ** 2); } return c && d > pad * pad; };
  const ring = [-1, 1].map((k) => { const b = s.ball(0.21, 'red', { at: [X - 0.1 + k * 0.33, 3.62, 0.02] }); root.add(b); return b; });
  const N = 170, ions = s.many('ball', N, 'orange', { r: 0.06, seg: 2 }), P = []; root.add(ions.mesh); while (P.length < N) { const x = rand.range(-3, 1), y = rand.range(0.8, LEVEL); if (inside(x, y, 0.27)) P.push({ x, y, z: rand.range(-0.2, 0.16), a: rand() * 6.283, up: 0 }); }
  const pill = s.cyl(0.24, 0.13, 'white', { rough: 0.6 }); root.add(pill); const bub = s.many('ball', 40, 'foam', { r: 0.075, opacity: 0.75, cast: false }), B = Array.from({ length: 40 }, () => ({ on: 0 })); root.add(bub.mesh);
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
      open += ((p.valve ? 0 : 1) - open) * Math.min(1, dt * 3); ring.forEach((b, i) => { b.position.x = X - 0.1 + (i ? 1 : -1) * (0.17 + 0.16 * open); }); film.run(dt);
      const h = dt / 30; time += dt * 2; if (fall >= 0) { const was = fall; fall += dt; if (was < 1.6 && fall >= 1.6) base += 10; } // half a gram of chalk binds ten millimoles
      const eat = Math.min(base, acid * Math.min(1, dt * 2.5)); base -= eat; acid -= eat; acid += (FULL - acid) * h * 0.7; const low = base > 0.05 ? Math.max(acid, 0.0008) : acid; acid = low;
      if (!hist.length || time - hist[hist.length - 1][0] > 1) { hist.push([time, pH()]); while (time - hist[0][0] > 120) hist.shift(); }
      const y = fall < 0.15 ? 5.2 : Math.max(1.12, 5.2 - (fall - 0.15) ** 2 * (fall < 1.3 ? 2.2 : 2.5)); pill.visible = fall >= 0 && (fall < 1.7 || base > 0.3); pill.position.set(X - 0.1 + clamp(3.4 - y, 0, 1) * 0.35, y, 0.12); pill.rotation.set(0.5 + fall, 0, 0.4); pill.scale.setScalar(fall < 1.7 ? 1 : clamp(Math.cbrt(base / 10), 0.2, 1));
      const n = Math.round(N * clamp(10 ** (1.5 - pH()), 0, 1)) || 1; P.forEach((o, i) => {
        if (i >= n) { ions.hide(i); return; } o.a += rand.gauss() * dt * 5; const nx = o.x + Math.cos(o.a) * dt * 0.35, ny = o.y + Math.sin(o.a) * dt * 0.35; if (inside(nx, ny, 0.24)) { o.x = nx; o.y = ny; } else o.a += 2.2;
        if (i < 26 && open > 0.3) { const u = (t * 0.22 + i / 26) % 1, a = Math.sin(u * Math.PI), q = clamp(a * 1.5, 0, 1); ions.at(i, lerp(o.x, X - 0.1 + Math.sin(i * 7) * 0.13, sm(q)), lerp(o.y, 2.6 + a * 1.9, sm(q)), 0.06, 1); } else ions.at(i, o.x, o.y, o.z, 1);
      }); ions.done();
      if (base > 0.2 && acid > 0.05 && fall > 1.6 && rand() < dt * (acid > 0.6 ? 26 : 11)) { const b = B.find((q) => !q.on); if (b) Object.assign(b, { on: 1, x: pill.position.x + rand.gauss() * 0.12, y: 1.2, f: rand() * 6 }); } B.forEach((b, i) => { if (!b.on) { bub.hide(i); return; } b.y += dt * 0.75; b.x += Math.sin(t * 4 + b.f) * dt * 0.12; if (b.y > LEVEL) { b.on = 0; bub.hide(i); return; } bub.at(i, b.x, b.y, 0.16, 0.6 + (b.y - 1.2) * 0.5); }); bub.done();
      if ((clock += dt) < 0.15) return; clock = 0; const a = pH(); s.read('a', fmt(a, 1)); s.read('b', a < 1.6 ? 'Full strength' : `${fmt(10 ** (a - 1.5), 0)} times fewer than before`); s.read('c', p.valve ? 'The valve keeps the acid down' : a < 3 ? 'Acid burns the gullet' : 'What comes up hardly burns'); s.read('d', base > 0.05 ? 'The tablet is still working' : a < 1.6 ? 'Try a tablet' : 'The stomach is making new acid');
    },
    chart(ctx, w, h, c) { const t0 = Math.max(0, time - 120), { mx, my } = plot(ctx, { x: 74, y: 12, w: w - 130, h: h - 38, xmin: t0, xmax: t0 + 120, ymin: 1, ymax: 7, grid: 3, c, xlabel: 'two hours', series: [{ data: hist, color: c.accent, width: 2.5 }] }); for (const [v, t] of [[7, 'neutral'], [1, 'very acidic']]) label(ctx, t, 68, my(v) + (v > 5 ? 9 : 2), { color: c.muted, size: 11, align: 'right' }); const q = hist[hist.length - 1]; if (q) label(ctx, `pH ${fmt(q[1], 1)}`, mx(q[0]) + 6, my(q[1]) + 4, { color: c.accent }); },
  };
}

// ---------- 4. the sea ----------

function sea(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(71), W = 6.6, D = 2.7, H = 2.35, BASE = seaWater(280);
  root.add(s.box(W, 0.34, D, 'sand', { r: 0.05, at: [0, 0.17, 0] })); const water = s.box(W, H, D, 'water', { opacity: 0.24, at: [0, 0.34 + H / 2, 0], cast: false }); water.renderOrder = 4; root.add(water); const top = s.disc(1, 'water', { opacity: 0.35 }); top.geometry = new s.THREE.PlaneGeometry(W, D); top.position.y = 0.345 + H; top.renderOrder = 5; root.add(top);
  // Coral: branching tubes; mussels: two halves each.
  const tips = []; const grow = (x, y, z, a, b, r, n) => { const L = 0.3 + n * 0.09, q = [x + Math.sin(a) * L * 0.8, y + L, z + Math.sin(b) * L * 0.6]; root.add(s.tube([[x, y, z], [(x + q[0]) / 2 + 0.03, (y + q[1]) / 2, (z + q[2]) / 2], q], r, 'pink', { rough: 0.8 }), s.ball(r * 1.05, 'pink', { at: q })); if (n) { grow(...q, a + rand.range(0.3, 0.8), b + rand.range(-0.6, 0.6), r * 0.8, n - 1); grow(...q, a - rand.range(0.3, 0.8), b + rand.range(-0.6, 0.6), r * 0.8, n - 1); } else tips.push(q); };
  for (const [x, z] of [[-1.5, 0.1], [-0.85, 0.35], [-2.1, 0.45]]) grow(x, 0.3, z, rand.range(-0.2, 0.2), 0, 0.11, 3);
  for (const [x, z, r] of [[0.7, 0.8, 0.4], [1.25, 0.5, -0.5], [1.7, 0.95, 1]]) { const g = s.group(); for (const k of [-1, 1]) { const b = s.ball(0.26, 'night', { rough: 0.35 }); b.scale.set(1, 0.5, 0.3); b.position.set(0, 0.12, k * 0.05); b.rotation.x = k * 0.25; g.add(b); } g.position.set(x, 0.34, z); g.rotation.y = r; root.add(g); }
  const air = s.many('ball', 50 * 3, 'grey', { r: 1, seg: 2, rough: 0.5 }), A = Array.from({ length: 50 }, () => ({ x: rand.range(-3.1, 3.1), y: rand.range(3.05, 4.3), z: rand.range(-1.1, 1.1), vx: rand.gauss() * 0.3, vy: rand.gauss() * 0.3, a: rand() * 6 })), cC = s.tone(ATOM.C[0]), cO = s.tone(ATOM.O[0]); root.add(air.mesh);
  const co3 = s.many('ball', 46 * 4, 'grey', { r: 1, seg: 2, rough: 0.5 }), Q = Array.from({ length: 46 }, () => ({ x: rand.range(-3, 3), y: rand.range(0.8, 2.5), z: rand.range(-1.1, 1.15), a: rand() * 6, w: rand.range(0.2, 0.6) })); root.add(co3.mesh); for (let i = 0; i < 46; i++) { co3.tint(i * 4, cC); for (let k = 1; k < 4; k++) co3.tint(i * 4 + k, cO); }
  const hi = s.many('ball', 70, 'orange', { r: 0.07, rough: 0.5 }), HI = Array.from({ length: 70 }, () => ({ x: rand.range(-3, 3), y: rand.range(0.7, 2.55), z: rand.range(-1.1, 1.2), a: rand() * 6 })); root.add(hi.mesh);
  const brick = s.many('ball', 12 * 4, 'grey', { r: 1, seg: 2 }), BR = Array.from({ length: 12 }, (_, i) => ({ u: i / 12, k: rand.int(0, tips.length - 1), dx: rand.range(-0.5, 0.5), dz: rand.range(0.2, 0.8) })); root.add(brick.mesh); for (let i = 0; i < 12; i++) { brick.tint(i * 4, cC); for (let k = 1; k < 4; k++) brick.tint(i * 4 + k, cO); }
  // CO2 + H2O → HCO3⁻ + H⁺, and the H⁺ joins a carbonate: H⁺ + CO3²⁻ → HCO3⁻. b = how far the CO2 has bent open.
  const seaFrame = (c, b, o, h1, h2) => { const a = ((90 + 30 * b) * Math.PI) / 180, q = [0.55, -0.95]; return [c, [c[0] + Math.cos(a) * 0.56, c[1] + Math.sin(a) * 0.56], [c[0] + Math.cos(a) * 0.56, c[1] - Math.sin(a) * 0.56], o, h2, h1, q, [q[0] + 0.28, q[1] + 0.48], [q[0] - 0.56, q[1]], [q[0] + 0.28, q[1] - 0.48]]; };
  const film = atomFilm(s, root, [2.15, 1.85, 1.75], 0.4, ['C', 'O', 'O', 'O', 'H', 'H', 'C', 'O', 'O', 'O'], [[0, seaFrame([-1, 1.35], 0, [0.75, 0.95], [1.02, 0.6], [1.2, 1.25])], [1.8, seaFrame([-0.75, 0.75], 0.6, [0.25, 0.85], [0.6, 0.55], [0.55, 1.2])], [3, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [0.3, 0.42], [0.22, 1.1])], [4.4, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.35, 0.35], [0.22, 1.1])], [5.6, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.3, 0.1], [0.22, 1.1])], [6.8, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.02, -0.62], [0.22, 1.1])], [8, seaFrame([-0.6, 0.7], 1, [-0.05, 0.75], [1.02, -0.62], [0.22, 1.1])]], (i, t) => i === 5 && t > 3.3 && t < 6.7);
  const disc = s.cyl(0.98, 0.04, 'foam', { at: [2.15, 1.85, 1.45], rot: [Math.PI / 2, 0, 0], cast: false }); root.add(disc, s.ring(0.98, 0.03, 'muted', { at: [2.15, 1.85, 1.48] }));
  s.label('hydrogen ion', () => root.visible && film.t > 3.6 && film.t < 5.8 && film.atom(5, 0.3), { side: 'top', plain: true }); s.label('carbonate', () => root.visible && film.t > 0.3 && film.t < 6.4 && film.atom(6, -0.75), { side: 'bottom', plain: true });
  s.anchor('air', () => root.visible && [-2.1, 3.7, 0.3]); s.anchor('coral', () => root.visible && [-1.5, 0.95, 0.35]); s.anchor('hion', () => root.visible && film.t > 3.4 && film.atom(5)); s.anchor('carbonate', () => root.visible && [Q[0].x, Q[0].y, Q[0].z]); s.anchor('dots', () => root.visible && [HI[0].x, HI[0].y, HI[0].z + 0.05]); HI[0].x = 0.55; HI[0].y = 1.5; HI[0].z = 1.2; s.anchor('shell', () => root.visible && [1.25, 0.55, 0.65]); Q[0].x = 0.1; Q[0].y = 1.7; Q[0].z = 0.9;
  let clock = 1, now = seaWater(425), ppm = 425; const rate = () => clamp((now.over - 1) / (BASE.over - 1), 0, 1.2);
  return {
    root, again() { film.t = 0; },
    update(dt, t) {
      ppm += (p.co2 - ppm) * Math.min(1, dt * 4); now = seaWater(ppm); film.run(dt); const na = Math.round(ppm / 20), nc = Math.round(now.co3 / 5), nh = Math.round((now.h / BASE.h) * 20);
      A.forEach((o, i) => { if (i >= na) { for (let k = 0; k < 3; k++) air.hide(i * 3 + k); return; } o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 0.6; if (Math.abs(o.x) > 3.15) o.vx = -Math.sign(o.x) * Math.abs(o.vx); if (o.y < 2.95) o.vy = Math.abs(o.vy); if (o.y > 4.4) o.vy = -Math.abs(o.vy); const u = Math.cos(o.a) * 0.13, v = Math.sin(o.a) * 0.13; air.at(i * 3, o.x, o.y, o.z, 0.1).at(i * 3 + 1, o.x + u, o.y + v, o.z, 0.092).at(i * 3 + 2, o.x - u, o.y - v, o.z, 0.092); air.tint(i * 3, cC).tint(i * 3 + 1, cO).tint(i * 3 + 2, cO); }); air.done();
      const ion = (m, i, x, y, z, a, k) => { m.at(i * 4, x, y, z, 0.075 * k); for (let j = 0; j < 3; j++) { const b = a + j * 2.094; m.at(i * 4 + 1 + j, x + Math.cos(b) * 0.115 * k, y + Math.sin(b) * 0.115 * k, z, 0.07 * k); } };
      Q.forEach((o, i) => { if (i >= nc) { for (let k = 0; k < 4; k++) co3.hide(i * 4 + k); return; } o.a += dt * o.w; ion(co3, i, o.x + Math.sin(t * o.w + i) * 0.12, o.y + Math.cos(t * o.w * 0.8 + i) * 0.1, o.z, o.a, 1); }); co3.done();
      HI.forEach((o, i) => { if (i < nh) hi.at(i, o.x + Math.sin(t * 0.9 + o.a) * 0.16, o.y + Math.cos(t * 0.8 + o.a) * 0.14, o.z, 1); else hi.hide(i); }); hi.done();
      const r = rate(); BR.forEach((b, i) => { b.u += dt * 0.32; if (b.u > 1) { b.u = 0; b.k = rand.int(0, tips.length - 1); b.go = rand() < r; } const q = tips[b.k], u = sm(b.u); if (!b.go) { for (let k = 0; k < 4; k++) brick.hide(i * 4 + k); return; } ion(brick, i, q[0] + b.dx * (1 - u), q[1] + 0.9 * (1 - u), q[2] + b.dz * (1 - u), b.u * 3, clamp((1 - b.u) * 6, 0, 1) * clamp(b.u * 6, 0, 1)); }); brick.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(now.pH, 2)}, still basic`); s.read('b', now.h / BASE.h < 1.02 ? 'As before the age of factories' : `${fmt((now.h / BASE.h - 1) * 100, 0)} % more than before factories`); s.read('c', `Carbonate for shells: ${fmt((now.co3 / BASE.co3) * 100, 0)} % of what it was`); s.read('d', now.over > 3 ? 'Corals build easily' : now.over > 2.2 ? 'Building a skeleton costs more effort' : 'Many corals can hardly keep up');
    },
    chart(ctx, w, h, c) { const L = Array.from({ length: 37 }, (_, i) => 280 + i * 20), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 80, h: h - 38, xmin: 280, xmax: 1000, ymin: 7.6, ymax: 8.2, grid: 3, c, xlabel: 'carbon dioxide in the air, 280 to 1,000 ppm', series: [{ data: L.map((v) => [v, seaWater(v).pH]), color: c.accent, width: 2.5 }, { data: [[425, 7.6], [425, 8.2]], color: c.muted, dash: [3, 4], width: 1 }] }); for (const v of [8.2, 8, 7.8, 7.6]) label(ctx, fmt(v, 1), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'today', mx(425) + 5, my(7.63), { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(ppm), my(now.pH), 5, 0, 7); ctx.fill(); label(ctx, 'pH of the sea', mx(620), my(7.98), { color: c.accent }); },
  };
}
