// When things get very small. Gold: the colour of real gold spheres in water (Mie's exact theory with measured optical
// constants), and the electrons that swing in the light. Cut: one cube cut again and again. Leaf: drops on lotus wax
// (Cassie's law for the edge angle, the measured stickiness for the roll). Plastic: bits of plastic from town to sea.
import { fmt, clamp, plot, label, wavelengthToRGB } from '../kit.js';
import { car, cloud, fish, house, table, tree, vessel, washingMachine, water } from '../sim/props.js';

// ---------- light and gold ----------

// Photon energy in eV, refractive index n and k of gold (Johnson and Christy 1972).
const GOLD = [[1.51, 0.16, 5.083], [1.64, 0.14, 4.542], [1.76, 0.13, 4.103], [1.88, 0.14, 3.697], [2.01, 0.21, 3.272], [2.14, 0.29, 2.863], [2.26, 0.43, 2.455], [2.38, 0.62, 2.081], [2.5, 1.04, 1.833], [2.63, 1.31, 1.849], [2.75, 1.38, 1.914], [2.88, 1.45, 1.948], [3, 1.46, 1.958], [3.12, 1.47, 1.952], [3.25, 1.46, 1.933]];
const WET = 1.33, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
/** How strongly a gold sphere of D nanometres takes light of `nm` nanometres out of a beam, and how much of it only bounces off: [Q_ext, Q_sca]. */
export function mie(nm, D) {
  const w = 1239.84 / nm; let i = 0; while (i < GOLD.length - 2 && w > GOLD[i + 1][0]) i++;
  const [e0, n0, k0] = GOLD[i], [e1, n1, k1] = GOLD[i + 1], f = (w - e0) / (e1 - e0); let n = n0 + (n1 - n0) * f, k = k0 + (k1 - k0) * f;
  // In tiny balls the electrons keep hitting the skin, which damps their swing.
  const free = (g) => { const d = w * w + g * g; return [-81 / d, (81 * g) / (w * d)]; }, a = free(0.07 + 1.843 / D), b = free(0.07), E = [n * n - k * k + a[0] - b[0], 2 * n * k + a[1] - b[1]], l = Math.hypot(...E); n = Math.sqrt((l + E[0]) / 2); k = Math.sqrt((l - E[0]) / 2);
  const x = (Math.PI * D * WET) / nm, m = [n / WET, k / WET], mx = [m[0] * x, m[1] * x], N = Math.max(3, Math.ceil(x + 4 * Math.cbrt(x) + 2)), M = N + 16, L = Array(M + 1); L[M] = [0, 0];
  for (let q = M; q > 0; q--) { const r = div([q, 0], mx); L[q - 1] = sub(r, div([1, 0], add(L[q], r))); }
  let p0 = Math.cos(x), p1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x), ext = 0, sca = 0;
  for (let q = 1; q <= N; q++) {
    const p = ((2 * q - 1) / x) * p1 - p0, c = ((2 * q - 1) / x) * c1 - c0, xi = [p, -c], x1 = [p1, -c1], A = add(div(L[q], m), [q / x, 0]), B = add(mul(L[q], m), [q / x, 0]);
    const an = div(sub(mul(A, [p, 0]), [p1, 0]), sub(mul(A, xi), x1)), bn = div(sub(mul(B, [p, 0]), [p1, 0]), sub(mul(B, xi), x1));
    ext += (2 * q + 1) * (an[0] + bn[0]); sca += (2 * q + 1) * (an[0] ** 2 + an[1] ** 2 + bn[0] ** 2 + bn[1] ** 2); p0 = p1; p1 = p; c0 = c1; c1 = c;
  }
  return [(2 / x / x) * ext, (2 / x / x) * sca];
}
// What the three kinds of cones see of each wavelength (fit of Wyman and others to the CIE 1931 curves).
const bell = (l, m, a, b) => Math.exp(-0.5 * ((l - m) * (l < m ? a : b)) ** 2), eye = (l) => [0.362 * bell(l, 442, 0.0624, 0.0374) + 1.056 * bell(l, 599.8, 0.0264, 0.0323) - 0.065 * bell(l, 501.1, 0.049, 0.0382), 0.821 * bell(l, 568.8, 0.0213, 0.0247) + 0.286 * bell(l, 530.9, 0.0613, 0.0322), 1.217 * bell(l, 437, 0.0845, 0.0278) + 0.681 * bell(l, 459, 0.0385, 0.0725)];
/** Spectrum and colour of white light after it has crossed a glass of these particles; always the same mass of gold. */
export function ruby(D) {
  const S = [], sum = [0, 0, 0], all = [0, 0, 0];
  for (let l = 400; l <= 700; l += 10) { const q = mie(l, D)[0], t = 10 ** ((-55 * q) / D), e = eye(l); S.push([l, q]); for (let k = 0; k < 3; k++) { sum[k] += t * e[k]; all[k] += e[k]; } }
  const X = (0.9505 * sum[0]) / all[0], Y = sum[1] / all[1], Z = (1.089 * sum[2]) / all[2], g = (v) => { const u = clamp(v, 0, 1); return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055)); };
  return { S, rgb: `rgb(${g(3.2406 * X - 1.5372 * Y - 0.4986 * Z)},${g(-0.9689 * X + 1.8758 * Y + 0.0415 * Z)},${g(0.0557 * X - 0.204 * Y + 1.057 * Z)})` };
}

// ---------- leaf and plastic: numbers ----------

const SURF = { lotus: { name: 'Lotus leaf', touch: 0.06, wax: 110, lag: 4 }, flat: { name: 'Smooth waxy leaf', touch: 1, wax: 110, lag: 24 }, soap: { name: 'Lotus leaf, washed with soap', touch: 1, wax: 38, lag: 30 } };
const edgeOf = (k) => (Math.acos(clamp(SURF[k].touch * (Math.cos((SURF[k].wax * Math.PI) / 180) + 1) - 1, -1, 1)) * 180) / Math.PI; // Cassie and Baxter
const STUFF = { pe: { name: 'Polyethylene (bags, bottle caps)', rho: 950, col: '#e58b3a' }, pet: { name: 'Polyester (clothes, bottles)', rho: 1380, col: '#4f86c6' }, tyre: { name: 'Tyre rubber', rho: 1180, col: '#2f2f31' } };
/** Speed in m/s at which a grain of d millimetres sinks (+) or rises (−) in the sea (Ferguson and Church). */
export const sink = (rho, d) => { const R = (rho - 1026) / 1026, D = d / 1000, g = 9.81; return Math.sign(R) * (Math.abs(R) * g * D * D) / (22 * 1.1e-6 + Math.sqrt(0.75 * 1.1 * Math.abs(R) * g * D ** 3)); };

