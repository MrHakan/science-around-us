// Tools for the laboratory models: turned shapes with crisp faces and round edges, and many small parts
// packed into few meshes, so that a detailed instrument costs no more to draw than a plain one.
import * as THREE from '../../vendor/three.js';

export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * Outline [[x, y, round?], …] → points with their normals. `round` is the radius of that corner. The body lies on the
 * left of the walk: up the outside, across the top, down the inside. Gentle bends are smoothed, sharp ones stay sharp.
 */
export function outline(profile, steps = 5) {
  const P = profile, dir = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1e-9; return [x / l, y / l, l]; }, out = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], a = i && dir(P[i - 1], p), b = i < P.length - 1 && dir(p, P[i + 1]);
    if (!a || !b) { const d = a || b; out.push([p[0], p[1], d[1], -d[0]]); continue; }
    const turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]), t = Math.abs(turn);
    if (p[2] > 0 && t > 0.02) {
      const room = (seg, q) => seg * (q[2] > 0 ? 0.499 : 0.9999), cut = Math.min(p[2] * Math.tan(t / 2), room(a[2], P[i - 1]), room(b[2], P[i + 1])), f = cut / Math.tan(t / 2), sg = Math.sign(turn);
      const cx = p[0] - a[0] * cut - a[1] * f * sg, cy = p[1] - a[1] * cut + a[0] * f * sg, n = Math.max(1, Math.round((steps * t) / (PI / 2)));
      for (let k = 0; k <= n; k++) { const q = (turn * k) / n, c = Math.cos(q), s = Math.sin(q), dx = a[0] * c - a[1] * s, dy = a[0] * s + a[1] * c; out.push([cx + dy * f * sg, cy - dx * f * sg, dy, -dx]); }
    } else if (t < 0.7) { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); out.push([p[0], p[1], y / l, -x / l]); }
    else out.push([p[0], p[1], a[1], -a[0]], [p[0], p[1], b[1], -b[0]]);
  }
  return out;
}

/**
 * Turned shape around y (0 = front, +z; then towards +x). arc < 2π cuts it open and closes the cut faces.
 * bend(x, y, angle) → [x, y] pushes the wall about, for a spout.
 */
export function turned(profile, { seg = 56, steps = 5, arc = TAU, from = 0, caps = true, bend } = {}) {
  const pts = outline(profile, steps), rows = pts.length, P = [], N = [], I = [];
  const put = (x, y, a) => { const q = bend ? bend(x, y, a) : [x, y]; return [q[0] * Math.sin(a), q[1], q[0] * Math.cos(a)]; };
  for (let j = 0; j <= seg; j++) {
    const a = from + (arc * j) / seg, sa = Math.sin(a), ca = Math.cos(a);
    for (const [x, y, nx, ny] of pts) {
      const p = put(x, y, a); P.push(...p);
      if (bend && x > 1e-6) {
        const e = 1e-3 * x, u = put(x, y, a + 1e-3), v = put(x - ny * e, y + nx * e, a), A = [u[0] - p[0], u[1] - p[1], u[2] - p[2]], B = [v[0] - p[0], v[1] - p[1], v[2] - p[2]];
        const n = [B[1] * A[2] - B[2] * A[1], B[2] * A[0] - B[0] * A[2], B[0] * A[1] - B[1] * A[0]], l = -Math.hypot(...n) || 1; N.push(n[0] / l, n[1] / l, n[2] / l);
      } else N.push(nx * sa, ny, nx * ca);
    }
  }
  for (let j = 0; j < seg; j++) for (let i = 0; i < rows - 1; i++) {
    if (Math.hypot(pts[i][0] - pts[i + 1][0], pts[i][1] - pts[i + 1][1]) < 1e-7) continue;
    const a = j * rows + i, b = a + rows;
    if (pts[i][0] > 1e-6) I.push(a, b, a + 1); if (pts[i + 1][0] > 1e-6) I.push(b, b + 1, a + 1);
  }
  if (arc < TAU - 1e-4 && caps) {
    const flat = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-6).map((p) => new THREE.Vector2(p[0], p[1]));
    const tri = THREE.ShapeUtils.triangulateShape(flat, []);
    for (const end of [0, 1]) { const a = from + arc * end, k = P.length / 3, sg = end ? 1 : -1; for (const p of flat) { P.push(p.x * Math.sin(a), p.y, p.x * Math.cos(a)); N.push(sg * Math.cos(a), 0, -sg * Math.sin(a)); } for (const [x, y, z] of tri) { const u = flat[x], v = flat[y], w = flat[z], ccw = (v.x - u.x) * (w.y - u.y) > (v.y - u.y) * (w.x - u.x); if (ccw !== Boolean(end)) I.push(k + x, k + y, k + z); else I.push(k + x, k + z, k + y); } }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  return g;
}

