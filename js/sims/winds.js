// Wind. Three scenes: a coast whose air is set in motion by warm land and cool sea (the flow is computed on a grid), the
// globe with its great wind cells for a turning and a still Earth, and the journey of one kilogram of air from the
// rainforest to the desert, with the water it holds and the water it could hold.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, tree, house, sailboat, person, cloud, latLon } from '../sim/props.js';
import { dress } from '../sim/surfaces.js';

const D0 = { hour: 14, clouds: false, west: 'sea', spin: 1, month: 4, belts: true, trip: 12, damp: 80 };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, DEG = Math.PI / 180;

export default {
  id: 'winds',
  label: 'A coast on a sunny day: warm air rises over the land, cool air flows in from the sea, and a kite flies in the wind',
  shadow: 7,
  views: {
    home: { from: [1.2, 4.0, 11.6], at: [0.1, 1.85, 0] },
    beach: { from: [0.9, 2.5, 6.8], at: [0.1, 1.25, 0.4] },
    globe: { from: [1.0, 3.6, 10.4], at: [0.1, 2.6, 0] },
    north: { from: [2.2, 5.6, 6.6], at: [0.1, 3.5, 0] },
    belt: { from: [0.8, 4.9, 13.4], at: [0, 2.35, 0] },
    desert: { from: [3.2, 3.7, 10.2], at: [1.85, 1.7, 0.5] },
  },
  params: {
    mode: { label: 'Show', value: 'coast', options: [{ value: 'coast', label: 'A day at the coast', view: 'home' }, { value: 'globe', label: 'Winds of the world' }, { value: 'belt', label: 'From rainforest to desert' }] },
    hour: { label: 'Time of day', min: 0, max: 24, step: 0.25, value: D0.hour, format: (v) => `${String(Math.floor(v) % 24).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`, when: (p) => p.mode === 'coast' },
    west: { label: 'On the left lies', value: 'sea', options: [{ value: 'sea', label: 'The sea' }, { value: 'land', label: 'More land' }], when: (p) => p.mode === 'coast' },
    clouds: { label: 'Cloudy sky', value: false, when: (p) => p.mode === 'coast' },
    spin: { label: 'Turns of the Earth in a day', min: 0, max: 1.5, step: 0.05, value: 1, digits: 2, when: (p) => p.mode === 'globe' },
    month: { label: 'Month', min: 1, max: 12, step: 0.1, value: D0.month, format: (v) => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][clamp(Math.floor(v) - 1, 0, 11)], when: (p) => p.mode === 'globe' },
    belts: { label: 'Mark the dry belts', value: true, when: (p) => p.mode === 'globe' },
    trip: { label: 'Way of the air', min: 0, max: 100, step: 0.5, value: D0.trip, unit: '%', digits: 0, when: (p) => p.mode === 'belt' },
    damp: { label: 'Humidity at the start', min: 40, max: 95, step: 1, value: D0.damp, unit: '%', when: (p) => p.mode === 'belt' },
  },
  actions: { day: { label: 'Let a day pass', primary: true }, still: 'Stop the Earth', year: 'Let a year pass', go: 'Follow the air', reset: 'Reset' },
  readouts: { a: { coast: 'Warmth', globe: 'Loops', belt: 'The air is' }, b: { coast: 'Wind', globe: 'Winds below', belt: 'Water in it' }, c: { coast: 'Pressure', globe: 'Rain belt', belt: 'Humidity' } },
  notes: {
    sand: { title: 'The land', text: 'Sunlight heats only a thin skin of the ground, so it gets hot quickly. At night it cools just as quickly.' },
    sea: { title: 'The sea', text: 'Light goes deep into water, waves stir it, and it takes a lot of heat to warm it. Its temperature hardly changes in a day.' },
    aloft: { title: 'Up here it blows back', text: 'Air that has risen over the land flows out to sea higher up and sinks there. The wind goes round in a loop.' },
    cells: { title: 'A wind cell', text: 'Air rises where the red arrows are, flows away high up, sinks at the blue arrows and returns along the ground. The height is drawn far too large.' },
    trades: { title: 'Trade winds', text: 'Steady winds towards the equator. The turning of the Earth bends them, so they come from the east.' },
    sahara: { title: 'The Sahara', text: 'It lies under the sinking air at about 25 degrees north. Arabia, Australia and the Kalahari lie in the same two belts.' },
    parcel: { title: 'One kilogram of air', text: 'Follow the bright ball. The glass in front shows its water.' },
    jar: { title: 'Water in the air', text: 'The height of the glass shows how much water vapour the air could hold; the blue part is what it has. Warm air can hold far more.' },
    dunes: { title: 'Desert', text: 'Sinking air gets warmer, so clouds dissolve. The Sun shines on nearly every day of the year.' },
  },
  anchors: ['kite', 'low', 'high', 'inflow', 'equator', 'jet', 'rainbelt', 'polar', 'tower', 'forest', 'return'],
  chart: { height: 130, label: 'Temperature of land and sea through the day, rain from pole to pole, or the water in the travelling air' },

  build(s) {
    const { p } = s, scenes = { coast: coast(s), globe: world(s), belt: belt(s) }, light = s.key.intensity;
    s.ground(-0.02);
    const go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.());
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; s.key.intensity = light; } },
      act: { day() { stop(); go('coast'); scenes.coast.play(); }, still() { stop(); go('globe'); s.set('spin', 0); }, year() { stop(); go('globe'); scenes.globe.play(); }, go() { stop(); go('belt'); scenes.belt.play(); }, reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); } },
      update(dt, t) { scenes[p.mode].update(dt, t, light); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Moves a slider by itself until it arrives, or until the reader takes it. */
function runner(s, key, end, speed, from = 0) {
  let on = false, x = 0;
  return { play() { on = true; x = from; s.set(key, from); }, stop() { on = false; }, tick(dt) { if (!on) return; if (Math.abs(s.p[key] - x) > 1e-6) { on = false; return; } x = Math.min(end, x + dt * speed); s.set(key, x); if (x >= end) on = false; } };
}

/**
 * A piece of land cut out as a block: heights H on a grid (nx × nz cells over w × d), and four cut faces that show the
 * layers below: [[height of the lower edge, colour], …] from the top down. C: a colour for every corner. .draw() after changes.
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
        for (let i = 0; i < m; i++) { const h = H[line[i]]; let hi = h; layers.forEach(([low], k) => { const lo = Math.min(h, Math.max(floor, low)), o = (k * m + i) * 6; FP[o + 1] = k === layers.length - 1 ? floor : lo; FP[o + 4] = hi; hi = lo; }); }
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

/** Water that fills a block of land up to a level: the surface, and the wet part of the four cut faces. .fit() after the land has changed. */
function flood(s, block, w, d, level, { opacity = 0.6, face = 0.55 } = {}) {
  const { THREE } = s, g = new THREE.Group(), { H, NX, NZ, X, Z } = block, top = s.plane(w - 0.01, d - 0.01, 'water', { at: [0, level, 0], opacity, rough: 0.12 }); g.add(top); top.receiveShadow = false;
  const tone = s.tone('water').lerp(s.tone('deep'), 0.3), sides = [[NX, (i) => (NZ - 1) * NX + i, 0, 1], [NZ, (j) => (NZ - 1 - j) * NX + NX - 1, 1, 0], [NZ, (j) => j * NX, -1, 0]].map(([m, at, ax, az]) => { const P = new Float32Array(m * 6), N = new Float32Array(m * 6), I = []; for (let i = 0; i < m; i++) { const k = at(i), x = X(k % NX) + ax * 0.004, z = Z((k / NX) | 0) + az * 0.004; P.set([x, level, z, x, level, z], i * 6); N.set([ax, 0, az, ax, 0, az], i * 6); if (i < m - 1) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setIndex(I); const f = s.mesh(q, tone, { opacity: face, plain: true, side: 'double' }); f.frustumCulled = false; g.add(f); return { m, at, P, q }; });
  g.fit = () => { for (const { m, at, P, q } of sides) { for (let i = 0; i < m; i++) P[i * 6 + 1] = Math.min(level, H[at(i)]); q.attributes.position.needsUpdate = true; } return g; };
  return g;
}


// ---------- a day at the coast ----------

/**
 * Air over warm and cool ground, seen from the side: temperature, spin of the air and its stream lines on a grid with the cell
 * size h (Boussinesq flow in two dimensions). ground(i): temperature of the ground below column i. .at(field, x, y) in cells.
 */
function breeze(NX, NY, h) {
  const n = NX * NY, T = new Float32Array(n), Z = new Float32Array(n), S = new Float32Array(n), U = new Float32Array(n), W = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
  const at = (F, x, y) => { x = Math.min(NX - 1.001, Math.max(0, x)); y = Math.min(NY - 1.001, Math.max(0, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * NX + i; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + NX] * (1 - u) + F[k + NX + 1] * u) * v; };
  return {
    T, U, W, NX, NY, h, at,
    step(dt, ground) {
      const q = (0.012 * dt) / (h * h); for (let i = 0; i < NX; i++) T[i] += (ground(i) - T[i]) * Math.min(1, dt * 3);
      // Everything is carried along by the wind …
      for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i, x = i - (U[k] * dt) / h, y = j - (W[k] * dt) / h; A[k] = at(T, x, y); B[k] = at(Z, x, y); }
      for (let k = 0; k < NX; k++) { A[k] = T[k]; A[n - 1 - k] = B[k] = B[n - 1 - k] = 0; } for (let j = 1; j < NY - 1; j++) { const k = j * NX; A[k] = A[k + 1]; A[k + NX - 1] = A[k + NX - 2]; B[k] = B[k + NX - 1] = 0; }
      // … spreads a little, cools as it climbs, and starts to turn where warm air lies beside cool air.
      for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; T[k] = (A[k] + q * (A[k + 1] + A[k - 1] + A[k + NX] + A[k - NX] - 4 * A[k]) - 0.25 * W[k] * dt) * (1 - 0.15 * dt); Z[k] = (B[k] + q * (B[k + 1] + B[k - 1] + B[k + NX] + B[k - NX] - 4 * B[k]) + (2.2 * dt * (A[k + 1] - A[k - 1])) / (2 * h)) * (j === 1 ? 1 - 0.8 * dt : 1); }
      for (let r = 0; r < 14; r++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; S[k] += 1.7 * ((S[k + 1] + S[k - 1] + S[k + NX] + S[k - NX] + h * h * Z[k]) / 4 - S[k]); }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; U[k] = (S[j < NY - 1 ? k + NX : k] - S[j ? k - NX : k]) / ((j && j < NY - 1 ? 2 : 1) * h); W[k] = -(S[i < NX - 1 ? k + 1 : k] - S[i ? k - 1 : k]) / ((i && i < NX - 1 ? 2 : 1) * h); }
    },
  };
}

