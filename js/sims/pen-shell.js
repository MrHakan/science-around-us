// The noble pen shell. A tall shell held in the sand by its buried tip and thousands of threads, the same shell opened with its
// gills and a lodger, and a bed of shells into which a parasite comes, with temperature and salt of the water as conditions.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'pen-shell',
  label: 'A large fan-shaped shell standing upright on the sea floor, its pointed end in the sand, with a tuft of fine threads that grip roots and grains',
  mood: 'sea',
  shadow: 7,
  views: {
    home: { from: [1.6, 3.2, 9.6], at: [0, 1.75, 0] },
    stand: { from: [1.6, 3.2, 9.6], at: [0, 1.75, 0] },
    threads: { from: [0.9, 1.5, 4.8], at: [0, 0.75, 0.2] },
    feed: { from: [0.8, 3.1, 10.0], at: [0.1, 2.35, 0] },
    inside: { from: [0.5, 2.5, 5.6], at: [0, 2.15, 0] },
    ill: { from: [0.6, 5.4, 9.4], at: [0, 0.55, 0] },
    near: { from: [0.8, 2.2, 5.6], at: [0.1, 0.6, 0.8] },
  },
  params: {
    mode: { label: 'Show', value: 'stand', options: [{ value: 'stand', label: 'Standing in the sand' }, { value: 'feed', label: 'Inside the shell' }, { value: 'ill', label: 'The great dying' }] },
    flow: { label: 'Speed of the water', min: 0, max: 3, step: 0.1, value: 0.6, unit: 'm/s', digits: 1, when: (p) => p.mode === 'stand' },
    deep: { label: 'Part in the sand', min: 10, max: 50, step: 1, value: 33, unit: '%', digits: 0, when: (p) => p.mode === 'stand' },
    byssus: { label: 'With its threads', value: true, when: (p) => p.mode === 'stand' },
    bits: { label: 'Bits of food in the water', min: 10, max: 100, step: 5, value: 60, unit: '%', digits: 0, when: (p) => p.mode === 'feed' },
    guest: { label: 'Lodger', value: 'shrimp', options: [{ value: 'shrimp', label: 'A shrimp' }, { value: 'crab', label: 'A small crab' }, { value: 'none', label: 'None' }], when: (p) => p.mode === 'feed' },
    salt: { label: 'Salt in the water', min: 24, max: 46, step: 0.5, value: 38, unit: 'g per kg', digits: 1, when: (p) => p.mode === 'ill' },
    winter: { label: 'The coldest month has', min: 4, max: 18, step: 0.5, value: 14, unit: '°C', digits: 1, when: (p) => p.mode === 'ill' },
    tough: { label: 'Shells that can resist', min: 0, max: 10, step: 1, value: 1, unit: 'of 100', digits: 0, when: (p) => p.mode === 'ill' },
  },
  actions: { up: { label: 'Stand it up again', primary: true }, touch: 'Startle it', spread: 'The parasite arrives' },
  readouts: {
    a: { stand: 'The sea pushes with', feed: 'The shell', ill: 'Still alive' },
    b: { stand: 'Sand alone holds it up to', feed: 'Bits caught since the start', ill: 'Fallen ill so far' },
    c: { stand: 'With its threads up to', feed: 'Left in a tank of 200 litres', ill: 'The water now' },
    d: { stand: 'The shell', feed: 'The lodger', ill: 'Since the parasite came' },
  },
  notes: {
    shell: { title: 'Two halves', text: 'Thin and brittle, held together by a band. Old shells can be over a metre long.' },
    tip: { title: 'The pointed end', text: 'Between a fifth and a third of the shell is stuck in the ground.' },
    tuft: { title: 'The threads', text: 'Twenty to thirty thousand of them, each finer than a hair. They grip roots, pebbles and grains of sand.' },
    gill: { title: 'The gills', text: 'They breathe and they sieve. Tiny hairs drive the water through, slime holds the bits.' },
    muscle: { title: 'The muscle', text: 'It pulls the two halves together in case of danger.' },
    guest: { title: 'A lodger', text: 'It lives between the gills. What the shell gains from it is not well known.' },
    healthy: { title: 'A living shell', text: 'It stands a little open and closes when something comes near.' },
    dead: { title: 'A dead shell', text: 'It gapes, the soft body is gone. The empty halves can stand for years.' },
  },
  anchors: ['push', 'slot', 'water', 'field'],
  chart: { height: 146, label: 'The push of the water against what holds the shell, how a tank gets clear, or how many shells are alive month by month' },

  build(s) {
    const { p } = s, scenes = { stand: standing(s), feed: feeding(s), ill: dying(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { up() { go('stand'); scenes.stand.start(); }, touch() { go('feed'); scenes.feed.touch(); }, spread() { go('ill'); scenes.ill.start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the shape ----------

/** Half the width of the shell at the height u = 0 … 1 above its tip, for a shell of length 1. */
export const girth = (u) => (u < 0.74 ? 0.175 * Math.sin((u / 0.74) * Math.PI / 2) ** 0.95 : 0.175 * Math.sqrt(Math.max(0, 1 - ((u - 0.74) / 0.262) ** 2)));
/** One valve of a shell of length 1 with its tip at the origin; it bulges towards +z. */
function valve(s, nu = 36, nv = 15, end = 1) { const { THREE } = s, pos = [], idx = [], col = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = end * (end < 1 ? i / nu : Math.sin((i / nu) * Math.PI / 2) ** 0.9), v = (j / nv) * 2 - 1, w = girth(u), y = u, rib = 0.004 * Math.sin(u * 46) * u * (1 - v * v); pos.push(v * w, y, 0.052 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2) * (1 - v * v) * (1 - 0.45 * u ** 5) + rib); col.push(0); if (i < nu && j < nv) { const a = i * (nv + 1) + j; idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } } void col; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const spin = (THREE) => { const e = new THREE.Euler(), q = new THREE.Quaternion(); return (x, y, z, order = 'XYZ') => q.setFromEuler(e.set(x, y, z, order)); };

// ---------- standing: 1 unit = 20 cm, a shell of 60 cm ----------

const LONG = 0.6;
/** Forces on a shell of 60 cm: push of the water in newtons, and the speeds at which sand alone, or sand and threads, give way. */
export function hold(flow, deep) {
  const f = deep / 100, out = LONG * (1 - f), d = LONG * f, mean = (a, b) => { let q = 0; for (let i = 0; i < 20; i++) q += girth(lerp(a, b, (i + 0.5) / 20)); return (2 * LONG * q) / 20; }, area = out * mean(f, 1), push = (v) => 0.5 * 1025 * 1.2 * area * v * v, arm = out * 0.55 + d * 0.5, sand = 0.5 * 9 * 9500 * mean(0, f) * d * d * d * 0.6, threads = 100 * d + 6;
  const top = (m) => Math.sqrt(m / (arm * 0.5 * 1025 * 1.2 * area)); return { push: push(flow), sand: top(sand), both: top(sand + threads) };
}

function standing(s) {
  const { p, THREE } = s, { root, take, on } = own(s), G = 1.45, L = 3; take(s.box(7.2, G, 2.0, 'sand', { at: [0, G / 2, -1.05], tex: 'sand', r: 0.03 })); const geo = valve(s), body = take(s.group()), turn = spin(THREE), r = rng(6); for (const k of [1, -1]) { const m = s.mesh(geo, k > 0 ? '#b07f52' : '#9c6d45', { side: 'double', rough: 0.75 }); m.scale.set(L, L, L * k); m.rotation.x = k * 0.018; body.add(m); } const spines = s.many(new THREE.ConeGeometry(0.02, 0.07, 5), 60, '#c79a6c', { cast: false }); body.add(spines.mesh); for (let i = 0; i < 60; i++) { const u = r.range(0.45, 0.97), v = r.range(-0.8, 0.8); spines.turn(i, v * girth(u) * L, u * L, 0.052 * (1 - v * v) * L * 0.95 + 0.02, 1, turn(1.1, 0, 0)); } spines.done(); for (let i = 0; i < 7; i++) { const u = r.range(0.55, 0.93), v = r.range(-0.7, 0.7); body.add(s.blob(r.range(0.05, 0.1), r.pick(['#8c4f5c', '#c58a4a', '#7d8f4a', '#d8d0bc']), { seed: i, at: [v * girth(u) * L, u * L, 0.052 * (1 - v * v) * L + 0.02] })); }
  const hairs = Array.from({ length: 34 }, () => { const a = r.range(-1.25, 1.25), l = r.range(0.35, 0.95); return [a, l, r.range(-0.25, 0.4)]; }), threads = hairs.map(() => { const k = s.rope(5, '#d8b56a', { r: 0.008, cast: false }); root.add(k.bodies.mesh, k.joints.mesh); return k; }), stones = take(s.many('ball', 34, '#a79f92', { r: 0.055 })); const roots = Array.from({ length: 5 }, (_, i) => { const x = [-1.5, -0.9, 0.95, 1.5, 0.35][i]; return take(s.tube([[x - 0.5, G - 0.42 - 0.08 * i, 0.02], [x, G - 0.55 - 0.05 * i, 0.06], [x + 0.55, G - 0.5 - 0.07 * i, 0.0]], 0.035, '#8a5a34', { seg: 14 })); }); void roots;
  const blades = take(s.many('ball', 1, 'white', { r: 0.001 })); void blades; const grass = take(s.many(new THREE.PlaneGeometry(0.075, 1, 1, 6).translate(0, 0.5, 0), 90, 'white', { side: 'double', rough: 0.7 })), lawn = Array.from({ length: 90 }, () => { let x; do x = r.range(-3.4, 3.4); while (Math.abs(x) < 0.85); return [x, r.range(-1.9, -0.15), r.range(1.0, 2.2), r() * TAU, r()]; }), g1 = s.tone('#4f8f3a'), g2 = s.tone('#7fb04f'), push = s.arrow('cold', { r: 0.055 }); root.add(push); s.label('water', on(() => p.flow > 0.05 && [-2.6, G + 2.35, 0.3]), { side: 'top', plain: true });
  let tilt = 0, speed = 0, down = false, left = 0, clock = 0, sway = 0; const state = () => hold(p.flow, p.deep); s.anchor('shell', on(() => [0.35 + Math.sin(tilt) * 1.4, G + 1.15 * Math.cos(tilt), 0.2])); s.anchor('tip', on(() => [0.02, G - 0.55, 0.12])); s.anchor('tuft', on(() => p.byssus && [-0.42, G - (p.deep / 100) * L + 0.02, 0.2])); s.anchor('push', on(() => [-1.2, G + 1.3, 0.2]));
  return {
    root, start() { tilt = 0; speed = 0; down = false; },
    update(dt, t) {
      const q = state(), give = p.byssus ? q.both : q.sand, wave = Math.sin(t * 1.1), hard = p.flow >= give; if (hard) down = true; for (left = Math.min(left + dt, 0.2); left >= 0.01; left -= 0.01) { if (down) { speed += (1.6 - speed * 1.2) * 0.01; tilt = Math.min(1.42, tilt + speed * 0.01); if (tilt >= 1.42) speed = 0; } } const lean = down ? 0 : 0.05 * (p.flow / Math.max(0.2, give)) ** 2 * (0.6 + 0.4 * wave); sway += (lean - sway) * Math.min(1, dt * 5); const y0 = G - (p.deep / 100) * L; body.position.set(0, y0 + (down ? 0.3 * Math.sin(tilt) * (p.deep / 33) : 0), 0.02); body.rotation.z = -(tilt + sway);
      const lift = body.position.y; hairs.forEach(([a, l, z], i) => { const k = threads[i]; k.show(Boolean(p.byssus)); const hang = down ? 0.35 : 1, x = l * Math.sin(a) * hang + (down ? 0.25 : 0), y = -l * 0.55 * Math.cos(a) - 0.05; if (p.byssus) { k.set([[0, lift + 0.12, 0.05], [x * 0.35, lift + y * 0.3, 0.08 + z * 0.3], [x * 0.75, lift + y * 0.75, 0.1 + z * 0.4], [x, lift + y, 0.1 + z * 0.4]]); stones.at(i, x, lift + y, 0.1 + z * 0.4, 0.6 + (i % 5) * 0.16); } else stones.at(i, l * Math.sin(a), y0 - l * 0.55 * Math.cos(a), 0.1 + z * 0.4, 0.6 + (i % 5) * 0.16); }); stones.done();
      lawn.forEach(([x, z, h, a, c], i) => { const w = 0.1 * Math.sin(t * 1.1 + x) + Math.min(1.15, 0.42 * p.flow) * (0.75 + 0.25 * wave); grass.turn(i, x, G - 0.02, z, [1, h, 1], turn(0, a * 0.4 - 0.6, -w, 'ZYX')).tint(i, c > 0.6 ? g2 : g1); }); grass.done(); const l = p.flow * 0.55; push.visible = l > 0.03; if (push.visible) push.set([-1.6 - l * 0.5, G + 1.3, 0.25], [-1.6 + l * 0.5, G + 1.3, 0.25]);
      if ((clock -= dt) < 0) { clock = 0.1; s.read('a', p.flow < 0.05 ? 'no force' : `${fmt(q.push)} newtons, like a weight of ${fmt(q.push / 9.81, q.push < 98 ? 1 : 0)} kg`); s.read('b', `${fmt(q.sand, 1)} m/s`); s.read('c', `${fmt(q.both, 1)} m/s`); s.read('d', down ? 'has been torn out' : p.flow > give * 0.85 ? 'only just stands' : 'stands firm'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, vs = Array.from({ length: 61 }, (_, i) => i / 20), q = state(), top = 420, m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 3, ymin: 0, ymax: top, series: [{ data: vs.map((v) => [v, hold(v, p.deep).push]).filter((v) => v[1] <= top), color: c.accent, width: 3 }] }), line = (v, col, dash) => { if (v > 3) return; ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(m.mx(v), 14); ctx.lineTo(m.mx(v), m.my(0)); ctx.stroke(); ctx.setLineDash([]); }; line(q.sand, c.muted, [5, 4]); line(q.both, c.good, []); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.flow), clamp(m.my(q.push), 14, h), 5.5, 0, TAU); ctx.fill(); for (const v of [0, top / 2, top]) label(ctx, `${v} N`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 1, 2]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '3 m/s' : 'water at 3 m/s', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'sand', m.mx(Math.min(2.9, q.sand)) + 5, 26, { color: c.muted, size: 11 }); if (q.both < 2.9) label(ctx, 'and threads', m.mx(q.both) + 5, 42, { color: c.good, size: 11 });
    },
  };
}

// ---------- feeding: the front half is taken away ----------

/** Share of the bits left in a tank of 200 litres after some hours, when 10 litres an hour pass the gills and 8 of 10 bits are caught. */
export const clear = (hours) => Math.exp((-10 * 0.8 * hours) / 200);

function feeding(s) {
  const { p, THREE } = s, { root, take, on } = own(s), L = 3.9, Y = 0.35, turn = spin(THREE), r = rng(12); take(s.box(5.6, 0.8, 2.2, 'sand', { at: [0, 0.38, -1.3], tex: 'sand', r: 0.03 })); const geo = valve(s), backV = take(s.mesh(geo, '#d9b48c', { side: 'double', rough: 0.45 })), frontV = take(s.mesh(geo, '#b07f52', { side: 'double', rough: 0.7, opacity: 0.16, cast: false })), at = (u, v, z = 0) => [v * girth(u) * L, Y + u * L, z]; backV.position.set(0, Y, 0); backV.scale.set(L, L, -L); frontV.position.set(0, Y, 0); const pearl = take(s.mesh(valve(s, 20, 15, 0.52), '#e6dbe8', { side: 'double', rough: 0.12 })); pearl.position.set(0, Y + 0.012 * L, 0.008); pearl.scale.set(L * 0.93, L, -L * 0.93);
  // Gills: two pleated curtains; a foot, the closing muscle, the mouth near the tip.
  const curtain = (side) => { const nu = 26, nv = 44, pos = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = lerp(0.3, 0.88, i / nu), v = lerp(0.06, 0.8, j / nv) * side, [x, y] = at(u, v); pos.push(x, y, 0.045 * Math.sin(j * 1.9) - 0.03 + 0.05 * Math.sin((i / nu) * Math.PI)); if (i < nu && j < nv) { const a = i * (nv + 1) + j; idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return s.mesh(g, side < 0 ? '#c9774e' : '#b9643f', { side: 'double', rough: 0.6 }); }; take(curtain(-1)); take(curtain(1)); const muscle = take(s.cyl(0.2, 0.22, '#e8c9b0', { at: [0.2, Y + 0.36 * L, 0.02], rot: [Math.PI / 2, 0, 0] })); void muscle; take(s.blob(0.2, '#8d5a3a', { seed: 5, squash: [1, 1.3, 1], at: [-0.04, Y + 0.2 * L, 0.0] })); for (let i = 0; i < 20; i++) { const a = r.range(-0.9, 0.9), l = r.range(0.25, 0.6); take(s.tube([[0, Y + 0.12, 0.02], [Math.sin(a) * l * 0.5, Y - 0.05 * l, 0.06], [Math.sin(a) * l, Y - 0.25 * Math.cos(a) * l - 0.05, 0.05]], 0.007, '#d8b56a', { seg: 8, cast: false })); }
  // Lodgers.
  const shrimp = take(s.group(s.sculpt([{ limb: [[-0.24, 0.0, 0], [-0.08, 0.06, 0], [0.1, 0.02, 0], [0.22, -0.1, 0]], r: [0.05, 0.075, 0.06, 0.035] }, { ball: [0.27, -0.15, 0], r: [0.06, 0.02, 0.05] }], '#f0c9b8', { cell: 0.02, melt: 0.03, rough: 0.3 }), ...[-0.18, -0.1, -0.02, 0.06].map((x) => s.tube([[x, -0.02, 0.03], [x - 0.02, -0.1, 0.06], [x + 0.02, -0.16, 0.05]], 0.008, '#e8b7a2', { seg: 6 })), s.tube([[-0.26, 0.02, 0.02], [-0.4, 0.12, 0.05], [-0.5, 0.1, 0.05]], 0.006, '#e8b7a2', { seg: 8 }), s.ball(0.014, 'black', { at: [-0.25, 0.045, 0.045] }))), crab = take(s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.13, 0.1, 0.06] }], '#e0a27c', { cell: 0.02, rough: 0.35 }), ...[-1, 1].flatMap((k) => [0, 1, 2].map((i) => s.tube([[k * 0.1, -0.03 + i * 0.04, 0.02], [k * 0.2, 0.0 + i * 0.05, 0.05], [k * 0.24, -0.06 + i * 0.05, 0.05]], 0.011, '#d08d68', { seg: 6 }))), ...[-1, 1].map((k) => s.ball(0.035, '#d08d68', { at: [k * 0.1, 0.13, 0.04] })), ...[-1, 1].map((k) => s.ball(0.012, 'black', { at: [k * 0.04, 0.09, 0.055] }))));
  const N = 110, bits = take(s.many('ball', N, 'white', { r: 0.035, cast: false })), flow = Array.from({ length: N }, () => ({ u: r(), side: r() < 0.5 ? -1 : 1, k: r.range(0.35, 0.86), z: r.range(0.03, 0.2), caught: r() < 0.8, sp: r.range(0.1, 0.16), far: r.range(1.3, 2.7), h: r.range(-0.3, 0.9) })), food = s.tone('#8fbf4d'), waste = s.tone('#9fc7d6'), slime = s.tone('#d9b04a'); let closed = 0, gape = 1, caught = 0, hours = 0, left = 0, clock = 0; const flowing = () => closed <= 0; const inA = s.arrow('cold', { r: 0.04 }), outA = s.arrow('muted', { r: 0.04 }); root.add(inA, outA); s.label('in', on(() => flowing() && [-1.75, Y + 0.98 * L, 0.2]), { side: 'top', plain: true }); s.label('out', on(() => flowing() && [1.65, Y + 1.12 * L, 0.2]), { side: 'top', plain: true });
  s.anchor('gill', on(() => [...at(0.66, -0.45, 0.08)])); s.anchor('muscle', on(() => [0.22, Y + 0.36 * L, 0.16])); s.anchor('guest', on(() => p.guest !== 'none' && [0.02, Y + 0.6 * L, 0.2])); s.anchor('slot', on(() => [0.1, Y + 0.97 * L, 0.12])); s.anchor('water', on(() => [-1.5, Y + 0.9 * L, 0.2]));
  return {
    root, start() { closed = 0; caught = 0; hours = 0; }, touch() { closed = 9; },
    update(dt, t) {
      for (left = Math.min(left + dt, 0.2); left >= 0.02; left -= 0.02) { if (closed > 0) closed -= 0.02; else { hours += 0.02 * 1.5; caught += 0.02 * 1.5 * 10 * 0.8 * clear(hours) * p.bits * 0.5; } } // one and a half hours a second
      gape += ((flowing() ? 1 : 0) - gape) * Math.min(1, dt * (flowing() ? 1.2 : 12)); frontV.rotation.x = 0.075 * gape; frontV.scale.set(L, L, L); const thin = Math.round(N * (p.bits / 100)), run = flowing() ? 1 : 0;
      flow.forEach((f, i) => { if (i >= thin) return bits.hide(i); f.u += dt * f.sp * run; if (f.u > 1) f.u = 0; const u = f.u, A = [-f.far, Y + (0.8 + 0.25 * f.h) * L, f.z + 0.1], B = at(0.95, -0.55, 0.12), C = at(f.k, f.side * 0.45, 0.1); let q; if (u < 0.4) { const v = u / 0.4; q = v < 0.7 ? A.map((a, j) => lerp(a, B[j], v / 0.7)) : B.map((a, j) => lerp(a, C[j], (v - 0.7) / 0.3)); bits.tint(i, food); } else if (f.caught) { const v = (u - 0.4) / 0.6, M = at(0.2, 0.0, 0.12); q = C.map((a, j) => lerp(a, M[j], v)); bits.tint(i, slime); if (v > 0.95) return bits.hide(i); } else { const v = (u - 0.4) / 0.6, D = at(0.97, 0.45, 0.14), E = [f.far, Y + (1.05 + 0.2 * f.h) * L, 0.2]; q = v < 0.5 ? C.map((a, j) => lerp(a, D[j], v * 2)) : D.map((a, j) => lerp(a, E[j], v * 2 - 1)); bits.tint(i, waste); } bits.at(i, ...q, u < 0.4 ? 1 : 0.85); return 0; }); bits.done();
      inA.visible = outA.visible = flowing(); if (flowing()) { inA.set([-2.1, Y + 0.93 * L, 0.15], [-1.35, Y + 0.95 * L, 0.15]); outA.set([1.1, Y + 1.0 * L, 0.15], [1.9, Y + 1.09 * L, 0.15]); } shrimp.visible = p.guest === 'shrimp'; crab.visible = p.guest === 'crab'; const down = (1 - gape) * 0.35; for (const g of [shrimp, crab]) { g.position.set(0.05 + 0.03 * Math.sin(t * 0.9), Y + 0.6 * L - down + 0.02 * Math.sin(t * 1.4), 0.2); g.rotation.z = 0.12 * Math.sin(t * 0.7) + 0.5; }
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', flowing() ? 'is open and pumps' : 'has closed, nothing flows'); s.read('b', `${fmt(caught)}`); s.read('c', `${fmt(100 * clear(hours))} % of the bits after ${fmt(Math.floor(hours + 1e-6))} hours`); s.read('d', p.guest === 'none' ? 'nobody is at home' : flowing() ? 'sits between the gills' : 'has drawn back'); }
    },
    chart(ctx, w, h, c) {
      const X = 58, m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 72, ymin: 0, ymax: 100, series: [{ data: [[0, 100], [72, 100]], color: c.muted, width: 1.4, dash: [5, 4] }, { data: Array.from({ length: 73 }, (_, i) => [i, 100 * clear(i)]), color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(Math.min(72, hours)), m.my(100 * clear(Math.min(72, hours))), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 24, 48]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '72 h' : '72 hours', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'without a shell', w - 24, m.my(100) + 15, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'with one' : 'bits left with one shell', w - 24, m.my(24), { color: c.accent, size: 12, align: 'right' });
    },
  };
}

