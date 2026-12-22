// From stone to metal, in three workshops. Blast furnace cut in half: heat from burning coke, carbon monoxide that pulls oxygen
// out of the ore. Hardness test: the same ball pressed into tin, copper and bronze, and the atoms below it. Aluminium: new metal
// from an electrolysis cell against melted cans, with the energy as blocks.
import { fmt, clamp, lerp, label, plot } from '../kit.js';
import { ATOM } from '../sim/props.js';

const TAU = Math.PI * 2, sm = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); }, seg = (u, a, b) => sm((u - a) / (b - a));
const SHOW = [{ value: 'iron', label: 'Blast furnace', view: 'home' }, { value: 'bronze', label: 'Bronze' }, { value: 'can', label: 'Drinks can' }];
/** Straight lines through [[x, y], …]. */
const walk = (list, x) => { for (let i = 1; i < list.length; i++) if (x <= list[i][0] || i === list.length - 1) { const [a, b] = [list[i - 1], list[i]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); } return list[0][1]; };

// Temperature (°C) in the furnace by height, for a blast from 0 to 1. Measured profiles have this shape at full blast.
const HOT = [[1, 0.69], [2.1, 0.74], [2.5, 1], [2.8, 0.84], [3.2, 0.65], [3.7, 0.5], [4.6, 0.43], [5.6, 0.32], [6.9, 0.08]];
export const furnaceHeat = (y, blast, coke) => 25 + (coke ? 2125 * clamp(blast * 1.2, 0, 1) ** 0.4 : 0) * walk(HOT, y);
// Yield stress of soft-annealed bronze (MPa) by per cent of tin: fit to measurements, NIST Monograph 177, equation 16-1, at 295 K, grains of 35 µm.
export const yieldAt = (tin) => 41 + 28.61 * tin - 1.584 * tin * tin - 2.47 * Math.sqrt(tin);
export const hardness = (tin) => 29.4 + 0.38 * yieldAt(tin); // Brinell; soft copper 45, soft bronze with a tenth of tin about 90
const atomShare = (tin) => tin / 118.7 / (tin / 118.7 + (100 - tin) / 63.5); // from per cent of the weight to the share of the atoms
/** Depth in millimetres that a 10 mm ball sinks in under a load in kilograms. */
export const dentOf = (load, hb) => load / (Math.PI * 10 * hb);
const NEW = 186, OLD = 8.3; // megajoules for a kilogram of aluminium, from the mine to the bar, and from scrap to the bar

