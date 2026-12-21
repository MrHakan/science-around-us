// The cell in three scenes: a cut-open cell whose parts can be picked, oxygen soaking into a ball-shaped
// cell (diffusion against use, so a cell that grows too wide starves in the middle), and the merger
// that gave complex cells their mitochondria.
import { fmt, clamp } from '../kit.js';

const PARTS = {
  nucleus: ['Nucleus', 'about 6 µm wide', 'Stores the DNA, the building plans'],
  mito: ['Mitochondrion', '1 to 2 µm long', 'Turns sugar and oxygen into usable energy'],
  er: ['Endoplasmic reticulum', 'sheets about 0.05 µm thick', 'Folds and moves new proteins and fats'],
  golgi: ['Golgi stack', 'about 1 to 3 µm wide', 'Sorts, tags and ships what the cell makes'],
  ribo: ['Ribosomes', '0.025 µm wide', 'Build proteins; every kind of cell has them'],
  skin: ['Cell membrane', '0.007 µm thick', 'Decides what gets in and out'],
  wall: ['Cell wall', '0.1 to several µm thick', 'A stiff box that holds the shape'],
  chloro: ['Chloroplast', 'about 5 µm wide', 'Catches sunlight and makes sugar'],
  vac: ['Central vacuole', 'up to 90 % of a plant cell', 'A water bag that keeps the cell firm'],
  loop: ['DNA loop', 'about 1 mm if stretched out', 'The plans, loose in the cell: no nucleus'],
  tail: ['Flagellum', 'about 10 µm long', 'A spinning tail for swimming'],
};
const KIND = { animal: ['Animal cell', '20 µm', 5.2], plant: ['Plant cell', '40 µm', 6.2], bacterium: ['Bacterium', '2 µm', 4.2] };

