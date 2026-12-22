// Atoms change partners and nothing is lost. Three scenes: molecules taken apart and rebuilt atom by
// atom, a burning log on a scale (open, or under a glass dome), and baking soda with vinegar.
import { fmt, clamp } from '../kit.js';
import { ATOM, MOLECULES, flame, table, vessel } from '../sim/props.js';

// Extra molecules, coordinates in ångström. WOOD is one link (C6H10O5) of a cellulose chain.
const M = {
  ...MOLECULES,
  Fe: { atoms: [['Fe', 0, 0, 0]], bonds: [] },
  Fe2O3: { atoms: [['Fe', -1.3, 0, 0], ['Fe', 1.3, 0, 0], ['O', 0, 1.2, 0], ['O', 0, -0.6, 1.1], ['O', 0, -0.6, -1.1]], bonds: [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4]] },
  VINEGAR: { atoms: [['C', -1.1, 0, 0], ['C', 0.4, 0, 0], ['O', 1, 1.06, 0], ['O', 1.1, -1.15, 0], ['H', -1.5, 1, 0], ['H', -1.5, -0.5, 0.9], ['H', -1.5, -0.5, -0.9], ['H', 2.05, -1.05, 0]], bonds: [[0, 1], [1, 2, 2], [1, 3], [0, 4], [0, 5], [0, 6], [3, 7]] },
  SODA: { atoms: [['C', 0, 0, 0], ['O', 1.1, 0.6, 0], ['O', -1.1, 0.6, 0], ['O', 0, -1.3, 0], ['H', 0.9, -1.55, 0], ['Na', 0, 2.1, 0]], bonds: [[0, 1], [0, 2, 2], [0, 3], [3, 4]] },
  ACETATE: { atoms: [['C', -1.1, 0, 0], ['C', 0.4, 0, 0], ['O', 1, 1.06, 0], ['O', 1.1, -1.05, 0], ['H', -1.5, 1, 0], ['H', -1.5, -0.5, 0.9], ['H', -1.5, -0.5, -0.9], ['Na', 2.8, 0, 0]], bonds: [[0, 1], [1, 2, 2], [1, 3], [0, 4], [0, 5], [0, 6]] },
  WOOD: { atoms: [['C', 1.45, 0, 0.25], ['C', 0.73, 1.26, -0.25], ['C', -0.73, 1.26, 0.25], ['C', -1.45, 0, -0.25], ['C', -0.73, -1.26, 0.25], ['C', -1.5, -2.6, 0], ['O', 0.73, -1.26, -0.25], ['O', 2.8, 0, 0], ['O', 1.42, 2.47, -0.1], ['O', -1.42, 2.47, 0.1], ['O', -0.6, -3.7, -0.2], ['H', 1.5, 0, 1.35], ['H', 0.73, 1.26, -1.35], ['H', -0.73, 1.26, 1.35], ['H', -1.5, 0, -1.35], ['H', -0.73, -1.26, 1.35], ['H', -2.2, -2.6, 0.85], ['H', -2.1, -2.7, -0.9], ['H', 2.3, 2.7, 0.1], ['H', -2.3, 2.7, -0.1], ['H', 0.3, -3.5, 0]], bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6], [6, 0], [4, 5], [0, 7], [1, 8], [2, 9], [5, 10], [0, 11], [1, 12], [2, 13], [3, 14], [4, 15], [5, 16], [5, 17], [8, 18], [9, 19], [10, 20]] },
};
const NAME = { H2: 'H₂', O2: 'O₂', H2O: 'H₂O', CH4: 'CH₄', CO2: 'CO₂', Fe: 'Fe', Fe2O3: 'Fe₂O₃', VINEGAR: 'vinegar', SODA: 'baking soda', ACETATE: 'sodium acetate', WOOD: 'wood (C₆H₁₀O₅)' };
const MASS = { H: 1.008, C: 12.011, O: 15.999, Fe: 55.845, Na: 22.99 };
// in, out: [molecule, how many per round]. Atoms of one element are handed over in the order listed.
const RX = {
  gas: { label: 'Burning gas', in: [['CH4', 1], ['O2', 2]], out: [['CO2', 1], ['H2O', 2]], fire: true, free: true },
  hydrogen: { label: 'Burning hydrogen', in: [['H2', 2], ['O2', 1]], out: [['H2O', 2]], fire: true, free: true },
  wood: { label: 'Burning wood', in: [['WOOD', 1], ['O2', 6]], out: [['CO2', 6], ['H2O', 5]], fire: true },
  fizz: { label: 'Soda and vinegar', in: [['VINEGAR', 1], ['SODA', 1]], out: [['ACETATE', 1], ['CO2', 1], ['H2O', 1]] },
  rust: { label: 'Rusting iron', in: [['Fe', 4], ['O2', 3]], out: [['Fe2O3', 2]] },
};
// One kilogram of dry wood: 1 % ash, the rest 50 % carbon, 6 % hydrogen, 44 % oxygen by weight.
const LOG = { ash: 10, co2: 990 * 0.5 * (44.009 / 12.011), h2o: 990 * 0.06 * (18.015 / 2.016) };
LOG.o2 = LOG.co2 + LOG.h2o - 990;

