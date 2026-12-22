// Electricity and magnetism: cells, lamps, coils, magnets, meters, small parts and machines.
import * as THREE from '../../vendor/three.js';
import { PI, TAU, bench, clamp01, pack, packed, turned, wire } from './lab-kit.js';

// ---------- cells and lamps ----------

/** Battery along y, plus end up. */
export function battery(s, { h = 1, r = 0.24, name = s.c.dark ? '#54565a' : 'ink', band = 'copper' } = {}) {
  const { turn } = bench(s), e = r * 0.1;
  return packed(
    turn([[0, h * 0.012], [r * 0.72, h * 0.012], [r * 0.76, 0, e * 0.4], [r * 0.9, 0, e * 0.5], [r * 0.93, h * 0.02], [0, h * 0.02]], 'steel', { rough: 0.3 }),
    turn([[r * 0.8, h * 0.012], [r, h * 0.012, e], [r, h * 0.645]], name, { rough: 0.3 }), turn([[r * 1.002, h * 0.645], [r * 1.002, h * 0.662]], 'white', { rough: 0.35 }),
    // The can is rolled in below the lid.
    turn([[r, h * 0.662], [r, h * 0.9, e], [r * 0.955, h * 0.908, e * 0.6], [r, h * 0.917, e * 0.6], [r, h * 0.942, e], [r * 0.84, h * 0.942, e * 0.4]], band, { rough: 0.3 }),
    turn([[r * 0.86, h * 0.936], [r * 0.5, h * 0.936], [r * 0.5, h * 0.9]], 'black', { rough: 0.7 }),
    turn([[r * 0.52, h * 0.93], [r * 0.52, h * 0.944, e * 0.4], [r * 0.35, h * 0.95, e * 0.3], [r * 0.35, h * 1.01, e], [0, h * 1.012]], 'steel', { rough: 0.24, seg: 40 }));
}

/** Light bulb, screw base at the origin; .light(0–1). */
export function bulb(s, { size = 1, name = 'yellow' } = {}) {
  const { n, turn, pipe, clear } = bench(s), g = new THREE.Group(), pitch = 0.05, rows = [];
  const N = s.low ? 12 : 30; for (let i = 0; i <= N; i++) rows.push([0.135, 0.055 + (0.185 * i) / N]);
  const thread = (x, y, a) => { const on = Math.min(1, Math.max(0, (y - 0.05) / 0.03), Math.max(0, (0.245 - y) / 0.03)); return x > 0.12 ? [x + 0.009 * on * Math.cos((y / pitch) * TAU + a), y] : [x, y]; };
  // A ball of glass that runs smoothly into the neck.
  const env = (k) => { const P = [[0.128 * k, 0.25]], c = 0.71, R = 0.31, a1 = 2.25, x1 = R * Math.sin(a1), y1 = c + R * Math.cos(a1), m = s.low ? 5 : 12; for (let i = 1; i < m; i++) { const u = i / m, v = 1 - u, bx = 0.128 * v ** 3 + 3 * 0.128 * v * v * u + 3 * (x1 - 0.085) * v * u * u + x1 * u ** 3, by = 0.25 * v ** 3 + 3 * 0.35 * v * v * u + 3 * (y1 - 0.105) * v * u * u + y1 * u ** 3; P.push([bx * k, by]); } for (let i = 0; i <= m * 2; i++) { const q = a1 * (1 - i / (m * 2)); P.push([R * k * Math.sin(q), c + R * k * Math.cos(q)]); } return P; };
  const stem = s.low ? [] : [turn([[0.09, 0.27], [0.05, 0.33, 0.03], [0.022, 0.4, 0.05], [0.026, 0.52, 0.02], [0, 0.53]], 'white', { seg: 20, opacity: 0.45, rough: 0.2, cast: false }), ...[-1, 1].map((x) => pipe([[x * 0.02, 0.4, 0], [x * 0.035, 0.52, 0], [x * 0.105, 0.665, 0]], 0.006, 'steel', { seg: 12, cast: false })), ...[-0.35, 0.35].map((x) => pipe([[0, 0.52, 0], [x * 0.12, 0.6, 0.012], [x * 0.2, 0.675, 0]], 0.0035, 'steel', { seg: 8, cast: false }))];
  g.add(...pack(turn([[0.128, 0.03], ...rows, [0.128, 0.262, 0.006], [0.1, 0.262]], 'steel', { seg: 40, bend: thread, rough: 0.28 }), turn([[0.045, -0.018], [0.06, -0.018, 0.01], [0.13, 0.036]], 'black', { seg: 32, rough: 0.35 }), turn([[0, -0.03], [0.05, -0.028, 0.02], [0.05, -0.016]], 'steel', { seg: 24 }), stem));
  // The filament is a fine coil that sags between its supports.
  const pts = [], K = s.low ? 40 : 180; for (let i = 0; i <= K; i++) { const u = i / K, a = u * TAU * 16; pts.push(-0.105 + 0.21 * u, 0.665 + 0.012 * Math.cos(u * TAU * 3) + 0.011 * Math.sin(a), 0.011 * Math.cos(a)); }
  const heat = s.mesh(wire(pts, s.low ? 0.01 : 0.0048, 5), 'grey', { cast: false }); heat.material = heat.material.clone();
  // Light fills the glass: brightest in the middle, paler towards the edge.
  const T = THREE.TSL, shine = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, opacity: 0 }), lit = s.tone(name), face = T.abs(T.dot(T.normalView, T.positionViewDirection));
  shine.color.copy(lit); shine.colorNode = T.mix(T.materialColor, T.vec3(1, 0.99, 0.92), T.pow(face, 3).mul(0.6)); shine.opacityNode = T.materialOpacity.mul(T.mix(0.62, 0.98, face));
  const glow = new THREE.Mesh(turned(env(0.95), { seg: n(48) }), shine); glow.renderOrder = 1;
  g.glass = clear(turned(env(1), { seg: n(56) }), 'front');
  const halo = s.glow('sun', 2.4, { opacity: 0 }); halo.position.y = 0.7;
  g.add(heat, glow, g.glass, halo);
  g.light = (v) => { const k = clamp01(v); shine.opacity = k ** 0.55; glow.visible = k > 0.004; heat.material.emissive.set('#ffb347'); heat.material.emissiveIntensity = k * 2; halo.material.opacity = k * 0.6; halo.visible = k > 0.004; return g; };
  g.light(0);
  g.scale.setScalar(size);
  return g;
}