// Air layer: 3 units = 1.5 km high. Temperatures in units of 8 °C above the sea, wind in units of 10 m/s.
const CW = 9.4, CD = 3.2, SHORE = -0.55, AIR0 = 0.95, SEA_T = 22, landTemp = (h, cloudy) => { const u = (h + 24 - 5.5) % 24, warm = u < 13.5 ? Math.sin((Math.PI * u) / 17) : 0.6 * Math.exp((13.5 - u) / 3.2); return SEA_T - 4.2 * (cloudy ? 0.35 : 1) + 12.6 * (cloudy ? 0.35 : 1) * warm; };

function coast(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(7), hill = noise(s.rng(3)), LEVEL = 0.78;
  const block = land(s, { nx: 130, nz: 44, w: CW, d: CD, floor: 0, layers: [[0.5, '#b89a6a'], [0.2, '#97805f'], [0, '#83735c']], tex: 'grass', size: 1.1 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh); const wet = flood(s, block, CW, CD, LEVEL, { opacity: 0.66 }); root.add(wet);
  const shape = (x, z) => { const q = x + 0.18 * Math.sin(z * 1.7), g = 0.05 * (hill(x * 2, z * 2) - 0.5), right = 0.8 + 0.12 * smooth(SHORE, SHORE + 0.9, q) + 0.55 * smooth(2.6, 4.7, q) * (0.6 + 0.8 * hill(x * 0.9, z * 0.9)) + g; return p.west === 'land' ? Math.max(right, 0.9 + g) : q < SHORE ? 0.8 - 0.55 * smooth(SHORE, SHORE - 1.8, q) : right; };
  const COL = ['sand', 'grass', 'leaf'].map((k) => s.tone(k)), c = new THREE.Color(); let laid = ''; const lay = () => { for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), g = hill(x * 1.6 + 4, z * 1.6); H[k] = shape(x, z); const beach = p.west === 'land' ? 0 : smooth(SHORE + 1.35 + 0.4 * g, SHORE + 0.9 + 0.3 * g, x + 0.18 * Math.sin(z * 1.7)); c.copy(COL[1]).lerp(COL[2], g * 0.6).lerp(COL[0], beach).toArray(C, k * 3); } block.draw(); wet.fit(); wet.visible = p.west === 'sea'; };
  const light = Object.create(s, { low: { value: true } }), trees = [[1.6, -0.9, 0.62], [2.2, -0.5, 0.75], [2.9, -1.0, 0.8], [3.5, 0.6, 0.7], [4.1, -0.3, 0.85], [2.6, 0.9, 0.55], [4.3, 1.0, 0.7], [1.3, -1.2, 0.5]].map(([x, z, h], i) => { const o = tree(light, { h, seed: i }); root.add(o); return [o, x, z]; }), inland = [[-1.5, -0.8, 0.6], [-2.3, 0.4, 0.7], [-3.1, -0.9, 0.75], [-3.8, 0.5, 0.65], [-4.3, -0.4, 0.8]].map(([x, z, h], i) => { const o = tree(light, { h, seed: i + 9 }); root.add(o); return [o, x, z]; }), hut = house(s, { w: 0.62, h: 0.4, d: 0.48 }); root.add(hut); const boat = sailboat(s, { l: 0.95 }); root.add(boat);
  const boy = person(s, { h: 0.5, shirt: 'orange', child: true }); boy.pose?.({ rArm: [-1.9, 0, -0.2], rFore: [-0.3, 0, 0] }); root.add(boy); const kite = s.group(s.extrude([[0, 0.26], [0.17, 0.06], [0, -0.2], [-0.17, 0.06]], 0.008, 'red', { side: 'double' }), s.extrude([[0, 0.26], [0.17, 0.06], [0, 0.06]], 0.012, 'yellow'), s.box(0.008, 0.46, 0.014, 'darkwood', { at: [0, 0.03, 0] }), s.box(0.34, 0.008, 0.014, 'darkwood', { at: [0, 0.06, 0] })); root.add(kite); const string = s.rope(12, 'white', { r: 0.005, cast: false }), tail = s.rope(9, 'yellow', { r: 0.011, cast: false }); for (const r of [string, tail]) root.add(r.bodies.mesh, r.joints.mesh);
  const sunny = s.group(s.ball(0.24, 'yellow', { glow: 0.9, cast: false }), s.glow('sun', 1.1, { opacity: 0.55 })), moonlet = s.ball(0.15, 'bone', { glow: 0.35, cast: false }); root.add(sunny, moonlet); const veil = [[-2.6, 4.35, 1.9], [0.4, 4.6, 2.3], [3.0, 4.3, 1.9]].map(([x, y, k], i) => { const o = cloud(s, { size: k, name: '#cfd3d8', seed: i + 1 }); o.position.set(x, y, -0.3); root.add(o); return o; }), puff = cloud(s, { size: 1.1, seed: 3 }); root.add(puff);
  const f = breeze(95, 31, 0.1), N = s.low ? 260 : 430, air = s.many('ball', N, 'white', { r: 0.034, cast: false }), PA = Array.from({ length: N }, () => ({ x: rand() * 94, y: 0.6 + rand() * 29, z: rand.range(-CD / 2 + 0.1, CD / 2 - 0.05), life: rand() * 14 })), warm = s.tone('hot'), cool = s.tone('cold'), mild = s.tone('#e9e2d2'); root.add(air.mesh);
  const flows = [[-1.6, 0.16], [0.75, 0.16], [2.5, 0.16]].map(() => { const a = s.arrow('accent', { r: 0.05 }); root.add(a); return a; }), back = s.arrow('accent', { r: 0.05 }), rise = s.arrow('hot', { r: 0.05 }), sink = s.arrow('cold', { r: 0.05 }); root.add(back, rise, sink);
  const run = runner(s, 'hour', 24, 0.95), on = (g) => () => root.visible && g(), sx = (x) => (x + 4.7) * 10, sy = (y) => (y - AIR0) * 10, wind = (x, y) => f.at(f.U, sx(x), sy(y)) * 10; let clock = 1, over = 0, dp = 0, warmUp = 0, was = p.hour, fresh = false;
  const colMean = (a, b) => { let q = 0, m = 0; for (let i = a; i < b; i++) for (let j = 0; j < 20; j++) { q += f.T[j * f.NX + i]; m++; } return (q / m) * 20 * 0.1; };
  s.anchor('sand', on(() => [0.35, block.at(0.35, 1.35) + 0.03, 1.35])); s.anchor('sea', on(() => p.west === 'sea' && [-3.2, LEVEL + 0.02, 0.9])); s.anchor('kite', on(() => kite.position)); s.anchor('inflow', on(() => flows[1].visible && [0.75, AIR0 + 0.3, CD / 2 + 0.1])); s.anchor('aloft', on(() => back.visible && [(back.position.x + back.tip.x) / 2, back.tip.y, CD / 2 + 0.1])); s.anchor('low', on(() => [dp > 0 ? 2.9 : -3.0, AIR0 + 0.12, CD / 2 + 0.05])); s.anchor('high', on(() => [dp > 0 ? -3.0 : 2.9, AIR0 + 0.12, CD / 2 + 0.05]));
  const tagL = s.label('', on(() => Math.abs(dp) > 0.12 && [-3.2, AIR0 - 0.12, CD / 2 + 0.06]), { side: 'bottom' }), tagR = s.label('', on(() => Math.abs(dp) > 0.12 && [3.2, AIR0 - 0.12, CD / 2 + 0.06]), { side: 'bottom' }), tl = s.label('', on(() => [-3.6, AIR0 + 0.02, -0.9]), { side: 'top', plain: true }), tr = s.label('', on(() => [1.9, 1.1, 0.6]), { side: 'top', plain: true });
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t, bright) {
      run.tick(dt); if (laid !== p.west) { laid = p.west; lay(); hut.position.set(1.85, block.at(1.85, 0.2) - 0.01, 0.2); hut.rotation.y = -0.25; for (const [o, x, z] of trees) o.position.set(x, block.at(x, z) - 0.02, z); for (const [o, x, z] of inland) { o.visible = p.west === 'land'; o.position.set(x, block.at(x, z) - 0.02, z); } boat.visible = p.west === 'sea'; boy.position.set(0.55, block.at(0.55, 0.95), 0.95); fresh = true; }
      const L = (landTemp(p.hour, p.clouds) - SEA_T) / 8, G = (i) => (p.west === 'land' ? L : L * smooth(42, 47, i)); if (fresh) { fresh = false; if (p.west === 'sea') for (let k = 0; k < 230; k++) f.step(0.04, G); } if (Math.abs(p.hour - was) > 0.6) warmUp = Math.max(warmUp, 260); was = p.hour; over = Math.min(over + dt * 2, 0.11); if (warmUp > 0) for (let k = 0; k < 8 && warmUp > 0; k++, warmUp--) f.step(0.04, G); else while (over >= 0.036) { f.step(0.036, G); over -= 0.036; }
      if (p.west === 'land') { f.U.fill(0); f.W.fill(0); }
      PA.forEach((q, i) => { q.life -= dt; const u = f.at(f.U, q.x, q.y), w = f.at(f.W, q.x, q.y); q.x += (u * dt * 1.6) / f.h; q.y += (w * dt * 1.6) / f.h + (p.west === 'land' ? Math.sin(t * 0.8 + i) * dt * 0.6 : 0); if (q.life < 0 || q.x < 0.5 || q.x > 93.5 || q.y < 0.2 || q.y > 29.5) { q.x = 1 + rand() * 92; q.y = 0.6 + rand() ** 1.4 * 28; q.life = 8 + rand() * 9; } const T = f.at(f.T, q.x, q.y), x = q.x / 10 - 4.7, y = Math.max(AIR0 + q.y / 10, block.at(x, q.z) + 0.06), k = Math.min(1, q.life, 17 - q.life); air.at(i, x, y, q.z, 0.35 + 0.65 * k).tint(i, c.copy(mild).lerp(T > 0 ? warm : cool, clamp(Math.abs(T) * (T > 0 ? 2.2 : 3.2), 0, 1))); }); air.done();
      const v = wind(0.4, AIR0 + 0.13), dir = v >= 0 ? 1 : -1, pull = clamp(Math.abs(v) / 3.2, 0, 1), hx = boy.position.x + 0.16, hy = boy.position.y + 0.55, kx = hx + dir * (0.25 + 0.75 * pull), ky = hy + (0.12 + 1.15 * pull) + 0.05 * pull * Math.sin(t * 1.7), kz = 0.95 + 0.06 * Math.sin(t * 1.1); if (pull < 0.12) kite.position.set(hx + 0.3 * dir, boy.position.y + 0.2, 1.1); else kite.position.set(kx, ky, kz); kite.rotation.set(0.25, dir * 0.55, -dir * 0.5 * pull + 0.12 * Math.sin(t * 2.3) * pull); boy.rotation.y = dir * 0.9; const K = kite.position; string.set(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [hx + (K.x - hx) * u, hy + (K.y - hy) * u - 0.12 * Math.sin(Math.PI * u) * (1.2 - pull), 1.0 + (K.z - 1.0) * u]; })); tail.set(Array.from({ length: 10 }, (_, i) => [K.x + dir * i * 0.05 * (0.3 + pull), K.y - 0.2 - i * 0.045 * (1.4 - pull), K.z + 0.03 * Math.sin(i * 1.1 - t * 5)]));
      boat.position.set(-2.7 + 0.5 * Math.sin(t * 0.12), LEVEL + 0.01 * Math.sin(t * 1.9), 0.15); boat.rotation.set(0.08 * dir * pull, dir > 0 ? 0 : Math.PI, 0); boat.trim?.(dir * (0.25 + 0.5 * pull)); const h = p.hour, up = Math.sin(((h - 5.5) / 13.5) * Math.PI), a = ((h - 5.5) / 13.5) * Math.PI; sunny.visible = h > 5.5 && h < 19 && !p.clouds; sunny.position.set(-4.2 * Math.cos(a), 2.4 + 2.35 * Math.max(0, up), -1.9); const m = (((h + 24 - 19) % 24) / 10.5) * Math.PI; moonlet.visible = !(h > 5.5 && h < 19) && !p.clouds; moonlet.position.set(-4.0 * Math.cos(m), 2.6 + 2.0 * Math.sin(m), -1.9); veil.forEach((o) => { o.visible = p.clouds; }); s.key.intensity = bright * (0.32 + 0.68 * smooth(-0.1, 0.35, up)) * (p.clouds ? 0.7 : 1);
      dp = (colMean(55, 90) - colMean(5, 40)) * 1.6; const z = CD / 2 + 0.1; [[-1.7, 0.2], [0.75, 0.22], [2.6, 0.24]].forEach(([x, y], i) => { const u = wind(x, AIR0 + 0.13) / 10; flows[i].set([x - u * 1.5, AIR0 + y, z], [x + u * 1.5, AIR0 + y, z]); if (Math.abs(u) < 0.07) flows[i].visible = false; }); let best = 0, jy = 14, bx = 60; for (let j = 8; j < 24; j++) { const u = f.at(f.U, 45, j); if (Math.abs(u) > Math.abs(best) && u * v < 0) { best = u; jy = j; } } back.set([-0.2 - best * 1.8, AIR0 + jy / 10, z], [-0.2 + best * 1.8, AIR0 + jy / 10, z]); if (Math.abs(best) < 0.05) back.visible = false; const vert = (from, to, sign) => { let w = 0, i0 = from; for (let i = from; i < to; i += 2) { const q = f.at(f.W, i, 7) * sign; if (q > w) { w = q; i0 = i; } } return [i0, w * sign]; }, [ix, w1] = vert(6, 88, 1), [jx, w2] = vert(6, 88, -1); bx = ix / 10 - 4.7; rise.set([bx, AIR0 + 0.45, z], [bx, AIR0 + 0.45 + Math.min(1.1, w1 * 2.2), z]); rise.visible &&= w1 > 0.06; sink.set([jx / 10 - 4.7, AIR0 + 1.5, z], [jx / 10 - 4.7, AIR0 + 1.5 + Math.max(-1, w2 * 3.2), z]); sink.visible &&= w2 < -0.05; puff.visible = w1 > 0.3 && !p.clouds && p.west === 'sea'; puff.position.set(clamp(bx, 0.5, 4), AIR0 + 2.75, -0.4);
      if ((clock += dt) < 0.15) return; clock = 0; const hot = dp > 0; tagL.set(hot ? 'higher pressure' : 'lower pressure'); tagR.set(hot ? 'lower pressure' : 'higher pressure'); const TL = landTemp(p.hour, p.clouds); tl.set(`${fmt(p.west === 'sea' ? SEA_T : TL, 0)} °C`); tr.set(`${fmt(TL, 0)} °C`); s.read('a', `Land ${fmt(TL, 0)} °C, ${p.west === 'sea' ? `sea ${SEA_T} °C` : 'on both sides'}`); s.read('b', Math.abs(v) < 0.6 ? 'Hardly any wind' : `${v > 0 ? 'From the sea' : 'From the land'}, ${fmt(Math.abs(v), 1)} m/s`); s.read('c', Math.abs(dp) < 0.05 || p.west !== 'sea' ? 'Nearly the same on both sides' : `Lower over the ${dp > 0 ? 'land' : 'sea'} by ${fmt(Math.abs(dp), 1)} hPa`);
    },
    chart(ctx, w, h, c2) {
      const D = Array.from({ length: 97 }, (_, i) => [i / 4, landTemp(i / 4, p.clouds)]), { mx, my } = plot(ctx, { x: 46, y: 14, w: w - 120, h: h - 40, xmax: 24, ymin: 16, ymax: 34, c: c2, series: [{ data: [[0, SEA_T], [24, SEA_T]], color: c2.cold, width: 2.4 }, { data: D, color: c2.hot, width: 2.6 }] }); for (const k of [16, 22, 28, 34]) label(ctx, `${k} °C`, 40, my(k) + 4, { color: c2.muted, size: 11, align: 'right' }); for (const k of [0, 6, 12, 18, 24]) label(ctx, `${k}:00`, mx(k), h - 8, { color: c2.muted, size: 11, align: 'center' }); label(ctx, 'land', mx(24) + 8, my(landTemp(24, p.clouds)) + 4, { color: c2.hot, size: 11 }); label(ctx, p.west === 'sea' ? 'sea' : '', mx(24) + 8, my(SEA_T) - 4, { color: c2.cold, size: 11 }); ctx.strokeStyle = c2.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.hour), my(34)); ctx.lineTo(mx(p.hour), my(16)); ctx.stroke();
    },
  };
}

