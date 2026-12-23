// Power without fire. Four scenes: a wind turbine in its stream of air (momentum theory with Betz's limit, and the power
// curve of a real machine), a dam, a lake on a mountain that stores electricity as lifted water, and a town that has to
// get through a day with sun, wind and a store of batteries.
import { fmt, clamp, plot, label } from '../kit.js';
import { windTurbine, dam, house, tower, tree, lamp } from '../sim/props.js';
import { dress } from '../sim/surfaces.js';

const D0 = { speed: 9, across: 160, brake: 33, level: 85, flow: 60, high: 400, way: 'run', full: 80, hour: 13, panels: 40, mills: 2, store: 60 };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export default {
  id: 'clean-power',
  label: 'A wind turbine on a green hill; coloured specks show how the air slows down and spreads out as it passes the blades',
  shadow: 7,
  views: {
    home: { from: [-5.6, 3.9, 10.4], at: [0.15, 2.2, 0] },
    rotor: { from: [-5.4, 3.6, 4.4], at: [-0.1, 2.75, 0] },
    behind: { from: [-3.2, 3.8, 11.2], at: [0.6, 2.3, 0] },
    dam: { from: [2.7, 4.0, 9.6], at: [0.0, 1.6, 0.2] },
    wheel: { from: [2.4, 1.6, 4.6], at: [1.05, 0.65, 0.8] },
    lake: { from: [0.8, 4.6, 12.0], at: [0.05, 2.05, 0] },
    engine: { from: [1.3, 1.9, 6.2], at: [0.75, 0.95, 1.4] },
    town: { from: [0.9, 5.7, 11.4], at: [0, 1.15, 0.1] },
    street: { from: [0.2, 2.6, 7.2], at: [-0.6, 0.9, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'turbine', options: [{ value: 'turbine', label: 'Wind turbine', view: 'home' }, { value: 'dam', label: 'Dam' }, { value: 'lake', label: 'Mountain lake' }, { value: 'town', label: 'A town for a day' }] },
    speed: { label: 'Wind', min: 0, max: 30, step: 0.5, value: D0.speed, unit: 'm/s', digits: 1, when: (p) => p.mode === 'turbine' },
    across: { label: 'Width of the rotor', min: 40, max: 220, step: 5, value: D0.across, unit: 'm', when: (p) => p.mode === 'turbine' },
    brake: { label: 'The blades slow the wind by', min: 0, max: 45, step: 1, value: D0.brake, unit: '%', when: (p) => p.mode === 'turbine' },
    level: { label: 'Water in the lake', min: 0, max: 100, step: 1, value: D0.level, unit: '%', when: (p) => p.mode === 'dam' },
    flow: { label: 'Water through the pipe', min: 0, max: 100, step: 1, value: D0.flow, unit: 'm³/s', when: (p) => p.mode === 'dam' },
    way: { label: 'The machine is', value: 'run', options: [{ value: 'pump', label: 'Pumping up' }, { value: 'rest', label: 'Resting' }, { value: 'run', label: 'Making electricity' }], when: (p) => p.mode === 'lake' },
    full: { label: 'Upper lake', min: 0, max: 100, step: 1, value: D0.full, unit: '% full', when: (p) => p.mode === 'lake' },
    high: { label: 'Height of the upper lake', min: 100, max: 600, step: 10, value: D0.high, unit: 'm', when: (p) => p.mode === 'lake' },
    hour: { label: 'Time of day', min: 0, max: 24, step: 0.25, value: D0.hour, format: (v) => `${String(Math.floor(v) % 24).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`, when: (p) => p.mode === 'town' },
    panels: { label: 'Solar panels', min: 0, max: 80, step: 1, value: D0.panels, unit: 'MW', when: (p) => p.mode === 'town' },
    mills: { label: 'Wind turbines', min: 0, max: 5, step: 1, value: D0.mills, when: (p) => p.mode === 'town' },
    store: { label: 'Battery store', min: 0, max: 240, step: 5, value: D0.store, unit: 'MWh', when: (p) => p.mode === 'town' },
  },
  actions: { best: { label: 'Best braking', primary: true }, gust: 'Double the wind', pump: 'Pump the lake full', run: 'Let the water down', day: 'Let a day pass', reset: 'Reset' },
  readouts: { a: { turbine: 'Wind in the circle', dam: 'The water falls', lake: 'Now', town: 'Right now' }, b: { turbine: 'Electricity', dam: 'Electricity', lake: 'Stored', town: 'Store' }, c: { turbine: 'Enough for', dam: 'Enough for', lake: 'Comes back', town: 'Result' } },
  notes: {
    blade: { title: 'A blade is a wing', text: 'Air flows faster along its curved side and pulls it round, as it lifts the wing of a plane. It is not just pushed.' },
    before: { title: 'Wind on its way in', text: 'Blue specks are fast. Watch how the stream of air slows down before it even reaches the blades.' },
    after: { title: 'Wind that has worked', text: 'Slower air needs more room, so the stream gets wider. The rest of its energy moves on with it.' },
    wall: { title: 'The wall', text: 'It is thick at the bottom because water presses harder the deeper it is.' },
    wheel: { title: 'Turbine and generator', text: 'The falling water turns the golden wheel. The shaft turns the generator above it.' },
    upper: { title: 'A full battery made of water', text: 'Six million cubic metres. The higher the lake, the more each litre is worth.' },
    machine: { title: 'One machine, two jobs', text: 'Turned by water it makes electricity. Fed with electricity it runs backwards and pumps the water up.' },
    field: { title: 'Solar panels', text: 'They give most around noon and nothing at night. How a cell works is shown on the page about semiconductors.' },
    batteries: { title: 'Battery containers', text: 'Green bars show how full they are. They charge when sun and wind give more than the town needs.' },
  },
  anchors: ['rotorTip', 'lakeTop', 'pipe', 'lower', 'windows', 'mill', 'wires'],
  chart: { height: 132, label: 'Power of the turbine against wind speed, of a dam against height, energy in a lake, or supply and demand through a day' },

  build(s) {
    const { p } = s, scenes = { turbine: turbine(s), dam: barrage(s), lake: lake(s), town: town(s) }, bright = [s.key.intensity, s.hemi.intensity, s.scene.environmentIntensity], sky = s.scene.background?.clone?.(), dusk = s.tone('#141a2c');
    // Daylight for the town: 1 at noon, 0 in the middle of the night.
    const daylight = (k) => { s.key.intensity = bright[0] * (0.14 + 0.86 * k); s.hemi.intensity = bright[1] * (0.34 + 0.66 * k); s.scene.environmentIntensity = bright[2] * (0.3 + 0.7 * k); if (sky?.isColor) s.scene.background.copy(dusk).lerp(sky, k); };
    s.ground(-0.02);
    const go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.());
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; daylight(1); } },
      act: { best() { stop(); go('turbine'); s.set('brake', 33); }, gust() { stop(); go('turbine'); scenes.turbine.play(); }, pump() { stop(); go('lake'); s.set('way', 'pump'); }, run() { stop(); go('lake'); s.set('way', 'run'); }, day() { stop(); go('town'); scenes.town.play(); }, reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); } },
      update(dt, t) { scenes[p.mode].update(dt, t, daylight); },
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

