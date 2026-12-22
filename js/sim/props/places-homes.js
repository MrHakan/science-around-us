// Buildings and clouds. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';
import { baked, mix, model, skin, smooth, texFor } from './places-kit.js';

const PI = Math.PI;

// ---------- house ----------

/** Window in the plane z = 0, looking to +z: surround, frame, glazing bars, sill. */
function pane(k, w, h, { lit, bars = [1, 1], sill = true, trim = 'white', wide = 0.035 } = {}) {
  const f = Math.min(0.026, w * 0.09), glass = k.tone('glass').lerp(k.tone('night'), 0.62);
  if (lit) k.box(w - f, h - f, 0.012, k.tone('sun').lerp(k.tone('white'), 0.25), { at: [0, 0, 0.004], r: 0, glow: 0.7, rough: 0.4 });
  else k.box(w - f, h - f, 0.012, glass, { at: [0, 0, 0.004], r: 0, rough: 0.1 });
  for (const q of [-1, 1]) { k.box(f, h, 0.034, trim, { at: [q * (w / 2 - f / 2), 0, 0.012], r: 0.005, rough: 0.55 }); k.box(w, f, 0.034, trim, { at: [0, q * (h / 2 - f / 2), 0.012], r: 0.005, rough: 0.55 }); }
  const b = f * 0.55;
  for (let i = 1; i <= bars[0]; i++) k.box(b, h - f * 2, 0.02, trim, { at: [mix(-w / 2, w / 2, i / (bars[0] + 1)), 0, 0.012], r: 0, rough: 0.55 });
  for (let i = 1; i <= bars[1]; i++) k.box(w - f * 2, b, 0.02, trim, { at: [0, mix(-h / 2, h / 2, i / (bars[1] + 1)), 0.012], r: 0, rough: 0.55 });
  if (sill) k.box(w + wide * 2.4, 0.03, 0.085, 'stone', { at: [0, -h / 2 - 0.012, 0.03], r: 0.008 });
}

