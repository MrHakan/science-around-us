// Spin: a skater who pulls in the arms, a falling cat that turns over without any spin, and a bicycle that steers
// itself upright (the measured "benchmark bicycle" of Meijaard and others, 2007).
import { fmt, clamp, TAU, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

const G = 9.81, DEG = Math.PI / 180;
const inertia = (r, w) => 1.1 + (6.4 * (0.18 ** 2 + 0.18 * r + r * r)) / 3 + (w ? 6 * r * r : 0); // body, two arms as rods from the shoulder, two dumb-bells; kg·m²
const IJ = 1 / 2.35; // one half of the cat: turning round its long axis is 2.35 times easier than head over heels
const back = (a) => (IJ * Math.cos(a)) / (IJ * Math.cos(a) ** 2 + Math.sin(a) ** 2); // how fast the whole cat turns back while its halves turn, so that the total spin stays zero
// Benchmark bicycle with a stiff rider: M q'' + v C q' + (g K0 + v² K2) q = steering, q = lean and steer angle.
const M = [80.81722, 2.31941332, 0.29784188], C1 = [0, 33.86641391, -0.85035641, 1.68540397], K0 = [-80.95, -2.59951685, -0.80329488], K2 = [76.59734590, 2.65431524], BASE = 1.02, TILT = 18 * DEG;

export default {
  id: 'spin',
  label: 'A skater turning on the ice, a cat falling through the air, and a bicycle rolling along a road',
  shadow: 6,
  views: {
    home: { from: [1.3, 3.2, 6.5], at: [0.1, 1.5, 0] },
    hands: { from: [0.6, 4.6, 4.4], at: [0, 1.75, 0] },
    cat: { from: [1.3, 2.7, 6.8], at: [0, 2.0, 0] },
    front: { from: [5.2, 2.9, 4.0], at: [0, 2.0, 0] },
    bike: { from: [-4.7, 2.7, 4.6], at: [0.75, 1.15, 0] },
    behind: { from: [-7, 2.6, 0.9], at: [0.9, 1.15, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'skater', options: [{ value: 'skater', label: 'Skater', view: 'home' }, { value: 'cat', label: 'Falling cat', view: 'cat' }, { value: 'bike', label: 'Bicycle', view: 'bike' }] },
    reach: { label: 'Hands from the middle', min: 20, max: 85, step: 5, value: 85, unit: 'cm', digits: 0, when: (p) => p.mode === 'skater' },
    weights: { label: 'Weights in the hands', value: false, when: (p) => p.mode === 'skater' },
    bend: { label: 'Bend of the back', min: 0, max: 120, step: 10, value: 90, unit: '°', digits: 0, when: (p) => p.mode === 'cat' },
    height: { label: 'Drop height', min: 0.2, max: 2, step: 0.1, value: 1.2, unit: 'm', digits: 1, when: (p) => p.mode === 'cat' },
    speed: { label: 'Speed', min: 5, max: 35, step: 1, value: 18, unit: 'km/h', digits: 0, when: (p) => p.mode === 'bike' },
    steer: { label: 'Who steers', value: 'free', options: [{ value: 'free', label: 'Nobody' }, { value: 'rider', label: 'The rider' }, { value: 'lock', label: 'Handlebar locked' }], when: (p) => p.mode === 'bike' },
  },
  actions: { arms: { label: 'Arms in or out', primary: true }, drop: 'Drop the cat', push: 'Push the bicycle sideways' },
  readouts: { a: { skater: 'Turning', cat: 'Turning', bike: 'Lean' }, b: { skater: 'Spin', cat: 'Spin', bike: 'Steering' }, c: 'What happens' },
  notes: {
    circle: { title: 'The way of the hands', text: 'Far out, the hands travel a long way in every turn. Close in, the way is short.' },
    waist: { title: 'A bendy back', text: 'The front and the back of the cat turn separately, like two halves of a bent straw.' },
    track: { title: 'The wheel follows the lean', text: 'The front wheel turns to the side where the bicycle tips, and so it rolls back under the weight.' },
  },
  anchors: ['hand', 'body', 'pull', 'cat', 'head', 'legs', 'whole', 'front', 'rider', 'road'],
  chart: { height: 130, label: 'Turns per second, angle of the cat, or lean and steering of the bicycle, against time' },

  build(s) {
    const { p } = s, scenes = { skater: skater(s), cat: cat(s), bike: bike(s) }, floor = s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; if (floor) floor.visible = v !== 'cat'; }, bend: () => scenes.cat.again(), height: () => scenes.cat.again(), speed: () => scenes.bike.again(), steer: () => scenes.bike.again() },
      act: { arms() { s.set('mode', 'skater'); s.set('reach', p.reach > 50 ? 20 : 85); }, drop() { s.set('mode', 'cat'); scenes.cat.again(); }, push() { s.set('mode', 'bike'); scenes.bike.push(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); }, chart: (ctx, w, h, c) => scenes[p.mode].chart(ctx, w, h, c),
    };
  },
};

const strip = (ctx, w, h, c, { series, xmin, xmax, ymin = 0, ymax, top, unit, bottom, names }) => {
  const { my } = plot(ctx, { x: 48, y: 10, w: w - 168, h: h - 32, c, grid: 2, xmin, xmax, ymin, ymax, series }); label(ctx, top, 42, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, unit, 42, 31, { color: c.muted, size: 11, align: 'right' }); label(ctx, bottom, w - 120, h - 6, { color: c.muted, size: 11, align: 'right' });
  let last = -99; for (const [text, v, col] of names.sort((a, b) => b[1] - a[1])) { const y = Math.max(last + 14, clamp(my(v) + 4, 14, h - 24)); last = y; label(ctx, text, w - 114, y, { color: col, size: 12 }); }
};

