// Photosynthesis in four scenes: a block cut out of a leaf, the membrane where light splits water, the Calvin cycle
// in which every single carbon atom keeps its place, and a barrel that shows what holds a plant back.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { gasBottle, leaf, thermometer } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- how fast a leaf can work (Farquhar, von Caemmerer & Berry) ----------

// Temperature response: what is 1 at 25 °C, speeds up with warmth and, where Hd is given, falls apart in heat (Bernacchi 2001, Medlyn 2002).
const warm = (T, Ea, dS = 0) => { const K = T + 273.15, R = 8.314, f = Math.exp((Ea * (K - 298.15)) / (298.15 * R * K)); return dS ? (f * (1 + Math.exp((298.15 * dS - 200000) / (298.15 * R)))) / (1 + Math.exp((K * dS - 200000) / (K * R))) : f; };
/** Sugar-making of a leaf in µmol CO₂ per m² and second. light: µmol photons per m² and second · co2: ppm in the air · T: °C. */
export function rate(light, co2, T) {
  const Ci = 0.7 * co2, dead = 42.75 * warm(T, 37830), Kc = 404.9 * warm(T, 79430), Ko = 278.4 * warm(T, 36380), V = 100 * warm(T, 65330, 640), Jm = 180 * warm(T, 43900, 640);
  const a = 0.3 * light, J = (a + Jm - Math.sqrt((a + Jm) ** 2 - 4 * 0.85 * a * Jm)) / 1.7;
  const rubisco = (V * (Ci - dead)) / (Ci + Kc * (1 + 210 / Ko)), charged = (J * (Ci - dead)) / (4 * Ci + 8 * dead);
  return Math.min(rubisco, charged) - 1.5 * warm(T, 46390);
}
const SUN = 20, LOTS = 1500, TEMPS = Array.from({ length: 31 }, (_, i) => 10 + i), bestT = (f) => Math.max(...TEMPS.map(f)); // SUN: µmol photons for 1 % of full sunlight

