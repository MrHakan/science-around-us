// Four models: what is in a portion of food (weight against energy), the burning of one fat molecule with
// every atom counted, collagen with and without vitamin C, and James Lind's trial on board in 1747.
import { fmt, clamp, lerp } from '../kit.js';
import { person, vessel, cup, bloodCell } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';

// Per portion, in grams: whole weight, starch and sugar, protein, fat, fibre (US food composition tables, rounded).
const FOODS = {
  apple: { name: 'medium apple', g: 182, c: 20.7, p: 0.5, f: 0.3, b: 4.4 }, bread: { name: 'slice of white bread', g: 36, c: 17, p: 3.3, f: 1.2, b: 1 },
  cheese: { name: 'piece of cheddar', g: 30, c: 0.9, p: 7, f: 10, b: 0 }, nuts: { name: 'handful of almonds', g: 30, c: 2.7, p: 6.3, f: 15, b: 3.7 },
  oil: { name: 'tablespoon of olive oil', g: 14, c: 0, p: 0, f: 14, b: 0 }, cola: { name: 'can of cola', g: 340, c: 35, p: 0, f: 0, b: 0 },
};
const PARTS = [['c', 'starch and sugar', 'orange', 4], ['p', 'protein', 'violet', 4], ['f', 'fat', 'yellow', 9], ['b', 'fibre', 'green', 2], ['w', 'water', 'sky', 0]];
const kcalOf = (x) => PARTS.reduce((n, [k, , , e]) => n + (x[k] || 0) * e, 0);

