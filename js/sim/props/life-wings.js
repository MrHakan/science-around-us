// Things that swim and fly: fish, bird, butterfly and bee, all facing +x and centred on the origin.
import * as THREE from '../../vendor/three.js';
import { loftGeometry } from '../sculpt.js';
import { evenNet, hang, merged, shared, skeleton, skin, soft, solidGeometry, tint } from './life-rig.js';

const PI = Math.PI, smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
const ball = (r, at, n = 14) => { const [x, y, z] = Array.isArray(r) ? r : [r, r, r], g = new THREE.SphereGeometry(1, n, Math.round(n * 0.65)); g.deleteAttribute('uv'); return g.scale(x, y, z).translate(...at); };
const thread = (pts, r, seg = 5, steps = 2) => loftGeometry(pts.map((at, i) => ({ at, r: Array.isArray(r) ? r[i] : r })), { seg, steps });
/** Shapes in their own colours, as one: [[geometry, colour], …]. */
const painted = (s, list) => merged(list.map(([g, c]) => { const q = s.tone(c); return tint(g, () => [q.r, q.g, q.b]); }));
/** A sheet over a grid: fn(u, v) → [x, y, z, brightness]; brightness is a number or [r, g, b]. */
function sheet(nu, nv, fn) {
  const P = [], C = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y, z, b = 1] = fn(i / nu, j / nv); P.push(x, y, z); C.push(...(Array.isArray(b) ? b : [b, b, b])); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = solidGeometry(P, null, I); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
const mesh = (s, key, make, material) => { const m = new THREE.Mesh(shared(s, key, make), material); m.castShadow = !(material.opacity < 0.6); m.receiveShadow = true; return m; };

// ---------- fish ----------