// ---------- a skater, one unit = 0.63 metres ----------

/** Ice with the marks of many skates, and a low fence behind it. */
function rink(s, root) {
  const rand = s.rng(4); root.add(s.cyl(3.1, 0.08, 'ice', { at: [0, 0.03, 0], seg: 96, rough: 0.12 }), s.ring(3.1, 0.035, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0.045, 0], seg: 120 }));
  for (let i = 0; i < 26; i++) { const R = rand.range(0.5, 2.4), a = rand() * TAU, x = rand.range(-1, 1), z = rand.range(-1, 1); if (Math.hypot(x, z) + R < 3) root.add(s.ring(R, 0.0035, 'white', { arc: rand.range(0.5, 1.8), rot: [Math.PI / 2, 0, a], at: [x, 0.0712, z], cast: false })); }
  const fence = (r, h0, h1, name) => root.add(s.lathe([[r, h0], [r, h1], [r + 0.05, h1], [r + 0.05, h0]], name, { from: Math.PI * 0.62, arc: Math.PI * 0.76, rough: 0.4 })); fence(3.0, 0.07, 0.56, '#eef1f0'); fence(2.992, 0.07, 0.14, 'gold'); fence(2.99, 0.56, 0.6, 'accent');
}

function skater(s) {
  const { p } = s, root = s.add(s.group()), K = 1.6, turn = s.group(), who = person(s, { h: 1.7, shirt: 'red', trousers: 'black', sleeves: 'long', hairstyle: 'bun', shoes: 'white' }), R = (cm) => (cm / 100) * K, HY = 1.35 * K; who.scale.multiplyScalar(K); turn.add(who); rink(s, root); root.add(turn); who.position.y = 0.16;
  for (const x of [-0.134, 0.134]) turn.add(s.extrude([[-0.24, 0], [0.2, 0], [0.27, 0.03], [0.29, 0.075], [0.2, 0.06], [-0.24, 0.055]], 0.02, 'steel', { rot: [0, -Math.PI / 2, 0], at: [x, 0.071, 0.06], bevel: 0.004, rough: 0.2 }), ...[-0.12, 0.2].map((z) => s.box(0.035, 0.06, 0.05, 'steel', { at: [x, 0.145, z], rough: 0.25 }))); const bells = ['l', 'r'].map((n) => { const b = s.group(s.cyl(0.018, 0.2, 'steel', { rot: [Math.PI / 2, 0, 0] }), ...[-1, 1].flatMap((k) => [s.cyl(0.07, 0.035, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, 0, k * 0.085] }), s.cyl(0.055, 0.03, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, 0, k * 0.118] }), s.cyl(0.03, 0.02, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, k * 0.14] })])); b.position.y = -0.27; who.joints[`${n}Fore`].add(b); return b; });
  const ring = s.ring(1, 0.012, 'accent', { rot: [Math.PI / 2, 0, 0], cast: false }), pulls = [0, 1].map(() => { const a = s.arrow('good', { r: 0.035 }); root.add(a); return a; }), ways = [0, 1].map(() => { const a = s.arrow('accent', { r: 0.035 }); root.add(a); return a; }); root.add(ring);
  let r = p.reach, w = 0, a = 0.6, T = 0, clock = 1, data = [], E0 = 0; const L = () => inertia(0.85, p.weights) * 0.6 * TAU, wasW = [p.weights], hv = new s.THREE.Vector3(), hand = (i) => who.joints[i ? 'rFore' : 'lFore'].localToWorld(hv.set(0, -0.25, 0)); let hp = [[1, HY, 0], [-1, HY, 0]];
  s.anchor('circle', () => root.visible && [-ring.scale.x * 0.8, HY, ring.scale.x * 0.6]); s.anchor('hand', () => root.visible && hp[0]); s.anchor('body', () => root.visible && [0, 1.9, 0.26]); s.anchor('pull', () => root.visible && [hp[0][0] * 0.8, hp[0][1] + 0.14, hp[0][2] * 0.8]);
  return {
    root, chart(ctx, wd, h, c) { const x1 = Math.max(10, T); strip(ctx, wd, h, c, { series: [{ data: data.map((d) => [d[0], d[1]]), color: c.accent, width: 2.8 }], xmin: x1 - 10, xmax: x1, ymax: p.weights ? 3.2 : 1.6, top: p.weights ? '3.2' : '1.6', unit: 'turns/s', bottom: 'last 10 seconds →', names: [['turns per second', w / TAU, c.accent]] }); },
    update(dt) {
      T += dt; const r0 = r; r += clamp(p.reach - r, -70 * dt, 70 * dt); w = L() / inertia(r / 100, p.weights); a += w * dt; const u = clamp((r - 20) / 65, 0, 1), J = who.joints; turn.rotation.y = -a;
      for (const [n, k] of [['l', 1], ['r', -1]]) { J[`${n}Arm`].rotation.set(-0.85 * (1 - u), 0, k * (0.1 + 1.45 * u)); J[`${n}Fore`].rotation.set(-1.5 * (1 - u), 0, -k * 0.75 * (1 - u)); } J.lLeg.rotation.x = -0.05; J.rLeg.rotation.x = 0.06; bells.forEach((b) => { b.visible = p.weights; }); if (wasW[0] !== p.weights) { wasW[0] = p.weights; data = []; }
      root.updateMatrixWorld(true); hp = [0, 1].map((i) => { const v = hand(i); return [v.x, v.y, v.z]; }); const rad = Math.max(0.2, Math.hypot(hp[0][0], hp[0][2])); ring.position.y = hp[0][1]; ring.scale.set(rad, rad, 1);
      const pulling = r < r0 - 0.01; pulls.forEach((q, i) => { const [x, y, z] = hp[i], F = clamp((w * w * rad) / 60, 0.18, 0.9) * (pulling ? 1.25 : 1); q.visible = rad > 0.45; if (q.visible) q.set([x, y + 0.14, z], [x - (x / rad) * F, y + 0.14, z - (z / rad) * F]); const g = clamp((w * rad) / 7, 0.25, 1); ways[i].set([x, y, z], [x - (z / rad) * g, y, z + (x / rad) * g]); });
      if (!data.length || T - data.at(-1)[0] > 0.05) { data.push([T, w / TAU]); if (data.length > 220) data.shift(); }
      if ((clock += dt) < 0.1) return; clock = 0; const I = inertia(r / 100, p.weights); s.read('a', `${fmt(w / TAU, 1)} turns per second`); s.read('b', `${fmt(L(), 1)} units, always the same`); s.read('c', pulling ? 'Pulling the arms in takes strength' : r > r0 + 0.01 ? 'The arms go out, the skater slows down' : `Energy of motion ${fmt(0.5 * I * w * w)} joules${r < 80 ? `, with wide arms ${fmt((L() * L()) / 2 / inertia(0.85, p.weights))}` : ''}`);
    },
  };
}

