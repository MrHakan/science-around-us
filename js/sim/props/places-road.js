// Cars, lorries, trains, bicycles and the road. Part of the shared models: see ../props.js.
// Vehicles point along +x with their wheels on y = 0.
import * as THREE from '../../vendor/three.js';
import { baked, curve, mix, model, net, skin, smooth, soften, wheel } from './places-kit.js';

const PI = Math.PI;
const darkGlass = (k) => k.tone('glass').lerp(k.tone('night'), 0.85);

/** Turns the wheels (rolling without slipping) for a drive of d scene units. */
const roller = (g, wheels, r, size) => (d) => { for (const w of wheels) w.rotation.z -= d / (r * size()); return g; };

// ---------- car ----------

/** The skin of a hatchback, half of it: stations along the car, rows from the sill over the window to the roof. */
function carShell(low) {
  const AX = 0.58, RA = 0.216, CY = 0.19, SILL = 0.155;
  const roof = curve([[-0.95, 0.44], [-0.9, 0.475], [-0.865, 0.545], [-0.77, 0.725], [-0.68, 0.768], [-0.4, 0.795], [-0.1, 0.803], [0.06, 0.785], [0.16, 0.745], [0.44, 0.565], [0.52, 0.548], [0.7, 0.522], [0.82, 0.488], [0.9, 0.44], [0.95, 0.4]]);
  const belt = curve([[-0.95, 0.44], [-0.86, 0.52], [-0.7, 0.553], [-0.3, 0.54], [0.1, 0.525], [0.42, 0.51], [0.7, 0.48], [0.85, 0.44], [0.95, 0.4]]);
  const side = curve([[-0.95, 0.35], [-0.86, 0.383], [-0.6, 0.402], [0, 0.402], [0.6, 0.402], [0.8, 0.39], [0.9, 0.365], [0.95, 0.34]]);
  const edge = curve([[-0.95, 0.3], [-0.86, 0.315], [-0.76, 0.268], [-0.6, 0.288], [-0.2, 0.3], [0.08, 0.292], [0.42, 0.335], [0.7, 0.325], [0.95, 0.27]]);
  const under = curve([[-0.95, 0.21], [-0.82, 0.18], [-0.7, SILL], [0.7, SILL], [0.82, 0.17], [0.95, 0.2]]);
  const cuts = [-0.865, -0.765, -0.66, -0.6, -0.13, -0.05, 0.12, 0.38, 0.44], cols = [];
  const cap = low ? 3 : 7, C = 0.355;
  for (let i = 0; i < cap; i++) { const a = (i / cap) * (PI / 2); cols.push({ x: -0.88 - 0.065 * Math.cos(a), k: Math.sin(a) ** 0.62 }); }
  const xs = new Set(low ? [-0.88, -0.3, 0.2, 0.88] : [-0.88, -0.83, -0.71, -0.4, -0.3, -0.2, 0.03, 0.07, 0.17, 0.22, 0.28, 0.5, 0.82, 0.85, 0.88]); cuts.forEach((x) => xs.add(x));
  const body = [...xs].filter((x) => Math.abs(Math.abs(x) - AX) > RA + 0.001).map((x) => ({ x, k: 1 }));
  const n = low ? 6 : 16; for (const cx of [-AX, AX]) for (let i = 0; i <= n; i++) { const a = PI - (i / n) * PI; body.push({ x: cx + Math.cos(a) * RA, k: 1, arch: [cx, a] }); }
  // Window and seam edges that fall over an arch: bend the nearest arch column to them.
  for (const x of cuts) if (body.every((q) => Math.abs(q.x - x) > 1e-4)) { const q = body.filter((z) => z.arch).reduce((a, b) => (Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b)); q.top = x; }
  body.sort((a, b) => a.x - b.x); cols.push(...body);
  for (let i = cap - 1; i >= 0; i--) { const a = (i / cap) * (PI / 2); cols.push({ x: 0.88 + 0.065 * Math.cos(a), k: Math.sin(a) ** 0.62 }); }
  // Rows: 0 lip, 1 cladding, 2–5 door, 6 foot of the window, 8 its top, 9 roof edge, 13 middle of the roof.
  const ROWS = 13, at = (u, v, i, j) => {
    const c = cols[i], inArch = c.arch && Math.sin(c.arch[1]) * RA > 0.001, X = c.x, up = c.top ?? X, x = mix(X, up, smooth(2, 6, j));
    const lo = inArch ? CY + RA * Math.sin(c.arch[1]) : under(X), y5 = belt(x), top = roof(x), rim = top - 0.02 - 0.012 * smooth(0.5, 0.2, Math.abs(x)), ws = side(x), we = Math.min(edge(x), ws - 0.03);
    const wide = (y) => ws - 0.05 * smooth(0.3, 0.1, y) - 0.012 * smooth(0.4, 0.55, y) - 0.007 * smooth(0.42, 0.34, y) * smooth(0.25, 0.3, y);
    let y, z, px = x;
    if (j === 0) { y = lo; z = wide(y) - 0.012; } else if (j === 1) { if (inArch) { const a = c.arch[1]; y = CY + (RA + 0.026) * Math.sin(a); px = c.arch[0] + (RA + 0.026) * Math.cos(a); } else { y = lo + 0.045; if (c.arch) px = c.arch[0] + (RA + 0.026) * Math.cos(c.arch[1]); } z = wide(y) + 0.004; }
    else if (j <= 5) { const base = inArch ? CY + (RA + 0.03) * Math.sin(c.arch[1]) : lo + 0.049, t = [0, 0.3, 0.62, 1][j - 2], q = y5 - 0.012; y = mix(Math.min(base, q - 0.02), q, t); z = wide(y); if (c.arch) px = mix(c.arch[0] + (RA + 0.03) * Math.cos(c.arch[1]), up, t); }
    else if (j <= 8) { const t = (j - 6) / 2, y6 = Math.min(y5 + 0.004, rim - 0.004), z6 = ws - 0.036; y = mix(y6, Math.max(rim, y6), t); z = mix(z6, we + 0.012, t) + 0.006 * Math.sin(t * PI); }
    else if (j === 9) { y = Math.max(rim, y5) + 0.012; z = we - 0.012; } else { const t = (j - 9) / 4; z = (we - 0.012) * (1 - t); y = Math.max(rim, y5) + 0.012 + (top - rim - 0.012) * (1 - (1 - t) ** 2); if (y5 > rim) y = mix(y5 + 0.012, Math.max(top, y5 + 0.014), 1 - (1 - t) ** 2); }
    y = C + (y - C) * c.k; z *= c.k; // the ends close towards the middle of the bumper
    const bow = 0.055 * smooth(0.45, 0.95, x) + 0.03 * smooth(-0.6, -0.95, x) * -1; px -= bow * (z / 0.38) ** 2;
    return [px, y, z];
  };
  const find = (x) => cols.reduce((b, c, i) => (Math.abs((c.top ?? c.x) - x) < Math.abs((cols[b].top ?? cols[b].x) - x) ? i : b), 0);
  const shell = net(cols.length - 1, ROWS, at);
  for (let i = 0; i < cols.length; i++) { const q = (i * (ROWS + 1) + ROWS) * 3, m = Math.hypot(shell.N[q], shell.N[q + 1]) || 1; shell.N[q] /= m; shell.N[q + 1] /= m; shell.N[q + 2] = 0; } // both halves meet smoothly
  shell.apron = (a, b, m) => skin(b - a, m, (u, v, i, j) => { const q = (a + i) * (ROWS + 1) * 3, [x, y, z] = [shell.P[q], shell.P[q + 1], shell.P[q + 2]], bow = 0.055 * smooth(0.45, 0.95, x) + 0.03 * smooth(-0.6, -0.95, x) * -1, w = z * (j / m); return [x + (bow * (z * z - w * w)) / 0.1444, y, w]; });
  return { skin: shell, cols, find, n: cols.length - 1, ROWS, cap, roof, belt, side };
}
let shells = {};