/** Light-emitting diode: lens above the origin, legs below (the longer one, .plus, is on the right). .light(0–1). */
export function led(s, { size = 1, name = 'red', legs = 1.1 } = {}) {
  const { turn, pipe } = bench(s), g = new THREE.Group();
  const cup = [pipe([[0.09, -legs, 0], [0.09, -0.02, 0], [0.09, 0.2, 0]], 0.022, 'steel', { seg: 16 }), pipe([[-0.09, -legs * 0.82, 0], [-0.09, -0.02, 0], [-0.09, 0.2, 0]], 0.022, 'steel', { seg: 16 }), turn([[0, 0.18], [0.05, 0.2, 0.02], [0.1, 0.36], [0.075, 0.36], [0.04, 0.3], [0, 0.3]], 'steel', { seg: 24, at: [-0.05, 0, 0] }), s.box(0.09, 0.12, 0.05, 'steel', { at: [0.1, 0.27, 0], r: 0.01 }), pipe([[-0.045, 0.31, 0], [0.01, 0.4, 0], [0.09, 0.33, 0]], 0.006, 'gold', { seg: 10, cast: false })];
  g.add(...pack(cup));
  const shape = [[0, 0], [0.31, 0, 0.012], [0.31, 0.07, 0.02], [0.265, 0.075, 0.01], [0.25, 0.72, 0.249], [0, 0.72]], lens = turn(shape, name, { seg: 44, opacity: 0.62, rough: 0.12, side: undefined });
  lens.material = lens.material.clone(); lens.castShadow = true; lens.renderOrder = 1; const seed = s.ball(0.05, 'white', { at: [-0.05, 0.33, 0], seg: 16, plain: true, cast: false }); seed.material = seed.material.clone();
  const halo = s.glow(name, 1.7, { opacity: 0 }); halo.position.y = 0.42; g.lens = lens; g.add(seed, lens, halo); g.plus = [0.09 * size, -legs * size, 0]; g.minus = [-0.09 * size, -legs * 0.82 * size, 0];
  const own = s.tone(name), pale = own.clone().lerp(new THREE.Color('#ffffff'), 0.45);
  g.light = (v) => { const k = clamp01(v); lens.material.emissive.copy(own); lens.material.emissiveIntensity = k * 0.95; lens.material.opacity = 0.55 + 0.35 * k; seed.material.color.lerpColors(s.tone('grey'), pale, k); seed.scale.setScalar(0.5 + k); halo.material.opacity = k * 0.7; halo.visible = k > 0.004; return g; };
  g.scale.setScalar(size);
  return g.light(0);
}

// ---------- magnets ----------

/** Bar magnet along x, centred: north red (+x), south blue. */
export function barMagnet(s, { l = 2, w = 0.45, h = 0.35 } = {}) {
  const e = Math.min(w, h) * 0.13, half = (name, sg) => {
    // One rounded bar, painted in two halves: flatten the far side of each against the middle.
    const m = s.low ? s.box(l, h, w, name) : s.box(l, h, w, name, { r: e, rough: 0.3 }), p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getX(i) * sg < 0) p.setX(i, 0);
    return m;
  };
  return packed(half('red', 1), half('blue', -1));
}

