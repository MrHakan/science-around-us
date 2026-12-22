// Things that hold, weigh, pull and turn: stand, scales, spring, pulley, gear, pendulum bob, weights.
import * as THREE from '../../vendor/three.js';
import { PI, TAU, bench, clamp01, pack, packed, turned, wire } from './lab-kit.js';

/** Bent wire hook: up (or down) the axis from a to b, then most of a circle of radius q. */
const crook = (a, b, q) => { const sg = Math.sign(b - a), P = [[0, a, 0], [0, (a + b) / 2, 0], [0, b, 0]]; for (let i = 0; i <= 9; i++) { const w = 0.75 + i * 0.47; P.push([-Math.sin(w) * q, b + sg * q * (1.2 - Math.cos(w)), 0]); } return P; };

// ---------- holding ----------

/**
 * Retort stand: foot under the origin, rod at x = 0, arm to the right (+x). .height(y) moves the arm, .grip is a place
 * (Object3D) in the middle of the clamp. hold: 'clamp' | 'ring' | 'gauze' (ring with a wire net, for heating) | null. grip: radius it holds.
 */
export function stand(s, { h = 3, reach = 0.9, y = h * 0.7, hold = 'clamp', grip = 0.12 } = {}) {
  const { n, turn, puck, slab, knob, pipe, soot } = bench(s), g = new THREE.Group(), r = h * 0.011 + 0.008, w = reach * 1.05, t = h * 0.022, arm = new THREE.Group();
  g.add(...pack(slab(w + reach * 0.55, reach * 0.95, t, reach * 0.08, soot, { at: [w * 0.5, t / 2 + 0.012, 0], rot: [-PI / 2, 0, 0], rough: 0.45, e: t * 0.3 }), ...[-1, 1].flatMap((a) => [0, 1].map((b) => puck(t * 0.7, 0.014, 'black', { at: [b ? w + reach * 0.12 : -reach * 0.12, 0, a * reach * 0.36], seg: 16 }))),
    turn([[r * 1.9, t], [r * 1.9, t + r * 1.6, r * 0.3], [r, t + r * 1.9]], 'steel', { seg: 28 }), turn([[r, t], [r, h, r * 0.4], [0, h]], 'steel', { seg: 24, rough: 0.2 })));
  const boss = (x) => [s.box(r * 4.4, r * 4, r * 4, 'grey', { at: [x + r * 0.2, 0, 0], r: r * 0.7, rough: 0.45 }), s.cyl(r * 0.5, r * 3.4, 'steel', { seg: n(14), at: [x - r * 3.2, 0, 0], rot: [0, 0, PI / 2] }), knob(r * 1.05, r * 0.9, 'black', { teeth: 12, at: [x - r * 4.2, 0, 0], rot: [0, 0, PI / 2] })];
  const parts = [boss(0)], X = reach;
  if (hold === 'ring' || hold === 'gauze') {
    const R = Math.max(grip, h * 0.05); parts.push(s.ring(R, r * 0.75, 'steel', { seg: n(56), at: [X, 0, 0], rot: [PI / 2, 0, 0], rough: 0.25 }), s.cyl(r * 0.75, X - R, 'steel', { seg: n(18), at: [(X - R) / 2, 0, 0], rot: [0, 0, PI / 2] }));
    if (hold === 'gauze') { const m = s.low ? 6 : 14, W = R * 2.5, yy = r * 0.9; for (let i = 0; i <= m; i++) { const q = -W / 2 + (W * i) / m; parts.push(s.box(W, r * 0.18, r * 0.18, 'iron', { r: 0, at: [X, yy, q], cast: false }), s.box(r * 0.18, r * 0.18, W, 'iron', { r: 0, at: [X + q, yy + r * 0.12, 0], cast: false })); } parts.push(puck(R * 0.78, r * 0.35, 'white', { at: [X, yy, 0], seg: 40, rough: 0.95 })); }
  } else if (hold) {
    const G = grip, k = r * 1.1; parts.push(s.cyl(r * 0.7, X - G * 1.9, 'steel', { seg: n(18), at: [(X - G * 1.9) / 2, 0, 0], rot: [0, 0, PI / 2] }), s.box(r * 3, r * 2.6, r * 2.6, 'grey', { at: [X - G * 1.9, 0, 0], r: r * 0.6, rough: 0.45 }), s.cyl(r * 0.4, r * 5, 'steel', { seg: 12, at: [X - G * 1.75, 0, r * 2.4], rot: [PI / 2, 0, 0] }), knob(r * 1.1, r * 0.8, 'black', { teeth: 12, at: [X - G * 1.75, 0, r * 4.4], rot: [PI / 2, 0, 0] }));
    // Two fingers with cork, bent around the glass.
    for (const sg of [-1, 1]) { const P = [[X - G * 1.8, 0, sg * r], [X - G * 1.45, 0, sg * G * 0.95]], C = []; for (let i = 0; i <= 5; i++) { const a = PI * 0.82 - (i / 5) * PI * 0.62; P.push([X + Math.cos(a) * (G + k * 1.5), 0, sg * Math.sin(a) * (G + k * 1.5)]); C.push([X + Math.cos(a) * (G + k * 0.55), 0, sg * Math.sin(a) * (G + k * 0.55)]); } parts.push(pipe(P, k * 0.75, 'grey', { seg: 32, rough: 0.4 }), pipe(C, k * 0.6, 'wood', { seg: 24, rough: 0.9, tex: false })); }
  }
  if (hold) { arm.add(...pack(parts)); g.add(arm); }
  g.arm = arm; g.grip = new THREE.Object3D(); g.grip.position.x = X; arm.add(g.grip);
  g.height = (v) => { arm.position.y = v; return g; };
  return g.height(y);
}

