// Carbon skeletons. Chains: alkanes with measured melting and boiling points. Mirror twins: the true shape of
// carvone in a mould made from one twin. Oil field: a mud layer sinks, warms and yields oil. Refinery: sorting by chain length.
import { fmt, clamp, plot, label } from '../kit.js';
import { ATOM, flame, hand, thermometer } from '../sim/props.js';

const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
// Straight chains from one to twenty carbons: name, melting point, boiling point (°C).
const ALKANES = [['Methane', -182.5, -161.5], ['Ethane', -182.8, -88.6], ['Propane', -187.7, -42.1], ['Butane', -138.3, -0.5], ['Pentane', -129.7, 36.1], ['Hexane', -95.3, 68.7], ['Heptane', -90.6, 98.4], ['Octane', -56.8, 125.6], ['Nonane', -53.5, 150.8], ['Decane', -29.7, 174.1], ['Undecane', -25.6, 195.9], ['Dodecane', -9.6, 216.3], ['Tridecane', -5.3, 235.4], ['Tetradecane', 5.9, 253.6], ['Pentadecane', 9.9, 270.6], ['Hexadecane', 18.2, 286.9], ['Heptadecane', 22, 302], ['Octadecane', 28.2, 316.3], ['Nonadecane', 32.1, 329.9], ['Icosane', 36.8, 343]];
const sub = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]), use = (n) => (n < 3 ? 'Natural gas' : n < 5 ? 'Camping and lighter gas' : n < 10 ? 'Petrol' : n < 13 ? 'Jet fuel' : n < 18 ? 'Diesel' : 'Candle wax');
// Shapes in ångström, from a force-field calculation (MMFF).
const read = (atoms, bonds) => ({ atoms: atoms.split(' ').map((t) => [t[0], ...t.slice(1).split(',').map(Number)]), bonds: bonds.split(' ').map((t) => [...t.replace('=', '').split('-').map(Number), t.endsWith('=') ? 2 : 1]) });
const CARVONE = read('C-2.79,0.66,1.13 C-1.55,0.58,0.29 C-0.72,1.61,0.07 C0.53,1.54,-0.75 C1.08,0.11,-0.89 C-0.06,-0.84,-1.28 C-1.26,-0.74,-0.36 O-2.02,-1.69,-0.19 C1.93,-0.32,0.32 C1.61,-1.30,1.19 C3.25,0.40,0.48 H-2.92,1.66,1.56 H-3.67,0.42,0.54 H-2.73,-0.05,1.96 H-0.95,2.58,0.51 H1.28,2.21,-0.31 H0.30,1.94,-1.75 H1.78,0.11,-1.74 H0.29,-1.88,-1.29 H-0.41,-0.60,-2.29 H2.27,-1.56,2.01 H0.69,-1.88,1.12 H3.87,-0.05,1.26 H3.82,0.36,-0.45 H3.09,1.45,0.75', '0-1 1-2= 2-3 3-4 4-5 5-6 6-7= 4-8 8-9= 8-10 6-1 0-11 0-12 0-13 2-14 3-15 3-16 4-17 5-18 5-19 9-20 9-21 10-22 10-23 10-24');
const ISO = read('C-2.69,-0.95,-0.12 C-1.49,-0.08,0.28 C-1.78,1.37,-0.09 C-0.21,-0.66,-0.36 C1.17,-0.05,-0.01 C1.45,1.24,-0.79 C2.25,-1.08,-0.41 C1.31,0.22,1.50 H-2.86,-0.93,-1.20 H-3.61,-0.60,0.37 H-2.54,-1.99,0.18 H-1.40,-0.15,1.38 H-1.10,2.05,0.42 H-1.70,1.53,-1.17 H-2.79,1.66,0.22 H-0.18,-1.73,-0.09 H-0.33,-0.65,-1.46 H1.30,1.09,-1.87 H2.49,1.57,-0.66 H0.82,2.07,-0.48 H2.20,-1.31,-1.48 H2.14,-2.02,0.14 H3.26,-0.70,-0.21 H2.33,0.54,1.75 H0.63,1.01,1.83 H1.09,-0.68,2.08', '0-1 1-2 1-3 3-4 4-5 4-6 4-7 0-8 0-9 0-10 1-11 2-12 2-13 2-14 3-15 3-16 5-17 5-18 5-19 6-20 6-21 6-22 7-23 7-24 7-25');
const TOLUENE = read('C-2.49,0,0 C-0.99,0,0 C-0.28,1.21,0 C1.12,1.21,0 C1.81,0,0 C1.12,-1.21,0 C-0.28,-1.21,0 H-2.89,-0.88,-0.50 H-2.89,0.88,-0.50 H-2.84,0,1.05 H-0.81,2.16,0 H1.66,2.15,0 H2.90,0,0 H1.66,-2.15,0 H-0.81,-2.16,0', '0-1 1-2= 2-3 3-4= 4-5 5-6= 6-1 0-7 0-8 0-9 2-10 3-11 4-12 5-13 6-14');
const RINGED = read('C-2.34,0.01,0.44 C-1.08,-0.18,-0.41 C-0.20,-1.29,0.18 C1.25,-1.15,-0.25 C1.86,0.16,0.23 C0.84,1.29,0.39 C-0.32,1.15,-0.59 H-3.02,0.74,-0.02 H-2.88,-0.93,0.54 H-2.09,0.37,1.45 H-1.42,-0.50,-1.41 H-0.59,-2.27,-0.13 H-0.25,-1.27,1.28 H1.30,-1.20,-1.35 H1.84,-1.99,0.12 H2.64,0.47,-0.48 H2.37,0.01,1.19 H0.44,1.28,1.42 H1.33,2.26,0.26 H-1.00,2.01,-0.50 H0.08,1.19,-1.61', '0-1 1-2 2-3 3-4 4-5 5-6 6-1 0-7 0-8 0-9 1-10 2-11 2-12 3-13 3-14 4-15 4-16 5-17 5-18 6-19 6-20');
const TAR = read('C-3.51,0,0 C-2.82,1.21,0 C-1.42,1.22,0 C-0.70,2.43,0 C0.70,2.43,0 C1.42,1.22,0 C2.82,1.21,0 C3.51,0,0 C2.82,-1.21,0 C1.42,-1.22,0 C0.70,-2.43,0 C-0.70,-2.43,0 C-1.42,-1.22,0 C-2.82,-1.21,0 C-0.71,0,0 C0.71,0,0 H-4.60,0,0 H-3.38,2.14,0 H-1.22,3.38,0 H1.22,3.38,0 H3.38,2.14,0 H4.60,0,0 H3.38,-2.14,0 H1.22,-3.38,0 H-1.22,-3.38,0 H-3.38,-2.14,0', '0-1= 1-2 2-3= 3-4 4-5= 5-6 6-7= 7-8 8-9= 9-10 10-11= 11-12 12-13= 12-14 14-15= 13-0 14-2 15-5 15-9 0-16 1-17 3-18 4-19 6-20 7-21 8-22 10-23 11-24 13-25');
const CO2 = { atoms: [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] }, WATER = { atoms: [['O', 0, 0, 0], ['H', 0.76, 0.59, 0], ['H', -0.76, 0.59, 0]], bonds: [[0, 1], [0, 2]] };
const chains = {}, alkane = (n) => (chains[n] ??= (() => { // a zigzag of carbons, 1.54 Å apart, with its hydrogens
  if (n === 1) return { atoms: [['C', 0, 0, 0], ['H', 0.63, 0.63, 0.63], ['H', -0.63, -0.63, 0.63], ['H', -0.63, 0.63, -0.63], ['H', 0.63, -0.63, -0.63]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] };
  const atoms = [], bonds = [], x = (i) => (i - (n - 1) / 2) * 1.27, y = (i) => (i % 2 ? 0.43 : -0.43); for (let i = 0; i < n; i++) { atoms.push(['C', x(i), y(i), 0]); if (i) bonds.push([i - 1, i]); } const H = (i, a, b, c) => { bonds.push([i, atoms.length]); atoms.push(['H', x(i) + a, y(i) + b, c]); };
  for (let i = 0; i < n; i++) { const up = i % 2 ? 1 : -1; H(i, 0, up * 0.63, 0.89); H(i, 0, up * 0.63, -0.89); if (!i) H(i, -0.92, up * -0.58, 0); if (i === n - 1) H(i, 0.92, up * -0.58, 0); } return { atoms, bonds };
})());
// Oil field: thickness (km) and time (million years) in which each layer is laid down, from the bottom up.
const LAYERS = [['mud', 0.32, 0, 10, '#3b3029'], ['sandstone', 0.85, 10, 45, 'sand'], ['cap', 0.45, 45, 65, '#7b8794'], ['lime', 0.75, 65, 95, 'stone'], ['marl', 0.55, 95, 125, 'rock'], ['soil', 0.33, 125, 150, 'soil']], thick = (t) => LAYERS.map(([, h, a, b]) => h * clamp((t - a) / (b - a), 0.001, 1)), depth = (t) => thick(t).reduce((a, b) => a + b, 0) - thick(t)[0] / 2, heat = (t) => 12 + 31 * depth(t), made = (t) => smooth((heat(t) - 60) / 55);
const CUTS = { gas: { name: 'Gas', n: [1, 4], T: 'below 30 °C', y: 4.9, size: 0.3, use: 'Cooking, heating, plastics', mols: [alkane(3), alkane(4), alkane(2), alkane(3), alkane(4), alkane(3), alkane(4)] }, petrol: { name: 'Petrol', n: [5, 12], T: '30–200 °C', y: 3.95, size: 0.205, use: 'Cars', mols: [ISO, alkane(6), TOLUENE, RINGED, ISO, alkane(7), TOLUENE] }, jet: { name: 'Jet fuel', n: [10, 16], T: '150–250 °C', y: 3.0, size: 0.175, use: 'Aircraft, lamps, stoves', mols: [alkane(12), alkane(11), RINGED, alkane(13), alkane(10), alkane(12), TOLUENE] }, diesel: { name: 'Diesel', n: [14, 20], T: '200–350 °C', y: 2.05, size: 0.14, use: 'Lorries, ships, heating', mols: [alkane(16), alkane(15), alkane(17), alkane(14), alkane(18), alkane(16), alkane(15)] }, tar: { name: 'Residue', n: [20, 70], T: 'above 350 °C', y: 0.75, size: 0.095, use: 'Roads, ship fuel, wax', mols: [alkane(26), TAR, alkane(30), TAR, alkane(24), TAR, alkane(28)] } };