/** Compass lying flat; .point(angle) turns the red end to that heading (radians, 0 = −z, clockwise). */
export function compass(s, { r = 0.5 } = {}) {
  const { n, turn, puck, clear } = bench(s), g = new THREE.Group(), dial = r * 0.13, parts = [];
  parts.push(turn([[0, 0], [r * 0.94, 0, r * 0.04], [r, r * 0.05, r * 0.05], [r, r * 0.2, r * 0.03], [r * 0.955, r * 0.215, r * 0.02], [r * 0.955, r * 0.27, r * 0.03], [r * 0.86, r * 0.27, r * 0.03], [r * 0.84, dial - r * 0.01], [0, dial - r * 0.01]], 'gold', { rough: 0.26, seg: 72 }), s.disc(r * 0.85, 'white', { at: [0, dial, 0] }));
  const mark = (a, d, long, wide, name) => s.box(wide * r, r * 0.004, long * r, name, { r: 0, cast: false, at: [Math.sin(a) * r * d, dial + r * 0.003, -Math.cos(a) * r * d], rot: [0, -a, 0] });
  const every = s.low ? 30 : 10; for (let d = 0; d < 360; d += every) parts.push(mark((d * PI) / 180, d % 30 ? 0.795 : 0.775, d % 30 ? 0.05 : 0.09, d % 30 ? 0.008 : 0.014, 'black'));
  // A wind rose: four long and four short rays, each half light and half dark.
  for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, L = i % 2 ? 0.36 : 0.66, w = i % 2 ? 0.07 : 0.1; for (const sg of [-1, 1]) { const q = [[0, 0], [sg * w * r, w * r], [0, L * r]]; if (sg > 0) q.reverse(); const m = s.extrude(q, r * 0.004, sg > 0 ? '#bfc8c6' : '#dfe3df', { cast: false, rot: [-PI / 2, 0, 0] }); const c = new THREE.Group(); c.rotation.y = -a; c.position.y = dial + r * (i % 2 ? 0.003 : 0.005); c.add(m); parts.push(c); } }
  parts.push(puck(r * 0.028, r * 0.1, 'gold', { at: [0, dial, 0], seg: 14 }), s.ring(r * 0.1, r * 0.02, 'gold', { at: [0, r * 0.12, -r * 1.07], rot: [PI / 2, 0, 0], seg: n(28) }));
  g.add(...pack(parts));
  const needle = new THREE.Group(), half = (name, sg) => { const w = r * 0.11, L = r * 0.74 * sg, y = r * 0.03, P = [[-w, 0, 0], [0, y, 0], [w, 0, 0], [0, 0, -L]], tri = sg > 0 ? [[0, 1, 3], [1, 2, 3], [0, 3, 2]] : [[1, 0, 3], [2, 1, 3], [3, 0, 2]], q = tri.flat().flatMap((i) => P[i]), m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); m.computeVertexNormals(); return s.mesh(m, name, { rough: 0.35 }); };
  needle.position.y = r * 0.225; needle.add(...pack(half('red', 1), half('steel', -1), puck(r * 0.055, r * 0.035, 'gold', { seg: 20 })));
  g.needle = needle; g.add(needle);
  const lens = clear(turned([[r * 0.9, r * 0.265], [r * 0.6, r * 0.29, r * 1.5], [0, r * 0.292]], { seg: n(56) }), 'pane'); g.add(lens);
  g.point = (a) => { needle.rotation.y = -a; return g; };
  return g;
}

/** Wire coil along x, centred; both ends are at the top. leads: length of straight ends that go down on both sides. */
export function coil(s, { turns = 8, r = 0.5, l = 1.4, wire: thick = 0.035, name = 'copper', leads = 0 } = {}) {
  const per = s.low ? 16 : 36, N = Math.round(turns * per), pts = [];
  if (leads) for (let i = 0; i < 6; i++) pts.push(-l / 2, r - leads + (leads * i) / 6, 0);
  for (let i = 0; i <= N; i++) { const a = (i / per) * TAU; pts.push(-l / 2 + (l * i) / N, Math.cos(a) * r, Math.sin(a) * r); }
  if (leads) for (let i = 1; i <= 6; i++) pts.push(l / 2, r - (leads * i) / 6, 0);
  return s.mesh(wire(pts, thick, s.low ? 6 : 10), name, { rough: 0.3 });
}

// ---------- meters ----------

/** Round gauge with a pointer, facing +z; .set(0–1). red: from where the scale is red (null: nowhere). stand: false leaves out the foot; then the origin is the middle. */
export function meter(s, { r = 0.6, name = 'steel', red = 0.8, stand = true, value = 0 } = {}) {
  const { n, turn, puck, screw, clear } = bench(s), g = new THREE.Group(), d = new THREE.Group(), parts = [], z = r * 0.11, A0 = PI * 0.7, at = (v) => A0 - v * A0 * 2, lie = [PI / 2, 0, 0];
  parts.push(turn([[0, -r * 0.2], [r * 0.9, -r * 0.2, r * 0.08], [r * 0.95, r * 0.05], [r, r * 0.07, r * 0.03], [r, r * 0.2, r * 0.05], [r * 0.9, r * 0.23, r * 0.03], [r * 0.87, z], [0, z]], name, { rough: 0.28, seg: 72, rot: lie }), s.disc(r * 0.88, 'white', { at: [0, 0, z + r * 0.004], rot: [0, 0, 0] }));
  const steps = s.low ? 10 : 50; for (let i = 0; i <= steps; i++) { const v = i / steps, big = i % (steps / 10) === 0, a = at(v), L = big ? 0.13 : 0.07, m = s.box(r * (big ? 0.018 : 0.009), r * L, r * 0.006, red !== null && v >= red ? 'red' : 'black', { r: 0, cast: false, at: [-Math.sin(a) * r * (0.78 - L / 2), Math.cos(a) * r * (0.78 - L / 2), z + r * 0.008], rot: [0, 0, a] }); parts.push(m); }
  if (red !== null) { const q = new THREE.RingGeometry(r * 0.79, r * 0.83, n(40), 1, PI / 2 + at(1), (1 - red) * A0 * 2); parts.push(s.mesh(q, 'red', { at: [0, 0, z + r * 0.007], cast: false })); }
  for (const a of [0.8, 2.4, 3.9, 5.5]) parts.push(s.low ? null : screw(r * 0.03, 'steel', { at: [Math.cos(a) * r * 0.945, Math.sin(a) * r * 0.945, r * 0.215], rot: [PI / 2, a, 0] }));
  d.add(...pack(parts));
  const hand = packed(s.extrude([[-r * 0.028, -r * 0.18], [r * 0.028, -r * 0.18], [r * 0.018, 0], [r * 0.006, r * 0.66], [-r * 0.006, r * 0.66], [-r * 0.018, 0]], r * 0.012, 'red', { rough: 0.4 }), puck(r * 0.065, r * 0.045, 'black', { rot: lie, seg: 24 })); hand.position.z = z + r * 0.04;
  d.add(hand, clear(turned([[r * 0.9, r * 0.2], [0, r * 0.215]], { seg: n(48) }).rotateX(PI / 2), 'pane'));
  g.add(d); g.dial = d; g.hand = hand; g.r = r;
  if (stand) { d.position.y = r * 1.24; g.add(...pack(turn([[0, 0], [r * 0.52, 0, r * 0.03], [r * 0.52, r * 0.07, r * 0.03], [r * 0.16, r * 0.13, r * 0.08], [r * 0.12, r * 0.34], [0, r * 0.34]], name, { rough: 0.3, seg: 48 }))); }
  g.set = (v) => { hand.rotation.z = at(Math.max(-0.03, Math.min(1.03, v))); return g; };
  return g.set(value);
}

