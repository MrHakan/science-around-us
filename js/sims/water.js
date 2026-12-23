// Water at four scales. Molecules: 160 of them, either on the sites of real ice (type Ih, with its hydrogen
// bonds) or crowded together as a liquid, in a box whose lid follows the measured density. Lake: twenty water
// layers that cool, sink and freeze by the heat balance. Pipe: an ice plug squeezes the trapped water.
// Road: salt lowers the freezing point (measured curve), so ice melts until the brine is weak enough.
import { fmt, clamp } from '../kit.js';
import { vessel, fish, tree, table, ATOM } from '../sim/props.js';

/** Density of water (g/cm³) below, at and above freezing: measured values, straight lines between them. */
const RHO = [[0, 0.99984], [4, 0.99997], [10, 0.9997], [20, 0.9982], [30, 0.99565], [40, 0.9922], [60, 0.9832], [80, 0.9718], [100, 0.9584]];
const along = (table, x) => { if (x <= table[0][0]) return table[0][1]; for (let i = 1; i < table.length; i++) if (x <= table[i][0]) { const [a, y] = table[i - 1], [b, z] = table[i]; return y + ((z - y) * (x - a)) / (b - a); } return table[table.length - 1][1]; };
const density = (T) => along(RHO, T), iceDensity = (T) => 0.9167 - 0.00014 * T;
/** Freezing point of salt water: share of salt by weight (%) against temperature (°C). */
const BRINE = [[0, 0], [1, -0.59], [5, -3.05], [10, -6.56], [15, -10.89], [20, -16.46], [23.3, -21.1]];
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

export default {
  id: 'water',
  label: 'An ice cube floating in a glass, and beside it 160 water molecules in a box with a movable lid',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.1, 12.2], at: [0.1, 1.95, 0] },
    glass: { from: [-3.5, 2.5, 6.8], at: [-3.6, 1.5, 0], tall: true },
    molecules: { from: [2.6, 2.7, 8.6], at: [1.7, 1.9, 0] },
    tunnels: { from: [1.75, 1.75, 13], at: [1.75, 1.65, 0], fov: 17 },
    lake: { from: [1, 3.6, 12], at: [0, 0.55, 0] },
    bottom: { from: [1.4, 0.7, 6.4], at: [0.6, 0.1, 0] },
    pipe: { from: [0.5, 3, 12.6], at: [0.1, 1.65, 0] },
    plug: { from: [-0.9, 2.5, 6.6], at: [-1.2, 1.55, 0] },
    split: { from: [2.7, 2.6, 6.4], at: [2.2, 1.5, 0] },
    road: { from: [0.4, 3.5, 12], at: [0, 1.45, 0] },
    film: { from: [2.9, 2.6, 7.6], at: [2.3, 1.75, 0] },
    grains: { from: [-3.1, 2.3, 5.8], at: [-3.1, 0.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'ice', options: [{ value: 'ice', label: 'Molecules', view: 'home' }, { value: 'lake', label: 'Frozen lake', view: 'lake' }, { value: 'pipe', label: 'Water pipe', view: 'pipe' }, { value: 'road', label: 'Icy road', view: 'road' }] },
    temp: { label: 'Temperature', min: -20, max: 95, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'ice' },
    air: { label: 'Air temperature', min: -25, max: 15, step: 1, value: -10, unit: '°C', when: (p) => p.mode === 'lake' },
    heavy: { label: 'Pretend ice sinks', value: false, when: (p) => p.mode === 'lake' },
    cold: { label: 'Air around the pipe', min: -20, max: 10, step: 1, value: -8, unit: '°C', when: (p) => p.mode === 'pipe' },
    drip: { label: 'Leave the tap dripping', value: false, when: (p) => p.mode === 'pipe' },
    frost: { label: 'Road temperature', min: -25, max: 2, step: 1, value: -5, unit: '°C', when: (p) => p.mode === 'road' },
    salt: { label: 'Salt spread', min: 0, max: 80, step: 5, value: 0, unit: 'g/m²', when: (p) => p.mode === 'road' },
  },
  actions: { freeze: { label: 'Freeze the water', primary: true }, melt: 'Melt the ice', burst: 'Burst pipe', again: 'Start again' },
  readouts: { a: { ice: 'State', lake: 'The lake', pipe: 'The pipe', road: 'The ice' }, b: { ice: 'Temperature', lake: 'Temperature', pipe: 'Around the pipe', road: 'Temperature' }, c: { ice: 'Room it needs', lake: 'Ice', pipe: 'Ice', road: 'Melted' }, d: { ice: 'Density', lake: 'Time', pipe: 'Trapped water', road: 'Salt' } },
  notes: {
    lid: { title: 'The lid', text: 'It rests on the molecules. The red line marks how high it stood when the water was at 4 °C.' },
    cube: { title: 'An ice cube', text: 'Eleven twelfths of it are under water, one twelfth looks out.' },
    deep: { title: 'The deep water', text: 'Water at 4 °C is the heaviest, so it lies at the bottom.' },
    gauge: { title: 'Pressure gauge', text: 'It shows the pressure of the water trapped between the ice and the closed tap.' },
    brine: { title: 'Salty water', text: 'Salt has split into charged particles, purple and green. They take up places next to the ice.' },
    icy: { title: 'A thin layer of ice', text: 'It is one millimetre thick here, drawn much thicker.' },
  },
  anchors: ['link', 'ring', 'above', 'top', 'fish', 'sheet', 'plug', 'trapped', 'slit', 'tap', 'leave', 'back', 'ion', 'grain', 'melted'],

  build(s) {
    const { p } = s, scenes = { ice: molecules(s), lake: lake(s), pipe: pipe(s), road: road(s) };
    const ground = s.ground(-1.2);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; if (ground) ground.position.y = { ice: -3.2, lake: -1.45, pipe: -0.65, road: -0.35 }[v]; scenes[v].start(); }, heavy: () => scenes.lake.start() },
      act: {
        freeze() { const m = p.mode; s.set({ ice: 'temp', lake: 'air', pipe: 'cold', road: 'frost' }[m], m === 'road' ? -5 : -10); }, melt() { const m = p.mode; if (m === 'road') s.set('salt', 40); else s.set({ ice: 'temp', lake: 'air', pipe: 'cold' }[m], m === 'ice' ? 20 : 8); },
        burst() { s.set('mode', 'pipe'); scenes.pipe.break(); }, again() { scenes[p.mode].start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- shared: water molecules ----------

function waters(s, root, n, k) {
  const o = s.many('ball', n, ATOM.O[0], { r: 0.095 * k, seg: 2, rough: 0.5 }), h = s.many('ball', n * 2, ATOM.H[0], { r: 0.062 * k, seg: 1, rough: 0.5 }), v = new s.THREE.Vector3(); root.add(o.mesh, h.mesh);
  return { put(i, x, y, z, q) { o.at(i, x, y, z); for (const e of [0, 1]) { v.set((e ? 1 : -1) * 0.08 * k, -0.062 * k, 0).applyQuaternion(q); h.at(i * 2 + e, x + v.x, y + v.y, z + v.z); } }, done() { o.done(); h.done(); } };
}
/** Sites of ice Ih in Å, tunnels along z, each with its neighbours and a rotation that obeys the ice rule: one hydrogen per link, two per molecule. */
function iceSites(s, nx, ny, nz, rand) {
  const a = 4.52, b = a * Math.sqrt(3), c = 7.36, { THREE } = s, P = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const [x, y, z] of [[0, 1 / 3, 0], [0.5, 1 / 6, 0.5], [0, 1 / 3, 0.375], [0.5, 1 / 6, 0.875], [0.5, 5 / 6, 0], [0, 2 / 3, 0.5], [0.5, 5 / 6, 0.375], [0, 2 / 3, 0.875]]) P.push([(i + x) * a, (j + y) * b, (k + z) * c]);
  const near = P.map((q, i) => P.map((r, j) => j).filter((j) => j !== i && Math.hypot(q[0] - P[j][0], q[1] - P[j][1], q[2] - P[j][2]) < 3)), gives = P.map(() => new Set());
  near.forEach((l, i) => l.forEach((j) => { if (j > i) (rand() < 0.5 ? gives[i].add(j) : gives[j].add(i)); }));
  for (let n = 0; n < 60000; n++) { const i = Math.floor(rand() * P.length), out = gives[i].size, spare = 4 - near[i].length; if (out > 2) { const l = [...gives[i]], j = l[Math.floor(rand() * l.length)]; gives[i].delete(j); gives[j].add(i); } else if (out + spare < 2) { const l = near[i].filter((j) => gives[j].has(i)), j = l[Math.floor(rand() * l.length)]; gives[j].delete(i); gives[i].add(j); } }
  const turn = P.map((q, i) => {
    const D = [...gives[i]].map((j) => new THREE.Vector3(...P[j]).sub(new THREE.Vector3(...q)).normalize()), sum = new THREE.Vector3(); near[i].forEach((j) => sum.add(new THREE.Vector3(...P[j]).sub(new THREE.Vector3(...q)).normalize()));
    while (D.length < 2) { const w = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.4).sub(sum).normalize(); if (!D.length || D[0].dot(w) < 0.3) D.push(w); }
    const y = D[0].clone().add(D[1]).normalize().negate(), x = D[1].clone().sub(D[0]).normalize(), z = x.clone().cross(y).normalize(); y.copy(z).cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  });
  return { P, near, gives, turn, size: [nx * a, ny * b, nz * c] };
}
function frame(s, root, [w, h, d], [x, y, z]) {
  const o = { seg: 6, cast: false }, r = 0.012; for (const a of [-1, 1]) for (const b of [-1, 1]) root.add(s.cyl(r, h, 'faint', { ...o, at: [x + (a * w) / 2, y, z + (b * d) / 2] }), s.cyl(r, w, 'faint', { ...o, at: [x, y + (a * h) / 2, z + (b * d) / 2], rot: [0, 0, Math.PI / 2] }), s.cyl(r, d, 'faint', { ...o, at: [x + (a * w) / 2, y + (b * h) / 2, z], rot: [Math.PI / 2, 0, 0] }));
}
function lines(s, root, from, ends) { for (const e of ends) { const l = s.rope(2, 'faint', { r: 0.01 }); l.set([from, e]); root.add(l.bodies.mesh, l.joints.mesh); } }

