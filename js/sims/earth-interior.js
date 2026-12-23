// The inside of the Earth. Three scenes: the globe cut in half, with P and S waves bent by Snell's law on their way
// through the measured speeds of the PREM model; a stretch of ground shaken by both kinds of waves, with a seismograph;
// and bundles of spaghetti that show what one step on the magnitude scale means.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, house, tree, table } from '../sim/props.js';

const D0 = { wave: 'both', minute: 8, place: 60, inside: 'real', sec: 0, km: 100, stuff: 'rock', big: 7, small: 6 };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;

export default {
  id: 'earth-interior',
  label: 'The Earth cut in half: earthquake waves run from the upper left through mantle and core and arrive all around the globe',
  shadow: 6,
  views: {
    home: { from: [5.6, 4.9, 9.5], at: [0.2, 2.85, 0] },
    front: { from: [3.2, 4.0, 10.6], at: [0.35, 2.85, 0] },
    skin: { from: [-0.6, 5.7, 3.9], at: [-1.55, 4.75, 0.1] },
    far: { from: [2.4, 2.2, 8.4], at: [1.1, 2.1, 0] },
    shake: { from: [1.0, 4.4, 11.0], at: [0.1, 1.25, 0.6] },
    needle: { from: [2.8, 2.6, 7.6], at: [2.7, 0.95, 2.4] },
    size: { from: [0.6, 3.5, 8.6], at: [-0.05, 1.15, 0] },
    ends: { from: [0.3, 2.3, 7.0], at: [0.05, 0.6, 0.5] },
    board: { from: [0.3, 3.0, 7.4], at: [0, 1.65, -0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'rays', options: [{ value: 'rays', label: 'Through the Earth', view: 'home' }, { value: 'shake', label: 'Two kinds of waves' }, { value: 'size', label: 'How strong?' }] },
    minute: { label: 'Minutes after the earthquake', min: 0, max: 25, step: 0.1, value: D0.minute, digits: 1, when: (p) => p.mode === 'rays' },
    wave: { label: 'Waves', value: 'both', options: [{ value: 'p', label: 'P' }, { value: 's', label: 'S' }, { value: 'both', label: 'Both' }], when: (p) => p.mode === 'rays' },
    place: { label: 'Station, distance from the quake', min: 5, max: 180, step: 1, value: D0.place, unit: '°', when: (p) => p.mode === 'rays' },
    inside: { label: 'Inside the Earth', value: 'real', options: [{ value: 'real', label: 'As measured' }, { value: 'noinner', label: 'No solid inner core' }, { value: 'uniform', label: 'The same rock everywhere' }], when: (p) => p.mode === 'rays' },
    sec: { label: 'Seconds after the earthquake', min: 0, max: 60, step: 0.2, value: 0, digits: 0, when: (p) => p.mode === 'shake' },
    km: { label: 'House, distance from the quake', min: 30, max: 165, step: 1, value: D0.km, unit: 'km', when: (p) => p.mode === 'shake' },
    stuff: { label: 'The ground is', value: 'rock', options: [{ value: 'rock', label: 'Rock' }, { value: 'mixed', label: 'Rock, then liquid' }], when: (p) => p.mode === 'shake' },
    small: { label: 'Magnitude, left', min: 5, max: 8, step: 0.1, value: D0.small, digits: 1, when: (p) => p.mode === 'size' },
    big: { label: 'Magnitude, right', min: 5, max: 8, step: 0.1, value: D0.big, digits: 1, when: (p) => p.mode === 'size' },
  },
  actions: { send: { label: 'Start an earthquake', primary: true }, quake: 'Shake the ground', snap: 'Break both bundles', reset: 'Reset' },
  readouts: { a: { rays: 'Station', shake: 'P wave', size: 'Right against left' }, b: { rays: 'P wave', shake: 'S wave', size: 'The right one' }, c: { rays: 'S wave', shake: 'S − P', size: 'Its energy' } },
  notes: {
    core: { title: 'The outer core', text: 'Liquid iron and nickel, about as hot as the surface of the Sun. Its currents make the magnetic field of the Earth.' },
    inner: { title: 'The inner core', text: 'A ball of solid iron, about two thirds as wide as the Moon. The pressure keeps it solid although it is even hotter.' },
    mantle: { title: 'The mantle', text: 'Hot solid rock, 2,900 km thick. Over millions of years it creeps like very stiff dough.' },
    station: { title: 'A seismic station', text: 'Move it round the Earth. The chart below shows what its instrument writes down.' },
    pwave: { title: 'P wave', text: 'Rock is squeezed and stretched along the way. It is the fastest wave and arrives first.' },
    swave: { title: 'S wave', text: 'Rock swings from side to side or up and down. It needs something stiff, so it cannot cross a liquid.' },
    drum: { title: 'A seismograph', text: 'The heavy weight hangs on a soft spring and stays almost still, while the ground, the frame and the paper shake.' },
    left: { title: 'The smaller quake', text: 'One strand stands for a quake of magnitude 5. Breaking a bundle takes as many times more energy as it has strands.' },
    right: { title: 'The larger quake', text: 'For every whole step on the scale the bundle has 32 times as many strands.' },
  },
  anchors: ['focus', 'hole', 'front', 'silent', 'faint', 'farside', 'bend', 'cottage', 'liquid', 'patch', 'trace'],
  chart: { height: 132, label: 'What the seismograph of the station writes, or how two earthquakes compare' },

  build(s) {
    const { p } = s, scenes = { rays: rays(s), shake: shake(s), size: size(s) };
    s.ground(-0.02);
    const go = (m) => { if (p.mode !== m) s.set('mode', m); }, stop = () => Object.values(scenes).forEach((m) => m.stop?.());
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { send() { stop(); go('rays'); scenes.rays.play(); }, quake() { stop(); go('shake'); scenes.shake.play(); }, snap() { go('size'); scenes.size.snap(); }, reset() { stop(); for (const [k, v] of Object.entries(D0)) s.set(k, v); scenes.size.mend(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Moves a slider by itself until it arrives, or until the reader takes it. */
function runner(s, key, end, speed) {
  let on = false, x = 0;
  return { play() { on = true; x = 0; s.set(key, 0); }, stop() { on = false; }, tick(dt) { if (!on) return; if (Math.abs(s.p[key] - x) > 1e-6) { on = false; return; } x = Math.min(end, x + dt * speed); s.set(key, x); if (x >= end) on = false; } };
}

// The Preliminary Reference Earth Model (Dziewonski & Anderson 1981): speed of P and S waves (km/s) at the radius r (km).
const RE = 6371, CMB = 3480, ICB = 1221.5;
const PREM = [[ICB, [11.2622, 0, -6.364], [3.6678, 0, -4.4475]], [CMB, [11.0487, -4.0362, 4.8023, -13.5732], [0]], [3630, [15.3891, -5.3181, 5.5242, -2.5514], [6.9254, 1.4672, -2.0834, 0.9783]], [5600, [24.952, -40.4673, 51.4832, -26.6419], [11.1671, -13.7818, 17.4575, -9.2777]], [5701, [29.2766, -23.6027, 5.5242, -2.5514], [22.3459, -17.2473, -2.0834, 0.9783]], [5771, [19.0957, -9.8672], [9.9839, -4.9324]], [5971, [39.7027, -32.6166], [22.3512, -18.5856]], [6151, [20.3926, -12.2569], [8.9496, -4.4597]], [6346.6, [4.1875, 3.9382], [2.1519, 2.3481]], [6356, [6.8], [3.9]], [RE + 1, [5.8], [3.2]]];
/** kind: 'real' | 'noinner' (liquid down to the middle) | 'uniform' (the same rock everywhere). s: S waves. */
const speedAt = (r, s, kind) => { if (kind === 'uniform') return s ? 6.2 : 11.2; const x = r / RE, L = PREM.find(([top], i) => r <= top && !(kind === 'noinner' && i === 0)), c = L[s ? 2 : 1]; return c.reduceRight((a, v) => a * x + v, 0); };
const SHELL = 10, sheets = {};
const shellsOf = (s, kind) => (sheets[`${s}${kind}`] ??= Array.from({ length: Math.ceil(RE / SHELL) }, (_, i) => { const out = RE - i * SHELL, low = Math.max(0, out - SHELL); return [out, low, speedAt((out + low) / 2, s, kind)]; }));
/**
 * One ray through thin shells. In every shell it runs straight; from shell to shell Snell's law keeps p = r · sin(i) ⁄ v.
 * Returns points [angle, radius, seconds]; an S wave ends where it meets liquid.
 */
function ray(p, s, kind) {
  const down = [[0, RE, 0]]; let a = 0, t = 0, deep = RE;
  for (const [out, low, v] of shellsOf(s, kind)) {
    if (!(v > 0)) return { pts: down, stopped: true, deep: out }; const b = p * v; if (b >= out) break;
    const turns = b > low, end = turns ? b : low; a += Math.acos(Math.min(1, b / out)) - (turns ? 0 : Math.acos(Math.min(1, b / Math.max(low, 1e-6)))); t += (Math.sqrt(out * out - b * b) - (turns ? 0 : Math.sqrt(low * low - b * b))) / v; deep = end; down.push([a, end, t]); if (turns) break;
  }
  const n = down.length - 1, A = down[n][0], TT = down[n][2], up = []; for (let i = n - 1; i >= 0; i--) up.push([2 * A - down[i][0], down[i][1], 2 * TT - down[i][2]]);
  return { pts: [...down, ...up], stopped: false, deep, dist: 2 * A, time: 2 * TT };
}

/** All rays of one kind of wave: those that turn in the mantle, then those that meet the core. */
const fans = {};
const fanOf = (s, kind) => (fans[`${s}${kind}`] ??= (() => {
  if (kind === 'uniform') return Array.from({ length: 90 }, (_, i) => ({ ...ray((RE / speedAt(RE, s, kind)) * Math.sin(((i + 0.02) / 90) * (Math.PI / 2)), s, kind), core: false }));
  const L = []; for (let i = 0; i < 78; i++) { const r = 6346.5 - (6346.5 - 3483) * (i / 77); /* the first ray turns right under the crust and comes up at 4.9° */ L.push({ ...ray(r / speedAt(r, s, kind), s, kind), core: false }); } const rim = CMB / speedAt(CMB + 1, s, kind); for (let i = 0; i < 70; i++) L.push({ ...ray(rim * (1 - (i + 0.02) / 69.03), s, kind), core: true }); return L; // the last one runs almost through the centre
})());
/** First arrival (seconds) at an angle, or null in the shadow. Neighbouring rays of one family enclose the station. */
const arrival = (s, kind, angle) => { let best = null; const L = fanOf(s, kind); angle = Math.min(angle, 179.9 * DEG); for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (a.stopped || b.stopped || a.core !== b.core || (a.deep > ICB) !== (b.deep > ICB) && kind === 'real' || (a.dist - angle) * (b.dist - angle) > 0) continue; const f = (angle - a.dist) / (b.dist - a.dist || 1), t = a.time + (b.time - a.time) * f; if (best === null || t < best.t) best = { t, inner: kind === 'real' && a.deep < ICB }; } return best; };

// ---------- the Earth, cut in half ----------

const ER = 2.55, EY = 2.98, K = ER / RE, START = -52 * DEG; // the quake lies 52° left of the top

function rays(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(6), at = (a, r, z = 0.03) => [Math.sin(START + a) * r * K, EY + Math.cos(START + a) * r * K, z];
  // The back half of a real globe: the cut runs along the meridian of Greenwich, so its edge is clean.
  const ball = globe(s, { r: ER, real: true, clouds: false, air: false }), full = ball.ball.geometry, idx = full.index, pos = full.attributes.position, keep = []; for (let i = 0; i < idx.count; i += 3) { let z = 0; for (let k = 0; k < 3; k++) { const v = idx.getX(i + k); z += pos.getZ(v); } if (z < 0) keep.push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)); } full.setIndex(keep); ball.position.y = EY; ball.ball.receiveShadow = false; root.add(ball);
  const stand = s.group(s.lathe([[1.25, 0], [1.25, 0.08], [1.12, 0.14], [0.42, 0.2], [0.2, 0.32], [0.16, 0.42], [0.34, 0.47], [0.34, 0.5], [0, 0.5]], 'darkwood', { rough: 0.5 })); stand.position.z = -0.4; root.add(stand);
  // The cut face: colours by depth, with a slow marbling of the rock and streaks in the liquid iron.
  const N = s.low ? 512 : 1024, face = s.paint(N, N, (ctx) => {
    const Q = N / 2, k = Q / RE, ring = (r, c0, c1, r1) => { const g = ctx.createRadialGradient(Q, Q, r1 * k, Q, Q, r * k); g.addColorStop(0, c1); g.addColorStop(1, c0); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(Q, Q, r * k, 0, 7); ctx.fill(); }, clouds = (r0, r1, n, col, size) => { for (let i = 0; i < n; i++) { const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * rand()), a = rand() * 7, q = size * (0.5 + rand()) * k; ctx.save(); ctx.translate(Q + Math.cos(a) * r * k, Q + Math.sin(a) * r * k); ctx.rotate(rand() * 6); ctx.scale(1, 0.35 + 0.4 * rand()); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, q); g.addColorStop(0, `rgba(${col},.16)`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(-q, -q, 2 * q, 2 * q); ctx.restore(); } };
    ring(RE, '#5b4636', '#5b4636', 6330); ring(6335, '#9a5a3c', '#8f4b33', 5711); ring(5711, '#84402c', '#97472c', CMB); clouds(3900, 5900, 150, '255,170,95', 620); clouds(3900, 5900, 150, '60,14,4', 560); ctx.strokeStyle = 'rgba(255,220,180,.35)'; ctx.lineWidth = N / 700; for (const r of [5961, 5711]) { ctx.beginPath(); ctx.arc(Q, Q, r * k, 0, 7); ctx.stroke(); } ring(CMB, '#e2872c', '#f0a53a', ICB); clouds(1600, 3000, 120, '255,236,150', 480); clouds(1600, 3000, 90, '170,64,10', 420); ring(ICB, '#f6d98a', '#fbeeb8', 0);
  }), disc = s.textured(new THREE.CircleGeometry(ER * 0.999, 128), face, { rough: 0.75, cast: false }); disc.position.set(0, EY, 0.004); root.add(disc);
  const thin = (list, name, r, z) => { const P = [], NN = [], I = []; for (const L of list) { const m = L.length, c = new THREE.CatmullRomCurve3(L.map(([a, q]) => new THREE.Vector3(...at(a, q, z)))), g = new THREE.TubeGeometry(c, Math.min(160, m * 2), r, 5, false), o = P.length / 3; P.push(...g.attributes.position.array); NN.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + o); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setIndex(I); return s.mesh(g, name, { cast: false, rough: 0.6 }); };
  const sample = (L, n) => { const out = [], m = L.length - 1; for (let i = 0; i <= n; i++) out.push(L[Math.round((i / n) * m)]); return out; }, mirror = (L) => L.map(([a, r, t]) => [-a, r, t]);
  /** Lines of a fan: rays that leave at even angles, to both sides. */
  const lines = (sw, kind) => { const F = fanOf(sw, kind), pick = kind === 'uniform' ? F.filter((_, i) => i % 6 === 3) : F.filter((q, i) => (q.core ? (i - 78) % 7 === 0 : i % 9 === 8 && i > 10)); return pick.flatMap((q) => { const L = sample(q.pts, Math.min(60, q.pts.length - 1)); return [L, mirror(L)]; }); };
  const nets = {}, net = (sw, kind) => (nets[`${sw}${kind}`] ??= (() => { const m = thin(lines(sw, kind), sw ? '#ffd9a0' : '#cfe6ff', 0.0085, sw ? 0.02 : 0.026); root.add(m); return m; })());
  const ND = 150, dots = [0, 1].map((sw) => { const m = s.many('ball', ND * 2, sw ? 'yellow' : 'sky', { r: 0.036, cast: false, plain: true }); root.add(m.mesh); return m; });
  // The front: how far every ray has come by now. A ray's points are sorted by time.
  const place = (q, t) => { const L = q.pts; if (t >= L.at(-1)[2]) return null; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m][2] <= t) a = m; else b = m; } const f = (t - L[a][2]) / Math.max(1e-6, L[b][2] - L[a][2]); return [L[a][0] + (L[b][0] - L[a][0]) * f, L[a][1] + (L[b][1] - L[a][1]) * f]; };
  const focus = s.group(s.glow('#ffdd66', 0.75, { opacity: 0.9, add: false }), s.ball(0.075, 'red', { glow: 0.4 })); focus.position.set(...at(0, RE - 90, 0.06)); root.add(focus); const hut = s.group(house(s, { w: 0.24, h: 0.15, d: 0.2, wall: 'white' })); root.add(hut); const way = s.rope(90, 'white', { r: 0.02, cast: false, plain: true }), wayS = s.rope(90, 'yellow', { r: 0.02, cast: false, plain: true }); for (const r of [way, wayS]) root.add(r.bodies.mesh, r.joints.mesh);
  // Belts outside the globe where nothing arrives on the direct way.
  const belt = (a0, a1, name) => { const g = new THREE.RingGeometry(ER * 1.035, ER * 1.075, 80, 1, Math.PI / 2 - START - a1, a1 - a0), m = s.mesh(g, name, { side: 'double', cast: false, plain: true }); m.position.set(0, EY, 0); root.add(m); return m; }, shadows = { p: [], s: [] }; { const P = fanOf(false, 'noinner'), dir = Math.max(...P.filter((q) => !q.core).map((q) => q.dist)), thr = Math.min(...P.filter((q) => q.core).map((q) => q.dist)), S = Math.max(...fanOf(true, 'real').filter((q) => !q.core).map((q) => q.dist)); shadows.p.push(belt(dir, thr, 'physics'), belt(-thr, -dir, 'physics')); shadows.s.push(belt(S, 2 * Math.PI - S, 'warn')); shadows.edge = [dir, thr, S]; }
  const run = runner(s, 'minute', 25, 1.7), on = (f) => () => root.visible && f(); let clock = 1, shown = '', path = null;
  for (const [t, r, a] of [['mantle', 4950, 1.95], ['liquid outer core', 2380, 1.6], ['solid inner core', 0, 0]]) s.label(t, on(() => (r > 4000 || p.inside !== 'uniform') && !(r === 0 && p.inside === 'noinner') && [at(a, r)[0], at(a, r)[1] - (r === 0 ? 0.1 : 0), 0.08]), { side: 'center', plain: true });
  s.label('no P waves here', on(() => p.wave === 'p' && p.inside !== 'uniform' && at((shadows.edge[0] + shadows.edge[1]) / 2, RE * 1.09)), { side: 'right', tone: 'cold' }); s.label('no S waves here', on(() => p.wave === 's' && p.inside !== 'uniform' && at(3.35, RE * 1.09)), { side: 'bottom', tone: 'warn' }); s.label('earthquake', on(() => at(0, RE * 1.05)), { side: 'left', tone: 'hot' });
  s.anchor('core', on(() => p.inside !== 'uniform' && at(2.35, 2400))); s.anchor('inner', on(() => p.inside === 'real' && at(1.2, 700))); s.anchor('mantle', on(() => at(2.05, 4700))); s.anchor('station', on(() => [hut.position.x + 0.1, hut.position.y + 0.12, 0.12])); s.anchor('focus', on(() => at(0, RE - 40, 0.1))); s.anchor('hole', on(() => at(-0.25, RE, 0.03))); s.anchor('silent', on(() => at((shadows.edge[0] + shadows.edge[1]) / 2, RE * 1.055))); s.anchor('farside', on(() => at(2.75, RE * 1.055))); s.anchor('faint', on(() => at(0, 0) && at(1.75, ICB * 0.98))); s.anchor('bend', on(() => { const q = fanOf(false, p.inside).find((x) => x.core) || fanOf(false, p.inside)[40]; const L = q.pts, c = L.find((v) => v[1] <= CMB) || L[L.length >> 1]; return at(c[0], c[1], 0.05); })); s.anchor('front', on(() => { const q = place(fanOf(p.wave === 's', p.inside)[58], Math.max(20, p.minute * 60)); return q ? at(q[0], q[1], 0.05) : at(1.0, 4300, 0.05); }));
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt, t) {
      run.tick(dt); const kind = p.inside, P = p.wave !== 's', S = p.wave !== 'p', key = `${kind}|${p.wave}`; if (key !== shown) { shown = key; if (P) net(false, kind); if (S) net(true, kind); for (const [k, m] of Object.entries(nets)) m.visible = (P && k === `false${kind}`) || (S && k === `true${kind}`); for (const m of shadows.p) m.visible = p.wave === 'p' && kind !== 'uniform'; for (const m of shadows.s) m.visible = p.wave === 's' && kind !== 'uniform'; }
      [false, true].forEach((sw, j) => { const F = fanOf(sw, kind), show = sw ? S : P; for (let i = 0; i < ND; i++) { const q = show && i < F.length ? place(F[i], p.minute * 60) : null; if (q && p.minute > 0.05) { const a = at(q[0], q[1], 0.045), b = at(-q[0], q[1], 0.045); dots[j].at(i * 2, ...a, 1); dots[j].at(i * 2 + 1, ...b, 1); } else { dots[j].hide(i * 2); dots[j].hide(i * 2 + 1); } } dots[j].done(); });
      focus.children[0].scale.setScalar(0.55 + 0.35 * Math.exp(-p.minute * 0.8) + 0.05 * Math.sin(t * 3)); const A = p.place * DEG, h = at(A, RE, -0.02); hut.position.set(...h); hut.rotation.z = -(START + A);
      // The way of the first wave to the station.
      const find = (sw) => { const q = arrival(sw, kind, A); if (!q) return null; let best = null; for (const r of fanOf(sw, kind)) if (!r.stopped && (kind !== 'real' || !q.inner || r.deep < ICB) && (!best || Math.abs(r.dist - A) + Math.abs(r.time - q.t) * 0.004 < Math.abs(best.dist - A) + Math.abs(best.time - q.t) * 0.004)) best = r; return { ...q, pts: sample(best.pts, 60).map(([a, r]) => at((a * A) / best.dist, r, 0.035)) }; }; const now = `${kind}|${p.place}`; if (path?.now !== now) path = { now, p: find(false), s: find(true) };
      way.show(P && path.p); if (P && path.p) way.set(path.p.pts); wayS.show(S && path.s); if (S && path.s) wayS.set(path.s.pts);
      if ((clock += dt) < 0.12) return; clock = 0; const f = (q) => (q ? `after ${Math.floor(q.t / 60)} min ${String(Math.floor(q.t % 60)).padStart(2, '0')} s` : 'never on the direct way'); s.read('a', `${fmt(p.place * 111.2 / 100, 0)}00 km from the quake`); s.read('b', `${f(path.p)}${path.p?.inner ? ` (${p.place < 143 ? 'weak, ' : ''}through the inner core)` : ''}`); s.read('c', f(path.s));
    },
    chart(ctx, w, h, c) {
      // What the pen writes in the first 45 minutes: restless ground, P, S, and the slow waves along the surface.
      const x0 = 14, W = w - 28, X = (m) => x0 + (m / 45) * W, y = h * 0.5, tp = path?.p, ts = path?.s, surf = (p.place * 111.2) / 3.6 / 60; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(x0, h - 22.5); ctx.lineTo(x0 + W, h - 22.5); ctx.stroke(); for (let m = 0; m <= 45; m += w < 480 ? 15 : 5) label(ctx, m ? `${m} min` : 'quake', X(m), h - 8, { color: c.muted, size: 10, align: m === 45 ? 'right' : m ? 'center' : 'left' });
      const pulse = (m, at0, amp, fade) => (m < at0 ? 0 : amp * Math.min(1, (m - at0) * 6) * Math.exp(-(m - at0) / fade)); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i <= W; i++) { const m = (i / W) * 45, a = 0.8 + (tp ? pulse(m, tp.t / 60, tp.inner ? 5 : 15, 1.4) : 0) + (ts ? pulse(m, ts.t / 60, 24, 1.8) : 0) + pulse(m, surf, 30, 6), v = y + a * (Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.93 + 1) * 0.5 + Math.sin(i * 2.9) * 0.35); ctx[i ? 'lineTo' : 'moveTo'](x0 + i, clamp(v, 4, h - 26)); } ctx.stroke();
      for (const [q, n, col] of [[tp && tp.t / 60, 'P', c.cold], [ts && ts.t / 60, 'S', c.warn], [surf < 44 && surf, 'surface waves', c.muted]]) if (q) { ctx.strokeStyle = col; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(q), 8); ctx.lineTo(X(q), h - 24); ctx.stroke(); ctx.setLineDash([]); label(ctx, n, X(q) + 4, 15, { color: col, size: 12, weight: 600 }); } ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(p.minute), 4); ctx.lineTo(X(p.minute), h - 23); ctx.stroke(); if (!tp && !ts) label(ctx, 'neither P nor S arrives here', X(12), 15, { color: c.bad, size: 12 });
    },
  };
}

