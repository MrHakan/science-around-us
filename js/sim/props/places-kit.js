// Tools for models made of many small pieces (houses, ships, cars): crisp shapes with few triangles, and a
// workbench that joins everything of one material into one mesh, so that a ship with a thousand parts is
// drawn in a handful of calls. Finished pieces are kept: the second car costs nothing.
import * as THREE from '../../vendor/three.js';
import { SCANS, SURFACES } from '../surfaces.js';

const PI = Math.PI, TAU = PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Smooth curve through [[x, y], …] (sorted by x) that never overshoots its points. */
export function curve(points) {
  const n = points.length, X = points.map((p) => p[0]), Y = points.map((p) => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => {
    if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1];
    let i = 0; while (x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, a = t * t, b = a * t;
    return (2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h * m[i + 1];
  };
}

const geo = (P, N, I, shade) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  if (shade) g.setAttribute('shade', new THREE.Float32BufferAttribute(shade, 1));
  g.setIndex(I);
  if (!N) g.computeVertexNormals();
  return g;
};

/** Box whose edges are cut by r and shaded as if they were round: 44 triangles. */
export function block(w, h, d, r = 0) {
  r = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
  const H = [w / 2, h / 2, d / 2], P = [], N = [], I = [], id = {};
  for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const p = [0, 0, 0], n = [0, 0, 0], u = (ax + 1) % 3, v = (ax + 2) % 3;
    p[ax] = sg * H[ax]; p[u] = a * (H[u] - r); p[v] = b * (H[v] - r); n[ax] = sg;
    const c = [0, 0, 0]; c[ax] = sg; c[u] = a; c[v] = b; id[`${ax}|${c}`] = P.length / 3; P.push(...p); N.push(...n);
  }
  const at = (ax, c) => id[`${ax}|${c}`], out = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  const tri = (a, b, c) => { A.fromArray(P, a * 3); B.fromArray(P, b * 3); C.fromArray(P, c * 3); out.copy(A).add(B).add(C); if (B.sub(A).cross(C.sub(A)).dot(out) < 0) I.push(a, c, b); else I.push(a, b, c); };
  for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const c = [0, 0, 0]; c[ax] = sg; c[u] = a; c[v] = b; return at(ax, c); }); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
  if (r > 0) {
    for (let ax = 0; ax < 3; ax++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, e = (face, k) => { const c = [0, 0, 0]; c[ax] = k; c[u] = a; c[v] = b; return at(face, c); }; tri(e(u, -1), e(u, 1), e(v, 1)); tri(e(u, -1), e(v, 1), e(v, -1)); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) tri(at(0, [a, b, c]), at(1, [a, b, c]), at(2, [a, b, c]));
  }
  return geo(P, N, I);
}

/** Outline [[x, y], …] (either way round) pushed out along z, centred; edges cut by r, soft corners stay smooth. */
export function prism(outline, depth, r = 0, crease = 0.7) {
  let O = outline.map(([x, y]) => new THREE.Vector2(x, y));
  if (THREE.ShapeUtils.area(O) < 0) O = O.reverse();
  const n = O.length, P = [], N = [], I = [], dir = O.map((p, i) => { const q = O[(i + 1) % n], d = q.clone().sub(p).normalize(); return new THREE.Vector2(d.y, -d.x); });
  const inner = O.map((p, i) => { const a = dir[(i + n - 1) % n], b = dir[i], m = a.clone().add(b), k = r / Math.max(0.35, 1 + a.dot(b)); return p.clone().addScaledVector(m, -k); });
  const faces = THREE.ShapeUtils.triangulateShape(inner, []), z = depth / 2;
  const put = (p, h, a, b, c) => { P.push(p.x, p.y, h); N.push(a, b, c); return P.length / 3 - 1; };
  for (const sg of [1, -1]) { const base = P.length / 3; inner.forEach((p) => put(p, sg * z, 0, 0, sg)); faces.forEach(([a, b, c]) => (sg > 0 ? I.push(base + a, base + b, base + c) : I.push(base + a, base + c, base + b))); }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, soft = (a, b) => (Math.acos(clamp(a.dot(b), -1, 1)) < crease ? a.clone().add(b).normalize() : null);
    const na = soft(dir[(i + n - 1) % n], dir[i]) || dir[i], nb = soft(dir[i], dir[j]) || dir[i];
    const a = put(O[i], z - r, na.x, na.y, 0), b = put(O[j], z - r, nb.x, nb.y, 0), c = put(O[j], r - z, nb.x, nb.y, 0), d = put(O[i], r - z, na.x, na.y, 0);
    I.push(a, d, c, a, c, b);
    if (r > 0) { I.push(i, a, b, i, b, j, n + i, c, d, n + i, n + j, c); }
  }
  return geo(P, N, I);
}

