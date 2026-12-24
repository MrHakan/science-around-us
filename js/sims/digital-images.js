// A photo as numbers. The picture as a relief of 72 × 48 columns, a real JPEG squeeze block by block (cosine waves, rounding,
// Huffman code), and a drawing whose equal neighbours are tied together without losing anything.
import { fmt, clamp, lerp, plot, label } from '../kit.js';

const TAU = Math.PI * 2, smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

// ---------- the picture ----------

const W = 72, H = 48, hash = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const over = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** A lighthouse by the sea at a point (u, v) from 0 to 1. `flat` gives a drawing in six plain colours instead of a photo. */
function scene(u, v, flat) {
  const hill = 0.8 - 0.16 * Math.exp(-(((u - 0.72) / 0.22) ** 2)) + (flat ? 0 : 0.012 * noise(u * 30, 3)), cx = 0.7, top = 0.2, foot = 0.72, half = lerp(0.034, 0.055, clamp((v - top) / (foot - top), 0, 1)), d = Math.abs(u - cx);
  let c = flat ? [120, 178, 224] : over([74, 132, 196], [214, 226, 232], clamp(v / 0.56, 0, 1) ** 1.4);
  if (!flat) { const q = noise(u * 5 + 2, v * 9) * 0.6 + noise(u * 13, v * 22) * 0.4; c = over(c, [250, 248, 244], smooth(q, 0.52, 0.8) * smooth(0.5 - v, 0, 0.2) * 0.9); }
  if (v > 0.56) c = flat ? [38, 92, 140] : over([52, 112, 146], [18, 58, 92], clamp((v - 0.56) / 0.4, 0, 1)).map((q) => q + 34 * (noise(u * 26, v * 95) - 0.5));
  if (v > hill) c = flat ? [78, 140, 72] : [84, 124, 60].map((q, i) => q + (i === 1 ? 74 : 56) * (hash(Math.floor(u * 144), Math.floor(v * 96)) - 0.5));
  if (v > top && v < foot && d < half) { const band = Math.floor((v - top) / 0.105) % 2, shade = flat ? 1 : 1.08 - 0.5 * clamp((u - cx + half) / (2 * half), 0, 1) ** 1.5; c = (band ? [204, 52, 44] : [246, 242, 234]).map((q) => q * shade); }
  if (v > 0.135 && v < top && d < 0.026) c = d < 0.012 ? [255, 232, 140] : [60, 64, 74]; if (v > 0.09 && v <= 0.135 && d < 0.034 * ((v - 0.075) / 0.06)) c = [176, 44, 38]; if (v > 0.193 && v < 0.215 && d < 0.05) c = [52, 56, 66];
  return c.map((q) => clamp(Math.round(q), 0, 255));
}
/** The picture as w × h points with three numbers each. */
export function shot(w, h, kind = 'photo') { const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (kind === 'noise') { out.push([0, 1, 2].map((k) => Math.floor(256 * hash(x * 3 + k, y + 51)))); continue; } if (kind === 'drawing') { out.push(scene((x + 0.5) / w, (y + 0.5) / h, true)); continue; } const sum = [0, 0, 0]; for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) scene((x + a) / w, (y + b) / h, false).forEach((q, i) => { sum[i] += q / 4; }); out.push(sum.map(Math.round)); } return out; }

// ---------- squeezing as in a JPEG file ----------

