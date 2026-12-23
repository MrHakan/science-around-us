// Rivers at work. Five scenes: a plateau that a river cuts into a canyon (stream power law on a grid, with hard and
// soft layers), the bed where pebbles do the cutting, a winding river that moves over its plain (Howard & Knutson's
// rule), the corkscrew flow inside one bend with a glass of tea beside it, and a delta that grows into the sea.
import { fmt, clamp, plot, label } from '../kit.js';
import { tree, house, tower, vessel } from '../sim/props.js';
import { dress } from '../sim/surfaces.js';

const D0 = { age: 6, lift: 2.2, layers: true, rain: true, load: 45, years: 0, banks: 1, pace: 1, follow: 'all' };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export default {
  id: 'rivers',
  label: 'A high plateau of layered rock, cut open, with a river that has sawn a deep canyon with side valleys into it',
  shadow: 6.5,
  views: {
    home: { from: [-1.7, 8.2, 9.2], at: [0, 0.95, 0.15] },
    walls: { from: [-2.6, 4.6, 6.4], at: [0.35, 1.35, 0.9] },
    deep: { from: [0.4, 2.5, 7.4], at: [0.3, 1.35, 1.5] },
    bed: { from: [1.2, 3.3, 8.8], at: [0, 1.0, 0] },
    hits: { from: [0.7, 1.75, 4.6], at: [0.1, 0.85, 0.5] },
    wind: { from: [0, 8.6, 7.6], at: [0, 0, 0.25] },
    loop: { from: [0.4, 4.6, 4.8], at: [0.4, 0, 0.3] },
    bend: { from: [1.1, 4.8, 9.2], at: [0.2, 0.7, 0.4] },
    section: { from: [0.75, 2.2, 7.2], at: [0.75, 0.85, 2.2] },
    glass: { from: [-4.1, 2.6, 6.2], at: [-4.6, 0.62, 1.7] },
  },
  params: {
    mode: { label: 'Show', value: 'canyon', options: [{ value: 'canyon', label: 'Canyon', view: 'home' }, { value: 'bed', label: 'River bed' }, { value: 'wind', label: 'Winding river' }, { value: 'bend', label: 'Inside a bend' }] },
    age: { label: 'Years of cutting', min: 0, max: 6, step: 0.05, value: D0.age, unit: 'million', digits: 1, when: (p) => p.mode === 'canyon' },
    lift: { label: 'Land above the sea', min: 0.2, max: 2.4, step: 0.1, value: D0.lift, unit: 'km', digits: 1, when: (p) => p.mode === 'canyon' },
    layers: { label: 'Hard and soft layers', value: true, when: (p) => p.mode === 'canyon' },
    rain: { label: 'Rain and rockfalls', value: true, when: (p) => p.mode === 'canyon' },
    load: { label: 'Sand and pebbles', min: 0, max: 100, step: 1, value: D0.load, unit: '% of what it can carry', when: (p) => p.mode === 'bed' },
    years: { label: 'Years', min: 0, max: 600, step: 1, value: 0, when: (p) => p.mode === 'wind' },
    banks: { label: 'The banks are', value: 1, options: [{ value: 1, label: 'Loose sand' }, { value: 0.3, label: 'Clay and tree roots' }], when: (p) => p.mode === 'wind' },
    pace: { label: 'Speed of the water', min: 0.2, max: 2, step: 0.1, value: 1, unit: 'm/s', digits: 1, when: (p) => p.mode === 'bend' },
    follow: { label: 'Follow the water', value: 'all', options: [{ value: 'all', label: 'All of it' }, { value: 'top', label: 'Near the surface' }, { value: 'low', label: 'Near the bed' }], when: (p) => p.mode === 'bend' },
  },
  actions: { cut: { label: 'Cut the canyon', primary: true }, pass: 'Let 600 years pass', stir: 'Stir the tea', reset: 'Reset' },
  readouts: { a: { canyon: 'Size', bed: 'Stones', wind: 'Time', bend: 'Outside' }, b: { canyon: 'Cutting now', bed: 'Covered', wind: 'Length', bend: 'Inside' }, c: { canyon: 'Carried away', bed: 'Cutting speed', wind: 'Loops', bend: 'Water level' } },
  notes: {
    rim: { title: 'The old surface', text: 'Six million years ago the whole block was this high. Everything missing between the walls has been carried to the sea.' },
    river: { title: 'The river', text: 'It only cuts straight down, by a few hairs’ breadths each year. It is far narrower than its canyon.' },
    pebble: { title: 'A pebble at work', text: 'The current lifts it, drops it, and every landing chips off a speck of rock. Clear water alone hardly cuts at all.' },
    outer: { title: 'The outside of a bend', text: 'Water runs fast here and eats into the bank. This side moves outwards.' },
    swirl: { title: 'Corkscrew', text: 'In a bend the top water drifts to the outside and the bottom water to the inside, while all of it runs downstream.' },
    tea: { title: 'A glass of tea', text: 'Stir it and let it spin. The leaves do not fly to the edge: the slow water at the bottom sweeps them to the middle.' },
  },
  anchors: ['stairs', 'soft', 'skyscraper', 'side', 'chip', 'cover', 'inner', 'lake', 'cottage', 'neck', 'topflow', 'lowflow', 'bar', 'cliff'],
  chart: { height: 132, label: 'The canyon in its true proportions, the cutting speed of a bed, the length of the river or the depth across a bend' },

  build(s) {
    const { p } = s, scenes = { canyon: canyon(s), bed: bed(s), wind: wind(s), bend: bend(s) };
    s.ground(-0.02);
    const go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.());
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        cut() { stop(); go('canyon'); scenes.canyon.play(); }, pass() { stop(); go('wind'); scenes.wind.play(); }, stir() { go('bend'); scenes.bend.stir(); },
        reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); scenes.bed.start(); },
      },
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
 * strata: a texture with the colours of the layers from the floor (0) to `top`, laid on by height.
 */
