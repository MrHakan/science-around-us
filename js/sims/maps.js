// A round world on flat paper. A globe that is unrolled into two kinds of world map, a mountain whose height lines are drawn on
// it and on the map beside it, and an island whose coast is measured with rulers of different length.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { landRings, drawLand } from '../sim/props.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, EARTH = 6371;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
/** A mesh whose corners are moved every frame. */
const live = (s, count, faces, mat, uv) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('normal', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); if (uv) g.setAttribute('uv', new s.THREE.Float32BufferAttribute(uv, 2)); g.setIndex(faces); const m = new s.THREE.Mesh(g, mat); m.frustumCulled = false; m.done = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.at = (i, x, y, z) => g.attributes.position.setXYZ(i, x, y, z); return m; };

export default {
  id: 'maps',
  label: 'The surface of a globe unrolled into a flat map of the world; Greenland is red, Africa orange, and both look about equally large',
  shadow: 7,
  views: {
    home: { from: [0.3, 3.2, 10.0], at: [0, 2.45, 0] },
    flat: { from: [0.3, 3.2, 10.0], at: [0, 2.45, 0] },
    ball: { from: [-0.2, 3.3, 6.4], at: [-0.15, 2.5, 0] },
    hike: { from: [0.3, 5.0, 9.8], at: [0.05, 1.45, 0] },
    peak: { from: [-1.2, 3.8, 5.0], at: [-2.1, 1.15, 0] },
    sheet: { from: [2.4, 2.5, 5.6], at: [2.25, 1.75, 0] },
    coast: { from: [0.2, 7.0, 6.2], at: [0, 0.3, 0.25] },
    bay: { from: [1.7, 3.4, 3.2], at: [1.45, 0.3, 0.35] },
  },
  params: {
    mode: { label: 'Show', value: 'flat', options: [{ value: 'flat', label: 'A flat world' }, { value: 'hike', label: 'A mountain on paper' }, { value: 'coast', label: 'The length of a coast' }] },
    open: { label: 'Unrolled', min: 0, max: 100, step: 1, value: 100, unit: '%', digits: 0, when: (p) => p.mode === 'flat' },
    kind: { label: 'The map keeps', value: 'angles', options: [{ value: 'angles', label: 'Directions' }, { value: 'sizes', label: 'Sizes' }], when: (p) => p.mode === 'flat' },
    push: { label: 'Slide Greenland south to', min: 0, max: 72, step: 1, value: 72, format: (v) => (v >= 72 ? 'where it is' : v ? `${v}° north` : 'the equator'), when: (p) => p.mode === 'flat' },
    dots: { label: 'Circles of equal size', value: false, when: (p) => p.mode === 'flat' },
    gap: { label: 'A line for every', value: '50', options: [{ value: '20', label: '20 metres' }, { value: '50', label: '50 metres' }, { value: '100', label: '100 metres' }], when: (p) => p.mode === 'hike' },
    flood: { label: 'Water up to', min: 300, max: 1300, step: 10, value: 300, unit: 'm', digits: 0, when: (p) => p.mode === 'hike' },
    way: { label: 'The path goes', value: 'round', options: [{ value: 'straight', label: 'Straight up' }, { value: 'round', label: 'Round the back' }], when: (p) => p.mode === 'hike' },
    ruler: { label: 'The ruler', min: 0, max: 6, step: 1, value: 1, format: (v) => `${RULERS[Math.round(v)]} km long`, when: (p) => p.mode === 'coast' },
  },
  actions: { unroll: { label: 'Unroll the globe', primary: true }, walk: 'Walk up the path', shorter: 'Take a shorter ruler', again: 'Start again' },
  readouts: {
    a: { flat: 'Greenland in truth', hike: 'Length of the path', coast: 'The ruler fits' },
    b: { flat: 'Greenland on this map', hike: 'It climbs', coast: 'Length of the coast' },
    c: { flat: 'Areas at the red shape are drawn', hike: 'Steepest stretch', coast: 'With the 200 km ruler it was' },
    d: { flat: 'Right on this map', hike: 'Lines crossed on the way', coast: 'Land inside the line' },
  },
  notes: {
    greenland: { title: 'Greenland', text: 'About 2.2 million square kilometres. Africa has 30 million, fourteen times as much.' },
    equator: { title: 'The equator', text: 'Only here does this map have its true scale. Further north and south everything is stretched.' },
    summit: { title: 'The summit', text: 'On the map it is the smallest closed ring.' },
    paper: { title: 'The same place on paper', text: 'Each brown line joins points of the same height. You could walk along it without going up or down.' },
    steep: { title: 'Lines close together', text: 'A small step on the map, many metres up: here it is steep.' },
    island: { title: 'An invented island', text: 'About 450 kilometres long. The closer you look, the more bays you find.' },
    chain: { title: 'The ruler', text: 'It is laid from point to point along the shore. All bays smaller than the ruler are cut off.' },
  },
  anchors: ['africa', 'pole', 'shore', 'wayside', 'cove'],
  chart: { height: 150, label: 'How much each latitude is stretched, the height along the path, or the length of the coast for each ruler' },

  build(s) {
    const { p } = s, scenes = { flat: world(s), hike: mountain(s), coast: island(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        unroll() { go('flat'); s.set('open', 0); scenes.flat.run(); }, walk() { go('hike'); scenes.hike.run(); }, shorter() { go('coast'); s.set('ruler', Math.min(6, Math.round(p.ruler) + 1)); },
        again() { for (const [k, v] of Object.entries({ open: 100, kind: 'angles', push: 72, dots: false, gap: '50', flood: 300, way: 'round', ruler: 1 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the world, flat ----------

// Two projections of a ball of radius 1: latitude (degrees) → [width of one radian of longitude, height on the paper].
const M3 = Math.sqrt(3) / 2, E1 = 1.340264, E2 = -0.081106, E3 = 0.000893, E4 = 0.003796;
export const PAPER = {
  angles: (lat) => [1, Math.log(Math.tan(Math.PI / 4 + (clamp(lat, -84, 84) * RAD) / 2))], // Mercator
  sizes: (lat) => { const t = Math.asin(M3 * Math.sin(lat * RAD)), t2 = t * t, t6 = t2 ** 3; return [Math.cos(t) / (M3 * (E1 + 3 * E2 * t2 + t6 * (7 * E3 + 9 * E4 * t2))), t * (E1 + E2 * t2 + t6 * (E3 + E4 * t2))]; }, // Equal Earth
};
/** How many times larger than in truth a small area is drawn, compared with the equator. */
export const swell = (kind, lat) => (kind === 'angles' ? 1 / Math.cos(lat * RAD) ** 2 : 1);
const TOP = 77, BIG = 1.04, CENTRE = [72, -41];
/** From distance (radians) and bearing round one point of the ball to latitude and longitude. */
const from = (lat, lon, d, b) => { const p1 = lat * RAD, p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b)), l = lon * RAD + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2)); return [p2 / RAD, l / RAD]; };
const polar = (lat0, lon0, lat, lon) => { const p1 = lat0 * RAD, p2 = lat * RAD, dl = (lon - lon0) * RAD, d = Math.acos(clamp(Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl), -1, 1)); return [d, Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))]; };
const inside = (ring, x, y) => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) odd = !odd; } return odd; };
const AFRICA = [[-20, 38], [-5.6, 35.95], [11, 38], [13, 33.5], [32.4, 32], [32.6, 29.8], [43.2, 12.6], [52.5, 12.6], [52.5, -36], [8, -36], [-20, 2]];