// ---------- molecules: liquid or ice ---------- (1 Å = 0.2 units)

function molecules(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(6), u = 0.2, L = iceSites(s, 5, 2, 2, rand), N = L.P.length, W = L.size.map((v) => v * u), C = [1.7, 0, 0], X0 = C[0] - W[0] / 2, Z0 = -W[2] / 2, FULL = W[1], tmp = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  // The ice fills FULL at −0 °C; the same molecules need less height as a liquid.
  const height = (T, f) => FULL * 0.9167 * (f / iceDensity(Math.min(T, 0)) + (1 - f) / density(Math.max(T, 0))), H4 = height(4, 0);
  const site = L.P.map((q) => [X0 + (q[0] + 1.1) * u, (q[1] - 0.05) * u, Z0 + (q[2] + 0.5) * u]);
  const m = Array.from({ length: N }, (_, i) => ({ at: [...site[i]], v: [0, 0, 0], q: L.turn[i].clone(), goal: L.turn[i].clone(), site: -1, ice: false })), wat = waters(s, root, N, 1.45);
  const MAXB = 420, bond = s.many(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), MAXB, 'cold', { cast: false, opacity: 0.75 }); root.add(bond.mesh);
  root.add(s.box(W[0] + 0.3, 0.1, W[2] + 0.3, 'steel', { at: [C[0], -0.08, 0] })); frame(s, root, [W[0] + 0.12, FULL + 0.75, W[2] + 0.12], [C[0], (FULL + 0.75) / 2 - 0.03, 0]);
  const lid = s.box(W[0] + 0.08, 0.07, W[2] + 0.08, 'steel', { opacity: 0.55 }), mark = s.rope(5, 'hot', { r: 0.022 }), g = 0.09; root.add(lid, mark.bodies.mesh, mark.joints.mesh); { const x = W[0] / 2 + g, z = W[2] / 2 + g, y = H4 + 0.12; mark.set([[C[0] - x, y, -z], [C[0] - x, y, z], [C[0] + x, y, z], [C[0] + x, y, -z], [C[0] - x, y, -z]]); }
  // Left: a glass with one floating cube, all of it on a kitchen table.
  root.add(table(s, { w: 12.6, d: 5.2, h: 0.18, y: -0.13, legs: 2.89 }), s.lathe([[0.001, -0.13], [1.08, -0.13], [1.1, -0.1], [1.1, -0.03], [1.07, 0], [0.001, 0]], 'darkwood', { at: [-3.6, 0, 0], side: undefined }));
  const GX = -3.6, glass = vessel(s, { kind: 'glass', r: 1.05, h: 2.7, level: 0.7 }); glass.position.set(GX, 0, 0); root.add(glass); const cube = s.box(1.2, 1.2, 1.2, 'ice', { r: 0.15, opacity: 0.66, rough: 0.08 }), milky = s.blob(0.36, 'white', { bump: 0.3, seed: 4, squash: [1, 1.15, 1], opacity: 0.5, cast: false }), cracks = [[0.4, 0.3, 0.3], [2, -0.2, 0.9], [1.1, 0.9, -0.4]].map((q, i) => s.disc(0.42 - i * 0.07, 'white', { rot: q, opacity: 0.4, side: 'double', at: [0.12 - i * 0.13, 0.1 * i - 0.08, 0.1] })); cube.renderOrder = 2; milky.renderOrder = 1; cube.add(milky, ...cracks); root.add(cube); /* the last water to freeze keeps the air: a cloudy core */ const WL = 0.05 + 2.7 * 0.7; lines(s, root, [GX + 0.4, WL - 0.25, 0.4], [[C[0] - W[0] / 2 - 0.06, FULL + 0.7, W[2] / 2 + 0.06], [C[0] - W[0] / 2 - 0.06, 0, W[2] / 2 + 0.06]]);
  let frozen = 0, h = H4, clock = 0, links = 3.5, front = 0, was = false, assigned = false;
  const assign = () => { const free = new Set(site.keys()); m.forEach((w) => { let best = -1, d = 1e9; for (const k of free) { const q = site[k], e = (w.at[0] - q[0]) ** 2 + (w.at[1] - q[1] * h / FULL) ** 2 + (w.at[2] - q[2]) ** 2; if (e < d) { d = e; best = k; } } free.delete(best); w.site = best; }); assigned = true; };
  const order = site.map((q) => Math.hypot(q[0] - C[0] + 1.2, q[1] - 1.4, q[2] - 0.3)), far = Math.max(...order), near = L.near; let of = [];
  s.anchor('lid', () => root.visible && [C[0] + W[0] / 2 - 0.5, h + 0.16, W[2] / 2]); s.anchor('cube', () => root.visible && [GX - 0.25, WL - 0.4, 0.5]); s.anchor('above', () => root.visible && [GX + 0.15, WL + 0.06, 0.49]);
  s.anchor('ring', () => root.visible && [X0 + 1.1 * u + 2 * 4.52 * u, (0.5 + 0.5 - 0.02) * 7.83 * u * (h / FULL), Z0 + W[2] - 0.35]); let link = [0, 0, 0]; s.anchor('link', () => root.visible && link);
  const settle = (T) => { // jump to the state that belongs to this temperature
    m.forEach((w, i) => { w.at = [...site[i]]; w.site = i; w.q.copy(L.turn[i]); w.ice = T < 0; }); assigned = true; front = T < 0 ? far + 1 : 0; was = T < 0; frozen = T < 0 ? 1 : 0; h = height(T, frozen);
    if (T >= 0) for (let n = 0; n < 60; n++) step(0.05, 0, 3);
  };
  const step = (dt, t, k) => {
    const T = p.temp, hot = Math.sqrt((T + 273) / 293) * k, D = 0.53;
    for (const w of m) if (!w.ice) for (let c = 0; c < 3; c++) { if (rand() < dt * 2.4) w.v[c] = rand.gauss(); w.at[c] += w.v[c] * dt * 0.34 * hot; }
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const A = m[i], B = m[j]; if (A.ice && B.ice) continue; const x = A.at[0] - B.at[0], y = A.at[1] - B.at[1], z = A.at[2] - B.at[2]; if (Math.abs(x) > D || Math.abs(y) > D || Math.abs(z) > D) continue; const r = Math.hypot(x, y, z); if (r < D) { const f = ((D - r) / Math.max(r, 0.05)) * 0.3, a = A.ice ? 0 : 1, b = B.ice ? 0 : 1; A.at[0] += x * f * a; A.at[1] += y * f * a; A.at[2] += z * f * a; B.at[0] -= x * f * b; B.at[1] -= y * f * b; B.at[2] -= z * f * b; } }
    const lo = [X0 + 0.1, 0.12, Z0 + 0.1], hi = [X0 + W[0] - 0.1, h - 0.05, Z0 + W[2] - 0.1]; for (const w of m) if (!w.ice) for (let c = 0; c < 3; c++) { if (w.at[c] < lo[c]) { w.at[c] = lo[c]; w.v[c] = Math.abs(w.v[c]); } else if (w.at[c] > hi[c]) { w.at[c] = hi[c]; w.v[c] = -Math.abs(w.v[c]); } }
  };
  return {
    root, start() { settle(p.temp); },
    update(dt, t) {
      const T = p.temp, cold = T < 0; if (cold && !was) { assign(); front = 0; } was = cold;
      front = clamp(front + dt * (cold ? 0.55 + 0.03 * -T : -2.2), 0, far + 1); let n = 0;
      m.forEach((w) => { w.ice = w.site >= 0 && order[w.site] < front; if (w.ice) n++; }); frozen += (n / N - frozen) * Math.min(1, dt * 4); h += (height(T, frozen) - h) * Math.min(1, dt * 3);
      step(dt, t, 1); const shake = 0.012 * Math.sqrt((T + 273) / 273);
      m.forEach((w, i) => {
        if (w.ice) { const q = site[w.site]; w.at[0] += (q[0] - w.at[0]) * Math.min(1, dt * 3.5); w.at[1] += (q[1] - w.at[1]) * Math.min(1, dt * 3.5); w.at[2] += (q[2] - w.at[2]) * Math.min(1, dt * 3.5); w.q.slerp(L.turn[w.site], Math.min(1, dt * 4)); } else {
          if (rand() < dt * 1.3 || !w.set) { // point the two hydrogens at two neighbours
            w.set = true; const d = []; for (let j = 0; j < N && d.length < 6; j++) if (j !== i) { const v = new THREE.Vector3(m[j].at[0] - w.at[0], m[j].at[1] - w.at[1], m[j].at[2] - w.at[2]); if (v.length() < 0.68) d.push(v.normalize()); }
            let A = d[0], B = null, best = 9; for (let a = 0; a < d.length; a++) for (let b = 0; b < a; b++) { const e = Math.abs(d[a].dot(d[b]) + 0.33) + rand() * 0.3; if (e < best) { best = e; A = d[a]; B = d[b]; } }
            if (A && B) { const y = A.clone().add(B).normalize().negate(), x = B.clone().sub(A).normalize(), z = x.clone().cross(y).normalize(); y.copy(z).cross(x); w.goal.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
          } w.q.slerp(w.goal, Math.min(1, dt * 5));
        }
        const a = shake; wat.put(i, w.at[0] + Math.sin(t * 17 + i) * a, w.at[1] + Math.sin(t * 15 + i * 2.3) * a, w.at[2] + Math.sin(t * 16 + i * 3.1) * a, w.q);
      }); wat.done();
      // Hydrogen bonds: a hydrogen that points at a neighbouring oxygen.
      let b = 0; const v = new THREE.Vector3(), d = new THREE.Vector3(); let best = -9;
      for (let i = 0; i < N; i++) for (const e of [-1, 1]) { v.set(0.79 * e, -0.61, 0).applyQuaternion(m[i].q); let hit = -1, c0 = 0.87; for (let j = 0; j < N; j++) if (j !== i) { d.set(m[j].at[0] - m[i].at[0], m[j].at[1] - m[i].at[1], m[j].at[2] - m[i].at[2]); const r = d.length(); if (r < 0.68 && d.dot(v) / r > c0) { c0 = d.dot(v) / r; hit = j; } } if (hit >= 0 && b < MAXB) { const A = m[i].at; d.set(m[hit].at[0] - A[0], m[hit].at[1] - A[1], m[hit].at[2] - A[2]); const r = d.length(); bond.turn(b++, A[0] + d.x / 2, A[1] + d.y / 2, A[2] + d.z / 2, [1, r, 1], tmp.setFromUnitVectors(Y, d.divideScalar(r))); const see = A[2] - Math.abs(A[0] - C[0] - 0.5) * 0.6 - Math.abs(A[1] - 1.5) * 0.6; if (see > best) { best = see; link = [A[0] + (d.x * r) / 2, A[1] + (d.y * r) / 2, A[2] + (d.z * r) / 2]; } } }
      links += ((2 * b) / N - links) * Math.min(1, dt * 2); while (b < MAXB) bond.hide(b++); bond.done(); lid.position.set(C[0], h + 0.12, 0);
      const side = 1.2, sink = side * 0.917; cube.position.set(GX + Math.sin(t * 0.5) * 0.04, WL - sink + side / 2 + Math.sin(t * 1.7) * 0.02, 0); cube.rotation.set(Math.sin(t * 1.1) * 0.03, 0.5 + Math.sin(t * 0.3) * 0.1, Math.sin(t * 1.4) * 0.03);
      if ((clock += dt) < 0.12) return; clock = 0; const rho = 0.9167 * FULL / h;
      s.read('a', frozen > 0.97 ? 'Ice: every molecule has its place' : frozen > 0.03 ? (cold ? 'Freezing' : 'Melting') : 'Liquid: links break and re-form'); s.read('b', `${fmt(T)} °C`); s.read('c', `${fmt((h / H4) * 100)} % of the room at 4 °C`); s.read('d', `${fmt(rho, 3)} g/cm³, about ${fmt(links, 1)} links per molecule here`);
    },
  };
}

