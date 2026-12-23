// Three looks at a loaded tanker. A cut-open ship whose six tank rows are filled one by one: weight and buoyancy are
// balanced along the hull and integrated to the shear force and the bending moment, in calm water or on a wave. The load
// line mark on the side of a small ship. And the gas in one tank that is being emptied, checked against the limits of burning.
import { fmt, clamp, lerp, label } from '../kit.js';
import { tanker, water, person, lamp } from '../sim/props.js';

export default {
  id: 'ship-loading',
  label: 'A tanker cut open along its side; its tanks fill up, and the hull bends under the uneven load',
  mood: 'sky',
  shadow: 6,
  shade: 0.25,
  views: {
    home: { from: [1.5, 2.3, 10], at: [0, 0.02, 0] },
    middle: { from: [1.5, 1.7, 5.4], at: [0.2, -0.05, 0] },
    end: { from: [4.4, 1.6, 6.6], at: [1.5, 0, 0] },
    marks: { from: [2.1, 2.5, 11.2], at: [0.1, 0.42, 0] },
    ring: { from: [0.75, 0.55, 3.9], at: [0.28, 0.02, 0] },
    tank: { from: [3.4, 4.6, 14.6], at: [0, 2.95, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'load', options: [{ value: 'load', label: 'Fill the tanks', view: 'home' }, { value: 'marks', label: 'Load line marks', view: 'marks' }, { value: 'tank', label: 'Gas in a tank', view: 'tank' }] },
    plan: { label: 'Loading plan', value: 'middle', options: [{ value: 'empty', label: 'Empty' }, { value: 'ballast', label: 'Ballast water' }, { value: 'middle', label: 'Middle tanks' }, { value: 'ends', label: 'End tanks' }, { value: 'all', label: 'All tanks' }, { value: 'own', label: 'Your own' }], when: (p) => p.mode === 'load' },
    tank: { label: 'Tank, counted from the stern', value: 3, options: [1, 2, 3, 4, 5, 6].map((v) => ({ value: v, label: String(v) })), when: (p) => p.mode === 'load' },
    level: { label: 'Oil in this tank', min: 0, max: 100, step: 5, value: 100, unit: '%', when: (p) => p.mode === 'load' },
    waves: { label: 'Height of the waves', min: 0, max: 10, step: 0.5, value: 0, unit: 'm', digits: 1, when: (p) => p.mode === 'load' },
    cargo: { label: 'Cargo on board', min: 3400, max: 5400, step: 20, value: 4600, unit: 't', when: (p) => p.mode === 'marks' },
    salt: { label: 'Density of the water', min: 1000, max: 1025, step: 1, value: 1025, unit: 'kg/m³', when: (p) => p.mode === 'marks' },
    zone: { label: 'Voyage through', value: 'S', options: [{ value: 'T', label: 'the tropics' }, { value: 'S', label: 'summer seas' }, { value: 'W', label: 'winter seas' }, { value: 'WNA', label: 'the North Atlantic in winter' }], when: (p) => p.mode === 'marks' },
    oil: { label: 'Oil in the tank', min: 0, max: 98, step: 1, value: 98, unit: '%', when: (p) => p.mode === 'tank' },
    gas: { label: 'What flows in as the oil goes out', value: 'air', options: [{ value: 'air', label: 'Air' }, { value: 'inert', label: 'Inert gas' }], when: (p) => p.mode === 'tank' },
  },
  actions: { repair: 'Repair the ship', spark: { label: 'Make a spark', primary: true }, vent: 'Blow in fresh air' },
  readouts: { a: { load: 'Load', marks: 'Load', tank: 'The tank' }, b: { load: 'Bending', marks: 'Freeboard', tank: 'The gas in it' }, c: { load: 'Limit', marks: 'Limit', tank: 'What burns' }, d: 'Result' },
  notes: {
    deck: { title: 'Bends like a ruler', text: 'The bending is drawn 40 times too large. A real hull of this size bends by some tens of centimetres.' },
    keel: { title: 'The push of the water', text: 'Green arrows: how much each part of the hull is lifted. They depend on its shape under water, not on the cargo.' },
    ring: { title: 'The load line mark', text: 'The line through the ring is the deepest that the ship may lie in salt water in summer.' },
    layer: { title: 'Heavy vapour', text: 'Oil vapour is heavier than air. It gathers low in the tank and mixes upwards only slowly.' },
  },
  anchors: ['down', 'crack', 'sea', 'tankMid', 'tankEnd', 'fresh', 'winter', 'deckline', 'surface', 'numbers', 'reader', 'gasIn', 'oilTop', 'flame', 'roof'],
  chart: { height: 250, label: 'Load, shear force and bending moment along the ship; draught against the density of the water; or the gas mixture in the tank' },

  build(s) {
    const { p } = s, scenes = { load: loading(s), marks: loadLines(s), tank: atmosphere(s) };
    const set = (mode, fn) => () => { if (p.mode !== mode) s.set('mode', mode); fn(); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; },
        plan: (v) => scenes.load.plan(v), tank: (v) => scenes.load.pick(v), level: (v) => scenes.load.level(v), waves: () => scenes.load.mend(),
        gas: () => scenes.tank.start(), oil: () => scenes.tank.calm(),
      },
      act: { repair: set('load', () => scenes.load.mend()), spark: set('tank', () => scenes.tank.spark()), vent: set('tank', () => scenes.tank.vent()) },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.06), t); },
      chart(...a) { scenes[p.mode].chart(...a); },
    };
  },
};

// ---------- a hull as a beam ----------

const G = 9.81, SEA = 1.025; // m/s² · t/m³
const mix = lerp, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Straight lines between the points of a table [[x, y], …]. */
const table = (tab, x) => { if (x <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) return mix(tab[i - 1][1], tab[i][1], (x - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0])); return tab.at(-1)[1]; };

// The ship: 320 m long, 58 m wide, 31 m deep, as large as the supertankers of the 1970s and of today. One unit of the drawn model (4 long) is 80 m.
// Half its breadth at the place x (−2 stern … 2 bow) and the height y above the drawn water line: the lines of the shared model, with a tanker's blunt ends.
const M = 80, DR = 0.24, UP = 0.15, HALF = 0.36, XA = -1.23, XB = 1.6, TANKS = 6, LT = (XB - XA) / TANKS;
const stem = [[-0.24, 1.7], [-0.2, 1.81], [-0.1, 1.835], [0, 1.86], [0.075, 1.91], [0.15, 1.965]], stern = [[-0.24, -1.6], [-0.108, -1.63], [-0.065, -1.7], [-0.03, -1.84], [0.02, -1.955], [0.15, -2]];
function half(x, y) {
  x = x < -1.12 ? mix(-2, -0.97, (x + 2) / 0.88) : x > 1.46 ? mix(1.25, 2, (x - 1.46) / 0.54) : mix(-0.97, 1.25, (x + 1.12) / 2.58);
  const h = clamp((y + DR) / (DR + UP), 0, 1), xf = mix(1.16, 1.34, h ** 1.2), xa = mix(-0.86, -1.45, smooth(0.25, 1, h)), e = table(stem, y), z = table(stern, y);
  if (x >= e || x <= z) return 0;
  if (x > xf) return HALF * (1 - ((x - xf) / (e - xf)) ** mix(2.7, 2.5, h)) ** 0.8;
  if (x < xa) { const end = 0.045 + 0.8 * smooth(-0.24 * DR, 0.75 * UP, y); return HALF * (end + (1 - end) * (1 - ((xa - x) / (xa - z)) ** mix(1.95, 2.6, h)) ** mix(1.1, 0.7, h)); }
  return HALF;
}
const N = 121, X = Array.from({ length: N }, (_, i) => -2 + (4 * i) / (N - 1)), DX = (4 * M) / (N - 1), NJ = 40, DEEP = (DR + UP) * M;
// Area of every cross-section under water for 40 draughts.
const AREA = X.map((x) => { const a = [0]; for (let j = 1; j <= NJ; j++) a.push(a[j - 1] + (2 * half(x, -DR + ((j - 0.5) / NJ) * (DR + UP)) * M * DEEP) / NJ); return a; });
const area = (i, d) => { const q = clamp(d / DEEP, 0, 1) * NJ, j = Math.min(NJ - 1, Math.floor(q)); return AREA[i][j] + (q - j) * (AREA[i][j + 1] - AREA[i][j]); };
const CAP = 42500; // tonnes of crude oil in one row of tanks: 98 % full, 0.86 t/m³
// Permissible bending: rule IACS UR S11 for this length, breadth and fullness, once with its hogging and once with its sagging wave.
export const HOG = 7.0, SAG = -6.3, BREAK = 17.9; // GN·m; 17.9: what the tanker Energy Concentration, 313 m long, broke at in 1980