function world(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Y = 2.45, NX = 96, NY = 60, uv = [], faces = []; root.add(s.ground(0)); take(s.box(6.9, 0.1, 1.5, 'wood', { at: [0, 0.05, 0], r: 0.03 })); for (const x of [-2.4, 2.4]) take(s.box(0.1, 0.5, 0.5, 'wood', { at: [x, 0.33, -0.15] }));
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) uv.push(i / NX, 0.5 + ((j / NY) * 2 - 1) * (TOP / 180)); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; faces.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); }
  const css = (n) => `#${s.tone(n).getHexString()}`, tex = s.paint(s.low ? 1024 : 2048, s.low ? 512 : 1024, () => {}), mat = new THREE.MeshStandardNodeMaterial({ map: tex, side: THREE.DoubleSide }); mat.roughness = 0.85; const skin = take(live(s, (NX + 1) * (NY + 1), faces, mat, uv)); skin.castShadow = skin.receiveShadow = true; skin.position.y = Y;
  let ring = null, lats = null, areas = null, coasts = null, moved = false; const xy = (w, h) => ([lon, lat]) => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];
  const paint = (rings) => { const el = tex.image, ctx = el.getContext('2d'), w = el.width, h = el.height, at = xy(w, h), path = (list) => { ctx.beginPath(); list.forEach((q, i) => (i ? ctx.lineTo(...at(q)) : ctx.moveTo(...at(q)))); ctx.closePath(); }; ctx.fillStyle = css('#7fb4cf'); ctx.fillRect(0, 0, w, h); if (rings) { rings = coasts; drawLand(ctx, w, h, rings); ctx.fillStyle = css('#d9d2ac'); ctx.fill('evenodd'); ctx.save(); ctx.clip('evenodd'); path(AFRICA); ctx.fillStyle = css('#e39a3b'); ctx.fill(); ctx.restore(); path(ring); ctx.fillStyle = moved ? '#e3b9a6' : '#c9402c'; ctx.fill(); drawLand(ctx, w, h, rings); ctx.strokeStyle = 'rgba(60,50,30,.45)'; ctx.lineWidth = w / 1500; ctx.stroke(); } ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = w / 1300; for (let l = -180; l <= 180; l += 30) { ctx.beginPath(); ctx.moveTo(...at([l, 90])); ctx.lineTo(...at([l, -90])); ctx.stroke(); } for (let l = -60; l <= 75; l += 15) { ctx.lineWidth = l ? w / 1300 : w / 420; ctx.beginPath(); ctx.moveTo(...at([-180, l])); ctx.lineTo(...at([180, l])); ctx.stroke(); } tex.needsUpdate = true; };
  paint(null);
  /** A point of the ball while it is being unrolled (u from 0 to 1): the ball is stretched to the outline of the map and its curve is taken out. */
  const place = (lat, lon, u, kind = p.kind, lift = 0) => { const [wide, high] = PAPER[kind](lat), k = Math.max(1 - u, 1e-4), l = lon * RAD, r = lerp(Math.cos(lat * RAD), wide, u); return [BIG * (r * Math.sin(l * k)) / k, BIG * lerp(Math.sin(lat * RAD), high, u), BIG * ((r * (Math.cos(l * k) - 1)) / k + Math.cos(lat * RAD) * (1 - u)) + lift]; };
  const RIM = 24, ROUND = []; for (const lat of [-60, -30, 0, 30, 60]) for (let lon = -150; lon <= 150; lon += 60) ROUND.push([lat, lon]); const df = []; ROUND.forEach((_, k) => { for (let i = 0; i < RIM; i++) df.push(k * (RIM + 1), k * (RIM + 1) + 1 + i, k * (RIM + 1) + 1 + ((i + 1) % RIM)); }); const circles = take(live(s, ROUND.length * (RIM + 1), df, s.mat('violet', { opacity: 0.6, side: 'double', plain: true }))); circles.position.y = Y;
  let shape = null, turn = 0, auto = -1, key = '', clock = 0, u = 1; const red = s.mat('#c9402c', { opacity: 0.8, side: 'double', plain: true }), edge = s.rope(140, '#7d1f12', { r: 0.014, plain: true, cast: false }); take(edge.bodies.mesh); take(edge.joints.mesh); const centre = () => { const f = clamp((72 - p.push) / 72, 0, 1); return [p.push, lerp(CENTRE[1], -14, f)]; }, world3 = (q) => skin.localToWorld(new THREE.Vector3(...q));
  landRings().then((rings) => {
    const all = rings.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10])); ring = all.find((r) => inside(r, -40, 72)); const main = all.find((r) => inside(r, 20, 5)); lats = new Float64Array(180); for (let lat = -35.5; lat < 38; lat += 1) for (let lon = -19.5; lon < 53; lon += 1) if (inside(AFRICA, lon, lat) && inside(main, lon, lat)) lats[Math.round(lat + 90)] += 1;
    // Areas in truth and on paper: Greenland as a polygon, Africa counted in squares of one degree.
    const poly = (kind) => { let a = 0; for (let i = 0; i < ring.length; i++) { const q = PAPER[kind](ring[i][1]), v = PAPER[kind](ring[(i + 1) % ring.length][1]), x1 = ring[i][0] * RAD * q[0], x2 = ring[(i + 1) % ring.length][0] * RAD * v[0]; a += (x2 - x1) * (q[1] + v[1]); } return Math.abs(a / 2); }, count = (kind) => lats.reduce((a, n, i) => a + n * RAD * RAD * Math.cos((i - 90) * RAD) * swell(kind, i - 90), 0); areas = { angles: poly('angles') / count('angles'), sizes: poly('sizes') / count('sizes'), africa: (count('sizes') * EARTH * EARTH) / 1e6, green: (poly('sizes') * EARTH * EARTH) / 1e6 };
    shape = ring.map(([lon, lat]) => polar(...CENTRE, lat, lon)); coasts = rings; paint(true); key = ''; s.lab.redraw();
  });
  s.label('Africa', on(() => world3(place(4, 20, u, p.kind, 0.02))), { side: 'center', plain: true });
  s.anchor('greenland', on(() => world3(place(...centre(), u, p.kind, 0.02)))); s.anchor('equator', on(() => world3(place(0, -25, u, p.kind, 0.02)))); s.anchor('africa', on(() => world3(place(12, 25, u, p.kind, 0.02)))); s.anchor('pole', on(() => world3(place(74, 95, u, p.kind, 0.02))));
  let slid = null; const lay = () => {
    u = p.open / 100; const e = u, last = p.kind === 'sizes' ? 90 : lerp(90, TOP, u), U = skin.geometry.attributes.uv; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const lat = ((j / NY) * 2 - 1) * last, n = j * (NX + 1) + i; skin.at(n, ...place(lat, (i / NX) * 360 - 180, e)); U.setY(n, 0.5 + lat / 180); } U.needsUpdate = true; skin.done(); if (ring && moved !== p.push < 72) { moved = p.push < 72; paint(true); }
    circles.visible = p.dots; ROUND.forEach(([lat, lon], k) => { circles.at(k * (RIM + 1), ...place(lat, lon, e, p.kind, 0.012)); for (let i = 0; i < RIM; i++) { const [a, b] = from(lat, lon, 7 * RAD, (i / RIM) * TAU); circles.at(k * (RIM + 1) + 1 + i, ...place(a, b, e, p.kind, 0.012)); } }); circles.done();
    if (slid) { slid.geometry.dispose(); root.remove(slid); slid = null; } const show = shape && p.push < 72 && u > 0.98; edge.show(show); if (show) { const [a, b] = centre(), pts = shape.map(([d, q]) => { const [lat, lon] = from(a, b, d, q), v = place(lat, lon, 1, p.kind); return new THREE.Vector2(v[0], v[1]); }); slid = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), red); slid.position.set(0, Y, 0.03); root.add(slid); edge.set([...pts, pts[0]].map((v) => [v.x, v.y + Y, 0.035])); }
  };
  return {
    root, start() { auto = -1; key = ''; }, run() { auto = 0; },
    update(dt, t) {
      if (auto >= 0) { auto += dt * 16; const v = Math.min(100, Math.floor(auto)); if (v !== p.open) s.set('open', v); if (auto >= 100) auto = -1; } const k = `${p.open}|${p.kind}|${p.push}|${p.dots}|${Boolean(shape)}`; if (k !== key) { key = k; lay(); }
      turn = 0.16 * Math.sin(t * 0.5) * (1 - u); skin.rotation.set(0.42 * (1 - u), turn, 0); circles.rotation.copy(skin.rotation);
      if ((clock -= dt) < 0) { clock = 0.12; const g = areas; s.read('a', g ? `is ${fmt(100 * g.sizes)} % of Africa` : 'is 7 % of Africa'); const now = p.push < 72 && u > 0.98 ? (g ? g.sizes * swell(p.kind, p.push) : 0) : g?.[p.kind]; s.read('b', u < 0.02 ? 'looks as it should: this is the globe' : u < 0.98 ? 'is being stretched' : g ? `looks like ${fmt(100 * now)} % of Africa` : '—'); const f = swell(p.kind, p.push); s.read('c', u < 0.02 ? 'in their true size' : u < 0.98 ? 'larger and larger' : f < 1.05 ? 'in their true size' : `${fmt(f, f < 3 ? 1 : 0)} times too large`); s.read('d', u < 0.02 ? 'everything, but it is a ball' : p.kind === 'angles' ? 'directions and small shapes' : 'sizes, not shapes'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, ls = Array.from({ length: 78 }, (_, i) => i), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 80, ymin: 0, ymax: 20, series: [{ data: ls.map((l) => [l, Math.min(20, swell('sizes', l))]), color: p.kind === 'sizes' ? c.accent : c.faint, width: p.kind === 'sizes' ? 3 : 1.8 }, { data: ls.map((l) => [l, Math.min(20, swell('angles', l))]), color: p.kind === 'angles' ? c.accent : c.faint, width: p.kind === 'angles' ? 3 : 1.8 }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.push), m.my(Math.min(20, swell(p.kind, p.push))), 5, 0, TAU); ctx.fill(); for (const v of [1, 10, 20]) label(ctx, `${v} ×`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 20, 40]) label(ctx, `${v}°`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'latitude' : 'latitude, up to 80°', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'areas drawn larger' : 'how many times too large areas are drawn', X + 8, 26, { color: c.accent, size: 12 });
    },
  };
}