export default {
  id: 'carbon',
  label: 'A chain of carbon atoms with hydrogen around it, and a glass box with many such molecules',
  shadow: 8,
  views: {
    home: { from: [0, 3.5, 11.6], at: [0, 2.35, 0] },
    one: { from: [0.6, 4.7, 6.4], at: [0, 4.15, 0] },
    box: { from: [0, 2.7, 7.6], at: [0, 1.25, 0] },
    twins: { from: [-0.5, 3.1, 13.6], at: [-0.5, 2.55, 0] },
    hands: { from: [-3.2, 4.6, 5.4], at: [-3.2, 4.25, 0] },
    pair: { from: [-3.2, 1.9, 6.8], at: [-3.2, 1.75, 0] },
    pocket: { from: [2.8, 3.1, 7.4], at: [2.7, 2.45, 0] },
    field: { from: [1.1, 4.3, 12.2], at: [0, 2.45, 0] },
    trap: { from: [0.4, 2.7, 6.2], at: [0, 1.95, 0.6] },
    refinery: { from: [0, 3.7, 13], at: [0, 3.05, 0] },
    drop: { from: [2.75, 2.8, 7.6], at: [2.75, 2.5, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'chain', options: [{ value: 'chain', label: 'Chains', view: 'home' }, { value: 'mirror', label: 'Mirror twins', view: 'twins' }, { value: 'oil', label: 'Oil field', view: 'field' }, { value: 'tower', label: 'Refinery', view: 'refinery' }] },
    n: { label: 'Carbons in the chain', min: 1, max: 20, step: 1, value: 8, format: (v) => `${v} (${ALKANES[v - 1][0].toLowerCase()})`, when: (p) => p.mode === 'chain' },
    temp: { label: 'Temperature', min: -200, max: 380, step: 1, value: 25, unit: '°C', when: (p) => p.mode === 'chain' },
    kind: { label: 'Molecule', value: 'carvone', options: [{ value: 'carvone', label: 'Mint and caraway' }, { value: 'limonene', label: 'Orange peel' }], when: (p) => p.mode === 'mirror' },
    twin: { label: 'In the pocket', value: 'left', options: [{ value: 'left', label: 'Left twin' }, { value: 'right', label: 'Right twin' }], when: (p) => p.mode === 'mirror' },
    turn: { label: 'Turn it in the pocket', min: 0, max: 360, step: 5, value: 0, unit: '°', when: (p) => p.mode === 'mirror' },
    overlay: { label: 'Lay the twins on each other', value: false, when: (p) => p.mode === 'mirror' },
    age: { label: 'Time', min: 0, max: 150, step: 1, value: 0, unit: 'million years', when: (p) => p.mode === 'oil' },
    cut: { label: 'Tap', value: 'petrol', options: Object.entries(CUTS).map(([value, c]) => ({ value, label: c.name })), when: (p) => p.mode === 'tower' },
    burn: { label: 'Burn it', value: false, when: (p) => p.mode === 'tower' },
  },
  actions: { go: { label: 'Run the experiment', primary: true } },
  readouts: { a: 'State', b: 'Measured', c: 'Inside', d: 'Compare' },
  notes: {
    chain: { title: 'One molecule', text: 'Dark is carbon, white is hydrogen. Every carbon atom has four bonds.' },
    crowd: { title: 'Many of them', text: 'Thirty molecules of the same kind. A real drop holds about a hundred million million million.' },
    centre: { title: 'The atom that makes the difference', text: 'Four different groups hang on this carbon atom. That is why the molecule has a mirror twin.' },
    mould: { title: 'A pocket in the nose', text: 'Shaped after the left twin. Real pockets are lined with some twenty amino acids, and they give a little.' },
    seabed: { title: 'Dark mud', text: 'Remains of plankton that sank to a sea floor without oxygen, mixed with clay.' },
    column: { title: 'Column', text: 'Hot at the bottom, cool at the top. A real one is up to sixty metres tall.' },
    lens: { title: 'What comes out', text: 'A few typical molecules. Real petrol is a mixture of hundreds of kinds.' },
  },
  anchors: ['bond', 'end', 'neighbours', 'lefthand', 'righthand', 'leftmol', 'rightmol', 'misfit', 'inside', 'clash', 'plankton', 'layer', 'oildrop', 'trapped', 'cap', 'branched', 'ring', 'short', 'tap', 'smoke'],
  chart: { height: 160, label: 'Melting and boiling points by chain length, how a molecule fits as it turns, temperature of the mud layer over time, or boiling range of each refinery tap' },

  build(s) {
    const { p } = s, scenes = { chain: chain(s), mirror: mirror(s), oil: oil(s), tower: tower(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, twin() { scenes.mirror.start(); }, kind() { scenes.mirror.start(); } },
      act: { go() { scenes[p.mode].go(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, { x: 46, y: 12, w: w - 66, h: h - 40, c, grid: 2 }, c); },
    };
  },
};

const dot = (ctx, f, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(f.mx(x), f.my(y), 5.5, 0, 7); ctx.fill(); };

/** Draws many molecules with two instanced meshes: balls for atoms, rods for bonds. */
function flock(s, root, atoms, rods, seg = 2) {
  const { THREE } = s, B = s.many('ball', atoms, 'white', { r: 1, seg, rough: 0.5 }), S = s.many(new THREE.CylinderGeometry(1, 1, 1, 8), Math.max(1, rods), 'grey'), V = [], q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), tones = {}; root.add(B.mesh, S.mesh); let i = 0, j = 0;
  const tone = (n) => (tones[n] ??= s.tone(n).clone());
  return {
    begin() { i = j = 0; },
    add(m, pos, quat, size, { fill = false, color, flip = false, k = 1 } = {}) {
      if (k < 0.01) return; m.atoms.forEach(([el, x, y, z], a) => { const v = (V[a] ??= new THREE.Vector3()).set(flip ? -x : x, y, z).multiplyScalar(size * k).applyQuaternion(quat).add(pos); if (i >= atoms) return; const [col, r] = ATOM[el]; B.at(i, v.x, v.y, v.z, size * k * (fill ? (el === 'H' ? 1.08 : 1.5) : r * 1.15)); B.tint(i++, tone(color?.(a) || col)); });
      if (!fill) for (const [a, b, order = 1] of m.bonds) for (let e = 0; e < order; e++) { if (j >= rods) return; d.copy(V[b]).sub(V[a]); const l = d.length(), off = order > 1 ? (e - 0.5) * 0.2 * size : 0, w = (order > 1 ? 0.06 : 0.1) * size * k; S.turn(j++, (V[a].x + V[b].x) / 2, (V[a].y + V[b].y) / 2 + off, (V[a].z + V[b].z) / 2, [w, l, w], q.setFromUnitVectors(UP, d.normalize())); }
    },
    end() { B.show(i); S.show(j); B.done(); S.done(); },
  };
}

// ---------- chains ----------

function chain(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), N = 30, W = 5.8, H = 2.5, D = 2.3, big = flock(s, root, 70, 70, 3), bulk = flock(s, root, 1900, 1), Z = 0.1; root.add(s.box(W + 0.5, 0.22, D + 0.5, 'darkwood', { r: 0.05, at: [0, -0.02, 0] }), s.box(W, H, D, 'glass', { opacity: 0.16, at: [0, 0.12 + H / 2, 0], cast: false }));
  const gauge = thermometer(s, { h: 2.5 }); gauge.position.set(W / 2 + 0.75, 0, 0.2); root.add(gauge); const pos = new THREE.Vector3(), q0 = new THREE.Quaternion(), e = new THREE.Euler();
  const M = Array.from({ length: N }, (_, i) => ({ i, x: rand.range(-2, 2), y: rand.range(0.4, 2), z: rand.range(-0.8, 0.8), v: [rand.gauss(), rand.gauss(), rand.gauss()], q: new THREE.Quaternion(), aim: new THREE.Quaternion(), f: rand.range(0, 6), j: [rand.gauss() * 0.4, rand.gauss() * 0.3, rand.gauss() * 0.5], hot: rand() })); let clock = 0, run = 0, first = true;
  const state = () => { const [, m, b] = ALKANES[p.n - 1]; return p.temp < m ? 0 : p.temp < b ? 1 : 2; };
  s.anchor('chain', () => root.visible && [0, 4.35, 0.1]); s.anchor('crowd', () => root.visible && [M[4].x, M[4].y, M[4].z + 0.1]); s.anchor('neighbours', () => root.visible && [M[9].x, M[9].y + 0.1, M[9].z + 0.15]); s.anchor('bond', () => root.visible && [0, 4.15, 0]); s.anchor('end', () => root.visible && [((p.n - 1) / 2) * 1.27 * zoom(), 4.15, 0]); const zoom = () => Math.min(0.42, 6 / (1.27 * p.n + 2));
  return {
    root, go() { run = 0.01; s.set('temp', ALKANES[p.n - 1][1] - 25); },
    update(dt, t) {
      if (run) { const top = ALKANES[p.n - 1][2] + 30; run += dt; if (run > 1.5) { const v = Math.min(top, p.temp + Math.max(0.6, (top - ALKANES[p.n - 1][1]) / 11 * dt)); s.set('temp', v); if (v >= top) run = 0; } }
      big.begin(); big.add(alkane(p.n), pos.set(0, 4.15, 0), q0.setFromEuler(e.set(0.35 + Math.sin(t * 0.4) * 0.25, Math.sin(t * 0.3) * 0.3, 0)), zoom()); big.end();
      const [, melt, boil] = ALKANES[p.n - 1], len = (1.27 * (p.n - 1) + 3) * Z, nx = Math.max(1, Math.floor((W - 0.2) / (len + 0.04))), nz = 5, warm = clamp((p.temp + 200) / 400, 0.05, 1), loose = p.temp < melt ? 0 : 1, cols = Math.min(nx, 6); bulk.begin();
      for (const m of M) {
        const gas = p.temp > boil + (m.hot - 0.5) * 16, col = m.i % cols, row = Math.floor(m.i / cols), zz = row % nz, yy = Math.floor(row / nz), tx = (col - (cols - 1) / 2) * (len + 0.05), ty = 0.3 + yy * 0.42, tz = (zz - (nz - 1) / 2) * 0.42;
        if (gas) { const sp = 2.4 + warm * 2.6; m.x += m.v[0] * dt * sp; m.y += m.v[1] * dt * sp; m.z += m.v[2] * dt * sp; const lim = [W / 2 - Math.min(len / 2, 1), 0, D / 2 - 0.25]; if (Math.abs(m.x) > lim[0]) { m.v[0] = -Math.sign(m.x) * Math.abs(m.v[0]); m.x = clamp(m.x, -lim[0], lim[0]); } if (Math.abs(m.z) > lim[2]) { m.v[2] = -Math.sign(m.z) * Math.abs(m.v[2]); m.z = clamp(m.z, -lim[2], lim[2]); } if (m.y < 0.35 || m.y > H - 0.1) { m.v[1] = (m.y < 1 ? 1 : -1) * Math.abs(m.v[1]); m.y = clamp(m.y, 0.35, H - 0.1); } m.aim.setFromEuler(e.set(t * 0.9 + m.f, Math.sin(t * 0.7 + m.f) * 0.7 * Math.min(1, 1.3 / len), Math.sin(t * 0.5 + m.f * 2) * 0.5 * Math.min(1, 1 / len))); } else {
          const wob = loose ? 0.12 : 0.008, k = Math.min(1, dt * (loose ? 1.6 : 2.6)); m.x += (tx + loose * (m.j[0] * 0.8 + Math.sin(t * 0.5 + m.f) * 0.25) - m.x) * k; m.y += (ty + loose * (m.j[1] * 0.35 + 0.06) - m.y) * k; m.z += (tz + loose * (m.j[2] * 0.4 + Math.sin(t * 0.43 + m.f * 3) * 0.2) - m.z) * k; const lim = W / 2 - len / 2; m.x = clamp(m.x, -lim, lim); m.z = clamp(m.z, -D / 2 + 0.2, D / 2 - 0.2); m.aim.setFromEuler(e.set(loose ? m.f + t * 0.3 : 0, loose * (m.j[2] * 0.45 + Math.sin(t * 0.6 + m.f) * wob), loose * (m.j[1] * 0.25 + Math.sin(t * 0.8 + m.f * 2) * wob * 0.6))); m.x += Math.sin(t * 23 + m.f) * 0.003; }
        if (first) m.q.copy(m.aim); else m.q.slerp(m.aim, Math.min(1, dt * 5)); bulk.add(alkane(p.n), pos.set(m.x, Math.max(0.3, m.y), m.z), m.q, Z, { fill: true });
      } first = false; bulk.end(); gauge.set(clamp((p.temp + 200) / 580, 0, 1));
      if ((clock += dt) < 0.12) return; clock = 0; const st = state(); s.read('a', `${['Solid', 'Liquid', 'Gas'][st]} at ${fmt(p.temp)} °C`); s.read('b', `Melts at ${fmt(melt, 1)} °C, boils at ${fmt(boil, 1)} °C`); s.read('c', `${ALKANES[p.n - 1][0]}, C${p.n > 1 ? sub(p.n) : ''}H${sub(2 * p.n + 2)}`); s.read('d', `Found in: ${use(p.n).toLowerCase()}`);
    },
    chart(ctx, box, c) { const f = plot(ctx, { ...box, xmin: 1, xmax: 20, ymin: -200, ymax: 380, xlabel: 'carbons', ylabel: '°C', series: [{ data: ALKANES.map((a, i) => [i + 1, a[2]]), color: c.accent }, { data: ALKANES.map((a, i) => [i + 1, a[1]]), color: c.muted, dash: [4, 4] }] }); label(ctx, 'gas', f.mx(5), f.my(250), { color: c.muted, size: 11 }); label(ctx, 'liquid', f.mx(12), f.my(85), { color: c.muted, size: 11 }); label(ctx, 'solid', f.mx(15.5), f.my(-120), { color: c.muted, size: 11 }); for (const n of [5, 10, 15]) label(ctx, String(n), f.mx(n), f.my(-200) + 14, { color: c.muted, size: 11, align: 'center' }); for (const T of [0, 200]) label(ctx, String(T), f.mx(1) - 6, f.my(T) + 4, { color: c.muted, size: 11, align: 'right' }); dot(ctx, f, p.n, p.temp, c.hot || c.accent); },
  };
}