/** Compact car along x, wheels on y = 0. .body is everything but the wheels; .wheels rotate about z; .roll(d) drives. */
export function car(s, { l = 2, name = 'accent' } = {}) {
  const g = new THREE.Group(), R = 0.19, small = s.low || l < 1.3;
  g.body = new THREE.Group();
  g.body.add(...baked(s, ['car', name], (k) => {
    const c = (shells[k.low] ||= carShell(k.low)), { skin: S, find, n, cap } = c, glass = darkGlass(k), gloss = { rough: 0.25 }, trim = { rough: 0.7 };
    for (const sd of [1, -1]) k.group({ scale: [1, 1, sd] }, () => {
      k.put(S.piece(0, n, 1, 13), name, gloss); k.put(S.piece(cap - 1, n - cap + 1, 0, 1), 'black', trim); for (const [a, b] of [[0, cap - 1], [n - cap + 1, n]]) k.put(S.piece(a, b, 0, 1), name, gloss);
      // Under the bumpers: from the lip to the middle line, body colour above and black below.
      for (const [a, b, paint] of [[0, cap - 1, name], [cap - 1, cap + 2, 'black'], [n - cap - 2, n - cap + 1, 'black'], [n - cap + 1, n, name]]) if (!k.low || paint === 'black') k.put(S.apron(k.low ? (a < 9 ? 0 : n - cap) : a, k.low ? (a < 9 ? cap : n) : b, 8), paint, paint === name ? gloss : trim);
      const pane = (a, b, r0, r1) => k.put(S.piece(find(a), find(b), r0, r1, 0.0022), glass, { rough: 0.08 });
      pane(-0.6, -0.13, 6, 8); pane(-0.05, 0.38, 6, 8); pane(0.12, 0.44, 9, 13); pane(-0.865, -0.765, 9, 13);
      if (!k.low) k.put(S.piece(find(-0.13), find(-0.05), 6, 8, 0.002), 'black', { rough: 0.3 });
      // Lamps wrap around the corners: a dark glass, bright lines in it. ix: column at a given x (the ends count on).
      const ix = (x) => { if (x > 0.879) return n - cap + ((x - 0.88) / 0.065) * cap; if (x < -0.879) return cap + ((x + 0.88) / 0.065) * cap; let i = cap; while ((c.cols[i + 1].top ?? c.cols[i + 1].x) < x) i++; const a = c.cols[i].top ?? c.cols[i].x, b = c.cols[i + 1].top ?? c.cols[i + 1].x; return i + (x - a) / (b - a); };
      const lampAt = (a, b, lo, hi) => (u, v) => [ix(mix(a, b, u)), mix(lo(u), hi(u), v)];
      k.put(S.patch(14, 4, lampAt(0.735, 0.91, (u) => mix(4.75, 3.7, u ** 0.8), (u) => mix(4.95, 5.0, u)), 0.003), 'black', { rough: 0.08 });
      k.put(S.patch(14, 1, lampAt(0.76, 0.905, (u) => mix(4.72, 4.62, u), (u) => mix(4.88, 4.86, u)), 0.0045), 'white', { rough: 0.2 }); k.put(S.patch(6, 2, lampAt(0.86, 0.9, () => 3.95, () => 4.45), 0.0045), 'white', { rough: 0.15 });
      k.put(S.patch(14, 4, lampAt(-0.91, -0.74, () => 4.1, (u) => mix(5.2, 4.7, u)), 0.003), 'red', { rough: 0.12 }); k.put(S.patch(10, 1, lampAt(-0.905, -0.78, () => 4.3, (u) => mix(4.5, 4.42, u)), 0.0045), 'white', { rough: 0.15 });
      if (k.low) return;
      // Thin gaps around the doors, the bonnet and the filler cap.
      const gap = (pts) => k.pipe(pts.map(([x, j]) => S.spot(ix(x), j, 0.0004).at), 0.0022, 'black', { seg: pts.length * 6, sides: 5, tension: 0.3, cast: false });
      gap([[0.335, 1.2], [0.335, 2], [0.335, 3], [0.335, 4], [0.34, 5], [0.36, 6]]); gap([[-0.09, 1.2], [-0.09, 2], [-0.09, 3], [-0.09, 4], [-0.09, 5], [-0.09, 6]]); gap([[-0.36, 1.6], [-0.39, 2.2], [-0.47, 3], [-0.55, 4], [-0.6, 5], [-0.615, 6]]);
      gap([[0.45, 8.6], [0.55, 8.6], [0.66, 8.6], [0.78, 8.6], [0.87, 8.7]]); gap([[-0.62, 8.4], [-0.72, 8.4], [-0.8, 7.6], [-0.86, 6], [-0.875, 5.3]]);
      k.box(0.075, 0.014, 0.012, name, { at: [-0.02, 0.475, 0.404], r: 0.004, ...gloss }); k.box(0.075, 0.014, 0.012, name, { at: [-0.45, 0.486, 0.404], r: 0.004, ...gloss });
      // Mirror on a short foot.
      k.ball(0.044, name, { at: [0.35, 0.578, 0.447], scale: [0.6, 0.72, 1.1], ...gloss }); k.ball(0.04, 'steel', { at: [0.341, 0.578, 0.448], scale: [0.55, 0.7, 1.05], rough: 0.1 }); k.box(0.02, 0.012, 0.05, 'black', { at: [0.35, 0.553, 0.395], r: 0.003 });
      k.rod([0.445, 0.572, 0.08], [0.3, 0.665, 0.24], 0.0035, 'black');
      k.cyl(0.015, 0.05, 'steel', { rot: [0, 0, PI / 2], at: [-0.905, 0.2, 0.25], seg: 14 });
    });
    // Grille, intake and number plates follow the curve of the bumpers.
    const face = (sg, y, z) => { const q = Math.min(1, (((y - 0.355) / (y > 0.355 ? 0.12 : 0.165)) ** 4 + (z / 0.335) ** 4) ** 0.25); return sg > 0 ? 0.88 + 0.065 * Math.sqrt(1 - q ** 3.2) - 0.055 * (z / 0.38) ** 2 : -0.88 - 0.065 * Math.sqrt(1 - q ** 3.2) + 0.03 * (z / 0.38) ** 2; };
    const bar = (sg, y, h, w, name2, o = {}, off = 0.004) => k.skin(16, 3, (u, v, i, q) => { const z = (0.5 - u) * w * sg, taper = 1 - 0.35 * Math.abs(2 * u - 1) ** 6, up = [-0.5, -0.46, 0.46, 0.5][q] * h * taper, edge = q % 3 === 0 || i === 0 || i === 16; return [face(sg, y + up, z) + sg * (edge ? -0.006 : off), y + up, z]; }, name2, { rough: 0.4, ...o });
    bar(1, 0.402, 0.05, 0.36, 'black'); bar(1, 0.256, 0.05, 0.4, 'black', {}, 0.007); bar(1, 0.325, 0.044, 0.19, 'white', {}, 0.006); bar(-1, 0.345, 0.044, 0.19, 'white', {}, 0.006); bar(-1, 0.25, 0.05, 0.46, 'black', { rough: 0.7 }, 0.007);
    if (!k.low) { for (const y of [0.387, 0.4, 0.413]) bar(1, y, 0.004, 0.33, 'steel', {}, 0.007); k.prism([[-0.05, 0], [0.035, 0], [-0.02, 0.035], [-0.045, 0.03]], 0.014, name, { at: [-0.6, 0.78, 0], r: 0.004, ...gloss }); k.skin(12, 4, (u, v, i, q) => { const z = (u - 0.5) * 0.53, c2 = q % 4; return [-0.735 - (c2 > 0 && c2 < 3 ? 0.075 : 0) + 0.04 * (z / 0.27) ** 2, 0.752 - 0.02 * (z / 0.27) ** 2 + (c2 < 2 ? 0 : 0.009) - (c2 > 0 && c2 < 3 ? 0.004 : 0), z]; }, name, { wrap: true, ...gloss, side: 'double' }); }
    // Floor and wheel housings.
    k.box(1.7, 0.03, 0.42, 'black', { at: [0, 0.21, 0], r: 0 }); k.box(0.68, 0.05, 0.74, 'black', { at: [0, 0.185, 0], r: 0 });
    for (const x of [-0.58, 0.58]) k.skin(k.low ? 6 : 14, 1, (u, v) => { const a = PI * u; return [x + Math.cos(a) * 0.217, 0.19 + Math.sin(a) * 0.217, (v - 0.5) * 0.768]; }, 'black', { side: 'double', cast: false });
    for (const x of [-0.58, 0.58]) for (const z of [-1, 1]) k.cyl(0.217, 0.02, 'black', { at: [x, 0.19, z * 0.235], rot: [PI / 2, 0, 0], seg: k.low ? 8 : 16, arc: PI, from: PI / 2, cast: false });
  }));
  g.wheels = [[0.58, 1], [0.58, -1], [-0.58, 1], [-0.58, -1]].map(([x, z]) => { const w = new THREE.Group(); w.position.set(x, R, z * 0.333); w.add(...baked(s, ['car wheel', z, small], (k) => wheel(k, R, 0.128, { spokes: 5, face: z, rim: 0.66, simple: small }))); return w; });
  g.add(g.body, ...g.wheels);
  g.roll = roller(g, g.wheels, R, () => l / 2);
  g.scale.setScalar(l / 2);
  return g;
}

