// Friction: a block on a plank with a look between the surfaces, a skate on ice down to the molecules, a tyre on a
// wet glass road seen from below, and a gecko on a ceiling, zoomed in from the animal to the atoms.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';

const G = 9.81, PAIRS = { rubber: { name: 'rubber on concrete', s: 1, k: 0.7, top: 'ink', low: 'concrete', soft: 0.15, rough: 1 }, wood: { name: 'wood on wood', s: 0.5, k: 0.3, top: 'wood', low: 'sand', soft: 0.035, rough: 1 }, ice: { name: 'steel on ice', s: 0.04, k: 0.02, top: 'steel', low: 'ice', soft: 0.02, rough: 0.35 } }; // friction numbers: OpenStax University Physics, table 6.1
const iceMu = (t) => 0.02 * Math.exp(1383 * (1 / (t + 273.15) - 1 / 266.15)) * (t > -7 ? 1 + 1.5 * ((t + 7) / 7) ** 2 : 1), loose = (t) => 0.15 + 2 * Math.exp(t / 14); // the trend measured by Weber et al. 2018; loose layers of molecules
const VP = 6.35 * Math.sqrt(220); // km/h at which water carries a smooth tyre with 220 kPa inside (NASA 1963)
const lift = (v, depth, tread) => clamp((v / VP) ** 2 * clamp((depth - 0.3 * tread) / 1.6, 0, 1), 0, 1); // part of the footprint that floats
const hold = (a) => clamp(1 - (a - 30) / 12, 0, 1); // part of the hairs that still stick at this angle

export default {
  id: 'friction',
  label: 'A block on a tilted plank, a skate on ice, a tyre on a wet road seen from below, and the foot of a gecko',
  shadow: 6,
  camera: { under: true },
  views: {
    home: { from: [0.5, 2.7, 9.2], at: [0.1, 1.45, 0] },
    bumps: { from: [2.6, 2.1, 5], at: [2.45, 1.75, 0] },
    ice: { from: [0.9, 2.2, 8.4], at: [0.35, 1.25, 0] },
    layer: { from: [1.7, 1.75, 5.9], at: [1.75, 1.3, 0] },
    tyre: { from: [3.4, 2.1, 6.4], at: [0, 1.15, 0] },
    below: { from: [0.1, -3.3, 1.1], at: [0, 0, 0.05] },
    gecko: { from: [1.0, 1.0, 5.7], at: [-0.25, 2.85, 0] },
    toe: { from: [1.6, 1.2, 5.4], at: [0, 2.6, 0] },
    hair: { from: [0.6, 1.1, 6], at: [0.15, 1.85, 0] },
    atoms: { from: [0.8, 1.8, 5.4], at: [0, 1.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'block', options: [{ value: 'block', label: 'Block on a plank', view: 'home' }, { value: 'ice', label: 'Ice', view: 'ice' }, { value: 'tyre', label: 'Tyre', view: 'tyre' }, { value: 'gecko', label: 'Gecko', view: 'gecko' }] },
    tilt: { label: 'Tilt', min: 0, max: 50, step: 0.5, value: 12, unit: '°', digits: 1, when: (p) => p.mode === 'block' },
    pair: { label: 'Surfaces', value: 'wood', options: [{ value: 'rubber', label: 'Rubber on concrete' }, { value: 'wood', label: 'Wood on wood' }, { value: 'ice', label: 'Steel on ice' }], when: (p) => p.mode === 'block' },
    load: { label: 'Weights on the block', min: 1, max: 4, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'block' },
    temp: { label: 'Temperature of the ice', min: -100, max: 0, step: 1, value: -7, unit: '°C', digits: 0, when: (p) => p.mode === 'ice' },
    speed: { label: 'Speed', min: 0, max: 130, step: 5, value: 80, unit: 'km/h', digits: 0, when: (p) => p.mode === 'tyre' },
    depth: { label: 'Water on the road', min: 0, max: 8, step: 0.5, value: 3, unit: 'mm', digits: 1, when: (p) => p.mode === 'tyre' },
    tread: { label: 'Depth of the grooves', min: 0, max: 8, step: 0.5, value: 8, unit: 'mm', digits: 1, when: (p) => p.mode === 'tyre' },
    zoom: { label: 'Zoom', value: 'gecko', options: [{ value: 'gecko', label: 'Animal', view: 'gecko' }, { value: 'toe', label: 'Toe', view: 'toe' }, { value: 'hair', label: 'One hair', view: 'hair' }, { value: 'atoms', label: 'Atoms', view: 'atoms' }], when: (p) => p.mode === 'gecko' },
    angle: { label: 'Angle of the hairs', min: 10, max: 60, step: 1, value: 20, unit: '°', digits: 0, when: (p) => p.mode === 'gecko' && p.zoom !== 'atoms' },
  },
  actions: { tip: { label: 'Tilt until it slips', primary: true }, back: 'Put the block back' },
  readouts: { a: 'Forces', b: 'Contact', c: 'What happens' },
  notes: {
    bumps: { title: 'Between block and plank', text: 'Even smooth faces touch only at their highest bumps. Orange: the few places that really touch.' },
    layer: { title: 'Loose molecules', text: 'At the surface of ice, molecules have fewer neighbours to hold on to. Some of them roll about.' },
    print: { title: 'The footprint', text: 'Black is rubber that touches the road. Only this patch can steer and brake the car.' },
    toes: { title: 'No glue, no suction', text: 'The foot is dry. Millions of tiny hairs lie flat against the ceiling.' },
  },
  anchors: ['block', 'plank', 'skate', 'fixed', 'blade', 'wedge', 'groove', 'spray', 'gecko', 'pads', 'tips', 'stalk', 'cloud'],
  chart: { height: 130, label: 'How the grip changes with tilt, temperature, speed or angle' },

  build(s) {
    const { p } = s, scenes = { block: block(s), ice: ice(s), tyre: tyre(s), gecko: gecko(s) }, floor = s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; if (floor) floor.visible = v === 'block' || v === 'ice'; }, pair: () => scenes.block.again(), load: () => scenes.block.again(), tread: () => scenes.tyre.cut(), zoom: (v) => scenes.gecko.show(v) },
      act: { tip() { s.set('mode', 'block'); scenes.block.tip(); }, back() { s.set('mode', 'block'); s.set('tilt', 0); scenes.block.again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); }, chart: (ctx, w, h, c) => scenes[p.mode].chart(ctx, w, h, c),
    };
  },
};