export default {
  id: 'metals',
  label: 'A blast furnace cut in half: layers of ore and coke sink down, and glowing iron collects at the bottom',
  shadow: 9,
  views: {
    home: { from: [3.2, 5.6, 17.6], at: [0.35, 4.05, 0], tall: true },
    shaft: { from: [2.6, 6.6, 9.6], at: [1.4, 5.4, 0] },
    blast: { from: [1.2, 3.3, 8.4], at: [0, 2.7, 0] },
    tap: { from: [5, 3.2, 8.2], at: [2.3, 1.35, 0] },
    bronze: { from: [0.6, 5, 14.2], at: [0, 2.35, 0] },
    dents: { from: [0, 3.9, 7.4], at: [0, 1.15, 0.2] },
    slip: { from: [-4.3, 4.6, 8.2], at: [-4.3, 4.05, 0.3] },
    lock: { from: [4.3, 4.6, 8.2], at: [4.3, 4.05, 0.3] },
    can: { from: [0.6, 4.9, 14], at: [0.1, 1.5, -0.3] },
    pot: { from: [-1.8, 3, 6.6], at: [-2.2, 1.05, 0] },
    melt: { from: [3.6, 3, 6.8], at: [3.6, 1.05, 0] },
    crate: { from: [10.2, 4.7, 7.2], at: [9.6, 0.35, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'iron', options: SHOW },
    blast: { label: 'Air blown in', min: 0, max: 100, step: 1, value: 85, unit: '%', when: (p) => p.mode === 'iron' },
    coke: { label: 'Coke in the mix', value: true, when: (p) => p.mode === 'iron' },
    tin: { label: 'Tin in the bronze', min: 0, max: 10, step: 0.5, value: 10, unit: '%', digits: 1, when: (p) => p.mode === 'bronze' },
    load: { label: 'Weight on each ball', min: 0, max: 1000, step: 50, value: 700, unit: 'kg', when: (p) => p.mode === 'bronze' },
    share: { label: 'Cans that come back', min: 0, max: 100, step: 1, value: 75, unit: '%', when: (p) => p.mode === 'can' },
    rounds: { label: 'Times recycled', min: 0, max: 10, step: 1, value: 0, when: (p) => p.mode === 'can' },
  },
  actions: { tap: { label: 'Open the tap hole', primary: true }, press: 'Press again' },
  readouts: { a: 'Measured', b: 'Result', c: 'Needs', d: 'Also' },
  notes: {
    layers: { title: 'Ore and coke in layers', text: 'Red-brown is iron ore, black is coke, pale is limestone. The pile sinks slowly, for several hours, before it reaches the bottom.' },
    gasAt: { title: 'Inside the ore, enlarged', text: 'Orange is iron, red is oxygen. Carbon monoxide comes, takes one oxygen atom and leaves as carbon dioxide.' },
    dentC: { title: 'Copper', text: 'Soft enough to be hammered into any shape, but an axe of pure copper soon has a blunt edge.' },
    dentB: { title: 'Bronze', text: 'Copper with some tin melted into it. The same ball leaves a smaller dent.' },
    potAt: { title: 'Electrolysis cell', text: 'Aluminium oxide is dissolved in a glowing salt bath. A huge current pulls the oxygen away, and liquid metal collects at the bottom.' },
    blocksNew: { title: 'Energy for new metal', text: 'Each block is one megajoule, the energy in a small sip of petrol. The pile makes one kilogram of aluminium.' },
    crateAt: { title: 'One hundred cans', text: 'Only cans that come back are melted down. The rest ends up in the rubbish.' },
  },
  anchors: ['fire', 'pool', 'bloomAt', 'slagAt', 'ladle', 'tinBlock', 'slipAt', 'lockAt', 'axe', 'bale', 'meltAt', 'blocksOld', 'blocksMix', 'ingot', 'topGas'],
  chart: { height: 136, label: 'Heat and oxygen along the way down, hardness against tin, or cans left after each round' },

  build(s) {
    const { p } = s, scenes = { iron: furnace(s), bronze: hardnessTest(s), can: aluminium(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, blast() { scenes.iron.refresh(); }, coke() { scenes.iron.refresh(); }, tin() { scenes.bronze.alloy(); }, load() { scenes.bronze.dents(); }, share() { scenes.can.refresh(); }, rounds() { scenes.can.refresh(); } },
      act: { tap() { s.set('mode', 'iron'); scenes.iron.tap(); }, press() { s.set('mode', 'bronze'); scenes.bronze.press(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

function dots(s, parent, n, opts) {
  const m = s.many('ball', n, 'white', { r: 1, seg: 4, rough: 0.45, ...opts }), was = [], tones = {}; parent.add(m.mesh); let k = 0;
  return {
    begin() { k = 0; },
    put(x, y, z, r, name) { if (k >= n || r <= 0.002) return; m.at(k, x, y, z, r); if (was[k] !== name) { was[k] = name; m.tint(k, tones[name] ??= s.tone(name)); } k++; },
    end() { m.show(k); m.done(); },
  };
}
/** Magnifying glass over a point of the scene: draw inside the returned group. */
function lens(s, root, at, r, from) {
  const g = s.group(); g.position.set(...at); root.add(g);
  g.add(s.disc(r, s.c.dark ? '#2d4149' : '#e2ecec', { rot: [0, 0, 0], at: [0, 0, -0.34], plain: true }), s.ring(r + 0.03, 0.06, 'gold', { cast: false }));
  const d = [from[0] - at[0], from[1] - at[1]], len = Math.hypot(...d), a = Math.atan2(d[1], d[0]), b = Math.acos(clamp(r / len, 0, 1));
  for (const k of [-1, 1]) g.add(s.tube([[Math.cos(a + k * b) * r, Math.sin(a + k * b) * r, 0], [d[0], d[1], from[2] - at[2]]], 0.012, 'gold', { cast: false, seg: 2 }));
  g.r = r; g.fade = (x, y) => sm((r - 0.12 - Math.hypot(x, y)) / 0.16);
  return g;
}
// The glow of hot things, added to their own colour.
const GLOW = [[600, 0, 0, 0], [800, 0.16, 0.015, 0], [1000, 0.55, 0.09, 0.01], [1200, 1.15, 0.36, 0.04], [1400, 1.6, 0.75, 0.14], [1700, 1.9, 1.3, 0.45], [2100, 2.1, 1.8, 1.1]];
function glowing(col, T) { for (let i = 1; i < GLOW.length; i++) if (T < GLOW[i][0] || i === GLOW.length - 1) { const [a, b] = [GLOW[i - 1], GLOW[i]], u = clamp((T - a[0]) / (b[0] - a[0]), 0, 1), k = 1 - 0.75 * clamp((T - 700) / 700, 0, 1); return col.setRGB(col.r * k + lerp(a[1], b[1], u), col.g * k + lerp(a[2], b[2], u), col.b * k + lerp(a[3], b[3], u)); } return col; }

// ---------- 1. the blast furnace ----------

const WALL = [[1, 1.3], [2.1, 1.3], [2.9, 1.66], [3.3, 1.66], [6.8, 1.05], [7.25, 1.05]], inner = (y) => walk(WALL, y);

function furnace(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), half = { from: Math.PI / 2, arc: Math.PI, seg: 60 };
  // One unit is about four metres. The front half is taken away.
  root.add(s.box(12.6, 0.24, 6.4, 'concrete', { at: [0.3, -0.12, -0.7] })); s.add(s.ground(-0.24), undefined, undefined, undefined, root);
  root.add(s.box(3.9, 0.72, 3.6, 'concrete', { at: [0, 0.36, -0.25] }), s.box(3.5, 0.28, 1.75, 'bricks', { at: [0, 0.86, -0.87], r: 0.02 }));
  const T1 = 0.27, T2 = 0.09, in1 = WALL.map(([y, r]) => [r, y]), out1 = WALL.map(([y, r]) => [r + T1, y]), out2 = WALL.map(([y, r]) => [r + T1 + T2, y]);
  root.add(s.lathe([...in1, ...[...out1].reverse()], 'bricks', { ...half }), s.lathe([...out1, ...[...out2].reverse()], 'steel', { ...half, rough: 0.5 }));
  for (const k of [-1, 1]) for (const [a, b, name] of [[in1, out1, 'bricks'], [out1, out2, 'steel']]) root.add(s.extrude([...a, ...[...b].reverse()].map(([x, y]) => [x * k, y]), 0.02, name));
  for (const y of [2.1, 3.3, 4.5, 5.7, 6.8]) root.add(s.ring(inner(y) + T1 + T2 + 0.03, 0.05, 'iron', { arc: Math.PI, rot: [-Math.PI / 2, 0, 0], at: [0, y, 0] }));
  // Hot-blast ring with a nozzle on each side of the cut.
  root.add(s.ring(2.62, 0.17, 'zinc', { arc: Math.PI, rot: [-Math.PI / 2, 0, 0], at: [0, 3.05, 0] })); const nozzles = [];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI, c = Math.cos(a), z = -Math.sin(a), P = (r, y) => [c * r, y, z * r]; root.add(s.tube([P(2.62, 2.95), P(2.5, 2.55), P(2.05, 2.36), P(1.42, 2.3)], 0.085, 'zinc', { seg: 24 })); if (i % 6 === 0) nozzles.push(c); }
  root.add(s.tube([[-2.62, 3.05, 0], [-2.9, 3.05, 0.02]], 0.17, 'zinc', { seg: 4 }), s.tube([[2.62, 3.05, -0.1], [3.6, 3.05, -1.6], [4.6, 2.2, -2.6]], 0.17, 'zinc'));
  for (const k of [-1, 1]) root.add(s.ball(0.175, 'zinc', { at: [k * 2.62, 3.05, 0] }));
  // Two stoves that heat the wind, and the dust catcher.
  for (const [x, z] of [[4.3, -3.1], [5.6, -3.1]]) root.add(s.lathe([[0.001, 0], [0.52, 0], [0.55, 0.06], [0.55, 4.1], [0.45, 4.5], [0.24, 4.76], [0.001, 4.85]], 'steel', { at: [x, 0, z], side: undefined }), s.ring(0.57, 0.035, 'iron', { rot: [Math.PI / 2, 0, 0], at: [x, 2.1, z] }), s.ring(0.57, 0.035, 'iron', { rot: [Math.PI / 2, 0, 0], at: [x, 4.05, z] }));
  // Throat, hopper with its bell, gas pipes.
  root.add(s.lathe([[1.12, 7.25], [1.12, 7.36], [0.72, 7.62], [0.72, 7.7], [1.0, 8.15], [1.05, 8.15], [0.8, 7.68]], 'iron', { ...half }), s.cone(0.6, 0.42, 'iron', { at: [0, 7.62, -0.05] }), s.cyl(0.035, 1, 'steel', { at: [0, 8.1, -0.05] }));
  for (const x of [-0.75, 0.75]) root.add(s.tube([[x * 0.9, 7.1, -0.75], [x, 8.1, -1.0], [x * 0.7, 8.85, -1.05], [0, 9.0, -1.05]], 0.15, 'zinc', { seg: 30 })); root.add(s.tube([[0, 9, -1.05], [1.4, 8.7, -1.3], [2.6, 6.2, -1.7], [2.85, 4.4, -1.9]], 0.17, 'zinc', { seg: 40 }));
  root.add(s.lathe([[0.1, 1.2], [0.5, 1.9], [0.5, 3.6], [0.17, 4.4]], 'zinc', { at: [2.85, 0, -1.9] })); for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) root.add(s.cyl(0.04, 2, 'iron', { at: [2.85 + x, 1, -1.9 + z], seg: 8 }));
  // Inclined belt that brings ore and coke to the top.
  const A = [-5.6, 0.6], B = [-0.95, 8.35], L = Math.hypot(B[0] - A[0], B[1] - A[1]), tilt = Math.atan2(B[1] - A[1], B[0] - A[0]), belt = s.group(); belt.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, -0.75); belt.rotation.z = tilt; root.add(belt);
  belt.add(s.box(L, 0.05, 0.42, 'black', { at: [0, 0.12, 0] })); for (const z of [-0.26, 0.26]) { belt.add(s.box(L, 0.07, 0.05, 'orange', { at: [0, 0.14, z] }), s.box(L, 0.05, 0.05, 'orange', { at: [0, -0.25, z] })); for (let i = 0; i < 13; i++) belt.add(s.box(0.045, 0.5, 0.03, 'orange', { at: [-L / 2 + (i + 0.5) * (L / 13), -0.05, z], rot: [0, 0, i % 2 ? 0.75 : -0.75], r: 0 })); }
  for (const [x, w] of [[-4.2, 0.5], [-2.7, 0.6]]) { const y = A[1] + (x - A[0]) * Math.tan(tilt) - 0.3; for (const k of [-1, 1]) root.add(s.tube([[x, y, -0.75 + k * 0.22], [x + k * 0.05, 0, -0.75 + k * w]], 0.05, 'iron', { seg: 2 })); }
  const rockGeo = new THREE.DodecahedronGeometry(1, 0), ride = s.many(rockGeo, 60, 'white', { rough: 0.9, flat: true }); belt.add(ride.mesh);
  const RUST = s.tone('#9c4a30'), COAL = s.tone('#2b2a2b'), LIME = s.tone('#d9d2c0'), MAG = s.tone('#574a49'), IRON = s.tone('#878e94');
  const RI = Array.from({ length: 60 }, (_, i) => [i / 60, rand.range(-0.13, 0.13), rand.range(0.05, 0.085)]); RI.forEach((_, i) => ride.tint(i, i % 20 < 10 ? (i % 7 === 3 ? LIME : RUST) : COAL));
  // Heaps at the foot of the belt.
  for (const [x, z, col, seed] of [[-5.3, 0.6, RUST, 1], [-4.2, 1.2, COAL, 2]]) { const g = s.many(rockGeo, 90, 'white', { rough: 0.95, flat: true }); root.add(g.mesh); const rr = s.rng(seed); for (let i = 0; i < 90; i++) { const a = rr() * TAU, q = Math.sqrt(rr()) * 0.72; g.at(i, x + Math.cos(a) * q, Math.max(0.04, 0.5 * (1 - q / 0.75) + rr.range(-0.05, 0.05)), z + Math.sin(a) * q * 0.8, rr.range(0.07, 0.12)).tint(i, col); } g.done(); }
  // What fills the furnace: a dark core, then lumps in the plane of the cut.
  root.add(s.extrude([...in1.map(([x, y]) => [x - 0.01, y]), ...[...in1].reverse().map(([x, y]) => [-x + 0.01, y])].filter(([, y]) => y <= 6.8).map(([x, y]) => [x, y]), 0.02, '#2a2220', { at: [0, 0, -0.2], rough: 1 }));
  const ROWS = 27, COLS = 19, STEP = 0.172, TOPY = 6.72, lumps = s.many(rockGeo, ROWS * COLS, 'white', { rough: 0.9, flat: true }); root.add(lumps.mesh);
  const J = Array.from({ length: ROWS * COLS }, () => [rand.range(-0.03, 0.03), rand.range(-0.04, 0.04), rand.range(-0.09, 0.06), rand.range(0.88, 1.15), rand()]);
  const bed = s.many(rockGeo, 130, 'white', { rough: 0.95, flat: true }); root.add(bed.mesh); const BD = Array.from({ length: 130 }, () => { const y = 1.75 + rand() ** 0.8 * 1.35; return [rand.range(-0.94, 0.94) * inner(y), y, rand.range(-0.16, -0.04), rand.range(0.09, 0.13)]; });
  // Liquid iron and slag, drops, the solid lump of a weak fire.
  const drum = (r, col, glow) => { const g = s.group(s.lathe([[0.001, 0], [r, 0], [r, 1], [0.001, 1]], col, { ...half, glow, rough: 0.35 }), s.box(r * 2, 1, 0.01, col, { at: [0, 0.5, 0], glow, rough: 0.35, r: 0 })); g.position.y = 1.0; root.add(g); return g; };
  const iron = drum(1.29, '#f27a1c', 0.75), slag = drum(1.29, '#c98a4d', 0.35), bloom = s.sculpt([{ ball: [0, 0, 0], r: [0.75, 0.42, 0.3] }, { ball: [0.42, 0.18, 0], r: [0.4, 0.3, 0.26] }, { ball: [-0.45, 0.12, 0.04], r: [0.36, 0.34, 0.26] }, { ball: [0.1, 0.32, 0], r: [0.35, 0.25, 0.22] }], '#8d5648', { cell: 0.06, melt: 0.12, rough: 0.8, glow: 0.35 }); bloom.position.set(0, 1.55, 0); root.add(bloom);
  const drip = dots(s, root, 90, { cast: false, glow: 0.5 }), DR = Array.from({ length: 64 }, (_, i) => ({ u: i / 64, x: rand.range(-0.9, 0.9), z: rand.range(0.06, 0.16), v: rand.range(0.8, 1.3), k: i % 4 === 0 }));
  // Fire in front of the nozzles, arrows for the wind.
  const fires = nozzles.map((k) => { const g = [s.glow('#fff1c4', 1.05, { opacity: 0.95 }), s.glow('#ff9a3c', 1.9, { opacity: 0.55 })]; g.forEach((q) => { q.position.set(k * 0.98, 2.34, 0.2); root.add(q); }); const a = s.arrow('cold', { r: 0.06 }); root.add(a); a.k = k; a.g = g; return a; });
  const gas = dots(s, root, 150, { cast: false }), GS = Array.from({ length: 74 }, (_, i) => ({ u: i / 74, x: rand.range(-0.92, 0.92), z: rand.range(0.1, 0.2), a: rand() * 6, w: rand() }));
  // Runner and ladle on rails.
  root.add(s.extrude([[1.5, 0.92], [3.02, 0.78], [3.02, 0.66], [1.5, 0.7]], 0.62, 'sand', { bevel: 0.02, tex: 'sand' })); const stream = s.group(s.tube([[1.38, 1.1, 0], [1.75, 0.95, 0], [2.4, 0.87, 0], [3.02, 0.83, 0], [3.24, 0.72, 0], [3.34, 0.42, 0]], 0.075, '#ff8a26', { glow: 0.85, seg: 50 })); root.add(stream);
  const glare = s.glow('#ffb04d', 1.1, { opacity: 0.5 }); glare.position.set(3.35, 0.55, 0.3); stream.add(glare);
  const wagon = s.group(s.lathe([[0.001, 0.16], [0.44, 0.17], [0.52, 0.24], [0.62, 0.86], [0.66, 0.9], [0.58, 0.9], [0.5, 0.28], [0.001, 0.24]], 'iron', { rough: 0.6 }), s.ring(0.6, 0.035, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.62, 0] }), s.cyl(0.07, 1.5, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.62, 0] }), s.box(1.5, 0.08, 0.9, 'orange', { at: [0, 0.13, 0] })); for (const x of [-0.5, 0.5]) for (const z of [-0.36, 0.36]) wagon.add(s.cyl(0.1, 0.07, 'black', { rot: [Math.PI / 2, 0, 0], at: [x, 0.1, z] }));
  wagon.position.set(3.55, 0.03, 0); const fill = s.disc(0.5, '#ff8a26', { glow: 0.9 }); wagon.add(fill); root.add(wagon); for (const z of [-0.36, 0.36]) root.add(s.box(3.4, 0.04, 0.05, 'steel', { at: [4.6, 0.02, z] }));
  // Enlarged: a grain of ore.
  const C = lens(s, root, [4.35, 6.15, 0.5], 1.5, [0.95, 5.2, 0.05]), d = dots(s, C, 110, { cast: false }), FE = [], OX = [];
  for (let r = 0; r < 4; r++) for (let i = -4; i <= 4; i++) { const x = (i + (r % 2) * 0.5) * 0.36, y = -1.16 + r * 0.3; if (Math.hypot(x, y) < 1.32) FE.push([x, y]); const ox = x + 0.18, oy = y + 0.06; if (Math.hypot(ox, oy) < 1.3) OX.push([ox, oy, r]); } OX.sort((a, b) => b[2] - a[2] || Math.sin(a[0] * 31) - Math.sin(b[0] * 31));
  const tags = [6.55, 5.1, 3.85, 2.34, 1.35].map((y) => { const l = s.label('', () => root.visible && [-inner(y) - 0.4, y, 0.1], { side: 'left' }); return [l, y]; });
  s.anchor('layers', () => root.visible && [-0.5, 5.85, 0.12]); s.anchor('gasAt', () => root.visible && [4.35, 5.6, 0.7]); s.anchor('fire', () => root.visible && [-0.95, 2.36, 0.25]); s.anchor('pool', () => root.visible && [0.3, 1.0 + iron.scale.y * 0.5, 0.05]); s.anchor('slagAt', () => root.visible && [-0.6, 1.0 + iron.scale.y + slag.scale.y * 0.5, 0.05]); s.anchor('ladle', () => root.visible && [3.55, 0.75, 0.5]); s.anchor('bloomAt', () => root.visible && [0.2, 1.7, 0.25]); s.anchor('topGas', () => root.visible && [0.45, 8.95, -0.95]);
  const col = new THREE.Color(), R = new Float32Array(121); // R: share of the oxygen already taken, every 5 cm from the top
  let shift = 0, count = 0, level = 0.35, cinder = 0.14, open = 0, full = 0.1, lump = 0.4, eat = 0, clock = 1, now = -1;
  const work = () => p.blast / 100, tempAt = (y) => furnaceHeat(y, now, p.coke), gone = (y) => R[clamp(Math.round((TOPY - y) / 0.05), 0, 120)];
  // Below 450 °C hardly anything happens. A weak blast makes the pile sink more slowly, so the ore has more time.
  function profile() { const slow = 1.1 / (0.25 + Math.max(0, now)); let r = 0; for (let i = 0; i <= 120; i++) { R[i] = r; const T = tempAt(TOPY - i * 0.05) + 273; if (T > 700) r += (1 - r) * Math.min(0.9, 0.052 * slow * Math.exp(-7000 * (1 / T - 1 / 1173))); } }
  return {
    root, refresh() { if (now < 0) now = work(); },
    tap() { open = 10; if (level < 0.4) level = 0.5; },
    update(dt, t) {
      now += (work() - now) * Math.min(1, dt * 1.6); profile();
      const fire = p.coke && now > 0.03, liquid = tempAt(2.8) > 1300, pace = fire ? 0.25 + now : 0;
      shift += dt * 0.13 * pace; if (shift >= 1) { shift -= 1; count += 1; }
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c, j = J[((r - count) % ROWS + ROWS) % ROWS * COLS + c], layer = Math.floor((r - count + 6000) / 3) % 2, xn = ((c + 0.5 + ((r - count) & 1) * 0.5) / (COLS + 0.5)) * 2 - 1, y = TOPY - (r + shift) * STEP + 0.2 * xn * xn - 0.1 + j[1], w = inner(y) * 0.955, T = tempAt(y), isCoke = p.coke ? layer : 0, lime = !isCoke && j[4] < 0.13;
        let k = 0.112 * (w / 1.35) * j[3] * clamp((r + shift) * 1.2, 0, 1); const melt = isCoke ? (y < 2.55 ? clamp((y - 2.15) / 0.4, 0, 1) : 1) : liquid ? clamp((y - 2.75) / 0.45, 0, 1) : clamp((y - 1.95) / 0.3, 0, 1); k *= melt;
        if (k < 0.004) { lumps.hide(i); continue; }
        const q = gone(y); if (isCoke) col.copy(COAL); else if (lime) col.copy(LIME); else if (q < 0.33) col.lerpColors(RUST, MAG, q * 3); else col.lerpColors(MAG, IRON, (q - 0.33) * 1.5);
        lumps.at(i, xn * w + j[0], y, j[2], k).tint(i, glowing(col, isCoke && y > 2.7 ? T * 0.82 : T));
      }
      lumps.done();
      BD.forEach(([x, y, z, k], i) => { if (!p.coke) { bed.hide(i); return; } bed.at(i, x, y, z, k).tint(i, glowing(col.copy(COAL), tempAt(y) * (Math.abs(x) > 0.55 ? 1.02 : 0.82))); }); bed.done();
      // Metal: made in step with the blast; runs out when the hole is open.
      if (fire && liquid) level += dt * 0.022 * now; if (level > 0.66) open = Math.max(open, 10); if (open > 0) { open -= dt; const out = Math.min(level - 0.12, dt * 0.042); if (out > 0) { level -= out; full = Math.min(1, full + out * 2.1); } else open = Math.min(open, 0); } else if (full > 0.9) { full = 0.02; }
      cinder = 0.1 + level * 0.32; lump = fire && !liquid && tempAt(2.3) > 900 ? Math.min(1, lump + dt * 0.06) : lump * (1 - dt * 0.6);
      iron.visible = slag.visible = liquid; iron.scale.y = level; slag.scale.y = cinder; slag.position.y = 1 + level; bloom.visible = !liquid && lump > 0.05; bloom.scale.setScalar(0.35 + 0.65 * lump);
      stream.visible = open > 0.01 && liquid; fill.position.y = 0.3 + full * 0.52; fill.scale.setScalar(0.92 + full * 0.18); fill.visible = full > 0.03;
      drip.begin(); if (fire && liquid) for (const o of DR) { o.u += dt * 0.42 * o.v * (0.3 + now); if (o.u > 1) o.u -= 1; const y = lerp(2.95, 1 + level + cinder, o.u ** 1.25), x = o.x * inner(y) + Math.sin(o.u * 20 + o.x * 9) * 0.05; drip.put(x, y, o.z, (o.k ? 0.045 : 0.036) * Math.min(1, o.u * 12), o.k ? '#e2b27a' : '#ff9a2e'); } drip.end();
      for (const a of fires) { const on = now > 0.02; a.g.forEach((q, i) => { q.visible = fire; q.material.opacity = (i ? 0.55 : 0.95) * clamp(0.3 + now, 0, 1) * (0.92 + 0.08 * Math.sin(t * 9 + a.k + i)); q.scale.setScalar((i ? 1.9 : 1.05) * (0.45 + 0.6 * now)); }); const u = (t * 0.8 + (a.k > 0 ? 0.5 : 0)) % 1; if (on) a.set([a.k * (3.35 - u * 0.25), 2.34, 0.25], [a.k * (2.5 - u * 0.25), 2.34, 0.25]); else a.visible = false; }
      // Gas on its way up: carbon monoxide (blue) turns into carbon dioxide (grey) where it meets ore.
      gas.begin(); if (fire) for (const o of GS) { o.u += dt * 0.2 * (0.35 + now); if (o.u > 1) { o.u -= 1; o.x = rand.range(-0.92, 0.92); } const y = lerp(2.4, 7.15, o.u), side = Math.sign(o.x), x = lerp(side * 0.95, o.x * inner(y), sm(o.u * 6)) + Math.sin(o.u * 40 + o.a) * 0.05, spent = y > 3.2 + o.w * 4.2, r = 0.042 * Math.min(1, o.u * 14) * clamp((1 - o.u) * 14, 0, 1), c = Math.cos(o.a + t), e = Math.sin(o.a + t); if (spent) { gas.put(x, y, o.z, r, '#d7d4cc'); gas.put(x + c * 0.05, y + e * 0.05, o.z, r * 0.9, '#d7d4cc'); } else { gas.put(x, y, o.z, r, '#5aa0e6'); gas.put(x + c * 0.05, y + e * 0.05, o.z, r * 0.9, '#5aa0e6'); } } gas.end();
      const cu = Math.sin(t * 1.2) * 0; RI.forEach(([u, z, k], i) => { const v = (u + t * 0.03 * (pace ? 1 : 0)) % 1; ride.at(i, (v - 0.5) * L * 0.98, 0.18 + k * 0.4 + cu, z, k); }); ride.done();
      // The grain of ore: one oxygen atom after the other is carried off.
      const rate = fire ? clamp((tempAt(5.1) - 450) / 450, 0, 1.1) : 0; eat += dt * 0.42 * rate; const N = OX.length, n = Math.floor(eat) % (N + 5), v = eat % 1; d.begin();
      for (const [x, y] of FE) d.put(x, y, -0.1, 0.17, ATOM.Fe[0]); OX.forEach(([x, y], i) => { if (i > n || (i === n && v < 0.5)) d.put(x, y, 0.08, 0.115 * (n === 0 ? 1 : 1), ATOM.O[0]); });
      if (rate) for (const k of [0, 1]) { const m = n + k, w = k ? v - 1 : v, o = OX[m]; if (!o) continue; const u = (w + 1) / 2; const come = seg(u, 0.1, 0.72), go = seg(u, 0.78, 1), x = lerp(-0.75 + (m % 3) * 0.6, o[0], come) + go * 0.5, y = lerp(1.35, o[1] + 0.24, come) + go * (1.3 - o[1]), f = C.fade(x, y); if (u < 0.75) { d.put(x, y, 0.16, 0.13 * f, ATOM.C[0]); d.put(x + 0.02, y + 0.17, 0.16, 0.115 * f, ATOM.O[0]); } else { d.put(x, y, 0.16, 0.13 * f, ATOM.C[0]); d.put(x + 0.17, y + 0.05, 0.16, 0.115 * f, ATOM.O[0]); d.put(x - 0.17, y - 0.05, 0.16, 0.115 * f, ATOM.O[0]); } }
      for (let k = 0; k < 4; k++) { const u = (t * 0.09 + k / 4) % 1, x = -1.1 + u * 2.2, y = 0.85 + Math.sin(k * 2 + t * 0.6) * 0.22, f = C.fade(x, y) * (fire ? 1 : 0), a = t + k; d.put(x, y, -0.12, 0.1 * f, ATOM.C[0]); d.put(x + Math.cos(a) * 0.14, y + Math.sin(a) * 0.14, -0.12, 0.09 * f, ATOM.O[0]); } d.end();
      if ((clock += dt) < 0.12) return; clock = 0; for (const [l, y] of tags) l.set(`${fmt(Math.round(tempAt(y) / 50) * 50 || 25, 0)} °C`);
      const day = liquid && fire ? 10000 * now : 0;
      s.read('a', !p.coke ? 'Cold: nothing can burn' : now < 0.03 ? 'Without air the fire dies' : `${fmt(Math.round(tempAt(2.5) / 50) * 50, 0)} °C where the air comes in`); s.read('b', day ? `${fmt(day / 24, 0)} tonnes of liquid iron an hour` : lump > 0.1 && fire ? 'A spongy lump of solid iron' : 'Still ore, no iron'); s.read('c', day ? `${fmt((day / 24) * 1.6, 0)} tonnes of ore and ${fmt((day / 24) * 0.45, 0)} of coke an hour` : 'Ore, coke and a strong wind'); s.read('d', day ? 'Every tonne of iron sends out about 1.5 tonnes of carbon dioxide' : 'Iron ore is iron that holds on to oxygen');
    },
    chart(ctx, w, h, c) {
      const line = [], left = []; for (let i = 0; i <= 114; i++) { const y = TOPY - i * 0.05; line.push([i, tempAt(y) / 22]); if (y > 2.75) left.push([i, 100 * (1 - R[i])]); }
      const { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 76, h: h - 38, xmin: 0, xmax: 114, ymin: 0, ymax: 100, grid: 4, c, series: [{ data: line, color: c.hot, width: 2.6 }, { data: left, color: c.physics, width: 2.6 }] });
      label(ctx, '2,200 °C', 47, my(100) + 5, { color: c.muted, size: 10.5, align: 'right' }); label(ctx, '0', 47, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'top of the furnace', mx(0), h - 9, { color: c.muted, size: 11 }); label(ctx, 'bottom', mx(114), h - 9, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'temperature', mx(66), my(line[66][1]) - 8, { color: c.hot, size: 12, align: 'right' }); label(ctx, 'oxygen in the ore', mx(2), my(100) + 26, { color: c.physics, size: 12 });
    },
  };
}