// ---------- lorry ----------

/** Lorry with a cab over the front axle, 10 m long in real life. load: 'box' | 'flat'. .roll(d) drives; .deck is the height of the bed. */
export function truck(s, { l = 4, name = 'accent', box = 'white', load = 'box' } = {}) {
  const g = new THREE.Group(), R = 0.5, size = l / 10, AX = [3.55, -2.15, -3.45]; g.body = new THREE.Group();
  g.body.add(...baked(s, ['truck', name, box, load], (k) => {
    const glass = darkGlass(k), gloss = { rough: 0.28 }, W = 2.46, mild = k.low ? 2 : 5;
    // Frame, fuel tank, battery box, underrun bars, mudguards.
    for (const z of [-0.42, 0.42]) k.box(8.6, 0.26, 0.09, 'black', { at: [-0.45, 0.88, z], r: 0.01 }); for (const x of [-4.4, -2.8, -1, 1, 2.4]) k.box(0.12, 0.2, 0.8, 'black', { at: [x, 0.88, 0], r: 0 });
    if (!k.low) for (const x of AX) k.cyl(0.09, 2, 'iron', { at: [x, R, 0], rot: [PI / 2, 0, 0], seg: 12 });
    k.cyl(0.3, 1.25, 'steel', { at: [1.35, 0.72, 0.88], rot: [0, 0, PI / 2], edge: 0.05, seg: k.low ? 12 : 28 }); if (!k.low) { for (const x of [0.95, 1.75]) k.turn([[0.305, -0.03], [0.312, -0.03], [0.312, 0.03], [0.305, 0.03]], 'black', { at: [x, 0.72, 0.88], rot: [0, 0, PI / 2], seg: 28 }); k.cyl(0.06, 0.05, 'black', { at: [1.6, 1.0, 0.98], rot: [0.4, 0, 0], seg: 12 }); }
    k.box(0.8, 0.5, 0.5, 'iron', { at: [1.5, 0.74, -0.92], r: 0.03 }); k.box(0.06, 0.12, W - 0.2, 'iron', { at: [-4.75, 0.55, 0], r: 0.01 }); for (const z of [-0.5, 0.5]) k.box(0.06, 0.4, 0.06, 'black', { at: [-4.7, 0.72, z], r: 0 });
    for (const z of [-1, 1]) { for (const y of [0.55, 0.82]) k.box(2.35, 0.1, 0.03, 'steel', { at: [-0.35, y, z * 1.19], r: 0.01 }); for (const x of [-1.3, 0.6]) k.box(0.05, 0.6, 0.05, 'black', { at: [x, 0.8, z * 1.16], r: 0 }); for (const x of AX) k.put(skin(k.low ? 6 : 14, 3, (u, v, i, j) => { const a = mix(-0.15, PI + 0.15, u), q = 0.6 + (j % 3 ? 0.015 : 0); return [x + Math.cos(a) * q, R + Math.sin(a) * q, z * 0.93 + [-0.32, -0.3, 0.3, 0.32][j]]; }), 'black', { side: 'double' }); for (const x of [-4.95]) for (const [q, c] of [[0, 'red'], [0.17, 'orange']]) k.box(0.03, 0.13, 0.16, c, { at: [x + 0.17, 0.86, z * (1.02 - q)], r: 0.008, rough: 0.2 }); }
    // Bed and box.
    k.box(7.35, 0.13, W + 0.06, 'iron', { at: [-1.23, 1.12, 0], r: 0.01 });
    if (load === 'box') {
      k.box(7.35, 2.45, W + 0.06, box, { at: [-1.23, 2.42, 0], r: 0.03, rough: 0.45 }); k.box(7.36, 0.05, W + 0.075, 'steel', { at: [-1.23, 1.22, 0], r: 0.01 }); k.box(7.36, 0.05, W + 0.075, 'steel', { at: [-1.23, 3.6, 0], r: 0.01 });
      for (const z of [-1, 1]) for (const x of [-4.88, 2.42]) k.box(0.06, 2.45, 0.06, 'steel', { at: [x, 2.42, z * (W / 2 + 0.012)], r: 0.01 });
      if (!k.low) { k.box(0.02, 2.3, 0.02, 'black', { at: [-4.91, 2.42, 0], r: 0 }); for (const z of [-0.75, -0.3, 0.3, 0.75]) { k.rod([-4.94, 1.3, z], [-4.94, 3.55, z], 0.018, 'steel'); k.box(0.03, 0.05, 0.18, 'steel', { at: [-4.95, 1.75, z * 0.86], r: 0.005 }); } for (const z of [-1, 1]) for (const y of [1.6, 2.4, 3.2]) k.box(0.05, 0.12, 0.05, 'steel', { at: [-4.92, y, z * 1.2], r: 0.005 }); for (const z of [-1, 1]) for (let i = 1; i < 8; i++) k.box(0.016, 2.36, 0.008, box, { at: [-4.88 + (i / 8) * 7.3, 2.42, z * (W / 2 + 0.032)], r: 0, shade: 0.86 }); }
    } else { k.box(7.33, 0.05, W, 'planks', { at: [-1.23, 1.2, 0], r: 0 }); k.box(0.08, 1.1, W, 'steel', { at: [2.4, 1.7, 0], r: 0.02 }); for (const z of [-1, 1]) for (let i = 0; i < 7; i++) k.box(0.05, 0.1, 0.05, 'steel', { at: [-4.6 + i * 1.1, 1.13, z * (W / 2 + 0.04)], r: 0.005 }); }
    // Cab: rounded box with a sloping windscreen; glass, grille, lamps, mirrors, steps, wind deflector.
    const cab = soften([[2.72, 1.02], [4.86, 1.02], [4.93, 1.75], [4.66, 2.78], [4.5, 2.93], [2.72, 2.93]], [0.05, 0.05, 0.2, 0.12, 0.12, 0.1], mild); k.prism(cab, W, name, { r: 0.09, ...gloss });
    k.prism(soften([[4.18, 0.42], [4.95, 0.42], [4.97, 1.04], [4.16, 1.04]], [0.05, 0.12, 0.06, 0], mild), W + 0.02, name, { r: 0.07, shade: 0.92, ...gloss }); k.box(1.25, 0.2, W - 0.1, 'black', { at: [3.45, 1.03, 0], r: 0 });
    k.prism(soften([[4.935, 1.82], [4.965, 1.84], [4.71, 2.74], [4.67, 2.74]], 0.004, 1), W - 0.26, glass, { r: 0.012, rough: 0.08 });
    k.prism(soften([[3.35, 1.84], [4.55, 1.84], [4.36, 2.66], [3.35, 2.66]], 0.08, mild), W + 0.012, glass, { r: 0.005, rough: 0.08 }); k.box(0.012, 0.5, W - 0.5, 'black', { at: [4.925, 1.42, 0], r: 0.004 });
    if (!k.low) {
      for (let i = 0; i < 5; i++) k.box(0.03, 0.035, W - 0.56, 'steel', { at: [4.92 + i * 0.004, 1.24 + i * 0.09, 0], r: 0.008 }); k.box(0.2, 0.12, W - 0.5, 'black', { at: [4.7, 2.93, 0], r: 0.03, rot: [0, 0, -0.35] });
      for (const z of [-1, 1]) {
        for (const x of [3.26, 4.62]) k.box(0.014, x > 4 ? 0.75 : 1.65, 0.006, 'black', { at: [x, x > 4 ? 1.45 : 1.93, z * (W / 2 + 0.002)], r: 0 }); k.box(0.2, 0.04, 0.04, 'black', { at: [3.45, 1.68, z * (W / 2 + 0.015)], r: 0.01 });
        k.box(0.09, 0.42, 0.2, 'black', { at: [4.72, 2.3, z * (W / 2 + 0.24)], r: 0.03 }); k.box(0.01, 0.36, 0.16, 'steel', { at: [4.673, 2.3, z * (W / 2 + 0.24)], r: 0.003, rough: 0.1 }); k.pipe([[4.6, 2.72, z * (W / 2 - 0.05)], [4.7, 2.7, z * (W / 2 + 0.2)], [4.71, 2.5, z * (W / 2 + 0.24)]], 0.018, 'black');
        k.box(0.5, 0.04, 0.12, 'iron', { at: [3.0, 0.62, z * 1.14], r: 0.01 }); k.pipe([[3.2, 1.2, z * (W / 2 + 0.015)], [3.2, 1.28, z * (W / 2 + 0.05)], [3.2, 2.4, z * (W / 2 + 0.05)], [3.2, 2.46, z * (W / 2 + 0.01)]], 0.014, 'steel', { tension: 0.1 });
      }
      for (const z of [-0.35, 0.35]) k.rod([4.95, 1.84, z], [4.86, 2.2, z + 0.45], 0.01, 'black');
      k.skin(12, 8, (u, v) => { const z = (v - 0.5) * (W - 0.3 - 0.1 * (1 - u)), q = Math.abs(v * 2 - 1) ** 6; return [mix(4.35, 2.75, u), 2.9 + 0.78 * smooth(-0.1, 1, u) * (1 - 0.18 * q) , z]; }, name, { side: 'double', ...gloss }); for (const z of [-1, 1]) k.prism([[4.35, 2.88], [2.76, 2.88], ...Array.from({ length: 9 }, (_, i) => { const u = 1 - i / 8; return [mix(4.35, 2.75, u), 2.9 + 0.64 * smooth(-0.1, 1, u)]; })], 0.05, name, { at: [0, 0, z * (W / 2 - 0.165)], ...gloss });
    }
    for (const z of [-1, 1]) { k.box(0.05, 0.2, 0.42, 'black', { at: [4.955, 0.8, z * 0.88], r: 0.015, rough: 0.1 }); for (const q of [-0.1, 0.1]) k.cyl(0.07, 0.03, 'white', { at: [4.975, 0.8, z * 0.88 + q], rot: [0, 0, PI / 2], seg: 16, rough: 0.15 }); k.box(0.04, 0.07, 0.2, 'orange', { at: [4.95, 0.62, z * 0.92], r: 0.01, rough: 0.2 }); }
    k.box(0.02, 0.12, 0.52, 'white', { at: [4.975, 0.58, 0], r: 0.004 }); k.box(0.02, 0.12, 0.52, 'white', { at: [-4.8, 0.74, 0], r: 0.004 });
  }));
  g.wheels = AX.flatMap((x, i) => [1, -1].map((z) => { const w = new THREE.Group(); w.position.set(x, R, z * (i ? 0.94 : 1.03)); w.add(...baked(s, ['truck wheel', i > 0, z], (k) => { if (!i) wheel(k, R, 0.32, { spokes: 0, face: z, rim: 0.56 }); else { k.group({ at: [0, 0, z * 0.15] }, () => wheel(k, R, 0.27, { spokes: 0, face: z, rim: 0.56 })); if (!k.low) k.group({ at: [0, 0, -z * 0.15] }, () => wheel(k, R, 0.27, { spokes: 0, face: -z, rim: 0.56, simple: true })); } })); return w; }));
  g.deck = 1.225 * size; g.add(g.body, ...g.wheels); g.roll = roller(g, g.wheels, R, () => size); g.scale.setScalar(size);
  return g;
}