// ---------- the mountain ----------

// One unit is a kilometre; heights are drawn one and a half times too large. The east side is steep, the west side gentle.
const W = 4.2, D = 3.2, TALL = 1.5, LOW = 300;
/** Height in metres at x to the east and z to the south of the middle, in kilometres. */
export const height = (x, z) => 310 + 900 * Math.exp(-(((x + 0.2) / (x < -0.2 ? 1.7 : 0.62)) ** 2) - ((z + 0.1) / 0.78) ** 2) + 430 * Math.exp(-(((x - 1.35) / 0.42) ** 2) - ((z + 0.75) / 0.5) ** 2) + 26 * Math.sin(2.4 * x + 1) * Math.cos(2.9 * z) + 40 * clamp(-z / 1.6, 0, 1);
const START = [1.2, 0.35], PEAK = [-0.2, -0.1], WAYS = { straight: [START, [0.75, 0.2], [0.25, 0.03], PEAK], round: [START, [0.9, 0.85], [0.35, 1.08], [-0.45, 1.12], [-1.15, 0.85], [-1.55, 0.35], [-1.35, 0.0], [-0.85, -0.12], PEAK] };
/** The path as points [x, z, metres walked, height]. */
const TRACED = {};
function trace(way) { if (TRACED[way]) return TRACED[way]; const q = WAYS[way], out = []; let far = 0; for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < 40; k++) { const t = k / 40, g = (n) => { const [a, b, c, d] = [q[Math.max(0, i - 1)][n], q[i][n], q[i + 1][n], q[Math.min(q.length - 1, i + 2)][n]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }; out.push([g(0), g(1)]); } out.push(PEAK); return TRACED[way] = out.map(([x, z], i) => { if (i) far += 1000 * Math.hypot(x - out[i - 1][0], z - out[i - 1][1]); return [x, z, far, height(x, z)]; }); }
/** Pieces of the lines of equal height (marching through a grid of squares). */
let GRID = null;
function lines(level) { const n = 150, m = Math.round((n * D) / W), out = [], at = (i, j) => [-W / 2 + (i / n) * W, -D / 2 + (j / m) * D]; GRID ??= Float32Array.from({ length: (n + 1) * (m + 1) }, (_, k) => height(...at(k % (n + 1), Math.floor(k / (n + 1))))); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i, v = [GRID[k] - level, GRID[k + 1] - level, GRID[k + n + 2] - level, GRID[k + n + 1] - level]; if (v[0] < 0 === v[1] < 0 && v[1] < 0 === v[2] < 0 && v[2] < 0 === v[3] < 0) continue; const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], cut = []; for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if (a < 0 !== b < 0) { const t = a / (a - b), P = c[e], Q = c[(e + 1) % 4]; cut.push([lerp(P[0], Q[0], t), lerp(P[1], Q[1], t)]); } } for (let k = 0; k + 1 < cut.length; k += 2) out.push([cut[k], cut[k + 1]]); } return out; }

