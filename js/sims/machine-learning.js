// How a machine learns from examples. A small network that is really trained here, on handwriting made up by the lab, the same
// network led astray by a few grey specks, and a machine that has read sixty sentences and says the next word.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'machine-learning',
  label: 'A picture of a digit made of 144 dots, sixteen small patterns that look at it, and ten bars that show which digit the machine takes it for',
  shadow: 7,
  views: {
    home: { from: [0.4, 3.0, 10.4], at: [0.1, 2.05, 0] },
    read: { from: [0.4, 3.0, 10.4], at: [0.1, 2.05, 0] },
    cells: { from: [0.1, 2.5, 5.6], at: [-0.1, 2.05, 0] },
    answers: { from: [2.4, 2.4, 6.0], at: [2.7, 2.05, 0] },
    fool: { from: [0.3, 3.2, 10.2], at: [0, 2.15, 0] },
    talk: { from: [0.3, 3.3, 10.0], at: [0, 2.0, 0] },
    words: { from: [0.2, 2.6, 8.8], at: [0, 1.95, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'read', options: [{ value: 'read', label: 'Learning to read digits' }, { value: 'fool', label: 'Fooling the machine' }, { value: 'talk', label: 'The next word' }] },
    seen: { label: 'Pictures studied', min: 0, max: 8000, step: 100, value: 4000, digits: 0, when: (p) => p.mode === 'read' },
    digit: { label: 'The picture shows a', min: 0, max: 9, step: 1, value: 3, digits: 0, when: (p) => p.mode === 'read' || (p.mode === 'fool' && p.trick !== 'house') },
    messy: { label: 'Untidy writing', min: 0, max: 150, step: 10, value: 60, unit: '%', digits: 0, when: (p) => p.mode === 'read' },
    size: { label: 'Cells in the middle', value: '16', options: [{ value: '4', label: '4' }, { value: '16', label: '16' }, { value: '32', label: '32' }], when: (p) => p.mode === 'read' },
    trick: { label: 'The trick', value: 'aimed', options: [{ value: 'aimed', label: 'Aimed specks' }, { value: 'random', label: 'Random specks' }, { value: 'turned', label: 'Laid on its side' }, { value: 'house', label: 'A house, not a digit' }], when: (p) => p.mode === 'fool' },
    nudge: { label: 'Strength of the specks', min: 0, max: 50, step: 1, value: 25, unit: '% grey', digits: 0, when: (p) => p.mode === 'fool' && (p.trick === 'aimed' || p.trick === 'random') },
    memory: { label: 'It looks back', value: '2', options: [{ value: '1', label: 'One word' }, { value: '2', label: 'Two words' }, { value: '4', label: 'Four words' }], when: (p) => p.mode === 'talk' },
    daring: { label: 'Daring', min: 0, max: 100, step: 5, value: 50, unit: '%', digits: 0, when: (p) => p.mode === 'talk' },
  },
  actions: { learn: { label: 'Learn from the start', primary: true }, another: 'Another picture', word: 'Say the next word', write: 'Write a sentence', again: 'Start again' },
  readouts: {
    a: { read: 'Studied so far', fool: 'The plain picture, it says', talk: 'It has looked at' },
    b: { read: 'Right with 300 new pictures', fool: 'With the trick, it says', talk: 'Likeliest next word' },
    c: { read: 'This picture, it says', fool: 'A dot changes by at most', talk: 'Next words it has met here' },
    d: { read: 'Dials it can turn', fool: 'To your eye it is', talk: 'Longest piece copied from its text' },
  },
  notes: {
    picture: { title: 'The picture', text: '144 dots, each one number between white and black. The machine sees nothing but these numbers.' },
    cell: { title: 'A cell in the middle', text: 'Blue: “I like it dark here”. Red: “I want it light here”. Nobody drew these patterns. They came with practice.' },
    bars: { title: 'Ten answers', text: 'It always spreads 100 per cent over ten digits. It cannot say: this is no digit.' },
    specks: { title: 'The specks', text: 'Made by asking the machine itself which dots matter most to it, and pushing each one the wrong way.' },
    result: { title: 'What the machine sees', text: 'The picture with the specks on it. You still read it without trouble.' },
    shelf: { title: 'The text so far', text: 'The machine looks only at the last words, the ones with a frame.' },
    towers: { title: 'Candidates', text: 'The higher, the more often this word came next in the text it has read.' },
  },
  anchors: ['wires', 'verdict', 'plain', 'last'],
  chart: { height: 146, label: 'How many new pictures it gets right while it learns, how sure it is as the specks get stronger, or the chances of the next words' },

  build(s) {
    const { p } = s, brains = new Map(), brain = (n) => { if (!brains.has(n)) brains.set(n, student(+n)); return brains.get(n); }, scenes = { read: reader(s, brain), fool: trickster(s, brain), talk: talker(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        learn() { go('read'); if (p.seen < 1000) s.set('seen', 4000); brain(p.size).reset(); }, another() { if (p.mode === 'talk') s.set('mode', 'read'); scenes[p.mode].another(); }, word() { go('talk'); scenes.talk.word(); }, write() { go('talk'); scenes.talk.write(); },
        again() { for (const [k, v] of Object.entries({ seen: 4000, digit: 3, messy: 60, size: '16', trick: 'aimed', nudge: 25, memory: '2', daring: 50 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- handwriting ----------

const N = 12, DOTS = N * N;
/** The strokes of each digit in a square from 0 to 1, y downwards; 10 is a little house. */
const STROKES = [
  [[[0.5, 0.06], [0.22, 0.2], [0.16, 0.5], [0.24, 0.82], [0.5, 0.94], [0.76, 0.82], [0.84, 0.5], [0.78, 0.2], [0.5, 0.06]]], [[[0.32, 0.26], [0.56, 0.06], [0.56, 0.94]]], [[[0.2, 0.26], [0.34, 0.08], [0.62, 0.07], [0.79, 0.26], [0.68, 0.5], [0.2, 0.93], [0.84, 0.93]]],
  [[[0.2, 0.16], [0.5, 0.05], [0.77, 0.2], [0.7, 0.42], [0.44, 0.48], [0.76, 0.58], [0.8, 0.78], [0.52, 0.95], [0.18, 0.84]]], [[[0.62, 0.06], [0.16, 0.64], [0.88, 0.64]], [[0.66, 0.36], [0.66, 0.95]]], [[[0.78, 0.07], [0.3, 0.07], [0.25, 0.44], [0.56, 0.38], [0.8, 0.56], [0.77, 0.82], [0.5, 0.95], [0.2, 0.85]]],
  [[[0.7, 0.06], [0.36, 0.28], [0.2, 0.6], [0.28, 0.88], [0.54, 0.95], [0.78, 0.8], [0.72, 0.58], [0.48, 0.5], [0.22, 0.64]]], [[[0.16, 0.08], [0.84, 0.08], [0.44, 0.95]]], [[[0.5, 0.48], [0.26, 0.32], [0.32, 0.1], [0.5, 0.05], [0.7, 0.1], [0.75, 0.32], [0.5, 0.48], [0.22, 0.66], [0.26, 0.88], [0.5, 0.95], [0.76, 0.88], [0.79, 0.66], [0.5, 0.48]]],
  [[[0.76, 0.36], [0.56, 0.5], [0.28, 0.42], [0.24, 0.18], [0.48, 0.05], [0.74, 0.14], [0.78, 0.36], [0.7, 0.7], [0.5, 0.95]]], [[[0.05, 0.45], [0.5, 0.04], [0.95, 0.45], [0.05, 0.45]], [[0.15, 0.45], [0.15, 0.95], [0.85, 0.95], [0.85, 0.45]]],
];
/** Write a digit by hand: slant, size, place, thickness and every corner vary by chance, the more the untidier. Gives 144 numbers, 0 white, 1 black. */
export function scrawl(d, rand, messy = 0.8) {
  const g = () => clamp(rand.gauss(), -2, 2) * messy, slant = 0.22 * g(), turn = 0.16 * g(), sx = 0.62 * (1 + 0.16 * g()), sy = 0.78 * (1 + 0.1 * g()), ox = 0.5 + 0.05 * g(), oy = 0.5 + 0.04 * g(), pen = 0.054 * (1 + 0.28 * g()), c = Math.cos(turn), q = Math.sin(turn), segs = [], out = new Float32Array(DOTS);
  for (const line of STROKES[d]) { let last = null; for (const [a, b] of line) { let x = (a - 0.5 + 0.05 * g()) * sx; const y = (b - 0.5 + 0.05 * g()) * sy; x -= slant * y; const now = [ox + c * x - q * y, oy + q * x + c * y]; if (last) segs.push([...last, now[0] - last[0], now[1] - last[1]]); last = now; } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, y = (j + 0.5) / N; let near = 9; for (const [a, b, dx, dy] of segs) { const t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1), u = x - a - t * dx, v = y - b - t * dy; near = Math.min(near, u * u + v * v); } out[j * N + i] = clamp(1.45 - (Math.sqrt(near) / pen) * 0.95, 0, 1); }
  return out;
}

// ---------- the network ----------

const best = (o) => o.indexOf(Math.max(...o));
/** 144 dots → cells → 10 answers. Each cell adds up all dots, each times its own dial; so does each answer with the cells. */
export function network(cells, seed = 4) {
  const r = rng(seed), I = DOTS + 1, H = cells + 1, b = { cells, seen: 0, dials: cells * I + 10 * H, A: Float32Array.from({ length: cells * I }, () => r.gauss() * 0.06), B: Float32Array.from({ length: 10 * H }, () => r.gauss() * 0.2), mid: new Float32Array(cells), out: new Float32Array(10) }, { A, B, mid, out } = b;
  b.look = (x) => { for (let k = 0; k < cells; k++) { let a = A[k * I + DOTS]; for (let i = 0; i < DOTS; i++) if (x[i]) a += A[k * I + i] * x[i]; mid[k] = Math.tanh(a); } let top = -1e9, sum = 0; for (let k = 0; k < 10; k++) { let a = B[k * H + cells]; for (let i = 0; i < cells; i++) a += B[k * H + i] * mid[i]; out[k] = a; top = Math.max(top, a); } for (let k = 0; k < 10; k++) sum += out[k] = Math.exp(out[k] - top); for (let k = 0; k < 10; k++) out[k] /= sum; return out; };
  const blame = new Float32Array(cells), backwards = (y) => { blame.fill(0); for (let k = 0; k < 10; k++) { const e = out[k] - (k === y ? 1 : 0); for (let i = 0; i < cells; i++) blame[i] += e * B[k * H + i]; } for (let i = 0; i < cells; i++) blame[i] *= 1 - mid[i] ** 2; };
  /** One picture with its right answer: turn every dial a little in the direction that would have made the answer better. */
  b.learn = (x, y) => { const step = 0.06 / (1 + b.seen / 6000); b.look(x); backwards(y); for (let k = 0; k < 10; k++) { const e = step * (out[k] - (k === y ? 1 : 0)); for (let i = 0; i < cells; i++) B[k * H + i] -= e * mid[i]; B[k * H + cells] -= e; } for (let i = 0; i < cells; i++) { const g = step * blame[i]; for (let j = 0; j < DOTS; j++) if (x[j]) A[i * I + j] -= g * x[j]; A[i * I + DOTS] -= g; } b.seen += 1; };
  /** How each dot would have to change to make the right answer less likely. */
  b.weak = (x, y) => { b.look(x); backwards(y); const g = new Float32Array(DOTS); for (let i = 0; i < cells; i++) for (let j = 0; j < DOTS; j++) g[j] += blame[i] * A[i * I + j]; return g; };
  return b;
}
const EXAM = (() => { let list = null; return () => { if (!list) { const r = rng(77); list = Array.from({ length: 300 }, (_, i) => [scrawl(i % 10, r), i % 10]); } return list; }; })();
/** A network with its teacher: it studies made-up handwriting picture by picture and is tested on 300 pictures it never studies. */
function student(cells) {
  const b = { net: null, log: [], score: 0 }; let r = null; const exam = () => { let ok = 0; for (const [x, y] of EXAM()) if (best(b.net.look(x)) === y) ok += 1; b.score = (100 * ok) / 300; b.log.push([b.net.seen, b.score]); };
  b.reset = () => { b.net = network(cells); r = rng(1); b.log = []; exam(); };
  /** Study up to `goal` pictures, at most `most` of them now. Going back means starting again. */
  b.study = (goal, most) => { if (goal < b.net.seen) b.reset(); let k = 0; while (b.net.seen < goal && k < most) { const d = r.int(0, 9); b.net.learn(scrawl(d, r), d); k += 1; if (b.net.seen % 200 === 0 || b.net.seen === 100) exam(); } return b.net.seen >= goal; };
  b.reset(); return b;
}
/** Change a picture by at most `most` per dot so that the network goes wrong, in ten small steps against it. */
export function mislead(net, x, y, most) { let z = x.slice(); for (let k = 0; k < 10; k++) { const g = net.weak(z, y); z = z.map((v, i) => clamp(clamp(v + (most / 5) * Math.sign(g[i]), x[i] - most, x[i] + most), 0, 1)); } return z; }

/** A board that shows 144 numbers as dots. mode 'ink': 0 white, 1 black; 'dial': blue for plus, red for minus. */
function board(s, size) { const tex = s.paint(96, 96, () => {}), el = tex.image, ctx = el.getContext('2d'); tex.magFilter = s.THREE.NearestFilter; const m = s.textured(new s.THREE.PlaneGeometry(size, size), tex, { plain: true }), g = s.group(s.box(size + 0.1, size + 0.1, 0.05, 'white', { at: [0, 0, -0.035], r: 0.01 }), m); g.frame = g.children[0]; g.frame.material = g.frame.material.clone(); g.frame.castShadow = true; ctx.fillStyle = '#fdfcf7'; ctx.fillRect(0, 0, 96, 96); g.show = (x, mode = 'ink', scale = 1) => { for (let k = 0; k < DOTS; k++) { const v = x[k]; if (mode === 'ink') { const q = Math.round(255 - 225 * v); ctx.fillStyle = `rgb(${q},${q},${Math.round(q * 0.97)})`; } else { const u = clamp(v * scale, -1, 1), a = Math.abs(u); ctx.fillStyle = u > 0 ? `rgb(${Math.round(250 - 210 * a)},${Math.round(249 - 140 * a)},${Math.round(244 - 60 * a)})` : `rgb(${Math.round(250 - 40 * a)},${Math.round(249 - 180 * a)},${Math.round(244 - 190 * a)})`; } ctx.fillRect((k % N) * 8, Math.floor(k / N) * 8, 8, 8); } ctx.strokeStyle = 'rgba(120,110,90,.18)'; ctx.lineWidth = 1; for (let i = 1; i < N; i++) { ctx.beginPath(); ctx.moveTo(i * 8, 0); ctx.lineTo(i * 8, 96); ctx.moveTo(0, i * 8); ctx.lineTo(96, i * 8); ctx.stroke(); } tex.needsUpdate = true; }; return g; }
const plate = (s, text, size, { w = 1, colour = '#fbf8ef', ink = '#20242b' } = {}) => { const h = 72, tex = s.paint(Math.round(h * w), h, () => {}), m = s.textured(new s.THREE.PlaneGeometry(size * w, size), tex, { plain: true }); m.write = (t, back = colour) => { const c = tex.image.getContext('2d'), W = tex.image.width; c.fillStyle = back; c.fillRect(0, 0, W, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 46; c.font = `600 ${f}px sans-serif`; while (f > 16 && c.measureText(t).width > W - 14) { f -= 2; c.font = `600 ${f}px sans-serif`; } c.fillText(t, W / 2, h / 2 + 2); tex.needsUpdate = true; }; m.write(text); return m; };
const percent = (v) => (v > 0.995 ? 'more than 99' : fmt(100 * v));

function reader(s, brain) {
  const { p, THREE } = s, { root, take, on } = own(s), PX = -3.15, MX = -0.15, OX = 2.35, Y = 2.1; root.add(s.ground(0)); take(s.box(2.7, 0.12, 0.8, 'wood', { at: [PX, 0.62, 0] })); for (const x of [-1, 1]) take(s.box(0.1, 0.56, 0.5, 'wood', { at: [PX + x, 0.28, 0] })); const pad = take(board(s, 2.3), PX, 1.9, 0.05); take(s.box(2.9, 0.1, 0.8, 'darkwood', { at: [MX, 0.05, -0.1] })); take(s.box(2.6, 0.1, 0.8, 'darkwood', { at: [OX + 0.9, 0.05, 0] }));
  const tiles = Array.from({ length: 32 }, () => take(board(s, 0.6))), rack = take(s.group()); let spots = []; const bars = Array.from({ length: 10 }, (_, k) => { const y = Y + 1.62 - k * 0.36, g = take(plate(s, `${k}`, 0.3), OX, y, 0.05), b = take(s.box(1, 0.24, 0.24, 'accent', { r: 0.02 })); b.material = b.material.clone(); return { y, g, b, now: 0 }; }); take(s.box(0.05, 3.7, 0.3, 'darkwood', { at: [OX + 0.2, Y, -0.02] }));
  const LINES = 90, wires = take(s.many(new THREE.CylinderGeometry(1, 1, 1, 6), LINES, 'white', { cast: false, plain: true })), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), q = new THREE.Quaternion(), blue = s.tone('#3f7fb5'), red = s.tone('#cf5a40'), pale = s.tone(s.c.dark ? '#4a4640' : '#d8d2c2'); let used = 0; const wire = (a, b, r, tone) => { if (used >= LINES) return; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); q.setFromUnitVectors(up, d.divideScalar(len)); wires.turn(used, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, [r, len, r], q).tint(used++, tone); };
  let variant = 0, pic = null, key = '', drawn = '', clock = 0, slow = 0; s.anchor('picture', on(() => [PX + 0.6, 2.7, 0.1])); s.anchor('cell', on(() => spots[5] && [spots[Math.min(5, spots.length - 1)][0], spots[Math.min(5, spots.length - 1)][1], 0.1])); s.anchor('bars', on(() => [OX + 0.3, bars[1].y, 0.1])); s.anchor('wires', on(() => [(MX + OX) / 2 + 0.55, Y + 0.2, 0])); s.anchor('verdict', on(() => { const k = Math.round(p.digit); return [OX + 0.45, bars[k].y, 0.2]; })); s.keepClear(on(() => [PX - 1.15, 3.05, 0.1]), on(() => [PX + 1.15, 0.75, 0.1])); s.label('dots', on(() => [PX, 3.2, 0]), { side: 'top' }); s.label('cells', on(() => [MX, Y + 1.55, 0]), { side: 'top' }); s.label('answers', on(() => [OX + 0.9, Y + 1.95, 0]), { side: 'top' });
  const arrange = (n) => { const cols = n === 4 ? 2 : n === 16 ? 4 : 6, size = n === 4 ? 1.25 : n === 16 ? 0.66 : 0.46; spots = tiles.map((m, i) => { m.visible = i < n; const x = MX + ((i % cols) - (cols - 1) / 2) * (size + 0.07), y = Y + ((Math.ceil(n / cols) - 1) / 2 - Math.floor(i / cols)) * (size + 0.07); m.position.set(x, y, 0); m.scale.setScalar(size / 0.7); return [x, y]; }).slice(0, n); void rack; };
  const paint = () => { const b = brain(p.size), net = b.net, I = DOTS + 1, H = net.cells + 1, o = net.look(pic), top = best(o); pad.show(pic); const strong = Math.max(0.35, ...Array.from({ length: 40 }, (_, k) => Math.abs(net.A[(k * 53) % net.A.length]))); for (let k = 0; k < net.cells; k++) { tiles[k].show(net.A.subarray(k * I, k * I + DOTS), 'dial', 0.8 / strong); const a = net.mid[k]; tiles[k].frame.material.color.copy(pale).lerp(a > 0 ? blue : red, Math.min(1, Math.abs(a) * 0.95)); }
    used = 0; const list = []; for (let k = 0; k < 10; k++) for (let i = 0; i < net.cells; i++) list.push([k, i, net.B[k * H + i] * net.mid[i]]); list.sort((x, y) => Math.abs(y[2]) - Math.abs(x[2])); for (const [k, i, v] of list.slice(0, 56)) wire([spots[i][0] + 0.2, spots[i][1], 0.0], [OX - 0.16, bars[k].y, 0], clamp(Math.abs(v) * 0.011, 0.004, 0.028), v > 0 ? blue : red); for (let i = 0; i < Math.min(net.cells, 32); i++) wire([PX + 1.15, 1.9, 0], [spots[i][0] - 0.2, spots[i][1], -0.05], 0.007, pale); wires.show(used).done(); const right = top === Math.round(p.digit); bars.forEach((q2, k) => { q2.want = o[k]; q2.b.material.color.copy(s.tone(k !== top ? 'muted' : right ? 'good' : 'bad')); q2.g.write(`${k}`, k !== top ? '#fbf8ef' : right ? '#cfe6cf' : '#f0c6bb'); }); b.says = [top, o[top]]; };
  return {
    root, start() { variant = 0; brain(p.size).reset(); key = ''; }, another() { variant += 1; },
    update(dt) {
      const b = brain(p.size), ready = b.study(Math.round(p.seen), s.low ? 60 : Math.round(clamp(dt, 0.01, 0.05) * 1400)), k = `${p.size}`; if (k !== key) { key = k; arrange(+p.size); drawn = ''; } const now = `${p.size}|${b.net.seen}|${Math.round(p.digit)}|${p.messy}|${variant}`; if (now !== drawn && ((slow -= dt) < 0 || ready)) { slow = 0.09; drawn = now; pic = scrawl(Math.round(p.digit), rng(100 + 31 * variant + Math.round(p.digit)), p.messy / 100); paint(); }
      for (const q2 of bars) { q2.now += ((q2.want ?? 0) - q2.now) * Math.min(1, dt * 9); const w = Math.max(0.02, q2.now * 1.75); q2.b.scale.x = w; q2.b.position.set(OX + 0.26 + w / 2, q2.y, 0.04); }
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', b.net.seen ? `${fmt(b.net.seen)} pictures` : 'nothing yet'); s.read('b', `${fmt(b.score)} of 100${b.net.seen ? '' : ', pure guessing'}`); if (b.says) s.read('c', `${b.says[0]}, ${percent(b.says[1])} % sure${b.says[0] === Math.round(p.digit) ? '' : ': wrong'}`); s.read('d', fmt(b.net.dials)); }
    },
    chart(ctx, w, h, c) {
      const X = 62, b = brain(p.size), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 8000, ymin: 0, ymax: 100, series: [{ data: [[0, 10], [8000, 10]], color: c.muted, width: 1.2, dash: [4, 4] }, { data: b.log, color: c.accent, width: 3 }] }); const [x, y] = b.log.at(-1); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(x), m.my(y), 5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 2000, 4000]) label(ctx, fmt(v), m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '8000' : '8000 pictures studied', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'right with new pictures', w - 24, m.my(50) + 6, { color: c.accent, size: 12, align: 'right' }); label(ctx, 'guessing', w - 24, m.my(10) - 5, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

function trickster(s, brain) {
  const { p } = s, { root, take, on } = own(s), Y = 2.75, XS = [-3.1, 0, 3.1], FULL = 6000; root.add(s.ground(0)); const pads = XS.map((x) => take(board(s, 1.95), x, Y, 0)); const poles = XS.map((x) => take(s.box(0.1, 1.5, 0.1, 'steel', { at: [x, 0.95, -0.12] }))); take(s.box(8.8, 0.12, 1.1, 'wood', { at: [0, 0.14, 0.1], r: 0.02 })); s.label('plain picture', on(() => [XS[0], Y + 1.08, 0]), { side: 'top' }); const middle = s.label('specks', on(() => [XS[1], Y + 1.08, 0]), { side: 'top' }), sum = s.label('what the machine gets', on(() => [XS[2], Y + 1.08, 0]), { side: 'top' }); s.label('+', on(() => (p.trick === 'aimed' || p.trick === 'random') && [-1.55, Y, 0]), { side: 'center', plain: true }); s.label('=', on(() => (p.trick === 'aimed' || p.trick === 'random') && [1.55, Y, 0]), { side: 'center', plain: true }); void sum;
  const col = (x0) => Array.from({ length: 10 }, (_, k) => { const x = x0 + (k - 4.5) * 0.24, g = take(plate(s, `${k}`, 0.21), x, 0.36, 0.68), b = take(s.box(0.17, 1, 0.17, 'accent', { r: 0.01 })); b.material = b.material.clone(); return { x, g, b, now: 0, want: 0 }; }), left = col(XS[0]), right = col(XS[2]);
  let variant = 0, key = '', plain = null, z = null, says = [[0, 0], [0, 0]], clock = 0, curve = { aimed: [], random: [] }, done = ''; const sway = (net, y) => { const rand = rng(6), dir = Float32Array.from({ length: DOTS }, () => (rand() < 0.5 ? -1 : 1)); return (v) => plain.map((q, i) => clamp(q + v * dir[i], 0, 1)); };
  s.anchor('plain', on(() => [XS[0] + 0.5, Y + 0.6, 0.05])); s.anchor('specks', on(() => (p.trick === 'aimed' || p.trick === 'random') && [XS[1] + 0.5, Y - 0.5, 0.05])); s.anchor('result', on(() => [XS[2] + 0.4, Y - 0.6, 0.05])); s.keepClear(on(() => [XS[2] - 1.2, 1.7, 0.7]), on(() => [XS[2] + 1.2, 0.3, 0.7])); s.keepClear(on(() => [XS[0] - 1.2, 1.7, 0.7]), on(() => [XS[0] + 1.2, 0.3, 0.7]));
  for (const x of XS) s.keepClear(on(() => [x - 0.98, Y + 0.98, 0]), on(() => [x + 0.98, Y - 0.98, 0]));
  const work = () => {
    const net = brain('16').net, d = p.trick === 'house' ? 10 : Math.round(p.digit), most = p.nudge / 100; plain = scrawl(d, rng(200 + 17 * variant + d), d === 10 ? 0 : 0.35); const base = net.look(plain).slice(), y = d === 10 ? best(base) : d, near = sway(net, y);
    z = p.trick === 'aimed' ? mislead(net, plain, y, most) : p.trick === 'random' ? near(most) : p.trick === 'turned' ? Float32Array.from({ length: DOTS }, (_, k) => plain[(N - 1 - (k % N)) * N + Math.floor(k / N)]) : plain.slice(); const o = net.look(z).slice(), specked = p.trick === 'aimed' || p.trick === 'random';
    says = [[best(base), Math.max(...base)], [best(o), Math.max(...o)]]; pads[0].show(plain); pads[2].show(z); pads[1].visible = poles[1].visible = specked; if (specked) pads[1].show(z.map((v, i) => v - plain[i]), 'dial', 2); middle.show(specked); base.forEach((v, k) => { left[k].want = v; }); o.forEach((v, k) => { right[k].want = v; }); for (const [list, [top]] of [[left, says[0]], [right, says[1]]]) list.forEach((q, k) => { q.b.material.color.copy(s.tone(k !== top ? 'muted' : d !== 10 && top === d ? 'good' : 'bad')); q.g.write(`${k}`, k === top ? (d !== 10 && top === d ? '#cfe6cf' : '#f0c6bb') : '#fbf8ef'); });
    const c = `${d}|${variant}`; if (c !== done && d < 10) { done = c; curve = { aimed: [], random: [] }; for (let v = 0; v <= 50; v += 5) { curve.aimed.push([v, 100 * net.look(mislead(net, plain, d, v / 100))[d]]); curve.random.push([v, 100 * net.look(near(v / 100))[d]]); } }
  };
  return {
    root, start() { variant = 0; key = ''; done = ''; }, another() { variant += 1; },
    update(dt) {
      const b = brain('16'), ready = b.net.seen >= FULL || b.study(FULL, s.low ? 70 : 120); if (ready) { const k = `${p.trick}|${Math.round(p.digit)}|${p.nudge}|${variant}|${b.net.seen}`; if (k !== key) { if (!key.endsWith(`|${b.net.seen}`)) done = ''; key = k; work(); } }
      for (const list of [left, right]) for (const q of list) { q.now += (q.want - q.now) * Math.min(1, dt * 8); const v = Math.max(0.015, q.now * 1.05); q.b.scale.y = v; q.b.position.set(q.x, 0.2 + v / 2, 0.42); }
      if ((clock -= dt) < 0) { clock = 0.12; const say = ([k, v]) => `${k}, ${percent(v)} % sure`, house = p.trick === 'house', specked = p.trick === 'aimed' || p.trick === 'random'; s.read('a', ready ? say(says[0]) : 'still learning'); s.read('b', !ready ? 'still learning' : house ? `the same: ${say(says[1])}` : `${say(says[1])}${says[1][0] === Math.round(p.digit) ? '' : ': wrong'}`); s.read('c', specked ? `${fmt(p.nudge)} % of the way from white to black` : 'nothing is painted over'); s.read('d', house ? 'a house' : `still a ${Math.round(p.digit)}${p.trick === 'turned' ? ', lying down' : ''}`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 50, ymin: 0, ymax: 105, series: [{ data: curve.random, color: c.muted, width: 2.2 }, { data: curve.aimed, color: c.hot, width: 3 }] }); if (p.trick === 'aimed' || p.trick === 'random') { ctx.strokeStyle = c.accent; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(m.mx(p.nudge), 12); ctx.lineTo(m.mx(p.nudge), m.my(0)); ctx.stroke(); } for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 10, 20, 30]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '50 % grey' : 'strength, up to 50 % grey', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'random specks' : 'sure of the right digit, with random specks', w - 24, m.my(100) + 20, { color: c.muted, size: 12, align: 'right' }); label(ctx, 'with aimed specks', X + 10, m.my(0) - 8, { color: c.hot, size: 12 });
    },
  };
}

// ---------- the next word ----------

/** All that this machine has ever read. */
const TEXT = `the cat sat on the warm stove . the cat slept on the warm stove all day . the dog slept under the table . the dog ran after the cat . the cat ran up the tree . the bird sat in the tree . the bird sang in the tree all morning . the child sat under the tree and read a book . the child read a book about the sea . the ship sailed over the sea . the ship came back from the sea at night . the moon rose over the sea . the moon rose over the house . the child saw the moon and went to sleep . the dog saw the moon and barked all night . the cat saw the bird and ran up the tree . the bird saw the cat and flew away . the bird flew over the house . the child ran after the dog . the child gave the dog a bone . the dog ate the bone under the table . the cat ate the fish on the table . the child gave the cat a fish . the fish swam in the sea . the fish swam under the ship . the captain sat on the ship and read a map . the captain read a map of the sea . the captain saw the moon over the sea . the captain gave the child a map . the child read the map and saw the house . the rain fell on the house all night . the rain fell on the ship and the sea . the wind blew over the sea all day . the wind blew the ship back to the house . the cat and the dog slept on the warm stove . the cat and the bird sat in the tree . the dog and the child ran to the sea . the child went to the sea in the morning . the ship went to sea in the morning . the bird sang and the child went to sleep . the captain slept on the ship all night . the captain went back to the house at night . the dog barked at the ship . the dog barked at the bird in the tree . the child sang in the rain . the cat slept in the house all day . the wind blew all night and the ship came back . the sea was warm in the morning . the stove was warm at night . the house was warm and the child slept . the book was about a ship . the book was under the table . the map was in the house . the fish was on the table . the moon was over the tree . the rain was warm . the tree fell in the wind . the bird was in the tree all night . the captain ate the fish and went to sleep . the child and the captain sat on the ship .`.split(' ');
const SENTENCES = TEXT.filter((w) => w === '.').length;
const tables = [1, 2, 4].reduce((all, n) => { const m = new Map(); for (let k = 1; k <= n; k++) for (let i = 0; i < TEXT.length; i++) { const key = Array.from({ length: k }, (_, j) => TEXT[(i - k + j + TEXT.length) % TEXT.length]).join(' '), t = m.get(key) || m.set(key, new Map()).get(key); t.set(TEXT[i], (t.get(TEXT[i]) || 0) + 1); } all[n] = m; return all; }, {});
/** What came next in the text after the last `memory` words (fewer, if these never occurred): [[word, times]…], most frequent first, and the words used. */
export function nextWords(said, memory) { for (let k = Math.min(memory, said.length); k > 0; k--) { const key = said.slice(-k).join(' '), t = tables[memory].get(key); if (t) return { used: k, list: [...t].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)) }; } return { used: 0, list: [['the', 1]] }; }
/** Chances of the candidates. Daring 0 takes the most frequent word only, 50 keeps the frequencies, 100 makes rare words likelier. */
export function chances(list, daring) { const hot = daring / 50; if (hot < 0.02) return list.map((_, i) => (i ? 0 : 1)); const w = list.map(([, n]) => n ** (1 / hot)), sum = w.reduce((a, b) => a + b, 0); return w.map((v) => v / sum); }
/** The longest run of words that stands in just this order in the text. */
export function copied(said) { let top = 0; for (let i = 0; i < said.length; i++) for (let j = 0; j < TEXT.length; j++) { let k = 0; while (i + k < said.length && j + k < TEXT.length && said[i + k] === TEXT[j + k]) k += 1; top = Math.max(top, k); } return top; }

const spell = (w) => (w === '.' ? '(stop)' : w);
function talker(s) {
  const { p } = s, { root, take, on } = own(s), SHOWN = 11, CAND = 6; root.add(s.ground(0)); take(s.box(9.2, 0.14, 0.7, 'wood', { at: [0, 3.35, -0.35], r: 0.02 })); for (const x of [-4.2, 4.2]) take(s.box(0.12, 3.35, 0.4, 'wood', { at: [x, 1.68, -0.4] })); take(s.box(7.4, 0.14, 1.2, 'darkwood', { at: [0, 0.07, 0.3], r: 0.02 }));
  const cards = Array.from({ length: SHOWN }, () => take(plate(s, '', 0.42, { w: 1.88 }), 0, 3.66, -0.05)), frames = cards.map(() => take(s.box(0.83, 0.46, 0.03, 'accent', { r: 0.01 }))), towers = Array.from({ length: CAND }, (_, i) => { const x = (i - (CAND - 1) / 2) * 1.16, b = take(s.box(0.7, 1, 0.5, 'accent', { r: 0.02 })), g = take(plate(s, '', 0.4, { w: 2.4 }), x, 0.4, 0.66); b.material = b.material.clone(); return { x, b, g, now: 0, want: 0 }; }), flying = take(plate(s, '', 0.42, { w: 1.88 })); flying.visible = false;
  let said = ['the'], seed = 1, cand = null, odds = [], fly = null, queue = 0, clock = 0, key = '', wait = 0; const rand = s.rng(12); void seed;
  const show = () => { const end = said.at(-1) === '.' && said.length > 2 && queue === 0; now = end ? said.slice(0, -1) : said; cand = nextWords(now, +p.memory); odds = chances(cand.list, p.daring); const tail = (said[0] === '.' ? said.slice(1) : said).slice(-SHOWN); count = tail.length; cards.forEach((m, i) => { const w = tail[i], x = -4.0 + i * 0.8, last = tail.length - (end ? 1 : 0), hit = i >= last - cand.used && i < last; m.visible = w !== undefined; frames[i].visible = m.visible && hit; m.position.x = x; frames[i].position.set(x, 3.66, -0.08); if (w !== undefined) m.write(w); }); towers.forEach((q, i) => { const c = cand.list[i]; q.g.visible = Boolean(c); q.want = c ? odds[i] : 0; q.b.visible = Boolean(c); if (c) q.g.write(`${spell(c[0])}  ${fmt(100 * odds[i])} %`); q.b.material.color.copy(s.tone(i === 0 ? 'good' : 'accent')); }); };
  // A finished sentence keeps showing the draw that ended it.
  let now = said, count = 1, seenMemory = p.memory;
  const pick = () => { let r = rand(), k = 0; while (k < odds.length - 1 && (r -= odds[k]) > 0) k += 1; return k; };
  s.anchor('shelf', on(() => cards[0].visible && [cards[Math.max(0, count - 1)].position.x, 3.9, 0])); s.anchor('last', on(() => [cards[Math.max(0, count - 1)].position.x, 3.5, 0])); s.anchor('towers', on(() => [towers[0].x, 0.62 + towers[0].now * 2.1, 0.5])); s.keepClear(on(() => [-4.4, 4.0, 0]), on(() => [4.4, 3.3, 0]));
  const say = () => { const k = pick(), q = towers[Math.min(k, CAND - 1)]; fly = { w: cand.list[k][0], from: [q.x, 0.62 + q.now * 2.2, 0.6], u: 0 }; flying.write(fly.w, '#fdf1c4'); flying.visible = true; };
  return {
    root, start() { said = ['the']; fly = null; queue = 0; flying.visible = false; key = ''; }, another() {}, word() { if (!fly) { queue = 1; wait = 0; } }, write() { said = ['.', 'the']; queue = 26; wait = 0.8; fly = null; flying.visible = false; key = ''; },
    update(dt) {
      if (p.memory !== seenMemory) { seenMemory = p.memory; if (!queue) said = ['the']; } const k = `${p.memory}|${p.daring}|${said.length}|${said.at(-1)}|${queue > 0}`; if (k !== key) { key = k; show(); } if (queue > 0 && !fly) { wait -= dt; if (wait <= 0) say(); }
      if (fly) { fly.u += dt * 1.7; const u = Math.min(1, fly.u), n = Math.min(count, SHOWN - 1), e = u * u * (3 - 2 * u), x1 = -4.0 + n * 0.8; flying.position.set(lerp(fly.from[0], x1, e), lerp(fly.from[1], 3.66, e) + 0.5 * Math.sin(Math.PI * u), lerp(fly.from[2], 0, e)); if (u >= 1) { said.push(fly.w); if (said.length > 60) said = said.slice(-40); queue -= 1; if (fly.w === '.' && queue > 0 && said.length > 4) queue = 0; fly = null; flying.visible = false; wait = 0.35; key = ''; } }
      for (const q of towers) { q.now += (q.want - q.now) * Math.min(1, dt * 7); const v = Math.max(0.02, q.now * 2.1); q.b.scale.y = v; q.b.position.set(q.x, 0.62 + v / 2, 0.3); }
      if ((clock -= dt) < 0) { clock = 0.12; const words = now.slice(-cand.used).join(' '), run = copied(said.filter((w, i) => i || w !== '.')); s.read('a', `“${words}”`); s.read('b', `“${spell(cand.list[0][0])}”, ${fmt(100 * odds[0])} %`); const n = cand.list.reduce((a, [, v]) => a + v, 0); s.read('c', `${cand.list.length} different ${cand.list.length === 1 ? 'word' : 'words'}, ${fmt(n)} ${n === 1 ? 'time' : 'times'}`); s.read('d', `${run} ${run === 1 ? 'word' : 'words'} of ${said.filter((w) => w !== '.').length + said.slice(1).filter((w) => w === '.').length}`); }
    },
    chart(ctx, w, h, c) {
      const X = 20, list = cand?.list.slice(0, w < 520 ? 8 : 14) || [], cw = (w - 2 * X) / Math.max(8, list.length), base = h - 30, top = Math.max(...odds, 0.01); list.forEach(([word, n], i) => { const y = (odds[i] / top) * (base - 34), x = X + i * cw; ctx.fillStyle = i ? c.accent : c.good; ctx.fillRect(x + 3, base - y, cw - 6, y); label(ctx, `${n} ×`, x + cw / 2, base - y - 5, { color: c.muted, size: 11, align: 'center' }); label(ctx, spell(word), x + cw / 2, base + 15, { color: c.ink, size: w < 520 ? 10 : 12, align: 'center' }); }); label(ctx, w < 520 ? 'came next in its text' : `how often each word came next in its ${SENTENCES} sentences`, w - X, 16, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