export default {
  id: 'photosynthesis',
  label: 'A block cut out of a green leaf, with its cells, the pores at the underside and gas molecules going in and out',
  shadow: 7,
  views: {
    home: { from: [1.1, 3.1, 9.9], at: [0.05, 2.3, 0] },
    pore: { from: [-1.1, 1.5, 4.9], at: [-1.45, 1.75, 0.3] },
    cell: { from: [0.1, 3.7, 4.2], at: [-0.2, 3.35, 0.6] },
    light: { from: [0.5, 3.0, 10.8], at: [0.1, 2.0, 0] },
    water: { from: [-2.7, 2.2, 5.2], at: [-2.75, 1.85, 0.2] },
    motor: { from: [3.4, 2.9, 5.8], at: [2.9, 2.25, 0] },
    calvin: { from: [0.5, 3.2, 10.6], at: [0.35, 2.55, 0] },
    catcher: { from: [-0.7, 4.3, 5], at: [-0.35, 3.95, 0] },
    limits: { from: [0.4, 3.9, 11.4], at: [-0.35, 2.3, 0] },
    barrel: { from: [3.3, 4.8, 6.6], at: [2.75, 1.65, 0.5] },
  },
  params: {
    mode: { label: 'Show', value: 'leaf', options: [{ value: 'leaf', label: 'Into the leaf', view: 'home' }, { value: 'light', label: 'Light at work' }, { value: 'calvin', label: 'Building sugar' }, { value: 'limits', label: 'What holds it back' }] },
    pores: { label: 'Pores open', value: true, when: (p) => p.mode === 'leaf' },
    bright: { label: 'Light', min: 0, max: 100, step: 1, value: 60, unit: '%', when: (p) => p.mode === 'light' },
    weed: { label: 'Weedkiller in the leaf', value: false, when: (p) => p.mode === 'light' },
    lamp: { label: 'Light is on', value: true, when: (p) => p.mode === 'calvin' },
    air: { label: 'Carbon dioxide in the air', value: true, when: (p) => p.mode === 'calvin' },
    sun: { label: 'Light', min: 0, max: 100, step: 1, value: 50, unit: '% of full Sun', when: (p) => p.mode === 'limits' },
    co2: { label: 'Carbon dioxide', min: 50, max: 1500, step: 10, value: 420, unit: 'ppm', when: (p) => p.mode === 'limits' },
    temp: { label: 'Leaf temperature', min: 2, max: 46, step: 1, value: 22, unit: '°C', when: (p) => p.mode === 'limits' },
    axis: { label: 'Graph against', value: 'sun', options: [{ value: 'sun', label: 'Light' }, { value: 'co2', label: 'CO₂' }, { value: 'temp', label: 'Temperature' }], when: (p) => p.mode === 'limits' },
  },
  actions: { sill: 'Window sill', noon: 'Summer noon', grower: 'Grower’s greenhouse', heat: 'Heatwave', again: 'Count from zero' },
  readouts: { a: 'Now', b: 'Counted', c: 'Made', d: 'In short' },
  notes: {
    poreAt: { title: 'A pore', text: 'Two bent cells with a gap between them. A leaf has 100 to 300 of these on every square millimetre of its underside.' },
    splitter: { title: 'Where water is split', text: 'Four manganese atoms and one of calcium hold two water molecules and take them apart. Nearly all the oxygen you breathe comes from here.' },
    rubisco: { title: 'Rubisco', text: 'The enzyme that catches carbon dioxide. It manages only a few molecules per second, so leaves need huge amounts of it.' },
    level: { title: 'The barrel', text: 'Each coloured board shows how far one thing alone would let the plant go. The water is what it really makes.' },
  },
  anchors: ['co2in', 'chloro', 'vein', 'electron', 'protons', 'turbine', 'loaded', 'fresh', 'exit', 'bill', 'low', 'cubes', 'plant'],
  chart: { height: 145, label: 'Gas in and out, energy of an electron on its way, amounts in the cycle, or sugar-making against light, carbon dioxide or temperature' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { leaf: block(s), light: membrane(s), calvin: cycle(s), limits: barrel(s) };
    const place = (sun, co2, temp) => () => { s.set('mode', 'limits'); s.set('sun', sun); s.set('co2', co2); s.set('temp', temp); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { sill: place(4, 420, 20), noon: place(90, 420, 26), grower: place(60, 1000, 27), heat: place(95, 420, 44), again() { scenes[p.mode].again?.(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const show = (root, m) => { root.add(m.mesh || m); return m; };

// ---------- 1. a block out of a leaf ----------

function block(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(8), ZF = 0.98, X = 3.3, Q = new T.Quaternion(), e = new T.Euler(), low = s.low, col = new T.Color();
  // Museum stand.
  root.add(s.box(5.4, 0.14, 2.2, 'wood', { at: [0, 0.07, 0] })); for (const x of [-2.75, 2.35]) root.add(s.cyl(0.035, 1.1, 'steel', { at: [x, 0.65, -0.35] }));
  // Skin on both sides, under a coat of wax; the lower one leaves room for the pores.
  const PORES = [-1.45, 0.75], tile = s.box(0.5, 0.26, 0.46, 'white', { r: 0.07 }).geometry, skins = show(root, s.many(tile, 170, 'leaf', { rough: 0.35 })), pale = s.tone('grass').lerp(s.tone('white'), 0.6); let n = 0;
  for (const top of [1, 0]) for (let i = 0; i < 14; i++) for (let k = 0; k < 5; k++) { const x = -X + 0.25 + i * 0.508 + (k % 2 ? 0.12 : 0), z = -ZF + 0.24 + k * 0.455 - 0.12; if (x > X || (!top && PORES.some((q) => Math.abs(x - q) < 0.52) && k > 0)) continue; skins.at(n, x, top ? 4.14 : 1.36, z).tint(n++, col.copy(pale).offsetHSL(0, 0, rand.range(-0.03, 0.03))); } skins.show(n).done();
  root.add(s.box(X * 2 + 0.05, 0.035, ZF * 2 + 0.02, 'sand', { at: [0.02, 4.29, -0.06], rough: 0.12 }));
  // Tall cells below the upper skin. The front row is cut open, so that its green grains show.
  const pod = new T.CapsuleGeometry(0.205, 0.72, 5, low ? 10 : 20), tall = show(root, s.many(pod, 60, 'leaf', { rough: 0.45 })); n = 0; const mid = s.tone('leaf').lerp(s.tone('grass'), 0.55);
  for (let i = 0; i < 15; i++) for (let k = 0; k < 3; k++) tall.at(n, -X + 0.24 + i * 0.44 + (k % 2 ? 0.1 : 0), 3.42, -0.72 + k * 0.44).tint(n++, col.copy(mid).offsetHSL(rand.range(-0.02, 0.02), 0, rand.range(-0.05, 0.03))); tall.show(n).done();
  const half = new T.LatheGeometry(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI, y = -Math.cos(a) * 0.205; return new T.Vector2(Math.sin(a) * 0.205 + 1e-4, y + (i < 8 ? -0.36 : i > 8 ? 0.36 : 0)); }), low ? 8 : 16, Math.PI / 2, Math.PI), cutaway = show(root, s.many(half, 15, 'leaf', { side: 'double', rough: 0.5 })), cutRim = s.tone('grass').lerp(s.tone('white'), 0.55); const CELL = []; for (let i = 0; i < 15; i++) { const x = -X + 0.24 + i * 0.44; CELL.push(x); cutaway.at(i, x, 3.42, 0.74).tint(i, cutRim); } cutaway.done();
  // Chloroplasts: lens-shaped, along the walls of the cut cells and on the loose cells below.
  const lens = new T.SphereGeometry(1, low ? 8 : 14, low ? 6 : 9).scale(0.075, 0.034, 0.06), grains = show(root, s.many(lens, 420, 'green', { rough: 0.4 })), dark = s.tone('green').lerp(s.tone('leaf'), 0.4), G = []; n = 0;
  CELL.forEach((x, c) => { for (let i = 0; i < 13; i++) { const side = i % 2 ? 1 : -1, y = 2.96 + (i / 12) * 0.92, off = i === 12 || i === 0 ? 0.05 : 0.135; e.set(0, 0, side * 1.35 + rand.range(-0.2, 0.2)); G.push([x + side * off, y, 0.79 + rand() * 0.05, c]); grains.turn(n, x + side * off, y, 0.79 + (i % 3) * 0.02, 1, Q.setFromEuler(e)).tint(n++, col.copy(dark).offsetHSL(0, 0, rand.range(-0.03, 0.05))); } });
  const nuclei = show(root, s.many('ball', 15, 'violet', { r: 0.075, rough: 0.5 })); CELL.forEach((x, i) => nuclei.at(i, x + (i % 2 ? 0.05 : -0.04), 3.18 + (i % 3) * 0.16, 0.8)); nuclei.done();
  // Loose cells with air between them.
  const lump = s.sculpt([{ ball: [0, 0, 0], r: [0.25, 0.22, 0.24] }, { limb: [[0, 0, 0], [0.34, 0.12, 0.05]], r: [0.15, 0.11] }, { limb: [[0, 0, 0], [-0.24, 0.26, -0.05]], r: [0.14, 0.11] }, { limb: [[0, 0, 0], [-0.2, -0.26, 0.08]], r: [0.13, 0.1] }], 'white', { cell: low ? 0.08 : 0.045, melt: 0.1 }).geometry, loose = show(root, s.many(lump, 60, 'leaf', { rough: 0.45 })), L = []; n = 0;
  for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const x = -X + 0.35 + i * 0.78 + (j ? 0.36 : 0) + (k % 2) * 0.15, y = 1.86 + j * 0.56 + rand.range(-0.06, 0.06), z = -0.72 + k * 0.48; if (x > X - 0.2 || Math.hypot(x - 2.35, y - 2.1) < 0.86 || PORES.some((q) => Math.hypot(x - q, (y - 1.5) * 0.9) < 0.5)) continue; e.set(rand.range(-0.4, 0.4), rand() * TAU, rand.range(-0.5, 0.5)); loose.turn(n, x, y, z, rand.range(0.9, 1.08), Q.setFromEuler(e)).tint(n++, col.copy(mid).lerp(s.tone('white'), 0.1).offsetHSL(rand.range(-0.02, 0.02), 0, rand.range(-0.04, 0.04))); if (k === 3) L.push([x, y, z]); } loose.show(n).done();
  n = 15 * 13; for (const [x, y, z] of L) for (let i = 0; i < 9 && n < 420; i++) { const a = (i / 9) * TAU, u = 0.35 + 0.45 * (i % 2); const nx = Math.cos(a) * u, ny = Math.sin(a) * u, nz = Math.sqrt(1 - u * u); Q.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(nx, ny, nz)); grains.turn(n, x + nx * 0.24, y + ny * 0.22, z + nz * 0.235, 1, Q).tint(n++, dark); } grains.show(n).done();
  // The vein: water pipes (blue inside) above, sugar pipes (yellow) below, in a sheath of cells.
  const V = [2.35, 2.12]; root.add(s.cyl(0.66, 1.92, s.tone('leaf').lerp(s.tone('white'), 0.45), { at: [V[0], V[1], -0.02], rot: [Math.PI / 2, 0, 0] })); for (const [x, y, r, pipe] of [[-0.18, 0.26, 0.17, 1], [0.2, 0.3, 0.15, 1], [0.02, 0.02, 0.13, 1], [-0.36, 0.0, 0.1, 1], [0.38, 0.02, 0.1, 1], [-0.24, -0.3, 0.1, 0], [0.0, -0.32, 0.11, 0], [0.24, -0.28, 0.1, 0]]) root.add(s.cyl(r, 0.1, pipe ? 'water' : 'yellow', { at: [V[0] + x, V[1] + y, 0.92], rot: [Math.PI / 2, 0, 0], rough: 0.25 }), s.ring(r, 0.03, pipe ? 'bark' : 'fat', { at: [V[0] + x, V[1] + y, 0.97], tex: false }));
  const sheath = show(root, s.many('ball', 18, 'leaf', { r: 0.13 })); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; sheath.at(i, V[0] + Math.cos(a) * 0.66, V[1] + Math.sin(a) * 0.66, 0.86).tint(i, col.copy(mid)); } sheath.done();
  // Pores: pairs of guard cells that bend apart when they are full of water.
  const guard = s.loft([{ at: [0, 0, -0.42], r: [0.09, 0.1] }, { at: [0.1, 0, -0.2], r: [0.15, 0.155] }, { at: [0.14, 0, 0], r: [0.14, 0.16] }, { at: [0.1, 0, 0.2], r: [0.15, 0.155] }, { at: [0, 0, 0.42], r: [0.09, 0.1] }], 'green', { seg: 18, steps: 6, rough: 0.35 }), pairs = PORES.map((x) => [1, -1].map((k) => { const g = guard.clone(); g.scale.set(k * 1.15, 1, 1.2); g.position.set(x, 1.36, 0.42); if (k < 0) { g.material = s.mat('green', { side: 'double', rough: 0.35 }); } root.add(g); return g; }));
  // Gas on its way: carbon dioxide in, oxygen and water vapour out. Every path wobbles as if knocked about.
  const N = low ? 34 : 60, gas = show(root, s.many('ball', N * 3, 'white', { r: 0.045, cast: false })), blackC = s.tone('black'), redO = s.tone('red'), blueW = s.tone('water'), white = s.tone('white'), M = Array.from({ length: N }, (_, i) => ({ kind: i % 5 < 2 ? 'co2' : i % 5 < 4 ? 'h2o' : 'o2', u: i / N, v: rand.range(0.07, 0.11), w: rand() * TAU, pore: i % 2, goal: rand.pick(L.concat(G.filter((_, k) => k % 9 === 0))) }));
  M.forEach((m, i) => { const c = m.kind === 'co2' ? [blackC, redO, redO] : m.kind === 'o2' ? [redO, redO, redO] : [redO, white, white]; c.forEach((q, k) => gas.tint(i * 3 + k, m.kind === 'h2o' && k === 0 ? blueW : q)); });
  const route = (m, u, out) => { const px = PORES[m.pore], [gx, gy, gz] = m.goal, a = [px + Math.sin(m.w) * 1.4, 0.3 + 0.35 * Math.cos(m.w * 3), 0.9 + 0.5 * Math.cos(m.w)], b = [px, 1.36, 0.46], c = [px + (gx - px) * 0.45, 1.75, 1.08], d = [gx, gy, gz + 0.2]; const q = u * 3, k = Math.min(2, Math.floor(q)), f = q - k, P = [a, b, c, d][k], R = [a, b, c, d][k + 1]; for (let j = 0; j < 3; j++) out[j] = lerp(P[j], R[j], f); const o = 0.05 * Math.sin(Math.PI * Math.abs(((u * 3) % 1) - 0.0)); out[0] += o * Math.sin(m.w + u * 40); out[1] += o * Math.cos(m.w * 2 + u * 34); return out; };
  let open = 1, got = 0, lost = 0, clock = 1; const at = [0, 0, 0];
  s.label('green grains: chloroplasts', () => root.visible && [CELL[7], 4.42, 0.8], { side: 'top', plain: true }); s.label('vein', () => root.visible && [V[0], V[1] + 0.05, 1.05], { side: 'center', plain: true });
  s.anchor('poreAt', () => root.visible && [PORES[1], 1.28, 0.75]); s.anchor('co2in', () => root.visible && [PORES[0], 1.42, 0.8]); s.anchor('chloro', () => root.visible && G[13 * 7 + 7]); s.anchor('vein', () => root.visible && [V[0] - 0.18, V[1] + 0.26, 1.0]);
  return {
    root, again() { got = lost = 0; },
    update(dt, t) {
      open += ((p.pores ? 1 : 0) - open) * Math.min(1, dt * 2.5); pairs.forEach(([a, b], i) => { a.position.x = PORES[i] + 0.03 + 0.075 * open; b.position.x = PORES[i] - 0.03 - 0.075 * open; for (const g of [a, b]) g.scale.x = Math.sign(g.scale.x) * lerp(0.75, 1.15, open); });
      M.forEach((m, i) => {
        const before = m.u; m.u += dt * m.v; const inward = m.kind === 'co2', gate = inward ? 0.3 : 0.6; if (open < 0.4 && before < gate && m.u >= gate) m.u = gate - 0.02 * (1 + (i % 5)); // shut: queue up at the pore
        if (m.u >= 1) { m.u = 0; m.w = rand() * TAU; m.pore = rand() < 0.5 ? 0 : 1; if (inward) got++; else if (m.kind === 'h2o') lost++; }
        route(m, inward ? m.u : 1 - m.u, at); const k = Math.min(1, m.u * 12, (1 - m.u) * 12), a = m.w + t * 1.7, d = m.kind === 'h2o' ? 0.045 : 0.066, cx = Math.cos(a) * d, cy = Math.sin(a) * d;
        if (m.kind === 'o2') { gas.at(i * 3, at[0] + cx * 0.6, at[1] + cy * 0.6, at[2], k * 1.15); gas.at(i * 3 + 1, at[0] - cx * 0.6, at[1] - cy * 0.6, at[2], k * 1.15); gas.at(i * 3 + 2, 0, -99, 0, 0); } else { gas.at(i * 3, at[0], at[1], at[2], k * 1.1); gas.at(i * 3 + 1, at[0] + cx, at[1] + cy, at[2], k * (m.kind === 'h2o' ? 0.62 : 1)); gas.at(i * 3 + 2, at[0] - cx * (m.kind === 'h2o' ? 0.3 : 1), at[1] - cy, at[2], k * (m.kind === 'h2o' ? 0.62 : 1)); }
      }); gas.done();
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', open > 0.5 ? 'Pores open: gas goes both ways' : 'Pores shut: no loss, but no supply'); s.read('b', `${got} CO₂ caught`); s.read('c', got ? 'Oxygen leaves the same way' : 'Nothing yet'); s.read('d', 'About 400 water lost for 1 CO₂ caught');
    },
    chart(ctx, w, h, c) { const x = 150, W = w - x - 130; label(ctx, 'For each molecule of carbon dioxide that is caught …', x, 24, { color: c.muted, size: 11 }); [['CO₂ goes in', 1, c.ink], ['oxygen comes out', 1, c.hot], ['water is lost', 400, c.cold]].forEach(([t, v, tone], i) => { const y = 38 + i * 28; label(ctx, t, x - 10, y + 13, { color: c.ink, size: 11.5, align: 'right' }); ctx.fillStyle = tone; ctx.fillRect(x, y, open > 0.5 ? Math.max(2, (v / 400) * W) : 1, 17); label(ctx, open > 0.5 ? (v > 1 ? 'about 400' : '1') : '0', x + (open > 0.5 ? Math.max(2, (v / 400) * W) : 1) + 6, y + 13, { color: c.muted, size: 11 }); }); },
  };
}

// ---------- 2. light splits water ----------

const PATH = [[-3.02, 1.22, 0.72], [-3.0, 1.75, 0.74], [-2.62, 1.98, 0.74], [-1.6, 1.88, 0.78], [-0.92, 1.8, 0.74], [-0.72, 1.3, 0.76], [0.1, 1.16, 0.8], [0.92, 1.34, 0.76], [1.0, 1.75, 0.76], [1.12, 2.4, 0.76], [1.72, 2.6, 0.72]];
// Energy of an electron at these places, in volts (upwards = more energy): the "Z" of the textbooks.
const VOLT = [0.82, 1.2, -0.75, -0.05, 0.2, 0.33, 0.37, 0.4, 0.45, -1.2, -0.42, -0.32];

function membrane(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(17), low = s.low, Y = 1.78, YB = 0.32, ZF = 0.56, ZB = -1.05, XL = -4.1, XR = 4.7, R = (Y - YB) / 2, up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), v = new T.Vector3();
  // A flat sack made of a double layer of fat molecules, cut open at the front and at the right.
  const line = (d) => { const out = [], r = R + d; for (let i = 0; i <= 30; i++) out.push([lerp(XR, XL, i / 30), Y + d]); for (let i = 1; i < 14; i++) { const a = Math.PI / 2 + (i / 14) * Math.PI; out.push([XL + Math.cos(a) * r, (Y + YB) / 2 + Math.sin(a) * r]); } for (let i = 0; i <= 30; i++) out.push([lerp(XL, XR, i / 30), YB - d]); return out; };
  const slab = s.extrude([...line(0.13), ...line(-0.13).reverse()], ZF - ZB, s.tone('fat').lerp(s.tone('white'), 0.35), { rough: 0.7 }); slab.position.z = (ZF + ZB) / 2; root.add(slab);
  const spots = []; for (const d of [0.17, -0.17]) { const L = line(d); let carry = 0; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let x = carry; x < len; x += 0.19) { const f = x / len; for (let k = 0; k < 9; k++) if (![[-3, 0.98], [-0.92, 0.5], [1, 0.8], [3.25, 0.42]].some(([c, w]) => a[1] > 1 && Math.abs(lerp(a[0], b[0], f) - c) < w - (k < 1 ? 0.25 : 0))) spots.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(ZB, ZF, k / 8)]); carry = x + 0.19 - len; } } }
  const heads = show(root, s.many(new T.SphereGeometry(0.098, low ? 6 : 10, low ? 4 : 7), spots.length, 'leaf', { rough: 0.45, cast: false })), base = s.tone('leaf').lerp(s.tone('white'), 0.35), col = new T.Color(); spots.forEach(([x, y, z], i) => heads.at(i, x, y, z).tint(i, col.copy(base).offsetHSL(0, 0, rand.range(-0.03, 0.03)))); heads.done();
  // The machines in the membrane.
  const c1 = '#3f8a4c', c2 = '#2f8f8b', c3 = '#5a9a3c', blobby = (parts, name, opts) => { const m = s.sculpt(parts, name, { cell: low ? 0.1 : 0.05, melt: 0.12, rough: 0.5, ...opts }); root.add(m); return m; };
  const ps2 = blobby([{ ball: [-0.34, 0.02, 0], r: [0.4, 0.5, 0.56] }, { ball: [0.34, 0.02, 0], r: [0.4, 0.5, 0.56] }, { ball: [-0.72, 0, 0.1], r: [0.26, 0.36, 0.42], name: 'grass' }, { ball: [0.72, 0, 0.1], r: [0.26, 0.36, 0.42], name: 'grass' }, { ball: [0, -0.5, 0.15], r: [0.5, 0.2, 0.42], name: 'sand' }], c1); ps2.position.set(-3, Y, 0.12);
  const b6f = blobby([{ ball: [-0.22, 0, 0], r: [0.3, 0.46, 0.5] }, { ball: [0.22, 0, 0], r: [0.3, 0.46, 0.5] }, { ball: [-0.2, -0.45, 0.1], r: 0.2 }, { ball: [0.2, -0.45, 0.1], r: 0.2 }], c2); b6f.position.set(-0.92, Y, 0.14);
  const ps1 = blobby([{ ball: [0, 0, 0], r: [0.6, 0.45, 0.58] }, { ball: [0.5, 0.02, 0.1], r: [0.3, 0.34, 0.42], name: 'grass' }, { ball: [-0.5, 0.02, 0.1], r: [0.3, 0.34, 0.42], name: 'grass' }, { ball: [0.08, 0.46, 0.15], r: [0.32, 0.17, 0.32], name: 'orange' }], c3); ps1.position.set(1.0, Y, 0.12);
  const fnr = blobby([{ ball: [0, 0, 0], r: [0.26, 0.2, 0.24] }, { ball: [0.2, -0.05, 0], r: [0.18, 0.16, 0.2] }], 'yellow'); fnr.position.set(1.85, 2.42, 0.2);
  // The cluster that splits water, the two special pairs of chlorophyll, and the turning motor.
  for (const [x, y, name, r] of [[-3.09, 1.24, 'violet', 0.052], [-2.99, 1.26, 'violet', 0.052], [-3.07, 1.15, 'violet', 0.052], [-2.97, 1.16, 'violet', 0.052], [-3.02, 1.31, 'white', 0.045]]) root.add(s.ball(r, name, { at: [x, y, 0.6], seg: 14 }));
  const eyes = [[-3, 1.75], [1, 1.75]].map(([x, y]) => { const g = s.group(s.ball(0.085, 'leaf', { glow: 0.4, at: [-0.06, 0, 0] }), s.ball(0.085, 'leaf', { glow: 0.4, at: [0.06, 0, 0] })), h = s.glow('yellow', 1.1, { opacity: 0 }); g.position.set(x, y, 0.66); h.position.set(x, y, 0.8); root.add(g, h); return h; });
  const rotor = s.group(), M0 = [3.25, Y, 0.1], ringG = new T.CapsuleGeometry(0.072, 0.4, 4, low ? 8 : 12); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; rotor.add(s.mesh(ringG, i ? 'orange' : 'red', { at: [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36], rough: 0.4 })); } rotor.add(s.loft([{ at: [0, 0.1, 0], r: 0.12 }, { at: [0.03, 0.5, 0], r: 0.1 }, { at: [0, 1.25, 0], r: 0.07 }], 'gold', { rough: 0.4 }), s.capsule(0.055, 0.16, 'gold', { at: [0.13, 0.42, 0], rot: [0, 0, 1.2] })); rotor.position.set(...M0); root.add(rotor);
  const crown = s.group(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; crown.add(s.sculpt([{ ball: [0, 0.04, 0], r: [0.24, 0.34, 0.22] }, { ball: [0, -0.22, 0], r: 0.16 }], i % 2 ? 'blue' : 'teal', { cell: low ? 0.08 : 0.045, melt: 0.1, at: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], rough: 0.5 })); } crown.position.set(M0[0], Y + 1.18, M0[2]); root.add(crown, s.tube([[M0[0] - 0.56, Y - 0.1, 0.1], [M0[0] - 0.72, Y + 0.6, 0.1], [M0[0] - 0.58, Y + 1.2, 0.1], [M0[0] - 0.3, Y + 1.6, 0.1]], 0.05, 'violet'));

  // Travellers: photons (wavy darts), electrons, protons, water, oxygen, and the two charged carriers.
  const wave = new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => new T.Vector3(0.06 * Math.sin((i / 24) * TAU * 3), (i / 24 - 0.5) * 0.62, 0))), 48, 0.017, 6), rays = show(root, s.many(wave, 16, 'warn', { cast: false, plain: true })), el = show(root, s.many('ball', 26, 'sun', { r: 0.08, plain: true, cast: false })), H = show(root, s.many('ball', 90, 'red', { r: 0.06, cast: false })), wet = show(root, s.many('ball', 24, 'white', { r: 0.075, cast: false })), out = show(root, s.many('ball', 40, 'white', { r: 0.07, cast: false }));
  const PH = [], EL = [], PR = [], O2 = [], TOK = []; let due = 0, sent = 0, photons = 0, ox = 0, nadph = 0, atp = 0, spin = 0, want = 0, leak = 0, clock = 1; const flash = [0, 0];
  const reset = () => { PH.length = EL.length = PR.length = O2.length = TOK.length = 0; for (let i = 0; i < 24; i++) PR.push({ x: rand.range(-3.6, 4), y: rand.range(0.65, 1.15), z: rand.range(0.2, 0.75), a: rand() * TAU, state: 0, u: 0 }); due = sent = photons = ox = nadph = atp = 0; };
  const proton = (x, y) => { if (PR.length < 88) PR.push({ x, y, z: 0.72, a: -Math.PI / 2 + rand.range(-0.6, 0.6), state: 0, u: 0 }); };
  const shine = (k) => { photons++; flash[k] = 1; };
  const token = (kind, x, y) => { if (TOK.length < 9) TOK.push({ kind, x, y, u: 0 }); };
  reset();
  // One electron moves on: at its landmarks it pumps protons, needs a second photon and loads a carrier.
  const pass = (e, a, b) => { const crossed = (i) => a < i && b >= i; if (crossed(4)) { proton(-1.05, 1.25); proton(-0.8, 1.25); } if (crossed(8)) shine(1); if (crossed(10) && ++nadph % 2 === 0) token('NADPH', 1.95, 2.6); };
  s.label('photosystem II', () => root.visible && [-3, 2.42, 0.5], { side: 'top', plain: true }); s.label('photosystem I', () => root.visible && [0.75, 2.62, 0.5], { side: 'top', plain: true }); s.label('ATP motor', () => root.visible && [M0[0] + 0.62, Y + 1.25, 0.3], { side: 'right', plain: true }); s.label('inside the sack', () => root.visible && [-2.1, 0.62, 0.7], { side: 'right', plain: true });
  s.anchor('splitter', () => root.visible && [-3.02, 1.24, 0.66]); s.anchor('electron', () => root.visible && (EL[0]?.at || [-1.6, 1.88, 0.78])); s.anchor('protons', () => root.visible && [0.2, 0.85, 0.7]); s.anchor('turbine', () => root.visible && [M0[0], Y + 0.02, 0.55]); s.anchor('loaded', () => root.visible && (TOK[0]?.at || [2.1, 2.7, 0.4]));
  return {
    root, again: reset,
    update(dt, t) {
      const I = p.bright / 100, speed = 2.3 * (1 - Math.exp(-I / 0.35)); due += dt * speed; want = speed;
      if (due > 1) { due -= 1; PH.push({ k: 0, u: 0, x: rand.range(-0.25, 0.25) }); if (!p.weed) PH.push({ k: 1, u: -0.6, x: rand.range(-0.25, 0.25) }); }
      for (let i = PH.length - 1; i >= 0; i--) { const f = PH[i]; f.u += dt * 1.25; if (f.u >= 1) { PH.splice(i, 1); if (f.k === 0) { photons++; flash[0] = 1; if (!p.weed && EL.length < 26) { EL.push({ d: 0, at: PATH[0] }); sent++; proton(-3.02, 1.1); if (sent % 4 === 0) { ox++; O2.push({ u: 0 }); } } } } }
      for (let i = 0; i < 16; i++) { const f = PH[i]; if (!f || f.u < 0) { rays.hide(i); continue; } const x = f.k ? 1.0 : -3.0; v.set(0.55, 1, 0).normalize(); q.setFromUnitVectors(up, v); const y = lerp(5.6, 1.95, f.u); rays.turn(i, x + (y - 1.8) * 0.55 + f.x, y, 0.8, 1, q); } rays.done();
      for (let i = EL.length - 1; i >= 0; i--) { const e = EL[i], a = e.d; e.d += dt * 1.45; pass(e, a, e.d); if (e.d >= PATH.length - 1) { EL.splice(i, 1); continue; } const k = Math.floor(e.d), f = e.d - k; e.at = PATH[k].map((x, j) => lerp(x, PATH[k + 1][j], f)); }
      for (let i = 0; i < 26; i++) if (EL[i]) el.at(i, ...EL[i].at); else el.hide(i); el.done();
      // Protons crowd inside; the only way out leads through the motor and turns it by one tooth each.
      const inside = PR.filter((r) => !r.state).length; leak += dt * Math.max(0, inside - 12) * 0.36; if (leak > 1) { leak -= 1; const near = PR.filter((r) => !r.state).sort((a, b) => Math.hypot(a.x - 3.25, a.y - 1.3) - Math.hypot(b.x - 3.25, b.y - 1.3))[0]; if (near) near.state = 1; }
      for (let i = PR.length - 1; i >= 0; i--) { const r = PR[i]; if (!r.state) { r.a += rand.gauss() * dt * 6; r.x += Math.cos(r.a) * dt * 0.75; r.y += Math.sin(r.a) * dt * 0.6; if (r.x < -4.2 || r.x > 4.5) { r.x = clamp(r.x, -4.2, 4.5); r.a = Math.PI - r.a; } if (r.y < 0.62 || r.y > 1.34) { r.y = clamp(r.y, 0.62, 1.34); r.a = -r.a; } } else { r.u += dt * 0.8; const go = [[r.x, r.y, r.z], [3.1, 1.34, 0.55], [3.45, 1.85, 0.62], [3.7, 2.4, 0.7], [4.1, 3.0, 0.7]], g = Math.min(3.999, r.u * 2.2), k = Math.floor(g); if (r.u * 2.2 >= 4) { PR.splice(i, 1); continue; } if (k >= 1 && r.state === 1) { r.state = 2; spin += TAU / 14; atp += 3 / 14; if (Math.floor(atp) > Math.floor(atp - 3 / 14)) token('ATP', 3.3, 3.3); } r.at = go[k].map((x, j) => lerp(x, go[k + 1][j], g - k)); } }
      for (let i = 0; i < 90; i++) { const r = PR[i]; if (!r) H.hide(i); else if (r.state) H.at(i, ...r.at); else H.at(i, r.x, r.y, r.z); } H.done(); rotor.rotation.y += (spin - rotor.rotation.y) * Math.min(1, dt * 5);
      // Water drifts in from the left; two of them give one oxygen.
      for (let i = 0; i < 8; i++) { const u = (t * (p.weed || p.bright < 1 ? 0.02 : 0.05) * (0.4 + want) + i / 8) % 1, x = lerp(-4.2, -3.05, u), y = 0.82 + 0.12 * Math.sin(i * 2 + t) + 0.32 * u ** 3, k = Math.min(1, (1 - u) * 9, u * 9); wet.at(i * 3, x, y, 0.85, k).tint(i * 3, 'water'); wet.at(i * 3 + 1, x + 0.07, y + 0.05, 0.87, k * 0.6).tint(i * 3 + 1, 'white'); wet.at(i * 3 + 2, x - 0.07, y + 0.05, 0.87, k * 0.6).tint(i * 3 + 2, 'white'); } wet.done();
      let n = 0; for (let i = O2.length - 1; i >= 0; i--) { const o = O2[i]; o.u += dt * 0.22; if (o.u > 1) { O2.splice(i, 1); continue; } const x = -3.0 - 0.95 * o.u, y = 1.15 + (o.u < 0.2 ? -o.u * 0.6 : -0.12 + (o.u - 0.2) * 3.3); if (n < 12) { out.at(n, x - 0.055, y, 0.85, 1.1).tint(n++, 'red'); out.at(n, x + 0.055, y + 0.03, 0.85, 1.1).tint(n++, 'red'); } }
      for (let i = TOK.length - 1; i >= 0; i--) { const k = TOK[i]; k.u += dt * 0.3; if (k.u > 1) { TOK.splice(i, 1); continue; } const x = k.x + k.u * (k.kind === 'ATP' ? 0.9 : 0.6), y = k.y + k.u * 1.5, g = Math.min(1, k.u * 8, (1 - k.u) * 6); k.at = [x, y, 0.75]; if (n > 35) continue; if (k.kind === 'ATP') { out.at(n, x - 0.14, y, 0.75, g * 1.7).tint(n++, 'blue'); for (let j = 0; j < 3; j++) out.at(n, x + 0.02 + j * 0.115, y, 0.75, g).tint(n++, 'orange'); } else { out.at(n, x - 0.08, y, 0.75, g * 1.9).tint(n++, 'violet'); out.at(n, x + 0.1, y + 0.03, 0.75, g * 1.1).tint(n++, 'gold'); } }
      for (; n < 40; n++) out.hide(n); out.done(); eyes.forEach((h, i) => { flash[i] = Math.max(0, flash[i] - dt * 2.4); h.material.opacity = 0.75 * flash[i]; });
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', p.weed ? 'Electrons are stuck: no water is split' : p.bright < 1 ? 'Dark: everything stops' : 'Light lifts electrons twice'); s.read('b', `${photons} photons, ${sent} electrons`); s.read('c', `${ox} oxygen, ${Math.floor(nadph / 2)} NADPH, ${Math.floor(atp)} ATP`); s.read('d', '8 photons: 1 oxygen, 2 NADPH, about 2½ ATP');
    },
    chart(ctx, w, h, c) {
      const X = [0, 0.05, 0.1, 0.24, 0.36, 0.46, 0.56, 0.62, 0.66, 0.72, 0.86, 1], x0 = 96, W = w - 230, y = (e) => 18 + ((e + 1.35) / 2.75) * (h - 44), mx = (u) => x0 + u * W;
      ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(x0, 10); ctx.lineTo(x0, h - 18); ctx.lineTo(x0 + W, h - 18); ctx.stroke(); label(ctx, 'more energy ↑', x0 - 8, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'way of an electron →', x0 + W, h - 5, { color: c.muted, size: 11, align: 'right' });
      for (let i = 1; i < X.length; i++) { const jump = i === 2 || i === 9; ctx.strokeStyle = jump ? c.warn : c.accent; ctx.lineWidth = jump ? 4 : 2.2; ctx.beginPath(); ctx.moveTo(mx(X[i - 1]), y(VOLT[i - 1])); ctx.lineTo(mx(X[i]), y(VOLT[i])); ctx.stroke(); }
      label(ctx, 'water', mx(0) + 5, y(0.82) + 18, { color: c.ink, size: 11 }); label(ctx, 'light', mx(0.1) + 5, y(0.35), { color: c.warn, size: 11 }); label(ctx, 'light', mx(0.72) + 4, y(-0.2), { color: c.warn, size: 11 }); label(ctx, 'NADPH', mx(1) + 8, y(-0.32) + 4, { color: c.ink, size: 11 }); label(ctx, 'on the way down it pumps protons', mx(0.27), y(-0.22), { color: c.muted, size: 11 });
      ctx.fillStyle = c.dark ? '#ffd166' : '#b57a00'; const map = [0, 1.5, 3, 4, 5, 6, 7, 8, 9, 10, 11]; for (const e of EL) { const k = Math.floor(e.d), f = e.d - k, g = lerp(map[k], map[k + 1], f), i = Math.min(10, Math.floor(g)), r = g - i; ctx.beginPath(); ctx.arc(mx(lerp(X[i], X[i + 1], r)), y(lerp(VOLT[i], VOLT[i + 1], r)), 4, 0, TAU); ctx.fill(); }
    },
  };
}

