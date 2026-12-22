// Glassware: vessels with liquid, and the tubes, dishes and droppers that belong to a chemistry bench.
import * as THREE from '../../vendor/three.js';
import { PI, TAU, bench, clamp01, outline, pack, packed, turned } from './lab-kit.js';

// ---------- a vessel and what is in it ----------

/** Walls of each kind: the outside from the axis up to the lip, the inside back down again. t: wall, b: thickness of the bottom. */
const WALLS = {
  beaker(r, h) { const t = r * 0.034, b = r * 0.045, e = r * 0.02; return { t, b, out: [[0, e], [r * 0.8, e, r * 0.1], [r * 0.87, 0, r * 0.04], [r, 0, r * 0.13], [r, h - r * 0.12, r * 0.3], [r * 1.05, h, t * 0.9], [r * 1.05, h + t, t * 0.6], [r * 1.05 - t * 1.2, h + t, t * 0.5]], inn: [[r - t, h - r * 0.13, r * 0.3], [r - t, b, r * 0.11], [0, b]] }; },
  glass(r, h) { const t = r * 0.04, b = Math.min(r * 0.12, h * 0.06), e = r * 0.035, f = r * 0.79; return { t, b, out: [[0, e], [f * 0.78, e, r * 0.1], [f * 0.88, 0, r * 0.05], [f, 0, r * 0.1], [r, h, t * 0.5]], inn: [[r - t, h, t * 0.5], [f - t + (r - f) * (b / h), b, r * 0.14], [0, b]] }; },
  tube(r, h) { const t = r * 0.07; return { t, b: t, out: [[0, 0], [r, 0, r], [r, h - t * 2.4, r * 0.3], [r * 1.16, h - t * 0.9, t * 0.8], [r * 1.16, h + t * 0.6, t * 0.8]], inn: [[r - t, h + t * 0.6, t * 0.6], [r - t, t, r - t], [0, t]] }; },
  flask(r, h) { const t = r * 0.032, b = t, e = r * 0.02, n = r * 0.3; return { t, b, out: [[0, e], [r * 0.78, e, r * 0.1], [r * 0.86, 0, r * 0.05], [r * 1.005, 0, r * 0.13], [n, h * 0.7, r * 0.4], [n, h - t * 2, r * 0.12], [n * 1.22, h - t * 0.8, t], [n * 1.22, h + t * 0.9, t]], inn: [[n - t, h + t * 0.9, t], [n - t, h * 0.7 - t * 0.6, r * 0.4], [r - t * 1.7, b, r * 0.1], [0, b]] }; },
  bottle(r, h) { const t = r * 0.06, b = r * 0.1, e = r * 0.07, n = r * 0.38; return { t, b, out: [[0, e * 1.6], [r * 0.7, e, r * 0.1], [r * 0.82, 0, r * 0.06], [r, 0, r * 0.14], [r, h * 0.62, r * 0.55], [n, h * 0.8, r * 0.4], [n, h * 0.925], [n * 1.18, h * 0.93, t * 0.4], [n * 1.18, h, t * 0.6]], inn: [[n - t, h, t * 0.4], [n - t, h * 0.8, r * 0.4], [r - t, h * 0.62, r * 0.5], [r - t, b, r * 0.12], [0, b]] }; },
};

/**
 * The liquid in a turned vessel: `wall` is the inside from the bottom up, [[radius, y], …]. .fill(y) moves the corners of
 * one fixed net, so it may be called in every frame. The surface climbs a little at the wall, as water does.
 */
