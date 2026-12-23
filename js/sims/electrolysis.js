// One reaction, both ways, and a useful cousin. Hofmann's apparatus: electricity splits water, gas volumes after Faraday's law.
// Fuel-cell car: hydrogen and air make the current that the drive needs at each speed. Silver bath: a current carries silver to a spoon.
import { fmt, clamp, lerp, label, plot } from '../kit.js';
import { meter, table, tree, vessel, ATOM } from '../sim/props.js';

const F = 96485, MOL = 24060; // coulombs in a mole of electrons; millilitres in a mole of gas at 20 °C
const SHOW = [{ value: 'split', label: 'Split water', view: 'home' }, { value: 'car', label: 'Hydrogen car' }, { value: 'silver', label: 'Silver bath' }];
const TAU = Math.PI * 2, sm = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); }, seg = (u, a, b) => sm((u - a) / (b - a));
const SILVER = ['#dde2e5', { metal: 0.92, rough: 0.24 }];

// Volts at a cell → amperes. 1.23 V is the price of the reaction itself; the metals ask for more, the faster it has to go; the rest pushes ions through the water.
const RES = { yes: 9, no: 2e5 };
export function amps(volts, r) {
  let lo = 0, hi = 3;
  for (let i = 0; i < 44; i++) { const I = (lo + hi) / 2; if (1.23 + 0.065 * Math.asinh(I / 2e-5) + I * r < volts) lo = I; else hi = I; }
  return volts <= 1.23 ? 0 : lo;
}
// The car: two tonnes, slippery body. Volts of one cell at j ampere per square centimetre, 330 cells of 273 cm².
const CELLS = 330, AREA = 273, cellVolts = (j) => 1 - 0.028 * Math.log(j / 0.001 + 1) - 0.1 * j;
export function drive(kmh) {
  const v = kmh / 3.6, watts = ((0.5 * 1.2 * 0.29 * 2.4 * v * v + 0.01 * 1950 * 9.81) * v) / 0.88 + 800;
  let lo = 0, hi = 2.4;
  for (let i = 0; i < 40; i++) { const j = (lo + hi) / 2; if (CELLS * cellVolts(j) * j * AREA < watts) lo = j; else hi = j; }
  const gas = (CELLS * lo * AREA) / (2 * F) * 2.016; // grams of hydrogen per second
  return { watts, j: lo, volts: cellVolts(lo), gas, per100: kmh ? (gas * 360000) / kmh / 1000 : 0 };
}
/** Silver on the spoon (100 cm²): grams, and micrometres of thickness. */
export const plate = (ampere, minutes) => { const g = (ampere * minutes * 60 * 107.87) / F; return { g, um: (g / 10.49 / 100) * 1e4 }; };