/** Hand-held multimeter lying in the x-y plane, facing +z, foot at y = 0. .turn(0–1) turns the dial; .screen; .red and .black are the sockets. */
export function multimeter(s, { h = 1.6, name = 'yellow' } = {}) {
  const { turn, puck, slab, knob, soot } = bench(s), g = new THREE.Group(), w = h * 0.5, d = h * 0.17, f = d / 2, cy = h * 0.42, parts = [];
  parts.push(slab(w, h, d, h * 0.07, name, { at: [0, h / 2, 0], rough: 0.55, e: h * 0.03 }), slab(w * 0.86, h * 0.93, d, h * 0.05, soot, { at: [0, h / 2, h * 0.012], rough: 0.5, e: h * 0.012 }));
  parts.push(slab(w * 0.74, h * 0.23, h * 0.03, h * 0.02, 'grey', { at: [0, h * 0.8, f + h * 0.004], rough: 0.5 }));
  for (let i = 0; i < 4; i++) parts.push(puck(h * 0.018, h * 0.012, i ? 'grey' : 'orange', { at: [(i - 1.5) * w * 0.19, h * 0.638, f + h * 0.01], rot: [PI / 2, 0, 0], seg: 18, rough: 0.5 }));
  for (let i = 0; i < 14; i++) { const a = -2.3 + (i * 4.6) / 13; parts.push(s.box(h * 0.006, h * 0.02, h * 0.004, i < 5 ? 'white' : i < 9 ? 'yellow' : 'red', { r: 0, cast: false, at: [Math.sin(a) * h * 0.165, cy + Math.cos(a) * h * 0.165, f + h * 0.013], rot: [0, 0, -a] })); }
  const sock = [-1, 0, 1].map((i) => [i * w * 0.27, h * 0.125, f + h * 0.024]); sock.forEach((p, i) => parts.push(turn([[h * 0.012, 0], [h * 0.03, 0], [h * 0.03, h * 0.014, h * 0.004], [h * 0.016, h * 0.014], [h * 0.016, 0]], i === 2 ? 'red' : i ? 'black' : 'white', { at: [p[0], p[1], f + h * 0.01], rot: [PI / 2, 0, 0], seg: 24 }), s.cyl(h * 0.016, 0.002, 'black', { r: 0, seg: 16, at: [p[0], p[1], f + h * 0.013], rot: [PI / 2, 0, 0], cast: false })));
  g.add(...pack(parts));
  g.dial = packed(knob(h * 0.115, h * 0.03, 'black', { teeth: 26, rot: [PI / 2, 0, 0] }), slab(h * 0.045, h * 0.2, h * 0.04, h * 0.02, 'black', { at: [0, 0, h * 0.04], rough: 0.5 }), s.box(h * 0.01, h * 0.05, h * 0.004, 'white', { r: 0, at: [0, h * 0.068, h * 0.0605], cast: false }));
  g.dial.position.set(0, cy, f + h * 0.01);
  g.screen = s.mesh(new THREE.PlaneGeometry(w * 0.66, h * 0.18), s.c.dark ? '#8fa48c' : '#b9c9b0', { at: [0, h * 0.8, f + h * 0.0205], cast: false, rough: 0.25 }); g.screen.material = g.screen.material.clone();
  g.add(g.dial, g.screen); g.red = sock[2]; g.black = sock[1];
  g.turn = (v) => { g.dial.rotation.z = 2.3 - clamp01(v) * 4.6; return g; };
  return g.turn(0.2);
}

// ---------- small parts ----------

