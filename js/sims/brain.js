// The brain in two scenes: a real scan whose regions light up by task (all of them are busy all the time; the picture
// of a scanner shows only the difference), and one night of sleep with its stages, waves and replayed memories.
import { fmt, clamp, lerp, label } from '../kit.js';
import { organ, person, bulb, bed } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// Regions of the scan: name, what is lost when the region falls silent.
const REGIONS = {
  frontal: ['Forehead lobe', 'Planning and self-control suffer'], motor: ['Movement strip', 'Half of the body is paralysed'], touch: ['Touch strip', 'Half of the body feels numb'], parietal: ['Crown lobe', 'Hard to judge where things are'], temporal: ['Temple lobe', 'Words are heard but not understood'], occipital: ['Back lobe', 'Blind, although the eyes work'],
  insula: ['Island', 'Inner feelings turn dull'], limbic: ['Inner rim', 'Hard to pay attention'], thalamus: ['Relay in the middle', 'Senses no longer get through'], basalGanglia: ['Inner knots', 'Movements get stiff or jerky'], hippocampus: ['Seahorse', 'No new memories of facts or events'], amygdala: ['Almond', 'Fear is missing where it should warn'], hypothalamus: ['Control room', 'Heat, hunger and sleep run wild'], cerebellum: ['Small brain', 'Staggering, clumsy hands'], brainStem: ['Brain stem', 'Breathing stops: deadly'],
};
const KEYS = Object.keys(REGIONS), SHOWN = ['frontal', 'motor', 'touch', 'parietal', 'temporal', 'occipital', 'hippocampus', 'amygdala', 'thalamus', 'cerebellum', 'brainStem'];
// Extra activity during a task, 0–1 (what scanners typically show). The steady work underneath is about twenty times as large.
const TASKS = {
  rest: { label: 'Daydreaming', say: 'Doing nothing', extra: { frontal: 0.45, parietal: 0.4, limbic: 0.55, hippocampus: 0.35 } },
  hand: { label: 'Waving a hand', say: 'Waving', extra: { motor: 1, touch: 0.55, cerebellum: 0.6, basalGanglia: 0.6, thalamus: 0.4, parietal: 0.2 } },
  see: { label: 'Looking at a picture', say: 'Looking', extra: { occipital: 1, temporal: 0.4, parietal: 0.35, thalamus: 0.5 } },
  talk: { label: 'Talking to a friend', say: 'Talking', extra: { temporal: 0.95, frontal: 0.65, motor: 0.5, insula: 0.3, cerebellum: 0.3 } },
  recall: { label: 'Remembering a holiday', say: 'Remembering', extra: { hippocampus: 1, limbic: 0.6, temporal: 0.5, frontal: 0.45, parietal: 0.35 } },
  balance: { label: 'Standing on one leg', say: 'Balancing', extra: { cerebellum: 1, motor: 0.55, touch: 0.5, brainStem: 0.55, basalGanglia: 0.45, occipital: 0.35 } },
  fear: { label: 'Getting a fright', say: 'Frightened', extra: { amygdala: 1, hypothalamus: 0.75, insula: 0.7, brainStem: 0.55, limbic: 0.4 } },
};
// A typical night of a young adult: [minute, stage]. W awake, 1 dozing, 2 light, 3 deep, R dream sleep (REM).
const NIGHT = [[0, 'W'], [10, '1'], [15, '2'], [30, '3'], [75, '2'], [86, 'R'], [96, '2'], [120, '3'], [160, '2'], [178, 'R'], [196, '2'], [224, '3'], [244, '2'], [268, 'R'], [292, '2'], [346, 'R'], [372, '2'], [412, 'R'], [446, '2'], [452, 'W'], [454, '2'], [462, 'R'], [478, 'W']];
const stageAt = (m) => { let q = 'W'; for (const [a, b] of NIGHT) if (m >= a) q = b; return q; }, SAY = { W: 'Awake', 1: 'Dozing off', 2: 'Light sleep', 3: 'Deep sleep', R: 'Dream sleep (REM)' }, LEVEL = { W: 0, R: 1, 1: 2, 2: 3, 3: 4 };
const minutesOf = (st, until) => NIGHT.reduce((a, [m, q], i) => a + (q === st ? Math.max(0, Math.min(until, NIGHT[i + 1]?.[0] ?? 480) - m) : 0), 0);
/** Voltage on the scalp, in millionths of a volt, t in seconds: typical rhythms of each stage. */
function wave(st, t) {
  const n = 5 * Math.sin(t * 41) + 4 * Math.sin(t * 67 + 1) + 3 * Math.sin(t * 97 + 2), w = 0.5 + 0.5 * Math.sin(t * 0.9);
  if (st === 'W') return 22 * w * Math.sin(t * 62.8) + n; if (st === '1') return 18 * Math.sin(t * 34 + Math.sin(t * 2)) + n; if (st === 'R') return 11 * Math.sin(t * 38 + 2 * Math.sin(t * 3)) + 8 * Math.sin(t * 23) + n;
  if (st === '2') { const u = t % 5.5, spin = Math.exp(-(((u - 2.4) / 0.35) ** 2)) * 34 * Math.sin(t * 84), k = u > 3.6 && u < 4.6 ? 80 * Math.sin((u - 3.6) * 6.283) * Math.exp(-(u - 3.6)) : 0; return 14 * Math.sin(t * 29) + spin - k + n; }
  return 78 * Math.sin(t * 5.3 + 0.6 * Math.sin(t * 1.1)) + 24 * Math.sin(t * 9.8 + 1) + n;
}