/**
 * Water lying on a block of land: a skin whose height is level(x, z), and its cut faces from the land up to it.
 * tint(x, z) → colour of the skin, sides: [colour at the top, colour at the bottom]. .fit(level, tint) after changes.
 */
function cover(s, block, w, d, { tex = 'snow', sides = ['#5fa3bf', '#2f6f8f'], rough = 0.14, opacity = 0.84 } = {}) {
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


/** Trees as one crowd: spots [[x, y, z, height], …]. */
function grove(s, root, spots, kind = 'round', seed = 2) {
  const model = tree(Object.create(s, { low: { value: true } }), { h: 1, seed, kind }), parts = [], q = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0); model.traverse((o) => { if (o.isMesh) { const m = s.many(o.geometry, spots.length, 'white'); m.mesh.material = o.material; root.add(m.mesh); parts.push(m); } });
  spots.forEach(([x, y, z, h], i) => parts.forEach((m) => m.turn(i, x, y, z, h, q.setFromAxisAngle(up, i * 2.4)))); parts.forEach((m) => m.done()); return parts;
}

/** Steel mast for power lines, h high, arms along z. */
function pylon(s, h) {
  const g = s.group(), bar = (a, b, r = 0.012) => { const v = new s.THREE.Vector3(...b).sub(new s.THREE.Vector3(...a)), l = v.length(), m = s.mesh(new s.THREE.CylinderGeometry(r * h, r * h, l, 5), 'zinc'); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(new s.THREE.Vector3(0, 1, 0), v.normalize()); g.add(m); };
  for (const x of [-1, 1]) for (const z of [-1, 1]) bar([x * 0.13 * h, 0, z * 0.13 * h], [x * 0.025 * h, h, z * 0.025 * h]); for (const [y, w] of [[0.66, 0.34], [0.82, 0.28], [0.96, 0.2]]) { bar([0, y * h, -w * h], [0, y * h, w * h], 0.013); bar([0, (y + 0.06) * h, 0], [0, y * h, w * h], 0.008); bar([0, (y + 0.06) * h, 0], [0, y * h, -w * h], 0.008); } for (let i = 0; i < 4; i++) { const y0 = i * 0.2 * h, y1 = (i + 1) * 0.2 * h, a = 0.13 - 0.105 * (y0 / h), b = 0.13 - 0.105 * (y1 / h); for (const z of [-1, 1]) { bar([-a * h, y0, z * a * h], [b * h, y1, z * b * h], 0.007); bar([a * h, y0, z * a * h], [-b * h, y1, z * b * h], 0.007); } }
  g.tips = [0.34, -0.34].map((w) => [0, 0.66 * h, w * h]); return g;
}

// ---------- a wind turbine ----------

// One scene unit is 60 m. Air 1.225 kg/m³. a: part by which the air is slowed at the rotor; far behind it is slowed by 2a.
const M60 = 1 / 60, RHO = 1.225, share = (a) => 4 * a * (1 - a) ** 2, MACHINE = 0.8, wattsPerArea = 400;
const inWind = (v, D) => 0.5 * RHO * Math.PI * (D / 2) ** 2 * v ** 3; // W in the air that crosses the circle of the blades
/** Electric power of the machine (W): 80 % of what theory allows, not below 3 m/s, never above its rating, off in a storm above 25 m/s. */
const power = (v, D, a) => (v < 3 || v > 25 ? 0 : Math.min(inWind(v, D) * share(a) * MACHINE, wattsPerArea * Math.PI * (D / 2) ** 2));