// ---------- weighing ----------

/** Digital scale, its panel towards +z. .top is the height of the pan, .screen the dark display (no digits), .load(0–1) presses the pan a little. */
export function balance(s, { w = 1.6, name = s.c.dark ? '#c9cac6' : '#dcdedb' } = {}) {
  const { turn, puck, slab } = bench(s), g = new THREE.Group(), d = w * 1.05, h = w * 0.15, z1 = d / 2, parts = [];
  // Side view of the case: high at the back, sloping to the panel in front.
  const side = s.extrude([[-z1 + w * 0.02, h * 0.18], [z1 - w * 0.02, h * 0.18], [z1 - w * 0.02, h * 0.42], [z1 - w * 0.27, h], [-z1 + w * 0.02, h]], w - w * 0.05, name, { bevel: s.low ? 0 : w * 0.02, rough: 0.42 }); side.rotation.y = -PI / 2; parts.push(side);
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.push(puck(w * 0.045, h * 0.2, 'black', { at: [x * w * 0.4, 0, z * d * 0.4], seg: 20 }));
  const tilt = Math.atan2(h * 0.58, w * 0.25), panel = new THREE.Group(); panel.position.set(0, h * 0.72, z1 - w * 0.135); panel.rotation.x = -PI / 2 + tilt;
  panel.add(slab(w * 0.88, w * 0.17, w * 0.012, w * 0.02, 'grey', { at: [0, 0, w * 0.022], rough: 0.5 }), ...[-0.33, 0.33, 0.24].map((x, i) => puck(w * 0.028, w * 0.012, i ? 'white' : 'orange', { at: [x * w, 0, w * 0.027], rot: [PI / 2, 0, 0], seg: 20, rough: 0.5 })));
  parts.push(panel); g.add(...pack(parts));
  g.screen = slab(w * 0.36, w * 0.1, w * 0.008, w * 0.008, s.c.dark ? '#26302a' : '#33403a', { at: [-w * 0.05, 0, w * 0.03], rough: 0.15, cast: false }); g.screen.material = g.screen.material.clone(); const front = new THREE.Group(); front.position.copy(panel.position); front.rotation.copy(panel.rotation); front.add(g.screen); g.add(front);
  g.pan = packed(turn([[0, 0], [w * 0.05, 0], [w * 0.05, h * 0.2], [w * 0.34, h * 0.2, w * 0.006], [w * 0.36, h * 0.3, w * 0.02], [w * 0.36, h * 0.36, w * 0.004], [w * 0.345, h * 0.36, w * 0.004], [w * 0.335, h * 0.3, w * 0.02], [0, h * 0.3]], 'steel', { rough: 0.24, seg: 64 })); g.pan.position.set(0, h, -w * 0.1); g.add(g.pan);
  g.top = h * 1.3; g.middle = [0, h * 1.3, -w * 0.1]; g.load = (v) => { g.pan.position.y = h - clamp01(v) * h * 0.08; return g; };
  return g;
}

