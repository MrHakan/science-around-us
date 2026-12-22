// Trees, leaves, flowers and a bean that grows. A crown is many small leaves on a few round clumps; they are
// lit as if they were the clump itself, so a tree stays calm from far away and shows leaves from near.
import * as THREE from '../../vendor/three.js';
import { loftGeometry } from '../sculpt.js';
import { merged, pipe, shared, skeleton, skin, soft, solidGeometry, tint } from './life-rig.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Seeded random numbers, so that a kept shape is the same on every visit. */
const dice = (seed) => { let a = (seed * 2654435761) >>> 0; const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.range = (p, q) => p + (q - p) * r(); return r; };
/** A branch through points, thinner to the end. */
const limb = (pts, r0, r1, seg, steps = 2) => loftGeometry(pts.map((p, i) => ({ at: p.isVector3 ? p.toArray() : p, r: r0 + (r1 - r0) * (i / (pts.length - 1)) ** 0.8 })), { seg, steps, closed: [false, true] });

/** Flat pieces with their own light: collects corners, normals and tints. */
function sheet() {
  const P = [], N = [], C = [], I = [];
  return {
    P, N, C, I,
    /** Corners as vectors; the normals are given, so a small leaf takes the light of its whole clump. */
    fan(corners, normals, c, both = 0) {
      const k = P.length / 3; corners.forEach((p, i) => { P.push(p.x, p.y, p.z); const n = Array.isArray(normals) ? normals[i] : normals; N.push(n.x, n.y, n.z); C.push(...c); });
      for (let i = 1; i < corners.length - 1; i++) I.push(k, k + i, k + i + 1);
      if (both) this.fan([...corners].reverse(), normals, c.map((v) => v * both));
    },
    done() { const g = solidGeometry(P, N, I); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; },
  };
}

// ---------- trees, one unit high ----------

/** Trunk that widens to the ground, a little crooked. */
function trunk(r, top, r0, r1, seg, lean = 0.02) {
  const pts = [0, 0.06, 0.2, 0.45, 0.72, 1].map((u) => V(Math.sin(u * 4 + r() * 2) * lean * u, u * top, Math.cos(u * 3 + r() * 2) * lean * u)), rad = [1.55, 1.12, 0.98, 0.88, 0.76, 0.62];
  return { pts, end: pts[5], g: loftGeometry(pts.map((p, i) => ({ at: p.toArray(), r: r1 + (r0 - r1) * (1 - i / 5) * rad[i] + (i ? 0 : r0 * 0.25) })), { seg, steps: 2, closed: [false, true] }) };
}

