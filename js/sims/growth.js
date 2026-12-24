// Numbers that run away. Rice on a chessboard with heaps drawn to scale beside a cup, a person, a house and a mountain,
// a pond where the leaves double, and one shelf of things that is ruled first evenly and then in steps of ten.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { table, cup, person, house, tower, bee, bird, cat, horse, truck, plane } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const GRAIN = 25e-6, GRAIN_ROOM = 3.1e-8, HARVEST = 5.53e11, MEAL = 3000; // kilograms and cubic metres (heaped) for one grain; a year's harvest of the world in kilograms; grains in 75 grams
const SLOPE = 0.67; // rice heaps up at about 34 degrees
/** Radius in metres of a cone of n grains. */
const radius = (n) => ((3 * n * GRAIN_ROOM) / (Math.PI * SLOPE)) ** (1 / 3);
const many = (n) => n < 1e6 ? fmt(n) : n < 1e9 ? `${fmt(n / 1e6, 1)} million` : n < 1e12 ? `${fmt(n / 1e9, 1)} thousand million` : n < 1e15 ? `${fmt(n / 1e12, 1)} million million` : n < 1e18 ? `${fmt(n / 1e15, 1)} thousand million million` : `${fmt(n / 1e18, 1)} million million million`;
const weight = (kg) => kg < 1e-3 ? `${fmt(kg * 1e6)} milligrams` : kg < 1 ? `${fmt(kg * 1000)} grams` : kg < 1000 ? `${fmt(kg, kg < 10 ? 1 : 0)} kilograms` : kg < 1e9 ? `${fmt(kg / 1000, kg < 1e4 ? 1 : 0)} tonnes` : `${fmt(kg / 1e9, kg < 1e10 ? 1 : 0)} million tonnes`;
const metres = (m) => m < 0.01 ? `${fmt(m * 1000, m < 0.002 ? 1 : 0)} millimetres` : m < 1 ? `${fmt(m * 100, m < 0.1 ? 1 : 0)} centimetres` : m < 1000 ? `${fmt(m, m < 10 ? 1 : 0)} metres` : `${fmt(m / 1000, 1)} kilometres`;