// ---------- a falling cat, one unit = 0.25 metres, eight times slower than real ----------

// The cat in pieces: two halves of the trunk that can twist, the bend between them, legs, head. Head to +x, belly down.
const STRIPE = '#8a4a1c', CHEST = [{ limb: [[0, 0.0, 0], [0.5, -0.02, 0]], r: [0.27, 0.305] }, { ball: [0.68, -0.03, 0], r: [0.27, 0.3, 0.26] }, { limb: [[0.72, 0.06, 0], [1.12, 0.1, 0]], r: [0.24, 0.19] }, { ball: [0.7, -0.08, 0.17], r: [0.15, 0.22, 0.11] }, { ball: [0.7, -0.08, -0.17], r: [0.15, 0.22, 0.11] }];
const HAUNCH = [{ limb: [[0, 0.0, 0], [-0.45, 0, 0]], r: [0.27, 0.28] }, { ball: [-0.7, 0.0, 0], r: [0.3, 0.3, 0.27] }, { ball: [-0.72, -0.08, 0.17], r: [0.21, 0.27, 0.12] }, { ball: [-0.72, -0.08, -0.17], r: [0.21, 0.27, 0.12] }, { limb: [[-0.9, 0.08, 0], [-1.03, 0.11, 0]], r: [0.13, 0.08] }], WAIST = [{ ball: [0, 0, 0], r: [0.3, 0.285, 0.28] }];
const FORELEG = [{ limb: [[0, 0.0, 0], [-0.03, -0.22, 0]], r: [0.115, 0.08] }, { limb: [[-0.03, -0.22, 0], [0.02, -0.46, 0]], r: [0.078, 0.062] }, { ball: [0.06, -0.52, 0], r: [0.115, 0.07, 0.088] }], HINDLEG = [{ limb: [[0, 0.02, 0], [0.08, -0.2, 0]], r: [0.15, 0.095] }, { limb: [[0.08, -0.2, 0], [-0.1, -0.36, 0]], r: [0.09, 0.06] }, { limb: [[-0.1, -0.36, 0], [-0.02, -0.5, 0]], r: [0.058, 0.055] }, { ball: [0.04, -0.53, 0], r: [0.13, 0.062, 0.085] }];

/** Clay with the coat of a ginger cat: white below, dark stripes across the back, white paws. */
function furry(s, clay) {
  const g = s.sculpt(clay, 'orange', { cell: 0.032, melt: 0.1 }).geometry, P = g.attributes.position, C = new Float32Array(P.count * 3), base = s.tone('#e08a35'), dark = s.tone(STRIPE), white = s.tone('white'), c = new s.THREE.Color(), leg = clay === FORELEG || clay === HINDLEG;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), wave = leg ? Math.sin(y * 30) : Math.sin(x * 21 + Math.sin(z * 7) * 0.7), pale = leg ? clamp((-0.42 - y) / 0.05, 0, 1) : clamp((-0.13 - y + 0.02 * Math.sin(x * 13)) / 0.07, 0, 1);
    c.copy(base).lerp(dark, clamp((wave - 0.45) / 0.3, 0, 1) * (leg ? 0.6 : clamp((y + 0.1) / 0.12, 0, 1) * 0.85)); if (!leg) c.lerp(dark, 0.5 * clamp((y - 0.24) / 0.04, 0, 1) * clamp(1 - Math.abs(z) / 0.07, 0, 1)); c.lerp(white, pale).toArray(C, i * 3);
  }
  g.setAttribute('color', new s.THREE.BufferAttribute(C, 3)); return s.mesh(g, '#ffffff', { vertexColors: true, rough: 0.85 });
}

