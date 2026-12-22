// Large structures: crane, bridge, wind turbine, dam. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';
import { baked, clamp, mix, net, skin, smooth, soften } from './places-kit.js';

const PI = Math.PI, TAU = PI * 2;

/** Lattice girder between a and b (points on its middle line): four chords, or three (top one single), with diagonals. */
function lattice(k, a, b, w, h, bays, name, { r = 0.06, tri = false, up = [0, 1, 0] } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), U = new THREE.Vector3(...up), S = new THREE.Vector3().crossVectors(d, U).normalize(); U.crossVectors(S, d).normalize();
  const chords = tri ? [[-1, -1], [1, -1], [0, 1]] : [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (t, c) => A.clone().lerp(B, t).addScaledVector(S, (c[0] * w) / 2).addScaledVector(U, (c[1] * h) / 2).toArray(), n = k.low ? Math.ceil(bays / 2) : bays, o = { rough: 0.5, sides: 4 };
  for (const c of chords) k.rod(at(0, c), at(1, c), r, name, o);
  for (let i = 0; i < n; i++) chords.forEach((c, j) => { const e = chords[(j + 1) % chords.length], [p, q] = i % 2 ? [c, e] : [e, c]; k.rod(at(i / n, p), at((i + 1) / n, q), r * 0.6, name, o); if (!k.low) k.rod(at(i / n, c), at(i / n, e), r * 0.6, name, o); });
  chords.forEach((c, j) => k.rod(at(1, c), at(1, chords[(j + 1) % chords.length]), r * 0.6, name, o));
}

/**
 * Tower crane, h high up to the jib (the jib points to +x). .slew(angle) turns it, .trolley(0–1) runs the hook out,
 * .hoist(y) sets the height of the hook in scene units above the foot; hang things on .hook.
 */
