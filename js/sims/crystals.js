// How crystals grow, one particle at a time. Snowflake: Reiter's hexagonal cell model of vapour that
// diffuses and freezes, with the habit (plate or column) set by temperature. Ice close up and salt:
// particles settle on a lattice, most easily where they touch the most neighbours (terrace–step–kink).
import { fmt, clamp, plot, label } from '../kit.js';
import { ATOM, table } from '../sim/props.js';

const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); }, hexes = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
// How column-like the crystal grows at each temperature, after the snow crystal chart of Nakaya and Libbrecht.
const HABIT = [[-35, 0.75], [-26, 0.4], [-21, 0], [-11, 0], [-9, 0.25], [-7, 0.95], [-5, 1], [-3.5, 0.15], [-2, 0], [0, 0]], columnar = (T) => { for (let i = 1; i < HABIT.length; i++) if (T <= HABIT[i][0]) { const [a, b] = [HABIT[i - 1], HABIT[i]]; return a[1] + ((b[1] - a[1]) * (T - a[0])) / (b[0] - a[0]); } return 0; };
// Chance to settle for a place with few, more or many held sides, from slow (0) to rushed (1) supply.
const chance = (x) => [0.0002 + 0.3 * x ** 2.6, 0.004 + 0.6 * x ** 1.5, 1];