export default {
  id: 'nano',
  label: 'Five flasks of gold particles in water, from ruby red to blue, and beside them one particle enlarged in a wave of light',
  shadow: 7,
  views: {
    home: { from: [0.3, 3.5, 11.8], at: [0.1, 1.75, 0] },
    ball: { from: [2.4, 2.9, 6.8], at: [2.35, 2.05, 0] },
    row: { from: [-2.2, 2.5, 7.4], at: [-2.3, 0.85, 0] },
    cube: { from: [2.6, 3.9, 8.8], at: [0, 1.55, 0] },
    leaf: { from: [0.4, 5, 10.4], at: [0.35, 1.2, 0] },
    drops: { from: [-1.6, 3.2, 6], at: [-1.65, 1.05, 0.2] },
    bumps: { from: [3.1, 2.5, 6], at: [2.95, 1.45, 0] },
    land: { from: [1.5, 4.4, 12.6], at: [0.15, 0.05, 0] },
    town: { from: [-1.6, 3.1, 7], at: [-2.2, 1, 0.3] },
    sea: { from: [3.6, 1.1, 9], at: [2.8, -0.9, 0] },
    peak: { from: [-3.4, 4.2, 7.6], at: [-3.8, 2.1, -0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'gold', options: [{ value: 'gold', label: 'Tiny gold', view: 'home' }, { value: 'cube', label: 'Cut a cube', view: 'cube' }, { value: 'leaf', label: 'Lotus leaf', view: 'leaf' }, { value: 'land', label: 'Tiny plastic', view: 'land' }] },
    dia: { label: 'Size of the gold balls', min: 3, max: 140, step: 1, value: 20, unit: 'nm', hint: 'A hair is about 80 000 nanometres (nm) wide', when: (p) => p.mode === 'gold' },
    nm: { label: 'Colour of the light', min: 400, max: 700, step: 5, value: 520, unit: 'nm', when: (p) => p.mode === 'gold' },
    cuts: { label: 'Cut every cube in half', min: 0, max: 21, step: 1, value: 0, unit: 'times', when: (p) => p.mode === 'cube' },
    leafKind: { label: 'Surface', value: 'lotus', options: [{ value: 'lotus', label: 'Lotus' }, { value: 'flat', label: 'Smooth leaf' }, { value: 'soap', label: 'Lotus and soap' }], when: (p) => p.mode === 'leaf' },
    slope: { label: 'Tilt of the leaf', min: 0, max: 45, step: 1, value: 0, unit: '°', when: (p) => p.mode === 'leaf' },
    stuff: { label: 'Plastic', value: 'pet', options: [{ value: 'pet', label: 'Polyester' }, { value: 'pe', label: 'Polyethylene' }, { value: 'tyre', label: 'Tyre rubber' }], when: (p) => p.mode === 'land' },
    bit: { label: 'Size of the bits', min: 0.01, max: 2, step: 0.01, value: 0.2, unit: 'mm', digits: 2, when: (p) => p.mode === 'land' },
    slime: { label: 'Algae may grow on them', value: true, when: (p) => p.mode === 'land' },
  },
  actions: { best: { label: 'Find the strongest swing', primary: true }, dust: 'Put dust on the leaf', rain: 'Let it rain', again: 'Start again' },
  readouts: { a: { gold: 'Gold and light', cube: 'Gold cubes', leaf: 'Surface', land: 'Plastic' }, b: { gold: 'It swallows', cube: 'Their surface', leaf: 'The drop', land: 'Weight' }, c: { gold: 'Strongest at', cube: 'All together', leaf: 'Why', land: 'In the sea' }, d: { gold: 'Result', cube: 'Atoms', leaf: 'Result', land: 'Where it is now' } },
  notes: {
    flask: { title: 'The same gold in each', text: 'All five flasks hold equally much gold. Only the size of the balls differs.' },
    swing: { title: 'Loose electrons', text: 'Blue: electrons that belong to the whole ball. Light pushes them back and forth.' },
    side: { title: 'New surface', text: 'Every cut makes two new faces. The amount of material stays the same.' },
    drop: { title: 'A drop of rain', text: 'On lotus it sits like a ball and touches almost nothing.' },
    air: { title: 'Air under the drop', text: 'The drop rests on the tips of waxy bumps. Between them is air.' },
    laundry: { title: 'Laundry', text: 'One wash of fleece jackets can set free hundreds of thousands of fibres.' },
    road: { title: 'Roads', text: 'Tyres wear down. The dust is one of the largest sources of tiny plastic.' },
  },
  anchors: ['wave', 'small', 'large', 'dirt', 'river', 'surface', 'floor', 'snow', 'fishes', 'wind'],
  chart: { height: 150, label: 'Light taken out by the gold, surface against size, or where the plastic is' },

  build(s) {
    const { p } = s;
    const scenes = { gold: gold(s), cube: cube(s), leaf: lotus(s), land: land(s) }, floor = s.ground(-0.13), low = s.ground(-3.55);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; floor.visible = v !== 'land'; low.visible = v === 'land'; scenes[v].start(); }, dia: () => scenes.gold.size(), leafKind: () => scenes.leaf.start(), stuff: () => scenes.land.start(), bit: () => scenes.land.start(), slime: () => scenes.land.start() },
      act: { best() { s.set('mode', 'gold'); s.set('nm', scenes.gold.peak()); }, dust() { s.set('mode', 'leaf'); scenes.leaf.dirty(); }, rain() { s.set('mode', 'leaf'); scenes.leaf.rain(); }, again: () => scenes[p.mode].start() },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, col, r = 6) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

// ---------- 1. gold ----------