const LUMA = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const TINT = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, ...Array(32).fill(99)];
const ZIG = Array.from({ length: 64 }, (_, i) => i).sort((a, b) => { const [r, c, q, d] = [Math.floor(a / 8), a % 8, Math.floor(b / 8), b % 8], s1 = r + c, s2 = q + d; return s1 - s2 || (s1 % 2 ? r - q : c - d); });
const COS = Array.from({ length: 8 }, (_, x) => Array.from({ length: 8 }, (_, k) => Math.cos(((2 * x + 1) * k * Math.PI) / 16) * (k ? 0.5 : Math.SQRT1_2 / 2)));
const forward = (b) => { const t = Array(64).fill(0), o = Array(64).fill(0); for (let y = 0; y < 8; y++) for (let k = 0; k < 8; k++) for (let x = 0; x < 8; x++) t[y * 8 + k] += b[y * 8 + x] * COS[x][k]; for (let m = 0; m < 8; m++) for (let k = 0; k < 8; k++) for (let y = 0; y < 8; y++) o[m * 8 + k] += t[y * 8 + k] * COS[y][m]; return o; };
const inverse = (f) => { const t = Array(64).fill(0), o = Array(64).fill(0); for (let m = 0; m < 8; m++) for (let k = 0; k < 8; k++) { const v = f[m * 8 + k]; if (v) for (let x = 0; x < 8; x++) t[m * 8 + x] += v * COS[x][k]; } for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) for (let m = 0; m < 8; m++) o[y * 8 + x] += t[m * 8 + x] * COS[y][m]; return o; };
const divisor = (table, quality) => { const s = quality < 50 ? 5000 / quality : 200 - 2 * quality; return table.map((q) => clamp(Math.floor((q * s + 50) / 100), 1, 255)); };
const toYcc = ([r, g, b]) => [0.299 * r + 0.587 * g + 0.114 * b, 128 - 0.1687 * r - 0.3313 * g + 0.5 * b, 128 + 0.5 * r - 0.4187 * g - 0.0813 * b];
const toRgb = ([y, b, r]) => [y + 1.402 * (r - 128), y - 0.34414 * (b - 128) - 0.71414 * (r - 128), y + 1.772 * (b - 128)].map((q) => clamp(Math.round(q), 0, 255));
/** Bits that a best-fitting Huffman code needs for a list of signs. */
export function huffman(count) { let q = [...count.values()]; if (q.length < 2) return q.reduce((a, b) => a + b, 0); let bits = 0; while (q.length > 1) { q.sort((a, b) => a - b); const [a, b, ...rest] = q; bits += a + b; q = [...rest, a + b]; } return bits; }
const size = (v) => (v === 0 ? 0 : Math.floor(Math.log2(Math.abs(v))) + 1);
/** Prepare a picture of w × h points: the 64 waves of every block, for brightness and (at half the fineness) for the two colour parts. */
export function waves(pix, w, h) {
  const ycc = pix.map(toYcc), parts = []; const cut = (get, bw, bh, table, k) => { const blocks = []; for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) blocks.push(forward(Array.from({ length: 64 }, (_, i) => get(bx * 8 + (i % 8), by * 8 + Math.floor(i / 8)) - 128))); parts.push({ blocks, bw, bh, table, k }); };
  cut((x, y) => ycc[y * w + x][0], w / 8, h / 8, LUMA, 0);
  for (const k of [1, 2]) cut((x, y) => { let s = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += ycc[Math.min(h - 1, y * 2 + b) * w + Math.min(w - 1, x * 2 + a)][k]; return s / 4; }, Math.ceil(w / 16), Math.ceil(h / 16), TINT, k);
  return parts;
}
/** Round the waves for a quality from 1 to 100, count the bits, and put the picture together again. */
export function squeeze(parts, w, h, quality, rebuild = true) {
  let bits = 0, kept = 0; const planes = [];
  for (const { blocks, bw, bh, table, k } of parts) { const q = divisor(table, quality), dc = new Map(), ac = new Map(), plane = new Float32Array(bw * bh * 64); let last = 0; const add = (m, v) => m.set(v, (m.get(v) || 0) + 1);
    blocks.forEach((f, n) => { const c = f.map((v, i) => Math.round(v / q[i])), d = size(c[0] - last); last = c[0]; add(dc, d); bits += d; let run = 0; for (let i = 1; i < 64; i++) { const v = c[ZIG[i]]; if (!v) { run += 1; continue; } while (run > 15) { add(ac, 240); run -= 16; } add(ac, run * 16 + size(v)); bits += size(v); run = 0; } if (run) add(ac, 0); if (!k) kept += c.filter(Boolean).length;
      if (rebuild) { const o = inverse(c.map((v, i) => v * q[i])), bx = n % bw, by = Math.floor(n / bw); for (let i = 0; i < 64; i++) plane[(by * 8 + Math.floor(i / 8)) * bw * 8 + bx * 8 + (i % 8)] = o[i] + 128; } });
    bits += huffman(dc) + huffman(ac); planes.push({ plane, stride: bw * 8 }); }
  const out = []; if (rebuild) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push(toRgb([planes[0].plane[y * planes[0].stride + x], ...[1, 2].map((k) => planes[k].plane[(y >> 1) * planes[k].stride + (x >> 1)])]));
  return { bytes: bits / 8, kept: kept / parts[0].blocks.length, out };
}

