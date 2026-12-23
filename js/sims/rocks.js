// Rocks. Four scenes: one piece of rock on its way round the rock cycle, a sea animal that becomes a fossil,
// the way of sand from its source to the beach, and a jar in which grains settle by size.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, tree, fish, house } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

const D0 = { what: 'sand', trip: 0, stage: 0, quick: true, source: 'mountain', km: 50, fast: 3 };
/** Sinking speed in water (m/s) of a natural quartz grain of size d (m): Ferguson & Church 2004. */
export const sinking = (d) => (1.65 * 9.81 * d * d) / (18 * 1e-6 + Math.sqrt(0.75 * 1.65 * 9.81 * d ** 3));
const mixAt = (L, x) => { let i = 1; while (i < L.length - 1 && x > L[i][0]) i++; const [a, ...A] = L[i - 1], [b, ...B] = L[i], f = clamp((x - a) / (b - a), 0, 1); return A.map((v, k) => v + (B[k] - v) * f); };
const step01 = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export default {
  id: 'rocks',
  label: 'A cut-open landscape with the rock cycle, a sea animal that turns into a fossil, sand on its way to the beach, and a settling jar',
  mood: 'paper',
  shadow: 7,
  views: {
    home: { from: [0.6, 2.6, 11.6], at: [0, 0.45, 0] },
    cycle: { from: [0.6, 2.6, 11.6], at: [0, 0.45, 0] },
    fossil: { from: [0.8, 2.6, 10], at: [0.35, 1.4, 0] },
    pores: { from: [2.9, 2.1, 5.4], at: [2.75, 1.55, 0] },
    sand: { from: [0.4, 3.4, 10.6], at: [0.1, 0.95, 0] },
    grains: { from: [2.2, 3, 5.8], at: [2.2, 2.45, 0] },
    beach: { from: [3, 2, 6.4], at: [2.3, 0.7, 0.2] },
    jar: { from: [0.6, 2.7, 8.9], at: [0.2, 1.8, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cycle', options: [{ value: 'cycle', label: 'Rock cycle', view: 'cycle' }, { value: 'fossil', label: 'Fossil', view: 'fossil' }, { value: 'sand', label: 'Beach sand', view: 'sand' }, { value: 'jar', label: 'Settling jar', view: 'jar' }] },
    what: { label: 'On the sea floor settles', value: 'sand', options: [{ value: 'sand', label: 'Sand' }, { value: 'mud', label: 'Mud' }, { value: 'shells', label: 'Shells' }], when: (p) => p.mode === 'cycle' },
    trip: { label: 'Trip round the cycle', min: 0, max: 100, step: 1, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'cycle' },
    stage: { label: 'Time since it died', min: 0, max: 5, step: 0.05, value: 0, when: (p) => p.mode === 'fossil', format: (v) => since(v) },
    quick: { label: 'Buried quickly', value: true, when: (p) => p.mode === 'fossil' },
    source: { label: 'The sand comes from', value: 'mountain', options: [{ value: 'mountain', label: 'Mountains' }, { value: 'reef', label: 'A coral reef' }, { value: 'lava', label: 'A volcano' }], when: (p) => p.mode === 'sand' },
    km: { label: 'Distance travelled', min: 0, max: 2000, step: 10, value: 50, unit: 'km', digits: 0, when: (p) => p.mode === 'sand' && p.source === 'mountain' },
    fast: { label: 'Speed-up', min: 0, max: 5, step: 1, value: 3, when: (p) => p.mode === 'jar', format: (v) => `×${(10 ** v).toLocaleString('en-US')}` },
  },
  actions: { go: { label: 'Once round the cycle', primary: true }, sink: 'Let the animal sink', flow: 'Send the grains to sea', shake: 'Shake the jar', reset: 'Reset' },
  readouts: { a: { cycle: 'Now', fossil: 'Time', sand: 'Grains', jar: 'Since shaking' }, b: { cycle: 'Depth', fossil: 'The animal', sand: 'Also', jar: 'Still sinking' }, c: { cycle: 'On the way', fossil: 'Place', sand: 'Edges', jar: 'Water' } },
  notes: {
    marked: { title: 'Follow this piece', text: 'The orange stone shows where the piece of rock is now. The block on the right shows it magnified.' },
    grainy: { title: 'Magnified', text: 'Look at how the grains touch: hooked together, loose, glued or squeezed. This tells how a rock was made.' },
    creature: { title: 'An ammonite', text: 'A relative of the squid with a coiled shell. Ammonites died out at about the same time as the large dinosaurs.' },
    wall: { title: 'Shell wall, magnified', text: 'Mother-of-pearl is built like a brick wall, from very thin tablets. Water dissolves them, and larger new crystals (gold) grow in their place.' },
    handful: { title: 'A pinch of sand', text: 'Magnified about a hundred times. Quartz is clear or yellowish, feldspar pink, mica black.' },
    layers: { title: 'Layers', text: 'Coarse at the bottom, fine on top. Old river and sea beds in cliffs show the same order.' },
  },
  anchors: ['peak', 'river', 'floor', 'deep', 'melt', 'shell', 'mud', 'cliff', 'crumbs', 'origin', 'stream', 'waves', 'gravel', 'cloudy', 'hole'],
  chart: { height: 126, label: 'Temperature on the way round, what is left of the animal, the mix of the sand, or how much is still sinking' },

  build(s) {
    const { p } = s, scenes = { cycle: cycle(s), fossil: fossil(s), sand: sand(s), jar: jar(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.());
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, source: () => scenes.sand.dress() },
      act: { go() { go('cycle'); scenes.cycle.play(); }, sink() { go('fossil'); scenes.fossil.play(); }, flow() { go('sand'); scenes.sand.play(); }, shake() { go('jar'); scenes.jar.shake(); }, reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); scenes.jar.shake(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Moves a slider by itself until it arrives, or until the reader takes it. */
function runner(s, key, end, speed) {
  let on = false, x = 0;
  return { play() { on = true; x = 0; s.set(key, 0); }, stop() { on = false; }, tick(dt) { if (!on) return; if (Math.abs(s.p[key] - x) > end * 0.12) { on = false; return; } x = Math.min(end, x + dt * speed); s.set(key, x); if (x >= end) on = false; } };
}

// ---------- the rock cycle ----------

const NAMES = { sand: ['Granite', 'Sand', 'Sandstone', 'Quartzite', 'Magma'], mud: ['Granite', 'Mud', 'Shale', 'Slate', 'Magma'], shells: ['Granite', 'Broken shells', 'Limestone', 'Marble', 'Magma'] };
const PATH = [[0, -2.95, 2.75], [10, -2.5, 1.95], [20, -0.9, 0.66], [30, 1.7, 0.06], [35, 2.6, -0.1], [50, 2.6, -1.05], [66, 0.9, -1.55], [78, -1.6, -1.85], [86, -2.6, -1.4], [94, -2.95, 0.4], [100, -2.95, 2.75]];
const HEAT = [[0, 10], [33, 10], [50, 110], [66, 450], [77, 720], [84, 700], [93, 200], [100, 10]], DEEP = [[0, 0], [34, 0], [50, 3.5], [66, 14], [77, 22], [84, 18], [94, 5], [100, 0]];
const nameOf = (what, t) => (what === 'mud' && t >= 64 && t < 74 ? 'Schist' : NAMES[what][phase(t)]);
const phase = (t) => (t < 11 || t >= 88 ? 0 : t < 42 ? 1 : t < 57 ? 2 : t < 74 ? 3 : 4);

function cycle(s) {
  const { p, THREE } = s, root = s.add(s.group()), D = 2.4, F = D / 2, rand = s.rng(12);
  // One block of the Earth: mountains, a river valley, a shelf sea; below it layers of sand and mud, granite, and hot, squeezed rock.
  const wild = noise(s.rng(8)), RIVER = [[-2.3, 0.75], [-1.7, 0.95], [-0.9, 0.7], [0, 0.95], [1.3, 0.8]], bedOf = (x) => mixAt(RIVER, x)[0], low = (x) => mixAt([[-4.6, 1.2], [-3, 1.5], [-1.9, 1.2], [-0.8, 0.5], [0.8, 0.1], [1.6, -0.16], [2.4, -0.24], [4.6, -0.3]], x)[0];
  const ground = (x, z) => {
    let f = 0; for (const [a, b, h, w] of [[-3, -0.35, 1.85, 0.72], [-3.95, -0.7, 1.35, 0.6], [-2.15, -0.8, 1.15, 0.55], [-4.3, 0.4, 0.5, 0.5]]) f = Math.max(f, h * Math.exp(-((Math.hypot(x - a, z - b) / w) ** 1.4))); const land = clamp((0.9 - x) * 1.5, 0, 1);
    return low(x) + f + clamp(f * 1.6, 0, 1) * 0.75 * (wild(x * 1.7 + 4, z * 1.7, 5, true) - 0.62) * clamp(2.2 - f, 0.25, 1) + 0.12 * land * (wild(x * 1.5, z * 1.5 + 3, 3) - 0.5) + (x > -2.4 && x < 1.3 ? -0.09 * Math.exp(-(((z - bedOf(x)) / 0.17) ** 2)) : 0);
  };
  const beds = (n) => (x, z) => 0.04 + Array.from({ length: n }, (_, i) => 0.19 * clamp((x - 1.05 - i * 0.28) / 0.7, 0, 1)).reduce((a, b) => a + b, 0), to = (y, wave) => (x, z) => Math.max(beds(4)(x, z), ground(x, z) - y - wave * (wild(x * 0.7 + 3, z + y * 3, 2) - 0.5));
  const block = landscape(s, { w: 9.2, d: D, nx: s.low ? 100 : 210, nz: s.low ? 30 : 56, base: -2.3, tex: 'rock', size: 1.7, grounds: [['grass', 0.7, 0.8, 'grass'], ['rock', 1.3, 1.3, 'rock'], ['snow', 0.9, 0.5, 'white'], ['sand', 0.9, 0.5, 'sand']], layers: [[beds(1), 'sand'], [beds(2), '#c9ae7a'], [beds(3), '#b08a5e'], [beds(4), '#9a7656'], [to(-0.85, 0.35), '#a8a096'], [to(-1.25, 0.3), '#a07d64'], [to(-1.65, 0.3), '#b0704a'], [9, '#c4633a']] });
  block.set(ground, (x, z, y, up) => { const n = wild(x * 3, z * 3, 3) - 0.5, b = clamp((0.13 - y + 0.08 * n) * 14, 0, 1), w = clamp((y - 2.35 - 1.1 * n) * 2.4, 0, 1) * clamp((up - 0.2) * 5, 0.15, 1), r = (1 - b) * (1 - w) * clamp((y - 1.15 - 0.6 * n) * 1.8 + (0.62 - up) * 1.4, 0, 1); return [(1 - b) * (1 - w) - r, r, w, b]; }); root.add(block);
  root.add(s.box(3.75, 0.6, D - 0.012, 'water', { r: 0, opacity: 0.55, cast: false, at: [2.718, -0.24, 0] })); // its lower part is inside the ground
  root.add(s.tube(Array.from({ length: 19 }, (_, i) => { const x = -2.3 + i * 0.195; return [x, ground(x, bedOf(x)) + 0.012, bedOf(x)]; }), 0.055, 'water', { cast: false, rough: 0.15 })); for (let i = 0; i < 16; i++) { const x = rand.range(-1.5, 0.6), z = rand.range(-1.05, 0.35), o = tree(s, { h: rand.range(0.26, 0.42), seed: i, kind: i % 2 ? 'pine' : 'round' }); o.position.set(x, ground(x, z) - 0.02, z); root.add(o); }
  const magma = s.blob(0.72, 'lava', { squash: [1.5, 0.5, 0.3], bump: 0.1, seed: 5 }); magma.material = magma.material.clone(); magma.material.emissive = new THREE.Color('#d2401a'); magma.material.emissiveIntensity = 0.5; magma.position.set(-1.9, -1.78, F); root.add(magma);
  for (let i = 0; i < 11; i++) { const [a, b] = [mixAt(PATH, i * 9 + 3), mixAt(PATH, i * 9 + 6.4)], g = s.arrow('ink', { r: 0.018 }); root.add(g); g.set([a[0], a[1], F + 0.12], [b[0], b[1], F + 0.12]); }
  const stone = s.blob(0.19, 'orange', { bump: 0.3, seed: 3, seg: 4, tex: 'stone', texSize: 0.5 }), halo = s.glow('orange', 0.9, { opacity: 0.5 }); root.add(stone, halo);
  // A magnified block of 5 × 5 × 5 grains: hooked crystals, loose rounded grains, glued grains, squeezed crystals, melt.
  const N = 5, n3 = N ** 3, C = [3.3, 2.15, 0], cut = s.many(new THREE.DodecahedronGeometry(0.2, 0), n3, 'white', { flat: true }), round = s.many('ball', n3, 'white', { r: 0.13 }), glue = s.box(1.42, 1.42, 1.42, '#c79a62', { at: C, r: 0.05 }), hot = s.blob(0.85, 'lava', { bump: 0.12, seed: 8 }); hot.material = magma.material; hot.position.set(...C); root.add(cut.mesh, round.mesh, glue, hot);
  const P = Array.from({ length: n3 }, (_, i) => ({ x: ((i % N) - 2) * 0.27 + rand.gauss() * 0.025, y: ((Math.floor(i / N) % N) - 2) * 0.27 + rand.gauss() * 0.025, z: (Math.floor(i / N / N) - 2) * 0.27 + rand.gauss() * 0.025, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), c: rand(), k: rand.range(0.9, 1.2) })), GR = ['#e3b7a4', '#efe9dc', '#a7a7a4', '#3d3b3a'].map((c) => s.tone(c)), LOOSE = { sand: ['#e6c98d', '#d8b676', '#f0e2bf'], mud: ['#8a7a6a', '#77695b', '#9c8b79'], shells: ['#f3ece0', '#ecd6c4', '#fbf7ef'] }, META = { sand: ['#efe7da', '#e2d6c6', '#f6f1e8'], mud: ['#5d6570', '#4d5561', '#6b737d'], shells: ['#fbfaf6', '#efeeea', '#f4f0ec'] }, GLUE = { sand: '#c79a62', mud: '#6d6156', shells: '#d9cdb8' };
  const run = runner(s, 'trip', 100, 5), on = (f) => () => root.visible && f(), at = () => mixAt(PATH, p.trip), L = s.label('', on(() => [C[0], C[1] + 0.95, 0]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('marked', on(() => [at()[0] + 0.3, at()[1] + 0.32, F + 0.2])); s.anchor('grainy', on(() => [C[0] + 0.8, C[1] - 0.45, 0.6])); s.anchor('peak', on(() => [-2.6, 2.1, 0.5])); s.anchor('river', on(() => [-0.9, ground(-0.9, 0.7) + 0.06, 0.72])); s.anchor('floor', on(() => [3.1, -0.24, F + 0.03])); s.anchor('deep', on(() => [0.9, -1.55, F + 0.05])); s.anchor('melt', on(() => [-1.9, -1.75, F + 0.25]));
  let last = '';
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt) {
      run.tick(dt); const [x, y] = at(), t = p.trip; stone.position.set(x, y, F + 0.16); halo.position.set(x, y, F + 0.2); const key = `${Math.round(t * 2)}${p.what}`;
      if (key !== last) {
        last = key; const loose = step01(9, 15, t) * (1 - step01(38, 46, t)), glued = step01(38, 46, t) * (1 - step01(54, 60, t)), meta = step01(54, 60, t) * (1 - step01(71, 76, t)), melt = step01(71, 76, t) * (1 - step01(85, 91, t)), first = t < 40 ? 1 - step01(9, 15, t) : step01(85, 91, t), flat = p.what === 'mud' ? 1 : 0;
        P.forEach((g, i) => {
          const a = Math.max(first, meta), b = Math.max(loose, glued), sq = 1 - 0.28 * meta, spread = 1 + 0.16 * loose; if (a > 0.02) cut.turn(i, C[0] + g.x, C[1] + g.y * sq, C[2] + g.z, a * g.k, g.q).tint(i, first > meta ? GR[g.c < 0.3 ? 0 : g.c < 0.62 ? 1 : g.c < 0.88 ? 2 : 3] : s.tone(META[p.what][Math.floor(g.c * 3)])); else cut.hide(i);
          if (b > 0.02) round.at(i, C[0] + g.x * spread, C[1] + g.y * spread - 0.1 * loose, C[2] + g.z * spread, b * g.k * (flat ? 0.62 : 1)).tint(i, s.tone(LOOSE[p.what][Math.floor(g.c * 3)])); else round.hide(i);
        }); cut.done(); round.done(); glue.visible = glued > 0.05; glue.scale.setScalar(0.62 + 0.24 * glued); glue.material.color.copy(s.tone(GLUE[p.what])); hot.visible = melt > 0.03; hot.scale.setScalar(Math.max(0.05, melt));
      }
      const T = mixAt(HEAT, t)[0], d = mixAt(DEEP, t)[0]; const name = nameOf(p.what, t); L.set(name); s.read('a', name); s.read('b', d < 0.1 ? 'At the surface, about 10 °C' : `${fmt(d)} km deep, about ${fmt(Math.round(T / 10) * 10)} °C`); s.read('c', `About ${fmt(Math.round(t * 0.2) * 10)} million years`);
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 101 }, (_, i) => [i, mixAt(HEAT, i)[0]]), { mx, my } = plot(ctx, { x: 56, y: 12, w: w - 175, h: h - 36, xmax: 100, ymax: 850, c, series: [{ data: [[0, 700], [100, 700]], color: c.muted, dash: [4, 4] }, { data: [[0, 200], [100, 200]], color: c.muted, dash: [2, 4] }, { data, color: c.hot }] });
      for (const k of [0, 400, 800]) label(ctx, `${k} °C`, 50, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const [x, n] of [[5, 'mountain'], [25, 'river'], [40, 'sea floor'], [62, 'deep down'], [80, 'magma']]) label(ctx, n, mx(x), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'wet rock melts', mx(100) + 6, my(700) + 4, { color: c.muted, size: 11 }); label(ctx, 'rock changes', mx(100) + 6, my(200) + 4, { color: c.muted, size: 11 });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.trip), my(mixAt(HEAT, p.trip)[0]), 5, 0, 7); ctx.fill();
    },
  };
}

