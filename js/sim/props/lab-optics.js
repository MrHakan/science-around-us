// Optics: lenses, prism, mirrors, magnifier, microscope, telescope. The optical axis runs along x, light comes from the left.
import * as THREE from '../../vendor/three.js';
import { PI, bench, clamp01, pack, turned } from './lab-kit.js';

/** Points on a shallow dome over the axis: rim radius r, height b in the middle (negative: hollow), from the rim to the axis. */
const dome = (r, b, y, k = 14) => Array.from({ length: k + 1 }, (_, i) => { const x = r * (1 - i / k); if (Math.abs(b) < 1e-5) return [x, y]; const R = (r * r + b * b) / (2 * Math.abs(b)); return [x, y + Math.sign(b) * (Math.sqrt(Math.max(0, R * R - x * x)) - (R - Math.abs(b)))]; });

/** The glass of a lens, axis along y, both faces curved by b (negative: hollow), t thick at the rim. */
function lensShape(s, r, b, t) {
  const { n } = bench(s), up = dome(r, b, t / 2, s.low ? 7 : 16), down = up.map(([x, y]) => [x, -y]).reverse();
  return turned([...down, ...up], { seg: n(72) });
}

/** Foot and rod that hold something round on an optical bench: from y = −high up to −r. */
const holder = (s, r, high) => { const { turn } = bench(s), q = Math.max(0.02, r * 0.035); return high > r ? [turn([[0, -high], [r * 0.42, -high, r * 0.02], [r * 0.42, -high + r * 0.07, r * 0.03], [q * 2, -high + r * 0.12, r * 0.05], [q * 1.6, -high + r * 0.34, q * 0.3], [q, -high + r * 0.36], [q, -r], [0, -r]], 'steel', { seg: 36, rough: 0.26 })] : []; };

/**
 * Lens upright on the axis x, centred. kind: 'convex' | 'concave'. bulge: how far each face curves in the middle, edge: thickness
 * of the rim. high: height of the axis above the table, gives it a ring, rod and foot. .R is the radius of the faces.
 */
export function lens(s, { kind = 'convex', r = 1, bulge = r * 0.2, edge = kind === 'convex' ? r * 0.05 : r * 0.12 + bulge * 1.0, high = 0, tint = 'glass' } = {}) {
  const { turn, crystal } = bench(s), g = new THREE.Group(), b = kind === 'convex' ? bulge : -Math.min(bulge, edge * 0.46), glass = crystal(lensShape(s, r, b, edge), tint);
  glass.rotation.z = -PI / 2; g.add(glass); g.glass = glass;
  // The rim of a lens is ground, not clear.
  if (!high) glass.add(turn([[r * 0.996, -edge * 0.5], [r * 1.002, -edge * 0.5], [r * 1.002, edge * 0.5], [r * 0.996, edge * 0.5]], s.c.dark ? '#b9cdd2' : '#7f9aa1', { opacity: 0.62, rough: 0.8, cast: false, seg: 72, side: 'double' }));
  g.R = (r * r + b * b) / (2 * Math.abs(b)); g.r = r;
  if (high) { const t = edge / 2 + r * 0.02; g.add(...pack(turn([[r * 0.985, -t], [r * 1.06, -t, r * 0.015], [r * 1.06, t, r * 0.015], [r * 0.985, t], [r * 0.985, -t]], 'black', { seg: 72, rough: 0.4, rot: [0, 0, PI / 2] }), holder(s, r * 1.05, high))); }
  return g;
}

/** Glass prism, its three-sided face in the x-y plane, centred; a: side of the triangle, l: length along z. */
export function prism(s, { a = 1.4, l = 1.2, tint = 'glass' } = {}) {
  const { crystal } = bench(s), R = a / Math.sqrt(3), e = s.low ? 0 : a * 0.018, k = R - e * 2, shape = new THREE.Shape([0, 1, 2].map((i) => { const q = PI / 2 + (i * PI * 2) / 3; return new THREE.Vector2(Math.cos(q) * k, Math.sin(q) * k); }));
  const m = new THREE.ExtrudeGeometry(shape, { depth: l - e * 2, bevelEnabled: e > 0, bevelSize: e, bevelThickness: e, bevelSegments: 2 }); m.translate(0, 0, e - l / 2);
  const g = crystal(m, tint); g.a = a; g.base = -R / 2; return g;
}

