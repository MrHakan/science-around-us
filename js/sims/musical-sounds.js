// What strings, pipes and drums can do. A plucked guitar string (sum of its patterns, f = √(T/µ) / 2L, frets at
// L · 2^(−n/12)), the air in a flute (f = n · c / 2L), a guitar and a flute on the same note, and a drum skin whose
// patterns are Bessel functions. Everything is slowed down; “Hear …” plays the computed mix of overtones.
import { fmt, clamp } from '../kit.js';
import { table } from '../sim/props.js';

const PI = Math.PI, TAU = PI * 2, L0 = 0.65, U = 10; // guitar: 1 unit = 10 cm
const STRING = { low: { label: 'Thick (low E)', mu: 0.0061, r: 0.026 }, high: { label: 'Thin (high E)', mu: 0.000381, r: 0.014 } };
const FLUTE = 0.584, STEPS = [0, 2, 4, 5, 7, 9, 11], SOUND = 343; // a wooden flute with six holes: lowest note D
const DRUM = { a: { label: 'One hump', m: 0, j: 2.4048 }, b: { label: 'Two halves', m: 1, j: 3.8317 }, c: { label: 'Four quarters', m: 2, j: 5.1356 }, d: { label: 'Ring and middle', m: 0, j: 5.5201 }, e: { label: 'Six slices', m: 3, j: 6.3802 } };
const NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
const noteOf = (f) => { const k = Math.round(69 + 12 * Math.log2(f / 440)); return NAMES[((k % 12) + 12) % 12]; };
/** Strength of overtone n for a string plucked at the share q of its length: the pull on the bridge goes as sin(nπq) / n. */
const plucked = (n, q) => Math.abs(Math.sin(n * PI * q)) / n;
const FLUTE_MIX = [1, 0.52, 0.2, 0.09, 0.045, 0.02, 0.012, 0.008]; // typical of a softly blown flute
const bessel = (m, x) => { let s = 0; for (let i = 0; i < 48; i++) { const a = ((i + 0.5) / 48) * PI; s += Math.cos(m * a - x * Math.sin(a)); } return s / 48; };

export default {
  id: 'musical-sounds',
  label: 'A guitar with one string swinging widely, and above it the simple patterns that make up its movement',
  shadow: 7,
  views: {
    home: { from: [0.5, 3.6, 13.8], at: [-0.3, 2.72, 0] },
    frets: { from: [-2.3, 2.9, 7.4], at: [-1.75, 1.9, 0] },
    bridge: { from: [2.2, 3.2, 8.2], at: [1.5, 1.8, 0] },
    pipe: { from: [0.8, 3.6, 10.6], at: [0, 1.75, 0] },
    mouth: { from: [-2.6, 2.9, 5.4], at: [-2.2, 1.75, 0] },
    both: { from: [0.6, 4.3, 11.8], at: [-0.1, 1.6, 0] },
    drum: { from: [1, 5.6, 8.6], at: [0, 1.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'string', options: [{ value: 'string', label: 'Guitar string', view: 'home' }, { value: 'pipe', label: 'Flute' }, { value: 'both', label: 'Same note, two instruments' }, { value: 'drum', label: 'Drum' }] },
    fret: { label: 'Press the string at fret', min: 0, max: 12, step: 1, value: 0, format: (v) => (v ? String(v) : 'none'), when: (p) => p.mode === 'string' },
    pull: { label: 'Tension', min: 40, max: 100, step: 1, value: 70, unit: 'N', when: (p) => p.mode === 'string' },
    kind: { label: 'String', value: 'low', options: Object.entries(STRING).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'string' },
    place: { label: 'Pluck it at', min: 0.05, max: 0.5, step: 0.01, value: 0.22, format: (v) => (v > 0.495 ? 'the middle' : `${Math.round(v * 100)} % from the bridge`), when: (p) => p.mode === 'string' },
    holes: { label: 'Open holes', min: 0, max: 6, step: 1, value: 0, when: (p) => p.mode === 'pipe' },
    blow: { label: 'Blow', value: 1, options: [{ value: 1, label: 'Gently' }, { value: 2, label: 'Harder' }, { value: 3, label: 'Very hard' }], when: (p) => p.mode === 'pipe' },
    stop: { label: 'Close the far end', value: false, when: (p) => p.mode === 'pipe' },
    over: { label: 'Overtones', min: 0, max: 100, step: 5, value: 100, unit: '%', when: (p) => p.mode === 'both' },
    shape: { label: 'Pattern', value: 'c', options: Object.entries(DRUM).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'drum' },
    sand: { label: 'Sand on the skin', value: true, when: (p) => p.mode === 'drum' },
  },
  actions: { pluck: { label: 'Pluck the string', primary: true }, guitar: 'Hear the guitar', flute: 'Hear the flute', scatter: 'Scatter the sand', reset: 'Reset' },
  readouts: { a: 'Pitch', b: 'Note', c: 'Part that swings', d: 'Overtones', e: 'What happens' },
  notes: {
    string: { title: 'The string', text: 'Drawn swinging much wider and slower than it does. A low E swings 82 times a second.' },
    patterns: { title: 'Its patterns', text: 'Only shapes that stand still at both ends can last: one bow, two bows, three bows. The string does all of them at once.' },
    capo: { title: 'Shorter string', text: 'Pressed against a fret, only the part from here to the bridge can swing.' },
    air: { title: 'Air in the pipe', text: 'The air swings along the pipe, most at the open ends. Blue is where it is squeezed right now.' },
    hole: { title: 'Open hole', text: 'Here the pipe ends as far as the sound can tell. Fewer closed holes mean a shorter pipe.' },
    bars: { title: 'The recipe', text: 'The first bar is the note itself. The others are its overtones, two, three, four times as fast.' },
    skin: { title: 'Drum skin', text: 'It is fixed all round the edge. Red goes up while blue goes down.' },
    grains: { title: 'Sand', text: 'It is thrown about where the skin moves and comes to rest where the skin stands still.' },
  },
  anchors: ['node', 'plectrum', 'bridgeEnd', 'jet', 'farEnd', 'guitarBars', 'fluteBars', 'guitarWave', 'fluteWave'],
  chart: { height: 150, label: 'Strength of each overtone against its pitch, or the shape of two sound waves' },

  build(s) {
    const { p } = s, scenes = { string: stringScene(s), pipe: pipeScene(s), both: bothScene(s), drum: drumScene(s) };
    s.ground(-0.18);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); }, speaker = voice();
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); scenes[v].refresh(); },
        fret: redo('string'), pull: redo('string'), kind: redo('string'), place: redo('string'), holes: redo('pipe'), blow: redo('pipe'), stop: redo('pipe'), over: redo('both'), shape: redo('drum'), sand: redo('drum'),
      },
      act: {
        pluck() { if (p.mode !== 'both') s.set('mode', 'string'); scenes[p.mode].pluck(); },
        guitar() { const m = p.mode === 'both' ? { f: 440, mix: scenes.both.mix('guitar') } : scenes.string.sound(); if (p.mode === 'both' || p.mode === 'string') scenes[p.mode].pluck(); speaker.play(m.f, m.mix, true); },
        flute() { const m = p.mode === 'pipe' ? scenes.pipe.sound() : { f: 440, mix: scenes.both.mix('flute') }; speaker.play(m.f, m.mix, false); },
        scatter() { s.set('mode', 'drum'); scenes.drum.scatter(); },
        reset() { const back = { string: { fret: 0, pull: 70, kind: 'low', place: 0.22 }, pipe: { holes: 0, blow: 1, stop: false }, both: { over: 100 }, drum: { shape: 'c', sand: true } }[p.mode]; for (const [k, v] of Object.entries(back)) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
      dispose() { speaker.close(); },
    };
  },
};