// ---------- 2. why bronze is harder ----------

const RINGS = 28, SEGS = 64;
function dish(THREE) { const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RINGS + 1) * (SEGS + 1) * 3), 3)); for (let i = 0; i < RINGS; i++) for (let q = 0; q < SEGS; q++) { const a = i * (SEGS + 1) + q, b = a + SEGS + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(I); return g; }

function hardnessTest(s) {
  const { p, THREE } = s, root = s.add(s.group()), TOP = 1.0, X = { copper: -2.05, tin: 0, bronze: 2.05 }, U = 0.14; // one unit is 7 mm for ball and dent
  root.add(s.box(13, 0.3, 5, 'planks', { at: [0, -0.15, 0] })); for (const x of [-5.6, 5.6]) for (const z of [-2, 2]) root.add(s.box(0.45, 2.6, 0.45, 'wood', { at: [x, -1.6, z] })); s.add(s.ground(-2.9), undefined, undefined, undefined, root);
  // The press: two columns, a beam that carries the weights, three rams with steel balls.
  root.add(s.box(7.2, 0.26, 2, 'iron', { r: 0.04, at: [0, 0.13, -0.1] })); for (const x of [-3.25, 3.25]) root.add(s.cyl(0.12, 5, 'steel', { at: [x, 2.6, -0.3] }), s.cyl(0.2, 0.16, 'iron', { at: [x, 0.33, -0.3] }), s.ball(0.17, 'gold', { at: [x, 5.15, -0.3] }));
  const beam = s.group(s.box(6.9, 0.3, 0.6, 'deep', { r: 0.05, at: [0, 0, -0.3] })); for (const x of [-3.25, 3.25]) beam.add(s.cyl(0.21, 0.5, 'deep', { at: [x, 0, -0.3] })); root.add(beam);
  const plates = Array.from({ length: 10 }, (_, i) => { const m = s.cyl(0.98, 0.14, i % 2 ? '#3c4045' : '#4a4f55', { at: [0, 0.24 + i * 0.15, -0.3], rough: 0.5, metal: 0.5 }); beam.add(m, ); return m; }); beam.add(s.cyl(0.06, 1.75, 'steel', { at: [0, 1.0, -0.3] }));
  const BR = 5 * U; for (const x of Object.values(X)) beam.add(s.cyl(0.3, 0.42, 'deep', { at: [x, -0.32, 0] }), s.cyl(0.6, 0.42, 'iron', { top: 0.36, at: [x, -0.72, 0], rough: 0.45 }), s.cyl(0.62, 0.07, 'gold', { at: [x, -0.94, 0] }), s.ball(BR, 'steel', { at: [x, -0.68 - BR * 0.92, 0], rough: 0.12, metal: 0.95 })); const TIP = -0.68 - BR * 1.92; // lowest point of the balls
  const LOOK = { copper: ['copper', {}], tin: ['#d3d8da', { metal: 0.8, rough: 0.35 }], bronze: ['#b98435', { metal: 0.88, rough: 0.3 }] }, blocks = {};
  for (const [k, x] of Object.entries(X)) {
    const [name, look] = LOOK[k], g = s.group(s.box(1.72, TOP - 0.28, 1.6, name, { ...look, r: 0.03, at: [0, (TOP - 0.28) / 2 + 0.26, 0] })), skin = s.mesh(dish(THREE), name, { ...look, side: 'double' }); skin.material = skin.material.clone(); g.children[0].material = skin.material; g.add(skin); g.position.x = x; root.add(g); blocks[k] = { g, skin, x };
  }
  const press = { u: 0, on: true }, HB = () => ({ copper: hardness(0), tin: 5, bronze: hardness(p.tin) });
  /** A sheet of rings: the first ones line the dent, the others run out to the edge of the block. */
  function dent(k, depth) {
    const D = depth * U, a = Math.sqrt(Math.max(0, D * (2 * BR - D))), pos = blocks[k].skin.geometry.attributes.position;
    for (let i = 0; i <= RINGS; i++) for (let q = 0; q <= SEGS; q++) {
      const an = (q / SEGS) * TAU, c = Math.cos(an), n = Math.sin(an), wall = Math.min(0.835 / Math.max(1e-6, Math.abs(c)), 0.775 / Math.max(1e-6, Math.abs(n))), inside = i <= RINGS / 2, u = inside ? i / (RINGS / 2) : i / (RINGS / 2) - 1, rr = inside ? Math.max(0.02, a) * u : lerp(Math.max(0.02, a), wall, u ** 1.6);
      pos.setXYZ(i * (SEGS + 1) + q, c * rr, TOP + (inside ? BR - D - Math.sqrt(Math.max(0, BR * BR - rr * rr)) + (a < 0.02 ? D : 0) : 0) + 0.16 * D * Math.exp(-5 * ((rr - a) / (0.5 * a + 0.03)) ** 2), n * rr);
    }
    pos.needsUpdate = true; blocks[k].skin.geometry.computeVertexNormals();
  }
  // The block is solid: cut a hollow for deep dents by lowering its top.
  for (const k of Object.keys(blocks)) blocks[k].g.children[0].scale.y = 0.62, blocks[k].g.children[0].position.y = 0.26 + ((TOP - 0.28) * 0.62) / 2;
  for (const k of Object.keys(blocks)) { const [name, look] = LOOK[k], h = TOP - 0.26; for (const [w, d2, x, z] of [[1.72, 0.05, 0, 0.775], [1.72, 0.05, 0, -0.775], [0.05, 1.6, 0.835, 0], [0.05, 1.6, -0.835, 0]]) { const m = s.box(w, h, d2, name, { ...look, r: 0.02, at: [x, 0.26 + h / 2, z] }); m.material = blocks[k].skin.material; blocks[k].g.add(m); } }
  // On the bench: copper in the shape of an ox hide, a small bar of tin, a bronze axe with its shaft.
  const hide = []; for (const [cx, cy, sx, sy] of [[1, 0.62, 1, 1], [-1, 0.62, -1, 1], [-1, -0.62, -1, -1], [1, -0.62, 1, -1]]) hide.push([cx * 0.62, cy * 0.62], [cx + sx * 0.12, cy], [cx, cy + sy * 0.12]); const HIDE = [[-0.6, 0.42], [-0.98, 0.72], [-1.12, 0.56], [-0.78, 0.2], [-0.78, -0.2], [-1.12, -0.56], [-0.98, -0.72], [-0.6, -0.42], [0, -0.36], [0.6, -0.42], [0.98, -0.72], [1.12, -0.56], [0.78, -0.2], [0.78, 0.2], [1.12, 0.56], [0.98, 0.72], [0.6, 0.42], [0, 0.36]];
  root.add(s.extrude(HIDE.map(([x, y]) => [x * 1.05, y * 1.05]), 0.12, 'copper', { bevel: 0.035, rot: [-Math.PI / 2, 0, 0.15], at: [-4.6, 0.1, 1.35], rough: 0.5 }), s.extrude([[-0.5, 0], [0.5, 0], [0.42, 0.2], [-0.42, 0.2]], 0.34, '#d3d8da', { bevel: 0.03, metal: 0.8, rough: 0.4, at: [-2.5, 0.03, 1.75], rot: [0, 0.2, 0] }));
  const axe = s.group(); const blade = s.extrude([[-0.92, -0.15], [-0.4, -0.13], [0.1, -0.16], [0.44, -0.34], [0.56, -0.48], [0.68, -0.28], [0.73, 0], [0.68, 0.28], [0.56, 0.48], [0.44, 0.34], [0.1, 0.16], [-0.4, 0.13], [-0.92, 0.15]], 0.1, LOOK.bronze[0], { bevel: 0.045, ...LOOK.bronze[1] });
  axe.add(blade, s.loft([{ at: [0, 0.32, 0], r: [0.1, 0.12] }, { at: [-0.35, 0.36, 0], r: [0.15, 0.15] }, { at: [-0.62, 0.1, 0], r: [0.17, 0.16] }, { at: [-0.72, -0.8, 0], r: [0.12, 0.11] }, { at: [-0.8, -2.2, 0], r: [0.1, 0.09] }, { at: [-0.86, -3.1, 0], r: [0.13, 0.11] }], 'darkwood', { seg: 20, steps: 8 })); blade.position.set(0.5, 0.1, 0); blade.rotation.z = -0.12; for (let i = 0; i < 6; i++) axe.add(s.ring(0.175, 0.024, 'leaf', { at: [-0.3 + i * 0.075, 0.27 - i * 0.012, 0], rot: [0, Math.PI / 2, 0], seg: 24, tex: 'leather' }));
  axe.rotation.set(-Math.PI / 2, 0, -1.72); axe.scale.setScalar(0.85); axe.position.set(3.5, 0.14, 1.7); root.add(axe);
  // Enlarged: rows of atoms under the balls.
  const LN = [lens(s, root, [-4.45, 4.05, 0.4], 1.6, [X.copper - 0.1, TOP - 0.05, 0.75]), lens(s, root, [4.45, 4.05, 0.4], 1.6, [X.bronze + 0.1, TOP - 0.05, 0.75])], mol = LN.map((g) => dots(s, g, 120, { cast: false, metal: 0.45, rough: 0.35 })), arr = LN.map((g) => [1, -1].map((k) => { const a = s.arrow('hot', { r: 0.05 }); g.add(a); a.k = k; return a; }));
  const RA = 0.17, NR = 8, NC = 10, TINS = [[4, 6], [2, 2], [6, 2], [5, 9], [1, 7], [3, 9]], tinTone = '#e4e8ea';
  s.label('copper', () => root.visible && [X.copper, 0.45, 0.85], { side: 'bottom' }); s.label('tin', () => root.visible && [0, 0.45, 0.85], { side: 'bottom' }); const nameB = s.label('bronze', () => root.visible && [X.bronze, 0.45, 0.85], { side: 'bottom' });
  s.anchor('dentC', () => root.visible && [X.copper, TOP - 0.02, 0.1]); s.anchor('tinBlock', () => root.visible && [0.35, TOP, 0.55]); s.anchor('dentB', () => root.visible && [X.bronze, TOP - 0.02, 0.1]); s.anchor('slipAt', () => root.visible && [-4.45, 4.05, 0.62]); s.anchor('lockAt', () => root.visible && [4.45 + pinAt[0], 4.05 + pinAt[1], 0.62]); s.anchor('axe', () => root.visible && [3.5, 0.25, 2.25]);
  const pinAt = [0, 0.1]; let clock = 1, slipC = 0, slipB = 0; const deep = {}, tone = new THREE.Color();
  const api = {
    root,
    press() { press.u = 0; press.on = true; },
    alloy() { tone.copy(s.tone('copper')).lerp(s.tone('#c29a45'), clamp(p.tin / 10, 0, 1)); blocks.bronze.skin.material.color.copy(tone); nameB.set(p.tin ? `bronze, ${fmt(p.tin, p.tin % 1 ? 1 : 0)} % tin` : 'still pure copper'); api.press(); },
    dents() { api.press(); },
    update(dt, t) {
      // One stroke: down, press, up. The load grows while the balls sink in.
      if (press.on) { press.u += dt / 4.4; if (press.u >= 1) { press.u = 1; press.on = false; } }
      const u = press.u, hb = HB(), push = p.load > 0 ? seg(u, 0.22, 0.6) : 0;
      for (const k of Object.keys(blocks)) { const h = dentOf(p.load * push, hb[k]); if (deep[k] !== h) { dent(k, h); deep[k] = h; } }
      // The beam rests on the hardest block; the rams of the others are longer by the difference, so all balls carry the same load.
      const sink = dentOf(p.load * push, hb.bronze) * U, lift = 1.35 * (1 - seg(u, 0, 0.2)) + 1.35 * seg(u, 0.7, 0.95); beam.position.y = TOP - TIP - sink + lift;
      plates.forEach((m, i) => { m.visible = i < Math.round(p.load / 100); });
      // Atoms: one row after the other glides by one place, not all at once but like a fold running through a carpet.
      const strain = (hbx) => dentOf(p.load, hbx) * 7; const work = seg(u, 0.24, 0.66); slipC = strain(hb.copper) * work; slipB = strain(hb.bronze) * work;
      LN.forEach((g, q) => {
        const d = mol[q], slip = q ? slipB : slipC, holds = q && p.tin > 0.4, pushing = push > 0.02 && u < 0.68, n = holds ? Math.max(1, Math.round(80 * atomShare(p.tin))) : 0; d.begin();
        let whole = Math.floor(slip), fold = slip - whole; if (holds) { fold = whole ? 0.42 : Math.min(fold, 0.42); whole = Math.min(whole, 1); }
        const shake = pushing && holds ? Math.sin(t * 7) * 0.012 : 0;
        for (let r = 0; r < NR; r++) {
          const up = r - 3; // rows above the middle are carried along; the fold runs from left to right
          for (let i = -NC; i < NC; i++) {
            const id = (((i + 5) % NC) + NC) % NC, tin = TINS.findIndex((q2) => q2[0] === r && q2[1] === id), big = tin >= 0 && tin < n, place = i + (r % 2) * 0.5 + (up > 0 ? whole : 0), k = up > 0 ? sm((fold * (NC + 9) - 4.5 - place) / (5 + up) + 0.5) : 0;
            let sx = 0, sy = 0; if (n && !big) for (let m = 0; m < n; m++) { const [tr, ti] = TINS[m], dx = (((id - ti + 5) % NC) + NC) % NC - 5 + ((r % 2) - (tr % 2)) * 0.5, dy = r - tr, l = Math.hypot(dx, dy); if (l < 2.2) { sx += (dx / l) * 0.028 / l; sy += (dy / l) * 0.028 / l; } }
            const x = (place + k) * RA * 2 + sx + (up > 0 ? shake : 0), y = (r - 3.5) * RA * 1.74 + sy, f = g.fade(x, y); if (f > 0.02) d.put(x, y, 0, (big ? RA * 1.15 : RA * 0.98) * f, big ? tinTone : id === 4 ? '#6d3216' : 'copper');
            if (q && tin === 0 && Math.abs(x) < 1.2) { pinAt[0] = x; pinAt[1] = y; }
          }
        }
        d.end(); for (const a of arr[q]) { const k = a.k, l = pushing ? 0.35 + 0.0009 * p.load : 0.001; a.set([-k * 0.35, k * 1.36, 0.25], [-k * 0.35 + k * l, k * 1.36, 0.25]); }
      });
      if ((clock += dt) < 0.12) return; clock = 0;
      const w = (hbx) => { const h = dentOf(p.load, hbx); return 2 * Math.sqrt(Math.max(0, h * (10 - h))); }; s.read('a', p.load ? `Dents: copper ${fmt(w(hb.copper), 1)} mm, tin ${fmt(Math.min(10, w(hb.tin)), 1)} mm, bronze ${fmt(w(hb.bronze), 1)} mm wide` : 'No weight, no dent'); s.read('b', p.tin ? `Bronze is ${fmt(hb.bronze / hb.copper, 1)} times as hard as copper` : 'Without tin both blocks are the same'); s.read('c', p.tin ? `One atom in ${fmt(1 / atomShare(p.tin), 0)} is tin` : 'Tin'); s.read('d', `It takes ${fmt(yieldAt(p.tin) / yieldAt(0), 1)} times the force of copper to bend it for good`);
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 41 }, (_, i) => [i / 4, hardness(i / 4)]), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 82, h: h - 38, xmin: 0, xmax: 10, ymin: 0, ymax: 100, grid: 4, c, xlabel: '10 % tin', series: [{ data, color: c.accent, width: 2.6 }, { data: [[0, 5], [10, 5]], color: c.muted, width: 1.4, dash: [4, 5] }] });
      label(ctx, 'hardness', mx(0) + 5, my(100) + 10, { color: c.muted, size: 11 }); label(ctx, '0', 52, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'pure copper', mx(0) + 8, my(45) + 20, { color: c.muted, size: 12 }); label(ctx, 'pure tin', mx(5), my(5) - 6, { color: c.muted, size: 12, align: 'center' });
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.tin), my(hardness(p.tin)), 6, 0, 7); ctx.fill(); if (p.tin >= 1.5) label(ctx, 'bronze', Math.min(mx(p.tin), w - 50), my(hardness(p.tin)) + 22, { color: c.accent, size: 12, align: 'center' });
    },
  };
  return api;
}