// ---------- train ----------

const RAIL = 0.55; // wheel radius in metres

function bogie(k, len) {
  for (const z of [-1, 1]) { k.prism(soften([[-len / 2 - 0.5, 0.62], [-len / 2 + 0.35, 0.42], [len / 2 - 0.35, 0.42], [len / 2 + 0.5, 0.62], [len / 2 + 0.5, 0.86], [-len / 2 - 0.5, 0.86]], 0.08, 2), 0.14, 'iron', { at: [0, 0, z * 1.0], r: 0.02 }); for (const x of [-len / 2, len / 2]) k.box(0.34, 0.34, 0.16, 'black', { at: [x, 0.55, z * 1.02], r: 0.04 }); if (!k.low) for (const x of [-0.22, 0.22]) { k.cyl(0.1, 0.36, 'iron', { at: [x, 0.8, z * 1.06], seg: 12 }); for (let i = 0; i < 4; i++) k.turn([[0.1, -0.02], [0.125, 0], [0.1, 0.02]], 'black', { at: [x, 0.68 + i * 0.08, z * 1.06], seg: 14 }); } }
  k.box(0.7, 0.26, 2.0, 'black', { at: [0, 0.72, 0], r: 0.02 });
}
const buffers = (k, x, sg) => { for (const z of [-0.87, 0.87]) { k.cyl(0.09, 0.35, 'iron', { at: [x + sg * 0.17, 1.06, z], rot: [0, 0, PI / 2], seg: 14 }); k.cyl(0.24, 0.05, 'black', { at: [x + sg * 0.37, 1.06, z], rot: [0, 0, PI / 2], seg: 22 }); } k.box(0.4, 0.14, 0.12, 'black', { at: [x + sg * 0.14, 1.04, 0], r: 0.02 }); k.turn([[0.05, -0.03], [0.1, -0.03], [0.1, 0.03], [0.05, 0.03], [0.05, -0.03]], 'iron', { at: [x + sg * 0.32, 0.98, 0], rot: [PI / 2, 0, 0], seg: 14 }); };