function mountain(s) {
  const { p, THREE } = s, { root, take, on } = own(s), TX = -2.15, K = 0.95, BASE = 0.3, up = (h) => BASE + ((h - LOW) / 1000) * TALL * K, NX = 110, NZ = 84; root.add(s.ground(0)); take(s.box(W * K + 0.1, BASE - 0.02, D * K + 0.1, 'wood', { at: [TX, (BASE - 0.02) / 2, 0], r: 0.02 }));
  const tex = s.paint(1260, 960, () => {}), uv = [], faces = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) uv.push(i / NX, 1 - j / NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; faces.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); } const mat = new THREE.MeshStandardNodeMaterial({ map: tex, side: THREE.DoubleSide }); mat.roughness = 0.95; const hill = take(live(s, (NX + 1) * (NZ + 1), faces, mat, uv)); hill.castShadow = hill.receiveShadow = true; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = -W / 2 + (i / NX) * W, z = -D / 2 + (j / NZ) * D; hill.at(j * (NX + 1) + i, TX + x * K, up(height(x, z)), z * K); } hill.done();
  // The cut faces of the block.
  const wall = (n, at) => { const f = []; for (let i = 0; i < n; i++) f.push(i, i + 1, n + 1 + i, i + 1, n + 2 + i, n + 1 + i); const m = live(s, 2 * (n + 1), f, s.mat('#a8926b', { side: 'double', rough: 0.95 })); for (let i = 0; i <= n; i++) { const [x, z] = at(i / n); m.at(i, TX + x * K, BASE - 0.01, z * K); m.at(n + 1 + i, TX + x * K, up(height(x, z)), z * K); } m.done(); return take(m); }; wall(NX, (u) => [-W / 2 + u * W, D / 2]); wall(NZ, (u) => [W / 2, D / 2 - u * D]); wall(NZ, (u) => [-W / 2, -D / 2 + u * D]); wall(NX, (u) => [W / 2 - u * W, -D / 2]);
  const sea = take(s.box(W * K - 0.02, 1, D * K - 0.02, '#3f94c4', { opacity: 0.6, rough: 0.1, r: 0, cast: false })), board = take(s.group(), 2.3, 1.72, 0); board.rotation.x = -0.32; const BW = W * 0.86, BH = D * 0.86; board.add(s.box(BW + 0.16, BH + 0.16, 0.06, 'wood', { at: [0, 0, -0.04], r: 0.02 }), s.textured(new THREE.PlaneGeometry(BW, BH), tex, { rough: 0.9 })); for (const x of [-1.2, 1.2]) take(s.box(0.09, 0.95, 0.09, 'darkwood', { at: [2.3 + x, 0.42, 0.1], rot: [-0.32, 0, 0] })); take(s.box(3.0, 0.08, 1.0, 'darkwood', { at: [2.3, 0.04, 0.1] }));
  const wayA = s.rope(330, 'hot', { r: 0.02, plain: true, cast: false }); take(wayA.bodies.mesh); take(wayA.joints.mesh); const manA = take(s.group(s.capsule(0.055, 0.12, 'blue', { at: [0, 0.13, 0] }), s.ball(0.055, 'skin', { at: [0, 0.29, 0] }))), manB = s.ball(0.07, 'blue', { rough: 0.3 }); board.add(manB); const flag = take(s.group(s.cyl(0.012, 0.42, 'steel', { at: [0, 0.21, 0] }), s.box(0.2, 0.12, 0.01, 'accent', { at: [0.1, 0.36, 0], r: 0 }))); flag.position.set(TX + PEAK[0] * K, up(height(...PEAK)), PEAK[1] * K);
  const onMap = (x, z, up3 = 0.03) => board.localToWorld(new THREE.Vector3((x / W) * BW, (-z / D) * BH, up3)); let path = trace('round'), auto = -1, u = 1, key = '', clock = 0, cache = {}, crossed = 0;
  s.anchor('summit', on(() => [TX + PEAK[0] * K, up(height(...PEAK)) + 0.06, PEAK[1] * K])); s.anchor('paper', on(() => onMap(-1.35, 0.95))); s.anchor('steep', on(() => onMap(0.24, -0.02))); s.anchor('shore', on(() => p.flood > 320 && [TX + 0.9, up(p.flood), 0.95])); s.anchor('wayside', on(() => { const q = path[Math.round(path.length * 0.45)]; return [TX + q[0] * K, up(q[3]) + 0.03, q[1] * K]; })); s.keepClear(on(() => onMap(-W / 2, -D / 2)), on(() => onMap(W / 2, D / 2)));
  // The colours of the map come from a coarse grid of heights that is worked out once.
  const TW = 420, TH = 320, high = Float32Array.from({ length: TW * TH }, (_, k) => height((((k % TW) + 0.5) / TW - 0.5) * W, ((Math.floor(k / TW) + 0.5) / TH - 0.5) * D)), small = Object.assign(document.createElement('canvas'), { width: TW, height: TH }), sctx = small.getContext('2d'), im = sctx.createImageData(TW, TH);
  const draw = () => {
    const ctx = tex.image.getContext('2d'), w = tex.image.width, h = tex.image.height, X = (x) => (x / W + 0.5) * w, Z = (z) => (z / D + 0.5) * h; const d = im.data; for (let q = 0, k = 0; k < TW * TH; k++, q += 4) { const v = high[k], g = v < 620 ? [205, 224, 178] : v < 900 ? [232, 232, 200] : [240, 232, 214], wet = v < p.flood && p.flood > 305, b = wet ? [160, 204, 228] : g; d[q] = b[0]; d[q + 1] = b[1]; d[q + 2] = b[2]; d[q + 3] = 255; } sctx.putImageData(im, 0, 0); ctx.drawImage(small, 0, 0, w, h);
    const step = +p.gap, main = step === 20 ? 100 : step === 50 ? 250 : 500; ctx.lineCap = 'round'; for (let l = Math.ceil(LOW / step) * step; l < 1250; l += step) { cache[l] ??= lines(l); const thick = l % main === 0; ctx.strokeStyle = thick ? '#8a5a2c' : '#a9743f'; ctx.lineWidth = thick ? 4.4 : 2.2; ctx.beginPath(); for (const [a, b] of cache[l]) { ctx.moveTo(X(a[0]), Z(a[1])); ctx.lineTo(X(b[0]), Z(b[1])); } ctx.stroke(); }
    if (p.flood > 305) { ctx.strokeStyle = '#1f6f9e'; ctx.lineWidth = 7; ctx.beginPath(); for (const [a, b] of lines(p.flood)) { ctx.moveTo(X(a[0]), Z(a[1])); ctx.lineTo(X(b[0]), Z(b[1])); } ctx.stroke(); }
    path = trace(p.way); ctx.strokeStyle = '#d0402a'; ctx.lineWidth = 6; ctx.setLineDash([18, 12]); ctx.beginPath(); path.forEach((q, i) => (i ? ctx.lineTo(X(q[0]), Z(q[1])) : ctx.moveTo(X(q[0]), Z(q[1])))); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.moveTo(X(PEAK[0]), Z(PEAK[1]) - 16); ctx.lineTo(X(PEAK[0]) + 14, Z(PEAK[1]) + 10); ctx.lineTo(X(PEAK[0]) - 14, Z(PEAK[1]) + 10); ctx.fill(); ctx.font = '600 30px sans-serif'; ctx.fillStyle = '#5a3a1c'; ctx.fillText(`${Math.round(height(...PEAK))}`, X(PEAK[0]) + 20, Z(PEAK[1]) - 6); tex.needsUpdate = true;
    wayA.set(path.map((q) => [TX + q[0] * K, up(q[3]) + 0.012, q[1] * K])); crossed = 0; for (let i = 1; i < path.length; i++) crossed += Math.abs(Math.floor(path[i][3] / step) - Math.floor(path[i - 1][3] / step)); const y = up(p.flood); sea.visible = p.flood > 305; sea.scale.y = Math.max(0.01, y - BASE); sea.position.set(TX, BASE + (y - BASE) / 2, 0);
  };
  const facts = () => { let climb = 0, worst = 0; for (let i = 1; i < path.length; i++) climb += Math.max(0, path[i][3] - path[i - 1][3]); for (let i = 8; i < path.length; i++) worst = Math.max(worst, (path[i][3] - path[i - 8][3]) / (path[i][2] - path[i - 8][2])); return [path.at(-1)[2], climb, worst]; };
  return {
    root, start() { auto = -1; u = 1; }, run() { auto = 0; },
    update(dt) {
      const k = `${p.gap}|${p.flood}|${p.way}`; if (k !== key) { key = k; draw(); } if (auto >= 0) { auto += dt * 0.075; u = Math.min(1, auto); if (auto > 1) auto = -1; } const q = path[Math.round(u * (path.length - 1))]; manA.position.set(TX + q[0] * K, up(q[3]), q[1] * K); manB.position.set((q[0] / W) * BW, (-q[1] / D) * BH, 0.05);
      if ((clock -= dt) < 0) { clock = 0.12; const [far, climb, worst] = facts(); s.read('a', `${fmt(far / 1000, 1)} kilometres`); s.read('b', `${fmt(climb)} metres`); s.read('c', `${fmt(100 * worst)} metres up for 100 forward`); s.read('d', `${crossed}, one for every ${p.gap} metres`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 5000, ymin: 300, ymax: 1300, series: [...Object.keys(WAYS).filter((k) => k !== p.way).map((k) => ({ data: trace(k).map((q) => [q[2], q[3]]), color: c.faint, width: 1.8 })), { data: path.map((q) => [q[2], q[3]]), color: c.hot, width: 3 }] }), q = path[Math.round(u * (path.length - 1))]; ctx.fillStyle = c.cold; ctx.beginPath(); ctx.arc(m.mx(q[2]), m.my(q[3]), 5, 0, TAU); ctx.fill(); for (const v of [300, 800, 1300]) label(ctx, `${v} m`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 1, 2, 3]) label(ctx, `${v}`, m.mx(v * 1000), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '5 km' : 'kilometres of path', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'height along the path', w - 24, m.my(300) - 10, { color: c.hot, size: 12, align: 'right' });
    },
  };
}