/** Weight in tonnes per metre at every station. fill: 0–1 for every tank, ballast 0–1. */
function weights(fill, ballast) {
  const w = new Float64Array(N), h = 4 / (N - 1);
  const put = (a, b, t) => { let all = 0; const part = X.map((x) => { const o = Math.max(0, Math.min(b, x + h / 2) - Math.max(a, x - h / 2)); all += o; return o; }); part.forEach((o, i) => { w[i] += (t * o) / all / DX; }); };
  put(-1.97, 1.95, 30000); put(-1.8, -1.3, 9000); put(1.6, 1.95, 4000); put(-1.5, -1.27, 5000); put(-1.9, -1.6, 500); // steel, engine and house, bow gear and stores, fuel
  fill.forEach((f, i) => put(XA + i * LT, XA + (i + 1) * LT, f * CAP));
  if (ballast > 0) { put(XA, XB, ballast * 88000); put(1.62, 1.85, ballast * 5000); }
  return w;
}
/** Finds draught and trim at which the water carries the ship, then adds up the loads from stern to bow. wave(x): height of the sea in metres. */
function balance(w, wave, guess) {
  let W = 0, Q = 0; for (let i = 0; i < N; i++) { W += w[i] * DX; Q += w[i] * X[i] * DX; }
  const eta = X.map(wave), off = (d, tr) => { let a = -W, b = -Q; for (let i = 0; i < N; i++) { const f = SEA * area(i, d + tr * X[i] + eta[i]) * DX; a += f; b += f * X[i]; } return [a, b]; };
  let [d, tr] = guess || [9, 0];
  for (let k = 0; k < 12; k++) { const [a, b] = off(d, tr); if (Math.abs(a) + Math.abs(b) < 30) break; const e = 0.02, [a1, b1] = off(d + e, tr), [a2, b2] = off(d, tr + e), j = [(a1 - a) / e, (a2 - a) / e, (b1 - b) / e, (b2 - b) / e], det = j[0] * j[3] - j[1] * j[2]; d -= clamp((a * j[3] - b * j[1]) / det, -3, 3); tr -= clamp((b * j[0] - a * j[2]) / det, -3, 3); }
  const b = new Float64Array(N), V = new Float64Array(N), B = new Float64Array(N); let v = 0, m = 0, top = 0, at = 0;
  for (let i = 0; i < N; i++) { b[i] = SEA * area(i, d + tr * X[i] + eta[i]); const q = ((w[i] - b[i]) * G * DX) / 1000; v += q; m += ((v - q / 2) * DX) / 1000; V[i] = v; B[i] = m; if (Math.abs(m) > Math.abs(top)) { top = m; at = X[i]; } }
  return { W, d, tr, w, b, V, B, top, at, eta }; // V in MN, B in GN·m: + hogging, − sagging
}
/** Bent shape of the hull in metres: curvature = moment / stiffness, integrated twice, seen from a line through the middle of it. */
function bent(B) {
  const EI = 340000; // GN·m²: the rule's least section, 96 m³, times half the depth, times the stiffness of steel
  const y = new Float64Array(N); let a = 0, h = 0, s0 = 0, s1 = 0, sx = 0;
  for (let i = 0; i < N; i++) { a -= (B[i] / EI) * DX; h += a * DX; y[i] = h; s0 += h; s1 += h * X[i]; sx += X[i] * X[i]; }
  return y.map((v, i) => v - s0 / N - (s1 / sx) * X[i]);
}

// ---------- the drawn ship: stretched to a supertanker's proportions, cut into slices so that it can bend and break ----------

// The shared model has its cargo space from −0.94 to 1.22. A supertanker fills more of its length: from −1.23 to 1.6.
const stretch = (x) => (x < -0.97 ? mix(-2, -1.27, (x + 2) / 1.03) : x > 1.25 ? mix(1.64, 2, (x - 1.25) / 0.75) : mix(-1.27, 1.64, (x + 0.97) / 2.22));
const slope = (x) => (x < -0.97 ? 0.709 : x > 1.25 ? 0.48 : 1.311);

function bendable(s, ship, bodies) {
  const T = s.TSL, { THREE } = s, U = { w: T.uniformArray(Array(42).fill(0)), kink: T.uniform(0), at: T.uniform(9) };
  const planes = [-1.7, -1.48, ...Array.from({ length: TANKS * 4 + 1 }, (_, i) => XA + (i * LT) / 4), 1.75, 1.88];
  const place = (pos, side) => { // the place of a point after bending; side: −1 behind the crack, 1 in front of it
    const q = T.clamp(pos.x.add(2).mul(10), 0, 39.99), i = T.floor(q).toInt(), y = T.mix(U.w.element(i), U.w.element(i.add(1)), q.sub(T.floor(q)));
    const hinge = T.select(U.kink.greaterThan(0), T.float(-DR), T.float(UP)), arm = T.abs(pos.x.sub(U.at));
    return pos.add(T.vec3(side.mul(U.kink).mul(pos.y.sub(hinge)), y.sub(U.kink.mul(arm.sub(1))), 0));
  };
  const skin = (m, inner) => { const mat = m.material.clone(); mat.positionNode = inner(T); m.material = mat; m.frustumCulled = false; };
  for (const m of ship.children) {
    if (!m.isMesh || bodies.includes(m)) continue;
    m.geometry = slices(THREE, m.geometry, planes);
    skin(m, () => place(T.positionLocal, T.sign(T.attribute('mid', 'float').sub(U.at))));
  }
  // The oil is drawn in the model's own measure: stretch it in the same way.
  const k = 1.311, c = stretch(0);
  bodies.forEach((m, i) => { const mid = XA + (i + 0.5) * LT; skin(m, () => place(T.vec3(T.positionLocal.x.mul(k).add(c), T.positionLocal.y, T.positionLocal.z), T.sign(T.float(mid).sub(U.at)))); });
  // Sea water in the ballast tanks: under and beside every oil tank.
  const wet = s.mat('#2f9ccc', { opacity: 0.55, rough: 0.2 }).clone(), ballast = s.group(); ship.add(ballast);
  for (let i = 0; i < TANKS; i++) for (const [h, d, y, z] of [[0.036, 0.33, -DR + 0.022, 0.17], [0.2, 0.03, -DR + 0.145, 0.337]]) { const g = new THREE.BoxGeometry(LT * 0.985, h, d, 4, 1, 1); g.translate(XA + (i + 0.5) * LT, y, z); const m = new THREE.Mesh(g, wet); skin(m, () => place(T.positionLocal, T.sign(T.float(XA + (i + 0.5) * LT).sub(U.at)))); ballast.add(m); }
  return { U, ballast, y: (x, w) => { const q = clamp((x + 2) * 10, 0, 39.99), i = Math.floor(q); return mix(w[i], w[i + 1], q - i); } };
}
/** Stretches a shape along x and cuts its triangles at the given places, so that long pieces can follow a curve. */
function slices(THREE, g, planes) {
  const { position, normal, color } = g.attributes, I = g.index, n = I ? I.count : position.count, P = [], Q = [], C = [], S = [];
  const read = (i) => { const x = position.getX(i), k = slope(x), nx = normal.getX(i) / k, ny = normal.getY(i), nz = normal.getZ(i), l = Math.hypot(nx, ny, nz) || 1; return [stretch(x), position.getY(i), position.getZ(i), nx / l, ny / l, nz / l, ...(color ? [color.getX(i), color.getY(i), color.getZ(i)] : [])]; };
  const cut = (poly, at, keep) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], u = keep * (a[0] - at), v = keep * (b[0] - at); if (u >= 0) out.push(a); if ((u > 1e-9 && v < -1e-9) || (u < -1e-9 && v > 1e-9)) { const t = u / (u - v); out.push(a.map((q, j) => q + t * (b[j] - q))); } } return out; };
  const emit = (poly) => { if (poly.length < 3) return; let mid = 0; for (const v of poly) mid += v[0] / poly.length; for (let i = 1; i < poly.length - 1; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) { P.push(v[0], v[1], v[2]); Q.push(v[3], v[4], v[5]); if (color) C.push(v[6], v[7], v[8]); S.push(mid); } };
  for (let i = 0; i < n; i += 3) {
    let poly = [0, 1, 2].map((j) => read(I ? I.getX(i + j) : i + j)); const lo = Math.min(poly[0][0], poly[1][0], poly[2][0]), hi = Math.max(poly[0][0], poly[1][0], poly[2][0]);
    for (const at of planes) if (at > lo + 1e-6 && at < hi - 1e-6) { emit(cut(poly, at, -1)); poly = cut(poly, at, 1); }
    emit(poly);
  }
  const out = new THREE.BufferGeometry(), put = (name, list, k) => out.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), k));
  put('position', P, 3); put('normal', Q, 3); if (color) put('color', C, 3); put('mid', S, 1);
  return out;
}

const PLANS = { empty: [0, 0, 0, 0, 0, 0], ballast: [0, 0, 0, 0, 0, 0], middle: [0, 0, 1, 1, 0, 0], ends: [1, 0, 0, 0, 0, 1], all: [1, 1, 1, 1, 1, 1] };
const LARGER = 40, K = 1.85; // the bend is drawn 40 times too large · scene units per model unit, so one scene unit is 43 m