// ---------- tying equal neighbours together ----------

/** Runs of equal colour in every row: [colour, length, x, y]. */
function runs(pix, w, h) { const out = []; for (let y = 0; y < h; y++) { let x = 0; while (x < w) { const c = pix[y * w + x].join(); let n = 1; while (x + n < w && pix[y * w + x + n].join() === c) n += 1; out.push([pix[y * w + x], n, x, y]); x += n; } } return out; }
/** Bytes for the runs: a Huffman code for the colours and one for the lengths, and the list of colours itself. */
function runBytes(list) { const a = new Map(), b = new Map(); for (const [c, n] of list) { const k = c.join(); a.set(k, (a.get(k) || 0) + 1); b.set(n, (b.get(n) || 0) + 1); } return (huffman(a) + huffman(b)) / 8 + a.size * 4 + b.size; }

export default {
  id: 'digital-images',
  label: 'A photo of a lighthouse built from thousands of coloured columns, each as high as its point is bright',
  shadow: 6,
  views: {
    home: { from: [0.3, 6.4, 7.6], at: [0, 0.4, 0.1] },
    pixels: { from: [0.3, 6.4, 7.6], at: [0, 0.4, 0.1] },
    near: { from: [1.5, 2.9, 2.6], at: [1.05, 0.5, -0.6] },
    layers: { from: [0.3, 8.6, 9.4], at: [0, 0.2, 0.2] },
    squeeze: { from: [0.4, 3.6, 9.2], at: [0.2, 1.95, 0] },
    photo: { from: [-1.4, 2.5, 6.0], at: [-1.45, 2.3, 0] },
    waves: { from: [3.4, 4.6, 5.4], at: [2.9, 0.9, 0.6] },
    runs: { from: [0.1, 3.4, 8.8], at: [0, 2.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'pixels', options: [{ value: 'pixels', label: 'A photo as numbers', view: 'pixels' }, { value: 'squeeze', label: 'Squeezed as a JPEG', view: 'squeeze' }, { value: 'runs', label: 'Packed without loss', view: 'runs' }] },
    fine: { label: 'Points across', value: '72', options: [{ value: '9', label: '9' }, { value: '18', label: '18' }, { value: '36', label: '36' }, { value: '72', label: '72' }], when: (p) => p.mode === 'pixels' },
    shades: { label: 'Steps from dark to light', value: '256', options: [{ value: '2', label: '2' }, { value: '4', label: '4' }, { value: '16', label: '16' }, { value: '256', label: '256' }], when: (p) => p.mode === 'pixels' },
    split: { label: 'Pull the colours apart', min: 0, max: 1, step: 0.05, value: 0, digits: 2, when: (p) => p.mode === 'pixels' },
    quality: { label: 'Quality', min: 2, max: 95, step: 1, value: 75, digits: 0, when: (p) => p.mode === 'squeeze' },
    block: { label: 'Look at a block', value: 'edge', options: [{ value: 'sky', label: 'In the sky' }, { value: 'edge', label: 'On the tower' }, { value: 'grass', label: 'In the grass' }], when: (p) => p.mode === 'squeeze' },
    pic: { label: 'The picture is', value: 'drawing', options: [{ value: 'drawing', label: 'A drawing' }, { value: 'photo', label: 'A photo' }, { value: 'noise', label: 'Pure chance' }], when: (p) => p.mode === 'runs' },
    loose: { label: 'Pull the pieces apart', min: 0, max: 1, step: 0.05, value: 0.5, digits: 2, when: (p) => p.mode === 'runs' },
  },
  actions: { crush: { label: 'Squeeze harder and harder', primary: true }, again: 'Start again' },
  readouts: {
    a: { pixels: 'Points in the picture', squeeze: 'Waves kept in each block', runs: 'Points in the picture' },
    b: { pixels: 'Numbers in all', squeeze: 'Room it takes', runs: 'Pieces of one colour' },
    c: { pixels: 'Room it takes', squeeze: 'Smaller by a factor of', runs: 'Room it takes' },
    d: { pixels: 'A phone photo of this kind', squeeze: 'What you notice', runs: 'After unpacking' },
  },
  notes: {
    column: { title: 'One point', text: 'A column stands for one point, called a pixel. Its height is the brightness, from 0 to 255.' },
    red: { title: 'Red, green, blue', text: 'Three numbers for each point. A screen lights three tiny lamps with them.' },
    frame: { title: 'A block', text: 'Eight by eight points. Each block is squeezed on its own.' },
    wave: { title: 'The 64 patterns', text: 'Every block can be mixed from these patterns. The height of a bar says how much of each is needed.' },
    rod: { title: 'A rod', text: 'Neighbours of the same colour are tied together: one colour and one length instead of many points.' },
  },
  anchors: ['tower', 'sky', 'corner', 'low', 'enlarged', 'busy'],
  chart: { height: 146, label: 'One row of the picture as three curves, the file size against the quality, or the room each kind of picture needs' },

  build(s) {
    const { p } = s, scenes = { pixels: relief(s), squeeze: jpeg(s), runs: rods(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        crush() { if (p.mode !== 'squeeze') s.set('mode', 'squeeze'); scenes.squeeze.crush(); },
        again() { for (const [k, v] of Object.entries({ fine: '72', shades: '256', split: 0, quality: 75, block: 'edge', pic: 'drawing', loose: 0.5 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const kilo = (b) => (b < 1000 ? `${fmt(b)} bytes` : b < 1e6 ? `${fmt(b / 1000, b < 1e4 ? 1 : 0)} thousand bytes` : `${fmt(b / 1e6, 1)} million bytes`);

// ---------- the relief ----------

function relief(s) {
  const { p, THREE } = s, { root, take, on } = own(s), WIDE = 7.2, DEEP = 4.8; root.add(s.ground(0)); const plate = take(s.box(WIDE + 0.5, 0.12, DEEP + 0.5, 'darkwood', { at: [0, 0.06, 0], r: 0.03 }));
  const cols = take(s.many(new THREE.BoxGeometry(1, 1, 1), W * H * 3, 'white', { rough: 0.75, cast: false })), tint = new THREE.Color(), at = new THREE.Matrix4(); const shots = {}; let key = '', data = [], n = W, m = H, clock = 0, mid = [];
  // Pulled apart, the three colour pictures lie side by side at half their size.
  const small = () => (p.split > 0.01 ? lerp(1, 0.52, p.split) : 1), slot = (x, y, k = 0) => { const f = small(), apart = p.split > 0.01; return [(((x + 0.5) / n - 0.5) * WIDE) * f + (apart ? (k - 1) * 3.95 * p.split : 0), 0.13 + (apart ? (2 - k) * 0.9 * Math.sin(Math.PI * p.split) : 0), ((y + 0.5) / m - 0.5) * DEEP * f]; };
  const step = (v) => { const q = +p.shades - 1; return Math.round((Math.round((v / 255) * q) / q) * 255); };
  const build = () => {
    n = +p.fine; m = (n * 2) / 3; data = (shots[n] ??= shot(n, m)).map((c) => c.map(step)); plate.scale.x = 1 + 0.56 * p.split; const f = small(), cell = (WIDE / n) * f, apart = p.split > 0.01; let i = 0;
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const c = data[y * n + x]; for (const k of apart ? [0, 1, 2] : [0]) { const v = apart ? c[k] : 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], h = 0.03 + (v / 255) * 0.75 * lerp(1, 0.8, p.split), [px, py, pz] = slot(x, y, k); at.makeScale(cell * 0.94, h, cell * 0.94).setPosition(px, py + h / 2, pz); cols.mesh.setMatrixAt(i, at); if (apart) tint.setRGB(k === 0 ? c[0] / 255 : 0.02, k === 1 ? c[1] / 255 : 0.02, k === 2 ? c[2] / 255 : 0.02, THREE.SRGBColorSpace); else tint.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace); cols.tint(i, tint); i += 1; } }
    cols.show(i).done(); mid = Array.from({ length: n }, (_, x) => data[Math.floor(m * 0.34) * n + x]);
  };
  const spot = (u, v, k = 0) => { const x = clamp(Math.floor(u * n), 0, n - 1), y = clamp(Math.floor(v * m), 0, m - 1), c = data[y * n + x] || [0, 0, 0], q = slot(x, y, k); return [q[0], q[1] + 0.05 + ((0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255) * 0.75, q[2]]; };
  s.anchor('column', on(() => spot(0.7, 0.35))); s.anchor('tower', on(() => spot(0.69, 0.55))); s.anchor('sky', on(() => spot(0.25, 0.2))); s.anchor('red', on(() => { const q = slot(Math.floor(n * 0.69), Math.floor(m * 0.35), 0); return p.split > 0.2 && [q[0], q[1] + 0.55, q[2]]; }));
  ['red', 'green', 'blue'].forEach((name, k) => s.label(name, on(() => p.split > 0.3 && [slot(n / 2, 0, k)[0], 0.2, slot(0, m - 1, k)[2] + 0.35]), { side: 'bottom', tone: k === 0 ? 'hot' : k === 1 ? 'good' : 'cold' }));
  return {
    root, start() {},
    update(dt) {
      const k = `${p.fine}|${p.shades}|${p.split.toFixed(2)}`; if (k !== key) { key = k; build(); }
      if ((clock -= dt) < 0) { clock = 0.15; const bits = Math.log2(+p.shades), pts = n * m; s.read('a', `${fmt(n)} × ${fmt(m)} = ${fmt(pts)}`); s.read('b', `${fmt(pts * 3)}, three for each point`); s.read('c', kilo((pts * 3 * bits) / 8)); s.read('d', `12 million points, ${fmt((36 * bits) / 8, bits < 8 ? 1 : 0)} million bytes`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, step2 = (k) => mid.flatMap((q, i) => [[i, q[k]], [i + 1, q[k]]]), { my } = plot(ctx, { x: X, y: 12, w: w - X - 18, h: h - 40, c, grid: 3, xmin: 0, xmax: Math.max(1, n), ymin: 0, ymax: 255, series: [[0, c.hot], [1, c.good], [2, c.cold]].map(([k, color]) => ({ data: step2(k), color, width: 1.9 })) });
      label(ctx, '255', X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'one row, left to right' : 'one row of the picture, from left to right, past the tower', w - 18, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the JPEG ----------

const BLOCK = { sky: [2, 1], edge: [6, 2], grass: [5, 5] };
function jpeg(s) {
  const { p, THREE } = s, { root, take, on } = own(s); root.add(s.ground(0));
  const PW = 4.8, PH = 3.2, C = [-1.45, 2.25], src = shot(W, H), parts = waves(src, W, H), raw = W * H * 3;
  take(s.box(PW + 0.24, PH + 0.24, 0.08, 'darkwood', { at: [C[0], C[1], -0.06], r: 0.02 })); for (const x of [-1, 1]) take(s.box(0.1, C[1], 0.1, 'darkwood', { at: [C[0] + x * 1.9, C[1] / 2, -0.15], r: 0.02 }));
  const tex = s.paint(W, H, () => {}); tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; const dots = tex.image.getContext('2d').createImageData(W, H);  take(s.textured(new THREE.PlaneGeometry(PW, PH), tex, { plain: true }), C[0], C[1], 0.0);
  const small = s.paint(160, 160, () => {}); take(s.box(1.5, 1.5, 0.08, 'darkwood', { at: [2.9, 3.0, -0.56], r: 0.02 })); take(s.textured(new THREE.PlaneGeometry(1.38, 1.38), small, { plain: true }), 2.9, 3.0, -0.51); take(s.box(0.1, 2.3, 0.1, 'darkwood', { at: [2.9, 1.15, -0.65], r: 0.02 }));
  const frame = s.group(...[[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]].map(([x, y, a, b]) => s.box(a ? 0.58 : 0.035, b ? 0.58 : 0.035, 0.03, 'warn', { at: [x * 0.27, y * 0.27, 0.03], r: 0, plain: true }))); take(frame);
  // The 64 patterns lie on a table, a bar on each says how much of it the block needs.
  const CELL = 0.3, T = [2.9, 0.62, 0.95]; take(s.box(8 * CELL + 0.2, 0.1, 8 * CELL + 0.2, 'wood', { at: [T[0], T[1] - 0.06, T[2]], r: 0.02 })); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) take(s.cyl(0.06, T[1] - 0.1, 'wood'), T[0] + x * 1.1, (T[1] - 0.1) / 2, T[2] + z * 1.1);
  const base = s.paint(512, 512, (ctx) => { for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const q = Math.cos(((2 * x + 1) * u * Math.PI) / 16) * Math.cos(((2 * y + 1) * v * Math.PI) / 16), g = Math.round(128 + 112 * q); ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fillRect(u * 64 + 3 + x * 7.3, v * 64 + 3 + y * 7.3, 7.6, 7.6); } }); take(s.textured(new THREE.PlaneGeometry(8 * CELL, 8 * CELL).rotateX(-Math.PI / 2), base, { rough: 0.8 }), T[0], T[1], T[2]);
  const bars = take(s.many(new THREE.BoxGeometry(1, 1, 1), 64, 'accent', { rough: 0.5 })), M = new THREE.Matrix4(), blue = s.tone('accent'), red = s.tone('hot');
  s.label('the block, enlarged', on(() => [2.9, 3.8, -0.5]), { side: 'top' }); s.label('coarse', on(() => [T[0] - 1.3, T[1], T[2] - 0.7]), { side: 'left' }); s.label('fine', on(() => [T[0] + 1.0, T[1] - 0.1, T[2] + 1.3]), { side: 'bottom' });
  const corner = () => { const [bx, by] = BLOCK[p.block]; return [C[0] - PW / 2 + ((bx + 0.5) * 8 * PW) / W, C[1] + PH / 2 - ((by + 0.5) * 8 * PH) / H, 0.02]; };
  s.anchor('frame', on(corner)); s.anchor('wave', on(() => [T[0] + 0.45, T[1] + 0.12, T[2] - 0.2])); s.anchor('low', on(() => [T[0] - 1.05, T[1] + 0.5, T[2] - 1.05])); s.anchor('enlarged', on(() => [2.9, 2.7, -0.45])); s.anchor('corner', on(() => [C[0] - PW / 2 + 0.6, C[1] + PH / 2 - 0.6, 0.05]));
  let key = '', state = null, clock = 0, auto = -1; const curve = Array.from({ length: 24 }, (_, i) => 2 + i * 4).map((q) => [q, squeeze(parts, W, H, q, false).bytes]);
  const work = () => {
    state = squeeze(parts, W, H, Math.round(p.quality)); const ctx = tex.image.getContext('2d'); state.out.forEach(([r, g, b], i) => { dots.data[i * 4] = r; dots.data[i * 4 + 1] = g; dots.data[i * 4 + 2] = b; dots.data[i * 4 + 3] = 255; }); ctx.putImageData(dots, 0, 0); tex.needsUpdate = true;
    const [bx, by] = BLOCK[p.block], sm = small.image.getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const [r, g, b] = state.out[(by * 8 + y) * W + bx * 8 + x]; sm.fillStyle = `rgb(${r},${g},${b})`; sm.fillRect(x * 20, y * 20, 20, 20); } small.needsUpdate = true;
    const f = parts[0].blocks[by * (W / 8) + bx], q = divisor(LUMA, Math.round(p.quality)); f.forEach((v, i) => { const c = Math.round(v / q[i]) * q[i], h = c ? 0.05 + Math.min(1.1, Math.sqrt(Math.abs(c)) * 0.045) : 0, [x, , z] = [T[0] + ((i % 8) - 3.5) * CELL, 0, T[2] + (Math.floor(i / 8) - 3.5) * CELL]; M.makeScale(h ? CELL * 0.42 : 0, h, h ? CELL * 0.42 : 0).setPosition(x, T[1] + h / 2, z); bars.mesh.setMatrixAt(i, M); bars.tint(i, c < 0 ? red : blue); }); bars.show(64).done(); frame.position.set(...corner());
  };
  return {
    root, start() { auto = -1; }, crush() { s.set('quality', 95); auto = 0; },
    update(dt) {
      if (auto >= 0) { auto += dt; const q = Math.round(lerp(95, 3, clamp(auto / 12, 0, 1))); if (q !== p.quality) s.set('quality', q); if (auto > 12) auto = -1; }
      const k = `${Math.round(p.quality)}|${p.block}`; if (k !== key) { key = k; work(); }
      if ((clock -= dt) < 0) { clock = 0.12; const r = raw / state.bytes; s.read('a', `${fmt(state.kept, 1)} of 64 on average`); s.read('b', `${kilo(state.bytes)} instead of ${kilo(raw)}`); s.read('c', r < 10 ? fmt(r, 1) : fmt(r)); s.read('d', p.quality > 70 ? 'hardly anything' : p.quality > 30 ? 'fine texture gets softer' : p.quality > 12 ? 'smudges around the tower' : 'squares everywhere'); }
    },
    chart(ctx, w, h, c) {
      const X = 78, { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 3, xmin: 2, xmax: 95, ymin: 0, ymax: 2000, series: [{ data: curve.map(([q, b]) => [q, Math.min(2000, b)]), color: c.accent, width: 2.8 }] }); if (state) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.quality), my(Math.min(2000, state.bytes)), 5.5, 0, TAU); ctx.fill(); }
      label(ctx, '2,000 bytes', X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'unsqueezed: 10,368' : 'without squeezing: 10,368 bytes', X + 12, 24, { color: c.muted, size: 11 }); for (const q of [25, 50, 75]) label(ctx, `${q}`, mx(q), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'quality', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- rods of equal colour ----------

function rods(s) {
  const { p, THREE } = s, { root, take, on } = own(s), n = 36, m = 24; root.add(s.ground(0));
  const PW = 6.6, CELL = PW / n, top = 4.05; take(s.box(PW + 0.9, m * CELL + 0.3, 0.08, '#dcd6c8', { at: [0, top - (m * CELL) / 2, -0.12], r: 0.02 })); for (const x of [-2.6, 2.6]) take(s.box(0.12, 2.4, 0.12, 'darkwood', { at: [x, 0.9, -0.22], r: 0.02 }));
  const pics = Object.fromEntries(['drawing', 'photo', 'noise'].map((k) => { const pix = shot(n, m, k), list = runs(pix, n, m); return [k, { list, bytes: runBytes(list) }]; })), raw = n * m * 3;
  const bars = take(s.many(new THREE.BoxGeometry(1, 1, 1), n * m, 'white', { rough: 0.6 })), M = new THREE.Matrix4(), tint = new THREE.Color(); let key = '', clock = 0, longest = [0, 2, 0], busy = [0, 2, 0];
  s.anchor('rod', on(() => longest)); s.anchor('busy', on(() => busy));
  const lay = () => { const { list } = pics[p.pic], gap = 0.42 * p.loose; let best = 0; list.forEach(([c, len, x, y], i) => { const a = Math.max(0.03, (len - gap) * CELL), cx = (x + len / 2 - n / 2) * CELL, cy = top - (y + 0.5) * CELL; M.makeScale(a, CELL * (1 - 0.35 * p.loose), 0.1).setPosition(cx, cy, 0); bars.mesh.setMatrixAt(i, M); bars.tint(i, tint.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace)); if (len > best || (len === best && y < 8)) { best = len; longest = [cx, cy, 0.1]; } if (y === 9 && x > 20 && x < 27) busy = [cx, cy, 0.1]; }); bars.show(list.length).done(); };
  return {
    root, start() {},
    update(dt) { const k = `${p.pic}|${p.loose.toFixed(2)}`; if (k !== key) { key = k; lay(); }
      if ((clock -= dt) < 0) { clock = 0.15; const { list, bytes } = pics[p.pic]; s.read('a', `${n} × ${m} = ${fmt(n * m)}`); s.read('b', `${fmt(list.length)}`); s.read('c', `${kilo(bytes)} instead of ${kilo(raw)}`); s.read('d', bytes > raw ? 'every point is the same, but it grew' : 'every single point is the same'); } },
    chart(ctx, w, h, c) {
      const X = 96, top2 = 5000, wide = w - X - 80, rows = [['as numbers', raw, c.muted], ['a drawing', pics.drawing.bytes, c.accent, 'drawing'], ['a photo', pics.photo.bytes, c.accent, 'photo'], ['pure chance', pics.noise.bytes, c.accent, 'noise']];
      rows.forEach(([name, v, col, k], i) => { const y = 10 + i * 30, on2 = !k || k === p.pic; ctx.globalAlpha = on2 ? 1 : 0.4; ctx.fillStyle = col; ctx.fillRect(X, y, Math.max(2, (v / top2) * wide), 19); label(ctx, name, X - 8, y + 14, { color: c.ink, size: 12, align: 'right' }); label(ctx, `${fmt(v)}`, X + (v / top2) * wide + 6, y + 14, { color: c.ink, size: 12 }); ctx.globalAlpha = 1; }); label(ctx, 'bytes, packed without loss', w - 18, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
