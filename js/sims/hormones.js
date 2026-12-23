// Hormones in three scenes: a fright that runs through a see-through body (nerves first, then adrenaline from the
// adrenal glands, then cortisol), hormones that meet cells with and without a fitting receptor, and the growth
// plate of a bone in the years when children shoot up.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, organ, dog, bloodCell } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// Height by age, model 1 of Preece & Baines 1978: a slow childhood pace, a spurt, an end. cm, years. The means of their Table 7 (35 boys, 23 girls). “knee” and “peak” are the height and the age about half a year after the fastest growth.
const KIDS = { girl: { end: 163.4, knee: 152.7, slow: 0.132, fast: 1.1785, peak: 12.49 }, boy: { end: 174.6, knee: 162.9, slow: 0.1124, fast: 1.2397, peak: 14.6 } };
const height = (who, t, sex) => { const k = KIDS[who], a = k.slow * (t - k.peak), full = k.end - (2 * (k.end - k.knee)) / (Math.exp(a) + Math.exp(k.fast * (t - k.peak))); if (sex) return full; const at = k.peak - 2.4; return t < at ? full : height(who, at, true) + 4.6 * (1 - Math.exp(-(t - at) / 11)) * 11; }; // without sex hormones: no spurt, but no end either
const pace = (who, t, sex) => (height(who, t + 0.1, sex) - height(who, t - 0.1, sex)) / 0.2;
const plateOpen = (who, t, sex) => (sex ? 1 - smooth(t, KIDS[who].peak + 1.2, KIDS[who].peak + 4) : 1);

// Messengers and who can read them: [organ, what it does] or null (no strong effect; a few locks may still be there).
const MAIL = {
  adrenaline: { label: 'Adrenaline', from: 'adrenal glands', col: '#e07b2a', does: { heart: 'beats faster', liver: 'gives out sugar', muscle: 'gets more blood', gut: 'slows down', bone: null } },
  insulin: { label: 'Insulin', from: 'pancreas', col: '#7a56b0', does: { heart: 'takes in sugar', liver: 'stores sugar', muscle: 'takes in sugar', gut: null, bone: null } },
  growth: { label: 'Growth hormone', from: 'pituitary gland', col: '#3f8f5a', does: { heart: null, liver: 'sends a second messenger', muscle: 'builds protein', gut: null, bone: 'grows longer' } },
  thyroid: { label: 'Thyroid hormone', from: 'thyroid gland', col: '#3f77b5', does: { heart: 'beats a little faster', liver: 'burns more', muscle: 'burns more', gut: 'moves faster', bone: 'grows and matures' } },
};
const CELLS = [['heart', '#c0544a'], ['liver', '#8f4438'], ['muscle', '#b8564d'], ['gut', '#dd9f8d'], ['bone', '#e9dcc0']];