function loading(s) {
  const { p } = s, root = s.add(s.group()), hull = s.group(), ship = tanker(s, { l: 4 * K, cutaway: true, tanks: TANKS, level: 0 }); root.add(hull); hull.add(ship);
  const bodies = ship.children.slice(-1 - TANKS, -1), bend = bendable(s, ship, bodies); ship.screw.position.x = stretch(ship.screw.position.x); ship.screw.scale.x = 0.8;
  const sea = water(s, { w: 9.4, d: 2.9, h: 1.5, nx: 90, nz: 10, opacity: 0.3 }); root.add(sea);
  root.add(s.box(9.4, 0.16, 2.9, '#dcc794', { tex: 'sand', r: 0, at: [0, -1.56, 0], cast: false })); // its top lies just above the bottom of the water, or the two would flicker
  const jetty = terminal(s); root.add(jetty.g);
  // Loads as arrows: weight above the deck, push of the water below the keel; both in tonnes per metre and to one scale.
  const n = 13, red = Array.from({ length: n }, () => { const a = s.arrow('hot', { r: 0.03 }); root.add(a); return a; }), green = red.map(() => { const a = s.arrow('good', { r: 0.034, plain: true }); root.add(a); return a; });
  s.label('weight', () => root.visible && red[tagAt].visible && [red[tagAt].position.x, red[tagAt].position.y, red[tagAt].position.z], { side: 'top', tone: 'hot' });
  s.label('push of the water', () => root.visible && green[9].visible && [green[9].position.x, green[9].position.y, green[9].position.z], { side: 'bottom', tone: 'good' });
  s.label('stern', () => root.visible && [-3.75, 0.55, 0.3], { side: 'left', plain: true }); s.label('bow', () => root.visible && [3.8, 0.45, 0.3], { side: 'right', plain: true });
  let fill = PLANS.middle.map(() => 0), goal = [...PLANS.middle], ballast = 0, guess = null, st = balance(weights(fill, 0), () => 0), w = Array(42).fill(0), key = '', broken = 0, side = 1, at = 0, over = 0, T = 0, clock = 1, tagAt = 6, peak = [0, 0], last = null; // last: the loads at the moment of breaking
  const world = (x, y, z) => { const u = x * K, q = (y + bend.y(x, w) - (broken ? side * broken * (Math.abs(x - at) - 1) : 0)) * K; return hull.localToWorld(new s.THREE.Vector3(u, q, z * K)); };
  const boxes = PLANS.all.map((_, i) => { const b = s.box(LT * K * 0.96, 0.6, 0.62, 'white', { r: 0, opacity: 0.01, cast: false, receive: false, at: [(XA + (i + 0.5) * LT) * K, -0.05, 0.33] }); b.material = b.material.clone(); b.material.opacity = 0; b.material.colorWrite = false; hull.add(b); s.onClick(b, () => { const to = goal[i] > 0.5 ? 0 : 100; s.set('tank', i + 1); s.set('level', to); }); return b; });
  const heavy = () => { let j = 0; for (let i = 0; i < TANKS; i++) if (fill[i] > fill[j] + 0.01) j = i; return j; };
  s.anchor('deck', () => root.visible && world(-0.62, 0.15, 0.2)); s.anchor('keel', () => root.visible && world(0.75, -0.24, 0.3)); s.anchor('down', () => root.visible && red[tagAt].visible && [red[tagAt].position.x, red[tagAt].position.y - 0.12, red[tagAt].position.z]);
  s.anchor('crack', () => root.visible && world(broken ? at : st.at, side > 0 ? 0.1 : -0.1, 0.33)); s.anchor('sea', () => root.visible && [st.at * K, eta(st.at) / M * K, 1.6]);
  s.anchor('tankMid', () => root.visible && world(XA + 2.5 * LT, -0.02, 0.31)); s.anchor('tankEnd', () => root.visible && world(XA + 5.5 * LT, -0.02, 0.31));
  const eta = (x) => (p.waves / 2) * Math.cos((Math.PI / 2) * x - T); // a wave as long as the ship
  const mend = () => { broken = 0; bend.U.kink.value = 0; bend.U.at.value = 9; over = 0; key = ''; peak = [0, 0]; };
  return {
    root, mend,
    plan(v) { if (v !== 'own') { goal = [...PLANS[v]]; s.set('level', goal[p.tank - 1] * 100); } mend(); },
    pick(v) { s.set('level', Math.round(goal[v - 1] * 100)); },
    level(v) { if (Math.abs(goal[p.tank - 1] * 100 - v) < 0.5) return; goal[p.tank - 1] = v / 100; mend(); if (p.plan !== 'own' && PLANS[p.plan][p.tank - 1] * 100 !== v) s.set('plan', 'own'); },
    update(dt, t) {
      let moving = false; for (let i = 0; i < TANKS; i++) { const d = clamp(goal[i] - fill[i], -0.24 * dt, 0.24 * dt); if (Math.abs(d) > 1e-6) { fill[i] += d; ship.fill(i, fill[i]); moving = true; } } bend.ballast.visible = ballast > 0.02; bend.ballast.children.forEach((m) => { m.material.opacity = 0.55 * ballast; }); { const d = clamp((p.plan === 'ballast' ? 1 : 0) - ballast, -0.3 * dt, 0.3 * dt); if (Math.abs(d) > 1e-6) { ballast += d; moving = true; } }
      // A wave as long as the ship passes every 14 seconds; here it runs three times faster.
      if (p.waves > 0) T += dt * 1.32; const now = `${fill}|${ballast}|${p.waves}|${p.waves > 0 ? T : 0}`;
      if (now !== key) {
        key = now; st = balance(weights(fill, ballast), eta, guess); guess = [st.d, st.tr]; const y = bent(st.B); for (let i = 0; i <= 40; i++) w[i] = (y[i * 3] * LARGER) / M; w[41] = w[40]; w.forEach((v, i) => { bend.U.w.array[i] = v; });
        peak = moving ? [0, 0] : [Math.min(peak[0], st.top), Math.max(peak[1], st.top)];
      }
      if (!broken && Math.abs(st.top) > BREAK && !moving) { over += dt; if (over > 0.25) { broken = 1e-4; last = st; side = Math.sign(st.top); at = XA + Math.round((st.at - XA) / LT) * LT; s.announce('The hull breaks in two.'); } }
      if (broken) { broken = Math.min(0.2, broken + dt * (0.02 + broken * 0.9)); bend.U.kink.value = side * broken; bend.U.at.value = at; }
      hull.position.y = ((DR * M - st.d) / M) * K; hull.rotation.z = -Math.atan(st.tr / M);
      ship.screw.position.y = -0.63 * DR + bend.y(-1.55, w) - (broken ? side * broken * (Math.abs(-1.55 - at) - 1) : 0);
      const calm = p.waves < 0.25; jetty.g.visible = calm; if (calm) jetty.reach(world(0.26, 0.2, -0.3));
      sea.set((x, z) => ((eta(x / K) / M) * K + (calm ? 0.004 : 0.012 * p.waves * 0.2) * Math.sin(x * 9 + z * 3 + t * 2)));
      let best = -1; for (let i = 0; i < n; i++) {
        const x = -1.86 + (i / (n - 1)) * 3.72, j = Math.round(((x + 2) / 4) * (N - 1)), avg = (a) => (a[j - 2] + a[j - 1] + a[j] + a[j + 1] + a[j + 2]) / 5, W = avg(st.w), B = avg(st.b), top = world(x, 0.17, 0.12), low = world(x, -0.245, 0.12), k = 1 / 1250;
        red[i].set([top.x, top.y + W * k, top.z], [top.x, top.y + 0.01, top.z]); green[i].set([low.x, low.y - B * k, low.z], [low.x, low.y - 0.01, low.z]); if (W > best) { best = W; if (i > 1 && i < n - 1) tagAt = i; }
      }
      if ((clock += dt) < 0.1) return; clock = 0;
      const cargo = fill.reduce((a, b) => a + b) * CAP, hog = st.top > 0, m = Math.abs(st.top), top = calm ? st.top : Math.abs(peak[0]) > peak[1] ? peak[0] : peak[1];
      s.read('a', `${fmt(Math.round(cargo / 1000) * 1000)} t of oil, draught ${fmt(st.d, 1)} m`); s.read('b', broken ? 'The steel gave way' : `${fmt(m, 1)} GN·m, ${hog ? 'bent up in the middle' : 'bent down in the middle'}`);
      s.read('c', calm ? `${fmt(top > 0 ? HOG : -SAG, 1)} GN·m in port, breaks at about ${BREAK}` : `Breaks at about ${BREAK} GN·m`);
      s.read('d', broken ? 'Broken in two' : calm ? (moving ? 'Loading …' : st.top > HOG || st.top < SAG ? 'Too much: it must not sail like this' : 'Within the limit') : m > BREAK * 0.8 ? 'Close to breaking' : 'Holds on the wave');
    },
    chart(ctx, W, H, c) {
      const st0 = broken ? last : st, L = 58, R = 12, wd = W - L - R, h0 = 12, gap = 8, hs = (H - 26 - 2 * gap - h0) / 3.6, rows = [[h0, hs * 1.1], [h0 + hs * 1.1 + gap, hs * 0.8], [h0 + 1.9 * hs + 2 * gap, hs * 1.7]], mx = (x) => L + ((x + 2) / 4) * wd;
      const line = (data, y0, h, lo, hi, color, width = 2, fill2) => { const my = (v) => y0 + h - ((clamp(v, lo, hi) - lo) / (hi - lo)) * h; ctx.beginPath(); data.forEach((v, i) => (i ? ctx.lineTo(mx(X[i]), my(v)) : ctx.moveTo(mx(X[i]), my(v)))); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); if (fill2) { ctx.lineTo(mx(2), my(0)); ctx.lineTo(mx(-2), my(0)); ctx.closePath(); ctx.globalAlpha = 0.14; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; } return my; };
      const base = (y) => { ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + wd, y); ctx.stroke(); }, small = { size: 11 };
      { const [y, h] = rows[0]; base(y + h); line(st0.w, y, h, 0, 1500, c.hot, 2, true); line(st0.b, y, h, 0, 1500, c.good, 2, true); label(ctx, 'weight', L + 6, y + 10, { ...small, color: c.hot }); label(ctx, 'push of the water', L + 52, y + 10, { ...small, color: c.good }); label(ctx, 't per m', L - 6, y + 10, { ...small, color: c.muted, align: 'right' }); }
      { const [y, h] = rows[1], my = line(st0.V, y, h, -350, 350, c.ink, 1.8, true); base(my(0)); label(ctx, 'shear force', L + 6, y + 10, { ...small, color: c.ink }); label(ctx, '±350 MN', L - 6, y + h / 2 + 4, { ...small, color: c.muted, align: 'right' }); }
      { const [y, h] = rows[2], my = line(st0.B, y, h, -24, 24, broken || Math.abs(st0.top) > BREAK ? c.bad : c.accent, 2.6, true); base(my(0)); for (const [v, d, col] of [[HOG, [5, 4], c.warn], [SAG, [5, 4], c.warn], [BREAK, [], c.bad], [-BREAK, [], c.bad]]) { ctx.setLineDash(d); ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(L + wd, my(v)); ctx.stroke(); } ctx.setLineDash([]);
        label(ctx, 'bending', L + 6, my(BREAK) + 14, { ...small, color: c.accent }); label(ctx, 'breaks', L + wd - 4, my(BREAK) - 4, { ...small, color: c.bad, align: 'right' }); label(ctx, 'limit in port', L + wd - 4, my(HOG) - 4, { ...small, color: c.warn, align: 'right' }); label(ctx, `+${BREAK}`, L - 6, my(BREAK) + 4, { ...small, color: c.muted, align: 'right' }); label(ctx, '0', L - 6, my(0) + 4, { ...small, color: c.muted, align: 'right' }); label(ctx, `−${BREAK}`, L - 6, my(-BREAK) + 4, { ...small, color: c.muted, align: 'right' }); }
      label(ctx, 'stern', L, H - 4, { ...small, color: c.muted }); label(ctx, 'bow', L + wd, H - 4, { ...small, color: c.muted, align: 'right' }); label(ctx, 'along the ship →', L + wd / 2, H - 4, { ...small, color: c.muted, align: 'center' });
    },
  };
}

