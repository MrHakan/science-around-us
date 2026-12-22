// Ships and boats. Part of the shared models: see ../props.js.
// All lie along x with the bow at +x and the waterline at y = 0; +z is the starboard side.
import * as THREE from '../../vendor/three.js';
import { baked, clamp, curve, mix, net, smooth, soften } from './places-kit.js';

const PI = Math.PI;

/**
 * Lines of a cargo ship 4 units long: breadth 2·B, draught T, depth above water D. full: how blunt (0 fast container
 * ship … 1 tanker). Every waterline runs from the stern profile over the parallel middle body to the stem; a bulb is
 * added in front, the counter with the transom hangs over the propeller behind. half(x, y): half breadth there.
 */
function lines({ B, T, D, full = 0, fore = 0.09, foreAt = 1.3 }) {
  const rise = (x) => 0.055 * smooth(0.7, 2, x) ** 1.5 + 0.02 * smooth(-1.4, -2, x);
  const stem = curve([[-T, 1.6 + 0.1 * full], [-0.82 * T, 1.76 + 0.05 * full], [-0.4 * T, 1.835], [0, 1.86], [0.5 * D, 1.91], [D, 1.965], [D + 0.12, 2.0]]);
  const stern = curve([[-T, -1.6], [-0.45 * T, -1.63], [-0.27 * T, -1.7], [-0.13 * T, -1.84], [0.02, -1.955], [0.4 * D, -1.985], [D, -2]]);
  const bulb = { x: 1.79, y: -0.56 * T, a: 0.185, b: 0.37 * T, c: 0.055 + 0.02 * full }, r = Math.min(0.55 * T, 0.13);
  const tip = (y) => { const q = 1 - ((y - bulb.y) / bulb.b) ** 2; return q > 0 ? bulb.x + bulb.a * Math.sqrt(q) : -9; }, front = (y) => Math.max(stem(y), tip(y));
  const half = (x, y) => {
    const h = clamp((y + T) / (T + D)), b = y < -T + r ? B - r + Math.sqrt(Math.max(0, r * r - (r - (y + T)) ** 2)) : B, xf = mix(mix(0.4, 1.16, full), mix(1.12, 1.34, full), h ** 1.2), xa = mix(mix(-0.3, -0.86, full), -1.45, smooth(0.25, 1, h)), e = stem(y), z = stern(y);
    let k = 1;
    if (x > xf) { const t = clamp((x - xf) / (e - xf)); k = (1 - t ** mix(1.7 + full, 2.5, h)) ** mix(1.15 - 0.35 * full, 0.8, h); }
    if (x < xa) { const t = clamp((xa - x) / (xa - z)), end = 0.045 + 0.8 * smooth(-0.24 * T, 0.75 * D, y); k = end + (1 - end) * (1 - t ** mix(1.45 + 0.5 * full, 2.6, h)) ** mix(1.1, 0.7, h); }
    const q = 1 - ((x - bulb.x) / bulb.a) ** 2 - ((y - bulb.y) / bulb.b) ** 2, w = b * k, v = x > 1.4 && q > 0 ? bulb.c * Math.sqrt(q) : 0;
    return Math.sqrt(w * w + v * v * (x > bulb.x ? 1 : smooth(1.45, bulb.x, x)));
  };
  return { B, T, D, rise, stem, stern, half, fore: (x) => fore * smooth(foreAt - 0.04, foreAt + 0.04, x), top: (x) => D + rise(x) };
}

/** Lays the two sides of a hull on the bench. part: 'under' (below the paint line at y = wl) or 'over'. */
function plating(k, L, part, name, { wl = 0.012, hole, ghost, ...opts } = {}) {
  const nu = k.low ? 26 : 66, { T, D } = L, low = k.low ? [-T, -T + 0.04, -T * 0.55, -T * 0.15] : [-T, -T + 0.004, -T + 0.014, -T + 0.03, -T + 0.055, -T + 0.09, -T * 0.55, -T * 0.42, -T * 0.32, -T * 0.23, -T * 0.15, -T * 0.07, 0], up = k.low ? [0.4 * D, D] : [0.12 * D, 0.28 * D, 0.45 * D, 0.62 * D, 0.8 * D, D];
  const ys = [...low, wl, ...up.filter((y) => y > wl + 0.004)], cut = low.length + 1, nv = ys.length + 1; // rows: middle line, the waterlines, top of the bulwark
  const ia = Math.round(nu * 0.26), ib = Math.round(nu * 0.76); // with a hole, two columns stand upright at its ends
  const S = net(nu, nv, (u, v, i, j) => {
    const w = 0.5 - 0.5 * Math.cos(u * PI), c = mix(u, w, 0.72), y = ys[clamp(j - 1, 0, ys.length - 1)], a = L.stern(y), b = Math.max(L.stem(y), L.half(1.95, y) > 1e-6 ? 1.95 : -9), tip = 1 - ((y + 0.56 * T) / (0.37 * T)) ** 2, e = Math.max(b > 1.94 ? L.stem(y) : b, tip > 0 ? 1.79 + 0.185 * Math.sqrt(tip) : -9), x = !hole ? mix(a, e, c) : i <= ia ? mix(a, hole[0], Math.sin((i / ia) * PI * 0.5) ** 1.3) : i <= ib ? mix(hole[0], hole[1], (i - ia) / (ib - ia)) : mix(hole[1], e, 1 - Math.cos(((i - ib) / (nu - ib)) * PI * 0.5) ** 1.3 * 1);
    const z = j === 0 ? 0 : i === nu ? 0 : L.half(x, y), lift = L.rise(x) * smooth(0, D, y);
    if (j === nv) { const f = L.fore(x); return [x + f * 0.3 * smooth(1.5, 2, x), y + lift + f, z + f * 0.32 * smooth(1.2, 1.8, x) * (i === nu ? 0 : 1)]; }
    return [x, y + lift, z];
  });
  const [j0, j1] = part === 'under' ? [0, cut] : [cut, nv];
  for (const sd of [1, -1]) k.group({ scale: [1, 1, sd] }, () => {
    if (hole && sd > 0) { k.put(S.piece(0, ia, j0, j1), name, opts); k.put(S.piece(ib, nu, j0, j1), name, opts); if (part === 'under') k.put(S.piece(ia, ib, 0, 3), name, { ...opts, side: 'double' }); if (ghost) k.put(S.piece(ia, ib, part === 'under' ? 3 : j0, j1), 'sky', { opacity: 0.09, rough: 0.3, cast: false, receive: false }); } else k.put(S.piece(0, nu, j0, j1), name, opts);
    // Transom and the underside of the counter.
    k.skin(4, j1 - j0, (u, v, i, j) => { const q = (j0 + j) * 3; return [S.P[q] - 0.012 * (1 - u * u), S.P[q + 1], S.P[q + 2] * u]; }, name, opts);
  });
  S.rim = (x0) => { const out = []; for (let i = 0; i <= nu; i++) { const q = (i * (nv + 1) + nv) * 3; if (S.P[q] > x0) out.push([S.P[q], S.P[q + 1], S.P[q + 2]]); } return out; }; // upper edge, for a cap rail
  return S;
}

/** Small piece of paint on the ship's side: from x to x + w and y to y + h. */
const mark = (k, L, x, y, w, h, name = 'white', sides = [1, -1]) => { for (const sd of sides) k.group({ scale: [1, 1, sd] }, () => k.skin(2, 1, (u, v) => { const X = x + u * w, Y = y + v * h; return [X, Y + L.rise(X) * smooth(0, L.D, Y), L.half(X, Y) + 0.0022]; }, name, { rough: 0.6, cast: false })); };
/** Ticks of the draught scale at bow, middle and stern, and the load line mark amidships. */
function marks(k, L, load = 0.045, open = false) {
  for (const x of [1.72, 0.3, -1.52]) for (let y = -0.72 * L.T; y < 0.1; y += 0.028) mark(k, L, x, y, Math.round(y / 0.028) % 5 ? 0.016 : 0.03, 0.006, 'white', open && x === 0.3 ? [-1] : [1, -1]);
  for (const sd of open ? [-1] : [1, -1]) k.group({ scale: [1, 1, sd] }, () => { const Z = L.half(0, load) + 0.002; k.skin(24, 1, (u, v) => { const a = u * PI * 2, r = v ? 0.026 : 0.021; return [Math.cos(a) * r, load + Math.sin(a) * r, Z]; }, 'white', { turn: true, side: 'double', rough: 0.6, cast: false }); k.box(0.078, 0.005, 0.001, 'white', { at: [0, load, Z], r: 0, cast: false }); k.box(0.004, 0.056, 0.001, 'white', { at: [0.062, load, Z], r: 0, cast: false }); for (const [q, y] of [[1, 0], [1, 0.014], [1, -0.014], [-1, 0.028], [1, -0.028]]) k.box(0.022, 0.004, 0.001, 'white', { at: [0.062 + q * 0.011, load + y, Z], r: 0, cast: false }); });
}

