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
  readouts: { a: 'Result', b: 'Difference', c: 'What it means' },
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
  const body = new THREE.CapsuleGeometry(0.1, 0.24, 6, 14).translate(0, 0.22, 0);
  const bodies = s.many(body, MAX, 'yellow'), heads = s.many('ball', MAX, 'skin', { r: 0.095 }), tiles = s.many(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 20), MAX, 'grey');
  const pills = s.many(new THREE.CapsuleGeometry(0.05, 0.08, 4, 10).rotateZ(Math.PI / 2), MAX, 'white', { rough: 0.4 });
  root.add(bodies.mesh, heads.mesh, tiles.mesh, pills.mesh);
  const X = 2.15, bars = [];
  for (const k of [-1, 1]) {
    root.add(s.box(W + 0.35, 0.1, W + 0.35, 'wood', { r: 0.04, at: [k * X, 0.02, 0.3] }));
    const post = s.box(0.62, 2.1, 0.3, 'glass', { opacity: 0.25, at: [k * X, 1.12, -2.1], cast: false }), fill = s.box(0.54, 1, 0.24, 'good', { at: [k * X, 0.5, -2.1] });
    root.add(post, fill); bars.push(fill);
  }
  const tag = [-1, 1].map((k, i) => s.label('', () => root.visible && [k * X, 0.12 + 2.05 * grown[i], -1.95], { side: 'top', tone: 'good' }));
  s.label('medicine', () => root.visible && [-X, 0.1, 2.25], { side: 'bottom' }); s.label('dummy pill', () => root.visible && [X, 0.1, 2.25], { side: 'bottom' });
  let who = [], T = 0, seed = 1, grown = [0, 0], rate = [0, 0], clock = 1, k = 1;
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1);
  const ill = s.tone('grey'), well = s.tone('good'), young = s.tone('yellow'), old = s.tone('violet');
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
  }
  s.anchor('someone', () => root.visible && who[0] && first() && [first().x, 0.35 * k, first().z + 0.1]);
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
        if (!w) { bodies.hide(i); heads.hide(i); tiles.hide(i); pills.hide(i); continue; }
        const x = w.x0 + (w.x - w.x0) * walk, z = w.z0 + (w.z - w.z0) * walk;
        const heal = w.ok ? clamp((T - 2.6 - w.when * 1.8) / 0.5, 0, 1) : 0; if (heal > 0.6) done[w.g] += 1;
        // Ill: lying down. Well again: standing up.
        q.setFromAxisAngle(up, (1 - heal) * 1.45);
        const lie = (1 - heal) * 0.09 * k;
        bodies.turn(i, x + (1 - heal) * 0.24 * k, 0.08 + lie, z, k, q).tint(i, w.strong ? young : old);
        const a = (1 - heal) * 1.45; heads.at(i, x + (1 - heal) * 0.24 * k - Math.sin(a) * 0.5 * k, 0.08 + lie + Math.cos(a) * 0.5 * k, z, k);
        tiles.at(i, x, 0.075, z, k).tint(i, heal > 0.6 ? well : ill);
        const drop = clamp((T - 1.4) / 0.9, 0, 1); if (drop > 0 && drop < 1) pills.at(i, x - 0.4 * k * (1 - drop * 0.3), (1.25 - drop * drop) * k, z, k); else pills.hide(i);
      }
      for (const m of [bodies, heads, tiles, pills]) m.done();
      for (const g of [0, 1]) { grown[g] += (done[g] / n - grown[g]) * Math.min(1, dt * 7); const h = Math.max(0.004, 2.05 * grown[g]); bars[g].scale.y = h; bars[g].position.y = 0.09 + h / 2; }
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.forEach((l, g) => l.set(`${done[g]} of ${n} well`));
      const gap = Math.round((rate[0] - rate[1]) * 100), sd = 100 * Math.sqrt((2 * 0.24) / n);
      const over = T > 5;
      s.read('a', over ? `Medicine ${fmt(rate[0] * 100)} %, dummy ${fmt(rate[1] * 100)} % well` : 'Waiting for the result…');
      s.read('b', over ? gap === 0 ? 'None' : `${Math.abs(gap)} in 100 ${gap > 0 ? 'better' : 'worse'} with the medicine` : '—');
      s.read('c', !over ? '—' : !p.fair ? 'Unfair: the groups were different from the start' : Math.abs(gap) < 2 * sd ? 'Could easily be luck' : 'Too big to blame on luck alone');
    },
  };
}

