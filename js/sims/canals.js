// Locks and narrow waters. Four scenes: a flight of locks that lifts a ship with valves only, one lock with basins that keep
// part of the water, a giant ship in the Suez Canal from above, and the same canal cut across.
import { fmt, clamp, plot, label } from '../kit.js';
import { ship, person, tree, house, lamp } from '../sim/props.js';

const G = 9.81, KN = 0.5144, RHO = 1025, TAU = Math.PI * 2;
const RISE = 26 / 3, OLD = 33.53 * 304.8, NEW = 55 * 427; // m of one step at Gatun, m² of an old and of a new chamber
const SUEZ = { top: 313, bed: 121, deep: 24, slope: 4 }, GIANT = { l: 400, b: 58.8, t: 16, cb: 0.7 }; // canal profile and ship: investigation report; block coefficient typical

/** Area of the canal on one side of the ship's middle line, and its width at the surface. off: how far the ship is from the middle, towards that side. */
const half = (off) => ({ a: (SUEZ.top / 2 - off) * SUEZ.deep - (SUEZ.slope * SUEZ.deep ** 2) / 2, w: SUEZ.top / 2 - off });
/** Speed of the water along one side as seen from the ship (m/s) and how far its level drops (m): continuity and Bernoulli. */
function past(v, off, beam, draught) {
  const { a, w } = half(off), s = 0.49 * beam * draught; let u = (v * a) / (a - s), z = 0, tight = false;
  for (let i = 0; i < 60; i++) { z = (u * u - v * v) / (2 * G); const left = a - s - w * z, n = left > 0.45 * a ? (v * a) / left : 99; if (n > 1.9 * v) { tight = true; break; } u += (n - u) * 0.6; }
  return { u, z, tight };
}
/** Largest squat in m (Barrass, as given by Briggs 2009): speed in knots, S = part of the canal that the ship fills. */
export const squat = (kn, S, cb = GIANT.cb) => (clamp(5.74 * S ** 0.76, 1, 2) * cb * kn * kn) / 100;
const fillPart = (beam) => (0.98 * beam * GIANT.t) / (((SUEZ.top + SUEZ.bed) / 2) * SUEZ.deep);
/** Push to the nearer bank in N, fitted to the simulator runs of Baric et al. 2021: about 210 kN at 10 knots, 10 m from the foot of the bank. */
const bankForce = (kn, off) => { const room = (SUEZ.top - 2 * SUEZ.slope * GIANT.t - GIANT.b) / 2, f = (d) => 2.9e5 * (kn / 10) ** 4 * 1.27 * Math.exp(-Math.max(0, d) / 32); return f(room - off) - f(room + off); };

