// The cell in three scenes: a cut-open cell whose parts can be picked, oxygen soaking into a ball-shaped
// cell (diffusion against use, so a cell that grows too wide starves in the middle), and the merger
// that gave complex cells their mitochondria.
import { fmt, clamp } from '../kit.js';
import { wobble } from '../sim/shapes.js';

const TAU = Math.PI * 2;
/** A net of triangles (P corners, I triangles, C a colour per corner); several nets as one; one shade for a whole net. */
const net = (s, P, I, C) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new s.THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const merged = (s, list) => s.THREE.mergeGeometries(list.map((g) => { const h = new s.THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) if (k !== 'color' || list.every((q) => q.attributes.color)) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index || Array.from({ length: g.attributes.position.count }, (_, i) => i)); return h; }));
const tint = (s, g, v) => { const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set(v, i * 3); g.setAttribute('color', new s.THREE.BufferAttribute(C, 3)); return g; };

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
  readouts: { a: 'You see', b: 'Real size', c: { cell: 'What it does', grow: 'Oxygen', guest: 'Its genes' } },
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

/** Closed outline in the xz plane: a ball (a = 0) or a rod along x; w(angle) waves it. */
const outline = (r, { a = 0, w = () => 1, n = 96 } = {}) => Array.from({ length: n }, (_, i) => { const u = (i / n) * TAU; return [Math.sign(Math.cos(u)) * a + r * w(u) * Math.cos(u), r * w(u) * Math.sin(u)]; });
/** Lower half of a rounded body, open at the top. lumps: how much its skin is ruffled. */
function bowl(s, r, name, { a = 0, deep = 0.8, w = () => 1, lumps = 0, ...opts } = {}) {
  const nu = s.low ? 48 : 120, nv = s.low ? 10 : 30, P = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = (i / nu) * TAU, f = (j / nv) * (Math.PI / 2), c = Math.cos(f), k = r * w(u) * (1 + lumps * Math.sin(2 * f) * wobble(5 * Math.cos(u) * c, 7 * f, 5 * Math.sin(u) * c));
    P.push(Math.sign(Math.cos(u)) * a + k * c * Math.cos(u), -r * deep * Math.sin(f), k * c * Math.sin(u));
    if (i < nu && j < nv) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
  }
  return s.mesh(net(s, P, I), name, { side: 'double', ...opts });
}
/** What fills a body, seen from above: a soft surface under the outline; high(x, z, q): its height, q = 0 middle … 1 edge. */
function fill(s, pts, name, high, opts = {}) {
  const n = pts.length, J = s.low ? 6 : 16, P = [0, high(0, 0, 0), 0], I = [];
  for (let j = 1; j <= J; j++) for (let i = 0; i < n; i++) { const q = j / J, x = pts[i][0] * q, z = pts[i][1] * q, m = (i + 1) % n, o = 1 + (j - 1) * n; P.push(x, high(x, z, q), z); if (j === 1) I.push(0, o + m, o + i); else I.push(o - n + i, o + m, o + i, o - n + i, o - n + m, o + m); }
  return s.mesh(net(s, P, I), name, { rough: 0.55, ...opts });
}
const jelly = (seed = 0, y = -0.09) => (x, z, q) => y + 0.035 * wobble(x * 2.6 + seed, z * 2.6, seed) + 0.06 * q ** 8;
const line = (s, pts, y, r, name, opts) => s.tube(pts.map(([x, z]) => [x, y, z]), r, name, { closed: true, seg: s.low ? 90 : 220, ...opts });
/** The cut edge of a skin: two layers with a groove between them. */
const lip = (s, r, o, d, name, inner) => s.group(line(s, outline(r + d * 0.6, o), 0, d, name), line(s, outline(r - d * 0.75, o), 0.004, d * 0.85, inner));
const threads = (s, lists, r, seg = 40) => merged(s, lists.map((pts) => s.tube(pts, r, 'white', { seg: s.low ? Math.ceil(seg / 2) : seg }).geometry));