// ---------- the winds of the world ----------

// Rain from the south pole to the north pole, in mm a day: means along the parallels, 1991 to 2020 (GPCP 2.3, NOAA PSL).
const RAIN = [[-90, 0.4], [-80, 0.4], [-70, 1], [-60, 2.9], [-50, 2.9], [-40, 2.9], [-30, 2.3], [-22, 1.9], [-15, 2.5], [-10, 3.3], [-5, 4], [0, 4], [5, 5.6], [7.5, 5.7], [10, 4.7], [15, 2.5], [20, 1.9], [25, 1.8], [30, 2.1], [35, 2.5], [40, 2.8], [50, 2.5], [60, 2.2], [70, 1.3], [80, 0.6], [90, 0.5]];
/** Edges of the cells of one half of the globe (degrees from the rain belt). Held & Hou 1980: the first cell is the narrower, the faster the planet turns. */
const edges = (spin) => { const a = Math.min(90, 30 / Math.max(0.05, spin)); return a > 80 ? [90] : a > 42 ? [a, 90] : [a, Math.min(a * 2, 78), 90]; }, sunBelt = (m) => 2.5 + 8.5 * Math.cos(((m - 8) / 6) * Math.PI);

function world(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(13), R = 1.95, Y = 2.78, hub = s.group(); hub.position.y = Y; root.add(hub); const ball = globe(s, { r: R, real: true, clouds: false, air: false }); ball.rotation.y = -(90 + 14) * DEG; hub.add(ball);
  root.add(s.lathe([[1.0, 0], [1.0, 0.07], [0.9, 0.13], [0.32, 0.19], [0.14, 0.3], [0.11, 0.62], [0.26, 0.72], [0.3, 0.78]], 'darkwood', { rough: 0.5 })); hub.add(s.cyl(0.02, 0.5, 'gold', { at: [0, R + 0.22, 0] }), s.ball(0.045, 'gold', { at: [0, R + 0.48, 0] }));
  const NC = 26 * 12, cones = s.many(new THREE.ConeGeometry(0.04, 0.13, 10), NC, 'white', { cast: false, rough: 0.5 }), loops = Array.from({ length: 12 }, () => { const r = s.rope(48, '#b9c2c8', { r: 0.008, cast: false }); hub.add(r.bodies.mesh, r.joints.mesh); return r; }); hub.add(cones.mesh);
  const NW = 420, wind = s.many(new THREE.ConeGeometry(0.021, 0.15, 7), NW, 'white', { cast: false, plain: true }), WI = Array.from({ length: NW }, () => ({ lat: Math.asin(rand.range(-0.985, 0.985)) / DEG, lon: rand() * 360, life: rand() * 6 })); hub.add(wind.mesh); const NP = 960, puffs = s.many(new THREE.IcosahedronGeometry(0.052, 2), NP, 'white', { cast: false, rough: 1 }), heaps = Array.from({ length: 80 }, (_, i) => ({ belt: i < 42 ? 0 : i < 61 ? 1 : -1, d: rand.gauss() * (i < 42 ? 2.2 : 5), lon: rand() * 360 })), PF = Array.from({ length: NP }, (_, i) => { const g = heaps[i % 80]; return { belt: g.belt, d: g.d + rand.gauss() * 1.6, lon: g.lon + rand.gauss() * (g.belt ? 5 : 3.2), k: rand.range(0.45, 1.3) }; }); hub.add(puffs.mesh);
  const dry = [1, -1].map((k) => { const m = s.mesh(new THREE.SphereGeometry(R * 1.012, 80, 10, 0, 6.2832, (90 - 32) * DEG, 14 * DEG), 'yellow', { opacity: 0.34, cast: false, plain: true }); hub.add(m); return m; }), turnA = s.many(new THREE.ConeGeometry(0.05, 0.15, 10), 3, 'accent', { cast: false }), ring = s.ring(0.62, 0.014, 'accent', { rot: [Math.PI / 2, 0, 0], at: [0, R + 0.3, 0], cast: false }); hub.add(turnA.mesh, ring);
  const run = runner(s, 'month', 12, 0.62, 1), on = (f) => () => root.visible && f(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), hot = s.tone('hot'), cold = s.tone('cold'), mid = s.tone('#dfe5e8'), col = new THREE.Color(), front = (lat, lon, r = R) => { const v = latLon(lat, lon, r); return v.applyAxisAngle(UP, ball.rotation.y).add(hub.position); }; let clock = 1, spun = 0, shape = '', cells = [];
  /** Wind at the ground: pushed towards rising air, bent by the turning Earth, slowed by the ground (balance of the three). Metres per second to the east and north. */
  const blow = (lat) => { const c0 = sunBelt(p.month), north = lat >= c0, d = Math.abs(lat - c0), E = edges(p.spin), i = E.findIndex((e) => d <= e * (north ? (90 - c0) / 90 : (90 + c0) / 90) + 0.01), k = i < 0 ? E.length - 1 : i, a = (k ? E[k - 1] : 0), b = E[k], u = clamp((d - a) / (b - a), 0, 1), toward = (k % 2 ? 1 : -1) * (north ? 1 : -1), G = 1.9e-4 * Math.sin(Math.PI * u) * (k === 2 ? 0.7 : 1), f = 2 * 7.292e-5 * p.spin * Math.sin(lat * DEG), r = 3.2e-5, v = (toward * G * r) / (r * r + f * f); return [(f * v) / r, v]; };
  s.anchor('cells', on(() => cells.length && [cells[0].mid[0] + hub.position.x, cells[0].mid[1] + Y, 0.05])); s.anchor('trades', on(() => front(clamp(sunBelt(p.month) + edges(p.spin)[0] * 0.45, 5, 40), 2, R * 1.02))); s.anchor('sahara', on(() => front(23, 12, R * 1.01))); s.anchor('equator', on(() => front(sunBelt(p.month), 22, R * 1.03))); s.anchor('rainbelt', on(() => front(sunBelt(p.month), 30, R * 1.04))); s.anchor('polar', on(() => front(62, 25, R * 1.02))); s.anchor('jet', on(() => { const e = edges(p.spin)[0] * DEG; return [Math.cos(e) * R * 1.3, Y + Math.sin(e) * R * 1.3, 0.05]; }));
  s.label('Hadley cell', on(() => p.spin > 0.72 && cells.length > 2 && [cells[0].mid[0] + 0.32, cells[0].mid[1] + Y, 0]), { side: 'right', plain: true }); s.label('Ferrel cell', on(() => p.spin > 0.72 && cells.length > 2 && [cells[1].mid[0] + 0.3, cells[1].mid[1] + Y + 0.06, 0]), { side: 'right', plain: true }); s.label('polar cell', on(() => p.spin > 0.72 && cells.length > 2 && [cells[2].mid[0] + 0.12, cells[2].mid[1] + Y + 0.28, 0]), { side: 'right', plain: true }); s.label('one cell, up to the pole', on(() => p.spin <= 0.35 && cells.length && [cells[0].mid[0] + 0.35, cells[0].mid[1] + Y + 0.2, 0]), { side: 'right', plain: true });
  const build = () => { // the closed loops of air at the edge of the globe, right and left, north and south
    cells = []; const c0 = sunBelt(p.month) * 0.6, E = edges(p.spin); for (const side of [1, -1]) for (const half of [1, -1]) E.forEach((e, k) => { const a = c0 + half * (k ? E[k - 1] : 0) * (1 - (half * c0) / 90), b = c0 + half * e * (1 - (half * c0) / 90), r0 = R * 1.045, r1 = R * (1.33 - 0.07 * k), P = [], m = (a + b) / 2, w = (b - a) / 2 * 0.86; for (let i = 0; i <= 48; i++) { const u = (i / 48) * 2 * Math.PI, sq = (v) => Math.sign(v) * Math.abs(v) ** 0.55, lat = (m - w * sq(Math.cos(u))) * DEG, r = (r0 + r1) / 2 + ((r1 - r0) / 2) * sq(Math.sin(u)); P.push([side * Math.cos(lat) * r, Math.sin(lat) * r, 0.01]); } cells.push({ P, back: k % 2 === 1, mid: [side * Math.cos(m * DEG) * r1, Math.sin(m * DEG) * r1, 0] }); });
    loops.forEach((r, i) => { r.show(i < cells.length); if (i < cells.length) r.set(cells[i].P); }); const eq = E[0]; dry.forEach((m, i) => { const lat = sunBelt(p.month) * 0.35 + (i ? -1 : 1) * eq * 0.86, top = clamp(90 - lat - 7, 1, 165); m.geometry.dispose(); m.geometry = new THREE.SphereGeometry(R * 1.012, 80, 10, 0, 6.2832, top * DEG, 14 * DEG); m.visible = p.belts && E.length > 1; });
    const c1 = sunBelt(p.month); PF.forEach((q, i) => { const lat = q.belt ? c1 * 0.4 + q.belt * Math.min(82, eq * 1.75) + q.d : c1 + q.d; if (q.belt && E.length < 3 || Math.abs(lat) > 88) { puffs.hide(i); return; } const v = latLon(lat, q.lon + (q.belt ? 14 * Math.sin(q.d * 0.6) : 0), R * 1.02).applyAxisAngle(UP, ball.rotation.y); const k = q.k * (q.belt ? 0.7 : 1); puffs.turn(i, v.x, v.y, v.z, [k * 1.25, k * 0.6, k * 1.25], q4.setFromUnitVectors(UP, v3.copy(v).normalize())); }); puffs.done();
  };
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); const key = `${p.spin}|${p.month}|${p.belts}`; if (key !== shape) { shape = key; build(); }
      for (let i = 0; i < NC; i++) { const c = cells[Math.floor(i / 26)]; if (!c || cells.length * 26 <= i) { cones.hide(i); continue; } const u = (((i % 26) / 26 + (c.back ? -1 : 1) * t * 0.028) % 1 + 1) % 1, a = u * 48, j = Math.min(47, Math.floor(a)), A = c.P[j], B = c.P[j + 1], g = a - j; v3.set(B[0] - A[0], B[1] - A[1], 0).multiplyScalar(c.back ? -1 : 1).normalize(); q4.setFromUnitVectors(UP, v3); const x = A[0] + (B[0] - A[0]) * g, y = A[1] + (B[1] - A[1]) * g, out = (v3.x * x + v3.y * y) / Math.hypot(x, y); cones.turn(i, x, y, 0.01, 1, q4).tint(i, col.copy(mid).lerp(out > 0 ? hot : cold, clamp(Math.abs(out) * 1.3, 0, 1))); } cones.done();
      WI.forEach((q, i) => { q.life -= dt; const [u, v] = blow(q.lat), k = 1.5; q.lat += v * dt * k; q.lon += (u * dt * k) / Math.max(0.2, Math.cos(q.lat * DEG)); if (q.life < 0 || Math.abs(q.lat) > 84) { q.lat = Math.asin(rand.range(-0.985, 0.985)) / DEG; q.lon = rand() * 360; q.life = 4 + rand() * 4; } const a = q.lat * DEG, o = q.lon * DEG, pos = latLon(q.lat, q.lon, R * 1.022), E = [-Math.sin(o), 0, -Math.cos(o)], N = [-Math.sin(a) * Math.cos(o), Math.cos(a), Math.sin(a) * Math.sin(o)], w = Math.hypot(u, v); v3.set(E[0] * u + N[0] * v, N[1] * v, E[2] * u + N[2] * v); if (w < 0.25) { wind.hide(i); return; } v3.divideScalar(w).applyAxisAngle(UP, ball.rotation.y); pos.applyAxisAngle(UP, ball.rotation.y); const f = Math.min(1, q.life * 1.5, (8 - q.life) * 1.5); wind.turn(i, pos.x, pos.y, pos.z, [f, f * (0.5 + 0.12 * w), f], q4.setFromUnitVectors(UP, v3)); }); wind.done();
      spun += dt * p.spin * 1.1; for (let i = 0; i < 3; i++) { const a = spun + (i * 2 * Math.PI) / 3; turnA.turn(i, 0.62 * Math.sin(a), R + 0.3, 0.62 * Math.cos(a), p.spin > 0.01 ? 1 : 0, q4.setFromUnitVectors(UP, v3.set(Math.cos(a), 0, -Math.sin(a)))); } turnA.done(); ring.visible = p.spin > 0.01;
      if ((clock += dt) < 0.15) return; clock = 0; const [u, v] = blow(sunBelt(p.month) + edges(p.spin)[0] * 0.5), E = edges(p.spin); s.read('a', E.length === 1 ? 'One wind cell from the equator to each pole' : `${E.length} cells in each half; air sinks at about ${fmt(E[0], 0)}°`); s.read('b', p.spin < 0.02 ? 'Winds run straight from north and south' : `Trade wind: ${fmt(Math.hypot(u, v), 0)} m/s from the ${Math.abs(u) > Math.abs(v) * 2.4 ? 'east' : 'north-east'}`); const c0 = sunBelt(p.month); s.read('c', `At ${fmt(Math.abs(c0), 0)}° ${c0 >= 0 ? 'north' : 'south'}`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 14, w: w - 66, h: h - 52, xmin: -90, xmax: 90, ymax: 6.5, c, series: [{ data: RAIN, color: c.cold, width: 2.6 }] }); label(ctx, 'rain and snow (mm a day), measured', 52, 12, { color: c.muted, size: 11 }); for (const k of [0, 3, 6]) label(ctx, `${k}`, 40, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const [k, n] of [[-90, 'south pole'], [-30, '30° S'], [0, 'equator'], [30, '30° N'], [90, 'north pole']]) label(ctx, n, mx(k), h - 6, { color: c.muted, size: 11, align: k === 90 ? 'right' : k === -90 ? 'left' : 'center' });
      const c0 = sunBelt(p.month) * 0.6, E = edges(p.spin), y = h - 34, strip = (a, b, col2) => { ctx.fillStyle = col2; ctx.fillRect(mx(clamp(a, -90, 90)), y, mx(clamp(b, -90, 90)) - mx(clamp(a, -90, 90)), 9); }; ctx.globalAlpha = 0.85; strip(c0 - 7, c0 + 7, c.hot); for (const q of [1, -1]) E.forEach((e, k) => { const m = c0 + q * e * (1 - (q * c0) / 90), g = 7; if (k % 2 === 0 && e < 90) strip(m - g, m + g, c.cold); else if (e < 90) strip(m - g, m + g, c.hot); }); ctx.globalAlpha = 1;
    },
  };
}

