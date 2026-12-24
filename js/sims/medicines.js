// What happens to a pill: it dissolves, crosses into the blood, works, and is taken apart again. Three scenes: the level in
// the blood over two days, a painkiller in the enzyme it blocks, and tablets that must be swallowed whole.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, organ, cup, table, chair } from '../sim/props.js';

const TAU = Math.PI * 2, smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

// A painkiller of the ibuprofen kind. It spreads through about 10 litres and helps between 10 and 50 mg per litre.
const V = 10, HELP = 10, TOO = 50, DAYS = 48, STEP = 0.02; // litres, mg/L, mg/L, hours shown, hours per step
const KA = { plain: 1.9, coated: 1.9, slow: 0.22 }; // per hour: how fast the drug leaves the gut (chosen to give the measured peak times)
const DELAY = { plain: 0, coated: 1.6, slow: 0 }; // hours before a coated tablet opens, in the gut and not in the stomach
const FOOD = 0.45; // food slows the way out of the stomach: t_max about twice as late (Moore et al. 2015)

/** The level in the blood, mg per litre, over two days. Doses of `dose` mg every `every` hours. */
function curve({ dose, every, half, food, form = 'plain', crush = false }) {
  const ke = Math.log(2) / half, out = []; let A = 0, C = 0, next = 0, t = 0;
  const ka = (crush && form === 'slow' ? KA.plain * 1.4 : KA[form]) * (food ? FOOD : 1), wait = crush ? 0 : DELAY[form] * (food ? 1.4 : 1);
  const queue = [];
  for (; t <= DAYS; t += STEP) {
    if (t >= next - 1e-9 && next < DAYS) { queue.push(next + wait); next += every; }
    while (queue.length && queue[0] <= t + 1e-9) { A += dose; queue.shift(); }
    const moved = A * ka * STEP; A -= moved; C += moved / V - C * ke * STEP;
    out.push([t, Math.max(0, C), A + queue.length * dose]);
  }
  return out;
}
const row = (line, t) => line[clamp(Math.round(t / STEP), 0, line.length - 1)];
const at = (line, t) => row(line, t)[1];

