// Soil. Four scenes: a cut through the ground that grows from bare rock to a deep soil with its layers, roots and worms;
// a handful of it, magnified in two steps down to the bacteria; sand, loam and clay holding water; and a hillside whose
// grip is worked out while the rain fills its pores.
import { fmt, clamp, plot, label } from '../kit.js';
import { tree, flower, leaf, hand, bacterium, house, car, vessel, table, cloud } from '../sim/props.js';
import { dress } from '../sim/surfaces.js';

const D0 = { age: 10, months: 2, look: 'hand', hours: 0, tilt: 34, wet: 15, deep: 2, roots: true };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export default {
  id: 'soil',
  label: 'A block of ground cut open: grass and leaf litter on top, dark topsoil with roots and worms, reddish subsoil, broken rock below',
  shadow: 6.5,
  views: {
    home: { from: [1.4, 4.9, 11.4], at: [0, 2.05, 0] },
    top: { from: [1.5, 4.7, 7.4], at: [0.75, 2.95, 0.6] },
    hand: { from: [0.4, 4.0, 8.2], at: [0.15, 0.95, 0.1] },
    crumb: { from: [1.0, 3.6, 9.2], at: [0.1, 1.45, 0] },
    threads: { from: [-0.4, 2.9, 5.4], at: [-0.9, 1.75, 0.3] },
    grain: { from: [1.2, 3.7, 8.0], at: [0, 1.0, 0] },
    water: { from: [0.7, 3.4, 10.6], at: [0, 1.75, 0] },
    slope: { from: [1.4, 5.4, 12.6], at: [0.1, 1.8, 0] },
    forces: { from: [0.1, 3.7, 8.2], at: [-0.35, 2.2, 1.4] },
    pores: { from: [3.4, 2.3, 8.2], at: [3.05, 0.95, 3.4] },
  },
  params: {
    mode: { label: 'Show', value: 'profile', options: [{ value: 'profile', label: 'Cut through the ground', view: 'home' }, { value: 'life', label: 'A handful', view: 'hand' }, { value: 'water', label: 'Sand, loam, clay' }, { value: 'slope', label: 'Hillside in the rain' }] },
    age: { label: 'Age of the soil', min: 0, max: 10, step: 0.1, value: D0.age, unit: 'thousand years', digits: 1, when: (p) => p.mode === 'profile' },
    months: { label: 'Months since the leaves fell', min: 0, max: 24, step: 0.5, value: D0.months, digits: 0, when: (p) => p.mode === 'profile' },
    look: { label: 'Look at', value: 'hand', options: [{ value: 'hand', label: 'The handful' }, { value: 'crumb', label: 'One crumb, 30 ×', view: 'crumb' }, { value: 'grain', label: 'One grain, 3,000 ×', view: 'grain' }], when: (p) => p.mode === 'life' },
    hours: { label: 'Hours after watering', min: 0, max: 48, step: 0.25, value: 0, digits: 1, when: (p) => p.mode === 'water' },
    tilt: { label: 'Steepness of the hill', min: 10, max: 45, step: 1, value: D0.tilt, unit: '°', when: (p) => p.mode === 'slope' },
    wet: { label: 'Soil filled with water', min: 0, max: 100, step: 1, value: D0.wet, unit: '%', when: (p) => p.mode === 'slope' },
    deep: { label: 'Depth of the soil', min: 0.5, max: 4, step: 0.1, value: D0.deep, unit: 'm', digits: 1, when: (p) => p.mode === 'slope' },
    roots: { label: 'Trees on the slope', value: true, when: (p) => p.mode === 'slope' },
  },
  actions: { grow: { label: 'Make soil from bare rock', primary: true }, rot: 'Let the leaves rot', pour: 'Water the three pots', rain: 'Let it rain on the hill', reset: 'Reset' },
  readouts: { a: { profile: 'Soil', life: 'You see', water: 'Ran through', slope: 'Safety' }, b: { profile: 'Dark topsoil', life: 'In a handful', water: 'On top', slope: 'The slope' }, c: { profile: 'Fallen leaves', life: 'Fungal threads', water: 'For plants', slope: 'Water carries' } },
  notes: {
    topsoil: { title: 'Topsoil', text: 'Dark from the remains of leaves and roots. Most roots, worms and microbes live here.' },
    subsoil: { title: 'Subsoil', text: 'Rain has washed clay and iron rust down into this layer. The rust makes it reddish.' },
    worm: { title: 'An earthworm', text: 'It eats its way through the ground. Its tunnels let in air and rain, and its droppings are rich food for plants.' },
    springtail: { title: 'A springtail', text: 'One or two millimetres long. It nibbles fungi, and with a fork under its tail it can jump away from danger.' },
    threads: { title: 'Fungal threads', text: 'Ten times thinner than a hair. A teaspoon of good soil can hold a hundred metres of them.' },
    microbe: { title: 'Bacteria', text: 'Each is about a thousandth of a millimetre long. They cover less than a hundredth of the surface of the grains.' },
    clay: { title: 'Clay', text: 'Its flat grains are hundreds of times smaller than sand. Water clings between them so tightly that plants cannot suck all of it out.' },
    slice: { title: 'One slice of the hillside', text: 'Red: its weight pulls it down the slope. Green: friction and roots can hold it back up to this strength.' },
    grains: { title: 'Between the grains', text: 'Friction works where grain presses on grain. Water in the pores carries part of the load, and the grains lose their grip.' },
  },
  anchors: ['litter', 'rock', 'root', 'palm', 'crawler', 'thread', 'mite', 'nematode', 'amoeba', 'sand', 'pond', 'drain', 'push', 'table', 'home', 'scar', 'wood'],
  chart: { height: 128, label: 'Depth of the soil over time, how many living things there are, how much water is held, or how safe the slope is' },

  build(s) {
    const { p } = s, scenes = { profile: profile(s), life: life(s), water: water3(s), slope: slope(s) };
    s.ground(-0.02);
    const go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.());
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, look: () => scenes.life.look() },
      act: { grow() { stop(); go('profile'); scenes.profile.play(); }, rot() { stop(); go('profile'); scenes.profile.rot(); }, pour() { stop(); go('water'); scenes.water.play(); }, rain() { stop(); go('slope'); scenes.slope.play(); }, reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); scenes.slope.heal(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Moves a slider by itself until it arrives, or until the reader takes it. */
function runner(s, key, end, speed) {
  let on = false, x = 0;
  return { play() { on = true; x = 0; s.set(key, 0); }, stop() { on = false; }, tick(dt) { if (!on) return; if (Math.abs(s.p[key] - x) > 1e-6) { on = false; return; } x = Math.min(end, x + dt * speed); s.set(key, x); if (x >= end) on = false; } };
}

/**
 * A piece of land cut out as a block: heights H on a grid (nx × nz cells over w × d), and four cut faces that show the
 * layers below: [[height of the lower edge (or a function of x, z), colour], …] from the top down. C: a colour for every corner. .draw() after changes.
 */
function land(s, { nx, nz, w, d, floor = 0, layers = [[0, 'soil']], tex = 'rock', size = 2 }) {
  const { THREE } = s, NX = nx + 1, NZ = nz + 1, n = NX * NZ, H = new Float32Array(n), C = new Float32Array(n * 3).fill(1), g = new THREE.Group(), dx = w / nx, dz = d / nz;
  const stuff = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) dress(stuff, { tex, size, bump: 0.9, shade: 0.75 });
  const make = (P, N, K, I) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setAttribute('color', new THREE.BufferAttribute(K, 3)); q.setIndex(I); const m = new THREE.Mesh(q, stuff); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return q; };
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = [], X = (i) => -w / 2 + i * dx, Z = (j) => -d / 2 + j * dz;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; P[k * 3] = X(i); P[k * 3 + 2] = Z(j); if (i < nx && j < nz) I.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1); }
  const skin = make(P, N, C, I);
  // The corners along each cut face, from left to right as seen from outside.
  const run = (a, f) => Array.from({ length: a + 1 }, (_, i) => f(i)), edges = [[run(nx, (i) => nz * NX + i), 0, 1], [run(nz, (j) => (nz - j) * NX + nx), 1, 0], [run(nx, (i) => nx - i), 0, -1], [run(nz, (j) => j * NX), -1, 0]];
  const faces = edges.map(([line, ax, az]) => {
    const m = line.length, L = layers.length, FP = new Float32Array(m * L * 6), FN = new Float32Array(m * L * 6), FC = new Float32Array(m * L * 6), FI = [];
    layers.forEach(([, colour], k) => { const c = s.tone(colour); line.forEach((v, i) => { for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3; FP[o] = P[v * 3]; FP[o + 2] = P[v * 3 + 2]; FN[o] = ax; FN[o + 2] = az; c.toArray(FC, o); } if (i < m - 1) { const a = (k * m + i) * 2; FI.push(a, a + 2, a + 3, a, a + 3, a + 1); } }); });
    return { line, m, FP, q: make(FP, FN, FC, FI) };
  });
  return {
    mesh: g, H, C, NX, NZ, n, dx, dz, X, Z, stuff,
    /** Height of the land at a place (between the corners). */
    at(x, z) { const u = clamp((x + w / 2) / dx, 0, nx - 0.001), v = clamp((z + d / 2) / dz, 0, nz - 0.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * NX + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + NX] * (1 - a) + H[k + NX + 1] * a) * b; },
    draw() {
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, a = (H[i ? k - 1 : k] - H[i < nx ? k + 1 : k]) / (i && i < nx ? 2 * dx : dx), b = (H[j ? k - NX : k] - H[j < nz ? k + NX : k]) / (j && j < nz ? 2 * dz : dz), l = 1 / Math.sqrt(a * a + b * b + 1);
        P[k * 3 + 1] = H[k]; N[k * 3] = a * l; N[k * 3 + 1] = l; N[k * 3 + 2] = b * l;
      }
      for (const { line, m, FP, q } of faces) {
        for (let i = 0; i < m; i++) { const h = H[line[i]]; let hi = h; layers.forEach(([low], k) => { const lo = Math.min(hi, Math.max(floor, typeof low === 'function' ? low(P[line[i] * 3], P[line[i] * 3 + 2]) : low)), o = (k * m + i) * 6; FP[o + 1] = k === layers.length - 1 ? floor : lo; FP[o + 4] = hi; hi = lo; }); }
        q.attributes.position.needsUpdate = true;
      }
      for (const k of ['position', 'normal', 'color']) skin.attributes[k].needsUpdate = true;
    },
  };
}