function pool(s, wall, name, { bottom = wall[0][1], opacity = 0.62, seg = 56 } = {}) {
  const side = s.low ? 12 : 26, lid = [0, 0.4, 1, 1.9, 3.2], rows = 1 + side + 1 + lid.length + 1;
  seg = bench(s).n(seg);
  const inside = (y) => { for (let i = 1; i < wall.length; i++) if (wall[i][1] >= y && wall[i][1] > wall[i - 1][1]) { const [r0, y0] = wall[i - 1], [r1, y1] = wall[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); } return wall[wall.length - 1][0]; };
  const P = new Float32Array(rows * (seg + 1) * 3), N = new Float32Array(P.length), I = [], S = [], C = [];
  for (let j = 0; j <= seg; j++) { S.push(Math.sin((j / seg) * TAU)); C.push(Math.cos((j / seg) * TAU)); }
  for (let j = 0; j < seg; j++) for (let i = 0; i < rows - 1; i++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1; I.push(a, b, c, b, c + 1, c); }
  const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage), nor = new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setIndex(I);
  const mesh = new THREE.Mesh(g, bench(s).juice(name, opacity));
  const row = (i, x, y, nx, ny) => { let k = i * (seg + 1) * 3; for (let j = 0; j <= seg; j++, k += 3) { P[k] = x * S[j]; P[k + 1] = y; P[k + 2] = x * C[j]; N[k] = nx * S[j]; N[k + 1] = ny; N[k + 2] = nx * C[j]; } };
  mesh.fill = (top) => {
    const R = inside(top), m = Math.min(R * 0.05, (top - bottom) * 0.5), d = Math.max(1e-4, top - bottom); let i = 0;
    row(i++, 0, bottom, 0, -1);
    for (let k = 0; k <= side; k++) { const y = bottom + (d + m) * (k / side) ** 1.7, e = d * 0.004, dx = k ? (inside(y + e) - inside(y - e)) / (2 * e) : 4, l = Math.hypot(1, dx); row(i++, inside(Math.max(bottom, y)), y, 1 / l, -dx / l); }
    for (const u of lid) { const f = Math.exp(-u * 1.1), l = Math.hypot(1, f * 0.5); row(i++, R - m * u * 2.2, top + m * f, (-f * 0.5) / l, 1 / l); }
    row(i, 0, top, 0, 1);
    pos.needsUpdate = nor.needsUpdate = true; g.boundingSphere = null; g.boundingBox = null;
    return mesh;
  };
  return mesh;
}

/** Blown glass from an outside and an inside: { front, back }, so that the contents lie between the two. */
function blown(s, out, inn, { seg = 64, bend, steps, tint } = {}) {
  const { n, clear } = bench(s), opt = { seg: n(seg), steps: steps ?? (s.low ? 3 : 6), bend };
  return { front: clear(turned(out, opt), 'front', tint), back: clear(turned(inn, opt), 'back', tint) };
}

/** Fine lines around part of a turned wall. radius(y) is the outside; every fifth line is longer. */
function scale(s, radius, y0, y1, count, { name = s.c.dark ? '#c5d6da' : '#7b949d', at = 0.45, wide = 0.42, thick, seg = 8 } = {}) {
  const parts = [], th = thick ?? ((y1 - y0) / count) * 0.13;
  for (let i = 0; i <= count; i++) {
    const y = y0 + ((y1 - y0) * i) / count, long = i % 5 === 0, w = long ? wide : wide * 0.55, r = radius(y) * 1.004;
    parts.push(s.mesh(turned([[r, y - th / 2], [radius(y + th) * 1.004, y + th / 2]], { seg: s.low ? 3 : seg, arc: w, from: at - wide / 2, caps: false }), name, { rough: 0.8, cast: false, side: 'double' }));
  }
  return parts;
}

/**
 * Glass vessel with liquid. kind: 'beaker' | 'flask' | 'tube' | 'glass' | 'bottle'. .level(0–1) sets the
 * filling (cheap, also in every frame), .liquid is the liquid mesh (material.color to tint), .r and .h are
 * the inner size, .top the height of the surface. ticks: false leaves out the measuring lines, tint colours the glass.
 */