/** Corners of an outline rounded: r is one radius or a list, one for each corner. */
export function soften(outline, r, n = 5) {
  const out = [], m = outline.length;
  outline.forEach(([x, y], i) => {
    const q = Array.isArray(r) ? r[i] : r, a = outline[(i + m - 1) % m], b = outline[(i + 1) % m]; if (!q) { out.push([x, y]); return; }
    const la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y), k = Math.min(q, la * 0.48, lb * 0.48), A = [x + ((a[0] - x) / la) * k, y + ((a[1] - y) / la) * k], B = [x + ((b[0] - x) / lb) * k, y + ((b[1] - y) / lb) * k];
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * x + t * t * B[0], u * u * A[1] + 2 * u * t * y + t * t * B[1]]); }
  });
  return out;
}

/** Turned shape around y from [[radius, y], …]; sharp corners stay sharp. */
export function turned(profile, seg = 32, { arc = TAU, from = 0, crease = 0.6 } = {}) {
  const P = [], N = [], I = [], pts = profile.map(([x, y]) => new THREE.Vector2(x, y)), dirs = pts.slice(1).map((p, i) => { const d = p.clone().sub(pts[i]).normalize(); return new THREE.Vector2(d.y, -d.x); });
  dirs.forEach((d, i) => {
    const ends = [[pts[i], i && Math.acos(clamp(d.dot(dirs[i - 1]), -1, 1)) < crease ? d.clone().add(dirs[i - 1]).normalize() : d], [pts[i + 1], i < dirs.length - 1 && Math.acos(clamp(d.dot(dirs[i + 1]), -1, 1)) < crease ? d.clone().add(dirs[i + 1]).normalize() : d]], base = P.length / 3;
    for (let j = 0; j <= seg; j++) { const a = from + (j / seg) * arc, c = Math.cos(a), q = Math.sin(a); for (const [p, m] of ends) { P.push(p.x * q, p.y, p.x * c); N.push(m.x * q, m.y, m.x * c); } }
    for (let j = 0; j < seg; j++) { const a = base + j * 2; if (pts[i].x > 1e-6) I.push(a, a + 2, a + 1); if (pts[i + 1].x > 1e-6) I.push(a + 1, a + 2, a + 3); }
  });
  return geo(P, N, I);
}

/** Round bar between two points. */
export function rod(a, b, r = 0.01, sides = 6, r2 = r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), sides, 1, r < 0.012);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return g;
}

/** Bent pipe through points. */
export const pipe = (points, r, { seg = points.length * 5, sides = 8, tension = 0.5, closed = false } = {}) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', tension), seg, r, sides, closed);

/**
 * Smooth skin: at(u, v, i, j) → [x, y, z] on a net of nu × nv cells. Returns { piece(i0, i1, j0, j1), P, N }: pieces of
 * one skin keep its shading, so a hull can change colour at the waterline without a seam. turn: other side out.
 */