function turbine(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), hill = noise(s.rng(17)), W = 10, D = 4;
  const block = land(s, { nx: 130, nz: 52, w: W, d: D, floor: 0, layers: [[0.35, '#7d5c3e'], [0, '#94836d']], tex: 'grass', size: 1.1 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh); const top = (x, z) => 0.5 + 0.34 * Math.exp(-((x / 2.4) ** 2 + (z / 1.9) ** 2)) + 0.12 * (hill(x * 0.6, z * 0.6) - 0.5), tones = ['grass', '#a9b05a', '#8fae5c', '#c7b566', 'leaf'].map((k) => s.tone(k)), c = new THREE.Color();
  for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), f = Math.floor((x + 5 + 0.35 * z) / 1.45), g = Math.floor((z + 2) / 1.35), edge = Math.min(((x + 5 + 0.35 * z) / 1.45) % 1, ((z + 2) / 1.35) % 1); H[k] = top(x, z); c.copy(tones[(f * 3 + g * 5 + 25) % 5]).lerp(tones[4], edge < 0.05 ? 0.8 : 0.15 * hill(x * 3, z * 3)); if (Math.hypot(x, z) < 0.95) c.lerp(tones[0], 0.8); c.toArray(C, k * 3); } block.draw();
  const spots = []; for (let i = 0; i < 46; i++) { const x = rand.range(-4.8, 4.8), z = rand.pick([-1.75, -1.55, 1.75, -0.4]) + rand.gauss() * 0.08; if (Math.abs(x) > 1.1 && Math.abs(z) < 1.9) spots.push([x, top(x, z) - 0.01, z, rand.range(0.2, 0.34)]); } grove(s, root, spots); for (const [x, z, a] of [[2.6, 0.95, 0.3], [2.95, 0.7, -0.4], [2.25, 0.6, 0.1], [-3.4, 0.9, 0.2]]) { const o = house(s, { w: 0.24, h: 0.13, d: 0.18 }); o.position.set(x, top(x, z) - 0.01, z); o.rotation.y = a; root.add(o); }
  const mill = windTurbine(s, { h: 1 }); mill.rotation.y = -Math.PI / 2; root.add(mill); const Y0 = top(0, 0) - 0.02;
  // The stream of air that meets the rotor: its speed on the way (flat rotor in an even wind) and its width, so that no air gets lost.
  const N = s.low ? 420 : 760, air = s.many(new THREE.IcosahedronGeometry(0.03, 1), N, 'white', { cast: false, rough: 0.6 }), PA = Array.from({ length: N }, () => ({ x: rand.range(-4.9, 4.9), r: Math.sqrt(rand()), a: rand() * 6.283, out: rand() })), fast = s.tone('#2f6fb3'), slow = s.tone('#e08a2e'); root.add(air.mesh); const hoops = [-4.2, -2.1, 0.45, 2.3, 4.3].map((x) => { const m = s.ring(1, 0.011, 'physics', { rot: [0, Math.PI / 2, 0], opacity: 0.75, cast: false }); m.position.x = x; root.add(m); return { m, x }; }), skinL = s.rope(60, 'physics', { r: 0.008, cast: false }), skinH = s.rope(60, 'physics', { r: 0.008, cast: false }); for (const r of [skinL, skinH]) root.add(r.bodies.mesh, r.joints.mesh); const arrows = [-3.7, 3.7].map(() => { const a = s.arrow('accent', { r: 0.055 }); root.add(a); return a; });
  let R = 1, hub = 1, turn = 0, pitch = 0, clock = 1; const on = (f) => () => root.visible && f(), ia = () => (p.speed > 25 || p.speed < 3 ? 0.01 : p.brake / 100), u = (x) => 1 - ia() * (1 + x / Math.sqrt(R * R + x * x)), wide = (x) => R * Math.sqrt((1 - ia()) / Math.max(0.05, u(x))), cy = () => Y0 + hub;
  s.anchor('blade', on(() => [-0.1, cy() + R * 0.6 * Math.cos(turn % 2.094), R * 0.6 * Math.sin(turn % 2.094)])); s.anchor('rotorTip', on(() => [0, cy() + R * 0.98, 0.05])); s.anchor('before', on(() => [-3.0, cy() + 0.1, 0.4])); s.anchor('after', on(() => [3.1, cy() + 0.1, 0.4]));
  const gust = runner(s, 'speed', 10, 0.8, 5);
  const tags = arrows.map((a) => s.label('', on(() => a.visible && a.tip), { side: 'top', plain: true }));
  return {
    root, play: () => gust.play(), stop: () => gust.stop(),
    update(dt) {
      gust.tick(dt);
      hub = (p.across * M60) / 1.2; R = (p.across * M60) / 2; mill.scale.setScalar(hub); mill.position.set(0, Y0, 0); const v = p.speed, off = v > 25 || v < 3, tip = off ? 0.6 : Math.min(85, 8 * v), P = power(v, p.across, p.brake / 100); turn += (tip / (p.across / 2)) * dt * 1.0; mill.spin(turn); pitch += ((v > 25 ? 1.45 : v > 12 && P >= wattsPerArea * Math.PI * (p.across / 2) ** 2 * 0.999 ? 0.32 : 0) - pitch) * Math.min(1, dt * 2); mill.pitch(pitch);
      PA.forEach((q, i) => { const f = q.out < 0.3 ? 1.18 + 0.7 * ((q.out * 97) % 1) : 0, s1 = f ? 1 : u(q.x); q.x += s1 * v * dt * 0.16; if (q.x > 4.95) { q.x = -4.95; q.r = Math.sqrt(rand()); q.a = rand() * 6.283; } const r = f ? wide(q.x) * f : q.r * wide(q.x), y = cy() + r * Math.cos(q.a), z = r * Math.sin(q.a); if (y < block.at(q.x, z) + 0.04 || Math.abs(z) > 2.6) { air.hide(i); return; } const e = Math.min(1, (4.95 - Math.abs(q.x)) * 3); air.at(i, q.x, y, z, e * (f ? 0.7 : 1)).tint(i, c.copy(fast).lerp(slow, f ? 0 : clamp((1 - s1) / 0.75, 0, 1))); }); air.done();
      const xs = Array.from({ length: 61 }, (_, i) => -4.95 + i * 0.165); skinH.set(xs.map((x) => [x, cy() + wide(x), 0])); skinL.set(xs.map((x) => [x, Math.max(block.at(x, 0) + 0.02, cy() - wide(x)), 0])); for (const q of hoops) { const w = wide(q.x); q.m.position.y = cy(); q.m.scale.set(w, w, 1); q.m.visible = cy() - w > top(q.x, 0) - 0.25; }
      const s0 = 1.5 / 14, l0 = Math.min(2.2, v * s0), l1 = Math.min(2.2, v * s0 * u(3.7)); arrows[0].set([-4.7, cy(), 0.0], [-4.7 + Math.max(0.001, l0), cy(), 0.0]); arrows[1].set([2.7, cy(), 0.0], [2.7 + Math.max(0.001, l1), cy(), 0.0]);
      if ((clock += dt) < 0.12) return; clock = 0; tags[0].set(`${fmt(v, 1)} m/s`); tags[1].set(`${fmt(v * u(3.7), 1)} m/s`); const W0 = inWind(v, p.across), f = (q) => (q < 1e6 ? `${fmt(q / 1e3, 0)} kW` : `${fmt(q / 1e6, 1)} MW`); s.read('a', `${f(W0)}`); s.read('b', `${f(P)}${v > 25 ? ' (storm: switched off)' : v < 3 ? ' (too little wind)' : P >= wattsPerArea * Math.PI * (p.across / 2) ** 2 * 0.999 ? ' (full power)' : ''}`); s.read('c', P > 0 ? `About ${Number((P / 400).toPrecision(2)).toLocaleString('en-US')} homes` : 'Nothing: it stands still');
    },
    chart(ctx, w, h, c2) {
      const D1 = p.across, a = p.brake / 100, full = (wattsPerArea * Math.PI * (D1 / 2) ** 2) / 1e6, ymax = full * 1.35, half = w * 0.52, L = (f, m) => Array.from({ length: 121 }, (_, i) => [i / 4, f(i / 4) / 1e6]).filter((q) => q[1] <= m), A = plot(ctx, { x: 44, y: 16, w: half - 62, h: h - 44, xmax: 30, ymax, c: c2, series: [{ data: L((v) => inWind(v, D1), ymax), color: c2.muted, dash: [4, 4] }, { data: L((v) => power(v, D1, a), ymax * 2), color: c2.accent, width: 2.6 }] }); label(ctx, `power (MW)`, 48, 12, { color: c2.muted, size: 11 }); label(ctx, `${fmt(full, 1)}`, 38, A.my(full) + 4, { color: c2.muted, size: 11, align: 'right' }); for (const k of w < 480 ? [0, 10, 30] : [0, 10, 20, 30]) label(ctx, k === 30 ? '30 m/s' : `${k}`, A.mx(k), h - 10, { color: c2.muted, size: 11, align: k === 30 ? 'right' : 'center' }); ctx.fillStyle = c2.accent; ctx.beginPath(); ctx.arc(A.mx(p.speed), A.my(power(p.speed, D1, a) / 1e6), 5, 0, 7); ctx.fill();
      const B = plot(ctx, { x: half + 44, y: 16, w: w - half - 64, h: h - 44, xmax: 50, ymax: 70, c: c2, series: [{ data: [[0, 59.3], [50, 59.3]], color: c2.muted, dash: [4, 4], width: 1.4 }, { data: Array.from({ length: 51 }, (_, i) => [i, share(i / 100) * 100]), color: c2.hot, width: 2.6 }] }); label(ctx, w < 480 ? 'share caught (%)' : 'share of the wind energy caught (%)', half + 48, 12, { color: c2.muted, size: 11 }); label(ctx, '59', half + 38, B.my(59.3) + 4, { color: c2.muted, size: 11, align: 'right' }); for (const k of w < 480 ? [0, 50] : [0, 33, 50]) label(ctx, k === 50 ? '50 %' : k ? `${k}` : w < 480 ? '0' : 'slowed by 0', B.mx(k), h - 10, { color: c2.muted, size: 11, align: k === 50 ? 'right' : k ? 'center' : 'left' }); ctx.fillStyle = c2.hot; ctx.beginPath(); ctx.arc(B.mx(p.brake), B.my(share(a) * 100), 5, 0, 7); ctx.fill();
    },
  };
}