/** Body of a rail vehicle: one section all the way, both ends drawn in. ends: how much the front leans back. */
function railBody(k, half, name, { y0 = 1.1, y1 = 3.95, W = 2.9, lean = 0 }) {
  const sec = soften([[-W / 2 + 0.06, y0], [W / 2 - 0.06, y0], [W / 2, y0 + 0.5], [W / 2, y1 - 0.75], [W / 2 - 0.42, y1 - 0.12], [0, y1], [-W / 2 + 0.42, y1 - 0.12], [-W / 2, y1 - 0.75], [-W / 2, y0 + 0.5]], [0.06, 0.06, 0.1, 0.45, 0.4, 0.6, 0.4, 0.45, 0.1], k.low ? 2 : 5), m = sec.length, cap = k.low ? 2 : 6;
  const st = []; for (let i = cap; i >= 0; i--) { const a = (i / cap) * (PI / 2), c = 0.26; st.push([-half + c * (1 - Math.cos(PI / 2 - a) ), 1 - (c * 1.5 / W) * (1 - Math.cos(a))]); }
  const left = st.map(([, q], i) => { const a = ((cap - i) / cap) * (PI / 2); return [-half + 0.26 * (1 - Math.sin(a)), q]; }), all = [...left, ...left.slice().reverse().map(([x, q]) => [-x, q])];
  const at = ([x, q], j) => { const p = sec[j % m], y = p[1], hY = (y0 + y1) / 2, up = smooth(y0 + 1.1, y1, y) * lean * smooth(half - 2.4, half - 0.2, Math.abs(x)); return [x - Math.sign(x) * up, hY + (y - hY) * mix(q, 1, 0.5), p[0] * q]; };
  const S = net(all.length - 1, m, (u, v, i, j) => at(all[i], j), { wrap: true, turn: false });
  k.put(S.piece(), name, { rough: 0.35 });
  const front = (y) => half - smooth(y0 + 1.1, y1, y) * lean, hY = (y0 + y1) / 2;
  for (const e of [0, all.length - 1]) k.skin(m, 6, (u, v, i) => { const p = at(all[e], i % m), y = mix(p[1], hY, v); return [(e ? 1 : -1) * front(y), y, p[2] * (1 - v)]; }, name, { rough: 0.35, turn: e > 0 });
  return front; // where the face is at a height y
}