// ---------- from the rainforest to the desert ----------

const ES = (T) => 6.112 * Math.exp((17.67 * T) / (T + 243.5)), PRES = (z) => 1013 * (1 - 2.2558e-5 * z * 1000) ** 5.2559, HOLD = (T, z) => (622 * ES(T)) / (PRES(z) - ES(T)); // g of vapour in 1 kg of air (Bolton 1980)
/** The way of the air in 200 steps: [x, height km, temperature °C, vapour g/kg, what it could hold]. */
function journey(damp) {
  const out = []; let T = 28, q = (HOLD(28, 0) * damp) / 100; const add = (x, z) => out.push([x, z, T, q, HOLD(T, z)]);
  for (let i = 0; i < 24; i++) add(-3.6 + 0.2 * Math.sin(i), 0.05 + i * 0.002);
  for (let i = 1; i <= 60; i++) { const z = i * 0.25; for (let k = 4; k >= 0; k--) { const h = z - k * 0.05; if (q < HOLD(T - 0.49, h)) T -= 0.49; else { const Tk = T + 273.15, r = HOLD(T, h) / 1000; T -= ((9.81 * (1 + (2.501e6 * r) / (287 * Tk))) / (1004 + (2.501e6 ** 2 * r * 0.622) / (287 * Tk * Tk))) * 50; q = Math.min(q, HOLD(T, h)); } } T = Math.max(T, -76); add(-3.6 + 0.35 * smooth(8, 15, z), z); } // never colder than the air round it up there
  for (let i = 1; i <= 36; i++) { const u = i / 36; T -= 0.12; q = Math.min(q, HOLD(T, 15)); add(-3.25 + 5.9 * u, 15 + 0.4 * Math.sin(u * Math.PI)); }
  // Sinking: squeezed air warms by 9.8 °C per km, but it sinks for weeks and gives part of this heat off to space. A little damp air mixes in.
  const T1 = T; for (let i = 1; i <= 50; i++) { const u = i / 50, z = 15 * (1 - u) + 0.05 * u; T = T1 + (36 - T1) * u ** 0.92; q = Math.max(q, 4.2 * smooth(6.5, 0, z) ** 2.2); add(2.65 + 0.55 * u, z); }
  for (let i = 1; i <= 30; i++) { const u = i / 30; T = 36 - 8 * smooth(0, 1, u); q += (HOLD(28, 0) * damp / 100 - 4.2) / 30 * 1; add(3.2 - 6.8 * u, 0.05 + 0.25 * Math.sin(u * Math.PI)); }
  return out;
}