/** Smooth hills from a table of random numbers. */
function noise(rand) {
  const G = Array.from({ length: 1024 }, () => rand()), q = (a, b) => G[((a & 31) << 5) + (b & 31)];
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
}

/**
 * A sheet of soil or water lying on a block of land: a skin whose height is level(x, z), and its cut faces from the land up to it.
 * tint(x, z) → colour of the skin, sides: [colour at the top, colour at the bottom]. .fit(level, tint) after changes.
 */
function cover(s, block, w, d, { tex = 'snow', sides = ['#e4f2f6', '#7fb6cf'], rough = 0.7, opacity = 1 } = {}) {
  const { THREE } = s, { H, NX, NZ, X, Z, n } = block, g = new THREE.Group(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3).fill(1), Y = new Float32Array(n), I = [];
  const stuff = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: rough, transparent: opacity < 1, opacity }), edge = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.35, side: THREE.DoubleSide });
  if (!s.low) dress(stuff, { tex, size: 1.6, bump: 0.7, shade: 0.7 });
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; P[k * 3] = X(i); P[k * 3 + 2] = Z(j); if (i < NX - 1 && j < NZ - 1) I.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1); }
  const make = (p, q, c, i, m) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.setIndex(i); const o = new THREE.Mesh(b, m); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = m === stuff; g.add(o); return b; };
  const skin = make(P, N, C, I, stuff), hi = s.tone(sides[0]), lo = s.tone(sides[1]);
  const faces = [[NX, (i) => (NZ - 1) * NX + i, 0, 1], [NZ, (j) => (NZ - 1 - j) * NX + NX - 1, 1, 0], [NZ, (j) => j * NX, -1, 0], [NX, (i) => NX - 1 - i, 0, -1]].map(([m, at, ax, az]) => { const p = new Float32Array(m * 6), q = new Float32Array(m * 6), c = new Float32Array(m * 6), i = []; for (let k = 0; k < m; k++) { const v = at(k); p.set([X(v % NX) + ax * 0.004, 0, Z((v / NX) | 0) + az * 0.004], k * 6); p.set([X(v % NX) + ax * 0.004, 0, Z((v / NX) | 0) + az * 0.004], k * 6 + 3); q.set([ax, 0, az, ax, 0, az], k * 6); lo.toArray(c, k * 6); hi.toArray(c, k * 6 + 3); if (k < m - 1) i.push(k * 2, k * 2 + 2, k * 2 + 1, k * 2 + 1, k * 2 + 2, k * 2 + 3); } return { m, at, p, b: make(p, q, c, i, edge) }; });
  const { dx, dz } = block;
  return Object.assign(g, {
    Y,
    fit(level, tint) {
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, y = level(X(i), Z(j)); Y[k] = y > H[k] ? y : Math.max(y, H[k] - 0.05); P[k * 3 + 1] = Y[k]; tint?.(X(i), Z(j), y - H[k])?.toArray(C, k * 3); }
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, a = (Y[i ? k - 1 : k] - Y[i < NX - 1 ? k + 1 : k]) / (2 * dx), b = (Y[j ? k - NX : k] - Y[j < NZ - 1 ? k + NX : k]) / (2 * dz), l = 1 / Math.sqrt(a * a + b * b + 1); N[k * 3] = a * l; N[k * 3 + 1] = l; N[k * 3 + 2] = b * l; }
      for (const f of faces) { for (let k = 0; k < f.m; k++) { const v = f.at(k); f.p[k * 6 + 1] = Math.min(H[v], Y[v]); f.p[k * 6 + 4] = Y[v]; } f.b.attributes.position.needsUpdate = true; }
      for (const k of ['position', 'normal', 'color']) skin.attributes[k].needsUpdate = true;
      return g;
    },
  });
}

/** Several shapes as one (positions, normals and faces only), so that a net of roots is a single mesh. */
function join(THREE, list) {
  const P = [], N = [], I = []; for (const g of list) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
/** A thread that gets thinner towards its end. */
const thread = (THREE, pts, r, seg = 10, sides = 5) => { const c = new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), n = (pts.length - 1) * seg >> 1, g = new THREE.TubeGeometry(c, n, r, sides, false), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const m = c.getPointAt(i / n), k = 1 - 0.8 * (i / n); for (let j = 0; j <= sides; j++) { const q = i * (sides + 1) + j; v.fromBufferAttribute(p, q).sub(m).multiplyScalar(k).add(m); p.setXYZ(q, v.x, v.y, v.z); } } return g; };

// ---------- a cut through the ground ----------

// One scene unit is 30 cm. Soil depth (cm) after t thousand years: quick at first, then slower.
const CM = 1 / 30, DEEP = { all: (t) => 100 * (1 - Math.exp(-t / 6)), top: (t) => Math.min(100 * (1 - Math.exp(-t / 6)), 26 * (1 - Math.exp(-t / 1.6))), litter: (t) => 3.2 * (1 - Math.exp(-t / 0.5)) };

