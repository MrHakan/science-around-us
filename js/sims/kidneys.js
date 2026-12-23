// Kidneys in three scenes: one of their million filters with its tube cut open (what is squeezed out of the
// blood and where it is taken back), a whole day counted in ten-litre buckets, and the water balance of a hot
// day, run by the hormone ADH.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, organ, vessel, sun, thermometer, table, bloodCell } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const GFR = 180, PLASMA = 3, TM = 375; // litres filtered a day; litres of blood liquid; mg of sugar a minute that can be fetched back
/** Share of the filtered sugar that is fetched back; g: blood sugar in mmol per litre. */
const sugarBack = (g) => { const load = 125 * g * 0.18; return load < 250 ? 1 : clamp((250 + 125 * (1 - Math.exp(-(load - 250) / 125))) / load, 0, 1); };
// Water balance. Body water 42 litres at 287 mOsm; the hormone rises steeply above 284 (after Robertson).
const ADH = (osm) => clamp(0.38 * (osm - 284), 0, 12), thick = (adh) => 50 + 1150 * (1 - Math.exp(-adh / 2.2)), SOLUTE = 900;
const sweatOf = (T) => 0.02 * Math.max(0, T - 20) ** 2; // litres a day, walking about in the sun

export default {
  id: 'kidneys',
  label: 'A kidney cut open beside one of its filters: dots leave the blood, run through a winding tube and go back',
  shadow: 8,
  camera: { under: true },
  views: {
    home: { from: [0.2, 4, 16], at: [-1.2, 2.25, 0] },
    kidney: { from: [-4.4, 3.4, 8.8], at: [-4.7, 2.75, 0] },
    sieve: { from: [-1.5, 5, 5.6], at: [-1.75, 4.25, 0] },
    tube: { from: [0.8, 3.6, 10], at: [0.35, 2.7, 0] },
    end: { from: [2.6, 1.6, 7.6], at: [1.6, 0.35, 0] },
    day: { from: [1.4, 3, 13.6], at: [0.1, 1.15, 0] },
    body: { from: [-2.7, 2.6, 5.2], at: [-3.45, 1.95, 0], tall: true },
    water: { from: [0.5, 3.4, 14], at: [0, 1.6, 0] },
    duct: { from: [0.6, 3, 7.4], at: [0.15, 2.45, 0] },
    jug: { from: [4.4, 1.6, 6.2], at: [3.7, 0.35, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'tube', options: [{ value: 'tube', label: 'One filter', view: 'home' }, { value: 'day', label: 'A whole day', view: 'day' }, { value: 'water', label: 'A hot day', view: 'water' }] },
    back: { label: 'Take useful things back', value: true, when: (p) => p.mode !== 'water' },
    sugar: { label: 'Sugar in the blood', min: 4, max: 30, step: 0.5, value: 5, digits: 1, unit: 'mmol/l', when: (p) => p.mode === 'tube' },
    heat: { label: 'Air temperature', min: 10, max: 40, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'water' },
    drink: { label: 'Drinks in a day', min: 0, max: 8, step: 0.1, value: 1.8, unit: 'litres', digits: 1, when: (p) => p.mode === 'water' },
  },
  actions: { restart: 'Start the day again', glass: 'Drink a litre now', reset: 'Reset' },
  readouts: { a: { tube: 'Out of the blood', day: 'Out of the blood', water: 'Now' }, b: { tube: 'Taken back', day: 'Taken back', water: 'Water gates' }, c: 'Urine', d: 'What it means' },
  notes: {
    tuft: { title: 'The sieve', text: 'A knot of tiny vessels. The pressure of the blood squeezes water and small things through their walls.' },
    loop: { title: 'The loop', text: 'It dips deep into the kidney and makes the tissue there salty. That salt pulls water out of the last tube.' },
    slice: { title: 'A kidney, cut open', text: 'The pale rim holds the sieves. The dark cones inside are bundles of tubes that lead to the outlet.' },
    buckets: { title: 'Ten litres each', text: 'Eighteen buckets: that is how much is squeezed out of your blood in a single day.' },
    kidneyPair: { title: 'Two kidneys', text: 'Each is as big as a fist. A fifth of the blood that your heart pumps goes straight to them.' },
    pores: { title: 'Water gates', text: 'Tiny channels in the wall. A hormone from the brain, ADH, decides how many of them are open.' },
    jug: { title: 'Urine of the day', text: 'The yellow dye comes from worn-out blood. The less water there is, the darker it looks.' },
  },
  anchors: ['blood', 'fetch', 'drip', 'waste', 'bottle', 'plasma', 'salty', 'sweat', 'brain'],
  chart: { height: 140, label: 'Where the filtered things go, or the water balance of the day' },

  build(s) {
    const { p } = s, scenes = { tube: nephron(s), day: day(s), water: water(s) };
    s.ground(-1.75);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, back() { scenes.day.start(); } },
      act: {
        restart() { if (p.mode === 'tube') s.set('mode', 'day'); scenes[p.mode].start(); },
        glass() { s.set('mode', 'water'); scenes.water.gulp(); },
        reset() { for (const [k, v] of Object.entries({ back: true, sugar: 5, heat: 20, drink: 1.8 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- tubes cut open along their front ----------

/** Even steps along a curve, as flat numbers: fast to read for hundreds of dots. */
function track(s, pts, n = 420) { const c = new s.THREE.CatmullRomCurve3(pts.map((q) => new s.THREE.Vector3(...q)), false, 'centripetal'), P = c.getSpacedPoints(n), out = { P, n, curve: c }; out.at = (u, v) => { const k = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(k)); return v.lerpVectors(P[i], P[i + 1], k - i); }; return out; }
/** A gutter: the back of a pipe with its front taken away, and a bright rim where the wall is cut. */
function gutter(s, tr, a, b, r, name) {
  const { THREE } = s, n = Math.round((b - a) * (s.low ? 110 : 260)) + 2, m = s.low ? 9 : 16, pos = [], idx = [], L = [], R = [], v = new THREE.Vector3(), w = new THREE.Vector3(), side = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= n; i++) { const u = lerp(a, b, i / n), rr = typeof r === 'function' ? r(u) : r; tr.at(u, v); tr.at(Math.min(1, u + 0.004), w); if (u > 0.995) { tr.at(u - 0.004, w); w.subVectors(v, w); } else w.sub(v); side.crossVectors(w, Z).normalize(); for (let j = 0; j <= m; j++) { const q = -0.1 * Math.PI + (j / m) * 1.2 * Math.PI, x = Math.cos(q) * rr, z = -Math.sin(q) * rr; pos.push(v.x + side.x * x, v.y + side.y * x, v.z + z); } const k = Math.cos(0.1 * Math.PI) * rr, z = Math.sin(0.1 * Math.PI) * rr; L.push([v.x + side.x * k, v.y + side.y * k, v.z + z]); R.push([v.x - side.x * k, v.y - side.y * k, v.z + z]); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const rim = (q) => s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((x) => new THREE.Vector3(...x))), q.length, 0.022, 6), s.tone(name).lerp(new THREE.Color('#ffffff'), 0.45), { rough: 0.5 });
  return s.group(s.mesh(g, name, { side: 'double', rough: 0.5 }), rim(L), rim(R));
}

// ---------- 1. one nephron ----------

function nephron(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(31), C = [-2.55, 4.55, 0];
  // The place: a slice of the kidney, pale rim above, dark cone below; and the whole kidney beside it.
  take(s.box(6.5, 2.75, 0.3, '#d9a08e', { r: 0.12, at: [0.05, 4.5, -0.72] })); take(s.box(6.5, 3.5, 0.3, '#a9594c', { r: 0.12, at: [0.05, 1.42, -0.72] }));
  for (const [x, z] of [[-2.8, -0.72], [1.45, -0.72]]) take(s.box(0.16, 1.5, 0.3, 'darkwood', { at: [x, -1.02, z] })); take(s.box(6.6, 0.12, 1.1, 'darkwood', { at: [0.05, -1.7, -0.5] })); // on wooden feet
  take(s.cyl(0.035, 2.75, 'steel', { at: [-5.55, -0.35, 0] })); take(s.cyl(0.62, 0.12, 'darkwood', { at: [-5.55, -1.69, 0] }));
  const bean = take(organ(s, 'kidney', { size: 3.7, cut: 'z', parts: { vein: false, artery: false } }), -5.55, 2.75, 0), mark = [-6.2, 3.75, 0.35];
  take(s.ring(0.17, 0.025, 'ink', { at: mark })); for (const y of [5.85, -0.3]) { const q = s.rope(1, 'muted', { r: 0.014 }); take(q.bodies.mesh); take(q.joints.mesh); q.set([[mark[0] + 0.1, mark[1] + (y > 3 ? 0.15 : -0.15), mark[2]], [-3.2, y, -0.5]]); }
  // The capsule around the knot, and the long tube.
  const shell = new THREE.SphereGeometry(0.82, 48, 30, Math.PI, Math.PI); take(s.mesh(shell, '#ecd0a8', { side: 'double', rough: 0.5, at: C })); take(s.ring(0.82, 0.03, '#f6e6cd', { at: C }));
  const tube = track(s, [[-1.86, 4.6, 0], [-1.45, 4.75, 0], [-1.1, 5.25, 0], [-0.62, 5.3, 0], [-0.45, 4.85, 0.02], [-0.85, 4.45, 0.04], [-1.35, 4.05, 0.04], [-1.05, 3.6, 0.04], [-0.55, 3.75, 0.04], [-0.32, 3.3, 0.02], [-0.32, 2.4, 0], [-0.32, 1.2, 0], [-0.3, 0.35, 0], [0.02, 0.02, 0], [0.34, 0.35, 0], [0.36, 1.2, 0], [0.36, 2.4, 0], [0.36, 3.4, 0], [0.3, 4.1, 0], [0.12, 4.75, 0], [0.45, 5.25, 0], [0.95, 5.1, 0], [0.95, 4.55, 0.02], [0.72, 4.1, 0.03], [1.15, 3.75, 0.03], [1.6, 4.15, 0.02], [1.72, 4.7, 0], [2.15, 4.75, 0], [2.32, 4.25, 0], [2.32, 3, 0], [2.32, 1.5, 0], [2.32, 0.2, 0], [2.32, -0.55, 0]]);
  const near = (x, y) => { let b = 0, d = 9; for (let i = 0; i <= tube.n; i++) { const q = tube.P[i], e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; b = i; } } return b / tube.n; };
  const U = { p: near(-0.32, 3.1), d: near(0.02, 0.02), a: near(0.36, 3.4), c: near(2.32, 4.2) };
  for (const [a, b, r, name] of [[0, U.p, 0.2, '#e9b88c'], [U.p, U.d, (u) => lerp(0.2, 0.13, clamp((u - U.p) * 30, 0, 1)), '#ecd9b8'], [U.d, U.a, (u) => lerp(0.13, 0.17, clamp((u - U.d) * 14, 0, 1)), '#dfa98f'], [U.a, U.c, 0.17, '#e3bf8f'], [U.c, 1, (u) => lerp(0.18, 0.25, (u - U.c) / (1 - U.c)), '#d9b06e']]) take(gutter(s, tube, a, b, r, name));
  // The vessel: in by a wide pipe, through the knot, out by a narrower one, then along the tube and home.
  const loops = [], pole = [C[0] - 0.5, C[1] + 0.05]; for (let i = 0; i < 7; i++) { const a = -1.25 + (i / 6) * 2.5, z = [0.12, -0.2, 0.26, -0.05, 0.2, -0.25, 0.1][i], q = [C[0] - 0.28, C[1], z * 0.4], tip = [C[0] - 0.18 + 0.66 * Math.cos(a), C[1] + 0.56 * Math.sin(a), z]; const n = [-Math.sin(a) * 0.12, Math.cos(a) * 0.12]; loops.push([q[0] + n[0] - 0.05, q[1] + n[1], q[2]], [(q[0] + tip[0]) / 2 - n[0] * 1.3, (q[1] + tip[1]) / 2 - n[1] * 1.3, z], tip, [(q[0] + tip[0]) / 2 + n[0] * 1.3, (q[1] + tip[1]) / 2 + n[1] * 1.3, z + 0.04]); }
  const pipe = track(s, [[-3.1, 6.35, 0.12], [-3.15, 5.7, 0.12], [-3.45, 5.1, 0.12], [pole[0] - 0.42, pole[1] + 0.2, 0.08], ...loops, [pole[0] - 0.12, pole[1] - 0.18, 0.1], [-3.4, 4.05, 0.14], [-3.1, 3.5, 0.2], [-2.2, 3.35, 0.24], [-1.7, 3.1, 0.24], [-0.85, 2.7, 0.22], [-0.78, 1.5, 0.2], [-0.72, 0.2, 0.2], [0.1, -0.5, 0.2], [0.8, 0.2, 0.2], [0.86, 1.5, 0.2], [0.95, 2.9, 0.2], [1.5, 3.25, 0.22], [2.05, 3.35, 0.24], [2.85, 3.5, 0.2], [3.0, 4.6, 0.14], [2.9, 6.35, 0.1]], 700);
  const nearPipe = (x, y, from) => { let b = 0, d = 99; for (let i = Math.floor(from * pipe.n); i <= pipe.n; i++) { const q = pipe.P[i], e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; b = i; } } return b / pipe.n; };
  const K0 = nearPipe(pole[0] - 0.3, pole[1] + 0.15, 0), K1 = nearPipe(-3.4, 4.05, 0.2), piece = (a, b, r, name, o) => { const pts = []; for (let i = 0; i <= 160; i++) { const v = new THREE.Vector3(); pipe.at(lerp(a, b, i / 160), v); pts.push(v); } return take(s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), s.low ? 160 : 420, r, 12), name, { opacity: o, rough: 0.35, cast: false })); };
  piece(0, K0, 0.19, 'blood', 0.42); piece(K0, K1, 0.105, 'blood', 0.62); piece(K1, 0.72, 0.12, 'blood', 0.34); piece(0.72, 1, 0.14, 'violet', 0.34);
  // Salt in the deep tissue: denser towards the bottom.
  const salt = take(s.many('ball', 150, 'white', { r: 0.032, cast: false })); for (let i = 0; i < 150; i++) salt.at(i, rand.range(-3, 3), 3 - 3.1 * Math.sqrt(rand()), -0.53); salt.done();
  const jar = take(vessel(s, { kind: 'beaker', r: 0.42, h: 0.85, liquid: '#dcb63a', level: 0.12, ticks: false }), 2.32, -1.7, 0);
  // Dots: 0 water, 1 salt, 2 sugar, 3 urea (waste). Water: one dot for each litre of the day.
  const KIND = [['cold', 0.052], ['white', 0.05], ['yellow', 0.06], ['green', 0.062]], N = s.low ? 300 : 520, dots = KIND.map(([c, r]) => take(s.many('ball', N, c, { r, cast: false }))), D = [], v = new THREE.Vector3(), v2 = new THREE.Vector3();
  for (let i = 0; i < N; i++) D.push({ k: i % 13 < 7 ? 0 : i % 13 < 9 ? 1 : i % 13 < 11 ? 2 : 3, on: 0, u: rand() * 1.0, a: rand() * 6.28, r: Math.sqrt(rand()), w: rand.range(0.8, 1.25) });
  const cells = take(s.many(bloodCell(s, { r: 0.1 }).geometry, 34, 'blood')), prot = take(s.many(new THREE.TorusKnotGeometry(0.045, 0.022, 32, 6, 2, 3), 18, 'violet', { cast: false })), q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  const plan = (d) => { // where along the tube this one is fetched back
    const x = rand(); d.end = 2; if (!p.back) return; const mid = (a, b) => rand.range(a, b);
    if (d.k === 0) d.end = x < 0.65 ? mid(0.02, U.p) : x < 0.85 ? mid(U.p, U.d) : x < 0.9917 ? mid(U.a, 0.97) : 2; else if (d.k === 1) d.end = x < 0.65 ? mid(0.02, U.p) : x < 0.9 ? mid(U.d, U.a) : x < 0.994 ? mid(U.a, 0.95) : 2; else if (d.k === 2) d.end = x < sugarBack(p.sugar) ? mid(0.02, U.p) : 2; else d.end = x < 0.5 ? mid(0.05, U.p) : 2;
  };
  let clock = 0, level = 0.1, dripAt = [2.32, 0.2, 0.2], wasteAt = null, fetchAt = null, seen = { out: 0, all: 0 };
  s.label('blood in', () => root.visible && [-3.1, 6.1, 0.2], { side: 'left', plain: true }); s.label('clean blood out', () => root.visible && [2.9, 6.1, 0.2], { side: 'right', plain: true }); s.label('urine', () => root.visible && [2.75, -1.2, 0.2], { side: 'right', plain: true }); s.label('water', () => root.visible && [3.35, 2.4, 0], { side: 'right', tone: 'cold' }); s.label('sugar', () => root.visible && [3.35, 1.95, 0], { side: 'right', tone: 'warn' }); s.label('waste', () => root.visible && [3.35, 1.5, 0], { side: 'right', tone: 'good' });
  s.anchor('tuft', () => root.visible && [C[0] + 0.25, C[1] + 0.1, 0.35]); s.anchor('loop', () => root.visible && [-0.32, 1.3, 0.1]); s.anchor('slice', () => root.visible && [mark[0] + 0.05, mark[1] - 0.9, 0.3]); s.anchor('blood', () => root.visible && [-3.42, 5.12, 0.25]); s.anchor('fetch', () => root.visible && [-0.62, 5.12, 0.15]); s.anchor('drip', () => root.visible && dripAt); s.anchor('waste', () => root.visible && (wasteAt || [2.32, 1.2, 0.2])); s.anchor('salty', () => root.visible && [1.5, 0.5, -0.5]);
  void bean; void fetchAt; void seen;
  return {
    root,
    start() { D.forEach((d, i) => { d.on = 0; d.u = (i / N + rand() * 0.02) % 1; d.done = false; }); for (let i = 0; i < 260; i++) this.move(0.05); level = 0.12; },
    move(dt) {
      for (const d of D) {
        if (d.on === 0) { const was = d.u; d.u += dt * 0.05 * d.w * (d.u > K0 && d.u < K1 ? 0.8 : 1); const cut = K0 + (K1 - K0) * (0.12 + 0.76 * ((d.a * 7.3) % 1)); if (was < cut && d.u >= cut && rand() < 0.42) { d.on = 1; d.t = 0; plan(d); } if (d.u >= 1) d.u = 0; } else if (d.on === 1) { d.t += dt * 0.7; if (d.t >= 1) { d.on = 2; d.u = 0; } } else if (d.on === 2) { d.u += dt * 0.062 * d.w; if (d.u >= d.end) { d.on = 3; d.t = 0; tube.at(d.u, v); d.to = nearPipe(v.x, v.y, K1 + 0.02); } else if (d.u >= 1) { d.on = 4; d.t = 0; } } else if (d.on === 3) { d.t += dt * 1.1; if (d.t >= 1) { d.on = 0; d.u = d.to; } } else { d.t += dt * 1.5; if (d.t >= 1) { d.on = 0; d.u = 0; level += 0.003; } }
      }
    },
    update(dt, t) {
      this.move(dt); wasteAt = null;
      D.forEach((d, i) => {
        for (let k = 0; k < 4; k++) if (k !== d.k) dots[k].hide(i);
        const c = Math.cos(d.a + t * 0.6), z = Math.sin(d.a + t * 0.6);
        if (d.on === 0) { if (i % 3 && !(d.u < K0)) { dots[d.k].hide(i); return; } const r = d.u < K0 ? 0.13 : 0.065; pipe.at(d.u, v); v.x += c * r * d.r; v.y += z * r * d.r * 0.8; v.z += z * r * d.r; } else if (d.on === 1) { pipe.at(d.u, v); const a = d.a, m = Math.min(1, d.t * 2), n = clamp(d.t * 2 - 1, 0, 1); v2.set(C[0] + Math.cos(a) * 0.7, C[1] + Math.sin(a) * 0.7, 0.12); v.lerp(v2, m); v2.set(-1.86, 4.6, 0); v.lerp(v2, n); } else if (d.on === 2) { tube.at(d.u, v); const r = 0.11 * d.r; v.x += c * r; v.y += z * r; v.z += 0.02 + z * r * 0.5; if (d.k === 3 && d.u > U.c + 0.08 && d.u < 0.9 && !wasteAt) wasteAt = [v.x, v.y, v.z + 0.05]; } else if (d.on === 3) { tube.at(Math.min(d.end, 1), v); pipe.at(d.to, v2); v.lerp(v2, d.t); v.z += 0.15 * Math.sin(d.t * 3.14); } else { v.set(2.32, lerp(-0.55, -1.6 + level * 0.8, d.t * d.t), 0); }
        dots[d.k].at(i, v.x, v.y, v.z);
      }); dots.forEach((m) => m.done());
      for (let i = 0; i < 34; i++) { const u = (t * 0.05 + i / 34) % 1; pipe.at(u, v); cells.turn(i, v.x, v.y, v.z, u < K0 ? 1.15 : 0.8, q0.setFromEuler(e0.set(1.2 + i, i * 2 + t, i))); } cells.done();
      for (let i = 0; i < 18; i++) { const u = (t * 0.05 + i / 18 + 0.013) % 1; pipe.at(u, v); prot.turn(i, v.x + 0.03, v.y, v.z + 0.03, 1, q0.setFromEuler(e0.set(t + i, i, 0))); } prot.done();
      if (level > 0.85) level = 0.1; jar.level(level);
      if ((clock += dt) < 0.2) return; clock = 0; const lost = 1 - sugarBack(p.sugar), grams = GFR * p.sugar * 0.18; // extra sugar holds water back in the tube
      const urine = p.back ? 1.5 + (lost * GFR * p.sugar) / 300 : GFR;
      s.read('a', `${GFR} litres a day, with ${fmt(grams)} g of sugar`); s.read('b', p.back ? `${fmt(GFR - urine, 1)} litres of water, ${fmt(grams * (1 - lost))} g of sugar` : 'Nothing'); s.read('c', p.back ? `${fmt(urine, 1)} litres${lost > 0.003 ? `, with ${fmt(grams * lost)} g of sugar` : ', no sugar'}` : `${GFR} litres: all of it`); s.read('d', !p.back ? 'The blood would run dry in 24 minutes' : lost > 0.003 ? 'More sugar than the tube can fetch back' : 'Only waste and a little water leave');
    },
    chart(ctx, w, h, c) {
      const back = sugarBack(p.sugar), rows = [['water', c.cold, 0.9917], ['salt', c.muted, 0.994], ['sugar', c.warn, back], ['urea (waste)', c.good, 0.5]], X = 108, W = w - X - 96, B = (h - 34) / 4;
      rows.forEach(([name, col, f], i) => { const y = 10 + i * B, q = p.back ? f : 0; label(ctx, name, X - 10, y + B * 0.52, { color: c.ink, size: 12, align: 'right' }); ctx.globalAlpha = 0.28; ctx.fillStyle = col; ctx.fillRect(X, y + 2, W * q, B - 9); ctx.globalAlpha = 1; ctx.fillRect(X + W * q, y + 2, Math.max(q < 1 ? 2 : 0, W * (1 - q)), B - 9); label(ctx, `${fmt((1 - q) * 100, q > 0.98 && q < 1 ? 1 : 0)} % out`, X + W + 8, y + B * 0.52, { color: c.muted, size: 12 }); });
      label(ctx, 'pale: taken back, full colour: leaves as urine', 14, h - 6, { color: c.muted, size: 11 });
    },
  };
}