export default {
  id: 'reactions',
  label: 'Ball-and-stick molecules on two trays; the atoms of the left tray regroup into new molecules on the right',
  shadow: 7,
  views: {
    home: { from: [0, 7.4, 7.2], at: [0, 0.3, 0.15] },
    log: { from: [2.6, 4, 10], at: [0, 2, 0], tall: true },
    surface: { from: [1.6, 2.6, 5.4], at: [0, 1.75, 0] },
    dome: { from: [2.6, 4.2, 11], at: [0, 2.1, 0], tall: true },
    flask: { from: [2, 4.2, 12], at: [0, 2.6, 0], tall: true },
    bubbles: { from: [1, 1.7, 4.6], at: [0, 0.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'atoms', options: [{ value: 'atoms', label: 'Atom by atom', view: 'home' }, { value: 'log', label: 'Log on a scale', view: 'log' }, { value: 'fizz', label: 'Soda and vinegar', view: 'flask' }] },
    rx: { label: 'Reaction', value: 'gas', options: Object.entries(RX).map(([value, r]) => ({ value, label: r.label })), when: (p) => p.mode === 'atoms' },
    fuel: { label: 'Fuel molecules', min: 1, max: 4, step: 1, value: 1, when: (p) => p.mode === 'atoms' && RX[p.rx].free },
    oxygen: { label: 'Oxygen molecules', min: 1, max: 8, step: 1, value: 2, when: (p) => p.mode === 'atoms' && RX[p.rx].free },
    burned: { label: 'Burned so far', min: 0, max: 100, step: 1, value: 35, unit: '%', when: (p) => p.mode === 'log' },
    dome: { label: 'Catch the gases', value: false, when: (p) => p.mode === 'log' },
    soda: { label: 'Baking soda', min: 0, max: 15, step: 1, value: 5, unit: 'g', when: (p) => p.mode === 'fizz' },
    vinegar: { label: 'Vinegar', min: 20, max: 200, step: 10, value: 100, unit: 'ml', when: (p) => p.mode === 'fizz' },
  },
  actions: { react: { label: 'React', primary: true }, burn: 'Burn the log', mix: 'Tip the powder in', reset: 'Start again' },
  readouts: { a: 'Before', b: 'After', c: 'Left over', d: 'Total mass' },
  notes: {
    before: { title: 'What goes in', text: 'Pale copies stay behind so you can compare. Red is oxygen, white is hydrogen, dark grey is carbon.' },
    after: { title: 'What comes out', text: 'The same atoms, held together in a new way. Count them: none is missing and none is extra.' },
    log: { title: 'Wood', text: 'Mostly carbon, hydrogen and oxygen. Only about one hundredth of it is minerals, which stay behind as ash.' },
    scale: { title: 'The scale', text: 'A full turn is three kilograms. It weighs only what stays on it, so escaping gases do not count.' },
    balloon: { title: 'The balloon', text: 'It catches the gas, so you can see how much room carbon dioxide needs.' },
    liquid: { title: 'Vinegar', text: 'Water with about 5 % acetic acid. That acid is the part that reacts.' },
  },
  anchors: ['ash', 'gas', 'oxygen', 'dome', 'powder', 'co2', 'leftover'],

  build(s) {
    const { p } = s;
    const scenes = { atoms: trays(s), log: campfire(s), fizz: flask(s) };
    const go = (m) => { s.set('mode', m); return scenes[m]; };
    const redo = () => scenes.atoms.setup();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, rx: redo, fuel: redo, oxygen: redo, soda: () => scenes.fizz.start(), vinegar: () => scenes.fizz.start() },
      act: { react() { go('atoms').react(); }, burn() { go('log').burn(); }, mix() { go('fizz').mix(); }, reset() { scenes[p.mode].reset(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

/** One instanced mesh for all atoms of a scene: begin(), put(…) for every molecule, end(). */
function atomCrowd(s, root, max, opts = {}) {
  const m = s.many('ball', max, 'white', { r: 1, seg: 3, rough: 0.5, ...opts }), tint = {}, v = new s.THREE.Vector3();
  root.add(m.mesh);
  for (const [el, [col]] of Object.entries(ATOM)) tint[el] = s.tone(col);
  let n = 0;
  return {
    begin() { n = 0; },
    atom(el, x, y, z, k) { if (n < max) { m.at(n, x, y, z, ATOM[el][1] * k).tint(n, tint[el]); n += 1; } },
    put(kind, x, y, z, k, q) { for (const [el, ax, ay, az] of M[kind].atoms) { v.set(ax, ay, az).applyQuaternion(q).multiplyScalar(k); this.atom(el, x + v.x, y + v.y, z + v.z, k * 1.55); } },
    end() { for (let i = n; i < max; i++) m.hide(i); m.done(); },
  };
}

// ---------- 1. molecules taken apart and rebuilt ----------

function trays(s) {
  const { p, THREE } = s, root = s.add(s.group());
  const W = 3.6, D = 4, X = 2.3;
  root.add(table(s, { w: 9.8, d: 5.8, h: 0.16, name: 'planks', legs: 1.7 })); s.add(s.ground(-1.86), undefined, undefined, undefined, root);
  for (const x of [-X, X]) {
    root.add(s.box(W + 0.3, 0.1, D + 0.3, 'darkwood', { at: [x, 0.05, 0] }), s.box(W + 0.02, 0.03, D + 0.02, '#e6dcc8', { tex: 'fabric', at: [x, 0.105, 0], r: 0, cast: false }));
    for (const k of [-1, 1]) root.add(s.box(W + 0.36, 0.26, 0.15, 'darkwood', { r: 0.045, at: [x, 0.14, k * (D / 2 + 0.1)] }), s.box(0.15, 0.26, D + 0.3, 'darkwood', { r: 0.045, at: [x + k * (W / 2 + 0.1), 0.14, 0] }));
  }
  // A tea light between the trays: it burns while a fuel burns.
  root.add(s.lathe([[0.001, 0.01], [0.215, 0.01], [0.225, 0.03], [0.235, 0.19], [0.25, 0.2], [0.226, 0.2], [0.212, 0.04]], 'zinc', { at: [0, 0, 0.2] }), s.lathe([[0.001, 0.145], [0.08, 0.15], [0.17, 0.165], [0.222, 0.185]], '#f3ead6', { at: [0, 0, 0.2], rough: 0.35 }), s.tube([[0, 0.14, 0.2], [0.004, 0.2, 0.2], [0.02, 0.25, 0.205]], 0.011, 'black', { seg: 8 }));
  const balls = atomCrowd(s, root, 220), ghosts = atomCrowd(s, root, 220, { opacity: 0.36, cast: false });
  const sticks = s.many(new THREE.CylinderGeometry(1, 1, 1, 10), 260, 'grey'); root.add(sticks.mesh);
  const fire = flame(s, { size: 1.2 }); fire.position.set(0.01, 0.21, 0.2); root.add(fire);
  s.label('before', () => root.visible && [-X, 0.2, D / 2 + 0.3], { side: 'bottom' });
  s.label('after', () => root.visible && [X, 0.2, D / 2 + 0.3], { side: 'bottom' });
  const face = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.95, 0, 0)), UP = new THREE.Vector3(0, 1, 0);
  let atoms = [], bondsIn = [], bondsOut = [], k = 0.5, q = 0, go = 0, wait = 0, clock = 1, text = {}, spot = { before: [0, 0, 0], after: [0, 0, 0], left: null };
  s.anchor('before', () => root.visible && spot.before); s.anchor('after', () => root.visible && spot.after);
  s.anchor('co2', () => root.visible && spot.co2); s.anchor('leftover', () => root.visible && spot.left);
  const size = (kind) => { let w = 0, h = 0; for (const [el, x, y] of M[kind].atoms) { w = Math.max(w, Math.abs(x) + ATOM[el][1]); h = Math.max(h, Math.abs(y) + ATOM[el][1]); } return [w * 2 + 0.7, h * 2 + 0.5]; };
  // Rows of molecules, wrapped to the tray at the largest scale that fits.
  function flow(list, scale) {
    const rows = [[]]; let x = 0;
    for (const m of list) { const w = size(m)[0] * scale; if (x + w > W && rows.at(-1).length) { rows.push([]); x = 0; } rows.at(-1).push(m); x += w; }
    const high = rows.map((r) => Math.max(...r.map((m) => size(m)[1])) * scale * 0.95), total = high.reduce((a, b) => a + b, 0);
    if (total > D) return null;
    const out = []; let z = -total / 2;
    rows.forEach((r, i) => { const wide = r.reduce((a, m) => a + size(m)[0], 0) * scale; let at = -wide / 2; for (const m of r) { const w = size(m)[0] * scale; out.push([m, at + w / 2, z + high[i] / 2]); at += w; } z += high[i]; });
    return out;
  }
  const tally = (list) => { const c = {}; for (const m of list) for (const [el] of M[m].atoms) c[el] = (c[el] || 0) + 1; return c; };
  const say = (c) => Object.entries(c).map(([el, n]) => `${n} ${el}`).join(', ');
  const recipe = (list) => [...new Set(list)].map((m) => `${list.filter((x) => x === m).length} ${NAME[m]}`).join(' + ');
  function setup() {
    const r = RX[p.rx], per = r.in.map(([, n]) => n);
    const have = r.free ? [p.fuel, p.oxygen] : per, rounds = Math.min(...have.map((n, i) => Math.floor(n / per[i])));
    const left = have.map((n, i) => n - rounds * per[i]);
    // Before: all molecules, those that will react first. After: products, then the unchanged leftovers.
    const before = r.in.flatMap(([m], i) => Array(rounds * per[i]).fill(m)), rest = r.in.flatMap(([m], i) => Array(left[i]).fill(m));
    const made = r.out.flatMap(([m, n]) => Array(rounds * n).fill(m));
    for (k = 0.92; k > 0.1 && !(flow([...before, ...rest], k) && flow([...made, ...rest], k)); k -= 0.02);
    const place = (list, x0) => flow(list, k).map(([m, x, z]) => ({ m, at: M[m].atoms.map(([el, ax, ay, az]) => { const v = new THREE.Vector3(ax, ay, az).multiplyScalar(k).applyQuaternion(face); return [el, x0 + x + v.x, 0.62 + v.y, z + v.z]; }) }));
    const A = place([...before, ...rest], -X), B = place([...made, ...rest], X);
    atoms = []; bondsIn = []; bondsOut = [];
    const pool = {};
    A.forEach((mol, i) => { const base = atoms.length, stays = i >= before.length; mol.at.forEach(([el, x, y, z]) => { atoms.push({ el, a: [x, y, z], b: null, now: [x, y, z] }); if (!stays) (pool[el] ??= []).push(atoms.length - 1); }); mol.base = base; for (const b of M[mol.m].bonds) bondsIn.push([base + b[0], base + b[1], b[2] || 1, stays]); });
    B.forEach((mol, i) => { const stays = i >= made.length; const ids = mol.at.map(([el, x, y, z], j) => { const id = stays ? A[before.length + i - made.length].base + j : pool[el].shift(); atoms[id].b = [x, y, z]; return id; }); if (!stays) for (const b of M[mol.m].bonds) bondsOut.push([ids[b[0]], ids[b[1]], b[2] || 1]); });
    const top = (mol) => mol && [mol.at[0][1], mol.at[0][2] + 0.25, mol.at[0][3]];
    spot = { before: top(A[0]), after: top(B[0]), co2: top(B.find((x) => x.m === 'CO2')) || false, left: rest.length ? top(B.at(-1)) : false };
    const all = tally([...before, ...rest]), u = Object.entries(all).reduce((m, [el, n]) => m + MASS[el] * n, 0);
    text = { a: `${recipe([...before, ...rest])}: ${say(all)}`, b: `${recipe([...made, ...rest])}: ${say(tally([...made, ...rest]))}`, c: rest.length ? recipe(rest) : 'Nothing', d: `${fmt(u, 0)} units, before and after` };
    q = 0; go = 0; wait = 1.2; clock = 1;
  }
  setup();
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), d = new THREE.Vector3(), side = new THREE.Vector3(), rot = new THREE.Quaternion();
  return {
    root, setup,
    start() { setup(); }, react() { q = 0; go = 1; wait = 0; }, reset() { s.set('rx', 'gas'); s.set('fuel', 1); s.set('oxygen', 2); setup(); },
    update(dt, t) {
      if (wait > 0 && (wait -= dt) <= 0) go = 1; // the first round starts by itself
      q = clamp(q + go * dt * 0.2, 0, 1);
      balls.begin(); ghosts.begin();
      atoms.forEach((a, i) => {
        const u = clamp(q * 1.35 - (i / atoms.length) * 0.35, 0, 1), e = u * u * (3 - 2 * u), up = Math.sin(Math.PI * e);
        for (let c = 0; c < 3; c++) a.now[c] = a.a[c] + (a.b[c] - a.a[c]) * e + Math.sin(t * 7 + i * 2.1 + c * 2) * 0.012;
        a.now[1] += up * 1.5; a.now[2] += up * (0.2 - a.now[2]) * 0.55;
        balls.atom(a.el, ...a.now, k); if (q > 0.12) ghosts.atom(a.el, ...a.a, k);
      });
      balls.end(); ghosts.end();
      let n = 0;
      const stick = ([i, j, order], w) => {
        if (w <= 0.02) return;
        v1.set(...atoms[i].now); v2.set(...atoms[j].now); d.subVectors(v2, v1); const len = d.length(); if (len > 3 * k) return;
        rot.setFromUnitVectors(UP, d.normalize()); side.set(0, 0.4, 1).cross(d).normalize();
        for (let o = 0; o < order; o++) { const off = (o - (order - 1) / 2) * 0.2 * k; sticks.turn(n++, (v1.x + v2.x) / 2 + side.x * off, (v1.y + v2.y) / 2 + side.y * off, (v1.z + v2.z) / 2 + side.z * off, [(order > 1 ? 0.075 : 0.12) * k * w, len, (order > 1 ? 0.075 : 0.12) * k * w], rot); }
      };
      for (const b of bondsIn) stick(b, b[3] ? 1 : 1 - q * 6);
      for (const b of bondsOut) stick(b, (q - 0.86) * 8);
      sticks.show(n).done();
      fire.flicker(t, RX[p.rx].fire && bondsOut.length ? clamp(Math.min(q * 8, (0.97 - q) * 6), 0, 1) : 0);
      if ((clock += dt) < 0.3) return; clock = 0;
      for (const key of 'abcd') s.read(key, text[key]);
    },
  };
}

// ---------- 2. a log on a scale ----------

function campfire(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12);
  // A garden scale on paving stones: enamelled body, steel platform, dial with a glass front.
  s.add(s.ground(-0.2), undefined, undefined, undefined, root); root.add(s.box(8.2, 0.12, 5.6, 'soil', { at: [0, -0.14, 0.2], r: 0 }));
  { const slabs = s.many(s.box(1.98, 0.16, 1.78, 'stone').geometry, 12, 'stone', { tex: 'stone' }), tone = s.tone('stone'); root.add(slabs.mesh); for (let i = 0; i < 12; i++) { const k = 0.9 + rand() * 0.16; slabs.turn(i, (i % 4 - 1.5) * 2.05, -0.09 + rand.range(-0.012, 0.012), (Math.floor(i / 4) - 1) * 1.85 + 0.2, 1, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand.range(-0.012, 0.012))).tint(i, tone.clone().multiplyScalar(k)); } slabs.done(); }
  root.add(s.extrude([[-2.2, 0.06], [2.2, 0.06], [2.24, 0.16], [2.06, 0.5], [-2.06, 0.5], [-2.24, 0.16]], 2.75, 'deep', { bevel: 0.05, rough: 0.4 }), s.box(4.3, 0.1, 3, 'steel', { r: 0.04, at: [0, 0.6, 0] }), s.box(4.36, 0.05, 3.06, 'black', { r: 0.02, at: [0, 0.54, 0] }));
  for (const x of [-1.8, 1.8]) for (const z of [-1.15, 1.15]) root.add(s.cyl(0.16, 0.08, 'black', { at: [x, 0.03, z] }));
  // Dial with a needle: a full turn is 3 kg, a tick every 100 g.
  const dial = s.group(s.cyl(0.66, 0.34, 'deep', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.13], rough: 0.4 }), s.cyl(0.58, 0.03, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.045] }), s.ring(0.61, 0.05, 'steel', { at: [0, 0, 0.06], rough: 0.2 }));
  { const ticks = s.many(new THREE.BoxGeometry(1, 1, 0.012), 30, 'black', { cast: false }), Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(); dial.add(ticks.mesh); for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, l = i % 10 ? i % 5 ? 0.06 : 0.1 : 0.16; ticks.turn(i, Math.sin(a) * (0.53 - l / 2), Math.cos(a) * (0.53 - l / 2), 0.066, [i % 5 ? 0.014 : 0.032, l, 1], q.setFromAxisAngle(Z, -a)); } ticks.done(); }
  const needle = s.group(s.extrude([[-0.035, -0.13], [0.035, -0.13], [0.022, 0.1], [0, 0.46], [-0.022, 0.1]], 0.014, 'red')); needle.position.z = 0.09; dial.add(needle, s.cyl(0.05, 0.05, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.1] }), s.cyl(0.58, 0.012, 'glass', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.135], opacity: 0.14, cast: false }));
  dial.position.set(-1.1, 0.52, 1.66); dial.scale.setScalar(0.76); dial.rotation.x = -0.2; root.add(dial, s.box(0.9, 0.3, 0.34, 'deep', { r: 0.06, at: [-1.1, 0.13, 1.56], rough: 0.4 }));
  // Oval fire tray with a turned-up rim, small enough to fit under the dome.
  { const pan = s.lathe([[0.001, 0.655], [1.7, 0.655], [1.8, 0.67], [1.93, 0.8], [1.97, 0.8], [1.97, 0.825], [1.9, 0.825], [1.78, 0.7], [1.7, 0.69], [0.001, 0.69]], 'iron', { seg: 72 }); pan.scale.z = 0.68; root.add(pan); }
  const { log, char, heat } = beechLog(s); root.add(log);
  // What stays: a flat heap of pale ash with a few crumbs of charcoal.
  const ash = s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.9, 0.16, 0.5] }, { ball: [0.45, 0.05, 0.1], r: [0.42, 0.17, 0.32] }, { ball: [-0.5, 0.05, -0.08], r: [0.38, 0.2, 0.3] }, { ball: [0.02, 0.08, 0.12], r: [0.3, 0.2, 0.24] }], '#b7b2a9', { cell: 0.07, melt: 0.12, tex: 'snow', texSize: 0.7 })); ash.position.y = 0.71; root.add(ash);
  { const bits = s.many(new THREE.DodecahedronGeometry(1, 0), 110, 'white', { flat: true, rough: 0.95 }), r2 = s.rng(3), q = new THREE.Quaternion(), e = new THREE.Euler(); ash.add(bits.mesh); for (let i = 0; i < 110; i++) { const a = r2() * 6.283, u = Math.sqrt(r2()), k = i % 5 ? r2.range(0.012, 0.03) : r2.range(0.025, 0.055); bits.turn(i, Math.cos(a) * u * 1.2, 0.01 + 0.17 * Math.max(0, 1 - u * u * 1.6), Math.sin(a) * u * 0.72, [k * 1.4, k * 0.6, k], q.setFromEuler(e.set(r2() * 3, r2() * 6, 0))).tint(i, i % 5 ? (i % 2 ? '#d5d1c8' : '#97928a') : '#2b2826'); } bits.done(); }
  const flames = Array.from({ length: 9 }, (_, i) => { const back = i > 5, f = flame(s, { size: back ? 1.5 : 1.1 + (i % 3) * 0.25 }); f.position.set(back ? -0.85 + (i - 6) * 0.8 : -1.1 + i * 0.44, 0, back ? -0.5 : (i % 2 ? 1 : -1) * 0.2); f.back = back; root.add(f); return f; });
  // Air-tight dome: everything that takes part stays on the scale.
  const bell = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI / 2; return [2.05 * Math.cos(a) ** 0.75, 1.5 + 2 * Math.sin(a)]; });
  const dome = s.group(s.lathe([[2.12, 0], [2.05, 0.06], ...bell.slice(0, -1), [0.001, 3.5]], 'glass', { opacity: 0.13, cast: false, seg: 72 }), s.ring(2.08, 0.055, 'black', { rot: [Math.PI / 2, 0, 0] }), s.lathe([[0.06, 3.48], [0.07, 3.56], [0.17, 3.66], [0.17, 3.78], [0.001, 3.87]], 'glass', { opacity: 0.6, cast: false })); dome.position.y = 0.66; dome.scale.z = 0.74; root.add(dome);
  const gas = atomCrowd(s, root, 330), N = 66, G = [], v = new THREE.Vector3();
  const free = (g, born) => { // open air: oxygen drifts to the wood; six CO2 and five H2O leave for every six O2
    g.kind = born; g.t = 0; g.life = 0;
    if (born === 'O2') { const a = rand() * 6.283; g.x = [Math.cos(a) * 3.6, 1 + rand() * 1.9, Math.sin(a) * 2 + 0.4]; } else g.x = [rand.range(-1.1, 1.1), 1.7 + rand() * 0.5, rand.range(-0.4, 0.5)];
    g.v = born === 'O2' ? null : [rand.range(-0.25, 0.25), rand.range(1, 1.7), rand.range(-0.15, 0.2)];
  };
  function start() { b = p.burned; G.length = 0; for (let i = 0; i < N; i++) { const g = { q: new THREE.Quaternion(), w: rand.range(-1, 1) }; free(g, i % 17 < 6 ? 'O2' : i % 17 < 12 ? 'CO2' : 'H2O'); g.t = rand() * 3; if (g.v) g.x[1] += g.t * g.v[1]; g.in = [rand.range(-1.5, 1.5), rand.range(0.4, 2.7), rand.range(-1, 1)]; g.iv = [rand.gauss() * 0.5, rand.gauss() * 0.5, rand.gauss() * 0.5]; G.push(g); } }
  let b = p.burned, clock = 1, lit = false;
  // Memos follow one molecule until it leaves the middle of the picture, then pick another.
  const hold = {}, seen = (g, k) => g?.kind === k && g.life > 0.3 && g.x[2] > -0.3 && Math.abs(g.x[0]) < 1.7 && g.x[1] > 1.2 && g.x[1] < 2.7;
  const steady = (k) => { if (!G.includes(hold[k]) || !seen(hold[k], k)) hold[k] = G.find((g) => seen(g, k)) || hold[k]; return hold[k] ? hold[k].x : [1, 2.4, 0.3]; };
  s.anchor('log', () => root.visible && [0.5, log.position.y + 0.25 * log.scale.y, 0.5 * log.scale.y]);
  s.anchor('ash', () => root.visible && [0.4, 0.95, 0.4]); s.anchor('scale', () => root.visible && [-1.1, 0.55, 1.78]);
  s.anchor('gas', () => root.visible && steady('CO2')); s.anchor('oxygen', () => root.visible && (p.dome ? [1.2, 2.6, 0.8] : steady('O2'))); s.anchor('dome', () => root.visible && [1.75, 2.9, 0.5]);
  const oneAxis = new THREE.Vector3(0.3, 1, 0.2).normalize(), turn = new THREE.Quaternion();
  start();
  return {
    root, start, burn() { b = 0; s.set('burned', 100); }, reset() { s.set('dome', false); s.set('burned', 0); start(); },
    update(dt, t) {
      b += clamp(p.burned - b, -200 * dt, 14 * dt);
      const f = b / 100; lit = b > 0.5 && f < 0.985;
      const r = Math.sqrt(Math.max(0, 1 - f)); // radius of what is left
      log.scale.set(0.55 + 0.45 * r, Math.max(0.02, r), Math.max(0.02, r)); log.position.y = 0.7 + 0.55 * r; log.visible = f < 0.985;
      char(f); heat.value += ((lit ? clamp(f * 9, 0, 1) : 0) - heat.value) * Math.min(1, dt * 2);
      ash.scale.setScalar(Math.max(0.01, 0.85 * Math.cbrt(f))); ash.visible = f > 0.02;
      flames.forEach((x, i) => { x.position.y = log.position.y + (x.back ? -0.1 : 0.35) * r; if (x.back) x.position.z = -0.1 - 0.42 * r; x.flicker(t + i * 1.7, lit ? (0.5 + 0.5 * r) * clamp(f * 8, 0.35, 1) : 0); });
      gas.begin();
      const used = Math.round(f * 30); // under the dome: 30 oxygen molecules become 30 CO2 and 25 H2O
      G.forEach((g, i) => {
        g.q.premultiply(turn.setFromAxisAngle(oneAxis, g.w * dt * 2)); g.life += dt;
        if (p.dome) {
          for (let c = 0; c < 3; c++) { g.in[c] += g.iv[c] * dt * (lit ? 2 : 1.1); const lo = [-1.65, 1, -1.1][c], hi = [1.65, 3.6, 1.1][c]; if (g.in[c] < lo) { g.in[c] = lo; g.iv[c] = Math.abs(g.iv[c]); } if (g.in[c] > hi) { g.in[c] = hi; g.iv[c] = -Math.abs(g.iv[c]); } }
          const kind = i < 30 ? (i < used ? 'CO2' : 'O2') : i - 30 < Math.round(f * 25) ? 'H2O' : null;
          if (kind) gas.put(kind, g.in[0], g.in[1], g.in[2] , 0.13, g.q);
          return;
        }
        if (!lit) { if (g.v && g.x[1] < 6) { g.x[1] += g.v[1] * dt; gas.put(g.kind, ...g.x, 0.13, g.q); } return; }
        if (g.v) { for (let c = 0; c < 3; c++) g.x[c] += g.v[c] * dt; if (g.x[1] > 5.4) free(g, g.kind); } else { v.set(0, 1.5, 0).sub(v.clone().set(...g.x)); const L = v.length(); v.multiplyScalar(dt * 1.1 / L); g.x[0] += v.x; g.x[1] += v.y; g.x[2] += v.z; if (L < 0.75) free(g, 'O2'); }
        gas.put(g.kind, ...g.x, 0.13 * clamp(g.life * 3, 0, 1), g.q);
      });
      gas.end();
      dome.visible = p.dome;
      const left = 1000 - 990 * f, shown = p.dome ? 1000 + LOG.o2 : left;
      needle.rotation.z = -(shown / 3000) * Math.PI * 2;
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `1,000 g dry wood + ${fmt(LOG.o2 * f, 0)} g oxygen taken from the air`); s.read('b', `${fmt(LOG.co2 * f, 0)} g carbon dioxide + ${fmt(LOG.h2o * f, 0)} g water vapour`);
      s.read('c', f > 0.99 ? `${LOG.ash} g of ash` : `${fmt(left, 0)} g of wood and ash`); s.read('d', p.dome ? `The scale shows ${fmt(shown, 0)} g, unchanged` : `The scale shows ${fmt(shown, 0)} g`);
    },
  };
}