export default {
  id: 'brain',
  label: 'A real brain in side view with regions that glow, beside a person who waves a hand, and a 20-watt lamp',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.6, 13], at: [0.05, 2.45, 0] },
    side: { from: [1, 3.8, 8.2], at: [1.15, 2.95, 0] },
    behind: { from: [6, 3.7, 6], at: [1.45, 2.9, 0] },
    lamp: { from: [2.4, 2.8, 7.4], at: [2.6, 1.9, 0] },
    night: { from: [0.2, 4.2, 13], at: [-0.35, 2.3, 0] },
    inside: { from: [2, 3.6, 7.4], at: [2.05, 3.05, 0] },
    sleeper: { from: [-3, 3.4, 6.4], at: [-2.6, 1.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'map', options: [{ value: 'map', label: 'Regions at work', view: 'home' }, { value: 'night', label: 'A night asleep', view: 'night' }] },
    task: { label: 'What the person does', value: 'hand', options: Object.entries(TASKS).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'map' },
    extra: { label: 'Show only what is extra, like a scanner', value: false, when: (p) => p.mode === 'map' },
    off: { label: 'Silence one region', value: 'none', options: [{ value: 'none', label: 'None' }, ...['frontal', 'motor', 'temporal', 'occipital', 'hippocampus', 'cerebellum', 'brainStem'].map((k) => ({ value: k, label: REGIONS[k][0] }))], when: (p) => p.mode === 'map' },
    open: { label: 'Cut in half', value: false, when: (p) => p.mode === 'map' },
    hour: { label: 'Hours since bedtime', min: 0, max: 8, step: 0.02, value: 0.8, digits: 1, unit: 'h', when: (p) => p.mode === 'night' },
    alarm: { label: 'Alarm after five hours', value: false, when: (p) => p.mode === 'night' },
  },
  actions: { sleep: { label: 'Sleep through the night', primary: true }, reset: 'Reset' },
  readouts: { a: 'Now', b: { map: 'Brain', night: 'Brain waves' }, c: { map: 'Energy', night: 'So far' }, d: 'What it means' },
  notes: {
    cortex: { title: 'Cortex', text: 'A folded sheet only three millimetres thick. Unfolded it would be as large as a pillowcase.' },
    small: { title: 'Small brain', text: 'It fine-tunes movement and balance. It holds four fifths of all nerve cells in the head.' },
    lamp20: { title: 'Twenty watts', text: 'The brain needs as much power as this lamp, day and night. That is a fifth of what a resting body uses.' },
    seahorse: { title: 'Hippocampus', text: 'It holds the memories of the day for a while and passes them on during the night.' },
    dreamer: { title: 'The sleeper', text: 'In dream sleep the eyes dart about under the lids, while the muscles are switched off.' },
  },
  anchors: ['hot', 'quiet', 'whole', 'waves', 'relay'],
  chart: { height: 168, label: 'Work of each region, or the stages of the night with the electric waves of the brain' },

  build(s) {
    const { p } = s, scenes = { map: map(s), night: night(s) };
    s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, open(v) { scenes.map.open(v); }, alarm(v) { if (v && p.hour > 5) s.set('hour', 5); }, hour(v) { if (p.alarm && v > 5) s.set('hour', 5); } },
      act: { sleep() { s.set('mode', 'night'); s.set('hour', 0); scenes.night.play(); }, reset() { for (const [k, v] of Object.entries({ task: 'hand', extra: false, off: 'none', open: false, alarm: false, hour: 0.8 })) s.set(k, v); scenes[p.mode].start?.(); } },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.1), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** The scan, seen from its left side, with a material of its own for every region so that each can glow alone. */