/** Electric locomotive and a coach on rails whose top is y = 0. wagons: how many coaches; track: true adds rails and sleepers. .roll(d). */
export function train(s, { l = 6, name = 'accent', wagon = 'white', wagons = 1, track = false } = {}) {
  const g = new THREE.Group(), LOCO = 14, COACH = 17, GAP = 1.1, all = LOCO + wagons * (COACH + GAP), size = l / all, x0 = all / 2 - LOCO / 2, wheels = []; g.wheels = wheels; g.cars = [];
  const axle = (parent, x) => { const w = new THREE.Group(); w.position.set(x, RAIL, 0); w.add(...baked(s, 'rail axle', (k) => { const n = k.low ? 14 : 24; k.cyl(0.08, 1.5, 'steel', { rot: [PI / 2, 0, 0], seg: 12 }); for (const z of [-1, 1]) k.group({ scale: [1, 1, z] }, () => { k.turn([[0, 0.7], [0.61, 0.7], [0.62, 0.72], [RAIL + 0.005, 0.755], [RAIL, 0.86], [RAIL - 0.09, 0.87], [RAIL - 0.12, 0.82], [0.2, 0.8], [0.16, 0.9], [0, 0.9]], 'steel', { rot: [PI / 2, 0, 0], seg: n, crease: 0.5 }); if (!k.low) for (let i = 0; i < 6; i++) k.put(new THREE.CircleGeometry(0.055, 9), 'black', { at: [Math.cos(i * PI / 3) * 0.3, Math.sin(i * PI / 3) * 0.3, 0.824] }); }); })); wheels.push(w); parent.add(w); };
  const loco = new THREE.Group(); loco.position.x = x0; g.cars.push(loco);
  loco.add(...baked(s, ['loco', name], (k) => {
    const H = 6.6, glass = darkGlass(k), W = 2.9; const front = railBody(k, H, name, { lean: 0.55 });
    k.box(H * 2 - 0.8, 0.22, W + 0.036, 'white', { at: [0, 1.72, 0], r: 0.01, rough: 0.35 }); k.box(H * 2 - 0.9, 0.18, W - 0.1, 'iron', { at: [0, 1.06, 0], r: 0.02 }); k.box(4.2, 0.55, 2.2, 'iron', { at: [0, 0.78, 0], r: 0.05 });
    for (const sg of [-1, 1]) {
      // Front: windscreen in the lean of the face, lamps, bumper beam, ploughs.
      for (const z of [-1, 1]) k.skin(k.low ? 1 : 6, k.low ? 3 : 10, (u, v) => { const y = mix(2.46, 3.44, v), w = 1.05 * (1 - 0.07 * Math.abs(2 * v - 1) ** 8 - 0.07 * v); return [sg * (front(y) + 0.012), y, z * mix(0.035, w, u)]; }, glass, { rough: 0.08, turn: z * sg > 0 });
      for (const z of [-0.95, 0.95]) { k.cyl(0.15, 0.06, 'black', { at: [sg * (H + 0.005), 1.98, z], rot: [0, 0, PI / 2], seg: 20 }); k.cyl(0.11, 0.04, 'white', { at: [sg * (H + 0.025), 1.98, z], rot: [0, 0, PI / 2], seg: 18, rough: 0.1 }); } k.cyl(0.1, 0.05, 'white', { at: [sg * (H - 0.45), 3.76, 0], rot: [0, 0, PI / 2], seg: 16, rough: 0.1 });
      k.box(0.16, 0.42, 2.7, 'red', { at: [sg * (H - 0.02), 1.12, 0], r: 0.03, rough: 0.5 }); k.prism([[-1.25, 0.95], [1.25, 0.95], [1.1, 0.28], [-1.1, 0.28]], 0.05, 'iron', { at: [sg * (H - 0.15), 0, 0], rot: [0, PI / 2, 0], r: 0.01 }); buffers(k, sg * (H + 0.02), sg);
      k.group({ at: [sg * 3.6, 0, 0] }, () => bogie(k, 2.7));
      for (const z of [-1, 1]) { k.box(0.62, 0.62, 0.02, glass, { at: [sg * (H - 1.05), 2.95, z * (W / 2 + 0.002)], r: 0.01, rough: 0.08 }); if (!k.low) { k.box(0.62, 1.9, 0.012, name, { at: [sg * (H - 1.85), 2.2, z * (W / 2 + 0.004)], r: 0.005, shade: 0.93, rough: 0.35 }); k.box(0.4, 0.45, 0.02, glass, { at: [sg * (H - 1.85), 2.85, z * (W / 2 + 0.006)], r: 0.01, rough: 0.08 }); for (const q of [-0.4, 0.4]) k.rod([sg * (H - 1.85) + q, 1.3, z * (W / 2 + 0.06)], [sg * (H - 1.85) + q, 2.6, z * (W / 2 + 0.06)], 0.018, 'steel'); for (const y of [0.45, 0.75]) k.box(0.45, 0.03, 0.18, 'steel', { at: [sg * (H - 1.85), y, z * 1.3], r: 0.005 }); } }
    }
    for (const z of [-1, 1]) for (const x of [-2.4, -0.8, 0.8, 2.4]) { k.box(1.3, 0.7, 0.02, 'iron', { at: [x, 2.95, z * (W / 2 + 0.002)], r: 0.01 }); if (!k.low) for (let i = 0; i < 6; i++) k.box(1.2, 0.035, 0.03, 'grey', { at: [x, 2.68 + i * 0.11, z * (W / 2 + 0.01)], r: 0, rot: [z * 0.5, 0, 0] }); }
    // Roof: grey deck, resistor boxes, insulators, one current collector up, one down.
    k.box(9.4, 0.12, 1.7, 'grey', { at: [0, 3.96, 0], r: 0.03 }); for (const x of [-1.2, 1.2]) k.box(1.7, 0.22, 1.3, 'iron', { at: [x, 4.1, 0], r: 0.03 });
    for (const [x, up] of [[3.4, 0.35], [-3.4, 1.25]]) { for (const q of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) k.cyl(0.06, 0.2, 'brown', { at: [x + q, 4.1, z], seg: 10, rough: 0.3 }); k.box(1.1, 0.05, 0.07, 'iron', { at: [x, 4.2, 0.45], r: 0 }); k.box(1.1, 0.05, 0.07, 'iron', { at: [x, 4.2, -0.45], r: 0 }); const knee = [x - 1.05, 4.24 + up * 0.5, 0], head = [x + 0.1, 4.24 + up, 0]; for (const z of [-0.4, 0.4]) { k.rod([x + 0.45, 4.22, z], [knee[0], knee[1], z * 0.5], 0.03, 'red'); k.rod([knee[0], knee[1], z * 0.5], [head[0], head[1], z], 0.022, 'red'); } k.rod([knee[0], knee[1], -0.24], [knee[0], knee[1], 0.24], 0.03, 'iron'); for (const q of [-0.13, 0.13]) k.pipe([[head[0] + q, head[1] - 0.12, -0.85], [head[0] + q, head[1] + 0.03, -0.62], [head[0] + q, head[1] + 0.04, 0], [head[0] + q, head[1] + 0.03, 0.62], [head[0] + q, head[1] - 0.12, 0.85]], 0.022, 'black', { seg: 20 }); }
  }));
  for (const b of [-3.6, 3.6]) for (const q of [-1.35, 1.35]) axle(loco, b + q);
  for (let i = 0; i < wagons; i++) {
    const c = new THREE.Group(), H = COACH / 2; c.position.x = x0 - LOCO / 2 - GAP - COACH / 2 - i * (COACH + GAP) + 0.35; g.cars.push(c);
    c.add(...baked(s, ['coach', name, wagon], (k) => {
      const glass = darkGlass(k), W = 2.86; railBody(k, H - 0.35, wagon, { W, y1: 3.9 }); k.box(COACH - 1.3, 0.5, W + 0.012, name, { at: [0, 1.52, 0], r: 0.01, rough: 0.35 }); k.box(COACH - 1.2, 0.12, W - 0.1, 'iron', { at: [0, 1.06, 0], r: 0 }); k.box(COACH - 1.1, 0.06, 1.5, 'grey', { at: [0, 3.89, 0], r: 0.02 });
      const n = 8; for (const z of [-1, 1]) { for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * 1.5; k.box(1.16, 0.86, 0.02, 'steel', { at: [x, 2.62, z * (W / 2 - 0.004)], r: 0.008 }); k.box(1.08, 0.78, 0.02, glass, { at: [x, 2.62, z * (W / 2 + 0.002)], r: 0.008, rough: 0.08 }); if (!k.low) k.box(1.08, 0.02, 0.012, 'steel', { at: [x, 2.82, z * (W / 2 + 0.012)], r: 0 }); } for (const x of [-7.15, 7.15]) { k.box(0.85, 2.1, 0.016, name, { at: [x, 2.3, z * (W / 2 + 0.002)], r: 0.005, rough: 0.35 }); k.box(0.5, 0.75, 0.02, glass, { at: [x, 2.7, z * (W / 2 + 0.004)], r: 0.01, rough: 0.08 }); if (!k.low) { k.box(0.8, 0.04, 0.2, 'steel', { at: [x, 0.8, z * 1.32], r: 0.005 }); k.box(0.03, 0.5, 0.03, 'steel', { at: [x - 0.36, 2.1, z * (W / 2 + 0.03)], r: 0.005 }); } } }
      for (const sg of [-1, 1]) { k.box(0.35, 2.3, 1.1, 'black', { at: [sg * (H - 0.22), 2.25, 0], r: 0.05, rough: 0.95 }); if (!k.low) for (let j = 0; j < 3; j++) k.box(0.05, 2.4, 1.22, 'black', { at: [sg * (H - 0.33 + j * 0.11), 2.25, 0], r: 0.02, rough: 0.95, shade: 1.3 }); buffers(k, sg * (H - 0.35), sg); k.group({ at: [sg * 5.7, 0, 0] }, () => bogie(k, 2.4)); }
      for (const x of [-2, 0.4, 2.4]) k.box(1.6, 0.45, 2.1, 'iron', { at: [x, 0.8, 0], r: 0.03 });
    }));
    for (const b of [-5.7, 5.7]) for (const q of [-1.2, 1.2]) axle(c, b + q);
  }
  g.add(...g.cars); if (track) g.add(...baked(s, ['track', all], (k) => { rails(k, all + 4, -all / 2 - 2); }));
  g.roll = roller(g, wheels, RAIL, () => size); g.scale.setScalar(size);
  return g;
}

function rails(k, len, x0) {
  const n = Math.round(len / 0.65); k.prism([[-2.1, -0.62], [2.1, -0.62], [1.5, -0.3], [-1.5, -0.3]], len, 'stone', { rot: [0, PI / 2, 0], at: [x0 + len / 2, 0, 0], tex: 'stone', texSize: 0.12 });
  for (let i = 0; i < n; i++) k.prism([[-1.3, 0], [1.3, 0], [1.26, 0.18], [-1.26, 0.18]], 0.26, 'concrete', { rot: [0, PI / 2, 0], at: [x0 + ((i + 0.5) / n) * len, -0.36, 0], tex: false, rough: 0.9 });
  for (const z of [-0.79, 0.79]) k.prism([[-0.075, -0.17], [0.075, -0.17], [0.075, -0.15], [0.012, -0.135], [0.012, -0.04], [0.036, -0.03], [0.036, 0], [-0.036, 0], [-0.036, -0.03], [-0.012, -0.04], [-0.012, -0.135], [-0.075, -0.15]], len, 'steel', { rot: [0, PI / 2, 0], at: [x0 + len / 2, 0, z] });
}