function gold(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), C = [2.55, 2.05, 0], SIZES = [5, 20, 60, 90, 130];
  root.add(table(s, { w: 9.8, d: 3.4, h: 0.14, y: 0, name: 'wood' }));
  const paint = (jar, D) => { const c = new THREE.Color(ruby(D).rgb); jar.liquid.material.color.copy(c); if ('opacity' in jar.liquid.material) jar.liquid.material.opacity = 0.8; };
  // A row of five sizes, the chosen one in front, and the gold that everybody knows.
  SIZES.forEach((D, i) => { const jar = vessel(s, { kind: 'flask', r: 0.36, h: 0.95, level: 0.56, ticks: false }); jar.position.set(-4.4 + i * 0.82, 0, -0.75); paint(jar, D); root.add(jar); s.label(`${D} nm`, () => root.visible && [-4.4 + i * 0.82, 1.02, -0.75], { side: 'top', plain: true }); });
  const pick = vessel(s, { kind: 'beaker', r: 0.52, h: 1.1, level: 0.7 }); pick.position.set(-0.45, 0, 0.55); root.add(pick); const tag = s.label('', () => root.visible && [-0.45, 1.18, 0.55], { side: 'top', tone: 'accent', priority: 2 });
  const bar = (at, turn) => { const g = s.loft([{ at: [-0.52, 0, 0], r: [0.13, 0.2] }, { at: [0.52, 0, 0], r: [0.13, 0.2] }], 'gold', { power: 7, seg: 48, rough: 0.24 }); g.position.set(...at); g.rotation.y = turn; root.add(g); }; bar([-3.25, 0.13, 0.65], 0.25); bar([-2.85, 0.13, 1.1], -0.12); bar([-3.05, 0.39, 0.88], 0.7);
  s.label('solid gold', () => root.visible && [-3.05, 0.02, 1.4], { side: 'bottom', plain: true });
  // One ball, enlarged: gold ions on their lattice and the cloud of loose electrons that light pulls to and fro.
  const R0 = 1.05, d = 0.235, ions = []; for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) for (let z = -6; z <= 6; z++) if (!((x + y + z) & 1)) { const q = [x * d * 0.95, y * d * 0.95, z * d * 0.95], l = Math.hypot(...q); if (l < R0 * 1.02 && l > R0 * 0.5) ions.push([...q, l]); }
  const lattice = s.many('ball', ions.length, 'gold', { r: 0.13, seg: 2, metal: 0.55, rough: 0.35 }), sea = s.many('ball', s.low ? 160 : 340, 'blue', { r: 0.034, seg: 1, cast: false }); root.add(lattice.mesh, sea.mesh);
  const haze = s.ball(1, 'blue', { opacity: 0.17, cast: false }), pos = s.glow('hot', 1.7, { opacity: 0.32, add: false }), neg = s.glow('blue', 1.7, { opacity: 0.32, add: false }); root.add(haze, pos, neg);
  const E = Array.from({ length: sea.count }, () => { const v = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(rand() ** 0.333); return { v, f: rand() * 6.3 }; });
  const wave = s.rope(90, 'red', { r: 0.03, cast: false }), after = s.rope(60, 'red', { r: 0.03, cast: false }); root.add(wave.bodies.mesh, wave.joints.mesh, after.bodies.mesh, after.joints.mesh);
  for (const k of [-1, 1]) { const r = s.rope(1, 'muted', { r: 0.01, cast: false }); r.set([[-0.05, 0.5, 0.75], [C[0] - 0.75, C[1] + k * 0.95, 0.3]]); root.add(r.bodies.mesh, r.joints.mesh); }
  let S = ruby(20).S, R = R0, best = 1, amp = 0, clock = 1;
  s.anchor('flask', () => root.visible && [-3.58, 0.42, -0.4]); s.anchor('small', () => root.visible && [-0.4, 0.45, 1.05]); s.anchor('swing', () => root.visible && [C[0] + 0.1, C[1] + R * 0.8, R * 0.6]); s.anchor('wave', () => root.visible && [C[0] - 1.65, C[1] + 0.2, 0.1]); s.anchor('large', () => root.visible && [-1.1, 0.42, -0.4]);
  const strength = (l) => { const [q] = mie(l, p.dia); return q / best; };
  return {
    root,
    start() { this.size(); },
    peak: () => Math.round(S.reduce((a, b) => (b[1] > a[1] && b[0] > 470 ? b : a), [0, 0])[0] / 5) * 5,
    size() {
      const made = ruby(p.dia); S = made.S; best = Math.max(...S.map((q) => q[1])); paint(pick, p.dia); tag.set(`${fmt(p.dia)} nm`);
      // The drawn ball grows slowly with the real one; its atoms cannot be drawn to scale.
      R = 0.55 + 0.55 * Math.cbrt(p.dia / 140); const k = R / R0; ions.forEach(([x, y, z], i) => lattice.at(i, C[0] + x * k, C[1] + y * k, C[2] + z * k, k)); lattice.done(); haze.scale.setScalar(R * 1.1);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 400, xmax: 700, ymax: best * 1.15, series: [] });
      for (let i = 0; i < S.length - 1; i++) { ctx.fillStyle = wavelengthToRGB(S[i][0] + 5, 0.45); ctx.beginPath(); ctx.moveTo(mx(S[i][0]), my(0)); ctx.lineTo(mx(S[i][0]), my(S[i][1])); ctx.lineTo(mx(S[i + 1][0]), my(S[i + 1][1])); ctx.lineTo(mx(S[i + 1][0]), my(0)); ctx.fill(); }
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2.4; ctx.beginPath(); S.forEach(([l, q], i) => ctx[i ? 'lineTo' : 'moveTo'](mx(l), my(q))); ctx.stroke(); dot(ctx, mx(p.nm), my(mie(p.nm, p.dia)[0]), c.hot);
      label(ctx, 'light that the gold takes out', 54, 22, { color: c.ink, size: 12 }); label(ctx, 'violet 400 nm … green … red 700 nm →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
    update(dt, t) {
      const goal = strength(p.nm) * 0.3; amp += (goal - amp) * Math.min(1, dt * 3); const w = 5.2, shift = amp * R * Math.sin(t * w), col = new THREE.Color(wavelengthToRGB(p.nm).replace(/,[^,]*\)$/, ')').replace('rgba', 'rgb'));
      E.forEach((q, i) => sea.at(i, C[0] + q.v.x * R * 1.06 + Math.sin(t * 9 + q.f) * 0.02, C[1] + q.v.y * R * 1.06 + shift + Math.cos(t * 8 + q.f) * 0.02, C[2] + q.v.z * R * 1.06)); sea.done(); haze.position.set(C[0], C[1] + shift, C[2]);
      const pole = Math.min(1, Math.abs(shift) / 0.2); neg.position.set(C[0], C[1] + Math.sign(shift || 1) * R * 1.05, 0.3); pos.position.set(C[0], C[1] - Math.sign(shift || 1) * R * 1.05, 0.3); neg.material.opacity = pos.material.opacity = 0.42 * pole;
      // The light wave comes in from the left; what the ball does not take goes on to the right.
      const len = 0.5 + (p.nm / 700) * 0.75, k = (Math.PI * 2) / len, through = Math.sqrt(Math.max(0, 1 - 0.92 * strength(p.nm))), y = (x, a) => C[1] + a * Math.sin(k * (x - C[0]) - t * w); const inW = [], outW = []; for (let i = 0; i <= 90; i++) { const x = C[0] - R - 0.1 - 1.9 * (1 - i / 90); inW.push([x, y(x, 0.34), 0]); } for (let i = 0; i <= 60; i++) { const x = C[0] + R + 0.1 + 1.35 * (i / 60); outW.push([x, y(x, 0.34 * through), 0]); }
      wave.set(inW).tint(col); after.set(outW).tint(col); after.show(through > 0.05);
      if ((clock += dt) < 0.15) return; clock = 0; const [q, sc] = mie(p.nm, p.dia), top = this.peak();
      s.read('a', `Balls of ${fmt(p.dia)} nm, light of ${fmt(p.nm)} nm`); s.read('b', `${fmt(q, 2)} times its own shadow`); s.read('c', `${top} nm${top < 545 ? ', green' : top < 585 ? ', yellow-green' : ', orange and red'}`); s.read('d', p.dia < 75 ? 'Green is missing: the water looks red' : p.dia < 105 ? 'Yellow is missing too: purple' : `Red is missing: blue. ${fmt((sc / q) * 100)} % bounces off, so it looks cloudy`);
    },
  };
}

// ---------- 2. a cube is cut ----------