export default {
  id: 'crystals',
  label: 'A snowflake growing in the dark, fed by small drops of water vapour from all sides',
  mood: 'night', shadow: 6,
  views: {
    home: { from: [0, 3, 10.4], at: [0, 2.3, 0] },
    whole: { from: [0, 2.9, 8.4], at: [0, 2.35, 0] },
    seed: { from: [0, 2.7, 5], at: [0, 2.35, 0] },
    arm: { from: [1.1, 2.9, 5.2], at: [1, 2.45, 0] },
    ring: { from: [0.4, 2.7, 9.6], at: [0, 2.3, 0] },
    six: { from: [0.3, 2.6, 4.4], at: [0, 2.3, 0] },
    salt: { from: [0.2, 4.4, 11.4], at: [-0.35, 1.8, 0] },
    lattice: { from: [3, 3.9, 6.6], at: [1.75, 2.15, 0] },
    dish: { from: [-3.1, 2.9, 4.4], at: [-3.1, 0.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'snow', options: [{ value: 'snow', label: 'Snowflake', view: 'home' }, { value: 'ice', label: 'Ice, close up', view: 'ring' }, { value: 'salt', label: 'Salt', view: 'salt' }] },
    temp: { label: 'Temperature of the cloud', min: -35, max: -1, step: 0.5, value: -15, digits: 1, unit: '°C', when: (p) => p.mode === 'snow' },
    moist: { label: 'Moisture', min: 0, max: 100, step: 1, value: 70, unit: '%', hint: 'Extra vapour beyond what the air can hold over ice', when: (p) => p.mode === 'snow' },
    speed: { label: 'How fast particles arrive', min: 0, max: 100, step: 1, value: 10, unit: '%', when: (p) => p.mode !== 'snow' },
  },
  actions: { again: { label: 'Start a new crystal', primary: true }, full: 'Finish growing' },
  readouts: { a: 'State', b: 'Size', c: 'Shape', d: { snow: 'In the cloud', ice: 'Supply', salt: 'Drying' } },
  notes: {
    flake: { title: 'Snowflake', text: 'Drawn about five hundred times too large at the start. A real one ends up a few millimetres wide.' },
    vapour: { title: 'Water vapour', text: 'Single molecules, far too small to see. Each dot stands for a huge number of them.' },
    sheet: { title: 'One layer of ice', text: 'Red is oxygen, white is hydrogen. In a crystal, billions of such layers lie on top of each other.' },
    dish: { title: 'Salt water, drying', text: 'The water leaves, the salt stays. When there is too much of it for the water left, crystals start.' },
    grid: { title: 'Salt, close up', text: 'Violet is sodium, green is chlorine. A real grain has over a million of them along one edge.' },
  },
  anchors: ['tip', 'hollow', 'middle', 'side', 'six', 'newest', 'edge', 'cubes', 'corner', 'kink', 'face', 'ion'],
  chart: { height: 150, label: 'Which snow crystals form at which temperature and moisture, or how likely particles settle in three kinds of places' },

  build(s) {
    const { p } = s, scenes = { snow: snow(s), ice: ice(s), salt: salt(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); } },
      act: { again() { scenes[p.mode].start(); }, full() { scenes[p.mode].start(); scenes[p.mode].finish(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { const box = { x: 46, y: 12, w: w - 66, h: h - 40, c, grid: 2 }; if (p.mode === 'snow') habitChart(ctx, box, c, p); else chanceChart(ctx, box, c, p); },
    };
  },
};

function habitChart(ctx, box, c, p) {
  const f = plot(ctx, { ...box, xmin: 0, xmax: 35, ymin: 0, ymax: 112, xlabel: 'colder', series: [] }); for (const T of [3.5, 9.5, 23]) { ctx.strokeStyle = c.rule; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(f.mx(T), f.my(0)); ctx.lineTo(f.mx(T), f.my(112)); ctx.stroke(); ctx.setLineDash([]); }
  for (const [T, m, t] of [[1.8, 60, 'plates'], [6.5, 86, 'needles'], [6.5, 24, 'columns'], [16, 86, 'stars with many branches'], [16, 52, 'simple stars'], [16, 14, 'flat plates'], [29, 60, 'thick plates, columns']]) { const half = t.length * 2.9 + 9, X = f.mx(T), D = f.mx(-p.temp), E = f.my(p.moist); let y = f.my(m) + 4; if (Math.abs(D - X) < half && Math.abs(E - y + 4) < 12) y = E < y - 4 && E + 19 < f.my(0) - 3 ? E + 19 : E - 10; label(ctx, t, X, y, { color: c.muted, size: 11, align: 'center' }); }
  ctx.save(); ctx.translate(f.mx(0) - 12, f.my(56)); ctx.rotate(-Math.PI / 2); label(ctx, 'moisture →', 0, 0, { color: c.muted, size: 11, align: 'center' }); ctx.restore(); for (const T of [5, 15, 25]) label(ctx, `−${T} °C`, f.mx(T), f.my(0) + 14, { color: c.muted, size: 11, align: 'center' });
  ctx.fillStyle = c.hot || c.accent; ctx.beginPath(); ctx.arc(f.mx(-p.temp), f.my(p.moist), 5.5, 0, 7); ctx.fill();
}
function chanceChart(ctx, box, c, p) {
  const salt = p.mode === 'salt', w = chance(p.speed / 100), rows = salt ? [[w[0], 'alone on a flat face'], [w[1], 'against a step'], [w[2], 'in a corner of the step']] : [[w[1], 'on a straight edge'], [w[2], 'in a corner of the edge']], f = plot(ctx, { ...box, xmin: 0, xmax: rows.length, ymin: 0, ymax: 1.25, ylabel: 'how easily a particle stays', series: [] });
  rows.forEach(([v, name], i) => { const x = f.mx(i + 0.25), y = f.my(Math.max(v, 0.008)); ctx.fillStyle = i === rows.length - 1 ? c.accent : c.muted; ctx.fillRect(x, y, f.mx(i + 0.75) - x, f.my(0) - y); label(ctx, name, f.mx(i + 0.5), f.my(0) + 14, { color: c.muted, size: 11, align: 'center' }); });
}

// ---------- the snowflake ----------

function snow(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), R = s.low ? 42 : 58, W = 2 * R + 1, N = W * W, g = 2.15 / R, C = [0, 2.35, 0], flake = s.add(s.group()); root.add(flake); flake.position.set(...C); flake.rotation.order = 'ZXY';
  const inside = (q, r) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) <= R, id = (q, r) => (q + R) * W + r + R, cells = [], near = new Int32Array(N * 6).fill(-1); for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (inside(q, r)) { const i = id(q, r); cells.push(i); hexes.forEach(([a, b], k) => { if (inside(q + a, r + b)) near[i * 6 + k] = id(q + a, r + b); }); }
  const Q = (i) => [Math.floor(i / W) - R, (i % W) - R], ring = new Uint8Array(N); for (const i of cells) { const [q, r] = Q(i); ring[i] = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); }
  const MAX = cells.length + 2600, geo = new THREE.CylinderGeometry(1, 1, 1, 6), prism = s.many(geo, MAX, 'ice', { rough: 0.25 }), rod = s.mesh(geo, 'ice', { rough: 0.2 }), dust = s.ball(0.05, 'darkwood'), drops = s.many('ball', 90, 'sky', { r: 0.022, seg: 1, cast: false }); rod.rotation.y = Math.PI / 6; flake.add(prism.mesh, rod, dust); root.add(drops.mesh); const DR = Array.from({ length: 90 }, () => ({ a: rand.range(0, 6.3), z: rand.gauss() * 0.4, f: rand(), r: rand.range(2.9, 4.4) })); Object.assign(DR[4], { a: 2.95, z: 0.3, r: 2.9 });
  const still = new THREE.Quaternion(); let side = [0, 0], v, u, wet, frozen, thick, used, core, edge, reach, H, age, done, clock = 0, dirty = true, tilt = 1.05, white = s.tone('white'), blue = s.tone('ice').clone().lerp(s.tone('sky'), 0.35);
  const at = (i, q, r, y, h, k = 1) => { prism.turn(i, g * (q + r / 2), y, g * r * 0.866, [(g / 1.732) * 1.03 * k, h, (g / 1.732) * 1.03 * k], still); };
  const freeze = (i) => {
    if (frozen[i]) return; frozen[i] = 1; const [q, r] = Q(i), d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); edge = Math.max(edge, d); if (r > side[1] && q > 1.6 * r) side = [q, r]; const column = columnar(p.temp) > 0.12 || d < 2;
    if (column) { thick = Math.max(thick, d + 0.6); core.push([used, q, r]); at(used++, q, r, 0, H); return; } const axis = q === 0 || r === 0 || q + r === 0, th = (0.055 + 0.018 * Math.sin(d * 0.55) + (axis ? 0.05 : 0)) * (1.25 - 0.6 * (d / R)), ends = H > 0.35 ? [-H / 2, H / 2] : [0];
    for (const y of ends) if (used < MAX) { at(used, q, r, y, th + (ends.length > 1 ? 0 : 0)); prism.tint(used++, blue.clone().lerp(white, axis ? 0.75 : 0.25 + 0.25 * Math.sin(d * 0.55))); } dirty = true;
  };
  const step = () => { // vapour spreads through the air; cells at the ice keep what reaches them
    const k = columnar(p.temp), m = (p.moist / 100) * (1 - 0.95 * Math.min(1, k * 4)) * clamp(edge / 9, 0.1, 1), gain = 0.2 * (1 - m) ** 4 + 0.0002, supply = 0.3 + 0.3 * m;
    for (const i of cells) { let a = v[i] >= 1; if (!a) { let c = 0; for (let n = i * 6; n < i * 6 + 6; n++) if (near[n] >= 0 && frozen[near[n]]) c++; a = c > 0; if (c > (m < 0.5 ? 3 : 4)) v[i] = Math.max(v[i], 0.999); } wet[i] = a ? 1 : 0; u[i] = a ? 0 : v[i]; }
    for (const i of cells) { if (ring[i] === R) { v[i] = supply; continue; } let sum = 0; for (let n = i * 6; n < i * 6 + 6; n++) sum += u[near[n]]; const next = u[i] + 0.5 * (sum / 6 - u[i]) + (wet[i] ? v[i] + (ring[i] > edge - 5 ? gain : gain * 0.05) : 0); if (next >= 1 && v[i] < 1) freeze(i); v[i] = next; }
  };
  const grow = (dt) => { if (done) return; const k = columnar(p.temp), lateral = 3.4 * (1 - k) ** 2 + (edge < 5 ? 1.2 : 0.12); age += dt; reach += lateral * dt * (R / 58); let n = 0; while (edge < reach && n++ < 14 && edge < R - 3) step(); if (n >= 14) reach = Math.min(reach, edge + 1.5); H = Math.min(3.5, H + dt * (0.18 * k ** 1.3 * (0.6 + 0.6 * (p.moist / 100)) + 0.0015)); if (edge >= R - 3 || H >= 3.49) { done = true; s.announce('The snow crystal is fully grown'); } dirty = true; };
  const P = new THREE.Vector3(), spot = (x, y, z) => { P.set(x, y, z).applyEuler(flake.rotation).add(flake.position); return [P.x, P.y, P.z]; }, tipX = () => Math.max(0.12, edge * g);
  s.anchor('flake', () => root.visible && spot(tipX() * 0.32, H / 2, tipX() * 0.1)); s.anchor('vapour', () => root.visible && drop); s.anchor('tip', () => root.visible && spot(tipX(), 0, 0)); s.anchor('hollow', () => root.visible && spot(g * (side[0] + side[1] / 2), 0.04, g * side[1] * 0.866)); s.anchor('middle', () => root.visible && spot(0, H / 2 + 0.03, 0)); s.anchor('side', () => root.visible && spot(0.05, H * 0.3, edge * g * 0.8)); let drop = [2.4, 3.6, 0.3];
  const start = () => { v = new Float32Array(N).fill(0.3 + 0.3 * (p.moist / 100)); u = new Float32Array(N); wet = new Uint8Array(N); frozen = new Uint8Array(N); side = [0, 0]; used = 0; core = []; thick = 0; edge = 0; reach = 2; H = 0.07; age = 0; done = false; v[id(0, 0)] = 1; freeze(id(0, 0)); dirty = true; };
  start();
  return {
    root, start, finish() { for (let n = 0; n < 4000 && !done; n++) grow(0.1); },
    update(dt, t) {
      grow(dt); tilt += ((H > 0.5 ? 0.42 : 1.08) - tilt) * Math.min(1, dt * 1.2); flake.rotation.set(tilt + Math.sin(t * 0.5) * 0.05, Math.sin(t * 0.23) * 0.16, H > 0.5 ? 0.35 * Math.min(1, H - 0.5) : 0);
      rod.visible = H > 0.35; rod.scale.set(thick * g, H, thick * g); if (dirty) { for (const [i, q, r] of core) { if (H > 0.35) { prism.hide(i); continue; } at(i, q, r, 0, H + 0.02); prism.tint(i, blue.clone().lerp(white, 0.35)); } prism.show(used); prism.done(); dirty = false; } dust.visible = age < 2.5;
      DR.forEach((d, i) => { const f = (d.f + t * 0.09) % 1, r = d.r + (tipX() * 0.95 - d.r) * f ** 0.8, x = C[0] + Math.cos(d.a) * r, y = C[1] + Math.sin(d.a) * r * 0.92 + (1 - f) * 0.2 * Math.sin(t + i), z = d.z + 0.15; if (done || y < 0) { drops.hide(i); return; } drops.at(i, x, y, z, smooth(f * 6) * (f > 0.93 ? (1 - f) / 0.07 : 1)); if (i === 4) drop = [x, y, z]; }); drops.done();
      if ((clock += dt) < 0.12) return; clock = 0; const k = columnar(p.temp), wide = tipX() * 2, full = (used - core.length) / (H > 0.35 ? 2 : 1) / Math.max(1, 3 * edge * (edge + 1) - core.length); s.read('a', done ? 'Fully grown' : `Growing for about ${fmt(age * 2)} minutes`); s.read('b', H > 0.5 ? `${fmt(H * 0.5, 1)} mm long, ${fmt(wide * 0.5, 1)} mm wide` : `${fmt(wide, 1)} mm wide`); s.read('c', H > 0.5 ? (k <= 0.12 && used - core.length > 60 ? `A column with a ${full > 0.8 ? 'plate' : 'star'} on each end` : wide > H ? 'A thick plate with six sides' : 'A six-sided column') : full > 0.82 || core.length > used * 0.6 ? 'A flat plate with six sides' : full > 0.42 ? 'A star with broad arms' : 'A star with thin arms'); s.read('d', `${fmt(p.temp, 1)} °C: ${k > 0.6 ? 'columns and needles' : k > 0.2 ? 'thick plates and short columns' : 'flat plates and stars'}`);
    },
  };
}

