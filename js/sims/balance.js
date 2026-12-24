// How you keep your balance. A cabin on a swell with the chalk pad of the inner ear beside it, a head cut open at the height
// of the eyes that shakes while it reads, and a person on one leg who is held up by a slow, noisy control loop.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';
import { person } from '../sim/props.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, G = 9.81;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'balance',
  label: 'A ship’s cabin cut open: a passenger reads while the cabin rises and falls, and a large model of the chalk pad in the ear moves with it',
  shadow: 6,
  views: {
    home: { from: [0.6, 3.1, 10.2], at: [0.1, 2.0, 0] },
    ride: { from: [0.6, 3.1, 10.2], at: [0.1, 2.0, 0] },
    pad: { from: [3.5, 2.6, 5.6], at: [2.6, 1.75, 0] },
    cabin: { from: [-0.2, 2.6, 8.0], at: [-1.15, 1.95, 0] },
    head: { from: [0.9, 5.2, 8.2], at: [0.1, 1.95, -0.4] },
    section: { from: [0.55, 3.9, 3.1], at: [-1.35, 1.25, 0.05] },
    stand: { from: [0.4, 2.7, 9.2], at: [0.25, 1.95, 0] },
    foot: { from: [2.2, 2.6, 5.6], at: [2.05, 1.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'ride', options: [{ value: 'ride', label: 'Reading below deck' }, { value: 'head', label: 'A head that shakes' }, { value: 'stand', label: 'On one leg' }] },
    wave: { label: 'Time from wave to wave', min: 1, max: 10, step: 0.5, value: 6, unit: 's', digits: 1, when: (p) => p.mode === 'ride' },
    push: { label: 'Strongest push up and down', min: 0, max: 1.5, step: 0.1, value: 1, unit: 'm/s²', digits: 1, when: (p) => p.mode === 'ride' },
    gaze: { label: 'The eyes are on', value: 'book', options: [{ value: 'book', label: 'The book' }, { value: 'window', label: 'The horizon' }], when: (p) => p.mode === 'ride' },
    moves: { label: 'What shakes', value: 'head', options: [{ value: 'head', label: 'The head' }, { value: 'page', label: 'The page' }], when: (p) => p.mode === 'head' },
    rate: { label: 'Shakes per second', min: 0.2, max: 3, step: 0.1, value: 2, digits: 1, when: (p) => p.mode === 'head' },
    swing: { label: 'Swing to each side', min: 2, max: 15, step: 1, value: 10, unit: '°', digits: 0, when: (p) => p.mode === 'head' },
    organ: { label: 'The balance organ works', value: true, when: (p) => p.mode !== 'ride' },
    eyes: { label: 'Eyes open', value: false, when: (p) => p.mode === 'stand' },
    foam: { label: 'A soft mat under the foot', value: false, when: (p) => p.mode === 'stand' },
    finger: { label: 'One fingertip touches the wall', value: false, when: (p) => p.mode === 'stand' },
  },
  actions: { stand: { label: 'Stand on one leg', primary: true }, again: 'Start again' },
  readouts: {
    a: { ride: 'The ear reports', head: 'Turned at this moment', stand: 'This try' },
    b: { ride: 'The eyes report', head: 'The eyes in the head turn', stand: 'Average of many tries' },
    c: { ride: 'The cabin rises and falls', head: 'The picture slips by up to', stand: 'The body strays by about' },
    d: { ride: 'Would be sick after two hours', head: 'The word is', stand: 'What helps' },
  },
  notes: {
    chalk: { title: 'Grains of chalk', text: 'They are heavier than what is round them. When the head is pushed up, they lag behind and pull the hairs down.' },
    reader: { title: 'The reader', text: 'Book, table and walls move together. So the eyes find that nothing moves.' },
    ring: { title: 'Ring of fluid', text: 'There are three on each side. This one lies nearly level and notices when you shake your head.' },
    eyeball: { title: 'The eye', text: 'It turns against the head by the same angle. So it stays on the word.' },
    sole: { title: 'Under the sole', text: 'The red dot is where the foot presses. It has to stay ahead of the body, and it cannot leave the foot.' },
    middle: { title: 'Middle of the body', text: 'If it gets past the edge of the foot, no muscle in the ankle can bring it back.' },
  },
  anchors: ['outside', 'signs', 'word', 'page', 'wall', 'mat', 'nerve'],
  chart: { height: 146, label: 'How many people would be sick for each time between waves, how head and eyes turn, or how body and foot pressure sway' },

  build(s) {
    const { p } = s, scenes = { ride: cabin(s), head: shaking(s), stand: oneLeg(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        stand() { if (p.mode !== 'stand') s.set('mode', 'stand'); scenes.stand.start(); },
        again() { for (const [k, v] of Object.entries({ wave: 6, push: 1, gaze: 'book', moves: 'head', rate: 2, swing: 10, organ: true, eyes: false, foam: false, finger: false })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- below deck ----------

/** How strongly a movement of f hertz counts for seasickness: the weighting Wf of the standard ISO 2631-1. */
export function weigh(f) {
  const quad = (f0, q) => [1 - (f / f0) ** 2, f / (q * f0)], abs = ([a, b]) => Math.hypot(a, b);
  return ((f / 0.08) ** 2 / abs(quad(0.08, Math.SQRT1_2)) / abs(quad(0.63, Math.SQRT1_2)) / abs(quad(0.25, 0.86))) * (abs(quad(0.0625, 0.8)) / abs(quad(0.1, 0.8))) * (0.0625 / 0.1) ** 2;
}
/** Per cent of people who would be sick after `hours` of going up and down with this strongest push (m/s²) and time per wave. */
export const sick = (push, wave, hours = 2) => ((weigh(1 / wave) * push) / Math.SQRT2) * Math.sqrt(hours * 3600) / 3;

const METRE = 0.2; // the rise and fall is drawn smaller than the cabin: one metre is 0.2 units
function cabin(s) {
  const { p, THREE } = s, { root, take, on } = own(s), CX = -1.75; root.add(s.ground(0));
  // Outside, at rest: sky, sea and the horizon on a painted board. The cabin moves in front of it.
  const view = s.paint(512, 512, (ctx, w, h) => { const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5); sky.addColorStop(0, '#7fb2d6'); sky.addColorStop(1, '#e6eee6'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.5); const sea = ctx.createLinearGradient(0, h * 0.5, 0, h); sea.addColorStop(0, '#2f6f92'); sea.addColorStop(1, '#123f58'); ctx.fillStyle = sea; ctx.fillRect(0, h * 0.5, w, h * 0.5); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 46; i++) { const y = h * (0.52 + 0.48 * ((i / 46) ** 1.6)), x = (i * 197) % w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 + i, y); ctx.stroke(); } });
  take(s.textured(new THREE.PlaneGeometry(4.5, 4.4), view, { plain: true }), CX, 2.35, -1.75); take(s.box(4.7, 4.6, 0.08, 'darkwood', { at: [CX, 2.35, -1.82], r: 0.02 })); for (const x of [-1.9, 1.9]) take(s.box(0.14, 0.2, 0.9, 'darkwood', { at: [CX + x, 0.1, -1.8] }));
  // The cabin: floor, ceiling, one side wall and a back wall with a round window.
  const cab = take(s.group()), W = 3.7, H = 2.75, D = 1.9, WIN = [0.55, 1.62, 0.56], wall = new THREE.Shape(); wall.moveTo(-W / 2, 0); wall.lineTo(W / 2, 0); wall.lineTo(W / 2, H); wall.lineTo(-W / 2, H); wall.closePath(); const hole = new THREE.Path(); hole.absellipse(WIN[0], WIN[1], WIN[2], WIN[2], 0, TAU); wall.holes.push(hole);
  const back = new THREE.ExtrudeGeometry(wall, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }); cab.add(s.mesh(back, '#e8e2d0', { at: [0, 0, -D / 2], rough: 0.8 }), s.box(W + 0.16, 0.12, D + 0.1, 'planks', { at: [0, -0.06, 0] }), s.box(W + 0.16, 0.1, D + 0.1, 'white', { at: [0, H + 0.05, 0] }), s.box(0.08, H, D, '#ddd6c2', { at: [-W / 2 - 0.04, H / 2, 0] }));
  cab.add(s.ring(WIN[2] + 0.03, 0.055, 'copper', { at: [WIN[0], WIN[1], -D / 2 + 0.09] })); for (let i = 0; i < 8; i++) cab.add(s.ball(0.03, 'gold', { at: [WIN[0] + Math.cos((i / 8) * TAU) * (WIN[2] + 0.03), WIN[1] + Math.sin((i / 8) * TAU) * (WIN[2] + 0.03), -D / 2 + 0.15] }));
  cab.add(s.box(0.85, 0.5, 1.2, 'darkwood', { at: [-1.2, 0.25, 0.05] }), s.box(0.85, 0.14, 1.2, 'accent', { at: [-1.2, 0.57, 0.05], r: 0.05 }), s.box(0.16, 0.95, 1.2, 'accent', { at: [-1.68, 1.05, 0.05], r: 0.05 }), s.box(0.95, 0.07, 0.85, 'wood', { at: [0.3, 1.0, -0.4] }), s.cyl(0.05, 1.0, 'steel', { at: [0.3, 0.5, -0.4] }), s.cyl(0.09, 0.17, 'white', { at: [0.55, 1.12, -0.45], top: 0.11 }));
  const who = person(s, { h: 2.55, shirt: 'teal', trousers: '#46506a', sleeves: 'long' }); who.rotation.y = Math.PI / 2; who.position.set(-1.2, -0.62, 0.05); cab.add(who); who.pose({ lLeg: [-1.5, 0, 0.05], rLeg: [-1.5, 0, -0.05], lShin: [1.45, 0, 0], rShin: [1.45, 0, 0], lArm: [-0.62, 0, 0.02], rArm: [-0.62, 0, -0.02], lFore: [-0.95, 0, -0.18], rFore: [-0.95, 0, 0.18] });
  const book = s.group(...[-1, 1].map((k) => s.box(0.02, 0.4, 0.3, 'white', { at: [0, 0, k * 0.148], rot: [0, k * 0.16, 0], r: 0.004 })), ...[-1, 1].map((k) => s.box(0.02, 0.43, 0.32, 'red', { at: [0.022, 0, k * 0.155], rot: [0, k * 0.16, 0], r: 0.004 }))); book.position.set(-0.36, 1.32, 0.05); book.rotation.z = -0.62; cab.add(book);
  const sight = s.rope(1, 'warn', { r: 0.012, plain: true, cast: false }); cab.add(sight.bodies.mesh, sight.joints.mesh);
  // The pad of the ear that hangs upright: skin with hair cells on the left, jelly and grains of chalk on the right.
  const PX = 2.55, PY = 1.85, HI = 2.5, DEEP = 0.9; take(s.cyl(0.95, 0.12, 'darkwood', { at: [PX, 0.06, 0] })); take(s.cyl(0.05, 0.5, 'steel', { at: [PX - 0.45, 0.35, 0] })); take(s.box(0.3, HI, DEEP, '#d98a93', { at: [PX - 0.62, PY, 0], r: 0.1, rough: 0.5 }));
  const ROWS = 8, COLS = 3, N = ROWS * COLS, cellAt = (i) => [PY - HI / 2 + 0.2 + ((i % ROWS) + 0.5) * ((HI - 0.4) / ROWS), (Math.floor(i / ROWS) - 1) * 0.28], cells = take(s.many(new THREE.CapsuleGeometry(0.085, 0.2, 5, 14).rotateZ(Math.PI / 2), N, '#8a6bb0', { rough: 0.4 })), hairs = take(s.many(new THREE.CylinderGeometry(0.022, 0.03, 1, 8), N * 3, '#5d3f86', { cast: false })); for (let i = 0; i < N; i++) { const [y, z] = cellAt(i); cells.at(i, PX - 0.46, y, z); } cells.done();
  const slab = take(s.group(), PX, PY, 0); slab.add(s.box(0.34, HI - 0.25, DEEP - 0.04, '#e9d9a4', { at: [0.18, 0, 0], r: 0.1, opacity: 0.72, rough: 0.25 })); const rand = s.rng(4), GR = 240, grains = s.many(new THREE.CylinderGeometry(0.045, 0.045, 0.17, 6), GR, 'white', { rough: 0.5 }), q = new THREE.Quaternion(), e = new THREE.Euler(); slab.add(grains.mesh); for (let i = 0; i < GR; i++) { q.setFromEuler(e.set(rand() * 6, rand() * 6, rand() * 6)); grains.turn(i, 0.36 + 0.13 * rand(), rand.range(-1, 1) * (HI / 2 - 0.2), rand.range(-1, 1) * (DEEP / 2 - 0.06), rand.range(0.7, 1.15), q); } grains.done();
  s.label('pad in the ear', on(() => [PX, PY + HI / 2 + 0.12, 0]), { side: 'top' });
  // Two arrows on a stand: the movement that the ear reports and the one that the eyes report.
  const SX = 0.92, base = 1.9; take(s.box(1.0, 0.1, 0.5, 'darkwood', { at: [SX, 0.05, 0.75] })); take(s.box(0.05, 1.75, 0.05, 'steel', { at: [SX, 0.95, 0.75] })); take(s.box(0.95, 0.05, 0.1, 'steel', { at: [SX, base, 0.75] })); const says = { ear: take(s.arrow('good', { r: 0.06 })), eye: take(s.arrow('warn', { r: 0.06 })) }, dots = { ear: take(s.ball(0.09, 'good', { at: [SX - 0.3, base, 0.75] })), eye: take(s.ball(0.09, 'warn', { at: [SX + 0.3, base, 0.75] })) }; void dots;
  s.label('ear', on(() => [SX - 0.3, base - 0.12, 0.8]), { side: 'bottom', tone: 'good' }); s.label('eyes', on(() => [SX + 0.3, base - 0.12, 0.8]), { side: 'bottom', tone: 'warn' });
  s.keepClear(on(() => [CX - 1.3, cab.position.y + 2.05, 0.3]), on(() => [CX + 1.2, cab.position.y + 0.95, 0.3]));
  s.anchor('chalk', on(() => [PX + 0.45, slab.position.y + 0.5, 0.3])); s.anchor('reader', on(() => [CX - 1.05, cab.position.y + 2.05, 0.3])); s.anchor('outside', on(() => [CX + WIN[0], cab.position.y + WIN[1], -0.9])); s.anchor('signs', on(() => [SX, base + 0.35, 0.75]));
  let phase = 0, look = 0, clock = 0; const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), up3 = [1, 0.62, 0.3];
  return {
    root, start() { phase = 0; },
    update(dt) {
      const w = TAU / p.wave; phase = (phase + w * dt) % TAU; const rise = p.push / w ** 2, a = -p.push * Math.sin(phase); cab.position.set(CX, 0.95 + rise * METRE * Math.sin(phase), 0);
      // The chalk hangs on the hairs: its weight pulls them down all the time, more so when the head is pushed upwards. Enlarged.
      const lag = -0.15 * (1 + (4.5 * a) / G); slab.position.y = PY + lag; let k = 0; for (let i = 0; i < N; i++) { const [y, z] = cellAt(i); for (let j = 0; j < 3; j++) { const len = 0.4 * lerp(1, up3[j], 0.35), dy = lag * lerp(1, up3[j], 0.35); d.set(len, dy, 0); const l = d.length(); q.setFromUnitVectors(up, d.divideScalar(l)); hairs.turn(k++, PX - 0.36 + len / 2, y + 0.045 * (j - 1) + dy / 2, z, [1, l, 1], q); } } hairs.done();
      says.ear.dir([SX - 0.3, base, 0.75], [0, 1, 0], a * 0.75); says.eye.dir([SX + 0.3, base, 0.75], [0, 1, 0], p.gaze === 'window' ? a * 0.75 : 0);
      look += ((p.gaze === 'window' ? 1 : 0) - look) * Math.min(1, dt * 5); who.joints.head.rotation.set(lerp(0.42, -0.02, look), lerp(0, 0.75, look), 0); const eye = [-0.98, 1.74, 0.0]; sight.set([eye, look > 0.5 ? [WIN[0] - 0.05, WIN[1] - cab.position.y + 1.05, -D / 2] : [-0.42, 1.36, 0.03]]);
      if ((clock -= dt) < 0) { clock = 0.12; const n = sick(p.push, p.wave), some = p.push > 0.02; s.read('a', !some ? 'nothing moves' : Math.abs(a) < 0.05 ? 'no push at this moment' : `a push ${a >= 0 ? 'up' : 'down'} of ${fmt(Math.abs(a), 1)} m/s²`); s.read('b', !some || p.gaze === 'book' ? 'nothing moves' : 'the same push as the ear'); s.read('c', some ? (2 * rise < 1 ? `by ${fmt(200 * rise)} centimetres` : `by ${fmt(2 * rise, 1)} metres`) : 'not at all'); s.read('d', !some ? 'nobody' : p.gaze === 'window' ? `fewer than ${n < 1.5 ? 'one or two' : fmt(Math.round(n))} of 100` : n < 0.5 ? 'hardly anyone' : `about ${fmt(n)} of 100`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, ts = Array.from({ length: 91 }, (_, i) => 1 + i / 10), { mx, my } = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 3, xmin: 1, xmax: 10, ymin: 0, ymax: 30, series: [{ data: ts.map((t) => [t, sick(p.push, t)]), color: c.accent, width: 2.8 }] }), n = sick(p.push, p.wave);
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.wave), my(n), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 10, 20, 30]) label(ctx, `${v}`, X - 8, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [2, 4, 6]) label(ctx, `${v}`, mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '10 s' : 'seconds from wave to wave', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'sick after two hours, of 100 people', X + 8, 26, { color: c.accent, size: 12 });
    },
  };
}