/**
 * Mirror, centred, its shiny side towards the left (−x). kind: 'flat' | 'concave' | 'convex'; bulge: depth of the curve; .R its radius.
 * Round with radius r, or a plate w × h (only flat). high: height above the table, gives it a rod and foot.
 */
export function mirror(s, { kind = 'flat', r = 0.8, w = 0, h = 0, bulge = r * 0.16, high = 0, frame = 'darkwood' } = {}) {
  const { turn, slab, silver } = bench(s), g = new THREE.Group(), b = kind === 'flat' ? 0 : kind === 'concave' ? -bulge : bulge, t = r * 0.05, shiny = silver(h || r * 2), parts = [];
  if (kind === 'flat' && w) {
    const f = Math.min(w, h) * 0.06, face = new THREE.PlaneGeometry(w - f, h - f); parts.push(s.mesh(face, shiny, { cast: false, rot: [0, -PI / 2, 0], at: [-t * 0.42, 0, 0] }), slab(w + f, h + f, t * 1.7, f * 0.4, frame, { holes: [[0, 0, w - f, h - f]], rot: [0, -PI / 2, 0] }), s.box(t * 0.5, h, w, frame, { at: [t * 0.35, 0, 0] }));
  } else {
    const d = dome(r, b, t * 0.5, s.low ? 8 : 22), back = d.map(([x, y]) => [x, y - t]).reverse(), lie = { rot: [0, 0, PI / 2], seg: 80 };
    parts.push(turn(d, shiny, { ...lie, cast: false }), turn([...back.slice(1), [r, t * 0.45]], 'black', { ...lie, rough: 0.5 }), turn([[r * 0.975, -t * 0.7], [r * 1.06, -t * 0.7, r * 0.015], [r * 1.06, t * 0.8, r * 0.02], [r * 0.975, t * 0.8, r * 0.01], [r * 0.975, -t * 0.7]], frame, { ...lie, rough: 0.4 }));
  }
  g.add(...pack(parts, holder(s, h ? h / 2 : r * 1.05, high))); g.R = b ? (r * r + b * b) / (2 * Math.abs(b)) : Infinity; g.r = r;
  return g;
}

/** Magnifying glass: the lens stands upright around the origin and looks to +z, the handle points down to the right. */
export function magnifier(s, { r = 0.6, name = 'steel', handle = 'darkwood' } = {}) {
  const { turn, crystal } = bench(s), g = new THREE.Group(), glass = crystal(lensShape(s, r * 0.97, r * 0.13, r * 0.03)); glass.rotation.x = PI / 2; g.add(glass); g.r = r;
  const stick = new THREE.Group(); stick.rotation.z = -PI * 0.75; stick.add(turn([[0, r * 1.02], [r * 0.07, r * 1.02], [r * 0.07, r * 1.2], [r * 0.11, r * 1.22, r * 0.02], [r * 0.11, r * 1.36, r * 0.02], [0, r * 1.36]], name, { seg: 28, rough: 0.24 }), turn([[0, r * 1.34], [r * 0.095, r * 1.34], [r * 0.13, r * 1.7, r * 0.8], [r * 0.1, r * 2.2, r * 0.6], [r * 0.125, r * 2.62, r * 0.12], [0, r * 2.64]], handle, { seg: 32, rough: 0.42 }));
  g.add(...pack(turn([[r * 0.96, -r * 0.07], [r * 1.05, -r * 0.07, r * 0.03], [r * 1.05, r * 0.07, r * 0.03], [r * 0.96, r * 0.07], [r * 0.96, -r * 0.07]], name, { rot: [PI / 2, 0, 0], seg: 80, rough: 0.24 }), stick)); g.lens = glass;
  return g;
}