/** Smooth curve through [place, value] pairs. */
const through = (list) => { const c = new THREE.SplineCurve(list.map(([x, y]) => new THREE.Vector2(x, y))), pts = c.getPoints(120); return (u) => { let i = 0; while (i < pts.length - 2 && pts[i + 1].x < u) i++; const [p, q] = [pts[i], pts[i + 1]]; return lerp(p.y, q.y, Math.max(0, Math.min(1, (u - p.x) / (q.x - p.x || 1)))); }; };
// Half height and half thickness of the body along its length (0 = mouth, 1 = root of the tail).
const DEEP = through([[0, 0.012], [0.03, 0.036], [0.1, 0.08], [0.22, 0.142], [0.38, 0.188], [0.54, 0.176], [0.74, 0.108], [0.88, 0.062], [1, 0.042]]), WIDE = through([[0, 0.01], [0.03, 0.028], [0.1, 0.056], [0.22, 0.086], [0.38, 0.103], [0.54, 0.092], [0.74, 0.052], [0.88, 0.026], [1, 0.013]]);
const FX = (u) => 0.375 - u * 0.69;
function fishBody(s) {
  const nu = s.low ? 18 : 60, nv = s.low ? 14 : 48;
  const g = sheet(nu, nv, (u, v) => {
    const a = -v * 2 * PI, c = Math.cos(a), n = Math.sin(a), y = c * DEEP(u) * (c > 0 ? 1.03 : 0.96) + 0.01 * Math.sin(PI * u), z = n * WIDE(u) * (1 - 0.14 * c * c);
    // Countershading: dark back, pale belly; rows of scales behind the gill cover, a line along the side.
    const gill = Math.max(0, 1 - Math.abs(u - 0.275 + 0.05 * c * c) / 0.016) * smooth(0.95 - Math.abs(c), 0, 0.3), side = u > 0.29 && u < 0.97, row = side && !s.low ? 0.5 + 0.5 * Math.cos((u * 30 + (Math.round(v * 24) % 2) * 0.5) * 2 * PI) * Math.cos(v * 24 * 2 * PI) : 0.5;
    const b = lerp(1.32, 0.68, smooth(c, -0.75, 0.75)) * (1 - 0.4 * gill) * (0.9 + 0.2 * row) * (Math.abs(c - 0.12) < 0.05 && side ? 0.82 : 1), pale = smooth(-c, 0.25, 0.95) * 0.5;
    return [FX(u), y, z, [b + pale, b + pale, b + pale * 1.1]];
  });
  const all = g, names = ['body', 'tail'], p = all.attributes.position, index = new Uint16Array(p.count * 4), weight = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) { const w = smooth(-p.getX(i), 0.12, 0.33); index[i * 4] = 0; index[i * 4 + 1] = names.indexOf('tail'); weight[i * 4] = 1 - w; weight[i * 4 + 1] = w; }
  all.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); all.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
  return all;
}
/** A fin with rays: base points → outer points; the edge between the rays is a little notched. */
const fin = (s, base, edge, rays, dark = 0.78) => sheet(s.low ? rays : rays * 4, s.low ? 2 : 5, (u, v) => {
  const at = (list, q) => { const t = q * (list.length - 1), i = Math.min(list.length - 2, Math.floor(t)), f = t - i; return list[i].map((c, k) => lerp(c, list[i + 1][k], f)); };
  const a = at(base, u), b = at(edge, u), ray = Math.cos(u * rays * 2 * PI), k = v * (1 - 0.05 * (1 - ray) * v), light = lerp(0.92, dark, v) * (1 + 0.16 * ray);
  return [...a.map((c, i) => lerp(c, b[i], k)), light];
});
/** Fish facing +x; .swim(t) wags the tail. Centred on the origin. */
export function fish(s, { size = 1, name = 'orange' } = {}) {
  const g = new THREE.Group(), tail = new THREE.Group(), rest = tail.matrixWorld.clone(); tail.position.x = -0.24; rest.makeTranslation(-0.24, 0, 0);
  const wet = soft(s, name, '', { rough: 0.32, side: 'double' });
  const bones = skeleton({ body: g, tail }, ['body', 'tail'], { body: new THREE.Matrix4(), tail: rest });
  const body = skin(shared(s, 'fish body', () => fishBody(s)), soft(s, name, '', { rough: 0.32 }), bones);
  // The tail is forked; its rays spread from the root.
  tail.add(mesh(s, 'fish tail', () => fin(s, [[-0.055, 0.036, 0], [-0.075, 0, 0], [-0.055, -0.034, 0]], [[-0.315, 0.215, 0], [-0.29, 0.13, 0], [-0.205, 0.02, 0], [-0.2, -0.02, 0], [-0.28, -0.125, 0], [-0.3, -0.2, 0]], 14), wet));
  const fins = () => merged([
    fin(s, [[0.14, 0.18, 0], [0.02, 0.19, 0], [-0.13, 0.11, 0]], [[0.07, 0.29, 0], [-0.02, 0.315, 0], [-0.1, 0.29, 0], [-0.2, 0.215, 0]], 11), fin(s, [[-0.06, -0.14, 0], [-0.18, -0.07, 0]], [[-0.12, -0.255, 0], [-0.17, -0.235, 0], [-0.24, -0.15, 0]], 7),
    ...[1, -1].flatMap((k) => [fin(s, [[0.145, -0.04, k * 0.088], [0.14, -0.08, k * 0.08]], [[0.0, 0.012, k * 0.2], [-0.035, -0.05, k * 0.2], [-0.01, -0.115, k * 0.175]], 7), fin(s, [[0.08, -0.16, k * 0.04], [0.035, -0.16, k * 0.036]], [[0.01, -0.265, k * 0.1], [-0.05, -0.255, k * 0.09], [-0.065, -0.2, k * 0.06]], 5)]),
  ]);
  const eyes = () => painted(s, [1, -1].flatMap((k) => [[ball([0.034, 0.034, 0.013], [0.262, 0.042, k * 0.063], s.low ? 8 : 18), '#efe6cf'], [ball([0.02, 0.02, 0.009], [0.264, 0.042, k * 0.0712], s.low ? 8 : 16), 'black'], ...(s.low ? [] : [[ball(0.0045, [0.271, 0.05, k * 0.0792], 8), 'white']])]).concat(s.low ? [] : [[thread([[0.332, -0.032, 0.034], [0.353, -0.02, 0.0275], [0.3755, -0.009, 0], [0.353, -0.02, -0.0275], [0.332, -0.032, -0.034]], 0.0032, 5, 3), '#5a3324']]));
  g.add(body, tail, mesh(s, 'fish fins', fins, wet), mesh(s, 'fish eyes', eyes, soft(s, '#ffffff', '', { rough: 0.15 })));
  g.swim = (t) => { tail.rotation.y = Math.sin(t) * 0.5; return g; };
  g.scale.setScalar(size);
  g.updateMatrixWorld(true);
  return g;
}

// ---------- bird ----------