/** Deck plate from x0 to x1 at the height top(x) + dy, as wide as the hull there. */
const deckPlate = (k, L, x0, x1, dy, name, inset = 0.004, y = L.D, o = {}) => k.skin(k.low ? 10 : 36, 4, (u, v) => { const x = mix(x0, x1, u); return [x, L.top(x) + dy, (0.5 - v) * 2 * Math.max(0, L.half(x, y) - inset)]; }, name, { rough: 0.8, ...o });

/** Railing along points: posts, a hand rail and a wire. */
function railing(k, pts, h = 0.045, r = 0.0016, name = 'white') {
  if (k.low) return;
  const o = { sides: 3, rough: 0.5, cast: false }; pts.forEach((p, i) => { k.rod(p, [p[0], p[1] + h, p[2]], r, name, o); if (i) for (const q of [1, 0.62, 0.3]) { const a = pts[i - 1]; k.rod([a[0], a[1] + h * q, a[2]], [p[0], p[1] + h * q, p[2]], q === 1 ? r * 1.1 : r * 0.7, name, o); } });
}
const along = (L, x0, x1, n, side, inset = 0.012, dy = 0) => Array.from({ length: n + 1 }, (_, i) => { const x = mix(x0, x1, i / n); return [x, L.top(x) + dy, side * (L.half(x, L.D) - inset)]; });
const windowGlass = (k) => k.tone('glass').lerp(k.tone('night'), 0.8);

/** Bow gear: windlasses, anchors in their pockets, bollards, foremast. */
function bow(k, L, name = 'grey', y0) {
  const y = (x) => L.top(x) + y0;
  for (const z of [-0.09, 0.09]) { k.cyl(0.026, 0.05, name, { at: [1.52, y(1.52) + 0.035, z], rot: [PI / 2, 0, 0], seg: 14 }); k.cyl(0.034, 0.008, name, { at: [1.52, y(1.52) + 0.035, z + 0.03 * Math.sign(z)], rot: [PI / 2, 0, 0], seg: 14 }); k.box(0.07, 0.022, 0.085, name, { at: [1.515, y(1.52) + 0.011, z], r: 0.003 }); if (!k.low) k.rod([1.53, y(1.53) + 0.055, z], [1.68, y(1.68) + 0.004, z * 0.9], 0.006, 'iron'); }
  k.rod([1.42, y(1.42), 0], [1.42, y(1.42) + 0.33, 0], 0.012, 'white', { r2: 0.006, sides: 8 }); if (k.low) return;
  k.box(0.03, 0.006, 0.09, 'white', { at: [1.43, y(1.42) + 0.24, 0], r: 0 }); k.ball(0.008, 'yellow', { at: [1.44, y(1.42) + 0.3, 0], seg: 8 }); for (const z of [-1, 1]) k.rod([1.42, y(1.42) + 0.2, 0], [1.36, y(1.36), z * 0.09], 0.004, 'white');
  for (const x of [1.36, 1.62]) for (const z of [-1, 1]) for (const q of [0, 0.022]) k.cyl(0.007, 0.022, 'black', { at: [x + q, y(x) + 0.011, z * (L.half(x, L.D) - 0.045)], seg: 10 });
  for (const sd of [1, -1]) { const x = 1.665, Y = L.D * 0.62, Z = L.half(x, Y), lean = Math.atan2(L.half(x, Y + 0.03) - L.half(x, Y - 0.03), 0.06), yaw = Math.atan2(L.half(x - 0.03, Y) - L.half(x + 0.03, Y), 0.06); k.group({ at: [x, Y + L.rise(x) * 0.6, sd * Z], scale: [1, 1, sd] }, () => k.group({ rot: [0, yaw, 0] }, () => k.group({ rot: [lean, 0, 0] }, () => { k.turn([[0.017, -0.004], [0.026, 0.002], [0.022, 0.007], [0.015, 0.003]], 'iron', { at: [0, 0.03, 0], rot: [PI / 2, 0, 0], seg: 16 }); k.box(0.009, 0.062, 0.009, 'black', { at: [0, 0.004, 0.008], r: 0.002 }); k.box(0.05, 0.011, 0.012, 'black', { at: [0, -0.028, 0.009], r: 0.003 }); for (const q of [-1, 1]) k.prism([[0, 0], [0.012, 0], [0.004, 0.036]], 0.008, 'black', { at: [q * 0.024 - 0.006, -0.026, 0.01], r: 0.001 }); }))); }
}

