// Furniture, household machines and lamps. Part of the shared models: see ../props.js.
// New pieces are in metres by default (one unit = one metre), stand on y = 0 and look to +z.
import * as THREE from '../../vendor/three.js';
import { baked, mix, model, skin } from './places-kit.js';

const PI = Math.PI;

/** Table or bench top with its upper side at y; legs: their length (0 = the top alone). */
export function table(s, { w = 4, d = 2, h = 0.12, y = 0, name = 'wood', legs = 0 } = {}) {
  return model(s, ['table', w, d, h, y, name, legs], (k) => {
    const n = k.low ? 1 : Math.max(2, Math.min(7, Math.round(d / 0.42))), end = k.low ? 0 : Math.min(0.2, w * 0.05), r = Math.min(0.014, h * 0.2), b = d / n;
    // Boards side by side, held together by one across each end.
    for (let i = 0; i < n; i++) k.box(w - end * 2, h, b, name, { at: [0, y - h / 2, -d / 2 + (i + 0.5) * b], r });
    if (end) for (const x of [-1, 1]) k.box(end, h, d, name, { at: [x * (w / 2 - end / 2), y - h / 2, 0], r, shade: 0.96 });
    if (!legs) return;
    const t = Math.min(0.14, Math.max(0.05, Math.min(w, d) * 0.07)), a = Math.min(0.16, legs * 0.16), ix = w / 2 - t * 0.9, iz = d / 2 - t * 0.9, top = y - h;
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.prism([[-t / 2, 0], [t / 2, 0], [t / 2, -a], [t * 0.32, -legs], [-t * 0.32, -legs], [-t / 2, -a]], t * 0.9, name, { r: 0.006, at: [x * ix, top, z * iz] });
    for (const z of [-1, 1]) k.box(ix * 2 - t, a * 0.85, t * 0.36, name, { at: [0, top - a * 0.425, z * (iz + t * 0.18)], r: 0.004, shade: 0.93 });
    for (const x of [-1, 1]) k.box(t * 0.36, a * 0.85, iz * 2 - t, name, { at: [x * (ix + t * 0.18), top - a * 0.425, 0], r: 0.004, shade: 0.93 });
  });
}

/** Wooden chair with a woven or padded seat; the back is at −z. h: height of the back. */
export function chair(s, { h = 0.9, name = 'wood', seat = 'accent' } = {}) {
  const g = model(s, ['chair', name, seat], (k) => {
    const W = 0.42, D = 0.42, Y = 0.45, t = 0.036;
    for (const x of [-1, 1]) {
      // Back post: straight up from the floor, then leaning back.
      const post = [[0, 0], [0.012, Y * 0.5], [0, Y], [-0.02, 0.62], [-0.075, 0.9]];
      k.skin(k.low ? 4 : 14, 4, (u, v, i, j) => { const q = u * (post.length - 1), a = Math.min(post.length - 2, Math.floor(q)), f = q - a, z = mix(post[a][0], post[a + 1][0], f * f * (3 - 2 * f)), y = mix(post[a][1], post[a + 1][1], f), c = j % 4, w = t * mix(0.5, 0.38, Math.abs(u - 0.45) * 2); return [x * (W / 2 - t / 2) + (c === 0 || c === 3 ? -w : w), y, -D / 2 + t / 2 + z + (c < 2 ? -w : w)]; }, name, { wrap: true, turn: true }); k.box(t * 0.74, 0.004, t * 0.74, name, { at: [x * (W / 2 - t / 2), 0.002, -D / 2 + t / 2], r: 0, tex: false });
      k.ball(t * 0.42, name, { at: [x * (W / 2 - t / 2), 0.9, -D / 2 + t / 2 - 0.075], seg: 10 });
      k.prism([[-t / 2, Y], [t / 2, Y], [t * 0.34, 0], [-t * 0.34, 0]], t, name, { at: [x * (W / 2 - t / 2), 0, D / 2 - t / 2], r: 0.004 });
      k.box(0.02, 0.05, D - t * 1.6, name, { at: [x * (W / 2 - t / 2), Y - 0.035, 0], r: 0.004 }); k.rod([x * (W / 2 - t / 2), 0.17, -D / 2 + t], [x * (W / 2 - t / 2), 0.17, D / 2 - t], 0.009, name, { sides: 8 });
    }
    for (const z of [-1, 1]) k.box(W - t * 1.6, 0.05, 0.02, name, { at: [0, Y - 0.035, z * (D / 2 - t / 2)], r: 0.004 });
    k.rod([-W / 2 + t / 2, 0.17, 0], [W / 2 - t / 2, 0.17, 0], 0.009, name, { sides: 8 });
    for (const [y, z] of [[0.6, -0.018], [0.71, -0.034], [0.82, -0.056]]) k.skin(k.low ? 2 : 10, 4, (u, v, i, j) => { const x = (u - 0.5) * (W - t * 1.5), c = j % 4, bow = -0.02 * (1 - (2 * u - 1) ** 2); return [x, y + (c === 0 || c === 3 ? -0.028 : 0.028), -D / 2 + t / 2 + z + bow + (c < 2 ? -0.007 : 0.007)]; }, name, { wrap: true, turn: false });
    k.box(W - 0.012, 0.016, D - 0.012, name, { at: [0, Y - 0.002, 0], r: 0.004 });
    // Cushion: thick in the middle, thin at the edge.
    const n = k.low ? 6 : 16, pad = (y0, up) => (u, v) => { const x = u * 2 - 1, z = v * 2 - 1, e = (1 - x ** 6) * (1 - z ** 6), q = 1 - 0.06 * (x * x * z * z); return [x * q * (W / 2 - 0.008), y0 + up * e ** 0.35, z * q * (D / 2 - 0.008) + 0.012]; };
    k.skin(n, n, pad(Y + 0.014, 0.036), seat, { tex: 'fabric', turn: true, rough: 0.95 }); k.skin(n, n, pad(Y + 0.014, -0.02), seat, { tex: 'fabric', rough: 0.95 });
  });
  g.scale.setScalar(h / 0.9); return g;
}