/** Beam balance along x. .tilt(angle): positive = the right side goes down. .left and .right are the pans (add things to them; y = 0 is the floor of the pan). */
export function beamBalance(s, { h = 2.2, l = 2.4, name = 'gold', limit = 0.35 } = {}) {
  const { n, turn, slab } = bench(s), g = new THREE.Group(), y = h * 0.9, a = l / 2, metal = { rough: 0.24 }, beam = new THREE.Group(), hang = h * 0.52, R = l * 0.17;
  g.add(...pack(slab(l * 0.62, l * 0.3, h * 0.055, l * 0.03, 'darkwood', { at: [0, h * 0.0275, 0], rot: [-PI / 2, 0, 0] }), slab(l * 0.5, l * 0.22, h * 0.03, l * 0.025, 'darkwood', { at: [0, h * 0.068, 0], rot: [-PI / 2, 0, 0] }),
    turn([[0, h * 0.08], [l * 0.075, h * 0.08, h * 0.006], [l * 0.07, h * 0.1, h * 0.01], [l * 0.032, h * 0.14, h * 0.03], [l * 0.022, h * 0.2, h * 0.02], [l * 0.03, h * 0.22, h * 0.01], [l * 0.022, h * 0.24, h * 0.02], [l * 0.017, h * 0.8, h * 0.05], [l * 0.028, h * 0.82, h * 0.006], [l * 0.02, h * 0.84, h * 0.01], [l * 0.02, y - l * 0.02], [0, y - l * 0.02]], name, { ...metal, seg: 36 }),
    ...[-1, 1].map((z) => slab(l * 0.05, l * 0.075, l * 0.008, l * 0.015, name, { at: [0, y - l * 0.005, z * l * 0.022], ...metal })),
    // Scale for the pointer.
    s.extrude([[-0.075, -0.012], [0.075, -0.012], [0.06, 0.04], [-0.06, 0.04]].map(([u, v]) => [u * l, v * l + h * 0.36]), l * 0.008, 'bone', { at: [0, 0, l * 0.03] }), ...(s.low ? [] : [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => s.box(l * 0.003, l * (i % 4 ? 0.014 : 0.024), l * 0.003, 'ink', { r: 0, cast: false, at: [i * l * 0.012, h * 0.36 + l * 0.018, l * 0.0355] })))));
  // The beam is a slim open truss with a knife edge in the middle, and a long pointer.
  const top = [], low = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1, q = 1 - Math.abs(u); top.push([u * a, l * (0.008 + 0.034 * q ** 0.8)]); low.unshift([u * a, -l * (0.008 + 0.014 * q)]); }
  const shape = new THREE.Shape([...low.reverse(), ...top.reverse()].map((p) => new THREE.Vector2(...p))); for (const sg of [-1, 1]) for (const [u, w] of [[0.24, 0.15], [0.52, 0.1]]) { const q = 1 - u, hh = l * (0.014 + 0.024 * q) * 0.62, c = sg * u * a, W = w * a; shape.holes.push(new THREE.Path([[c - W, l * 0.006 - hh * 0.4], [c - W, l * 0.006 + hh * (sg > 0 ? 0.62 : 0.4)], [c + W, l * 0.006 + hh * (sg > 0 ? 0.4 : 0.62)], [c + W, l * 0.006 - hh * 0.4]].map((p) => new THREE.Vector2(...p)))); }
  const b = s.low ? 0 : l * 0.002, bar = new THREE.ExtrudeGeometry(shape, { depth: l * 0.014, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); bar.translate(0, 0, -l * 0.007);
  beam.add(...pack(s.mesh(bar, name, metal), s.cyl(l * 0.012, l * 0.075, 'steel', { seg: n(18), rot: [PI / 2, 0, 0] }), s.box(l * 0.006, h * 0.5, l * 0.004, 'steel', { r: 0, at: [0, -h * 0.25, l * 0.03] }), ...[-1, 1].flatMap((sg) => [s.ring(l * 0.014, l * 0.004, 'steel', { seg: n(20), at: [sg * a, -l * 0.004, 0] }), s.cyl(l * 0.009, l * 0.03, name, { seg: 14, at: [sg * (a + l * 0.018), 0, 0], rot: [0, 0, PI / 2] })])));
  beam.position.y = y; g.add(beam); g.beam = beam;
  const bowls = [-1, 1].map((sg) => {
    const p = new THREE.Group(), parts = [turn([[0, -l * 0.022], [R * 0.6, -l * 0.02, R], [R, l * 0.012, l * 0.004], [R * 0.985, l * 0.016, l * 0.003], [R * 0.6, -l * 0.014, R], [0, -l * 0.017]], name, { ...metal, seg: 56 }), s.ring(l * 0.013, l * 0.0035, 'steel', { seg: n(20), at: [0, hang - l * 0.013, 0], rot: [0, PI / 2, 0] })];
    for (let i = 0; i < 3; i++) { const q = (i * TAU) / 3 + 0.5, A = new THREE.Vector3(Math.sin(q) * R * 0.97, l * 0.012, Math.cos(q) * R * 0.97), B = new THREE.Vector3(0, hang - l * 0.026, 0), len = A.distanceTo(B), m = s.cyl(l * 0.0022, len, name, { r: 0, seg: 6 }); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); parts.push(m); if (!s.low) for (let k = 1; k < 14; k++) parts.push(s.ball(l * 0.0042, name, { seg: 6, cast: false, at: A.clone().lerp(B, k / 14).toArray() })); }
    p.add(...pack(parts)); const o = new THREE.Group(); o.add(p); p.position.y = -hang; const load = new THREE.Group(); load.position.y = -hang - l * 0.016; o.add(load); g.add(o); o.side = sg; o.load = load; return o;
  });
  [g.left, g.right] = bowls.map((o) => o.load); g.reach = a; g.panR = R;
  g.tilt = (v) => { const q = Math.max(-limit, Math.min(limit, v)); beam.rotation.z = -q; for (const o of bowls) o.position.set(o.side * a * Math.cos(q), y - o.side * a * Math.sin(q), 0); return g; };
  return g.tilt(0);
}