export function crane(s, { h = 4, name = 'yellow' } = {}) {
  const g = new THREE.Group(), H = 40, size = h / H, REACH = 34, top = new THREE.Group(); top.position.y = H;
  g.add(...baked(s, ['crane mast', name], (k) => {
    k.box(6, 1, 6, 'concrete', { at: [0, 0.5, 0], r: 0.1 }); lattice(k, [0, 1, 0], [0, H - 1.4, 0], 2, 2, 19, name, { r: 0.12, up: [0, 0, 1] }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.5, 0.3, 0.5, 'iron', { at: [x, 1.1, z], r: 0.04 });
    if (!k.low) { for (const q of [-0.22, 0.22]) k.rod([q, 1, -0.75], [q, H - 1.5, -0.75], 0.03, 'steel', { sides: 4 }); for (let y = 1.6; y < H - 1.6; y += 0.8) k.rod([-0.22, y, -0.75], [0.22, y, -0.75], 0.02, 'steel', { sides: 3 }); }
    k.cyl(1.35, 0.7, 'iron', { at: [0, H - 1.0, 0], seg: k.low ? 12 : 32, edge: 0.05 });
  }));
  top.add(...baked(s, ['crane top', name], (k) => {
    const o = { rough: 0.5, sides: 6 }; k.cyl(1.3, 0.5, name, { at: [0, -0.4, 0], seg: k.low ? 12 : 32, edge: 0.05, rough: 0.5 }); k.box(2.4, 0.5, 2.2, name, { at: [0, 0.05, 0], r: 0.05, rough: 0.5 });
    lattice(k, [1.1, 0.95, 0], [REACH + 1.5, 0.95, 0], 1.4, 1.5, 24, name, { r: 0.09, tri: true }); lattice(k, [-1.1, 0.75, 0], [-12.5, 0.75, 0], 1.5, 1.0, 9, name, { r: 0.09 });
    // Head of the tower with the stays, ballast, winch, cab.
    for (const x of [-0.9, 0.9]) for (const z of [-0.8, 0.8]) k.rod([x, 0.2, z], [0, 7, z * 0.12], 0.1, name, o); for (const y of [2.2, 4.4]) for (const z of [-1, 1]) k.rod([-0.62, y, z * 0.5], [0.62, y, z * 0.5], 0.06, name, o);
    for (const [x, y] of [[13, 1.75], [26, 1.75], [-11.8, 1.3]]) for (const z of [-0.1, 0.1]) k.rod([0, 7, z], [x, y, z], 0.05, 'steel', o);
    for (let i = 0; i < 4; i++) k.box(0.62, 2.7, 1.5, 'concrete', { at: [-12.2 + i * 0.7, -0.4, 0], r: 0.04, shade: 0.95 + (i % 2) * 0.06 }); k.box(2.2, 0.9, 1.2, 'iron', { at: [-8, 1.3, 0], r: 0.06 }); k.cyl(0.45, 1.1, 'steel', { at: [-6.2, 1.4, 0], rot: [PI / 2, 0, 0], seg: 18 }); k.box(9, 0.06, 1.3, 'grey', { at: [-6.6, 0.28, 0], r: 0 });
    k.prism(soften([[-0.9, -1.3], [0.7, -1.3], [1.15, -0.4], [1.15, 0.85], [-0.9, 0.85]], 0.12, 2), 1.5, 'white', { at: [0.7, 0.35, 1.85], r: 0.05, rough: 0.5 }); const glass = k.tone('glass').lerp(k.tone('night'), 0.7); k.prism([[0.74, -1.0], [1.13, -0.3], [1.19, -0.3], [0.8, -1.05]], 1.25, glass, { at: [0.72, 0.35, 1.85], rough: 0.08 }); k.box(0.05, 1.0, 1.25, glass, { at: [1.86, 0.62, 1.85], r: 0.01, rough: 0.08 }); k.box(1.1, 0.85, 1.54, glass, { at: [1.05, 0.6, 1.85], r: 0.02, rough: 0.08 });
    if (!k.low) for (const z of [-0.65, 0.65]) { k.rod([-2, 1.3 + 0.95, z], [-10.5, 2.25, z], 0.03, 'steel', { sides: 4 }); for (let x = -2; x > -11; x -= 1.7) k.rod([x, 1.25, z], [x, 2.25, z], 0.03, 'steel', { sides: 4 }); }
  }));
  const car = new THREE.Group(); car.add(...baked(s, 'crane trolley', (k) => { k.box(1.6, 0.25, 1.7, 'iron', { r: 0.03 }); for (const x of [-0.6, 0.6]) for (const z of [-0.75, 0.75]) k.cyl(0.2, 0.14, 'steel', { at: [x, 0.2, z], rot: [PI / 2, 0, 0], seg: 14 }); for (const x of [-0.35, 0.35]) k.cyl(0.25, 0.4, 'red', { at: [x, -0.2, 0], rot: [PI / 2, 0, 0], seg: 16 }); }));
  const hook = new THREE.Group(), ropes = [-0.35, 0.35].flatMap((x) => [-0.12, 0.12].map((z) => { const m = s.mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), 'black', { tex: false }); m.userData.at = [x, z]; car.add(m); return m; }));
  hook.add(...baked(s, 'crane hook', (k) => { for (const z of [-0.24, 0.24]) k.prism(soften([[-0.55, 0.2], [0.55, 0.2], [0.35, -0.5], [-0.35, -0.5]], 0.15, 3), 0.08, 'red', { at: [0, 1.35, z], r: 0.02 }); for (const x of [-0.27, 0.27]) k.cyl(0.24, 0.36, 'steel', { at: [x, 1.4, 0], rot: [PI / 2, 0, 0], seg: 18 }); k.cyl(0.12, 0.35, 'steel', { at: [0, 0.75, 0], seg: 12 }); k.pipe([[0, 0.7, 0], [0, 0.45, 0], [0.2, 0.25, 0], [0.12, 0.02, 0], [-0.12, 0.0, 0], [-0.24, 0.16, 0]], 0.085, 'iron', { seg: 24 }); }));
  top.add(car, hook); g.add(top); Object.assign(g, { top, hook, reach: REACH * size });
  let out = 0.6, low = 12; const place = () => { const x = mix(3.5, REACH, out), y = low - H; car.position.set(x, 0.0, 0); hook.position.set(x, y, 0); for (const m of ropes) { const a = -0.2, b = y + 1.5; m.position.set(m.userData.at[0], (a + b) / 2, m.userData.at[1]); m.scale.y = Math.max(0.01, a - b); } };
  g.slew = (a) => { top.rotation.y = a; return g; }; g.trolley = (q) => { out = clamp(q); place(); return g; }; g.hoist = (y) => { low = clamp(y / size, 0.2, H - 3); place(); return g; }; place();
  g.scale.setScalar(size);
  return g;
}