/** Bed along x with the pillow at −x. l: length in metres. .top is the height of the mattress. */
export function bed(s, { l = 2, wide = 0.95, name = 'wood', cover = 'accent', sheet = 'white' } = {}) {
  const g = model(s, ['bed', wide, name, cover, sheet], (k) => {
    const W = wide, L = 2, n = k.low ? 1 : 3, Y = 0.28;
    k.box(0.045, 0.62, W + 0.06, name, { at: [-L / 2, 0.55, 0], r: 0.012 }); k.box(0.07, 0.05, W + 0.09, name, { at: [-L / 2, 0.875, 0], r: 0.012, shade: 0.95 });
    k.box(0.045, 0.26, W + 0.06, name, { at: [L / 2, 0.33, 0], r: 0.012 }); k.box(0.06, 0.04, W + 0.09, name, { at: [L / 2, 0.475, 0], r: 0.012, shade: 0.95 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.065, x < 0 ? 0.86 : 0.46, 0.065, name, { at: [x * L / 2, x < 0 ? 0.43 : 0.23, z * W / 2], r: 0.01 });
    if (n > 1) for (const z of [-0.3, 0, 0.3]) k.box(0.05, 0.44, 0.006, name, { at: [-L / 2 + 0.002, 0.6, z * W], r: 0, shade: 0.7, tex: false });
    for (const z of [-1, 1]) k.box(L - 0.06, 0.15, 0.03, name, { at: [0, Y, z * W / 2], r: 0.008 });
    // Mattress, pillow and duvet are soft: one skin each, puffed up between their edges.
    const cushion = (lx, lz, h, name2, o, p = 5, fold = 0) => { const m = k.low ? 8 : 26, q = k.low ? 6 : 20, f = (sg) => (u, v) => { const x = u * 2 - 1, z = v * 2 - 1, e = ((1 - Math.abs(x) ** p) * (1 - Math.abs(z) ** p)) ** 0.38, c = 1 - 0.035 * x ** 4 * z ** 4; return [x * c * lx / 2, sg * e * h / 2 + (sg > 0 ? fold * Math.sin(x * 9 + z * 4) * Math.sin(z * 5 - x * 3) * e : 0), z * c * lz / 2]; }; k.put(skin(m, q, f(1), { turn: true }), name2, o); k.put(skin(m, q, f(-1)), name2, o); };
    cushion(L - 0.08, W - 0.04, 0.2, sheet, { at: [0, Y + 0.13, 0], tex: 'fabric', rough: 0.95 }, 14);
    cushion(0.42, W * 0.7, 0.15, sheet, { at: [-0.7, Y + 0.28, 0], rot: [0, 0, 0.09], tex: 'fabric', rough: 0.95 }, 3, 0.004);
    // The duvet hangs over both sides; its upper end is folded back.
    const m = k.low ? 10 : 40, q = k.low ? 12 : 36, x0 = -0.42, x1 = 0.955;
    const drape = (lift) => (u, v) => { const x = mix(x0, x1, u), a = (v * 2 - 1) * (W / 2 + 0.2), half = W / 2 + 0.012, over = Math.max(0, Math.abs(a) - half + 0.03), side = Math.sign(a), wave = 0.009 * Math.sin(x * 17 + side) + 0.006 * Math.sin(x * 31); return [x, Y + 0.248 + lift - over * 0.98 - (over > 0 ? 0.01 : 0) + 0.007 * Math.sin(x * 8 + a * 5) * (over ? 0 : 1) - 0.02 * (1 - Math.min(1, (half - Math.abs(a)) / 0.12 + (over ? 1 : 0))) * (over ? 0 : 1), over ? side * (half + 0.006 + lift * 0.6 + wave * Math.min(1, over * 9)) : a]; };
    k.skin(m, q, drape(0.03), cover, { turn: true, tex: 'fabric', rough: 0.95, side: 'double' });
    k.skin(4, q, (u, v) => { const [, y, z] = drape(0.044)(0, v); return [x0 - 0.035 + u * 0.19, y + 0.006 + Math.sin(u * PI) * 0.006, z + Math.sign(z) * 0.016 * (Math.abs(z) > W / 2 ? 1 : 0)]; }, sheet, { turn: true, tex: 'fabric', rough: 0.95, side: 'double' });
    k.pipe([[x0 - 0.03, Y + 0.262, -W / 2 + 0.05], [x0 - 0.03, Y + 0.268, 0], [x0 - 0.03, Y + 0.262, W / 2 - 0.05]], 0.022, sheet, { rough: 0.95, seg: 8 });
  });
  g.scale.setScalar(l / 2); g.top = (0.51 * l) / 2; return g;
}

const softBox = (k, w, h, d, name, o) => k.box(w, h, d, name, { r: 0.018, rough: 0.35, ...o });

/** Fridge with a freezer below. .open(0–1) swings the big door; the inside is lit and has shelves. h: its height. */
export function fridge(s, { h = 1.8, name = 'white' } = {}) {
  const g = new THREE.Group(), W = 0.6, D = 0.6, H = 1.8, Y = 0.68, t = 0.045;
  g.add(...baked(s, ['fridge', name], (k) => {
    const back = -D / 2, front = D / 2 - 0.06;
    for (const x of [-1, 1]) k.box(t, H - 0.05, D - 0.06, name, { at: [x * (W / 2 - t / 2), H / 2 + 0.025, -0.03], r: 0.008, rough: 0.35 });
    k.box(W, t, D - 0.06, name, { at: [0, H - t / 2, -0.03], r: 0.008, rough: 0.35 }); k.box(W, 0.6, D - 0.06, name, { at: [0, 0.35, -0.03], r: 0.008, rough: 0.35 }); k.box(W, H - 0.05, 0.03, name, { at: [0, H / 2 + 0.025, back + 0.02], r: 0.005, rough: 0.6 });
    // Inside: pale walls, glass shelves, a drawer, food.
    const iw = W - t * 2, il = D - 0.1;
    for (const x of [-1, 1]) k.box(0.004, H - Y - t, il, 'ice', { at: [x * (iw / 2 - 0.002), (H + Y - t) / 2, -0.03], r: 0, rough: 0.5 }); k.box(iw, H - Y - t, 0.004, 'white', { at: [0, (H + Y - t) / 2, back + 0.038], r: 0, rough: 0.5 }); k.box(iw, 0.006, il, 'white', { at: [0, Y - 0.026, -0.03], r: 0 });
    k.box(0.09, 0.02, 0.05, 'yellow', { at: [0, H - t - 0.012, 0.05], glow: 0.7, r: 0 });
    for (const y of [0.96, 1.2, 1.44]) { k.box(iw, 0.008, il - 0.06, 'glass', { at: [0, y, -0.045], opacity: 0.45, r: 0, cast: false }); k.box(iw, 0.014, 0.01, 'white', { at: [0, y, front - 0.08], r: 0.002 }); }
    k.box(iw - 0.03, 0.17, il - 0.1, 'glass', { at: [0, Y + 0.075, -0.04], opacity: 0.4, r: 0.01, cast: false });
    if (!k.low) {
      k.cyl(0.035, 0.17, 'white', { at: [-0.17, 1.05, 0], edge: 0.01 }); k.cyl(0.018, 0.03, 'red', { at: [-0.17, 1.15, 0] }); k.turn([[0, 0], [0.035, 0], [0.037, 0.01], [0.037, 0.13], [0.014, 0.18], [0.014, 0.215], [0, 0.215]], 'orange', { at: [-0.07, 0.964, -0.05], rough: 0.3 });
      for (const [x, z, c] of [[0.08, 0.02, 'red'], [0.155, -0.02, 'green'], [0.1, -0.08, 'red']]) k.ball(0.037, c, { at: [x, 1.241, z], rough: 0.4, seg: 14 }); k.prism([[0, 0], [0.15, 0], [0.15, 0.07]], 0.09, 'yellow', { at: [-0.2, 1.204, -0.02], r: 0.004, rough: 0.6 });
      k.cyl(0.075, 0.07, 'steel', { at: [0.02, 1.48, -0.04] }); k.cyl(0.08, 0.012, 'steel', { at: [0.02, 1.522, -0.04] }); for (const [x, c] of [[-0.12, 'green'], [0, 'orange'], [0.1, 'green']]) k.ball(0.045, c, { at: [x, Y + 0.045, 0], scale: [1.4, 0.9, 1], seg: 12 });
    }
    for (const x of [-1, 1]) k.cyl(0.02, 0.05, 'black', { at: [x * 0.24, 0.025, 0.2], seg: 12 });
    // Freezer door, plinth grille, handle.
    softBox(k, W, Y - 0.1, 0.055, name, { at: [0, 0.085 + (Y - 0.1) / 2, D / 2 - 0.0275] }); k.box(W - 0.02, 0.06, 0.03, 'iron', { at: [0, 0.05, D / 2 - 0.05], r: 0.004 });
    k.rod([-W / 2 + 0.055, 0.34, D / 2 + 0.035], [-W / 2 + 0.055, 0.6, D / 2 + 0.035], 0.009, 'steel', { sides: 10 }); for (const y of [0.37, 0.57]) k.rod([-W / 2 + 0.055, y, D / 2], [-W / 2 + 0.055, y, D / 2 + 0.035], 0.007, 'steel');
  }));
  const door = new THREE.Group(); door.position.set(W / 2, 0, D / 2 - 0.055); // hinge on the right
  door.add(...baked(s, ['fridge door', name], (k) => {
    const L = H - Y + 0.005; softBox(k, W, L, 0.055, name, { at: [-W / 2, Y + L / 2 - 0.005, 0.0275] });
    k.box(W - 0.05, L - 0.05, 0.012, 'grey', { at: [-W / 2, Y + L / 2, -0.004], r: 0.004, rough: 0.8 }); k.box(W - 0.09, L - 0.09, 0.02, 'white', { at: [-W / 2, Y + L / 2, -0.012], r: 0.006 });
    for (const y of [0.82, 1.12, 1.42]) { k.box(W - 0.14, 0.012, 0.08, 'white', { at: [-W / 2, y, -0.06], r: 0.003 }); k.box(W - 0.14, 0.05, 0.008, 'glass', { at: [-W / 2, y + 0.03, -0.098], opacity: 0.45, r: 0, cast: false }); }
    if (!k.low) for (const [x, y, c, q] of [[-0.15, 0.826, 'green', 0.22], [-0.23, 0.826, 'white', 0.19], [-0.4, 0.826, 'brown', 0.2], [-0.2, 1.126, 'red', 0.1], [-0.35, 1.126, 'yellow', 0.12]]) k.turn([[0, 0], [0.032, 0], [0.034, 0.008], [0.034, q * 0.62], [0.013, q * 0.85], [0.013, q], [0, q]], c, { at: [x, y, -0.06], rough: 0.3, seg: 16 });
    k.rod([-W + 0.055, 0.84, 0.09], [-W + 0.055, 1.3, 0.09], 0.009, 'steel', { sides: 10 }); for (const y of [0.88, 1.26]) k.rod([-W + 0.055, y, 0.05], [-W + 0.055, y, 0.09], 0.007, 'steel');
  }));
  g.add(door); g.door = door; g.open = (q = 1) => { door.rotation.y = q * 1.9; return g; };
  g.scale.setScalar(h / H); return g;
}

/** Front-loading washing machine. .drum turns about z (.spin(angle)); .open(0–1) swings the door. h: its height. */
export function washingMachine(s, { h = 0.85, name = 'white' } = {}) {
  const g = new THREE.Group(), W = 0.6, H = 0.85, D = 0.58, F = D / 2, C = 0.42, R = 0.17;
  g.add(...baked(s, ['washer', name], (k) => {
    const n = k.low ? 20 : 48;
    // Front plate with a round opening: from the hole out to the rounded square.
    for (const x of [-1, 1]) k.box(0.02, H - 0.05, D - 0.02, name, { at: [x * (W / 2 - 0.01), H / 2 + 0.01, -0.01], r: 0.006, rough: 0.35 });
    k.box(W, H - 0.05, 0.02, name, { at: [0, H / 2 + 0.01, -F + 0.01], r: 0.004, rough: 0.5 }); k.box(W + 0.01, 0.03, D + 0.01, name, { at: [0, H - 0.015, 0], r: 0.01, rough: 0.35 });
    const lo = 0.06, hi = 0.7; k.skin(n, 3, (u, v, i, j) => { const a = u * PI * 2, c = Math.cos(a), q = Math.sin(a), far = Math.min((W / 2) / Math.max(1e-6, Math.abs(c)), (q > 0 ? hi - C : C - lo) / Math.max(1e-6, Math.abs(q))), r = [R + 0.004, R + 0.012, mix(R, far, 0.5), far][j]; return [c * Math.min(r, far), C + q * Math.min(r, far), F - (j === 0 ? 0.03 : 0)]; }, name, { rough: 0.35, turn: true });
    for (const x of [-1, 1]) k.box(0.05, 0.64, 0.02, name, { at: [x * (W / 2 - 0.025), 0.38, F - 0.0115], r: 0, rough: 0.35 }); for (const y of [0.075, 0.69]) k.box(W, 0.03, 0.02, name, { at: [0, y, F - 0.0115], r: 0, rough: 0.35 });
    k.box(W, 0.125, 0.03, name, { at: [0, H - 0.0925, F - 0.012], r: 0.006, rough: 0.35, shade: 0.97 }); k.box(W, 0.03, 0.02, 'grey', { at: [0, 0.045, F - 0.03], r: 0.003 });
    k.box(0.17, 0.085, 0.012, name, { at: [-0.195, H - 0.092, F + 0.004], r: 0.004, shade: 0.93, rough: 0.35 }); k.box(0.08, 0.012, 0.01, 'grey', { at: [-0.195, H - 0.075, F + 0.009], r: 0.002 }); // drawer
    k.turn([[0.034, 0], [0.034, 0.008], [0.028, 0.01], [0.026, 0.026], [0, 0.027]], 'steel', { at: [0.02, H - 0.092, F + 0.002], rot: [PI / 2, 0, 0], seg: 28 }); k.box(0.004, 0.02, 0.004, 'red', { at: [0.02, H - 0.077, F + 0.03], r: 0 });
    k.box(0.1, 0.045, 0.006, 'black', { at: [0.135, H - 0.085, F + 0.003], r: 0.003, rough: 0.15 }); for (let i = 0; i < 4; i++) k.cyl(0.007, 0.006, 'grey', { at: [0.215 + i * 0.022, H - 0.092, F + 0.004], rot: [PI / 2, 0, 0], seg: 12 });
    k.turn([[R + 0.03, 0], [R + 0.03, 0.012], [R + 0.012, 0.018], [R - 0.004, 0.004], [R - 0.012, -0.05]], 'grey', { at: [0, C, F - 0.002], rot: [PI / 2, 0, 0], seg: n, rough: 0.6, side: 'double' });
    k.turn([[0, -0.4], [0.235, -0.4], [0.235, -0.07], [R - 0.012, -0.045]], 'iron', { at: [0, C, F], rot: [PI / 2, 0, 0], seg: n, side: 'double', cast: false });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.022, 0.035, 'black', { at: [x * 0.25, 0.0175, z * 0.23], seg: 12 });
  }));
  const drum = new THREE.Group(); drum.position.set(0, C, F - 0.06);
  drum.add(...baked(s, 'washer drum', (k) => {
    k.turn([[0, -0.33], [0.2, -0.33], [0.215, -0.31], [0.215, -0.02], [0.18, 0]], 'steel', { rot: [PI / 2, 0, 0], seg: k.low ? 20 : 48, side: 'double', cast: false });
    for (let i = 0; i < 3; i++) k.group({ rot: [0, 0, (i * PI * 2) / 3] }, () => k.prism([[-0.035, 0], [0.035, 0], [0.012, 0.05], [-0.012, 0.05]], 0.27, 'white', { at: [0, -0.214, -0.17], r: 0.004 }));
    if (!k.low) for (let i = 0; i < 30; i++) for (let j = 0; j < 5; j++) { const a = ((i + (j % 2) / 2) / 30) * PI * 2; k.box(0.002, 0.008, 0.008, 'black', { at: [Math.cos(a) * 0.2135, Math.sin(a) * 0.2135, -0.05 - j * 0.055], rot: [0, 0, a], r: 0 }); }
  }));
  const door = new THREE.Group(); door.position.set(-R - 0.03, C, F + 0.014);
  door.add(...baked(s, 'washer door', (k) => {
    const n = k.low ? 20 : 48, at = [R + 0.03, 0, 0];
    k.turn([[R - 0.045, 0.012], [R - 0.04, 0.026], [R - 0.01, 0.032], [R + 0.018, 0.022], [R + 0.022, 0.004], [R + 0.01, -0.002], [R - 0.04, -0.004], [R - 0.045, 0.012]], 'steel', { at, rot: [PI / 2, 0, 0], seg: n, rough: 0.25 });
    k.turn([[0, -0.03], [R * 0.45, -0.026], [R * 0.68, -0.008], [R - 0.04, 0.012]], 'glass', { at, rot: [PI / 2, 0, 0], seg: n, opacity: 0.35, cast: false });
    k.box(0.022, 0.075, 0.018, 'grey', { at: [R * 2 + 0.036, 0, 0.026], r: 0.005 }); for (const y of [-0.05, 0.05]) k.cyl(0.009, 0.04, 'grey', { at: [0, y, 0.006], seg: 10 });
  }));
  g.add(drum, door); Object.assign(g, { drum, door, spin(a) { drum.rotation.z = a; return g; }, open(q = 1) { door.rotation.y = -q * 2.1; return g; } });
  g.scale.setScalar(h / H); return g;
}