// ---------- the same trial, 200 times ----------

function luck(s) {
  const { p } = s, root = s.add(s.group()), BINS = 13, W = 0.66, R = 0.1;
  root.add(s.box(BINS * W + 0.5, 0.14, 1, 'wood', { r: 0.04, at: [0, 0.03, 0] }));
  for (let i = 0; i <= BINS; i++) root.add(s.box(0.025, 0.35, 0.8, 'glass', { opacity: 0.5, at: [(i - BINS / 2) * W, 0.27, 0], cast: false }));
  const zero = s.box(0.03, 3.9, 0.03, 'ink', { at: [0, 2, -0.45], cast: false }); root.add(zero);
  const balls = s.many('ball', REPEATS, 'grey', { r: R }); root.add(balls.mesh);
  const mark = s.arrow('good', { r: 0.05 }); root.add(mark);
  s.label('no difference', () => root.visible && [0, 4, -0.45], { side: 'top' }); s.label('medicine looks worse', () => root.visible && [-3.1, 0.02, 0.6], { side: 'bottom', tone: 'bad' }); s.label('medicine looks better', () => root.visible && [3.1, 0.02, 0.6], { side: 'bottom', tone: 'good' });
  s.label('real effect', () => root.visible && p.effect > 0 && [p.effect / 10 * W, 4.05, 0.2], { side: 'top', tone: 'good' });
  let spots = [], T = 0, seed = 1, wrong = 0, wide = 0, clock = 1;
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
    wrong = sum.filter((g) => g <= 0).length; wide = sum.map(Math.abs).sort((a, b) => a - b)[Math.floor(REPEATS * 0.9)];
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
      s.read('a', `${n} trials with 2 × ${Math.round(p.size)} people`); s.read('b', `9 in 10 trials: within ±${fmt(wide)} in 100`);
      s.read('c', p.effect > 0 ? `${wrong} of ${REPEATS} trials miss the effect or get it backwards` : `All these differences are pure luck`);
    },
  };
}

// ---------- timing a pendulum ----------