export function net(nu, nv, at, { wrap = false, turn = false } = {}) {
  const P = [], W = nv + 1;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(...at(i / nu, j / nv, i, j));
  const N = new Float32Array(P.length), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3();
  const add = (p, q, r) => { a.fromArray(P, p * 3); b.fromArray(P, q * 3); c.fromArray(P, r * 3); e.subVectors(b, a); f.subVectors(c, a); e.cross(f); for (const k of [p, q, r]) { N[k * 3] += e.x; N[k * 3 + 1] += e.y; N[k * 3 + 2] += e.z; } };
  const cell = (i, j) => { const p = i * W + j; return turn ? [p, p + 1, p + W, p + 1, p + W + 1, p + W] : [p, p + W, p + 1, p + 1, p + W, p + W + 1]; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = cell(i, j); add(q[0], q[1], q[2]); add(q[3], q[4], q[5]); }
  if (wrap) for (let i = 0; i <= nu; i++) for (let k = 0; k < 3; k++) { const p = (i * W) * 3 + k, q = (i * W + nv) * 3 + k; N[p] = N[q] = N[p] + N[q]; }
  for (let k = 0; k < N.length; k += 3) { const l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; }
  // Between the corners of the net: i and j may be fractions.
  const spot = (i, j, off = 0) => { const a0 = Math.min(nu - 1, Math.max(0, Math.floor(i))), b0 = Math.min(nv - 1, Math.max(0, Math.floor(j))), fu = i - a0, fv = j - b0, p = [], n = []; for (let q = 0; q < 3; q++) { const f = (A) => mix(mix(A[(a0 * W + b0) * 3 + q], A[((a0 + 1) * W + b0) * 3 + q], fu), mix(A[(a0 * W + b0 + 1) * 3 + q], A[((a0 + 1) * W + b0 + 1) * 3 + q], fu), fv); p.push(f(P)); n.push(f(N)); } const l = Math.hypot(...n) || 1; return { at: p.map((x, q) => x + (n[q] / l) * off), n: n.map((x) => x / l) }; };
  return {
    P, N, spot,
    /** A patch of any shape on the skin: where(u, v) → [i, j]. For lamps, stripes, hatches. */
    patch(a, b, where, off = 0.002) { const p = [], n = [], I = []; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const q = spot(...where(i / a, j / b), off); p.push(...q.at); n.push(...q.n); if (i < a && j < b) { const m = i * (b + 1) + j, w = b + 1; if (turn) I.push(m, m + 1, m + w, m + 1, m + w + 1, m + w); else I.push(m, m + w, m + 1, m + 1, m + w, m + w + 1); } } return geo(p, n, I); },
    /** Part of the skin, lifted by `off` along its normals (windows, stripes). */
    piece(i0 = 0, i1 = nu, j0 = 0, j1 = nv, off = 0) {
      const p = [], n = [], I = [], w = j1 - j0 + 1;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = (i * W + j) * 3; for (let q = 0; q < 3; q++) { p.push(P[k + q] + N[k + q] * off); n.push(N[k + q]); } }
      for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < j1 - j0; j++) { const q = i * w + j; if (turn) I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); else I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
      return geo(p, n, I);
    },
  };
}
/** The same as net, when only the whole skin is wanted. */
export const skin = (nu, nv, at, opts) => net(nu, nv, at, opts).piece();

// ---------- the workbench ----------

const kept = new Map(), scenes = new WeakMap();
const E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), K = new THREE.Vector3();
const matrix = ({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1 }) => new THREE.Matrix4().compose(V.set(...at), Q.setFromEuler(E.set(...rot)), Array.isArray(scale) ? K.set(...scale) : K.setScalar(scale));

function bench(s) {
  const piles = new Map(), stack = [new THREE.Matrix4()], fine = !s.low;
  const k = {
    low: s.low, tone: s.tone,
    /** Lay a shape on the bench. opts: at, rot, scale, cast, receive, shade (brightness) and the options of s.mat. */
    put(g, name, { at, rot, scale, cast = true, receive = true, shade = 1, ...mat } = {}) {
      const own = SURFACES[name] || {}, scan = fine && mat.tex !== false && !mat.flat && !(mat.opacity < 0.95) && (typeof mat.tex === 'string' ? mat.tex : own.tex), look = typeof mat.tex === 'string' ? SCANS[mat.tex] || SURFACES[mat.tex] || {} : own;
      const paint = !scan && !(mat.opacity < 0.95) && !mat.glow && !mat.plain;
      const m = stack.at(-1).clone(); if (at || rot || scale) m.multiply(matrix({ at, rot, scale }));
      let grain = ''; if (scan && (look.grain || SURFACES[mat.tex]?.grain)) { g.computeBoundingBox(); const q = g.boundingBox.getSize(new THREE.Vector3()), far = q.x > q.y && q.x >= q.z ? [1, 0, 0] : q.z > q.y ? [0, 0, 1] : [0, 1, 0], d = new THREE.Vector3(...far).transformDirection(m), ax = [Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)]; grain = 'xyz'[ax.indexOf(Math.max(...ax))]; }
      // Painted pieces share four kinds of gloss, bare or metallic: fewer materials, fewer draws.
      const gloss = mat.rough ?? look.rough ?? 0.72;
      const opts = paint ? { rough: gloss < 0.2 ? 0.1 : gloss < 0.48 ? 0.35 : gloss < 0.7 ? 0.58 : 0.86, metal: (mat.metal ?? own.metal ?? 0) > 0.4 ? 0.8 : 0, ...(mat.side ? { side: mat.side } : {}), ...(mat.flat ? { flat: true } : {}), vertexColors: true } : mat;
      const who = paint ? '#ffffff' : name, key = JSON.stringify([who?.isColor ? who.getHexString() : who, opts, grain, paint || cast, receive]);
      if (!piles.has(key)) piles.set(key, { name: who, opts, grain, cast: paint || cast, receive, list: [] });
      piles.get(key).list.push([g, m, paint ? (name?.isColor ? name : s.tone(name)) : null, shade]);
      return k;
    },
    box: (w, h, d, name, { r, ...o } = {}) => k.put(block(w, h, d, r ?? Math.min(0.02, Math.min(w, h, d) * 0.12)), name, o),
    cyl: (r, h, name, { top = r, seg = fine ? 24 : 12, edge = Math.min(0.012, h * 0.2, Math.min(r, top) * 0.2), arc, from, ...o } = {}) => k.put(turned([[0, -h / 2], [r - edge, -h / 2], [r, -h / 2 + edge], [top, h / 2 - edge], [top - edge, h / 2], [0, h / 2]], seg, { crease: 0.9, arc, from }), name, o),
    prism: (outline, depth, name, { r = 0, crease, ...o } = {}) => k.put(prism(outline, depth, r, crease), name, o),
    turn: (profile, name, { seg = fine ? 32 : 16, arc, from, crease, ...o } = {}) => k.put(turned(profile, seg, { arc, from, crease }), name, o),
    rod: (a, b, r, name, { sides = fine ? 6 : 4, r2, ...o } = {}) => k.put(rod(a, b, r, sides, r2), name, o),
    pipe: (points, r, name, { seg, sides = fine ? 8 : 5, tension, closed, ...o } = {}) => k.put(pipe(points, r, { seg, sides, tension, closed }), name, o),
    ball: (r, name, { seg = fine ? 20 : 10, ...o } = {}) => k.put(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.6)), name, o),
    skin: (nu, nv, at, name, { wrap, turn, ...o } = {}) => k.put(skin(nu, nv, at, { wrap, turn }), name, o),
    /** Everything that fn lays down is moved, turned or mirrored (scale: [1, 1, -1]) together. */
    group(place, fn) { stack.push(stack.at(-1).clone().multiply(matrix(place))); fn(k); stack.pop(); return k; },
    done: () => [...piles.values()].map((p) => ({ ...p, list: undefined, geometry: join(p.list) })),
  };
  return k;
}

