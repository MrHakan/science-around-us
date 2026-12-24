// Recipes that a machine can follow. A town where a route planner spreads out from the start crossing by crossing, a race
// between two ways of sorting the same cards, and a cabinet of 1,024 drawers where every look halves what is left.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { car } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

/** From blue over green to yellow, for a share u from 0 to 1. */
const STOPS = [[0.05, 0.2, 0.6], [0.05, 0.45, 0.3], [0.87, 0.46, 0.05]], ramp = (c, u) => { const x = clamp(u, 0, 1) * 2, i = Math.min(1, Math.floor(x)), f = x - i; return c.setRGB(...[0, 1, 2].map((k) => lerp(STOPS[i][k], STOPS[i + 1][k], f))); };

export default {
  id: 'algorithms',
  label: 'A small town from above: a search spreads through its streets like a stain until it reaches the goal and shows the fastest way',
  shadow: 7,
  views: {
    home: { from: [0.3, 7.6, 7.4], at: [0, 0.1, 0.1] },
    route: { from: [0.3, 7.6, 7.4], at: [0, 0.1, 0.1] },
    bridge: { from: [0.9, 3.6, 3.6], at: [0.4, 0.1, -0.9] },
    sort: { from: [0.2, 6.4, 8.6], at: [0, 0.85, 0.0] },
    front: { from: [-1.4, 3.4, 5.6], at: [-1.2, 0.95, 0.9] },
    find: { from: [0.4, 2.8, 8.8], at: [0.2, 2.05, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'route', options: [{ value: 'route', label: 'A way through the town' }, { value: 'sort', label: 'A race of sorting' }, { value: 'find', label: 'One drawer of 1,024' }] },
    goal: { label: 'To', value: 'station', options: [{ value: 'station', label: 'The station' }, { value: 'market', label: 'The market' }, { value: 'school', label: 'The school' }], when: (p) => p.mode === 'route' },
    look: { label: 'Search done', min: 0, max: 100, step: 1, value: 45, unit: '%', digits: 0, when: (p) => p.mode === 'route' },
    aim: { label: 'Search towards the goal first', value: false, when: (p) => p.mode === 'route' },
    jam: { label: 'Traffic jam on the north bridge', value: false, when: (p) => p.mode === 'route' },
    cards: { label: 'Cards', value: '16', options: [{ value: '8', label: '8' }, { value: '16', label: '16' }, { value: '32', label: '32' }], when: (p) => p.mode === 'sort' },
    begin: { label: 'At first they are', value: 'mixed', options: [{ value: 'mixed', label: 'Mixed' }, { value: 'nearly', label: 'Nearly sorted' }, { value: 'back', label: 'Backwards' }], when: (p) => p.mode === 'sort' },
    step: { label: 'Comparisons so far', min: 0, max: 500, step: 1, value: 20, digits: 0, when: (p) => p.mode === 'sort' },
    who: { label: 'The drawer you want', min: 1, max: 1024, step: 1, value: 700, digits: 0, when: (p) => p.mode === 'find' },
    looks: { label: 'Looks so far', min: 0, max: 10, step: 1, value: 3, digits: 0, when: (p) => p.mode === 'find' },
  },
  actions: { plan: { label: 'Plan the way', primary: true }, race: 'Start the race', hunt: 'Look for the drawer', again: 'Start again' },
  readouts: {
    a: { route: 'Crossings settled', sort: 'One by one', find: 'Still possible' },
    b: { route: 'Fastest way', sort: 'Pile by pile', find: 'Looks so far' },
    c: { route: 'Its length', sort: 'For a million cards, one by one', find: 'One after another it would take' },
    d: { route: 'Ways, at most 4 streets longer', sort: 'For a million cards, pile by pile', find: 'For all people on Earth' },
  },
  notes: {
    start: { title: 'Start', text: 'From here the search spreads out, always to the crossing that can be reached soonest.' },
    goal: { title: 'Goal', text: 'As soon as this crossing is settled, the fastest way is certain.' },
    bridge: { title: 'The north bridge', text: 'There are only two ways over the river. A jam here changes the whole plan.' },
    slow: { title: 'One by one', text: 'Take the next card, walk along the sorted ones and push it in. Most people sort a hand of cards like this.' },
    fast: { title: 'Pile by pile', text: 'Two sorted piles are quickly made into one: always take the smaller of the two front cards.' },
    drawer: { title: 'The drawer', text: 'The numbers are in order. That is what makes the trick possible.' },
    half: { title: 'Look in the middle', text: 'Too small? Then forget the whole first half.' },
  },
  anchors: ['edgeOf', 'path', 'river', 'cardA', 'cardB', 'cabinet'],
  chart: { height: 150, label: 'How many crossings are settled at each travel time, the work of both ways of sorting, or how the number of drawers shrinks' },

  build(s) {
    const { p } = s, scenes = { route: town(s), sort: race(s), find: cabinet(s) };
    const go = (mode, param, from) => { if (p.mode !== mode) s.set('mode', mode); s.set(param, from); scenes[mode].run(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        plan() { go('route', 'look', 0); }, race() { go('sort', 'step', 0); }, hunt() { go('find', 'looks', 0); },
        again() { for (const [k, v] of Object.entries({ goal: 'station', look: 45, aim: false, jam: false, cards: '16', begin: 'mixed', step: 20, who: 700, looks: 3 })) s.set(k, v); for (const m of Object.values(scenes)) m.stop(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the town ----------

// One unit is one kilometre. Streets allow 30, avenues 50 and the northern bypass 80 kilometres an hour; every crossing costs 15 seconds.
const GX = 12, GZ = 8, CELL = 0.74, START = [1, 6], GOAL = { station: [10, 1], market: [10, 6], school: [4, 1] }, TOP = 80, WAIT = 0.25;
const jit = (i, j, k) => { const q = Math.sin(i * 12.9898 + j * 78.233 + k * 37.7) * 43758.5453; return q - Math.floor(q) - 0.5; };
const nodeAt = (i, j) => [(i - (GX - 1) / 2) * CELL + 0.2 * jit(i, j, 1) + 0.28 * Math.sin(j * 0.9), (j - (GZ - 1) / 2) * CELL + 0.2 * jit(i, j, 2)];
const idx = (i, j) => j * GX + i;
const NODES = Array.from({ length: GX * GZ }, (_, n) => nodeAt(n % GX, Math.floor(n / GX)));
const EDGES = (() => { const out = []; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { for (const [di, dj] of [[1, 0], [0, 1]]) { const a = i + di, b = j + dj; if (a >= GX || b >= GZ) continue; if (di && i === 5 && j !== 1 && j !== 6) continue; // the river, with two bridges
  if (jit(i, j, 5 + di) > 0.36 && !(j === 0 && di) && j !== 3 && !(i === 5 && di)) continue; // a few streets are missing
  const v = j === 0 && di ? TOP : (dj === 0 && (j === 3 || j === 1)) || (di === 0 && (i === 2 || i === 8)) ? 50 : 30, A = nodeAt(i, j), B = nodeAt(a, b), km = Math.hypot(A[0] - B[0], A[1] - B[1]); out.push({ a: idx(i, j), b: idx(a, b), v, km, bridge: di && i === 5 && j === 1 }); } } return out; })();
const AROUND = NODES.map((_, n) => EDGES.filter((e) => e.a === n || e.b === n));
const cost = (e, jam) => (e.km / e.v) * 60 * (jam && e.bridge ? 14 : 1) + WAIT;
const beeline = (n, g) => (Math.hypot(NODES[n][0] - NODES[g][0], NODES[n][1] - NODES[g][1]) / TOP) * 60;
/** Dijkstra's search from the start, or the same with a guess of what is left (A*). Gives the order in which crossings are settled. */
export function search(goal, aim, jam) {
  const g = idx(...GOAL[goal]), far = NODES.map(() => Infinity), from = NODES.map(() => null), open = new Set([idx(...START)]), done = [], closed = new Set(); far[idx(...START)] = 0;
  while (open.size) { let u = -1, best = Infinity; for (const n of open) { const f = far[n] + (aim ? beeline(n, g) : 0); if (f < best) { best = f; u = n; } } open.delete(u); closed.add(u); done.push({ n: u, t: far[u], f: best }); if (u === g) break;
    for (const e of AROUND[u]) { const v = e.a === u ? e.b : e.a, d = far[u] + cost(e, jam); if (!closed.has(v) && d < far[v]) { far[v] = d; from[v] = e; open.add(v); } } }
  const path = [g], edges = []; let km = 0; while (path[0] !== idx(...START)) { const e = from[path[0]]; edges.unshift(e); km += e.km; path.unshift(e.a === path[0] ? e.b : e.a); }
  return { done, path, edges, min: far[g], km, from };
}
/** How many ways reach the goal without passing a crossing twice, with at most `extra` streets more than the shortest needs. */
export function countWays(goal, extra) {
  const g = idx(...GOAL[goal]), hops = NODES.map(() => Infinity), next = NODES.map((_, n) => AROUND[n].map((e) => (e.a === n ? e.b : e.a))); hops[g] = 0; for (const q = [g]; q.length;) { const u = q.shift(); for (const v of next[u]) if (hops[v] === Infinity) { hops[v] = hops[u] + 1; q.push(v); } }
  const seen = new Uint8Array(NODES.length), go = (u, left) => { if (u === g) return 1; let v = 0; seen[u] = 1; for (const w of next[u]) if (!seen[w] && hops[w] <= left - 1) v += go(w, left - 1); seen[u] = 0; return v; }; return go(idx(...START), hops[idx(...START)] + extra);
}

function town(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(12), Y = 0.12;
  take(s.box(GX * CELL + 1.0, 0.1, GZ * CELL + 0.9, '#dfe3d2', { at: [0, 0.05, 0], r: 0.04, rough: 1 })); root.add(s.ground(0));
  // The river between the sixth and the seventh column of crossings.
  { const mid = Array.from({ length: 25 }, (_, k) => { const j = -0.8 + (k / 24) * (GZ + 0.6), q = Math.max(0, Math.min(GZ - 1.001, j)), a = Math.floor(q), f = q - a, P = (i) => lerp(nodeAt(i, a)[0], nodeAt(i, a + 1)[0], f); return [(P(5) + P(6)) / 2, clamp((j - (GZ - 1) / 2) * CELL, -GZ * CELL / 2 - 0.42, GZ * CELL / 2 + 0.42)]; }), sh = new THREE.Shape(); mid.forEach(([x, z], i) => (i ? sh.lineTo(x - 0.15, -z) : sh.moveTo(x - 0.15, -z))); [...mid].reverse().forEach(([x, z]) => sh.lineTo(x + 0.15, -z)); take(s.mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), '#4f93b8', { rough: 0.15, cast: false }), 0, 0.107, 0); }
  const NE = EDGES.length, streets = take(s.many(new THREE.BoxGeometry(1, 0.02, 1), NE, 'white', { rough: 0.8, cast: false })), balls = take(s.many(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 18), NODES.length, 'white', { rough: 0.5, cast: false })), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), size = new THREE.Vector3(), pos = new THREE.Vector3();
  EDGES.forEach((e, k) => { const A = NODES[e.a], B = NODES[e.b]; turn.setFromAxisAngle(UP, -Math.atan2(B[1] - A[1], B[0] - A[0])); M.compose(pos.set((A[0] + B[0]) / 2, 0.115, (A[1] + B[1]) / 2), turn, size.set(e.km, 1, e.v === 30 ? 0.055 : e.v === 50 ? 0.095 : 0.13)); streets.mesh.setMatrixAt(k, M); }); streets.show(NE);
  // Houses in the blocks between the streets, a few trees as green balls.
  const HOMES = 260, homes = take(s.many(new THREE.BoxGeometry(1, 1, 1), HOMES, 'white', { rough: 0.9 })), roofs = ['#d9cdb8', '#c9b9a0', '#e3d9c8', '#b98f78', '#cfc6b6'].map((c) => s.tone(c)); { let k = 0; for (let j = 0; j < GZ - 1; j++) for (let i = 0; i < GX - 1; i++) for (let q = 0; q < 5 && k < HOMES; q++) { if (i === 5 || rand() < 0.2) continue; const u = 0.26 + 0.48 * rand(), v = 0.26 + 0.48 * rand(), a = nodeAt(i, j), b = nodeAt(i + 1, j), c = nodeAt(i, j + 1), d = nodeAt(i + 1, j + 1), x = lerp(lerp(a[0], b[0], u), lerp(c[0], d[0], u), v), z = lerp(lerp(a[1], b[1], u), lerp(c[1], d[1], u), v), h = rand.range(0.06, 0.2); homes.turn(k, x, 0.1 + h / 2, z, 1, turn.identity()); M.makeScale(rand.range(0.07, 0.13), h, rand.range(0.07, 0.13)).setPosition(x, 0.1 + h / 2, z); homes.mesh.setMatrixAt(k, M); homes.tint(k++, roofs[(i * 3 + j + q) % 5]); } homes.show(k).done(); }
  const line = s.rope(40, 'hot', { r: 0.045, plain: true, cast: false }); root.add(line.bodies.mesh, line.joints.mesh); const cab = take(car(s, { l: 0.42, name: 'accent' }));
  const flag = (c) => { const g = s.group(s.cyl(0.018, 0.62, 'steel', { at: [0, 0.31, 0] }), s.box(0.26, 0.16, 0.012, c, { at: [0.13, 0.52, 0], r: 0 })); return take(g); }, fs = flag('accent'), fg = flag('hot'); const S = NODES[idx(...START)]; fs.position.set(S[0], 0.1, S[1]);
  const names = { station: 'station', market: 'market', school: 'school' }; s.label('start', on(() => [S[0], 0.8, S[1]]), { side: 'top', tone: 'accent' }); const tag = s.label('', on(() => [fg.position.x, 0.8, fg.position.z]), { side: 'top', tone: 'hot' });
  const B1 = EDGES.find((e) => e.bridge), bm = [(NODES[B1.a][0] + NODES[B1.b][0]) / 2, (NODES[B1.a][1] + NODES[B1.b][1]) / 2]; s.label('jam', on(() => p.jam && [bm[0], 0.3, bm[1]]), { side: 'top', tone: 'hot' });
  const queue = take(s.many(new THREE.BoxGeometry(0.075, 0.05, 0.045), 8, 'hot', { rough: 0.4, cast: false })); { turn.setFromAxisAngle(UP, -Math.atan2(NODES[B1.b][1] - NODES[B1.a][1], NODES[B1.b][0] - NODES[B1.a][0])); for (let i = 0; i < 8; i++) { const u = 0.08 + i * 0.12; queue.turn(i, lerp(NODES[B1.a][0], NODES[B1.b][0], u), 0.155, lerp(NODES[B1.a][1], NODES[B1.b][1], u), 1, turn); } }
  let total = 0, R = search('station', false, false), key = '', paintKey = '', auto = -1, clock = 0, drive = 0, front = [0, 0]; const base = { 30: s.tone('#b9b7ae'), 50: s.tone('#8f8d86'), 80: s.tone('#6f6e6a') }, mix = new THREE.Color(), idle = s.tone('#f7f5ee');
  s.anchor('start', on(() => [S[0], 0.62, S[1]])); s.anchor('goal', on(() => [fg.position.x, 0.62, fg.position.z])); s.anchor('bridge', on(() => [bm[0], 0.16, bm[1]])); s.anchor('edgeOf', on(() => [front[0], 0.16, front[1]])); s.anchor('path', on(() => { const n = NODES[R.path[Math.floor(R.path.length / 2)]]; return [n[0], 0.18, n[1]]; })); s.anchor('river', on(() => [0.4, 0.12, 1.6]));
  const upto = () => clamp(Math.round((p.look / 100) * R.done.length), 0, R.done.length);
  return {
    root, stop() { auto = -1; }, run() { auto = 0; },
    update(dt) {
      const k = `${p.goal}|${p.aim}|${p.jam}`; if (k !== key) { key = k; R = search(p.goal, p.aim, p.jam); total = countWays(p.goal, 4); const G = NODES[idx(...GOAL[p.goal])]; fg.position.set(G[0], 0.1, G[1]); tag.set(names[p.goal]); queue.show(p.jam ? 8 : 0).done(); paintKey = ''; }
      if (auto >= 0) { auto += dt * 11; const q = Math.min(100, Math.floor(auto)); if (q !== p.look) s.set('look', q); if (q >= 100) auto = -1; }
      const n = upto(), ready = n >= R.done.length; if (paintKey !== `${n}`) { paintKey = `${n}`; const when = new Map(R.done.slice(0, n).map((q) => [q.n, q.t])), far = Math.max(1, R.min); NODES.forEach(([x, z], i) => { const t = when.get(i); balls.at(i, x, 0.13, z, t === undefined ? 0.75 : 1.25).tint(i, t === undefined ? idle : ramp(mix, clamp(t / far, 0, 1))); }); balls.show(NODES.length).done();
        EDGES.forEach((e, i) => { const a = when.get(e.a), b = when.get(e.b); if (a !== undefined && b !== undefined) streets.tint(i, ramp(mix, clamp((a + b) / 2 / far, 0, 1))); else streets.tint(i, base[e.v]); }); streets.done(); if (n) front = NODES[R.done[n - 1].n]; }
      line.bodies.mesh.visible = line.joints.mesh.visible = cab.visible = ready; if (ready) { const pts = R.path.map((q) => [NODES[q][0], 0.19, NODES[q][1]]); line.set(pts); drive = (drive + dt * 0.14) % 1.15; const x = Math.min(drive, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), f = x - i, a = pts[i], b = pts[i + 1]; cab.position.set(lerp(a[0], b[0], f), 0.19, lerp(a[2], b[2], f)); cab.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); } else drive = 0;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${n} of ${NODES.length}`); s.read('b', ready ? `${fmt(R.min, 1)} minutes` : n ? `not known yet, over ${fmt(R.done[n - 1].f, 1)} minutes` : 'not known yet'); s.read('c', ready ? `${fmt(R.km, 1)} kilometres, ${R.path.length - 1} streets` : 'not known yet'); s.read('d', fmt(total)); }
    },
    chart(ctx, w, h, c) {
      const X = 62, n = upto(), top = Math.ceil(R.min + 1), { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: top, ymin: 0, ymax: 96, series: [{ data: [[0, 0], ...R.done.slice(0, Math.max(1, n)).map((q, i) => [q.f, i + 1])], color: c.accent, width: 2.8 }] });
      label(ctx, '96', X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'settled', X - 8, my(48) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); for (let q = 2; q < top - (w < 520 ? 3 : 5); q += top > 12 ? 4 : 2) label(ctx, `${q}`, mx(q), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'minutes' : 'minutes from the start', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
      if (n >= R.done.length) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(R.min), my(R.done.length), 5.5, 0, TAU); ctx.fill(); label(ctx, `goal: ${fmt(R.min, 1)} min`, mx(R.min) - 9, my(R.done.length) - 8, { color: c.hot, size: 12, align: 'right' }); }
    },
  };
}

// ---------- the race of sorting ----------

/** Every comparison of sorting one by one: [order of the cards after it, the two that were compared, how many are in place]. */
export function byOne(a) { const v = [...a], out = [[[...v], [], 1]]; for (let i = 1; i < v.length; i++) { let j = i; while (j > 0) { const pair = [v[j - 1], v[j]], swap = v[j - 1] > v[j]; if (swap) [v[j - 1], v[j]] = [v[j], v[j - 1]]; out.push([[...v], pair, i + 1]); if (!swap) break; j -= 1; } } return out; }
/** Every comparison of sorting pile by pile, from single cards to pairs, fours, eights. */
export function byPile(a) { let v = [...a]; const out = [[[...v], [], 1]]; for (let size = 1; size < v.length; size *= 2) { const next = []; for (let b = 0; b < v.length; b += 2 * size) { const L = v.slice(b, b + size), R = v.slice(b + size, b + 2 * size), m = []; while (L.length && R.length) { const pair = [L[0], R[0]]; m.push(L[0] <= R[0] ? L.shift() : R.shift()); out.push([[...next, ...m, ...L, ...R, ...v.slice(b + 2 * size)], pair, size]); } next.push(...m, ...L, ...R); out[out.length - 1][0] = [...next, ...v.slice(b + 2 * size)]; } v = next; } out[out.length - 1][2] = v.length; return out; }
const deck = (n, how) => { const v = Array.from({ length: n }, (_, i) => i + 1); if (how === 'back') return v.reverse(); if (how === 'nearly') { for (let i = 2; i + 1 < n; i += 5) [v[i], v[i + 1]] = [v[i + 1], v[i]]; return v; } let q = 7; for (let i = n - 1; i > 0; i--) { q = (q * 1103515245 + 12345) % 2147483648; const j = q % (i + 1); [v[i], v[j]] = [v[j], v[i]]; } return v; };

function race(s) {
  const { p, THREE } = s, { root, take, on } = own(s), WIDE = 6.8; root.add(s.ground(0)); take(s.box(WIDE + 0.9, 0.12, 4.9, 'wood', { at: [0, 0.62, 0.0], r: 0.04 })); for (const [x, z] of [[-3.5, -2.1], [3.5, -2.1], [3.5, 2.1], [-3.5, 2.1]]) take(s.cyl(0.09, 0.58, 'wood'), x, 0.29, z);
  const ROWS = [-1.5, 1.3], MAX = 32, H0 = 0.35, H1 = 1.15;
  const sets = ROWS.map(() => take(s.many(new THREE.BoxGeometry(1, 1, 0.05), MAX, 'white', { rough: 0.6 }))), faces = Array.from({ length: MAX }, (_, i) => { const tex = s.paint(64, 48, (ctx) => { ctx.fillStyle = '#fbf8ef'; ctx.fillRect(0, 0, 64, 48); ctx.fillStyle = '#20242b'; ctx.font = '700 36px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${i + 1}`, 32, 26); }); return ROWS.map(() => take(s.textured(new THREE.PlaneGeometry(1, 0.75), tex, { plain: true }))); });
  const lift = ROWS.map(() => Array.from({ length: MAX }, () => null)), mix = new THREE.Color(), hot = s.tone('hot'), M = new THREE.Matrix4();
  let key = '', A = [], B = [], auto = -1, clock = 0; const load = () => { const v = deck(+p.cards, p.begin); A = byOne(v); B = byPile(v); for (const l of lift) l.fill(null); };
  s.label('one by one', on(() => [-WIDE / 2 + 0.65, 0.72, ROWS[0] + 0.3]), { side: 'bottom' }); s.label('pile by pile', on(() => [-WIDE / 2 + 0.65, 0.72, ROWS[1] + 0.3]), { side: 'bottom' });
  const seat = (row, i, n) => [-WIDE / 2 + (i + 0.5) * (WIDE / n), ROWS[row]], hotAt = [[0, 1.4, ROWS[0]], [0, 1.4, ROWS[1]]]; s.anchor('slow', on(() => [WIDE / 2 - 0.3, 1.7, ROWS[0]])); s.anchor('fast', on(() => [WIDE / 2 - 0.3, 1.5, ROWS[1]])); s.anchor('cardA', on(() => hotAt[0])); s.anchor('cardB', on(() => hotAt[1]));
  const million = (n) => { const t = n / 1e9; return t < 1 ? `${fmt(t * 1000, t < 0.01 ? 1 : 0)} thousandths of a second` : `${fmt(t / 60)} minutes`; };
  return {
    root, stop() { auto = -1; }, run() { auto = 0; },
    update(dt) {
      const k = `${p.cards}|${p.begin}`; if (k !== key) { key = k; load(); } const n = +p.cards, last = Math.max(A.length, B.length) - 1;
      if (auto >= 0) { auto += dt * (n === 32 ? 26 : n === 16 ? 9 : 4); const q = Math.min(last, Math.floor(auto)); if (q !== p.step) s.set('step', q); if (q >= last) auto = -1; }
      const cw = WIDE / n; [A, B].forEach((list, row) => { const [order, pair] = list[Math.min(list.length - 1, Math.round(p.step))], over = p.step >= list.length - 1; order.forEach((card, i) => { const [x, z] = seat(row, i, n), h = lerp(H0, H1, card / n), old = lift[row][card - 1], live = !over && pair.includes(card), want = [x, live ? 0.16 : 0]; if (!old) lift[row][card - 1] = want; else { old[0] += (want[0] - old[0]) * Math.min(1, dt * 14); old[1] += (want[1] - old[1]) * Math.min(1, dt * 14); } const [cx, up] = lift[row][card - 1]; M.makeScale(cw * 0.86, h, 1).setPosition(cx, 0.69 + h / 2 + up, z); sets[row].mesh.setMatrixAt(card - 1, M); sets[row].tint(card - 1, live ? hot : ramp(mix, card / n)); if (live) hotAt[row] = [cx, 0.69 + h + up, z]; const f = faces[card - 1][row], w = Math.min(cw * 0.8, 0.44); f.visible = true; f.scale.set(w, w, 1); f.position.set(cx, 0.69 + up + w * 0.375 + 0.03, z + 0.03); }); sets[row].show(n).done(); }); for (let i = n; i < MAX; i++) for (const f of faces[i]) f.visible = false;
      if ((clock -= dt) < 0) { clock = 0.12; const say = (list) => (p.step >= list.length - 1 ? `finished after ${list.length - 1} comparisons` : `${Math.round(p.step)} comparisons, not finished`); s.read('a', say(A)); s.read('b', say(B)); const N = 1e6, few = p.begin === 'nearly' ? 1.2 * N : p.begin === 'back' ? (N * N) / 2 : (N * N) / 4; s.read('c', million(few)); s.read('d', million(N * Math.log2(N) * (p.begin === 'mixed' ? 0.94 : 0.5))); }
    },
    chart(ctx, w, h, c) {
      const X = 62, ns = Array.from({ length: 32 }, (_, i) => i + 1), worst = p.begin === 'back' ? 500 : 280, f = p.begin === 'back' ? (n) => (n * (n - 1)) / 2 : p.begin === 'nearly' ? (n) => 1.2 * n : (n) => (n * (n - 1)) / 4 + n * 0.9, g = (n) => (n < 2 ? 0 : n * Math.log2(n) * (p.begin === 'mixed' ? 0.95 : 0.55));
      const { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 3, xmin: 1, xmax: 32, ymin: 0, ymax: worst, series: [{ data: ns.map((n) => [n, Math.min(worst, f(n))]), color: c.warn, width: 2.6 }, { data: ns.map((n) => [n, g(n)]), color: c.accent, width: 2.8 }] }), n = +p.cards;
      for (const [list, color] of [[A, c.warn], [B, c.accent]]) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(mx(n), my(Math.min(worst, list.length - 1)), 5, 0, TAU); ctx.fill(); } label(ctx, `${worst}`, X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'one by one' : 'comparisons, one by one', X + 12, 24, { color: c.warn, size: 12 }); label(ctx, w < 520 ? 'pile by pile' : 'comparisons, pile by pile', X + 12, 41, { color: c.accent, size: 12 }); for (const q of [8, 16, 24]) label(ctx, `${q}`, mx(q), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '32 cards', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the cabinet ----------

/** The looks of a search that halves: each one [drawer opened, first and last drawer still possible afterwards]. */
export function halve(want, n = 1024) { let lo = 1, hi = n; const out = [[0, lo, hi]]; while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (want <= mid) hi = mid; else lo = mid + 1; out.push([mid, lo, hi]); } return out; }
function cabinet(s) {
  const { p, THREE } = s, { root, take, on } = own(s), N = 1024, C = 32, D = 0.128, X0 = 0, Y0 = 2.15; root.add(s.ground(0)); const W = C * D;
  take(s.box(W + 0.3, W + 0.3, 0.7, 'darkwood', { at: [X0, Y0, -0.4], r: 0.03 })); take(s.box(W + 0.5, 0.12, 0.9, 'darkwood', { at: [X0, 0.04, -0.4], r: 0.02 }));
  const cells = take(s.many(new THREE.BoxGeometry(D * 0.9, D * 0.9, 0.05), N, 'white', { rough: 0.6, cast: false })), on2 = s.tone('#f0b43c'), off = s.tone('#6b5140'), hit = s.tone('hot'), good = s.tone('good');
  const at = (i) => [X0 + (((i - 1) % C) - (C - 1) / 2) * D, Y0 + ((C - 1) / 2 - Math.floor((i - 1) / C)) * D, 0];
  const frame = take(s.group(s.ring(0.17, 0.02, 'hot', {}))), tag = s.label('', on(() => { const q = at(state[0] || 1); return p.looks > 0 && [q[0], q[1] + 0.16, 0.25]; }), { side: 'top', tone: 'hot' });
  s.label('1', on(() => { const q = at(1); return [q[0] - 0.2, q[1], 0]; }), { side: 'left' }); s.label('1,024', on(() => { const q = at(N); return [q[0] + 0.2, q[1], 0]; }), { side: 'right' });
  let list = halve(700), state = list[0], key = '', auto = -1, clock = 0; s.anchor('drawer', on(() => { const q = at(Math.round(p.who)); return [q[0], q[1], 0.1]; })); s.anchor('half', on(() => { const q = at(Math.round((state[1] + state[2]) / 2)); return [q[0], q[1], 0.1]; })); s.anchor('cabinet', on(() => [X0 - W / 2 + 0.4, Y0 + W / 2 - 0.3, 0.05]));
  return {
    root, stop() { auto = -1; }, run() { auto = 0; },
    update(dt) {
      if (auto >= 0) { auto += dt * 0.8; const q = Math.min(10, Math.floor(auto)); if (q !== p.looks) s.set('looks', q); if (q >= 10) auto = -1; }
      const want = Math.round(p.who), q = Math.round(p.looks), k = `${want}|${q}`; if (k !== key) { key = k; list = halve(want); state = list[Math.min(list.length - 1, q)]; const [mid, lo, hi] = state; for (let i = 1; i <= N; i++) { const live = i >= lo && i <= hi, [x, y, z] = at(i); cells.at(i - 1, x, y, live ? z : z - 0.03, 1).tint(i - 1, i === mid ? hit : i === want && lo === hi ? good : live ? on2 : off); } cells.show(N).done(); const m = at(mid || 1); frame.position.set(m[0], m[1], 0.06); frame.visible = q > 0; tag.set(mid ? (lo === hi && want === lo ? `${mid}, then only ${lo} is left` : `${mid}: ${want <= mid ? 'not higher' : 'higher'}`) : ''); }
      if ((clock -= dt) < 0) { clock = 0.12; const left = state[2] - state[1] + 1; s.read('a', left === 1 ? `one: drawer ${state[1]}` : `${fmt(left)} drawers`); s.read('b', `${q}`); s.read('c', `${fmt(want)} ${want === 1 ? 'look' : 'looks'} for this one`); s.read('d', '33 looks would be enough'); }
    },
    chart(ctx, w, h, c) {
      const X = 70, W2 = w - X - 24, cw = W2 / 11; for (let i = 0; i <= 10; i++) { const [, lo, hi] = list[Math.min(i, list.length - 1)], left = hi - lo + 1, bh = Math.max(2, (left / N) * (h - 54)), done = i <= Math.round(p.looks); ctx.globalAlpha = done ? 1 : 0.3; ctx.fillStyle = i === Math.round(p.looks) ? c.hot : c.accent; ctx.fillRect(X + i * cw + 3, h - 28 - bh, cw - 6, bh); label(ctx, `${left}`, X + (i + 0.5) * cw, h - 33 - bh, { color: c.ink, size: 11, align: 'center' }); ctx.globalAlpha = 1; label(ctx, `${i}`, X + (i + 0.5) * cw, h - 10, { color: c.muted, size: 11, align: 'center' }); }
      label(ctx, 'drawers', X - 10, 24, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'looks', X - 10, h - 10, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