export default {
  id: 'cells',
  label: 'A cell cut open like a museum model, with its nucleus, power plants and other parts visible',
  shadow: 7,
  views: {
    home: { from: [0.9, 6, 7.4], at: [0, -0.25, 0.15] },
    mito: { from: [2.4, 2.5, 4.2], at: [1.5, 0.05, 0.95] },
    grow: { from: [1.3, 1.5, 11], at: [0, 0.1, 0] },
    small: { from: [0.5, 0.9, 3.9], at: [0, 0.2, 0] },
    guest: { from: [0.8, 3, 9], at: [0.75, 0, 0] },
    inside: { from: [0.4, 2, 6.6], at: [-0.2, 0, 0] },
    pocket: { from: [1.4, 1.3, 5], at: [0.15, 0, 0] },
    bug: { from: [2.6, 1.8, 6.6], at: [1.5, 0.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cell', options: [{ value: 'cell', label: 'Look inside', view: 'home' }, { value: 'grow', label: 'Grow it', view: 'grow' }, { value: 'guest', label: 'An old guest', view: 'guest' }] },
    kind: { label: 'Kind of cell', value: 'animal', options: [{ value: 'animal', label: 'Animal' }, { value: 'plant', label: 'Plant' }, { value: 'bacterium', label: 'Bacterium' }], when: (p) => p.mode === 'cell' },
    names: { label: 'Show names', value: true, when: (p) => p.mode === 'cell' },
    width: { label: 'Width of the cell', min: 20, max: 600, step: 10, value: 100, unit: 'µm', digits: 0, when: (p) => p.mode === 'grow' },
    cut: { label: 'Same stuff, divided into', value: 'one', options: [{ value: 'one', label: '1 cell' }, { value: 'eight', label: '8 cells' }, { value: 'many', label: '64 cells' }, { value: 'thin', label: '1 long thread' }], when: (p) => p.mode === 'grow' },
    time: { label: 'Time', min: 0, max: 1, step: 0.01, value: 0, format: (v) => (v < 0.25 ? 'about 2 billion years ago' : v < 0.95 ? 'over millions of years' : 'today'), when: (p) => p.mode === 'guest' },
  },
  actions: { next: 'Next part', power: 'Find the power plants', reset: 'Reset' },
  readouts: { a: 'You see', b: 'Real size', c: 'What it does' },
  notes: {
    middle: { title: 'The middle', text: 'In a complex cell this is the nucleus. When a cell grows, the middle is also the hardest place to supply.' },
    skin: { title: 'The skin of the cell', text: 'Everything a cell eats, and all its waste, has to pass through this thin, oily layer.' },
    mitoDna: { title: 'A ring of its own', text: 'Mitochondria carry their own small ring of DNA. It is a hint of where they came from: choose “An old guest”.' },
    supply: { title: 'Oxygen on its way in', text: 'The red dots wander at random. Cells use oxygen everywhere, so fewer and fewer dots are left further in.' },
    host: { title: 'The host', text: 'The larger partner was probably a relative of today’s archaea, microbes that have no nucleus.' },
  },
  anchors: ['thread', 'bug', 'pocket', 'guests', 'plans', 'ring'],

  build(s) {
    const { p } = s;
    s.ground(-2.35);
    const scenes = { cell: cellScene(s), grow: growScene(s), guest: guestScene(s) };
    s.anchor('middle', () => scenes[p.mode].middle()); s.anchor('skin', () => scenes[p.mode].skin());
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; },
        kind: () => scenes.cell.kind(), names: () => scenes.cell.kind(), width: () => scenes.grow.shape(), cut: () => scenes.grow.shape(),
      },
      act: {
        next() { s.set('mode', 'cell'); scenes.cell.next(); },
        power() { s.set('mode', 'cell'); if (p.kind === 'bacterium') s.set('kind', 'animal'); scenes.cell.pick('mito'); },
        reset() { if (p.mode === 'cell') { s.set('kind', 'animal'); scenes.cell.pick('nucleus'); } if (p.mode === 'grow') { s.set('cut', 'one'); s.set('width', 100); } if (p.mode === 'guest') s.set('time', 0); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

/** Lower half of a rounded body, open at the top: a ball (a = 0) or a rod along x. w(angle) waves the outline. */
function bowl(s, r, name, { a = 0, deep = 0.8, w = () => 1, opts = {} } = {}) {
  const nu = 72, nv = 14, pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = (i / nu) * Math.PI * 2, f = (j / nv) * (Math.PI / 2), k = r * w(u);
    pos.push(Math.sign(Math.cos(u)) * a + k * Math.cos(f) * Math.cos(u), -r * deep * Math.sin(f), k * Math.cos(f) * Math.sin(u));
    if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
  }
  const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return s.mesh(g, name, { side: 'double', ...opts });
}
const outline = (r, { a = 0, w = () => 1, n = 72 } = {}) => Array.from({ length: n }, (_, i) => { const u = (i / n) * Math.PI * 2; return [Math.sign(Math.cos(u)) * a + r * w(u) * Math.cos(u), r * w(u) * Math.sin(u)]; });
/** Flat cut face of a body, just under y = 0, with its skin drawn as a rounded edge. */
const face = (s, pts, fill, edge, tube) => s.group(s.extrude(pts, 0.04, fill, { rot: [Math.PI / 2, 0, 0], at: [0, -0.03, 0] }), s.tube(pts.map(([x, y]) => [x, 0, y]), tube, edge, { closed: true, seg: 160 }));

/** Mitochondrion cut open lengthwise: outer skin, folded inner skin, its own ring of DNA. */
function mito(s, l = 1) {
  const g = s.group(bowl(s, 0.3, 'orange', { a: 0.34, deep: 0.9 }), face(s, outline(0.29, { a: 0.34 }), 'yellow', 'orange', 0.045));
  for (let i = 0; i < 6; i++) g.add(s.box(0.045, 0.1, 0.34, 'orange', { r: 0.02, at: [-0.42 + i * 0.17, 0.03, (i % 2 ? 1 : -1) * 0.07] }));
  g.ring = s.ring(0.055, 0.016, 'blue', { at: [0.53, 0.05, 0.02], rot: [Math.PI / 2, 0, 0], seg: 24 }); g.add(g.ring);
  g.scale.setScalar(l);
  return g;
}

// ---------- 1. a cell cut open ----------

function cellScene(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(4), kinds = {};
  const flesh = s.tone('skin').lerp(s.tone('white'), 0.62), sap = s.tone('leaf').lerp(s.tone('white'), 0.72), pale = s.tone('teal').lerp(s.tone('white'), 0.68);
  const make = (id, build) => { const g = s.group(); root.add(g); kinds[id] = { g, parts: {}, labels: [] }; build(g, (key, obj, at, tag = true) => { g.add(obj); kinds[id].parts[key] = { obj, at }; s.onClick(obj, () => root.visible && g.visible && pick(key)); if (tag) kinds[id].labels.push([key, s.label(PARTS[key][0].replace('Endoplasmic reticulum', 'ER'), () => root.visible && g.visible && p.names && at, { side: 'top' })]); return obj; }); };
  const nucleus = (r) => {
    const g = s.group(bowl(s, r, 'violet', { deep: 0.9 }), face(s, outline(r * 0.98), s.tone('violet').lerp(s.tone('white'), 0.45), 'violet', r * 0.06), s.ball(r * 0.26, 'violet', { at: [r * 0.3, 0.03, -r * 0.2], seg: 20 }));
    const pts = Array.from({ length: 46 }, (_, i) => { const a = i * 0.83, q = r * (0.2 + 0.62 * Math.abs(Math.sin(i * 1.31))); return [Math.cos(a) * q, 0.05 + 0.04 * Math.sin(i), Math.sin(a) * q]; });
    g.add(s.tube(pts, r * 0.035, 'blue', { seg: 300 }));
    return g;
  };
  const ribosomes = (n, inside) => { const m = s.many('ball', n, 'ink', { r: 0.028, seg: 1 }); for (let i = 0; i < n;) { const x = rand.range(-3.2, 3.2), z = rand.range(-2.4, 2.4); if (inside(x, z)) m.at(i++, x, 0.03, z); } m.done(); return m.mesh; };
  const free = (list) => (x, z) => list.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r);

  make('animal', (g, part) => {
    const w = (u) => 1 + 0.05 * Math.sin(2 * u + 1) + 0.035 * Math.sin(3 * u);
    part('skin', s.group(bowl(s, 2.6, 'skin', { w, deep: 0.72 }), face(s, outline(2.58, { w }), flesh, 'skin', 0.075)), [-2.3, 0.1, 1.1]);
    part('nucleus', nucleus(0.92), [-0.4, 0.15, -0.6]).position.set(-0.4, 0, -0.35);
    const er = s.group(); // curved sheets wrapped round the nucleus
    for (let k = 0; k < 3; k++) er.add(s.tube(Array.from({ length: 9 }, (_, i) => { const a = 1.9 + i * 0.3, r = 1.16 + k * 0.19 + 0.04 * Math.sin(i * 2 + k); return [-0.4 + r * Math.cos(a), 0.02, -0.35 + r * Math.sin(a) * 0.98]; }), 0.055, 'blue', { seg: 60 }));
    part('er', er, [-1.75, 0.1, -0.9]);
    const golgi = s.group(); for (let k = 0; k < 5; k++) golgi.add(s.tube([[-0.5 + k * 0.06, 0.04, k * 0.14], [0, 0.04, 0.16 + k * 0.14], [0.5 - k * 0.06, 0.04, k * 0.14]], 0.05, 'gold', { seg: 24 }));
    part('golgi', golgi, [1.3, 0.15, -1.15]).position.set(1.3, 0, -1.4);
    const ms = s.group(); for (const [x, z, a, l] of [[1.55, 1.05, 0.5, 1], [-0.3, 1.65, -0.15, 0.9], [-1.7, 0.75, 1.1, 0.8], [1.75, -0.1, 1.3, 0.75], [0.35, -1.95, 0.1, 0.8]]) { const m = mito(s, l); m.position.set(x, 0.015, z); m.rotation.y = a; ms.add(m); }
    part('mito', ms, [1.55, 0.15, 1.05]);
    const spots = [[-0.4, -0.35, 1.7], [1.3, -1.2, 0.7], [1.55, 1.05, 0.7], [-0.3, 1.65, 0.6], [-1.7, 0.75, 0.6], [1.75, -0.1, 0.5], [0.35, -1.95, 0.55]];
    part('ribo', ribosomes(150, (x, z) => Math.hypot(x, z) < 2.4 && free(spots)(x, z)), [0.75, 0.1, 0.75]);
  });
  make('plant', (g, part) => {
    const box = (x, z, r) => { const o = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 8; i++) { const a = (a0 + i / 8) * Math.PI / 2; o.push([sx * (x - r) + r * Math.cos(a), sz * (z - r) + r * Math.sin(a)]); } return o; };
    part('wall', s.group(s.extrude(box(3.1, 2.15, 0.35), 1, 'leaf', { rot: [Math.PI / 2, 0, 0], at: [0, -0.55, 0] }), s.tube(box(3.02, 2.07, 0.35).map(([x, z]) => [x, 0, z]), 0.13, 'leaf', { closed: true, seg: 200 })), [-3, 0.1, 1.2]);
    part('skin', face(s, box(2.86, 1.91, 0.3), sap, 'skin', 0.045), [2.75, 0.1, 1.4]);
    const v = (u) => 1 + 0.07 * Math.sin(2 * u) + 0.05 * Math.cos(3 * u), vac = face(s, outline(1.32, { a: 0.35, w: v }), s.tone('water').lerp(s.tone('white'), 0.35), 'water', 0.05);
    part('vac', vac, [0.2, 0.1, -0.2]).position.set(0.2, 0.02, 0);
    part('nucleus', nucleus(0.62), [-2.1, 0.15, -0.95]).position.set(-2.1, 0, -0.95);
    const cs = s.group(); for (const [x, z, a] of [[-2.2, 0.55, 1.4], [-1.1, 1.52, 0.1], [0.5, 1.58, -0.05], [2.35, 0.75, 1.5], [2.3, -0.85, 1.7], [0.7, -1.6, 0]]) { const c = s.group(s.ball(0.42, 'green', { seg: 24 })); c.children[0].scale.set(1, 0.42, 0.62); for (let i = 0; i < 4; i++) c.add(s.cyl(0.085, 0.1, 'leaf', { at: [-0.25 + i * 0.165, 0.16 - Math.abs(i - 1.5) * 0.025, 0], seg: 14 })); c.position.set(x, 0.02, z); c.rotation.y = a; cs.add(c); }
    part('chloro', cs, [0.5, 0.2, 1.58]);
    const ms = s.group(); for (const [x, z, a] of [[1.7, 1.55, 0.2], [-0.7, -1.6, 0.1], [-2.35, 1.45, 0.7]]) { const m = mito(s, 0.62); m.position.set(x, 0.015, z); m.rotation.y = a; ms.add(m); }
    part('mito', ms, [1.7, 0.15, 1.55]);
  });
  make('bacterium', (g, part) => {
    part('skin', s.group(bowl(s, 1.15, 'teal', { a: 1, deep: 0.95 }), face(s, outline(1.13, { a: 1 }), pale, 'teal', 0.09)), [-1.6, 0.1, 0.95]);
    const pts = Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2, k = 0.55 + 0.42 * Math.sin(a * 9) * Math.cos(a * 2); return [1.35 * k * Math.cos(a), 0.07 + 0.06 * Math.sin(a * 13), 0.72 * k * Math.sin(a)]; });
    part('loop', s.tube(pts, 0.035, 'blue', { closed: true, seg: 400 }), [0.1, 0.15, 0]);
    part('ribo', ribosomes(170, (x, z) => Math.hypot(Math.max(0, Math.abs(x) - 1), z) < 0.98), [1.35, 0.1, 0.55]);
    const tail = s.rope(40, 'teal', { r: 0.035 }); const tg = s.group(tail.bodies.mesh, tail.joints.mesh); tg.swim = (t) => tail.set(Array.from({ length: 41 }, (_, i) => { const e = Math.min(1, i / 8) * 0.22; return [-2.15 - i * 0.06, -0.3 + Math.sin(i * 0.42 - t * 5) * e, Math.cos(i * 0.42 - t * 5) * e]; }));
    part('tail', tg, [-3.4, 0, 0]); kinds.bacterium.tail = tg;
  });
  const bar = s.group(s.box(1, 0.05, 0.05, 'ink')); root.add(bar); const barTag = s.label('', () => root.visible && bar.getWorldPosition(new s.THREE.Vector3()), { side: 'bottom', plain: true });
  s.anchor('mitoDna', () => root.visible && p.kind !== 'bacterium' && kinds[p.kind].parts.mito.obj.children[0].ring.getWorldPosition(new s.THREE.Vector3()));
  let chosen = 'nucleus', age = 9;
  function pick(key) { if (!kinds[p.kind].parts[key]) key = Object.keys(kinds[p.kind].parts)[0]; chosen = key; age = 0; const [name, size, job] = PARTS[key]; s.read('a', name); s.read('b', size); s.read('c', job); for (const [k, l] of kinds[p.kind].labels) l.el.style.fontWeight = k === key ? 750 : ''; }
  return {
    root, pick,
    middle: () => root.visible && (p.kind === 'plant' ? [-2.1, 0.12, -0.8] : p.kind === 'animal' ? [-0.55, 0.12, -0.1] : [0.1, 0.12, 0.1]),
    skin: () => root.visible && (p.kind === 'plant' ? [2.88, 0.05, 0.1] : p.kind === 'animal' ? [2.45, 0.05, 0.75] : [1.7, 0.05, 0.85]),
    next() { const keys = Object.keys(kinds[p.kind].parts); pick(keys[(keys.indexOf(chosen) + 1) % keys.length]); },
    kind() {
      for (const [k, v] of Object.entries(kinds)) v.g.visible = k === p.kind;
      // The bar is as long as a fixed real length on this model.
      const [, , wide] = KIND[p.kind], real = p.kind === 'animal' ? 5 : p.kind === 'plant' ? 10 : 0.5, full = parseFloat(KIND[p.kind][1]);
      bar.children[0].scale.x = (wide * real) / full; bar.position.set(-2, 0, 2.8); barTag.set(`${real} µm`);
      pick(kinds[p.kind].parts[chosen] ? chosen : 'skin');
    },
    update(dt, t) {
      age += dt;
      const { obj } = kinds[p.kind].parts[chosen], lift = age < 2.4 && chosen !== 'skin' && chosen !== 'wall' ? 0.09 * Math.abs(Math.sin(age * 3.9)) : 0;
      for (const [k, v] of Object.entries(kinds[p.kind].parts)) v.obj.position.y = (k === 'vac' ? 0.02 : 0) + (v.obj === obj ? lift : 0);
      kinds.bacterium.tail.swim(t);
      for (const k of ['animal', 'plant']) kinds[k].parts.mito.obj.children.forEach((m, i) => { m.position.y = 0.015 + 0.012 * Math.sin(t * 1.4 + i * 2); });
    },
  };
}

