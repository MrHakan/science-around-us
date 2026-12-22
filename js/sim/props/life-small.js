// Too small to see: DNA, chromosomes, blood cells, bacteria and viruses.
import * as THREE from '../../vendor/three.js';
import { fieldOf, loftGeometry } from '../sculpt.js';
import { evenNet, merged, pipe, shared, soft, solidGeometry, tint } from './life-rig.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const grey = (g, v = 1) => tint(g, () => [v, v, v]);
const ball = (r, at, n = 12) => { const [x, y, z] = Array.isArray(r) ? r : [r, r, r], g = new THREE.SphereGeometry(1, n, Math.round(n * 0.65)); g.deleteAttribute('uv'); return g.scale(x, y, z).translate(...at); };
const thread = (pts, r, seg = 6, steps = 2) => loftGeometry(pts.map((at, i) => ({ at, r: Array.isArray(r) ? r[i] : r })), { seg, steps });
const mesh = (s, key, make, material) => { const m = new THREE.Mesh(shared(s, key, make), material); m.castShadow = !(material.opacity < 0.6); m.receiveShadow = true; return m; };
/** Points spread evenly over a ball. */
const spread = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, k = Math.sqrt(1 - y * y); return V(Math.cos(a) * k, y, Math.sin(a) * k); });

// ---------- DNA ----------

/** A base as a flat plate: one ring (C, T, U) or two joined rings (A, G), a stalk to the sugar, and the bonds to its partner. */
function basePlate(two, bonds, low) {
  const plate = (n, r, y, turn = 0) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI + PI / 2 + turn; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); })), { depth: 0.06, bevelEnabled: !low, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 2 }); q.deleteAttribute('uv'); return grey(new THREE.BufferGeometry().copy(q).translate(0, y, -0.03)); };
  const list = two ? [plate(5, 0.155, 0.15, PI), plate(6, 0.205, -0.135)] : [plate(6, 0.205, 0.02)];
  list.push(grey(new THREE.CylinderGeometry(0.036, 0.036, two ? 0.26 : 0.3, low ? 5 : 8).translate(0, two ? 0.35 : 0.33, 0), 0.92));
  if (two) for (let i = 0; i < bonds; i++) list.push(grey(new THREE.CylinderGeometry(0.0155, 0.0155, 0.44, low ? 4 : 6).translate((i - (bonds - 1) / 2) * 0.105, -0.52, 0), 1.7));
  return merged(list.map((q) => { q.deleteAttribute('uv'); return q; }));
}
/** DNA double helix along y, centred. .rungs[i] → [left, right] half-rung meshes; .left, .right the strands; .seq letters. */
export function dna(s, { pairs = 16, r = 0.6, rise = 0.24, turn = 0.6, seq, half = 0 } = {}) {
  const g = new THREE.Group(), letters = 'ATGC', pair = { A: 'T', T: 'A', G: 'C', C: 'G', U: 'A' };
  const col = { A: 'green', T: 'red', G: 'yellow', C: 'blue', U: 'orange' };
  g.seq = seq || Array.from({ length: pairs }, (_, i) => letters[(i * 7 + (i >> 1)) % 4]).join('');
  g.rungs = [];
  const y0 = -((pairs - 1) * rise) / 2, at = (i, k) => [Math.cos(i * turn) * r * k, y0 + i * rise, Math.sin(i * turn) * r * k];
  for (let i = 0; i < pairs; i++) {
    const [x, y, z] = at(i, 1), b = g.seq[i % g.seq.length];
    const rung = [1, -1].map((k) => {
      const c = k > 0 ? b : pair[b], two = c === 'A' || c === 'G', bonds = c === 'G' || c === 'C' ? 3 : 2, out = V(x * k, 0, z * k).normalize();
      const m = mesh(s, `base ${two} ${bonds}`, () => basePlate(two, bonds, s.low), soft(s, col[c], '', { rough: 0.5 }));
      m.position.set((x / 2) * k * 1.02, y, (z / 2) * k * 1.02); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(out, UP), out, UP)); m.scale.set(r, r, Math.min(1, rise * 2.6)); g.add(m);
      return m;
    });
    g.rungs.push(rung);
  }
  // The backbone: a phosphate between every two sugars.
  const strand = (k) => () => {
    const n = (pairs - 1) * (s.low ? 3 : 8), list = [grey(loftGeometry(Array.from({ length: n + 1 }, (_, j) => ({ at: at((j / n) * (pairs - 1), k), r: 0.056 })), { seg: s.low ? 6 : 10, steps: 1 }), 0.86)];
    for (let i = 0; i < pairs; i++) { list.push(grey(ball(0.074, at(i, k), s.low ? 7 : 12), 0.86)); if (i < pairs - 1) list.push(grey(ball(0.092, at(i + 0.5, k), s.low ? 7 : 14), 1.18)); }
    return merged(list);
  };
  const key = `dna ${pairs} ${r} ${rise} ${turn}`;
  g.left = mesh(s, `${key} left`, strand(1), soft(s, 'accent', '', { rough: 0.45 })); g.add(g.left);
  if (!half) { g.right = mesh(s, `${key} right`, strand(-1), soft(s, 'steel', '', { rough: 0.45, metal: 0.1 })); g.add(g.right); }
  return g;
}