function cube(s) {
  const { p, THREE } = s, root = s.add(s.group()), SIDE = 2.1, C = [0, 1.45, 0], MAX = s.low ? 8 : 16, box = new THREE.BoxGeometry(1, 1, 1); root.add(table(s, { w: 7, d: 4.4, h: 0.14, y: 0, name: 'wood' }));
  const crowd = s.many(box, MAX ** 3, 'gold', { rough: 0.35, metal: 0.55 }); root.add(crowd.mesh); let n = 1, gap = 0, clock = 1;
  const seen = () => Math.min(MAX, 2 ** Math.round(p.cuts)), side = () => 0.01 / 2 ** Math.round(p.cuts), area = () => 6 * 0.0001 * 2 ** Math.round(p.cuts); // metres, square metres
  const zoom = s.label('', () => root.visible && [C[0], C[1] + SIDE * 0.62 + 0.35 * gap, 0], { side: 'top', priority: 2 });
  s.anchor('side', () => root.visible && [C[0] + SIDE * 0.3, C[1] + 0.3, SIDE * 0.55 + gap * 0.2]);
  const like = (m) => (m > 5e-3 ? 'a sugar cube' : m > 5e-4 ? 'a grain of sand' : m > 5e-5 ? 'a grain of flour' : m > 5e-6 ? 'a red blood cell' : m > 5e-7 ? 'a bacterium' : m > 5e-8 ? 'a virus' : 'a clump of some thousand atoms');
  const unit = (m) => (m >= 1e-3 ? `${fmt(m * 1000, m < 0.01 ? 1 : 0)} mm` : m >= 1e-6 ? `${fmt(m * 1e6, m < 1e-5 ? 1 : 0)} µm` : `${fmt(m * 1e9)} nm`), field = (a) => (a < 0.01 ? `${fmt(a * 1e4)} cm²` : `${fmt(a, a < 10 ? 2 : 0)} m²`), sizeOf = (a) => (a < 0.01 ? 'a stamp or two' : a < 0.06 ? 'a page of a book' : a < 1 ? 'an open newspaper' : a < 4 ? 'a bed' : a < 20 ? 'a carpet' : a < 80 ? 'a classroom' : a < 300 ? 'a tennis court' : a < 1000 ? 'three tennis courts' : 'a football field, in part');
  const skinShare = () => { const k = side() / 2.9e-10; return k < 2 ? 1 : 1 - ((k - 2) / k) ** 3; };
  return {
    root,
    start() { n = 0; },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 21, ymin: -4, ymax: 4, series: [{ data: Array.from({ length: 22 }, (_, i) => [i, Math.log10(0.0006 * 2 ** i)]), color: c.accent, width: 2.8 }] });
      for (const [v, name] of [[-3, '10 cm²'], [0, '1 m²'], [3, '1000 m²']]) label(ctx, name, 42, my(v) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'surface of all cubes together', 54, 22, { color: c.accent, size: 12 }); label(ctx, 'number of cuts in half →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); dot(ctx, mx(p.cuts), my(Math.log10(area())), c.hot);
    },
    update(dt, t) {
      const want = seen(); if (want !== n) { n = want; gap = 0; } gap += (0.55 - gap) * Math.min(1, dt * 2.2); const cell = SIDE / n, open = n > 1 ? gap : 0, step = cell * (1 + open * 0.42), k = cell * 0.98; let i = 0; const a = Math.sin(t * 0.25) * 0.25 + 0.35, ca = Math.cos(a), sa = Math.sin(a), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
      const h = ((n - 1) * step) / 2 + cell / 2; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) { if (n > 4 && x > 0 && x < n - 1 && y > 0 && y < n - 1 && z > 0 && z < n - 1) continue; const X = (x - (n - 1) / 2) * step, Z = (z - (n - 1) / 2) * step; crowd.turn(i++, C[0] + X * ca + Z * sa, Math.max(h + 0.02, C[1]) + (y - (n - 1) / 2) * step, -X * sa + Z * ca, k, q); } crowd.show(i).done();
      const cuts = Math.round(p.cuts); zoom.set(2 ** cuts > MAX ? `each block shown stands for ${fmt((2 ** cuts / MAX) ** 3) .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} cubes` : `${n ** 3} ${n > 1 ? 'cubes' : 'cube'}`);
      if ((clock += dt) < 0.15) return; clock = 0; const A = area(), share = skinShare(); s.read('a', `${unit(side())[0].toUpperCase()}${unit(side()).slice(1)}, like ${like(side())}`); s.read('b', `${field(A)}, like ${sizeOf(A)}`); s.read('c', `Still 1 cm³ and 19 g of gold`); s.read('d', share < 0.001 ? 'Nearly all of them are inside' : `${fmt(share * 100, share < 0.1 ? 1 : 0)} % of them sit on the surface`);
    },
  };
}

// ---------- 3. a leaf that stays clean ----------

