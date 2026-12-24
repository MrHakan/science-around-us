// Codes that notice and repair mistakes. A real QR code (version 2) that is covered bit by bit and still read with the
// Reed-Solomon rule, the check digit under a barcode as cubes laid in rows of ten, and seven balls in three rings.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { phone } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

// ---------- the arithmetic of a QR code ----------

// Numbers from 0 to 255 with their own multiplication (the field GF(256) of the QR standard).
const EXP = new Uint8Array(512), LOG = new Uint8Array(256); { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0), div = (a, b) => (a ? EXP[(LOG[a] + 255 - LOG[b]) % 255] : 0);
/** Append `n` check numbers to a list of numbers. */
function protect(data, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = Array(g.length + 1).fill(0); g.forEach((v, j) => { h[j] ^= v; h[j + 1] ^= mul(v, EXP[i]); }); g = h; }
  const r = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) g.forEach((v, j) => { r[i + j] ^= mul(v, f); }); }
  return [...data, ...r.slice(data.length)];
}
/** Repair a list with `n` check numbers. Gives the repaired list, or null if there is too much damage. */
function repair(word, n) {
  const S = Array.from({ length: n }, (_, i) => word.reduce((a, v) => mul(a, EXP[i]) ^ v, 0)); if (S.every((v) => v === 0)) return [...word];
  // Berlekamp and Massey: the shortest rule that explains the leftovers S. Its roots say where the mistakes sit.
  let C = [1], B = [1], L = 0, m = 1, b = 1;
  for (let k = 0; k < n; k++) { let d = S[k]; for (let i = 1; i <= L; i++) d ^= mul(C[i] || 0, S[k - i]); if (!d) { m += 1; continue; } const T = [...C], f = div(d, b); B.forEach((v, i) => { C[i + m] = (C[i + m] || 0) ^ mul(f, v); }); if (2 * L <= k) { L = k + 1 - L; B = T; b = d; m = 1; } else m += 1; }
  if (L > Math.floor(n / 2)) return null;
  const at = [], N = word.length; for (let i = 0; i < N; i++) { const x = EXP[(255 - i) % 255]; let v = 0; for (let j = C.length - 1; j >= 0; j--) v = mul(v, x) ^ (C[j] || 0); if (v === 0) at.push(i); } if (at.length !== L) return null;
  const O = Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) O[i] ^= mul(S[j], C[i - j] || 0);
  const out = [...word]; for (const i of at) { const X = EXP[i], x = EXP[(255 - i) % 255]; let o = 0; for (let j = n - 1; j >= 0; j--) o = mul(o, x) ^ O[j]; let dv = 0; for (let j = 1; j < C.length; j += 2) dv ^= mul(C[j] || 0, EXP[((255 - i) * (j - 1)) % 255]); out[N - 1 - i] ^= mul(X, div(o, dv)); }
  return Array.from({ length: n }, (_, i) => out.reduce((a, v) => mul(a, EXP[i]) ^ v, 0)).every((v) => v === 0) ? out : null;
}
const SIDE = 25, TOTAL = 44, CHECKS = { L: 10, M: 16, Q: 22, H: 28 }, FIX = { L: 4, M: 8, Q: 11, H: 14 }, TEXT = 'Hello, world!';
/** Build the 25 × 25 pattern for a text of at most 14 letters: which tiles are dark, and to which of the 44 numbers each belongs. */
export function qr(text, level) {
  const nd = TOTAL - CHECKS[level], bits = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); }; put(4, 4); put(text.length, 8); for (const ch of text) put(ch.charCodeAt(0), 8); put(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; data.length < nd; i++) data.push(i % 2 ? 0x11 : 0xec);
  const word = protect(data, CHECKS[level]), dark = Array.from({ length: SIDE }, () => Array(SIDE).fill(null)), owner = Array.from({ length: SIDE }, () => Array(SIDE).fill(-1)), set = (r, c, v) => { if (r >= 0 && c >= 0 && r < SIDE && c < SIDE) dark[r][c] = v ? 1 : 0; };
  for (const [r0, c0] of [[0, 0], [0, 18], [18, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const e = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(r0 + r, c0 + c, e !== 2 && e < 4); }
  for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(18 + r, 18 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < 17; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); } set(17, 8, 1);
  const spare = (r, c) => dark[r][c] !== null || (r === 8 && (c < 9 || c > 16)) || (c === 8 && (r < 9 || r > 16));
  const stream = word.flatMap((v) => Array.from({ length: 8 }, (_, i) => (v >> (7 - i)) & 1)); const free = Array.from({ length: SIDE }, (_, r) => Array.from({ length: SIDE }, (_, c) => !spare(r, c)));
  let k = 0, up = true; for (let c = 24; c > 0; c -= 2) { if (c === 6) c = 5; for (let i = 0; i < SIDE; i++) { const r = up ? 24 - i : i; for (const q of [c, c - 1]) if (free[r][q]) { const bit = k < stream.length ? stream[k] : 0; owner[r][q] = k < stream.length ? Math.floor(k / 8) : -1; dark[r][q] = bit ^ ((r + q) % 2 === 0 ? 1 : 0); k += 1; } } up = !up; }
  // Level and mask (pattern 0) are written twice, with their own ten check bits.
  let f = ({ L: 1, M: 0, Q: 3, H: 2 }[level] << 3) << 10; const raw = f; for (let i = 14; i >= 10; i--) if ((f >> i) & 1) f ^= 0x537 << (i - 10); f = (raw | f) ^ 0x5412; const g = (i) => (f >> i) & 1;
  for (let i = 0; i < 6; i++) set(i, 8, g(i)); set(7, 8, g(6)); set(8, 8, g(7)); set(8, 7, g(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, g(i)); for (let i = 0; i < 8; i++) set(8, 24 - i, g(i)); for (let i = 8; i < 15; i++) set(10 + i, 8, g(i));
  return { dark, owner, free, word, nd };
}
/** Read a pattern of tiles back: the 44 numbers, the damaged ones, and the text if it can be repaired. */
export function readQr(code, seen, level) {
  const got = Array(TOTAL).fill(0), n = Array(TOTAL).fill(0); let up = true; for (let c = 24; c > 0; c -= 2) { if (c === 6) c = 5; for (let i = 0; i < SIDE; i++) { const r = up ? 24 - i : i; for (const q of [c, c - 1]) { const o = code.owner[r][q]; if (o >= 0) { got[o] = (got[o] << 1) | (seen[r][q] ^ ((r + q) % 2 === 0 ? 1 : 0)); n[o] += 1; } } } up = !up; }
  const wrong = got.map((v, i) => v !== code.word[i]), fixed = repair(got, CHECKS[level]); let text = null;
  if (fixed) { const bits = fixed.slice(0, code.nd).map((v) => v.toString(2).padStart(8, '0')).join(''), len = parseInt(bits.slice(4, 12), 2); text = Array.from({ length: len }, (_, i) => String.fromCharCode(parseInt(bits.slice(12 + 8 * i, 20 + 8 * i), 2))).join(''); if (text !== TEXT) text = null; }
  return { got, wrong, count: wrong.filter(Boolean).length, text };
}

export default {
  id: 'error-codes',
  label: 'A board with a square pattern of black and white tiles, partly covered by a sticker, and a phone that reads it',
  shadow: 6,
  views: {
    home: { from: [0.8, 3.0, 8.4], at: [0.55, 2.1, 0] },
    qr: { from: [0.8, 3.0, 8.4], at: [0.55, 2.1, 0] },
    close: { from: [-0.5, 2.7, 6.0], at: [-0.7, 2.25, 0] },
    screen: { from: [2.6, 2.6, 4.6], at: [2.3, 1.9, 0.2] },
    bar: { from: [0.2, 4.4, 8.4], at: [0, 1.7, 0] },
    cubes: { from: [0.2, 5.6, 6.4], at: [0, 0.9, 0.5] },
    rings: { from: [0.2, 6.2, 6.6], at: [0, 0.3, 0.1] },
    ball: { from: [0.8, 4.4, 4.8], at: [0.2, 0.3, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'qr', options: [{ value: 'qr', label: 'A covered QR code', view: 'qr' }, { value: 'bar', label: 'The digit under a barcode', view: 'bar' }, { value: 'rings', label: 'Seven balls, three rings', view: 'rings' }] },
    dirt: { label: 'Covered by a sticker', min: 0, max: 40, step: 1, value: 12, unit: '%', digits: 0, when: (p) => p.mode === 'qr' },
    spot: { label: 'The sticker is', value: 'low', options: [{ value: 'low', label: 'Lower right' }, { value: 'middle', label: 'In the middle' }, { value: 'eye', label: 'On a big square' }], when: (p) => p.mode === 'qr' },
    level: { label: 'Spare tiles', value: 'H', options: [{ value: 'L', label: 'Few' }, { value: 'M', label: 'Usual' }, { value: 'Q', label: 'Many' }, { value: 'H', label: 'Most' }], when: (p) => p.mode === 'qr' },
    slip: { label: 'The cashier types', value: 'one', options: [{ value: 'none', label: 'Correctly' }, { value: 'one', label: 'One digit wrong' }, { value: 'swap', label: 'Two digits swapped' }], when: (p) => p.mode === 'bar' },
    place: { label: 'Mistake at place', min: 1, max: 12, step: 1, value: 8, digits: 0, when: (p) => p.mode === 'bar' && p.slip !== 'none' },
    word: { label: 'The message', min: 0, max: 15, step: 1, value: 6, format: (v) => `${v}, as balls ${v.toString(2).padStart(4, '0')}`, when: (p) => p.mode === 'rings' },
    flip: { label: 'Ball changed on the way', min: 0, max: 7, step: 1, value: 3, format: (v) => (v ? `ball ${v}` : 'none'), when: (p) => p.mode === 'rings' },
    flip2: { label: 'A second one', min: 0, max: 7, step: 1, value: 0, format: (v) => (v ? `ball ${v}` : 'none'), when: (p) => p.mode === 'rings' },
    noise: { label: 'Noise on the line', min: 0.5, max: 20, step: 0.5, value: 5, unit: '% of all balls', digits: 1, when: (p) => p.mode === 'rings' },
  },
  actions: { peel: { label: 'Stick it on slowly', primary: true }, fix: 'Let the machine repair', again: 'Start again' },
  readouts: {
    a: { qr: 'Numbers in the pattern', bar: 'The till gets', rings: 'Sent' },
    b: { qr: 'Of them damaged', bar: 'Sum of all cubes', rings: 'Arrived' },
    c: { qr: 'It can repair up to', bar: 'Left over from full rows', rings: 'Uneven rings' },
    d: { qr: 'The phone reads', bar: 'The till says', rings: 'The machine' },
  },
  notes: {
    eye: { title: 'Three big squares', text: 'They tell the phone where the code is and which way up. If one is covered, it finds nothing.' },
    sticker: { title: 'The sticker', text: 'Every tile under it is read as white. About half of them would have been white anyway.' },
    reader: { title: 'The phone', text: 'It knows nothing of the original. It only knows the rule the tiles must obey.' },
    check: { title: 'The check digit', text: 'It is chosen so that all the cubes together fill whole rows of ten.' },
    left: { title: 'Left over', text: 'One red cube is enough: something was misread.' },
    middle: { title: 'The middle ball', text: 'It lies in all three rings. If it changes, all three become uneven.' },
    ring: { title: 'The rule', text: 'In every ring the number of dark balls must be even.' },
  },
  anchors: ['tiles', 'bars', 'badball', 'typed'],
  chart: { height: 146, label: 'Which of the numbers are damaged, the weights of the digits, or how often a message arrives wrong' },

  build(s) {
    const { p } = s, scenes = { qr: board(s), bar: till(s), rings: hoops(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        peel() { if (p.mode !== 'qr') s.set('mode', 'qr'); scenes.qr.grow(); }, fix() { if (p.mode !== 'rings') s.set('mode', 'rings'); scenes.rings.mend(); },
        again() { for (const [k, v] of Object.entries({ dirt: 12, spot: 'low', level: 'H', slip: 'one', place: 8, word: 6, flip: 3, flip2: 0, noise: 5 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the covered code ----------

const TILE = 0.142, MID = [-0.75, 2.35], SPOT = { low: [17.2, 17.2], middle: [12, 12], eye: [3, 3] };
/** Edge of the sticker: how far it reaches in each direction, as a share of its mean radius. */
const edge = (a) => 1 + 0.13 * Math.sin(3 * a + 0.6) + 0.07 * Math.sin(5 * a + 2.0) + 0.04 * Math.sin(8 * a);
function board(s) {
  const { p, THREE } = s, { root, take, on } = own(s), W = SIDE * TILE; root.add(s.ground(0));
  take(s.box(W + 0.7, W + 0.7, 0.1, '#fbfaf5', { at: [MID[0], MID[1], -0.06], r: 0.03 })); for (const x of [-1, 1]) take(s.box(0.12, MID[1], 0.12, 'darkwood', { at: [MID[0] + x * (W / 2 + 0.1), MID[1] / 2, -0.17], r: 0.02 }));
  const cell = (r, c) => [MID[0] + (c - 12) * TILE, MID[1] - (r - 12) * TILE], tiles = take(s.many(new THREE.BoxGeometry(TILE, TILE, 0.05), SIDE * SIDE, 'white', { rough: 0.6, cast: false })), black = s.tone('#16181c'), white = s.tone('#fbfaf5'), red = s.tone('#d9483b'), pale = s.tone('#f3b3aa');
  const tab = take(s.extrude([[0, 0], [0.01, 0], [0, 0.01]], 0.02, '#e3b23c')); let shape = -1;
  const cell2 = take(phone(s, { h: 2.6, on: 0.5 }), 2.4, 0.35, 0.3); cell2.rotation.y = -0.25; const tex = s.paint(220, 440, () => {}), glass = s.textured(new THREE.PlaneGeometry(cell2.w * 0.92, cell2.h * 0.94), tex, { plain: true }); glass.position.set(0, cell2.h / 2, cell2.d * 0.6); cell2.add(glass); take(s.box(1.5, 0.35, 0.9, 'wood', { at: [2.4, 0.17, 0.2], r: 0.03 }));
  s.anchor('eye', on(() => [...cell(3, 21), 0.1])); s.anchor('sticker', on(() => p.dirt > 0 && (() => { const [r, c] = SPOT[p.spot]; return [...cell(r, c), 0.14]; })())); s.anchor('reader', on(() => [2.4, 1.9, 0.5])); s.anchor('tiles', on(() => [...cell(20, 11), 0.08]));
  s.keepClear(on(() => [1.75, 2.75, 0.4]), on(() => [3.0, 0.6, 0.4]));
  let code = qr(TEXT, p.level), key = '', seen = null, state = { count: 0, wrong: [], text: TEXT }, clock = 0, auto = -1, cover = 0, lost = false;
  const radius = (v) => Math.sqrt((v / 100) * SIDE * SIDE / Math.PI);
  const work = () => {
    code = qr(TEXT, p.level); const [r0, c0] = SPOT[p.spot], R = radius(p.dirt); cover = 0; let k = 0; const hid = (r, c) => { const dy = r - r0, dx = c - c0, d = Math.hypot(dx, dy); return p.dirt > 0 && d < R * edge(Math.atan2(-dy, dx)); };
    seen = code.dark.map((row, r) => row.map((v, c) => { if (hid(r, c)) { cover += 1; return 0; } return v; })); state = readQr(code, seen, p.level);
    // Without a big square the phone does not even find the code.
    lost = [[3, 3], [3, 21], [21, 3]].some(([r, c]) => { let n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (hid(r + i, c + j)) n += 1; return n > 3; });
    for (let r = 0; r < SIDE; r++) for (let c = 0; c < SIDE; c++) { const [x, y] = cell(r, c), bad = state.wrong[code.owner[r][c]]; tiles.at(k, x, y, code.dark[r][c] ? 0.012 : 0, 1).tint(k, bad ? (code.dark[r][c] ? red : pale) : code.dark[r][c] ? black : white); k += 1; } tiles.show(k).done();
    if (shape !== p.dirt) { shape = p.dirt; tab.geometry.dispose(); const sh = new THREE.Shape(), rr = Math.max(0.02, R * TILE); for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, q = rr * edge(a); if (i) sh.lineTo(q * Math.cos(a), q * Math.sin(a)); else sh.moveTo(q, 0); } tab.geometry = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); } const [x, y] = cell(r0, c0); tab.position.set(x, y, 0.05); tab.visible = p.dirt > 0; tab.rotation.y = 0;
    const ctx = tex.image.getContext('2d'), good = !lost && state.text !== null; ctx.fillStyle = good ? '#12321f' : '#33161a'; ctx.fillRect(0, 0, 220, 440); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = good ? '#59d08a' : '#ff8a7a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); if (good) { ctx.moveTo(72, 150); ctx.lineTo(100, 180); ctx.lineTo(150, 118); } else { ctx.moveTo(80, 120); ctx.lineTo(140, 180); ctx.moveTo(140, 120); ctx.lineTo(80, 180); } ctx.stroke(); ctx.font = '700 31px sans-serif'; if (good) ctx.fillText('Hello,', 110, 258), ctx.fillText('world!', 110, 296); else ctx.fillText(lost ? 'no code' : 'cannot', 110, 258), ctx.fillText(lost ? 'found' : 'read it', 110, 296); tex.needsUpdate = true;
  };
  return {
    root, start() { auto = -1; }, grow() { s.set('dirt', 0); auto = 0; },
    update(dt) {
      if (auto >= 0) { auto += dt * 3; if (auto >= 40) auto = -1; else if (Math.round(auto) !== p.dirt) s.set('dirt', Math.round(auto)); }
      const k = `${p.level}|${p.spot}|${Math.round(p.dirt)}`; if (k !== key) { key = k; work(); }
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${TOTAL}, of which ${code.nd} carry the text`); s.read('b', `${state.count}, with ${fmt((100 * cover) / SIDE / SIDE)} % of the tiles covered`); s.read('c', `${FIX[p.level]} damaged numbers`); s.read('d', lost ? 'nothing: a big square is missing' : state.text !== null ? `“${state.text}”` : 'nothing: too much damage'); }
    },
    chart(ctx, w, h, c) {
      const X = 18, W = w - 36, cw = W / 22, lim = FIX[p.level]; label(ctx, w < 520 ? 'the 44 numbers' : 'the 44 numbers of the pattern: red ones are damaged', X, 18, { color: c.muted, size: 11 });
      for (let i = 0; i < TOTAL; i++) { const x = X + (i % 22) * cw, y = 28 + Math.floor(i / 22) * 24; ctx.fillStyle = state.wrong[i] ? c.bad : i < code.nd ? c.accent : c.faint; ctx.globalAlpha = state.wrong[i] ? 1 : 0.75; ctx.fillRect(x, y, cw - 3, 19); ctx.globalAlpha = 1; }
      const y = 92, q = W / TOTAL; ctx.fillStyle = c.rule; ctx.fillRect(X, y, W, 12); ctx.fillStyle = state.count > lim ? c.bad : c.good; ctx.fillRect(X, y, state.count * q, 12); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + lim * q, y - 6); ctx.lineTo(X + lim * q, y + 18); ctx.stroke();
      label(ctx, `limit ${lim}`, X + lim * q + 6, y + 30, { color: c.ink, size: 12 }); label(ctx, `${state.count} damaged`, X, y + 46 > h ? h - 4 : y + 46, { color: state.count > lim ? c.bad : c.good, size: 12 }); label(ctx, w < 520 ? 'blue: text' : 'blue: text, grey: spare numbers', X + W, 18, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the barcode ----------

const CODE = [4, 0, 0, 6, 3, 8, 1, 3, 3, 3, 9, 3, 1];
const SETS = { L: ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'] }; SETS.R = SETS.L.map((q) => [...q].map((v) => 1 - v).join('')); SETS.G = SETS.R.map((q) => [...q].reverse().join(''));
const FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const barsOf = (d) => `101${d.slice(1, 7).map((v, i) => SETS[FIRST[d[0]][i]][v]).join('')}01010${d.slice(7).map((v) => SETS.R[v]).join('')}101`;
const weight = (i) => (i % 2 ? 3 : 1);
function typed(p) { const d = [...CODE], i = p.place - 1; if (p.slip === 'one') d[i] = (d[i] + 4) % 10; if (p.slip === 'swap') [d[i], d[i + 1]] = [d[i + 1], d[i]]; return d; }
function till(s) {
  const { p, THREE } = s, { root, take, on } = own(s); root.add(s.ground(0));
  take(s.box(7.0, 0.14, 3.0, 'wood', { at: [0, 0.35, 0.9], r: 0.03 })); for (const [x, z] of [[-3.2, -0.3], [3.2, -0.3], [3.2, 2.1], [-3.2, 2.1]]) take(s.cyl(0.08, 0.3, 'wood'), x, 0.15, z);
  take(s.box(5.4, 2.2, 0.1, '#fbfaf5', { at: [0, 2.6, -0.75], r: 0.03 })); for (const x of [-2.3, 2.3]) take(s.box(0.12, 2.0, 0.12, 'darkwood', { at: [x, 1.0, -0.85], r: 0.02 }));
  const str = barsOf(CODE), P = 0.045; for (let i = 0; i < str.length; i++) { if (str[i] === '0') continue; let j = i; while (str[j + 1] === '1') j += 1; const long = i < 3 || i > 91 || (i > 44 && i < 50), n = j - i + 1; take(s.box(P * n, long ? 1.3 : 1.2, 0.03, '#16181c', { at: [(i + n / 2 - 47.5) * P, 2.85 - (long ? 0.05 : 0), -0.69], r: 0, cast: false })); i = j; } // the real pattern of black and white
  // The digits that were typed, on little plates; the weight stands behind.
  const plates = CODE.map((_, i) => { const tex = s.paint(64, 64, () => {}), m = s.textured(new THREE.PlaneGeometry(0.36, 0.36), tex, { plain: true }); take(m, -2.52 + i * 0.42, 1.82, -0.66); return { tex, old: '' }; });
  const MAXC = 300, cubes = take(s.many(new THREE.BoxGeometry(0.2, 0.2, 0.2), MAXC, 'accent', { rough: 0.5 })), blue = s.tone('accent'), deep = s.tone('teal'), red = s.tone('hot');
  s.label('rows of ten', on(() => [-2.65, 0.6, 0.2]), { side: 'left' });
  s.anchor('check', on(() => [-2.52 + 12 * 0.42, 1.85, -0.6])); s.anchor('left', on(() => tail)); s.anchor('bars', on(() => [0, 2.9, -0.6])); s.anchor('typed', on(() => [-2.52 + (p.place - 1) * 0.42, 1.85, -0.6]));
  let key = '', clock = 0, tail = [0, 0.6, 1], drop = 9, sum = 0, d = CODE;
  const lay = () => {
    d = typed(p); sum = d.reduce((a, v, i) => a + v * weight(i), 0); const rest = sum % 10, full = sum - rest; let k = 0;
    // Each digit gives as many cubes as it says, every second one three times as many. They are laid out in rows of ten, two blocks side by side.
    d.forEach((v, i) => { for (let q = 0; q < v * weight(i); q++) { const row = Math.floor(k / 10), col = k % 10, x = (row % 2 ? 0.25 : -2.45) + col * 0.235, z = 0.1 + Math.floor(row / 2) * 0.24, y = 0.53 + Math.max(0, 1.4 - drop * 1.6 + k * 0.012); cubes.at(k, x, y, z, y > 1.9 ? 0.001 : 1).tint(k, k >= full ? red : i % 2 ? deep : blue); if (k === sum - 1) tail = [x, 0.66, z]; k += 1; } }); cubes.show(k).done();
    plates.forEach((q, i) => { const bad = d[i] !== CODE[i], t = `${d[i]}|${bad}`; if (q.old === t) return; q.old = t; const ctx = q.tex.image.getContext('2d'); ctx.fillStyle = bad ? '#f2b0a6' : i === 12 ? '#cfe3d3' : '#fbfaf5'; ctx.fillRect(0, 0, 64, 64); ctx.fillStyle = '#16181c'; ctx.font = '700 50px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${d[i]}`, 32, 35); q.tex.needsUpdate = true; });
  };
  return {
    root, start() { drop = 0; },
    update(dt) {
      const k = `${p.slip}|${p.place}`; if (k !== key) { key = k; drop = 0; } if (drop < 4) { drop += dt; lay(); }
      if ((clock -= dt) < 0) { clock = 0.12; const rest = sum % 10; s.read('a', d.join('')); s.read('b', `${sum}`); s.read('c', rest ? `${rest} ${rest === 1 ? 'cube' : 'cubes'}` : 'nothing'); s.read('d', rest ? '“Beep! Please scan again”' : p.slip === 'none' || d.every((v, i) => v === CODE[i]) ? 'accepted' : 'accepted, although it is wrong'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, cw = (w - X - 14) / 13, rows = ['digit', 'times', 'cubes']; rows.forEach((q, j) => label(ctx, q, X - 10, 32 + j * 34, { color: c.muted, size: 12, align: 'right' }));
      d.forEach((v, i) => { const x = X + (i + 0.5) * cw, bad = v !== CODE[i]; if (bad) { ctx.fillStyle = c.bad; ctx.globalAlpha = 0.25; ctx.fillRect(X + i * cw + 1, 10, cw - 2, 98); ctx.globalAlpha = 1; } label(ctx, `${v}`, x, 32, { color: c.ink, size: 15, weight: 700, align: 'center' }); label(ctx, `×${weight(i)}`, x, 66, { color: c.muted, size: 12, align: 'center' }); label(ctx, `${v * weight(i)}`, x, 100, { color: i % 2 ? c.good : c.accent, size: 14, weight: 600, align: 'center' }); });
      label(ctx, `sum ${sum} = ${Math.floor(sum / 10)} full rows${sum % 10 ? ` and ${sum % 10} left over` : ''}`, w - 16, h - 10, { color: sum % 10 ? c.bad : c.good, size: 13, align: 'right' });
    },
  };
}

// ---------- seven balls in three rings ----------

// Places: 1, 2, 3 in two rings each and 4 in all three carry the message; 5, 6, 7 lie in one ring each and make it even.
const HOOP = [[0, -0.62], [-0.72, 0.62], [0.72, 0.62]], IN = [[0, 1], [0, 2], [1, 2], [0, 1, 2], [0], [1], [2]];
const SEAT = [[-0.82, -0.28], [0.82, -0.28], [0, 1.12], [0, 0.22], [0, -1.5], [-1.55, 1.15], [1.55, 1.15]];
const cipher = (word) => { const b = [8, 4, 2, 1].map((q) => (word & q ? 1 : 0)), out = [...b, 0, 0, 0]; for (let r = 0; r < 3; r++) out[4 + r] = IN.reduce((a, l, i) => (i < 4 && l.includes(r) ? a ^ b[i] : a), 0); return out; };
const odd = (b) => [0, 1, 2].map((r) => IN.reduce((a, l, i) => (l.includes(r) ? a ^ b[i] : a), 0));
const suspect = (o) => (o.some(Boolean) ? IN.findIndex((l) => [0, 1, 2].every((r) => l.includes(r) === Boolean(o[r]))) : -1);
/** Share of four-ball messages that end up wrong, for a share q of balls that change on the way. */
const FAIL = { plain: (q) => 1 - (1 - q) ** 4, thrice: (q) => 1 - (1 - (3 * q * q * (1 - q) + q ** 3)) ** 4, rings: (q) => 1 - ((1 - q) ** 7 + 7 * q * (1 - q) ** 6) };
function hoops(s) {
  const { p } = s, { root, take, on } = own(s), K = 1.18, Y = 0.3; root.add(s.ground(0)); take(s.cyl(3.7, 0.16, 'wood', { at: [0, 0.08, 0.1] }));
  const rings = HOOP.map(([x, z]) => { const m = s.ring(1.34 * K, 0.045, 'good', { rot: [Math.PI / 2, 0, 0], seg: 90 }); m.material = m.material.clone(); take(m, x * K, 0.2, z * K); return m; });
  const balls = SEAT.map(([x, z]) => { const m = s.ball(0.27, 'white', { rough: 0.35 }); m.material = m.material.clone(); take(m, x * K, Y + 0.13, z * K); return m; });
  const halo = take(s.ring(0.4, 0.03, 'warn', { rot: [Math.PI / 2, 0, 0] })), dark = s.tone('#1f2a44'), light = s.tone('#f4efe2'), ok = s.tone('good'), bad = s.tone('hot');
  SEAT.forEach(([x, z], i) => s.label(`${i + 1}`, on(() => [x * K - 0.24, Y + 0.32, z * K]), { side: 'left' }));
  s.anchor('middle', on(() => balls[3].position)); s.anchor('ring', on(() => [HOOP[1][0] * K - 1.34 * K, 0.25, HOOP[1][1] * K])); s.anchor('badball', on(() => { const i = suspect(odd(got)); return balls[i < 0 ? turned : i].position; }));
  let turned = 3, got = cipher(p.word), sent = got, key = '', mend = 0, clock = 0, wait = 0;
  const load = () => { sent = cipher(p.word); got = [...sent]; for (const f of [p.flip, p.flip2]) if (f >= 1) got[Math.round(f) - 1] ^= 1; mend = 0; wait = 0; };
  return {
    root, start() { load(); }, mend() { load(); mend = 1; },
    update(dt, t) {
      const k = `${Math.round(p.word)}|${Math.round(p.flip)}|${Math.round(p.flip2)}`; if (k !== key) { key = k; load(); }
      const o = odd(got), who = suspect(o); if (mend === 1 && who >= 0) { wait += dt; if (wait > 3) { got[who] ^= 1; turned = who; mend = 2; } } else if (mend === 1) mend = 2;
      balls.forEach((b, i) => { b.material.color.copy(got[i] ? dark : light); b.position.y = Y + 0.13 + (i === who ? 0.14 * Math.abs(Math.sin(t * 3)) : 0); }); rings.forEach((r, i) => r.material.color.copy(o[i] ? bad : ok));
      halo.visible = who >= 0; if (who >= 0) halo.position.set(SEAT[who][0] * K, 0.24, SEAT[who][1] * K);
      if ((clock -= dt) < 0) { clock = 0.12; const n = o.filter(Boolean).length, right = got.every((v, i) => v === sent[i]); s.read('a', sent.join(' ')); s.read('b', got.join(' ') + (mend === 2 && !right ? ', still wrong' : mend === 2 ? ', repaired' : '')); s.read('c', n ? `${n} of 3` : 'none'); s.read('d', who >= 0 ? `suspects ball ${who + 1}${[Math.round(p.flip), Math.round(p.flip2)].includes(who + 1) ? '' : ', and is wrong'}` : right ? 'finds everything in order' : 'sees nothing wrong, and is fooled'); }
    },
    chart(ctx, w, h, c) {
      const X = 66, qs = Array.from({ length: 80 }, (_, i) => (i + 1) / 400), { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 3, xmin: 0, xmax: 20, ymin: 0, ymax: 60, series: [['plain', c.muted], ['thrice', c.warn], ['rings', c.accent]].map(([k, color]) => ({ data: qs.map((q) => [q * 100, 100 * FAIL[k](q)]), color, width: k === 'rings' ? 3 : 2 })) });
      const q = p.noise / 100; for (const [k, color] of [['plain', c.muted], ['thrice', c.warn], ['rings', c.accent]]) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(mx(p.noise), my(100 * FAIL[k](q)), 4.5, 0, TAU); ctx.fill(); }
      const rows = [['plain', `4 balls, no check: ${fmt(100 * FAIL.plain(q), 1)} % wrong`, c.muted], ['rings', `7 balls, rings: ${fmt(100 * FAIL.rings(q), 1)} % wrong`, c.accent], ['thrice', `12 balls, each three times: ${fmt(100 * FAIL.thrice(q), 1)} % wrong`, c.warn]]; rows.forEach(([, text, color], i) => label(ctx, w < 520 ? text.replace(' balls', '').replace('each three times', 'thrice') : text, X + 10, 24 + i * 16, { color, size: 12 }));
      label(ctx, '60 %', X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'wrong', X - 8, my(30) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'noise, up to 20 % of the balls', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
void lerp; void clamp;