export function vessel(s, { kind = 'beaker', r = 0.6, h = 1.4, liquid = 'water', level = 0.6, ticks = kind === 'beaker' || kind === 'flask', tint = 'glass', foot = true } = {}) {
  const g = new THREE.Group(), { shade } = bench(s), W = WALLS[kind](r, h), seg = kind === 'tube' ? 32 : 64;
  // A beaker pours over its spout, on the left (−x).
  const bend = kind === 'beaker' ? (x, y, a) => { const near = Math.exp(-(((a - PI * 1.5) / 0.2) ** 2)), up = Math.max(0, 1 - (h - y) / (r * 0.3)); return x < r * 0.5 || !up ? [x, y] : [x + r * 0.13 * near * up ** 2, y + r * 0.02 * near * up ** 2]; } : undefined;
  const { front, back } = blown(s, W.out, W.inn, { bend, tint, seg });
  g.glass = front; g.back = back; g.r = r; g.h = h;
  // Glass bends light so that the liquid seems to reach almost to the outside: draw it half-way into the wall.
  const wall = outline(W.inn, s.low ? 3 : 8).map(([x, y]) => [x && x + W.t * 0.5, y]).reverse();
  g.liquid = pool(s, wall, liquid, { bottom: W.b, seg: seg * 0.875 }); g.liquid.renderOrder = 1;
  g.level = (v) => {
    const top = Math.max(0.001, v * h);
    g.liquid.visible = v > 0.002;
    if (top !== g.top) g.liquid.fill(Math.max(W.b + r * 0.004, top));
    g.top = top;
    return g;
  };
  g.level(level);
  g.add(back, g.liquid, front);
  const skin = outline(W.out, 4), radius = (y) => { for (let i = 1; i < skin.length; i++) if (skin[i][1] >= y && skin[i][1] > skin[i - 1][1]) { const [r0, y0] = skin[i - 1], [r1, y1] = skin[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1); } return r; };
  if (ticks) g.add(...pack(scale(s, radius, h * 0.16, kind === 'flask' ? h * 0.56 : h * 0.8, kind === 'flask' ? 10 : 15)));
  // Clear glass throws little shadow: only its foot does.
  const f = kind === 'glass' ? r * 0.79 : kind === 'tube' ? r * 0.6 : r;
  if (!s.low && foot) g.add(shade(turned([[f * 0.84, 0], [f, 0], [f, r * 0.16], [f * 0.9, r * 0.16]], { seg: 40 })));
  return g;
}

// ---------- measuring and dropping ----------

const flip = (inn, t) => inn.map(([x, y]) => [x && x + t, y]).reverse(); // inside of a wall from the bottom up, for the liquid

/** Glass funnel, tip of the stem at the origin. paper: with a filter. .level(0–1) is the liquid in the cone; .r, .h, .neck (where the cone starts). */
export function funnel(s, { r = 0.6, h = 1.2, paper = false, liquid = 'water', level = 0, tint = 'glass' } = {}) {
  const { turn } = bench(s), g = new THREE.Group(), t = r * 0.04, n = r * 0.13, y = h - (r - n) * 1.45, cut = (x, yy, a) => (yy < n * 2 ? [x, yy + (Math.sin(a) * x + n) * 0.55 * (1 - yy / (n * 2))] : [x, yy]);
  const inn = [[r - t, h + t * 0.5, t * 0.3], [n - t, y, r * 0.2], [n - t, 0]], { front, back } = blown(s, [[n - t, 0], [n, 0], [n, y - r * 0.1, r * 0.25], [r * 0.98, h - r * 0.07, r * 0.04], [r, h - t, t * 0.4], [r, h + t * 0.5, t * 0.5]], inn, { bend: cut, tint });
  g.add(back, front); g.r = r; g.h = h; g.neck = y;
  if (paper) { const top = h - r * 0.1, R = (v) => n * 0.2 + (r * 0.9 - n * 0.2) * v; g.add(turn([[0, y + r * 0.02], [R(1), top], [R(1) - t * 0.5, top], [0, y + r * 0.06]], 'white', { rough: 0.95, side: 'double', seg: 48, bend: (x, yy, a) => [x * (1 + 0.018 * Math.sin(a * 8) * (x / r)), yy] })); }
  // The liquid stands in the glass cone, or inside the paper cone.
  const floor = paper ? y + r * 0.12 : y, wall = paper ? [[0.001, floor], [r * 0.86, h - r * 0.1]] : outline(inn).map(([x, yy]) => [x + t * 0.4, yy]).reverse().filter((q) => q[1] >= y - r * 0.05);
  g.liquid = pool(s, wall, liquid, { bottom: floor }); g.liquid.renderOrder = 1; g.add(g.liquid);
  g.level = (v) => { g.liquid.visible = v > 0.004; g.top = floor + Math.max(0.004, v) * (h * 0.97 - floor); g.liquid.fill(g.top); return g; };
  return g.level(level);
}

