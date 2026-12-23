// Microbes in three scenes: rod-shaped bacteria that grow, split and push each other apart on a dish
// (with heat, cold and an antibiotic), milk protein that clumps into yoghurt as bacteria make acid,
// and a count of the human and bacterial cells of one body.
import { fmt, clamp, plot } from '../kit.js';
import { person, bloodCell, bacterium, organ } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';

export default {
  id: 'microbes',
  label: 'Rod-shaped bacteria growing and splitting on a round dish of food',
  shadow: 6,
  views: {
    home: { from: [1.4, 6.2, 7.4], at: [0, 0.2, 0.1] },
    near: { from: [0.8, 2.6, 3.2], at: [0, 0.3, 0] },
    milk: { from: [1.4, 3.2, 10.2], at: [0.25, 1.4, 0] },
    clump: { from: [2.6, 2.4, 5.6], at: [1.3, 1.5, 0] },
    jar: { from: [-2, 2.8, 6.6], at: [-2.6, 1.2, 0] },
    count: { from: [0.9, 2.9, 8.9], at: [0.65, 1.35, 0] },
    gut: { from: [-1.75, 2.15, 3.5], at: [-2.15, 1.85, 0] },
    heaps: { from: [1.9, 2.4, 6], at: [1.6, 0.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'grow', options: [{ value: 'grow', label: 'Growing bacteria', view: 'home' }, { value: 'milk', label: 'Milk to yoghurt', view: 'milk' }, { value: 'count', label: 'Count your cells', view: 'count' }] },
    temp: { label: 'Temperature', min: 0, max: 60, step: 1, value: 37, unit: '°C', digits: 0, hint: 'Fridge about 4 °C, body about 37 °C.', when: (p) => p.mode === 'grow' },
    batch: { label: 'The milk', value: 'warm', options: [{ value: 'warm', label: 'Starter, warm' }, { value: 'cold', label: 'Starter, in the fridge' }, { value: 'none', label: 'No bacteria' }], when: (p) => p.mode === 'milk' },
    hours: { label: 'Hours that have passed', min: 0, max: 7, step: 0.1, value: 0, unit: 'h', digits: 1, when: (p) => p.mode === 'milk' },
    by: { label: 'Compare by', value: 'number', options: [{ value: 'number', label: 'Number' }, { value: 'weight', label: 'Weight' }, { value: 'old', label: 'The old claim' }], when: (p) => p.mode === 'count' },
  },
  actions: { fridge: 'Fridge (4 °C)', drug: { label: 'Add antibiotic', primary: true }, reset: 'Start again' },
  readouts: { a: { grow: 'Time', milk: 'Time', count: 'Who' }, b: 'Bacteria', c: { grow: 'What is happening', milk: 'What is happening', count: 'Compared' } },
  chart: { height: 130, label: 'Number of bacteria, or acidity of the milk, against time' },
  notes: {
    one: { title: 'A bacterium', text: 'A complete living thing in a single cell. When it has grown to twice its length, it splits in two.' },
    place: { title: 'Food all around', text: 'Bacteria soak up food through their skin. They grow fast until food, room or warmth runs out.' },
    casein: { title: 'A ball of milk protein', text: 'Thousands of billions of these float in every drop. They scatter light, and that is why milk is white.' },
    gut: { title: 'The large intestine', text: 'Nearly all of your bacteria live here. Skin and mouth hold far fewer.' },
  },
  anchors: ['starter', 'acid', 'jar', 'net', 'human', 'bugs', 'red'],

  build(s) {
    const { p } = s;
    s.ground(-0.02);
    const scenes = { grow: dish(s), milk: milk(s), count: bodyCount(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        fridge() { s.set('mode', 'grow'); s.set('temp', 4); }, drug() { s.set('mode', 'grow'); scenes.grow.drug(); },
        reset() { if (p.mode === 'grow') { s.set('temp', 37); scenes.grow.reset(); } if (p.mode === 'milk') { s.set('batch', 'warm'); s.set('hours', 0); } if (p.mode === 'count') s.set('by', 'number'); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Turns a skin into tinted glass: clear where you look straight through it, denser towards its edges. */
const clear = (m, rim, opacity) => { m.material = m.material.clone(); Object.assign(m.material, { side: 0, transparent: true, depthWrite: false, opacity }); rimmed(m.material, rim); m.castShadow = m.receiveShadow = false; return m; };
/** Joins meshes (with their positions and turns) into one shape. */
function joined(s, list) {
  const P = [], N = [], I = [];
  for (const m of list) { m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix), base = P.length / 3, n = g.attributes.position.count; for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (let i = 0, c = g.index ? g.index.count : n; i < c; i++) I.push(base + (g.index ? g.index.getX(i) : i)); }
  const q = new s.THREE.BufferGeometry(); q.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new s.THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
  return q;
}
/** A bacterium's coat of short hairs: `list` are its smooth parts along y, hairs stand between y0 and y1 (or all round a cap). */
function hairy(s, body, r, n, cap) {
  const T = s.THREE, up = new T.Vector3(0, 1, 0), list = [body]; if (s.low) return joined(s, list);
  for (let i = 0; i < n; i++) { const a = i * 2.4, u = (i + 0.5) / n, lift = cap ? u * 1.5 : 0, d = new T.Vector3(Math.cos(a) * Math.cos(lift), Math.sin(lift) * (i % 2 ? 1 : -1), Math.sin(a) * Math.cos(lift)), m = s.mesh(new T.ConeGeometry(r * 0.045, r * 0.42, 4), 'white'); m.position.copy(d).multiplyScalar(r * 1.17); if (!cap) m.position.y = u - 0.5; m.quaternion.setFromUnitVectors(up, d); list.push(m); }
  return joined(s, list);
}

// ---------- 1. bacteria on a dish ----------

// Growth against temperature (Ratkowsky's curve for a gut bacterium): doublings per hour.
const RATE = (T) => { if (T <= 5 || T >= 47.5) return 0; const f = ((T - 5) * (1 - Math.exp(0.35 * (T - 47.5)))) ** 2; return (3 * f) / 990; };
const MAX = 380, HOUR = 10; // cells the food can carry; seconds of film per hour

function dish(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(21), R = 0.11, EDGE = 3.05, T = s.THREE;
  // A glass dish with a jelly of food on a lab bench; the wire loop beside it is for picking up bacteria.
  root.add(s.box(10.4, 0.12, 9, 'wood', { at: [0, -0.07, 0] }), clear(s.lathe([[0, 0], [3.42, 0], [3.49, 0.02], [3.52, 0.08], [3.52, 0.68], [3.5, 0.72], [3.45, 0.72], [3.42, 0.68], [3.41, 0.1], [0, 0.08]], 'glass', { seg: 110, cast: false }), 0.8, 0.2));
  root.add(s.lathe([[0, 0.33], [3.1, 0.33], [3.3, 0.335], [3.38, 0.37], [3.4, 0.37], [3.4, 0.08], [0, 0.08]], s.tone('fat').lerp(s.tone('white'), 0.4), { seg: 100, rough: 0.22, cast: false }));
  root.add(s.tube([[-3.6, 0.06, 3.7], [-2.6, 0.05, 3.85], [-1.5, 0.04, 3.95]], 0.075, 'physics', { cast: true }), s.tube([[-1.5, 0.04, 3.95], [-0.9, 0.03, 4.0], [-0.55, 0.03, 4.02]], 0.016, 'steel'), s.ring(0.13, 0.014, 'steel', { rot: [Math.PI / 2, 0, 0], at: [-0.42, 0.03, 4.03], seg: 30 }));
  const ends = s.many(hairy(s, s.ball(R, 'teal', { seg: 18 }), R, 22, true), MAX * 2 + 40, 'teal', { rough: 0.38 }), rods = s.many(hairy(s, s.mesh(new T.CylinderGeometry(R, R, 1, 18, 1, true), 'teal'), R, 26, false), MAX + 20, 'teal', { rough: 0.38 });
  root.add(ends.mesh, rods.mesh);
  const teal = s.tone('teal'), pink = s.tone('pink'), dead = s.tone('stone'), mix = new T.Color(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), dir = new T.Vector3();
  let cells = [], hours = 0, drugAt = null, tick = 0, log = [];
  const grid = new Map();
  const born = (x, z, a, len, tough) => ({ x, z, a, len, goal: 0.48 + rand() * 0.24, tough, fade: 0 });
  const alive = () => cells.reduce((n, c) => n + (c.fade ? 0 : 1), 0);
  function reset() { cells = [born(-0.25, 0.1, 0.4, 0.3, false), born(0.35, -0.2, 1.9, 0.4, false), born(0.1, 0.45, -0.5, 0.35, false)]; hours = 0; drugAt = null; log = [[0, 3, 0]]; }
  reset();
  function push() {
    // Every cell is three beads in a row; beads of different cells may not overlap.
    grid.clear();
    const beads = [];
    cells.forEach((c, i) => { for (const k of [-1, 0, 1]) { const b = [c.x + Math.cos(c.a) * c.len * 0.5 * k, c.z + Math.sin(c.a) * c.len * 0.5 * k, i, k]; beads.push(b); const key = Math.floor(b[0] / 0.24) * 1000 + Math.floor(b[1] / 0.24); let g = grid.get(key); if (!g) grid.set(key, (g = [])); g.push(b); } });
    for (const b of beads) {
      const gx = Math.floor(b[0] / 0.24), gz = Math.floor(b[1] / 0.24), c = cells[b[2]];
      for (let ix = gx - 1; ix <= gx + 1; ix++) for (let iz = gz - 1; iz <= gz + 1; iz++) for (const o of grid.get(ix * 1000 + iz) || []) {
        if (o[2] === b[2]) continue;
        const dx = b[0] - o[0], dz = b[1] - o[1], d2 = dx * dx + dz * dz; if (d2 > 4 * R * R || d2 < 1e-9) continue;
        const d = Math.sqrt(d2), f = (2 * R - d) * 0.22 / d; c.x += dx * f; c.z += dz * f;
        c.a += b[3] * (Math.cos(c.a) * dz - Math.sin(c.a) * dx) * f * 0.9 / Math.max(0.2, c.len);
      }
      const r = Math.hypot(b[0], b[1]); if (r > EDGE) { c.x -= (b[0] / r) * (r - EDGE) * 0.5; c.z -= (b[1] / r) * (r - EDGE) * 0.5; }
    }
  }
  s.anchor('one', () => root.visible && cells[0] && [cells[0].x, 0.44, cells[0].z]); s.anchor('place', () => root.visible && [2.6, 0.34, 1.3]);
  return {
    root, reset,
    drug() { if (drugAt === null) drugAt = hours; },
    update(dt) {
      const dh = dt / HOUR, n = alive(), rate = RATE(p.temp) * clamp(3 * (1 - n / MAX), 0, 1), heat = p.temp > 47.5 ? 0.6 * 2 ** ((p.temp - 48) / 3) : 0;
      hours += dh;
      const more = [];
      for (const c of cells) {
        if (c.fade) { c.fade += dt * 0.5; continue; }
        c.len += (c.len + 2 * R) * Math.LN2 * rate * dh;
        const risk = heat + (drugAt !== null && !c.tough ? 1.2 + 6 * (rate / 3) : 0);
        if (rand() < risk * dh) { c.fade = 0.01; continue; }
        if (c.len > c.goal && n + more.length < MAX) {
          // Split: two daughters, end to end, each half as long.
          const l = (c.len - 2 * R) / 2, dx = Math.cos(c.a) * (l / 2 + R), dz = Math.sin(c.a) * (l / 2 + R);
          more.push(born(c.x + dx, c.z + dz, c.a + rand.range(-0.18, 0.18), l, c.tough || (n > 60 && !cells.some((o) => o.tough) && !more.some((o) => o.tough))));
          c.x -= dx; c.z -= dz; c.len = l; c.goal = 0.48 + rand() * 0.24; c.a += rand.range(-0.18, 0.18);
        }
      }
      cells = cells.filter((c) => c.fade < 1).concat(more);
      if (dt > 0) { push(); push(); }
      cells.forEach((c, i) => {
        const dx = Math.cos(c.a) * c.len * 0.5, dz = Math.sin(c.a) * c.len * 0.5, k = 1 - c.fade * 0.8, y = 0.33 + R * k;
        mix.copy(c.tough ? pink : teal); if (c.fade) mix.lerp(dead, Math.min(1, c.fade * 3));
        ends.at(i * 2, c.x + dx, y, c.z + dz, k).at(i * 2 + 1, c.x - dx, y, c.z - dz, k).tint(i * 2, mix).tint(i * 2 + 1, mix);
        rods.turn(i, c.x, y, c.z, [k, c.len, k], q.setFromUnitVectors(up, dir.set(Math.cos(c.a), 0, Math.sin(c.a)))).tint(i, mix);
      });
      ends.show(cells.length * 2).done(); rods.show(cells.length).done();
      if ((tick += dt) < 0.12) return; tick = 0;
      const live = alive(), tough = cells.filter((c) => c.tough && !c.fade).length, full = RATE(p.temp);
      if (log[log.length - 1][0] < hours - 0.03) log.push([hours, live, tough]);
      if (log.length > 700) log = log.filter((_, i) => i % 2 === 0);
      s.read('a', `${fmt(hours, 1)} hours`); s.read('b', `${live}${tough ? `, ${tough} of them resistant` : ''}`);
      s.read('c', live === 0 ? 'All dead' : heat ? 'Too hot: they are dying' : drugAt !== null && tough < live ? 'The antibiotic is killing them' : full < 0.05 ? 'Too cold to grow, but alive' : live > MAX * 0.93 ? 'Full: food and room are used up' : `Doubling every ${full < 0.5 ? `${fmt(1 / full, 0)} hours` : `${fmt(60 / full, 0)} minutes`}`);
    },
    chart(ctx, w, h, c) {
      const xmax = Math.max(3, hours);
      plot(ctx, { x: 46, y: 10, w: w - 62, h: h - 40, xmin: 0, xmax, ymin: 0, ymax: 400, xlabel: 'hours', ylabel: 'bacteria', c, grid: 2, series: [{ data: log.map(([a, b]) => [a, b]), color: c.good }, { data: log.map(([a, , b]) => [a, b]), color: c.bad }] });
    },
  };
}

// ---------- 2. milk to yoghurt ----------

// Starter bacteria double every 40 minutes at 43 °C until crowded; the acid they make lowers the pH
// from 6.6 (milk) towards 4.3. Milk protein starts to stick together below pH 5.3 and is set at 4.6.
const curve = (warm) => { let B = 1, A = 0; const out = []; for (let i = 0; i <= 140; i++) { out.push([i / 20, 4.3 + 2.3 * Math.exp(-A / 21), B]); for (let k = 0; k < 5; k++) { const d = 0.01; B += (warm ? 1.04 : 0.004) * B * (1 - B / 30) * d; A += B * (warm ? 1 : 0.02) * d; } } return out; };
const WARM = curve(true), COLD = curve(false), NONE = COLD.map(([h]) => [h, 6.6, 0]);

function milk(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(33), T = s.THREE;
  const N = 190, r = 0.155, B = [5.2, 2.9, 2.6], C = [1.55, 1.5, 0]; // the box is about 2.5 µm long
  root.add(s.box(...B, 'glass', { at: C, opacity: 0.08, cast: false, receive: false }));
  for (const [sx, sy, sz, ax] of [[0, 1, 1, 'x'], [0, 1, -1, 'x'], [0, -1, 1, 'x'], [0, -1, -1, 'x'], [1, 0, 1, 'y'], [1, 0, -1, 'y'], [-1, 0, 1, 'y'], [-1, 0, -1, 'y'], [1, 1, 0, 'z'], [1, -1, 0, 'z'], [-1, 1, 0, 'z'], [-1, -1, 0, 'z']]) root.add(s.cyl(0.018, B['xyz'.indexOf(ax)], 'steel', { cast: false, seg: 10, at: [C[0] + (sx * B[0]) / 2, C[1] + (sy * B[1]) / 2, C[2] + (sz * B[2]) / 2], rot: ax === 'x' ? [0, 0, Math.PI / 2] : ax === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0] }));
  // A ball of milk protein is itself a heap of thousands of small lumps.
  const lumps = s.blob(r, 'bone', { bump: 0, seg: s.low ? 4 : 9 }).geometry, lp = lumps.attributes.position, lv = new T.Vector3(); for (let i = 0; i < lp.count; i++) { lv.fromBufferAttribute(lp, i).normalize(); let q = -1; for (let k = 0; k < 46; k++) { const y = 1 - (2 * (k + 0.5)) / 46, a = k * 2.4, w = Math.sqrt(1 - y * y); q = Math.max(q, lv.x * Math.cos(a) * w + lv.y * y + lv.z * Math.sin(a) * w); } const e = Math.acos(Math.min(1, q)) / 0.36; lv.multiplyScalar(r * (0.9 + 0.12 * Math.sqrt(Math.max(0, 1 - e * e)))); lp.setXYZ(i, lv.x, lv.y, lv.z); } lumps.computeVertexNormals();
  const balls = s.many(lumps, N, s.c.dark ? 'white' : 'bone', { rough: 0.6 }), sugar = s.many('ball', 150, 'yellow', { r: 0.045, seg: 1, cast: false }); root.add(balls.mesh, sugar.mesh);
  const x = Array.from({ length: N }, () => [0, 1, 2].map((k) => rand.range(-0.5, 0.5) * (B[k] - 2 * r))), near = new Int8Array(N);
  const dots = Array.from({ length: 150 }, (_, i) => ({ x: [0, 1, 2].map((k) => rand.range(-0.49, 0.49) * B[k]), rank: i / 150 }));
  // Starter: rods (Lactobacillus) and chains of balls (Streptococcus), drawn too small beside the protein.
  const chain = s.sculpt([[-0.33, 0.02], [-0.11, -0.02], [0.11, 0.025], [0.33, -0.01]].map(([x2, y]) => ({ ball: [x2, y, 0], r: [0.128, 0.122, 0.122] })), 'violet', { cell: 0.028, melt: 0.035, rough: 0.4 });
  const bugs = Array.from({ length: 22 }, (_, i) => { const g = i % 2 ? chain.clone() : bacterium(s, { l: 0.72, name: 'teal', tail: false }); const h = s.group(g); h.position.set(C[0] + rand.range(-2.2, 2.2), C[1] + rand.range(-1.1, 1.1), rand.range(-0.9, 1)); h.rotation.set(0, rand() * 6, rand() * 2); h.home = h.position.clone(); root.add(h); return h; });
  bugs[0].position.set(C[0] - 0.5, C[1] + 0.35, 1.1); bugs[0].home.copy(bugs[0].position); bugs[0].rotation.set(0, 0.3, 0.2);
  // The jar rocks gently: a liquid keeps its surface level, a set yoghurt tilts along.
  root.add(s.cyl(1.25, 0.09, 'wood', { at: [-2.75, 0.03, 0.2], seg: 72 })); const jar = s.group(clear(s.lathe(new T.CatmullRomCurve3([[0.001, 0.02], [0.6, 0], [0.8, 0.02], [0.87, 0.12], [0.87, 0.6], [0.87, 1.2], [0.86, 1.62], [0.8, 1.82], [0.72, 1.92], [0.72, 1.98], [0.77, 2.0], [0.77, 2.05], [0.73, 2.07], [0.73, 2.16], [0.76, 2.19], [0.73, 2.21], [0.69, 2.18]].map(([a, b]) => new T.Vector3(a, b, 0)), false, 'centripetal').getPoints(110).map((v) => [v.x, v.y]), 'glass', { cast: false, seg: 72 }), 0.85, 0.16)); jar.position.set(-2.75, 0.1, 0.2); root.add(jar);
  const geo = new T.CylinderGeometry(0.82, 0.78, 1.4, 48, 1), base = Float32Array.from(geo.attributes.position.array); jar.add(s.mesh(geo, 'white', { at: [0, 0.75, 0] }));
  s.label('enlarged about 50,000 times', () => root.visible && [C[0], B[1] + 0.08, 0], { side: 'top', plain: true });
  const now = () => (p.batch === 'warm' ? WARM : p.batch === 'cold' ? COLD : NONE)[clamp(Math.round(p.hours * 20), 0, 140)];
  s.anchor('casein', () => root.visible && [C[0] + x[7][0], C[1] + x[7][1], x[7][2] + r]); s.anchor('net', () => root.visible && [C[0] + x[40][0], C[1] + x[40][1], x[40][2] + r]);
  s.anchor('starter', () => root.visible && bugs[0].visible && [bugs[0].position.x, bugs[0].position.y + 0.1, bugs[0].position.z + 0.1]);
  s.anchor('acid', () => { if (!root.visible) return false; const d = dots[0].x; return [C[0] + d[0], C[1] + d[1], d[2]]; }); s.anchor('jar', () => root.visible && [-2.55, 1.35, 0.95]);
  const hot = s.tone('hot'), sweet = s.tone('yellow'); let tick = 0;
  return {
    root,
    update(dt, t) {
      const [, ph, B1] = now(), stick = clamp((5.35 - ph) / 0.6, 0, 1), d0 = 2 * r, step = 0.55 * Math.sqrt(Math.max(1e-5, dt));
      // Protein balls jiggle about. While they carry charge they bounce off each other; acid takes the charge away and they stick.
      if (dt > 0) {
        for (let i = 0; i < N; i++) { const k = step / (1 + stick * near[i] * 2.6); for (let a = 0; a < 3; a++) x[i][a] += rand.gauss() * k; near[i] = 0; }
        const reach = d0 * (1 + 0.55 * stick);
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const dx = x[i][0] - x[j][0]; if (dx > reach || dx < -reach) continue; const dy = x[i][1] - x[j][1]; if (dy > reach || dy < -reach) continue; const dz = x[i][2] - x[j][2], d = Math.hypot(dx, dy, dz) || 1e-6;
          if (d > reach) continue;
          const f = d < d0 ? ((d0 - d) * 0.5) / d : near[i] < 4 && near[j] < 4 ? (-(d - d0) * 0.3 * stick) / d : 0; if (stick > 0.05) { near[i] += 1; near[j] += 1; }
          x[i][0] += dx * f; x[i][1] += dy * f; x[i][2] += dz * f; x[j][0] -= dx * f; x[j][1] -= dy * f; x[j][2] -= dz * f;
        }
      }
      for (let i = 0; i < N; i++) { for (let a = 0; a < 3; a++) { const m = B[a] / 2 - r; if (x[i][a] > m) x[i][a] = 2 * m - x[i][a]; else if (x[i][a] < -m) x[i][a] = -2 * m - x[i][a]; } balls.at(i, C[0] + x[i][0], C[1] + x[i][1], x[i][2]); } balls.done();
      const acid = clamp((6.6 - ph) / 2.3, 0, 1);
      dots.forEach((q, i) => { for (let a = 0; a < 3; a++) { q.x[a] += rand.gauss() * step * 1.6; const m = B[a] / 2; if (Math.abs(q.x[a]) > m) q.x[a] = Math.sign(q.x[a]) * (2 * m - Math.abs(q.x[a])); } sugar.at(i, C[0] + q.x[0], C[1] + q.x[1], q.x[2]).tint(i, q.rank < acid * 0.9 ? hot : sweet); }); sugar.done();
      const shown = p.batch === 'none' ? 0 : Math.round(clamp(3 + (B1 / 30) * 20, 3, 22));
      bugs.forEach((b, i) => { b.visible = i < shown; b.position.set(b.home.x + 0.06 * Math.sin(t * 0.8 + i), b.home.y + 0.06 * Math.sin(t * 1.1 + i * 2), b.home.z); });
      const tilt = 0.2 * Math.sin(t * 1.1); jar.rotation.z = tilt; jar.position.y = 0.08 + 0.72 * Math.abs(Math.sin(tilt)); const a = geo.attributes.position, lag = Math.tan(-tilt) * (1 - clamp(stick * 1.15, 0, 1));
      for (let i = 0; i < a.count; i++) if (base[i * 3 + 1] > 0) a.setY(i, 0.7 + base[i * 3] * lag); a.needsUpdate = true; geo.computeVertexNormals();
      if ((tick += dt) < 0.12) return; tick = 0;
      s.read('a', `${fmt(p.hours, 1)} h at ${p.batch === 'cold' ? '4' : '43'} °C`); s.read('b', p.batch === 'none' ? 'None were added' : B1 < 1.5 ? 'As many as at the start' : `${fmt(B1, 0)} times as many as at the start`); s.read('c', `pH ${fmt(ph, 1)}: ${ph > 5.35 ? 'still liquid milk' : ph > 4.75 ? 'the protein is clumping' : 'set: this is yoghurt'}`);
    },
    chart(ctx, w, h, c) {
      const line = p.batch === 'warm' ? WARM : p.batch === 'cold' ? COLD : NONE, box = { x: 46, y: 10, w: w - 62, h: h - 40 };
      plot(ctx, { ...box, xmin: 0, xmax: 7, ymin: 4, ymax: 7, xlabel: 'hours', ylabel: 'pH (lower is sourer)', c, grid: 3, series: [{ data: line.map(([a, b]) => [a, b]), color: c.accent }, { data: [[0, 5.3], [7, 5.3]], color: c.faint }] });
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(box.x + (p.hours / 7) * box.w, box.y + box.h * (1 - (now()[1] - 4) / 3), 5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 3. counting cells ----------

// Sender, Fuchs and Milo 2016, for a 70 kg man: 30 trillion human cells (25 trillion of them red blood
// cells, about 3 kg; 46 kg of cells in all) and 38 trillion bacteria (0.2 kg). One token is a
// trillion. The old claim, from 1972, was 10 trillion human cells and 100 trillion bacteria.
function bodyCount(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(5), T = s.THREE;
  const who = person(s, { h: 3.1, shirt: 'glass', trousers: 'glass', skin: 'glass', hair: 'glass' }); who.position.set(-2.2, 0, 0); root.add(who);
  who.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.copy(s.tone('skin')); o.material.transparent = true; o.material.opacity = 0.2; o.material.depthWrite = false; rimmed(o.material, 0.6); o.castShadow = false; o.renderOrder = 4; } });
  root.add(s.box(7.7, 0.08, 2.6, 'planks', { at: [0.55, -0.05, 0] }));
  // The large intestine is a scan; k turns its millimetres into this person's size. The line runs through its middle.
  const k = 3.1 / 1706, at0 = (x, y, z) => new T.Vector3(-2.2 + x * k, (y + 70) * k, (z - 95) * k), bend = new T.CatmullRomCurve3([[-72, 893, 126], [-99, 932, 113], [-100, 962, 112], [-90, 1023, 115], [-82, 1044, 128], [-62, 1031, 150], [-27, 1019, 170], [18, 1017, 175], [60, 1030, 150], [84, 1046, 130], [96, 1042, 124], [84, 1014, 114], [90, 969, 109], [94, 926, 107], [88, 888, 113], [72, 868, 115], [50, 856, 110], [31, 849, 95], [14, 842, 80], [6, 836, 50], [12, 818, 40], [6, 790, 36], [0, 765, 31]].map((v) => at0(...v)));
  const gut = organ(s, 'largeIntestine', { size: 307.4 * k, parts: { appendix: false } }); gut.position.copy(at0(-4.8, 911, 104)); for (const m of new Set(Object.values(gut.parts))) { m.material.color.set('#d8756b'); clear(m, 0.55, 0.62); m.renderOrder = 2; } root.add(gut);
  const germs = s.many(new T.CapsuleGeometry(0.0085, 0.022, 3, 8), 900, 'teal', { cast: false }); root.add(germs.mesh);
  const lie = new T.Quaternion(), turn = new T.Euler(); for (let i = 0; i < 900; i++) { const v = bend.getPointAt(rand()); lie.setFromEuler(turn.set(rand() * 6, rand() * 6, rand() * 6)); if (i < 860) germs.turn(i, v.x + rand.gauss() * 0.015, v.y + rand.gauss() * 0.015, v.z + rand.gauss() * 0.015, 1, lie); else germs.turn(i, -2.2 + rand.range(-0.25, 0.25), rand.range(0.2, 2.6), rand.range(0.02, 0.18), 1, lie); } germs.done();
  // Tokens dropped one by one: each comes to rest on those already lying there.
  const heap = (n, r, wide) => { const at = []; for (let i = 0; i < n; i++) { let best = null; for (let k = 0; k < 14; k++) { const a = rand() * 6.283, q = wide(i) * Math.sqrt(rand()), x = q * Math.cos(a), z = q * Math.sin(a); let y = r * 0.8; for (const b of at) { const d = Math.hypot(x - b[0], z - b[2]); if (d < 1.7 * r) y = Math.max(y, b[1] + Math.sqrt((1.7 * r) ** 2 - d * d) * 0.85); } if (!best || y < best[1]) best = [x, y, z]; } at.push(best); } return at; };
  const red = s.group(), other = s.group(), germ = s.group(); red.position.x = 0.05; other.position.x = 1.55; germ.position.x = 3.2; root.add(red, other, germ);
  for (const [x, y, z] of heap(25, 0.17, () => 0.5)) { const c = bloodCell(s, { r: 0.19 }); c.position.set(x, y, z); c.rotation.set(rand.range(-0.4, 0.4), 0, rand.range(-0.4, 0.4)); red.add(c); }
  for (const x of [0.05, 1.55, 3.2]) root.add(s.cyl(0.71, 0.05, 'darkwood', { at: [x, 0.012, 0], seg: 64 }));
  heap(5, 0.19, () => 0.34).forEach(([x, y, z], i) => { const c = clear(s.blob(0.2, '#e0a07f', { bump: 0.16, seed: i * 3 + 1, seg: 14, rough: 0.4 }), 0.6, 0.62), n = s.blob(0.085, 'violet', { bump: 0.1, seed: i, seg: 6, cast: false }), g = s.group(n, c); c.castShadow = true; n.position.set(0.03 * Math.sin(i * 2), 0.02, 0.05); g.position.set(x, y, z); other.add(g); });
  const rod = joined(s, [s.mesh(new T.CapsuleGeometry(0.082, 0.2, 8, 20), 'teal'), ...(s.low ? [] : Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, y = -0.15 + (0.3 * (i + 0.5)) / 34, m = s.mesh(new T.ConeGeometry(0.0045, 0.04, 4), 'teal'), d = new T.Vector3(Math.cos(a), 0, Math.sin(a)); m.position.copy(d).multiplyScalar(0.09); m.position.y = y; m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); return m; }))]); rod.rotateZ(Math.PI / 2);
  const bugs = s.many(rod, 100, 'teal', { rough: 0.4 }), q = new T.Quaternion(), e = new T.Euler(), tops = []; germ.add(bugs.mesh);
  heap(100, 0.13, (i) => 0.52 * Math.cbrt(Math.max(38, i) / 38)).forEach(([x, y, z], i) => { bugs.turn(i, x, y, z, 1, q.setFromEuler(e.set(0, rand() * 3, rand.range(-0.3, 0.3)))); tops.push(Math.max(y, tops.at(-1) || 0)); }); bugs.done();
  const now = { bug: 1, red: 1, other: 1, n: 38 };
  const human = s.label('', () => root.visible && [0.8, 0.2 + 0.95 * Math.max(now.red, now.other * 0.75), 0], { side: 'top' }), tag = s.label('', () => root.visible && [3.2, 0.2 + (tops[Math.round(now.n) - 1] + 0.15) * now.bug, 0], { side: 'top' });
  s.anchor('gut', () => root.visible && [-2.2 + 98 * k, (960 + 70) * k, 0.09]); s.anchor('human', () => root.visible && [1.6, 0.42 * now.other, 0.25]); s.anchor('red', () => root.visible && [0.05, 0.5 * now.red, 0.3 * now.red]); s.anchor('bugs', () => root.visible && [3.2, tops[Math.round(now.n) - 1] * 0.7 * now.bug, 0.35 * now.bug]);
  let tick = 0;
  return {
    root,
    update(dt) {
      const k = Math.min(1, dt * 3), heavy = p.by === 'weight';
      // By weight each token shrinks or grows until its volume stands for its kilograms.
      now.bug += ((heavy ? 0.136 : 1) - now.bug) * k; now.red += ((heavy ? 0.385 : 1) - now.red) * k; now.other += ((heavy ? 1.6 : 1) - now.other) * k; now.n += ((p.by === 'old' ? 100.4 : 38) - now.n) * k; red.children.forEach((c, i) => { c.visible = p.by !== 'old' || i < 5; });
      red.scale.setScalar(now.red); other.scale.setScalar(now.other); germ.scale.setScalar(now.bug); bugs.show(Math.round(now.n));
      tag.set(heavy ? 'bacteria: 0.2 kg' : p.by === 'old' ? 'claimed: 100 trillion' : '38 trillion bacteria'); human.set(heavy ? 'human cells: 46 kg' : p.by === 'old' ? 'claimed: 10 trillion' : '30 trillion human cells');
      if ((tick += dt) < 0.2) return; tick = 0;
      s.read('a', 'A 70 kg man, at any moment'); s.read('b', heavy ? 'About 0.2 kg, like an apple' : '38 trillion (38 million million)'); s.read('c', heavy ? 'By weight you are nearly all human' : p.by === 'old' ? 'A rough guess from 1972, repeated for decades' : 'By number it is close to a draw');
    },
    chart(ctx, w, h, c) {
      const rows = p.by === 'weight' ? [['human cells', 46, '46 kg'], ['bacteria', 0.2, '0.2 kg']] : p.by === 'old' ? [['human cells', 10, '10 trillion (too few)'], ['bacteria', 100, '100 trillion (too many)']] : [['human cells', 30, '30 trillion'], ['bacteria', 38, '38 trillion']], top = Math.max(...rows.map((r) => r[1]));
      ctx.font = '500 13px sans-serif'; ctx.textBaseline = 'middle';
      rows.forEach(([name, v, txt], i) => { const y = 24 + i * 46, L = (w - 270) * (v / top); ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText(name, 92, y + 13); ctx.fillStyle = i ? c.good : c.bad; ctx.fillRect(102, y, Math.max(2, L), 26); ctx.fillStyle = c.ink; ctx.textAlign = 'left'; ctx.fillText(txt, 110 + Math.max(2, L), y + 13); });
    },
  };
}