/** Weight standing at the origin: brass cylinder with a knob, or with a hook (hook: true). .top is its height. */
export function weight(s, { h = 0.6, name = 'gold', hook = false } = {}) {
  const { turn, pipe } = bench(s), r = h * 0.29, b = h * 0.62, body = [[0, h * 0.01], [r * 0.9, h * 0.01], [r * 0.94, 0, h * 0.008], [r, 0, h * 0.02], [r, h * 0.05], [r * 0.985, h * 0.06], [r, h * 0.07], [r, b, h * 0.03]], parts = [];
  if (hook) { const q = h * 0.085; parts.push(turn([...body, [r * 0.25, b, h * 0.02], [r * 0.2, b + h * 0.05, h * 0.01], [0, b + h * 0.05]], name, { rough: 0.24, seg: 48 }), pipe(crook(b, b + h * 0.13, q), h * 0.022, 'steel', { seg: 44 })); }
  else parts.push(turn([...body, [r * 0.42, b + h * 0.02, h * 0.06], [r * 0.32, h * 0.76, h * 0.05], [r * 0.62, h * 0.84, h * 0.06], [r * 0.6, h * 0.985, h * 0.06], [0, h]], name, { rough: 0.24, seg: 48 }));
  const g = packed(parts); g.top = hook ? b + h * 0.35 : h; g.r = r; return g;
}