const BIRD = [
  { ball: [0.02, 0, 0], r: [0.17, 0.085, 0.08] }, { ball: [0.09, -0.012, 0], r: [0.095, 0.08, 0.074], melt: 0.05 }, { limb: [[-0.08, 0.005, 0], [-0.2, 0.014, 0]], r: [0.058, 0.014], flat: [1, 1, 1.3], melt: 0.06 },
  { limb: [[0.13, 0.022, 0], [0.205, 0.062, 0]], r: [0.062, 0.054], melt: 0.05 }, { ball: [0.225, 0.07, 0], r: [0.058, 0.051, 0.05], melt: 0.03 }, { limb: [[0.25, 0.064, 0], [0.288, 0.057, 0]], r: [0.03, 0.014], melt: 0.025 },
];
/** One feather in the xz plane, from (x, z) in a direction; curved, with a light shaft and a darker tip. */
const feather = (s, x, y, z, a, len, w, shade, tilt = 0) => sheet(s.low ? 2 : 5, s.low ? 1 : 4, (u, v) => {
  const q = v * 2 - 1, half = w * Math.min(1, (1 - u) * 5) ** 0.6 * (0.75 + 0.25 * Math.sin(u * PI)), c = Math.cos(a), n = Math.sin(a), along = u * len, side = q * half;
  return [x + c * along - n * side, y - 0.14 * len * u * u + tilt * q * half - 0.12 * half * q * q, z + n * along + c * side, shade * (1.05 - 0.38 * smooth(u, 0.55, 1)) * (Math.abs(q) < 0.2 ? 1.22 : 1)];
});
/** Wing stretched along +z, in two parts that hinge at the wrist: arm feathers inside, hand feathers outside. */
function wingShape(s, outer) {
  const list = [], n = s.low ? 5 : 9, W = 0.21;
  if (outer) {
    for (let i = 0; i < n; i++) { const u = i / (n - 1), a = lerp(2.62, 1.52, u ** 0.8); list.push(feather(s, 0.055 - 0.035 * (1 - u), 0.002 + i * 0.0006, lerp(0, 0.085, u), a, lerp(0.17, 0.285, Math.sin(u * 2.1) ** 0.8), 0.0215, 0.7, 0.16)); }
    list.push(tint(loftGeometry([{ at: [0.05, 0.004, -0.008], r: [0.019, 0.012] }, { at: [0.062, 0.004, 0.05], r: [0.015, 0.009] }, { at: [0.045, 0.002, 0.13], r: [0.007, 0.004] }], { seg: s.low ? 5 : 8, steps: 2 }), () => [0.92, 0.92, 0.92]));
  } else {
    for (let i = 0; i < n; i++) { const u = i / (n - 1); list.push(feather(s, 0.0, 0.004 - u * 0.001, lerp(0.015, W, u), lerp(2.95, 2.66, u), 0.165 - 0.012 * u, 0.0225, 0.76, 0.16)); }
    if (!s.low) for (let i = 0; i < 8; i++) { const u = i / 7; list.push(feather(s, 0.035, 0.013, lerp(0.02, W + 0.01, u), lerp(2.95, 2.55, u), 0.1, 0.022, 0.98, 0.1)); }
    list.push(tint(loftGeometry([{ at: [0.03, 0.002, -0.02], r: [0.05, 0.02] }, { at: [0.045, 0.006, 0.08], r: [0.036, 0.014] }, { at: [0.05, 0.004, W + 0.005], r: [0.021, 0.012] }], { seg: s.low ? 6 : 12, steps: 3 }), () => [1, 1, 1]));
  }
  return merged(list);
}
/** Bird with wings, facing +x, about 0.65 long: .flap(angle in radians), .fold(true) lays the wings on the body and lowers the feet. */
export function bird(s, { size = 1, name = 'ink' } = {}) {
  const g = new THREE.Group(), coat = soft(s, name, '', { rough: 0.8 }), feathers = soft(s, name, '', { rough: 0.75, side: 'double' });
  const body = () => tint(evenNet(BIRD, { cell: s.low ? 0.021 : 0.0125, melt: 0.04 }), (x, y, z) => { const pale = smooth(-y + x * 0.15, -0.01, 0.05), v = 0.95 + 0.07 * Math.sin(x * 150 + Math.sin(z * 90) * 2) * Math.sin(y * 120); return [v * (1 + 0.55 * pale), v * (1 + 0.5 * pale), v * (1 + 0.42 * pale)]; });
  const tail = () => merged(Array.from({ length: s.low ? 4 : 7 }, (_, i, a) => { const u = i / (s.low ? 3 : 6) - 0.5; return feather(s, -0.15, 0.022 + Math.abs(u) * -0.006, u * 0.03, PI - u * 0.62, 0.225 - 0.03 * Math.abs(u), 0.021, 0.78, 0.1); }));
  const hard = () => painted(s, [[loftGeometry([{ at: [0.268, 0.066, 0], r: [0.0165, 0.017] }, { at: [0.305, 0.061, 0], r: [0.0115, 0.0105] }, { at: [0.352, 0.045, 0], r: [0.0022, 0.002] }], { seg: s.low ? 6 : 10, steps: 3 }), 'orange'], ...[1, -1].flatMap((k) => [[ball(0.0098, [0.247, 0.083, k * 0.0395], s.low ? 8 : 12), 'black'], ...(s.low ? [] : [[ball(0.0025, [0.2505, 0.088, k * 0.0475], 6), 'white']])])]);
  const feet = () => painted(s, [1, -1].flatMap((k) => [[thread([[0.0, -0.06, k * 0.03], [-0.012, -0.092, k * 0.032], [0.008, -0.135, k * 0.032]], 0.0052), 'orange'], ...[[0.045, 0], [0.036, 0.022], [0.036, -0.022], [-0.026, 0]].map(([x, z]) => [thread([[0.006, -0.134, k * 0.032], [0.008 + x * 0.6, -0.136, k * 0.032 + z * 0.6], [0.008 + x, -0.142, k * 0.032 + z]], [0.0048, 0.0042, 0.002]), 'orange'])]));
  const folded = () => merged([1, -1].flatMap((k) => { const list = []; for (let i = 0; i < 9; i++) list.push(feather(s, 0.06 - i * 0.012, 0.0, 0, PI, 0.15 + i * 0.02, 0.026 - i * 0.0012, 0.68 + 0.035 * i, 0.1).rotateX(-PI / 2 + 0.25).rotateY(-0.2).translate(0, 0.045 - i * 0.0085, 0.066 - i * 0.0002)); return list.map((q) => { if (k < 0) q.scale(1, 1, -1); return q; }); }));
  g.add(mesh(s, 'bird body', body, coat), mesh(s, 'bird tail', tail, feathers), mesh(s, 'bird hard', hard, soft(s, '#ffffff', '', { rough: 0.3 })));
  const legs = mesh(s, 'bird feet', feet, soft(s, '#ffffff', '', { rough: 0.3 })), rest = mesh(s, 'bird folded', folded, feathers); legs.visible = rest.visible = false; g.add(legs, rest);
  const wings = [1, -1].map((k) => { const w = new THREE.Group(), hinge = new THREE.Group(), side = new THREE.Group(); w.position.set(0.045, 0.03, k * 0.045); side.scale.z = k; hinge.position.z = 0.205; hinge.add(mesh(s, 'bird wing hand', () => wingShape(s, true), feathers)); side.add(mesh(s, 'bird wing arm', () => wingShape(s, false), feathers), hinge); w.add(side); g.add(w); return { w, hinge }; });
  // The hand part follows the arm: straight on the way down, bent on the way up.
  g.flap = (a) => { wings.forEach(({ w, hinge }, i) => { w.rotation.x = i ? a : -a; hinge.rotation.x = a > 0 ? -a * 0.12 : -a * 0.45; }); return g; };
  g.fold = (on = true) => { wings.forEach(({ w }) => { w.visible = !on; }); legs.visible = rest.visible = Boolean(on); return g; };
  g.flap(0.12);
  g.scale.setScalar(size);
  return g;
}