// ---------- a lake in winter ---------- (8 m deep, 0.36 units per metre)

function lake(s) {
  const { p } = s, root = s.add(s.group()), NL = 20, DZ = 0.4, u = 0.36, W = 8, D = 2.6, TOP = 1.7, BOT = TOP - NL * DZ * u, dens = (T) => -((T - 4) ** 2);
  // One body of water; its colour runs smoothly from the temperature of one layer to the next.
  const body = s.mesh(new s.THREE.BoxGeometry(W, NL * DZ * u, D, 1, NL, 1), 'white', { at: [0, (TOP + BOT) / 2, 0], opacity: 0.6, cast: false, rough: 0.4 }), spots = body.geometry.attributes.position, tint = new s.THREE.BufferAttribute(new Float32Array(spots.count * 3), 3); body.geometry.setAttribute('color', tint); body.material = body.material.clone(); body.material.vertexColors = true; body.material.needsUpdate = true; root.add(body);
  root.add(s.box(W + 1.8, 0.3, D + 0.4, 'soil', { at: [0, BOT - 0.15, -0.2] }), s.box(W + 1.8, TOP - BOT + 0.25, 0.4, 'sand', { tex: 'sand',  at: [0, (TOP + BOT) / 2 + 0.05, -D / 2 - 0.2] })); for (const a of [-1, 1]) root.add(s.box(0.9, TOP - BOT + 0.25, D, 'soil', { at: [a * (W / 2 + 0.45), (TOP + BOT) / 2 + 0.05, 0] }), s.box(0.94, 0.12, D + 0.44, 'white', { tex: 'snow', r: 0.05, at: [a * (W / 2 + 0.45), TOP + 0.22, -0.2] }), ...[[0.3, -1, 0.34], [0.5, 0.5, 0.3], [0.62, -0.3, 0.22]].map(([x, z, r], i) => s.blob(r, 'white', { tex: 'snow', bump: 0.2, seed: i + 5 + a, squash: [1.3, 0.42, 1.2], at: [a * (W / 2 + x), TOP + 0.27, z] })), s.blob(0.24, 'rock', { bump: 0.24, seed: 9 + a, squash: [1.2, 0.8, 1], at: [a * (W / 2 + 0.22), TOP + 0.27, 0.95] }));
  // The bed of the lake: stones and water plants along the back; dry reeds on the shore.
  [[-3, -1.05, 0.26], [-1.9, -1.2, 0.18], [0.3, -1.15, 0.3], [0.8, -1.2, 0.2], [2.4, -1.1, 0.24], [3.2, -1.2, 0.17], [-2.4, 0.9, 0.12], [1.6, 0.95, 0.1]].forEach(([x, z, r], i) => root.add(s.blob(r, i % 2 ? 'rock' : 'stone', { tex: 'stone', bump: 0.2, seed: i + 2, squash: [1.3, 0.75, 1], at: [x, BOT + r * 0.3, z * (D / 2.6)] })));
  for (const [x, h0] of [[-2.6, 1.0], [-2.45, 0.8], [-0.9, 0.9], [-0.75, 1.15], [1.5, 0.85], [1.68, 1.1], [2.9, 0.9]]) root.add(s.loft([0, 0.3, 0.6, 0.85, 1].map((u, i) => ({ at: [x + 0.09 * Math.sin(u * 5 + x * 3), BOT + u * h0, -D / 2 + 0.3 + 0.05 * i], r: [0.045 * (1 - u * 0.85), 0.012] })), 'leaf', { seg: 8, steps: 4, rough: 0.7 }));
  for (const [x, h0] of [[-3.72, 0.9], [-3.8, 0.7], [-3.66, 0.62], [3.72, 0.85], [3.82, 0.66]]) root.add(s.tube([[x, TOP + 0.2, -1], [x + 0.03, TOP + 0.2 + h0 * 0.6, -1], [x + 0.09, TOP + 0.2 + h0, -0.98]], 0.012, '#b39a5e'), s.capsule(0.032, 0.16, 'brown', { at: [x + 0.07, TOP + 0.18 + h0 * 0.86, -0.98], rot: [0, 0, -0.18] }));
  root.add(s.box(W + 1.8, 0.12, 0.44, 'white', { tex: 'snow', r: 0.05, at: [0, TOP + 0.22, -D / 2 - 0.2] })); for (const [x, h] of [[-4.45, 1.5], [4.4, 1.8]]) { const t = tree(s, { h, kind: 'pine' }); t.position.set(x, TOP + 0.24, -0.6); root.add(t); }
  const top = s.box(W, 1, D, 'white', { opacity: 0.9, cast: false }), low = s.box(W - 0.02, 1, D - 0.02, 'white', { opacity: 0.9, cast: false }); root.add(top, low);
  const F = [0, 1, 2].map((i) => { const f = fish(s, { size: 1, name: ['orange', 'grey', 'teal'][i] }); root.add(f); return { f, x: i * 2.4 - 2.4, dir: i % 2 ? -1 : 1, y: 0.35 + i * 0.22, z: 0.75 - i * 0.35 }; });
  const flakes = s.many('ball', 26, 'white', { r: 0.045, seg: 1 }); root.add(flakes.mesh); let T = [], ice = 0, sunk = 0, day = 0, clock = 0; const tag = [s.label('', () => root.visible && [W / 2 - 0.5, TOP - 0.25, D / 2], { side: 'right' }), s.label('', () => root.visible && [W / 2 - 0.5, BOT + 0.3 + sunk * u, D / 2], { side: 'right' })];
  const colour = (k) => (k < 4 ? s.tone('deep').clone().lerp(s.tone('ice'), (4 - k) / 4) : s.tone('deep').clone().lerp(s.tone('teal'), Math.min(1, (k - 4) / 6)));
  s.anchor('deep', () => root.visible && sunk < 6 && [-1.4, BOT + 0.2 + sunk * u, D / 2]); s.anchor('sheet', () => root.visible && (p.heavy ? [1.2, BOT + sunk * u * 0.6, D / 2] : [1.6, TOP + 0.02, D / 2])); s.anchor('top', () => root.visible && [2.6, TOP - 0.2 - ice * u, D / 2]); s.anchor('fish', () => root.visible && F[0].f.position);
  const run = (hours) => { // cooling at the surface, heavier water sinks and mixes, the coldest freezes
    const dt = hours * 3600, open = 30 * (T[0] - p.air), C = 4.18e6 * DZ; day += hours / 24;
    if (ice > 0) { const q = (2.2 * (0 - p.air)) / (ice + 2.2 / 30); ice = Math.max(0, ice + (q * dt) / 3.06e8); T[0] -= T[0] * Math.min(1, hours * 0.02); } else T[0] -= (open * dt) / C;
    { // the cooled top mixes downwards for as long as it is heavier than the water below
      let sum = T[0], k = 0; while (k < NL - 1 && (p.heavy ? sunk > 0 || sum / (k + 1) < T[k + 1] : dens(sum / (k + 1)) > dens(T[k + 1]))) sum += T[++k]; for (let i = 0; i <= k; i++) T[i] = sum / (k + 1);
    }
    if (T[0] < 0) { const made = (-T[0] * C) / 3.06e8; T[0] = 0; if (p.heavy) { sunk = Math.min(8, sunk + made); } else ice += made; }
    for (let i = 0; i < NL - 1; i++) { const q = (T[i] - T[i + 1]) * 0.004 * hours / 3; T[i] -= q; T[i + 1] += q; }
  };
  return {
    root, start() { T = Array.from({ length: NL }, () => 9); ice = sunk = day = 0; },
    update(dt, t) {
      const h = dt * 24 * (p.heavy ? (sunk > 0.05 ? 11 : 1.8) : ice > 0.02 ? 1.6 : 0.6), n = Math.ceil(h / 0.5); for (let i = 0; i < n; i++) run(h / n);
      const shade = Array.from({ length: NL + 1 }, (_, i) => colour((T[Math.max(0, i - 1)] + T[Math.min(NL - 1, i)]) / 2)); for (let i = 0; i < spots.count; i++) { const q = shade[Math.round((0.5 - spots.getY(i) / (NL * DZ * u)) * NL)]; tint.setXYZ(i, q.r, q.g, q.b); } tint.needsUpdate = true; top.visible = ice > 0.02; top.scale.y = Math.max(0.03, ice * u); top.position.y = TOP + 0.02 + ice * u * 0.08 - top.scale.y / 2 + 0.02; low.visible = sunk > 0.05; low.scale.y = Math.max(0.01, sunk * u); low.position.y = BOT + low.scale.y / 2;
      for (let i = 0; i < 26; i++) { const k = (t * 0.22 + i * 0.137) % 1; if (p.heavy && T[0] < 0.2 && sunk < 7.8) flakes.at(i, ((i * 2.71) % 7.4) - 3.7 + Math.sin(t + i) * 0.1, TOP - k * (TOP - BOT - sunk * u), D / 2 - ((i * 0.77) % 1.2), 1.3); else flakes.hide(i); } flakes.done();
      const room = TOP - BOT - (sunk + ice) * u; F.forEach((o, i) => { o.x += o.dir * dt * 0.35; if (Math.abs(o.x) > 3.2) o.dir = -Math.sign(o.x); o.f.visible = room > 0.3; o.f.position.set(o.x, BOT + sunk * u + Math.min(o.y, room * 0.6) + Math.sin(t + i) * 0.04, D / 2 - 0.35 - i * 0.1); o.f.rotation.y = o.dir > 0 ? 0 : Math.PI; o.f.swim(t * 5 + i); });
      if ((clock += dt) < 0.12) return; clock = 0; tag[0].set(`${fmt(Math.abs(T[0]))} °C`); tag[1].set(`${fmt(Math.abs(T[NL - 1]))} °C`); tag[1].show(sunk < 7);
      s.read('a', sunk > 7.9 ? 'Frozen solid, no room for fish' : ice > 0.02 || sunk > 0.05 ? 'Freezing' : T[0] > 4.3 ? 'The whole lake is cooling' : 'Only the top gets colder'); s.read('b', `Top ${fmt(T[0], 1)} °C, bottom ${fmt(T[NL - 1], 1)} °C`); s.read('c', `${fmt((ice + sunk) * 100)} cm thick`); s.read('d', `Day ${fmt(day)} of the cold spell`);
    },
  };
}