function lotus(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(9), L = [-1.7, 1.05, 0], R = 2.35, V = 0.31; // leaf middle, radius, radius of a round drop
  const wet = s.disc(2.95, 'teal', { opacity: 0.75, rough: 0.12, tex: false }); wet.position.set(-1.7, -0.1, 0); wet.scale.set(1, 0.86, 1); root.add(wet); // a piece of pond
  // The leaf: a wavy round plate with a dimple in the middle, ribs that fork, and its stalk.
  const height = (r, a) => 0.1 * Math.sin(a * 5 + 0.7) * (r / R) ** 3 + 0.05 * Math.sin(a * 9) * (r / R) ** 4 - 0.16 * Math.exp(-((r / 0.5) ** 2)) + 0.1 * (r / R) ** 2, seg = s.low ? 40 : 110, ring = s.low ? 10 : 30;
  const plate = new THREE.RingGeometry(0.001, R, seg, ring).rotateX(-Math.PI / 2), pos = plate.attributes.position, tint = []; const base = s.tone('leaf'), pale = s.tone('leaf').lerp(s.tone('white'), 0.42), deep = s.tone('leaf').multiplyScalar(0.82), col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), w = 1 + 0.03 * Math.sin(a * 7 + 1); pos.setXYZ(i, x * w, height(r, a), z * w); const rib = Math.exp(-(((Math.sin(a * 10.5) * r * 0.18) / 0.03) ** 2)) * clamp(r * 3, 0, 1); col.copy(base).lerp(deep, 0.5 + 0.5 * Math.sin(a * 21 + r * 5) * 0.4).lerp(pale, rib * 0.75 + 0.35 * Math.exp(-((r / 0.25) ** 2))); tint.push(col.r, col.g, col.b); }
  plate.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); plate.computeVertexNormals(); const leaf = s.group(s.mesh(plate, '#ffffff', { vertexColors: true, side: 'double', rough: 0.62 })); leaf.add(s.tube([[0, -0.1, 0], [0.05, -0.5, 0.05], [0, -1.3, 0]], 0.07, 'leaf')); leaf.position.set(...L); root.add(leaf);
  // Drops with the true edge angle (a cap of a ball), and grains of dust.
  const N = 9, cap = (deg) => { const th = (deg * Math.PI) / 180, r = Math.cbrt(4 / (((1 - Math.cos(th)) ** 2) * (2 + Math.cos(th)))), P = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * th; P.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a) * r), Math.cos(a) * r - Math.cos(th) * r)); } P.push(new THREE.Vector2(1e-4, 0)); return { g: new THREE.LatheGeometry(P.reverse(), s.low ? 20 : 40), foot: Math.sin(th) * r, r, high: r * (1 - Math.cos(th)) }; };
  const shapes = Object.fromEntries(Object.keys(SURF).map((k) => [k, cap(edgeOf(k))])), blobs = Object.fromEntries(Object.entries(shapes).map(([k, q]) => { const m = s.many(q.g, N, 'sky', { rough: 0.05, opacity: 0.72 }); leaf.add(m.mesh); return [k, m]; })), shine = s.many('ball', N, 'white', { r: 0.045, plain: true, cast: false }); leaf.add(shine.mesh);
  const DUST = 260, dust = s.many(new THREE.DodecahedronGeometry(0.038), DUST, 'brown', { rough: 0.95 }); leaf.add(dust.mesh);
  const B = Array.from({ length: N }, () => ({ x: 0, z: 0, y: 0, v: 0, fall: 0, on: false, turn: 0, k: 1, load: 0 })), G = Array.from({ length: DUST }, () => ({ x: 0, z: 0, on: false, host: -1, a: 0, b: 0 })), id = new THREE.Quaternion(), v = new THREE.Vector3();
  // Under the drop, enlarged about five thousand times: bumps the size of a cell, covered with wax hairs a thousandth of that.
  const Z = [2.95, 0.35], W = 1.75, D = 1.25, cut = s.group(); cut.position.set(Z[0], Z[1], 0); root.add(cut); cut.add(s.box(W * 2, 0.34, D * 2, 'leaf', { at: [0, -0.17, 0], r: 0.03 }), s.box(W * 2 + 0.2, 0.1, D * 2 + 0.2, 'darkwood', { at: [0, -0.4, 0] }));
  const knob = new THREE.LatheGeometry([[0, 0.62], [0.09, 0.6], [0.15, 0.52], [0.19, 0.38], [0.24, 0.16], [0.36, 0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 22), at = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) at.push([(i - 2) * 0.68 + (j % 2) * 0.3 - 0.15, (j - 1.5) * 0.62, rand.range(0.86, 1.1)]);
  const bumps = s.many(knob, at.length, 'leaf', { rough: 0.8 }), hair = s.many(new THREE.CapsuleGeometry(0.011, 0.075, 2, 5), at.length * (s.low ? 24 : 70), 'white', { rough: 0.7, cast: false }), quat = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); cut.add(bumps.mesh, hair.mesh);
  at.forEach(([x, z, k], i) => bumps.turn(i, x, 0, z, [k, k, k], id)); bumps.done(); const each = hair.count / at.length; at.forEach(([x, z, k], i) => { for (let j = 0; j < each; j++) { const u = rand() ** 0.8, y = 0.6 - u * 0.5, r = Math.sqrt(Math.max(0, 1 - ((y - 0.08) / 0.55) ** 2)) * 0.2 + 0.06 * u, a = rand() * 6.3; v.set(Math.cos(a) * (0.35 + u), 1 - u * 0.75, Math.sin(a) * (0.35 + u)).normalize(); quat.setFromUnitVectors(up, v.add(new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.35)).normalize()); hair.turn(i * each + j, x + Math.cos(a) * r * k, y * k + 0.02, z + Math.sin(a) * r * k, 1, quat); } }); hair.done();
  const belly = s.surface(34, 24, W * 2, D * 2, 'sky', { opacity: 0.62, rough: 0.08, cast: false }), body = s.box(W * 2, 1, D * 2, 'sky', { opacity: 0.32, r: 0, cast: false }); cut.add(belly, body); const bubbles = s.many('ball', 40, 'white', { r: 0.03, opacity: 0.5, cast: false }); cut.add(bubbles.mesh);
  const tie = [0, 1].map(() => { const r = s.rope(1, 'muted', { r: 0.01, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), tag = s.label('', () => root.visible && [Z[0], Z[1] + 2.25, 0], { side: 'top', priority: 2 }); s.label('water', () => root.visible && [Z[0] + W, Z[1] + 1.25, 0.6], { side: 'right', plain: true }); s.label('leaf', () => root.visible && [Z[0] + W, Z[1] - 0.15, 0.6], { side: 'right', plain: true });
  let sag = 0, clock = 1, next = 0, pour = 0, clean = 0;
  const free = (kind) => { const f = shapes[kind], w = 2 * f.foot * 0.002, m = 1000 * (4 / 3) * Math.PI * 0.002 ** 3; return (Math.asin(clamp((w * 0.0728 * (Math.cos(((edgeOf(kind) - SURF[kind].lag / 2) * Math.PI) / 180) - Math.cos((Math.min(178, edgeOf(kind) + SURF[kind].lag / 2) * Math.PI) / 180))) / (m * 9.81), 0, 1)) * 180) / Math.PI; }; // slope at which a drop of 4 mm lets go
  const ground = (x, z) => height(Math.hypot(x, z), Math.atan2(z, x)), place = (b, x, z, fall) => Object.assign(b, { x, z, v: 0, fall, on: true, turn: 0, k: rand.range(0.8, 1.12), load: 0 });
  s.anchor('drop', () => { const b = B.find((o) => o.on && o.fall <= 0); return root.visible && b && leaf.localToWorld(v.set(b.x, ground(b.x, b.z) + 0.35, b.z + 0.15)); }); s.anchor('dirt', () => { const d = G.find((o) => o.host >= 0 && !B[o.host].y && B[o.host].x < R * 0.7) || G.find((o) => o.on && o.host < 0 && o.x > -1.4 && o.x < 0.4 && o.z > 0.2) || G.find((o) => o.on && o.x > -0.9 && o.x < 0.9 && o.z > 0.4); return root.visible && d && leaf.localToWorld(d.at ? v.copy(d.at) : v.set(d.x, ground(d.x, d.z) + 0.03, d.z)); }); s.anchor('air', () => root.visible && cut.localToWorld(v.set(0.2, 0.42 - sag * 0.2, D)));
  return {
    root,
    start() { const spots = [[-0.75, -0.35], [0.35, 0.55], [0.8, -0.65], [-0.3, 1.15], [-1.35, 0.5], [1.35, 0.35]]; B.forEach((b, i) => (spots[i] ? place(b, ...spots[i], 0) : Object.assign(b, { on: false }))); if (!G.some((d) => d.on)) this.dirty(); G.forEach((d) => { d.host = -1; }); pour = 0; sag = p.leafKind === 'lotus' ? 0 : 1; for (const [k, m] of Object.entries(blobs)) m.mesh.visible = k === p.leafKind; hair.mesh.visible = bumps.mesh.visible = p.leafKind !== 'flat'; },
    dirty() { G.forEach((d) => { const r = Math.sqrt(rand()) * (R - 0.25), a = rand() * 6.3; Object.assign(d, { x: Math.cos(a) * r, z: Math.sin(a) * r, on: true, host: -1, at: null, k: rand.range(0.6, 1.3) }); }); clean = 0; },
    rain() { pour = 14; if (p.slope < 8) s.set('slope', 14); },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 100, ymin: 80, ymax: 180, series: [{ data: Array.from({ length: 51 }, (_, i) => [i * 2, (Math.acos(clamp((i / 50) * (Math.cos(1.92) + 1) - 1, -1, 1)) * 180) / Math.PI]), color: c.accent, width: 2.8 }] });
      label(ctx, '180°', 42, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '80°', 42, my(80) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'edge angle of the drop', w - 20, 24, { color: c.accent, size: 12, align: 'right' }); label(ctx, 'share of its foot that touches the wax, 0 to 100 % →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); const k = p.leafKind; if (k !== 'soap') { dot(ctx, mx(SURF[k].touch * 100), my(edgeOf(k)), c.hot); label(ctx, `${SURF[k].name}, ${fmt(edgeOf(k))}°`, mx(SURF[k].touch * 100) + (k === 'flat' ? -10 : 10), my(edgeOf(k)) + (k === 'flat' ? 14 : 4), { color: c.hot, size: 11, align: k === 'flat' ? 'right' : 'left' }); } else label(ctx, 'soap: water goes in between the bumps', mx(12), my(92), { color: c.hot, size: 12 });
    },
    update(dt, t) {
      const kind = p.leafKind, S = shapes[kind], a = (p.slope * Math.PI) / 180, letGo = free(kind); leaf.rotation.z = -a; leaf.position.y = L[1] + 0.06 * Math.sin(t * 0.9) * (s.calm ? 0 : 1);
      pour -= dt; next -= dt; if (pour > 0 && next <= 0) { next = 0.28; const b = B.find((o) => !o.on); if (b) { const z = rand.range(-1.9, 1.9); place(b, -Math.sqrt(R * R - z * z) * rand.range(0.55, 0.85), z, 2.6); } }
      B.forEach((b, i) => {
        if (!b.on) { blobs[kind].hide(i); shine.hide(i); return; }
        if (b.fall > 0) { b.fall -= dt * 5.5; if (b.fall <= 0) { b.fall = 0; b.squash = 0.5; } }
        b.squash = (b.squash || 0) * Math.exp(-dt * 4); const size = V * b.k;
        // A round drop rolls; a flat one creeps. Both need a slope that is steep enough to pull the edge loose.
        if (b.fall <= 0 && p.slope > letGo) { const pull = 9.81 * 12 * (Math.sin(a) - Math.sin((letGo * Math.PI) / 180) * 0.8), drag = kind === 'lotus' ? 2.2 : 16; b.v += (pull - drag * b.v) * dt * 0.55; } else b.v *= Math.exp(-dt * 3);
        b.x += b.v * dt; b.z += b.v * dt * 0.05 * Math.sin(i * 2); b.turn += (b.v * dt) / size; const out = Math.hypot(b.x, b.z) > R; if (out) { b.fall -= dt; b.y = (b.y || 0) - dt * 4; b.v += dt; if (b.y < -2.2) { b.on = false; b.y = 0; G.forEach((d) => { if (d.host === i) { d.on = false; d.host = -1; } }); } } else b.y = 0;
        const y = ground(b.x, b.z) + Math.max(0, b.fall) + (b.y || 0), sq = 1 - b.squash * 0.35 * Math.cos(t * 24); blobs[kind].turn(i, b.x, y, b.z, [size / sq ** 0.5, size * sq, size / sq ** 0.5], id); shine.at(i, b.x - size * S.r * 0.32, y + size * S.high * 0.78, b.z + size * S.r * 0.52, size * 3);
      }); blobs[kind].done(); shine.done();
      // Dust: water holds it better than the wax tips do, so a rolling ball takes it along. A sliding drop runs over it.
      let left = 0; G.forEach((d, j) => {
        if (!d.on) { dust.hide(j); return; }
        if (d.host < 0) { left += 1; for (let i = 0; i < N; i++) { const b = B[i]; if (b.on && b.fall <= 0 && kind === 'lotus' && b.v > 0.05 && Math.hypot(b.x - d.x, b.z - d.z) < V * b.k * S.foot + 0.16) { d.host = i; d.a = rand.range(-0.9, 0.9); d.b = b.turn + Math.PI; break; } } d.at = null; dust.at(j, d.x, ground(d.x, d.z) + 0.02, d.z, d.k); return; }
        const b = B[d.host], r = V * b.k * S.r * 1.01, w = b.turn - d.b, cy = ground(b.x, b.z) + (b.y || 0) + V * b.k * (S.high - S.r); (d.at ||= new THREE.Vector3()).set(b.x - Math.sin(w) * r * Math.cos(d.a), cy + Math.cos(w) * r * Math.cos(d.a), b.z + Math.sin(d.a) * r); dust.at(j, d.at.x, d.at.y, d.at.z, d.k);
      }); dust.done(); clean = 1 - left / DUST;
      // Close up: on the wax hairs the water only sags a little between the bumps; without the wax it runs down between them.
      sag += ((kind === 'lotus' ? 0 : 1) - sag) * Math.min(1, dt * 1.6); const under = (x, z) => { let near = 9; for (const [bx, bz] of at) near = Math.min(near, Math.hypot(x - bx, z - bz)); const lie = 0.6 - 0.12 * clamp(near / 0.4, 0, 1) ** 2 + 0.012 * Math.sin(t * 2 + x * 4); return kind === 'flat' ? 0.03 : lie * (1 - sag) + 0.04 * sag; }; belly.set(under); body.scale.y = 1.62 - (kind === 'flat' ? 0.03 : 0.52 * (1 - sag)); body.position.y = 1.62 - body.scale.y / 2;
      for (let i = 0; i < 40; i++) { const on = kind !== 'flat' && sag > 0.05 && sag < 0.97; const f = (i / 40 + t * 0.5) % 1; if (on) bubbles.at(i, ((i * 0.37) % 1 - 0.5) * W * 1.9, 0.1 + f * 1.4, ((i * 0.61) % 1 - 0.5) * D * 1.9); else bubbles.hide(i); } bubbles.done();
      const b0 = B.find((o) => o.on && o.fall <= 0 && o.x < 1.4) || { x: 0, z: 0 }, w0 = leaf.localToWorld(v.set(b0.x + 0.1, ground(b0.x, b0.z) + 0.02, b0.z + 0.1)).toArray(); tie[0].set([w0, [Z[0] - W, Z[1] + 1.62, D]]); tie[1].set([w0, [Z[0] - W, Z[1] - 0.34, D]]); tag.set('under the drop, 5000 times larger');
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', SURF[kind].name); s.read('b', `Edge at ${fmt(edgeOf(kind))}°, touches ${fmt(SURF[kind].touch * 100)} % of the area below it`); s.read('c', kind === 'lotus' ? 'Wax and air under the drop' : kind === 'flat' ? 'Wax, but no bumps and no air' : 'Soap lets the water in between the bumps'); s.read('d', `A 4 mm drop lets go at ${letGo < 3 ? fmt(letGo, 1) : fmt(letGo)}°. Leaf ${fmt(clean * 100)} % free of dust`);
    },
  };
}

