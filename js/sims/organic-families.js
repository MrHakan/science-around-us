// One carbon chain, many families. A building kit with exchangeable end groups; a barrel in which sugar turns to alcohol and
// alcohol to acid (growth of yeast and bacteria, integrated day by day); scents built from an alcohol and an acid; and
// straight and bent fat chains that do or do not stack when it gets cold.
import { fmt, clamp, lerp, label, plot } from '../kit.js';
import { ATOM, molecule, table, thermometer, vessel } from '../sim/props.js';

const TAU = Math.PI * 2, sm = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); }, seg = (u, a, b) => sm((u - a) / (b - a));
const walk = (list, x) => { for (let i = 1; i < list.length; i++) if (x <= list[i][0] || i === list.length - 1) { const [a, b] = [list[i - 1], list[i]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); } return 0; };
const SHOW = [{ value: 'kit', label: 'Building kit', view: 'home' }, { value: 'wine', label: 'Wine barrel' }, { value: 'scent', label: 'Scents' }, { value: 'fat', label: 'Butter and oil' }];

// Name, boiling point (°C) and smell, for one to eight carbon atoms.
const FAMILY = {
  none: { name: ['Methane', 'Ethane', 'Propane', 'Butane', 'Pentane', 'Hexane', 'Heptane', 'Octane'], boil: [-161, -89, -42, -1, 36, 69, 98, 126], smell: ['nothing', 'nothing', 'almost nothing', 'faintly of gas', 'petrol', 'petrol', 'petrol', 'petrol'], where: ['natural gas', 'natural gas', 'camping gas', 'cigarette lighters', 'solvents', 'glue', 'petrol', 'petrol'] },
  alcohol: { name: ['Methanol', 'Ethanol', 'Propanol', 'Butanol', 'Pentanol', 'Hexanol', 'Heptanol', 'Octanol'], boil: [65, 78, 97, 118, 138, 157, 176, 195], smell: ['sharp; very poisonous', 'wine, hand gel', 'a doctor’s practice', 'sweet and harsh', 'sharp, makes you cough', 'freshly cut grass', 'oily, a little like herbs', 'orange peel'], where: ['fuel, solvents', 'wine, beer, disinfectant', 'disinfectant', 'paint', 'whisky, in traces', 'cut grass', 'perfume', 'citrus peel'] },
  acid: { name: ['Methanoic acid', 'Ethanoic acid', 'Propanoic acid', 'Butanoic acid', 'Pentanoic acid', 'Hexanoic acid', 'Heptanoic acid', 'Octanoic acid'], boil: [101, 118, 141, 164, 186, 205, 223, 239], smell: ['stinging', 'vinegar', 'sour, like Swiss cheese', 'rancid butter', 'old socks', 'goat', 'rancid', 'faintly of goat and soap'], where: ['ants and nettles', 'vinegar', 'cheese', 'old butter, vomit', 'valerian root', 'goat’s milk', 'old fat', 'coconut fat'] },
  ester: { name: ['Ethyl methanoate', 'Ethyl ethanoate', 'Ethyl propanoate', 'Ethyl butanoate', 'Ethyl pentanoate', 'Ethyl hexanoate', 'Ethyl heptanoate', 'Ethyl octanoate'], boil: [54, 77, 99, 121, 145, 167, 188, 208], smell: ['rum', 'nail polish remover', 'fruity, like rum', 'pineapple', 'apple', 'pineapple and apple skin', 'grape', 'apricot and wine'], where: ['rum', 'nail polish remover', 'fruit', 'pineapple', 'apples', 'fruit and wine', 'grapes, brandy', 'wine'] },
};
const GROUPS = [{ value: 'none', label: 'Hydrogen only' }, { value: 'alcohol', label: 'Alcohol' }, { value: 'acid', label: 'Acid' }, { value: 'ester', label: 'Ester' }];
const KIND = { none: 'Hydrocarbon', alcohol: 'Alcohol', acid: 'Acid', ester: 'Ester' };
// Scents: [name, smell, boiling point, the thing on the table]
const SCENT = {
  acetic: { methyl: ['Methyl acetate', 'glue', 57, 'bottle'], ethyl: ['Ethyl acetate', 'nail polish remover', 77, 'bottle'], isoamyl: ['Isoamyl acetate', 'ripe banana', 142, 'banana'], octyl: ['Octyl acetate', 'orange', 211, 'orange'] },
  butyric: { methyl: ['Methyl butyrate', 'apple', 102, 'apple'], ethyl: ['Ethyl butyrate', 'pineapple', 121, 'pineapple'], isoamyl: ['Isoamyl butyrate', 'pear', 178, 'pear'], octyl: ['Octyl butyrate', 'parsnip', 244, 'parsnip'] },
};
// Fats: share of bent chains; per cent of solid fat by temperature (typical measured values).
const FATS = {
  butter: { name: 'Butter', bent: 0.35, solid: [[-20, 80], [0, 55], [5, 48], [10, 42], [15, 32], [20, 20], [25, 12], [30, 5], [35, 1], [38, 0], [60, 0]] },
  coconut: { name: 'Coconut fat', bent: 0.09, solid: [[-20, 97], [5, 90], [10, 84], [15, 67], [20, 36], [24, 6], [26, 0], [60, 0]] },
  olive: { name: 'Olive oil', bent: 0.85, solid: [[-20, 92], [-12, 70], [-6, 40], [0, 14], [5, 4], [9, 0], [60, 0]] },
};
const HARD = [[-20, 99], [20, 97], [40, 92], [50, 75], [56, 45], [60, 18]]; // fully hydrogenated: every chain straight
export const solidShare = (fat, temp, hydro) => walk(hydro ? HARD : FATS[fat].solid, temp);

// Grape juice, day by day (grams per litre): yeast eats sugar until it is gone or the alcohol gets too strong; with air,
// acetic acid bacteria turn the alcohol into acid.
const DAYS = 90, GLASS = { sugar: 200 };
export function cellar(warm, air) {
  const out = []; let S = GLASS.sugar, X = 0.15, E = 0, A = 0, B = 0.004; const dt = 0.05, k = warm > 42 ? 0 : 2.1 ** ((warm - 25) / 10) * (warm > 34 ? Math.max(0, 1 - (warm - 34) / 8) : 1), kb = warm > 40 ? 0 : 1.9 ** ((warm - 28) / 10);
  for (let i = 0; i <= DAYS / dt; i++) {
    if (i % 10 === 0) out.push([i * dt, S, E, A, X, B]);
    const sat = S / (S + 6), stop = Math.max(0, 1 - (E / 122) ** 3), eat = Math.min(S / dt, 16 * k * X * sat * stop); X += (1.3 * k * X * (1 - X / 4.5) * sat * stop - 0.02 * X * (1 - sat)) * dt; S -= eat * dt; E += 0.47 * eat * dt;
    if (air) { const g = Math.min(1, E / 15); B += 0.34 * kb * B * (1 - B) * g * dt; const r = Math.min(E / dt, 3.6 * kb * B * g * Math.max(0, 1 - A / 118)); E -= r * dt; A += 1.303 * 0.88 * r * dt; }
  }
  return out;
}

// ---------- molecules from a plan ----------

/** Zigzag chain. plan: 'C' carbon, 'O' oxygen, 'K' carbon with a double-bonded oxygen, 'Y' carbon with a side branch. → { atoms, bonds, tail, end } */
function build(plan) {
  const atoms = [], bonds = [], at = [], put = (el, x, y, z) => atoms.push([el, x, y, z]) - 1;
  [...plan].forEach((c, i) => { const s = i % 2 ? 1 : -1; at.push([(i - (plan.length - 1) / 2) * 1.27, s * 0.42, s]); put(c === 'O' ? 'O' : 'C', at[i][0], at[i][1], 0); if (i) bonds.push([i - 1, i]); });
  [...plan].forEach((c, i) => {
    const [x, y, s] = at[i], first = i === 0, last = i === plan.length - 1, H = (dx, dy, dz) => bonds.push([i, put('H', x + dx, y + dy, dz)]);
    if (c === 'O') { if (last) H(0.86, -s * 0.42, 0); return; }
    if (c === 'K') { bonds.push([i, put('O', x, y + s * 1.22, 0), 2]); if (first) H(-0.95, -s * 0.5, 0); if (last) H(0.95, -s * 0.5, 0); return; }
    if (c === 'Y') { const j = put('C', x, y + s * 0.82, 1.28); bonds.push([i, j]); H(0, s * 0.56, -0.92); for (const [a, b, d] of [[0.9, 0.22, 0.58], [-0.9, 0.22, 0.58], [0, -0.7, 0.83]]) bonds.push([j, put('H', x + a, y + s * (0.82 + b), 1.28 + d)]); return; }
    H(0, s * 0.56, 0.92); H(0, s * 0.56, -0.92); if (first) H(-0.92, -s * 0.54, 0); if (last) H(0.92, -s * 0.54, 0);
  });
  return { atoms, bonds, wide: plan.length * 1.27 };
}
const planOf = (n, group) => (group === 'none' ? 'C'.repeat(n) : group === 'alcohol' ? 'C'.repeat(n) + 'O' : 'C'.repeat(n - 1) + 'K' + (group === 'acid' ? 'O' : 'OCC'));