// ---------- 3. the Calvin cycle, atom by atom ----------

// Five three-carbon sugars (a–e, carbons 1–3) become three five-carbon sugars: the real shuffle of the carbon atoms.
const SHUFFLE = [['a3', 'a2', 'c1', 'c2', 'c3'], ['d3', 'd2', 'e1', 'e2', 'e3'], ['d1', 'a1', 'b1', 'b2', 'b3']].map((m) => m.map((q) => 'abcde'.indexOf(q[0]) * 3 + Number(q[1]) - 1));

function cycle(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(4), low = s.low, C = [0.1, 2.4], R = 1.72, TURN = 15, GATE = { lamp: 0.24, air: 0.985 };
  root.add(s.ring(R, 0.02, 'faint', { at: [C[0], C[1], -0.32], cast: false }), s.disc(3.1, s.tone('leaf').lerp(s.tone(s.c.dark ? 'panel' : 'white'), 0.75), { at: [C[0], C[1], -0.75], rot: [0, 0, 0], receive: true }));
  for (const u of [0.17, 0.42, 0.68, 0.9]) { const a = Math.PI / 2 - u * TAU, m = s.cone(0.09, 0.22, 'faint', { at: [C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R, -0.32], rot: [0, 0, a - Math.PI], cast: false }); root.add(m); }
  // Rubisco: eight large parts in two rings of four, with small ones above and below.
  const four = [0, 1, 2, 3].map((i) => (i / 4) * TAU + 0.4), bar = s.sculpt([...four.flatMap((a) => [1, -1].map((k) => ({ ball: [Math.cos(a + k * 0.2) * 0.36, k * 0.22, Math.sin(a + k * 0.2) * 0.36], r: [0.29, 0.26, 0.29], name: k > 0 ? 'teal' : 'leaf' }))), ...four.flatMap((a) => [1, -1].map((k) => ({ ball: [Math.cos(a + 0.78) * 0.27, k * 0.5, Math.sin(a + 0.78) * 0.27], r: 0.15, name: 'violet' }))), { limb: [[0, -0.8, 0], [0, 0.8, 0]], r: 0.1, cut: true }], 'teal', { cell: low ? 0.09 : 0.042, melt: 0.09, rough: 0.5 }); bar.scale.setScalar(1.05); bar.position.set(C[0], C[1] + R + 0.42, -0.35); root.add(bar);
  // Three batches go round. Each holds 15 carbon atoms (three times five) and takes in three new ones per turn.
  const B = [0.02, 0.36, 0.7].map((u, b) => ({ u, b, seat: Array.from({ length: 18 }, (_, i) => i + b * 18), sent: u > 0.5, paid: u > 0.3, joined: u > 0.08, mixed: u > 0.62 })), NC = 54, atoms = show(root, s.many('ball', NC, 'black', { r: 0.082, rough: 0.4 })), oxy = show(root, s.many('ball', 40, 'red', { r: 0.062, cast: false })), ph = show(root, s.many('ball', 40, 'orange', { r: 0.065, cast: false })), pos = Array.from({ length: NC }, () => [C[0] - 3.4, C[1] + 1.6, 0]), size = new Float32Array(NC).fill(1), born = new Uint8Array(NC), old = s.tone('black'), fresh = s.tone('green');
  // Charged and empty carriers, and the sugar that has been earned (on a dish).
  const carrier = show(root, s.many('ball', 12 * 4, 'white', { r: 0.105, cast: false })), CAR = [], DISH = [2.95, 0.02, 0.5]; root.add(s.lathe([[0, 0.02], [0.6, 0.03], [0.85, 0.12], [0.9, 0.13], [0.86, 0.09], [0.62, 0]], 'white', { at: DISH, rough: 0.25 }));
  const hex = new T.CylinderGeometry(0.17, 0.17, 0.08, 6), sugar = show(root, s.many(hex, 40, 'white', { rough: 0.35 })), Qs = new T.Quaternion(), eu = new T.Euler(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i % 14); eu.set(rand.range(-0.15, 0.15), rand() * 6, rand.range(-0.15, 0.15)); sugar.turn(i, DISH[0] + Math.cos(a) * r, 0.1 + Math.floor(i / 14) * 0.09 + 0.02, DISH[2] + Math.sin(a) * r, 1, Qs.setFromEuler(eu)); } sugar.show(0).done();
  let caught = 0, pieces = 0, atp = 0, nadph = 0, trace = [], time = 0, clock = 1, watch = 0, last = null;
  /** Where carbon atom number i of a batch belongs right now: molecule m, atom k in it, on the ring at u. */
  const seat = (u, mol, k, len, rows, cols) => { const row = mol % rows, colm = Math.floor(mol / rows), rad = R + (row - (rows - 1) / 2) * 0.3, a = Math.PI / 2 - u * TAU - ((colm - (cols - 1) / 2) * (len * 0.165 + 0.17) + (k - (len - 1) / 2) * 0.165) / R; return [C[0] + Math.cos(a) * rad, C[1] + Math.sin(a) * rad, 0.05 + 0.03 * (k % 2)]; };
  const goal = (b, i) => { const u = b.u; if (!b.joined) return i < 15 ? seat(u - 0.0, Math.floor(i / 5), i % 5, 5, 3, 1) : u > 0.9 || u < 0.08 ? [lerp(C[0] - 3.5, C[0] - 0.05, ramp(u > 0.5 ? u - 1 : u, -0.08, 0.08)), C[1] + R + 0.05 + (i - 16) * 0.3 + 0.35 * (1 - ramp(u > 0.5 ? u - 1 : u, -0.08, 0.08)), 0.5] : null; if (!b.mixed) { const m = Math.floor(i / 3); if (b.sent && m === 5) return null; return seat(u, m, i % 3, 3, 2, 3); } return i < 15 ? seat(u, Math.floor(i / 5), i % 5, 5, 3, 1) : null; };
  const pay = (kind, u) => { for (let i = 0; i < 12; i++) if (!CAR[i]) { CAR[i] = { kind, u: -rand() * 0.45, a: Math.PI / 2 - u * TAU }; return; } };
  const reset = () => { caught = pieces = atp = nadph = 0; trace = []; time = 0; born.fill(0); for (let i = 0; i < NC; i++) atoms.tint(i, old); sugar.show(0); };
  reset();
  s.label('Rubisco', () => root.visible && [C[0] + 0.62, C[1] + R + 0.75, 0], { side: 'right', plain: true }); s.label('5 carbons', () => root.visible && [C[0] - R - 0.5, C[1] + 0.85, 0], { side: 'left', plain: true }); s.label('3 carbons', () => root.visible && [C[0] + R + 0.45, C[1] + 0.95, 0], { side: 'right', plain: true }); s.label('sugar', () => root.visible && [DISH[0], 0.5, DISH[2]], { side: 'top', plain: true });
  s.anchor('rubisco', () => root.visible && [C[0] + 0.1, C[1] + R + 0.5, 0.2]); s.anchor('fresh', () => root.visible && (B.map((b) => b.seat[15]).find((i) => size[i] > 0.6 && pos[i][0] < C[0] - 0.4) !== undefined ? pos[B.map((b) => b.seat[15]).find((i) => size[i] > 0.6 && pos[i][0] < C[0] - 0.4)] : [C[0] - 1.6, C[1] + R + 0.2, 0.4])); s.anchor('bill', () => { const k = CAR.find((q) => q && q.u > 0.1 && q.u < 0.9 && q.at?.[0] > C[0]); return root.visible && (k?.at || [C[0] + R + 0.75, C[1] + 0.2, 0.3]); }); s.anchor('exit', () => root.visible && [DISH[0], 0.2, DISH[2]]);
  return {
    root, again: reset,
    update(dt, t) {
      time += dt; bar.rotation.y += dt * 0.35;
      const order = [...B].sort((a, b) => b.u - a.u);
      for (const b of order) {
        const du = dt / TURN; let next = b.u + du; const stop = (g) => b.u <= g && next > g;
        if (!p.lamp && stop(GATE.lamp)) next = GATE.lamp; if (!p.air && stop(GATE.air)) next = GATE.air;
        // Do not run into the batch ahead (it may be waiting for light or for air).
        for (const o of B) if (o !== b) { const gap = (o.u - b.u + 1) % 1; if (gap > 0 && gap - du < 0.155) next = b.u; }
        b.u = next;
        if (b.u >= 1) { b.u -= 1; Object.assign(b, { sent: false, paid: false, joined: false, mixed: false }); }
        if (!b.joined && b.u > 0.08 && b.u < 0.5) { // carbon dioxide joins at carbon 2; the six break into two threes
          b.joined = true; caught += 3; const old2 = b.seat.slice(); for (let m = 0; m < 3; m++) { const [c1, c2, c3, c4, c5] = old2.slice(m * 5, m * 5 + 5), n = old2[15 + m]; b.seat.splice(m * 6, 6, n, c2, c1, c3, c4, c5); }
        }
        if (b.joined && !b.paid && b.u > GATE.lamp + 0.005) { b.paid = true; atp += 6; nadph += 6; for (let i = 0; i < 4; i++) { pay('ATP', 0.27); pay('NADPH', 0.27); } }
        if (b.paid && !b.sent && b.u > 0.5) { b.sent = true; pieces++; for (const i of b.seat.slice(15)) { pos[i].gone = 1; } sugar.show(Math.min(40, Math.floor(pieces / 2))); }
        if (b.sent && !b.mixed && b.u > 0.64) { b.mixed = true; atp += 3; for (let i = 0; i < 2; i++) pay('ATP', 0.7); const g = b.seat.slice(0, 15); SHUFFLE.flat().forEach((from, i) => { b.seat[i] = g[from]; }); }
      }
      let np = 0, no = 0; const P = (a, b2) => { const dx = a[0] - b2[0], dy = a[1] - b2[1], l = Math.hypot(dx, dy) || 1; if (np < 40) ph.at(np++, a[0] + (dx / l) * 0.125, a[1] + (dy / l) * 0.125, a[2]); };
      for (const b of B) {
        b.seat.forEach((id, i) => {
          const q = pos[id]; let g = goal(b, i);
          if (q.gone) { q.gone += dt; g = [DISH[0] + (i - 16) * 0.12, 0.25, DISH[2]]; size[id] = 1 - ramp(q.gone, 2.4, 2.9); if (q.gone > 3) { q.gone = 0; q[0] = C[0] - 3.6; q[1] = C[1] + R + 0.6; size[id] = 0; born[id] = 1; atoms.tint(id, fresh); } }
          else if (!g) { size[id] = 0; g = [C[0] - 3.6, C[1] + R + 0.6 + (i - 16) * 0.3, 0.5]; q[0] = g[0]; q[1] = g[1]; q[2] = g[2]; } else if (i >= 15 && !b.joined) { size[id] = Math.min(1, size[id] + dt * 2); if (!born[id]) { born[id] = 1; atoms.tint(id, fresh); } } else size[id] = Math.min(1, size[id] + dt * 2);
          const f = Math.min(1, dt * (q.gone ? 1.8 : 5)); for (let k = 0; k < 3; k++) q[k] += (g[k] - q[k]) * f; atoms.at(id, q[0], q[1], q[2], size[id]);
          if (!b.joined && i >= 15 && size[id] > 0.05 && no < 38) { oxy.at(no++, q[0] - 0.11, q[1] + 0.03, q[2], size[id]); oxy.at(no++, q[0] + 0.11, q[1] - 0.03, q[2], size[id]); }
        });
        if (b.joined && !b.mixed) for (let m = 0; m < 6; m++) { if (m === 5 && b.sent) continue; const [x, y] = [pos[b.seat[m * 3 + 2]], pos[b.seat[m * 3 + 1]]]; P(x, y); } else for (let m = 0; m < 3; m++) { P(pos[b.seat[m * 5]], pos[b.seat[m * 5 + 1]]); P(pos[b.seat[m * 5 + 4]], pos[b.seat[m * 5 + 3]]); }
      }
      for (let i = np; i < 40; i++) ph.hide(i); for (let i = no; i < 40; i++) oxy.hide(i); atoms.done(); ph.done(); oxy.done();
      for (let i = 0; i < 12; i++) {
        const k = CAR[i]; if (k) { k.u += dt * 0.21; if (k.u > 1) CAR[i] = null; } if (!CAR[i] || k.u < 0) { for (let j = 0; j < 4; j++) carrier.hide(i * 4 + j); continue; }
        const near = [C[0] + Math.cos(k.a) * (R + 0.5), C[1] + Math.sin(k.a) * (R + 0.5)], far = k.a > -1 && k.a < 1 ? [[C[0] + 3.6, C[1] + 0.8], [C[0] + 3.6, C[1] - 0.9]] : [[C[0] - 3.4, C[1] - 0.7], [C[0] - 3.4, C[1] - 1.7]], spent = k.u > 0.5; k.at = null; const f = spent ? (k.u - 0.5) * 2 : 1 - k.u * 2, to = far[spent ? 1 : 0], x = lerp(near[0], to[0], f), y = lerp(near[1], to[1], f) + (i % 4) * 0.3 - 0.4, g = Math.min(1, k.u * 8, (1 - k.u) * 8), atpish = k.kind === 'ATP'; k.at = [x, y, 0.4];
        carrier.at(i * 4, x - 0.18, y, 0.35, g * (atpish ? 1.5 : 1.8)).tint(i * 4, atpish ? 'blue' : 'violet'); for (let j = 0; j < 3; j++) { const on = atpish ? j < (spent ? 2 : 3) : j < (spent ? 0 : 1); carrier.at(i * 4 + 1 + j, x + 0.03 + j * 0.165, y, 0.35, on ? g * 0.95 : 0).tint(i * 4 + 1 + j, atpish ? 'orange' : 'gold'); }
      } carrier.done(); sugar.done();
      if ((clock += dt) < 0.15) return; clock = 0; const c3 = B.filter((b) => b.joined && !b.paid).length * 6, c5 = B.filter((b) => b.mixed || !b.joined).length * 3; watch += 1; if (dt > 0) trace.push([time, c3, c5]); if (trace.length > 400) trace.shift(); last = [c3, c5];
      s.read('a', !p.lamp && !p.air ? 'No light and no air: standstill' : !p.lamp ? 'Dark: acid piles up, nothing charges it' : !p.air ? 'No CO₂: five-carbon sugar waits' : 'The wheel turns'); s.read('b', `${caught} CO₂ caught`); s.read('c', `${fmt(pieces / 2, 1)} glucose for ${atp} ATP and ${nadph} NADPH`); s.read('d', '6 CO₂ + 18 ATP + 12 NADPH: 1 glucose');
    },
    chart(ctx, w, h, c) {
      const X1 = Math.max(30, time), X0 = Math.max(0, X1 - 60), D = trace.filter((q) => q[0] >= X0), { mx, my } = plot(ctx, { x: 40, y: 14, w: w - 190, h: h - 40, xmin: X0, xmax: Math.max(X0 + 30, X1), ymin: 0, ymax: 20, grid: 2, c, xlabel: 'time in the model', series: [{ data: D.map((q) => [q[0], q[1]]), color: c.hot, width: 2.4 }, { data: D.map((q) => [q[0], q[2]]), color: c.accent, width: 2.4 }] });
      if (last) { const near = Math.abs(last[0] - last[1]) < 3; label(ctx, 'three-carbon acid', w - 144, my(last[0]) + (near ? -3 : 4), { color: c.hot, size: 11 }); label(ctx, 'five-carbon sugar', w - 144, my(last[1]) + (near ? 11 : 4), { color: c.accent, size: 11 }); } label(ctx, 'molecules waiting', 48, 26, { color: c.muted, size: 11 }); void mx;
    },
  };
}