// ---------- mirror twins ----------

function mirror(s) {
  const { p, THREE } = s, root = s.add(s.group()), X = -3.2, SZ = 0.3, PS = 0.32, P0 = new THREE.Vector3(2.7, 2.5, 0), pair = flock(s, root, 60, 64, 3), guest = flock(s, root, 30, 32, 3), VR = { C: 1.6, O: 1.45, H: 1.1 }, A = CARVONE.atoms;
  const hands = [-1, 1].map((k) => { const h = hand(s, { size: 1.6 }); const g = s.group(); h.rotation.set(Math.PI, 0, 0); g.add(h); g.scale.x = k; g.position.set(X + k * 0.95, 3.75, 0); root.add(g); return h; }); root.add(s.box(0.03, 5.1, 1.9, 'sky', { opacity: 0.3, at: [X, 2.6, 0], cast: false }), s.box(0.09, 0.1, 2.1, 'wood', { at: [X, 0.05, 0] }));
  const wall = []; for (const [el, x, y, z] of A) for (let i = 0; i < 60; i++) { const k = 1 - (2 * (i + 0.5)) / 60, a = i * 2.39996, r = Math.sqrt(1 - k * k), d = VR[el] + 1, q = [x + d * r * Math.cos(a), y + d * r * Math.sin(a), z + d * k]; if (q[2] > 0.6 || A.some(([e, u, v, w]) => Math.hypot(q[0] - u, q[1] - v, q[2] - w) < VR[e] + 0.98) || wall.some((m) => Math.hypot(m[0] - q[0], m[1] - q[1], m[2] - q[2]) < 1.15)) continue; wall.push(q); }
  const skin = s.many('ball', wall.length * 2, 'violet', { r: 1, seg: 2, rough: 0.8 }), tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, -0.25, 0)), spin = new THREE.Quaternion(), qq = new THREE.Quaternion(), tumble = new THREE.Quaternion(), v = new THREE.Vector3(), AX = new THREE.Vector3(0, 0, 1), id = new THREE.Quaternion(); root.add(skin.mesh); const lamp = s.glow('gold', 3.2, { opacity: 0.6 }); lamp.position.set(P0.x, P0.y, -1.9); const back = s.ball(1, 'violet', { rough: 0.9 }); back.scale.set(1.25, 1.0, 0.4); back.position.copy(v.set(0, 0, -4.6).applyQuaternion(tilt).multiplyScalar(PS)).add(P0); root.add(back); root.add(lamp);
  wall.forEach((m, i) => { for (const e of [0, 1]) { const l = Math.hypot(...m), k = e ? 1 + 0.95 / l : 1; v.set(m[0] * k, m[1] * k, m[2] * k - e * 0.35).applyQuaternion(tilt).multiplyScalar(PS).add(P0); skin.at(i * 2 + e, v.x, v.y, v.z, PS * (e ? 1.35 : 0.98)); } }); skin.done();
  const place = (right, deg) => { const c = Math.cos((deg * Math.PI) / 180), n = Math.sin((deg * Math.PI) / 180); return A.map(([el, x, y, z]) => [el, x * c - y * n, x * n + y * c, right ? -z : z]); }, hits = (right, deg) => place(right, deg).map(([el, x, y, z]) => wall.findIndex((m) => Math.hypot(x - m[0], y - m[1], z - m[2]) < VR[el] + 0.62)), curve = [false, true].map((r) => Array.from({ length: 73 }, (_, i) => [i * 5, hits(r, i * 5).filter((h) => h >= 0).length]));
  // Carvone without its oxygen is limonene. The spearmint twin (R) gives the limonene of mint oils (S), the caraway twin (S) that of citrus peel (R).
  const LIM = { atoms: [...A.map((a, i) => (i === 7 ? ['H', -1.85, -1.4, -0.95] : a)), ['H', -1.75, -1.0, 0.62]], bonds: [...CARVONE.bonds.map((b) => (b[1] === 7 ? [6, 7, 1] : b)), [6, 25, 1]] }, mol = () => (p.kind === 'carvone' ? CARVONE : LIM), backMol = {}; const flat = (m) => (backMol[m === LIM] ??= { atoms: m.atoms.map(([e, x, y, z]) => [e, x, y, -z]), bonds: m.bonds });
  const far = A.map(([el, x, y, z]) => (Math.min(...A.filter((b) => b[0] === el).map((b) => Math.hypot(b[1] - x, b[2] - y, b[3] + z))) > 0.75 ? 1 : 0)); let dock = 1, lay = 0, clock = 0, bump = [], shown = '', worst = 0;
  const names = [s.label('', () => root.visible && [X - 1.75, 0.45, 0.4], { plain: true }), s.label('', () => root.visible && [X + 1.75, 0.45, 0.4], { plain: true })], stereo = A[4], L = [X - 1.75, 1.75, 0], loc = (a, k) => [X + k * 1.75 + (k > 0 ? -a[1] : a[1]) * SZ, 1.75 + a[2] * SZ, a[3] * SZ];
  s.anchor('centre', () => root.visible && loc(stereo, -1)); s.anchor('mould', () => root.visible && [P0.x + 1.75, P0.y - 0.75, 0.3]); s.anchor('lefthand', () => root.visible && [X - 1.5, 4.3, 0.1]); s.anchor('righthand', () => root.visible && [X + 1.5, 4.3, 0.1]); s.anchor('leftmol', () => root.visible && loc(A[7], -1)); s.anchor('rightmol', () => root.visible && lay < 0.3 && loc(mol().atoms[7], 1)); s.anchor('misfit', () => root.visible && [X + A[9][1] * SZ * 1.25, L[1] + A[9][2] * SZ * 1.25, 1.3 + A[9][3] * SZ * 1.25]); const put = (i) => { const a = place(p.twin === 'right', p.turn)[i]; v.set(a[1], a[2], a[3]).applyQuaternion(tilt).multiplyScalar(PS).add(P0); return [v.x, v.y, v.z]; }; s.anchor('inside', () => root.visible && put(1)); s.anchor('clash', () => root.visible && put(worst));
  return {
    root, start() { dock = 0; }, go() { dock = 0; },
    update(dt, t) {
      dock = Math.min(1, dock + dt / 2.2); lay += ((p.overlay ? 1 : 0) - lay) * Math.min(1, dt * 2.4); hands.forEach((h, i) => h.curl(0.12 + 0.1 * Math.sin(t * 1.1))); const m = mol(), k = smooth(lay);
      pair.begin(); pair.add(m, v.set(X - 1.75 * (1 - k), 1.75, 1.3 * k), id, SZ * (1 + 0.25 * k), { color: k > 0.9 ? (a) => (far[a] ? 'gold' : null) : undefined }); qq.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * k); pair.add(m, v.set(X + 1.75 * (1 - k), 1.75, 1.3 * k + 0.001), qq, SZ * (1 + 0.25 * k) * 1.001, { flip: true, color: k > 0.9 ? (a) => (far[a] ? 'blue' : null) : undefined }); pair.end();
      const right = p.twin === 'right', f = smooth(dock), hit = hits(right, p.turn), live = f > 0.97; bump = hit.map((h) => live && h >= 0); worst = bump[9] ? 9 : bump[8] ? 8 : Math.max(0, bump.indexOf(true)); spin.setFromAxisAngle(AX, (p.turn * Math.PI) / 180); tumble.setFromEuler(new THREE.Euler((1 - f) * 2.5, (1 - f) * 3.2, 0)); qq.copy(tilt).multiply(tumble).multiply(spin); const n = hit.filter((h) => h >= 0).length, lift = right ? 0.08 : 0;
      guest.begin(); guest.add(right ? flat(m) : m, v.set((1 - f) * 1.4, (1 - f) * 2.4, (1 - f) * 7 + lift).applyQuaternion(tilt).multiplyScalar(1).add(P0).add(new THREE.Vector3(0, 0, live && n ? Math.sin(t * 16) * 0.008 : 0)), qq, PS); guest.end();
      const key = `${live}${right}${p.turn}`; if (key !== shown) { shown = key; const touched = new Set(live ? hit : []), red = s.tone('red').clone(), base = s.tone('violet').clone(); wall.forEach((_, i) => { skin.tint(i * 2, touched.has(i) ? red : base); skin.tint(i * 2 + 1, base); }); skin.done(); } const snug = live ? clamp(1 - n / 7, 0, 1) : 0; lamp.material.opacity = 0.75 * snug; lamp.visible = snug > 0.02;
      const carv = p.kind === 'carvone'; names[0].set(carv ? 'spearmint' : 'some pine and mint oils').show(root.visible && lay < 0.5); names[1].set(carv ? 'caraway' : 'orange and lemon peel').show(root.visible && lay < 0.5);
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', !live ? 'On its way to the pocket' : n === 0 ? 'Fits snugly' : n < 5 ? 'Nearly fits' : 'Does not fit'); s.read('b', live ? `${n} of ${A.length} atoms hit the wall` : 'Nothing touches yet'); s.read('c', carv ? (right ? 'Carvone, caraway twin' : 'Carvone, spearmint twin') : right ? 'Limonene, citrus twin' : 'Limonene, mint oil twin'); s.read('d', p.overlay ? `${far.filter(Boolean).length} atoms stay out of line` : 'Same atoms, same bonds, mirrored');
    },
    chart(ctx, box, c) { const right = p.twin === 'right', f = plot(ctx, { ...box, xmin: 0, xmax: 360, ymin: 0, ymax: 26, xlabel: 'turned by', ylabel: 'atoms that hit the wall', series: [{ data: curve[0], color: right ? c.muted : c.accent }, { data: curve[1], color: right ? c.accent : c.muted, dash: [5, 4] }] }); for (const a of [90, 180, 270]) label(ctx, `${a}°`, f.mx(a), f.my(0) + 14, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'line: left twin, dashes: right twin', f.mx(355), f.my(24.4) + 4, { color: c.muted, size: 11, align: 'right' }); dot(ctx, f, p.turn, curve[right ? 1 : 0][Math.round(p.turn / 5)][1], c.hot || c.accent); },
  };
}