function catHead(s) {
  const g = s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.235, 0.22, 0.235] }, { ball: [0.06, -0.06, 0.12], r: 0.115 }, { ball: [0.06, -0.06, -0.12], r: 0.115 }, { ball: [0.02, 0.2, 0.05], r: [0.12, 0.04, 0.02], name: STRIPE, melt: 0.02 }, { ball: [0.02, 0.2, -0.05], r: [0.12, 0.04, 0.02], name: STRIPE, melt: 0.02 }, { ball: [0.19, -0.085, 0.042], r: [0.07, 0.055, 0.056], name: 'white', melt: 0.05 }, { ball: [0.19, -0.085, -0.042], r: [0.07, 0.055, 0.056], name: 'white', melt: 0.05 }, { ball: [0.13, -0.16, 0], r: [0.09, 0.06, 0.08], name: 'white', melt: 0.05 }, { limb: [[0.16, 0.05, 0], [0.24, -0.04, 0]], r: [0.05, 0.035], melt: 0.06 },
    ...[1, -1].flatMap((k) => [{ limb: [[-0.02, 0.14, k * 0.13], [-0.02, 0.335, k * 0.185]], r: [0.095, 0.012], flat: [0.5, 1, 1], melt: 0.05 }, { limb: [[0.05, 0.15, k * 0.13], [0.025, 0.29, k * 0.172]], r: [0.05, 0.006], flat: [0.5, 1, 1], cut: true, melt: 0.02 }])], '#e08a35', { cell: 0.018, melt: 0.09, rough: 0.8 }));
  g.add(s.ball(0.024, 'pink', { at: [0.262, -0.052, 0] })); for (const k of [1, -1]) { const eye = s.ball(0.047, '#a7c04a', { at: [0.168, 0.052, k * 0.098], rough: 0.1 }), slit = s.ball(0.03, 'black', { at: [0.203, 0.055, k * 0.119], rough: 0.1, cast: false }); slit.scale.set(0.45, 1, 0.42); g.add(eye, slit); for (const a of [-0.12, 0.02, 0.16]) g.add(s.tube([[0.2, -0.085, k * 0.075], [0.21, -0.07 + a * 0.3, k * 0.19], [0.17, -0.07 + a, k * 0.31]], 0.0028, 'white', { cast: false, seg: 14 })); }
  return g;
}

/** Corner of a living room: floorboards, a rug, a wall that runs up to the shelf. .shelf is moved to where the fall begins. */
function room(s) {
  const g = s.group(s.box(6.6, 0.22, 3.1, 'planks', { at: [0, -0.11, 0] }), s.cyl(1.35, 0.035, 'accent', { at: [0, 0.015, 0], tex: 'fabric', seg: 72 }), s.ring(1.28, 0.02, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0.03, 0], cast: false }), s.box(6.6, 11, 0.08, '#e8e1d0', { at: [0, 5.5, -1.51], cast: false, rough: 0.95 }), s.box(6.6, 0.22, 0.05, 'white', { at: [0, 0.11, -1.45] }));
  const frame = s.group(s.box(1.15, 0.86, 0.05, 'darkwood'), s.box(1.0, 0.71, 0.02, 'white', { at: [0, 0, 0.02] }), s.box(0.78, 0.5, 0.012, '#a9cfe0', { at: [0, 0, 0.027], cast: false }), s.box(0.78, 0.17, 0.012, 'grass', { at: [0, -0.165, 0.03], tex: false, cast: false }), s.cyl(0.07, 0.014, 'sun', { rot: [Math.PI / 2, 0, 0], at: [0.2, 0.1, 0.03], cast: false })); frame.position.set(-2.15, 2.35, -1.44); g.add(frame);
  const shelf = g.shelf = s.group(s.box(1.5, 0.08, 0.5, 'wood', { at: [0, 0, 0.22] }), ...[-0.55, 0.55].map((x) => s.extrude([[0, 0], [0.34, 0], [0, -0.3]], 0.05, 'wood', { rot: [0, -Math.PI / 2, 0], at: [x, -0.04, 0], bevel: 0.006 }))); let x = 0.62; for (const [c, w, h] of [['red', 0.1, 0.5], ['teal', 0.13, 0.44], ['gold', 0.08, 0.52], ['blue', 0.12, 0.47], ['green', 0.09, 0.4]]) { x -= w; shelf.add(s.box(w - 0.008, h, 0.34, c, { at: [x + w / 2, 0.04 + h / 2, 0.2], r: 0.012, metal: 0, rough: 0.7 }), s.box(w * 0.7, 0.03, 0.345, 'white', { at: [x + w / 2, h * 0.82, 0.201], r: 0.002, cast: false })); } shelf.position.set(-1.9, 4, -1.47); g.add(shelf);
  return g;
}

