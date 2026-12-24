// How a voice is made. The vocal folds sawn open while air pushes them apart (the two-mass model of Ishizaka and Flanagan),
// a voice box that grows with age, and a head cut in half whose throat and mouth pick out the tones that make a vowel.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
/** A mesh whose corners are moved every frame. */
const live = (s, count, faces, colour, look) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('normal', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setIndex(faces); const m = s.mesh(g, colour, { side: 'double', ...look }); m.frustumCulled = false; m.done = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.at = (i, x, y, z) => g.attributes.position.setXYZ(i, x, y, z); return m; };

export default {
  id: 'voice',
  label: 'The two vocal folds in the throat, sawn open and enlarged: air from below pushes them apart and they swing shut again',
  shadow: 6,
  views: {
    home: { from: [0.5, 3.9, 11.6], at: [0.25, 2.85, 0] },
    folds: { from: [0.5, 3.9, 11.6], at: [0.25, 2.85, 0] },
    gap: { from: [-0.9, 3.2, 6.0], at: [-1.45, 2.75, 0] },
    mirror: { from: [2.4, 2.9, 5.6], at: [2.5, 2.45, 0] },
    grow: { from: [0.2, 4.6, 8.4], at: [-0.1, 1.75, 0] },
    box: { from: [1.6, 4.6, 5.6], at: [1.05, 1.45, 0] },
    vowel: { from: [0.9, 3.9, 12.2], at: [0.55, 3.15, 0] },
    tongue: { from: [0.2, 3.3, 7.6], at: [-0.55, 2.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'folds', options: [{ value: 'folds', label: 'The vocal folds' }, { value: 'grow', label: 'A voice that grows up' }, { value: 'vowel', label: 'From buzz to vowel' }] },
    air: { label: 'Push from the lungs', min: 0, max: 20, step: 0.2, value: 8, unit: 'cm of water', digits: 1, when: (p) => p.mode === 'folds' },
    tight: { label: 'Stretch of the folds', min: 0.7, max: 2.5, step: 0.1, value: 1, digits: 1, when: (p) => p.mode === 'folds' },
    gap: { label: 'The folds are', value: 'close', options: [{ value: 'close', label: 'Close together' }, { value: 'apart', label: 'Slightly apart' }, { value: 'wide', label: 'Wide open' }], when: (p) => p.mode === 'folds' },
    age: { label: 'Age', min: 8, max: 18, step: 0.5, value: 13.5, unit: 'years', digits: 1, when: (p) => p.mode === 'grow' },
    who: { label: 'Of a', value: 'boy', options: [{ value: 'boy', label: 'Boy' }, { value: 'girl', label: 'Girl' }], when: (p) => p.mode === 'grow' },
    say: { label: 'The mouth says', value: 'ah', options: [{ value: 'ah', label: 'ah' }, { value: 'eh', label: 'eh' }, { value: 'ee', label: 'ee' }, { value: 'oh', label: 'oh' }, { value: 'oo', label: 'oo' }], when: (p) => p.mode === 'vowel' },
    source: { label: 'The throat gives', value: 'buzz', options: [{ value: 'buzz', label: 'A buzz' }, { value: 'hiss', label: 'A whisper' }], when: (p) => p.mode === 'vowel' },
    pitch: { label: 'Beats of the folds', min: 80, max: 400, step: 5, value: 120, unit: 'a second', digits: 0, when: (p) => p.mode === 'vowel' && p.source === 'buzz' },
    tract: { label: 'From folds to lips', min: 10, max: 18, step: 0.5, value: 17.5, unit: 'cm', digits: 1, when: (p) => p.mode === 'vowel' },
  },
  actions: { hear: { label: 'Hear it', primary: true }, talk: 'Say a sentence', again: 'Start again' },
  readouts: {
    a: { folds: 'The folds beat', grow: 'Usual speaking pitch', vowel: 'First resonance' },
    b: { folds: 'Air that gets through', grow: 'Length of the folds', vowel: 'Second resonance' },
    c: { folds: 'Shut during each beat', grow: 'They grow by', vowel: 'The folds beat' },
    d: { folds: 'You hear', grow: 'The voice', vowel: 'It sounds most like' },
  },
  notes: {
    left: { title: 'A vocal fold', text: 'Muscle with a soft, damp skin. There are two of them, across the windpipe behind the Adam’s apple.' },
    lungs: { title: 'Air from the lungs', text: 'It pushes from below. Eight centimetres of water is the pressure at the bottom of a full mug.' },
    doctor: { title: 'What a doctor sees', text: 'The same folds from above, through a small mirror held into the throat.' },
    shield: { title: 'The voice box', text: 'A shield of cartilage in front. You can feel its edge with a finger: the Adam’s apple.' },
    ruler: { title: 'From end to end', text: 'Only the part that swings is counted. The grey lines show its length at the age of eight.' },
    tongue: { title: 'The tongue', text: 'It changes the shape of the passage. That is all it takes to turn one vowel into another.' },
    pipe: { title: 'The same passage, straight', text: 'Throat and mouth as a pipe with the same width at every place. The folds are at the bottom, the lips at the top.' },
  },
  anchors: ['slit', 'person', 'lips', 'throat'],
  chart: { height: 150, label: 'How far the folds are open, how the pitch falls with age, or how loud each tone leaves the lips' },

  build(s) {
    const { p } = s, scenes = { folds: section(s), grow: ages(s), vowel: mouth(s) }, sound = speaker();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        hear() { if (p.mode === 'grow') scenes.grow.talk(); sound.play(scenes[p.mode].sound()); },
        talk() { if (p.mode !== 'grow') s.set('mode', 'grow'); scenes.grow.talk(); },
        again() { for (const [k, v] of Object.entries({ air: 8, tight: 1, gap: 'close', age: 13.5, who: 'boy', say: 'ah', source: 'buzz', pitch: 120, tract: 17.5 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
      dispose() { sound.close(); },
    };
  },
};

// ---------- the sound itself, only when the reader asks for it ----------

/** Plays { tones: loudness of each overtone, steps: [[seconds, hertz]…] } or { hiss: [[hertz, loudness]…] }, for `last` seconds. */
function speaker() {
  let ctx = null;
  return {
    play(job) {
      const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound || !job) return; ctx ??= new Sound(); ctx.resume?.(); const now = ctx.currentTime, end = now + job.last, all = ctx.createGain(); all.connect(ctx.destination); all.gain.setValueAtTime(0, now); all.gain.linearRampToValueAtTime(job.hiss ? 0.5 : 0.22, now + 0.06); all.gain.setValueAtTime(job.hiss ? 0.5 : 0.22, end - 0.12); all.gain.linearRampToValueAtTime(0, end);
      if (job.tones) { const n = job.tones.length + 1, re = new Float32Array(n), im = new Float32Array(n); job.tones.forEach((v, i) => { im[i + 1] = v; }); const o = ctx.createOscillator(); o.setPeriodicWave(ctx.createPeriodicWave(re, im)); o.frequency.setValueAtTime(job.steps[0][1], now); for (const [t, f] of job.steps) o.frequency.linearRampToValueAtTime(f, now + t); o.connect(all); o.start(now); o.stop(end); }
      if (job.hiss) { const len = Math.round(ctx.sampleRate * job.last), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let q = 1; for (let i = 0; i < len; i++) { q = (q * 16807) % 2147483647; d[i] = q / 1073741824 - 1; } const src = ctx.createBufferSource(); src.buffer = buf; for (const [f, v, wide] of job.hiss) { const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = f / wide; g.gain.value = v; src.connect(b).connect(g).connect(all); } src.start(now); src.stop(end); }
    },
    close() { ctx?.close?.(); ctx = null; },
  };
}

// ---------- the folds ----------

// Each fold is two weights on springs, a heavy one below and a light one above, with the published standard values
// (centimetres, grams, thousandths of a second). `tight` makes the springs stiffer and the weights lighter.
const LONG = 1.4, THICK = 0.25, REST = { close: 0.05, apart: 0.3, wide: 0.9 }, AIR = 0.00113;
export function fold() {
  const b = { x1: 0.01, x2: 0.01, v1: 0, v2: 0, open: 0 };
  b.step = (p, dt = 0.02) => {
    const q = p.tight, P = p.air / 1000, a0 = REST[p.gap], m1 = 0.125 / q, m2 = 0.025 / q, k1 = 0.08 * q, k2 = 0.008 * q, kc = 0.025 * q, a1 = a0 + 2 * LONG * b.x1, a2 = a0 + 2 * LONG * b.x2, low = Math.min(a1, a2);
    const push = a1 <= 0 ? 0 : low > 0 ? P * (1 - (low / a1) ** 2) : P, hit1 = a1 < 0 ? (-3 * k1 * a1) / (2 * LONG) : 0, hit2 = a2 < 0 ? (-3 * k2 * a2) / (2 * LONG) : 0;
    b.v1 += ((LONG * THICK * push - 0.02 * b.v1 - k1 * b.x1 - kc * (b.x1 - b.x2) + hit1) / m1) * dt; b.v2 += ((-0.02 * b.v2 - k2 * b.x2 - kc * (b.x2 - b.x1) + hit2) / m2) * dt; b.x1 += b.v1 * dt; b.x2 += b.v2 * dt; b.open = Math.max(0, low);
  };
  return b;
}
/** What settles in after a while: beats a second, share of each beat that the gap is shut, air in cm³ a second, and one stretch of the opening. */
export function voiceOf(p) {
  const b = fold(), tail = []; for (let i = 0; i < 15000; i++) { b.step(p); if (i >= 9000) tail.push(b.open, b.x1); }
  let mean = 0, open = 0, shut = 0, top = -9, bot = 9; const n = tail.length / 2; for (let i = 0; i < n; i++) { mean += tail[2 * i + 1] / n; open += tail[2 * i] / n; if (tail[2 * i] <= 0) shut += 1 / n; top = Math.max(top, tail[2 * i + 1]); bot = Math.min(bot, tail[2 * i + 1]); }
  let first = -1, last = 0, k = 0; for (let i = 1; i < n; i++) if (tail[2 * i - 1] < mean && tail[2 * i + 1] >= mean) { if (first < 0) first = i; last = i; k += 1; }
  const swings = top - bot > 0.004 && k > 2; return { hz: swings ? 1000 / (((last - first) * 0.02) / (k - 1)) : 0, shut: swings ? shut : 0, flow: open * Math.sqrt((2 * p.air * 981) / AIR), b };
}

function section(s) {
  const { p, THREE } = s, { root, take, on } = own(s), CX = -1.55, CY = 2.85, CM = 6, WALL = 1.75, D = 1.3; root.add(s.ground(0));
  // Windpipe below and throat above, open towards the reader.
  const half = (r, h, y, name) => take(s.cyl(r, h, name, { arc: Math.PI, rot: [0, Math.PI / 2, 0], open: true, side: 'double', rough: 0.5, at: [CX, y, -0.02] })); half(WALL, 1.5, 0.95, '#dc9a86'); half(WALL * 1.02, 1.1, 5.0, '#dc9a86'); for (let i = 0; i < 4; i++) take(s.ring(WALL + 0.05, 0.075, 'bone', { arc: Math.PI, rot: [Math.PI / 2, 0, Math.PI], at: [CX, 0.4 + i * 0.36, -0.02] })); take(s.cyl(WALL + 0.3, 0.14, 'darkwood', { at: [CX, 0.07, 0] }));
  const M = 26, sides = [-1, 1].map((k) => { const faces = []; for (let j = 0; j < M - 1; j++) faces.push(j, j + 1, M + j, j + 1, M + j + 1, M + j); for (let j = 0; j < M - 1; j++) faces.push(2 * M, 2 * M + 1 + j, 2 * M + 2 + j); const m = take(live(s, 3 * M + 1, faces, '#c4574e', { rough: 0.45 })); m.position.set(CX, CY, 0); const skin = s.rope(M, '#f6ddd2', { r: 0.055 }); take(skin.bodies.mesh); take(skin.joints.mesh); return { k, m, skin }; });
  const outline = (low, up) => { const q = [[WALL, -1.5], [WALL * 0.86, -1.1], [lerp(WALL, low, 0.55), -0.62], [low + 0.1, -0.16], [low, 0.18], [low + 0.015, 0.62], [lerp(low, up, 0.8), 1.05], [up, 1.3], [up + 0.12, 1.52], [lerp(up, WALL, 0.45), 1.68], [WALL * 0.9, 1.66], [WALL, 1.74]].map(([x, y]) => new THREE.Vector3(x, y, 0)); return new THREE.CatmullRomCurve3(q, false, 'catmullrom', 0.4).getPoints(M - 1); };
  // What a doctor sees: a round picture with the two pale folds and the dark gap between them.
  const EX = 2.55, EY = 2.45, R = 1.3; take(s.cyl(R + 0.16, 0.1, 'steel', { rot: [Math.PI / 2, 0, 0], at: [EX, EY, -0.08] })); take(s.cyl(R, 0.1, '#c9695f', { rot: [Math.PI / 2, 0, 0], at: [EX, EY, -0.05] })); take(s.cyl(0.06, 1.25, 'steel', { at: [EX, 0.55, -0.1] })); take(s.cyl(0.6, 0.1, 'darkwood', { at: [EX, 0.05, -0.1] })); const hole = take(s.mesh(new THREE.CircleGeometry(1, 40), '#2a1414', { cast: false })); hole.scale.set(0.66, 1.08, 1); hole.position.set(EX, EY, 0.012);
  const K = 30, tops = [-1, 1].map((k) => { const faces = []; for (let j = 0; j < K; j++) faces.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2); const m = take(live(s, 2 * K + 2, faces, '#f3e3d8', { rough: 0.35, cast: false })); m.position.set(EX, EY, 0.03); return { k, m }; });
  s.label('seen from above', on(() => [EX, EY + R + 0.2, 0]), { side: 'top' }); s.label('sawn open', on(() => [CX, 5.62, 0]), { side: 'top' });
  const N = 130, puffs = take(s.many('ball', N, 'cold', { r: 0.05, cast: false })), rand = s.rng(3), dots = Array.from({ length: N }, () => ({ y: rand.range(-2.4, 2.6), u: rand.range(-0.85, 0.85), z: rand.range(0.05, 0.6) }));
  const body = fold(); let at = { low: 0, up: 0 }, known = null, key = '', clock = 0, ms = 0, hist = [], half2 = 0; const force = s.arrow('hot', { r: 0.06 }); take(force);
  s.keepClear(on(() => [CX - 0.6, CY + 1.7, 0.6]), on(() => [CX + 0.6, CY - 0.5, 0.6])); s.keepClear(on(() => [EX - R, EY + R, 0]), on(() => [EX + R, EY - R, 0]));
  s.anchor('left', on(() => [CX - at.low - 0.5, CY + 0.6, 0.66])); s.anchor('lungs', on(() => [CX, 1.0, 0.4])); s.anchor('doctor', on(() => [EX + 0.75, EY + 0.75, 0.05])); s.anchor('slit', on(() => [CX, CY + 0.7, 0.4]));
  const settle = () => { known = voiceOf(p); Object.assign(body, { x1: known.b.x1, x2: known.b.x2, v1: known.b.v1, v2: known.b.v2, open: known.b.open }); };
  return {
    root, start() { hist = []; ms = 0; key = ''; }, sound() { const v = known || voiceOf(p); if (p.air < 0.1) return null; if (!v.hz) return { last: 1.4, hiss: [[900, 0.3 * (p.gap === 'wide' ? 0.35 : 1), 900], [2600, 0.5 * (p.gap === 'wide' ? 0.25 : 1), 2500]] }; return { last: 1.4, tones: Array.from({ length: 24 }, (_, i) => 1 / (i + 1) ** 1.7), steps: [[0, v.hz], [1.4, v.hz]] }; },
    update(dt) {
      const k = `${p.air}|${p.tight}|${p.gap}`; if (k !== key) { key = k; settle(); }
      // Two hundred times slower than in the throat.
      const run = dt * 5; for (let i = 0, n = Math.round(run / 0.02); i < n; i++) { body.step(p); ms += 0.02; if (i % 6 === 0) hist.push([ms, body.open * 100]); } while (hist.length && ms - hist[0][0] > 40) hist.shift();
      const wide = p.gap === 'wide', w1 = Math.max(0, REST[p.gap] / (2 * LONG) + body.x1), w2 = Math.max(0, REST[p.gap] / (2 * LONG) + body.x2), low = Math.min(1.35, w1 * CM), up = Math.min(1.35, w2 * CM); at = { low, up }; half2 = Math.min(low, up);
      const c = outline(low, up); for (const { k: q, m, skin } of sides) { for (let j = 0; j < M; j++) { const x = q * c[j].x, y = c[j].y; m.at(j, x, y, D / 2); m.at(M + j, x, y, -D / 2 - 0.4); m.at(2 * M + 1 + j - (j === M ? 1 : 0), x, y, D / 2); } m.at(2 * M, q * WALL, 0.1, D / 2); m.done(); skin.set(c.map((v) => [CX + q * v.x, CY + v.y, D / 2])); }
      const gapAt = (u) => (wide ? 0.02 + 0.44 * u : Math.min(0.5, half2 * 0.42) * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.7); for (const { k: q, m } of tops) { for (let j = 0; j <= K; j++) { const u = j / K, y = 1.1 - 2.2 * u, edge = Math.sqrt(Math.max(0, 1.17 ** 2 - y * y)) * 0.72; m.at(2 * j, q * Math.min(gapAt(u), edge), y, 0); m.at(2 * j + 1, q * edge, y, 0); } m.done(); }
      const flow = body.open * Math.sqrt(p.air) * 46; dots.forEach((d, i) => { const inside = d.y > -1.2 && d.y < 1.5, w = inside ? Math.max(0.03, d.y < 0.2 ? lerp(1.5, half2, clamp((d.y + 1.2) / 1.4, 0, 1)) : half2) : d.y > 1.5 ? Math.min(1.5, half2 + (d.y - 1.5) * 0.9) : 1.5; const stopped = half2 <= 0.001 && d.y < 0.3 && d.y > -1.0; d.y += (stopped ? 0 : clamp((flow * 0.09) / w, 0, 6)) * dt + 0.02 * dt; if (d.y > 2.7) { d.y = -2.4 + 0.5 * rand(); d.u = rand.range(-0.85, 0.85); } puffs.at(i, CX + d.u * w * 0.8, CY + d.y, d.z, half2 <= 0.001 && inside && d.y > 0.2 ? 0 : 1); }); puffs.done();
      force.dir([CX, 0.45, 0.75], [0, 1, 0], p.air * 0.09);
      if ((clock -= dt) < 0) { clock = 0.12; const v = known, whisper = !v.hz && p.air > 0; s.read('a', v.hz ? `${fmt(v.hz)} times a second` : 'not at all'); s.read('b', p.air ? `${fmt(v.flow, 0)} cm³ a second` : 'none'); s.read('c', v.hz ? (v.shut > 0.01 ? `${fmt(100 * v.shut)} % of the time` : 'never quite') : p.gap === 'close' && !p.air ? 'they rest' : 'never, they stay apart'); s.read('d', v.hz ? (v.hz < 165 ? 'a low buzz' : v.hz < 260 ? 'a higher buzz' : 'a high buzz') : !whisper ? 'nothing' : p.gap === 'close' ? 'nothing yet, too little push' : p.gap === 'apart' ? 'a hiss, as in a whisper' : 'quiet breathing'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, t0 = Math.max(0, ms - 40), top = p.gap === 'close' ? 42 : p.gap === 'apart' ? 45 : 110, m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 40, ymin: 0, ymax: top, series: [{ data: hist.map(([a, b]) => [a - t0, Math.min(top, b)]), color: c.accent, width: 2.6 }] });
      label(ctx, 'open', X - 8, 24, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'shut', X - 8, m.my(0) + 3, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 10, 20, 30]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '40 ms' : 'thousandths of a second', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); if (w > 520) label(ctx, 'gap between the folds', X + 10, 24, { color: c.accent, size: 12 });
    },
  };
}

// ---------- growing up ----------

const ease = (a, mid, wide) => 1 / (1 + Math.exp(-(a - mid) / wide));
/** Usual speaking pitch (hertz) and length of the swinging part of the folds (millimetres) at an age. */
export const pitchAt = (age, who) => (who === 'boy' ? 223 - 119 * ease(age, 13.5, 0.95) : 223 - 17 * clamp((age - 8) / 9, 0, 1));
export const lengthAt = (age, who) => (who === 'boy' ? 5.7 + 0.14 * (age - 8) + 9.6 * ease(age, 13.5, 0.95) : 5.7 + 0.14 * (age - 8) + 2.9 * ease(age, 12.5, 1.3));
const growthAt = (age, who) => (lengthAt(age + 0.25, who) - lengthAt(age - 0.25, who)) * 2;

function ages(s) {
  const { p, THREE } = s, { root, take, on } = own(s), PX = -2.35, BX = 1.15; root.add(s.ground(0)); take(s.cyl(1.05, 0.1, 'darkwood', { at: [PX, 0.05, 0] }));
  const people = { child: take(person(s, { h: 2.6, child: true, shirt: 'accent', trousers: '#46506a' })), boy: take(person(s, { h: 3, shirt: 'accent', trousers: '#46506a' })), girl: take(person(s, { h: 3, shirt: 'accent', trousers: '#46506a', hairstyle: 'long' })) }; for (const q of Object.values(people)) { q.position.set(PX, 0.1, 0); q.rotation.y = 0.45; q.userData.k = q.scale.x; }
  // The voice box from above and in front: shield, ring, the two little hinges behind, and the folds stretched between.
  take(s.box(4.1, 0.14, 4.1, 'wood', { at: [BX, 0.62, 0], r: 0.04 })); for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) take(s.cyl(0.08, 0.56, 'wood'), BX + x, 0.28, z);
  const box = take(s.group(), BX + 0.1, 0.72, -1.35), W = 40, shield = live(s, 4 * W, (() => { const f = []; for (let j = 0; j < W - 1; j++) for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0]]) f.push(a * W + j, a * W + j + 1, b * W + j, a * W + j + 1, b * W + j + 1, b * W + j); return f; })(), '#d9d3bf', { rough: 0.4, opacity: 0.55 }); box.add(shield);
  box.scale.setScalar(1.12); const cric = s.ring(0.8, 0.13, '#c9c2ab', { rot: [Math.PI / 2, 0, 0] }); box.add(cric); const hinges = [-1, 1].map(() => { const m = s.sculpt([{ limb: [[0, 0, 0], [0, 0.36, 0]], r: [0.17, 0.1] }, { limb: [[0, 0.1, 0], [0, 0.1, 0.2]], r: [0.13, 0.08] }], '#c9c2ab', { cell: 0.03 }); box.add(m); return m; }), folds = [-1, 1].map(() => { const m = live(s, 3 * 14, (() => { const f = []; for (let j = 0; j < 13; j++) for (const [a, b] of [[0, 1], [1, 2]]) f.push(a * 14 + j, a * 14 + j + 1, b * 14 + j, a * 14 + j + 1, b * 14 + j + 1, b * 14 + j); return f; })(), '#f3e3d8', { rough: 0.35 }); box.add(m); return m; });
  const UN = 0.135, ghost = s.rope(2, 'muted', { r: 0.018, plain: true, cast: false }); box.add(ghost.bodies.mesh, ghost.joints.mesh); const rule = s.rope(1, 'hot', { r: 0.028, plain: true, cast: false }); box.add(rule.bodies.mesh, rule.joints.mesh); const tag = s.label('', on(() => box.localToWorld(new THREE.Vector3(-1.4, 0.55, 0.35 + lengthAt(p.age, p.who) * UN * 0.5))), { side: 'left', tone: 'hot' });
  s.label('front', on(() => box.localToWorld(new THREE.Vector3(0, 0.1, 0.62 + lengthAt(p.age, p.who) * UN + 0.35))), { side: 'bottom' });
  s.anchor('shield', on(() => box.localToWorld(new THREE.Vector3(0.35, 0.5, 0.25 + lengthAt(p.age, p.who) * UN)))); s.anchor('ruler', on(() => box.localToWorld(new THREE.Vector3(-1.25, 0.52, 0.3)))); s.anchor('person', on(() => [PX, people.boy.visible || people.girl.visible ? 2.75 : 2.3, 0.3]));
  let clock = 0, trace = [], say = -1, key = '', plan = [], beat = 0, soon = 0;
  s.keepClear(on(() => [PX - 0.6, 3.2, 0]), on(() => [PX + 0.6, 0.9, 0]));
  /** A sentence of 2.6 seconds: the melody that is meant, and what the folds make of it while they grow. */
  const sentence = () => { const f = pitchAt(p.age, p.who), g = growthAt(p.age, p.who), rand = s.rng(Math.round(p.age * 2) + (p.who === 'boy' ? 0 : 50)), wild = clamp((g - 0.7) / 1.9, 0, 1), out = []; let slip = 0, jump = 0; for (let i = 0; i <= 130; i++) { const t = i / 50, meant = f * (1.06 + 0.13 * Math.sin(t * 2.9 + 0.5) - 0.05 * t); slip += -slip * 0.08 + rand.gauss() * 0.022 * wild; if (jump > 0) jump -= 1; else if (rand() < 0.015 * wild) jump = rand.int(7, 14); out.push([t, meant, meant * (1 + slip) * (jump > 0 ? 1.75 : 1)]); } return out; };
  const buildShield = (L, who) => { const len = L * UN, half = 0.52 + len * 0.42, tall = 0.75 + len * 0.28, out = who === 'boy' ? 0.1 + 0.12 * clamp((L - 6) / 9, 0, 1) : 0.08; const curve = new THREE.CatmullRomCurve3([[-half, 0, -0.35], [-half * 0.98, 0, 0.1], [-half * 0.55, 0, len * 0.72 + 0.1], [0, 0, len + 0.24 + out], [half * 0.55, 0, len * 0.72 + 0.1], [half * 0.98, 0, 0.1], [half, 0, -0.35]].map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.35).getPoints(W - 1); curve.forEach((q, j) => { const n = 1 + 0.07 / Math.hypot(q.x, q.z || 0.01), dip = 0.16 * Math.exp(-((q.x / 0.22) ** 2)); shield.at(j, q.x, 0.02, q.z); shield.at(W + j, q.x, tall - dip, q.z); shield.at(2 * W + j, q.x * n, 0.02, q.z * n + 0.03); shield.at(3 * W + j, q.x * n, tall - dip, q.z * n + 0.03); }); shield.done(); cric.scale.set(half * 1.02 / 0.8, half * 0.9 / 0.8, 1); cric.position.set(0, 0.06, -0.05 + len * 0.15); };
  return {
    root, start() { trace = []; say = -1; }, talk() { plan = sentence(); say = 0; soon = 7; }, sound() { const q = plan.length ? plan : sentence(); return { last: 2.6, tones: Array.from({ length: 30 }, (_, i) => { const f = (i + 1) * q[0][1]; return (1 / (i + 1) ** 1.3) * (0.15 + Math.exp(-(((f - 600) / 250) ** 2)) + 0.5 * Math.exp(-(((f - 1700) / 300) ** 2))); }), steps: q.filter((_, i) => i % 2 === 0).map((v) => [Math.max(0.01, v[0]), v[2]]) }; },
    update(dt) {
      const L = lengthAt(p.age, p.who), k = `${p.age}|${p.who}`, len = L * UN; if (k !== key) { key = k; trace = []; if (say >= 0 && soon > 0) { plan = sentence(); say = 0; } else say = -1; buildShield(L, p.who); const grown = p.age >= 13, tall = p.who === 'boy' ? 1.28 + 0.49 * ease(p.age, 13, 1.7) : 1.27 + 0.36 * ease(p.age, 11.5, 1.5); for (const [n, q] of Object.entries(people)) { q.visible = grown ? n === p.who : n === 'child'; const base = n === 'child' ? 2.6 : 3; q.scale.setScalar((q.userData.k * tall * 1.75) / base); }
        const L0 = lengthAt(8, p.who) * UN; ghost.set([[-0.2, 0.5, 0.1], [0, 0.5, 0.1 + L0], [0.2, 0.5, 0.1]]); rule.set([[-1.25, 0.5, 0.1], [-1.25, 0.5, 0.1 + len]]); tag.set(`${fmt(L, 1)} mm`); hinges.forEach((m, i) => m.position.set((i ? 1 : -1) * 0.27, 0.3, -0.05)); }
      // The folds swing, slowed down; while a sentence runs they swing a little wider.
      beat += (dt * pitchAt(p.age, p.who)) / 60; const talks = say >= 0 && say < 2.6, amp = (talks ? 0.13 : 0.05) * Math.max(0, Math.sin(beat * TAU)); folds.forEach((m, i) => { const q = i ? 1 : -1; for (let j = 0; j < 14; j++) { const u = j / 13, z = 0.1 + u * len, inner = 0.012 + amp * Math.sin(Math.PI * u) + 0.03 * (1 - u); m.at(j, q * inner, 0.42, z); m.at(14 + j, q * (inner + 0.1 + 0.05 * len), 0.46, z); m.at(28 + j, q * Math.max(0.05, (0.5 + len * 0.36) * (1 - u ** 1.6 * 0.93)), 0.36, z); } m.done(); });
      soon -= dt; if (say >= 0) { say += dt; trace = plan.filter((q) => q[0] <= say); }
      if ((clock -= dt) < 0) { clock = 0.12; const g = growthAt(p.age, p.who); s.read('a', `about ${fmt(pitchAt(p.age, p.who))} beats a second`); s.read('b', `about ${fmt(L, 1)} millimetres`); s.read('c', `${fmt(g, 1)} millimetres a year`); s.read('d', g > 1.5 ? 'slips and breaks now and then' : g > 0.9 ? 'is a little unsure' : p.age < 11 ? 'is a steady child’s voice' : 'is steady'); }
    },
    chart(ctx, w, h, c) {
      const small = w < 520, X = 46, W1 = small ? w * 0.5 : w * 0.56, xs = Array.from({ length: 41 }, (_, i) => 8 + i / 4), m = plot(ctx, { x: X, y: 14, w: W1 - X, h: h - 42, c, grid: 2, xmin: 8, xmax: 18, ymin: 80, ymax: 260, series: [{ data: xs.map((a) => [a, pitchAt(a, 'girl')]), color: p.who === 'girl' ? c.accent : c.muted, width: p.who === 'girl' ? 2.8 : 1.8 }, { data: xs.map((a) => [a, pitchAt(a, 'boy')]), color: p.who === 'boy' ? c.accent : c.muted, width: p.who === 'boy' ? 2.8 : 1.8 }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.age), m.my(pitchAt(p.age, p.who)), 5, 0, TAU); ctx.fill(); for (const v of [100, 200]) label(ctx, `${v}`, X - 7, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [8, 12, 16]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'years', W1, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'girls', m.mx(17.6), m.my(206) - 8, { color: p.who === 'girl' ? c.accent : c.muted, size: 12, align: 'right' }); label(ctx, 'boys', m.mx(17.6), m.my(106) - 9, { color: p.who === 'boy' ? c.accent : c.muted, size: 12, align: 'right' });
      const X2 = W1 + 26, f = pitchAt(p.age, p.who), q = plot(ctx, { x: X2, y: 14, w: w - X2 - 16, h: h - 42, c, grid: 2, xmin: 0, xmax: 2.6, ymin: 0.4 * f, ymax: 2.7 * f, series: say >= 0 ? [{ data: plan.map((v) => [v[0], v[1]]), color: c.muted, width: 1.5, dash: [4, 4] }, { data: trace.map((v) => [v[0], v[2]]), color: c.hot, width: 2.6 }] : [] }); void q; label(ctx, say >= 0 ? (small ? 'pitch, meant and real' : 'pitch in one sentence: meant and real') : small ? 'one sentence' : 'press “Say a sentence”', X2 + 6, 26, { color: say >= 0 ? c.hot : c.muted, size: 12 }); label(ctx, '2.6 seconds', w - 16, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the mouth ----------

// Width of the passage at 22 places from the folds to the lips, in square centimetres, through eight fixed points. The shapes
// start from what is known about each vowel and were then adjusted until the resonances match those measured in men.
const PLACES = 22, SHAPE = { ah: [0.74, 0.75, 0.81, 1.24, 3.13, 4.4, 4.19, 6.74], eh: [0.55, 1.37, 3.03, 2.82, 2.62, 2.2, 2.69, 7.1], ee: [0.42, 1.58, 5.51, 3.74, 1.61, 0.58, 0.87, 6.1], oh: [1.57, 1.34, 1, 0.81, 1.32, 5.18, 6.39, 0.81], oo: [1.95, 1.93, 3.18, 1.38, 0.73, 2.11, 5.42, 0.51] };
/** Averages measured in 45 men: first and second resonance. */
const HEARD = { ah: [768, 1333, '“ah” as in father'], eh: [580, 1799, '“eh” as in bed'], ee: [342, 2322, '“ee” as in see'], oh: [497, 910, '“oh” as in boat'], oo: [378, 997, '“oo” as in food'] };
export const areas = (name) => { const cp = SHAPE[name].map(Math.log); return Array.from({ length: PLACES }, (_, i) => { const u = (i / (PLACES - 1)) * (cp.length - 1), k = Math.min(cp.length - 2, Math.floor(u)), f = u - k, q = f * f * (3 - 2 * f); return Math.exp(cp[k] * (1 - q) + cp[k + 1] * q); }); };
/** How strongly the passage lets a tone of f hertz through: a chain of short tubes with a little loss, open at the lips. */
export function gain(A, len, f) {
  const C = 35000, RHO = 0.00114, n = A.length, l = len / n, w = TAU * f, mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], add = (p, q) => [p[0] + q[0], p[1] + q[1]]; let a = [1, 0], b = [0, 0], c = [0, 0], d = [1, 0];
  for (let i = 0; i < n; i++) { const S = Math.max(A[i], 0.05), al = (0.0004 * Math.sqrt(f)) / Math.sqrt(S / Math.PI) + 0.0012, z = (RHO * C) / S, x = (w / C) * l, ch = [Math.cos(x) * Math.cosh(al * l), Math.sin(x) * Math.sinh(al * l)], sh = [Math.cos(x) * Math.sinh(al * l), Math.sin(x) * Math.cosh(al * l)], up = [sh[0] * z, sh[1] * z], dn = [sh[0] / z, sh[1] / z]; [a, b, c, d] = [add(mul(a, ch), mul(b, dn)), add(mul(a, up), mul(b, ch)), add(mul(c, ch), mul(d, dn)), add(mul(c, up), mul(d, ch))]; }
  const S = Math.max(A[n - 1], 0.05), ka = (w / C) * Math.sqrt(S / Math.PI), z = (RHO * C) / S, q = add(mul(c, [(z * ka * ka) / 2, (z * 8 * ka) / (3 * Math.PI)]), d); return 1 / Math.hypot(q[0], q[1]);
}
/** The first resonances in hertz. */
export function resonances(A, len, k = 3) { const out = []; let p = 0, c = gain(A, len, 100); for (let f = 110; f < 6500 && out.length < k; f += 10) { const g = gain(A, len, f); if (c > p && c >= g && f > 150) out.push(f - 10 + (5 * (p - g)) / (p - 2 * c + g)); p = c; c = g; } return out; }
const nearest = (F) => Object.keys(HEARD).reduce((a, k) => { const d = Math.hypot(Math.log(F[0] / HEARD[k][0]), Math.log(F[1] / HEARD[k][1])); return d < a[1] ? [k, d] : a; }, ['ah', 9])[0];

function mouth(s) {
  const { p, THREE } = s, { root, take, on } = own(s), HX = -0.55, HY = 2.75, SC = 0.92, head = take(s.group(), HX, HY, 0); head.scale.setScalar(SC); root.add(s.ground(0)); take(s.box(2.9, 0.14, 1.3, 'darkwood', { at: [HX - 1.25, 0.24, -0.3], r: 0.03 })); take(s.box(3.4, 0.17, 1.5, 'darkwood', { at: [HX - 1.25, 0.085, -0.3], r: 0.03 }));
  // Outer wall of the passage: back of the throat, palate, upper teeth. One unit is four centimetres.
  const CM = 0.25, LONG0 = 17.5 * CM, V = 2.0, R = 0.9, ARC = (R * Math.PI) / 2, wallAt = (u) => { const d = u * LONG0; if (d < V) return [-1.0, -1.9 + d, 1, 0]; if (d < V + ARC) { const a = (d - V) / R; return [-0.1 - R * Math.cos(a), 0.1 + R * Math.sin(a), Math.cos(a), -Math.sin(a)]; } const x = -0.1 + d - V - ARC, dip = 0.24 * clamp((x - 0.45) / 0.4, 0, 1) ** 1.5; return [x, 1.0 - dip, 0, -1]; };
  const wide = (A) => (A / 1.5) ** (1 / 1.4) * CM, DEEP = 0.7, FLOOR = 0.86;
  const face = [[0.14, -2.7], [0.1, -1.95], [0.18, -1.3], [0.42, -0.95], [0.8, -0.8], [1.0, -0.5], [0.94, -0.15]], brow = [[1.08, 0.9], [1.0, 1.12], [1.12, 1.3], [1.45, 1.42], [1.42, 1.62], [1.15, 2.1], [1.02, 2.4], [1.1, 2.75], [0.98, 3.3], [0.45, 3.85], [-0.6, 4.15], [-1.9, 3.95], [-2.85, 3.2], [-3.1, 2.2], [-2.85, 1.2], [-2.4, 0.35], [-2.3, -0.9], [-2.45, -2.7]], smooth = (q, n) => new THREE.CatmullRomCurve3(q.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((v) => [v.x, v.y]);
  const N = 60, outer = Array.from({ length: N + 1 }, (_, i) => wallAt(i / N)), slab = new THREE.Shape(); { const low = smooth(face, 40), high = smooth(brow, 90), inner = outer.map(([x, y, nx, ny]) => [x + nx * FLOOR, y + ny * FLOOR]); slab.moveTo(...low[0]); low.slice(1).forEach((q) => slab.lineTo(...q)); [...inner].reverse().forEach(([x, y]) => slab.lineTo(Math.min(x, 0.92), y)); slab.lineTo(-0.14, -2.7); void 0; const up = new THREE.Shape(); up.moveTo(-1.0, -2.7); outer.forEach(([x, y]) => up.lineTo(x, y)); high.forEach((q) => up.lineTo(...q)); const g = new THREE.ExtrudeGeometry(up, { depth: DEEP, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -DEEP); head.add(s.mesh(g, '#e0a58c', { rough: 0.7 })); }
  { const g = new THREE.ExtrudeGeometry(slab, { depth: DEEP, bevelEnabled: false }); g.translate(0, 0, -DEEP); head.add(s.mesh(g, '#e0a58c', { rough: 0.7 })); }
  const inlay = (pts, name, look = {}) => { const sh = new THREE.Shape(smooth(pts, 60).map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); head.add(s.mesh(g, name, { rough: 0.6, cast: false, ...look })); };
  inlay([[0.6, 3.1], [0.2, 3.55], [-0.6, 3.85], [-1.8, 3.65], [-2.6, 3.0], [-2.78, 2.2], [-2.3, 1.7], [-1.4, 1.9], [-0.4, 2.0], [0.4, 2.35], [0.6, 3.1]], '#d9a7a3'); inlay([[-0.75, 1.3], [-0.3, 1.75], [0.5, 1.8], [1.05, 1.5], [0.95, 1.32], [0.3, 1.24], [-0.4, 1.2], [-0.75, 1.3]], '#7a3b38'); inlay([[-0.35, 1.13], [0.2, 1.16], [0.8, 0.98], [0.86, 0.86], [0.7, 0.9], [0.3, 1.05], [-0.35, 1.07], [-0.35, 1.13]], 'bone'); for (let i = 0; i < 7; i++) head.add(s.box(0.42, 0.3, 0.03, 'bone', { at: [-1.62 - 0.02 * i, 0.75 - i * 0.48, 0.01], r: 0.05, cast: false })); head.add(s.box(0.1, 0.24, DEEP * 0.9, 'white', { at: [0.82, 0.68, -DEEP / 2], r: 0.03 }), s.ball(0.1, 'black', { at: [0.72, 2.12, 0.0] }));
  // Tongue, front of the throat and lower lip: everything between the passage and the fixed part of the jaw.
  const faces = []; for (let j = 0; j < N; j++) for (const [a, b] of [[0, 1], [1, 2]]) faces.push(a * (N + 1) + j, a * (N + 1) + j + 1, b * (N + 1) + j, a * (N + 1) + j + 1, b * (N + 1) + j + 1, b * (N + 1) + j); const soft = [live(s, 3 * (N + 1), faces, 'muscle', { rough: 0.4 })]; head.add(...soft); const lip = s.capsule(0.11, 0.35, '#c4675e', { rot: [Math.PI / 2, 0, 0] }), upper = s.capsule(0.1, 0.35, '#c4675e', { rot: [Math.PI / 2, 0, 0], at: [1.02, 0.86, -0.3] }), teeth = s.box(0.09, 0.2, DEEP * 0.8, 'white', { r: 0.03 }); head.add(lip, upper, teeth); const cords = [-1, 1].map((k) => { const m = s.ball(0.1, 'white', { at: [-0.8 + k * 0.1, -1.98, -0.2] }); head.add(m); return m; });
  // The same passage as a straight pipe that stands beside the head.
  const TX = 3.1, TY = 0.75, RING = 28, tf = []; for (let i = 0; i < PLACES; i++) for (let j = 0; j < RING; j++) { const a = i * RING + j, b = i * RING + ((j + 1) % RING); tf.push(a, b, a + RING, b, b + RING, a + RING); } const pipe = take(live(s, (PLACES + 1) * RING, tf, '#9cc9d6', { rough: 0.15, opacity: 0.6 })); take(s.cyl(0.75, 0.12, 'darkwood', { at: [TX, 0.06, 0] })); take(s.cyl(0.14, 0.62, 'steel', { at: [TX, 0.4, 0] })); const drum = take(s.cyl(0.24, 0.1, 'hot', { at: [TX, TY - 0.03, 0] }));
  s.label('lips', on(() => [TX + 0.45, TY + p.tract * CM, 0]), { side: 'right' }); s.label('folds', on(() => [TX + 0.35, TY, 0]), { side: 'right' });
  const PULSE = 44, pulses = s.many('ball', PULSE, 'hot', { r: 0.045, cast: false }); head.add(pulses.mesh); const waves = Array.from({ length: 4 }, () => { const m = s.ring(0.5, 0.018, 'hot', { arc: 1.7, rot: [0, 0, -0.85], cast: false }); m.material = m.material.clone(); m.material.transparent = true; head.add(m); return m; }), rand = s.rng(8), noise = Array.from({ length: PULSE }, () => [rand(), rand() - 0.5]);
  let A = areas('ah'), want = areas('ah'), F = resonances(A, 17.5), key = '', clock = 0, env = [], beat = 0; const mids = Array.from({ length: PLACES }, () => [0, 0]);
  s.keepClear(on(() => [HX - 1.1, HY + 1.2, 0]), on(() => [HX + 1.1, HY - 0.6, 0]));
  s.anchor('tongue', on(() => { const k = Math.round(PLACES * 0.62), [x, y, nx, ny] = wallAt(k / (PLACES - 1)), d = wide(A[k]); return head.localToWorld(new THREE.Vector3(x + nx * (d + 0.12), y + ny * (d + 0.12), 0.02)); })); s.anchor('pipe', on(() => [TX + 0.3, TY + p.tract * CM * 0.6, 0.2])); s.anchor('lips', on(() => head.localToWorld(new THREE.Vector3(1.15, 0.6, 0)))); s.anchor('throat', on(() => head.localToWorld(new THREE.Vector3(-0.8, -1.9, 0.05))));
  const level = (f) => 20 * Math.log10(gain(want, p.tract, f)) - (p.source === 'buzz' ? 6 * Math.log2(Math.max(f, 60) / 100) : 2 * Math.abs(Math.log2(Math.max(f, 60) / 1500)));
  const shape = () => {
    const at = (u) => { const q = clamp(u, 0, 1) * (PLACES - 1), k = Math.min(PLACES - 2, Math.floor(q)); return lerp(A[k], A[k + 1], q - k); };
    for (let j = 0; j <= N; j++) { const [x, y, nx, ny] = outer[j], d = Math.min(FLOOR - 0.02, wide(at(j / N))), e = FLOOR + 0.03; soft[0].at(j, x + nx * d, y + ny * d, -DEEP + 0.02); soft[0].at(N + 1 + j, x + nx * d, y + ny * d, 0.012); soft[0].at(2 * (N + 1) + j, Math.min(x + nx * e, 0.94), y + ny * e, 0.012); } soft[0].done();
    const [lx, ly] = outer[N], open = Math.min(FLOOR - 0.02, wide(at(1))), round = p.say === 'oo' || p.say === 'oh' ? 0.14 : 0; lip.position.set(lx + 0.1 + round, ly - open - 0.06, -0.3); upper.position.x = 1.02 + round; teeth.position.set(lx - 0.06, ly - Math.max(open, 0.32) - 0.03, -DEEP / 2);
    for (let i = 0; i < PLACES; i++) { const [x, y, nx, ny] = wallAt(i / (PLACES - 1)), d = Math.min(FLOOR, wide(A[i])); mids[i] = [x + (nx * d) / 2, y + (ny * d) / 2, d]; }
    for (let i = 0; i <= PLACES; i++) { const r = Math.sqrt(A[Math.min(i, PLACES - 1)] / Math.PI) * CM; for (let j = 0; j < RING; j++) { const a = (j / RING) * TAU; pipe.at(i * RING + j, TX + Math.cos(a) * r, TY + (i / PLACES) * p.tract * CM, Math.sin(a) * r); } } pipe.done();
  };
  return {
    root, start() { key = ''; },
    sound() { if (p.source === 'hiss') return { last: 1.3, hiss: F.map((f, i) => [f, [0.5, 0.42, 0.22][i] * 1.6, 90 + 60 * i]) }; const raw = Array.from({ length: Math.min(60, Math.floor(5000 / p.pitch)) }, (_, i) => 10 ** (level((i + 1) * p.pitch) / 20)), top = raw.reduce((a, b) => a + b, 0); return { last: 1.3, tones: raw.map((v) => v / top), steps: [[0, p.pitch * 1.03], [1.3, p.pitch * 0.95]] }; },
    update(dt, t) {
      const k = `${p.say}|${p.tract}|${p.source}`; if (k !== key) { key = k; want = areas(p.say); F = resonances(want, p.tract); env = Array.from({ length: 101 }, (_, i) => [50 + i * 39.5, level(50 + i * 39.5)]); }
      A = A.map((v, i) => v + (want[i] - v) * Math.min(1, dt * 5)); shape(); const buzz = p.source === 'buzz'; beat += dt * (p.pitch / 80); cords.forEach((m, i) => { m.position.x = -0.8 + (i ? 1 : -1) * (buzz ? 0.085 + 0.05 * Math.max(0, Math.sin(beat * TAU)) : 0.17); }); drum.position.y = TY - 0.03 + (buzz ? 0.03 * Math.sin(beat * TAU) : 0);
      // Sound on its way: even beats for a voice, an untidy hiss for a whisper.
      for (let i = 0; i < PULSE; i++) { const [q, r] = noise[i], lane = i % 4, u = buzz ? (((Math.floor(i / 4) - (beat % 1)) * -1) / 11 + 1) % 1 : (q + t * 0.35) % 1, j = clamp(u, 0, 1) * (PLACES - 1), a = Math.min(PLACES - 2, Math.floor(j)), [x0, y0, d0] = mids[a], [x1, y1, d1] = mids[a + 1], f = j - a, side = buzz ? (lane - 1.5) * 0.22 : r * 0.8, [, , nx, ny] = wallAt(u); const d = lerp(d0, d1, f); pulses.at(i, lerp(x0, x1, f) + nx * d * side, lerp(y0, y1, f) + ny * d * side, -0.12, buzz ? 1 : 0.7); } pulses.done();
      waves.forEach((m, i) => { const u = ((buzz ? beat * 0.5 : t * 0.9) + i / 4) % 1; m.position.set(0.95, 0.55, -0.2); m.scale.setScalar(0.5 + 2.2 * u); m.material.opacity = (buzz ? 0.8 : 0.35) * (1 - u); });
      if ((clock -= dt) < 0) { clock = 0.12; const scaled = F.map((f) => (f * p.tract) / 17.5); s.read('a', `${fmt(F[0])} hertz`); s.read('b', `${fmt(F[1])} hertz`); s.read('c', buzz ? `${fmt(p.pitch)} times a second` : 'not at all, only air hisses'); s.read('d', HEARD[nearest(scaled)][2]); }
    },
    chart(ctx, w, h, c) {
      const X = 46, top = 14, bot = -36, m = plot(ctx, { x: X, y: 12, w: w - X - 18, h: h - 40, c, grid: 2, xmin: 0, xmax: 4000, ymin: bot, ymax: top, series: [{ data: env.map(([f, v]) => [f, clamp(v, bot, top)]), color: c.muted, width: 1.6, dash: p.source === 'buzz' ? [4, 4] : [] }] }), lo = m.my(bot);
      if (p.source === 'buzz') { ctx.strokeStyle = c.accent; ctx.lineWidth = Math.max(2, w / 330); for (let f = p.pitch; f < 4000; f += p.pitch) { const v = clamp(level(f), bot, top); ctx.beginPath(); ctx.moveTo(m.mx(f), lo); ctx.lineTo(m.mx(f), m.my(v)); ctx.stroke(); } } else { ctx.fillStyle = c.accent; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(m.mx(50), lo); for (const [f, v] of env) ctx.lineTo(m.mx(f), m.my(clamp(v, bot, top))); ctx.lineTo(m.mx(4000), lo); ctx.fill(); ctx.globalAlpha = 1; }
      F.slice(0, 2).forEach((f, i) => { const y = m.my(clamp(level(f), bot, top)); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(f), y, 4.5, 0, TAU); ctx.fill(); label(ctx, i ? 'second' : 'first', Math.min(m.mx(f) - 4, w - 62), y - 9, { color: c.hot, size: 12 }); }); label(ctx, 'loud', X - 6, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'soft', X - 6, lo, { color: c.muted, size: 11, align: 'right' }); for (const v of [1000, 2000, 3000]) label(ctx, fmt(v), m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'hertz' : '4000 hertz', w - 18, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