/** The two fatty acids: 16 carbons in a straight line, or 18 with a double bond that bends the chain in the middle. */
function fatty(bend) {
  const m = build(bend ? 'C'.repeat(17) + 'KO' : 'C'.repeat(15) + 'KO'); if (!bend) return m;
  const [a, b] = [8, 9], cx = (m.atoms[a][1] + m.atoms[b][1]) / 2, cy = (m.atoms[a][2] + m.atoms[b][2]) / 2, c = Math.cos(-0.78), n = Math.sin(-0.78), gone = new Set();
  for (const i of [a, b]) { const [h1, h2] = m.bonds.filter(([u, v]) => u === i && m.atoms[v][0] === 'H').map((q) => q[1]); gone.add(h2); m.atoms[h1] = ['H', m.atoms[i][1], m.atoms[i][2] + Math.sign(m.atoms[i][2]) * 1.08, 0]; }
  m.atoms.forEach((q) => { if (q[1] > cx) { const x = q[1] - cx, y = q[2] - cy; q[1] = cx + x * c - y * n; q[2] = cy + x * n + y * c; } }); m.bonds.find(([u, v]) => u === a && v === b)[2] = 2;
  const map = []; const atoms = m.atoms.filter((q, i) => { if (gone.has(i)) return false; map[i] = map.count = (map.count ?? -1) + 1; return true; }), mx = atoms.reduce((u, q) => u + q[1], 0) / atoms.length, my = atoms.reduce((u, q) => u + q[2], 0) / atoms.length; atoms.forEach((q) => { q[1] -= mx; q[2] -= my; });
  return { atoms, bonds: m.bonds.filter(([, v]) => !gone.has(v)).map(([u, v, d]) => [map[u], map[v], d]) };
}