// ---------- 2. how far oxygen gets ----------

// Oxygen soaks in at the edge (0.05 mol/m³, as in tissue), spreads at 2·10⁻⁹ m²/s and is used up at
// 0.02 mol/m³ per second. For a ball the middle runs dry once the radius passes √(6·D·C/q) ≈ 173 µm.
const LIMIT = Math.sqrt((6 * 2e-9 * 0.05) / 0.02) * 1e6, UNIT = 0.005; // µm; scene units per µm

function growScene(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE;
  const RINGS = 36, SEG = 56, N = 1100, H = 0.2;
  const pos = [0, 0, 0], idx = [];
  for (let j = 1; j <= RINGS; j++) for (let i = 0; i < SEG; i++) { const a = (i / SEG) * Math.PI * 2; pos.push((j / RINGS) * Math.cos(a), (j / RINGS) * Math.sin(a), 0); const q = 1 + (j - 1) * SEG, n = (i + 1) % SEG; if (j === 1) idx.push(0, q + i, q + n); else idx.push(q - SEG + i, q + i, q + n, q - SEG + i, q + n, q - SEG + n); }
  const disc = new T.BufferGeometry(); disc.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); disc.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); disc.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3)); disc.setIndex(idx);
  const half = new T.SphereGeometry(1, 40, 20, Math.PI, Math.PI); // the back half
  const rim = new T.TorusGeometry(1, 0.035, 10, 72);
  const cells = Array.from({ length: 64 }, () => { const g = s.group(s.mesh(half, 'skin'), s.mesh(disc, '#ffffff', { vertexColors: true, receive: false }), s.mesh(rim, 'skin')); root.add(g); return g; });
  const dots = s.many('ball', N, 'red', { r: 0.034, seg: 1, cast: false }); root.add(dots.mesh);
  // The thread: the same amount of cell as a 600 µm ball, 150 µm wide and 6.4 mm long, laid in loops.
  const path = []; for (let k = 0; k < 5; k++) for (let i = 0; i <= 6; i++) { const x = -2.9 + (i / 6) * 5.8; path.push([(k % 2 ? -x : x), H + 1.84 - k * 0.92, 0]); if (i === 6 && k < 4) path.push([(k % 2 ? -3.32 : 3.32), H + 1.84 - k * 0.92 - 0.46, 0]); }
  const thread = s.group(s.tube(path, 0.375, 'skin', { seg: 420, opacity: 0.35, cast: false })), core = s.tube(path, 0.3, 'good', { seg: 420 }); core.material = core.material.clone(); thread.add(core); root.add(thread);
  const ruler = s.group(s.box(1, 0.04, 0.04, 'ink', { cast: false }), s.box(0.03, 0.16, 0.04, 'ink', { cast: false }), s.box(0.03, 0.16, 0.04, 'ink', { cast: false })); root.add(ruler);
  const tag = s.label('', () => root.visible && [0, ruler.position.y, 0.1], { side: 'bottom', plain: true });
  const hair = s.cyl(0.175, 4.4, 'brown', { at: [-2.6, H, -0.2] }); root.add(hair); s.label('a hair', () => root.visible && hair.visible && [-2.6, H + 1.6, 0], { side: 'left' });
  s.anchor('supply', () => root.visible && count > 0 && [spots[0][0] - R * 0.7, spots[0][1] - R * 0.55, 0.03]);
  s.anchor('thread', () => root.visible && [0.6, H + 0.92 * thread.scale.x, 0.35]);
  const fed = s.tone('red').lerp(s.tone('white'), 0.45), low = s.tone('violet').lerp(s.tone('white'), 0.25), dead = s.tone('night').lerp(s.tone('grey'), 0.25), tmp = new T.Color();
  const shade = (c) => (c <= 0 ? tmp.copy(dead) : tmp.copy(low).lerp(fed, clamp(c, 0, 1) ** 0.7));
  const rand = s.rng(8), D = 0.05, dot = [];
  let R = 0.25, count = 1, core0 = 0, spots = [[0, H]], live = 0;
  // Oxygen left at distance r from the centre of a ball of radius R (1 = as much as outside).
  const level = (r) => { const k = 1 / (LIMIT * UNIT) ** 2; return core0 ? (r <= core0 ? 0 : k * (r * r + (2 * core0 ** 3) / r - 3 * core0 ** 2)) : Math.max(0, 1 - k * (R * R - r * r)); };
  function shape() {
    const whole = (p.width * UNIT) / 2, n = p.cut === 'eight' ? 8 : p.cut === 'many' ? 64 : 1, cols = n === 8 ? 4 : n === 64 ? 11 : 1, rows = Math.ceil(n / cols);
    hair.visible = p.cut === 'one'; count = p.cut === 'thin' ? 0 : n; R = whole / Math.cbrt(n);
    const step = R * 2.12; spots = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols); return [((i % cols) - (inRow - 1) / 2) * step, H + ((rows - 1) / 2 - r) * step]; });
    // The starved core: C = k(R² − 3r² + 2r³/R) gives its radius.
    const lim = LIMIT * UNIT; core0 = 0;
    if (R > lim) { let a = 0, b = R; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((R * R - 3 * m * m + (2 * m ** 3) / R) / (lim * lim) > 1) a = m; else b = m; } core0 = a; }
    cells.forEach((g, i) => { g.visible = i < count; if (g.visible) { g.position.set(spots[i][0], spots[i][1], 0); g.scale.setScalar(R); } });
    const col = disc.attributes.color; for (let j = 0; j <= RINGS; j++) { shade(level((j / RINGS) * R)); for (let i = 0; i < (j ? SEG : 1); i++) tmp.toArray(col.array, (j ? 1 + (j - 1) * SEG + i : 0) * 3); } col.needsUpdate = true;
    thread.visible = p.cut === 'thin'; thread.scale.setScalar(Math.max(0.12, p.width / 600)); thread.position.y = H * (1 - thread.scale.x);
    if (thread.visible) core.material.color.copy(shade(1 - 1.5 * (p.width / 8 / LIMIT) ** 2));
    const wide = thread.visible ? 0.75 * thread.scale.x : 2 * R, low0 = thread.visible ? H - 2.35 * thread.scale.x : Math.min(...spots.map((q) => q[1])) - R;
    ruler.position.set(0, low0 - 0.22, 0); ruler.children[0].scale.x = wide; ruler.children[1].position.x = -wide / 2; ruler.children[2].position.x = wide / 2;
    const um = thread.visible ? p.width / 4 : p.width / Math.cbrt(n); tag.set(`${fmt(um, 0)} µm`);
    live = count ? Math.min(N, Math.round(count * clamp(48 * Math.PI * (R * R - core0 * core0) * (1 - 0.5 * Math.min(1, (R / lim) ** 2)), 6, 260))) : 0;
    for (let i = 0; i < live; i++) if (!dot[i] || dot[i].c >= count || Math.hypot(dot[i].x, dot[i].y) > R) dot[i] = start(i);
    const hungry = core0 ? (core0 / R) ** 3 : 0, area = thread.visible ? 4 / um : 6 / um;
    s.read('a', thread.visible ? 'One cell drawn out into a thread' : count === 1 ? 'One ball-shaped cell, cut in half' : `${count} cells, cut in half`);
    s.read('b', `${fmt(um, 0)} µm wide: ${um < 40 ? 'a normal body cell' : um < 90 ? 'as wide as a hair' : um < 160 ? 'like a human egg cell' : 'far bigger than normal cells'}`);
    s.read('c', `${hungry > 0.001 ? `${fmt(hungry * 100, 0)} % of the inside gets no oxygen` : 'Oxygen reaches everything'} (${fmt(area * 1000, 0)} mm² of skin per mm³)`);
  }
  const start = (i) => { const a = rand() * 6.283, r = R * Math.sqrt(rand()), c = i % Math.max(1, count); return level(r) > rand() ? { c, x: Math.cos(a) * r, y: Math.sin(a) * r } : { c, x: Math.cos(a) * R * 0.99, y: Math.sin(a) * R * 0.99 }; };
  return {
    root, shape,
    middle: () => root.visible && (count ? [spots[0][0], spots[0][1], 0.05] : [0, H, 0.35]),
    skin: () => root.visible && (count ? [spots[count - 1][0] + R * 0.72, spots[count - 1][1] + R * 0.7, 0.03] : [2.9, H + 1.84, 0.35]),
    update(dt) {
      const k = 4 * D / (LIMIT * UNIT) ** 2, jump = Math.sqrt(2 * D * Math.min(dt, 0.05));
      for (let i = 0; i < N; i++) {
        if (i >= live || !count) { dots.hide(i); continue; }
        const q = dot[i]; q.x += rand.gauss() * jump; q.y += rand.gauss() * jump;
        let r = Math.hypot(q.x, q.y);
        if (r > R) { q.x *= (2 * R - r) / r; q.y *= (2 * R - r) / r; r = 2 * R - r; if (r < 0) r = 0; }
        // Oxygen is used up everywhere at the same pace, so where little is left it vanishes fastest.
        if (rand() < (k * dt) / Math.max(0.02, level(r))) { const a = rand() * 6.283; q.x = Math.cos(a) * R * 0.985; q.y = Math.sin(a) * R * 0.985; }
        const [cx, cy] = spots[q.c]; dots.at(i, cx + q.x, cy + q.y, 0.03, clamp(R / 0.5, 0.45, 1));
      }
      dots.done();
    },
  };
}

