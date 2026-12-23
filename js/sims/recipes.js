// Recipes for reactions: fixed numbers, one ingredient that runs out, leftovers. Four scenes: parts that are put
// together one to four (toys) or one to two (molecules); five bottles of vinegar with more and more baking soda and
// a balloon that measures the gas; a candle that shuts itself in; and an airbag filled by weighed-out powder.
import { fmt, clamp, plot, label } from '../kit.js';
import { ATOM, balloon, flame, person, table, vessel } from '../sim/props.js';

const PARTS = {
  toy: { A: ['body', 'bodies'], B: ['wheel', 'wheels'], out: ['toy car', 'toy cars'], need: 4, gives: 1, line: '1 body + 4 wheels → 1 car' },
  water: { A: ['oxygen, O₂', 'oxygen, O₂'], B: ['hydrogen, H₂', 'hydrogen, H₂'], out: ['water, H₂O', 'water, H₂O'], need: 2, gives: 2, line: 'O₂ + 2 H₂ → 2 H₂O' },
  ammonia: { A: ['nitrogen, N₂', 'nitrogen, N₂'], B: ['hydrogen, H₂', 'hydrogen, H₂'], out: ['ammonia, NH₃', 'ammonia, NH₃'], need: 3, gives: 2, line: 'N₂ + 3 H₂ → 2 NH₃' },
};
const SODA = 84.01, ACID = 0.833, ROOM = 24.06; // g/mol; mol of acetic acid per litre of 5 % vinegar; litres per mole of gas at 20 °C
const AZIDE = 65.01, WARM = 24.47; // sodium azide, g/mol; litres per mole at 25 °C
const LIMIT = 0.165; // a candle needs about this share of oxygen