function profile(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), hill = noise(s.rng(12)), W = 7.6, D = 3, F = D / 2, TOP = 3.7;
  const ground = (x, z) => TOP + 0.12 * (hill(x * 0.7, z * 0.7 + 3) - 0.5) + 0.05 * (hill(x * 3, z * 3) - 0.5), under = (cm, k, x, z) => ground(x, z) - Math.max(0, cm * CM * (1 + 0.35 * (hill(x * 0.9 + k * 5, z + k) - 0.5)));
  const litter = (x, z) => under(DEEP.litter(p.age), 1, x, z), dark = (x, z) => under(DEEP.top(p.age) + DEEP.litter(p.age), 2, x, z), low = (x, z) => under(DEEP.all(p.age), 3, x, z), broken = (x, z) => under(DEEP.all(p.age) * 1.2 + 3 * smooth(0, 1, p.age), 4, x, z);
  const block = land(s, { nx: 150, nz: 60, w: W, d: D, floor: 0, layers: [[litter, '#33241a'], [dark, '#5c4432'], [low, '#a2714a'], [broken, '#b3a084'], [0, '#8f8b84']], tex: 'soil', size: 1.5 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh);
  const stoneG = s.blob(0.15, 'stone', { bump: 0.35, seed: 7, seg: 2, squash: [1.2, 0.8, 0.8] }).geometry, NS = 210, stones = s.many(stoneG, NS, 'stone', { tex: 'stone' }), ST = Array.from({ length: NS }, () => ({ x: rand.range(-W / 2 + 0.1, W / 2 - 0.1), u: rand(), k: rand.range(0.45, 1.25), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), c: rand() })); root.add(stones.mesh); ST.forEach((q, i) => stones.tint(i, s.tone(['#a39d93', '#8d8780', '#b9ad9a', '#9a8a78'][Math.floor(q.c * 4)])));
  const joints = s.mesh(join(THREE, Array.from({ length: 9 }, (_, i) => { const x = -3.4 + i * 0.85, L = []; for (let k = 0; k < 6; k++) L.push([x + rand.gauss() * 0.035 + k * 0.03, 2.2 - k * 0.42, F + 0.002]); return thread(THREE, L, 0.013); })), '#5f5b55', { cast: false }); root.add(joints);
  // Grass: roots of about the length of the blades above them.
  const NG = 620, blade = new THREE.ConeGeometry(0.018, 1, 4, 3); { const q = blade.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) + 0.5; q.setXYZ(i, q.getX(i) + 0.28 * y * y, y, q.getZ(i) * 0.4); } blade.computeVertexNormals(); } const grass = s.many(blade, NG, 'grass', { rough: 0.8 }), GR = Array.from({ length: NG }, () => ({ x: rand.range(-W / 2 + 0.05, W / 2 - 0.05), z: rand.range(-F + 0.05, F - 0.04), h: rand.range(0.18, 0.62), r: rand(), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6.3) })); root.add(grass.mesh); GR.forEach((g, i) => grass.tint(i, s.tone('grass').lerp(s.tone('leaf'), rand()).multiplyScalar(0.85 + 0.3 * rand())));
  const fine = []; for (let i = 0; i < 74; i++) { let x = rand.range(-W / 2 + 0.2, W / 2 - 0.2), y = 0; const L = [[x, 0.02, F + 0.008]], m = 5 + rand.int(0, 5); for (let k = 0; k < m; k++) { x = clamp(x + rand.gauss() * 0.07, -W / 2 + 0.05, W / 2 - 0.05); y -= rand.range(0.07, 0.17); L.push([x, y, F + 0.012]); } fine.push(thread(THREE, L, rand.range(0.008, 0.017), 4)); } const hair = s.group(s.mesh(join(THREE, fine), '#e2d1ab', { cast: false })); root.add(hair);
  // A tree stands behind; its cut root runs through the front face.
  const trunk = s.group(s.loft([{ at: [0, -0.5, 0], r: 0.62 }, { at: [0, 0, 0], r: 0.56 }, { at: [0.02, 0.35, 0], r: 0.4 }, { at: [0.03, 1.1, 0], r: 0.34 }, { at: [0.05, 2.2, 0], r: 0.31 }], 'bark', { seg: 40 }), s.lathe([[0.3, 2.2], [0.27, 2.21], [0, 2.215]], '#d8b98a', { rough: 0.8 })); trunk.position.set(-2.45, TOP, -0.45); root.add(trunk);
  const RT = (a) => s.mesh(join(THREE, a.map(([L, r]) => thread(THREE, L, r, 14, 9))), 'bark', { texSize: 0.7 }), big = s.group(RT([[[[-2.3, -0.1, -0.3], [-2.0, -0.35, 0.9], [-1.55, -0.6, F], [-0.9, -0.78, F + 0.02], [-0.1, -1.02, F + 0.02], [0.7, -1.1, F]], 0.17], [[[-1.5, -0.62, F], [-1.35, -1.0, F + 0.02], [-1.05, -1.5, F + 0.03], [-1.0, -2.1, F + 0.02]], 0.09], [[[-2.5, -0.1, 0], [-2.75, -0.5, F - 0.1], [-3.0, -1.0, F + 0.02], [-3.1, -1.7, F + 0.02], [-3.35, -2.3, F]], 0.13], [[[-0.4, -0.95, F + 0.02], [0.0, -1.35, F + 0.02], [0.35, -1.55, F + 0.02]], 0.05]])); root.add(big);
  const web = []; for (let i = 0; i < 46; i++) { let x = rand.range(-1.6, 1.4), y = rand.range(-0.95, -0.25), a = rand() * 6.3; const L = [[x, y, F + 0.02]]; for (let k = 0; k < 7; k++) { a += rand.gauss() * 0.5; x += Math.cos(a) * 0.12; y = clamp(y + Math.sin(a) * 0.09, -1.3, -0.12); L.push([x, y, F + 0.02]); } web.push(thread(THREE, L, 0.006, 6, 4)); } const net = s.mesh(join(THREE, web), 'white', { cast: false }); root.add(net);
  // Worms in their tunnels: lines on the front face, as [x, depth].
  const WAY = [[[2.9, -0.05], [2.75, -0.5], [2.95, -0.95], [2.6, -1.35], [2.1, -1.5], [1.7, -1.25], [1.5, -0.8], [1.75, -0.4]], [[0.4, -0.25], [0.8, -0.45], [1.15, -0.4], [1.3, -0.6], [1.0, -0.8], [0.6, -0.7]], [[-0.6, -0.1], [-0.55, -0.4], [-0.3, -0.55], [0.05, -0.5]]].map((L) => new THREE.CatmullRomCurve3(L.map(([x, y]) => new THREE.Vector3(x, y, F + 0.01)))), tunnels = s.mesh(join(THREE, WAY.map((c) => new THREE.TubeGeometry(c, 60, 0.082, 9, false).scale(1, 1, 1))), '#2a1c12', { cast: false }); tunnels.scale.z = 1; const holes = s.group(tunnels); tunnels.position.z = -0.045; root.add(holes); const worms = WAY.map((c, i) => { const r = s.rope(22, '#c8806c', { r: i === 2 ? 0.032 : 0.05 }); root.add(r.bodies.mesh, r.joints.mesh); for (let k = 5; k < 8; k++) { r.bodies.tint(k, '#dd9d86'); r.joints.tint(k, '#dd9d86'); } return { c, r, u: rand(), v: i ? 0.03 : 0.022, len: i === 2 ? 0.45 : 0.36 }; });
  const grub = s.sculpt(Array.from({ length: 9 }, (_, i) => { const a = -0.9 + i * 0.52; return { ball: [0.13 * Math.cos(a), 0.13 * Math.sin(a), 0], r: i > 7 ? 0.05 : 0.065 + 0.012 * Math.sin(i * 0.4), ...(i > 7 ? { name: '#8a4b22' } : {}) }; }), '#efe3cb', { cell: 0.018, melt: 0.02 }); root.add(grub);
  const blooms = [[1.9, 0.5, 1.15, 'pink'], [2.7, -0.4, 1.0, 'yellow'], [0.3, 0.8, 0.85, 'violet']].map(([x, z, h, c]) => { const f = flower(s, { h, petal: c }); f.position.set(x, TOP, z); root.add(f); return f; }), shrooms = [[-1.35, 0.55, 0.3], [-1.12, 0.75, 0.2], [-1.5, 0.85, 0.16]].map(([x, z, k]) => { const g = s.group(s.lathe([[0.16, -0.2], [0.12, 0.3], [0.1, 0.8]], '#eee3cd', { rough: 0.7 }), s.lathe([[0.1, 0.78], [0.5, 0.74], [0.56, 0.82], [0.46, 1.04], [0.2, 1.2], [0, 1.23]], '#a4532f', { rough: 0.45 })); g.scale.setScalar(k); g.position.set(x, TOP, z); root.add(g); return g; });
  const leaves = Array.from({ length: 24 }, (_, i) => { const g = leaf(s, { size: rand.range(0.3, 0.46), name: ['#b5702c', '#c99a3a', '#a04f28', '#8f7a35'][i % 4] }), x = rand.range(-3.4, 3.4), z = rand.range(-1.1, 1.35); g.position.set(x, ground(x, z) + 0.05, z); g.rotation.set(rand.gauss() * 0.15, rand() * 6, rand.gauss() * 0.15); root.add(g); return { g, late: rand(), k: g.scale.x, x, z }; });
  const near = leaves.reduce((a, b) => (Math.hypot(b.x - 0.3, b.z - 1.1) + 1.5 * (1 - b.late) < Math.hypot(a.x - 0.3, a.z - 1.1) + 1.5 * (1 - a.late) ? b : a));
  const grow = runner(s, 'age', 10, 0.9), rot = runner(s, 'months', 24, 1.5), on = (f) => () => root.visible && f(), L = [['leaf litter', litter, ground, 0.9], ['topsoil', dark, litter, 12], ['subsoil', low, dark, 22], ['broken rock', broken, low, 14], ['solid rock', () => 0, broken, 0]]; let drawn = '', clock = 1;
  L.forEach(([name, a, b, min], i) => s.label(name, on(() => { const x = W / 2 - 0.02, hi = b(x, F), lo = a(x, F); return (hi - lo) / CM > min * 0.55 && [x, (hi + lo) / 2, F]; }), { side: 'right', plain: true, priority: i }));
  s.anchor('topsoil', on(() => p.age > 0.5 && [0.95, (dark(0.95, F) + litter(0.95, F)) / 2 - 0.02, F + 0.03])); s.anchor('subsoil', on(() => p.age > 2 && [1.1, (low(1.1, F) + dark(1.1, F)) / 2 - 0.35, F + 0.03])); s.anchor('worm', on(() => worms[0].r.bodies.mesh.visible && worms[0].mid)); s.anchor('litter', on(() => [near.x, ground(near.x, near.z) + 0.06, near.z])); s.anchor('rock', on(() => [-0.6, Math.min(0.9, broken(-0.6, F) - 0.2), F + 0.03])); s.anchor('root', on(() => p.age > 4 && [-0.9, TOP - 0.76, F + 0.17]));
  const draw = () => {
    const t = p.age, live = smooth(0.05, 1.2, t), rock = s.tone('#97928a'), moss = s.tone('#7f8a5a'), earth = s.tone('#4a3626'), green = s.tone('#6c7f43'), c = new THREE.Color();
    for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), g = hill(x * 2.2 + 3, z * 2.2); H[k] = ground(x, z) + (1 - live) * 0.1 * (hill(x * 2 + 9, z * 2) - 0.5); c.copy(rock).lerp(moss, 0.75 * smooth(0.45, 0.75, g) * smooth(0, 0.2, t + 0.03)).lerp(earth, live).lerp(green, 0.6 * live * g).toArray(C, k * 3); } block.draw(); const d = DEEP.all(t);
    ST.forEach((q, i) => { const a = low(q.x, F), b = broken(q.x, F), y = q.u < 0.72 ? b + (a - b) * (q.u / 0.72) * 1.08 : a + (dark(q.x, F) - a) * ((q.u - 0.72) / 0.28), k = q.k * clamp((a - b) / 0.55, 0, 1) * (q.u < 0.72 ? 1 : 0.55); if (k < 0.12) stones.hide(i); else stones.turn(i, q.x, Math.max(y, 0.16 * k), F - 0.05, k, q.q); }); stones.done();
    GR.forEach((g, i) => { const k = smooth(g.r * 0.9, g.r * 0.9 + 0.5, t); if (k < 0.05 || (g.x + 2.45) ** 2 + (g.z + 0.45) ** 2 < 0.4) grass.hide(i); else grass.turn(i, g.x, ground(g.x, g.z) - 0.02, g.z, [1, g.h * k, 1], g.q); }); grass.done(); hair.position.y = TOP - 0.02; hair.scale.y = clamp((d * CM) / 1.05, 0.001, 1.15); hair.visible = t > 0.15;
    const old = smooth(3.4, 6.5, t); trunk.visible = big.visible = old > 0.02; trunk.scale.set(old, 1, old); big.position.y = TOP; big.scale.y = clamp(old, 0.01, 1); net.visible = t > 1.5; net.position.y = TOP; net.scale.y = clamp(d / 85, 0.01, 1); holes.visible = t > 1.4; holes.position.y = TOP; holes.scale.y = clamp(d / 85, 0.01, 1); grub.visible = t > 1.6; grub.position.set(-0.35, TOP - DEEP.top(t) * CM * 0.72, F + 0.03); blooms.forEach((f, i) => { const k = smooth(0.6 + i * 0.3, 1.6 + i * 0.3, t); f.visible = k > 0.05; f.scale.setScalar(Math.max(0.01, k)); }); shrooms.forEach((g) => { g.visible = t > 2; }); joints.visible = t < 2.6;
  };
  return {
    root, play: () => grow.play(), rot: () => rot.play(), stop() { grow.stop(); rot.stop(); },
    update(dt, t) {
      grow.tick(dt); rot.tick(dt); if (`${p.age}` !== drawn) { drawn = `${p.age}`; draw(); }
      for (const w of worms) { w.u += w.v * dt; const span = 1 - w.len, q = 0.5 - 0.5 * Math.cos(w.u * 6.283), a = q * span, squeeze = 0.03 * Math.sin(t * 2.2), pts = Array.from({ length: 23 }, (_, i) => { const v = w.c.getPointAt(clamp(a + (i / 22) * (w.len + squeeze), 0, 1)); return [v.x, TOP + v.y * holes.scale.y, v.z + 0.03]; }); w.r.show(p.age > 1.4); w.r.set(pts); w.mid = pts[11]; }
      // Leaves shrink and sink into the ground as they are eaten.
      leaves.forEach((q) => { const e = clamp(p.months / (9 + q.late * 15), 0, 1); q.g.visible = e < 0.99 && p.age > 0.4; q.g.scale.setScalar(q.k * (1 - 0.75 * e ** 2)); q.g.position.y = ground(q.x, q.z) + 0.05 - 0.07 * e; });
      if ((clock += dt) < 0.12) return; clock = 0; const left = 100 * Math.exp(-p.months / 9);
      s.read('a', p.age < 0.05 ? 'Bare rock, with a little moss' : `${fmt(DEEP.all(p.age), 0)} cm deep`); s.read('b', `${fmt(DEEP.top(p.age), 0)} cm`); s.read('c', `${fmt(left, 0)} % are left`);
    },
    chart(ctx, w, h, c) {
      const half = w * 0.56, A = plot(ctx, { x: 46, y: 14, w: half - 66, h: h - 40, xmax: 10, ymax: 100, c, series: [{ data: Array.from({ length: 41 }, (_, i) => [i / 4, DEEP.all(i / 4)]), color: c.accent, width: 2.6 }, { data: Array.from({ length: 41 }, (_, i) => [i / 4, DEEP.top(i / 4)]), color: c.warn, dash: [5, 4] }] }), B = plot(ctx, { x: half + 40, y: 14, w: w - half - 60, h: h - 40, xmax: 24, ymax: 100, c, series: [{ data: Array.from({ length: 25 }, (_, i) => [i, 100 * Math.exp(-i / 9)]), color: c.good, width: 2.6 }] });
      label(ctx, 'depth of the soil (cm)', 52, 12, { color: c.muted, size: 11 }); label(ctx, '100', 40, A.my(100) + 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, '10,000 years', A.mx(10), h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'topsoil', A.mx(7.2), A.my(27) - 5, { color: c.warn, size: 11 }); label(ctx, 'leaves left (%)', half + 46, 12, { color: c.muted, size: 11 }); label(ctx, '24 months', B.mx(24), h - 8, { color: c.muted, size: 11, align: 'right' });
      for (const [M, x, y, col] of [[A, p.age, DEEP.all(p.age), c.accent], [B, p.months, 100 * Math.exp(-p.months / 9), c.good]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(M.mx(x), M.my(y), 5, 0, 7); ctx.fill(); }
    },
  };
}