function scan(s, size, options = {}) {
  const o = organ(s, 'brain', { size, ...options }), base = {}; for (const [k, m] of Object.entries(o.parts)) { m.material = m.material.clone(); base[k] = m.material.color.clone(); } o.rotation.y = -Math.PI / 2;
  const FIRE = s.tone('#ff8a1f'), GREY = s.tone('#b9b2a8'), DEAD = s.tone('#4a4643'), mix = new s.THREE.Color();
  /** level: how brightly a region glows (0–1); pale: greyed out as in a scanner picture; dead: silent. */
  o.light = (k, level, pale = 0, dead = false) => { const m = o.parts[k]; if (!m) return; mix.copy(base[k]).lerp(GREY, pale * 0.85).lerp(FIRE, clamp(level, 0, 1) * 0.55); if (dead) mix.copy(DEAD); for (const q of [m.material, m.cap?.material]) if (q) { q.color.copy(mix); q.emissive.copy(FIRE); q.emissiveIntensity = dead ? 0 : clamp(level, 0, 1) * 0.42; } };
  return o;
}

// ---------- 1. regions at work ----------

function map(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(10), B = [1.25, 3.05, 0];
  take(s.cyl(1.35, 0.16, 'darkwood', { at: [B[0], 0.08, 0] })); take(s.cyl(0.06, 1.6, 'steel', { at: [B[0] + 0.25, 0.9, 0] })); const brain = take(scan(s, 4.3), ...B);
  take(s.cyl(1.25, 0.14, 'wood', { at: [-3.55, 0.07, 0] })); const who = take(person(s, { h: 4.1, shirt: '#c2608a', trousers: '#46506a', hair: 'darkwood', hairstyle: 'bun' }), -3.55, 0.14, 0); who.rotation.y = 0.35; const frame = take(s.group(s.box(1.1, 0.85, 0.06, 'wood', { r: 0.02 }), s.box(0.94, 0.69, 0.02, '#a9cfe6', { at: [0, 0, 0.035] }), s.extrude([[-0.47, -0.34], [0.47, -0.34], [0.47, -0.1], [0.2, 0.12], [0.02, -0.06], [-0.2, 0.2], [-0.47, -0.05]], 0.012, 'grass', { at: [0, 0, 0.05] }), s.ball(0.075, 'sun', { at: [0.27, 0.2, 0.05] })));
  const line = s.rope(1, 'iron', { r: 0.018 }); take(line.bodies.mesh); take(line.joints.mesh); const lamp = take(bulb(s, { size: 1.25 }), 4.45, 0.55, 0.4); take(s.cyl(0.55, 0.12, 'darkwood', { at: [4.45, 0.06, 0.4] })); take(s.cyl(0.13, 0.5, 'iron', { at: [4.45, 0.35, 0.4] })); s.label('20 watts', () => root.visible && [4.45, 1.95, 0.4], { side: 'top', plain: true });
  const sparks = take(s.many('ball', 150, 'yellow', { r: 0.036, cast: false, glow: 0.4 })), S = Array.from({ length: 150 }, (_, i) => ({ k: KEYS[i % KEYS.length], p: [rand.range(0.1, 0.75), rand.range(-0.55, 0.55), rand.range(-0.55, 0.55)], t: rand() * 2 })), spotOf = Object.fromEntries(KEYS.map((k) => [k, brain.spot(k)])), act = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const labels = [['frontal', [0.6, 0.35, 0.55]], ['occipital', [0.5, 0.2, -0.5]], ['cerebellum', [0.6, -0.4, -0.4]], ['temporal', [0.9, -0.1, 0.4]], ['motor', [0.35, 0.85, 0.1]]].map(([k, q]) => { const f = brain.spot(k, q); return s.label(REGIONS[k][0].toLowerCase(), () => root.visible && !p.open && f(), { side: { frontal: 'left', occipital: 'right', cerebellum: 'right', temporal: 'bottom', motor: 'top' }[k], plain: true }); }); void labels;
  const topOf = brain.spot('frontal', [0.7, 0.4, 0.2]), smallAt = brain.spot('cerebellum', [0.75, 0, -0.1]), hotAt = () => { const e = TASKS[p.task].extra, k = Object.keys(e).filter((q) => p.open || !['hippocampus', 'amygdala', 'thalamus', 'basalGanglia', 'hypothalamus', 'limbic', 'insula'].includes(q)).sort((a, b) => e[b] - e[a])[0] || 'frontal'; return hotSpots[k](); }, hotSpots = Object.fromEntries(KEYS.map((k) => [k, brain.spot(k, ['hippocampus', 'amygdala', 'thalamus', 'basalGanglia', 'hypothalamus', 'limbic', 'insula'].includes(k) ? [0.7, 0, 0] : k === 'occipital' ? [0.6, 0.1, -0.35] : [0.72, 0.1, 0])]));
  s.anchor('cortex', () => root.visible && topOf()); s.anchor('small', () => root.visible && smallAt()); s.anchor('hot', () => root.visible && hotAt()); s.anchor('quiet', () => root.visible && p.off !== 'none' && hotSpots[p.off]()); s.anchor('whole', () => root.visible && [B[0] - 1.35, B[1] - 0.05, 0.95]); s.anchor('lamp20', () => root.visible && [4.45, 1.35, 0.8]);
  let clock = 0; const v = new THREE.Vector3(), POSE = { rest: { rArm: [0, 0, -0.1], lArm: [0, 0, 0.1], head: [-0.18, 0.2, 0] }, hand: {}, see: { rArm: [-1.05, 0, 0.12], lArm: [-1.05, 0, -0.12], rFore: [-0.45, 0, 0], lFore: [-0.45, 0, 0], head: [0.22, 0, 0] }, talk: { rArm: [-0.55, 0, -0.35], rFore: [-1.3, 0, 0.2], lArm: [-0.3, 0, 0.25], lFore: [-0.9, 0, 0] }, recall: { rArm: [-0.75, 0, 0.1], rFore: [-2.25, 0, 0.45], lArm: [-0.45, 0, -0.1], lFore: [-1.35, 0, -0.7], head: [-0.2, -0.25, 0] }, balance: {}, fear: { rArm: [-1.1, 0, -0.35], lArm: [-1.1, 0, 0.35], rFore: [-1.35, 0, 0], lFore: [-1.35, 0, 0], head: [-0.12, 0, 0] } };
  return {
    root, open(v2) { brain.open(v2 ? 'x' : null, 0.36); }, start() {},
    update(dt, t) {
      const T = TASKS[p.task], q = { rArm: [0, 0, -0.1], lArm: [0, 0, 0.1], rFore: [0, 0, 0], lFore: [0, 0, 0], head: [0, 0, 0], lLeg: [0, 0, 0.02], rLeg: [0, 0, -0.02], lShin: [0, 0, 0], rShin: [0, 0, 0], ...POSE[p.task] }; if (p.task === 'hand') { q.rArm = [0, 0, -2.45]; q.rFore = [0, 0, 0.25 + 0.45 * Math.sin(t * 5)]; } if (p.task === 'balance') { const w = 0.05 * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 3.7); q.lLeg = [-0.85, 0, 0.05]; q.lShin = [1.5, 0, 0]; q.rArm = [0, 0, -1.35 + w * 3]; q.lArm = [0, 0, 1.35 + w * 3]; who.rotation.z = w * 0.5; } else who.rotation.z = 0; if (p.task === 'talk') { q.rFore = [-1.3 + 0.25 * Math.sin(t * 3), 0, 0.2 + 0.2 * Math.sin(t * 2.1)]; q.head = [0.05 * Math.sin(t * 2.6), 0.08 * Math.sin(t * 1.3), 0]; } if (p.task === 'fear') who.position.x = -3.55 + (s.calm ? 0 : 0.012 * Math.sin(t * 40)); who.pose(q);
      frame.visible = p.task === 'see'; if (frame.visible) { who.joints.body.updateWorldMatrix(true, true); v.set(0, 0.27, 0.4); who.joints.body.localToWorld(v); frame.position.copy(v); frame.rotation.set(-0.2, 0.35 + Math.PI, 0); } who.joints.head.getWorldPosition(v); line.set([[v.x + 0.35, v.y + 0.3, v.z], [B[0] - 1.95, B[1] + 0.1, 0]]);
      // Every region works all the time (base); a task adds a little. The scanner view takes the base away.
      for (const k of KEYS) { const want = T.extra[k] || 0, dead = p.off === k; act[k] += (want - act[k]) * Math.min(1, dt * 3); const e = act[k] * (0.9 + 0.1 * Math.sin(t * 3 + k.length)), hum = 0.24 + 0.05 * Math.sin(t * 1.7 + k.length * 2); brain.light(k, p.extra ? e : hum + 0.68 * e, p.extra ? 1 - e : 0, dead); } for (const k of ['whiteMatter', 'corpusCallosum']) brain.light(k, p.extra ? 0 : 0.12, p.extra ? 1 : 0); 
      S.forEach((d, i) => { d.t += dt * (0.7 + act[d.k] * 1.4); if (d.t > 1) { d.t = 0; d.on = p.off !== d.k && rand() < (p.extra ? act[d.k] * 0.9 : 0.55 + 0.45 * act[d.k]); d.f = brain.spot(d.k, d.p); } const w = d.on && d.f ? d.f() : null; if (!w) { sparks.hide(i); return; } sparks.at(i, w.x, w.y, w.z, Math.sin(d.t * Math.PI) * 1.1); }); sparks.done(); lamp.light?.(1);
      if ((clock += dt) < 0.15) return; clock = 0; const n = Object.keys(T.extra).length; s.read('a', T.label); s.read('b', p.extra ? `${n} regions stand out, the rest looks dark` : p.off === 'none' ? 'All regions are at work' : `${REGIONS[p.off][0]} is silent, all others work`); s.read('c', p.extra ? 'The extra: about 1 watt' : `About ${p.task === 'rest' ? 20 : 21} watts in all`); s.read('d', p.off !== 'none' ? REGIONS[p.off][1] : p.extra ? 'Dark means “as busy as before”, not “switched off”' : p.task === 'rest' ? 'Even daydreaming needs nearly full power' : 'The task adds only about a twentieth');
    },
    chart(ctx, w, h, c) {
      const X0 = 14, bw = (w - 28) / SHOWN.length, base = h - 34, H = h - 62, small = w < 520; label(ctx, p.extra ? 'only the extra work, as a scanner picture shows it' : 'work of each region: pale is always there, dark is extra', X0, 16, { color: c.ink, size: 12 }); SHOWN.forEach((k, i) => { const x = X0 + i * bw + 4, dead = p.off === k, b = dead || p.extra ? 0 : 0.72 * H, e = dead ? 0 : act[k] * (p.extra ? 0.95 : 0.26) * H; ctx.globalAlpha = 0.35; ctx.fillStyle = c.accent; ctx.fillRect(x, base - b, bw - 8, b); ctx.globalAlpha = 1; ctx.fillStyle = c.hot; ctx.fillRect(x, base - b - e, bw - 8, e); if (dead) { ctx.strokeStyle = c.bad; ctx.lineWidth = 2; ctx.strokeRect(x, base - 0.72 * H, bw - 8, 0.72 * H); } const [a, ...r] = ['forehead', 'movement', 'touch', 'crown', 'temple', 'back', 'seahorse', 'almond', 'relay', 'small brain', 'stem'][i].split(' '); if (!small || i % 2 === 0) { label(ctx, a, x + (bw - 8) / 2, h - 18, { color: c.muted, size: 11, align: 'center' }); if (r.length) label(ctx, r.join(' '), x + (bw - 8) / 2, h - 5, { color: c.muted, size: 11, align: 'center' }); } }); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X0, base + 0.5); ctx.lineTo(w - 14, base + 0.5); ctx.stroke();
    },
  };
}