export default {
  id: 'recipes',
  label: 'A workbench with a tray of toy car bodies, a tray of wheels and a tray for finished cars',
  shadow: 7,
  views: {
    home: { from: [0, 5.7, 9], at: [0, 0, 0.25] },
    done: { from: [3, 4.2, 5.8], at: [2.6, 0.2, 0.1] },
    row: { from: [0, 3.3, 12.2], at: [0, 1.65, 0] },
    last: { from: [2.7, 2.2, 9], at: [2.4, 1.6, 0] },
    candle: { from: [0.5, 3.2, 10.2], at: [0.45, 1.5, 0] },
    wick: { from: [0.6, 2.2, 7.2], at: [0.1, 1.55, 0] },
    waterline: { from: [0.8, 1.35, 7], at: [0.1, 1, 0] },
    bag: { from: [0.6, 3.6, 9.6], at: [0.55, 1.95, 0] },
    wheel: { from: [0.4, 3, 6.2], at: [1.0, 2.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'parts', options: [{ value: 'parts', label: 'Count the parts', view: 'home' }, { value: 'row', label: 'Five balloons', view: 'row' }, { value: 'candle', label: 'Candle under a glass', view: 'candle' }, { value: 'bag', label: 'Airbag', view: 'bag' }] },
    what: { label: 'Make', value: 'toy', options: [{ value: 'toy', label: 'Toy cars' }, { value: 'water', label: 'Water' }, { value: 'ammonia', label: 'Ammonia' }], when: (p) => p.mode === 'parts' },
    first: { label: 'Bodies (or O₂, N₂)', min: 1, max: 6, step: 1, value: 3, when: (p) => p.mode === 'parts' },
    second: { label: 'Wheels (or H₂)', min: 1, max: 24, step: 1, value: 10, when: (p) => p.mode === 'parts' },
    vinegar: { label: 'Vinegar in each bottle', min: 40, max: 140, step: 10, value: 80, unit: 'mL', when: (p) => p.mode === 'row' },
    glass: { label: 'Size of the glass', min: 0.5, max: 2.5, step: 0.1, value: 1, unit: 'L', digits: 1, when: (p) => p.mode === 'candle' },
    tall: { label: 'Add a taller candle', value: false, when: (p) => p.mode === 'candle' },
    air: { label: 'Show 100 bits of the air', value: true, when: (p) => p.mode === 'candle' },
    grams: { label: 'Powder in the inflator', min: 20, max: 200, step: 5, value: 130, unit: 'g', when: (p) => p.mode === 'bag' },
    inside: { label: 'Look into the bag', value: true, when: (p) => p.mode === 'bag' },
  },
  actions: { build: { label: 'Put together', primary: true }, tip: 'Tip the soda in', cover: 'Cover the candle', crash: 'Crash', again: 'Start again' },
  readouts: { a: 'Recipe', b: { parts: 'You have', row: 'In each bottle', candle: 'Time', bag: 'Powder and gas' }, c: { parts: 'Runs out first', row: 'Runs out first', candle: 'Oxygen', bag: 'For the bag' }, d: { parts: 'You get', row: 'Result', candle: 'What happens', bag: 'What happens' } },
  notes: {
    trayA: { title: 'First ingredient', text: 'Each one needs a fixed number of parts from the next tray. Half a car does not count.' },
    trayB: { title: 'Second ingredient', text: 'Divide by the number in the recipe, and you know for how many products it is enough.' },
    heap: { title: 'Leftover soda', text: 'All the acid is used up. This powder found no partner.' },
    flameSpot: { title: 'The flame', text: 'Hot wax vapour meets oxygen here. The more oxygen is missing, the smaller and cooler the flame.' },
    waterIn: { title: 'Water in the glass', text: 'It rises when the flame dies: the warm gas cools and shrinks, and its steam turns back into water.' },
    cushion: { title: 'The bag', text: 'Nylon cloth, filled with nitrogen in about 30 thousandths of a second.' },
    inflator: { title: 'The inflator', text: 'A steel can with pills of solid fuel. Cut open here.' },
  },
  anchors: ['finished', 'spare', 'smallest', 'equal', 'oxygen', 'soot', 'tallwick', 'head', 'dome'],
  chart: { height: 150, label: 'What comes out against what goes in' },

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    let auto = true; // the first toy cars build themselves, so that something happens at the first glance
    const scenes = { parts: parts(s), row: row(s), candle: candle(s), bag: airbag(s) };
    const run = (k, f) => () => { auto = false; s.set('mode', k); scenes[k][f](); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); },
        what: () => scenes.parts.start(), first: () => scenes.parts.start(), second: () => scenes.parts.start(), vinegar: () => scenes.row.start(), glass: () => scenes.candle.start(), tall: () => scenes.candle.start(), grams: () => scenes.bag.start(),
      },
      act: { build: run('parts', 'go'), tip: run('row', 'go'), cover: run('candle', 'go'), crash: run('bag', 'go'), again() { auto = false; scenes[p.mode].start(); } },
      update(dt, t) { if (auto && t > 1.6) { auto = false; if (p.mode === 'parts') scenes.parts.go(); } scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
const say = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;

// ---------- 1. a tray of this, a tray of that ----------

function parts(s) {
  const { p, THREE } = s, root = s.add(s.group()), V3 = THREE.Vector3, Q = THREE.Quaternion;
  root.add(table(s, { w: 9.6, d: 4.4, h: 0.14, y: -0.02, name: 'wood' }));
  const TX = [-3, 0, 3], tray = (x) => {
    const g = s.group(s.box(2.8, 0.05, 2.5, '#e9dfc8', { at: [0, 0.03, 0], tex: 'fabric', texSize: 0.4 }));
    for (const z of [-1.28, 1.28]) g.add(s.box(2.96, 0.2, 0.1, 'darkwood', { at: [0, 0.08, z], r: 0.03 }));
    for (const x2 of [-1.43, 1.43]) g.add(s.box(0.1, 0.2, 2.5, 'darkwood', { at: [x2, 0.08, 0], r: 0.03 }));
    g.position.set(x, 0, 0); root.add(g);
  };
  TX.forEach(tray);
  // A small hammer and a pencil: this is somebody's bench.
  root.add(s.group(s.cyl(0.05, 1.5, 'wood', { rot: [0, 0, Math.PI / 2] }), s.box(0.16, 0.5, 0.16, 'iron', { at: [0.72, 0, 0], rot: [Math.PI / 2, 0, 0], r: 0.03 })).translateX(-1.5).translateY(0.08).translateZ(1.85));
  root.add(s.cyl(0.035, 1.1, 'yellow', { seg: 6, rot: [0, 0.1, Math.PI / 2], at: [1.3, 0.04, 1.85] }));

  // The toy: a bevelled wooden body with a round window, four wheels with a hub.
  const shape = new THREE.Shape(); shape.moveTo(-0.5, 0.06); shape.lineTo(-0.5, 0.2); shape.quadraticCurveTo(-0.49, 0.27, -0.4, 0.28); shape.lineTo(-0.3, 0.29); shape.quadraticCurveTo(-0.22, 0.5, -0.1, 0.5); shape.lineTo(0.1, 0.5); shape.quadraticCurveTo(0.2, 0.49, 0.26, 0.3); shape.lineTo(0.42, 0.26); shape.quadraticCurveTo(0.51, 0.24, 0.5, 0.14); shape.lineTo(0.5, 0.06); shape.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0.355, 0.085, 0, Math.PI * 2, true); shape.holes.push(hole);
  const bodyShape = new THREE.ExtrudeGeometry(shape, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -0.13);
  const tyre = new THREE.LatheGeometry([[0, -0.05], [0.12, -0.05], [0.15, -0.03], [0.155, 0], [0.15, 0.03], [0.12, 0.05], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), s.low ? 16 : 36), cap = new THREE.LatheGeometry([[0, -0.066], [0.045, -0.064], [0.055, -0.05], [0.055, 0.05], [0.045, 0.064], [0, 0.066]].map(([x, y]) => new THREE.Vector2(x, y)), s.low ? 10 : 20);
  const body = s.many(bodyShape, 6, 'red', { rough: 0.45 }), wheel = s.many(tyre, 24, 'darkwood', { rough: 0.5 }), hub = s.many(cap, 24, 'sand', { rough: 0.5 });
  const atomA = s.many('ball', 12, ATOM.O[0], { r: 0.18, rough: 0.45 }), atomB = s.many('ball', 48, ATOM.H[0], { r: 0.12, rough: 0.45 });
  const all = [body, wheel, hub, atomA, atomB]; all.forEach((m) => root.add(m.mesh));

  const flat = new Q(), upright = new Q().setFromAxisAngle(new V3(1, 0, 0), Math.PI / 2);
  let list = [], T = 0, going = false, clock = 1, made = 0, left = [0, 0], shown = 0;
  const num = () => [Math.round(p.first), Math.round(p.second)];
  const cell = (i, cols, dx, dz, rows) => [(i % cols - (cols - 1) / 2) * dx, (Math.floor(i / cols) - (rows - 1) / 2) * dz];
  /** Every body, wheel or atom with its place before and after. set: the round in which it is used, −1 = left over. */
  function lay() {
    const R = PARTS[p.what], [a, b] = num(); made = Math.min(a, Math.floor(b / R.need)); left = [a - made, b - made * R.need]; list = []; all.forEach((m) => { for (let i = 0; i < m.count; i++) m.hide(i); });
    const add = (many, i, from, to, q0, q1, set, more) => list.push({ many, i, from: new V3(...from), to: to ? new V3(...to) : null, q0, q1, set, more });
    if (p.what === 'toy') {
      const home = (k) => { const [x, z] = cell(k, 2, 1.25, 0.78, 3); return [TX[2] + x, z]; };
      for (let i = 0; i < a; i++) { const [x, z] = cell(i, 2, 1.25, 0.78, 3), [hx, hz] = home(i); add(body, i, [TX[0] + x, 0.02, z], i < made && [hx, 0.15, hz], flat, flat, i < made ? i : -1); }
      for (let j = 0; j < b; j++) { const [x, z] = cell(j, 6, 0.43, 0.58, 4), set = Math.floor(j / 4), [hx, hz] = home(set), w = j % 4, use = set < made; add(wheel, j, [TX[1] + x, 0.11, z], use && [hx + (w % 2 ? 0.29 : -0.29), 0.21, hz + (w < 2 ? 0.21 : -0.21)], flat, upright, use ? set : -1, hub); }
      return;
    }
    const N = p.what === 'ammonia', per = R.need, step = N ? 0.62 : 0.6; for (let i = 0; i < 12; i++) atomA.tint(i, ATOM[N ? 'N' : 'O'][0]);
    const home = (k) => { const [x, z] = cell(k, 4, step, 0.72, 3); return [TX[2] + x, z]; };
    for (let i = 0; i < a; i++) { const [x, z] = cell(i, 2, 1.2, 0.75, 3), use = i < made; for (const k of [0, 1]) { const [hx, hz] = home(i * 2 + k); add(atomA, i * 2 + k, [TX[0] + x + (k ? 0.12 : -0.12), 0.24, z], use && [hx, N ? 0.3 : 0.25, hz], flat, flat, use ? i : -1); } }
    for (let j = 0; j < b; j++) {
      const [x, z] = cell(j, 6, 0.44, 0.58, 4), set = Math.floor(j / per), use = set < made;
      for (const k of [0, 1]) {
        const n = (j % per) * 2 + k, [hx, hz] = home(set * 2 + (n >= per ? 1 : 0)), m = n % per, ang = N ? (m * Math.PI * 2) / 3 + 0.5 : m ? -0.62 : Math.PI + 0.62; // the hydrogens end up on a new molecule
        add(atomB, j * 2 + k, [TX[1] + x + (k ? 0.08 : -0.08), 0.18, z], use && [hx + Math.cos(ang) * 0.2, N ? 0.2 : 0.22, hz - Math.sin(ang) * 0.2], flat, flat, use ? set : -1);
      }
    }
  }
  const tag = [0, 1, 2].map((k) => s.label('', () => root.visible && [TX[k], 0.5, -1.35], { side: 'top', tone: k === 2 ? 'good' : undefined }));
  s.anchor('trayA', () => root.visible && [TX[0] - 1.2, 0.2, 1.1]); s.anchor('trayB', () => root.visible && [TX[1] - 1.2, 0.2, 1.1]);
  s.anchor('finished', () => root.visible && (list.find((q) => q.set === 0)?.to || [TX[2], 0.2, 0])); s.anchor('spare', () => { const q = list.find((x) => x.set < 0); return root.visible && (q ? q.from : [0, 0.1, 0]); });
  const v = new V3(), q = new Q();
  return {
    root,
    start() { lay(); T = 0; going = false; shown = 0; clock = 1; },
    go() { lay(); T = 0; going = true; clock = 1; },
    chart(ctx, w, h, c) {
      const R = PARTS[p.what], [a, b] = num(), top = Math.max(4, a * R.gives), box = { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 24, ymax: top * 1.25 };
      const { mx, my } = plot(ctx, { ...box, series: [{ data: Array.from({ length: 24 * 8 + 1 }, (_, i) => [i / 8, Math.min(a, Math.floor(i / 8 / R.need)) * R.gives]), color: c.accent, width: 2.5 }] });
      const y = Math.min(a, Math.floor(b / R.need)) * R.gives; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(b), my(y), 6, 0, 7); ctx.fill();
      label(ctx, `${R.out[1]} you can make`, 54, 20, { color: c.accent, size: 12 }); label(ctx, `${R.B[1]} on the bench →`, w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, String(a * R.gives), 40, my(a * R.gives) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      if (a * R.need < 22) label(ctx, `now the ${R.A[1]} limit`, mx(a * R.need) + 6, my(a * R.gives) - 6, { color: c.muted, size: 11 });
    },
    update(dt) {
      const R = PARTS[p.what], [a, b] = num(); if (going) T += dt;
      let done = 0;
      for (const it of list) {
        const u = it.set < 0 || !going ? 0 : smooth((T - it.set * 0.55 - (it.i % 4) * 0.05) / 1.1); if (it.set >= 0 && u >= 0.98 && (it.many === body || (it.many === atomA && it.i % 2 === 0))) done += 1;
        v.copy(it.from); if (u) { v.lerp(it.to, u); v.y += Math.sin(u * Math.PI) * 1.1; } q.slerpQuaternions(it.q0, it.q1, u);
        it.many.turn(it.i, v.x, v.y, v.z, 1, q); it.more?.turn(it.i, v.x, v.y, v.z, 1, q);
      }
      all.forEach((m) => m.done());
      shown = done;
      if ((clock += dt) < 0.1) return; clock = 0;
      const end = shown === made && going, na = a - shown, nb = b - shown * R.need;
      tag[0].set(`${say(na, R.A)}${end && na ? ' left over' : ''}`); tag[1].set(`${say(nb, R.B)}${end && nb ? ' left over' : ''}`); tag[2].set(`${say(shown * R.gives, R.out)}`);
      const lim = a * R.need < b ? R.A[1] : a * R.need > b ? R.B[1] : 'both at the same time';
      s.read('a', R.line); s.read('b', `${say(a, R.A)}, ${say(b, R.B)}`); s.read('c', lim); s.read('d', `${say(made * R.gives, R.out)}${left[0] ? `, ${say(left[0], R.A)} left` : ''}${left[1] ? `, ${say(left[1], R.B)} left` : ''}`);
    },
  };
}

