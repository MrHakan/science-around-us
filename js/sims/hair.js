// Hair. A root cut open whose bend makes the hair curl, the pigment cells of a root that run out over the years, and the clocks of
// a hair on the head and of an eyelash side by side.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

/** A round body along a line of points, its thickness free at every point: hair, sheath and bulb. `flat` presses it in one direction. */
function hose(s, n, colour, look = {}) {
  const { THREE } = s, m = look.sides || 12, g = new THREE.BufferGeometry(), idx = [], P = new THREE.BufferAttribute(new Float32Array(n * (m + 1) * 3), 3), Q = new THREE.BufferAttribute(new Float32Array(n * (m + 1) * 3), 3); for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; idx.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } g.setAttribute('position', P); g.setAttribute('normal', Q); g.setIndex(idx); const { sides, tint, ...rest } = look; let C = null; if (tint) { C = new THREE.BufferAttribute(new Float32Array(n * (m + 1) * 3).fill(1), 3); g.setAttribute('color', C); } const mesh = s.mesh(g, colour, { side: 'double', ...rest, ...(tint ? { vertexColors: true } : {}) }); mesh.frustumCulled = false; const t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
  mesh.put = (pts, r, flat = 1, shade = null) => { u.set(0, 0, 1); for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i]; t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u.addScaledVector(t, -u.dot(t)); if (u.lengthSq() < 1e-6) u.set(1, 0, 0).addScaledVector(t, -t.x); u.normalize(); v.crossVectors(t, u); const k = typeof r === 'function' ? r(i / (n - 1)) : r, c = shade ? shade(i / (n - 1)) : null; for (let j = 0; j <= m; j++) { const q = (j / m) * TAU, x = Math.cos(q), y = Math.sin(q) * flat, o = i * (m + 1) + j; P.setXYZ(o, p[0] + k * (x * u.x + y * v.x), p[1] + k * (x * u.y + y * v.y), p[2] + k * (x * u.z + y * v.z)); Q.setXYZ(o, x * u.x + y * v.x, x * u.y + y * v.y, x * u.z + y * v.z); if (C && c) C.setXYZ(o, c.r, c.g, c.b); } } P.needsUpdate = Q.needsUpdate = true; if (C) C.needsUpdate = true; return mesh; };
  return mesh;
}
/** Dark hair; on a dark page lighter, so that it stands out. `more` makes it a little lighter or darker. */
const brown = (s, more = 0) => `#${new s.THREE.Color(s.c.dark ? '#a06a40' : '#4a2d1d').multiplyScalar(1 + more).getHexString()}`;
/** A block of skin, cut open in front: outer skin, the layer with the roots, and fat. Its surface is at the height `top`. */
function skin(s, take, x, w, top, deep, d = 1.3) { const g = [[0.16, '#c98d6e'], [deep * 0.72, '#e3ab92'], [deep * 0.28, '#efd48f']]; let y = top; for (const [h, col] of g) { take(s.box(w, h, d, col, { at: [x, y - h / 2, -d / 2], r: 0.02, rough: 0.85, cast: false })); y -= h; } }

