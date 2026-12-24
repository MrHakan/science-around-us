// Insect colonies. A bee that dances the way to the flowers on a dark comb, ants that settle on the shorter of two ways by scent alone,
// and round wax cells that turn into six-sided ones.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';
import { bee, flower } from '../sim/props.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'insect-colonies',
  label: 'A bee dancing on an upright honeycomb among other bees, beside a map with the hive, the Sun and a patch of flowers',
  shadow: 7,
  views: {
    home: { from: [0.5, 5.6, 8.3], at: [0.12, 1.75, 0] },
    dance: { from: [0.5, 5.6, 8.3], at: [0.12, 1.75, 0] },
    floor: { from: [-1.6, 2.6, 5.6], at: [-1.85, 2.0, 0] },
    map: { from: [2.2, 6.2, 4.8], at: [2.05, 1.15, 0] },
    trail: { from: [0, 7.6, 6.2], at: [0, 0, 0.85] },
    fork: { from: [-2.3, 2.9, 3.0], at: [-1.9, 0.1, 0] },
    comb: { from: [0.7, 3.0, 8.0], at: [0, 1.9, 0] },
    cell: { from: [0.4, 2.3, 4.0], at: [0.1, 1.95, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'dance', options: [{ value: 'dance', label: 'The dance' }, { value: 'trail', label: 'The ant trail' }, { value: 'comb', label: 'Six-sided cells' }] },
    hour: { label: 'Time of day', min: 7, max: 17, step: 0.5, value: 10, unit: 'h', digits: 1, when: (p) => p.mode === 'dance' },
    way: { label: 'Flowers lie towards', min: 0, max: 355, step: 5, value: 200, unit: '°', digits: 0, when: (p) => p.mode === 'dance' },
    far: { label: 'Flowers are away', min: 0.2, max: 4, step: 0.1, value: 2, unit: 'km', digits: 1, when: (p) => p.mode === 'dance' },
    longer: { label: 'The long way is longer by', min: 1, max: 2.5, step: 0.1, value: 2, unit: 'times', digits: 1, when: (p) => p.mode === 'trail' },
    fade: { label: 'Half of the scent is gone after', min: 1, max: 60, step: 1, value: 30, unit: 'min', digits: 0, when: (p) => p.mode === 'trail' },
    open: { label: 'Short way is open', value: true, when: (p) => p.mode === 'trail' },
    nr: { label: 'Colony number', min: 1, max: 10, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'trail' },
    pack: { label: 'Each cell has', value: 'six', options: [{ value: 'six', label: 'Six neighbours' }, { value: 'four', label: 'Four neighbours' }], when: (p) => p.mode === 'comb' },
    drawn: { label: 'Walls drawn flat', min: 0, max: 100, step: 1, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'comb' },
  },
  actions: { send: { label: 'A bee flies off', primary: true }, ants: 'Send out the ants', late: 'Open the short way late', build: 'Finish the comb' },
  readouts: {
    a: { dance: 'Angle between Sun and flowers', trail: 'Of the last 50 ants, by the short way', comb: 'The cells are' },
    b: { dance: 'On the comb she runs', trail: 'Scent, short way to long way', comb: 'Gaps between them' },
    c: { dance: 'One waggle run lasts', trail: 'Loads of food brought home', comb: 'Wax wall for one cell' },
    d: { dance: 'She reports flowers', trail: 'Time gone by', comb: 'Neighbours meet' },
  },
  notes: {
    dancer: { title: 'The dancer', text: 'She has just come back. In the middle of the run she shakes her body.' },
    follower: { title: 'A follower', text: 'It is dark in the hive. She feels the dance with her antennae.' },
    hive: { title: 'The hive', text: 'All directions are counted from here.' },
    sun: { title: 'Where the Sun stands', text: 'Up on the comb stands for this direction.' },
    field: { title: 'The flowers', text: 'She tells the others this place, and the scent on her body tells the kind.' },
    nest: { title: 'The nest', text: 'A hundred ants go back and forth.' },
    food: { title: 'Sugar', text: 'Who finds it goes home and lays more scent on the way.' },
    short: { title: 'The short way', text: 'The first ants are back sooner here.' },
    long: { title: 'The long way', text: 'It leads to the same place.' },
    wall: { title: 'A wall of wax', text: 'In a real comb it is less than a tenth of a millimetre thick.' },
    corner: { title: 'Three walls meet', text: 'Each angle here is 120 degrees.' },
  },
  anchors: ['branch', 'scent', 'middle', 'worker'],
  chart: { height: 146, label: 'How long the waggle run is for a distance, the share of ants on the short way over time, or the wall needed by cells of three shapes' },

  build(s) {
    const { p } = s, scenes = { dance: dancing(s), trail: trails(s), comb: combs(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, drawn() { scenes.comb.stop(); } },
      act: { send() { go('dance'); scenes.dance.send(); }, ants() { go('trail'); scenes.trail.start(); }, late() { go('trail'); scenes.trail.late(); }, build() { go('comb'); scenes.comb.build(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the dance ----------

/** Compass direction of the Sun, simply 15 degrees an hour with south at noon. */
export const sunAt = (hour) => 180 + 15 * (hour - 12);
/** Angle of the waggle run against "up" on the comb, −180 … 180, positive to the right. */
export const runAngle = (way, hour) => ((((way - sunAt(hour)) % 360) + 540) % 360) - 180;
const BACK = 1.7, ONE = 1; // seconds for the way back; seconds of waggling for a kilometre

function dancing(s) {
  const { p, THREE } = s, { root, take, on } = own(s), CX = -1.85, CY = 2.0, W = 0.32, r = rng(3); take(s.box(3.3, 3.3, 0.18, '#a8702c', { at: [CX, CY, -0.2], r: 0.05 })); const hex = take(s.many(new THREE.CylinderGeometry(W * 0.5, W * 0.5, 0.08, 6).rotateX(Math.PI / 2), 160, 'white', { rough: 0.4, cast: false })); let k = 0; const wax = s.tone('#e2ab4c'), full = s.tone('#c9862a'), lid = s.tone('#ecd29a'); for (let j = -6; j <= 6; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * W * 0.9, y = j * W * 0.78; if (Math.abs(x) > 1.55 || Math.abs(y) > 1.55 || k >= 160) continue; hex.at(k, CX + x, CY + y, -0.12, 1).tint(k, r() < 0.2 ? lid : r() < 0.6 ? wax : full); k += 1; } hex.show(k); hex.done();
  const make = (l) => { const g = s.group(), b = bee(s, { l }); b.rotation.x = Math.PI / 2; b.position.z = l * 0.22; g.add(b); take(g); return { g, b }; }; const star = make(0.72), crowd = [0, 1, 2].map(() => make(0.62)), rest = [[-1.15, 1.1, 0.4], [1.1, -1.15, 2.6], [-1.05, -1.2, 5.2]].map(([x, y, a]) => { const m = make(0.6); m.g.position.set(CX + x, CY + y, 0); m.g.rotation.z = a; return m; }); void rest;
  const up = s.arrow('sun', { r: 0.03 }), run = s.arrow('hot', { r: 0.03 }); root.add(up, run); s.label('up stands for the Sun', on(() => [CX, CY + 1.78, 0.1]), { side: 'top', plain: true });
  const MX = 2.05, MY = 0.95, R = 1.75, KM = R / 4; take(s.cyl(0.16, MY - 0.1, 'wood', { at: [MX, (MY - 0.1) / 2 - 0.05, 0] })); take(s.cyl(0.7, 0.08, 'wood', { at: [MX, 0, 0] })); take(s.cyl(R + 0.15, 0.12, 'grass', { at: [MX, MY - 0.06, 0] })); for (const q of [1, 2, 3, 4]) take(s.ring(q * KM, 0.008, 'white', { at: [MX, MY + 0.012, 0], rot: [Math.PI / 2, 0, 0], cast: false })); s.label('4 km', on(() => [MX - R * 0.76, MY + 0.05, R * 0.72]), { side: 'bottom', plain: true }); s.label('north', on(() => [MX, MY + 0.05, -R - 0.12]), { side: 'top', plain: true }); const hive = take(s.group(s.box(0.24, 0.2, 0.2, '#e8d6ae', { at: [0, 0.1, 0] }), s.box(0.3, 0.04, 0.26, '#8a6a4d', { at: [0, 0.22, 0] }), s.box(0.12, 0.025, 0.02, 'black', { at: [0, 0.04, 0.1] }))); hive.position.set(MX, MY, 0); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r.range(0.35, R); take(s.ball(r.range(0.04, 0.08), 'leaf', { at: [MX + Math.cos(a) * d, MY + 0.04, Math.sin(a) * d] })); }
  const patch = take(s.group()); for (let i = 0; i < 7; i++) { const f = flower(s, { h: 0.34 }); f.scale.multiplyScalar(0.9); f.position.set(0.12 * Math.cos(i * 2.4) * Math.sqrt(i), 0, 0.12 * Math.sin(i * 2.4) * Math.sqrt(i)); f.rotation.y = i; patch.add(f); } const sun = take(s.ball(0.2, 'sun', { glow: 0.9 })), toSun = s.arrow('sun', { r: 0.022 }), toField = s.arrow('hot', { r: 0.022 }); root.add(toSun, toField); const scout = take(bee(s, { l: 0.3 }));
  let clock = 0, time = 0, fly = -1, key = ''; const dir = (deg) => [Math.sin(deg * RAD), -Math.cos(deg * RAD)], spot = () => { const [x, z] = dir(p.way); return [MX + x * p.far * KM, z * p.far * KM]; }, sunSpot = () => { const [x, z] = dir(sunAt(p.hour)); return [MX + x * (R + 0.1), z * (R + 0.1)]; };
  s.anchor('dancer', on(() => [star.g.position.x + 0.05, star.g.position.y + 0.12, 0.4])); s.anchor('follower', on(() => [crowd[1].g.position.x, crowd[1].g.position.y, 0.35])); s.anchor('hive', on(() => [MX, MY + 0.3, 0.05])); s.anchor('sun', on(() => { const [x, z] = sunSpot(); return [x, MY + 0.95, z]; })); s.anchor('field', on(() => { const [x, z] = spot(); return [x, MY + 0.32, z]; }));
  /** Where the dancer is at a moment of the figure of eight: along the run, then back in a half circle to one side and the other. */
  const eight = (q) => { const T = Math.max(0.3, p.far * ONE), loop = T + BACK, n = Math.floor(q / loop), u = q - n * loop, L = 0.42 + 0.14 * p.far, side = n % 2 ? 1 : -1, A = runAngle(p.way, p.hour) * RAD, f = [Math.sin(A), Math.cos(A)], g = [f[1], -f[0]]; let a, b, h; if (u < T) { a = (u / T - 0.5) * L; b = 0; h = 0; } else { const v = (u - T) / BACK, c = Math.PI * v; a = (L / 2) * Math.cos(c); b = side * 0.52 * Math.sin(c); h = side * (Math.PI / 2 + (c - Math.PI / 2)) ; } return { x: CX + f[0] * a + g[0] * b, y: CY + f[1] * a + g[1] * b, turn: Math.PI / 2 - A - h, shake: u < T, A, f, g, L }; };
  return {
    root, send() { fly = 0; },
    update(dt, t) {
      time += dt; const q = eight(time), wob = q.shake ? 0.3 * Math.sin(t * 26) : 0; star.g.position.set(q.x + q.g[0] * wob * 0.12, q.y + q.g[1] * wob * 0.12, 0); star.g.rotation.z = q.turn + wob; star.b.flap(q.shake ? 0.15 + 0.08 * Math.sin(t * 40) : 0.1); crowd.forEach((m, i) => { const a = q.turn + Math.PI + (i - 1) * 0.95, d = 0.66, tx = q.x + Math.cos(a) * d, ty = q.y + Math.sin(a) * d, g = m.g, e = Math.min(1, dt * 2.4); if (!g.userData.on) { g.userData.on = true; g.position.set(tx, ty, 0); } g.position.x = clamp(g.position.x + (tx - g.position.x) * e, CX - 1.4, CX + 1.4); g.position.y = clamp(g.position.y + (ty - g.position.y) * e, CY - 1.4, CY + 1.4); const w = Math.atan2(q.y - g.position.y, q.x - g.position.x); g.rotation.z = w; });
      const kk = `${p.way}|${p.far}|${p.hour}`; if (kk !== key) { key = kk; up.set([CX, CY, 0.5], [CX, CY + 1.45, 0.5]); run.set([CX, CY, 0.52], [CX + q.f[0] * 1.35, CY + q.f[1] * 1.35, 0.52]); const [x, z] = sunSpot(), [a, b] = spot(); sun.position.set(x, MY + 0.75, z); toSun.set([MX, MY + 0.06, 0], [x, MY + 0.06, z]); toField.visible = p.far > 0.45; if (toField.visible) toField.set([MX, MY + 0.08, 0], [a, MY + 0.08, b]); patch.position.set(a, MY, b); }
      const [a, b] = spot(); if (fly >= 0) { fly += dt; const T = 1.2 + p.far * 0.9, u = clamp(fly / T, 0, 1), way = Math.atan2(-(b), a - MX); scout.visible = true; scout.position.set(lerp(MX, a, u), MY + 0.3 + 0.35 * Math.sin(u * Math.PI) + (u >= 1 ? 0.05 * Math.sin(t * 5) : 0), b * u); scout.rotation.y = way; scout.flap(0.5 * Math.sin(t * 50)); if (fly > T + 5) fly = -1; } else scout.visible = false;
      if ((clock -= dt) < 0) { clock = 0.12; const A = Math.round(runAngle(p.way, p.hour)); s.read('a', A === 0 ? 'none' : `${Math.abs(A)}° to the ${A > 0 ? 'right' : 'left'} of the Sun`); s.read('b', A === 0 ? 'straight up' : Math.abs(A) === 180 ? 'straight down' : `${Math.abs(A)}° to the ${A > 0 ? 'right' : 'left'} of up`); s.read('c', `about ${fmt(p.far * ONE, 1)} s`); s.read('d', `${fmt(p.far, 1)} km away`); }
    },
    chart(ctx, w, h, c) {
      const X0 = 46, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 4, ymin: 0, ymax: 4, series: [{ data: [[0.2, 0.2 * ONE], [4, 4 * ONE]], color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.far), m.my(p.far * ONE), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 2, 4]) label(ctx, `${v} s`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 1, 2, 3]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '4 km' : 'to the flowers 4 km', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'length of the waggle run', X0 + 8, 26, { color: c.accent, size: 12 });
    },
  };
}

// ---------- two ways ----------

const ANTS = 100, FAST = 5, CROSS = 20, FREE = 40; // the lab runs five times faster; twenty seconds for the short way; below 40 units of scent the ants choose nearly freely
/** A hundred ants between nest and food. Each picks a branch by the scent at its fork, and leaves scent where she starts and where she arrives. */
export function colony(nr = 1) {
  const r = rng(nr + 100), c = { t: 0, scent: [[0, 0], [0, 0]], ants: Array.from({ length: ANTS }, (_, i) => ({ end: 0, wait: i * 1 + r() * 3, u: 0, way: -1, slip: r.range(-1, 1) })), last: [], loads: 0, log: [[0, 50]] };
  c.share = () => (c.last.length ? c.last.reduce((a, v) => a + (v === 0), 0) / c.last.length : 0.5); c.step = (dt, longer, fade, open) => { c.t += dt; const keep = 0.5 ** (dt / (fade * 60)); for (const e of c.scent) { e[0] *= keep; e[1] *= keep; } for (const a of c.ants) { if (a.way < 0) { a.wait -= dt; if (a.wait <= 0) { const [S, L] = c.scent[a.end], q = open ? (FREE + S) ** 2 / ((FREE + S) ** 2 + (FREE + L) ** 2) : 0; a.way = r() < q ? 0 : 1; a.u = 0; c.scent[a.end][a.way] += 1; c.last.push(a.way); if (c.last.length > 50) c.last.shift(); } } else { a.u += dt / (CROSS * (a.way ? longer : 1)); if (a.u >= 1) { a.end = 1 - a.end; c.scent[a.end][a.way] += 1; if (a.end === 0) c.loads += 1; a.way = -1; a.wait = a.end ? 3 + r() * 3 : 3 + r() * 5; } } } if (c.t - c.log[c.log.length - 1][0] * 60 >= 10) c.log.push([c.t / 60, 100 * c.share()]); }; return c;
}

function trails(s) {
  const { p, THREE } = s, { root, take, on } = own(s), A = [-2.3, 0], B = [2.3, 0], N = 60; take(s.box(8.4, 0.2, 6.6, 'wood', { at: [0, -0.32, 1.0], tex: 'wood', r: 0.05 })); const curve = (side, amp) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return [lerp(A[0], B[0], u) - (side > 0 ? amp * 0.32 * Math.sin(u * TAU) : 0), side * amp * Math.sin(u * Math.PI)]; }), size = (q) => q.reduce((a, v, i) => (i ? a + Math.hypot(v[0] - q[i - 1][0], v[1] - q[i - 1][1]) : 0), 0), even = (q) => { const L = size(q), out = []; let i = 0, d = 0; for (let k = 0; k < N; k++) { const want = (L * k) / (N - 1); while (i < N - 2) { const e = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]); if (d + e >= want) break; d += e; i += 1; } const e = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) || 1, f = clamp((want - d) / e, 0, 1); out.push([lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f)]); } return out; }; const near = even(curve(-1, 0.75)), base = size(near); let far = near;
  const planks = take(s.many('ball', 1, 'white', { r: 0.001 })); void planks; const deck = [0, 1].map(() => take(s.many(new THREE.BoxGeometry(1, 0.08, 0.46), N, '#e9e1cf', { cast: true }))), dots = [0, 1].map(() => take(s.many(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 12), N * 3, 'violet', { cast: false }))); for (const x of [-3.0, 3.0]) take(s.cyl(0.75, 0.1, '#e9e1cf', { at: [x, -0.02, 0] })); take(s.lathe([[0.0, 0.36], [0.16, 0.34], [0.4, 0.14], [0.55, 0]], 'soil', { at: [-3.1, 0.03, 0] })); take(s.cyl(0.13, 0.02, 'black', { at: [-3.1, 0.39, 0] })); for (let i = 0; i < 9; i++) take(s.box(0.17, 0.17, 0.17, 'white', { at: [3.1 + 0.2 * ((i % 3) - 1), 0.12 + (i > 6 ? 0.17 : 0), 0.2 * (Math.floor(i / 3) % 2) - 0.1], rot: [0, i, 0] }));
  const body = s.sculpt([{ ball: [-0.1, 0.05, 0], r: [0.075, 0.05, 0.05] }, { ball: [0.01, 0.045, 0], r: [0.045, 0.03, 0.028] }, { ball: [0.095, 0.05, 0], r: [0.04, 0.036, 0.04] }, ...[-1, 1].flatMap((k) => [[0.04, 0.09], [0.0, 0.0], [-0.03, -0.09]].map(([x, d]) => ({ limb: [[x, 0.045, k * 0.02], [x + d * 0.5, 0.07, k * 0.07], [x + d, 0.0, k * 0.12]], r: [0.009, 0.007] }))), ...[-1, 1].map((k) => ({ limb: [[0.12, 0.06, k * 0.015], [0.16, 0.09, k * 0.04], [0.21, 0.06, k * 0.05]], r: [0.007, 0.005] }))], '#3a2117', { cell: 0.012, melt: 0.012 }); const ants = take(s.many(body.geometry, ANTS, '#3a2117', { rough: 0.35 })), crumbs = take(s.many('ball', ANTS, 'white', { r: 0.03, cast: false }));
  const e = new THREE.Euler(), q = new THREE.Quaternion(), turn = (a) => q.setFromEuler(e.set(0, a, 0)), flat = new THREE.Quaternion(); let c = colony(p.nr), left = 0, clock = 0, key = ''; const lay = () => { let lo = 0, hi = 4.5; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (size(curve(1, m)) < base * p.longer) lo = m; else hi = m; } far = even(curve(1, Math.max(0.75, (lo + hi) / 2))); [near, far].forEach((w, j) => { const step = size(w) / (N - 1); for (let i = 0; i < N; i++) { const a = w[Math.max(0, i - 1)], b = w[Math.min(N - 1, i + 1)], ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); if (j === 0 && !p.open && i > 24 && i < 36) deck[j].hide(i); else deck[j].turn(i, w[i][0], -0.02, w[i][1], [step * 1.5, 1, 1], turn(ang)); } deck[j].done(); }); };
  s.anchor('nest', on(() => [-3.1, 0.45, 0])); s.anchor('food', on(() => [3.1, 0.4, 0])); s.anchor('short', on(() => [near[30][0], 0.1, near[30][1]])); s.anchor('long', on(() => [far[30][0], 0.1, far[30][1]])); s.anchor('branch', on(() => [-2.2, 0.1, 0])); s.anchor('scent', on(() => { const w = c.share() >= 0.5 ? near : far; return [w[16][0], 0.08, w[16][1]]; }));
  return {
    root, start() { c = colony(p.nr); left = 0; }, late() { s.set('open', true); c = colony(p.nr); left = 0; for (let i = 0; i < 6000; i++) c.step(0.1, p.longer, p.fade, false); },
    update(dt) {
      const k = `${p.longer}|${p.nr}|${p.open}`; if (k !== key) { if (key && !key.startsWith(`${p.longer}|${p.nr}|`)) c = colony(p.nr); key = k; lay(); } if (c.t < 3600) for (left = Math.min(left + dt * FAST, 2); left >= 0.1; left -= 0.1) c.step(0.1, p.longer, p.fade, p.open);
      [near, far].forEach((w, j) => { const a = c.scent[0][j], b = c.scent[1][j]; for (let i = 0; i < N * 3; i++) { const u = i / (N * 3 - 1), v = lerp(a, b, u), f = u * (N - 1), n = Math.min(N - 2, Math.floor(f)), g = f - n, z = Math.min(1.35, Math.sqrt(v / 900)); if (z < 0.04 || (j === 0 && !p.open && n > 22 && n < 36)) { dots[j].hide(i); continue; } const wob = ((i * 0.618) % 1) - 0.5; dots[j].turn(i, lerp(w[n][0], w[n + 1][0], g) + wob * 0.05, 0.028, lerp(w[n][1], w[n + 1][1], g) + wob * 0.24, [z, 1, z], flat); } dots[j].done(); });
      c.ants.forEach((a, i) => { if (a.way < 0) { const x = a.end ? 2.75 : -2.9, an = i * 2.4; if (a.end) { ants.turn(i, x + 0.2 * Math.cos(an), 0.03, 0.34 * Math.sin(an), 0.62, turn(an)); } else ants.hide(i); crumbs.hide(i); return; } const w = a.way ? far : near, u = a.end ? 1 - a.u : a.u, f = u * (N - 1), n = Math.min(N - 2, Math.floor(f)), g = f - n, dx = w[n + 1][0] - w[n][0], dz = w[n + 1][1] - w[n][1], an = Math.atan2(-dz, dx) + (a.end ? Math.PI : 0), L = Math.hypot(dx, dz) || 1, off = a.slip * 0.13 + (a.end ? 0.05 : -0.05), x = lerp(w[n][0], w[n + 1][0], g) - (dz / L) * off, z = lerp(w[n][1], w[n + 1][1], g) + (dx / L) * off; ants.turn(i, x, 0.03, z, 0.62, turn(an)); if (a.end) crumbs.at(i, x + 0.1 * Math.cos(an), 0.08, z - 0.1 * Math.sin(an), 0.75); else crumbs.hide(i); }); ants.done(); crumbs.done();
      if ((clock -= dt) < 0) { clock = 0.15; const S = c.scent[0][0] + c.scent[1][0], L = c.scent[0][1] + c.scent[1][1]; s.read('a', c.last.length < 50 ? 'counting …' : `${Math.round(c.share() * 50)}`); s.read('b', `${fmt(S)} to ${fmt(L)}`); s.read('c', `${fmt(c.loads)}`); s.read('d', `${fmt(Math.floor(c.t / 60 + 1e-6))} min${c.t >= 3600 ? ', end of the lab' : ''}`); }
    },
    chart(ctx, w, h, col) {
      const X0 = 56, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c: col, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: 100, series: [{ data: [[0, 50], [60, 50]], color: col.muted, width: 1.4, dash: [5, 4] }, { data: c.log.length > 1 ? c.log : [[0, 50], [0.1, 50]], color: col.accent, width: 3 }] }); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X0 - 8, m.my(v) + 4, { color: col.muted, size: 11, align: 'right' }); for (const v of [0, 20, 40]) label(ctx, `${v}`, m.mx(v), h - 9, { color: col.muted, size: 11, align: 'center' }); label(ctx, '60 min', w - 20, h - 9, { color: col.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'on the short way' : 'ants that take the short way', w - 24, m.my(78), { color: col.accent, size: 12, align: 'right' });
    },
  };
}