// ---------- one layer of ice ----------

function ice(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), d = 0.31, side = d * 0.943, pitch = side * Math.sqrt(3), RAD = 6, FULL = 61, C = [0, 2.3, 0], cells = [], sites = [], key = new Map(), quat = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), vec = new THREE.Vector3();
  for (let q = -RAD; q <= RAD; q++) for (let r = -RAD; r <= RAD; r++) { if (Math.abs(q + r) > RAD) continue; const x = pitch * (q + r / 2), y = pitch * r * 0.866, own = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3, sx = x + Math.cos(a) * side, sy = y + Math.sin(a) * side, n = `${Math.round(sx * 50)},${Math.round(sy * 50)}`; if (!key.has(n)) { key.set(n, sites.length); sites.push({ x: sx, y: sy, z: k % 2 ? 0.055 : -0.055, near: [], h: [] }); } own.push(key.get(n)); } cells.push({ q, r, x, y, own }); }
  sites.forEach((a, i) => sites.forEach((b, j) => { if (j !== i && Math.hypot(a.x - b.x, a.y - b.y) < side * 1.1) a.near.push(j); })); const given = new Set(), bonds = []; sites.forEach((a, i) => { for (const j of a.near) if (a.h.length < 2 && !given.has(`${j}-${i}`)) { a.h.push(j); given.add(`${i}-${j}`); } a.near.forEach((j) => { if (j > i) bonds.push([i, j]); }); });
  const O = s.many('ball', sites.length, ATOM.O[0], { r: 0.1, seg: 3 }), Hy = s.many('ball', sites.length * 2, 'white', { r: 0.058, seg: 2 }), st = s.many(new THREE.CylinderGeometry(0.014, 0.014, 1, 5), bonds.length, 'cold', { cast: false }), free = s.many('ball', 40, 'sky', { r: 0.035, seg: 1, cast: false }), glow = s.ring(side * 0.55, 0.016, 'gold'); root.add(O.mesh, Hy.mesh, st.mesh, free.mesh, glow);
  const cell = new Map(cells.map((c, i) => [`${c.q},${c.r}`, i])), nb = cells.map((c) => hexes.map(([a, b]) => cell.get(`${c.q + a},${c.r + b}`)).filter((v) => v !== undefined)); let on, born, count, last, wait = 0, now = 0, clock = 0, place = [];
  const add = (i, instant) => { on[i] = 1; count++; last = i; cells[i].own.forEach((j, k) => { if (born[j] < 0) { born[j] = instant ? now - 9 : now + k * 0.07; const a = rand.range(0, 6.3), r = rand.range(2.6, 3.6); sites[j].from = [Math.cos(a) * r, Math.sin(a) * r, rand.range(0.4, 1.4)]; } }); };
  const next = (instant) => { const w = chance(p.speed / 100), opt = []; let sum = 0; cells.forEach((c, i) => { if (on[i]) return; const n = nb[i].filter((j) => on[j]).length; if (!n) return; const v = n === 1 ? (p.speed / 100) ** 2 * 0.12 : n === 2 ? w[1] : 1; sum += v; opt.push([i, v]); }); let r = rand() * sum; for (const [i, v] of opt) if ((r -= v) <= 0) { add(i, instant); return; } };
  const start = () => { on = new Uint8Array(cells.length); born = new Float32Array(sites.length).fill(-1); born.fill(-1); count = 0; now = 100; wait = 1.2; add(cell.get('0,0'), true); };
  start(); const o = root.position; s.anchor('sheet', () => root.visible && [o.x + C[0] - side * 1.7, o.y + C[1] + side * 0.5, 0.15]); s.anchor('six', () => root.visible && [o.x + C[0], o.y + C[1], 0.05]); s.anchor('newest', () => root.visible && [o.x + C[0] + cells[last].x, o.y + C[1] + cells[last].y, 0.1]); s.anchor('edge', () => { if (!root.visible) return false; let b = 0; cells.forEach((c, i) => { if (on[i] && c.y * 0.9 + c.x * 0.5 > cells[b].y * 0.9 + cells[b].x * 0.5) b = i; }); return [o.x + C[0] + cells[b].x, o.y + C[1] + cells[b].y + side, 0.1]; });
  return {
    root, start, finish() { while (count < FULL) next(true); },
    update(dt, t) {
      const mid = cells.reduce((m, c, i) => (on[i] ? [m[0] + c.x / count, m[1] + c.y / count] : m), [0, 0]), ease = Math.min(1, dt * (count >= FULL ? 4 : 0.8)); o.x -= (o.x + mid[0]) * ease; o.y -= (o.y + mid[1]) * ease;
      now += dt; if (count < FULL && (wait -= dt) <= 0) { next(false); wait = 0.34; }
      place = sites.map((q, i) => { if (born[i] < 0 || now < born[i]) return null; const k = smooth((now - born[i]) / 0.75), w = 0.012 * Math.sin(t * 7 + i * 1.9), f = q.from || [0, 0, 0]; return [C[0] + f[0] * (1 - k) + q.x * k + w, C[1] + f[1] * (1 - k) + q.y * k + w * 0.7, f[2] * (1 - k) + q.z * k, k]; });
      place.forEach((q, i) => { if (!q) { O.hide(i); Hy.hide(i * 2); Hy.hide(i * 2 + 1); return; } O.at(i, q[0], q[1], q[2]); for (const h of [0, 1]) { const j = sites[i].h[h]; let x = 0, y = 0.02, z = sites[i].z > 0 ? 1 : -1; if (j !== undefined) { const b = sites[j]; x = b.x - sites[i].x; y = b.y - sites[i].y; z = b.z - sites[i].z; } const l = Math.hypot(x, y, z) || 1; Hy.at(i * 2 + h, q[0] + (x / l) * 0.12, q[1] + (y / l) * 0.12, q[2] + (z / l) * 0.12); } }); O.done(); Hy.done();
      bonds.forEach(([a, b], i) => { const A = place[a], B = place[b]; if (!A || !B || A[3] < 0.98 || B[3] < 0.98) { st.hide(i); return; } vec.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const l = vec.length(); st.turn(i, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, [1, l, 1], quat.setFromUnitVectors(UP, vec.normalize())); }); st.done(); glow.position.set(C[0] + cells[last].x, C[1] + cells[last].y, 0); glow.visible = count < FULL;
      for (let i = 0; i < 40; i++) { const a = i * 2.4 + t * 0.12 * (i % 2 ? 1 : -1), r = 2.75 + ((i * 0.37) % 1) * 1.3 + Math.sin(t * 0.8 + i) * 0.15; if (count >= FULL || i / 40 > 0.25 + p.speed / 130) free.hide(i); else free.at(i, C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * 0.85, Math.sin(i * 5) * 0.8); } free.done();
      if ((clock += dt) < 0.12) return; clock = 0; const gaps = cells.filter((c, i) => !on[i] && nb[i].filter((j) => on[j]).length >= 3).length; s.read('a', count >= FULL ? 'Growth has stopped' : 'Molecules settle one by one'); s.read('b', `${fmt(count)} rings of six, ${fmt(born.filter((b) => b >= 0).length)} molecules`); s.read('c', count < 5 ? 'Only a few rings so far' : gaps < 7 ? 'Straight edges, six corners' : 'Ragged edges with many corners'); s.read('d', p.speed < 35 ? 'Slow supply: each row fills up first' : p.speed < 65 ? 'Faster: new rows start early' : 'Rush: molecules stick anywhere');
    },
  };
}