/**
 * Lamp. kind: 'street' (tall pole, the arm reaches to +x) or 'desk' (jointed arm on a round foot). h: height.
 * .light(0–1) switches it on; .bulb is the object at the light itself (for a glow, a label or a spot light).
 */
export function lamp(s, { kind = 'street', h, name, on = true } = {}) {
  const g = new THREE.Group(), street = kind === 'street', H = street ? 5 : 0.5, paint = name || (street ? 'iron' : 'teal'), bulb = new THREE.Group(); g.bulb = bulb;
  g.add(...baked(s, ['lamp', street, paint], (k) => {
    if (street) {
      k.box(0.34, 0.06, 0.34, 'concrete', { at: [0, 0.03, 0], r: 0.015 }); k.turn([[0.13, 0.06], [0.13, 0.09], [0.1, 0.11], [0.095, 0.75], [0.07, 0.82], [0.055, 0.86], [0.036, 4.5], [0, 4.5]], paint, { seg: k.low ? 10 : 20 });
      k.box(0.06, 0.3, 0.012, paint, { at: [0, 0.45, 0.092], r: 0.004, shade: 1.25 }); k.ball(0.007, 'steel', { at: [0.02, 0.45, 0.1], seg: 8 });
      k.pipe([[0, 4.45, 0], [0.02, 4.75, 0], [0.2, 4.95, 0], [0.55, 5.0, 0], [0.85, 5.0, 0]], 0.03, paint, { seg: 26, sides: 10 });
      k.skin(k.low ? 6 : 14, k.low ? 8 : 16, (u, v) => { const x = mix(0.78, 1.42, u), a = v * PI, w = 0.125 * Math.sin(Math.min(1, (u + 0.02) * 2.4) * PI / 2) * (u > 0.8 ? Math.sqrt(Math.max(0, 1 - ((u - 0.8) / 0.2) ** 2)) : 1), q = 0.07 * Math.min(1, u * 5 + 0.3) * (u > 0.75 ? Math.sqrt(Math.max(0, 1 - ((u - 0.75) / 0.25) ** 2)) : 1); return [x, 4.985 + Math.sin(a) * q, Math.cos(a) * w]; }, paint, { rough: 0.4, turn: false, side: 'double' });
    } else {
      k.turn([[0, 0], [0.085, 0], [0.09, 0.004], [0.088, 0.016], [0.03, 0.022], [0.012, 0.03], [0.012, 0.045], [0, 0.045]], paint, { seg: k.low ? 16 : 40, rough: 0.35 });
      const A = [0, 0.045, 0], B = [-0.1, 0.27, 0], C = [0.1, 0.445, 0];
      for (const z of [-0.009, 0.009]) { k.rod([A[0], A[1], z], [B[0], B[1], z], 0.0042, 'steel', { sides: 8 }); k.rod([B[0], B[1], z], [C[0], C[1], z], 0.0042, 'steel', { sides: 8 }); }
      for (const q of [A, B, C]) k.cyl(0.011, 0.034, paint, { at: q, rot: [PI / 2, 0, 0], seg: 14 }); for (const q of [A, B, C]) k.cyl(0.006, 0.042, 'steel', { at: q, rot: [PI / 2, 0, 0], seg: 10 });
      if (!k.low) { const spring = (a, b) => k.pipe(Array.from({ length: 60 }, (_, i) => { const t = i / 59, w = t * 11 * PI * 2; return [mix(a[0], b[0], t) + Math.cos(w) * 0.0045, mix(a[1], b[1], t) + Math.cos(w) * 0.002, Math.sin(w) * 0.0045]; }), 0.0011, 'steel', { seg: 220, sides: 4 }); spring([-0.03, 0.075, 0], [-0.075, 0.175, 0]); spring([-0.075, 0.285, 0], [0.01, 0.36, 0]); }
      k.pipe([[0, 0.02, -0.07], [-0.03, 0.006, -0.12], [-0.12, 0.004, -0.13], [-0.2, 0.004, -0.09]], 0.003, 'black', { seg: 20, sides: 6 });
      k.group({ at: [0.1, 0.445, 0], rot: [0, 0, 0.5] }, () => { k.turn([[0.062, -0.1], [0.064, -0.1], [0.052, -0.055], [0.03, -0.012], [0.017, 0.012], [0.017, 0.03], [0, 0.034]], paint, { seg: k.low ? 14 : 36, rough: 0.35 }); k.turn([[0.061, -0.099], [0.049, -0.055], [0.027, -0.014], [0, -0.01]], 'white', { seg: k.low ? 14 : 36, side: 'double', cast: false }); k.cyl(0.006, 0.012, 'steel', { at: [0, 0.038, 0], seg: 10 }); });
    }
  }));
  const shape = street ? new THREE.BoxGeometry(0.5, 0.016, 0.17) : new THREE.SphereGeometry(0.02, 18, 12), glass = s.mesh(shape, 'white', { rough: 0.3, cast: false, tex: false }); glass.material = glass.material.clone();
  const warm = s.tone('sun').lerp(s.tone('white'), 0.45), off = s.tone('glass');
  bulb.add(glass); bulb.position.set(...(street ? [1.12, 4.98, 0] : [0.1 + Math.sin(0.5) * 0.05, 0.445 - Math.cos(0.5) * 0.05, 0]));
  g.add(bulb);
  g.light = (q = 1) => { g.on = q; glass.material.color.copy(off).lerp(warm, q); glass.material.emissive?.copy(warm); glass.material.emissiveIntensity = q * 1.6; return g; };
  g.light(on ? 1 : 0); g.scale.setScalar((h ?? H) / H); return g;
}