export default {
  id: 'organic-families',
  label: 'A large ball-and-stick molecule: a chain of dark carbon atoms with a group of other atoms at its end',
  shadow: 8,
  views: {
    home: { from: [0.8, 4.3, 13.4], at: [0, 2.45, 0] },
    group: { from: [1.4, 4.4, 11], at: [0.1, 3.35, 0] },
    wine: { from: [1, 4.4, 14.6], at: [0.2, 2.35, 0] },
    barrel: { from: [-0.6, 3.2, 8.6], at: [-1.1, 1.95, 0] },
    germs: { from: [4, 4.3, 8.6], at: [3.85, 3.75, 0] },
    scent: { from: [0.6, 4.9, 13.6], at: [0, 2.35, 0] },
    build: { from: [0, 4.3, 9.4], at: [0, 3.95, 0] },
    fruit: { from: [-1.6, 3.4, 8.4], at: [-0.7, 1.3, 0] },
    fat: { from: [0.8, 4.4, 14], at: [0.1, 2.35, 0] },
    chains: { from: [2.7, 3.4, 8.8], at: [2.5, 2.95, 0] },
    twins: { from: [-2.6, 4.6, 8.4], at: [-2.7, 4.1, 0] },
    dish: { from: [-2.4, 2.8, 8], at: [-2.6, 1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'kit', options: SHOW },
    chain: { label: 'Carbon atoms in the chain', min: 1, max: 8, step: 1, value: 2, when: (p) => p.mode === 'kit' },
    group: { label: 'Group at the end', value: 'alcohol', options: GROUPS, when: (p) => p.mode === 'kit' },
    day: { label: 'Days in the barrel', min: 0, max: DAYS, step: 0.5, value: 4, digits: 0, when: (p) => p.mode === 'wine' },
    air: { label: 'Leave the hole open', value: false, when: (p) => p.mode === 'wine' },
    warm: { label: 'Temperature of the cellar', min: 5, max: 45, step: 1, value: 25, unit: '°C', when: (p) => p.mode === 'wine' },
    alcohol: { label: 'Alcohol', value: 'isoamyl', options: [{ value: 'methyl', label: 'Methanol' }, { value: 'ethyl', label: 'Ethanol' }, { value: 'isoamyl', label: 'Isoamyl alcohol' }, { value: 'octyl', label: 'Octanol' }], when: (p) => p.mode === 'scent' },
    acid: { label: 'Acid', value: 'acetic', options: [{ value: 'acetic', label: 'Acetic (vinegar)' }, { value: 'butyric', label: 'Butyric (old butter)' }], when: (p) => p.mode === 'scent' },
    fat: { label: 'Fat', value: 'butter', options: Object.entries(FATS).map(([value, f]) => ({ value, label: f.name })), when: (p) => p.mode === 'fat' },
    temp: { label: 'Temperature', min: -20, max: 60, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'fat' },
    hydro: { label: 'Add hydrogen (straighten the chains)', value: false, when: (p) => p.mode === 'fat' },
  },
  actions: { join: { label: 'Join them', primary: true } },
  readouts: { a: { kit: 'Molecule', wine: 'In the barrel', scent: 'Molecule', fat: 'Fat' }, b: { kit: 'Smell', wine: 'Sugar', scent: 'Smell', fat: 'Chains' }, c: { kit: 'Boils at', wine: 'Alcohol and acid', scent: 'Boils at', fat: 'Solid part' }, d: { kit: 'Found in', wine: 'Gas set free', scent: 'Recipe', fat: 'It is' } },
  notes: {
    tailAt: { title: 'The chain', text: 'Dark balls are carbon, white ones hydrogen. This part is the same in petrol, wine and butter.' },
    groupAt: { title: 'The group', text: 'A few other atoms at the end. They decide what the molecule is like: its smell, its taste, whether it mixes with water.' },
    juice: { title: 'In the barrel', text: 'The front is cut away. Purple is sweet juice; it turns red as the sugar disappears.' },
    germ: { title: 'At work', text: 'Too small to see. Yeast cells are about a hundredth of a millimetre long, the bacteria ten times smaller.' },
    esterAt: { title: 'An ester', text: 'What you get when an alcohol and an acid join. A water molecule is left over.' },
    fruitAt: { title: 'This is what it smells like', text: 'Real fruit gives off dozens of different molecules. One or two of them often set the tone.' },
    crowd: { title: 'Fat, enlarged', text: 'Each rod is one fatty acid chain. In real fat, three of them hang together on a short bridge.' },
    foodAt: { title: 'On the table', text: 'Watch how it changes with the temperature.' },
  },
  anchors: ['bondAt', 'bung', 'film', 'alcoholAt', 'acidAt', 'waterAt', 'straight', 'bent', 'glasses'],
  chart: { height: 136, label: 'Boiling points of the families, contents of the barrel over time, or share of solid fat against temperature' },

  build(s) {
    const { p } = s, scenes = { kit: kit(s), wine: barrel(s), scent: scents(s), fat: fats(s) };
    const redo = (k, f) => () => scenes[k][f]();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, chain: redo('kit', 'make'), group: redo('kit', 'make'), air: redo('wine', 'brew'), warm: redo('wine', 'brew'), alcohol: redo('scent', 'pick'), acid: redo('scent', 'pick'), fat: redo('fat', 'pick'), hydro: redo('fat', 'pick') },
      act: { join() { s.set('mode', 'scent'); scenes.scent.join(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

function dots(s, parent, n, opts) {
  const m = s.many('ball', n, 'white', { r: 1, seg: 4, rough: 0.45, ...opts }), was = [], tones = {}; parent.add(m.mesh); let k = 0;
  return {
    begin() { k = 0; },
    put(x, y, z, r, name) { if (k >= n || r <= 0.002) return; m.at(k, x, y, z, r); if (was[k] !== name) { was[k] = name; m.tint(k, tones[name] ??= s.tone(name)); } k++; },
    end() { m.show(k); m.done(); },
  };
}
/** Magnifying glass over a point of the scene: draw inside the returned group. */
function lens(s, root, at, r, from) {
  const g = s.group(); g.position.set(...at); root.add(g);
  g.add(s.disc(r, s.c.dark ? '#2d4149' : '#e2ecec', { rot: [0, 0, 0], at: [0, 0, -0.42], plain: true }), s.ring(r + 0.03, 0.06, 'gold', { cast: false }));
  const d = [from[0] - at[0], from[1] - at[1]], len = Math.hypot(...d), a = Math.atan2(d[1], d[0]), b = Math.acos(clamp(r / len, 0, 1));
  for (const k of [-1, 1]) g.add(s.tube([[Math.cos(a + k * b) * r, Math.sin(a + k * b) * r, 0], [d[0], d[1], from[2] - at[2]]], 0.012, 'gold', { cast: false, seg: 2 }));
  g.r = r; g.fade = (x, y) => sm((r - 0.12 - Math.hypot(x, y)) / 0.16);
  return g;
}
/** A place whose molecule can be exchanged; old shapes are thrown away. */
function slot(s, parent) { const g = s.group(); parent.add(g); g.show = (spec, size, opts) => { for (const c of [...g.children]) { c.traverse((o) => { o.geometry?.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); g.remove(c); } if (spec) g.add(g.mol = molecule(s, spec, { size, ...opts })); return g.mol; }; return g; }
const bench = (s, root) => { root.add(table(s, { w: 12.6, d: 5, h: 0.18, y: 0, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root); };

// ---------- 1. the building kit ----------

function kit(s) {
  const { p, THREE } = s, root = s.add(s.group()); bench(s, root);
  const Y0 = 3.25, main = slot(s, root), mate = slot(s, root), Z = 0.3, V = new THREE.Vector3();
  // Museum stand: a rod on a turned foot, under the carbon atom nearest to the middle.
  const foot = s.group(s.lathe([[0.001, 0], [0.75, 0], [0.78, 0.05], [0.72, 0.12], [0.3, 0.17], [0.1, 0.24], [0.05, 0.34]], 'darkwood', { side: undefined }), s.cyl(0.075, 0.06, 'gold', { at: [0, 0.34, 0] })), rod = s.cyl(0.035, 1, 'gold', { seg: 14 }); foot.position.z = rod.position.z = Z; root.add(foot, rod);
  // Boiling point: thermometer, and a sample at room temperature.
  const glass = thermometer(s, { h: 3 }); glass.position.set(-5.1, 0, 0.2); root.add(glass); const tag = s.label('', () => root.visible && [-4.85, 0.4 + 2.35 * mark, 0.25], { side: 'right' }), room = s.label('room: 20 °C', () => root.visible && [-4.85, 0.4 + 2.35 * scale(20), 0.25], { side: 'right', plain: true });
  const jar = vessel(s, { kind: 'flask', r: 0.72, h: 1.7, level: 0.42, liquid: 'ice' }); jar.position.set(4.9, 0, 0.2); root.add(jar); const mist = s.many('ball', 40, 'white', { r: 0.05, seg: 2, cast: false, opacity: 0.85 }), M = Array.from({ length: 40 }, (_, i) => [i / 40, (i * 2.4) % TAU, 0.3 + ((i * 7) % 10) / 14]); root.add(mist.mesh); const state = s.label('', () => root.visible && [4.9, 1.75, 0.2], { side: 'top' });
  const pull = s.many('ball', 14, 'blue', { r: 0.045, seg: 2, cast: false, glow: 0.2 }); root.add(pull.mesh);
  const scale = (c) => clamp((c + 170) / 420, 0, 1); let mark = 0.5, goal = 0.5, links = [], size = 0.5, spec = null, clock = 1, groupPos = [1, Y0, 0.3], tailPos = [-1, Y0, 0.3];
  s.anchor('tailAt', () => root.visible && tailPos); s.anchor('groupAt', () => root.visible && groupPos); s.anchor('bondAt', () => root.visible && links.length && [links[0][0][0], links[0][0][1] + 0.35, 0.6]);
  const api = {
    root,
    make() {
      const n = p.chain, g = p.group; spec = build(planOf(n, g)); const two = g === 'alcohol' || g === 'acid', A = spec.atoms, isH = (k) => spec.bonds.some(([a, b]) => b === k && A[a][0] === 'O'), oh = A.findIndex(([el], k) => el === 'H' && isH(k)), O = A.findIndex(([el]) => el === 'O'), D = A.findIndex(([el], k) => el === 'O' && spec.bonds.some(([, b, d]) => b === k && d));
      // A second molecule: turned so that its group meets the first one, or merely lying next to it.
      size = Math.min(0.82, (two ? 8.4 : 6.6) / (two ? spec.wide * 2 + 1 : spec.wide + 1.2)); main.show(spec, size); mate.show(spec, size); mate.rotation.set(0, 0, 0); let to;
      const own = (k) => [A[k][1] * size, A[k][2] * size, A[k][3] * size], other = (k) => V.set(...own(k)).applyEuler(mate.rotation).add(mate.position).toArray();
      if (g === 'acid') { mate.rotation.z = Math.PI; const [ax, ay] = own(D), [bx, by] = own(oh); to = [Math.max(ax, bx) + Math.min(ax, bx) + 1.8 * size, ay + by, 0]; } else if (g === 'alcohol') { const [hx, hy] = own(oh), way = Math.sign(own(O)[1]) || 1; mate.rotation.z = way * 2.62; V.set(...own(O)).applyEuler(mate.rotation); to = [hx + 1.75 * size - V.x, hy - way * 0.7 * size - V.y, -V.z]; } else to = [0.45, -1.75 * Math.min(size, 0.62) - 0.35, -0.9];
      mate.position.set(...to); links = g === 'acid' ? [[own(D), other(oh)], [own(oh), other(D)]] : g === 'alcohol' ? [[own(oh), other(O)]] : [];
      const dx = two ? -to[0] / 2 : 0, move = (q) => { q[0] += dx; q[1] += Y0; q[2] += Z; return q; }; for (const l of links) l.forEach(move); main.position.set(dx, Y0, Z); mate.position.x += dx; mate.position.y += Y0; mate.position.z += Z;
      const k = O < 0 ? planOf(n, g).length - 1 : O; groupPos = move(own(k)); groupPos[2] += 0.32 * size; tailPos = move(own(0)); tailPos[2] += 0.34 * size;
      let mid = 0; for (let i = 0; i < planOf(n, g).length; i++) if (Math.abs(A[i][1]) < Math.abs(A[mid][1]) || (Math.abs(A[i][1]) === Math.abs(A[mid][1]) && A[i][2] < A[mid][2])) mid = i; const [rx, ry] = own(mid); foot.position.x = rod.position.x = rx + dx; rod.scale.y = Y0 + ry - 0.36; rod.position.y = 0.36 + rod.scale.y / 2;
      mate.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.5; m.castShadow = false; } });
      const c = FAMILY[g].boil[n - 1], sm8 = FAMILY[g].smell[n - 1]; goal = scale(c); tag.set(`boils at ${fmt(c)} °C`); jar.level(c < 20 ? 0.001 : 0.42); state.set(c < 20 ? 'a gas in your room' : 'a liquid in your room');
      s.read('a', `${FAMILY[g].name[n - 1]} (${KIND[g].toLowerCase()})`); s.read('b', `${sm8[0].toUpperCase()}${sm8.slice(1)}`); s.read('c', `${fmt(c)} °C`); s.read('d', `${FAMILY[g].where[n - 1][0].toUpperCase()}${FAMILY[g].where[n - 1].slice(1)}`);
    },
    update(dt, t) {
      mark += (goal - mark) * Math.min(1, dt * 3); glass.set(mark * 0.985); const boil = FAMILY[p.group].boil[p.chain - 1], gasIn = boil < 20;
      let k = 0; const n = 7; for (const [a, b] of links) for (let i = 1; i < n; i++) { const u = i / n; pull.at(k++, lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), 1 + 0.3 * Math.sin(t * 4 - i)); } pull.show(k); pull.done();
      M.forEach(([u, a, r], i) => { const v = (u + t * (gasIn ? 0.12 : 0.05)) % 1, on = gasIn || (i % 4 === 0 && boil < 130), y = gasIn ? 0.1 + v * 1.35 : 0.75 + v * 0.8, w = y < 1.15 ? lerp(0.6, 0.2, clamp((y - 0.1) / 1.05, 0, 1)) : 0.18; if (on) mist.at(i, 4.9 + Math.cos(a + t * 0.6) * w * r * 1.2, y, 0.2 + Math.sin(a + t * 0.6) * w * r * 1.2, Math.min(1, v * 6, (1 - v) * 6)); else mist.hide(i); }); mist.done(); if ((clock += dt) > 1) clock = 0;
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 150, h: h - 38, xmin: 1, xmax: 8, ymin: -170, ymax: 250, grid: 3, c, xlabel: '8 carbon atoms', series: [{ data: [[1, 20], [8, 20]], color: c.muted, width: 1.2, dash: [4, 5] }, ...Object.entries(FAMILY).map(([k, f]) => ({ data: f.boil.map((v, i) => [i + 1, v]), color: { none: c.muted, alcohol: c.physics, acid: c.hot, ester: c.good }[k], width: k === p.group ? 3.2 : 1.5 }))] });
      label(ctx, 'boils at', 52, my(250) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '250 °C', 52, my(250) + 21, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'room', 52, my(20) + 4, { color: c.muted, size: 11, align: 'right' });
      let last = 0; for (const [k, col] of [['acid', c.hot], ['ester', c.good], ['alcohol', c.physics], ['none', c.muted]].sort((a, b) => FAMILY[b[0]].boil[7] - FAMILY[a[0]].boil[7])) { const y = Math.max(my(FAMILY[k].boil[7]) + 4, last + 13); last = y; label(ctx, k === 'none' ? 'hydrogen only' : k, mx(8) + 8, y, { color: col, size: 11.5, weight: k === p.group ? 700 : 500 }); }
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.chain), my(FAMILY[p.group].boil[p.chain - 1]), 5.5, 0, 7); ctx.fill();
    },
  };
  return api;
}

// ---------- 2. juice, wine, vinegar ----------