/** Makes mitochondria, cut open lengthwise: outer skin, an inner skin in deep folds, the yellow filling and its own ring of DNA. */
function mitos(s) {
  // The inner skin is one closed line; its folds reach in from both sides in turn.
  const R = 0.222, A = 0.34, side = (k) => [0, 1, 2, 3, 4].map((i) => [-0.36 + i * 0.16, i]).filter(([, i]) => i % 2 === (k > 0 ? 0 : 1)).flatMap(([x]) => [[-0.034, R], [-0.022, R - 0.03], [-0.02, -0.04], [-0.014, -0.085], [0, -0.1], [0.014, -0.085], [0.02, -0.04], [0.022, R - 0.03], [0.034, R]].map(([dx, z]) => [x + dx, z * k]));
  const cap = (k) => Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + ((i + 1) / 10) * Math.PI; return [k * (A + R * Math.cos(a)), k * -R * Math.sin(a)]; });
  const fold = [...side(1), ...cap(1), ...side(-1).reverse(), ...cap(-1)], dark = s.tone('orange').lerp(s.tone('brown'), 0.45);
  const body = bowl(s, 0.3, 'orange', { a: A, deep: 0.9, lumps: 0.03 }).geometry, edge = line(s, outline(0.288, { a: A, n: 48 }), 0.055, 0.032, 'orange').geometry, floor = s.extrude(outline(0.285, { a: A, n: 48 }), 0.05, 'orange', { rot: [Math.PI / 2, 0, 0] }).geometry.rotateX(Math.PI / 2);
  const matrix = s.extrude(fold, 0.05, 'yellow', { bevel: 0.008 }).geometry.rotateX(Math.PI / 2), skin = s.tube(fold.map(([x, z]) => [x, 0, z]), 0.017, 'orange', { closed: true, seg: s.low ? 160 : 420 }).geometry, loop = s.tube(Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU, r = 0.058 + 0.013 * Math.sin(a * 5); return [r * Math.cos(a), 0.012 * Math.sin(a * 8), r * Math.sin(a)]; }), 0.012, 'blue', { closed: true, seg: 110 }).geometry;
  return (l = 1) => {
    const g = s.group(s.mesh(body, 'orange', { side: 'double', rough: 0.45 }), s.mesh(edge, 'orange', { rough: 0.45 }), s.mesh(floor, dark), s.mesh(matrix, 'yellow', { at: [0, 0.035, 0], rough: 0.6 }), s.mesh(skin, dark, { at: [0, 0.068, 0], rough: 0.4 }));
    g.ring = s.mesh(loop, 'blue', { at: [0.42, 0.09, 0.03] }); g.add(g.ring);
    g.scale.setScalar(l);
    return g;
  };
}
/** Makes chloroplasts, cut open: two skins, and inside stacks of green coins joined by thin sheets, with grains of starch. */
function chloros(s) {
  const o = { a: 0.17, n: 48 }, spots = [[-0.27, 0.02], [-0.13, 0.12], [-0.12, -0.1], [0.02, 0.02], [0.15, 0.13], [0.15, -0.09], [0.28, 0.03]], stack = [[0, -0.08]]; for (let i = 0; i < 5; i++) stack.push([0.056, -0.078 + i * 0.034], [0.062, -0.066 + i * 0.034], [0.056, -0.054 + i * 0.034], [0.043, -0.05 + i * 0.034]); stack.push([0, 0.092]);
  const body = bowl(s, 0.27, 'green', { ...o, deep: 0.85 }).geometry, rims = merged(s, [line(s, outline(0.268, o), 0.02, 0.018, 'green', { seg: 90 }).geometry, line(s, outline(0.238, o), 0.02, 0.013, 'green', { seg: 90 }).geometry]);
  const coins = merged(s, spots.map(([x, z]) => s.lathe(stack, 'leaf', { seg: 20, side: undefined }).geometry.clone().translate(x, 0.03, z))), sheets = merged(s, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [1, 4]].map(([p, q], i) => { const [a, b] = [spots[p], spots[q]]; return s.box(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.012, 0.05, 'leaf', { r: 0 }).geometry.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, 0.015 + (i % 3) * 0.028, (a[1] + b[1]) / 2); }));
  const soup = s.tone('leaf').lerp(s.tone('yellow'), 0.3).lerp(s.tone('white'), 0.35);
  return () => s.group(s.mesh(body, 'green', { side: 'double', rough: 0.4 }), s.mesh(rims, 'green', { rough: 0.4 }), fill(s, outline(0.255, o), soup, () => -0.03), s.mesh(coins, 'leaf', { rough: 0.5 }), s.mesh(sheets, 'leaf'), s.sculpt([{ ball: [0.02, 0, -0.145], r: [0.06, 0.035, 0.035] }, { ball: [-0.21, 0, -0.1], r: [0.03, 0.03, 0.03] }], 'white', { cell: 0.01, melt: 0 }));
}

// ---------- 1. a cell cut open ----------

