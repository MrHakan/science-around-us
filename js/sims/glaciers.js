// Ice that flows. Four scenes: a glacier cut open along its middle, with stakes that travel with the ice (Glen's flow law,
// solved over the cross-section), a valley that the ice grinds from a V into a U, a coast under a rising sea with the real
// volumes of the ice sheets, and two tanks that show why floating ice does not count.
import { fmt, clamp, plot, label } from '../kit.js';
import { house, tower, tree, table, sailboat, person } from '../sim/props.js';
import { dress } from '../sim/surfaces.js';

const D0 = { years: 8, thick: 200, tilt: 5, temp: 0, ice: true, carve: 0, green: 0, ant: 0, small: 0, melted: 0 };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export default {
  id: 'glaciers',
  label: 'A mountain glacier cut open along its middle; rows of stakes and coloured beads show that its top moves faster than its bed',
  shadow: 7,
  views: {
    home: { from: [2.4, 6.4, 12.4], at: [-0.1, 1.45, 0.4] },
    cut: { from: [1.2, 2.9, 8.6], at: [0.2, 1.35, 1] },
    stakes: { from: [2.9, 6.6, 9.6], at: [-0.35, 1.35, 1.2] },
    crystal: { from: [-1.95, 1.75, 8.3], at: [-2.5, 0.95, 3.8] },
    valley: { from: [-4.4, 8.6, 11.8], at: [0.1, 2.2, 0] },
    grind: { from: [-1.2, 5.6, 13.4], at: [0, 2.35, 1] },
    sea: { from: [0.6, 5.2, 13.6], at: [-0.1, 2.15, 0.4] },
    stores: { from: [2.6, 2.9, 9.4], at: [1.9, 1.1, 2.6] },
    bowls: { from: [0.9, 2.5, 7.4], at: [0, 0.82, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'flow', options: [{ value: 'flow', label: 'Flowing ice', view: 'home' }, { value: 'valley', label: 'Carving a valley' }, { value: 'sea', label: 'If the ice melts' }, { value: 'bowls', label: 'Two tanks' }] },
    years: { label: 'Years since the stakes were set', min: 0, max: 40, step: 0.5, value: D0.years, digits: 0, when: (p) => p.mode === 'flow' },
    thick: { label: 'Thickness of the ice', min: 20, max: 300, step: 5, value: D0.thick, unit: 'm', when: (p) => p.mode === 'flow' },
    tilt: { label: 'Slope', min: 2, max: 14, step: 0.5, value: D0.tilt, unit: '°', digits: 1, when: (p) => p.mode === 'flow' },
    temp: { label: 'Temperature of the ice', min: -20, max: 0, step: 1, value: 0, unit: '°C', when: (p) => p.mode === 'flow' },
    ice: { label: 'Ice in the valley', value: true, when: (p) => p.mode === 'valley' },
    carve: { label: 'Years of grinding', min: 0, max: 500, step: 5, value: 0, unit: 'thousand', when: (p) => p.mode === 'valley' },
    green: { label: 'Greenland melted', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'sea' },
    ant: { label: 'Antarctica melted', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'sea' },
    small: { label: 'Mountain glaciers melted', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'sea' },
    melted: { label: 'Ice melted', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'bowls' },
  },
  actions: { pass: { label: 'Let 30 years pass', primary: true }, grind: 'Let the ice grind', all: 'Melt all land ice', warm: 'Warm the two tanks', reset: 'Reset' },
  readouts: { a: { flow: 'On top, middle', valley: 'Ice', sea: 'Sea level', bowls: 'Ice on the stone' }, b: { flow: 'At the bed', valley: 'Valley floor', sea: 'Left on land', bowls: 'Floating ice' }, c: { flow: 'Push on the bed', valley: 'Width', sea: 'The town', bowls: 'Melted' } },
  notes: {
    pole: { title: 'Stakes', text: 'They were set in a straight row across the glacier. Those in the middle have travelled farthest.' },
    beads: { title: 'A hole through the ice', text: 'These beads were in one straight line, from the surface to the rock. The top beads run ahead; the lowest hardly move.' },
    sheets: { title: 'Inside an ice crystal', text: 'The water molecules sit in flat sheets. Under a steady push the sheets slip over each other, like cards in a pack.' },
    teeth: { title: 'Where the ice grinds', text: 'The arrows show how fast the rock is worn away. In a narrow V, the ice at the very bottom is stuck, so the sides go first.' },
    hanging: { title: 'A side valley', text: 'Its small glacier was thin and slow and could not keep up. When the ice is gone, it is left hanging high in the wall.' },
    staff: { title: 'Measuring pole', text: 'Each red or white piece is ten metres long. Zero is the sea level of today.' },
    blocks: { title: 'The ice on land', text: 'These blocks show how much ice there is, compared with each other. Nine tenths of it lies on Antarctica.' },
    floats: { title: 'Floating ice', text: 'It already pushes aside as much water as it will turn into. So nothing changes when it melts.' },
    dry: { title: 'Ice on land', text: 'A stone holds this ice above the water. All of its meltwater is new to the tank.' },
  },
  anchors: ['tongue', 'bottom', 'wall', 'floor', 'fall', 'town', 'hill', 'surface', 'mark', 'cracks', 'light'],
  chart: { height: 128, label: 'Speed of the ice at every depth, the shape of the valley, or what each store of ice adds to the sea' },

  build(s) {
    const { p } = s, scenes = { flow: flow(s), valley: valley(s), sea: sea(s), bowls: bowls(s) };
    s.ground(-0.02);
    const go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.()), begin = (m) => { stop(); go(m); scenes[m].play(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { pass: () => begin('flow'), grind() { s.set('ice', true); begin('valley'); }, all: () => begin('sea'), warm: () => begin('bowls'), reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); } },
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

/** Flat ribbon of water along a line: .set([[x, y, z], …], half width). */
function ribbon(s, n, opts) {
  const { THREE } = s, P = new Float32Array(n * 6), N = new Float32Array(n * 6), I = [];
  for (let i = 0; i < n; i++) { N[i * 6 + 1] = N[i * 6 + 4] = 1; if (i < n - 1) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I);
  const m = s.mesh(g, 'water', { rough: 0.2, side: 'double', cast: false, ...opts }); m.frustumCulled = false;
  m.set = (line, half) => { for (let i = 0; i < n; i++) { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = (-(b[2] - a[2]) / l) * half, v = ((b[0] - a[0]) / l) * half, [x, y, z] = line[i]; P.set([x - u, y, z - v, x + u, y, z + v], i * 6); } g.attributes.position.needsUpdate = true; return m; };
  return m;
}

/**
 * Ice (or water) lying on a block of land: a skin whose height is level(x, z), and its cut faces from the land up to it.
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

/**
 * Speed of ice in a channel, from Glen's flow law: rate of shearing = A · stress³. bed: heights of the rock at equal steps dx (m),
 * level: height of the surface, sym: the first point is the middle of the glacier. u comes without units; times 2A(ρg sin α)³L⁴ it is m/s.
 */
function creep(bed, dx, level, ny, sym) {
  const nx = bed.length, low = Math.min(...bed), L = Math.max(1, level - low), dy = L / ny, NY = ny + 1, u = new Float64Array(nx * NY), e = new Float64Array(nx * NY), first = bed.map((b) => Math.min(NY, Math.max(1, Math.floor((b - low) / dy) + 1))), a = (L / dx) ** 2, b = (L / dy) ** 2, P = new Float64Array(NY), Q = new Float64Array(NY), col = (i) => (i < 0 ? (sym ? 1 : 0) : i >= nx ? nx - 1 : i) * NY;
  for (let i = 0; i < nx; i++) { const h = Math.max(0, level - bed[i]) / L; for (let j = first[i]; j < NY; j++) u[i * NY + j] = 0.08 * Math.max(0, h ** 4 - (1 - (j * dy) / L) ** 4); }
  return {
    /** Each round: how soft the ice is where it shears fast, then a balance of forces for every column. */
    sweep(rounds) {
      for (let r = 0; r < rounds; r++) {
        for (let i = 0; i < nx; i++) for (let j = 0; j < NY; j++) { const k = i * NY + j, gx = ((u[col(i + 1) + j] - u[col(i - 1) + j]) * L) / (2 * dx), gy = j === ny ? 0 : ((u[k + 1] - u[j ? k - 1 : k]) * L) / ((j ? 2 : 1) * dy), w = Math.cbrt(1 / (gx * gx + gy * gy + 1e-5)); e[k] = e[k] ? Math.sqrt(e[k] * w) : w; }
        for (let i = 0; i < nx; i++) {
          const c = i * NY, l = col(i - 1), g = col(i + 1), f = first[i]; if (f > ny) continue; P[f - 1] = Q[f - 1] = 0;
          for (let j = f; j < NY; j++) { const w0 = (a * (e[c + j] + e[l + j])) / 2, w1 = (a * (e[c + j] + e[g + j])) / 2, w2 = ((b * (e[c + j] + e[c + j - 1])) / 2) * (j === ny ? 2 : 1), w3 = j === ny ? 0 : (b * (e[c + j] + e[c + j + 1])) / 2, q = w0 + w1 + w2 + w3 - w2 * P[j - 1]; P[j] = w3 / q; Q[j] = (w0 * u[l + j] + w1 * u[g + j] + 1 + w2 * Q[j - 1]) / q; }
          let v = 0; for (let j = ny; j >= f; j--) { v = P[j] * v + Q[j]; u[c + j] += 1.25 * (v - u[c + j]); }
        }
      }
    },
    /** Speed at the step x (any number) and the height y in metres. */
    at(x, y) { const q = clamp(x, 0, nx - 1.001), i = Math.floor(q), f = q - i, v = clamp((y - low) / dy, 0, ny - 0.001), j = Math.floor(v), g = v - j, k = i * NY + j; return (u[k] * (1 - g) + u[k + 1] * g) * (1 - f) + (u[k + NY] * (1 - g) + u[k + NY + 1] * g) * f; },
    /** How hard the ice rubs: the shearing just above the rock (stress³), which also sets how fast it slides. */
    rub(i) { const j = Math.min(ny, first[i] + 1), y = 2 * dy, sl = (bed[Math.min(nx - 1, i + 1)] - bed[Math.max(0, i - 1)]) / (2 * dx); return level - bed[i] < 12 ? 0 : (u[i * NY + j] * L * Math.sqrt(1 + sl * sl)) / y; },
    L,
  };
}

// ---------- a glacier, cut along its middle ----------

// One scene unit is 150 m. The front face is the middle of the glacier; the ice flows to the right.
const UNIT = 150, GW = 9, GD = 6, MID = GD / 2, SOFT = [[-20, 1.2e-25], [-15, 2.1e-25], [-10, 3.5e-25], [-5, 9.3e-25], [-2, 1.7e-24], [0, 2.4e-24]]; // softness A of ice (Cuffey & Paterson 2010)
const softness = (T) => { let i = 1; while (i < SOFT.length - 1 && T > SOFT[i][0]) i++; const [a, b] = [SOFT[i - 1], SOFT[i]], f = (T - a[0]) / (b[0] - a[0]); return a[1] ** (1 - f) * b[1] ** f; };
const rockY = (d) => 320 * (Math.min(d, 620 + (d - 620) * 0.45) / 700) ** 2.2; // height of the rock above the middle of the bed (m), d metres from the middle

function flow(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), hill = noise(s.rng(3)), BASE = 1.05;
  const block = land(s, { nx: 120, nz: 80, w: GW, d: GD, floor: 0, layers: [[0.5, '#8a8178'], [0, '#6f6862']], size: 1.6 }), { H, C, NX, NZ, X, Z } = block; root.add(block.mesh); const ice = cover(s, block, GW, GD); root.add(ice);
  const down = (x) => BASE - x * Math.tan((p.tilt * Math.PI) / 180) * 0.75, far = (z) => (MID - z) * UNIT, top = (x) => down(x) + p.thick / UNIT; let sol = null, glide = null, key = '', drawn = '', clock = 1, k0 = 0;
  const NB = 13, NH = 5, beads = s.many('ball', NB * NH, 'orange', { r: 0.052, cast: false }), dust = s.many('ball', 190, 'white', { r: 0.02, cast: false }), DU = Array.from({ length: 190 }, (_, i) => ({ x: rand.range(-GW / 2, GW / 2), q: rand(), z: i < 120 ? MID + 0.012 : null, d: rand() })), cracks = s.many(new THREE.SphereGeometry(0.5, 10, 6), 60, '#2c6a8e', { cast: false, rough: 0.9 }), CR = Array.from({ length: 60 }, () => ({ x: rand.range(-GW / 2, GW / 2), f: rand.range(0.7, 0.92), l: rand.range(0.3, 0.7), w: rand.range(0.02, 0.04) })), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  root.add(beads.mesh, dust.mesh, cracks.mesh); const lines = Array.from({ length: NH }, () => { const r = s.rope(NB, 'orange', { r: 0.014, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const NS = 9, poles = Array.from({ length: NS }, () => { const g = s.group(s.cyl(0.018, 0.52, 'red', { at: [0, 0.22, 0] }), s.extrude([[0, 0], [0.2, -0.06], [0, -0.13]], 0.008, 'red', { at: [0.01, 0.47, 0] })); root.add(g); return g; }), row = s.rope(NS, 'hot', { r: 0.012, cast: false }); root.add(row.bodies.mesh, row.joints.mesh); const boulder = s.blob(0.16, 'rock', { bump: 0.35, seed: 6, seg: 3 }); root.add(boulder);
  const walker = person(s, { h: 0.34, shirt: 'orange', trousers: 'black' }); root.add(walker);
  // A crystal, magnified: sheets of six-sided rings that slip over each other.
  const CX = -2.75, CZ = 4.25, box = s.group(); box.position.set(CX, 0, CZ); root.add(box); box.add(s.box(1.9, 0.07, 1.25, 'darkwood', { at: [0, 0.035, 0] })); const LAY = 5, HX = [], a0 = 0.17; for (let i = -6; i <= 5; i++) for (let j = -3; j <= 2; j++) for (const o of [0, 1]) { const x = (i + (j & 1) / 2) * a0 * Math.sqrt(3) + 0.08, z = j * a0 * 1.5 + o * a0 + 0.02; if (Math.abs(x) < 0.78 && Math.abs(z) < 0.46) HX.push([x, z]); } const bonds = []; HX.forEach((a, i) => HX.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < a0 * 1.1) bonds.push([i, j]); }));
  const atoms = s.many('ball', HX.length * LAY, 'white', { r: 0.045 }), sticks = s.many(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), bonds.length * LAY, 'ice', { cast: false }); box.add(atoms.mesh, sticks.mesh); const BQ = bonds.map(([i, j]) => { const d = new THREE.Vector3(HX[j][0] - HX[i][0], 0, HX[j][1] - HX[i][1]), l = d.length(); return { q: new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), l, x: (HX[i][0] + HX[j][0]) / 2, z: (HX[i][1] + HX[j][1]) / 2 }; }); for (let k = 0; k < LAY; k++) HX.forEach((_, i) => atoms.tint(k * HX.length + i, s.tone(k % 2 ? '#7fb9d6' : '#e8f4f8')));
  const arrowT = s.arrow('cold', { r: 0.03 }), arrowB = s.arrow('cold', { r: 0.03 }); box.add(arrowT, arrowB); const slim = s.rope(1, 'ink', { r: 0.006, cast: false }); root.add(slim.bodies.mesh, slim.joints.mesh);
  // Deformation of the ice, and at the melting point also sliding on a film of water (∝ rubbing stress³).
  const speed = (d, y) => { const wet = p.temp > -0.5 ? 0.2 : 0, i = d / 20, j = Math.min(46, Math.floor(i)); return d > 940 ? 0 : k0 * (sol.at(i, y) + wet * (glide[j] + (glide[j + 1] - glide[j]) * (i - j))); }; // m per year
  const solve = () => {
    if (`${p.thick}` !== key) { key = `${p.thick}`; sol = creep(Array.from({ length: 48 }, (_, i) => rockY(i * 20)), 20, p.thick, 24, true); sol.sweep(26); drawn = ''; glide = Array.from({ length: 48 }, (_, i) => { let a = 0, w = 0; for (let q = -4; q <= 4; q++) { const g = Math.exp((-q * q) / 6); a += g * sol.rub(Math.min(47, Math.abs(i + q))); w += g; } return (a / w) * smooth(0, 60, p.thick - rockY(i * 20)); }); }
    k0 = 2 * softness(p.temp) * (917 * 9.81 * Math.sin((p.tilt * Math.PI) / 180)) ** 3 * sol.L ** 4 * 3.156e7;
  };
  solve(); const reach = () => 700 * (p.thick / 320) ** (1 / 2.2), on = (f) => () => root.visible && f(), run = runner(s, 'years', 30, 3);
  const moved = (d, y, x0) => x0 + (speed(d, y) * p.years) / UNIT; let slide = 0;
  s.anchor('pole', on(() => { const q = poles[2].position; return [q.x, q.y + 0.42, q.z]; })); s.anchor('beads', on(() => { const x = clamp(moved(0, p.thick * 0.75, -2.35), -4.3, 4.3); return [x, down(x) + (p.thick * 0.75) / UNIT, MID + 0.04]; })); s.anchor('bottom', on(() => { const x = clamp(moved(0, p.thick * 0.04, -2.35), -4.3, 4.3); return [x, down(x) + 0.05, MID + 0.04]; })); s.anchor('tongue', on(() => [2.6, top(2.6), 1.4])); s.anchor('sheets', on(() => [CX + 0.55, 0.84, CZ + 0.45])); s.anchor('cracks', on(() => { const d = reach() * 0.84; return [1.1, top(1.1) + 0.03, MID - d / UNIT]; }));
  const draw = () => {
    const snow = s.tone('#e4ebee'), rock = s.tone('#93897e'), dark = s.tone('#6f675f'), c = new THREE.Color(), dirt = s.tone('#b9b2a6'), blue = s.tone('#d6e9f0');
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X(i), z = Z(j), d = far(z), k = j * NX + i, wall = smooth(480, 900, d), y = down(x) * (1 - wall) + (BASE + 0.1) * wall + rockY(d) / UNIT + wall * (1.15 * (hill(x * 0.75 + 4, z * 0.6) - 0.5) + 0.5 * (hill(x * 2.1, z * 2.1 + 5) - 0.5)) + 0.05 * (hill(x * 4, z * 4) - 0.5); H[k] = Math.max(0.12, y); const white = smooth(2.35, 3.1, H[k] - 0.0 + 1.3 * (hill(x * 2.5 + 3, z * 2.5) - 0.5)); c.copy(rock).lerp(dark, hill(x * 3 + 8, z * 3) * 0.8).lerp(snow, white).toArray(C, k * 3); }
    block.draw(); ice.fit((x, z) => top(x) - 0.05 * (far(z) / Math.max(100, reach())) ** 2 + 0.03 * (hill(x * 2, z * 3) - 0.5), (x, z, deep) => c.copy(snow).lerp(blue, 0.7 * hill(x * 1.3 + 2, z * 5)).lerp(dirt, 0.8 * smooth(0.35, 0, deep)));
  };
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); solve(); const shape = `${key}|${p.tilt}`; if (shape !== drawn) { drawn = shape; draw(); }
      // Beads and stakes go with the ice, at the speed that the flow law gives for their place.
      for (let h = 0; h < NH; h++) { const L = []; for (let b = 0; b < NB; b++) { const y = (p.thick * (b + 0.25)) / NB, x = moved(0, y, -4.1 + h * 1.75), i = h * NB + b; if (x < GW / 2) { const v = [x, down(x) + y / UNIT, MID + 0.02]; L.push(v); beads.at(i, ...v, 1); } else beads.hide(i); } lines[h].set(L); } beads.done();
      const R = reach(), RL = []; poles.forEach((g, i) => { const d = (i / (NS - 1)) * R * 0.95, x = moved(d, p.thick, -3.4), in1 = x < GW / 2 - 0.05; g.visible = in1; const z = MID - 0.02 - d / UNIT; g.position.set(Math.min(x, 4.4), top(Math.min(x, 4.4)) - 0.05 * (d / R) ** 2, z); if (in1) RL.push([g.position.x, g.position.y + 0.02, z]); }); row.set(RL);
      const bx = moved(R * 0.28, p.thick, -2.6); boulder.visible = bx < 4.4; boulder.position.set(bx, top(bx) + 0.05, MID - (R * 0.28) / UNIT); walker.position.set(-3.75, top(-3.75) - 0.01, MID - 0.9); walker.rotation.y = 0.9;
      // Specks drift all the time (one second is one year), so that the flow can be seen at once.
      DU.forEach((q, i) => { const d = q.z ? 0 : q.d * R * 0.95, y = q.z ? q.q * p.thick : p.thick; q.x += (speed(d, y) / UNIT) * dt; if (q.x > GW / 2 - 0.02) q.x = -GW / 2 + 0.02; dust.at(i, q.x, down(q.x) + y / UNIT + (q.z ? 0 : 0.0 - 0.05 * (d / R) ** 2 + 0.012), q.z ?? MID - d / UNIT, 1).tint(i, s.tone(q.z ? 'white' : '#9fb9c4')); }); dust.done();
      // Cracks open near the sides, where fast ice tears away from slow ice; they lie at half a right angle to the edge.
      const tear = clamp(speed(0, p.thick) / 15, 0, 1.2); CR.forEach((q, i) => { const d = q.f * R; q.x += (speed(d, p.thick) / UNIT) * dt; if (q.x > GW / 2 - 0.3) q.x = -GW / 2 + 0.3; cracks.turn(i, q.x, top(q.x) - 0.05 * q.f ** 2 + 0.002, MID - d / UNIT, tear > 0.05 ? [q.l, 0.008, q.w * (0.5 + tear)] : 0, turn.setFromAxisAngle(up, 0.8)); }); cracks.done();
      slide += dt * clamp(0.02 + speed(0, p.thick) / 60, 0, 1.4) * 0.16; const w0 = a0 * Math.sqrt(3); for (let l = 0; l < LAY; l++) { const o = ((slide * l) % w0) - w0 / 2 + (l - 2) * 0.07, y = 0.2 + l * 0.21; HX.forEach(([x, z], i) => atoms.at(l * HX.length + i, x + o, y, z, 1)); BQ.forEach((b, i) => sticks.turn(l * bonds.length + i, b.x + o, y, b.z, [1, b.l, 1], b.q)); } atoms.done(); sticks.done(); arrowT.set([-0.35, 1.2, 0], [0.55, 1.2, 0]); arrowB.set([0.35, 0.13, 0.56], [-0.35, 0.13, 0.56]);
      const px = -1.95; slim.set([[px, down(px) + (p.thick * 0.15) / UNIT, MID + 0.02], [CX + 0.3, 1.06, CZ - 0.3]]); void t;
      if ((clock += dt) < 0.12) return; clock = 0; const v = speed(0, p.thick), f = (q) => (q < 1 ? `${fmt(q * 100, q < 0.1 ? 1 : 0)} cm` : `${fmt(q, q < 10 ? 1 : 0)} m`);
      s.read('a', `${f(v)} a year`); s.read('b', `${f(speed(0, 0))} a year${p.temp > -0.5 ? ' (sliding on water)' : ' (frozen to the rock)'}`); s.read('c', `${fmt((917 * 9.81 * Math.sin((p.tilt * Math.PI) / 180) * p.thick * 0.65) / 1000, 0)} kPa`);
    },
    chart(ctx, w, h, c) {
      const v = Math.max(0.0001, speed(0, p.thick)), half = w * 0.46, cap = v < 1 ? 1 : 10 * Math.ceil(v / 10), A = plot(ctx, { x: 44, y: 14, w: half - 60, h: h - 42, xmax: cap, ymax: p.thick, c, series: [{ data: Array.from({ length: 25 }, (_, i) => [speed(0, (i / 24) * p.thick), (i / 24) * p.thick]), color: c.accent, width: 2.6 }] });
      label(ctx, 'height above the rock (m)', 50, 12, { color: c.muted, size: 11 }); label(ctx, `${p.thick}`, 38, A.my(p.thick) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, `speed: up to ${v < 1 ? `${fmt(v * 100, 1)} cm` : `${fmt(v, 0)} m`} a year →`, half - 16, h - 8, { color: c.muted, size: 11, align: 'right' });
      const R = reach(), B = plot(ctx, { x: half + 44, y: 14, w: w - half - 64, h: h - 42, xmin: -R, xmax: R, ymax: cap, c, series: [{ data: Array.from({ length: 49 }, (_, i) => { const d = (i / 24 - 1) * R; return [d, speed(Math.abs(d) * 0.995, p.thick)]; }), color: c.hot, width: 2.6 }] }); label(ctx, 'speed of the surface', half + 50, 12, { color: c.muted, size: 11 }); label(ctx, 'side', B.mx(-R), h - 8, { color: c.muted, size: 11 }); label(ctx, 'middle', B.mx(0), h - 8, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'side', B.mx(R), h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- from V to U ----------

// One scene unit is 200 m. The ice wears the rock at one ten-thousandth of its sliding speed: somewhat less than 1 mm a year where it rubs hardest.
const VU = 200, VW = 9.4, VD = 6.2, VX = 65, VSTEP = 28, SURF = 1000, VEE = Array.from({ length: VX }, (_, i) => 470 + Math.abs(i - 32) * VSTEP * 0.86);

function carving() {
  let bed = VEE.slice(); const kept = [{ bed, rate: null }];
  const step = () => {
    const c = creep(bed, VSTEP, SURF, 30, false); c.sweep(14); const T = bed.map((_, i) => c.rub(i)), R = T.map((_, i) => { let a = 0, w = 0; for (let q = -3; q <= 3; q++) { const g = Math.exp((-q * q) / 4); a += g * T[clamp(i + q, 0, VX - 1)]; w += g; } return Math.min(1.5, a / w / 0.17); });
    kept.at(-1).rate = R; bed = bed.map((b, i) => b - 6.5 * R[i] * Math.min(1.8, Math.sqrt(1 + ((bed[Math.min(VX - 1, i + 1)] - bed[Math.max(0, i - 1)]) / (2 * VSTEP)) ** 2))); kept.push({ bed, rate: R });
  };
  return { kept, until(n, ms) { const stop = performance.now() + ms; while (kept.length <= n && performance.now() < stop) step(); } };
}

function valley(s) {
  const { p, THREE } = s, root = s.add(s.group()), hill = noise(s.rng(8)), rand = s.rng(4), sim = carving(), LOW = 0.95;
  const block = land(s, { nx: 150, nz: 98, w: VW, d: VD, floor: 0, layers: [[0.9, '#8c847b'], [0, '#756d66']], size: 1.7 }), { H, C, NX, NZ, n, X, Z } = block; root.add(block.mesh); const ice = cover(s, block, VW, VD), lake = cover(s, block, VW, VD, { tex: 'snow', sides: ['#5fa3bf', '#2f6f8f'], rough: 0.15, opacity: 0.82 }); root.add(ice, lake);
  const mid = (z) => 0.3 * Math.sin(z * 0.8 + 0.4), SIDE = -0.7, ground = (list, x) => { const u = clamp((x * VU) / VSTEP + 32, 0, VX - 1.001), i = Math.floor(u), f = u - i; return (list[i] * (1 - f) + list[i + 1] * f) / VU + LOW - 1.1; }, surf = SURF / VU + LOW - 1.1;
  const model = tree(Object.create(s, { low: { value: true } }), { h: 1, kind: 'pine', seed: 3 }), NT = 120, parts = []; model.traverse((o) => { if (o.isMesh) { const m = s.many(o.geometry, NT, 'white'); m.mesh.material = o.material; root.add(m.mesh); parts.push(m); } }); const TR = Array.from({ length: NT }, () => ({ x: rand.range(-3.6, 3.6), z: rand.range(-VD / 2 + 0.2, VD / 2 - 0.2), h: rand.range(0.2, 0.36), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6) }));
  const river = ribbon(s, 50), fallW = ribbon(s, 20, { name: 'foam' }), brook = ribbon(s, 24), hut = house(s, { w: 0.26, h: 0.17, d: 0.2, wall: 'wood' }); fallW.material = s.mat('foam', { side: 'double', rough: 0.9 }); root.add(river, fallW, brook, hut); const drops = s.many('ball', 60, 'foam', { r: 0.02, cast: false }); root.add(drops.mesh);
  const bites = Array.from({ length: 13 }, () => { const a = s.arrow('hot', { r: 0.034 }); root.add(a); return a; }), stones = s.many(s.blob(0.06, 'rock', { bump: 0.35, seg: 2, seed: 2 }).geometry, 60, 'rock'), ST = Array.from({ length: 60 }, (_, i) => ({ u: rand(), e: i % 3, j: rand.gauss() * 0.09, k: rand.range(0.4, 1.3) })); root.add(stones.mesh);
  const COL = { rock: s.tone('#948b80'), dark: s.tone('#736b63'), snow: s.tone('#e4ebee'), grass: s.tone('grass'), leaf: s.tone('leaf'), scree: s.tone('#a89d8f') }, c = new THREE.Color(), run = runner(s, 'carve', 500, 38), on = (f) => () => root.visible && f(); let drawn = '', prof = VEE, rate = null, foot = null, lip = null, wall = [], fall = null, clock = 1;
  const sideFloor = (x) => 2.0 + LOW + 0.42 * Math.max(0, x - 0.4) - (p.carve / 500) * 0.35, floorAt = (z) => block.at(mid(z), z);
  s.label('waterfall', on(() => !p.ice && p.carve > 200 && lip && [lip[0] + 0.1, lip[1] + 0.12, lip[2]]), { side: 'top', plain: true }); s.label('glacier', on(() => p.ice && [mid(1.4) - 0.6, surf - 0.1, 1.4]), { side: 'top', plain: true });
  s.anchor('teeth', on(() => p.ice && [mid(3.1) - 0.95, ground(prof, -0.95) + 0.05, VD / 2 + 0.04])); s.anchor('wall', on(() => { const x = -1.75; return [mid(0.6) + x, block.at(mid(0.6) + x, 0.6), 0.6]; })); s.anchor('floor', on(() => [mid(1.9) + 0.35, block.at(mid(1.9) + 0.35, 1.9) + 0.05, 1.9])); s.anchor('hanging', on(() => { const x = p.carve > 150 ? 2.3 : 2.1; return [x, Math.max(block.at(x, SIDE), p.ice ? surf + 0.02 : 0), SIDE]; })); s.anchor('fall', on(() => !p.ice && fall && fall(0.5)));
  const draw = (at) => {
    const a = sim.kept[Math.floor(at)], b = sim.kept[Math.min(sim.kept.length - 1, Math.floor(at) + 1)], f = at - Math.floor(at), done = p.carve / 500; prof = a.bed.map((y, i) => y + (b.bed[i] - y) * f); rate = a.rate || sim.kept.at(-2)?.rate;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x = X(i), z = Z(j), k = j * NX + i, u = x - mid(z), rough = smooth(surf - 0.35, surf + 0.9, ground(VEE, u)); let y = ground(prof, u) + rough * (1.5 * (hill(x * 0.8 + 3, z * 0.8) - 0.52) + 0.55 * (hill(x * 2 + 7, z * 2) - 0.5)) + 0.08 * (1 - 0.6 * done) * (hill(x * 4, z * 4 + 3) - 0.5) - z * 0.035;
      // The floor is scooped into a basin; a wall of rubble at the front holds the water back.
      y += done * (0.13 * Math.exp(-(((z - 1.75 + 0.12 * u * u) / 0.13) ** 2)) * smooth(1.7, 1, Math.abs(u)) - 0.36 * Math.exp(-(u * u) / 0.7) * smooth(-2.6, -1.2, z) * smooth(1.75, 1.0, z));
      if (u > 0) { const across = Math.abs(z - SIDE - 0.18 * Math.sin(x * 1.6)), q = sideFloor(u) + (done > 0.02 ? 1.5 * Math.max(0, across - 0.12 - 0.22 * done) ** 1.25 : 1.05 * across) + 0.05 * hill(x * 5, z * 5); y = Math.min(y, Math.max(q, ground(prof, 0) - 0.2)); }
      H[k] = Math.max(0.08, y);
    }
    for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), y = H[k], sl = (Math.abs(y - H[Math.min(n - 1, k + 1)]) + Math.abs(y - H[Math.min(n - 1, k + NX)])) / block.dx, g = hill(x * 2.4 + 5, z * 2.4), green = p.ice ? 0 : smooth(1.9, 0.9, sl) * smooth(3.7, 2.7, y); c.copy(COL.rock).lerp(COL.dark, g * 0.9).lerp(COL.scree, 0.5 * smooth(0.5, 1.2, sl) * smooth(2.4, 1.4, sl)).lerp(COL.grass, green).lerp(COL.leaf, green * 0.45 * g).lerp(COL.snow, smooth(surf - 0.2, surf + 0.5, y + g * 0.5) * smooth(3, 1.6, sl)).toArray(C, k * 3); }
    block.draw(); const dirt = s.tone('#7d746a'), blue = s.tone('#cfe5ee'), flat = -5;
    ice.visible = p.ice; if (p.ice) ice.fit((x, z) => { const u = x - mid(z); return u > 1.9 ? Math.max(surf - z * 0.035, sideFloor(u) + 0.85) - 0.02 * u : surf - z * 0.035 + 0.12 * (1 - (u / 2.6) ** 2) + 0.025 * (hill(x * 3, z * 3) - 0.5); }, (x, z, deep) => { const u = x - mid(z), seam = z > SIDE ? Math.exp(-(((u - 1.05 - 0.12 * Math.sin(z * 2)) / 0.09) ** 2)) : 0; return c.copy(COL.snow).lerp(blue, 0.75 * hill(u * 6 + 3, z * 0.8)).lerp(dirt, clamp(0.85 * seam + 0.75 * smooth(0.3, 0, deep), 0, 0.9)); });
    const level = floorAt(2.3) + 0.02; lake.visible = !p.ice && done > 0.25; if (lake.visible) lake.fit((x, z) => (Math.abs(x - mid(z)) < 1.9 && z < 1.75 ? level : flat), () => c.set('#4f9bb8'));
    const L = Array.from({ length: 50 }, (_, i) => { const z = -VD / 2 + (i / 49) * VD, x = mid(z); return [x, block.at(x, z) + 0.03, z]; }); river.set(L, 0.055); river.visible = !p.ice;
    // The brook of the side valley: along its floor to the lip, then down the wall.
    const path = []; for (let i = 0; i < 60; i++) { const x = 4.6 - i * 0.075, z = SIDE + 0.18 * Math.sin(x * 1.6), y = block.at(x, z); if (path.length > 4 && path.at(-1)[1] - y > 0.17) break; path.push([x, y + 0.025, z]); } lip = path.at(-1); const drop = lip[1] - block.at(lip[0] - 0.32, lip[2]) > 0.6 || p.carve > 150; brook.set(Array.from({ length: 24 }, (_, i) => path[Math.round((i / 23) * (path.length - 1))]), 0.035); brook.visible = !p.ice; wall = [lip]; for (let x = lip[0] - 0.02, fell = false; x > lip[0] - 2.6; x -= 0.02) { const y0 = block.at(x, lip[2]), y = Math.max(y0 + 0.035, lip[1] - 14 * (lip[0] - x) ** 2, lake.visible ? level + 0.01 : 0); if (fell && y0 - block.at(x - 0.1, lip[2]) < 0.06) break; if (lip[1] - y > 0.3) fell = true; wall.push([x, y, lip[2]]); if (lake.visible && y <= level + 0.011) break; }
    foot = wall.at(-1); const way = wall.map((q, i, L) => (i ? Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]) : 0)); for (let i = 1; i < way.length; i++) way[i] += way[i - 1]; fall = (u) => { const g = u * way.at(-1); let i = 1; while (i < way.length - 1 && way[i] < g) i++; const e = (g - way[i - 1]) / Math.max(1e-6, way[i] - way[i - 1]), A = wall[i - 1], B = wall[i]; return [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e, A[2]]; };
    fallW.visible = !p.ice && drop && wall.length > 4; if (fallW.visible) fallW.set(Array.from({ length: 20 }, (_, i) => fall(i / 19)), 0.075);
    TR.forEach((o, i) => { const y = block.at(o.x, o.z), sl = Math.abs(block.at(o.x + 0.08, o.z) - block.at(o.x - 0.08, o.z)) / 0.16 + Math.abs(block.at(o.x, o.z + 0.08) - block.at(o.x, o.z - 0.08)) / 0.16, ok = !p.ice && y < 3 && sl < 1.7 && Math.abs(o.x - mid(o.z)) > 0.16 && (!lake.visible || y > level + 0.05); parts.forEach((m) => (ok ? m.turn(i, o.x, y - 0.02, o.z, o.h, o.q) : m.hide(i))); }); parts.forEach((m) => m.done()); const hz = 2.5, hx = mid(hz) + 0.5; hut.visible = !p.ice && done > 0.6; hut.position.set(hx, block.at(hx, hz) - 0.01, hz);
    bites.forEach((g, i) => { const u = (i - 6) * 0.3, q = clamp((u * VU) / VSTEP + 32, 0, VX - 1), r = rate ? rate[Math.round(q)] : 0, sl = (ground(prof, u + 0.1) - ground(prof, u - 0.1)) / 0.2, l = Math.hypot(sl, 1), x = u + mid(VD / 2), y = ground(prof, u) - (VD / 2) * 0.035; const a = [x, y, VD / 2 + 0.05]; g.set(a, [a[0] + (sl / l) * r * 0.62, a[1] - (1 / l) * r * 0.62, a[2]]); if (!p.ice || y > surf - 0.25) g.visible = false; });
  };
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); sim.until(51, 7); const at = Math.min(p.carve / 10, sim.kept.length - 2), key = `${at}|${p.ice}`; if (at >= 0 && key !== drawn) { drawn = key; draw(at); }
      ST.forEach((q, i) => { q.u = (q.u + dt * 0.022) % 1; const z = -VD / 2 + 0.05 + q.u * (VD - 0.1), u = q.e === 0 ? 1.05 + 0.12 * Math.sin(z * 2) + q.j : q.e === 1 ? -2.15 + q.j : 2.05 + q.j, x = mid(z) + u, y = surf - z * 0.035 + 0.12 * (1 - (u / 2.6) ** 2); if (p.ice && (q.e !== 0 || z > SIDE)) stones.at(i, x, Math.max(y, block.at(x, z)) + 0.01, z, q.k); else stones.hide(i); }); stones.done();
      for (let i = 0; i < 60; i++) { if (p.ice || !lip || !fallW.visible) { drops.hide(i); continue; } const q = (i * 0.618 + t * 0.35) % 1, v = fall(q); drops.at(i, v[0] - 0.03 + 0.03 * Math.sin(i * 7), v[1] + 0.03, v[2] + 0.08 * Math.cos(i * 5), 0.6 + q); } drops.done();
      if ((clock += dt) < 0.12) return; clock = 0; const deep = VEE[32] - prof[32], half = prof.filter((y) => y < prof[32] + 150).length * VSTEP;
      s.read('a', p.ice ? `Up to ${fmt(Math.round((SURF - prof[32]) / 10) * 10)} m thick` : 'Gone: a river, or a lake'); s.read('b', `Lowered by ${fmt(Math.round(deep / 5) * 5)} m`); s.read('c', `${fmt(Math.round(half / 10) * 10)} m, at 150 m above the floor`);
    },
    chart(ctx, w, h, c2) {
      const k = (h - 16) / 950, x0 = w / 2, X1 = (i) => x0 + (i - 32) * VSTEP * k, Y1 = (y) => h - 6 - (y - 110) * k; const trace = (b, col, dash) => { ctx.beginPath(); b.forEach((y, i) => ctx[i ? 'lineTo' : 'moveTo'](X1(i), Y1(y))); ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke(); ctx.setLineDash([]); };
      if (p.ice) { ctx.beginPath(); let open = false; prof.forEach((y, i) => { if (y < SURF) { if (!open) { ctx.moveTo(X1(i), Y1(SURF)); open = true; } ctx.lineTo(X1(i), Y1(y)); } }); ctx.closePath(); ctx.fillStyle = c2.cold; ctx.globalAlpha = 0.22; ctx.fill(); ctx.globalAlpha = 1; }
      trace(VEE, c2.muted, [5, 5]); trace(prof, c2.accent, []); const tx = w < 480 ? 8 : X1(60); label(ctx, w < 480 ? 'before: a V' : 'before the ice: a V', tx, Y1(700), { color: c2.muted, size: 11 }); label(ctx, w < 480 ? `${(p.carve * 1000).toLocaleString('en-US')} years` : `after ${fmt(p.carve)} thousand years`, tx, Y1(520), { color: c2.accent, size: 11 });
    },
  };
}