/** Road bridge along x, l long, its road at the height h. kind: 'beam' (on piers) | 'arch' (stone) | 'truss' (steel) | 'suspension'. */
export function bridge(s, { kind = 'beam', l = 6, h = 1.2, w = 1, name } = {}) {
  const g = new THREE.Group();
  g.add(...baked(s, ['bridge', kind, l, h, w, name], (k) => {
    const road = k.tone('grey').lerp(k.tone('black'), 0.6), c = name || (kind === 'arch' ? 'stone' : kind === 'beam' ? 'concrete' : 'red'), t = Math.min(0.16, h * 0.15), stone = { tex: 'stone', texSize: 0.8, rough: 0.9 };
    const deck = (thick, col) => { k.box(l, thick, w, col, { at: [0, h - thick / 2 - 0.012, 0], r: 0.004 }); k.box(l, 0.012, w * 0.8, road, { at: [0, h - 0.006, 0], r: 0, rough: 0.95 }); for (const z of [-1, 1]) k.box(l, 0.03, w * 0.1, 'concrete', { at: [0, h + 0.003, z * w * 0.45], r: 0.004, tex: false }); const m = Math.floor(l / 0.4); if (!k.low) for (let i = 0; i < m; i++) k.box(0.18, 0.002, 0.018, 'white', { at: [(i - (m - 1) / 2) * 0.4, h + 0.001, 0], r: 0, cast: false }); };
    const rail = (y, col = 'steel') => { const n = k.low ? 6 : Math.round(l / 0.16); for (const z of [-1, 1]) { for (const q of [0.05, 0.1, 0.15]) k.rod([-l / 2, y + q, z * w * 0.485], [l / 2, y + q, z * w * 0.485], 0.006, col, { sides: 5 }); for (let i = 0; i <= n; i++) k.box(0.01, 0.15, 0.01, col, { at: [mix(-l / 2 + 0.01, l / 2 - 0.01, i / n), y + 0.075, z * w * 0.485], r: 0 }); } };
    if (kind === 'arch') {
      const n = Math.max(1, Math.round(l / (h * 2.6))), span = l / n, pier = span * 0.09, R = (span - pier * 2) / 2, rise = Math.min(h - t * 1.3, R), m = k.low ? 8 : 24, out = [[-l / 2, 0], [-l / 2, h - 0.012], [l / 2, h - 0.012], [l / 2, 0]];
      for (let i = n - 1; i >= 0; i--) { const x = -l / 2 + (i + 0.5) * span; for (let j = 0; j <= m; j++) { const a = (j / m) * PI; out.push([x + Math.cos(a) * R, Math.sin(a) * rise]); } }
      k.prism(out, w, c, { r: 0.006, crease: 0.3, ...stone });
      for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * span, v = k.low ? 7 : 19; for (let j = 0; j < v; j++) { const a = ((j + 0.5) / v) * PI, key = j === (v - 1) / 2, d = key ? 0.17 : 0.125, L = (PI * (R + rise)) / 2 / v; k.group({ at: [x + Math.cos(a) * (R + d / 2 - 0.004), Math.sin(a) * (rise + d / 2 - 0.004), 0], rot: [0, 0, Math.atan2(Math.sin(a) * R, Math.cos(a) * rise)] }, () => k.box(d, L * 0.97, w + (key ? 0.05 : 0.026), c, { r: 0.006, shade: 1.04 + 0.1 * ((j * 5) % 3) / 2, tex: false, rough: 0.9 })); } if (i) k.prism([[-pier * 1.1, 0], [pier * 1.1, 0], [pier * 0.8, h * 0.45], [0, h * 0.55], [-pier * 0.8, h * 0.45]], w + 0.16, c, { at: [-l / 2 + i * span, 0, 0], r: 0.02, ...stone }); }
      k.box(l, 0.012, w * 0.76, road, { at: [0, h - 0.004, 0], r: 0, rough: 0.95 }); k.box(l + 0.02, 0.05, w + 0.06, c, { at: [0, h - 0.045, 0], r: 0.008, tex: false, rough: 0.9, shade: 1.08 }); for (const z of [-1, 1]) { k.box(l, 0.15, 0.075, c, { at: [0, h + 0.07, z * (w / 2 - 0.035)], r: 0.004, ...stone }); k.box(l + 0.01, 0.03, 0.105, c, { at: [0, h + 0.155, z * (w / 2 - 0.035)], r: 0.008, tex: false, rough: 0.9, shade: 1.08 }); }
      return;
    }
    for (const x of [-1, 1]) k.prism([[x * l / 2, 0], [x * (l / 2 - 0.18), 0], [x * (l / 2 - 0.1), h - t * 1.6], [x * l / 2, h - t * 1.6]], w * 1.06, 'concrete', { r: 0.01 });
    if (kind === 'beam') {
      deck(t * 0.5, c); for (const z of [-0.3, 0, 0.3]) for (const [y, a, b] of [[h - t * 0.95, 0.05, t * 0.95], [h - t * 1.42, 0.12, t * 0.16]]) k.box(l - 0.1, b, a * w, c, { at: [0, y, z * w], r: 0.004, tex: false, rough: 0.9 });
      const n = Math.max(1, Math.round(l / 2) - 1); for (let i = 0; i < n; i++) { const x = ((i + 1) / (n + 1) - 0.5) * l, y = h - t * 1.5; k.box(0.2, 0.14, w * 0.94, c, { at: [x, y - 0.09, 0], r: 0.012 }); for (const z of [-0.26, 0.26]) { k.cyl(0.075, y - 0.16, c, { at: [x, (y - 0.16) / 2, z * w], seg: k.low ? 10 : 24 }); k.box(0.1, 0.02, 0.1, 'black', { at: [x, y - 0.01, z * w * 1.1], r: 0 }); } k.box(0.36, 0.07, w * 0.86, c, { at: [x, 0.035, 0], r: 0.01 }); }
      rail(h);
    } else if (kind === 'truss') {
      deck(t * 0.45, 'iron'); const n = Math.max(4, Math.round(l / (h * 0.75)) & ~1), H = Math.min(0.9, l / 7), r = 0.028, o = { rough: 0.5 };
      for (const z of [-1, 1]) { const Z = z * (w / 2 + 0.03), y0 = h - 0.05, X = (i) => mix(-l / 2 + 0.05, l / 2 - 0.05, i / n), bar = (a, b, q = r) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.box(L, q * 1.6, q * 1.3, c, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Z], rot: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])], r: 0.004, ...o }); }; bar([X(0), y0], [X(n), y0], r * 1.4); bar([X(1), y0 + H], [X(n - 1), y0 + H], r * 1.4); bar([X(0), y0], [X(1), y0 + H], r * 1.4); bar([X(n), y0], [X(n - 1), y0 + H], r * 1.4); for (let i = 1; i < n; i++) { bar([X(i), y0], [X(i), y0 + H]); if (i < n - 1) (i < n / 2 ? bar([X(i), y0 + H], [X(i + 1), y0]) : bar([X(i), y0], [X(i + 1), y0 + H])); for (const y of [y0, y0 + H]) k.box(0.1, 0.09, r * 1.7, c, { at: [X(i), y, Z], r: 0.006, shade: 0.93, ...o }); } }
      for (let i = 1; i < n; i++) { const x = mix(-l / 2 + 0.05, l / 2 - 0.05, i / n); k.box(0.03, 0.04, w + 0.06, c, { at: [x, h - 0.05 + H, 0], r: 0, ...o }); k.box(0.04, 0.06, w, 'iron', { at: [x, h - t * 0.7, 0], r: 0 }); if (!k.low && i < n - 1) { const x2 = mix(-l / 2 + 0.05, l / 2 - 0.05, (i + 1) / n); for (const q of [-1, 1]) k.rod([x, h - 0.05 + H, q * w / 2], [x2, h - 0.05 + H, -q * w / 2], 0.009, c, { sides: 4 }); } }
    } else {
      deck(t * 0.7, c); const X = l * 0.29, H = l * 0.2, sag = (x) => (Math.abs(x) <= X ? 0.09 + (H - 0.09) * (x / X) ** 2 : H * ((l / 2 - Math.abs(x)) / (l / 2 - X)) ** 1.25 + 0.02);
      for (const x of [-X, X]) { for (const z of [-1, 1]) k.prism([[-0.075, 0], [0.075, 0], [0.05, h + H + 0.05], [-0.05, h + H + 0.05]], 0.09, c, { at: [x, 0, z * (w / 2 + 0.07)], r: 0.01, rough: 0.5 }); for (const y of [h - t, h + H * 0.45, h + H * 0.92]) k.box(0.08, 0.09, w + 0.1, c, { at: [x, y, 0], r: 0.008, rough: 0.5 }); k.box(0.45, 0.12, w * 1.4, 'concrete', { at: [x, 0.06, 0], r: 0.02 }); }
      const n = k.low ? 20 : 60; for (const z of [-1, 1]) { k.pipe(Array.from({ length: n + 1 }, (_, i) => { const x = mix(-l / 2, l / 2, i / n); return [x, h + sag(x), z * (w / 2 + 0.07)]; }), 0.017, 'iron', { seg: n * 2, sides: 7 }); for (let i = 1; i < n; i++) { const x = mix(-l / 2, l / 2, i / n); if (Math.abs(Math.abs(x) - X) > 0.06) k.rod([x, h - 0.02, z * (w / 2 + 0.05)], [x, h + sag(x), z * (w / 2 + 0.07)], 0.0035, 'steel', { sides: 3 }); } }
      rail(h);
    }
  }));
  return g;
}