// ---------- 2. a day in buckets ----------

function day(s) {
  const { p, THREE } = s, { root, take } = own(s), K = 5.6 / 1700, Y = -1.7;
  // Person, kidneys and buckets are drawn to the same scale: one metre is 3.3 units.
  const glass = s.mat('skin', { opacity: 0.27, rough: 0.75 }); take(person(s, { h: 5.6, shirt: glass, trousers: glass, skin: glass, hair: glass, shoes: glass }), -3.9, Y, 0);
  const at = (x, y, z) => [-3.9 + x * K, Y + (y + 70) * K, (z - 105) * K + 0.02];
  take(organ(s, 'urinary', { size: 326.59 * K }), ...at(1.39, 983.93, 111.78)); take(organ(s, 'heart', { size: 176.73 * K, opacity: 0.5 }), ...at(14.59, 1248.45, 111.42));
  // A rack with eighteen buckets.
  const X0 = -1.55, DX = 1.0, DY = 1.42, Z = -0.4;
  for (let k = 0; k < 3; k++) take(s.box(6.3, 0.09, 1.05, 'wood', { at: [X0 + 2.5, Y + 0.12 + k * DY, Z] })); for (const x of [X0 - 0.62, X0 + 5.62]) for (const z of [-0.45, 0.45]) take(s.box(0.09, 3 * DY + 0.1, 0.09, 'iron', { at: [x, Y + 1.5 * DY + 0.05, Z + z] }));
  const wall = new THREE.LatheGeometry([[0.001, 0.02], [0.3, 0.02], [0.31, 0], [0.33, 0.03], [0.41, 0.78], [0.44, 0.8], [0.43, 0.83], [0.395, 0.82], [0.32, 0.06], [0.001, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 40), body = new THREE.LatheGeometry([[0.001, 0], [0.31, 0], [0.39, 1], [0.001, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 36), bail = new THREE.TorusGeometry(0.42, 0.014, 8, 40, Math.PI);
  const pails = take(s.many(wall, 18, '#cfe0e6', { opacity: 0.42, rough: 0.25, side: 'double', cast: true })), fill = take(s.many(body, 18, '#efe3a4', { rough: 0.2 })), wires = take(s.many(bail, 18, 'steel')), q0 = new THREE.Quaternion(), tip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -1.5), spot = (i) => [X0 + (i % 6) * DX, Y + 0.165 + Math.floor(i / 6) * DY, Z];
  for (let i = 0; i < 18; i++) { const [x, y, z] = spot(i); pails.at(i, x, y, z); wires.turn(i, x, y + 0.8, z, 1, tip); } pails.done(); wires.done();
  take(s.group(s.cyl(0.42, 0.09, 'wood', { at: [0, 0.75, 0] }), ...[0.6, 2.7, 4.8].map((a) => s.tube([[Math.cos(a) * 0.3, 0.72, Math.sin(a) * 0.3], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]], 0.035, 'wood'))), -2.45, Y, 1.25);
  const bottle = take(vessel(s, { kind: 'bottle', r: 0.155, h: 0.92, liquid: '#dcb63a', level: 0 }), -2.45, Y + 0.8, 1.25);
  const outA = s.arrow('warn', { r: 0.06 }), backA = s.arrow('good', { r: 0.06 }); take(outA); take(backA);
  const clockTag = s.label('', () => root.visible && [X0 + 2.5, Y + 3 * DY + 0.35, Z], { side: 'top' }); s.label('taken back', () => root.visible && backA.visible && [-2.4, Y + 4.02, 0.3], { side: 'top', plain: true });
  s.anchor('buckets', () => root.visible && [...spot(1).slice(0, 1), Y + 0.75, 0.05]); s.anchor('kidneyPair', () => root.visible && at(62, 1030, 120)); s.anchor('bottle', () => root.visible && [-2.45, Y + 1.25, 1.42]); s.anchor('plasma', () => root.visible && at(15, 1255, 160));
  let time = 0, rest = 0, clock = 0;
  return {
    root, start() { time = 0; rest = 0; },
    update(dt, t) {
      const end = p.back ? 24 : (PLASMA / GFR) * 24; if (time < end) time = Math.min(end, time + dt * (p.back ? 2.2 : 0.045)); else if ((rest += dt) > 7) { time = 0; rest = 0; }
      const L = (time / 24) * GFR; for (let i = 0; i < 18; i++) { const [x, y, z] = spot(i), f = clamp(L / 10 - i, 0, 1); if (f > 0.004) fill.turn(i, x, y + 0.055, z, [1, 0.72 * f, 1], q0); else fill.hide(i); } fill.done();
      bottle.level(p.back ? clamp((time / 24) * 0.72, 0, 1) : 0); const w = 0.05 * Math.sin(t * 4); outA.set([-3.3, Y + 3.5, 0.35], [-2.25 + w, Y + 3.5, 0.2]); if (p.back) backA.set([-2.2, Y + 3.95, 0.2], [-3.25 - w, Y + 3.95, 0.35]); else backA.visible = false;
      if ((clock += dt) < 0.1) return; clock = 0; const left = Math.max(0, PLASMA - L);
      clockTag.set(p.back ? `${fmt(time, 0)} hours: ${fmt(L)} litres` : `${fmt(time * 60)} minutes: ${fmt(L, 1)} litres`);
      s.read('a', `${fmt(L, p.back ? 0 : 1)} litres squeezed out so far`); s.read('b', p.back ? `${fmt(L * (1 - 1.5 / GFR), p.back && L < 20 ? 1 : 0)} litres` : 'Nothing'); s.read('c', p.back ? `${fmt((L * 1.5) / GFR, 1)} litres in the bottle` : `${fmt(L, 1)} litres`); s.read('d', p.back ? `All the blood’s liquid went through ${fmt(L / PLASMA)} times` : `${fmt(left, 1)} of 3 litres of blood liquid left`);
    },
    chart(ctx, w, h, c) {
      const H = p.back ? 24 : 0.4, out = [[0, 0], [H, (H / 24) * GFR]], m = plot(ctx, { x: 62, y: 10, w: w - 176, h: h - 34, series: [{ data: out, color: c.warn, width: 2.5 }, { data: p.back ? [[0, 0], [24, 1.5]] : [[0, PLASMA], [H, 0]], color: p.back ? c.good : c.bad, width: 2.5 }], xmin: 0, xmax: H, ymin: 0, ymax: p.back ? GFR : 3.2, c, grid: 2 }), L = (time / 24) * GFR;
      for (const [y, col] of [[L, c.warn], [p.back ? L / 120 : PLASMA - L, p.back ? c.good : c.bad]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m.mx(time), m.my(y), 5, 0, 7); ctx.fill(); }
      label(ctx, p.back ? '180 L' : '3 L', 56, m.my(p.back ? 180 : 3) + 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 56, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'squeezed out', w - 108, m.my(p.back ? 165 : 2.75), { color: c.warn, size: 12 }); label(ctx, p.back ? 'urine' : 'left in the blood', w - 108, m.my(p.back ? 12 : 0.25), { color: p.back ? c.good : c.bad, size: 12 }); label(ctx, p.back ? 'hours, 0 to 24' : 'minutes, 0 to 24', w - 118, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. a hot day ----------

function water(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(8), Y = -1.7, C = [0.15, 2.45, 0], R = 2.15;
  take(s.cyl(2, 0.16, 'sand', { tex: 'sand', at: [-3.9, Y + 0.02, 0] })); take(s.blob(0.34, 'rock', { flat: true, seg: 2, seed: 3, at: [-5.1, Y + 0.2, -0.7] }));
  const who = take(person(s, { h: 3.7, shirt: 'orange', trousers: '#5b7f8f', hair: 'brown' }), -3.9, Y + 0.1, 0); who.rotation.y = 0.25; who.pose({ rArm: [-0.35, 0, -0.15], rFore: [-1.15, 0, 0], lArm: [0, 0, 0.12] });
  const ball = take(sun(s, { r: 0.5 }), -5, 4.4, -1.6), temp = take(thermometer(s, { h: 1.9 }), -2.45, Y + 0.05, 0.5);
  const drops = take(s.many('ball', 46, 'water', { r: 0.036, cast: false })), S = Array.from({ length: 46 }, () => [rand.range(-0.42, 0.42), rand(), rand.range(0.5, 1), rand() * 6]);
  const mug = take(vessel(s, { kind: 'glass', r: 0.13, h: 0.36, level: 0.7 })), mail = take(s.many('ball', 26, 'violet', { r: 0.05, cast: false })), head = [-3.55, 2.0, 0.1];
  // The window: the last tube with its gates, salty tissue on both sides.
  take(s.disc(R, '#b9675a', { at: [C[0], C[1], -0.6], rot: [0, 0, 0], rough: 0.95 })); take(s.lathe([[R - 0.02, -0.62], [R + 0.02, -0.64], [R + 0.02, 0], [R - 0.03, 0.02]], 'bone', { rot: [Math.PI / 2, 0, 0], at: [C[0], C[1], 0], seg: 80 })); take(s.ring(R + 0.03, 0.075, 'iron', { at: C }));
  const salt = take(s.many('ball', 130, 'white', { r: 0.045, cast: false })); let n = 0; while (n < 130) { const y = 1 - 2 * Math.sqrt(rand()), x = rand.range(-1, 1); if (Math.hypot(x, y) > 0.93 || Math.abs(x) < 0.33) continue; salt.at(n++, C[0] + x * R, C[1] + y * R, rand.range(-0.5, -0.1)); } salt.done();
  const wallX = 0.52, half = Math.sqrt(R * R - (wallX + 0.15) ** 2) - 0.06, cellsY = 7, H = (half * 2) / cellsY;
  for (const k of [-1, 1]) for (let i = 0; i < cellsY; i++) { const y = C[1] - half + (i + 0.5) * H, cut = Math.min(half, Math.sqrt(R * R - 0.75 ** 2)); if (Math.abs(y - C[1]) > cut) continue; take(s.box(0.34, H * 0.95, 0.62, '#e7bd84', { r: 0.1, at: [C[0] + k * (wallX + 0.12), y, -0.2] })); take(s.ball(0.095, '#a4713f', { at: [C[0] + k * (wallX + 0.14), y + H * 0.2, 0.1] })); }
  take(s.box(wallX * 2 - 0.1, half * 2 + 0.1, 0.1, '#f0dd9a', { at: [C[0], C[1], -0.5] }));
  const G = []; for (let i = 0; i < 12; i++) { const k = i % 2 ? 1 : -1, y = C[1] - half + (Math.floor(i / 2) + 0.95) * H; G.push({ k, y, open: 0, m: take(s.group(s.cyl(0.085, 0.46, 'blue', { open: true, side: 'double', rot: [0, 0, Math.PI / 2] }), s.ring(0.085, 0.026, 'blue', { rot: [0, Math.PI / 2, 0], at: [-0.23, 0, 0] }), s.ring(0.085, 0.026, 'blue', { rot: [0, Math.PI / 2, 0], at: [0.23, 0, 0] })), C[0] + k * (wallX + 0.12), y, 0.12) }); }
  const M = 190, wet = take(s.many('ball', M, 'cold', { r: 0.055, cast: false })), dye = take(s.many('ball', 34, 'warn', { r: 0.055, cast: false })), W = Array.from({ length: M }, () => ({ y: rand(), x: rand.range(-0.86, 0.86), z: rand.range(-0.3, 0.12), g: null, t: 0 })), E = Array.from({ length: 34 }, () => [rand.range(-0.84, 0.84), rand(), rand.range(-0.3, 0.1)]);
  // The jug on a table.
  take(table(s, { w: 2.5, d: 1.9, h: 0.12, legs: 1.05 }), 3.95, Y + 1.17, 0); const jug = take(vessel(s, { kind: 'beaker', r: 0.52, h: 1.75, liquid: '#e6cc55', level: 0.3 }), 3.75, Y + 1.17, 0); jug.liquid.material = jug.liquid.material.clone();
  const PALE = s.tone('#f4ecc0'), GOLD = s.tone('#e3bd3f'), AMBER = s.tone('#a8621a'), mix = new THREE.Color(), shade = (conc, out = mix) => (conc < 1 ? out.lerpColors(PALE, GOLD, clamp((conc - 0.15) / 0.85, 0, 1)) : out.lerpColors(GOLD, AMBER, clamp((conc - 1) / 1.1, 0, 1)));
  [0.2, 0.5, 0.9, 1.5, 2.4].forEach((q, i) => { const m = take(s.box(0.22, 0.22, 0.03, 'white', { at: [4.72, Y + 1.32 + i * 0.27, 0.2] })); m.material = m.material.clone(); m.material.color.copy(shade(q)); });
  take(s.box(0.32, 1.5, 0.03, 'white', { at: [4.72, Y + 1.86, 0.17] }));
  s.label('salty tissue', () => root.visible && [C[0] + 1.35, C[1] - 1.05, 0], { side: 'right', plain: true }); s.label('hormone ADH', () => root.visible && a > 0.3 && [-2.65, 2.62, 0.2], { side: 'top', plain: true });
  const v3 = new THREE.Vector3(); let D = 0, hour = 6, total = 0, dyeOut = 0, a = 1, U = 500, flow = 1.8, clock = 0, hist = [], extra = 0, conc = 1, rest = 0;
  s.anchor('pores', () => root.visible && [C[0] + wallX + 0.35, G[7].y, 0.2]); s.anchor('jug', () => root.visible && [3.75, Y + 1.25 + 1.75 * clamp(total / 3.2, 0.05, 1) * 0.6, 0.55]); s.anchor('sweat', () => root.visible && [-3.62, Y + 2.45, 0.35]); s.anchor('brain', () => root.visible && head);
  const start = () => { D = 0; hour = 6; total = 0; dyeOut = 0; hist = []; extra = 0; rest = 0; };
  const step = (h) => { const osm = (287 * 42) / (42 - D); a = ADH(osm); U = thick(a); flow = SOLUTE / U; const awake = hour % 24 > 6.5 && hour % 24 < 22.5, sweat = sweatOf(p.heat) * (awake ? 1.35 : 0.3), sip = (awake ? p.drink / 16 : 0) + (extra > 0 ? 1.6 : 0); if (extra > 0) extra -= 1.6 * h; D += ((0.9 + 0.1 + sweat + flow - 1.0) / 24 - sip) * h; D = clamp(D, -2.5, 6); total += (flow / 24) * h; dyeOut += h / 24; hour += h; };
  return {
    root, start, gulp() { extra = 1; },
    update(dt, t) {
      if (hour < 30) step(dt * 0.85); else if ((rest += dt) < 32) { /* the evening stays on show for a while */ } else start();
      if (!hist.length || hour - hist.at(-1)[0] > 0.12) hist.push([hour, -D, flow]);
      const osm = (287 * 42) / (42 - D), hot = clamp((p.heat - 18) / 20, 0, 1); ball.rotation.y = t * 0.1; ball.scale.setScalar(0.65 + 0.5 * hot); temp.set(clamp((p.heat + 5) / 50, 0, 1));
      const wetness = clamp(sweatOf(p.heat) / 5, 0, 1); S.forEach(([x, y, z, f], i) => { if (i / 46 > wetness * 1.1) { drops.hide(i); return; } const u = (y + t * 0.12 * z) % 1; drops.at(i, -3.9 + x * (u < 0.24 ? 0.45 : 1), Y + 3.55 - u * 3, 0.26 + 0.12 * Math.sin(f), 1 - u * 0.4); }); drops.done();
      who.joints.rFore.getWorldPosition(v3); const sip = 0.5 + 0.5 * Math.sin(t * 0.8), up = clamp(p.drink / 2, 0, 1); who.pose({ rArm: [-0.35 - 0.35 * sip * up, 0, -0.15], rFore: [-1.05 - 0.95 * sip * up, 0, 0.2 * sip], lArm: [0, 0, 0.12], head: [-0.12 * sip * up, 0, 0] }); who.updateMatrixWorld(true); v3.set(0, -0.3, 0.045); who.joints.rFore.localToWorld(v3); mug.position.set(v3.x, v3.y - 0.14, v3.z + 0.06); mug.level(p.drink > 0.05 ? 0.7 - 0.35 * sip : 0);
      v3.set(0.06, 0.12, 0.03); who.joints.head.localToWorld(v3); head[0] = v3.x; head[1] = v3.y; head[2] = v3.z; // the hormone travels from the brain to the tubes in the kidney
      const act = clamp(a / 5, 0, 1); for (let i = 0; i < 26; i++) { if (i >= act * 26) { mail.hide(i); continue; } const u = (t * 0.22 + i * 0.382) % 1, g = G[(i * 5) % 12], x1 = C[0] - (wallX + 0.5) * (g.k > 0 ? -1 : 1), w = Math.sin(u * Math.PI); mail.at(i, lerp(head[0] + 0.1, x1, u), lerp(head[1], g.y, u) + 0.75 * w + 0.07 * Math.sin(i * 4 + t), lerp(head[2], 0.3, u), 0.7 + 0.5 * w); } mail.done();
      // Gates open one after another as the hormone rises; water leaves through them towards the salt.
      const share = clamp((U - 50) / 1150, 0, 1), openN = share * 12; G.forEach((g, i) => { g.open += (clamp(openN - ((i * 5) % 12), 0, 1) - g.open) * Math.min(1, dt * 3); g.m.scale.setScalar(Math.max(0.001, g.open)); });
      W.forEach((w, i) => { if (w.g) { w.t += dt * 0.7; const x0 = w.x * 0.45, x1 = w.g.k * (1.05 + (i % 5) * 0.12), u = w.t; const xx = u < 0.4 ? lerp(x0, w.g.k * 0.45, u / 0.4) : lerp(w.g.k * 0.45, x1, (u - 0.4) / 0.6), yy = u < 0.4 ? lerp(w.from, w.g.y, u / 0.4) : w.g.y; wet.at(i, C[0] + xx, yy, 0.12, clamp((1.35 - u) * 3, 0, 1)); if (u > 1.35) { w.g = null; w.y = 0; w.x = rand.range(-0.86, 0.86); } return; }
        w.y += dt * 0.11; const y = C[1] + half - w.y * 2 * half; if (w.y > 1) { w.y = 0; w.x = rand.range(-0.86, 0.86); } const g = G[(i * 7) % 12]; if (g.open > 0.6 && Math.abs(y - g.y) < 0.09 && rand() < 0.75 * share) { w.g = g; w.t = 0; w.from = y; } if (Math.abs(y - C[1]) > half - 0.03) wet.hide(i); else wet.at(i, C[0] + w.x * 0.45, y, w.z); }); wet.done();
      E.forEach(([x, y, z], i) => { const u = (y + t * 0.08) % 1; dye.at(i, C[0] + x * 0.45, C[1] + half - u * 2 * half, z + 0.05); }); dye.done();
      conc = dyeOut > 0.02 ? (dyeOut * 1.5) / Math.max(0.05, total) : 0.8; jug.level(clamp(total / 3.2, 0.02, 0.97)); shade(conc, jug.liquid.material.color); jug.liquid.material.opacity = clamp(0.45 + 0.3 * conc, 0.5, 0.94); // more dye lets less light through
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${String(Math.floor(hour) % 24).padStart(2, '0')}:00, ${fmt(sweatOf(p.heat) + 0.9, 1)} litres a day lost as sweat and breath`); s.read('b', `${fmt(share * 100)} % open`); s.read('c', `${fmt(flow, 1)} litres a day, ${conc > 1.4 ? 'dark amber' : conc > 0.95 ? 'golden' : conc > 0.4 ? 'pale yellow' : 'nearly clear'}`);
      s.read('d', D > 2.6 ? `${fmt(D, 1)} litres short: headache, dizzy` : D > 0.75 ? `${fmt(D, 1)} litres short: thirsty` : D < -0.4 ? 'More water than you need: it goes out again' : 'In balance');
    },
    chart(ctx, w, h, c) {
      const HH = (h - 34) / 2, top = Math.max(4, Math.ceil(hist.reduce((a, q) => Math.max(a, q[2]), 0))), A = plot(ctx, { x: 70, y: 8, w: w - 84, h: HH, series: [{ data: [[6, 0], [30, 0]], color: c.muted, width: 1, dash: [4, 4] }, { data: hist.map(([x, b]) => [x, b]), color: c.cold, width: 2.5 }], xmin: 6, xmax: 30, ymin: -4, ymax: 1.5, c, grid: 1 }), B = plot(ctx, { x: 70, y: HH + 16, w: w - 84, h: HH, series: [{ data: hist.map(([x, , b]) => [x, b]), color: c.warn, width: 2.5 }], xmin: 6, xmax: 30, ymin: 0, ymax: top, c, grid: 1 });
      label(ctx, 'enough', 64, A.my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '−4 litres', 64, A.my(-4), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'water in the body', w - 18, 20, { color: c.cold, size: 12, align: 'right' }); label(ctx, `${top} L a day`, 64, B.my(top) + 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'urine being made', w - 18, HH + 28, { color: c.warn, size: 12, align: 'right' }); label(ctx, 'from 6 in the morning to 6 the next day', w - 14, h - 4, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
