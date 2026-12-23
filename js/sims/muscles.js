// Muscles at three sizes: an arm where one muscle bends and the other stretches, the sliding filaments
// inside a fibre with their pulling heads, and a bundle of fibres in the week after hard exercise.
import { fmt, clamp, plot, label } from '../kit.js';
import { hand, bloodCell } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';

export default {
  id: 'muscles',
  label: 'A see-through arm lifting a weight: one muscle above the bone shortens while the one below is stretched',
  shadow: 6,
  views: {
    home: { from: [1.9, 4.3, 11.8], at: [0.1, 2.7, 0] },
    elbow: { from: [1, 3.8, 7.4], at: [-0.1, 2.5, 0] },
    fibre: { from: [1.4, 4, 12.6], at: [-0.2, 2.05, 0] },
    head: { from: [2.6, 3, 4.6], at: [1.75, 2.2, 0.3] },
    sore: { from: [1.8, 4.4, 10.4], at: [0, 1.75, 0] },
    tear: { from: [0.9, 3.4, 5.4], at: [-0.35, 1.95, 0.4] },
  },
  params: {
    mode: { label: 'Show', value: 'arm', options: [{ value: 'arm', label: 'Arm', view: 'home' }, { value: 'fibre', label: 'Inside a fibre', view: 'fibre' }, { value: 'sore', label: 'Sore muscle', view: 'sore' }] },
    bend: { label: 'Bend the elbow', min: 0, max: 140, step: 1, value: 40, unit: '°', when: (p) => p.mode === 'arm' },
    load: { label: 'Weight in the hand', min: 0, max: 15, step: 0.5, value: 5, unit: 'kg', when: (p) => p.mode === 'arm' },
    back: { label: 'Triceps connected', value: true, when: (p) => p.mode === 'arm' },
    signal: { label: 'Nerve signal', value: false, when: (p) => p.mode === 'fibre' },
    fuel: { label: 'Fuel (ATP)', value: true, when: (p) => p.mode === 'fibre' },
    day: { label: 'Days since exercise', min: 0, max: 7, step: 0.1, value: 0, when: (p) => p.mode === 'sore', format: (v) => (v < 0.05 ? 'just finished' : `${v.toFixed(1)} days`) },
    kind: { label: 'What you did', value: 'down', options: [{ value: 'down', label: 'Walked downhill' }, { value: 'up', label: 'Walked uphill' }], when: (p) => p.mode === 'sore' },
    before: { label: 'Did the same last week', value: false, when: (p) => p.mode === 'sore' },
  },
  actions: { curl: { label: 'Bend and stretch', primary: true }, twitch: 'One nerve signal', week: 'Play the week', reset: 'Reset' },
  readouts: { a: 'Now', b: { arm: 'Pull', fibre: 'Pull', sore: 'Strength' }, c: { arm: 'Length', fibre: 'Length', sore: 'Lactate' }, d: { arm: 'What it means', fibre: 'Fuel', sore: 'What it means' } },
  chart: { height: 130, label: 'Force, length or soreness over time' },
  notes: {
    biceps: { title: 'Biceps', text: 'It pulls the forearm up. It is fixed very close to the elbow, so it must pull far harder than the weight.' },
    triceps: { title: 'Triceps', text: 'It pulls on the tip of the elbow behind the joint and straightens the arm. A muscle can only pull, so you need both.' },
    heads: { title: 'Pulling heads', text: 'Each little head grips the thin strand, swings, lets go and grips again, several times a second.' },
    fibre: { title: 'One muscle fibre', text: 'A single long cell. Its stripes are thousands of tiny pulling units, one behind the other.' },
  },
  anchors: ['elbow', 'weight', 'thin', 'calcium', 'end', 'tear', 'guard', 'ending', 'mended'],

  build(s) {
    s.ground(0);
    const scenes = { arm: arm(s), fibre: fibre(s), sore: sore(s) }, { p } = s, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, day: (v) => scenes.sore.jump(v) },
      act: { curl() { go('arm'); scenes.arm.curl(); }, twitch() { go('fibre'); scenes.fibre.twitch(); }, week() { go('sore'); scenes.sore.play(); }, reset() { scenes[p.mode].reset(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Turns a skin into tinted glass: clear where you look straight through it, denser towards its edges. */
const clear = (m, rim, opacity) => { m.material = m.material.clone(); Object.assign(m.material, { side: 0, transparent: true, depthWrite: false, opacity }); rimmed(m.material, rim); m.castShadow = m.receiveShadow = false; return m; };
/** Fine fibres in a material of its own: k = how often the pattern repeats along x, y and z. */
const fibres = (s, m, k, amp = 0.2) => { m.material = m.material.clone(); if (!s.low) { const X = s.TSL; m.material.colorNode = X.materialColor.mul(X.mx_noise_float(X.positionGeometry.mul(X.vec3(...k))).mul(amp).add(X.mx_noise_float(X.positionGeometry.mul(X.vec3(...k.map((q) => q * 2.7)))).mul(amp * 0.5)).add(1)); } return m; };
const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

/** Joins shapes into one, so that a crowd can use it. */
function joined(s, list) {
  const P = [], N = [], I = [];
  for (const g of list) { const base = P.length / 3, n = g.attributes.position.count; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0, c = g.index ? g.index.count : n; i < c; i++) I.push(base + (g.index ? g.index.getX(i) : i)); }
  const q = new s.THREE.BufferGeometry(); q.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new s.THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
  return q;
}
/** A thin strand: two strings of beads wound round each other, along x. */
const beads = (s, l) => { const n = s.low ? 12 : 22, one = new s.THREE.SphereGeometry(0.036, s.low ? 6 : 10, s.low ? 4 : 7); return joined(s, Array.from({ length: n * 2 }, (_, i) => { const k = i % 2 ? Math.PI : 0, x = Math.floor(i / 2) / (n - 1), a = x * 9 + k; return one.clone().translate((x - 0.5) * (l - 0.07), Math.cos(a) * 0.024, Math.sin(a) * 0.024); })); };

// ---------- 1. the arm ----------

function arm(s) {
  const { p, THREE: T } = s, { root, take } = own(s), E = [0.4, 2.35], S = [-2.9, 2.35], up = new T.Vector3(0, 1, 0), v = new T.Vector3(), q = new T.Quaternion();
  // One unit is ten centimetres. The upper arm rests on a cushion; the forearm turns about the elbow.
  // The bench: a leather pad on a steel frame, on a gym mat.
  take(s.box(8.4, 0.07, 4.6, '#6f7376', { r: 0.03, tex: 'leather', texSize: 1.4, at: [0.3, 0.035, 0] }));
  take(s.box(3.1, 0.34, 1.8, 'physics', { r: 0.14, tex: 'leather', at: [-1.75, 1.33, 0] })); take(s.box(2.9, 0.08, 1.6, 'darkwood', { at: [-1.75, 1.13, 0] })); for (const z of [-0.905, 0.905]) take(s.tube([[-3.22, 1.33, z * 0.98], [-1.75, 1.33, z], [-0.28, 1.33, z * 0.98]], 0.014, 'deep', { cast: false }));
  for (const x of [-2.8, -0.7]) { take(s.box(0.16, 1.02, 0.16, 'iron', { at: [x, 0.6, 0] })); take(s.box(0.2, 0.12, 2.1, 'iron', { at: [x, 0.13, 0] })); for (const z of [-1.05, 1.05]) take(s.box(0.26, 0.16, 0.12, 'black', { r: 0.03, at: [x, 0.14, z] })); } take(s.box(2.1, 0.12, 0.12, 'iron', { at: [-1.75, 0.5, 0] }));
  // Upper arm bone with its round head, and the two forearm bones: the ulna hooks round the joint, the radius lies on the thumb's side.
  const hum = take(s.sculpt([{ limb: [[0, 0.25, 0], [0, 2.7, 0]], r: [0.155, 0.13] }, { ball: [0.05, 0.02, -0.08], r: 0.27 }, { ball: [-0.12, 0.14, 0.13], r: 0.15 }, { ball: [-0.05, 1.25, 0.08], r: [0.1, 0.3, 0.1] }, { limb: [[0, 2.55, 0], [0, 3.08, 0]], r: [0.13, 0.17], flat: [0.75, 1, 1.5], melt: 0.15 }, { ball: [0, 3.08, 0.3], r: 0.12 }, { ball: [0, 3.06, -0.32], r: 0.13 }, { limb: [[0, 3.3, -0.2], [0, 3.3, -0.02]], r: [0.17, 0.145], melt: 0.05 }, { ball: [0, 3.29, 0.17], r: 0.165, melt: 0.05 }], 'bone', { cell: 0.045, melt: 0.1, tex: 'bone' })); hum.position.set(S[0], S[1], 0); hum.rotation.z = -Math.PI / 2;
  const fore = take(s.group()); fore.position.set(E[0], E[1], 0);
  fore.add(s.sculpt([{ limb: [[0.2, 0.12, -0.09], [0.15, -0.19, -0.09]], r: [0.13, 0.13] }, { ball: [-0.13, 0.27, -0.09], r: 0.1 }, { limb: [[0.09, 0.32, -0.1], [0.02, 2.2, -0.13]], r: [0.14, 0.065] }, { ball: [0.02, 2.3, -0.13], r: 0.085 }, { limb: [[0, 0, -0.35], [0, 0, 0.2]], r: 0.175, cut: true, melt: 0.02 }], 'bone', { cell: 0.036, melt: 0.09, tex: 'bone' }),
    s.sculpt([{ ball: [0, 0.27, 0.16], r: [0.135, 0.075, 0.135], melt: 0.02 }, { limb: [[0, 0.27, 0.16], [0, 0.55, 0.15]], r: [0.085, 0.085] }, { ball: [-0.08, 0.5, 0.12], r: [0.07, 0.11, 0.07] }, { limb: [[0, 0.55, 0.15], [0.02, 1.4, 0.21]], r: [0.08, 0.09] }, { limb: [[0.02, 1.4, 0.21], [0, 2.1, 0.09]], r: [0.09, 0.11] }, { ball: [0, 2.3, 0.06], r: [0.11, 0.12, 0.15] }], 'bone', { cell: 0.036, melt: 0.08, tex: 'bone' }));
  const flesh = (rings, name = 'skin') => clear(s.loft(rings.map(([at, r]) => ({ at, r })), name, { seg: 44, cast: false }), 0.6, 0.12);
  take(flesh([[[-3.72, 2.35, 0], [0.42, 0.42]], [[-3.6, 2.35, 0], [0.72, 0.72]], [[-3.3, 2.36, 0], [0.88, 0.86]], [[-2.7, 2.38, 0], [0.9, 0.84]], [[-1.9, 2.38, 0], [0.86, 0.78]], [[-1, 2.35, 0], [0.76, 0.72]], [[-0.3, 2.33, 0], [0.62, 0.62]], [[0.2, 2.33, 0], [0.54, 0.58]], [[0.6, 2.35, 0], [0.4, 0.48]], [[0.8, 2.36, 0], [0.14, 0.2]]]));
  fore.add(flesh([[[0, -0.42, 0], [0.12, 0.18]], [[0, -0.32, 0], [0.32, 0.4]], [[0, 0, 0], [0.46, 0.52]], [[-0.03, 0.5, 0.02], [0.5, 0.6]], [[-0.02, 1, 0.02], [0.45, 0.56]], [[0, 1.7, 0.01], [0.33, 0.42]], [[0, 2.3, 0], [0.24, 0.32]], [[0, 2.66, 0], [0.22, 0.3]]]));
  const fist = hand(s, { size: 1.95 }); fist.curl(0.93); fist.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, -1, 0), new T.Vector3(1, 0, 0))); fist.position.set(0, 2.5, 0); fore.add(fist);
  // A dumbbell: a ribbed bar, two turned iron weights whose size follows the load, and collars that hold them.
  const plate = s.lathe([[0, -0.13], [0.3, -0.13], [0.34, -0.1], [0.74, -0.1], [0.8, -0.13], [0.93, -0.13], [1, -0.08], [1, 0.08], [0.93, 0.13], [0.8, 0.13], [0.74, 0.1], [0.34, 0.1], [0.3, 0.13], [0, 0.13]], 'black', { rough: 0.45, metal: 0.4, seg: 56 }).geometry;
  const bell = s.group(s.cyl(0.075, 1.72, 'steel', { rot: [Math.PI / 2, 0, 0] })), discs = [-0.72, 0.72].map((z) => { const d = s.mesh(plate, 'black', { rough: 0.45, metal: 0.4, side: 'double', rot: [Math.PI / 2, 0, 0], at: [0, 0, z] }); bell.add(d); return d; }); for (const z of [-0.88, -0.56, 0.56, 0.88]) bell.add(s.cyl(0.12, 0.05, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, z] })); bell.position.set(-0.27, 3.12, 0); fore.add(bell);
  // A muscle: a spindle of one unit length, stretched between two tendons; it keeps its volume.
  const spindle = (z) => { const m = fibres(s, s.loft([[0, 0.05], [0.04, 0.1], [0.1, 0.17], [0.2, 0.28], [0.32, 0.38], [0.45, 0.42], [0.58, 0.405], [0.7, 0.34], [0.82, 0.24], [0.91, 0.15], [0.97, 0.085], [1, 0.05]].map(([y, R]) => ({ at: [0, y, 0], r: [R * 0.96, R * 1.12] })), 'muscle', { seg: 40, steps: 4, rough: 0.42 }), [17, 0.9, 17], 0.3), cord = (lo, hi) => fibres(s, s.lathe([[lo, -0.5], [(lo + hi) / 2 - 0.01, 0], [hi, 0.5]], '#efe7d6', { seg: 18, rough: 0.4 }), [40, 1, 40], 0.12), a = cord(0.05, 0.095), b = cord(0.095, 0.05); root.add(m, a, b); return (P, Q, t1, t2, pull) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, belly = L - t1 - t2, k = Math.sqrt(1.9 / belly) * 0.92; q.setFromUnitVectors(up, v.set(ux, uy, 0)); m.quaternion.copy(q); m.position.set(P[0] + ux * t1, P[1] + uy * t1, z); m.scale.set(k, belly, k); m.material.color.copy(s.tone('muscle')).lerp(s.tone('red'), pull * 0.7); for (const [c, x0, l] of [[a, 0, t1 + 0.12], [b, t1 + belly - 0.12, t2 + 0.12]]) { c.quaternion.copy(q); c.position.set(P[0] + ux * (x0 + l / 2), P[1] + uy * (x0 + l / 2), z); c.scale.set(1, l, 1); } return { L: belly, mid: [P[0] + ux * (t1 + belly * 0.5), P[1] + uy * (t1 + belly * 0.5)], n: [-uy, ux] }; }; };
  const bi = spindle(0), tri = spindle(0); let B = { mid: [0, 3], L: 1, n: [0, 1] }, Tr = { mid: [0, 1.8], L: 1, n: [0, 1] };
  s.label('biceps', () => root.visible && [B.mid[0], B.mid[1] + 0.62, 0], { side: 'top' }); s.label('triceps', () => root.visible && [Tr.mid[0] - 0.4, Tr.mid[1] - 0.35, 0.5], { side: 'bottom' });
  let phi = 0.7, busy = 0, clock = 0, hist = [], time = 0, out = {};
  const tip = (r, o = 0) => [E[0] + r * Math.cos(phi) - o * Math.sin(phi), E[1] + r * Math.sin(phi) + o * Math.cos(phi)];
  s.anchor('biceps', () => root.visible && [B.mid[0], B.mid[1] + 0.2, 0.35]); s.anchor('triceps', () => root.visible && [Tr.mid[0], Tr.mid[1] - 0.05, 0.4]); s.anchor('elbow', () => root.visible && [...tip(0.45, 0.12), 0.25]); s.anchor('weight', () => root.visible && [...tip(3.1, 0.3), 0.85]);
  return {
    root, curl() { busy = 0.001; }, reset() { busy = 0; hist = []; s.set('bend', 40); s.set('load', 5); s.set('back', true); },
    update(dt) {
      time += dt; if (busy > 0) { busy += dt / 6; if (busy >= 1) busy = 0; s.set('bend', Math.round(busy ? 5 + 130 * Math.sin(busy * Math.PI) ** 2 : 5)); }
      const want = (p.bend * Math.PI) / 180, old = phi, stuck = !p.back && want < phi && phi > Math.PI / 2; if (!stuck) phi += (want - phi) * Math.min(1, dt * 4);
      fore.rotation.z = phi - Math.PI / 2; const k = 0.15 + Math.cbrt(p.load) * 0.1; discs.forEach((d) => d.scale.set(k, 1, k)); bell.visible = p.load > 0;
      const tone = p.back ? 1 : 0, torque = 9.81 * (p.load * 0.31 + 1.5 * 0.14) * Math.cos(phi), arm1 = 0.02 + 0.026 * Math.sin(clamp(phi, 0, 2.4) * 0.95 + 0.15), arm2 = 0.022;
      const Fb = torque > 0 ? torque / arm1 : 0, Ft = torque < 0 && tone ? -torque / arm2 : 0, move = (phi - old) / Math.max(dt, 1e-3); out = { Fb, Ft };
      B = bi([S[0] + 0.1, S[1] + 0.42], tip(0.45, 0.1), 0.35, 0.5, clamp(Fb / 900 + 0.1, 0, 1)); Tr = tri([S[0] + 0.3, S[1] - 0.42], tone ? tip(-0.26, -0.12) : [0.05, E[1] - 0.55], 0.25, 0.75, tone * clamp(Ft / 900 + (move < -0.05 ? 0.35 : 0), 0, 1));
      if (!hist.length || time - hist[hist.length - 1][0] > 0.05) hist.push([time, Fb, Ft]); while (hist.length && time - hist[0][0] > 12) hist.shift();
      if ((clock += dt) < 0.12) return; clock = 0; const kgf = Fb / 9.81;
      s.read('a', stuck ? 'Stuck: nothing pulls the arm straight' : `Elbow bent by ${fmt((phi * 180) / Math.PI)}°`); s.read('b', Fb > 5 ? `Biceps ${fmt(Math.round(Fb / 10) * 10)} newtons` : Ft > 5 ? `Triceps ${fmt(Math.round(Ft / 10) * 10)} newtons` : 'Almost nothing needed'); s.read('c', `Biceps ${fmt(B.L * 10)} cm, triceps ${fmt(Tr.L * 10)} cm`); s.read('d', Fb > 5 ? (p.load ? `Like holding ${fmt(kgf)} kg, for a ${fmt(p.load, 1)} kg weight` : `Like holding ${fmt(kgf)} kg, for the arm alone`) : Ft > 5 ? 'Past upright: the triceps holds the weight back' : 'The weight now rests over the elbow');
    },
    chart(ctx, w, h, c) { const x = 46, W = w - 62, t0 = Math.max(0, time - 12), hi = 1600; plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: 12, ymin: 0, ymax: hi, c, grid: 2, series: [{ data: hist.map((a) => [a[0] - t0, Math.min(hi, a[1])]), color: c.hot, width: 2.2 }, { data: hist.map((a) => [a[0] - t0, Math.min(hi, a[2])]), color: c.physics, width: 2.2 }] }); label(ctx, 'pull of the biceps', x + 6, 22, { color: c.hot, size: 12 }); label(ctx, 'pull of the triceps', x + 6, 37, { color: c.physics, size: 12 }); label(ctx, '1600 N', x - 4, 16, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'the last 12 seconds', x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); },
  };
}