/** Spring scale hanging from the origin. .set(0–1) pulls the hook (.hook, a place for the load) down. */
export function dynamometer(s, { l = 2, r = l * 0.07, name = 'red' } = {}) {
  const { n, turn, puck, pipe, clear } = bench(s), g = new THREE.Group(), t = r * 0.1, y0 = -l * 0.1, y1 = -l * 0.72, travel = l * 0.3, rod = new THREE.Group();
  const spring = springCoil(s, { l: l * 0.22, r: r * 0.55, turns: 15, wire: r * 0.055, rings: false, max: l * 0.55 }); spring.position.y = y0 - r * 0.2;
  const line = s.c.dark ? '#c5d6da' : '#4c5a60', marks = []; for (let i = 0; i <= 20; i++) { const y = y0 - r * 0.45 - l * 0.22 - (travel * i) / 20; marks.push(s.mesh(turned([[r * 1.01, y - l * 0.0014], [r * 1.01, y + l * 0.0014]], { seg: 6, arc: i % 5 ? 0.45 : 0.85, from: 0.5, caps: false }), line, { cast: false })); }
  g.add(...pack(s.ring(l * 0.035, l * 0.008, 'steel', { seg: n(32), at: [0, -l * 0.035, 0] }), turn([[0, y0 - r * 0.2], [r * 1.12, y0 - r * 0.2, r * 0.05], [r * 1.12, y0 + r * 0.35, r * 0.1], [r * 0.3, y0 + r * 0.5, r * 0.1], [r * 0.25, -l * 0.07], [0, -l * 0.07]], name, { rough: 0.4, seg: 40 }), turn([[r * 0.35, y1 - r * 0.25], [r * 1.1, y1 - r * 0.25, r * 0.08], [r * 1.1, y1 + r * 0.25, r * 0.05], [r * 0.35, y1 + r * 0.25]], name, { rough: 0.4, seg: 40 }), marks), spring);
  const top = -l * 0.22, down = y1 - r * 0.8 - (y0 - r * 0.2 + top); rod.add(...pack(puck(r * 0.82, r * 0.16, name, { at: [0, -r * 0.16, 0], rough: 0.4 }), s.cyl(r * 0.16, -down, 'steel', { seg: n(16), at: [0, down / 2, 0] }), pipe(crook(down, down - r * 0.7, r * 0.75), r * 0.14, 'steel', { seg: 44 })));
  g.add(rod, clear(turned([[r * 0.94, y1], [r, y1], [r, y0], [r * 0.94, y0]], { seg: n(40) }), 'front')); g.hook = new THREE.Object3D(); g.hook.position.set(0, down - r * 2.3, 0); rod.add(g.hook);
  g.set = (v) => { const q = Math.max(0, Math.min(1.05, v)) * travel; spring.stretch(l * 0.22 + q); rod.position.y = spring.position.y - l * 0.22 - q; return g; };
  return g.set(0);
}

// ---------- springs, wheels ----------

/**
 * Coil spring hanging from the origin (down to −y). .stretch(length) is cheap, also in every frame; the wire keeps its
 * length, so a long spring is a thin one. l: length at rest, .end: a place at its lower end, which moves along.
 */
export function springCoil(s, { l = 1.2, r = 0.2, turns = 12, wire: thick = r * 0.09, name = 'steel', rings = true, max = Infinity } = {}) {
  const { n } = bench(s), g = new THREE.Group(), q = rings ? r * 0.4 : 0, per = s.low ? 12 : 32, N = turns * per, P = new Float32Array((N + 1) * 3), own = l - q * 4, whole = Math.hypot(TAU * r * turns, own);
  const lay = (len) => {
    const H = Math.max(thick * turns * 1.6, Math.min(len, max) - q * 4), R = Math.max(r * 0.12, Math.sqrt(Math.max(0, whole * whole - H * H)) / (TAU * turns));
    // The first and the last half turn lead to the middle, where the rings are.
    for (let i = 0; i <= N; i++) { const u = i / N, e = Math.min(1, Math.min(u, 1 - u) * turns * 2), k = R * (rings ? e * e * (3 - 2 * e) : 1), a = u * turns * TAU, v = rings ? u + 0.02 * Math.sin(TAU * u) : u; P[i * 3] = Math.sin(a) * k; P[i * 3 + 1] = -q * 2 - v * H; P[i * 3 + 2] = Math.cos(a) * k; }
    return -q * 4 - H;
  };
  lay(l); const geo = wire(P, thick, s.low ? 5 : 8), mesh = s.mesh(geo, name, { rough: 0.24 }); mesh.frustumCulled = false; g.add(mesh); g.wire = mesh;
  g.end = new THREE.Group(); g.add(g.end);
  if (rings) { const loop = (y) => s.ring(q, thick * 1.05, name, { seg: n(28), at: [0, y, 0], rough: 0.24 }); g.add(loop(-q)); g.end.add(loop(q)); }
  let last = null; g.stretch = (len) => { if (len === last) return g; last = len; g.end.position.y = lay(len); geo.lay(P); return g; };
  return g.stretch(l);
}