// ---------- a pipe that freezes ----------

function pipe(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(20), R = 0.5, Y = 1.55, A = -4.6, WALL = 0.75, TAP = 3.6, BURST = 300, turned = (m) => { m.rotation.z = Math.PI / 2; return m; };
  // House wall between the cold crawl space and the kitchen, floor and tap.
  root.add(s.box(9.6, 0.12, 2.4, 'planks', { at: [0.1, -0.55, 0] })); for (const [y, h] of [[0.27, 1.5], [2.95, 1.7]]) root.add(s.box(0.42, h, 2.2, 'bricks', { at: [WALL, y, 0] })); root.add(s.box(5, 0.12, 2.2, 'white', { tex: 'snow', r: 0.05, at: [-2, -0.45, 0] }), s.box(0.07, 0.24, 2.2, 'white', { at: [WALL + 0.24, -0.37, 0] }), ...[[-4, 0.5, 0.42], [-2.7, -0.6, 0.6], [-1.5, 0.55, 0.36], [-0.3, -0.5, 0.55], [0.2, 0.6, 0.3]].map(([x, z, r], i) => s.blob(r, 'white', { tex: 'snow', bump: 0.16, seed: i + 3, squash: [1.5, 0.3, 1], at: [x, -0.4, z] })));
  const open = (r, a, b, col, o) => { const m = s.mesh(new THREE.CylinderGeometry(r, r, b - a, 40, 1, true, Math.PI * 0.55, Math.PI * 1.25), col, { side: 'double', metal: 0.3, ...o }); m.position.set((a + b) / 2, Y, 0); return turned(m); };
  root.add(open(R + 0.06, A, 1.3, 'copper')); const whole = turned(s.cyl(R + 0.06, TAP - 1.3, 'copper', { metal: 0.3 })); whole.position.set((TAP + 1.3) / 2, Y, 0); root.add(whole);
  const tap = s.group(s.cyl(0.66, 0.34, 'gold', { rot: [0, 0, Math.PI / 2], seg: 6, r: 0 }), s.lathe([[0.6, 0], [0.5, 0.12], [0.34, 0.2], [0.3, 0.42], [0.34, 0.62], [0.28, 0.78], [0.001, 0.82]], 'gold', { rot: [0, 0, -Math.PI / 2], at: [0.12, 0, 0], side: undefined }), s.loft([[0.5, 0.05, 0.27], [0.78, 0, 0.25], [0.95, -0.2, 0.22], [0.98, -0.5, 0.2], [0.98, -0.66, 0.21]].map(([x, y, r]) => ({ at: [x, y, 0], r })), 'gold'), s.ring(0.2, 0.035, 'gold', { rot: [Math.PI / 2, 0, 0], at: [0.98, -0.66, 0] }),
    s.lathe([[0.24, 0.2], [0.25, 0.42], [0.2, 0.46], [0.2, 0.58], [0.13, 0.62], [0.08, 0.66], [0.07, 0.95]], 'gold', { at: [0.55, 0, 0], side: undefined }), s.lathe([[0.001, 0.9], [0.16, 0.9], [0.18, 0.96], [0.16, 1.03], [0.001, 1.05]], 'red', { at: [0.55, 0, 0], side: undefined, rough: 0.35 }), ...[0, 1].flatMap((k) => [-1, 1].map((e) => s.capsule(0.075, 0.3, 'red', { rot: k ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2], at: [0.55 + (k ? 0 : e * 0.26), 0.97, k ? e * 0.26 : 0], rough: 0.35 })))); tap.position.set(TAP + 0.1, Y, 0); root.add(tap);
  const water = turned(s.cyl(R, TAP - A, 'water', { opacity: 0.6, cast: false })); water.position.set((TAP + A) / 2, Y, 0); root.add(water); const ice = turned(s.cyl(R * 1.01, 1, 'white', { opacity: 0.85, cast: false, seg: 40 })), core = turned(s.cyl(1, 1, 'water', { cast: false })); const shell = open(R * 0.99, 0, 1, 'white', { metal: 0, rough: 0.6 }), faces = [0.55, 1.8].map((a) => { const m = s.box(1, 1, 0.02, 'white', { cast: false }); m.rotation.x = Math.atan2(Math.cos(a * Math.PI), Math.sin(a * Math.PI)); return [m, Math.sin(a * Math.PI), Math.cos(a * Math.PI)]; }); root.add(ice, core, shell, ...faces.map((f) => f[0])); water.renderOrder = 3; core.renderOrder = 4; ice.renderOrder = 5;
  // Gauge, slit, spray and puddle.
  const gauge = s.group(s.cyl(0.49, 0.14, 'white', { rot: [Math.PI / 2, 0, 0] }), s.lathe([[0.001, -0.12], [0.5, -0.12], [0.55, -0.08], [0.56, 0.08], [0.53, 0.12], [0.49, 0.1]], 'steel', { rot: [Math.PI / 2, 0, 0], side: undefined }), s.lathe([[0.1, -1.08], [0.1, -0.98], [0.06, -0.94], [0.06, -0.72], [0.11, -0.7], [0.11, -0.56], [0.06, -0.52]], 'gold', { side: undefined }), s.cyl(0.05, 0.05, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.11] })), needle = s.group(s.box(0.035, 0.42, 0.03, 'hot', { at: [0, 0.16, 0.1] })); gauge.add(needle); for (let i = 0; i <= 8; i++) { const a = 2.2 - i * 0.55; gauge.add(s.box(0.02, 0.08, 0.02, 'black', { at: [-Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.08], rot: [0, 0, a] })); } gauge.position.set(1.85, Y + 1.55, 0.1); root.add(gauge);
  const gash = s.ball(1, 'black'); gash.position.set(2.5, Y + 0.05, R + 0.045); root.add(gash); const lip = s.ring(1, 0.09, 'copper', { metal: 0.3 }); lip.position.set(2.5, Y + 0.05, R + 0.05); root.add(lip); const spray = s.many('ball', 90, 'water', { r: 0.045, seg: 1, cast: false }), J = Array.from({ length: 90 }, () => [rand(), rand.gauss() * 0.5, rand.range(0.7, 1.2)]), pool = s.disc(1, 'water', { at: [2.6, -0.48, 0.55], opacity: 0.6 }); root.add(spray.mesh, pool); pool.rotation.x = -Math.PI / 2; const arrows = [-1, 1].map(() => { const a = s.arrow('hot', { r: 0.05 }); root.add(a); return a; });
  s.label('unheated', () => root.visible && [-3.3, 3.5, 0], { side: 'center', plain: true }); s.label('kitchen', () => root.visible && [3.1, 3.7, 0], { side: 'center', plain: true });
  let close = 0, len = 0, P = 4, burst = false, wet = 0, clock = 0; const half = () => 0.45 + len * 1.25, MID = -1.35;
  s.anchor('plug', () => root.visible && [MID + 0.2, Y + 0.12, R]); s.anchor('trapped', () => root.visible && [0.35, Y + 0.12, 0.3]); s.anchor('gauge', () => root.visible && [1.85, Y + 1.7, 0.2]); s.anchor('slit', () => root.visible && [2.5, Y + 0.05, R + 0.1]); s.anchor('tap', () => root.visible && [TAP + 0.1, Y + 1.05, 0.1]);
  return {
    root, start() { close = len = wet = 0; P = 4; burst = false; }, break() { close = 1; len = Math.max(len, 0.7); P = BURST; burst = true; wet = 0; },
    update(dt, t) {
      const T = p.cold, rate = T < 0 ? -T / 8 : -Math.max(1, T) / 4; // −8 °C: an hour or so becomes seconds
      if (rate > 0) { if (close < 1) close = Math.min(1, close + dt * rate * 0.32); else len = Math.min(1, len + dt * rate * 0.13); } else { if (len > 0) len = Math.max(0, len + dt * rate * 0.5); else close = Math.max(0, close + dt * rate * 0.5); }
      // Once the plug is tight, growing ice squeezes the trapped water. Ice cannot push harder than about 135 bar per degree of frost.
      const tight = close >= 1 && !p.drip && !burst; if (tight && rate > 0) P = Math.min(Math.max(4, -135 * T), P + dt * rate * 62); else P += (4 - P) * Math.min(1, dt * (burst ? 9 : 2)); if (P >= BURST) { burst = true; s.announce('The pipe has burst'); }
      const flow = burst && close < 1 ? 1 - close : 0; wet = Math.min(1, wet + dt * flow * 0.35);
      const cut = close > 0.02 && close < 0.985; ice.visible = close >= 0.985; shell.visible = cut; faces.forEach(([f]) => { f.visible = cut; }); ice.scale.y = half() * 2; ice.position.set(MID + len * 0.25, Y, 0); const r = R * Math.sqrt(1 - close); core.visible = cut; core.scale.set(r, half() * 2 + 0.01, r); core.position.copy(ice.position); shell.scale.y = half() * 2; shell.position.copy(ice.position); faces.forEach(([f, y, z]) => { f.scale.set(half() * 2, Math.max(0.01, R - r), 1); f.position.set(ice.position.x, Y + (y * (R + r)) / 2, (z * (R + r)) / 2); });
      needle.rotation.z = 2.2 - clamp(P / 400, 0, 1) * 4.4; const open = burst ? 1 : 0; gash.visible = lip.visible = burst; gash.scale.set(0.46 * open + 0.001, 0.1, 0.05); lip.scale.set(0.46, 0.14, 0.6);
      arrows.forEach((a, i) => { const k = P / BURST, dir = i ? 1 : -1; a.visible = P > 30; a.set([0.3, Y + dir * 0.1, 0.35], [0.3, Y + dir * (0.18 + 0.32 * k), 0.35]); });
      J.forEach((j, i) => { const k = (t * 0.9 * j[2] + j[0]) % 1; if (flow > 0.05) spray.at(i, 2.5 + j[1] * (0.4 + k), Y + 0.05 + k * 0.9 * j[2] - k * k * 2.9, R + 0.1 + k * 1.1 * j[2], 1); else if (p.drip && i < 5 && close < 1) spray.at(i, TAP + 0.35, Y - 0.7 - ((t * 0.7 + i / 5) % 1) ** 2 * 1.25, 0, 1.4); else spray.hide(i); }); spray.done(); pool.visible = wet > 0.02; pool.scale.setScalar(0.2 + wet * 1.35);
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', burst ? (flow > 0 ? 'The ice is gone: water pours out' : 'Burst, still sealed by the ice') : close >= 1 ? (p.drip ? 'Frozen, but the water can escape' : 'Plugged: water is trapped') : close > 0.02 ? 'Ice grows from the wall inwards' : 'Water flows freely'); s.read('b', `${fmt(T)} °C`); s.read('c', close < 1 ? `${fmt(close * 100)} % of the opening` : `A plug ${fmt(half() * 2 * 0.3, 1)} m long`); s.read('d', `${fmt(P)} bar`);
    },
  };
}