/** Knife switch along x on its base; .close(0–1): 0 open, 1 closed. .ends: the two screws for the wires. */
export function switchKey(s, { l = 1.6, name = 'darkwood', angle = 1.05 } = {}) {
  const { turn, puck, slab, knob } = bench(s), g = new THREE.Group(), h = l * 0.07, w = l * 0.36, x = l * 0.26, y = h + l * 0.13, parts = [slab(l, w, h, l * 0.04, name, { at: [0, h / 2, 0], rot: [-PI / 2, 0, 0], e: h * 0.25 })];
  for (const sg of [-1, 1]) {
    parts.push(slab(l * 0.24, l * 0.13, l * 0.012, l * 0.02, 'copper', { at: [sg * (x + l * 0.06), h + l * 0.006, 0], rot: [-PI / 2, 0, 0] }));
    for (const z of [-1, 1]) parts.push(slab(l * 0.075, l * 0.17, l * 0.013, l * 0.03, 'copper', { at: [sg * x, h + l * 0.085, z * l * 0.03] }));
    parts.push(puck(l * 0.02, l * 0.06, 'gold', { at: [sg * l * 0.42, h, 0], seg: 18 }), knob(l * 0.036, l * 0.032, 'gold', { teeth: 16, at: [sg * l * 0.42, h + l * 0.03, 0] }));
  }
  parts.push(s.cyl(l * 0.013, l * 0.1, 'steel', { seg: 14, at: [-x, y, 0], rot: [PI / 2, 0, 0] })); g.add(...pack(parts));
  g.blade = packed(slab(x * 2 + l * 0.07, l * 0.055, l * 0.022, l * 0.02, 'copper', { at: [x, 0, 0], rough: 0.24 }), turn([[0, 0], [l * 0.02, 0, l * 0.006], [l * 0.026, l * 0.07, l * 0.1], [l * 0.034, l * 0.17, l * 0.03], [0, l * 0.185]], 'black', { rough: 0.4, seg: 28, at: [x * 2 + l * 0.02, 0, 0], rot: [0, 0, -PI / 2 + 0.5] }));
  g.blade.position.set(-x, y, 0); g.add(g.blade); g.ends = [[-l * 0.42, h + l * 0.05, 0], [l * 0.42, h + l * 0.05, 0]];
  g.close = (v) => { g.blade.rotation.z = (1 - clamp01(v)) * angle; return g; };
  return g.close(0);
}

/** Resistor along x, centred, with its colour rings. .ends: the tips of the wires. */
export function resistor(s, { l = 1, r = l * 0.13, bands = ['brown', 'black', 'red', 'gold'], name = 'sand', leads = l * 0.55 } = {}) {
  const { n, turn } = bench(s), at = (y) => r * (0.86 + 0.14 * Math.min(1, Math.max(0, (Math.abs(y) / l - 0.2) / 0.1))), P = [[0, -l / 2], [r * 0.5, -l / 2, r * 0.2], [r, -l * 0.44, r * 0.4], [r, -l * 0.3, r], [r * 0.86, -l * 0.23, r]], body = [...P, ...P.map(([x, y, f]) => [x, -y, f]).reverse()];
  const ring = (y, name) => turn([[at(y) * 1.012, y - l * 0.03], [at(y) * 1.012, y + l * 0.03]], name, { seg: 40, rough: 0.4, cast: false }), spots = [-0.34, -0.15, 0.0, 0.34];
  const inner = packed(turn(body, name, { seg: 40, rough: 0.45, tex: false }), bands.map((b, i) => ring(l * (bands.length === 4 ? spots[i] : -0.34 + (0.68 * i) / Math.max(1, bands.length - 1)), b)), s.cyl(r * 0.16, l + leads * 2, 'steel', { seg: n(14), r: 0 }));
  inner.rotation.z = -PI / 2; const g = s.group(inner); g.ends = [[-l / 2 - leads, 0, 0], [l / 2 + leads, 0, 0]]; return g;
}

// ---------- machines ----------