/** A log along x, 0.55 thick, 2.7 long: furrowed bark, year rings on both ends, the stub of a branch. char(f) blackens it, heat.value lets it glow. */
function beechLog(s) {
  const { THREE } = s, T = s.TSL, N = 84, L = 34, P = [], I = [], heat = T.uniform(0);
  for (let i = 0; i <= L; i++) for (let j = 0; j < N; j++) {
    const x = (i / L - 0.5) * 2.7, a = (j / N) * Math.PI * 2, end = Math.max(0, Math.abs(x) - 1.3) * 0.5;
    const r = 0.53 + 0.022 * Math.sin(a * 3 + x * 0.9) + 0.016 * Math.sin(a * 13 + Math.sin(x * 4) * 1.4) + 0.01 * Math.sin(a * 29 + x * 7) + 0.09 * Math.exp(-(((x - 0.5) / 0.2) ** 2) - ((a - 1.5) / 0.3) ** 2) - end;
    P.push(x, Math.sin(a) * r, Math.cos(a) * r); if (i < L) { const k = i * N + j, n = i * N + (j + 1) % N; I.push(k, k + N, n, n, k + N, n + N); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const bark = s.mesh(g, 'bark', { side: 'double' }), stub = s.loft([{ at: [0.5, 0.4, 0.08], r: 0.17 }, { at: [0.6, 0.62, 0.1], r: 0.125 }, { at: [0.72, 0.8, 0.12], r: 0.11 }], 'bark');
  // Embers: the cracks in the charred bark glow and breathe.
  bark.material = bark.material.clone(); { const n = T.abs(T.mx_noise_float(T.positionLocal.mul(T.vec3(3.4, 9, 9)))), wave = T.mx_noise_float(T.positionLocal.mul(1.7).add(T.time.mul(0.35))).mul(0.9).add(0.55); bark.material.emissiveNode = T.color('#ff5a12').mul(T.smoothstep(0.075, 0.0, n)).mul(T.smoothstep(0.35, 1.05, wave)).mul(heat).mul(1.25); }
  stub.material = bark.material;
  const rings = s.paint(256, 256, (ctx) => {
    ctx.fillStyle = '#d9b483'; ctx.fillRect(0, 0, 256, 256); const wob = (a, r) => r * (1 + 0.03 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 7));
    for (let r = 6; r < 128; r += 5.2 + 2.4 * Math.sin(r)) { ctx.beginPath(); for (let k = 0; k <= 90; k++) { const a = (k / 90) * Math.PI * 2, q = wob(a, r); ctx.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } ctx.lineWidth = 1.7; ctx.strokeStyle = 'rgba(126,82,42,.62)'; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(82,50,26,.75)'; for (const [a, r0, r1] of [[0.4, 4, 92], [2.3, 8, 70], [4.4, 3, 104], [5.4, 40, 118]]) { ctx.beginPath(); ctx.lineWidth = 2.4; ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); ctx.lineTo(128 + Math.cos(a + 0.05) * r1, 128 + Math.sin(a + 0.05) * r1); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(128, 128, 122, 0, 7); ctx.lineWidth = 9; ctx.strokeStyle = '#5b4330'; ctx.stroke();
  });
  const faces = [-1, 1].map((k) => { const m = s.textured(new THREE.CircleGeometry(0.535, 48), rings, { rough: 0.85 }); m.position.x = k * 1.335; m.rotation.y = k * Math.PI / 2; return m; }), cut = s.disc(0.108, '#d9b483', { at: [0.722, 0.803, 0.12], rot: [-1.38, 0, 0] }); cut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.55, 0.82, 0.08).normalize()); cut.material = cut.material.clone();
  const BARK = s.tone('bark').clone(), COAL = s.tone('#1d1b1a'), raw = new THREE.Color('#ffffff'), burnt = new THREE.Color('#2a2422');
  return { log: s.group(bark, stub, cut, ...faces), heat, char(f) { bark.material.color.lerpColors(BARK, COAL, clamp(f * 5, 0, 0.92)); for (const m of faces) m.material.color.lerpColors(raw, burnt, clamp(f * 2.5, 0, 0.9)); cut.material.color.copy(s.tone('#d9b483')).lerp(burnt, clamp(f * 4, 0, 0.95)); } };
}