// ---------- a fossil ----------

const TIMES = ['alive', '1 day', '1 year', '1,000 years', '10 million years', '150 million years'], since = (v) => TIMES[Math.round(v)];

/** Coiled shell with ribs, in the xy plane; the opening points to the right. */
function coil(s, name, { turns = 3.1, size = 1 } = {}) {
  const { THREE } = s, NA = 190, NB = 14, P = [], I = []; for (let i = 0; i <= NA; i++) { const a = (i / NA) * turns * 6.2832, R = 0.62 * size * Math.exp(0.19 * (a - turns * 6.2832)), r = R * 0.36 * (1 + 0.07 * Math.sin(a * 13)); for (let j = 0; j < NB; j++) { const b = (j / NB) * 6.2832, q = R + r * Math.cos(b); P.push(q * Math.cos(a + 0.45), q * Math.sin(a + 0.45), r * 0.85 * Math.sin(b)); } } for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const a = i * NB + j, b = i * NB + ((j + 1) % NB), c = a + NB, d = b + NB; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return s.mesh(g, name, { side: 'double' });
}

function fossil(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), W = 5, D = 2.6, X = -0.8, Y = 0.95, F = D / 2; root.position.y = 0.1;
  root.add(s.box(W, 0.7, D, '#9a9187', { at: [X, 0.23, 0], tex: 'rock', texSize: 1.6 }), s.box(W + 0.01, 0.05, D + 0.01, '#cbb68e', { at: [X, 0.575, 0], tex: 'sand', texSize: 1.2 })); const COL = ['#a08a70', '#b7a07e', '#94826c', '#bfae8f', '#a3927a', '#cbb894', '#9a8871'], beds = COL.map((c, i) => { const b = s.box(W, 1, D, c, { cast: false, r: 0, tex: i % 2 ? 'sand' : 'rock', texSize: 1.5 }); b.geometry.translate(i * 0.87, 0, 0); /* every bed shows another part of the scan */ b.position.x = X - i * 0.87; root.add(b); return b; }), H = 0.36;
  // Life on the sea floor, soon to be buried: sponges, pebbles, sea lilies.
  const garden = s.group(); root.add(garden); for (let i = 0; i < 9; i++) { const x = X + rand.range(-2.2, 2.2), z = rand.range(-1.1, 0.3), k = rand.range(0.6, 1.2); if (i % 3 === 0) garden.add(s.lathe([[0.03, 0], [0.09 * k, 0.12], [0.13 * k, 0.32 * k], [0.1 * k, 0.33 * k], [0.05, 0.14]], ['#c98a6b', '#b9a35c', '#a9748a'][i / 3], { at: [x, 0.59, z], tex: 'sand', texSize: 0.3 })); else if (i % 3 === 1) garden.add(s.blob(0.1 * k, 'stone', { at: [x, 0.62, z], squash: [1.3, 0.7, 1], seed: i, seg: 3, tex: 'stone', texSize: 0.4 })); else { garden.add(s.tube([[x, 0.59, z], [x + 0.03, 0.8, z], [x - 0.02, 0.59 + 0.55 * k, z]], 0.013, '#d9c69a', { cast: false })); for (let j = 0; j < 7; j++) { const a = j * 0.9; garden.add(s.tube([[x - 0.02, 0.59 + 0.55 * k, z], [x - 0.02 + 0.07 * Math.cos(a), 0.66 + 0.55 * k, z + 0.07 * Math.sin(a)], [x - 0.02 + 0.09 * Math.cos(a), 0.78 + 0.55 * k, z + 0.09 * Math.sin(a)]], 0.009, '#c9786a', { cast: false, seg: 8 })); } } }
  const sea = s.box(W - 0.02, 1, D - 0.02, 'water', { opacity: 0.3, cast: false }); sea.material.depthWrite = false; sea.position.x = X; root.add(sea);
  const shell = s.group(), body = coil(s, 'bone'), flesh = s.group(s.ball(0.17, 'pink', { at: [0.46, 0.36, 0] }), s.ball(0.045, 'black', { at: [0.5, 0.42, 0.14] })); for (let i = 0; i < 7; i++) flesh.add(s.tube([[0.5, 0.36, (i - 3) * 0.04], [0.68, 0.36 + 0.05 * Math.cos(i), (i - 3) * 0.07], [0.86, 0.28 + 0.12 * Math.sin(i * 2), (i - 3) * 0.1]], 0.022, 'pink')); shell.add(body, flesh); root.add(shell); body.material = body.material.clone(); const young = s.tone('#efe2c8'), old = s.tone('#a8742e'), pearl = s.tone('#d9e2df');
  const bits = s.many(new THREE.TetrahedronGeometry(0.09), 22, 'bone', { flat: true }), BI = Array.from({ length: 22 }, () => [rand.gauss() * 0.55, rand.gauss() * 0.4, rand() * 6]); root.add(bits.mesh); const eaters = [0, 1, 2].map((i) => { const f = fish(s, { size: 0.42, name: i ? 'grey' : 'physics' }); root.add(f); return f; });
  const rain = s.many('ball', 110, '#8f7c63', { r: 0.02, cast: false, plain: true }), RA = Array.from({ length: 110 }, () => [rand.range(-W / 2, W / 2), rand(), rand.range(-F, F)]); root.add(rain.mesh); const digger = person(s, { h: 1, shirt: 'orange' }); digger.position.set(0.55, 0, 0.55); digger.rotation.y = -1.2; digger.pose({ rArm: [-1.5, 0, -0.1], rFore: [-0.5, 0, 0] }); root.add(digger); const hammer = s.group(s.cyl(0.02, 0.32, 'wood'), s.box(0.16, 0.06, 0.06, 'steel', { at: [0, 0.16, 0] })); root.add(hammer);
  // The wall of the shell, magnified: thin tablets are dissolved one by one, and bigger crystals grow in their place.
  const wall = s.group(), CX = 2.95, CY = 1.55, NX = 7, NY = 15; root.add(wall); wall.position.set(CX, CY, 0); wall.add(s.box(1.84, 1.84, 0.06, 'black', { at: [0, 0, -0.03] }));
  const TA = Array.from({ length: NX * NY }, (_, i) => { const c = i % NX, y = Math.floor(i / NX); return { x: (c - 3 + (y % 2 ? 0.25 : -0.25)) * 0.245, y: (y - 7) * 0.118, o: rand(), g: rand() }; }), tablets = s.many(new THREE.BoxGeometry(0.232, 0.1, 0.3), TA.length, 'bone'), CR = Array.from({ length: 34 }, (_, i) => { const c = i % 6, y = Math.floor(i / 6); return { x: (c - 2.5 + (y % 2 ? 0.2 : -0.2)) * 0.29 + rand.gauss() * 0.02, y: (y - 2.5) * 0.3 + rand.gauss() * 0.02, o: rand(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), k: rand.range(0.95, 1.2) }; }), gems = s.many(new THREE.DodecahedronGeometry(0.185, 0), CR.length, 'gold', { flat: true }), wet = s.many('ball', 40, 'physics', { r: 0.026, cast: false, plain: true }), WE = Array.from({ length: 40 }, () => [rand(), rand.range(-0.8, 0.8), rand.range(-0.8, 0.8)]); wall.add(tablets.mesh, gems.mesh, wet.mesh); CR.forEach((k) => { for (const g of TA) if ((g.x - k.x) ** 2 + (g.y - k.y) ** 2 < 0.03) g.o = k.o; });
  const ropes = lines(s, 2, 'ink', 0.008); root.add(ropes); ropes.line(0, [X + 0.62, Y + 0.3, F + 0.02], [CX - 0.92, CY + 0.92, 0]); ropes.line(1, [X + 0.62, Y + 0.3, F + 0.02], [CX - 0.92, CY - 0.92, 0]); ropes.done();
  const run = runner(s, 'stage', 5, 0.26), on = (f) => () => root.visible && f(), up = (v) => [v[0], v[1] + 0.1, v[2]]; let pos = [X, 3, F]; const lost = () => (p.quick ? 0 : step01(1.8, 2.9, p.stage));
  s.anchor('creature', on(() => up([pos[0] + 0.25, pos[1] + 0.45, pos[2] + 0.25]))); s.anchor('shell', on(() => up([pos[0] - 0.1, pos[1] + 0.1, pos[2] + 0.2]))); s.anchor('wall', on(() => wall.visible && up([CX + 0.92, CY + 0.92, 0.2]))); s.anchor('hole', on(() => wall.visible && up([CX - 0.2, CY - 0.2, 0.42]))); s.anchor('mud', on(() => up([X - 1.7, Math.max(1, top() - 0.12), F]))); s.anchor('cliff', on(() => up([X - 1.6, Math.max(0.8, top()) - 0.02, 0.4]))); s.anchor('crumbs', on(() => up([X + 0.45, Y - 0.12, F + 0.05]))); s.label('shell wall, magnified', on(() => wall.visible && up([CX, CY - 1, 0.4])), { side: 'bottom', plain: true });
  const floor = () => 0.6 + 0.02, full = () => step01(2, 3, p.stage) * 0.5 + step01(3, 4, p.stage) * 0.5, cutOff = () => step01(4.15, 4.9, p.stage), top = () => { const hi = floor() + full() * H * COL.length; return hi - (hi - 0.98) * cutOff(); };
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); const g = p.stage, sunk = step01(0.1, 0.9, g), T = top(), dead = lost(), swim = 1 - sunk; pos = [X + swim * 0.5 * Math.sin(t * 0.5), Y + 0.12 + swim * (1.75 + 0.1 * Math.sin(t)), F - 0.12 - swim * 0.7]; shell.position.set(...pos); shell.rotation.z = -0.5 * sunk + 0.1 * swim * Math.sin(t * 0.8);
      garden.visible = full() < 0.98 && T < 1.9; beds.forEach((b, i) => { const lo = floor() + i * H * Math.max(0.001, full()), a = Math.min(lo + H * full(), T); b.visible = a - lo > 0.004; if (b.visible) { b.scale.y = a - lo; b.position.y = (a + lo) / 2; } b.position.z = 0; });
      // The front of the block is cut so that the shell stays visible in its layer.
      shell.position.z = sunk > 0.99 ? F - 0.02 : pos[2]; pos[2] = shell.position.z; const rot = 1 - step01(1.1, 1.9, g); flesh.visible = rot > 0.03; flesh.scale.setScalar(Math.max(0.05, rot)); body.scale.setScalar(Math.max(0.02, 1 - dead)); body.visible = dead < 0.97; body.material.color.copy(young).lerp(old, step01(3, 4, g));
      BI.forEach((b, i) => { const k = step01(1.8, 2.3, g) * (1 - step01(2.6, 3.4, g)); if (p.quick || k < 0.02) bits.hide(i); else bits.at(i, X + b[0] * (0.6 + 0.6 * k), Y - 0.25 + Math.abs(b[1]) * 0.25, F - 0.05 + 0.2 * Math.sin(b[2]), k); }); bits.done(); eaters.forEach((f, i) => { const k = step01(0.9, 1.1, g) * (1 - step01(1.9, 2.2, g)); f.visible = k > 0.03; f.position.set(X + 1.1 + 0.25 * i - 0.2 * Math.sin(t * 2 + i * 2), Y + 0.5 + 0.28 * i, F + 0.1 - i * 0.3); f.rotation.y = Math.PI; f.scale.setScalar(Math.max(0.05, k)); });
      const wetland = 1 - step01(4, 4.4, g), surf = 4.05; sea.visible = wetland > 0.02; const depth = Math.max(0.02, (surf - T) * wetland); sea.scale.y = depth; sea.position.y = T + depth / 2; const fall = g > 1.7 && g < 4; RA.forEach((r, i) => { r[1] -= dt * 0.14; if (r[1] < 0) r[1] = 1; if (fall) rain.at(i, X + r[0], T + r[1] * (surf - T), r[2], 1); else rain.hide(i); }); rain.done(); digger.visible = hammer.visible = g > 4.85; digger.position.y = T; hammer.position.set(0.12, T + 0.62 + 0.03 * Math.sin(t * 3), 0.75); hammer.rotation.z = 0.8 + 0.25 * Math.sin(t * 3);
      const grow = step01(2.8, 4, g), shown = !(dead > 0.5); wall.visible = ropes.visible = shown && g > 1.95; TA.forEach((k, i) => { const q = 1 - clamp((grow * 1.25 - k.o) * 5, 0, 1) * 0.98; tablets.at(i, k.x, k.y, 0.15, q).tint(i, k.g < 0.5 ? young : pearl); }); tablets.done(); CR.forEach((k, i) => { const q = clamp((grow * 1.25 - k.o - 0.02) * 4, 0, 1); if (q < 0.02) gems.hide(i); else gems.turn(i, k.x, k.y, 0.17, q * k.k, k.q); }); gems.done(); WE.forEach((k, i) => { k[0] = (k[0] + dt * 0.3) % 1; if (grow > 0.97 || g < 2.5) wet.hide(i); else wet.at(i, k[1], k[2], 1.15 - k[0] * 0.85, 1); }); wet.done();
      s.read('a', g < 0.05 ? 'Alive, in a warm sea' : `${since(g)} after its death`); s.read('b', g < 1 ? 'Animal and shell are complete' : dead > 0.5 ? 'Nothing is left of it' : g < 1.9 ? 'The soft parts are being eaten' : g < 3 ? 'Only the shell is left' : g < 4 ? `New crystals: ${fmt(85 * grow)} % of the shell` : 'Turned to stone'); s.read('c', g > 4.4 ? 'Dry land: rain has worn the top layers away' : p.quick && T > 0.7 ? 'Under mud and the sea' : g < 1 ? 'In the sea' : 'On the open sea floor');
    },
    chart(ctx, w, h, c) {
      const line = (f) => Array.from({ length: 101 }, (_, i) => [i / 20, f(i / 20)]), gone = (x) => (p.quick ? 0 : step01(1.8, 2.9, x)), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 175, h: h - 36, xmax: 5, ymax: 110, c, series: [{ data: line((x) => 100 * (1 - step01(1.1, 1.9, x))), color: c.accent }, { data: line((x) => 100 * (1 - 0.85 * step01(2.9, 4, x)) * (1 - gone(x))), color: c.cold }, { data: line((x) => 85 * step01(2.9, 4, x) * (1 - gone(x))), color: c.warn }] });
      for (const k of [0, 50, 100]) label(ctx, `${k} %`, 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const [k, n] of [[1, '1 day'], [2, '1 year'], [3, '1,000 y'], [4, '10 million y']]) label(ctx, n, mx(k), h - 9, { color: c.muted, size: 11, align: 'center' }); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.stage), my(110)); ctx.lineTo(mx(p.stage), my(0)); ctx.stroke();
      label(ctx, 'soft parts', mx(5) + 6, my(100) + 4, { color: c.accent, size: 11 }); label(ctx, 'new minerals', mx(5) + 6, my(62) + 4, { color: c.warn, size: 11 }); label(ctx, 'old shell', mx(5) + 6, my(20) + 4, { color: c.cold, size: 11 });
    },
  };
}