// ---------- 2. five bottles, five balloons ---------- (1 unit = 10 cm)

function row(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(3), GAP = 1.78, R = 0.44, H = 1.35, SIZE = 0.95;
  root.add(table(s, { w: 10, d: 2.6, h: 0.14, y: 0, name: 'wood' }));
  const set = [2, 4, 6, 8, 10].map((g, i) => {
    const x = (i - 2) * GAP, jar = vessel(s, { kind: 'flask', r: R, h: H, liquid: 'yellow', ticks: false }), air = balloon(s, { r: SIZE, name: 'red' });
    jar.position.set(x, 0, 0); air.position.set(x, H + 0.03, 0); root.add(jar, air, s.cyl(0.155, 0.12, 'red', { at: [x, H - 0.02, 0], seg: 24, rough: 0.35 }));
    const heap = s.lathe([[0.3, 0], [0.22, 0.05], [0.1, 0.12], [0.001, 0.14]], 'white', { at: [x, 0.03, 0] }); root.add(heap);
    // The card in front: the grams as sugar-cube sized blocks would be too small to read, so a label says it.
    s.label(`${g} g soda`, () => root.visible && [x, -0.02, 0.75], { side: 'bottom' });
    return { g, x, jar, air, heap, gas: 0, tag: s.label('', () => root.visible && T > 0 && [x, H + 0.12 + air.radius * 2.36, 0], { side: 'top', tone: 'accent' }) };
  });
  const fall = s.many('ball', 90, 'white', { r: 0.035, cast: false }), foam = s.many('ball', s.low ? 60 : 150, 'foam', { r: 0.055, cast: false }); root.add(fall.mesh, foam.mesh);
  const F = Array.from({ length: 90 }, () => [rand.range(-0.07, 0.07), rand(), rand.range(-0.07, 0.07)]), B = Array.from({ length: foam.count }, () => [rand() * 6.28, Math.sqrt(rand()), rand()]);
  let T = 0, clock = 1;
  const acid = () => (p.vinegar / 1000) * ACID, litres = (g) => Math.min(g / SODA, acid()) * ROOM, spare = (g) => Math.max(0, g - acid() * SODA);
  s.anchor('heap', () => { const q = set.find((x) => spare(x.g) > 0.2); return root.visible && T > 3 && q && [q.x + 0.05, 0.1, 0.2]; });
  s.anchor('smallest', () => root.visible && [set[0].x, H + 0.3, 0.2]); s.anchor('equal', () => root.visible && [set[3].x, H + 1, 0.4]);
  return {
    root,
    start() { T = 0; clock = 1; const wet = (p.vinegar / (Math.PI * (R * 10) ** 2 * 0.92)) / (H * 10); for (const q of set) q.jar.level(wet + 0.01); },
    go() { this.start(); T = 0.001; },
    chart(ctx, w, h, c) {
      const top = acid() * ROOM, { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 11, ymax: 3, series: [{ data: [[0, 0], [acid() * SODA, top], [11, top]], color: c.accent, width: 2.5 }] });
      ctx.fillStyle = c.hot; for (const q of set) { ctx.beginPath(); ctx.arc(mx(q.g), my(q.gas), 5.5, 0, 7); ctx.fill(); }
      label(ctx, 'litres of gas', 54, 20, { color: c.accent, size: 12 }); label(ctx, 'grams of soda →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '3', 40, my(3) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      ctx.setLineDash([4, 4]); ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(mx(acid() * SODA), my(0)); ctx.lineTo(mx(acid() * SODA), my(top)); ctx.stroke(); ctx.setLineDash([]); label(ctx, `the acid runs out at ${fmt(acid() * SODA, 1)} g`, mx(acid() * SODA) + (acid() * SODA > 7 ? -6 : 6), my(0) - 8, { color: c.muted, size: 11, align: acid() * SODA > 7 ? 'right' : 'left' });
    },
    update(dt, t) {
      if (T) T += dt; const k = T ? 1 - Math.exp(-Math.max(0, T - 0.7) / 1.5) : 0;
      set.forEach((q, i) => {
        q.gas = litres(q.g) * k; const r = Math.cbrt((3 * q.gas) / (4 * Math.PI)); q.air.size(Math.max(0.2, r / SIZE)); q.air.rotation.z = T ? 0 : 0.5; q.air.position.x = q.x;
        const dose = q.g / 10, drop = clamp(T / 0.7, 0, 1), m = spare(q.g) * k + q.g * (1 - k) * drop; q.heap.visible = T > 0.3 && m > 0.15; const e = Math.cbrt(m / 6); q.heap.scale.set(e, e, e);
        q.tag.set(`${fmt(q.gas, 1)} L`);
        // Powder falls out of the balloon, then foam on the surface while gas is made.
        for (let j = 0; j < 18; j++) { const [x, u, z] = F[i * 18 + j], y = H + 0.3 - Math.max(0, T - u * 0.5) ** 2 * 9; if (T > u * 0.5 && y > 0.1 && u < dose + 0.1 && T < 1.4) fall.at(i * 18 + j, q.x + x, y, z); else fall.hide(i * 18 + j); }
        const each = foam.count / 5, live = T ? (1 - k) * clamp((T - 0.5) * 2, 0, 1) : 0, lv = q.jar.top;
        for (let j = 0; j < each; j++) { const id = i * each + j, [a, rr, z] = B[id], on = z < live * (0.35 + dose * 0.8); if (on) foam.at(id, q.x + Math.cos(a) * rr * 0.36, lv + 0.02 + (id % 5) * 0.045 * live * (0.6 + dose) + Math.sin(t * 7 + a) * 0.012, Math.sin(a) * rr * 0.36, 0.6 + z * 0.7); else foam.hide(id); }
      });
      fall.done(); foam.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      const lim = acid() * SODA; s.read('a', '84 g soda + 60 g acid → 24 L of gas'); s.read('b', `${fmt(p.vinegar)} mL vinegar holds ${fmt(acid() * 60.05, 1)} g acid`); s.read('c', `Soda, up to ${fmt(lim, 1)} g. Above that the acid`); s.read('d', T ? `${fmt(k * acid() * ROOM, 1)} L in the largest balloons` : 'Balloons empty, soda still inside them');
    },
  };
}