// ---------- oil field ----------

function oil(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), W = 9, D = 2.6, F = D / 2, TOP = 4.0, COL = 44, NAMES = { mud: 'dark mud', sandstone: 'porous sandstone', cap: 'dense rock' };
  const slabs = ['stone', ...LAYERS.map((l) => l[4])].map((col, i) => { const g = new THREE.BoxGeometry(W, 1, D, COL, 1, 1), m = s.mesh(g, i ? col : '#8c8378', { rough: 0.95 }); root.add(m); return m; }), sea = s.box(W, 1, D, 'water', { opacity: 0.45, cast: false }), grass = s.box(W, 0.05, D, 'grass', { at: [0, TOP + 0.02, 0] }); root.add(sea, grass);
  const bend = (t) => 0.75 * smooth((t - 70) / 60), edge = (t, i, x) => { const h = thick(t); let d = 0; for (let k = h.length - 1; k >= i; k--) d += h[k]; return TOP - d + bend(t) * Math.min(1, d / 1.4) * Math.exp(-((x / 1.9) ** 2)); }; // top of layer i−1 = bottom of layer i
  const bugs = s.many('ball', 150, 'green', { r: 0.035, seg: 1, cast: false }), grains = s.many('ball', 420, 'rock', { r: 0.04, seg: 1, cast: false }), drops = s.many('ball', 190, 'black', { r: 0.058, seg: 2, cast: false, rough: 0.25 }); root.add(bugs.mesh, grains.mesh, drops.mesh); const B = Array.from({ length: 150 }, () => [rand.range(-4.4, 4.4), rand(), rand.range(-1, 1.32), rand.range(0, 6)]), G = Array.from({ length: 420 }, () => [rand.range(-4.45, 4.45), rand.range(0.04, 0.96), rand.range(0.5, 1.2)]);
  const pool = []; for (let x = -1.9; x <= 1.91; x += 0.125) for (let d = 0.07; d < 0.62; d += 0.115) pool.push([x + rand.gauss() * 0.04, d + rand.gauss() * 0.025]); pool.sort((a, b) => edge(150, 2, b[0]) - b[1] - edge(150, 2, a[0]) + a[1]); const O = pool.slice(0, 190).map((q, i) => ({ q, x: rand.range(-3.6, 3.6), birth: 74 + 58 * (i / 190) + rand.range(-4, 4), v: rand() }));
  const rig = s.group(); for (const k of [-1, 1]) { const leg = s.cyl(0.03, 1.3, 'iron', { at: [k * 0.18, 0.62, 0] }); leg.rotation.z = k * 0.22; rig.add(leg); const back = leg.clone(); back.position.z = -0.35; rig.add(back); } for (const y of [0.25, 0.6, 0.95]) rig.add(s.box(0.62 - y * 0.42, 0.03, 0.36, 'iron', { at: [0, y, -0.17] })); rig.position.set(0, TOP + 0.04, F - 0.1); const pipe = s.cyl(0.035, 1, 'iron'); root.add(rig, pipe);
  const tags = ['mud', 'sandstone', 'cap'].map((k, i) => s.label(NAMES[k], () => root.visible && [-W / 2 + 0.75, (edge(p.age, i, -3.8) + edge(p.age, i + 1, -3.8)) / 2, F + 0.05], { plain: true, priority: 1 })); let drawn = -1, run = false, clock = 0;
  const shape = (t) => { slabs.forEach((m, k) => { const a = m.geometry.attributes.position, i = k - 1; for (let n = 0; n < a.count; n++) { const x = a.getX(n), up = a.getY(n) > (m.mid || 0); (m.up ??= [])[n] ??= up ? 1 : 2; a.setY(n, m.up[n] === 1 ? edge(t, i + 1, x) : k === 0 ? -0.2 : edge(t, i, x)); } a.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.visible = k === 0 || thick(t)[i] > 0.004; }); };
  const where = (o, t) => { const a = clamp((t - o.birth) / 9, 0, 1), b = smooth((t - o.birth - 9) / 14), y0 = (edge(t, 0, o.x) + edge(t, 1, o.x)) / 2, y1 = edge(t, 2, o.x) - 0.08, x = o.x + (o.q[0] - o.x) * b, y = b > 0 ? edge(t, 2, x) - 0.08 - (o.q[1] - 0.07) * b : y0 + (y1 - y0) * a; return [x, y, F + 0.01]; };
  s.anchor('seabed', () => root.visible && [2.6, (edge(p.age, 0, 2.6) + edge(p.age, 1, 2.6)) / 2, F + 0.05]); s.anchor('layer', () => root.visible && [-1.6, (edge(p.age, 0, -1.6) + edge(p.age, 1, -1.6)) / 2, F + 0.05]); s.anchor('plankton', () => root.visible && p.age < 30 && [B[7][0] * 0.4, TOP + 0.35, F]); s.anchor('oildrop', () => { if (!root.visible) return false; const o = O.find((q) => p.age - q.birth > 2 && p.age - q.birth < 8); return o ? where(o, p.age) : [0.6, edge(p.age, 2, 0.6) - 0.2, F]; }); s.anchor('trapped', () => root.visible && p.age > 110 && [0.35, edge(p.age, 2, 0.35) - 0.25, F + 0.06]); s.anchor('cap', () => root.visible && p.age > 60 && [-0.9, (edge(p.age, 2, -0.9) + edge(p.age, 3, -0.9)) / 2, F + 0.05]);
  return {
    root, go() { run = true; s.set('age', 0); },
    update(dt, t) {
      if (run) { const v = Math.min(150, p.age + dt * 10); s.set('age', v); if (v >= 150) run = false; } const T = p.age; if (T !== drawn) { drawn = T; shape(T); G.forEach(([x, k, r], i) => { const lo = edge(T, 1, x), hi = edge(T, 2, x); if (hi - lo < 0.1) grains.hide(i); else { const y = lo + (hi - lo) * k; grains.at(i, x, y, F + 0.03, r * Math.min(1, (hi - lo) / 0.4)); } }); grains.done(); O.forEach((o, i) => { if (T < o.birth) drops.hide(i); else drops.at(i, ...where(o, T), Math.min(1, (T - o.birth) / 3)); }); drops.done(); }
      const wet = 0.75 * (1 - smooth((T - 118) / 22)); sea.visible = wet > 0.02; sea.scale.y = Math.max(0.01, wet); sea.position.set(0, TOP + wet / 2, 0); grass.visible = !sea.visible; B.forEach(([x, f, z, a], i) => { if (wet < 0.1) { bugs.hide(i); return; } const k = (f + t * 0.045) % 1; bugs.at(i, x + Math.sin(t * 0.6 + a) * 0.1, TOP + wet * (1 - k), z, 0.6 + 0.8 * f); }); bugs.done(); rig.visible = pipe.visible = T > 146; const end = edge(T, 2, 0) - 0.2; pipe.scale.y = TOP - end; pipe.position.set(0, (TOP + end) / 2, F + 0.03); tags.forEach((l, i) => l.show(root.visible && thick(T)[i] > 0.25));
      if ((clock += dt) < 0.12) return; clock = 0; const m = made(T); s.read('a', T < 10 ? 'Plankton sinks into the mud' : heat(T) < 60 ? 'Buried deeper and deeper' : T < 140 ? 'Oil forms and moves up' : 'Oil caught under dense rock'); s.read('b', `Dark layer ${fmt(depth(T), 1)} km down, ${fmt(heat(T))} °C`); s.read('c', m < 0.01 ? 'Remains of plankton, no oil yet' : `${fmt(m * 100)} % of the oil has formed`); s.read('d', T > 149 ? 'Today' : `${fmt(150 - T)} million years before today`);
    },
    chart(ctx, box, c) { const f = plot(ctx, { ...box, xmin: 0, xmax: 150, ymin: 0, ymax: 185, xlabel: 'million years', ylabel: 'dark layer, °C', series: [] }); ctx.fillStyle = c.accent; ctx.globalAlpha = 0.16; ctx.fillRect(f.mx(0), f.my(150), f.mx(150) - f.mx(0), f.my(60) - f.my(150)); ctx.globalAlpha = 1; label(ctx, 'warm enough for oil', f.mx(4), f.my(95), { color: c.muted, size: 11 }); ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); for (let T = 0; T <= 150; T += 3) ctx[T ? 'lineTo' : 'moveTo'](f.mx(T), f.my(heat(T))); ctx.stroke(); for (const v of [50, 100]) label(ctx, String(v), f.mx(v), f.my(0) + 14, { color: c.muted, size: 11, align: 'center' }); for (const v of [60, 150]) label(ctx, String(v), f.mx(0) - 6, f.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); dot(ctx, f, p.age, heat(p.age), c.hot || c.accent); },
  };
}