export default {
  id: 'growth',
  label: 'A chessboard with grains of rice that double from square to square, and a heap of rice beside things of known size',
  mood: 'sky',
  shadow: 7,
  views: {
    home: { from: [0.3, 4.6, 9.6], at: [0, 1.35, 0] },
    board: { from: [0.3, 4.6, 9.6], at: [0, 1.35, 0] },
    squares: { from: [-2.4, 4.6, 4.6], at: [-2.4, 1.2, 0.1] },
    heap: { from: [2.5, 2.6, 7.0], at: [2.4, 1.2, 0] },
    pond: { from: [0.3, 6.6, 8.6], at: [0, 0.1, 0.1] },
    low: { from: [0.6, 2.3, 6.8], at: [0, 0.2, 0.2] },
    tens: { from: [0.2, 3.0, 11.0], at: [0.1, 1.5, 0] },
    left: { from: [-2.6, 2.6, 5.6], at: [-2.7, 1.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'board', options: [{ value: 'board', label: 'Rice on a chessboard', view: 'board' }, { value: 'pond', label: 'Leaves on a pond', view: 'pond' }, { value: 'tens', label: 'A scale that counts in tens', view: 'tens' }] },
    square: { label: 'Square', min: 1, max: 64, step: 1, value: 8, digits: 0, when: (p) => p.mode === 'board' },
    day: { label: 'Day', min: 0, max: 60, step: 0.5, value: 12, digits: 1, when: (p) => p.mode === 'pond' },
    pace: { label: 'Doubles every', min: 1, max: 6, step: 0.5, value: 3, unit: 'days', digits: 1, when: (p) => p.mode === 'pond' },
    brake: { label: 'Slow it down', value: 'no', options: [{ value: 'no', label: 'Never' }, { value: 'late', label: 'From day 24' }, { value: 'early', label: 'From day 12' }], when: (p) => p.mode === 'pond' },
    tens: { label: 'From an even scale to tens', min: 0, max: 1, step: 0.05, value: 1, digits: 2, when: (p) => p.mode === 'tens' },
  },
  actions: { fill: { label: 'Fill square after square', primary: true }, grow: 'Let the leaves grow', half: 'Take away half', again: 'Start again' },
  readouts: {
    a: { board: 'Grains on this square', pond: 'Leaves on the pond', tens: 'The lightest thing' },
    b: { board: 'They weigh', pond: 'Covered', tens: 'The heaviest thing' },
    c: { board: 'The heap is', pond: 'Full in', tens: 'Heaviest to lightest' },
    d: { board: 'Enough for', pond: 'New since yesterday', tens: 'One mark further means' },
  },
  notes: {
    square: { title: 'Always twice as many', text: 'One grain, two, four, eight. Each square holds one more than all the squares before it together.' },
    heap: { title: 'The heap, to scale', text: 'It stays the same size in the picture. The things beside it shrink as it grows.' },
    leaf: { title: 'Every leaf makes another', text: 'The more there are, the more are added.' },
    ruler: { title: 'The marks', text: 'On a scale in tens, every mark stands for ten times as much as the one before.' },
    crowd: { title: 'Light things', text: 'On an even scale all of them stand at the zero.' },
  },
  anchors: ['last', 'shore', 'free', 'heavy', 'person', 'beside'],
  chart: { height: 150, label: 'Grains on every square in steps of ten, how much of the pond is covered, or what one step means on common scales' },

  build(s) {
    const { p } = s, scenes = { board: chess(s), pond: pond(s), tens: shelf(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, brake() { scenes.pond.start(); } },
      act: {
        fill() { if (p.mode !== 'board') s.set('mode', 'board'); scenes.board.run(); }, grow() { if (p.mode !== 'pond') s.set('mode', 'pond'); scenes.pond.run(); }, half() { if (p.mode !== 'pond') s.set('mode', 'pond'); scenes.pond.halve(); },
        again() { for (const [k, v] of Object.entries({ square: 8, day: 12, pace: 3, brake: 'no', tens: 1 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the chessboard ----------

function chess(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(4), B = [-2.4, 1.06, 0.1], Q = 0.44; root.add(s.ground(0, { name: '#cfd8c4', r: 7 }));
  take(table(s, { w: 4.4, d: 4.0, h: 0.12, y: 1.0, legs: 0.88 }), B[0], 0, B[2]); take(s.box(8 * Q + 0.24, 0.05, 8 * Q + 0.24, 'darkwood', { at: [B[0], 1.02, B[2]], r: 0.02 }));
  const at = (i) => [B[0] + ((i % 8) - 3.5) * Q, B[1], B[2] + (Math.floor(i / 8) - 3.5) * Q], fields = take(s.many(new THREE.BoxGeometry(Q * 0.985, 0.03, Q * 0.985), 64, 'white', { rough: 0.6, cast: false })), light = s.tone('#cfa873'), dark = s.tone('#6f4629'), hot = s.tone('good');
  // Up to square 12 the grains are really there, every one of them for the first eight; later squares carry a small sack.
  const grains = take(s.many(new THREE.SphereGeometry(0.02, 8, 6).scale(1.8, 0.8, 0.8), 260, '#fbf6e6', { rough: 0.6 })), spots = Array.from({ length: 260 }, () => [rand.gauss() * 0.3, rand() * TAU, Math.sqrt(rand())]);
  const cone = new THREE.ConeGeometry(1, SLOPE, 28).translate(0, SLOPE / 2, 0), heaps = take(s.many(cone, 8, '#f6efd9', { rough: 0.9 })), sacks = take(s.many(new THREE.SphereGeometry(0.13, 14, 10).scale(1, 1.05, 0.9), 64, '#c9a66b', { rough: 0.95 }));
  // The heap that stands for the chosen square, always drawn 1.4 units wide, with things of known size beside it.
  const HX = 2.5, HR = 1.45, heap = take(s.cone(1, 1, '#f3ead0', { rough: 0.95 })), M = new THREE.Matrix4(), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const peak = s.blob(1, 'rock', { seed: 3, bump: 0.35, seg: 40, squash: 1 }), cap = s.blob(1, 'snow', { seed: 3, bump: 0.35, seg: 40, squash: 1 });
  const things = [['a grain', 0.002, s.sculpt([{ ball: [0, 0.5, 0], r: [1.6, 0.5, 0.5] }], '#fbf6e6', { cell: 0.08 })], ['a cup', 0.095, cup(s, { r: 0.45, h: 1 })], ['a person', 1.75, person(s, { h: 1, shirt: 'teal' })], ['a house', 8, house(s, { w: 1.1, h: 0.62, d: 0.9 })], ['a tower of 100 metres', 100, tower(s, { w: 0.3, d: 0.3, h: 1, floors: 28 })], ['the highest building, 828 metres', 828, s.group(...[[0.075, 0, 0.45], [0.05, 0.45, 0.25], [0.03, 0.7, 0.16], [0.009, 0.86, 0.14]].map(([r, y, h]) => s.cyl(r, h, 'steel', { at: [0, y + h / 2, 0], rough: 0.4 })))], ['Mount Everest', 8849, s.group(s.cone(1.5, 1, 'rock', { at: [0, 0.5, 0], rough: 1 }), s.cone(0.46, 0.307, 'snow', { at: [0, 0.848, 0], rough: 0.9 }))]].map(([name, real, m], i) => { const g = s.group(m); take(g, HX, 0, 0); const o = { name, real, g, side: i % 2 ? 1 : -1, k: 0 }; s.label(name, on(() => o.k > 0.16 && o.k < 3.3 && [g.position.x, Math.max(0.35, o.k + 0.1), g.position.z]), { side: 'top' }); return o; }); void peak; void cap;
  s.anchor('square', on(() => { const q = at(Math.round(p.square) - 1); return [q[0], q[1] + 0.12, q[2]]; })); s.anchor('heap', on(() => [HX, HR * SLOPE * 0.75, 0.45])); s.anchor('last', on(() => at(63))); s.anchor('beside', on(() => { const o = things.filter((q) => q.k > 0.05 && q.k < 3.3).at(-1); return o ? [o.g.position.x, o.k * 0.6, o.g.position.z + 0.1] : [HX, 0.8, 0.4]; }));
  let key = '', clock = 0, auto = -1, size = radius(128);
  const lay = (sq) => {
    for (let i = 0; i < 64; i++) { const [x, y, z] = at(i); fields.at(i, x, y - 0.02, z, 1).tint(i, i === sq - 1 ? hot : (i + Math.floor(i / 8)) % 2 ? dark : light); } fields.show(64).done();
    let g = 0, h = 0, k = 0; for (let i = 0; i < sq; i++) { const [x, y, z] = at(i), n = 2 ** i; if (i < 8) for (let j = 0; j < n; j++) { const [tilt, a, q] = spots[(j * 7 + i * 31) % 260], r = n < 5 ? 0.05 * (n - 1) : Math.min(0.17, 0.028 * Math.sqrt(n)) * q; turn.setFromAxisAngle(UP, a); grains.turn(g++, x + r * Math.cos(n < 5 ? j * 2.1 : a * 3), y + 0.014 + (n > 30 ? 0.05 * (1 - q) : 0), z + r * Math.sin(n < 5 ? j * 2.1 : a * 3), 1, turn); void tilt; } else if (i < 12) { const r = 0.1 * 2 ** ((i - 8) / 3); heaps.at(h++, x, y, z, r); } else sacks.at(k++, x, y + 0.1, z, 0.7 + 0.008 * i); }
    grains.show(g).done(); heaps.show(h).done(); sacks.show(k).done();
  };
  return {
    root, start() { auto = -1; }, run() { s.set('square', 1); auto = 1; },
    update(dt) {
      if (auto > 0) { auto += dt * 2.6; const q = Math.min(64, Math.floor(auto)); if (q !== p.square) s.set('square', q); if (q >= 64) auto = -1; }
      const exact = clamp(p.square, 1, 64), sq = Math.round(exact); if (`${sq}` !== key) { key = `${sq}`; lay(sq); }
      size = radius(2 ** (exact - 1)); const unit = HR / size; heap.scale.set(HR, HR * SLOPE, HR); heap.position.set(HX, (HR * SLOPE) / 2, 0);
      for (const o of things) { o.k = o.real * unit; o.g.visible = o.k > 0.05 && o.k < 3.3; o.g.scale.setScalar(o.k); const w = o.name === 'Mount Everest' ? 1.5 * o.k : o.name === 'a grain' ? 1.6 * o.k : 0.45 * o.k; if (o.name === 'Mount Everest') o.g.position.set(HX + 1.2, 0, -1.6 - o.k); else o.g.position.set(o.k > 1.6 ? HX + 1.35 : HX + (HR + 0.12 + w) * o.side, 0, o.k > 1.6 ? -1.3 - 0.35 * o.k : 0.2); }
      void M; if ((clock -= dt) < 0) { clock = 0.12; const n = 2 ** (sq - 1), kg = n * GRAIN; s.read('a', many(n)); s.read('b', weight(kg)); s.read('c', `${metres(radius(n) * SLOPE)} high`); s.read('d', n < MEAL ? 'not even one meal' : kg < HARVEST / 50 ? `${many(Math.round(n / MEAL))} meals` : `${fmt(kg / HARVEST, kg < HARVEST * 10 ? 2 : 0)} harvests of the whole world`); }
    },
    chart(ctx, w, h, c) {
      const X = w < 520 ? 88 : 108, data = Array.from({ length: 64 }, (_, i) => [i + 1, i * Math.log10(2)]), { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 22, h: h - 40, c, grid: 4, xmin: 1, xmax: 64, ymin: 0, ymax: 20, series: [{ data, color: c.accent, width: 2.8 }] }), sq = Math.round(p.square);
      const names = [[3000, 'a meal'], [2.8e9, 'a lorry of 70 t'], [HARVEST / GRAIN, 'a world harvest']]; for (const [n, name] of names) { const y = my(Math.log10(n)); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mx(1), y); ctx.lineTo(mx(64), y); ctx.stroke(); ctx.setLineDash([]); label(ctx, w < 520 ? name.replace('a lorry of 70 t', 'a lorry').replace('a world harvest', 'world harvest') : name, X - 8, y + 4, { color: c.muted, size: 11, align: 'right' }); }
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(sq), my((sq - 1) * Math.log10(2)), 5.5, 0, TAU); ctx.fill(); for (const n of [1, 16, 32, 48]) label(ctx, `${n}`, mx(n), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'square', w - 22, h - 9, { color: c.muted, size: 11, align: 'right' });
      label(ctx, w < 520 ? 'grains, in steps of ten' : 'grains on the square; each line up means 100,000 times more', X + 10, 22, { color: c.muted, size: 11 });
    },
  };
}

// ---------- the pond ----------

const FULL = 1024, BRAKE = { no: Infinity, late: 24, early: 12 };
function pond(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(23), R = 3.5;
  take(s.disc(9, '#86a866', { tex: 'grass', texSize: 2.2, rough: 1 }), 0, -0.02, 0); take(s.disc(R + 0.12, '#6d5d45', { rough: 1 }), 0, 0.0, 0); take(s.disc(R, '#2f6d86', { rough: 0.12, metal: 0.1 }), 0, 0.02, 0);
  for (let i = 0; i < 26; i++) { const a = rand() * TAU; take(s.blob(rand.range(0.08, 0.2), 'stone', { seed: i, flat: 0.5 }), (R + rand.range(0.1, 0.3)) * Math.cos(a), 0.04, (R + rand.range(0.1, 0.3)) * Math.sin(a)); }
  const leaf = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); for (let i = 0; i <= 28; i++) { const a = 0.22 + (i / 28) * (TAU - 0.44); sh.lineTo(Math.cos(a), Math.sin(a)); } return new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }).rotateX(-Math.PI / 2); })();
  const pads = take(s.many(leaf, FULL, 'white', { rough: 0.7, cast: false })), tones = ['#4f9a4a', '#5fab52', '#3f8a45', '#6db55a'].map((c) => s.tone(c)), blooms = take(s.many('ball', 60, '#f6d7e4', { r: 0.07, cast: false }));
  // Places in a sunflower pattern, visited in a random order that starts near the shore.
  const place = Array.from({ length: FULL }, (_, i) => { const r = R * 0.975 * Math.sqrt((i + 0.5) / FULL), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), rand() * TAU, 0.12 * rand.range(0.92, 1.1)]; }), first = [2.0, 1.6]; const order = Array.from({ length: FULL }, (_, i) => i).map((i) => [i, Math.hypot(place[i][0] - first[0], place[i][1] - first[1]) + rand() * 1.6]).sort((a, b) => a[1] - b[1]).map((q) => q[0]);
  let taken = 0, auto = -1, clock = 0, key = '', far = [0, 0.1, 0]; const turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  /** Doublings up to a day. From the day of the brake each doubling takes twice as long. */
  const steps = (day) => { const b = BRAKE[p.brake]; return Math.min(day, b) / p.pace + Math.max(0, day - b) / (2 * p.pace) - taken; }, count = (day) => Math.min(FULL, 2 ** Math.max(0, steps(day)));
  const fullAt = () => { const b = BRAKE[p.brake], need = 10 + taken, before = b / p.pace; return need <= before ? need * p.pace : b + (need - before) * 2 * p.pace; };
  s.anchor('leaf', on(() => { const q = place[order[0]]; return [q[0], 0.08, q[1]]; })); s.anchor('shore', on(() => [2.6, 0.1, 2.4])); s.anchor('free', on(() => far));
  return {
    root, start() { taken = 0; auto = -1; }, run() { taken = 0; s.set('day', 0); auto = 0; }, halve() { taken += 1; },
    update(dt, t) {
      if (auto >= 0) { auto += dt * 2.5; const d = Math.min(60, auto); s.set('day', Math.floor(d * 2) / 2); if (count(d) >= FULL || d >= 60) auto = -1; }
      const n = Math.round(count(p.day)), k = `${n}`; if (k !== key) { key = k; let b = 0; for (let i = 0; i < n; i++) { const [x, z, a, r] = place[order[i]]; turn.setFromAxisAngle(UP, a); pads.turn(i, x, 0.03 + (i % 5) * 0.004, z, r, turn).tint(i, tones[i % 4]); if (i % 23 === 5 && b < 60) blooms.at(b++, x, 0.09, z, 1); } pads.show(n).done(); blooms.show(b).done(); const q = place[order[Math.min(FULL - 1, Math.floor((n + FULL) / 2))]]; far = [q[0], 0.08, q[1]]; } void t;
      if ((clock -= dt) < 0) { clock = 0.12; const left = fullAt() - p.day, was = Math.round(count(Math.max(0, p.day - 1))); s.read('a', fmt(n)); s.read('b', n / FULL < 0.01 ? 'less than one hundredth' : `${fmt((100 * n) / FULL)} % of the pond`); s.read('c', n >= FULL ? 'it is full' : `${fmt(left, left % 1 ? 1 : 0)} ${left === 1 ? 'day' : 'days'}`); s.read('d', p.day < 1 ? 'nothing yet' : n >= FULL && was >= FULL ? 'no room left' : `${fmt(n - was)} ${n - was === 1 ? 'leaf' : 'leaves'}`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, data = Array.from({ length: 121 }, (_, i) => [i / 2, (100 * count(i / 2)) / FULL]), { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: 100, series: [{ data, color: c.accent, width: 2.8 }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.day), my((100 * count(p.day)) / FULL), 5.5, 0, TAU); ctx.fill(); label(ctx, 'full', X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'half', X - 8, my(50) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'empty', X - 8, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); for (const d of [0, 10, 20, 30, 40, 50]) label(ctx, `${d}`, mx(d), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'day', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- a shelf ruled in tens ----------

const LO = -4, HI = 6; // from a tenth of a gram to a thousand tonnes, in kilograms as powers of ten
function shelf(s) {
  const { p } = s, { root, take, on } = own(s), L = 8.4, Y = 1.0; root.add(s.ground(0, { name: '#cfd8c4', r: 7 }));
  take(s.box(L + 0.8, 0.12, 1.9, 'wood', { at: [0, Y - 0.06, -0.1], r: 0.03 })); for (const x of [-3.9, 0, 3.9]) take(s.box(0.14, Y - 0.12, 1.4, 'darkwood', { at: [x, (Y - 0.12) / 2, -0.1], r: 0.02 })); take(s.box(L + 0.3, 0.03, 0.2, '#f4efe2', { at: [0, Y + 0.015, 0.72], r: 0 }));
  const list = [['bee', 1e-4, bee(s, { l: 0.5 })], ['sparrow', 0.03, bird(s, { size: 0.62, name: 'brown' })], ['cat', 4, cat(s, { h: 0.6 })], ['person', 70, person(s, { h: 1.35, shirt: 'orange' })], ['horse', 500, horse(s, { h: 1.2 })], ['lorry', 2e4, truck(s, { l: 1.7 })], ['airliner', 3e5, plane(s, { l: 1.9 })]].map(([name, kg, m], i) => ({ name, kg, g: take(s.group(m)), i, top: [0.5, 0.55, 0.65, 1.4, 1.25, 0.75, 0.75][i] }));
  list[1].g.children[0].fold?.(true); const where = (kg) => { const even = kg / 10 ** HI, tens = (Math.log10(Math.max(kg, 1e-9)) - LO) / (HI - LO); return -L / 2 + L * lerp(even, tens, p.tens); };
  const ticks = take(s.many('ball', 120, 'ink', { r: 0.02, cast: false })), marks = [[1e-3, '1 gram'], [1, '1 kilogram'], [1000, '1 tonne'], [1e5, '100 t'], [1e6, '1,000 tonnes']];
  marks.forEach(([kg, text]) => s.label(text, on(() => (kg > 5e4 || p.tens > 0.85) && (kg !== 1e5 || p.tens < 0.15) && [where(kg), Y - 0.12, 0.9]), { side: 'bottom' })); s.label('0', on(() => p.tens < 0.15 && [-L / 2, Y - 0.12, 0.9]), { side: 'bottom' });
  list.forEach((o) => s.label(o.name, on(() => (p.tens > 0.8 || o.i > 4 || o.i === 0) && [o.g.position.x, Y + o.top, o.g.position.z]), { side: 'top', plain: false }));
  s.anchor('ruler', on(() => [where(1), Y + 0.05, 0.75])); s.anchor('crowd', on(() => [list[2].g.position.x + 0.1, Y + 0.5, 0.2])); s.anchor('heavy', on(() => [list[6].g.position.x, Y + 0.5, 0.2])); s.anchor('person', on(() => [list[3].g.position.x, Y + 1.0, 0.2]));
  let clock = 0;
  return {
    root, start() {},
    update(dt) {
      for (const o of list) { const crowd = (1 - p.tens) * (o.i < 6 ? 1 : 0); o.g.position.set(where(o.kg), Y + (o.i === 0 ? 0.25 : o.i === 1 ? 0.12 : o.i === 6 ? 0.28 : 0), 0.35 - crowd * (o.i * 0.24)); }
      let k = 0; for (let e = LO; e < HI; e++) for (let m = 1; m < 10; m++) ticks.at(k++, where(m * 10 ** e), Y + 0.04, 0.72, m === 1 ? 1.7 : 0.8); ticks.at(k++, where(10 ** HI), Y + 0.04, 0.72, 1.7); if (p.tens < 0.5) for (let m = 1; m < 10; m++) ticks.at(k++, where(m * 1e5), Y + 0.04, 0.72, 1.7); ticks.show(k).done();
      if ((clock -= dt) < 0) { clock = 0.15; s.read('a', 'a bee, a tenth of a gram'); s.read('b', 'a full airliner, 300 tonnes'); s.read('c', 'three thousand million times'); s.read('d', p.tens > 0.95 ? 'ten times as much' : p.tens < 0.05 ? '100 tonnes more' : 'something in between'); }
    },
    chart(ctx, w, h, c) {
      const X = w < 520 ? 112 : 150, W = w - X - 118, rows = [['sound, +10 decibels', 'sound, +10 dB', 10, 'power'], ['acid, 1 pH lower', 'acid, 1 pH', 10, 'acid'], ['earthquake, +1', 'quake, +1', 31.6, 'energy'], ['earthquake, +2', 'quake, +2', 1000, 'energy']];
      rows.forEach(([name, short, f, what], i) => { const y = 10 + i * 30, ww = (Math.log10(f) / 3) * W; ctx.fillStyle = i > 1 ? c.hot : c.accent; ctx.fillRect(X, y, ww, 19); label(ctx, w < 520 ? short : name, X - 8, y + 14, { color: c.ink, size: 12, align: 'right' }); label(ctx, `× ${fmt(f)} ${w < 520 ? '' : what}`, X + ww + 7, y + 14, { color: c.ink, size: 12 }); }); label(ctx, 'what one step on the scale means', w - 16, h - 6, { color: c.muted, size: 11, align: 'right' }); void clamp;
    },
  };
}
