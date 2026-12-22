// Clay for smooth, living shapes: simple solids that melt into each other, turned into one skin.
//
//   s.sculpt([
//     { ball: [0, 1, 0], r: 0.3 },                               a ball; r may be [rx, ry, rz], with turn: [x, y, z]
//     { limb: [[0, 0, 0], [0, 1, 0]], r: [0.1, 0.06] },          a limb that gets thinner
//     { ball: [0.1, 1.1, 0.2], r: 0.05, melt: 0.02, name: 'red' },   melt: how softly it joins · name: its own colour
//     { ball: [0, 0.9, 0.3], r: 0.08, cut: true },               takes clay away
//   ], 'skin', { cell: 0.03, melt: 0.06 })
//
// cell is the size of the net: about a thirtieth of the whole shape is fine. Shapes are kept, so asking again is free.
import * as THREE from '../vendor/three.js';

const kept = new Map();

const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z); // much faster than Math.hypot
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

/** One piece of clay: its box and the distance from a point to its surface. */
export function solid(part) {
  if (part.limb?.length > 2) {
    // Bent limb: one piece from point to point; r is a radius per point, or one for each end.
    const pts = part.limb, n = pts.length - 1, r = Array.isArray(part.r) ? part.r : [part.r, part.r];
    const thick = (i) => (r.length === n + 1 ? r[i] : r[0] + (r.at(-1) - r[0]) * (i / n));
    const all = pts.slice(1).map((q, i) => solid({ ...part, limb: [pts[i], q], r: [thick(i), thick(i + 1)] }));
    return { lo: [0, 1, 2].map((i) => Math.min(...all.map((s) => s.lo[i]))), hi: [0, 1, 2].map((i) => Math.max(...all.map((s) => s.hi[i]))), at: (x, y, z) => { let d = 1e3; for (const s of all) d = Math.min(d, s.at(x, y, z)); return d; } };
  }
  if (part.limb) {
    const [a, b] = part.limb, [ra, rb] = Array.isArray(part.r) ? part.r : [part.r, part.r];
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len2 = dx * dx + dy * dy + dz * dz || 1e-9, flat = part.flat || [1, 1, 1];
    const big = Math.max(ra, rb) * Math.max(1, ...flat);
    return {
      lo: a.map((v, i) => Math.min(v, b[i]) - big), hi: a.map((v, i) => Math.max(v, b[i]) + big),
      at(x, y, z) { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / len2)); return len3((px - dx * t) / flat[0], (py - dy * t) / flat[1], (pz - dz * t) / flat[2]) - (ra + (rb - ra) * t); },
    };
  }
  const c = part.ball, r = Array.isArray(part.r) ? part.r : [part.r, part.r, part.r], big = Math.max(...r), small = Math.min(...r);
  const m = part.turn ? new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...part.turn)).invert().elements : null;
  return {
    lo: c.map((v) => v - big), hi: c.map((v) => v + big),
    at(x, y, z) {
      let px = x - c[0], py = y - c[1], pz = z - c[2];
      if (m) { const qx = m[0] * px + m[4] * py + m[8] * pz, qy = m[1] * px + m[5] * py + m[9] * pz, qz = m[2] * px + m[6] * py + m[10] * pz; px = qx; py = qy; pz = qz; }
      if (big === small) return len3(px, py, pz) - big;
      const k0 = len3(px / r[0], py / r[1], pz / r[2]), k1 = len3(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
      return k1 < 1e-9 ? -small : (k0 * (k0 - 1)) / k1;
    },
  };
}

/** Everything the field needs to know about each piece, once. */
const prepare = (parts, melt) => parts.map((p) => { const s = solid(p); return { ...s, p, k: p.melt ?? melt, mid: s.lo.map((v, i) => (v + s.hi[i]) / 2), half: s.hi.map((v, i) => (v - s.lo[i]) / 2) }; });
/** Distance from a point to the skin of a list of pieces. A piece whose box is too far away to touch the skin found so far cannot change it: skip its arithmetic. */
function distance(solids, x, y, z) {
  let d = 1e3;
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i], near = s.p.cut ? s.k - d : d + s.k;
    if (Math.abs(x - s.mid[0]) - s.half[0] > near || Math.abs(y - s.mid[1]) - s.half[1] > near || Math.abs(z - s.mid[2]) - s.half[2] > near) continue;
    const e = s.at(x, y, z); d = s.p.cut ? -smin(-d, e, s.k) : smin(d, e, s.k);
  }
  return d;
}