/** Round spot of radius a on the wall of a cylinder of radius r, at this angle and height: holes, labels. */
export function patch(r, a, angle, y, seg = 22) {
  const g = new THREE.CircleGeometry(a, seg), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const q = angle + p.getX(i) / r, h = p.getY(i); p.setXYZ(i, Math.sin(q) * r, y + h, Math.cos(q) * r); n.setXYZ(i, Math.sin(q), 0, Math.cos(q)); }
  return g;
}

/**
 * Round wire through many points that may move in every frame: geometry with .lay(points), a flat list x, y, z, …
 * The number of points stays the same. The frame is carried along the wire, so it never twists.
 */
export function wire(points, r, sides = 8) {
  const n = points.length / 3, P = new Float32Array((n * sides + 2) * 3), N = new Float32Array(P.length), I = [], S = [], C = [], g = new THREE.BufferGeometry();
  for (let j = 0; j < sides; j++) { S.push(Math.sin((j / sides) * TAU)); C.push(Math.cos((j / sides) * TAU)); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + ((j + 1) % sides); I.push(a, b, a + sides, b, b + sides, a + sides); }
  for (let j = 0; j < sides; j++) { const k = (j + 1) % sides, e = (n - 1) * sides; I.push(n * sides, k, j, n * sides + 1, e + j, e + k); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I);
  g.lay = (q) => {
    let ux = 0, uy = 0, uz = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, c = i * 3; let tx = q[b] - q[a], ty = q[b + 1] - q[a + 1], tz = q[b + 2] - q[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (!i) { if (Math.abs(ty) < 0.9) uy = 1; else ux = 1; }
      const d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz; l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
      const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
      for (let j = 0, k = i * sides * 3; j < sides; j++, k += 3) { const x = ux * C[j] + vx * S[j], y = uy * C[j] + vy * S[j], z = uz * C[j] + vz * S[j]; N[k] = x; N[k + 1] = y; N[k + 2] = z; P[k] = q[c] + x * r; P[k + 1] = q[c + 1] + y * r; P[k + 2] = q[c + 2] + z * r; }
      if (!i || i === n - 1) { const k = (n * sides + (i ? 1 : 0)) * 3, w = i ? 1 : -1; P[k] = q[c]; P[k + 1] = q[c + 1]; P[k + 2] = q[c + 2]; N[k] = tx * w; N[k + 1] = ty * w; N[k + 2] = tz * w; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingSphere = null; g.boundingBox = null;
    return g;
  };
  return g.lay(points);
}

/** Bakes the places of all parts (meshes, groups of meshes) into the corners and joins what shares a material. */
export function pack(...parts) {
  const sets = new Map();
  for (const part of parts.flat(3)) {
    if (!part) continue;
    part.updateMatrixWorld(true);
    part.traverse((m) => {
      if (!m.isMesh) return;
      const key = `${m.material.uuid}|${m.castShadow}|${m.receiveShadow}|${m.renderOrder}`, g = m.geometry.clone().applyMatrix4(m.matrixWorld);
      for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(a)) g.deleteAttribute(a);
      if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
      if (m.matrixWorld.determinant() < 0) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; }
      if (!sets.has(key)) sets.set(key, { like: m, list: [] });
      sets.get(key).list.push(g);
    });
  }
  return [...sets.values()].map(({ like, list }) => {
    const m = new THREE.Mesh(list.length > 1 ? THREE.mergeGeometries(list) : list[0], like.material);
    m.castShadow = like.castShadow; m.receiveShadow = like.receiveShadow; m.renderOrder = like.renderOrder;
    return m;
  });
}

/** Group of packed parts. */
export const packed = (...parts) => { const g = new THREE.Group(); g.add(...pack(...parts)); return g; };

const kept = new WeakMap(); // glass of each scene