/** Direct-current motor along x, centred, its case cut open towards the reader. .spin(angle) turns the rotor (.rotor). */
export function motor(s, { l = 1.6, r = 0.6, name = 'steel', cut = true } = {}) {
  const { n, turn, pipe } = bench(s), g = new THREE.Group(), body = new THREE.Group(), rot = new THREE.Group(), t = r * 0.07, arc = cut ? PI * 1.42 : TAU, from = cut ? PI * 0.42 : 0, half = l / 2;
  // Built around the axis y, then laid along x: angle 0 (+z) stays in front, a quarter turn from there is the top.
  body.rotation.z = rot.rotation.z = PI / 2;
  const mag = (col, mid) => turn([[r * 0.68, -l * 0.27], [r - t, -l * 0.27], [r - t, l * 0.27], [r * 0.68, l * 0.27], [r * 0.68, -l * 0.27]], col, { arc: 1.9, from: mid - 0.95, seg: 40, rough: 0.5 });
  body.add(...pack(turn([[r - t, -half * 0.86], [r, -half * 0.86, t * 0.3], [r, half * 0.86, t * 0.3], [r - t, half * 0.86], [r - t, -half * 0.86]], name, { arc, from, seg: 56, steps: 2, rough: 0.34 }),
    mag('red', PI * 0.5), mag('blue', PI * 1.5),
    ...[-1, 1].map((sg) => turn([[r * 0.092, 0], [r, 0, r * 0.05], [r, r * 0.1, r * 0.04], [r * 0.32, r * 0.1, r * 0.03], [r * 0.28, r * 0.24, r * 0.03], [r * 0.092, r * 0.24]], 'grey', { seg: 56, rough: 0.5, at: [0, sg * half * 0.86, 0], rot: [sg < 0 ? PI : 0, 0, 0] })),
    ...[-1, 1].map((sg) => s.box(r * 0.3, r * 0.2, r * 0.2, 'black', { at: [sg * r * 0.34, half * 0.6, 0], r: r * 0.02 })), ...[-1, 1].map((sg) => pipe([[sg * r * 0.5, half * 0.6, 0], [sg * r * 0.62, half * 0.66, 0], [sg * r * 0.62, half * 0.84, 0], [sg * r * 0.62, half * 1.16, 0]], r * 0.03, 'copper', { seg: 20 }))));
  const T = new THREE.Shape(), R = r * 0.63, k = n(10); // three poles like anchors
  for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3, w = 0.86, tip = (q, d) => [Math.cos(q) * d, Math.sin(q) * d], stem = r * 0.085, pt = (x, y) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]; const L = [pt(r * 0.2, -stem), pt(R * 0.74, -stem), tip(a - w * 0.95, R * 0.86)]; for (let j = 0; j <= k; j++) L.push(tip(a - w + (2 * w * j) / k, R)); L.push(tip(a + w * 0.95, R * 0.86), pt(R * 0.74, stem), pt(r * 0.2, stem)); for (const p of L) if (!T.curves.length && !T.currentPoint.lengthSq()) T.moveTo(...p); else T.lineTo(...p); }
  const core = new THREE.ExtrudeGeometry(T, { depth: l * 0.44, bevelEnabled: false }); core.translate(0, 0, -l * 0.22); core.rotateX(-PI / 2); const iron = s.low ? core : THREE.toCreasedNormals(core, 0.5);
  const parts = [s.mesh(iron, 'iron', { rough: 0.45 }), s.cyl(r * 0.09, l * 1.42, 'steel', { seg: n(28), at: [0, -l * 0.1, 0], rough: 0.2 })];
  for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3, c = Math.cos(a), sn = Math.sin(a); for (const q of s.low ? [0.36] : [0.25, 0.31, 0.37, 0.43]) { const wide = r * (0.115 + (q - 0.25) * 0.3), hh = l * 0.24 + r * 0.03, d = r * q, P = [[wide, -hh], [wide, hh], [-wide, hh], [-wide, -hh]].map(([u, y]) => [c * d + sn * u, y, -(sn * d - c * u)]); parts.push(s.tube(P, r * 0.036, 'copper', { closed: true, tension: 0.12, seg: n(36), rough: 0.35 })); } }
  // Commutator: three copper shells with gaps, on which the brushes slide.
  parts.push(s.cyl(r * 0.16, l * 0.16, 'black', { seg: n(28), at: [0, half * 0.6, 0] }), ...[0, 1, 2].map((i) => turn([[r * 0.15, -l * 0.07], [r * 0.19, -l * 0.07], [r * 0.19, l * 0.07], [r * 0.15, l * 0.07], [r * 0.15, -l * 0.07]], 'copper', { arc: TAU / 3 - 0.18, from: (i * TAU) / 3, seg: 20, at: [0, half * 0.6, 0], rough: 0.22 })));
  g.rotor = new THREE.Group(); g.rotor.add(...pack(parts)); rot.add(g.rotor); g.add(body, rot); g.r = r; g.shaft = [l * 0.81, 0, 0];
  g.add(...pack(...[-1, 1].map((sg) => s.box(l * 0.16, r * 0.2, r * 1.3, 'grey', { at: [sg * l * 0.28, -r * 1.02, 0], r: r * 0.04, rough: 0.5 }))));
  g.spin = (a) => { g.rotor.rotation.y = a; return g; };
  return g;
}

/** Transformer: iron core in the x-y plane on its feet, windings around the left (.primary) and right (.secondary) leg. turns: [left, right]. */
export function transformer(s, { h = 1.4, turns = [14, 7], names = ['copper', 'orange'] } = {}) {
  const { slab, screw } = bench(s), g = new THREE.Group(), w = h * 1.12, leg = h * 0.2, d = h * 0.24, y0 = h * 0.07, win = [w - leg * 2, h * 0.93 - leg * 2], cy = y0 + h * 0.93 / 2, sheets = s.low ? 1 : 9, parts = [];
  // The core is a stack of thin sheets.
  for (let i = 0; i < sheets; i++) parts.push(slab(w, h * 0.93, (d / sheets) * (s.low ? 1 : 0.9), h * 0.012, i % 2 ? 'iron' : 'grey', { holes: [[0, 0, win[0], win[1]]], at: [0, cy, -d / 2 + ((i + 0.5) * d) / sheets], e: h * 0.003, seg: 3, rough: 0.5 }));
  for (const x of [-1, 1]) { parts.push(s.box(leg * 0.9, y0, d * 2, 'steel', { at: [x * (w / 2 - leg / 2), y0 / 2, 0], r: y0 * 0.2 })); for (const y of [y0 + leg * 0.5, y0 + h * 0.93 - leg * 0.5]) parts.push(screw(h * 0.032, 'steel', { at: [x * (w / 2 - leg / 2), y, d / 2], rot: [PI / 2, 0.6 * x, 0] })); }
  g.add(...pack(parts)); g.ends = [];
  const wound = [-1, 1].map((sg, k) => {
    const x = sg * (w / 2 - leg / 2), a = leg / 2 + h * 0.035, b = d / 2 + h * 0.035, H = win[1] * 0.84, N = turns[k], th = Math.min(h * 0.026, (H / N) * 0.46), per = s.low ? 12 : 28, pts = [], lead = b + h * 0.2;
    const loop = (q) => { const c = Math.cos(q), z = Math.sin(q), m = (Math.abs(c) ** 5 + Math.abs(z) ** 5) ** -0.2; return [x + c * m * (a + th), z * m * (b + th)]; };
    for (let i = 0; i <= 5; i++) { const [px, pz] = loop(PI / 2); pts.push(px, cy - H / 2 + th, pz + (lead - pz) * (1 - i / 6)); }
    for (let i = 0; i <= N * per; i++) { const u = i / (N * per), [px, pz] = loop(PI / 2 - (i / per) * TAU * sg); pts.push(px, cy - H / 2 + th + u * (H - 2 * th), pz); }
    for (let i = 1; i <= 6; i++) { const [px, pz] = loop(PI / 2); pts.push(px, cy + H / 2 - th, pz + ((lead - pz) * i) / 6); }
    g.ends.push([[x, cy - H / 2 + th, lead], [x, cy + H / 2 - th, lead]]);
    const spool = [slab(leg + h * 0.05, d + h * 0.05, H, h * 0.012, 'bone', { at: [x, cy, 0], rot: [PI / 2, 0, 0], rough: 0.7, e: h * 0.004, seg: 3 }), ...[-1, 1].map((q) => slab(leg + h * 0.16, d + h * 0.16, h * 0.016, h * 0.03, 'bone', { at: [x, cy + q * (H / 2 + h * 0.008), 0], rot: [PI / 2, 0, 0], rough: 0.7, e: h * 0.004, seg: 4 }))];
    return packed(spool, s.mesh(wire(pts, th, s.low ? 5 : 8), names[k], { rough: 0.3 }));
  });
  [g.primary, g.secondary] = wound; g.add(...wound);
  return g;
}