/** House with rows of windows: from x0 to x1, z ± w, y0 up, `levels` decks of height lh. */
function deckhouse(k, x0, x1, w, y0, levels, lh, name = 'white') {
  const glass = windowGlass(k), h = levels * lh, xm = (x0 + x1) / 2;
  k.box(x1 - x0, h, w * 2, name, { at: [xm, y0 + h / 2, 0], r: 0.006, rough: 0.55 });
  for (let i = 1; i <= levels; i++) k.box(x1 - x0 + 0.03, 0.006, w * 2 + 0.03, name, { at: [xm, y0 + i * lh, 0], r: 0, rough: 0.55, shade: 0.95 });
  if (k.low) return;
  const nz = Math.max(3, Math.round((w * 2) / 0.062)), nx = Math.max(2, Math.round((x1 - x0) / 0.075));
  for (let i = 0; i < levels; i++) {
    const y = y0 + (i + 0.55) * lh;
    for (let j = 0; j < nz; j++) { const z = ((j + 0.5) / nz - 0.5) * w * 1.92; k.box(0.002, lh * 0.32, 0.024, glass, { at: [x1 + 0.0006, y, z], r: 0, rough: 0.1, cast: false }); if (j % 2) k.box(0.002, lh * 0.32, 0.024, glass, { at: [x0 - 0.0006, y, z], r: 0, rough: 0.1, cast: false }); }
    for (const sd of [1, -1]) { for (let j = 0; j < nx; j++) { const x = mix(x0, x1, (j + 0.5) / nx); if (j === 0) k.box(0.028, lh * 0.72, 0.002, name, { at: [x, y0 + (i + 0.4) * lh, sd * (w + 0.0008)], r: 0, shade: 0.8, cast: false }); else k.box(0.024, lh * 0.32, 0.002, glass, { at: [x, y, sd * (w + 0.0006)], r: 0, rough: 0.1, cast: false }); } }
    if (i) for (const sd of [1, -1]) railing(k, [[x0 - 0.012, y0 + i * lh, sd * (w + 0.013)], [xm, y0 + i * lh, sd * (w + 0.013)], [x1 + 0.012, y0 + i * lh, sd * (w + 0.013)]], lh * 0.42, 0.0012);
  }
}
/** Wheelhouse with leaning windows all round, wings out to the ship's sides, and the mast with its radars. */
function wheelhouse(k, x0, x1, w, wing, y, h, name = 'white') {
  const glass = windowGlass(k), xm = (x0 + x1) / 2, L = x1 - x0;
  k.box(L * 0.55, 0.008, wing * 2, name, { at: [x1 - L * 0.3, y, 0], r: 0.002, rough: 0.55 });
  k.box(L, h, w * 2, name, { at: [xm, y + h / 2, 0], r: 0.005, rough: 0.55 }); k.box(L + 0.035, 0.012, w * 2 + 0.04, name, { at: [xm + 0.004, y + h, 0], r: 0.003, rough: 0.55 });
  const band = [y + h * 0.42, y + h * 0.86], n = k.low ? 1 : 9, lean = 0.012;
  k.prism([[0, band[0]], [0.004, band[0]], [0.004 + lean, band[1]], [0, band[1]]], w * 1.94, glass, { at: [x1, 0, 0], r: 0, rough: 0.08 }); for (const sd of [1, -1]) k.box(L * 0.8, band[1] - band[0], 0.006, glass, { at: [xm + L * 0.06, (band[0] + band[1]) / 2, sd * w], r: 0, rough: 0.08 });
  if (!k.low) { for (let i = 0; i <= n; i++) k.rod([x1 + 0.005, band[0], (i / n - 0.5) * w * 1.94], [x1 + 0.005 + lean, band[1], (i / n - 0.5) * w * 1.94], 0.0022, name, { sides: 4 }); for (const sd of [1, -1]) for (const q of [-0.3, 0, 0.3]) k.box(0.005, band[1] - band[0], 0.009, name, { at: [xm + L * (0.06 + q), (band[0] + band[1]) / 2, sd * w], r: 0 }); }
  // Wings: solid rail in front, open behind; small house for the pilot's controls at the end.
  for (const sd of [1, -1]) { const zc = sd * (w + wing) / 2; k.box(0.006, h * 0.42, wing - w, name, { at: [x1 - L * 0.03, y + h * 0.21, zc], r: 0, rough: 0.55 }); k.box(L * 0.55, h * 0.42, 0.006, name, { at: [x1 - L * 0.3, y + h * 0.21, sd * wing], r: 0, rough: 0.55 }); if (!k.low) { k.rod([x1 - L * 0.5, y, sd * (wing - 0.02)], [x1 - L * 0.5, y - 0.09, sd * w * 0.98], 0.004, name); k.box(0.012, 0.012, 0.008, sd > 0 ? 'green' : 'red', { at: [x1 - L * 0.06, y + h * 0.3, sd * (wing + 0.005)], r: 0, rough: 0.2 }); } }
  const t = y + h + 0.006; k.prism([[-0.02, 0], [0.02, 0], [0.008, 0.17], [-0.008, 0.17]], 0.03, name, { at: [xm, t, 0], r: 0.002, rough: 0.55 });
  k.box(0.02, 0.006, 0.11, name, { at: [xm + 0.005, t + 0.1, 0], r: 0 }); k.box(0.012, 0.012, 0.12, 'white', { at: [xm + 0.02, t + 0.125, 0], r: 0.003 }); k.box(0.01, 0.01, 0.08, 'white', { at: [xm + 0.018, t + 0.072, 0], r: 0.003 });
  if (k.low) return;
  railing(k, [[x0, t, w], [xm, t, w], [x1, t, w], [x1, t, 0], [x1, t, -w], [xm, t, -w], [x0, t, -w], [x0, t, 0], [x0, t, w]], 0.032, 0.0011); k.ball(0.02, 'white', { at: [xm - 0.05, t + 0.03, w * 0.6], seg: 14 }); k.ball(0.014, 'white', { at: [xm - 0.05, t + 0.022, -w * 0.6], seg: 12 }); for (const z of [-0.045, 0.045]) k.rod([xm, t + 0.1, z], [xm, t + 0.2, z], 0.0012, 'white', { sides: 3 });
}
/** Funnel with a black top, a coloured band and pipes. */
function funnel(k, x, y, h, lx, lz, name) {
  const O = soften([[-lx, -lz], [lx, -lz], [lx, lz], [-lx, lz]], [lx * 0.5, lx * 0.95, lx * 0.95, lx * 0.5], k.low ? 2 : 5), tube = (y0, y1, c, w = 1) => k.prism(O.map(([a, b]) => [a * w, b * w]), y1 - y0, c, { rot: [-PI / 2, 0, 0], at: [x, (y0 + y1) / 2, 0], r: 0.002, rough: 0.5 });
  tube(y, y + h * 0.84, name); tube(y + h * 0.4, y + h * 0.62, 'white', 1.02); tube(y + h * 0.84, y + h, 'black');
  for (const [a, b] of [[-0.4, 0.3], [0.1, -0.3], [0.3, 0.35]]) k.cyl(lz * 0.14, h * 0.1, 'iron', { at: [x + a * lx, y + h * 1.04, b * lz], seg: 10 });
}
/** Propeller about x: twisted blades on a boss. */
const screw = (k, r, blades = 4, name = 'gold') => {
  k.turn([[0, -0.3], [0.13, -0.2], [0.17, 0.05], [0.16, 0.25], [0, 0.3]].map(([a, b]) => [a * r, b * r]), name, { rot: [0, 0, PI / 2], seg: 16 });
  for (let i = 0; i < blades; i++) k.group({ rot: [(i / blades) * PI * 2, 0, 0] }, () => k.skin(k.low ? 3 : 8, k.low ? 2 : 5, (u, v) => { const q = mix(0.13, 1, u), w = 0.36 * Math.sqrt(Math.max(0, 1 - ((u - 0.55) / 0.62) ** 2)) * (u > 0.97 ? 0.45 : 1), p = Math.atan2(0.32, q), a = (v - 0.5) * 2 * w + 0.22 * u * u; return [a * r * Math.sin(p), Math.cos(a * Math.cos(p) / Math.max(q, 0.3)) * q * r, Math.sin(a * Math.cos(p) / Math.max(q, 0.3)) * q * r]; }, name, { side: 'double', rough: 0.3 }));
};
function rudder(k, L) {
  const T = L.T, foil = [[0.05, 0], [0.042, 0.009], [0.015, 0.012], [-0.03, 0.007], [-0.06, 0], [-0.03, -0.007], [0.015, -0.012], [0.042, -0.009]];
  k.prism(foil, T * 0.78, 'brick', { rot: [-PI / 2, 0, 0], at: [-1.845, -0.57 * T, 0], r: 0.001, rough: 0.8 }); k.cyl(0.012, T * 0.24, 'brick', { at: [-1.835, -0.1 * T, 0], seg: 10, rough: 0.8 }); k.cyl(0.02, 0.05, 'brick', { at: [-1.625, -0.63 * T, 0], rot: [0, 0, PI / 2], seg: 12, rough: 0.8 });
}
function withScrew(s, g, L, blades) {
  const p = new THREE.Group(); p.position.set(-1.675, -0.63 * L.T, 0); p.add(...baked(s, ['screw', L.T, blades], (k) => screw(k, L.T * 0.34, blades)));
  g.add(p); g.screw = p; g.spin = (a) => { p.rotation.x = a; return g; };
}

// ---------- container ship ----------

/** Container with ribs on the sides that can be seen. at: middle of its floor. sides: which of [+z, -z, top, +x, -x]. */
function container(k, [x, y, z], [l, h, w], name, see) {
  k.box(l - 0.006, h - 0.004, w - 0.004, name, { at: [x, y + h / 2, z], r: 0, rough: 0.6 }); if (k.low) return;
  const ribs = 11, tone = k.tone(name), post = 0.006;
  const wave = (q) => (q % 4 < 2 ? 0.0032 : 0);
  for (const sd of [1, -1]) if (see[sd > 0 ? 0 : 1]) k.skin(ribs * 2, 1, (u, v, i) => { const a = (Math.floor(i / 2) + (i % 2) * 0.6) / ribs, X = (Math.min(1, a) - 0.5) * (l - 0.026) * sd; return [x + X, y + 0.006 + v * (h - 0.014), z + sd * (w / 2 - 0.0005 + wave(i + 1))]; }, tone, { rough: 0.6 });
  if (see[2]) k.skin(ribs * 2, 1, (u, v, i) => { const a = (Math.floor(i / 2) + (i % 2) * 0.6) / ribs; return [x + (Math.min(1, a) - 0.5) * (l - 0.026), y + h - 0.003 + wave(i + 1) * 0.5, z + (0.5 - v) * (w - 0.014)]; }, tone, { rough: 0.6 });
  for (const sd of [1, -1]) { if (!see[sd > 0 ? 0 : 1] && !see[2]) continue; for (const e of [-1, 1]) k.box(post, h - 0.002, post, tone, { at: [x + e * (l / 2 - post / 2 - 0.002), y + h / 2, z + sd * (w / 2 - post / 2 + 0.001)], r: 0, shade: 0.85, rough: 0.6 }); k.box(l - 0.006, post, post, tone, { at: [x, y + h - post / 2, z + sd * (w / 2 - post / 2 + 0.001)], r: 0, shade: 0.85, rough: 0.6 }); }
  for (const e of [-1, 1]) if (see[e > 0 ? 3 : 4]) for (const q of [-0.32, -0.14, 0.14, 0.32]) k.rod([x + e * (l / 2 - 0.001), y + 0.008, z + q * w], [x + e * (l / 2 - 0.001), y + h - 0.008, z + q * w], 0.0016, 'steel', { sides: 3 });
}