// ---------- a dam ----------

// The wall of the model stands for one of 100 m; full lake: 90 m of water above the turbine.
const headOf = (level) => 20 + 70 * (level / 100), hydro = (q, h, eta = 0.9) => 1000 * 9.81 * q * h * eta;

function barrage(s) {
  const { p, THREE } = s, root = s.add(s.group()), model = dam(s, { h: 2.6, w: 3.2, lake: 3.6 }), rand = s.rng(8); model.position.set(-0.55, 0.72, -0.1); root.add(model); const way = new THREE.CatmullRomCurve3(model.pipe.map((v) => new THREE.Vector3(...v)), false, 'catmullrom', 0.4), N = 90, drops = s.many('ball', N, 'sky', { r: 0.034, cast: false }), DR = Array.from({ length: N }, (_, i) => [i / N, rand.gauss() * 0.03, rand.gauss() * 0.03]); root.add(drops.mesh); let a = 0, clock = 1; const v = new THREE.Vector3(), on = (f) => () => root.visible && f(), P0 = (u) => way.getPointAt(u, v).add(model.position);
  const push = Array.from({ length: 5 }, () => { const g = s.arrow('physics', { r: 0.034 }); root.add(g); return g; }), size = 1.3, mast = pylon(s, 1.5); mast.position.set(2.42, 0.7, -1.28); root.add(mast); const wire = mast.tips.map(() => { const r = s.rope(14, 'black', { r: 0.007, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }); wire.forEach((r, k) => r.set(Array.from({ length: 15 }, (_, i) => { const u = i / 14; return [1.98 + (2.42 - 1.98) * u, 1.0 + (0.7 + mast.tips[k][1] - 1.0) * u - 0.05 * Math.sin(Math.PI * u), -0.82 + (mast.tips[k][2] - 0.46) * u]; })));
  s.anchor('wall', on(() => [-0.35, 2.4, 1.52])); s.anchor('wheel', on(() => [model.position.x + 2.0 * size, model.position.y + 0.3, 1.45])); s.anchor('lakeTop', on(() => [-2.9, model.position.y + model.surface, 1.0])); s.anchor('pipe', on(() => { const q = P0(0.45); return [q.x, q.y, q.z + 0.1]; }));
  return {
    root,
    update(dt) {
      model.level(p.level / 100); a += dt * (p.flow > 0 ? 2 + p.flow * 0.07 : 0); model.spin(a); const fast = 0.1 + 0.0034 * p.flow; DR.forEach((q, i) => { q[0] = (q[0] + dt * fast * (p.flow > 0 ? 1 : 0)) % 1; if (i / N > p.flow / 100 + 0.02 || p.flow < 1) { drops.hide(i); return; } const c = P0(q[0]); drops.at(i, c.x + q[1] * 0.4, c.y + q[1], c.z + 0.02 + q[2], 1); }); drops.done();
      const top = model.position.y + model.surface, x = model.position.x - 0.2 * size - 0.03; push.forEach((g, i) => { const y = model.position.y + 0.12 + i * 0.5, d = Math.max(0, top - y); g.set([x - d * 0.42, y, 1.58], [x, y, 1.58]); if (d < 0.08) g.visible = false; });
      if ((clock += dt) < 0.12) return; clock = 0; const H = headOf(p.level), P = hydro(p.flow, H); s.read('a', `${fmt(H, 0)} m`); s.read('b', `${fmt(P / 1e6, 0)} MW`); s.read('c', P > 0 ? `About ${Number((P / 400).toPrecision(2)).toLocaleString('en-US')} homes` : 'Nothing: the gate is shut');
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 50, y: 16, w: w - 80, h: h - 44, xmax: 100, ymax: 90, c, series: [{ data: [[0, hydro(100, 20) / 1e6], [100, hydro(100, 90) / 1e6]], color: c.muted, dash: [4, 4] }, { data: [[0, hydro(p.flow, 20) / 1e6], [100, hydro(p.flow, 90) / 1e6]], color: c.accent, width: 2.6 }] }); label(ctx, 'electric power (MW)', 56, 13, { color: c.muted, size: 11 }); for (const k of [0, 40, 80]) label(ctx, `${k}`, 44, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'lake empty', mx(0), h - 10, { color: c.muted, size: 11 }); label(ctx, 'lake full', mx(100), h - 10, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'with 100 m³/s', mx(74), my(hydro(100, 72) / 1e6) - 8, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.level), my(hydro(p.flow, headOf(p.level)) / 1e6), 5, 0, 7); ctx.fill();
    },
  };
}

