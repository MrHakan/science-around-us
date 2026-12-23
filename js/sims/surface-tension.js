// The skin of water. Five scenes: a water strider in its dents, molecules pulling themselves into a ball,
// a wobbling soap bubble, cereal rings drawn together on milk, and tea that clings to the spout.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { water, cup, table } from '../sim/props.js';

export default {
  id: 'surface-tension',
  label: 'A water strider standing on a pond; every foot presses a small dent into the surface, which does not break',
  shadow: 6,
  camera: { under: true },
  views: {
    home: { from: [3, 4.2, 9.6], at: [0, 0.35, 0] },
    strider: { from: [3, 4.2, 9.6], at: [0, 0.35, 0] },
    foot: { from: [3.7, 1.9, 5.3], at: [1.3, 0.05, 1.35] },
    drop: { from: [1.8, 3, 9], at: [0, 2.1, 0] },
    bubble: { from: [1.6, 3.2, 9.6], at: [0, 2.1, 0] },
    cereal: { from: [0.8, 7, 7.2], at: [0, 0.5, 0.2] },
    slope: { from: [0.5, 3.9, 5.2], at: [0, 1, 0.35] },
    tea: { from: [2.2, 3.9, 11.2], at: [0, 2.6, 0] },
    lip: { from: [2.6, 3.9, 4.6], at: [1, 3.15, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'strider', options: [{ value: 'strider', label: 'Water strider' }, { value: 'drop', label: 'Drop' }, { value: 'bubble', label: 'Soap bubble' }, { value: 'cereal', label: 'Cereal in milk' }, { value: 'tea', label: 'Teapot' }] },
    size: { label: 'Length of the insect', min: 1, max: 12, step: 0.5, value: 1, unit: 'cm', digits: 1, when: (p) => p.mode === 'strider' },
    soap: { label: 'Soap in the water', value: false, when: (p) => p.mode === 'strider' },
    hold: { label: 'Hold the cube together', value: false, when: (p) => p.mode === 'drop' },
    cut: { label: 'Cut the drop open', value: false, when: (p) => p.mode === 'drop' },
    pin: { label: 'Add two metal pins', value: false, when: (p) => p.mode === 'cereal' },
    flat: { label: 'Keep the milk flat (impossible)', value: false, when: (p) => p.mode === 'cereal' },
    pour: { label: 'Speed of the tea', min: 5, max: 60, step: 1, value: 17, unit: 'cm/s', when: (p) => p.mode === 'tea' },
    sharp: { label: 'Sharp edge', value: false, when: (p) => p.mode === 'tea' },
    coat: { label: 'Water-repellent edge', value: false, when: (p) => p.mode === 'tea' },
  },
  actions: { again: 'Start again' },
  readouts: { a: 'Now', b: 'Forces', c: { strider: 'Surface tension', drop: 'Surface', bubble: 'Surface', cereal: 'Surface', tea: 'The edge' }, d: 'In short' },
  notes: {
    foot: { title: 'A foot in its dent', text: 'The foot has not broken through. The water is only bent, like a trampoline under a child.' },
    skin: { title: 'At the surface', text: 'A molecule here has neighbours on one side only, so it is pulled inwards.' },
    film: { title: 'A film with air inside', text: 'The soapy film is thinner than a hair and pulls together on all sides.' },
    ring: { title: 'Floating ring', text: 'The milk climbs a little at its edge. The ring sits in the middle of a tiny hill, tinted pink here.' },
    edge: { title: 'The edge of the spout', text: 'Here it is decided whether the tea lets go or runs round the corner.' },
  },
  anchors: ['leg', 'body', 'inside', 'corner', 'wand', 'hill', 'pin', 'wall', 'stream', 'dribble', 'cup', 'puddle'],
  chart: { height: 130, label: 'Chart for the scene: load and limit, surface over time, or how much tea dribbles' },

  build(s) {
    const { p } = s;
    const scenes = { strider: strider(s), drop: drop(s), bubble: bubble(s), cereal: cereal(s), tea: tea(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, pin() { if (p.mode === 'cereal') scenes.cereal.start(); } },
      act: { again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. water strider ----------

// A strider 1 cm long weighs about 10 mg. Four feet of 8 mm each lie on the water. The surface can pull a
// thin foot up with at most 2 × surface tension × length of the foot. Weight grows with size³, the feet only with size.
function strider(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(12), W = 8, D = 5.6, pool = water(s, { w: W, d: D, h: 1.9, nx: 100, nz: 70, opacity: 0.5 }); root.add(pool, s.ground(-2.08));
  root.add(s.box(W, 0.16, D, '#dccaa0', { tex: 'sand', r: 0, at: [0, -2.0, 0] })); for (let i = 0; i < 9; i++) root.add(s.blob(rand.range(0.1, 0.26), rand.pick(['stone', 'rock', '#b7a58c']), { bump: 0.16, seed: i + 3, seg: 3, squash: [1.25, 0.62, 1], tex: 'stone', texSize: 0.8, at: [rand.range(-3.6, 3.6), -1.86, rand.range(-2.3, 2.3)] }));
  const net = s.many('ball', 33 * 23, 'white', { r: 0.019, plain: true, cast: false }); root.add(net.mesh); let drawn = -1;
  // The insect: a slim body with folded wings and a silvery belly, big eyes, a beak to stab with and long feelers.
  const bug = s.group(); root.add(bug); const coat = '#5b4532', limb = '#4a3626';
  bug.add(s.sculpt([
    { limb: [[-0.82, 0.58, 0], [-0.45, 0.6, 0], [0.2, 0.65, 0]], r: [0.045, 0.115, 0.15], flat: [1, 0.86, 1] }, { limb: [[0.1, 0.66, 0], [0.7, 0.66, 0]], r: [0.155, 0.12] }, { ball: [0.88, 0.65, 0], r: [0.13, 0.095, 0.105] },
    { ball: [-0.1, 0.565, 0], r: [0.6, 0.075, 0.1], name: '#b9b1a0', melt: 0.02 }, { ball: [-0.28, 0.735, 0], r: [0.56, 0.028, 0.115], turn: [0, 0, 0.09], name: '#2f2620', melt: 0.012 }, { ball: [0.42, 0.775, 0], r: [0.24, 0.05, 0.11], name: '#7a5b3c', melt: 0.04 },
    ...[-1, 1].flatMap((k) => [{ ball: [0.93, 0.685, 0.095 * k], r: 0.062, name: '#201c1a', melt: 0.008 }, { ball: [0.4, 0.6, 0.12 * k], r: 0.075 }, { ball: [-0.05, 0.59, 0.12 * k], r: 0.075 }, { ball: [0.64, 0.6, 0.08 * k], r: 0.055 }]),
    { limb: [[1.0, 0.62, 0], [1.1, 0.5, 0], [1.02, 0.4, 0]], r: [0.032, 0.012], name: limb, melt: 0.03 },
  ], coat, { cell: 0.031, melt: 0.07, rough: 0.5 }));
  const thin = (pts, r) => s.loft(pts.map((at, i) => ({ at, r: r[i] })), limb, { seg: 10, steps: 8, rough: 0.5 });
  for (const k of [-1, 1]) bug.add(thin([[0.96, 0.7, 0.05 * k], [1.16, 0.85, 0.15 * k], [1.36, 0.83, 0.23 * k], [1.62, 0.66, 0.3 * k]], [0.02, 0.018, 0.02, 0.01]));
  // Feet: [start, end] of the part that lies on the water. Middle and hind legs carry the weight, the short front ones hardly any.
  const feet = [[[0.75, 2.05], [1.95, 1.72]], [[-1.2, 1.85], [-2.3, 1.5]], [[0.75, -2.05], [1.95, -1.72]], [[-1.2, -1.85], [-2.3, -1.5]]];
  feet.forEach(([a, b], i) => { const k = i < 2 ? 1 : -1, x = i % 2 ? -0.05 : 0.4; bug.add(thin([[x, 0.6, 0.1 * k], [lerp(x, a[0], 0.35), 0.98, 0.8 * k], [lerp(x, a[0], 0.75), 0.6, 1.55 * k], [a[0], 0.075, a[1]], [lerp(a[0], b[0], 0.5), 0.035, lerp(a[1], b[1], 0.5)], [b[0], 0.03, b[1]]], [0.058, 0.05, 0.036, 0.034, 0.03, 0.018])); });
  // The waxy hairs that keep the feet dry (in truth thousands of times finer).
  const hairs = s.many(new s.THREE.CylinderGeometry(0.002, 0.005, 1, 5), 4 * 44, limb, { r: 1, cast: false }), lean = new s.THREE.Quaternion(), away = new s.THREE.Vector3(), upright = new s.THREE.Vector3(0, 1, 0); bug.add(hairs.mesh);
  feet.forEach(([a, b], f) => { for (let i = 0; i < 44; i++) { const u = 0.04 + (i / 44) * 0.94, side = (i % 4) * 1.4 + 2.2, l = 0.09; away.set(0.45 * Math.sign(b[0] - a[0]), Math.sin(side), Math.cos(side)).normalize(); lean.setFromUnitVectors(upright, away); hairs.turn(f * 44 + i, lerp(a[0], b[0], u) + away.x * l * 0.6, lerp(0.06, 0.032, u) + away.y * l * 0.6, lerp(a[1], b[1], u) + away.z * l * 0.6, [1, l, 1], lean); } }); hairs.done();
  for (const k of [-1, 1]) bug.add(thin([[0.62, 0.6, 0.08 * k], [0.95, 0.44, 0.3 * k], [1.18, 0.22, 0.37 * k], [1.35, 0.03, 0.4 * k]], [0.05, 0.044, 0.028, 0.016]));
  const up = feet.flatMap(([a, b]) => [0.3, 0.7].map((u) => { const q = s.arrow('accent', { r: 0.035 }); root.add(q); return [q, lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; })), down = s.arrow('hot', { r: 0.055 }); root.add(down);
  const tag = s.label('', () => root.visible && [0, 1.5 + y0, 0], { side: 'top' });
  s.anchor('foot', () => root.visible && [1.4, 0.03 + y0, 1.88]); s.anchor('leg', () => root.visible && [-1.75, 0.03 + y0, 1.68]); s.anchor('body', () => root.visible && [0.1, 0.78 + y0, 0.1]);
  let y0 = 0, vy = 0, depth = 0, sunk = false, clock = 0, soapy = 0;
  // Millinewton: weight, and the most the surface can carry. Soap wets the feet, and a wet foot is not held up at all.
  const load = () => 0.0981 * p.size ** 3, limit = () => (p.soap ? 0 : 2 * 72 * 0.032 * p.size);
  return {
    root,
    start() { y0 = 0; vy = 0; sunk = false; depth = 0; clock = 1; },
    update(dt, t) {
      const F = load(), M = limit(), k = p.size, Lc = Math.max(0.17, 0.38 / Math.sqrt(k)); soapy += ((p.soap ? 1 : 0) - soapy) * Math.min(1, dt * 1.5);
      if (!sunk && F > M && (!p.soap || soapy > 0.6)) sunk = true; if (sunk && F < M && !p.soap) { sunk = false; y0 = 0; vy = 0; }
      // The real dent of a 1 cm strider is only 0.06 mm deep. It is drawn deeper so that it can be seen.
      const goal = sunk ? 0 : 0.22 * k ** 0.4; depth += (goal - depth) * Math.min(1, dt * 5);
      if (sunk) { vy += (-1.1 - vy * 1.4) * dt; y0 = Math.max(-1.75, y0 + vy * dt); } else y0 = -depth + 0.012 * Math.sin(t * 2.2);
      const hole = sunk ? 0.45 * Math.exp(y0 * 3) : 0, ring = sunk ? 0.06 * Math.exp(y0 * 1.2) : 0;
      const shape = (x, z) => { let h = 0; for (const [a, b] of feet) { const ux = b[0] - a[0], uz = b[1] - a[1], u = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1), d = Math.hypot(x - a[0] - ux * u, z - a[1] - uz * u); if (d < 6 * Lc) h -= (depth + hole) * Math.exp(-Math.max(0, d - 0.03) / Lc); } return h + ring * Math.sin(Math.hypot(x, z) * 5 - t * 6); };
      const now = depth + hole + ring * 10 + k * 0.01; if (Math.abs(now - drawn) > 0.0015 || ring > 0.004) { drawn = ring > 0.004 ? -1 : now; pool.set(shape); for (let i = 0; i < 33 * 23; i++) { const x = ((i % 33) - 16) * 0.243, z = (Math.floor(i / 33) - 11) * 0.243; net.at(i, x, shape(x, z) + 0.015, z); } net.done(); }
      bug.position.y = y0; bug.rotation.z = sunk ? 0.12 * Math.sin(y0 * 2) : 0;
      up.forEach(([q, x, z]) => { q.set([x, y0 + 0.12, z], [x, y0 + 0.12 + 0.55 * clamp(F / 1.5, 0.45, 1.5), z]); q.visible = !sunk; }); down.set([-0.35, y0 + 0.5, 0.05], [-0.35, y0 + 0.5 - 0.95 * clamp(F / 1.5, 0.5, 1.4), 0.05]); down.visible = !sunk;
      if ((clock += dt) < 0.1) return; clock = 0; const g = 0.01 * k ** 3; tag.set(`${fmt(k, k % 1 ? 1 : 0)} cm long, ${g < 1 ? `${fmt(g * 1000)} mg` : `${fmt(g, 1)} g`}`);
      s.read('a', sunk ? 'It has broken through and sinks' : 'It stands on the water'); s.read('b', `Weight ${fmt(F, 1)} mN, the surface can carry ${fmt(M, 1)} mN`); s.read('c', `${p.soap ? 37 : 72} mN per metre`); s.read('d', p.soap ? 'Soap wets the feet, so they slip through' : F < M ? `It could carry ${M / F > 2 ? `${fmt(M / F)} insects like itself` : 'hardly more'}` : 'Too heavy for its feet');
    },
    chart(ctx, w, h, c) {
      const a = [], b = []; for (let k = 1; k <= 12; k += 0.25) { a.push([k, Math.min(60, 0.0981 * k ** 3)]); b.push([k, p.soap ? 0 : 4.61 * k]); }
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 1, xmax: 12, ymax: 60, c, xlabel: 'length (cm)', series: [{ data: b, color: c.accent, width: 3 }, { data: a.filter((q) => q[1] < 60), color: c.hot, width: 3 }] });
      label(ctx, 'the most the skin can carry', mx(12) - 4, p.soap ? my(0) - 6 : my(30), { color: c.accent, align: 'right' }); label(ctx, 'weight', mx(7.9), my(56) + 4, { color: c.hot, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.size), my(Math.min(60, load())), 6, 0, 7); ctx.fill();
    },
  };
}

// ---------- 2. molecules pull themselves into a ball ----------

// 216 particles that attract each other at short range and repel when squeezed (Lennard-Jones), kept at a
// temperature at which they are liquid. They start as a cube, with no gravity.
function drop(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(2), n = 6, N = n ** 3, SC = 0.36, CY = 2.1, T0 = 0.6;
  const balls = s.many('ball', N, 'water', { r: 0.2 }); root.add(balls.mesh, s.ground(0));
  const X = new Float64Array(N * 3), V = new Float64Array(N * 3), F = new Float64Array(N * 3), near = new Uint8Array(N), mean = new Float64Array(N * 3), deep = s.tone('water'), skin = s.tone('yellow'), mix = new s.THREE.Color(), shade = new Float32Array(N), S = new Float64Array(N * 3);
  const force = () => { F.fill(0); near.fill(0); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = i * 3, b = j * 3, x = X[a] - X[b]; if (x > 2.5 || x < -2.5) continue; const y = X[a + 1] - X[b + 1]; if (y > 2.5 || y < -2.5) continue; const z = X[a + 2] - X[b + 2], r2 = x * x + y * y + z * z; if (r2 > 6.25) continue; const q = 1 / Math.max(0.7, r2), q6 = q * q * q, f = 24 * q * q6 * (2 * q6 - 1); F[a] += f * x; F[a + 1] += f * y; F[a + 2] += f * z; F[b] -= f * x; F[b + 1] -= f * y; F[b + 2] -= f * z; if (r2 < 2.2) { near[i] += 1; near[j] += 1; } } };
  const pull = s.arrow('hot', { r: 0.055 }), round = Array.from({ length: 6 }, () => { const a = s.arrow('accent', { r: 0.035 }); root.add(a); return a; }); root.add(pull);
  let time = 0, clock = 0, hist = [], surf = 150, iS = 0, iI = 0;
  const at = (i, k = 0) => [S[i * 3] * SC, CY + S[i * 3 + 1] * SC, S[i * 3 + 2] * SC + k];
  s.anchor('skin', () => root.visible && at(iS, 0.1)); s.anchor('inside', () => root.visible && at(iI, 0.15)); s.anchor('corner', () => root.visible && [0.95, CY + 0.95, 0.8]);
  return {
    root,
    start() { let i = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++, i++) { X.set([(x - (n - 1) / 2) * 1.12, (y - (n - 1) / 2) * 1.12, (z - (n - 1) / 2) * 1.12], i * 3); V.set([rand.gauss() * 0.7, rand.gauss() * 0.7, rand.gauss() * 0.7], i * 3); } S.set(X); mean.fill(0); shade.fill(0.5); time = 0; hist = []; clock = 1; force(); },
    update(dt) {
      if (!p.hold) time += dt; const steps = p.hold ? 0 : 4, h = 0.0085; for (let q = 0; q < steps; q++) { const c1 = Math.exp(-1.0 * h), c2 = Math.sqrt((1 - c1 * c1) * (T0 + 0.18 * Math.exp(-time / 5))); for (let i = 0; i < N * 3; i++) { V[i] = (V[i] + F[i] * h) * c1 + rand.gauss() * c2; V[i] = clamp(V[i], -6, 6); X[i] += V[i] * h; } force(); for (let i = 0; i < N; i++) { const k = i * 3, r = Math.hypot(X[k], X[k + 1], X[k + 2]); if (r > 5) { F[k] -= X[k] * 0.8; F[k + 1] -= X[k + 1] * 0.8; F[k + 2] -= X[k + 2] * 0.8; } } }
      let cx = 0, cy = 0, cz = 0; for (let i = 0; i < N; i++) { cx += X[i * 3] / N; cy += X[i * 3 + 1] / N; cz += X[i * 3 + 2] / N; } for (let i = 0; i < N; i++) { X[i * 3] -= cx; X[i * 3 + 1] -= cy; X[i * 3 + 2] -= cz; }
      const sm = Math.min(1, dt * 9); for (let i = 0; i < N * 3; i++) S[i] += (X[i] - S[i]) * sm; let bestI = 1e9; const e = Math.min(1, dt * 1.6); let count = 0;
      for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) mean[i * 3 + k] += (F[i * 3 + k] - mean[i * 3 + k]) * e; shade[i] += ((near[i] < (p.hold ? 6 : 9) ? 1 : 0) - shade[i]) * Math.min(1, dt * 5); if (shade[i] > 0.5) count += 1; const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2], a = Math.hypot(x, y, z + 0.3); if (a < bestI) { bestI = a; iI = i; } if (p.cut && z > 0.45) balls.hide(i); else balls.at(i, S[i * 3] * SC, CY + S[i * 3 + 1] * SC, S[i * 3 + 2] * SC, 1); balls.tint(i, mix.lerpColors(deep, skin, shade[i] * 0.85)); } balls.done(); surf += (count - surf) * Math.min(1, dt * 3);
      const want = (i) => { const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2]; return x * 0.75 + y * 0.6 + (p.cut ? -Math.abs(z - 0.1) * 1.5 : z * 0.35); }; if (!iS || time % 3 < dt || want(iS) < 1.2) { let b = -1e9; for (let i = 0; i < N; i++) { if (near[i] < 3 || near[i] > 9) continue; const v = want(i); if (v > b) { b = v; iS = i; } } }
      const a = at(iS, 0.24), L = 0.75, r = Math.hypot(a[0], a[1] - CY, 0.001); pull.set(a, [a[0] - (a[0] / r) * L, a[1] - ((a[1] - CY) / r) * L, a[2]]); const b = at(iI, 0.24); round.forEach((q, i) => { const u = (i / 6) * TAU; q.set(b, [b[0] + Math.cos(u) * 0.5, b[1] + Math.sin(u) * 0.5, b[2]]); q.visible = p.cut; });
      if ((clock += dt) < 0.1) return; clock = 0; hist.push([time, surf]); if (hist.length > 700) hist.shift();
      s.read('a', p.hold ? 'A cube of water molecules' : time < 2 ? 'Let go' : surf < 135 ? 'Nearly a ball' : 'Pulling itself together'); s.read('b', p.cut ? 'Inside: pulled from all sides. Surface: pulled inwards' : 'Every molecule pulls on its neighbours'); s.read('c', `${fmt(surf)} of ${N} molecules at the surface`); s.read('d', 'A ball has the smallest surface');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(25, time), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: Math.max(0, e - 60), xmax: e, ymin: 100, ymax: 180, c, xlabel: 'time', series: [{ data: hist, color: c.warn, width: 3 }] }); for (const v of [100, 140, 180]) label(ctx, String(v), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'molecules at the surface', mx(e) - 4, my(180) + 12, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. soap bubble ----------

function bubble(s) {
  const { THREE } = s, root = s.add(s.group()), R = 1.35, CY = 2.1, nu = 56, nv = 36; root.add(s.ground(-0.17), table(s, { w: 8.4, d: 4.2, h: 0.16 }));
  const geo = new THREE.SphereGeometry(R, nu, nv), base = geo.attributes.position.array.slice(), pos = geo.attributes.position, col = new Float32Array(pos.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = s.mesh(geo, 'white', { opacity: 0.42, vertexColors: true, rough: 0.12, cast: false, side: 'double' }); m.renderOrder = 4; root.add(m); m.position.y = CY; m.castShadow = true;
  // A square wire frame with a film in it: the bubble that came out of it is round all the same.
  // It stands in its foot next to the dish it was dipped into.
  const wand = s.group(), wire = 0.036; for (const k of [-1, 1]) wand.add(s.cyl(wire, 1.14, 'copper', { at: [0, 0.57 * k, 0], rot: [0, 0, Math.PI / 2] }), s.cyl(wire, 1.14, 'copper', { at: [0.57 * k, 0, 0] }), s.ball(wire, 'copper', { at: [0.57 * k, 0.57, 0], seg: 14 }), s.ball(wire, 'copper', { at: [0.57 * k, -0.57, 0], seg: 14 }));
  wand.add(s.box(1.11, 1.11, 0.008, 'pink', { opacity: 0.22, cast: false, r: 0 }), s.lathe([[0, -0.6], [0.05, -0.6], [0.058, -0.66], [0.05, -0.72], [0.045, -0.9], [0.062, -1.3], [0.05, -1.86], [0, -1.88]], 'wood', { tex: 'wood', seg: 24 }), s.cyl(0.32, 0.18, 'wood', { top: 0.27, at: [0, -1.92, 0] })); wand.position.set(-3.1, 2.01, 0); wand.rotation.y = 1.05; root.add(wand);
  const soap = s.group(s.lathe([[0, 0.05], [0.42, 0.05], [0.5, 0], [0.56, 0], [0.62, 0.08], [0.95, 0.3], [1.0, 0.34], [0.97, 0.36], [0.6, 0.14], [0, 0.1]], 'white', { rough: 0.2, seg: 64 }), s.cyl(0.84, 0.012, 'sky', { at: [0, 0.27, 0], opacity: 0.75, rough: 0.05, cast: false })), foam = s.many('ball', 34, 'white', { r: 0.1, opacity: 0.75, rough: 0.1, cast: false }), fr = s.rng(6); soap.add(foam.mesh); for (let i = 0; i < 34; i++) { const a = fr() * TAU, r = 0.35 + 0.42 * Math.sqrt(fr()); foam.at(i, Math.cos(a) * r, 0.28, Math.sin(a) * r, fr.range(0.35, 1)); } foam.done(); soap.position.set(-1.9, 0, 1.15); root.add(soap);
  const pink = s.tone('pink'), teal = s.tone('teal'), gold = s.tone('yellow'), blue = s.tone('blue'), mix = new THREE.Color(), arrows = Array.from({ length: 8 }, (_, i) => { const a = s.arrow('hot', { r: 0.035 }); root.add(a); return [a, (i / 8) * TAU + 0.2]; });
  let time = 0, clock = 0, ratio = 1, hist = [], a2 = 0, x0 = 0; const shape = (c, u) => 1 + a2 * 0.5 * (3 * c * c - 1) + 0.35 * a2 * a2 * Math.cos(3 * u) * (1 - c * c);
  s.anchor('film', () => root.visible && [x0 + 0.75, CY + 0.75, 0.8]); s.anchor('wand', () => root.visible && [-3.1, 2.6, 0.05]);
  return {
    root, start() { time = 0; hist = []; clock = 1; },
    update(dt, t) {
      time += dt; a2 = 0.55 * Math.exp(-time / 6.5) * Math.cos(time * 2.6); x0 = 0.2 - 1.1 * Math.exp(-time / 2.5); const vol = 1 / Math.cbrt(1 + 0.6 * a2 * a2 + 0.057 * a2 ** 3); // keeps the volume of air constant
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3] / R, y = base[i * 3 + 1] / R, z = base[i * 3 + 2] / R, f = R * vol * shape(x, Math.atan2(z, y)); pos.setXYZ(i, x * f, y * f, z * f); const q = 0.5 + 0.5 * Math.sin(y * 5.5 + 1.2 * Math.sin(x * 3 + t * 0.35) + t * 0.25), r = 0.5 + 0.5 * Math.sin(y * 9 + z * 2.5 - t * 0.3); mix.lerpColors(pink, teal, q); if (r > 0.5) mix.lerp(gold, (r - 0.5) * 1.1); else mix.lerp(blue, (0.5 - r) * 0.8); mix.toArray(col, i * 3); } pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); m.position.x = x0; m.position.y = CY + 0.04 * Math.sin(t);
      arrows.forEach(([a, u]) => { const c = Math.cos(u), n = Math.sin(u), r = R * vol * shape(c, 0), k = 0.3 + 0.55 * clamp(shape(c, 0) - 0.8, 0, 0.8); a.set([x0 + c * (r + 0.05), CY + n * (r + 0.05), 0.05], [x0 + c * (r + 0.05 - k), CY + n * (r + 0.05 - k), 0.05]); });
      if ((clock += dt) < 0.1) return; clock = 0;
      const ix = geo.index.array, P = pos.array; let A = 0, Vol = 0; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; A += Math.hypot(nx, ny, nz) / 2; Vol += (P[a] * nx + P[a + 1] * ny + P[a + 2] * nz) / 6; }
      ratio = Math.max(1, A / (4.836 * Vol ** (2 / 3)) / 1.0005); hist.push([time, (ratio - 1) * 100]); if (hist.length > 500) hist.shift();
      s.read('a', Math.abs(a2) > 0.05 ? 'The bubble wobbles' : 'The bubble is round'); s.read('b', 'The film pulls inwards, the air pushes back'); s.read('c', `${fmt((ratio - 1) * 100, 1)} % more surface than a ball`); s.read('d', 'Same air, smallest film: a ball');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(18, time), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: Math.max(0, e - 45), xmax: e, ymax: 14, c, xlabel: 'time', series: [{ data: hist, color: c.warn, width: 3 }] }); for (const v of [0, 10]) label(ctx, `${v} %`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'extra surface compared with a ball', mx(e) - 4, my(14) + 12, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 4. cereal ----------

// A smooth turned profile through a few points.
const smooth = (pts, n = 8) => pts.slice(1).flatMap((b, i) => { const a = pts[i], z = pts[i - 1] || a, c = pts[i + 2] || b; return Array.from({ length: n }, (_, j) => { const t = (j + (i ? 1 : 0)) / (i ? n : n - 1), t2 = t * t, t3 = t2 * t; return [0, 1].map((k) => 0.5 * (2 * a[k] + (b[k] - z[k]) * t + (2 * z[k] - 5 * a[k] + 4 * b[k] - c[k]) * t2 + (3 * a[k] - z[k] - 3 * b[k] + c[k]) * t3)).map((v, k) => (k ? v : Math.max(0, v))); }); });

// A baked ring of oats: never quite round, pitted, browner on top.
function hoop(s, seed, [light, dark]) {
  const g = new s.THREE.TorusGeometry(0.255, 0.112, s.low ? 10 : 22, s.low ? 24 : 60), P = g.attributes.position, C = new Float32Array(P.count * 3), A = s.tone(light), B = s.tone(dark), mix = new s.THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(y, x), q = Math.hypot(x, y) - 0.255, b = Math.atan2(z, q);
    const grain = (f, o) => Math.sin(x * f + o) * Math.sin(y * f * 1.13 + 2.1 * Math.sin(z * f * 0.7 + o)) * Math.sin(z * f * 1.7 + 1.9 * Math.sin(x * f * 0.6 - o)), pit = 0.45 * grain(29, seed) + 0.6 * grain(83, seed * 2.3) + 0.5 * grain(131, seed * 1.7), k = 1 + 0.07 * Math.sin(2 * a + seed) + 0.05 * Math.sin(3 * a - seed * 2) + 0.1 * pit, r = 0.255 + q * k;
    P.setXYZ(i, Math.cos(a) * r, -z * k * 0.95, Math.sin(a) * r); mix.lerpColors(A, B, clamp(0.28 + 0.3 * Math.sin(b) * -1 + 0.2 * Math.sin(2 * a + seed * 3) - 0.75 * pit, 0, 1)).toArray(C, i * 3);
  }
  g.setAttribute('color', new s.THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}

// Rings 12 mm wide in a bowl 10 cm wide (1 unit = 16 mm). Each floating thing bends the milk, and the bend dies
// away over 2.7 mm. Rings climb the slopes of other rings, metal pins slide down into the dents of other pins.
function cereal(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(23), R = 3, LC = 0.17, Y = 1, N = 15, RO = 0.375, NR = 44, NA = 110; root.add(s.ground(-0.2), table(s, { w: 13, d: 9.6, h: 0.18, name: 'darkwood' }));
  root.add(s.lathe(smooth([[1.28, 0.1], [1.34, 0], [1.6, 0], [1.68, 0.14], [2.45, 0.4], [3.08, 0.98], [3.34, 1.62], [3.43, 1.76], [3.5, 1.72], [3.47, 1.55], [3.24, 0.9], [2.62, 0.34], [1.8, 0.14], [0, 0.06]], 8), 'teal', { rough: 0.24, seg: 96 }));
  root.add(s.box(8.6, 0.03, 7.4, '#a9bcc0', { tex: 'fabric', texSize: 0.9, r: 0.014, at: [0, 0.012, 0] }));
  const spoon = s.group(s.sculpt([{ ball: [0, 0.24, -1.75], r: [0.5, 0.17, 0.72] }, { ball: [0, 0.42, -1.75], r: [0.44, 0.24, 0.64], cut: true, melt: 0.03 }, { limb: [[0, 0.24, -1.12], [0, 0.16, -0.4], [0, 0.15, 0.7], [0, 0.17, 1.6]], r: [0.1, 0.1, 0.13, 0.19], flat: [1, 0.4, 1] }], 'steel', { cell: 0.055, melt: 0.14, rough: 0.22 })); spoon.position.set(4.0, 0, 0.5); spoon.rotation.y = -0.12; root.add(spoon);
  const rings = [3, 8, 21, 34].map((seed, i) => s.mesh(hoop(s, seed, i === 3 ? ['#cf7f3c', '#8f4a20'] : ['#dcae69', '#a3672f']), '#ffffff', { vertexColors: true, rough: 0.88 }));
  const geo = new THREE.BufferGeometry(), P = new Float32Array((NR * NA + 1) * 3), ix = []; for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const r = ((i + 1) / NR) * (R + 0.14), a = (j / NA) * TAU, k = (i * NA + j + 1) * 3; P[k] = r * Math.cos(a); P[k + 2] = r * Math.sin(a); const j2 = (j + 1) % NA; if (!i) ix.push(0, j2 + 1, j + 1); else { const a0 = (i - 1) * NA + j + 1, a1 = (i - 1) * NA + j2 + 1, b0 = i * NA + j + 1, b1 = i * NA + j2 + 1; ix.push(a0, a1, b0, a1, b1, b0); } }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const tone3 = new Float32Array(P.length); geo.setAttribute('color', new THREE.BufferAttribute(tone3, 3)); const [high, low, flat] = ['#f2b9a0', '#8fb6d6', '#fffaf0'].map((q) => new THREE.Color(q)), hue = new THREE.Color(); const milk = s.mesh(geo, '#ffffff', { rough: 0.35, side: 'double', cast: false, vertexColors: true }); milk.frustumCulled = false; milk.position.y = Y; root.add(milk);
  const Q = Array.from({ length: N + 2 }, (_, i) => { const pin = i >= N, o = { x: 0, z: 0, u: 0, w: 0, pin, r: pin ? 0.34 : RO, sign: pin ? -1 : 1, m: pin ? s.group(s.lathe([[0, 0.03], [0.24, 0.024], [0.3, 0], [0.285, -0.022], [0.2, -0.034], [0, -0.036]], 'steel', { rough: 0.25 }), s.cyl(0.026, 0.4, 'steel', { top: 0.003, at: [0, 0.22, 0], seg: 16 })) : rings[i % 5 ? i % 3 : 3].clone() }; o.m.castShadow = false; if (!pin) o.m.rotation.set(0, i * 2.4, 0); root.add(o.m); return o; });
  const bend = (d) => Math.exp(-Math.max(0, d) / LC); let clock = 0, time = 0, hist = [], groups = N, swirl = 0, frame = 0, pair = [0, 1];
  const tops = [0, 1].map(() => { const a = s.arrow('hot', { r: 0.045 }); root.add(a); return a; });
  s.anchor('ring', () => root.visible && [Q[pair[0]].x, Y + 0.2, Q[pair[0]].z]); s.anchor('hill', () => root.visible && [(Q[pair[0]].x + Q[pair[1]].x) / 2, Y + 0.12, (Q[pair[0]].z + Q[pair[1]].z) / 2]); s.anchor('pin', () => root.visible && p.pin && [Q[N].x, Y + 0.05, Q[N].z]); s.anchor('wall', () => root.visible && [2.2, Y + 0.2, 2.15]);
  const live = () => (p.pin ? N + 2 : N);
  return {
    root,
    start() { let k = 0; for (const o of Q) { let ok = false; for (let tries = 0; !ok && tries < 400; tries++) { const a = rand() * TAU, r = Math.sqrt(rand()) * 2.35; o.x = r * Math.cos(a); o.z = r * Math.sin(a); ok = Q.slice(0, k).every((q) => Math.hypot(q.x - o.x, q.z - o.z) > 0.98); } o.u = o.w = 0; k += 1; } swirl = 1; time = 0; hist = []; clock = 1; },
    update(dt, t) {
      time += dt; swirl *= Math.exp(-dt / 7); const n = live();
      for (let i = 0; i < n; i++) { const o = Q[i], d0 = Math.hypot(o.x, o.z) || 1e-3; let ax = 0, az = 0;
        for (let j = 0; j < n; j++) { if (i === j) continue; const q = Q[j], x = q.x - o.x, z = q.z - o.z, d = Math.hypot(x, z) || 1e-3, gap = d - o.r - q.r; if (gap < 0) { ax += (x / d) * gap * 60; az += (z / d) * gap * 60; } else if (!p.flat) { const f = (o.sign * q.sign * 0.85 * Math.exp(-gap / (LC * 2.2))) / Math.sqrt(d); ax += (x / d) * f; az += (z / d) * f; } } // two bends that match attract each other (the reach is doubled here to save you time)
        const g = R - 0.02 - d0 - o.r; if (g < 0) { ax += (o.x / d0) * g * 60; az += (o.z / d0) * g * 60; } else if (!p.flat) { const f = o.sign * 0.7 * Math.exp(-g / (LC * 2.2)); ax += (o.x / d0) * f; az += (o.z / d0) * f; }
        // slow leftover currents in the milk
        const cu = swirl * (-o.z * 0.35 + 0.3 * Math.sin(o.z * 2.1 + t * 0.6)) + 0.05 * Math.sin(o.z * 1.7 + t * 0.21), cw = swirl * (o.x * 0.35 + 0.3 * Math.cos(o.x * 1.9 - t * 0.5)) + 0.05 * Math.cos(o.x * 1.6 - t * 0.17); o.u += (ax + (cu - o.u) * 2.2) * dt; o.w += (az + (cw - o.w) * 2.2) * dt; }
      for (let i = 0; i < n; i++) { const o = Q[i]; o.x += o.u * dt; o.z += o.w * dt; o.m.visible = true; let up = 1, dn = 1; if (!p.flat) { up *= 1 - 0.8 * bend(R + 0.1 - Math.hypot(o.x, o.z)); for (let j = 0; j < n; j++) if (j !== i) { const q = Q[j], b = 0.9 * bend(Math.hypot(q.x - o.x, q.z - o.z) - q.r - 0.15); if (q.pin) dn *= 1 - b; else up *= 1 - b; } } o.m.position.set(o.x, Y + (p.flat ? 0.03 : o.pin ? 0.02 - 0.13 * up : 0.13 * (dn - up) + 0.1 + 0.012 * Math.sin(t * 2 + i)), o.z); } for (let i = n; i < Q.length; i++) Q[i].m.visible = false;
      if (frame++ % 2 === 0) { const amp = p.flat ? 0 : 0.13; for (let k = 0; k < P.length; k += 3) { const x = P[k], z = P[k + 2]; let up = 1 - 0.8 * bend(R + 0.1 - Math.hypot(x, z)), dn = 1; for (let i = 0; i < n; i++) { const o = Q[i], dx = x - o.x, dz = z - o.z; if (dx > 1.2 || dx < -1.2 || dz > 1.2 || dz < -1.2) continue; const d = Math.hypot(dx, dz) - o.r; if (o.pin) dn *= 1 - (d > 0 ? bend(d) : 1); else up *= 1 - (d > 0 ? bend(d) : 0.5) * 0.97; } const y = amp * (dn - up); P[k + 1] = y; hue.lerpColors(flat, y > 0 ? high : low, Math.min(1, Math.abs(y) * 8)).toArray(tone3, k); } geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); }
      let best = 1e9; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(Q[i].x - Q[j].x, Q[i].z - Q[j].z), v = Math.abs(d - 1.0) + 0.25 * Math.hypot(Q[i].x, Q[i].z) - 0.12 * Q[i].z + (pair[0] === i && pair[1] === j ? -0.5 : 0); if (v < best) { best = v; pair = [i, j]; } }
      const [a, b] = pair.map((i) => Q[i]), d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, show = !p.flat && d < 1.7; tops[0].set([a.x, Y + 0.32, a.z], [a.x + ux * 0.42, Y + 0.38, a.z + uz * 0.42]); tops[1].set([b.x, Y + 0.32, b.z], [b.x - ux * 0.42, Y + 0.38, b.z - uz * 0.42]); tops.forEach((q) => { q.visible = show; });
      if ((clock += dt) < 0.1) return; clock = 0; const seen = new Set(); groups = 0; for (let i = 0; i < N; i++) { if (seen.has(i)) continue; groups += 1; const st = [i]; seen.add(i); while (st.length) { const q = st.pop(); for (let j = 0; j < N; j++) if (!seen.has(j) && Math.hypot(Q[q].x - Q[j].x, Q[q].z - Q[j].z) < RO * 2 + 0.07) { seen.add(j); st.push(j); } } }
      hist.push([time, groups]); if (hist.length > 700) hist.shift(); s.read('a', `${N} rings in ${groups} ${groups === 1 ? 'group' : 'groups'}`); s.read('b', p.flat ? 'No slopes, no pull' : 'Rings climb each other’s little hills'); s.read('c', p.flat ? 'Flat: only possible on a screen' : 'Milk bent by 1 to 2 mm round each ring'); s.read('d', p.pin ? 'Pins attract pins but push rings away' : p.flat ? 'They meet only by chance' : 'Floating things gather');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(40, time), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: Math.max(0, e - 70), xmax: e, ymax: 16, c, xlabel: 'time', series: [{ data: hist, color: c.warn, width: 3 }] }); for (const v of [1, 8, 15]) label(ctx, String(v), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'separate groups', mx(e) - 4, my(16) + 12, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 5. teapot ----------

// The tea turns with the edge as long as its grip (surface tension and wetting) can bend the moving stream. That gives
// a critical speed: U² = 2.5 · tension · (1 + cos contact angle) · r / (r + e) / (density · e), for a film e = 2.5 mm thick.
const TEA = { e: 0.0025, tension: 0.06, rho: 1000 }, critical = (p) => { const r = p.sharp ? 0.0003 : 0.003, wet = p.coat ? 0.36 : 1.9; return 100 * Math.sqrt((2.5 * TEA.tension * wet * (r / (r + TEA.e))) / (TEA.rho * TEA.e)); }, dribble = (p, U = p.pour) => 1 / (1 + Math.exp((U - critical(p)) / 1.3));

function tea(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(19), LX = 1.05, LY = 3.35; root.add(s.ground(-0.17), table(s, { w: 9.6, d: 4.2, h: 0.16 }));
  // Tilted pot (closed) with a spout that is cut open along the middle: glaze outside, bare clay on the cut.
  const glaze = { rough: 0.2, seg: 80 }, pot = s.group(
    s.lathe(smooth([[0, 0.05], [0.6, 0.05], [0.66, 0], [0.8, 0], [0.86, 0.08], [1.14, 0.3], [1.33, 0.68], [1.34, 1.05], [1.18, 1.42], [0.88, 1.7], [0.72, 1.78], [0.71, 1.86]]), 'accent', glaze),
    s.lathe(smooth([[0.78, 1.83], [0.79, 1.89], [0.7, 1.95], [0.4, 2.07], [0.12, 2.12], [0.08, 2.18], [0.16, 2.25], [0.17, 2.33], [0.1, 2.4], [0, 2.41]]), 'accent', glaze), s.lathe([[1.353, 0.8], [1.36, 0.88], [1.35, 0.98]], 'white', glaze),
    s.loft([{ at: [-1.02, 1.5, 0], r: [0.1, 0.17] }, { at: [-1.5, 1.72, 0], r: [0.09, 0.14] }, { at: [-1.96, 1.42, 0], r: [0.09, 0.13] }, { at: [-1.92, 0.84, 0], r: [0.09, 0.13] }, { at: [-1.55, 0.44, 0], r: [0.09, 0.14] }, { at: [-1.12, 0.42, 0], r: [0.1, 0.17] }], 'accent', { steps: 10, rough: 0.2 }));
  pot.position.set(-2.6, 3.46, 0); pot.rotation.z = -0.62; root.add(pot);
  // Lines along the cut: floor and roof of the channel, the underside, and the surface of the tea.
  const floor = [[-1.35, 3.14], [-0.95, 3.16], [-0.3, 3.22], [0.4, 3.3], [0.8, 3.34], [LX, LY]], roof = [[-1.35, 4.44], [-0.95, 4.33], [0, 4.1], [0.7, 3.94], [0.99, 3.89]], low = [[-1.2, 3.53], [-0.95, 3.52], [-0.3, 3.5], [0.4, 3.45], [LX, LY]];
  const along = (pts, x) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; return ay + (by - ay) * clamp((x - ax) / (bx - ax), 0, 1); }, xs = Array.from({ length: 19 }, (_, i) => -1.35 + (i / 18) * 2.34), deep = (x) => lerp(0.62, 0.36, clamp((x + 1.35) / 2.35, 0, 1));
  const spout = [true, false].map((sharp) => {
    const r = sharp ? 0.025 : 0.13, g = s.group(), arc = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [LX + Math.sin(a) * r, LY - r + Math.cos(a) * r]; }), rim = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [0.99 + Math.sin(a) * 0.055, 3.945 - Math.cos(a) * 0.055]; });
    const under = [[0.45, sharp ? 3.17 : 3.075], [-0.3, 3.05], [-0.95, 3.05], [-1.35, 3.12]], below = [...under].reverse().concat([[LX, LY - 2 * r]]), T = roof.map(([x, y]) => [x, y + 0.11]);
    // One skin: in along the channel, round the lip, back along the outside. Every station is a half oval behind the cut.
    const rows = [...xs.map((x) => [[x, along(roof, x)], [x * 0.975 + 0.026, along(floor, x * 0.975 + 0.026)], deep(x)]), ...rim.map((q, i) => [q, arc[i], 0.36 + 0.1 * (i / 12)]), ...[...xs].reverse().map((x) => [[x, along(T, x)], [x, along(below, x)], deep(x) + 0.1])], m = 18, P = [], I = [];
    for (const [[ax, ay], [bx, by], d] of rows) for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI, c = Math.cos(a); P.push((ax + bx) / 2 + ((ax - bx) / 2) * c, (ay + by) / 2 + ((ay - by) / 2) * c, -Math.sin(a) * d); }
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const shell = new THREE.BufferGeometry(); shell.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); shell.setIndex(I); shell.computeVertexNormals(); g.add(s.mesh(shell, 'accent', { side: 'double', rough: 0.2 }));
    const face = (pts) => s.extrude(pts, 0.012, '#dcb48f', { tex: 'bone', at: [0, 0, 0.002], cast: false }); g.add(face([...floor.slice(0, -1), ...arc, ...under]), face([...roof, ...rim.slice(1, -1), ...[...T].reverse()])); root.add(g); return { g, r, low, under };
  });
  // The tea that fills the spout up to the lip.
  const brew = (() => { const X = Array.from({ length: 24 }, (_, i) => -1.2 + (i / 23) * (LX + 1.18)), P = [], I = []; X.forEach((x) => { const y = along(low, x) + 0.05, lo = along(floor, x), hi = along(roof, x), v = clamp((2 * (y - lo)) / (hi - lo) - 1, -1, 1); P.push(x, y, 0.006, x, y, -Math.sqrt(1 - v * v) * deep(x), x, lo + 0.006, 0.006); }); for (let i = 0; i < 23; i++) { const a = i * 3, b = a + 3; I.push(a, b, a + 1, a + 1, b, b + 1, a, a + 2, b, a + 2, b + 2, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const flat = g.toNonIndexed(); flat.computeVertexNormals(); return s.mesh(flat, '#8a4a1c', { rough: 0.08, opacity: 0.9, side: 'double', cast: false }); })(); root.add(brew);
  const mug = cup(s, { r: 0.85, h: 1, drink: 'brown', level: 0.6 }); root.add(mug); const pool = s.cyl(1, 0.02, '#8a4a1c', { at: [-1.75, 0.012, 0], opacity: 0.8, rough: 0.08, cast: false }); root.add(pool);
  const N = s.low ? 420 : 640, balls = s.many('ball', N, 'brown', { r: 0.085, rough: 0.12, cast: false }); root.add(balls.mesh); const Q = Array.from({ length: N }, () => ({ s: 0, z: rand.range(-0.2, 0.2), h: rand(), cling: false, x: 0, y: 0, u: 0, v: 0, mode: 9 })); const force = s.arrow('hot', { r: 0.045 }); root.add(force);
  let emit = 0, next = 0, clock = 0, cupX = 2.4, share = 0.5, wet = 0; const amber = [s.tone('#74401b'), s.tone('#c07432')], tint = new THREE.Color();
  s.anchor('edge', () => root.visible && [LX + 0.08, LY - 0.08, 0.36]); s.anchor('stream', () => root.visible && [lerp(LX, cupX, 0.55), 2.35, 0.2]); s.anchor('dribble', () => root.visible && [-0.2, 3.03, 0.1]); s.anchor('cup', () => root.visible && [cupX + 0.4, 0.8, 0.7]); s.anchor('puddle', () => root.visible && [-1.6, 0.06, 0.4]);
  const walk = (S, d) => { let i = 0; while (i < S.length - 2 && d > S[i].l) { d -= S[i].l; i++; } const a = S[i], b = S[i + 1], f = Math.min(1, d / a.l); return [lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.nx, b.nx, f), lerp(a.ny, b.ny, f), i >= S.length - 2 && d >= a.l]; };
  const track = spout.map(({ r, low, under }) => { const q = low.slice(0, -1).map(([x, y]) => ({ x, y, nx: 0.05, ny: 1 })); for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; q.push({ x: LX + Math.sin(a) * r, y: LY - r + Math.cos(a) * r, nx: Math.sin(a), ny: Math.cos(a) }); } const lipStart = low.length - 1; q.push(...under.slice(0, 3).map(([x, y]) => ({ x, y, nx: 0, ny: -1 })), { x: -1.42, y: 3.03, nx: 0.2, ny: -0.98 }, { x: -1.75, y: 2.955, nx: 0.1, ny: -1 }); for (let i = 0; i < q.length - 1; i++) q[i].l = Math.hypot(q[i + 1].x - q[i].x, q[i + 1].y - q[i].y); let l0 = 0; for (let i = 0; i < lipStart; i++) l0 += q[i].l; return { q, l0, r }; });
  return {
    root, start() { Q.forEach((o) => { o.mode = 9; }); wet = 0; clock = 1; },
    update(dt, t) {
      const k = p.sharp ? 0 : 1, T = track[k]; spout[0].g.visible = p.sharp; spout[1].g.visible = !p.sharp; const D = dribble(p), U = 0.5 + p.pour * 0.045, crit = critical(p); share += (D - share) * Math.min(1, dt * 3);
      const bent = clamp((crit / p.pour) ** 2, 0, 1) * 1.15; // how far the free stream is still bent round the edge
      const G = 3.2, u0 = U * Math.cos(bent + 0.18), v0 = -U * Math.sin(bent + 0.18), fall = (-v0 * -1 + Math.sqrt(v0 * v0 + 2 * G * 2.4)) / G, land = LX + u0 * ((-(-v0) + Math.sqrt(v0 * v0 + 2 * G * 2.5)) / G); cupX += (clamp(land, 1.75, 3.6) - cupX) * Math.min(1, dt * 1.5); mug.position.set(cupX, 0, 0); void fall;
      emit += dt * (s.low ? 50 : 72); while (emit > 1) { emit -= 1; const o = Q[next]; next = (next + 1) % N; Object.assign(o, { mode: 0, s: rand() * 0.05, cling: rand() < D, h: rand(), z: rand.range(-0.24, 0.24) }); }
      wet = clamp(wet + dt * (share * 0.12 - 0.02), 0, 1); pool.scale.set(0.05 + 0.95 * wet, 1, 0.05 + 0.6 * wet); pool.visible = wet > 0.02;
      Q.forEach((o, i) => {
        if (o.mode === 9) return balls.hide(i); const thick = 0.05 + 0.13 * o.h * clamp(1.3 / U, 0.5, 1.2);
        if (o.mode === 0) { const past = o.s - T.l0, slow = o.cling && past > 0 ? 0.75 : 1; o.s += U * slow * dt; const [x, y, nx, ny, end] = walk(T.q, o.s), a = Math.max(0, o.s - T.l0) / T.r; o.x = x + nx * thick * (o.cling && past > 0.3 ? 0.6 : 1); o.y = y + ny * thick * (o.cling && past > 0.3 ? 0.6 : 1); if (!o.cling && past > 0 && a >= bent) { o.mode = 1; o.u = u0; o.v = v0; } else if (end) { o.mode = 1; o.u = 0.05; o.v = -0.2; } } else { o.v -= G * dt; o.x += o.u * dt; o.y += o.v * dt; o.z *= 1 - 0.5 * dt; const inCup = Math.abs(o.x - cupX) < 0.72 && o.y < 0.62; if (inCup || o.y < 0.05) { o.mode = 9; return balls.hide(i); } }
        balls.tint(i, tint.lerpColors(amber[0], amber[1], 0.25 + 0.35 * o.h)); return balls.at(i, o.x, o.y, o.z, 1);
      }); balls.done();
      const a = p.sharp ? 0.6 : 0.9; force.set([LX + Math.sin(a) * (T.r + 0.75), LY - T.r + Math.cos(a) * (T.r + 0.75) - 0.1, 0.42], [LX + Math.sin(a) * (T.r + 0.25), LY - T.r + Math.cos(a) * (T.r + 0.25), 0.42]); force.visible = D > 0.03 || bent > 0.35;
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', D > 0.9 ? 'The tea clings and runs down the spout' : D > 0.1 ? 'Part of it dribbles' : 'The tea lets go cleanly'); s.read('b', `Below ${fmt(crit)} cm/s this edge holds the tea`); s.read('c', p.coat ? 'Tea hardly wets it' : 'Tea wets it well'); s.read('d', D > 0.5 ? 'Pour faster!' : 'Fast enough');
    },
    chart(ctx, w, h, c) {
      const d = []; for (let u = 5; u <= 60; u += 0.5) d.push([u, dribble(p, u) * 100]); const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 5, xmax: 60, ymax: 104, c, xlabel: 'speed of the tea (cm/s)', series: [{ data: d, color: c.warn, width: 3 }] }); for (const v of [0, 50, 100]) label(ctx, `${v} %`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'share that dribbles', mx(60) - 4, my(100) + 12, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.pour), my(dribble(p) * 100), 6, 0, 7); ctx.fill();
    },
  };
}