// ---------- the coast ----------

const RULERS = [200, 100, 50, 25, 12, 6, 3], KM = 0.0125; // one kilometre is 0.0125 units
/** An invented coast: a ring whose every stretch is bent at its middle, again and again (points in kilometres). */
export function shoreline(rand) { let q = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, r = 165 * (1 + 0.28 * rand.gauss()); return [Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.85]; }); for (let k = 0; k < 9; k++) { const n = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], g = clamp(rand.gauss(), -1.5, 1.5) * 0.3; n.push(a, [(a[0] + b[0]) / 2 - dy * g, (a[1] + b[1]) / 2 + dx * g]); }); q = n; } return q; }
/** Lay a ruler of this length along the coast: the corners it touches. The last piece may be shorter. */
export function measure(q, len) { const out = [q[0]]; let [x, y] = q[0]; for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - x, q[i][1] - y); if (d < len) continue; const [a, b] = q[i - 1], dx = q[i][0] - a, dy = q[i][1] - b; let lo = 0, hi = 1; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (Math.hypot(a + dx * m - x, b + dy * m - y) < len) lo = m; else hi = m; } x = a + dx * hi; y = b + dy * hi; out.push([x, y]); i -= 1; if (out.length > 4000) break; } const rest = Math.hypot(q[0][0] - x, q[0][1] - y); return { pts: out, total: (out.length - 1) * len + rest, count: out.length - 1 + rest / len }; }
const land2 = (q) => Math.abs(q.reduce((a, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return a + x * v - u * y; }, 0) / 2);