// ---------- 3. how a bacterium became a power plant ----------

function guestScene(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, C = [-0.5, 0, 0], rand = s.rng(12);
  const ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // The host's skin: a ball whose right side can sink in to make a pocket.
  const skin = new T.SphereGeometry(1, 64, 48); skin.rotateZ(-Math.PI / 2);
  const base = Float32Array.from(skin.attributes.position.array), shell = s.mesh(skin, 'water', { opacity: 0.2, side: 'double', cast: false, rough: 0.6 });
  shell.renderOrder = 6; shell.frustumCulled = false; root.add(shell);
  const loops = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, k = 0.42 + 0.3 * Math.sin(a * 7); return [k * Math.cos(a), 0.3 * Math.sin(a * 5), k * Math.sin(a)]; });
  const plans = s.group(s.tube(loops, 0.045, 'violet', { closed: true, seg: 260 })), wrap = s.ball(0.8, 'violet', { opacity: 0.22, cast: false }); wrap.material = wrap.material.clone(); wrap.renderOrder = 5; plans.add(wrap); root.add(plans);
  const specks = s.many('ball', 90, 'ink', { r: 0.03, seg: 1, cast: false }); root.add(specks.mesh);
  const dust = Array.from({ length: 90 }, () => { const v = new T.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(0.35 + 0.55 * rand()); return [v.x, v.y, v.z]; });
  const makeGuest = () => {
    const g = s.group(), body = s.capsule(0.3, 0.62, 'orange', { rot: [0, 0, Math.PI / 2], opacity: 0.62, cast: false }), coat = s.capsule(0.38, 0.62, 'water', { rot: [0, 0, Math.PI / 2], opacity: 0.25, cast: false });
    const ring = s.ring(0.2, 0.03, 'blue', { rot: [0, 0, 0], seg: 40 }), folds = s.group(...[-0.42, -0.27, -0.12, 0.03, 0.18].map((x, i) => s.box(0.05, 0.4, 0.42, 'orange', { r: 0.02, at: [x, (i % 2 ? 1 : -1) * 0.05, 0] })));
    body.renderOrder = 4; coat.renderOrder = 5; coat.material = coat.material.clone();
    g.add(body, coat, ring, folds); Object.assign(g, { ring, coat, folds }); root.add(g); return g;
  };
  // Where the seven guests end up inside the cell, and which one each split off from.
  const HOME = [[1.05, 0.45, 0.55, 0.3], [0.7, -1.05, 0.75, -0.6], [-0.95, 0.95, 0.85, 0.7], [-1.25, -0.6, 0.6, 1.3], [0.55, 1.25, -0.55, -0.4], [-0.45, -1.3, -0.4, 0.2], [1.3, -0.3, -0.75, 1.2]], FROM = [0, 0, 0, 1, 0, 1, 2];
  const guests = HOME.map(makeGuest), cousin = makeGuest(), at = HOME.map(() => new T.Vector3());
  const tails = [guests[0], cousin].map((g) => { const r = s.rope(24, 'orange', { r: 0.025 }); g.add(r.bodies.mesh, r.joints.mesh); return r; });
  const genes = s.many('ball', 40, 'blue', { r: 0.055, seg: 2, cast: false }); root.add(genes.mesh);
  const inside = (n) => new T.Vector3(C[0] + HOME[n][0], C[1] + HOME[n][1], HOME[n][2]);
  s.label('host cell', () => root.visible && [C[0] - size * 0.75, C[1] + size * 0.72, 0], { side: 'left' });
  s.label('bacterium', () => root.visible && p.time < 0.3 && [at[0].x, at[0].y + 0.35, 0], { side: 'top' });
  s.label('nucleus', () => root.visible && p.time > 0.93 && [plans.position.x, plans.position.y + 0.75, 0.2], { side: 'top' });
  s.label('living cousin', () => root.visible && p.time > 0.93 && [cousin.position.x, cousin.position.y + 0.35, 0], { side: 'top' });
  s.anchor('bug', () => root.visible && (p.time > 0.93 ? [cousin.position.x + 0.2, cousin.position.y, 0.28] : [at[0].x + 0.2, at[0].y, 0.28])); s.anchor('host', () => root.visible && [C[0] - size * 0.6, C[1] - size * 0.35, size * 0.7]);
  s.anchor('pocket', () => root.visible && [at[0].x + 0.35, at[0].y - 0.25, at[0].z + 0.28]); s.anchor('guests', () => root.visible && [at[1].x + 0.1, at[1].y, at[1].z + 0.3]);
  s.anchor('plans', () => root.visible && [plans.position.x, plans.position.y - 0.1, 0.5]); s.anchor('ring', () => root.visible && guests[0].ring.getWorldPosition(new T.Vector3()));
  let size = 1.6, clock = 0;
  return {
    root,
    middle: () => root.visible && [plans.position.x - 0.3, plans.position.y + 0.3, 0.5],
    skin: () => root.visible && [C[0] + size * 0.3, C[1] - size * 0.9, size * 0.3],
    update(dt, t) {
      const q = p.time, come = ramp(q, 0.02, 0.3), shut = ramp(q, 0.3, 0.42), grow = ramp(q, 0.45, 0.8), move = ramp(q, 0.72, 0.96);
      size = 1.55 + 0.45 * grow;
      const x0 = 3 - come * 2.75, deep = clamp((C[0] + size) - (x0 - 0.72), 0, 2.3) * (1 - shut), a = skin.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) {
        const x = base[i], y = base[i + 1], z = base[i + 2], r = Math.hypot(y, z) * size, w = 1 + 0.025 * Math.sin(3 * y + t * 1.3) + 0.02 * Math.sin(4 * z - t);
        const dent = x > 0 ? deep * Math.exp(-((r / 0.6) ** 5)) : 0, lip = x > 0 ? 0.4 * Math.min(1, deep) * Math.exp(-(((r - 0.95) / 0.32) ** 2)) : 0;
        a[i] = C[0] + x * size * w - dent + lip; a[i + 1] = C[1] + y * size * w; a[i + 2] = z * size * w;
      }
      skin.attributes.position.needsUpdate = true; skin.computeVertexNormals();
      plans.position.set(C[0] - 0.45 - 0.1 * grow, C[1] - 0.05, -0.2); plans.rotation.y = t * 0.1; wrap.material.opacity = 0.3 * move; wrap.visible = move > 0.02;
      guests.forEach((g, i) => {
        const birth = i ? 0.46 + i * 0.045 : 0, k = i ? ramp(q, birth, birth + 0.1) : 1; g.visible = k > 0.01;
        if (!i) { at[0].set(x0, C[1], 0); at[0].lerp(inside(0), grow); } else at[i].copy(at[FROM[i]]).lerp(inside(i), k);
        g.position.copy(at[i]); g.position.y += 0.03 * Math.sin(t * 1.3 + i); g.rotation.set(0, i ? HOME[i][3] * k : HOME[0][3] * grow, i ? HOME[i][3] * 0.6 * k : 0);
        g.scale.setScalar((i ? 0.75 : 1 - 0.25 * grow) * (0.4 + 0.6 * k));
        g.coat.visible = shut > 0.02 || i > 0; g.coat.material.opacity = 0.3 * (i ? 1 : shut); g.ring.scale.setScalar(1.25 - 0.7 * move); g.ring.position.set(0.44 * move, 0, 0.12 * move); g.folds.visible = move > 0.05; g.folds.scale.set(1, Math.max(0.05, move), Math.max(0.05, move));
      });
      cousin.visible = q > 0.93; cousin.position.set(3.1, 0.1 + 0.05 * Math.sin(t), 0); cousin.coat.visible = cousin.folds.visible = false; cousin.ring.scale.setScalar(1.25);
      tails.forEach((r, k) => { const len = k ? 1 : 1 - shut; r.show(len > 0.05); r.set(Array.from({ length: 24 }, (_, i) => [0.6 + i * 0.05 * len, Math.sin(i * 0.5 - t * 9) * 0.006 * i, Math.cos(i * 0.5 - t * 9) * 0.006 * i])); });
      for (let i = 0; i < 90; i++) { const [x, y, z] = dust[i], px = C[0] + x * size; if (x > 0 && Math.hypot(y, z) * size < 0.7 && deep > 0.1) specks.hide(i); else specks.at(i, px, C[1] + y * size, z * size); } specks.done();
      // Copies of guest genes drift over to the host's own DNA.
      for (let i = 0; i < 40; i++) { const u = (t * 0.16 + i / 40) % 1, g = at[i % 7]; if (move < 0.08 || move > 0.995 && i % 3) { genes.hide(i); continue; } genes.at(i, g.x + (plans.position.x - g.x) * u, g.y + (plans.position.y - g.y) * u + 0.35 * Math.sin(u * Math.PI) * Math.sin(i), g.z + (plans.position.z - g.z) * u + 0.3 * Math.sin(u * Math.PI)); } genes.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', q < 0.3 ? 'Two separate cells' : q < 0.45 ? 'One cell inside another' : q < 0.72 ? 'Guests that divide inside their host' : 'A cell with mitochondria');
      s.read('b', 'The guest is 1 to 2 µm long'); s.read('c', move > 0.9 ? 'Guest keeps 37 genes (in humans); the rest moved out or were lost' : move > 0.05 ? 'Genes move from the guest to the host' : 'The guest has a full set of its own genes');
    },
  };
}
