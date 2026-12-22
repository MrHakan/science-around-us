// Bodies that bend: one smooth skin over joints. The clay (../sculpt.js) says where the skin is, and each
// piece of clay names the bone it hangs on; where two bones meet, a corner follows both, so no joint gapes.
import * as THREE from '../../vendor/three.js';
import { sculptGeometry, solid } from '../sculpt.js';
import { SCANS, SURFACES, dress } from '../surfaces.js';

// ---------- keeping: shapes are made once, and shared by everything in one scene ----------

const kept = new Map(), scenes = new WeakMap();
/** Geometry made once per page load; every scene gets its own copy, because a scene throws its shapes away. */
export function shared(s, key, make) {
  const mine = scenes.get(s.root) || scenes.set(s.root, new Map()).get(s.root), k = `${key}|${s.low ? 'low' : 'fine'}`;
  if (!mine.has(k)) { if (!kept.has(k)) kept.set(k, make()); mine.set(k, kept.get(k).clone()); }
  return mine.get(k);
}

// ---------- two ways to lay a net over the clay ----------

/** An even net: for bodies with branches (a shirt with sleeves, an animal with legs). */
export const evenNet = (parts, { cell, melt }) => sculptGeometry(parts, { cell, melt });

/**
 * An ordered net: ray(i / rows, j / seg) → [from, direction] looks out from inside, the net lies where the ray
 * leaves the clay. Fine where the rays are close together: a face needs smaller meshes than the back of a head.
 */
export function rayNet(field, rows, seg, ray, { caps = [true, true], reach = 0.5, e = 0.002 } = {}) {
  const P = [], N = [], I = [], d = new THREE.Vector3();
  const put = (x, y, z) => { P.push(x, y, z); d.set(field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)).normalize(); N.push(d.x, d.y, d.z); };
  for (let i = 0; i <= rows; i++) for (let j = 0; j < seg; j++) {
    const [o, v] = ray(i / rows, j / seg), l = Math.hypot(...v); let t = 0;
    for (let n = 0; n < 60 && t < reach; n++) { const q = field(o[0] + (v[0] / l) * t, o[1] + (v[1] / l) * t, o[2] + (v[2] / l) * t); if (q > -2e-4) break; t += Math.max(4e-4, -q * 0.9); }
    put(o[0] + (v[0] / l) * t, o[1] + (v[1] / l) * t, o[2] + (v[2] / l) * t);
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); I.push(a, b, a + seg, b, b + seg, a + seg); }
  caps.forEach((on, end) => {
    if (!on) return;
    const base = end * rows * seg, k = P.length / 3, m = [0, 0, 0]; for (let j = 0; j < seg; j++) for (let q = 0; q < 3; q++) m[q] += P[(base + j) * 3 + q] / seg;
    put(...m); for (let j = 0; j < seg; j++) { const a = base + j, b = base + ((j + 1) % seg); if (end) I.push(k, a, b); else I.push(k, b, a); }
  });
  outwards(P, I, (q, d) => d.fromArray(N, q * 3));
  return solidGeometry(P, N, I);
}
/** Turns the triangles of a net so that its outside is outside: way(corner, vector) says roughly where that is. */
function outwards(P, I, way) {
  let sum = 0; const v = [0, 1, 2].map(() => new THREE.Vector3()), d = new THREE.Vector3();
  for (let q = 0; q < I.length; q += 3) { v.forEach((w, k) => w.fromArray(P, I[q + k] * 3)); v[1].sub(v[0]); v[2].sub(v[0]); sum += v[1].cross(v[2]).dot(way(I[q], d)); }
  if (sum < 0) for (let q = 0; q < I.length; q += 3) [I[q + 1], I[q + 2]] = [I[q + 2], I[q + 1]];
}
export function solidGeometry(P, N, I) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I); if (!N) g.computeVertexNormals();
  return g;
}

// ---------- which bone moves which corner ----------

/** Writes skinIndex and skinWeight from the clay: parts carry `bone`; soft is how far two bones share a corner. */
export function hang(g, parts, names, soft = 0.012) {
  const pos = g.attributes.position, n = pos.count, index = new Uint16Array(n * 4), weight = new Float32Array(n * 4);
  const bones = names.map((b) => parts.filter((p) => p.bone === b && !p.cut).map((p) => solid(p).at));
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), d = bones.map((all) => all.reduce((m, f) => Math.min(m, f(x, y, z)), 9)), best = Math.min(...d);
    const top = d.map((v, k) => [Math.exp((best - v) / soft), k]).sort((a, b) => b[0] - a[0]).slice(0, 4), sum = top.reduce((q, [w]) => q + w, 0);
    top.forEach(([w, k], q) => { index[i * 4 + q] = k; weight[i * 4 + q] = w / sum; });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
  return g;
}
/** Everything follows one bone. */
export function hangOn(g, bone, names) {
  const n = g.attributes.position.count, index = new Uint16Array(n * 4), weight = new Float32Array(n * 4), k = names.indexOf(bone);
  for (let i = 0; i < n; i++) { index[i * 4] = k; weight[i * 4] = 1; }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
  return g;
}

