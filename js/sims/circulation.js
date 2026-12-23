// Three models: the double loop of heart, lungs and muscle (heart rate from running speed, oxygen from the
// Fick balance), one air sac of a lung, and a vein under the skin lit by a small Monte Carlo of light.
import { fmt, clamp, lerp } from '../kit.js';
import { person, bloodCell, organ } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';

export default {
  id: 'circulation',
  label: 'A beating heart in the middle of two loops, with blood cells flowing through the lungs and a muscle',
  shadow: 0,
  camera: { under: true },
  views: {
    home: { from: [1.6, 3.6, 15], at: [0.7, 2.75, 0], tall: true },
    heart: { from: [1.2, 3.4, 6.6], at: [0, 2.75, 0], tall: true },
    muscle: { from: [1.4, 1.9, 8], at: [0, 0.75, 0] },
    lungs: { from: [0.8, 5, 8.4], at: [0, 4.6, 0] },
    sac: { from: [2.2, 3, 8.6], at: [0, 1.75, 0] },
    skin: { from: [2.6, 3.6, 10], at: [0, 0.35, -0.4] },
    stripe: { from: [0.8, 6.6, 6.2], at: [0, 0.7, -1] },
    paths: { from: [0.7, 1.4, 7.4], at: [0, 0.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'loop', options: [{ value: 'loop', label: 'Heart and loops', view: 'home' }, { value: 'sac', label: 'One air sac', view: 'sac' }, { value: 'skin', label: 'Vein under skin', view: 'skin' }] },
    speed: { label: 'Running speed', min: 0, max: 12, step: 0.5, value: 0, unit: 'km/h', digits: 1, when: (p) => p.mode === 'loop' },
    boost: { label: 'Heart may speed up', value: true, when: (p) => p.mode === 'loop' },
    fit: { label: 'Trained heart', value: false, when: (p) => p.mode === 'loop' },
    breathe: { label: 'Keep breathing', value: true, when: (p) => p.mode === 'sac' },
    depth: { label: 'Depth of the vein', min: 0.4, max: 3, step: 0.1, value: 0.6, unit: 'mm', digits: 1, when: (p) => p.mode === 'skin' },
    light: { label: 'Follow light', value: 'both', options: [{ value: 'both', label: 'Both' }, { value: 'red', label: 'Red' }, { value: 'blue', label: 'Blue' }, { value: 'none', label: 'Off' }], when: (p) => p.mode === 'skin' },
    card: { label: 'Cover the skin beside it', value: false, when: (p) => p.mode === 'skin' },
  },
  actions: { rest: 'Rest', run: { label: 'Run', primary: true }, reset: 'Reset' },
  readouts: { a: { loop: 'Heart', sac: 'Place', skin: 'Vein' }, b: { loop: 'Blood flow', sac: 'Breath', skin: 'Red light back' }, c: { loop: 'Oxygen', sac: 'Blood', skin: 'Blue light back' }, d: { loop: 'What you notice', sac: 'In the air here', skin: 'What you notice' } },
  notes: {
    heart: { title: 'Two pumps in one', text: 'The right half sends blood to the lungs, the left half sends it round the body. Both squeeze together.' },
    muscle: { title: 'A working muscle', text: 'Cells give up their oxygen here and turn darker. The harder it works, the more it takes.' },
    air: { title: 'Fresh air', text: 'Each breath swaps some of the gas in here for fresh air, where one molecule in five is oxygen (red). In a real air sac it is about one in seven.' },
    vein: { title: 'A vein', text: 'About two millimetres wide, full of dark red blood. Blood is never blue.' },
    top: { title: 'The colour of the skin', text: 'Not painted: it is worked out from the red, green and blue light that comes back at each spot.' },
  },
  anchors: ['node', 'artery', 'veinBack', 'lung', 'cell', 'wall', 'photon', 'stripe', 'beside'],

  build(s) {
    const { p } = s;
    const scenes = { loop: loops(s), sac: airSac(s), skin: skin(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, depth: () => scenes.skin.move(), light: () => scenes.skin.relight(), card: () => scenes.skin.cover() },
      act: { rest() { s.set('mode', 'loop'); s.set('speed', 0); }, run() { s.set('mode', 'loop'); s.set('speed', 10); }, reset() { s.set('speed', 0); s.set('boost', true); s.set('fit', false); s.set('breathe', true); s.set('depth', 0.6); s.set('light', 'both'); s.set('card', false); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

/** Turns a skin into tinted glass: clear where you look straight through it, denser towards its edges. */
const clear = (m, rim, opacity) => { m.material = m.material.clone(); Object.assign(m.material, { side: 0, transparent: true, depthWrite: false, opacity }); rimmed(m.material, rim); m.castShadow = m.receiveShadow = false; return m; };
const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. the double loop ----------

function loops(s) {
  const { p, THREE: T } = s, { root, take } = own(s);
  const soft = { cast: false, receive: false, side: 'double' }, HEART = [0.3, 3.05, 0.3];
  // A scanned heart, turned until its cut face looks at us: the two upper chambers above, the two pumps below.
  // We look at the chest from the front, so the person's right side is on our left; it is tinted violet (dark blood).
  const heart = take(organ(s, 'heart', { size: 3.5, cut: 'chambers', parts: { aorta: false, pulmonaryArtery: false, venaCava: false, pulmonaryVeins: false, coronaryArteries: false, cardiacVeins: false, rightVentricle: '#8d5570', rightAtrium: '#93607d' } }));
  heart.rotation.set(0.913, 0, -0.96, 'ZYX'); heart.position.set(...HEART);
  // Each half squeezes towards its own middle; the valves ride along.
  const squeeze = (names, x, y) => { const m = names.map((n) => heart.parts[n]), c = new T.Vector3(x - HEART[0], y - HEART[1], -0.35).applyQuaternion(heart.quaternion.clone().invert()); return (k) => m.forEach((o) => { o.scale.setScalar(k); o.position.copy(c).multiplyScalar(1 - k); }); };
  const upper = squeeze(['leftAtrium', 'rightAtrium'], -0.1, 3.45), lower = squeeze(['leftVentricle', 'rightVentricle', 'septum', 'papillaryMuscles'], 0.1, 2.35), doors = squeeze(['mitralValve', 'tricuspidValve', 'aorticValve', 'pulmonaryValve'], 0, 3);
  const node = take(s.ball(0.09, 'nerve', { at: [-0.95, 3.62, 0.3], glow: 0.4 }));
  take(s.tube([[-0.55, 6.6, -0.2], [-0.75, 5.4, 0.5], [-0.9, 4.4, 0.55], [-0.95, 3.62, 0.3]], 0.035, 'nerve', { cast: false }));
  const spark = take(s.many('ball', 5, 'nerve', { r: 0.075, glow: 0.6, cast: false }));
  const nerve = new T.CatmullRomCurve3([[-0.55, 6.6, -0.2], [-0.75, 5.4, 0.5], [-0.9, 4.4, 0.55], [-0.95, 3.62, 0.3]].map((q) => new T.Vector3(...q)));
  const lung = take(organ(s, 'lungs', { size: 3.9, opacity: 0.3 })); lung.position.set(0, 5, -0.1);
  for (const [k, m] of Object.entries(lung.parts)) if (/Upper|Middle|Lower/.test(k)) clear(m, 0.6, 0.2); else { m.material = m.material.clone(); m.material.opacity = 0.75; }
  // The muscle is cut open lengthwise: bundles of striped fibres behind, the finest vessels in front of them, a tendon at each end.
  const muscle = take(s.group()), flesh = s.mat('muscle', { rough: 0.5 }).clone(); muscle.position.y = 0.35;
  if (!s.low) { const X = s.TSL; flesh.colorNode = X.materialColor.mul(X.sin(X.positionGeometry.x.mul(95)).mul(0.09).add(X.mx_noise_float(X.positionGeometry.mul(X.vec3(1.2, 16, 16))).mul(0.16)).add(1)); }
  const strand = (y, z, r) => { const m = s.loft(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1, k = 1 - 0.42 * u ** 4; return { at: [u * 1.62, y * k, z * k - 0.05 * u * u], r: r * (0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - u ** 6))) }; }), 'muscle', { cast: false, seg: 18, steps: 2 }); m.material = flesh; muscle.add(m); };
  for (let i = 0; i < 8; i++) strand((i - 3.5) * 0.19, -0.34 - 0.05 * (i % 2), 0.115); for (let i = 0; i < 7; i++) strand((i - 3) * 0.2, -0.52, 0.125);
  for (const k of [-1, 1]) muscle.add(s.loft([[1.45, -0.42, 0.5, 0.2], [1.75, -0.44, 0.34, 0.13], [2.15, -0.46, 0.14, 0.09], [2.7, -0.5, 0.1, 0.07]].map(([x, z, h, d]) => ({ at: [k * x, (x - 1.45) * -0.12, z], r: [k > 0 ? h : h, d] })), 'bone', { cast: false }));
  // Vessels: a trunk that fans out into fine lines in the lungs and in the muscle, and collects again.
  const lines = [];
  for (let i = 0; i < 8; i++) {
    const k = i % 2 ? 1 : -1, row = Math.floor(i / 2) - 1.5, z = (i % 3) * 0.16 - 0.16, y = 0.35 + (i - 3.5) * 0.15;
    lines.push([[-0.62, 3.6, 0.1], [-0.55, 2.85, 0.1], [-0.42, 2.2, 0.12], [-0.3, 2.9, 0.42], [-0.12, 4, 0.42], [k * 0.62, 4.5 + row * 0.1, 0.05], [k * 1.1, 4.8 + row * 0.44, z], [k * 1.68, 4.75 + row * 0.42, z], [k * 1.45, 4.05 + row * 0.1, -0.3], [k * 0.7, 3.95, -0.2], [0.18, 3.65, 0.08], [0.34, 2.85, 0.1], [0.62, 2.1, 0.12], [0.58, 2.9, 0.42], [0.62, 3.9, 0.35], [1.3, 4.05, 0], [2.6, 3.4, 0], [2.75, 1.8, 0], [2.4, 0.7, 0], [1.4, y, z], [0, y + 0.03, z], [-1.4, y, z], [-2.4, 0.7, 0], [-2.75, 1.8, 0], [-2.5, 3.3, 0], [-1.4, 3.85, 0.05], [-0.62, 3.6, 0.1]]);
  }
  const curves = lines.map((pts) => new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), false, 'centripetal')), look = curves.map((c) => c.getSpacedPoints(300));
  // Drawn as pipes: thick where all lines run together, fine in the beds.
  const pipe = (a, b, r, name, which = [0]) => { for (const w of which) clear(take(s.tube(look[w].slice(a, b).filter((_, i, q) => i % 5 === 0 || i === q.length - 1), r, name, { opacity: 0.22, ...soft, seg: 60 })), 0.6, 0.2); };
  const share = look[0].map((q) => q); // same index means the same part of the route in every line
  const near = (x, y) => { let best = 0, d = 99; share.forEach((q, i) => { const e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; best = i; } }); return best; };
  const iAorta = near(1.2, 4), iIn = near(1.4, lines[0][19][1]), iOut = near(-1.4, lines[0][21][1]), iLungIn = near(-0.7, 4.35), iLungOut = near(-1.45, 3.95);
  pipe(iAorta - 14, iIn - 6, 0.17, 'red'); pipe(iOut + 6, 296, 0.2, 'violet'); pipe(iLungIn - 26, iLungIn + 2, 0.15, 'violet', [0]); pipe(iLungIn - 8, iLungIn + 4, 0.12, 'violet', [1]);
  pipe(iLungOut, iLungOut + 22, 0.13, 'red', [0, 1]); pipe(iIn - 8, iOut + 8, 0.055, 'pink', [0, 2, 4, 6, 1, 3, 5, 7]); pipe(iLungIn, iLungOut, 0.05, 'pink', [0, 2, 4, 6, 1, 3, 5, 7]);
  const N = 190, cells = take(s.many(bloodCell(s, { r: 0.085 }).geometry, N, 'blood', { cast: false })), rand = s.rng(9);
  const Q = Array.from({ length: N }, (_, i) => ({ u: rand(), l: i % 8, dx: rand.gauss() * 0.035, dy: rand.gauss() * 0.035, dz: rand.gauss() * 0.035 })), quat = new T.Quaternion(), eul = new T.Euler();
  const bright = s.tone('#e23b2e'), dark = s.tone('#4d1620'), mix = new T.Color(), good = s.tone('muscle'), bad = s.tone('#7b7070');
  const runner = take(person(s, { h: 2.3, shirt: 'accent' })); runner.position.set(4.6, 0.2, 0); runner.rotation.y = -0.9;
  s.label('lungs', () => root.visible && [1.75, 5.9, 0], { side: 'right', plain: true }); s.label('muscle', () => root.visible && [0, -0.38, 0.1], { side: 'bottom', plain: true });
  s.label('nerve from the brain', () => root.visible && [-0.6, 6.2, 0], { side: 'left', plain: true });
  s.anchor('heart', () => root.visible && [0.45, 2.1, 0.55]); s.anchor('muscle', () => root.visible && [0.9, 0.55, 0.5]); s.anchor('node', () => root.visible && node.position); s.anchor('artery', () => root.visible && [2.75, 1.9, 0.15]); s.anchor('veinBack', () => root.visible && [-2.75, 1.9, 0.2]); s.anchor('lung', () => root.visible && [1.5, 4.9, 0.4]);
  let hr = 70, phase = 0, sv = 75, clock = 0, stride = 0, lack = 0;
  return {
    root,
    update(dt, t) {
      // Oxygen use of a 70 kg person (litres per minute): standing, walking, running (ACSM equations).
      const v = p.speed * 16.67, use = p.speed < 0.3 ? 0.25 : ((p.speed < 7 ? 0.1 + 0.1 * clamp((p.speed - 5) / 2, 0, 1) : 0.2) * v + 3.5) * 0.07;
      const [r0, r1, s0, s1, top] = p.fit ? [48, 185, 105, 150, 4.6] : [70, 190, 70, 106, 3.1];
      const x = clamp((use - 0.25) / (top - 0.25), 0, 1), work = p.boost ? x : 0;
      hr += (lerp(r0, r1, work) - hr) * Math.min(1, dt * 0.9); sv += (lerp(s0, s1, 1 - Math.exp(-5 * work)) - sv) * Math.min(1, dt * 0.9);
      const flow = (hr * sv) / 1000, can = flow * 0.2 * 0.86, got = Math.min(use, can), sat = clamp(0.98 - got / (flow * 0.2), 0.08, 0.98); // 200 ml of oxygen in a litre of full blood
      lack += (clamp((use - can) / use, 0, 1) - lack) * Math.min(1, dt * 0.8);
      phase = (phase + (dt * hr) / 60) % 1;
      // One beat: the upper chambers squeeze first, then the big lower ones.
      const bump = (a, w) => { const d = Math.abs(phase - a); return d < w ? 0.5 + 0.5 * Math.cos((Math.PI * d) / w) : 0; }, up = bump(0.14, 0.12), low = bump(0.42, 0.2), fill = 0.9 + sv / 700;
      upper(1.02 - 0.1 * up + 0.03 * low); lower((fill / 1.03) * (1.02 + 0.02 * up - 0.15 * low)); doors(1 - 0.06 * low);
      node.scale.setScalar(1 + 0.8 * bump(0.02, 0.08));
      const gush = 0.45 + 1.7 * low, step = (dt * flow * gush) / 105;
      Q.forEach((c, i) => {
        c.u = (c.u + step) % 1;
        const f = c.u * 300, k = Math.min(299, Math.floor(f)), a = look[c.l][k], b = look[c.l][k + 1], g = f - k;
        const part = f < iLungIn + 12 ? sat : f < iLungOut ? lerp(sat, 0.98, clamp((f - iLungIn - 12) / 22, 0, 1)) : f < iIn ? 0.98 : f < iOut ? lerp(0.98, sat, (f - iIn) / (iOut - iIn)) : sat;
        const wide = (f > iIn - 4 && f < iOut + 4) || (f > iLungIn && f < iLungOut) ? 0.3 : 1.9;
        cells.turn(i, lerp(a.x, b.x, g) + c.dx * wide, lerp(a.y, b.y, g) + c.dy * wide, lerp(a.z, b.z, g) + c.dz * wide, 1, quat.setFromEuler(eul.set(i + t, i * 2 + t * 0.7, i))); cells.tint(i, mix.lerpColors(dark, bright, clamp((part - 0.1) / 0.8, 0, 1)));
      });
      cells.done();
      const beat = nerve; for (let i = 0; i < 5; i++) { const u = (t * (0.15 + work * 0.5) + i / 5) % 1, q = beat.getPoint(u); if (p.boost && work > 0.03) spark.at(i, q.x, q.y, q.z); else spark.hide(i); } spark.done();
      stride += dt * (p.speed < 0.3 ? 0 : 5 + p.speed * 0.55); runner.walk(stride, p.speed < 0.3 ? 0 : clamp(0.35 + p.speed * 0.055, 0, 1));
      const pull = p.speed < 0.3 ? 0 : 0.05 * Math.sin(stride); muscle.scale.set(1 - pull, 1 + pull, 1 + pull); flesh.color.lerpColors(good, bad, clamp(lack * 1.8, 0, 1));
      const br = 1 + 0.045 * Math.sin(t * (1.5 + x * 3.2)) * (0.6 + x); lung.scale.setScalar(br);
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${fmt(hr)} beats a minute, ${fmt(sv)} ml each`); s.read('b', `${fmt(flow, 1)} litres a minute`); s.read('c', `${fmt(got, 1)} of ${fmt(use, 1)} litres a minute`); s.read('d', use > can * 1.03 ? 'Legs burn: too little oxygen' : p.speed < 0.3 ? 'Resting' : x > 0.85 ? 'As hard as this heart can go' : 'The muscle gets what it needs');
    },
  };
}

// ---------- 2. one air sac ----------

function airSac(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(14), C = new T.Vector3(0, 1.9, 0);
  const sac = take(s.ball(1.5, 'pink', { opacity: 0.2, side: 'double', cast: false, at: [0, 1.9, 0], seg: 48 }));
  clear(sac, 0.7, 0.16);
  // Its neighbours hang on the same twig of the airway like grapes, wrapped in the same net of fine vessels.
  const grapes = [[-1.95, 3.25, -1.25, 1.02], [1.9, 3.3, -1.3, 1.05], [0.05, 3.85, -1.75, 1], [-2.25, 1.75, -1.95, 0.95], [2.3, 1.75, -1.95, 0.98], [-0.95, 4.75, -1.75, 0.8], [1.15, 4.7, -1.75, 0.82]];
  take(s.sculpt([...grapes.map(([x, y, z, r]) => ({ ball: [x, y, z], r, melt: 0.12 })), { limb: [[0.1, 3.2, -1], [0.1, 6.3, -1.5]], r: [0.42, 0.4], melt: 0.3 }], '#d8958c', { cell: 0.11, melt: 0.12, rough: 0.5, cast: false, receive: true }));
  clear(take(s.loft([[0, 3.1, -0.2, 0.62], [0.02, 3.5, -0.45, 0.4], [0.05, 3.95, -0.85, 0.36], [0.1, 4.4, -1.15, 0.4]].map(([x, y, z, r]) => ({ at: [x, y, z], r })), '#d8958c', { cast: false })), 0.7, 0.16); // the way in for the air
  for (let i = 0; i < 5; i++) take(s.ring(0.42, 0.05, 'muscle', { at: [0.1, 5.35 + i * 0.2, -1.36 - i * 0.03], rot: [Math.PI / 2 - 0.15, 0.1 * Math.sin(i * 2), 0], cast: false })); // muscle round the twig
  const net = s.rng(3); grapes.slice(0, 7).forEach(([x, y, z, r], i) => { for (let k = 0; k < 3; k++) { const a0 = net.range(-0.5, 0.5) + k * 1.05, tilt = net.range(-0.5, 0.5); take(s.tube(Array.from({ length: 9 }, (_, j) => { const u = -1.25 + j * 0.31, w = 0.12 * Math.sin(j * 1.9 + i), c = Math.cos(u), q = [Math.sin(u) * Math.cos(a0) - w * Math.sin(a0), Math.sin(u) * Math.sin(a0) + w * Math.cos(a0) + tilt * c * 0.5, c]; const l = Math.hypot(...q); return [x + (q[0] / l) * r * 1.02, y + (q[1] / l) * r * 1.02, z + (q[2] / l) * r * 1.02]; }), 0.045, k === 1 ? '#a8435a' : '#c2413a', { cast: false, seg: 50 })); } });
  // The capillary wraps round the front of the sac.
  const pts = [[-3.6, 0.5, 0.3], [-2.4, 0.75, 0.6]]; for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.93 - (i / 14) * 0.86); pts.push([Math.cos(a) * 1.72, 1.9 - Math.sin(a) * 0.95, 0.35 + Math.sin(a) * 1.05]); } pts.push([2.4, 0.75, 0.6], [3.6, 0.5, 0.3]);
  const curve = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), path = curve.getSpacedPoints(200); clear(take(s.tube(pts, 0.27, 'blood', { cast: false, seg: 120 })), 0.7, 0.16);
  for (const [i, k] of [[74, 1], [103, 1], [131, 1]]) { const m = take(s.ball(0.1, 'violet', { cast: false, at: [path[i].x, path[i].y - 0.25 * k, path[i].z + 0.06] })); m.scale.set(1.9, 0.5, 1); } // nuclei of the thin wall cells
  const N = 15, cells = take(s.many(bloodCell(s, { r: 0.25 }).geometry, N, 'blood', { cast: false })), load = Array.from({ length: N }, (_, i) => (i / N > 0.5 ? 4 : 1)), U = Array.from({ length: N }, (_, i) => i / N);
  const M = 200, dots = take(s.many('ball', M, 'red', { r: 0.055, cast: false })), KIND = ['red', 'sky', '#55565a'], G = []; // oxygen, nitrogen, carbon dioxide
  const inside = (g) => { do { g.v.set(rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1)); } while (g.v.lengthSq() > 0.9); g.v.multiplyScalar(1.4); return g; };
  const set = (i, kind) => { G[i].kind = kind; dots.tint(i, s.tone(KIND[kind])); };
  for (let i = 0; i < M; i++) { G[i] = inside({ v: new T.Vector3(), cell: -1, slot: 0 }); set(i, i < 34 ? 0 : i < 150 ? 1 : 2); if (i >= 170) G[i].off = true; }
  const carried = take(s.many('ball', N * 4, 'red', { r: 0.06, cast: false })), bright = s.tone('#e23b2e'), dark = s.tone('#4d1620'), mix = new T.Color(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3();
  s.label('air', () => root.visible && [-0.5, 2.9, 0.6], { side: 'top', plain: true }); s.label('dark blood in', () => root.visible && [-3.1, 0.35, 0.4], { side: 'bottom', plain: true }); s.label('bright blood out', () => root.visible && [3.1, 0.35, 0.4], { side: 'bottom', plain: true, tone: 'hot' });
  s.anchor('air', () => root.visible && [0.5, 2.5, 0.9]); s.anchor('wall', () => root.visible && [-0.7, 1.05, 1.42]); s.anchor('cell', () => root.visible && where); let where = [0, 0.9, 1.4], breath = 0, clock = 0, last = 0, full = 100;
  return {
    root,
    update(dt, t) {
      if (p.breathe) breath += dt * 1.6; const air = Math.sin(breath), size = 1 + 0.07 * air; sac.scale.setScalar(size);
      // Breathing in swaps some stale gas for fresh air (one part oxygen in five).
      if (p.breathe && Math.cos(breath) > 0) for (let i = 0; i < M; i++) if (!G[i].off && rand() < dt * 1.1) set(i, rand() < 0.21 ? 0 : 1);
      let ox = 0;
      G.forEach((g, i) => { if (g.off) { dots.hide(i); return; } const k = Math.sqrt(dt) * 0.95; g.v.x += rand.gauss() * k; g.v.y += rand.gauss() * k; g.v.z += rand.gauss() * k; const l = g.v.length(), R = 1.4 * size; if (l > R) g.v.multiplyScalar((2 * R - l) / l); if (g.kind === 0) ox += 1; dots.at(i, g.v.x, g.v.y + 1.9, g.v.z, g.kind === 1 ? 0.85 : 1.15); });
      for (let i = 0; i < N; i++) {
        const u0 = U[i]; U[i] = (u0 + dt * 0.055) % 1; if (U[i] < u0) { full += (load[i] * 25 - full) * 0.4; load[i] = 1; }
        const f = U[i] * 200, k = Math.min(199, Math.floor(f)); v.lerpVectors(path[k], path[k + 1], f - k);
        // An oxygen molecule touching the thin wall next to a hungry cell crosses over; carbon dioxide goes the other way.
        if (load[i] < 4 && U[i] > 0.27 && U[i] < 0.75) for (let j = 0; j < M; j++) { const g = G[j]; if (g.off || g.kind !== 0) continue; const dx = g.v.x - v.x, dy = g.v.y + 1.9 - v.y, dz = g.v.z - v.z; if (dx * dx + dy * dy + dz * dz < 0.3) { set(j, 2); load[i] += 1; break; } }
        cells.turn(i, v.x, v.y, v.z, 1, q.setFromEuler(e.set(1.1 + Math.sin(i), t * 0.5 + i, 0.4))); cells.tint(i, mix.lerpColors(dark, bright, (load[i] - 1) / 3));
        for (let j = 0; j < 4; j++) if (j < load[i]) carried.at(i * 4 + j, v.x + (j % 2 ? 0.1 : -0.1), v.y + (j > 1 ? 0.09 : -0.09), v.z + 0.17); else carried.hide(i * 4 + j);
        if (U[i] > 0.42 && U[i] < 0.49) where = [v.x, v.y, v.z + 0.2];
      }
      dots.done(); cells.done(); carried.done(); last = ox;
      if ((clock += dt) < 0.2) return; clock = 0;
      s.read('a', 'Air sac: a fifth of a millimetre wide'); s.read('b', p.breathe ? 'Breathing' : 'Holding the breath'); s.read('c', `Leaves ${fmt(full)} % full of oxygen`); s.read('d', `${last} oxygen, ${G.filter((g) => !g.off && g.kind === 2).length} carbon dioxide molecules`);
    },
  };
}

// ---------- 3. why veins look blue ----------

// One unit = one millimetre. [scattering per mm (reduced), absorption per mm in skin, in vein blood]
const LIGHT = [['red', 1.9, 0.018, 1.4], ['green', 3, 0.27, 28], ['blue', 4.6, 0.75, 40]];

function skin(s) {
  const { p, THREE: T } = s, { root, take } = own(s), TOP = 1.2, W = 7, D = 2.8, R = 1, BINS = 10, B = 0.4, rand = s.rng(31);
  // Skin in layers: the thin outer skin, the tough layer woven from fibres, and fat below, in lumps.
  const weave = (m, ...k) => { if (!s.low) { const X = s.TSL, P = X.positionGeometry; m.material = m.material.clone(); m.material.colorNode = X.materialColor.mul(X.mx_noise_float(P.mul(X.vec3(...k)).add(X.vec3(0, X.sin(P.x.mul(2.2)).mul(k[1] * 0.12), 0))).mul(0.17).add(X.mx_noise_float(P.mul(X.vec3(k[1] * 0.7, k[1], k[2]))).mul(0.08)).add(1)); } return m; };
  take(weave(s.box(W, 4.2, D, '#e2ab90', { at: [0, TOP - 2.14, -D / 2], rough: 0.85, r: 0.01 }), 1.3, 9, 9)); take(weave(s.box(W + 0.012, 0.13, D + 0.012, '#c78a68', { at: [0, TOP - 0.09, -D / 2], rough: 0.8, r: 0.01 }), 5, 14, 9));
  take(s.box(W, 0.6, D - 0.1, '#e8c25f', { at: [0, -3.2, -D / 2 - 0.05] })); const lumps = take(s.many('ball', 64, 'fat', { r: 0.3, cast: false, rough: 0.35 })), pack = s.rng(12);
  for (let i = 0; i < 64; i++) { const row = i % 2, side = i > 47; lumps.at(i, side ? (i % 4 < 2 ? -1 : 1) * (W / 2 - 0.13) : -W / 2 + 0.2 + Math.floor(i / 2) * 0.287 + pack.range(-0.11, 0.11), -3.02 - row * 0.33 + pack.range(-0.1, 0.06), side ? -0.3 - (Math.floor((i - 48) / 4) + row * 0.5) * 0.62 : -0.14, pack.range(0.55, 1.05)); } lumps.done();
  const face = take(s.surface(56, 2, W, D, 'skin', { paint: true })); face.position.set(0, TOP, -D / 2);
  const vein = take(s.group(s.cyl(R, D + 0.12, '#5e1722', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -D / 2 + 0.05] }), s.lathe([[R - 0.02, 0], [R + 0.1, 0], [R + 0.13, 0.06], [R + 0.1, 0.12], [R + 0.01, 0.13], [R - 0.03, 0.09], [R - 0.02, 0]], '#d58a86', { rot: [Math.PI / 2, 0, 0], seg: 72, rough: 0.45 }), s.ring(R + 0.105, 0.03, 'muscle', { at: [0, 0, 0.1] })));
  const drops = take(s.many(bloodCell(s, { r: 0.13 }).geometry, 34, '#7d1f2b', { cast: false })), spots = Array.from({ length: 34 }, () => { const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.82; return [Math.cos(a) * r, Math.sin(a) * r, rand() * 6]; }), q = new T.Quaternion(), e = new T.Euler();
  const cards = [-1, 1].map((k) => take(s.box(2.75, 0.05, D + 0.5, 'white', { at: [k * 2.0, TOP + 0.09, -D / 2 + 0.1] }))); cards.push(...[0, 1].map((k) => take(s.box(1.3, 0.05, 0.35, 'white', { at: [0, TOP + 0.09, k ? 0.15 : -D - 0.0] }))));
  const back = LIGHT.map(() => new Float64Array(BINS)), sent = LIGHT.map(() => new Float64Array(BINS));
  let veinY = 0, clock = 0;
  // Follow one packet of light: straight flights between bounces, losing strength on the way.
  function photon(c, x, trace) {
    const [, mus, mua, blood] = LIGHT[c], bin = Math.min(BINS - 1, Math.floor(Math.abs(x) / B)); let y = 0, z = 0, ux = 0, uy = -1, uz = 0, w = 1; const cy = -p.depth - R, gone = trace ? Math.pow(rand(), 0.75) : 0.004;
    if (!trace) sent[c][bin] += 1;
    for (let k = 0; k < 400; k++) {
      const l = -Math.log(1 - rand()) / mus; x += ux * l; y += uy * l; z += uz * l;
      if (x > 4) x = 8 - x; else if (x < -4) x = -8 - x;
      if (y > 0) { if (rand() < 0.5) y = -y; else { if (trace) trace.push([x, 0]); else back[c][Math.min(BINS - 1, Math.floor(Math.abs(x) / B))] += w; return true; } } // half is turned back at the surface
      w *= Math.exp(-(x * x + (y - cy) * (y - cy) < R * R ? blood : mua) * l);
      if (trace) trace.push([x, y]);
      if (w < gone || y < -12) return false;
      const m = 2 * rand() - 1, a = rand() * 6.2832, h = Math.sqrt(1 - m * m); ux = h * Math.cos(a); uy = m; uz = h * Math.sin(a);
    }
    return false;
  }
  const get = (c, x) => { const f = clamp(Math.abs(x) / B - 0.5, 0, BINS - 1.001), i = Math.floor(f), g = f - i, r = (j) => (sent[c][j] ? back[c][j] / sent[c][j] : 0.3); return lerp(r(i), r(i + 1), g); };
  for (let c = 0; c < 3; c++) for (let i = 0; i < 2500; i++) photon(c, rand() * 4);
  const col = new T.Color(), paint = () => face.set(() => 0, (x) => col.setRGB(Math.min(1, get(0, x) * 1.35), Math.min(1, get(1, x) * 1.35), Math.min(1, get(2, x) * 1.35)));
  const TR = 14, tracks = Array.from({ length: TR }, (_, i) => { const r = s.rope(46, i % 2 ? 'blue' : 'red', { r: 0.028, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return { r, c: i % 2 ? 2 : 0, pts: [], len: 0, wait: i * 0.25, end: false }; }), ends = take(s.many('ball', TR, 'black', { r: 0.075, cast: false }));
  const fresh = (k) => { const x = rand.range(-2.4, 2.4), path = [], out = photon(k.c, x, path); k.pts = [[x, 1.5, 0.22], [x, 0, 0.22], ...path.slice(0, 41).map(([a, b]) => [clamp(a, -3.4, 3.4), Math.max(-3.2, b), 0.22])]; k.end = out && path.length <= 41; if (k.end) { const l = k.pts[k.pts.length - 1]; k.pts.push([l[0] + rand.range(-0.5, 0.5), 1.4, 0.35]); } k.sum = [0]; for (let i = 1; i < k.pts.length; i++) k.sum[i] = k.sum[i - 1] + Math.hypot(k.pts[i][0] - k.pts[i - 1][0], k.pts[i][1] - k.pts[i - 1][1]); k.len = 0; k.wait = 0.9; };
  s.label('skin', () => root.visible && [-W / 2, TOP - 0.7, 0], { side: 'left', plain: true });
  s.anchor('vein', () => root.visible && [0.35, veinY - 0.2, 0.15]); s.anchor('stripe', () => root.visible && [0, TOP + 0.02, -1.6]); s.anchor('beside', () => root.visible && !p.card && [2.4, TOP + 0.02, -1.4]); s.anchor('top', () => root.visible && !p.card && [-2.3, TOP + 0.02, -1.5]);
  let tip = [0, 0, 0]; s.anchor('photon', () => root.visible && p.light !== 'none' && tip);
  return {
    root,
    move() { for (let c = 0; c < 3; c++) for (let i = 0; i < BINS; i++) { back[c][i] *= 0.12; sent[c][i] *= 0.12; } },
    relight() { for (const k of tracks) { k.len = 1e9; k.wait = 0; } },
    cover() { cards.forEach((c) => { c.visible = p.card; }); },
    update(dt, t) {
      veinY = TOP - p.depth - R; vein.position.y = veinY;
      spots.forEach(([x, y, a], i) => drops.turn(i, x, veinY + y, 0.13, 1, q.setFromEuler(e.set(1.2 + Math.sin(a), a + t * 0.3, 0)))); drops.done();
      if (dt > 0) for (let i = 0; i < 420; i++) photon(i % 3, rand() * 4);
      for (let c = 0; c < 3; c++) if (sent[c][0] > 9000) for (let i = 0; i < BINS; i++) { back[c][i] *= 0.5; sent[c][i] *= 0.5; }
      let seen = false;
      tracks.forEach((k, i) => {
        if (!k.pts.length || (k.len >= k.sum[k.sum.length - 1] && (k.wait -= dt) <= 0)) fresh(k);
        const on = p.light === 'both' || p.light === (k.c ? 'blue' : 'red'); k.r.show(on); k.len += dt * 4.5;
        const line = []; let j = 0; while (j < k.pts.length && k.sum[j] <= k.len) line.push(k.pts[j++]); if (j < k.pts.length && j) { const f = (k.len - k.sum[j - 1]) / (k.sum[j] - k.sum[j - 1] || 1); line.push(k.pts[j - 1].map((a, n) => lerp(a, k.pts[j][n], f))); }
        const shown = line.map(([a, b, c]) => [a, b + TOP, c]); if (on) k.r.set(shown); const l = shown[shown.length - 1]; if (on && !k.end && k.len >= k.sum[k.sum.length - 1]) ends.at(i, ...l); else ends.hide(i); if (on && !seen && l && l[1] < TOP) { seen = true; tip = l; }
      });
      ends.done();
      if ((clock += dt) < 0.2) return; clock = 0; paint();
      const pct = (c, x) => fmt(get(c, x) * 100); s.read('a', `${fmt(p.depth, 1)} mm under the skin`); s.read('b', `${pct(0, 3)} % beside, ${pct(0, 0)} % above the vein`); s.read('c', `${pct(2, 3)} % beside, ${pct(2, 0)} % above the vein`); s.read('d', p.card ? 'On its own the stripe is a dull greyish pink' : get(0, 0) < get(0, 3) * 0.9 ? 'The vein shows as a bluish stripe' : 'The vein is hard to see');
    },
  };
}