// ---------- beach sand ----------

const roundness = (km) => 1 - Math.exp(-km / 3000), shareOf = (km) => { const q = 0.3 + 0.6 * (1 - Math.exp(-km / 700)), m = 0.12 * Math.exp(-km / 200); return [q, 1 - q - m, m]; }; // quartz, feldspar and others, mica

function sand(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(27), D = 2.8;
  // The land between the source and the beach. Its left end changes with the source: mountains, a volcano, or low ground behind a reef.
  const wild = noise(s.rng(16)), PROFILE = [[-4.6, 1.3], [-3.2, 1.5], [-2, 1.05], [-0.6, 0.55], [1.2, 0.34], [2.1, 0.26], [2.9, 0.04], [4.6, -0.5]], top = (x) => mixAt(PROFILE, x)[0], RIVER = [[-2.9, 0.65], [-2, 0.95], [-0.9, 0.6], [0.3, 0.95], [1.5, 0.7], [2.9, 0.8]], bedOf = (x) => mixAt(RIVER, x)[0], VX = -2.7, VZ = -0.2;
  const ground = (x, z, k = p.source) => {
    const base = Math.min(top(x), k === 'reef' ? 0.55 + 0.02 * x : 9), land = clamp((1.6 - x) * 1.2, 0, 1); let f = 0;
    if (k === 'mountain') { for (const [a, b, h, w] of [[-3.3, -0.35, 1.7, 0.72], [-4.1, -0.7, 1.3, 0.55], [-2.4, -0.95, 1.05, 0.5]]) f = Math.max(f, h * Math.exp(-((Math.hypot(x - a, z - b) / w) ** 1.35))); f += clamp(f * 1.6, 0, 1) * 0.7 * (wild(x * 1.7, z * 1.7, 5, true) - 0.62) * clamp(2.1 - f, 0.25, 1); f -= x > -2.9 && x < 2.9 ? 0.09 * Math.exp(-(((z - bedOf(x)) / 0.18) ** 2)) : 0; }
    if (k === 'lava') { const r = Math.hypot(x - VX, z - VZ), a = Math.atan2(z - VZ, x - VX), c = 1.62 * clamp(1.1 - 0.62 * r, 0, 1.06) ** 1.5; f = r < 0.24 ? 1.42 : c * (1 + 0.07 * Math.sin(a * 11 + 3 * wild(x, z)) * Math.min(1, r)); }
    return base + f + 0.12 * land * (wild(x * 1.6, z * 1.6 + 2, 3) - 0.5) + 0.02 * (1 - land) * (wild(x * 2.5, z * 5, 2) - 0.5);
  };
  const water = s.box(1.9, 0.72, D - 0.012, 'water', { r: 0, opacity: 0.55, cast: false, at: [3.644, -0.24, 0] }), foam = s.tube([[2.72, 0.14, -1.35], [2.66, 0.14, -0.5], [2.76, 0.14, 0.4], [2.68, 0.14, 1.35]], 0.045, 'foam', { cast: false }); root.add(water, foam);
  const block = landscape(s, { w: 9.2, d: D, nx: s.low ? 100 : 210, nz: s.low ? 34 : 64, base: -0.8, grounds: [['grass', 0.7, 0.8, 'grass'], ['rock', 1.3, 1.3, 'rock'], ['snow', 0.9, 0.5, 'white'], ['sand', 0.8, 0.6, 'sand']], layers: [[(x) => 0.05 + 0.2 * clamp((x - 1.1) / 0.8, 0, 1), '#d8c294'], [(x, z) => 0.16 + 0.16 * clamp((x - 1.1) / 0.8, 0, 1) + 0.05 * wild(x, z), '#8a6b4c'], [(x, z) => 0.55 + 0.2 * wild(x * 0.8, z), '#a39a8c'], [(x, z) => 0.95 + 0.3 * wild(x * 0.7 + 4, z), '#8b8379'], [9, '#a08c72']] }); root.add(block);
  const hills = s.group(), volc = s.group(), reef = s.group(); root.add(hills, volc, reef);
  hills.add(s.tube(Array.from({ length: 22 }, (_, i) => { const x = -2.75 + i * 0.262; return [x, Math.max(0.06, top(x) + (x < -2.2 ? 0.02 : 0) - 0.055), bedOf(x)]; }), 0.065, 'water', { cast: false, rough: 0.15 }));
  volc.add(s.ball(0.24, 'lava', { at: [VX, top(VX) + 1.4, VZ], glow: 0.7, cast: false })); const flow = s.tube([[VX + 0.2, -0.08], [-2.2, 0.2], [-1.75, 0.5], [-1.2, 0.75], [-0.4, 0.85], [0.6, 0.7], [1.3, 0.8], [1.9, 0.9], [2.8, 0.8]].map(([x, z]) => [x, ground(x, z, 'lava') - 0.01, z]), 0.085, 'lava', { cast: false }); flow.material = flow.material.clone(); flow.material.emissive = new THREE.Color('#d2401a'); flow.material.emissiveIntensity = 0.6; volc.add(flow);
  // The reef: branching, brain and table corals on the shallow floor.
  for (let i = 0; i < 19; i++) { const x = rand.range(3.3, 4.45), z = rand.range(-1.2, 1.25), y = top(x) - 0.01, k = rand.range(0.7, 1.15), c = ['pink', 'orange', 'violet', 'teal', '#e6c08a'][i % 5]; if (i % 3 === 0) { const parts = []; for (let j = 0; j < 5; j++) { const a = j * 1.26; parts.push({ limb: [[0, 0, 0], [0.05 * Math.cos(a), 0.1, 0.05 * Math.sin(a)], [0.13 * Math.cos(a), 0.24, 0.13 * Math.sin(a)]], r: [0.034, 0.028, 0.018] }, { limb: [[0.06 * Math.cos(a), 0.12, 0.06 * Math.sin(a)], [0.08 * Math.cos(a + 0.9), 0.22, 0.08 * Math.sin(a + 0.9)]], r: [0.022, 0.015] }); } const g = s.sculpt(parts, c, { cell: 0.011, melt: 0.02, rough: 0.8 }); g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.y = i; reef.add(g); } else if (i % 3 === 1) reef.add(s.blob(0.15 * k, c, { at: [x, y + 0.03, z], squash: [1.1, 0.75, 1], bump: 0.08, seed: i, tex: 'skin', texSize: 0.12 })); else reef.add(s.lathe([[0.02, 0], [0.03, 0.1], [0.16, 0.15], [0.17, 0.165], [0, 0.17]], c, { at: [x, y, z], tex: 'sand', texSize: 0.25, seg: 20 })); } const parrots = [0, 1].map((i) => { const f = fish(s, { size: 0.5, name: i ? 'teal' : 'green' }); reef.add(f); return f; });
  const hut = house(s, { w: 0.4, h: 0.26, d: 0.32 }), woods = [[hut, 0.9, -0.6]]; root.add(hut); for (let i = 0; i < 14; i++) { const x = rand.range(-1.5, 0.75), z = i > 9 ? rand.range(1.15, 1.3) : rand.range(-1.25, 0.2), o = tree(s, { h: rand.range(0.3, 0.5), seed: i, kind: i % 2 ? 'round' : 'pine' }); root.add(o); woods.push([o, x, z]); } const child = person(s, { h: 0.5, shirt: 'orange' }); child.position.set(1.9, 0.28, 0.5); child.rotation.y = 1.4; root.add(child);
  // Grains on their way, and a pinch of sand magnified. One geometry goes from a sharp to a round shape.
  const PA = { mountain: [[-3, 1.9, 0.5], [-2.7, 1.44, 0.75], [-2, 1.17, 0.95], [-0.9, 0.77, 0.6], [0.3, 0.55, 0.95], [1.5, 0.42, 0.7], [2.75, 0.18, 0.8]], lava: [[2.7, 0.2, 0.8], [2.9, 0.25, 0.5], [2.8, 0.16, 0.1], [2.5, 0.24, -0.3], [2.2, 0.28, -0.6]], reef: [[3.9, 0.1, 0.6], [3.4, 0, 0.5], [3, 0.12, 0.2], [2.7, 0.18, 0.1], [2.3, 0.28, -0.1]] }, PC = Object.fromEntries(Object.entries(PA).map(([k, L]) => [k, new THREE.CatmullRomCurve3(L.map((v) => new THREE.Vector3(...v)))])), NM = 90, move = s.many('ball', NM, 'sand', { r: 0.035, cast: false }), MO = Array.from({ length: NM }, (_, i) => [i / NM, rand.gauss() * 0.05, rand.gauss() * 0.08, rand()]); root.add(move.mesh);
  const geo = new THREE.IcosahedronGeometry(0.27, 3), base = geo.attributes.position, NV = base.count, sharp = new Float32Array(NV * 3), ball = new Float32Array(base.array), v = new THREE.Vector3(), PL = Array.from({ length: 11 }, () => { const a = rand() * 6.283, z = rand.range(-1, 1), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a), rand.range(0.17, 0.25)]; }); for (let i = 0; i < NV; i++) { v.fromArray(ball, i * 3).normalize(); let q = 0.36; for (const [a, b, c, d] of PL) { const k = v.x * a + v.y * b + v.z * c; if (k > 0.05) q = Math.min(q, d / k); } sharp[i * 3] = v.x * q; sharp[i * 3 + 1] = v.y * q; sharp[i * 3 + 2] = v.z * q; }
  const NG = 26, C = [2.2, 2.55, 0], big = s.many(geo, NG, 'white', { rough: 0.45 }), G = Array.from({ length: NG }, (_, i) => { const a = i * 2.399, r = 0.19 * Math.sqrt(i + 0.4); return { x: C[0] + r * Math.cos(a) * 1.22, y: C[1] + r * Math.sin(a) * 0.95, z: rand.range(-0.16, 0.16), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), c: ((i * 11) % NG + 0.5) / NG, k: rand.range(0.8, 1.05) }; }), dish = s.cyl(1.62, 0.05, 'white', { at: [C[0], C[1], -0.42], rot: [Math.PI / 2, 0, 0], seg: 60, cast: false }), frame = s.ring(1.62, 0.04, 'steel', { at: [C[0], C[1], -0.38] }); dish.scale.set(1, 1, 0.8); frame.scale.set(1, 0.8, 1); root.add(big.mesh, dish, frame); const ray = lines(s, 2, 'ink', 0.008); root.add(ray); ray.line(0, [2.35, 0.3, 0.5], [C[0] - 1.2, C[1] - 0.8, -0.3]); ray.line(1, [2.35, 0.3, 0.5], [C[0] + 1.2, C[1] - 0.8, -0.3]); ray.done();
  const COL = { mountain: ['#ecd9a8', '#dd9a86', '#33302e'], reef: ['#fbf3e6', '#f1d9cd', '#ffffff'], lava: ['#2e2c2c', '#3d3a39', '#5f6b3a'] }, SAND = { mountain: 'sand', reef: '#f4ecdc', lava: '#4a4644' }; let lastKey = ''; const run = runner(s, 'km', 2000, 125), on = (f) => () => root.visible && f(), kind = () => p.source, mark = s.label('', on(() => [C[0], C[1] + 1.35, 0]), { side: 'top', tone: 'warn', priority: 2 });
  s.anchor('handful', on(() => [C[0] + 0.75, C[1] + 0.4, 0.3])); s.anchor('origin', on(() => (kind() === 'reef' ? [parrots[0].position.x, parrots[0].position.y + 0.1, parrots[0].position.z] : kind() === 'lava' ? [-2, 2, 0.35] : [-3, 2, 0.45]))); s.anchor('stream', on(() => [0.3, 0.52, 0.98])); s.anchor('waves', on(() => [2.72, 0.17, 0.2]));
  const refit = () => {
    const k = kind(), black = k === 'lava'; hills.visible = k === 'mountain'; volc.visible = black; reef.visible = k === 'reef'; block.hue[3].copy(s.tone(SAND[k])); block.hue[1].copy(s.tone(black ? '#4a4543' : 'rock')); lastKey = '';
    block.set((x, z) => ground(x, z), (x, z, y, up) => { const n = wild(x * 3, z * 3, 3) - 0.5, b = clamp((x - 1.5 - 0.7 * n) * 6, 0, 1), w = k === 'mountain' ? clamp((y - 2.4 - 1.1 * n) * 2.4, 0, 1) * clamp((up - 0.2) * 5, 0.15, 1) : 0, r = (1 - b) * (1 - w) * clamp((y - (black ? 1.0 : 1.3) - 0.6 * n) * 1.8 + (0.62 - up) * 1.4, 0, 1); return [(1 - b) * (1 - w) - r, r, w, b]; });
    for (const [o, x, z] of woods) o.position.set(x, ground(x, z) - 0.02, z);
  }; refit();
  return {
    root, dress: refit, play: () => { if (p.source !== 'mountain') s.set('source', 'mountain'); run.play(); }, stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); const k = kind(), sh = k === 'mountain' ? shareOf(p.km) : k === 'reef' ? [0.6, 0.25, 0.15] : [0.55, 0.3, 0.15], r = k === 'mountain' ? roundness(p.km) : k === 'reef' ? 0.55 : 0.15, key = `${k}${Math.round(p.km / 10)}`; if (key !== lastKey) { lastKey = key; for (let i = 0; i < NV * 3; i++) base.array[i] = sharp[i] + (ball[i] * 0.86 - sharp[i]) * r; base.needsUpdate = true; geo.computeVertexNormals(); G.forEach((g, i) => big.turn(i, g.x, g.y, g.z, g.k * (k === 'mountain' ? 1.12 - 0.12 * r : 1), g.q).tint(i, s.tone(COL[k][g.c < sh[0] ? 0 : g.c < sh[0] + sh[1] ? 1 : 2]))); big.done(); }
      MO.forEach((m, i) => { m[0] = (m[0] + dt * (k === 'mountain' ? 0.07 : 0.16)) % 1; PC[k].getPoint(m[0], v); move.at(i, v.x + m[1], v.y + Math.abs(m[1]) * 0.6, v.z + m[2], k === 'mountain' ? 1.5 - 0.7 * m[0] : 0.9).tint(i, s.tone(COL[k][m[3] < sh[0] ? 0 : m[3] < sh[0] + sh[1] ? 1 : 2])); }); move.done(); foam.position.x = 0.09 * Math.sin(t * 1.1); parrots.forEach((f, i) => { f.position.set(3.85 - i * 0.45 + 0.08 * Math.sin(t * 0.8 + i), 0.12 + 0.12 * i, 0.75 - i * 1.1); f.rotation.set(0, i ? 0 : 0.3, -0.45 + 0.12 * Math.sin(t * 3 + i)); });
      mark.set(k === 'mountain' ? `after ${fmt(p.km)} km` : k === 'reef' ? 'bits of coral and shell' : 'bits of dark lava'); s.read('a', k === 'mountain' ? `Quartz: ${fmt(100 * sh[0])} % of the grains` : k === 'reef' ? 'Coral, shells and hard algae' : 'Lava that shattered in the sea'); s.read('b', k === 'mountain' ? `Feldspar and others: ${fmt(100 * sh[1])} %, mica: ${fmt(100 * sh[2])} %` : k === 'reef' ? 'Much of it went through a parrotfish' : 'Young sand, still dark and sharp'); s.read('c', r < 0.2 ? 'Sharp' : r < 0.45 ? 'Worn a little' : 'Worn smooth, but not round');
    },
    chart(ctx, w, h, c) {
      const line = (j) => Array.from({ length: 81 }, (_, i) => [i * 25, 100 * shareOf(i * 25)[j]]), dim = kind() !== 'mountain', { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 175, h: h - 36, xmax: 2000, ymax: 100, c, xlabel: 'distance in the river', series: [{ data: line(0), color: dim ? c.faint : c.warn }, { data: line(1), color: dim ? c.faint : c.hot }, { data: line(2), color: dim ? c.faint : c.ink }] });
      for (const k of [0, 50, 100]) label(ctx, `${k} %`, 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const k of [500, 1000]) label(ctx, `${k.toLocaleString('en-US')} km`, mx(k), h - 9, { color: c.muted, size: 11, align: 'center' }); if (dim) { label(ctx, 'only for sand from mountains', mx(1000), my(50) + 4, { color: c.muted, size: 12, align: 'center' }); return; } ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.km), my(100)); ctx.lineTo(mx(p.km), my(0)); ctx.stroke(); label(ctx, 'quartz', mx(2000) + 6, my(88) + 4, { color: c.warn, size: 11 }); label(ctx, 'feldspar and others', mx(2000) + 6, my(16) + 2, { color: c.hot, size: 11 }); label(ctx, 'mica', mx(2000) + 6, my(0) + 3, { color: c.ink, size: 11 });
    },
  };
}