// ---------- a handful, a crumb, a grain ----------

// How many of them live in a handful (about 200 g) of good grassland soil; rounded from the counts in the page's sources.
const LIVES = [['earthworms', 1], ['mites and springtails', 100], ['roundworms', 6000], ['people on Earth', 8.2e9], ['bacteria', 1e11]];

function life(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), hill = noise(s.rng(8)), on = (k, f) => () => root.visible && p.look === k && f(), scenes = { hand: s.group(), crumb: s.group(), grain: s.group() }; root.add(...Object.values(scenes));
  const quat = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), wormy = (g, n, name, r) => { const o = s.rope(n, name, { r }); g.add(o.bodies.mesh, o.joints.mesh); return o; };
  // --- in the hand, over the potting table
  { const g = scenes.hand; g.add(table(s, { w: 7.4, d: 4.4, y: 0, h: 0.16, legs: 0, name: 'planks' })); g.position.y = 0.16; }
  const palm = hand(s, { size: 3.1 }); palm.curl?.(0.32); palm.rotation.set(Math.PI / 2, 0, 0); const arm = s.group(palm, s.loft([{ at: [0, 0.03, -0.12], r: [0.37, 0.27] }, { at: [0, 0.03, -0.06], r: [0.43, 0.33] }, { at: [0, 0.05, 0.5], r: [0.45, 0.36] }, { at: [0, 0.12, 1.9], r: [0.56, 0.46] }], 'physics', { tex: 'fabric', texSize: 0.5, rough: 0.95, steps: 8 })); arm.position.set(1.42, 0.42, 0.72); arm.rotation.y = 1.42; scenes.hand.add(arm);
  const heap = s.blob(0.82, '#5a4230', { bump: 0.34, seed: 3, seg: 6, squash: [1.05, 0.55, 1.1], tex: 'soil', texSize: 0.9 }); heap.position.set(-0.03, 1.02, 0.42); scenes.hand.add(heap); const crumbs = s.many(s.blob(0.1, 'soil', { bump: 0.4, seg: 2, seed: 9 }).geometry, 150, '#5a4230', { tex: 'soil', texSize: 0.5 }); scenes.hand.add(crumbs.mesh); for (let i = 0; i < 150; i++) { const a = rand() * 6.3, r = Math.sqrt(rand()), spill = i > 118, R = spill ? 1.5 + rand() * 1.3 : r * 0.92, y = spill ? 0.03 : 1.0 + 0.47 * Math.sqrt(Math.max(0, 1 - r * r)) * 0.95; crumbs.turn(i, -0.03 + Math.cos(a) * R, y, 0.42 + Math.sin(a) * R * (spill ? 0.8 : 1), spill ? rand.range(0.3, 1) : rand.range(0.5, 1.5), quat()).tint(i, s.tone('#5a4230').multiplyScalar(rand.range(0.7, 1.25))); } crumbs.done();
  const hairs = []; for (let i = 0; i < 14; i++) { let x = rand.range(-0.5, 0.5), y = 1.42, z = 0.42 + rand.range(-0.5, 0.6); const L = []; for (let k = 0; k < 5; k++) { L.push([x, y + 0.05 * Math.sin(k * 2 + i), z]); x += rand.gauss() * 0.16; z += rand.gauss() * 0.16; y -= 0.05; } hairs.push(thread(THREE, L, 0.012, 6)); } scenes.hand.add(s.mesh(join(THREE, hairs), '#d9c8a2')); const crawler = wormy(scenes.hand, 24, '#c8806c', 0.055), pebbles = [[0.42, 1.36, 0.75, 0.09], [-0.5, 1.33, 0.25, 0.07], [0.2, 1.42, 0.05, 0.06]].map(([x, y, z, r], i) => s.blob(r, i ? 'stone' : '#c9b89a', { bump: 0.25, seed: i + 2, seg: 3, at: [x, y, z] })); scenes.hand.add(...pebbles); let wormAt = [0, 0, 0];
  const pot = s.group(s.lathe([[0.3, 0], [0.42, 0.02], [0.55, 0.78], [0.62, 0.8], [0.64, 1.0], [0.57, 1.0], [0.54, 0.82], [0.5, 0.8]], '#b8673f', { rough: 0.85, tex: 'plaster', texSize: 0.8 }), s.disc(0.53, '#4a3626', { at: [0, 0.86, 0], tex: 'soil', texSize: 0.6 })); pot.position.set(-2.55, 0, -0.75); scenes.hand.add(pot); const bloom = flower(s, { h: 1.25, petal: 'orange' }); bloom.position.set(-2.55, 0.85, -0.75); scenes.hand.add(bloom);
  s.anchor('palm', on('hand', () => [0.35, 1.6, 0.6])); s.anchor('crawler', on('hand', () => wormAt));
  // --- one crumb; one unit is about 0.6 mm
  const C = scenes.crumb, mud = (parts, o) => s.sculpt(parts, '#6b4e37', { cell: 0.075, melt: 0.35, tex: 'soil', texSize: 1.3, rough: 0.95, ...o }); C.add(mud([{ ball: [-1.7, 0.75, -0.2], r: [1.25, 1.0, 1.0] }, { ball: [0.1, 0.95, -0.5], r: [1.35, 1.15, 1.05] }, { ball: [1.75, 0.65, -0.1], r: [1.15, 0.85, 0.95] }, { ball: [0.9, 0.35, 0.75], r: [0.8, 0.45, 0.5] }, { ball: [-0.75, 0.3, 0.8], r: [0.8, 0.42, 0.55] }, { ball: [2.9, 0.25, 0.4], r: [0.55, 0.35, 0.5] }, { ball: [-0.85, 0.95, 0.75], r: [0.55, 0.42, 0.5], cut: true, melt: 0.15 }, { ball: [1.1, 1.15, 0.7], r: [0.42, 0.35, 0.5], cut: true, melt: 0.15 }, { ball: [2.3, 0.5, 0.9], r: [0.4, 0.3, 0.45], cut: true, melt: 0.12 }])); const dust = s.many(s.blob(0.1, 'soil', { bump: 0.4, seg: 1, seed: 5 }).geometry, 120, '#6b4e37', { tex: 'soil' }); C.add(dust.mesh); for (let i = 0; i < 120; i++) { const a = rand() * 6.3, r = 2.2 + 1.6 * rand(); dust.turn(i, Math.cos(a) * r * 1.15, 0.04, Math.sin(a) * r * 0.62, rand.range(0.3, 1.4), quat()).tint(i, s.tone('#6b4e37').multiplyScalar(rand.range(0.7, 1.3))); } dust.done();
  for (const [x, y, z, r, c, sd] of [[-2.35, 1.35, 0.55, 0.3, '#dccba6', 1], [0.55, 1.95, 0.1, 0.27, '#e6dcc4', 2], [2.2, 1.25, 0.5, 0.25, '#c9a987', 3], [-0.35, 0.55, 1.25, 0.24, '#dccba6', 4], [1.65, 0.4, 1.15, 0.2, '#e6dcc4', 5]]) C.add(s.blob(r, c, { bump: 0.3, seed: sd, seg: 3, at: [x, y, z], rough: 0.35 })); for (const [x, y, z, r] of [[-0.85, 0.62, 0.95, 0.4], [1.1, 0.93, 0.72, 0.3], [2.3, 0.35, 0.95, 0.27]]) C.add(s.ball(r, 'water', { at: [x, y, z], opacity: 0.45, cast: false }));
  // A root tip with root hairs, and the fungus that wraps round it.
  const rootWay = [[-3.7, 3.0, -0.5], [-3.0, 2.55, 0.0], [-2.2, 2.15, 0.45], [-1.45, 1.75, 0.95], [-0.95, 1.25, 1.35]]; C.add(s.loft(rootWay.map((at, i) => ({ at, r: [0.3, 0.27, 0.24, 0.2, 0.05][i] })), '#eadbb8', { rough: 0.55, steps: 10 })); const cu = new THREE.CatmullRomCurve3(rootWay.map((v) => new THREE.Vector3(...v))), rh = []; for (let i = 0; i < 46; i++) { const u = 0.05 + 0.72 * rand(), a = rand() * 6.3, o = cu.getPointAt(u), d = [Math.sin(a) * 0.45, Math.cos(a), Math.sin(a)], l = rand.range(0.35, 0.65); rh.push(thread(THREE, [0.2, 0.55, 1].map((k) => [o.x + d[0] * l * k, o.y + d[1] * l * k - 0.1 * k * k, o.z + d[2] * l * k]), 0.013, 6, 4)); } C.add(s.mesh(join(THREE, rh), '#f0e4c8'));
  const net = [], tips = []; for (let i = 0; i < 40; i++) { const o = cu.getPointAt(0.2 + 0.75 * rand()); let x = o.x, y = o.y, z = o.z + 0.12, a = rand.range(-1.1, 0.9); const L = [[x, y, z]]; for (let k = 0; k < 12; k++) { a += rand.gauss() * 0.28; x += 0.3 * Math.cos(a); z += 0.17 * Math.sin(a); y = Math.max(0.12, y + (0.75 + 0.9 * hill(x, z) - y) * 0.28 + rand.gauss() * 0.06); L.push([x, y, z + 0.2]); } net.push(thread(THREE, L, 0.017, 6, 5)); tips.push(L); } C.add(s.mesh(join(THREE, net), '#fbf8ee', { rough: 0.5 })); const spores = s.many('ball', 40, '#e7b34c', { r: 0.055 }); C.add(spores.mesh); tips.forEach((L, i) => { const v = L[4 + (i % 8)]; if (i % 2) spores.at(i, ...v, 1); else spores.hide(i); }); spores.done();
  const legs = (list, r) => s.mesh(join(THREE, list.map((L) => thread(THREE, L, r, 6, 6))), '#5d5674');
  const tail = s.group(s.sculpt([{ limb: [[-0.8, 0.02, 0], [0.45, 0.1, 0]], r: [0.2, 0.28] }, ...[-0.72, -0.46, -0.2, 0.08, 0.34].map((x, i) => ({ ball: [x, 0.05 + 0.02 * i, 0], r: [0.17, 0.235 + 0.018 * i, 0.235 + 0.018 * i] })), { ball: [0.78, 0.08, 0], r: [0.24, 0.215, 0.21] }, { ball: [0.98, 0.0, 0], r: [0.1, 0.1, 0.1] }], '#8a80a6', { cell: 0.045, melt: 0.05, rough: 0.45 }), legs([...[0.05, 0.28, 0.5].flatMap((x) => [-1, 1].map((k) => [[x, -0.08, 0.16 * k], [x + 0.05, -0.02, 0.4 * k], [x + 0.12, -0.36, 0.52 * k]])), ...[-1, 1].map((k) => [[0.92, 0.2, 0.08 * k], [1.2, 0.46, 0.2 * k], [1.52, 0.44, 0.32 * k], [1.74, 0.34, 0.36 * k]]), [[-0.72, -0.12, 0.05], [-0.45, -0.33, 0.06], [-0.12, -0.3, 0.08]], [[-0.72, -0.12, -0.05], [-0.45, -0.33, -0.06], [-0.12, -0.3, -0.08]]], 0.035), s.ball(0.035, 'black', { at: [0.86, 0.18, 0.13] }), s.ball(0.035, 'black', { at: [0.86, 0.18, -0.13] })); C.add(tail);
  const mite = s.group(s.blob(0.32, '#8a3a1e', { bump: 0.05, seg: 5, squash: [1.12, 0.85, 1], rough: 0.25 }), s.ball(0.11, '#a65433', { at: [0.36, -0.06, 0] }), s.mesh(join(THREE, [-0.12, 0.05, 0.2, 0.32].flatMap((x, i) => [-1, 1].map((k) => thread(THREE, [[x, -0.1, 0.2 * k], [x + (i - 1.5) * 0.09, 0.02, 0.45 * k], [x + (i - 1.5) * 0.2, -0.28, 0.6 * k]], 0.026, 6, 5)))), '#b5623f')); mite.position.set(2.05, 1.72, 0.1); mite.rotation.set(0.1, 0.5, -0.12); C.add(mite); const eel = wormy(C, 26, '#f0e6d8', 0.045); let eelAt = [0, 0, 0];
  s.anchor('springtail', on('crumb', () => [tail.position.x + 0.2, tail.position.y + 0.25, tail.position.z + 0.15])); s.anchor('threads', on('crumb', () => [-0.35, 1.32, 1.02])); s.anchor('thread', on('crumb', () => [cu.getPointAt(0.62).x + 0.05, cu.getPointAt(0.62).y + 0.18, cu.getPointAt(0.62).z + 0.1])); s.anchor('mite', on('crumb', () => [2.05, 1.95, 0.25])); s.anchor('nematode', on('crumb', () => eelAt));
  // --- on one grain of sand; one unit is 5 thousandths of a millimetre
  const G = scenes.grain, RG = 9, top = (x, z) => Math.sqrt(RG * RG - x * x - z * z) - RG + 0.75 + 0.16 * (hill(x * 0.9 + 5, z * 0.9 + 5) - 0.5); { const g = s.surface(120, 84, 8.4, 6, '#d8c6a2', { tex: 'sand', texSize: 2.4, rough: 0.6 }); G.add(g); g.set((x, z) => { const e = Math.max(0, Math.abs(x) / 4.2) ** 14 + Math.max(0, Math.abs(z) / 3) ** 14; return top(x, z) - Math.min(1, e) * 0.35; }); G.add(s.box(8.36, 0.4, 5.96, '#cdb990', { at: [0, -0.18, 0], r: 0.03 })); }
  const flakes = s.many(new THREE.CylinderGeometry(0.2, 0.2, 0.022, 6), 170, '#b07b55', { rough: 0.5 }); G.add(flakes.mesh); for (let i = 0; i < 170; i++) { const k = Math.floor(i / 17), cx = [-3.2, -2.2, 1.0, 3.1, 2.4, -0.7, 0.4, -3.5, 3.4, 1.7][k], cz = [1.5, -1.9, 2.0, -1.2, 1.4, -1.6, -2.3, -0.4, 0.7, -2.0][k], j = i % 17, x = cx + rand.gauss() * 0.17, z = cz + rand.gauss() * 0.15; flakes.turn(i, x, top(x, z) + 0.02 + j * 0.026, z, rand.range(0.7, 1.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(rand.gauss() * 0.16, rand() * 6, rand.gauss() * 0.16))).tint(i, s.tone(['#b07b55', '#c08d64', '#9d6b48'][i % 3])); } flakes.done();
  const rods = s.many(new THREE.CapsuleGeometry(0.075, 0.2, 6, 14), 130, 'teal', { rough: 0.4 }), dots = s.many('ball', 70, 'violet', { r: 0.085, rough: 0.4 }); G.add(rods.mesh, dots.mesh); const RO = Array.from({ length: 130 }, (_, i) => { const k = [[-1.2, 0.5], [0.9, 0.6], [2.5, 0.2], [-0.3, 2.0], [-3.0, 0.2], [1.9, 2.1]][i % 6], x = k[0] + rand.gauss() * 0.32, z = k[1] + rand.gauss() * 0.26; return { x, z, a: rand() * 6.3, y: rand() < 0.2 ? 0.17 : 0.06, w: rand() * 6 }; }), upright = new THREE.Quaternion(), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), Yv = new THREE.Vector3(0, 1, 0); RO.forEach((q, i) => rods.tint(i, s.tone(['teal', 'green', '#4a9ab0'][i % 3 ? (i % 6 < 3 ? 0 : 1) : 2]))); for (let i = 0; i < 70; i++) { const k = i % 2 ? [0.1, 1.15] : [3.0, 2.0], x = k[0] + rand.gauss() * 0.22, z = k[1] + rand.gauss() * 0.16; dots.at(i, x, top(x, z) + 0.07 + (i % 5 === 0 ? 0.12 : 0), z, 1); } dots.done();
  const pipe = s.loft([{ at: [-4.15, 1.05, -1.0], r: 0.34 }, { at: [-2.4, 1.18, -0.95], r: 0.36 }, { at: [-0.4, 1.28, -0.75], r: 0.35 }, { at: [1.6, 1.15, -0.35], r: 0.33 }, { at: [3.2, 1.0, 0.0], r: 0.3 }, { at: [3.95, 0.92, 0.15], r: 0.05 }], '#efe3c6', { rough: 0.4, seg: 36, steps: 10 }); G.add(pipe); for (const [x, y, z, r] of [[-2.4, 1.18, -0.95, 0.37], [-0.4, 1.28, -0.75, 0.36], [1.6, 1.15, -0.35, 0.34]]) G.add(s.ring(r, 0.025, '#d3c094', { at: [x, y, z], rot: [0, Math.PI / 2 - 0.12, 0] })); const swimmers = [bacterium(s, { l: 0.85, name: 'orange' }), bacterium(s, { l: 0.75, name: 'teal' })]; G.add(...swimmers);
  const am = s.group(s.sculpt([{ ball: [0, 0.2, 0], r: [0.75, 0.33, 0.6] }, { limb: [[0.3, 0.15, 0.1], [1.15, 0.1, 0.45]], r: [0.3, 0.14] }, { limb: [[0.2, 0.15, -0.2], [0.95, 0.1, -0.5]], r: [0.26, 0.12] }, { limb: [[-0.3, 0.15, 0.2], [-0.9, 0.08, 0.5]], r: [0.26, 0.1] }, { limb: [[-0.4, 0.15, -0.1], [-1.0, 0.08, -0.35]], r: [0.24, 0.1] }], '#8fb8d2', { cell: 0.055, melt: 0.2, opacity: 0.62, rough: 0.2, cast: false }), s.ball(0.17, 'violet', { at: [-0.12, 0.24, 0.05] }), ...[[0.3, 0.2, 0.2], [0.05, 0.22, -0.28], [-0.4, 0.2, 0.18]].map((v, i) => s.capsule(0.055, 0.14, i ? 'teal' : 'green', { at: v, rot: [1.2, i, 0.4] }))); G.add(am);
  s.anchor('microbe', on('grain', () => [0.95, top(0.95, 0.65) + 0.15, 0.7])); s.anchor('amoeba', on('grain', () => [am.position.x, am.position.y + 0.45, am.position.z + 0.2])); s.anchor('sand', on('grain', () => [-0.9, top(-0.9, 2.5) + 0.02, 2.5])); let clock = 1;
  return {
    root, look() { for (const [k, g] of Object.entries(scenes)) g.visible = p.look === k; },
    update(dt, t) {
      if (p.look === 'hand') { const pts = Array.from({ length: 25 }, (_, i) => { const u = i / 24 - 0.5 + 0.06 * Math.sin(t * 0.8), x = -0.12 + u * 1.25, z = 0.6 + 0.2 * Math.sin(u * 7 + t * 0.7), r2 = ((x + 0.03) / 0.88) ** 2 + ((z - 0.42) / 0.92) ** 2; return [x, 1.03 + 0.47 * Math.sqrt(Math.max(0.03, 1 - r2)) + 0.03 * Math.sin(i * 0.9 - t * 2), z]; }); crawler.set(pts); wormAt = pts[15]; }
      if (p.look === 'crumb') { const hop = (t * 0.13) % 1, j = hop > 0.93 ? Math.sin(((hop - 0.93) / 0.07) * Math.PI) : 0; tail.position.set(0.05 + 0.12 * Math.sin(t * 0.4), 2.42 + j * 0.55, 0.25); tail.rotation.set(0, 0.35 + 0.1 * Math.sin(t * 0.5), 0.05 + 0.3 * j); mite.position.x = 2.05 + 0.1 * Math.sin(t * 0.6); const pts = Array.from({ length: 27 }, (_, i) => { const u = i / 26; return [0.2 + u * 1.7, 0.78 + 0.05 * Math.sin(u * 9 - t * 3), 1.36 - 0.25 * u + 0.17 * Math.sin(u * 8.5 - t * 3.2)]; }); eel.set(pts); eelAt = pts[12]; }
      if (p.look === 'grain') { RO.forEach((q, i) => { const a = q.a + 0.25 * Math.sin(t * 1.3 + q.w), x = q.x + 0.03 * Math.sin(t * 2 + q.w), z = q.z + 0.03 * Math.cos(t * 1.7 + q.w); rods.turn(i, x, top(x, z) + q.y + 0.02, z, 1, upright.setFromAxisAngle(Yv, a).multiply(flat)); }); rods.done(); swimmers.forEach((b, i) => { const a = t * (i ? -0.35 : 0.3) + i * 2.4, r = i ? 1.9 : 1.4; b.position.set((i ? 1.6 : -0.6) + Math.cos(a) * r, 1.55 + 0.2 * Math.sin(t + i), 0.9 + Math.sin(a) * r * 0.6); b.rotation.y = -a - (i ? -Math.PI / 2 : Math.PI / 2) + Math.PI * 0; b.swim?.(t * 6); }); const x = -2.0 + 0.25 * Math.sin(t * 0.15), z = 1.45; am.position.set(x, top(x, z), z); am.scale.set(1 + 0.08 * Math.sin(t * 0.9), 1 + 0.06 * Math.sin(t * 1.3 + 1), 1 + 0.08 * Math.cos(t * 0.8)); }
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', p.look === 'hand' ? 'A handful: about 200 grams' : p.look === 'crumb' ? 'The whole view: 5 mm wide' : 'The whole view: 0.04 mm wide'); s.read('b', p.look === 'grain' ? 'About 100 billion bacteria' : p.look === 'crumb' ? 'About 100 mites and springtails' : 'Thousands of different kinds of bacteria'); s.read('c', 'About 4 km in a handful');
    },
    chart(ctx, w, h, c) { const x0 = 160, k = (w - x0 - 110) / 12, lit = { hand: [0], crumb: [1, 2], grain: [4] }[p.look]; LIVES.forEach(([name, n], i) => { const y = 12 + i * 22, v = Math.max(0.12, Math.log10(n)); label(ctx, name, x0 - 10, y + 12, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = i === 3 ? c.muted : lit.includes(i) ? c.accent : c.cold; ctx.globalAlpha = i === 3 ? 0.6 : 1; ctx.fillRect(x0, y, v * k, 15); ctx.globalAlpha = 1; label(ctx, n < 1e4 ? fmt(n) : n < 1e10 ? '8 billion' : '100 billion', x0 + v * k + 8, y + 12, { color: c.muted, size: 11 }); }); label(ctx, 'each step to the right: ten times as many', x0, h - 3, { color: c.muted, size: 10 }); },
  };
}

