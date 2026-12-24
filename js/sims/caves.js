// Water under the ground. A net of fissures in limestone that the water widens (the widest ones win), a drop that hangs, loses
// its gas and leaves a trace of stone, and a valley cut open with rain, water table, river and a well.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, tree, house } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
/** A mesh whose corners are moved every frame. */
const live = (s, count, faces, colour, look) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('normal', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setIndex(faces); const m = s.mesh(g, colour, { side: 'double', ...look }); m.frustumCulled = false; m.done = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.at = (i, x, y, z) => g.attributes.position.setXYZ(i, x, y, z); return m; };
/** A wall seen from the front whose lower and upper edge are given by lists; it runs back to z1. Set with .edge(low, high). */
function slab(s, xs, z0, z1, colour, look) { const n = xs.length, f = []; for (let i = 0; i < n - 1; i++) { f.push(i, i + 1, n + i, i + 1, n + i + 1, n + i); const a = 2 * n + i, b = 3 * n + i; f.push(a, a + 1, b, a + 1, b + 1, b); } const m = live(s, 4 * n, f, colour, look); m.edge = (low, high) => { xs.forEach((x, i) => { const a = low(x, i), b = Math.max(a, high(x, i)); m.at(i, x, a, z0); m.at(n + i, x, b, z0); m.at(2 * n + i, x, b, z0); m.at(3 * n + i, x, b, z1); }); m.done(); return m; }; return m; }