/**
 * Container ship along x, waterline at y = 0, draught 0.3 for l = 4. .hull is the painted side above the water;
 * cargo: false shows the closed hatch covers. .spin(angle) turns the propeller.
 */
export function ship(s, { l = 4, hull = 'physics', deck, cargo = true, seed = 3 } = {}) {
  const g = new THREE.Group(), L = lines({ B: 0.385, T: 0.3, D: 0.27, full: 0.3, fore: 0.1, foreAt: 1.33 });
  [g.hull] = baked(s, ['ship side', hull], (k) => plating(k, L, 'over', hull, { rough: 0.45, side: 'double' }));
  g.add(g.hull, ...baked(s, ['ship', hull, deck, cargo, seed], (k) => {
    const floor = deck || k.tone('green').lerp(k.tone('grey'), 0.55), H0 = -0.99, bay = 0.482, bw = 0.103, bh = 0.106, cy = L.D + 0.075;
    const side = plating(k, L, 'under', 'brick', { rough: 0.8 });
    deckPlate(k, L, -1.995, 1.34, -0.006, floor); deckPlate(k, L, 1.33, 1.96, 0.045, floor, 0.004); k.box(0.012, 0.075, L.half(1.33, L.D) * 2 - 0.01, 'white', { at: [1.335, L.top(1.33) + 0.02, 0], r: 0, rough: 0.6 });
    if (!k.low) { marks(k, L); const rim = side.rim(1.36); k.pipe([...rim, ...rim.slice(0, -1).reverse().map(([a, b, c]) => [a, b, -c])], 0.0045, 'white', { seg: 90, sides: 5, tension: 0.2, rough: 0.6 }); }
    // Hatches: coaming, covers in panels with ribs; walkways left free on both sides.
    const bays = 5; for (let i = 0; i < bays; i++) {
      const x = H0 + (i + 0.5) * bay, w = Math.min(0.315, L.half(x + bay / 2, L.D) - 0.07); k.box(bay - 0.03, 0.056, w * 2 - 0.02, 'grey', { at: [x, L.D + 0.028, 0], r: 0, rough: 0.7 });
      for (const q of [-1, 0, 1]) k.box((bay - 0.028) / 3 - 0.004, 0.018, w * 2, 'grey', { at: [x + (q * (bay - 0.028)) / 3, L.D + 0.064, 0], r: 0.003, shade: 1.15, rough: 0.6 });
      if (!k.low) { for (const sd of [1, -1]) for (let j = 0; j < 7; j++) k.box(0.005, 0.05, 0.014, 'grey', { at: [x + (j - 3) * 0.07, L.D + 0.028, sd * (w - 0.004)], r: 0 }); if (!cargo) for (let j = 1; j < 12; j++) k.box(0.006, 0.006, w * 1.9, 'grey', { at: [x + (j / 12 - 0.5) * (bay - 0.03), L.D + 0.075, 0], r: 0, shade: 1.05 }); }
      // Lashing bridge between the bays.
      if (!k.low) for (const z of [-0.33, 0.33]) if (Math.abs(z) < w + 0.04) k.box(0.012, 0.19, 0.012, 'white', { at: [x + bay / 2, L.D + 0.09, z * (w / 0.315)], r: 0, rough: 0.6 });
    }
    if (cargo) {
      let n = seed * 7.13; const dice = () => { n += 1; const q = Math.sin(n * 12.9898) * 43758.5453; return q - Math.floor(q); }, names = ['orange', 'teal', 'blue', 'brick', 'white', 'grey', 'green', 'yellow', 'blue', 'brick'], stack = [];
      for (let i = 0; i < bays; i++) { const x = H0 + (i + 0.5) * bay, w = Math.min(0.315, L.half(x + bay / 2, L.D) - 0.07), m = Math.floor((w * 2 + 0.01) / bw); stack.push(Array.from({ length: m }, (_, j) => ({ x, z: (j - (m - 1) / 2) * bw, h: Math.min(3, 1 + Math.floor(dice() * 2.6) + (i > 0 && i < 4 ? 1 : 0)) }))); }
      stack.forEach((row, i) => row.forEach((c, j) => { for (let t = 0; t < c.h; t++) container(k, [c.x, cy + t * bh, c.z], [bay - 0.018, bh, bw], names[Math.floor(dice() * names.length)], [(row[j + 1]?.h || 0) <= t, (row[j - 1]?.h || 0) <= t, t === c.h - 1, true, true].map((v, q) => (q < 3 ? v : v && (((stack[i + (q === 3 ? 1 : -1)] || [])[j]?.h) || 0) <= t))); }));
    }
    // House, bridge, funnel, lifeboat, mooring gear.
    deckhouse(k, -1.5, -1.16, 0.29, L.D + 0.005, 5, 0.112); wheelhouse(k, -1.44, -1.17, 0.24, 0.385, L.D + 0.572, 0.12);
    k.box(0.24, 0.26, 0.3, 'white', { at: [-1.62, L.D + 0.13, 0], r: 0.006, rough: 0.55 }); funnel(k, -1.62, L.D + 0.26, 0.42, 0.085, 0.1, hull);
    k.group({ at: [-1.86, L.D + 0.17, -0.13], rot: [0, 0, 0.5] }, () => { k.skin(k.low ? 6 : 12, k.low ? 6 : 12, (u, v) => { const x = (u * 2 - 1) * 0.12, q = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 2.6)), a = v * PI * 2; return [x, Math.sin(a) * 0.038 * q, Math.cos(a) * 0.04 * q]; }, 'orange', { wrap: true, turn: true, rough: 0.4 }); k.box(0.05, 0.022, 0.05, 'orange', { at: [0.05, 0.036, 0], r: 0.006, rough: 0.4 }); });
    for (const z of [-0.18, -0.08]) { k.rod([-1.72, L.D, z], [-1.76, L.D + 0.19, z], 0.006, 'white'); k.rod([-1.76, L.D + 0.19, z], [-1.97, L.D + 0.07, z], 0.006, 'white'); k.rod([-1.95, L.D, z], [-1.95, L.D + 0.08, z], 0.005, 'white'); }
    bow(k, L, 'grey', 0.045);
    if (!k.low) {
      k.cyl(0.024, 0.08, 'grey', { at: [-1.82, L.top(-1.82) + 0.03, 0.13], rot: [PI / 2, 0, 0], seg: 14 }); k.box(0.06, 0.012, 0.1, 'grey', { at: [-1.82, L.top(-1.82) + 0.006, 0.13], r: 0 }); for (const z of [-0.26, 0.26]) for (const q of [0, 0.022]) k.cyl(0.007, 0.022, 'black', { at: [-1.9 + q, L.top(-1.9) + 0.01, z], seg: 10 });
      for (const sd of [1, -1]) railing(k, along(L, -1.985, 1.31, 38, sd)); railing(k, Array.from({ length: 9 }, (_, i) => [-1.988, L.top(-1.988), mix(-0.32, 0.32, i / 8)]));
      k.box(0.2, 0.01, 0.05, 'steel', { at: [-1.02, L.D + 0.02, 0.36], r: 0 }); // stowed gangway
    }
    rudder(k, L);
  }));
  withScrew(s, g, L, 5); g.scale.setScalar(l / 4);
  return g;
}