// ---------- sand, loam and clay ----------

// Pores, water left after draining (field capacity) and water that roots cannot pull out (wilting point), as parts of the volume;
// how fast water passes when wet (cm per hour) and suction at the wet front (cm). Middle values after Rawls et al. 1982.
const EARTHS = [{ name: 'sand', pores: 0.44, keep: 0.09, tight: 0.03, k: 21, pull: 5, colour: '#d9c08c' }, { name: 'loam', pores: 0.46, keep: 0.27, tight: 0.12, k: 1.3, pull: 9, colour: '#8d6a4a' }, { name: 'clay', pores: 0.48, keep: 0.4, tight: 0.27, k: 0.06, pull: 32, colour: '#a5674a' }], LONG = 30, POUR = 9;
/** What happens in 48 hours: water standing on top, water in the pot, water that ran through (cm), and the wet front. */
const course = (e) => { const out = []; let pond = POUR, held = e.tight * LONG, ran = 0, front = 0; const room = e.pores - e.tight, dt = 0.05; for (let i = 0; i <= 960; i++) { if (i % 5 === 0) out.push([pond, held, ran, front]); const taken = POUR - pond, f = Math.min(pond / dt, held >= e.pores * LONG ? e.k * 0.2 : e.k * (1 + (e.pull * room) / Math.max(0.3, taken))); pond -= f * dt; held += f * dt; front = Math.min(LONG, Math.max(front + ((e.k * 0.7) / room) * dt * (taken > 0.5 ? 1 : 0), taken / room)); if (front >= LONG && held > e.keep * LONG) { const q = Math.min((held - e.keep * LONG) / dt, e.k * Math.min(1, ((held - e.keep * LONG) / ((e.pores - e.keep) * LONG)) * 1.6) ** 2 + 0.02); held -= q * dt; ran += q * dt; } } return out; };