// ---------- 3. baking soda and vinegar ----------

function flask(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4);
  // 1 unit = 5.5 cm. Household vinegar holds 0.83 mol of acetic acid per litre; soda is 84 g per mole.
  const U = 5.5, glass = vessel(s, { kind: 'flask', r: 1.15, h: 2.9, liquid: 'yellow', level: 0.3 }); root.add(glass, table(s, { w: 9.4, d: 4.6, h: 0.16, name: 'planks', legs: 1.9 })); s.add(s.ground(-2.06), undefined, undefined, undefined, root); glass.position.y = 0.005;
  glass.liquid.material.opacity = 0.35;
  // What the kitchen gives: a bottle of vinegar, an open jar of baking soda, the teaspoon.
  const bottle = vessel(s, { kind: 'bottle', r: 0.62, h: 3.5, liquid: 'yellow', level: 0.52 }); bottle.position.set(-2.9, 0.005, -0.95);
  const tag = s.cyl(0.632, 0.95, '#f4ecd8', { open: true, arc: 2.3, at: [0, 1.15, 0], rot: [0, -0.75, 0], r: 0, side: 'double', rough: 0.9 }), band = s.cyl(0.636, 0.2, 'leaf', { open: true, arc: 2.3, at: [0, 1.42, 0], rot: [0, -0.75, 0], r: 0, side: 'double', rough: 0.9 }); bottle.add(tag, band, s.cyl(0.2, 0.34, '#c79a63', { at: [0, 3.55, 0], top: 0.225, tex: 'fabric', rough: 0.95 })); root.add(bottle);
  const jar = s.group(vessel(s, { kind: 'beaker', r: 0.52, h: 1.05, level: 0, ticks: false }), s.lathe([[0.001, 0.03], [0.485, 0.03], [0.495, 0.08], [0.495, 0.6], [0.4, 0.64], [0.2, 0.71], [0.001, 0.74]], 'white', { tex: 'snow', texSize: 0.8 }), s.cyl(0.545, 0.2, 'red', { at: [0.95, 0.1, 0.55], rough: 0.4 }), s.cyl(0.55, 0.03, 'red', { at: [0.95, 0.025, 0.55], rough: 0.4 })); jar.position.set(2.55, 0.005, -0.7); root.add(jar);
  const spoon = s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.3, 0.1, 0.2] }, { ball: [0, 0.085, 0], r: [0.265, 0.1, 0.165], cut: true, melt: 0.015 }, { limb: [[0.26, 0.03, 0], [0.42, 0.075, 0], [0.9, 0.06, 0], [1.35, 0.03, 0]], r: [0.045, 0.034, 0.036, 0.065], flat: [1, 0.45, 1] }], 'steel', { cell: 0.028, melt: 0.05, rough: 0.22 }), s.blob(0.17, 'white', { squash: [1.2, 0.42, 0.75], bump: 0.12, seed: 4, tex: 'snow' })); spoon.children[1].position.y = 0.035; spoon.position.set(1.35, 0.1, 1.35); spoon.rotation.y = -0.25; root.add(spoon);
  const bag = rubber(s, { neck: 0.37, foot: 2.68, from: 3.02 }), skin = { position: new THREE.Vector3() }; root.add(bag.mesh, s.ring(0.385, 0.03, 'red', { at: [0, 2.69, 0], rot: [Math.PI / 2, 0, 0], rough: 0.4 }));
  const powder = s.many('ball', 90, 'white', { r: 0.05 }), bubbles = s.many('ball', 150, 'foam', { r: 0.055, cast: false }), heap = s.blob(0.5, 'white', { squash: [1.3, 0.4, 1.3], bump: 0.1, seed: 2, tex: 'snow' });
  root.add(powder.mesh, bubbles.mesh, heap); heap.position.y = 0.06;
  const gas = atomCrowd(s, root, 150), Q = Array.from({ length: 40 }, () => ({ u: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize(), r: Math.cbrt(rand()), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, 0)), w: rand.range(0.4, 1.2) }));
  const F = Array.from({ length: 90 }, () => ({ x: rand.range(-0.22, 0.22), z: rand.range(-0.22, 0.22), d: rand() * 0.9 })), B = Array.from({ length: 150 }, () => ({ x: 0, y: 9, z: 0, v: 0, k: 1 }));
  let run = -1, made = 0, top = 1, V = 0, clock = 1, lean = 1;
  const radius = () => Math.cbrt((3 * Math.max(V, 0.02) * 1000) / (4 * Math.PI)) / U;
  s.anchor('liquid', () => root.visible && [0.75, top * 0.7, 0.45]); s.anchor('powder', () => root.visible && (run < 0 ? [...bag.at(0.72).slice(0, 2), 0.3] : [0.1, 0.2, 0.4])); s.anchor('balloon', () => root.visible && [radius() * 0.6, bag.middle + radius() * 0.45, radius() * 0.5]);
  const limit = () => Math.min(p.soda / 84.007, (p.vinegar / 1000) * 0.833);
  const start = () => { run = -1; made = 0; V = 0; for (const b of B) b.y = 9; const lv = [0.05, 0.62]; glass.level(lv[0] + (p.vinegar / 200) * (lv[1] - lv[0])); top = glass.top; };
  start();
  return {
    root, start, mix() { start(); run = 0; }, reset() { s.set('soda', 5); s.set('vinegar', 100); start(); },
    update(dt, t) {
      if (run >= 0) run += dt;
      const go = Math.max(0, run - 0.8), rate = run > 0.8 ? (limit() - made) * 0.42 : 0; made += rate * dt;
      // 24 litres of gas per mole at room temperature; up to 0.9 litre per litre of liquid stays dissolved.
      const total = made * 24.05; V = Math.max(0, total - Math.min(total * 0.4, (p.vinegar / 1000) * 0.9));
      const R = radius(), limp = clamp(1 - V * 4, 0, 1);
      lean += ((run < 0 ? 1 : 0) - lean) * Math.min(1, dt * 5); bag.set(R, limp, lean); skin.position.set(0, bag.middle, 0);
      const wide = (y) => clamp(1.12 - (y - 0.08) * 0.43, 0.3, 1.1);
      F.forEach((f, i) => { if (!p.soda || i >= p.soda * 6 + 6) { powder.hide(i); return; } const u = run - 0.35 - f.d; if (u < 0) { const c = bag.at(0.5 + 0.42 * f.d / 0.9), k = 0.75 * lean + 0.35 * (1 - lean); powder.at(i, c[0] + f.x * k, c[1] + ((i % 9) - 4) * 0.018 * lean, f.z * k); return; } const y = 3.05 - u ** 2 * 5; if (y > top) powder.at(i, f.x, y, f.z); else powder.hide(i); }); powder.done();
      const strong = clamp(rate / 0.02, 0, 1.4);
      B.forEach((b, i) => {
        if (b.y > top && rate > 0.0002 && rand() < strong * dt * 7) { const a = rand() * 6.283, r = Math.sqrt(rand()) * 0.95; b.x = Math.cos(a) * r; b.z = Math.sin(a) * r; b.y = 0.1; b.v = rand.range(0.5, 1); b.k = rand.range(0.6, 1.8); }
        if (b.y < top + 0.12) { b.y += b.v * dt * (0.7 + b.y); b.k += dt * 0.5; const r = Math.hypot(b.x, b.z), m = wide(b.y) - 0.08; if (r > m) { b.x *= m / r; b.z *= m / r; } b.x += Math.sin(t * 5 + i) * dt * 0.1; bubbles.at(i, b.x, b.y, b.z, b.k); } else { b.y = 9; bubbles.hide(i); }
      }); bubbles.done();
      const spare = p.soda - made * 84.007; heap.visible = go > 0.2 && spare > 0.3; heap.scale.setScalar(0.45 * Math.cbrt(Math.max(0.01, spare)));
      gas.begin(); const n = Math.round(clamp(V * 14, 0, 40));
      Q.forEach((g, i) => { if (i >= n) return; g.u.applyAxisAngle(new THREE.Vector3(0, 1, 0.3).normalize(), dt * g.w); const r = g.r * Math.max(0.05, R - 0.22); gas.put('CO2', g.u.x * r, skin.position.y + g.u.y * r, g.u.z * r, 0.12, g.q); }); gas.end();
      if ((clock += dt) < 0.12) return; clock = 0;
      const acid = (p.vinegar / 1000) * 0.833 - made;
      s.read('a', `${p.soda} g baking soda + ${p.vinegar} ml vinegar`); s.read('b', `${fmt(V, 1)} litres of gas in the balloon`); s.read('c', run < 0 ? 'Not mixed yet' : limit() - made > 0.002 ? 'Still reacting' : spare > 0.3 ? `${fmt(spare, 0)} g of soda: the acid ran out` : acid > 0.002 ? 'Some acid: the soda ran out' : 'Nothing'); s.read('d', `${fmt(p.soda + p.vinegar * 1.01, 0)} g, balloon included`);
    },
  };
}