// ---------- the rising sea ----------

// One unit is 25 m of height. Rise in metres if a store melts completely, with its ice in million cubic kilometres (BedMachine, Farinotti et al. 2019).
const STORE = { ant: [57.9, 26.9, 'Antarctica'], green: [7.4, 2.99, 'Greenland'], small: [0.3, 0.158, 'All mountain glaciers'] }, M = 1 / 25, SEA0 = 1.35;

function sea(s) {
  const { p, THREE } = s, root = s.add(s.group()), hill = noise(s.rng(5)), rand = s.rng(9), W = 9.6, D = 5;
  const block = land(s, { nx: 130, nz: 68, w: W, d: D, floor: 0, layers: [[1.2, '#9a8468'], [0.6, '#877868'], [0, '#756b62']], tex: 'grass', size: 1.2 }), { H, C, NX, n, X, Z } = block; root.add(block.mesh);
  const shape = (x, z) => { const q = x + 0.35 * Math.sin(z * 1.1) + 0.12 * Math.sin(z * 2.7), m = q < -2 ? -26 + 28 * smooth(-4.6, -1.9, q) : q < 1.6 ? 2 + 7 * smooth(-1.9, 1.6, q) : 9 + 88 * smooth(1.3, 5.1, q) + 10 * smooth(2.2, 3.6, q) * (hill(x * 1.2, z * 1.2) - 0.4); return SEA0 + m * M + 0.03 * (hill(x * 2.2, z * 2.2) - 0.5); };
  const COL = ['sand', 'grass', 'leaf', 'stone'].map((k) => s.tone(k)), c = new THREE.Color(); for (let k = 0; k < n; k++) { const x = X(k % NX), z = Z((k / NX) | 0), y = shape(x, z), g = hill(x * 1.7, z * 1.7 + 4), m = (y - SEA0) / M; H[k] = y; c.copy(COL[1]).lerp(COL[2], g * 0.7).lerp(COL[0], smooth(3.2, 1.6, m)).lerp(COL[3], 0.7 * smooth(70, 95, m + g * 20)).toArray(C, k * 3); } block.draw();
  const wet = cover(s, block, W, D, { sides: ['#4d97b8', '#1f5f84'], rough: 0.12, opacity: 0.72 }); root.add(wet); wet.children.forEach((o, i) => { if (i) { o.material = s.mat(s.tone('water').lerp(s.tone('deep'), 0.35), { opacity: 0.6, plain: true, side: 'double' }); } else { o.castShadow = false; o.receiveShadow = false; } });
  const put = (o, x, z, turn = 0) => { o.position.set(x, shape(x, z) - 0.015, z); o.rotation.y = turn; root.add(o); return o; };
  // A town by the sea: houses 8 m high, blocks of flats up to 60 m, a lighthouse of 30 m, all to the same scale.
  const WALL = ['white', 'plaster', '#e8d3b0', '#d9b8a0']; [[-1.35, 1.9], [-0.85, 1.35], [-1.3, 0.75], [-0.4, 1.95], [0.1, 1.45], [-0.75, 0.1], [-1.2, -0.7], [-0.65, -1.35], [0.65, 2.0], [-1.25, -1.9], [1.15, 1.55]].forEach(([x, z], i) => put(house(s, { w: 0.42, h: 0.2, d: 0.32, wall: WALL[i % 4], chimney: i % 2 === 0 }), x, z, ((i * 37) % 7) * 0.12 - 0.3)); put(tower(s, { w: 0.62, h: 60 * M, d: 0.55, name: 'white', floors: 18 }), 0.95, -0.35, 0.12); put(tower(s, { w: 0.55, h: 40 * M, d: 0.6, name: 'plaster', floors: 12 }), 0.15, -1.25, -0.1); put(tower(s, { w: 0.5, h: 28 * M, d: 0.5, name: 'stone', floors: 9 }), 0.1, 0.35, 0.2);
  const light = s.group(s.blob(0.42, 'rock', { bump: 0.3, squash: [1.1, 0.5, 1], seed: 5, seg: 3 }), s.lathe([[0.16, 0.1], [0.14, 0.4], [0.115, 0.8], [0.1, 1.02]], 'white', { rough: 0.5 }), s.lathe([[0.146, 0.42], [0.134, 0.6]], 'red', { rough: 0.5 }), s.lathe([[0.1235, 0.76], [0.113, 0.92]], 'red', { rough: 0.5 }), s.cyl(0.15, 0.03, 'black', { at: [0, 1.03, 0] }), s.cyl(0.075, 0.13, 'glass', { at: [0, 1.1, 0], opacity: 0.5 }), s.ball(0.045, 'yellow', { at: [0, 1.1, 0], glow: 0.8 }), s.cone(0.11, 0.1, 'red', { at: [0, 1.21, 0] })); light.position.set(-2.35, SEA0 + 0.02, -1.35); root.add(light);
  const far = put(house(s, { w: 0.42, h: 0.2, d: 0.32 }), 4.35, 0.9, -0.5); for (let i = 0; i < 26; i++) { const x = rand.range(1.7, 4.5), z = rand.range(-2.3, 2.3); if (Math.hypot(x - 4.35, z - 0.9) < 0.45) continue; put(tree(Object.create(s, { low: { value: true } }), { h: rand.range(0.32, 0.6), seed: i, kind: i % 3 ? 'round' : 'pine' }), x, z); }
  const boat = sailboat(s, { l: 0.75 }); root.add(boat); const staff = s.group(); for (let i = 0; i < 7; i++) staff.add(s.cyl(0.05, 10 * M, i % 2 ? 'white' : 'red', { at: [0, (i * 10 + 5) * M, 0], r: 0 })); staff.add(s.cyl(0.06, SEA0, 'steel', { at: [0, -SEA0 / 2, 0] }), s.ball(0.07, 'red', { at: [0, 70 * M + 0.03, 0] })); staff.position.set(-4.35, SEA0, D / 2 + 0.12); root.add(staff);
  for (const m of [0, 30, 60]) s.label(m ? `${m} m` : 'today', () => root.visible && [-4.42, SEA0 + m * M, D / 2 + 0.16], { side: 'left', plain: true });
  // The three stores, as blocks of ice whose volumes compare like the real ones.
  const store = (key, x, z) => { const a = 0.5 * Math.cbrt(STORE[key][1]), g = s.group(), body = s.box(a, a, a, 'ice', { r: a * 0.1, rough: 0.25 }), snow = s.box(a * 0.98, a * 0.06, a * 0.98, 'white', { r: a * 0.03, tex: 'snow' }), pool = s.disc(a * 0.72, 'water', { opacity: 0.55, at: [0, 0.006, 0] }); g.add(body, snow, pool); g.position.set(x, 0, z); root.add(g); s.label(STORE[key][2], () => root.visible && [x, Math.max(0.12, a * Math.cbrt(1 - p[key] / 100)) + 0.05, z], { side: 'top', plain: true }); return { key, a, body, snow, pool }; }, stores = [store('ant', 3.3, 3.5), store('green', 1.75, 3.6), store('small', 0.75, 3.65)];
  const rise = () => (p.ant * STORE.ant[0] + p.green * STORE.green[0] + p.small * STORE.small[0]) / 100, on = (f) => () => root.visible && f(); let level = -1, clock = 1, auto = -1;
  s.anchor('staff', on(() => [-4.35, SEA0 + 15 * M, D / 2 + 0.17])); s.anchor('surface', on(() => [-3.4, SEA0 + rise() * M + 0.01, 1.4])); s.anchor('town', on(() => [-0.85, Math.max(shape(-0.85, 1.35) + 0.3, SEA0 + rise() * M), 1.35])); s.anchor('hill', on(() => [far.position.x, far.position.y + 0.32, far.position.z])); s.anchor('blocks', on(() => [3.3 + 0.35, 0.8 * Math.cbrt(1 - p.ant / 100) + 0.1, 4.0])); s.anchor('light', on(() => [-2.35, SEA0 + 1.0, -1.2]));
  return {
    root, play() { auto = 0; s.set('small', 0); s.set('green', 0); s.set('ant', 0); }, stop() { auto = -1; },
    update(dt, t) {
      if (auto >= 0) { auto += dt; s.set('small', clamp(auto * 80, 0, 100)); s.set('green', clamp((auto - 1.2) * 32, 0, 100)); s.set('ant', clamp((auto - 4.5) * 14, 0, 100)); if (auto > 11.8) auto = -1; }
      const r = rise(), y = SEA0 + r * M; if (Math.abs(y - level) > 0.0005) { level = y; wet.fit(() => y, (_, __, deep) => c.copy(s.tone('water')).lerp(s.tone('deep'), clamp(deep * 0.45, 0, 0.75))); }
      boat.position.set(-3.3 + 0.12 * Math.sin(t * 0.3), y + 0.012 * Math.sin(t * 1.7), 0.35); boat.rotation.set(0.03 * Math.sin(t * 1.3), 0.5, 0.03 * Math.sin(t * 1.1)); for (const q of stores) { const k = Math.max(0.001, Math.cbrt(1 - p[q.key] / 100)); q.body.visible = q.snow.visible = p[q.key] < 99.9; q.body.scale.setScalar(k); q.body.position.y = (q.a * k) / 2; q.snow.scale.setScalar(k); q.snow.position.y = q.a * k; q.pool.scale.setScalar(p[q.key] > 0.5 ? 0.75 + 0.35 * (p[q.key] / 100) : 0.001); }
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', r < 0.05 ? 'As today' : `${fmt(r, 1)} m higher`); s.read('b', `${fmt(100 * (1 - (p.ant * STORE.ant[1] + p.green * STORE.green[1] + p.small * STORE.small[1]) / 100 / (STORE.ant[1] + STORE.green[1] + STORE.small[1])), 0)} % of the ice`); s.read('c', r < 1 ? 'Dry' : r < 9 ? 'The harbour and the streets by the sea are flooded' : r < 40 ? 'All under water' : 'Only the hills stand out of the sea');
    },
    chart(ctx, w, h, c2) {
      const max = 70, x0 = 150, k = (w - x0 - 70) / max, rows = [['small', 'mountain glaciers'], ['green', 'Greenland'], ['ant', 'Antarctica']]; let sum = 0; rows.forEach(([key, name], i) => { const y = 14 + i * 26, full = STORE[key][0], v = (p[key] * full) / 100; label(ctx, name, x0 - 10, y + 12, { color: c2.muted, size: 11, align: 'right' }); ctx.strokeStyle = c2.rule; ctx.strokeRect(x0 + 0.5, y + 0.5, full * k, 16); ctx.fillStyle = c2.cold; ctx.fillRect(x0, y, v * k, 17); label(ctx, `${fmt(full, 1)} m`, x0 + full * k + 8, y + 12, { color: c2.muted, size: 11 }); sum += v; });
      label(ctx, 'together', x0 - 10, 14 + 78 + 13, { color: c2.ink, size: 12, align: 'right', weight: 600 }); ctx.fillStyle = c2.accent; ctx.fillRect(x0, 14 + 78, Math.max(1, sum * k), 18); label(ctx, `${fmt(sum, 1)} m`, x0 + sum * k + 8, 14 + 78 + 13, { color: c2.ink, size: 12, weight: 600 });
    },
  };
}