/** Loading jetty behind the ship: a deck on piles, three loading arms, mooring dolphins with their bridges. .reach(point) moves the arms to the ship. */
function terminal(s) {
  const g = s.group(), y = 0.24, z = -1.18, box = (w, h, d, c, x, yy, zz, o) => { const m = s.box(w, h, d, c, { at: [x, yy, zz], ...o }); g.add(m); return m; };
  box(2.1, 0.07, 0.5, 'concrete', 0.48, y, z); box(7.6, 0.035, 0.1, 'concrete', 0.2, y, z - 0.12);
  const piles = s.many(new s.THREE.CylinderGeometry(0.028, 0.028, 1.74, 14), 26, 'iron', { rough: 0.6 }); g.add(piles.mesh); let n = 0; for (let i = 0; i < 6; i++) for (const q of [-0.16, 0.16]) piles.at(n++, -0.42 + i * 0.36, y - 0.88, z + q);
  for (const x of [-3.4, -1.9, 2.6, 3.8]) { box(0.36, 0.09, 0.34, 'concrete', x, y, z + 0.02); for (const [a, b] of [[-0.1, -0.09], [0.1, -0.09], [0, 0.1]]) piles.at(n++, x + a, y - 0.88, z + 0.02 + b); for (const q of [-0.05, 0.05]) g.add(s.cyl(0.018, 0.06, 'black', { at: [x + q, y + 0.07, z + 0.05] })); } piles.done();
  for (let i = 0; i < 5; i++) box(0.09, 0.26, 0.05, 'black', -0.42 + i * 0.45, y - 0.12, z + 0.28); // fenders
  // Control house with windows, pipes to the shore, rails and lamps.
  box(0.34, 0.2, 0.22, 'white', 1.24, y + 0.135, z - 0.05); box(0.4, 0.02, 0.28, 'steel', 1.24, y + 0.245, z - 0.05); box(0.3, 0.07, 0.01, '#26333f', 1.24, y + 0.165, z + 0.062, { rough: 0.1, r: 0 });
  for (const q of [0, 0.045, 0.09]) g.add(s.cyl(0.015, 3.6, q ? 'steel' : 'orange', { at: [-1.6, y + 0.055, z - 0.2 + q], rot: [0, 0, Math.PI / 2], seg: 12 }));
  for (const x of [-0.45, 1.46]) { const l = lamp(s, { h: 0.62 }); l.position.set(x, y + 0.035, z - 0.18); g.add(l); }
  const arms = [0.18, 0.46, 0.74].map((x) => { g.add(s.cyl(0.032, 0.34, 'white', { at: [x, y + 0.2, z + 0.1], top: 0.026 }), s.cyl(0.05, 0.03, 'steel', { at: [x, y + 0.05, z + 0.1] }), s.box(0.07, 0.09, 0.1, 'iron', { at: [x, y + 0.42, z - 0.06] })); const a = s.rope(3, 'orange', { r: 0.017 }); g.add(a.bodies.mesh, a.joints.mesh); return [x, a]; });
  return { g, reach(q) { arms.forEach(([x, a]) => { const top = [x, y + 0.4, z + 0.1], end = [x + (q.x - 0.46) * 0.6, q.y + 0.02, q.z]; const up = Math.max(top[1], end[1]) + 0.42; a.set([[x, y + 0.42, z - 0.06], top, [(x + end[0]) / 2, up, (top[2] + end[2]) / 2 + 0.02], end]); }); } };
}

// ---------- the load line mark on the side of a small ship ----------

// A cargo ship 90 m long, small enough to need every one of the marks. Drawn in metres; the summer line is at y = 0.
const SMALL = { l: 90, b: 15.2, cb: 0.78, t: 6, deck: 1.5, own: 1860 }; // draught to the summer line, height of the deck above it, tonnes of ship, fuel and stores
const FULLER = 1.115; // the hull is wider higher up: volume grows as draught to this power
const volume = (d) => SMALL.l * SMALL.b * SMALL.cb * SMALL.t * (d / SMALL.t) ** FULLER, draught = (tonnes, rho) => SMALL.t * (tonnes / (rho / 1000) / volume(SMALL.t)) ** (1 / FULLER);
const FRESH = draught(volume(SMALL.t) * SEA, 1000) - SMALL.t; // how much deeper the same ship lies in fresh water: 0.134 m
const STEP = SMALL.t / 48; // tropical and winter line: one forty-eighth of the summer draught up or down
const MARKS = { S: 0, T: STEP, W: -STEP, WNA: -STEP - 0.05, F: FRESH, TF: FRESH + STEP };
const SEAS = { T: 'tropical seas', S: 'summer', W: 'winter', WNA: 'winter, North Atlantic' };
// Strokes of the welded letters and figures, in a box 0.6 wide and 1 high.
const SIGNS = {
  0: [[0.1, 0, 0, 0.2, 0, 0.8, 0.1, 1, 0.5, 1, 0.6, 0.8, 0.6, 0.2, 0.5, 0, 0.1, 0]], 2: [[0, 0.78, 0.1, 1, 0.5, 1, 0.6, 0.8, 0.55, 0.58, 0, 0, 0.6, 0]], 4: [[0.45, 0, 0.45, 1, 0, 0.32, 0.6, 0.32]], 5: [[0.56, 1, 0.08, 1, 0.04, 0.56, 0.45, 0.6, 0.6, 0.4, 0.58, 0.15, 0.45, 0, 0, 0.04]],
  6: [[0.52, 1, 0.12, 0.7, 0, 0.3, 0.12, 0, 0.48, 0, 0.6, 0.25, 0.48, 0.5, 0.05, 0.46]], 8: [[0.3, 0.53, 0.08, 0.68, 0.1, 0.94, 0.3, 1, 0.5, 0.94, 0.52, 0.68, 0.3, 0.53, 0.02, 0.35, 0.05, 0.06, 0.3, 0, 0.55, 0.06, 0.58, 0.35, 0.3, 0.53]],
  M: [[0, 0, 0, 1, 0.3, 0.42, 0.6, 1, 0.6, 0]], S: [[0.58, 0.85, 0.42, 1, 0.12, 1, 0.02, 0.8, 0.1, 0.58, 0.5, 0.45, 0.6, 0.22, 0.46, 0, 0.14, 0, 0, 0.15]], T: [[0, 1, 0.6, 1], [0.3, 1, 0.3, 0]], F: [[0, 0, 0, 1, 0.58, 1], [0, 0.54, 0.45, 0.54]], W: [[0, 1, 0.15, 0, 0.3, 0.7, 0.45, 0, 0.6, 1]], N: [[0, 0, 0, 1, 0.6, 0, 0.6, 1]], A: [[0, 0, 0.3, 1, 0.6, 0], [0.12, 0.36, 0.48, 0.36]],
};