export default {
  id: 'nutrition',
  label: 'A plate of food beside two columns that compare its weight with the energy it gives',
  shadow: 7,
  views: {
    home: { from: [1.4, 4, 11.8], at: [0.55, 1.45, 0] },
    fat: { from: [1, 2.4, 13], at: [0.5, 1.9, 0] },
    chain: { from: [-0.5, 2.5, 7.8], at: [-0.3, 2.35, 0] },
    breath: { from: [2.2, 3.2, 9.4], at: [2.9, 2.2, 0] },
    stacks: { from: [15.2, 3.6, 10], at: [14.05, 0.85, 0] },
    rope: { from: [1, 3.2, 10], at: [0, 1.55, 0] },
    strands: { from: [0.8, 3.3, 5.4], at: [0.1, 2.6, 0] },
    vesselWall: { from: [1.2, 1.9, 6.4], at: [0.1, 0.55, 0] },
    deck: { from: [1.2, 5.6, 11.4], at: [0, 0.45, 0.2] },
    pair: { from: [0.9, 2.1, 6.6], at: [0.15, 0.6, 1.2] },
  },
  params: {
    mode: { label: 'Show', value: 'plate', options: [{ value: 'plate', label: 'Food energy', view: 'home' }, { value: 'fat', label: 'Burn fat', view: 'fat' }, { value: 'rope', label: 'Vitamin C', view: 'rope' }, { value: 'trial', label: 'Lind’s trial', view: 'deck' }] },
    food: { label: 'Food', value: 'bread', options: [{ value: 'apple', label: 'Apple' }, { value: 'bread', label: 'Bread' }, { value: 'cheese', label: 'Cheese' }, { value: 'nuts', label: 'Nuts' }, { value: 'oil', label: 'Olive oil' }, { value: 'cola', label: 'Cola' }], when: (p) => p.mode === 'plate' },
    portions: { label: 'Portions', min: 1, max: 4, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'plate' },
    burned: { label: 'Fat burned', min: 0, max: 100, step: 1, value: 12, unit: '%', when: (p) => p.mode === 'fat' },
    weeks: { label: 'Weeks without fresh food', min: 0, max: 16, step: 0.5, value: 0, digits: 1, unit: 'weeks', when: (p) => p.mode === 'rope' },
    day: { label: 'Day of the trial', min: 0, max: 14, step: 0.5, value: 0, digits: 0, when: (p) => p.mode === 'trial' },
  },
  actions: { burn: { label: 'Burn it all', primary: true }, orange: 'Eat an orange a day', reset: 'Reset' },
  readouts: { a: { plate: 'Food', fat: 'Atoms', rope: 'Food', trial: 'Now' }, b: { plate: 'Energy', fat: 'Burned', rope: 'Vitamin C', trial: 'Food' }, c: { plate: 'Weight', fat: 'Energy', rope: 'Collagen', trial: 'Extra' }, d: 'In other words' },
  notes: {
    weight: { title: 'Where the weight comes from', text: 'Most fresh food is mainly water. Water weighs a lot and gives no energy.' },
    energy: { title: 'Where the energy comes from', text: 'The same portion, sorted by energy. A gram of fat counts more than twice as much as a gram of starch.' },
    molecule: { title: 'Fat', text: 'Three long chains of carbon and hydrogen on a short backbone. Your fat cells are full of these.' },
    mouth: { title: 'The way out', text: 'Carbon leaves the body as carbon dioxide, with every breath, day and night.' },
    strand: { title: 'Collagen', text: 'A rope of three strands. It is the most common protein in your body: skin, bone, gums and vessel walls.' },
    wall: { title: 'Vessel wall', text: 'Collagen fibres wrap the vessel and keep it from tearing.' },
    fruit: { title: 'Two oranges and a lemon', text: 'The daily extra for one pair. The others got cider, acid, vinegar, sea water or a spice paste.' },
  },
  anchors: ['oxygen', 'water', 'stackIn', 'stackOut', 'pin', 'leak', 'sick', 'others'],

  build(s) {
    const { p } = s;
    const floor = s.ground(-0.02); // the ship lies in its own sea
    const scenes = { plate: plate(s), fat: burnFat(s), rope: collagen(s), trial: trial(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; floor.visible = v !== 'trial'; }, food: () => scenes.plate.serve(), portions: () => scenes.plate.serve() },
      act: { burn() { s.set('mode', 'fat'); scenes.fat.run(); }, orange() { s.set('mode', 'rope'); s.set('weeks', 0); }, reset() { if (p.mode === 'plate') { s.set('food', 'bread'); s.set('portions', 1); } s.set('burned', 0); s.set('weeks', 0); s.set('day', 0); scenes.fat.stop(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

/** Colours a model point by point: paint(colour, x, y, z). */
function dye(s, m, paint, opts) {
  const p = m.geometry.attributes.position, out = new Float32Array(p.count * 3), k = new s.THREE.Color();
  for (let i = 0; i < p.count; i++) { paint(k, p.getX(i), p.getY(i), p.getZ(i)); k.toArray(out, i * 3); }
  m.geometry.setAttribute('color', new s.THREE.BufferAttribute(out, 3)); m.material = s.mat('#ffffff', { vertexColors: true, ...opts });
  return m;
}
/** Joins still parts of the same material into one mesh each: a ship of a hundred boards costs a handful of draw calls. */
function fuse(s, list) {
  const g = s.group(...list), kinds = new Map(), all = s.group(), v = new s.THREE.Vector3(), turn = new s.THREE.Matrix3(); g.updateMatrixWorld(true);
  g.traverse((o) => { if (o.isMesh) { if (!kinds.has(o.material)) kinds.set(o.material, []); kinds.get(o.material).push(o); } });
  for (const [material, meshes] of kinds) {
    const P = [], N = [], I = [];
    for (const { geometry: q, matrixWorld: m } of meshes) {
      const base = P.length / 3, p = q.attributes.position, n = q.attributes.normal; turn.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(turn).normalize(); N.push(v.x, v.y, v.z); }
      for (let i = 0, c = q.index ? q.index.count : p.count; i < c; i++) I.push(base + (q.index ? q.index.getX(i) : i));
    }
    const q = new s.THREE.BufferGeometry(); q.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new s.THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
    const m = new s.THREE.Mesh(q, material); m.castShadow = m.receiveShadow = true; all.add(m);
  }
  return all;
}
/** Smooth line through a few points of a profile or an outline. */
const smooth = (s, pts, n = 48, closed = false) => new s.THREE.CatmullRomCurve3(pts.map(([x, y]) => new s.THREE.Vector3(x, y, 0)), closed, 'centripetal').getPoints(n).map((v) => [v.x, v.y]);

// ---------- 1. what is in a portion ----------

function plate(s) {
  const { p } = s, { root, take } = own(s);
  take(s.cyl(1.92, 0.12, 'wood', { at: [-2.5, 0.06, 0.2], seg: 72 }));
  take(s.lathe(smooth(s, [[0, 0.04], [0.7, 0.04], [0.78, 0], [0.84, 0.03], [1.05, 0.08], [1.36, 0.17], [1.38, 0.19], [1.35, 0.195], [1.02, 0.11], [0.84, 0.065], [0.6, 0.06], [0, 0.06]], 80), '#e9e5da', { at: [-2.5, 0.12, 0.2], rough: 0.22, seg: 80 })); take(s.ring(1.2, 0.011, 'blue', { at: [-2.5, 0.276, 0.2], rot: [Math.PI / 2, 0, 0], rough: 0.3 }));
  // Fork and knife.
  const fork = take(s.group(s.extrude([[-0.028, -0.6], [0.028, -0.6], [0.02, 0.1], [0.075, 0.2], [0.075, 0.5], [0.05, 0.5], [0.048, 0.26], [0.03, 0.26], [0.028, 0.5], [0.005, 0.5], [0.003, 0.26], [-0.015, 0.26], [-0.018, 0.5], [-0.042, 0.5], [-0.044, 0.26], [-0.054, 0.26], [-0.056, 0.5], [-0.075, 0.5], [-0.075, 0.2], [-0.02, 0.1]], 0.018, 'steel', { bevel: 0.006 }))), knife = take(s.group(s.extrude([[-0.035, -0.62], [0.035, -0.62], [0.03, 0], [0.065, 0.06], [0.06, 0.45], [0, 0.62], [-0.03, 0.6], [-0.03, 0]], 0.02, 'steel', { bevel: 0.006 })));
  [[fork, -4.12], [knife, -0.88]].forEach(([m, x]) => { m.position.set(x, 0.14, 0.2); m.rotation.x = -Math.PI / 2; });
  const slice = smooth(s, [[-0.4, -0.42], [0, -0.44], [0.4, -0.42], [0.44, -0.3], [0.41, 0.12], [0.5, 0.28], [0.44, 0.46], [0.24, 0.53], [0, 0.54], [-0.24, 0.53], [-0.44, 0.46], [-0.5, 0.28], [-0.41, 0.12], [-0.44, -0.3]], 90, true).slice(0, -1), crumb = slice.map(([x, y]) => [x * 0.93, y * 0.93]);
  const red = s.tone('#b32a22'), gold = s.tone('#dba23e'), nut = s.tone('#a9683a'), husk = s.tone('#6e3d20'), drink = s.tone('#c4222b'), wave = s.tone('white');
  const kernel = dye(s, s.lathe(smooth(s, [[0, -0.17], [0.05, -0.155], [0.095, -0.08], [0.1, 0], [0.075, 0.09], [0.03, 0.165], [0, 0.19]], 30), 'brown', { seg: 40 }), (k, x, y, z) => k.lerpColors(nut, husk, 0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 17 + y * 9)), { rough: 0.7 }).geometry, flat = new s.THREE.Quaternion(), spin = new s.THREE.Euler();
  const MAKE = {
    apple: () => s.group(dye(s, s.lathe(smooth(s, [[0, 0.075], [0.05, 0.05], [0.12, 0.005], [0.2, 0.025], [0.3, 0.14], [0.365, 0.3], [0.375, 0.42], [0.33, 0.56], [0.24, 0.65], [0.15, 0.665], [0.07, 0.625], [0.02, 0.57], [0, 0.56]], 60), 'red', { seg: 64 }), (k, x, y, z) => { const a = Math.atan2(z, x); k.lerpColors(red, gold, clamp(0.12 + 0.2 * Math.sin(a * 2 + 1) + 0.12 * Math.sin(a * 23 + y * 6) + Math.max(0, y - 0.52) * 3.4 + Math.max(0, 0.1 - y) * 3, 0, 1)); }, { rough: 0.3 }),
      s.tube([[0, 0.55, 0], [0.01, 0.68, 0], [0.05, 0.8, 0.01]], 0.014, 'darkwood'), s.loft([[0, 0.004], [0.06, 0.06], [0.14, 0.075], [0.22, 0.05], [0.29, 0.003]].map(([d, r]) => ({ at: [0.03 + d, 0.7 + 0.05 * Math.sin(d * 10), d * 0.4], r: [r, 0.005] })), 'leaf')),
    bread: () => { const g = s.group(s.extrude(slice, 0.12, '#a5682f', { bevel: 0.025, rough: 0.8 }), s.extrude(crumb, 0.158, '#f0dfb8', { bevel: 0.008, tex: 'sand', texSize: 0.5 })); g.rotation.set(-Math.PI / 2, 0, 0.2); g.position.y = 0.1; return s.group(g); },
    cheese: () => { const arc = Array.from({ length: 13 }, (_, i) => { const a = -0.36 + (i / 12) * 0.72; return [0.5 - 1.02 * Math.cos(a), 1.02 * Math.sin(a)]; }), g = s.group(s.extrude([[0.5, 0], ...arc.map(([x, y]) => [0.5 + (x - 0.5) * 0.97, y * 0.97])], 0.3, '#eda93a', { bevel: 0.012, rough: 0.5 }), s.extrude([...arc, ...arc.map(([x, y]) => [0.5 + (x - 0.5) * 0.965, y * 0.965]).reverse()], 0.325, '#8c4a24', { bevel: 0.006 })); g.rotation.x = -Math.PI / 2; g.position.y = 0.18; return s.group(g); },
    nuts: () => { const q = s.rng(4), m = s.many(kernel, 15, 'white', { vertexColors: true, rough: 0.7 }); for (let i = 0; i < 15; i++) m.turn(i, q.range(-0.34, 0.34), 0.07 + (i % 3) * 0.075, q.range(-0.3, 0.3), [1, 1, 0.62], flat.setFromEuler(spin.set(Math.PI / 2 + q.range(-0.3, 0.3), q() * 0.4, q() * 6))); m.done(); return s.group(m.mesh); },
    oil: () => { const g = s.group(s.sculpt([{ ball: [0, 0.02, 0], r: [0.34, 0.11, 0.25] }, { ball: [0, 0.075, 0], r: [0.31, 0.115, 0.22], cut: true, melt: 0.01 }, { ball: [0, 0.16, 0], r: [0.6, 0.12, 0.5], cut: true, melt: 0.01 }, { limb: [[0.31, 0.045, 0], [0.62, 0.16, 0]], r: [0.03, 0.026], flat: [1, 0.55, 1], melt: 0.05 }, { limb: [[0.62, 0.16, 0], [1.25, 0.12, 0]], r: [0.026, 0.045], flat: [1, 0.4, 1], melt: 0.03 }], 'steel', { cell: 0.018, melt: 0.03 }), s.ball(1, '#d8a520', { opacity: 0.8, rough: 0.08, at: [0, 0.022, 0], cast: false })); g.children[1].scale.set(0.285, 0.018, 0.2); g.position.y = 0.09; return s.group(g); },
    cola: () => s.group(dye(s, s.lathe(smooth(s, [[0.2, 0.035], [0.255, 0.07], [0.262, 0.12], [0.262, 0.28], [0.262, 0.4], [0.262, 0.5], [0.262, 0.6], [0.262, 0.72], [0.262, 0.86], [0.25, 0.91], [0.215, 0.96]], 140), 'red', { seg: 120 }), (k, x, y, z) => k.lerpColors(wave, drink, clamp((Math.abs(y - 0.5 - 0.1 * Math.sin(Math.atan2(z, x) * 2)) - 0.045) * 60, 0, 1)), { rough: 0.3, metal: 0.35, side: 'double' }),
      fuse(s, [s.lathe([[0, 0.05], [0.15, 0.03], [0.19, 0.005], [0.205, 0.035]], 'steel'), s.lathe([[0.215, 0.958], [0.222, 0.985], [0.21, 0.99], [0.2, 0.965], [0, 0.962]], 'steel'), s.sculpt([{ ball: [0, 0.98, 0.03], r: [0.06, 0.012, 0.085] }, { ball: [0, 0.98, 0.07], r: [0.028, 0.03, 0.026], cut: true, melt: 0.004 }], 'steel', { side: 'double', cell: 0.009, melt: 0.004 })])),
  };
  const PLACES = [[0, 0], [0.55, 0.42], [-0.6, 0.3], [0.05, -0.62]];
  const sets = {};
  for (const [k, make] of Object.entries(MAKE)) sets[k] = PLACES.map(([x, z]) => { const m = take(s.group(make())); m.position.set(-2.5 + x * 1.1, 0.19, 0.2 + z * 1.1); return m; });
  // Two columns of equal height, split by share: what the food weighs and what its energy comes from.
  const bars = [0.75, 2.25].map((x) => { take(s.box(1.16, 0.08, 1.16, 'darkwood', { at: [x, 0.04, 0] })); take(s.box(1, 3.2, 1, 'glass', { opacity: 0.12, r: 0.03, at: [x, 1.68, 0], cast: false, receive: false })); return PARTS.map(([, , col]) => take(s.box(0.9, 1, 0.9, col, { r: 0.004, rough: 0.55 }))); });
  const share = bars.map(() => PARTS.map(() => 0.2));
  const mids = bars.map(() => PARTS.map(() => 1));
  PARTS.forEach(([, name], i) => s.label(name, () => root.visible && share[1][i] > 0.06 && [2.75, mids[1][i], 0.3], { side: 'right', plain: true }));
  s.label('water', () => root.visible && share[0][4] > 0.06 && [0.25, mids[0][4], 0.3], { side: 'left', plain: true });
  s.label('its weight', () => root.visible && [0.75, 3.25, 0], { side: 'top' }); s.label('its energy', () => root.visible && [2.25, 3.25, 0], { side: 'top', tone: 'hot' });
  // One cube = 25 kcal.
  const cubes = take(s.many(s.box(0.3, 0.3, 0.3, 'hot', { r: 0.03 }).geometry, 48, 'hot', { rough: 0.5 }));
  const walker = take(person(s, { h: 1.7, shirt: 'teal' })); walker.position.set(5.2, 0, -1); walker.rotation.y = -0.7;
  s.anchor('weight', () => root.visible && [0.75, Math.max(0.5, mids[0][4]), 0.46]); s.anchor('energy', () => root.visible && [2.25, 1.7, 0.46]);
  let want = null, kcal = 0;
  function serve() {
    for (const [k, list] of Object.entries(sets)) list.forEach((m, i) => { m.visible = k === p.food && i < p.portions; });
    const x = { ...FOODS[p.food] }; x.w = Math.max(0, x.g - x.c - x.p - x.f - x.b); kcal = kcalOf(x) * p.portions;
    want = [PARTS.map(([k]) => x[k] / x.g), PARTS.map(([k, , , e]) => (x[k] * e) / kcalOf(x))];
    const n = Math.round(kcal / 25); for (let i = 0; i < 48; i++) if (i < n) cubes.at(i, -0.55 + (i % 2) * 0.34, 0.16 + Math.floor(i / 4) * 0.33, 1 + (Math.floor(i / 2) % 2) * 0.34); else cubes.hide(i); cubes.done();
    const walk = kcal / 5.2;
    s.read('a', `${p.portions} × ${x.name}`); s.read('b', `${fmt(kcal)} kcal`); s.read('c', `${fmt(x.g * p.portions)} g`); s.read('d', `As much as ${fmt(walk)} min of brisk walking`);
  }
  s.label('1 cube = 25 kcal', () => root.visible && [-0.38, 0, 1.45], { side: 'bottom', plain: true });
  return {
    root, serve,
    update(dt, t) {
      bars.forEach((bar, j) => { let y = 0.08; bar.forEach((m, i) => { const v = share[j][i] += (want[j][i] - share[j][i]) * Math.min(1, dt * 5), h = Math.max(0.0001, v * 3); m.scale.y = h; m.position.set(0.75 + j * 1.5, y + h / 2, 0); m.visible = h > 0.012; mids[j][i] = y + h / 2; y += h; }); });
      walker.walk(t * 5.5, 0.6);
    },
  };
}

// ---------- 2. where the atoms of fat go ----------

function burnFat(s) {
  const { p } = s, { root, take } = own(s);
  // C55 H104 O6 (one common body fat) + 78 O2 → 55 CO2 + 52 H2O. Every ball is one atom.
  const rand = s.rng(8), atoms = [], K = 0.255;
  const add = (el, x, y, z, order) => atoms.push({ el, from: [x, y, z], order, fat: true });
  [18, 16, 18].forEach((n, c) => {
    const y = 3.35 - c * 1.05;
    add('C', -2.5, y, 0, 60 + c); add('O', -2.22, y - 0.17, 0, 58 + c); add('H', -2.7, y + 0.1, 0.2, 60 + c); if (c !== 1) add('H', -2.7, y + 0.1, -0.2, 60 + c); // glycerol, the backbone
    for (let i = 0; i < n; i++) {
      const x = -1.95 + i * K, up = (i % 2 ? 0.09 : -0.09); add('C', x, y + up, 0, (n - i) * 3 + c);
      if (i === 0) { add('O', x, y + 0.3, 0, n * 3 + c); continue; }
      const H = i === n - 1 ? 3 : c === 0 && (i === 8 || i === 9) ? 1 : 2; // the top chain (oleic acid) has one double bond
      for (let h = 0; h < H; h++) add('H', x + (h === 2 ? 0.2 : 0), y + up * 2.6, h === 2 ? 0 : h ? -0.17 : 0.17, (n - i) * 3 + c + h * 0.1);
    }
  });
  const count = (e) => atoms.filter((a) => a.el === e).length;
  for (let i = 0; i < 78; i++) { const a = [-4.6 + rand.range(-0.8, 0.9), 0.5 + rand() * 3.6, rand.range(-1.1, 1.1)], q = rand() * 6; for (const k of [-1, 1]) atoms.push({ el: 'O', from: [a[0] + Math.cos(q) * 0.09 * k, a[1] + Math.sin(q) * 0.09 * k, a[2]], order: 0 }); }
  atoms.nC = count('C'); atoms.nH = count('H');
  // Hand out places in the products.
  const C = atoms.filter((a) => a.el === 'C').sort((a, b) => a.order - b.order), H = atoms.filter((a) => a.el === 'H').sort((a, b) => a.order - b.order), O = [...atoms.filter((a) => a.el === 'O' && !a.fat), ...atoms.filter((a) => a.el === 'O' && a.fat)];
  let o = 0; const nw = Math.floor(H.length / 2);
  const mouth = [3.62, 3.02, 0.42], out = (i, n, a, m) => ({ a, when: (i + 0.5) / n, n: i, m });
  C.forEach((c, i) => { const w = out(i, C.length, 0, 'co2'); c.go = w; for (const k of [-1, 1]) if (O[o]) O[o++].go = { ...w, a: k }; });
  for (let i = 0; i < nw; i++) { const w = out(i, nw, 0, 'h2o'); if (O[o]) O[o++].go = w; H[i * 2].go = { ...w, a: -1 }; H[i * 2 + 1].go = { ...w, a: 1 }; }
  const LOOK = { C: ['#4a4a4c', 1], O: ['#cc3f33', 0.92], H: ['#f4f1ea', 0.62] };
  const balls = take(s.many('ball', atoms.length, 'white', { r: 0.13, seg: 2 })); atoms.forEach((a, i) => balls.tint(i, s.tone(LOOK[a.el][0])));
  const R = Array.from({ length: 60 }, () => [rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1), rand()]);
  const who = take(person(s, { h: 3.4, shirt: 'accent' })); who.position.set(4, 0, 0); who.rotation.y = 0.75;
  const glass = take(vessel(s, { kind: 'beaker', r: 0.62, h: 1.1, level: 0 })); glass.position.set(1.85, 0, 0.7);
  s.label('oxygen you breathe in', () => root.visible && p.burned < 90 && [-4.6, 4.15, 0], { side: 'top', plain: true }); s.label('one fat molecule', () => root.visible && p.burned < 60 && [-0.2, 3.8, 0], { side: 'top' });
  s.label('water', () => root.visible && p.burned > 5 && [1.85, 0.1, 1.3], { side: 'bottom', plain: true }); s.label('carbon dioxide', () => root.visible && p.burned > 5 && [5, 4.35, 0.6], { side: 'top', plain: true });
  // The same sum in kilograms: 10 kg of fat need 29 kg of oxygen and give 28 kg CO2 and 11 kg water.
  const X = 14, cube = s.box(0.43, 0.43, 0.43, 'yellow', { r: 0.035 }).geometry, kg = take(s.many(cube, 80, 'yellow', {})), spot = (x, i) => [x + (i % 3) * 0.46 - 0.46, 0.39 + Math.floor(i / 9) * 0.45, (Math.floor(i / 3) % 3) * 0.46 - 0.46];
  // Each stack stands on a wooden pallet: five boards on three beams.
  const boards = take(s.many(s.box(1.55, 0.05, 0.24, 'wood').geometry, 20, 'wood', { tex: 'wood' })), beams = take(s.many(s.box(0.14, 0.12, 1.55, 'wood').geometry, 12, 'wood', { tex: 'wood' }));
  [-2.6, -0.9, 1.1, 2.8].forEach((x, j) => { for (let i = 0; i < 5; i++) boards.at(j * 5 + i, X + x, 0.145, -0.65 + i * 0.325); for (let i = 0; i < 3; i++) beams.at(j * 3 + i, X + x - 0.66 + i * 0.66, 0.06, 0); }); boards.done(); beams.done();
  [['10 kg fat', -2.6, 10], ['29 kg oxygen', -0.9, 29], ['28 kg carbon dioxide', 1.1, 28], ['11 kg water', 2.8, 11]].forEach(([text, x]) => s.label(text, () => root.visible && [X + x, 0, 0.9], { side: 'bottom', plain: true }));
  for (let i = 0; i < 39; i++) kg.tint(i, s.tone(i < 10 ? 'yellow' : 'red')).tint(39 + i, s.tone(i < 28 ? '#4a4a4c' : 'water'));
  s.anchor('molecule', () => root.visible && [-0.6, 3.35, 0.2]); s.anchor('oxygen', () => root.visible && [-4.4, 2.4, 0.6]); s.anchor('mouth', () => root.visible && mouth); s.anchor('water', () => root.visible && [1.85, 0.5, 1.3]);
  s.anchor('stackIn', () => root.visible && [X - 2.6, 0.7, 0.7]); s.anchor('stackOut', () => root.visible && [X + 1.1, 1.4, 0.7]);
  let going = false, clock = 0, lvl = -1; const pos = [0, 0, 0];
  return {
    root, run() { s.set('burned', 0); going = true; }, stop() { going = false; },
    update(dt, t) {
      if (going) { s.set('burned', Math.min(100, Math.round((p.burned + dt * 14) * 10) / 10)); if (p.burned >= 100) going = false; }
      const b = p.burned / 100;
      atoms.forEach((a, i) => {
        const j = a.fat ? 0.03 : 0.12, f = a.from; pos[0] = f[0] + Math.sin(t * 1.7 + i) * j; pos[1] = f[1] + Math.sin(t * 1.3 + i * 2) * j; pos[2] = f[2] + Math.cos(t * 1.5 + i * 3) * j;
        let size = LOOK[a.el][1]; const g = a.go;
        if (g) {
          const u = clamp((b * 1.12 - g.when) / 0.12, 0, 1);
          if (u > 0) {
            const r = R[g.n], turn = t * 0.8 + g.n, e = u * u * (3 - 2 * u); let to, dx, dy;
            if (g.m === 'co2') { const m = clamp((u - 0.55) / 0.45, 0, 1), fly = [5.1 + r[0] * 1.05, 3.45 + r[1] * 0.75, 0.6 + r[2] * 0.8]; to = mouth.map((q, k) => lerp(q, fly[k], m)); dx = Math.cos(turn) * 0.15 * a.go.a; dy = Math.sin(turn) * 0.15 * a.go.a; } else { to = [1.85 + r[0] * 0.38, 0.2 + (g.n / nw) * 0.75, 0.7 + r[2] * 0.38]; dx = 0.1 * a.go.a; dy = -0.07 * Math.abs(a.go.a); }
            const k = Math.min(1, e * 1.9), mid = [0.6, 2.2, 0.8]; // atoms meet in the cell, then leave together
            for (let q = 0; q < 3; q++) { const way = u < 0.5 ? lerp(pos[q], mid[q], u * 2) : lerp(mid[q], to[q], (u - 0.5) * 2); pos[q] = way; } pos[0] += dx * k; pos[1] += dy * k; size *= g.m === 'h2o' ? 0.85 : 1;
          }
        } else size = b > 0.98 ? 0 : size;
        balls.at(i, pos[0], pos[1], pos[2], size);
      });
      balls.done();
      const v = Math.round(b * 40) / 40; if (v !== lvl) { lvl = v; glass.level(v * 0.9); }
      for (let i = 0; i < 39; i++) { const gone = i < 10 ? i >= 10 * (1 - b) : i - 10 >= 29 * (1 - b); kg.at(i, ...spot(X + (i < 10 ? -2.6 : -0.9), i < 10 ? i : i - 10), gone ? 0.3 : 1); const made = i < 28 ? i < 28 * b : i - 28 < 11 * b; if (made) kg.at(39 + i, ...spot(X + (i < 28 ? 1.1 : 2.8), i < 28 ? i : i - 28)); else kg.hide(39 + i); }
      kg.done(); who.joints.body.scale.setScalar(1 + 0.018 * Math.sin(t * 1.6));
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${atoms.nC} C, ${atoms.nH} H and 6 O atoms of fat, 156 O atoms of air`); s.read('b', `${fmt(b * 10, 1)} of 10 kg of fat`); s.read('c', `${fmt(b * 94)} thousand kcal set free`); s.read('d', `${fmt(b * 8.4, 1)} kg breathed out, ${fmt(b * 1.6, 1)} kg became water`);
    },
  };
}

// ---------- 3. vitamin C holds collagen together ----------

function collagen(s) {
  const { p } = s, { root, take } = own(s);
  const N = 60, L = 6.4, ropes = ['bone', 'sand', 'white'].map((c) => { const r = s.rope(N, c, { r: 0.085, cast: true }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const PINS = 36, pins = take(s.many('ball', PINS, 'red', { r: 0.085 })), pts = ropes.map(() => Array.from({ length: N + 1 }, () => [0, 0, 0]));
  // A small blood vessel, wrapped in the same rope.
  const V = 6.4, VR = 0.62, y0 = 0.55; const wallTube = take(s.lathe([[VR - 0.09, -V / 2], [VR, -V / 2], [VR, V / 2], [VR - 0.09, V / 2], [VR - 0.09, -V / 2]], '#d9776f', { opacity: 0.3, side: undefined, rot: [0, 0, Math.PI / 2], at: [0, y0, 0], cast: false, seg: 64 })); wallTube.material = rimmed(wallTube.material.clone(), 0.6);
  // Each hoop is a rope of two strands, as in the picture above.
  const braid = (h) => s.tube(Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2, b = a * 14 + h * Math.PI, R = VR + 0.045 + Math.cos(b) * 0.026; return [Math.cos(a) * R, Math.sin(a) * R, Math.sin(b) * 0.026]; }), 0.03, 'bone', { closed: true, seg: 220 }), twist = fuse(s, [braid(0), braid(1)]).children[0];
  const hoops = Array.from({ length: 22 }, (_, i) => { const g = take(twist.clone()); g.position.set(-V / 2 + 0.2 + i * 0.286, y0, 0); g.rotation.set(0.12, Math.PI / 2, 0); return g; });
  const cell = bloodCell(s, { r: 0.15 }).geometry, B = 90, cells = take(s.many(cell, B, 'blood', {})), rand = s.rng(5), q = new s.THREE.Quaternion(), e = new s.THREE.Euler();
  const Q = Array.from({ length: B }, () => ({ x: rand.range(-V / 2, V / 2), a: rand() * 6.28, r: Math.sqrt(rand()) * 0.42, out: 0, k: rand() }));
  s.label('collagen, magnified', () => root.visible && [-2.3, 3.35, 0], { side: 'top', plain: true }); s.label('a small blood vessel', () => root.visible && [-2.4, 1.3, 0], { side: 'top', plain: true });
  let loose = 0, pool = 1500, clock = 0; const pinAt = [0, 2.7, 0];
  s.anchor('strand', () => root.visible && pts[0][38]); s.anchor('pin', () => root.visible && pinAt); s.anchor('leak', () => root.visible && [0.9, y0 + VR + 0.25, 0.4]); s.anchor('wall', () => root.visible && [-0.6, y0 + 0.35, VR]);
  return {
    root,
    update(dt, t) {
      // The body holds about 1.5 g and loses about 3 % a day; signs of scurvy appear below about 0.35 g.
      pool = 1500 * Math.exp(-0.03 * p.weeks * 7);
      const want = clamp((520 - pool) / 420, 0, 1); loose += (want - loose) * Math.min(1, dt * 1.6);
      ropes.forEach((r, j) => {
        for (let i = 0; i <= N; i++) { const u = i / N, a = u * 15 + (j * 6.283) / 3 + t * 0.25, sway = loose * (0.32 + 0.24 * Math.sin(u * 9 + j * 2 + t * 1.6)), rad = 0.17 + sway; pts[j][i] = [(u - 0.5) * L, 2.6 + Math.sin(a) * rad + loose * 0.16 * Math.sin(u * 13 + j * 4 + t), Math.cos(a) * rad]; }
        r.set(pts[j]);
      });
      for (let i = 0; i < PINS; i++) { const k = 1 + Math.floor((i / PINS) * (N - 1)), P = pts[i % 3][k], gone = ((i * 7) % PINS) / PINS < loose * 1.05; if (gone) pins.hide(i); else { const l = Math.hypot(P[1] - 2.6, P[2]) || 1; pins.at(i, P[0], P[1] + ((P[1] - 2.6) / l) * 0.1, P[2] + (P[2] / l) * 0.1); if (i === 20) { pinAt[0] = P[0]; pinAt[1] = P[1]; pinAt[2] = P[2]; } } }
      pins.done();
      hoops.forEach((h, i) => { const g = ((i * 5) % 22) / 22 < loose * 0.8; h.scale.setScalar(g ? 1 + loose * 0.12 : 1); h.rotation.x = 0.12 + (g ? loose * 0.5 * Math.sin(i * 3) : 0); h.visible = !(g && loose > 0.85 && i % 3 === 0); });
      wallTube.scale.set(1 + loose * 0.06, 1, 1 + loose * 0.06);
      Q.forEach((c, i) => {
        if (c.out > 0) { c.out += dt * 0.22; if (c.out > 1 || loose < 0.1) { c.out = 0; c.x = -V / 2; } } else { c.x += dt * 1.1; if (c.x > V / 2) c.x -= V; if (loose > 0.4 && c.k < loose * 0.5 && rand() < dt * 0.5 && Math.abs(c.x) < 2.6) c.out = 0.01; }
        const r = c.out ? VR + 0.12 + c.out * 0.75 : c.r; if (!c.out) c.a += dt * 0.3;
        cells.turn(i, c.x, y0 + Math.sin(c.a) * r - (c.out ? c.out * 0.2 : 0), Math.cos(c.a) * r, 1, q.setFromEuler(e.set(c.a + t * 0.6, i, t * 0.5 + i)));
      });
      cells.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', p.weeks < 0.5 ? 'Fresh fruit or vegetables every day' : `${fmt(p.weeks, 1)} weeks on biscuit and salted meat`); s.read('b', `${fmt(pool)} mg left in the body`); s.read('c', pool > 520 ? 'Sound' : pool > 300 ? 'New ropes are getting weak' : 'New ropes fall apart'); s.read('d', pool > 520 ? 'No symptoms' : pool > 300 ? 'Tired, bruises easily' : 'Scurvy: bleeding gums, old wounds open');
    },
  };
}

// ---------- 4. twelve sailors, six remedies ----------

function trial(s) {
  const { p } = s, { root, take } = own(s);
  // A piece of a sailing ship: deck boards with tarred joints, the bulwark with its rail, mast and shrouds.
  const ship = [];
  ship.push(s.box(8.6, 0.06, 5.74, 'black', { at: [0, -0.075, 0], rough: 0.8 }));
  for (let i = 0; i < 11; i++) { const cut = [-1.6, 1.9, 0.2, -2.7, 2.8][i % 5], z = -2.6 + i * 0.52; for (const [a, b, k] of [[-4.3, cut, 0], [cut, 4.3, 1]]) ship.push(s.box(b - a - 0.02, 0.08, 0.498, ['#b48b5e', '#a87f53', '#be966a'][(i * 2 + k) % 3], { tex: 'wood', at: [(a + b) / 2, -0.06, z] })); }
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) ship.push(s.box(8.62 - i * 0.12, 0.27, 0.12, i === 0 ? '#d9b45c' : 'darkwood', { tex: 'darkwood', at: [0, -0.26 - i * 0.28, k * (2.86 - i * i * 0.03)] })); // the hull
  for (const k of [-1, 1]) ship.push(s.box(0.06, 1.05, 5.6, 'darkwood', { at: [k * 4.24, -0.6, 0] }));
  for (let i = 0; i < 3; i++) ship.push(s.box(8.6, 0.2, 0.07, 'darkwood', { at: [0, 0.1 + i * 0.215, -2.92] }));
  for (let i = 0; i < 8; i++) ship.push(s.box(0.13, 0.72, 0.14, '#8a6238', { tex: 'wood', at: [-4.1 + i * 1.17, 0.32, -2.83] })); ship.push(s.box(8.66, 0.09, 0.34, '#a87f53', { tex: 'wood', at: [0, 0.72, -2.88] }));
  ship.push(s.cyl(0.2, 5.6, '#a87f53', { tex: 'wood', top: 0.15, at: [-3.75, 2.75, -1.9] })); ship.push(s.cyl(0.32, 0.16, 'darkwood', { at: [-3.75, 0.05, -1.9] })); for (const y of [0.9, 2.1, 3.3]) ship.push(s.cyl(0.195, 0.07, 'iron', { at: [-3.75, y, -1.9] }));
  const foot = (i) => [-3.05 + i * 0.42, 0.78, -2.9], head = [-3.75, 5.2, -1.95], up = (i, f) => foot(i).map((v, k) => lerp(v, head[k], f)); // shrouds with rungs of rope, the sailors' ladder
  for (let i = 0; i < 4; i++) { ship.push(s.tube([foot(i), up(i, 0.5), head], 0.02, '#5d4a35'), s.ball(0.05, 'darkwood', { at: foot(i) })); }
  for (let j = 1; j < 11; j++) ship.push(s.tube([0, 1, 2, 3].map((i) => up(i, j * 0.075)), 0.011, '#7a6447'));
  const cask = (x, z, k) => { const g = s.group(s.lathe(smooth(s, [[0, 0.02], [0.24, 0.02], [0.25, 0], [0.33, 0.25], [0.345, 0.42], [0.33, 0.59], [0.25, 0.84], [0.24, 0.82], [0, 0.82]], 50), '#94693f', { tex: 'planks', texSize: 1.1, seg: 40 }), ...[[0.1, 0.287], [0.27, 0.34], [0.57, 0.34], [0.74, 0.287]].map(([y, q]) => s.cyl(q, 0.055, 'iron', { open: true, seg: 40, side: 'double', at: [0, y, 0] }))); g.position.set(x, -0.02, z); g.scale.setScalar(k); ship.push(g); };
  cask(3.75, -2.25, 1); cask(3.05, -2.42, 0.86);
  ship.push(s.tube(Array.from({ length: 90 }, (_, i) => { const a = i * 0.42, k = Math.floor(a / 6.283); return [-2.3 + Math.cos(a) * (0.3 - k * 0.012), 0.02 + a * 0.0065, -2.35 + Math.sin(a) * (0.3 - k * 0.012)]; }), 0.028, '#c2a672', { seg: 420, tex: 'fabric' })); // a coil of rope
  take(fuse(s, ship));
  // The sea around it, a round piece with its own waves.
  const SEA = 7.4, water = take(s.mesh(new s.THREE.RingGeometry(0.01, SEA, 90, 26).rotateX(-Math.PI / 2), 'water', { rough: 0.16, cast: false })), swell = water.geometry.attributes.position; water.position.y = -0.92;
  take(s.cyl(SEA, 0.7, 'deep', { open: true, seg: 90, at: [0, -1.28, 0], cast: false })); const roll = (t) => { for (let i = 0; i < swell.count; i++) { const x = swell.getX(i), z = swell.getZ(i); swell.setY(i, 0.05 * Math.sin(x * 1.5 + z * 0.6 + t * 1.1) + 0.035 * Math.sin(z * 2.3 - x * 0.8 + t * 1.5)); } swell.needsUpdate = true; water.geometry.computeVertexNormals(); };
  const orange = (r, x, y, z) => { const m = s.ball(r, 'orange', { tex: 'skin', texSize: 0.1, rough: 0.5, at: [x, y, z] }), hat = s.cone(r * 0.16, r * 0.1, 'leaf', { seg: 6, at: [x, y + r * 0.99, z] }); return s.group(m, hat); };
  const lemon = (x, y, z) => { const m = s.lathe(smooth(s, [[0, -0.135], [0.018, -0.12], [0.03, -0.1], [0.075, -0.06], [0.09, 0], [0.075, 0.06], [0.03, 0.1], [0.014, 0.125], [0, 0.13]], 40), 'yellow', { tex: 'skin', texSize: 0.1, rough: 0.45, side: undefined }); m.position.set(x, y, z); m.rotation.set(0.2, 0.7, 1.4); return m; };
  const ITEMS = [
    ['cider', () => cup(s, { r: 0.13, h: 0.2, name: 'wood', drink: 'gold' }), 0.35], ['weak acid', () => vessel(s, { kind: 'bottle', r: 0.1, h: 0.34, liquid: 'green', level: 0.4 }), 0.08], ['vinegar', () => vessel(s, { kind: 'bottle', r: 0.1, h: 0.34, liquid: 'brown', level: 0.5 }), 0.08],
    ['sea water', () => vessel(s, { kind: 'glass', r: 0.12, h: 0.24, liquid: 'water', level: 0.8 }), 0], ['oranges and lemon', () => s.group(orange(0.13, -0.14, 0.12, 0), orange(0.125, 0.14, 0.12, 0.02), lemon(0.02, 0.09, 0.2)), 1], ['spice paste', () => cup(s, { r: 0.14, h: 0.12, name: 'white', drink: 'brown' }), 0.05],
  ];
  const men = [];
  ITEMS.forEach(([name, make, power], i) => {
    const x = -2.8 + (i % 3) * 2.8, z = i < 3 ? -1.35 : 1.25; const it = take(make()); it.position.set(x, 0, z + 0.95);
    s.label(name, () => root.visible && [x, 0.02, z + 1.15], { side: 'bottom', tone: i === 4 ? 'good' : undefined });
    for (const k of [-1, 1]) { const m = take(person(s, { h: 1.45, shirt: ['accent', 'cold', 'white', 'sand'][(i + (k > 0)) % 4], hair: ['brown', 'black', 'orange'][(i * 2 + (k > 0)) % 3], trousers: '#5c6676' })); m.position.set(x + k * 0.5, 0, z); men.push({ m, power, k, seed: i * 2 + k, well: 0 }); }
  });
  s.anchor('fruit', () => root.visible && [0, 0.25, 2.2]); s.anchor('sick', () => root.visible && [-2.3, 0.85, 1.35]); s.anchor('others', () => root.visible && [2.8, 0.9, -1.3]);
  let clock = 0;
  return {
    root,
    update(dt, t) {
      roll(t);
      men.forEach((w) => {
        // Lind: the citrus pair were almost fit after six days; the cider pair a little better after two weeks.
        const goal = clamp((p.day - (w.power === 1 ? 2 : 7)) / (w.power === 1 ? 4 : 7), 0, 1) * w.power; w.well += (goal - w.well) * Math.min(1, dt * 2.5);
        const u = w.well, J = w.m.joints, sit = 1 - clamp(u * 1.15, 0, 1), breath = Math.sin(t * 1.4 + w.seed) * 0.03;
        w.m.position.y = -0.6 * sit; J.body.rotation.x = -0.32 * sit; J.head.rotation.x = 0.75 * sit + breath; J.head.rotation.z = 0.25 * sit * w.k;
        J.lLeg.rotation.x = J.rLeg.rotation.x = -1.25 * sit; J.lShin.rotation.x = 0.25 * sit; J.rShin.rotation.x = 0.7 * sit; if (sit > 0) J.rLeg.rotation.x -= 0.35 * sit;
        J.lArm.rotation.x = 0.35 * sit - (w.power === 1 ? (1 - sit) * 0.3 : 0); J.rArm.rotation.x = 0.35 * sit; if (w.power === 1 && u > 0.95) { J.rArm.rotation.x = -2.6 + Math.sin(t * 5 + w.seed) * 0.25; w.m.position.y = Math.abs(Math.sin(t * 2.5 + w.seed)) * 0.05; }
      });
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `Day ${fmt(p.day)}: twelve sick sailors, six pairs`); s.read('b', 'The same for all'); s.read('c', 'One remedy for each pair'); s.read('d', p.day < 4 ? 'No difference yet' : p.day < 6 ? 'One pair is getting up' : 'Oranges and lemons: nearly well');
    },
  };
}