/** Wind turbine facing +z; h: height of the hub. .spin(angle) turns the rotor, .pitch(angle) the blades about their length, .yaw(angle) the head. */
export function windTurbine(s, { h = 4, name = 'white' } = {}) {
  const g = new THREE.Group(), head = new THREE.Group(), rotor = new THREE.Group(), R = 0.6, gloss = { rough: 0.4 };
  g.add(...baked(s, ['turbine tower', name], (k) => {
    const seg = k.low ? 14 : 40; k.cyl(0.11, 0.024, 'concrete', { at: [0, 0.012, 0], seg }); k.turn([[0.046, 0.024], [0.05, 0.024], [0.05, 0.03], [0.044, 0.032], [0.04, 0.3], [0.026, 0.968]], name, { seg, crease: 0.9, ...gloss });
    if (!k.low) { for (const y of [0.3, 0.62]) k.turn([[mix(0.04, 0.026, (y - 0.3) / 0.668), y - 0.001], [mix(0.041, 0.027, (y - 0.3) / 0.668), y], [mix(0.04, 0.026, (y - 0.3) / 0.668), y + 0.001]], 'grey', { seg }); k.box(0.024, 0.055, 0.006, 'grey', { at: [0, 0.07, 0.0425], r: 0.002 }); k.box(0.028, 0.026, 0.026, 'iron', { at: [0, 0.03, 0.058], r: 0.002 }); }
  }));
  head.position.y = 0.985; head.add(...baked(s, ['turbine head', name], (k) => {
    k.skin(k.low ? 8 : 24, k.low ? 12 : 28, (u, v) => { const z = mix(0.068, -0.155, u), a = v * TAU, e = Math.max(0, 1 - Math.abs(2 * u - 1) ** 7) ** 0.4, q = (Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4) ** -0.25; return [Math.cos(a) * 0.036 * q * e, 0.012 + Math.sin(a) * 0.038 * q * e, z]; }, name, { wrap: true, turn: true, ...gloss });
    k.cyl(0.027, 0.03, name, { at: [0, -0.025, 0], seg: 24, ...gloss }); k.rod([0, 0.045, -0.12], [0, 0.085, -0.12], 0.002, 'steel'); k.rod([-0.014, 0.083, -0.12], [0.014, 0.083, -0.12], 0.0015, 'steel'); k.box(0.012, 0.012, 0.012, 'red', { at: [0, 0.055, -0.09], r: 0.003, rough: 0.2 }); if (!k.low) for (const x of [-1, 1]) for (let i = 0; i < 5; i++) k.box(0.002, 0.003, 0.05, 'grey', { at: [x * 0.0362, 0.0 + i * 0.007, -0.09], r: 0 });
  }));
  rotor.position.set(0, 0.012, 0.09); rotor.add(...baked(s, ['turbine hub', name], (k) => { k.turn([[0, 0.055], [0.018, 0.048], [0.032, 0.03], [0.038, 0.005], [0.038, -0.022], [0, -0.022]].reverse(), name, { rot: [PI / 2, 0, 0], seg: k.low ? 14 : 32, crease: 1, ...gloss }); }));
  // Blade: round at the root, then a wide twisted wing section that gets thin; bent a little towards the wind.
  const blades = [0, 1, 2].map((i) => { const arm = new THREE.Group(), b = new THREE.Group(); arm.rotation.z = (i * TAU) / 3; b.position.y = 0.028; b.add(...baked(s, ['turbine blade', name], (k) => {
    const n = k.low ? 8 : 26, m = k.low ? 8 : 20, at = (u, v) => { const y = u * R, root = 1 - smooth(0.02, 0.2, u), chord = mix(mix(0.055, 0.013, ((u - 0.2) / 0.8) ** 0.85 || 0), 0.03, u < 0.2 ? root : 0) * (u > 0.97 ? Math.sqrt(Math.max(0.02, 1 - ((u - 0.97) / 0.03) ** 2)) : 1), a = v * TAU, c = (1 - Math.cos(a)) / 2, f = (Math.sin(a) >= 0 ? 1 : -1) * 0.6 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4) * mix(2.2, 1.1, smooth(0.15, 0.6, u)), x0 = (0.3 - c) * chord, z0 = f * chord, rx = Math.cos(a) * 0.015, rz = Math.sin(a) * 0.015, x = mix(x0, rx, root), z = mix(z0, rz, root), tw = mix(0.38, 0.03, Math.min(1, u * 1.5)); return [x * Math.cos(tw) - z * Math.sin(tw), y, x * Math.sin(tw) + z * Math.cos(tw) + 0.03 * u * u]; };
    const S = net(n, m, (u, v) => at(Number.isFinite(u) ? Math.max(u, 0) : 0, v), { wrap: true }); const tip = Math.round(n * 0.9); k.put(S.piece(0, tip), name, gloss); k.put(S.piece(tip, n), name === 'white' ? 'red' : name, gloss); k.skin(m, 1, (u, v) => { const p = at(1, u), q = at(1, 0.5); return v ? q : p; }, name === 'white' ? 'red' : name, { side: 'double', ...gloss });
  })); arm.add(b); rotor.add(arm); return b; });
  head.add(rotor); g.add(head); Object.assign(g, { rotor, head, blades, spin(a) { rotor.rotation.z = -a; return g; }, pitch(a) { blades.forEach((b) => { b.rotation.y = a; }); return g; }, yaw(a) { head.rotation.y = a; return g; } });
  g.scale.setScalar(h / 1); return g;
}