// ---------- two kinds of waves ----------

// One scene unit is 20 km of ground; the swinging is drawn a hundred thousand times too large.
const VP = 6, VS = 3.5, KM = 1 / 20, GX = -4.6, LAKE = 0.35, GL = 9.2;

function shake(s) {
  const { p, THREE } = s, root = s.add(s.group()), NX = 190, H = 1.35, D = 2.5, rand = s.rng(3);
  const grid = (top) => s.paint(1024, 256, (ctx, w, h) => { ctx.fillStyle = `#${s.tone(top ? 'grass' : '#b99a78').getHexString()}`; ctx.fillRect(0, 0, w, h); if (!top) { for (const [y, c] of [[0, '#7c5a3c'], [0.12, '#b08a62'], [0.45, '#a07c5a'], [0.75, '#8c7058']]) { ctx.fillStyle = c; ctx.fillRect(0, y * h, w, h); } } ctx.strokeStyle = top ? 'rgba(30,60,20,.35)' : 'rgba(255,245,225,.7)'; ctx.lineWidth = 3; for (let i = 0; i <= 46; i++) { ctx.beginPath(); ctx.moveTo((i / 46) * w, 0); ctx.lineTo((i / 46) * w, h); ctx.stroke(); } for (let i = 0; i <= (top ? 8 : 6); i++) { ctx.beginPath(); ctx.moveTo(0, (i / (top ? 8 : 6)) * h); ctx.lineTo(w, (i / (top ? 8 : 6)) * h); ctx.stroke(); } });
  // Ground as a front face, a top and two ends that move with the waves.
  const sheet = (corner, normal, map, nx = NX, ny = 1) => { const n = (nx + 1) * (ny + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), base = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, v = corner(i / nx, j / ny); base.push(v); N.set(normal, k * 3); U.set([(v[0] - GX) / GL, normal[1] ? 0.5 + v[2] / D : v[1] / H], k * 2); if (i < nx && j < ny) I.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); const m = s.textured(g, map, { rough: 0.95, side: 'double' }); m.frustumCulled = false; root.add(m); return { m, base, P, g }; };
  const side = grid(false), top = grid(true), parts = [sheet((u, v) => [GX + u * GL, v * H, D / 2], [0, 0, 1], side), sheet((u, v) => [GX + u * GL, H, D / 2 - v * D], [0, 1, 0], top), sheet((u, v) => [GX, v * H, -D / 2 + u * D], [-1, 0, 0], side, 1, 1), sheet((u, v) => [GX + GL, v * H, D / 2 - u * D], [1, 0, 0], side, 1, 1)]; const melt = s.paint(512, 128, (ctx, w, h) => { ctx.fillStyle = '#d9772a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { ctx.strokeStyle = `rgba(${i % 2 ? '255,214,120' : '150,52,8'},.22)`; ctx.lineWidth = 2 + rand() * 5; const y = rand() * h, a = rand() * 6, x0 = rand() * w; ctx.beginPath(); for (let q = 0; q <= 20; q++) ctx.lineTo(x0 + q * 7, y + 6 * Math.sin(a + q * 0.45)); ctx.stroke(); } }), liquid = s.textured(new THREE.BoxGeometry(GX + GL - LAKE - 0.004, H * 0.84, D - 0.01), melt, { rough: 0.4, cast: false }); liquid.position.set((LAKE + GX + GL) / 2, H * 0.42, 0.012); root.add(liquid);
  /** Movement of the ground at x (scene units) at the time T: along the way (P) and upwards (S). */
  const move = (x, T) => { const d = (x - GX) / KM, wet = p.stuff === 'mixed' && x > LAKE, dl = (LAKE - GX) / KM, tp = wet ? dl / VP + (d - dl) / 4.2 : d / VP, ts = d / VS, q = T - tp, r = T - ts, fade = 1 / (1 + d / 140); return [q > -1.4 ? 0.105 * fade * Math.sin(q * 1.9) * Math.exp(-(((q - 2.6) / 2.6) ** 2)) : 0, !wet && r > -1.4 ? 0.2 * fade * Math.sin(r * 1.7) * Math.exp(-(((r - 3.2) / 3.2) ** 2)) : 0]; };
  const hut = house(s, { w: 0.62, h: 0.4, d: 0.5 }), trees = Array.from({ length: 11 }, (_, i) => { const o = tree(Object.create(s, { low: { value: true } }), { h: rand.range(0.45, 0.72), seed: i, kind: i % 3 ? 'round' : 'pine' }); root.add(o); return { o, x: GX + 0.5 + i * 0.8 + rand.gauss() * 0.08, z: i % 2 ? -0.85 : -0.45 }; }); root.add(hut); const star = s.group(s.glow('orange', 1.5, { opacity: 0.85 }), s.ball(0.1, 'red', { glow: 0.4 })); star.position.set(GX, 0.55, D / 2 + 0.05); root.add(star);
  // The seismograph in front, enlarged: frame, spring, weight with a pen, and a drum with paper.
  const box = s.group(), SX = 2.75, SZ = 3.05; root.add(box); const frame = s.group(s.box(2.5, 0.12, 0.95, 'darkwood', { at: [0, 0.06, 0] }), s.box(0.12, 1.75, 0.16, 'iron', { at: [-1.1, 0.95, 0] }), s.box(1.15, 0.12, 0.16, 'iron', { at: [-0.6, 1.8, 0] }), s.cyl(0.12, 0.2, 'iron', { at: [0.72, 0.2, 0] })); const drum = s.group(s.cyl(0.46, 0.92, 'white'), s.cyl(0.48, 0.035, 'gold', { at: [0, -0.47, 0] }), s.cyl(0.48, 0.035, 'gold', { at: [0, 0.47, 0] }), s.cyl(0.03, 1.12, 'steel'), ...[0, 1, 2, 3].map((i) => s.box(0.012, 0.9, 0.03, 'faint', { at: [0.452 * Math.cos(i * 1.57), 0, 0.452 * Math.sin(i * 1.57)] }))); drum.position.set(0.72, 0.78, 0); box.add(frame, drum); const weight = s.group(s.cyl(0.24, 0.36, 'gold'), s.cyl(0.018, 0.42, 'steel', { rot: [0, 0, Math.PI / 2], at: [0.4, 0, 0] }), s.cone(0.03, 0.09, 'red', { rot: [0, 0, -Math.PI / 2], at: [0.62, 0, 0] })); const wire = s.rope(26, 'steel', { r: 0.014 }); box.add(wire.bodies.mesh, wire.joints.mesh, weight); const ink = s.rope(110, 'red', { r: 0.011, cast: false }); box.add(ink.bodies.mesh, ink.joints.mesh);
  const run = runner(s, 'sec', 60, 2.3), on = (f) => () => root.visible && f(), HX = () => GX + p.km * KM; let clock = 1; const stopS = () => p.stuff === 'mixed' && HX() > LAKE;
  s.anchor('pwave', on(() => [Math.min(GX + GL, GX + clamp(p.sec - 2.4, 1, 60) * VP * KM), 1.0, D / 2 + 0.02])); s.anchor('swave', on(() => { const x = GX + clamp(p.sec - 3, 1, 60) * VS * KM; return x < (p.stuff === 'mixed' ? LAKE : GX + GL) && [x, 0.45, D / 2 + 0.02]; })); s.anchor('drum', on(() => [SX - 0.62, 0.95, SZ + 0.25])); s.anchor('cottage', on(() => [hut.position.x, hut.position.y + 0.55, hut.position.z + 0.2])); s.anchor('liquid', on(() => p.stuff === 'mixed' && [2.0, 0.8, D / 2 + 0.03])); s.anchor('trace', on(() => [SX + 0.72, 0.8, SZ + 0.47]));
  s.label('P', on(() => { const x = GX + (p.sec - 2.6) * VP * KM; return p.sec > 4 && x < GX + GL && !(p.stuff === 'mixed' && x > LAKE) && [x, H + 0.28, D / 2]; }), { side: 'top', tone: 'cold' }); s.label('S', on(() => { const x = GX + (p.sec - 3.2) * VS * KM; return p.sec > 5 && x < (p.stuff === 'mixed' ? LAKE : GX + GL) && [x, H + 0.34, D / 2]; }), { side: 'top', tone: 'warn' });
  return {
    root, play: () => run.play(), stop: () => run.stop(),
    update(dt) {
      run.tick(dt); const T = p.sec, U = Array.from({ length: NX + 1 }, (_, i) => move(GX + (i / NX) * GL, T)), at = (x) => U[clamp(Math.round(((x - GX) / GL) * NX), 0, NX)];
      for (const q of parts) { q.base.forEach((v, k) => { const [a, b] = at(v[0]); q.P[k * 3] = v[0] + (v[0] < GX + 0.01 || v[0] > GX + GL - 0.01 ? 0 : a); q.P[k * 3 + 1] = Math.max(0.0, v[1] + b * smooth(0, 0.3, v[1])); q.P[k * 3 + 2] = v[2]; }); q.g.attributes.position.needsUpdate = true; } liquid.visible = p.stuff === 'mixed';
      const lean = (x) => (at(x + 0.1)[1] - at(x - 0.1)[1]) / 0.2, sit = (o, x, z) => { const [a, b] = at(x); o.position.set(x + a, H + b, z); o.rotation.z = lean(x) * 0.8; }; sit(hut, HX(), 0.45); hut.rotation.y = 0.15; for (const q of trees) { q.o.visible = !(p.stuff === 'mixed' && q.x > LAKE - 0.1); sit(q.o, q.x, q.z); } star.children[0].scale.setScalar(1.1 + 0.7 * Math.exp(-T / 5));
      // The frame goes with the ground under the house; the weight hardly does.
      const [ux, uy] = at(HX()); box.position.set(SX + ux * 1.6, 0, SZ); frame.position.y = drum.position.y - 0.78; const lift = uy * 1.25; frame.position.y = lift; drum.position.y = 0.78 + lift; drum.rotation.y = T * 0.09; weight.position.set(-0.4, 0.78 + lift * 0.08, 0); const x0 = weight.position.x, y1 = 1.74 + lift, y0 = 0.96; wire.set(Array.from({ length: 27 }, (_, i) => { const u = i / 26, a = i * 1.57; return [-0.4 + (x0 + 0.4) * u + (i > 1 && i < 25 ? 0.075 * Math.cos(a) : 0), y1 + (y0 - y1) * u, i > 1 && i < 25 ? 0.075 * Math.sin(a) : 0]; }));
      // The line runs from the pen on the left round the front of the drum: how far the ground was from the weight back then.
      const L = []; for (let i = 0; i <= 108; i++) { const q = T - i * 0.3, [vx, vy] = q > 0 ? move(HX(), q) : [0, 0], a = Math.PI - i * 0.0285; L.push([0.72 + 0.468 * Math.cos(a), 0.78 + lift - (vy * 1.25 + vx * 1.6), 0.468 * Math.sin(a)]); } ink.set(L);
      if ((clock += dt) < 0.12) return; clock = 0; const a = p.km / VP, b = p.km / VS; s.read('a', `After ${fmt(a, 0)} s`); s.read('b', stopS() ? 'Stopped by the liquid' : `After ${fmt(b, 0)} s`); s.read('c', stopS() ? 'No distance without the S wave' : `${fmt(b - a, 1)} s, so the quake is ${fmt((b - a) * 8.4, 0)} km away`);
    },
    chart(ctx, w, h, c) {
      const x0 = 14, W = w - 28, X = (q) => x0 + (q / 60) * W, y = h * 0.46, a = p.km / VP, b = p.km / VS; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(x0, h - 22.5); ctx.lineTo(x0 + W, h - 22.5); ctx.stroke(); for (let q = 0; q <= 60; q += 10) label(ctx, q ? `${q} s` : 'quake', X(q), h - 8, { color: c.muted, size: 10, align: q === 60 ? 'right' : q ? 'center' : 'left' });
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); const n = Math.floor((p.sec / 60) * W); for (let i = 0; i <= n; i++) { const [ux, uy] = move(GX + p.km * KM, (i / W) * 60); ctx[i ? 'lineTo' : 'moveTo'](x0 + i, y - (ux + uy) * 170); } ctx.stroke(); if (p.sec > a) { ctx.strokeStyle = c.cold; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(a), 8); ctx.lineTo(X(a), h - 24); ctx.stroke(); label(ctx, 'P', X(a) + 4, 15, { color: c.cold, size: 12, weight: 600 }); } if (p.sec > b && !stopS()) { ctx.strokeStyle = c.warn; ctx.beginPath(); ctx.moveTo(X(b), 8); ctx.lineTo(X(b), h - 24); ctx.stroke(); label(ctx, 'S', X(b) + 4, 15, { color: c.warn, size: 12, weight: 600 }); ctx.setLineDash([]); ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(a), h - 31); ctx.lineTo(X(b), h - 31); ctx.stroke(); label(ctx, `${fmt(b - a, 1)} s × 8.4 km/s = ${fmt((b - a) * 8.4, 0)} km`, X(b) + 8, h - 28, { color: c.accent, size: 11 }); } ctx.setLineDash([]);
    },
  };
}