function loadLines(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), W = 9, dark = s.c.dark, hull = s.group(); root.add(hull);
  // Side of the ship: plates with their seams, streaks below the scuppers, red paint below.
  const style = (c) => `#${s.tone(c).getHexString()}`, rand = s.rng(4), low = -2.75, high = SMALL.deck, paint = s.paint(1536, 736, (ctx, w, h) => {
    const y = (m) => ((high - m) / (high - low)) * h, blue = s.tone('#2b4763').getStyle(), red = s.tone('#a8402f').getStyle();
    ctx.fillStyle = blue; ctx.fillRect(0, 0, w, h); ctx.fillStyle = red; ctx.fillRect(0, y(-0.78), w, h);
    for (let i = 0; i < 260; i++) { ctx.globalAlpha = 0.05 * rand(); ctx.fillStyle = rand() < 0.5 ? '#ffffff' : '#000000'; ctx.fillRect(rand() * w, rand() * h, 30 + rand() * 190, 6 + rand() * 40); }
    for (const x of [1.35, 4.1, 7.4]) for (let i = 0; i < 26; i++) { const a = rand(), g = ctx.createLinearGradient(0, 0, 0, h * (0.2 + 0.5 * a)); g.addColorStop(0, 'rgba(120,62,28,.5)'); g.addColorStop(1, 'rgba(120,62,28,0)'); ctx.globalAlpha = 0.5 * rand(); ctx.fillStyle = g; ctx.fillRect((x / W) * w + (rand() - 0.5) * 34, y(1.32), 1 + rand() * 3, h * (0.2 + 0.5 * a)); }
    ctx.globalAlpha = 0.7; for (let i = 0; i < 700; i++) { const t = rand() ** 2; ctx.fillStyle = ['#4d5a34', '#6c4a35', '#7d2f24'][Math.floor(rand() * 3)]; ctx.globalAlpha = 0.25 * rand(); ctx.fillRect(rand() * w, y(-0.9 - t * 1.8), 4 + rand() * 16, 1 + rand() * 4); } // growth
    ctx.globalAlpha = 1; const seam = (x, yy, ww, hh) => { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, yy, ww, hh); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x, yy - 1.6, ww > hh ? ww : 1.4, ww > hh ? 1.4 : hh); };
    for (const m of [0.72, -0.62, -1.9]) seam(0, y(m), w, 2.4); for (const [x, a, b] of [[2.45, high, 0.72], [6.7, high, 0.72], [0.9, 0.72, -0.62], [7.75, 0.72, -0.62], [3.1, -0.62, -1.9], [6.2, -1.9, low]]) seam((x / W) * w, y(a), 2.4, y(b) - y(a));
  });
  hull.add(Object.assign(s.textured(new THREE.PlaneGeometry(W, high - low), paint, { rough: 0.55, cast: false }), {}));
  hull.children[0].position.set(0, (high + low) / 2, 0.001);
  const box = (w, h, d, c, x, y, z, o) => { const m = s.box(w, h, d, c, { at: [x, y, z], ...o }); hull.add(m); return m; };
  box(W, high - low, 0.03, '#2b4763', 0, (high + low) / 2, -0.016, { r: 0 }); box(W, 0.03, 3.4, '#8a4b3f', 0, high - 0.015, -1.7, { r: 0, rough: 0.85 }); // side and deck
  // Behind the cut ends: frames, a stringer and the inner side.
  for (const k of [-1, 1]) { box(0.02, high - low, 3.3, '#8f8877', k * (W / 2 - 0.35), (high + low) / 2, -1.7, { r: 0 }); for (const y of [1.2, 0.55, -0.1, -0.75, -1.4, -2.05]) box(0.4, 0.02, 0.2, '#b7af9b', k * (W / 2 - 0.18), y, -0.13, { r: 0 }); }
  box(W, 0.05, 0.1, '#2b4763', 0, high + 0.02, -0.05, { r: 0.02 });
  // Rail, hatch with its cover, vents, bollards.
  const posts = s.many(new THREE.CylinderGeometry(0.022, 0.026, 1.05, 10), 13, 'white', { rough: 0.5 }); hull.add(posts.mesh); for (let i = 0; i < 13; i++) posts.at(i, -4.32 + i * 0.72, high + 0.52, -0.12); posts.done();
  for (const [y, r] of [[1.04, 0.024], [0.68, 0.014], [0.34, 0.014]]) hull.add(s.cyl(r, W - 0.3, 'white', { at: [0, high + y, -0.12], rot: [0, 0, Math.PI / 2], seg: 12, rough: 0.5 }));
  box(6.2, 0.85, 1.7, '#c9c2ae', -0.7, high + 0.42, -2.45); for (let i = 0; i < 9; i++) box(0.05, 0.75, 0.12, '#b7af9b', -3.6 + i * 0.72, high + 0.42, -1.56); for (let i = 0; i < 4; i++) box(1.52, 0.16, 1.9, '#3f6b57', -3.0 + i * 1.55, high + 0.94, -2.45, { r: 0.03 });
  for (const x of [2.9, 3.25]) hull.add(s.cyl(0.11, 0.42, 'black', { at: [x, high + 0.2, -0.75] }), s.cyl(0.15, 0.05, 'black', { at: [x, high + 0.42, -0.75] })); box(0.75, 0.05, 0.4, 'black', 3.07, high + 0.02, -0.75);
  hull.add(s.lathe([[0.1, 0], [0.1, 0.55], [0.24, 0.6], [0.26, 0.68], [0.16, 0.8], [0, 0.83]], '#d8cfb4', { at: [4.0, high, -1.35] }));
  const guard = person(s, { h: 1.78, shirt: 'orange', trousers: '#34435e', sleeves: 'long', shoes: 'black' }); guard.position.set(1.75, high, -0.46); guard.pose({ lArm: [-0.75, 0, 0.1], rArm: [-0.75, 0, -0.1], lFore: [-0.35, 0, 0], rFore: [-0.35, 0, 0], head: [0.5, 0, 0], body: [0.12, 0, 0] }); guard.joints.head.add(s.ball(0.128, 'white', { at: [0, 0.18, 0.005], rough: 0.35 })); root.add(guard);

  // The mark, as the rules draw it: ring 300 mm wide, lines 25 mm thick; the upper edge of each line counts.
  const strokes = [], add = (x0, y0, x1, y1, w) => strokes.push([x0, y0, x1, y1, w]);
  const write = (text, x, y, h, w = 0.014) => { for (const ch of String(text)) { for (const l of SIGNS[ch] || []) for (let i = 0; i < l.length - 2; i += 2) add(x + l[i] * h, y + l[i + 1] * h, x + l[i + 2] * h, y + l[i + 3] * h, w); x += h * (ch === '1' ? 0.4 : 0.82); } };
  hull.add(s.ring(0.1375, 0.0125, 'white', { at: [0, 0, 0.004], rough: 0.6, cast: false })); const V = 0.54, bar = (x0, x1, top) => add(x0, top - 0.0125, x1, top - 0.0125, 0.025);
  bar(-0.225, 0.225, 0); bar(-0.15, 0.15, SMALL.deck - 0.06); add(V, MARKS.WNA - 0.025, V, MARKS.TF, 0.025);
  for (const [k, y] of Object.entries(MARKS)) { const back = k === 'F' || k === 'TF'; bar(back ? V - 0.23 : V, back ? V : V + 0.23, y); const h = 0.07; if (back) write(k, V - 0.25 - k.length * h * 0.82, y - 0.045, h, 0.012); else write(k, V + 0.26 + (k === 'WNA' ? 0.08 : 0), y - (k === 'WNA' ? 0.055 : 0.04), h, 0.012); }
  for (let d = 4.2; d < 6.95; d += 0.2) { const y = d - SMALL.t, whole = Math.abs(d - Math.round(d)) < 0.01, x = -1.35; write(whole ? `${Math.round(d)}M` : String(Math.round((d % 1) * 10)), x, y, 0.1, 0.02); }
  const welds = s.many(new THREE.BoxGeometry(1, 1, 1), strokes.length, 'white', { rough: 0.6, cast: false }), q = new THREE.Quaternion(), axis = new THREE.Vector3(0, 0, 1); hull.add(welds.mesh);
  strokes.forEach(([x0, y0, x1, y1, w], i) => { const l = Math.hypot(x1 - x0, y1 - y0); welds.turn(i, (x0 + x1) / 2, (y0 + y1) / 2, 0.006, [l + w * 0.7, w, 0.01], q.setFromAxisAngle(axis, Math.atan2(y1 - y0, x1 - x0))); }); welds.done();
  const glow = s.box(1, 0.05, 0.012, 'warn', { r: 0, plain: true }); hull.add(glow);

  const sea = water(s, { w: W, d: 2.7, h: 2.75, nx: 80, nz: 18, opacity: 0.5 }); sea.position.z = 1.37; root.add(sea);
  const boat = tender(s); root.add(boat);
  const free = [s.arrow('accent', { r: 0.022 }), s.arrow('accent', { r: 0.022 })]; root.add(...free);
  s.label('freeboard', () => root.visible && [-0.5, (level + SMALL.deck) / 2 + 0.12, 0.12], { side: 'left', tone: 'accent' });
  const tag = s.label('', () => root.visible && [V + (p.zone === 'WNA' ? 0.62 : 0.42), MARKS[p.zone], 0.02], { side: 'right', tone: 'warn' }); const river = s.label('fresh water', () => root.visible && p.salt < 1012 && [V - 0.4, MARKS.F, 0.02], { side: 'left', tone: 'warn' });
  let level = -1, clock = 1, now = null, high2 = 0;
  const state = () => { const total = SMALL.own + p.cargo, d = draught(total, p.salt), may = SMALL.t + MARKS[p.zone] + (FRESH * (1025 - p.salt)) / 25; return { d, may, spare: (volume(may) * p.salt) / 1000 - total }; };
  s.anchor('ring', () => root.visible && [0.1, 0.1, 0.02]); s.anchor('fresh', () => root.visible && [V - 0.15, MARKS.F, 0.02]); s.anchor('winter', () => root.visible && [V + 0.12, MARKS.W, 0.02]); s.anchor('deckline', () => root.visible && [0.05, SMALL.deck - 0.07, 0.02]); s.anchor('surface', () => root.visible && [1.15, level, 0.15]); s.anchor('numbers', () => root.visible && [-1.28, level + 0.3, 0.02]); s.anchor('reader', () => root.visible && boat.visible && [boat.position.x + 0.1, level + 1.2, 1.35]);
  return {
    root,
    update(dt, t) {
      now = state(); const to = now.d - SMALL.t; level = level < -0.99 ? to : level + (to - level) * Math.min(1, dt * 3);
      const rough = p.salt < 1012 ? 0.015 : { T: 0.06, S: 0.1, W: 0.3, WNA: 0.52 }[p.zone]; high2 += (rough - high2) * Math.min(1, dt * 1.5);
      const wave = (x, z) => level + high2 * (0.62 * Math.sin(x * 0.55 - t * 1.5) + 0.26 * Math.sin(x * 1.3 + z * 0.6 - t * 2.1) + 0.14 * Math.sin(x * 2.9 - z * 1.7 - t * 3)); sea.set(wave);
      boat.visible = high2 < 0.17; const by = wave(2.75, 1.4); boat.position.set(2.75, by, 1.45); boat.rotation.set(0.02 * Math.sin(t * 1.3), Math.PI, 0.03 * Math.sin(t * 1.1) + high2 * 0.2 * Math.cos(t * 1.5));
      const back = p.salt < 1012, y = back ? MARKS.F : MARKS[p.zone]; glow.scale.x = 0.27; glow.position.set(back ? V - 0.115 : V + 0.115, y - 0.0125, 0.002);
      free[0].set([-0.42, level + 0.3, 0.12], [-0.42, SMALL.deck - 0.03, 0.12]); free[1].set([-0.42, level + 0.4, 0.12], [-0.42, level + 0.02, 0.12]);
      if ((clock += dt) < 0.1) return; clock = 0; tag.set(SEAS[p.zone]);
      s.read('a', `${fmt(p.cargo)} t of cargo, draught ${fmt(now.d, 2)} m`); s.read('b', `${fmt(SMALL.t + SMALL.deck - now.d, 2)} m`); s.read('c', `${fmt(now.may, 2)} m of draught in this water`);
      s.read('d', now.spare > 6 ? `Room for ${fmt(Math.round(now.spare / 10) * 10)} t more` : now.spare > -6 ? 'Loaded exactly to the line' : `Overloaded by ${fmt(Math.round(-now.spare / 10) * 10)} t`);
    },
    chart(ctx, w, h, c) {
      const L = 58, R = 16, T0 = 14, B0 = 26, mx = (r) => L + ((r - 1000) / 25) * (w - L - R), my = (d) => T0 + ((d - 4.9) / 1.95) * (h - T0 - B0), total = SMALL.own + p.cargo, small = { size: 11 }; if (!now) return;
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const d of [5, 5.5, 6, 6.5]) { ctx.beginPath(); ctx.moveTo(L, my(d)); ctx.lineTo(w - R, my(d)); ctx.stroke(); label(ctx, `${fmt(d, 1)} m`, L - 8, my(d) + 4, { ...small, color: c.muted, align: 'right' }); }
      const line = (fn, color, width, dash = []) => { ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); for (let i = 0; i <= 25; i++) ctx[i ? 'lineTo' : 'moveTo'](mx(1000 + i), my(fn(1000 + i))); ctx.stroke(); ctx.setLineDash([]); };
      line((r) => SMALL.t + MARKS[p.zone] + (FRESH * (1025 - r)) / 25, c.warn, 2, [6, 4]); line((r) => draught(total, r), now.spare < -6 ? c.bad : c.accent, 2.8); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.salt), my(now.d), 5, 0, 7); ctx.fill();
      label(ctx, 'deepest allowed', L + 8, my(now.may + (FRESH * (p.salt - 1000)) / 25) + (now.spare > 0 ? 16 : -7), { ...small, color: c.warn }); label(ctx, 'this ship', w - R - 6, my(draught(total, 1025)) + (now.spare > 0 ? -8 : 17), { ...small, color: now.spare < -6 ? c.bad : c.accent, align: 'right' });
      label(ctx, 'draught', L - 8, T0 - 2, { ...small, color: c.muted, align: 'right' }); label(ctx, 'river', L, h - 6, { ...small, color: c.muted }); label(ctx, 'open sea', w - R, h - 6, { ...small, color: c.muted, align: 'right' }); label(ctx, 'density of the water →', (L + w - R) / 2, h - 6, { ...small, color: c.muted, align: 'center' });
    },
  };
}