/** Plays a note as a sum of overtones. The sound system starts only when a reader presses a button. */
function voice() {
  let ctx = null;
  return {
    play(f, mix, fades) {
      const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound) return;
      ctx ??= new Sound(); ctx.resume?.(); const now = ctx.currentTime, all = ctx.createGain(), sum = mix.reduce((a, b) => a + b, 0) || 1; all.gain.value = 0.22; all.connect(ctx.destination);
      mix.forEach((v, i) => {
        if (v < 0.004 || f * (i + 1) > 12000) return; const o = ctx.createOscillator(), g = ctx.createGain(), top = v / sum, end = now + 2.2; o.frequency.value = f * (i + 1); g.gain.setValueAtTime(0, now);
        if (fades) { g.gain.linearRampToValueAtTime(top, now + 0.006); g.gain.exponentialRampToValueAtTime(top * 0.002 + 1e-5, now + Math.max(0.5, 2.1 / (1 + i * 0.35))); } else { g.gain.linearRampToValueAtTime(top, now + 0.12); g.gain.setValueAtTime(top, end - 0.25); g.gain.linearRampToValueAtTime(0, end); }
        o.connect(g).connect(all); o.start(now); o.stop(end);
      });
    },
    close() { ctx?.close?.(); ctx = null; },
  };
}

// ---------- shared pieces ----------

/** Joins the parts of a group that never move: one mesh per material. */
function bake(s, g) {
  const lots = new Map(), { THREE } = s;
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const q = o.geometry.clone().applyMatrix4(o.matrixWorld), key = `${o.material.uuid}${o.castShadow}`;
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    if (!lots.has(key)) lots.set(key, { m: o, list: [] });
    lots.get(key).list.push(q.index ? q.toNonIndexed() : q);
  });
  const out = s.group();
  for (const { m, list } of lots.values()) { const q = new THREE.Mesh(THREE.mergeGeometries(list), m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; out.add(q); }
  return out;
}
const scene = (s) => { const root = s.add(s.group()); root.visible = false; return { root, tag: (text, at, o) => s.label(text, () => root.visible && at(), o), pin: (name, at) => s.anchor(name, () => root.visible && at()) }; };
const cord = (s, root, max, name, r, o = {}) => { const q = s.rope(max, name, { r, ...o }); root.add(q.bodies.mesh, q.joints.mesh); return q; };
const dots = (s, root, n, name, r, o = {}) => { const m = s.many(new s.THREE.SphereGeometry(r, 12, 8), n, name, { cast: false, ...o }); root.add(m.mesh); return m; };
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
const trace = (ctx, pts, col, width = 2.4) => { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };
/** Bars for the overtones of a note on a scale of pitch. */
function spectrum(ctx, w, h, c, f, mix, top) {
  const X = (q) => 22 + (q / top) * (w - 40), Y = (v) => h - 26 - v * (h - 52), max = Math.max(...mix), step = top > 4000 ? 1000 : top > 1500 ? 500 : 200, marks = []; for (let q = step; q < top; q += step) marks.push([X(q), q]);
  axes(ctx, c, X(0), Y(1.05), X(top), Y(0), 'strength of each overtone', 'pitch (Hz)', marks); const bw = Math.min(18, Math.max(4, ((w - 40) * f) / top * 0.4));
  mix.forEach((v, i) => { const x = X(f * (i + 1)); if (x > w - 18) return; ctx.fillStyle = i ? c.accent : c.hot; const q = Math.max(0.006, v / max); ctx.fillRect(x - bw / 2, Y(q), bw, Y(0) - Y(q)); });
}

