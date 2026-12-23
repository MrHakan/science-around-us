// Viruses in three scenes: a flu virus in a cell cut open, from the first touch to its many copies; a bacterium and a
// virus side by side, put to the same five tests; and the key on the outside of the virus that changes a little every year.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { petriDish, syringe, virus } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// New viruses outside one infected cell: none for some hours, then a steep rise that levels off (model curve, ends near 1,000).
const outside = (h, stuck) => (h < 0.8 ? 1 : h < 5 ? 0 : (stuck ? 0.02 : 1) * 1000 * ramp(h, 5, 11.5) ** 1.6);

const TESTS = [
  { value: 'genes', label: 'Has genes', cell: 'yes', virus: 'yes' },
  { value: 'build', label: 'Builds its own parts', cell: 'yes', virus: 'no' },
  { value: 'energy', label: 'Turns food into energy', cell: 'yes', virus: 'no' },
  { value: 'multiply', label: 'Multiplies', cell: 'yes', virus: 'only in a cell' },
  { value: 'evolve', label: 'Evolves', cell: 'yes', virus: 'yes' },
];

export default {
  id: 'viruses',
  label: 'A cell cut open, with a spiky virus that enters it, unpacks its genes and leaves in many copies',
  shadow: 7,
  views: {
    home: { from: [0.2, 3.4, 10.6], at: [-0.45, 2.45, 0] },
    door: { from: [-2.6, 3.0, 5.4], at: [-2.35, 2.6, 0.2] },
    office: { from: [1.4, 3.1, 5.8], at: [0.85, 2.6, 0] },
    exit: { from: [-0.6, 5.0, 6], at: [-0.3, 4.2, 0] },
    test: { from: [0.1, 3.5, 12.4], at: [-0.3, 2.0, 0] },
    dishes: { from: [0.2, 4.1, 8], at: [0.2, 0.95, 0.8] },
    package: { from: [3.4, 3.0, 5.6], at: [2.85, 2.55, 0] },
    coat: { from: [0.8, 3.7, 10.6], at: [0.35, 2.3, 0] },
    key: { from: [0.9, 3.9, 6.6], at: [0.6, 3.05, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'life', options: [{ value: 'life', label: 'Inside a cell', view: 'home' }, { value: 'test', label: 'Alive or not?' }, { value: 'coat', label: 'The changing coat' }] },
    hours: { label: 'Hours since the first touch', min: 0, max: 12, step: 0.05, value: 0, digits: 1, when: (p) => p.mode === 'life' },
    drug: { label: 'Medicine that keeps copies stuck', value: false, when: (p) => p.mode === 'life' },
    test: { label: 'Test', value: 'genes', options: TESTS.map(({ value, label: l }) => ({ value, label: l })), when: (p) => p.mode === 'test' },
    host: { label: 'Living cells in the right dish', value: false, when: (p) => p.mode === 'test' && p.test === 'multiply' },
    year: { label: 'Virus of year', min: 0, max: 10, step: 0.1, value: 0, digits: 0, when: (p) => p.mode === 'coat' },
    shot: { label: 'Vaccine made for year', min: 0, max: 10, step: 1, value: 0, digits: 0, when: (p) => p.mode === 'coat' },
    swap: { label: 'Coat swapped with a bird virus', value: false, when: (p) => p.mode === 'coat' },
  },
  actions: { play: { label: 'Play', primary: true }, update: 'New vaccine', start: 'Start again' },
  readouts: { a: 'Now', b: { life: 'Counted', test: 'Compared', coat: 'Counted' }, c: 'Result' },
  notes: {
    guest: { title: 'The virus', text: 'A shell with spikes, and eight strands of genes inside. It cannot move by itself: it is carried until it bumps into something.' },
    nucleus: { title: 'The nucleus', text: 'Here the cell keeps its own instructions. The flu virus has its genes copied in here.' },
    small: { title: 'True size', text: 'This red dot is the virus drawn to the same scale as the bacterium. The big model beside it is twenty times larger.' },
    blocks: { title: 'Building blocks', text: 'Each bead is one amino acid. Orange beads differ from the virus that the vaccine was made for.' },
  },
  anchors: ['lock', 'bubble', 'genes', 'factory', 'crowd', 'stuck', 'cellPart', 'virusPart', 'dishes', 'fits', 'misses', 'needle'],
  chart: { height: 140, label: 'Viruses outside the cell by hour, results of five tests, or how well old antibodies fit by year' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { life: life(s), test: test(s), coat: coat(s) }, KEY = { life: ['hours', 12, 0.95], coat: ['year', 10, 0.9] };
    let auto = false, mine = false, first = true; const put = (v) => { mine = true; s.set(KEY[p.mode][0], v); mine = false; }, stop = () => { if (!mine) auto = false; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; auto = false; }, hours: stop, year() { stop(); scenes.coat.renew(); }, shot() { scenes.coat.renew(); }, swap() { scenes.coat.renew(); }, test() { scenes.test.renew(); }, host() { scenes.test.renew(); } },
      act: {
        play() { const k = KEY[p.mode]; if (!k) { s.set('test', 'multiply'); scenes.test.renew(); return; } if (p[k[0]] >= k[1]) put(0); auto = true; },
        update() { s.set('mode', 'coat'); s.set('swap', false); s.set('shot', Math.round(p.year)); },
        start() { auto = false; if (KEY[p.mode]) put(0); if (p.mode === 'coat') { s.set('shot', 0); s.set('swap', false); } scenes[p.mode].renew?.(); },
      },
      update(dt, t) { if (first) { first = false; auto = p.mode === 'life' && p.hours === 0; } if (auto) { const [k, max, v] = KEY[p.mode]; put(Math.min(max, p[k] + dt * v)); if (p[k] >= max) auto = false; } scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const show = (root, m) => { root.add(m.mesh || m); return m; };
/** A short coil: one strand of the virus's genes with its copying enzyme at the end. */
const coil = (s, r = 0.05, l = 0.42) => { const { THREE: T } = s, line = new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const u = i / 39, a = u * TAU * 4.5; return new T.Vector3(Math.cos(a) * r, (u - 0.5) * l, Math.sin(a) * r); })); return new T.TubeGeometry(line, s.low ? 40 : 90, r * 0.42, 6); };