// ---------- 3. a candle shuts itself in ---------- (1 unit = 5 cm)

function candle(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), WET = 0.24, LAYERS = 12, R0 = 1, H0 = 2.6, SPEED = 3;
  root.add(table(s, { w: 8.4, d: 5.2, h: 0.14, y: 0, name: 'wood' }));
  root.add(s.lathe([[0.001, 0], [1.5, 0], [1.58, 0.03], [2.2, 0.32], [2.42, 0.42], [2.46, 0.44], [2.43, 0.465], [2.2, 0.38], [1.6, 0.09], [1.5, 0.06], [0.001, 0.06]], 'white', { rough: 0.3, seg: 72 }));
  const outside = s.disc(1, 'teal', { opacity: 0.5, rough: 0.12 }), inWater = s.cyl(1, 1, 'teal', { opacity: 0.55, cast: false, seg: 48, r: 0, rough: 0.12 }) /* a little ink in the water */; root.add(outside, inWater);
  const glass = s.group(), tumbler = vessel(s, { kind: 'glass', r: R0, h: H0, level: 0, ticks: false }); tumbler.rotation.x = Math.PI; tumbler.position.y = H0; glass.add(tumbler); root.add(glass);
  const make = (x, z, h) => { // a wax candle with a worn, hollow top, a run of wax and a bent wick
    const g = s.group(s.lathe([[0.001, 0], [0.215, 0], [0.22, 0.03], [0.22, h - 0.04], [0.205, h], [0.17, h - 0.01], [0.1, h - 0.05], [0.001, h - 0.055]], '#f3ead2', { rough: 0.4 }), s.tube([[0.14, h - 0.01, 0.15], [0.17, h - 0.08, 0.15], [0.165, h - 0.3, 0.155]], 0.028, '#f3ead2', { rough: 0.35 }), s.tube([[0, h - 0.06, 0], [0.005, h + 0.04, 0], [0.03, h + 0.1, 0.01]], 0.014, 'black')), f = flame(s, { size: 0.62 });
    f.position.set(0.01, h + 0.03, 0); g.add(f); g.position.set(x, 0.06, z); root.add(g); return { g, f, h, x, z, k: 1, lit: true, out: 0, o: 0.209 };
  };
  const short = make(0, 0, 1.0), long = make(0.45, -0.12, 1.55), both = [short, long];
  const smoke = s.many('ball', 28, 'grey', { r: 0.07, opacity: 0.3, cast: false }); root.add(smoke.mesh);
  // Legend: one ball of each kind in a little dish.
  const COL = { O: 'red', N: 'sky', C: 'black' }; const legend = [['O', 'oxygen'], ['N', 'nitrogen'], ['C', 'carbon dioxide']]; const card = s.group(s.box(0.42, 1.6, 0.06, 'wood', { at: [0, 0.8, 0], r: 0.03 }), s.box(0.6, 0.06, 0.4, 'darkwood', { at: [0, 0.03, 0] })); card.position.set(2.85, 0, -0.7); root.add(card);
  legend.forEach(([k, name], i) => { card.add(s.ball(0.12, COL[k], { at: [0, 1.32 - i * 0.44, 0.09], rough: 0.5 })); s.label(name, () => root.visible && p.air && [2.98, 1.32 - i * 0.44, -0.6], { side: 'right', plain: true }); });
  const bits = s.many('ball', 100, 'sky', { r: 0.062, cast: false, rough: 0.5 }), P = Array.from({ length: 100 }, (_, i) => ({ v: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.7), at: new THREE.Vector3(), kind: i < 21 ? 'O' : 'N' })); root.add(bits.mesh);
  let T = -1, x = [], warm = 0, n = 1, used = 0, rise = 0, clock = 1, k = 1, drop = 0, data = [], ended = 0, y0 = 0;
  const wideAt = (y) => k * (R0 * (1 - 0.21 * clamp(y / (H0 * k), 0, 1)) - 0.05);
  const layer = (c) => clamp(Math.floor(((c.h + 0.1) / (H0 * k)) * LAYERS), 0, LAYERS - 1);
  s.anchor('flameSpot', () => root.visible && [short.x + 0.08, short.h + 0.35, 0.05]); s.anchor('tallwick', () => root.visible && p.tall && [long.x, long.h + 0.35, long.z]);
  s.anchor('waterIn', () => root.visible && T > 0 && [-wideAt(rise) * 0.55, WET + rise, wideAt(rise) * 0.8]); s.anchor('oxygen', () => { const q = P.find((b) => b.kind === 'O' && b.at.y > y0 + 0.4 && b.at.z > 0); return root.visible && p.air && T > 0 && q && q.at; }); s.anchor('soot', () => root.visible && [2.85, 0.44, -0.6]); s.anchor('dome', () => root.visible && [wideAt(1.4) * 0.9, glass.position.y + H0 * k * 0.62, wideAt(1.4) * 0.35]);
  return {
    root,
    start() {
      T = -1; drop = 0; k = Math.cbrt(p.glass / 0.82); glass.scale.setScalar(k); x = Array(LAYERS).fill(0.209); warm = 0; n = 1; used = 0; rise = 0; data = [[0, 20.9]]; ended = 0; clock = 1;
      long.g.visible = p.tall; short.x = p.tall ? -0.33 : 0; short.g.position.x = short.x; both.forEach((c) => { c.k = 1; c.lit = true; c.out = 0; c.o = 0.209; });
      P.forEach((b, i) => { b.kind = i < 21 ? 'O' : 'N'; const y = rand.range(0.15, 0.95) * H0 * k, r = Math.sqrt(rand()) * (wideAt(y) - 0.1), a = rand() * 6.28; b.at.set(Math.cos(a) * r, 0.06 + y, Math.sin(a) * r); bits.tint(i, COL[b.kind]); });
    },
    go() { this.start(); T = -0.9; },
    chart(ctx, w, h, c) {
      const far = Math.max(30, Math.ceil((p.glass * 34) / 10) * 10), { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: far, ymax: 24, series: [{ data: data.filter((d) => d[0] <= far), color: c.hot, width: 2.6 }] });
      ctx.setLineDash([5, 4]); ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(mx(0), my(LIMIT * 100)); ctx.lineTo(mx(far), my(LIMIT * 100)); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'oxygen at the flame, %', 54, 20, { color: c.hot, size: 12 }); label(ctx, 'below this line a candle goes out', w - 20, my(LIMIT * 100) + 15, { color: c.muted, size: 11, align: 'right' }); label(ctx, `${far} seconds →`, w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '24', 40, my(24) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
    },
    update(dt, t) {
      const covered = T >= 0;
      if (T > -1 && T < 0) { drop = Math.min(1, drop + dt * 1.1); if (drop >= 1) T = 0; }
      glass.visible = T > -1; glass.position.y = 0.06 + (1 - smooth(drop)) * 3.2;
      if (covered) {
        const h = dt * SPEED / 3, V = (p.glass * 0.94) / LAYERS;
        for (let q = 0; q < 3; q++) {
          T += h; let on = 0;
          for (const c of both) {
            if (!c.lit || (c === long && !p.tall)) continue; on += 1;
            // The flame draws in air at its height, takes oxygen out and sends the hot rest up to the top; everything above it sinks a little.
            const j = layer(c), eats = 0.0019 * clamp((x[j] - 0.14) / 0.069, 0.2, 1) * h, air = 0.075 * h, plume = x[j] - eats / air, f = Math.min(0.5, air / V);
            const top = x[LAYERS - 1]; for (let i = j; i < LAYERS - 1; i++) x[i] += (x[i + 1] - x[i]) * f; x[LAYERS - 1] = top + (plume - top) * f; used += eats;
            c.o = x[j]; if (x[j] < LIMIT) { c.lit = false; c.out = T; }
          }
          for (let i = 0; i < LAYERS - 1; i++) { const d = (x[i + 1] - x[i]) * 0.06 * h; x[i] += d; x[i + 1] -= d; }
          warm += ((on ? 38 + on * 14 : 0) - warm) * (h / 7);
          // Warm gas needs more room: what does not fit bubbles out below the rim. Later the rest shrinks and water comes in.
          const kelvin = (295 + warm) / 295, lost = (used * 0.34) / p.glass; n = Math.min(n, 1 / kelvin + lost); rise = Math.max(0, 1 - (n - lost) * kelvin) * H0 * k * 0.92;
          if (!on && !ended) ended = T;
        }
        if (T - data[data.length - 1][0] > 0.4) data.push([T, (short.lit || !p.tall ? x[layer(short)] : x[layer(short)]) * 100]);
      }
      for (const c of both) { const goal = c.lit ? clamp((c.o - 0.15) / 0.059, 0.25, 1) : 0; c.k += (goal - c.k) * Math.min(1, dt * 5); c.f.flicker(t, c.k); }
      const low = covered ? (rise * 0.8 * k * k) / Math.max(1.5, 4 - k * k) : 0, lv = WET - Math.min(0.13, low); outside.position.y = lv; outside.scale.setScalar(1.5 + ((lv - 0.06) / 0.29) * 0.55);
      const top = WET + rise; inWater.visible = covered; inWater.position.y = (top + 0.07) / 2; inWater.scale.set(wideAt(rise / 2) - 0.01, top - 0.07, wideAt(rise / 2) - 0.01); y0 = top;
      // Of every hundred bits of air: how many are oxygen now?
      const mean = x.reduce((a, b) => a + b, 0) / LAYERS, want = Math.round(mean * 100); let have = P.filter((b) => b.kind === 'O').length;
      if (covered && have > want) { const near = P.filter((b) => b.kind === 'O').sort((a, b) => a.at.distanceTo(short.g.position) - b.at.distanceTo(short.g.position))[0]; near.kind = 'C'; near.at.set(short.x, short.h + 0.55, 0); near.v.set(0, 2.2, 0); bits.tint(P.indexOf(near), COL.C); }
      P.forEach((b, i) => {
        if (!p.air || !covered) { bits.hide(i); return; }
        b.at.addScaledVector(b.v, dt); if (rand() < dt * 0.6) b.v.set(rand.gauss() * 0.7, rand.gauss() * 0.7, rand.gauss() * 0.7);
        const roof = 0.06 + H0 * k - 0.22, rr = Math.hypot(b.at.x, b.at.z), lim = wideAt(b.at.y) - 0.09; if (b.at.y > roof) { b.at.y = roof; b.v.y = -Math.abs(b.v.y) * 0.5; } if (b.at.y < y0 + 0.08) { b.at.y = y0 + 0.08; b.v.y = Math.abs(b.v.y); }
        if (rr > lim) { b.at.x *= lim / rr; b.at.z *= lim / rr; const d = (b.v.x * b.at.x + b.v.z * b.at.z) / (lim * lim); if (d > 0) { b.v.x -= 2 * d * b.at.x; b.v.z -= 2 * d * b.at.z; } }
        bits.at(i, b.at.x, b.at.y, b.at.z);
      });
      bits.done();
      for (let i = 0; i < 28; i++) { const c = both[i % 2], a = c.out && T - c.out < 9 ? T / SPEED - c.out / SPEED - (i >> 1) * 0.13 : -1; if (a > 0 && a < 1.5 && c.g.visible) smoke.at(i, c.x + Math.sin(a * 5 + i) * 0.05, c.h + 0.2 + a * 0.7, c.z + Math.cos(a * 4) * 0.04, 0.5 + a); else smoke.hide(i); } smoke.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', 'Wax C₂₅H₅₂ + 38 O₂ → 25 CO₂ + 26 H₂O'); s.read('b', covered ? `${fmt(T, 0)} s under the glass (shown three times faster)` : 'As long as you like, in open air');
      s.read('c', !covered ? '21 of 100, and fresh air flows in' : ended ? `${fmt(mean * 100, 0)} of 100 are still there` : `${fmt(mean * 100, 1)} of 100 left`); s.read('d', ended ? `Out after ${fmt(short.out || ended, 0)} s${p.tall ? `, the taller one after ${fmt(long.out, 0)} s` : ''}. Water up ${fmt(rise * 5, 1)} cm` : covered ? `Gas ${fmt(22 + warm, 0)} °C, warm gas bubbles out` : 'Burns for hours');
    },
  };
}

