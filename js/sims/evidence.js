// How we know. A medicine trial with people who may recover anyway, the same trial repeated 200 times
// to show what luck alone can do, and a stopwatch whose readings are nudged about by many small errors.
import { fmt, clamp } from '../kit.js';

const ANYWAY = 0.4; // share of these patients who get well without any medicine
const REPEATS = 200;
const ROWS = 16, BIN = 0.05; // 16 nudges of ± half a bin: readings spread by 0.10 s, as measured for real timekeepers
const TRUE_T = 2; // seconds, a pendulum 0.994 m long

export default {
  id: 'evidence',
  label: 'Two groups of patients in a medicine trial, some of whom get up again as they recover',
  shadow: 7,
  views: {
    home: { from: [0, 5.8, 9.6], at: [0, 0.8, 0] },
    one: { from: [-1.5, 1.5, 4.6], at: [-2.3, 0.45, 1.1] },
    luck: { from: [2.2, 3.1, 10.8], at: [0, 1.75, 0] },
    measure: { from: [1, 2.9, 10.6], at: [0, 2.25, 0] },
    pegs: { from: [2.2, 3.4, 6.4], at: [1.5, 3, 0] },
    watch: { from: [-1.4, 2.5, 8.2], at: [-2.2, 2.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'trial', options: [{ value: 'trial', label: 'Medicine trial', view: 'home' }, { value: 'luck', label: 'Repeat it 200 times', view: 'luck' }, { value: 'measure', label: 'Stopwatch', view: 'measure' }] },
    size: { label: 'People per group', min: 5, max: 100, step: 5, value: 25, digits: 0, when: (p) => p.mode !== 'measure' },
    effect: { label: 'What the medicine really does', min: 0, max: 40, step: 5, value: 0, format: (v) => (v ? `helps ${Math.round(v)} more in 100` : 'nothing'), when: (p) => p.mode !== 'measure' },
    fair: { label: 'Chance decides who gets what', value: true, when: (p) => p.mode === 'trial' },
    swings: { label: 'Swings per reading', min: 1, max: 10, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'measure' },
    faulty: { label: 'Stopwatch runs fast', value: false, when: (p) => p.mode === 'measure' },
  },
  actions: { run: { label: 'Run the trial', primary: true }, once: 'Time it once', many: 'Time it 50 times', clear: 'Clear the readings' },
  readouts: { a: { trial: 'Result', luck: 'So far', measure: 'Readings' }, b: { trial: 'Difference', luck: 'Differences', measure: 'One reading' }, c: 'What it means' },
  notes: {
    dummy: { title: 'The dummy pill', text: 'It looks and tastes the same but holds no medicine. This group shows what happens anyway.' },
    zero: { title: 'No difference', text: 'Each ball is one whole trial. Balls far from the middle are trials that luck has pushed there.' },
    peg: { title: 'A small nudge', text: 'Each peg stands for one tiny error: a thumb a moment late, an eye a moment early.' },
    avg: { title: 'The average', text: 'The arrow marks the average of all readings. The bar shows how far off it may still be.' },
  },
  anchors: ['someone', 'pills', 'groupA', 'groupB', 'barA', 'barB', 'hill', 'edge', 'truth', 'watch', 'bob', 'pile', 'effect'],

  build(s) {
    const { p } = s;
    const scenes = { trial: trial(s), luck: luck(s), measure: measure(s) };
    s.ground(0);
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; },
        size() { scenes.trial.run(); scenes.luck.run(); }, effect() { scenes.trial.run(); scenes.luck.run(); }, fair: () => scenes.trial.run(),
        swings: () => scenes.measure.clear(), faulty: () => scenes.measure.clear(),
      },
      act: {
        run() { if (p.mode === 'measure') s.set('mode', 'trial'); scenes[p.mode].run(true); },
        once() { s.set('mode', 'measure'); scenes.measure.add(1); }, many() { s.set('mode', 'measure'); scenes.measure.add(50); },
        clear() { s.set('mode', 'measure'); scenes.measure.clear(true); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
    };
  },
};

// ---------- one trial ----------