// ---------- tanker ----------

/**
 * Oil or chemical tanker, waterline at y = 0. cutaway: true opens the starboard side (+z): double bottom, bulkheads
 * and the cargo tanks from aft (0) to fore can be seen. .fill(i, 0–1) sets the level of tank i (no i: all of them);
 * .tanks: [{ x, y0, y1, level }] in the model's own units (4 long). liquid: colour of the cargo.
 */
export function tanker(s, { l = 4, hull = 'brown', deck, cutaway = false, tanks = 6, liquid, level = 0.85 } = {}) {
  const g = new THREE.Group(), L = lines({ B: 0.36, T: 0.24, D: 0.15, full: 1, fore: 0.05, foreAt: 1.5 }), X0 = -0.94, X1 = 1.22, len = (X1 - X0) / tanks, y0 = -L.T + 0.042, y1 = L.D - 0.012, side = L.B - 0.042, HOP = 0.075;
  const wide = (y) => side - Math.max(0, HOP - (y - y0)) * 0.9; // lower corner of the tank: the sloping hopper plate
  const paint = hull === 'brown' ? s.tone('black').lerp(s.tone('physics'), 0.18) : hull;
  const outside = baked(s, ['tanker side', hull, cutaway], (k) => plating(k, L, 'over', paint, { rough: 0.45, ghost: true, hole: cutaway && [X0 - 0.03, X1 + 0.03] })); g.hull = outside[0]; // the second piece is the see-through skin of the cut-away
  g.add(...outside, ...baked(s, ['tanker', hull, deck, cutaway, tanks], (k) => {
    const floor = deck || k.tone('brick').lerp(k.tone('grey'), 0.35), y = L.D;
    plating(k, L, 'under', 'brick', { rough: 0.8, ghost: true, hole: cutaway && [X0 - 0.03, X1 + 0.03] });
    if (cutaway) {
      deckPlate(k, L, -1.995, X0 - 0.02, -0.004, floor); deckPlate(k, L, X1 + 0.02, 1.7, -0.004, floor);
      k.skin(k.low ? 6 : 24, 2, (u, v) => { const x = mix(X0 - 0.021, X1 + 0.021, u); return [x, L.top(x) - 0.004, -v * (L.half(x, L.D) - 0.004)]; }, floor, { rough: 0.8 });
      // Inside: inner bottom, bulkhead on the middle line, bulkheads across; cut plates are painted.
      const cut = 'yellow', inner = 'grey', mid = (X0 + X1) / 2, span = X1 - X0, levels = [0.004, 0.02, 0.045, 0.08, 0.14, 0.22, L.T + L.D - 0.008].map((q) => q - L.T), shell = (x) => levels.map((q) => [L.half(x, q) - 0.004, q]);
      // The whole section of the ship (at both ends) or only the ring between the tank and the outer skin (at every bulkhead).
      const plate = (x, t, c, ring) => k.prism(ring ? [[0, -L.T + 0.004], ...shell(x), [side, y - 0.008], [side, y0 + HOP], [wide(y0), y0], [0, y0]] : [[0, -L.T + 0.004], ...shell(x), [0, y - 0.008]], t, c, { rot: [0, -PI / 2, 0], at: [x, 0, 0], rough: 0.7 }); k.box(span + 0.04, 0.008, L.B - 0.05, inner, { at: [mid, y0 - 0.004, (L.B - 0.05) / 2], r: 0, rough: 0.7 }); k.box(span + 0.04, y - y0, 0.012, inner, { at: [mid, (y + y0) / 2 - 0.004, -0.006], r: 0, rough: 0.7, shade: 1.12 }); k.box(span + 0.04, 0.01, 0.014, cut, { at: [mid, y - 0.004, -0.004], r: 0 });
      for (let i = 0; i <= tanks; i++) { const x = X0 + i * len; { plate(x, 0.008, inner, true); const out = [[-0.0, y0], [wide(y0), y0], [side, y0 + HOP], [side, y - 0.006], [0, y - 0.006]]; k.prism(out, 0.012, inner, { rot: [0, -PI / 2, 0], at: [x, 0, 0], rough: 0.7, shade: 1.05 }); k.rod([x, y0 + HOP, side], [x, y - 0.008, side], 0.007, cut, { sides: 4 }); k.rod([x, y - 0.007, 0], [x, y - 0.007, side], 0.007, cut, { sides: 4 }); k.rod([x, y0, wide(y0)], [x, y0 + HOP, side], 0.007, cut, { sides: 4 }); } }
      for (const x of [X0 - 0.024, X1 + 0.024]) { plate(x, 0.01, inner); if (!k.low) k.pipe([...shell(x), [0, y - 0.008]].map(([z, q]) => [x + Math.sign(x) * -0.004, q, z]), 0.004, cut, { sides: 4, tension: 0.02, seg: 24 }); }
      const m = k.low ? tanks : tanks * 5; for (let i = 0; i <= m; i++) k.box(0.005, 0.032, L.B - 0.1, inner, { at: [mix(X0, X1, i / m), -L.T + 0.021, (L.B - 0.1) / 2], r: 0, shade: 0.85 }); // floors of the double bottom
      if (!k.low) for (let i = 0; i < tanks; i++) for (const q of [0.25, 0.5, 0.75]) k.box(0.005, y - y0 - 0.02, 0.014, inner, { at: [X0 + (i + q) * len, (y + y0) / 2, 0.007], r: 0, shade: 0.95 });
    } else deckPlate(k, L, -1.995, 1.7, -0.004, floor);
    if (!k.low) marks(k, L, 0.03, cutaway);
    k.skin(k.low ? 8 : 24, 1, (u, v) => { const x = mix(1.5, 1.955, u); return [x, L.top(x) + 0.028, (0.5 - v) * 2 * Math.max(0, L.half(x, L.D) - 0.012 * smooth(1.6, 1.9, x))]; }, floor, { rough: 0.8 }); k.box(0.01, 0.034, L.half(1.5, y) * 2 - 0.004, 'white', { at: [1.5, L.top(1.5) + 0.014, 0], r: 0, rough: 0.6 });
    // On deck: cargo lines fore and aft, the manifold amidships, hose cranes, catwalk, tank hatches and vents.
    const z0 = cutaway ? -0.17 : 0, pipes = cutaway ? [-0.05, -0.085, -0.12] : [-0.075, -0.04, 0.04, 0.075], py = y + 0.038, mid = 0.16;
    pipes.forEach((z, i) => k.rod([-1.1, py, z], [X1 - 0.06 - i * 0.09, py, z], 0.0095, i % 2 ? 'steel' : 'grey', { sides: k.low ? 5 : 10 }));
    if (!k.low) for (let x = -1.05; x < X1 - 0.1; x += 0.13) k.box(0.008, 0.034, cutaway ? 0.1 : 0.19, 'grey', { at: [x, y + 0.016, cutaway ? -0.085 : 0], r: 0 });
    for (let i = 0; i < 4; i++) { const x = mid + (i - 1.5) * 0.05, a = -L.B + 0.05, b = cutaway ? -0.03 : L.B - 0.05; k.rod([x, py + 0.026, a], [x, py + 0.026, b], 0.009, 'steel', { sides: k.low ? 5 : 10 }); for (const z of cutaway ? [a] : [a, b]) { k.cyl(0.017, 0.01, 'steel', { at: [x, py + 0.026, z], rot: [PI / 2, 0, 0], seg: 14 }); if (!k.low) { k.cyl(0.013, 0.004, 'red', { at: [x, py + 0.058, z - Math.sign(z) * 0.045], seg: 12 }); k.rod([x, py + 0.03, z - Math.sign(z) * 0.045], [x, py + 0.058, z - Math.sign(z) * 0.045], 0.003, 'steel'); } } }
    for (const sd of cutaway ? [-1] : [-1, 1]) { k.box(0.26, 0.008, 0.06, 'grey', { at: [mid, y + 0.014, sd * (L.B - 0.055)], r: 0 }); }
    for (const [x, sd] of cutaway ? [[mid - 0.18, -1]] : [[mid - 0.18, -1], [mid - 0.18, 1]]) { k.cyl(0.018, 0.16, 'white', { at: [x, y + 0.08, sd * 0.2], seg: 14, rough: 0.5 }); k.box(0.035, 0.03, 0.035, 'white', { at: [x, y + 0.165, sd * 0.2], r: 0.004 }); k.rod([x, y + 0.175, sd * 0.2], [x + 0.3, y + 0.2, sd * 0.2], 0.01, 'white', { r2: 0.006, sides: 8 }); if (!k.low) { k.rod([x + 0.02, y + 0.14, sd * 0.2], [x + 0.14, y + 0.184, sd * 0.2], 0.005, 'steel'); k.rod([x + 0.295, y + 0.198, sd * 0.2], [x + 0.295, y + 0.13, sd * 0.2], 0.0012, 'black', { sides: 3 }); } }
    if (!cutaway) { k.box(X1 + 1.05, 0.006, 0.036, 'grey', { at: [(X1 - 1.05) / 2 + 0.02, y + 0.075, z0], r: 0, shade: 1.15 }); for (const q of [-0.018, 0.018]) railing(k, Array.from({ length: 22 }, (_, i) => [mix(-1.02, X1 + 0.02, i / 21), y + 0.078, q]), 0.034, 0.0011); if (!k.low) for (let x = -1; x < X1; x += 0.26) k.box(0.006, 0.075, 0.03, 'grey', { at: [x, y + 0.037, 0], r: 0 }); }
    for (let i = 0; i < tanks; i++) for (const sd of cutaway ? [-1] : [-1, 1]) { const x = X0 + (i + 0.22) * len; k.cyl(0.021, 0.022, 'white', { at: [x, y + 0.011, sd * 0.24], seg: 16, rough: 0.6 }); k.cyl(0.025, 0.006, 'grey', { at: [x, y + 0.024, sd * 0.24], seg: 16 }); if (!k.low) { k.rod([x + 0.2, y, sd * 0.16], [x + 0.2, y + 0.075, sd * 0.16], 0.004, 'white'); k.cyl(0.009, 0.012, 'red', { at: [x + 0.2, y + 0.08, sd * 0.16], seg: 10 }); for (const q of [0.6, 0.72]) k.cyl(0.006, 0.012, 'grey', { at: [X0 + (i + q) * len, y + 0.006, sd * 0.28], seg: 8 }); } }
    deckhouse(k, -1.66, -1.3, 0.25, y + 0.005, 5, 0.078); wheelhouse(k, -1.58, -1.3, 0.2, 0.36, y + 0.402, 0.085); k.box(0.2, 0.16, 0.26, 'white', { at: [-1.78, y + 0.08, 0], r: 0.005, rough: 0.55 }); funnel(k, -1.77, y + 0.16, 0.27, 0.065, 0.075, hull === 'brown' ? 'physics' : hull);
    k.group({ at: [-1.52, y + 0.12, -0.305], scale: 0.75 }, () => { k.skin(k.low ? 6 : 12, k.low ? 6 : 12, (u, v) => { const q = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 2.6)), a = v * PI * 2; return [(u * 2 - 1) * 0.12, Math.sin(a) * 0.038 * q, Math.cos(a) * 0.036 * q]; }, 'orange', { wrap: true, turn: true, rough: 0.4 }); });
    if (!cutaway) k.group({ at: [-1.52, y + 0.12, 0.305], scale: 0.75 }, () => k.skin(k.low ? 6 : 12, k.low ? 6 : 12, (u, v) => { const q = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 2.6)), a = v * PI * 2; return [(u * 2 - 1) * 0.12, Math.sin(a) * 0.038 * q, Math.cos(a) * 0.036 * q]; }, 'orange', { wrap: true, turn: true, rough: 0.4 }));
    bow(k, { ...L, top: (x) => L.top(x) }, 'grey', 0.028);
    for (const sd of [1, -1]) { if (cutaway && sd > 0) { railing(k, along(L, -1.985, X0 - 0.04, 11, sd), 0.036, 0.0013); continue; } railing(k, along(L, -1.985, 1.48, 40, sd), 0.036, 0.0013); } railing(k, Array.from({ length: 9 }, (_, i) => [-1.988, L.top(-1.988), mix(-0.3, 0.3, i / 8)]), 0.036, 0.0013);
    rudder(k, L);
  }));
  // The cargo: one block of liquid in every tank, redrawn when its level changes.
  const store = Array.from({ length: tanks }, (_, i) => ({ x: X0 + (i + 0.5) * len, y0, y1, level: 0 })), bodies = []; g.tanks = store;
  if (cutaway) {
    const rows = [0, 0.5, 1];
    for (let i = 0; i < tanks; i++) {
      const geometry = new THREE.BufferGeometry(), P = new Float32Array(((rows.length + 1) * 2 + (rows.length + 1) * 2 * 2 + 4) * 3), I = [];
      // Front (3 strips of 2 corners), two ends, top.
      for (let j = 0; j < 3; j++) { const a = j * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } for (const e of [0, 1]) for (let j = 0; j < 3; j++) { const a = 8 + e * 8 + j * 2; if (e) I.push(a, a + 2, a + 3, a, a + 3, a + 1); else I.push(a, a + 3, a + 2, a, a + 1, a + 3); } I.push(24, 25, 26, 24, 26, 27);
      geometry.setAttribute('position', new THREE.BufferAttribute(P, 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); geometry.setIndex(I);
      const m = s.mesh(geometry, liquid || s.tone('orange').lerp(s.tone('brown'), 0.4), { rough: 0.4, side: 'double', cast: false }); m.frustumCulled = false; g.add(m); bodies.push(m);
    }
  }
  g.fill = (i, q) => {
    if (q === undefined) { store.forEach((_, j) => g.fill(j, i)); return g; }
    const t = store[i]; t.level = clamp(q); const m = bodies[i]; if (!m) return g;
    m.visible = t.level > 0.004; const a = t.x - len / 2 + 0.0065, b = t.x + len / 2 - 0.0065, top = mix(y0, y1, t.level), P = m.geometry.attributes.position.array, ys = [y0 + 0.001, Math.min(top, y0 + HOP * 0.5), Math.min(top, y0 + HOP), top], v = []; const zi = 0.0005;
    for (const y of ys) v.push(a, y, wide(y) - 0.001, b, y, wide(y) - 0.001); for (const x of [a, b]) for (const y of ys) v.push(x, y, zi, x, y, wide(y) - 0.001); v.push(a, top, zi, a, top, wide(top) - 0.001, b, top, wide(top) - 0.001, b, top, zi);
    P.set(v); m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); return g;
  };
  g.fill(level); withScrew(s, g, L, 4); g.scale.setScalar(l / 4);
  return g;
}