// ---------- cells ----------

/** Wall per cell of area 1 when every wall is shared by two cells: triangle, square, hexagon. */
export const WALL = { three: 2.28, four: 2, six: 1.86 };
/** Distance from the middle of a cell to its edge in the direction a, for n neighbours at distance 1; k = 0 round, 1 with flat walls. */
export function edge(a, n, k, half = 0.5) { const w = TAU / n, off = n === 4 ? 0 : 0, d = ((((a - off) % w) + w * 1.5) % w) - w / 2, flat = half / Math.cos(d); return lerp(half, flat, k); }

function combs(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Z = 0.72, CY = 1.95, M = 36, max = 45, g = new THREE.BufferGeometry(), rows = 5, count = max * M * rows, pos = new THREE.BufferAttribute(new Float32Array(count * 3), 3), idx = []; for (let c = 0; c < max; c++) for (let q = 0; q < rows - 1; q++) for (let j = 0; j < M; j++) { const a = c * M * rows + q * M + j, b = c * M * rows + q * M + ((j + 1) % M); idx.push(a, a + M, b, b, a + M, b + M); } g.setAttribute('position', pos); g.setIndex(idx); const mesh = take(s.mesh(g, '#e9b95a', { side: 'double', rough: 0.45 })); mesh.frustumCulled = false; const back = take(s.box(6.3, 4.1, 0.1, '#a8702c', { at: [0, CY, -0.62], r: 0.06 })); void back; const crew = [[-1.72, 1.15, 0.6], [1.35, 0.35, 2.7], [0.3, -1.15, 1.5]].map(([x, y, a], i) => { const b = bee(s, { l: 1.0 }), h = s.group(b); b.rotation.x = Math.PI / 2; h.position.set(x, CY + y, 0.24); h.rotation.z = a; take(h); return { h, b, a, i }; });
  let cells = [], key = '', running = false, mine = false, clock = 0; const lay = () => { const n = p.pack === 'six' ? 6 : 4, k = p.drawn / 100; cells = []; if (n === 6) { for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) { const x = i + (j % 2 ? 0.5 : 0), y = j * 0.866; if (Math.abs(x) <= 3.6) cells.push([x, y]); } } else for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) cells.push([i, j]); let v = 0; for (let c = 0; c < max; c++) { const at = cells[c]; for (let q = 0; q < rows; q++) for (let j = 0; j < M; j++) { if (!at) { pos.setXYZ(v++, 0, CY, -0.7); continue; } const a = (j / M) * TAU, out = edge(a, n, k), inn = Math.min(lerp(0.43, 0.475 / 0.5 * out, k), lerp(0.43, n === 6 ? 0.525 : 0.6, k)), R = q === 0 ? out : q === 1 ? out : q === 2 ? inn : q === 3 ? inn * 0.96 : 0.001, z = q === 0 ? -0.55 : q === 1 || q === 2 ? 0 : -0.5; pos.setXYZ(v++, (at[0] + Math.cos(a) * R) * Z, CY + (at[1] + Math.sin(a) * R) * Z, z); } } pos.needsUpdate = true; g.computeVertexNormals(); };
  s.anchor('wall', on(() => [0.5 * Z, CY + 0.02, 0.05])); s.anchor('corner', on(() => (p.pack === 'six' && p.drawn > 80 ? [0, CY - 0.577 * Z, 0.05] : null))); s.anchor('middle', on(() => [0, CY, -0.1])); s.anchor('worker', on(() => [1.35, CY + 0.4, 0.5]));
  return {
    root, stop() { if (!mine) running = false; }, build() { mine = true; s.set('drawn', 0); mine = false; running = true; },
    update(dt, t) {
      if (running) { mine = true; s.set('drawn', Math.min(100, p.drawn + dt * 14)); mine = false; if (p.drawn >= 100) running = false; } const kk = `${p.pack}|${p.drawn}`; if (kk !== key) { key = kk; lay(); } crew.forEach((m) => { const q = t * 0.5 + m.i * 2; m.h.rotation.z = m.a + 0.12 * Math.sin(q * 2); m.b.flap(0.08); m.b.position.y = 0.03 * Math.sin(q * 5); });
      if ((clock -= dt) < 0) { clock = 0.12; const six = p.pack === 'six', gap = (six ? 9.3 : 21.5) * (1 - p.drawn / 100), done = p.drawn >= 99.5; s.read('a', p.drawn < 5 ? 'round' : !done ? 'on the way' : six ? 'six-sided' : 'four-sided'); s.read('b', done ? 'none' : `${fmt(gap, 1)} % of the area`); s.read('c', done ? `${fmt(six ? WALL.six : WALL.four, 2)} for an area of 1` : 'not shared yet'); s.read('d', p.drawn < 5 ? 'at one point only' : !done ? 'along short walls' : six ? 'along whole walls, corners of 120°' : 'along whole walls, corners of 90°'); }
    },
    chart(ctx, w, h, c) {
      const list = [['triangles', WALL.three, 'three'], ['squares', WALL.four, 'four'], ['hexagons', WALL.six, 'six']], X0 = w < 520 ? 78 : 96, y0 = 20, step = (h - 44) / 3, span = w - X0 - 60; list.forEach(([name, v, k], i) => { const y = y0 + i * step, on2 = k === p.pack; ctx.fillStyle = on2 ? c.accent : c.muted; ctx.globalAlpha = on2 ? 1 : 0.55; ctx.fillRect(X0, y, (span * v) / 2.4, step * 0.6); ctx.globalAlpha = 1; label(ctx, name, X0 - 10, y + step * 0.45, { color: on2 ? c.accent : c.muted, size: 12, align: 'right' }); label(ctx, fmt(v, 2), X0 + (span * v) / 2.4 + 8, y + step * 0.45, { color: c.muted, size: 12 }); }); label(ctx, w < 520 ? 'wall for a cell of area 1' : 'length of wall for a cell of area 1, walls shared by two', X0, h - 8, { color: c.muted, size: 11 });
    },
  };
}