// ---------- 2. one night ----------

function night(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(77), B = [2.1, 3.05, 0], K = 2.0, BX = -2.95;
  // The sleeper: a bed with a blanket over a person lying on the back, head to the left.
  const cot = take(bed(s, { l: 2, wide: 1.05, cover: '#4f6d8f' }), BX, 0, 0.1); cot.scale.setScalar(K); const topY = (cot.top ?? 0.5) * K, who = take(person(s, { h: 3.25, shirt: '#d8c9a8', sleeves: 'long', trousers: '#d8c9a8', hair: 'brown' })); who.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); who.position.set(BX + 1.62, topY + 0.24, 0.1); who.pose({ lArm: [0, 0, 0.06], rArm: [0, 0, -0.06], head: [0.14, 0, 0] });
  const quilt = take(s.sculpt([{ limb: [[-0.95, 0.02, 0], [0.4, -0.02, 0]], r: [0.57, 0.46], flat: [1, 0.76, 1.45] }, { limb: [[0.4, -0.02, 0], [1.6, 0.0, 0]], r: [0.46, 0.44], flat: [1, 0.72, 1.6] }, { ball: [1.55, 0.2, 0], r: [0.3, 0.34, 0.45] }, { ball: [0, -5.12, 0], r: 5, cut: true, melt: 0.04 }], '#4f6d8f', { cell: 0.075, melt: 0.2, tex: 'fabric', rough: 0.95 }), BX + 0.05, topY + 0.13, 0.1);
  take(s.box(5.4, 0.08, 3.4, 'planks', { at: [BX, -0.03, 0.1] }));
  const brain = take(scan(s, 4.1, { cut: 'x', at: 0.36 }), ...B); take(s.cyl(1.2, 0.14, 'darkwood', { at: [B[0], 0.07, 0] })); take(s.cyl(0.06, 1.6, 'steel', { at: [B[0] + 0.25, 0.85, 0] })); const line = s.rope(1, 'iron', { r: 0.018 }); take(line.bodies.mesh); take(line.joints.mesh);
  // Memories on their way from the seahorse to the cortex, and fluid that washes along the vessels.
  const from = brain.spot('hippocampus', [0.7, 0.2, 0]), goals = [['frontal', [0.36, 0.45, 0.3]], ['parietal', [0.36, 0.55, -0.1]], ['temporal', [0.4, 0.1, 0.5]], ['occipital', [0.4, 0.2, 0]], ['motor', [0.36, 0.7, 0]]].map(([k, q]) => brain.spot(k, q)), mail = take(s.many('ball', 40, 'yellow', { r: 0.055, cast: false, glow: 0.3 })), M = Array.from({ length: 40 }, (_, i) => ({ u: i / 40, g: i % 5 })), fluid = take(s.many('ball', 90, 'cold', { r: 0.036, cast: false })), FL = Array.from({ length: 90 }, (_, i) => ({ k: ['frontal', 'parietal', 'whiteMatter', 'temporal', 'whiteMatter', 'basalGanglia'][i % 6], p: [0.36, rand.range(-0.5, 0.6), rand.range(-0.55, 0.65)], u: rand() })); FL.forEach((d) => { d.a = brain.spot(d.k, d.p); d.b = brain.spot(d.k, [d.p[0], d.p[1] - 0.3, d.p[2] - 0.25]); });
  const ORDER = { frontal: 0, motor: 0.32, touch: 0.42, insula: 0.4, limbic: 0.35, temporal: 0.5, parietal: 0.62, occipital: 0.95 }, v = new THREE.Vector3(), HEAD = new THREE.Vector3(), relayAt = brain.spot('thalamus', [0.9, 0, 0]), seaAt = brain.spot('hippocampus', [0.72, 0, 0]), waveAt = brain.spot('frontal', [0.36, 0.45, 0.4]); void v;
  s.label('hippocampus', () => root.visible && seaAt(), { side: 'bottom', plain: true }); s.anchor('seahorse', () => root.visible && seaAt()); s.anchor('waves', () => root.visible && waveAt()); s.anchor('relay', () => root.visible && relayAt()); s.anchor('dreamer', () => root.visible && [HEAD.x + 0.05, HEAD.y + 0.3, HEAD.z + 0.1]); const clockTag = s.label('', () => root.visible && [BX - 0.6, topY + 2.1, 0.1], { side: 'center' }), stTag = s.label('', () => root.visible && [B[0], B[1] + 2.0, 0], { side: 'top' });
  const lids = [-1, 1].map((k) => take(s.ball(0.042, 'skin', { cast: false, at: [0, 0, k] }))); let playing = false, clock = 0, st = '2', since = 0;
  return {
    root, play() { playing = true; }, start() { playing = false; },
    update(dt, t) {
      if (playing) { const end = p.alarm ? 5 : 8; s.set('hour', Math.min(end, p.hour + dt * 0.2)); if (p.hour >= end) playing = false; } const min = p.hour * 60; st = p.alarm && p.hour >= 5 ? 'W' : stageAt(min); since += dt;
      const breath = Math.sin(t * (st === 'R' ? 2.3 + 0.6 * Math.sin(t * 0.7) : st === '3' ? 1.35 : 1.7)); quilt.scale.set(1, 1 + 0.035 * breath, 1); who.joints.head.getWorldPosition(HEAD); who.updateMatrixWorld(); line.set([[HEAD.x + 0.1, HEAD.y + 0.42, HEAD.z], [B[0] - 1.9, B[1] - 0.35, 0]]);
      // Eyelids: in dream sleep the eyes jerk about under them.
      lids.forEach((m, i) => { const k = i ? 1 : -1, d = st === 'R' && !s.calm ? 0.02 * Math.sign(Math.sin(t * 7 + Math.sin(t * 3) * 3)) : 0; who.joints.head.updateWorldMatrix(true, false); m.position.copy(who.joints.head.localToWorld(v.set(k * 0.033 + d * 0.35, 0.118, 0.083))); });
      // Deep sleep: slow waves sweep from the forehead to the back. Dreams: sight, feelings and memory are busy, planning is not.
      const slow = t * 5.2; for (const k of KEYS) { let a = 0.25; if (st === '3') a = ORDER[k] !== undefined ? 0.06 + 0.62 * Math.max(0, Math.sin(slow - ORDER[k] * 2.6)) ** 2 : k === 'hippocampus' ? 0.3 + 0.6 * Math.max(0, Math.sin(slow - 2.8)) ** 4 : 0.14; else if (st === '2') a = 0.18 + (k === 'thalamus' ? 0.55 * Math.max(0, Math.sin(t * 1.14)) ** 6 : 0) + 0.05 * Math.sin(t * 3 + k.length); else if (st === 'R') a = ({ occipital: 0.75, temporal: 0.6, amygdala: 0.95, hippocampus: 0.7, limbic: 0.75, brainStem: 0.7, thalamus: 0.5, frontal: 0.1, motor: 0.45 }[k] ?? 0.3) * (0.85 + 0.15 * Math.sin(t * 4 + k.length * 3)); else if (st === 'W') a = 0.42 + 0.06 * Math.sin(t * 5 + k.length); brain.light(k, a); }
      const send = st === '3' ? 1 : st === '2' ? 0.35 : 0, A = from(); M.forEach((d, i) => { d.u += dt * 0.55; if (d.u > 1) { d.u -= 1; d.on = rand() < send; } const G = A && d.on ? goals[d.g]() : null; if (!G) { mail.hide(i); return; } const u = smooth(d.u, 0, 1); v.copy(from()).lerp(G, u); mail.at(i, v.x, v.y + 0.35 * Math.sin(u * Math.PI), v.z + 0.12, Math.sin(Math.min(1, d.u * 1.2) * Math.PI) * 0.6 + 0.4); }); mail.done();
      const wash = st === '3' ? 1 : st === '2' ? 0.45 : 0.12; FL.forEach((d, i) => { d.u += dt * 0.5 * (0.2 + wash); if (d.u > 1) d.u -= 1; const a = d.a(); if (!a || i / 90 > wash) { fluid.hide(i); return; } v.copy(a); const b = d.b(); v.lerp(b, d.u); fluid.at(i, v.x, v.y, v.z + 0.06, Math.sin(d.u * Math.PI)); }); fluid.done();
      const clk = (23 + p.hour) % 24, hh = Math.floor(clk), mm = Math.floor((clk - hh) * 60); clockTag.set(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`); stTag.set(SAY[st]);
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${SAY[st]}, ${fmt(p.hour, 1)} hours after lights out`); s.read('b', { W: 'Fast, small waves', 1: 'The waves slow down', 2: 'Short bursts of fast waves from the relay', 3: 'Huge slow waves, one a second', R: 'Nearly as busy as when awake' }[st]); s.read('c', `Deep sleep ${fmt(minutesOf('3', min))} min, dream sleep ${fmt(minutesOf('R', min))} min`); s.read('d', p.alarm && p.hour >= 5 ? `Woken: ${fmt(minutesOf('R', 480) - minutesOf('R', 300))} min of dream sleep are lost` : { W: 'Conscious', 1: 'You would say you were not asleep', 2: 'Half of the night is like this', 3: 'Hard to wake; memories are sorted', R: 'Vivid dreams; arms and legs are switched off' }[st]);
    },
    chart(ctx, w, h, c) {
      const X = 74, W = w - X - 14, Y = 8, H = h * 0.44, y = (q) => Y + 5 + (LEVEL[q] / 4) * (H - 10), x = (m) => X + (m / 480) * W; for (const q of ['W', 'R', '1', '2', '3']) { label(ctx, { W: 'awake', R: 'dream', 1: 'dozing', 2: 'light', 3: 'deep' }[q], X - 10, y(q) + 4, { color: q === st ? c.ink : c.muted, size: 11, align: 'right' }); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, y(q) + 0.5); ctx.lineTo(X + W, y(q) + 0.5); ctx.stroke(); }
      const end = p.alarm ? 300 : 480; ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, y('W')); NIGHT.forEach(([m, q], i) => { if (m > end) return; ctx.lineTo(x(m), y(NIGHT[Math.max(0, i - 1)][1])); ctx.lineTo(x(m), y(q)); }); ctx.lineTo(x(end), y(stageAt(end - 0.1))); if (p.alarm) ctx.lineTo(x(end), y('W')); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = c.hot; NIGHT.forEach(([m, q], i) => { if (q !== 'R' || m >= end) return; ctx.beginPath(); ctx.moveTo(x(m), y('R')); ctx.lineTo(x(Math.min(end, NIGHT[i + 1][0])), y('R')); ctx.stroke(); });
      const m = p.hour * 60; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x(m), y(st), 5, 0, 7); ctx.fill(); label(ctx, '23:00', X, H + 21, { color: c.muted, size: 11 }); label(ctx, '3:00', x(240), H + 21, { color: c.muted, size: 11, align: 'center' }); label(ctx, '7:00', X + W, H + 21, { color: c.muted, size: 11, align: 'right' });
      // Eight seconds of brain waves, all at the same scale.
      const y0 = h - (h - H - 30) / 2 - 2, k = (h - H - 34) / 230; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i <= 480; i++) { const tt = since - 8 + (i / 480) * 8, q = wave(st, tt); ctx[i ? 'lineTo' : 'moveTo'](X + (i / 480) * W, y0 - q * k); } ctx.stroke(); label(ctx, 'waves,', X - 10, y0 - 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, '8 seconds', X - 10, y0 + 11, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