// ---------- sailing boat ----------

/** Yacht along x. The mainsail hangs on .boom, which turns about y (boom to +z for positive angles); .trim(angle) turns it and fills both sails from the right side. */
export function sailboat(s, { l = 2, hull = 'white', sail = 'white' } = {}) {
  const g = new THREE.Group(), k0 = l / 2;
  const beam = curve([[-0.9, 0.165], [-0.6, 0.215], [-0.15, 0.25], [0.3, 0.215], [0.7, 0.115], [1.05, 0.004]]), sheer = (x) => 0.185 + 0.045 * ((x + 0.25) / 1.3) ** 2, keel = curve([[-0.9, 0.06], [-0.7, -0.02], [-0.3, -0.105], [0.1, -0.12], [0.5, -0.09], [0.8, -0.03], [0.93, 0.06], [1.05, 0.232]]);
  g.add(...baked(s, ['yacht', hull], (k) => {
    const nu = k.low ? 14 : 44, nv = k.low ? 6 : 14, S = net(nu, nv, (u, v) => { const x = mix(-0.9, 1.05, u), a = v * PI / 2, y0 = keel(x), y1 = sheer(x); return [x - 0.05 * smooth(-0.7, -0.9, x) * (1 - v), y0 + (y1 - y0) * (1 - Math.cos(a) ** 1.15), Math.max(0.0005, beam(x)) * Math.sin(a) ** 0.72]; });
    for (const sd of [1, -1]) k.group({ scale: [1, 1, sd] }, () => {
      const m = Math.round(nv * 0.62); k.put(S.piece(0, nu, 0, m), hull === 'white' ? 'accent' : 'white', { rough: 0.5 }); k.put(S.piece(0, nu, m, nv), hull, { rough: 0.3 });
      k.skin(1, nv, (u, v, i, j) => [S.P[j * 3], S.P[j * 3 + 1], S.P[j * 3 + 2] * u], hull, { rough: 0.3, turn: true });
      k.pipe(Array.from({ length: 16 }, (_, i) => { const x = mix(-0.9, 1.045, i / 15); return [x, sheer(x) + 0.004, beam(x)]; }), 0.011, 'wood', { seg: 40, sides: 6, tex: false });
      if (!k.low) { const post = Array.from({ length: 7 }, (_, i) => { const x = mix(-0.84, 0.86, i / 6); return [x, sheer(x), beam(x) - 0.018]; }); railing(k, post, 0.105, 0.0022, 'steel'); k.pipe([[0.86, sheer(0.86) + 0.105, beam(0.86) - 0.018], [0.98, sheer(0.98) + 0.115, 0.04], [1.02, sheer(1) + 0.115, 0]], 0.0035, 'steel', { seg: 14 }); k.cyl(0.016, 0.028, 'steel', { at: [-0.35, sheer(-0.35) + 0.018, beam(-0.35) - 0.035], seg: 14 }); for (const x of [-0.12, 0.05, 0.22]) k.box(0.1, 0.03, 0.004, windowGlass(k), { at: [x, 0.243, 0.1385 + (0.05 - Math.abs(x - 0.05)) * 0.05], r: 0.002, rough: 0.1 }); }
      // Rigging: shrouds over the spreaders to the deck.
      k.rod([0.2, 1.3, 0], [0.2, 1.3, 0.12], 0.007, 'steel'); k.rod([0.2, 2.12, 0], [0.2, 1.3, 0.12], 0.0028, 'steel', { sides: 4 }); k.rod([0.2, 1.3, 0.12], [0.18, sheer(0.18), beam(0.18) - 0.02], 0.0028, 'steel', { sides: 4 });
    });
    k.skin(k.low ? 8 : 30, 4, (u, v) => { const x = mix(-0.9, 1.04, u); return [x, sheer(x) - 0.002 + 0.012 * (1 - (2 * v - 1) ** 2), (0.5 - v) * 2 * beam(x)]; }, 'wood', { rough: 0.6 });
    // Cabin with a sliding hatch, cockpit with benches and wheel.
    k.skin(k.low ? 6 : 20, 8, (u, v) => { const x = mix(-0.3, 0.55, u), e = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.72) / 0.28) ** 2))), w = mix(0.155, 0.1, u) * mix(0.75, 1, e), a = v * 2 - 1, h = 0.085 * e * (1 - 0.45 * u); return [x, sheer(x) + h * (1 - Math.abs(a) ** 6 * 0.98), -a * w]; }, 'white', { rough: 0.35, side: 'double' }); k.box(0.02, 0.09, 0.29, 'wood', { at: [-0.3, 0.225, 0], r: 0.004 }); k.box(0.16, 0.012, 0.1, 'darkwood', { at: [-0.2, 0.284, 0], r: 0.003 }); k.box(0.45, 0.004, 0.2, 'black', { at: [-0.57, 0.2, 0], r: 0, rough: 0.9 });
    for (const z of [-1, 1]) k.box(0.46, 0.045, 0.012, 'wood', { at: [-0.57, 0.215, z * 0.1], r: 0.003 }); k.turn([[0.05, -0.004], [0.057, -0.004], [0.057, 0.004], [0.05, 0.004], [0.05, -0.004]], 'steel', { at: [-0.7, 0.29, 0], rot: [0, 0, PI / 2], seg: 24 }); k.box(0.03, 0.09, 0.03, 'white', { at: [-0.675, 0.24, 0], r: 0.005 }); if (!k.low) for (let i = 0; i < 3; i++) k.box(0.004, 0.1, 0.005, 'steel', { at: [-0.7, 0.29, 0], rot: [(i * PI) / 3, 0, 0], r: 0 });
    // Keel fin with a lead bulb, rudder.
    const fin = (x0, len, y0, y1, taper, w) => k.skin(k.low ? 2 : 6, k.low ? 8 : 16, (u, v) => { const a = v * PI * 2, c = (1 - Math.cos(a)) / 2, q = mix(1, taper, u), th = w * 2.4 * (Math.sqrt(c) * 0.62 - c * 0.28 - c * c * 0.34); return [x0 + (0.5 - c) * len * q - u * 0.06, mix(y0, y1, u), Math.sin(a) >= 0 ? th * q : -th * q]; }, 'iron', { wrap: true, turn: true, rough: 0.5 });
    fin(0.08, 0.34, -0.08, -0.56, 0.62, 0.028); k.ball(1, 'iron', { at: [0.03, -0.58, 0], scale: [0.21, 0.042, 0.05], rough: 0.5 }); fin(-0.72, 0.13, 0.03, -0.34, 0.7, 0.012);
    // Mast, fore- and backstay, pulpit light, foresail hanks.
    k.rod([0.2, 0.2, 0], [0.2, 2.2, 0], 0.02, 'steel', { r2: 0.013, sides: k.low ? 6 : 12 }); k.rod([0.21, 2.14, 0], [1.0, sheer(1), 0], 0.0032, 'steel', { sides: 4 }); k.rod([0.19, 2.18, 0], [-0.88, sheer(-0.88), 0], 0.0032, 'steel', { sides: 4 }); k.rod([0.2, 2.2, 0], [0.2, 2.27, 0], 0.002, 'steel'); k.box(0.07, 0.012, 0.001, 'red', { at: [0.165, 2.26, 0], r: 0 });
  }));
  const cloth = (n, m, at) => s.mesh(net(n, m, at).piece(), sail, { side: 'double', tex: 'fabric', texSize: 0.3 * k0, rough: 0.9, receive: !s.low }), n = s.low ? 6 : 18;
  // Mainsail: straight along mast and boom, bellied in between, the outer edge a little rounded.
  const boom = new THREE.Group(); boom.position.set(0.2, 0.42, 0);
  const main = (u, v) => { const len = mix(0.98, 0.045, v ** 1.06) + 0.1 * Math.sin(PI * v) * (1 - 0.35 * v), belly = 0.115 * len * Math.sin(PI * Math.min(1, u ** 0.8)) * (0.35 + 0.65 * Math.sin(PI * Math.min(1, v * 0.8 + 0.12))) + 0.05 * u * len * v; return [-0.022 - u * len, 0.04 + v * 1.62, belly]; };
  g.sail = cloth(n, n + 4, main); boom.add(...baked(s, 'yacht boom', (k) => { k.rod([0, 0, 0], [-1.04, 0, 0], 0.016, 'steel', { sides: k.low ? 6 : 12 }); k.rod([-0.01, -0.12, 0], [-0.32, -0.01, 0], 0.005, 'steel'); }), g.sail);
  if (!s.low) g.sail.add(...baked(s, 'yacht battens', (k) => { for (const v of [0.2, 0.4, 0.6, 0.8]) k.pipe(Array.from({ length: 7 }, (_, i) => { const p = main(i / 6, v); return [p[0], p[1], p[2] + 0.002]; }), 0.0035, 'grey', { seg: 14, sides: 5, cast: false }); }));
  g.boom = boom; g.add(boom);
  // Foresail on the forestay: tack at the bow, clew sheeted beside the mast.
  g.jib = cloth(n, n + 2, (u, v) => { const a = [mix(0.985, 0.29, v), mix(0.27, 1.93, v)], b = [mix(0.06, 0.285, v ** 1.1), mix(0.33, 1.94, v)], w = 1 - v; return [mix(a[0], b[0], u), mix(a[1], b[1], u), u * 0.17 * w + 0.13 * w * Math.sin(PI * u ** 0.85)]; }); g.add(g.jib);
  g.trim = (a) => { boom.rotation.y = a; const q = a < 0 ? -1 : 1; g.sail.scale.z = q; g.jib.scale.z = q; return g; };
  g.scale.setScalar(k0);
  return g;
}