// ---------- magnitude and energy ----------

const strands = (m) => 10 ** (1.5 * (m - 5)), joule = (m) => 10 ** (1.5 * m + 4.8), area = (m) => 10 ** (m - 4), slip = (m) => 10 ** (1.5 * m + 9.1) / (3e10 * area(m) * 1e6); // energy: Gutenberg & Richter; broken area (km²) and slip (m) from the seismic moment

function size(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(2), TOP = 0.16, R1 = 0.0105, LEN = 2.5, MANY = 1100; root.add(table(s, { w: 9.6, d: 4.6, y: TOP, h: 0.16, legs: 0 }));
  // Bundles of spaghetti, 25 cm long; one scene unit is 10 cm. Up to a thousand strands are drawn one by one.
  const spots = []; for (let i = -22; i <= 22; i++) for (let j = -25; j <= 25; j++) { const x = (i + (j & 1) / 2) * 2, y = j * Math.sqrt(3); spots.push([x, y, x * x + y * y]); } spots.sort((a, b) => a[2] - b[2]);
  const pasta = '#e9c46a', geo = new THREE.CylinderGeometry(R1 * 0.96, R1 * 0.96, 1, s.low ? 5 : 7).rotateX(Math.PI / 2), ends = (n) => s.paint(512, 512, (ctx, w) => { ctx.fillStyle = '#b8924a'; ctx.fillRect(0, 0, w, w); const k = w / 2 / n; for (const [x, y] of spots.slice(0, 2300)) { ctx.fillStyle = `hsl(${40 + ((x * 7 + y * 3) % 5)}, 74%, ${66 + ((x * 3 + y * 5) % 9)}%)`; ctx.beginPath(); ctx.arc(w / 2 + x * k, w / 2 + y * k, k * 0.93, 0, 7); ctx.fill(); } }), side = s.paint(512, 64, (ctx, w, h) => { for (let i = 0; i < w; i += 4) { ctx.fillStyle = `hsl(${41 + rand() * 4}, ${66 + rand() * 10}%, ${58 + rand() * 14}%)`; ctx.fillRect(i, 0, 4, h); ctx.fillStyle = 'rgba(90,60,10,.35)'; ctx.fillRect(i, 0, 1, h); } }); side.wrapS = THREE.RepeatWrapping;
  const bundle = (key, x) => {
    const g = s.group(); g.position.set(x, TOP, 0.35); g.rotation.y = 0.55; root.add(g); const halves = [-1, 1].map((q) => { const o = s.group(), sticks = s.many(geo, MANY, pasta, { rough: 0.55 }); o.add(sticks.mesh); const cap = ends(46), log = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, LEN / 2, s.low ? 40 : 72, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardNodeMaterial({ map: side.clone(), roughness: 0.6 })), end = [1, -1].map((e) => { const m = s.textured(new THREE.CircleGeometry(1, 72), cap, { rough: 0.7 }); m.position.z = (e * LEN) / 4; if (e < 0) m.rotation.y = Math.PI; return m; }); log.material.map.needsUpdate = true; log.castShadow = log.receiveShadow = true; o.add(log, ...end); g.add(o); return { o, sticks, log, end, q }; });
    const band = s.ring(1, 0.028, 'red', { rough: 0.5 }); g.add(band); return { key, g, halves, band, x, n: -1, r: 0 };
  }, two = [bundle('small', -2.35), bundle('big', 1.6)];
  const dress = (b) => { const n = Math.max(1, Math.round(strands(p[b.key]))); if (n === b.n) return; b.n = n; const solid = n > MANY; b.r = Math.max(R1, R1 * Math.sqrt(n / 0.88)); for (const h of b.halves) { h.sticks.mesh.visible = !solid; h.log.visible = solid; h.end.forEach((e) => { e.visible = solid; }); if (solid) { h.log.scale.set(b.r, b.r, 1); h.log.material.map.repeat.set(Math.max(1, Math.round((b.r * 6.283) / (2 * R1) / 128)), 1); h.end.forEach((e) => e.scale.setScalar(b.r)); } else for (let i = 0; i < MANY; i++) { if (i >= n) { h.sticks.hide(i); continue; } const a = h.sticks.mesh.instanceMatrix.array, j = i * 16; h.sticks.at(i, spots[i][0] * R1, spots[i][1] * R1, ((i * 7) % 5) * 0.004 * h.q, 1); a[j + 10] = LEN / 2; } h.sticks.done(); } b.band.scale.setScalar(b.r + 0.012); b.band.visible = n > 3; };
  // A cut through the crust behind the table: the part of the fault that breaks, 10 km to 0.12 units.
  const wall = s.group(); wall.position.set(0, TOP, -1.75); root.add(wall); const crust = s.paint(1024, 256, (ctx, w, h) => { for (const [y, c] of [[0, '#7fa55a'], [0.07, '#a48a6a'], [0.35, '#927a61'], [0.7, '#7d6a59'], [0.9, '#a8512e']]) { ctx.fillStyle = c; ctx.fillRect(0, y * h, w, h); } ctx.strokeStyle = 'rgba(255,245,225,.18)'; ctx.lineWidth = 3; for (let i = 1; i < 9; i++) { ctx.beginPath(); for (let q = 0; q <= 40; q++) ctx.lineTo((q / 40) * w, h * (0.07 + i * 0.1) + 5 * Math.sin(q * 0.5 + i)); ctx.stroke(); } }), board = s.textured(new THREE.BoxGeometry(8.4, 1.25, 0.08), crust, { rough: 0.9 }); board.position.set(0, 1.95, 0); wall.add(board, s.box(8.6, 0.07, 0.16, 'darkwood', { at: [0, 1.29, 0] }), s.box(8.6, 0.07, 0.16, 'darkwood', { at: [0, 2.61, 0] })); for (const x of [-4.27, 4.27]) wall.add(s.box(0.07, 2.65, 0.16, 'darkwood', { at: [x, 1.325, 0] })); const patches = ['good', 'hot'].map((c) => { const m = s.box(1, 1, 0.05, c, { r: 0, rough: 0.6 }); wall.add(m); return m; });
  const KMU = 0.018, TALL = 1.6, shapeOf = (m) => { const A = area(m), w = Math.min(Math.sqrt(A), 20 * (A / 1000) ** 0.3), l = A / w; return [l, w]; }, on = (f) => () => root.visible && f(); let broke = -1, clock = 1;
  const tip = (b, f, up) => { const a = 0.55; return [b.x + Math.sin(a) * f, TOP + b.r + b.r * up, 0.35 + Math.cos(a) * f]; }, tags = two.map((b, i) => s.label('', on(() => tip(b, LEN / 2, -1.05)), { side: 'bottom', tone: i ? 'hot' : 'good' })); s.label('part of the fault that breaks', on(() => [-2.9, TOP + 2.66, -1.7]), { side: 'top', plain: true });
  s.anchor('left', on(() => tip(two[0], 0.3, 1))); s.anchor('right', on(() => tip(two[1], LEN / 2 + 0.02, 0.4))); s.anchor('patch', on(() => [patches[1].position.x + patches[1].scale.x * 0.3, TOP + patches[1].position.y, -1.65]));
  return {
    root, snap() { broke = 0; }, mend() { broke = -1; }, stop() { broke = -1; },
    update(dt) {
      if (broke >= 0) { broke += dt; if (broke > 7) broke = -1; } two.forEach((b) => { dress(b); const k = broke < 0 ? 0 : smooth(0, 0.5, broke) * smooth(7, 6.2, broke); b.g.position.y = TOP + b.r; b.halves.forEach((h) => { const a = 0.16 * k; h.o.rotation.x = h.q * a; h.o.position.set(0, (LEN / 4) * Math.sin(a) * 0.98, h.q * (LEN / 4 + 0.13 * k)); }); b.band.visible = b.n > 3 && k < 0.02; });
      [['small', -2.2], ['big', 1.5]].forEach(([key, x], i) => { const [l, w] = shapeOf(p[key]); patches[i].scale.set(l * KMU, w * KMU * TALL, 1); patches[i].position.set(clamp(x, (l * KMU) / 2 - 4.1, 4.1 - (l * KMU) / 2), 2.47 - (w * KMU * TALL) / 2, i ? 0.045 : 0.05); tags[i].set(`magnitude ${fmt(p[key], 1)}`); }); if ((clock += dt) < 0.12) return; clock = 0;
      const d = p.big - p.small, days = (joule(p.big) / 3.6e12) / 8.2; s.read('a', `Swings ${fmt(10 ** d, d < 0 ? 2 : 0)} times as far, with ${fmt(10 ** (1.5 * d), d < 0 ? 2 : 0)} times the energy`); s.read('b', `Magnitude ${fmt(p.big, 1)}: about ${Number(area(p.big).toPrecision(1)).toLocaleString('en')} km² of fault slip by ${fmt(slip(p.big), 1)} m`); s.read('c', `What a city of a million uses as electricity in ${days < 1 ? `${fmt(days * 24, 1)} hours` : days < 700 ? `${fmt(days, 0)} days` : `${fmt(days / 365, 0)} years`}`);
    },
    chart(ctx, w, h, c) {
      const d = p.big - p.small, half = w / 2 - 8, wave = (x0, amp, col, name) => { const y = h * 0.52; ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= 150; i++) { const a = amp * Math.exp(-(((i - 55) / 38) ** 2)); ctx[i ? 'lineTo' : 'moveTo'](x0 + i * ((half - 20) / 320), y - a * Math.sin(i * 0.55)); } ctx.stroke(); label(ctx, name, x0 + 6, h - 8, { color: col, size: 11 }); }, top = 40, k = 10 ** -Math.abs(d); label(ctx, `ground swings: × ${fmt(10 ** Math.abs(d), 0)}`, 14, 14, { color: c.muted, size: 12 }); wave(14, d >= 0 ? top * k : top, c.good, `M ${fmt(p.small, 1)}`); wave(14 + half * 0.5, d >= 0 ? top : top * k, c.hot, `M ${fmt(p.big, 1)}`);
      const x1 = half + 30, E = 10 ** (1.5 * Math.abs(d)), W = w - x1 - 20; label(ctx, `energy: × ${fmt(E, 0)}`, x1, 14, { color: c.muted, size: 12 }); const bar = (y, f, col, n) => { ctx.fillStyle = col; ctx.fillRect(x1, y, Math.max(1.2, W * f), 22); label(ctx, n, x1, y + 36, { color: col, size: 11 }); }; bar(26, d >= 0 ? 1 / E : 1, c.good, `M ${fmt(p.small, 1)}`); bar(74, d >= 0 ? 1 : 1 / E, c.hot, `M ${fmt(p.big, 1)}`);
    },
  };
}
