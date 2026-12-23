// The ear in four scenes: the whole ear cut open while a tone comes in, the inner ear unrolled with the wave on its
// membrane (where it peaks follows Greenwood's map), hair cells on a loud evening, and the balance organ on a swivel chair.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { speaker, person, chair } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const hertz = (v) => 20 * 1000 ** v; // the slider runs evenly in octaves: 0 → 20 Hz, 1 → 20,000 Hz
const pitch = (f) => (f < 1000 ? `${fmt(f < 100 ? Math.round(f) : Math.round(f / 10) * 10)} Hz` : `${fmt(f / 1000, f < 10000 ? 1 : 0)} kHz`);
const NAMES = [[45, 'a low rumble'], [160, 'a bass voice'], [600, 'a normal voice'], [2200, 'a child’s cry'], [6000, 'a bird'], [12000, 'a hiss'], [21000, 'so high that many adults hear nothing']];
/** Greenwood 1990: the frequency that a place in the human inner ear answers to; x: 0 at the entrance, 1 at the tip. */
const placeHz = (x) => 165.4 * (10 ** (2.1 * (1 - x)) - 0.88), placeOf = (f) => clamp(1 - Math.log10(f / 165.4 + 0.88) / 2.1, 0, 1);
const LOUD = [[15, 'leaves in the wind'], [35, 'a whisper'], [55, 'a quiet talk'], [68, 'a talk'], [82, 'a vacuum cleaner'], [94, 'a lawn mower'], [106, 'a loud concert'], [116, 'beside the loudspeaker'], [130, 'a jet at close range']];
const named = (T, x) => T.find(([a]) => x <= a)?.[1] ?? T.at(-1)[1];