function cat(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), CY = 2.1, U = 4, SLOW = 8, STAND = 0.78, world = s.group(), body = s.group(); root.add(world, body); body.position.y = CY;
  const wall = s.group(), marks = Array.from({ length: 7 }, () => { const b = s.box(6.6, 0.012, 0.01, s.c.dark ? '#6a655b' : '#d3ccbb', { cast: false, r: 0 }); wall.add(b); return b; }), floor = room(s); const board = floor.shelf; wall.position.z = -1.462; world.add(wall, floor); s.label('eight times slower than real', () => root.visible && [0, 0.05, 1.5], { side: 'bottom', plain: true });
  // Two halves. Each has a frame (where its axis points) and a trunk that turns round this axis.
  const halves = [1, -1].map((k) => { const frame = s.group(), trunk = s.group(furry(s, k > 0 ? CHEST : HAUNCH)); const legs = [-1, 1].map((z) => { const g = s.group(furry(s, k > 0 ? FORELEG : HINDLEG)); g.position.set(k * 0.72, -0.12, z * 0.17); trunk.add(g); return g; }); frame.add(trunk); body.add(frame); const arc = s.group(s.ring(0.62, 0.03, 'accent', { arc: 4.4, rot: [0, Math.PI / 2, 0], cast: false }), s.cone(0.085, 0.2, 'accent', { at: [0, 0.62, 0.05], rot: [Math.PI / 2, 0, 0] })); arc.position.x = k * 0.62; frame.add(arc); return { k, frame, trunk, legs, arc }; });
  const [fr, re] = halves, knee = furry(s, WAIST), head = catHead(s), N = 30, tail = s.many('ball', N, 'orange', { r: 0.078, rough: 0.85 }); for (let i = 0; i < N; i++) if (i % 6 > 3 || i > N - 4) tail.tint(i, STRIPE); body.add(knee); head.position.set(1.2, 0.12, 0); fr.trunk.add(head); root.add(tail.mesh);
  const whole = s.group(s.ring(1.42, 0.03, 'hot', { arc: 2.5, rot: [0, Math.PI / 2, 0], cast: false }), s.cone(0.09, 0.22, 'hot', { at: [0, 1.42 * Math.sin(2.5), -1.42 * Math.cos(2.5) * -1], rot: [0, 0, 0] })); body.add(whole); whole.children[1].position.set(0, 1.42 * Math.sin(2.5), 1.42 * -Math.cos(2.5) * 1);
  s.label('each half turns this way', () => root.visible && busy && [1.0, CY + halfPos[1] + 0.55, 0], { side: 'right', tone: 'accent' }); s.label('the whole cat turns back', () => root.visible && busy && [-0.35, CY + 1.3, 0], { side: 'left', tone: 'hot' }); let halfPos = [0.6, 0], busy = false;
  let T = 0, psi = 0, phi = 0, al = 0, done = 0, landed = 0, clock = 1, data = [], ext = 0; const q = new THREE.Quaternion(), v = new THREE.Vector3(), again = () => { T = -0.09; psi = phi = al = done = landed = ext = 0; data = []; }, net = () => (psi + phi) / DEG, fallen = () => Math.min(p.height, 0.5 * G * Math.max(0, T) ** 2);
  s.anchor('waist', () => root.visible && [knee.position.x, CY + knee.position.y, 0.3]); s.anchor('cat', () => root.visible && [halfPos[0] * 0.8, CY + halfPos[1], 0.3]); s.anchor('head', () => root.visible && head.getWorldPosition(v).toArray()); s.anchor('legs', () => root.visible && re.legs[1].getWorldPosition(v).toArray()); s.anchor('whole', () => root.visible && busy && [0, CY + 1.36, 0.3]); again();
  return {
    root, again,
    chart(ctx, w, h, c) { const end = Math.max(0.5, Math.sqrt((2 * p.height) / G) * 1.08); strip(ctx, w, h, c, { series: [{ data: data.map((d) => [d[0], d[1]]), color: c.accent, width: 2.2 }, { data: data.map((d) => [d[0], d[2]]), color: c.hot, width: 2.2 }, { data: data.map((d) => [d[0], d[1] + d[2]]), color: c.good, width: 3 }, { data: [[0, 180], [end, 180]], color: c.muted, width: 1.2, dash: [4, 4] }], xmin: 0, xmax: end, ymin: -280, ymax: 360, top: '360°', unit: '', bottom: `${fmt(end, 1)} seconds of falling →`, names: [['each half', psi / DEG, c.accent], ['whole cat', phi / DEG, c.hot], ['belly', net(), c.good]] }); },
    update(dt) {
      const h = dt / SLOW, goal = done ? 0 : (p.bend / 2) * DEG; if (!landed) { T += h; if (T > 0) { al += clamp(goal - al, -16 * h, 16 * h); busy = !done && al > goal * 0.8; if (busy) { const d = 1000 * DEG * h, b = d * back(al); if (net() < 180) { psi += d; phi -= b; } else { done = 1; busy = false; } } if (done) ext = Math.min(1, ext + h * 14); data.push([T, psi / DEG, phi / DEG]); if (fallen() >= p.height) { landed = 1e-6; busy = false; } } else busy = false; } else if ((landed += dt) > 5) again();
      if (landed) al = Math.max(0, al - dt * 3); const ok = net() > 150, half = 0.5 * Math.sin(al), lie = landed && !ok ? 0.42 : 0; q.setFromAxisAngle(v.set(1, 0, 0), phi); v.set(0, -half, 0).applyQuaternion(q); knee.position.copy(v); knee.rotation.x = Math.PI + psi + phi;
      for (const f of halves) { f.frame.position.copy(v); f.frame.rotation.set(phi, 0, f.k * al, 'XYZ'); f.trunk.rotation.x = Math.PI + psi; f.arc.visible = busy; const e = landed && ok ? 0.82 + 0.18 * Math.min(1, landed * 3) : 0.55 + 0.45 * ext; f.legs.forEach((l) => { l.scale.y = e; l.rotation.z = f.k * (1 - ext) * 0.7; }); } head.rotation.x = clamp((180 - net()) * DEG, 0, 1.25) * (T > 0 ? 1 : 0); whole.visible = busy; halfPos = [Math.cos(al) * 0.62, 0.62 * Math.sin(al) * Math.cos(phi) - half * Math.cos(phi)];
      body.position.y = CY; const tip = re.trunk.localToWorld(new THREE.Vector3(-1.0, 0.1, 0)), far = re.trunk.localToWorld(new THREE.Vector3(-1.5, 0.35, 0)), wag = Math.sin(T * 40) * 0.15; for (let i = 0; i < N; i++) { const u = i / (N - 1); tail.at(i, tip.x + (far.x - tip.x) * u * 1.7, tip.y + (far.y - tip.y) * u * u * 2.4, tip.z + (far.z - tip.z) * u + wag * u * u, 1 - u * 0.38); } tail.done();
      const gap = (p.height - fallen()) * U; floor.position.y = CY - STAND + lie - gap; board.position.y = p.height * U + STAND - 0.42; const off = (fallen() * U) % 1; marks.forEach((m, i) => { m.position.y = i + off - 1.5; m.visible = m.position.y > floor.position.y + 0.3; });
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', `Belly turned ${fmt(Math.min(180, net()))}° of 180°`); s.read('b', 'Zero in total, all the time'); s.read('c', landed ? (ok ? 'It lands on its feet' : net() > 60 ? 'Not finished: a hard landing on its side' : 'It lands on its back') : T <= 0 ? 'Upside down, not turning' : `Fallen ${fmt(fallen(), 1)} m in ${fmt(T, 2)} s`);
    },
  };
}