function island(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Y = 0.2, coast = shoreline(s.rng(132)), all = RULERS.map((r) => measure(coast, r)); root.add(s.ground(0)); take(s.box(7.4, 0.12, 5.6, 'darkwood', { at: [0, 0.03, 0.1], r: 0.02 })); take(s.box(7.2, 0.06, 5.4, '#6fb0cf', { at: [0, 0.09, 0.1], rough: 0.2, r: 0.01 }));
  const at = ([x, y], h = Y) => [x * KM, h, y * KM + 0.1], shape = (grow) => new THREE.Shape(coast.map(([x, y]) => new THREE.Vector2(x * KM * grow, -y * KM * grow))), sheet = (grow, depth, y, colour, look) => { const g = new THREE.ExtrudeGeometry(shape(grow), { depth, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return take(s.mesh(g, colour, { at: [0, y, 0.1], ...look })); }; sheet(1, 0.07, 0.115, '#e2cf9f', { rough: 0.95 }); sheet(0.965, 0.03, 0.185, 'grass', { rough: 0.95, tex: 'grass' });
  const rand = s.rng(5), woods = take(s.many(new THREE.ConeGeometry(0.05, 0.13, 7), 90, '#4f8a4a')); { let k = 0; for (let i = 0; i < 4000 && k < 90; i++) { const x = rand.range(-250, 250), y = rand.range(-190, 190); if (!inside(coast, x, y) || !inside(coast, x * 1.12, y * 1.12)) continue; const [a, b, c] = at([x, y], 0.27); woods.at(k++, a, b, c, rand.range(0.7, 1.3)); } woods.show(k).done(); }
  const MAX = Math.max(...all.map((q) => q.pts.length)) + 4, line = s.rope(MAX, 'hot', { r: 0.02, plain: true, cast: false }); take(line.bodies.mesh); take(line.joints.mesh); const pins = take(s.many(new THREE.CylinderGeometry(0.03, 0.012, 0.22, 8), 60, 'accent')), bar = take(s.box(1, 0.05, 0.09, 'warn', { r: 0.01 })); s.label('one ruler', on(() => [bar.position.x, 0.3, bar.position.z + 0.1]), { side: 'bottom', tone: 'warn' });
  let key = '', clock = 0, n = 1, shown = 0; const now = () => all[n]; s.anchor('island', on(() => [0.1, 0.35, 0.2])); s.anchor('chain', on(() => { const q = now().pts; return at(q[Math.round(q.length * 0.62) % q.length], 0.3); })); s.anchor('cove', on(() => { const q = coast[Math.round(coast.length * 0.04)]; return at(q, 0.3); }));
  return {
    root, start() { key = ''; },
    update(dt) {
      n = clamp(Math.round(p.ruler), 0, 6); const k = `${n}`; if (k !== key) { key = k; shown = 0; bar.scale.x = Math.max(0.02, RULERS[n] * KM); bar.position.set(-2.2, 0.15, 2.45); } const q = now(); if (shown < 1) { shown = Math.min(1, shown + dt * 0.6); const m = Math.max(2, Math.round(shown * (q.pts.length + 1))), list = [...q.pts, q.pts[0]].slice(0, m); line.set(list.map((v) => at(v, 0.24)), n > 4 ? 0.013 : 0.02); for (let i = 0; i < 60; i++) { if (i < Math.min(m, q.pts.length) && q.pts.length <= 60) { const [a, b, c] = at(q.pts[i], 0.33); pins.at(i, a, b, c); } else pins.hide(i); } pins.done(); }
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${fmt(q.count, q.count < 20 ? 1 : 0)} times`); s.read('b', `${fmt(q.total)} kilometres`); s.read('c', `${fmt(all[0].total)} kilometres`); s.read('d', `${fmt(land2(q.pts) / 1000)} thousand km²`); }
    },
    chart(ctx, w, h, c) {
      const X = 74, L = Math.log10, lo = L(700), hi = L(5000), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: L(2.4), xmax: L(260), ymin: lo, ymax: hi, series: [{ data: RULERS.map((r, i) => [L(r), L(all[i].total)]).reverse(), color: c.faint, width: 2 }] }); RULERS.forEach((r, i) => { ctx.fillStyle = i === n ? c.hot : i < n ? c.accent : c.faint; ctx.beginPath(); ctx.arc(m.mx(L(r)), m.my(L(all[i].total)), i === n ? 6 : 4, 0, TAU); ctx.fill(); if (r !== 200) label(ctx, `${r}`, m.mx(L(r)), h - 9, { color: c.muted, size: 11, align: 'center' }); }); label(ctx, w < 520 ? '200 km' : 'ruler of 200 km', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); for (const v of [1000, 2000, 4000]) label(ctx, `${v} km`, X - 8, m.my(L(v)) + 4, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