// One curve (or two) with a dot at the present setting.
function curve(ctx, w, h, c, { series, x, y, xmin = 0, xmax, ymax, left, unit, bottom, names = [] }) {
  const { mx, my } = plot(ctx, { x: 52, y: 10, w: w - 68, h: h - 32, c, grid: 2, xmin, xmax, ymax, series }); label(ctx, left, 46, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, unit, 46, 31, { color: c.muted, size: 11, align: 'right' }); label(ctx, bottom, w - 14, h - 6, { color: c.muted, size: 11, align: 'right' });
  names.forEach(([text, a, b, col, align = 'left']) => label(ctx, text, mx(a), my(b), { color: col, size: 12, align })); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(x), my(y), 5, 0, TAU); ctx.fill();
}
const steps = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });

// ---------- a block on a plank, and what is between them ----------

function block(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), ramp = s.group(), L = 4.1; ramp.position.set(0.35, 0.18, 0); root.add(ramp, s.cyl(0.1, 1.3, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0.35, 0.1, 0] }));
  const paints = Object.fromEntries(Object.entries(PAIRS).map(([k, q]) => { const g = s.group(s.box(L, 0.12, 1.1, q.low, { at: [-L / 2, 0, 0], r: 0.02 })); ramp.add(g); const b = s.group(s.box(0.95, 0.4, 0.8, k === 'rubber' ? 'red' : q.top, { at: [0, 0.32, 0], r: 0.04 }), s.box(0.97, 0.12, 0.82, q.top, { at: [0, 0.06, 0], r: 0.02 })); ramp.add(b); return [k, [g, b]]; })), stop = s.box(0.12, 0.3, 1.1, 'iron', { at: [-0.1, 0.18, 0], r: 0.02 }); ramp.add(stop);
  const weights = Array.from({ length: 4 }, (_, i) => s.group(s.cyl(0.2, 0.17, 'gold', { at: [0, i * 0.18, 0] }))), jack = s.rope(2, 'iron', { r: 0.05 }); root.add(jack.bodies.mesh, jack.joints.mesh); ramp.add(...weights);
  const down = s.arrow('orange', { r: 0.045 }), grip = s.arrow('good', { r: 0.045 }), at = new THREE.Vector3(); root.add(down, grip); s.label('weight pulls downhill', () => root.visible && down.visible && [at.x + 0.75, at.y - 0.05, 0.6], { side: 'right', tone: 'warn' }); s.label('friction holds', () => root.visible && grip.visible && [at.x - 0.75, at.y + 0.2, 0.6], { side: 'left', tone: 'good' });
  // The magnifier: two rough landscapes that rest on each other's bumps.
  const lens = s.group(), NX = 72, NZ = 9, W = 2.3, D = 0.7, low = s.surface(NX, NZ, W, D, 'white', { paint: true, cast: false }), top = s.surface(NX, NZ, W, D, 'white', { paint: true, cast: false }), dots = s.many('ball', 30, 'orange', { r: 0.05 }); lens.position.set(2.45, 1.75, 0); root.add(lens); lens.add(low, top, dots.mesh, s.box(W + 0.12, 0.08, 0.86, 'iron', { at: [0, -0.62, 0], r: 0.02 }), s.box(W + 0.12, 0.08, 0.86, 'iron', { at: [0, 0.72, 0], r: 0.02 }), s.cyl(0.05, 1.05, 'iron', { at: [0, -1.18, 0] })); s.label('block', () => root.visible && [2.45 + W / 2, 2.15, 0.35], { side: 'right', plain: true }); s.label('plank', () => root.visible && [2.45 + W / 2, 1.4, 0.35], { side: 'right', plain: true });
  const link = [0, 1].map(() => { const r = s.rope(2, 'muted', { r: 0.008 }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const n1 = (x, z) => 0.1 * Math.sin(5.1 * x + 3 * z + 1.3) + 0.07 * Math.sin(12.7 * x - 5 * z) + 0.045 * Math.sin(23.3 * x + 9 * z + 2), n2 = (x, z) => 0.09 * Math.sin(6.3 * x - 4 * z + 0.4) + 0.07 * Math.sin(14.9 * x + 6 * z + 1.1) + 0.05 * Math.sin(27.1 * x - 8 * z), hot = s.tone('orange');
  let d = 2.6, v = 0, going = false, auto = false, clock = 1, shift = 0, touching = 0, contact = [2.45, 1.75], slipAt = null; const pair = () => PAIRS[p.pair], again = () => { d = 2.6; v = 0; going = false; auto = false; slipAt = null; draw(); };
  function draw() {
    const q = pair(), k = q.rough, share = Math.min(0.75, q.soft * p.load), gaps = []; for (let i = 0; i <= 90; i++) for (let j = 0; j < 5; j++) { const x = -W / 2 + (W * i) / 90, z = -0.3 + j * 0.14; gaps.push(k * n1(x, z) - k * n2(x + shift, z)); } gaps.sort((a, b) => b - a); const gap = gaps[Math.floor(gaps.length * share)], front = D / 2 - 0.02, cl = s.tone(q.low), ct = s.tone(q.top);
    const lo = (x, z) => k * n1(x, z), up = (x, z) => k * n2(x + shift, z) + gap; let best = 9; low.set((x, z) => (z > front ? -0.58 : lo(x, z)), (x, z) => (up(x, z) <= lo(x, z) + 0.004 && z < front - 0.1 ? hot : cl)); top.set((x, z) => (z > front ? 0.68 : Math.max(up(x, z), lo(x, z) + 0.004)), (x, z) => (up(x, z) <= lo(x, z) + 0.004 && z < front - 0.1 ? hot : ct)); let n = 0, skip = 0; touching = share;
    for (let i = 4; i <= 86; i++) { const x = -W / 2 + (W * i) / 90; if (up(x, 0.27) <= lo(x, 0.27) && Math.abs(x) < best) { best = Math.abs(x); contact = [2.45 + x, 1.75 + lo(x, 0.27)]; } if (--skip <= 0 && n < 30 && up(x, 0.27) <= lo(x, 0.27) + 0.004) { dots.at(n++, x, lo(x, 0.27), 0.29); skip = 3; } }
    dots.show(n).done();
  }
  s.anchor('bumps', () => root.visible && [contact[0], contact[1], 0.34]); s.anchor('block', () => root.visible && [at.x, at.y, 0.42]); s.anchor('plank', () => root.visible && [0.35 - 3.6 * Math.cos(ramp.rotation.z), 0.18 + 3.6 * Math.sin(-ramp.rotation.z), 0.55]);
  let key = ''; again();
  return {
    root, again, tip() { again(); s.set('tilt', 0); auto = true; },
    chart(ctx, w, h, c) { const q = pair(), m = p.load, r = Math.PI / 180, F = (x) => m * G * Math.sin(x * r); curve(ctx, w, h, c, { series: [{ data: steps(0, 50, 50, F), color: c.warn, width: 2.6 }, { data: steps(0, 50, 50, (x) => q.s * m * G * Math.cos(x * r)), color: c.good, width: 2.6 }], x: p.tilt, y: F(p.tilt), xmax: 50, ymax: 10.5 * m, left: fmt(10.5 * m), unit: 'N', bottom: 'tilt, 0 to 50° →', names: [['pull downhill', 33, F(33) - 2.6 * m, c.warn], ['most that friction can hold', 2, Math.max(q.s * 0.96 * G - 2.4, 0.9) * m, c.good]] }); },
    update(dt) {
      const q = pair(), m = p.load; if (auto) { if (going || p.tilt >= 50) auto = false; else s.set('tilt', Math.min(50, p.tilt + dt * 7)); }
      const th = (p.tilt * Math.PI) / 180, pull = Math.sin(th), max = q.s * Math.cos(th); if (!going && pull > max && d > 0.72) { going = true; slipAt = p.tilt; } if (going) { const a = G * (pull - q.k * Math.cos(th)); v = Math.max(0, v + a * dt * 0.5); d -= v * dt; shift += v * dt * 0.6; if (d <= 0.68) { d = 0.68; v = 0; going = false; } else if (v === 0) going = false; }
      ramp.rotation.z = -th; for (const [k, [a, b]] of Object.entries(paints)) { a.visible = b.visible = k === p.pair; b.position.set(-d, 0.06, 0); } weights.forEach((o, i) => { o.visible = i < p.load; o.position.set(-d, 0.68, 0); }); jack.set([[0.35 - 3.5 * Math.cos(th), 0.02, 0], [0.35 - 3.5 * Math.cos(th), 0.12 + 3.5 * Math.sin(th), 0]]);
      at.set(-d, 0.3, 0).applyMatrix4(ramp.updateMatrix() || ramp.matrix).setZ(0); const dir = [Math.cos(th), -Math.sin(th)], F = m * G * pull, R = d <= 0.68 && !going ? 0 : going ? m * G * q.k * Math.cos(th) : F, len = (f) => clamp(f * (p.load > 2 ? 0.045 : 0.1), 0, 1.5), put = (a, f, k) => { a.visible = len(f) > 0.1; if (a.visible) a.set([at.x + dir[0] * k * 0.55, at.y + dir[1] * k * 0.55, 0.5], [at.x + dir[0] * k * (0.55 + len(f)), at.y + dir[1] * k * (0.55 + len(f)), 0.5]); }; put(down, F, 1); put(grip, R, -1);
      const base = [at.x + 0.3 * Math.cos(th) - 0.24 * Math.sin(th), at.y - 0.24 * Math.cos(th) - 0.3 * Math.sin(th), 0.42]; link[0].set([base, [2.45 - W / 2 - 0.06, 2.43, 0.4]]); link[1].set([base, [2.45 - W / 2 - 0.06, 1.13, 0.4]]);
      const now = `${p.pair}${p.load}${Math.round(shift * 60)}`; if (now !== key) { key = now; draw(); } if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `Pull downhill ${fmt(F, 1)} N, friction ${fmt(R, 1)} N`); s.read('b', p.load > 1 ? `${p.load} times as many contacts as with one weight` : 'Only at the tops of the bumps'); s.read('c', going ? `It slides: friction can hold only ${fmt(m * G * q.k * Math.cos(th), 1)} N now` : d <= 0.68 ? `It slipped at about ${fmt(slipAt ?? p.tilt)}°` : `It holds, up to ${fmt((Math.atan(q.s) * 180) / Math.PI)}°`);
    },
  };
}

// ---------- a skate on ice, down to the molecules ----------

function ice(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), NX = 13, NY = 5, NZ = 4, A = 0.29, X0 = 1.75, TOP = 1.35, N = NX * NY * NZ, rand = s.rng(5);
  root.add(s.box(3.1, 0.55, 1.9, 'ice', { at: [-2.55, 0.28, 0], r: 0.04 })); const skate = s.group(s.extrude([[-0.85, 0.0], [0.7, 0], [0.92, 0.1], [0.95, 0.2], [-0.85, 0.2]], 0.05, 'steel', { at: [0, 0, -0.025] }), s.box(0.1, 0.24, 0.16, 'steel', { at: [-0.5, 0.3, 0] }), s.box(0.1, 0.24, 0.16, 'steel', { at: [0.42, 0.3, 0] }), s.box(1.5, 0.08, 0.4, 'ink', { at: [-0.05, 0.44, 0], r: 0.03 }), s.extrude([[-0.75, 0.48], [0.62, 0.48], [0.68, 0.66], [0.42, 0.82], [0.02, 0.96], [-0.06, 1.62], [-0.78, 1.62], [-0.72, 1.0]], 0.36, 'white', { at: [0, 0, -0.18], bevel: 0.05 }), s.tube([[-0.42, 1.55, 0], [-0.4, 2.2, 0], [-0.32, 3.4, 0]], 0.26, 'ink')); for (let i = 0; i < 5; i++) skate.add(s.cyl(0.018, 0.34, 'red', { rot: [Math.PI / 2, 0, 0], at: [0.3 - i * 0.075, 0.9 + i * 0.13, 0], cast: false })); skate.position.set(-2.6, 0.55, 0); root.add(skate);
  const O = s.many('ball', N, 'white', { r: 0.105 }), H = s.many('ball', N * 2, 'white', { r: 0.058 }), M = s.many('ball', NX * 2 * NZ, 'steel', { r: 0.135, metal: 0.4 }); root.add(O.mesh, H.mesh, M.mesh); const mol = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) mol.push({ x: (i - (NX - 1) / 2 + (j % 2) / 2) * A, y: -j * A * 0.86, z: (k - (NZ - 1) / 2 + (j % 2) / 2) * A, j, r: rand(), a: rand() * TAU, w: rand.range(0.7, 1.3), dx: 0, ph: rand() * TAU }); const W = NX * A;
  const links = [0, 1].map(() => { const r = s.rope(2, 'muted', { r: 0.008 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), drag = s.arrow('hot', { r: 0.05 }), go = s.arrow('accent', { r: 0.05 }); root.add(drag, go); s.label('friction', () => root.visible && [X0 - 1.95 - clamp(iceMu(p.temp) * 5, 0.12, 1.8) / 2, TOP + 0.62, 0.2], { side: 'top', tone: 'hot' }); s.label('steel blade', () => root.visible && [X0 + 1.2, TOP + 0.68, 0.4], { side: 'top', plain: true }); s.label('ice', () => root.visible && [X0 + 1.9, TOP - 0.8, 0.5], { side: 'right', plain: true });
  let x = 0, clock = 1; const cold = s.tone('water'), free = s.tone('orange'), mix = new THREE.Color();
  s.anchor('layer', () => root.visible && [X0 + 0.3, TOP - 0.02, 0.55]); s.anchor('fixed', () => root.visible && [X0 - 0.5, TOP - 0.95, 0.55]); s.anchor('blade', () => root.visible && [X0 - 0.6, TOP + 0.36, 0.5]); s.anchor('skate', () => root.visible && [skate.position.x + 0.1, 0.62, 0.05]);
  return {
    root,
    chart(ctx, w, h, c) { curve(ctx, w, h, c, { series: [{ data: steps(-100, 0, 100, iceMu), color: c.hot, width: 2.8 }], x: p.temp, y: iceMu(p.temp), xmin: -100, xmax: 0, ymax: 0.35, left: '0.35', unit: 'friction', bottom: 'temperature, −100 to 0 °C →', names: [['usual for skating', -20, 0.09, c.accent, 'right']] }); },
    update(dt) {
      const L = loose(p.temp), mu = iceMu(p.temp), speed = 0.55, sink = p.temp > -7 ? ((p.temp + 7) / 7) * 0.1 : 0; x += dt * speed; const hop = Math.min(1, mu * 4); skate.position.x = -2.6 + 0.5 * Math.sin(x * 0.9); skate.position.y = 0.55 - sink * 0.5;
      mol.forEach((m, i) => { const f = clamp((L - m.j) * 1.4 - m.r * 0.9 + 0.1, 0, 1), depth = Math.max(0, 1 - m.j / Math.max(0.6, L)); if (f > 0) { m.dx += dt * speed * depth * f * 0.8; m.a += dt * 2.6 * f * m.w * (0.4 + depth); } else { let a = m.dx % A; m.dx -= a * Math.min(1, dt * 3); }
        const q = ((m.x + m.dx + W / 2) % W + W) % W - W / 2, t = x * 5 * m.w, jig = 0.008 + 0.05 * f, px = X0 + q + jig * Math.sin(t * 1.3 + m.ph), py = TOP + m.y - sink * (m.j < 2 ? 1 : 0.4) + jig * Math.sin(t * 1.7 + m.a * 0.2) * (m.j ? 1 : 0.6), pz = m.z + jig * Math.cos(t + m.ph); O.at(i, px, py, pz); O.tint(i, mix.lerpColors(cold, free, f)); for (const k of [0, 1]) { const b = m.a + (k ? 0.91 : -0.91); H.at(i * 2 + k, px + 0.115 * Math.cos(b), py + 0.115 * Math.sin(b), pz + 0.03 * (k ? 1 : -1)); } }); O.done(); H.done();
      for (let i = 0, n = 0; i < NX; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < NZ; k++, n++) { const shake = hop * 0.05 * Math.sin(x * 40); const q = (((i + (j % 2) / 2) * A + x) % W + W) % W - W / 2; M.at(n, X0 + q + shake, TOP + 0.26 + j * 0.25 - sink, (k - 1.5 + (j % 2) / 2) * A); } M.done();
      const b = [skate.position.x + 0.1, 0.57, 0.04]; links[0].set([b, [X0 - W / 2 - 0.12, TOP + 0.6, 0.4]]); links[1].set([b, [X0 - W / 2 - 0.12, TOP - 1.1, 0.4]]); go.set([X0 + 2.0, TOP + 0.4, 0.2], [X0 + 2.6, TOP + 0.4, 0.2]); const len = clamp(mu * 5, 0.12, 1.8); drag.set([X0 - 1.95, TOP + 0.4, 0.2], [X0 - 1.95 - len, TOP + 0.4, 0.2]);
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', `Friction ${fmt(mu * 750)} N for a skater of 75 kg`); s.read('b', `Loose molecules: ${L < 0.4 ? 'very few' : L < 1.2 ? 'part of the top layer' : L < 1.6 ? 'about the top layer' : `about ${fmt(L)} layers`}`); s.read('c', p.temp < -60 ? 'The blade scrapes: ice is not slippery at all' : p.temp < -20 ? 'Hard to skate on' : p.temp > -3 ? 'The soft ice gives way and the blade ploughs' : 'Hard ice with a loose skin: best for skating');
    },
  };
}

// ---------- a tyre on a wet glass road ----------

function tyre(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), R = 1.6, LP = 0.8, HW = 0.5, CY = 1.55, GR = [-0.36, -0.13, 0.13, 0.36], GW = 0.085, wheel = s.group(), rubber = s.group(); wheel.position.y = CY; root.add(wheel); wheel.add(rubber);
  wheel.add(s.cyl(0.98, 0.9, 'steel', { rot: [Math.PI / 2, 0, 0], open: true, metal: 0.4 }), s.cyl(0.18, 0.94, 'steel', { rot: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 5; i++) { const g = s.group(s.box(0.22, 0.86, 0.12, 'steel', { at: [0, 0.55, 0.3], r: 0.03, metal: 0.4 })); g.rotation.z = (i * TAU) / 5; wheel.add(g); }
  function cut() { for (const o of [...rubber.children]) { rubber.remove(o); o.geometry?.dispose(); } const deep = p.tread * 0.013, pts = [[0.98, -0.44], [1.2, -0.52], [1.46, -0.55], [R - 0.03, -HW - 0.01]]; for (const g of GR) pts.push([R, g - GW / 2], [R - deep, g - GW / 2 + 0.01], [R - deep, g + GW / 2 - 0.01], [R, g + GW / 2]); pts.push([R - 0.03, HW + 0.01], [1.46, 0.55], [1.2, 0.52], [0.98, 0.44]); const m = s.lathe(pts, 'ink', { side: 'double', rot: [Math.PI / 2, 0, 0], rough: 0.9 }); rubber.add(m); if (p.tread > 0.6) for (let i = 0; i < 44; i++) for (const z of [-0.44, 0.44, 0.245, -0.245]) { const a = (i * TAU) / 44 + (Math.abs(z) < 0.3 ? 0.07 : 0), b = s.box(0.035, 0.05, z === 0.44 || z === -0.44 ? 0.15 : 0.1, 'iron', { at: [Math.cos(a) * (R - 0.022), Math.sin(a) * (R - 0.022), z], rot: [0, 0, a + Math.PI / 2], cast: false }); rubber.add(b); } }
  cut();
  const print = s.surface(120, 60, 4.4, 2.4, 'white', { paint: true, cast: false, opacity: 0.93, rough: 0.3 }); root.add(print); print.material = new THREE.MeshBasicNodeMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.93 }); const drops = s.many('ball', 220, 'water', { r: 0.04 }), D = Array.from({ length: 220 }, () => ({ t: 9, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0 })), rand = s.rng(3); root.add(drops.mesh);
  s.label('twenty times slower than real', () => root.visible && [0, -0.06, 1.25], { side: 'bottom', plain: true }); const drive = s.arrow('accent', { r: 0.04 }); root.add(drive); s.label('driving this way', () => root.visible && [2.0, 0.5, 1.0], { side: 'top', tone: 'accent' });
  let road = 0, clock = 1, f = 0; const edge = (z) => LP / 2 - f * LP * (1 - 0.35 * (1 - f * f) * (z / HW) ** 2) - (f > 0.02 ? 0.03 : 0);
  s.anchor('print', () => root.visible && [clamp(-0.2 + (f > 0.4 ? -0.1 : 0), -LP / 2, 0), -0.08, 0.02]); s.anchor('wedge', () => root.visible && [LP / 2 + 0.05 - f * 0.3, -0.08, 0.03]); s.anchor('groove', () => root.visible && [-0.12, -0.08, 0.36]); s.anchor('spray', () => root.visible && [-0.9, 0.35, 0.75]);
  return {
    root, cut,
    chart(ctx, w, h, c) { const at = (v) => 100 * (1 - lift(v, p.depth, p.tread)); curve(ctx, w, h, c, { series: [{ data: steps(0, 130, 130, at), color: c.accent, width: 2.8 }], x: p.speed, y: at(p.speed), xmax: 130, ymax: 108, left: '100 %', unit: 'contact', bottom: 'speed, 0 to 130 km/h →' }); },
    update(dt, t) {
      const v = p.speed / 3.6, vis = (v * 5.33) / 20; road += vis * dt; wheel.rotation.z = -road / R; const goal = lift(p.speed, p.depth, p.tread); f += (goal - f) * Math.min(1, dt * 4); wheel.position.y = CY + f * 0.03 + (goal > 0.95 ? 0.02 * Math.sin(t * 9) : 0); drive.set([1.6, 0.5, 1.0], [2.4, 0.5, 1.0]);
      const wet = p.depth > 0, dry = s.tone('grey'), black = s.tone('black'), blue = s.tone('water'), pale = s.tone('foam'), chan = s.tone(wet ? 'teal' : 'grey'), mix = this.mix ??= new THREE.Color(), grooves = p.tread > 0.6;
      print.set((x, z) => { if (!wet) return -0.06; const inside = Math.abs(z) < HW + 0.06; const wave = 0.012 * Math.sin(8 * (x + road) + 3 * z) + 0.008 * Math.sin(13 * z - 5 * (x + road)); if (inside && x > -LP / 2 && x < LP / 2 + 0.1) return -0.06; const bow = Math.exp(-(((x - LP / 2 - 0.15) / 0.16) ** 2)) * (inside ? 1 : 0.3) * clamp(v / 25, 0, 1) * p.depth * 0.02; return -0.055 + p.depth * 0.006 + wave * Math.min(1, p.depth / 3) + bow - (inside && x < 0 ? p.depth * 0.005 : 0); }, (x, z) => {
        const ax = Math.abs(x) < LP / 2, az = Math.abs(z) < HW, lines = Math.abs(((x + road) % 0.55 + 0.55) % 0.55 - 0.275) < 0.02; if (ax && az) { const g = grooves && GR.some((q) => Math.abs(z - q) < GW / 2 + 0.004), side = grooves && Math.abs(z) > 0.36 && Math.abs(((x + road) % 0.228 + 0.228) % 0.228 - 0.114) < 0.022, touch = x < edge(z); if (g || side) return wet ? mix.lerpColors(chan, pale, 0.25 + 0.25 * Math.sin(30 * (x + road * 1.6))) : dry; return touch ? black : mix.lerpColors(blue, s.tone('deep'), 0.35); }
        if (!wet) return lines ? s.tone('stone') : s.tone('white'); const wake = az && x < 0; return mix.lerpColors(blue, pale, wake ? 0.75 : 0.12 + 0.14 * Math.sin(8 * (x + road) + 3 * z) + (lines ? 0.2 : 0)); });
      const rate = wet && v > 1 ? clamp(p.depth * v / 60, 0.05, 1) : 0; D.forEach((d, i) => { d.t += dt; if (d.t > 1.1) { if (rand() > rate) { drops.hide(i); return; } d.t = rand() * 0.2; const q = rand() < 0.5 ? -1 : 1, back = rand() < 0.45; d.x = back ? -0.45 : rand.range(-0.2, 0.45); d.y = 0; d.z = back ? rand.range(-0.4, 0.4) : q * (HW + 0.05); d.u = -vis * rand.range(0.25, 0.7); d.v = rand.range(0.5, 1.5) * (0.4 + v / 25); d.w = (back ? q * 0.15 : q) * rand.range(0.4, 1.3) * (0.4 + v / 25); } const y = d.v * d.t - 1.7 * d.t * d.t; if (y < -0.02) drops.hide(i); else drops.at(i, d.x + d.u * d.t, y, d.z + d.w * d.t, 0.5 + 0.7 * ((i * 7) % 10) / 10); }); drops.done();
      if ((clock += dt) < 0.1) return; clock = 0; const touch = 1 - goal; s.read('a', wet ? `${fmt(0.185 * p.depth * v, 1)} litres of water to clear every second` : 'No water in the way'); s.read('b', `${fmt(touch * 100)} % of the footprint touches the road`); s.read('c', goal > 0.97 ? 'The tyre floats: no steering, no brakes' : goal > 0.4 ? 'Water pushes in from the front' : p.speed === 0 ? 'Standing still' : 'Good grip');
    },
  };
}

// ---------- a gecko on a ceiling ----------

function gecko(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), C = 3.2, parts = { gecko: animal(), toe: toe(), hair: hair(), atoms: atoms() }; let sub = 'gecko', clock = 1;
  const seen = (k) => root.visible && sub === k; s.anchor('toes', () => (seen('gecko') ? parts.gecko.foot() : seen('toe') ? [-0.3, C - 0.2, 0.4] : seen('hair') ? parts.hair.tip() : seen('atoms') && [0, 1.6, 0.6])); s.anchor('gecko', () => seen('gecko') && [-0.55, C - 0.66, 0.25]); s.anchor('pads', () => seen('toe') && [-0.35, C - 0.13, 0.62]); s.anchor('tips', () => seen('hair') && parts.hair.tip()); s.anchor('stalk', () => seen('hair') && parts.hair.mid()); s.anchor('cloud', () => seen('atoms') && [0.45, 1.98, 0.5]);
  function animal() {
    const g = root.add(s.group()).children.at(-1); g.add(s.box(6.4, 0.08, 3, 'glass', { opacity: 0.3, at: [0, C + 0.04, 0], cast: false })); const lines = Array.from({ length: 9 }, () => { const b = s.box(0.02, 0.02, 3, 'muted', { cast: false }); g.add(b); return b; }), Y = C - 0.42, body = s.group(s.ball(0.42, 'teal', { at: [0, 0, 0] }), s.ball(0.31, 'teal', { at: [1.25, 0.02, 0] })); body.children[0].scale.set(2.1, 0.62, 0.95); body.children[1].scale.set(1.35, 0.62, 1.05); body.position.y = Y; g.add(body); body.add(s.capsule(0.19, 0.4, 'teal', { rot: [0, 0, Math.PI / 2], at: [0.88, 0, 0] })); for (const z of [-0.27, 0.27]) body.add(s.ball(0.085, 'gold', { at: [1.42, 0.02, z * 0.95] }), s.box(0.03, 0.12, 0.02, 'black', { at: [1.44, 0.02, z * 1.25], cast: false })); body.add(s.tube([[1.62, -0.06, 0.12], [1.5, -0.1, 0.24], [1.28, -0.12, 0.3]], 0.008, 'ink'), s.tube([[-0.7, 0, 0], [-1.3, 0.02, 0.05], [-1.9, 0.1, 0.32], [-2.5, 0.16, 0.2]], 0.1, 'teal'));
    const r = s.rng(9), spots = s.many('ball', 90, 'orange', { r: 0.035 }); for (let i = 0; i < 90; i++) { const a = r() * TAU, u = r.range(-0.92, 0.92), q = Math.sqrt(1 - u * u); spots.at(i, u * 0.88, Y + Math.sin(a) * q * 0.255, Math.cos(a) * q * 0.395, r.range(0.6, 1.2)); } spots.done(); g.add(spots.mesh);
    const legs = [[0.62, 1, 0], [0.62, -1, 0.5], [-0.62, 1, 0.5], [-0.62, -1, 0]].map(([x, z, ph]) => { const rope = s.rope(3, 'teal', { r: 0.095 }), foot = s.group(s.ball(0.1, 'teal')), toes = [-1.1, -0.5, 0.1, 0.7, 1.3].map((a) => { const t = s.group(s.capsule(0.045, 0.16, 'teal', { rot: [0, 0, Math.PI / 2], at: [0.17, 0, 0] }), s.cyl(0.085, 0.035, 'sand', { at: [0.3, 0.035, 0] })); t.rotation.set(0, -a * z - (z > 0 ? 1.1 : -1.1) + 0, 0, 'YXZ'); foot.add(t); return t; }); g.add(rope.bodies.mesh, rope.joints.mesh, foot); return { x, z, ph, rope, foot, toes, p: [0, 0, 0] }; });
    let walk = 0; // a steep angle peels off one foot; the other three hold
    return { g, foot: () => legs[0].p, update(dt) { const h = hold(p.angle), v = h > 0.6 ? 0.42 : 0, still = v ? 0 : 1; walk += dt * v; lines.forEach((b, i) => { b.position.set((((i * 0.7 - walk) % 6.3) + 6.3) % 6.3 - 3.15, C - 0.005, 0); }); 
      legs.forEach((l, n) => { const c = ((walk / 0.9 + l.ph) % 1 + 1) % 1, st = c < 0.7, u = st ? c / 0.7 : (c - 0.7) / 0.3, fx = l.x * 1.35 + (st ? lerp(0.32, -0.31, u) : lerp(-0.31, 0.32, u)), off = still && !n ? 1 - h : 0, up = Math.max(off, still || st ? 0 : Math.sin(u * Math.PI)), y = C - 0.07 - up * 0.26; l.p = [fx, y, l.z * 0.95]; l.foot.position.set(...l.p); l.toes.forEach((t) => { t.rotation.z = -up * 1.1; }); l.rope.set([[l.x, Y, l.z * 0.28], [l.x * 1.1 + (fx - l.x) * 0.3, Y - 0.12, l.z * 0.7], [fx, y, l.z * 0.93]]); }); } };
  }
  function toe() {
    const g = root.add(s.group()).children.at(-1), n = 14, plates = []; g.add(s.box(5.4, 0.1, 2.2, 'glass', { opacity: 0.3, at: [0, C + 0.05, 0], cast: false })); const skin = s.rope(n + 2, 'teal', { r: 0.34 }); g.add(skin.bodies.mesh, skin.joints.mesh); const tufts = s.many(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 5).translate(0, 0.13, 0), n * 26, 'sand'); g.add(tufts.mesh); for (let i = 0; i < n; i++) { const b = s.box(0.05, 0.16, 1.24 * Math.sin(0.55 + (i / n) * 2.1), 'bone', { r: 0.02 }); g.add(b); plates.push(b); } const claw = s.cone(0.07, 0.34, 'ink'); g.add(claw); const q = new THREE.Quaternion(), e = new THREE.Euler(); s.label('toe of a gecko', () => seen('toe') && [-1.6, C - 1.1, 0.3], { side: 'bottom', plain: true });
    return { g, update() { const roll = clamp((p.angle - 24) / 36, 0, 1) * 1.9, pts = []; let x = -1.55, y = C - 0.62; const seg = 3.0 / n; for (let i = 0; i <= n + 1; i++) { pts.push([x, y, 0]); const a = -roll * clamp((i / n - 0.12) * 1.15, 0, 1); x += Math.cos(a) * seg; y += Math.sin(a) * seg; if (i < n) { const m = [x - Math.sin(a) * 0.36, y + Math.cos(a) * 0.36]; plates[i].position.set(m[0], m[1], 0); plates[i].rotation.z = a; const w = 1.16 * Math.sin(0.55 + (i / n) * 2.1); for (let k = 0; k < 26; k++) { const lean = 1.05 - 0.02 * p.angle; e.set(0, 0, a - lean * 0.55 + ((k * 7) % 5) * 0.03); q.setFromEuler(e); tufts.turn(i * 26 + k, m[0] - 0.02 * (k % 3) - Math.sin(a) * 0.07, m[1] + Math.cos(a) * 0.07, (k / 25 - 0.5) * w, [1, 0.66, 1], q); } } } skin.set(pts); tufts.done(); const l = pts[n + 1], a = -roll; claw.position.set(l[0] + Math.cos(a) * 0.42, l[1] + Math.sin(a) * 0.42, 0); claw.rotation.z = a - Math.PI / 2; } };
  }
  function hair() {
    const g = root.add(s.group()).children.at(-1), n = 60, twigs = Array.from({ length: 20 }, () => { const r = s.rope(5, 'sand', { r: 0.022 }); g.add(r.bodies.mesh, r.joints.mesh); return r; }), pads = s.many(new THREE.CylinderGeometry(0.075, 0.03, 0.02, 3), n, 'orange'), stalk = s.rope(9, 'sand', { r: 0.085 }), force = s.arrow('good', { r: 0.045 }), load = s.arrow('hot', { r: 0.045 }), rr = s.rng(4), T = Array.from({ length: n }, (_, i) => ({ u: (i % 20) / 19, z: (Math.floor(i / 20) - 1) * 0.36 + rr.range(-0.12, 0.12), j: rr(), d: rr.range(-0.05, 0.05) })); g.add(s.box(5.4, 0.12, 2.2, 'glass', { opacity: 0.35, at: [0, C + 0.06, 0], cast: false }), pads.mesh, stalk.bodies.mesh, stalk.joints.mesh, force, load, s.box(1.5, 0.3, 1, 'teal', { at: [-1.35, 0.32, 0], r: 0.08 })); s.label('the skin of the toe', () => seen('hair') && [-1.35, 0.15, 0.5], { side: 'bottom', plain: true }); s.label('a tenth as thick as your hair', () => seen('hair') && [mid[0] + 0.15, mid[1], 0], { side: 'right', plain: true }); let mid = [0, 1.4, 0], tip = [0.9, C, 0.1]; const q = new THREE.Quaternion();
    return { g, tip: () => tip, mid: () => [mid[0], mid[1], 0.08], update() { const h = hold(p.angle), a = (p.angle * Math.PI) / 180, base = [-1.3, 0.45, 0], drop = (1 - h) * 0.22, top = [0.25 - a * 0.5, C - 0.42 - drop, 0], c1 = [-1.25 + a * 0.2, 1.7, 0], c2 = [top[0] - Math.cos(a) * 0.95, top[1] - Math.sin(a) * 0.95 - 0.12, 0], B = (t) => [0, 1, 2].map((k) => (1 - t) ** 3 * base[k] + 3 * (1 - t) ** 2 * t * c1[k] + 3 * (1 - t) * t * t * c2[k] + t ** 3 * top[k]); stalk.set(Array.from({ length: 9 }, (_, i) => B(i / 8))); mid = B(0.45); let held = null;
      T.forEach((o, i) => { const on = o.j < h || (h === 1), x = top[0] + 0.2 + o.u * 1.35 + o.d, y = on ? C - 0.012 : C - 0.16 - o.j * 0.2 - drop, z = o.z * (0.6 + o.u); o.e = [x, y, z]; pads.turn(i, x, y, z, 1, q); if (on && (!held || Math.abs(x - 0.95) < Math.abs(held[0] - 0.95)) && z > 0) held = [x, y, z]; }); pads.done(); tip = held || [0.95, C - 0.3 - drop, 0.2]; twigs.forEach((r, i) => { const f = B(0.8 + 0.2 * (i / 19)), pts = [i, i + 20, i + 40].map((k) => T[k].e); r.set([pts[0], f, pts[1], f, pts[2]]); });
      load.set([base[0] + 0.9, 0.9, 0.3], [base[0] + 0.9, 0.25, 0.3]); force.visible = h > 0.06; if (force.visible) force.set([1.75, C - 0.75, 0.3], [1.75, C - 0.75 + 0.62 * h, 0.3]); } };
  }
  function atoms() {
    const g = root.add(s.group()).children.at(-1), NX = 7, NZ = 2, S = 0.52, n = NX * NZ * 4, core = s.many('ball', n, 'red', { r: 0.075 }), cloud = s.many('ball', n, 'accent', { r: 0.25, opacity: 0.38 }), pull = [0, 1].map(() => { const a = s.arrow('good', { r: 0.05 }); g.add(a); return a; }); cloud.mesh.renderOrder = 2; g.add(core.mesh, cloud.mesh); let T = 0; s.label('ceiling', () => seen('atoms') && [-1.95, 2.45, 0], { side: 'left', plain: true }); s.label('tip of a hair', () => seen('atoms') && [-1.95, 0.8, 0], { side: 'left', plain: true }); s.label('pull', () => seen('atoms') && [2.25, 1.62, 0], { side: 'right', tone: 'good' });
    return { g, update(dt) { T += dt; let i = 0, sum = 0; for (let r = 0; r < 4; r++) for (let a = 0; a < NX; a++) for (let b = 0; b < NZ; b++, i++) { const y = r < 2 ? 0.55 + r * 0.46 : 2.12 + (r - 2) * 0.46, near = r === 1 || r === 2 ? 1 : 0.45, d = 0.085 * near * Math.sin(T * (2.2 + ((a * 3 + b * 5) % 4) * 0.35) + a * 1.9 + b * 2.7), x = (a - 3) * S, z = (b - 0.5) * S; if (r === 1) sum += Math.abs(d); core.at(i, x, y - d, z); cloud.at(i, x, y + d, z); } core.done(); cloud.done(); const k = 0.13 + (sum / 14) * 2; pull[0].set([2.05, 2.05, 0.2], [2.05, 2.05 - k, 0.2]); pull[1].set([2.05, 1.18, 0.2], [2.05, 1.18 + k, 0.2]); } };
  }
  const show = (v) => { sub = v; for (const [k, o] of Object.entries(parts)) o.g.visible = k === v; }; show(p.zoom);
  return {
    root, show, chart(ctx, w, h, c) { curve(ctx, w, h, c, { series: [{ data: steps(10, 60, 100, (a) => 100 * hold(a)), color: c.good, width: 2.8 }], x: p.angle, y: 100 * hold(p.angle), xmin: 10, xmax: 60, ymax: 108, left: '100 %', unit: 'holds', bottom: 'angle between hair and ceiling, 10 to 60° →' }); },
    update(dt, t) { parts[sub].update(dt, t); if ((clock += dt) < 0.1) return; clock = 0; const h = hold(p.angle); s.read('a', sub === 'atoms' ? 'Tiny pulls, both ways' : `${fmt(h * 100)} % of the hairs hold`); s.read('b', { gecko: '4 feet with 5 toes each', toe: 'About half a million hairs on each foot', hair: 'Hundreds of flat tips on one hair', atoms: 'Closer than a millionth of a millimetre' }[sub]); s.read('c', sub === 'atoms' ? 'The charges shift in step, and so they attract' : h === 1 ? 'Flat hairs: the foot sticks' : h > 0 ? 'Steeper: the first hairs let go' : 'Too steep: the foot peels off by itself'); },
  };
}