// ---------- 4. an airbag ---------- (built in metres, drawn 2.6 times as large)

function airbag(s) {
  const { p, THREE } = s, root = s.add(s.group()), K = 2.6, cab = s.group(), rand = s.rng(5), V3 = THREE.Vector3;
  cab.scale.setScalar(K); cab.position.set(-0.35, 0, 0); root.add(cab);
  const SPEED = 50 / 3.6, CRUSH = 0.5, ACAR = SPEED ** 2 / (2 * CRUSH), STOP = SPEED / ACAR, VMAX = 0.06, P0 = 101325, RT = 8.314 * 298, LAG = 0.012, BURN = 0.026;
  // Floor pan, sill, dashboard, windscreen and roof line, cut through the middle.
  const cut = { rough: 0.6 };
  cab.add(s.box(2.1, 0.05, 1, 'steel', { at: [0.2, -0.02, 0], r: 0.015 }), s.box(2.1, 0.02, 0.94, '#4b4f57', { at: [0.2, 0.015, 0], tex: 'fabric', texSize: 0.12 }));
  cab.add(s.extrude([[0.72, 0.42], [0.63, 0.5], [0.58, 0.62], [0.6, 0.76], [0.68, 0.84], [0.9, 0.87], [1.14, 0.82], [1.2, 0.76], [1.22, 0.02], [1.02, 0.02], [0.98, 0.18], [0.92, 0.38]], 0.94, '#3d4148', { bevel: 0.02, tex: 'leather', texSize: 0.14, ...cut }));
  cab.add(s.box(0.012, 0.86, 0.96, 'glass', { at: [0.72, 1.14, 0], rot: [0, 0, 0.98], opacity: 0.22, cast: false }));
  for (const z of [-0.5]) cab.add(s.tube([[1.22, 0.78, z], [1.0, 0.93, z], [0.4, 1.36, z], [0.1, 1.42, z], [-0.5, 1.43, z], [-0.85, 1.3, z]], 0.028, 'accent', { tension: 0.2 }), s.tube([[1.22, 0.02, z], [1.24, 0.4, z], [1.22, 0.78, z]], 0.03, 'accent'), s.tube([[-0.42, 0.02, z], [-0.44, 0.7, z], [-0.5, 1.43, z]], 0.026, 'accent'));
  cab.add(s.box(1.6, 0.56, 0.05, 'accent', { at: [0.38, 0.35, -0.5], r: 0.02 }), s.box(1.45, 0.62, 0.008, 'glass', { at: [0.3, 1.0, -0.5], opacity: 0.2, cast: false }));
  for (const [x, y] of [[0.94, 0.16], [0.94, 0.2]]) cab.add(s.box(0.03, 0.12, 0.07, 'black', { at: [x - 0.02, y, y === 0.2 ? 0.14 : -0.04], rot: [0, 0, -0.5] }), s.tube([[x, y + 0.05, y === 0.2 ? 0.14 : -0.04], [x + 0.06, y + 0.22, y === 0.2 ? 0.14 : -0.04]], 0.01, 'steel'));
  // Seat: cushions as one soft body.
  const seat = s.sculpt([{ limb: [[-0.12, 0.24, 0.13], [0.3, 0.27, 0.13]], r: [0.1, 0.085] }, { limb: [[-0.12, 0.24, -0.13], [0.3, 0.27, -0.13]], r: [0.1, 0.085] }, { limb: [[-0.1, 0.24, 0.21], [0.28, 0.28, 0.21]], r: 0.07 }, { limb: [[-0.1, 0.24, -0.21], [0.28, 0.28, -0.21]], r: 0.07 }, { limb: [[-0.2, 0.32, 0.12], [-0.38, 0.86, 0.11]], r: [0.095, 0.08] }, { limb: [[-0.2, 0.32, -0.12], [-0.38, 0.86, -0.11]], r: [0.095, 0.08] }, { limb: [[-0.18, 0.36, 0.2], [-0.35, 0.78, 0.18]], r: 0.065 }, { limb: [[-0.18, 0.36, -0.2], [-0.35, 0.78, -0.18]], r: 0.065 }, { ball: [-0.44, 1.09, 0], r: [0.055, 0.09, 0.13], turn: [0, 0, 0.25] }, { limb: [[-0.4, 0.92, 0.05], [-0.43, 1.04, 0.05]], r: 0.012, melt: 0.01 }, { limb: [[-0.4, 0.92, -0.05], [-0.43, 1.04, -0.05]], r: 0.012, melt: 0.01 }], '#7d8591', { cell: 0.022, melt: 0.05, tex: 'fabric', texSize: 0.1 });
  cab.add(seat, s.box(0.5, 0.1, 0.34, 'black', { at: [0.05, 0.1, 0] }));
  // Crash-test dummy: yellow skin, target discs at the head.
  const who = person(s, { h: 1.72, shirt: 'sand', trousers: '#5a5f68', skin: '#e3b23c', hairstyle: 'bald', shoes: 'black' }), J = who.joints, HIP = [-0.05, 0.4]; who.rotation.y = Math.PI / 2; cab.add(who);
  for (const z of [-1, 1]) J.head.add(s.cyl(0.028, 0.006, 'black', { at: [z * 0.076, 0.135, -0.01], rot: [0, 0, Math.PI / 2], cast: false }), s.cyl(0.012, 0.009, 'yellow', { at: [z * 0.077, 0.135, -0.01], rot: [0, 0, Math.PI / 2], cast: false }));
  // Steering wheel: rim, three spokes, column; its axis points at the driver's chest.
  const HUB = new V3(0.5, 0.72, 0), AX = new V3(-Math.cos(0.42), Math.sin(0.42), 0), wheel = s.group(s.ring(0.185, 0.017, 'black', { rough: 0.5 }), s.cyl(0.062, 0.05, '#33363c', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0] })); for (const a of [0, Math.PI, -Math.PI / 2]) { const sp = s.box(0.12, 0.03, 0.018, 'black', { at: [Math.cos(a) * 0.115, Math.sin(a) * 0.115, -0.005], rot: [0, 0, a] }); wheel.add(sp); }
  wheel.quaternion.setFromUnitVectors(new V3(0, 0, 1), AX); wheel.position.copy(HUB); cab.add(wheel, s.tube([[0.52, 0.71, 0], [0.78, 0.6, 0]], 0.03, 'black'));
  // The bag: a cushion whose size follows the amount of gas, pushed in where the head meets it.
  const ball = new THREE.SphereGeometry(1, s.low ? 28 : 64, s.low ? 18 : 40), rest = ball.attributes.position.array.slice(), skinB = s.mesh(ball, '#f4f1e8', { rough: 0.9, side: 'double' }), clear = skinB.material.clone(); clear.transparent = true; clear.opacity = 0.42; clear.depthWrite = false; const solid = skinB.material; cab.add(skinB);
  const gas = s.many('ball', 120, 'blue', { r: 0.013, cast: false }), G = Array.from({ length: 60 }, () => ({ u: [rand.gauss(), rand.gauss(), rand.gauss()], v: [rand.gauss(), rand.gauss(), rand.gauss()], a: rand() * 6.28 })); G.forEach((q) => { const l = Math.hypot(...q.u) / (rand() ** 0.33 * 0.86); q.u = q.u.map((k) => k / l); }); cab.add(gas.mesh);
  const belt = s.rope(8, '#2c2f36', { r: 0.013 }); cab.add(belt.bodies.mesh, belt.joints.mesh);
  // The inflator, enlarged and cut open, on a stand in front.
  const can = s.group(), C0 = [2.9, 0.95, 1.1]; can.position.set(...C0); root.add(can);
  can.add(s.cyl(0.62, 0.7, 'steel', { open: true, side: 'double', arc: Math.PI * 1.45, rot: [0, Math.PI * 0.28, 0] }), s.cyl(0.66, 0.08, 'steel', { at: [0, 0.38, 0] }), s.cyl(0.66, 0.08, 'steel', { at: [0, -0.38, 0] }), s.cyl(0.1, 0.62, 'copper', { at: [0, 0, 0] }), s.cyl(0.4, 0.5, 'darkwood', { at: [0, -0.68, 0], top: 0.3 }));
  for (let i = 0; i < 12; i++) can.add(s.cyl(0.03, 0.03, 'black', { at: [Math.cos(i * 0.52) * 0.67, 0.38, Math.sin(i * 0.52) * 0.67], rot: [0, -i * 0.52, Math.PI / 2], seg: 12, r: 0, cast: false }));
  const pills = s.many(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 18), 96, 'bone', { rough: 0.7 }), pillAt = Array.from({ length: 96 }, (_, i) => { const l = Math.floor(i / 16), k = i % 16, r = k < 6 ? 0.24 : 0.45, a = k < 6 ? k * 1.047 + l : (k - 6) * 0.628 + l * 0.3; return [Math.cos(a) * r, -0.3 + l * 0.105, Math.sin(a) * r, new THREE.Quaternion().setFromEuler(new THREE.Euler(rand.range(-0.25, 0.25), 0, rand.range(-0.25, 0.25)))]; }); can.add(pills.mesh);
  s.label('inflator, enlarged', () => root.visible && [C0[0], C0[1] + 0.5, C0[2]], { side: 'top', plain: true });
  const time = s.label('', () => root.visible && T >= 0 && [2.05, 3.35, 0], { side: 'center', priority: 3 });

  let T = -1, xh = 0, vh = 0, burnt = 0, mol = 0, Vb = 0, gauge = 0, peak = 0, hit = '', data = [], clock = 1, lean = 0; const face = new V3();
  const LEAN = 0.3, REACH = 0.72, FREE = 0.5, total = () => (p.grams / AZIDE) * 1.5;
  s.anchor('head', () => root.visible && J.head.localToWorld(new V3(0, 0.14, 0.11))); s.anchor('cushion', () => root.visible && Vb > 0.004 && cab.localToWorld(HUB.clone().addScaledVector(AX, 0.17 * Math.cbrt(Vb / VMAX)).add(new V3(0, 0.2 * Math.cbrt(Vb / VMAX), 0.12)))); s.anchor('inflator', () => root.visible && [C0[0] - 0.1, C0[1] - 0.05, C0[2] + 0.55]);
  /** One step of the crash; the head (5 kg with the neck) flies on while the car brakes, until the bag or the wheel stops it. */
  function step(h) {
    T += h; const on = clamp((T - LAG) / BURN, 0, 1), was = burnt; burnt = on * on * (3 - 2 * on); mol += total() * (burnt - was);
    const size = Math.cbrt(Math.min(1, (mol * RT) / P0 / VMAX)), thick = 0.33 * size, d = Math.max(0, xh - (FREE - thick)), dent = Math.min(VMAX * 0.6, d * 0.12), room = VMAX - dent;
    gauge = Math.max(0, (mol * RT) / room - P0); Vb = Math.min(room, (mol * RT) / P0); mol = Math.max(0, mol - 0.2 * Math.sqrt(gauge) * h); // two holes in the back let gas out
    const push = gauge * Math.min(0.12, d * 1.3), wall = xh > FREE ? 9e5 * (xh - FREE) + 900 * vh : 0, acc = (push + Math.max(0, wall)) / 5, car = T < STOP ? ACAR : 0;
    vh += (car - acc) * h; if (vh < 0 && T > STOP) vh *= 1 - h * 60; xh = Math.max(0, xh + vh * h);
    if (T > 0.02) peak = Math.max(peak, acc / 9.81); if (!hit && d > 0.02 && size > 0.3) hit = 'bag'; if (xh > FREE + 0.002) hit = 'wheel';
  }
  return {
    root,
    start() { T = -1; xh = vh = burnt = mol = Vb = gauge = peak = 0; hit = ''; data = []; clock = 1; },
    go() { this.start(); T = 0; },
    chart(ctx, w, h, c) {
      const { my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 130, ymax: 70, series: [{ data: data.map((d) => [d[0], d[1]]), color: c.cold, width: 2.6 }, { data: data.map((d) => [d[0], d[2]]), color: c.hot, width: 2.6 }] });
      label(ctx, 'gas in the bag, litres', 54, 20, { color: c.cold, size: 12 }); label(ctx, 'head to steering wheel, cm', w - 20, 20, { color: c.hot, size: 12, align: 'right' }); label(ctx, '130 thousandths of a second →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '70', 40, my(70) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
    },
    update(dt, t) {
      if (T >= 0 && T < 0.13) { const real = dt / 50, n = 40; for (let i = 0; i < n; i++) step(real / n); if (!data.length || T * 1000 - data[data.length - 1][0] > 1) data.push([T * 1000, Vb * 1000, (FREE - Math.min(FREE, xh)) * 100]); }
      const go = Math.max(0, xh); lean = -LEAN + go / REACH;
      who.position.set(HIP[0] + go * 0.12, HIP[1] - 0.9 * (1.72 / 1.7), 0);
      who.pose({ body: [lean, 0, 0], head: [clamp(go * 1.1, 0, 0.5) + 0.12, 0, 0], lLeg: [-1.42 - lean, 0, 0.06], rLeg: [-1.42 - lean, 0, -0.06], lShin: [0.95 - go * 0.2, 0, 0], rShin: [0.95 - go * 0.2, 0, 0], lArm: [-1.12 - lean * 0.8, 0, -0.06], rArm: [-1.12 - lean * 0.8, 0, 0.06], lFore: [-0.42 - go * 1.5, 0, 0], rFore: [-0.42 - go * 1.5, 0, 0] }); who.updateMatrixWorld(true);
      cab.worldToLocal(J.head.localToWorld(face.set(0, 0.12, 0.02)));
      const chest = (y, z, x) => cab.worldToLocal(J.body.localToWorld(new V3(x, y, z))); belt.set([[-0.46, 1.02, -0.47], chest(0.54, 0.02, 0.15), chest(0.36, 0.125, 0.06), chest(0.18, 0.12, -0.05), chest(0.04, 0.115, -0.14), [-0.08, 0.27, 0.26]]);
      // Shape of the bag: a flat cushion; little gas leaves it wrinkled, the head makes a dent.
      const full = clamp(Vb / VMAX, 0, 1), size = Math.cbrt(full), pos = ball.attributes.position, a = pos.array, slack = clamp(1 - gauge / 4000, 0, 1) * 0.1; skinB.visible = Vb > 0.0004;
      if (skinB.visible) {
        const wide = 0.32 * size, deep = 0.165 * size, side = new V3(0, 0, 1), up = new V3().crossVectors(side, AX), c = HUB.clone().addScaledVector(AX, 0.03 + deep), R = 0.135;
        for (let i = 0; i < a.length; i += 3) {
          const x0 = rest[i], y0 = rest[i + 1], z0 = rest[i + 2], w = 1 + slack * (Math.sin(x0 * 9 + y0 * 7 + t * 2) * Math.sin(z0 * 8 - y0 * 11) - 0.35 * slack * 10 * Math.max(0, -y0) * 0.2);
          let X = c.x + up.x * y0 * wide * w + AX.x * z0 * deep * w, Y = c.y + up.y * y0 * wide * w + AX.y * z0 * deep * w; const Z = x0 * wide * w; const dx = X - face.x, dy = Y - face.y, l = Math.hypot(dx, dy, Z);
          if (l < R) { X = face.x + (dx / l) * R; Y = face.y + (dy / l) * R; } a[i] = X; a[i + 1] = Y; a[i + 2] = Z;
        }
        pos.needsUpdate = true; ball.computeVertexNormals();
        G.forEach((q, i) => { // nitrogen: molecules of two atoms
          for (let k = 0; k < 3; k++) q.u[k] += q.v[k] * dt * 0.35; const l = Math.hypot(...q.u); if (l > 0.86) { q.u = q.u.map((k) => (k / l) * 0.86); const d = q.u.reduce((m, k, j) => m + k * q.v[j], 0) / 0.74; q.v = q.v.map((k, j) => k - 2 * d * q.u[j]); }
          const x = c.x + up.x * q.u[1] * wide + AX.x * q.u[2] * deep, y = c.y + up.y * q.u[1] * wide + AX.y * q.u[2] * deep, z = q.u[0] * wide, e = 0.012; const on = p.inside && i < 60 * clamp(mol / 3, 0, 1) && Math.hypot(x - face.x, y - face.y, z) > R; for (const m of [0, 1]) if (on) gas.at(i * 2 + m, x + (m ? e : -e) * Math.cos(q.a), y + (m ? e : -e) * Math.sin(q.a), z); else gas.hide(i * 2 + m);
        });
      } else for (let i = 0; i < 120; i++) gas.hide(i);
      gas.done(); skinB.material = p.inside ? clear : solid; skinB.castShadow = true;
      const load = Math.round((p.grams / 200) * 96); pillAt.forEach(([x, y, z, q], i) => { const k = i < load ? 1 - burnt : 0; if (k > 0.02) pills.turn(i, x, y, z, k ** 0.33, q); else pills.hide(i); }); pills.done();
      if ((clock += dt) < 0.1) return; clock = 0; time.set(`${fmt(Math.max(0, T) * 1000, 0)} thousandths of a second`);
      const m = total(), L = m * WARM; s.read('a', '2 NaN₃ → 2 Na + 3 N₂'); s.read('b', `${fmt(p.grams)} g = ${fmt(p.grams / AZIDE, 2)} mol powder → ${fmt(m, 2)} mol gas = ${fmt(L, 0)} L`);
      s.read('c', L < 52 ? 'Too little for 60 litres' : L > 88 ? 'Too much: it gets as hard as a ball' : 'About right for 60 litres'); s.read('d', T < 0 ? 'Driving at 50 km/h' : hit === 'wheel' ? 'The head hits the steering wheel' : T > 0.11 ? `The bag stops the head, at most ${fmt(peak, 0)} times gravity` : 'The car stops, the head flies on');
    },
  };
}