/**
 * A hem or cuff around the clay: at = its middle, along = the way the limb goes, x = any direction across.
 * profile: [[along, out], …], out counted from the skin of the clay.
 */
export function band(field, at, along, x, profile, seg = 24, reach = 0.4) {
  const A = new THREE.Vector3(...along).normalize(), X = new THREE.Vector3(...x).normalize(), Y = new THREE.Vector3().crossVectors(A, X), P = [], I = [], n = profile.length;
  for (let j = 0; j < seg; j++) {
    const q = (j / seg) * Math.PI * 2, d = X.clone().multiplyScalar(Math.cos(q)).addScaledVector(Y, Math.sin(q)); let t = 0;
    for (let k = 0; k < 60 && t < reach; k++) { const v = field(at[0] + d.x * t, at[1] + d.y * t, at[2] + d.z * t); if (v > -2e-4) break; t += Math.max(4e-4, -v * 0.9); }
    for (const [a, o] of profile) P.push(...at.map((v, i) => v + d.getComponent(i) * (t + o) + A.getComponent(i) * a));
  }
  for (let j = 0; j < seg; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = ((j + 1) % seg) * n + i; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const m = new THREE.Vector3(...at); outwards(P, I, (q, d) => { d.fromArray(P, q * 3).sub(m); return d.addScaledVector(A, -d.dot(A)); });
  return solidGeometry(P, null, I);
}

/** Light and shade per corner, or a colour of its own: fn(x, y, z, i) → [r, g, b]; multiplies the material's colour. */
export function tint(g, fn) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2]; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
/** Several shapes as one, with only the attributes that all of them have. */
export function merged(list) {
  const keys = Object.keys(list[0].attributes).filter((k) => list.every((g) => g.attributes[k]));
  const all = list.map((g) => { const h = new THREE.BufferGeometry(); for (const k of keys) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index || Array.from({ length: g.attributes.position.count }, (_, i) => i)); return h; });
  return THREE.mergeGeometries(all, false);
}

// ---------- on stage ----------

/**
 * Material for soft bodies: the colour of the option, tints per corner, and a scan ('fabric', 'leather', …).
 * A ready material stays as it is.
 */
export function soft(s, name, tex, opts = {}) {
  if (name?.isMaterial) return name;
  const look = SCANS[tex] || SURFACES[tex] || {}, m = s.mat(name, { tex: false, vertexColors: true, rough: look.rough, ...opts, use: `body ${tex || ''}` });
  if (!s.low && look.tex && !m.userData.scan) { m.userData.scan = tex; dress(m, look); }
  return m;
}

/** Skeleton over joints (Object3Ds under `root`). rest: { name: Matrix4 } where each joint was when the skin was made. */
export function skeleton(joints, names, rest) { return new THREE.Skeleton(names.map((n) => joints[n]), names.map((n) => rest[n].clone().invert())); }

/** One skin over the joints; put it anywhere under the root. */
export function skin(geometry, material, bones, { cast = true } = {}) {
  const m = new THREE.SkinnedMesh(geometry, material);
  m.bind(bones, new THREE.Matrix4());
  m.frustumCulled = false; m.castShadow = cast && !(material.opacity < 0.6); m.receiveShadow = true;
  return m;
}

/** Pipe whose path may change every frame: .set(points, u → radius). points: as many Vector3s as rings. */
export function pipe(rings, seg, material) {
  const P = new Float32Array(rings * seg * 3), N = new Float32Array(rings * seg * 3), I = [], g = new THREE.BufferGeometry(), t = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); I.push(a, b, a + seg, b, b + seg, a + seg); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(rings * seg * 3).fill(1), 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  m.set = (pts, radius) => { for (let i = 0; i < rings; i++) { t.subVectors(pts[Math.min(rings - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); x.crossVectors(z, t).normalize(); y.crossVectors(t, x); const r = radius(i / (rings - 1)); for (let j = 0; j < seg; j++) { const a = (j / seg) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a), k = (i * seg + j) * 3; N[k] = x.x * c + y.x * n; N[k + 1] = x.y * c + y.y * n; N[k + 2] = x.z * c + y.z * n; P[k] = pts[i].x + N[k] * r; P[k + 1] = pts[i].y + N[k + 1] * r; P[k + 2] = pts[i].z + N[k + 2] * r; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return m;
}