function land(s, { nx, nz, w, d, floor = 0, layers = [[0, 'soil']], tex = 'rock', size = 2, strata, top = 1 }) {
  const { THREE, TSL: T } = s, NX = nx + 1, NZ = nz + 1, n = NX * NZ, H = new Float32Array(n), C = new Float32Array(n * 3).fill(1), g = new THREE.Group(), dx = w / nx, dz = d / nz;
  const stuff = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) dress(stuff, { tex, size, bump: 0.9, shade: 0.75 });
  if (strata) { const at = T.vec2(0.5, T.positionGeometry.y.sub(floor).div(top - floor)); stuff.colorNode = (stuff.colorNode || T.materialColor).mul(T.texture(strata, at).rgb); }
  const make = (P, N, K, I) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setAttribute('color', new THREE.BufferAttribute(K, 3)); q.setIndex(I); const m = new THREE.Mesh(q, stuff); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return q; };
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = [], X = (i) => -w / 2 + i * dx, Z = (j) => -d / 2 + j * dz;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; P[k * 3] = X(i); P[k * 3 + 2] = Z(j); if (i < nx && j < nz) I.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1); }
  const skin = make(P, N, C, I);
  // The corners along each cut face, from left to right as seen from outside.
  const run = (a, f) => Array.from({ length: a + 1 }, (_, i) => f(i)), edges = [[run(nx, (i) => nz * NX + i), 0, 1], [run(nz, (j) => (nz - j) * NX + nx), 1, 0], [run(nx, (i) => nx - i), 0, -1], [run(nz, (j) => j * NX), -1, 0]];
  const faces = edges.map(([line, ax, az]) => {
    const m = line.length, L = layers.length, FP = new Float32Array(m * L * 6), FN = new Float32Array(m * L * 6), FC = new Float32Array(m * L * 6), FI = [];
    layers.forEach(([, colour], k) => { const c = strata ? new THREE.Color('#ffffff') : s.tone(colour); line.forEach((v, i) => { for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3; FP[o] = P[v * 3]; FP[o + 2] = P[v * 3 + 2]; FN[o] = ax; FN[o + 2] = az; c.toArray(FC, o); } if (i < m - 1) { const a = (k * m + i) * 2; FI.push(a, a + 2, a + 3, a, a + 3, a + 1); } }); });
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

// ---------- the canyon ----------

// 20 × 13 km of plateau; 0.42 scene units to the kilometre, but 1.25 upwards: heights are drawn three times too tall.
const WIDE = 0.42, HIGH = 1.25, RIM = 2.45, CNX = 132, CNZ = 86, CELL = 20 / CNX;
// Name, thickness in km, how steep it can stand, how fast it wears, colour. The order of the Grand Canyon.
const ROCK = [['Kaibab limestone', 0.16, 1.5, 0.75, '#cfc2a4'], ['Coconino sandstone', 0.11, 2, 0.7, '#e2d3b0'], ['Hermit shale', 0.1, 0.25, 1.7, '#96503c'], ['Supai sandstone', 0.29, 0.5, 1.1, '#b0705a'], ['Redwall limestone', 0.18, 2, 0.65, '#a85c46'], ['Muav limestone', 0.11, 0.5, 1, '#a08d72'], ['Bright Angel shale', 0.13, 0.22, 1.8, '#8b9079'], ['Tapeats sandstone', 0.08, 1.6, 0.7, '#84634a'], ['Vishnu schist', 9, 0.75, 0.6, '#5d5355']];
const rockAt = (km) => { let y = km; for (const L of ROCK) { if (y < L[1]) return L; y -= L[1]; } return ROCK.at(-1); };
const course = (z) => 0.95 * Math.sin(z * 0.55 + 0.5) + 0.3 * Math.sin(z * 1.35 + 1) + 0.4; // the line of the river, km
const TAU = 5.2, WEAR = 0.075, HALF = 0.19;

/** Six million years of rivers on a grid. until(t, ms) works on for at most `ms`; at(t) gives the depth of every corner in km. */
function erosion({ lift, layers, rain }, rand) {
  const NX = CNX + 1, NZ = CNZ + 1, n = NX * NZ, h = new Float32Array(n), water = new Uint8Array(n), to = new Int32Array(n), far = new Float32Array(n), area = new Float32Array(n), head = new Int32Array(n), next = new Int32Array(n), stack = new Int32Array(n), hill = noise(rand);
  // Steepness and softness of the rock for every 5 m of depth.
  const steep = new Float32Array(600), soft = new Float32Array(600); for (let i = 0; i < 600; i++) { const L = layers ? rockAt(i * 0.005) : [0, 0, 0.55, 1]; steep[i] = L[2]; soft[i] = L[3]; }
  const bin = (y) => Math.min(599, Math.max(0, Math.floor(-y * 200))), DT = 0.05, SIDE = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i - CNX / 2) * CELL, z = (j - CNZ / 2) * CELL, d = Math.abs(x - course(z)), k = j * NX + i; water[k] = d < HALF ? 1 : 0; h[k] = -0.05 * Math.exp(-d) + 0.0045 * d + 0.05 * (hill(x * 0.7 + 9, z * 0.7 + 9) - 0.6) + 0.03 * (hill(x * 2 + 3, z * 2 + 5) - 0.5) + 0.008 * rand(); }
  // No hollows at the start: flood the land from the river outwards, so that every drop can run off.
  { const done = new Uint8Array(n), open = Array.from({ length: 400 }, () => []), q = (y) => clamp(Math.floor((y + 0.12) * 1800), 0, 399); for (let i = 0; i < n; i++) if (water[i]) { h[i] = -0.07; done[i] = 1; open[q(-0.07)].push(i); } for (let b = 0; b < 400; b++) while (open[b].length) { const i = open[b].pop(), x = i % NX, z = (i / NX) | 0; for (const [a, c, d] of SIDE) { const X = x + a, Z = z + c, k = Z * NX + X; if (X < 0 || Z < 0 || X >= NX || Z >= NZ || done[k]) continue; done[k] = 1; if (h[k] <= h[i]) h[k] = h[i] + 2e-4 * d; open[Math.max(b, q(h[k]))].push(k); } } }
  let bed = -0.07, t = 0; const kept = [[0, h.slice(), bed]];
  const step = () => {
    // The river saws down: the faster, the higher it still is above the sea, and slower in hard rock.
    bed -= (Math.max(0, lift + bed) * DT * (0.5 + 0.5 * soft[bin(bed)])) / TAU; for (let i = 0; i < n; i++) if (water[i]) h[i] = bed;
    if (rain) {
      // Every corner drains to its steepest neighbour; the rain collected on the way is the stream there.
      head.fill(-1); area.fill(1); let top = 0;
      for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const i = z * NX + x; to[i] = i; if (!water[i]) { let best = 0; for (let e = 0; e < 8; e++) { const X = x + SIDE[e][0], Z = z + SIDE[e][1]; if (X < 0 || Z < 0 || X >= NX || Z >= NZ) continue; const k = Z * NX + X, sl = (h[i] - h[k]) / SIDE[e][2]; if (sl > best) { best = sl; to[i] = k; far[i] = SIDE[e][2] * CELL; } } } if (to[i] === i) stack[top++] = i; else { next[i] = head[to[i]]; head[to[i]] = i; } }
      for (let q = 0; q < top; q++) for (let k = head[stack[q]]; k >= 0; k = next[k]) stack[top++] = k;
      for (let q = top - 1; q >= 0; q--) { const i = stack[q]; if (to[i] !== i) area[to[i]] += area[i]; }
      // Stream power: wear ∝ √(water) · slope, solved from the river upwards; then too steep a wall falls down.
      for (let q = 0; q < top; q++) { const i = stack[q], r = to[i]; if (r === i) continue; const b = bin(h[i]), F = (WEAR * soft[b] * DT * Math.sqrt(area[i])) / far[i], lim = h[r] + steep[b] * far[i]; let y = (h[i] + F * h[r]) / (1 + F); if (y > lim) y -= (y - lim) * 0.33; h[i] = y; }
    }
    t += DT;
  };
  return {
    until(end, ms) { const stop = performance.now() + ms; while (kept.length * 0.1 <= end + 0.09 && kept.length <= 61) { step(); step(); kept.push([t, h.slice(), bed]); if (performance.now() > stop) break; } },
    at(time) { const u = Math.min(time / 0.1, kept.length - 1), i = Math.floor(u), f = u - i, a = kept[i], b = kept[Math.min(i + 1, kept.length - 1)]; return { a: a[1], b: b[1], f, bed: a[2] + (b[2] - a[2]) * f, t: u * 0.1 }; },
    get length() { return kept.length; },
  };
}