export default {
  id: 'hair',
  label: 'A piece of skin cut open with a hair root in it: a bulb at the bottom, a curved sheath and the hair that grows out, beside a hanging lock of hair',
  shadow: 7,
  views: {
    home: { from: [0.9, 3.4, 9.6], at: [0.25, 2.35, 0] },
    shape: { from: [0.9, 3.4, 9.6], at: [0.25, 2.35, 0] },
    root: { from: [-1.6, 2.2, 5.6], at: [-1.75, 1.75, 0] },
    lock: { from: [2.6, 2.9, 7.0], at: [2.0, 2.5, 0] },
    grey: { from: [0.9, 3.2, 9.6], at: [0.25, 2.25, 0] },
    bulb: { from: [-1.4, 1.9, 5.2], at: [-1.65, 1.5, 0] },
    tuft: { from: [2.4, 4.3, 6.8], at: [2.15, 2.3, 0] },
    clock: { from: [0.3, 3.3, 10.6], at: [0.05, 2.65, 0] },
    lash: { from: [2.0, 2.7, 6.2], at: [1.7, 2.0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'shape', options: [{ value: 'shape', label: 'Curly or straight' }, { value: 'grey', label: 'Turning grey' }, { value: 'clock', label: 'Head and eyelash' }] },
    bend: { label: 'Bend of the root', min: 0, max: 100, step: 1, value: 70, unit: '%', digits: 0, when: (p) => p.mode === 'shape' },
    long: { label: 'Length of the hair', min: 3, max: 60, step: 1, value: 20, unit: 'cm', digits: 0, when: (p) => p.mode === 'shape' },
    age: { label: 'Age', min: 20, max: 90, step: 1, value: 30, unit: 'years', digits: 0, when: (p) => p.mode === 'grey' },
    loss: { label: 'Reserve lost with each new hair', min: 2, max: 20, step: 1, value: 14, unit: '%', digits: 0, when: (p) => p.mode === 'grey' },
    years: { label: 'A hair on the head grows for', min: 1, max: 7, step: 0.5, value: 4, unit: 'years', digits: 1, when: (p) => p.mode === 'clock' },
    weeks: { label: 'An eyelash grows for', min: 4, max: 10, step: 1, value: 8, unit: 'weeks', digits: 0, when: (p) => p.mode === 'clock' },
  },
  actions: { age: { label: 'Let the years pass', primary: true }, grow: 'Let both grow', cut: 'Cut both' },
  readouts: {
    a: { shape: 'The hair comes out', grey: 'Reserve cells in this root', clock: 'Hair on the head' },
    b: { shape: 'One curl is', grey: 'This hair grows', clock: 'Its root' },
    c: { shape: 'The lock hangs down', grey: 'Grey hairs', clock: 'The eyelash' },
    d: { shape: 'Its hairs are', grey: 'New hairs from this root since 20', clock: 'Its root' },
  },
  notes: {
    bulb: { title: 'The bulb', text: 'Only here does the hair grow. Cells divide, are pushed up, harden and die.' },
    sheath: { title: 'The sheath', text: 'It guides the soft young hair until it is hard. If it is bent, the hair sets bent.' },
    shaft: { title: 'The hair', text: 'Dead, hard protein called keratin. It feels nothing and grows no more.' },
    lock: { title: 'A lock', text: 'Sixty hairs from roots like the one on the left.' },
    pigment: { title: 'Pigment cells', text: 'They hand little grains of colour to the growing hair.' },
    reserve: { title: 'The reserve', text: 'Stem cells in a bulge of the sheath. New pigment cells come from here.' },
    tuft: { title: 'A hundred hairs', text: 'Each root has its own supply. So they turn grey one by one.' },
    head: { title: 'On the head', text: 'Growth goes on for years. The ruler shows centimetres.' },
    lash: { title: 'On the eyelid', text: 'After a few weeks it is over. The ruler shows millimetres.' },
  },
  anchors: ['tip', 'nerve', 'white'],
  chart: { height: 146, label: 'How far a lock hangs down for its length, the share of grey hairs by age, or the length of a hair and an eyelash over six years' },

  build(s) {
    const { p } = s, scenes = { shape: shaping(s), grey: greying(s), clock: clocks(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, age(v) { scenes.grey.set(v); } },
      act: { age() { go('grey'); scenes.grey.run(); }, grow() { go('clock'); scenes.clock.start(); }, cut() { go('clock'); scenes.clock.cut(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- curl ----------

/** Curl of a root (per metre), from hardly any to a coil two or three millimetres in radius. */
export const curl = (bend) => 8 + 360 * (bend / 100) ** 2.2;
/** How steeply a curl winds where `below` metres of hair hang under it: 1 is hanging straight. Weight against stiffness. */
export const steep = (k, below) => { const q = (4.9e-5 * below) / (4.1e-9 * k * k); const free = 1 - (0.6 * k) / (k + 60); return Math.min(0.995, free + ((1 - free) * q) / (0.35 + q)); };
/** Length of the hanging lock in cm for hairs of a given length in cm. */
export function hang(bend, long) { const k = curl(bend); let y = 0; for (let i = 0; i < 60; i++) y += steep(k, ((1 - (i + 0.5) / 60) * long) / 100) / 60; return y * long; }
const kind = (b) => (b < 15 ? 'nearly straight' : b < 45 ? 'wavy' : b < 75 ? 'curly' : 'tightly curled');

function shaping(s) {
  const { p } = s, { root, take, on } = own(s), X = -1.9, top = 3.0, r = rng(4); skin(s, take, X, 2.9, top, 2.7); const sheath = take(hose(s, 34, '#f3cdb4', { rough: 0.8 })), inner = take(hose(s, 34, '#a8573c', { rough: 0.7 })), shaft = take(hose(s, 90, brown(s), { rough: 0.35 })), dome = take(s.ball(0.11, '#c8433c')), gland = take(s.blob(0.17, '#f2e2a6', { seed: 3, squash: [1, 1.4, 0.7] })); const cells = take(s.many('ball', 40, 'white', { r: 0.055, cast: false })), warm = s.tone('#e58f62'), pale = s.tone('#f7d9c2');
  const LX = 2.2, TOP = 4.55; take(s.box(1.5, 0.22, 0.9, '#c98d6e', { at: [LX, TOP + 0.11, 0], r: 0.05, rough: 0.85 })); const strands = Array.from({ length: 60 }, () => ({ m: take(hose(s, 110, brown(s, r.pick([0, 0.12, -0.1])), { rough: 0.4, sides: 5 })), x: r.range(-0.55, 0.55), z: r.range(-0.3, 0.3), f: r() * TAU, k: r.range(0.88, 1.12), l: r.range(0.94, 1.03) })), rod = take(s.box(0.05, 4.2, 0.05, 'steel', { at: [LX + 1.35, TOP - 2.1, 0] })); void rod; for (let i = 0; i <= 6; i++) { take(s.box(0.2, 0.025, 0.05, 'steel', { at: [LX + 1.35, TOP - i * 0.7, 0.02] })); if (i % 2 === 0) s.label(`${i * 10} cm`, on(() => [LX + 1.5, TOP - i * 0.7, 0]), { side: 'right', plain: true }); }
  let path = [], key = '', clock = 0; const line = (b) => { const pts = [], n = 34, q = b / 100; for (let i = 0; i < n; i++) { const u = i / (n - 1); pts.push([X - 0.2 + q * (0.95 * u * u - 0.55 * Math.sin(Math.min(1, u * 1.6) * Math.PI) * (1 - u * 0.4) + 0.05), 0.72 + u * (top + 0.02 - 0.72), 0.02]); } return pts; };
  s.anchor('bulb', on(() => path[1] && [path[1][0], 0.85, 0.25])); s.anchor('sheath', on(() => path[17] && [path[17][0] + 0.12, path[17][1], 0.2])); s.anchor('tip', on(() => [X + 0.5 + p.bend * 0.004, top + 0.85, 0.2])); s.anchor('lock', on(() => [LX - 0.3, TOP - 0.75, 0.45]));
  const rebuild = () => {
    path = line(p.bend); const q = p.bend / 100; sheath.put(path, (u) => 0.2 + 0.17 * Math.exp(-(((u - 0.06) / 0.1) ** 2)) - 0.05 * u); inner.put(path.map((a) => [a[0], a[1], a[2] + 0.1]), (u) => 0.12 + 0.13 * Math.exp(-(((u - 0.06) / 0.09) ** 2)) - 0.02 * u); dome.position.set(path[0][0], path[0][1] + 0.12, 0.3); gland.position.set(path[24][0] + 0.32, path[24][1], 0.0); const a = path[33], b = path[31], L = Math.hypot(a[0] - b[0], a[1] - b[1]), dir = Math.atan2(a[0] - b[0], a[1] - b[1]), hair = []; void L; for (let i = 0; i < 40; i++) { const f = path[Math.round(4 + (i / 39) * 29)]; hair.push([f[0], f[1], f[2] + 0.17]); } let [x, y] = hair[39], z = hair[39][2], th = dir; const R = lerp(9, 0.34, q ** 0.5), step = 0.055; for (let i = 0; i < 50; i++) { th += step / R; x += step * Math.sin(th); y += step * Math.cos(th); z += step * 0.28 * q; hair.push([x, y, z]); } shaft.put(hair, 0.062, lerp(1, 0.55, q));
    strands.forEach((h) => { const k = curl(p.bend) * h.k, len = (p.long * h.l) / 100, pts = [], n = 110, ds = len / (n - 1); let yy = 0, f = h.f; for (let i = 0; i < n; i++) { const sn = steep(k, len - i * ds), R0 = (1 - sn * sn) / k, soft = Math.min(1, i / 6), cx = R0 * 7 * soft; pts.push([LX + h.x + cx * Math.cos(f) - R0 * 0 , TOP - yy * 7, h.z + cx * Math.sin(f)]); yy += ds * sn; f += Math.min(1.05, (ds * Math.sqrt(1 - sn * sn)) / Math.max(1e-6, R0)); } h.m.put(pts, 0.011, lerp(1, 0.6, q)); });
  };
  return {
    root, update(dt, t) {
      const k = `${p.bend}|${p.long}`; if (k !== key) { key = k; rebuild(); } const q = p.bend / 100; for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, u = ((i * 0.618 + t * 0.06) % 1) * 0.34, more = q * side; const at = path[Math.floor(u * 33)], w = 0.19 - u * 0.28; cells.at(i, at[0] + side * w * (0.45 + 0.5 * ((i * 0.37) % 1)), at[1] + 0.02 + (side > 0 ? 0.05 * q : 0), 0.3 - u * 0.35, more < -0.4 && i % 3 === 0 ? 0.55 : 0.9).tint(i, side > 0 ? warm : pale); } cells.done();
      if ((clock -= dt) < 0) { clock = 0.12; const c = curl(p.bend), h = hang(p.bend, p.long); s.read('a', kind(p.bend)); s.read('b', p.bend < 15 ? 'too wide to notice' : `about ${fmt((2 * 0.84 * 1000) / c, (2 * 840) / c < 10 ? 1 : 0)} mm across`); s.read('c', `${fmt(h)} cm`); s.read('d', `${fmt(p.long)} cm long`); }
    },
    chart(ctx, w, h, c) {
      const X0 = 58, line2 = (b) => Array.from({ length: 58 }, (_, i) => [i + 3, hang(b, i + 3)]), m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: 60, series: [{ data: line2(0), color: c.muted, width: 1.4 }, { data: line2(35), color: c.muted, width: 1.4 }, { data: line2(100), color: c.muted, width: 1.4 }, { data: line2(p.bend), color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.long), m.my(hang(p.bend, p.long)), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 30, 60]) label(ctx, `${v} cm`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 20, 40]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '60 cm' : 'length of the hair 60 cm', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'hangs down' : 'how far the lock hangs down', X0 + 8, 26, { color: c.accent, size: 12 });
    },
  };
}

// ---------- grey ----------

const NEW = 5; // years from one hair to the next
/** The life of one root from the age of 20: how many of its 12 reserve cells are left at each new hair, and when the first white hair starts. */
export function rootLife(loss, r) { let n = 12; const log = [12]; let white = 200; const first = r() * NEW; for (let k = 0; k < 16; k++) { const age = 20 + first + k * NEW, risk = (loss / 100) * (0.35 + 1.5 * clamp((age - 25) / 50, 0, 1.3)); let m = 0; for (let i = 0; i < n; i++) if (r() >= risk) m += 1; n = m; log.push(n); if (n < 5 && white > 150) white = age; } return { log, first, white }; }
export function heads(loss, seed = 8) { const r = rng(seed); return Array.from({ length: 100 }, () => rootLife(loss, r)); }
export const greyAt = (roots, age) => roots.filter((q) => q.white <= age).length;

function greying(s) {
  const { p } = s, { root, take, on } = own(s), X = -1.9, top = 3.3, r = rng(9); skin(s, take, X, 2.9, top, 3.0); const pts = Array.from({ length: 30 }, (_, i) => [X, 0.62 + (i / 29) * (top - 0.6), 0.02]); take(hose(s, 30, '#f3cdb4', { rough: 0.8 })).put(pts, (u) => 0.27 + 0.36 * Math.exp(-(((u - 0.12) / 0.13) ** 2)) - 0.06 * u); take(hose(s, 30, '#e7a98b', { rough: 0.7 })).put(pts.map((a) => [a[0], a[1], 0.16]), (u) => 0.18 + 0.32 * Math.exp(-(((u - 0.13) / 0.12) ** 2)) - 0.03 * u); take(s.sculpt([{ ball: [X, 0.86, 0.5], r: 0.13 }, { limb: [[X, 0.55, 0.42], [X, 0.8, 0.5]], r: [0.08, 0.1] }], '#c8433c', { cell: 0.03 })); take(s.blob(0.3, '#f3cdb4', { seed: 2, squash: [1.1, 1.0, 0.8], at: [X + 0.34, 2.45, 0.05] }));
  const shaft = take(hose(s, 60, 'white', { rough: 0.35, tint: true })), dark = s.tone(brown(s)).clone(), white = s.tone('#ece8df').clone(), mix = dark.clone(), makers = take(s.many('ball', 12, '#3a2413', { r: 0.07 })), arms = take(s.many('ball', 48, '#3a2413', { r: 0.03, cast: false })), store = take(s.many('ball', 12, '#7a4dc0', { r: 0.075 })), grains = take(s.many('ball', 60, '#2a180b', { r: 0.024, cast: false })), cells = take(s.many('ball', 70, 'white', { r: 0.06, cast: false })), pink = s.tone('#f2b79c');
  const TX = 2.15; take(s.cyl(1.25, 0.7, '#c98d6e', { at: [TX, 0.35, 0], rough: 0.85 })); const tuft = Array.from({ length: 100 }, (_, i) => { const a = i * 2.39996, d = 1.12 * Math.sqrt((i + 0.5) / 100); return { m: take(hose(s, 12, 'white', { sides: 6, rough: 0.4, tint: true })), x: Math.cos(a) * d, z: Math.sin(a) * d, h: r.range(2.7, 3.3), b: r.range(0.35, 0.7) }; });
  let roots = null, key = '', running = false, mine = false, left = 0, clock = 0, seen = -1, phase = 0, me = 0; const load = () => { roots = heads(p.loss); const want = 52; me = roots.reduce((b, q, i) => (Math.abs(q.white - want) < Math.abs(roots[b].white - want) ? i : b), 0); seen = -1; }, status = () => { const q = roots[me], k = Math.max(0, Math.floor((p.age - 20 - q.first) / NEW) + 1); return { left: q.log[Math.min(k, q.log.length - 1)], k, part: p.age < 20 + q.first ? 1 : ((p.age - 20 - q.first) / NEW) % 1 }; };
  s.anchor('pigment', on(() => [X - 0.3, 1.38, 0.55])); s.anchor('reserve', on(() => [X + 0.5, 2.48, 0.35])); s.anchor('shaft', on(() => [X, top + 0.75, 0.3])); s.anchor('tuft', on(() => [TX - 0.25, 3.1, 1.0])); s.anchor('white', on(() => [X, top + 0.4, 0.3]));
  return {
    root, set() { if (!mine) running = false; }, run() { mine = true; s.set('age', 20); mine = false; running = true; left = 0; },
    update(dt, t) {
      if (`${p.loss}` !== key || !roots) { key = `${p.loss}`; load(); } if (running) { left += dt * 5; if (left >= 1) { const n = Math.floor(left); left -= n; mine = true; s.set('age', Math.min(90, p.age + n)); mine = false; if (p.age >= 90) running = false; } }
      const q = status(), tone = q.left >= 5 ? clamp((q.left - 2) / 6, 0, 1) : 0, old = q.left >= 5; phase += dt * 0.35; const col = old ? dark : white; if (seen !== p.age) { seen = p.age; tuft.forEach((h, i) => { const g = roots[i].white <= p.age, pp = Array.from({ length: 12 }, (_, j) => { const u = j / 11; return [TX + h.x * (1 + h.b * u * u), 0.68 + h.h * u * (1 - 0.16 * h.b * u), h.z * (1 + h.b * u * u)]; }); h.m.put(pp, (u) => 0.03 * (1 - 0.45 * u), 1, () => (g ? white : dark)); }); }
      const H = Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [X + 0.02 * Math.sin(u * 5), 1.22 + u * (top + 1.25 - 1.22), 0.24 + 0.1 * u]; }); shaft.put(H, (u) => 0.13 - 0.02 * u, 1, (u) => { mix.copy(col); return u < 0.1 ? mix.lerp(pinkish, 1 - u / 0.1) : mix; });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 1.15 - 0.23, on2 = i < Math.round(12 * tone), x = X + 0.3 * Math.cos(a), y = 1.08 + 0.22 * Math.sin(a); if (on2) { makers.at(i, x, y, 0.5, 1); for (let j = 0; j < 4; j++) arms.at(i * 4 + j, x + 0.07 * Math.cos(a + (j - 1.5) * 0.5), y + 0.06 + 0.05 * j, 0.52, 1 - j * 0.15); } else { makers.hide(i); for (let j = 0; j < 4; j++) arms.hide(i * 4 + j); } if (i < q.left) store.at(i, X + 0.2 + 0.115 * (i % 4), 2.3 + 0.13 * Math.floor(i / 4), 0.31, 1); else store.hide(i); } makers.done(); arms.done(); store.done();
      for (let i = 0; i < 60; i++) { const u = (i * 0.618 + phase) % 1; if (i / 60 < tone) grains.at(i, X + (0.26 - 0.2 * u) * (i % 2 ? 1 : -1) * (0.4 + 0.6 * ((i * 0.37) % 1)), 1.15 + 0.75 * u, 0.44 - 0.08 * u, 1); else grains.hide(i); } grains.done(); for (let i = 0; i < 70; i++) { const u = (i * 0.618 + phase * 0.5) % 1, a = i * 2.4; cells.at(i, X + Math.cos(a) * (0.36 - 0.26 * u), 0.85 + 0.75 * u, 0.33 + 0.08 * Math.abs(Math.sin(a)), 1 - 0.3 * u).tint(i, pink); } cells.done(); void t;
      if ((clock -= dt) < 0) { clock = 0.12; const n = greyAt(roots, p.age); s.read('a', `${q.left} of 12`); s.read('b', old ? 'with its colour' : 'without colour, white'); s.read('c', `${n} of 100`); s.read('d', `${q.k}`); }
    },
    chart(ctx, w, h, c) {
      if (!roots) load(); const X0 = 52, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 20, xmax: 90, ymin: 0, ymax: 100, series: [{ data: Array.from({ length: 71 }, (_, i) => [20 + i, greyAt(roots, 20 + i)]), color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.age), m.my(greyAt(roots, p.age)), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v}`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [20, 40, 60, 80]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); if (w > 520) label(ctx, 'years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'grey hairs of 100', X0 + 8, 26, { color: c.accent, size: 12 });
    },
  };
}
const pinkish = { r: 0.88, g: 0.55, b: 0.4, isColor: true };

// ---------- two clocks ----------

const HEAD = { rate: 0.35, sink: 21, rest: 100 }, LASH = { rate: 0.13, sink: 14, rest: 120 }; // mm a day, days
/** Phase of a root after `day` days: 0 growing, 1 shrinking, 2 resting, with the day within the hair's life and the number of the hair. */
export function phase(day, grow, q) { const whole = grow + q.sink + q.rest, n = Math.floor(day / whole), d = day - n * whole; return { n, d, at: d < grow ? 0 : d < grow + q.sink ? 1 : 2, len: Math.min(d, grow) * q.rate, sunk: d < grow ? Math.min(1, d / 12) : Math.max(0, 1 - (d - grow) / q.sink) }; }

function clocks(s) {
  const { p } = s, { root, take, on } = own(s), T = 1.7, place = [{ x: -1.9, q: HEAD, col: brown(s), unit: 'cm', per: 1 / 200, grow: () => p.years * 365 }, { x: 1.9, q: LASH, col: brown(s, -0.1), unit: 'mm', per: 1 / 4.4, grow: () => p.weeks * 7 }]; for (const b of place) { skin(s, take, b.x, 2.6, T, 1.5); b.sheath = take(hose(s, 24, '#f3cdb4', { rough: 0.8 })); b.inner = take(hose(s, 24, '#a8573c', { rough: 0.7 })); b.hair = take(hose(s, 70, b.col, { rough: 0.35 })); b.off = take(hose(s, 70, b.col, { rough: 0.35 })); b.cells = take(s.many('ball', 14, '#e58f62', { r: 0.05, cast: false })); b.dome = take(s.ball(0.07, '#c8433c')); const X = b.x + 1.15; take(s.box(0.05, 3.0, 0.05, 'steel', { at: [X, T + 1.5, 0.1] })); for (let i = 0; i <= 3; i++) { take(s.box(0.18, 0.025, 0.05, 'steel', { at: [X, T + i * 0.91, 0.12] })); if (i) s.label(`${b.unit === 'cm' ? i * 18 : i * 4} ${b.unit}`, on(() => [X + 0.1, T + i * 0.91, 0.1]), { side: 'right', plain: true }); } b.cutAt = Infinity; b.cutHair = -1; b.lost = 0; b.fall = 9; b.last = 0; }
  // 0.91 units are 18 cm on the left, 4 mm on the right
  place[0].per = 0.91 / 180; place[1].per = 0.91 / 4; s.anchor('head', on(() => [place[0].x, 1.05, 0.25])); s.anchor('lash', on(() => [place[1].x, 1.32, 0.25])); s.anchor('nerve', on(() => [place[1].x + 0.1, T + 1.2, 0.3])); let day = 0, left = 0, clock = 0; const log = [[], []];
  const state = (b) => { const f = phase(day, b.grow(), b.q); if (f.n !== b.cutHair) { b.lost = 0; } return { ...f, show: Math.max(0, f.len - (f.n === b.cutHair ? b.lost : 0)) }; }; const reset = () => { day = 0; left = 0; log[0].length = 0; log[1].length = 0; for (const b of place) { b.lost = 0; b.cutHair = -1; b.fall = 9; b.last = 0; } }; let key = '';
  const lineOf = (b, len, drop = 0, away = 0) => Array.from({ length: 70 }, (_, i) => { const u = i / 69, y = u * len * b.per, lean = b.x > 0 ? 0.34 * y ** 1.6 : 0.05 * y * y; return [b.x + lean * 0.55 + away, T - drop + y, 0.14 + 0.3 * lean]; });
  return {
    root, start: reset, cut() { if (phase(day, place[0].grow(), HEAD).d > place[0].grow() * 0.8 || day > 1800) { reset(); day = 300; for (let d = 5; d <= 300; d += 5) place.forEach((b, i) => log[i].push([d / 365, phase(d, b.grow(), b.q).len / (i ? 1 : 10)])); for (const b of place) b.last = phase(day, b.grow(), b.q).n; } for (const b of place) { const f = state(b); if (f.show > 1) { b.lost = (f.n === b.cutHair ? b.lost : 0) + f.show * 0.6; b.cutHair = f.n; } } },
    update(dt, t) {
      const k = `${p.years}|${p.weeks}`; if (k !== key) { key = k; reset(); } for (left = Math.min(left + dt * 40, 14); left >= 1; left -= 1) { if (day < 2190) day += 1; if (day % 5 === 0 && day < 2190) place.forEach((b, i) => log[i].push([day / 365, state(b).show / (i ? 1 : 10)])); }
      for (const b of place) { const f = state(b), deep = 0.45 + 0.75 * f.sunk, y0 = T - deep, pts = Array.from({ length: 24 }, (_, i) => [b.x, y0 + (i / 23) * deep, 0.02]); b.sheath.put(pts, (u) => 0.15 + 0.13 * f.sunk * Math.exp(-(((u - 0.1) / 0.13) ** 2))); b.inner.put(pts.map((a) => [a[0], a[1], 0.08]), (u) => 0.09 + 0.1 * f.sunk * Math.exp(-(((u - 0.1) / 0.12) ** 2))); b.dome.position.set(b.x, y0 + 0.08, 0.24); if (f.n > b.last) { b.last = f.n; b.fall = 0; b.old = b.grow() * b.q.rate; } b.fall += dt; const thick = b.x > 0 ? 0.045 : 0.035, len = f.show + (deep - 0.12) / b.per; b.hair.put(Array.from({ length: 70 }, (_, i) => { const u = i / 69, y = u * len * b.per - (deep - 0.12), v = Math.max(0, y), lean = b.x > 0 ? 0.3 * v ** 1.5 : 0.05 * v * v; return [b.x + lean * 0.6, T + y, 0.14 + 0.35 * lean]; }), (u) => thick * (b.x > 0 ? 1 - 0.75 * u : 1), 1); b.off.visible = b.fall < 2.2; if (b.off.visible) b.off.put(lineOf(b, b.old || 1, -0.2 + b.fall * 0.9, b.fall * 0.35), (u) => thick * (b.x > 0 ? 1 - 0.75 * u : 1)); for (let i = 0; i < 14; i++) { const u = (i * 0.618 + (f.at === 0 ? t * 0.35 : 0)) % 1; if (f.at === 0) b.cells.at(i, b.x + (0.13 - 0.08 * u) * (i % 2 ? 1 : -1) * ((i * 0.37) % 1), y0 + 0.08 + 0.4 * u, 0.24 - 0.06 * u, 1 - 0.4 * u); else b.cells.hide(i); } b.cells.done(); }
      if ((clock -= dt) < 0) { clock = 0.12; const [a, b] = place.map(state), say = (f) => ['is growing', 'is shrinking', 'is at rest'][f.at]; s.read('a', `${fmt(a.show / 10, a.show < 100 ? 1 : 0)} cm`); s.read('b', `${say(a)}, hair no. ${a.n + 1}`); s.read('c', `${fmt(b.show, 1)} mm`); s.read('d', `${say(b)}, lash no. ${b.n + 1}`); }
    },
    chart(ctx, w, h, c) {
      const X0 = 40, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 6, ymin: 0, ymax: 80, series: [{ data: log[0].length ? log[0] : [[0, 0]], color: c.accent, width: 3 }, { data: log[1].length ? log[1] : [[0, 0]], color: c.warn, width: 2 }] }); for (const v of [0, 40, 80]) label(ctx, `${v}`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 1, 2, 3, 4, 5]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '6 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'hair in cm', X0 + 8, 26, { color: c.accent, size: 12 }); label(ctx, 'eyelash in mm', X0 + 8, 42, { color: c.warn, size: 12 });
    },
  };
}