// ---------- a bicycle, one unit = 0.59 metres ----------

function bike(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), K = 1.7, all = s.group(), lean = s.group(), fork = s.group(), RR = 0.3, RF = 0.35; root.add(all); all.scale.setScalar(K); all.add(lean); all.position.x = -0.5;
  const wheel = (r) => { const g = s.group(s.ring(r - 0.017, 0.017, 'black', { rough: 0.85 }), s.lathe([[r - 0.05, -0.011], [r - 0.034, -0.012], [r - 0.03, 0], [r - 0.034, 0.012], [r - 0.05, 0.011]], 'steel', { rot: [Math.PI / 2, 0, 0], seg: 72, rough: 0.25 }), s.cyl(0.016, 0.1, 'steel', { rot: [Math.PI / 2, 0, 0] }), ...[-0.03, 0.03].map((z) => s.cyl(0.028, 0.006, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, z] }))); const spokes = s.many(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 6), 28, 'steel', { cast: false }), at = new THREE.Vector3(), way = new THREE.Vector3(), lay = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, b = a + (i % 4 < 2 ? 1.1 : -1.1), z = i % 2 ? 0.03 : -0.03, l = r - 0.045; at.set(0.025 * Math.cos(b), 0.025 * Math.sin(b), z); way.set(l * Math.cos(a), l * Math.sin(a), 0).sub(at); const d = way.length(); at.addScaledVector(way, 0.5); spokes.turn(i, at.x, at.y, at.z, [1, d, 1], lay.setFromUnitVectors(UP, way.divideScalar(d))); } spokes.done(); g.add(spokes.mesh); return g; }, rear = wheel(RR), front = wheel(RF); rear.position.set(0, RR, 0); lean.add(rear);
  const bb = [0.42, 0.29, 0], seat = [0.27, 0.88, 0], h1 = [0.775, 0.86, 0], h2 = [0.835, 0.68, 0], bar = (a, b, r = 0.018, c = 'red') => s.tube([a, b], r, c); lean.add(bar([0, RR, 0], bb, 0.012), bar([0, RR, 0], [0.3, 0.76, 0], 0.012), bar(bb, seat), bar([0.3, 0.76, 0], h1), bar(bb, h2), bar(h2, h1, 0.024), s.cyl(0.013, 0.12, 'steel', { at: [0.262, 0.88, 0] }), s.sculpt([{ ball: [0.17, 0.93, 0], r: [0.1, 0.03, 0.075] }, { limb: [[0.2, 0.932, 0], [0.4, 0.925, 0]], r: [0.05, 0.018], flat: [1, 0.55, 1] }], 'black', { cell: 0.01, melt: 0.05, tex: 'leather', texSize: 0.15 })); const crank = s.group(s.lathe([[0.066, -0.004], [0.094, -0.004], [0.098, 0], [0.094, 0.004], [0.066, 0.004]], 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.045] }), ...[0, 1, 2, 3, 4].map((i) => s.box(0.012, 0.08, 0.006, 'steel', { at: [0.04 * Math.sin(i * 1.257), 0.04 * Math.cos(i * 1.257), 0.045], rot: [0, 0, -i * 1.257] })), s.cyl(0.014, 0.17, 'steel', { rot: [Math.PI / 2, 0, 0] }), ...[1, -1].flatMap((k) => [s.box(0.18, 0.022, 0.012, 'steel', { at: [k * 0.08, 0, k * 0.075] }), s.box(0.09, 0.02, 0.07, 'black', { at: [k * 0.165, 0, k * 0.12] })]));
  lean.add(s.cyl(0.035, 0.012, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, RR, 0.045] }), ...[1, -1].map((k) => s.tube([[0, RR + k * 0.035, 0.045], [bb[0], bb[1] + k * 0.095, 0.045]], 0.0045, 'iron')), s.cyl(0.032, 0.17, 'accent', { at: [0.58, 0.53, 0], rot: [0, 0, -0.82] }), s.cyl(0.018, 0.03, 'white', { at: [0.655, 0.598, 0], rot: [0, 0, -0.82] })); crank.position.set(...bb); lean.add(crank);
  // Fork and handlebar turn round the tilted steering axis.
  fork.position.set(...h2); fork.rotation.z = TILT; const inner = s.group(); fork.add(inner); lean.add(fork); const loc = (x, y) => { const dx = x - h2[0], dy = y - h2[1]; return [dx * Math.cos(TILT) + dy * Math.sin(TILT), -dx * Math.sin(TILT) + dy * Math.cos(TILT), 0]; }, hub = loc(BASE, RF), top = loc(0.75, 0.96); inner.add(bar([0, 0.02, 0.05], [hub[0], hub[1], 0.05], 0.013), bar([0, 0.02, -0.05], [hub[0], hub[1], -0.05], 0.013), bar([0, 0, 0], [0, top[1], 0], 0.016, 'steel'), s.cyl(0.013, 0.56, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0.02, top[1], 0] }), s.cyl(0.02, 0.11, 'black', { rot: [Math.PI / 2, 0, 0], at: [0.02, top[1], 0.24] }), s.cyl(0.02, 0.11, 'black', { rot: [Math.PI / 2, 0, 0], at: [0.02, top[1], -0.24] })); front.position.set(...hub); inner.add(front);
  const who = person(s, { h: 1.68, shirt: 'accent' }), helmet = s.sculpt([{ ball: [0, 0.165, -0.012], r: [0.118, 0.108, 0.15] }, { ball: [0, -0.52, 0.06], r: 0.62, cut: true, melt: 0.01 }, ...[-0.06, 0, 0.06].map((x) => ({ limb: [[x, 0.3, 0.1], [x * 0.8, 0.3, -0.13]], r: [0.034, 0.034], flat: [0.45, 1.3, 1], cut: true, melt: 0.01 }))], 'white', { cell: 0.011, melt: 0.03, rough: 0.35 }); who.joints.head.add(helmet); who.rotation.y = Math.PI / 2; who.position.set(0.24, 0.06, 0); lean.add(who); const push = s.arrow('hot', { r: 0.05 }), post = s.box(0.014, 3, 0.014, 'muted', { at: [-0.1, 1.5, 0], cast: false }); root.add(push, post); s.label('upright', () => root.visible && !down && [-0.1, 3.0, 0], { side: 'top', plain: true }); s.label('a push', () => root.visible && seen > 0 && [0, 2.45, -1.6], { side: 'top', tone: 'hot' }); s.label('leaning and steering drawn twice as strong', () => root.visible && [-0.2, 0.02, 1.4], { side: 'bottom', plain: true });
  const dash = s.many(new THREE.BoxGeometry(0.5, 0.012, 0.07), 80, 'white', { cast: false }), trackF = s.rope(90, 'accent', { r: 0.018 }), trackR = s.rope(90, '#5f5d58', { r: 0.012 }); root.add(s.disc(6.7, s.c.dark ? '#46474a' : '#b4b5b1', { tex: false, at: [0, 0.003, 0], seg: 96 }), dash.mesh, trackF.bodies.mesh, trackF.joints.mesh, trackR.bodies.mesh, trackR.joints.mesh);
  let q = [0, 0, 0, 0], head = 0, X = 0, Z = 0, T = 0, roll = 0, kick = 0, seen = 0, down = 0, clock = 1, data = [], pts = [], side = 1; const again = () => { q = [0.004, 0, 0, 0]; head = X = Z = 0; down = 0; pts = []; data = []; T = 0; kick = seen = 0; }, shove = () => { if (down) again(); kick = 0.35; seen = 0.9; side = 1; };
  s.anchor('track', () => root.visible && [-0.5 + K * BASE, 0.12, 0.05]); s.anchor('front', () => root.visible && [-0.5 + K * BASE, 0.75, 0.05]); s.anchor('rider', () => root.visible && [who.getWorldPosition(new THREE.Vector3()).x + 0.05, 2.15 * Math.cos(lean.rotation.x), 2.15 * Math.sin(lean.rotation.x)]); s.anchor('road', () => root.visible && pts.length > 30 && toBike(pts[pts.length - 26][0], pts[pts.length - 26][1])); again();
  const toBike = (x, z) => { const a = (x - X) * K, b = (z - Z) * K, c = Math.cos(head), n = Math.sin(head); return [-0.5 + a * c + b * n, 0.015, -a * n + b * c]; };
  const accel = (y, v) => { const [f, d, fd, dd] = y; if (p.steer === 'lock') return [(-G * K0[0] * f) / M[0], 0]; const Td = p.steer === 'rider' ? 160 * f + 40 * fd - 20 * d - 2 * dd : 0, r1 = -(v * (C1[0] * fd + C1[1] * dd) + G * K0[0] * f + (G * K0[1] + v * v * K2[0]) * d), r2 = Td - (v * (C1[2] * fd + C1[3] * dd) + G * K0[1] * f + (G * K0[2] + v * v * K2[1]) * d), D = M[0] * M[2] - M[1] ** 2; return [(M[2] * r1 - M[1] * r2) / D, (M[0] * r2 - M[1] * r1) / D]; };
  return {
    root, again, push: shove,
    chart(ctx, w, h, c) { const x1 = Math.max(8, T); strip(ctx, w, h, c, { series: [{ data: data.map((d) => [d[0], clamp(d[1], -24, 24)]), color: c.warn, width: 2.6 }, { data: data.map((d) => [d[0], clamp(d[2], -24, 24)]), color: c.accent, width: 2.6 }], xmin: x1 - 8, xmax: x1, ymin: -15, ymax: 15, top: '15°', unit: 'right', bottom: 'last 8 seconds →', names: [['lean', clamp(q[0] / DEG, -15, 15), c.warn], ['steering', clamp(q[1] / DEG, -15, 15), c.accent]] }); },
    update(dt) {
      const v = p.speed / 3.6; if (down) { down += dt; q[0] = Math.sign(q[0]) * Math.min(1.35 / 2, Math.abs(q[0]) + dt * (0.4 + down * 2)); if (down > 4) { again(); } }
      const go = down ? Math.max(0, 1 - down * 1.5) : 1, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; if (kick > 0) kick -= dt; seen -= dt;
      for (let i = 0; i < n && !down; i++) { const [a, b] = accel(q, v); q[2] += (a + (kick > 0 ? side * 1.3 : 0)) * h; q[3] += b * h; q[0] += q[2] * h; q[1] += q[3] * h; q[1] = clamp(q[1], -0.6, 0.6); if (Math.abs(q[0]) > 0.34) { down = 0.001; } }
      head += ((v * go * Math.cos(TILT) * q[1]) / BASE) * dt; X += v * go * Math.cos(head) * dt; Z += v * go * Math.sin(head) * dt; T += dt; roll += v * go * dt; rear.rotation.z = -roll / RR; front.rotation.z = -roll / RF; crank.rotation.z = -roll / RR / 2.4;
      lean.rotation.x = q[0] * 2; inner.rotation.y = -q[1] * 2 * (down ? 0.7 : 1); const c = -roll / RR / 2.4, J = who.joints, on = p.steer === 'rider'; for (const [n2, o] of [['l', 0], ['r', Math.PI]]) { const u = Math.sin(-c + o); J[`${n2}Leg`].rotation.x = -1.0 - 0.42 * u; J[`${n2}Shin`].rotation.x = 1.15 + 0.4 * Math.sin(-c + o + 1.1); J[`${n2}Arm`].rotation.set(on ? -1.12 : 0.1, 0, (n2 === 'l' ? 1 : -1) * 0.1); J[`${n2}Fore`].rotation.x = on ? -0.25 + (n2 === 'l' ? 1 : -1) * q[1] * 0.8 : -0.15; } J.body.rotation.x = on ? 0.42 : 0.12; J.head.rotation.x = on ? -0.35 : -0.05;
      push.visible = seen > 0; if (push.visible) push.set([0, 2.35, -1.75], [0, 2.35, -0.55]); post.visible = !down;
      let i = 0; const SP = 1.6, HX = 5; for (let a = -HX; a < HX; a++) for (let b = -4; b < 4; b++, i++) { const wx = (Math.floor(X / SP) + a + 0.5) * SP, wz = (Math.floor(Z / SP) + b + 0.5) * SP, o = toBike(wx, wz); const r = Math.hypot(o[0], o[2]); dash.turn(i, o[0], 0.008, o[2], r > 6.4 ? 0.001 : 1, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), head)); } dash.done();
      if (!pts.length || Math.hypot(X - pts.at(-1)[0], Z - pts.at(-1)[1]) > 0.09) { pts.push([X, Z, X + BASE * Math.cos(head), Z + BASE * Math.sin(head)]); if (pts.length > 88) pts.shift(); } if (pts.length > 2) { trackR.set([...pts.map((o) => toBike(o[0], o[1])), [-0.5, 0.015, 0]].slice(-90)); trackF.set([...pts.map((o) => toBike(o[2], o[3])), [-0.5 + K * BASE, 0.015, 0]].slice(-90)); } trackR.show(pts.length > 2); trackF.show(pts.length > 2);
      if (!data.length || T - data.at(-1)[0] > 0.04) { data.push([T, q[0] / DEG, q[1] / DEG]); if (data.length > 220) data.shift(); }
      if ((clock += dt) < 0.1) return; clock = 0; const side2 = (x) => (Math.abs(x) < 0.3 ? 'Straight' : `${fmt(Math.abs(x), 1)}° to the ${x > 0 ? 'right' : 'left'}`); s.read('a', side2(q[0] / DEG)); s.read('b', p.steer === 'lock' ? 'Locked' : side2(q[1] / DEG)); const ok = p.speed > 15.4 && p.speed < 21.7; s.read('c', down ? (Math.abs(q[0]) > 0.6 ? 'It has fallen over' : 'It falls over') : p.steer === 'lock' ? 'It cannot steer back under itself' : p.steer === 'rider' ? 'Small turns of the handlebar keep it up' : ok ? 'It steers itself upright' : p.speed <= 15.4 ? 'Too slow to save itself' : 'It drifts slowly into a curve');
    },
  };
}