/** Loudspeaker facing +z, centred. .push(−1–1) moves the cone. cutaway: true shows coil and magnet; box: true puts it in a cabinet. */
export function speaker(s, { r = 0.8, name, cutaway = false, box = false } = {}) {
  const { n, turn, slab, screw, soot } = bench(s), g = new THREE.Group(), paper = name || soot, fix = new THREE.Group(), move = new THREE.Group(), opt = cutaway ? { arc: PI * 1.5, from: PI } : {}, S = { ...opt, seg: 64 };
  fix.rotation.x = move.rotation.x = PI / 2;
  const parts = [
    turn([[r * 0.86, -r * 0.05], [r, -r * 0.05, r * 0.015], [r, 0.0, r * 0.015], [r * 0.87, 0], [r * 0.86, -r * 0.05]], 'iron', { ...S, rough: 0.5 }),
    turn([[r * 0.36, -r * 0.5], [r * 0.45, -r * 0.5], [r * 0.9, -r * 0.05], [r * 0.86, -r * 0.05], [r * 0.43, -r * 0.46], [r * 0.36, -r * 0.46], [r * 0.36, -r * 0.5]], 'iron', { ...S, rough: 0.5 }),
    turn([[0, -r * 0.8], [r * 0.5, -r * 0.8, r * 0.03], [r * 0.5, -r * 0.73, r * 0.02], [r * 0.145, -r * 0.73], [r * 0.145, -r * 0.5], [0, -r * 0.5]], 'steel', S), turn([[r * 0.23, -r * 0.725], [r * 0.54, -r * 0.725, r * 0.02], [r * 0.54, -r * 0.575, r * 0.02], [r * 0.23, -r * 0.575], [r * 0.23, -r * 0.725]], 'black', { ...S, rough: 0.6 }), turn([[r * 0.18, -r * 0.57], [r * 0.5, -r * 0.57, r * 0.02], [r * 0.5, -r * 0.5, r * 0.02], [r * 0.18, -r * 0.5], [r * 0.18, -r * 0.57]], 'steel', S),
  ];
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; if (!cutaway || !(Math.sin(a) > 0 && Math.cos(a) < 0)) parts.push(s.low ? null : screw(r * 0.028, 'steel', { at: [Math.sin(a) * r * 0.945, 0, Math.cos(a) * r * 0.945] })); }
  fix.add(...pack(parts));
  move.add(...pack(turn([[r * 0.155, -r * 0.42], [r * 0.165, -r * 0.42], [r * 0.45, -r * 0.24, r * 0.7], [r * 0.7, -r * 0.03], [r * 0.69, -r * 0.03], [r * 0.44, -r * 0.255, r * 0.7], [r * 0.155, -r * 0.44], [r * 0.155, -r * 0.42]], paper, { ...S, rough: 0.8, side: 'double' }),
    turn([[r * 0.21, -r * 0.375], [r * 0.15, -r * 0.3, r * 0.2], [0, -r * 0.27]], paper, { ...S, rough: 0.4, side: 'double', caps: false }),
    turn([[r * 0.155, -r * 0.68], [r * 0.17, -r * 0.68], [r * 0.17, -r * 0.42], [r * 0.155, -r * 0.42], [r * 0.155, -r * 0.68]], 'bone', { ...S, seg: 40 }), ...[0, 1, 2, 3, 4, 5].map((i) => s.low && i % 2 ? null : s.ring(r * 0.172, r * 0.009, 'copper', { arc: opt.arc, seg: n(40), at: [0, -r * (0.65 - i * 0.019), 0], rot: [PI / 2, 0, cutaway ? PI / 2 : 0], cast: false }))));
  // The rubber edge joins the moving cone to the fixed ring, so its inner side travels along.
  const P = []; for (let i = 0; i <= 10; i++) { const q = PI * (i / 10); P.push([r * 0.785 + Math.cos(q) * r * 0.085, Math.sin(q) * r * 0.06 - r * 0.008]); }
  const edge = turn(P, 'black', { ...S, rough: 0.55, side: 'double', caps: false }), p = edge.geometry.attributes.position, own = p.array.slice(), share = new Float32Array(p.count); for (let i = 0; i < p.count; i++) share[i] = clamp01((r * 0.87 - Math.hypot(own[i * 3], own[i * 3 + 2])) / (r * 0.17));
  p.setUsage(THREE.DynamicDrawUsage); fix.add(edge); g.add(fix, move); g.cone = move; g.r = r;
  if (box) { const w = r * 2.5, h = r * 3.3, d = r * 2, y = r * 0.35; g.add(...pack(slab(w, h, r * 0.14, r * 0.08, 'darkwood', { holes: [[0, y, r * 0.9], [0, y - r * 1.5, r * 0.24]], at: [0, -y, -r * 0.075], seg: 20 }), slab(w, h, d - r * 0.14, r * 0.08, 'darkwood', { holes: [[0, 0, w - r * 0.24, h - r * 0.24]], at: [0, -y, -r * 0.14 - (d - r * 0.14) / 2] }), s.box(w - r * 0.1, h - r * 0.1, r * 0.06, 'darkwood', { at: [0, -y, -d + r * 0.04] }), turn([[r * 0.2, -r * 0.5], [r * 0.24, -r * 0.5], [r * 0.27, 0.01, r * 0.02], [r * 0.2, 0], [r * 0.2, -r * 0.5]], 'black', { at: [0, -r * 1.5, 0], rot: [PI / 2, 0, 0], seg: 40 }))); }
  let last = null; g.push = (v) => { const y = Math.max(-1, Math.min(1, v)) * r * 0.07; if (y === last) return g; last = y; move.position.z = y; for (let i = 0; i < share.length; i++) p.array[i * 3 + 1] = own[i * 3 + 1] + share[i] * y; p.needsUpdate = true; return g; };
  return g.push(0);
}