// ---------- the jar ----------
// 1 unit = 4 cm: the water stands 12 cm high.

const SORTS = [['Gravel', 5e-3, 46, 0.12, '#8c857b', 0.36], ['Sand', 2e-4, 380, 0.05, '#e0bd78', 0.34], ['Silt', 2e-5, 420, 0.032, '#a5815c', 0.2], ['Clay', 2e-6, 600, 0.02, '#7c4f38', 0.14]];

function jar(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), R = 1.02, B = 0.14, H = 3; root.add(s.box(5, 0.12, 3, 'wood', { at: [0, -0.06, 0], r: 0.04 }));
  const glass = s.cyl(R + 0.06, H + 0.5, 'glass', { at: [0, (H + 0.5) / 2, 0], opacity: 0.16, open: true, seg: 56, cast: false }), water = s.cyl(R, H, 'water', { at: [0, B + H / 2 - 0.05, 0], opacity: 0.22, seg: 56, cast: false }), murky = s.cyl(0.92, H - 0.02, '#a8672f', { at: [0, B + H / 2 - 0.06, 0], opacity: 0.5, seg: 56, cast: false, plain: true }), lid = s.group(s.cyl(R + 0.1, 0.22, 'red', { at: [0, H + 0.6, 0], seg: 56 }), s.cyl(R + 0.02, 0.03, '#a93424', { at: [0, H + 0.715, 0], seg: 56 }), s.ring(R + 0.1, 0.016, '#a93424', { at: [0, H + 0.51, 0], rot: [Math.PI / 2, 0, 0] })); { const ribs = s.many(new THREE.BoxGeometry(0.018, 0.16, 0.03), 72, 'red'), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.2832; ribs.turn(i, (R + 0.1) * Math.sin(a), H + 0.61, (R + 0.1) * Math.cos(a), 1, turn.setFromAxisAngle(up, a)); } ribs.done(); lid.add(ribs.mesh); } murky.material = murky.material.clone(); murky.material.depthWrite = water.material.depthWrite = glass.material.depthWrite = false; const jarG = s.group(glass, water, murky, lid, s.cyl(R + 0.06, 0.08, 'glass', { at: [0, 0.05, 0], opacity: 0.5 })); root.add(jarG);
  for (let i = 0; i <= 12; i++) jarG.add(s.box(i % 5 ? 0.1 : 0.2, 0.012, 0.01, 'ink', { at: [0, B + i * 0.25, R + 0.075], cast: false, plain: true })); for (const k of [0, 5, 10]) s.label(`${k} cm`, () => root.visible && [0.16, B + k * 0.25, R + 0.08], { side: 'right', plain: true });
  let base = B; const sets = SORTS.map(([name, d, n, r, col, th]) => { const m = s.many(name === 'Gravel' ? new THREE.IcosahedronGeometry(r, 1) : 'ball', n, col, { r, cast: name === 'Gravel', flat: name === 'Gravel' }), y0 = base; base += th; const core = s.cyl(0.9, 1, col, { cast: false }); jarG.add(m.mesh, core); return { name, d, m, core, th, y0, v: sinking(d) * 25, G: Array.from({ length: n }, (_, i) => { const a = rand() * 6.283, q = (R - r - 0.02) * rand() ** 0.2; return { x: q * Math.cos(a), z: q * Math.sin(a), h: rand(), y: y0 + r * 0.6 + ((i + 0.5) / n) * (th - r * 0.6), w: rand() * 6.28 }; }).sort((a, b) => a.y - b.y) }; }); sets.forEach((k) => { const hs = k.G.map((g) => g.h).sort((a, b) => a - b); k.G.forEach((g, i) => { g.h = hs[i]; }); });
  // Grains of one sort all sink equally fast, so the lowest ones land first.
  let T = 12, wob = 0; const up = (g) => g.y + g.h * (B + H - 0.25 - g.y), yAt = (g, k) => Math.max(g.y, up(g) - k.v * T), left = (k, t = T) => k.G.reduce((a, g) => a + (up(g) - k.v * t > g.y ? 1 : 0), 0) / k.G.length, on = (f) => () => root.visible && f(), few = (n, one) => (fmt(n) === '1' ? `1 ${one}` : `${fmt(n)} ${one}s`), say = (t) => (t < 60 ? few(t, 'second') : t < 3600 ? few(t / 60, 'minute') : t < 172800 ? few(t / 3600, 'hour') : few(t / 86400, 'day'));
  const curves = sets.map((k) => Array.from({ length: 66 }, (_, i) => [-1 + i / 10, 100 * left(k, 10 ** (-1 + i / 10))]));
  s.anchor('layers', on(() => [0.55, 0.75, R - 0.12])); s.anchor('gravel', on(() => [-0.4, 0.34, R - 0.08])); s.anchor('cloudy', on(() => [-0.45, 2.3, R - 0.05])); sets.forEach((k, i) => s.label(k.name.toLowerCase(), on(() => left(k) < 0.5 && [R + 0.1, k.y0 + k.th / 2, 0.2]), { side: 'right', tone: i % 2 ? 'warn' : undefined }));
  return {
    root, shake() { T = 0; wob = s.calm ? 0 : 0.8; }, stop() {},
    update(dt, t) {
      if (wob > 0) { wob = Math.max(0, wob - dt); jarG.rotation.z = 0.12 * Math.sin(t * 26) * wob; } else { jarG.rotation.z = 0; T = Math.min(6e5, T + dt * 10 ** p.fast); }
      for (const k of sets) { k.G.forEach((g, i) => { const y = yAt(g, k), free = y > g.y + 0.001; k.m.at(i, g.x + (free ? 0.03 * Math.sin(t * 1.3 + g.w) : 0), y, g.z, 1); }); k.m.done(); const f = k.th * (1 - left(k)); k.core.visible = f > 0.01; k.core.scale.y = Math.max(0.01, f); k.core.position.y = k.y0 + f / 2; } const murk = 0.35 * left(sets[2]) + 0.65 * left(sets[3]); murky.visible = murk > 0.02; murky.material.opacity = 0.8 * Math.sqrt(murk);
      s.read('a', say(T)); const f = sets.filter((k) => left(k) > 0.02).map((k) => k.name.toLowerCase()); s.read('b', f.length ? f.join(', ') : 'Nothing: all has settled'); s.read('c', murk > 0.6 ? 'Very cloudy' : murk > 0.05 ? 'A little cloudy' : 'Clear');
    },
    chart(ctx, w, h, c) {
      const col = [c.muted, c.warn, c.accent, c.hot], { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmin: -1, xmax: 5.5, ymax: 105, c, series: sets.map((k, j) => ({ data: curves[j], color: col[j] })) }), x = mx(Math.log10(clamp(T, 0.1, 3e5)));
      for (const k of [0, 50, 100]) label(ctx, `${k} %`, 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); for (const [t, n] of [[0.2, '0.2 s'], [6, '6 s'], [360, '6 min'], [36000, '10 hours']]) label(ctx, n, mx(Math.log10(t)), h - 9, { color: c.muted, size: 11, align: 'center' }); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, my(105)); ctx.lineTo(x, my(0)); ctx.stroke(); label(ctx, 'still sinking', mx(5.5) + 6, my(50) + 4, { color: c.ink, size: 11 }); sets.forEach((k, j) => label(ctx, k.name.toLowerCase(), mx([-0.42, 0.72, 2.55, 4.55][j]), my([30, 62, 62, 62][j]) + 4, { color: col[j], size: 11 }));
    },
  };
}