/** Pulley around the z axis, axle at the origin; the rope lies at radius r. .turn(angle), .wheel. hook: with a yoke and a hook above. */
export function pulley(s, { r = 0.5, w = r * 0.3, name = 'wood', hook = true } = {}) {
  const { n, turn, puck, slab, pipe } = bench(s), g = new THREE.Group(), R = r * 1.16, parts = [], lie = { rot: [PI / 2, 0, 0] };
  const rim = turn([[r * 0.72, -w / 2], [R, -w / 2, r * 0.03], [R, -w * 0.32, r * 0.03], [r, -w * 0.08, w * 0.2], [r, w * 0.08, w * 0.2], [R, w * 0.32, r * 0.03], [R, w / 2, r * 0.03], [r * 0.72, w / 2], [r * 0.72, -w / 2]], name, { ...lie, seg: 64 }), web = [];
  const disc = new THREE.Shape(); disc.absarc(0, 0, r * 0.75, 0, TAU); const holes = 5; for (let i = 0; i < holes; i++) { const a = (i * TAU) / holes; disc.holes.push(new THREE.Path().absarc(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, r * 0.16, 0, TAU, true)); }
  const m = new THREE.ExtrudeGeometry(disc, { depth: w * 0.4, bevelEnabled: false, curveSegments: n(20) }); m.translate(0, 0, -w * 0.2); web.push(s.mesh(m, name), puck(r * 0.17, w * 1.06, 'gold', { at: [0, 0, -w * 0.53], ...lie, rough: 0.28 }));
  g.wheel = packed(rim, web); g.add(g.wheel);
  parts.push(s.cyl(r * 0.075, w * 1.9, 'steel', { seg: n(20), ...lie }));
  if (hook) {
    const H = R * 1.42; for (const z of [-1, 1]) parts.push(slab(r * 0.26, H + r * 0.26, w * 0.12, r * 0.13, 'steel', { at: [0, H / 2, z * w * 0.72], rough: 0.3 }), puck(r * 0.11, w * 0.1, 'steel', { at: [0, 0, z > 0 ? w * 0.78 : -w * 0.88], ...lie, seg: 6 }));
    parts.push(s.box(r * 0.26, r * 0.14, w * 1.56, 'steel', { at: [0, H + r * 0.06, 0], r: r * 0.04, rough: 0.3 }), pipe(crook(H, H + r * 0.32, r * 0.22), r * 0.05, 'steel', { seg: 44, rough: 0.3 })); g.top = H + r * 0.86; // where the hook hangs
  }
  g.add(...pack(parts)); g.r = r; g.turn = (a) => { g.wheel.rotation.z = a; return g; };
  return g;
}

/**
 * Gear wheel around the z axis, centred. r is the radius where the teeth meet, module the size of a tooth (teeth = 2 r / module;
 * two gears fit if they have the same module and stand r1 + r2 apart). .turn(angle); .drives(other, direction) couples a
 * neighbour (direction: angle from +x to it), which then turns along, tooth in gap.
 */