// ---------- 1. inside a cell ----------

function life(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(15), low = s.low, C = [0.85, 2.5], R = 2.35, up = new T.Vector3(0, 1, 0), Q = new T.Quaternion(), v3 = new T.Vector3();
  // The cell as a half shell, open to the front. Membrane, inside, nucleus and the usual machinery.
  const wall = s.mesh(new T.SphereGeometry(R, low ? 40 : 72, low ? 24 : 40, Math.PI, Math.PI), s.tone('skin').lerp(s.tone('pink'), 0.45), { side: 'double', rough: 0.45 }); wall.scale.z = 0.62; wall.position.set(C[0], C[1], 0); root.add(wall); const plane = s.disc(R - 0.02, s.tone('skin').lerp(s.tone('white'), s.c.dark ? 0.05 : 0.55), { at: [C[0], C[1], -0.62], rot: [0, 0, 0], rough: 0.8 }); plane.scale.setScalar(0.94); root.add(plane);
  const beads = show(root, s.many('ball', 2 * 150, 'white', { r: 0.052, rough: 0.4 })), skinTone = s.tone('orange').lerp(s.tone('skin'), 0.4); for (let i = 0; i < 150; i++) for (const k of [0, 1]) { const a = (i / 150) * TAU, r = R + (k ? 0.055 : -0.055); beads.at(i * 2 + k, C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 0.02).tint(i * 2 + k, skinTone); } beads.done();
  const N = [C[0] + 0.85, C[1] + 0.1], NR = 0.86; const core = s.mesh(new T.SphereGeometry(NR, 48, 28, Math.PI, Math.PI), 'violet', { side: 'double', rough: 0.5 }); core.position.set(N[0], N[1], -0.02); core.scale.z = 0.6; root.add(core, s.ring(NR, 0.045, 'violet', { at: [N[0], N[1], 0] })); const own = show(root, s.many(coil(s, 0.07, 0.5), 7, 'blue', { rough: 0.5 })); for (let i = 0; i < 7; i++) { const a = i * 0.9; Q.setFromEuler(new T.Euler(0.5 * i, 0.3, i * 1.1)); own.turn(i, N[0] + Math.cos(a) * 0.48, N[1] + Math.sin(a) * 0.48, -0.25, 1, Q); } own.done();
  // Folded sheets beside the nucleus, dotted with protein factories (ribosomes); a stack that packs; two power plants.
  for (let i = 0; i < 4; i++) root.add(s.tube(Array.from({ length: 9 }, (_, k) => { const a = 2.15 + (k / 8) * 1.75, r = 1.12 + i * 0.13; return [N[0] + Math.cos(a) * r, N[1] + Math.sin(a) * r, -0.32 + 0.05 * Math.sin(k * 2 + i)]; }), 0.034, s.tone('teal').lerp(s.tone('white'), 0.25), { seg: 40 })); const FAC = Array.from({ length: 26 }, (_, i) => { const a = 2.2 + ((i % 13) / 12) * 1.6, r = 1.18 + Math.floor(i / 13) * 0.26; return [N[0] + Math.cos(a) * r, N[1] + Math.sin(a) * r, -0.22]; }), fac = show(root, s.many('ball', 26, 'teal', { r: 0.055 })); FAC.forEach((q, i) => fac.at(i, ...q)); fac.done();
  const PACK = [C[0] - 0.62, C[1] + 1.28]; for (let i = 0; i < 4; i++) root.add(s.tube([[PACK[0] - 0.42 + i * 0.03, PACK[1] + i * 0.13 - 0.1, -0.28], [PACK[0], PACK[1] + i * 0.13, -0.25], [PACK[0] + 0.42 - i * 0.03, PACK[1] + i * 0.13 - 0.1, -0.28]], 0.045, 'gold', { seg: 20 })); for (const [x, y, a] of [[C[0] + 0.55, C[1] - 1.45, 0.3], [C[0] - 1.35, C[1] - 1.05, -0.8]]) { const g = s.group(s.capsule(0.19, 0.42, 'orange', { rot: [0, 0, Math.PI / 2] }), s.tube(Array.from({ length: 13 }, (_, i) => [(i / 12 - 0.5) * 0.62, i % 2 ? 0.11 : -0.11, 0.15]), 0.022, 'red', { seg: 60 })); g.position.set(x, y, -0.32); g.rotation.z = a; root.add(g); }
  // Sugar-tipped threads on the outside: the lock that the spikes fit.
  const lock = s.many(new T.CylinderGeometry(0.012, 0.016, 0.2, 6).translate(0, 0.1, 0), 64, 'green', { cast: false }), knob = s.many('ball', 64, 'green', { r: 0.03, cast: false }); root.add(lock.mesh, knob.mesh); for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU + 0.02, d = [Math.cos(a), Math.sin(a)]; Q.setFromUnitVectors(up, v3.set(d[0], d[1], 0)); lock.turn(i, C[0] + d[0] * (R + 0.08), C[1] + d[1] * (R + 0.08), 0.02, 1, Q); knob.at(i, C[0] + d[0] * (R + 0.3), C[1] + d[1] * (R + 0.3), 0.02); } lock.done(); knob.done();
  // The first virus, its bubble inside the cell, its eight strands and their copies.
  const VR = 0.36, first = virus(s, { r: VR, n: 24 }); root.add(first); const bubble = s.ball(0.55, 'orange', { opacity: 0.22, cast: false, receive: false }), dimple = s.ring(0.5, 0.05, skinTone.clone(), { arc: Math.PI, rot: [0, 0, Math.PI / 2] }); bubble.renderOrder = 5; root.add(bubble, dimple);
  const MAX = 64, gene = show(root, s.many(coil(s), MAX, 'blue', { rough: 0.4 })), note = show(root, s.many(coil(s, 0.03, 0.26), 24, 'green', { cast: false })), part = show(root, s.many('ball', 70, 'red', { r: 0.05, cast: false })), G = Array.from({ length: MAX }, (_, i) => { const a = i * 2.4, r = 0.68 * Math.sqrt((i + 0.5) / MAX); return [N[0] + Math.cos(a) * r, N[1] + Math.sin(a) * r, 0.05 + 0.12 * rand(), rand() * 3, rand() * 3]; }), PR = Array.from({ length: 70 }, (_, i) => ({ f: FAC[i % 26], a: rand.range(1.25, 3.9), d: rand() * 5, w: rand() * TAU })); for (let i = 0; i < MAX; i++) gene.tint(i, i < 8 ? s.tone('blue') : s.tone('blue').lerp(s.tone('white'), 0.25)); PR.forEach((_, i) => part.tint(i, i % 3 ? 'red' : 'violet'));
  // Buds on the skin: they round up, pinch off and drift away, unless the medicine keeps them stuck.
  const B = Array.from({ length: 15 }, (_, i) => { const m = virus(s, { r: VR * 0.82, n: 24 }), a = 1.32 + ((i * 7) % 15) / 15 * 2.9; root.add(m); return { m, a, at: 5.2 + (i / 15) * 6, z: rand.range(-0.1, 0.35), far: rand.range(0.7, 1.7), w: rand() * TAU }; }), pin = [B[1], B[2], B[4]];
  const T0 = [C[0] - R - 0.05, C[1] + 0.35]; let clock = 1, spot = [0, 0, 0];
  s.label('nucleus', () => root.visible && [N[0] + 0.35, N[1] - 1.05, 0.1], { side: 'bottom', plain: true }); s.label('outside', () => root.visible && [-3.9, 1.0, 0], { side: 'center', plain: true }); s.label('protein factories', () => root.visible && [N[0] - 1.05, N[1] - 1.35, 0], { side: 'bottom', plain: true });
  s.anchor('guest', () => root.visible && p.hours < 1.6 && first.position); s.anchor('nucleus', () => root.visible && [N[0] + 0.5, N[1] + 0.5, 0.1]); s.anchor('lock', () => root.visible && [C[0] - R - 0.28, C[1] - 0.32, 0.05]); s.anchor('bubble', () => root.visible && (p.hours < 2 ? [bubble.position.x, bubble.position.y + 0.3, 0.4] : spot)); s.anchor('genes', () => root.visible && (p.hours > 2.4 ? [G[2][0], G[2][1], 0.25] : spot)); s.anchor('factory', () => root.visible && FAC[17]); s.anchor('crowd', () => root.visible && pin[0].m.position); s.anchor('stuck', () => root.visible && pin[1].m.position);
  const eu = new T.Euler();
  return {
    root,
    update(dt, t) {
      const h = p.hours, meet = ramp(h, 0, 0.45), sink = ramp(h, 0.6, 1.2), go = ramp(h, 1.1, 1.8), open = ramp(h, 1.7, 2.2), walk = ramp(h, 2.1, 3.0), copy = clamp((h - 3) / 5, 0, 1);
      // Drift, dock, sink in, fuse.
      const x0 = lerp(-4.6, T0[0] - VR - 0.1, meet), x = lerp(lerp(x0, T0[0] + 0.55, sink), C[0] - 1.15, go), y = lerp(lerp(3.7, T0[1], meet), C[1] + 0.05, go) + (1 - meet) * 0.12 * Math.sin(t * 1.4), z = lerp(0.1, 0.12, sink); first.position.set(x, y, z); first.rotation.set(t * 0.2 * (1 - meet), t * 0.3 * (1 - meet * 0.8), 0); first.visible = open < 0.98; first.scale.setScalar(1 - 0.25 * open); first.children[0].traverse((q) => { if (q.isMesh) q.visible = open < 0.6; });
      bubble.visible = sink > 0.6 && open < 0.95; bubble.position.set(x, y, z); bubble.scale.setScalar(1 + 0.35 * open); dimple.visible = sink > 0.05 && sink < 0.95; dimple.position.set(T0[0] + 0.02 + 0.2 * sink, T0[1], 0.02); dimple.scale.set(0.6 + 0.55 * sink, 1, 1);
      // Genes: eight come out, walk to the nucleus and are copied there again and again.
      const n = Math.round(8 * 2 ** (3 * copy)), leave = ramp(h, 5, 11) * 0.55; for (let i = 0; i < MAX; i++) { const [gx, gy, gz, a, b] = G[i]; if (i < 8) { const c = (i / 8) * TAU, r = 0.16 + 0.32 * open, sx = x + Math.cos(c) * r, sy = y + Math.sin(c) * r, w = ramp(walk, i * 0.05, 0.6 + i * 0.05), px = lerp(sx, gx, w), py = lerp(sy, gy, w) + 0.3 * Math.sin(Math.PI * w); if (!i) spot = [px, py, 0.3]; eu.set(a + t * 0.2, b, a); Q.setFromEuler(eu); gene.turn(i, px, py, lerp(0.3, gz, w), open > 0.05 ? lerp(0.6, 0.85, open) : 0, Q); } else { const on = i < n && i / MAX > leave * 0.4 ? 0.85 : 0; eu.set(a + t * 0.15, b, a); Q.setFromEuler(eu); gene.turn(i, gx, gy, gz, on, Q); } } gene.done();
      // Copies of single genes travel out as notes; factories read them and build virus parts for the skin.
      const busy = ramp(h, 3, 4.5) * (1 - 0.4 * ramp(h, 11, 12)); for (let i = 0; i < 24; i++) { const u = (t * 0.14 + i / 24) % 1, f = FAC[(i * 5) % 26], w = ramp(u, 0, 0.8); eu.set(t + i, i, u * 5); Q.setFromEuler(eu); note.turn(i, lerp(N[0] - 0.3, f[0], w), lerp(N[1] + 0.2 * Math.sin(i), f[1], w), 0.1, busy * Math.min(1, u * 6, (1 - u) * 6), Q); } note.done();
      const make = ramp(h, 3.8, 6); PR.forEach((q, i) => { const u = (t * 0.09 + q.d) % 1, e = [C[0] + Math.cos(q.a) * (R - 0.1), C[1] + Math.sin(q.a) * (R - 0.1)], m = [PACK[0] + 0.3 * Math.sin(i), PACK[1] + 0.2 * Math.cos(i)], a = ramp(u, 0, 0.45), b = ramp(u, 0.45, 0.9), px = lerp(lerp(q.f[0], m[0], a), e[0], b), py = lerp(lerp(q.f[1], m[1], a), e[1], b); part.at(i, px, py, 0.05, make * Math.min(1, u * 8) * (i < 20 + 50 * make ? 1 : 0)); }); part.done();
      B.forEach((q) => { const u = clamp((h - q.at) / 1.6, 0, 1), born = ramp(u, 0, 0.55), off = p.drug ? 0 : ramp(u, 0.6, 1) + Math.max(0, h - q.at - 1.6) * 0.16, r = R - 0.12 + (VR + 0.24) * born + off * q.far; q.m.visible = born > 0.02; q.m.position.set(C[0] + Math.cos(q.a) * r + 0.06 * Math.sin(t + q.w) * off, C[1] + Math.sin(q.a) * r + 0.06 * Math.cos(t * 0.9 + q.w) * off, q.z * born); q.m.scale.setScalar(Math.max(0.01, 0.35 + 0.65 * born)); q.m.rotation.set(q.w + t * 0.15 * off, q.w * 2, 0); }); const tired = ramp(h, 9, 12); wall.material.color.copy(s.tone('skin')).lerp(s.tone('pink'), 0.45).lerp(s.tone('grey'), 0.5 * tired);
      if ((clock += dt) < 0.12) return; clock = 0; const out = outside(h, p.drug); s.read('a', h < 0.45 ? 'A virus drifts by' : h < 1.2 ? 'It docks and is swallowed' : h < 2.2 ? 'The bubble turns sour, the shell opens' : h < 3 ? 'Its genes move to the nucleus' : h < 5 ? 'The cell reads and copies them' : p.drug ? 'Copies are built but cannot leave' : h < 11 ? 'New viruses leave' : 'The cell is worn out'); s.read('b', `${h < 0.8 ? 1 : Math.round(out).toLocaleString('en')} outside`); s.read('c', h > 0.8 && h < 5 ? 'For hours the virus does not exist' : h < 0.8 ? 'One virus, one cell' : p.drug ? 'Most copies stay stuck to the cell' : 'Each can enter another cell');
    },
    chart(ctx, w, h, c) {
      const L = (v) => Math.log10(Math.max(0.5, v)), line = (d) => Array.from({ length: 121 }, (_, i) => { const x = i / 10; return [x, L(outside(x, d))]; }), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 200, h: h - 38, xmin: 0, xmax: 12, ymin: -0.35, ymax: 3.2, grid: 4, c, xlabel: 'hours, 0 to 12', series: [{ data: line(!p.drug), color: c.muted, dash: [4, 4], width: 1.4 }, { data: line(p.drug), color: c.accent, width: 2.6 }] }); for (const [v, t] of [[-0.3, 'none'], [0, '1'], [1, '10'], [2, '100'], [3, '1,000']]) label(ctx, t, 52, my(v) + 4, { color: c.muted, size: 10, align: 'right' });
      label(ctx, 'viruses outside', mx(12) + 6, my(L(outside(12, p.drug))) + 4, { color: c.accent, size: 11 }); label(ctx, p.drug ? 'without medicine' : 'with medicine', mx(12) + 6, my(L(outside(12, !p.drug))) + 4, { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.hours), my(L(outside(p.hours, p.drug))), 5, 0, TAU); ctx.fill();
    },
  };
}