// ---------- 4. what holds it back ----------

function barrel(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(22), low = s.low;
  // A corner of a greenhouse: glass wall, bench, a tomato plant under a lamp.
  root.add(s.plane(11, 6, 'concrete', { at: [0, 0, 0], receive: true })); const bar = (a, b, r = 0.045) => { const d = new T.Vector3(...b).sub(new T.Vector3(...a)), m = s.box(r * 2, d.length(), r * 2, 'white', { at: a.map((x, i) => (x + b[i]) / 2) }); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); root.add(m); };
  for (let i = 0; i <= 5; i++) { const x = -5 + i * 2; bar([x, 0, -2.4], [x, 4.4, -2.4]); bar([x, 4.4, -2.4], [x, 5.5, -0.6]); } for (const y of [0.75, 2.6, 4.4]) bar([-5, y, -2.4], [5, y, -2.4]); bar([-5, 5.5, -0.6], [5, 5.5, -0.6]); root.add(s.box(10, 0.75, 0.12, 'bricks', { at: [0, 0.375, -2.4] }), s.box(10, 3.6, 0.02, 'glass', { at: [0, 2.6, -2.4], opacity: 0.18, cast: false }));
  root.add(s.box(5, 0.1, 1.7, 'planks', { at: [-2.1, 1.0, -0.9] })); for (const x of [-4.4, 0.2]) for (const z of [-1.6, -0.2]) root.add(s.box(0.1, 0.95, 0.1, 'steel', { at: [x, 0.475, z] }));
  const plant = s.group(); plant.position.set(-2.1, 1.05, -0.9); plant.scale.set(1.3, 1.12, 1.3); root.add(plant); plant.add(s.lathe([[0, 0], [0.3, 0], [0.33, 0.04], [0.42, 0.55], [0.47, 0.55], [0.47, 0.68], [0.4, 0.68], [0.38, 0.6], [0, 0.6]], 'brick', { rough: 0.85 }), s.cyl(0.38, 0.03, 'soil', { at: [0, 0.6, 0] }), s.cyl(0.018, 2.4, 'wood', { at: [0.08, 1.75, -0.08] }));
  plant.add(s.loft([{ at: [0, 0.6, 0], r: 0.05 }, { at: [0.05, 1.2, 0.02], r: 0.042 }, { at: [-0.02, 1.9, 0], r: 0.034 }, { at: [0.03, 2.6, 0.02], r: 0.018 }], s.tone('leaf').lerp(s.tone('grass'), 0.5)));
  // Tomato leaves: a stalk with five leaflets each.
  const twigs = Array.from({ length: 9 }, (_, i) => { const g = s.group(), L = lerp(0.95, 0.5, i / 8), h = s.group(g); g.add(s.tube([[0, 0, 0], [L * 0.5, 0.1, 0], [L, 0.02, 0]], 0.014, 'leaf', { seg: 10 })); for (const [u, a, k] of [[1, 0, 0.5], [0.68, 0.95, 0.4], [0.68, -0.95, 0.4], [0.36, 1.1, 0.33], [0.36, -1.1, 0.33]]) { const q = leaf(s, { size: k * lerp(1.15, 0.8, i / 8), name: i > 6 ? 'grass' : 'leaf' }); q.position.set(L * u, 0.06, 0); q.rotation.y = a; q.rotation.z = -0.15; q.scale.multiplyScalar(1.25); g.add(q); } h.position.set(0, 0.95 + i * 0.2, 0); h.rotation.y = i * 2.4 + 0.5; plant.add(h); return g; });
  for (const [x, y, z, r] of [[0.24, 1.1, 0.24, 0.13], [0.36, 0.98, 0.14, 0.12], [-0.26, 1.42, 0.22, 0.12], [0.2, 1.72, 0.24, 0.1], [-0.12, 1.3, 0.3, 0.09]]) { const m = s.ball(r, r > 0.095 ? 'red' : 'orange', { at: [x, y, z], rough: 0.22, seg: 24 }); m.scale.y = 0.86; plant.add(m, s.cone(0.05, 0.03, 'leaf', { at: [x, y + r * 0.84, z], seg: 5 })); }
  const shade = s.group(s.box(1.9, 0.12, 0.7, 'steel'), s.box(1.7, 0.03, 0.55, 'white', { at: [0, -0.07, 0], glow: 1 })); shade.children[1].material = shade.children[1].material.clone(); shade.position.set(-2.1, 4.35, -0.9); root.add(shade); for (const x of [-2.85, -1.35]) root.add(s.cyl(0.012, 1.0, 'iron', { at: [x, 4.9, -0.9] }));
  const beam = s.cyl(0.85, 2.7, 'yellow', { top: 0.7, open: true, opacity: 0.2, plain: true, side: 'double', at: [-2.1, 2.93, -0.9] }); beam.scale.z = 0.5; beam.material = beam.material.clone(); beam.renderOrder = 4; root.add(beam);
  const bottle = gasBottle(s, { h: 2, r: 0.3, name: 'grey', band: 'black', gauge: true }); bottle.position.set(-4.55, 0, 0.45); root.add(bottle); const therm = thermometer(s, { h: 1.7 }); therm.position.set(-3.9, 1.05, -0.6); root.add(therm);
  const gas = show(root, s.many('ball', 90 * 3, 'black', { r: 0.034, cast: false })), GAS = Array.from({ length: 90 }, () => [rand.range(-4.4, -0.1), rand.range(1.4, 4.1), rand.range(-1.7, 0.4), rand() * TAU, rand() * TAU]); for (let i = 0; i < 270; i++) if (i % 3) gas.tint(i, 'red');
  // Sugar for one day (12 hours) and one square metre of leaf, in cubes of 4 grams.
  root.add(s.lathe([[0, 0.02], [0.5, 0.02], [0.62, 0.07], [0.64, 0.05], [0.52, 0]], 'white', { at: [-0.35, 1.05, -0.65], rough: 0.25 })); const cube = show(root, s.many(s.box(0.15, 0.15, 0.15, 'white', { r: 0.02 }).geometry, 18, 'white', { rough: 0.7 })); for (let i = 0; i < 18; i++) cube.at(i, -0.35 + ((i % 9) % 3 - 1) * 0.18, 1.16 + Math.floor(i / 9) * 0.16, -0.65 + (Math.floor((i % 9) / 3) - 1) * 0.18); cube.done();
  // The barrel. A board is as high as its factor alone would let the plant go; the water is what it makes.
  const B = [2.75, 0, 0.55], H = 3, TOP = 46, r0 = (y) => 0.88 + 0.16 * Math.sin((clamp(y / H, 0, 1)) * Math.PI), pale = s.tone('wood');
  const stave = (a0, a1, h, name) => { const NY = 10, NA = 4, g = new T.BufferGeometry(), P = new Float32Array(2 * (NY + 1) * (NA + 1) * 3), I = [], id = (o, j, k) => (o * (NY + 1) + j) * (NA + 1) + k; for (let j = 0; j < NY; j++) for (let k = 0; k < NA; k++) { I.push(id(0, j, k), id(0, j, k + 1), id(0, j + 1, k), id(0, j, k + 1), id(0, j + 1, k + 1), id(0, j + 1, k), id(1, j, k), id(1, j + 1, k), id(1, j, k + 1), id(1, j, k + 1), id(1, j + 1, k), id(1, j + 1, k + 1)); } for (let j = 0; j < NY; j++) for (const k of [0, NA]) { const q = [id(0, j, k), id(0, j + 1, k), id(1, j, k), id(1, j + 1, k)]; if (k) I.push(q[0], q[2], q[1], q[1], q[2], q[3]); else I.push(q[0], q[1], q[2], q[1], q[3], q[2]); } for (let k = 0; k < NA; k++) I.push(id(0, NY, k), id(0, NY, k + 1), id(1, NY, k), id(0, NY, k + 1), id(1, NY, k + 1), id(1, NY, k)); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I); const geo = g; const m = s.mesh(geo, name, { side: 'double', tex: 'wood', flat: false, rough: 0.7 }); m.set = (top) => { let i = 0; for (const o of [0, 1]) for (let j = 0; j <= NY; j++) for (let k = 0; k <= NA; k++) { const y = (j / NY) * top, a = lerp(a0 + 0.012, a1 - 0.012, k / NA), r = r0(y) + (o ? 0 : 0.085); P[i++] = Math.sin(a) * r; P[i++] = y; P[i++] = Math.cos(a) * r; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); return m; }; m.set(h); m.position.set(...B); root.add(m); return m; };
  const W3 = 0.62, rest = 14; for (let i = 0; i < rest; i++) { const a = W3 * 1.5 + ((TAU - W3 * 3) * i) / rest; stave(a, a + (TAU - W3 * 3) / rest, H + 0.02 * Math.sin(i * 5), i % 2 ? 'wood' : pale.clone().offsetHSL(0, 0, -0.05)); }
  const NAMES = ['sun', 'co2', 'temp'], WORD = { sun: 'light', co2: 'CO₂', temp: 'warmth' }, TONE = { sun: 'yellow', co2: 'grey', temp: 'red' }, front = NAMES.map((k, i) => stave((i - 1.5) * W3, (i - 0.5) * W3, H, TONE[k])), hAt = [H, H, H];
  for (const [y, arc] of [[0.35, TAU], [1.0, TAU], [2.45, TAU - W3 * 3]]) root.add(s.ring(r0(y) + 0.09, 0.03, 'iron', { at: [B[0], y, B[2]], rot: [-Math.PI / 2, 0, arc < TAU ? -Math.PI / 2 + W3 * 1.5 : 0], arc })); root.add(s.cyl(0.88, 0.08, 'wood', { at: [B[0], 0.05, B[2]] }));
  const water = s.disc(1, 'water', { rough: 0.08 }), foam = s.ring(1, 0.02, 'foam', { rot: [Math.PI / 2, 0, 0], cast: false }); root.add(water, foam); let lv = 1, clock = 1;
  const limits = () => { const L = p.sun * SUN; return [bestT((T2) => rate(L, LOTS, T2)), bestT((T2) => rate(2000, p.co2, T2)), Math.min(rate(2000, LOTS, p.temp), (44.4 * rate(2000, 420, p.temp)) / 23.7)].map((x) => Math.max(0.2, x)); }, yOf = (a) => 0.1 + (clamp(a, 0, TOP) / TOP) * (H - 0.1);
  const lowest = (L) => L.indexOf(Math.min(...L)); let lim = limits(), key = '';
  front.forEach((m, i) => s.label(WORD[NAMES[i]], () => root.visible && [B[0] + Math.sin((i - 1) * W3) * 1.05, hAt[i] + 0.02, B[2] + Math.cos((i - 1) * W3) * 1.05], { side: 'top' }));
  s.anchor('level', () => root.visible && [B[0], lv, B[2] + 0.1]); s.anchor('low', () => root.visible && [B[0] + Math.sin((lowest(lim) - 1) * W3) * 1.1, hAt[lowest(lim)] * 0.62, B[2] + Math.cos((lowest(lim) - 1) * W3) * 1.1]); s.anchor('cubes', () => root.visible && [-0.35, 1.3, -0.5]); s.anchor('plant', () => root.visible && [-1.75, 2.75, -0.5]);
  const why = () => { const i = lowest(lim); if (Math.min(...lim) > 0.8 * Math.max(...lim)) return 'Light, air and warmth are about equally good'; return i === 0 ? 'Too little light' : i === 1 ? 'Too little carbon dioxide' : p.temp < 28 ? 'Too cold for the enzymes' : 'Too hot for the enzymes'; };
  return {
    root,
    update(dt, t) {
      const now = `${p.sun}|${p.co2}|${p.temp}`; if (now !== key) { key = now; lim = limits(); }
      const A = rate(p.sun * SUN, p.co2, p.temp), f = Math.min(1, dt * 4), goal = yOf(Math.max(0, A)); lv += (goal - lv) * f; lim.forEach((x, i) => { const y = Math.max(0.16, yOf(x)); if (Math.abs(y - hAt[i]) > 0.002) { hAt[i] += (y - hAt[i]) * f; front[i].set(hAt[i]); } });
      const r = r0(lv) - 0.01; water.scale.set(r, r, 1); water.position.set(B[0], lv, B[2]); foam.scale.set(r, r, 1); foam.position.set(B[0], lv, B[2]);
      const I = p.sun / 100; beam.material.opacity = 0.34 * I ** 0.6; shade.children[1].material.emissiveIntensity = 0.1 + 1.4 * I; therm.set(clamp((p.temp + 5) / 55, 0, 1)); const droop = ramp(p.temp, 36, 45) * 0.75 + ramp(6 - p.temp, 0, 4) * 0.3; twigs.forEach((g, i) => { g.rotation.z = lerp(0.35 - i * 0.02, -0.6, droop) + 0.02 * Math.sin(t * 1.2 + i); });
      const n = Math.round(p.co2 / 17); for (let i = 0; i < 90; i++) { const [x, y, z, a, w] = GAS[i], on = i < n ? 1 : 0, X = x + 0.25 * Math.sin(t * 0.5 + a), Y2 = y + 0.2 * Math.cos(t * 0.6 + w), b = a + t * 1.2, dx = Math.cos(b) * 0.05, dy = Math.sin(b) * 0.05; gas.at(i * 3, X, Y2, z, on); gas.at(i * 3 + 1, X + dx, Y2 + dy, z, on * 0.95); gas.at(i * 3 + 2, X - dx, Y2 - dy, z, on * 0.95); } gas.done();
      const day = Math.max(0, A) * 12 * 0.108; cube.show(Math.min(18, Math.round(day / 4)));
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', A <= 0 ? 'The plant lives on its stores' : why()); s.read('b', `${fmt(A, 1)} µmol CO₂ per m² each second`); s.read('c', A <= 0 ? 'No sugar left over' : `${fmt(day, 0)} g sugar per m² of leaf in 12 h`); s.read('d', `${fmt((Math.max(0, A) / 44) * 100, 0)} % of what it could do at best`);
    },
    chart(ctx, w, h, c) {
      const ax = { sun: [0, 100, 'light, % of full Sun', (x) => [x * SUN, p.co2, p.temp]], co2: [50, 1500, 'carbon dioxide, 50 to 1500 ppm', (x) => [p.sun * SUN, x, p.temp]], temp: [2, 46, 'leaf temperature, 2 to 46 °C', (x) => [p.sun * SUN, p.co2, x]] }[p.axis], [x0, x1, name, get] = ax, D = Array.from({ length: 70 }, (_, i) => lerp(x0, x1, i / 69)), line = D.map((x) => [x, Math.max(-3, rate(...get(x)))]), other = D.map((x) => { const q = get(x); if (p.axis === 'co2') q[0] = 2000; else q[1] = 1000; return [x, Math.max(-3, rate(...q))]; });
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 180, h: h - 38, xmin: x0, xmax: x1, ymin: -3, ymax: 46, grid: 4, c, xlabel: name, series: [{ data: other, color: c.muted, dash: [5, 4], width: 1.6 }, { data: line, color: c.accent, width: 2.6 }] }), v = p[p.axis];
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(v), my(clamp(rate(...get(v)), -3, 46)), 5, 0, TAU); ctx.fill(); for (const q of [0, 20, 40]) label(ctx, `${q}`, 42, my(q) + 4, { color: c.muted, size: 10, align: 'right' }); const e1 = my(line.at(-1)[1]), e2 = my(other.at(-1)[1]), near = Math.abs(e1 - e2) < 13; label(ctx, 'as set now', mx(x1) + 8, e1 + (near ? 12 : 4), { color: c.accent, size: 11 }); label(ctx, p.axis === 'co2' ? 'in full Sun' : 'with 1,000 ppm CO₂', mx(x1) + 8, e2 + (near ? -4 : 4), { color: c.muted, size: 11 });
    },
  };
}