function roundTree(low, seed) {
  const r = dice(seed + 1), wood = [], crown = sheet(), t = trunk(r, 0.44, 0.036, 0.019, low ? 7 : 10), middle = V(0, 0.665, 0), clumps = [];
  wood.push(t.g);
  // Clumps: one on top, a wide ring, a lower and narrower ring; each hangs on a branch.
  const rings = [[1, 0.85, 0.02, 0.112], [5, 0.765, 0.14, 0.108], [8, 0.64, 0.225, 0.1], [5, 0.53, 0.16, 0.08], [2, 0.67, 0.07, 0.13]];
  rings.forEach(([n, y, d, size], ring) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + ring * 0.9 + r.range(-0.4, 0.4), k = d * r.range(0.72, 1.22); clumps.push({ at: V(Math.cos(a) * k + r.range(-0.012, 0.012), y + r.range(-0.045, 0.04), Math.sin(a) * k), r: size * r.range(0.7, 1.22) }); } });
  for (const { at } of clumps.slice(1)) { const from = t.pts[at.y < 0.6 ? 4 : 5].clone().add(V(0, r.range(-0.05, 0), 0)), mid = from.clone().lerp(at, 0.5).add(V(0, -0.02, 0)); wood.push(limb([from, mid, at], 0.0135, 0.004, low ? 4 : 6)); }
  wood.push(limb([t.end.clone().add(V(0, -0.02, 0)), V(0, 0.6, 0.004), clumps[0].at], 0.018, 0.005, low ? 5 : 7));
  // Shade inside: a dark, rounded core behind the leaves of each clump.
  const core = new THREE.IcosahedronGeometry(1, 1).attributes.position, p = V(), n = V(), side = V(), up = V(), out = V();
  const shade = (y, k) => { const v = k * (0.62 + 0.42 * THREE.MathUtils.smoothstep(y, 0.45, 0.9)); return [v, v, v]; };
  for (const c of clumps) for (let i = 0; i < core.count; i += 3) {
    const q = [0, 1, 2].map((k) => { const w = V().fromBufferAttribute(core, i + k), b = 0.78 + 0.1 * Math.sin(w.x * 5 + c.at.x * 40) * Math.sin(w.y * 5 + 1) + 0.05 * Math.sin(w.z * 9); return w.multiplyScalar(c.r * b).multiply(V(1, 0.86, 1)).add(c.at); });
    crown.fan(q, q.map((w) => w.clone().sub(c.at).normalize().lerp(w.clone().sub(middle).normalize(), 0.45).normalize()), shade(q[0].y, low ? 0.95 : 0.66));
  }
  for (const c of clumps) for (let i = 0, each = Math.round((low ? 26 : 125) * (c.r / 0.1) ** 2); i < each; i++) {
    const y = 1 - (2 * (i + 0.5)) / each, a = i * 2.39996 + c.at.x * 9, k = Math.sqrt(1 - y * y); n.set(Math.cos(a) * k, y, Math.sin(a) * k);
    p.copy(n).multiplyScalar(c.r * (0.8 + 0.42 * r() ** 1.6)).multiply(V(1, 0.86, 1)).add(c.at);
    if (clumps.some((o) => o !== c && o.at.distanceTo(p) < o.r * 0.78)) continue; // hidden inside a neighbour
    out.copy(n).add(V(r.range(-0.95, 0.95), r.range(-0.6, 0.7), r.range(-0.95, 0.95))).normalize();
    side.set(r.range(-1, 1), r.range(-0.7, 0.2), r.range(-1, 1)).cross(out).normalize(); up.copy(out).cross(side).normalize();
    const L = (low ? 0.066 : 0.039) * r.range(0.75, 1.3), W = L * 0.33, lit = n.clone().lerp(p.clone().sub(middle).normalize(), 0.5).lerp(out, 0.28).normalize(), v = r.range(0.88, 1.12), s = shade(p.y, v), warm = r.range(0, 1) ** 2;
    crown.fan([p.clone().addScaledVector(up, -L / 2), p.clone().addScaledVector(side, W).addScaledVector(out, 0.004), p.clone().addScaledVector(up, L / 2).addScaledVector(out, -L * 0.12), p.clone().addScaledVector(side, -W).addScaledVector(out, 0.004)], lit, [s[0] * (1 + 0.22 * warm), s[1] * (1 + 0.07 * warm), s[2] * (1 - 0.1 * warm)]);
  }
  return [merged(wood), crown.done()];
}