export default {
  id: 'medicines',
  label: 'A see-through person with stomach, liver and kidneys, and the dots of a swallowed tablet on their way into the blood',
  shadow: 7,
  views: {
    home: { from: [0.4, 3.4, 11.6], at: [0.2, 2.2, 0], tall: true },
    body: { from: [-1.2, 3.2, 6.6], at: [-1.6, 2.3, 0.2], tall: true },
    gut: { from: [-1.3, 3.0, 4.6], at: [-1.75, 2.35, 0.3] },
    liver: { from: [-0.7, 2.9, 4.8], at: [-1.6, 2.1, 0.4] },
    knee: { from: [0.6, 2.6, 7.6], at: [-0.6, 1.9, 0] },
    enzyme: { from: [2.6, 2.6, 6.2], at: [2.5, 2.1, 0] },
    tablets: { from: [0.2, 2.9, 7.0], at: [0.2, 1.75, 0] },
    close: { from: [-0.6, 2.2, 4.0], at: [-0.9, 1.72, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'blood', options: [{ value: 'blood', label: 'In the blood', view: 'home' }, { value: 'pain', label: 'How it finds the pain', view: 'knee' }, { value: 'whole', label: 'Swallow it whole', view: 'tablets' }] },
    dose: { label: 'One tablet', min: 100, max: 800, step: 100, value: 400, unit: 'mg', digits: 0, when: (p) => p.mode === 'blood' },
    every: { label: 'A tablet every', min: 4, max: 24, step: 2, value: 8, unit: 'hours', digits: 0, when: (p) => p.mode === 'blood' },
    half: { label: 'Half-life in the body', min: 1, max: 12, step: 0.5, value: 2, unit: 'hours', digits: 1, when: (p) => p.mode !== 'pain' },
    hour: { label: 'Hours since the first tablet', min: 0, max: 48, step: 0.5, value: 6, unit: 'h', digits: 1, when: (p) => p.mode !== 'pain' },
    place: { label: 'Look at', value: 'sore', options: [{ value: 'sore', label: 'The sore knee' }, { value: 'well', label: 'The healthy one' }], when: (p) => p.mode === 'pain' },
    pill: { label: 'Painkiller in the blood', value: true, when: (p) => p.mode === 'pain' },
    form: { label: 'Kind of tablet', value: 'coated', options: [{ value: 'plain', label: 'Plain' }, { value: 'coated', label: 'With a coat' }, { value: 'slow', label: 'Slow release' }], when: (p) => p.mode === 'whole' },
    crush: { label: 'Crushed before swallowing', value: false, when: (p) => p.mode === 'whole' },
  },
  actions: { take: { label: 'Swallow a tablet', primary: true }, day: 'Run a whole day', again: 'Start again' },
  readouts: {
    a: { blood: 'Time since the first tablet', pain: 'Painkiller in the blood', whole: 'Time since the tablet' },
    b: { blood: 'Still in the stomach', pain: 'Enzyme at work here', whole: 'Where the tablet is' },
    c: { blood: 'In the blood', pain: 'Messengers of pain made', whole: 'In the blood' },
    d: { blood: 'What it does', pain: 'What you feel', whole: 'What it does' },
  },
  notes: {
    stomach: { title: 'The stomach', text: 'The tablet falls apart here. Almost nothing crosses into the blood from the stomach itself.' },
    gutwall: { title: 'The gut wall', text: 'Here the drug crosses into the blood, molecule by molecule, in the first hour or two.' },
    liver: { title: 'The liver', text: 'It takes the drug apart. The kidneys then wash the pieces out in the urine.' },
    cox: { title: 'The enzyme', text: 'It makes the messengers that turn a bruise into pain. The painkiller plugs its tunnel.' },
    sore: { title: 'The sore place', text: 'Hurt tissue switches this enzyme on. That is why the drug does most where it is needed.' },
    coat: { title: 'The coat', text: 'It survives the acid of the stomach and opens only further down, in the gut.' },
    matrix: { title: 'Slow release', text: 'The drug sits in a sponge of plastic and seeps out over many hours.' },
  },
  anchors: ['tablet', 'blood', 'tunnel', 'knee', 'crushed', 'spoon', 'pill', 'sore'],
  chart: { height: 146, label: 'The drug in the blood over two days, or the messengers of pain at the knee' },

  build(s) {
    const { p } = s, scenes = { blood: inside(s), pain: joint(s), whole: desk(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, form() { scenes.whole.start(); }, crush() { scenes.whole.start(); } },
      act: {
        take() { if (p.mode === 'pain') s.set('mode', 'blood'); scenes[p.mode].start(); },
        day() { if (p.mode === 'pain') s.set('mode', 'blood'); scenes[p.mode].run(26); },
        again() { for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Both pill scenes draw the same chart: the level in the blood against time. */
function level(ctx, w, h, c, line, now, p, { marks = [] } = {}) {
  const top = Math.max(TOO * 1.2, Math.max(...line.map((d) => d[1])) * 1.15), { mx, my } = plot(ctx, { x: 60, y: 10, w: w - 76, h: h - 34, c, grid: 3, xmin: 0, xmax: DAYS, ymin: 0, ymax: top, series: [{ data: line.filter((d) => d[0] <= now), color: c.hot, width: 2.8 }, { data: line, color: c.faint, width: 1.4, dash: [4, 4] }] });
  ctx.fillStyle = c.good; ctx.globalAlpha = 0.12; ctx.fillRect(mx(0), my(Math.min(top, TOO)), w - 76, my(HELP) - my(Math.min(top, TOO))); ctx.globalAlpha = 1;
  label(ctx, 'helps', 54, my((HELP + Math.min(top, TOO)) / 2) + 4, { color: c.good, size: 11, align: 'right' }); label(ctx, 'too much', 54, my(TOO) - 5, { color: c.bad, size: 11, align: 'right' }); label(ctx, '0', 54, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx(now), 10); ctx.lineTo(mx(now), h - 26); ctx.stroke();
  for (const m of marks) { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(m), h - 28, 3.5, 0, TAU); ctx.fill(); }
  for (const t of [0, 12, 24, 36, 48]) label(ctx, t ? `${t} h` : '0', mx(t), h - 9, { color: c.muted, size: 11, align: 'center' });
  const words = `${fmt(at(line, now), 1)} mg per litre`, wide = words.length * 6.6; ctx.fillStyle = c.paper; ctx.globalAlpha = 0.85; ctx.fillRect(w - 24 - wide, 11, wide + 8, 18); ctx.globalAlpha = 1; label(ctx, words, w - 20, 24, { color: c.ink, size: 12, align: 'right' }); void p;
}

// ---------- the drug in the body ----------

function inside(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(5);
  const glassy = s.mat(s.c.dark ? 'skin' : '#8a6a58', { opacity: s.c.dark ? 0.17 : 0.24, rough: 0.3 });
  const you = take(person(s, { h: 3.6, shirt: glassy, trousers: glassy, skin: glassy, hair: glassy, hairstyle: 'bald' }), -1.7, 0, 0);
  you.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  const inner = s.group(); take(inner, -1.7, 0, 0);
  const gut = organ(s, ['stomach', 'smallIntestine', 'liver'], { size: 1.45, at: 0 }); inner.add(gut); gut.position.set(0, 2.25, 0.02);
  const kid = organ(s, 'urinary', { size: 1.45 }); inner.add(kid); kid.position.set(0, 2.25, -0.1);
  const N = 150, dots = take(s.many('ball', N, 'accent', { r: 0.045, cast: false })), gold = s.tone('orange'), mine = s.tone('accent'), gone = s.tone('muted');
  // Places for the dots: in the stomach, spread through the body, and on the way out.
  const belly = Array.from({ length: N }, () => [rand.range(-0.25, 0.25), 2.55 + rand.range(-0.2, 0.2), rand.range(-0.1, 0.25)]);
  const body = Array.from({ length: N }, () => { const u = rand(); if (u < 0.55) return [rand.range(-0.42, 0.42), rand.range(1.95, 3.0), rand.range(-0.15, 0.3)]; if (u < 0.8) return [rand.range(-0.75, 0.75) * (rand() < 0.5 ? 1 : -1) * 0.8, rand.range(2.1, 3.1), rand.range(-0.1, 0.2)]; return [rand.range(-0.3, 0.3), rand.range(0.5, 1.9), rand.range(-0.1, 0.2)]; });
  const drain = Array.from({ length: N }, () => [rand.range(-0.2, 0.2), 1.55 + rand.range(-0.25, 0.1), rand.range(-0.1, 0.2)]);
  const tab = take(s.cyl(0.14, 0.07, 'white', { rough: 0.5 })); const mug = take(cup(s, { r: 0.22, h: 0.34, drink: 'water', level: 0.6 }), 0.55, 1.5, 0.5);
  take(table(s, { w: 2.2, d: 1.2, h: 0.12, y: 1.5, legs: 1.38 }), 0.55, 0, 0.5);
  s.label('stomach', on(() => [-1.35, 2.62, 0.35]), { side: 'right', plain: true }); s.label('liver', on(() => [-2.25, 2.72, 0.35]), { side: 'left', plain: true }); s.label('kidneys', on(() => [-2.3, 2.05, 0.1]), { side: 'left', plain: true });
  s.anchor('stomach', on(() => [-1.62, 2.58, 0.3])); s.anchor('gutwall', on(() => [-1.55, 2.15, 0.3])); s.anchor('liver', on(() => [-2.05, 2.68, 0.3])); s.anchor('tablet', on(() => tab.position)); s.anchor('blood', on(() => [-1.3, 2.95, 0.3]));
  let line = curve({ dose: p.dose, every: p.every, half: p.half, food: false, form: 'plain' }), key = '', clock = 0;
  const redo = () => { const k = `${p.dose}|${p.every}|${p.half}`; if (k === key) return; key = k; line = curve({ dose: p.dose, every: p.every, half: p.half, food: false, form: 'plain' }); };
  return {
    root,
    start() { }, run() { },
    update(dt, t) {
      redo(); const now = p.hour, r2 = row(line, now), C = r2[1], inGut = r2[2], inBlood = C * V;
      const taken = (Math.floor(now / p.every) + 1) * p.dose, gone2 = Math.max(0, taken - inBlood - inGut);
      const nb = Math.round(clamp(inBlood / 12, 0, N * 0.75)), ng = Math.round(clamp(inGut / 12, 0, N * 0.6)), no = Math.round(clamp(gone2 / 60, 0, N * 0.3));
      let k = 0; for (let i = 0; i < ng && k < N; i++) { const [x, y, z] = belly[i]; dots.at(k, -1.7 + x, y + 0.03 * Math.sin(t * 2 + i), z, 1).tint(k++, gold); }
      for (let i = 0; i < nb && k < N; i++) { const [x, y, z] = body[i]; dots.at(k, -1.7 + x + 0.04 * Math.sin(t * 1.3 + i), y + 0.05 * Math.sin(t * 0.9 + i * 2), z, 1).tint(k++, mine); }
      for (let i = 0; i < no && k < N; i++) { const [x, y, z] = drain[i]; dots.at(k, -1.7 + x, y, z, 0.8).tint(k++, gone); }
      dots.show(k).done();
      const since = now % p.every; tab.visible = since < 0.5; tab.position.set(-1.62, lerp(3.05, 2.6, smooth(since, 0, 0.5)), 0.3);
      you.pose({ rArm: [since < 0.5 ? -2.2 : -0.1, 0, -0.14], rFore: [since < 0.5 ? -1.6 : -0.3, 0, 0], lArm: [0, 0, 0.12], head: [since < 0.5 ? -0.25 : 0, 0, 0] });
      void mug;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${fmt(now, 1)} hours, tablet ${fmt(Math.floor(now / p.every) + 1)}`); s.read('b', `${fmt(inGut)} mg`); s.read('c', `${fmt(C, 1)} mg per litre, about ${fmt(inBlood)} mg in all`); s.read('d', C > TOO ? 'More than is good for you' : C >= HELP ? 'Enough to help' : C > HELP / 3 ? 'Fading: the pain comes back' : now < 0.6 ? 'Not yet in the blood' : 'Too little to help'); }
    },
    chart(ctx, w, h, c) { level(ctx, w, h, c, line, p.hour, p, { marks: Array.from({ length: Math.ceil(DAYS / p.every) }, (_, i) => i * p.every) }); },
  };
}

// ---------- the painkiller at the knee ----------

function joint(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(12);
  take(table(s, { w: 5, d: 2.4, h: 0.14, y: 1.4, legs: 1.26 }), -0.6, 0, -0.2);
  const knee = organ(s, 'knee', { size: 2.2 }); take(knee, -0.9, 2.1, 0); knee.rotation.y = 0.5;
  const sore = s.glow('red', 1.9, { opacity: 0 }); take(sore, -0.78, 2.05, 0.35);
  // The enzyme under the magnifier: a blob with a tunnel, and the painkiller that plugs it.
  const O = [2.5, 2.1, 0], R = 1.45, glass = s.group(); take(glass, ...O); glass.add(s.cyl(R, 0.05, s.c.dark ? '#312b33' : '#f3eef6', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.45], r: 0 }), s.ring(R + 0.04, 0.07, 'darkwood'), s.cyl(0.09, 0.9, 'darkwood', { at: [0, -R - 0.38, 0] }), s.cyl(0.5, 0.11, 'darkwood', { at: [0, -R - 0.5, 0] }));
  const cox = s.sculpt([{ ball: [0, 0, 0], r: 0.72 }, { ball: [0.5, 0.35, 0], r: 0.5, melt: 0.3 }, { ball: [-0.45, 0.3, 0.1], r: 0.45, melt: 0.3 }, { limb: [[0, 0.12, 0.95], [0, 0.05, -0.1]], r: [0.19, 0.14], cut: true, melt: 0.04 }], 'teal', { cell: 0.03, melt: 0.12, rough: 0.45 }); glass.add(cox); cox.position.set(0, 0.1, 0);
  const plug = s.sculpt([{ ball: [0, 0, 0], r: 0.13 }, { limb: [[0, 0, 0], [0.02, 0.0, 0.3]], r: [0.1, 0.085] }], 'blue', { cell: 0.02, melt: 0.04, rough: 0.4 }); glass.add(plug);
  const NM = 26, msg = s.many('ball', NM, 'orange', { r: 0.07, cast: false }); glass.add(msg.mesh); const mm = Array.from({ length: NM }, () => ({ live: false, x: 0, y: 0, vx: 0, vy: 0 }));
  const NP = 14, pills = s.many('ball', NP, 'blue', { r: 0.075, cast: false }); glass.add(pills.mesh); const pp = Array.from({ length: NP }, () => ({ x: rand.range(-1.2, 1.2), y: rand.range(-1.2, 1.2), vx: rand.range(-0.3, 0.3), vy: rand.range(-0.3, 0.3) }));
  s.label('the enzyme', on(() => [O[0] - 0.1, O[1] + 1.1, O[2]]), { side: 'top', plain: true }); s.label('knee', on(() => [-0.9, 3.15, 0.2]), { side: 'top' });
  s.anchor('cox', on(() => [O[0], O[1] + 0.45, O[2] + 0.3])); s.anchor('tunnel', on(() => [O[0] + 0.02, O[1] + 0.3, O[2] + 0.35])); s.anchor('sore', on(() => [-0.78, 2.3, 0.4])); s.anchor('knee', on(() => [-0.9, 2.1, 0.45]));
  let clock = 0, made = 0, plugged = 0, log = [], t0 = 0;
  return {
    root, start() { log = []; t0 = 0; }, run() { },
    update(dt, t) {
      t0 += dt; const busy = p.place === 'sore' ? 1 : 0.12, block = p.pill ? 0.85 : 0;
      plugged += ((p.pill ? 1 : 0) - plugged) * Math.min(1, dt * 2);
      plug.position.set(0.02, 0.15 + (1 - plugged) * 0.5, lerp(1.3, 0.42, plugged)); plug.rotation.x = (1 - plugged) * 0.9;
      cox.scale.setScalar(1 + 0.02 * Math.sin(t * 2));
      sore.material.opacity = p.place === 'sore' ? 0.42 + 0.06 * Math.sin(t * 2.2) : 0;
      const rate = busy * (1 - block) * 9; made += rate * dt;
      for (const m of mm) { if (!m.live) continue; m.x += m.vx * dt; m.y += m.vy * dt; if (Math.hypot(m.x, m.y) > R - 0.1) m.live = false; }
      if (rand() < rate * dt) { const m = mm.find((q) => !q.live); if (m) { const a = rand.range(-1.1, 1.1); Object.assign(m, { live: true, x: 0.02, y: 0.3, vx: Math.sin(a) * 0.8, vy: Math.cos(a) * 0.8 }); } }
      let k = 0; for (const m of mm) if (m.live) msg.at(k++, m.x, m.y, 0.55, 1); msg.show(k).done();
      let q = 0; for (const a of pp) { a.x += a.vx * dt; a.y += a.vy * dt; if (Math.abs(a.x) > 1.25) a.vx *= -1; if (Math.abs(a.y) > 1.25) a.vy *= -1; if (p.pill) pills.at(q++, a.x, a.y, -0.1, 1); } pills.show(q).done();
      if (log.length === 0 || t0 - log.at(-1)[0] > 0.2) log.push([t0, busy * (1 - block)]); if (log.length > 200) log.shift();
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', p.pill ? 'about 25 mg per litre' : 'none'); s.read('b', p.place === 'sore' ? 'switched on by the injury' : 'ticking over quietly'); s.read('c', `${fmt(rate, 1)} a second, of ${fmt(busy * 9, 1)} without the drug`); s.read('d', p.place === 'well' ? 'Nothing: there was no pain here' : p.pill ? 'The sore knee hurts much less' : 'The knee throbs'); }
    },
    chart(ctx, w, h, c) {
      const X = 128, W = w - X - 90, H = h - 40, here = p.place === 'sore' ? (p.pill ? 1 : 0) : 2, bars = [['the sore knee', 1, c.hot], ['with the painkiller', 1 - 0.85, c.good], ['the healthy knee', 0.12, c.muted]];
      bars.forEach(([name, v, col], i) => { const y = 18 + i * 34; ctx.globalAlpha = i === here ? 1 : 0.35; ctx.fillStyle = col; ctx.fillRect(X, y, Math.max(2, W * v), 20); label(ctx, name, X - 8, y + 15, { color: c.ink, size: 12, align: 'right' }); label(ctx, `${fmt(v * 9, 1)} a second`, X + Math.max(2, W * v) + 8, y + 15, { color: c.muted, size: 11 }); ctx.globalAlpha = 1; if (i === here) { ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.strokeRect(X - 1.5, y - 2.5, Math.max(2, W * v) + 3, 25); } });
      label(ctx, 'messengers of pain made in this tissue', X + W, h - 8, { color: c.muted, size: 11, align: 'right' }); void H;
    },
  };
}

// ---------- tablets that must stay whole ----------

function desk(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(21);
  take(table(s, { w: 5.4, d: 2.6, h: 0.16, y: 1.5, legs: 1.34 }), 0, 0, 0); take(chair(s, { h: 2.1 }), -2.0, 0, -1.4);
  const board = take(s.box(2.2, 0.08, 1.2, 'wood', { r: 0.02 }), -0.9, 1.58, 0.2);
  // One tablet in three kinds. The coat is a shiny skin, the slow one a sponge with holes.
  const core = s.cyl(0.3, 0.14, '#f2efe6', { rough: 0.55 }), coat = s.cyl(0.315, 0.155, '#d9892f', { rough: 0.2 }), slow = s.group(s.cyl(0.3, 0.14, '#cdbfae', { rough: 0.85 }));
  for (let i = 0; i < 26; i++) { const a = rand.range(0, TAU), r = rand.range(0.05, 0.26); slow.add(s.ball(0.03, '#8f8577', { at: [Math.cos(a) * r, rand.range(-0.05, 0.05), Math.sin(a) * r] })); }
  const whole = s.group(core, coat, slow); take(whole, -0.9, 1.69, 0.2);
  const NC = 60, crumbs = take(s.many('ball', NC, 'white', { r: 0.045 })), bits = Array.from({ length: NC }, () => { const a = rand.range(0, TAU), r = rand.range(0.05, 0.42); return [Math.cos(a) * r, Math.sin(a) * r * 0.5]; });
  const spoon = s.group(s.lathe([[0.001, 0], [0.18, 0.02], [0.2, 0.09], [0.0, 0.09]], 'steel', { rough: 0.25, metal: 0.8 }), s.cyl(0.035, 0.7, 'steel', { at: [0.42, 0.03, 0], rot: [0, 0, Math.PI / 2], rough: 0.25, metal: 0.8 })); take(spoon, -0.1, 1.6, 0.55); spoon.rotation.y = -0.4;
  const mug = take(cup(s, { r: 0.26, h: 0.4, drink: 'water', level: 0.65 }), 1.5, 1.58, 0.3);
  s.label('stomach acid', on(() => false), { plain: true });
  s.anchor('pill', on(() => [-0.9, 1.85, 0.2])); s.anchor('crushed', on(() => [-0.9, 1.68, 0.2])); s.anchor('spoon', on(() => [-0.1, 1.72, 0.55])); s.anchor('coat', on(() => [-0.58, 1.7, 0.2])); s.anchor('matrix', on(() => [-1.22, 1.7, 0.2]));
  let line = curve({ dose: 400, every: 24, half: 2, food: false, form: 'coated' }), key = '', clock = 0;
  const redo = () => { const k = `${p.half}|${p.form}|${p.crush}`; if (k === key) return; key = k; line = curve({ dose: p.form === 'slow' ? 800 : 400, every: 24, half: p.half, food: false, form: p.form, crush: p.crush }); };
  return {
    root,
    start() { }, run() { },
    update(dt, t) {
      redo(); const now = p.hour;
      core.visible = !p.crush && p.form === 'plain'; coat.visible = !p.crush && p.form === 'coated'; slow.visible = !p.crush && p.form === 'slow';
      let k = 0; if (p.crush) for (const [x, z] of bits) crumbs.at(k++, -0.9 + x, 1.645 + 0.01 * Math.sin(x * 20), 0.2 + z, 0.7 + 0.5 * Math.abs(Math.sin(x * 30))); crumbs.show(k).done();
      spoon.position.set(-0.1 + (p.crush ? -0.5 : 0), 1.6 + (p.crush ? 0.08 : 0), 0.55 + (p.crush ? -0.3 : 0)); spoon.rotation.z = p.crush ? 0.5 : 0;
      whole.rotation.y = t * 0.3; void mug;
      const C = at(line, now), peak = Math.max(...line.map((d) => d[1]));
      if ((clock -= dt) < 0) {
        clock = 0.12; s.read('a', `${fmt(now, 1)} hours`); s.read('b', p.crush ? 'in pieces, nothing left to hold it back' : p.form === 'coated' ? (now < DELAY.coated ? 'still closed, in the stomach' : 'open, in the gut') : p.form === 'slow' ? 'seeping out of the sponge' : 'falling apart in the stomach'); s.read('c', `${fmt(C, 1)} mg per litre, of ${fmt(p.form === 'slow' ? 800 : 400)} mg in the tablet`);
        s.read('d', peak > TOO ? 'The peak is far too high: a crushed tablet gives its whole load at once' : C >= HELP ? 'In the helpful band' : now < 0.5 ? 'Not yet in the blood' : C > HELP / 3 ? 'Fading' : 'Too little to help');
      }
    },
    chart(ctx, w, h, c) { level(ctx, w, h, c, line, p.hour, p, { marks: [0] }); },
  };
}