function trial(s) {
  const { p } = s, root = s.add(s.group()), { THREE } = s, MAX = 200, W = 3.5;
  // Small figures in pyjamas and rolling hospital beds, each drawn many times. A figure stands on its feet at the origin, 0.53 high.
  const clay = (list) => s.sculpt(list, 'white', { cell: 0.017, melt: 0.03 }).geometry, both = (fn) => [1, -1].flatMap(fn);
  const cloth = clay([{ limb: [[0, 0.24, 0], [0, 0.37, 0]], r: [0.062, 0.066], flat: [1.15, 1, 0.85] }, ...both((k) => [{ limb: [[k * 0.034, 0.23, 0], [k * 0.04, 0.045, 0]], r: [0.04, 0.032] }, { limb: [[k * 0.082, 0.372, 0], [k * 0.105, 0.24, 0.012]], r: [0.028, 0.023], melt: 0.02 }])]);
  const flesh = clay([{ ball: [0, 0.462, 0], r: [0.058, 0.066, 0.06] }, { limb: [[0, 0.39, 0], [0, 0.42, 0]], r: 0.026 }, { ball: [0, 0.455, 0.06], r: 0.011, melt: 0.01 }, ...both((k) => [{ ball: [k * 0.108, 0.218, 0.016], r: [0.019, 0.026, 0.021] }, { ball: [k * 0.041, 0.016, 0.018], r: [0.028, 0.018, 0.046] }])]);
  const mop = clay([{ ball: [0, 0.482, -0.012], r: [0.064, 0.06, 0.063] }, { ball: [0, 0.445, 0.05], r: [0.056, 0.05, 0.05], cut: true, melt: 0.01 }]);
  const bodies = s.many(cloth, MAX, 'yellow', { rough: 0.85 }), heads = s.many(flesh, MAX, 'skin'), hair = s.many(mop, MAX, 'brown', { rough: 0.8 });
  // Beds: mattress with a pillow, blanket, frame, wheels. The blanket turns green when its owner is well.
  const L = 0.55, mattress = s.many(s.box(L, 0.045, 0.21, 'white', { r: 0.016 }).geometry, MAX, 'white', { rough: 0.9 }), pillow = s.many(s.box(0.11, 0.035, 0.16, 'white', { r: 0.016 }).geometry, MAX, '#dfe8ee', { rough: 0.9 }), tiles = s.many(s.box(0.32, 0.02, 0.222, 'white', { r: 0.009 }).geometry, MAX, 'grey', { rough: 0.95 }), ends = s.many(s.box(0.014, 0.17, 0.2, 'white', { r: 0.006 }).geometry, MAX * 2, 'steel'), wheels = s.many(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10).rotateX(Math.PI / 2), MAX * 4, 'black');
  const pills = s.many(new THREE.CapsuleGeometry(0.05, 0.08, 4, 10).rotateZ(Math.PI / 2), MAX, 'white', { rough: 0.4 }), locks = ['#4a3426', '#2c211b', '#8a5f3c', '#b98d55', '#8f8a83'];
  root.add(...[bodies, heads, hair, mattress, pillow, tiles, ends, wheels, pills].map((m) => m.mesh));
  const X = 2.15, bars = [];
  for (const k of [-1, 1]) {
    root.add(s.box(W + 0.4, 0.1, W + 0.4, 'wood', { at: [k * X, 0.01, 0.3] }), s.box(W + 0.28, 0.02, W + 0.28, '#dbe4e1', { at: [k * X, 0.062, 0.3], rough: 0.5, cast: false }));
    const post = s.box(0.62, 2.1, 0.3, 'glass', { opacity: 0.25, at: [k * X, 1.12, -2.1], cast: false }), fill = s.box(0.54, 1, 0.24, 'good', { at: [k * X, 0.5, -2.1] });
    root.add(post, fill); bars.push(fill);
  }
  const tag = [-1, 1].map((k, i) => s.label('', () => root.visible && [k * X, 0.12 + 2.05 * grown[i], -1.95], { side: 'top', tone: 'good' }));
  s.label('medicine', () => root.visible && [-X, 0.1, 2.25], { side: 'bottom' }); s.label('dummy pill', () => root.visible && [X, 0.1, 2.25], { side: 'bottom' });
  let who = [], T = 0, seed = 1, grown = [0, 0], rate = [0, 0], clock = 1, k = 1;
  const q = new THREE.Quaternion(), face = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1), high = new THREE.Vector3(0, 1, 0);
  const ill = s.tone('#8fa9bd'), well = s.tone('good'), young = s.tone('yellow'), old = s.tone('violet');
  function run(fresh) {
    if (fresh) seed += 1;
    const rand = s.rng(seed * 7919 + 1253), n = Math.round(p.size), all = Array.from({ length: 2 * n }, (_, i) => ({ strong: i < n, luck: rand(), sort: rand(), when: rand() }));
    // Fair: a shuffled list is cut in two. Unfair: the strong ones mostly pick the medicine.
    all.sort((a, b) => (p.fair ? a.sort - b.sort : a.sort + (a.strong ? 0 : 0.72) - b.sort - (b.strong ? 0 : 0.72)));
    // Someone lying down needs more room sideways than front to back.
    k = Math.min(1.75, Math.sqrt((W * W) / (n * 0.56 * 0.34))); const cols = Math.max(1, Math.round(W / (0.56 * k))), rows = Math.ceil(n / cols), gap = W / cols, deep = Math.min(W / rows, gap);
    k = Math.min(k, gap / 0.54);
    who = all.map((a, i) => {
      const g = i < n ? 0 : 1, j = i % n, x = (j % cols) - (cols - 1) / 2, z = Math.floor(j / cols) - (rows - 1) / 2;
      // Strong patients recover without help 6 times in 10, weak ones 2 in 10: 4 in 10 overall.
      const chance = (a.strong ? ANYWAY + 0.2 : ANYWAY - 0.2) + (g ? 0 : p.effect / 100);
      return { ...a, g, x: (g ? X : -X) + x * gap, z: 0.3 + z * deep, x0: ((i % 20) - 9.5) * 0.4 * (a.sort > 0.5 ? 1 : 0.9), z0: 2.7, ok: a.luck < chance };
    });
    rate = [0, 1].map((g) => who.filter((w) => w.g === g && w.ok).length / n);
    T = 0; grown = [0, 0];
    for (const m of [bodies, heads, hair, mattress, pillow, tiles, pills]) m.show(2 * n); ends.show(4 * n); wheels.show(8 * n);
  }
  s.anchor('someone', () => root.visible && who[0] && first() && [first().x, 0.35 * k, first().z + 0.2 * k]);
  const first = () => { const d = (w) => Math.hypot(w.x + 2.2, w.z - 1.3); return who.filter((w) => w.g === 0 && w.ok).sort((a, b) => d(a) - d(b))[0] || who[0]; };
  s.anchor('pills', () => root.visible && who.length && [-X + 0.3, 0.75 * k, 0.6]); s.anchor('groupA', () => root.visible && [-X - 0.9, 0.35, 1.2]); s.anchor('groupB', () => root.visible && [X + 0.9, 0.35, 1.2]);
  s.anchor('dummy', () => root.visible && [X + 0.9, 0.3, 1.7]);
  s.anchor('barA', () => root.visible && [-X, 0.05 + 2.05 * grown[0] * 0.9, -1.95]); s.anchor('barB', () => root.visible && [X, 0.05 + 2.05 * grown[1] * 0.9, -1.95]);
  run();
  return {
    root, run,
    update(dt) {
      T += dt;
      const go = clamp((T - 0.1) / 1.2, 0, 1), walk = go * go * (3 - 2 * go);
      const done = [0, 0], n = who.length / 2;
      for (let i = 0; i < MAX; i++) {
        const w = who[i];
        if (!w) { for (const m of [bodies, heads, hair, mattress, pillow, tiles, pills]) m.hide(i); for (let j = 0; j < 4; j++) { wheels.hide(i * 4 + j); if (j < 2) ends.hide(i * 2 + j); } continue; }
        const x = w.x0 + (w.x - w.x0) * walk, z = w.z0 + (w.z - w.z0) * walk;
        const heal = w.ok ? clamp((T - 2.6 - w.when * 1.8) / 0.5, 0, 1) : 0; if (heal > 0.6) done[w.g] += 1;
        // Ill: lying in bed on the back. Well again: standing beside it.
        const a = (1 - heal) * 1.5, y = 0.075; q.setFromAxisAngle(up, a).multiply(face.setFromAxisAngle(high, (1 - heal) * Math.PI / 2));
        const px = x + (1 - heal) * 0.235 * k, py = y + (1 - heal) * 0.185 * k, pz = z + heal * 0.165 * k;
        bodies.turn(i, px, py, pz, k, q).tint(i, w.strong ? young : old); heads.turn(i, px, py, pz, k, q); hair.turn(i, px, py, pz, k, q).tint(i, locks[i % 5]);
        mattress.at(i, x - 0.015 * k, y + 0.105 * k, z, k); pillow.at(i, x - 0.21 * k, y + 0.138 * k, z, k); tiles.at(i, x + 0.09 * k, y + (0.13 + 0.075 * (1 - heal)) * k, z, k).tint(i, heal > 0.6 ? well : ill);
        for (let j = 0; j < 4; j++) { const e = j < 2 ? -1 : 1; wheels.at(i * 4 + j, x + (e * 0.27 - 0.015) * k, y + 0.014 * k, z + (j % 2 ? 0.08 : -0.08) * k, k); if (j < 2) ends.at(i * 2 + j, x + ((j ? 0.283 : -0.283) - 0.015) * k, y + (j ? 0.1 : 0.125) * k, z, k); }
        const drop = clamp((T - 1.4) / 0.9, 0, 1); if (drop > 0 && drop < 1) pills.at(i, x - 0.4 * k * (1 - drop * 0.3), (1.25 - drop * drop) * k, z, k); else pills.hide(i);
      }
      for (const m of [bodies, heads, hair, mattress, pillow, tiles, ends, wheels, pills]) m.done();
      for (const g of [0, 1]) { grown[g] += (done[g] / n - grown[g]) * Math.min(1, dt * 7); const h = Math.max(0.004, 2.05 * grown[g]); bars[g].scale.y = h; bars[g].position.y = 0.09 + h / 2; }
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.forEach((l, g) => l.set(`${done[g]} of ${n} well`));
      const gap = Math.round((rate[0] - rate[1]) * 100), sd = 100 * Math.sqrt((2 * 0.24) / n);
      const over = T > 5;
      s.read('a', over ? `Medicine ${fmt(rate[0] * 100)} %, dummy ${fmt(rate[1] * 100)} % well` : 'Waiting for the result…');
      s.read('b', over ? gap === 0 ? 'None' : `${Math.abs(gap)} in 100 ${gap > 0 ? 'better' : 'worse'} with the medicine` : 'Known at the end');
      s.read('c', !over ? 'Too early to say' : !p.fair ? 'Unfair: the groups were different from the start' : Math.abs(gap) < 2 * sd ? 'Could easily be luck' : 'Too big to blame on luck alone');
    },
  };
}