// ---------- helpers ----------

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones, sharp turns the hollows into crests. */
function noise(rand) {
  const G = Array.from({ length: 1024 }, () => rand()), q = (a, b) => G[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1, sharp = false) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { const v = one(x + i * 7.3, y - i * 3.1); h += k * (sharp ? 1 - Math.abs(2 * v - 1) : v); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}

/**
 * Land cut out as a block of w × d: a skin with several grounds over cut faces that show the layers below.
 * grounds: up to four [scan, size of a tile, relief, colour]; layers: [[lower edge below the skin, colour], …] from the top down.
 * .set((x, z) => height, (x, z, height, level) => [weight of each ground]); .hue are the colours of the grounds
 */
function landscape(s, { w, d, nx, nz, base = 0, grounds, layers, tex = 'rock', size = 1.6 }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, 'white', { paint: true, rough: 0.96 }), { position: P, normal: N, color: C } = top.geometry.attributes, K = new THREE.BufferAttribute(new Float32Array(P.count * 4), 4), hue = grounds.map((q) => s.tone(q[3])), L = layers.length;
  top.geometry.setAttribute('kinds', K); top.material = top.material.clone(); top.material.side = THREE.FrontSide; g.add(top);
  const rock = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) { dressLand(top.material, grounds.map(([scan, tile, bump], i) => ({ tex: scan, size: tile, bump, where: (y, up, T) => T.attribute('kinds', 'vec4')['xyzw'[i]] }))); dress(rock, { tex, size, bump: 0.9, shade: 0.8 }); }
  const walls = [[nx, 0, 1], [nz, 1, 0], [nx, 0, -1], [nz, -1, 0]].map(([n, ax, az]) => {
    const m = n + 1, p = new Float32Array(m * L * 6), q = new Float32Array(m * L * 6), c = new Float32Array(m * L * 6), idx = [];
    layers.forEach(([, colour], k) => { const t = s.tone(colour); for (let i = 0; i < m; i++) for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3, u = i / n - 0.5; p[o] = ax ? (ax * w) / 2 : az * u * w; p[o + 2] = az ? (az * d) / 2 : -ax * u * d; q[o] = ax; q[o + 2] = az; t.toArray(c, o); if (!e && i < n) { const a = (k * m + i) * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.setIndex(idx);
    const o = new THREE.Mesh(b, rock); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return { m, p, b };
  });
  g.set = (height, kinds) => {
    top.set(height);
    for (let i = 0; i < P.count; i++) { const k = kinds(P.getX(i), P.getZ(i), P.getY(i), N.getY(i)); let r = 0, a = 0, b = 0, all = 1e-4; for (let j = 0; j < hue.length; j++) { const v = Math.max(0, k[j] || 0); K.array[i * 4 + j] = v; r += v * hue[j].r; a += v * hue[j].g; b += v * hue[j].b; all += v; } C.setXYZ(i, r / all, a / all, b / all); }
    K.needsUpdate = C.needsUpdate = true;
    for (const { m, p, b } of walls) { for (let i = 0; i < m; i++) { const x = p[i * 6], z = p[i * 6 + 2], h = height(x, z); let hi = h; layers.forEach(([deep], k) => { const lo = k === L - 1 ? base : Math.min(hi, Math.max(base, h - (typeof deep === 'function' ? deep(x, z) : deep))), o = (k * m + i) * 6; p[o + 1] = lo; p[o + 4] = hi; hi = lo; }); } b.attributes.position.needsUpdate = true; }
    return g;
  };
  g.hue = hue; return g;
}

/** Many thin straight rods, set one by one with .line(i, from, to, thickness). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to, w = 1) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(w, l, w))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