/** One slope of a tiled roof: waves across, a step at every course. u runs along the ridge, v down the slope. */
function tiles(k, len, slope, name, { across, courses, seed, fine }) {
  const n = across * (k.low ? 1 : fine ? 4 : 3), P = [], shade = [], I = [], lift = 0.02, wave = k.low ? 0 : 0.016;
  const hash = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5; return q - Math.floor(q); };
  for (let c = 0; c < courses; c++) {
    const v0 = (c / courses) * slope, v1 = ((c + 1) / courses) * slope + (c === courses - 1 ? 0 : 0.012);
    for (const [va, vb, ha, hb, dim] of [[v0, v1, 0, lift, 1], [v1, v1 - 0.001, lift, -0.012, 0.62]]) {
      const base = P.length / 3;
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * len - len / 2, t = (i / n) * across, up = wave * (0.5 + 0.5 * Math.cos(t * 2 * PI)) ** 1.4, q = (0.86 + 0.24 * hash(Math.floor(t + 0.001), c)) * dim;
        P.push(u, ha + up, va, u, hb + (hb < 0 ? 0 : up), vb); shade.push(q, q);
        if (i < n) { const a = base + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('shade', new THREE.Float32BufferAttribute(shade, 1)); g.setIndex(I); g.computeVertexNormals();
  k.put(g, name, { rough: 0.75, tex: false });
}

/** Small house, gable and door to +z. wall and roof: colours; lit: light behind the windows. */
export function house(s, { w = 1.6, h = 1, d = 1.2, wall = 'white', roof = 'brick', chimney = true, lit = false } = {}) {
  const q = w / 1.6, H = Math.round((h / q) * 50) / 50, D = Math.round((d / q) * 50) / 50, scan = w > 0.7; // small houses in a landscape are lighter
  const g = new THREE.Group(), body = new THREE.Group();
  body.add(...baked(s, ['house', H, D, wall, roof, chimney, lit, scan && texFor(q)], (k) => {
    const X = 0.8, t = 0.06, eave = 0.14, m = (0.7 * H - t * 1.4) / X, slope = Math.hypot(X + eave, (X + eave) * m), tilt = Math.atan(m), top = H + X * m, L = D * 1.12 + 0.04;
    k.prism([[-X, 0], [X, 0], [X, H], [0, top], [-X, H]], D, wall, { r: 0.012, ...(scan ? { tex: 'plaster', texSize: texFor(1.4 * q) } : { tex: false, rough: 0.9 }) });
    k.box(X * 2 + 0.05, 0.1, D + 0.05, 'stone', { at: [0, 0.05, 0], r: 0.012, rough: 0.9 });
    // Roof: boards below, tiles above, white boards along the gables.
    for (const sd of [1, -1]) k.group({ at: [0, top, 0], rot: [0, sd > 0 ? PI / 2 : -PI / 2, 0] }, () => k.group({ rot: [tilt, 0, 0] }, () => {
      k.box(L - 0.03, t * 0.55, slope + 0.04, 'darkwood', { at: [0, t * 0.32, slope / 2 - 0.02], r: 0, tex: false });
      k.group({ at: [0, t * 0.62, 0] }, () => tiles(k, L, slope + 0.03, roof, { across: Math.max(6, Math.round(L / (scan ? 0.105 : 0.14))), courses: k.low ? 5 : scan ? 8 : 6, seed: sd, fine: scan }));
      for (const e of [-1, 1]) k.prism([[-t * m * 1.05, t * 1.05], [slope + 0.008, t * 1.05], [slope + 0.008, -t * 0.4], [t * m * 0.4, -t * 0.4]], 0.03, 'white', { at: [e * (L / 2 - 0.004), 0, 0], rot: [0, -PI / 2, 0], r: 0.006, rough: 0.6 });
      k.box(L - 0.03, t * 1.2, 0.02, 'white', { at: [0, t * 0.2, slope], r: 0.004, rough: 0.6 });
    }));
    const ridge = k.low ? 2 : Math.round(L / (scan ? 0.17 : 0.3));
    for (let i = 0; i < ridge; i++) k.put(skin(1, scan ? 8 : 4, (u, v) => { const a = -0.25 + v * (PI + 0.5), r = 0.05 + (u ? 0.007 : 0); return [Math.cos(a) * r, Math.sin(a) * r, (u - 0.5) * (L / ridge + 0.01)]; }, { turn: false }), roof, { at: [0, top + t * 0.62, mix(-L / 2, L / 2, (i + 0.5) / ridge)], tex: false, rough: 0.75, shade: 0.9 + 0.12 * (i % 2), side: 'double' });
    // Gutters along both eaves, with a pipe down at the back and front corners.
    const gx = X + eave + 0.035, gy = top - (X + eave) * m - 0.015;
    if (!k.low) for (const sd of [1, -1]) {
      k.put(skin(1, 8, (u, v) => { const a = PI + v * PI; return [Math.cos(a) * 0.034, Math.sin(a) * 0.034, (u - 0.5) * L]; }), 'zinc', { at: [sd * gx, gy, 0], side: 'double' });
      const z = (D / 2 - 0.05) * sd, px = X + 0.03;
      k.pipe([[sd * gx, gy - 0.03, z], [sd * (gx - 0.01), gy - 0.06, z], [sd * px, gy - 0.13, z], [sd * px, gy - 0.18, z], [sd * px, 0.03, z]], 0.016, 'zinc', { seg: scan ? 24 : 10, sides: scan ? 8 : 5, tension: 0.2 });
    }
    // Front: door with frame, panels, handle and step; windows; a small one under the roof.
    const F = D / 2, dw = 0.29, dh = 0.62 * Math.min(1, H), wy = 0.57 * H, wh = 0.36 * Math.min(1.05, H), door = k.tone('darkwood');
    k.group({ at: [0, 0.07, F] }, () => {
      k.box(dw, dh, 0.03, door, { at: [0, dh / 2, 0], r: 0.004, rough: 0.6 });
      for (const e of [-1, 1]) k.box(0.035, dh + 0.035, 0.05, 'white', { at: [e * (dw / 2 + 0.014), dh / 2 + 0.01, 0.008], r: 0.006, rough: 0.55 });
      k.box(dw + 0.09, 0.04, 0.06, 'white', { at: [0, dh + 0.018, 0.012], r: 0.006, rough: 0.55 });
      if (scan && !k.low) for (const e of [-1, 1]) for (const [y, hh, dark] of [[0.22, 0.3, 0], [0.62, 0.34, 1]]) { k.box(dw * 0.36, dh * hh, 0.014, door, { at: [e * dw * 0.22, dh * (y + 0.02 * dark), 0.016], r: 0.006, shade: dark ? 1.3 : 1.18, rough: 0.6 }); }
      k.box(0.014, 0.07, 0.01, 'gold', { at: [dw * 0.38, dh * 0.45, 0.018], r: 0.003 }); k.ball(0.015, 'gold', { at: [dw * 0.38, dh * 0.46, 0.038], seg: 10 });
    });
    k.box(dw + 0.2, 0.07, 0.17, 'stone', { at: [0, 0.035, F + 0.09], r: 0.012 }); if (!k.low) k.box(dw + 0.34, 0.035, 0.29, 'stone', { at: [0, 0.0175, F + 0.13], r: 0.01 });
    const bars = k.low ? [0, 0] : [1, 1], sill = scan;
    for (const x of [-0.46, 0.46]) k.group({ at: [x, wy, F] }, () => pane(k, 0.32, wh, { lit, bars }));
    k.group({ at: [0, H + 0.24 * m * X, F] }, () => pane(k, 0.2, 0.19, { lit, bars: k.low ? [0, 0] : [1, 0] }));
    if (!k.low) {
      const side = D > 0.95 ? [-0.24 * D, 0.24 * D] : [0];
      for (const sd of [1, -1]) for (const z of side) k.group({ at: [sd * X, wy, z], rot: [0, (sd * PI) / 2, 0] }, () => pane(k, 0.27, wh, { lit, bars, sill }));
      if (scan) for (const x of [-0.4, 0.4]) k.group({ at: [x, wy, -F], rot: [0, PI, 0] }, () => pane(k, 0.32, wh, { lit, bars }));
    }
    if (chimney) {
      const cx = 0.42, foot = top - cx * m - 0.08, up = 1.68 * H + 0.02, cw = 0.2;
      k.box(cw, up - foot, cw, 'bricks', { at: [cx, (up + foot) / 2, -0.1 * D], r: 0.004, ...(scan ? { texSize: texFor(0.4 * q) } : { tex: false }) });
      k.box(cw + 0.05, 0.035, cw + 0.05, 'concrete', { at: [cx, up + 0.012, -0.1 * D], r: 0.008, tex: false, rough: 0.9 });
      k.box(cw + 0.05, 0.03, cw + 0.05, 'zinc', { at: [cx, foot + 0.12 + cw * 0.5 * m * 0.5, -0.1 * D], r: 0.004, rot: [0, 0, -tilt] });
      if (!k.low) k.turn([[0.045, 0], [0.04, 0.05], [0.036, 0.09], [0.045, 0.1], [0.045, 0.115], [0.03, 0.115], [0.028, 0.05]], roof === 'white' ? 'brick' : 'brick', { at: [cx, up + 0.03, -0.1 * D], seg: 14, rough: 0.8 });
    }
  }));
  body.scale.setScalar(q); g.add(body);
  return g;
}

// ---------- tower ----------

/** Block of flats / skyscraper: a stone grid with glass set back in it, an entrance, and the machine rooms on the roof. */
export function tower(s, { w = 1, h = 3, d = 1, name = 'stone', floors = 8 } = {}) {
  return model(s, ['tower', w, h, d, name, floors], (k) => {
    const T = Math.min(w, d), fh = h / (floors + 0.35), base = fh * 1.25, in_ = T * 0.028, glass = k.tone('glass'), dark = k.tone('night'), rows = floors - 1, up = (h - base - fh * 0.1) / Math.max(1, rows);
    let n = 0; const dice = () => { n += 1; const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
    k.box(w - in_ * 2, h - 0.01, d - in_ * 2, glass.clone().lerp(dark, 0.7), { at: [0, h / 2, 0], r: 0, rough: 0.15 });
    const pier = T * 0.045, nx = Math.max(3, Math.round(w / T * 5)), nz = Math.max(3, Math.round(d / T * 5));
    for (const [a, b, bays, turn] of [[w, d, nx, 0], [d, w, nz, 1]]) for (const sd of [1, -1]) k.group({ rot: [0, (turn * PI) / 2 + (sd < 0 ? PI : 0), 0] }, () => {
      const F = b / 2, cell = (a - pier) / bays;
      if (!k.low) for (let i = 0; i < rows; i++) for (let j = 0; j < bays; j++) { // every pane reflects a little differently; here and there a blind is down
        const x = -a / 2 + pier / 2 + (j + 0.5) * cell, y = base + (i + 0.5) * up, r = dice(), ph = up * 0.66, half = cell * 0.5;
        k.box(cell - pier * 0.7, ph, 0.004, glass.clone().lerp(dark, 0.25 + 0.4 * r), { at: [x, y + up * 0.1, F - in_ + 0.002], r: 0, rough: 0.1 });
        if (r > 0.72) k.box(cell - pier * 0.8, ph * (r - 0.5), 0.004, 'bone', { at: [x, y + up * 0.1 + ph / 2 - (ph * (r - 0.5)) / 2, F - in_ + 0.005], r: 0, rough: 0.9 });
        if (bays < 9) k.box(pier * 0.14, ph, 0.006, 'iron', { at: [x + half * 0.02, y + up * 0.1, F - in_ + 0.006], r: 0, rough: 0.5 });
      }
      for (let j = 0; j <= bays; j++) k.box(pier * (j % bays ? 0.62 : 1), h - fh * 0.12, in_ * 1.6, name, { at: [-a / 2 + pier / 2 + j * cell, h / 2, F - in_ * 0.7], r: Math.min(0.006, pier * 0.15), rough: 0.85, tex: false });
      for (let i = 0; i <= rows; i++) k.box(a - pier * 0.4, up * 0.3, in_ * 1.25, name, { at: [0, base + i * up, F - in_ * 0.62], r: Math.min(0.006, up * 0.05), shade: 0.95, rough: 0.85, tex: false });
      k.box(a - 0.002, fh * 0.12, in_ * 2, name, { at: [0, fh * 0.06, F - in_ * 0.8], r: 0, shade: 0.75, tex: false });
    });
    // Entrance to +z with a canopy.
    k.box(w * 0.3, fh * 0.06, T * 0.16, 'white', { at: [0, base * 0.66, d / 2 + T * 0.05], r: 0.004, rough: 0.6 }); k.box(w * 0.2, base * 0.6, 0.006, glass.clone().lerp(dark, 0.3), { at: [0, base * 0.32, d / 2 + 0.002], r: 0, rough: 0.1 }); for (const x of [-0.1, 0, 0.1]) k.box(w * 0.01, base * 0.62, 0.01, 'steel', { at: [w * x, base * 0.32, d / 2 + 0.004], r: 0 });
    // Roof: parapet, lift house, cooling units, a mast.
    const y = h, p = T * 0.04;
    k.box(w - p, 0.004, d - p, 'grey', { at: [0, y - fh * 0.03, 0], r: 0, shade: 0.8, rough: 0.95 });
    for (const sd of [1, -1]) { k.box(w, fh * 0.2, p, name, { at: [0, y, sd * (d / 2 - p / 2)], r: 0.004, tex: false, rough: 0.85 }); k.box(p, fh * 0.2, d, name, { at: [sd * (w / 2 - p / 2), y, 0], r: 0.004, tex: false, rough: 0.85 }); }
    k.box(w * 0.42, fh * 0.6, d * 0.34, name, { at: [-w * 0.12, y + fh * 0.28, -d * 0.12], r: 0.005, tex: false, shade: 1.06, rough: 0.85 });
    if (k.low) return;
    for (let i = 0; i < 5; i++) k.box(w * 0.36, fh * 0.03, 0.006, 'iron', { at: [-w * 0.12, y + fh * (0.2 + i * 0.07), -d * 0.12 + d * 0.171], r: 0 });
    for (const [x, z] of [[0.26, 0.2], [0.26, -0.02]]) { k.box(w * 0.15, fh * 0.26, d * 0.15, 'white', { at: [w * x, y + fh * 0.13, d * z], r: 0.004, rough: 0.6 }); k.cyl(T * 0.05, fh * 0.04, 'iron', { at: [w * x, y + fh * 0.27, d * z], seg: 14 }); }
    k.rod([-w * 0.2, y + fh * 0.5, -d * 0.12], [-w * 0.2, y + fh * 0.95, -d * 0.12], T * 0.006, 'steel', { r2: T * 0.003 }); k.rod([-w * 0.24, y + fh * 0.8, -d * 0.12], [-w * 0.16, y + fh * 0.8, -d * 0.12], T * 0.003, 'steel');
  });
}

// ---------- cloud ----------

const puffs = new Map(), spheres = new Map();
const sphere = (n) => { if (!spheres.has(n)) { const g = new THREE.IcosahedronGeometry(1, n); g.deleteAttribute('uv'); g.deleteAttribute('normal'); spheres.set(n, THREE.mergeVertices(g)); } return spheres.get(n); };
/** A heap of balls that share one skin: rays from the middle line find the outermost ball. Cheap, and one closed surface. */
function heap(seed, detail) {
  const key = `${seed}|${detail}`; if (puffs.has(key)) return puffs.get(key).clone();
  let n = seed * 13.7 + 1; const dice = (a = 0, b = 1) => { n += 1; const q = Math.sin(n * 78.233 + seed) * 43758.5453; return a + (b - a) * (q - Math.floor(q)); };
  const FLAT = -0.17, balls = [], tall = dice(0.85, 1.12);
  // Big heaps in the middle, then smaller puffs sitting on them.
  for (const [x, y, z, r] of [[0, 0, 0, 0.28], [0.24, -0.05, 0.03, 0.2], [-0.25, -0.05, -0.01, 0.2], [0.08, 0.1 * tall, -0.03, 0.2], [-0.12, 0.08 * tall, 0.04, 0.19], [0.4, -0.1, 0, 0.115], [-0.41, -0.11, 0.02, 0.11]]) balls.push([x + dice(-0.03, 0.03), y, z + dice(-0.03, 0.03), r * dice(0.92, 1.08)]);
  // Rays start along a line, not in one point: the cloud is long. t: how far a ray runs until it leaves the last ball.
  const LONG = 0.3, SOFT = 95, d = new THREE.Vector3(), start = () => d.x * Math.abs(d.x) * LONG;
  const leave = ([bx, by, bz, r]) => { const cx = bx - start(), cy = by + 0.02, b = cx * d.x + cy * d.y + bz * d.z, q = b * b - (cx * cx + cy * cy + bz * bz) + r * r; return q > 0 ? b + Math.sqrt(q) : 0; };
  for (let i = 0; i < 110; i++) {
    const b = balls[i % 7], a = dice(0, 6.283), e = dice(-0.25, 1.4), r = b[3] * dice(0.2, 0.5);
    const c = [b[0] + Math.cos(a) * Math.cos(e) * b[3], b[1] + Math.sin(e) * b[3], b[2] + Math.sin(a) * Math.cos(e) * b[3]];
    d.set(c[0], c[1] + 0.02, c[2]).normalize(); for (let n = 0; n < 4; n++) d.set(c[0] - start(), c[1] + 0.02, c[2]).normalize();
    const t = Math.max(...balls.slice(0, 7).map(leave)) - r * 0.15; // sits on the big heaps, half sunk in
    balls.push([start() + d.x * t, d.y * t - 0.02, d.z * t, r]);
  }
  const dirs = sphere(detail).clone(), p = dirs.attributes.position, shade = new Float32Array(p.count), all = balls.length, F = new Float64Array(balls.flat());
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i);
    const dx = d.x, dy = d.y, dz = d.z, ox = start(); let sum = 0, big = 0, core = 0;
    for (let j = 0; j < all; j++) { const cx = F[j * 4] - ox, cy = F[j * 4 + 1] + 0.02, cz = F[j * 4 + 2], r = F[j * 4 + 3], b = cx * dx + cy * dy + cz * dz, q = b * b - (cx * cx + cy * cy + cz * cz) + r * r; if (q <= 0) continue; const t = b + Math.sqrt(q); if (t <= 0) continue; if (t > big - 0.08) sum += Math.exp((t - 0.3) * SOFT); if (t > big) big = t; if (j < 7 && t > core) core = t; }
    const t = sum > 0 ? Math.min(big + 0.01, Math.log(sum) / SOFT + 0.3) : 0.05; let y = dy * t - 0.02;
    const low = FLAT + 0.01 * Math.sin(dx * 9 + seed) * Math.cos(dz * 8); if (y < low + 0.05) y = low + 0.05 * Math.exp((y - low - 0.05) / 0.05); // flat base, where the air reaches its dew point
    p.setXYZ(i, ox + d.x * t, y, d.z * t);
    shade[i] = mix(0.55, 1, smooth(FLAT - 0.01, 0.12, y)) * mix(0.66, 1, smooth(-0.004, 0.05, t - core)); // darker below and between the heads
  }
  dirs.setAttribute('shade', new THREE.BufferAttribute(shade, 1)); dirs.computeVertexNormals();
  puffs.set(key, dirs); return dirs.clone();
}

/** Fair-weather cloud with a flat base, centred on the origin, about `size` wide. */
export function cloud(s, { size = 1.6, name = 'white', opacity = 1, seed = 1 } = {}) {
  const g = new THREE.Group(), kind = ((Math.floor(Math.abs(seed)) % 6) + 6) % 6, tone = s.tone(name), blue = s.tone('sky').lerp(s.tone('grey'), 0.4);
  const geometry = heap(kind, s.low ? 8 : 18), k = geometry.attributes.shade, col = new Float32Array(k.count * 3), c = new THREE.Color();
  for (let i = 0; i < k.count; i++) c.copy(tone).lerp(blue, (1 - k.getX(i)) * 0.6).multiplyScalar(0.8 + 0.12 * k.getX(i)).toArray(col, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); geometry.deleteAttribute('shade');
  const m = s.mesh(geometry, '#ffffff', { vertexColors: true, rough: 1, opacity });
  if (opacity < 1 && opacity > 0.5) { m.material = m.material.clone(); m.material.depthWrite = true; } // a thin cloud hides its own back
  if (seed % 2) m.rotation.y = 0.35; // six shapes, two ways round
  g.add(m); g.scale.setScalar(size);
  return g;
}