// ---------- chromosome ----------

/** X-shaped chromosome (two copies held together in the middle), centred. */
export function chromosome(s, { h = 1, name = 'accent', name2 = name } = {}) {
  const g = new THREE.Group(), low = s.low;
  // One copy: a thread wound into a thick rod; dark and pale bands as in a stained picture.
  const copy = () => {
    const line = new THREE.CatmullRomCurve3([[0.2, 0.47], [0.165, 0.33], [0.1, 0.17], [0.058, 0.05], [0.07, -0.08], [0.13, -0.26], [0.2, -0.42], [0.222, -0.5]].map(([x, y]) => V(x, y, 0)));
    const nu = low ? 40 : 170, nv = low ? 9 : 26, P = [], C = [], I = [], X = V(), Z = V(0, 0, 1);
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, c = line.getPointAt(u), t = line.getTangentAt(u), end = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(u, 1 - u) / 0.075) ** 2)), waist = 1 - 0.34 * Math.exp(-(((u - 0.43) / 0.05) ** 2)), band = 0.5 + 0.5 * Math.sin(u * 52 + Math.sin(u * 17) * 2.2); X.crossVectors(Z, t).normalize();
      for (let j = 0; j < nv; j++) { const a = (j / nv) * 2 * PI, wind = low ? 0 : Math.sin(u * 125 - a + 1.7 * Math.sin(a * 2 + u * 21)) * Math.cos(a * 2.0 + u * 33 + Math.sin(u * 60)) * 0.8 + 0.3 * Math.sin(u * 210 + a * 5), rr = 0.079 * end * waist * (1 + 0.1 * wind); P.push(c.x + X.x * Math.cos(a) * rr, c.y + X.y * Math.cos(a) * rr, Math.sin(a) * rr); const v = (0.66 + 0.52 * band) * (1 + 0.2 * wind); C.push(v, v, v); }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + ((j + 1) % nv); I.push(a, b, a + nv, b, b + nv, a + nv); }
    const q = solidGeometry(P, null, I); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return q;
  };
  for (const [k, n] of [[1, name], [-1, name2]]) { const m = mesh(s, 'chromatid', copy, soft(s, n, '', { rough: 0.6 })); m.rotation.y = k > 0 ? 0 : PI; g.add(m); }
  g.add(mesh(s, 'centromere', () => grey(merged([ball([0.042, 0.03, 0.05], [0, 0.04, 0], low ? 8 : 16), ...[1, -1].flatMap((k) => [ball([0.018, 0.036, 0.034], [k * 0.108, 0.042, 0], low ? 8 : 14)])])), soft(s, 'ink', '', { rough: 0.5 })));
  g.scale.setScalar(h);
  return g;
}

// ---------- blood ----------

/** Red blood cell (a dimpled disc) lying flat; one mesh, so that crowds can take its .geometry. */
export function bloodCell(s, { r = 0.4, name = 'blood' } = {}) {
  // The measured shape of a cell at rest: thickness against the distance from the middle.
  const n = s.low ? 9 : 15, half = (q) => r * 0.128 * Math.sqrt(Math.max(0, 1 - q * q)) * (0.81 + 7.83 * q * q - 4.39 * q ** 4), top = Array.from({ length: n + 1 }, (_, i) => { const q = Math.sin(((i / n) * PI) / 2); return [r * q, half(q)]; });
  return s.lathe([...top.map(([x, y]) => [x, -y]), ...top.slice(0, -1).reverse()], name, { side: undefined, seg: s.low ? 20 : 32, rough: 0.34 });
}

// ---------- bacteria and viruses ----------