/** A party balloon pulled over the neck of a flask. set(R, limp, lean): R radius of the gas, limp 1 = empty, lean 1 = hangs over to the side. at(u): a point on its middle line; .middle: height of its middle. */
function rubber(s, { neck, foot, from }) {
  const { THREE } = s, N = s.low ? 24 : 44, SLEEVE = [[foot, neck], [foot + 0.12, neck + 0.02], [foot + 0.21, neck + 0.075], [foot + 0.29, neck + 0.07], [from, neck]], rows = SLEEVE.length + (s.low ? 14 : 30), I = [];
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; I.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(), P = new Float32Array(rows * N * 3); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
  const mesh = s.mesh(g, 'red', { opacity: 0.62, rough: 0.22, side: 'double' }), line = []; mesh.frustumCulled = false; mesh.castShadow = true; mesh.renderOrder = 4;
  const ring = (i, x, y, a, r, press) => { const c = Math.cos(a), d = Math.sin(a); for (let j = 0; j < N; j++) { const q = (j / N) * Math.PI * 2, u = Math.cos(q) * r, k = (i * N + j) * 3; P[k] = x + u * c; P[k + 1] = y - u * d; P[k + 2] = -Math.sin(q) * r * press; } };
  let was = '';
  const api = {
    mesh, middle: from,
    at(u) { const q = clamp(u, 0, 1) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(q)), f = q - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f, 0]; },
    set(R, limp, lean) {
      const key = `${R.toFixed(3)}|${limp.toFixed(2)}|${lean.toFixed(3)}`; if (key === was) return; was = key; line.length = 0;
      const H = R * (2.15 + 1.5 * limp) + 0.12, fat = R * (1 - 0.12 * limp), n = rows - SLEEVE.length; let x = 0, y = from, last = 0;
      SLEEVE.forEach(([h, r], i) => ring(i, 0, h, 0, r, 1));
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / (n - 0.5)) * Math.PI, u = (1 - Math.cos(a)) / 2, w = Math.min(1, (u * H) / (0.3 + 0.25 * R)), bow = lean * 2.35 * Math.min(1, u * 1.7) ** 1.3, step = u * H - last; last = u * H;
        x += Math.sin(bow) * step; y += Math.cos(bow) * step; line.push([x, y]);
        const body = fat * Math.sin(a) * (1 - 0.16 * (1 - u) ** 2), pipe = neck * (1 - w * w * (3 - 2 * w)) * (1 - 0.35 * lean * w);
        ring(SLEEVE.length + i, x, y, bow, (body ** 4 + pipe ** 4) ** 0.25 * (1 + 0.05 * limp * Math.sin(u * 17)), 1 - 0.25 * limp * u);
      }
      api.middle = api.at(0.5)[1]; g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    },
  };
  api.set(0.3, 1, 1); return api;
}