// ---------- submarine ----------

/** Submarine along x, afloat: the waterline is at y = 0, the middle of the hull at .axis. .spin(angle) turns the propeller, .planes(angle) tilts the diving planes. */
export function submarine(s, { l = 4, name } = {}) {
  const g = new THREE.Group(), R = 0.235, Y = -0.125, paint = name || s.tone('iron').lerp(s.tone('black'), 0.55); g.axis = (Y * l) / 4;
  const rad = curve([[-2, 0.03], [-1.8, 0.075], [-1.4, 0.158], [-1, 0.212], [-0.6, R], [1.35, R], [1.6, 0.215], [1.8, 0.168], [1.92, 0.105], [1.98, 0.045], [2, 0.001]]);
  g.add(...baked(s, ['submarine', name], (k) => {
    const nu = k.low ? 20 : 70, nv = k.low ? 14 : 40, at = (u, v) => { const x = u > 0.8 ? mix(1.2, 2, Math.sin(((u - 0.8) / 0.2) * PI / 2)) : mix(-2, 1.2, u / 0.8), a = v * PI * 2 - PI / 2, r = rad(x); return [x, Y + Math.sin(a) * r, Math.cos(a) * r]; };
    const S = net(nu, nv, at, { wrap: true, turn: true }), q = nv / 4; k.put(S.piece(0, nu, 0, Math.round(q * 0.9)), paint, { rough: 0.6, shade: 1 }); k.put(S.piece(0, nu, Math.round(q * 0.9), nv), paint, { rough: 0.6 });
    // Flat walking deck on the back, with slits for the water and hatches.
    k.skin(k.low ? 10 : 40, 6, (u, v) => { const x = mix(-1.35, 1.55, u), e = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 8)), w = 0.095 * e, a = 1 - v * 2, top = Y + Math.sqrt(Math.max(0, rad(x) ** 2 - w * w)); return [x, Math.abs(a) > 0.7 ? mix(top + 0.026 * e, top - 0.02, (Math.abs(a) - 0.7) / 0.3) : top + 0.026 * e + 0.003 * (1 - a * a), a * w * 1.05]; }, paint, { rough: 0.7, shade: 1.15, side: 'double' });
    for (const x of [-0.75, 1.1]) { k.cyl(0.04, 0.008, paint, { at: [x, Y + R + 0.022, 0], seg: 20, shade: 1.5 }); k.box(0.02, 0.006, 0.03, 'steel', { at: [x, Y + R + 0.028, 0], r: 0.001 }); }
    if (!k.low) for (const sd of [1, -1]) { for (let i = 0; i < 26; i++) { const x = mix(-1.15, 1.25, i / 25); if (Math.abs(x - 0.55) > 0.28) k.box(0.045, 0.008, 0.004, 'black', { at: [x, Y + R - 0.006, sd * 0.099], r: 0, cast: false }); } k.box(0.9, 0.05, 0.008, paint, { at: [-0.2, Y - 0.03, sd * (R + 0.001)], r: 0.003, shade: 1.25 }); }
    // Sail (conning tower): wing section, rounded top, bridge, masts.
    const foil = (c) => 0.075 * 2.3 * (Math.sqrt(c) * 0.62 - c * 0.28 - c * c * 0.34); k.skin(k.low ? 3 : 12, k.low ? 12 : 32, (u, v) => { const a = v * PI * 2, c = (1 - Math.cos(a)) / 2, cap = u > 0.8 ? Math.sqrt(Math.max(0, 1 - ((u - 0.8) / 0.2) ** 2)) : 1, foot = 1 + 0.25 * (1 - Math.min(1, u * 7)) ** 2, y = Y + R - 0.02 + (u > 0.8 ? 0.8 + 0.2 * Math.sin(((u - 0.8) / 0.2) * PI / 2) : u) * 0.36; return [0.8 - c * mix(0.56, 0.5, u) - 0.04 * u - (1 - cap) * 0.05 * (0.5 - c), y, (Math.sin(a) >= 0 ? 1 : -1) * foil(c) * foot * mix(0.35, 1, cap)]; }, paint, { wrap: true, turn: true, rough: 0.6 });
    const top = Y + R + 0.335; k.prism(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * PI * 2, c = (1 - Math.cos(a)) / 2; return [0.755 - c * 0.48, (Math.sin(a) >= 0 ? 1 : -1) * foil(c) * 0.55]; }).slice(0, 16), 0.012, paint, { rot: [-PI / 2, 0, 0], at: [0, top, 0], r: 0.002, shade: 0.8 });
    for (const [x, h, r, c] of [[0.6, 0.2, 0.0075, 'steel'], [0.54, 0.27, 0.006, 'steel'], [0.47, 0.12, 0.011, 'grey'], [0.41, 0.17, 0.005, 'steel']]) k.rod([x, top - 0.02, 0], [x, top + h, 0], r, c, { sides: 10 }); k.box(0.02, 0.022, 0.016, 'black', { at: [0.603, top + 0.205, 0], r: 0.004 }); k.box(0.014, 0.02, 0.05, 'grey', { at: [0.47, top + 0.125, 0], r: 0.003 });
    for (const sd of [1, -1]) k.box(0.02, 0.012, 0.006, sd > 0 ? 'green' : 'red', { at: [0.72, Y + R + 0.26, sd * 0.052], r: 0.001, rough: 0.2 });
    // Tail: upright fins and rudders.
    for (const sd of [1, -1]) k.group({ scale: [1, sd, 1], at: [0, Y, 0] }, () => { k.prism([[-1.72, 0.05], [-1.4, 0.1], [-1.55, 0.3], [-1.72, 0.3]], 0.022, paint, { r: 0.006, rough: 0.6 }); k.prism([[-1.735, 0.08], [-1.735, 0.3], [-1.83, 0.3], [-1.845, 0.09]], 0.016, paint, { r: 0.005, rough: 0.6, shade: 1.2 }); });
    for (const sd of [1, -1]) k.group({ at: [0, Y, 0], rot: [(sd * PI) / 2, 0, 0] }, () => k.prism([[-1.72, 0.05], [-1.4, 0.1], [-1.55, 0.27], [-1.72, 0.27]], 0.022, paint, { r: 0.006, rough: 0.6 }));
    k.turn([[0.03, 0], [0.034, 0.05], [0.02, 0.1], [0, 0.12]], 'gold', { at: [-1.99, Y, 0], rot: [0, 0, PI / 2], seg: 14 });
  }));
  const p = new THREE.Group(); p.position.set(-2.03, Y, 0); p.add(...baked(s, 'submarine screw', (k) => screw(k, 0.135, 7))); g.add(p); g.screw = p; g.spin = (a) => { p.rotation.x = a; return g; };
  // Diving planes: on the sail and at the tail.
  const plane = (x, y, z0, z1, c0, c1) => [1, -1].map((sd) => { const h = new THREE.Group(); h.position.set(x, y, 0); h.add(...baked(s, ['dive plane', name, z0, z1, c0, c1, sd], (k) => k.group({ rot: [PI / 2, 0, 0], scale: [1, sd, 1] }, () => k.prism(soften([[c0 * 0.4, z0], [c1 * 0.3, z1], [-c1 * 0.7, z1], [-c0 * 0.6, z0]], 0.02, 3), 0.016, paint, { r: 0.006, rough: 0.6, shade: 1.2 })))); g.add(h); return h; });
  const fore = plane(0.62, Y + R + 0.19, 0.03, 0.24, 0.17, 0.12), aft = plane(-1.785, Y, 0.07, 0.27, 0.11, 0.1);
  g.planes = (a) => { fore.forEach((h) => { h.rotation.z = a; }); aft.forEach((h) => { h.rotation.z = -a; }); return g; };
  g.scale.setScalar(l / 4);
  return g;
}