function barrel(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(15), L = 4.5, CY = 1.95, BX = -1.15, belly = (u) => 1.12 + 0.3 * (1 - (2 * u - 1) ** 2);
  // A corner of the cellar.
  root.add(s.box(12.6, 0.2, 6, 'rock', { at: [0, -0.1, 0], r: 0.02 })); s.add(s.ground(-0.2), undefined, undefined, undefined, root);
  const wall = [[-6.3, 0], [6.3, 0], [6.3, 2.6]]; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; wall.push([Math.cos(a) * 6.3, 2.6 + Math.sin(a) * 2.7]); } wall.push([-6.3, 2.6]); root.add(s.extrude(wall, 0.3, s.c.dark ? '#8d7a63' : '#d3bd9d', { tex: 'bricks', at: [0, 0, -2.7] }));
  const rim = []; for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI; rim.push([Math.cos(a) * 6.3, 2.6 + Math.sin(a) * 2.7, -2.5]); } root.add(s.tube(rim, 0.16, 'stone', { tex: 'stone', seg: 60 }));
  // The barrel, front half cut away: staves with narrow gaps, iron hoops, heads.
  const cask = s.group(); cask.position.set(BX, CY, 0); root.add(cask); const ST = 13;
  for (let k = 0; k < ST; k++) { const a0 = Math.PI + (k / ST) * Math.PI + 0.012, a1 = Math.PI + ((k + 1) / ST) * Math.PI - 0.012, P = [], I = [], NX = 22, ring = [[a0, 0], [(a0 + a1) / 2, 0], [a1, 0], [a1, 0.11], [(a0 + a1) / 2, 0.11], [a0, 0.11]]; for (let i = 0; i <= NX; i++) for (const [a, d] of ring) { const r = belly(i / NX) - 0.11 + d; P.push((i / NX - 0.5) * L, Math.cos(a) * r, Math.sin(a) * r); } for (let i = 0; i < NX; i++) for (let j = 0; j < 6; j++) { const a = i * 6 + j, b = i * 6 + ((j + 1) % 6); I.push(a, a + 6, b, b, a + 6, b + 6); } I.push(0, 1, 5, 1, 4, 5, 1, 2, 4, 2, 3, 4); const q = NX * 6; I.push(q, q + 5, q + 1, q + 1, q + 5, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 3); let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); cask.add(s.mesh(g, k % 3 === 1 ? 'darkwood' : 'wood', { side: 'double' })); }
  for (const u of [0.03, 0.16, 0.34, 0.66, 0.84, 0.97]) cask.add(s.ring(belly(u) + 0.015, 0.035, 'iron', { arc: Math.PI, rot: [0, Math.PI / 2, 0], at: [(u - 0.5) * L, 0, 0], seg: 40 })), cask.children.at(-1).scale.set(1, 1, 2.4); cask.children.filter((m) => m.geometry.type === 'TorusGeometry').forEach((m) => { m.rotation.set(0, -Math.PI / 2, Math.PI / 2, 'YXZ'); });
  for (const x of [-1, 1]) { const half = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.5 + i / 24); half.push([Math.cos(a) * 1.04, Math.sin(a) * 1.04]); } cask.add(s.extrude(half, 0.08, 'wood', { rot: [0, -Math.PI / 2, 0], at: [x * (L / 2 - 0.16), 0, 0] })); }
  for (const x of [-1.35, 1.35]) root.add(s.extrude([[-1.15, 0], [1.15, 0], [1.05, 0.62], [0.7, 0.72], [0.35, 0.62], [0, 0.56], [-0.35, 0.62], [-0.7, 0.72], [-1.05, 0.62]], 0.3, 'darkwood', { bevel: 0.015, rot: [0, Math.PI / 2, 0], at: [BX + x, 0, -0.25] }));
  // Its contents: the cut face and the surface.
  const TOP = 0.92, face = []; for (let i = 0; i <= 30; i++) { const u = 0.045 + 0.91 * (i / 30); face.push([(u - 0.5) * L, -(belly(u) - 0.12)]); } face.push([face.at(-1)[0], TOP], [face[0][0], TOP]);
  const wet = s.extrude(face, 0.03, 'violet', { opacity: 0.94, rough: 0.12, at: [0, 0, -0.03] }); wet.material = wet.material.clone(); const lid = new THREE.Shape(); const lp = []; for (let i = 0; i <= 30; i++) { const u = 0.045 + 0.91 * (i / 30), r = belly(u) - 0.12; lp.push([(u - 0.5) * L, Math.sqrt(Math.max(0, r * r - TOP * TOP))]); } lid.moveTo(lp[0][0], 0); lp.forEach(([x, y]) => lid.lineTo(x, y)); lid.lineTo(lp.at(-1)[0], 0); const surf = s.mesh(new THREE.ShapeGeometry(lid), 'violet', { rot: [-Math.PI / 2, 0, 0], at: [0, TOP, 0], rough: 0.1, cast: false, side: 'double' }); surf.material = wet.material; cask.add(wet, surf);
  const skin = s.mesh(new THREE.ShapeGeometry(lid), '#e9d9b0', { rot: [-Math.PI / 2, 0, 0], at: [0, TOP + 0.015, 0], opacity: 0.9, rough: 0.7, side: 'double', cast: false }); skin.material = skin.material.clone(); const band = s.box(L * 0.88, 0.05, 0.02, '#e9d9b0', { at: [0, TOP, 0.01], rough: 0.7, r: 0 }); cask.add(skin, band);
  const lees = s.many('ball', 150, '#e8d9b5', { r: 0.05, seg: 1, cast: false }), LE = Array.from({ length: 150 }, () => { const u = rand.range(0.07, 0.93); return [(u - 0.5) * L, -(belly(u) - 0.15) + rand() ** 2 * 0.22, rand.range(0, 0.03), rand.range(0.5, 1)]; }); cask.add(lees.mesh);
  // Bung with a water lock; next to it when the hole is open.
  const bung = s.group(s.cyl(0.16, 0.26, 'darkwood', { top: 0.2, at: [0, 0.08, 0] }), s.tube([[0, 0.2, 0], [0, 0.75, 0], [0.12, 0.9, 0], [0.24, 0.75, 0], [0.24, 0.42, 0], [0.36, 0.3, 0], [0.48, 0.42, 0], [0.48, 0.95, 0]], 0.05, 'glass', { opacity: 0.45, cast: false, seg: 60 }), s.ball(0.13, 'glass', { opacity: 0.4, at: [0.48, 0.62, 0], cast: false }), s.ball(0.13, 'glass', { opacity: 0.4, at: [0.24, 0.6, 0], cast: false }), s.tube([[0.24, 0.55, 0], [0.24, 0.42, 0], [0.36, 0.31, 0], [0.48, 0.42, 0], [0.48, 0.6, 0]], 0.034, 'water', { seg: 30 })); root.add(bung);
  const gasUp = s.many('ball', 26, 'white', { r: 0.045, seg: 2, cast: false, opacity: 0.8 }), fizz = s.many('ball', 90, 'white', { r: 0.035, seg: 2, cast: false }), FI = Array.from({ length: 90 }, (_, i) => [rand.range(-0.86, 0.86) * L / 2, rand(), rand.range(0.7, 1.4), rand() * 6, i / 90]); root.add(gasUp.mesh); cask.add(fizz.mesh);
  const airIn = s.arrow('cold', { r: 0.05 }); root.add(airIn);
  // Three glasses on an upright small cask: the three stages. Grapes beside them.
  const shelf = s.group(s.lathe([[0.001, 0], [0.62, 0], [0.75, 0.45], [0.75, 0.6], [0.62, 1.05], [0.001, 1.05]], 'wood', { side: undefined }), ...[0.1, 0.3, 0.75, 0.95].map((y) => s.ring(0.62 + 0.14 * (1 - ((y - 0.52) / 0.52) ** 2), 0.03, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, y, 0] }))); shelf.position.set(3.2, 0, 0.6); root.add(shelf); const board = s.box(3.5, 0.1, 0.95, 'planks', { at: [3.9, 1.1, 0.7] }); root.add(board, s.cyl(0.07, 1.05, 'wood', { at: [5.4, 0.52, 0.4] }), s.cyl(0.07, 1.05, 'wood', { at: [5.4, 0.52, 1.0] }));
  const cups = [['juice', '#8d5aa8'], ['wine', '#8c1f34'], ['vinegar', '#b8573f']].map(([n, col], i) => { const g = vessel(s, { kind: 'glass', r: 0.3, h: 0.72, liquid: col, level: 0.62 }); g.position.set(2.75 + i * 1.05, 1.15, 0.75); root.add(g); const l = s.label(n, () => root.visible && [2.75 + i * 1.05, 1.15, 1.15], { side: 'bottom' }); return { g, l }; });
  const grape = s.many('ball', 46, '#5b3a7e', { r: 0.12, rough: 0.35 }); root.add(grape.mesh); for (let i = 0; i < 46; i++) { const u = i / 46, a = i * 2.4, r = 0.36 * (1 - u * 0.8) * Math.sqrt(((i * 7) % 11) / 11 + 0.2); grape.at(i, 1.85 + u * -0.85, 0.12 + Math.abs(Math.sin(a)) * r * 0.75, 1.75 + Math.cos(a) * r, 0.9 + ((i * 3) % 5) * 0.05).tint(i, i % 3 ? '#5b3a7e' : '#71508f'); } grape.done(); root.add(s.tube([[1.75, 0.3, 1.75], [2.1, 0.35, 1.8], [2.35, 0.2, 1.9]], 0.03, 'bark'));
  // Enlarged: a yeast cell, or a bacterium in the skin on the surface.
  const C = lens(s, root, [4.0, 4.05, 0.2], 1.62, [BX + 1.75, CY + 0.6, 0.05]), d = dots(s, C, 90, { cast: false }), yeast = s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.56, 0.45, 0.42] }, { ball: [0.56, 0.3, 0.02], r: [0.25, 0.21, 0.21], melt: 0.1 }], '#ecd9a6', { cell: 0.04, melt: 0.08, rough: 0.5 }), s.ball(0.16, '#cda85f', { at: [-0.16, 0.05, 0.34] })), rod = s.group(s.capsule(0.27, 0.8, 'teal', { rot: [0, 0, Math.PI / 2] }), s.capsule(0.2, 0.55, 'teal', { rot: [0, 0, Math.PI / 2 + 0.3], at: [-0.85, -0.55, -0.12] }), s.capsule(0.2, 0.5, 'teal', { rot: [0, 0, Math.PI / 2 - 0.25], at: [0.85, -0.5, -0.12] })); C.add(yeast, rod);
  const what = s.label('', () => root.visible && [4.0, 2.85, 0.6], { side: 'center' });
  s.anchor('juice', () => root.visible && [BX - 1.2, CY - 0.3, 0.05]); s.anchor('germ', () => root.visible && [4.0, 4.05, 0.7]); s.anchor('bung', () => root.visible && [bung.position.x + 0.36, bung.position.y + 0.6, bung.position.z + 0.1]); s.anchor('film', () => root.visible && [BX - 0.8, CY + TOP + 0.02, 0.04]); s.anchor('glasses', () => root.visible && [2.75 + stage * 1.05, 1.5, 1.05]);
  const col = new THREE.Color(), JU = s.tone('#7d4a9c'), WI = s.tone('#84182f'), VI = s.tone('#a8472f'); let line = cellar(25, false), up = 0, stage = 0, clock = 1, turn = 0; const now = () => line[clamp(Math.round(p.day * 2), 0, line.length - 1)], VOL = 7.89;
  // One sugar: a ring of six; two alcohols: C C O; carbon dioxide: O C O; acid: C C O O.
  const sugar = (x, y, z, k) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; d.put(x + Math.cos(a) * 0.13 * k, y + Math.sin(a) * 0.13 * k, z, (i ? 0.075 : 0.07) * k, i ? ATOM.C[0] : ATOM.O[0]); if (i > 1) d.put(x + Math.cos(a) * 0.24 * k, y + Math.sin(a) * 0.24 * k, z, 0.055 * k, ATOM.O[0]); } }, drink = (x, y, z, k) => { d.put(x - 0.13 * k, y, z, 0.075 * k, ATOM.C[0]); d.put(x, y + 0.06 * k, z, 0.075 * k, ATOM.C[0]); d.put(x + 0.13 * k, y, z, 0.07 * k, ATOM.O[0]); }, sour = (x, y, z, k) => { d.put(x - 0.13 * k, y, z, 0.075 * k, ATOM.C[0]); d.put(x, y + 0.03 * k, z, 0.075 * k, ATOM.C[0]); d.put(x + 0.11 * k, y - 0.06 * k, z, 0.07 * k, ATOM.O[0]); d.put(x + 0.05 * k, y + 0.15 * k, z, 0.07 * k, ATOM.O[0]); }, puff = (x, y, z, k) => { d.put(x, y, z, 0.075 * k, ATOM.C[0]); d.put(x - 0.13 * k, y, z, 0.07 * k, ATOM.O[0]); d.put(x + 0.13 * k, y, z, 0.07 * k, ATOM.O[0]); };
  const api = {
    root, brew() { line = cellar(p.warm, p.air); },
    update(dt, t) {
      const [, S, E, A, X] = now(), [, S2, , A2] = line[clamp(Math.round(p.day * 2) + 1, 0, line.length - 1)], rate = clamp((S - S2) / 14, 0, 1), sourRate = clamp((A2 - A) / 2.4, 0, 1), young = clamp(S / GLASS.sugar, 0, 1), vin = clamp(A / 60, 0, 1); stage = vin > 0.35 ? 2 : young < 0.1 ? 1 : 0;
      col.copy(WI).lerp(JU, young).lerp(VI, vin * 0.8); wet.material.color.copy(col); const film = p.air ? clamp(now()[5] * 1.5, 0, 1) : 0; skin.material.opacity = film * 0.92; skin.visible = band.visible = film > 0.04; band.scale.y = film;
      up += ((p.air ? 1 : 0) - up) * Math.min(1, dt * 3); bung.position.set(BX + up * 1.25, CY + 1.42 + Math.sin(up * Math.PI) * 0.5 - up * 0.06, -0.1); bung.rotation.z = up * -0.35;
      LE.forEach(([x, y, z, k], i) => { if (i / 150 < X / 4.6) lees.at(i, x, y, z, k); else lees.hide(i); }); lees.done();
      FI.forEach(([x, u, v, a, r], i) => { if (r > rate * 1.05) { fizz.hide(i); return; } const w = (u + t * 0.35 * v) % 1, y0 = -(belly(x / L + 0.5) - 0.2); fizz.at(i, x + Math.sin(w * 14 + a) * 0.04, lerp(y0, TOP, w), 0.03, 0.6 + w * 0.7); }); fizz.done();
      for (let i = 0; i < 26; i++) { const w = (t * 0.35 + i / 26) % 1, on = i / 26 < rate; if (!on) { gasUp.hide(i); continue; } const o = p.air ? [BX, CY + 1.45 + w * 1.4, -0.1] : [bung.position.x + 0.48, bung.position.y + 0.95 + w * 1.1, -0.1]; gasUp.at(i, o[0] + Math.sin(i * 5 + w * 6) * 0.1 * w, o[1], o[2], (1 - w) * 1.3); } gasUp.done();
      if (p.air) { const v = (t * 0.6) % 1; airIn.set([BX - 0.75, CY + 2.45 - v * 0.2, 0], [BX - 0.08, CY + 1.62 - v * 0.1, 0]); } else airIn.visible = false;
      cups.forEach((c, i) => { c.g.position.y = 1.15 + (i === stage ? 0.05 + 0.03 * Math.sin(t * 2.4) : 0); });
      // In the lens.
      const acidic = p.air && (sourRate > 0.02 || A > 5) && S < 40; yeast.visible = !acidic; rod.visible = acidic; const v = acidic ? sourRate : rate, live = v > 0.01; turn = (turn + dt * (live ? 0.16 + 0.12 * v : 0)) % 1; yeast.rotation.z = Math.sin(t * 0.7) * 0.06; yeast.scale.setScalar(1 + 0.02 * Math.sin(t * 1.7) * (live ? 1 : 0)); rod.rotation.z = Math.sin(t * 0.9) * 0.05;
      d.begin(); for (let k = 0; k < 3; k++) { const u = (turn + k / 3) % 1, come = seg(u, 0, 0.45), go = seg(u, 0.5, 1), a = 2.3 + k * 0.45; if (!live) { if (!acidic && E < 20) sugar(-0.9 + k * 0.9, 0.85, 0.1, 0.8); else if (acidic) sour(-0.8 + k * 0.8, 0.85, 0.1, 1.2); else drink(-0.8 + k * 0.8, 0.85, 0.1, 1.2); continue; } 
        if (!acidic) { const x = lerp(Math.cos(a) * 1.4, -0.25, come), y = lerp(Math.sin(a) * 1.4, 0.05, come); if (u < 0.46) sugar(x, y, 0.45, (0.35 + 0.65 * Math.min(1, u * 8)) * (1 - seg(u, 0.38, 0.46))); if (u > 0.5) { const q = Math.min(1, (u - 0.5) * 9) * (1 - seg(u, 0.92, 1)); for (const m of [0, 1]) { const b = -0.75 - m * 0.5 - k * 0.12; drink(Math.cos(b) * lerp(0.4, 1.3, go), Math.sin(b) * lerp(0.4, 1.25, go), 0.4, 1.25 * q); const e = 0.55 + m * 0.42 + k * 0.1; puff(Math.cos(e) * lerp(0.45, 1.35, go), Math.sin(e) * lerp(0.4, 1.35, go), 0.4, 1.1 * q); } } } else { const x = lerp(-1.25, -0.2, come), y = lerp(-0.95 + k * 0.2, 0, come); if (u < 0.46) { const q = Math.min(1, u * 8) * (1 - seg(u, 0.38, 0.46)); drink(x, y, 0.4, 1.3 * q); const ox = lerp(-0.7 + k * 0.4, -0.05, come), oy = lerp(1.35, 0.1, come); d.put(ox - 0.07, oy, 0.4, 0.09 * q, ATOM.O[0]); d.put(ox + 0.07, oy, 0.4, 0.09 * q, ATOM.O[0]); } if (u > 0.5) { const q = Math.min(1, (u - 0.5) * 9) * (1 - seg(u, 0.92, 1)); sour(lerp(0.2, 1.2, go), lerp(0, -0.7 + k * 0.15, go), 0.4, 1.3 * q); const wx = lerp(0.1, 0.85, go), wy = lerp(0, 0.95, go); d.put(wx, wy, 0.4, 0.09 * q, ATOM.O[0]); d.put(wx + 0.09, wy - 0.05, 0.4, 0.055 * q, ATOM.H[0]); d.put(wx - 0.09, wy - 0.05, 0.4, 0.055 * q, ATOM.H[0]); } } } d.end();
      if ((clock += dt) < 0.12) return; clock = 0; what.set(acidic ? 'acetic acid bacteria' : 'yeast');
      s.read('a', stage === 2 ? (E > 45 ? 'Wine that is turning sour' : 'Vinegar') : stage === 1 ? 'Wine' : E > 25 ? 'Juice, half fermented' : 'Grape juice'); s.read('b', `${fmt(S, 0)} g in a litre`); s.read('c', `${fmt(E / VOL, 1)} % alcohol, ${fmt(A / 10, 1)} % acid`); s.read('d', p.warm > 40 ? 'Too hot: the yeast has died' : `${fmt(((GLASS.sugar - S) * 0.47 * 24.4) / 46, 0)} litres of carbon dioxide from a litre`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 82, h: h - 38, xmin: 0, xmax: DAYS, ymin: 0, ymax: 200, grid: 4, c, xlabel: `${DAYS} days`, series: [[1, '#8d5aa8'], [2, c.physics], [3, c.hot]].map(([k, color]) => ({ data: line.map((q) => [q[0], q[k]]), color, width: 2.5 })) });
      label(ctx, '200 g', 52, my(200) + 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); const at = (day) => line[Math.min(line.length - 1, Math.round(day * 2))], half = line.findIndex((q) => q[1] < 110); label(ctx, 'sugar', mx(half < 0 ? 40 : line[half][0]) + 8, my(half < 0 ? at(40)[1] : 118) + (half < 0 ? -6 : 0), { color: '#8d5aa8', size: 12 }); label(ctx, 'alcohol', mx(p.air ? 24 : 60), my(at(p.air ? 24 : 60)[2]) - 6, { color: c.physics, size: 12 }); label(ctx, 'acid', mx(75), my(at(75)[3]) - 6, { color: c.hot, size: 12 });
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(mx(p.day), my(200)); ctx.lineTo(mx(p.day), my(0)); ctx.stroke(); ctx.setLineDash([]);
    },
  };
  return api;
}