// ---------- a lake on a mountain ----------

// Six million cubic metres of water and 400 m³ a second, about the size of Dinorwig in Wales. Losses: a tenth on the way down, an eighth on the way up.
const LAKE_V = 6e6, LAKE_Q = 400, DOWN = 0.9, UP = 0.875, stored = (h, full) => (1000 * 9.81 * LAKE_V * (full / 100) * h * DOWN) / 3.6e12; // GWh of electricity that can come back

function lake(s) {
  const { p, THREE } = s, root = s.add(s.group()), hill = noise(s.rng(21)), rand = s.rng(12), W = 10, D = 3.4, F = D / 2, LOW = 1.12;
  const block = land(s, { nx: 140, nz: 48, w: W, d: D, floor: 0, layers: [[0, '#8d847a']], tex: 'rock', size: 1.7 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh); const upper = cover(s, block, W, D); root.add(upper); const rise = () => p.high * 0.0052, basin = (x, z, cx, cz, a, b) => smooth(1.05, 0.72, Math.hypot((x - cx) / a, (z - cz) / b));
  const shape = (x, z) => { const up = smooth(0.7, -1.7, x + 0.25 * Math.sin(z * 1.5)), y = LOW + rise() * up + 0.3 * up * (1 - up) * 4 * (hill(x * 1.4, z * 1.4) - 0.5) + 0.07 * (hill(x * 2.5, z * 2.5) - 0.5); return y - 0.62 * basin(x, z, -3.35, 0.75, 1.45, 1.7) - 0.55 * basin(x, z, 3.35, 0.75, 1.5, 1.7) + 0.09 * smooth(0.25, 0, Math.abs(Math.hypot((x + 3.35) / 1.45, (z - 0.75) / 1.7) - 1.05)); };
  const COL = ['grass', 'leaf', '#9a9187'].map((k) => s.tone(k)), c = new THREE.Color(), PT = Array.from({ length: 90 }, () => [rand.range(-4.8, 4.8), rand.range(-1.6, 1.55), rand.range(0.22, 0.42)]), wood = grove(s, root, PT.map(([x, z, h]) => [x, 0, z, h]), 'pine', 3), q4 = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
  // Shaft, machine cave and tunnel, laid open in the front face.
  const shaft = s.group(); root.add(shaft); const shoal = s.tone('#5aa6c4'), depth = s.tone('deep'); let pipe = null, way = null, spun = 0, clock = 1, key = '', wet = ''; const cave = s.group(s.box(1.15, 0.95, 0.1, '#3c3733', { at: [0, 0, -0.03], r: 0.06 }), s.cyl(0.2, 0.26, 'accent', { at: [0, 0.2, 0.12] }), s.cyl(0.21, 0.03, 'iron', { at: [0, 0.345, 0.12] }), s.cyl(0.035, 0.42, 'steel', { at: [0, -0.02, 0.12] })); cave.position.set(0.75, 0.62, F); root.add(cave); const casing = s.ring(0.2, 0.075, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, -0.22, 0.12] }), wheel = s.group(); for (let i = 0; i < 9; i++) wheel.add(s.box(0.13, 0.13, 0.02, 'gold', { at: [0.075 * Math.cos(i * 0.698), 0, 0.075 * Math.sin(i * 0.698)], rot: [0, -i * 0.698 + 0.5, 0.25], r: 0 })); wheel.position.set(0, -0.22, 0.12); cave.add(casing, wheel);
  const N = 70, drops = s.many('ball', N, 'sky', { r: 0.042, cast: false }), masts = [1.9, 4.45].map((x) => { const g = pylon(s, 1.35); g.position.set(x, 0, -1.2); root.add(g); return g; }), lines = [0, 1].map(() => { const r = s.rope(40, 'black', { r: 0.007, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), sparks = s.many('ball', 14, 'yellow', { r: 0.045, cast: false, plain: true }), cable = s.rope(3, 'black', { r: 0.014, cast: false }); root.add(drops.mesh, sparks.mesh, cable.bodies.mesh, cable.joints.mesh); let wires = [];
  const measure = s.arrow('ink', { r: 0.014 }), measure2 = s.arrow('ink', { r: 0.014 }); root.add(measure, measure2); const on = (f) => () => root.visible && f(), topLevel = () => LOW + rise() - 0.5 + 0.44 * (p.full / 100), lowLevel = () => LOW - 0.06 - 0.36 * (p.full / 100); const tag = s.label('', on(() => [-1.35, (topLevel() + lowLevel()) / 2, F + 0.12]), { side: 'left', plain: true });
  s.anchor('upper', on(() => [-3.3, topLevel() + 0.02, 0.8])); s.anchor('lower', on(() => [3.4, lowLevel() + 0.02, 0.8])); s.anchor('machine', on(() => [0.95, 0.8, F + 0.2])); s.anchor('wires', on(() => wires.length && wires[Math.floor(wires.length * 0.6)]));
  const draw = () => {
    for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), g = hill(x * 2, z * 2 + 7); H[k] = shape(x, z); const sl = Math.abs(shape(x + 0.05, z) - H[k]) / 0.05; c.copy(COL[0]).lerp(COL[1], 0.7 * g).lerp(COL[2], smooth(1.0, 1.9, sl + 0.4 * g)); if (basin(x, z, -3.35, 0.75, 1.45, 1.7) > 0.3 || basin(x, z, 3.35, 0.75, 1.5, 1.7) > 0.3) c.copy(COL[2]).multiplyScalar(0.9); c.toArray(C, k * 3); } block.draw();
    PT.forEach(([x, z, h], i) => { const y = block.at(x, z), bad = Math.hypot((x + 3.35) / 1.45, (z - 0.75) / 1.7) < 1.25 || Math.hypot((x - 3.35) / 1.5, (z - 0.75) / 1.7) < 1.15 || z > 1.4; wood.forEach((m) => (bad ? m.hide(i) : m.turn(i, x, y - 0.02, z, h, q4.setFromAxisAngle(UPV, i)))); }); wood.forEach((m) => m.done()); masts.forEach((g) => { g.position.y = block.at(g.position.x, g.position.z) - 0.02; });
    if (pipe) { shaft.remove(pipe); pipe.geometry.dispose(); } const y1 = LOW + rise() - 0.62, pts = [[-2.35, y1 + 0.02, F], [-1.55, y1 - 0.08, F], [-1.05, y1 - 0.45, F], [-0.35, 0.62 + (y1 - 0.62) * 0.14, F], [0.15, 0.4, F], [0.75, 0.4, F], [1.5, 0.4, F], [2.15, 0.52, F], [2.6, 0.6, F]].map((v) => new THREE.Vector3(...v)); way = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35); pipe = s.mesh(new THREE.TubeGeometry(way, 90, 0.085, 14), 'steel', { cast: false }); pipe.position.z = -0.03; shaft.add(pipe);
    const A = [0.75, block.at(0.75, -0.2) + 0.02, -0.2]; wires = []; const tip = (g, k) => [g.position.x + g.tips[k][0], g.position.y + g.tips[k][1], g.position.z + g.tips[k][2]], span = (a, b, m, sag) => Array.from({ length: m + 1 }, (_, i) => { const u = i / m; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u]; }); lines.forEach((r, k) => { const L = [...span(A, tip(masts[0], k), 10, 0.05), ...span(tip(masts[0], k), tip(masts[1], k), 18, 0.2)]; r.set(L); if (!k) wires = L; }); cable.set([[0.75, 1.05, F + 0.03], [0.75, block.at(0.75, F) + 0.02, F], A]);
  };
  return {
    root,
    update(dt, t) {
      const dir = p.way === 'run' && p.full > 0 ? -1 : p.way === 'pump' && p.full < 100 ? 1 : 0; if (dir) s.set('full', clamp(p.full + dir * dt * 3.2, 0, 100)); // one second is about eight minutes
      const k = `${p.high}`; if (k !== key) { key = k; draw(); wet = ''; } const w = `${key}|${Math.round(p.full * 2)}`; if (w !== wet) { wet = w; const a = topLevel(), b = lowLevel(); upper.fit((x) => (x < 0 ? (x < -1.75 ? a : -5) : x > 1.7 ? b : -5), (_, __, deep) => c.copy(shoal).lerp(depth, clamp(deep * 1.1, 0, 0.7))); }
      spun += dir * dt * -7; wheel.rotation.y = spun; for (let i = 0; i < N; i++) { const u = (((i / N) - dir * t * 0.13) % 1 + 1) % 1; if (!dir) { drops.hide(i); continue; } const v = way.getPointAt(u); drops.at(i, v.x + 0.02 * Math.sin(i * 5), v.y + 0.03 * Math.sin(i * 3), v.z + 0.075, 1); } drops.done(); for (let i = 0; i < 14; i++) { if (!dir || !wires.length) { sparks.hide(i); continue; } const u = (((i / 14) - dir * t * 0.2) % 1 + 1) % 1, v = wires[Math.round(u * (wires.length - 1))]; sparks.at(i, v[0], v[1], v[2], 1); } sparks.done();
      const m0 = lowLevel(), m1 = topLevel(), xm = -1.35, mid = (m0 + m1) / 2; measure.set([xm, mid, F + 0.12], [xm, m1, F + 0.12]); measure2.set([xm, mid, F + 0.12], [xm, m0, F + 0.12]);
      if ((clock += dt) < 0.12) return; clock = 0; tag.set(`${fmt(p.high, 0)} m`); const P = (1000 * 9.81 * LAKE_Q * p.high) / 1e9; s.read('a', dir < 0 ? `Giving ${fmt(P * DOWN, 1)} million kW` : dir > 0 ? `Taking ${fmt(P / UP, 1)} million kW` : p.way === 'rest' ? 'Waiting' : p.full > 50 ? 'The upper lake is full' : 'The upper lake is empty'); s.read('b', `${fmt(stored(p.high, p.full), 1)} million kWh`); s.read('c', `${fmt(100 * DOWN * UP, 0)} of 100 kWh put in`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 50, y: 16, w: w - 190, h: h - 44, xmin: 0, xmax: 600, ymax: 10, c, series: [{ data: [[0, 0], [600, stored(600, 100)]], color: c.muted, dash: [4, 4] }, { data: [[0, 0], [600, stored(600, p.full)]], color: c.cold, width: 2.6 }] }); label(ctx, 'energy in the lake (million kWh)', 56, 13, { color: c.muted, size: 11 }); for (const k of [0, 5, 10]) label(ctx, `${k}`, 44, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const k of [0, 200, 400, 600]) label(ctx, `${k} m`, mx(k), h - 10, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'full lake', mx(600) + 8, my(stored(600, 100)) + 4, { color: c.muted, size: 11 }); label(ctx, `${fmt(p.full, 0)} % full`, mx(600) + 8, my(stored(600, p.full)) + 14, { color: c.cold, size: 11 }); ctx.fillStyle = c.cold; ctx.beginPath(); ctx.arc(mx(p.high), my(stored(p.high, p.full)), 5, 0, 7); ctx.fill();
    },
  };
}

