// Counting what is too small to count. Four scenes: one mole of six substances at true relative size,
// a heap of nuts counted by weighing, a silicon ball whose atoms were counted, and Caesar's last breath.
import { fmt, clamp, lerp } from '../kit.js';
import { globe, vessel } from '../sim/props.js';

// Grams per mole, grams per cubic centimetre.
const STUFF = { water: ['Water', 18.02, 1], carbon: ['Carbon', 12.01, 2.26], iron: ['Iron', 55.85, 7.87], salt: ['Salt', 58.44, 2.16], gold: ['Gold', 196.97, 19.32], sugar: ['Sugar', 342.3, 1.59] };
const CM = 0.24, NUT = 5; // one centimetre in this scene; grams per nut
const sup = (n) => String(n).replace(/./g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻');
const sci = (v, d = 2) => { const e = Math.floor(Math.log10(v)); return `${fmt(v / 10 ** e, d)} × 10${sup(e)}`; };

export default {
  id: 'mole',
  label: 'A kitchen scale with a sample on it, and behind it one mole each of water, carbon, iron, salt, gold and sugar',
  shadow: 7,
  views: {
    home: { from: [0.4, 5.6, 9.2], at: [0, 0.95, 0.1] },
    scale: { from: [0.3, 2.6, 6], at: [0, 0.75, 1.4] },
    nuts: { from: [0.4, 5.2, 8.2], at: [0, 0.8, 0.65] },
    ball: { from: [0.3, 3, 9.6], at: [0, 1.75, 0] },
    crystal: { from: [2.9, 2.6, 6.2], at: [2.1, 1.75, 0] },
    breath: { from: [0, 2.9, 10.6], at: [0, 1.9, 0] },
    globe: { from: [-1.6, 3.7, 6.2], at: [-2.5, 2, 0] },
    lungs: { from: [2, 2.6, 5.6], at: [2.25, 1.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'mole', options: [{ value: 'mole', label: 'One mole', view: 'home' }, { value: 'nuts', label: 'Count by weighing', view: 'nuts' }, { value: 'ball', label: 'Silicon ball', view: 'ball' }, { value: 'breath', label: 'Caesar’s breath', view: 'breath' }] },
    what: { label: 'On the scale', value: 'water', options: Object.entries(STUFF).map(([value, [label]]) => ({ value, label })), when: (p) => p.mode === 'mole' },
    amount: { label: 'Amount', min: 0.5, max: 3, step: 0.5, value: 1, unit: 'mol', digits: 1, when: (p) => p.mode === 'mole' },
    scoops: { label: 'Scoops of nuts', min: 1, max: 3, step: 1, value: 3, when: (p) => p.mode === 'nuts' },
    cube: { label: 'Mark one cube', value: true, when: (p) => p.mode === 'ball' },
    time: { label: 'Time since that breath', min: 0, max: 10, step: 0.1, value: 10, format: (v) => ago(v), when: (p) => p.mode === 'breath' },
    litres: { label: 'Size of your breath', min: 0.5, max: 3, step: 0.5, value: 0.5, unit: 'L', digits: 1, hint: 'A quiet breath is about half a litre.', when: (p) => p.mode === 'breath' },
  },
  actions: { ten: 'Weigh ten nuts', heap: 'Weigh the heap', stack: 'Count to check', breathe: { label: 'Take a breath', primary: true }, reset: 'Start again' },
  readouts: { a: 'Reading', b: 'Counted', c: 'One of them', d: 'Also' },
  notes: {
    scale: { title: 'The scale', text: 'It never counts anything. It weighs, and the count follows from that.' },
    sugar: { title: 'Same number', text: 'Every sample here holds the same number of particles. A sugar molecule has 45 atoms, so its mole is the biggest.' },
    heap: { title: 'The heap', text: 'All these nuts are alike. That is what makes counting by weighing work.' },
    ball: { title: 'One kilogram of silicon', text: 'Polished so round that, blown up to the size of the Earth, its highest hill would be a few metres.' },
    crystal: { title: 'Silicon atoms', text: 'They sit in a pattern that repeats without a mistake, trillions of times.' },
    earth: { title: 'His breath, spread out', text: 'Each dot stands for a share of the air he breathed out. The layer of air is drawn far too thick.' },
    chest: { title: 'Your lungs', text: 'Blue dots are ordinary air. Golden ones were in his last breath.' },
  },
  anchors: ['reading', 'gold', 'water', 'stack', 'cell', 'mouth', 'marked', 'rome'],

  build(s) {
    const { p } = s;
    s.ground(-0.01);
    const scenes = { mole: moles(s), nuts: nuts(s), ball: ball(s), breath: breath(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); return scenes[m]; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, scoops: () => scenes.nuts.show('heap') },
      act: { ten() { go('nuts').show('ten'); }, heap() { go('nuts').show('heap'); }, stack() { go('nuts').show('stack'); }, breathe() { go('breath').breathe(); }, reset() { scenes[p.mode].reset(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

function ago(v) {
  const d = 10 ** (v * 0.5878); // 1 day … 2,070 years
  return v <= 0 ? '1 day' : d < 60 ? `${fmt(d, 0)} days` : d < 700 ? `${fmt(d / 30.4, 0)} months` : `${fmt(d / 365.25, d < 3000 ? 1 : 0)} years`;
}

function kitchenScale(s, root, z = 0) {
  const g = s.group(s.box(2.7, 0.34, 2.1, 'white', { r: 0.12, at: [0, 0.17, 0] }), s.box(2.4, 0.07, 1.6, 'steel', { r: 0.03, at: [0, 0.38, -0.14], rough: 0.4 }), s.box(1.2, 0.25, 0.04, 'sky', { r: 0.02, at: [0, 0.18, 1.05] }));
  g.position.z = z; root.add(g);
  g.tag = s.label('', () => root.visible && [0, 0.18, z + 1.1], { side: 'center', plain: true });
  g.top = 0.42;
  return g;
}

// ---------- one mole of everything ----------

function moles(s) {
  const { p } = s, root = s.add(s.group()); root.key = 'mole';
  root.add(s.box(9.8, 0.16, 2.1, 'wood', { r: 0.05, at: [0, 0.98, -1.5] }), ...[-4.8, 4.8].map((x) => s.box(0.12, 0.9, 1.9, 'wood', { r: 0.03, at: [x, 0.45, -1.5] })));
  const scale = kitchenScale(s, root, 1.75), rand = s.rng(4), X = { water: -3.85, carbon: -2.65, iron: -1.35, salt: 0.1, gold: 1.55, sugar: 3.3 };
  const cube = (key, name, opts) => { const a = Math.cbrt(STUFF[key][1] / STUFF[key][2]) * CM; return s.box(a, a, a, name, { r: 0.02, at: [0, a / 2, 0], ...opts }); };
  const G = {
    water: s.group(vessel(s, { kind: 'glass', r: 0.55, h: 1.15, level: 0.3 })),
    carbon: s.group(cube('carbon', 'black', { rough: 0.55 })), iron: s.group(cube('iron', 'iron', { rough: 0.35, metal: 0.25 })), gold: s.group(cube('gold', 'gold', { rough: 0.25, metal: 0.25 })),
    salt: s.group(), sugar: s.group(),
  };
  // Salt: a heap of 27 cm³ (a cone 5.5 as high as it is wide in tenths). Sugar: 60 lumps, together 215 cm³.
  { const r = Math.cbrt((3 * 27.06) / (0.55 * Math.PI)) * CM, prof = []; for (let i = 0; i <= 14; i++) { const u = i / 14; prof.push([r * 1.04 * (1 - u), 0.55 * r * (1 - (1 - u) ** 1.35)]); } G.salt.add(s.lathe([[0, 0], ...prof], 'white')); const m = s.many('ball', 90, 'white', { r: 0.022, seg: 1 }); G.salt.add(m.mesh); for (let i = 0; i < 90; i++) { const a = rand() * 6.283, q = r * rand.range(0.86, 1.25); m.at(i, Math.cos(a) * q, 0.02, Math.sin(a) * q); } m.done(); }
  { const a = Math.cbrt(342.3 / 1.59 / 60) * CM; for (let i = 0; i < 60; i++) G.sugar.add(s.box(a * 0.95, a * 0.95, a * 0.95, 'white', { r: 0.025, at: [((i % 5) - 2) * a, a * (0.48 + Math.floor(i / 20)), (Math.floor(i / 5) % 4 - 1.5) * a], rot: [0, rand.range(-0.06, 0.06), 0] })); }
  const items = Object.entries(G).map(([key, g]) => { root.add(g); const it = { key, g, u: key === p.what ? 1 : 0, k: 1, x: X[key] }; s.label(`${STUFF[key][0]} <b>${fmt(STUFF[key][1], 0)} g</b>`, () => root.visible && [it.x, 0.93, -0.42], { side: 'bottom', plain: true }); return it; });
  s.anchor('scale', () => root.visible && [1.1, 0.3, 2.75]); s.anchor('sugar', () => root.visible && [G.sugar.position.x + 0.6, G.sugar.position.y + 0.9, G.sugar.position.z + 0.5]);
  s.anchor('gold', () => root.visible && [G.gold.position.x + 0.1, G.gold.position.y + 0.4, G.gold.position.z + 0.25]); s.anchor('water', () => root.visible && [G.water.position.x, G.water.position.y + 0.3, G.water.position.z + 0.35]);
  s.anchor('reading', () => root.visible ? [0.55, 0.18, 2.85] : nutsVisible() && [0.55, 0.18, 1.12]);
  const nutsVisible = () => p.mode === 'nuts';
  let clock = 1, lev = 0;
  return {
    root, reset() { s.set('what', 'water'); s.set('amount', 1); },
    update(dt) {
      let grams = 0;
      for (const it of items) {
        const on = it.key === p.what; it.u += ((on ? 1 : 0) - it.u) * Math.min(1, dt * 4); if (Math.abs(it.u - (on ? 1 : 0)) < 0.002) it.u = on ? 1 : 0;
        const n = on ? p.amount : 1; it.k += (n - it.k) * Math.min(1, dt * 5); const u = it.u, k = it.key === 'water' ? 1 : Math.cbrt(it.k);
        it.g.position.set(lerp(it.x, 0, u), lerp(1.06, scale.top, u) + Math.sin(u * Math.PI) * 0.9, lerp(-1.5, 1.6, u)); it.g.scale.setScalar(k);
        if (on) grams = STUFF[it.key][1] * it.k * clamp((u - 0.8) * 5, 0, 1);
        if (it.key === 'water') { const L = (it.k * 18.02) / (Math.PI * (0.49 / CM) ** 2) * CM / 1.15; if (Math.abs(L - lev) > 0.002) G.water.children[0].level(lev = L); }
      }
      scale.tag.set(`<b>${fmt(grams, 1)} g</b>`);
      if ((clock += dt) < 0.12) return; clock = 0;
      const [name, M, rho] = STUFF[p.what];
      s.read('a', `${fmt(grams, 1)} g of ${name.toLowerCase()}`); s.read('b', `${sci(p.amount * 6.02214e23)} particles`); s.read('c', `${sci(M / 6.02214e23)} g each`); s.read('d', `It fills ${fmt((p.amount * M) / rho, 0)} cm³`);
    },
  };
}

// ---------- counting nuts by weighing ----------

function nuts(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), COUNT = [0, 87, 163, 240], N = 240; root.key = 'nuts';
  const scale = kitchenScale(s, root, 0); scale.scale.set(1.15, 1, 1.15);
  const bowl = s.lathe([[0, 0], [0.75, 0], [1.5, 0.62], [1.44, 0.62], [0.72, 0.05], [0, 0.05]], 'glass', { opacity: 0.35, cast: false }); bowl.position.set(0, scale.top, -0.1); root.add(bowl);
  const R = 0.2, H = 0.15, ring = new THREE.LatheGeometry([[0.1, -H / 2], [R, -H / 2], [R, H / 2], [0.1, H / 2], [0.1, -H / 2]].map(([x, y]) => new THREE.Vector2(x, y)), 6);
  const m = s.many(ring.toNonIndexed(), N, 'steel', { rough: 0.35, metal: 0.2, flat: true, side: 'double' }); m.mesh.geometry.computeVertexNormals(); root.add(m.mesh);
  // Places in the heap, filled from below; and places in stacks of ten.
  const heap = []; for (let y = 0.12; heap.length < N; y += 0.19) { const wide = y < 0.6 ? 0.62 + y * 1.05 : Math.max(0.1, 1.5 - (y - 0.6) * 0.92); for (let r = 0; r <= wide && heap.length < N; r += 0.33) { const c = Math.max(1, Math.round((6.283 * r) / 0.37)); for (let i = 0; i < c && heap.length < N; i++) { const a = (i / c) * 6.283 + y * 7; heap.push([Math.cos(a) * r + rand.range(-0.04, 0.04), scale.top + y + rand.range(-0.03, 0.03), -0.1 + Math.sin(a) * r]); } } }
  const E = new THREE.Euler(), up = new THREE.Quaternion(), P = heap.map((h, i) => ({ h, q: new THREE.Quaternion().setFromEuler(E.set(rand.gauss() * 0.55, rand() * 6, rand.gauss() * 0.55)), st: [-2.97 + (Math.floor(i / 10) % 12) * 0.54, H / 2 + (i % 10) * (H + 0.012), 2.35 - Math.floor(i / 120) * 0.6], u: 0, on: 0 }));
  const q = new THREE.Quaternion(); let state = 'heap', clock = 1, since = 0;
  s.anchor('heap', () => root.visible && [0.35, state === 'stack' ? 0.9 : scale.top + (state === 'ten' ? 0.25 : 0.85), state === 'stack' ? 2.6 : 0.4]); s.anchor('stack', () => root.visible && state === 'stack' && [P[105].st[0], 1.6, P[105].st[2]]);
  const show = (v) => { state = v; since = 0; };
  return {
    root, show, reset() { s.set('scoops', 3); show('heap'); },
    update(dt) {
      since += dt; const n = COUNT[p.scoops], want = state === 'ten' ? 10 : n; let on = 0;
      P.forEach((b, i) => {
        const shown = i < want ? 1 : 0; b.on += (shown - b.on) * Math.min(1, dt * (5 - (i / N) * 2)); const out = state === 'stack' && since > i * 0.012 ? 1 : 0; b.u += (out - b.u) * Math.min(1, dt * 5);
        const u = b.u, drop = (1 - b.on) * 2.4, k = b.on < 0.03 ? 0 : 1; q.slerpQuaternions(b.q, up, u);
        m.turn(i, lerp(b.h[0], b.st[0], u), lerp(b.h[1], b.st[1], u) + Math.sin(u * Math.PI) * 0.8 + drop, lerp(b.h[2], b.st[2], u), k, q); if (u < 0.5) on += b.on;
      }); m.done();
      const g = Math.round(on) * NUT; scale.tag.set(`<b>${fmt(g, 0)} g</b>`);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${fmt(g, 0)} g`); s.read('b', state === 'ten' ? '10 nuts' : state === 'heap' ? `${fmt(n * NUT, 0)} g ÷ ${NUT} g = ${n} nuts` : `${Math.floor(n / 10)} stacks of ten${n % 10 ? ` and ${n % 10} more` : ''}: ${n}`); s.read('c', state === 'ten' ? '50 g ÷ 10 = 5 g' : `${NUT} g each`); s.read('d', state === 'stack' ? 'The sum was right' : 'Nobody counted the heap');
    },
  };
}

// ---------- the silicon ball ----------

function ball(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 1.35, at = [-2.3, 1.95, 0];
  root.add(s.ball(R, 'steel', { at, rough: 0.12, metal: 0.35, seg: 64 }), s.cyl(0.62, 0.6, 'ink', { at: [at[0], 0.3, 0], top: 0.5 }), s.ring(0.56, 0.06, 'copper', { at: [at[0], 0.66, 0], rot: [Math.PI / 2, 0, 0] }));
  // Crystal: the diamond pattern, eight atoms per cube of 543 millionths of a millimetre.
  const A = 0.98, n = 3, block = s.group(), C = [2.3, 1.95, 0], base = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5], [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]], atoms = [];
  for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) for (let z = 0; z <= n; z++) for (const [i, b] of base.entries()) { const v = [x + b[0], y + b[1], z + b[2]]; if (v.every((c) => c <= n)) atoms.push({ v, own: x === 1 && y === 1 && z === 2 }); }
  const at3 = ([x, y, z]) => [(x - n / 2) * A, (y - n / 2) * A, (z - n / 2) * A];
  const m = s.many('ball', atoms.length, '#9fa8b8', { r: 0.115, rough: 0.45 }); block.add(m.mesh); atoms.forEach((a, i) => m.at(i, ...at3(a.v))); m.done();
  const bonds = []; for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) if (Math.hypot(...atoms[i].v.map((c, k) => c - atoms[j].v[k])) < 0.45) bonds.push([i, j]);
  const sticks = s.many(new THREE.CylinderGeometry(0.03, 0.03, 1, 7), bonds.length, 'faint', { cast: false }), Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(); block.add(sticks.mesh);
  bonds.forEach(([i, j], k) => { a.set(...at3(atoms[i].v)); b.set(...at3(atoms[j].v)); const L = a.distanceTo(b); q.setFromUnitVectors(Y, b.clone().sub(a).normalize()); sticks.turn(k, ...a.add(b).multiplyScalar(0.5).toArray(), [1, L, 1], q); }); sticks.done();
  const edge = s.group(), lo = [1, 1, 2]; // the marked cube, on the front face of the block
  for (let ax = 0; ax < 3; ax++) for (const i of [0, 1]) for (const j of [0, 1]) { const c = [0, 0, 0], u = (ax + 1) % 3, w = (ax + 2) % 3; c[ax] = lo[ax] + 0.5; c[u] = lo[u] + i; c[w] = lo[w] + j; edge.add(s.cyl(0.022, A, 'accent', { at: at3(c), rot: ax === 0 ? [0, 0, Math.PI / 2] : ax === 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0], cast: false })); }
  block.add(edge); block.position.set(...C); block.rotation.y = -0.42; block.scale.setScalar(0.86); root.add(block);
  // The view through an imaginary lens: two thin lines from a speck on the ball to the block.
  const speck = s.ring(0.07, 0.018, 'accent', { at: [-1.02, 2.25, 0.42], rot: [0, 1.2, 0] }); root.add(speck);
  for (const y of [3.25, 0.62]) root.add(s.tube([[-1.0, 2.25 + (y > 2 ? 0.07 : -0.07), 0.42], [1.0, y, 0.3]], 0.012, 'accent', { cast: false }));
  s.label('magnified about 50 million times', () => root.visible && [2.3, 0.42, 0.9], { side: 'bottom', plain: true });
  s.anchor('ball', () => root.visible && [-2.7, 2.5, 1.1]); const v = new THREE.Vector3(); s.anchor('crystal', () => root.visible && block.localToWorld(v.set(1.47, 1.47, 1.47))); s.anchor('cell', () => root.visible && block.localToWorld(v.set(0.49, 0.2, 1.47)));
  let clock = 1, was = null; const orange = s.tone('accent'), grey = s.tone('#9fa8b8');
  return {
    root, reset() { s.set('cube', true); },
    update(dt, t) {
      block.rotation.y = -0.42 + Math.sin(t * 0.35) * 0.16; edge.visible = p.cube;
      if (was !== p.cube) { was = p.cube; atoms.forEach((e, i) => { m.tint(i, was && e.own ? orange : grey); m.at(i, ...at3(e.v), was && e.own ? 1.3 : 1); }); m.done(); }
      if ((clock += dt) < 0.2) return; clock = 0;
      s.read('a', '1 kilogram, 93.7 mm across'); s.read('b', `8 atoms × 2.69 × 10${sup(24)} cubes = 2.15 × 10${sup(25)}`); s.read('c', '0.000 000 543 mm for the side of a cube'); s.read('d', `28 g of it is one mole: 6.02 × 10${sup(23)}`);
    },
  };
}

// ---------- Caesar's last breath ----------

function breath(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), E = s.group(), R = 1.75;
  const earth = globe(s, { r: R }), dots = s.many('ball', 900, 'yellow', { r: 0.032, seg: 1, glow: 0.12, cast: false }); E.add(earth, dots.mesh); E.position.set(-2.5, 2.15, 0); root.add(E);
  E.add(s.ball(R + 0.27, 'sky', { opacity: 0.16, cast: false }));
  const D = Array.from({ length: 900 }, () => ({ lon: rand.range(-180, 180), north: Math.asin(rand()) * 57.3, south: rand() < 0.5, cross: -Math.log(1 - rand() * 0.98), h: rand.range(0.03, 0.25), w: rand.gauss() }));
  const spot = (lat, lon, h) => { const a = lat / 57.2958, o = lon / 57.2958, r = R + h; return [Math.cos(a) * Math.cos(o) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(o) * r]; };
  // Air circles the globe in weeks, fills one half of it in months, and reaches the other half in about a year.
  const place = (v) => { const d = 10 ** (v * 0.5878), wide = 1 - Math.exp(-d / 14), tall = 1 - Math.exp(-d / 60); D.forEach((o, i) => { const c = o.south ? clamp((d - 45) / (o.cross * 400), 0, 1) : 0, lat = lerp(lerp(41.9 + o.w * 2.5, o.north, tall), -o.north, c * c * (3 - 2 * c)); dots.at(i, ...spot(lat, 12.5 + o.w * 4 + 28 * Math.min(d, 10) * 0.5 * (1 + 0.3 * o.w) * (1 - wide) + o.lon * wide, o.h)); }); dots.done(); };
  // You: a see-through chest with windpipe and lungs.
  const Y = s.group(); Y.position.set(2.35, 0, 0); root.add(Y);
  Y.add(s.ball(0.6, 'skin', { at: [0, 3.35, 0], squash: [1, 1.18, 1] })); Y.children[0].scale.set(0.92, 1.12, 0.96);
  Y.add(s.ball(0.62, 'brown', { at: [0, 3.55, -0.12] }), s.cyl(0.24, 0.5, 'skin', { at: [0, 2.68, 0], opacity: 0.55, cast: false }), s.ball(0.1, 'skin', { at: [0, 3.3, 0.6] }), s.capsule(0.045, 0.16, 'pink', { at: [0, 3.02, 0.53], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-0.21, 0.21]) Y.add(s.ball(0.055, 'ink', { at: [x, 3.45, 0.53] }));
  const chest = s.blob(1, 'skin', { opacity: 0.15, bump: 0.02, squash: [1.42, 1.45, 0.78], cast: false }); chest.position.y = 1.25; chest.renderOrder = 4; Y.add(chest);
  const lungs = [-1, 1].map((k) => { const l = s.blob(0.78, 'red', { opacity: 0.2, bump: 0.1, seed: 3 + k, squash: [0.62, 1.12, 0.62], cast: false }); l.position.set(k * 0.58, 1.35, 0.05); l.renderOrder = 3; Y.add(l); return l; });
  Y.add(s.tube([[0, 2.95, 0.3], [0, 2.75, 0.05], [0, 2.2, 0.02]], 0.07, 'pink', { cast: false }), s.tube([[0, 2.25, 0.02], [-0.45, 1.7, 0.05]], 0.05, 'pink', { cast: false }), s.tube([[0, 2.25, 0.02], [0.45, 1.7, 0.05]], 0.05, 'pink', { cast: false }));
  const N = 420, air = s.many('ball', N, 'cold', { r: 0.035, seg: 2 }), mark = s.many('ball', 40, 'yellow', { r: 0.12, glow: 0.15 }); Y.add(air.mesh, mark.mesh);
  const mk = () => { const a = rand() * 6.283, r = rand.range(0.3, 1.5), k = rand() < 0.5 ? -1 : 1, u = rand() * 6.283, q = Math.sqrt(rand()), up = rand.range(-1, 1); return { out: [Math.cos(a) * r * 0.9, 3 + Math.sin(a) * r * 0.75, 1 + rand() * 0.6], in: [k * 0.58 + Math.cos(u) * q * 0.36, 1.35 + up * 0.62, 0.06 + Math.sin(u) * q * 0.3], k, d: rand() * 0.55, f: rand() * 6 }; };
  const Q = Array.from({ length: N }, mk), gold = Array.from({ length: 40 }, mk), pt = new THREE.Vector3();
  const go = (o, u, t, size) => { const m1 = [0, 3.02, 0.62], m2 = [0, 2.5, 0.03], s4 = u * 4, i = Math.min(3, Math.floor(s4)), f = s4 - i, path = [o.out, m1, m2, [o.k * 0.3, 1.9, 0.04], o.in], A = path[i], B = path[i + 1]; const w = u < 0.03 || u > 0.97 ? 0.04 : 0; return pt.set(lerp(A[0], B[0], f) + Math.sin(t * 1.3 + o.f) * w, lerp(A[1], B[1], f) + Math.cos(t * 1.1 + o.f) * w, lerp(A[2], B[2], f)); };
  // Molecules in a breath²/molecules in the air: (1.23 × 10²²)² ÷ 1.07 × 10⁴⁴ = 1.4 for half a litre each.
  let phase = -1, hit = 0, taken = 0, sum = 0, clock = 1, last = -1, drawn = s.rng(5);
  const poisson = (m) => { let k = 0, q = Math.exp(-m), P = q; const u = drawn(); while (u > P && k < 39) { k += 1; q *= m / k; P += q; } return k; };
  s.anchor('earth', () => root.visible && [-2.0, 3.1, 1.6]); s.anchor('rome', () => { E.updateMatrixWorld(); return root.visible && dots.mesh.localToWorld(pt.set(...spot(41.9, 12.5, 0.14))); }); s.anchor('chest', () => root.visible && [3.15, 1.1, 0.5]); s.anchor('mouth', () => root.visible && [2.35, 3.02, 0.6]);
  s.anchor('marked', () => root.visible && hit > 0 && phase > 2.9 && [2.35 + gold[0].in[0], gold[0].in[1] + 0.08, gold[0].in[2] + 0.06]);
  place(p.time); last = p.time;
  return {
    root, breathe() { phase = 0; hit = poisson(1.415 * (p.litres / 0.5)); taken += 1; sum += hit; gold.forEach((o) => Object.assign(o, mk())); }, reset() { s.set('time', 10); s.set('litres', 0.5); phase = -1; hit = 0; taken = sum = 0; drawn = s.rng(5); },
    update(dt, t) {
      earth.rotation.y = 0; E.rotation.y = lerp(-1.65, -1.65 + ((t * 0.12) % 6.283), clamp((p.time - 6) / 2, 0, 1)); if (Math.abs(last - p.time) > 0.005) { last = p.time; place(last); }
      if (phase >= 0) phase += dt; const full = clamp(p.litres / 0.5, 1, 6), show = Math.round(N * lerp(0.4, 1, (full - 1) / 5));
      Q.forEach((o, i) => { if (i >= show) { air.hide(i); return; } const u = phase < 0 ? 0 : clamp((phase - o.d * 2) / 1.7, 0, 1), v = go(o, u, t); air.at(i, v.x, v.y, v.z, 1); }); air.done();
      gold.forEach((o, i) => { if (i >= hit) { mark.hide(i); return; } const u = clamp((phase - o.d * 2) / 1.7, 0, 1), v = go(o, u, t); mark.at(i, v.x, v.y, v.z, 1 + 0.12 * Math.sin(t * 4 + i)); }); mark.done();
      const swell = phase < 0 ? 0 : clamp(phase / 2.6, 0, 1) * (0.05 + 0.012 * full); for (const l of lungs) l.scale.setScalar(1 + swell); chest.scale.set(1 + swell * 0.6, 1 + swell * 0.3, 1 + swell);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', phase < 0 ? 'Press “Take a breath”' : phase < 2.9 ? 'Breathing in' : `${hit} of his molecules in this breath`); s.read('b', `${sci((p.litres / 24.465) * 6.02214e23, 1)} molecules in your breath`); s.read('c', p.time < 7 ? 'Not yet mixed through all the air' : `1 in ${sci(8.7e21, 1)} was in his`); s.read('d', taken ? `Average over ${taken} breath${taken > 1 ? 's' : ''}: ${fmt(sum / taken, 1)}` : `Expect about ${fmt(1.415 * p.litres / 0.5, 1)} per breath`);
    },
  };
}