/**
 * Microscope on y = 0: the eyepiece looks to the left (−x), the arm stands on the right. .focus(0–1) lifts the table, .lamp(0–1) lights it,
 * .slide is a place on the table for the sample, .eye where the eye goes.
 */
export function microscope(s, { h = 2.2, name = s.c.dark ? '#d3d4d0' : '#e2e4e1', dark } = {}) {
  const { n, turn, puck, slab, knob, pipe, clear, soot } = bench(s), g = new THREE.Group(), u = h / 2.2, trim = dark || soot, body = { rough: 0.36 }, parts = [], X = -0.12 * u;
  // Everything along the light: lamp, table, objective, all above X.
  parts.push(slab(1.16 * u, 0.86 * u, 0.15 * u, 0.2 * u, name, { at: [0.08 * u, 0.09 * u, 0], rot: [-PI / 2, 0, 0], ...body, e: 0.045 * u, seg: 12 }), slab(1.02 * u, 0.72 * u, 0.03 * u, 0.15 * u, 'black', { at: [0.08 * u, 0.015 * u, 0], rot: [-PI / 2, 0, 0], rough: 0.8 }),
    turn([[0, 0.15 * u], [0.17 * u, 0.15 * u], [0.17 * u, 0.25 * u, 0.02 * u], [0.13 * u, 0.29 * u, 0.02 * u], [0.12 * u, 0.29 * u], [0.12 * u, 0.27 * u], [0, 0.27 * u]], trim, { at: [X, 0, 0], seg: 44, rough: 0.4 }),
    s.loft([{ at: [0.42 * u, 0.12 * u, 0], r: [0.15 * u, 0.19 * u] }, { at: [0.45 * u, 0.5 * u, 0], r: [0.13 * u, 0.15 * u] }, { at: [0.46 * u, 1.0 * u, 0], r: [0.115 * u, 0.13 * u] }, { at: [0.36 * u, 1.42 * u, 0], r: [0.12 * u, 0.135 * u] }, { at: [0.12 * u, 1.6 * u, 0], r: [0.12 * u, 0.15 * u] }, { at: [-0.14 * u, 1.62 * u, 0], r: [0.12 * u, 0.17 * u] }, { at: [-0.22 * u, 1.62 * u, 0], r: [0.1 * u, 0.15 * u] }], name, { ...body, power: 4, seg: n(40), steps: s.low ? 3 : 8 }),
    // Head, bent tube and eyepiece.
    turn([[0, 1.68 * u], [0.17 * u, 1.68 * u, 0.02 * u], [0.17 * u, 1.75 * u, 0.02 * u], [0.14 * u, 1.78 * u], [0, 1.78 * u]], trim, { at: [X, 0, 0], seg: 44, rough: 0.4 }), slab(0.36 * u, 0.24 * u, 0.24 * u, 0.09 * u, name, { at: [X - 0.02 * u, 1.86 * u, 0], ...body, e: 0.05 * u }));
  const tube = new THREE.Group(); tube.position.set(X - 0.06 * u, 1.9 * u, 0); tube.rotation.z = PI * 0.29; tube.add(turn([[0, 0], [0.095 * u, 0], [0.095 * u, 0.32 * u, 0.02 * u], [0, 0.32 * u]], name, { ...body, seg: 40 }), turn([[0.075 * u, 0.3 * u], [0.075 * u, 0.4 * u], [0.1 * u, 0.42 * u, 0.015 * u], [0.105 * u, 0.55 * u, 0.02 * u], [0.075 * u, 0.56 * u, 0.02 * u], [0.06 * u, 0.53 * u], [0, 0.53 * u]], trim, { seg: 40, rough: 0.5 }), s.disc(0.058 * u, 'night', { at: [0, 0.535 * u, 0], seg: 28, rough: 0.05 })); parts.push(tube);
  // Turret with three objectives; the longest one looks down.
  const nose = new THREE.Group(); nose.position.set(X + 0.05 * u, 1.45 * u, 0); nose.rotation.z = 0.3; nose.add(turn([[0, -0.03 * u], [0.13 * u, -0.03 * u, 0.02 * u], [0.17 * u, 0.02 * u, 0.02 * u], [0.17 * u, 0.06 * u], [0, 0.06 * u]], trim, { seg: 48, rough: 0.4 }));
  const ob = (L, ring) => [turn([[0, -L], [0.028 * u, -L, 0.006 * u], [0.05 * u, -L * 0.78, 0.02 * u], [0.058 * u, -L * 0.7, 0.01 * u], [0.058 * u, 0], [0, 0]], 'steel', { seg: 32, rough: 0.2 }), turn([[0.0595 * u, -L * 0.62], [0.0595 * u, -L * 0.5]], ring, { seg: 32, rough: 0.4 })];
  [[0.33, 'blue', PI], [0.25, 'yellow', PI - 2.09], [0.19, 'red', PI + 2.09]].forEach(([L, ring, a]) => { const o = new THREE.Group(); o.position.set(Math.cos(a) * 0.095 * u, -0.02 * u, Math.sin(a) * 0.095 * u); o.rotation.set(-Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); o.add(...ob(L * u, ring)); nose.add(o); }); parts.push(nose);
  for (const z of [-1, 1]) parts.push(knob(0.13 * u, 0.09 * u, trim, { teeth: 30, at: [0.45 * u, 0.42 * u, z * 0.15 * u], rot: [z * PI / 2, 0, 0] }), knob(0.075 * u, 0.08 * u, 'steel', { teeth: 22, at: [0.45 * u, 0.42 * u, z * 0.24 * u], rot: [z * PI / 2, 0, 0] }));
  g.add(...pack(parts));
  const table = new THREE.Group(), top = [slab(0.76 * u, 0.68 * u, 0.045 * u, 0.04 * u, trim, { at: [X + 0.06 * u, 0, 0], rot: [-PI / 2, 0, 0], holes: [[-0.06 * u, 0, 0.05 * u]], rough: 0.5 }), s.box(0.2 * u, 0.09 * u, 0.2 * u, trim, { at: [0.3 * u, -0.06 * u, 0] }), turn([[0.05 * u, -0.17 * u], [0.1 * u, -0.17 * u, 0.01 * u], [0.12 * u, -0.05 * u, 0.02 * u], [0.12 * u, -0.02 * u], [0.05 * u, -0.02 * u]], 'steel', { at: [X, 0, 0], seg: 36, rough: 0.3 })];
  for (const z of [-1, 1]) top.push(pipe([[X + 0.24 * u, 0.03 * u, z * 0.23 * u], [X + 0.12 * u, 0.045 * u, z * 0.2 * u], [X + 0.02 * u, 0.034 * u, z * 0.13 * u], [X - 0.05 * u, 0.04 * u, z * 0.12 * u]], 0.009 * u, 'steel', { seg: 20 }), puck(0.025 * u, 0.025 * u, 'steel', { at: [X + 0.24 * u, 0.022 * u, z * 0.23 * u], seg: 16 }));
  table.add(...pack(top)); const pane = clear(new THREE.BoxGeometry(0.13 * u, 0.01 * u, 0.42 * u), 'solid'); pane.position.set(X, 0.029 * u, 0); g.slide = new THREE.Object3D(); g.slide.position.set(X, 0.036 * u, 0); table.add(pane, g.slide); g.add(table); g.table = table;
  const lamp = s.disc(0.12 * u, 'white', { at: [X, 0.272 * u, 0], seg: 32, plain: true }); lamp.material = lamp.material.clone(); const shine = s.glow('sun', 0.7 * u, { opacity: 0 }); shine.position.set(X, 0.32 * u, 0); g.add(lamp, shine);
  g.eye = [X - 0.06 * u - Math.sin(PI * 0.29) * 0.62 * u, 1.9 * u + Math.cos(PI * 0.29) * 0.62 * u, 0];
  g.focus = (v) => { table.position.y = (0.86 + 0.1 * clamp01(v)) * u; return g; };
  g.lamp = (v) => { const k = clamp01(v); lamp.material.color.lerpColors(s.tone('grey'), s.tone('#fff3cf'), k); shine.material.opacity = k * 0.5; shine.visible = k > 0.01; return g; };
  return g.focus(0.8).lamp(0);
}