// ---------- the same trial, 200 times ----------

function luck(s) {
  const { p } = s, root = s.add(s.group()), BINS = 13, W = 0.66, R = 0.1;
  root.add(s.box(BINS * W + 0.5, 0.14, 1, 'wood', { at: [0, 0.03, 0] }));
  for (let i = 0; i <= BINS; i++) root.add(s.box(0.025, 0.35, 0.8, 'glass', { opacity: 0.5, at: [(i - BINS / 2) * W, 0.27, 0], cast: false }));
  const zero = s.box(0.03, 3.9, 0.03, 'ink', { at: [0, 2, -0.45], cast: false }); root.add(zero);
  const balls = s.many('ball', REPEATS, 'grey', { r: R }); root.add(balls.mesh);
  const mark = s.arrow('good', { r: 0.05 }); root.add(mark);
  s.label('no difference', () => root.visible && [0, 4, -0.45], { side: 'top' }); s.label('medicine looks worse', () => root.visible && [-3.1, 0.02, 0.6], { side: 'bottom', tone: 'bad' }); s.label('medicine looks better', () => root.visible && [3.1, 0.02, 0.6], { side: 'bottom', tone: 'good' });
  s.label('real effect', () => root.visible && p.effect > 0 && [p.effect / 10 * W, 4.05, 0.2], { side: 'top', tone: 'good' });
  let spots = [], T = 0, seed = 1, wrong = 0, wide = 0, from = 0, to = 0, clock = 1;
  const good = s.tone('good'), bad = s.tone('bad'), grey = s.tone('grey');
  function run(fresh) {
    if (fresh) seed += 1;
    const rand = s.rng(seed * 104729 + 5), n = Math.round(p.size), count = new Array(BINS).fill(0), sum = [];
    spots = Array.from({ length: REPEATS }, () => {
      let a = 0, b = 0; for (let i = 0; i < n; i++) { if (rand() < ANYWAY + p.effect / 100) a += 1; if (rand() < ANYWAY) b += 1; }
      const gap = (100 * (a - b)) / n, bin = clamp(Math.round(gap / 10 + (rand() - 0.5) * 1e-6) + 6, 0, BINS - 1), j = count[bin]++;
      sum.push(gap);
      return { gap, x: (bin - 6) * W + ((j % 3) - 1) * 0.205, y: 0.2 + Math.floor(j / 6) * 0.185, z: (Math.floor(j / 3) % 2) * 0.22 - 0.11 };
    });
    wrong = sum.filter((g) => g <= 0).length; wide = sum.map(Math.abs).sort((a, b) => a - b)[Math.floor(REPEATS * 0.9)]; const row = [...sum].sort((a, b) => a - b); from = row[Math.floor(REPEATS * 0.05)]; to = row[Math.floor(REPEATS * 0.95)];
    T = 0;
  }
  s.anchor('zero', () => root.visible && [0, 0.5, 0.3]); s.anchor('effect', () => root.visible && [(p.effect / 10) * W, 1.1, 0.2]);
  s.anchor('hill', () => { const h = Math.max(0.4, ...spots.filter((q) => Math.abs(q.x - (p.effect / 10) * W) < 0.4).map((q) => q.y)); return root.visible && [(p.effect / 10) * W, h * 0.8, 0.2]; });
  s.anchor('edge', () => { const far = [...spots].sort((a, b) => b.x - a.x)[3]; return root.visible && far && [far.x, far.y + 0.05, 0.2]; });
  run();
  return {
    root, run,
    update(dt) {
      T += dt; let n = 0;
      spots.forEach((q, i) => {
        const t = T * 1.1 - i * 0.017; if (t < 0) { balls.hide(i); return; } n += 1;
        balls.at(i, q.x, Math.max(q.y, 4.6 - 6 * t * t), q.z); balls.tint(i, q.gap > 0 ? good : q.gap < 0 ? bad : grey);
      });
      balls.done();
      mark.visible = false; if (p.effect > 0) mark.set([(p.effect / 10) * W, 4, 0.2], [(p.effect / 10) * W, 3.4, 0.2]);
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${n} trials with 2 × ${Math.round(p.size)} people`); s.read('b', p.effect > 0 ? `9 in 10 trials: ${from > 0 ? '+' : ''}${fmt(from)} to +${fmt(to)} in 100` : `9 in 10 trials: within ±${fmt(wide)} in 100`);
      s.read('c', p.effect > 0 ? `${wrong} of ${REPEATS} trials miss the effect or get it backwards` : `All these differences are pure luck`);
    },
  };
}

// ---------- timing a pendulum ----------

function measure(s) {
  const { p } = s, root = s.add(s.group()), { THREE } = s, U = 0.235, X = 1.65, TOP = 4.75, ROW = 0.165, FLOOR = 0.12, N = 260;
  // The pendulum and its stopwatch.
  root.add(s.box(1.9, 0.12, 1.2, 'darkwood', { at: [-3.15, 0.06, 0] }), s.cyl(0.045, 4.1, 'steel', { at: [-3.95, 2.15, -0.3] }), s.lathe([[0, 0.12], [0.16, 0.12], [0.16, 0.15], [0.07, 0.2], [0.06, 0.3], [0, 0.3]], 'steel', { at: [-3.95, 0, -0.3] }), s.cyl(0.035, 1.12, 'steel', { rot: [0, 0, Math.PI / 2], at: [-3.48, 4.1, -0.3] }), s.box(0.16, 0.16, 0.16, 'iron', { at: [-3.95, 4.1, -0.3], r: 0.03 }), s.cyl(0.045, 0.07, 'gold', { rot: [0, 0, Math.PI / 2], at: [-3.05, 4.1, -0.3] }));
  const arm = s.group(s.cyl(0.007, 2.3, 'ink', { at: [0, -1.15, 0], seg: 8 }), s.ball(0.2, 'accent', { at: [0, -2.45, 0], rough: 0.25 }), s.cyl(0.035, 0.08, 'gold', { at: [0, -2.27, 0], top: 0.02 })); arm.position.set(-3.05, 4.06, -0.3); root.add(arm);
  // The stopwatch in a hand: case with a rim, dial with sixty marks, a loop, the button on top that the thumb presses.
  const flat = { rot: [Math.PI / 2, 0, 0] }, watch = s.group(s.lathe([[0, -0.09], [0.4, -0.09], [0.5, -0.05], [0.53, 0], [0.525, 0.045], [0.5, 0.075], [0.465, 0.085], [0.455, 0.07], [0, 0.066]], 'steel', { ...flat, seg: 72, rough: 0.22 }), s.cyl(0.455, 0.01, 'white', { ...flat, at: [0, 0, 0.072], cast: false }), s.cyl(0.06, 0.1, 'steel', { at: [0, 0.56, 0] }), s.ring(0.12, 0.018, 'steel', { at: [0, 0.64, 0] }), s.ring(0.12, 0.004, '#8d8a84', { at: [0, -0.18, 0.079], cast: false }), s.box(0.008, 0.09, 0.004, 'black', { at: [0.02, -0.15, 0.081], rot: [0, 0, -0.5], cast: false }));
  for (const k of [-1, 1]) watch.add(s.cyl(0.035, 0.1, 'steel', { at: [k * 0.37, 0.43, 0], rot: [0, 0, -k * 0.72] }));
  const crown = s.lathe([[0, 0], [0.085, 0], [0.09, 0.015], [0.09, 0.07], [0.075, 0.085], [0, 0.088]], 'steel', { at: [0, 0.62, 0] }), ticks = s.many(new THREE.BoxGeometry(1, 1, 0.006), 60, 'black', { cast: false }), spin = new THREE.Quaternion(), zed = new THREE.Vector3(0, 0, 1); for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, h = i % 15 === 0 ? 0.095 : i % 5 === 0 ? 0.07 : 0.035; ticks.turn(i, Math.sin(a) * (0.425 - h / 2), Math.cos(a) * (0.425 - h / 2), 0.08, [i % 5 ? 0.007 : 0.018, h, 1], spin.setFromAxisAngle(zed, -a)); } ticks.done(); watch.add(ticks.mesh, crown);
  const pointer = s.group(s.box(0.018, 0.36, 0.01, 'hot', { at: [0, 0.14, 0.092], cast: false }), s.box(0.034, 0.12, 0.01, 'hot', { at: [0, -0.06, 0.092], cast: false }), s.cyl(0.03, 0.02, 'steel', { ...flat, at: [0, 0, 0.094] }));
  const palm = s.sculpt([{ ball: [0.66, 0.02, -0.12], r: [0.2, 0.34, 0.2] }, { limb: [[0.72, -0.2, -0.12], [0.86, -0.62, -0.08]], r: [0.19, 0.15] }, ...[0.25, 0.08, -0.09, -0.25].flatMap((y, i) => [{ limb: [[0.62, y, -0.2], [0.2, y + 0.02, -0.22]], r: [0.088, 0.08], melt: 0.025 }, { limb: [[0.2, y + 0.02, -0.22], [-0.12 + i * 0.04, y + 0.03, -0.17]], r: [0.08, 0.066], melt: 0.015 }]), { ball: [0.62, 0.3, -0.03], r: [0.15, 0.17, 0.14], melt: 0.08 }], 'skin', { cell: 0.03, melt: 0.07 });
  const thumb = s.group(s.sculpt([{ limb: [[0.62, -0.5, -0.05], [0.4, -0.12, 0.02]], r: [0.13, 0.105] }, { limb: [[0.4, -0.12, 0.02], [0.02, -0.055, 0.02]], r: [0.1, 0.078], flat: [1, 0.85, 1] }], 'skin', { cell: 0.024, melt: 0.09 }), s.sculpt([{ ball: [0.02, 0.012, 0.03], r: [0.062, 0.018, 0.05], turn: [0.25, 0, 0.08] }], '#eec3ab', { cell: 0.008, rough: 0.3 }));
  watch.add(pointer, thumb, palm, s.lathe([[0.16, 0], [0.2, 0], [0.215, 0.05], [0.21, 0.2], [0.17, 0.2]], 'accent', { at: [0.88, -0.78, -0.08], rot: [0, 0, 0.32], tex: 'fabric', texSize: 0.2 }));
  watch.position.set(-1.75, 0.78, 0.5); watch.rotation.y = 0.12; root.add(watch);
  const dial = s.label('', () => root.visible && [-1.75, 0.18, 0.6], { side: 'bottom' });
  // The board: each reading falls past 16 rows of small nudges into its slot.
  const board = s.group(); board.position.x = X; root.add(board);
  board.add(s.box(U * 17 + 0.2, TOP + 0.1, 0.05, '#f1ecdf', { at: [0, TOP / 2 + 0.1, -0.16] }), s.box(U * 17 + 0.42, 0.12, 0.5, 'wood', { at: [0, 0.03, 0] }), s.box(U * 17 + 0.42, 0.1, 0.16, 'wood', { at: [0, TOP + 0.2, -0.13] }), ...[-1, 1].map((k) => s.box(0.1, TOP + 0.2, 0.16, 'wood', { at: [k * (U * 8.5 + 0.15), TOP / 2 + 0.1, -0.13] })));
  for (let i = 0; i <= 17; i++) board.add(s.box(0.02, 1.62, 0.24, 'glass', { opacity: 0.45, at: [(i - 8.5) * U, 0.9, 0], cast: false }));
  const pegs = s.many(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 14).rotateX(Math.PI / 2), (ROWS * (ROWS + 1)) / 2, 'gold'); board.add(pegs.mesh);
  const line = s.box(0.025, 1.95, 0.02, 'good', { at: [0, 1, 0.16], cast: false }); board.add(line);
  const balls = s.many('ball', N, 'accent', { r: 0.075 }); board.add(balls.mesh);
  const mean = s.arrow('hot', { r: 0.035 }), err = s.box(1, 0.06, 0.06, 'hot', { at: [0, -0.1, 0.42], cast: false }); board.add(mean, err);
  s.label('true time: 2.00 s', () => root.visible && [X, 1.98, 0.2], { side: 'right', tone: 'good' });
  for (const k of [-4, 4]) s.label(`${fmt(TRUE_T + k * BIN, 2)} s`, () => root.visible && [X + k * U, 0, 0.35], { side: 'bottom', plain: true });
  s.label('average', () => root.visible && shown > 2 && [X + avg / BIN * U, -0.1, 0.42], { side: 'bottom', tone: 'hot' });
  const list = []; let rand = s.rng(31), tallest = 20, wait = 0, queue = 0, clock = 1, avg = 0, shown = 0, last = null, seed = 31;
  const shift = () => (p.faulty ? 0.15 : 0); // a clock that runs 7.5 % fast reads 2.15 s
  function add(n) { queue += Math.min(n, N - list.length - queue); }
  function clear(fresh) { list.length = 0; queue = fresh === true ? 0 : 60; rand = s.rng(++seed); last = null; shown = 0; avg = 0; for (let i = 0; i < N; i++) balls.hide(i); let i = 0; for (let r = 0; r < ROWS; r++) for (let j = 0; j <= r; j++, i++) { const px = ((j - r / 2) * U) / p.swings + (shift() / BIN) * U; if (Math.abs(px) > U * 8.6) pegs.hide(i); else pegs.turn(i, px, TOP - 0.22 - r * ROW, 0, [Math.max(0.35, 1 / p.swings), Math.max(0.35, 1 / p.swings), 1], new THREE.Quaternion()); } pegs.done(); }
  function make() {
    const path = [0]; for (let r = 0; r < ROWS; r++) path.push(path[r] + (rand() < 0.5 ? -0.5 : 0.5) / p.swings);
    const err0 = path[ROWS] * BIN + shift(), bin = clamp(Math.round(err0 / BIN + 1e-6 * (rand() - 0.5)), -8, 8), j = list.filter((q) => q.bin === bin).length;
    list.push({ path, value: err0 + (rand() - 0.5) * BIN * 0.6 / p.swings, bin, j, t: 0 });
  }
  s.anchor('watch', () => root.visible && [-1.75, 0.95, 0.62]); s.anchor('bob', () => { const a = arm.rotation.z; return root.visible && [-3.05 + Math.sin(a) * 1.1, 4.06 - Math.cos(a) * 1.1, -0.28]; });
  s.anchor('peg', () => root.visible && [X + 0.12 + (shift() / BIN) * U, TOP - 0.22 - 2 * ROW, 0.13]); s.anchor('truth', () => root.visible && [X, 1.6, 0.18]);
  s.anchor('avg', () => root.visible && [X + (avg / BIN) * U, 0.02, 0.44]);
  s.anchor('pile', () => root.visible && [X + (shift() / BIN) * U + 0.05, 0.75, 0.15]);
  clear();
  return {
    root, add, clear,
    update(dt, t) {
      arm.rotation.z = 0.32 * Math.sin(Math.PI * t); // period 2 s
      wait -= dt;
      while (queue > 0 && wait <= 0) { make(); queue -= 1; wait += list.length < 6 ? 0.6 : 0.09; } if (queue <= 0) wait = Math.max(0, wait);
      shown = 0; avg = 0;
      for (let i = 0; i < N; i++) {
        const q = list[i]; if (!q) { balls.hide(i); continue; }
        q.t += dt * 7;
        const r = Math.floor(q.t), f = q.t - r, off = (shift() / BIN) * U, end = [q.bin * U + (q.j % 2 ? 0.045 : -0.045) * (q.j > 0 ? 1 : 0), FLOOR + 0.05 + Math.min(q.j, 40) * Math.min(0.075, 1.5 / Math.max(20, tallest)), (q.j % 2 ? 0.05 : -0.05)];
        if (r < ROWS) balls.at(i, (q.path[r] + (q.path[r + 1] - q.path[r]) * f) * U + off, TOP - 0.1 - (r + f * f) * ROW + 0.05 * Math.sin(Math.PI * f), 0, 1);
        else { const y = TOP - 0.1 - ROWS * ROW - (q.t - ROWS) ** 2 * 0.06; balls.at(i, end[0], Math.max(end[1], y), end[2]); if (y <= end[1]) { shown += 1; avg += q.value; last = q; } }
      }
      tallest = Math.max(20, ...list.map((q) => q.j));
      balls.done();
      avg = shown ? avg / shown : 0;
      const run = last ? last.value : 0, sd = 0.1 / p.swings / Math.sqrt(Math.max(1, shown));
      mean.visible = false; if (shown > 2) mean.set([(avg / BIN) * U, -0.12, 0.42], [(avg / BIN) * U, 0.22, 0.42]);
      err.visible = shown > 2; err.scale.x = Math.max(0.03, ((2 * sd) / BIN) * U); err.position.x = (avg / BIN) * U;
      pointer.rotation.z = -((t % 2) / 2) * Math.PI * 2 * 0.9; crown.position.y = 0.62 - 0.045 * Math.max(0, Math.cos(Math.PI * t)) ** 8; thumb.position.y = 0.845 - 0.045 * Math.max(0, Math.cos(Math.PI * t)) ** 8;
      if ((clock += dt) < 0.1) return; clock = 0;
      dial.set(last ? `latest: ${fmt(TRUE_T + run, 2)} s` : 'ready');
      s.read('a', shown ? `${shown} ${shown === 1 ? 'reading' : 'readings'}, average ${fmt(TRUE_T + avg, p.swings > 3 || shown > 40 ? 3 : 2)} s` : 'No reading yet'); s.read('b', `Single readings spread by about ±${fmt(0.1 / p.swings, 2)} s`);
      s.read('c', shown < 3 ? 'Too few readings to say' : Math.abs(avg) > 0.1 ? 'All readings are off the same way: averaging cannot help' : `The average is good to about ±${fmt(sd, 3)} s`);
    },
  };
}