function water3(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), PX = [-2.75, 0, 2.75], R = 0.62, Y0 = 1.25, U = 1.75 / LONG, run = runner(s, 'hours', 48, 5); root.add(table(s, { w: 8.4, d: 3, y: 0, h: 0.14, legs: 0 })); const T = s.group(); T.position.y = 0.0; root.add(T);
  T.add(s.box(7.6, 0.09, 1.3, 'darkwood', { at: [0, Y0 - 0.16, -0.05] })); for (const x of [-3.72, 3.72, -1.38, 1.38]) T.add(s.box(0.12, Y0 - 0.2, 1.1, 'darkwood', { at: [x, (Y0 - 0.2) / 2, -0.05] }));
  const unit = EARTHS.map((e, i) => {
    const x = PX[i], g = s.group(); g.position.x = x - 0.42; T.add(g); g.add(s.cyl(R, 2.65, 'glass', { at: [0, Y0 + 1.325 - 0.08, 0], open: true, opacity: 0.2, side: 'double', cast: false }), s.ring(R, 0.018, 'glass', { at: [0, Y0 + 2.57, 0], rot: [Math.PI / 2, 0, 0], opacity: 0.7 }), s.cyl(R + 0.03, 0.09, 'steel', { at: [0, Y0 - 0.08, 0] }), s.cyl(0.07, 0.3, 'steel', { at: [0, Y0 - 0.28, 0], top: 0.09 }));
    const damp = s.cyl(R - 0.03, 1, s.tone(e.colour).multiplyScalar(0.55), { tex: i ? 'soil' : 'sand', texSize: 0.9, r: 0 }), dry = s.cyl(R - 0.031, 1, e.colour, { tex: i ? 'soil' : 'sand', texSize: 0.9, r: 0 }), pond = s.cyl(R - 0.03, 1, 'water', { opacity: 0.6, r: 0, cast: false }), glass = vessel(s, { r: 0.46, h: 0.78, level: 0.05 }), pool = s.cyl(0.42, 1, 'water', { opacity: 0.65, r: 0, cast: false }); g.add(damp, dry, pond, glass, pool); glass.level?.(0); const drops = s.many('ball', 5, 'water', { r: 0.035, cast: false }); g.add(drops.mesh);
    // Magnified: the grains and the water between them.
    const lens = s.group(); lens.position.set(1.32, Y0 + 0.95, 0.25); g.add(lens); const back = s.cyl(0.62, 0.05, 'water', { at: [0, 0, -0.16], rot: [Math.PI / 2, 0, 0], opacity: 0.9 }), paper = s.cyl(0.66, 0.04, 'white', { at: [0, 0, -0.2], rot: [Math.PI / 2, 0, 0] }); lens.add(paper, back, s.ring(0.665, 0.04, 'steel'), s.cyl(0.035, 0.55, 'steel', { at: [0, -0.95, -0.02] }), s.cyl(0.2, 0.04, 'steel', { at: [0, -1.07, -0.02] })); lens.children[4].position.y = -0.93;
    const put = (geo, n, r, size, plates) => { const m = s.many(geo, n, e.colour, { rough: 0.6 }); lens.add(m.mesh); const P = []; for (let k = 0, tries = 0; k < n && tries < 4000; tries++) { const a = rand() * 6.3, d = Math.sqrt(rand()) * (0.6 - r * 0.8), v = [Math.cos(a) * d, Math.sin(a) * d]; if (P.some((o) => Math.hypot(o[0] - v[0], o[1] - v[1]) < r * size)) continue; P.push(v); m.turn(k, v[0], v[1], -0.06 + rand() * 0.06, rand.range(0.8, 1.15), new THREE.Quaternion().setFromEuler(plates ? new THREE.Euler(0, 0, Math.floor(d * 9 + a) * 0.9 + rand.gauss() * 0.12) : new THREE.Euler(rand() * 6, rand() * 6, rand() * 6))).tint(k, s.tone(e.colour).multiplyScalar(rand.range(0.8, 1.25))); k++; } m.done(); return m; };
    const stone = s.blob(0.13, 'stone', { bump: 0.3, seg: 2, seed: 4 }).geometry, dustG = s.blob(0.05, 'stone', { bump: 0.3, seg: 1, seed: 5 }).geometry; if (i === 0) put(stone, 15, 0.13, 1.75); else if (i === 1) { put(stone, 4, 0.13, 3.2); put(dustG, 95, 0.045, 1.6); } else put(new THREE.BoxGeometry(0.19, 0.022, 0.12), 170, 0.05, 0.75, true);
    s.label(e.name, () => root.visible && [x - 0.42, Y0 + 2.75, 0], { side: 'top', plain: true }); return { e, x: x - 0.42, damp, dry, pond, pool, drops, back, data: course(e) };
  }); let clock = 1; const at = (u) => { const q = clamp(p.hours * 4, 0, 192), i = Math.min(191, Math.floor(q)), f = q - i; return u.data[i].map((v, k) => v + (u.data[i + 1][k] - v) * f); }, state = unit.map(at), useful = (i) => { const e = EARTHS[i], [, held, , front] = state[i]; return clamp(held - e.tight * LONG, 0, (e.keep - e.tight) * front); }; // water the pores can hold against gravity, less what roots cannot get
  s.anchor('drain', () => root.visible && [unit[0].x + 0.35, 0.2 + state[0][2] * U * 0.9, 0.3]); s.anchor('pond', () => root.visible && [unit[2].x + 0.2, Y0 + 1.75 + Math.max(0.05, state[2][0] * U * 0.8), 0.45]); s.anchor('clay', () => root.visible && [unit[2].x + 1.32 + 0.2, Y0 + 1.15, 0.3]); s.anchor('table', () => root.visible && [unit[1].x + 0.25, Y0 + 1.0, 0.56]);
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); unit.forEach((u, i) => {
        const v = (state[i] = at(u)), [pond, held, ran, front] = v, H = LONG * U, f = Math.max(0.001, front * U), before = u.data[Math.max(0, Math.floor(p.hours * 4) - 1)][2]; u.damp.scale.y = f; u.damp.position.y = Y0 - 0.03 + H - f / 2; u.dry.scale.y = Math.max(0.001, H - f); u.dry.visible = H - f > 0.004; u.dry.position.y = Y0 - 0.03 + (H - f) / 2; u.pond.visible = pond > 0.05; u.pond.scale.y = Math.max(0.001, pond * U); u.pond.position.y = Y0 - 0.03 + H + (pond * U) / 2; const r = Math.max(0.001, ran * U * 0.95); u.pool.visible = ran > 0.03; u.pool.scale.y = r; u.pool.position.y = 0.05 + r / 2;
        const drip = front > 29.9 && ran > before + 0.01 && p.hours < 47.9; for (let k = 0; k < 5; k++) { const q = (t * 1.1 + k / 5) % 1; if (drip) u.drops.at(k, 0, Y0 - 0.45 - q * q * (Y0 - 0.55 - r), 0, 1); else u.drops.hide(k); } u.drops.done(); const full = p.hours < 0.05 ? u.e.tight / u.e.pores : clamp(held / LONG / u.e.pores, 0, 1); u.back.scale.set(0.25 + 0.75 * full ** 0.5, 1, 0.25 + 0.75 * full ** 0.5);
      });
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `Sand ${fmt(state[0][2], 1)} cm, loam ${fmt(state[1][2], 1)} cm, clay ${fmt(state[2][2], 1)} cm`); s.read('b', state[2][0] > 0.1 ? `${fmt(state[2][0], 1)} cm still stand on the clay` : 'No water'); s.read('c', `Sand ${fmt(useful(0), 1)} cm, loam ${fmt(useful(1), 1)} cm, clay ${fmt(useful(2), 1)} cm`);
    },
    chart(ctx, w, h, c) {
      const k = (w - 190) / 20; EARTHS.forEach((e, i) => { const y = 16 + i * 30, [pond, held, ran] = state[i], tight = Math.min(held, e.tight * LONG), use = useful(i), sinking = held - tight - use; label(ctx, e.name, 62, y + 14, { color: c.ink, size: 12, align: 'right' }); let x = 72; for (const [v, col, a] of [[tight, c.muted, 0.7], [use, c.good, 1], [pond + sinking, c.cold, 0.55], [ran, c.cold, 1]]) { ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(x, y, v * k, 19); x += v * k; } ctx.globalAlpha = 1; });
      let x = w < 480 ? 14 : 72; for (const [n, col, a] of [[w < 480 ? 'too tight' : 'held too tightly', c.muted, 0.7], [w < 480 ? 'plants' : 'for plants', c.good, 1], [w < 480 ? 'sinking' : 'still sinking in', c.cold, 0.55], ['ran through', c.cold, 1]]) { ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(x, h - 17, 10, 10); ctx.globalAlpha = 1; label(ctx, n, x + 14, h - 8, { color: c.muted, size: 11 }); x += 24 + n.length * 6.4; }
    },
  };
}

