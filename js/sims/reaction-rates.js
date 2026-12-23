// How fast? A glass box of molecules that react only when they hit hard enough; germs from one single
// germ in the fridge and on the table; and a car's catalytic converter with its metal surface enlarged.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { ATOM, table, thermometer, vessel } from '../sim/props.js';

const RT = (C) => 0.008314 * (C + 273.15), HILL = 11, LOW = 5.5; // kJ/mol: barrier without and with the metal
const double = (C) => 1.7 * (30 / Math.max(0.01, C + 10)) ** 2; // hours for one germ to become two (square-root law, none below −10 °C)
const cleaned = (C) => 1 / (1 + Math.exp(-(C - 270) / 20)); // share of the gases converted

export default {
  id: 'reaction-rates',
  label: 'A glass box full of flying blue and yellow molecules; where two hit hard enough they join into a pair',
  shadow: 7,
  camera: { under: false },
  views: {
    home: { from: [1.4, 3.5, 9], at: [0, 1.6, 0] },
    plate: { from: [1.2, 2.3, 5.4], at: [0, 0.85, 0] },
    fridge: { from: [0, 3, 11.6], at: [0, 1.7, 0] },
    lenses: { from: [0, 2.6, 6.4], at: [0, 2.1, 0.5] },
    pipe: { from: [0.6, 3.6, 10.2], at: [0, 1.9, 0] },
    metal: { from: [0.5, 2.3, 5.6], at: [0, 0.85, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'box', options: [{ value: 'box', label: 'Collisions', view: 'home' }, { value: 'fridge', label: 'Fridge or table', view: 'fridge' }, { value: 'car', label: 'Catalytic converter', view: 'pipe' }] },
    temp: { label: 'Temperature', min: -73, max: 427, step: 10, value: 27, unit: '°C', when: (p) => p.mode === 'box' },
    crowd: { label: 'Molecules of each kind', min: 10, max: 60, step: 5, value: 40, when: (p) => p.mode === 'box' },
    metal: { label: 'Add a catalyst', value: false, when: (p) => p.mode === 'box' },
    cold: { label: 'Fridge temperature', min: 0, max: 14, step: 1, value: 4, unit: '°C', when: (p) => p.mode === 'fridge' },
    warm: { label: 'Kitchen temperature', min: 15, max: 32, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'fridge' },
    hours: { label: 'Time', min: 0, max: 72, step: 1, value: 24, unit: 'h', when: (p) => p.mode === 'fridge' },
    heat: { label: 'Converter temperature', min: 20, max: 500, step: 10, value: 400, unit: '°C', hint: 'It starts cold and is heated by the exhaust.', when: (p) => p.mode === 'car' },
    coat: { label: 'Precious metal inside', value: true, when: (p) => p.mode === 'car' },
  },
  actions: { again: { label: 'Fresh molecules', primary: true }, day: 'Let a day pass', visit: 'Follow one group' },
  readouts: { a: { box: 'Pairs', fridge: 'Germs', car: 'Cleaned' }, b: { box: 'Hits', fridge: 'They double', car: 'Converter' }, c: { box: 'Hard enough', fridge: 'In the fridge', car: 'Reaction' }, d: { box: 'Molecules', fridge: 'Milk keeps', car: 'The metal' } },
  chart: { height: 132, label: 'A curve that goes with the scene: product made, germs, or gases cleaned' },
  notes: {
    pair: { title: 'Two that hit hard', text: 'Only a hard hit joins a blue and a yellow molecule. After most hits they just bounce apart.' },
    plate: { title: 'A metal plate', text: 'Molecules stick to it and meet there. On the metal a much gentler hit is enough.' },
    cold: { title: 'In the fridge', text: 'All these germs come from a single one. The cold does not kill it, it slows it down.' },
    warm: { title: 'On the table', text: 'The same germ, the same milk, only warmer. Not all can be drawn once it gets crowded.' },
    comb: { title: 'A honeycomb', text: 'Thousands of thin channels. Their walls together have the area of a few football pitches, because they are full of tiny pores.' },
    metal: { title: 'Platinum, palladium, rhodium', text: 'A few grams of metal, spread out as specks. Here the gases stick, fall apart and join up anew.' },
  },
  anchors: ['blue', 'milkCold', 'milkWarm', 'dirty', 'clean', 'co', 'split', 'leave'],

  build(s) {
    const { p } = s;
    const scenes = { box: box(s), fridge: fridge(s), car: car(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); return scenes[m]; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, crowd: () => scenes.box.fresh(), temp: () => scenes.box.heat(), metal: () => scenes.box.fresh() },
      act: { again() { go('box').fresh(); }, day() { go('fridge').day(); }, visit() { go('car').visit(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. molecules in a glass box ----------

function box(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(77), W = [2.3, 1.55, 1.55], C = [0, 1.75, 0], N = 60, R = 0.15;
  s.add(s.ground(-1.76), undefined, undefined, undefined, root); root.add(table(s, { w: 8.6, d: 5, h: 0.16, name: 'planks', legs: 1.6 }), s.box(W[0] * 2 + 0.5, 0.15, W[2] * 2 + 0.5, 'darkwood', { r: 0.04, at: [0, 0.075, 0] }), s.box(W[0] * 2 + 0.06, 0.05, W[2] * 2 + 0.06, 'zinc', { r: 0.01, at: [0, 0.172, 0] }));
  const th = thermometer(s, { h: 2.7 }); th.position.set(3.35, 0, 0.5); root.add(th); th.set((p.temp + 73) / 500);
  const glass = s.box(W[0] * 2, W[1] * 2, W[2] * 2, 'glass', { opacity: 0.1, cast: false, at: C }); glass.renderOrder = 4; root.add(glass);
  for (const x of [-1, 1]) for (const z of [-1, 1]) root.add(s.cyl(0.035, W[1] * 2, 'gold', { at: [x * W[0], C[1], z * W[2]], cast: false }));
  for (const y of [-1, 1]) for (const z of [-1, 1]) root.add(s.cyl(0.035, W[0] * 2, 'gold', { at: [0, C[1] + y * W[1], z * W[2]], rot: [0, 0, Math.PI / 2], cast: false }));
  for (const y of [-1, 1]) for (const x of [-1, 1]) root.add(s.cyl(0.035, W[2] * 2, 'gold', { at: [x * W[0], C[1] + y * W[1], 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) root.add(s.ball(0.06, 'gold', { at: [x * W[0], C[1] + y * W[1], z * W[2]], seg: 20, cast: false }));
  // The catalyst: a plate of metal atoms on the floor of the box.
  const plate = s.group(), atoms = s.many('ball', 23 * 15, 'zinc', { r: 0.115, rough: 0.35, metal: 0.25 }); plate.add(atoms.mesh); root.add(plate);
  for (let i = 0; i < 23; i++) for (let j = 0; j < 15; j++) atoms.at(i * 15 + j, (i - 11) * 0.2, 0.2, (j - 7) * 0.2); atoms.done();
  const m = s.many('ball', N * 2, 'blue', { r: R, rough: 0.45 }); root.add(m.mesh);
  const flashes = Array.from({ length: 6 }, () => { const g = s.glow('yellow', 0.9); root.add(g); g.on = 0; return g; }); let nf = 0;
  const M = Array.from({ length: N * 2 }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, on: false, mate: -1, stuck: 0, cool: 0 })), blue = s.tone('blue'), gold = s.tone('yellow');
  let T = 300, made = 0, hits = 0, time = 0, hist = [], old = [], last = null, clock = 1, rate = 0; const V0 = 1.5;
  const speed = (q) => { const v = V0 * Math.sqrt(T / 300); q.vx = rand.gauss() * v; q.vy = rand.gauss() * v; q.vz = rand.gauss() * v; };
  function fresh() {
    if (hist.length > 4) old = hist; hist = []; made = hits = time = rate = 0; last = null; T = p.temp + 273.15;
    M.forEach((q, i) => { Object.assign(q, { on: i % N < p.crowd, mate: -1, stuck: 0, cool: 0, x: rand.range(-1, 1) * (W[0] - R), y: rand.range(-1, 1) * (W[1] - R), z: rand.range(-1, 1) * (W[2] - R) }); speed(q); m.tint(i, i < N ? blue : gold); });
  }
  const floor = () => -W[1] + R + (p.metal ? 0.2 : 0);
  // Join a blue (i) and a yellow (j): the pair keeps the momentum of both.
  function join(i, j) { const a = M[i], b = M[j]; for (const k of ['vx', 'vy', 'vz']) a[k] = (a[k] + b[k]) / 2; if (a.stuck || b.stuck) { a.y = floor() + 0.02; a.vy = Math.abs(a.vy) + V0; } a.stuck = b.stuck = 0; a.mate = j; b.mate = i; a.ph = rand() * 6; b.on = false; made += 1; last = i; const g = flashes[nf = (nf + 1) % 6]; g.on = 1; g.position.set(C[0] + a.x, C[1] + a.y, C[2] + a.z); }
  fresh();
  s.anchor('pair', () => root.visible && (last === null ? false : [C[0] + M[last].x, C[1] + M[last].y + 0.1, C[2] + M[last].z])); s.anchor('blue', () => root.visible && [C[0] + M[0].x, C[1] + M[0].y, C[2] + M[0].z]); s.anchor('plate', () => root.visible && p.metal && [1.5, 0.35, 1.4]);
  function step(h) {
    for (let i = 0; i < N * 2; i++) {
      const q = M[i]; if (!q.on) continue; const r = R * (q.mate >= 0 ? 1.4 : 1); q.cool -= h;
      if (q.stuck > 0) { q.stuck -= h; q.x = clamp(q.x + q.vx * h * 0.35, -W[0] + r, W[0] - r); q.z = clamp(q.z + q.vz * h * 0.35, -W[2] + r, W[2] - r); if (rand() < h * 2) { q.vx = rand.gauss() * V0; q.vz = rand.gauss() * V0; } if (q.stuck <= 0) q.vy = Math.abs(q.vy) + 0.3; continue; }
      q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h;
      if (Math.abs(q.x) > W[0] - r) { q.x = Math.sign(q.x) * (W[0] - r); q.vx = -q.vx; } if (Math.abs(q.z) > W[2] - r) { q.z = Math.sign(q.z) * (W[2] - r); q.vz = -q.vz; }
      if (q.y > W[1] - r) { q.y = W[1] - r; q.vy = -Math.abs(q.vy); } else if (q.y < floor()) { q.y = floor(); q.vy = Math.abs(q.vy); if (p.metal && q.mate < 0 && rand() < 0.5) q.stuck = rand.range(2, 5); }
    }
    for (let i = 0; i < N; i++) { const a = M[i]; if (!a.on || a.mate >= 0) continue; for (let j = N; j < N * 2; j++) { const b = M[j]; if (!b.on) continue;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 4 * R * R || d2 < 1e-6) continue;
      if (a.stuck > 0 && b.stuck > 0) { if (a.cool <= 0 && b.cool <= 0) { hits += 1; a.cool = b.cool = 0.25; if (rand() < Math.exp(-LOW / RT(T - 273.15))) { join(i, j); break; } } continue; }
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny + (a.vz - b.vz) * nz; if (vn <= 0) continue;
      // Energy of the hit along the line joining the two, in kJ/mol (4 V0² of relative speed squared ↔ RT at 300 K).
      hits += 1; const E = (vn * vn) / (4 * V0 * V0) * 0.008314 * 300; if (E > (a.stuck > 0 || b.stuck > 0 ? LOW : HILL)) { join(i, j); break; }
      if (a.stuck > 0 || b.stuck > 0) { const q = a.stuck > 0 ? b : a, k = a.stuck > 0 ? 2 : -2; q.vx += k * vn * nx * 1; q.vy = Math.abs(q.vy); q.vz += k * vn * nz; } else { a.vx -= vn * nx; a.vy -= vn * ny; a.vz -= vn * nz; b.vx += vn * nx; b.vy += vn * ny; b.vz += vn * nz; }
    } }
  }
  return {
    root, fresh, heat() { th.set((p.temp + 73) / 500); const T1 = p.temp + 273.15, k = Math.sqrt(T1 / T); T = T1; for (const q of M) { q.vx *= k; q.vy *= k; q.vz *= k; } },
    update(dt, t) {
      plate.visible = p.metal; const n = Math.max(1, Math.ceil(dt / 0.012)), was = hits; for (let i = 0; i < n; i++) step(dt / n); if (dt > 0) rate += ((hits - was) / dt - rate) * Math.min(1, dt * 0.8);
      M.forEach((q, i) => { if (i >= N && q.mate >= 0) return; if (!q.on) { m.hide(i); return; } if (q.mate >= 0) { const a = q.ph + t * 2.2, ux = Math.cos(a) * R * 0.85, uy = Math.sin(a * 0.7) * R * 0.5, uz = Math.sin(a) * R * 0.85; m.at(i, C[0] + q.x + ux, C[1] + q.y + uy, C[2] + q.z + uz).at(q.mate, C[0] + q.x - ux, C[1] + q.y - uy, C[2] + q.z - uz); } else m.at(i, C[0] + q.x, C[1] + q.y, C[2] + q.z); }); m.done();
      for (const g of flashes) { g.on = Math.max(0, g.on - dt * 2.2); g.visible = g.on > 0; g.scale.setScalar(0.3 + g.on * 0.9); }
      time += dt; if (time < 60 && (!hist.length || time - hist[hist.length - 1][0] > 0.25)) hist.push([time, (made / p.crowd) * 100]);
      if ((clock += dt) < 0.15) return; clock = 0; const f = (E) => fmt(Math.exp(-E / RT(p.temp)) * 100, 1);
      s.read('a', `${made} of ${p.crowd} made`); s.read('b', `${fmt(rate, 0)} a second, among ${2 * (p.crowd - made)} loose ones`); s.read('c', `${f(HILL)} % of the hits${p.metal ? `, ${f(LOW)} % on the metal` : ''}`); s.read('d', p.metal ? 'The metal is not used up' : `Move ${fmt(Math.sqrt((p.temp + 273.15) / 300.15), 1)} × as fast as at 27 °C`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 130, h: h - 38, xmax: 60, ymin: 0, ymax: 100, c, xlabel: 'seconds', series: [{ data: old, color: c.muted, dash: [5, 4] }, { data: hist, color: c.accent, width: 2.5 }] });
      label(ctx, '100 %', 38, my(100) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 38, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); const e = hist[hist.length - 1] || [0, 0]; label(ctx, 'pairs made', mx(e[0]) + 6, my(e[1]) + 4, { color: c.accent }); const o = old[old.length - 1]; if (o && Math.abs(my(o[1]) - my(e[1])) > 13) label(ctx, 'last time', Math.min(w - 60, mx(o[0]) + 6), my(o[1]) + 4, { color: c.muted });
    },
  };
}

// ---------- 2. the fridge ----------

function fridge(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(6), X = -3.35;
  s.add(s.ground(-0.15), undefined, undefined, undefined, root); root.add(s.box(10.6, 0.14, 4, '#cfc6b4', { tex: 'tiles', at: [0, -0.07, 0.25], texSize: 2 })); larder(s, root, X);
  // The same milk twice: a glass bottle with a foil lid and a paper band.
  const bottle = (x, y, z) => { const g = vessel(s, { kind: 'bottle', r: 0.32, h: 1.2, liquid: 'white', level: 0.76 }); g.liquid.material = s.mat('#fbf8ef', { rough: 0.4 }); g.add(s.cyl(0.326, 0.3, 'blue', { open: true, r: 0, side: 'double', at: [0, 0.4, 0], rough: 0.8 }), s.lathe([[0.155, 1.1], [0.16, 1.2], [0.13, 1.24], [0.001, 1.235]], 'blue', { rough: 0.3, metal: 0.4 })); g.position.set(x, y, z); root.add(g); };
  root.add(table(s, { w: 2.7, d: 1.9, h: 0.13, y: 1.17, name: 'wood', legs: 1.04 }).translateX(3.45)); bottle(X + 0.42, 1.18, 0.32); bottle(3.35, 1.17, 0.2);
  { const mug = vessel(s, { kind: 'glass', r: 0.19, h: 0.48, liquid: 'white', level: 0.7 }); mug.liquid.material = s.mat('#fbf8ef', { rough: 0.4 }); mug.position.set(4.05, 1.17, 0.45); root.add(mug, s.lathe([[0.001, 0.015], [0.2, 0.015], [0.24, 0], [0.26, 0.02], [0.42, 0.075], [0.4, 0.085], [0.24, 0.035], [0.001, 0.035]], 'white', { at: [4.2, 1.17, -0.3], rough: 0.25 })); for (const [x, y, z, a] of [[4.12, 1.235, -0.33, 0], [4.32, 1.24, -0.22, 0.12], [4.2, 1.29, -0.38, 0.1]]) root.add(s.blob(0.15, '#b9803f', { squash: [1, 0.24, 1], bump: 0.1, seed: x * 7, at: [x, y, z], rot: [a, 0, a], rough: 0.95 })); }
  // Two round windows with everything that has grown out of one germ.
  const N = 420, germ = new THREE.CapsuleGeometry(0.03, 0.06, 4, 8), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
  const lens = [[-1.17, 'cold', 'cold', X + 0.65], [1.17, 'warm', 'hot', 3.05]].map(([x, key, tone, bx]) => {
    const g = s.group(s.cyl(1.05, 0.08, 'foam', { rot: [Math.PI / 2, 0, 0], cast: false }), s.ring(1.07, 0.06, tone)); g.position.set(x, 2.15, 0.7); root.add(g);
    const m = s.many(germ, N, 'leaf', { cast: false }); g.add(m.mesh); const P = Array.from({ length: N }, (_, i) => { const r = 0.047 * Math.sqrt(i), a = i * 2.39996; return [Math.cos(a) * r + rand.range(-0.012, 0.012), Math.sin(a) * r + rand.range(-0.012, 0.012), new THREE.Quaternion().setFromAxisAngle(Z, rand() * 6.283)]; });
    root.add(s.tube([[bx, 1.75, 0.45], [x + Math.sign(x) * 0.95, 1.8, 0.7]], 0.014, tone, { cast: false }));
    const tag = s.label('', () => root.visible && [x, 0.98, 0.8], { side: 'bottom' }); return { m, P, key, tag, n: -1, x };
  });
  s.anchor('cold', () => root.visible && [-1.75, 2.75, 0.8]); s.anchor('warm', () => root.visible && [1.75, 2.75, 0.8]); s.anchor('milkCold', () => root.visible && [X + 0.45, 1.9, 0.7]); s.anchor('milkWarm', () => root.visible && [3.35, 1.95, 0.5]);
  let clock = 1, run = -1; const big = (n) => (n < 1000 ? fmt(Math.floor(n + 1e-6), 0) : n < 1e6 ? (Math.round(n / 100) * 100).toLocaleString('en') : n < 1e9 ? `${fmt(n / 1e6, 0)} million` : 'billions');
  const keeps = (T) => (Math.log2(1e5) * double(T)) / 24, count = (T) => 2 ** (p.hours / double(T));
  return {
    root, day() { run = 0; s.set('hours', 0); },
    update(dt) {
      if (run >= 0) { run += dt * 3.4; const v = Math.min(24, Math.floor(run)); if (v !== p.hours) s.set('hours', v); if (run >= 24) run = -1; }
      for (const l of lens) { const n = count(p[l.key]); if (Math.abs(n - l.n) > 1e-6) { l.n = n; const k = Math.floor(n), f = n - k; for (let i = 0; i < N; i++) { if (i < k) l.m.turn(i, l.P[i][0], l.P[i][1], 0.07, 1.15, l.P[i][2]); else if (i === k && f > 0.02) l.m.turn(i, l.P[i][0], l.P[i][1], 0.07, f * 1.15, l.P[i][2]); else l.m.hide(i); } l.m.done(); l.tag.set(n < 2 ? `${p[l.key]} °C: <b>one</b> germ` : `${p[l.key]} °C: <b>${big(n)}</b> germs from one`); } }
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${big(count(p.cold))} in the fridge, ${big(count(p.warm))} on the table`); s.read('b', `In ${fmt(double(p.cold), 1)} h in the fridge, ${fmt(double(p.warm), 1)} h on the table`); s.read('c', `${fmt(double(p.cold) / double(p.warm), 1)} times slower`); s.read('d', `${fmt(keeps(p.cold), 1)} days there, ${fmt(keeps(p.warm), 1)} on the table`);
    },
    chart(ctx, w, h, c) {
      const top = 9, line = (T) => Array.from({ length: 37 }, (_, i) => [i * 2, Math.min(top, ((i * 2) / double(T)) * 0.30103)]);
      const { mx, my } = plot(ctx, { x: 60, y: 12, w: w - 170, h: h - 38, xmax: 72, ymin: 0, ymax: top, grid: 3, c, xlabel: 'hours', series: [{ data: line(p.warm), color: c.hot }, { data: line(p.cold), color: c.cold }, { data: [[p.hours, 0], [p.hours, top]], color: c.muted, dash: [3, 4], width: 1 }] });
      for (const [v, t] of [[0, 'one germ'], [3, '1,000'], [6, '1 million'], [9, '1 billion']]) label(ctx, t, 54, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'fridge', mx(72) + 6, my(Math.min(top, (72 / double(p.cold)) * 0.30103)) + 4, { color: c.cold }); label(ctx, 'table', mx(Math.min(72, (top / 0.30103) * double(p.warm))) + 8, my(top) + 14, { color: c.hot });
    },
  };
}

/** An open fridge, cut to the few things that matter: body, lining, shelves, food, and a door with a seal and racks. */
function larder(s, root, X) {
  const g = s.group(); g.position.set(X, 0, 0); root.add(g); const box = (w, h, d, name, x, y, z, o) => g.add(s.box(w, h, d, name, { at: [x, y, z], ...o }));
  const shell = { r: 0.05, rough: 0.32 }; for (const x of [-1, 1]) box(0.14, 3.5, 1.6, 'white', x, 1.81, 0, shell); for (const y of [0.16, 3.52]) box(2.14, 0.14, 1.6, 'white', 0, y, 0, shell); box(2.1, 3.4, 0.1, 'white', 0, 1.8, -0.76, shell);
  box(1.88, 3.24, 0.02, '#dfeaee', 0, 1.84, -0.7, { r: 0 }); for (const x of [-1, 1]) box(0.02, 3.24, 1.4, '#e3edf0', x * 0.925, 1.84, 0, { r: 0 }); box(0.5, 0.05, 0.2, 'yellow', 0, 3.42, 0.3, { glow: 0.7 }); box(2.0, 0.07, 1.4, 'black', 0, 0.05, -0.05); 
  for (const y of [1.15, 2.35]) { box(1.84, 0.035, 1.34, 'glass', 0, y, 0, { opacity: 0.5, cast: false }); box(1.86, 0.07, 0.045, 'white', 0, y, 0.69, { r: 0.015 }); }
  box(1.8, 0.62, 0.03, 'glass', 0, 0.56, 0.66, { opacity: 0.35, cast: false }); box(1.8, 0.05, 0.06, 'white', 0, 0.88, 0.66, { r: 0.015 });
  const fruit = (x, y, z, r, name) => g.add(s.lathe([[0.001, -0.7], [0.3, -0.84], [0.66, -0.6], [0.95, 0], [0.88, 0.5], [0.5, 0.76], [0.18, 0.68], [0.001, 0.5]].map(([a, b]) => [a * r, b * r]), name, { at: [x, y + r * 0.84, z], rot: [0.12, x, 0.1], rough: 0.35, side: undefined, seg: 32 }), s.tube([[x, y + r * 1.4, z], [x + r * 0.1, y + r * 1.95, z]], r * 0.05, 'darkwood', { seg: 4 }));
  fruit(-0.58, 0.24, 0.3, 0.27, 'red'); fruit(-0.02, 0.24, 0.18, 0.26, '#d9543f'); fruit(0.52, 0.24, 0.32, 0.27, '#86a83f');
  // Cheese on a board, a jar of jam, a row of eggs.
  const cheese = s.extrude([[0, 0], [0.72, 0], [0.72, 0.34]], 0.44, '#efc75a', { bevel: 0.015, rough: 0.6 }); cheese.position.set(-0.78, 2.41, 0.15); cheese.rotation.y = 0.25; box(0.95, 0.035, 0.66, 'wood', -0.42, 2.385, 0.1); g.add(cheese); for (const [x, y, r] of [[-0.3, 2.55, 0.035], [-0.2, 2.47, 0.025], [-0.42, 2.48, 0.03]]) g.add(s.ball(r, '#c99a35', { at: [x, y, 0.29], seg: 12, cast: false }));
  g.add(s.lathe([[0.001, 0], [0.17, 0], [0.19, 0.03], [0.19, 0.34], [0.16, 0.39], [0.001, 0.39]], '#8f1f33', { at: [0.42, 2.37, 0.05], rough: 0.15, side: undefined }), s.cyl(0.18, 0.09, 'gold', { at: [0.42, 2.79, 0.05] })); for (let i = 0; i < 6; i++) { const e = s.ball(0.09, i % 2 ? '#e2b48c' : '#efd2b0', { at: [-0.75 + (i % 3) * 0.2, 1.28, -0.05 - Math.floor(i / 3) * 0.2], seg: 20 }); e.scale.y = 1.3; g.add(e); } box(0.66, 0.1, 0.46, '#a9a396', -0.55, 1.215, -0.15, { rough: 0.95 });
  // The door stands open to the left: outside white, a grey rubber seal, three racks with small bottles.
  const d = s.group(s.box(1.98, 3.5, 0.13, 'white', { r: 0.05, at: [0.99, 0, 0.05], rough: 0.32 }), s.box(1.9, 3.42, 0.05, 'grey', { r: 0.02, at: [0.99, 0, -0.035], rough: 0.85 }), s.box(1.72, 3.24, 0.08, '#e9f0f2', { r: 0.03, at: [0.99, 0, -0.06] }), s.tube([[1.8, -0.6, 0.12], [1.8, -0.56, 0.24], [1.8, 0.56, 0.24], [1.8, 0.6, 0.12]], 0.035, 'steel', { seg: 24, tension: 0.1 }));
  for (const y of [-1.25, -0.15, 0.9]) { d.add(s.box(1.6, 0.04, 0.34, 'white', { r: 0.01, at: [0.99, y, -0.26] }), s.box(1.6, 0.2, 0.025, 'glass', { at: [0.99, y + 0.1, -0.42], opacity: 0.45, cast: false })); [[0.42, 'green', 0.72], [0.75, '#d9772f', 0.62], [1.12, 'red', 0.5], [1.48, '#e8dfc6', 0.58]].forEach(([x, c, h], i) => { if ((i + Math.round(y * 3)) % 4 === 0) return; d.add(s.lathe([[0.001, 0], [0.11, 0], [0.12, 0.03], [0.12, h * 0.6], [0.05, h * 0.82], [0.05, h], [0.001, h]], c, { at: [x, y + 0.02, -0.27], rough: 0.2, side: undefined, seg: 20 })); }); }
  d.position.set(-1.05, 1.81, 0.82); d.rotation.y = -1.95; g.add(d);
}

// ---------- 3. the catalytic converter ----------

function car(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(40), Y = 3.05, L = 1.5, R = 0.98;
  // The steel can, cut open along its length. The cut faces the reader.
  s.add(s.ground(-0.13), undefined, undefined, undefined, root); root.add(s.box(9.4, 0.12, 4.2, 'concrete', { at: [0, -0.06, 0.1] }));
  const can = s.group(), half = { from: Math.PI / 2, arc: Math.PI, seg: 60 }, soft = (list) => { const out = []; for (let i = 1; i < list.length; i++) for (let k = 0; k < 8; k++) { const [a, b] = [list[i - 1], list[i]], u = k / 8; out.push([lerp(a[0], b[0], a[0] === b[0] ? u : u * u * (3 - 2 * u)), lerp(a[1], b[1], u)]); } return [...out, list[list.length - 1]]; };
  const hull = soft([[0.4, -3.6], [0.4, -2.55], [1.1, -1.72], [1.1, 1.72], [0.4, 2.55], [0.4, 3.6]]), shell = [...hull.map(([r, y]) => [r + 0.07, y]), ...[...hull].reverse()], mat = [[1.0, -1.5], [1.1, -1.5], [1.1, 1.5], [1.0, 1.5]];
  for (const [prof, name, o] of [[shell, 'steel', { rough: 0.38 }], [mat, '#cfc9bd', { tex: 'fabric' }]]) { can.add(s.lathe([...prof, prof[0]], name, { ...half, ...o })); for (const k of [-1, 1]) can.add(s.extrude(prof.map(([r, y]) => [r * k, y]), 0.012, name, o)); }
  // Beads and weld seams on the can, a bolted flange at each end, and a pair of stands.
  for (const y of [-1.15, -0.4, 0.4, 1.15]) can.add(s.ring(1.175, 0.035, 'steel', { arc: Math.PI, rot: [-Math.PI / 2, 0, 0], at: [0, y, 0] })); for (const y of [-1.72, 1.72]) can.add(s.ring(1.175, 0.022, 'iron', { arc: Math.PI, rot: [-Math.PI / 2, 0, 0], at: [0, y, 0] }));
  for (const y of [-3.5, 3.5]) { can.add(s.lathe([[0.46, -0.06], [0.72, -0.06], [0.72, 0.06], [0.46, 0.06], [0.46, -0.06]], 'iron', { ...half, at: [0, y, 0] })); for (const k of [-1, 1]) can.add(s.box(0.26, 0.12, 0.012, 'iron', { r: 0, at: [k * 0.59, y, 0] })); for (const a of [0.5, 1.57, 2.64]) can.add(s.cyl(0.055, 0.24, 'steel', { seg: 6, at: [Math.cos(a) * 0.6, y, -Math.sin(a) * 0.6] })); }
  can.rotation.set(0, 0, Math.PI / 2); can.position.y = Y; root.add(can);
  for (const x of [-2.95, 2.95]) root.add(s.cyl(0.055, Y - 0.45, 'iron', { at: [x, (Y - 0.45) / 2, -0.35] }), s.lathe([[0.001, 0.12], [0.07, 0.12], [0.1, 0.06], [0.42, 0.04], [0.44, 0], [0.001, 0]], 'iron', { at: [x, 0, -0.35] }), s.ring(0.52, 0.04, 'iron', { arc: Math.PI * 0.8, rot: [0, Math.PI / 2, 0], at: [x, Y, 0] })); 
  const comb = s.group(); comb.position.y = Y; root.add(comb); const g0 = 0.3;
  for (let i = -3; i <= 3; i++) { const y = i * g0, c = Math.sqrt(Math.max(0, R * R - y * y)); if (c > 0.1) comb.add(s.box(L * 2, 0.025, c, 'sand', { at: [0, y, -c / 2] })); if (i < 0) comb.add(s.box(L * 2, c * 2, 0.025, 'sand', { at: [0, 0, y] })); }
  // Exhaust: groups of two CO and two NO that turn into two CO2 and one N2, eight atoms before and after.
  const U = 22, gas = s.many('ball', U * 8, 'grey', { r: 1, seg: 2, rough: 0.5, cast: false }); root.add(gas.mesh);
  const EL = ['C', 'O', 'C', 'O', 'N', 'O', 'N', 'O'], tint = EL.map((e) => s.tone(ATOM[e][0])), k = 0.28, rad = EL.map((e) => ATOM[e][1] * k * 1.35), q = 0.12;
  const A = [[-0.48, 0], [-0.48 + q, 0.03], [0.1, 0.03], [0.1 + q, 0], [-0.19, -0.03], [-0.19 + q, 0], [0.38, -0.02], [0.38 + q, 0.03]], B = [[-0.36, 0], [-0.36 - q, 0], [0.38, 0], [0.38 - q, 0], [-0.045, 0], [-0.36 + q, 0], [0.065, 0], [0.38 + q, 0]];
  const G = Array.from({ length: U }, (_, i) => ({ x: -3.9 + (i / U) * 7.8, row: rand.int(-3, 2), z: rand.range(0.04, 0.16), at: rand.range(-L * 0.85, L * 0.6), luck: rand(), done: 0 })); for (let i = 0; i < U; i++) for (let j = 0; j < 8; j++) gas.tint(i * 8 + j, tint[j]);
  // The metal surface, enlarged some millions of times.
  const slab = s.group(); root.add(slab); slab.add(s.box(5.5, 0.2, 2.1, '#dcc79c', { r: 0.05, at: [0, 0.1, 0], tex: 'stone', texSize: 1.3 }));
  const met = s.many('ball', 21 * 7, 'zinc', { r: 0.14, rough: 0.35, metal: 0.25 }); slab.add(met.mesh); for (let i = 0; i < 21; i++) for (let j = 0; j < 7; j++) { met.at(i * 7 + j, (i - 10) * 0.25 + (j % 2) * 0.12, 0.27, (j - 3) * 0.25); if ((i * 3 + j * 5) % 7 === 0) met.tint(i * 7 + j, s.tone('gold')); } met.done();
  for (const x of [-1, 1]) root.add(s.tube([[x * 0.1, Y - 0.2, 0.1], [x * 2.6, 0.42, 0.9]], 0.013, 'accent', { cast: false }));
  const S = [-1.75, 0, 1.75].map((x, i) => ({ x, t: i * 2.6, go: true, share: 1 })), big = s.many('ball', S.length * 8, 'grey', { r: 1, seg: 3, rough: 0.45 }); slab.add(big.mesh); S.forEach((_, i) => { for (let j = 0; j < 8; j++) big.tint(i * 8 + j, tint[j]); });
  const F = 0.62, H = 0.55, land = [[-0.55, H, 0], [-0.55, H + 0.26, 0], [0.55, H, 0], [0.55, H + 0.26, 0], [-0.16, H, 0.12], [-0.16, H + 0.26, 0.12], [0.16, H, -0.12], [0.16, H + 0.26, -0.12]], split = land.map((v) => [...v]); split[5] = [-0.36, H - 0.02, 0.3]; split[7] = [0.36, H - 0.02, -0.3]; split[4] = [-0.1, H, 0]; split[6] = [0.12, H, 0];
  const join = [[-0.8, H + 0.1, 0], [-1.06, H + 0.1, -0.05], [0.8, H + 0.1, 0], [1.06, H + 0.1, 0.05], [-0.11, H + 0.14, 0.1], [-0.54, H + 0.1, 0.05], [0.11, H + 0.14, 0.1], [0.54, H + 0.1, -0.05]];
  const from = [[-0.9, 1.5, 0.3], [0.1, 1.7, 0], [-1.3, 1, 0.5], [-0.6, 1.8, -0.4]], to = [[0.5, 1.6, 0.4], [1.2, 1.3, -0.3], [0.9, 1.9, 0.2]]; // where the four molecules come from, and where the three go
  const sm = (u) => u * u * (3 - 2 * u), P = [0, 0, 0], mix = (a, b, u) => { for (let i = 0; i < 3; i++) P[i] = lerp(a[i], b[i], u); };
  const where = (j, t, react) => { // seconds into a visit: come 0–1.8, sit, split 2.6–3.4, join 4–4.8, leave 5.4–7.4
    const m = j >> 1, f = from[m], prod = j < 2 || j === 5 ? 0 : j < 4 || j === 7 ? 1 : 2, o = to[prod];
    if (t < 1.8) { const u = 1 - sm(t / 1.8); P[0] = land[j][0] + f[0] * u; P[1] = land[j][1] + f[1] * u; P[2] = land[j][2] + f[2] * u; return Math.min(1, t * 2.5); }
    if (!react) { const u = sm(clamp((t - 2.4) / 2.6, 0, 1)), g = to[m % 3]; P[0] = land[j][0] + g[0] * u; P[1] = land[j][1] + (g[1] + (m === 3 ? 0.4 : 0)) * u; P[2] = land[j][2] + g[2] * u; return clamp((5 - t) * 2.5, 0, 1); }
    if (t < 3.9) mix(land[j], split[j], sm(clamp((t - 2.6) / 0.8, 0, 1))); else if (t < 5.4) mix(split[j], join[j], sm(clamp((t - 4) / 0.8, 0, 1))); else { const u = sm(clamp((t - 5.4) / 2, 0, 1)); P[0] = join[j][0] + o[0] * u; P[1] = join[j][1] + o[1] * u; P[2] = join[j][2] + o[2] * u; return clamp((7.4 - t) * 2.5, 0, 1); }
    return 1;
  };
  const site = (j, lo, hi) => { if (!root.visible) return false; const o = S.filter((v) => v.t > lo && v.t < hi)[0] || null; if (!o) return false; where(j, o.t, o.go); return [o.x + P[0], P[1], P[2] + 0.15]; };
  s.anchor('comb', () => root.visible && [0.7, Y + 0.45, 0.05]); s.anchor('metal', () => root.visible && [2.45, 0.4, 0.7]); s.anchor('dirty', () => root.visible && [-2.7, Y + 0.1, 0.25]); s.anchor('clean', () => root.visible && [2.7, Y + 0.1, 0.25]); s.anchor('co', () => site(1, 0.8, 4)); s.anchor('split', () => S[1].go && site(5, 3, 4.6)); s.anchor('leave', () => S[1].go && site(0, 4.6, 7));
  s.label('from the engine', () => root.visible && [-3.6, Y - 0.55, 0.2], { side: 'bottom', plain: true }); s.label('to the tailpipe', () => root.visible && [3.6, Y - 0.55, 0.2], { side: 'bottom', plain: true });
  let clock = 1, solo = 0; const share = () => (p.coat ? cleaned(p.heat) : 0);
  return {
    root, visit() { solo = 2; S[1].t = 0; S[0].t = S[2].t = -99; },
    update(dt, t) {
      const now = share(); met.mesh.visible = p.coat;
      G.forEach((g, i) => {
        g.x += dt * 0.95; if (g.x > 3.9) { g.x = -3.9; g.done = 0; g.luck = rand(); g.at = rand.range(-L * 0.85, L * 0.6); g.row = rand.int(-3, 2); }
        if (g.x > g.at && g.x < g.at + 0.4 && g.luck < now && !g.done) g.done = 0.001; if (g.done) g.done = Math.min(1, g.done + dt * 2.5);
        const wide = 1 - clamp((Math.abs(g.x) - 1.75) / 0.6, 0, 1), y = Y + (g.row + 0.5) * g0 * lerp(0.36, 1, wide), u = sm(g.done), end = clamp((3.9 - Math.abs(g.x)) * 4, 0, 1), jig = Math.sin(t * 3 + i) * 0.012;
        for (let j = 0; j < 8; j++) gas.at(i * 8 + j, g.x + lerp(A[j][0], B[j][0], u), y + lerp(A[j][1], B[j][1], u) + jig, g.z, rad[j] * end);
      }); gas.done();
      S.forEach((o, i) => { const was = o.t; o.t += dt; if (o.t < 0) { for (let j = 0; j < 8; j++) big.hide(i * 8 + j); return; } if (was < 2.3 && o.t >= 2.3) o.go = rand() < now; if (o.t > (o.go ? 7.8 : 5.3)) { o.t = 0; if (solo && i === 1 && (solo -= 1) === 0) { S[0].t = -2.6; S[2].t = -5; } } for (let j = 0; j < 8; j++) { const v = where(j, o.t, o.go); big.at(i * 8 + j, o.x + P[0], P[1] + (p.coat ? 0 : 0.02), P[2], ATOM[EL[j]][1] * F * v); } }); big.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${fmt(now * 100, 0)} % of the gases`); s.read('b', !p.coat ? 'Without the metal almost nothing happens' : now < 0.05 ? 'Too cold to work' : now < 0.9 ? 'Warming up' : 'Working at full speed'); s.read('c', 'Two CO and two NO become two CO₂ and one N₂'); s.read('d', p.coat ? 'Comes out unchanged' : 'Missing: the gases only bounce off');
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 90, h: h - 38, xmin: 20, xmax: 500, ymin: 0, ymax: 100, c, xlabel: 'converter temperature (°C)', series: [{ data: Array.from({ length: 61 }, (_, i) => [20 + i * 8, p.coat ? cleaned(20 + i * 8) * 100 : 0]), color: c.accent }] });
      label(ctx, '100 %', 42, my(100) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0 %', 42, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.heat), my(share() * 100), 5, 0, 7); ctx.fill(); label(ctx, 'gases cleaned', mx(330), my(100) + 18, { color: c.accent });
    },
  };
}