/**
 * Block model of a concrete dam: the lake lies at −x, the river leaves at +x; the front (+z) is cut open and shows the
 * pressure pipe, the turbine and the generator. h: height of the wall, w: width along z. .level(0–1) sets the lake,
 * .spin(angle) turns the turbine; .pipe: points along the way of the water (scene units), for moving drops.
 */
export function dam(s, { h = 2, w = 2.4, lake = 2.4, water = true, level = 0.85 } = {}) {
  const g = new THREE.Group(), H = 2, W = (w / h) * H, L = (lake / h) * H, size = h / H, Z = W / 2, foot = 1.55, way = [[-0.28, 0.98, 0], [0.12, 0.95, 0], [0.5, 0.66, 0], [0.98, 0.3, 0], [1.4, 0.2, 0], [1.98, 0.2, 0]].map(([x, y]) => [x, y, Z]);
  g.add(...baked(s, ['dam', W, L], (k) => {
    const rock = { tex: 'rock', texSize: 1.4, rough: 0.95 };
    k.prism([[-L - 0.2, -0.55], [3.4, -0.55], [3.4, -0.02], [2.5, -0.05], [2.35, 0.0], [foot, 0.0], [foot, -0.16], [-0.2, -0.16], [-0.2, 0.0], [-L * 0.5, 0.05], [-L - 0.2, 0.22]], W, 'rock', { r: 0.01, crease: 0.2, ...rock });
    // The wall is thick below, because the push of the water grows with depth. The pipe is a gap in its cut face.
    const face = (y) => (y > 1.62 ? 0.17 : mix(foot, 0.17, (y + 0.16) / 1.78)), pr = 0.075;
    k.group({ at: [0, 0, -0.06] }, () => k.prism(soften([[-0.2, -0.16], [foot, -0.16], [foot, 0.0], [0.17, 1.62], [0.17, H], [-0.2, H]], [0, 0, 0, 0.25, 0, 0], k.low ? 3 : 8), W - 0.12, 'concrete', { r: 0.006, crease: 0.4, rough: 0.92 }));
    // Front slab, 0.12 thick, with the channel of the pipe left out: above and below it.
    const path = Array.from({ length: k.low ? 9 : 25 }, (_, i) => { const c = new THREE.CatmullRomCurve3(way.slice(0, 5).map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4), t = i / ((k.low ? 9 : 25) - 1), p = c.getPoint(t), d = c.getTangent(t); return { p, n: [-d.y, d.x] }; }), wide = (i) => pr + 0.05 * smooth(3, 0, i);
    const upper = path.filter((q) => q.p.x > -0.2 && q.p.x < face(q.p.y)).map((q, i) => [q.p.x + q.n[0] * wide(i), q.p.y + q.n[1] * wide(i)]), lower = path.filter((q) => q.p.x > -0.2 && q.p.x < face(q.p.y)).map((q, i) => [q.p.x - q.n[0] * wide(i), q.p.y - q.n[1] * wide(i)]);
    const cutTone = k.tone('concrete').lerp(k.tone('white'), 0.25), end = upper.at(-1), endL = lower.at(-1);
    k.prism([[-0.2, upper[0][1]], ...upper, [face(end[1]), end[1]], [0.17, 1.62], [0.17, H], [-0.2, H]], 0.12, cutTone, { at: [0, 0, Z - 0.06], tex: 'concrete', rough: 0.92 }); k.prism([[-0.2, lower[0][1]], ...lower, [face(endL[1]), endL[1]], [foot, 0], [foot, -0.16], [-0.2, -0.16]], 0.12, cutTone, { at: [0, 0, Z - 0.06], tex: 'concrete', rough: 0.92 });
    // Steel lining and the open pipe that runs on to the power house: half shells, open to the front.
    k.put(skin(k.low ? 12 : 50, k.low ? 5 : 12, (u, v) => { const c = new THREE.CatmullRomCurve3(way.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4), p = c.getPoint(u * 0.93), d = c.getTangent(u * 0.93), a = PI / 2 + v * PI, r = pr + 0.05 * smooth(0.1, 0, u); return [p.x - d.y * Math.sin(a) * r, p.y + d.x * Math.sin(a) * r, Z + Math.cos(a) * r]; }), 'steel', { side: 'double' });
    // Crest road with railing, gates over the spillway, gate house and trash rack at the intake, joints in the wall.
    k.box(0.42, 0.04, W, 'concrete', { at: [-0.01, H + 0.02, 0], r: 0.008, tex: false, rough: 0.9 }); const n = k.low ? 4 : Math.round(W / 0.14); for (const x of [-0.2, 0.18]) { for (const y of [0.06, 0.12]) k.rod([x, H + 0.04 + y, -Z], [x, H + 0.04 + y, Z], 0.005, 'steel', { sides: 4 }); for (let i = 0; i <= n; i++) k.rod([x, H + 0.04, mix(-Z + 0.01, Z - 0.01, i / n)], [x, H + 0.16, mix(-Z + 0.01, Z - 0.01, i / n)], 0.005, 'steel', { sides: 4 }); }
    k.box(0.26, 0.24, 0.3, 'white', { at: [-0.05, H + 0.16, Z - 0.22], r: 0.01, rough: 0.6 }); k.box(0.3, 0.03, 0.34, 'iron', { at: [-0.05, H + 0.295, Z - 0.22], r: 0.005 }); k.rod([-0.235, 1.15, Z - 0.02], [-0.235, H + 0.1, Z - 0.02], 0.012, 'steel'); k.box(0.02, 0.32, 0.03, 'orange', { at: [-0.235, 1.32, Z - 0.02], r: 0.003 }); for (let i = 0; i < 5; i++) k.rod([-0.25, 0.84, Z - 0.02 - i * 0.03], [-0.25, 1.12, Z - 0.02 - i * 0.03], 0.004, 'black', { sides: 4 });
    if (!k.low) for (const z of [-0.6, -0.2, 0.2]) { const N = 14; k.pipe(Array.from({ length: N }, (_, i) => { const y = mix(0.02, H - 0.02, i / (N - 1)); return [face(y) + (y > 1.55 && y < 1.7 ? 0.004 : 0.002), y, z * Z]; }), 0.004, 'grey', { seg: 40, sides: 4, tension: 0.1, cast: false }); }
    // Power house: cut open, with the generator over the turbine.
    k.box(0.9, 0.04, W * 0.5, 'concrete', { at: [2.0, 0.02, Z - W * 0.25], r: 0.004 }); k.box(0.9, 0.6, 0.03, 'white', { at: [2.0, 0.32, Z - W * 0.5], r: 0.004, rough: 0.7 }); for (const x of [1.56, 2.44]) k.box(0.03, 0.6, W * 0.5, 'white', { at: [x, 0.32, Z - W * 0.25], r: 0.004, rough: 0.7 }); k.box(1.0, 0.045, W * 0.5 + 0.05, 'iron', { at: [2.0, 0.64, Z - W * 0.25 - 0.02], r: 0.006 }); for (let i = 0; i < 3; i++) k.box(0.006, 0.16, 0.12, k.tone('glass').lerp(k.tone('night'), 0.6), { at: [2.456, 0.42, Z - 0.2 - i * 0.24 * W / 2.4], r: 0, rough: 0.1 });
    k.cyl(0.15, 0.17, 'accent', { at: [2.0, 0.49, Z - 0.17], seg: k.low ? 14 : 36, rough: 0.4 }); for (let i = 0; i < (k.low ? 6 : 16); i++) { const a = (i / (k.low ? 6 : 16)) * TAU; k.box(0.012, 0.13, 0.01, 'accent', { at: [2.0 + Math.sin(a) * 0.152, 0.49, Z - 0.17 + Math.cos(a) * 0.152], rot: [0, a, 0], r: 0, shade: 0.8 }); } k.cyl(0.05, 0.04, 'iron', { at: [2.0, 0.59, Z - 0.17], seg: 18 }); k.turn([[0.11, 0.09], [0.145, 0.1], [0.165, 0.14], [0.165, 0.2], [0.145, 0.24], [0.11, 0.25]], 'steel', { at: [2.0, 0.02, Z - 0.17], seg: k.low ? 14 : 36, arc: PI, from: PI / 2, side: 'double' });
    // Transformer and the line that leaves.
    k.box(0.2, 0.16, 0.16, 'grey', { at: [1.95, 0.08, -Z * 0.45], r: 0.01 }); for (const q of [-0.05, 0, 0.05]) k.cyl(0.012, 0.09, 'brown', { at: [1.95 + q, 0.2, -Z * 0.45], seg: 8 });
  }));
  const wheel = new THREE.Group(); wheel.position.set(2.0, 0.19, Z - 0.17); wheel.add(...baked(s, 'dam turbine', (k) => { k.rod([0, -0.02, 0], [0, 0.26, 0], 0.016, 'steel', { sides: 12 }); k.turn([[0, -0.07], [0.03, -0.05], [0.045, 0.02], [0.045, 0.05], [0, 0.06]], 'gold', { seg: 18, crease: 1 }); for (let i = 0; i < (k.low ? 6 : 12); i++) k.group({ rot: [0, (i / (k.low ? 6 : 12)) * TAU, 0] }, () => k.skin(4, 3, (u, v) => { const r = mix(0.035, 0.105, u), a = (v - 0.5) * 0.5 + u * 0.35; return [Math.cos(a) * r, (0.5 - v) * 0.09, Math.sin(a) * r]; }, 'gold', { side: 'double' })); })); g.add(wheel);
  g.spin = (a) => { wheel.rotation.y = a; return g; }; g.pipe = way.map((p) => p.map((q) => q * size));
  if (water) {
    // The lake is one block with its bottom on the rock; tail water below the power house.
    const geometry = new THREE.BoxGeometry(L, 1, W - 0.012), body = s.mesh(geometry, 'water', { opacity: 0.72, cast: false }), tail = s.mesh(new THREE.BoxGeometry(0.93, 0.09, W - 0.012), 'water', { opacity: 0.72, cast: false, at: [2.93, 0.02, 0] }); g.add(body, tail); body.position.x = -0.2 - L / 2 - 0.002; g.water = body;
    g.level = (q) => { const y = mix(0.3, 1.9, clamp(q)), b = 0.0; g.surface = y * size; body.scale.y = y - b; body.position.y = (y + b) / 2; return g; }; g.level(level);
  } else g.level = () => g;
  g.scale.setScalar(size);
  return g;
}