export default {
  id: 'canals',
  label: 'Three locks in a row, cut open lengthwise: a ship floats in the lowest chamber and will be lifted step by step to a lake',
  mood: 'sky',
  shadow: 9,
  camera: { under: true },
  views: {
    home: { from: [1.1, 3.4, 15.0], at: [-0.1, 0.95, 0] },
    gate: { from: [-2.6, 1.7, 6.4], at: [-2.0, 0.3, 0] },
    top: { from: [0.6, 2.6, 7.6], at: [3.1, 1.2, 0] },
    basins: { from: [0.9, 2.6, 12.2], at: [0.1, 0.5, 0] },
    above: { from: [1.6, 9.6, 9.6], at: [0.2, -0.3, 0] },
    stern: { from: [-7.4, 3.6, 5.6], at: [-1.6, -0.1, 0.5] },
    stuck: { from: [8.2, 3.6, -5.6], at: [1.3, 0.1, 0.6] },
    cut: { from: [0.9, 2.1, 13.2], at: [0, 0.2, 0] },
    keel: { from: [2.6, 0.5, 6.6], at: [0.7, -0.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'locks', options: [{ value: 'locks', label: 'Stairs of water', view: 'home' }, { value: 'basins', label: 'Saving water', view: 'basins' }, { value: 'above', label: 'Suez from above', view: 'above' }, { value: 'cut', label: 'Suez cut across', view: 'cut' }] },
    valve: { label: 'Valves open', min: 10, max: 100, step: 5, value: 100, unit: '%', digits: 0, when: (p) => p.mode === 'locks' },
    basins: { label: 'Basins beside the lock', min: 0, max: 3, step: 1, value: 3, digits: 0, when: (p) => p.mode === 'basins' },
    speed: { label: 'Speed through the water', min: 3, max: 12, step: 0.1, value: 8.6, unit: 'knots', digits: 1, when: (p) => p.mode === 'above' || p.mode === 'cut' },
    off: { label: 'Distance from the middle', min: -55, max: 55, step: 1, value: 0, unit: 'm', digits: 0, when: (p) => p.mode === 'above' || p.mode === 'cut' },
    beam: { label: 'Width of the ship', min: 20, max: 60, step: 1, value: 59, unit: 'm', digits: 0, when: (p) => p.mode === 'cut' },
  },
  actions: { climb: { label: 'Lift the ship', primary: true }, down: 'Bring it down', refill: 'Empty and fill the lock', sail: 'Let go of the wheel', replay: '23 March 2021', again: 'Start again' },
  readouts: { a: { locks: 'Water', basins: 'Water', above: 'Canal', cut: 'Canal' }, b: { locks: 'Flow', basins: 'Flow', above: 'The water', cut: 'The water' }, c: 'Ship', d: { locks: 'Time', basins: 'Time', above: 'What pushes', cut: 'What pushes' }, e: 'What happens' },
  notes: {
    lake: { title: 'The lake', text: 'It lies 26 metres above the sea. Rain fills it, and it supplies all the water for the locks.' },
    pipe: { title: 'Pipes under the floor', text: 'Water runs through them by its own weight, from the higher chamber to the lower one. There are no pumps.' },
    basin: { title: 'Basin', text: 'It takes a slice of water from the chamber and gives it back when the next ship has to go up.' },
    near: { title: 'The near side', text: 'Between ship and bank the water has little room. It has to run past faster, and its level sinks.' },
    bed: { title: 'Canal bed', text: 'The canal is 313 metres wide at the top, 121 at the bottom and 24 deep. Its sides are gentle slopes of sand.' },
    level: { title: 'The water sinks', text: 'Fast water has a lower level. The ship sinks with it. Both are drawn three times too large.' },
  },
  anchors: ['valve', 'gates', 'ship', 'chamber', 'waste', 'bow', 'aft', 'digger', 'hull', 'gap', 'far'],
  chart: { height: 130, label: 'Water levels in the chambers, water taken from the lake, or path of the ship in the canal' },

  build(s) {
    const { p } = s, scenes = { locks: flight(s), basins: saver(s), above: canal(s), cut: across(s) };
    const go = (mode, fn) => () => { if (p.mode !== mode) s.set('mode', mode); fn(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, off: () => scenes.above.place(), beam: () => scenes.cut.load(), basins: () => scenes.basins.start() },
      act: {
        climb: go('locks', () => scenes.locks.go(1)), down: go('locks', () => scenes.locks.go(-1)), refill: go('basins', () => scenes.basins.run()),
        sail: go('above', () => scenes.above.sail()), replay: go('above', () => scenes.above.replay()), again() { scenes[p.mode].start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart: (ctx, w, h, c) => scenes[p.mode].chart(ctx, w, h, c),
    };
  },
};

const ease = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
/** Joins everything that does not move and shares a material into single meshes. */
function bake(s, g) {
  const T = s.THREE, sets = new Map(), out = s.group(); g.updateMatrixWorld(true);
  g.traverse((m) => { if (!m.isMesh) return; const q = m.geometry.clone().applyMatrix4(m.matrixWorld); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(a)) q.deleteAttribute(a); if (!q.index) q.setIndex([...Array(q.attributes.position.count).keys()]); const k = `${m.material.uuid}|${m.castShadow}|${m.receiveShadow}|${Object.keys(q.attributes).length}`; if (!sets.has(k)) sets.set(k, { m, list: [] }); sets.get(k).list.push(q); });
  for (const { m, list } of sets.values()) { const q = new T.Mesh(list.length > 1 ? T.mergeGeometries(list) : list[0], m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; out.add(q); }
  return out;
}
/** Smooth hills from a table of random numbers, 0…1. */
function noise(rand) {
  const T = Array.from({ length: 1024 }, () => rand()), g = (a, b) => T[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { h += k * one(x + i * 7.3, y - i * 3.1); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}
/** Small ripples that catch the light, and a bright rim, for a flat piece of water. */
function ripple(s, mesh, k = 1, bright = 0.1) {
  if (s.low) return mesh; const T = s.TSL, m = mesh.material = mesh.material.clone(), at = T.positionWorld, t = s.calm ? T.float(0) : T.time; let lean = T.vec2(0, 0);
  for (const [dx, dz, f, v, a] of [[0.9, 0.42, 3, 0.9, 0.5], [-0.5, 0.86, 5.4, 1.3, 0.35], [0.3, -0.95, 9.7, 1.8, 0.24], [-0.97, -0.22, 17, 2.4, 0.15]]) lean = lean.add(T.vec2(dx, dz).mul(T.cos(at.x.mul(dx).add(at.z.mul(dz)).mul(f * k).add(t.mul(v)).add(at.x.mul(0.8).add(at.z).sin())).mul(a)));
  const n = T.normalize(T.normalGeometry.add(T.vec3(lean.x, 0, lean.y).mul(bright))); m.normalNode = T.transformNormalToView(n).mul(T.faceDirection); m.colorNode = T.materialColor.mul(T.float(1).add(lean.x.add(lean.y).mul(bright))); return mesh;
}
/** Block of water whose top can move: .level(y); w along x, d along z, its floor at y0. The front is cut and see-through. */
function pool(s, { x, z = 0, w, d, y0, name = '#2d86a6' }) {
  const g = s.group(), T = s.THREE, top = ripple(s, s.plane(w, d, name, { opacity: 0.82, rough: 0.15, receive: false }), 2.4), front = s.mesh(new T.PlaneGeometry(w, 1).translate(0, 0.5, 0), name, { opacity: 0.4, plain: true, cast: false }), line = s.box(w, 0.012, 0.012, '#c9ebf3', { r: 0, plain: true, cast: false });
  front.position.set(0, y0, d / 2); front.renderOrder = 4; top.renderOrder = 3; line.renderOrder = 5; g.add(top, front, line); g.position.set(x, 0, z);
  g.level = (y) => { top.position.y = y; line.position.set(0, y, d / 2); front.scale.y = Math.max(0.001, y - y0); return g; }; return g;
}

// ---------- a flight of three locks: lengths 1 unit = 128 m, heights drawn about seven times larger ----------

function flight(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), wild = noise(s.rng(6));
  const CH = 2.62, WALL = 0.13, K = 0.5 / RISE, WET = 0.34, Z0 = -0.31, Z1 = 0.31, X = [-3.93, -1.31, 1.31, 3.93], floor = (i) => i * 0.5 - WET, SEA = -9.5, LAKE = 9.5; // chamber i lies between X[i] and X[i + 1]
  const still = s.group(), wallName = '#bdb7a9';
  // Cut ground, stepped floors with the culvert below them, the wall behind and the pier in the middle of the locks.
  for (let i = -1; i <= 3; i++) {
    const a = i < 0 ? SEA : X[i], b = i > 2 ? LAKE : X[i + 1], y = floor(Math.max(0, i)), h = 0.17; still.add(s.box(b - a, 0.09, 0.66, 'concrete', { at: [(a + b) / 2, y - 0.045, 0.01], r: 0, texSize: 1.2 }));
    if (i >= 0) still.add(s.box(b - a, 0.05, 0.66, 'concrete', { at: [(a + b) / 2, y - 0.09 - h - 0.025, 0.01], r: 0, texSize: 1.2 }), s.box(b - a, h, 0.02, '#5b5a55', { at: [(a + b) / 2, y - 0.09 - h / 2, Z0 + 0.05], r: 0 })); // main culvert, open to us
    if (i >= 0 && i < 3) for (let k = 0; k < 7; k++) still.add(s.box(0.06, 0.004, 0.5, '#57544c', { at: [a + ((k + 0.9) / 7.8) * CH, y + 0.002, 0], r: 0 }));
    const under = y - 0.09 - (i >= 0 ? h + 0.05 : 0); { const a2 = i < 0 ? -12 : a, b2 = i > 2 ? 12 : b; still.add(s.box(b2 - a2, under + 9, 0.66, '#8d7a5f', { at: [(a2 + b2) / 2, (under - 9) / 2, 0.005], tex: 'soil', texSize: 1.5, r: 0 })); }
    const topY = Math.max(0, i) * 0.5 + (i > 2 ? 0.1 : 0.62); still.add(s.box(b - a, topY - y + 0.1, WALL, wallName, { at: [(a + b) / 2, (topY + y - 0.1) / 2, Z0 - WALL / 2], tex: 'concrete', texSize: 1.5, r: 0 }));
    if (i >= 0 && i < 3) { still.add(s.box(b - a, 0.05, 0.78, '#cfc8b8', { at: [(a + b) / 2, topY + 0.0, Z0 - 0.39], tex: 'concrete', texSize: 1.2, r: 0.01 })); for (const q of [-0.1, -0.2]) still.add(s.box(b - a, 0.012, 0.012, 'steel', { at: [(a + b) / 2, topY + 0.03, Z0 + q], r: 0 })); for (let k = 0; k < 9; k++) still.add(s.box(0.03, 0.05, 0.02, '#8a8478', { at: [a + ((k + 0.5) / 9) * CH, y + 0.32, Z0 + 0.008], r: 0, cast: false })); }
  }
  for (let i = 1; i < 4; i++) still.add(s.box(0.16, 0.5, 0.66, 'concrete', { at: [X[i] - 0.08, floor(i) - 0.28, 0.006], r: 0, texSize: 1.2 })); // breast walls between the steps
  // Hills and rain forest behind, the control house on the pier, lamps, palms.
  const land = s.surface(s.low ? 60 : 110, s.low ? 16 : 30, 26, 9, '#6f8f4d', { tex: 'grass', texSize: 0.9, rough: 0.95 }), hill = (x, z) => { const step = 0.5 * ease((x + 2.4) / 5) + clamp((x + 4) / 8, 0, 1) * 1.05; return step + 0.02 + clamp((-z - 1.4) * 0.35, 0, 1) * (0.25 + 1.5 * wild(x * 0.32 + 3, z * 0.4, 3)); }; land.position.z = -5.55; land.set((x, z) => hill(x, z - 5.55)); root.add(land);
  
  for (let i = 0; i < (s.low ? 10 : 26); i++) { const x = rand.range(-7, 7.4), z = rand.range(-6, -2.3), t = tree(s, { h: rand.range(0.35, 0.8), seed: i % 5 }); t.position.set(x, hill(x, z) - 0.03, z); root.add(t); }
  const home = house(s, { w: 0.62, h: 0.34, d: 0.36, wall: 'white', roof: 'brick' }); home.position.set(-1.0, 1.14, -0.98); still.add(home); for (const [x, y] of [[-3.2, 0.64], [0.4, 1.14], [2.9, 1.64]]) { const l = lamp(s, { h: 0.55 }); l.position.set(x, y, -0.82); still.add(l); }
  root.add(bake(s, still));
  const water = [pool(s, { x: (SEA + X[0]) / 2, w: X[0] - SEA, d: 0.62, y0: floor(0) }), ...[0, 1, 2].map((i) => pool(s, { x: (X[i] + X[i + 1]) / 2 - (i < 2 ? 0 : 0), w: CH, d: 0.62, y0: floor(i) })), pool(s, { x: (X[3] + LAKE) / 2, w: LAKE - X[3], d: 0.62, y0: floor(3) })]; root.add(...water);
  // Mitre gates: two leaves that lean against each other, pointing at the higher water. The front leaf is see-through.
  const gates = X.map((x, i) => { const g = s.group(), h = i === 0 ? 0.5 + WET + 0.08 : 0.5 + WET + 0.08, y = i === 0 ? floor(0) : floor(i), leaf = (k) => { const q = s.group(), L = 0.345, o = k > 0 ? { opacity: 0.32, cast: false } : { rough: 0.5 }; q.add(s.box(L, h, 0.035, k > 0 ? 'sky' : '#4d6b5c', { at: [L / 2, h / 2, 0], r: 0.004, ...o })); if (k < 0) { for (let j = 1; j < 6; j++) q.add(s.box(L, 0.016, 0.055, '#3c574a', { at: [L / 2, (j / 6) * h, 0], r: 0 })); for (let j = 0; j < 4; j++) q.add(s.box(0.012, h, 0.05, '#3c574a', { at: [0.04 + j * 0.09, h / 2, 0], r: 0 })); q.add(s.box(L, 0.012, 0.07, '#cfc8b8', { at: [L / 2, h + 0.006, 0], r: 0 })); } const b = k > 0 ? q : bake(s, q), hinge = s.group(b); hinge.position.set(x, y, k > 0 ? Z1 : Z0); g.add(hinge); return hinge; }, back = leaf(-1), front = leaf(1); root.add(g); return { i, x, y, h, open: 0, turn(o) { this.open = o; back.rotation.y = -Math.PI / 2 + 0.42 + (Math.PI / 2 - 0.42) * o; front.rotation.y = Math.PI / 2 - 0.42 - (Math.PI / 2 - 0.42) * o; } }; });
  const boat = ship(s, { l: 2.28, hull: 'physics', seed: 4 }); boat.scale.z *= 1.05; root.add(boat);
  // Locomotives that keep the ship in the middle, with their cables.
  const mule = () => bake(s, s.group(s.box(0.2, 0.06, 0.085, '#c8ccd0', { at: [0, 0.06, 0], r: 0.012 }), s.box(0.06, 0.05, 0.075, '#dfe3e6', { at: [-0.065, 0.11, 0], r: 0.008 }), s.box(0.06, 0.05, 0.075, '#dfe3e6', { at: [0.065, 0.11, 0], r: 0.008 }), s.box(0.045, 0.026, 0.078, '#26323c', { at: [-0.065, 0.116, 0], r: 0 }), s.box(0.045, 0.026, 0.078, '#26323c', { at: [0.065, 0.116, 0], r: 0 }), s.cyl(0.028, 0.03, 'orange', { at: [0, 0.105, 0] }), ...[-0.07, 0.07].map((x) => s.cyl(0.02, 0.09, 'black', { at: [x, 0.022, 0], rot: [Math.PI / 2, 0, 0] })))), mules = [mule(), mule()], cables = [0, 1].map(() => { const r = s.rope(1, '#3a3a38', { r: 0.005, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }); root.add(...mules);
  const dots = s.many('ball', 90, '#dff6fb', { r: 0.021, cast: false }); root.add(dots.mesh);
  const doors = X.map((x, i) => { const y = floor(i) - 0.175, m = s.box(0.035, 0.19, 0.3, 'red', { rough: 0.5 }); m.position.set(x + (i ? -0.17 : 0), y, 0.12); root.add(m); return m; });
  const on = (f) => () => root.visible && f(); let lev, at, dir = 1, stage = 0, clock = 0, used = 0, flow = 0, open = -1, time = 0, tick = 1, moved = 0, still0 = true; const log = [];
  const yOf = (m) => m * K, topOf = (m) => clamp(Math.ceil(m / RISE - 0.02), 0, 3);
  [0, 1, 2, 3].forEach((i) => s.label(i ? `${fmt(i * RISE, i < 3 ? 1 : 0)} m up` : 'sea level', on(() => [[-4.75, -2.62, 0, 5.3][i], floor(i) - (i ? 0.36 : 0.2), Z1 + 0.03]), { side: 'bottom', plain: true }));
  s.anchor('lake', on(() => [5.6, 1.5, 0.1])); s.anchor('pipe', on(() => [clamp(open, 1, 3) * 2.62 - 4.6, floor(clamp(open, 1, 3) - 1) - 0.17, 0.2])); s.anchor('valve', on(() => { const i = open > -1 ? open : 1; return [doors[i].position.x, floor(i) - 0.12, 0.27]; })); s.anchor('gates', on(() => [X[1], floor(1) + 0.75, 0])); s.anchor('ship', on(() => [boat.position.x + 0.3, boat.position.y + 0.3, 0.1])); s.anchor('chamber', on(() => { const i = clamp(Math.round((boat.position.x + 2.62) / 2.62), 0, 2); return [X[i] + 0.4, yOf(lev[i + 1]), 0.31]; }));
  const spots = [-5.5, -2.62, 0, 2.62, 5.62]; // where the ship waits: sea, three chambers, lake
  const start = () => { dir = 1; stage = 0; clock = 0; used = 0; time = 0; at = 0; moved = 0; still0 = true; lev = [0, 0, 2 * RISE, 3 * RISE, 3 * RISE]; log.length = 0; gates.forEach((g, i) => g.turn(i === 0 ? 1 : 0)); };
  start();
  // One trip: for each lock move in, shut the gate, open the valve until the levels meet, open the next gate.
  const step = (dt) => {
    if (still0) return; clock += dt; flow = 0; open = -1;
    const k = dir > 0 ? at : at; // the ship is at spots[at]
    const next = k + dir; if (next < 0 || next > 4) { still0 = true; return; }
    const gate = dir > 0 ? k : k - 1, Lk = lev[k], Ln = lev[next];
    if (stage === 0) { // levels must meet at the gate in front of the ship
      if (Math.abs(Lk - Ln) > 0.02 && k > 0 && k < 4) {
        // Up: water comes from above. Down: the chamber drains to the next one below.
        open = gate; const dh = Math.abs(lev[gate + 1] - lev[gate]); flow = 0.65 * 39 * (p.valve / 100) * Math.sqrt(2 * G * dh); const dV = flow * dt * 60, wet = [1e9, OLD, OLD, OLD, 1e9]; const lim = dh / (1 / wet[gate] + 1 / wet[gate + 1]), q = Math.min(dV, lim); lev[gate + 1] -= q / wet[gate + 1]; lev[gate] += q / wet[gate]; if (gate === 3) used += q; time += dt * 60; clock = 0; return;
      }
      lev[k] = lev[next] = k === 0 || next === 0 ? 0 : k === 4 || next === 4 ? 3 * RISE : (Lk + Ln) / 2; gates[gate].turn(ease(clock / 1.2)); if (clock > 1.25) { stage = 1; clock = 0; }
    } else if (stage === 1) { moved = ease(clock / 2.6); if (clock > 2.65) { at = next; moved = 0; stage = 2; clock = 0; } } else { gates[gate].turn(1 - ease(clock / 1.2)); if (clock > 1.25) { stage = 0; clock = 0; if (at === (dir > 0 ? 4 : 0)) still0 = true; } }
  };
  return {
    root, start,
    go(d) { dir = d; stage = 0; clock = 0; used = 0; time = 0; moved = 0; still0 = false; log.length = 0; at = d > 0 ? 0 : 4; lev = d > 0 ? [0, 0, 2 * RISE, 3 * RISE, 3 * RISE] : [0, 0, RISE, 2 * RISE, 3 * RISE]; if (d < 0) lev = [0, RISE * 0, RISE, 3 * RISE, 3 * RISE]; gates.forEach((g, i) => g.turn((d > 0 && i === 0) || (d < 0 && i === 3) ? 1 : 0)); },
    update(dt, t) {
      step(Math.min(dt, 0.05)); water.forEach((w, i) => w.level(yOf(lev[i]) + (i === 0 || i === 4 ? 0.004 * Math.sin(t * 1.4) : 0)));
      const a = spots[at], b = spots[clamp(at + dir, 0, 4)], x = a + (b - a) * moved, y = yOf(lev[at]) + 0.004 * Math.sin(t * 1.2); boat.position.set(x, y, 0); boat.rotation.x = 0.004 * Math.sin(t);
      mules.forEach((m, i) => { const mx = clamp(x + (i ? -0.75 : 0.95), X[0] + 0.15, X[3] - 0.15), seg = clamp(Math.floor((mx - X[0]) / CH), 0, 2), edge = X[seg + 1] - mx, my = seg * 0.5 + 0.645 + (seg < 2 && edge < 0.3 ? 0.5 * ease(1 - edge / 0.3) : 0); m.position.set(mx, my, Z0 - 0.15); m.rotation.z = seg < 2 && edge < 0.3 ? 0.5 : 0; m.visible = x > X[0] - 0.9 && x < X[3] + 0.9; cables[i].show(m.visible); if (m.visible) cables[i].set([[mx, my + 0.1, Z0 - 0.15], [x + (i ? -0.82 : 0.86), y + 0.19, -0.12]]); });
      // Water that runs through the open valve: along the culvert, then up through the holes in the floor.
      doors.forEach((d, i) => { const up = i === open ? p.valve / 100 : 0; d.position.y = floor(i) - 0.175 + 0.17 * up; });
      const rate = clamp(flow / 330, 0, 1); for (let i = 0; i < 90; i++) { if (open < 1 || flow < 3) { dots.hide(i); continue; } const u = ((i * 0.618 + t * (0.1 + 0.5 * rate)) % 1), hole = i % 7, z = 0.1 + 0.18 * ((i * 0.377) % 1), x0 = X[open] + 0.9, x1 = X[open - 1] + ((hole + 0.9) / 7.8) * CH, yHi = floor(Math.min(open, 3)) - 0.175, yLo = floor(open - 1) - 0.175; if (u < 0.75) { const w = u / 0.75, q = x0 + (x1 - x0) * w, drop = ease((X[open] - 0.05 - q) / 0.16); dots.at(i, q, yHi + (yLo - yHi) * drop + 0.05 * Math.sin(i * 5), z, 1); } else { const w = (u - 0.75) / 0.25; dots.at(i, x1, yLo + (0.12 + 0.34) * w, z - 0.1, 1 - 0.6 * w); } } dots.done();
      if ((tick += dt) < 0.1) return; tick = 0; if (!still0 || !log.length) { log.push([log.length ? log.at(-1)[0] + 0.1 : 0, lev[1], lev[2], lev[3], lev[at]]); if (log.length > 700) log.shift(); }
      const wait = stage === 0 && open >= 0; s.read('a', `${fmt(used / 1000, 0)},000 m³ taken from the lake`.replace('0,000 m³ taken', used < 500 ? 'No water taken' : '0,000 m³ taken')); s.read('b', open >= 0 ? `${fmt(flow)} m³ every second` : 'Valves shut'); s.read('c', `${fmt(lev[at], 1)} m above the sea`); s.read('d', `${fmt(time / 60, 0)} min of filling so far`);
      s.read('e', still0 ? (at === 0 ? 'The ship waits at sea level' : 'The ship floats on the lake') : wait ? (dir > 0 ? 'Water runs down, the ship goes up' : 'Water runs out, the ship goes down') : stage === 0 ? 'Levels are equal: the gate opens' : stage === 1 ? 'The ship moves on' : 'The gate shuts');
    },
    chart(ctx, w, h, c) {
      const X1 = Math.max(40, log.at(-1)?.[0] || 0), cols = [c.muted, c.muted, c.muted], { my } = plot(ctx, { x: 50, y: 10, w: w - 64, h: h - 32, c, grid: 3, xmin: X1 - 70 > 0 ? X1 - 70 : 0, xmax: X1, ymin: 0, ymax: 26, series: [...[1, 2, 3].map((k, i) => ({ data: log.map((d) => [d[0], d[k]]), color: cols[i], width: 1.6, dash: [5, 4] })), { data: log.map((d) => [d[0], d[4]]), color: c.accent, width: 3 }] });
      label(ctx, '26 m', 44, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 44, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'height of the ship', 60, 22, { color: c.accent, size: 12 }); label(ctx, 'water in the three chambers (dashed) · time →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- one lock with basins, cut across: 1 unit = 24 m ----------

function saver(s) {
  const { p } = s, root = s.add(s.group()), U = 1 / 17, W = 55 * U, X0 = 3.1, H = RISE * U, WET = 18.3 * U, D = 2.6, yF = -WET, BW = 1.72, GAP = 0.14; // heights and widths to scale; y = 0 is the low level
  const still = s.group(), topY = H + 0.13; still.add(s.box(30, 6, D, '#8d7a5f', { at: [0, yF - 0.3 - 3, -D / 2 - 0.0], tex: 'soil', texSize: 1.6, r: 0 }), s.box(W + 0.5, 0.3, D, 'concrete', { at: [X0, yF - 0.15, -D / 2], r: 0, texSize: 1.3 }));
  for (const k of [-1, 1]) still.add(s.box(0.25, topY - yF, D, 'concrete', { at: [X0 + k * (W / 2 + 0.125), (topY + yF) / 2, -D / 2], r: 0, texSize: 1.3 }));
  still.add(s.box(9, topY - yF + 0.3, D, '#8d7a5f', { at: [X0 + W / 2 + 4.75, (topY + yF - 0.3) / 2 - 0.02, -D / 2], tex: 'soil', texSize: 1.6, r: 0 }), s.box(9, 0.04, D, 'grass', { at: [X0 + W / 2 + 4.75, topY - 0.15, -D / 2], r: 0 }));
  const L = X0 - W / 2 - 0.25, floors = [3, 2, 1].map((k) => (k / 5) * H - 0.02); // floors of the basins, the highest next to the lock
  floors.forEach((y, i) => { const x = L - (i + 0.5) * (BW + GAP); still.add(s.box(BW + GAP, y - yF + 0.24, D, '#8d7a5f', { at: [x, (y - 0.06 + yF - 0.3) / 2, -D / 2], tex: 'soil', texSize: 1.6, r: 0 }), s.box(BW + GAP, 0.06, D, 'concrete', { at: [x, y - 0.03, -D / 2], r: 0, texSize: 1.3 }), s.box(GAP, H / 2 + 0.16, D, 'concrete', { at: [x - BW / 2 - GAP / 2 + GAP / 2, y + H / 4, -D / 2], r: 0, texSize: 1.3 })); });
  still.add(s.box(8, floors[2] - yF + 0.4, D, '#8d7a5f', { at: [L - 3 * (BW + GAP) - 4, (floors[2] + yF - 0.2) / 2, -D / 2], tex: 'soil', texSize: 1.6, r: 0 }), s.box(8, 0.04, D, 'grass', { at: [L - 3 * (BW + GAP) - 4, floors[2] + 0.12, -D / 2], r: 0 }));
  for (let i = 0; i < 5; i++) { const l = tree(s, { h: 0.55, seed: i }); l.position.set([5.5, 6.2, 6.9, -5.4, -6.2][i], [topY - 0.13, topY - 0.13, topY - 0.13, floors[2] + 0.13, floors[2] + 0.13][i], -0.6 - (i % 3) * 0.6); root.add(l); }
  root.add(bake(s, still)); const back = s.box(40, 0.02, 16, 'grass', { at: [0, topY - 0.3, -D - 8], r: 0, tex: 'grass' }); root.add(back);
  // Pipes from the bottom of the lock to each basin and to the lower chamber, with their valves.
  const pipeY = yF - 0.15, ports = floors.map((y, i) => { const x = L - (i + 0.5) * (BW + GAP), way = [[X0, pipeY + 0.12, 0.05], [X0, pipeY, 0.05], [L - 0.1 - i * 0.02, pipeY, 0.05], [x + 0.35, pipeY, 0.05], [x + 0.1, pipeY + 0.1, 0.05], [x + 0.1, y - 0.02, 0.05]]; root.add(s.tube(way, 0.045 - i * 0.004, ['#7f8a92', '#8d979e', '#9aa3a9'][i], { rough: 0.5, seg: 60, tension: 0.12 })); return { x: x + 0.1, y, way }; });
  const waste = [[X0, pipeY - 0.13, 0.05], [X0 + W / 2 + 0.6, pipeY - 0.13, 0.05], [X0 + W / 2 + 2.6, pipeY - 0.13, 0.05]]; root.add(s.tube(waste, 0.05, '#7f8a92', { rough: 0.5, seg: 40, tension: 0.1 }));
  const chamber = pool(s, { x: X0, z: -D / 2, w: W, d: D, y0: yF }), baths = floors.map((y, i) => pool(s, { x: L - (i + 0.5) * (BW + GAP) + GAP / 2, z: -D / 2, w: BW - GAP / 2 + 0.06, d: D, y0: y })); root.add(chamber, ...baths);
  const boat = section(s, U); root.add(boat.root); boat.root.position.set(X0, 0, -0.12); boat.load(49, 15);
  const man = person(s, { h: 1.75 * U * 1.6, shirt: 'orange' }); man.position.set(X0 + W / 2 + 0.4, topY - 0.13, -0.3); root.add(man);
  const dots = s.many('ball', 60, '#dff6fb', { r: 0.03, cast: false }); root.add(dots.mesh);
  const on = (f) => () => root.visible && f(); let lev, bas, plan = [], used = 0, idle = true, act = null, flow = 0, time = 0, wait = 0, tick = 1, msg = 'Full: the ship floats at lake level';
  const tags = floors.map((y, i) => s.label(`basin ${i + 1}`, on(() => i < p.basins && [L - (i + 0.5) * (BW + GAP), y + H / 5 + 0.12, 0]), { side: 'top', plain: true })); void tags;
  s.label('lock', on(() => [X0 - W / 2 + 0.12, H + 0.3, 0]), { side: 'top', plain: true }); s.label('to the sea', on(() => act?.to === 'sea' && [X0 + W / 2 + 2.2, pipeY - 0.05, 0.1]), { side: 'top', tone: 'hot' }); s.label('from the lake', on(() => act?.to === 'lake' && [X0 + W / 2 + 2.2, pipeY - 0.05, 0.1]), { side: 'top', tone: 'cold' });
  s.anchor('basin', on(() => (p.basins ? [L - 0.55 * BW, floors[0] + H / 6, 0.02] : [X0 - 0.4, 0, 0.02]))); s.anchor('waste', on(() => [X0 + W / 2 + 1.4, pipeY - 0.1, 0.1]));
  const n = () => p.basins, slice = () => RISE / (n() + 2), bed = (i) => (n() - i) * slice(); // levels in m: basin i takes the slice of water between them
  const start = () => { lev = RISE; bas = [0, 1, 2].map((i) => (i < n() ? bed(i) : -1)); idle = true; plan = []; used = 0; time = 0; act = null; msg = 'Full: the ship floats at lake level'; };
  start();
  return {
    root, start,
    run() { start(); idle = false; for (let i = 0; i < n(); i++) plan.push({ to: i, end: () => Math.abs(lev - bas[i]) < 0.015, dir: -1 }); plan.push({ to: 'sea', dir: -1 }, { to: 'pause' }); for (let i = n() - 1; i >= 0; i--) plan.push({ to: i, dir: 1 }); plan.push({ to: 'lake', dir: 1 }); },
    update(dt, t) {
      flow = 0; if (!idle && !act) { act = plan.shift(); wait = 0; if (!act) { idle = true; msg = 'Full again'; } }
      if (act) {
        wait += dt; const sub = 4; for (let k = 0; k < sub && act; k++) {
          const q = (dt * 90) / sub; if (act.to === 'pause') { msg = 'Empty: the ship floats at the lower level'; if (wait > 2) act = null; continue; }
          if (wait < 0.5) continue; const other = act.to === 'sea' ? 0 : act.to === 'lake' ? RISE : bas[act.to], dh = Math.abs(lev - other), Q = 0.65 * 70 * Math.sqrt(2 * G * dh), dV = Math.min(Q * q, (dh * NEW) / (typeof act.to === 'number' ? 2 : 1)); flow = Q; time += q; if (dh < 0.02) { act = null; continue; }
          if (typeof act.to === 'number') { lev += (act.dir * dV) / NEW; bas[act.to] -= (act.dir * dV) / NEW; msg = act.dir < 0 ? `Water runs into basin ${act.to + 1}` : `Basin ${act.to + 1} gives its water back`; } else { lev += (act.dir * dV) / NEW; if (act.to === 'lake') used += dV; msg = act.to === 'lake' ? 'The rest comes from the lake' : 'The rest runs out to the sea'; }
        }
      }
      chamber.level(lev * U); boat.root.position.y = lev * U + 0.004 * Math.sin(t); baths.forEach((b, i) => { b.visible = i < n(); if (i < n()) b.level(Math.max(floors[i] + 0.012, bas[i] * U)); });
      const way = act && act.to !== 'pause' && flow > 5 ? (typeof act.to === 'number' ? ports[act.to].way : waste) : null, len = way ? way.slice(1).map((b, i) => Math.hypot(b[0] - way[i][0], b[1] - way[i][1])) : [], all = len.reduce((a, b) => a + b, 0);
      for (let i = 0; i < 60; i++) { if (!way) { dots.hide(i); continue; } let u = (i / 60 + t * 0.35) % 1; if (act.dir > 0) u = 1 - u; let d = u * all, k = 0; while (k < len.length - 1 && d > len[k]) d -= len[k++]; const a = way[k], b = way[k + 1], f = d / len[k]; dots.at(i, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.11, 1); } dots.done();
      if ((tick += dt) < 0.1) return; tick = 0; const save = n() / (n() + 2); s.read('a', used > 1 ? `${fmt(used / 1000, 0)},000 m³ taken from the lake` : `${fmt((RISE * NEW) / 1000, 0)},000 m³ for each lift`); s.read('b', flow > 1 && act ? `${fmt(flow)} m³ every second` : 'Valves shut'); s.read('c', `${fmt(lev, 1)} m above the lower level`); s.read('d', `${fmt(time / 60, 0)} min so far`); s.read('e', idle ? (used ? `${fmt(save * 100)} % of the water saved` : msg) : msg);
    },
    chart(ctx, w, h, c) {
      const full = (RISE * NEW) / 1000, X = 60, W2 = w - 76, bw = Math.min(80, W2 / 6), H2 = h - 46; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X, 14 + H2 + 0.5); ctx.lineTo(X + W2, 14 + H2 + 0.5); ctx.stroke();
      for (let i = 0; i < 4; i++) { const part = 2 / (i + 2), x = X + (W2 * (i + 0.5)) / 4, hh = part * (H2 - 12); ctx.globalAlpha = i === n() ? 1 : 0.35; ctx.fillStyle = c.accent; ctx.fillRect(x - bw / 2, 14 + H2 - hh, bw, hh); ctx.globalAlpha = 1; label(ctx, `${fmt(full * part)},000 m³`, x, 14 + H2 - hh - 4, { color: c.ink, size: 11, align: 'center' }); label(ctx, i === 0 ? 'no basin' : i === 1 ? '1 basin' : `${i} basins`, x, h - 16, { color: c.muted, size: 11, align: 'center' }); }
      label(ctx, 'water from the lake for one lift', w - 14, h - 2, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

/** A container ship cut across the middle, looking at the bow: hull with double walls and boxes in rows. .load(breadth, draught in m) */
function section(s, U) {
  const { THREE } = s, root = s.group(), paints = ['#c9563c', '#3a6ea8', '#4c8f63', '#d9a13b', '#8f9aa3', '#b8482f', '#2f8f8b', '#dcd6c8'], NBOX = 640, boxes = s.many(new THREE.BoxGeometry(1, 1, 1), NBOX, 'white', { rough: 0.6 }), none = new THREE.Quaternion(); root.add(boxes.mesh); let parts = [];
  return {
    root,
    load(b, t, deep = 33) {
      parts.forEach((m) => { root.remove(m); m.geometry.dispose(); }); parts = []; const B = b / 2, r = Math.min(5, B * 0.3), arc = (R, q, y0) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * (Math.PI / 2); return [q * (B - R - (r - R) + 0 + R * Math.sin(a) - (r - R) * 0) + 0, y0 + R - R * Math.cos(a)]; }); void arc;
      const curve = (B2, r2, y0) => { const o = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); o.push([B2 - r2 + r2 * Math.sin(a), y0 + r2 - r2 * Math.cos(a)]); } return o; }, outer = curve(B, r, -t), top = deep - t, inner = [[B - 2.6, -t + 2.4], [B - 2.6, top]];
      const ring = (z0, z1, name, y0, y1, o = {}) => { const clip = outer.filter(([, y]) => y >= y0 - 0.01 && y <= y1 + 0.01), poly = []; const edge = (y) => { for (let i = 1; i < outer.length; i++) if (outer[i][1] >= y) { const [ax, ay] = outer[i - 1], [bx, by] = outer[i]; return ax + ((bx - ax) * (y - ay)) / Math.max(1e-6, by - ay); } return B; }; for (const q of [1, -1]) { const out = [[edge(y0), y0], ...clip, [edge(y1), y1]], inn = [[B - 2.6, y1], [B - 2.6, Math.max(y0, -t + 2.4)]]; if (y0 < -t + 2.4) inn.push([0, -t + 2.4], [0, y0]); poly.push([...out, ...inn].map(([x, y]) => new THREE.Vector2(q * x * U, y * U))); } for (const P of poly) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: (z1 - z0), bevelEnabled: false }); g.translate(0, 0, z0); parts.push(s.mesh(g, name, { rough: 0.55, ...o })); } };
      const Z = 2.4; ring(-Z, 0, '#8c3b2c', -t, 0.3); ring(-Z, 0, '#2f6b52', 0.3, top); // paint under and above the water
      ring(0.001, 0.02, '#d8cdb0', -t + 0.35, top - 0.4, { cast: false }); // cut steel
      for (let i = -3; i <= 3; i++) parts.push(s.box(0.35 * U, 1.9 * U, 0.03, '#a79a7c', { at: [(i / 3.4) * (B - 4) * U, (-t + 1.35) * U, 0.014], r: 0, cast: false })); for (const q of [-1, 1]) for (const y of [0.25, 0.5, 0.75]) parts.push(s.box(2.2 * U, 0.35 * U, 0.03, '#a79a7c', { at: [q * (B - 1.4) * U, (-t + deep * y) * U, 0.014], r: 0, cast: false }));
      parts.push(s.box((b - 5) * U, 0.02, Z, '#4d4a45', { at: [0, (-t + 2.5) * U, -Z / 2], r: 0 }), s.box((b - 5) * U, (deep - 2.4) * U, 0.02, '#3b3936', { at: [0, (-t + deep / 2 + 1.2) * U, -Z + 0.02], r: 0, cast: false }));
      let k = 0; const rows = Math.max(3, Math.floor((b - 5.6) / 2.56)), under = Math.floor((deep - 4) / 2.62), put = (x, y, seed) => { if (k >= NBOX) return; const c = paints[(seed * 7 + ((seed * seed) % 5)) % 8]; boxes.turn(k, x * U, y * U, -0.62, [2.4 * U, 2.48 * U, 1.18], none).tint(k++, c); }; for (let i = 0; i < rows; i++) for (let j = 0; j < under; j++) put((i - (rows - 1) / 2) * 2.56, -t + 3.8 + j * 2.62, i * 3 + j * 5 + 1);
      const deck = Math.max(3, Math.floor(b / 2.56)), tiers = b > 45 ? 8 : b > 32 ? 6 : 4; for (let i = 0; i < deck; i++) for (let j = 0; j < tiers - ((i * 5) % 7 === 0 ? 1 : 0); j++) put((i - (deck - 1) / 2) * 2.56, top + 1.9 + j * 2.62, i * 5 + j * 3 + 2); boxes.show(k); boxes.done(); root.add(...parts);
    },
  };
}

// ---------- the Suez Canal from above: 1 unit = 50 m ----------

/** A container ship of 400 m: the shared hull stretched to its size, with 24 stacks of boxes and a second house forward. */
function giant(s, U) {
  const { THREE } = s, root = s.group(), hull = ship(s, { l: 400 * U, hull: '#2f6b52', cargo: false }), k = 400 * U / 4; hull.scale.set(k, k * 0.62, k * 0.764); root.add(hull);
  const deck = 10.5 * U, W = 2.5 * U, H = 2.6 * U, L = 12.2 * U, list = [], q = new THREE.Quaternion(), paints = ['#c9563c', '#3a6ea8', '#4c8f63', '#d9a13b', '#8f9aa3', '#b8482f', '#2f8f8b', '#dcd6c8', '#4c8f63']; let seed = 7; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let b = 0; b < 23; b++) { const x = (-122 + b * 13.9) * U; if (x > 62 * U && x < 84 * U) continue; const fine = clamp((178 * U - x) / (60 * U), 0, 1), rows = Math.round(23 * (0.42 + 0.58 * fine ** 0.6)); for (let r = 0; r < rows; r++) { const top = 7 + (dice() > 0.7 ? -1 : 0) + (dice() > 0.9 ? -1 : 0), z = (r - (rows - 1) / 2) * W * 0.985; for (let j = 0; j < top; j++) if (j === top - 1 || r < 1 || r > rows - 2 || j >= 5) list.push([x, deck + (j + 0.6) * H, z, paints[Math.floor(dice() * 9)]]); } }
  const boxes = s.many(new THREE.BoxGeometry(L * 0.985, H * 0.96, W * 0.94), list.length, 'white', { rough: 0.62 }); list.forEach(([x, y, z, c], i) => boxes.turn(i, x, y, z, 1, q).tint(i, c)); boxes.done(); root.add(boxes.mesh); const core = s.box(300 * U, 4.2 * H, 44 * U, '#2c2f33', { at: [22 * U, deck + 2.1 * H, 0], r: 0, cast: false }); core.scale.set(0.94, 1, 0.86); root.add(core);
  const tower = s.group(s.box(13 * U, 34 * U, 46 * U, 'white', { at: [72 * U, deck + 17 * U, 0], r: 0.01, rough: 0.55 }), s.box(10 * U, 5 * U, 58 * U, 'white', { at: [73 * U, deck + 33 * U, 0], r: 0.01, rough: 0.55 }), s.box(0.4 * U, 2.6 * U, 52 * U, '#26323c', { at: [78.2 * U, deck + 33.6 * U, 0], r: 0 }), s.cyl(0.8 * U, 14 * U, 'white', { at: [70 * U, deck + 42 * U, 0] }), s.box(1.2 * U, 1 * U, 9 * U, 'white', { at: [70.5 * U, deck + 46 * U, 0], r: 0 })); for (let i = 0; i < 9; i++) tower.add(s.box(0.3 * U, 1.2 * U, 40 * U, '#3a4650', { at: [78.6 * U, deck + (3 + i * 3.1) * U, 0], r: 0 })); root.add(bake(s, tower)); return root;
}

function canal(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 1 / 50, wild = noise(s.rng(5)), rand = s.rng(9), LEN = 19, HALF = (SUEZ.top / 2) * U, BED = -SUEZ.deep * U;
  // Bed, slopes and banks: cultivated land in the west (left bank, +z is the east side), desert in the east.
  const side = (z) => { const a = Math.abs(z); return a < HALF ? Math.max(BED, (a - HALF) / SUEZ.slope) : Math.min(0.17, (a - HALF) * 0.3); }, mix = new THREE.Color(), sand = s.tone('#dcc08a'), wet = s.tone('#a98e5f'), green = s.tone('#7f9450'), road = s.tone('#8a8780');
  const ground = s.surface(s.low ? 90 : 170, s.low ? 70 : 130, LEN, 15, 'sand', { paint: true, rough: 0.96 }); ground.set((x, z) => side(z) + (Math.abs(z) > HALF + 0.7 ? 0.1 * wild(x * 0.7, z * 0.7, 3) - 0.04 : 0), (x, z, y) => (y < 0 ? mix.copy(wet).lerp(sand, clamp(1 + y / 0.3, 0, 1) * 0.6) : z < 0 && Math.abs(z + HALF + 1.05) < 0.11 ? mix.copy(road) : z < -HALF - 1.35 ? mix.copy(green).lerp(sand, clamp(wild(x * 0.9, z * 0.9, 2) * 1.5 - 0.5, 0, 0.7)) : mix.copy(sand))); root.add(ground);
  const water = ripple(s, s.surface(s.low ? 80 : 150, 40, LEN, HALF * 2, '#2f8f9e', { opacity: 0.72, rough: 0.16, cast: false }), 1.6, 0.13); water.renderOrder = 2; root.add(water);
  root.add(s.box(LEN, 1.2, 0.02, '#c9ae7a', { at: [0, -1.05, 7.49], tex: 'sand', r: 0 }));
  const things = []; const add = (o, x, z, sink = 0.02) => { o.position.set(0, side(z) + 0.02 - sink, z); o.userData.x = x; things.push(o); root.add(o); }; for (let i = 0; i < (s.low ? 10 : 24); i++) add(tree(s, { h: rand.range(0.18, 0.34), seed: i % 4 }), rand.range(-9.5, 9.5), -rand.range(HALF + 1.5, HALF + 4)); for (let i = 0; i < 4; i++) add(house(s, { w: 0.34, h: 0.18, d: 0.24, wall: i % 2 ? 'sand' : 'white', roof: 'sand' }), -8 + i * 5, -HALF - 2.1 - (i % 2) * 0.8); for (let i = 0; i < 10; i++) add(s.group(s.box(0.03, 0.12, 0.05, i % 2 ? 'white' : 'red', { at: [0, 0.06, 0], r: 0 })), -9.5 + i * 1.9, HALF + 0.32); for (let i = 0; i < 10; i++) add(s.group(s.box(0.03, 0.12, 0.05, i % 2 ? 'white' : 'green', { at: [0, 0.06, 0], r: 0 })), -9.5 + i * 1.9, -HALF - 0.32); for (let i = 0; i < 9; i++) add(s.blob(rand.range(0.08, 0.2), '#c4a873', { bump: 0.3, seed: i, seg: 3, squash: [1.4, 0.4, 1] }), rand.range(-9.5, 9.5), rand.range(HALF + 1, HALF + 3.4), 0.05);
  const boat = giant(s, U); root.add(boat);
  // The digger that freed the bow, and tugs.
  const digger = s.group(); { const y = '#e0a62c', body = s.group(s.box(0.09, 0.05, 0.075, y, { at: [0, 0.07, 0], r: 0.008 }), s.box(0.035, 0.05, 0.03, '#2b3a44', { at: [0.03, 0.105, 0.022], r: 0.004 }), ...[-1, 1].map((k) => s.box(0.12, 0.034, 0.026, 'black', { at: [0, 0.02, k * 0.036], r: 0.012 }))), arm = s.group(s.tube([[0.03, 0.08, -0.01], [0.09, 0.17, -0.01], [0.17, 0.16, -0.01]], 0.009, y), s.tube([[0.17, 0.165, -0.01], [0.2, 0.09, -0.01]], 0.007, y), s.box(0.03, 0.035, 0.035, 'iron', { at: [0.195, 0.075, -0.01], r: 0.004 })); digger.add(bake(s, body), arm); digger.arm = arm; digger.scale.setScalar(1.9); root.add(digger); }
  const tugs = [0, 1, 2, 3].map(() => { const g = s.group(s.loft([{ at: [-0.3, 0.02, 0], r: [0.06, 0.09] }, { at: [-0.2, 0.01, 0], r: [0.08, 0.115] }, { at: [0.1, 0.01, 0], r: [0.085, 0.115] }, { at: [0.26, 0.03, 0], r: [0.07, 0.07] }, { at: [0.33, 0.05, 0], r: [0.03, 0.02] }], '#8c3b2c', { power: 4, steps: 4 }), s.box(0.2, 0.09, 0.13, 'white', { at: [0.02, 0.13, 0], r: 0.012 }), s.box(0.1, 0.06, 0.1, 'white', { at: [0.05, 0.2, 0], r: 0.01 }), s.box(0.104, 0.028, 0.104, '#26323c', { at: [0.05, 0.208, 0], r: 0 }), s.cyl(0.022, 0.09, 'orange', { at: [-0.06, 0.21, 0] })), b = bake(s, g), line = s.rope(1, '#e8dcc0', { r: 0.012, cast: false }); root.add(b, line.bodies.mesh, line.joints.mesh); b.line = line; return b; });
  // Streaks on the water, seen from the ship: they run past, faster where there is less room.
  const N = s.low ? 110 : 240, streak = s.many(new THREE.BoxGeometry(1, 0.008, 0.022), N, 'white', { cast: false, plain: true, opacity: 0.8 }), lanes = Array.from({ length: N }, (_, i) => ({ q: ((i * 0.618) % 1) * 0.94 + 0.03, side: i % 2 ? 1 : -1, x: rand.range(-9, 9) })), none = new THREE.Quaternion(); root.add(streak.mesh);
  const suck = s.arrow('hot', { r: 0.07 }), cushion = s.arrow('accent', { r: 0.07 }), fast = s.arrow('white', { r: 0.045 }), slow = s.arrow('white', { r: 0.045 }), gust = [0, 1, 2, 3, 4].map(() => { const a = s.arrow('sand', { r: 0.05 }); root.add(a); return a; }); root.add(suck, cushion, fast, slow);
  const on = (f) => () => root.visible && f(); let z = 0, yaw = 0, vz = 0, r = 0, run = 0, mode = 'hold', time = 0, tick = 1, speed = 0, dust = 0, free = 0, force = 0, near = { u: 0, z: 0 }, far = near, hit = false; const log = [];
  s.label('pulled to the bank', on(() => suck.visible && [suck.tip.x, 0.35, suck.tip.z]), { side: 'left', tone: 'hot' }); s.label('pushed off', on(() => cushion.visible && [cushion.tip.x, 0.3, cushion.tip.z]), { side: 'right' }); const nt = s.label('', on(() => fast.visible && [fast.tip.x + 0.2, 0.1, fast.tip.z]), { side: 'left', plain: true }), ft = s.label('', on(() => slow.visible && [slow.tip.x + 0.2, 0.1, slow.tip.z]), { side: 'left', plain: true }); s.label('wind', on(() => gust[0].visible && [-6.4, 1.3, 0]), { side: 'top', tone: 'hot' });
  const nearSide = () => (z < 0 ? -1 : 1), alongside = (x, k) => z + x * Math.tan(-yaw) + k * 0.6; // z of the ship's side at x
  s.anchor('near', on(() => [2.0, 0.05, nearSide() * (Math.abs(z) + 0.6 + (HALF - Math.abs(z) - 0.6) * 0.45)])); s.anchor('far', on(() => [0.4, 0.05, -nearSide() * (HALF * 0.55)])); s.anchor('bow', on(() => [3.8 * Math.cos(yaw), 0.35, z - 3.8 * Math.sin(yaw)])); s.anchor('aft', on(() => [-3.7 * Math.cos(yaw), 0.3, z + 3.7 * Math.sin(yaw)])); s.anchor('digger', on(() => digger.visible && [digger.position.x, 0.42, digger.position.z]));
  // Heading against the canal and speed over the ground on 23 March 2021, from the voyage recorder: table 7 of the report, canal axis taken as 348°.
  const REC = [[0, -3, -0.1, 12], [60, -4.7, -0.35, 12.5], [120, -3, -0.75, 13], [180, 3, -0.92, 13], [240, 9.8, -0.68, 12.7], [270, 18, -0.28, 12.4], [300, 28.3, 0.25, 12]]; // the recorder gives the headings at 60, 240 and 300 s; the sideways position is drawn by us
  const rec = (t2) => { let i = 0; while (i < REC.length - 2 && t2 > REC[i + 1][0]) i++; const a = REC[i], b = REC[i + 1], f = clamp((t2 - a[0]) / (b[0] - a[0]), 0, 1), e = f; return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * e); };
  const place = () => { if (mode === 'hold') { z = p.off * U; vz = r = yaw = 0; } };
  return {
    root, place, start() { mode = 'hold'; time = 0; free = 0; hit = false; log.length = 0; place(); yaw = 0; },
    sail() { mode = 'run'; time = 0; hit = false; free = 0; log.length = 0; z = (Math.abs(p.off) < 5 ? -35 : p.off) * U; if (Math.abs(p.off) < 5) s.set('off', -35); yaw = vz = r = 0; }, replay() { mode = 'rec'; time = 0; hit = false; free = 0; log.length = 0; s.set('speed', 10.6); },
    update(dt, t) {
      const v = p.speed * KN; speed = v;
      if (mode === 'run' && !hit) { // hands off the wheel, 30 times faster than life: the bank pulls behind the middle, so the stern goes in and the bow comes out
        let left = dt * 30; const m = 2.65e8, J = 2 * m * (0.24 * 387) ** 2; while (left > 0) { const h = Math.min(1, left); left -= h; force = bankForce(p.speed, z / U); r += ((force * 100 - 1.4e10 * r * v) / J) * h; yaw += r * h; const side2 = v * Math.sin(-yaw); vz += (force / (1.9 * m) - vz * 0.004) * h; z += (vz + side2) * U * h; time += h; const end = 3.9 * Math.abs(Math.sin(yaw)) + Math.abs(z) + 0.45 * Math.cos(yaw); if (end > HALF - GIANT.t * SUEZ.slope * U + 0.25) { hit = true; break; } }
      } else if (mode === 'rec' && !hit) { time += dt * 20; const [a, q, kn] = rec(time); yaw = (-a * Math.PI) / 180; z = q; speed = kn * KN; force = bankForce(p.speed, clamp(z / U, -55, 55)); if (time > 300) hit = true; } else if (mode === 'hold') force = bankForce(p.speed, p.off);
      if (hit) { speed = 0; free += dt; }
      run += speed * U * dt * (mode === 'run' ? 8 : mode === 'rec' ? 5 : 4); boat.position.set(0, -squat(p.speed, fillPart(GIANT.b)) * U * (hit ? 0 : 1) + 0.004 * Math.sin(t), z); boat.rotation.y = yaw;
      const e = Math.abs(z) / U; near = past(v, Math.min(e, 60), GIANT.b, GIANT.t); far = past(v, -Math.min(e, 60), GIANT.b, GIANT.t); const k = nearSide(), moving = !hit;
      for (const o of things) o.position.x = ((((o.userData.x - run + 9.5) % 19) + 19) % 19) - 9.5;
      lanes.forEach((l, i) => { const beside = ease((l.x + 4.3) / 0.8) * ease((4.1 - l.x) / 0.9), kk = l.side, u = kk === k ? near.u : far.u; l.x -= moving ? (v + (u - v) * beside) * U * dt * 4 : 0; if (l.x < -9.2) l.x += 18.4; const w = beside * 0.62, c = z + l.x * Math.tan(-yaw), room = HALF - 0.12 - kk * c * beside - w, zz = kk * (kk * c * beside + w + l.q * Math.max(0.05, room)); if (Math.abs(zz) > HALF - 0.05) streak.hide(i); else streak.turn(i, l.x, 0.02, zz, [0.1 + (moving ? 0.075 * (v + (u - v) * beside) : 0), 1, 1], none); }); streak.done();
      water.set((x, zz) => { const beside = ease((x + 4.4) / 1) * ease((4.2 - x) / 1), kk = zz > z ? 1 : -1, d = (kk === k ? near.z : far.z) * U * 4; return -Math.min(0.09, d) * beside * (hit ? 0 : 1) * ease(1.4 - Math.abs(zz - z) * 0.3) + (moving ? 0.035 * Math.exp(-(((x - 4.6) / 0.6) ** 2)) * Math.exp(-(((zz - z) / 1) ** 2)) : 0); });
      const show = moving && Math.abs(force) > 5e3 && mode !== 'rec', S = clamp(0.35 + Math.abs(force) / 3e5, 0.3, 1.5), zs = alongside(-2.6, k), zb = alongside(3.2, k); suck.set([-2.6, 0.14, zs + k * 0.06], [-2.6, 0.14, zs + k * (0.06 + S)]); cushion.set([3.4, 0.14, zb + k * (0.1 + S * 0.8)], [3.4, 0.14, zb + k * 0.06]); if (!show) suck.visible = cushion.visible = false;
      const zn = z + k * (0.62 + (HALF - Math.abs(z) - 0.62) * 0.55), zf = z - k * (0.62 + (HALF + Math.abs(z) - 0.62) * 0.5), arrow = moving && mode === 'hold'; fast.set([0.9, 0.09, zn], [0.9 - near.u * 0.2, 0.09, zn]); slow.set([0.9, 0.09, zf], [0.9 - far.u * 0.2, 0.09, zf]); if (!arrow) fast.visible = slow.visible = false; nt.set(`${fmt(near.u, 1)} m/s`); ft.set(`${fmt(far.u, 1)} m/s`);
      dust += ((mode === 'rec' && !hit ? 1 : 0) - dust) * Math.min(1, dt * 2); gust.forEach((a, i) => { const u = (t * 0.22 + i * 0.21) % 1; a.set([-7.5 + u * 13, 1.15 + (i % 2) * 0.3, -2.6 + i * 1.2], [-7.5 + u * 13 + 0.9 * Math.sin(Math.PI * u), 1.15 + (i % 2) * 0.3, -2.6 + i * 1.2 + 0.18 * Math.sin(Math.PI * u)]); if (dust < 0.1) a.visible = false; });
      const stuckNow = hit && mode === 'rec'; digger.visible = stuckNow && free > 0.6; digger.position.set(4.0 * Math.cos(yaw) + 0.45, 0.03, HALF + 0.12); digger.position.y = side(digger.position.z) + 0.01; digger.rotation.y = 2.5; digger.arm.rotation.z = 0.12 * Math.sin(t * 2); tugs.forEach((g, i) => { g.visible = stuckNow && free > 1; g.line.show(g.visible); const back = i < 2, c2 = Math.cos(yaw), s2 = -Math.sin(yaw), a = back ? -3.3 + i * 0.7   : 0.4 + (i - 2) * 1.9, k2 = back ? 1 : -1, fan = (i % 2 ? 1 : -1) * 0.25 * k2, hx = a * c2 - k2 * 0.56 * s2, hz = z + a * s2 + k2 * 0.56 * c2, tx = hx - k2 * 0.95 * s2 + fan * c2, tz = hz + k2 * 0.95 * c2 + fan * s2, pullOn = 0.03 * Math.sin(t * 0.9 + i); g.position.set(tx, 0.005, tz + k2 * pullOn); g.rotation.y = Math.atan2(-(tz - hz), tx - hx); if (g.visible) g.line.set([[hx, 0.2, hz], [tx - Math.cos(g.rotation.y) * 0.1, 0.12, tz + Math.sin(g.rotation.y) * 0.1]]); });
      if ((tick += dt) < 0.1) return; tick = 0; if (mode !== 'hold' && (!hit || !log.length || log.at(-1)[0] < time)) { log.push([time / 60, z / U, (-yaw * 180) / Math.PI]); if (log.length > 900) log.shift(); }
      const S2 = fillPart(GIANT.b); s.read('a', `${fmt(S2 * 100)} % of it is filled by the ship`); s.read('b', hit ? 'The ship has stopped' : `Near side ${fmt(near.u, 1)} m/s, far side ${fmt(far.u, 1)} m/s`); s.read('c', `${fmt(squat(p.speed, S2), 1)} m deeper than at rest`); s.read('d', mode === 'rec' ? `Wind up to 14 m/s, ${fmt(time / 60, 1)} min so far` : `${fmt(Math.abs(force) / 1000)} kN towards the bank`);
      s.read('e', hit ? (mode === 'rec' ? 'Aground: bow in the east bank, stern at the west' : 'Aground at the other bank') : mode === 'rec' ? (time < 120 ? 'Close to the west bank' : 'Swinging to the east bank') : mode === 'run' ? (Math.abs(yaw) < 0.02 ? 'The bank begins to turn the ship' : 'She runs across to the other bank') : Math.abs(p.off) < 3 ? 'In the middle both sides pull equally' : 'The nearer bank pulls at the stern');
    },
    chart(ctx, w, h, c) {
      const X1 = Math.max(mode === 'rec' ? 5 : 10, log.at(-1)?.[0] || 0), { my } = plot(ctx, { x: 74, y: 10, w: w - 88, h: h - 32, c, grid: 2, xmin: 0, xmax: X1, ymin: -90, ymax: 90, series: [{ data: log.map((d) => [d[0], -d[1]]), color: c.accent, width: 3 }, { data: log.map((d) => [d[0], -d[2] * 2]), color: c.hot, width: 2, dash: [6, 4] }] }); label(ctx, 'west bank', 68, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'middle', 68, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'east bank', 68, my(-90) + 2, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'middle of the ship', 84, 22, { color: c.accent, size: 12 }); label(ctx, 'direction it points', 84, h - 28, { color: c.hot, size: 12 }); label(ctx, `minutes, 0 to ${fmt(X1, X1 < 5 ? 1 : 0)} →`, w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); if (!log.length) label(ctx, 'Press “Let go of the wheel”', w / 2 + 30, my(0) - 8, { color: c.ink, size: 13, align: 'center' });
    },
  };
}

// ---------- the canal cut across: 1 unit = 26 m ----------

function across(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 1 / 26, HALF = (SUEZ.top / 2) * U, BOT = (SUEZ.bed / 2) * U, BED = -SUEZ.deep * U, Z = 5.2, BIG = 3; // level and squat are drawn three times too large
  const prof = [[-13, 0.3], [-HALF - 0.7, 0.24], [-HALF, 0], [-BOT, BED], [BOT, BED], [HALF, 0], [HALF + 0.7, 0.24], [13, 0.3], [13, -3.2], [-13, -3.2]], body = s.extrude(prof, Z, '#cfb27c', { tex: 'sand', texSize: 1.7, rough: 0.96 }); body.position.z = -Z / 2; root.add(body); root.add(s.box(26, 0.5, 0.02, '#a78c5e', { at: [0, -1.75, 0.012], tex: 'sand', texSize: 1.6, r: 0 }), s.box(26, 7, 0.02, '#8d7654', { at: [0, -5.4, 0.013], tex: 'rock', texSize: 1.7, r: 0 }));
  for (let i = 0; i < 7; i++) { const t = tree(s, { h: 0.5 + 0.12 * (i % 3), seed: i }); t.position.set(-HALF - 1.2 - (i % 4) * 0.9, 0.27, -0.8 - i * 0.6); root.add(t); }
  const NX = s.low ? 60 : 120, top = ripple(s, s.surface(NX, 10, HALF * 2, Z, '#2f8f9e', { opacity: 0.7, rough: 0.16, cast: false }), 1.8, 0.12); top.position.z = -Z / 2; top.renderOrder = 3; root.add(top);
  const face = new THREE.BufferGeometry(), FP = new Float32Array((NX + 1) * 6), FI = []; for (let i = 0; i < NX; i++) FI.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); face.setAttribute('position', new THREE.BufferAttribute(FP, 3)); face.setIndex(FI); const front = s.mesh(face, '#2a8294', { opacity: 0.42, plain: true, side: 'double', cast: false }); front.frustumCulled = false; front.renderOrder = 4; root.add(front);
  const line = s.rope(NX, '#d3f0f4', { r: 0.012, plain: true, cast: false }); root.add(line.bodies.mesh, line.joints.mesh); const stillL = s.many(new THREE.BoxGeometry(0.16, 0.012, 0.012), 40, 'white', { plain: true, cast: false }), none = new THREE.Quaternion(); for (let i = 0; i < 40; i++) stillL.turn(i, -HALF + 0.15 + (i / 39) * (HALF * 2 - 0.3), 0.001, 0.02, 1, none); stillL.done(); root.add(stillL.mesh);
  const boat = section(s, U); root.add(boat.root); boat.load(59, GIANT.t);
  const N = s.low ? 120 : 260, dots = s.many(new THREE.BoxGeometry(0.03, 0.03, 1), N, 'white', { plain: true, cast: false, opacity: 0.85 }), rand = s.rng(4), seeds = Array.from({ length: N }, () => ({ x: rand.range(-1, 1), y: rand(), z: rand() })); root.add(dots.mesh);
  const aL = s.arrow('accent', { r: 0.05 }), aR = s.arrow('accent', { r: 0.05 }), pull = s.arrow('hot', { r: 0.06 }); root.add(aL, aR, pull);
  const on = (f) => () => root.visible && f(); let L = { u: 0, z: 0 }, R = L, x0 = 0, sink = 0, tick = 1, S = 0.18;
  const lt = s.label('', on(() => [(-HALF * 0.62 + x0 * 0.3), -L.z * U * BIG + 0.04, 0.05]), { side: 'top', plain: true }), rt = s.label('', on(() => [HALF * 0.62 + x0 * 0.3, -R.z * U * BIG + 0.04, 0.05]), { side: 'top', plain: true }), gapT = s.label('', on(() => [x0 + p.beam * U * 0.28, BED + 0.05, 0.05]), { side: 'bottom', plain: true });
  s.anchor('bed', on(() => [-BOT - 1.2, BED + 0.3, 0.02])); s.anchor('level', on(() => { const k = x0 < 0 ? -1 : 1, q = k < 0 ? L : R; return [x0 + k * (p.beam * U * 0.5 + 0.55), -q.z * U * BIG, 0.03]; })); s.anchor('hull', on(() => [x0, 0.7 - sink, 0.05])); s.anchor('gap', on(() => [x0 - p.beam * U * 0.15, BED + 0.12, 0.03]));
  return {
    root, start() {}, load: () => boat.load(p.beam, GIANT.t),
    update(dt, t) {
      const v = p.speed * KN; x0 += (p.off * U - x0) * Math.min(1, dt * 5); S = fillPart(p.beam); L = past(v, -x0 / U, p.beam, GIANT.t); R = past(v, x0 / U, p.beam, GIANT.t); const want = squat(p.speed, S) * U * BIG; sink += (want - sink) * Math.min(1, dt * 4); boat.root.position.set(x0, -sink, 0);
      const B = p.beam * U * 0.5, drop = (x) => { const q = x < x0 ? L : R; return -q.z * U * BIG * ease(1.15 - Math.max(0, Math.abs(x - x0) - B) * 0.12) + 0.004 * Math.sin(x * 4 + t * 2); }, bed = (x) => { const a = Math.abs(x); return a < BOT ? BED : BED + ((a - BOT) / (HALF - BOT)) * -BED; };
      top.set((x) => Math.max(bed(x) - 0.02, drop(x))); const pts = []; for (let i = 0; i <= NX; i++) { const x = -HALF + (i / NX) * HALF * 2, b = bed(x), y = Math.max(b, drop(x)); FP.set([x, y, 0.01, x, b, 0.01], i * 6); pts.push([x, y, 0.02]); } face.attributes.position.needsUpdate = true; line.set(pts);
      // Water that has to pass the ship: it runs away from us, along both sides and under the keel.
      seeds.forEach((q, i) => { const side = q.x < 0 ? -1 : 1, w = side < 0 ? L : R, u = w.u; q.z = (q.z + (dt * u) / 26) % 1; const edge = x0 + side * (B + 0.05), end = side * (HALF - 0.3), under = i % 5 === 0, x = under ? x0 + q.x * B * 0.9 : edge + (end - edge) * Math.abs(q.x), b = bed(x) + 0.05, hi = under ? -GIANT.t * U - sink - 0.03 : Math.max(b, drop(x) - 0.05), y = b + (hi - b) * q.y; if (y > hi || hi - b < 0.02) dots.hide(i); else dots.turn(i, x, y, -q.z * (Z - 0.3), [1, 1, 0.05 + u * 0.05], none); }); dots.done();
      const f = bankForce(p.speed, x0 / U) * (p.beam / GIANT.b); pull.set([x0, 1.95 - sink, 0.15], [x0 + Math.sign(f) * (0.4 + Math.abs(f) / 2.4e5), 1.95 - sink, 0.15]); if (Math.abs(f) < 5e3) pull.visible = false; aL.visible = aR.visible = false;
      if ((tick += dt) < 0.1) return; tick = 0; lt.set(`${L.tight ? 'over ' : ''}${fmt(L.u, 1)} m/s`); rt.set(`${R.tight ? 'over ' : ''}${fmt(R.u, 1)} m/s`); const sq = squat(p.speed, S); gapT.set(`${fmt(SUEZ.deep - GIANT.t - sq, 1)} m under the keel`);
      s.read('a', `${fmt(S * 100)} % of it is filled by the ship`); s.read('b', `Left ${fmt(L.u, 1)}, right ${fmt(R.u, 1)} m/s; ship ${fmt(v, 1)} m/s`); s.read('c', `${fmt(sq, 1)} m deeper than at rest`); s.read('d', `${fmt(Math.abs(f) / 1000)} kN towards the nearer bank`); s.read('e', Math.abs(p.off) < 3 ? 'Both sides pull equally' : 'More speed and less pressure on the near side');
    },
    chart(ctx, w, h, c) {
      const line2 = (off) => Array.from({ length: 46 }, (_, i) => { const k = 3 + i * 0.2; return [k, squat(k, off)]; }), top = 2.2, { mx, my } = plot(ctx, { x: 50, y: 10, w: w - 64, h: h - 32, c, grid: 2, xmin: 3, xmax: 12, ymin: 0, ymax: top, series: [{ data: line2(0.05), color: c.muted, width: 2, dash: [5, 4] }, { data: line2(S), color: c.accent, width: 3 }] }); label(ctx, `${top} m`, 44, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 44, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'how much deeper the ship sits: in the canal, and in open shallow water (dashed)', 60, 22, { color: c.ink, size: 12 }); label(ctx, 'speed, 3 to 12 knots →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.speed), my(squat(p.speed, S)), 5, 0, TAU); ctx.fill();
    },
  };
}