// ---------- bicycle ----------

/**
 * Bicycle, 1.75 m long. .roll(d) turns the wheels, .pedal(angle) the cranks (the pedals stay level); .gear: turns of
 * the wheel for one turn of the cranks. .pedals: [right, left], for feet. .bars turns the front wheel about y.
 */
export function bicycle(s, { l = 1.75, name = 'accent' } = {}) {
  const g = new THREE.Group(), R = 0.34, XR = -0.5, XF = 0.53, BB = [-0.06, 0.28, 0], HT = [0.36, 0.86, 0], HB = [0.395, 0.72, 0], ST = [-0.21, 0.8, 0];
  g.add(...baked(s, ['bicycle', name], (k) => {
    const o = { sides: k.low ? 6 : 12, rough: 0.3 }, tube = (a, b, r = 0.016, c = name) => k.rod(a, b, r, c, o);
    tube(BB, ST, 0.0155); tube(BB, HB, 0.0185); tube([-0.196, 0.765, 0], HT, 0.0155); tube([HT[0] - 0.008, HT[1] + 0.03, 0], [HB[0] + 0.008, HB[1] - 0.03, 0], 0.021);
    for (const z of [-1, 1]) { tube([BB[0], BB[1], z * 0.03], [XR, R, z * 0.055], 0.0095); tube([ST[0] + 0.01, ST[1] - 0.04, z * 0.018], [XR, R, z * 0.055], 0.0085); k.cyl(0.012, 0.012, 'steel', { at: [XR, R, z * 0.058], rot: [PI / 2, 0, 0], seg: 12 }); }
    k.cyl(0.027, 0.075, name, { at: BB, rot: [PI / 2, 0, 0], seg: 18, rough: 0.3 }); k.ball(0.019, name, { at: [-0.196, 0.765, 0], seg: 12, rough: 0.3 });
    // Seat post and saddle: wide at the back, narrow in front.
    tube([ST[0], ST[1], 0], [ST[0] - 0.045, 0.93, 0], 0.0125, 'steel'); k.skin(k.low ? 6 : 14, k.low ? 8 : 18, (u, v) => { const a = v * PI * 2, x = mix(-0.4, -0.13, u), w = mix(0.068, 0.02, smooth(0.15, 0.75, u)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (0.12 - u) / 0.12) ** 2)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.93) / 0.07) ** 2)), c = Math.cos(a), q = Math.sin(a); return [x, 0.955 + 0.012 * (1 - u) ** 2 + (q > 0 ? 0.02 * q : 0.02 * q) * Math.min(1, w * 40), c * w]; }, 'black', { wrap: true, rough: 0.55, turn: true });
    k.box(0.12, 0.008, 0.05, 'steel', { at: [-0.27, 0.93, 0], r: 0.003 });
    // Mudguard at the back, a bottle, the rear brake.
    if (!k.low) { k.skin(24, 4, (u, v, i, j) => { const a = mix(0.12, PI - 0.35, u) , q = R + 0.03 + 0.006 * Math.sin(v * PI); return [XR + Math.cos(a) * q, R + Math.sin(a) * q, (v - 0.5) * 0.05]; }, 'black', { side: 'double', rough: 0.4 }); k.turn([[0, 0], [0.034, 0], [0.036, 0.01], [0.036, 0.13], [0.018, 0.155], [0.018, 0.17], [0, 0.17]], 'glass', { at: [0.075, 0.41, 0], rot: [0, 0, -0.75], seg: 18, rough: 0.2 }); k.box(0.05, 0.035, 0.05, 'black', { at: [-0.3, 0.675, 0], r: 0.008 }); k.cyl(0.02, 0.02, 'red', { at: [XR - 0.345, R + 0.17, 0], rot: [0, 0, PI / 2 - 0.45], seg: 16, rough: 0.2 }); k.cyl(0.021, 0.012, 'black', { at: [XR - 0.334, R + 0.165, 0], rot: [0, 0, PI / 2 - 0.45], seg: 16 }); for (const z of [-1, 1]) k.rod([XR, R, z * 0.05], [XR - 0.342, R + 0.125, z * 0.024], 0.002, 'steel'); }
  }));
  // Handlebar and fork turn about the steering axis, which leans back.
  const lean = Math.atan2(HB[0] - HT[0], HT[1] - HB[1]), steer = new THREE.Group(), bars = new THREE.Group(); steer.position.set(HB[0], HB[1], 0); steer.rotation.z = lean; steer.add(bars); g.add(steer); g.bars = bars;
  const local = (x, y) => { const dx = x - HB[0], dy = y - HB[1], c = Math.cos(-lean), q = Math.sin(-lean); return [dx * c - dy * q, dx * q + dy * c]; }, hub = local(XF, R);
  bars.add(...baked(s, ['bicycle bars', name], (k) => {
    const o = { sides: k.low ? 6 : 12, rough: 0.3 }, top = 0.2; k.rod([0, -0.03, 0], [0, top, 0], 0.013, 'steel', o); k.box(0.05, 0.03, 0.085, name, { at: [0.004, -0.05, 0], r: 0.008, rough: 0.3 });
    for (const z of [-1, 1]) { k.pipe([[0, -0.05, z * 0.036], [0.004, hub[1] * 0.55, z * 0.045], [hub[0] * 0.55, hub[1] * 0.86, z * 0.05], [hub[0], hub[1], z * 0.05]], 0.0105, name, { seg: 16, sides: 10, rough: 0.3 }); k.cyl(0.011, 0.012, 'steel', { at: [hub[0], hub[1], z * 0.055], rot: [PI / 2, 0, 0], seg: 12 }); k.pipe([[0.05, top, z * 0.02], [0.05, top + 0.004, z * 0.1], [0.03, top + 0.035, z * 0.18], [0.0, top + 0.045, z * 0.29]], 0.011, 'steel', { seg: 18, sides: 10 }); k.rod([0.012, top + 0.041, z * 0.2], [-0.001, top + 0.045, z * 0.3], 0.0155, 'black', { sides: 12 }); if (!k.low) k.rod([0.055, top + 0.03, z * 0.14], [0.05, top + 0.025, z * 0.25], 0.005, 'steel'); }
    k.rod([0, top - 0.012, 0], [0.055, top, 0], 0.014, 'steel', o); if (!k.low) { k.cyl(0.028, 0.045, 'steel', { at: [0.075, 0.13, 0], rot: [0, 0, PI / 2 - lean], seg: 18 }); k.cyl(0.025, 0.006, 'white', { at: [0.099, 0.128, 0], rot: [0, 0, PI / 2 - lean], seg: 18, rough: 0.1 }); k.pipe([[0.052, top + 0.03, 0.14], [0.13, top - 0.02, 0.08], [0.09, 0.05, 0.03], [0.02, -0.06, 0.02]], 0.0025, 'black', { seg: 20, sides: 5 }); }
  }));
  const turn = (parent, x, y, back) => { const w = new THREE.Group(); w.position.set(x, y, 0); w.add(...baked(s, ['bicycle wheel', back], (k) => {
    const n = k.low ? 24 : 64; k.put(new THREE.TorusGeometry(R - 0.0165, 0.0165, k.low ? 6 : 10, n), 'black', { rough: 0.85 }); k.turn([[R - 0.03, -0.012], [R - 0.026, -0.012], [R - 0.026, 0.012], [R - 0.03, 0.012], [R - 0.046, 0.007], [R - 0.046, -0.007], [R - 0.03, -0.012]], 'steel', { rot: [PI / 2, 0, 0], seg: n }); k.cyl(0.014, 0.08, 'steel', { rot: [PI / 2, 0, 0], seg: 14 }); for (const z of [-1, 1]) k.cyl(0.026, 0.004, 'steel', { at: [0, 0, z * 0.028], rot: [PI / 2, 0, 0], seg: 16 });
    const m = k.low ? 12 : 32; for (let i = 0; i < m; i++) { const a = (i / m) * PI * 2, z = i % 2 ? 1 : -1, b = a + (i % 4 < 2 ? 1 : -1) * 0.9; k.rod([Math.cos(b) * 0.024, Math.sin(b) * 0.024, z * 0.028], [Math.cos(a) * (R - 0.045), Math.sin(a) * (R - 0.045), 0], k.low ? 0.003 : 0.0013, 'steel', { sides: 3 }); }
    if (back && !k.low) for (const [r, z] of [[0.034, 0.045], [0.028, 0.041]]) k.cyl(r, 0.003, 'iron', { at: [0, 0, z], rot: [PI / 2, 0, 0], seg: 20 });
  })); parent.add(w); return w; };
  g.wheels = [turn(g, XR, R, true), turn(bars, hub[0], hub[1], false)]; g.wheels[1].rotation.z = -lean;
  // Cranks, chain ring, chain, pedals.
  const crank = new THREE.Group(); crank.position.set(...BB); g.crank = crank; g.add(crank);
  crank.add(...baked(s, 'bicycle crank', (k) => { k.turn([[0.062, -0.002], [0.085, -0.002], [0.085, 0.002], [0.062, 0.002], [0.062, -0.002]], 'iron', { at: [0, 0, 0.045], rot: [PI / 2, 0, 0], seg: 40 }); for (let i = 0; i < 5; i++) k.group({ rot: [0, 0, i * 1.2566] }, () => k.box(0.07, 0.013, 0.004, 'steel', { at: [0.035, 0, 0.046], r: 0.001 })); if (!k.low) for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; k.box(0.006, 0.006, 0.003, 'iron', { at: [Math.cos(a) * 0.087, Math.sin(a) * 0.087, 0.045], rot: [0, 0, a], r: 0 }); } for (const z of [1, -1]) { k.prism(soften([[-0.014, -0.015], [0.014, -0.015], [0.01, 0.175], [-0.01, 0.175]], 0.008, 3), 0.011, 'steel', { at: [0, 0, z * 0.062], rot: [0, 0, z > 0 ? -PI / 2 : PI / 2], r: 0.003 }); } k.cyl(0.011, 0.14, 'steel', { rot: [PI / 2, 0, 0], seg: 12 }); }));
  g.add(...baked(s, 'bicycle chain', (k) => { const r1 = 0.087, r2 = 0.036, pts = [], [x1, y1] = BB; const tilt = Math.atan2(R - y1, XR - x1); for (let i = 0; i <= 14; i++) { const a = tilt - PI / 2 - (i / 14) * PI; pts.push([x1 + Math.cos(a + PI) * r1 * -1, y1 + Math.sin(a + PI) * r1 * -1, 0.045]); } for (let i = 0; i <= 8; i++) { const a = tilt + PI / 2 - (i / 8) * PI; pts.push([XR + Math.cos(a) * r2, R + Math.sin(a) * r2, 0.045]); } k.pipe(pts, 0.0035, 'black', { closed: true, seg: k.low ? 40 : 120, sides: 5, tension: 0.05 }); }));
  g.pedals = [1, -1].map((z) => { const q = new THREE.Group(); q.position.set(z * 0.165, 0, z * 0.115); q.add(...baked(s, 'bicycle pedal', (k) => { k.box(0.09, 0.014, 0.075, 'black', { r: 0.004 }); k.cyl(0.006, 0.09, 'steel', { rot: [PI / 2, 0, 0], seg: 8 }); for (const x of [-0.046, 0.046]) k.box(0.003, 0.009, 0.05, 'orange', { at: [x, 0, 0], r: 0 }); })); crank.add(q); return q; });
  g.gear = 2.6; g.pedal = (a) => { crank.rotation.z = -a; for (const q of g.pedals) q.rotation.z = a; return g; }; g.pedal(0.5);
  g.roll = roller(g, g.wheels, R, () => l / 1.75); g.scale.setScalar(l / 1.75);
  return g;
}