/** Mobile phone, upright on y = 0, screen (.screen, its own material) towards +z. on: 0–1 how bright the screen is. */
export function phone(s, { h = 1.6, name, on = 0.3, screen = 'sky' } = {}) {
  const { puck, slab, soot } = bench(s), g = new THREE.Group(), w = h * 0.48, d = h * 0.054, r = h * 0.068, parts = [], shell = name || soot;
  parts.push(slab(w, h, d, r, 'steel', { at: [0, h / 2, 0], e: d * 0.22, rough: 0.26, seg: 14 }), slab(w * 0.975, h * 0.988, d * 0.96, r * 0.92, shell, { at: [0, h / 2, -d * 0.045], e: d * 0.12, rough: 0.35, seg: 14 }), slab(w * 0.97, h * 0.985, d * 0.2, r * 0.9, 'black', { at: [0, h / 2, d * 0.42], e: d * 0.05, rough: 0.08, seg: 14 }));
  const X = w * 0.27, Y = h * 0.88, back = -d / 2; parts.push(slab(h * 0.17, h * 0.17, d * 0.36, h * 0.045, shell, { at: [X, Y, back - d * 0.1], e: d * 0.12, rough: 0.3, seg: 10 }));
  for (const [x, y] of [[-0.038, 0.038], [-0.038, -0.038], [0.038, 0.0]]) parts.push(puck(h * 0.03, d * 0.24, 'steel', { at: [X + x * h, Y + y * h, back - d * 0.24], rot: [-PI / 2, 0, 0], seg: 28, rough: 0.25 }), puck(h * 0.022, d * 0.27, 'night', { at: [X + x * h, Y + y * h, back - d * 0.24], rot: [-PI / 2, 0, 0], seg: 24, rough: 0.05 }));
  parts.push(slab(d * 0.24, h * 0.075, d * 0.36, d * 0.1, 'steel', { at: [w / 2 + d * 0.03, h * 0.7, 0] }), ...[0.76, 0.67].map((y) => slab(d * 0.24, h * 0.06, d * 0.36, d * 0.1, 'steel', { at: [-w / 2 - d * 0.03, h * y, 0] })));
  g.add(...pack(parts));
  const q = new THREE.Shape(), a = w * 0.465, b = h * 0.478, k = r * 0.72; q.moveTo(-a + k, -b); q.lineTo(a - k, -b); q.absarc(a - k, -b + k, k, -PI / 2, 0); q.absarc(a - k, b - k, k, 0, PI / 2); q.absarc(-a + k, b - k, k, PI / 2, PI); q.absarc(-a + k, -b + k, k, PI, PI * 1.5);
  g.screen = s.mesh(new THREE.ShapeGeometry(q, 10), screen, { at: [0, h / 2, d * 0.522], cast: false, rough: 0.12, glow: 0.001 }); g.screen.material = g.screen.material.clone(); g.screen.material.emissiveIntensity = on;
  g.add(g.screen, s.disc(h * 0.009, 'black', { seg: 16, rot: [0, 0, 0], at: [0, h * 0.955, d * 0.526] })); g.w = w; g.h = h; g.d = d;
  return g;
}