// ---------- the shaking head ----------

/** Eyes that follow what they see: how much of a swing of f hertz they manage, and how many seconds late. */
export const follow = (f) => [1 / Math.hypot(1, f / 1.15), 0.1 * clamp((f - 0.25) / 1.25, 0, 1)];
const REFLEX = 0.98; // share of a turn of the head that the reflex from the ear makes up for
/** Fastest slip of the picture over the back of the eye, in degrees a second. */
export function slip(swing, f, moves, organ) { const w = TAU * f, v = swing * w; if (moves === 'head' && organ) return (1 - REFLEX) * v; const [g, late] = follow(f); return v * Math.hypot(1 - g * Math.cos(w * late), g * Math.sin(w * late)); }
const verdict = (v) => (v <= 3.2 ? 'sharp' : v <= 12 ? 'a little blurred' : 'unreadable');

function shaking(s) {
  const { p, THREE } = s, { root, take, on } = own(s), HX = -1.75, HY = 1.35, FAR = 3.7; root.add(s.ground(0));
  take(s.cyl(1.15, 0.14, 'darkwood', { at: [HX, 0.07, 0] })); take(s.cyl(0.1, 0.4, 'steel', { at: [HX, 0.3, 0] }));
  // The head, sawn through at the height of the eyes. It is built looking along +z and then turned to +x.
  const turn = take(s.group(), HX, 0, 0), skull = s.group(); skull.rotation.y = Math.PI / 2; turn.add(skull); const RX = 0.86, RZ = 1.08, ring = (k, bulge = 0) => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * TAU, c = Math.cos(a), n = Math.sin(a); return [c * RX * k * (1 - 0.1 * Math.max(0, n)), n * RZ * k + bulge * Math.exp(-(((a - Math.PI / 2) / 0.12) ** 2))]; });
  skull.add(s.loft([[0.3, 0.42, 0.46, -0.12], [0.5, 0.44, 0.5, -0.1], [0.62, 0.56, 0.74, 0.02], [0.8, 0.7, 0.92, 0.03], [1.0, 0.8, 1.02, 0.01], [1.18, 0.85, 1.07, 0], [HY - 0.03, 0.86, 1.08, 0]].map(([y, a, b, z]) => ({ at: [0, y, z], r: [a, b] })), 'skin', { steps: 5, seg: 56 }));
  const layer = (k, name, y, look, bulge) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(ring(k, bulge).map(([x, z]) => new THREE.Vector2(x, -z))), { depth: 0.03, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return s.mesh(g, name, { at: [0, y, 0], ...look }); };
  skull.add(layer(1, '#d99a86', HY - 0.03, {}, 0.0), layer(0.94, 'bone', HY - 0.022, { tex: 'bone' })); { const brain = new THREE.Shape(); brain.absellipse(0, 0.2, 0.62, 0.68, 0, TAU); const g = new THREE.ExtrudeGeometry(brain, { depth: 0.03, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-Math.PI / 2); skull.add(s.mesh(g, '#dcaaa6', { at: [0, HY - 0.012, 0], rough: 0.5 })); }
  skull.add(s.sculpt([{ limb: [[0, 0.98, 1.0], [0, 1.12, 1.16], [0, 1.3, 1.04]], r: [0.12, 0.11, 0.07] }], 'skin', { cell: 0.03 })); for (const k of [-1, 1]) skull.add(s.sculpt([{ ball: [k * 0.9, 1.12, -0.02], r: [0.07, 0.22, 0.14], turn: [0, k * 0.4, 0] }, { ball: [k * 0.95, 1.14, 0.0], r: [0.05, 0.13, 0.08], cut: true }], 'skin', { cell: 0.03 }));
  // Two eyeballs in their sockets, and the level ring of fluid on each side.
  const eyes = [-1, 1].map((k) => { const at = [k * 0.34, HY + 0.02, 0.76], socket = s.ball(0.27, '#c97f74', { at: [at[0], HY - 0.19, at[2] - 0.16], cast: false }); skull.add(socket); const g = s.group(s.ball(0.235, 'white', { rough: 0.2 }), s.ball(0.12, '#3b7a9c', { at: [0, 0, 0.142], rough: 0.2 }), s.ball(0.066, 'black', { at: [0, 0, 0.2], rough: 0.1 })); g.position.set(...at); skull.add(g); return g; });
  const loops = [-1, 1].map((k) => { const g = s.group(s.ring(0.17, 0.045, '#8db6c4', { rot: [Math.PI / 2, 0, 0], rough: 0.3 }), s.ball(0.085, '#f0b86a', { at: [0, 0, 0.17], rough: 0.4 })); g.position.set(k * 0.6, HY + 0.05, -0.12); skull.add(g); return g; });
  const wires = [-1, 1].map((k) => { const pts = [[k * 0.5, HY + 0.04, -0.05], [k * 0.28, HY + 0.06, -0.3], [k * 0.08, HY + 0.06, -0.28], [-k * 0.05, HY + 0.06, 0.1], [k * 0.22, HY + 0.06, 0.42], [k * 0.34, HY + 0.06, 0.56]]; skull.add(s.tube(pts, 0.022, 'nerve', { rough: 0.5 })); return new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))); });
  const SP = 10, sparks = s.many('ball', SP * 2, 'hot', { r: 0.045, cast: false }); skull.add(sparks.mesh);
  // The page stands on an arm that turns about the head, so that "the page moves" is the same turn as "the head moves".
  const arm = take(s.group(), HX, 0, 0), letters = s.paint(256, 320, (ctx, w, h) => { ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#20242b'; ctx.font = '700 64px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WORD', w / 2, 180); ctx.fillStyle = '#b9b5aa'; for (let i = 0; i < 3; i++) { ctx.fillRect(36, 40 + i * 24, 184, 7); ctx.fillRect(36, 232 + i * 24, 184, 7); } }), sheet = s.textured(new THREE.PlaneGeometry(1.0, 1.25), letters, { rough: 0.9 }); sheet.position.set(FAR - 0.03, HY, 0); sheet.rotation.y = -Math.PI / 2; arm.add(sheet, s.box(0.04, 1.29, 1.04, 'wood', { at: [FAR + 0.01, HY, 0], r: 0.01 }), s.cyl(0.035, 0.8, 'steel', { at: [FAR + 0.04, 0.4, 0] }), s.cyl(0.32, 0.08, 'darkwood', { at: [FAR + 0.04, 0.04, 0] }));
  const beams = [0, 1].map(() => { const r = s.rope(1, 'warn', { r: 0.014, plain: true, cast: false }); take(r.bodies.mesh); take(r.joints.mesh); return r; });
  // What arrives at the back of the eye: the word, smeared by the slip of the last twentieth of a second.
  const seen = s.paint(512, 224, () => {}), PW = 3.0, PH = PW * (224 / 512), SCREEN = [0.45, 2.85, -1.9]; take(s.box(PW + 0.16, PH + 0.16, 0.07, 'darkwood', { at: [SCREEN[0], SCREEN[1], SCREEN[2] - 0.05], r: 0.02 })); take(s.textured(new THREE.PlaneGeometry(PW, PH), seen, { plain: true }), ...SCREEN); for (const x of [-1.2, 1.2]) take(s.cyl(0.04, SCREEN[1] - 0.6, 'steel', { at: [SCREEN[0] + x, (SCREEN[1] - 0.6) / 2, SCREEN[2] - 0.06] }));
  s.label('what the eye sees', on(() => [SCREEN[0], SCREEN[1] + PH / 2 + 0.1, SCREEN[2]]), { side: 'top' }); s.keepClear(on(() => [SCREEN[0] - PW / 2, SCREEN[1] + PH / 2, SCREEN[2]]), on(() => [SCREEN[0] + PW / 2, SCREEN[1] - PH / 2, SCREEN[2]]));
  const local = new THREE.Vector3(), eyeSpot = () => skull.localToWorld(local.set(0.34, HY + 0.2, 0.9)); s.anchor('ring', on(() => skull.localToWorld(local.set(0.6, HY + 0.12, -0.12)))); s.anchor('eyeball', on(eyeSpot)); s.anchor('nerve', on(() => skull.localToWorld(local.set(0.1, HY + 0.1, -0.25)))); s.anchor('word', on(() => [SCREEN[0] - 0.9, SCREEN[1] - PH / 2 + 0.05, SCREEN[2] + 0.05])); s.anchor('page', on(() => arm.localToWorld(local.set(FAR, HY + 0.64, 0))));
  let phase = 0, time = 0, clock = 0, tape = 0, hist = [], spark = 0;
  /** Angles in degrees at a phase: head, page, and the direction in which the eyes look (all seen from the room). */
  const at = (ph) => { const x = p.swing * Math.sin(ph), head = p.moves === 'head' ? x : 0, page = p.moves === 'head' ? 0 : x; if (p.moves === 'head' && p.organ) return { head, page, gaze: head * (1 - REFLEX) }; const [g, late] = follow(p.rate), eye = g * p.swing * Math.sin(ph - TAU * p.rate * late); return p.moves === 'head' ? { head, page, gaze: head - eye } : { head, page, gaze: eye }; };
  return {
    root, start() { phase = 0; hist = []; time = 0; },
    update(dt) {
      phase += TAU * p.rate * dt; time += dt; const { head, page, gaze } = at(phase); turn.rotation.y = head * RAD; arm.rotation.y = page * RAD; for (const e of eyes) e.rotation.y = (gaze - head) * RAD;
      beams.forEach((b, i) => { const o = skull.localToWorld(new THREE.Vector3((i ? 1 : -1) * 0.34, HY + 0.02, 0.98)); b.set([[o.x, o.y, o.z], [HX + Math.cos(gaze * RAD) * (FAR - 0.06), HY + 0.02, -Math.sin(gaze * RAD) * (FAR - 0.06)]]); });
      const live = p.organ && p.moves === 'head'; spark += dt * 0.9; for (let k = 0; k < 2; k++) for (let i = 0; i < SP; i++) { const u = (i / SP + spark) % 1; if (!live) sparks.hide(k * SP + i); else { wires[k].getPointAt(u, local); sparks.at(k * SP + i, local.x, local.y + 0.02, local.z); } } sparks.done(); for (const l of loops) l.children[1].visible = p.organ, l.children[0].material = s.mat(p.organ ? '#8db6c4' : '#9a948a', { rough: 0.3 });
      if ((tape -= dt) < 0) { tape = 0.02; hist.push([time, p.moves === 'head' ? head : page, gaze - head, page - gaze]); while (hist.length && time - hist[0][0] > 3) hist.shift(); }
      if ((clock -= dt) < 0) {
        clock = 0.1; const v = slip(p.swing, p.rate, p.moves, p.organ), n = 11, ctx = seen.image.getContext('2d'); const off = Array.from({ length: n }, (_, i) => { const q = at(phase - TAU * p.rate * 0.05 * (i / (n - 1))); return q.page - q.gaze; }), mean = off.reduce((x, y) => x + y, 0) / n; ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0, 0, 512, 224); ctx.fillStyle = '#20242b'; ctx.font = '700 118px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 0.2; for (const o of off) ctx.fillText('WORD', 256 - (o - mean) * 90, 116); ctx.globalAlpha = 1; seen.needsUpdate = true;
        const say = (x) => `${fmt(Math.abs(x))}° to the ${x >= 0 ? 'left' : 'right'}`; s.read('a', p.moves === 'head' ? `head ${say(head)}` : `page ${say(page)}`); s.read('b', say(gaze - head)); s.read('c', `${fmt(v, v < 10 ? 1 : 0)}° a second`); s.read('d', verdict(v));
      }
    },
    chart(ctx, w, h, c) {
      const X = 62, t0 = Math.max(0, time - 3), top = Math.max(6, p.swing * 1.15), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 38, c, grid: 2, xmin: 0, xmax: 3, ymin: -top, ymax: top, series: [{ data: hist.map((q) => [q[0] - t0, q[3]]), color: c.hot, width: 2.6 }, { data: hist.map((q) => [q[0] - t0, q[1]]), color: c.accent, width: 2.4 }, { data: hist.map((q) => [q[0] - t0, q[2]]), color: c.warn, width: 2.4 }] });
      label(ctx, 'left', X - 8, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, m.my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'right', X - 8, m.my(-top) - 2, { color: c.muted, size: 11, align: 'right' }); const y = h - 9; label(ctx, p.moves === 'head' ? 'head' : 'page', X, y, { color: c.accent, size: 12 }); label(ctx, 'eyes in the head', X + 46, y, { color: c.warn, size: 12 }); label(ctx, w < 520 ? 'miss' : 'how far they miss the word', X + 152, y, { color: c.hot, size: 12 }); label(ctx, '3 seconds', w - 20, y, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- on one leg ----------

// The body as a rod of 0.95 metres on a foot that is 7.2 centimetres wide. The pressure under the foot follows what the senses
// said 0.12 seconds ago. Each sense that works makes the estimate of the own position less noisy (their weights are fitted).
const HIGH = 0.95, W2 = G / HIGH, EDGE = 0.036, DT = 0.01, LATE = 12, KP = 1.45, KD = 0.42;
const SENSE = { eyes: 8.5, feet: 2.6, mat: 0.5, ear: 1.6, finger: 8 };
const noiseOf = (p) => 0.00758 / Math.sqrt((p.eyes ? SENSE.eyes : 0) + (p.foam ? SENSE.mat : SENSE.feet) + (p.organ ? SENSE.ear : 0) + (p.finger ? SENSE.finger : 0));
function body(rand) {
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) * Math.SQRT2; }, keep = Math.exp(-DT / 0.35), kick = Math.sqrt(1 - keep * keep), hx = new Float64Array(LATE), hv = new Float64Array(LATE), b = { x: 0, v: 0, foot: 0, t: 0, fell: false };
  let n = 0, i = 0; b.reset = (noise) => { hx.fill(0); hv.fill(0); b.x = b.v = b.foot = b.t = 0; b.fell = false; n = gauss() * noise; i = 0; };
  b.step = (noise) => { n = n * keep + gauss() * noise * kick; const j = i++ % LATE, ox = hx[j], ov = hv[j]; hx[j] = b.x + n; hv[j] = b.v + n * 2.2; b.foot += ((clamp(KP * ox + KD * ov, -EDGE, EDGE) - b.foot) * DT) / 0.04; b.v += W2 * (b.x - b.foot) * DT; b.x += b.v * DT; b.t += DT; if (Math.abs(b.x + b.v / Math.sqrt(W2)) > EDGE * 1.02) b.fell = true; };
  return b;
}
/** Tries of at most 45 seconds: add `n` of them to the running sums. */
function tally(sum, noise, n) { for (let k = 0; k < n; k++) { const b = sum.body; b.reset(noise); while (b.t < 45 && !b.fell) { b.step(noise); sum.sq += b.x * b.x; sum.steps += 1; } sum.time += b.t; sum.n += 1; } return sum; }
const fresh = () => ({ body: body(rng(5)), time: 0, sq: 0, steps: 0, n: 0 });
/** For checks: the average of `n` tries with these settings, in seconds, and the usual sway in metres. */
export function average(settings, n = 200) { const q = tally(fresh(), noiseOf(settings), n); return { seconds: q.time / q.n, sway: Math.sqrt(q.sq / q.steps) }; }