const BODY = [[-0.65, 0], [-0.63, 0.75], [-0.3, 1.28], [0.25, 1.4], [0.8, 1.24], [1.25, 1.17], [1.75, 1.35], [2.4, 1.72], [3.1, 1.85], [3.75, 1.55], [4.15, 0.85], [4.25, 0]];
const NUT = -3.9, BRIDGE = NUT + L0 * U;
const fretAt = (n) => NUT + L0 * U * (1 - 2 ** (-n / 12));
/** Classical guitar lying along x, its front towards +z, strings at y = ±0.2; 1 unit = 10 cm. */
function guitar(s) {
  const { THREE } = s, g = s.group(), half = new THREE.CatmullRomCurve3(BODY.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(s.low ? 26 : 60), edge = [...half.map((q) => [q.x, Math.max(0, q.y)]), ...half.slice(1, -1).reverse().map((q) => [q.x, -q.y])];
  const grow = (k) => edge.map(([x, y]) => [1.8 + (x - 1.8) * k, y * k]);
  g.add(s.extrude(edge, 0.82, 'darkwood', { bevel: 0.05, at: [0, 0, -0.5] }), s.extrude(grow(1.012), 0.06, '#d8a869', { tex: 'wood', texSize: 3, rough: 0.42, bevel: 0.025, at: [0, 0, 0] }), s.extrude(grow(1.022), 0.045, 'bone', { bevel: 0.015, at: [0, 0, -0.045] }));
  g.add(s.cyl(0.43, 0.02, 'black', { r: 0, rot: [PI / 2, 0, 0], at: [0.85, 0, 0.055] })); for (const [r, c, q] of [[0.47, 'darkwood', 0.03], [0.55, 'accent', 0.02], [0.61, 'bone', 0.014], [0.65, 'darkwood', 0.018]]) g.add(s.ring(r, q, c, { at: [0.85, 0, 0.058] }));
  g.add(s.box(0.24, 1.55, 0.1, 'darkwood', { r: 0.03, at: [BRIDGE + 0.09, 0, 0.1] }), s.box(0.05, 0.75, 0.08, 'bone', { r: 0.015, at: [BRIDGE, 0, 0.17] }));
  // Neck, fingerboard with frets, head with its six pegs.
  g.add(s.loft([{ at: [-4, 0, -0.1], r: [0.25, 0.15] }, { at: [-2.2, 0, -0.1], r: [0.27, 0.17] }, { at: [-0.75, 0, -0.13], r: [0.29, 0.22] }, { at: [-0.45, 0, -0.3], r: [0.33, 0.45] }], 'darkwood', { seg: 24 }), s.box(3.9, 0.56, 0.09, '#3b2a22', { at: [NUT + 1.95, 0, 0.06], rough: 0.5 }), s.box(1.1, 0.6, 0.075, '#3b2a22', { at: [NUT + 4.35, 0, 0.065], rough: 0.5 }), s.box(0.055, 0.54, 0.09, 'bone', { r: 0.01, at: [NUT, 0, 0.1] }));
  for (let i = 1; i <= 19; i++) g.add(s.cyl(0.013, 0.555, 'zinc', { seg: 8, at: [fretAt(i), 0, 0.108] })); for (const i of [5, 7, 9]) g.add(s.cyl(0.035, 0.008, 'bone', { rot: [PI / 2, 0, 0], at: [(fretAt(i) + fretAt(i - 1)) / 2, 0, 0.107], seg: 14 }));
  const head = s.group(s.extrude([[0, -0.26], [0, 0.26], [-0.35, 0.36], [-1.6, 0.42], [-1.72, 0.2], [-1.78, 0], [-1.72, -0.2], [-1.6, -0.42], [-0.35, -0.36]], 0.16, 'darkwood', { bevel: 0.02 })); head.position.set(NUT - 0.03, 0, 0); head.rotation.y = 0.2; g.add(head);
  for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { head.add(s.cyl(0.05, 0.62, 'bone', { at: [-0.5 - i * 0.45, k * 0.2, 0.02], seg: 14 }), s.box(0.17, 0.2, 0.07, 'bone', { r: 0.03, at: [-0.5 - i * 0.45, k * 0.62, 0.0] })); }
  return bake(s, g);
}
const stringY = (i) => -0.2 + i * 0.08; // i = 0: the lowest string, nearest to the reader

// ---------- 1. a guitar string ----------

function stringScene(s) {
  const { p } = s, { root, tag, pin } = scene(s), Y = 1.28, TILT = -0.22, N = 22, M = 72, ROWS = 5, RY = (k) => 3.72 + k * 0.43, rowZ = -1.1;
  root.add(table(s, { w: 11.6, d: 4.4, h: 0.18, name: 'planks' }));
  const lie = s.group(); lie.position.set(0, Y + 0.65, 0.2); lie.rotation.x = TILT; root.add(lie); lie.add(guitar(s));
  const still = s.group(); for (const x of [-2.9, 0.2, 3.2]) still.add(s.box(0.24, x < 0 ? 1.55 : 0.16, 1.1, 'wood', { at: [x, x < 0 ? 0.78 : 0.08, -0.1] })); still.add(s.box(5.6, 0.14, 0.9, 'wood', { at: [1.7, 0.07, 0.25] }));
  // Board behind the guitar for the separate patterns.
  still.add(s.box(7.1, 2.35, 0.12, 'night', { r: 0.05, at: [-0.65, 4.58, rowZ - 0.12] }), s.box(0.16, 3.6, 0.16, 'iron', { at: [-3.4, 1.8, rowZ - 0.12] }), s.box(0.16, 3.6, 0.16, 'iron', { at: [2.1, 1.8, rowZ - 0.12] })); root.add(bake(s, still));
  const live = cord(s, lie, M, '#e8402a', 0.03, { plain: true }), rest = cord(s, lie, 1, 'gold', 0.02); for (let i = 1; i < 6; i++) { const q = cord(s, lie, 1, i < 3 ? 'gold' : 'bone', 0.018 - i * 0.002); q.set([[NUT - 0.5, stringY(i) * 0.9, 0.13], [BRIDGE, stringY(i), 0.2]]); }
  const capo = s.group(s.capsule(0.1, 0.56, 'accent', { at: [0, 0, 0.26] }), s.box(0.12, 0.12, 0.7, 'accent', { r: 0.04, at: [0, 0.38, -0.05] }), s.box(0.12, 0.8, 0.1, 'accent', { r: 0.04, at: [0, 0, -0.38] })); lie.add(capo);
  const pick = s.extrude([[0, -0.17], [0.13, 0.05], [0.09, 0.13], [0, 0.155], [-0.09, 0.13], [-0.13, 0.05]], 0.03, 'red', { bevel: 0.015 }); lie.add(pick);
  const rows = Array.from({ length: ROWS }, () => cord(s, root, 40, 'sky', 0.026, { plain: true, cast: false })), knots = dots(s, root, 24, 'warn', 0.055, { plain: true }); tag('the note itself', () => [2.95, RY(0), rowZ], { side: 'right', plain: true }); tag('5 × as fast', () => [2.95, RY(4), rowZ], { side: 'right', plain: true });
  let f = 82, len = L0, a = [], age = 0, clock = 0, x0 = NUT; const SHOW = 0.75;
  pin('string', () => lie.localToWorld(new s.THREE.Vector3((x0 + BRIDGE) / 2 + 0.6, stringY(0) - 0.05, 0.2))); pin('patterns', () => [-3.9, RY(3), rowZ + 0.1]); pin('capo', () => p.fret > 0 && lie.localToWorld(new s.THREE.Vector3(x0 - 0.12, 0.2, 0.36))); pin('node', () => [x0 + (BRIDGE - x0) / 2, RY(1), rowZ + 0.05]); pin('plectrum', () => lie.localToWorld(new s.THREE.Vector3(BRIDGE - p.place * len * U, stringY(0) - 0.35, 0.3))); pin('bridgeEnd', () => lie.localToWorld(new s.THREE.Vector3(BRIDGE + 0.05, 0.5, 0.25)));
  const shape = () => { const q = p.place; a = Array.from({ length: N }, (_, i) => { const n = i + 1; return Math.sin(n * PI * q) / (n * n * PI * PI * q * (1 - q)); }); };
  return {
    root, start() { age = 0; }, pluck() { age = 0; }, sound: () => ({ f, mix: Array.from({ length: 16 }, (_, i) => plucked(i + 1, p.place)) }),
    refresh() { x0 = fretAt(p.fret); len = L0 * 2 ** (-p.fret / 12); f = Math.sqrt(p.pull / STRING[p.kind].mu) / (2 * len); shape(); age = 0; capo.visible = p.fret > 0; capo.position.x = x0 - 0.14; pick.position.set(BRIDGE - p.place * len * U, stringY(0) - 0.32, 0.3); rest.set([[NUT - 0.5, stringY(0) * 0.9, 0.13], [x0, stringY(0), 0.17]]); },
    update(dt) {
      age += dt; if (age > 9) age = 0; // plucked again before it has died away
      const w = TAU * SHOW * (0.75 + 0.25 * (f / 160) ** 0.5), size = 0.82, fade = (n) => Math.exp(-age * (0.035 + 0.016 * n)), pts = [], away = Math.min(1, age * 3);
      for (let i = 0; i <= M; i++) { const u = i / M; let y = 0; for (let n = 1; n <= N; n++) y += a[n - 1] * Math.sin(n * PI * u) * Math.cos(n * w * age) * fade(n); pts.push([BRIDGE - u * (BRIDGE - x0), stringY(0) - y * size, 0.2 + 0.02 * Math.abs(y)]); } live.set(pts, STRING[p.kind].r + 0.012);
      pick.position.y = stringY(0) - 0.32 - away * 0.35 + (age < 0.15 ? 0.1 : 0); pick.rotation.z = away * 0.3;
      let q = 0; const max = Math.max(...a.slice(0, ROWS).map(Math.abs)); for (let k = 0; k < ROWS; k++) { const n = k + 1, amp = (Math.sign(a[k]) * (Math.abs(a[k]) / max) ** 0.5) * 0.2 * fade(n) * Math.cos(n * w * age), line = []; for (let i = 0; i <= 40; i++) line.push([BRIDGE - (i / 40) * (BRIDGE - x0), RY(k) - Math.sin((n * PI * i) / 40) * amp, rowZ]); rows[k].set(line); for (let j = 0; j <= n; j++) knots.at(q++, BRIDGE - (j / n) * (BRIDGE - x0), RY(k), rowZ); } while (q < 24) knots.hide(q++); knots.done();
      if ((clock += dt) < 0.12) return; clock = 0; const miss = [2, 3, 4, 5, 6, 7, 8].find((n) => plucked(n, p.place) * n < 0.06);
      s.read('a', `${fmt(f, f < 100 ? 1 : 0)} Hz (swings per second)`); s.read('b', noteOf(f)); s.read('c', `${fmt(len * 100, 1)} cm of 65 cm`); s.read('d', miss ? `every ${['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][miss - 2]} one is missing` : 'all are there'); s.read('e', p.fret === 12 ? 'Half the length: one octave higher' : p.fret ? 'Shorter string, higher note' : p.kind !== 'low' ? 'A lighter string swings faster' : p.pull > 75 ? 'A tighter string swings faster' : p.pull < 65 ? 'A slacker string swings more slowly' : 'The open string');
    },
    chart(ctx, w, h, c) { spectrum(ctx, w, h, c, f, Array.from({ length: 16 }, (_, i) => plucked(i + 1, p.place)), p.kind === 'low' ? 2200 : 6000); },
  };
}

// ---------- 2. the air in a flute ----------

function pipeScene(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), Y = 1.75, X0 = -3, LEN = FLUTE * U, R = 0.42; // drawn five times too thick
  root.add(table(s, { w: 10.4, d: 4, h: 0.18, name: 'planks' }));
  const place = (k) => X0 + (SOUND / (2 * (SOUND / (2 * FLUTE)) * 2 ** (STEPS[k] / 12))) * U; // where the pipe ends for the sound when k holes are open
  const still = s.group(); const tube = (x, len, r, name, o) => { const g = s.group(s.cyl(r, len, name, { arc: PI * 1.12, open: true, side: 'double', rot: [0, PI / 2 - 0.19, 0], ...o })); g.rotation.z = PI / 2; const t = s.group(g); t.rotation.x = -0.42; t.position.set(x + len / 2, Y, 0); return t; };
  still.add(tube(X0 - 1.15, LEN + 1.15, R, 'darkwood', { tex: 'darkwood' }), tube(X0 - 1.15, LEN + 1.15, R + 0.09, 'darkwood', { tex: 'darkwood' })); for (const x of [X0 - 1.15, X0 + 0.7, X0 + LEN - 0.14]) still.add(tube(x, 0.14, R + 0.13, 'gold'));
  still.add(s.cyl(R, 0.55, 'bone', { r: 0, rot: [0, 0, PI / 2], at: [X0 - 0.75, Y, 0] })); for (const x of [-2.3, 2]) still.add(s.box(0.24, Y - 0.62, 0.7, 'wood', { at: [x, (Y - 0.62) / 2, -0.15] }), s.extrude([[-0.42, 0], [0.42, 0], [0.42, 0.42], [0.3, 0.3], [0, 0.18], [-0.3, 0.3], [-0.42, 0.42]], 0.24, 'wood', { rot: [0, PI / 2, 0], at: [x, Y - 0.72, -0.1] })); root.add(bake(s, still));
  // Mouth hole with its raised rim, six finger holes with leather pads.
  root.add(s.ring(0.2, 0.06, 'gold', { rot: [PI / 2, 0, 0], at: [X0, Y + R + 0.12, 0], seg: 30 }), s.cyl(0.17, 0.03, 'black', { at: [X0, Y + R + 0.12, 0], cast: false }));
  const pads = [1, 2, 3, 4, 5, 6].map((k) => { const x = place(k); root.add(s.ring(0.14, 0.025, 'gold', { rot: [PI / 2, 0, 0], at: [x, Y + R + 0.1, 0], seg: 26 }), s.cyl(0.13, 0.03, 'black', { at: [x, Y + R + 0.095, 0], cast: false })); const g = s.group(s.sculpt([{ ball: [0, 0.1, 0], r: [0.16, 0.12, 0.18] }, { limb: [[0, 0.13, -0.03], [0, 0.34, -0.42]], r: [0.14, 0.15] }, { limb: [[0, 0.34, -0.42], [0, 0.2, -0.95]], r: [0.15, 0.16] }], 'skin', { cell: 0.035, melt: 0.09 }), s.ball(1, '#f4d2c2', { rough: 0.25, at: [0, 0.215, 0.05], rot: [0.45, 0, 0] })); g.children[1].scale.set(0.085, 0.02, 0.1); g.position.set(x, Y + R + 0.15, 0); root.add(g); return g; });
  const plug = s.cyl(R - 0.01, 0.24, 'red', { rot: [0, 0, PI / 2], at: [X0 + LEN - 0.1, Y, 0] }); root.add(plug);
  const N = s.low ? 420 : 1000, air = s.many(new THREE.SphereGeometry(0.034, 7, 5), N, 'muted', { cast: false }); root.add(air.mesh); const rand = s.rng(3), A = Array.from({ length: N }, () => { const r = Math.sqrt(rand()) * (R - 0.05), a = rand() * TAU; return { u: rand(), y: Math.cos(a) * r, z: Math.sin(a) * r }; });
  const jet = dots(s, root, 15, 'physics', 0.045), wave = cord(s, root, 60, 'accent', 0.03, { cast: false }), base = cord(s, root, 1, 'faint', 0.01, { cast: false }), knots = dots(s, root, 6, 'warn', 0.075, { plain: true }), WY = Y + 1.75;
  let end = 0, f = 0, n = 1, ph = 0, clock = 0; const lo = s.tone('#e9c9a0'), hi = s.tone('accent'), mid = s.tone('faint'), mix = new THREE.Color();
  pin('air', () => [X0 + (end - X0) * 0.5, Y + 0.05, 0.4]); pin('hole', () => (p.holes ? [place(p.holes), Y + R + 0.15, 0.1] : [place(1), Y + R + 0.3, 0.1])); pin('jet', () => [X0 - 0.35, Y + R + 0.45, 0.1]); pin('farEnd', () => [X0 + LEN, Y + 0.1, 0.35]);
  tag('breath', () => [X0 - 0.75, Y + R + 0.75, 0.1], { side: 'left', tone: 'physics' }); tag('pressure in the pipe', () => [X0 + 0.1, WY + 0.55, 0], { side: 'top', tone: 'accent' });
  return {
    root, refresh() {
      const closed = p.stop && p.holes === 0; end = place(p.holes); n = closed ? 2 * p.blow - 1 : p.blow; f = closed ? (n * SOUND) / (4 * FLUTE) : (n * SOUND) / (2 * ((end - X0) / U)); plug.visible = p.stop;
      pads.forEach((g, i) => { const open = i + 1 <= p.holes; g.position.y = Y + R + 0.15 + (open ? 0.42 : 0); g.position.z = open ? -0.2 : 0; }); base.set([[X0, WY, 0], [end, WY, 0]]);
      const k = closed ? Array.from({ length: (n + 1) / 2 }, (_, i) => (2 * i) / n) : Array.from({ length: n + 1 }, (_, i) => i / n); for (let i = 0; i < 6; i++) if (i < k.length && k[i] <= 1.001) knots.at(i, X0 + k[i] * (end - X0), WY, 0); else knots.hide(i); knots.done();
    },
    sound: () => ({ f, mix: p.stop && p.holes === 0 ? [1, 0.02, 0.35, 0.02, 0.12, 0.01, 0.05] : FLUTE_MIX }),
    update(dt) {
      ph += dt * TAU * 0.55 * (0.7 + 0.3 * (f / 294)); const closed = p.stop && p.holes === 0, k = closed ? (n * PI) / 2 : n * PI, S = Math.sin(ph), C = Math.cos(ph), amp = 0.3 / (0.6 + 0.4 * n);
      for (let i = 0; i < N; i++) { const a = A[i], x = X0 + a.u * LEN, v = (x - X0) / (end - X0), inside = v <= 1, fade = inside ? 1 : Math.exp(-(x - end) * 3), dx = Math.cos(k * Math.min(v, 1)) * amp * S * fade, press = inside ? Math.sin(k * v) * S : 0; air.at(i, x + dx, Y + a.y, a.z, 1 + 0.35 * Math.max(0, press)); air.tint(i, press > 0 ? mix.copy(mid).lerp(hi, press) : mix.copy(mid).lerp(lo, -press)); } air.done();
      const pts = []; for (let i = 0; i <= 60; i++) { const v = i / 60; pts.push([X0 + v * (end - X0), WY + Math.sin(k * v) * S * 0.42, 0]); } wave.set(pts);
      // The breath strikes the far edge of the mouth hole and slips in and out by turns.
      for (let i = 0; i < 15; i++) { const u = (i / 15 + ph * 0.32 * p.blow * 0.5) % 1, dip = C > 0 ? -1 : 1; jet.at(i, X0 - 0.75 + u * 1.15, Y + R + 0.62 - u * 0.42 + (u > 0.62 ? dip * (u - 0.62) * 0.55 : 0), 0.02 * Math.sin(i * 7)); } jet.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${fmt(f, 0)} Hz (swings per second)`); s.read('b', noteOf(f)); s.read('c', `${fmt((end - X0) * 10, 1)} cm of air`); s.read('d', closed ? 'only 3, 5, 7 times as fast' : '2, 3, 4 times as fast'); s.read('e', closed ? (n > 1 ? `Shut and blown harder: ${n} times its lowest note` : 'One end shut: an octave lower') : p.blow > 1 ? `Blown harder: it jumps to pattern ${p.blow}` : p.holes ? 'Shorter pipe, higher note' : 'All holes closed: the lowest note');
    },
    chart(ctx, w, h, c) { spectrum(ctx, w, h, c, f, this.sound().mix, 2200); },
  };
}

// ---------- 3. the same note on two instruments ----------

function bothScene(s) {
  const { p } = s, { root, tag, pin } = scene(s), B = 8, half = 3.75, WZ = 1.75;
  root.add(table(s, { w: 11.6, d: 5.4, h: 0.18, name: 'planks' }));
  const gt = guitar(s); gt.scale.setScalar(0.4); gt.rotation.z = -PI / 2 + 0.06; gt.position.set(-4.75, 2.05, -1.5); root.add(gt); root.add(s.box(1.5, 0.3, 0.9, 'darkwood', { at: [-4.75, 0.15, -1.5] }));
  const still = s.group(); // the flute, standing on a peg
  still.add(s.lathe([[0.11, 0], [0.13, 0.05], [0.13, 1.1], [0.15, 1.12], [0.15, 1.2], [0.13, 1.22], [0.12, 2.6], [0.14, 2.62], [0.14, 2.7], [0.12, 2.72], [0.115, 3.35], [0.06, 3.4], [0, 3.4]], 'darkwood', { tex: 'darkwood' }), s.cyl(0.42, 0.14, 'iron', { at: [0, 0.0, 0] })); for (let i = 0; i < 6; i++) still.add(s.cyl(0.035, 0.03, 'black', { rot: [PI / 2, 0, 0], at: [0, 0.45 + i * 0.27, 0.125] })); still.add(s.cyl(0.05, 0.03, 'black', { rot: [PI / 2, 0, 0], at: [0, 2.9, 0.118] })); const fl = bake(s, still); fl.position.set(4.55, 0.08, -1.55); root.add(fl);
  const bars = ['guitar', 'flute'].map((who, k) => { const list = []; for (let i = 0; i < B; i++) { const m = s.box(0.3, 1, 0.42, k ? 'accent' : 'orange', { r: 0.04, at: [(k ? 0.75 : -half + 0.6) + i * 0.43, 0.5, -0.75] }); root.add(m); list.push(m); } root.add(s.box(3.55, 0.06, 0.62, 'white', { at: [(k ? 0.75 : -half + 0.6) + 3.5 * 0.43, 0.03, -0.75] })); return list; });
  const lines = [0, 1].map((k) => cord(s, root, 110, k ? 'accent' : 'orange', 0.032)); const backs = s.group(); for (const k of [0, 1]) backs.add(s.box(3.9, 0.05, 0.9, 'night', { r: 0.02, at: [k ? 2.25 : -2.2, 0.03, WZ] })); root.add(bake(s, backs));
  let age = 0, first = 0, ph = 0, clock = 0; const mixOf = (who) => Array.from({ length: B }, (_, i) => (who === 'flute' ? FLUTE_MIX[i] : plucked(i + 1, 0.16) / plucked(1, 0.16)) * (i ? p.over / 100 : 1));
  pin('bars', () => [-half + 1.05, bars[0][1].scale.y + 0.05, -0.55]); pin('guitarBars', () => [-half + 1.9, bars[0][3].scale.y + 0.05, -0.55]); pin('fluteBars', () => [0.75 + 0.43 * 3, bars[1][3].scale.y + 0.05, -0.55]); pin('guitarWave', () => [-2.4, 0.3, WZ]); pin('fluteWave', () => [2.3, 0.3, WZ]);
  tag('guitar', () => [-half + 1.9, 2.3, -0.75], { side: 'top', tone: 'warn' }); tag('flute', () => [2.25, 2.3, -0.75], { side: 'top', tone: 'accent' });
  const sum = (mix, x) => mix.reduce((a, v, i) => a + v * Math.sin(x * (i + 1) + i * 0.5), 0);
  return {
    root, mix: mixOf, start() { age = first = 0; }, refresh() {}, pluck() { age = first = 0; },
    update(dt) {
      age += dt; first += dt; if (age > 7) age = 0; ph += dt * 2.6; // the guitar is plucked again and again, the flute is blown all the time
      ['guitar', 'flute'].forEach((who, k) => { const mix = mixOf(who);  mix.forEach((v, i) => { const q = k ? v * Math.min(1, first * 1.6) : v * Math.exp(-age * (0.1 + 0.05 * i)), m = bars[k][i], h = Math.max(0.02, q * 1.9); m.scale.y += (h - m.scale.y) * Math.min(1, dt * 14); m.position.y = 0.06 + m.scale.y / 2; mix[i] = q; });
        const pts = []; for (let i = 0; i <= 110; i++) { const u = i / 110; pts.push([(k ? 0.4 : -4.05) + u * 3.7, 0.55 + sum(mix, u * TAU * 3 - ph) * 0.24, WZ]); } lines[k].set(pts); });
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', '440 Hz on both'); s.read('b', 'A, the note for tuning'); s.read('c', 'string 49 cm, pipe 39 cm'); s.read('d', p.over ? 'different mixtures' : 'switched off'); s.read('e', p.over < 5 ? 'Without overtones the waves look alike' : age < 1 ? 'Guitar: sudden start · flute: soft start' : 'The guitar fades, the flute goes on');
    },
    chart(ctx, w, h, c) {
      ctx.font = `12px ${c.sans}`; const g = mixOf('guitar'), f = mixOf('flute'), draw = (mix, y, col, name) => { const pts = [], top = Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(sum(mix, (i / 60) * TAU)))); for (let i = 0; i <= 300; i++) pts.push([70 + (i / 300) * (w - 84), y - (sum(mix, (i / 300) * TAU * 4) / top) * h * 0.17]); trace(ctx, pts, col); ctx.fillStyle = col; ctx.fillText(name, 8, y + 4); };
      draw(g, h * 0.27, c.warn, 'guitar'); draw(f, h * 0.68, c.accent, 'flute'); ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText('four swings of the note, about 9 thousandths of a second', w - 14, h - 6); ctx.textAlign = 'left';
    },
  };
}

// ---------- 4. a drum skin ----------

function drumScene(s) {
  const { p, THREE } = s, { root, pin, tag } = scene(s), R = 2.1, H = 1.75, NR = s.low ? 16 : 28, NA = s.low ? 40 : 72;
  root.add(s.box(8.6, 0.18, 6, 'planks', { at: [0, -0.09, 0], r: 0.04 }));
  const still = s.group(s.lathe([[R - 0.03, 0.1], [R + 0.05, 0.12], [R + 0.1, 0.9], [R + 0.05, H - 0.12], [R - 0.03, H - 0.1]], 'red', { rough: 0.3, seg: 80 })); for (const y of [0.16, H - 0.08]) still.add(s.lathe([[R, y - 0.1], [R + 0.17, y - 0.1], [R + 0.19, y], [R + 0.17, y + 0.1], [R, y + 0.1]], 'zinc', { seg: 80, metal: 0.8, rough: 0.3 }));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, x = Math.cos(a) * (R + 0.2), z = Math.sin(a) * (R + 0.2); still.add(s.cyl(0.028, H - 0.3, 'steel', { seg: 10, at: [x, H / 2, z] }), s.box(0.14, 0.34, 0.14, 'zinc', { r: 0.04, at: [x, H / 2, z], rot: [0, -a, 0] }), s.cyl(0.05, 0.12, 'zinc', { seg: 6, at: [x, H + 0.02, z] })); } root.add(bake(s, still));
  const stick = s.group(s.cyl(0.05, 2.9, 'wood', { at: [0, 1.6, 0], top: 0.07 }), s.ball(0.17, 'white', { at: [0, 0.1, 0] })); stick.position.set(3.05, 0.2, 1.2); stick.rotation.set(0, 0, -1.42); root.add(stick);
  // Skin as a net of rings; colour shows up and down.
  const P = new Float32Array((NR + 1) * NA * 3), col = new Float32Array(P.length), I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) { const r = (i / NR) * R, a = (j / NA) * TAU, k = (i * NA + j) * 3; P[k] = Math.cos(a) * r; P[k + 2] = Math.sin(a) * r; if (i) { const q = (i - 1) * NA + j, n = (i - 1) * NA + ((j + 1) % NA); I.push(q, n, q + NA, n, n + NA, q + NA); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(I); g.computeVertexNormals(); const skin = s.mesh(g, '#ffffff', { vertexColors: true, rough: 0.7, side: 'double' }); skin.position.y = H; root.add(skin);
  const N = s.low ? 500 : 1300, sand = s.many(new THREE.SphereGeometry(0.026, 6, 4), N, 'brown', { cast: false }); root.add(sand.mesh); const rand = s.rng(5), G = Array.from({ length: N }, () => ({ x: 0, z: 0, y: 0 }));
  let table1 = [], big = 1, f = 100, ph = 0, clock = 0; const up = s.tone('red'), dn = s.tone('blue'), flat = s.tone('bone'), mix = new THREE.Color();
  const value = (x, z) => { const r = Math.min(1, Math.hypot(x, z) / R), k = r * 60, i = Math.min(59, Math.floor(k)); return ((table1[i] + (table1[i + 1] - table1[i]) * (k - i)) * Math.cos(DRUM[p.shape].m * Math.atan2(z, x))) / big; };
  const scatter = () => { for (const q of G) { const r = Math.sqrt(rand()) * (R - 0.08), a = rand() * TAU; q.x = Math.cos(a) * r; q.z = Math.sin(a) * r; q.y = 0; } };
  pin('skin', () => [-1.05, H + 0.1, 0.85]); pin('grains', () => { const q = G[7]; return p.sand && [q.x, H + 0.05, q.z]; }); tag('edge: never moves', () => [-1.5, H + 0.1, 1.6], { side: 'left', plain: true });
  return {
    root, scatter, start: scatter,
    refresh() { const d = DRUM[p.shape]; table1 = Array.from({ length: 61 }, (_, i) => bessel(d.m, (i / 60) * d.j)); big = Math.max(...table1.map(Math.abs)); f = (100 * d.j) / 2.4048; sand.mesh.visible = p.sand; scatter(); },
    update(dt) {
      ph += dt * TAU * 0.6 * Math.sqrt(f / 100); const S = Math.sin(ph) * 0.34;
      for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) { const k = (i * NA + j) * 3, v = value(P[k], P[k + 2]); P[k + 1] = v * S; mix.copy(flat).lerp(v * S > 0 ? up : dn, Math.min(0.85, Math.abs(v * S) * 2.6)); col[k] = mix.r; col[k + 1] = mix.g; col[k + 2] = mix.b; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals();
      // Each grain hops the further, the harder the skin shakes under it: so it ends up on the quiet lines.
      if (p.sand) { const hop = Math.sqrt(dt) * 0.62; for (let i = 0; i < N; i++) { const q = G[i], a = Math.abs(value(q.x, q.z)); if (dt > 0) { q.x += rand.gauss() * a * hop; q.z += rand.gauss() * a * hop; const r = Math.hypot(q.x, q.z); if (r > R - 0.06) { q.x *= (R - 0.06) / r; q.z *= (R - 0.06) / r; } q.y = a * Math.abs(Math.sin(ph * 1.7 + i)) * 0.26; } sand.at(i, q.x, H + 0.03 + Math.max(0, value(q.x, q.z) * S) + q.y, q.z); } sand.done(); }
      if ((clock += dt) < 0.12) return; clock = 0; const k = f / 100;
      s.read('a', `${fmt(f, 0)} Hz (swings per second)`); s.read('b', p.shape === 'a' ? 'the lowest one' : `${fmt(k, 2)} times the lowest`); s.read('c', 'the whole skin, except the quiet lines'); s.read('d', 'not 2, 3, 4 times as fast'); s.read('e', 'So a drum gives a thud, not a clear note');
    },
    chart(ctx, w, h, c) {
      const X = (k) => 22 + ((k - 0.6) / 2.9) * (w - 40), y = h - 34; ctx.font = `12px ${c.sans}`; ctx.strokeStyle = c.rule; ctx.fillStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0.6), y); ctx.lineTo(X(3.5), y); ctx.stroke();
      ctx.textAlign = 'center'; for (const k of [1, 2, 3]) { ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(k), 24); ctx.lineTo(X(k), y); ctx.stroke(); ctx.setLineDash([]); ctx.fillText(`${k} ×`, X(k), y + 16); } ctx.textAlign = 'left'; ctx.fillText('dashed: where the overtones of a string lie', 22, 14);
      for (const [id, d] of Object.entries(DRUM)) { const on = id === p.shape; ctx.fillStyle = on ? c.hot : c.accent; ctx.fillRect(X(d.j / 2.4048) - 4, on ? 34 : 52, 8, y - (on ? 34 : 52)); }
    },
  };
}