// ---------- road ----------

/** Road along x with its surface at y = 0 (the slab lies below). lanes: 2 has a broken line in the middle. .drive(d) lets the lines pass by. */
export function road(s, { l = 10, w = 2, lanes = 2, kerb = true } = {}) {
  const g = new THREE.Group(), t = 0.05 * w, asphalt = s.tone('grey').lerp(s.tone('black'), 0.62), dash = 0.4 * w, n = Math.ceil(l / (dash * 2)) + 1;
  g.add(...baked(s, ['road', l, w, kerb], (k) => {
    k.box(l, t, w, asphalt, { at: [0, -t / 2, 0], r: 0, tex: 'concrete', texSize: 0.5 * w, rough: 0.95, cast: false }); for (const z of [-1, 1]) k.box(l, 0.004, 0.022 * w, 'white', { at: [0, 0.001, z * w * 0.455], r: 0, rough: 0.8, cast: false });
    if (kerb) { const m = Math.max(2, Math.round(l / (0.3 * w))); for (const z of [-1, 1]) for (let i = 0; i < (k.low ? 1 : m); i++) { const q = k.low ? l : l / m; k.box(q * 0.995, t + 0.035 * w, 0.055 * w, 'concrete', { at: [-l / 2 + (i + 0.5) * q, (0.035 * w - t) / 2, z * w * 0.5275], r: 0.006 * w }); } }
  }));
  // The broken lines are redrawn when they move, cut off at both ends of the road.
  const rows = lanes - 1, P = new Float32Array(Math.max(1, rows * n) * 12), N = new Float32Array(P.length), I = []; for (let q = 0; q < rows * n; q++) { for (let j = 0; j < 4; j++) N[q * 12 + j * 3 + 1] = 1; I.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3); }
  const lines = new THREE.BufferGeometry(); lines.setAttribute('position', new THREE.BufferAttribute(P, 3)); lines.setAttribute('normal', new THREE.BufferAttribute(N, 3)); lines.setIndex(I);
  let gone = 0;
  g.drive = (d) => {
    gone = (gone + d) % (dash * 2);
    for (let j = 0, q = 0; j < rows; j++) for (let i = 0; i < n; i++, q += 12) { const x = -l / 2 + dash / 2 + i * dash * 2 - gone, a = Math.max(-l / 2, Math.min(l / 2, x)), b = Math.max(-l / 2, Math.min(l / 2, x + dash)), z = ((j + 1) / lanes - 0.5) * w * 0.91, h = 0.011 * w; P.set([a, 0.003, z + h, b, 0.003, z + h, b, 0.003, z - h, a, 0.003, z - h], q); }
    lines.attributes.position.needsUpdate = true; return g;
  };
  if (rows > 0) { const m = s.mesh(lines, 'white', { rough: 0.8, cast: false }); m.frustumCulled = false; g.add(m); g.drive(0); }
  return g;
}