// ---------- butterfly ----------

// Outlines of one side: [direction in degrees from +x towards the side, distance], and the tone of the cells.
const FORE = [[62, 0.1], [48, 0.36], [52, 0.5], [62, 0.55], [76, 0.48], [92, 0.4], [106, 0.36], [118, 0.24]], HIND = [[100, 0.12], [92, 0.28], [104, 0.39], [122, 0.43], [142, 0.4], [158, 0.31], [170, 0.16]];
function wingPair(s, outline, hind) {
  const nu = s.low ? 16 : 44, nv = s.low ? 8 : 22, curve = new THREE.CatmullRomCurve3(outline.map(([a, d]) => new THREE.Vector3(a, d, 0))), black = [0.045, 0.035, 0.03], veins = hind ? 6 : 7;
  return sheet(nu, nv, (u, v) => {
    const p = curve.getPoint(u), a = (p.x * PI) / 180, ripple = 1 - 0.018 * (0.5 + 0.5 * Math.cos(u * veins * 2 * PI)), d = p.y * v * ripple, x = Math.cos(a) * d + (hind ? -0.012 : 0.02), z = Math.sin(a) * d;
    const vein = v > 0.36 && Math.abs(u * veins - Math.round(u * veins)) < 0.07, cell = Math.abs(v - 0.4) < 0.025, rim = v > 0.84 || (!hind && u < 0.07), spot = v > 0.87 && v < 0.955 && Math.abs(u * veins * 2 - Math.round(u * veins * 2)) < 0.22, dusk = 1 - 0.35 * smooth(0.3 - v, 0, 0.3), c = 1 + 0.18 * Math.sin(v * 3);
    return [x, 0.012 * Math.sin(v * PI) + (hind ? -0.006 : 0), z, spot ? [2.2, 2.4, 3.2] : rim || vein || cell ? black : [c * dusk, c * dusk * (0.92 + 0.16 * v), c * dusk]];
  });
}
/** Butterfly facing +x, about `w` from tip to tip: .flap(angle): 0 = flat, positive = wings up. */
export function butterfly(s, { w = 1, name = 'orange' } = {}) {
  const g = new THREE.Group(), scales = soft(s, name, '', { rough: 0.8, side: 'double' }), n = s.low ? 7 : 12;
  const body = () => {
    const furry = tint(loftGeometry([[0.13, 0.012, 0.004], [0.115, 0.016, 0.022], [0.085, 0.014, 0.017], [0.06, 0.016, 0.03], [0.015, 0.014, 0.034], [-0.02, 0.01, 0.022], [-0.05, 0.007, 0.024], [-0.12, -0.002, 0.02], [-0.19, -0.014, 0.008]].map(([x, y, r]) => ({ at: [x, y, 0], r })), { seg: n, steps: s.low ? 1 : 4 }), (x) => { const v = x < -0.03 ? 0.9 + 0.35 * Math.sin(x * 190) : 1 + 0.2 * Math.sin(x * 400); return [0.055 * v, 0.042 * v, 0.036 * v]; }), list = [furry], dark = (q) => list.push(tint(q, () => [0.03, 0.024, 0.02]));
    for (const k of [1, -1]) { dark(ball(0.0135, [0.12, 0.021, k * 0.0155], n)); dark(thread([[0.128, 0.028, k * 0.007], [0.18, 0.066, k * 0.03], [0.24, 0.084, k * 0.068], [0.262, 0.086, k * 0.082]], [0.0028, 0.0024, 0.0026, 0.0068], 5, 3)); if (!s.low) for (const x of [0.055, 0.03, 0.0]) dark(thread([[x, -0.008, k * 0.014], [x + 0.02, -0.03, k * 0.045], [x + 0.005, -0.062, k * 0.06]], [0.003, 0.0026, 0.0016], 4)); }
    if (!s.low) dark(new THREE.TorusGeometry(0.0125, 0.0018, 5, 20, 5).translate(0.137, -0.006, 0).toNonIndexed()); // the rolled-up tongue
    return merged(list.map((q) => { q.deleteAttribute('uv'); return q; }));
  };
  g.add(mesh(s, 'butterfly body', body, soft(s, '#ffffff', '', { rough: 0.9 })));
  const wings = [1, -1].map((k) => { const pair = new THREE.Group(), side = new THREE.Group(); side.scale.z = k; pair.position.set(0.02, 0.022, k * 0.012); side.add(mesh(s, 'butterfly fore', () => wingPair(s, FORE, false), scales), mesh(s, 'butterfly hind', () => wingPair(s, HIND, true), scales)); pair.add(side); g.add(pair); return pair; });
  g.flap = (a) => { wings[0].rotation.x = -a; wings[1].rotation.x = a; return g; };
  g.flap(0.25);
  g.scale.setScalar(w);
  return g;
}