function cellScene(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(4), kinds = {}, mito = mitos(s), chloro = chloros(s), pale = (name, k) => s.tone(name).lerp(s.tone('white'), k);
  const make = (id, build) => { const g = s.group(); root.add(g); kinds[id] = { g, parts: {}, labels: [] }; build(g, (key, obj, at, tag = true) => { g.add(obj); kinds[id].parts[key] = { obj, at }; s.onClick(obj, () => root.visible && g.visible && pick(key)); if (tag) kinds[id].labels.push([key, s.label(PARTS[key][0].replace('Endoplasmic reticulum', 'ER'), () => root.visible && g.visible && p.names && at, { side: 'top' })]); return obj; }); };
  // The model stands on a board, on two steel posts.
  root.add(s.box(3.7, 0.12, 2.1, 'darkwood', { r: 0.05, at: [0, -2.29, 0] }));
  const posts = (g, x, y) => g.add(...[-x, x].flatMap((q) => [s.cyl(0.05, y + 2.3, 'steel', { at: [q, (y - 2.24) / 2, 0] }), s.cyl(0.2, 0.05, 'steel', { at: [q, -2.21, 0] })]));
  const nucleus = (r) => {
    const g = s.group(bowl(s, r * 1.02, 'violet', { deep: 0.95, lumps: 0.02 }), lip(s, r * 0.97, {}, r * 0.045, 'violet', s.tone('violet').lerp(s.tone('night'), 0.3)), fill(s, outline(r * 0.93, { n: 60 }), pale('violet', 0.5), (x, z) => 0.01 + 0.025 * wobble(x * 5, z * 5, 2)));
    // Pores: gates through both skins.
    const pores = s.many(new T.TorusGeometry(r * 0.075, r * 0.03, 8, 16), 16, pale('violet', 0.35), { rough: 0.45 }), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.1; pores.turn(i, r * 0.965 * Math.cos(a), -0.012, r * 0.965 * Math.sin(a), 1, q.setFromEuler(e.set(0, Math.PI / 2 - a, 0))); } pores.done(); g.add(pores.mesh);
    // Each chromosome is a long loose thread that keeps to its own corner of the nucleus.
    const own = Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, far = r * 0.66 * Math.sqrt((k + 0.4) / 9), c = [far * Math.cos(a), far * Math.sin(a)], tint1 = 0.75 + 0.5 * ((k * 5) % 9) / 9; return tint(s, s.tube(Array.from({ length: 34 }, (_, i) => { const u = i * 1.9 + k, v = i * 0.71 + k * 2; return [c[0] + r * 0.2 * Math.sin(u) * (0.6 + 0.4 * Math.cos(v)), r * 0.09 + r * 0.1 * Math.sin(v * 1.7), c[1] + r * 0.2 * Math.cos(u * 0.83 + k) * (0.6 + 0.4 * Math.sin(v))]; }), r * 0.024, 'blue', { seg: s.low ? 80 : 140 }).geometry, [tint1, tint1, tint1]); });
    g.add(s.mesh(merged(s, own), s.mat('blue', { vertexColors: true, rough: 0.5 })), s.sculpt([{ ball: [0, 0, 0], r: 0.22 }, { ball: [0.12, 0.02, 0.1], r: 0.13 }, { ball: [-0.13, 0, 0.07], r: 0.12 }, { ball: [0.04, 0.06, -0.12], r: 0.14 }], s.tone('violet').lerp(s.tone('night'), 0.25), { cell: 0.03, melt: 0.05, at: [r * 0.32, r * 0.08, -r * 0.22], rough: 0.6 })); g.children.at(-1).scale.setScalar(r * 1.15);
    return g;
  };
  // A ribosome: a large and a small half.
  const grain = s.sculpt([{ ball: [0, 0, 0], r: 0.032 }, { ball: [0.008, 0.034, 0], r: [0.03, 0.02, 0.024] }], 'black', { cell: 0.009, melt: 0.008 }).geometry, ink = s.tone('night').lerp(s.tone('violet'), s.c.dark ? 0.6 : 0.3);
  const ribosomes = (list) => { const m = s.many(grain, list.length, ink, { rough: 0.6 }), q = new T.Quaternion(), e = new T.Euler(); list.forEach(([x, y, z], i) => m.turn(i, x, y, z, 1, q.setFromEuler(e.set(rand() * 3, rand() * 6, rand() * 3)))); m.done(); return m.mesh; };
  const strew = (n, inside) => { const list = []; while (list.length < n) { const x = rand.range(-3.2, 3.2), z = rand.range(-2.4, 2.4); if (inside(x, z)) list.push([x, -0.055, z]); } return list; };

  make('animal', (g, part) => {
    const w = (u) => 1 + 0.05 * Math.sin(2 * u + 1) + 0.035 * Math.sin(3 * u), N = [-0.4, -0.35]; posts(g, 1.1, -1.55);
    part('skin', s.group(bowl(s, 2.62, 'skin', { w, deep: 0.72, lumps: 0.035 }), lip(s, 2.57, { w, n: 140 }, 0.055, 'skin', pale('skin', 0.4)), fill(s, outline(2.55, { w, n: 140 }), pale('skin', 0.4), jelly(1), { tex: 'bone', texSize: 1.3 })), [-2.3, 0.1, 1.1]);
    // Thin rails that start at one point beside the nucleus; vesicles ride along them.
    const hub = [0.8, -0.62], rails = Array.from({ length: 17 }, (_, i) => { const a = -2.0 + i * 0.255, end = 2.32 * w(Math.atan2(Math.sin(a), Math.cos(a))), e = [Math.cos(a) * end, Math.sin(a) * end], side = 0.13 * Math.sin(i * 2.1); return [[hub[0], -0.03, hub[1]], [(hub[0] + e[0]) / 2 - side * Math.sin(a), -0.045, (hub[1] + e[1]) / 2 + side * Math.cos(a)], [e[0], -0.02, e[1]]]; });
    g.add(s.mesh(threads(s, rails, 0.011, 18), s.tone('teal').lerp(s.tone('sand'), 0.65), { cast: false }), ...[0, 1].map((k) => s.cyl(0.06, 0.17, 'teal', { at: [hub[0], 0.0, hub[1]], rot: k ? [Math.PI / 2, 0, 0.4] : [0, 0, Math.PI / 2], seg: 9, r: 0 })));
    part('nucleus', nucleus(0.92), [-0.4, 0.25, -0.6]).position.set(N[0], 0.05, N[1]);
    // Curved, flattened sacs wrapped round the nucleus, dotted with ribosomes; further out they run into a net of smooth tubes.
    const er = s.group(), dots = [], arc = (k, i, d = 0) => { const a = 1.85 + i * 0.29 + k * 0.03, r = 1.17 + k * 0.165 + 0.03 * Math.sin(i * 2 + k) + d; return [N[0] + r * Math.cos(a), N[1] + r * Math.sin(a) * 0.98]; };
    er.add(s.mesh(merged(s, [0, 1, 2, 3].map((k) => s.loft(Array.from({ length: 10 }, (_, i) => { const [x, z] = arc(k, i), end = i === 0 || i === 9; return { at: [x, -0.03 + 0.015 * Math.sin(i * 1.7 + k), z], r: end ? [0.09, 0.055] : [0.17 + 0.015 * Math.sin(i + k * 2), 0.034] }; }), 'blue', { seg: 18, steps: s.low ? 3 : 7 }).geometry)), 'blue', { rough: 0.45 }));
    for (let k = 0; k < 4; k++) for (let i = 0; i < 27; i++) for (const d of [-0.055, 0.055]) if (rand() < 0.8) { const [x, z] = arc(k, 0.2 + i / 3.1, d); dots.push([x, 0.02 + 0.07 * rand(), z]); }
    er.add(ribosomes(dots), s.sculpt([[[-0.95, -1.62], [-1.25, -1.78]], [[-1.25, -1.78], [-0.98, -1.98]], [[-0.98, -1.98], [-0.72, -1.76]], [[-0.72, -1.76], [-0.95, -1.62]], [[-0.98, -1.98], [-0.62, -2.13]], [[-0.62, -2.13], [-0.4, -1.92]], [[-0.4, -1.92], [-0.72, -1.76]], [[-0.4, -1.92], [-0.34, -1.68]], [[-0.34, -1.68], [-0.72, -1.76]], [[-1.25, -1.78], [-1.5, -1.62]]].map(([a, b]) => ({ limb: [[a[0], 0, a[1]], [b[0], 0, b[1]]], r: 0.042 })), 'blue', { cell: 0.042, melt: 0.06, rough: 0.45 }));
    part('er', er, [-1.75, 0.2, -0.9]);
    // A stack of bent sacs with swollen rims; small bubbles arrive on one side and leave on the other.
    const golgi = s.group(), sac = Array.from({ length: 6 }, (_, k) => { const wide = 0.5 - Math.abs(k - 2) * 0.05; return tint(s, s.loft([-1, -0.86, -0.5, 0, 0.5, 0.86, 1].map((q) => ({ at: [q * wide, 0.02 * k, k * 0.15 + 0.2 * (1 - q * q) - 0.12], r: Math.abs(q) === 1 ? [0.05, 0.03] : Math.abs(q) > 0.8 ? [0.1, 0.066] : [0.115, 0.036] })), 'gold', { seg: 18, steps: s.low ? 3 : 7 }).geometry, [1.15 - k * 0.06, 1.12 - k * 0.12, 1.2 - k * 0.16]); });
    const bubbles = [[-0.62, 0.1, 0.06], [0.63, 0.16, 0.055], [-0.58, 0.45, 0.07], [0.6, 0.5, 0.075], [-0.2, 0.86, 0.08], [0.22, 0.88, 0.07], [0.5, 0.82, 0.055], [-0.1, -0.12, 0.05], [0.24, -0.1, 0.05], [0.02, 1.08, 0.06]].map(([x, z, r]) => tint(s, new T.SphereGeometry(r, 18, 12).translate(x, 0, z), [0.95, 0.85, 0.75]));
    golgi.add(s.mesh(merged(s, [...sac, ...bubbles.map((b) => { b.deleteAttribute('uv'); return b; })]), s.mat('gold', { vertexColors: true, rough: 0.42, metal: 0 })));
    part('golgi', golgi, [1.3, 0.2, -1.15]).position.set(1.3, 0, -1.55);
    const ms = s.group(); for (const [x, z, a, l] of [[1.55, 1.05, 0.5, 1], [-0.3, 1.65, -0.15, 0.9], [-1.7, 0.75, 1.1, 0.8], [1.75, -0.1, 1.3, 0.75], [0.35, -1.95, 0.1, 0.8]]) { const m = mito(l); m.position.set(x, 0.03, z); m.rotation.y = a; ms.add(m); }
    part('mito', ms, [1.55, 0.2, 1.05]);
    // Bags in which worn-out parts are taken apart.
    for (const [x, z, r] of [[0.62, 1.2, 0.13], [-1.12, 1.45, 0.12], [2.12, -0.78, 0.11], [-2.08, -0.2, 0.1], [0.95, 1.86, 0.1], [0.55, 0.62, 0.085]]) { const bag = s.sculpt([{ ball: [0, 0, 0], r: 1 }, { ball: [0.5, 0.15, 0.4], r: 0.7 }], 'pink', { cell: 0.2, melt: 0.3, rough: 0.35, at: [x, -0.02, z] }); bag.scale.setScalar(r); g.add(bag); }
    const spots = [[-0.4, -0.35, 1.05], [1.3, -1.2, 0.72], [1.55, 1.05, 0.66], [-0.3, 1.65, 0.6], [-1.7, 0.75, 0.55], [1.75, -0.1, 0.5], [0.35, -1.95, 0.55]];
    part('ribo', ribosomes(strew(190, (x, z) => Math.hypot(x, z) < 2.36 && spots.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r) && !(Math.hypot(x + 0.4, z + 0.35) < 1.8 && x < -0.5 && z < 0.9))), [0.75, 0.1, 0.75]);
  });
  make('plant', (g, part) => {
    const box = (x, z, r) => { const o = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 8; i++) { const a = (a0 + i / 8) * Math.PI / 2; o.push([sx * (x - r) + r * Math.cos(a), sz * (z - r) + r * Math.sin(a)]); } return o; };
    const long = (pts, step = 0.12) => pts.flatMap((q, i) => { const e = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(e[0] - q[0], e[1] - q[1]) / step)); return Array.from({ length: n }, (_, k) => [q[0] + ((e[0] - q[0]) * k) / n, q[1] + ((e[1] - q[1]) * k) / n]); });
    // The wall: a thick box of fibres, laid down in layers.
    const plan = new T.Shape(box(3.12, 2.17, 0.36).map(([x, y]) => new T.Vector2(x, y))); plan.holes.push(new T.Path(box(2.9, 1.95, 0.3).map(([x, y]) => new T.Vector2(x, y))));
    const wall = s.mesh(new T.ExtrudeGeometry(plan, { depth: 1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }).rotateX(Math.PI / 2), pale('leaf', 0.22), { tex: 'fabric', texSize: 0.9 }), floor = s.extrude(box(3.0, 2.05, 0.3), 0.08, 'leaf', { rot: [Math.PI / 2, 0, 0], at: [0, -1.0, 0] });
    part('wall', s.group(wall, floor, ...[[3.06, 0.34], [2.99, 0.32]].map(([x, r]) => line(s, long(box(x, x - 0.95, r)), 0.03, 0.014, s.tone('leaf').lerp(s.tone('soil'), 0.35)))), [-3, 0.1, 1.2]); posts(g, 1.7, -1.02);
    part('skin', s.group(line(s, long(box(2.84, 1.89, 0.3)), 0.0, 0.04, 'skin'), line(s, long(box(2.77, 1.82, 0.27)), 0.0, 0.034, pale('skin', 0.4)), fill(s, long(box(2.78, 1.83, 0.28)), pale('leaf', 0.6).lerp(s.tone('yellow'), 0.12), jelly(4), { tex: 'bone', texSize: 1.3 })), [2.75, 0.1, 1.4]);
    const v = (u) => 1 + 0.07 * Math.sin(2 * u) + 0.05 * Math.cos(3 * u), o = { a: 0.35, w: v }, vac = s.group(fill(s, outline(1.3, o), 'water', (x, z, q) => -0.03 + 0.03 * q * q, { rough: 0.3 }), fill(s, outline(1.33, o), pale('water', 0.55), (x, z, q) => 0.5 * Math.sqrt(Math.max(0, 1 - q * q)) + 0.02 * wobble(x * 3, z * 3, 1), { opacity: 0.4, rough: 0.05 }), line(s, outline(1.32, o), 0.0, 0.045, 'water', { rough: 0.3 }));
    part('vac', vac, [0.2, 0.42, -0.2]).position.set(0.2, 0.02, 0);
    part('nucleus', nucleus(0.62), [-2.1, 0.2, -0.95]).position.set(-2.1, 0.02, -0.95);
    const cs = s.group(); for (const [x, z, a] of [[-2.2, 0.55, 1.4], [-1.1, 1.5, 0.1], [0.5, 1.53, -0.05], [2.35, 0.75, 1.5], [2.3, -0.85, 1.7], [0.7, -1.54, 0]]) { const c = chloro(); c.position.set(x, 0.05, z); c.rotation.y = a; cs.add(c); }
    part('chloro', cs, [0.5, 0.2, 1.58]);
    const ms = s.group(); for (const [x, z, a] of [[1.7, 1.5, 0.2], [-0.7, -1.55, 0.1], [-2.35, 1.45, 0.7]]) { const m = mito(0.62); m.position.set(x, 0.015, z); m.rotation.y = a; ms.add(m); }
    part('mito', ms, [1.7, 0.15, 1.5]);
  });
  make('bacterium', (g, part) => {
    const o = { a: 1 }; posts(g, 0.9, -1.0);
    // From outside in: a slimy coat, the wall and the skin; short hairs to hold on with.
    const hairs = Array.from({ length: 74 }, (_, i) => { const a = i * 2.39996, f = 0.04 + 1.25 * ((i * 0.618) % 1) ** 2, n = [Math.cos(a) * Math.cos(f), -Math.sin(f), Math.sin(a) * Math.cos(f)], q = [Math.sign(n[0]) * (0.25 + 0.75 * ((i * 0.37) % 1)) + n[0] * 1.2, n[1] * 1.13, n[2] * 1.2], L = 0.22 + 0.1 * Math.sin(i); return [q, q.map((c, k) => c + n[k] * L * 0.5 + 0.03 * Math.sin(i * 3 + k)), q.map((c, k) => c + n[k] * L + 0.07 * Math.sin(i * 3 + k))]; });
    part('skin', s.group(bowl(s, 1.2, 'teal', { ...o, deep: 0.95, lumps: 0.02 }), line(s, outline(1.18, o), 0, 0.075, 'teal'), line(s, outline(1.09, o), 0.01, 0.042, 'orange', { rough: 0.45 }), line(s, outline(1.025, o), 0.01, 0.036, pale('orange', 0.4), { rough: 0.45 }), fill(s, outline(1.03, o), pale('teal', 0.58), jelly(7), { tex: 'bone', texSize: 1.3 }), s.mesh(threads(s, hairs, 0.011, 6), 'teal')), [-1.6, 0.1, 0.95]);
    // One closed loop of DNA, wound up on itself like an old telephone cord.
    const at = (u) => { const a = u * TAU, k = 0.56 + 0.4 * Math.sin(a * 9) * Math.cos(a * 2); return [1.35 * k * Math.cos(a), 0.05 + 0.07 * Math.sin(a * 13), 0.74 * k * Math.sin(a)]; }, n = s.low ? 400 : 1100, coil = Array.from({ length: n }, (_, i) => { const u = i / n, [x, y, z] = at(u), b = u * TAU * 120; return [x + 0.032 * Math.cos(b), y + 0.032 * Math.sin(b), z + 0.032 * Math.cos(b + 1.2)]; });
    part('loop', s.tube(coil, 0.0155, 'blue', { closed: true, seg: Math.round(n * 1.6) }), [0.1, 0.2, 0]);
    part('ribo', ribosomes(strew(210, (x, z) => Math.hypot(Math.max(0, Math.abs(x) - 1), z) < 0.95)), [1.35, 0.1, 0.55]);
    // The tail with its motor: rings in the skin, a bent hook, and the corkscrew that they turn.
    const tail = s.rope(60, 'teal', { r: 0.034 }), tg = s.group(tail.bodies.mesh, tail.joints.mesh, ...[[0.17, -2.02], [0.13, -2.16], [0.15, -2.26]].map(([r, x]) => s.cyl(r, 0.06, x < -2.2 ? 'gold' : 'copper', { at: [x, -0.3, 0], rot: [0, 0, Math.PI / 2], metal: 0.2 }))); tg.swim = (t) => tail.set(Array.from({ length: 61 }, (_, i) => { const e = Math.min(1, i / 12) * 0.2; return [-2.2 - i * 0.042, -0.3 + Math.sin(i * 0.3 - t * 5) * e, Math.cos(i * 0.3 - t * 5) * e]; }));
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

/** A piece of human hair, 80 µm wide: overlapping flat scales outside; the cut end shows the fibres and the loose core. */
function strand(s) {
  const nu = s.low ? 24 : 60, nv = s.low ? 90 : 340, P = [], C = [], I = [], h = 4.4;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) {
    const a = (i / nu) * TAU, y = (j / nv) * h, up = y * 4.6 + 0.6 * wobble(Math.cos(a) * 1.6, y * 1.3, Math.sin(a) * 1.6) + 0.12 * wobble(Math.cos(a) * 5, y * 4, Math.sin(a) * 5), f = up - Math.floor(up), r = 0.168 + 0.009 * f, v = 0.94 + 0.12 * f - (f > 0.9 ? 0.16 : 0);
    P.push(r * Math.cos(a), y - h / 2, r * Math.sin(a)); C.push(v, v, v); if (j < nv) { const b = j * nu + i, d = j * nu + ((i + 1) % nu); I.push(b, b + nu, d, d, b + nu, d + nu); }
  }
  const g = net(s, P, I, C);
  return s.group(s.mesh(g, s.mat('brown', { vertexColors: true, rough: 0.5 })), s.disc(0.168, s.tone('brown').lerp(s.tone('sand'), 0.25), { at: [0, h / 2, 0], tex: 'bark', texSize: 0.3 }), s.disc(0.045, 'darkwood', { at: [0, h / 2 + 0.004, 0], tex: false }));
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
  const half = new T.SphereGeometry(1, 48, 28, Math.PI, Math.PI), hp = half.attributes.position; // the back half, a little uneven
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), k = 1 + 0.03 * Math.min(1, -z * 4) * wobble(x * 5, y * 5, z * 5); hp.setXYZ(i, x * k, y * k, z * k); } half.computeVertexNormals();
  const rim = merged(s, [new T.TorusGeometry(1.012, 0.03, 10, 90), new T.TorusGeometry(0.966, 0.02, 8, 90).translate(0, 0, 0.012)]);
  const cells = Array.from({ length: 64 }, () => { const g = s.group(s.mesh(half, 'skin'), s.mesh(disc, '#ffffff', { vertexColors: true, receive: false }), s.mesh(rim, 'skin')); root.add(g); return g; });
  const dots = s.many('ball', N, 'red', { r: 0.034, seg: 1, cast: false }); root.add(dots.mesh);
  // The thread: the same amount of cell as a 600 µm ball, 150 µm wide and 6.4 mm long, laid in loops.
  const path = []; for (let k = 0; k < 5; k++) for (let i = 0; i <= 6; i++) { const x = -2.9 + (i / 6) * 5.8; path.push([(k % 2 ? -x : x), H + 1.84 - k * 0.92, 0]); if (i === 6 && k < 4) path.push([(k % 2 ? -3.32 : 3.32), H + 1.84 - k * 0.92 - 0.46, 0]); }
  const thread = s.group(s.tube(path, 0.375, 'skin', { seg: 420, opacity: 0.35, cast: false })), core = s.tube(path, 0.3, 'good', { seg: 420 }); core.material = core.material.clone(); thread.add(core); root.add(thread);
  const ruler = s.group(s.box(1, 0.04, 0.04, 'ink', { cast: false }), s.box(0.03, 0.16, 0.04, 'ink', { cast: false }), s.box(0.03, 0.16, 0.04, 'ink', { cast: false })); root.add(ruler);
  const tag = s.label('', () => root.visible && [0, ruler.position.y, 0.1], { side: 'bottom', plain: true });
  const hair = s.add(strand(s), -2.6, H, -0.2, root); s.label('a hair', () => root.visible && hair.visible && [-2.6, H + 1.6, 0], { side: 'left' });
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
    const hungry = core0 && !thread.visible ? (core0 / R) ** 3 : 0, area = thread.visible ? 4 / um : 6 / um;
    s.read('a', thread.visible ? 'One cell drawn out into a thread' : count === 1 ? 'One ball-shaped cell, cut in half' : `${count} cells, cut in half`);
    s.read('b', `${fmt(um, 0)} µm wide: ${um < 40 ? 'a normal body cell' : um < 90 ? 'as wide as a hair' : um < 160 ? 'like a human egg cell' : 'far bigger than normal cells'}`);
    s.read('c', `${hungry > 0.001 ? `${fmt(hungry * 100, 0)} % of the inside gets none` : 'It reaches everything'} (${fmt(area * 1000, 0)} mm² of skin per mm³)`);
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
  const loops = Array.from({ length: 900 }, (_, i) => { const a = (i / 900) * TAU, k = 0.42 + 0.27 * Math.sin(a * 7), b = a * 110; return [k * Math.cos(a) + 0.035 * Math.cos(b), 0.3 * Math.sin(a * 5) + 0.035 * Math.sin(b), k * Math.sin(a) + 0.035 * Math.cos(b + 1)]; }); // a thread wound up like a cord
  const plans = s.group(s.tube(loops, 0.018, 'violet', { closed: true, seg: s.low ? 900 : 1500, rough: 0.5 })), wrap = s.ball(0.8, 'violet', { opacity: 0.22, cast: false }); wrap.material = wrap.material.clone(); wrap.renderOrder = 5; plans.add(wrap); root.add(plans);
  const specks = s.many(s.sculpt([{ ball: [0, 0, 0], r: 0.032 }, { ball: [0.008, 0.034, 0], r: [0.03, 0.02, 0.024] }], 'black', { cell: 0.009, melt: 0.008 }).geometry, 90, s.tone('night').lerp(s.tone('violet'), s.c.dark ? 0.6 : 0.3), { cast: false }); root.add(specks.mesh);
  const dust = Array.from({ length: 90 }, () => { const v = new T.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(0.35 + 0.55 * rand()); return [v.x, v.y, v.z]; });
  // Skin, DNA ring and folds of a guest, made once for all eight of them.
  const hull = s.loft(Array.from({ length: 17 }, (_, i) => { const x = -0.61 + (i / 16) * 1.22, e = Math.max(0, Math.abs(x) - 0.31) / 0.3; return { at: [x, 0.02 * Math.cos(x * 4), 0], r: Math.max(0.012, 0.3 * Math.sqrt(Math.max(0, 1 - e * e)) * (1 + 0.03 * Math.sin(x * 9))) }; }), 'orange', { seg: 36, steps: 3 }).geometry;
  const wound = s.tube(Array.from({ length: 480 }, (_, i) => { const a = (i / 480) * TAU, r = 0.19 + 0.035 * Math.sin(a * 5), b = a * 48; return [r * Math.cos(a) * 1.25 + 0.016 * Math.cos(b), r * Math.sin(a) * 0.8 + 0.016 * Math.sin(b), 0.03 * Math.sin(a * 4) + 0.016 * Math.cos(b + 1)]; }), 0.011, 'blue', { closed: true, seg: 960 }).geometry;
  const sheets = merged(s, [-0.42, -0.27, -0.12, 0.03, 0.18].map((x, i) => { const k = i % 2 ? 1 : -1; return s.sculpt([{ ball: [0, 0, 0], r: [0.028, 0.21, 0.23] }, { limb: [[0, k * 0.12, -0.12], [0, k * 0.12, 0.12]], r: 0.035 }], 'orange', { cell: 0.022, melt: 0.03 }).geometry.translate(x, k * 0.045, 0); }));
  const makeGuest = () => { // two skins of its own from the start; the folds grow later; the coat is the host's pocket, which is lost again
    const g = s.group(), body = s.mesh(hull, 'orange', { opacity: 0.5, cast: false, rough: 0.3 }), outer = s.mesh(hull, 'orange', { opacity: 0.22, cast: false, rough: 0.3 }), coat = s.capsule(0.44, 0.62, 'water', { rot: [0, 0, Math.PI / 2], opacity: 0.25, cast: false, seg: 36 }), ring = s.mesh(wound, 'blue', { rough: 0.5 }), folds = s.group(s.mesh(sheets, 'orange', { rough: 0.45 }));
    outer.scale.set(1.08, 1.17, 1.17); body.renderOrder = 4; outer.renderOrder = 5; coat.renderOrder = 6; coat.material = coat.material.clone();
    g.add(body, outer, coat, ring, folds); Object.assign(g, { ring, coat, folds }); root.add(g); return g;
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
      const q = p.time, come = ramp(q, 0.02, 0.3), shut = ramp(q, 0.3, 0.42), grow = ramp(q, 0.45, 0.8), move = ramp(q, 0.72, 0.96), gone = 1 - ramp(q, 0.46, 0.7);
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
        g.coat.visible = shut * gone > 0.02; g.coat.material.opacity = 0.3 * shut * gone; g.ring.scale.setScalar(1.25 - 0.7 * move); g.ring.position.set(0.44 * move, 0, 0.12 * move); g.folds.visible = move > 0.05; g.folds.scale.set(1, Math.max(0.05, move), Math.max(0.05, move));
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