export default {
  id: 'hormones',
  label: 'A see-through person with heart, kidneys and gut; orange dots of adrenaline stream from the glands above the kidneys',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [1, 3.5, 12.9], at: [-0.35, 2.75, 0] },
    glands: { from: [-0.1, 4.3, 4.6], at: [-0.5, 3.85, 0], tall: true },
    effects: { from: [1.7, 3.3, 9.6], at: [1.45, 2.95, 0] },
    keys: { from: [0.8, 3.6, 12.4], at: [0, 1.95, 0] },
    lock: { from: [-2.4, 3, 5.6], at: [-2.5, 2.15, 0] },
    grow: { from: [0.5, 3.4, 14.2], at: [-0.1, 2.55, 0] },
    plate: { from: [2.6, 3, 7], at: [2.35, 2.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'fright', options: [{ value: 'fright', label: 'A fright', view: 'home' }, { value: 'keys', label: 'Who listens?', view: 'keys' }, { value: 'grow', label: 'Growing up', view: 'grow' }] },
    fear: { label: 'Size of the fright', min: 0, max: 100, step: 5, value: 80, unit: '%', when: (p) => p.mode === 'fright' },
    block: { label: 'Block the locks on the heart', value: false, when: (p) => p.mode === 'fright' },
    mail: { label: 'Hormone in the blood', value: 'adrenaline', options: Object.entries(MAIL).map(([value, m]) => ({ value, label: m.label })), when: (p) => p.mode === 'keys' },
    age: { label: 'Age', min: 6, max: 20, step: 0.1, value: 10, digits: 0, unit: 'years', when: (p) => p.mode === 'grow' },
    who: { label: 'Average', value: 'girl', options: [{ value: 'girl', label: 'Girl' }, { value: 'boy', label: 'Boy' }], when: (p) => p.mode === 'grow' },
    sex: { label: 'Sex hormones start', value: true, when: (p) => p.mode === 'grow' },
  },
  actions: { scare: { label: 'Woof!', primary: true }, calm: 'Calm again', years: 'Let the years pass', reset: 'Reset' },
  readouts: { a: 'Now', b: 'In the blood', c: { fright: 'Body', keys: 'Cells', grow: 'Body' }, d: 'What it means' },
  notes: {
    adrenal: { title: 'Adrenal glands', text: 'Two small caps on the kidneys. In a fright they pour adrenaline into the blood within seconds.' },
    heartNote: { title: 'Heart', text: 'Its cells carry locks for adrenaline. When the hormone docks, it beats faster and harder.' },
    eyeNote: { title: 'The same hormone, different work', text: 'Pupils and muscle vessels widen, vessels of the gut get narrow. It depends on the lock each cell carries.' },
    lockNote: { title: 'Receptor', text: 'A protein in the skin of the cell. Only the hormone that fits can turn it.' },
    streamNote: { title: 'Everywhere at once', text: 'The blood carries a hormone to every cell of the body in about a minute. Few of them can read it.' },
    plateNote: { title: 'Growth plate', text: 'A layer of cartilage near the end of a bone. Its cells divide, pile up and turn into bone.' },
    ruler: { title: 'Height on the door frame', text: 'Average values. Healthy children can be a good deal taller or shorter, and start years earlier or later.' },
  },
  anchors: ['brainNote', 'liverNote', 'gutNote', 'deaf', 'column', 'fresh', 'person'],
  chart: { height: 146, label: 'Pulse and hormones in the minutes after a fright, or growth in centimetres a year by age' },

  build(s) {
    const { p } = s, scenes = { fright: fright(s), keys: keys(s), grow: grow(s) };
    s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, mail() { scenes.keys.dress(); } },
      act: {
        scare() { s.set('mode', 'fright'); scenes.fright.scare(); }, calm() { s.set('mode', 'fright'); scenes.fright.start(); }, years() { s.set('mode', 'grow'); s.set('age', 6); scenes.grow.play(); },
        reset() { for (const [k, v] of Object.entries({ fear: 80, block: false, mail: 'adrenaline', age: 10, who: 'girl', sex: true })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.16), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A round window with a rim, r wide. */
function lens(s, take, [x, y, z], r, name, deep = 0.6) {
  take(s.disc(r, name, { at: [x, y, z - deep], rot: [0, 0, 0], rough: 0.95 })); take(s.lathe([[r - 0.02, -deep - 0.02], [r + 0.02, -deep - 0.04], [r + 0.02, 0], [r - 0.03, 0.02]], 'bone', { rot: [Math.PI / 2, 0, 0], at: [x, y, z], seg: 72 })); take(s.ring(r + 0.03, Math.max(0.04, r * 0.037), 'iron', { at: [x, y, z] }));
}

// ---------- 1. a fright ----------

function fright(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(8), K = 5.8 / 1700, PX = -0.6;
  const at = (x, y, z) => [PX + x * K, (y + 70) * K, (z - 105) * K]; // atlas millimetres → the see-through person
  const glass = s.mat('skin', { opacity: 0.22, rough: 0.75 }), who = take(person(s, { h: 5.8, shirt: glass, trousers: glass, skin: glass, hair: glass, shoes: glass }), PX, 0, 0);
  take(s.cyl(3.5, 0.12, 'grass', { at: [-1.5, -0.06, 0] }));
  take(organ(s, ['brain', 'urinary'], { size: 647.97 * K, parts: { 'urinary.aorta': false, 'urinary.venaCava': false, 'urinary.ureters': false, 'urinary.bladder': false } }), ...at(1.39, 1301.87, 79.81)); take(organ(s, 'liver', { size: 230.09 * K, opacity: 0.4 }), ...at(-10.36, 1113.5, 136.48));
  const heart = take(s.group(), ...at(14.59, 1248.45, 111.42)); heart.add(organ(s, 'heart', { size: 176.73 * K }));
  const capL = s.sculpt([{ ball: [0, 0, 0], r: [0.1, 0.05, 0.05] }, { limb: [[-0.08, -0.02, 0], [-0.03, 0.07, 0]], r: 0.035 }, { limb: [[0.08, -0.02, 0], [0.02, 0.07, 0]], r: 0.035 }], 'orange', { cell: 0.014, melt: 0.04, rough: 0.35 }), capR = capL.clone(); for (const [m, q] of [[capL, [52, 1093, 92]], [capR, [-48, 1090, 92]]]) { take(m, ...at(...q)); m.scale.setScalar(1.75); }
  // Round trips of the blood: from the heart to an organ and back. The glands feed into the way back.
  const HEART = [14, 1245, 112], way = (...pts) => new THREE.CatmullRomCurve3([HEART, [4, 1300, 100], ...pts, [-18, 1300, 100], HEART].map((q) => new THREE.Vector3(...at(...q))), false, 'centripetal'), LOOPS = { head: way([8, 1400, 100], [20, 1520, 90], [40, 1590, 80], [-30, 1580, 80], [-16, 1400, 100]), liver: way([8, 1200, 85], [-30, 1150, 90], [-80, 1140, 110], [-60, 1180, 90]), gut: way([8, 1150, 80], [20, 1000, 120], [70, 930, 150], [-60, 900, 150], [-14, 1000, 100]), legL: way([8, 1050, 80], [60, 860, 100], [95, 600, 100], [95, 330, 90], [115, 600, 95], [50, 880, 90], [-10, 1050, 80]), legR: way([8, 1050, 80], [-60, 860, 100], [-95, 600, 100], [-95, 330, 90], [-115, 600, 95], [-60, 880, 90], [-14, 1050, 80]), armL: way([60, 1330, 90], [190, 1290, 90], [225, 1080, 90], [240, 900, 100], [215, 1080, 85], [170, 1280, 85]), armR: way([-60, 1330, 90], [-190, 1290, 90], [-225, 1080, 90], [-240, 900, 100], [-215, 1080, 85], [-170, 1280, 85]) }, names = Object.keys(LOOPS);
  for (const c of Object.values(LOOPS)) take(s.mesh(new THREE.TubeGeometry(c, s.low ? 40 : 90, 0.016, 6), '#c9665f', { opacity: 0.6, rough: 0.5, cast: false }));
  const feed = [[52, 1090, 92], [-48, 1090, 92]].map((q) => new THREE.CatmullRomCurve3([q, [q[0] * 0.3 - 12, 1080, 85], [-16, 1160, 85], [-16, 1230, 95], HEART].map((x) => new THREE.Vector3(...at(...x))))), nerve = [1, -1].map((k) => new THREE.CatmullRomCurve3([[0, 1520, 75], [0, 1420, 60], [0, 1250, 40], [k * 6, 1140, 45], [k * 48, 1094, 85]].map((q) => new THREE.Vector3(...at(...q))))); for (const c of nerve) take(s.mesh(new THREE.TubeGeometry(c, 40, 0.018, 6), 'nerve', { cast: false }));
  const N = 200, dots = take(s.many('ball', N, 'orange', { r: 0.047, cast: false })), D = Array.from({ length: N }, () => ({ on: 0 })), sugar = take(s.many('ball', 60, 'white', { r: 0.04, cast: false })), sparks = take(s.many('ball', 12, 'hot', { r: 0.06, cast: false })), v = new THREE.Vector3();
  const beast = take(dog(s, { h: 1.55 }), -4.6, 0, 0.6); beast.rotation.y = 0;
  // Three windows on the right: the eye, a vessel in a leg muscle and one in the gut.
  const WX = 3.1, eye = take(s.group(), WX, 5.05, 0), iris = [], ring = (r0, r1, name, z) => s.lathe([[r0, 0], [r1, 0.02]], name, { rot: [Math.PI / 2, 0, 0], at: [0, 0, z], seg: 56, cast: false }); lens(s, take, [WX, 5.05, 0], 0.76, '#e6b496', 0.35); const white = s.ball(0.69, 'white', { rough: 0.15 }); white.scale.z = 0.35; white.position.z = -0.12; eye.add(white); const irisM = s.disc(0.42, '#5e8a99', { rot: [0, 0, 0], at: [0, 0, 0.15], rough: 0.3 }); eye.add(irisM); for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.283, m = s.box(0.012, 0.2, 0.004, i % 2 ? '#3f6876' : '#86adb8', { r: 0, at: [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.155], rot: [0, 0, a - 1.571], cast: false }); eye.add(m); } const pupil = s.disc(1, 'black', { rot: [0, 0, 0], at: [0, 0, 0.165], rough: 0.2 }), shine = s.disc(0.05, 'white', { rot: [0, 0, 0], at: [-0.13, 0.15, 0.175], plain: true }); eye.add(pupil, shine); void iris; void ring;
  const vessel = (y, tint) => { lens(s, take, [WX, y, 0], 0.76, tint, 0.35); const g = take(s.group(), WX, y, 0), wall = s.ring(1, 0.16, '#cf6a62', { seg: 64 }), blood = s.disc(1, '#8f2a28', { rot: [0, 0, 0], at: [0, 0, -0.1] }), cells = s.many(bloodCell(s, { r: 0.12 }).geometry, 9, 'blood'); g.add(wall, blood, cells.mesh); return { g, wall, blood, cells }; }, musc = vessel(3.0, '#c9776f'), gut = vessel(0.95, '#e3b3a0');
  s.label('pupil', () => root.visible && [WX, 6.03, 0], { side: 'center', plain: true }); s.label('vessel in a leg muscle', () => root.visible && [WX, 4.02, 0], { side: 'center', plain: true }); s.label('vessel in the gut', () => root.visible && [WX, 1.97, 0], { side: 'center', plain: true });
  s.anchor('adrenal', () => root.visible && at(56, 1096, 100)); s.anchor('heartNote', () => root.visible && at(40, 1235, 150)); s.anchor('eyeNote', () => root.visible && [WX + 0.25, 4.95, 0.1]); s.anchor('brainNote', () => root.visible && at(20, 1600, 130)); s.anchor('liverNote', () => root.visible && at(-70, 1140, 160)); s.anchor('gutNote', () => root.visible && [WX - 0.5, 1.4, 0.1]);
  const REST = 0.11; let time = 0, on = false, nerves = 0, A = REST, cort = 0.12, hr = 68, sug = 5, beat = 0, clock = 0, hist = [], wideM = 0, wideG = 0, pup = 0, jump = 9;
  const q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  return {
    root, start() { time = 0; on = false; nerves = 0; A = REST; cort = 0.12; hr = 68; sug = 5; hist = []; jump = 9; D.forEach((d) => { d.on = 0; }); },
    scare() { this.start(); on = true; jump = 0; },
    update(dt, t) {
      const T = dt * 12; jump += dt; if (on) time += T; const f = p.fear / 100, t0 = time; // one second here is twelve real ones
      nerves = on ? f * Math.exp(-Math.max(0, t0 - 25) / 35) : 0; const give = on ? 0.011 * f * smooth(t0, 3, 12) * (1 - smooth(t0, 60, 150)) : 0; A += (give - (A - REST) * (Math.LN2 / 120)) * T; cort += ((on ? 0.75 * f * smooth(t0, 150, 800) : 0) + 0.12 - cort) * T * 0.004;
      const act = 1 - Math.exp(-(nerves * 0.9 + (A - REST) * 1.7)), hAct = p.block ? act * 0.12 : act; hr += (68 + 72 * hAct - hr) * Math.min(1, T / 9); sug += ((5 + 2.1 * (1 - Math.exp(-(A - REST) * 2))) - sug) * Math.min(1, T / 60);
      beat += (hr / 60) * dt; const b = beat % 1, sq = Math.exp(-(((b - 0.12) / 0.07) ** 2)) * (0.07 + 0.07 * hAct); heart.scale.setScalar(1 + 0.05 * hAct - sq); pup += (act - pup) * Math.min(1, dt * 3); wideM += (act - wideM) * Math.min(1, dt * 2); wideG += (act - wideG) * Math.min(1, dt * 2);
      pupil.scale.setScalar(lerp(0.13, 0.32, pup)); for (const [w, r] of [[musc, lerp(0.3, 0.52, wideM)], [gut, lerp(0.46, 0.2, wideG)]]) { w.wall.scale.set(r, r, 0.6); w.blood.scale.setScalar(r); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / 9) * r * 0.75; if (i / 9 > (r / 0.52) ** 2 * 1.05) { w.cells.hide(i); continue; } w.cells.turn(i, Math.cos(a + t * 0.4) * q, Math.sin(a + t * 0.4) * q, 0.02, 1, q0.setFromEuler(e0.set(1.3 + 0.3 * Math.sin(i), 0, i))); } w.cells.done(); }
      // The dog barks once and sits back.
      const lunge = smooth(jump, 0, 0.25) * (1 - smooth(jump, 1.2, 2.4)); beast.position.set(-4.35 + 1.2 * lunge, 0.22 * Math.sin(Math.min(1, jump / 0.5) * Math.PI) * (jump < 0.5 ? 1 : 0), 0.6); beast.walk?.(jump < 2.4 ? jump * 5 : 0); who.pose({ lArm: [-0.5 * lunge, 0, 0.12 + 0.5 * lunge], rArm: [-0.5 * lunge, 0, -0.12 - 0.5 * lunge], lFore: [-0.9 * lunge, 0, 0], rFore: [-0.9 * lunge, 0, 0], head: [-0.1 * lunge, -0.35 * lunge, 0] });
      const want = Math.round(clamp((A - 0.08) * 190, 0, N)); let have = 0; for (const d of D) if (d.on) have++; let more = want - have; const flow = 0.13 + 0.12 * act;
      D.forEach((d, i) => { if (!d.on) { if (more > 0 && rand() < 0.2) { more--; d.on = give > 0.0005 || rand() < 0.3 ? 1 : 2; d.u = 0; d.k = i % 2; d.l = names[Math.floor(rand() * 7)]; if (d.on === 2) d.u = rand(); } else { dots.hide(i); return; } } else if (more < 0 && d.on === 2 && rand() < 0.02) { more++; d.on = 0; dots.hide(i); return; } if (d.on === 1) { d.u += dt * 0.55; if (d.u >= 1) { d.on = 2; d.u = 0; d.l = names[Math.floor(rand() * 7)]; } feed[d.k].getPoint(Math.min(1, d.u), v); } else { d.u += dt * flow; if (d.u >= 1) { d.u = 0; d.l = names[Math.floor(rand() * 7)]; } LOOPS[d.l].getPoint(d.u, v); } dots.at(i, v.x + 0.02 * Math.sin(i), v.y + 0.02 * Math.cos(i * 2), v.z + 0.05); }); dots.done();
      const nS = Math.round((sug - 5) * 28); for (let i = 0; i < 60; i++) { if (i >= nS) { sugar.hide(i); continue; } const u = (t * 0.12 + i * 0.618) % 1, l = i % 3 ? LOOPS[['legL', 'legR', 'head'][i % 3]] : LOOPS.liver; l.getPoint(i % 3 ? u : 0.55 + 0.45 * u, v); sugar.at(i, v.x - 0.03, v.y, v.z + 0.07); } sugar.done();
      for (let i = 0; i < 12; i++) { const u = (t * 1.5 + i / 12) % 1; if (nerves < 0.06) { sparks.hide(i); continue; } nerve[i % 2].getPoint(u, v); sparks.at(i, v.x, v.y, v.z + 0.03); } sparks.done();
      if ((clock += dt) < 0.1) return; clock = 0; if (on || !hist.length) hist.push([time / 60, hr, A, cort]); if (time > 1800) on = false;
      s.read('a', on ? (time < 90 ? `${fmt(time)} seconds after the bark` : `${fmt(time / 60, 1)} minutes after the bark`) : 'A quiet afternoon'); s.read('b', `Adrenaline ${fmt(A / REST, 1)} times the resting level, sugar ${fmt(sug, 1)} mmol/l`); s.read('c', `Pulse ${fmt(hr)} a minute`); s.read('d', !on ? 'Press “Woof!”' : time < 12 ? 'Nerves act first, within a second' : A > 0.4 ? (p.block ? 'The heart does not hear it, the rest of the body does' : 'Ready to fight or to run') : cort > 0.3 ? 'Adrenaline is gone, the slower cortisol is at work' : 'It fades: half of it is gone after two minutes');
    },
    chart(ctx, w, h, c) {
      const X = Math.max(8, (hist.at(-1)?.[0] || 0) * 1.02), m = plot(ctx, { x: 58, y: 10, w: w - 74, h: h - 34, series: [{ data: hist.map(([a, , , d]) => [a, 40 + d * 130]), color: c.muted, width: 2 }, { data: hist.map(([a, , b]) => [a, 40 + (b / 1.0) * 105]), color: c.warn, width: 2.5 }, { data: hist.map(([a, b]) => [a, b]), color: c.hot, width: 2.5 }], xmin: 0, xmax: X, ymin: 40, ymax: 155, c, grid: 2 });
      label(ctx, '140', 52, m.my(140) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '68', 52, m.my(68) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'pulse', w - 18, 20, { color: c.hot, size: 12, align: 'right' }); label(ctx, 'adrenaline', w - 18, 36, { color: c.warn, size: 12, align: 'right' }); label(ctx, 'cortisol', w - 18, 52, { color: c.muted, size: 12, align: 'right' }); label(ctx, `minutes, 0 to ${fmt(X)}`, w - 18, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. who can read the message ----------

function keys(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(19), VY = 3.75, VR = 0.62, X = [-3.7, -1.85, 0, 1.85, 3.7];
  take(s.box(10, 0.16, 3, 'darkwood', { at: [0, 0.08, 0] })); { const pipe = take(s.group(s.cyl(VR, 10, '#c9665f', { arc: Math.PI, open: true, side: 'double', rot: [0, Math.PI / 2, 0], rough: 0.4 })), 0, VY, 0); pipe.rotation.z = Math.PI / 2; } for (const x of [-4.7, 4.7]) take(s.box(0.14, 3.2, 0.14, 'darkwood', { at: [x, 1.7, -0.55] }));
  // Each hormone has its own outline, and each lock takes only one of them.
  const SHAPE = { adrenaline: [{ ball: [0, 0, 0], r: 0.13 }, { limb: [[0.05, 0, 0], [0.24, 0, 0]], r: [0.07, 0.045] }], insulin: [{ ball: [-0.1, 0, 0], r: 0.12 }, { ball: [0.09, 0.05, 0], r: 0.125 }, { ball: [0.04, -0.1, 0], r: 0.1 }], growth: [{ limb: [[-0.18, -0.07, 0], [0.18, -0.07, 0]], r: 0.065 }, { limb: [[-0.18, 0.07, 0], [0.18, 0.07, 0]], r: 0.065 }, { limb: [[0.18, -0.07, 0], [0.18, 0.07, 0]], r: 0.06 }], thyroid: [{ ball: [-0.13, 0, 0], r: 0.095 }, { ball: [0.13, 0, 0], r: 0.095 }, { limb: [[-0.1, 0, 0], [0.1, 0, 0]], r: 0.05 }] }, geo = Object.fromEntries(Object.entries(SHAPE).map(([k, q]) => [k, s.sculpt(q, 'white', { cell: 0.028, melt: 0.05 }).geometry])), N = 46;
  const swarm = Object.fromEntries(Object.entries(geo).map(([k, g]) => [k, take(s.many(g, N, MAIL[k].col, { rough: 0.35 }))])), D = Array.from({ length: N }, () => ({ on: 0, x: rand.range(-5, 5), a: rand() * 6.28, r: Math.sqrt(rand()) * 0.42, spin: rand() * 6, t: 0 })), reds = take(s.many(bloodCell(s, { r: 0.2 }).geometry, 26, 'blood')), RB = Array.from({ length: 26 }, () => [rand.range(-5, 5), rand() * 6.28, Math.sqrt(rand()) * 0.36, rand() * 6]);
  const body = X.map((x, i) => { const [name, col] = CELLS[i], g = take(s.group(), x, 0, 0), m = s.sculpt([{ ball: [0, 1.25, 0], r: [0.78, 0.82, 0.6] }, { ball: [0.35, 0.75, 0], r: [0.42, 0.4, 0.45] }, { ball: [-0.36, 0.8, 0], r: [0.4, 0.4, 0.45] }, { ball: [0.1, 0.45, 5.1], r: 4.9, cut: true, melt: 0.06 }], col, { cell: 0.07, melt: 0.2, rough: 0.5 }); m.material = m.material.clone(); m.material.emissive = s.tone(col); m.material.emissiveIntensity = 0; g.add(m, s.ball(0.24, '#6f4a86', { at: [0.05, 1.1, 0.17] })); const locks = []; g.userData = { locks }; return { g, m, name, act: 0, tag: s.label(name, () => root.visible && [x, 0.42, 0.5], { side: 'bottom', plain: true }), say: s.label('', () => root.visible && [x, 2.95, 0.5], { side: 'top' }) }; });
  // Three locks on top of each cell: a stalk in the skin of the cell and a cup with the outline of its hormone.
  const cups = Object.fromEntries(Object.keys(SHAPE).map((k) => [k, s.sculpt([{ limb: [[0, -0.42, 0], [0, -0.06, 0]], r: [0.085, 0.1] }, { ball: [0, 0.06, 0], r: [0.3, 0.17, 0.2] }, ...SHAPE[k].map((q) => { const up = (v) => [v[0], v[1] * 1.0 + 0.2, v[2] + 0.04], grow2 = (r) => (Array.isArray(r) ? r.map((z) => z + 0.035) : r + 0.035); return { ...(q.ball ? { ball: up(q.ball) } : { limb: q.limb.map(up) }), r: grow2(q.r), cut: true, melt: 0.02 }; })], MAIL[k].col, { cell: 0.032, melt: 0.05, rough: 0.45 })])), SPOT = [[-0.46, 1.96], [0, 2.14], [0.46, 1.96]], locks = [];
  body.forEach((b, i) => { const mine = Object.keys(MAIL).filter((k) => MAIL[k].does[b.name]); SPOT.forEach(([dx, y], j) => { const k = mine[j % Math.max(1, mine.length)]; if (!k) return; const m = cups[k].clone(); m.position.set(X[i] + dx, y + 0.2, 0.28); m.rotation.z = -dx * 0.5; take(m); locks.push({ m, k, cell: i, x: X[i] + dx, y: y + 0.4, busy: null }); }); });
  const sparks = take(s.many('ball', 40, 'hot', { r: 0.045, cast: false })); let clock = 0;
  s.anchor('lockNote', () => root.visible && [X[0], 2.4, 0.5]); s.anchor('streamNote', () => root.visible && [0.9, VY, 0.4]); s.anchor('deaf', () => root.visible && [X[body.findIndex((b) => !MAIL[p.mail].does[b.name])] ?? X[4], 1.9, 0.45]);
  const q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  return {
    root, dress() { for (const [k, m] of Object.entries(swarm)) m.mesh.visible = k === p.mail; for (const l of locks) l.busy = null; for (const d of D) if (d.on) d.on = 0; body.forEach((b) => { b.act = 0; }); }, start() { this.dress(); },
    update(dt, t) {
      const M = swarm[p.mail], does = MAIL[p.mail].does; D.forEach((d, i) => {
        if (d.on === 0) { d.x += dt * 0.8; if (d.x > 5) d.x = -5; const y = VY + Math.sin(d.a) * d.r, z = Math.cos(d.a) * d.r * 0.7 - 0.05; M.turn(i, d.x, y, z, 1, q0.setFromEuler(e0.set(d.spin + t * 0.6, d.spin, t * 0.4 + d.spin))); if (rand() < dt * 0.35 && Math.abs(d.x) < 4.4) { const free = locks.filter((l) => !l.busy && Math.abs(l.x - d.x) < 0.8 && l.k === p.mail), wrong = locks.filter((l) => !l.busy && Math.abs(l.x - d.x) < 0.8 && l.k !== p.mail), l = free[0] || (rand() < 0.35 ? wrong[0] : null); if (l) { l.busy = d; d.on = 1; d.t = 0; d.l = l; d.from = [d.x, y, z]; d.good = l.k === p.mail; } } return; }
        const l = d.l; d.t += dt; const k = smooth(d.t, 0, 1.1), end = d.good ? l.y : l.y + 0.34; if (d.t < 1.1) M.turn(i, lerp(d.from[0], l.x, k), lerp(d.from[1], end, k), lerp(d.from[2], 0.33, k), 1, q0.setFromEuler(e0.set((1 - k) * d.spin, (1 - k) * d.spin, l.m.rotation.z))); else if (d.t < (d.good ? 4.2 : 1.5)) { M.turn(i, l.x, end, 0.33, 1, q0.setFromEuler(e0.set(0, 0, l.m.rotation.z))); if (d.good) body[l.cell].act = 1; } else { const u = smooth(d.t, d.good ? 4.2 : 1.5, d.good ? 5.4 : 2.7); if (l.busy === d) l.busy = null; M.turn(i, l.x + 0.3 * u, lerp(end, VY, u), 0.33 - 0.3 * u, 1, q0.setFromEuler(e0.set(u * 3, u * 2, 0))); if (u >= 1) { d.on = 0; d.x = l.x + 0.3; } } }); M.done();
      RB.forEach(([x0, a, r, f], i) => { let x = x0 + t * 0.8; x = ((((x + 5) % 10) + 10) % 10) - 5; reds.turn(i, x, VY + Math.sin(a) * r, Math.cos(a) * r - 0.15, 1, q0.setFromEuler(e0.set(1.2 + f, t * 0.5 + f, f))); }); reds.done();
      let n = 0; body.forEach((b, i) => { b.act *= Math.exp(-dt * 0.55); const a = clamp(b.act, 0, 1); b.m.material.emissiveIntensity = 0.35 * a; let y = 1, sx = 1; if (does[b.name]) { if (b.name === 'heart') { const w = Math.sin(t * (4 + 7 * a)); y = 1 + 0.05 * w; sx = 1 - 0.04 * w; } else if (b.name === 'bone') y = 1 + 0.08 * a; else if (b.name === 'muscle') sx = 1 + 0.05 * a; } b.g.scale.set(sx, y, 1); b.say.set(does[b.name] || 'hardly reacts'); b.say.show(a > 0.25 || !does[b.name]); for (let k = 0; k < 8; k++, n++) { if (a < 0.2) { sparks.hide(n); continue; } const u = (t * 0.9 + k / 8) % 1, an = k * 2.4; sparks.at(n, X[i] + Math.cos(an) * 0.45 * u, 1.85 - 1.0 * u + 0.1 * Math.sin(an), 0.32); } }); sparks.done();
      if ((clock += dt) < 0.15) return; clock = 0; const yes = CELLS.filter(([c]) => does[c]).length; s.read('a', `${MAIL[p.mail].label}, from the ${MAIL[p.mail].from}`); s.read('b', 'It drifts past every cell'); s.read('c', `${yes} of these 5 kinds of cells react strongly`); s.read('d', yes < 5 ? `The ${CELLS.filter(([c]) => !does[c]).map(([c]) => c).join(' and the ')} hardly react${yes === 4 ? 's' : ''} to it` : 'Nearly every cell of the body has this lock');
    },
    chart(ctx, w, h, c) { const X0 = 112, bw = (w - X0 - 16) / 5, H = (h - 26) / 4; CELLS.forEach(([n], i) => label(ctx, n, X0 + (i + 0.5) * bw, h - 7, { color: c.muted, size: 11, align: 'center' })); Object.entries(MAIL).forEach(([k, m], r) => { const y = 6 + r * H, on = k === p.mail; label(ctx, m.label, X0 - 12, y + H * 0.62, { color: on ? c.ink : c.muted, size: 12, align: 'right' }); CELLS.forEach(([n], i) => { ctx.globalAlpha = on ? 1 : 0.4; ctx.fillStyle = m.does[n] ? m.col : c.rule; const hh = m.does[n] ? H - 7 : 3; ctx.fillRect(X0 + i * bw + 4, y + (H - hh) / 2, bw - 8, hh); ctx.globalAlpha = 1; }); }); },
  };
}

// ---------- 3. growing up ----------

function grow(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(44), U = 5.0 / 180, DX = -3.35, C = [2.35, 2.75, 0], R = 2.05;
  // A door frame with a scale, and a child in front of it. 1 unit is 36 cm.
  take(s.box(4.2, 0.12, 2.6, 'planks', { at: [DX + 0.35, -0.06, 0.1] })); take(s.box(0.24, 5.7, 0.26, 'white', { at: [DX - 0.95, 2.85, -0.45] })); take(s.box(0.24, 5.7, 0.26, 'white', { at: [DX + 1.15, 2.85, -0.45] })); take(s.box(2.6, 0.26, 0.28, 'white', { at: [DX + 0.1, 5.8, -0.45] })); take(s.box(1.9, 5.65, 0.1, '#8fa9a4', { at: [DX + 0.1, 2.82, -0.52], rough: 0.6 })); for (const y of [1.45, 4.1]) take(s.box(1.35, 1.95, 0.05, '#9db5b0', { at: [DX + 0.1, y, -0.46], r: 0.03 })); take(s.ball(0.075, 'gold', { at: [DX + 0.85, 2.75, -0.38] }));
  for (let h = 80; h <= 190; h += 10) { take(s.box(h % 50 ? 0.12 : 0.22, 0.022, 0.02, 'black', { at: [DX - 0.95, h * U, -0.31] })); if (h % 50 === 0) s.label(`${h} cm`, () => root.visible && [DX - 1.1, h * U, -0.3], { side: 'left', plain: true }); }
  const looks = { girl: { shirt: '#c2608a', trousers: '#4d5f83', hair: 'darkwood', hairstyle: 'long' }, boy: { shirt: '#3f8f8b', trousers: '#5a5148', hair: 'brown' } }, kids = Object.fromEntries(['girl', 'boy'].flatMap((w) => [true, false].map((child) => { const m = take(person(s, { h: 1, child, ...looks[w] })); m.position.set(DX + 0.1, 0, 0.15); return [`${w}${child}`, m]; })));
  const bar = take(s.box(1.35, 0.05, 0.5, 'accent', { at: [DX - 0.25, 1, -0.05] })), tag = s.label('', () => root.visible && [DX + 0.5, bar.position.y + 0.02, 0.1], { side: 'right' });
  // The knee it belongs to (a real scan), and the window on the growth plate at the top of the shin bone.
  const knee = take(organ(s, 'knee', { size: 2.5, parts: { patella: false, tendon: false } }), -0.75, 2.45, 0.1); void knee; take(s.cyl(0.05, 1.1, 'steel', { at: [-0.75, 0.6, 0.1] })); take(s.cyl(0.62, 0.12, 'darkwood', { at: [-0.75, 0.06, 0.1] })); const mark = [-0.78, 2.05, 0.55]; take(s.ring(0.42, 0.028, 'accent', { at: mark })).scale.y = 0.4; const link = s.rope(1, 'iron', { r: 0.02 }); take(link.bodies.mesh); take(link.joints.mesh); link.set([[mark[0] + 0.42, mark[1], mark[2]], [C[0] - R - 0.04, C[1] + 0.15, 0]]);
  lens(s, take, C, R, '#d8909a', 0.7); take(s.cyl(0.07, 0.75, 'iron', { at: [C[0], 0.32, 0] })); take(s.cyl(0.7, 0.12, 'iron', { at: [C[0], 0.06, 0] }));
  // Cells of the plate, in columns: born flat at the top, larger further down, then replaced by bone.
  const COLS = 13, ROWS = 16, cells = take(s.many('ball', COLS * ROWS, '#a9d3d2', { r: 0.12, seg: 4 })), nuc = take(s.many('ball', COLS * ROWS, '#4f7f95', { r: 0.045, cast: false })), rods = take(s.many(new THREE.CapsuleGeometry(0.055, 0.3, 4, 10), 190, 'bone')), RD = Array.from({ length: 190 }, () => [rand.range(-1, 1), rand(), rand.range(-0.45, 0.1), rand.range(-0.35, 0.35), rand.range(0.7, 1.3)]), lid = take(s.many(new THREE.CapsuleGeometry(0.06, 0.26, 4, 10), 90, 'bone')), LD = Array.from({ length: 90 }, () => [rand.range(-1, 1), rand(), rand.range(-0.45, 0.1), rand() * 3.1]), gel = take(s.box(1, 1, 0.12, '#dcebea', { r: 0, cast: false, at: [C[0], C[1], -0.45] }));
  const mail = [['growth', '#3f8f5a'], ['sex', 'blue']].map(([, col]) => take(s.many('ball', 26, col, { r: 0.075, cast: false }))), MQ = Array.from({ length: 26 }, () => [rand.range(-1.45, 1.45), rand.range(-0.2, 1.7), rand.range(0, 0.12), rand() * 6]);
  s.label('bone end', () => root.visible && [C[0] + 1.4, C[1] + 1.62, 0], { side: 'right', plain: true }); s.label('cartilage', () => root.visible && open > 0.15 && [C[0] + 2.08, C[1] + 0.45, 0], { side: 'right', plain: true }); s.label('new bone', () => root.visible && [C[0] + 1.75, C[1] - 1.1, 0], { side: 'right', plain: true }); s.label('growth hormone', () => root.visible && [C[0] - 1.35, C[1] + 1.75, 0], { side: 'top', tone: 'good' }); s.label('sex hormones', () => root.visible && p.sex && level > 0.1 && [C[0] + 0.75, C[1] + 2.1, 0], { side: 'top', tone: 'physics' });
  let open = 1, level = 0, roll = 0, clock = 0, playing = false; const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), inR = (x, y) => Math.hypot(x, y) < R - 0.14;
  s.anchor('plateNote', () => root.visible && [C[0] - 0.9, C[1] + 0.35, 0.1]); s.anchor('column', () => root.visible && [C[0] + 0.02, C[1] + lerp(0, 0.7, open), 0.1]); s.anchor('fresh', () => root.visible && [C[0] - 0.35, C[1] - 0.95, 0.1]); s.anchor('ruler', () => root.visible && [DX - 0.95, 3.6, -0.28]); s.anchor('person', () => root.visible && [DX + 0.25, bar.position.y * 0.72, 0.4]);
  return {
    root, play() { playing = true; }, start() { playing = false; },
    update(dt, t) {
      if (playing) { s.set('age', Math.min(20, p.age + dt * 0.95)); if (p.age >= 20) playing = false; } const h = height(p.who, p.age, p.sex), v = Math.max(0, pace(p.who, p.age, p.sex)), child = p.age < KIDS[p.who].peak + 0.4; for (const [k, m] of Object.entries(kids)) { m.visible = k === `${p.who}${child}`; if (m.visible) { m.scale.setScalar((h * U) / 1.7); m.pose({ lArm: [0.05 * Math.sin(t), 0, 0.12], rArm: [-0.05 * Math.sin(t), 0, -0.12] }); } } bar.position.y = h * U + 0.03; tag.set(`${fmt(h)} cm`);
      open += (plateOpen(p.who, p.age, p.sex) - open) * Math.min(1, dt * 4); level = p.sex ? smooth(p.age, KIDS[p.who].peak - 2.6, KIDS[p.who].peak + 1.5) : 0; roll += dt * v * 0.045 * (open > 0.03 ? 1 : 0);
      // The plate lies between top and foot; it gets thinner when it closes and is bone in the end.
      const top = lerp(0.0, 0.95, open), foot = lerp(0.0, -0.55, open), H = top - foot, step = H / (ROWS - 1); for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const i = c * ROWS + r, f = (r + (roll * 6) % 1) / ROWS, y = top - f * H, x = (c - (COLS - 1) / 2) * 0.29 + 0.03 * Math.sin(c * 5 + r), big = smooth(f, 0.45, 0.9); if (open < 0.06 || !inR(x, y)) { cells.hide(i); nuc.hide(i); continue; } const flat = lerp(0.42, 1.12, big) * (f < 0.12 ? 0.8 : 1), k = Math.min(1.15, 0.75 + 0.5 * big) * clamp(open * 1.6, 0.3, 1) * (f > 0.95 ? 1 - (f - 0.95) * 12 : 1); cells.turn(i, C[0] + x, C[1] + y, -0.12, [k * 1.02, k * flat, k], q0.identity()); nuc.at(i, C[0] + x + 0.01, C[1] + y, 0.0, k * (1 - 0.3 * big)); } cells.done(); nuc.done(); void step;
      gel.visible = open > 0.06; gel.scale.set(2 * Math.sqrt(R * R - 0.9) * 0.98, Math.max(0.01, H + 0.16), 1); gel.position.y = C[1] + (top + foot) / 2;
      RD.forEach(([x, y0, z, a, l], i) => { const depth = R + foot + 0.02, y = foot - 0.1 - (((y0 + roll * 0.55) % 1) * depth), X = x * R; if (!inR(X, y)) { rods.hide(i); return; } rods.turn(i, C[0] + X, C[1] + y, z - 0.08, [1, l, 1], q0.setFromEuler(e0.set(0, 0, a))); }); rods.done();
      LD.forEach(([x, y0, z, a], i) => { const y = top + 0.14 + y0 * (R - top), X = x * R; if (!inR(X, y)) { lid.hide(i); return; } lid.turn(i, C[0] + X, C[1] + y, z - 0.08, 1, q0.setFromEuler(e0.set(0, 0, a))); }); lid.done();
      const nG = Math.round(26 * clamp(0.25 + v / 11, 0, 1)), nX = Math.round(26 * level); MQ.forEach(([x, y, z, f], i) => { const wob = [0.12 * Math.sin(t * 0.7 + f), 0.1 * Math.cos(t * 0.8 + f)]; if (i < nG) mail[0].at(i, C[0] + x + wob[0], C[1] + y * 0.9 + wob[1], 0.08 + z); else mail[0].hide(i); if (i < nX) mail[1].at(i, C[0] - x + wob[1], C[1] + 1.4 - y * 0.95 + wob[0], 0.1 + z); else mail[1].hide(i); }); mail.forEach((m) => m.done());
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${p.who === 'girl' ? 'Girl' : 'Boy'}, ${fmt(p.age, 1)} years, ${fmt(h)} cm`); s.read('b', level < 0.05 ? 'Growth hormone, no sex hormones yet' : `Growth hormone and ${p.who === 'girl' ? 'oestrogen' : 'testosterone'}`); s.read('c', `Growing ${fmt(v, 1)} cm a year`); s.read('d', open < 0.08 ? 'The plate has turned to bone: the end of growing' : !p.sex && p.age > KIDS[p.who].peak ? 'No spurt, but the plate stays open' : v > 6.3 && p.age > 9 ? 'The spurt: cells divide fast' : p.age > KIDS[p.who].peak ? 'The plate gets thin' : 'The steady pace of childhood');
    },
    chart(ctx, w, h, c) {
      const line = (who, sex) => Array.from({ length: 71 }, (_, i) => [6 + i * 0.2, Math.max(0, pace(who, 6 + i * 0.2, sex))]), other = p.who === 'girl' ? 'boy' : 'girl', m = plot(ctx, { x: 58, y: 12, w: w - 74, h: h - 38, series: [{ data: line(other, true), color: c.rule, width: 2 }, ...(p.sex ? [] : [{ data: line(p.who, true), color: c.muted, width: 1.5, dash: [4, 4] }]), { data: line(p.who, p.sex), color: c.accent, width: 2.6 }], xmin: 6, xmax: 20, ymin: 0, ymax: 9, c, grid: 3 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(m.mx(p.age), m.my(Math.max(0, pace(p.who, p.age, p.sex))), 5.5, 0, 7); ctx.fill();
      label(ctx, '9 cm', 52, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'growth in a year', 64, 24, { color: c.ink, size: 12 }); label(ctx, other === 'boy' ? 'boys' : 'girls', m.mx(KIDS[other].peak + (other === 'boy' ? 1.2 : -2.4)), m.my(7.4), { color: c.muted, size: 11 }); for (const a of [6, 10, 14, 18]) label(ctx, `${a}`, m.mx(a), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'age', w - 18, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