// ---------- a town for a day ----------

// A town of about 25,000 people: demand in MW for every hour, a clear day in spring, and a wind that is stronger at night.
const NEED = [9, 8.4, 8.1, 8, 8.4, 9.6, 12, 14.6, 15.2, 14.6, 14, 14, 14.2, 13.8, 13.4, 13.6, 14.6, 16.6, 18.6, 19.4, 18.4, 16, 13, 10.6, 9], BREEZE = [0.42, 0.45, 0.46, 0.44, 0.4, 0.34, 0.28, 0.22, 0.17, 0.15, 0.16, 0.2, 0.25, 0.29, 0.32, 0.33, 0.31, 0.27, 0.25, 0.26, 0.3, 0.34, 0.38, 0.4, 0.42], along = (L, h) => { const i = Math.min(23, Math.floor(h)), f = h - i; return L[i] * (1 - f) + L[i + 1] * f; }, sunAt = (h) => (h > 6 && h < 19 ? Math.sin(((h - 6) / 13) * Math.PI) ** 1.35 : 0), MILL = 4; // MW of one turbine
/** A whole day in steps of a quarter of an hour. The store starts with what the day before has left in it. */
function plan({ panels, mills, store }) {
  let left = store * 0.5, out = []; for (let round = 0; round < 3; round++) { out = []; for (let i = 0; i <= 96; i++) { const h = i / 4, sun = panels * 0.8 * sunAt(h), wind = mills * MILL * along(BREEZE, h), need = along(NEED, h), extra = sun + wind - need, dt = 0.25; let give = 0, lost = 0, dark = 0; if (extra >= 0) { const room = (store - left) / 0.95 / dt, take = Math.min(extra, room); left += take * 0.95 * dt; give = -take; lost = extra - take; } else { give = Math.min(-extra, (left * 0.95) / dt); left -= (give / 0.95) * dt; dark = -extra - give; } out.push({ h, sun, wind, need, give, lost, dark, left }); } } return out;
}