/** The tools bound to one scene. */
export function bench(s) {
  const n = (k) => (s.low ? Math.max(Math.min(k, 8), Math.round(k * 0.5)) : Math.round(k)); // corners around a small part
  const turn = (profile, name, { seg = 56, steps, arc, from, caps, bend, ...opts } = {}) => s.mesh(turned(profile, { seg: n(seg), steps: steps ?? (s.low ? 2 : 5), arc, from, caps, bend }), name, opts);
  /** Cylinder with a chosen edge radius, standing on y = 0 of its place. */
  const puck = (r, h, name, { e = Math.min(r, h) * 0.12, top = r, seg = 28, ...opts } = {}) => turn([[0, 0], [r, 0, e], [top, h, e], [0, h]], name, { seg, ...opts });
  /** Flat plate with round corners in the x-y plane, w × h × d, centred; e: how round its edges are. */
  const slab = (w, h, d, r, name, { e = Math.min(d * 0.25, r * 0.6), holes = [], seg = 8, ...opts } = {}) => {
    const b = s.low ? 0 : e, q = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b, k = Math.max(1e-4, r - b);
    q.moveTo(-x + k, -y); q.lineTo(x - k, -y); q.absarc(x - k, -y + k, k, -PI / 2, 0); q.lineTo(x, y - k); q.absarc(x - k, y - k, k, 0, PI / 2); q.lineTo(-x + k, y); q.absarc(-x + k, y - k, k, PI / 2, PI); q.lineTo(-x, -y + k); q.absarc(-x + k, -y + k, k, PI, PI * 1.5);
    for (const a of holes) q.holes.push(a.length === 3 ? new THREE.Path().absarc(a[0], a[1], a[2] + b, 0, TAU, true) : new THREE.Path([[a[0] - a[2] / 2 - b, a[1] - a[3] / 2 - b], [a[0] - a[2] / 2 - b, a[1] + a[3] / 2 + b], [a[0] + a[2] / 2 + b, a[1] + a[3] / 2 + b], [a[0] + a[2] / 2 + b, a[1] - a[3] / 2 - b]].map((v) => new THREE.Vector2(...v))));
    const g = new THREE.ExtrudeGeometry(q, { depth: d - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: n(seg) }); g.translate(0, 0, b - d / 2);
    return s.mesh(g, name, opts);
  };
  /** Screw head with a slot, facing +y. */
  const screw = (r, name = 'steel', { at = [0, 0, 0], rot = [0, 0, 0] } = {}) => { const g = new THREE.Group(); g.add(turn([[0, 0], [r, 0], [r, r * 0.35, r * 0.2], [0, r * 0.5]], name, { seg: 14 }), s.box(r * 1.5, r * 0.06, r * 0.22, 'black', { at: [0, r * 0.47, 0], r: 0, cast: false })); g.position.set(...at); g.rotation.set(...rot); return g; };
  /** Bent round rod through a few points, with closed ends. */
  const pipe = (points, r, name, { seg = points.length * 10, tension = 0.5, ...opts } = {}) => s.mesh(wire(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', tension).getSpacedPoints(n(seg)).flatMap((p) => [p.x, p.y, p.z]), r, s.low ? 6 : 12), name, opts);
  /** Knurled knob, axis along y, standing on y = 0. */
  const knob = (r, h, name, { teeth = 22, at = [0, 0, 0], rot = [0, 0, 0] } = {}) => {
    const k = s.low ? 10 : teeth, m = turn([[0, 0], [r, 0, r * 0.12], [r, h, r * 0.18], [0, h]], name, { seg: k * 4, steps: 2 }), p = m.geometry.attributes.position;
    if (!s.low) for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), d = Math.hypot(p.getX(i), p.getZ(i)); if (d > r * 0.9) { const q = 1 - 0.055 * (0.5 - 0.5 * Math.cos(a * k)); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } }
    m.position.set(...at); m.rotation.set(...rot); return m;
  };
  /**
   * Clear glass: hardly there when you look straight through, a firm line at the edges (dark on paper, bright at night)
   * and the soft reflection of a window. side: 'front' for the near skin, 'back' for the far inside
   * wall, 'solid' for lenses and prisms ('hind' is the far side of those), 'pane' for the cover of a dial.
   */
  const glass = (side = 'front', tint = 'glass') => {
    const own = kept.get(s) || kept.set(s, new Map()).get(s), key = `${side}|${tint}`;
    if (own.has(key)) return own.get(key);
    const base = { front: 0.13, back: 0.08, solid: s.c.dark ? 0.12 : 0.2, hind: s.c.dark ? 0.08 : 0.16, pane: 0.05 }[side], near = side === 'front' || side === 'solid', m = s.mat(tint, { opacity: s.low && near ? base + 0.08 : base, rough: 0.04, metal: 0, side: side === 'hind' ? 'back' : undefined }).clone();
    if (!s.low) {
      const T = THREE.TSL, nv = T.normalView, edge = T.float(1).sub(T.abs(T.dot(nv, T.positionViewDirection))).toVar();
      let line = T.pow(edge, side === 'solid' ? 2.4 : 2.6);
      const dark = s.tone(tint).multiplyScalar(s.c.dark ? 1.25 : 0.42), window = T.smoothstep(0.1, 0.03, T.abs(nv.x.add(0.62))).mul(near ? 0.3 : 0).add(T.smoothstep(0.06, 0.02, T.abs(nv.x.sub(0.74))).mul(near ? 0.14 : 0)).mul(T.smoothstep(0.75, 0.45, T.abs(nv.y)));
      if (side === 'front') line = line.add(T.smoothstep(0.7, 1, T.normalWorld.y).mul(0.4)).min(1); // the top of the rim
      m.colorNode = T.mix(T.materialColor, T.color(dark), line.mul(s.c.dark ? 0.8 : 0.9));
      m.opacityNode = T.clamp(T.materialOpacity.add(line.mul(side === 'back' ? 0.42 : side === 'pane' ? 0.25 : 0.7)).add(window), 0, 1);
      m.emissiveNode = T.vec3(1).mul(window);
    }
    own.set(key, m);
    return m;
  };
  /** A solid piece of glass: its far side shows through the near one. */
  const crystal = (geometry, tint) => { const g = new THREE.Group(); g.add(clear(geometry, 'hind', tint), clear(geometry, 'solid', tint)); return g; };
  /** What a mirror shows: a pale sky that darkens downwards, and slanting bands of light. size: height of the mirror. */
  const silver = (size) => {
    const m = s.mat(s.c.dark ? '#c3d2da' : '#d3e0e6', { metal: 0.35, rough: 0.08, opacity: 1 }).clone();
    if (!s.low) { const T = THREE.TSL, p = T.positionGeometry.div(size), d = p.y.mul(0.8).add(p.z.mul(0.55)), band = (c, w) => T.smoothstep(w, w * 0.6, T.abs(d.sub(c))); m.colorNode = T.materialColor.mul(T.mix(0.7, 1.02, T.smoothstep(-0.6, 0.6, p.y))); m.emissiveNode = T.vec3(0.9, 0.96, 1).mul(band(0.12, 0.09).mul(0.2).add(band(-0.1, 0.03).mul(0.16)).add(0.07)); }
    return m;
  };
  /** Mesh of clear glass. */
  const clear = (geometry, side, tint) => { const m = new THREE.Mesh(geometry, glass(side, tint)); m.renderOrder = side === 'back' || side === 'hind' ? 0 : 2; return m; };
  /** Coloured liquid with some body: paler in the middle, deeper towards the edges. Its own material, to be tinted. */
  const juice = (name, opacity = 0.62) => {
    const m = s.mat(name, { opacity, rough: 0.12, metal: 0 }).clone();
    if (!s.low) {
      const T = THREE.TSL, edge = T.float(1).sub(T.abs(T.dot(T.normalView, T.positionViewDirection))).toVar(), up = T.smoothstep(0.75, 0.97, T.transformNormalToView(T.vec3(0, 1, 0)).dot(T.normalView)).toVar();
      m.colorNode = T.materialColor.mul(T.mix(T.mix(1, 0.72, T.pow(edge, 1.6)), 1.1, up));
      m.opacityNode = T.clamp(T.materialOpacity.mul(T.mix(T.mix(0.95, 1.35, T.pow(edge, 1.5)), 0.95, up)), 0, 1);
      m.emissiveNode = T.materialColor.mul(s.c.dark ? 0.12 : 0.26);
    }
    return m;
  };
  /** Casts a shadow but is not drawn itself: rims and feet of glass things. */
  const shade = (...geometries) => { const m = s.mesh(THREE.mergeGeometries(geometries), 'glass', { opacity: 0.61, rough: 0.99, cast: true, receive: false }); m.material.colorWrite = false; m.material.depthWrite = false; return m; };
  return { n, turn, puck, slab, screw, knob, pipe, glass, clear, crystal, silver, juice, shade, soot: s.c.dark ? '#54565a' : '#34332f' };
}