export default {
  id: 'hearing',
  label: 'An ear cut open from the outer ear to the snail: a tone runs in, shakes the drum, three small bones and the inner ear',
  shadow: 8,
  camera: { under: true },
  views: {
    home: { from: [-2.6, 2.1, 11.7], at: [-0.25, 0.05, 0] },
    middle: { from: [2.6, 1.0, 4.6], at: [1.2, 0.2, 0] },
    inner: { from: [2.6, 0.9, 6], at: [2.5, 0.1, 0] },
    wave: { from: [-1.2, 5.6, 9.8], at: [-0.15, 0.2, 0.1] },
    tip: { from: [2.4, 3.7, 5], at: [2.3, 0.65, 0] },
    hair: { from: [1.2, 3.9, 8.4], at: [0, 0.2, 0] },
    bundle: { from: [0.6, 2.5, 4.6], at: [0.1, 0.75, 0.5] },
    spin: { from: [0.6, 6, 11.2], at: [0.25, 0.35, 0] },
    canal: { from: [2.8, 3.6, 6.2], at: [2.7, 1.0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'ear', options: [{ value: 'ear', label: 'The whole ear', view: 'home' }, { value: 'wave', label: 'Inside the snail', view: 'wave' }, { value: 'loud', label: 'A loud evening', view: 'hair' }, { value: 'spin', label: 'Balance', view: 'spin' }] },
    tone: { label: 'Pitch', min: 0, max: 1, step: 0.005, value: 0.52, format: (v) => pitch(hertz(v)), when: (p) => p.mode === 'ear' || p.mode === 'wave' },
    level: { label: 'Loudness', min: 0, max: 130, step: 1, value: 65, unit: 'dB', when: (p) => p.mode !== 'spin' && p.mode !== 'wave' },
    pair: { label: 'Add a second, higher tone', value: false, when: (p) => p.mode === 'wave' },
    amp: { label: 'Outer hair cells help', value: true, when: (p) => p.mode === 'wave' },
    hours: { label: 'Hours in the noise', min: 0.25, max: 8, step: 0.25, value: 3, digits: 1, unit: 'h', when: (p) => p.mode === 'loud' },
    nights: { label: 'Such evenings', min: 1, max: 300, step: 1, value: 1, when: (p) => p.mode === 'loud' },
    plugs: { label: 'Wear earplugs', value: false, when: (p) => p.mode === 'loud' },
    turn: { label: 'Turning speed of the chair', min: 0, max: 200, step: 5, value: 120, unit: '° per second', when: (p) => p.mode === 'spin' },
  },
  actions: { party: { label: 'Start the evening', primary: true }, rest: 'Rest for two days', stop: 'Stop the chair', again: 'Turn again from rest', reset: 'Reset' },
  readouts: { a: 'Now', b: 'Measured', c: 'Inside', d: 'What it means' },
  notes: {
    drum: { title: 'Eardrum', text: 'A skin as thin as paper, about a centimetre wide. It follows every push of the air.' },
    bones: { title: 'Hammer, anvil, stirrup', text: 'The three smallest bones of the body. They press the force of the wide drum onto a small window.' },
    snail: { title: 'The snail', text: 'A coiled tube, as big as a pea and filled with fluid. Here movement is turned into nerve signals.' },
    peak: { title: 'The place tells the pitch', text: 'Each pitch makes the membrane swing most at its own place: high tones here, low tones at the far end.' },
    cilia: { title: 'Hair cell', text: 'Its tuft bends with the fluid and opens tiny gates. You are born with about 15,000 in each ear and get no new ones.' },
    fluidRing: { title: 'Balance canal', text: 'A ring filled with fluid. When the head turns, the fluid lags behind and bends the flap.' },
    felt: { title: 'What you feel', text: 'The orange arrow is what the balance organ reports. The green one is the truth.' },
  },
  anchors: ['contacts', 'air', 'stirrup', 'loops', 'nerve', 'spot', 'outer', 'dead', 'synapse', 'flap', 'chairMan', 'pinna'],
  chart: { height: 146, label: 'Swing of the membrane along the snail, a hearing test, or real and felt turning speed' },

  build(s) {
    const { p } = s, scenes = { ear: wholeEar(s), wave: unrolled(s), loud: evening(s), spin: balance(s) };
    s.ground(-2.2);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, level() { scenes.loud.change(); }, hours() { scenes.loud.change(); }, nights() { scenes.loud.change(); }, plugs() { scenes.loud.change(); } },
      act: {
        party() { s.set('mode', 'loud'); scenes.loud.party(); }, rest() { s.set('mode', 'loud'); scenes.loud.rest(); }, stop() { s.set('mode', 'spin'); scenes.spin.halt(); s.set('turn', 0); }, again() { s.set('mode', 'spin'); if (p.turn < 20) s.set('turn', 120); scenes.spin.start(); },
        reset() { for (const [k, v] of Object.entries({ tone: 0.52, level: 65, pair: false, amp: true, hours: 3, nights: 1, plugs: false, turn: 120 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- how the membrane swings ----------

const CELLS = 150;
/**
 * Swing of the unrolled membrane for a tone of f hertz (a long-wave model in the manner of Zweig and Lighthill):
 * the wave number grows as the wave nears the place that resonates, the wave slows, piles up and dies out.
 */
function swing(f, damp) {
  const amp = [], phase = []; let re = 0, im = 0, top = 1e-12; const dx = 35 / CELLS;
  for (let i = 0; i <= CELLS; i++) {
    const x = i / CELLS, r = f / Math.max(18, placeHz(x)), a = 1 - r * r, b = damp * r, m = a * a + b * b, kr2 = (2.4 * r * r * a) / m, ki2 = (-2.4 * r * r * b) / m, mod = Math.hypot(kr2, ki2), kr = Math.sqrt((mod + kr2) / 2), ki = -Math.sqrt(Math.max(0, (mod - kr2) / 2));
    re += kr * dx; im += ki * dx; const w = (Math.sqrt(mod) ** 1.5 / Math.max(r * r, 1e-6)) * r * r * Math.exp(im); amp.push(w); phase.push(re); top = Math.max(top, w);
  }
  return { amp: amp.map((v) => v / top), phase, best: amp.indexOf(top) / CELLS };
}

/** A gutter: a pipe whose front is cut away, with a pale rim. pts: [x, y, z, radius]. */
function gutter(s, pts, name) {
  const { THREE } = s, c = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), n = (pts.length - 1) * (s.low ? 6 : 14), m = s.low ? 9 : 18, pos = [], idx = [], L = [], R = [], v = new THREE.Vector3(), w = new THREE.Vector3(), side = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= n; i++) { const u = i / n, k = u * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), r = lerp(pts[j][3], pts[j + 1][3], k - j); c.getPoint(u, v); c.getTangent(u, w); side.crossVectors(w, Z).normalize(); for (let q = 0; q <= m; q++) { const a = (q / m) * Math.PI, x = Math.cos(a) * r; pos.push(v.x + side.x * x, v.y + side.y * x, v.z - Math.sin(a) * r); } L.push([v.x + side.x * r, v.y + side.y * r, v.z]); R.push([v.x - side.x * r, v.y - side.y * r, v.z]); }
  for (let i = 0; i < n; i++) for (let q = 0; q < m; q++) { const a = i * (m + 1) + q; idx.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const pale = s.tone(name).lerp(new THREE.Color('#fff'), 0.4);
  return s.group(s.mesh(g, name, { side: 'double', rough: 0.55 }), ...[L, R].map((q) => s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((x) => new THREE.Vector3(...x))), q.length, 0.028, 6), pale, { rough: 0.5 })));
}
/** Points of a chain → limbs of clay that get thinner. */
const chain = (pts, r0, r1, more = {}) => pts.slice(1).map((q, i) => ({ limb: [pts[i], q], r: [lerp(r0, r1, i / (pts.length - 1)), lerp(r0, r1, (i + 1) / (pts.length - 1))], ...more }));

/** The outer ear in its own plane: front of the head to +x, outside to +z, hole at the origin. */
function pinna(s) {
  const helix = [[0.02, 0.14, 0.02], [0.3, 0.3, 0.06], [0.52, 0.62, 0.12], [0.5, 1.0, 0.16], [0.24, 1.32, 0.18], [-0.16, 1.42, 0.18], [-0.54, 1.24, 0.18], [-0.78, 0.86, 0.17], [-0.84, 0.36, 0.16], [-0.76, -0.12, 0.14], [-0.58, -0.54, 0.1], [-0.4, -0.86, 0.06]];
  return s.sculpt([
    { ball: [-0.17, 0.42, -0.02], r: [0.66, 1.0, 0.12], turn: [0, 0, 0.12] }, { ball: [-0.2, -0.45, -0.02], r: [0.42, 0.7, 0.12], turn: [0, 0, 0.3] }, { ball: [0.18, 0.1, -0.12], r: [0.5, 0.85, 0.16] },
    ...chain(helix, 0.105, 0.1, { melt: 0.07 }),
    ...chain([[0.16, 1.02, 0.06], [-0.12, 0.8, 0.12], [-0.38, 0.46, 0.16], [-0.46, 0.08, 0.16], [-0.38, -0.28, 0.15], [-0.2, -0.5, 0.13]], 0.09, 0.09, { melt: 0.09 }), ...chain([[-0.3, 1.08, 0.07], [-0.26, 0.76, 0.11]], 0.07, 0.08, { melt: 0.09 }),
    { ball: [-0.14, -0.52, 0.13], r: [0.13, 0.1, 0.1], melt: 0.08 }, { ball: [0.3, -0.12, 0.1], r: [0.12, 0.22, 0.11], turn: [0, 0.5, 0.1], melt: 0.1 }, { ball: [-0.18, -1.0, 0.04], r: [0.32, 0.33, 0.12], melt: 0.14 },
    { ball: [-0.08, -0.08, 0.24], r: [0.31, 0.4, 0.27], cut: true, melt: 0.09 }, { ball: [-0.02, 0.5, 0.26], r: [0.3, 0.24, 0.2], turn: [0, 0, 0.5], cut: true, melt: 0.1 }, { limb: [[0.1, -0.06, 0.2], [0.1, -0.06, -0.6]], r: [0.17, 0.16], cut: true, melt: 0.05 },
  ], 'skin', { cell: 0.036, melt: 0.1, texSize: 0.9 });
}

/** Snail, forecourt and three balance loops as one bluish body. Returns its parts and the path of the snail. */
function labyrinth(s) {
  const { THREE } = s, g = s.group(), col = '#8db6c4', TURNS = 2.6, path = [], R = [];
  for (let i = 0; i <= 64; i++) { const u = i / 64, a = 2.75 + u * TURNS * TAU, q = lerp(0.74, 0.1, u ** 0.82); path.push([0.82 + Math.cos(a) * q, -0.62 + Math.sin(a) * q * 0.96, 0.05 + 0.5 * u ** 1.3]); R.push(lerp(0.235, 0.085, u ** 0.8)); }
  g.add(s.loft([{ at: [0.05, -0.06, 0], r: 0.22 }, ...path.map((at, i) => ({ at, r: R[i] }))], col, { steps: 2, seg: s.low ? 12 : 26, rough: 0.32 }));
  g.add(s.sculpt([{ ball: [0, 0, 0], r: [0.34, 0.36, 0.29] }, { ball: [0.02, 0.3, 0], r: [0.24, 0.2, 0.22] }], col, { cell: 0.045, melt: 0.12, rough: 0.32 }));
  g.add(s.ball(0.24, col, { at: [0.82, -0.62, 0.1], rough: 0.32 }));
  const loop = (axis, spin, tilt, c, r) => { const pts = [], e = new THREE.Euler(tilt, spin, 0), v = new THREE.Vector3(); for (let i = 0; i <= 22; i++) { const a = -0.62 + (i / 22) * (Math.PI + 1.24); v.set(Math.cos(a) * r, Math.sin(a) * r * 1.02, 0); if (axis === 'flat') v.set(Math.cos(a) * r, 0, Math.sin(a) * r); v.applyEuler(e); pts.push([c[0] + v.x, c[1] + v.y, c[2] + v.z]); } g.add(s.loft(pts.map((at, i) => ({ at, r: i === 2 ? 0.145 : i === 1 || i === 3 ? 0.11 : 0.072 })), col, { steps: 3, seg: 16, rough: 0.32 })); return pts; };
  const loops = [loop('up', 0.75, 0, [0.02, 0.78, 0.05], 0.52), loop('up', -0.8, 0, [0.2, 0.72, -0.12], 0.47), loop('flat', 0.2, 0.42, [0.2, 0.42, 0.16], 0.47)];
  return { g, path: new THREE.CatmullRomCurve3(path.map((q, i) => new THREE.Vector3(q[0], q[1], q[2] + R[i] * 0.98))), R, loops };
}

// ---------- 1. the whole ear ----------

function wholeEar(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(3);
  take(s.box(7.6, 0.18, 2.6, 'darkwood', { at: [1.3, -2.12, 0] })); const box = take(speaker(s, { h: 1.9 }), -5.1, -0.95, 0); box.rotation.y = Math.PI / 2; take(s.cyl(0.06, 1.1, 'steel', { at: [-5.1, -1.55, 0] })); take(s.cyl(0.6, 0.1, 'iron', { at: [-5.1, -2.12, 0] }));
  // The side of the head, sawn through: skin and flesh outside, bone inside, with the hollows left open.
  const cave = [[0.62, -0.5], [0.5, -0.36], [-0.6, -0.36], [-1.3, -0.28], [-1.86, -0.42]], over = [[-1.86, 0.3], [-1.3, 0.44], [-0.6, 0.38], [0.5, 0.3], [0.58, 0.72], [0.72, 1.06], [1.12, 1.12], [1.5, 1.04], [1.62, 0.72], [1.66, 0.46]];
  const bone = [[-0.66, 2.35], [4.1, 2.35], [4.3, 2.1], [4.3, -1.9], [4.1, -2.04], [2.14, -2.04], [1.62, -1.1], [1.28, -0.66], [1.62, -0.36], ...[], [1.7, -0.36], [1.7, -0.3]], shapeB = new THREE.Shape(); void bone;
  const P = (q) => new THREE.Vector2(...q); shapeB.setFromPoints([[-0.72, 2.3], [4.3, 2.3], [4.3, -2.03], [2.2, -2.03], [1.86, -1.5], [1.46, -0.84], [1.62, -0.5], [1.68, -0.3], [1.68, 0.34], [1.62, 0.72], [1.5, 1.04], [1.12, 1.14], [0.74, 1.06], [0.58, 0.72], [0.5, 0.3], [-0.6, 0.38], [-0.66, 0.4]].map(P));
  const shapeB2 = new THREE.Shape([[-0.66, -0.36], [-0.6, -0.36], [0.5, -0.4], [0.62, -0.54], [0.9, -0.7], [1.2, -0.86], [1.62, -1.6], [1.9, -2.03], [-0.72, -2.03]].map(P)), F = new THREE.Shape([[-0.66, 0.4], [-1.3, 0.46], [-1.95, 0.34], [-2.0, 0.9], [-1.86, 1.6], [-1.75, 2.3], [-0.72, 2.3]].map(P)), F2 = new THREE.Shape([[-0.66, -0.36], [-1.3, -0.28], [-1.95, -0.42], [-2.0, -0.9], [-1.9, -1.5], [-1.8, -2.03], [-0.72, -2.03]].map(P));
  // The inner ear lies in a niche of the bone.
  const niche = new THREE.Path(); niche.absellipse(2.72, 0.12, 1.02, 1.5, 0, TAU); shapeB.holes.push(niche);
  const slab = (sh, name, look) => { const g = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: !s.low, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, -0.86); return take(s.mesh(g, name, look)); }; slab(shapeB, 'bone', { tex: 'bone', texSize: 1.1 }); slab(shapeB2, 'bone', { tex: 'bone', texSize: 1.1 }); slab(F, '#dba48a', { rough: 0.7 }); slab(F2, '#dba48a', { rough: 0.7 }); void cave; void over;
  take(s.box(6.35, 4.36, 0.12, '#c98f78', { at: [1.15, 0.13, -0.95] }));
  // Pores of the bone around the ear: it is not solid here either.
  const pores = take(s.many('ball', 90, '#b99a78', { r: 0.06, cast: false })); let n = 0; while (n < 90) { const x = rand.range(-0.4, 4.15), y = rand.range(-1.85, 2.15); if (Math.hypot((x - 2.72) / 1.18, (y - 0.12) / 1.68) < 1 || (Math.abs(y) < 0.62 && x < 0.7) || (x > 0.35 && x < 1.9 && y < 1.32 && y > -1.0) || (x > 1.1 && x < 2.5 && y < -0.75)) continue; pores.at(n++, x, y, -0.035, rand.range(0.5, 1.3)); } pores.done();
  take(gutter(s, [[-2.0, -0.05, -0.04, 0.37], [-1.3, 0.08, -0.04, 0.36], [-0.6, 0.02, -0.04, 0.34], [0.1, -0.04, -0.04, 0.34], [0.5, -0.05, -0.04, 0.35]], '#e3a98c')); take(gutter(s, [[1.32, -0.62, -0.06, 0.2], [1.6, -1.15, -0.06, 0.15], [1.96, -1.95, -0.06, 0.17]], '#dd9a8c'));
  const shell = take(pinna(s), -2.02, 0.03, 0.16); shell.scale.setScalar(1.2); shell.rotation.y = -0.4;
  // Eardrum: a shallow cone, stretched in a ring and drawn inwards by the hammer.
  const drum = take(s.group(), 0.55, -0.05, 0); drum.rotation.set(0, 0.42, -0.32); const film = s.lathe([[0.001, 0.13], [0.12, 0.085], [0.24, 0.035], [0.35, 0]], '#e6b9a6', { rot: [0, 0, -Math.PI / 2], rough: 0.3, opacity: 0.93, seg: 48 }); drum.add(film, s.ring(0.355, 0.032, '#f0dcc6', { rot: [0, Math.PI / 2, 0] }));
  // The chain of three bones. Hammer and anvil rock about one axis, the stirrup moves like a piston.
  const rock = take(s.group(), 0.98, 0.66, 0.06), ham = s.sculpt([...chain([[-0.32, -0.75, 0.02], [-0.26, -0.45, 0], [-0.17, -0.18, 0], [-0.12, 0.04, 0]], 0.045, 0.075), { ball: [-0.1, 0.13, 0], r: [0.145, 0.165, 0.14] }, { limb: [[-0.18, -0.14, 0], [-0.33, -0.1, 0.03]], r: [0.05, 0.03] }], '#f2e4c6', { cell: 0.024, melt: 0.05, rough: 0.42 }), anv = s.sculpt([{ ball: [0.16, 0.1, 0], r: [0.17, 0.15, 0.13] }, ...chain([[0.24, 0.12, 0], [0.44, 0.15, -0.02], [0.56, 0.14, -0.03]], 0.09, 0.035), ...chain([[0.2, 0.02, 0], [0.3, -0.28, 0.02], [0.33, -0.56, 0.02], [0.4, -0.64, 0]], 0.08, 0.042)], '#dfc194', { cell: 0.024, melt: 0.05, rough: 0.42 }); rock.add(ham, anv);
  const stir = take(s.group(), 1.4, 0.02, 0.06); stir.add(s.ball(0.065, '#f7efdc', { at: [0.01, 0, 0] }), s.loft([{ at: [0.03, 0.03, 0], r: 0.036 }, { at: [0.12, 0.13, 0], r: 0.032 }, { at: [0.25, 0.17, 0], r: 0.03 }, { at: [0.37, 0.15, 0], r: 0.036 }], '#f7efdc'), s.loft([{ at: [0.03, -0.03, 0], r: 0.036 }, { at: [0.12, -0.12, 0], r: 0.032 }, { at: [0.25, -0.16, 0], r: 0.03 }, { at: [0.37, -0.14, 0], r: 0.036 }], '#f7efdc')); const foot = s.ball(0.2, '#f7efdc', { at: [0.385, 0, 0] }); foot.scale.set(0.16, 1.02, 0.62); stir.add(foot);
  const lab = labyrinth(s); take(lab.g, 2.13, 0.04, 0.02);
  // The nerve: fibres from the snail and from the three loops join and run to the brain.
  const cord = '#e8cf78'; for (const [a, b] of [[[2.98, -0.5, -0.1], 0.13], [[2.2, 0.72, -0.05], 0.05], [[2.44, 0.6, -0.1], 0.05], [[2.62, 0.38, 0.05], 0.05]]) take(s.loft([{ at: a, r: b * 0.7 }, { at: [3.35, 0.0, -0.14], r: b * 1.1 }, { at: [3.9, 0.22, -0.12], r: b * 1.3 }, { at: [4.75, 0.34, -0.1], r: b * 1.4 }], cord, { rough: 0.5 }));
  const N = s.low ? 200 : 420, air = take(s.many('ball', N, 'cold', { r: 0.04, cast: false })), A = []; while (A.length < N) { const x = rand.range(-4.5, 0.45), inside = x > -2.0, y = inside ? rand.range(-0.27, 0.27) : rand.range(-1.0, 1.0), z = inside ? rand.range(-0.2, 0.12) : rand.range(-0.3, 0.75); if (!inside && x > -2.9 && Math.abs(y) > 0.55 + (-2 - x) * 0.6) continue; if (inside || A.length % 3) A.push([x, y + (inside ? (x < -0.9 ? 0.03 : -0.02) : 0), z]); }
  const spot = take(s.glow('hot', 0.5, { opacity: 0.95 })), dot = take(s.ball(0.075, 'hot', { cast: false })), sparks = take(s.many('ball', 14, 'hot', { r: 0.055, cast: false })), v = new THREE.Vector3();
  const tag = s.label('', () => root.visible && dot.position, { side: 'right' });
  s.anchor('pinna', () => root.visible && [-2.35, 0.95, 0.75]); s.anchor('air', () => root.visible && [-3.75, -0.62, 0.4]); s.anchor('drum', () => root.visible && [0.55, 0.12, 0.33]); s.anchor('bones', () => root.visible && [1.12, 0.78, 0.2]); s.anchor('stirrup', () => root.visible && [1.62, 0.16, 0.12]); s.anchor('snail', () => root.visible && [3.3, -0.2, 0.32]); s.anchor('loops', () => root.visible && [2.05, 1.32, 0.35]); s.anchor('nerve', () => root.visible && [4.0, 0.25, 0.12]); s.anchor('spot', () => root.visible && dot.position);
  let clock = 0, ph = 0;
  return {
    root,
    update(dt, t) {
      // Slow motion: the picture swings about once or twice a second, while the real tone does it thousands of times.
      const f = hertz(p.tone), loud = clamp(p.level / 100, 0, 1.25), slow = lerp(2.2, 9, p.tone), k = lerp(1.1, 7.5, p.tone), a = 0.16 * loud ** 1.4; ph += dt * slow;
      A.forEach(([x, y, z], i) => { const fade = smooth(x, -4.6, -4.2); air.at(i, x + (a / Math.max(0.55, k * 0.42)) * Math.sin(k * x - ph) * 1.15 * fade, y + 0.01 * Math.sin(t * 2 + i), z); }); air.done();
      const push = Math.sin(k * 0.5 - ph) * loud ** 1.2; film.scale.y = 1 + push * 0.55; film.position.x = push * 0.02; rock.rotation.z = push * 0.075; stir.position.x = 1.4 + push * 0.045; stir.position.y = 0.02 + push * 0.004;
      if (box.cone) box.cone.position.z = 0.03 * Math.sin(-4.5 * k - ph) * loud; const u = placeOf(f); lab.path.getPoint(clamp(u, 0, 1), v); v.add(lab.g.position); dot.position.copy(v); dot.position.z += 0.02; const g = 0.75 + 0.25 * Math.sin(ph * 2); spot.position.set(v.x, v.y, v.z + 0.06); spot.scale.setScalar((0.2 + 0.55 * loud) * g); dot.scale.setScalar(0.6 + 0.6 * loud);
      const nS = Math.round(clamp(loud, 0, 1.1) * 13); for (let i = 0; i < 14; i++) { const q = (t * 0.55 + i / 14) % 1; if (i >= nS) { sparks.hide(i); continue; } const a0 = clamp(q / 0.35, 0, 1), b0 = clamp((q - 0.35) / 0.65, 0, 1); sparks.at(i, b0 ? lerp(3.35, 4.75, b0) : lerp(2.98, 3.35, a0), b0 ? 0.0 + 0.34 * Math.sin(b0 * 1.5) : lerp(-0.45, 0, a0), 0.08); } sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; const Pa = 2e-5 * 10 ** (p.level / 20), nm = Pa * 25; tag.set(pitch(f));
      s.read('a', `${pitch(f)}: ${named(NAMES, f)}. ${p.level} dB, like ${named(LOUD, p.level)}`); s.read('b', `The drum moves ${nm < 0.1 ? `${fmt(nm * 1000, nm < 0.01 ? 1 : 0)} billionths of a millimetre` : `${fmt(nm, nm < 10 ? 1 : 0)} millionths of a millimetre`}`); s.read('c', `Pressure: ${fmt(Pa * 1000, Pa < 0.01 ? 2 : 0)} thousandths of a pascal in the canal, ${fmt(Pa * 22000, Pa < 0.001 ? 1 : 0)} at the inner window`); s.read('d', nm < 0.1 ? 'Less than the width of one atom, and you can still hear it' : p.level > 105 ? 'So loud that it harms the ear within minutes' : p.level > 84 ? 'Harmful after some hours' : `The snail answers ${fmt(u * 35)} mm from its entrance`);
    },
    chart(ctx, w, h, c) { strip(ctx, w, h, c, [swing(hertz(p.tone), 0.13)], null); },
  };
}

/** The membrane as a line: how far it swings along its 35 mm, and which pitch belongs to each place. */
function strip(ctx, w, h, c, waves, weak) {
  const m = plot(ctx, { x: 20, y: 24, w: w - 40, h: h - 66, series: [...(weak ? [{ data: weak.amp.map((v, i) => [(i / CELLS) * 35, v * weak.size]), color: c.muted, width: 1.5, dash: [4, 4] }] : []), ...waves.map((W, k) => ({ data: W.amp.map((v, i) => [(i / CELLS) * 35, v * (W.size ?? 1)]), color: k ? c.cold : c.hot, width: 2.5 }))], xmin: 0, xmax: 35, ymin: 0, ymax: 1.05, c, grid: 1 });
  for (const f of [20000, 8000, 4000, 2000, 1000, 500, 250, 100, 30]) { if (w < 460 && [8000, 2000, 500, 100].includes(f)) continue; const x = m.mx(placeOf(f) * 35); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(x, h - 42); ctx.lineTo(x, h - 36); ctx.stroke(); label(ctx, pitch(f), x, h - 24, { color: c.muted, size: 11, align: f === 20000 ? 'left' : 'center' }); }
  label(ctx, 'swing of the membrane', 24, 16, { color: c.ink, size: 12 }); label(ctx, 'entrance', 20, h - 7, { color: c.muted, size: 11 }); label(ctx, 'tip of the snail', w - 20, h - 7, { color: c.muted, size: 11, align: 'right' });
}

// ---------- 2. the snail unrolled ----------

function unrolled(s) {
  const { p, THREE } = s, { root, take } = own(s), X = (x) => -4 + x * 8, wide = (x) => lerp(0.34, 1.25, x), Y = 0.85; // 1 unit = 4.4 mm along
  // Two channels of fluid, one above and one below the membrane, cut open lengthways.
  const wallG = (sign) => { const n = 60, m = 14, pos = [], idx = []; for (let i = 0; i <= n; i++) { const x = i / n, r = lerp(1.05, 0.55, x); for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI * 0.62; pos.push(X(x), Y + sign * Math.sin(a) * r, -Math.cos(a) * (wide(x) / 2 + 0.42) - 0.02); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; idx.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  take(s.mesh(wallG(1), 'bone', { side: 'double', tex: 'bone', opacity: 1, rough: 0.6 })); take(s.mesh(wallG(-1), 'bone', { side: 'double', tex: 'bone', rough: 0.6 }));
  for (const x of [-4.02, 4.02]) take(s.cyl(x < 0 ? 0.98 : 0.5, 0.08, 'bone', { tex: 'bone', arc: Math.PI, rot: [0, 0, Math.PI / 2], at: [x, Y, -0.1] })).rotation.set(0, 0, Math.PI / 2); take(s.box(8.7, 0.16, 3.2, 'darkwood', { at: [0, -1.62, 0] })); for (const x of [-3, 0, 3]) take(s.box(0.14, 1.5, 0.3, 'darkwood', { at: [x, -0.95, -0.75] }));
  // Shelf of bone that carries the membrane on its near side, the membrane itself, and the hair cells on it.
  const NX = s.low ? 90 : CELLS, NZ = 6, g = new THREE.PlaneGeometry(1, 1, NX, NZ), pos = g.attributes.position, col = new Float32Array(pos.count * 3), film = take(s.mesh(g, '#ffffff', { vertexColors: true, side: 'double', rough: 0.35 })); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const shelf = new THREE.Shape(); shelf.moveTo(-4, -1.15); shelf.lineTo(4, -1.15); shelf.lineTo(4, -wide(1) / 2); shelf.lineTo(-4, -wide(0) / 2); const sg = new THREE.ExtrudeGeometry(shelf, { depth: 0.09, bevelEnabled: false }); sg.rotateX(-Math.PI / 2); sg.scale(1, 1, -1); { const i = sg.index; void i; } take(s.mesh(sg, '#e6d3b1', { side: 'double', at: [0, Y - 0.05, 0] }));
  const H = s.low ? 40 : 58, body = new THREE.CapsuleGeometry(0.03, 0.09, 4, 10), cells = take(s.many(body, H * 4, '#c77f8e')), tufts = take(s.many(new THREE.ConeGeometry(0.02, 0.09, 6), H * 4, '#6b3a56', { cast: false }));
  const fibres = []; for (let i = 0; i < 24; i++) { const x = (i + 0.5) / 24; fibres.push([x, take(s.loft([{ at: [X(x), Y - 0.06, wide(x) / 2 - 0.02], r: 0.022 }, { at: [X(x) + 0.05, Y - 0.5, wide(x) / 2 + 0.2], r: 0.026 }, { at: [lerp(X(x), 0, 0.35), -0.55, 0.75], r: 0.03 }, { at: [lerp(X(x), 0, 0.88), -1.1, 0.95], r: 0.034 }, { at: [lerp(X(x), 0, 0.98), -1.5, 1.0], r: 0.034 }], 'nerve', { steps: 4, seg: 8, rough: 0.5 }))]); }
  const sparks = take(s.many('ball', 40, 'hot', { r: 0.06, cast: false })), run = [];
  // Stirrup at the entrance; the round window below gives way.
  const stir = take(s.group(s.ball(0.12, 'bone', { at: [-0.62, 0, 0] }), s.loft([{ at: [-0.58, 0.05, 0], r: 0.055 }, { at: [-0.4, 0.24, 0], r: 0.05 }, { at: [-0.05, 0.27, 0], r: 0.055 }], 'bone'), s.loft([{ at: [-0.58, -0.05, 0], r: 0.055 }, { at: [-0.4, -0.22, 0], r: 0.05 }, { at: [-0.05, -0.25, 0], r: 0.055 }], 'bone')), -4.1, Y + 0.45, 0.05); const foot = s.ball(0.32, 'bone'); foot.scale.set(0.2, 1, 0.8); stir.add(foot); const round = take(s.ball(0.26, 'pink', { rough: 0.3 }), -4.04, Y - 0.48, 0.05); round.scale.set(0.35, 1, 0.9);
  const flow = take(s.many('ball', 220, 'cold', { r: 0.03, cast: false })), rand = s.rng(9), Fl = Array.from({ length: 220 }, (_, i) => [rand(), (i % 2 ? 1 : -1) * rand.range(0.18, 0.62), rand.range(-0.35, 0.3)]);
  for (const f of [16000, 4000, 1000, 250, 50]) { const x = placeOf(f); take(s.box(0.025, 0.12, 0.12, 'ink', { at: [X(x), Y - 0.02, wide(x) / 2 + 0.1] })); s.label(pitch(f), () => root.visible && [X(x), Y - 0.12, wide(x) / 2 + 0.22], { side: 'bottom', plain: true }); }
  const slow = s.tone('#d9b5a0'), hot = s.tone('hot'), mix = new THREE.Color(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(); let waves = [], key = '', ph = 0, clock = 0, weak = null, best = 0.5;
  s.anchor('peak', () => root.visible && [X(best), Y + 0.1, 0.05]); s.anchor('outer', () => root.visible && [X(clamp(best + 0.06, 0, 1)), Y + 0.12, -0.12]); s.anchor('synapse', () => root.visible && [X(clamp(best, 0.02, 0.98)) , Y - 0.45, wide(best) / 2 + 0.2]);
  const damp = () => (p.amp ? 0.13 : 0.62), size = () => (p.amp ? 1 : 0.3);
  return {
    root, start() { key = ''; },
    update(dt, t) {
      const f = hertz(p.tone), k = `${f}|${p.pair}|${p.amp}`; if (k !== key) { key = k; waves = [f, ...(p.pair ? [Math.min(16000, f * 5)] : [])].map((q) => ({ ...swing(q, damp()), size: size(), f: q })); weak = p.amp ? null : { ...swing(f, 0.13), size: 1 }; best = waves[0].best; }
      ph += dt * 6.5; const h = (x, z) => { let y = 0; const j = x * CELLS, i = Math.min(CELLS - 1, Math.floor(j)), u = j - i; waves.forEach((W, n) => { const a = lerp(W.amp[i], W.amp[i + 1], u) * W.size, q = lerp(W.phase[i], W.phase[i + 1], u); y += a * Math.sin(ph * (1 + n * 0.6) - q * 0.92) * (waves.length > 1 ? 0.8 : 1); }); return 0.5 * y * Math.cos(z * 1.45); }, level = (x) => { const i = Math.round(clamp(x, 0, 1) * CELLS); return waves.reduce((m, W) => Math.max(m, W.amp[i] * W.size), 0); };
      for (let i = 0; i <= NX; i++) { const x = i / NX, a = level(x); mix.lerpColors(slow, hot, clamp(a * 1.05 - 0.12, 0, 0.9)); for (let j = 0; j <= NZ; j++) { const z = (j / NZ) * 2 - 1, q = j * (NX + 1) + i; pos.setXYZ(q, X(x), Y + h(x, z), (z * wide(x)) / 2); mix.toArray(col, q * 3); } } pos.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
      for (let i = 0; i < H; i++) { const x = (i + 0.5) / H, a = level(x); for (let r = 0; r < 4; r++) { const z = [-0.02, -0.4, -0.6, -0.8][r], y = Y + h(x, z), n = i * 4 + r, lean = 0.5 * h(x, z) * 3; cells.turn(n, X(x), y + 0.07, (z * wide(x)) / 2, [1, 1, 1], q0.setFromEuler(e0.set(0, 0, 0))); tufts.turn(n, X(x), y + 0.19, (z * wide(x)) / 2, 1, q0.setFromEuler(e0.set(lean, 0, 0))); if (r === 0) cells.tint(n, a > 0.45 ? 'hot' : '#c77f8e'); } } cells.done(); tufts.done();
      const osc = Math.sin(ph); stir.position.x = -4.1 + 0.05 * osc; round.scale.x = 0.35 + 0.18 * osc; Fl.forEach(([x, y, z], i) => { const a = level(x), gone = clamp((x - best) * 6, 0, 1); flow.at(i, X(x) + 0.12 * osc * (y > 0 ? 1 : -1) * (1 - gone) * (0.4 + 0.6 * a), Y + y * lerp(1.25, 0.65, x) + 0.6 * h(x, 0) * (1 - Math.abs(y)), z); }); flow.done();
      if (rand() < dt * 9) for (const W of waves) { const x = clamp(W.best + rand.gauss() * 0.02, 0, 0.99); if (W.size > 0.5 || rand() < 0.4) run.push({ i: Math.floor(x * 24), u: 0 }); } for (let i = run.length - 1; i >= 0; i--) { run[i].u += dt * 1.1; if (run[i].u > 1) run.splice(i, 1); } for (let i = 0; i < 40; i++) { const r = run[i]; if (!r) { sparks.hide(i); continue; } const x = (r.i + 0.5) / 24, a = [X(x), Y - 0.06, wide(x) / 2], b = [lerp(X(x), 0, 0.35), -0.55, 0.78], c1 = [lerp(X(x), 0, 0.98), -1.5, 1.03], u = r.u * 2, [A0, B0, w] = u < 1 ? [a, b, u] : [b, c1, u - 1]; sparks.at(i, lerp(A0[0], B0[0], w), lerp(A0[1], B0[1], w), lerp(A0[2], B0[2], w) + 0.03); } sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', p.pair ? `${pitch(f)} and ${pitch(waves[1].f)} together` : `${pitch(f)}: ${named(NAMES, f)}`); s.read('b', `Strongest swing ${fmt(best * 35)} mm from the entrance`); s.read('c', p.amp ? 'Outer hair cells push along: a sharp, high peak' : 'Without them: a weak, broad swing'); s.read('d', p.pair ? 'Two places, two pitches: you hear a chord' : best < 0.25 ? 'High tones stay near the entrance' : best > 0.72 ? 'Low tones run almost to the tip' : 'Middle tones die out halfway');
    },
    chart(ctx, w, h, c) { if (waves.length) strip(ctx, w, h, c, waves, weak); },
  };
}

// ---------- 3. hair cells on a loud evening ----------

/** Loss after `nights` evenings at L decibels for `h` hours. Safe time by the 85 dB, 3 dB rule (NIOSH 1998). The losses are a rough estimate: nerve contacts go first, cells much later. */
function harm(L, h, nights) {
  const safe = 8 / 2 ** ((L - 85) / 3), dose = h / safe, torn = smooth(L, 113, 130) * (1 - Math.exp(-h * 1.6)), worn = 1 - Math.exp(-(((dose * nights) / 12000) ** 0.85));
  return { safe, dose, cells: clamp(torn + (1 - torn) * worn * 0.85, 0, 0.98), nerves: clamp(torn + 0.85 * smooth(L, 92, 112) * (1 - Math.exp(-dose * 0.12 * Math.sqrt(nights))), 0, 0.98), tired: clamp(smooth(L, 78, 108) * (1 - Math.exp(-dose * 0.5)), 0, 1) };
}

function evening(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(41), NX = 11, ROWS = [1.15, -0.25, -0.95, -1.65], XS = Array.from({ length: NX }, (_, i) => (i - (NX - 1) / 2) * 0.66), FLOOR = 0.75;
  // A patch of the inner ear, enlarged 4,000 times: one row of sensing cells in front, three rows of helpers behind.
  take(s.box(7.9, 0.16, 4.4, 'darkwood', { at: [0, -1.38, -0.2] })); take(s.box(7.5, 0.42, 3.9, '#e3b7ab', { r: 0.12, at: [0, -1.05, -0.2] })); const plate = take(s.box(7.5, 0.16, 3.75, '#eec9ba', { r: 0.06, at: [0, FLOOR - 0.06, -0.28] })); void plate;
  const cellG = s.loft([{ at: [0, 0, 0], r: 0.21 }, { at: [0, -0.4, 0], r: 0.25 }, { at: [0, -1.0, 0], r: 0.21 }, { at: [0, -1.36, 0], r: 0.1 }], 'pink').geometry, N = NX * 4, bodies = take(s.many(cellG, N, '#d98a93', { rough: 0.45 })), nuclei = take(s.many('ball', NX, '#8a4f7d', { r: 0.1 })), caps = take(s.many(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 28), N, '#f3dccd')), scars = take(s.many(new THREE.CylinderGeometry(0.2, 0.2, 0.052, 18), N, '#d8a799', { cast: false }));
  // Each tuft: three rows of stiff hairs like a staircase; the helpers carry theirs in a V.
  const HAIR = 24, hairG = new THREE.CylinderGeometry(0.022, 0.013, 1, 8).translate(0, 0.5, 0), hairs = take(s.many(hairG, N * HAIR, '#f7e9cf', { rough: 0.4 })), T = []; for (let r = 0; r < 4; r++) for (let i = 0; i < NX; i++) for (let k = 0; k < HAIR; k++) { const col = k % 8, step = Math.floor(k / 8), a = (col - 3.5) / 3.5, vee = r === 0 ? 0.02 * a * a : 0.13 * Math.abs(a); T.push({ x: a * 0.165, z: -0.09 + step * 0.06 + vee, h: [0.62, 0.44, 0.28][step] * (r === 0 ? 1.05 : 0.95) }); }
  const order = Array.from({ length: N }, (_, n) => ({ n, w: (n < NX ? 1.9 : 1) * (0.55 + 0.45 * Math.abs((n % NX) - 4.4) / 5) * rand.range(0.45, 1.25) })).sort((a, b) => a.w - b.w).map((q) => q.n), rank = []; order.forEach((n, i) => { rank[n] = i / N; }); const nerveRank = Array.from({ length: NX * 4 }, () => rand());
  const wires = take(s.many('ball', NX * 4, 'violet', { r: 0.062 })); for (let i = 0; i < NX; i++) take(s.loft([{ at: [XS[i] - 0.05, FLOOR - 1.5, ROWS[0] + 0.12], r: 0.05 }, { at: [XS[i], FLOOR - 1.72, ROWS[0] + 0.5], r: 0.055 }, { at: [XS[i] * 0.9, FLOOR - 1.95, ROWS[0] + 1.0], r: 0.055 }], 'nerve', { steps: 3, seg: 9, rough: 0.5 }));
  const sparks = take(s.many('ball', 22, 'hot', { r: 0.06, cast: false }));
  s.label('sensing cells', () => root.visible && [-3.75, FLOOR + 0.2, ROWS[0]], { side: 'left', plain: true }); s.label('helpers', () => root.visible && [-3.7, FLOOR + 0.55, -1.0], { side: 'left', plain: true });
  let dead = 0, tired = 0, lost = 0, playing = 0, left = 0, clock = 0, goal = harm(65, 3, 1), done = 1, rested = false; const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), deadSpot = { at: null };
  const loud = () => p.level - (p.plugs ? 20 : 0);
  s.anchor('cilia', () => root.visible && [XS[7], FLOOR + 0.62, ROWS[0]]); s.anchor('dead', () => root.visible && deadSpot.at); s.anchor('contacts', () => root.visible && [XS[6], FLOOR - 1.34, ROWS[0] + 0.2]); 
  return {
    root, start() { rested = false; dead = tired = lost = 0; done = 0; playing = 0; left = 0; goal = harm(loud(), p.hours, p.nights); }, change() { rested = false; goal = harm(loud(), p.hours, p.nights); if (root.visible) { done = 0; left = 0; playing = 0; dead = tired = lost = 0; } },
    party() { rested = false; dead = tired = lost = 0; done = 0; playing = 7; }, rest() { rested = true; if (!done) { dead = goal.cells; lost = goal.nerves; tired = goal.tired; } left = 4; playing = 0; done = 1; },
    update(dt, t) {
      if (playing > 0) { playing -= dt; done = clamp(1 - playing / 7, 0, 1); dead = goal.cells * done ** 1.5; lost = goal.nerves * done; tired = goal.tired * smooth(done, 0, 0.7); } if (left > 0) { left -= dt; tired *= Math.exp(-dt * 1.4); }
      const L = loud(), on = playing > 0 || (done === 0 && playing === 0 && left <= 0) ? 1 : 0, power = clamp((L - 30) / 90, 0, 1.1), a = on * 0.42 * power ** 1.6; deadSpot.at = null;
      for (let r = 0; r < 4; r++) for (let i = 0; i < NX; i++) {
        const n = r * NX + i, x = XS[i] + (r % 2 ? 0.16 : 0) * (r ? 1 : 0), z = ROWS[r], gone = clamp((dead - rank[n] * 0.98) * 18, 0, 1), limp = clamp(tired * 0.85 * (0.6 + 0.5 * Math.sin(n * 7)) + gone, 0, 1), beat = a * Math.sin(t * (6 + L * 0.03) - i * 0.42 - r * 0.2) * (1 - limp * 0.8);
        if (gone > 0.98) { bodies.hide(n); caps.hide(n); scars.at(n, x, FLOOR + 0.022, z); if (r === 0 || !deadSpot.at) deadSpot.at = [x, FLOOR + 0.06, z]; } else { bodies.at(n, x, FLOOR, z, 1 - 0.45 * gone); caps.at(n, x, FLOOR + 0.035, z); scars.hide(n); }
        if (r === 0) { if (gone > 0.98) nuclei.hide(i); else nuclei.at(i, x, FLOOR - 0.75, z + 0.18); }
        for (let k = 0; k < HAIR; k++) { const q = T[n * HAIR + k], j = n * HAIR + k; if (gone > 0.98) { hairs.hide(j); continue; } const flop = limp * (0.9 + 0.7 * Math.sin(k * 5 + n)) , side = limp * 0.7 * Math.sin(k * 3 + n * 2); hairs.turn(j, x + q.x, FLOOR + 0.05, z + q.z, [1, q.h * (1 - 0.25 * gone), 1], q0.setFromEuler(e0.set(beat + flop, 0, side))); }
      } bodies.done(); caps.done(); scars.done(); nuclei.done(); hairs.done();
      for (let i = 0; i < NX; i++) for (let k = 0; k < 4; k++) { const n = i * 4 + k; if (nerveRank[n] < lost || dead > rank[i] * 0.98 + 0.02) wires.hide(n); else wires.at(n, XS[i] + (k - 1.5) * 0.09, FLOOR - 1.36 + 0.05 * Math.abs(k - 1.5), ROWS[0] + 0.13); } wires.done();
      const live = Math.round(clamp(power, 0.05, 1) * 21 * (1 - lost) * on); for (let i = 0; i < 22; i++) { if (i >= live) { sparks.hide(i); continue; } const u = (t * 0.9 + i * 0.382) % 1, x = XS[(i * 5) % NX]; sparks.at(i, x * (1 - 0.1 * u), FLOOR - 1.5 - 0.45 * u, ROWS[0] + 0.2 + 0.85 * u); } sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; const safe = goal.safe, time = safe > 24 ? 'all day' : safe >= 1 ? `${fmt(safe, safe < 3 ? 1 : 0)} hours` : safe * 60 >= 1 ? `${fmt(safe * 60)} minutes` : `${fmt(safe * 3600)} seconds`;
      s.read('a', rested ? 'Two days of quiet later' : `${fmt(L)} dB at the ear, ${named(LOUD, L)}`); s.read('b', `Safe ${time === 'all day' ? time : `for ${time} a day`}; you stay ${fmt(p.hours, 1)} hours`); s.read('c', `${fmt((1 - dead) * N)} of ${N} hair cells alive, ${fmt((1 - lost) * 100)} % of the nerve contacts`); s.read('d', done === 0 && !playing ? 'Press “Start the evening”' : dead > 0.02 ? 'What is gone does not grow back' : tired > 0.15 ? 'Everything sounds dull: the tufts are limp' : lost > 0.04 ? 'You hear as before, but nerve contacts are missing' : 'No lasting harm');
    },
    chart(ctx, w, h, c) {
      // A hearing test: the softest tone that is still heard, and how the damage shifts it. Worst near 4,000 Hz.
      const F = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000], notch = (f) => Math.exp(-((Math.log2(f / 4300) / 1.15) ** 2)) + 0.12, line = (d) => F.map((f, i) => [i, -(3 + 2 * Math.sin(i)) - d * notch(f)]), m = plot(ctx, { x: 78, y: 10, w: w - 96, h: h - 36, series: [{ data: line(0), color: c.muted, dash: [4, 4] }, { data: line(clamp(dead * 75 + tired * 32, 0, 85)), color: c.hot, width: 2.5 }], xmin: 0, xmax: 7, ymin: -90, ymax: 5, c, grid: 3 });
      label(ctx, 'hears well', 72, m.my(0) + 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, '80 dB worse', 72, m.my(-80) + 2, { color: c.muted, size: 11, align: 'right' }); F.forEach((f, i) => { if (w < 460 && i % 2) return; label(ctx, pitch(f), m.mx(i), h - 8, { color: c.muted, size: 11, align: i === 7 ? 'right' : 'center' }); });
    },
  };
}

// ---------- 4. balance ----------

function balance(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(12), FX = -2.85, G = -2.1;
  take(s.cyl(1.55, 0.14, 'wood', { at: [FX, G + 0.05, 0] })); const plate = take(s.group(), FX, G + 0.12, 0); plate.add(s.cyl(1.05, 0.12, 'steel', { at: [0, 0.06, 0] }), s.box(0.16, 0.13, 0.7, 'accent', { at: [0, 0.07, 0.72] }));
  const seat = chair(s, { h: 2.1 }); seat.position.y = 0.12; plate.add(seat); const who = person(s, { h: 3.9, shirt: 'accent', trousers: '#46506a' }); plate.add(who); const J = who.joints; J.body.position.y = J.body.position.y; who.pose({ lLeg: [-1.5, 0, 0.06], rLeg: [-1.5, 0, -0.06], lShin: [1.5, 0, 0], rShin: [1.5, 0, 0], lArm: [-0.45, 0, 0.1], rArm: [-0.45, 0, -0.1], lFore: [-0.75, 0, 0], rFore: [-0.75, 0, 0] }); who.position.set(0, -0.86, 0.12);
  // Two curved arrows over the head: the truth and the feeling.
  const curl = (r, y, name) => { const g = take(s.group(), FX, y, 0), arc = s.ring(r, 0.06, name, { arc: 4.6, rot: [Math.PI / 2, 0, 0] }), tip = s.cone(0.19, 0.42, name, { at: [r, 0, -0.12], rot: [-Math.PI / 2, 0, 0] }); const h2 = s.group(arc, tip); g.add(h2); g.inner = h2; return g; }, real = curl(1.15, 1.75, 'good'), felt = curl(0.72, 2.25, 'warn');
  s.label('real', () => root.visible && real.visible && [FX - 1.2, 1.75, 0], { side: 'left', tone: 'good' }); s.label('felt', () => root.visible && felt.visible && [FX - 0.78, 2.3, 0], { side: 'left', tone: 'warn' });
  // The level canal, seen from above and in front, cut open: ring, bulge and the flap in it.
  const C = [2.55, 0.9, 0], RR = 1.75, ring = take(s.group(), ...C); ring.rotation.x = -0.62;
  const T = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z], half = (r0, name, back) => { const n = 120, m = 14, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, bulge = 0.2 * Math.exp(-(((a > Math.PI ? a - TAU : a) / 0.3) ** 2)), r = r0 + bulge; for (let j = 0; j <= m; j++) { const q = Math.PI * (1 + j / m), d = Math.cos(q) * r; pos.push(...T(a, RR + d, Math.sin(q) * r)); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; idx.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); void back; return s.mesh(g, name, { side: 'double', rough: 0.4 }); };
  ring.add(half(0.34, '#8db6c4'), s.ring(RR - 0.36, 0.035, '#d3e6ea')); { const pts = []; for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, b = 0.2 * Math.exp(-(((a > Math.PI ? a - TAU : a) / 0.3) ** 2)); pts.push(new THREE.Vector3(...T(a, RR + 0.34 + b, 0))); } ring.add(s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.035, 8, true), '#d3e6ea')); }
  const flapG = new THREE.BoxGeometry(1, 0.13, 0.3, 12, 1, 1), fp = flapG.attributes.position, rest = fp.array.slice(), flap = s.mesh(flapG, '#f0b86a', { side: 'double', rough: 0.3, opacity: 0.95 }); ring.add(flap); const root2 = s.group(...[0, 1, 2, 3, 4].map((i) => s.ball(0.075, '#d98a93', { at: [RR + 0.5, (i - 2) * 0.09, -0.08] }))); ring.add(root2); ring.add(s.loft([{ at: [RR + 0.52, 0, -0.1], r: 0.16 }, { at: [RR + 0.85, -0.05, -0.12], r: 0.09 }, { at: [RR + 1.5, -0.2, -0.1], r: 0.08 }], 'nerve', { rough: 0.5 }));
  const N = 210, drops = s.many('ball', N, 'cold', { r: 0.045, cast: false }); ring.add(drops.mesh); const D = Array.from({ length: N }, () => ({ a: rand() * TAU, r: rand.range(-0.24, 0.24), z: -rand() * 0.2 })), sparks = s.many('ball', 14, 'hot', { r: 0.06, cast: false }); ring.add(sparks.mesh);
  const line = s.rope(1, 'iron', { r: 0.018 }); take(line.bodies.mesh); take(line.joints.mesh); line.set([[FX + 0.28, 1.12, 0.1], [C[0] - RR - 0.4, C[1] + 0.05, 0]]); take(s.cyl(0.05, 1.2, 'steel', { at: [C[0], C[1] - 2.35, 1.2] })); take(s.cyl(0.8, 0.14, 'darkwood', { at: [C[0], G + 0.05, 1.1] }));
  const dirA = s.arrow('cold', { r: 0.055 }), dirB = s.arrow('good', { r: 0.055 }); ring.add(dirA); ring.add(dirB); s.label('fluid', () => root.visible && dirA.visible && ring.localToWorld(new THREE.Vector3(0, -RR + 0.62, 0.1)), { side: 'top', tone: 'cold' });
  let w = 0, bend = 0, sense = 0, time = 0, ang = 0, feltAng = 0, clock = 0, hist = [], ringAng = 0;
  s.anchor('fluidRing', () => root.visible && ring.localToWorld(new THREE.Vector3(-RR, 0, 0.1))); s.anchor('flap', () => root.visible && ring.localToWorld(new THREE.Vector3(RR + 0.02, -clamp(bend / 130, -1, 1) * 0.33 + 0.02, 0.12))); s.anchor('felt', () => root.visible && felt.visible && [FX + 0.72, 2.25, 0.1]); s.anchor('chairMan', () => root.visible && [FX, 1.1, 0.3]);
  return {
    root, start() { w = 0; bend = 0; sense = 0; time = 0; hist = []; }, halt() { if (w < 20) { w = 120; bend = sense = 0; hist = []; time = 0; } }, // pressed again: as if the chair had turned for long
    update(dt, t) {
      // Model time runs three times as fast. The flap springs back within about 5 seconds; the brain stretches the
      // signal to about 15 seconds. Both follow the change of speed, never the speed itself.
      const T = dt * 3; for (let i = 0; i < 4; i++) { const q = T / 4, a = clamp((p.turn - w) * 1.6, -75, 75); w += a * q; bend += (a - bend / 5) * q; sense += (a - sense / 15) * q; time += q; }
      ang += (w * Math.PI) / 180 * dt; plate.rotation.y = ang; feltAng += (sense * Math.PI) / 180 * dt; real.inner.rotation.y = ang; felt.inner.rotation.y = feltAng; real.visible = Math.abs(w) > 3; felt.visible = Math.abs(sense) > 5; real.inner.scale.z = 1; felt.inner.scale.set(1, 1, sense < 0 ? -1 : 1); 
      const k = clamp(bend / 130, -1, 1), lean = -k * 0.42; for (let i = 0; i < fp.count; i++) { const u = 0.5 - rest[i * 3]; fp.setXYZ(i, lerp(RR + 0.5, RR - 0.48, u), rest[i * 3 + 1] * (1 - 0.45 * u) + lean * Math.sin(u * Math.PI * 0.62) ** 1.2 * 1.25, rest[i * 3 + 2] - 0.1); } fp.needsUpdate = true; flapG.computeVertexNormals();
      const flow = -k * 0.9; D.forEach((d, i) => { d.a += flow * dt * (1 - 5 * d.r * d.r); const a = ((d.a % TAU) + TAU) % TAU, near = Math.min(a, TAU - a); if (near < 0.1) { drops.hide(i); return; } drops.at(i, Math.cos(a) * (RR + d.r), Math.sin(a) * (RR + d.r), d.z + 0.02 * Math.sin(t * 2 + i)); }); drops.done(); ringAng += dt;
      const s0 = clamp(Math.abs(k), 0, 1); if (s0 > 0.06) dirA.set(T0(-1.57 + Math.sign(flow) * -0.42 * s0 - 0.0, RR + 0.62), T0(-1.57 + Math.sign(flow) * 0.42 * s0, RR + 0.62)); else dirA.visible = false; dirB.visible = false;
      const n = Math.round(4 + 10 * clamp(0.3 + k * 0.7, 0, 1)); for (let i = 0; i < 14; i++) { if (i >= n) { sparks.hide(i); continue; } const u = (t * 0.8 + i / n) % 1; sparks.at(i, RR + 0.6 + u * 0.95, -0.02 - 0.18 * u * u, 0.0); } sparks.done();
      if ((clock += dt) < 0.08) return; clock = 0; hist.push([time, w, sense]); while (hist.length && time - hist[0][0] > 75) hist.shift();
      s.read('a', w < 3 ? 'The chair stands still' : Math.abs(p.turn - w) > 8 ? 'The chair changes its speed' : 'The chair turns evenly'); s.read('b', `Real speed ${fmt(w)}° a second, felt ${fmt(sense)}°`); s.read('c', Math.abs(k) < 0.07 ? 'Fluid and head move together: the flap is straight' : k > 0 ? 'The fluid lags behind and bends the flap back' : 'The fluid runs on and bends the flap the other way'); s.read('d', w < 3 && sense < -8 ? 'You sit still, but the room seems to turn' : w > 20 && Math.abs(sense) < 18 ? 'With closed eyes you would think you had stopped' : Math.abs(sense) > 20 ? 'You feel that you are turning' : 'You feel at rest');
    },
    chart(ctx, wd, h, c) {
      const t0 = Math.max(0, time - 75), m = plot(ctx, { x: 58, y: 10, w: wd - 74, h: h - 34, series: [{ data: [[0, 0], [75, 0]], color: c.muted, width: 1, dash: [3, 4] }, { data: hist.map(([a, b]) => [a - t0, b]), color: c.good, width: 2.5 }, { data: hist.map(([a, , b]) => [a - t0, b]), color: c.warn, width: 2.5 }], xmin: 0, xmax: 75, ymin: -210, ymax: 210, c, grid: 2 });
      label(ctx, 'right', 52, m.my(150), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'still', 52, m.my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'left', 52, m.my(-150), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'real turning', wd - 18, 22, { color: c.good, size: 12, align: 'right' }); label(ctx, 'felt turning', wd - 18, 38, { color: c.warn, size: 12, align: 'right' }); label(ctx, 'seconds, 0 to 75', wd - 18, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
  function T0(a, r) { return [Math.cos(a) * r, Math.sin(a) * r, 0.05]; }
}