// ---------- 2. alive or not? ----------

function test(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(27), low = s.low, Q = new T.Quaternion(), eu = new T.Euler(), up = new T.Vector3(0, 1, 0), v3 = new T.Vector3();
  root.add(s.box(10.4, 0.16, 3.4, 'wood', { at: [0, 0.08, 0.1] }));
  // A bacterium cut lengthwise: outer skin, inner skin, a ring of DNA, thousands of protein factories.
  const A = [-2.45, 2.55, 0], LEN = 1.05, RR = 0.92, halfRod = (r, name, extra = 0) => { const prof = Array.from({ length: 41 }, (_, i) => { const y = -1 + (i / 40) * 2, a = Math.abs(y); return [a < 0.5 ? r : Math.sqrt(Math.max(0, 1 - ((a - 0.5) / 0.5) ** 2)) * r + 1e-4, Math.sign(y) * (a < 0.5 ? (a / 0.5) * LEN : LEN + ((a - 0.5) / 0.5) * r)]; }); const m = s.lathe(prof, name, { from: Math.PI / 2 - extra, arc: Math.PI + extra * 2, seg: 56, side: 'double', rough: 0.45 }); m.rotation.z = Math.PI / 2; m.position.set(...A); root.add(m); return m; };
  halfRod(RR, 'teal'); halfRod(RR * 0.92, 'orange'); halfRod(RR * 0.87, s.tone('sand').lerp(s.tone('white'), s.c.dark ? 0 : 0.35)); const hairs = show(root, s.many(new T.CylinderGeometry(0.008, 0.014, 0.34, 5).translate(0, 0.17, 0), 90, 'teal', { cast: false })); for (let i = 0; i < 90; i++) { const a = rand.range(Math.PI * 0.62, Math.PI * 2.38) + Math.PI / 2, x = rand.range(-LEN, LEN), d = [0, Math.cos(a), Math.sin(a)]; if (d[2] > 0.15) { hairs.hide(i); continue; } Q.setFromUnitVectors(up, v3.set(rand.range(-0.3, 0.3), d[1], d[2]).normalize()); hairs.turn(i, A[0] + x, A[1] + d[1] * RR, d[2] * RR, 1, Q); } hairs.done();
  root.add(s.tube(Array.from({ length: 24 }, (_, i) => [A[0] + LEN + RR + i * 0.0 + 0.0 - 0.05 - (2 * (LEN + RR)) - i * 0.042, A[1] + Math.sin(i * 0.75) * 0.16, -0.1 + Math.cos(i * 0.75) * 0.12]), 0.028, 'teal', { seg: 120 }));
  const loop = []; for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU; loop.push([A[0] + Math.cos(a) * 0.78 + 0.16 * Math.sin(a * 11), A[1] + Math.sin(a) * 0.32 + 0.14 * Math.cos(a * 13 + 1), -0.12 + 0.13 * Math.sin(a * 9)]); } const dna = s.tube(loop, 0.03, 'blue', { closed: true, seg: low ? 260 : 620, rough: 0.4 }); dna.material = dna.material.clone(); root.add(dna);
  const NR = 150, ribo = show(root, s.many('ball', NR, 'violet', { r: 0.052 })); for (let i = 0; i < NR; i++) { let x, y; do { x = rand.range(-1.75, 1.75); y = rand.range(-0.72, 0.72); } while (Math.hypot(Math.max(0, Math.abs(x) - LEN), y) > 0.74 || (Math.abs(x) < 0.85 && Math.abs(y) < 0.42)); ribo.at(i, A[0] + x, A[1] + y, -0.02 - 0.3 * rand()); } ribo.done(); ribo.mesh.material = ribo.mesh.material.clone();
  const pumps = show(root, s.many(new T.CylinderGeometry(0.05, 0.05, 0.13, 10), 44, 'gold', { rough: 0.35 })); for (let i = 0; i < 44; i++) { const u = i / 44, P = 4 * LEN + TAU * 0.85, d = u * P; let x, y, nx, ny; if (d < 2 * LEN) { x = -LEN + d; y = 0.85; nx = 0; ny = 1; } else if (d < 2 * LEN + Math.PI * 0.85) { const a = Math.PI / 2 - (d - 2 * LEN) / 0.85; nx = Math.cos(a); ny = Math.sin(a); x = LEN + nx * 0.85; y = ny * 0.85; } else if (d < 4 * LEN + Math.PI * 0.85) { x = LEN - (d - 2 * LEN - Math.PI * 0.85); y = -0.85; nx = 0; ny = -1; } else { const a = -Math.PI / 2 - (d - 4 * LEN - Math.PI * 0.85) / 0.85; nx = Math.cos(a); ny = Math.sin(a); x = -LEN + nx * 0.85; y = ny * 0.85; } Q.setFromUnitVectors(up, v3.set(nx, ny, 0)); pumps.turn(i, A[0] + x, A[1] + y, 0.02, 1, Q); } pumps.done(); pumps.mesh.material = pumps.mesh.material.clone();
  // The virus, twenty times enlarged against it and cut in half: coat, spikes, eight strands of genes. That is all.
  const V = [2.85, 2.55, 0], VR = 1.12, dome = (r, name) => { const m = s.mesh(new T.SphereGeometry(r, 56, 34, Math.PI, Math.PI), name, { side: 'double', rough: 0.5 }); m.position.set(...V); root.add(m); return m; }; dome(VR, 'violet'); dome(VR * 0.9, s.tone('violet').lerp(s.tone('white'), 0.45)); root.add(s.ring(VR * 0.95, VR * 0.055, s.tone('violet').lerp(s.tone('white'), 0.2), { at: V }));
  const spike = s.sculpt([{ limb: [[0, 0, 0], [0, 0.2, 0]], r: [0.045, 0.05] }, ...[0, 1, 2].map((i) => ({ ball: [Math.cos(i * 2.094) * 0.06, 0.28, Math.sin(i * 2.094) * 0.06], r: [0.065, 0.08, 0.065] }))], 'red', { cell: low ? 0.05 : 0.026, melt: 0.03 }).geometry, spikes = show(root, s.many(spike, 90, 'red', { rough: 0.5 })); let k = 0; for (let i = 0; i < 170 && k < 90; i++) { const y = 1 - (2 * (i + 0.5)) / 170, a = i * 2.39996, m = Math.sqrt(1 - y * y), d = [Math.cos(a) * m, y, Math.sin(a) * m]; if (d[2] > 0.02) continue; Q.setFromUnitVectors(up, v3.set(...d)); spikes.turn(k++, V[0] + d[0] * VR, V[1] + d[1] * VR, d[2] * VR, 1, Q); } for (let i = 0; i < 26 && k < 90; i++) { const a = (i / 26) * TAU; Q.setFromUnitVectors(up, v3.set(Math.cos(a), Math.sin(a), 0)); spikes.turn(k++, V[0] + Math.cos(a) * VR, V[1] + Math.sin(a) * VR, 0, 1, Q); } spikes.show(k).done();
  const strands = show(root, s.many(coil(s, 0.085, 1), 8, 'blue', { rough: 0.4 })); for (let i = 0; i < 8; i++) { const a = (i / 7) * TAU, r = i < 7 ? 0.56 : 0; eu.set(0.1 * Math.sin(i * 3), 0, 0.12 * Math.cos(i * 2)); Q.setFromEuler(eu); strands.turn(i, V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r * 0.55, -0.18 - (i % 2) * 0.1, [1, 0.8 + 0.12 * (i % 3), 1], Q); } strands.done(); strands.mesh.material = strands.mesh.material.clone(); const dot = s.ball(0.055, 'red', { at: [A[0] + 1.35, A[1] + 0.98, 0.1], glow: 0.35, seg: 16 }); root.add(dot);
  for (const [x, y] of [[A[0] - 0.9, A[1] - RR], [A[0] + 0.9, A[1] - RR], [V[0], V[1] - VR]]) root.add(s.cyl(0.035, y - 0.14, 'steel', { at: [x, 0.16 + (y - 0.14) / 2 - 0.0, -0.25] })); for (const x of [A[0], V[0]]) root.add(s.cyl(0.5, 0.05, 'steel', { at: [x, 0.19, -0.25] }));
  // Two dishes: bacteria on food, and viruses on the same food, with or without living cells.
  const D = [[-2.45, 0.16, 1.15], [2.85, 0.16, 1.15]]; D.forEach((d) => { const g = petriDish(s, { r: 0.72 }); g.position.set(...d); root.add(g); }); const left = show(root, s.many(new T.CapsuleGeometry(0.02, 0.05, 3, 8).rotateZ(Math.PI / 2), 420, 'teal', { cast: false })), right = show(root, s.many('ball', 420, 'red', { r: 0.014, cast: false })), hosts = show(root, s.many(new T.CapsuleGeometry(0.02, 0.05, 3, 8).rotateZ(Math.PI / 2), 60, 'teal', { cast: false })), SP = (() => { const out = [[0, 0]]; while (out.length < 420) { const q = out[rand.int(Math.max(0, Math.floor(out.length * 0.4)), out.length - 1)], a = rand() * TAU, x = q[0] + Math.cos(a) * 0.07, y = q[1] + Math.sin(a) * 0.07; if (Math.hypot(x, y) < 0.62) out.push([x, y]); } return out.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); })();
  let time = 0, clock = 1; const T1 = TESTS, now = () => T1.find((q) => q.value === p.test), tags = [A, V].map((q, i) => s.label('', () => root.visible && [q[0], q[1] + (i ? 1.62 : 1.18), 0], { side: 'top' }));
  s.label('bacterium: a cell', () => root.visible && [A[0], 0.4, -0.1], { side: 'center', plain: true }); s.label('virus, 20 times larger', () => root.visible && [V[0], 0.4, -0.1], { side: 'center', plain: true });
  s.anchor('small', () => root.visible && dot.position); s.anchor('cellPart', () => root.visible && ({ genes: [A[0] + 0.72, A[1] + 0.2, 0.05], build: [A[0] + 1.3, A[1] - 0.25, 0.05], energy: [A[0] - 0.4, A[1] + 0.86, 0.1], multiply: [D[0][0], 0.45, D[0][2]], evolve: [A[0] + 0.72, A[1] + 0.2, 0.05] })[p.test]); s.anchor('virusPart', () => root.visible && (p.test === 'genes' || p.test === 'evolve' ? [V[0] + 0.5, V[1] + 0.25, 0.05] : p.test === 'multiply' ? [D[1][0], 0.42, D[1][2]] : [V[0] - 0.1, V[1] - 0.55, 0.1])); s.anchor('dishes', () => root.visible && [D[1][0] + 0.2, 0.42, D[1][2] + 0.1]);
  const glowOn = (m, on, t) => { m.emissive ??= new T.Color(); m.emissive.copy(m.color); m.emissiveIntensity = on ? 0.35 + 0.25 * Math.sin(t * 4) : 0; m.needsUpdate = false; }, renew = () => { time = 0; };
  return {
    root, renew,
    update(dt, t) {
      time += dt; const q = now(), both = q.value === 'genes' || q.value === 'evolve'; for (const [m, on] of [[dna.material, both], [ribo.mesh.material, q.value === 'build'], [pumps.mesh.material, q.value === 'energy'], [strands.mesh.material, both]]) { m.emissive.set(both && (m === dna.material || m === strands.mesh.material) ? '#4aa3ff' : '#ffb000'); m.emissiveIntensity = on ? 0.4 + 0.3 * Math.sin(t * 4) : 0; }
      // One division every second or so: three hours in ten seconds.
      const g = q.value === 'multiply' ? time : 2, n = Math.min(420, Math.round(3 * 2 ** (g / 1.25))), nv = p.host && q.value === 'multiply' ? Math.min(420, Math.round(3 * 6 ** Math.max(0, time / 3 - 0.6))) : 6, alive = p.host && q.value === 'multiply' ? 60 : 0; for (let i = 0; i < 420; i++) { const [x, z] = SP[i]; eu.set(0, i * 2.4, 0); Q.setFromEuler(eu); left.turn(i, D[0][0] + x, 0.262, D[0][2] + z * 0.98, i < n ? 1 : 0, Q); const a = i * 2.39996, r = 0.62 * Math.sqrt((i + 0.5) / 420); right.at(i, D[1][0] + Math.cos(a) * r, 0.27 + 0.004 * Math.sin(t * 3 + i), D[1][2] + Math.sin(a) * r, i < nv ? 1.25 : 0); } left.done(); right.done();
      const eaten = clamp((nv - 12) / 380, 0, 1); for (let i = 0; i < 60; i++) { const a = i * 2.39996 + 0.4, r = 0.6 * Math.sqrt((i + 0.5) / 60); eu.set(0, i, 0); Q.setFromEuler(eu); hosts.turn(i, D[1][0] + Math.cos(a) * r, 0.258, D[1][2] + Math.sin(a) * r, i < alive && i >= eaten * 60 ? 1 : 0, Q); } hosts.done(); tags[0].set(q.cell); tags[1].set(q.virus);
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', q.label); s.read('b', `Bacterium: ${q.cell}. Virus: ${q.virus}`); s.read('c', q.value === 'multiply' ? (p.host ? 'With living cells: thousands of viruses' : 'On food alone: nothing happens') : q.value === 'build' ? 'A virus has no protein factories' : q.value === 'energy' ? 'A virus does not eat or breathe' : 'Both pass on genes, with small mistakes');
    },
    chart(ctx, w, h, c) {
      const thin = w < 520, x0 = thin ? 78 : 150, W = (w - x0 - (thin ? 6 : 20)) / 5, SHORT = ['genes', 'builds', 'feeds', 'multiplies', 'evolves']; TESTS.forEach((q, i) => { const on = q.value === p.test, x = x0 + W * (i + 0.5); if (on) { ctx.fillStyle = c.accent; ctx.globalAlpha = 0.13; ctx.fillRect(x - W / 2 + 3, 8, W - 6, h - 18); ctx.globalAlpha = 1; } const words = (thin ? SHORT[i] : q.label).split(' '), cut = thin ? 9 : q.label.length > 14 ? Math.ceil(words.length / 2) : words.length; label(ctx, words.slice(0, cut).join(' '), x, 26, { color: on ? c.ink : c.muted, size: 11, align: 'center' }); if (cut < words.length) label(ctx, words.slice(cut).join(' '), x, 39, { color: on ? c.ink : c.muted, size: 11, align: 'center' }); [q.cell, q.virus].forEach((v, r) => label(ctx, thin && v.length > 4 ? 'in a cell' : v, x, 66 + r * 34, { color: v === 'yes' ? c.good : v === 'no' ? c.bad : c.warn, size: v.length > 4 ? 11 : 13, align: 'center', weight: 700 })); }); ['bacterium', 'virus'].forEach((t, r) => label(ctx, t, x0 - (thin ? 8 : 26), 66 + r * 34, { color: c.ink, size: 12, align: 'right' }));
    },
  };
}