// ---------- the great dying ----------

const BED = 100;
/** Water temperature in the course of the year; month 0 is September, February is coldest. */
export const sea = (month, winter) => winter + ((25 - winter) * (1 + Math.cos(((month + 1) / 12) * TAU))) / 2;
/** Does the disease break out easily? Yes above 13.5 °C and between 36.5 and 39.7 grams of salt, hardly outside. */
export const ripe = (temp, salt) => (temp > 13.5 && salt >= 36.5 && salt <= 39.7 ? 1 : 0.03);
/** A bed of 100 shells, day by day. State: 0 healthy, 1 ill, 2 dead; `day` holds the day of each change. */
export function outbreak(tough, seed = 11) {
  const r = rng(seed), who = Array.from({ length: BED }, (_, i) => i).sort(() => r() - 0.5), safe = new Set(who.slice(0, Math.round(tough))), b = { state: new Uint8Array(BED), day: new Float32Array(BED), days: 0, ill: 0, dead: 0, log: [[0, 100]] }, first = who.find((i) => !safe.has(i)); b.state[first] = 1; b.ill = 1;
  b.step = (winter, salt) => { b.days += 1; const k = ripe(sea(b.days / 30.44, winter), salt), now = b.state.reduce((a, v) => a + (v === 1), 0), chance = 1 - Math.exp(-0.11 * k * (now / BED) - 0.0006 * k); for (let i = 0; i < BED; i++) { const q = r(); if (b.state[i] === 0) { if (!safe.has(i) && q < chance) { b.state[i] = 1; b.day[i] = b.days; b.ill += 1; } } else if (b.state[i] === 1 && q < 0.022 * (0.25 + 0.75 * k)) { b.state[i] = 2; b.day[i] = b.days; b.dead += 1; } } if (b.days % 10 === 0) b.log.push([b.days / 30.44, BED - b.dead]); };
  return b;
}