// ---------- 2. sliding filaments ----------

function fibre(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(8), Y = 2, SAR = 3, L0 = 3.7, THICK = 2.3, THIN = 1.48, Rz = 0.95;
  // Three pulling units in a row. x runs along the fibre; every unit shortens by the same amount.
  const X = T.CylinderGeometry, zd = Array.from({ length: SAR + 1 }, () => clear(take(s.cyl(Rz + 0.1, 0.09, 'accent', { rot: [0, 0, Math.PI / 2], cast: false })), 0.6, 0.42));
  const tk = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.0472) * 0.62, Math.sin(i * 1.0472) * 0.62])], tn = Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.0472 + 0.5236) * 0.36, Math.sin(i * 1.0472 + 0.5236) * 0.36]).concat(Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.0472 + 0.5236) * 0.9, Math.sin(i * 1.0472 + 0.5236) * 0.9]));
  const rod = s.loft(Array.from({ length: 47 }, (_, i) => { const x = i / 23 - 1, end = Math.min(1, (1 - Math.abs(x)) * 9 + 0.35); return { at: [(x * THICK) / 2, 0, 0], r: 0.085 * end * (1 + 0.07 * Math.sin(i * 2.1)) }; }), 'violet', { seg: 14, steps: 1 }).geometry, thick = take(s.many(rod, SAR * 7, 'violet', { cast: true, rough: 0.5 })), thin = take(s.many(beads(s, THIN), SAR * 24, 'orange', { cast: false, rough: 0.5 }));
  // Heads: base on a thick strand, tip near a thin one. u is how far the tip has swung along the fibre.
  const H = []; for (let k = 0; k < SAR; k++) for (let i = 0; i < 7; i++) for (const side of [-1, 1]) for (let j = 0; j < 7; j++) { const [ty, tz] = tk[i]; let best = null; const near = tn.map((q) => [Math.hypot(q[0] - ty, q[1] - tz), q]).filter((q) => q[0] < 0.5); best = near[(j * 5 + i) % near.length][1]; H.push({ k, side, x: 0.22 + j * 0.13, ty, tz, ny: best[0], nz: best[1], on: false, u: 0.1, wait: rand() * 1.2, age: 0 }); }
  const N = H.length, heads = take(s.many(s.lathe([[0, 0], [0.02, 0.005], [0.02, 0.1], [0.036, 0.14], [0.055, 0.18], [0.058, 0.225], [0.042, 0.265], [0, 0.28]], 'violet', { seg: 14 }).geometry, N, 'violet', { cast: false, rough: 0.5 })), ca = take(s.many('ball', 90, 'yellow', { r: 0.05, cast: false })), C = Array.from({ length: 90 }, () => ({ x: rand.range(-1, 1), a: rand() * 6.28, r: rand.range(0.1, 0.95), h: rand() }));
  take(s.tube([[-6.3, Y + 1.75, -0.4], [-3, Y + 1.55, 0], [0, Y + 1.42, 0.1], [3, Y + 1.5, 0]], 0.055, 'nerve')); take(s.sculpt([{ limb: [[2.9, Y + 1.49, 0], [3.2, Y + 1.42, 0]], r: [0.06, 0.1] }, ...[[3.4, 1.33, 0.25], [3.5, 1.36, 0], [3.35, 1.33, -0.25]].map(([x, y, z]) => ({ limb: [[3.15, Y + 1.43, 0], [x, Y + y, z]], r: [0.07, 0.1] }))], 'nerve', { cell: 0.035, melt: 0.06 }));
  for (let i = 0; i < 6; i++) { const g = (x) => [x, Y + (x < -3 ? 1.55 + ((x + 3) / -3.3) * 0.2 : x < 0 ? 1.42 + (x / -3) * 0.13 : 1.42 + (x / 3) * 0.08), x < -3 ? ((x + 3) / 3.3) * 0.4 : 0.05], x0 = -6 + i * 1.42; take(s.loft([[0, 0.055], [0.06, 0.1], [0.5, 0.115], [1.14, 0.1], [1.2, 0.055]].map(([d, q]) => ({ at: g(x0 + d), r: q })), '#efe3b4', { rough: 0.4 })); } // fatty sleeves with gaps
  const pulse = take(s.ball(0.14, 'yellow', { glow: 0.6, cast: false }));
  // The calcium stores: two hollow rings joined by thin side tubes, like a lace cuff round the strands.
  const cuff = s.mesh(joined(s, [-0.17, 0.17].map((x) => new T.TorusGeometry(Rz + 0.28, 0.062, 10, 40).rotateY(Math.PI / 2).translate(x, 0, 0)).concat(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832; return new X(0.026, 0.026, 0.36, 8).rotateZ(Math.PI / 2 + 0.2 * Math.sin(i * 2.7)).translate(0, Math.cos(a) * (Rz + 0.28), Math.sin(a) * (Rz + 0.28)); }))), 'teal').geometry, store = take(s.many(cuff, SAR * 2, 'teal', { opacity: 0.6, cast: false }));
  s.label('nerve', () => root.visible && [-4.6, Y + 1.7, -0.2], { side: 'top', plain: true }); s.label('thick strand', () => root.visible && [unitX(1, 0), Y - 0.65, 0.65], { side: 'bottom' }); s.label('thin strand', () => root.visible && [unitX(2, 1.2), Y - 0.75, 0.6], { side: 'bottom' });
  let short = 0, level = 0, burst = 0, time = 0, used = 0, clock = 0, pull = 0, sig = -1, stay = 0, pick = null; const hist = [];
  const len = () => L0 - 2 * short; function unitX(k, d) { return (k - 1) * len() + d; }
  const up = new T.Vector3(0, 1, 0), v = new T.Vector3(), q = new T.Quaternion(), blue = s.tone('violet'), red = s.tone('red'), dull = s.tone('grey');
  s.anchor('heads', () => root.visible && pick); s.anchor('thin', () => root.visible && [unitX(1, len() / 2 - 0.35), Y + 0.36, 0.2]); s.anchor('calcium', () => root.visible && [unitX(1, 0.5), Y + Rz + 0.25, 0.3]); s.anchor('end', () => root.visible && [unitX(2, len() / 2), Y + 0.5, 0.5]);
  return {
    root, twitch() { burst = 0.55; sig = 0; }, reset() { s.set('signal', false); s.set('fuel', true); short = 0; level = 0; used = 0; hist.length = 0; H.forEach((h) => { h.on = false; }); },
    update(dt, t) {
      time += dt; if (p.signal && (sig < 0 || sig > 1)) sig = 0; if (sig >= 0) { sig += dt * 1.4; if (sig > 1.05 && !p.signal) sig = -1; } burst = Math.max(0, burst - dt);
      const hot = p.signal || burst > 0; level += ((hot ? 1 : 0) - level) * Math.min(1, dt * (hot ? 5 : p.fuel ? 1.8 : 0)); // the pump that clears calcium needs fuel too
      let on = 0, stuck = 0; for (const h of H) if (h.on) { on += 1; if (h.u < -0.11) stuck += 1; }
      pull = clamp(on / (N * 0.33), 0, 1); const room = 0.62 - short; let vel = p.fuel || stuck < 6 ? clamp(pull * 0.22 * (room / 0.62) ** 0.5, 0, 0.22) : 0; if (on < 8) vel = -Math.min(0.28, short * 0.9); if (!p.fuel && on >= 8) vel = Math.min(vel, 0.02); short = clamp(short + vel * dt, 0, 0.62);
      const half = len() / 2; pick = null;
      H.forEach((h, i) => {
        const tipX = h.x + h.u, reach = tipX > half - THIN - 0.04;
        if (h.on) { h.u -= Math.max(vel, 0) * dt + (vel < 0.03 && p.fuel ? dt * 0.1 : 0); h.age += dt; if (p.fuel && (h.u < -0.1 || h.age > 1.3)) { h.on = false; h.wait = 0.35 + rand() * 0.7; h.age = 0; used += 1; } if (!p.fuel && h.u < -0.12) h.u = -0.12; if (level < 0.25 && p.fuel) { h.on = false; h.wait = 0.3 + rand(); } } else { if (level < 0.3) h.wait = Math.max(h.wait, ((i * 7) % 11) / 11); h.wait -= dt; if (p.fuel) h.u += (0.1 - h.u) * Math.min(1, dt * 6); if (h.wait < 0 && level > 0.35 && reach && (p.fuel || h.u > 0.05)) { h.on = true; h.age = 0; } }
        const x = unitX(h.k, h.side * h.x), out = h.on ? 0.97 : 0.62, dy = (h.ny - h.ty) * out, dz = (h.nz - h.tz) * out, d = Math.hypot(dy, dz), L = Math.hypot(d, h.u); q.setFromUnitVectors(up, v.set((h.side * h.u) / L, dy / L, dz / L)); heads.turn(i, x, Y + h.ty + (dy / d) * 0.06, h.tz + (dz / d) * 0.06, [1, L / 0.28, 1], q); heads.tint(i, h.on ? red : p.fuel ? blue : dull); if (h.k === 1 && h.side === 1 && h.tz > 0.2 && h.ty > 0 && h.on && !pick) pick = [x + h.u * 0.5, Y + h.ty + dy * 0.6, h.tz + dz * 0.6 + 0.05];
      });
      if (!pick) pick = [unitX(1, 0.6), Y + 0.45, 0.6]; heads.done(); let a = 0, b = 0;
      for (let k = 0; k < SAR; k++) { for (const [y, z] of tk) thick.at(a++, unitX(k, 0), Y + y, z); for (const side of [-1, 1]) for (const [y, z] of tn) thin.at(b++, unitX(k, side * (half - THIN / 2)), Y + y, z); store.at(k * 2, unitX(k, -half * 0.55), Y, 0); store.at(k * 2 + 1, unitX(k, half * 0.55), Y, 0); } thick.done(); thin.done(); store.done(); zd.forEach((d, i) => { d.position.set((i - SAR / 2) * len(), Y, 0); });
      C.forEach((c, i) => { const r = 1.24 + (c.r * 0.9 - 1.24) * clamp(level * 1.25 - c.h * 0.25, 0, 1), an = c.a + 0.3 * Math.sin(t * 1.2 + i); ca.at(i, c.x * len() * 1.45 + 0.05 * Math.sin(t * 2 + i), Y + Math.cos(an) * r, Math.sin(an) * r); }); ca.done();
      pulse.visible = sig >= 0; if (sig >= 0) { const u = clamp(sig, 0, 1); pulse.position.set(-6.3 + u * 9.3, Y + 1.75 - 0.33 * Math.sin(u * 1.9), -0.4 + 0.45 * u); }
      if (!hist.length || time - hist[hist.length - 1][0] > 0.05) hist.push([time, on >= 8 ? pull : 0, len() / L0]); while (hist.length && time - hist[0][0] > 12) hist.shift();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', !p.fuel && on >= 8 ? 'Locked: no fuel, so no head can let go' : on >= 8 ? (vel > 0.03 ? 'Pulling' : 'Holding: heads keep gripping and letting go') : short > 0.02 ? 'Relaxing: something else stretches it' : 'Relaxed'); s.read('b', `${on} of ${N} heads are holding on`); s.read('c', `One unit: ${fmt((len() / L0) * 2.6, 2)} thousandths of a mm`); s.read('d', `${fmt(used)} units used`);
    },
    chart(ctx, w, h, c) { const x = 46, W = w - 62, t0 = Math.max(0, time - 12); plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: 12, ymin: 0, ymax: 1.25, c, grid: 2, series: [{ data: hist.map((a) => [a[0] - t0, a[2]]), color: c.physics, width: 2.2 }, { data: hist.map((a) => [a[0] - t0, a[1]]), color: c.hot, width: 2.2 }] }); label(ctx, 'length of the fibre', x + 6, 20, { color: c.physics, size: 12 }); label(ctx, 'pull', x + 130, 20, { color: c.hot, size: 12 }); label(ctx, 'the last 12 seconds', x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); },
  };
}