/** Rubber boat with outboard engine and a surveyor who reads the marks; bow towards +x, floats at y = 0. */
function tender(s) {
  const g = s.group(), tube = [[-1.35, 0.17, 0.52], [-0.4, 0.17, 0.56], [0.5, 0.2, 0.5], [1.05, 0.28, 0.27], [1.22, 0.31, 0], [1.05, 0.28, -0.27], [0.5, 0.2, -0.5], [-0.4, 0.17, -0.56], [-1.35, 0.17, -0.52]];
  g.add(s.tube(tube, 0.17, '#d9d6cc', { seg: 90, rough: 0.5 }), s.tube(tube.map(([x, y, z]) => [x * 1.0, y + 0.02, z * 1.33 + (Math.abs(z) < 0.01 ? 0 : 0)]).slice(1, -1), 0.028, 'orange', { seg: 70 }));
  for (const z of [-0.52, 0.52]) g.add(s.cone(0.17, 0.26, '#d9d6cc', { at: [-1.47, 0.17, z], rot: [0, 0, Math.PI / 2] }));
  g.add(s.box(2.2, 0.05, 0.86, '#7c7d78', { at: [-0.25, 0.08, 0] }), s.box(0.06, 0.42, 0.9, '#8d8a84', { at: [-1.3, 0.22, 0] }), s.box(0.3, 0.1, 0.92, 'wood', { at: [-0.45, 0.36, 0] }));
  g.add(s.sculpt([{ ball: [-1.52, 0.72, 0], r: [0.2, 0.17, 0.14] }, { ball: [-1.5, 0.58, 0], r: [0.16, 0.12, 0.12] }], 'black', { cell: 0.03, melt: 0.08, rough: 0.35 }), s.box(0.1, 0.75, 0.07, 'black', { at: [-1.5, 0.15, 0] }), s.cyl(0.014, 0.5, 'black', { at: [-1.2, 0.68, 0.06], rot: [0, 0, Math.PI / 2 - 0.15] }));
  const who = person(s, { h: 1.72, shirt: 'yellow', trousers: '#34435e', sleeves: 'long', hairstyle: 'bun', hair: 'darkwood' }); who.position.set(0.1, 0.1, 0.02); who.rotation.y = 0.25; who.pose({ lArm: [-1.35, 0, 0.1], rArm: [-0.7, 0, -0.1], rFore: [-1.1, 0, 0], head: [0.1, 0, 0] }); g.add(who);
  who.joints.body.add(s.sculpt([{ ball: [0, 0.36, 0.1], r: [0.17, 0.2, 0.07] }, { ball: [0, 0.36, -0.1], r: [0.17, 0.2, 0.06] }], 'orange', { cell: 0.03, melt: 0.1, rough: 0.6 }));
  return g;
}

// ---------- the gas in a cargo tank ----------

const HIGH = 27, CELL = HIGH / 48, RICH = 0.35, AIR = 0.209, INERT = 0.04; // height of the tank and of one layer, m · vapour right above crude oil · oxygen in air and in inert gas (shares of the volume)
const SPREAD = 1.5, HOURS = 3; // mixing in m² per second of the lab, in which three hours of unloading pass: chosen for the model
const NOSE = [0.02, 0.11]; // below this share of oxygen no mixture burns
/** Can this mixture burn? Limits for crude oil vapour: 1 to 10 % in air, closing to a point at 11 % oxygen. */
const burns = (h, o) => o > NOSE[1] && h > 0.01 + ((0.207 - o) / 0.097) * 0.01 && h < NOSE[0] + ((o - NOSE[1]) / 0.078) * 0.08;