export function gear(s, { r = 0.8, module = 0.09, w = 0.2, name = 'gold', bore = r * 0.14, spokes = r > 0.45 ? 5 : 0 } = {}) {
  const { n, turn } = bench(s), g = new THREE.Group(), Z = Math.max(6, Math.round((2 * r) / module)), m = (2 * r) / Z, tip = r + m * 0.95, foot = r - m * 1.2, q = new THREE.Shape(), k = s.low ? 1 : 4, step = TAU / Z;
  // Half the angle of a tooth at each radius: a rolled (involute) flank, a little slimmer than its gap.
  const base = r * Math.cos(0.349), inv = (d) => { const c = Math.sqrt(Math.max(0, (d / base) ** 2 - 1)); return c - Math.atan(c); }, half = (d) => PI / (2 * Z) * 0.96 + inv(r) - inv(Math.max(base, d));
  const pt = (d, a) => new THREE.Vector2(Math.cos(a) * d, Math.sin(a) * d), pts = [];
  for (let i = 0; i < Z; i++) { const a = i * step; pts.push(pt(foot, a - half(foot) * 1.12)); for (let j = 0; j <= k; j++) { const d = foot + m * 0.3 + (tip - foot - m * 0.3) * (j / k); pts.push(pt(d, a - half(d))); } for (let j = k; j >= 0; j--) { const d = foot + m * 0.3 + (tip - foot - m * 0.3) * (j / k); pts.push(pt(d, a + half(d))); } pts.push(pt(foot, a + half(foot) * 1.12)); if (!s.low) pts.push(pt(foot, a + step / 2)); }
  q.setFromPoints(pts); q.holes.push(new THREE.Path().absarc(0, 0, bore, 0, TAU, true));
  const r1 = bore * 1.9 + r * 0.06, r2 = foot - Math.max(m * 0.9, r * 0.07);
  if (spokes && r2 > r1 * 1.3) for (let i = 0; i < spokes; i++) { const c = (i * TAU) / spokes, half1 = PI / spokes - (r * 0.07) / r1, half2 = PI / spokes - (r * 0.055) / r2, hole = new THREE.Path(), P = []; for (let j = 0; j <= 10; j++) P.push(pt(r2, c + half2 - (2 * half2 * j) / 10)); for (let j = 0; j <= 6; j++) P.push(pt(r1, c - half1 + (2 * half1 * j) / 6)); hole.setFromPoints(P); q.holes.push(hole); }
  const b = s.low ? 0 : Math.min(w * 0.06, m * 0.06), body = new THREE.ExtrudeGeometry(q, { depth: w - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 1, curveSegments: n(24) }); body.translate(0, 0, -w / 2 + b);
  g.wheel = packed(s.mesh(s.low ? body : THREE.toCreasedNormals(body, 0.45), name, { rough: 0.3 }), turn([[bore, -w * 0.72], [bore * 1.75, -w * 0.72, w * 0.05], [bore * 1.75, w * 0.72, w * 0.05], [bore, w * 0.72], [bore, -w * 0.72]], name, { rot: [PI / 2, 0, 0], seg: 36, rough: 0.3 }));
  g.add(g.wheel); g.r = r; g.teeth = Z; let mates = [];
  g.turn = (a) => { g.angle = g.wheel.rotation.z = a; for (const [o, dir] of mates) { const phase = ((dir - a) * Z) / TAU; o.turn(dir + PI - ((0.5 - phase) * TAU) / o.teeth); } return g; };
  g.drives = (other, dir = 0) => { mates.push([other, dir]); return g.turn(g.angle); };
  return g.turn(0);
}

/** Pendulum bob. line: length of its thread; then the origin is the point where it hangs, else the middle of the ball. .bob is the ball. */
export function pendulumBob(s, { r = 0.25, name = 'gold', line = 0 } = {}) {
  const { turn } = bench(s), g = new THREE.Group(), ball = [], k = s.low ? 9 : 26;
  for (let i = 0; i <= k; i++) { const a = PI * (1 - (0.95 * i) / k); ball.push([i ? Math.sin(a) * r : 0, Math.cos(a) * r]); }
  g.bob = turn([...ball, [r * 0.13, r * 1.05, r * 0.04], [r * 0.11, r * 1.2, r * 0.03], [r * 0.045, r * 1.3, r * 0.03], [0, r * 1.31]], name, { rough: 0.2, seg: 56 });
  if (line) { g.bob.position.y = -line; g.add(s.cyl(r * 0.022, line - r * 1.3, 'ink', { r: 0, seg: 8, at: [0, -(line - r * 1.3) / 2, 0] })); }
  g.add(g.bob); return g;
}