function canyon(s) {
  const { p } = s, root = s.add(s.group()), W = 20 * WIDE, D = CNZ * CELL * WIDE, Y = (km) => RIM + km * HIGH;
  // The colours of the layers, with their fine bedding, as one strip from the floor to the rim.
  const colours = (ctx, w, h) => { const c = new s.THREE.Color(), hill = noise(s.rng(2)); for (let i = 0; i < h; i++) { const km = Math.max(0, ((i + 0.5) / h) * 2.05 - 0.05), L = rockAt(p.layers ? km : 0.4), f = 0.9 + 0.22 * hill(km * 70, 3.5) - 0.1 * (hill(km * 210, 8) > 0.72 ? 1 : 0); c.set(L[4]).multiplyScalar(f); ctx.fillStyle = `#${c.getHexString()}`; ctx.fillRect(0, i, w, 1); } };
  const strip = s.paint(8, 512, colours);
  const block = land(s, { nx: CNX, nz: CNZ, w: W, d: D, floor: Y(-2), top: Y(0.05), layers: [[Y(-2), 'rock']], strata: strip, size: 1.7 }); root.add(block.mesh);
  const flow = ribbon(s, CNZ + 1), grains = s.many('ball', 70, 'sand', { r: 0.016, cast: false }), G = Array.from({ length: 70 }, (_, i) => [i / 70, s.rng(i + 3).range(-0.7, 0.7)]); root.add(flow, grains.mesh);
  const empire = tower(s, { w: 0.085, h: 0.381 * HIGH, d: 0.085, name: 'white', floors: 14 }); root.add(empire);
  const green = s.tone('leaf').lerp(s.tone('grass'), 0.5); // forest on what is left of the old surface
  const xr = (z) => course(z / WIDE) * WIDE, on = (f) => () => root.visible && f(), run = runner(s, 'age', 6, 0.75);
  let model = null, key = '', seen = '', depth = 0, wide = 0, speed = 0, clock = 1, gone = 0, line = [];
  const cutZ = D / 2 - 0.01, edge = (z, side, y) => { let x = xr(z); while (Math.abs(x) < W / 2 - 0.05 && block.at(x, z) < y) x += side * 0.04; return x; };
  s.anchor('rim', on(() => [-2.9, block.at(-2.9, 1.6), 1.6])); s.anchor('river', on(() => [xr(2.35), Y(-depth) + 0.03, 2.35])); s.anchor('stairs', on(() => { const y = Y(-Math.min(depth * 0.5, 0.56)); return [edge(0.5, 1, y) + 0.05, y + 0.04, 0.5]; }));
  s.anchor('soft', on(() => { const y = Y(-Math.min(depth * 0.5, 0.32)); return [edge(cutZ, 1, y) + 0.05, y, cutZ]; })); s.anchor('side', on(() => [2.0, block.at(2.0, 0.3), 0.3])); s.anchor('skyscraper', on(() => empire.visible && [empire.position.x, empire.position.y + 0.45, empire.position.z]));
  s.label('381 m skyscraper', on(() => empire.visible && [empire.position.x, empire.position.y + 0.5, empire.position.z]), { side: 'top', plain: true });
  const draw = () => {
    const { a, b, f, bed } = model.at(p.age), { H, C, n, NX, dx } = block; let sum = 0;
    for (let i = 0; i < n; i++) { const km = a[i] + (b[i] - a[i]) * f; H[i] = Y(km); sum -= km; }
    for (let i = 0; i < n; i++) { const km = (H[i] - RIM) / HIGH, sl = Math.abs(H[i] - H[Math.min(n - 1, i + 1)]) + Math.abs(H[i] - H[Math.min(n - 1, i + NX)]), veg = (1 - smooth(0.03, 0.09, -km)) * (1 - smooth(0.3, 0.8, sl / dx)); C[i * 3] = 1 + (green.r / 0.66 - 1) * veg; C[i * 3 + 1] = 1 + (green.g / 0.56 - 1) * veg; C[i * 3 + 2] = 1 + (green.b / 0.38 - 1) * veg; }
    block.draw(); depth = -bed; gone = (sum / n) * 20 * CNZ * CELL; const now = rockAt(depth);
    speed = Math.max(0, ((p.lift - depth) * (0.5 + 0.5 * (p.layers ? now[3] : 1))) / TAU); // km per million years = mm per year
    line = Array.from({ length: CNZ + 1 }, (_, j) => { const z = -D / 2 + (j / CNZ) * D; return [xr(z), Y(bed) + 0.012, z]; }); flow.set(line, HALF * WIDE * 0.8);
    const y = Y(-0.09); wide = (edge(cutZ - 0.4, 1, y) - edge(cutZ - 0.4, -1, y)) / WIDE; empire.visible = depth > 0.7; empire.position.set(xr(D / 2 - 0.45) + 0.02, Y(bed), D / 2 - 0.45);
  };
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt) {
      run.tick(dt); const k = `${p.lift}|${p.layers}|${p.rain}`; if (k !== key) { if (key) { colours(strip.image.getContext('2d'), 8, 512); strip.needsUpdate = true; } key = k; model = erosion(p, s.rng(11)); seen = ''; }
      model.until(p.age, 9); const now = `${key}|${p.age}|${Math.min(model.length, Math.ceil(p.age * 10) + 1)}`; if (now !== seen) { seen = now; draw(); }
      G.forEach((g, i) => { g[0] = (g[0] + dt * 0.09) % 1; const z = (g[0] - 0.5) * D, x = xr(z) + g[1] * HALF * WIDE * 0.7; grains.at(i, x, Y(-depth) + 0.025, z, 1); }); grains.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(depth, 2)} km deep, ${wide < 0.05 ? 'only as wide as the river' : `${wide > 0.6 ? fmt(wide, 0) : fmt(wide, 1)} km wide`}`); s.read('b', `${fmt(speed, 2)} mm a year, in ${p.layers ? rockAt(depth)[0] : 'one kind of rock'}`); s.read('c', `${fmt(Math.max(0, gone), 0)} km³ of rock from this block`);
    },
    chart(ctx, w, h, c) {
      // The cut face again, as wide and as high as it really is: 20 km by 2 km.
      const { H, NX, NZ } = block, k = (w - 90) / 20, y0 = 26, X = (i) => 14 + (i / CNX) * 20 * k, top = (i) => y0 - ((H[(NZ - 8) * NX + i] - RIM) / HIGH) * k, base = y0 + 1.9 * k;
      ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), base); for (let i = 0; i <= CNX; i++) ctx.lineTo(X(i), top(i)); ctx.lineTo(X(CNX), base); ctx.closePath(); ctx.clip(); let y = 0; for (const L of ROCK) { const e = Math.min(1.95, y + L[1]); ctx.fillStyle = p.layers ? L[4] : ROCK[3][4]; ctx.fillRect(X(0), y0 + y * k - (y ? 0 : 6), 20 * k, (e - y) * k + 7); y = e; } ctx.restore();
      label(ctx, 'The same canyon in its true proportions', 14, 13, { color: c.muted, size: 11 }); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; const R = X(CNX) + 10; ctx.beginPath(); ctx.moveTo(R, y0); ctx.lineTo(R, y0 + depth * k); ctx.moveTo(R - 3, y0); ctx.lineTo(R + 3, y0); ctx.moveTo(R - 3, y0 + depth * k); ctx.lineTo(R + 3, y0 + depth * k); ctx.stroke(); label(ctx, `${fmt(depth, 1)} km`, R + 8, y0 + (depth * k) / 2 + 4, { color: c.muted, size: 11 }); label(ctx, '20 km', X(CNX / 2), base + 15, { color: c.muted, size: 11, align: 'center' });
    },
  };
}

/** Water that fills a block of land up to a level: the surface, and the wet part of the four cut faces. .fit() after the land has changed. */
function flood(s, block, w, d, level, { opacity = 0.6, face = 0.55 } = {}) {
  const { THREE } = s, g = new THREE.Group(), { H, NX, NZ, X, Z } = block, top = s.plane(w - 0.01, d - 0.01, 'water', { at: [0, level, 0], opacity, rough: 0.12 }); g.add(top); top.receiveShadow = false;
  const tone = s.tone('water').lerp(s.tone('deep'), 0.3), sides = [[NX, (i) => (NZ - 1) * NX + i, 0, 1], [NZ, (j) => (NZ - 1 - j) * NX + NX - 1, 1, 0], [NZ, (j) => j * NX, -1, 0]].map(([m, at, ax, az]) => { const P = new Float32Array(m * 6), N = new Float32Array(m * 6), I = []; for (let i = 0; i < m; i++) { const k = at(i), x = X(k % NX) + ax * 0.004, z = Z((k / NX) | 0) + az * 0.004; P.set([x, level, z, x, level, z], i * 6); N.set([ax, 0, az, ax, 0, az], i * 6); if (i < m - 1) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setIndex(I); const f = s.mesh(q, tone, { opacity: face, plain: true, side: 'double' }); f.frustumCulled = false; g.add(f); return { m, at, P, q }; });
  g.fit = () => { for (const { m, at, P, q } of sides) { for (let i = 0; i < m; i++) P[i * 6 + 1] = Math.min(level, H[at(i)]); q.attributes.position.needsUpdate = true; } return g; };
  return g;
}

// ---------- the bed of the river ----------

function bed(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), hill = noise(s.rng(31)), W = 7, D = 3, NG = 110, LEVEL = 2.15;
  const block = land(s, { nx: 140, nz: 60, w: W, d: D, floor: 0, layers: [[0.42, '#8f8579'], [0.3, '#7b6f66'], [0, '#6b6260']], size: 1.5 }), { H, C, NX, n } = block; root.add(block.mesh);
  const shape = (x, z) => 1.05 + 0.1 * (hill(x * 1.1 + 5, z * 1.1 + 5) - 0.5) + 0.05 * (hill(x * 3 + 5, z * 3) - 0.5) + 1.75 * smooth(-0.55, -1.35, z + 0.18 * Math.sin(x * 1.4) + 0.3 * (hill(x * 1.6, 7) - 0.5)) * (0.85 + 0.3 * hill(x * 2 + 1, z * 3 + 2));
  const old = new Float32Array(n), wet = flood(s, block, W, D, LEVEL, { opacity: 0.34, face: 0.3 }); root.add(wet);
  // Pebbles lying still, one for every patch of bed; how many are there depends on the load.
  const stone = s.blob(0.115, 'stone', { bump: 0.3, seed: 4, seg: 2, squash: [1.15, 0.72, 1] }).geometry, RX = 30, RZ = 9, still = s.many(stone, RX * RZ, 'stone'), move = s.many(stone, NG, 'stone'), chips = s.many('ball', 60, 'sand', { r: 0.022, cast: false }); root.add(still.mesh, move.mesh, chips.mesh);
  const tones = ['#9b8f82', '#b7a48a', '#a5664d', '#7c7772', '#c9bba4', '#8a7a66'].map((c) => s.tone(c)), quat = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6));
  const REST = Array.from({ length: RX * RZ }, (_, i) => ({ x: -W / 2 + ((i % RX) + 0.5 + rand.range(-0.3, 0.3)) * (W / RX), z: -0.72 + (Math.floor(i / RX) + 0.5 + rand.range(-0.3, 0.3)) * (2.2 / RZ), rank: rand(), k: rand.range(0.75, 1.25), q: quat() })), cover = new Float32Array(n).fill(2);
  for (const r of REST) for (let j = 0; j < block.NZ; j++) for (let i = 0; i < NX; i++) if ((block.X(i) - r.x) ** 2 + (block.Z(j) - r.z) ** 2 < 0.017) cover[j * NX + i] = Math.min(cover[j * NX + i], r.rank);
  REST.forEach((r, i) => still.tint(i, tones[i % 6])); const F = Array.from({ length: NG }, (_, i) => { move.tint(i, tones[(i * 5) % 6]); return { x: rand.range(-W / 2, W / 2), y: 1.3, z: rand.range(-0.7, 1.4), u: 1, v: 0, k: rand.range(0.55, 1.05), q: quat(), spin: quat() }; }), one = new THREE.Quaternion();
  const CH = Array.from({ length: 60 }, () => ({ a: 0, x: 0, y: 0, z: 0, v: 0 })); let nextChip = 0, hits = 0, bare = 0, cut = 0, clock = 1, stale = true, spot = [0.2, 1.1, 0.8], since = 0, told = 0;
  const line = s.tube(Array.from({ length: 15 }, (_, i) => { const x = -W / 2 + (i / 14) * W; return [x, shape(x, D / 2), D / 2 + 0.012]; }), 0.014, 'hot', { cast: false }); root.add(line);
  s.label('old bed', () => root.visible && cut > 0.05 && [W / 2 - 0.5, shape(W / 2 - 0.5, D / 2), D / 2 + 0.03], { side: 'top', tone: 'hot' });
  s.anchor('pebble', () => root.visible && p.load > 0 && [F[3].x, F[3].y, F[3].z]); s.anchor('chip', () => root.visible && spot); s.anchor('cover', () => root.visible && [0.9, block.at(0.9, 1.2) + 0.06, 1.2]);
  const flow = (y) => 1.15 + 0.55 * clamp(y - 1, 0, 1);
  const start = () => { for (let j = 0; j < block.NZ; j++) for (let i = 0; i < NX; i++) H[j * NX + i] = old[j * NX + i] = shape(block.X(i), block.Z(j)); hits = bare = cut = 0; stale = true; }; start();
  const strike = (g) => {
    const i = clamp(Math.round((g.x + W / 2) / block.dx), 0, NX - 1), j = clamp(Math.round((g.z + D / 2) / block.dz), 0, block.NZ - 1), k = j * NX + i; hits++;
    if (cover[k] < p.load / 100) return; bare++; if (since > 2.5 && Math.abs(g.x - 0.3) < 0.9 && g.z > 0.5) { spot = [g.x, H[k] + 0.04, g.z]; since = 0; }
    // A blow on bare rock takes a little away around it. Real chips are dust: about a million times smaller.
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const X = i + a, Z = j + b, q = 1 - (a * a + b * b) / 12; if (q > 0 && X >= 0 && Z >= 0 && X < NX && Z < block.NZ) { const m = Z * NX + X; if (old[m] - H[m] < 0.6) H[m] -= 0.0105 * q * g.k; } }
    const c = CH[nextChip = (nextChip + 1) % 60]; Object.assign(c, { a: 1, x: g.x, y: H[k] + 0.03, z: g.z, v: 0.5 }); stale = true;
  };
  return {
    root, start,
    update(dt, t) {
      const N = Math.round((p.load / 100) * NG); since += dt;
      F.forEach((g, i) => {
        if (i >= N) { move.hide(i); return; }
        // Free flight under water: gravity less the lift of the water, pushed along by the current.
        g.v -= 3.2 * dt; g.u += (flow(g.y) - g.u) * Math.min(1, dt * 3); g.x += g.u * dt; g.y += g.v * dt; const low = block.at(g.x, g.z) + 0.07 * g.k;
        if (g.y < low) { g.y = low; if (g.v < -0.4) strike(g); g.v = 0.75 + 0.75 * rand(); g.u *= 0.62; g.z = clamp(g.z + rand.gauss() * 0.05, -0.75, 1.42); one.copy(g.spin); g.spin.copy(quat()); }
        if (g.x > W / 2) { g.x = -W / 2; g.y = Math.max(g.y, block.at(g.x, g.z) + 0.2); }
        g.q.slerp(g.spin, Math.min(1, dt * 2)); move.turn(i, g.x, g.y, g.z, g.k, g.q);
      }); move.done();
      CH.forEach((c, i) => { if (c.a <= 0) { chips.hide(i); return; } c.a -= dt * 0.7; c.x += dt * 1.3; c.v -= dt * 0.7; c.y += c.v * dt; chips.at(i, c.x, c.y, c.z, c.x < W / 2 ? 0.5 + c.a : 0); }); chips.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      if (stale) {
        stale = false; let sum = 0, m = 0; for (let k = 0; k < n; k++) { const z = block.Z((k / NX) | 0), f = 0.94 + 0.12 * hill(k * 0.37, k * 0.011), dry = smooth(LEVEL - 0.1, LEVEL + 0.15, H[k]); if (z > -0.6) { sum += old[k] - H[k]; m++; } const worn = clamp((old[k] - H[k]) * 5, 0, 1); C[k * 3] = (0.27 + 0.13 * worn + 0.08 * dry) * f; C[k * 3 + 1] = (0.24 + 0.13 * worn + 0.07 * dry) * f; C[k * 3 + 2] = (0.2 + 0.12 * worn + 0.05 * dry) * f; } cut = sum / m; block.draw(); wet.fit();
      }
      REST.forEach((r, i) => { if (r.rank < p.load / 100) still.turn(i, r.x, block.at(r.x, r.z) + 0.05 * r.k, r.z, r.k, r.q); else still.hide(i); }); still.done();
      told += (bare / 0.1 - told) * 0.04; bare = 0; const x = p.load / 100;
      s.read('a', p.load < 1 ? 'Clear water: nothing to cut with' : `${fmt(told, 0)} blows on bare rock each second`); s.read('b', `${fmt(x * 100, 0)} % of the bed lies under stones`); s.read('c', `${fmt(400 * x * (1 - x), 0)} % of the fastest`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 40, y: 14, w: w - 60, h: h - 40, xmax: 100, ymax: 110, c, series: [{ data: Array.from({ length: 51 }, (_, i) => [i * 2, 400 * (i / 50) * (1 - i / 50)]), color: c.accent }] }), y = 4 * p.load * (1 - p.load / 100);
      label(ctx, 'how fast the bed is cut', 46, 12, { color: c.muted, size: 11 }); label(ctx, 'clear water: no tools', mx(1), h - 8, { color: c.muted, size: 11 }); label(ctx, 'sand and pebbles carried →', mx(50), h - 8, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'bed buried', mx(100), h - 8, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.load), my(y), 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- a winding river ----------

// One scene unit is 500 m; the river is 170 m wide and moves up to 7 m a year, like the liveliest rivers of the Amazon.
const RW = 0.34, STEP = 0.13, YEARS = 4, RATE = 0.025;

/** The middle line of the river through the years. Every bend pulls the water to its outside, and the river remembers the bends upstream. */
function winding(rand, k) {
  let P = Array.from({ length: Math.round(18 / STEP) + 1 }, (_, i) => { const x = -9 + i * STEP; return [x, 0.16 * Math.sin(x * 0.9 + 0.4) + 0.1 * Math.sin(x * 1.7 + 2) + 0.08 * rand.gauss()]; }), t = 0, cuts = [];
  for (let r = 0; r < 4; r++) P = P.map((q, i) => (i && i < P.length - 1 ? [q[0], (P[i - 1][1] + 2 * q[1] + P[i + 1][1]) / 4] : q));
  const kept = [{ t, P, cuts }], SUB = 8, decay = Math.exp(-STEP / 0.5);
  const step = () => {
    const n = P.length, K = new Float32Array(n), R = new Float32Array(n);
    for (let i = 1; i < n - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1]; K[i] = Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz) / STEP; }
    // Howard & Knutson 1984: rate = −(bend here) + 2.5 × (bends upstream, fading over about 250 m).
    let sum = 0, norm = 0; for (let i = 1; i < n - 1; i++) { const c = (K[i - 1] + 2 * K[i] + K[i + 1]) / 4; sum = sum * decay + c; norm = norm * decay + 1; R[i] = clamp((-c + (2.5 * sum) / norm) * RW, -0.6, 0.6); }
    // Outwards it goes, except where the hills at the edge of the plain stand in the way.
    let Q = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = ((R[i] * RATE * k * YEARS) / SUB) * smooth(0, 8, i) * smooth(0, 8, n - 1 - i), dz = -((b[0] - a[0]) / l) * m; return [q[0] + ((b[1] - a[1]) / l) * m, q[1] + dz * (dz * q[1] > 0 ? smooth(2.75, 1.9, Math.abs(q[1])) : 1)]; });
    // Two bends touch: the river takes the short way, and the loop is left behind as a lake.
    const gap = Math.round((3 * RW) / STEP); for (let i = 0; i < Q.length; i++) for (let j = i + gap; j < Q.length; j++) if ((Q[i][0] - Q[j][0]) ** 2 + (Q[i][1] - Q[j][1]) ** 2 < (RW * 0.95) ** 2) { cuts = [...cuts, { t, loop: Q.slice(i + 2, j - 1) }]; Q = [...Q.slice(0, i - 1), [(Q[i][0] + Q[j][0]) / 2, (Q[i][1] + Q[j][1]) / 2], ...Q.slice(j + 2)]; break; }
    // Points at equal distances again.
    const N = [Q[0]]; let left = STEP; for (let i = 1; i < Q.length; i++) { let [x, z] = Q[i - 1]; const [X, Z] = Q[i]; let l = Math.hypot(X - x, Z - z); while (l >= left) { x += ((X - x) * left) / l; z += ((Z - z) * left) / l; l -= left; left = STEP; N.push([x, z]); } left -= l; }
    N.push(Q.at(-1)); P = N; t += YEARS / SUB;
  };
  return { kept, until(end, ms) { const stop = performance.now() + ms; while (kept.at(-1).t < end && performance.now() < stop) { for (let i = 0; i < SUB; i++) step(); t = kept.length * YEARS; kept.push({ t, P, cuts }); } }, at: (y) => kept[Math.min(kept.length - 1, Math.round(y / YEARS))] };
}

function wind(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17), hill = noise(s.rng(6)), W = 10, D = 6.4, LAND = 0.66, LEVEL = 0.58, DEEP = 0.34, fine = s.low ? 0.7 : 1;
  const block = land(s, { nx: Math.round(200 * fine), nz: Math.round(128 * fine), w: W, d: D, floor: 0, layers: [[0.56, 'soil'], [0.3, '#cdb27c'], [0, '#8d7b68']], tex: 'grass', size: 1.1 }), { H, C, NX, NZ, n, dx, dz } = block; root.add(block.mesh);
  const wet = flood(s, block, W, D, LEVEL, { opacity: 0.72 }); root.add(wet);
  const last = new Float32Array(n), near = new Float32Array(n), side = new Float32Array(n), turn = new Float32Array(n), old = new Float32Array(n), foam = s.many('ball', 130, 'foam', { r: 0.014, cast: false }), FO = Array.from({ length: 130 }, () => [rand(), rand.range(-0.9, 0.9)]); root.add(foam.mesh);
  // Trees: they fall when the river takes the ground, and grow again where it left sand behind.
  const model = tree(Object.create(s, { low: { value: true } }), { h: 1, seed: 2 }), NT = 150, parts = []; model.updateMatrixWorld(true); model.traverse((o) => { if (o.isMesh) { const m = s.many(o.geometry, NT, 'white'); m.mesh.material = o.material; root.add(m.mesh); parts.push(m); } }); const TR = Array.from({ length: NT }, () => ({ x: rand.range(-W / 2 + 0.15, W / 2 - 0.15), z: rand.range(-D / 2 + 0.15, D / 2 - 0.15), h: rand.range(0.2, 0.34), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6) })), lie = new THREE.Quaternion();
  const HOME = [1.62, -1.5], hut = house(s, { w: 0.42, h: 0.26, d: 0.32 }); root.add(hut);
  let sim = null, key = '', seen = '', stamped = 0, now = null, clock = 1, long = 1, runs = [];
  const run = runner(s, 'years', 600, 42), on = (f) => () => root.visible && f(), COL = ['sand', 'grass', 'leaf', 'soil'].map((c) => s.tone(c)), tmp = new THREE.Color();
  /** Calls f(corner, squared distance, point) for all corners within r of the line. */
  const along = (P, r, f) => { const a = Math.ceil(r / dx), b = Math.ceil(r / dz); for (let q = 0; q < P.length; q++) { const [x, z] = P[q], i0 = Math.round((x + W / 2) / dx), j0 = Math.round((z + D / 2) / dz); if (i0 < -a || i0 > NX + a) continue; for (let j = Math.max(0, j0 - b); j <= Math.min(NZ - 1, j0 + b); j++) for (let i = Math.max(0, i0 - a); i <= Math.min(NX - 1, i0 + a); i++) { const u = block.X(i) - x, v = block.Z(j) - z, e = u * u + v * v; if (e < r * r) f(j * NX + i, e, q, u, v); } } };
  const draw = () => {
    const y = now.t, P = now.P; if (y < stamped) { last.fill(-1000); old.fill(0); stamped = -1; }
    for (const k of sim.kept) if (k.t > stamped && k.t <= y) along(k.P, RW * 0.5, (i) => { last[i] = k.t; }); stamped = y;
    near.fill(9); const n1 = P.length; along(P, 0.72, (k, e, q, u, v) => { if (e < near[k]) { near[k] = e; const a = P[Math.max(0, q - 1)], b = P[Math.min(n1 - 1, q + 1)]; side[k] = ((b[0] - a[0]) * v - (b[1] - a[1]) * u) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); turn[k] = q; } });
    old.fill(0); for (const c of now.cuts) if (c.t <= y) { const fresh = Math.exp(-(y - c.t) / 260); along(c.loop, RW * 0.5, (k, e) => { old[k] = Math.max(old[k], fresh * (1 - e / (RW * RW * 0.25))); }); }
    // How sharply the river turns at every point, smoothed.
    const K = P.map((q, i) => { const a = P[Math.max(0, i - 3)], b = P[Math.min(n1 - 1, i + 3)], ux = q[0] - a[0], uz = q[1] - a[1], vx = b[0] - q[0], vz = b[1] - q[1]; return Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz) / (3 * STEP); });
    for (let k = 0; k < n; k++) {
      const x = block.X(k % NX), z = block.Z((k / NX) | 0), g = hill(x * 1.3 + 9, z * 1.3 + 9), r = near[k] < 0.5 ? Math.abs(side[k]) : 9, age = y - last[k]; let h = LAND + 0.02 * (g - 0.5), bare = 0;
      if (age < 900) { const ridge = hill(last[k] * 0.09, 4.2); h -= 0.045 * (0.4 + 0.6 * ridge) * Math.exp(-age / 400); bare = Math.exp(-age / 45) * 1.1 + 0.25 * ridge * Math.exp(-age / 160); }
      if (r < 0.72) {
        const c = clamp(K[Math.round(turn[k])] * 0.62, -1, 1), out = side[k] * c < 0 ? 1 : -1, sharp = Math.abs(c), b = RW / 2, u = (r / b) * out;
        // Deep and steep on the outside of the bend, a gentle beach on the inside.
        if (r < b) { h = LEVEL - DEEP * (1 - (r / b) ** 2) ** 0.7 * (1 + 0.65 * sharp * u); bare = 1; } else if (out < 0) { const q = (r - b) / (0.08 + 0.42 * sharp); if (q < 1) { h = Math.min(h, LEVEL + 0.004 + (h - LEVEL) * q ** 0.8); bare = Math.max(bare, 1 - q * q); } } else if (r < b + 0.05) { h = Math.min(h, LEVEL + (h - LEVEL) * ((r - b) / 0.05)); bare = Math.max(bare, 0.4); }
      }
      if (old[k] > 0.02 && r > RW * 0.55) { h = Math.min(h, LEVEL + 0.05 - (DEEP * 0.7 + 0.05) * Math.min(1, old[k] * 1.5)); bare = 0.12; }
      H[k] = h; tmp.copy(COL[1]).lerp(COL[2], clamp(g * 1.3 - 0.35, 0, 0.75)).lerp(COL[0], clamp(bare, 0, 1)); if (h < LEVEL - 0.03) tmp.lerp(COL[3], 0.35); C[k * 3] = tmp.r; C[k * 3 + 1] = tmp.g; C[k * 3 + 2] = tmp.b;
    }
    block.draw(); wet.fit(); runs = P.reduce((L, q, i) => { L.push(i ? L[i - 1] + STEP : 0); return L; }, []); const a = P.findIndex((q) => q[0] > -4.8), b = P.findLastIndex((q) => q[0] < 4.8); long = ((b - a) * STEP) / Math.hypot(P[b][0] - P[a][0], P[b][1] - P[a][1]);
    TR.forEach((o, i) => { const k = clamp(Math.round((o.z + D / 2) / dz), 0, NZ - 1) * NX + clamp(Math.round((o.x + W / 2) / dx), 0, NX - 1), age = y - last[k], inRiver = near[k] < (RW / 2 + 0.05) ** 2 || old[k] > 0.05, grown = age > 900 ? 1 : clamp((age - 40) / 160, 0, 1), beside = Math.hypot(o.x - HOME[0], o.z - HOME[1]) < 0.4; parts.forEach((m) => (inRiver || grown < 0.05 || beside ? m.hide(i) : m.turn(i, o.x, H[k] - 0.01, o.z, o.h * grown, o.q))); }); parts.forEach((m) => m.done()); void lie;
  };
  const bank = () => { if (!now) return null; let best = null, m = 0; for (let i = 20; i < now.P.length - 20; i++) { const [x, z] = now.P[i]; if (Math.abs(x) > 3.6 || Math.abs(z) > 2.2) continue; const a = now.P[i - 4], b = now.P[i + 4], q = now.P[i], c = (q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0]); if (Math.abs(c) > Math.abs(m)) { m = c; best = { x, z, nx: -(b[1] - a[1]), nz: b[0] - a[0], s: Math.sign(c) }; } } if (!best) return null; const l = Math.hypot(best.nx, best.nz) || 1; return { ...best, nx: (best.nx / l) * best.s, nz: (best.nz / l) * best.s }; };
  let worst = null; const shore = (d) => worst && [worst.x + worst.nx * d, LEVEL + 0.06, worst.z + worst.nz * d];
  s.anchor('outer', on(() => shore(-0.24))); s.anchor('inner', on(() => shore(0.3))); s.anchor('lake', on(() => { const c = now?.cuts.filter((q) => q.loop.length > 6 && Math.abs(q.loop[q.loop.length >> 1][0]) < 4.2).at(-1); if (!c) return false; const q = c.loop[c.loop.length >> 1]; return [q[0], LEVEL + 0.02, clamp(q[1], -D / 2 + 0.2, D / 2 - 0.2)]; })); s.anchor('cottage', on(() => hut.visible && [HOME[0], LAND + 0.3, HOME[1]]));
  s.anchor('neck', on(() => { if (!now) return false; const P = now.P; let best = 9, at = null; for (let i = 0; i < P.length; i += 2) for (let j = i + 12; j < P.length; j += 2) { if (Math.abs(P[i][0]) > 4) continue; const e = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (e < best) { best = e; at = [(P[i][0] + P[j][0]) / 2, LAND + 0.03, (P[i][1] + P[j][1]) / 2]; } } return at; }));
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt) {
      run.tick(dt); if (`${p.banks}` !== key) { key = `${p.banks}`; sim = winding(s.rng(23), p.banks); stamped = 1e9; seen = ''; } sim.until(p.years, 6); if (sim.kept.at(-1).t < 600) sim.until(600, 2); const st = sim.at(p.years); clock += dt;
      if (st !== now || !seen) { if (clock > 0.07 || !seen) { now = st; seen = 'yes'; clock = 0; draw(); worst = bank(); s.read('a', `After ${fmt(p.years, 0)} years`); s.read('b', `${fmt(long, 2)} times the straight way`); s.read('c', now.cuts.length ? `${now.cuts.length} loop${now.cuts.length > 1 ? 's' : ''} cut off so far` : 'No loop cut off yet'); } }
      if (!now) return; const P = now.P, k = clamp(Math.round((HOME[1] + D / 2) / dz), 0, NZ - 1) * NX + Math.round((HOME[0] + W / 2) / dx), gone = last[k] >= 0; hut.visible = !gone; hut.position.set(HOME[0], LAND - 0.01, HOME[1]);
      FO.forEach((f, i) => { f[0] = (f[0] + (dt * 0.6 * (1 - 0.3 * f[1] * f[1])) / (P.length * STEP)) % 1; const u = f[0] * (P.length - 1), a = Math.floor(u), q = u - a, A = P[a], B = P[Math.min(P.length - 1, a + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, m = f[1] * RW * 0.4, x = A[0] + (B[0] - A[0]) * q - ((B[1] - A[1]) / l) * m, z = A[1] + (B[1] - A[1]) * q + ((B[0] - A[0]) / l) * m; if (Math.abs(x) < W / 2 - 0.05 && Math.abs(z) < D / 2 - 0.05) foam.at(i, x, LEVEL + 0.004, z, 1); else foam.hide(i); }); foam.done();
    },
    chart(ctx, w, h, c) {
      const pts = sim ? sim.kept.filter((_, i) => i % 5 === 0).map((k) => { let a = null, b = null, m = 0; for (const q of k.P) if (Math.abs(q[0]) < 4.8) { a ??= q; b = q; m += STEP; } return [k.t, m / Math.hypot(b[0] - a[0], b[1] - a[1])]; }) : [[0, 1]], { mx, my } = plot(ctx, { x: 46, y: 16, w: w - 66, h: h - 42, xmax: 600, ymin: 1, ymax: 4, c, series: [{ data: pts, color: c.accent }] });
      label(ctx, 'length of the river ÷ straight way', 52, 13, { color: c.muted, size: 11 }); for (const k of [1, 2, 3, 4]) label(ctx, `${k}`, 40, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const k of [0, 200, 400, 600]) label(ctx, k ? `${k} years` : 'now', mx(k), h - 8, { color: c.muted, size: 11, align: k === 600 ? 'right' : k ? 'center' : 'left' }); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.years), my(4)); ctx.lineTo(mx(p.years), my(1)); ctx.stroke();
    },
  };
}

// ---------- inside one bend ----------

const BW = 0.78, BR = 2.15, BC = [-0.85, 1.35], BD = 0.86, BL = 1.55; // half width, radius and centre of the bend, depth, water level
/** Place on the river from the way along it (u), the distance to the outside (n) and the height y. */
const bendAt = (u, n) => { const A = 2.85, L = (Math.PI / 2) * BR; if (u < A) return [BC[0] - A + u, BC[1] - BR - n]; if (u < A + L) { const a = (u - A) / BR; return [BC[0] + Math.sin(a) * (BR + n), BC[1] - Math.cos(a) * (BR + n)]; } return [BC[0] + BR + n, BC[1] + u - A - L]; };
const BEND = 2.85 + (Math.PI / 2) * BR, BEND_END = BEND + 1.35, curl = (u) => smooth(2.6, 4.2, u) * (1 - 0.35 * smooth(BEND + 0.2, BEND_END + 1, u));
const depthAt = (u, n) => BD * Math.max(0, 1 - (n / BW) ** 2) ** 0.62 * (1 + 0.62 * curl(u) * (n / BW));
/** Speed along the river: slow at the bed, fast on the outside where it is deep. */
const along = (u, n, q) => Math.sqrt(depthAt(u, n) / BD + 0.03) * (0.42 + 0.68 * q ** 0.4) * (1 + 0.32 * curl(u) * (n / BW));

function bend(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(14), hill = noise(s.rng(9)), W = 7.4, D = 5.4;
  const block = land(s, { nx: 148, nz: 108, w: W, d: D, floor: 0, layers: [[1.42, 'soil'], [0.95, '#c8ab74'], [0.45, '#a88d63'], [0, '#8b8178']], tex: 'grass', size: 1.2 }), { H, C, NX, NZ } = block; root.add(block.mesh);
  const COL = ['sand', 'grass', 'soil', 'leaf'].map((c) => s.tone(c)), tmp = new THREE.Color();
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = block.X(i), z = block.Z(j), k = j * NX + i, rx = x - BC[0], rz = z - BC[1]; let u, m; if (rx < 0 && rz < 0) { u = 2.85 + rx; m = -rz - BR; } else if (rz > 0 && rx > 0) { u = BEND + rz; m = rx - BR; } else if (rx >= 0 && rz <= 0) { u = 2.85 + Math.atan2(rx, -rz) * BR; m = Math.hypot(rx, rz) - BR; } else { u = 3; m = -9; }
    const c = curl(u), g = hill(x * 1.5 + 5, z * 1.5 + 5); let h = 1.72 + 0.05 * (g - 0.5), bare = 0;
    if (Math.abs(m) < BW) { h = BL - depthAt(u, m); bare = 1; } else if (m < 0) { const q = (-m - BW) / (0.12 + 0.7 * c); if (q < 1) { h = BL + (h - BL) * q ** 0.9; bare = 1 - q ** 3; } } else { const q = (m - BW) / 0.07; if (q < 1) h = BL + (h - BL) * q; bare = q < 1.6 ? 0.75 : 0; }
    H[k] = h; const raw = m > 0; tmp.copy(COL[1]).lerp(COL[3], clamp(g - 0.3, 0, 0.6)).lerp(raw && Math.abs(m) >= BW ? COL[2] : COL[0], bare); if (h < BL) tmp.lerp(COL[2], 0.25); C[k * 3] = tmp.r; C[k * 3 + 1] = tmp.g; C[k * 3 + 2] = tmp.b;
  }
  block.draw(); root.add(flood(s, block, W, D, BL, { opacity: 0.3 }).fit());
  for (const [x, z, k, h] of [[2.75, -1.6, 1, 1.15], [3.2, 0.3, 2, 0.95], [-2.9, -2.2, 3, 1], [0.4, -2.25, 5, 0.85], [-2.6, 1.7, 6, 1.1], [-3.1, 0.4, 7, 0.8], [2.9, 2.1, 9, 0.75]]) { const o = tree(s, { h, seed: k }); o.position.set(x, block.at(x, z) - 0.02, z); root.add(o); }
  // Drops of water, followed one by one: u along, n across, q height above the bed (0–1).
  const N = 520, drops = s.many('ball', N, 'white', { r: 0.032, cast: false }), warm = s.tone('orange'), cool = s.tone('#2f7fc4'), E = Array.from({ length: N }, () => ({ u: rand() * BEND_END, n: rand.range(-0.9, 0.9) * BW, q: rand() })), GR = 110, grit = s.many('ball', GR, 'sand', { r: 0.03, cast: false }), GS = Array.from({ length: GR }, () => ({ u: rand() * BEND_END, n: rand.range(-0.8, 0.9) * BW, lie: 0 })); root.add(drops.mesh, grit.mesh);
  /** Moves one drop. The turning is a closed roll: outwards on top, down, inwards along the bed, up. */
  const go = (e, d) => { const w = (e.n / BW), c = curl(e.u), f = along(e.u, e.n, e.q), spin = 0.62 * c * f; e.u += (f * d) / (1 + (c * e.n) / BR); e.n += spin * (1 - w * w) * -Math.cos(e.q * Math.PI) * d; e.q += (spin * 1.1 * (BW / Math.max(0.25, depthAt(e.u, e.n))) * -w * Math.sin(e.q * Math.PI) * d); e.n = clamp(e.n, -0.96 * BW, 0.97 * BW); e.q = clamp(e.q, 0.02, 0.98); };
  const place = (e) => { const [x, z] = bendAt(e.u, e.n), h = depthAt(e.u, e.n); return [x, BL - h + e.q * h * 0.96 + 0.01, z]; };
  // Two ways through the bend, computed with the same rule and drawn as lines.
  const path = (q0, n0, name) => { const e = { u: 1.4, n: n0 * BW, q: q0 }, L = []; for (let i = 0; i < 900 && e.u < BEND_END - 0.02; i++) { if (i % 14 === 0) L.push(place(e)); go(e, 0.012); } const m = s.tube(L, 0.032, name, { cast: false, rough: 0.5 }); root.add(m); return { m, L }; }, topPath = path(0.93, -0.35, 'blue'), lowPath = path(0.06, 0.45, 'orange');
  const F = D / 2 + 0.03, XO = BC[0] + BR, roll = [['blue', [-0.4, -0.1], [0.42, -0.1]], ['blue', [0.66, -0.2], [0.62, -0.72]], ['orange', [0.4, -0.98], [-0.3, -0.6]], ['orange', [-0.52, -0.42], [-0.55, -0.12]]].map(([c, a, b]) => { const g = s.arrow(c, { r: 0.034 }); root.add(g); return g.set([XO + a[0], BL + a[1], F], [XO + b[0], BL + b[1], F]); });
  // A glass of tea with leaves, on a saucer beside the model.
  const TX = -4.75, TZ = 1.75, tea = s.group(); tea.position.set(TX, 0, TZ); root.add(tea); tea.add(s.lathe([[0, 0.02], [0.3, 0.02], [0.52, 0.09], [0.55, 0.12], [0.5, 0.115], [0.28, 0.06], [0, 0.06]], 'white', { rough: 0.3 }), s.lathe([[0, 0.07], [0.27, 0.07], [0.33, 0.14], [0.35, 0.3], [0.31, 0.55], [0.3, 0.68], [0.37, 0.98], [0.42, 1.12]], 'glass', { opacity: 0.14 }), s.lathe([[0, 0.11], [0.26, 0.11], [0.31, 0.18], [0.325, 0.32], [0.285, 0.55], [0.28, 0.68], [0.34, 0.95], [0, 0.95]], '#a8380a', { opacity: 0.62, cast: false }));
  const NL = 70, leaves = s.many(new THREE.BoxGeometry(0.05, 0.008, 0.02), NL, '#3a2415', { cast: false }); tea.add(leaves.mesh); const TE = Array.from({ length: NL }, () => ({ r: 0.24 * Math.sqrt(rand()), a: rand() * 6.283, y: 0.13, w: rand() })), up = new THREE.Vector3(0, 1, 0), q4 = new THREE.Quaternion(); let spinning = 0, clock = 1, mean = 0.16;
  const on = (f) => () => root.visible && f(), mid = (o, f) => o.L[Math.round((o.L.length - 1) * f)];
  s.label('outside of the bend', on(() => p.follow === 'all' && [2.6, 1.85, 0.6]), { side: 'top', plain: true }); s.label('inside', on(() => p.follow === 'all' && [-0.9, 1.75, 1.3]), { side: 'top', plain: true });
  s.anchor('swirl', on(() => [XO + 0.35, BL - 0.45, F])); s.anchor('topflow', on(() => mid(topPath, 0.62))); s.anchor('lowflow', on(() => mid(lowPath, 0.62))); s.anchor('bar', on(() => { const [x, z] = bendAt(5.1, -1.15); return [x, block.at(x, z), z]; })); s.anchor('cliff', on(() => { const [x, z] = bendAt(5, 0.83); return [x, BL + 0.1, z]; })); s.anchor('tea', on(() => [TX + 0.05, 0.2, TZ + 0.2]));
  return {
    root, stir() { spinning = 9; TE.forEach((l) => { l.r = 0.27 * Math.sqrt(rand()); l.y = rand.range(0.2, 0.8); }); },
    update(dt, t) {
      const d = dt * p.pace * 0.95, show = p.follow;
      E.forEach((e, i) => { go(e, d); if (e.u > BEND_END) { e.u = 0; e.n = rand.range(-0.92, 0.92) * BW; e.q = 0.03 + 0.94 * rand(); } const part = show === 'all' || (show === 'top' ? e.q > 0.72 : e.q < 0.24); if (!part || depthAt(e.u, e.n) < 0.1) { drops.hide(i); return; } drops.at(i, ...place(e), show === 'all' ? 0.8 : 1.2); drops.tint(i, tmp.copy(warm).lerp(cool, smooth(0.15, 0.75, e.q))); }); drops.done(); topPath.m.visible = show !== 'low'; lowPath.m.visible = show !== 'top'; roll.forEach((g, i) => { g.visible = show === 'all' || (show === 'top') === i < 2; });
      // Sand rolls along with the lowest water and stays where that water climbs out of the deep.
      GS.forEach((g, i) => { if (g.lie > 0) { g.lie -= dt; if (g.lie <= 0) { g.u = 0; g.n = rand.range(-0.6, 0.9) * BW; } } else { const e = { u: g.u, n: g.n, q: 0.08 }; go(e, d * 0.6); g.u = e.u; g.n = e.n - 0.12 * curl(g.u) * d; if (g.n < -0.8 * BW && curl(g.u) > 0.4) { g.lie = 5 + 5 * rand(); g.n -= rand() * 0.25; } if (g.u > BEND_END) g.u = 0; } const [x, z] = bendAt(g.u, g.n); grit.at(i, x, block.at(x, z) + 0.022, z, 1); }); grit.done();
      // Tea: the whole glass turns, but the bottom layer is slowed down, and there the pressure pushes inwards.
      spinning *= Math.exp(-dt / 5); mean = 0; TE.forEach((l, i) => { const low = l.y < 0.17; l.a += spinning * (low ? 0.6 : 1) * dt; l.y = Math.max(0.125 + 0.03 * l.w * Math.max(0, 1 - l.r / 0.12), l.y - dt * (0.12 + 0.1 * l.w)); l.r = low ? Math.max(0.09 * Math.sqrt(l.w), l.r - spinning * 0.016 * dt) : Math.min(0.27, l.r + spinning * 0.004 * dt); mean += l.r / NL; leaves.turn(i, Math.cos(l.a) * l.r, l.y, Math.sin(l.a) * l.r, 1, q4.setFromAxisAngle(up, -l.a + l.w * 6)); }); leaves.done(); void t;
      if ((clock += dt) < 0.15) return; clock = 0;
      // A real river of this shape: 60 m wide, 4 m deep, on a curve of 150 m. The surface stands higher outside by v²W/(gR).
      s.read('a', `${fmt(p.pace * 1.32, 1)} m/s`); s.read('b', `${fmt(p.pace * 0.55, 1)} m/s`); s.read('c', `${fmt((p.pace ** 2 * 60 * 100) / (9.81 * 150), 1)} cm higher at the outer bank`);
    },
    chart(ctx, w, h, c) {
      const U = 5.6, X = (n) => w / 2 + (n / BW) * Math.min(w * 0.36, 280), y0 = 34, Yd = (d) => y0 + d * 52; ctx.fillStyle = c.cold; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(X(-BW), y0); for (let i = 0; i <= 60; i++) { const n = -BW + (i / 60) * 2 * BW; ctx.lineTo(X(n), Yd(depthAt(U, n))); } ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const n = -BW + (i / 60) * 2 * BW, y = y0 - 2 - along(U, n, 0.8) * 16 * Math.min(1.3, p.pace); ctx[i ? 'lineTo' : 'moveTo'](X(n), Math.max(6, y)); } ctx.stroke();
      label(ctx, 'inside', X(-BW) - 10, y0 + 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'outside', X(BW) + 10, y0 + 6, { color: c.muted, size: 11 }); label(ctx, 'speed', X(BW) + 10, y0 - 14, { color: c.accent, size: 11 }); label(ctx, 'depth', X(0.2), Yd(0.45), { color: c.muted, size: 11, align: 'center' });
    },
  };
}