// ---------- 4. where tiny plastic goes ---------- (a landscape cut open; not to scale)

function land(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17), Z = 1.9, COAST = 0.7;
  const top = (x) => { const k = clamp((x + 5) / 5.7, 0, 1); return x < COAST ? 0.62 * (1 - k) ** 0.8 + 0.12 * (1 - k * k) : 0.02 - 2.95 * (() => { const u = clamp((x - COAST) / 2.5, 0, 1); return u * (1.7 - 0.7 * u); })() - 0.1 * Math.sin((x - COAST) * 3) * clamp(x - COAST, 0, 1); }, xs = Array.from({ length: 60 }, (_, i) => -5 + i * (10.2 / 59));
  const line = [...xs.filter((x) => x < COAST).map((x) => [x, top(x)]), [COAST, 0.02], ...xs.filter((x) => x > COAST).map((x) => [x, top(x)])];
  root.add(s.extrude([[-5, -3.5], [5.2, -3.5], ...[...line].reverse()], Z * 2, 'soil', { texSize: 1.6 })); // soil and sea floor
  root.add(s.extrude([...line.filter(([x]) => x <= COAST).map(([x, y]) => [x, y + 0.07]), ...line.filter(([x]) => x <= COAST).map(([x, y]) => [x, y - 0.03]).reverse()], Z * 2 + 0.02, 'grass', { texSize: 0.9 }), s.extrude([...line.filter(([x]) => x > COAST).map(([x, y]) => [x, y + 0.06]), ...line.filter(([x]) => x > COAST).map(([x, y]) => [x, y - 0.03]).reverse()], Z * 2 + 0.02, 'sand', { tex: 'sand', texSize: 0.8 }));
  const wet = water(s, { w: 4.5, d: Z * 2, h: 3.1 }); wet.position.set(COAST + 0.03 + 2.25, 0, 0); root.add(wet);
  // Mountain with snow, trees, a house with its washing machine in front, a road with a car.
  const ridge = [[[-4.2, 2.45, -0.95], [-4.9, 0.3, -0.6]], [[-4.2, 2.45, -0.95], [-4.1, 0.3, 0.05]], [[-4.2, 2.45, -0.95], [-3.3, 0.3, -0.35]], [[-4.2, 2.45, -0.95], [-4.6, 0.3, -1.7]], [[-3.55, 1.6, -1.2], [-3.0, 0.2, -1.5]], [[-4.2, 2.45, -0.95], [-3.55, 1.6, -1.2]], [[-3.55, 1.6, -1.2], [-3.2, 0.2, -0.75]]];
  root.add(s.sculpt([...ridge.map((limb) => ({ limb, r: [0.07, 0.42] })), { ball: [-4.1, 0.75, -0.85], r: [0.8, 1.15, 0.72] }, { ball: [-3.6, 0.5, -1.1], r: [0.65, 0.85, 0.6] }], 'rock', { cell: 0.06, melt: 0.16, texSize: 0.9 }));
  root.add(s.sculpt([...ridge.slice(0, 4).map(([a, b], i) => ({ limb: [[a[0], a[1] + 0.03, a[2]], a.map((v, k) => v + (b[k] - v) * [0.36, 0.42, 0.33, 0.36][i])], r: [0.09, 0.2] })), { limb: [[-3.55, 1.63, -1.2], [-3.4, 1.3, -1.05]], r: [0.09, 0.15] }], 'white', { cell: 0.045, melt: 0.14, tex: 'snow', texSize: 0.8 }));
  const home = house(s, { w: 0.95, h: 0.62, d: 0.72 }), wash = washingMachine(s, { h: 0.62 }), auto = car(s, { l: 0.92, name: 'red' }); home.position.set(-2.75, top(-2.75) + 0.06, -0.75); wash.position.set(-2.15, top(-2.1) + 0.06, -0.2); wash.rotation.y = 0.2; root.add(home, wash);
  for (const [x, z, h, k] of [[-3.35, 0.05, 0.9, 'pine'], [-1.5, -1.45, 0.85, 'round'], [-0.6, -1.3, 0.7, 'round'], [-3.55, 0.6, 0.7, 'pine'], [0.1, -1.55, 0.6, 'round']]) { const w = tree(s, { h, kind: k, seed: x * 7 }); w.position.set(x, top(x) + 0.05, z); root.add(w); }
  const strip = (z, w, name, lift, opt) => s.extrude([...line.filter(([x]) => x <= COAST).map(([x, y]) => [x, y + 0.075 + lift]), ...line.filter(([x]) => x <= COAST).map(([x, y]) => [x, y]).reverse()], w, name, { at: [0, 0, z], ...opt }); root.add(strip(1.35, 0.52, '#5c5e62', 0.012, { rough: 0.95 })); for (let i = 0; i < 11; i++) { const x = -4.7 + i * 0.5; root.add(s.box(0.2, 0.01, 0.025, 'white', { at: [x, top(x) + 0.092, 1.35], rot: [0, 0, -0.1], r: 0, cast: false })); } root.add(auto);
  const RZ = (x) => 0.5 + 0.2 * Math.sin(x * 1.7), path = Array.from({ length: 24 }, (_, i) => { const x = -3.9 + i * ((COAST + 4.0) / 23); return new THREE.Vector3(x, top(x) + 0.075, RZ(x)); }), river = s.loft(path.map((q, i) => ({ at: [q.x, q.y - 0.01, q.z], r: [0.05 + (i / 23) * 0.19, 0.022] })), 'water', { rough: 0.12, steps: 3, seg: 14, cast: false }); root.add(river, s.tube([[-2.15, top(-2.1) + 0.1, 0.1], [-2.1, top(-2.1) + 0.11, 0.3], [-1.95, top(-2) + 0.09, 0.45]], 0.035, 'grey'));
  const sky = [cloud(s, { size: 1.3 }), cloud(s, { size: 1, seed: 4 })]; sky.forEach((q) => root.add(q)); const swim = [fish(s, { size: 0.42, name: 'orange' }), fish(s, { size: 0.34, name: 'teal' })]; swim.forEach((q) => root.add(q));
  const gust = [0, 1].map(() => { const a = s.arrow('faint', { r: 0.03 }); root.add(a); return a; });
  // Bits, drawn thousands of times too large: threads, flakes and crumbs.
  const N = 270, forms = [new THREE.CapsuleGeometry(0.014, 0.12, 2, 6), new THREE.TetrahedronGeometry(0.06).scale(1, 0.55, 1), new THREE.IcosahedronGeometry(0.045)], kinds = forms.map((g) => { const m = s.many(g, N, 'white', { rough: 0.5, cast: false }); root.add(m.mesh); return m; }), slimeOn = new THREE.Color('#6d8f3f'), col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let P = [], clock = 1, month = 0, share = {}, form = 0; const speed = (o) => sink(STUFF[p.stuff].rho + (p.slime ? o.slime * 260 * Math.min(1, 0.35 / p.bit) : 0), p.bit), pace = (w) => Math.sign(w) * clamp(0.62 + 0.27 * Math.log10(Math.abs(w) * 1000 + 1e-6), 0.05, 1.15);
  const begin = (o) => { const x = p.stuff === 'tyre' ? auto.position.x + rand.range(-0.6, 0.6) : -2.02; Object.assign(o, { where: 'out', u: 0, t: rand() * 1.2, slime: 0, x, y: top(x) + 0.16, z: p.stuff === 'tyre' ? 1.35 + rand.range(-0.25, 0.25) : 0.3, r: [rand() * 6, rand() * 6, rand() * 6], g: rand(), side: rand.range(-1, 1), far: rand.range(1.7, 4.7) }); };
  s.anchor('laundry', () => root.visible && [-2.15, top(-2.1) + 0.45, 0.1]); s.anchor('road', () => root.visible && [auto.position.x, auto.position.y + 0.12, 1.5]); s.anchor('river', () => root.visible && [-0.8, top(-0.8) + 0.12, RZ(-0.8)]); s.anchor('surface', () => root.visible && [2.6, 0.03, Z * 0.8]); s.anchor('floor', () => root.visible && [3.6, top(3.6) + 0.1, Z]); s.anchor('snow', () => root.visible && [-4.15, 2.45, -0.6]); s.anchor('fishes', () => root.visible && swim[0].position); s.anchor('wind', () => root.visible && [-0.2, 2.75, -0.2]);
  return {
    root,
    start() { form = { pet: 0, pe: 1, tyre: 2 }[p.stuff]; month = 0; P = Array.from({ length: N }, (_, i) => { const o = { id: i, wait: (i / N) * 13 }; begin(o); return o; }); kinds.forEach((m, k) => { m.mesh.visible = k === form; for (let i = 0; i < N; i++) m.hide(i); }); },
    chart(ctx, w, h, c) {
      const rows = [['on land and in rivers', 'land', c.earth || c.muted], ['at the surface', 'top', c.warn], ['in the water', 'mid', c.cold], ['on the sea floor', 'floor', c.hot], ['blown away by wind', 'air', c.muted]], H = (h - 18) / rows.length; rows.forEach(([name, key, col], i) => { const v = share[key] || 0, y = 8 + i * H; label(ctx, name, 150, y + H * 0.62, { color: c.muted, size: 12, align: 'right' }); ctx.fillStyle = c.rule; ctx.fillRect(160, y + 2, w - 230, H - 8); ctx.fillStyle = col; ctx.fillRect(160, y + 2, (w - 230) * v, H - 8); label(ctx, `${fmt(v * 100)} %`, w - 60, y + H * 0.62, { color: c.ink, size: 12 }); });
    },
    update(dt, t) {
      month += dt * 0.7; const x = -4.6 + ((t * 0.55) % 5); auto.position.set(x, top(x) + 0.09, 1.35); auto.rotation.z = Math.atan2(top(x + 0.1) - top(x - 0.1), 0.2); auto.wheels?.forEach?.((q2) => { q2.rotation.z = -t * 6; }); wash.spin?.(t * 6); wet.set((a, b) => 0.025 * Math.sin(a * 3 + t * 1.8) + 0.018 * Math.sin(b * 4 - t * 1.3));
      sky[0].position.set(-3 + Math.sin(t * 0.1) * 0.4, 3.35, -0.6); sky[1].position.set(1.6 + Math.sin(t * 0.13) * 0.4, 3.15, -0.9); swim.forEach((f, i) => { const a = t * (0.35 + i * 0.12) + i * 2; f.position.set(3 + Math.cos(a) * 1.35, -0.75 - i * 0.65 + Math.sin(a * 2) * 0.12, 0.55 - i * 0.7 + Math.sin(a) * 0.35); f.rotation.y = -a - Math.PI / 2 + Math.PI; f.swim?.(t * 2); });
      gust[0].set([1.6, 2.5, -0.2], [0.1, 2.85, -0.3]); gust[1].set([-0.9, 2.9, -0.35], [-2.5, 2.8, -0.55]); const count = { land: 0, top: 0, mid: 0, floor: 0, air: 0 }, m = kinds[form], tone = col.set(STUFF[p.stuff].col).clone(), small = clamp(1 - Math.log10(p.bit / 0.01) / 2.3, 0, 1); let seen = 0;
      for (const o of P) {
        if ((o.wait -= dt) > 0) { m.hide(o.id); continue; } seen += 1;
        if (o.where === 'out') { // washed off the road or out of the drain; most tyre dust stays in the soil
          o.t -= dt; const goal = p.stuff === 'tyre' ? [o.x, RZ(o.x)] : [o.x + 0.1, RZ(o.x)]; if (o.t < 0) { if (p.stuff === 'tyre' && o.g < 0.62) { o.where = 'soil'; } else { o.z += (goal[1] - o.z) * Math.min(1, dt * 2.5); if (Math.abs(o.z - goal[1]) < 0.1) { o.where = 'river'; o.u = clamp((o.x + 3.9) / (COAST + 3.9), 0, 1); } } } o.y = top(o.x) + 0.1;
        } else if (o.where === 'floor') { if (o.x < o.far) { o.x += dt * 0.16; o.y = top(o.x) + 0.1; } } // muddy currents run down the slope and take them along
        else if (o.where === 'soil') { o.z += ((1.35 + (o.side > 0 ? 0.45 : -0.42) + o.side * 0.1) - o.z) * Math.min(1, dt); o.y = top(o.x) + 0.09; }
        else if (o.where === 'river') { o.u += dt * 0.16; o.x = -3.9 + o.u * (COAST + 3.95); o.y = top(o.x) + 0.12; o.z = RZ(o.x) + o.side * 0.1 * (0.4 + o.u); if (o.u >= 1) { o.where = 'sea'; o.y = -0.05; } } else if (o.where === 'sea') {
          o.slime = Math.min(1, o.slime + (o.y > -0.7 ? dt * 0.09 : -dt * 0.05)); o.slime = Math.max(0, o.slime); const w = pace(speed(o)); o.y -= w * dt * 0.55; o.x += dt * clamp((o.far - o.x) * 0.45, -0.1, 0.55) + dt * 0.08 * Math.sin(t * 0.4 + o.id) + rand.gauss() * 0.006; // the river pushes out to sea, currents carry on
      o.x = Math.min(5, o.x); o.z = clamp(o.z + rand.gauss() * 0.016 + (o.side * 1.6 - o.z) * dt * 0.7, -Z + 0.1, Z - 0.05);
          if (o.y > -0.03) o.y = -0.03 + 0.02 * Math.sin(t * 2 + o.id); const bed = top(o.x) + 0.09; if (o.y < bed) { o.y = bed; o.where = 'floor'; } if (o.y > -0.08 && rand() < dt * 0.3 * small ** 3) { o.where = 'air'; o.u = 0; o.from = [o.x, o.z]; }
        } else if (o.where === 'air') { o.u = Math.min(1, o.u + dt * 0.15); const k = o.u, X = -4.15 + o.side * 0.45; o.x = o.from[0] * (1 - k) + X * k; o.z = o.from[1] * (1 - k) + (-0.75 + (o.g - 0.5) * 0.5) * k; o.y = Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * 2.95 * (k < 0.99 ? 1 : 0.985) + 0.02 * Math.sin(t * 3 + o.id); if (k >= 1) o.y = 2.28 - Math.abs(o.side) * 0.9; }
        count[{ out: 'land', soil: 'land', river: 'land', floor: 'floor', air: 'air' }[o.where] || (o.y > -0.1 ? 'top' : 'mid')] += 1;
        const still = o.where === 'floor' || o.where === 'soil'; if (!still) { o.r[0] += dt * 0.8; o.r[1] += dt * 0.5; } q.setFromEuler(e.set(...o.r)); m.turn(o.id, o.x, o.y, o.z, 0.75 + 0.5 * p.bit ** 0.3, q); m.tint(o.id, p.slime && o.slime > 0.05 ? col.copy(tone).lerp(slimeOn, o.slime * 0.75) : tone);
      }
      m.done(); for (const k of Object.keys(count)) share[k] = seen ? count[k] / seen : 0;
      if ((clock += dt) < 0.2) return; clock = 0; const S = STUFF[p.stuff], w = sink(S.rho, p.bit), days = 4000 / Math.abs(w) / 86400; s.read('a', `${S.name}, ${fmt(p.bit, 2)} mm`); s.read('b', `${S.rho} kg/m³ (sea water 1026)`); s.read('c', w > 0 ? `Sinks. Down through 4 km of sea in about ${days < 1.5 ? `${fmt(days * 24)} hours` : days < 700 ? `${fmt(days)} days` : `${fmt(days / 365)} years`}` : p.slime ? 'Floats at first. Algae make it heavier until it sinks' : 'Floats, and drifts with the currents'); s.read('d', ['land', 'floor', 'air', 'top', 'mid'].filter((k) => share[k] > 0.005 || k === 'land' || k === 'floor').slice(0, 4).map((k) => `${{ land: 'land', floor: 'sea floor', air: 'blown away', top: 'on the surface', mid: 'in the water' }[k]} ${fmt((share[k] || 0) * 100)} %`).join(', ').replace(/^l/, 'L'));
    },
  };
}