// ---------- 3. a drinks can ----------

/** Drinks can standing at the origin, h tall. */
function canShape(s, h, name, look) { const r = h * 0.27; return [s.lathe([[r * 0.72, 0], [r * 0.8, 0.0], [r, h * 0.07], [r, h * 0.86], [r * 0.83, h * 0.95], [r * 0.86, h * 0.985], [r * 0.8, h]], name, { rough: 0.35, metal: 0.35, side: undefined, ...look }), s.lathe([[0.001, h * 0.95], [r * 0.74, h * 0.95], [r * 0.8, h * 1.0], [r * 0.86, h * 0.985]], '#d5dadd', { metal: 0.85, rough: 0.3 })]; }

/** A can that has been through the press: flat, dented and a little bent. */
function crushed(g) { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i) - 0.18, z = q.getZ(i), w = 0.03 * Math.sin(y * 34 + x * 11) + 0.02 * Math.sin(x * 40 - y * 17); q.setXYZ(i, x * 1.22 + 0.04 * Math.sin(y * 15), y * 0.8, z * 0.42 + w); } g.computeVertexNormals(); return g; }

function aluminium(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), AL = ['#d3d9dd', { metal: 0.85, rough: 0.32 }];
  root.add(s.box(14, 0.2, 5.6, 'concrete', { at: [0, -0.1, -0.5] }), s.box(4.6, 0.2, 5.6, 'concrete', { at: [9.6, -0.1, -0.5] })); s.add(s.ground(-0.2), undefined, undefined, undefined, root);
  // Heaps: four kilograms of bauxite give two of white oxide and one of metal.
  const rockGeo = new THREE.DodecahedronGeometry(1, 0); { const g = s.many(rockGeo, 170, 'white', { rough: 0.95, flat: true }); root.add(g.mesh); const cols = ['#a9553a', '#8f4530', '#bd6b49'].map(s.tone); for (let i = 0; i < 170; i++) { const a = rand() * TAU, q = Math.sqrt(rand()) * 0.95; g.at(i, -6 + Math.cos(a) * q, Math.max(0.05, 0.82 * (1 - q / 0.98) + rand.range(-0.06, 0.05)), 0.1 + Math.sin(a) * q, rand.range(0.08, 0.15)).tint(i, cols[i % 3]); } g.done(); }
  root.add(s.lathe([[0.74, 0], [0.62, 0.08], [0.35, 0.33], [0.1, 0.53], [0.001, 0.56]], '#f7f5f0', { at: [-4.45, 0, 0.35], tex: 'snow', side: undefined }));
  // Electrolysis cell, open at the front: steel tub, carbon lining, salt bath, carbon blocks hanging from the current bar.
  const cell = s.group(); cell.position.set(-2.1, 0, 0); root.add(cell); const W = 2.7, D = 1.6;
  cell.add(s.box(W, 0.12, D, 'iron', { at: [0, 0.16, 0] }), s.box(0.12, 1.1, D, 'iron', { at: [-W / 2 + 0.06, 0.65, 0] }), s.box(0.12, 1.1, D, 'iron', { at: [W / 2 - 0.06, 0.65, 0] }), s.box(W, 1.1, 0.12, 'iron', { at: [0, 0.65, -D / 2 + 0.06] }), s.box(W - 0.24, 0.2, D - 0.12, '#3a3b3d', { at: [0, 0.32, 0.03], rough: 0.8 }), s.box(0.16, 0.85, D - 0.12, '#3a3b3d', { at: [-W / 2 + 0.2, 0.76, 0.03], rough: 0.8 }), s.box(0.16, 0.85, D - 0.12, '#3a3b3d', { at: [W / 2 - 0.2, 0.76, 0.03], rough: 0.8 }));
  const metal = s.box(W - 0.56, 0.2, D - 0.24, '#f0c9a4', { at: [0, 0.52, 0.03], glow: 0.35, metal: 0.4, rough: 0.2, r: 0.01 }), bath = s.box(W - 0.56, 0.44, D - 0.24, '#ff9a45', { at: [0, 0.84, 0.03], opacity: 0.5, glow: 0.55, cast: false, r: 0 }); bath.renderOrder = 3; cell.add(metal, bath);
  for (const x of [-0.68, 0, 0.68]) cell.add(s.box(0.52, 0.5, 1.05, '#2f3032', { at: [x, 1.02, -0.04], rough: 0.85, r: 0.03 }), s.box(0.5, 0.015, 1.03, '#ff7a30', { at: [x, 0.765, -0.04], glow: 0.7, r: 0 }), s.cyl(0.055, 0.85, 'steel', { at: [x, 1.65, -0.04] })); cell.add(s.box(W + 0.2, 0.18, 0.24, 'copper', { at: [0, 2.05, -0.04] })); for (const x of [-W / 2, W / 2]) cell.add(s.box(0.12, 1.95, 0.12, 'iron', { at: [x, 1.0, -D / 2 - 0.05] }), s.box(0.1, 0.1, 0.8, 'iron', { at: [x, 1.92, -0.45] }));
  const ion = dots(s, cell, 70, { cast: false }), IO = Array.from({ length: 22 }, (_, i) => ({ u: rand(), x: rand.range(-1, 1), z: rand.range(0.62, 0.72), k: i % 5 < 2 })), CO = Array.from({ length: 9 }, (_, i) => ({ u: i / 9, x: [-0.34, 0.34, 1.0, -1.0][i % 4] + rand.range(-0.05, 0.05) }));
  // Bales of crushed cans; a tilting furnace over a flame.
  const cols = ['#c9402c', '#2f6fb3', '#4c9a5b', '#d9a93a', '#d3d9dd', '#7450a8', '#d3d9dd'], [flatBody, flatEnds] = canShape(s, 0.36, 'white').map((m) => crushed(m.geometry)), bale = s.many(flatBody, 190, 'white', { metal: 0.45, rough: 0.4, side: 'double', flat: true }), ends = s.many(flatEnds, 190, '#d5dadd', { metal: 0.8, rough: 0.3, side: 'double' }); root.add(bale.mesh, ends.mesh); const q4 = new THREE.Quaternion(), eu = new THREE.Euler();
  for (let i = 0; i < 190; i++) { const layer = Math.floor(i / 38), a = i % 38, edge = a < 26, side = a % 4, v = rand.range(-0.5, 0.5); let x, z; if (edge) { x = side < 2 ? (side ? 0.5 : -0.5) : v; z = side < 2 ? v : side === 2 ? 0.5 : -0.5; } else { x = rand.range(-0.45, 0.45); z = rand.range(-0.45, 0.45); } eu.set(Math.PI / 2 + rand.range(-0.35, 0.35), rand.range(-0.4, 0.4), rand() * TAU); const at = [5.95 + x * 1.1, 0.12 + layer * 0.21, 0.15 + z * 1.1, rand.range(0.95, 1.15), q4.setFromEuler(eu)]; bale.turn(i, ...at).tint(i, s.tone(cols[i % 7])); ends.turn(i, ...at); } bale.done(); ends.done(); for (const k of [-0.3, 0.3]) for (const [a, b, sx, sy] of [[0, 1.13, 1.4, 0.03]]) root.add(s.box(sx, sy, 0.05, 'iron', { at: [5.95 + a, b, 0.15 + k], r: 0 }), s.box(0.03, 1.1, 0.05, 'iron', { at: [5.95 - 0.7, 0.57, 0.15 + k], r: 0 }), s.box(0.03, 1.1, 0.05, 'iron', { at: [5.95 + 0.7, 0.57, 0.15 + k], r: 0 }));
  const oven = s.group(); oven.position.set(3.6, 0, 0); root.add(oven);
  oven.add(s.lathe([[0.7, 0.1], [0.78, 0.14], [0.78, 1.28], [0.72, 1.34], [0.62, 1.34], [0.62, 0.2], [0.001, 0.2]], 'bricks', { from: Math.PI / 2 - 0.5, arc: Math.PI + 1 }), s.lathe([[0.8, 0.14], [0.8, 1.24]], 'iron', { from: Math.PI / 2 - 0.5, arc: Math.PI + 1 }), s.cyl(0.86, 0.12, 'iron', { at: [0, 0.06, 0] }), s.lathe([[0.001, 0.52], [0.26, 0.52], [0.4, 0.62], [0.46, 1.42], [0.5, 1.46], [0.42, 1.46], [0.36, 0.7], [0.001, 0.62]], '#5a5450', { rough: 0.8 }));
  const melt = s.disc(0.43, '#ffd2a0', { at: [0, 1.36, 0], glow: 0.5, metal: 0.3 }), flames = [-0.4, 0, 0.4].map((x) => { const g = s.glow('#ff9a3c', 0.62, { opacity: 0.8 }); g.position.set(x, 0.38, 0.4); oven.add(g); return g; }); oven.add(melt, s.cyl(0.05, 0.9, 'orange', { rot: [0, 0, Math.PI / 2], at: [0.95, 0.3, 0.35] }));
  const fall = Array.from({ length: 5 }, (_, i) => { const g = s.group(...canShape(s, 0.42, cols[i % 4])); oven.add(g); return g; });
  // The metal itself is the same: two bars, one new can each.
  const barOf = (x, y, z) => s.extrude([[-0.36, 0], [0.36, 0], [0.29, 0.2], [-0.29, 0.2]], 0.3, AL[0], { ...AL[1], bevel: 0.025, at: [x, y, z] }); for (const [x, y, z] of [[-0.05, 0.03, 0.4], [0.9, 0.03, 0.4], [-0.05, 0.03, 0.85], [0.9, 0.03, 0.85], [0.42, 0.28, 0.62]]) root.add(barOf(x, y, z));
  const hero = s.group(...canShape(s, 0.95, 'accent', { rough: 0.3 })); hero.position.set(1.75, 0, 1.5); root.add(hero);
  // Energy: one block is one megajoule, for one kilogram of metal.
  const E = 0.225, mat = { rough: 0.4 }, cube = new THREE.BoxGeometry(E * 0.9, E * 0.9, E * 0.9), stack = (n, x, z, nx, nz) => { const m = s.many(cube, n, '#dd9a12', mat); root.add(m.mesh); for (let i = 0; i < n; i++) m.at(i, x + ((i % nx) - (nx - 1) / 2) * E, E / 2 + Math.floor(i / (nx * nz)) * E, z + ((Math.floor(i / nx) % nz) - (nz - 1) / 2) * E); m.done(); return m; };
  stack(NEW, -4.35, -1.7, 4, 3); stack(8, 4.75, 1.35, 4, 2); const mixed = stack(NEW, 0.85, -1.5, 4, 3);
  s.label(`new metal: ${NEW} blocks`, () => root.visible && p.rounds === 0 && [-4.35, 3.65, -1.7], { side: 'top' }); s.label('old cans: 8 blocks', () => root.visible && [4.75, 0.1, 1.6], { side: 'bottom' }); const mixTag = s.label('', () => root.visible && [0.85, 0.1 + mixH, -1.5], { side: 'top', tone: 'warn' }); let mixH = 1;
  // A hundred cans on a pallet, further to the right.
  const PX = 9.6; for (let i = 0; i < 7; i++) root.add(s.box(3.6, 0.07, 0.38, 'wood', { at: [PX, 0.19, -1.6 + i * 0.53] })); for (const x of [-1.6, 0, 1.6]) root.add(s.box(0.22, 0.15, 3.55, 'darkwood', { at: [PX + x, 0.075, 0] }));
  const [bodyM, lidM] = canShape(s, 0.52, 'accent'), body = s.many(bodyM.geometry, 100, 'accent', { metal: 0.35, rough: 0.35 }), lid = s.many(lidM.geometry, 100, '#d5dadd', { metal: 0.85, rough: 0.3, side: 'double' }); root.add(body.mesh, lid.mesh); const ghost = s.many(new THREE.CylinderGeometry(0.14, 0.14, 0.012, 24), 100, 'muted', { opacity: 0.35, cast: false }); root.add(ghost.mesh);
  const order = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = rand.int(0, i); [order[i], order[j]] = [order[j], order[i]]; } const rank = []; order.forEach((id, k) => { rank[id] = k; }); const up = Array(100).fill(1);
  s.anchor('potAt', () => root.visible && [-2.1, 0.95, 0.75]); s.anchor('blocksNew', () => root.visible && [-4.3, 2.6, -1.3]); s.anchor('blocksOld', () => root.visible && [4.75, 0.35, 1.5]); s.anchor('blocksMix', () => root.visible && [0.85, mixH * 0.7, -1.1]); s.anchor('bale', () => root.visible && [5.95, 0.8, 0.8]); s.anchor('meltAt', () => root.visible && [3.6, 1.36, 0.2]); s.anchor('ingot', () => root.visible && [0.45, 0.45, 0.75]); s.anchor('crateAt', () => root.visible && [PX - 0.2, 0.6, 1.2]);
  const mix = () => (NEW * (100 - p.share) + OLD * p.share) / 100, left = () => 100 * (p.share / 100) ** p.rounds; let clock = 1;
  return {
    root, refresh() { const n = Math.round(mix()); mixed.show(n); mixH = Math.ceil(n / 12) * E; mixTag.set(`your mix: ${n} blocks`); },
    update(dt, t) {
      // In the bath: aluminium ions sink to the metal, oxygen goes to the carbon and leaves with it as carbon dioxide.
      ion.begin(); for (const o of IO) { o.u += dt * 0.2; if (o.u > 1) { o.u -= 1; o.x = rand.range(-1, 1); } const y = o.k ? lerp(1.0, 0.63, o.u) : lerp(0.68, 0.8, o.u), r = Math.min(1, o.u * 6, (1 - o.u) * 6), x = o.k ? o.x : lerp(o.x, Math.round(o.x / 0.68) * 0.68, o.u * 0.8); ion.put(x, y, o.z, (o.k ? 0.05 : 0.058) * r, o.k ? '#eef2f4' : ATOM.O[0]); }
      for (const o of CO) { o.u = (o.u + dt * 0.3) % 1; const y = 0.95 + o.u * 1.15, x = o.x + Math.sin(o.u * 9 + o.x * 5) * 0.05, r = Math.min(1, o.u * 8, (1 - o.u) * 4); ion.put(x, y, 0.5, 0.045 * r, ATOM.C[0]); ion.put(x + 0.06, y + 0.01, 0.5, 0.04 * r, ATOM.O[0]); ion.put(x - 0.06, y - 0.01, 0.5, 0.04 * r, ATOM.O[0]); } ion.end();
      flames.forEach((g, i) => { g.scale.setScalar(0.6 + 0.12 * Math.sin(t * 11 + i * 2)); });
      fall.forEach((g, i) => { const u = (t * 0.16 + i / 5) % 1; g.visible = u < 0.72; const v = u / 0.72; g.position.set(lerp(1.05, 0, sm(v * 1.6)) + Math.sin(i * 3) * 0.12, v < 0.62 ? lerp(2.1, 2.5, Math.sin(v / 0.62 * Math.PI)) : lerp(2.1, 1.25, ((v - 0.62) / 0.38) ** 2), Math.cos(i * 5) * 0.12); g.rotation.set(t * 1.3 + i, 0, t * 0.9 + i * 2); g.scale.setScalar(v > 0.9 ? 1 - (v - 0.9) * 5 : Math.min(1, v * 8)); });
      const n = left(); for (let i = 0; i < 100; i++) { const goal = rank[i] < Math.round(n) ? 1 : 0; up[i] += clamp(goal - up[i], -dt * 1.8, dt * 1.8); const x = PX - 1.49 + (i % 10) * 0.33, z = -1.49 + Math.floor(i / 10) * 0.33; if (up[i] > 0.02) { body.at(i, x, 0.225, z, up[i]); lid.at(i, x, 0.225, z, up[i]); } else { body.hide(i); lid.hide(i); } ghost.at(i, x, 0.232, z, 1); } body.done(); lid.done(); ghost.done(); hero.rotation.y = t * 0.3;
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(mix(), 0)} MJ for one kilogram of metal, which makes about 75 cans`); s.read('b', `${fmt((1 - mix() / NEW) * 100, 0)} % less energy than with new metal only`); s.read('c', `${fmt((mix() / 75) * 1000 / 32, 0)} ml of petrol for each can, counted as energy`); s.read('d', p.rounds ? `${fmt(n, 0)} of 100 cans are left after ${p.rounds} round${p.rounds > 1 ? 's' : ''}` : 'The metal itself never wears out');
    },
    chart(ctx, w, h, c) {
      const x0 = 52, bw = (w - x0 - 24) / 11, Y = (v) => h - 28 - (v / 100) * (h - 48); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const v of [0, 50, 100]) { ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(w - 20, Y(v)); ctx.stroke(); label(ctx, String(v), x0 - 7, Y(v) + 4, { color: c.muted, size: 11, align: 'right' }); }
      for (let i = 0; i <= 10; i++) { const v = 100 * (p.share / 100) ** i; ctx.fillStyle = i === p.rounds ? c.accent : c.faint; ctx.globalAlpha = i <= p.rounds ? 1 : 0.45; ctx.fillRect(x0 + i * bw + bw * 0.16, Y(v), bw * 0.68, Y(0) - Y(v)); ctx.globalAlpha = 1; label(ctx, String(i), x0 + (i + 0.5) * bw, h - 12, { color: i === p.rounds ? c.accent : c.muted, size: 11, align: 'center' }); }
      label(ctx, 'cans left out of 100, after 0 to 10 rounds', w - 22, 14, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