// ---------- salt ----------

function salt(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(9), n = 13, mid = 6, u = 0.265, FULL = 729, C = [1.75, 2.15, 0], X = -3.1, id = (x, y, z) => (x * n + y) * n + z, DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], spots = Array.from({ length: n ** 3 }, (_, i) => [Math.floor(i / n / n), Math.floor(i / n) % n, i % n]);
  root.add(table(s, { w: 10.4, d: 5, h: 0.2, y: -0.02, name: 'darkwood', legs: 3 }).translateX(-0.4)); const dish = s.lathe([[0.001, 0.03], [1.2, 0.03], [1.27, 0.06], [1.46, 0.5], [1.5, 0.53], [1.55, 0.52], [1.53, 0.47], [1.34, 0.03], [1.26, -0.01], [0.001, -0.01]], 'glass', { side: 'double', opacity: 0.35, cast: false, seg: 96 }); dish.position.set(X, 0, 0); root.add(dish); const sea = s.lathe([[0.001, -0.5], [0.86, -0.5], [1, 0.5], [0.001, 0.5]], 'water', { opacity: 0.55, cast: false, seg: 96, side: undefined }); root.add(sea);
  const G = Array.from({ length: 34 }, () => { const a = rand.range(0, 6.3), r = 1.08 * Math.sqrt(rand()); return { x: X + Math.cos(a) * r, z: Math.sin(a) * r, k: rand.range(0.6, 1.25), a: rand.range(0, 1.6), late: rand() * 0.5 }; }), grains = s.many(new s.THREE.BoxGeometry(1, 1, 1), 34, 'white', { rough: 0.3 }), steam = s.many('ball', 24, 'sky', { r: 0.03, seg: 1, cast: false }), quat = new s.THREE.Quaternion(), UP = new s.THREE.Vector3(0, 1, 0); root.add(grains.mesh, steam.mesh);
  const na = s.many('ball', 1000, ATOM.Na[0], { r: 0.102, seg: 3 }), cl = s.many('ball', 1000, ATOM.Cl[0], { r: 0.158, seg: 3 }), free = s.many('ball', 44, 'white', { r: 0.12, seg: 2 }); root.add(na.mesh, cl.mesh, free.mesh); const tie = [0, 1].map(() => { const r = s.rope(2, 'faint', { r: 0.012 }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const FI = Array.from({ length: 44 }, (_, i) => ({ q: [rand.range(-2.1, 2.1), rand.range(-1.75, 1.75), rand.range(-1.4, 1.6)], f: rand.range(0, 6), k: i % 2 })); let top = [mid, mid, mid]; const far = FI.reduce((m, o, i) => (i < 14 && Math.abs(o.q[0]) + Math.abs(o.q[1]) * 0.4 > Math.abs(FI[m].q[0]) + Math.abs(FI[m].q[1]) * 0.4 ? i : m), 0); let on, list, held, wait = 0, now = 0, clock = 0, last = 0, flat = [0, 0, 0];
  const pos = ([x, y, z]) => [C[0] + (x - mid) * u, C[1] + (y - mid) * u, C[2] + (z - mid) * u], add = (i, instant) => { on[i] = 1; held.delete(i); const [x, y, z] = spots[i], a = rand.range(0, 6.3); list.push({ i, k: (x + y + z) % 2, t: instant ? now - 9 : now, from: [Math.cos(a) * 1.6, Math.sin(a) * 1.3, 1.2] }); last = i; for (const [a1, b, c] of DIR) { const X1 = x + a1, Y1 = y + b, Z1 = z + c; if (X1 < 0 || Y1 < 0 || Z1 < 0 || X1 >= n || Y1 >= n || Z1 >= n) continue; const j = id(X1, Y1, Z1); if (!on[j]) held.set(j, (held.get(j) || 0) + 1); } };
  const next = (instant) => { const w = chance(p.speed / 100); let sum = 0; for (const h of held.values()) sum += w[Math.min(h, 3) - 1]; let r = rand() * sum; for (const [i, h] of held) if ((r -= w[Math.min(h, 3) - 1]) <= 0) { add(i, instant); return; } };
  const start = () => { on = new Uint8Array(n ** 3); list = []; held = new Map(); wait = 0.8; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) add(id(mid - 1 + x, mid - 1 + y, mid - 1 + z), true); }; start();
  const range = () => { const lo = [99, 99, 99], hi = [-1, -1, -1]; for (const q of list) spots[q.i].forEach((v, a) => { lo[a] = Math.min(lo[a], v); hi[a] = Math.max(hi[a], v); }); return [lo, hi]; }; let ext = range(); const share = () => clamp((list.length - 27) / (FULL - 27), 0, 1);
  s.anchor('dish', () => root.visible && [X - 0.9, 0.42, 0.9]); s.anchor('cubes', () => root.visible && [G[3].x, 0.2, G[3].z]); s.anchor('grid', () => root.visible && [pos(ext[0])[0] + u, pos(ext[1])[1] - u, pos(ext[1])[2] + 0.12]); s.anchor('corner', () => root.visible && pos(top)); s.anchor('kink', () => root.visible && pos(spots[last])); s.anchor('face', () => root.visible && [C[0], C[1], pos(ext[1])[2] + 0.12]); s.anchor('ion', () => root.visible && share() < 1 && [C[0] + FI[far].q[0], C[1] + FI[far].q[1], FI[far].q[2]]);
  return {
    root, start, finish() { while (list.length < FULL) next(true); ext = range(); },
    update(dt, t) {
      now += dt; wait -= dt; const rate = 26 + p.speed * 0.25; while (list.length < FULL && wait <= 0) { next(false); wait += 1 / rate; } let a = 0, b = 0; for (const q of list) { const k = smooth((now - q.t) / 0.45), P = pos(spots[q.i]), w = [0, 1, 2].map((c) => P[c] + (q.from ? q.from[c] * (1 - k) : 0)); if (q.k) cl.at(b++, ...w); else na.at(a++, ...w); } na.show(a); cl.show(b); na.done(); cl.done();
      const f = share(); FI.forEach((o, i) => { if (i / 44 > 1.02 - f) { free.hide(i); return; } for (let c = 0; c < 3; c++) o.q[c] += Math.sin(t * (0.7 + c * 0.2) + o.f * (c + 1)) * dt * 0.25; const half = [0, 1, 2].map((c) => ((ext[1][c] - ext[0][c]) / 2) * u + 0.25); if (o.q.every((v, c) => Math.abs(v) < half[c])) o.q[2] = half[2] + 0.1; free.at(i, C[0] + o.q[0], C[1] + o.q[1], o.q[2], o.k ? 1.3 : 0.84); free.tint(i, o.k ? ATOM.Cl[0] : ATOM.Na[0]); }); free.done();
      const lev = 0.38 * (1 - f); sea.visible = lev > 0.012; sea.scale.set(1.2 + lev * 0.5, Math.max(0.01, lev), 1.2 + lev * 0.5); sea.position.set(X, 0.035 + lev / 2, 0); G.forEach((o, i) => { const k = 0.21 * o.k * Math.cbrt(clamp((f - o.late * 0.5) / (1 - o.late * 0.5), 0, 1)); if (k < 0.01) grains.hide(i); else grains.turn(i, o.x, 0.035 + k / 2, o.z, k, quat.setFromAxisAngle(UP, o.a)); }); grains.done(); for (let i = 0; i < 24; i++) { const k = (t * 0.25 + i / 24) % 1; if (f >= 1) steam.hide(i); else steam.at(i, X + Math.sin(i * 9) * 0.9, 0.45 + k * 1.3, Math.cos(i * 5) * 0.8, 1 - k); } steam.done();
      if ((clock += dt) < 0.12) return; clock = 0; ext = range(); top = list.reduce((m, q) => { const a = spots[q.i]; return a[0] + a[1] + a[2] > m[0] + m[1] + m[2] ? a : m; }, spots[list[0].i]); const E = pos(ext[0]), F = pos(ext[1]); [E[1], F[1]].forEach((y, i) => tie[i].set([[G[3].x, 0.12, G[3].z], [E[0] - 0.15, y, F[2]]])); const box = ext[1].map((v, c) => v - ext[0][c] + 1), rough = list.reduce((m, q) => { const [x, y, z] = spots[q.i]; for (const [a1, b1, c1] of DIR) { const X1 = x + a1, Y1 = y + b1, Z1 = z + c1; if (X1 < 0 || Y1 < 0 || Z1 < 0 || X1 >= n || Y1 >= n || Z1 >= n || !on[id(X1, Y1, Z1)]) m += 1; } return m; }, 0) / (6 * list.length ** (2 / 3)); // its surface against that of a perfect cube
      s.read('a', f >= 1 ? 'The water is gone' : 'The water is drying up'); s.read('b', `${fmt(list.length)} particles, ${box[0]} × ${box[1]} × ${box[2]} at most`); s.read('c', rough < 1.03 ? 'Flat faces, square corners' : rough < 1.24 ? 'Flat faces, newest layers unfinished' : rough < 1.45 ? 'Steps and ledges on every face' : 'Rough and full of gaps'); s.read('d', p.speed < 35 ? 'Slow: each layer fills up first' : p.speed < 65 ? 'Faster: new layers start early' : 'Rush: particles stick anywhere');
    },
  };
}