function pineTree(low, seed) {
  const r = dice(seed + 31), t = limb([V(0, 0, 0), V(0.004, 0.25, 0.003), V(-0.003, 0.6, 0), V(0, 0.985, 0)], 0.03, 0.004, low ? 6 : 10), crown = sheet(), rows = low ? 11 : 24, twigs = low ? 3 : 5, d = V(), side = V(), n = V();
  for (let i = 0; i < rows; i++) {
    const u = i / (rows - 1), y = 0.18 + 0.775 * (1 - (1 - u) ** 1.3), len = (0.25 * (1 - (y - 0.18) / 0.8) ** 0.8 + 0.012) * (i % 2 ? 0.74 : 1), count = Math.round((low ? 6 : 8) - u * (low ? 1 : 3)), turn = i * 1.1;
    for (let j = 0; j < count; j++) {
      const a = turn + (j / count) * 2 * PI + r.range(-0.16, 0.16), L = len * r.range(0.86, 1.1), fall = 0.42 + 0.22 * (1 - u) + r.range(-0.07, 0.07); d.set(Math.cos(a), 0, Math.sin(a)); side.set(-d.z, 0, d.x);
      // A bough leaves the trunk, droops, and lifts its tip again.
      const spine = (q) => d.clone().multiplyScalar(L * q).add(V(0, y - L * fall * (q - 0.42 * q * q * q) + 0.012, 0));
      n.copy(d).multiplyScalar(0.62).add(V(0, 0.8, 0)).normalize(); const b = 0.72 + 0.34 * u + r.range(-0.1, 0.1);
      for (let k = 0; k < twigs; k++) {
        const q0 = k / twigs, q1 = Math.min(1, q0 + 1.35 / twigs), w = L * (0.46 * (1 - q0) ** 0.75 + 0.07) * (low ? 1.15 : 1), A = spine(q0 * 0.97), B = spine(q1), tip = Math.min(1.04, q0 + 0.24 + 0.5 / twigs), v = b * (0.72 + 0.42 * q1);
        for (const h of [1, -1]) { const T = spine(tip).addScaledVector(side, h * w * r.range(0.85, 1.12)).add(V(0, -w * 0.3, 0)), m = n.clone().addScaledVector(side, h * 0.35).normalize(); crown.fan(h > 0 ? [A, B, T] : [A, T, B], m, [v * 0.95, v, v * 1.02], 0.5); }
      }
    }
  }
  const top = [0, 1, 2, 3, 4].map((k) => (k / 5) * 2 * PI); // the leading shoot
  for (const a of top) { const p = (q, y) => V(Math.cos(q) * 0.009, y, Math.sin(q) * 0.009), m = V(Math.cos(a), 0.6, Math.sin(a)).normalize(); crown.fan([p(a + 1.26, 0.935), p(a, 0.935), V(0, 1, 0)], m, [1.05, 1.08, 1]); }
  return [t, crown.done()];
}

function bareTree(low, seed) {
  const r = dice(seed + 77), t = trunk(r, 0.4, 0.034, 0.02, low ? 7 : 12, 0.025), wood = [t.g];
  const grow = (from, dir, len, thick, depth) => {
    const bend = V(r.range(-0.3, 0.3), 0.28, r.range(-0.3, 0.3)), mid = from.clone().addScaledVector(dir, len * 0.5), d2 = dir.clone().addScaledVector(bend, 0.55).normalize(), end = mid.clone().addScaledVector(d2, len * 0.5);
    wood.push(limb([from, mid, end], thick, thick * (depth ? 0.55 : 0.2), low ? 3 + depth : 3 + depth * 2, depth > 1 ? 2 : 1));
    if (!depth) return;
    const kids = low ? 2 : 3;
    for (let i = 0; i < kids; i++) { const a = r.range(0, 1) + (i / kids) * 2 * PI, tilt = i ? r.range(0.45, 0.8) : r.range(0.1, 0.3), x = V(1, 0, 0).cross(d2).normalize(), z = d2.clone().cross(x), nd = d2.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(x, Math.sin(tilt) * Math.cos(a)).addScaledVector(z, Math.sin(tilt) * Math.sin(a)).normalize(); grow(i ? mid.clone().lerp(end, r.range(0.2, 0.9)) : end, nd, len * r.range(0.62, 0.78), thick * (i ? 0.46 : 0.56), depth - 1); }
  };
  const main = low ? 4 : 6;
  for (let i = 0; i < main; i++) { const a = (i / main) * 2 * PI + r.range(-0.3, 0.3), tilt = i ? r.range(0.55, 0.95) : 0.12; grow(t.pts[i ? 4 : 5].clone().lerp(t.end, i ? r.range(0, 1) : 1).add(V(0, -0.01, 0)), V(Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a)), r.range(0.19, 0.25), i ? 0.0125 : 0.018, 3); }
  const g = merged(wood); g.computeBoundingBox(); g.scale(1, 0.96 / g.boundingBox.max.y, 1);
  return [g];
}