/** Petri dish with a layer of jelly (.agar). lid: with a cover (.lid); .open(0–1) lifts it off to the side. */
export function petriDish(s, { r = 0.8, h = r * 0.24, agar = 'gold', fill = 0.42, lid = false } = {}) {
  const { n, juice, shade } = bench(s), g = new THREE.Group(), t = r * 0.022;
  const dish = blown(s, [[0, 0.002], [r, 0, r * 0.03], [r, h, t * 0.5]], [[r - t, h, t * 0.5], [r - t, t, r * 0.03], [0, t]]);
  g.agar = new THREE.Mesh(turned([[0, t], [r - t, t], [r - t, h * fill, 0], [r - t * 2.6, h * fill - t * 0.3], [0, h * fill - t * 0.3]], { seg: n(64) }), juice(agar, 0.72)); g.agar.renderOrder = 1; g.agar.receiveShadow = true;
  g.add(dish.back, g.agar, dish.front); g.r = r; g.h = h; g.top = h * fill;
  if (!s.low) g.add(shade(turned([[r * 0.96, 0], [r, 0], [r, h], [r * 0.96, h]], { seg: 48 })));
  g.lid = new THREE.Group(); g.lid.visible = lid; g.add(g.lid);
  if (lid) { const R = r * 1.05, c = blown(s, [[R, h * 0.22], [R, h + t * 1.6, r * 0.03], [0, h + t * 1.6]], [[0, h + t * 0.4], [R - t, h + t * 0.4, r * 0.02], [R - t, h * 0.22]]); g.lid.add(c.back, c.front); }
  g.open = (v) => { const k = clamp01(v); g.lid.position.set(Math.min(1, k * 1.4) * r * 1.5, Math.sin(k * PI) * r * 0.5 + k * r * 0.35, 0); g.lid.rotation.z = -k * 0.5; return g; };
  return g;
}