function dying(s) {
  const { p, THREE } = s, { root, take, on } = own(s), turn = spin(THREE), r = rng(21); take(s.box(9.0, 0.4, 5.6, 'sand', { at: [0, -0.2, 0], tex: 'sand', r: 0.04 })); const spots = Array.from({ length: BED }, (_, i) => { const c = i % 14, w = Math.floor(i / 14); return [(c - 6.5) * 0.61 + r.range(-0.17, 0.17), (w - 3.55) * 0.66 + r.range(-0.17, 0.17), r.range(0.75, 1.25), r.range(-0.7, 0.7), r()]; }).slice(0, BED), geo = valve(s, 12, 8), shells = take(s.many(geo, BED * 2, 'white', { side: 'double', rough: 0.7 })), grass = take(s.many(new THREE.PlaneGeometry(0.05, 1, 1, 3).translate(0, 0.5, 0), 420, 'white', { side: 'double', cast: false })), lawn = Array.from({ length: 420 }, () => [r.range(-4.3, 4.3), r.range(-2.6, 2.6), r.range(0.25, 0.6), r() * TAU, r()]), specks = take(s.many('ball', 90, 'hot', { r: 0.028, cast: false })), drift = Array.from({ length: 90 }, () => [r.range(-4.3, 4.3), r.range(0.15, 1.6), r.range(-2.5, 2.5), r() * TAU]), brown = s.tone('#a8764a'), sick = s.tone('#d9a441'), pale = s.tone('#e6e0d2'), g1 = s.tone('#4f8f3a'), g2 = s.tone('#7fb04f'), c1 = new THREE.Color();
  let b = null, key = '', left = 0, clock = 0; const load = () => { b = outbreak(p.tough); left = 0; }, find = (v) => spots.findIndex((q, i) => b?.state[i] === v && q[1] > 0.5 && q[1] < 1.6 && Math.abs(q[0]) < 1.3); s.anchor('healthy', on(() => { const i = find(0); return i >= 0 && [spots[i][0], 0.65 * spots[i][2], spots[i][1]]; })); s.anchor('dead', on(() => { const i = find(2); return i >= 0 && [spots[i][0], 0.6 * spots[i][2], spots[i][1]]; })); s.anchor('field', on(() => [0.3, 0.7, 0.3]));
  return {
    root, start() { load(); },
    update(dt, t) {
      const k = `${Math.round(p.tough)}|${p.salt}|${p.winter}`; if (k !== key || !b) { key = k; load(); } if (b.days < 730) for (left = Math.min(left + dt * 28, 12); left >= 1; left -= 1) b.step(p.winter, p.salt); // 28 days a second, two years in all
      spots.forEach(([x, z, h, a, q], i) => { const st = b.state[i], age = b.days - b.day[i], open = st === 0 ? 0.03 : st === 1 ? 0.14 : 0.3, fall = st === 2 && q > 0.45 ? clamp((age - 90) / 60, 0, 1) * 1.35 : 0, dip = -0.28 * h; c1.copy(st === 0 ? brown : st === 1 ? sick : pale); for (const w of [0, 1]) { shells.turn(2 * i + w, x, dip + 0.12 * fall, z, [h, h, w ? -h : h], turn((w ? -1 : 1) * open, a, (q > 0.7 ? 1 : -1) * fall, 'YZX')).tint(2 * i + w, c1); } }); shells.done(); lawn.forEach(([x, z, h, a, q], i) => { grass.turn(i, x, 0, z, [1, h, 1], turn(0, a, 0.15 * Math.sin(t * 1.1 + x + q), 'ZYX')).tint(i, q > 0.6 ? g2 : g1); }); grass.done(); const temp = sea(b.days / 30.44, p.winter), swarm = Math.round(clamp(b.state.reduce((n, v) => n + (v === 1), 0) * 3 + 6, 0, 90) * (ripe(temp, p.salt) > 0.5 ? 1 : 0.15)); drift.forEach(([x, y, z, q], i) => { if (i >= swarm) return specks.hide(i); specks.at(i, x + 0.3 * Math.sin(t * 0.5 + q), y + 0.12 * Math.sin(t * 0.8 + q * 2), z + 0.3 * Math.cos(t * 0.4 + q)); return 0; }); specks.done();
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${fmt(BED - b.dead)} of 100`); s.read('b', `${fmt(b.ill)} of 100`); s.read('c', `${fmt(temp)} °C, ${ripe(temp, p.salt) > 0.5 ? 'the disease spreads easily' : 'the disease hardly spreads'}`); s.read('d', b.days < 31 ? 'less than a month' : `${fmt(Math.floor(b.days / 30.44))} month${b.days < 61 ? '' : 's'}${b.days >= 730 ? ', end of the lab' : ''}`); }
    },
    chart(ctx, w, h, c) {
      const X = 52, m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 24, ymin: 0, ymax: 100, series: [{ data: Array.from({ length: 97 }, (_, i) => [i / 4, sea(i / 4, p.winter) * 3]), color: c.muted, width: 1.4 }, { data: [...(b?.log || [[0, 100]]), [(b?.days || 0) / 30.44, BED - (b?.dead || 0)]], color: c.accent, width: 3 }] }); for (const v of [0, 50, 100]) label(ctx, `${v}`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 6, 12, 18]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '24' : '24 months', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'alive', X + 8, m.my(100) + 14, { color: c.accent, size: 12 }); label(ctx, w < 520 ? 'warmth' : 'warmth of the water', m.mx(14.2), m.my(sea(14.2, p.winter) * 3) - 8, { color: c.muted, size: 11 });
    },
  };
}