// ---------- a hillside in the rain ----------

// One scene unit is 5 m. Strength of the soil: friction angle 33°, cohesion 2 kPa, tree roots add up to 5 kPa in shallow soil.
const PHI = Math.tan((33 * Math.PI) / 180), rootsOf = (p) => (p.roots ? 5 * smooth(3.6, 1.2, p.deep) : 0);
/** Factor of safety of a long slope: strength ÷ pull. m: part of the soil that is full of water. */
const safety = (p, m) => { const b = (p.tilt * Math.PI) / 180, load = (17 + 3 * m) * p.deep, press = load * Math.cos(b) ** 2, lift = 9.81 * m * p.deep * Math.cos(b) ** 2, pull = load * Math.sin(b) * Math.cos(b), grip = 2 + rootsOf(p) + (press - lift) * PHI; return { fs: grip / pull, pull, grip, press, lift }; };

function slope(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(15), hill = noise(s.rng(4)), W = 10, D = 3.4, F = D / 2, NX = 150, XF = 1.35, LEN = 5.3, FLAT = 0.95;
  const block = land(s, { nx: NX, nz: 44, w: W, d: D, floor: 0, layers: [[0, '#8f867b']], size: 1.6 }), { H, C } = block, soilTop = cover(s, block, W, D, { tex: 'grass', sides: ['#7a5a3c', '#9a7148'], rough: 0.95 }), wetIn = cover(s, block, W, D, { sides: ['#3f8fb5', '#2f6f9a'] }); root.add(block.mesh, soilTop, wetIn); wetIn.position.z = 0.006; wetIn.children[0].visible = false;
  const ang = () => (p.tilt * Math.PI) / 180, rockAt = (x) => { const b = ang(), a = XF - LEN * Math.cos(b), y = FLAT - 0.2, f = (q) => y + Math.tan(b) * Math.max(0, XF - Math.max(a, q)); return (f(x - 0.18) + f(x) * 2 + f(x + 0.18)) / 4; }, steepAt = (x) => { const b = ang(); return smooth(XF + 0.25, XF - 0.25, x) * smooth(XF - LEN * Math.cos(b) - 0.2, XF - LEN * Math.cos(b) + 0.2, x); }, thick = () => p.deep / 5;
  const across = (z) => smooth(-1.25, -0.75, z), T = new Float32Array(NX + 1), Q = new Float32Array(NX + 1), X = (i) => -W / 2 + (i * W) / NX, whole = (x) => 0.2 + (thick() / Math.cos(ang()) - 0.2) * steepAt(x), start = (x) => { const b = ang(), u = (XF - x) / (LEN * Math.cos(b)); return whole(x) * smooth(0.06, 0.16, u) * smooth(0.97, 0.9, u); }; let V = 0, went = 0, gone = false, state = '', clock = 1, before = '';
  const heal = () => { for (let i = 0; i <= NX; i++) T[i] = start(X(i)); V = went = 0; gone = false; state = ''; for (const o of TR) { o.x = null; o.lean = 0; } hit = 0; };
  let hit = 0; const TR = Array.from({ length: 17 }, (_, i) => ({ u: 0.13 + ((i * 0.618) % 1) * 0.78, z: -1.3 + ((i * 0.41) % 1) * 2.75, h: rand.range(0.7, 1.05), k: rand.gauss(), x: null, lean: 0, g: tree(Object.create(s, { low: { value: true } }), { h: 1, seed: i, kind: i % 3 ? 'pine' : 'round' }), stump: s.cyl(0.035, 0.09, 'bark', { at: [0, 0.04, 0] }) })); TR.forEach((o) => { root.add(o.g, o.stump); });
  const hut = house(s, { w: 0.85, h: 0.5, d: 0.62 }), ride = car(s, { l: 0.62, name: 'red' }), road = s.box(0.7, 0.03, D - 0.02, '#5d5c5a', { r: 0 }), dash = Array.from({ length: 6 }, (_, i) => s.box(0.03, 0.005, 0.26, 'white', { at: [3.95, FLAT + 0.032, -1.4 + i * 0.56], r: 0, cast: false })); road.position.set(3.95, FLAT + 0.012, 0); hut.rotation.y = 0.35; ride.rotation.y = Math.PI / 2; root.add(hut, ride, road, ...dash);
  const drops = s.many(new THREE.BoxGeometry(0.008, 0.16, 0.008), 260, 'water', { cast: false, plain: true, opacity: 0.6 }), DR = Array.from({ length: 260 }, () => [rand.range(-W / 2, W / 2), rand(), rand.range(-F, F)]); root.add(drops.mesh); const sky = [cloud(s, { size: 2.6, name: '#c3c7cc', seed: 2 }), cloud(s, { size: 2.2, name: '#b4b9bf', seed: 5 })]; sky[0].position.set(-2.4, 5.9, -0.5); sky[1].position.set(0.6, 5.6, -0.2); root.add(...sky);
  // One slice of the slope with the forces on it.
  const frame = s.rope(5, 'ink', { r: 0.014, cast: false }), pull = s.arrow('hot', { r: 0.045 }), grip = s.arrow('good', { r: 0.045 }), lift = s.arrow('cold', { r: 0.045 }); root.add(frame.bodies.mesh, frame.joints.mesh, pull, grip, lift);
  // A few grains from the slip surface, magnified: their contacts carry the friction.
  const bx = s.group(); bx.position.set(3.25, 0, 3.35); root.add(bx); bx.add(s.box(1.75, 0.08, 1.05, 'darkwood', { at: [0, 0.04, 0] }), s.box(1.5, 1.32, 0.8, 'glass', { at: [0, 0.74, 0], opacity: 0.14, r: 0.02 })); const GG = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j % 2); i++) for (const z of [-0.19, 0.19]) GG.push([(i - (3 - (j % 2)) / 2) * 0.35, 0.26 + j * 0.3, z]); const grains = s.many(s.blob(0.185, 'stone', { bump: 0.1, seg: 3, seed: 3 }).geometry, GG.length, 'sand', { rough: 0.6 }); bx.add(grains.mesh); GG.forEach((_, i) => grains.tint(i, s.tone(['#d8c199', '#c4a97e', '#b89a78', '#e0d0b0'][i % 4]))); const PAIR = []; GG.forEach((a, i) => GG.forEach((b, j) => { if (j > i && a[2] === b[2] && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.37) PAIR.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] + 0.1]); })); const touch = s.many('ball', PAIR.length, 'orange', { r: 0.055, cast: false }); bx.add(touch.mesh); const bath = s.box(1.46, 1, 0.76, 'water', { opacity: 0.4, r: 0, cast: false }); bx.add(bath); const spin = GG.map(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6))); const lead = s.rope(1, 'ink', { r: 0.006, cast: false }); root.add(lead.bodies.mesh, lead.joints.mesh); s.label('grains, magnified', () => root.visible && [3.25, 1.45, 3.35], { side: 'top', plain: true });
  const run = runner(s, 'wet', 100, 9), on = (f) => () => root.visible && f(), topY = (x, z = 0) => soilTop.position.y + rockAt(x) + (whole(x) - start(x) * across(z)) + T[clamp(Math.round(((x + W / 2) / W) * NX), 0, NX)] * across(z), SX = () => XF - LEN * Math.cos(ang()) * 0.52; heal();
  const lead0 = () => [SX() + 0.35, rockAt(SX() + 0.35) + 0.03, F + 0.03];
  s.anchor('slice', on(() => [SX() - 0.05, rockAt(SX()) + whole(SX()) * 0.72, F + 0.05])); s.anchor('push', on(() => lift.visible && p.wet > 14 && lift.tip)); s.anchor('grains', on(() => [3.25 + 0.55, 0.85, 3.8])); s.anchor('home', on(() => [hut.position.x, hut.position.y + 0.6, hut.position.z + 0.2])); s.anchor('scar', on(() => { const x = XF - LEN * Math.cos(ang()) * 0.74; return [x, topY(x, 0.4) + 0.02, 0.4]; })); s.anchor('wood', on(() => { const o = TR[4]; return [o.g.position.x, o.g.position.y + (p.roots ? 0.55 : 0.08), o.g.position.z]; }));
  s.label('pull', on(() => pull.visible && !gone && pull.tip), { side: 'bottom', tone: 'hot' }); s.label('grip', on(() => grip.visible && !gone && grip.tip), { side: 'left', tone: 'good' }); s.label('water', on(() => lift.visible && !gone && p.wet > 14 && lift.tip), { side: 'top', tone: 'cold' });
  let rocky = '', pause = 0;
  const draw = (shape) => {
    if (rocky !== shape) { rocky = shape; for (let j = 0; j < block.NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * block.NX + i; H[k] = rockAt(X(i)) + 0.05 * (hill(X(i) * 2, block.Z(j) * 2) - 0.5); C[k * 3] = 0.3; C[k * 3 + 1] = 0.26; C[k * 3 + 2] = 0.21; } block.draw(); }
    const c = new THREE.Color(), grass = s.tone('grass'), leafy = s.tone('leaf'), earth = s.tone('#7a5a3c'), raw = s.tone('#a27a50'), at = (x) => { const u = clamp(((x + W / 2) / W) * NX, 0, NX - 0.001), i = Math.floor(u); return T[i] + (T[i + 1] - T[i]) * (u - i); };
    soilTop.fit((x, z) => { const a = across(z), moved = clamp(went, 0, 1); return rockAt(x) + whole(x) - start(x) * a * 0.985 + at(x) * a * (1 + 0.5 * moved * (hill(x * 3 - went, z * 3) - 0.5)) + 0.03 * (hill(x * 2.5, z * 2.5) - 0.5); }, (x, z) => { const a = across(z), lost = a * clamp(1 - at(x) / Math.max(0.02, start(x)), 0, 1) * (start(x) > 0.05 ? 1 : 0), heap = a * smooth(0.05, 0.2, at(x) - start(x)), g = hill(x * 1.8 + 3, z * 1.8); return c.copy(grass).lerp(leafy, 0.7 * g).lerp(earth, clamp(went * 0.8, 0, 0.85) * a * (at(x) > 0.02 ? 1 : 0) * smooth(0.25, 0.6, hill(x * 3 - went, z * 4) + 0.2 * heap)).lerp(raw, lost); }); const m = p.wet / 100; wetIn.visible = m > 0.01; if (wetIn.visible) wetIn.fit((x, z) => rockAt(x) + Math.min(whole(x), whole(x) - start(x) * across(z) + at(x) * across(z)) * m * 0.97);
  };
  return {
    root, heal, play() { s.set('wet', 0); heal(); run.play(); }, stop: () => run.stop(),
    update(dt, t) {
      const wetNow = p.wet; run.tick(dt); const S = safety(p, p.wet / 100), shape = `${p.tilt}|${p.deep}`; if (shape !== before) { before = shape; heal(); }
      if (gone && S.fs >= 1) heal(); if (!gone && S.fs < 1) { gone = true; s.announce('The hillside slides.'); }
      if (gone) {
        // Once it moves the grip drops by a quarter; on the flat ground friction stops it again.
        const b = ang(), tail = T.reduce((a, v, i) => a + v * steepAt(X(i)), 0) / Math.max(0.01, T.reduce((a, v) => a + v, 0)); V = Math.max(0, V + (9.81 / 5) * (Math.sin(b) * (1 - 0.75 * Math.min(1, S.fs)) * tail - 0.42 * (1 - tail) * (V > 0 ? 1 : 0)) * dt); if (went > 0.3 && tail < 0.03) V *= Math.exp(-dt * 4); went += V * dt;
        const v = (x) => V * (0.35 + 0.65 * steepAt(x)) * smooth(4.9, 2.6, x), h = W / NX, n = Math.max(1, Math.ceil((V * dt) / h / 0.45)); for (let q = 0; q < n; q++) { for (let i = 0; i <= NX; i++) Q[i] = T[i] * v(X(i)) * (dt / n / h); for (let i = NX; i > 0; i--) T[i] += Q[i - 1] - Q[i]; T[0] -= Q[0]; if (V > 0.05) for (let i = 1; i < NX; i++) if (T[i] > 0.02) T[i] += 0.12 * (T[i - 1] - 2 * T[i] + T[i + 1]) * (steepAt(X(i)) < 0.5 ? 1 : 0.15); }
        for (const o of TR) if (o.x !== null && across(o.z) > 0.5) { o.x += v(o.x) * dt; o.lean += V * dt * 0.35 * o.k; } if (T[Math.round(((2.45 + W / 2) / W) * NX)] > 0.12) hit = Math.min(1, hit + V * dt * 1.4);
      }
      const key = `${shape}|${p.wet}|${went.toFixed(3)}`; pause += dt; if (key !== state && (pause > 0.06 || !state || rocky !== shape)) { state = key; pause = 0; draw(shape); }
      for (const o of TR) { o.x ??= XF - LEN * Math.cos(ang()) * o.u; const on1 = across(o.z) > 0.5 && gone, y = topY(o.x, o.z); o.g.visible = p.roots; o.stump.visible = !p.roots; for (const g of [o.g, o.stump]) { g.position.set(o.x, y - 0.03, o.z); g.rotation.z = on1 ? clamp(o.lean, -1.3, 1.3) : 0; g.rotation.x = on1 ? clamp(o.lean * 0.4, -0.5, 0.5) : 0; } o.g.scale.setScalar(o.h); }
      hut.position.set(2.45 + hit * 0.55, FLAT + 0.0 + hit * 0.05, 0.35); hut.rotation.set(0, 0.35 + hit * 0.25, -0.2 * hit); ride.position.set(3.95 + 0.18, FLAT + 0.03, 1.0);
      const wetter = p.wet > wetNow + 1e-4 || p.wet > 35; DR.forEach((q, i) => { q[1] = (q[1] + dt * 1.6) % 1; const y0 = topY(q[0], q[2]); if (wetter) drops.at(i, q[0], y0 + (5.6 - y0) * (1 - q[1]), q[2], 1); else drops.hide(i); }); drops.done(); sky.forEach((o) => { o.visible = wetter; });
      // Arrows: lengths in proportion to the stresses on the slip surface.
      const b = ang(), x = SX(), y = rockAt(x), dx = Math.cos(b), dy = -Math.sin(b), k = 1.45 / Math.max(12, safety(p, 0).pull * 1.25), w2 = 0.42, th = whole(x), z = F + 0.03, show = !gone || went < 0.02; frame.show(show); if (show) frame.set([[x - w2, rockAt(x - w2) + 0.02, z], [x + w2, rockAt(x + w2) + 0.02, z], [x + w2, rockAt(x + w2) + th, z], [x - w2, rockAt(x - w2) + th, z], [x - w2, rockAt(x - w2) + 0.02, z]]); const px = x + 0.1, py = y + th * 0.62, z2 = F + 0.12; pull.set([px, py, z2], [px + dx * S.pull * k, py + dy * S.pull * k, z2]); const gx = x - 0.05, gy = y + 0.05; grip.set([gx, gy, z2], [gx - dx * S.grip * k, gy - dy * S.grip * k, z2]); lift.set([x + 0.22, rockAt(x + 0.22) + 0.02, z2 + 0.03], [x + 0.22 + Math.sin(b) * S.lift * k, rockAt(x + 0.22) + 0.02 + Math.cos(b) * S.lift * k, z2 + 0.03]); for (const a of [pull, grip, lift]) a.visible &&= show;
      const free = clamp(1 - S.lift / S.press, 0, 1), level = (1.3 * p.wet) / 100, apart = 0.06 * (1 - free); bath.visible = level > 0.02; bath.scale.y = Math.max(0.001, level); bath.position.y = 0.09 + level / 2; GG.forEach((g, i) => grains.turn(i, g[0] * (1 + apart), 0.26 + (g[1] - 0.26) * (1 + apart) + 0.006 * (1 - free) * Math.sin(t * 5 + i), g[2], 1, spin[i])); grains.done(); PAIR.forEach((c, i) => touch.at(i, c[0], c[1], c[2], 0.25 + 1.1 * free ** 1.5)); touch.done(); lead.set([lead0(), [3.25 - 0.7, 1.2, 3.2]]);
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', `${fmt(S.fs, 2)} (grip ÷ pull)`); s.read('b', gone ? 'Below 1: it has slid' : S.fs < 1.15 ? 'Just holding' : 'Stable'); s.read('c', `${fmt((100 * S.lift) / S.press, 0)} % of the weight`);
    },
    chart(ctx, w, h, c) {
      const line = (q) => Array.from({ length: 51 }, (_, i) => [i * 2, clamp(safety({ ...p, ...q }, i / 50).fs, 0.4, 2)]), { mx, my } = plot(ctx, { x: 44, y: 14, w: w - 170, h: h - 40, xmax: 100, ymin: 0.4, ymax: 2, c, series: [{ data: [[0, 1], [100, 1]], color: c.bad, dash: [5, 4], width: 1.5 }, { data: line({ roots: !p.roots }), color: c.muted, dash: [3, 4], width: 1.6 }, { data: line({}), color: c.accent, width: 2.6 }] });
      label(ctx, 'grip ÷ pull', 50, 12, { color: c.muted, size: 11 }); for (const k of [1, 2]) label(ctx, `${k}`, 38, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'soil filled with water (%) →', mx(100), h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'below this line it slides', mx(100) + 6, my(1) - 4, { color: c.bad, size: 11 }); label(ctx, p.roots ? 'without trees' : 'with trees', mx(100) + 6, my(line({ roots: !p.roots }).at(-1)[1]) + (p.roots ? 14 : -2), { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.wet), my(clamp(safety(p, p.wet / 100).fs, 0.4, 2)), 5, 0, 7); ctx.fill();
    },
  };
}