/** Distance from any point to the skin of the whole clay (negative inside). */
export function fieldOf(parts, melt = 0.08) {
  const solids = prepare(parts, melt);
  return (x, y, z) => distance(solids, x, y, z);
}

/** Geometry with normals and a colour per corner (0 … n: which part's colour, blended). */
export function sculptGeometry(parts, { cell = 0.05, melt = 0.08 } = {}, toneOf) {
  const solids = prepare(parts, melt);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const s of solids) if (!s.p.cut) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], s.lo[i]); hi[i] = Math.max(hi[i], s.hi[i]); }
  const pad = cell * 2 + melt * 0.3, o = lo.map((v) => v - pad), [nx, ny, nz] = [0, 1, 2].map((i) => Math.max(4, Math.ceil((hi[i] - lo[i] + pad * 2) / cell) + 1));
  const V = new Float32Array(nx * ny * nz), row = nx, floor = nx * ny;
  // Most of the box is empty air or solid clay. Look at blocks of 4 × 4 × 4 points: far from the skin one look at the middle is enough.
  // Near the skin only the pieces around the block count (the list is used again for the corners inside it).
  const B = 4, bx = Math.ceil(nx / B), by = Math.ceil(ny / B), bz = Math.ceil(nz / B), around = new Array(bx * by * bz);
  // How fast the distance can grow from point to point: 1 for round pieces, more for flat ones.
  const steep = Math.max(1, ...solids.map((s) => (s.p.limb ? 1 / Math.min(1, ...(s.p.flat || [1])) : Array.isArray(s.p.r) ? Math.max(...s.p.r) / Math.min(...s.p.r) : 1)));
  const reach = Math.max(...solids.map((s) => s.k)) + Math.max(0, ...solids.map((s) => s.p.over || 0)) + cell * 5, far = cell * 1.5 * Math.sqrt(3) * steep + cell * 0.5;
  for (let kb = 0; kb < bz; kb++) for (let jb = 0; jb < by; jb++) for (let ib = 0; ib < bx; ib++) {
    const i0 = ib * B, j0 = jb * B, k0 = kb * B, i1 = Math.min(nx, i0 + B), j1 = Math.min(ny, j0 + B), k1 = Math.min(nz, k0 + B);
    const cx = o[0] + (i0 + 1.5) * cell, cy = o[1] + (j0 + 1.5) * cell, cz = o[2] + (k0 + 1.5) * cell, d = distance(solids, cx, cy, cz);
    if (Math.abs(d) > far) { for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) V.fill(d, k * floor + j * row + i0, k * floor + j * row + i1); continue; }
    const wide = reach * steep + cell * 2, list = around[ib + bx * (jb + by * kb)] = solids.filter((s) => Math.abs(cx - s.mid[0]) - s.half[0] < wide && Math.abs(cy - s.mid[1]) - s.half[1] < wide && Math.abs(cz - s.mid[2]) - s.half[2] < wide);
    for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) V[k * floor + j * row + i] = distance(list, o[0] + i * cell, o[1] + j * cell, o[2] + k * cell);
  }
  // Surface nets: one corner in every cell that the skin passes through, joined across the edges it crosses.
  const at = new Int32Array(nx * ny * nz).fill(-1), P = [], from = [], index = [], v = new Float32Array(8);
  const step = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => (q & 1) + ((q >> 1) & 1) * row + (q >> 2) * floor);
  const EDGE = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0, w = k * floor + j * row; i < nx - 1; i++, w++) {
    let inside = 0;
    for (let q = 0; q < 8; q++) if (V[w + step[q]] < 0) inside++;
    if (!inside || inside === 8) continue;
    for (let q = 0; q < 8; q++) v[q] = V[w + step[q]];
    let c = 0, x = 0, y = 0, z = 0;
    for (const [a, b] of EDGE) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    at[w] = P.length / 3; P.push(o[0] + (i + x / c) * cell, o[1] + (j + y / c) * cell, o[2] + (k + z / c) * cell); from.push(((i / B) | 0) + bx * (((j / B) | 0) + by * ((k / B) | 0)));
  }
  const quad = (a, b, c, d, turn) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turn) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1, w = k * floor + j * row + 1; i < nx - 1; i++, w++) {
    const now = V[w] < 0;
    if (now !== V[w + 1] < 0) quad(at[w - row - floor], at[w - floor], at[w], at[w - row], !now);
    if (now !== V[w + row] < 0) quad(at[w - 1 - floor], at[w - 1], at[w], at[w - floor], !now);
    if (now !== V[w + floor] < 0) quad(at[w - 1 - row], at[w - row], at[w], at[w - 1], !now);
  }
  // Two gentle steps back onto the true surface, then normals straight from the solids: smooth even with a coarse net.
  const N = new Float32Array(P.length), C = toneOf ? new Float32Array(P.length) : null, e = cell * 0.4, col = new THREE.Color();
  for (let q = 0; q < P.length; q += 3) {
    const list = around[from[q / 3]] || solids;
    let [x, y, z] = [P[q], P[q + 1], P[q + 2]], gx, gy, gz;
    for (let r = 0; r < 3; r++) {
      gx = distance(list, x + e, y, z) - distance(list, x - e, y, z); gy = distance(list, x, y + e, z) - distance(list, x, y - e, z); gz = distance(list, x, y, z + e) - distance(list, x, y, z - e);
      const l = len3(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      if (r < 2) { const d = Math.max(-cell, Math.min(cell, distance(list, x, y, z))) * 0.8; x -= gx * d; y -= gy * d; z -= gz * d; }
    }
    P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = gx; N[q + 1] = gy; N[q + 2] = gz;
    if (C) { let best = Infinity, who = null; for (const s of list) if (!s.p.cut) { const d = s.at(x, y, z) - (s.p.over || 0); if (d < best) { best = d; who = s.p; } } col.copy(toneOf(who.name)); col.toArray(C, q); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (C) g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setIndex(index);
  return g;
}

/** The same shape for the same clay: scenes with many trees or people build it once. */
export function sculpted(parts, opts, toneOf, theme) {
  const key = `${theme}|${JSON.stringify([parts, opts])}`;
  if (!kept.has(key)) { if (kept.size > 160) kept.delete(kept.keys().next().value); kept.set(key, sculptGeometry(parts, opts, toneOf)); }
  return kept.get(key).clone();
}

/**
 * Skin over rings: rings = [{ at: [x, y, z], r: 0.2 | [rx, ry], turn }], from one end to the other.
 * For horns, trunks, vessels, hulls: round or oval, thick or thin, along any curve.
 */
export function loftGeometry(rings, { seg = 28, steps = 6, closed = [true, true], power = 2 } = {}) {
  const line = new THREE.CatmullRomCurve3(rings.map((r) => new THREE.Vector3(...r.at)), false, 'centripetal');
  const n = (rings.length - 1) * steps, frames = line.computeFrenetFrames(n), P = [], I = [], v = new THREE.Vector3();
  const pick = (i, f) => { const t = (i / n) * (rings.length - 1), a = Math.min(rings.length - 2, Math.floor(t)), u = t - a, s = u * u * (3 - 2 * u); return f(rings[a]) * (1 - s) + f(rings[a + 1]) * s; };
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), side = new THREE.Vector3(0, 1, 0), alongZ = frames.tangents.some((t) => Math.abs(t.z) > 0.9);
  for (let i = 0; i <= n; i++) {
    const c = line.getPoint(i / n), t = frames.tangents[i];
    // Keep one side facing the front (+z) so that ovals do not twist along the way. A path that runs along z has no
    // such side: it carries the side of the ring before along instead.
    if (i && alongZ) X.addScaledVector(t, -X.dot(t)).normalize(); else X.crossVectors(Math.abs(t.z) > 0.95 ? side : up, t).normalize();
    Y.crossVectors(t, X).normalize();
    const rx = pick(i, (r) => (Array.isArray(r.r) ? r.r[0] : r.r)), ry = pick(i, (r) => (Array.isArray(r.r) ? r.r[1] : r.r)), turn = pick(i, (r) => r.turn || 0);
    for (let j = 0; j < seg; j++) { const a = (j / seg) * Math.PI * 2 + turn, ca = Math.cos(a), sa = Math.sin(a), k = power === 2 ? 1 : (Math.abs(ca) ** power + Math.abs(sa) ** power) ** (-1 / power); v.copy(c).addScaledVector(X, ca * rx * k).addScaledVector(Y, sa * ry * k); P.push(v.x, v.y, v.z); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); I.push(a, b, a + seg, b, b + seg, a + seg); }
  closed.forEach((on, end) => { if (!on) return; const c = line.getPoint(end), k = P.length / 3, base = end * n * seg; P.push(c.x, c.y, c.z); for (let j = 0; j < seg; j++) { const a = base + j, b = base + ((j + 1) % seg); if (end) I.push(k, a, b); else I.push(k, b, a); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  return g;
}
