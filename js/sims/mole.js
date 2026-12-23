// Counting what is too small to count. Four scenes: one mole of six substances at true relative size,
// a heap of nuts counted by weighing, a silicon ball whose atoms were counted, and Caesar's last breath.
import { fmt, clamp, lerp } from '../kit.js';
import { balance, globe, organ, table, vessel } from '../sim/props.js';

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
  readouts: { a: { mole: 'On the scale', nuts: 'On the scale', ball: 'The ball', breath: 'This breath' }, b: { mole: 'Number', nuts: 'Counted', ball: 'Its atoms', breath: 'It holds' }, c: { mole: 'One of them', nuts: 'One nut', ball: 'One small cube', breath: 'Of all the air' }, d: { mole: 'Room', nuts: 'Check', ball: 'One mole', breath: 'On average' } },
  notes: {
    scale: { title: 'The scale', text: 'It never counts anything. It weighs, and the count follows from that.' },
    sugar: { title: 'Same number', text: 'Every sample here holds the same number of particles. A sugar molecule has 45 atoms, so its mole is the biggest.' },
    heap: { title: 'The heap', text: 'All these nuts are alike. That is what makes counting by weighing work.' },
    ball: { title: 'One kilogram of silicon', text: 'Polished so round that, blown up to the size of the Earth, its highest hill would be a few metres.' },
    crystal: { title: 'Silicon atoms', text: 'They sit in a pattern that repeats almost without a mistake, nearly three million billion billion times.' },
    earth: { title: 'His breath, spread out', text: 'Each dot stands for a share of the air he breathed out. The layer of air is drawn far too thick.' },
    chest: { title: 'Your lungs', text: 'Blue dots are ordinary air. Golden ones were in his last breath.' },
  },
  anchors: ['reading', 'gold', 'water', 'stack', 'cell', 'mouth', 'marked', 'rome'],

  build(s) {
    const { p } = s;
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

/** A table for a scene, and the floor under it. */
function bench(s, root, w = 10.4, d = 6.6, z = 0.2) { const t = table(s, { w, d, h: 0.16, name: 'planks', legs: 1.6 }); t.position.z = z; root.add(t); s.add(s.ground(-1.76), undefined, undefined, undefined, root); }

function kitchenScale(s, root, z = 0) {
  const g = balance(s, { w: 2.7 }), tag = s.label('', () => root.visible && [-0.13, 0.33, z + 1.1 * g.scale.z], { side: 'center', plain: true });
  g.position.z = z; root.add(g);
  // The digits glow pale green on the dark display, in both themes.
  g.tag = { set: (text) => tag.set(`<b style="color:#d4f2d2;text-shadow:none">${text}</b>`) };
  return g;
}

// ---------- one mole of everything ----------

function moles(s) {
  const { p } = s, root = s.add(s.group()); root.key = 'mole';
  bench(s, root); root.add(s.box(9.6, 0.14, 2.1, 'darkwood', { r: 0.03, at: [0, 0.99, -1.5] }), ...[-4.55, 0, 4.55].map((x) => s.box(0.14, 0.92, 1.8, 'darkwood', { r: 0.03, at: [x, 0.46, -1.55] })), s.box(9.1, 0.62, 0.06, 'darkwood', { at: [0, 0.6, -2.35] }));
  const scale = kitchenScale(s, root, 1.75), rand = s.rng(4), X = { water: -3.85, carbon: -2.65, iron: -1.35, salt: 0.1, gold: 1.55, sugar: 3.3 };
  const cube = (key, name, opts) => { const a = Math.cbrt(STUFF[key][1] / STUFF[key][2]) * CM; return s.box(a, a, a, name, { r: 0.02, at: [0, a / 2, 0], ...opts }); };
  const G = {
    water: s.group(vessel(s, { kind: 'glass', r: 0.55, h: 1.15, level: 0.3 })),
    carbon: s.group(cube('carbon', 'black', { rough: 0.55 })), iron: s.group(cube('iron', 'iron', { rough: 0.4 })), gold: s.group(cube('gold', 'gold', {})),
    salt: s.group(), sugar: s.group(),
  };
  // Salt: a heap of 27 cm³ (a cone 5.5 as high as it is wide in tenths). Sugar: 60 lumps, together 215 cm³.
  { const r = Math.cbrt((3 * 27.06) / (0.55 * Math.PI)) * CM, prof = []; for (let i = 0; i <= 14; i++) { const u = i / 14; prof.push([r * 1.04 * (1 - u), 0.55 * r * (1 - (1 - u) ** 1.35)]); } G.salt.add(s.lathe([[0, 0], ...prof], 'white', { tex: 'snow', texSize: 0.6 })); const m = s.many('ball', 90, 'white', { r: 0.022, seg: 1 }); G.salt.add(m.mesh); for (let i = 0; i < 90; i++) { const a = rand() * 6.283, q = r * rand.range(0.86, 1.25); m.at(i, Math.cos(a) * q, 0.02, Math.sin(a) * q); } m.done(); }
  { const a = Math.cbrt(342.3 / 1.59 / 60) * CM; const lump = s.many(s.box(a * 0.95, a * 0.95, a * 0.95, 'white', { r: 0.025 }).geometry, 60, 'white', { tex: 'snow', texSize: 0.35, rough: 0.8 }), q = new s.THREE.Quaternion(), Y = new s.THREE.Vector3(0, 1, 0); G.sugar.add(lump.mesh); for (let i = 0; i < 60; i++) lump.turn(i, ((i % 5) - 2) * a, a * (0.48 + Math.floor(i / 20)), (Math.floor(i / 5) % 4 - 1.5) * a, 1, q.setFromAxisAngle(Y, rand.range(-0.06, 0.06))); lump.done(); }
  const items = Object.entries(G).map(([key, g]) => { root.add(g); const it = { key, g, u: key === p.what ? 1 : 0, k: 1, x: X[key] }; s.label(`${STUFF[key][0]} <b>${fmt(STUFF[key][1], 0)} g</b>`, () => root.visible && [it.x, 0.95, -0.42], { side: 'bottom' }); return it; });
  s.anchor('scale', () => root.visible && [1.1, 0.3, 2.75]); s.anchor('sugar', () => root.visible && [G.sugar.position.x + 0.6, G.sugar.position.y + 0.9, G.sugar.position.z + 0.5]);
  s.anchor('gold', () => root.visible && [G.gold.position.x + 0.1, G.gold.position.y + 0.4, G.gold.position.z + 0.25]); s.anchor('water', () => root.visible && [G.water.position.x, G.water.position.y + 0.3, G.water.position.z + 0.35]);
  s.anchor('reading', () => root.visible ? [0.3, 0.34, 2.82] : nutsVisible() && [0.32, 0.34, 1.24]);
  const nutsVisible = () => p.mode === 'nuts';
  let clock = 1, lev = 0;
  return {
    root, reset() { s.set('what', 'water'); s.set('amount', 1); },
    update(dt) {
      let grams = 0;
      for (const it of items) {
        const on = it.key === p.what; it.u += ((on ? 1 : 0) - it.u) * Math.min(1, dt * 4); if (Math.abs(it.u - (on ? 1 : 0)) < 0.002) it.u = on ? 1 : 0;
        const n = on ? p.amount : 1; it.k += (n - it.k) * Math.min(1, dt * 5); const u = it.u, k = it.key === 'water' ? 1 : Math.cbrt(it.k);
        it.g.position.set(lerp(it.x, 0, u), lerp(1.06, scale.top, u) + Math.sin(u * Math.PI) * 0.9, lerp(-1.5, 1.5, u)); it.g.scale.setScalar(k);
        if (on) grams = STUFF[it.key][1] * it.k * clamp((u - 0.8) * 5, 0, 1);
        if (it.key === 'water') { const L = (it.k * 18.02) / (Math.PI * (0.49 / CM) ** 2) * CM / 1.15; if (Math.abs(L - lev) > 0.002) G.water.children[0].level(lev = L); }
      }
      scale.tag.set(`${fmt(grams, 1)} g`);
      if ((clock += dt) < 0.12) return; clock = 0;
      const [name, M, rho] = STUFF[p.what];
      s.read('a', `${fmt(grams, 1)} g of ${name.toLowerCase()}`); s.read('b', `${sci(p.amount * 6.02214e23)} particles`); s.read('c', `${sci(M / 6.02214e23)} g each`); s.read('d', `${fmt((p.amount * M) / rho, 0)} cm³`);
    },
  };
}

// ---------- counting nuts by weighing ----------

function nuts(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), COUNT = [0, 87, 163, 240], N = 240; root.key = 'nuts';
  const scale = kitchenScale(s, root, 0); scale.scale.set(1.15, 1, 1.15);
  bench(s, root, 9, 6.4, 0.6); const bowl = s.lathe([[0.001, 0], [0.55, 0], [0.8, 0.04], [1.1, 0.2], [1.36, 0.44], [1.48, 0.66], [1.5, 0.7], [1.46, 0.71], [1.42, 0.66], [1.3, 0.46], [1.05, 0.25], [0.78, 0.09], [0.55, 0.05], [0.001, 0.05]], 'glass', { opacity: 0.35, cast: false, seg: 72 }); bowl.position.set(0, scale.top, -0.1); root.add(bowl);
  const R = 0.2, H = 0.15, hex = new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos(i * 1.0472) * (R - 0.012), Math.sin(i * 1.0472) * (R - 0.012)))); hex.holes.push(new THREE.Path().absarc(0, 0, 0.112, 0, Math.PI * 2, true));
  // A hexagon with a round hole; its edges are bevelled and the hole is chamfered.
  const ring = new THREE.ExtrudeGeometry(hex, { depth: H - 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: s.low ? 1 : 2, curveSegments: s.low ? 5 : 10 }).translate(0, 0, -(H - 0.03) / 2).rotateX(Math.PI / 2), m = s.many(ring, N, 'steel', { rough: 0.32 }); root.add(m.mesh);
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
      const g = Math.round(on) * NUT; scale.tag.set(`${fmt(g, 0)} g`);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${fmt(g, 0)} g`); s.read('b', state === 'ten' ? '10 nuts' : state === 'heap' ? `${fmt(n * NUT, 0)} g ÷ ${NUT} g = ${n} nuts` : `${Math.floor(n / 10)} stacks of ten${n % 10 ? ` and ${n % 10} more` : ''}: ${n}`); s.read('c', state === 'ten' ? '50 g ÷ 10 = 5 g' : `${NUT} g each`); s.read('d', state === 'stack' ? 'The sum was right' : 'Nobody counted the heap');
    },
  };
}

// ---------- the silicon ball ----------

function ball(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 1.35, at = [-2.3, 1.95, 0];
  bench(s, root, 9.6, 5, 0); root.add(s.ball(R, '#a7adb6', { at, rough: 0.07, metal: 0.92, seg: 96 }), s.lathe([[0.001, 0], [0.86, 0], [0.88, 0.04], [0.84, 0.1], [0.6, 0.16], [0.5, 0.3], [0.52, 0.52], [0.6, 0.62], [0.54, 0.62], [0.4, 0.5], [0.001, 0.5]], 'black', { at: [at[0], 0, 0], rough: 0.35, seg: 64 }), s.ring(0.56, 0.05, 'copper', { at: [at[0], 0.685, 0], rot: [Math.PI / 2, 0, 0] }));
  root.add(s.lathe([[0.001, 0.14], [0.7, 0.14], [0.76, 0.1], [0.8, 0], [0.001, 0]], 'darkwood', { at: [2.3, 0, 0] }), s.cyl(0.045, 0.75, 'steel', { at: [2.3, 0.45, 0] }));
  // Crystal: the diamond pattern, eight atoms per cube of 543 millionths of a millimetre.
  const A = 0.98, n = 3, block = s.group(), C = [2.3, 1.95, 0], base = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5], [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]], atoms = [];
  for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) for (let z = 0; z <= n; z++) for (const [i, b] of base.entries()) { const v = [x + b[0], y + b[1], z + b[2]]; if (v.every((c) => c <= n)) atoms.push({ v, own: x === 1 && y === 1 && z === 2 }); }
  const at3 = ([x, y, z]) => [(x - n / 2) * A, (y - n / 2) * A, (z - n / 2) * A];
  const m = s.many('ball', atoms.length, '#9fa8b8', { r: 0.115, rough: 0.45 }); block.add(m.mesh); atoms.forEach((a, i) => m.at(i, ...at3(a.v))); m.done();
  const bonds = []; for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) if (Math.hypot(...atoms[i].v.map((c, k) => c - atoms[j].v[k])) < 0.45) bonds.push([i, j]);
  const sticks = s.many(new THREE.CylinderGeometry(0.03, 0.03, 1, 7), bonds.length, '#a79f8f', { cast: false }), Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(); block.add(sticks.mesh);
  bonds.forEach(([i, j], k) => { a.set(...at3(atoms[i].v)); b.set(...at3(atoms[j].v)); const L = a.distanceTo(b); q.setFromUnitVectors(Y, b.clone().sub(a).normalize()); sticks.turn(k, ...a.add(b).multiplyScalar(0.5).toArray(), [1, L, 1], q); }); sticks.done();
  const edge = s.group(), lo = [1, 1, 2]; // the marked cube, on the front face of the block
  for (let ax = 0; ax < 3; ax++) for (const i of [0, 1]) for (const j of [0, 1]) { const c = [0, 0, 0], u = (ax + 1) % 3, w = (ax + 2) % 3; c[ax] = lo[ax] + 0.5; c[u] = lo[u] + i; c[w] = lo[w] + j; edge.add(s.cyl(0.022, A, 'accent', { at: at3(c), rot: ax === 0 ? [0, 0, Math.PI / 2] : ax === 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0], cast: false })); }
  block.add(edge); block.position.set(...C); block.rotation.y = -0.42; block.scale.setScalar(0.86); root.add(block);
  // The view through an imaginary lens: two thin lines from a speck on the ball to the block.
  const speck = s.ring(0.07, 0.018, 'accent', { at: [-1.02, 2.25, 0.42], rot: [0, 1.2, 0] }); root.add(speck);
  for (const y of [3.25, 0.62]) root.add(s.tube([[-1.0, 2.25 + (y > 2 ? 0.07 : -0.07), 0.42], [1.0, y, 0.3]], 0.012, 'accent', { cast: false }));
  s.label('magnified about 50 million times', () => root.visible && [2.3, 0.1, 0.95], { side: 'bottom' });
  s.anchor('ball', () => root.visible && [-2.7, 2.5, 1.1]); const v = new THREE.Vector3(); s.anchor('crystal', () => root.visible && block.localToWorld(v.set(1.47, 1.47, 1.47))); s.anchor('cell', () => root.visible && block.localToWorld(v.set(0.49, 0.2, 1.47)));
  let clock = 1, was = null; const orange = s.tone('accent'), grey = s.tone('#9fa8b8');
  return {
    root, reset() { s.set('cube', true); },
    update(dt, t) {
      block.rotation.y = -0.42 + Math.sin(t * 0.35) * 0.16; edge.visible = p.cube;
      if (was !== p.cube) { was = p.cube; atoms.forEach((e, i) => { m.tint(i, was && e.own ? orange : grey); m.at(i, ...at3(e.v), was && e.own ? 1.3 : 1); }); m.done(); }
      if ((clock += dt) < 0.2) return; clock = 0;
      s.read('a', '1 kilogram, 93.7 mm across'); s.read('b', `8 atoms × 2.69 × 10${sup(24)} cubes = 2.15 × 10${sup(25)}`); s.read('c', '0.000 000 543 mm along its side'); s.read('d', `28 g of it: 6.02 × 10${sup(23)} atoms`);
    },
  };
}

// ---------- Caesar's last breath ----------

/** A head with face, ears and short hair, mouth at [0, 3.02, 0.6]. */
function head(s) {
  const both = (f) => [-1, 1].flatMap(f);
  const face = s.sculpt([
    { ball: [0, 3.42, 0.04], r: [0.51, 0.64, 0.56] }, { ball: [0, 3.03, 0.19], r: [0.35, 0.32, 0.36] }, { limb: [[0, 2.35, 0.03], [0, 3.0, 0.03]], r: [0.27, 0.25], melt: 0.1 }, { ball: [0, 2.82, 0.46], r: 0.13, melt: 0.12 },
    { limb: [[0, 3.53, 0.585], [0, 3.26, 0.7]], r: [0.05, 0.085], melt: 0.09 }, ...both((k) => [{ ball: [k * 0.075, 3.235, 0.64], r: 0.05, melt: 0.05 }, { limb: [[k * 0.09, 3.57, 0.58], [k * 0.3, 3.56, 0.49]], r: [0.045, 0.035], melt: 0.08 }, { ball: [k * 0.3, 3.2, 0.42], r: [0.15, 0.14, 0.13], melt: 0.15 }, { ball: [k * 0.2, 3.46, 0.63], r: [0.115, 0.075, 0.1], cut: true, melt: 0.05 }, { ball: [k * 0.53, 3.36, -0.02], r: [0.05, 0.15, 0.1], melt: 0.03 }]),
    { limb: [[-0.13, 3.035, 0.525], [0, 3.05, 0.57], [0.13, 3.035, 0.525]], r: [0.02, 0.029, 0.02], melt: 0.02, name: '#c27d6c' }, { limb: [[-0.1, 2.985, 0.53], [0, 2.975, 0.565], [0.1, 2.985, 0.53]], r: [0.02, 0.034, 0.02], melt: 0.02, name: '#c27d6c' },
  ], 'skin', { cell: 0.034, melt: 0.08, rough: 0.55 }), mop = s.sculpt([
    { ball: [0, 3.68, -0.1], r: [0.57, 0.5, 0.56], melt: 0.05 }, { limb: [[-0.36, 3.92, 0.33], [0, 4.02, 0.4], [0.36, 3.92, 0.33]], r: 0.14, melt: 0.08 }, { ball: [0, 3.32, -0.3], r: [0.46, 0.44, 0.34], melt: 0.05 }, ...both((k) => [{ limb: [[k * 0.44, 3.85, 0.18], [k * 0.52, 3.62, 0.08]], r: [0.13, 0.07], melt: 0.06 }]),
  ], 'brown', { cell: 0.05, melt: 0.06, rough: 0.8 }), g = s.group(face, mop);
  for (const k of [-1, 1]) g.add(s.ball(0.088, '#f6f2ea', { at: [k * 0.2, 3.455, 0.475], seg: 24, rough: 0.2 }), s.ball(0.045, '#5a4632', { at: [k * 0.198, 3.455, 0.527], seg: 18, rough: 0.2 }), s.ball(0.024, 'black', { at: [k * 0.197, 3.455, 0.555], seg: 14, rough: 0.1 }), s.tube([[k * 0.085, 3.62, 0.615], [k * 0.19, 3.655, 0.585], [k * 0.31, 3.61, 0.49]], 0.022, 'brown', { seg: 14, cast: false }));
  return g;
}

function breath(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), E = s.group(), R = 1.75;
  s.add(s.ground(-0.01), undefined, undefined, undefined, root); const earth = globe(s, { r: R, real: true, clouds: false, air: false }), dots = s.many('ball', 900, 'yellow', { r: 0.032, seg: 1, glow: 0.12, cast: false }); E.add(earth, dots.mesh); E.position.set(-2.5, 2.15, 0); root.add(E);
  E.add(s.ball(R + 0.27, 'sky', { opacity: 0.16, cast: false }));
  const D = Array.from({ length: 900 }, () => ({ lon: rand.range(-180, 180), north: Math.asin(rand()) * 57.3, south: rand() < 0.5, cross: -Math.log(1 - rand() * 0.98), h: rand.range(0.03, 0.25), w: rand.gauss() }));
  const spot = (lat, lon, h) => { const a = lat / 57.2958, o = lon / 57.2958, r = R + h; return [Math.cos(a) * Math.cos(o) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(o) * r]; };
  // Air circles the globe in weeks, fills one half of it in months, and reaches the other half in about a year.
  const place = (v) => { const d = 10 ** (v * 0.5878), wide = 1 - Math.exp(-d / 14), tall = 1 - Math.exp(-d / 60); D.forEach((o, i) => { const c = o.south ? clamp((d - 45) / (o.cross * 400), 0, 1) : 0, lat = lerp(lerp(41.9 + o.w * 2.5, o.north, tall), -o.north, c * c * (3 - 2 * c)); dots.at(i, ...spot(lat, 12.5 + o.w * 4 + 28 * Math.min(d, 10) * 0.5 * (1 + 0.3 * o.w) * (1 - wide) + o.lon * wide, o.h)); }); dots.done(); };
  // You: a see-through chest with windpipe and lungs.
  const Y = s.group(); Y.position.set(2.35, 0, 0); root.add(Y);
  Y.add(head(s)); root.add(s.lathe([[0.001, 0.12], [1.0, 0.12], [1.08, 0.08], [1.12, 0], [0.001, 0]], 'darkwood', { at: [2.35, 0, 0] }), s.lathe([[0.001, 0.05], [0.7, 0.05], [0.95, 0.14], [1.0, 0.12], [0.98, 0], [0.001, 0]], 'darkwood', { at: [-2.5, 0, 0] }));
  const chest = s.sculpt([{ limb: [[-1.0, 2.02, 0], [1.0, 2.02, 0]], r: 0.36 }, { limb: [[-0.62, 2.28, -0.05], [0, 2.52, -0.04], [0.62, 2.28, -0.05]], r: [0.2, 0.26, 0.2], melt: 0.3 }, { limb: [[0, 2.1, 0], [0, 2.62, 0.05]], r: 0.27, melt: 0.2 }, { ball: [0, 1.3, 0], r: [1.18, 1.05, 0.66] }, { limb: [[0, 1.0, 0], [0, 0.2, 0]], r: [0.95, 0.9], flat: [1, 1, 0.66] }, ...[-1, 1].map((k) => ({ limb: [[k * 1.15, 1.98, 0], [k * 1.42, 1.15, -0.02]], r: [0.32, 0.25], melt: 0.1 })), { ball: [0, -19.86, 0], r: 20, cut: true, melt: 0 }], 'skin', { cell: 0.09, melt: 0.25, opacity: 0.2, cast: false, tex: false, rough: 0.3 }); chest.renderOrder = 4; Y.add(chest);
  // Lungs and windpipe from the body atlas; see-through, so that the molecules inside stay visible.
  const lung = organ(s, 'lungs', { size: 2.1, opacity: 0.42 }), lungs = [lung]; lung.position.set(0, 1.42, 0.02); Y.add(lung, s.tube([[0, 3.0, 0.34], [0, 2.8, 0.12], [0, 2.5, 0.02], [0, 2.32, 0.0]], 0.075, 'pink', { cast: false, opacity: 0.8 }));
  const N = 420, air = s.many('ball', N, 'cold', { r: 0.035, seg: 2 }), mark = s.many('ball', 40, 'yellow', { r: 0.12, glow: 0.15 }); Y.add(air.mesh, mark.mesh);
  const mk = () => { const a = rand() * 6.283, r = rand.range(0.3, 1.5), k = rand() < 0.5 ? -1 : 1, u = rand() * 6.283, q = Math.sqrt(rand()), up = rand.range(-1, 1); return { out: [Math.cos(a) * r * 0.9, 3 + Math.sin(a) * r * 0.75, 1 + rand() * 0.6], in: [k * 0.58 + Math.cos(u) * q * 0.36, 1.35 + up * 0.62, 0.06 + Math.sin(u) * q * 0.3], k, d: rand() * 0.55, f: rand() * 6 }; };
  const Q = Array.from({ length: N }, mk), gold = Array.from({ length: 40 }, mk), pt = new THREE.Vector3();
  const go = (o, u, t, size) => { const m1 = [0, 3.02, 0.62], m2 = [0, 2.5, 0.03], s4 = u * 4, i = Math.min(3, Math.floor(s4)), f = s4 - i, path = [o.out, m1, m2, [o.k * 0.3, 1.9, 0.04], o.in], A = path[i], B = path[i + 1]; const w = u < 0.03 || u > 0.97 ? 0.04 : 0; return pt.set(lerp(A[0], B[0], f) + Math.sin(t * 1.3 + o.f) * w, lerp(A[1], B[1], f) + Math.cos(t * 1.1 + o.f) * w, lerp(A[2], B[2], f)); };
  // Molecules in a breath²/molecules in the air: (1.23 × 10²²)² ÷ 1.07 × 10⁴⁴ = 1.4 for half a litre each.
  let phase = -1, hit = 0, taken = 0, sum = 0, clock = 1, last = -1, size = p.litres, drawn = s.rng(5);
  const poisson = (m) => { let k = 0, q = Math.exp(-m), P = q; const u = drawn(); while (u > P && k < 39) { k += 1; q *= m / k; P += q; } return k; };
  s.anchor('earth', () => root.visible && [-2.0, 3.1, 1.6]); s.anchor('rome', () => { E.updateMatrixWorld(); return root.visible && dots.mesh.localToWorld(pt.set(...spot(41.9, 12.5, 0.14))); }); s.anchor('chest', () => root.visible && [3.15, 1.1, 0.5]); s.anchor('mouth', () => root.visible && [2.35, 3.02, 0.6]);
  s.anchor('marked', () => root.visible && hit > 0 && phase > 2.9 && [2.35 + gold[0].in[0], gold[0].in[1] + 0.08, gold[0].in[2] + 0.06]);
  place(p.time); last = p.time;
  return {
    root, breathe() { if (size !== p.litres) { size = p.litres; taken = sum = 0; } phase = 0; hit = poisson(1.415 * (p.litres / 0.5)); taken += 1; sum += hit; gold.forEach((o) => Object.assign(o, mk())); }, reset() { s.set('time', 10); s.set('litres', 0.5); phase = -1; hit = 0; taken = sum = 0; drawn = s.rng(5); },
    update(dt, t) {
      earth.rotation.y = 0; E.rotation.y = lerp(-1.65, -1.65 + ((t * 0.12) % 6.283), clamp((p.time - 6) / 2, 0, 1)); if (Math.abs(last - p.time) > 0.005) { last = p.time; place(last); }
      if (phase >= 0) phase += dt; const full = clamp(p.litres / 0.5, 1, 6), show = Math.round(N * lerp(0.4, 1, (full - 1) / 5));
      Q.forEach((o, i) => { if (i >= show) { air.hide(i); return; } const u = phase < 0 ? 0 : clamp((phase - o.d * 2) / 1.7, 0, 1), v = go(o, u, t); air.at(i, v.x, v.y, v.z, 1); }); air.done();
      gold.forEach((o, i) => { if (i >= hit) { mark.hide(i); return; } const u = clamp((phase - o.d * 2) / 1.7, 0, 1), v = go(o, u, t); mark.at(i, v.x, v.y, v.z, 1 + 0.12 * Math.sin(t * 4 + i)); }); mark.done();
      const swell = phase < 0 ? 0 : clamp(phase / 2.6, 0, 1) * (0.05 + 0.012 * full); for (const l of lungs) l.scale.setScalar(1 + swell); chest.scale.set(1 + swell * 0.6, 1 + swell * 0.3, 1 + swell);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', phase < 0 ? 'Press “Take a breath”' : phase < 2.9 ? 'Breathing in' : `${hit} of his molecules`); s.read('b', `${sci((p.litres / 24.465) * 6.02214e23, 1)} molecules`); s.read('c', p.time < 7 ? 'Not yet mixed through all the air' : `1 in ${sci(8.7e21, 1)} was in his`); s.read('d', taken ? `${fmt(sum / taken, 1)} so far, after ${taken} breath${taken > 1 ? 's' : ''}` : `Expect about ${fmt(1.415 * p.litres / 0.5, 1)} in each breath`);
    },
  };
}