function belt(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(19), hill = noise(s.rng(14)), W = 10, D = 3, F = D / 2, KM = 0.27, SKY = 0.85;
  const block = land(s, { nx: 150, nz: 46, w: W, d: D, floor: 0, layers: [[0.45, '#a5835a'], [0.2, '#917353'], [0, '#7f6a55']], tex: 'sand', size: 1.3 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh); const top = (x, z) => { const dune = smooth(1.2, 2.4, x) * smooth(5.4, 4.4, x), a = x * 1.9 + z * 0.8 + 1.1 * hill(x * 0.6, z * 0.7), r = ((a / 1.6) % 1 + 1) % 1; return 0.72 + 0.05 * (hill(x * 2, z * 2) - 0.5) + dune * 0.3 * (r < 0.72 ? smooth(0, 0.72, r) : smooth(1, 0.72, r)) * (0.5 + 0.7 * hill(x + 3, z)); }; const COL = ['leaf', 'grass', '#c9b45e', 'sand'].map((k) => s.tone(k)), c = new THREE.Color(); for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), g = 0.7 * (hill(x * 2, z * 2) - 0.5); H[k] = top(x, z); c.copy(COL[0]).multiplyScalar(0.8).lerp(COL[1], smooth(-2.6, -1.2, x + g)).lerp(COL[2], smooth(-1.2, 0.4, x + g)).lerp(COL[3], smooth(0.6, 1.9, x + g)).toArray(C, k * 3); } block.draw();
  const light = Object.create(s, { low: { value: true } }), model = [2, 5].map((seed) => tree(light, { h: 1, seed })), crowd = []; model.forEach((o) => { o.updateMatrixWorld(true); o.traverse((m) => { if (m.isMesh) { const q = s.many(m.geometry, 70, 'white'); q.mesh.material = m.material; root.add(q.mesh); crowd.push(q); } }); }); const each = crowd.length / 2; for (let i = 0; i < 140; i++) { const wild = i < 112, x = wild ? rand.range(-4.85, -2.1) : rand.range(-2.0, 0.6), z = rand.range(-F + 0.12, F - 0.1), h = wild ? rand.range(0.45, 0.8) : rand.range(0.28, 0.42), g = i % 2; for (let k = 0; k < each; k++) crowd[g * each + k].turn(i >> 1, x, top(x, z) - 0.02, z, wild ? h : [h * 1.5, h, h * 1.5], new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6)); } crowd.forEach((q) => q.done()); for (const [x, z, r, k] of [[3.9, 0.7, 0.13, 1], [4.15, 0.85, 0.08, 2], [1.7, -0.9, 0.1, 3], [2.4, 1.1, 0.07, 4]]) root.add(s.blob(r, '#a5835f', { bump: 0.3, seed: k, seg: 3, tex: 'rock', at: [x, top(x, z) + 0.02, z] }));
  // The thunder cloud over the equator reaches 15 km; its top spreads out.
  const bumps = Array.from({ length: 34 }, (_, i) => { const u = i / 33, a = i * 2.4, r = 0.33 + 0.13 * Math.sin(i * 1.7); return { ball: [Math.cos(a) * r, 1.75 + u * 2.55, Math.sin(a) * r * 0.8], r: 0.39 + 0.08 * Math.sin(i * 2.9), melt: 0.07 }; }), shelf = Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, u = Math.sqrt(i / 20); return { ball: [0.45 + Math.cos(a) * u * 1.45, 4.42 + 0.1 * Math.sin(i * 1.3), Math.sin(a) * u * 0.62], r: [0.46, 0.22, 0.36], melt: 0.09 }; }), tower = s.sculpt([{ limb: [[0, 1.8, 0], [0, 4.3, 0]], r: [0.36, 0.42] }, ...bumps, ...shelf], '#f1f3f5', { cell: 0.075, melt: 0.08, rough: 1 }); tower.position.set(-3.55, 0, -0.35); root.add(tower); const rain = s.many(new THREE.BoxGeometry(0.008, 0.13, 0.008), 170, 'water', { plain: true, cast: false }), RN = Array.from({ length: 170 }, () => [rand.range(-4.2, -2.95), rand(), rand.range(-1, 0.75)]); root.add(rain.mesh); const sunny = s.group(s.ball(0.26, 'yellow', { glow: 0.9, cast: false }), s.glow('sun', 1.3, { opacity: 0.55 })); sunny.position.set(4.2, 4.6, -1.1); root.add(sunny);
  let way = journey(p.damp), key = p.damp; const xy = (i) => { const u = clamp(i, 0, way.length - 1.001), a = Math.floor(u), f = u - a; return way[a].map((v, k) => v + (way[a + 1][k] - v) * f); }, pos = (v, z = F + 0.12) => [v[0], SKY + v[1] * KM, z], pathLine = s.rope(way.length, 'muted', { r: 0.009, cast: false }); root.add(pathLine.bodies.mesh, pathLine.joints.mesh); const DN = 90, dots = s.many(new THREE.ConeGeometry(0.045, 0.14, 9), DN, 'white', { cast: false }), hot = s.tone('hot'), cold = s.tone('cold'); root.add(dots.mesh); const parcel = s.group(s.ball(0.15, 'accent', { glow: 0.25 }), s.glow('accent', 0.7, { opacity: 0.4 })); root.add(parcel);
  // The glass: its height is what the air could hold, the water what it has.
  const JX = 0.1, JZ = 2.75, tall = (g) => 0.05 + g * 0.043, glass = s.cyl(0.36, 1, 'glass', { open: true, opacity: 0.3, side: 'double', cast: false }), foot = s.cyl(0.42, 0.07, 'darkwood', { at: [JX, 0.035, JZ] }), rim = s.ring(0.36, 0.018, 'glass', { rot: [Math.PI / 2, 0, 0], opacity: 0.8 }), drink = s.cyl(0.345, 1, 'water', { opacity: 0.75, r: 0, cast: false }); root.add(glass, foot, rim, drink); s.label('could hold', () => root.visible && [JX + 0.36, 0.07 + tall(state[4]), JZ], { side: 'right', plain: true }); s.label('has', () => root.visible && state[4] - state[3] > 2.5 && [JX - 0.34, 0.07 + tall(state[3]) - 0.02, JZ], { side: 'left', tone: 'cold' });
  let state = xy((p.trip / 100) * 199), clock = 1; const run = runner(s, 'trip', 100, 3.2), on = (f) => () => root.visible && f(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), drawPath = () => pathLine.set(way.map((v) => pos(v))); drawPath(); for (const [n2, x] of [['equator', -4.1], ['15° north', -0.6], ['28° north', 3.2]]) s.label(n2, on(() => [x, 0.3, F + 0.03]), { side: 'bottom', plain: true });
  s.anchor('parcel', on(() => parcel.position)); s.anchor('jar', on(() => [JX + 0.3, 0.07 + tall(state[4]) * 0.5, JZ + 0.2])); s.anchor('dunes', on(() => [3.35, top(3.35, 0.9) + 0.03, 0.9])); s.anchor('tower', on(() => [-3.5, 3.6, 0.35])); s.anchor('forest', on(() => [-3.4, 1.35, 0.9])); s.anchor('return', on(() => [0.4, SKY + 0.08, F + 0.12]));
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); if (key !== p.damp) { key = p.damp; way = journey(p.damp); drawPath(); } state = xy((p.trip / 100) * (way.length - 1)); parcel.position.set(...pos(state, F + 0.14));
      for (let i = 0; i < DN; i++) { const u = ((i / DN + t * 0.012) % 1) * (way.length - 1), a = pos(xy(u)), b = pos(xy(Math.min(way.length - 1, u + 1))); v3.set(b[0] - a[0], b[1] - a[1], 0); if (v3.lengthSq() < 1e-7) { dots.hide(i); continue; } q4.setFromUnitVectors(UP, v3.normalize()); const w = xy(u); dots.turn(i, ...a, 1, q4).tint(i, c.copy(cold).lerp(hot, clamp((w[2] + 40) / 72, 0, 1))); } dots.done();
      RN.forEach((q, i) => { q[1] = (q[1] + dt * 1.1) % 1; const y0 = 1.0; rain.at(i, q[0], y0 + (1.75 - y0) * (1 - q[1]), q[2], 1); }); rain.done(); const hg = tall(state[4]), hd = tall(state[3]) - 0.02; glass.scale.y = hg; glass.position.set(JX, 0.07 + hg / 2, JZ); rim.position.set(JX, 0.07 + hg, JZ); drink.scale.y = Math.max(0.004, hd); drink.position.set(JX, 0.07 + hd / 2, JZ); sunny.children[1].scale.setScalar(1.25 + 0.08 * Math.sin(t));
      if ((clock += dt) < 0.12) return; clock = 0; const [, z, T, q, qs] = state; s.read('a', `${z < 0.4 ? 'Near the ground' : `${fmt(z, 1)} km up`}, ${fmt(T, 0)} °C`); s.read('b', q < 0.1 ? 'Almost none' : `${fmt(q, q < 3 ? 1 : 0)} g in each kilogram`); s.read('c', `${fmt(Math.min(100, (100 * q) / qs), 0)} %`);
    },
    chart(ctx, w, h, c2) {
      const m = way.length - 1, H2 = way.map((v, i) => [(100 * i) / m, Math.min(100, (100 * v[3]) / v[4])]), Q = way.map((v, i) => [(100 * i) / m, (v[3] / 22) * 100]), { mx, my } = plot(ctx, { x: 50, y: 14, w: w - 190, h: h - 42, xmax: 100, ymax: 105, c: c2, series: [{ data: H2, color: c2.cold, width: 2.6 }, { data: Q, color: c2.good, dash: [5, 4] }] }); label(ctx, '100 %', 44, my(100) + 4, { color: c2.muted, size: 11, align: 'right' }); label(ctx, '0', 44, my(0) + 4, { color: c2.muted, size: 11, align: 'right' }); for (const [x, n2] of w < 480 ? [[27, 'rising'], [74, 'sinking']] : [[6, 'sea'], [27, 'rising'], [51, 'high up'], [72, 'sinking'], [92, 'way back']]) label(ctx, n2, mx(x), h - 8, { color: c2.muted, size: 11, align: 'center' }); label(ctx, 'relative humidity', mx(100) + 10, my(78), { color: c2.cold, size: 11 }); label(ctx, 'grams of water', mx(100) + 10, my(52), { color: c2.good, size: 11 }); ctx.strokeStyle = c2.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.trip), my(105)); ctx.lineTo(mx(p.trip), my(0)); ctx.stroke();
    },
  };
}