/** Refracting telescope on a wooden tripod. .aim(height, around): angles above the horizon and around the upright axis; at 0, 0 it looks to +x. .tube, .eye (a place). */
export function telescope(s, { h = 2.6, name = s.c.dark ? '#d3d4d0' : '#e6e7e4', legs = 'wood' } = {}) {
  const { n, turn, puck, slab, knob, pipe, clear, soot } = bench(s), g = new THREE.Group(), u = h / 2.6, top = 1.5 * u, parts = [turn([[0, top - 0.02 * u], [0.13 * u, top - 0.02 * u, 0.02 * u], [0.13 * u, top + 0.08 * u, 0.02 * u], [0.075 * u, top + 0.1 * u, 0.02 * u], [0.075 * u, top + 0.2 * u], [0, top + 0.2 * u]], soot, { seg: 40, rough: 0.42 })];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i * PI * 2) / 3 + PI / 2, d = [Math.sin(a), Math.cos(a)], A = new THREE.Vector3(d[0] * 0.1 * u, top + 0.02 * u, d[1] * 0.1 * u), B = new THREE.Vector3(d[0] * 0.72 * u, 0.03 * u, d[1] * 0.72 * u), dir = B.clone().sub(A).normalize(), leg = new THREE.Group(), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().negate());
    // Two rails above, one leg sliding between them, with a clamp and a rubber foot.
    leg.position.copy(A); leg.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(up, a)); leg.add(...[-1, 1].map((x) => s.box(0.045 * u, L * 0.62, 0.05 * u, legs, { at: [x * 0.052 * u, -L * 0.31, 0] })), s.box(0.052 * u, L * 0.62, 0.045 * u, legs, { at: [0, -L * 0.67, 0] }), s.box(0.17 * u, 0.06 * u, 0.075 * u, soot, { at: [0, -L * 0.6, 0], rough: 0.4 }), knob(0.03 * u, 0.03 * u, soot, { teeth: 12, at: [0, -L * 0.6, 0.037 * u], rot: [PI / 2, 0, 0] }), turn([[0, -L], [0.022 * u, -L, 0.012 * u], [0.036 * u, -L * 0.965, 0.008 * u], [0.036 * u, -L * 0.94], [0, -L * 0.94]], soot, { seg: 20 })); parts.push(leg);
    parts.push(pipe([[0, 0.62 * u, 0], [d[0] * 0.49 * u, 0.62 * u, d[1] * 0.49 * u]], 0.012 * u, 'steel', { seg: 2 }));
  }
  parts.push(puck(0.09 * u, 0.02 * u, 'steel', { at: [0, 0.615 * u, 0] })); g.add(...pack(parts));
  const round = new THREE.Group(), tube = new THREE.Group(), y = top + 0.36 * u; g.add(round); round.add(...pack(turn([[0, top + 0.18 * u], [0.1 * u, top + 0.18 * u, 0.015 * u], [0.1 * u, top + 0.24 * u, 0.015 * u], [0, top + 0.24 * u]], soot, { seg: 36, rough: 0.42 }), ...[-1, 1].map((z) => slab(0.13 * u, 0.24 * u, 0.03 * u, 0.055 * u, soot, { at: [0, y - 0.05 * u, z * 0.075 * u], rough: 0.42 })), knob(0.045 * u, 0.05 * u, 'steel', { teeth: 18, at: [0, y, 0.09 * u], rot: [PI / 2, 0, 0] })), tube); tube.position.y = y;
  // The tube lies along x: lens on the right, eyepiece on the left.
  const R = 0.125 * u, ty = 0.17 * u, lie = { rot: [0, 0, -PI / 2], at: [0, ty, 0], seg: 48, steps: s.low ? 2 : 3 }, line = [
    turn([[R * 0.9, -0.85 * u], [R, -0.85 * u, 0.01 * u], [R, 0.72 * u], [R * 0.9, 0.72 * u]], name, { ...lie, rough: 0.3 }), turn([[R * 1.0, 0.66 * u], [R * 1.22, 0.68 * u, 0.02 * u], [R * 1.22, 1.06 * u, 0.012 * u], [R * 1.12, 1.06 * u, 0.012 * u], [R * 1.12, 0.74 * u], [0, 0.74 * u]], soot, { ...lie, rough: 0.45 }),
    turn([[0, -1.08 * u], [R * 0.48, -1.08 * u, 0.008 * u], [R * 0.48, -0.98 * u], [R * 0.72, -0.96 * u, 0.01 * u], [R * 1.05, -0.87 * u, 0.02 * u], [R * 1.05, -0.82 * u, 0.008 * u], [0, -0.82 * u]], soot, { ...lie, rough: 0.42 }), ...[-0.3, 0.24].map((x) => turn([[R, x * u - 0.03 * u], [R * 1.14, x * u - 0.03 * u, 0.006 * u], [R * 1.14, x * u + 0.03 * u, 0.006 * u], [R, x * u + 0.03 * u]], soot, { ...lie, rough: 0.42 })),
    s.box(0.7 * u, 0.045 * u, 0.09 * u, soot, { at: [-0.03 * u, 0.02 * u, 0], rough: 0.42 }), ...[-1, 1].map((z) => knob(0.035 * u, 0.045 * u, soot, { teeth: 16, at: [-0.93 * u, ty - 0.03 * u, z * R * 0.62], rot: [z * PI / 2, 0, 0] })),
    // Star diagonal and eyepiece, so that one looks in from above.
    slab(0.15 * u, 0.15 * u, 0.13 * u, 0.02 * u, soot, { at: [-1.14 * u, ty, 0], rough: 0.42 }), turn([[0, 0], [0.052 * u, 0], [0.052 * u, 0.09 * u], [0.066 * u, 0.1 * u, 0.008 * u], [0.066 * u, 0.2 * u, 0.012 * u], [0.045 * u, 0.215 * u, 0.01 * u], [0.035 * u, 0.205 * u], [0, 0.205 * u]], soot, { at: [-1.14 * u, ty + 0.07 * u, 0], seg: 32, rough: 0.45 }), s.disc(0.034 * u, 'night', { at: [-1.14 * u, ty + 0.279 * u, 0], seg: 24, rough: 0.05 }),
    // Finder.
    turn([[0, -0.72 * u], [0.026 * u, -0.72 * u, 0.006 * u], [0.026 * u, -0.6 * u], [0.02 * u, -0.58 * u], [0.02 * u, -0.38 * u], [0.034 * u, -0.34 * u], [0.034 * u, -0.26 * u, 0.006 * u], [0, -0.26 * u]], soot, { rot: [0, 0, -PI / 2], at: [0, ty + R + 0.07 * u, 0], seg: 28, rough: 0.4 }), ...[-0.56, -0.42].map((x) => s.box(0.018 * u, 0.07 * u, 0.02 * u, 'steel', { at: [x * u, ty + R + 0.025 * u, 0] }))];
  tube.add(...pack(line)); const glass = clear(turned(dome(R * 1.12, R * 0.16, 0), { seg: n(48) }), 'solid'); glass.rotation.z = -PI / 2; glass.position.set(0.76 * u, ty, 0); tube.add(glass);
  g.tube = tube; g.eye = new THREE.Object3D(); g.eye.position.set(-1.14 * u, ty + 0.36 * u, 0); tube.add(g.eye);
  g.aim = (alt = 0, az = 0) => { tube.rotation.z = alt; round.rotation.y = az; return g; };
  return g.aim(0.55);
}