const KINDS = { round: roundTree, pine: pineTree, bare: bareTree }, made = new Map();
/** Tree about `h` high. kind: 'round' | 'pine' | 'bare'. seed: which one of the same kind. */
export function tree(s, { h = 2, kind = 'round', leaf: green = 'leaf', seed = 1 } = {}) {
  const g = new THREE.Group(), size = new THREE.Group(), n = Math.abs(Math.round(seed * 7.31)), one = n % 4, key = `${kind} ${one}`, make = (part) => () => { const k = `${key} ${s.low}`; if (!made.has(k)) made.set(k, (KINDS[kind] || roundTree)(s.low, one)); return made.get(k)[part]; };
  size.add(s.mesh(shared(s, `tree wood ${key}`, make(0)), 'bark'));
  if (kind !== 'bare') size.add(s.mesh(shared(s, `tree crown ${key}`, make(1)), soft(s, green, '', { rough: 0.85 })));
  size.scale.setScalar(h); size.rotation.y = n * 0.77;
  g.add(size);
  return g;
}

// ---------- one leaf ----------

/** Half width of a leaf blade along its length (0 stalk … 1 tip). */
const OVAL = (u) => 0.3 * Math.sin(PI * u ** 0.68) ** 0.8 * (1 - 0.35 * u);
/** A blade with a middle rib, side veins, a fold and a tip that hangs. width(u), veins: pairs, teeth: saw edge. */
export function bladeGeometry({ low = false, width = OVAL, veins = 8, fold = 0.16, hang = 0.14, teeth = 0.03, relief = 0.007, slant = 0.7 } = {}) {
  const nu = low ? 14 : veins * 7, nv = low ? 6 : 16, P = [], C = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    // The rows of the net run along the side veins: from the rib outwards and towards the tip.
    const u = i / nu, v = (j / nv) * 2 - 1, a = Math.abs(v), w = width(u) * (1 + (low ? 0 : teeth) * (((u * veins * 3) % 1) - 0.5) * a), x = u + slant * a * w * (1 - u ** 3), q = u * veins, side = Math.abs(q - Math.round(q)), on = u > 0.05 && u < 0.94;
    const vein = low || !on ? 0 : Math.max(0, 1 - side * 4.5) * (1 - a * 0.6), rib = Math.max(0, 1 - a * w * 45), pale = Math.max(vein * 0.8, rib);
    P.push(x, fold * w * a - hang * x * x + 0.03 * Math.sin(x * PI) + (low || !on ? 0 : relief * (Math.cos(q * 2 * PI) * -0.9) * Math.min(1, a * 3) * (1 - a * a)) - relief * rib + 0.012 * a * a * Math.sin(u * 15 + (v > 0 ? 1 : 0)), v * w);
    const k = 0.9 + 0.08 * Math.sin(u * 5 + v * 2); C.push(k + 0.8 * pale, k + 0.42 * pale, k + 0.4 * pale);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = solidGeometry(P, null, I); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
/** Leaf lying in the xz plane, stalk at the origin, pointing along +x. */
export function leaf(s, { size = 1, name = 'leaf' } = {}) {
  const g = new THREE.Group();
  const rib = () => limb([-0.16, -0.05, 0.05, 0.2, 0.4, 0.6, 0.8, 0.95].map((u) => [u, u < 0 ? 0.008 - u * 0.06 : 0.005 - 0.14 * u * u + 0.03 * Math.sin(u * PI), 0]), 0.0155, 0.004, s.low ? 5 : 9, 2);
  g.add(s.mesh(shared(s, 'leaf blade', () => bladeGeometry({ low: s.low }).translate(0, 0.02, 0)), soft(s, name, '', { side: 'double', rough: 0.55 })), s.mesh(shared(s, 'leaf rib', () => tint(rib(), () => [1, 1, 1])), soft(s, 'green', '', { rough: 0.6 })));
  g.scale.setScalar(size);
  return g;
}

// ---------- flower ----------

const smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
const mesh = (s, key, make, material) => { const m = new THREE.Mesh(shared(s, key, make), material); m.castShadow = m.receiveShadow = true; return m; };
const ball = (r, at, n = 14) => { const [x, y, z] = Array.isArray(r) ? r : [r, r, r], g = new THREE.SphereGeometry(1, n, Math.round(n * 0.65)); g.deleteAttribute('uv'); return g.scale(x, y, z).translate(...at); };
const plain = (g) => tint(g, () => [1, 1, 1]);

/** One petal standing on its base, hollow like a spoon, with fine lines from the base; three bones bend it. */
function petalShape(low, len, wide) {
  const nu = low ? 6 : 16, nv = low ? 6 : 14, P = [], C = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = (j / nv) * 2 - 1, w = wide * Math.sin(PI * Math.min(1, u * 0.93 + 0.055) ** 1.55) ** 0.62, notch = 0.05 * len * smooth(u, 0.8, 1) * (1 - Math.min(1, Math.abs(v) * 2.2)), line = low ? 0 : 0.5 + 0.5 * Math.cos(v * 9 * PI);
    P.push(v * w, u * len - notch - 0.03 * len * u * v * v, -0.36 * w * v * v * (1 - 0.6 * u) + 0.007 * Math.sin(v * 7 + u * 5) * u);
    const base = 1 - smooth(u, 0.05, 0.38); C.push(1.02 - 0.08 * line * (1 - u) + 0.14 * u, 0.94 - 0.16 * line * (1 - u) + 0.16 * u + 0.5 * base, 0.96 - 0.12 * line * (1 - u) + 0.12 * u - 0.2 * base);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = solidGeometry(P, null, I), index = new Uint16Array((P.length / 3) * 4), weight = new Float32Array((P.length / 3) * 4); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  for (let k = 0; k < P.length / 3; k++) { const u = P[k * 3 + 1] / len, b = smooth(u, 0.22, 0.52), c = smooth(u, 0.55, 0.88); index.set([0, 1, 2, 0], k * 4); weight.set([1 - b, b - c * b, c * b, 0], k * 4); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
  return g;
}
/**
 * Flower about `h` high on its stalk. .open(0–1): bud → in full bloom. .parts: petals (one mesh each), sepals,
 * stamens, pistil (stigma, style and ovary), stem; for labels and for taking the flower apart.
 */
export function flower(s, { h = 1, petal = 'pink', petals = 6, leaf: green = 'leaf' } = {}) {
  const g = new THREE.Group(), head = new THREE.Group(), low = s.low, leaves = soft(s, green, '', { rough: 0.6, side: 'double' }), hard = soft(s, '#ffffff', '', { rough: 0.55 }), n = low ? 7 : 12;
  const colour = (q, c) => { const t = s.tone(c); return tint(q, () => [t.r, t.g, t.b]); };
  const stem = () => merged([plain(limb([[0, 0, 0], [0.012, 0.25, 0], [-0.004, 0.55, 0.004], [0, 0.78, 0.01], [0, 0.845, 0.036]], 0.0155, 0.0125, n, 4)), ...[[0.16, 0.5, 0.34], [0.36, 3.5, 0.29]].map(([y, a, l]) => bladeGeometry({ low, veins: 6, fold: 0.3, hang: 0.55, width: (u) => 0.2 * Math.sin(PI * u ** 0.7) ** 0.8 }).rotateZ(0.95).scale(l, l, l).rotateY(a).translate(0.008, y, 0))]);
  g.add(mesh(s, 'flower stem', stem, leaves)); head.position.set(0, 0.85, 0.04); head.rotation.x = 0.55; g.add(head);
  const cup = () => merged([plain(ball([0.032, 0.03, 0.032], [0, 0.002, 0], n)), ...Array.from({ length: 5 }, (_, i) => bladeGeometry({ low: true, fold: 0.35, hang: 0.25, width: (u) => 0.2 * Math.sin(PI * u ** 0.6) ** 0.8 }).scale(0.135, 0.135, 0.16).rotateZ(0.1).translate(0.022, 0.0, 0).rotateY((i / 5) * 2 * PI + 0.3))]);
  const sepals = mesh(s, 'flower sepals', cup, leaves); head.add(sepals);
  const skinOf = soft(s, petal, '', { rough: 0.6, side: 'double' }), crown = Array.from({ length: petals }, (_, i) => { const turn = new THREE.Group(), bend = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; turn.rotation.y = (i / petals) * 2 * PI; bend[0].position.set(0, 0.014 + (i % 2) * 0.005, 0.022); bend[1].position.y = 0.095; bend[2].position.y = 0.085; bend[0].add(bend[1]); bend[1].add(bend[2]); turn.add(bend[0]); head.add(turn);
    const at = [0, 0.095, 0.18].map((y) => new THREE.Matrix4().makeTranslation(0, y, 0)), m = skin(shared(s, 'flower petal', () => petalShape(low, 0.25, 0.098)), skinOf, skeleton({ 0: bend[0], 1: bend[1], 2: bend[2] }, ['0', '1', '2'], at)); bend[0].add(m); m.userData.bend = bend; return m; });
  const count = low ? 6 : 10, threads = () => merged(Array.from({ length: count }, (_, i) => { const q = (i / count) * 2 * PI + 0.2, c = Math.cos(q), z = Math.sin(q), l = 0.122 + 0.012 * Math.sin(i * 2.1); return [colour(limb([[c * 0.016, 0.02, z * 0.016], [c * 0.028, 0.02 + l * 0.55, z * 0.028], [c * 0.052, 0.02 + l, z * 0.052]], 0.0032, 0.0022, low ? 4 : 6, 3), '#f4e6c4'), ...[-1, 1].map((k) => colour(ball([0.0055, 0.0145, 0.0065], [0, 0, k * 0.0052], low ? 6 : 10).rotateZ(-0.35).rotateY(-q).translate(c * 0.053, 0.023 + l, z * 0.053), '#e2a52f'))]; }).flat());
  const middle = () => merged([colour(loftGeometry([[0.015, 0.012], [0.032, 0.0235], [0.056, 0.022], [0.074, 0.0095], [0.115, 0.0056], [0.158, 0.0062]].map(([y, r]) => ({ at: [0, y, 0], r })), { seg: n, steps: low ? 1 : 4 }), '#8fb45a'), ...[0, 1, 2].map((i) => colour(ball([0.0125, 0.0068, 0.009], [0.0095, 0.163, 0], low ? 6 : 12).rotateY((i / 3) * 2 * PI), '#d9d27a'))]);
  const stamens = mesh(s, 'flower stamens', threads, hard), pistil = mesh(s, 'flower pistil', middle, hard); head.add(stamens, pistil);
  g.parts = { petals: crown, sepals, stamens, pistil, head, stem: g.children[0] };
  g.open = (u) => { const q = smooth(u, 0, 1); crown.forEach((m, i) => { const [a, b, c] = m.userData.bend; a.rotation.x = lerp(0.3 + (i % 2) * 0.05, 0.92 + (i % 2) * 0.1, q); b.rotation.x = lerp(-0.42, 0.2, q); c.rotation.x = lerp(-0.62, 0.38, q); a.scale.set(lerp(0.74, 1, q), lerp(0.86, 1, q), 1); }); sepals.scale.set(lerp(0.8, 1, q), lerp(1.5, 1, q), lerp(0.8, 1, q)); stamens.scale.setScalar(lerp(0.72, 1, q)); pistil.scale.setScalar(lerp(0.78, 1, q)); return g; };
  g.open(1);
  g.scale.setScalar(h);
  g.updateMatrixWorld(true);
  return g;
}

// ---------- a bean that grows ----------

/**
 * Bean seedling; the soil surface is y = 0, the seed lies at y = −0.13 · h. .grow(0–1): seed → root → a bent stem
 * that lifts the seed leaves out of the ground → it straightens and opens its first true leaves, `h` high.
 */
export function seedling(s, { h = 1, leaf: green = 'leaf' } = {}) {
  const g = new THREE.Group(), low = s.low, D = -0.13, rings = low ? 14 : 30, seg = low ? 6 : 12, pts = Array.from({ length: rings }, () => V()), leafy = soft(s, green, '', { rough: 0.6, side: 'double' });
  const stem = pipe(rings, seg, soft(s, '#9fbf6a', '', { rough: 0.6 })), root = pipe(rings, seg, soft(s, '#efe3c8', '', { rough: 0.8 })), side = new THREE.Group(), top = new THREE.Group(); g.add(stem, root, side, top);
  const hairs = Array.from({ length: low ? 5 : 11 }, (_, i) => { const m = mesh(s, 'bean side root', () => plain(limb([[0, 0, 0], [0.06, -0.012, 0.006], [0.12, -0.04, -0.004], [0.17, -0.085, 0.006]], 0.0055, 0.0012, low ? 4 : 6, 3)), root.material); m.rotation.y = i * 2.4; side.add(m); return m; });
  // Seed leaves: two thick halves, flat where they lie against each other.
  const half = () => { const q = new THREE.SphereGeometry(1, low ? 10 : 24, low ? 7 : 16); q.deleteAttribute('uv'); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * 0.044 - 0.012 * (1 - y * y), y * 0.07 + 0.066, Math.max(0, z) * 0.027 + Math.min(0, z) * 0.002); } q.computeVertexNormals(); return tint(q, (x, y) => [0.95 + y, 0.98 + y * 0.6, 0.9]); };
  const cotyledon = soft(s, '#b9c77a', '', { rough: 0.6 }).clone(), young = s.tone('#e9dcb4'), old = s.tone('#93b45c'), pair = [1, -1].map((k) => { const hinge = new THREE.Group(), m = mesh(s, 'bean seed leaf', half, cotyledon); m.rotation.y = k > 0 ? 0 : PI; if (k < 0) m.scale.x = -1; hinge.add(m); top.add(hinge); return hinge; });
  const coat = mesh(s, 'bean coat', () => { const q = ball([0.049, 0.078, 0.034], [0, 0.064, 0], low ? 10 : 24), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - 0.012 * (1 - ((p.getY(i) - 0.064) / 0.078) ** 2)); q.computeVertexNormals(); return tint(q, (x, y, z) => { const v = 0.85 + 0.3 * Math.sin(x * 90 + Math.sin(y * 60) * 2) * Math.sin(z * 80 + y * 50); return [v, v, v]; }); }, soft(s, '#8c4a35', '', { rough: 0.32 })); top.add(coat);
  // The shoot above them: a short stalk with two heart-shaped leaves and the bud of the next ones.
  const shoot = new THREE.Group(), heart = (u) => 0.4 * Math.sin(PI * u ** 0.55) ** 0.75 * (1 - 0.22 * u); top.add(shoot);
  const stalk = mesh(s, 'bean stalk', () => plain(limb([[0, 0, 0], [0.004, 0.14, 0], [0, 0.3, 0]], 0.0125, 0.0095, seg, 3)), stem.material), bud = mesh(s, 'bean bud', () => plain(merged([ball([0.011, 0.028, 0.009], [0, 0.315, 0], 10), ball([0.008, 0.02, 0.008], [0.009, 0.31, 0.004], 8)])), leafy); shoot.add(stalk);
  const true2 = [0, 1].map((k) => { const m = mesh(s, 'bean leaf', () => merged([bladeGeometry({ low, veins: 6, fold: 0.18, hang: 0.3, teeth: 0, width: heart }).scale(0.29, 0.29, 0.29).translate(0.07, 0.012, 0), plain(limb([[0, 0, 0], [0.04, 0.012, 0], [0.085, 0.013, 0]], 0.0062, 0.0045, low ? 4 : 7, 2))]), leafy), hinge = new THREE.Group(); hinge.rotation.y = k * PI + 0.25; hinge.add(m); shoot.add(hinge); return { hinge, m }; }); shoot.add(bud);
  g.parts = { root, stem, seed: coat, seedLeaves: pair, leaves: true2.map((q) => q.m) };
  g.grow = (u) => {
    const down = smooth(u, 0.06, 0.62), lift = smooth(u, 0.2, 0.62), hook = 1 - smooth(u, 0.5, 0.72), open = smooth(u, 0.58, 0.82), shootUp = smooth(u, 0.68, 1);
    const long = 0.012 + 0.34 * down; root.visible = u > 0.05; for (let i = 0; i < rings; i++) { const q = i / (rings - 1); pts[i].set(0.02 * Math.sin(q * 5) * down, D - q * long, 0.014 * Math.sin(q * 7 + 1) * down); } root.set(pts, (q) => 0.0125 * (0.4 + 0.6 * smooth(u, 0.06, 0.4)) * (1 - 0.88 * q ** 0.8));
    hairs.forEach((m, i) => { const q = 0.12 + (i / hairs.length) * 0.7, k = smooth(down * 1.15 - q, 0.05, 0.6); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, k * (1.15 - 0.5 * q))); m.position.set(0.02 * Math.sin(q * 5) * down, D - q * long, 0.014 * Math.sin(q * 7 + 1) * down); });
    // The stem grows as a hook: its neck comes out of the ground first and pulls the seed leaves after it.
    const len = 0.02 + 0.6 * lift, bend = PI * 0.93 * hook * smooth(u, 0.12, 0.26); let x = 0, y = D; const step = len / (rings - 1); stem.visible = u > 0.12;
    for (let i = 0; i < rings; i++) { const q = i / (rings - 1), a = bend * smooth(q, 1 - 0.13 / Math.max(0.13, len), 1); pts[i].set(x, y, 0); x += Math.sin(a) * step; y += Math.cos(a) * step; }
    stem.set(pts, (q) => 0.0165 * (0.55 + 0.45 * lift) * (1 - 0.12 * q));
    top.position.copy(pts[rings - 1]); top.rotation.z = -(u < 0.26 ? lerp(1.9, PI * 0.93, smooth(u, 0.12, 0.26)) : bend);
    pair.forEach((q, k) => { q.rotation.x = (k ? -1 : 1) * 1.15 * open; q.scale.setScalar(lerp(1, 0.86, smooth(u, 0.85, 1))); }); cotyledon.color.copy(young).lerp(old, smooth(u, 0.4, 0.75));
    const worn = smooth(u, 0.42, 0.56); coat.visible = worn < 1; coat.scale.set(1 + worn * 0.1, 1 - worn, 1 + worn * 0.1); coat.position.y = worn * 0.13;
    shoot.visible = shootUp > 0; stalk.scale.set(0.5 + 0.5 * shootUp, Math.max(0.01, shootUp), 0.5 + 0.5 * shootUp); bud.scale.setScalar(Math.max(0.01, shootUp)); bud.position.y = 0;
    true2.forEach(({ hinge, m }) => { hinge.position.y = 0.3 * shootUp; m.scale.setScalar(Math.max(0.01, shootUp ** 1.3)); m.rotation.z = lerp(1.35, 0.32, smooth(u, 0.74, 1)); });
    return g;
  };
  g.grow(1);
  g.scale.setScalar(h / 0.84);
  return g;
}