// ---------- 3. scents ----------

function scents(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3); bench(s, root);
  const things = {}, put = (k, g, x, z, y = 0) => { g.position.set(x, y, z); root.add(g); things[k] = g; g.x0 = x; g.y0 = y; g.z0 = z; };
  // Bananas: three fingers from one stalk, five-sided, with dark tips.
  const finger = (a, tilt) => { const R = [], T = 12; for (let i = 0; i <= T; i++) { const u = i / T, q = -0.15 + u * 2.0; R.push({ at: [Math.cos(q) * 1.0, Math.sin(q) * 1.0 - 0.1, 0], r: 0.21 * Math.min(1, 0.32 + Math.sin(Math.PI * clamp(u * 0.94 + 0.03, 0, 1)) ** 0.55 * 0.75) }); } const g = s.group(s.loft(R, '#edc53c', { seg: 22, steps: 3, power: 2.7, rough: 0.5 }), s.cyl(0.07, 0.1, '#4a3a22', { at: [0.995, -0.28, 0], rot: [0, 0, 0.05] }), s.cyl(0.065, 0.34, '#b9a43a', { at: [-0.34, 0.88, 0], rot: [0, 0, 1.15], top: 0.08 })); g.rotation.set(tilt, a, 0); return g; };
  const hand = s.group(finger(-0.5, 0.18), finger(0, 0), finger(0.5, -0.18)); hand.children.forEach((g, i) => { g.position.set(0, 0, (i - 1) * 0.3); }); const bunch = s.group(hand); hand.rotation.z = -1.25; hand.position.set(-0.2, 0.62, 0); put('banana', bunch, -3.0, 0.95);
  // Pineapple: a barrel of scales in spirals, a crown of leaves.
  const pine = s.group(s.loft([{ at: [0, 0, 0], r: 0.35 }, { at: [0, 0.2, 0], r: 0.52 }, { at: [0, 0.75, 0], r: 0.6 }, { at: [0, 1.25, 0], r: 0.5 }, { at: [0, 1.45, 0], r: 0.3 }], '#c08a2e', { seg: 30 })), eye = s.many(new THREE.ConeGeometry(0.115, 0.1, 6), 130, '#d99f36', { rough: 0.7 }), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(); for (let i = 0; i < 130; i++) { const u = i / 129, y = 0.1 + u * 1.3, a = i * 2.39996, r = walk([[0, 0.35], [0.2, 0.52], [0.75, 0.6], [1.25, 0.5], [1.45, 0.3]], y); n.set(Math.cos(a), (y - 0.75) * 0.55, Math.sin(a)).normalize(); eye.turn(i, Math.cos(a) * r, y, Math.sin(a) * r, 1, q4.setFromUnitVectors(up, n)).tint(i, i % 3 ? '#cf9433' : '#b5782a'); } eye.done(); pine.add(eye.mesh);
  for (let i = 0; i < 20; i++) { const a = i * 2.4, k = 1 - i / 26, b = 0.16 + 0.42 * k; pine.add(s.loft([{ at: [Math.cos(a) * 0.08, 1.42, Math.sin(a) * 0.08], r: [0.07, 0.03] }, { at: [Math.cos(a) * b * 0.6, 1.75 + (1 - k) * 0.25, Math.sin(a) * b * 0.6], r: [0.055, 0.022] }, { at: [Math.cos(a) * b * 1.25, 1.95 + (1 - k) * 0.5, Math.sin(a) * b * 1.25], r: [0.008, 0.006] }], i % 2 ? 'leaf' : '#5f9a55', { seg: 8, steps: 4 })); } put('pineapple', pine, -1.05, -0.6);
  put('orange', s.group(s.ball(0.5, 'orange', { at: [0, 0.49, 0], tex: 'leather', texSize: 0.25, rough: 0.5 }), s.cyl(0.05, 0.03, 'leaf', { at: [0.05, 0.985, 0.05] })), 0.55, 0.75);
  put('apple', s.group(s.lathe([[0.001, 0.09], [0.15, 0.02], [0.3, 0.05], [0.46, 0.28], [0.52, 0.56], [0.44, 0.82], [0.26, 0.92], [0.1, 0.86], [0.001, 0.76]], 'red', { rough: 0.3, side: undefined, seg: 60 }), s.tube([[0, 0.76, 0], [0.02, 0.95, 0], [0.08, 1.1, 0]], 0.022, 'bark')), 1.75, 1.1);
  put('pear', s.group(s.lathe([[0.001, 0.06], [0.14, 0.02], [0.34, 0.08], [0.5, 0.36], [0.46, 0.66], [0.3, 0.95], [0.22, 1.2], [0.14, 1.32], [0.001, 1.33]], '#b7bf4a', { rough: 0.5, side: undefined, seg: 60 }), s.tube([[0, 1.3, 0], [0.03, 1.45, 0], [0.12, 1.58, 0]], 0.022, 'bark')), 2.25, -0.5);
  const root2 = s.group(s.loft([{ at: [-0.95, 0.1, 0], r: 0.03 }, { at: [-0.4, 0.16, 0.02], r: 0.12 }, { at: [0.2, 0.24, 0], r: 0.22 }, { at: [0.55, 0.28, 0], r: 0.27 }, { at: [0.68, 0.28, 0], r: 0.14 }], '#eadcb6', { seg: 22, steps: 8, rough: 0.8 })); for (let i = 0; i < 6; i++) root2.add(s.tube([[0.66, 0.3, 0], [0.95, 0.42 + i * 0.05, (i - 2.5) * 0.08], [1.2, 0.5 + i * 0.06, (i - 2.5) * 0.15]], 0.025, 'leaf')); put('parsnip', root2, 3.6, 1.35);
  put('bottle', s.group(s.lathe([[0.001, 0], [0.34, 0], [0.36, 0.05], [0.36, 0.72], [0.3, 0.84], [0.14, 0.9], [0.14, 1.02]], 'pink', { opacity: 0.62, rough: 0.12, side: undefined }), s.lathe([[0.001, 0.04], [0.3, 0.04], [0.31, 0.55], [0.001, 0.55]], '#f0c4d2', { opacity: 0.75, side: undefined }), s.cyl(0.13, 0.62, 'white', { top: 0.1, at: [0, 1.3, 0], rough: 0.35 })), 4.0, -0.35);
  // The two partners, the ester and the water that is left over.
  const acid = slot(s, root), alc = slot(s, root), ester = slot(s, root), wet = slot(s, root), Y0 = 4.05, K = 0.4; wet.show('H2O', K * 1.05); let u = 1, clock = 1, spec = null, off = [0, 0, 0, 0], join = [0, Y0, 0.3];
  const names = [s.label('acid', () => root.visible && acid.visible && [acid.position.x, Y0 + 0.75, 0.2], { side: 'top' }), s.label('alcohol', () => root.visible && alc.visible && [alc.position.x, Y0 + 0.75, 0.2], { side: 'top' }), s.label('', () => root.visible && ester.visible && [0, Y0 + 0.85, 0], { side: 'top', tone: 'good' }), s.label('water', () => root.visible && wet.visible && wet, { side: 'right', plain: true })];
  const scent = s.many('ball', 70, 'good', { r: 0.05, seg: 2, cast: false }), SC = Array.from({ length: 70 }, (_, i) => [i / 70, rand() * TAU, rand.range(0.2, 1)]); root.add(scent.mesh);
  const now = () => SCENT[p.acid][p.alcohol], hero = () => things[now()[3]];
  s.anchor('alcoholAt', () => root.visible && alc.visible && alc); s.anchor('acidAt', () => root.visible && acid.visible && acid); s.anchor('esterAt', () => root.visible && ester.visible && join); s.anchor('waterAt', () => root.visible && wet.visible && wet); s.anchor('fruitAt', () => { const h = hero(); return root.visible && [h.x0 + h.mid, h.y0 + h.top * 0.62, h.z0 + 0.4]; });
  for (const g of Object.values(things)) { const b = new THREE.Box3().setFromObject(g); g.top = b.max.y; g.mid = (b.max.x + b.min.x) / 2 - g.x0; }
  const api = {
    root, start() { u = 1; },
    pick() {
      const tailA = p.acid === 'acetic' ? 'C' : 'CCC', tailB = { methyl: 'C', ethyl: 'CC', isoamyl: 'CCYC', octyl: 'CCCCCCCC' }[p.alcohol]; acid.show(build(`${tailA}KO`), K); alc.show(build(`O${tailB}`), K); spec = build(`${tailA}KO${tailB}`); ester.show(spec, K);
      // Where the pieces stand in the finished ester.
      const x = (i) => spec.atoms[i][1] * K, nA = tailA.length; join = [x(nA + 1), Y0 + spec.atoms[nA + 1][2] * K, 0.45]; off = [(x(0) + x(nA + 1)) / 2, (x(nA + 1) + x(nA + 1 + tailB.length)) / 2, -(nA + 2) * 1.27 * K / 2, (tailB.length + 1) * 1.27 * K / 2]; names[2].set(now()[0]); u = 1;
      s.read('a', `${now()[0]} (ester)`); s.read('b', `${now()[1][0].toUpperCase()}${now()[1].slice(1)}`); s.read('c', `${now()[2]} °C`); s.read('d', 'Alcohol + acid → ester + water');
    },
    join() { u = 0; },
    update(dt, t) {
      u = Math.min(1, u + dt / 5); const near = seg(u, 0.08, 0.5), done = u > 0.52; acid.visible = alc.visible = !done; ester.visible = done; wet.visible = u > 0.5;
      const gap = lerp(2.1 + Math.abs(off[3]) * 0.4, 0.42, near); acid.position.set(off[0] - gap, Y0 + (1 - near) * 0.12 * Math.sin(t * 1.3), 0.1); alc.position.set(off[1] + gap, Y0 + (1 - near) * 0.12 * Math.cos(t * 1.1), 0.1); acid.rotation.x = (1 - near) * Math.sin(t * 0.8) * 0.5; alc.rotation.x = (1 - near) * Math.cos(t * 0.7) * 0.5;
      const pop = 1 + 0.16 * Math.sin(clamp((u - 0.52) / 0.14, 0, 1) * Math.PI); ester.position.set(0, Y0 + (u >= 1 ? 0.05 * Math.sin(t * 1.4) : 0), 0.1); ester.rotation.x = u >= 1 ? Math.sin(t * 0.6) * 0.35 : 0; ester.scale.setScalar(pop); const go = seg(u, 0.52, 1); wet.position.set(join[0] + 0.1 + go * 0.5, Y0 - 0.35 - go * 0.95, 0.5); wet.rotation.z = go * 2;
      const h = hero(); for (const g of Object.values(things)) { const k = g === h && done ? 1 : 0; g.lift = (g.lift ?? 0) + (k - (g.lift ?? 0)) * Math.min(1, dt * 4); g.position.y = g.y0 + g.lift * (0.1 + 0.05 * Math.sin(t * 2.4)); g.rotation.y = g.lift * Math.sin(t * 0.8) * 0.2; }
      // The smell: molecules leave the surface and spread out.
      SC.forEach(([w0, a, r], i) => { const w = (w0 + t * 0.11) % 1; if (!done) { scent.hide(i); return; } const q = (0.25 + w * 1.5) * r; scent.at(i, h.x0 + h.mid + Math.cos(a + w * 1.5) * q, h.y0 + h.top * 0.7 + w * 2.1, h.z0 + Math.sin(a + w * 1.5) * q * 0.7, Math.min(1, w * 7, (1 - w) * 4)); }); scent.done();
      if ((clock += dt) > 0.3) clock = 0;
    },
    chart(ctx, w, h, c) {
      // A shelf of eight: which partners give which smell.
      const cols = ['methyl', 'ethyl', 'isoamyl', 'octyl'], heads = ['methanol', 'ethanol', 'isoamyl alcohol', 'octanol'], x0 = 92, cw = (w - x0 - 16) / 4, rh = (h - 34) / 2; heads.forEach((q, i) => label(ctx, w < 460 ? q.split(' ')[0] : q, x0 + (i + 0.5) * cw, 18, { color: cols[i] === p.alcohol ? c.ink : c.muted, size: w < 460 ? 10.5 : 11.5, align: 'center' }));
      ['acetic', 'butyric'].forEach((a, r) => { label(ctx, `${a} acid`, x0 - 10, 28 + (r + 0.5) * rh + 4, { color: a === p.acid ? c.ink : c.muted, size: 11.5, align: 'right' }); cols.forEach((b, i) => { const on = a === p.acid && b === p.alcohol, x = x0 + i * cw + 3, y = 28 + r * rh + 3; ctx.fillStyle = on ? c.accent : c.rule; ctx.globalAlpha = on ? 1 : 0.45; ctx.beginPath(); ctx.roundRect(x, y, cw - 6, rh - 6, 6); ctx.fill(); ctx.globalAlpha = 1; label(ctx, cw < 118 ? SCENT[a][b][1].replace(' remover', '') : SCENT[a][b][1], x + cw / 2 - 3, y + rh / 2 + 1, { color: on ? c.panel : c.ink, size: w < 420 ? 9.5 : 12, align: 'center' }); }); });
    },
  };
  return api;
}