/** Rod-shaped bacterium along x with a tail; .swim(t). */
export function bacterium(s, { l = 1, name = 'teal', tail = true } = {}) {
  const g = new THREE.Group(), low = s.low, size = new THREE.Group(); size.scale.setScalar(l); g.add(size);
  const field = fieldOf([{ limb: [[-0.3, 0, 0], [0.3, 0, 0]], r: 0.2 }]);
  const wall = () => { const q = loftGeometry(Array.from({ length: low ? 13 : 33 }, (_, i, a) => { const x = -0.5 + i / ((low ? 13 : 33) - 1), e = Math.max(0, Math.abs(x) - 0.3) / 0.2; return { at: [x, 0, 0], r: Math.max(0.001, 0.2 * Math.sqrt(Math.max(0, 1 - e * e)) * (1 - 0.035 * Math.exp(-((x / 0.05) ** 2)))) }; }), { seg: low ? 14 : 40, steps: 1 }); return tint(q, (x, y, z) => { const v = 1 + 0.07 * Math.sin(x * 46 + Math.sin(z * 30) * 2) * Math.sin(y * 40 + z * 27) - 0.16 * Math.exp(-((x / 0.022) ** 2)); return [v, v, v]; }); };
  // Short hairs with which it holds on.
  const hairs = () => merged(spread(low ? 26 : 90).filter((d) => Math.abs(d.x) < 0.97).map((d, i) => { const x = d.x * 0.46, side = V(0, d.y, d.z).normalize(), bend = Math.sin(i * 2.4) * 0.03; let t = 0; for (let k = 0; k < 40; k++) { const q = field(x, side.y * t, side.z * t); if (q > -1e-3) break; t -= q * 0.9; } const n = V(Math.max(0, Math.abs(x) - 0.3) * Math.sign(x) * 5, side.y, side.z).normalize(), p = V(x, side.y * t, side.z * t), L = 0.07 + 0.03 * Math.sin(i * 1.7); return grey(thread([p.toArray(), p.clone().addScaledVector(n, L * 0.5).add(V(bend * 0.4, 0, 0)).toArray(), p.clone().addScaledVector(n, L).add(V(bend, bend * 0.5, 0)).toArray()], [0.0048, 0.004, 0.0024], 4, 1), 0.86); }));
  size.add(mesh(s, 'bacterium wall', wall, soft(s, name, '', { rough: 0.38 })), mesh(s, 'bacterium hairs', hairs, soft(s, name, '', { rough: 0.6 })));
  if (tail) { const N = low ? 24 : 64, t = pipe(N, low ? 5 : 8, soft(s, name, '', { rough: 0.5 })), pts = Array.from({ length: N }, () => V()); t.geometry.attributes.color.array.fill(0.9); size.add(t); g.swim = (q) => { pts.forEach((p, i) => { const u = (i / (N - 1)) * 18, w = Math.min(1, u / 4) * 0.062; p.set(-0.49 - u * 0.047, Math.sin(u * 0.95 - q * 12) * w, Math.cos(u * 0.95 - q * 12) * w); }); t.set(pts, (u) => 0.0175 * (1 - 0.35 * u)); return g; }; g.swim(0); }
  return g;
}

/** Virus with an envelope and club-shaped surface spikes, centred. */
export function virus(s, { r = 0.5, name = 'violet', spike = 'red', n = 26 } = {}) {
  const g = new THREE.Group(), low = s.low, size = new THREE.Group(); size.scale.setScalar(r); g.add(size);
  // The envelope is a skin of small round heads; between them sit shorter proteins.
  const coat = () => { const q = new THREE.IcosahedronGeometry(1, low ? 5 : 17), p = q.attributes.position, v = V(), heads = spread(low ? 60 : 340), C = []; q.deleteAttribute('uv'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const y = Math.round(((1 - v.y) / 2) * heads.length - 0.5); let best = 0; for (let k = Math.max(0, y - 40); k < Math.min(heads.length, y + 41); k++) best = Math.max(best, heads[k].dot(v)); const d = Math.acos(Math.min(1, best)) / (low ? 0.26 : 0.109), b = Math.sqrt(Math.max(0, 1 - d * d)); v.multiplyScalar(0.955 + 0.045 * b); p.setXYZ(i, v.x, v.y, v.z); C.push(0.72 + 0.36 * b, 0.72 + 0.36 * b, 0.72 + 0.36 * b); } q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return welded(q); };
  const club = () => { const one = evenNet([{ limb: [[0, 0, 0], [0, 0.2, 0]], r: [0.034, 0.042] }, ...[0, 1, 2].flatMap((i) => { const a = (i / 3) * 2 * PI; return [{ ball: [Math.cos(a) * 0.054, 0.262, Math.sin(a) * 0.054], r: [0.056, 0.062, 0.056] }]; }), { ball: [0, 0.225, 0], r: 0.05 }], { cell: low ? 0.045 : 0.032, melt: 0.025 }); return merged(spread(n).map((d, i) => { const q = one.clone(); q.rotateY(i * 1.3).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d)).translate(d.x * 0.97, d.y * 0.97, d.z * 0.97); return tint(q, (x, y, z) => { const v = 0.74 + 0.38 * THREE.MathUtils.smoothstep(Math.hypot(x, y, z), 1.05, 1.24); return [v, v, v]; }); })); };
  const between = () => merged(spread(low ? 24 : 70).map((d, i) => grey(ball(0.034, d.clone().applyAxisAngle(UP, 0.35 + (i % 3) * 0.1).multiplyScalar(0.995).toArray(), low ? 5 : 7))));
  size.add(mesh(s, 'virus coat', coat, soft(s, name, '', { rough: 0.5 })), mesh(s, `virus spikes ${n}`, club, soft(s, spike, '', { rough: 0.5 })), mesh(s, 'virus proteins', between, soft(s, 'sand', '', { rough: 0.6 })));
  return g;
}
/** Joins equal corners of a net without an index, so that it is lit smoothly. */
function welded(g) {
  const p = g.attributes.position, c = g.attributes.color, map = new Map(), P = [], C = [], I = [];
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; if (!map.has(k)) { map.set(k, P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(c.getX(i), c.getY(i), c.getZ(i)); } I.push(map.get(k)); }
  const q = solidGeometry(P, null, I); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return q;
}