// ---------- 3. the changing coat ----------

function coat(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(58), low = s.low, Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), K = [0.75, 0.32, 0];
  root.add(s.box(9.8, 0.16, 3.4, 'wood', { at: [0, 0.08, 0.1] })); const small = virus(s, { r: 0.72 }); small.position.set(-3.25, 2.95, -0.2); root.add(small, s.cyl(0.03, 2.1, 'steel', { at: [-3.25, 1.2, -0.2] }), s.cyl(0.42, 0.05, 'steel', { at: [-3.25, 0.19, -0.2] })); root.add(s.tube([[-2.55, 3.1, 0.05], [-1.6, 3.35, 0.1], [K[0] - 1.35, 3.1, 0]], 0.012, 'muted', { cast: false }));
  const jab = syringe(s, { l: 1.7 }); jab.position.set(-2.55, 0.37, 1.15); jab.rotation.y = 0.3; root.add(jab);
  // One spike of the coat as beads: three equal parts, each a stalk and a round head.
  const patch = s.cyl(1.35, 0.2, s.tone('violet').lerp(s.tone('white'), 0.3), { at: [K[0], K[1], 0], rough: 0.6 }); root.add(patch); const lip = show(root, s.many('ball', 150, 'violet', { r: 0.1 })); for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = 1.32 * Math.sqrt((i + 0.5) / 150); lip.at(i, K[0] + Math.cos(a) * r, K[1] + 0.1, Math.sin(a) * r); } lip.done();
  const HEAD = 230, STALK = 100, PER = HEAD + STALK, B = [], lobe = (m) => { const a = (m / 3) * TAU + 0.55; return [Math.cos(a) * 0.44, 3.05, Math.sin(a) * 0.44]; }, inOther = (q, m) => [0, 1, 2].some((o) => { if (o === m) return false; const c = lobe(o); return ((q[0] - c[0]) / 0.52) ** 2 + ((q[1] - c[1]) / 0.72) ** 2 + ((q[2] - c[2]) / 0.52) ** 2 < 0.82; });
  const SITE = [[0.75, 0.45], [0.1, 0.75], [-0.7, 0.35], [0.45, -0.35], [-0.35, -0.3]]; // places where antibodies grip: [turn around the head, height]
  for (let m = 0; m < 3; m++) { const base = (m / 3) * TAU + 0.55, c = lobe(m); for (let i = 0; i < PER; i++) { if (i < HEAD) { const y = 1 - (2 * (i + 0.5)) / HEAD, a = i * 2.39996 + base, r = Math.sqrt(1 - y * y), q = [c[0] + Math.cos(a) * r * 0.54, c[1] + y * 0.74, c[2] + Math.sin(a) * r * 0.54]; let turn = a - base; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); B.push({ m, i, q, hidden: inOther(q, m), turn, y }); } else { const u = (i - HEAD) / STALK, a = base + u * TAU * 5.5, twist = base + u * 1.6, r = 0.19; B.push({ m, i, q: [Math.cos(twist) * r + Math.cos(a * 2) * 0.13, K[1] + 0.15 + u * 2.25, Math.sin(twist) * r + Math.sin(a * 2) * 0.13], hidden: false, turn: 9, y: 0 }); } } }
  const beads = show(root, s.many('ball', B.length, 'red', { r: 0.083, rough: 0.5, seg: low ? 1 : 3 })), tones = ['red', '#c65a43', '#a93f3b'].map((n) => s.tone(n)), birds = ['#4f7f9c', '#3f6d8a', '#5f8fa8'].map((n) => s.tone(n)); B.forEach((b, j) => beads.at(j, ...b.q, b.hidden ? 0 : 1)); beads.done();
  // Which blocks change, and in what year: 3.6 of 329 per year, most of them where antibodies grip. The grip halves with every step, 1.2 steps a year (both rates: Smith et al. 2004).
  const near = (b, k) => Math.hypot(b.turn - SITE[k][0] * 1.1, (b.y - SITE[k][1]) * 1.2) < 0.36, pool = Array.from({ length: HEAD }, (_, i) => i).filter((i) => !B[i].hidden), grip = pool.filter((i) => SITE.some((_, k) => near(B[i], k))), order = []; while (order.length < 37) { const i = rand() < 0.8 ? rand.pick(grip) : rand.pick(pool); if (!order.includes(i)) order.push(i); } const YEAR = new Map(order.map((i, n) => [i, (n + 1) / 3.6]));
  // Antibodies: Y-shaped, each made for one of the places.
  const Y = s.sculpt([{ limb: [[0, 0.62, 0], [0, 0.06, 0]], r: [0.1, 0.12] }, { ball: [0, 0.68, 0], r: 0.14 }, { limb: [[0, 0.02, 0], [0.3, -0.34, 0]], r: [0.105, 0.12] }, { limb: [[0, 0.02, 0], [-0.3, -0.34, 0]], r: [0.105, 0.12] }, { ball: [0.33, -0.4, 0], r: 0.13 }, { ball: [-0.33, -0.4, 0], r: 0.13 }, { ball: [0.36, -0.53, 0], r: 0.07, cut: true, melt: 0.02 }, { ball: [-0.36, -0.53, 0], r: 0.07, cut: true, melt: 0.02 }], 'blue', { cell: low ? 0.07 : 0.034, melt: 0.09, rough: 0.45 });
  const AB = []; for (let m = 0; m < 3; m++) SITE.forEach((_, k) => { const list = B.filter((b) => b.m === m && b.i < HEAD && !b.hidden && near(b, k)); if (list.length < 5) return; const at = list.reduce((a, b) => a.map((x, j) => x + b.q[j] / list.length), [0, 0, 0]), c = lobe(m), d = new T.Vector3(at[0] - c[0], (at[1] - c[1]) * 0.55, at[2] - c[2]).normalize(); if (d.z > -0.45) AB.push({ ids: list.map((b) => b.i), at, d, k, m }); }); AB.sort((a, b) => b.d.z - a.d.z); AB.length = Math.min(6, AB.length);
  AB.forEach((q, i) => { q.g = s.group(Y.clone()); q.g.children[0].position.set(-0.33, 0.53, 0); root.add(q.g); q.w = i * 1.9; q.hold = 1; q.turn = new T.Quaternion().setFromUnitVectors(up, q.d).multiply(new T.Quaternion().setFromAxisAngle(up, i * 1.3)); });
  let clock = 1, changed = 0, stuck = 0; const differs = (i) => { const y = YEAR.get(i); return y !== undefined && y > Math.min(p.shot, p.year) && y <= Math.max(p.shot, p.year); };
  function renew() { const ok = s.tone('orange'); changed = p.swap ? 0 : order.filter(differs).length; B.forEach((b, j) => beads.tint(j, p.swap ? birds[b.m] : differs(b.i) ? ok : tones[b.m])); for (const q of AB) q.fit = !p.swap && !q.ids.some(differs); stuck = AB.filter((q) => q.fit).length; }
  renew(); s.label('flu virus', () => root.visible && [-3.25, 4.0, -0.2], { side: 'top', plain: true }); s.label('one spike, enlarged', () => root.visible && [K[0], 4.05, 0], { side: 'top', plain: true }); s.label('vaccine', () => root.visible && [-2.55, 0.62, 1.2], { side: 'top', plain: true });
  const units = () => 1.2 * Math.abs(p.year - p.shot), fit = () => (p.swap ? 0 : 0.5 ** units());
  s.anchor('blocks', () => { const n = order.findLast ? [...order].reverse().find(differs) : order.find(differs), list = B.filter((b) => (n === undefined || p.swap ? b.i === order[0] : b.i === n) && !b.hidden).sort((a, b) => b.q[2] - a.q[2]); return root.visible && list[0]?.q; }); s.anchor('fits', () => { const q = AB.find((x) => x.fit) || AB[0]; return root.visible && q.g.position.clone().addScaledVector(q.d, 0.55); }); s.anchor('misses', () => { const q = AB.find((x) => !x.fit) || AB[1]; return root.visible && q.g.position.clone().addScaledVector(q.d, 0.55); }); s.anchor('needle', () => root.visible && [-2.55, 0.5, 1.2]);
  return {
    root, renew,
    update(dt, t) {
      small.rotation.set(0.2 * Math.sin(t * 0.3), t * 0.18, 0); for (const q of AB) { q.hold += ((q.fit ? 1 : 0) - q.hold) * Math.min(1, dt * 2.2); const away = 1 - q.hold, r = 0.08 + away * (0.75 + 0.22 * Math.sin(t * 0.9 + q.w)); q.g.position.set(q.at[0] + q.d.x * r, q.at[1] + q.d.y * r + away * 0.15 * Math.sin(t * 0.7 + q.w), q.at[2] + q.d.z * r); Q.setFromAxisAngle(v3.set(0.3, 0.6, 0.8).normalize(), away * 0.55 * Math.sin(t * 0.8 + q.w)); q.g.quaternion.copy(q.turn).premultiply(Q); }
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', p.swap ? 'A whole new coat: these antibodies do not fit' : changed === 0 ? 'The vaccine fits this virus' : `Virus and vaccine are ${fmt(Math.abs(p.year - p.shot), 0)} years apart`); s.read('b', p.swap ? 'A different kind of spike' : `${changed} of 329 blocks differ`); s.read('c', p.swap ? '0 of 6 antibodies hold' : `${stuck} of ${AB.length} antibodies hold`);
    },
    chart(ctx, w, h, c) {
      const D = Array.from({ length: 101 }, (_, i) => i / 10), saw = [[0, 1]]; for (let y = 0; y < 10; y++) { for (let i = 1; i <= 10; i++) saw.push([y + i / 10, 0.5 ** (1.2 * (i / 10))]); saw.push([y + 1, 1]); } const { mx, my } = plot(ctx, { x: 60, y: 12, w: w - 220, h: h - 38, xmin: 0, xmax: 10, ymin: 0, ymax: 1.05, grid: 2, c, xlabel: 'year of the virus, 0 to 10', series: [{ data: saw, color: c.muted, dash: [4, 3], width: 1.3 }, { data: D.map((y) => [y, 0.5 ** (1.2 * Math.abs(y - p.shot))]), color: c.accent, width: 2.6 }] }); label(ctx, 'full', 54, my(1) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'none', 54, my(0) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'grip of antibodies', mx(10) + 8, my(0.5 ** (1.2 * (10 - p.shot))) + (p.shot > 8 ? 4 : -2), { color: c.accent, size: 11 }); label(ctx, 'new vaccine each year', mx(10) + 8, my(0.72), { color: c.muted, size: 11 }); ctx.fillStyle = p.swap ? c.bad : c.accent; ctx.beginPath(); ctx.arc(mx(p.year), my(fit()), 5, 0, TAU); ctx.fill();
    },
  };
}