// ---------- 4. butter and oil ----------

function fats(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(10); bench(s, root);
  // Butter on a dish, with a knife; the block sinks and spreads as it melts.
  const dish = s.group(s.lathe([[0.001, 0.06], [1.2, 0.06], [1.5, 0.16], [1.55, 0.16], [1.25, 0.0], [0.001, 0.0]], 'white', { rough: 0.25, side: 'double', seg: 64 })); dish.scale.set(1.15, 1, 0.8); const butter = s.group(); dish.position.set(-2.6, 0.02, 0.7); root.add(dish, butter); butter.position.set(-2.6, 0.09, 0.7);
  const block = s.box(1.55, 0.72, 0.8, 'fat', { r: 0.07, at: [0.1, 0.36, 0], rough: 0.5 }), slab = s.box(0.14, 0.7, 0.78, 'fat', { r: 0.03, at: [-0.98, 0.1, 0], rot: [0, 0, 1.35], rough: 0.5 }), pool = s.cyl(1.0, 0.05, '#e3b445', { at: [0, 0.03, 0], opacity: 0.85, rough: 0.08, cast: false }); butter.add(block, slab, pool); pool.material = pool.material.clone(); const knife = s.group(s.loft([{ at: [-0.95, 0, 0], r: [0.02, 0.05] }, { at: [-0.6, 0, 0.02], r: [0.02, 0.13] }, { at: [0, 0, 0], r: [0.022, 0.12] }, { at: [0.15, 0, 0], r: [0.03, 0.06] }], 'steel', { seg: 16 }), s.loft([{ at: [0.12, 0, 0], r: 0.05 }, { at: [0.35, 0, 0], r: [0.06, 0.085] }, { at: [1.0, 0, 0], r: [0.065, 0.1] }, { at: [1.12, 0, 0], r: 0.04 }], 'darkwood', { seg: 16 })); knife.position.set(-1.0, 0.1, 1.75); knife.rotation.y = 0.35; root.add(knife);
  // Oil and coconut fat in glass.
  const oil = vessel(s, { kind: 'bottle', r: 0.62, h: 1.9, level: 0.6, liquid: '#c9b23a' }); oil.position.set(-2.9, 0, 0.5); const cork = s.cyl(0.21, 0.26, 'sand', { at: [-2.9, 1.98, 0.5], tex: 'sand' }), bowl = vessel(s, { kind: 'beaker', r: 0.5, h: 0.42, level: 0.55, liquid: '#c9b23a', ticks: false }); bowl.position.set(-1.45, 0, 1.2); const olives = s.group(...[[0, 0.13, 0], [0.32, 0.13, 0.12], [0.12, 0.13, 0.34]].map(([x, y, z], i) => { const m = s.ball(0.14, i === 1 ? '#4c4a2c' : '#7c8a3a', { at: [x, y, z], rough: 0.35 }); m.scale.set(1.3, 1, 1); return m; })); olives.position.set(-4.4, 0, 1.2);
  const jar = vessel(s, { kind: 'glass', r: 0.85, h: 1.35, level: 0.72, liquid: '#f4f1e6' }); jar.position.set(-2.7, 0, 0.6); const nut = s.group(s.lathe(Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i / 12) * (Math.PI / 2); return [Math.cos(a) * 0.72, Math.sin(a) * 0.72 + 0.72]; }), 'bark', { seg: 40 }), s.lathe(Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i / 12) * (Math.PI / 2); return [Math.cos(a) * 0.62, Math.sin(a) * 0.62 + 0.72]; }), 'white', { seg: 40, rough: 0.5 }), s.ring(0.67, 0.05, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0.72, 0] })); nut.position.set(-4.4, 0.02, 1.0); nut.rotation.set(0.45, 0, 0.25); const sets = { butter: [dish, butter, knife], olive: [oil, cork, bowl, olives], coconut: [jar, nut] }; for (const g of [oil, cork, bowl, olives, jar, nut]) root.add(g);
  for (const v of [oil, bowl, jar]) v.liquid.material = v.liquid.material.clone();
  const mercury = thermometer(s, { h: 2.1 }); mercury.position.set(-5.7, 0, -0.4); root.add(mercury); const deg = s.label('', () => root.visible && [-5.7, 2.15, -0.4], { side: 'top' });
  // The two chains as they really are, from a computed shape.
  const models = s.group(); models.position.set(-2.75, 4.35, 0); root.add(models); const straight = molecule(s, fatty(false), { size: 0.165 }), bent = slot(s, models); models.add(straight); straight.position.set(0, 0.62, 0); bent.position.set(0, -0.55, 0); 
  s.label('straight', () => root.visible && [-2.75, 5.3, 0], { side: 'top' }); const l2 = s.label('', () => root.visible && [-2.75, 3.25, 0], { side: 'bottom' });
  // The crowd in the lens: rods that stand in ranks when they are solid, and tumble when they are liquid.
  const R = 2.3, C = lens(s, root, [2.75, 3.0, 0.2], R, [-1.8, 0.5, 0.8]), LEN = 1.02, zig = (angle) => { const pts = [], N = 17; let x = 0, y = 0; for (let i = 0; i <= N; i++) { const side = i < N / 2 ? 0 : angle, st = LEN / N; pts.push([x + (i % 2 ? 0.026 : -0.026) * Math.cos(side), y, 0]); x += Math.sin(side) * st; y += Math.cos(side) * st; } const mx = pts.reduce((a, q) => a + q[0], 0) / pts.length, my = pts.reduce((a, q) => a + q[1], 0) / pts.length; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0] - mx, q[1] - my, 0))), s.low ? 18 : 40, 0.05, s.low ? 5 : 8); };
  const N = 88, rods = s.many(zig(0), N, '#e6b93a', { rough: 0.45, cast: false }), hooks = s.many(zig(0.72), N, '#5fa062', { rough: 0.45, cast: false }); C.add(rods.mesh, hooks.mesh);
  const U = Array.from({ length: N }, (_, i) => ({ i, a: rand() * TAU, w: rand.range(-0.5, 0.5), px: rand() * 6, py: rand() * 6, z: rand.range(-0.16, 0.16), s: 1, rank: rand() })), spots = []; for (let r = -2; r <= 2; r++) for (let i = -14; i <= 14; i++) spots.push([i * 0.168 + (r % 2) * 0.05, r * 1.09]); const near = spots.filter(([x, y]) => Math.hypot(x, y) < R + 0.15).sort((a, b) => Math.hypot(a[0] + 0.5, a[1] * 0.8) - Math.hypot(b[0] + 0.5, b[1] * 0.8));
  const q = new THREE.Quaternion(), zAxis = new THREE.Vector3(0, 0, 1); let list = [], clock = 1, share = 0; const cold = s.tone('fat'), melted = s.tone('#dca938'), oilHard = s.tone('#dfd59c'), oilClear = s.tone('#c9b23a'), waxy = s.tone('#f6f3ea'), clear = s.tone('#e6dfb0');
  s.anchor('crowd', () => root.visible && [2.45, 2.9, 0.5]); s.anchor('foodAt', () => root.visible && [-2.6, 0.75, 0.95]); s.anchor('straight', () => root.visible && [-3.2, 4.97, 0.1]); s.anchor('bent', () => root.visible && [-2.5, 3.98, 0.1]);
  const api = {
    root,
    pick() {
      for (const [k, l] of Object.entries(sets)) for (const g of l) g.visible = k === p.fat; bent.show(p.hydro ? build('CCCCCCCCCCCCCCCCCKO') : fatty(true), 0.165); l2.set(p.hydro ? 'straight now, too' : 'bent');
      const nb = p.hydro ? 0 : Math.round(N * FATS[p.fat].bent), order = [...U].sort((a, b) => a.rank - b.rank); order.forEach((o, i) => { o.bent = i < nb; });
      // Straight chains take the places in the middle, where the crystal grows; bent ones what is left.
      list = [...order.filter((o) => !o.bent), ...order.filter((o) => o.bent)]; if (FATS[p.fat].bent > 0.5 && !p.hydro) list = [...order.filter((o) => o.bent), ...order.filter((o) => !o.bent)]; list.forEach((o, i) => { const sp = near[i % near.length]; o.x = sp[0]; o.y = sp[1]; o.k = i / N; });
    },
    update(dt, t) {
      const solid = solidShare(p.fat, p.temp, p.hydro) / 100, warm = clamp((p.temp + 20) / 80, 0, 1); share += (solid - share) * Math.min(1, dt * 3);
      const mostly = FATS[p.fat].bent > 0.5 && !p.hydro; for (const o of list) {
        const goal = o.k < share ? 0 : 1; o.s += clamp(goal - o.s, -dt * 0.8, dt * 0.8); const m = sm(o.s), jig = 0.012 + 0.02 * warm; o.a += o.w * dt * (0.5 + 1.6 * warm) * m;
        // A liquid chain wanders around its place and turns freely; a solid one stands in its row and only trembles.
        const lx = o.x * 1.03 + Math.sin(t * 0.35 * (0.6 + warm) + o.px * 3) * 0.22, ly = o.y * 0.9 + Math.cos(t * 0.31 * (0.6 + warm) + o.py * 3) * 0.3, tilt = o.bent && mostly ? 0.05 : 0, x = lerp(o.x * (o.bent && mostly ? 1.18 : 1), lx, m) + Math.sin(t * 9 + o.px) * jig, y = lerp(o.y, ly, m) + Math.cos(t * 8 + o.py) * jig, an = lerp(tilt, o.a, m) + Math.sin(t * 7 + o.px) * jig * 0.5, f = sm((R - 0.02 - Math.hypot(x, y)) / 0.42), z = lerp(0, o.z, m) + 0.02; q.setFromAxisAngle(zAxis, an); const mesh = o.bent ? hooks : rods, no = o.bent ? rods : hooks; if (f > 0.03) mesh.turn(o.i, x, y, z, f, q); else mesh.hide(o.i); no.hide(o.i); }
      rods.done(); hooks.done();
      // What you see on the table.
      const soft = 1 - share; if (p.fat === 'butter') { const k = p.hydro ? 0 : clamp((soft - 0.8) / 0.2, 0, 1), left = 1 - sm(k); block.scale.set(1 + 0.14 * k, Math.max(0.02, left), 1 + 0.2 * k); block.position.y = 0.36 * left; block.visible = left > 0.03; slab.visible = left > 0.35; pool.visible = k > 0.08; pool.scale.set(1.25 * sm(k * 1.4), 1, 0.82 * sm(k * 1.4)); pool.material.color.lerpColors(cold, melted, k); }
      if (p.fat === 'olive') { for (const v of [oil, bowl]) { v.liquid.material.color.lerpColors(oilClear, oilHard, clamp(share * 1.6, 0, 1)); v.liquid.material.opacity = lerp(0.62, 0.97, clamp(share * 2.5, 0, 1)); } } if (p.fat === 'coconut') { jar.liquid.material.color.lerpColors(clear, waxy, clamp(share * 2, 0, 1)); jar.liquid.material.opacity = lerp(0.45, 0.98, clamp(share * 2, 0, 1)); }
      mercury.set(clamp((p.temp + 20) / 80, 0.01, 1)); if ((clock += dt) < 0.12) return; clock = 0; deg.set(`${fmt(p.temp)} °C`);
      const v = solid * 100; s.read('a', p.hydro ? `${FATS[p.fat].name}, hydrogen added` : FATS[p.fat].name); s.read('b', p.hydro ? 'All straight' : `${fmt(FATS[p.fat].bent * 100)} of 100 are bent`); s.read('c', `${fmt(v)} % at ${fmt(p.temp)} °C`); s.read('d', v > 60 ? 'Hard' : v > 35 ? 'Firm, hard to spread' : v > 12 ? 'Soft, easy to spread' : v > 1 ? (mostly ? 'Runny and cloudy' : 'Nearly melted') : 'A clear liquid');
    },
    chart(ctx, w, h, c) {
      const tone = { butter: c.warn, coconut: c.muted, olive: c.good }, { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 82, h: h - 38, xmin: -20, xmax: 60, ymin: 0, ymax: 100, grid: 4, c, series: [...Object.entries(FATS).map(([k, f]) => ({ data: f.solid, color: tone[k], width: k === p.fat && !p.hydro ? 3.2 : 1.5 })), ...(p.hydro ? [{ data: HARD, color: c.accent, width: 3.2 }] : []), { data: [[p.temp, 0], [p.temp, 100]], color: c.ink, width: 1.2, dash: [3, 4] }] });
      label(ctx, 'all solid', 52, my(100) + 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'all liquid', 52, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, '−20 °C', mx(-20), h - 9, { color: c.muted, size: 11 }); label(ctx, '60 °C', mx(60), h - 9, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'olive oil', mx(-5), my(40) + 4, { color: tone.olive, size: 12 }); label(ctx, 'butter', mx(27) + 4, my(12) - 4, { color: tone.butter, size: 12 }); label(ctx, 'coconut fat', mx(16) + 8, my(70), { color: tone.coconut, size: 12 }); if (p.hydro) label(ctx, 'hydrogen added', mx(50), my(58), { color: c.accent, size: 12, align: 'right' });
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.temp), my(solidShare(p.fat, p.temp, p.hydro)), 5.5, 0, 7); ctx.fill();
    },
  };
  return api;
}