// ---------- floating ice and ice on land ----------

function bowls(s) {
  const { p } = s, root = s.add(s.group()), W = 2.3, D = 1.5, HT = 1.55, ICE = 0.62, FILL = 0.72, STONE = 0.98, A = W * D; root.add(table(s, { w: 7.2, d: 3, y: 0, h: 0.14, legs: 0 })); root.position.y = 0.14;
  const tank = (x, onLand) => {
    const g = s.group(); g.position.x = x; root.add(g); for (const [w, d, X, Z] of [[W, 0.04, 0, -D / 2], [W, 0.04, 0, D / 2], [0.04, D, -W / 2, 0], [0.04, D, W / 2, 0]]) g.add(s.box(w, HT, d, 'glass', { at: [X, HT / 2, Z], opacity: 0.16, r: 0.01 })); g.add(s.box(W + 0.04, 0.05, D + 0.04, 'glass', { at: [0, 0.025, 0], opacity: 0.4, r: 0.01 }));
    for (const z of [-1, 1]) g.add(s.box(W + 0.05, 0.03, 0.05, 'steel', { at: [0, HT, z * D / 2], r: 0.008 })); for (const X of [-1, 1]) g.add(s.box(0.05, 0.03, D + 0.05, 'steel', { at: [X * W / 2, HT, 0], r: 0.008 }));
    const wet = s.box(W - 0.05, 1, D - 0.05, 'water', { opacity: 0.5, cast: false, r: 0 }), ice = s.sculpt([{ ball: [0, 0, 0], r: [0.52, 0.36, 0.42] }, { ball: [0.2, 0.14, 0.05], r: [0.3, 0.28, 0.3] }, { ball: [-0.24, 0.08, -0.06], r: [0.26, 0.3, 0.3] }], 'ice', { cell: 0.045, melt: 0.16, rough: 0.2 }); if (onLand) g.add(s.box(1.05, STONE, 0.9, 'rock', { at: [0, STONE / 2 + 0.05, 0], r: 0.09, tex: 'stone', texSize: 1.2 })); g.add(wet, ice);
    const line = s.tube([[-W / 2, FILL, D / 2 + 0.025], [0, FILL, D / 2 + 0.025], [W / 2, FILL, D / 2 + 0.025]], 0.012, 'hot', { cast: false }); g.add(line); const falls = s.many('ball', 14, 'water', { r: 0.028, cast: false }); g.add(falls.mesh); return { g, x, onLand, wet, ice, falls };
  }, tanks = [tank(-1.65, true), tank(1.65, false)], run = runner(s, 'melted', 100, 9), on = (f) => () => root.visible && f(); let clock = 1;
  // Volumes: the tank holds what it held; meltwater from the stone is new, meltwater of floating ice fills the hole the ice had made.
  const levelOf = (land1) => { const f = p.melted / 100; if (!land1) return FILL; const y = FILL + (0.917 * ICE * f) / (A - 1.05 * 0.9); return y <= STONE ? y : STONE + (0.917 * ICE * f - (STONE - FILL) * (A - 1.05 * 0.9)) / A; };
  s.label('ice on a stone', on(() => [-1.65, HT + 0.16, 0]), { side: 'top', plain: true }); s.label('floating ice', on(() => [1.65, HT + 0.16, 0]), { side: 'top', plain: true });
  s.anchor('dry', on(() => [-1.35, 0.14 + STONE + 0.3, 0.42])); s.anchor('floats', on(() => [1.95, 0.14 + FILL + 0.02, 0.45])); s.anchor('mark', on(() => [-0.95, 0.14 + levelOf(true), D / 2 + 0.03]));
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); const k = Math.cbrt(Math.max(0, 1 - p.melted / 100)); for (const q of tanks) { const y = levelOf(q.onLand); q.wet.scale.y = y - 0.05; q.wet.position.y = (y + 0.05) / 2; q.ice.visible = k > 0.03; q.ice.scale.setScalar(Math.max(0.01, k)); q.ice.position.y = q.onLand ? STONE + 0.05 + 0.33 * k : FILL - 0.2 * k + 0.008 * Math.sin(t * 1.6); q.ice.rotation.y = q.onLand ? 0.3 : 0.3 + 0.1 * Math.sin(t * 0.4); for (let i = 0; i < 14; i++) { const u = (i / 14 + t * 0.6) % 1; if (q.onLand && p.melted > 1 && p.melted < 99) q.falls.at(i, 0.545 * Math.sign(i % 2 ? 1 : -1), STONE - u * u * (STONE - y), 0.1 * ((i % 5) - 2), 0.8); else q.falls.hide(i); } q.falls.done(); }
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', `Water ${fmt((levelOf(true) - FILL) * 100, 0)} mm higher`); s.read('b', 'Water 0 mm higher'); s.read('c', `${fmt(p.melted, 0)} % of the ice`);
    },
    chart(ctx, w, h, c) { const L = (f) => Array.from({ length: 21 }, (_, i) => [i * 5, f(i * 5)]), up = (m) => { const v = (0.917 * ICE * m) / 100, room = (STONE - FILL) * (A - 1.05 * 0.9); return 100 * (v < room ? v / (A - 1.05 * 0.9) : STONE - FILL + (v - room) / A); }, { mx, my } = plot(ctx, { x: 46, y: 14, w: w - 170, h: h - 40, xmax: 100, ymax: 30, c, series: [{ data: L(up), color: c.hot, width: 2.6 }, { data: L(() => 0.3), color: c.cold, width: 2.6 }] }); label(ctx, 'rise of the water (mm)', 52, 12, { color: c.muted, size: 11 }); label(ctx, 'ice melted →', mx(100), h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'ice on a stone', mx(100) + 8, my(up(100)) + 4, { color: c.hot, size: 11 }); label(ctx, 'floating ice', mx(100) + 8, my(0), { color: c.cold, size: 11 }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.melted), my(up(p.melted)), 5, 0, 7); ctx.fill(); },
  };
}