// ---------- salt on an icy road ----------

function road(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), RX = -3.1, ICE = 917, u = 0.2, B = [4.6, 3.4, 2.4], C = [2.3, 1.75, 0], tmp = new THREE.Quaternion(), vec = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  root.add(s.box(3.6, 0.3, 3, '#6a6764', { tex: 'concrete', texSize: 0.8, at: [RX, -0.15, 0] }), s.box(1.6, 0.02, 0.16, 'white', { at: [RX, 0.01, 0.3] })); const film = s.box(3.5, 1, 2.9, 'water', { opacity: 0.6, cast: false }), layer = s.box(3.5, 1, 2.9, 'ice', { opacity: 0.75, cast: false }); film.position.x = layer.position.x = RX; root.add(film, layer);
  // A car wheel: tyre with shoulders and tread blocks, a rim with five spokes, a hub with its nuts.
  const TR = 1.1, lay = { rot: [Math.PI / 2, 0, 0] }, wheel = s.group(s.lathe([[0.68, -0.24], [0.74, -0.31], [0.92, -0.35], [1.03, -0.31], [1.06, -0.24], [1.06, 0.24], [1.03, 0.31], [0.92, 0.35], [0.74, 0.31], [0.68, 0.24]], 'black', { ...lay, rough: 0.92, side: undefined, seg: 80 }), s.ring(0.86, 0.012, 'black', { at: [0, 0, 0.345], rough: 0.6 }), s.lathe([[0.69, 0.27], [0.66, 0.3], [0.62, 0.24], [0.6, 0], [0.6, -0.24]], 'steel', { ...lay, side: 'double', seg: 72 }), s.lathe([[0.001, 0.22], [0.12, 0.22], [0.2, 0.18], [0.22, 0.05]], 'steel', { ...lay, side: undefined }), s.disc(0.6, 'black', { rot: [0, 0, 0], at: [0, 0, -0.06] }), ...Array.from({ length: 5 }, (_, i) => { const m = s.extrude([[-0.12, 0.12], [0.12, 0.12], [0.075, 0.38], [0.13, 0.64], [-0.13, 0.64], [-0.075, 0.38]], 0.07, 'steel', { bevel: 0.02, at: [0, 0, 0.14] }); m.rotation.z = (i * Math.PI * 2) / 5; return m; }), ...Array.from({ length: 5 }, (_, i) => s.cyl(0.026, 0.05, 'iron', { ...lay, seg: 6, r: 0, at: [Math.sin((i + 0.5) * 1.2566) * 0.14, Math.cos((i + 0.5) * 1.2566) * 0.14, 0.215] })));
  const NT = s.low ? 24 : 44, tread = s.many(s.box(0.115, 0.06, 0.125, 'black', { r: 0.012 }).geometry, NT * 4, 'black', { rough: 0.92 }), qz = new THREE.Quaternion(), qs = new THREE.Quaternion(); for (let i = 0; i < NT; i++) for (let k = 0; k < 4; k++) { const a = ((i + (k % 2) * 0.5) / NT) * Math.PI * 2; tread.turn(i * 4 + k, Math.sin(a) * 1.075, Math.cos(a) * 1.075, (k - 1.5) * 0.155, [NT < 40 ? 1.7 : 1, 1, 1], qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -a).multiply(qs.setFromAxisAngle(UP, k < 2 ? 0.35 : -0.35))); } tread.done(); wheel.add(tread.mesh); wheel.position.set(RX - 0.75, 1.1, -0.7); root.add(wheel);
  const NG = 70, grain = s.many(new THREE.BoxGeometry(0.1, 0.1, 0.1), NG, 'white', { rough: 0.5 }), G = Array.from({ length: NG }, () => [RX + rand.range(-1.6, 1.6), rand.range(-0.2, 1.35), rand() * 3]); root.add(grain.mesh);
  frame(s, root, B, C); lines(s, root, [RX + 1.2, 0.3, 0.9], [[C[0] - B[0] / 2, C[1] + B[1] / 2, B[2] / 2], [C[0] - B[0] / 2, C[1] - B[1] / 2, B[2] / 2]]);
  const L = iceSites(s, 5, 2, 1, rand), keep = L.P.map((q, i) => i).filter((i) => L.P[i][1] < 15.2), site = keep.map((i) => [C[0] - B[0] / 2 + (L.P[i][0] + 1.1) * u, C[1] - B[1] / 2 + 0.12 + L.P[i][1] * u * 0.98, (L.P[i][2] - 2.5) * u * 1.25]), rank = site.map((q, i) => [q[1] + rand() * 0.25, i]).sort((a, b) => a[0] - b[0]).map((e) => e[1]), N = site.length;
  const wat = waters(s, root, N, 1.45), ions = s.many('ball', 26, ATOM.Na[0], { r: 0.15, seg: 2 }); root.add(ions.mesh); const pairs = []; keep.forEach((a, i) => L.near[a].forEach((b) => { const j = keep.indexOf(b); if (j > i) pairs.push([i, j]); })); const stick = s.many(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), pairs.length, 'cold', { cast: false, opacity: 0.75 }); root.add(stick.mesh); const m = site.map((q, i) => ({ at: [...q], v: [0, 0, 0], q: L.turn[keep[i]].clone(), ice: true, ax: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize() })), I = Array.from({ length: 26 }, (_, i) => { ions.tint(i, i % 2 ? ATOM.Na[0] : ATOM.Cl[0]); return { at: [rand.range(0.3, 4.3), 3.2, rand.range(-1, 1)], v: [0, 0, 0] }; });
  const out = s.arrow('hot', { r: 0.06 }), back = s.arrow('cold', { r: 0.06 }); root.add(out, back); s.label('leaving', () => root.visible && [C[0] - 0.9, surf + 0.7, B[2] / 2 + 0.1], { side: 'top' }); s.label('returning', () => root.visible && [C[0] + 0.5, surf - 0.3, B[2] / 2 + 0.1], { side: 'bottom' });
  let melt = 0, gone = 0, clock = 0, tick = 0, surf = 2, last = -1, back1 = -1; const FLOOR = C[1] - B[1] / 2 + 0.12, TALL = 15.2 * u * 0.98;
  const strength = () => (gone < 0.01 ? 0 : (100 * gone) / (gone + melt + 6)), freezeAt = () => along(BRINE, Math.min(23.3, strength())), wanted = () => { const T = p.frost; if (T >= 0) return ICE; if (T < -21.1 || !p.salt) return 0; const w = along(BRINE.map(([a, b]) => [b, a]).reverse(), T); return Math.min(ICE, p.salt * (100 / w - 1)); };
  s.anchor('icy', () => root.visible && [RX + 1.3, 0.25, 1.3]); s.anchor('grain', () => root.visible && [G[3][0], 0.42, G[3][1]]); s.anchor('melted', () => root.visible && [RX + 0.4, 0.08 + 0.4 * (1 - 0.4 * melt / ICE), 1]); s.anchor('leave', () => root.visible && [C[0] - 0.9, surf + 0.15, B[2] / 2 + 0.15]); s.anchor('back', () => root.visible && (back1 >= 0 ? m[back1].at : [C[0] + 0.8, surf, 0.8]));
  s.anchor('ion', () => { const o = I.filter((_, i) => i < count()).sort((a, b) => b.at[2] - b.at[1] - a.at[2] + a.at[1])[0]; return root.visible && o && o.at; }); s.anchor('brine', () => root.visible && p.salt > 0 && [C[0] + 1.3, Math.min(C[1] + 1.4, surf + 0.5), 1]); const count = () => Math.min(26, 2 * Math.round(gone / 4));
  return {
    root, start() { melt = 0; gone = 0; m.forEach((w, i) => { w.ice = true; w.at = [...site[i]]; w.q.copy(L.turn[keep[i]]); }); },
    update(dt, t) {
      const goal = wanted(), T = p.frost; gone = Math.min(p.salt, gone + dt * (T < -21.1 ? 0 : p.salt * 0.3)); if (gone > p.salt) gone = p.salt; const lim = Math.min(goal, p.salt || T >= 0 ? goal * (T >= 0 ? 1 : Math.min(1, gone / Math.max(1, p.salt) + 0.05)) : 0); melt += clamp((lim - melt) * dt * 0.45, -dt * 160, dt * 160);
      const f = melt / ICE, thick = 0.42 * (1 - f), all = 0.42 - f * 0.035; layer.visible = thick > 0.01; layer.scale.y = Math.max(0.01, thick); layer.position.y = 0.01 + thick / 2; film.visible = f > 0.01; film.scale.y = Math.max(0.01, all - thick); film.position.y = 0.01 + thick + film.scale.y / 2; wheel.position.y = TR + 0.01 + (layer.visible ? thick : 0);
      const left = p.salt ? 1 - gone / p.salt : 0; G.forEach(([x, z, a], i) => { if (i < p.salt * 0.9 && (left > 0.02 || T < -21.1)) grain.turn(i, x, Math.max(0.05, thick + 0.05), z, 0.35 + 0.65 * Math.cbrt(left), tmp.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a)); else grain.hide(i); }); grain.done();
      // The enlarged surface. At least a thin film is always liquid.
      const F = Math.round(N * clamp(1 - f, 0, T >= 0 ? 1 : 0.82)); tick += dt; const have = m.reduce((n, w) => n + (w.ice ? 1 : 0), 0), net = have - F;
      const free = () => { for (let k = N - 1; k >= 0; k--) if (m[rank[k]].ice) { m[rank[k]].ice = false; m[rank[k]].v = [rand.gauss() * 0.3, 1.2, 0.3]; last = rank[k]; return; } }, catchOne = () => { for (let k = 0; k < N; k++) if (!m[rank[k]].ice) { m[rank[k]].ice = true; back1 = rank[k]; return; } };
      if (net > 0 && tick > 0.07) { free(); tick = 0; } else if (net < 0 && tick > 0.07) { catchOne(); tick = 0; } else if (F > 0 && F < N && tick > 0.8) { catchOne(); free(); tick = 0; }
      surf = FLOOR + TALL * (F / N); const hi = [C[0] + B[0] / 2 - 0.12, C[1] + B[1] / 2 - 0.15, B[2] / 2 - 0.12], lo = [C[0] - B[0] / 2 + 0.12, surf + 0.02, -B[2] / 2 + 0.12], roam = (o, sp, D) => { for (let c = 0; c < 3; c++) { if (rand() < dt * 2) o.v[c] = rand.gauss(); o.at[c] += o.v[c] * dt * sp; if (o.at[c] < lo[c]) { o.at[c] += (lo[c] - o.at[c]) * Math.min(1, dt * 4); o.v[c] = Math.abs(o.v[c]); } else if (o.at[c] > hi[c]) { o.at[c] = hi[c]; o.v[c] = -Math.abs(o.v[c]); } } for (const w of m) { if (w === o || w.ice) continue; const x = o.at[0] - w.at[0], y = o.at[1] - w.at[1], z = o.at[2] - w.at[2]; if (Math.abs(x) > D || Math.abs(y) > D || Math.abs(z) > D) continue; const r = Math.hypot(x, y, z); if (r < D) { const k = ((D - r) / Math.max(r, 0.05)) * 0.25; o.at[0] += x * k; o.at[1] += y * k; o.at[2] += z * k; w.at[0] -= x * k; w.at[1] -= y * k; w.at[2] -= z * k; } } };
      m.forEach((w, i) => { if (w.ice) { for (let c = 0; c < 3; c++) w.at[c] += (site[i][c] - w.at[c]) * Math.min(1, dt * 3.5); w.q.slerp(L.turn[keep[i]], Math.min(1, dt * 4)); } else { roam(w, 0.42, 0.46); w.q.premultiply(tmp.setFromAxisAngle(w.ax, dt * 1.6)); } const a = 0.012; wat.put(i, w.at[0] + Math.sin(t * 17 + i) * a, w.at[1] + Math.sin(t * 15 + i * 2.3) * a, w.at[2], w.q); }); wat.done();
      pairs.forEach(([a, b], i) => { const A = m[a], Q = m[b]; if (!A.ice || !Q.ice) { stick.hide(i); return; } vec.set(Q.at[0] - A.at[0], Q.at[1] - A.at[1], Q.at[2] - A.at[2]); const r = vec.length(); if (r > 0.8) { stick.hide(i); return; } stick.turn(i, A.at[0] + vec.x / 2, A.at[1] + vec.y / 2, A.at[2] + vec.z / 2, [1, r, 1], tmp.setFromUnitVectors(UP, vec.divideScalar(r))); }); stick.done();
      const c = count(); I.forEach((o, i) => { if (i < c) { roam(o, 0.35, 0.5); ions.at(i, ...o.at, i % 2 ? 0.75 : 1.1); } else { o.at[1] = hi[1]; ions.hide(i); } }); ions.done();
      const x = C[0] - 0.9, z = B[2] / 2 + 0.1, d = clamp((lim - melt) / 60, -0.35, 0.35), k = F > 0 && F < N ? 1 : 0; out.visible = back.visible = k > 0; out.set([x, surf - 0.2, z], [x, surf + 0.55 + d, z]); back.set([x + 1.4, surf + 0.6, z], [x + 1.4, surf - 0.2 + d, z]);
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', T >= 0 ? 'Warm enough to melt by itself' : !p.salt ? 'Bare ice: as many leave as return' : T < -21.1 ? 'Too cold: salt does nothing' : melt > goal * 0.93 ? 'In balance again' : 'Melting'); s.read('b', `${fmt(T)} °C; this water freezes at ${fmt(freezeAt(), 1)} °C`); s.read('c', `${fmt(melt / ICE, 2)} of 1 mm`); s.read('d', !p.salt ? 'None, so no melting' : T >= 0 ? 'Not needed' : T < -21.1 ? 'The grains lie dry on the ice' : `1 g melts up to ${fmt(goal / p.salt)} g of ice`);
    },
  };
}