function join(list) {
  let nv = 0, ni = 0;
  for (const [g] of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const painted = Boolean(list[0][2]), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = painted ? new Float32Array(nv * 3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let a = 0, b = 0;
  for (const [g, m, tone, shade] of list) {
    const p = g.attributes.position, n = g.attributes.normal, h = g.attributes.shade, count = p.count, flip = m.determinant() < 0; nm.getNormalMatrix(m);
    for (let i = 0; i < count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3);
      if (C) { const q = shade * (h ? h.getX(i) : 1), j = (a + i) * 3; C[j] = tone.r * q; C[j + 1] = tone.g * q; C[j + 2] = tone.b * q; }
    }
    const len = g.index ? g.index.count : count; for (let i = 0; i < len; i++) I[b + (flip ? i - (i % 3) + (2 - (i % 3)) : i)] = a + (g.index ? g.index.getX(i) : i);
    a += count; b += len;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (C) g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  return g;
}

/**
 * Meshes of a model: make(k) lays its pieces on the bench once; the same recipe gives the finished pieces again.
 * recipe: everything the shape depends on (options, colours).
 */
export function baked(s, recipe, make) {
  const key = `${s.c.dark ? 1 : 0}${s.low ? 1 : 0}|${typeof recipe === 'string' ? recipe : JSON.stringify(recipe)}`;
  if (!kept.has(key)) { if (kept.size > 120) kept.delete(kept.keys().next().value); const k = bench(s); make(k); kept.set(key, k.done()); }
  // One copy per scene: a scene throws its shapes away when it ends, twenty equal houses in it share one.
  if (!scenes.has(s)) scenes.set(s, new Map());
  const here = scenes.get(s); if (!here.has(key)) here.set(key, kept.get(key).map((p) => p.geometry.clone()));
  return kept.get(key).map((p, i) => { const m = new THREE.Mesh(here.get(key)[i], s.mat(p.name, p.opts, p.grain || 'y')); m.castShadow = p.cast && !(p.opts.opacity < 0.6) && !p.opts.plain; m.receiveShadow = p.receive && !p.opts.plain; return m; });
}
/** The same as baked, in a group of its own. */
export const model = (s, recipe, make) => { const g = new THREE.Group(); g.add(...baked(s, recipe, make)); return g; };

/** Texture size that follows the size of a model, in few steps so that materials are shared. */
export const texFor = (size) => Number(size.toPrecision(1)) || 0.01;

/**
 * Wheel with its axle along z, centred: tyre with grooves and shoulder blocks, rim with spokes, hub.
 * spokes: 0 gives a steel lorry wheel with holes. simple: a light version for small or hidden wheels.
 */
export function wheel(k, r, w, { spokes = 5, rim = 0.68, tone = 'steel', blocks = 0, face = 1, simple = k.low } = {}) {
  const n = simple ? 22 : spokes ? 48 : 40, R = r * rim, h = w / 2, g = r * 0.028, step = simple ? 0 : r * 0.022;
  // Tyre section from the inner bead over the tread to the outer bead: [distance from the axle, z].
  const prof = simple ? [[R, -h * 0.8], [r * 0.95, -h], [r, -h * 0.7], [r, h * 0.7], [r * 0.95, h], [R, h * 0.8]]
    : [[R, -h * 0.72], [R * 1.05, -h * 0.9], [mix(R, r, 0.5), -h], [r * 0.955, -h * 0.93], [r * 0.992, -h * 0.74], [r, -h * 0.5], [r, -h * 0.36], [r - g, -h * 0.34], [r - g, -h * 0.24], [r, -h * 0.22], [r, h * 0.22], [r - g, h * 0.24], [r - g, h * 0.34], [r, h * 0.36], [r, h * 0.5], [r * 0.992, h * 0.74], [r * 0.955, h * 0.93], [mix(R, r, 0.5), h], [R * 1.05, h * 0.9], [R, h * 0.72]];
  k.put(skin(n, prof.length - 1, (u, v, i, j) => { const a = u * TAU, z = prof[j][1], q = prof[j][0] - (Math.abs(z) > h * 0.45 && prof[j][0] > r * 0.94 && i % 2 ? step : 0); return [Math.cos(a) * q, Math.sin(a) * q, z]; }), 'black', { rough: 0.85 });
  const out = (p, name, o) => k.turn(p, name, { rot: [PI / 2, 0, 0], seg: n / 2, ...o });
  for (const sd of face === 2 ? [1, -1] : [face]) k.group({ scale: [1, 1, sd] }, () => {
    out([[R * 1.0, h * 0.72], [R * 1.03, h * 0.82], [R * 0.95, h * 0.82], [R * 0.9, h * 0.6], [R * 0.88, -h * 0.5]], tone);
    if (spokes) {
      k.cyl(R * 0.9, h * 0.1, 'black', { rot: [PI / 2, 0, 0], at: [0, 0, 0], seg: n / 2, rough: 0.85 });
      if (!simple) k.turn([[R * 0.2, h * 0.1], [R * 0.68, h * 0.1], [R * 0.68, h * 0.2], [R * 0.2, h * 0.2]], 'steel', { rot: [PI / 2, 0, 0], seg: 28 });
      for (let i = 0; i < spokes; i++) for (const q of simple ? [0] : [-1, 1]) k.group({ rot: [0, 0, (i / spokes) * TAU] }, () => k.prism([[-R * 0.075, R * 0.12], [R * 0.075, R * 0.12], [R * 0.05, R * 0.93], [-R * 0.05, R * 0.93]].map(([x, y]) => [x + q * (0.05 * R + y * 0.13), y]), h * 0.26, tone, { r: R * 0.02, at: [0, 0, h * 0.52] }));
      k.cyl(R * 0.23, h * 0.34, tone, { rot: [PI / 2, 0, 0], at: [0, 0, h * 0.54], seg: 18 });
      k.cyl(R * 0.12, h * 0.06, 'iron', { rot: [PI / 2, 0, 0], at: [0, 0, h * 0.73], seg: 14, rough: 0.35 });
    } else {
      out([[R * 0.9, h * 0.3], [R * 0.62, h * 0.16], [R * 0.36, h * 0.34], [R * 0.3, h * 0.5], [0, h * 0.5]], tone, { crease: 0.9 });
      const m = blocks || 8;
      if (!simple) for (let i = 0; i < m; i++) { const a = (i / m) * TAU; k.cyl(R * 0.1, h * 0.03, 'black', { rot: [PI / 2, 0, 0], at: [Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, h * 0.19], seg: 10 }); k.cyl(R * 0.035, h * 0.1, 'iron', { rot: [PI / 2, 0, 0], at: [Math.cos(a + 0.4) * R * 0.27, Math.sin(a + 0.4) * R * 0.27, h * 0.52], seg: 6, rough: 0.35 }); }
      k.cyl(R * 0.17, h * 0.3, 'iron', { rot: [PI / 2, 0, 0], at: [0, 0, h * 0.6], seg: 14, rough: 0.35 });
    }
  });
}