function measure(s) {
  const { p } = s, root = s.add(s.group()), { THREE } = s, U = 0.235, X = 1.65, TOP = 4.75, ROW = 0.165, FLOOR = 0.12, N = 260;
  // The pendulum and its stopwatch.
  root.add(s.box(1.9, 0.1, 1.2, 'wood', { r: 0.03, at: [-3.15, 0.05, 0] }), s.cyl(0.05, 4.1, 'darkwood', { at: [-3.95, 2.1, -0.3] }), s.box(1.1, 0.09, 0.09, 'darkwood', { at: [-3.45, 4.1, -0.3] }));
  const arm = s.group(s.cyl(0.012, 2.35, 'ink', { at: [0, -1.18, 0], seg: 8 }), s.ball(0.2, 'accent', { at: [0, -2.45, 0], rough: 0.4 })); arm.position.set(-3.05, 4.06, -0.3); root.add(arm);
  const watch = s.group(s.cyl(0.52, 0.14, 'steel', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.45, 0.02, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.075], cast: false }), s.cyl(0.07, 0.16, 'steel', { at: [0, 0.6, 0] }));
  for (let i = 0; i < 12; i++) watch.add(s.box(0.02, i % 3 ? 0.05 : 0.1, 0.01, 'ink', { at: [Math.sin((i * Math.PI) / 6) * 0.38, Math.cos((i * Math.PI) / 6) * 0.38, 0.09], rot: [0, 0, (-i * Math.PI) / 6], cast: false }));
  const thumb = s.capsule(0.09, 0.22, 'skin', { at: [0, 0.86, 0.02] }), pointer = s.group(s.box(0.025, 0.36, 0.012, 'hot', { at: [0, 0.16, 0.1], cast: false })); watch.add(pointer, thumb);
  watch.position.set(-1.75, 0.78, 0.5); watch.rotation.y = 0.12; root.add(watch);
  const dial = s.label('', () => root.visible && [-1.75, 0.18, 0.6], { side: 'bottom' });
  // The board: each reading falls past 16 rows of small nudges into its slot.
  const board = s.group(); board.position.x = X; root.add(board);
  board.add(s.box(U * 17 + 0.2, TOP + 0.1, 0.06, 'paper', { at: [0, TOP / 2 + 0.1, -0.16] }), s.box(U * 17 + 0.3, 0.12, 0.5, 'wood', { at: [0, 0.03, 0] }));
  for (let i = 0; i <= 17; i++) board.add(s.box(0.02, 1.62, 0.24, 'glass', { opacity: 0.45, at: [(i - 8.5) * U, 0.9, 0], cast: false }));
  const pegs = s.many(new THREE.CylinderGeometry(0.028, 0.028, 0.26, 10).rotateX(Math.PI / 2), (ROWS * (ROWS + 1)) / 2, 'darkwood'); board.add(pegs.mesh);
  const line = s.box(0.025, 1.95, 0.02, 'good', { at: [0, 1, 0.16], cast: false }); board.add(line);
  const balls = s.many('ball', N, 'accent', { r: 0.075 }); board.add(balls.mesh);
  const mean = s.arrow('hot', { r: 0.035 }), err = s.box(1, 0.06, 0.06, 'hot', { at: [0, -0.1, 0.42], cast: false }); board.add(mean, err);
  s.label('true time: 2.00 s', () => root.visible && [X, 1.98, 0.2], { side: 'right', tone: 'good' });
  for (const k of [-4, 4]) s.label(`${fmt(TRUE_T + k * BIN, 2)} s`, () => root.visible && [X + k * U, 0, 0.35], { side: 'bottom', plain: true });
  s.label('average', () => root.visible && shown > 2 && [X + avg / BIN * U, -0.1, 0.42], { side: 'bottom', tone: 'hot' });
  const list = []; let rand = s.rng(31), tallest = 20, wait = 0, queue = 0, clock = 1, avg = 0, shown = 0, last = null, seed = 31;
  const shift = () => (p.faulty ? 0.15 : 0); // a clock that runs 7.5 % fast reads 2.15 s
  function add(n) { queue += Math.min(n, N - list.length - queue); }
  function clear(fresh) { list.length = 0; queue = fresh === true ? 0 : 60; rand = s.rng(++seed); last = null; shown = 0; avg = 0; for (let i = 0; i < N; i++) balls.hide(i); let i = 0; for (let r = 0; r < ROWS; r++) for (let j = 0; j <= r; j++, i++) pegs.turn(i, ((j - r / 2) * U) / p.swings + (shift() / BIN) * U, TOP - 0.22 - r * ROW, 0, [Math.max(0.35, 1 / p.swings), Math.max(0.35, 1 / p.swings), 1], new THREE.Quaternion()); pegs.done(); }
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
      pointer.rotation.z = -((t % 2) / 2) * Math.PI * 2 * 0.9; thumb.position.y = 0.86 - 0.07 * Math.max(0, Math.cos(Math.PI * t)) ** 8;
      if ((clock += dt) < 0.1) return; clock = 0;
      dial.set(last ? `latest: ${fmt(TRUE_T + run, 2)} s` : 'ready');
      s.read('a', shown ? `${shown} readings, average ${fmt(TRUE_T + avg, p.swings > 3 || shown > 40 ? 3 : 2)} s` : 'No reading yet'); s.read('b', `Single readings spread by about ±${fmt(0.1 / p.swings, 2)} s`);
      s.read('c', shown < 3 ? '—' : Math.abs(avg) > 0.1 ? 'All readings are off the same way: averaging cannot help' : `The average is good to about ±${fmt(sd, 3)} s`);
    },
  };
}