function atmosphere(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), rand = s.rng(9), W = 6.2, H = 4.5, D = 2.5, Y = 0.62, cream = '#cfc6ae', cut = 'yellow', box = (w, h, d, c, x, y, z, o, to = root) => { const m = s.box(w, h, d, c, { at: [x, y, z], ...o }); to.add(m); return m; };
  root.add(s.ground(0)); root.add(s.box(8.6, 0.16, 4.2, 'concrete', { at: [0, -0.08, 0] })); root.children.at(-2).position.y = -0.16;
  // A slice of the ship: double bottom, bulkheads, the inner side at the back, the deck. Cut plates are painted yellow.
  box(W + 0.7, 0.06, D + 0.2, 'brick', 0, 0.12, 0, { rough: 0.8 }); box(W + 0.5, 0.05, D + 0.1, cream, 0, Y - 0.025, 0); box(W + 0.7, 0.05, 0.05, cut, 0, 0.13, D / 2 + 0.08); box(W + 0.5, 0.05, 0.05, cut, 0, Y - 0.025, D / 2 + 0.05);
  for (let i = 0; i <= 12; i++) box(0.035, Y - 0.17, D, '#a79f8d', -W / 2 + (i * W) / 12, (Y + 0.12) / 2, 0, { r: 0 }); for (const z of [-0.8, 0.1, 1.0]) box(W, Y - 0.17, 0.03, '#b7af9b', 0, (Y + 0.12) / 2, z, { r: 0 });
  box(W + 0.4, H, 0.05, cream, 0, Y + H / 2, -D / 2); for (const x of [-W / 2 - 0.02, W / 2 + 0.02]) { const fold = [], n = 9; for (let i = 0; i < n; i++) for (const [u, d] of [[0, 0], [0.35, 0], [0.5, 1], [0.85, 1]]) fold.push([-D / 2 + ((i + u) / n) * D, d * 0.09]); fold.push([D / 2, 0]); const wall = [...fold, ...fold.map(([a, b]) => [a, b + 0.03]).reverse()]; const m = s.extrude(wall, H, cream, { rot: [Math.PI / 2, 0, Math.PI / 2] }); const g = s.group(m); g.position.set(x, Y + H / 2, 0); if (x > 0) g.rotation.y = Math.PI; root.add(g); box(0.05, H, 0.05, cut, x + Math.sign(x) * 0.02, Y + H / 2, D / 2 + 0.03); }
  for (const k of [-1, 1]) { box(0.05, H + Y, D + 0.1, '#2b3c52', k * (W / 2 + 0.38), (H + Y) / 2 + 0.1, 0, { r: 0 }); box(0.05, H + Y, 0.05, cut, k * (W / 2 + 0.38), (H + Y) / 2 + 0.1, D / 2 + 0.06); for (const y of [1.6, 2.7, 3.8]) box(0.36, 0.03, D, '#a79f8d', k * (W / 2 + 0.2), Y + y - 0.4, 0, { r: 0 }); }
  // Feet of a museum model.
  for (const x of [-2.6, 0, 2.6]) box(0.5, 0.1, D - 0.3, 'wood', x, 0.05, 0);
  const top = Y + H, deck = '#8a4b3f'; for (const [x0, x1] of [[-W / 2 - 0.42, -1.25], [1.25, W / 2 + 0.42]]) { box(x1 - x0, 0.06, D + 0.1, deck, (x0 + x1) / 2, top + 0.03, 0, { rough: 0.85 }); box(x1 - x0, 0.06, 0.05, cut, (x0 + x1) / 2, top + 0.03, D / 2 + 0.06); }
  const flaps = [-1, 1].map((k) => { const g = s.group(), h = s.group(); g.position.set(k * 1.25, top + 0.03, 0); box(1.25, 0.06, D + 0.1, deck, -k * 0.625, 0, 0, { rough: 0.85 }, h); box(1.25, 0.06, 0.05, cut, -k * 0.625, 0, D / 2 + 0.06, {}, h); for (const z of [-0.9, -0.3, 0.3, 0.9]) box(1.2, 0.1, 0.03, '#b7af9b', -k * 0.625, -0.08, z, { r: 0 }, h); g.add(h); root.add(g); return h; });
  // On deck: tank hatch, pipe for the inert gas with its valve, vent mast, cargo line, rail.
  const pipe = (pts, r, c) => { const m = s.tube(pts, r, c, { seg: 40, tension: 0.15 }); root.add(m); return m; }, dy = top + 0.06;
  root.add(s.cyl(0.2, 0.2, 'white', { at: [2.35, dy + 0.1, -0.35] }), s.cyl(0.24, 0.05, 'grey', { at: [2.35, dy + 0.22, -0.35] }), s.ring(0.07, 0.014, 'red', { at: [2.35, dy + 0.3, -0.35], rot: [Math.PI / 2, 0, 0] }));
  pipe([[-3.45, dy + 0.3, -0.75], [-2.7, dy + 0.3, -0.75], [-2.35, dy + 0.28, -0.75], [-2.3, dy + 0.05, -0.75], [-2.3, top - 0.35, -0.75]], 0.085, 'violet'); root.add(s.cyl(0.13, 0.05, 'violet', { at: [-2.95, dy + 0.3, -0.75], rot: [0, 0, Math.PI / 2] }), s.cyl(0.02, 0.2, 'steel', { at: [-2.95, dy + 0.48, -0.75] }), s.ring(0.09, 0.014, 'red', { at: [-2.95, dy + 0.58, -0.75], rot: [Math.PI / 2, 0, 0] }));
  root.add(s.cyl(0.05, 1.15, 'white', { at: [-1.6, dy + 0.57, -0.9] }), s.cyl(0.1, 0.14, 'red', { at: [-1.6, dy + 1.2, -0.9] }), s.cone(0.13, 0.1, 'grey', { at: [-1.6, dy + 1.32, -0.9] }));
  pipe([[3.45, dy + 0.18, 0.6], [2.95, dy + 0.18, 0.6], [2.72, dy + 0.12, 0.6], [2.7, dy - 0.1, 0.6], [2.7, Y + 0.45, 0.6], [2.7, Y + 0.2, 0.6]], 0.075, 'steel'); root.add(s.lathe([[0.075, 0.2], [0.09, 0.12], [0.19, 0.03]], 'steel', { at: [2.7, Y + 0.02, 0.6] }));
  const rail = s.many(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8), 14, 'white'); root.add(rail.mesh); for (let i = 0; i < 14; i++) rail.at(i, (i < 7 ? -3.45 : 1.35) + (i % 7) * 0.35, dy + 0.16, -D / 2 + 0.02); rail.done(); for (const x of [-2.4, 2.4]) for (const y of [0.31, 0.17]) root.add(s.cyl(0.011, 2.1, 'white', { at: [x, dy + y, -D / 2 + 0.02], rot: [0, 0, Math.PI / 2] }));
  // Ladder down the back wall, with its landings.
  for (const x of [-0.12, 0.12]) box(0.025, H - 0.1, 0.025, 'steel', -1.2 + x, Y + H / 2, -D / 2 + 0.12); const rungs = s.many(new THREE.BoxGeometry(0.24, 0.018, 0.018), 34, 'steel'); root.add(rungs.mesh); for (let i = 0; i < 34; i++) rungs.at(i, -1.2, Y + 0.12 + i * 0.128, -D / 2 + 0.12); rungs.done();

  const oilG = new THREE.BoxGeometry(W - 0.02, 1, D + 0.02); oilG.translate(0, 0.5, 0); const oil = s.mesh(oilG, s.tone('orange').lerp(s.tone('brown'), 0.55), { at: [0, Y, 0], rough: 0.22, cast: false }); root.add(oil);
  // Molecules, enormously enlarged: vapour of the oil (three lobes), oxygen, and the rest: nitrogen and carbon dioxide.
  const lobes = (list, name) => { const parts = list.map(([x, y, r]) => { const g = new THREE.IcosahedronGeometry(r, s.low ? 1 : 2); g.translate(x, y, 0); return g; }), P = [], Q = []; for (const g of parts) { P.push(...g.attributes.position.array); Q.push(...g.attributes.normal.array); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Q), 3)); const m = s.many(g, COUNT, name, { rough: 0.5, cast: false }); root.add(m.mesh); return m; };
  const COUNT = s.low ? 170 : 300, vapour = lobes([[-0.062, -0.02, 0.05], [0, 0.025, 0.05], [0.062, -0.02, 0.05]], 'orange'), oxygen = lobes([[-0.028, 0, 0.042], [0.028, 0, 0.042]], 'red'), rest = lobes([[-0.026, 0, 0.036], [0.026, 0, 0.036]], s.c.dark ? '#7f9cc0' : '#93add0');
  const dots = Array.from({ length: COUNT }, () => ({ x: rand(), y: rand(), z: rand(), u: rand(), v: [rand.gauss() * 0.05, rand.gauss() * 0.05, rand.gauss() * 0.08], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)) }));
  const fire = s.many('ball', 90, 'sun', { r: 0.34, plain: true, opacity: 0.55, cast: false }), puffs = Array.from({ length: 90 }, () => [(rand() - 0.5) * (W - 0.7), rand(), (rand() - 0.5) * (D - 0.7), 0.7 + rand() * 0.8]); root.add(fire.mesh);
  const flash = [0, 1, 2].map((i) => { const g = s.glow('sun', 3.2, { opacity: 0 }); g.position.set(-1.7 + i * 1.7, Y + 1.4, 0.3); root.add(g); return g; }), star = s.glow('yellow', 0.8, { opacity: 0 }); root.add(star);
  const flows = [0, 1, 2].map((i) => { const a = s.arrow('violet', { r: 0.03 }); root.add(a); return a; }), out = s.arrow('orange', { r: 0.05 }); root.add(out);
  s.label('inert gas', () => root.visible && p.gas === 'inert' && [-3.2, dy + 0.42, -0.75], { side: 'top', plain: true }); s.label('air', () => root.visible && p.gas === 'air' && [-3.2, dy + 0.42, -0.75], { side: 'top', plain: true });
  s.label('crude oil', () => root.visible && full > 0.2 && [-1.6, Y + (full * H) / 2, D / 2 + 0.05], { side: 'center', plain: true }); s.label('oil vapour', () => root.visible && share(1).h > 0.004 && spot(vapour), { side: 'right', tone: 'hot' }); s.label('oxygen', () => root.visible && spot(oxygen), { side: 'right', tone: 'bad' });
  s.label('27 m', () => root.visible && [W / 2 + 0.5, Y + H * 0.5, D / 2], { side: 'right', plain: true });

  // One layer of gas above the other, counted from the surface of the oil: share of vapour (h), of oxygen (o), and of oxygen in what is not vapour (r).
  let h = [], o = [], r = [], full = 0.98, wet = 1, phase = '', fireT = -1, from = null, burnt = false, torn = 0, clock = 1, step = 0, best = {};
  const layers = (q) => Math.max(1, Math.round(((1 - q) * HIGH) / CELL)), fresh = () => (p.gas === 'inert' ? INERT : AIR);
  const share = () => { let a = 0, b = 0; for (let i = 0; i < h.length; i++) { a += h[i]; b += o[i]; } return { h: a / h.length, o: b / o.length }; };
  const spot = (kind) => best[kind === vapour ? 'v' : 'x'];
  const start = () => { full = 0.98; wet = 1; phase = ''; h = Array(layers(full)).fill(RICH); r = h.map(fresh); o = h.map((v) => (1 - v) * fresh()); calm(); };
  const calm = () => { fireT = -1; burnt = false; };
  const mixing = (dt) => {
    const n = layers(full); while (h.length < n) { h.push(0); r.push(fresh()); } while (h.length > n) { h.pop(); r.pop(); }
    const f = Math.min(0.24, (SPREAD * dt) / 2 / (CELL * CELL)), edge = RICH * wet;
    for (let k = 0; k < 2; k++) { const a = [...h], b = [...r]; for (let i = 0; i < n; i++) { const up = Math.min(n - 1, i + 1); h[i] += f * ((i ? a[i - 1] : Math.max(edge * 2 - a[0], a[0])) - 2 * a[i] + a[up]); r[i] += f * ((i ? b[i - 1] : b[0]) - 2 * b[i] + b[up]); } }
    o = h.map((v, i) => (1 - v) * r[i]);
  };
  s.anchor('layer', () => root.visible && full < 0.9 && [-2.1, Y + full * H + 0.22, D / 2 - 0.1]); s.anchor('gasIn', () => root.visible && [-2.3, top - 0.4, -0.7]); s.anchor('oilTop', () => root.visible && [1.2, Y + full * H, D / 2 - 0.3]); s.anchor('flame', () => root.visible && [from ? from[0] : 0.4, from ? from[1] : Y + full * H + (1 - full) * H * 0.5, 0.5]); s.anchor('roof', () => root.visible && [0.4, top + 0.05 + torn * 0.7, 0.9]);
  start();
  return {
    root, start, calm,
    spark() { calm(); let i = 0, close = 9; h.forEach((v, j) => { const d = burns(v, o[j]) ? Math.abs(v - 0.03) : 5 + Math.abs(v - 0.03); if (d < close) { close = d; i = j; } }); from = [0.5, Y + full * H + ((i + 0.5) * CELL * H) / HIGH, 0.3]; fireT = 0; burnt = burns(h[i], o[i]) && h.filter((v, j) => burns(v, o[j])).length > 3; s.announce(burnt ? 'The gas explodes.' : 'Nothing burns.'); },
    vent() { calm(); phase = p.gas === 'inert' ? 'purge' : 'air'; },
    update(dt, t) {
      const d = clamp(p.oil / 100 - full, -0.11 * dt, 0.11 * dt); full += d; if (d) phase = ''; if (!full && !d) wet *= Math.exp(-dt / 5); if (full > 0) wet = 1; // the film left on the walls dries off
      if (phase) { wet = 0; const q = 1 - Math.exp(-dt / 1.6), O = phase === 'purge' ? INERT : AIR; for (let i = 0; i < h.length; i++) { h[i] *= 1 - q; r[i] += (O - r[i]) * q; } if (phase === 'purge' && share().h < 0.012) phase = 'air'; }
      if (fireT < 0) mixing(dt);
      oil.visible = full > 0.002; oil.scale.y = Math.max(0.001, full * H);
      if (fireT >= 0) fireT += dt; const reach = fireT * 3.4;
      torn += ((burnt && fireT > 0.7 ? 1 : 0) - torn) * Math.min(1, dt * (burnt ? 9 : 4)); flaps.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * torn * 0.62; });
      best = {};
      dots.forEach((q, i) => {
        q.x += q.v[0] * dt; q.y += q.v[1] * dt; q.z += q.v[2] * dt; for (const k of ['x', 'y', 'z']) q[k] -= Math.floor(q[k]);
        const y = Y + 0.08 + q.y * (H - 0.18), X0 = -W / 2 + 0.15 + q.x * (W - 0.3), Z = -D / 2 + 0.2 + q.z * (D - 0.3), j = Math.floor((((y - Y) / H - full) * HIGH) / CELL), gas = j >= 0 && y > Y + full * H + 0.06, a = gas ? h[Math.min(j, h.length - 1)] : 0, b = gas ? o[Math.min(j, o.length - 1)] : 0, used = burnt && gas && burns(a, b) && Math.hypot(X0 - from[0], y - from[1], Z - from[2]) < reach;
        const kind = !gas ? null : used ? rest : q.u < a ? vapour : q.u < a + b ? oxygen : rest;
        for (const m of [vapour, oxygen, rest]) if (m === kind) m.turn(i, X0, y, Z, 1, q.q); else m.hide(i);
        if (kind && kind !== rest) { const k = kind === vapour ? 'v' : 'x', near = Z - Math.abs(X0 - (k === 'v' ? 0.6 : 1.6)) * 0.5 - (k === 'v' ? 0 : Math.abs(y - Y - H * 0.7) * 0.3); if (!best[k] || near > best[k].near) best[k] = Object.assign([X0, y, Z], { near }); }
      });
      vapour.done(); oxygen.done(); rest.done();
      // The flame runs from layer to layer wherever the mixture can burn.
      puffs.forEach(([x, u, z, k], i) => { const y = Y + 0.3 + u * (H - 0.6), j = Math.floor((((y - Y) / H - full) * HIGH) / CELL), age = burnt && j >= 0 && burns(h[Math.min(j, h.length - 1)], o[Math.min(j, h.length - 1)]) ? fireT - Math.hypot(x - from[0], y - from[1], z - from[2]) / 3.4 : -1; if (age > 0 && age < 1.5) { const g = age / 1.5; fire.at(i, x, y + age * 0.3, z, k * Math.sin(Math.PI * Math.min(1, g * 1.05)) * 1.25).tint(i, g < 0.35 ? 'yellow' : g < 0.7 ? 'orange' : 'red'); } else if (i < 46 && torn > 0.5 && fireT > 1.4) { // what is left burns out through the opening
        const g = (fireT * 0.32 + i / 46 + u) % 1, w = 0.35 + 0.9 * g, a = i * 2.4; fire.at(i, 0.15 + Math.cos(a) * 0.4 * w + g * g * 0.9, top - 0.55 + g * 2.2, Math.sin(a) * 0.55 * w, (0.55 + 0.75 * g) * Math.min(1, 6 * (1 - g)) * Math.min(1, (fireT - 1.4) * 2)).tint(i, g < 0.18 ? 'yellow' : g < 0.36 ? 'orange' : '#5d5852'); } else fire.hide(i); }); fire.done();
      const bright = burnt && fireT > 0.15 && fireT < 2 ? Math.sin((Math.PI * (fireT - 0.15)) / 1.85) : 0; flash.forEach((g) => { g.material.opacity = 0.75 * bright; }); star.position.set(...(from || [0, 0, 0])); star.material.opacity = fireT >= 0 && fireT < 0.7 ? 1 - fireT / 0.7 : 0;
      const going = d < -1e-6 || Boolean(phase); flows.forEach((a, i) => { const y = top - 0.5 - (((t * 0.5 + i / 3) % 1) * 0.7); if (going) a.set([-2.3 + (i - 1) * 0.22, y, -0.6], [-2.3 + (i - 1) * 0.3, y - 0.4, -0.55]); else a.visible = false; }); if (d < -1e-6) out.set([3.05, dy + 0.42, 0.6], [3.75, dy + 0.42, 0.6]); else out.visible = false;
      if ((clock += dt) < 0.1) return; clock = 0; const g = share(), can = h.filter((v, j) => burns(v, o[j])).length / h.length, poor = g.o < NOSE[1];
      s.read('a', `${fmt(full * 100)} % full of oil`); s.read('b', `${fmt(g.h * 100, 1)} % vapour, ${fmt(g.o * 100, 1)} % oxygen`); s.read('c', '1 to 10 % vapour with over 11 % oxygen');
      s.read('d', burnt && fireT > 0.3 ? 'Explosion' : fireT > 0.3 ? 'The spark dies out' : can > 0.04 ? `${fmt(can * 100)} % of the gas can burn` : poor ? 'Cannot burn: too little oxygen' : g.h > 0.05 ? 'Cannot burn: too much vapour' : 'Cannot burn: no vapour left');
    },
    chart(ctx, w, H0, c) {
      const L = 46, R = 14, T0 = 14, B0 = 28, X1 = 0.2, mx = (v) => L + (v / X1) * (w - L - R), my = (v) => T0 + (1 - v / 0.22) * (H0 - T0 - B0), small = { size: 11 };
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const v of [0, 0.1, 0.2]) { ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(w - R, my(v)); ctx.stroke(); label(ctx, `${v * 100} %`, L - 6, my(v) + 4, { ...small, color: c.muted, align: 'right' }); } for (const v of [0.05, 0.1, 0.15]) label(ctx, `${fmt(v * 100)} %`, mx(v), H0 - 14, { ...small, color: c.muted, align: 'center' });
      const line = (a, b, color, dash = [4, 4]) => { ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx(a[0]), my(a[1])); ctx.lineTo(mx(b[0]), my(b[1])); ctx.stroke(); ctx.setLineDash([]); };
      ctx.fillStyle = c.bad; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.moveTo(mx(0.01), my(0.207)); ctx.lineTo(mx(0.1), my(0.188)); ctx.lineTo(mx(NOSE[0]), my(NOSE[1])); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; label(ctx, 'burns', mx(0.042), my(0.176), { size: 12, color: c.bad, align: 'center' });
      line([0, AIR], [X1, AIR * (1 - X1)], c.muted); label(ctx, 'vapour and plain air', mx(0.198), my(0.19), { ...small, color: c.muted, align: 'right' }); line([0, 0.08], [X1, 0.08], c.good, [7, 4]); label(ctx, 'rule: at most 8 % oxygen', mx(0.198), my(0.08) - 5, { ...small, color: c.good, align: 'right' });
      ctx.save(); ctx.beginPath(); ctx.rect(L, T0 - 8, w - L - R + 4, H0 - T0 - B0 + 14); ctx.clip(); ctx.strokeStyle = c.accent; ctx.lineWidth = 2.4; ctx.beginPath(); h.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](mx(v), my(o[i]))); ctx.stroke(); h.forEach((v, i) => { if (i % 3 && i !== h.length - 1) return; ctx.fillStyle = burns(v, o[i]) ? c.bad : c.accent; ctx.beginPath(); ctx.arc(mx(v), my(o[i]), 3.4, 0, 7); ctx.fill(); }); ctx.restore();
      const m = share(); if (m.h < X1) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(m.h), my(m.o), 5.5, 0, 7); ctx.fill(); label(ctx, 'average', mx(m.h) + 9, my(m.o) + 14, { ...small, color: c.ink }); } else label(ctx, `${fmt(m.h * 100)} % vapour: off the chart →`, w - R - 4, my(m.o), { ...small, color: c.accent, align: 'right' });
      label(ctx, 'oxygen', L - 6, T0 - 3, { ...small, color: c.muted, align: 'right' }); label(ctx, 'oil vapour in the gas →', w - R, H0 - 2, { ...small, color: c.muted, align: 'right' });
    },
  };
}