function town(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), hill = noise(s.rng(2)), W = 10, D = 5.4;
  const block = land(s, { nx: 120, nz: 64, w: W, d: D, floor: 0, layers: [[0.32, '#7d5c3e'], [0, '#93826d']], tex: 'grass', size: 1.1 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh); const ground = (x, z) => 0.5 + 0.75 * smooth(-1.1, -2.7, z) * (0.7 + 0.5 * hill(x * 0.5 + 2, 1)) + 0.03 * (hill(x * 1.5, z * 1.5) - 0.5) * smooth(0.2, -1, z), tones = ['grass', 'leaf', '#a9a59c'].map((k) => s.tone(k)), c = new THREE.Color(); for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0); H[k] = ground(x, z); c.copy(tones[0]).lerp(tones[1], 0.6 * hill(x * 1.7, z * 1.7)); if (Math.abs(z - 1.02) < 0.17 || (Math.abs(x + 1.05) < 0.14 && z > -0.8 && z < 1)) c.copy(tones[2]).multiplyScalar(0.62); c.toArray(C, k * 3); } block.draw();
  // Every house twice: with dark and with lit windows.
  const homes = []; const put = (make, x, z, a = 0) => { const pair = [false, true].map((lit) => { const o = make(lit); o.position.set(x, ground(x, z) - 0.01, z); o.rotation.y = a; root.add(o); return o; }); homes.push({ pair, order: (homes.length * 0.618 + 0.3) % 1 }); }; const walls = ['white', 'plaster', '#e6cfae', '#dcb9a3', '#f0e6cf']; [[-4.3, 1.75, 0.1], [-3.4, 1.8, -0.1], [-2.5, 1.75, 0.05], [-1.6, 1.8, 0], [-0.55, 1.75, 0.1], [-4.2, 0.3, 0.1], [-3.3, 0.35, 0], [-2.4, 0.3, -0.1], [-1.75, -0.45, 0.2], [-2.8, -0.5, 0], [-3.8, -0.5, 0.1], [-0.3, 0.3, 0]].forEach(([x, z, a], i) => put((lit) => house(s, { w: 0.6, h: 0.38, d: 0.46, wall: walls[i % 5], lit }), x, z, a)); [[0.55, 1.95, 1.15, 7], [0.45, -0.35, 1.45, 9]].forEach(([x, z, h, floors]) => { const o = tower(s, { w: 0.62, h, d: 0.55, name: 'plaster', floors }); o.position.set(x, ground(x, z), z); root.add(o); }); const lamps = [-3.9, -2.2, -0.2, 1.4].map((x) => { const o = lamp(s, { kind: 'street', h: 0.62, on: false }); o.position.set(x, ground(x, 0.78), 0.78); o.rotation.y = -Math.PI / 2; root.add(o); return o; }); grove(s, root, Array.from({ length: 30 }, () => { const x = rand.range(-4.8, 4.8), z = rand.range(-2.6, -1.35); return [x, ground(x, z) - 0.02, z, rand.range(0.4, 0.65)]; }).concat([[-4.75, 1.05, 0], [-0.95, 2.35, 0], [-2.05, 2.4, 0], [-3.0, 2.4, 0]].map(([x, z]) => [x, ground(x, z), z, 0.5])));
  // Solar field: 40 tables of panels, each 2 MW when all are there.
  const cells = s.paint(128, 64, (ctx, w, h) => { ctx.fillStyle = '#14294a'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(190,210,235,.55)'; ctx.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo((i / 8) * w, 0); ctx.lineTo((i / 8) * w, h); ctx.stroke(); } for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, (i / 4) * h); ctx.lineTo(w, (i / 4) * h); ctx.stroke(); } }), NP = 40, glass = s.many(new THREE.BoxGeometry(0.5, 0.018, 0.25), NP, 'white'), legs = s.many(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 5), NP * 2, 'steel'), lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.52, 0, 0)); glass.mesh.material = new THREE.MeshStandardNodeMaterial({ map: cells, roughness: 0.16, metalness: 0.25 }); root.add(glass.mesh, legs.mesh);
  const mills = Array.from({ length: 5 }, (_, i) => { const o = windTurbine(s, { h: 1.75 }), x = -4.1 + i * 2.05, z = -2.05 + (i % 2) * 0.3; o.position.set(x, ground(x, z) - 0.02, z); o.rotation.y = 0.35; root.add(o); return o; }), boxes = Array.from({ length: 6 }, (_, i) => { const x = 1.55 + (i % 3) * 0.62, z = 1.62 + Math.floor(i / 3) * 0.6, g = s.group(s.box(0.52, 0.3, 0.26, 'white', { at: [0, 0.17, 0], r: 0.012, rough: 0.5 }), s.box(0.5, 0.03, 0.24, 'grey', { at: [0, 0.015, 0], r: 0.004 }), s.box(0.4, 0.13, 0.012, 'black', { at: [0, 0.18, 0.131], r: 0.004 }), ...[0, 1, 2].map((k) => s.box(0.1, 0.012, 0.03, 'grey', { at: [-0.15 + k * 0.15, 0.325, 0], r: 0 }))), bar = s.box(0.36, 0.09, 0.012, 'good', { glow: 0.6, r: 0 }); g.add(bar); g.position.set(x, ground(x, z), z); root.add(g); return { g, bar }; });
  const sunny = s.group(s.ball(0.24, 'yellow', { glow: 0.9, cast: false }), s.glow('sun', 1.1, { opacity: 0.55 })), moonlet = s.ball(0.15, 'bone', { glow: 0.35, cast: false }); root.add(sunny, moonlet); const run = runner(s, 'hour', 24, 1.2), on = (f) => () => root.visible && f(); let day = plan(p), key = '', turn = 0, clock = 1, now = day[52];
  s.anchor('field', on(() => [3.1, 0.85, 0.2])); s.anchor('batteries', on(() => p.store > 0 && [2.2, 0.85, 1.75])); s.anchor('windows', on(() => [-2.5, ground(-2.5, 1.75) + 0.35, 2.0])); s.anchor('mill', on(() => p.mills > 0 && [mills[0].position.x, mills[0].position.y + 1.75, -1.95]));
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t, daylight) {
      run.tick(dt); const k = `${p.panels}|${p.mills}|${p.store}`; if (k !== key) { key = k; day = plan(p); const m = Math.round(p.panels / 2); for (let i = 0; i < NP; i++) { const x = 1.75 + (i % 5) * 0.62, z = 0.55 - Math.floor(i / 5) * 0.31 + 0.1, y = ground(x, z); if (i < m) { glass.turn(i, x, y + 0.19, z, 1, lean); legs.at(i * 2, x - 0.17, y + 0.08, z, 1); legs.at(i * 2 + 1, x + 0.17, y + 0.08, z, 1); } else { glass.hide(i); legs.hide(i * 2); legs.hide(i * 2 + 1); } } glass.done(); legs.done(); mills.forEach((o, i) => { o.visible = i < p.mills; }); boxes.forEach((b, i) => { b.g.visible = p.store > i * 40; }); }
      const u = clamp(p.hour * 4, 0, 95.999), i = Math.floor(u), f = u - i, A = day[i], B = day[i + 1]; now = Object.fromEntries(Object.keys(A).map((q) => [q, A[q] + (B[q] - A[q]) * f])); const night = p.hour < 6.6 || p.hour > 18.4, off = clamp(now.dark / now.need, 0, 1); for (const o of homes) { const lit = night && o.order >= off; o.pair[0].visible = !lit; o.pair[1].visible = lit; } lamps.forEach((o, j) => o.light(night && off < 0.25 + j * 0.2 ? 1 : 0)); turn += dt * (0.5 + 5 * along(BREEZE, p.hour)); mills.forEach((o, j) => o.spin(turn + j)); boxes.forEach((b) => { const q = p.store ? clamp(now.left / p.store, 0, 1) : 0; b.bar.scale.x = Math.max(0.001, q); b.bar.position.set(-0.18 * (1 - q), 0.18, 0.14); });
      const h = p.hour, a = ((h - 6) / 13) * Math.PI; sunny.visible = h > 6 && h < 19; sunny.position.set(-4.4 * Math.cos(a), 1.8 + 2.0 * Math.sin(a), -2.6); const m = (((h + 24 - 19) % 24) / 11) * Math.PI; moonlet.visible = !sunny.visible; moonlet.position.set(-4.0 * Math.cos(m), 2.2 + 1.7 * Math.sin(m), -2.6); daylight(smooth(5.4, 7.6, h) * smooth(19.8, 17.4, h));
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `Town needs ${fmt(now.need, 0)} MW; sun ${fmt(now.sun, 0)}, wind ${fmt(now.wind, 0)}`); s.read('b', p.store < 1 ? 'None' : `${fmt((100 * now.left) / p.store, 0)} % full, ${now.give > 0.2 ? `giving ${fmt(now.give, 0)} MW` : now.give < -0.2 ? `taking ${fmt(-now.give, 0)} MW` : 'waiting'}`); s.read('c', now.dark > 0.3 ? `${fmt((100 * now.dark) / now.need, 0)} % of the town is without power` : now.lost > 0.3 ? `${fmt(now.lost, 0)} MW cannot be used` : 'Everything is in balance');
    },
    chart(ctx, w, h, c) {
      const top = Math.max(24, ...day.map((q) => q.sun + q.wind + Math.max(0, q.give))) * 1.05, { mx, my } = plot(ctx, { x: 44, y: 16, w: w - 172, h: h - 42, xmax: 24, ymax: top, c }), layer = (lo, hi, col, al) => { ctx.fillStyle = col; ctx.globalAlpha = al; ctx.beginPath(); day.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](mx(q.h), my(hi(q)))); for (let i = day.length - 1; i >= 0; i--) ctx.lineTo(mx(day[i].h), my(lo(day[i]))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
      layer(() => 0, (q) => q.wind, c.cold, 0.75); layer((q) => q.wind, (q) => q.wind + q.sun, c.warn, 0.75); layer((q) => q.wind + q.sun, (q) => q.wind + q.sun + Math.max(0, q.give), c.good, 0.8); ctx.strokeStyle = c.ink; ctx.lineWidth = 2.2; ctx.beginPath(); day.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](mx(q.h), my(q.need))); ctx.stroke(); ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx(p.hour), 14); ctx.lineTo(mx(p.hour), my(0)); ctx.stroke();
      label(ctx, 'power (MW)', 48, 12, { color: c.muted, size: 11 }); for (const k of [0, 6, 12, 18, 24]) label(ctx, `${k}:00`, mx(k), h - 8, { color: c.muted, size: 11, align: 'center' }); [['the town needs', c.ink], ['store', c.good], ['sun', c.warn], ['wind', c.cold]].forEach(([n2, col], i) => { ctx.fillStyle = col; ctx.fillRect(mx(24) + 16, 22 + i * 20, 10, i ? 10 : 3); label(ctx, n2, mx(24) + 31, 31 + i * 20 - (i ? 0 : 3), { color: c.muted, size: 11 }); }); label(ctx, `${fmt(top, 0)}`, 38, my(top) + 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