// ---------- bee ----------

/** Honey bee facing +x, about `l` long: .flap(angle) moves the wings; feet at the lower side. */
export function bee(s, { l = 0.4, name = '#d9962e' } = {}) {
  const g = new THREE.Group(), low = s.low, n = low ? 12 : 26;
  const body = () => {
    const list = [], q = s.tone(name), dark = [0.03, 0.022, 0.016], fuzz = (x, y, z) => 0.8 + 0.3 * Math.sin(x * 90 + Math.sin(y * 70)) * Math.sin(z * 85 + y * 40);
    list.push(tint(loftGeometry([[-0.03, 0.02, 0.05], [-0.07, 0.022, 0.108], [-0.17, 0.006, 0.142], [-0.29, -0.026, 0.13], [-0.4, -0.068, 0.082], [-0.47, -0.1, 0.03], [-0.5, -0.112, 0.004]].map(([x, y, r]) => ({ at: [x, y, 0], r })), { seg: n, steps: low ? 2 : 8 }), (x, y) => { const v = Math.sin((x + y * 0.28) * 72 + 1.1), k = smooth(v, -0.25, 0.1); return dark.map((d, i) => lerp(d, [q.r, q.g, q.b][i] * 1.05, k)); }));
    list.push(tint(evenNet([{ ball: [0.075, 0.045, 0], r: [0.128, 0.115, 0.115] }], { cell: low ? 0.035 : 0.021 }), (x, y, z) => { const v = fuzz(x, y, z) * (y < -0.02 ? 0.55 : 1); return [q.r * v * 0.8, q.g * v * 0.72, q.b * v * 0.6]; }));
    list.push(tint(evenNet([{ ball: [0.245, 0.02, 0], r: [0.06, 0.08, 0.086] }, { limb: [[0.27, -0.03, 0], [0.285, -0.07, 0]], r: [0.032, 0.016] }], { cell: low ? 0.03 : 0.018, melt: 0.03 }), (x, y, z) => { const v = y > 0.05 ? fuzz(x, y, z) * 0.5 : 0; return [0.05 + q.r * v, 0.04 + q.g * v, 0.032 + q.b * v]; }));
    const add = (geo, c = dark) => list.push(tint(geo, () => c));
    for (const k of [1, -1]) {
      add(ball([0.033, 0.058, 0.026], [0.258, 0.03, k * 0.072], low ? 8 : 16), [0.022, 0.014, 0.012]);
      add(thread([[0.288, 0.045, k * 0.022], [0.325, 0.09, k * 0.04], [0.375, 0.07, k * 0.062], [0.42, 0.045, k * 0.078]], [0.0085, 0.0075, 0.0085, 0.0065], low ? 4 : 6, 3));
      // Three legs on each side; the last carries its load of pollen.
      for (const [x, dx, y1] of [[0.13, 0.09, -0.19], [0.07, 0.0, -0.2], [0.01, -0.11, -0.2]]) add(thread([[x, -0.045, k * 0.055], [x + dx * 0.4, -0.1, k * 0.13], [x + dx * 0.9, -0.15, k * 0.15], [x + dx * 1.35 + 0.02, y1, k * 0.165]], [0.017, 0.015, 0.012, 0.006], low ? 4 : 7, 3));
      add(ball([0.022, 0.034, 0.017], [-0.085, -0.142, k * 0.158], low ? 7 : 12), [0.72, 0.42, 0.05]);
    }
    return merged(list);
  };
  const lobe = (cx, cz, a, len, wide, veins) => sheet(low ? 8 : 26, low ? 4 : 10, (u, v) => { const q = v * 2 - 1, half = wide * Math.sin(PI * Math.min(1, u * 0.94 + 0.05) ** 1.35) ** 0.6, x = u * len, z = q * half, line = Math.abs(q * 2 - Math.round(q * 2)) < 0.16 || Math.abs(u * veins - Math.round(u * veins)) < 0.05 || u < 0.03; return [cx + Math.cos(a) * x - Math.sin(a) * z, 0.01 * Math.sin(u * PI), cz + Math.sin(a) * x + Math.cos(a) * z, line ? 0.35 : 1]; });
  g.add(mesh(s, `bee ${name}`, body, soft(s, '#ffffff', '', { rough: 0.7 })));
  const film = soft(s, '#cfd9da', '', { rough: 0.15, opacity: 0.5, side: 'double' });
  const wings = [1, -1].map((k) => { const pair = new THREE.Group(), side = new THREE.Group(); side.scale.z = k; pair.position.set(0.085, 0.135, k * 0.05); side.add(mesh(s, 'bee wings', () => merged([lobe(0, 0, 2.15, 0.5, 0.082, 4), lobe(-0.03, 0, 2.55, 0.33, 0.058, 3).translate(0, -0.012, 0)]), film)); pair.add(side); g.add(pair); return pair; });
  g.flap = (a) => { wings[0].rotation.x = -a; wings[1].rotation.x = a; return g; };
  g.flap(0.2);
  g.scale.setScalar(l / 0.92);
  return g;
}