export default {
  id: 'caves',
  label: 'A limestone hill sawn open: water trickles from the grass into fine cracks and widens some of them into passages that lead to a river',
  shadow: 7,
  views: {
    home: { from: [1.4, 3.8, 11.2], at: [0.5, 1.95, 0] },
    dig: { from: [1.4, 3.8, 11.2], at: [0.5, 1.95, 0] },
    passage: { from: [-1.4, 2.7, 5.4], at: [-1.3, 2.2, 0.8] },
    drip: { from: [0.9, 2.6, 9.4], at: [0.15, 2.15, 0] },
    drop: { from: [1.3, 3.75, 4.6], at: [0.72, 3.75, 0] },
    well: { from: [0.8, 4.1, 10.8], at: [0.25, 1.75, 0] },
    shaft: { from: [0.6, 2.6, 5.8], at: [0.2, 1.65, 0.6] },
    pores: { from: [-1.7, 2.8, 5.4], at: [-2.2, 2.15, 1.0] },
  },
  params: {
    mode: { label: 'Show', value: 'dig', options: [{ value: 'dig', label: 'How a cave forms' }, { value: 'drip', label: 'A stone from drops' }, { value: 'well', label: 'Where wells get their water' }] },
    years: { label: 'Years gone by', min: 0, max: 300, step: 3, value: 60, format: (v) => (v ? `${fmt(v)},000` : '0'), when: (p) => p.mode === 'dig' },
    soil: { label: 'Living soil on top', value: true, when: (p) => p.mode === 'dig' },
    cut: { label: 'The river cuts deeper', value: true, when: (p) => p.mode === 'dig' },
    time: { label: 'Years gone by', min: 0, max: 20000, step: 100, value: 6000, digits: 0, when: (p) => p.mode === 'drip' },
    drip: { label: 'Drops a minute', min: 1, max: 30, step: 1, value: 8, digits: 0, when: (p) => p.mode === 'drip' },
    fresh: { label: 'Fresh air gets into the cave', value: true, when: (p) => p.mode === 'drip' },
    rain: { label: 'Rain that seeps in', min: 0, max: 600, step: 20, value: 300, unit: 'mm a year', digits: 0, when: (p) => p.mode === 'well' },
    pump: { label: 'Pumped from the well', min: 0, max: 400, step: 10, value: 0, unit: 'm³ a day', digits: 0, when: (p) => p.mode === 'well' },
    ground: { label: 'The ground is', value: 'sand', options: [{ value: 'gravel', label: 'Gravel' }, { value: 'sand', label: 'Sand' }, { value: 'silt', label: 'Fine silt' }], when: (p) => p.mode === 'well' },
  },
  actions: { dig: { label: 'Let the water work', primary: true }, grow: 'Let it drip', again: 'Start again' },
  readouts: {
    a: { dig: 'Widest passage', drip: 'Stalactite, from above', well: 'Water in the well stands' },
    b: { dig: 'The river flows', drip: 'Stalagmite, from below', well: 'Water in the well is' },
    c: { dig: 'Upper passages', drip: 'A drop can leave behind', well: 'Water between the grains moves' },
    d: { dig: 'Limestone in each litre', drip: 'Since the start have fallen', well: 'The river' },
  },
  notes: {
    fissure: { title: 'A crack in the rock', text: 'Limestone is full of them. At first they are thinner than a hair, but water gets through.' },
    table: { title: 'The water table', text: 'Below this line every crack is full of water. It slopes down towards the river.' },
    river: { title: 'The river', text: 'The water from the hill comes out here, in springs near the bank.' },
    drop: { title: 'A hanging drop', text: 'While it hangs, gas escapes from it, as from an opened bottle. Then it can no longer keep all its stone.' },
    foot: { title: 'Where it lands', text: 'The drop still carries stone. What is left over builds the counterpart from below.' },
    well: { title: 'The well', text: 'A hole that reaches below the water table. Water seeps in from the sides until both stand level.' },
    grains: { title: 'Between the grains', text: 'No lake and no underground river: the water fills the gaps between grains of sand.' },
  },
  anchors: ['upper', 'grass', 'tip', 'air', 'tableWell', 'riverWell'],
  chart: { height: 146, label: 'How wide the passages are, how both stones grow towards each other, or the height of the water in the well over time' },

  build(s) {
    const { p } = s, scenes = { dig: hill(s), drip: stone(s), well: valley(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        dig() { go('dig'); s.set('years', 0); scenes.dig.run(); }, grow() { go('drip'); s.set('time', 0); scenes.drip.run(); },
        again() { for (const [k, v] of Object.entries({ years: 60, soil: true, cut: true, time: 6000, drip: 8, fresh: true, rain: 300, pump: 0, ground: 'sand' })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a cave forms ----------

const NX = 15, NY = 8, STEPS = 100;
/**
 * A net of fissures in limestone. In each step the flow through all cracks below the water table is worked out (as in a net of
 * pipes), then every crack is widened by the stone that its water can still dissolve. Wide cracks carry more and so grow faster.
 * Returns the cracks and what they looked like after each step.
 */
export function carve(acid, cut) {
  let q = 3; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, E = [], N = NX * NY; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i; if (i < NX - 1 && r() > 0.16) E.push({ a: n, b: n + 1, r: 0.6 + 0.8 * r() ** 1.5 }); if (j < NY - 1 && r() > 0.3) E.push({ a: n, b: n + NX, r: 0.6 + 0.8 * r() ** 1.5 }); }
  const around = Array.from({ length: N }, () => []), h = new Float64Array(N), hist = []; E.forEach((e, k) => { around[e.a].push(k); around[e.b].push(k); });
  for (let s = 0; s <= STEPS; s++) {
    const river = !cut || s < 45 ? 1.6 : s < 60 ? 1.6 + ((s - 45) / 15) * 3.6 : 5.2, table = (i) => river - (1 - i / (NX - 1)) * 1.1, wet = (n) => Math.floor(n / NX) >= table(n % NX) - 0.01, out = (n) => n % NX === NX - 1 && Math.abs(Math.floor(n / NX) - Math.ceil(river)) < 1, src = (n) => n % NX < 9 && Math.floor(n / NX) === Math.ceil(table(n % NX) - 0.01);
    const g = E.map((e) => (wet(e.a) && wet(e.b) ? e.r ** 3 : 0)); for (let n = 0; n < N; n++) h[n] = out(n) ? 0 : src(n) ? 1 - 0.05 * (n % NX) : h[n];
    for (let it = 0; it < 400; it++) { let worst = 0; for (let n = 0; n < N; n++) { if (out(n) || src(n) || !wet(n)) continue; let a = 0, b = 0; for (const k of around[n]) { a += g[k] * h[E[k].a === n ? E[k].b : E[k].a]; b += g[k]; } if (b > 0) { const v = a / b; worst = Math.max(worst, Math.abs(v - h[n])); h[n] += 1.6 * (v - h[n]); } } if (worst < 1e-6) break; }
    const Q = E.map((e, k) => g[k] * (h[e.a] - h[e.b])), into = new Float64Array(N), lime = new Float64Array(N), wide = new Float64Array(E.length);
    for (const n of [...Array(N).keys()].filter(wet).sort((x, y) => h[y] - h[x])) { const full = src(n) || !into[n] ? 0 : lime[n] / into[n]; for (const k of around[n]) { const f = E[k].a === n ? Q[k] : -Q[k]; if (f <= 0) continue; const m = E[k].a === n ? E[k].b : E[k].a, left = (1 - full) * Math.exp((-0.01 * E[k].r) / Math.max(f, 1e-9)); wide[k] = (acid * f * (1 - full - left)) / E[k].r; into[m] += f; lime[m] += f * (1 - left); } }
    hist.push({ river, r: E.map((e) => e.r), Q, wet: E.map((e) => wet(e.a) && wet(e.b)) }); E.forEach((e, k) => { e.r += Math.min(0.35, wide[k] * 6 + (Q[k] ? acid * 0.0015 : 0)); });
  }
  return { E, hist };
}
/** Width of a passage in metres. At the start it is a crack of less than a millimetre. */
const metres = (r) => Math.max(0.0008, (r - 1.42) * 1.1);

function hill(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Z = 1.0, X = (i) => -3.6 + i * 0.47, Y = (j) => 3.02 - j * 0.34, rand = s.rng(6), spot = Array.from({ length: NX * NY }, (_, n) => [X(n % NX) + (n % NX && n % NX < NX - 1 ? rand.range(-0.1, 0.1) : 0), Y(Math.floor(n / NX)) + rand.range(-0.07, 0.07)]); root.add(s.ground(0));
  take(s.box(7.0, 3.05, 2 * Z, '#d9cfb4', { at: [-0.45, 1.6, -0.02], tex: 'stone', r: 0.02 })); for (let j = 0; j < 5; j++) take(s.box(7.01, 0.018, 2 * Z + 0.01, '#b8ab8a', { at: [-0.45, 0.45 + j * 0.62, -0.02], r: 0, cast: false })); const turf = take(s.box(7.0, 0.16, 2 * Z, 'soil', { at: [-0.45, 3.2, -0.02], r: 0.02 })), grass = take(s.box(7.04, 0.07, 2 * Z + 0.04, 'grass', { at: [-0.45, 3.31, -0.02], r: 0.02 }));
  const plants = [[-3.2, -0.5, 1.1], [-1.7, -0.6, 0.9], [0.6, -0.4, 1.2], [2.0, -0.6, 0.8]].map(([x, z, h], i) => take(tree(s, { h, seed: i + 1 }), x, 3.34, z)); take(s.box(9.0, 0.09, 2 * Z + 0.3, 'darkwood', { at: [0.45, 0.045, 0] }));
  // The valley on the right: the river cuts down into it.
  const bed = take(s.box(1.15, 1, 2 * Z, '#c9bd9c', { r: 0.02, tex: 'stone' })), stream = take(s.box(1.15, 0.12, 2 * Z - 0.02, 'water', { rough: 0.1, opacity: 0.9, r: 0.02 })), bank = take(s.box(0.6, 3.05, 2 * Z, '#d9cfb4', { at: [4.5, 1.6, -0.02], tex: 'stone', r: 0.02 })); void bank; take(s.box(0.64, 0.2, 2 * Z + 0.04, 'grass', { at: [4.5, 3.22, -0.02], r: 0.02 }));
  const M = 230, tubes = take(s.many(new THREE.CylinderGeometry(1, 1, 1, 12), M, '#33281f', { rough: 0.9, cast: false })), knots = take(s.many('ball', NX * NY, '#33281f', { r: 1, cast: false })), dry = s.tone('#33281f'), blue = s.tone('#2f7fa8'), crack = s.tone('#8d8168'), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), Q4 = new THREE.Quaternion(), line = s.rope(24, 'cold', { r: 0.02, plain: true, cast: false }); take(line.bodies.mesh); take(line.joints.mesh);
  const DROPS = 110, drops = take(s.many('ball', DROPS, '#58b4dc', { r: 0.045, cast: false })), move = Array.from({ length: DROPS }, (_, i) => ({ x: rand.range(-3.6, 0.4), y: 3.3 + 3 * rand(), k: -1, u: 0, dir: 1, i })); const cache = new Map(), get = () => { const k = `${p.soil}|${p.cut}`; if (!cache.has(k)) cache.set(k, carve(p.soil ? 1 : 0.13, p.cut)); return cache.get(k); };
  let auto = -1, key = '', now = null, clock = 0, E = [], widest = 0, high = 0; const riverY = () => Y(now?.river ?? 1.6), tableY = (x) => Y((now?.river ?? 1.6) - (1 - clamp((x + 3.6) / 6.58, 0, 1)) * 1.1);
  s.anchor('fissure', on(() => [spot[4][0], spot[4][1] - 0.15, Z + 0.03])); s.anchor('table', on(() => [1.9, tableY(1.9), Z + 0.05])); s.anchor('river', on(() => [3.62, riverY() + 0.06, 0.8])); s.anchor('grass', on(() => [-2.4, 3.36, 0.6])); s.anchor('upper', on(() => { const n = NX + 3; return [spot[n][0], spot[n][1], Z + 0.15]; })); s.label('water table', on(() => [2.95, tableY(2.95) + 0.03, Z]), { side: 'top', tone: 'cold' });
  const paint = () => {
    const run = get(); E = run.E; now = run.hist[clamp(Math.round((p.years / 300) * STEPS), 0, STEPS)]; widest = 0; high = 0; const big = new Float64Array(NX * NY), wetAt = new Uint8Array(NX * NY);
    E.forEach((e, k) => { const r = now.r[k], w = Math.max(0.012, Math.min(0.17, (r - 1.35) * 0.055)), A = spot[e.a], B = spot[e.b]; widest = Math.max(widest, metres(r)); if (e.a < 3 * NX && !now.wet[k]) high = Math.max(high, metres(r)); for (const n of [e.a, e.b]) { if (w > big[n]) big[n] = w; if (now.wet[k]) wetAt[n] = 1; } d.set(B[0] - A[0], B[1] - A[1], 0); const len = d.length(); Q4.setFromUnitVectors(up, d.divideScalar(len)); tubes.turn(k, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Z, [w, len, w], Q4).tint(k, w < 0.02 ? (now.wet[k] ? blue : crack) : now.wet[k] ? blue : dry); }); tubes.show(E.length).done();
    spot.forEach(([x, y], n) => { if (big[n] > 0.02) knots.at(n, x, y, Z, big[n]).tint(n, wetAt[n] ? blue : dry); else knots.hide(n); }); knots.done(); line.set(Array.from({ length: 22 }, (_, i) => { const x = -3.9 + (i / 21) * 6.95; return [x, tableY(x), Z + 0.03]; }));
    const y = riverY(); bed.scale.y = Math.max(0.05, y - 0.16); bed.position.set(3.62, 0.09 + bed.scale.y / 2, -0.02); stream.position.set(3.62, y, -0.02); turf.visible = grass.visible = p.soil; for (const q of plants) q.visible = p.soil;
  };
  return {
    root, start() { auto = -1; key = ''; }, run() { auto = 0; },
    update(dt) {
      if (auto >= 0) { auto += dt * 24; const v = Math.min(300, Math.floor(auto / 3) * 3); if (v !== p.years) s.set('years', v); if (auto >= 300) auto = -1; } const k = `${p.years}|${p.soil}|${p.cut}`; if (k !== key) { key = k; paint(); }
      // Rain falls, trickles down to the water table and then follows the flow through the cracks to the river.
      for (const m of move) { if (m.k < 0) { const inRock = m.y < 3.25; m.y -= dt * (inRock ? 0.7 : 3.4); if (inRock) m.x += Math.sin(m.y * 9 + m.i) * dt * 0.12; if (m.y <= tableY(m.x)) { let best = -1, near = 9; E.forEach((e, i) => { if (!now.wet[i] || Math.abs(now.Q[i]) < 1e-5) return; const A = spot[now.Q[i] > 0 ? e.a : e.b], q = Math.abs(A[0] - m.x) + 1.5 * Math.abs(A[1] - m.y) - Math.min(0.4, Math.abs(now.Q[i])); if (q < near) { near = q; best = i; } }); if (best < 0) { m.y = 5.5; continue; } m.k = best; m.dir = now.Q[best] > 0 ? 1 : -1; m.u = 0; } else { drops.at(m.i, m.x, m.y, Z + 0.03, inRock ? 0.8 : 1); continue; } }
        const e = E[m.k]; if (!now.wet[m.k]) { m.k = -1; m.y = tableY(m.x) + 0.3; continue; } m.u += dt * (0.7 + 1.6 * Math.min(1, now.r[m.k] / 4)) / 0.47; const A = spot[m.dir > 0 ? e.a : e.b], B = spot[m.dir > 0 ? e.b : e.a], end = m.dir > 0 ? e.b : e.a; m.x = lerp(A[0], B[0], Math.min(1, m.u)); m.y = lerp(A[1], B[1], Math.min(1, m.u)); drops.at(m.i, m.x, m.y, Z + 0.06 + Math.min(0.17, (now.r[m.k] - 1.35) * 0.055), 1);
        if (m.u >= 1) { let sum = 0; const next = []; E.forEach((q, i) => { const f = q.a === end ? now.Q[i] : q.b === end ? -now.Q[i] : 0; if (f > 1e-6) { sum += f; next.push([i, f, q.a === end ? 1 : -1]); } }); if (!next.length) { m.k = -1; m.x = rand.range(-3.6, 0.4); m.y = 3.4 + 2.5 * rand(); continue; } let pick = rand() * sum; const n = next.find(([, f]) => (pick -= f) <= 0) || next[0]; m.k = n[0]; m.dir = n[2]; m.u = 0; } } drops.done();
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', widest < 0.01 ? 'a crack, thinner than a millimetre' : widest < 1 ? `about ${fmt(100 * widest)} centimetres` : `about ${fmt(widest, 1)} metres`); s.read('b', `${fmt((3.34 - riverY()) * 15)} metres below the grass`); const drained = p.cut && p.years > 170; s.read('c', high > 0.5 ? 'dry: now one could walk in' : drained ? 'dry, but still narrow' : 'full of water'); s.read('d', p.soil ? 'up to about 400 milligrams' : 'only about 50 milligrams'); }
    },
    chart(ctx, w, h, c) {
      const X2 = 62, run = get(), top = 4, top2 = (f) => run.hist.map((q, i) => [i * 3, run.E.reduce((a, e, k) => (f(e) ? Math.max(a, metres(q.r[k])) : a), 0)]), hi = top2((e) => e.a < 3 * NX && e.b < 3 * NX), lo = top2((e) => e.a >= 4 * NX), m = plot(ctx, { x: X2, y: 12, w: w - X2 - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 300, ymin: 0, ymax: top, series: [{ data: hi, color: c.accent, width: 2.8 }, { data: lo, color: c.cold, width: 2.8 }] });
      ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.mx(p.years), 12); ctx.lineTo(m.mx(p.years), m.my(0)); ctx.stroke(); for (const v of [0, 2, 4]) label(ctx, `${v} m`, X2 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 100, 200]) label(ctx, v ? `${v},000` : '0', m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'years' : '300,000 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'upper passages', X2 + 10, 25, { color: c.accent, size: 12 }); label(ctx, 'lower passages', X2 + 10, 41, { color: c.cold, size: 12 });
    },
  };
}

// ---------- the dripstone ----------

const ROOM = 3, SC = 1.33, DROP = 0.083; // height of the chamber in metres, units for a metre, cm³ of a drop
/** Metres a year at the tip: about a centimetre in a century at 40 cm³ of water an hour; more water helps only a little. */
const speed = (p) => (p.fresh ? 0.0001 * Math.cbrt(p.drip / 8) : 0);
/** Lengths in metres of the stone from above and from below, and the year in which they meet. */
export function stones(p, t = p.time) { const v = speed(p), meetAt = v ? ROOM / (1.75 * v) : Infinity, k = Math.min(t, meetAt); return { hang: v * k, stand: 0.75 * v * k, meetAt }; }
/** Radius of a stalactite `z` metres above its tip: a straw as wide as a drop, then the ideal shape of Short and others, r ∝ z^¾. */
const girth = (z) => Math.max(0.0028, 0.05 * z ** 0.75);

function stone(s) {
  const { p, THREE } = s, { root, take, on } = own(s), FLOOR = 0.35, TOP = FLOOR + ROOM * SC, AX = 0.62, rand = s.rng(9); root.add(s.ground(0));
  // A chamber: floor, roof and back wall of rough limestone.
  const rough = (w, h, d, at, seed, amp) => { const g = new THREE.BoxGeometry(w, h, d, 30, 8, 18), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), n = Math.sin(x * 2.1 + seed) * Math.cos(z * 2.7 + seed * 2) + 0.5 * Math.sin(x * 5.3 + z * 4.1 + y * 3 + seed); q.setXYZ(i, x + amp * 0.3 * n, y + amp * n, z + amp * 0.4 * n); } g.computeVertexNormals(); return take(s.mesh(g, '#e2d5ba', { tex: 'rock', at })); }; rough(7.6, 0.5, 3.6, [0, 0.14, -0.3], 1, 0.05); rough(7.6, 0.6, 3.6, [0, TOP + 0.32, -0.3], 4, 0.05); rough(7.6, ROOM * SC + 0.6, 0.5, [0, FLOOR + (ROOM * SC) / 2, -2.0], 7, 0.12); take(s.box(7.8, 0.12, 3.9, 'darkwood', { at: [0, 0.0, -0.3] }));
  for (let i = 0; i < 16; i++) { const x = rand.range(-3.4, 3.4), l = rand.range(0.15, 0.8); if (Math.abs(x - AX) < 0.6) continue; take(s.lathe([[0.004, -l], [0.02, -l * 0.8], [0.05, -l * 0.4], [0.09, 0], [0.14, 0.08]], '#d8c8a6', { rough: 0.5 }), x, TOP + 0.03, rand.range(-1.6, -0.6)); }
  const who = person(s, { h: 1.7 * SC, shirt: 'orange', trousers: '#3f4a5e', sleeves: 'long' }); take(who, -1.75, FLOOR + 0.04, 0.35); who.rotation.y = 0.85; who.pose({ lArm: [-0.15, 0, 0.12], rArm: [-0.5, 0, -0.1], rFore: [-0.6, 0, 0] }); { const cap = s.group(s.ball(0.125 * SC, 'red', { rough: 0.4 }), s.cyl(0.03, 0.05, 'sun', { rot: [Math.PI / 2, 0, 0], at: [0, 0.02, 0.17], glow: 0.7 })); cap.children[0].scale.set(1, 0.72, 1.12); cap.position.set(0, 0.185, 0.01); cap.scale.setScalar(1 / (SC * 1.0)); who.joints.head.add(cap); }
  const K = 34, SEG = 28, faces = (() => { const f = []; for (let i = 0; i < K; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + ((j + 1) % SEG); f.push(a, b, a + SEG, b, b + SEG, a + SEG); } return f; })(), hang = take(live(s, (K + 1) * SEG, faces, '#e6d6b4', { rough: 0.35 })), stand = take(live(s, (K + 1) * SEG, faces, '#e6d6b4', { rough: 0.35 })); hang.position.set(AX, 0, 0); stand.position.set(AX, 0, 0);
  const bead = take(s.ball(0.075, 'water', { opacity: 0.85, rough: 0.05 })), fall = take(s.ball(0.065, 'water', { opacity: 0.95, rough: 0.05 })), gas = take(s.many('ball', 90, 'white', { r: 0.036, cast: false })), bits = Array.from({ length: 30 }, (_, i) => ({ u: rand(), a: rand() * TAU, v: rand.range(0.5, 1), low: i % 3 === 0 })), carbon = s.tone('#3a3a3c'), oxygen = s.tone('#e0301e'), ring = take(s.ring(1, 0.02, 'water', { rot: [Math.PI / 2, 0, 0], cast: false })); ring.material = ring.material.clone(); ring.material.transparent = true;
  s.label('carbon dioxide escapes', on(() => p.fresh && [AX + 0.42, tipY + 0.16, 0.2]), { side: 'right' });
  let auto = -1, key = '', tipY = TOP - 0.8, footY = FLOOR, met = false, clock = 0, wait = 0, dropY = -1, splash = 0, now = stones(p); s.anchor('drop', on(() => !met && [AX, tipY - 0.03, 0.05])); s.anchor('tip', on(() => [AX + 0.03, Math.min(TOP - 0.1, tipY + 0.4), 0.05])); s.anchor('foot', on(() => [AX + 0.06, footY + 0.02, 0.1])); s.anchor('air', on(() => [AX + 0.3, tipY - 0.05, 0.25])); s.keepClear(on(() => [AX - 0.5, tipY + 0.5, 0]), on(() => [AX + 0.5, tipY - 0.5, 0]));
  const shape = () => {
    now = stones(p); met = p.time >= now.meetAt; const L = now.hang, H = now.stand, late = met ? 0.05 * Math.min(1, (p.time - now.meetAt) / 6000) : 0; tipY = TOP - L * SC; footY = FLOOR + 0.05 + H * SC;
    // Drawn 1.6 times as thick as in reality, or the young ones would be hard to see.
    for (let i = 0; i <= K; i++) { const u = (i / K) ** 1.6, z = u * (L + 0.05), r = 1.6 * (girth(Math.min(z, L)) + late) * SC; for (let j = 0; j < SEG; j++) { const a = (j / SEG) * TAU, k = 1 + 0.05 * Math.sin(3 * a + z * 9); hang.at(i * SEG + j, Math.cos(a) * r * k, tipY + z * SC, Math.sin(a) * r * k); } } hang.done();
    const wide = 0.14 * Math.sqrt(p.drip / 8) * Math.min(1, 0.25 + H * 6) + late; for (let i = 0; i <= K; i++) { const u = i / K, y = lerp(FLOOR - 0.08, footY, Math.min(1, u * 1.25)), top = clamp((footY - y) / (wide * SC * 1.1 + 0.001), 0, 1), r = (u > 0.8 ? (1 - u) / 0.2 : 1) * wide * SC * (0.55 + 0.45 * top) + (1 - u) ** 3 * 0.1 * wide * SC; for (let j = 0; j < SEG; j++) { const a = (j / SEG) * TAU, k = 1 + 0.04 * Math.sin(4 * a + y * 7); stand.at(i * SEG + j, Math.cos(a) * r * k, y, Math.sin(a) * r * k); } } stand.done(); stand.visible = H > 0.001;
  };
  return {
    root, start() { auto = -1; key = ''; }, run() { auto = 0; },
    update(dt, t) {
      if (auto >= 0) { auto += dt * 1500; const v = Math.min(20000, Math.floor(auto / 100) * 100); if (v !== p.time) s.set('time', v); if (auto >= 20000) auto = -1; } const k = `${p.time}|${p.drip}|${p.fresh}`; if (k !== key) { key = k; shape(); }
      // Drops fall in real time.
      wait += dt * (p.drip / 60); const fill = clamp(wait, 0, 1); bead.visible = !met; bead.position.set(AX, tipY - 0.02 - 0.035 * fill, 0); bead.scale.set(0.55 + 0.45 * fill, 0.6 + 0.6 * fill, 0.55 + 0.45 * fill); if (wait >= 1) { wait = 0; if (!met) { dropY = tipY - 0.06; splash = 0; fall.userData.v = 0; } } if (dropY > 0) { fall.userData.v += 9.81 * SC * dt; dropY -= fall.userData.v * dt; if (dropY <= footY) { dropY = -1; splash = 0.01; } } fall.visible = dropY > 0; fall.position.set(AX, Math.max(dropY, 0), 0); if (splash > 0) { splash += dt; if (splash > 0.8) splash = 0; } ring.visible = splash > 0; ring.position.set(AX, footY + 0.015, 0); ring.scale.setScalar(0.04 + 0.35 * splash); ring.material.opacity = clamp(0.8 - splash, 0, 1);
      bits.forEach((b, i) => { b.u = (b.u + dt * 0.16 * b.v) % 1; const shown = p.fresh && !(met && !b.low), y0 = b.low ? footY : tipY, r0 = 0.06 + 0.62 * b.u, x = AX + Math.cos(b.a + b.u) * r0, y = y0 + (b.low ? 0.05 + 0.55 * b.u : -0.02 + 0.28 * b.u), z = Math.sin(b.a + b.u) * r0 * 0.7, tilt = b.a + t * 0.8 * b.v; for (let q = 0; q < 3; q++) { if (!shown) { gas.hide(3 * i + q); continue; } const o = (q - 1) * 0.052; gas.at(3 * i + q, x + Math.cos(tilt) * o, y + Math.sin(tilt) * o, z, (q === 1 ? 1 : 0.92) * (1 - 0.5 * b.u)).tint(3 * i + q, q === 1 ? carbon : oxygen); } }); gas.done();
      if ((clock -= dt) < 0) { clock = 0.12; const cm = (v) => (v < 0.0005 ? 'nothing yet' : v < 1 ? `${fmt(100 * v, v < 0.1 ? 1 : 0)} centimetres` : `${fmt(v, 2)} metres`); s.read('a', met ? 'grown together: a column' : cm(now.hang)); s.read('b', met ? 'grown together: a column' : cm(now.stand)); s.read('c', p.fresh ? 'at most 30 millionths of a gram' : 'nothing, the gas stays in it'); const n = p.time * 525960 * p.drip; s.read('d', n ? (n >= 1e9 ? `${fmt(n / 1e9, 1)} thousand million drops` : `${fmt(n / 1e6)} million drops`) : 'no drops yet'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, ts = Array.from({ length: 81 }, (_, i) => i * 250), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 3, xmin: 0, xmax: 20000, ymin: 0, ymax: ROOM, series: [{ data: ts.map((t) => [t, ROOM - stones(p, t).hang]), color: c.accent, width: 2.8 }, { data: ts.map((t) => [t, stones(p, t).stand]), color: c.cold, width: 2.8 }] }); for (const [v, color] of [[ROOM - now.hang, c.accent], [now.stand, c.cold]]) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(m.mx(p.time), m.my(v), 4.5, 0, TAU); ctx.fill(); }
      label(ctx, 'roof', X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'floor', X - 8, m.my(0) + 3, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 5000, 10000]) label(ctx, fmt(v), m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'years' : '20,000 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the well ----------

// A strip of ground 1,000 metres long and 200 wide, seen from the side: hilltop on the left, river on the right. The water table
// follows from rain, river, pump and how easily the ground lets water through (metres a day).
const LONG = 1000, BROAD = 200, CELLS = 47, DX = 20, LEAK = { gravel: 60, sand: 10, silt: 1.2 }, PORES = { gravel: 0.22, sand: 0.2, silt: 0.08 }, STREAM = 20, WELL = 24;
/** Height of the ground above the clay in metres, at x metres from the hilltop. */
const land = (x) => 21 + 13 * (0.5 + 0.5 * Math.cos((Math.PI * Math.min(x, 940)) / 940)) - (x > 940 ? ((x - 940) / 60) * 3 : 0);
const BOTTOM = 16; // the well ends 16 metres above the clay
export function aquifer() {
  const h = Float64Array.from({ length: CELLS }, () => STREAM + 1), b = { h, day: 0, spring: 0, got: 1 };
  b.step = (p, days) => { const K = LEAK[p.ground], S = PORES[p.ground], n = Math.max(1, Math.ceil(days / ((0.2 * S * DX * DX) / (K * 36)))), dt = days / n; for (let q = 0; q < n; q++) { let spring = 0; const flow = new Float64Array(CELLS + 1); for (let i = 1; i < CELLS; i++) flow[i] = ((K * (h[i - 1] + h[i])) / 2) * ((h[i - 1] - h[i]) / DX); flow[CELLS] = ((K * (h[CELLS - 1] + STREAM)) / 2) * ((h[CELLS - 1] - STREAM) / (DX / 2)); b.got = clamp((h[WELL] - BOTTOM) / 1.2, 0, 1); for (let i = 0; i < CELLS; i++) { let v = (p.rain / 365000) * DX + flow[i] - flow[i + 1]; if (i === WELL) v -= (p.pump / BROAD) * b.got; h[i] = Math.max(1, h[i] + (v * dt) / (S * DX)); const top = land((i + 0.5) * DX); if (h[i] > top) { spring += ((h[i] - top) * S * DX) / dt; h[i] = top; } } b.out = flow[CELLS]; b.spring = spring; } b.day += days; };
  b.speed = (p) => { const i = WELL + 6, g = Math.abs(h[i] - h[i + 1]) / DX; return (LEAK[p.ground] * g) / (PORES[p.ground] + 0.08); };
  b.settle = (p) => { for (let i = 0; i < 400; i++) b.step(p, 30); b.day = 0; return b; };
  return b;
}

function valley(s) {
  const { p, THREE } = s, { root, take, on } = own(s), X = (m) => -3.9 + (m / LONG) * 7.8, V = 0.088, Y0 = 0.42, Y = (m) => Y0 + m * V, Z0 = 1.15, Z1 = -1.15, xs = Array.from({ length: 79 }, (_, i) => -3.9 + i * 0.1), mOf = (x) => ((x + 3.9) / 7.8) * LONG; root.add(s.ground(0)); take(s.box(8.2, 0.12, 2.6, 'darkwood', { at: [0, 0.06, 0] })); take(s.box(7.8, 0.3, 2.3, '#7d8791', { at: [0, 0.27, 0], r: 0.01 }));
  const sand = take(slab(s, xs, Z0, Z1, '#ffffff', { rough: 0.95, tex: 'sand' })); sand.material = sand.material.clone(); sand.edge(() => Y0, (x) => Y(land(mOf(x)))); const turf = take(slab(s, xs, Z0 + 0.012, Z1 - 0.01, 'grass', { rough: 0.95 })); turf.edge((x) => Y(land(mOf(x))) - 0.07, (x) => Y(land(mOf(x))) + 0.03); const wet = take(slab(s, xs, Z0 + 0.008, Z0 + 0.007, '#1c86cc', { opacity: 0.55, rough: 0.3, cast: false })), top = s.rope(80, 'cold', { r: 0.02, plain: true, cast: false }); take(top.bodies.mesh); take(top.joints.mesh);
  take(s.box(0.62, 0.05, 2.28, 'water', { at: [X(972), Y(STREAM), 0], rough: 0.08, opacity: 0.92, r: 0 })); for (const [m, z, h, i] of [[60, -0.4, 0.9, 1], [170, 0.3, 0.7, 2], [300, -0.7, 1.0, 3], [760, -0.5, 0.75, 4]]) take(tree(s, { h, seed: i }), X(m), Y(land(m)), z); const home = take(house(s, { h: 0.75 })); home.position.set(X(600), Y(land(600)), -0.45);
  // The shaft is cut open towards the reader.
  const WX = X((WELL + 0.5) * DX), gy = Y(land((WELL + 0.5) * DX)), by = Y(BOTTOM); take(s.box(0.36, gy - by, 0.03, '#2f2a26', { at: [WX, (gy + by) / 2, Z0 + 0.012], r: 0, cast: false })); for (const k of [-1, 1]) take(s.box(0.05, gy - by + 0.02, 0.09, 'bricks', { at: [WX + k * 0.2, (gy + by) / 2, Z0 + 0.03], r: 0 })); const col = take(s.box(0.34, 1, 0.05, '#4aa8d8', { rough: 0.1, r: 0, cast: false })); take(s.cyl(0.3, 0.26, 'bricks', { at: [WX, gy + 0.12, Z0 - 0.3], open: true, side: 'double' })); for (const k of [-1, 1]) take(s.box(0.05, 0.75, 0.05, 'darkwood', { at: [WX + k * 0.3, gy + 0.36, Z0 - 0.3] })); take(s.cone(0.46, 0.26, 'tiles', { at: [WX, gy + 0.85, Z0 - 0.3], seg: 4, rot: [0, Math.PI / 4, 0] })); const hose = take(s.tube([[WX, by + 0.25, Z0 + 0.05], [WX, gy + 0.3, Z0 + 0.05], [WX + 0.3, gy + 0.52, Z0 - 0.1], [WX + 0.62, gy + 0.32, Z0 - 0.2]], 0.026, 'steel')), jet = take(s.many('ball', 24, '#58b4dc', { r: 0.035, cast: false }));
  // A lens on the ground: grains, with water between them below the water table.
  const LX = -2.6, LY = 2.2, LR = 0.62; take(s.cyl(LR + 0.07, 0.08, 'steel', { rot: [Math.PI / 2, 0, 0], at: [LX, LY, Z0 + 0.16] })); take(s.cyl(LR, 0.09, '#efe6cd', { rot: [Math.PI / 2, 0, 0], at: [LX, LY, Z0 + 0.165] })); const pool = take(live(s, 42, (() => { const f = []; for (let i = 0; i < 20; i++) f.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); return f; })(), '#4aa8d8', { plain: true, cast: false })), grit = take(s.many('ball', 60, 'sand', { r: 1, cast: false })), rand = s.rng(14), pebble = []; for (let tries = 0; pebble.length < 60 && tries < 6000; tries++) { const x = rand.range(-LR, LR), y = rand.range(-LR, LR), r = rand.range(0.05, 0.115); if (Math.hypot(x, y) + r > LR - 0.01 || pebble.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] + r + 0.012)) continue; pebble.push([x, y, r]); } const look = ['#d9b877', '#c9a25f', '#e3cd9c', '#b98f58'].map((c) => s.tone(c)); pebble.forEach(([x, y, r], i) => grit.at(i, LX + x, LY + y, Z0 + 0.225, r).tint(i, look[i % 4])); grit.show(pebble.length).done();
  const rains = take(s.many('ball', 120, '#58b4dc', { r: 0.03, cast: false })), R = Array.from({ length: 120 }, (_, i) => ({ x: rand.range(-3.85, 3.3), y: rand.range(1, 5), i })), flows = take(s.many('ball', 70, '#dff3fb', { r: 0.03, cast: false })), F = Array.from({ length: 70 }, () => ({ m: rand() * LONG, u: rand.range(0.12, 0.9) })), tint = { gravel: s.tone('#b9ac97'), sand: s.tone('#e0c68c'), silt: s.tone('#a88f72') };
  const water = aquifer().settle(p), hAt = (m) => { if (m > 930) return lerp(water.h[CELLS - 1], STREAM, clamp((m - 930) / 10, 0, 1)); const q = clamp(m / DX - 0.5, 0, CELLS - 1.001), i = Math.floor(q); return lerp(water.h[i], water.h[i + 1], q - i); }; let clock = 0, hist = [], key = ''; s.label('water table', on(() => [X(330), Y(hAt(330)) + 0.03, Z0]), { side: 'top', tone: 'cold' }); s.label('clay', on(() => [-3.1, 0.27, Z0 + 0.02]), { side: 'center', plain: true });
  s.keepClear(on(() => [LX - LR, LY + LR, Z0 + 0.2]), on(() => [LX + LR, LY - LR, Z0 + 0.2]));
  s.anchor('well', on(() => [WX, Y(Math.max(BOTTOM + 0.6, water.h[WELL])) + 0.05, Z0 + 0.08])); s.anchor('grains', on(() => [LX + 0.2, LY - 0.3, Z0 + 0.3])); s.anchor('tableWell', on(() => [X(660), Y(hAt(660)), Z0 + 0.02])); s.anchor('riverWell', on(() => [X(972), Y(STREAM) + 0.05, 0.9]));
  return {
    root, start() { water.h.fill(STREAM + 1); water.settle(p); hist = []; },
    update(dt, t) {
      // One second in the lab is about fifty days.
      water.step(p, dt * 50); const k = p.ground; if (k !== key) { key = k; sand.material.color.copy(tint[k]); const size = { gravel: 1, sand: 0.86, silt: 0.72 }[k]; pebble.forEach(([x, y, r], i) => grit.at(i, LX + x, LY + y, Z0 + 0.225, r * size)); grit.done(); }
      wet.edge(() => Y0, (x) => Math.min(Y(hAt(mOf(x))), Y(land(mOf(x))) - 0.0)); top.set(xs.filter((x) => mOf(x) < 942).map((x) => [x, Y(hAt(mOf(x))), Z0 + 0.02])); const lvl = Math.max(0, water.h[WELL] - BOTTOM); col.visible = lvl > 0.05; col.scale.y = Math.max(0.01, lvl * V); col.position.set(WX, by + (lvl * V) / 2, Z0 + 0.04);
      const mid = clamp((Y(hAt(mOf(LX))) - LY) * 1.0, -LR, LR); for (let i = 0; i <= 20; i++) { const x = lerp(-1, 1, i / 20) * LR * 0.995, low = -Math.sqrt(Math.max(0, LR * LR * 0.99 - x * x)); pool.at(2 * i, LX + x, LY + low, Z0 + 0.213); pool.at(2 * i + 1, LX + x, LY + clamp(mid, low, -low), Z0 + 0.213); } pool.done();
      const n = Math.round(p.rain / 5); R.forEach((q) => { const m = mOf(q.x), g = Y(land(m)); q.y -= dt * (q.y > g ? 2.8 : 0.45); if (q.y < Y(hAt(m))) { q.y = 4.4 + rand() * 1.2; q.x = rand.range(-3.85, 3.3); } if (q.i >= n) rains.hide(q.i); else rains.at(q.i, q.x, q.y, q.y > g ? 0.2 + 0.9 * Math.sin(q.i) : Z0 + 0.03, q.y > g ? 1 : 0.8); }); rains.done();
      F.forEach((q, i) => { const a = Math.min(CELLS - 2, Math.floor(q.m / DX)), slope = (water.h[a] - water.h[a + 1]) / DX; q.m += clamp(slope * LEAK[p.ground] * 900, -160, 160) * dt; const nearWell = Math.abs(q.m - (WELL + 0.5) * DX) < 12 && p.pump > 0 && water.got > 0.05; if (q.m > 945 || q.m < 0 || nearWell) { q.m = rand() * 930; q.u = rand.range(0.12, 0.9); } flows.at(i, X(q.m), Y(hAt(q.m) * q.u), Z0 + 0.03, 0.9); }); flows.done();
      const run = p.pump > 0 && water.got > 0.1; hose.visible = p.pump > 0; for (let i = 0; i < 24; i++) { if (!run) { jet.hide(i); continue; } const u = (t * 1.6 + i / 24) % 1; jet.at(i, WX + 0.62 + 0.42 * u, gy + 0.32 + 0.12 * u - 0.55 * u * u, Z0 - 0.2, 0.7 + 0.5 * (p.pump / 400)); } jet.done();
      if ((clock -= dt) < 0) { clock = 0.12; hist.push([water.day / 365, water.h[WELL] - BOTTOM]); while (hist.length && water.day / 365 - hist[0][0] > 6) hist.shift(); const deep = land((WELL + 0.5) * DX) - water.h[WELL], v = water.speed(p) * 365; s.read('a', water.got < 0.1 ? 'too low: the well is dry' : deep < 0.3 ? 'up to the grass' : `${fmt(deep, 1)} metres below the grass`); s.read('b', water.got < 0.1 ? 'gone' : `${fmt(Math.max(0, water.h[WELL] - BOTTOM), 1)} metres deep`); s.read('c', v < 1 ? 'less than a metre a year' : `about ${fmt(v, v < 10 ? 1 : 0)} metres a year`); s.read('d', water.out > 0.03 ? `gets ${fmt(water.out * BROAD)} m³ a day from the ground` : water.out < -0.03 ? `loses ${fmt(-water.out * BROAD)} m³ a day to the ground` : 'neither gains nor loses'); }
    },
    chart(ctx, w, h, c) {
      const X2 = 62, t1 = Math.max(6, water.day / 365), t0 = t1 - 6, m = plot(ctx, { x: X2, y: 12, w: w - X2 - 20, h: h - 40, c, grid: 2, xmin: t0, xmax: t1, ymin: 0, ymax: 10, series: [{ data: [[t0, 0.1], [t1, 0.1]], color: c.bad, width: 1.5, dash: [4, 4] }, { data: hist.map(([a, b]) => [a, clamp(b, 0, 10)]), color: c.cold, width: 3 }] }); for (const v of [0, 5, 10]) label(ctx, `${v} m`, X2 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'water in the well' : 'depth of the water in the well', X2 + 10, 26, { color: c.cold, size: 12 }); label(ctx, 'last 6 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'dry', X2 + 10, m.my(0) - 6, { color: c.bad, size: 11 });
    },
  };
}