// ---------- refinery ----------

function tower(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), X = -2.7, R = 0.95, HI = 5.4, LENS = [2.75, 2.85, 0], beads = s.many('ball', 700, 'ink', { r: 0.052, seg: 1, cast: false }), show = flock(s, root, 700, 760, 3); root.add(beads.mesh);
  root.add(s.cyl(R, HI, 'glass', { opacity: 0.2, at: [X, HI / 2 + 0.2, 0], cast: false, seg: 48 }), s.cyl(R + 0.12, 0.3, 'iron', { at: [X, 0.12, 0], seg: 48 }), s.ball(R, 'steel', { at: [X, HI + 0.1, 0], opacity: 0.35, cast: false })); for (let i = 0; i < 5; i++) root.add(s.cyl(R * 0.97, HI / 5, new THREE.Color('#3f7fc0').lerp(new THREE.Color('#e0602c'), 1 - i / 4), { opacity: 0.13, at: [X, 0.75 + (i * HI) / 5, 0], cast: false, seg: 40, plain: true }));
  const keys = Object.keys(CUTS), taps = keys.map((k) => { const c = CUTS[k], pipe = s.cyl(0.13, 1.1, 'steel', { at: [X + R + 0.5, c.y, 0], opacity: 0.55, cast: false }); pipe.rotation.z = Math.PI / 2; root.add(pipe, s.cyl(R * 0.9, 0.04, 'steel', { opacity: 0.6, at: [X, c.y - 0.14, 0], cast: false, seg: 40 })); s.label(c.name.toLowerCase(), () => root.visible && [X - R - 0.65, c.y, 0], { plain: true }).show(true); return pipe; }); taps.forEach((t) => { t.material = t.material.clone(); });
  const rim = s.ring(1.95, 0.05, 'accent'); rim.position.set(...LENS); const pane = s.disc(1.95, 'panel', { plain: true, cast: false, opacity: 0.55 }); pane.rotation.set(0, 0, 0); pane.position.set(LENS[0], LENS[1], -0.9); root.add(rim); const ties = [0, 1].map(() => { const r = s.rope(2, 'accent', { r: 0.012 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), fire = flame(s, { size: 1.5 }); fire.position.set(LENS[0], 0.15, 0.4); root.add(fire, s.cyl(0.35, 0.12, 'iron', { at: [LENS[0], 0.06, 0.4] }));
  const M = Array.from({ length: 46 }, (_, i) => { const n = Math.round(1.5 + 26 * rand() ** 1.5), key = n < 5 ? 'gas' : n < 11 ? 'petrol' : n < 14 ? 'jet' : n < 20 ? 'diesel' : 'tar'; return { n, y: CUTS[key].y, f: rand(), r: R * 0.7 * Math.sqrt(rand()), a: rand.range(0, 6.3), v: rand.range(0.8, 1.2) }; }), spots = [[0, 0.05], [0, 1.15], [1.0, 0.6], [1.0, -0.6], [0, -1.15], [-1.0, -0.6], [-1.0, 0.6]], long = [[0, 0], [0, 0.5], [0, -0.5], [0, 1], [0, -1], [0, 1.45], [0, -1.45]], qs = spots.map(() => new THREE.Quaternion()), e = new THREE.Euler(), v = new THREE.Vector3(); let hot = 0, clock = 0, gasAt = false, watch = -1;
  const spread = () => (p.cut === 'gas' || p.cut === 'petrol' ? spots : long), at = (i) => [LENS[0] + spread()[i][0] * 1.12, LENS[1] + spread()[i][1], 0.3];
  s.anchor('column', () => root.visible && [X + 0.3, 4.6, R]); s.anchor('lens', () => root.visible && [LENS[0] + 1.35, LENS[1] + 1.4, 0]); s.anchor('branched', () => root.visible && hot < 0.4 && at(4)); s.anchor('ring', () => root.visible && hot < 0.4 && at(6)); s.anchor('short', () => root.visible && [X + 0.2, 4.95, 0.4]); s.anchor('tap', () => root.visible && [X + R + 0.6, CUTS[p.cut].y + 0.1, 0.1]); s.anchor('smoke', () => root.visible && p.burn && gasAt);
  return {
    root, start() { hot = p.burn ? hot : 0; }, go() { s.set('burn', !p.burn); },
    update(dt, t) {
      let i = 0; for (const m of M) { const k = (m.f + t * 0.05 * m.v) % 1, up = smooth(k / 0.6), out = smooth((k - 0.68) / 0.22), y = 0.5 + (m.y - 0.35) * up - 0.15 * out, x0 = X + Math.cos(m.a) * m.r * (1 - out), z0 = Math.sin(m.a) * m.r * (1 - out), x = x0 + out * (R + 1.05), turn = m.a + t * 0.5 * (1 - out), len = Math.min(m.n, 16), step = 0.066; for (let b = 0; b < len; b++) { const u = (b - (len - 1) / 2) * step, c = Math.cos(turn) * (1 - out) + out, z = Math.sin(turn) * (1 - out); if (i < 700 && k < 0.97) beads.at(i++, x + u * c, y + (b % 2) * 0.035 + Math.sin(t * 2 + b * 0.6 + m.a) * 0.02 * (1 - out), z0 + u * z); } } beads.show(i); beads.done();
      keys.forEach((k, n) => { taps[n].material.color.copy(s.tone(k === p.cut ? 'accent' : 'steel')); }); const c = CUTS[p.cut]; ties.forEach((r, n) => r.set([[X + R + 1.05, c.y, 0], [LENS[0] - (n ? 1.25 : 1.25), LENS[1] + (n ? -1.5 : 1.5), 0]])); hot += ((p.burn ? 1 : 0) - hot) * Math.min(1, dt * 0.9); fire.flicker(t, hot * (0.9 + 0.1 * Math.sin(t * 9)));
      show.begin(); const gone = smooth(hot * 1.6), sp = spread(); c.mols.forEach((m, n) => { qs[n].setFromEuler(e.set(sp === long ? t * 0.4 + n : 0.5 * Math.sin(t * 0.4 + n), 0.35 * Math.sin(t * 0.3 + n * 2), (sp === long ? 0.05 : 0.35) * Math.sin(t * 0.25 + n * 3))); show.add(m, v.set(LENS[0] + sp[n][0] * 1.12 + Math.sin(t * 0.5 + n) * 0.04, LENS[1] + sp[n][1], 0), qs[n], c.size, { k: 1 - gone }); }); const born = smooth((hot - 0.45) / 0.45); for (let n = 0; n < 22; n++) { const k = (n / 22 + t * 0.06) % 1, a = n * 2.4, x = LENS[0] + Math.cos(a) * 1.4 * Math.sqrt((n % 7) / 7 + 0.1), y = LENS[1] - 1.5 + k * 3; const seen = Math.hypot(x - LENS[0], y - LENS[1]) < 1.75; if (n % 2 && seen && watch < 0 && k > 0.3 && k < 0.6) watch = n; if (n === watch) { gasAt = seen && born > 0.5 ? [x, y, Math.sin(a) * 0.5] : false; if (!seen) watch = -1; } if (seen) show.add(n % 2 ? CO2 : WATER, v.set(x, y, Math.sin(a) * 0.5), qs[n % 7], 0.24, { k: born }); } show.end();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', p.burn ? 'Burning: carbon and hydrogen join with oxygen' : `${c.name} runs from the tap`); s.read('b', p.burn && p.cut === 'petrol' ? '1 litre gives about 2.3 kg of carbon dioxide' : `Boils ${c.T.includes('–') ? 'at ' : ''}${c.T}`); s.read('c', p.burn ? 'Carbon dioxide and water' : p.cut === 'tar' ? 'More than 20 carbons, many rings' : `${c.n[0]} to ${c.n[1]} carbons in each molecule`); s.read('d', `Used for: ${c.use.toLowerCase()}`);
    },
    chart(ctx, box, c) { const RANGE = { gas: [-160, 30], petrol: [30, 200], jet: [150, 250], diesel: [200, 350], tar: [350, 550] }, f = plot(ctx, { ...box, xmin: -200, xmax: 600, ymin: 0, ymax: 5, xlabel: 'boils at, °C', series: [] }); keys.forEach((k, i) => { const [a, b] = RANGE[k], y = f.my(4.75 - i); ctx.fillStyle = k === p.cut ? c.accent : c.muted; ctx.globalAlpha = k === p.cut ? 1 : 0.45; ctx.fillRect(f.mx(a), y, f.mx(b) - f.mx(a), (f.my(0) - f.my(5)) / 5 - 7); ctx.globalAlpha = 1; label(ctx, CUTS[k].name.toLowerCase(), i > 3 ? f.mx(a) - 6 : f.mx(b) + 6, y + 10, { color: c.muted, size: 11, align: i > 3 ? 'right' : 'left' }); }); for (const T of [0, 200, 400]) label(ctx, String(T), f.mx(T), f.my(0) + 14, { color: c.muted, size: 11, align: 'center' }); },
  };
}