export default {
  id: 'electrolysis',
  label: 'Two glass tubes full of water with metal plates inside; bubbles of gas rise from both plates',
  shadow: 8,
  views: {
    home: { from: [1.4, 5, 16.2], at: [0, 3.35, 0] },
    minus: { from: [-2.6, 4.3, 8.6], at: [-2.7, 3.9, 0] },
    plus: { from: [2.8, 4.3, 8.6], at: [2.8, 3.9, 0] },
    levels: { from: [0.3, 5.6, 7.6], at: [0, 4.9, 0] },
    car: { from: [2.4, 4.7, 13], at: [0.15, 2.75, 0] },
    stack: { from: [3.4, 3.4, 8.4], at: [1.1, 1.3, 0] },
    cell: { from: [1.6, 5.2, 8], at: [1, 4.55, 0] },
    drip: { from: [0.2, 0.9, 6.4], at: [-0.7, 0.55, 0] },
    silver: { from: [1.1, 4.4, 13.3], at: [0.15, 2.15, 0] },
    spoon: { from: [-1.5, 2.8, 8], at: [-2.2, 2.15, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'split', options: SHOW },
    volts: { label: 'Voltage', min: 0, max: 12, step: 0.1, value: 6, unit: 'V', digits: 1, when: (p) => p.mode === 'split' },
    acid: { label: 'A little acid in the water', value: true, when: (p) => p.mode === 'split' },
    speed: { label: 'Speed', min: 0, max: 160, step: 5, value: 90, unit: 'km/h', when: (p) => p.mode === 'car' },
    air: { label: 'Air reaches the cells', value: true, when: (p) => p.mode === 'car' },
    amps: { label: 'Current', min: 0, max: 2, step: 0.1, value: 1, unit: 'A', digits: 1, when: (p) => p.mode === 'silver' },
    minutes: { label: 'Time in the bath', min: 0, max: 60, step: 0.5, value: 0, unit: 'min', digits: 0, when: (p) => p.mode === 'silver' },
  },
  actions: { again: { label: 'Start again', primary: true } },
  readouts: { a: 'Current', b: { split: 'Made so far', car: 'Drips', silver: 'On the spoon' }, c: { split: 'Compare', car: 'Uses', silver: 'Layer' }, d: { split: 'Time', car: 'Power', silver: 'Atoms' } },
  notes: {
    left: { title: 'Hydrogen', text: 'It collects under the tap and pushes the water down into the glass bulb in the middle.' },
    lensPlus: { title: 'Plus side, enlarged', text: 'Water molecules give up electrons here and fall apart. Red is oxygen, white is hydrogen.' },
    stackAt: { title: 'The fuel cells', text: 'A pile of 330 thin cells. Each gives less than one volt, so they are connected in a row.' },
    tankAt: { title: 'Hydrogen tank', text: 'About five kilograms of gas, squeezed to 700 times the pressure of the air around you.' },
    spoonAt: { title: 'The spoon', text: 'Copper with a wire to the minus pole. Silver arrives from every side.' },
    barAt: { title: 'Silver bar', text: 'It slowly dissolves and replaces the silver that the bath gives to the spoon.' },
  },
  anchors: ['right', 'lensMinus', 'proton', 'reservoir', 'meter', 'meter2', 'membrane', 'wireTop', 'waterOut', 'motorAt', 'airIn', 'atomsAt', 'ion', 'oxygenIn'],
  chart: { height: 132, label: 'Gas volumes over time, voltage of a fuel cell against current, or thickness of the silver over time' },

  build(s) {
    const { p } = s, scenes = { split: split(s), car: hydrogenCar(s), silver: silverBath(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); } },
      act: { again() { if (p.mode === 'silver') s.set('minutes', 0); scenes[p.mode].start(true); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

/** Balls handed out anew in every frame: begin(), put(x, y, z, r, colour) …, end(). */
function dots(s, parent, n, opts) {
  const m = s.many('ball', n, 'white', { r: 1, seg: 4, rough: 0.45, ...opts }), was = [], tones = {}; parent.add(m.mesh); let k = 0;
  return {
    begin() { k = 0; },
    put(x, y, z, r, name) { if (k >= n || r <= 0.002) return; m.at(k, x, y, z, r); if (was[k] !== name) { was[k] = name; m.tint(k, tones[name] ??= s.tone(name)); } k++; },
    end() { m.show(k); m.done(); },
  };
}
const RED = ATOM.O[0], WHITE = ATOM.H[0], ION = '#f08a3c', SPARK = '#f2c230';
/** A water molecule: its oxygen at x, y, z; the hydrogen legs point along `a`. */
function h2o(d, x, y, z, a, k = 1) { d.put(x, y, z, 0.15 * k, RED); for (const o of [-0.91, 0.91]) d.put(x + Math.cos(a + o) * 0.17 * k, y + Math.sin(a + o) * 0.17 * k, z, 0.095 * k, WHITE); }

/** Magnifying glass over a point of the scene: returns the group to draw in (its centre is 0, 0, 0). */
function lens(s, root, at, r, from) {
  const g = s.group(); g.position.set(...at); root.add(g);
  g.add(s.disc(r, s.c.dark ? '#2d4149' : '#dcebee', { rot: [0, 0, 0], at: [0, 0, -0.34], plain: true }), s.ring(r + 0.03, 0.06, 'gold', { cast: false }));
  const d = [from[0] - at[0], from[1] - at[1]], len = Math.hypot(...d), a = Math.atan2(d[1], d[0]), b = Math.acos(clamp(r / len, 0, 1));
  for (const k of [-1, 1]) g.add(s.tube([[Math.cos(a + k * b) * r, Math.sin(a + k * b) * r, 0], [d[0], d[1], from[2] - at[2]]], 0.012, 'gold', { cast: false, seg: 2 }));
  g.r = r;
  g.fade = (x, y) => sm((r - 0.12 - Math.hypot(x, y)) / 0.16);
  return g;
}

/** Electrons on their way through a wire: .run(dt, speed). */
function electrons(s, parent, points, n) {
  const curve = new s.THREE.CatmullRomCurve3(points.map((q) => new s.THREE.Vector3(...q)), false, 'catmullrom', 0.5), P = curve.getSpacedPoints(160), m = s.many('ball', n, SPARK, { r: 0.075, seg: 3, glow: 0.35, cast: false }); parent.add(m.mesh);
  let u = 0;
  return { run(dt, speed) { u = (u + dt * speed) % 1; for (let i = 0; i < n; i++) { const w = ((u + i / n) % 1) * 160, k = Math.floor(w), a = P[k], b = P[Math.min(160, k + 1)]; m.at(i, lerp(a.x, b.x, w - k), lerp(a.y, b.y, w - k), lerp(a.z, b.z, w - k), speed ? 1 : 0.6); } m.done(); } };
}

/** Bench power supply with a pointer; sockets: black (minus) on the left, red (plus) on the right. */
function supply(s) {
  const g = s.group(), front = 0.62, dial = meter(s, { r: 0.5, stand: false, red: null }); dial.position.set(-0.32, 0.98, front + 0.05);
  g.add(s.box(2.2, 1.5, 1.2, 'deep', { r: 0.07, at: [0, 0.83, 0] }), s.box(2.02, 1.32, 0.05, 'white', { r: 0.02, at: [0, 0.83, front - 0.01], rough: 0.55 }));
  for (const x of [-0.8, 0.8]) for (const z of [-0.4, 0.4]) g.add(s.cyl(0.09, 0.09, 'black', { at: [x, 0.045, z] }));
  g.add(s.tube([[-0.55, 1.58, 0], [-0.5, 1.82, 0], [0.5, 1.82, 0], [0.55, 1.58, 0]], 0.045, 'black', { tension: 0.2 }));
  g.add(dial);
  for (const y of [1.18, 0.78]) g.add(s.cyl(0.15, 0.14, 'black', { at: [0.62, y, front + 0.06], rot: [Math.PI / 2, 0, 0] }), s.box(0.03, 0.12, 0.02, 'white', { at: [0.62, y + 0.05, front + 0.14], r: 0 }));
  for (const [x, name] of [[-0.55, 'black'], [0.55, 'red']]) g.add(s.cyl(0.1, 0.12, name, { at: [x, 0.32, front + 0.05], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.045, 0.2, 'gold', { at: [x, 0.32, front + 0.09], rot: [Math.PI / 2, 0, 0] }));
  g.needle = (v) => dial.set(clamp(v, 0, 1));
  return g;
}
const wire = (s, points, name) => s.tube(points, 0.045, name, { seg: 90 });

// ---------- 1. splitting water ----------

function split(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4);
  // One unit is 3.6 cm. The scale of a side tube runs from 0 ml at y = 6 down to 50 ml.
  const X = 1.35, R = 0.3, TOP = 6, ML = 0.074, FULL = 50, FOOT = 1.35;
  root.add(table(s, { w: 13, d: 5, h: 0.16, y: 0, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root);
  const glass = { opacity: 0.2, cast: false };
  root.add(s.box(3.6, 0.16, 1.7, 'iron', { r: 0.05, at: [0, 0.08, -0.6] }), s.cyl(0.07, 7.2, 'steel', { at: [0, 3.7, -1.15] }));
  for (const y of [2.9, 5]) { root.add(s.cyl(0.055, X * 2, 'steel', { rot: [0, 0, Math.PI / 2], at: [0, y, -1.02] }), s.box(0.24, 0.24, 0.3, 'iron', { at: [0, y, -1.1] })); for (const x of [-X, X]) root.add(s.cyl(0.045, 0.7, 'steel', { rot: [Math.PI / 2, 0, 0], at: [x, y, -0.68] }), s.ring(R + 0.07, 0.045, 'iron', { rot: [Math.PI / 2, 0, 0], at: [x, y, 0] })); }
  const tubes = [-1, 1].map((k) => {
    const g = s.group(); g.position.x = k * X; root.add(g);
    g.add(s.lathe([[R + 0.03, FOOT - 0.05], [R + 0.03, TOP], [R - 0.02, TOP + 0.12], [0.09, TOP + 0.34], [0.07, TOP + 0.5]], 'glass', glass), s.lathe([[0.07, TOP + 0.62], [0.05, TOP + 0.95], [0.035, TOP + 1.1]], 'glass', { opacity: 0.35, cast: false }));
    const tap = s.group(s.cyl(0.13, 0.36, 'glass', { rot: [Math.PI / 2, 0, 0], opacity: 0.4 }), s.cyl(0.075, 0.5, 'accent', { rot: [Math.PI / 2, 0, 0] }), s.capsule(0.05, 0.26, 'accent', { rot: [0, 0, Math.PI / 2], at: [0, 0, 0.28] })); tap.position.y = TOP + 0.55; g.add(tap);
    g.add(s.cyl(R - 0.02, 0.36, 'brick', { top: R + 0.01, at: [0, FOOT - 0.18, 0], rough: 0.85 }), s.cyl(0.02, 0.9, 'steel', { at: [0, FOOT - 0.05, 0], seg: 10 }), s.box(0.34, 0.8, 0.025, 'steel', { r: 0.008, at: [0, FOOT + 0.72, 0] }));
    const liquid = s.cyl(R - 0.01, 1, 'water', { opacity: 0.34, cast: false }); g.add(liquid);
    g.fill = (ml) => { const y = TOP - ml * ML; liquid.scale.y = y - FOOT; liquid.position.y = (y + FOOT) / 2; return y; };
    return g;
  });
  // Lines every 2 ml, longer ones every 10 ml: bent around the glass like the printed ones.
  for (const [every, arc] of [[2, 0.7], [10, 1.5]]) {
    const n = FULL / every + 1, geo = new THREE.TorusGeometry(R + 0.036, 0.009, 5, 14, arc); geo.rotateX(-Math.PI / 2); geo.rotateY(-arc / 2 - Math.PI / 2);
    const m = s.many(geo, n * 2, s.c.dark ? 'white' : 'black', { cast: false }); root.add(m.mesh);
    for (let i = 0; i < n * 2; i++) m.at(i, i < n ? -X : X, TOP - (i % n) * every * ML, 0); m.done();
  }
  // The middle: a tube with an open bulb that takes the water the gases push out.
  root.add(s.lathe([[0.001, FOOT + 0.02], [0.16, FOOT + 0.07], [0.21, FOOT + 0.2], [0.21, 5.3], [0.36, 5.52], [0.72, 5.78], [0.81, 6], [0.81, 7.2], [0.86, 7.26]], 'glass', glass));
  root.add(s.cyl(0.17, X * 2 - 0.5, 'glass', { open: true, rot: [0, 0, Math.PI / 2], at: [0, FOOT + 0.42, 0], ...glass, side: 'double' }), s.cyl(0.14, X * 2 - 0.4, 'water', { rot: [0, 0, Math.PI / 2], at: [0, FOOT + 0.42, 0], opacity: 0.34, cast: false }));
  root.add(s.lathe([[0.001, FOOT + 0.06], [0.18, FOOT + 0.2], [0.18, 5.32], [0.34, 5.54], [0.7, 5.8], [0.78, 6]], 'water', { opacity: 0.34, cast: false }));
  const pool = s.cyl(0.78, 1, 'water', { opacity: 0.34, cast: false }); root.add(pool);
  const box = supply(s); box.position.set(4.35, 0, -0.4); root.add(box);
  // Acid bottle and a beaker, as they stand about on a lab bench.
  const flask = vessel(s, { kind: 'bottle', r: 0.55, h: 1.35, level: 0.5, liquid: 'ice' }); flask.position.set(-4.6, 0, -0.7); root.add(flask, s.cyl(0.2, 0.24, 'blue', { at: [-4.6, 1.42, -0.7] }));
  const cup = vessel(s, { kind: 'beaker', r: 0.42, h: 0.95, level: 0.45 }); cup.position.set(-3.3, 0, -0.2); root.add(cup);
  // Electrons run from the plus plate through the wires to the minus plate.
  const red = [[X, 0.95, 0], [X, 0.62, 0.1], [X + 0.55, 0.2, 0.7], [3.4, 0.09, 1.25], [4.7, 0.12, 1.1], [4.9, 0.32, 0.55]], black = [[3.8, 0.32, 0.55], [3.7, 0.12, 0.95], [2.6, 0.07, 1.5], [0.2, 0.07, 1.75], [-X + 0.15, 0.2, 1.1], [-X, 0.62, 0.15], [-X, 0.95, 0]];
  root.add(wire(s, red, 'red'), wire(s, black, 'black')); const run = [electrons(s, root, red, 9), electrons(s, root, black, 16)];
  // Bubbles: each stands for the same amount of gas, so there are twice as many on the left.
  const NB = s.low ? 240 : 420, bubbles = s.many('ball', NB, 'white', { r: 0.055, seg: 2, rough: 0.15, cast: false }), B = Array.from({ length: NB }, () => ({ on: false })); root.add(bubbles.mesh);
  const ions = dots(s, root, 22, { cast: false }), I0 = Array.from({ length: 22 }, () => [rand(), rand.range(-0.08, 0.08), rand.range(-0.08, 0.08), rand.range(0.8, 1.2)]);
  // Enlarged: the surface of each plate.
  const L = [lens(s, root, [-4.15, 4.35, 0.3], 1.55, [-X - 0.15, FOOT + 0.75, 0.05]), lens(s, root, [4.15, 4.35, 0.3], 1.55, [X + 0.15, FOOT + 0.75, 0.05])];
  const metal = L.map((g) => { const m = s.many('ball', 40, 'steel', { r: 0.17, metal: 0.55, rough: 0.35 }); g.add(m.mesh); let k = 0; for (let r = 0; r < 3; r++) for (let i = -5; i <= 5; i++) { const x = (i + (r % 2) * 0.5) * 0.33, y = -0.93 - r * 0.29; if (Math.hypot(x, y) < g.r - 0.14 && k < 40) m.at(k++, x, y, -0.05); } m.show(k); m.done(); return m; });
  const mol = L.map((g) => dots(s, g, 130)), sea = Array.from({ length: 13 }, () => [rand.range(-1.25, 1.25), rand.range(-0.35, 1.3), rand() * TAU, rand.range(0.5, 1.2)]).filter(([x, y]) => Math.hypot(x, y) < 1.3);
  const names = [s.label('hydrogen', () => root.visible && [-X - 0.36, TOP + 0.05, 0.1], { side: 'left' }), s.label('oxygen', () => root.visible && [X + 0.36, TOP + 0.05, 0.1], { side: 'right' })];
  s.label('−', () => root.visible && [-X - 0.35, FOOT - 0.25, 0.2], { side: 'left' }); s.label('+', () => root.visible && [X + 0.35, FOOT - 0.25, 0.2], { side: 'right', tone: 'hot' });
  let q = 0, sec = 0, owed = [0, 0], turn = 0, clock = 1, now = 0, y1 = TOP, y2 = TOP, hist = [[0, 0]];
  const vol = () => [(q / (2 * F)) * MOL, (q / (4 * F)) * MOL], proton = [0, FOOT + 0.42, 0];
  s.anchor('left', () => root.visible && [-X, Math.min(TOP - 0.1, (TOP + y1) / 2), 0.3]); s.anchor('right', () => root.visible && [X, Math.min(TOP - 0.1, (TOP + y2) / 2), 0.3]); s.anchor('reservoir', () => root.visible && [0.2, 6.35, 0.75]);
  s.anchor('lensMinus', () => root.visible && [-4.15, 3.75, 0.5]); s.anchor('lensPlus', () => root.visible && [4.15, 3.85, 0.5]); s.anchor('proton', () => root.visible && proton); s.anchor('meter', () => root.visible && [4.03, 1.05, 0.3]);

  function minusSide(d, u, on) { // two hydrogen ions take an electron each, pair up and leave
    for (let k = 0; k < 3; k++) {
      const v = (u + k / 3) % 1, x0 = (k - 1) * 0.72, come = seg(v, 0, 0.36), pair = seg(v, 0.46, 0.6), up = Math.max(0, v - 0.6) / 0.4;
      if (!on) { for (const i of [-1, 1]) d.put(x0 + i * 0.3, 0.35 + 0.1 * i, 0, 0.095, ION); continue; }
      for (const i of [-1, 1]) {
        const x = lerp(x0 + 0.55 + i * 0.25, x0 + i * lerp(0.2, 0.085, pair), come) + up * up * 0.2, y = lerp(0.75 + i * 0.12, -0.66, come) + up * (1.6 + up * 0.5);
        d.put(x, y, 0.08, (v > 0.4 ? 0.125 : 0.1) * L[0].fade(x, y) * Math.min(1, v * 9), v > 0.4 ? WHITE : ION);
        const e = seg(v, 0.2, 0.4); if (v < 0.4) d.put(x0 + i * 0.2, lerp(-1.15, -0.72, e), 0.16, 0.055 * Math.min(1, v * 9), SPARK);
      }
    }
  }
  function plusSide(d, u, on) { // two water molecules lose four electrons; the oxygens pair up, four hydrogen ions swim off
    for (let k = 0; k < 3; k++) {
      const v = (u + k / 3) % 1, x0 = (k - 1) * 0.78, come = seg(v, 0, 0.3), off = seg(v, 0.4, 0.85), pair = seg(v, 0.42, 0.58), up = Math.max(0, v - 0.6) / 0.4;
      for (const i of [-1, 1]) {
        const x = lerp(x0 + i * 0.35, x0 + i * lerp(0.24, 0.135, pair), come) - up * up * 0.1, y = lerp(0.9, -0.58, on ? come : 0.2) + up * (1.6 + up * 0.4), z = 0.08, a = i < 0 ? 2 : 1.14, show = Math.min(1, v * 9) || (on ? 0 : 1);
        d.put(x, y, z, 0.15 * L[1].fade(x, y) * (on ? show : 1), RED);
        for (const o of [-0.91, 0.91]) { const hx = lerp(x + Math.cos(a + o) * 0.17, x0 - 0.75 - 0.5 * (o > 0 ? 1 : 0), on ? off : 0), hy = lerp(y + Math.sin(a + o) * 0.17, 0.1 + 0.45 * i + o * 0.5, on ? off : 0); d.put(hx, hy, z + 0.02, 0.095 * L[1].fade(hx, hy) * (on ? show * (1 - seg(v, 0.8, 0.95)) : 1), on && v > 0.4 ? ION : WHITE); }
        if (on) for (const o of [-0.09, 0.09]) { const e = seg(v, 0.32, 0.56); if (v > 0.3 && v < 0.58) d.put(x0 + i * 0.24 + o, lerp(-0.6, -1.2, e), 0.18, 0.055, SPARK); }
      }
    }
  }
  return {
    root,
    start(fresh) { if (!fresh && q) return; q = 0; sec = 0; hist = [[0, 0]]; B.forEach((b) => { b.on = false; }); },
    update(dt, t) {
      const [a0] = vol(), stop = a0 >= FULL, I = stop ? 0 : amps(p.volts, p.acid ? RES.yes : RES.no), hour = dt * 60; // a second here is a minute at the bench
      now += (I - now) * Math.min(1, dt * 5);
      if (!stop) { q += I * hour; sec += I > 0 || q ? hour : 0; }
      const [vh, vo] = vol(), on = I > 0.002, pace = Math.sqrt(I / 0.6);
      y1 = tubes[0].fill(Math.min(FULL, vh)); y2 = tubes[1].fill(Math.min(FULL, vo));
      const rise = ((vh + vo) * ML * R * R) / (0.78 * 0.78), lvl = 6.18 + rise; pool.scale.y = lvl - 6; pool.position.y = (lvl + 6) / 2;
      box.needle(now); for (const r of run) r.run(dt, on ? 0.09 + 0.13 * pace : 0);
      // One bubble per 0.04 ml.
      owed[0] += (I * hour * MOL) / (2 * F) / 0.04; owed[1] += (I * hour * MOL) / (4 * F) / 0.04;
      for (const b of B) {
        if (!b.on) { const k = owed[0] >= 1 ? 0 : owed[1] >= 1 ? 1 : -1; if (k < 0) continue; owed[k] -= 1; b.on = true; b.k = k; b.x = rand.range(-0.17, 0.17); b.z = rand() < 0.5 ? 0.04 : -0.04; b.y = FOOT + rand.range(0.35, 1.1); b.v = rand.range(1.9, 2.7); b.w = rand() * 6; }
        b.y += b.v * dt; b.z += Math.sign(b.z) * dt * 0.05 * (Math.abs(b.z) < 0.18);
      }
      if (owed[0] > 30) owed = [0, 0];
      B.forEach((b, i) => { if (b.on && b.y > (b.k ? y2 : y1) - 0.03) b.on = false; if (b.on) bubbles.at(i, (b.k ? X : -X) + b.x + Math.sin(b.y * 5 + b.w) * 0.03, b.y, b.z, 1); else bubbles.hide(i); }); bubbles.done();
      ions.begin();
      I0.forEach(([u, a, b, v], i) => { const w = 1 - ((u + t * 0.05 * v * (on ? pace : 0)) % 1), x = lerp(-X, X, w), lift = Math.max(0, (Math.abs(x) - X + 0.18) / 0.18) * 0.4; const y = FOOT + 0.42 + a + lift; if (!p.acid && i % 11) return; ions.put(x, y + Math.sin(t * 2 + i) * 0.015, b, 0.05, ION); if (i === 5) { proton[0] = x; proton[1] = y; proton[2] = b; } }); ions.end();
      turn = (turn + dt * (on ? 0.1 + 0.2 * pace : 0)) % 6;
      mol.forEach((d, k) => { d.begin(); sea.forEach(([x, y, a, v], i) => h2o(d, x + Math.sin(t * 0.7 * v + i) * 0.06, y + Math.cos(t * 0.6 * v + i) * 0.06, -0.17, a + Math.sin(t * 0.5 + i) * 0.4, 0.78)); if (k) plusSide(d, (turn / 2) % 1, on); else minusSide(d, turn % 1, on); d.end(); });
      if ((clock += dt) < 0.1) return; clock = 0;
      if (hist.length < 900 && sec / 60 > hist.at(-1)[0] + 0.15) hist.push([sec / 60, vh]);
      names[0].set(vh > 0.05 ? `hydrogen ${fmt(vh, 0)} ml` : 'hydrogen'); names[1].set(vo > 0.05 ? `oxygen ${fmt(vo, 0)} ml` : 'oxygen');
      s.read('a', I > 0.002 ? `${fmt(I, 2)} A` : I > 0 ? 'Almost none' : 'None'); s.read('b', `${fmt(vh, 1)} ml hydrogen, ${fmt(vo, 1)} ml oxygen`); s.read('c', q ? 'Twice as much hydrogen as oxygen' : 'No gas yet'); s.read('d', stop ? 'Over: the left tube is full. “Start again” empties it' : p.volts <= 1.23 ? 'However long: below 1.23 V nothing happens' : !p.acid ? 'For ever: pure water hardly conducts' : `${fmt(sec / 60, 0)} minutes at the bench`);
    },
    chart(ctx, w, h, c) {
      const T = Math.max(20, Math.ceil((sec / 60) / 10) * 10 + 5), { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 150, h: h - 38, xmin: 0, xmax: T, ymin: 0, ymax: 50, grid: 5, c, xlabel: `${fmt(T, 0)} minutes`, series: [{ data: hist, color: c.physics, width: 2.6 }, { data: hist.map(([x, y]) => [x, y / 2]), color: c.hot, width: 2.6 }] });
      label(ctx, '50 ml', 40, my(50) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      const [x, y] = hist.at(-1); if (!q) return; label(ctx, 'hydrogen', mx(x) + 8, Math.min(my(y) + 4, my(0) - 18), { color: c.physics, size: 12 }); label(ctx, 'oxygen', mx(x) + 8, my(y / 2) + 4, { color: c.hot, size: 12 });
    },
  };
}

// ---------- 2. the hydrogen car ----------

/** Smooth line through the rows of a table that never overshoots them (cubic with limited slopes). */
const at = (list, x) => {
  let i = 1; while (i < list.length - 1 && list[i][0] < x) i++;
  const a = list[i - 1], b = list[i], h = b[0] - a[0], u = clamp((x - a[0]) / h, 0, 1), slope = (p, q, k) => (q[k] - p[k]) / (q[0] - p[0]);
  const tan = (j, k) => { if (!j || j === list.length - 1) return slope(list[Math.max(0, j - 1)], list[Math.max(1, j)], k); const p = slope(list[j - 1], list[j], k), q = slope(list[j], list[j + 1], k); return p * q <= 0 ? 0 : (2 * p * q) / (p + q); };
  return a.map((v, k) => { if (!k) return x; const m0 = tan(i - 1, k) * h, m1 = tan(i, k) * h, c = u * u * (3 - 2 * u); return v * (1 - c) + b[k] * c + m0 * u * (1 - u) ** 2 - m1 * u * u * (1 - u); });
};
// Along the car: x, floor, belt line, roof, half width. One unit is 0.8 m.
const BODY = [[-3.12, 0.66, 0.92, 0.92, 0.72], [-3, 0.52, 1.1, 1.1, 0.92], [-2.55, 0.42, 1.2, 1.22, 1.08], [-1.95, 0.36, 1.2, 1.5, 1.15], [-1.2, 0.34, 1.18, 1.76, 1.17], [-0.35, 0.34, 1.15, 1.86, 1.17], [0.45, 0.34, 1.12, 1.76, 1.17], [1.15, 0.34, 1.08, 1.4, 1.16], [1.75, 0.35, 1.02, 1.06, 1.14], [2.5, 0.4, 0.9, 0.92, 1.03], [2.95, 0.5, 0.74, 0.75, 0.84], [3.14, 0.6, 0.64, 0.65, 0.6]];

/** One half of the body, side −1 (far) or 1 (near): paint and glass. */
function halfBody(s, side) {
  const { THREE } = s, NX = 72, M = 27, P = [], paint = [], glass = [];
  for (let i = 0; i <= NX; i++) {
    const x = lerp(-3.12, 3.14, i / NX), [, y0, y1, y2, w] = at(BODY, x), hood = y2 - y1 < 0.1, up = hood ? 0.05 : 0;
    const pts = [[y0, 0], [y0, 0.8 * w], [y0 + 0.07, 0.95 * w], [lerp(y0, y1, 0.35), w], [lerp(y0, y1, 0.78), w], [y1, 0.965 * w], [lerp(y1, y2, 0.5) + up * 0.6, (hood ? 0.86 : 0.86) * w], [y2 - (hood ? -up : 0.05), 0.75 * w], [y2 + up, 0.58 * w], [y2 + up * 1.3, 0]];
    const line = new THREE.CatmullRomCurve3(pts.map(([y, z]) => new THREE.Vector3(x, y, z * side)), false, 'catmullrom', 0.35);
    for (let j = 0; j <= M; j++) P.push(...line.getPoint(j / M).toArray());
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < M; j++) {
    const x = lerp(-3.12, 3.14, (i + 0.5) / NX), u = (j + 0.5) / 3, tall = at(BODY, x)[3] - at(BODY, x)[2] > 0.13, a = i * (M + 1) + j, q = [a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1];
    const post = Math.abs(x + 0.42) < 0.07 || Math.abs(x + 1.62) < 0.09, screen = (x > 0.72 && x < 1.62) || (x < -1.85 && x > -2.4);
    (tall && ((u > 5.2 && u < 6.9 && !post) || (screen && u > 5.2)) ? glass : paint).push(...(side > 0 ? [q[0], q[2], q[1], q[3], q[5], q[4]] : q));
  }
  return [paint, glass].map((index) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(paint.concat(glass)); g.computeVertexNormals(); g.setIndex(index); return g; });
}

function hydrogenCar(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(9), WX = 1.92;
  // Road and roadside.
  root.add(s.box(15, 0.3, 3.7, '#6d6c6a', { tex: 'concrete', at: [0, -0.15, 0], r: 0.02 }), s.box(15, 0.34, 2.6, 'grass', { at: [0, -0.16, -3.1], r: 0.02 }), s.box(15, 0.34, 1.1, 'grass', { at: [0, -0.16, 2.35], r: 0.02 }));
  s.add(s.ground(-0.34), undefined, undefined, undefined, root);
  const dash = s.many(new s.THREE.BoxGeometry(1.3, 0.02, 0.13), 6, 'white', { rough: 0.8, cast: false }), posts = s.many(new s.THREE.BoxGeometry(0.1, 0.62, 0.1), 5, 'white', { rough: 0.6 }); root.add(dash.mesh, posts.mesh);
  const trees = [[-5.2, -3, 2.1, 'round', 1], [0.2, -3.7, 1.7, 'pine', 2], [4.9, -3.2, 2.3, 'round', 3]].map(([x, z, h, kind, seed]) => { const g = tree(s, { h, kind, seed }); g.position.set(x, 0.01, z); g.x0 = x; root.add(g); return g; });
  // Far half of the body in paint, near half as a ghost, cut edges in white.
  const car = s.group(); root.add(car);
  const [pf, gf] = halfBody(s, -1), [pn, gn] = halfBody(s, 1);
  car.add(s.mesh(pf, 'blue', { rough: 0.3, metal: 0.2 }), s.mesh(pf.clone(), 'bone', { side: 'back', rough: 0.8, cast: false }), s.mesh(gf, 'glass', { side: 'double', opacity: 0.45, cast: false }), s.mesh(pn, 'blue', { opacity: 0.1, cast: false }), s.mesh(gn, 'glass', { opacity: 0.08, cast: false }));
  const edge = (k, dy) => s.tube(Array.from({ length: 34 }, (_, i) => { const b = at(BODY, lerp(-3.11, 3.13, i / 33)); return [b[0], k ? b[3] + (b[3] - b[2] < 0.1 ? 0.065 : 0) : b[1], dy]; }), 0.028, 'white', { seg: 150 }); car.add(edge(1, 0), edge(0, 0));
  car.add(s.box(4.9, 0.07, 1.9, 'iron', { r: 0.03, at: [0, 0.4, -0.05] }));
  // Wheels.
  const wheels = []; for (const x of [-WX, WX]) for (const z of [-0.98, 1.02]) {
    const g = s.group(s.lathe([[0.27, -0.13], [0.4, -0.14], [0.45, -0.1], [0.46, 0], [0.45, 0.1], [0.4, 0.14], [0.27, 0.13]], '#2c2c2e', { rot: [Math.PI / 2, 0, 0], rough: 0.85 }), s.cyl(0.275, 0.2, 'steel', { rot: [Math.PI / 2, 0, 0], open: true, side: 'double' }), s.cyl(0.075, 0.24, 'steel', { rot: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; g.add(s.box(0.075, 0.24, 0.05, 'steel', { at: [Math.cos(a) * 0.16, Math.sin(a) * 0.16, z > 0 ? 0.07 : -0.07], rot: [0, 0, a - Math.PI / 2] })); }
    g.position.set(x, 0.46, z); car.add(g); wheels.push(g);
  }
  // Seats, steering wheel, dashboard.
  const seat = [{ limb: [[0, 0.12, -0.2], [0, 0.12, 0.2]], r: 0.13, flat: [1.9, 0.7, 1] }, { limb: [[-0.27, 0.22, -0.16], [-0.42, 0.72, -0.13]], r: 0.12, flat: [0.75, 1, 1] }, { limb: [[-0.27, 0.22, 0.16], [-0.42, 0.72, 0.13]], r: 0.12, flat: [0.75, 1, 1] }, { ball: [-0.46, 0.97, 0], r: [0.07, 0.1, 0.14] }];
  for (const [x, z] of [[0.35, -0.52], [-0.95, -0.52]]) { const g = s.sculpt(seat, 'bone', { cell: 0.035, melt: 0.09, tex: 'fabric' }); g.position.set(x, 0.55, z); car.add(g); }
  car.add(s.box(0.34, 0.24, 1, 'black', { r: 0.08, at: [1.12, 0.98, -0.55] }), s.ring(0.17, 0.022, 'black', { at: [0.86, 1.1, -0.52], rot: [0, 1.15, 0] }));
  // Two tanks, wound from carbon fibre; valves at the end.
  const tank = (l, r) => { const g = s.group(s.lathe([[0.001, -l / 2], [r * 0.3, -l / 2 + 0.01], [r * 0.75, -l / 2 + r * 0.32], [r, -l / 2 + r * 0.85], [r, l / 2 - r * 0.85], [r * 0.75, l / 2 - r * 0.32], [r * 0.3, l / 2 - 0.01], [0.001, l / 2]], 'yellow', { rough: 0.42, side: undefined }), s.cyl(r * 0.26, 0.16, 'steel', { at: [0, l / 2 + 0.04, 0] })); for (const k of [-0.24, 0.24]) g.add(s.cyl(r + 0.012, 0.07, 'black', { at: [0, k * l, 0] })); return g; };
  const long = tank(1.95, 0.21), wide = tank(1.35, 0.26); long.rotation.z = -Math.PI / 2; long.position.set(0.02, 0.65, 0.24); wide.rotation.x = Math.PI / 2; wide.position.set(-1.56, 0.86, -0.1); car.add(long, wide);
  // Fuel-cell stack: many thin plates between two end plates.
  const S0 = [1.38, 0.82, -0.12], plates = s.many(new s.THREE.BoxGeometry(0.026, 0.44, 0.82), 30, 'iron', { rough: 0.4 }); car.add(plates.mesh);
  for (let i = 0; i < 30; i++) plates.at(i, S0[0] + i * 0.034, S0[1], S0[2], 1).tint(i, s.tone(i % 2 ? '#3f4448' : '#a9b4ba')); plates.done();
  for (const x of [-0.05, 30 * 0.034 + 0.015]) car.add(s.box(0.07, 0.52, 0.9, 'copper', { at: [S0[0] + x, S0[1], S0[2]] }));
  for (const y of [-0.21, 0.21]) for (const z of [-0.36, 0.36]) car.add(s.cyl(0.018, 1.2, 'steel', { rot: [0, 0, Math.PI / 2], at: [S0[0] + 0.49, S0[1] + y * 1.05, S0[2] + z * 1.13], seg: 8 }));
  // Motor on the rear axle, its copper coils showing; a small battery behind.
  const rotor = s.group(s.cyl(0.05, 1.8, 'steel', { rot: [Math.PI / 2, 0, 0] })); rotor.position.set(-WX, 0.46, 0); car.add(rotor);
  car.add(s.cyl(0.3, 0.5, 'zinc', { rot: [Math.PI / 2, 0, 0], at: [-WX, 0.52, -0.12] }), s.ring(0.21, 0.075, 'copper', { at: [-WX, 0.52, 0.15] })); for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14; car.add(s.box(0.05, 0.05, 0.46, 'steel', { at: [-WX + Math.cos(a) * 0.31, 0.52 + Math.sin(a) * 0.31, -0.12], r: 0 })); }
  car.add(s.box(0.55, 0.26, 0.8, 'green', { r: 0.04, at: [-2.4, 0.86, -0.25] }));
  // Pipes and the orange cable.
  car.add(s.tube([[-1.56, 0.86, 0.68], [-1.3, 0.72, 0.62], [-0.98, 0.65, 0.45], [-0.95, 0.65, 0.3]], 0.03, 'yellow'), s.tube([[1.08, 0.65, 0.24], [1.2, 0.68, 0.24], [1.3, 0.72, 0.2]], 0.03, 'yellow'));
  const hv = [[1.4, 1.1, 0.2], [1.15, 1.02, 0.46], [0.9, 0.62, 0.55], [-1, 0.52, 0.58], [-1.5, 0.52, 0.5], [-1.75, 0.6, 0.3]]; car.add(s.tube(hv, 0.042, 'orange', { seg: 90 })); const flow = electrons(s, car, hv, 14);
  const OUT = [-0.62, 0.3, 0.62]; car.add(s.tube([[1.5, 0.58, 0.28], [1.2, 0.5, 0.75], [0.6, 0.47, 0.8], [-0.4, 0.45, 0.72], [-0.6, 0.4, 0.64], [OUT[0], 0.28, OUT[2]]], 0.04, 'blue', { seg: 60 }));
  const drops = s.many('ball', 40, 'water', { r: 0.045, rough: 0.1 }), D = Array.from({ length: 40 }, () => ({ on: false })); root.add(drops.mesh);
  const breeze = [0.68, 0.82].map((y, i) => { const a = s.arrow('cold', { r: 0.045 }); root.add(a); a.y0 = y; a.z0 = 0.1 - i * 0.5; return a; });
  // One cell, enlarged and seen from the side: plate with channels, membrane, plate.
  const C = lens(s, root, [0.9, 4.45, 0.2], 1.78, [1.85, 1.1, 0]);
  for (const k of [-1, 1]) {
    C.add(s.extrude([[0, -1], [0, 1], [0.42, 1], [0.42, 0.78], [0.2, 0.78], [0.2, 0.36], [0.42, 0.36], [0.42, 0.21], [0.2, 0.21], [0.2, -0.21], [0.42, -0.21], [0.42, -0.36], [0.2, -0.36], [0.2, -0.78], [0.42, -0.78], [0.42, -1]].map(([x, y]) => [k * (x - 1.16), y]), 0.4, '#4a4d50', { at: [0, 0, -0.08], bevel: 0.012, rough: 0.6 }));
    const cat = s.many('ball', 70, '#3a3b3d', { r: 0.055, seg: 2, cast: false }); C.add(cat.mesh); for (let i = 0; i < 70; i++) { cat.at(i, k * (0.41 + rand() * 0.15), -0.98 + (i / 69) * 1.96, rand.range(-0.2, 0.1), rand.range(0.7, 1.2)); if (i % 3 === 0) cat.tint(i, s.tone('#d5dade')); } cat.done();
  }
  C.add(s.box(0.68, 2, 0.34, 'fat', { opacity: 0.42, at: [0, 0, -0.08], cast: false }));
  const loop = [[-1.16, 0.9, 0], [-1.12, 1.18, 0], [-0.6, 1.42, 0.02], [0.6, 1.42, 0.02], [1.12, 1.18, 0], [1.16, 0.9, 0]]; C.add(s.tube(loop, 0.04, 'orange', { seg: 60, cast: false })); const curve = new s.THREE.CatmullRomCurve3(loop.map((q) => new s.THREE.Vector3(...q))).getSpacedPoints(80);
  C.add(s.cyl(0.17, 0.14, 'zinc', { at: [0, 1.4, 0.08], rot: [Math.PI / 2, 0, 0] })); const fan = s.group(...[0, 1, 2].map((i) => s.box(0.05, 0.22, 0.03, 'copper', { at: [Math.cos(i * 2.09) * 0.07, Math.sin(i * 2.09) * 0.07, 0], rot: [0, 0, i * 2.09 - 1.57] }))); fan.position.set(0, 1.4, 0.18); C.add(fan);
  const d = dots(s, C, 190, { cast: false });
  const gas = Array.from({ length: 7 }, (_, i) => ({ y: 0.95 - i * 0.27, x: -0.8, a: rand() * 6, w: rand.range(0.7, 1), goal: [0.57, -0.57, 0][i % 3] })), oxy = Array.from({ length: 6 }, (_, i) => ({ y: -0.86 + i * 0.35, x: 0.84, a: rand() * 6 })), prot = [], elec = [], wet = [];
  let owed = 0, ready = [0, 0], clock = 1, dist = 0, turn = 0, kmh = 0, tele = drive(0);
  s.anchor('stackAt', () => root.visible && [2, 1.05, 0.25]); s.anchor('tankAt', () => root.visible && [-0.35, 0.8, 0.42]); s.anchor('membrane', () => root.visible && [0.95, 4.1, 0.4]); s.anchor('wireTop', () => root.visible && [0.35, 5.83, 0.3]); s.anchor('waterOut', () => root.visible && [OUT[0], 0.3, OUT[2] + 0.05]); s.anchor('motorAt', () => root.visible && [-WX + 0.15, 0.68, 0.22]); s.anchor('airIn', () => root.visible && [3.5, 0.78, 0.1]); s.anchor('oxygenIn', () => root.visible && [1.85, 4.6, 0.35]);
  s.label('hydrogen', () => root.visible && [-0.35, 3.05, 0.3], { side: 'left', plain: true }); s.label('air', () => root.visible && [2.3, 3.3, 0.3], { side: 'right', plain: true }); s.label('water', () => root.visible && [OUT[0], 0.06, 1.5], { side: 'bottom', plain: true });
  return {
    root, start() {},
    update(dt, t) {
      const goal = p.air ? p.speed : 0; kmh += clamp(goal - kmh, -70 * dt, 45 * dt); tele = drive(kmh); const j = p.air ? tele.j : 0, vis = (kmh / 3.6) * 0.2; dist += vis * dt;
      for (const w of wheels) w.rotation.z -= (vis * dt) / 0.46; rotor.rotation.z -= (vis * dt) / 0.46;
      for (let i = 0; i < 6; i++) dash.at(i, 6.6 - ((dist + i * 2.4) % 14.4) + 0.2, 0.005, 1.62); dash.done();
      for (let i = 0; i < 5; i++) posts.at(i, 7.2 - ((dist + i * 2.88) % 14.4), 0.31, -1.98); posts.done();
      for (const g of trees) { const x = 7.4 - ((dist + 7.4 - g.x0 + 1480) % 14.8); g.position.x = x; g.scale.setScalar(g.k0 ??= g.scale.x); g.scale.multiplyScalar(clamp((7.4 - Math.abs(x)) * 1.6, 0.001, 1)); }
      flow.run(dt, j ? 0.05 + 0.3 * j : 0); fan.rotation.z -= dt * (j ? 1.5 + 9 * j : 0);
      breeze.forEach((a, i) => { const u = (t * 0.7 + i * 0.5) % 1, x = 4.7 - u * 0.5; if (p.air) a.set([x, a.y0, a.z0], [x - 0.95, a.y0, a.z0]); else a.visible = false; });
      // Water: drops leave as fast as the cells make it.
      owed = Math.min(3, owed + dt * tele.gas * 9 * 9 * (p.air ? 1 : 0));
      D.forEach((o, i) => { if (!o.on && owed >= 1) { owed -= 1; o.on = true; o.x = OUT[0]; o.y = 0.27; o.v = 0; } if (o.on) { o.v += 5 * dt; o.y -= o.v * dt; if (o.y < 0.03) { o.y = 0.03; o.x -= vis * dt; o.s = (o.s ?? 1) - dt * 0.7; } if (o.x < -7 || o.s <= 0) { o.on = false; o.s = 1; } } if (o.on) drops.turn(i, o.x, o.y, OUT[2], o.y > 0.04 ? 1 : [1.6 * o.s, 0.35, 1.5 * o.s], FLAT(s)); else drops.hide(i); }); drops.done();
      cell(dt, t, j);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${fmt(p.air ? j * AREA : 0, 0)} A at ${fmt(p.air ? tele.volts * CELLS : 0, 0)} V`); s.read('b', kmh > 1 ? `${fmt(tele.per100 * 8.94, 1)} litres of water per 100 km` : 'Standing still'); s.read('c', kmh > 1 ? `${fmt(tele.per100, 2)} kg of hydrogen per 100 km` : p.air ? 'Only the radio needs power' : 'No oxygen, no current'); s.read('d', p.air ? `${fmt(tele.watts / 1000, 0)} kW; ${fmt((tele.volts / 1.253) * 100, 0)} % of the fuel’s energy` : 'The cells are choking');
    },
    chart(ctx, w, h, c) {
      const line = Array.from({ length: 61 }, (_, i) => [i / 30 + 0.002, cellVolts(i / 30 + 0.002)]), { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 76, h: h - 38, xmin: 0, xmax: 2, ymin: 0, ymax: 1.25, grid: 5, c, xlabel: 'current through each square centimetre: 2 A', series: [{ data: [[0, 1.23], [2, 1.23]], color: c.muted, width: 1.4, dash: [5, 5] }, { data: line, color: c.accent, width: 2.6 }] });
      label(ctx, '1.23 V', 46, my(1.23) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0 V', 46, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'most that the reaction can give', mx(1.98), my(1.23) + 14, { color: c.muted, size: 11, align: 'right' });
      if (p.air) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(tele.j), my(tele.volts), 6, 0, 7); ctx.fill(); label(ctx, `one cell: ${fmt(tele.volts, 2)} V`, mx(tele.j) + 10, my(tele.volts) + 20, { color: c.hot, size: 12 }); }
    },
  };

  /** The traffic in the enlarged cell. Counts are exact: 2 H₂ + O₂ → 2 H₂O, with four electrons through the wire. */
  function cell(dt, t, j) {
    const rate = j ? 0.5 + 2.4 * Math.sqrt(j) : 0;
    d.begin();
    gas.forEach((g) => {
      if (g.x > -0.52 && rate) { for (const k of [-1, 1]) { prot.push({ x: -0.46, y: g.y + k * 0.05, s: rand.range(0.8, 1.25), a: rand() * 6 }); elec.push({ u: -0.12 - (k + 1) * 0.02, y: g.y, k: 0 }); } g.x = -0.86; g.y = 1.02; g.hit = false; g.goal = [0.57, 0, -0.57][turn++ % 3] + rand.range(-0.1, 0.1); }
      g.y -= dt * (rate ? 0.34 + 0.14 * rate : 0.12) * g.w; if (g.y < -0.95) { g.y = 1.02; g.x = -0.86; }
      if (rate && Math.abs(g.y - g.goal) < 0.06) g.hit = true; if (g.hit) g.x += dt * 1.5;
      g.a += dt * 1.4; const f = C.fade(g.x, g.y); for (const k of [-1, 1]) d.put(g.x + Math.cos(g.a) * 0.055 * k, g.y + Math.sin(g.a) * 0.055 * k, 0.12, 0.085 * f, WHITE);
    });
    for (const q of prot) { if (q.x < 0.46) { q.x += dt * 0.42 * q.s * (0.4 + rate * 0.4); q.y += Math.sin(t * 5 + q.a) * dt * 0.22; if (q.x >= 0.46) ready[0]++; } d.put(q.x, clamp(q.y, -0.95, 0.95), 0.14, 0.06, ION); }
    for (const e of elec) { if (e.u < 1) { e.u += dt * 0.27 * (0.4 + rate * 0.4); if (e.u >= 1) ready[1]++; } let x, y; if (e.u < 0) { x = lerp(-1.16, -0.5, clamp(-e.u / 0.12, 0, 1)); y = lerp(0.9, e.y, clamp(-e.u / 0.12, 0, 1)); } else { const q = curve[Math.min(80, Math.floor(e.u * 80))]; x = q.x; y = q.y; } if (e.u >= 1) { x = 1.05; y = 0.8 - 0.05 * e.k; } d.put(x, y, 0.2, 0.052, SPARK); }
    if (ready[0] >= 4 && ready[1] >= 4) {
      const o = oxy[(turn * 5) % 6]; ready[0] -= 4; ready[1] -= 4;
      let n = 4; for (let i = 0; i < prot.length && n; i++) if (prot[i].x >= 0.46) { prot.splice(i--, 1); n--; } n = 4; for (let i = 0; i < elec.length && n; i++) if (elec[i].u >= 1) { elec.splice(i--, 1); n--; }
      for (const k of [-1, 1]) wet.push({ x: 0.62, y: o.y + k * 0.13, a: rand() * 6, v: rand.range(0.8, 1.2) }); o.x = 1.12;
    }
    oxy.forEach((o, i) => { o.x = Math.max(0.84, o.x - dt * 0.35); o.a += dt * 0.7; const x = o.x + Math.sin(t + i * 2) * 0.03, y = o.y + Math.cos(t * 0.8 + i) * 0.03, f = p.air ? C.fade(x, y) * sm((1.12 - o.x) / 0.15) : 0; for (const k of [-1, 1]) d.put(x + Math.cos(o.a) * 0.08 * k, y + Math.sin(o.a) * 0.08 * k, 0.12, 0.11 * f, RED); });
    for (let i = wet.length - 1; i >= 0; i--) { const q = wet[i]; q.x = Math.min(0.88, q.x + dt * 0.4); q.y -= dt * 0.55 * q.v; const f = C.fade(q.x, q.y); if (f <= 0.02 && q.y < 0) { wet.splice(i, 1); continue; } h2o(d, q.x, q.y, 0.2, q.a + t * 0.6, 0.85 * f); }
    d.end();
  }
}
let flat = null; const FLAT = (s) => (flat ??= new s.THREE.Quaternion());

// ---------- 3. silver plating ----------

function silverBath(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), W = 5.2, H = 3.5, D = 2.1, SX = -1.45, AX = 1.5;
  root.add(table(s, { w: 13, d: 5, h: 0.16, y: 0, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root);
  // Glass tank with thick walls, the bath in it, two copper rails across.
  const g = { opacity: 0.17, cast: false, r: 0.02 };
  root.add(s.box(W, 0.1, D, 'glass', { ...g, opacity: 0.4, at: [0, 0.05, 0] }), s.box(W, H, 0.08, 'glass', { ...g, at: [0, H / 2, -D / 2] }), s.box(W, H, 0.08, 'glass', { ...g, at: [0, H / 2, D / 2] }), s.box(0.08, H, D, 'glass', { ...g, at: [-W / 2, H / 2, 0] }), s.box(0.08, H, D, 'glass', { ...g, at: [W / 2, H / 2, 0] }));
  for (const z of [-1, 1]) root.add(s.tube([[-W / 2, H, z * D / 2], [W / 2, H, z * D / 2]], 0.045, 'glass', { opacity: 0.55, cast: false, seg: 2 })); for (const x of [-1, 1]) root.add(s.tube([[x * W / 2, H, -D / 2], [x * W / 2, H, D / 2]], 0.045, 'glass', { opacity: 0.55, cast: false, seg: 2 }));
  const bath = s.box(W - 0.1, H - 0.55, D - 0.1, '#9fc6cc', { opacity: 0.26, cast: false, r: 0, at: [0, (H - 0.55) / 2 + 0.1, 0], rough: 0.1 }); bath.renderOrder = 3; root.add(bath);
  for (const x of [SX, AX]) root.add(s.cyl(0.07, D + 0.9, 'copper', { rot: [Math.PI / 2, 0, 0], at: [x, H + 0.1, 0] }), s.ball(0.1, 'copper', { at: [x, H + 0.1, D / 2 + 0.45] }));
  // The spoon hangs bowl down, 17 cm long: one unit is 5.7 cm.
  const SPOON = [{ limb: [[0, 0.75, -0.02], [0, 2.1, 0]], r: [0.085, 0.13], flat: [1, 1, 0.5] }, { ball: [0, 2.24, 0], r: [0.2, 0.33, 0.07] }, { ball: [0, 0, 0], r: [0.42, 0.68, 0.2] }, { limb: [[0, 0.5, -0.06], [0, 0.85, -0.02]], r: [0.15, 0.08], flat: [1, 1, 0.5] }, { ball: [0, 0, 0.17], r: [0.37, 0.61, 0.22], cut: true, melt: 0.02 }];
  const spoon = s.sculpt(SPOON, 'copper', { cell: 0.036, melt: 0.1, rough: 0.27 }); spoon.material = spoon.material.clone(); spoon.position.set(SX, 0.95, 0); spoon.rotation.y = 0.25; root.add(spoon);
  const hook = (x, y) => s.tube([[x, y, 0.02], [x, y + 0.2, 0.02], [x, H + 0.05, 0.1], [x, H + 0.21, 0], [x, H + 0.06, -0.1]], 0.022, 'copper', { seg: 40 }); root.add(hook(SX, 3.35));
  const bar = s.box(1.05, 2.3, 0.2, SILVER[0], { ...SILVER[1], r: 0.05, at: [AX, 1.75, 0] }); root.add(bar, hook(AX - 0.3, 2.8), hook(AX + 0.3, 2.8));
  const box = supply(s); box.position.set(4.75, 0, -0.5); root.add(box);
  const red = [[AX, H + 0.1, D / 2 + 0.45], [AX + 0.5, H + 0.05, D / 2 + 0.7], [3.1, 1.6, 1.6], [3.7, 0.12, 1.5], [5.1, 0.1, 1.2], [5.3, 0.32, 0.45]], black = [[4.2, 0.32, 0.45], [4, 0.12, 0.9], [3.2, 0.07, 1.95], [-1.2, 0.07, 2.1], [-2.75, 0.3, 1.85], [-2.75, 2.6, 1.7], [-2.1, H + 0.2, 1.65], [SX, H + 0.1, D / 2 + 0.45]];
  root.add(wire(s, red, 'red'), wire(s, black, 'black')); const run = [electrons(s, root, red, 10), electrons(s, root, black, 22)];
  // Silver ions wander from the bar to the spoon.
  const N = s.low ? 40 : 70, ions = s.many('ball', N, '#eef1f3', { r: 0.062, seg: 3, metal: 0.4, rough: 0.35, cast: false }), Q = Array.from({ length: N }, (_, i) => ({ u: i / N, a: rand() * TAU, b: rand(), z0: rand.range(-0.6, 0.6), y0: rand.range(0.8, 2.7), y1: rand() < 0.7 ? rand.range(0.4, 1.55) : rand.range(1.55, 2.8), v: rand.range(0.8, 1.2) })), last = [0, 1.5, 0.3]; root.add(ions.mesh);
  // Enlarged: copper atoms, then layer on layer of silver.
  const C = lens(s, root, [-4.55, 3.1, 0.3], 1.55, [SX - 0.32, 1.2, 0.1]), RO = 0.145, rows = [], lattice = s.many('ball', 130, 'copper', { r: RO, metal: 0.55, rough: 0.35 }); C.add(lattice.mesh); let n0 = 0;
  for (let r = 0; r < 10; r++) for (let i = -6; i <= 6; i++) { const x = (i + (r % 2) * 0.5) * RO * 2, y = -1.28 + r * RO * 1.74; if (Math.hypot(x, y) < 1.4 && n0 < 130) { rows.push([x, y, r]); lattice.tint(n0++, s.tone(r < 3 ? 'copper' : '#e4e8ea')); } }
  const order = rows.map((q, i) => [q, i]).filter(([q]) => q[2] >= 3).sort((a, b) => a[0][2] - b[0][2] || Math.sin(a[0][0] * 57) - Math.sin(b[0][0] * 57)).map((q) => q[1]), base = rows.length - order.length;
  const d = dots(s, C, 40, { cast: false }), copper = s.tone('copper'), silver = s.tone(SILVER[0]);
  s.anchor('spoonAt', () => root.visible && [SX + 0.05, 1.05, 0.12]); s.anchor('barAt', () => root.visible && [AX + 0.2, 1.9, 0.12]); s.anchor('meter2', () => root.visible && [4.43, 1.0, 0.2]); s.anchor('ion', () => root.visible && last); s.anchor('atomsAt', () => root.visible && [-4.55, 2.55, 0.5]);
  s.label('−', () => root.visible && [SX, H + 0.25, D / 2 + 0.45], { side: 'top' }); s.label('+', () => root.visible && [AX, H + 0.25, D / 2 + 0.45], { side: 'top', tone: 'hot' });
  let clock = 1, turn = 0, now = 0;
  return {
    root, start() {},
    update(dt, t) {
      const I = p.amps, on = I > 0.02, { g: gram, um } = plate(I, p.minutes); now += (I - now) * Math.min(1, dt * 5); box.needle(now / 2);
      // A film of 40 millionths of a millimetre already hides the copper.
      const cover = 1 - Math.exp(-um / 0.03); spoon.material.color.lerpColors(copper, silver, cover); spoon.material.metalness = s.low ? 0.22 : 0.88; bar.scale.z = 1 - gram * 0.03;
      for (const r of run) r.run(dt, on ? 0.05 + 0.08 * I : 0);
      Q.forEach((o, i) => { if (on) o.u += dt * (0.05 + 0.06 * I) * o.v; if (o.u >= 1) o.u -= 1; const u = o.u, x = lerp(AX - 0.6, SX + (o.y1 > 1.55 ? 0.12 : 0.36), u), y = lerp(o.y0, o.y1, sm(u)) + Math.sin(t * 1.3 + o.a) * 0.07, z = lerp(o.z0 * 0.4, o.z0, Math.sin(u * 3.14)) * (1 - u * 0.75) + Math.cos(t + o.a) * 0.05; ions.at(i, x, y, z + 0.06, clamp(u * 12, 0, 1) * clamp((1 - u) * 14, 0, 1)); if (i === 8) { last[0] = clamp(x, -0.6, 0.6); last[1] = y; last[2] = z; if (x < -0.6 || x > 0.6) last[2] = 0; } }); ions.done();
      turn += dt * (on ? 0.35 + 0.35 * I : 0);
      const have = clamp(Math.round(order.length * (1 - Math.exp(-um / 2.2)) * 0.86), 0, order.length - 6);
      rows.forEach(([x, y], i) => { if (i < base) lattice.at(i, x, y, -0.06); else lattice.hide(i); }); for (let k = 0; k < have; k++) { const [x, y] = rows[order[k]]; lattice.at(order[k], x, y, -0.06); } lattice.done();
      d.begin();
      for (let k = 0; k < 3; k++) { const v = (turn + k / 3) % 1, [x, y] = rows[order[have + ((k * 2 + Math.floor(turn + k / 3)) % 5)]], come = seg(v, 0.05, 0.8), px = lerp(x + 0.9 - k * 0.25, x, come), py = lerp(1.25, y, come); if (!on) { d.put((k - 1) * 0.6, 0.75 + (k % 2) * 0.3, 0.05, 0.12, '#f7f9fa'); continue; } d.put(px, py, 0.05, lerp(0.115, RO, seg(v, 0.75, 0.85)) * C.fade(px, py) * Math.min(1, v * 8), v > 0.8 ? '#e4e8ea' : '#f7f9fa'); if (v > 0.35 && v < 0.84) d.put(x * 0.9, lerp(-1.25, y - 0.05, seg(v, 0.35, 0.82)), 0.14, 0.055, SPARK); }
      d.end();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', on ? `${fmt(I, 1)} A` : 'None'); s.read('b', `${fmt(gram, 2)} g of silver`); s.read('c', um < 0.01 ? 'None: bare copper' : `${fmt(um, um < 10 ? 1 : 0)} thousandths of a millimetre`); s.read('d', um < 0.01 ? 'Only copper' : `About ${fmt(Math.round(um / 0.236), 0)} thousand on top of each other`);
    },
    chart(ctx, w, h, c) {
      const top = 80, { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 82, h: h - 38, xmin: 0, xmax: 60, ymin: 0, ymax: top, grid: 4, c, xlabel: '60 minutes', series: [{ data: [[0, 0], [60, plate(p.amps, 60).um]], color: c.rule, width: 2 }, { data: [[0, 0], [p.minutes, plate(p.amps, p.minutes).um]], color: c.accent, width: 3 }, { data: [[0, 70], [60, 70]], color: c.muted, width: 1.3, dash: [4, 5] }] });
      label(ctx, '0.08 mm', 52, my(top) + 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'width of a hair', mx(1), my(70) - 5, { color: c.muted, size: 11 });
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.minutes), my(plate(p.amps, p.minutes).um), 5.5, 0, 7); ctx.fill(); label(ctx, 'silver layer', Math.min(mx(p.minutes) + 10, w - 100), my(plate(p.amps, p.minutes).um) - 8, { color: c.accent, size: 12 });
    },
  };
}
