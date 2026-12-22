// Sound. Three scenes: a wave running through a block of air, a call that bends round the corner of a house
// (computed with the wave equation), and a cut-open head that hears its own voice through air and bone.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { hand, lamp, organNet, person, phone as handset, sliceNet, speaker } from '../sim/props.js';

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
  const { p, THREE } = s, root = s.add(s.group()), M = 2.9, SLOW = 400, X0 = -3.05, X1 = 2.75, N = s.low ? 900 : 1500, rand = s.rng(4), FLOOR = 1.5 - 1.611 * M; root.add(s.ground(FLOOR));
  // A loudspeaker on its stand and a listener, both to scale: 1.7 m tall, the ear at the height of the speaker.
  const horn = speaker(s, { r: 0.7, box: true }); horn.position.set(-3.4, 1.5, 0); horn.rotation.y = Math.PI / 2; root.add(horn, s.box(1.2, 0.1, 1.3, 'black', { at: [-4.12, 0.06, 0] }), s.cyl(0.075, 2.6, 'steel', { at: [-4.12, -1.2, 0] }), s.cyl(0.12, 0.3, 'black', { at: [-4.12, -1.7, 0] }), ...[0.5, 2.6, 4.7].map((q) => s.tube([[-4.12, -1.75, 0], [-4.12 + 0.95 * Math.cos(q), FLOOR + 0.05, 0.95 * Math.sin(q)]], 0.05, 'black')));
  const who = person(s, { h: 1.7 * M, shirt: 'teal', trousers: '#4a5068' }); who.position.set(3.62, FLOOR, 0); who.rotation.y = -0.35; root.add(who);
  const balls = s.many('ball', N, 'accent', { r: 0.05, seg: 10, cast: false }); root.add(balls.mesh); const Q = Array.from({ length: N }, () => [rand.range(X0, X1), 0.55 + rand() * 1.9, rand.range(-0.75, 0.75)]); const mark = s.ball(0.11, 'hot'), home = s.ring(0.17, 0.018, 'hot', { rot: [0, 0, 0] }); root.add(mark, home); const HX = 0.3; home.position.set(HX, 1.5, 0.95);
  const pale = s.tone('sky'), full = s.tone('blue'), mix = new THREE.Color(); let phase = 0, k = 1, A = 0.2, clock = 0; const xi = (x) => A * Math.sin(k * (x - X0) - phase), dense = (x) => -A * k * Math.cos(k * (x - X0) - phase);
  s.anchor('dot', () => root.visible && [HX + xi(HX), 1.5, 1.05]); s.anchor('speaker', () => root.visible && [-3.5, 1.7, 0.4]); s.anchor('squeeze', () => { if (!root.visible) return false; let b = 0, bx = 1; for (let x = -1.6; x < 2.2; x += 0.1) if (dense(x) > b) { b = dense(x); bx = x; } return [bx, 2.3, 0.7]; });
  return {
    root, start() { phase = 0; clock = 1; },
    update(dt) {
      const v = SPEED[p.medium], lam = (v / p.pitch) * M; k = TAU / lam; phase += (TAU * p.pitch * dt) / SLOW; const goal = Math.min(0.42, ((p.loud / 100) * 0.62) / k); A += (goal - A) * Math.min(1, dt * 6);
      Q.forEach(([x, y, z], i) => { balls.at(i, x + xi(x), y, z, 1); balls.tint(i, mix.lerpColors(pale, full, clamp(0.42 + dense(x) * 1.0, 0, 1))); }); balls.done(); mark.position.set(HX + xi(HX), 1.5, 0.95); horn.push(xi(X0) / 0.3);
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
  root.add(s.box(9.1, 0.3, 6.1, 'concrete', { at: [0, -0.42, 0] })); const house = s.group(), DEEP = 3 + CZ, MZ = (-3 + CZ) / 2; root.add(house);
  // Brick walls on a plinth, pale corner stones, a tiled roof with gutter, two windows and a door.
  house.add(s.box(4.5, 2.05, DEEP, 'bricks', { at: [2.25, 0.75, MZ], r: 0, texSize: 1 }), s.box(4.54, 0.34, DEEP + 0.04, 'stone', { at: [2.25, -0.1, MZ], tex: 'stone' }), s.extrude([[-DEEP / 2 - 0.2, 0], [DEEP / 2 + 0.2, 0], [0, 0.98]], 4.7, 'tiles', { at: [2.27, 1.8, MZ], rot: [0, Math.PI / 2, 0], texSize: 1.1 }), s.box(4.74, 0.07, DEEP + 0.44, 'white', { at: [2.27, 1.78, MZ] }), s.cyl(0.055, 4.74, 'zinc', { at: [2.27, 1.82, CZ + 0.24], rot: [0, 0, Math.PI / 2] }), s.cyl(0.04, 1.95, 'zinc', { at: [4.36, 0.8, CZ + 0.06] }));
  for (let i = 0; i < 6; i++) house.add(s.box(i % 2 ? 0.24 : 0.36, 0.26, 0.05, 'sand', { at: [(i % 2 ? 0.12 : 0.18) - 0.02, 0.22 + i * 0.28, CZ + 0.005], tex: 'stone' }), s.box(0.05, 0.26, i % 2 ? 0.36 : 0.24, 'sand', { at: [-0.005, 0.22 + i * 0.28, CZ - (i % 2 ? 0.18 : 0.12) + 0.02], tex: 'stone' }));
  for (const x of [1.15, 2.55]) house.add(s.box(0.8, 0.86, 0.06, 'white', { at: [x, 1.02, CZ + 0.01] }), s.box(0.68, 0.74, 0.02, '#3d5666', { at: [x, 1.02, CZ + 0.035], rough: 0.08 }), s.box(0.035, 0.74, 0.03, 'white', { at: [x, 1.02, CZ + 0.045] }), s.box(0.68, 0.03, 0.03, 'white', { at: [x, 1.14, CZ + 0.045] }), s.box(0.96, 0.07, 0.16, 'stone', { at: [x, 0.56, CZ + 0.06] }));
  house.add(s.box(0.76, 1.52, 0.06, 'white', { at: [3.65, 0.8, CZ + 0.01] }), s.box(0.62, 1.44, 0.05, 'darkwood', { at: [3.65, 0.77, CZ + 0.03] }), s.box(0.34, 0.36, 0.02, '#3d5666', { at: [3.65, 1.22, CZ + 0.055], rough: 0.08 }), s.ball(0.035, 'gold', { at: [3.88, 0.78, CZ + 0.08] }), s.box(0.95, 0.12, 0.3, 'stone', { at: [3.65, 0, CZ + 0.12] }));
  const caller = person(s, { shirt: 'orange' }), hearer = person(s, { shirt: 'teal', hair: 'black' }); caller.position.set(SX, 0, SZ); caller.rotation.y = 0.6; caller.pose({ lArm: [-2.2, 0, 0.35], rArm: [-2.2, 0, -0.35], lFore: [-1.2, 0, 0], rFore: [-1.2, 0, 0] }); hearer.position.set(LX, 0, LZ); hearer.rotation.y = -1.2; hearer.pose({ rArm: [-2.3, 0, -0.5], rFore: [-1.3, 0, 0] }); root.add(caller, hearer);
  // The street lamp above the caller, off as long as we follow the sound.
  const halo = s.glow('sun', 1.7, { opacity: 0.95 }), post = lamp(s, { h: 2.35, on: false }); post.position.set(SX - 0.53, -0.27, SZ); halo.position.set(SX, 2.05, SZ); root.add(halo, post); const sight = s.arrow('hot', { r: 0.04 }); root.add(sight);
  const geo = new THREE.PlaneGeometry(9, 6, NX - 1, NZ - 1); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, nor = geo.attributes.normal, col = new Float32Array(NX * NZ * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) pos.setXYZ(id(i, j), px(i), 0, pz(j)); const sheet = s.mesh(geo, '#ffffff', { vertexColors: true, rough: 0.55, cast: false }); sheet.frustumCulled = false; root.add(sheet);
  const SIZE = GX * GZ, solid = new Uint8Array(SIZE), near = new Int32Array(SIZE * 4), soak = new Float32Array(SIZE), lit = new Float32Array(NX * NZ);
  for (let j = -PAD; j < NZ + PAD; j++) for (let i = -PAD; i < NX + PAD; i++) { const q = big(i, j), e = Math.min(i, j, NX - 1 - i, NZ - 1 - j); solid[q] = px(i) > 0 && pz(j) < CZ ? 1 : 0; soak[q] = e < 0 ? 0.12 * (e / PAD) ** 2 : 0; }
  for (let j = -PAD; j < NZ + PAD; j++) for (let i = -PAD; i < NX + PAD; i++) { const q = big(i, j); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], n) => { const i2 = i + a, j2 = j + b, r = i2 < -PAD || j2 < -PAD || i2 >= NX + PAD || j2 >= NZ + PAD ? q : big(i2, j2); near[q * 4 + n] = solid[r] ? q : r; }); }
  // Light: a place is lit if the straight line from the lamp passes the corner. Soft edge of one cell.
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = px(i), z = pz(j), side = z - (SZ + ((CZ - SZ) * (x - SX)) / (0 - SX)), free = x < 0 ? 1 : clamp(0.5 + side / 0.09, 0, 1); lit[id(i, j)] = free / (1 + 0.07 * ((x - SX) ** 2 + (z - SZ) ** 2)); }
  let U = [new Float32Array(SIZE), new Float32Array(SIZE)], ear = 0, left = 0, phase = 0, clapping = false, time = 0, clock = 0, hist = [], drawn = '', ready = 0;
  const base = s.tone('concrete').lerp(new THREE.Color('#ffffff'), s.c.dark ? 0.35 : 0.62), crest = s.tone('orange'), trough = s.tone('blue'), bright = s.tone('yellow'), dark = s.tone('#4a4d5c'), mix = new THREE.Color(), SQ = cell(SX, SZ), LQ = cell(LX, LZ), EARS = Array.from({ length: 9 }, (_, i) => cell(LX - 0.6 + i * 0.15, LZ - 0.06 + i * 0.015)), DT = (0.5 * DX) / V;
  const step = () => { const om = (TAU * p.call) / SLOW; phase += om * DT; time += DT; let drive; if (clapping) { const a = (time % 6) - 0.45; const b = a * om * 0.5; drive = (1 - 2 * b * b) * Math.exp(-b * b) * 1.6; } else drive = Math.sin(phase) * Math.min(1, time * 1.5);
    const [a, b] = U; for (let q = 0; q < SIZE; q++) { if (solid[q]) continue; const k = q * 4, m = a[q], f = soak[q]; b[q] = (2 * m - b[q] * (1 - f) + 0.25 * (a[near[k]] + a[near[k + 1]] + a[near[k + 2]] + a[near[k + 3]] - 4 * m)) / (1 + f); } b[SQ] += drive * 2 * Math.sqrt(p.call / 260); U = [b, a]; let e = 0; for (const q of EARS) e += b[q] ** 2 / 9; ear += (e - ear) * DT * 0.8; };
  s.anchor('edge', () => root.visible && [0.02, 0.6, CZ + 0.04]); s.anchor('caller', () => root.visible && [SX, 1.55, SZ + 0.1]); s.anchor('listener', () => root.visible && [LX, 1.5, LZ + 0.1]); s.anchor('shade', () => root.visible && [1.5, 0.08, 1.3]);
  const fresh = () => { U.forEach((a) => a.fill(0)); ear = 0; time = 0; phase = 0; left = 0; hist = []; clock = 1; drawn = ''; };
  return {
    root, start() { clapping = false; fresh(); ready = 0; }, tune() { if (clapping) fresh(); clapping = false; ready = 0; }, clap() { clapping = true; fresh(); ready = 0; },
    update(dt) {
      const light = p.what === 'light'; halo.visible = light; if (post.on !== Number(light)) post.light(Number(light)); const tipX = 0.0, f = (tipX - SX) / (LX - SX); sight.set([SX + 0.15, 1.5, SZ + 0.1], [tipX - 0.02, 1.5, lerp(SZ, LZ, f)]); sight.visible = light;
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

// The cut head: the shared figure without the quarter in front of the left ear. Places are in millimetres from the top of
// the neck (x to the left ear, y up, z to the nose); at() turns them into scene units, 12 to the metre.
const EAR = -16, BIG = 0.012, HEAD = 0.3, at = (x, y, z) => [x * BIG, HEAD + y * BIG, (z - EAR) * BIG];

/** What is left of a closed net without its quarter x > 0, z > EAR, and the two faces of the cut. */
function quarter(P, N, I) {
  const half = sliceNet(P, N, I, 'x', 0, -1), back = sliceNet(P, N, I, 'z', EAR, -1);
  return { rest: [back, sliceNet(half.P, half.N, half.I, 'z', EAR, 1)], x: sliceNet(half.cap.P, null, half.cap.I, 'z', EAR, 1), z: sliceNet(back.cap.P, null, back.cap.I, 'x', 0, 1) };
}
/** Joins an open rim (edges that belong to one triangle only) to its middle, so that a cut finds a closed outline. */
function plugged(P, I) {
  const rim = new Map(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + ((k + 1) % 3)], key = Math.min(a, b) * 1e6 + Math.max(a, b); if (!rim.delete(key)) rim.set(key, [a, b]); }
  const m = [0, 0, 0], e = [...rim.values()]; for (const [a] of e) for (let k = 0; k < 3; k++) m[k] += P[a * 3 + k] / e.length;
  return { P: Float32Array.from([...P, ...m]), I: [...I, ...e.flatMap(([a, b]) => [b, a, P.length / 3])] };
}
/** One geometry from pieces { P, N, I, C: corner colours or one colour }, millimetres to scene units. */
function joined(THREE, pieces, lift = [0, 0, 0]) {
  const P = [], N = [], C = [], I = []; let n = 0;
  for (const g of pieces) { const q = g.P.length / 3; for (let i = 0; i < q; i++) { const [x, y, z] = at(g.P[i * 3], g.P[i * 3 + 1], g.P[i * 3 + 2]), d = g.up || 0; P.push(x + lift[0] * d, y, z + lift[2] * d); if (g.N) N.push(g.N[i * 3], g.N[i * 3 + 1], g.N[i * 3 + 2]); else N.push(lift[0] ? 1 : 0, 0, lift[0] ? 0 : 1); if (g.C?.isColor) C.push(g.C.r, g.C.g, g.C.b); else C.push(g.C[i * 3], g.C[i * 3 + 1], g.C[i * 3 + 2]); } for (const i of g.I) I.push(i + n); n += q; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}

// Scans that fill the two cut faces, and where they sit in this head: organ, how to place a point, { part: colour }, lowest first.
const inSkull = (x, y, z) => [x * 0.88, (y - 1636) * 0.94 + 225, (z - 87) * 0.88 - 10], CORTEX = '#d3a08f', CORE = '#b57f70', GRISTLE = '#e4e2d4';
const SCAN = [
  ['skull', inSkull, { cranium: '#efe3c6', face: '#efe3c6' }],
  ['brain', inSkull, { whiteMatter: '#f3e8da', frontal: CORTEX, motor: CORTEX, touch: CORTEX, parietal: CORTEX, temporal: CORTEX, occipital: CORTEX, limbic: '#cb9786', insula: CORTEX, cerebellum: '#c08674', brainStem: '#ecd8bd', corpusCallosum: '#fbf3e6', thalamus: CORE, basalGanglia: CORE, hippocampus: CORE, ventricles: '#8fb9cb' }],
  ['skull', inSkull, { jaw: '#efe3c6', upperTeeth: '#fbf8ef', lowerTeeth: '#fbf8ef' }],
  ['larynx', (x, y, z) => [x * 0.88, (y - 1636) * 0.94 + 225, (z - 187) * 0.8 + 19], { thyroid: GRISTLE, cricoid: GRISTLE, epiglottis: '#f0e6d4' }],
];

function voice(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), T = THREE.TSL, EY = at(0, 109, 0)[1]; root.add(s.ground(-1.12), s.cyl(0.98, 0.2, 'darkwood', { at: [0, -1.02, -0.05] }), s.cyl(0.9, 0.03, 'gold', { at: [0, -0.905, -0.05] }));
  // Skin, hair and eyes of the shared figure, cut open. That is some work, so it waits until this scene is shown.
  const flesh = s.mat('#ffffff', { vertexColors: true, rough: 0.55, key: 'cut' }).clone(), grain = T.positionGeometry; if (!s.low) flesh.colorNode = T.materialColor.mul(T.mx_noise_float(grain.mul(7)).mul(0.1).add(T.mx_noise_float(grain.mul(38)).mul(0.07)).add(1));
  const faces = { x: [], z: [] }, face = (q, C, up) => { for (const k of ['x', 'z']) if (q[k].I.length) faces[k].push({ ...q[k], C, up }); };
  const cutFace = (list, k) => { const m = s.mesh(joined(THREE, list, k === 'x' ? [0.0026, 0, 0] : [0, 0, 0.0026]), flesh, { cast: false }); m.material.side = THREE.DoubleSide; root.add(m); return m; };
  const openHead = () => { person(s, { h: 1.7 }).joints.head.children.forEach((m, k) => {
    if (!m.isMesh) return; const g = m.geometry, n = g.attributes.position.count, P = Float32Array.from(g.attributes.position.array, (v, i) => (v - (i % 3 === 1 ? 1.5 : 0)) * 1000), N = g.attributes.normal.array, C = g.attributes.color.array; let I = [...g.index.array]; const rest = [];
    if (!k) { // the left ear stays whole: its corners come just before those of the right one
      let b = n, a; while (P[b * 3 - 3] < 0) b--; a = b; while (P[a * 3 - 3] > 50) a--; const own = (i) => i >= a && i < b; rest.push({ P, N, C, I: I.filter((_, i) => own(I[i - (i % 3)])) }); I = I.filter((_, i, all) => !own(all[i - (i % 3)]));
    }
    const skin = quarter(P, N, I), dye = quarter(P, C, I); skin.rest.forEach((q, i) => rest.push({ ...q, C: dye.rest[i].N })); root.add(s.mesh(joined(THREE, rest), m.material));
    if (k < 2) { const full = plugged(P, I), q = quarter(full.P, null, full.I); face(q, k ? s.tone('brown').multiplyScalar(0.8) : new THREE.Color('#cf8877'), k ? -3 : 0); }
  });
  cutFace(faces.x, 'x'); cutFace(faces.z, 'z'); };
  // Hollows and soft parts, drawn on the cut in front of the skull. On the middle of the face [z, y]: nose, mouth and throat, soft palate, tongue; on the side of the ear [x, y].
  const outline = (pts) => new THREE.ShapeGeometry(new THREE.Shape(new THREE.SplineCurve([...pts, pts[0]].map((q) => new THREE.Vector2(q[0] * BIG, q[1] * BIG))).getPoints(90)), 4), HOLLOW = '#5e2f2c', PALATE = '#cf8076';
  const middle = (pts, colour, up) => { const m = s.mesh(outline(pts), colour, { side: 'double', cast: false, rough: 0.5, tex: false }); m.rotation.y = -Math.PI / 2; m.position.set(up, HEAD, -EAR * BIG); root.add(m); }, side = (pts, colour, up) => root.add(s.mesh(outline(pts), colour, { side: 'double', cast: false, rough: 0.5, tex: false, at: [0, HEAD, up] }));
  middle([[91, 76], [86, 90], [70, 108], [45, 117], [18, 112], [3, 100], [-6, 88], [2, 80], [22, 84], [50, 86], [76, 80]], HOLLOW, 0.046); for (const [a, b, y, r] of [[22, 70, 91, 3.4], [22, 64, 100, 3], [28, 56, 108.5, 2.2]]) root.add(s.capsule(r * BIG, (b - a) * BIG, '#c9756c', { at: at(1, y, (a + b) / 2), rot: [Math.PI / 2 - 0.12, 0, 0], cast: false }));
  middle([[90, 51], [80, 57], [66, 71], [44, 79], [20, 80], [6, 76], [-3, 88], [-9, 92], [-11, 60], [-10, 20], [-9, -12], [-5, -32], [-5, -60], [-7, -98], [9, -98], [10, -60], [10, -34], [12, -14], [7, 6], [10, 20], [40, 30], [62, 40], [78, 45]], HOLLOW, 0.044); middle([[30, 79], [12, 74], [2, 62], [-1, 61], [1, 70], [10, 82], [28, 85]], PALATE, 0.05); middle([[60, 58], [52, 67], [38, 71], [22, 67], [10, 55], [5, 38], [6, 22], [14, 14], [30, 18], [46, 28], [57, 42]], '#c9645b', 0.05);
  for (let i = 0; i < 5; i++) root.add(s.capsule(0.022, 0.055, GRISTLE, { at: at(1, -62 - i * 8.5, 12.5), cast: false })); // rings of the windpipe
  for (let i = 0; i < 7; i++) { const y = 56 - i * 21; side([[-2, y + 8], [10, y + 8], [14, y + 4], [24, y + 2], [24, y - 3], [13, y - 5], [10, y - 8], [-2, y - 8]], 'bone', 0.03); side([[-2, y - 9], [10, y - 9], [11, y - 11], [10, y - 13], [-2, y - 13]], 'ice', 0.03); }
  // Outer ear canal, eardrum, the three little bones and the snail of the inner ear.
  side([[84, 118], [78, 114], [66, 114.5], [56, 113], [52, 113], [51, 103], [57, 102.5], [67, 104], [78, 101], [84, 97]], HOLLOW, 0.062); side([[50, 116], [44, 117], [41, 108], [44, 101], [50, 102]], HOLLOW, 0.062); root.add(s.cyl(0.075, 0.016, 'white', { at: at(50.5, 107.5, -10), rot: [0, 0, Math.PI / 2 + 0.2] }), s.capsule(0.016, 0.07, 'bone', { at: at(48.5, 111, -10), rot: [0, 0, 0.5] }), s.capsule(0.014, 0.05, 'bone', { at: at(46, 110, -10), rot: [0, 0, -0.5] }), s.capsule(0.01, 0.045, 'bone', { at: at(43.5, 108, -10), rot: [0, 0, 1.5] }));
  const spiral = Array.from({ length: 60 }, (_, i) => { const a = i * 0.27, r = 0.135 - i * 0.002; return [0.38 + Math.cos(a) * r, EY + Math.sin(a) * r, 0.09 + i * 0.0016]; }), snail = s.group(s.tube(spiral, 0.03, 'violet', { glow: 0.3, seg: 160 }), ...[[1.2, 0], [0.2, 1.2], [1.2, 1.4]].map(([a, b], i) => s.ring(0.075, 0.017, 'violet', { at: [0.43 + i * 0.025, EY + 0.16, 0.09], rot: [a, b, 0], glow: 0.3, arc: 4.6, cast: false }))); root.add(snail);
  const folds = [0.17, 0.295].map((z) => { const m = s.capsule(0.04, 0.05, 'yellow', { rot: [Math.PI / 2, 0, 0], at: [0.06, at(0, -34, 0)[1], z], glow: 0.25 }); root.add(m); return m; });
  // Real skull, brain and larynx, cut along the same planes. They come from files when this scene is first shown.
  let asked = false; const fill = async () => {
    const found = { x: [], z: [] }; let up = 1;
    for (const [name, place, tones] of SCAN) { const net = await organNet(name), [k, ...t] = net.info.body; for (const [part, tone] of Object.entries(tones)) { const { P, I } = net.parts[part], Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) Q.set(place(P[i] * k + t[0], P[i + 1] * k + t[1], P[i + 2] * k + t[2]), i); const q = quarter(Q, null, I), C = new THREE.Color(tone); for (const j of ['x', 'z']) if (q[j].I.length) found[j].push({ ...q[j], C, up }); up++; } }
    for (const j of ['x', 'z']) cutFace(found[j], j); s.lab.redraw();
  };
  // Hands with the first finger stretched out, for closing the ears.
  const fingers = s.group(...[1, -1].map((k) => { const h = hand(s, { size: 2.3 }); h.curl(1); const point = h.children.filter((c) => c.isGroup)[3]; point.rotation.x = 0; point.children[point.children.length - 1].rotation.x = 0; h.rotation.z = -Math.PI / 2; h.position.set(2.94, EY + 0.42, 0.06); const arm = s.group(h, s.loft([{ at: [2.85, EY + 0.42, 0.06], r: [0.31, 0.3] }, { at: [3.6, EY + 0.3, 0.04], r: [0.42, 0.4] }, { at: [4.4, EY + 0.1, 0], r: [0.5, 0.48] }], 'accent', { tex: 'fabric', closed: [false, true], side: 'double' })); arm.scale.x = k; return arm; })); root.add(fingers);
  const phone = s.group(handset(s, { h: 1.35, on: 0.5 }), s.box(0.5, 0.12, 0.2, 'black', { at: [0, -0.02, 0] }), s.cyl(0.035, 1.55, 'steel', { at: [0, -0.8, 0] }), s.cyl(0.36, 0.06, 'steel', { at: [0, -1.57, 0] })); phone.position.set(-0.75, 0.48, 3.2); phone.rotation.y = Math.PI - 1.05; root.add(phone); const bars = Array.from({ length: 7 }, (_, i) => { const b = s.box(0.042, 1, 0.015, 'deep', { at: [0.21 - i * 0.07, 0.68, 0.05], cast: false }); phone.add(b); return b; });
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  const PATH = { throat: curve([[0.09, -0.08, 0.2], [0.09, 0.4, 0.15], [0.1, 0.95, 0.2], [0.1, 1.2, 0.45], [0.1, 1.1, 0.95], [0.1, 0.91, 1.25]]), out: curve([[0.08, 0.91, 1.28], [0.55, 0.93, 1.9], [1.3, 1.12, 1.8], [1.72, 1.42, 1.05], [1.5, EY, 0.25], [1.05, EY + 0.01, 0.1], [0.64, EY - 0.01, 0.1]]), mic: curve([[0, 0.91, 1.3], [-0.2, 0.96, 1.9], [-0.68, 1.08, 3.08]]), bone: curve([[0.1, -0.05, 0.2], [0.18, 0.3, 0.12], [0.38, 0.66, 0.11], [0.58, 1.05, 0.11], [0.6, 1.34, 0.12], [0.44, 1.52, 0.13]]), play: curve([[-0.6, 1.15, 3.05], [0.6, 1.2, 2.5], [1.55, 1.35, 1.5], [1.65, 1.55, 0.5], [1.05, EY + 0.01, 0.1], [0.64, EY - 0.01, 0.1]]) };
  const kinds = Object.keys(PATH), each = 44, dots = s.many('ball', kinds.length * each, 'white', { r: 0.045, seg: 10, cast: false }); root.add(dots.mesh); const colour = { throat: s.tone('blue'), out: s.tone('blue'), mic: s.tone('blue'), play: s.tone('blue'), bone: s.tone('orange') }, seed = Array.from({ length: kinds.length * each }, () => [rand.range(-1, 1), rand.range(-1, 1)]), v3 = new THREE.Vector3();
  let clock = 0, flow = { throat: 0, out: 0, mic: 0, play: 0, bone: 0 };
  s.anchor('snail', () => root.visible && [0.38, EY, 0.18]); s.anchor('bone', () => root.visible && [0.5, 0.88, 0.14]); s.anchor('air', () => root.visible && [1.66, 1.45, 0.75]); s.anchor('mouth', () => root.visible && [0.05, 0.91, 1.25]); s.anchor('folds', () => root.visible && [0.1, -0.1, 0.24]); s.anchor('phone', () => root.visible && [-0.6, 1.25, 3.1]);
  const level = (i) => { const live = p.listen === 'live'; return { air: AIR[i] * (p.plug ? 0.1 : 1), bone: live ? BONE[i] * (p.plug ? 1.15 : 1) : 0 }; };
  return {
    root, start() { clock = 1; if (!asked) { asked = true; openHead(); fill().catch(() => {}); } }, // without the files the cut stays plain
    update(dt, t) {
      const live = p.listen === 'live', talk = 0.75 + 0.25 * Math.sin(t * 2.3), want = { throat: live ? 1 : 0, out: live ? 1 : 0, mic: live ? 1 : 0, play: live ? 0 : 1, bone: live ? 1 : 0 }; fingers.visible = p.plug; folds.forEach((m, i) => { m.position.z = (i ? 0.29 : 0.175) + (live ? 0.018 * Math.sin(t * 26) * (i ? 1 : -1) : 0); }); snail.position.x = 0.006 * Math.sin(t * 24) * (live || !p.plug ? 1 : 0.1);
      bars.forEach((b, i) => { b.scale.y = 0.08 + 0.5 * AIR[i] * talk * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.7)); });
      kinds.forEach((k, a) => { flow[k] += (want[k] - flow[k]) * Math.min(1, dt * 4); const L = PATH[k].getLength(), swift = 1.15 / L; for (let i = 0; i < each; i++) { const q = a * each + i, group = Math.floor(i / 4), u = (((group / (each / 4)) + t * swift + (i % 4) * 0.004) % 1 + 1) % 1; if (flow[k] < 0.05 || (p.plug && (k === 'out' || k === 'play') && u > 0.84)) { dots.hide(q); continue; } PATH[k].getPointAt(u, v3); const w = (k === 'throat' ? 0.05 : k === 'bone' ? 0.06 : k === 'mic' ? 0.05 + 0.3 * u : 0.05 + 0.32 * Math.sin(Math.min(1, u * 1.12) * Math.PI) ** 0.8); dots.at(q, v3.x + (k === 'bone' ? seed[q][0] * w * 0.7 : 0) + (k === 'mic' ? seed[q][0] * w : 0), v3.y + seed[q][1] * w, v3.z + (k === 'out' || k === 'play' ? seed[q][0] * w * 0.5 : 0) + (k === 'bone' ? 0.03 : 0), flow[k] * (k === 'bone' ? 1.05 : 0.95)); dots.tint(q, colour[k]); } }); dots.done();
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', live ? 'You talk and hear yourself' : 'You hear your recorded voice'); s.read('b', 'From about 3 m (low) to 4 cm (high)'); s.read('c', p.plug ? (live ? 'Almost only sound through bone' : 'Hardly anything: air alone is blocked') : live ? 'Sound through air and through bone' : 'Sound through air only'); s.read('d', live ? 'Bone adds deep, full tones' : 'The deep tones from the bone are missing');
    },
    chart(ctx, w, h, c) {
      const x0 = 52, y0 = h - 26, H = h - 50, bw = Math.min(44, (w - 80) / 9); BANDS.forEach((f, i) => { const q = level(i), x = x0 + 14 + i * ((w - x0 - 30) / 7), a = q.air * H * 0.52, b = q.bone * H * 0.52; ctx.fillStyle = c.accent; ctx.fillRect(x, y0 - a, bw, a); ctx.fillStyle = c.warn; ctx.fillRect(x, y0 - a - b, bw, b); label(ctx, f < 1000 ? String(f) : `${f / 1000}k`, x + bw / 2, y0 + 13, { color: c.muted, size: 11, align: 'center' }); }); label(ctx, 'Hz', w - 8, y0 + 13, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'through bone', w - 10, 16, { color: c.warn, align: 'right' }); label(ctx, 'through air', w - 110, 16, { color: c.accent, align: 'right' }); label(ctx, 'deep tones', x0 + 10, 16, { color: c.muted, size: 11 });
    },
  };
}