// ---------- 3. the sore week ----------

function sore(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(23), Y = 1.75, L = 8.4, F = [[0, 0.95, 0.5], [-0.95, 0.4, 0.55], [0.95, 0.4, 0.55], [-0.5, -0.65, 0.55], [0.55, -0.65, 0.55], [0, 0.1, 0.4]].map(([z, y, r], i) => ({ z, y: Y + y, r, i })), NB = 56;
  const body = F.map((f) => { const m = take(fibres(s, s.cyl(f.r, L, 'muscle', { rot: [0, 0, Math.PI / 2], at: [0, f.y, f.z], seg: 48, r: 0.05, cast: f.i !== 5 }), [18, 0.7, 18], 0.22)); return m; });
  // At the cut ends you see the bundles of strands inside each fibre.
  const rods = take(s.many(new T.SphereGeometry(1, 12, 8), F.length * 38, '#a83f38', { cast: false })); F.forEach((f) => { for (let i = 0; i < 38; i++) { const side = i < 19 ? -1 : 1, j = i % 19, R = j === 0 ? 0 : j < 7 ? 0.4 : 0.76, a = j < 7 ? j * 1.047 : j * 0.5236; rods.turn(f.i * 38 + i, side * (L / 2 + 0.002), f.y + Math.cos(a) * R * f.r, f.z + Math.sin(a) * R * f.r, [0.03, f.r * 0.165, f.r * 0.165], new T.Quaternion()); } }); rods.done();
  const bands = take(s.many(new T.LatheGeometry([[0.985, -0.04], [1, -0.03], [1.006, 0], [1, 0.03], [0.985, 0.04]].map(([a, b]) => new T.Vector2(a, b)), 40).rotateZ(Math.PI / 2), F.length * NB, 'brick', { side: 'double', cast: false })), spots = [[0, -0.6], [1, 1.5], [2, -2.4], [0, 2.6], [2, 0.9], [1, -1.9]];
  const hurt = (f, x) => { let d = 0; for (const [i, c] of spots) if (i === f) d = Math.max(d, Math.exp(-(((x - c) / 0.5) ** 2))); return d; };
  const way = [[-4.4, Y + 2.15, 0.9], [-2.5, Y + 1.75, 0.8], [-1.2, Y + 1.7, 0.6], [1.5, Y + 1.72, 0.65], [4.4, Y + 1.9, 0.9]]; clear(take(s.tube(way, 0.17, 'blood', { cast: false, seg: 90 })), 0.7, 0.2);
  const flow = new T.CatmullRomCurve3(way.map((v) => new T.Vector3(...v))), reds = take(s.many(bloodCell(s, { r: 0.1 }).geometry, 34, 'blood', { cast: false })), at = new T.Vector3(); s.label('blood vessel', () => root.visible && [3.5, Y + 1.85, 0.8], { side: 'top', plain: true }); s.label('muscle fibres', () => root.visible && [3.4, Y + 0.1, 1.5], { side: 'bottom' });
  const ends = [[-1.35, Y + 1.32, 0.78], [-0.3, Y + 1.42, 0.5], [0.45, Y + 1.36, 0.72]].map((e) => { const m = take(s.ball(0.11, 'nerve', { at: e, cast: false })); m.material = m.material.clone(); return m; }); for (const e of ends) take(s.tube([[-4.4, Y + 1.35, 1.7], [-2.4, Y + 1.25, 1.45], [e.position.x - 0.25, e.position.y + 0.02, e.position.z + 0.2], e.position.toArray()], 0.045, 'nerve')); for (const e of ends) for (const k of [-1, 1]) take(s.tube([[e.position.x - 0.3, e.position.y + 0.03, e.position.z + 0.22], [e.position.x - 0.1, e.position.y + 0.03, e.position.z + 0.16 + k * 0.1], [e.position.x + 0.12, e.position.y - 0.03, e.position.z + 0.08 + k * 0.17]], 0.024, 'nerve', { cast: false })); s.label('nerve endings', () => root.visible && [-2.9, Y + 1.25, 1.55], { side: 'bottom' });
  const G = 26, guard = take(s.many(s.blob(0.17, 'white', { bump: 0.3, seed: 4 }).geometry, G, 'white', { cast: true, rough: 0.5 })), GG = Array.from({ length: G }, (_, i) => { const [f, x] = spots[i % spots.length], a = rand.range(-0.5, 1.1), k = F[f]; return { x0: rand.range(-3.5, 3.5), x: x + rand.range(-0.45, 0.45), y: k.y + Math.cos(a) * (k.r + 0.08), z: k.z + Math.sin(a) * (k.r + 0.08), n: i / G, big: i % 3 > 0 }; });
  const M = 14, mend = take(s.many(new T.CapsuleGeometry(0.075, 0.34, 4, 10).rotateZ(Math.PI / 2), M, 'accent', { cast: false })), MM = Array.from({ length: M }, (_, i) => { const [f, x] = spots[i % spots.length], a = rand.range(-0.3, 1), k = F[f]; return { x: x + rand.range(-0.5, 0.5), y: k.y + Math.cos(a) * (k.r + 0.03), z: k.z + Math.sin(a) * (k.r + 0.03), n: i / M }; }), sour = take(s.many('ball', 60, 'yellow', { r: 0.055, cast: false })), SO = Array.from({ length: 60 }, () => [rand.range(-4, 4), rand.range(-1.1, 1.5), rand.range(0.4, 1.3), rand()]);
  let day = 0, run = false, clock = 0; const size = () => (p.kind === 'down' ? 1 : 0.08) * (p.before ? 0.4 : 1), bump = (d, m, w) => Math.exp(-(((d - m) / w) ** 2)), ache = (d) => size() * (d / 2) ** 2 * Math.exp(2 - d), weak = (d) => size() * 0.4 * Math.exp(-d / 3.2) + 0.12 * Math.exp(-d / 0.05), acid = (d) => Math.exp(-(d * 24) / 0.4), damage = (d) => size() * (d < 1 ? 0.85 + 0.15 * d : bump(d, 1, 3));
  s.anchor('fibre', () => root.visible && [2.2, F[0].y + 0.35, 0.35]); s.anchor('tear', () => root.visible && [0.85, F[2].y + 0.2, 1.48]); s.anchor('guard', () => { const g = GG[4]; return root.visible && [g.x, g.y, g.z + 0.1]; }); s.anchor('ending', () => root.visible && ends[1].position); s.anchor('mended', () => root.visible && [MM[4].x, MM[4].y, MM[4].z + 0.05]);
  const base = s.tone('brick'), pale = s.tone('sand'), nerve = s.tone('nerve'), red = s.tone('red'), col = new T.Color(), q = new T.Quaternion(), e = new T.Euler();
  return {
    root, play() { day = 0; run = true; }, jump(v) { if (Math.abs(v - day) > 0.16) { day = v; run = false; } }, reset() { day = 0; run = false; s.set('day', 0); s.set('kind', 'down'); s.set('before', false); },
    update(dt, t) {
      if (run) { day = Math.min(7, day + dt * 0.5); if (day >= 7) run = false; } if (Math.abs(p.day - day) > 0.1 || (!run && p.day !== day)) s.set('day', day);
      for (let i = 0; i < 34; i++) { flow.getPoint((i / 34 + t * 0.03) % 1, at); reds.turn(i, at.x, at.y + 0.05 * Math.sin(i * 2.1), at.z + 0.05 * Math.cos(i * 3.3), 1, q.setFromEuler(e.set(i + t, i * 2, t * 0.6 + i))); } reds.done();
      const dm = damage(day), sw = size() * bump(day, 2, 1.5), ac = ache(day), growth = clamp((day - 4) / 3, 0, 1) * size(); let n = 0;
      F.forEach((f) => { body[f.i].scale.set(1 + 0.1 * sw + 0.03 * growth, 1, 1 + 0.1 * sw + 0.03 * growth); for (let b = 0; b < NB; b++) { const x = -L / 2 + ((b + 0.5) / NB) * L, h = hurt(f.i, x) * dm, r = (f.r + 0.012) * (1 + 0.1 * sw + 0.03 * growth + h * 0.06), k = Math.sin(b * 12.9 + f.i * 7) * h; q.setFromEuler(e.set(0, k * 0.55, Math.cos(b * 7.7) * h * 0.55)); bands.turn(n, x + k * 0.07, f.y, f.z, [1, r, r], q); bands.tint(n++, col.lerpColors(base, pale, clamp(h * 1.1, 0, 1))); } }); bands.done();
      const call = size() * clamp(day / 0.5, 0, 1) * (day < 2.5 ? 1 : Math.exp(-(((day - 2.5) / 1.5) ** 2))); GG.forEach((g, i) => { const u = clamp((call * 1.6 - g.n) * 2.5, 0, 1), w = 0.05 * Math.sin(t * 1.6 + i * 2); if (call * 1.6 < g.n) { guard.hide(i); return; } guard.at(i, g.x0 + (g.x - g.x0) * u + w, Y + 1.75 + (g.y - Y - 1.75) * u + Math.sin(u * 3.14) * 0.25, 0.75 + (g.z - 0.75) * u + 0.1 * Math.sin(u * 3.14), g.big ? 1.1 : 0.75); guard.tint(i, g.big ? 'violet' : 'white'); }); guard.done();
      const fix = size() * bump(day, 4.6, 2.1); MM.forEach((m, i) => { const k = clamp((fix * 1.5 - m.n) * 3, 0, 1) * (day > 1.2 ? 1 : 0); if (k > 0) mend.at(i, m.x, m.y, m.z, k); else mend.hide(i); }); mend.done(); const a = acid(day); SO.forEach((o, i) => { if (o[3] < a) sour.at(i, o[0], Y + o[1] + 0.05 * Math.sin(t * 2 + i), o[2]); else sour.hide(i); }); sour.done();
      ends.forEach((m, i) => { const on = clamp(ac, 0, 1); m.material.color.lerpColors(nerve, red, on); m.material.emissive.copy(red).multiplyScalar(on * (0.45 + 0.35 * Math.sin(t * 4 + i))); m.scale.setScalar(1 + on * 0.5); });
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', ac < 0.11 ? (day < 0.4 && size() > 0.2 ? 'Tired, but hardly sore yet' : 'Hardly sore') : ac < 0.4 ? 'A little sore' : ac < 0.75 ? 'Sore' : 'Very sore, stairs hurt'); s.read('b', `${fmt((1 - weak(day) + 0.02 * growth) * 100)} %`); s.read('c', a > 0.05 ? 'Still in the muscle' : 'Long gone'); s.read('d', size() < 0.2 ? 'Muscles shortened under load: little harm' : dm < 0.12 ? 'Mended, and a little tougher' : day < 0.6 ? 'Tiny tears in the stripes' : day < 3 ? 'Clean-up cells at work, swelling' : 'New building material goes in');
    },
    chart(ctx, w, h, c) { const x = 20, W = w - 36, pts = (f) => Array.from({ length: 141 }, (_, i) => [i / 20, f(i / 20)]); plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: 7, ymin: 0, ymax: 1.35, c, grid: 2, series: [{ data: pts(ache), color: c.hot, width: 2.4 }, { data: pts((d) => weak(d)), color: c.physics, width: 1.8, dash: [6, 4] }, { data: pts(acid), color: c.warn, width: 1.8 }] }); label(ctx, 'soreness', x + W * 0.45, 22, { color: c.hot, size: 12 }); label(ctx, 'lost strength', x + W * 0.62, 22, { color: c.physics, size: 12 }); label(ctx, 'lactate', x + 12, 22, { color: c.warn, size: 12 }); const X0 = x + (day / 7) * W; ctx.fillStyle = c.ink; ctx.fillRect(X0, 10, 1.5, h - 34); for (let d = 0; d <= 7; d++) label(ctx, d === 0 ? 'day 0' : `${d}`, x + (d / 7) * W, h - 5, { color: c.muted, size: 11, align: d === 0 ? 'left' : d === 7 ? 'right' : 'center' }); },
  };
}
