// Sound. Three scenes: a wave running through a block of air, a call that bends round the corner of a house
// (computed with the wave equation), and a cut-open head that hears its own voice through air and bone.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

const SPEED = { air: 343, water: 1480, steel: 5900 };

export default {
  id: 'sound',
  label: 'A loudspeaker squeezes and stretches the air in front of it; the pattern runs to an ear, but the air stays where it is',
  shadow: 6,
  views: {
    home: { from: [1.4, 3.2, 10.6], at: [0, 1.35, 0] },
    air: { from: [1.4, 3.2, 10.6], at: [0, 1.35, 0] },
    corner: { from: [-0.6, 8.4, 8.6], at: [0, 0, 0] },
    listener: { from: [5.2, 5.2, 6.4], at: [1.3, 0.3, 0.1] },
    voice: { from: [5.2, 2.8, 5.9], at: [0.1, 1.15, 1.1] },
    ear: { from: [3, 2.4, 4.4], at: [0.55, 1.2, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'air', options: [{ value: 'air', label: 'Sound in air' }, { value: 'corner', label: 'Round the corner' }, { value: 'voice', label: 'Your own voice' }] },
    pitch: { label: 'Pitch (frequency)', min: 100, max: 1200, step: 20, value: 340, unit: 'Hz', when: (p) => p.mode === 'air' },
    loud: { label: 'Loudness', min: 10, max: 100, step: 5, value: 60, unit: '%', when: (p) => p.mode === 'air' },
    medium: { label: 'Material', value: 'air', options: [{ value: 'air', label: 'Air' }, { value: 'water', label: 'Water' }, { value: 'steel', label: 'Steel' }], when: (p) => p.mode === 'air' },
    what: { label: 'What comes round the corner?', value: 'sound', options: [{ value: 'sound', label: 'Sound' }, { value: 'light', label: 'Light' }], when: (p) => p.mode === 'corner' },
    call: { label: 'Pitch of the call', min: 120, max: 800, step: 20, value: 260, unit: 'Hz', when: (p) => p.mode === 'corner' && p.what === 'sound' },
    listen: { label: 'What do you hear?', value: 'live', options: [{ value: 'live', label: 'Yourself, talking' }, { value: 'record', label: 'A recording' }], when: (p) => p.mode === 'voice' },
    plug: { label: 'Fingers in your ears', value: false, when: (p) => p.mode === 'voice' },
  },
  actions: { clap: 'Clap once', again: 'Start again' },
  readouts: { a: 'Now', b: 'Wavelength', c: 'At the ear', d: 'In short' },
  notes: {
    dot: { title: 'One bit of air', text: 'It swings to and fro round its own place. Only the pattern of squeezes travels on.' },
    edge: { title: 'The corner', text: 'Waves that graze the corner spread out behind it, as if a new source stood there.' },
    snail: { title: 'Inner ear', text: 'Here vibrations become nerve signals. It does not matter whether they come through air or bone.' },
  },
  anchors: ['speaker', 'squeeze', 'caller', 'listener', 'shade', 'bone', 'air', 'mouth', 'folds', 'phone'],
  chart: { height: 130, label: 'Chart for the scene: pressure along the air, loudness round the corner, or low and high tones of the voice' },

  build(s) {
    const { p } = s;
    const scenes = { air: air(s), corner: corner(s), voice: voice(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, what() { scenes.corner.start(); }, call() { scenes.corner.tune(); } },
      act: { clap() { if (p.mode !== 'corner') s.set('mode', 'corner'); if (p.what !== 'sound') s.set('what', 'sound'); scenes.corner.clap(); }, again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. a wave in air ----------

// 1 metre = 2.9 units, and everything runs 400 times slower than real.
function air(s) {
  const { p, THREE } = s, root = s.add(s.group()), M = 2.9, SLOW = 400, X0 = -3.05, X1 = 2.75, N = s.low ? 900 : 1500, rand = s.rng(4); root.add(s.ground(0));
  root.add(s.box(1.1, 2.7, 2, 'darkwood', { r: 0.08, at: [-4.15, 1.4, 0] })); root.add(s.ring(0.72, 0.07, 'black', { rot: [0, Math.PI / 2, 0], at: [-3.58, 1.45, 0] })); const cone = s.group(s.cyl(0.7, 0.32, 'grey', { top: 0.22, rot: [0, 0, Math.PI / 2], at: [-0.12, 0, 0] }), s.ball(0.24, 'black', { at: [-0.18, 0, 0] })); root.add(cone);
  const head = s.group(s.ball(0.92, 'skin'), s.mesh(new THREE.SphereGeometry(0.97, 32, 16, 0, TAU, 0, 1.25), 'brown', { rot: [-0.35, 0, 0.12] }), s.ring(0.2, 0.065, 'skin', { rot: [0, Math.PI / 2 - 0.3, 0], at: [-0.95, -0.02, 0.1] }), s.ball(0.09, 'black', { at: [-0.88, -0.02, 0.1] }), s.cyl(0.36, 0.9, 'skin', { at: [0, -1.05, -0.05] }), s.ball(0.09, 'black', { at: [-0.28, 0.05, 0.86] }), s.ball(0.09, 'black', { at: [0.3, 0.05, 0.86] }), s.ball(0.13, 'skin', { at: [0.02, -0.12, 0.95] })); head.position.set(3.95, 1.5, 0); root.add(head);
  const balls = s.many('ball', N, 'accent', { r: 0.05, seg: 10, cast: false }); root.add(balls.mesh); const Q = Array.from({ length: N }, () => [rand.range(X0, X1), 0.55 + rand() * 1.9, rand.range(-0.75, 0.75)]); const mark = s.ball(0.11, 'hot'), home = s.ring(0.17, 0.018, 'hot', { rot: [0, 0, 0] }); root.add(mark, home); const HX = 0.3; home.position.set(HX, 1.5, 0.95);
  const pale = s.tone('sky'), full = s.tone('blue'), mix = new THREE.Color(); let phase = 0, k = 1, A = 0.2, clock = 0; const xi = (x) => A * Math.sin(k * (x - X0) - phase), dense = (x) => -A * k * Math.cos(k * (x - X0) - phase);
  s.anchor('dot', () => root.visible && [HX + xi(HX), 1.5, 1.05]); s.anchor('speaker', () => root.visible && [-3.5, 1.7, 0.4]); s.anchor('squeeze', () => { if (!root.visible) return false; let b = 0, bx = 1; for (let x = -1.6; x < 2.2; x += 0.1) if (dense(x) > b) { b = dense(x); bx = x; } return [bx, 2.3, 0.7]; });
  return {
    root, start() { phase = 0; clock = 1; },
    update(dt) {
      const v = SPEED[p.medium], lam = (v / p.pitch) * M; k = TAU / lam; phase += (TAU * p.pitch * dt) / SLOW; const goal = Math.min(0.42, ((p.loud / 100) * 0.62) / k); A += (goal - A) * Math.min(1, dt * 6);
      Q.forEach(([x, y, z], i) => { balls.at(i, x + xi(x), y, z, 1); balls.tint(i, mix.lerpColors(pale, full, clamp(0.42 + dense(x) * 1.0, 0, 1))); }); balls.done(); mark.position.set(HX + xi(HX), 1.5, 0.95); cone.position.set(-3.45 + xi(X0) * 0.7, 1.45, 0);
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', `Sound runs at ${fmt(v)} m/s in ${p.medium}`); s.read('b', `${fmt(v / p.pitch, 2)} m`); s.read('c', `${fmt(p.pitch)} squeezes every second`); s.read('d', 'The pattern travels, the air stays');
    },
    chart(ctx, w, h, c) {
      const d = []; for (let x = X0; x <= X1; x += 0.05) d.push([(x - X0) / M, dense(x)]); const { mx, my } = plot(ctx, { x: 64, y: 12, w: w - 84, h: h - 36, xmin: 0, xmax: 2, ymin: -0.8, ymax: 0.8, c, series: [{ data: [[0, 0], [2, 0]], color: c.rule, width: 1 }, { data: d, color: c.accent, width: 3 }] }); label(ctx, 'distance from the speaker (m)', mx(1.95), my(-0.8) + 13, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'squeezed', 58, my(0.6), { color: c.muted, size: 10, align: 'right' }); label(ctx, 'stretched', 58, my(-0.6), { color: c.muted, size: 10, align: 'right' }); for (const x of [0, 1, 2]) label(ctx, String(x), mx(x), my(-0.8) + 13, { color: c.muted, size: 11, align: 'center' });
    },
  };
}

// ---------- 2. round the corner ----------

// The wave equation on a grid of cells 6 cm wide (1 unit = 1 m), with hard house walls. The grid reaches 1.8 m
// beyond what is drawn, and there the waves are swallowed, so that nothing comes back from the edge.
function corner(s) {
  const { p, THREE } = s, root = s.add(s.group()), PAD = 30, NX = 150, NZ = 100, GX = NX + 2 * PAD, GZ = NZ + 2 * PAD, DX = 0.06, V = 1.9, FREE = 0.232, SLOW = 343 / V, CZ = -0.25, SX = -1.9, SZ = -1.9, LX = 2.7, LZ = 0.95; root.add(s.ground(-0.57));
  const px = (i) => -4.5 + (i + 0.5) * DX, pz = (j) => -3 + (j + 0.5) * DX, id = (i, j) => j * NX + i, big = (i, j) => (j + PAD) * GX + i + PAD, cell = (x, z) => big(Math.round((x + 4.5) / DX - 0.5), Math.round((z + 3) / DX - 0.5));
  root.add(s.box(9.1, 0.3, 6.1, 'stone', { at: [0, -0.42, 0] })); const house = s.group(s.box(4.5, 2, 3 + CZ, 'brick', { at: [2.25, 0.7, (-3 + CZ) / 2] }), s.box(4.6, 0.12, 3.1 + CZ, 'wood', { at: [2.25, 1.76, (-3 + CZ) / 2] })); for (const x of [1.2, 2.9]) house.add(s.box(0.7, 0.75, 0.04, 'sky', { at: [x, 1.05, CZ + 0.02] }), s.box(0.8, 0.07, 0.1, 'white', { at: [x, 0.64, CZ + 0.05] })); root.add(house);
  const caller = person(s, { shirt: 'orange' }), hearer = person(s, { shirt: 'teal', hair: 'black' }); caller.position.set(SX, 0, SZ); caller.rotation.y = 0.6; caller.pose({ lArm: [-2.2, 0, 0.35], rArm: [-2.2, 0, -0.35], lFore: [-1.2, 0, 0], rFore: [-1.2, 0, 0] }); hearer.position.set(LX, 0, LZ); hearer.rotation.y = -1.2; hearer.pose({ rArm: [-2.3, 0, -0.5], rFore: [-1.3, 0, 0] }); root.add(caller, hearer);
  const lamp = s.glow('sun', 1.7, { opacity: 0.95 }), bulb = s.ball(0.13, 'yellow', { glow: 0.9 }); lamp.position.set(SX, 1.95, SZ); bulb.position.set(SX, 1.95, SZ); root.add(lamp, bulb); const sight = s.arrow('hot', { r: 0.04 }); root.add(sight);
  const geo = new THREE.PlaneGeometry(9, 6, NX - 1, NZ - 1); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, nor = geo.attributes.normal, col = new Float32Array(NX * NZ * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) pos.setXYZ(id(i, j), px(i), 0, pz(j)); const sheet = s.mesh(geo, '#ffffff', { vertexColors: true, rough: 0.55, cast: false }); sheet.frustumCulled = false; root.add(sheet);
  const SIZE = GX * GZ, solid = new Uint8Array(SIZE), near = new Int32Array(SIZE * 4), soak = new Float32Array(SIZE), lit = new Float32Array(NX * NZ);
  for (let j = -PAD; j < NZ + PAD; j++) for (let i = -PAD; i < NX + PAD; i++) { const q = big(i, j), e = Math.min(i, j, NX - 1 - i, NZ - 1 - j); solid[q] = px(i) > 0 && pz(j) < CZ ? 1 : 0; soak[q] = e < 0 ? 0.12 * (e / PAD) ** 2 : 0; }
  for (let j = -PAD; j < NZ + PAD; j++) for (let i = -PAD; i < NX + PAD; i++) { const q = big(i, j); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], n) => { const i2 = i + a, j2 = j + b, r = i2 < -PAD || j2 < -PAD || i2 >= NX + PAD || j2 >= NZ + PAD ? q : big(i2, j2); near[q * 4 + n] = solid[r] ? q : r; }); }
  // Light: a place is lit if the straight line from the lamp passes the corner. Soft edge of one cell.
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = px(i), z = pz(j), side = z - (SZ + ((CZ - SZ) * (x - SX)) / (0 - SX)), free = x < 0 ? 1 : clamp(0.5 + side / 0.09, 0, 1); lit[id(i, j)] = free / (1 + 0.07 * ((x - SX) ** 2 + (z - SZ) ** 2)); }
  let U = [new Float32Array(SIZE), new Float32Array(SIZE)], ear = 0, left = 0, phase = 0, clapping = false, time = 0, clock = 0, hist = [], drawn = '', ready = 0;
  const base = s.tone('paper'), crest = s.tone('orange'), trough = s.tone('blue'), bright = s.tone('yellow'), dark = s.tone('#4a4d5c'), mix = new THREE.Color(), SQ = cell(SX, SZ), LQ = cell(LX, LZ), EARS = Array.from({ length: 9 }, (_, i) => cell(LX - 0.6 + i * 0.15, LZ - 0.06 + i * 0.015)), DT = (0.5 * DX) / V;
  const step = () => { const om = (TAU * p.call) / SLOW; phase += om * DT; time += DT; let drive; if (clapping) { const a = (time % 6) - 0.45; const b = a * om * 0.5; drive = (1 - 2 * b * b) * Math.exp(-b * b) * 1.6; } else drive = Math.sin(phase) * Math.min(1, time * 1.5);
    const [a, b] = U; for (let q = 0; q < SIZE; q++) { if (solid[q]) continue; const k = q * 4, m = a[q], f = soak[q]; b[q] = (2 * m - b[q] * (1 - f) + 0.25 * (a[near[k]] + a[near[k + 1]] + a[near[k + 2]] + a[near[k + 3]] - 4 * m)) / (1 + f); } b[SQ] += drive * 2 * Math.sqrt(p.call / 260); U = [b, a]; let e = 0; for (const q of EARS) e += b[q] ** 2 / 9; ear += (e - ear) * DT * 0.8; };
  s.anchor('edge', () => root.visible && [0.02, 0.6, CZ + 0.04]); s.anchor('caller', () => root.visible && [SX, 1.55, SZ + 0.1]); s.anchor('listener', () => root.visible && [LX, 1.5, LZ + 0.1]); s.anchor('shade', () => root.visible && [1.5, 0.08, 1.3]);
  const fresh = () => { U.forEach((a) => a.fill(0)); ear = 0; time = 0; phase = 0; left = 0; hist = []; clock = 1; drawn = ''; };
  return {
    root, start() { clapping = false; fresh(); ready = 0; }, tune() { if (clapping) fresh(); clapping = false; ready = 0; }, clap() { clapping = true; fresh(); ready = 0; },
    update(dt) {
      const light = p.what === 'light'; lamp.visible = bulb.visible = light; const tipX = 0.0, f = (tipX - SX) / (LX - SX); sight.set([SX + 0.15, 1.5, SZ + 0.1], [tipX - 0.02, 1.5, lerp(SZ, LZ, f)]); sight.visible = light;
      if (light) { if (drawn !== 'light') { drawn = 'light'; for (let q = 0; q < lit.length; q++) { pos.setY(q, 0); nor.setXYZ(q, 0, 1, 0); mix.lerpColors(dark, bright, Math.min(1, lit[q] * 1.05)).toArray(col, q * 3); } pos.needsUpdate = nor.needsUpdate = geo.attributes.color.needsUpdate = true; } if ((clock += dt) < 0.1) return; clock = 0; s.read('a', 'Light travels in straight lines'); s.read('b', 'About 0.0005 mm'); s.read('c', 'Dark: the listener sees nothing'); s.read('d', 'Tiny waves hardly bend'); return; }
      left += dt; ready += dt; let n = 0; while (left > DT && n < 8) { step(); left -= DT; n++; } if (n === 8) left = 0; drawn = 'sound';
      const u = U[0]; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i, o = big(i, j), v = solid[o] ? 0 : u[o], a = Math.tanh(v * 1.3); pos.array[q * 3 + 1] = a * 0.2; const gx = (u[o + 1] - u[o - 1]) * 1.4, gz = (u[o + GX] - u[o - GX]) * 1.4, l = 1 / Math.hypot(gx, 1, gz); nor.array[q * 3] = -gx * l; nor.array[q * 3 + 1] = l; nor.array[q * 3 + 2] = -gz * l; const k = Math.min(1, Math.abs(a) * 2.4), T = v > 0 ? crest : trough; col[q * 3] = base.r + (T.r - base.r) * k; col[q * 3 + 1] = base.g + (T.g - base.g) * k; col[q * 3 + 2] = base.b + (T.b - base.b) * k; } pos.needsUpdate = nor.needsUpdate = geo.attributes.color.needsUpdate = true; hist.push([time, u[LQ]]); if (hist.length > 900) hist.shift();
      if ((clock += dt) < 0.1) return; clock = 0; const dB = 20 * Math.log10((Math.sqrt(ear) + 1e-6) / FREE), heard = ready > 7;
      s.read('a', clapping ? 'One clap spreads round the corner' : `A call of ${fmt(p.call)} Hz`); s.read('b', `${fmt(343 / p.call, 2)} m`); s.read('c', clapping ? (Math.abs(u[LQ]) > 0.05 ? 'The clap is passing now' : 'Listening …') : heard ? `${fmt(Math.max(0, -dB))} dB quieter than in full view` : 'Listening …'); s.read('d', p.call < 350 ? 'Long waves bend well' : 'Shorter waves bend less');
    },
    chart(ctx, w, h, c) {
      if (p.what === 'light') { label(ctx, 'No light reaches the listener: the line would have to be straight.', 20, h / 2, { color: c.muted }); return; }
      const e = Math.max(12, time), { mx } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: e - 12, xmax: e, ymin: -1, ymax: 1, c, xlabel: 'time', series: [{ data: [[e - 12, 0], [e, 0]], color: c.rule, width: 1 }, { data: hist.filter((q) => q[0] >= e - 12).map(([a, b]) => [a, clamp(b * 2, -1, 1)]), color: c.accent, width: 3 }] }); label(ctx, 'pressure at the listener’s ear', mx(e) - 4, 22, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. your own voice ----------

const BANDS = [125, 250, 500, 1000, 2000, 4000, 8000], AIR = [0.5, 0.75, 0.95, 0.8, 0.62, 0.48, 0.3], BONE = [0.75, 0.9, 0.85, 0.55, 0.2, 0.07, 0.02];

function voice(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), DEEP = 1.18; root.add(s.ground(-0.62));
  // Head of revolution with the front right quarter taken out. Profile: [radius, height].
  const round = (pts, n = 48) => new THREE.SplineCurve(pts.map((q) => new THREE.Vector2(...q))).getPoints(n).map((q) => [Math.max(0, q.x), q.y]);
  const skin = [[0, 3.02], [0.45, 2.93], [0.8, 2.62], [0.97, 2.15], [0.98, 1.7], [0.92, 1.25], [0.76, 0.86], [0.52, 0.62], [0.48, 0.3], [0.52, -0.2], [0.78, -0.55], [0.85, -0.6]], shell = (m) => skin.slice(0, 7).map(([r, y]) => [Math.max(0, r - m), 1.75 + (y - 1.75) * (1 - m / 1.25)]);
  const head = s.group(); head.scale.z = DEEP; root.add(head); head.add(s.lathe(round(skin), 'skin', { from: Math.PI / 2, arc: 1.5 * Math.PI }), s.lathe(round([[0, 3.07], [0.48, 2.98], [0.84, 2.66], [1.01, 2.2], [1.02, 1.95]], 24), 'brown', { from: Math.PI / 2, arc: 1.5 * Math.PI, side: 'double' }));
  const face = (pts, colour, lift, opts = {}) => { const g = s.group(); for (const turn of [0, -Math.PI / 2]) { const sh = new THREE.Shape([new THREE.Vector2(0, pts[pts.length - 1][1]), ...[...pts].reverse().map(([r, y]) => new THREE.Vector2(r, y))]); const m = s.mesh(new THREE.ShapeGeometry(sh, 12), colour, { side: 'double', cast: false, rough: 0.85, ...opts }); m.rotation.y = turn; if (turn) m.position.x = lift; else m.position.z = lift; g.add(m); } return g; };
  const inner = [[0, 2.72], [0.38, 2.64], [0.66, 2.38], [0.77, 2.05], [0.76, 1.75], [0.6, 1.56], [0.3, 1.5], [0, 1.52]]; head.add(face(round(skin), '#d99b86', 0.001), face([...round(shell(0.09), 30), [0.4, 0.95], [0.3, 1.35], [0, 1.4]], 'bone', 0.006), face(round(inner, 30), 'pink', 0.012));
  const flat = (pts, colour, lift) => { const m = s.mesh(new THREE.ShapeGeometry(new THREE.Shape(new THREE.SplineCurve(pts.map((q) => new THREE.Vector2(...q))).getPoints(60)), 4), colour, { side: 'double', cast: false }); m.rotation.y = -Math.PI / 2; m.position.x = lift; head.add(m); };
  // On the cut through the middle of the face: nose and mouth cavity, tongue, windpipe, vocal folds.
  flat([[0.93, 1.46], [0.6, 1.56], [0.25, 1.48], [0.16, 1.2], [0.4, 1.32], [0.9, 1.34], [0.93, 1.46]], '#6d3a38', 0.02); flat([[0.94, 1.12], [0.6, 1.24], [0.3, 1.16], [0.12, 0.8], [0.08, 0.2], [0.08, -0.5], [0.27, -0.5], [0.27, 0.2], [0.34, 0.75], [0.6, 0.93], [0.94, 1.0], [0.94, 1.12]], '#6d3a38', 0.024); flat([[0.84, 1.03], [0.6, 1.17], [0.38, 1.05], [0.32, 0.7], [0.55, 0.8], [0.84, 1.03]], 'red', 0.03);
  const folds = [0.075, 0.28].map((z) => { const m = s.capsule(0.045, 0.07, 'yellow', { rot: [Math.PI / 2, 0, 0], at: [0.03, 0.13, z], glow: 0.25 }); head.add(m); return m; });
  // On the cut through the ears: outer ear, canal, eardrum, inner ear.
  head.add(s.ring(0.2, 0.06, 'skin', { rot: [0, 0.35, 0], at: [1.07, 1.5, 0.02] }), s.box(0.42, 0.13, 0.03, '#6d3a38', { at: [0.83, 1.5, 0.02] }), s.box(0.03, 0.17, 0.05, 'white', { at: [0.62, 1.5, 0.035], rot: [0, 0, 0.3] })); const spiral = Array.from({ length: 40 }, (_, i) => { const a = i * 0.36, r = 0.15 - i * 0.0031; return [0.42 + Math.cos(a) * r, 1.5 + Math.sin(a) * r, 0.05 + i * 0.0015]; }); const snail = s.tube(spiral, 0.032, 'violet', { glow: 0.3 }); head.add(snail);
  head.add(s.ball(0.1, 'white', { at: [-0.36, 1.86, 0.84] }), s.ball(0.055, 'black', { at: [-0.38, 1.86, 0.92] }), s.ball(0.14, 'skin', { at: [-0.06, 1.52, 0.98] }), s.capsule(0.045, 0.24, 'red', { rot: [0, 0, 1.45], at: [-0.17, 1.07, 0.9] }), s.ring(0.2, 0.06, 'skin', { rot: [0, -0.35, 0], at: [-1.03, 1.5, 0] }));
  const fingers = s.group(); for (const k of [1, -1]) fingers.add(s.capsule(0.085, 0.75, 'skin', { rot: [0, 0, Math.PI / 2 - 0.35 * k], at: [1.42 * k, 1.36, 0.05] })); root.add(fingers);
  const phone = s.group(s.box(0.62, 1.15, 0.09, 'black', { r: 0.05 }), s.box(0.54, 0.98, 0.02, 'sky', { at: [0, 0.02, -0.05] }), s.cyl(0.035, 1.3, 'steel', { at: [0, -1.15, 0.02] }), s.cyl(0.34, 0.05, 'steel', { at: [0, -1.78, 0.02] })); phone.position.set(-0.75, 1.2, 3.2); phone.rotation.y = -1.05; root.add(phone); const bars = Array.from({ length: 7 }, (_, i) => { const b = s.box(0.045, 1, 0.02, 'accent', { at: [-0.21 + i * 0.07, 0.02, -0.07], cast: false }); phone.add(b); return b; });
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  const PATH = { throat: curve([[0.05, 0.18, 0.2], [0.05, 0.6, 0.24], [0.06, 1.02, 0.55], [0.06, 1.06, 1.1]]), out: curve([[0.06, 1.06, 1.12], [0.55, 1.08, 1.75], [1.25, 1.25, 1.65], [1.65, 1.42, 0.95], [1.5, 1.5, 0.25], [1.15, 1.5, 0.06], [0.64, 1.5, 0.06]]), mic: curve([[0, 1.06, 1.14], [-0.2, 1.1, 1.8], [-0.7, 1.15, 3.1]]), bone: curve([[0.06, 0.14, 0.22], [0.2, 0.45, 0.1], [0.5, 0.78, 0.05], [0.72, 1.05, 0.05], [0.62, 1.32, 0.06], [0.44, 1.44, 0.07]]), play: curve([[-0.6, 1.3, 3.05], [0.6, 1.3, 2.5], [1.5, 1.4, 1.5], [1.6, 1.5, 0.5], [1.15, 1.5, 0.06], [0.64, 1.5, 0.06]]) };
  const kinds = Object.keys(PATH), each = 44, dots = s.many('ball', kinds.length * each, 'white', { r: 0.045, seg: 10, cast: false }); root.add(dots.mesh); const colour = { throat: s.tone('blue'), out: s.tone('blue'), mic: s.tone('blue'), play: s.tone('blue'), bone: s.tone('orange') }, seed = Array.from({ length: kinds.length * each }, () => [rand.range(-1, 1), rand.range(-1, 1)]), v3 = new THREE.Vector3();
  let clock = 0, flow = { throat: 0, out: 0, mic: 0, play: 0, bone: 0 };
  s.anchor('snail', () => root.visible && [0.42, 1.5, 0.12]); s.anchor('bone', () => root.visible && [0.6, 0.93, 0.08]); s.anchor('air', () => root.visible && [1.52, 1.45, 0.35]); s.anchor('mouth', () => root.visible && [0.05, 1.08, 1.05]); s.anchor('folds', () => root.visible && [0.06, 0.14, 0.24]); s.anchor('phone', () => root.visible && [-0.6, 1.35, 3.1]);
  const level = (i) => { const live = p.listen === 'live'; return { air: AIR[i] * (p.plug ? 0.1 : 1), bone: live ? BONE[i] * (p.plug ? 1.15 : 1) : 0 }; };
  return {
    root, start() { clock = 1; },
    update(dt, t) {
      const live = p.listen === 'live', talk = 0.75 + 0.25 * Math.sin(t * 2.3), want = { throat: live ? 1 : 0, out: live ? 1 : 0, mic: live ? 1 : 0, play: live ? 0 : 1, bone: live ? 1 : 0 }; fingers.visible = p.plug; folds.forEach((m, i) => { m.position.z = (i ? 0.265 : 0.09) + (live ? 0.018 * Math.sin(t * 26) * (i ? 1 : -1) : 0); }); snail.position.x = 0.006 * Math.sin(t * 24) * (live || !p.plug ? 1 : 0.1);
      bars.forEach((b, i) => { b.scale.y = 0.08 + 0.5 * AIR[i] * talk * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.7)); });
      kinds.forEach((k, a) => { flow[k] += (want[k] - flow[k]) * Math.min(1, dt * 4); const L = PATH[k].getLength(), swift = 1.15 / L; for (let i = 0; i < each; i++) { const q = a * each + i, group = Math.floor(i / 4), u = (((group / (each / 4)) + t * swift + (i % 4) * 0.004) % 1 + 1) % 1; if (flow[k] < 0.05 || (p.plug && (k === 'out' || k === 'play') && u > 0.84)) { dots.hide(q); continue; } PATH[k].getPointAt(u, v3); const w = (k === 'throat' ? 0.05 : k === 'bone' ? 0.06 : k === 'mic' ? 0.05 + 0.3 * u : 0.05 + 0.32 * Math.sin(Math.min(1, u * 1.12) * Math.PI) ** 0.8); dots.at(q, v3.x + (k === 'bone' ? seed[q][0] * w * 0.7 : 0) + (k === 'mic' ? seed[q][0] * w : 0), v3.y + seed[q][1] * w, v3.z + (k === 'out' || k === 'play' ? seed[q][0] * w * 0.5 : 0) + (k === 'bone' ? 0.03 : 0), flow[k] * (k === 'bone' ? 1.05 : 0.95)); dots.tint(q, colour[k]); } }); dots.done();
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', live ? 'You talk and hear yourself' : 'You hear your recorded voice'); s.read('b', 'From about 3 m (low) to 4 cm (high)'); s.read('c', p.plug ? (live ? 'Almost only sound through bone' : 'Hardly anything: air alone is blocked') : live ? 'Sound through air and through bone' : 'Sound through air only'); s.read('d', live ? 'Bone adds deep, full tones' : 'The deep tones from the bone are missing');
    },
    chart(ctx, w, h, c) {
      const x0 = 52, y0 = h - 26, H = h - 50, bw = Math.min(44, (w - 80) / 9); BANDS.forEach((f, i) => { const q = level(i), x = x0 + 14 + i * ((w - x0 - 30) / 7), a = q.air * H * 0.52, b = q.bone * H * 0.52; ctx.fillStyle = c.accent; ctx.fillRect(x, y0 - a, bw, a); ctx.fillStyle = c.warn; ctx.fillRect(x, y0 - a - b, bw, b); label(ctx, f < 1000 ? String(f) : `${f / 1000}k`, x + bw / 2, y0 + 13, { color: c.muted, size: 11, align: 'center' }); }); label(ctx, 'Hz', w - 8, y0 + 13, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'through bone', w - 10, 16, { color: c.warn, align: 'right' }); label(ctx, 'through air', w - 110, 16, { color: c.accent, align: 'right' }); label(ctx, 'deep tones', x0 + 10, 16, { color: c.muted, size: 11 });
    },
  };
}