/** Rack along x with n test tubes: .tubes are vessels (.level, .liquid). liquids and levels: one value or a list. */
export function testTubeRack(s, { n = 6, r = 0.11, h = 0.95, name = 'wood', liquids = 'water', levels = 0.5 } = {}) {
  const g = new THREE.Group(), gap = r * 3, w = n * gap + r * 1.6, d = r * 4.4, t = r * 0.55, of = (v, i) => (Array.isArray(v) ? v[i % v.length] : v), x = (i) => (i - (n - 1) / 2) * gap;
  const plate = (y, hole) => {
    const q = new THREE.Shape([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map((p) => new THREE.Vector2(...p)));
    for (let i = 0; i < n; i++) q.holes.push(new THREE.Path().absarc(x(i), 0, hole, 0, TAU, true));
    const e = s.low ? 0 : t * 0.12, m = new THREE.ExtrudeGeometry(q, { depth: t - e * 2, bevelEnabled: !s.low, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 2, curveSegments: s.low ? 8 : 18 });
    return s.mesh(m, name, { at: [0, y, 0], rot: [-PI / 2, 0, 0] });
  };
  const y1 = h * 0.72, post = (sx) => s.box(t * 1.1, h * 0.8, d * 0.92, name, { at: [sx * (w / 2 + t * 0.5), h * 0.4, 0], r: t * 0.2 });
  g.add(...pack(plate(y1, r * 1.16), plate(h * 0.34, r * 1.16), s.box(w, t, d, name, { at: [0, t / 2 + 0.001, 0], r: t * 0.15 }), post(-1), post(1)));
  g.tubes = Array.from({ length: n }, (_, i) => { const v = vessel(s, { kind: 'tube', r, h, liquid: of(liquids, i), level: of(levels, i), foot: false }); v.position.set(x(i), t * 1.05, 0); g.add(v); return v; });
  g.w = w + t * 2.2;
  return g;
}

/** Dropper with a rubber bulb, tip at the origin. .level(0–1) is the liquid in it, .squeeze(0–1) presses the bulb. */
export function pipette(s, { h = 1.6, name = 'red', liquid = 'water', level = 0.3 } = {}) {
  const { turn, shade } = bench(s), g = new THREE.Group(), r = h * 0.03, t = r * 0.16, y1 = h * 0.76, tip = r * 0.3;
  const inn = [[r - t, y1 + h * 0.03], [r - t, h * 0.3, r * 2], [tip * 0.55, h * 0.2, r * 2], [tip * 0.45, 0]], { front, back } = blown(s, [[tip * 0.45, 0], [tip * 0.8, 0], [tip, h * 0.2, r * 2], [r, h * 0.3, r * 2], [r, y1 + h * 0.03]], inn, { seg: 32 });
  g.bulb = turn([[r * 1.2, y1 - h * 0.012], [r * 1.32, y1 - h * 0.012, r * 0.1], [r * 1.32, y1 + h * 0.03, r * 0.3], [r * 1.12, y1 + h * 0.05, r * 0.3], [r * 1.75, y1 + h * 0.1, r * 1.6], [r * 1.75, h, r * 1.7], [0, h]], name, { rough: 0.42, seg: 40, steps: s.low ? 3 : 9 });
  const wall = flip(inn, t * 0.4); g.liquid = pool(s, wall, liquid, { bottom: 0.001, seg: 28 }); g.liquid.renderOrder = 1; g.add(back, g.liquid, front, g.bulb);
  if (!s.low) g.add(shade(turned([[0, 0.01], [r * 0.7, h * 0.25], [r * 0.7, h * 0.75], [0, h * 0.75]], { seg: 12 })));
  g.level = (v) => { g.liquid.visible = v > 0.004; g.liquid.fill(Math.max(0.01, clamp01(v) * h * 0.72)); return g; };
  g.squeeze = (v) => { const k = clamp01(v); g.bulb.scale.set(1 - 0.42 * k, 1, 1 + 0.2 * k); return g; };
  return g.level(level);
}

/** Burette: a long measuring tube with a tap, tip at the origin. .level(0–1): 1 is full. .tap(0–1) opens it. .flow is where drops leave. */
export function burette(s, { h = 3.4, r = h * 0.026, liquid = 'water', level = 0.8, name = 'white' } = {}) {
  const { puck, shade } = bench(s), g = new THREE.Group(), t = r * 0.12, y0 = h * 0.16, tip = r * 0.22;
  const inn = [[r * 1.12 - t, h], [r - t, h - r * 1.4, r], [r - t, y0 + r * 1.6, r * 0.9], [r * 0.3, y0 + r * 0.5, r * 0.5], [r * 0.24, 0]];
  const { front, back } = blown(s, [[tip * 0.7, 0], [tip * 1.3, 0], [r * 0.5, h * 0.075, r], [r * 0.5, y0 + r * 0.4, r * 0.4], [r, y0 + r * 1.7, r * 0.9], [r, h - r * 1.4, r], [r * 1.14, h, t * 0.5]], inn, { seg: 36 });
  const y1 = y0 + r * 2.6, y2 = h * 0.95;
  g.add(...pack(scale(s, () => r, y1, y2, 50, { at: 0.35, wide: 1.5, thick: h * 0.0022 }), s.box(r * 1.5, r * 0.95, r * 1.1, name, { at: [0, y0 - r * 0.35, 0], r: r * 0.2, rough: 0.5 })));
  g.handle = packed(s.cyl(r * 0.3, r * 2.1, 'blue', { seg: 20, at: [0, 0, r * 0.35], rot: [PI / 2, 0, 0], rough: 0.4 }), s.box(r * 0.5, r * 2.9, r * 0.5, 'blue', { at: [0, 0, r * 1.5], r: r * 0.2, rough: 0.4 }), puck(r * 0.42, r * 0.3, 'blue', { at: [0, 0, -r * 1.0], rot: [PI / 2, 0, 0], rough: 0.4 }));
  g.handle.position.y = y0 - r * 0.35;
  g.liquid = pool(s, flip(inn, t * 0.4), liquid, { bottom: 0.002, seg: 28 }); g.liquid.renderOrder = 1; g.add(back, g.liquid, front, g.handle);
  if (!s.low) g.add(shade(turned([[0, 0.01], [r * 0.7, h * 0.1], [r * 0.7, h], [0, h]], { seg: 12 })));
  g.r = r; g.h = h; g.flow = [0, 0, 0];
  g.level = (v) => { g.liquid.fill((g.top = y1 + clamp01(v) * (y2 - y1))); return g; };
  g.tap = (v) => { g.handle.rotation.z = (1 - clamp01(v)) * PI / 2; return g; };
  return g.level(level).tap(0);
}

// ---------- syringes ----------

/** Shared body of the syringes, along y with the mouth at the top; returned lying along x with the mouth at +x. */
function plunged(s, { l, r, t, liquid, marks, wing, build }) {
  const g = new THREE.Group(), lie = new THREE.Group(), { n, juice } = bench(s), rod = new THREE.Group();
  lie.rotation.z = -PI / 2; g.add(lie); lie.add(rod);
  const R = r - t, { front, back } = blown(s, [[wing, -l / 2], [wing, -l / 2 + t * 1.6, t * 0.6], [r, -l / 2 + t * 1.6], [r, l / 2, r * 0.25], [r * 0.24, l / 2 + r * 0.22, r * 0.05], [r * 0.2, l / 2 + r * 1.1], [r * 0.1, l / 2 + r * 1.1]], [[r * 0.1, l / 2 + r * 1.1], [r * 0.12, l / 2 + r * 0.12], [R, l / 2 - t, r * 0.2], [R, -l / 2]], { seg: 48 });
  lie.add(back, front, ...pack(scale(s, () => r, l / 2 - t - l * 0.8, l / 2 - t, marks, { at: 0.35, wide: 1.1, thick: l * 0.004 })));
  if (liquid) { g.liquid = new THREE.Mesh(turned([[0, 0], [R + t * 0.4, 0], [R + t * 0.4, 1], [0, 1]], { seg: n(40) }), juice(liquid, 0.6)); g.liquid.renderOrder = 1; lie.add(g.liquid); }
  rod.add(...pack(build(R)));
  const full = l * 0.8, end = l / 2 - t; g.mouth = [l / 2 + r * 1.1, 0, 0]; g.r = r; g.l = l;
  // The front face of the plunger is the origin of the rod.
  g.push = (v) => { const y = end - (1 - clamp01(v)) * full; rod.position.y = y - 0.0005; if (g.liquid) { g.liquid.position.y = y; g.liquid.scale.y = Math.max(0.0005, end - y); g.liquid.visible = end - y > l * 0.004; } g.face = y; return g; };
  return g;
}

/** Syringe along x, centred on its barrel, mouth at +x (.mouth). .push(0–1): 0 pulled out, 1 pressed in. needle: with a needle. */
export function syringe(s, { l = 1.6, r = l * 0.115, liquid = 'water', needle = true, name = 'white', push = 0.4 } = {}) {
  const { turn } = bench(s), t = r * 0.08, len = l * 0.98;
  const g = plunged(s, { l, r, t, liquid, marks: 20, wing: r * 1.12, build: (R) => [
    turn([[0, -r * 0.72], [R, -r * 0.72, r * 0.05], [R, -r * 0.56, r * 0.05], [R * 0.86, -r * 0.5, r * 0.05], [R * 0.86, -r * 0.36, r * 0.05], [R, -r * 0.3, r * 0.05], [R, -r * 0.18, r * 0.05], [0, 0]], 'black', { rough: 0.6, seg: 40 }),
    ...[0, 1].map((i) => s.box(R * 1.7, len, r * 0.14, name, { r: r * 0.03, at: [0, -r * 0.7 - len / 2, 0], rot: [0, i * PI / 2, 0], rough: 0.45 })),
    turn([[0, 0], [R * 0.9, 0, r * 0.04], [R * 0.9, r * 0.12, r * 0.04], [0, r * 0.12]], name, { at: [0, -r * 0.84, 0], rough: 0.45, seg: 36 }), turn([[0, 0], [r * 1.02, 0, r * 0.06], [r * 1.02, r * 0.16, r * 0.06], [0, r * 0.16]], name, { at: [0, -r * 0.72 - len, 0], rough: 0.45, seg: 40 }),
  ] });
  // Two wings for the fingers, and the needle in its coloured hub.
  const x = -l / 2 + t * 0.9; g.add(...pack(s.box(t * 1.8, r * 3.6, r * 1.2, name, { at: [x - t, 0, 0], r: t * 0.8, rough: 0.45 }), needle ? [turn([[0, 0], [r * 0.3, 0, r * 0.04], [r * 0.3, r * 0.5], [r * 0.16, r * 0.9, r * 0.05], [0, r * 0.95]], 'blue', { at: [l / 2 + r * 0.55, 0, 0], rot: [0, 0, -PI / 2], seg: 24, rough: 0.4 }), s.cyl(r * 0.045, l * 0.42, 'steel', { seg: 10, r: 0, at: [l / 2 + r * 1.3 + l * 0.21, 0, 0], rot: [0, 0, -PI / 2] })] : []));
  if (needle) g.mouth = [l / 2 + r * 1.3 + l * 0.42, 0, 0];
  return g.push(push);
}

/** Glass syringe that measures gas, lying along x, mouth at +x (.mouth). .push(0–1): 0 full of gas, 1 pressed in. gas: colour of what is in it. */
export function gasSyringe(s, { l = 2, r = l * 0.13, gas = null, push = 0.5 } = {}) {
  const { n, turn } = bench(s), t = r * 0.09, len = l * 0.96;
  const g = plunged(s, { l, r, t, liquid: gas, marks: 20, wing: r * 1.3, build: (R) => [
    turn([[0, 0], [R * 0.985, 0, r * 0.05], [R * 0.985, len], [0, len]], '#dfe8e8', { at: [0, -len, 0], rough: 0.75, seg: 48 }), turn([[0, 0], [r * 1.18, 0, r * 0.05], [r * 1.18, r * 0.16, r * 0.05], [0, r * 0.16]], '#dfe8e8', { at: [0, -len - r * 0.12, 0], rough: 0.6, seg: 48 }),
    turn([[0, 0], [r * 0.22, 0], [r * 0.3, r * 0.4], [0, r * 0.4]], '#dfe8e8', { at: [0, -len - r * 0.45, 0], rough: 0.6, seg: 24 }), s.ring(r * 0.42, r * 0.11, '#dfe8e8', { seg: n(36), at: [0, -len - r * 0.85, 0], rough: 0.6 }),
  ] });
  if (g.liquid) g.liquid.material.opacity = 0.28;
  return g.push(push);
}