function oneLeg(s) {
  const { p, THREE } = s, { root, take, on } = own(s), PX = -1.35, TILT = 3; root.add(s.ground(0)); take(s.box(2.7, 0.14, 1.8, 'planks', { at: [PX, 0.07, 0] })); const mat = take(s.box(1.2, 0.2, 1.2, '#5f86b8', { at: [PX, 0.24, 0], r: 0.07 }));
  const lean = take(s.group(), PX, 0.14, 0), K = 3.6 / 1.7, who = person(s, { h: 3.6, shirt: 'orange', trousers: '#3f4a5e' }), J = who.joints; lean.add(who); who.position.x = -0.2; who.rotation.z = -0.05;
  const lids = [-1, 1].map((k) => { const m = s.ball(0.05 * K * 0.5, 'skin', { cast: false }); m.scale.set(1.15, 0.9, 0.6); m.position.set(k * 0.034, 0.115, 0.093); J.head.add(m); m.scale.multiplyScalar(0.36); return m; });
  const mark = s.ball(0.12, 'cold', { at: [0, HIGH * K, 0.42], rough: 0.3 }); lean.add(mark); const line = s.rope(1, 'cold', { r: 0.014, plain: true, cast: false }); take(line.bodies.mesh); take(line.joints.mesh);
  const wall = take(s.box(0.12, 3.4, 1.6, 'plaster', { at: [PX + 1.55, 1.7, 0] }));
  // The sole, five times as large as life: how far to the side the foot can press, and where the middle of the body is.
  const SX = 2.35, SY = 1.85, UN = 0.6 / EDGE, board = take(s.group(), SX, SY, -0.2); board.add(s.box(2.1, 3.1, 0.1, 'paper', { r: 0.03 })); for (const x of [-0.75, 0.75]) take(s.box(0.09, 0.5, 0.09, 'darkwood', { at: [SX + x, 0.2, -0.28] }));
  const sole = [[-0.34, -1.22], [0, -1.32], [0.32, -1.2], [0.42, -0.85], [0.4, -0.4], [0.44, 0.1], [0.56, 0.55], [0.54, 0.92], [0.36, 1.12], [0.05, 1.22], [-0.26, 1.28], [-0.52, 1.16], [-0.6, 0.85], [-0.56, 0.4], [-0.38, -0.05], [-0.36, -0.5], [-0.42, -0.9]], shape = new THREE.Shape(); { const cv = new THREE.CatmullRomCurve3(sole.map(([x, y]) => new THREE.Vector3(x, y, 0)), true); cv.getPoints(90).forEach((q, i) => (i ? shape.lineTo(q.x, q.y) : shape.moveTo(q.x, q.y))); } const foot = s.mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), 'skin', { at: [0, 0, 0.05], tex: false, rough: 0.8 }); board.add(foot);
  for (const k of [-1, 1]) board.add(s.box(0.022, 2.7, 0.03, 'bad', { at: [k * 0.6, 0, 0.12], r: 0, cast: false })); const press = s.ball(0.11, 'hot', { rough: 0.3 }), mid = s.ball(0.11, 'cold', { rough: 0.3 }); board.add(press, mid); const trail = s.many('ball', 60, 'cold', { r: 0.028, cast: false }); board.add(trail.mesh);
  s.label('sole of the foot', on(() => [SX, SY + 1.6, 0]), { side: 'top' }); s.label('foot presses here', on(() => [SX + press.position.x, SY + press.position.y - 0.1, 0]), { side: 'bottom', tone: 'hot' }); s.label('body is here', on(() => [SX + mid.position.x, SY + mid.position.y + 0.1, 0]), { side: 'top', tone: 'cold' });
  s.keepClear(on(() => [PX - 0.45, 3.9, 0.3]), on(() => [PX + 0.45, 2.4, 0.3])); s.keepClear(on(() => [SX - 0.75, 3.2, 0]), on(() => [SX + 0.75, 0.9, 0]));
  s.anchor('sole', on(() => [SX + press.position.x, SY + press.position.y, 0.05])); s.anchor('middle', on(() => mark.getWorldPosition(new THREE.Vector3()))); s.anchor('mat', on(() => (p.foam ? [PX + 0.45, 0.3, 0.6] : [PX + 0.2, 0.2, 0.35]))); s.anchor('wall', on(() => p.finger && [PX + 1.47, 2.62, 0.25]));
  const b = body(s.rng(21)); let sum = fresh(), key = '', rest = 0, over = 0, clock = 0, hist = [], time = 0, dots = [], left = 0, arms = 0, last = 0; const begin = () => { b.reset(noiseOf(p)); over = 0; dots = []; };
  begin();
  return {
    root, start() { begin(); last = 0; hist = []; time = 0; },
    update(dt, t) {
      const noise = noiseOf(p), k = `${p.eyes}|${p.foam}|${p.organ}|${p.finger}`; if (k !== key) { key = k; sum = fresh(); begin(); last = 0; } if (sum.n < 200) tally(sum, noise, 10);
      if (!b.fell) { left += dt; while (left >= DT) { left -= DT; b.step(noise); if (b.fell) { last = b.t; rest = 1.6; break; } if (b.t > 45) { last = 45; b.fell = true; rest = 1.6; break; } } over = 0; } else { over = Math.min(1, over + dt * 4); rest -= dt; if (rest < 0) begin(); }
      const down = over * over * (3 - 2 * over), y0 = p.foam ? 0.34 : 0.14; mat.visible = p.foam; wall.visible = p.finger; lean.position.y = y0; lean.rotation.z = -Math.atan(b.x / HIGH) * TILT * (1 - down); for (const l of lids) l.visible = !p.eyes;
      arms += (clamp(b.v * 9, -0.5, 0.5) - arms) * Math.min(1, dt * 6); who.pose({ rLeg: [lerp(-0.75, 0, down), 0, 0], rShin: [lerp(1.35, 0, down), 0, 0], lLeg: [0, 0, lerp(-0.03, 0.05, down)], lArm: p.finger ? [-0.1, 0, 1.25 + 0.1 * arms] : [0, 0, 0.55 + arms], rArm: [0, 0, -0.55 + arms], lFore: p.finger ? [0, 0, 0.1] : [-0.15, 0, 0], rFore: [-0.15, 0, 0], head: [0, 0, 0.02 * Math.sin(t)] });
      const M = mark.getWorldPosition(new THREE.Vector3()); line.set([[M.x, M.y, M.z], [M.x, y0 + 0.02, M.z]]);
      press.position.set(b.foot * UN, -0.35, 0.16); mid.position.set(b.x * UN, 0.45, 0.16); time += dt;
      if ((clock -= dt) < 0) { clock = 0.1; hist.push([time, b.x * 100, b.foot * 100]); while (hist.length && time - hist[0][0] > 12) hist.shift(); dots.unshift([b.x * UN]); dots.length = Math.min(dots.length, 60); dots.forEach(([x], i) => trail.at(i, x, 0.45 + 0.011 * i, 0.13, 1 - i / 70)); trail.show(dots.length).done(); const mean = sum.time / sum.n, list = ['ankle and foot', p.organ && 'ear', p.eyes && 'eyes', p.finger && 'fingertip'].filter(Boolean); if (p.foam) { list.shift(); list.push('the foot only a little'); }
        s.read('a', b.fell ? (last >= 45 ? '45 seconds, long enough' : `the other foot came down after ${fmt(last, 1)} seconds`) : b.t < 0.5 ? 'the foot has just left the ground' : `standing for ${fmt(b.t)} ${Math.floor(b.t + 0.5) === 1 ? 'second' : 'seconds'}`); s.read('b', mean > 42 ? `${fmt(mean)} of at most 45 seconds` : `about ${fmt(mean, mean < 10 ? 1 : 0)} seconds`); s.read('c', `${fmt(100 * Math.sqrt(sum.sq / sum.steps), 1)} centimetres to each side`); s.read('d', list.join(', ')); }
    },
    chart(ctx, w, h, c) {
      const X = 62, t0 = Math.max(0, time - 12), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 38, c, grid: 2, xmin: 0, xmax: 12, ymin: -4.5, ymax: 4.5, series: [{ data: [[0, 3.6], [12, 3.6]], color: c.bad, width: 1.2, dash: [4, 4] }, { data: [[0, -3.6], [12, -3.6]], color: c.bad, width: 1.2, dash: [4, 4] }, { data: hist.map((q) => [q[0] - t0, q[2]]), color: c.hot, width: 1.8 }, { data: hist.map((q) => [q[0] - t0, q[1]]), color: c.cold, width: 2.8 }] });
      label(ctx, 'edge', X - 8, m.my(3.6) + 4, { color: c.bad, size: 11, align: 'right' }); label(ctx, 'middle', X - 8, m.my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'edge', X - 8, m.my(-3.6) + 4, { color: c.bad, size: 11, align: 'right' }); label(ctx, 'body', X, h - 9, { color: c.cold, size: 12 }); label(ctx, w < 520 ? 'foot' : 'pressure of the foot', X + 42, h - 9, { color: c.hot, size: 12 }); label(ctx, 'last 12 seconds', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
