// The smallest particles. Shelf: the seventeen of the standard model with measured masses. Proton: three quarks on
// gluon springs; pulling one out follows the measured law (energy grows with distance) until a new pair is made.
// Collider: collisions with true decay kinematics; tracks bend in the magnetic field of the detector by momentum.
// Rain: muons made high in the air, their survival worked out with and without the slowing of fast clocks.
import { fmt, clamp, plot, label } from '../kit.js';
import { cloud, house, person, table, tree } from '../sim/props.js';

// name, sign, row and column on the shelf, mass in MeV, charge, year found, what it is good for
const LIST = [
  ['up quark', 'u', 0, 0, 2.2, '+2/3', 1968, 'Two of them in every proton'], ['down quark', 'd', 1, 0, 4.7, '−1/3', 1968, 'Two of them in every neutron'], ['electron', 'e', 2, 0, 0.511, '−1', 1897, 'Outer part of every atom'], ['electron neutrino', 'νₑ', 3, 0, 1e-7, '0', 1956, 'Billions cross your thumb each second'],
  ['charm quark', 'c', 0, 1, 1270, '+2/3', 1974, 'Lives a millionth of a millionth of a second'], ['strange quark', 's', 1, 1, 93, '−1/3', 1968, 'First met in particles from space'], ['muon', 'µ', 2, 1, 105.7, '−1', 1936, 'A heavy electron, rains from the sky'], ['muon neutrino', 'νµ', 3, 1, 1e-7, '0', 1962, 'Born together with a muon'],
  ['top quark', 't', 0, 2, 172700, '+2/3', 1995, 'Almost as heavy as a gold atom'], ['bottom quark', 'b', 1, 2, 4180, '−1/3', 1977, 'The Higgs likes to turn into it'], ['tau', 'τ', 2, 2, 1777, '−1', 1975, 'The heaviest cousin of the electron'], ['tau neutrino', 'ντ', 3, 2, 1e-7, '0', 2000, 'The last of the matter particles to be seen'],
  ['gluon', 'g', 0, 3.4, 0, '0', 1979, 'Holds quarks together'], ['photon', 'γ', 1, 3.4, 0, '0', 1905, 'Light, and all electric and magnetic pushes'], ['W boson', 'W', 2, 3.4, 80377, '±1', 1983, 'Turns one kind of particle into another'], ['Z boson', 'Z', 3, 3.4, 91188, '0', 1983, 'Lets neutrinos touch matter, very rarely'], ['Higgs boson', 'H', 1.5, 4.5, 125250, '0', 2012, 'Sign of the field that gives particles their mass'],
];
const mass = (m) => (m === 0 ? 'no mass' : m < 1e-3 ? 'less than a millionth of an electron' : m < 1000 ? `${fmt(m, m < 10 ? 1 : 0)} MeV` : `${fmt(m / 1000, m < 1e4 ? 1 : 0)} GeV`);
const HC = 0.1973, TENSION = 0.9; // GeV·fm; GeV per fm
/** Energy in GeV that is stored between two quarks r femtometres apart (Cornell potential). */
export const stretch = (r) => TENSION * r - (4 / 3) * 0.3 * HC / Math.max(0.12, r);
/** Share of muons born at height h (km) that reach the ground. E in GeV; about 0.13 GeV is lost in every kilometre of air. */
export const arrive = (E, h, slow = true) => { let P = 1, e = E, step = h / 60; for (let i = 0; i < 60; i++) { e -= 0.13 * step; if (e < 0.2) return 0; const g = e / 0.1057, b = Math.sqrt(1 - 1 / (g * g)); P *= Math.exp(-step / (0.6586 * b * (slow ? g : 1))); } return P; };

export default {
  id: 'particles',
  label: 'A wooden cabinet with seventeen compartments, one for each particle that everything is built from',
  shadow: 7,
  views: {
    home: { from: [0.8, 3, 9.8], at: [0.05, 2.05, 0] },
    first: { from: [-2.2, 2.6, 5.4], at: [-2.25, 2.05, 0] },
    right: { from: [2.2, 2.6, 6.2], at: [2.0, 2.05, 0] },
    proton: { from: [0.5, 2.8, 8.6], at: [0.35, 1.9, 0] },
    near: { from: [-0.6, 2.4, 5.6], at: [-0.75, 1.95, 0] },
    ring: { from: [0.3, 4.2, 11.4], at: [0.1, 1.45, 0] },
    detector: { from: [2.6, 3.3, 8.4], at: [1.35, 1.95, 0] },
    beam: { from: [-3.2, 3.6, 6.4], at: [-3.3, 0.5, 0] },
    rain: { from: [0.4, 3.6, 12.4], at: [0.1, 2.55, 0] },
    ground: { from: [-1.6, 1.7, 6.2], at: [-1.75, 1.0, 0] },
    chamber: { from: [2.7, 2.9, 5.2], at: [2.75, 0.95, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'shelf', options: [{ value: 'shelf', label: 'All particles', view: 'home' }, { value: 'proton', label: 'Inside a proton', view: 'proton' }, { value: 'ring', label: 'Collider', view: 'ring' }, { value: 'rain', label: 'Rain from space', view: 'rain' }] },
    pick: { label: 'Particle', min: 1, max: 17, step: 1, value: 1, when: (p) => p.mode === 'shelf' },
    light: { label: 'Light up', value: 'you', options: [{ value: 'all', label: 'All' }, { value: 'you', label: 'What you are made of' }, { value: 'force', label: 'The messengers' }], when: (p) => p.mode === 'shelf' },
    weigh: { label: 'Size shows the mass', value: false, when: (p) => p.mode === 'shelf' },
    core: { label: 'Build a', value: 'p', options: [{ value: 'p', label: 'Proton' }, { value: 'n', label: 'Neutron' }], when: (p) => p.mode === 'proton' },
    pull: { label: 'Pull one quark out', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'proton' },
    beam: { label: 'Energy of each beam', min: 0.45, max: 6.8, step: 0.05, value: 6.8, unit: 'TeV', digits: 2, when: (p) => p.mode === 'ring' },
    event: { label: 'What comes out', value: 'jets', options: [{ value: 'jets', label: 'Two jets' }, { value: 'z', label: 'Z into two muons' }, { value: 'higgs', label: 'Higgs' }], when: (p) => p.mode === 'ring' },
    energy: { label: 'Energy of the muon', min: 1, max: 20, step: 0.5, value: 6, unit: 'GeV', digits: 1, when: (p) => p.mode === 'rain' },
    slowClock: { label: 'Fast clocks run slow (relativity)', value: true, when: (p) => p.mode === 'rain' },
  },
  actions: { smash: { label: 'Collide', primary: true }, collect: 'Collect 200 rare events', again: 'Start again' },
  readouts: { a: { shelf: 'Particle', proton: 'Made of', ring: 'Protons', rain: 'Muons' }, b: { shelf: 'Mass', proton: 'Charge', ring: 'Magnets', rain: 'They live' }, c: { shelf: 'Compare', proton: 'The pull', ring: 'This collision', rain: 'They arrive' }, d: { shelf: 'Good to know', proton: 'Result', ring: 'Result', rain: 'In the chamber' } },
  notes: {
    cell: { title: 'One compartment, one particle', text: 'Click any of them. As far as we know, none has parts of its own.' },
    quark: { title: 'A quark', text: 'It carries a “colour charge” that keeps changing. Together the three colours cancel.' },
    gluon: { title: 'Gluons', text: 'Drawn as springs. They pull harder than any other force in nature.' },
    tracker: { title: 'Tracker', text: 'Thin layers that note where a charged particle passes. A magnet bends its path.' },
    muonwall: { title: 'Muon chambers', text: 'Only muons get this far through metres of metal.' },
    hand: { title: 'You', text: 'About one muon goes through a surface the size of your hand every second.' },
    mist: { title: 'Cloud chamber', text: 'Cold alcohol vapour. Drops form along the way of every charged particle, like a trail behind a plane.' },
  },
  anchors: ['family', 'higgs', 'messenger', 'string', 'newborn', 'bunch', 'point', 'track', 'block', 'birth', 'shower', 'fat'],
  chart: { height: 150, label: 'Mass, energy of the string, a histogram, or how many arrive' },

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    const scenes = { shelf: shelf(s), proton: proton(s), ring: ring(s), rain: rain(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, light: () => scenes.shelf.paint(), weigh: () => scenes.shelf.paint(), pick: () => scenes.shelf.paint(), core: () => scenes.proton.start(), event: () => scenes.ring.start() },
      act: { smash() { s.set('mode', 'ring'); scenes.ring.fire(); }, collect() { s.set('mode', 'ring'); s.set('event', 'higgs'); scenes.ring.collect(200); }, again: () => scenes[p.mode].start(true) },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, col, r = 6) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
/** A coil between two points, for gluons: returns the points of the wire. */
function coilPoints(THREE, a, b, turns, r, n, out) {
  const d = new THREE.Vector3().subVectors(b, a), u = new THREE.Vector3(0.3, 1, 0.2).cross(d).normalize(), v = new THREE.Vector3().crossVectors(d, u).normalize();
  for (let i = 0; i <= n; i++) { const f = i / n, e = Math.sin(Math.min(1, f * 6, (1 - f) * 6) * 1.5708) * r, w = f * turns * 6.283; out[i].copy(a).addScaledVector(d, f).addScaledVector(u, Math.cos(w) * e).addScaledVector(v, Math.sin(w) * e); }
  return out;
}

// ---------- 1. the cabinet ----------

function shelf(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 1.02, H = 0.92, X0 = -2.62, Y0 = 3.62;
  root.add(table(s, { w: 9.4, d: 2.6, h: 0.14, y: 0, name: 'darkwood' }));
  // Cabinet: frame with a cornice and a plinth, boards between the compartments, felt at the back.
  const L = 6.3, T = 4.12, cx = 0.07, wood = (w, h, d, x, y, z, o = {}) => root.add(s.box(w, h, d, 'wood', { at: [x, y, z], r: 0.018, ...o }));
  wood(L, 0.1, 0.72, cx, 0.42, 0); wood(L, 0.08, 0.72, cx, T, 0); wood(0.1, T - 0.36, 0.72, cx - L / 2 + 0.05, (T + 0.38) / 2, 0); wood(0.1, T - 0.36, 0.72, cx + L / 2 - 0.05, (T + 0.38) / 2, 0); root.add(s.box(L + 0.24, 0.3, 0.86, 'darkwood', { at: [cx, 0.2, 0], r: 0.03 }), s.box(L + 0.2, 0.1, 0.84, 'darkwood', { at: [cx, T + 0.08, 0], r: 0.03 }), s.box(L + 0.34, 0.06, 0.92, 'darkwood', { at: [cx, T + 0.16, 0], r: 0.02 }));
  root.add(s.box(3.12, 3.62, 0.03, '#2f4a63', { at: [-1.6, 2.27, -0.33], tex: 'fabric', texSize: 0.35, r: 0 }), s.box(1.05, 3.62, 0.03, '#6b3f4d', { at: [0.87, 2.27, -0.33], tex: 'fabric', texSize: 0.35, r: 0 }), s.box(1.62, 3.62, 0.03, '#6b5a2e', { at: [2.33, 2.27, -0.33], tex: 'fabric', texSize: 0.35, r: 0 }));
  root.add(s.box(L - 0.05, 3.7, 0.03, 'darkwood', { at: [cx, 2.27, -0.35], r: 0 }));
  for (let i = 1; i < 4; i++) { wood(4.55, 0.045, 0.62, -0.88, Y0 + 0.42 - i * H, 0); } for (const x of [-2.1, -1.08]) wood(0.045, 3.62, 0.62, x, 2.27, 0); for (const x of [-0.05, 0.32, 1.42]) wood(0.06, 3.62, 0.68, x, 2.27, 0); wood(1.72, 0.045, 0.62, 2.3, 1.55, 0); wood(1.72, 0.045, 0.62, 2.3, 2.98, 0);
  root.add(s.box(0.31, 3.62, 0.6, 'wood', { at: [0.135, 2.27, 0], r: 0 })); for (const x of [-2.9, 3.05]) for (const z of [0.25]) root.add(s.ball(0.07, 'gold', { at: [x, 0.04, z] }));
  const COLOR = { u: '#d2543c', c: '#d2543c', t: '#d2543c', d: '#d98a35', s: '#d98a35', b: '#d98a35', e: '#4f8fc9', 'µ': '#4f8fc9', 'τ': '#4f8fc9' }, cells = LIST.map(([name, sign, r, k, m], i) => {
    const higgs = sign === 'H', x = higgs ? 2.32 : k > 3 ? 0.87 : X0 + k * W, y = higgs ? 2.22 : Y0 - r * H, g = s.group(); g.position.set(x, y, 0.05); root.add(g); let body;
    // Matter as balls; neutrinos hardly visible; messengers in the shape of what they carry.
    if (sign === 'g') { body = s.group(s.tube(Array.from({ length: 49 }, (_, j) => [(j / 48 - 0.5) * 0.62, Math.cos(j * 0.785) * 0.11, Math.sin(j * 0.785) * 0.11]), 0.028, 'green', { seg: 200 })); } else if (sign === 'γ') { body = s.group(s.tube(Array.from({ length: 41 }, (_, j) => { const u = j / 40 - 0.5; return [u * 0.74, Math.sin(u * 38) * 0.17 * Math.exp(-((u * 3.4) ** 2)), 0]; }), 0.026, 'yellow', { seg: 200 })); }
    else if (sign === 'W' || sign === 'Z') body = s.group(s.mesh(new THREE.DodecahedronGeometry(0.24), sign === 'W' ? 'violet' : 'copper', { rough: 0.3, metal: 0.5, flat: true })); else if (higgs) body = s.group(s.ball(0.27, 'gold', { rough: 0.25 }), s.glow('sun', 1.5, { opacity: 0.5, add: false }), ...[0, 1, 2].map((j) => s.ring(0.42 + j * 0.09, 0.008, 'gold', { rot: [1.2 + j * 0.5, j * 0.9, 0], cast: false })));
    else if (sign.startsWith('ν')) body = s.group(s.ball(0.17, 'ice', { opacity: 0.28, cast: false }), s.ball(0.045, 'ice')); else body = s.group(s.ball(0.23, COLOR[sign], { rough: 0.35 }));
    const foot = s.cyl(0.11, 0.05, 'gold', { at: [0, -0.375, 0], top: 0.07 }), pin = s.cyl(0.012, 0.26, 'gold', { at: [0, -0.24, 0] }), lamp = s.glow('white', 1, { opacity: 0, add: false }); lamp.position.z = -0.22; g.add(lamp, body, foot, pin);
    const frame = s.group(...[[0, 0.41, 0.9, 0.03], [0, -0.41, 0.9, 0.03]].map(([a, b, w, h]) => s.box(w * (higgs ? 1.6 : 1), h, 0.03, 'sun', { at: [a, b * (higgs ? 1.55 : 1), 0.27], r: 0, glow: 0.5, cast: false })), ...[-1, 1].map((q) => s.box(0.03, 0.82 * (higgs ? 1.55 : 1), 0.03, 'sun', { at: [q * 0.45 * (higgs ? 1.6 : 1), 0, 0.27], r: 0, glow: 0.5, cast: false }))); g.add(frame);
    s.onClick(g, () => { s.set('mode', 'shelf'); s.set('pick', i + 1); }); s.label(sign, () => root.visible && [x + (higgs ? 0.5 : 0.33), y + (higgs ? 0.48 : 0.29), 0.3], { side: 'center', priority: 1 });
    return { g, body, frame, lamp, m, x, y, base: body.scale.x, higgs, size: 1 };
  });
  s.label('three families of matter', () => root.visible && [-1.6, 4.4, 0.3], { side: 'top' }); s.label('messengers', () => root.visible && [0.87, 4.4, 0.3], { side: 'top' });
  const on = (i) => p.light === 'all' || (p.light === 'you' ? [0, 1, 2, 12, 13].includes(i) : i >= 12), now = () => clamp(Math.round(p.pick) - 1, 0, 16); let clock = 1;
  s.anchor('cell', () => root.visible && [cells[now()].x - 0.15, cells[now()].y + 0.1, 0.3]); s.anchor('family', () => root.visible && [-0.58, 2.7, 0.35]); s.anchor('higgs', () => root.visible && [2.32, 2.3, 0.35]); s.anchor('messenger', () => root.visible && [0.87, 2.72, 0.3]);
  return {
    root,
    start() { this.paint(); },
    paint() { cells.forEach((c, i) => { c.frame.visible = i === now(); c.lamp.material.opacity = on(i) ? 0.55 : 0; c.want = p.weigh ? (c.m ? clamp(0.16 * c.m ** 0.165, 0.12, 1.25) : 0.12) : on(i) ? 1 : 0.62; }); },
    chart(ctx, w, h, c) {
      const X = (m) => 46 + ((Math.log10(Math.max(m, 1e-7)) + 7) / 13) * (w - 70); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, h - 34); ctx.lineTo(w - 18, h - 34); ctx.stroke(); const seen = []; LIST.forEach(([, sign, , , m], i) => { if (!m) return; const x = X(m) + (m < 1e-6 ? (i - 3) * 2.2 : 0); let lift = 0; while (seen.some(([a, b]) => Math.abs(a - x) < 17 && b === lift)) lift += 1; seen.push([x, lift]); const y = h - 44 - lift * 19; dot(ctx, x, y, i === now() ? c.hot : i > 11 ? c.warn : c.accent, i === now() ? 6 : 4); label(ctx, sign, x, y - 8, { color: i === now() ? c.hot : c.ink, size: 11, align: 'center' }); });
      label(ctx, w < 520 ? 'mass: each mark is × 100' : 'mass: from one mark to the next a hundred times more', 46, 20, { color: c.muted, size: 12 }); ctx.strokeStyle = c.muted; for (let k = -7; k <= 5; k += 2) { ctx.beginPath(); ctx.moveTo(X(10 ** k), h - 38); ctx.lineTo(X(10 ** k), h - 30); ctx.stroke(); } for (const [m, n] of [[0.511, 'electron'], [938, 'proton'], [180000, 'gold atom']]) { ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(X(m), h - 34); ctx.lineTo(X(m), h - 28); ctx.stroke(); label(ctx, n, X(m), h - 15, { color: c.muted, size: 11, align: 'center' }); } label(ctx, 'neutrinos: below here', 46, h - 15, { color: c.muted, size: 11 });
    },
    update(dt, t) {
      cells.forEach((c, i) => { c.size += (c.want - c.size) * Math.min(1, dt * 4); c.body.scale.setScalar(c.size * (i === now() ? 1 + 0.05 * Math.sin(t * 3) : 1)); c.body.rotation.y = t * (i === now() ? 0.9 : 0.25) + i; });
      if ((clock += dt) < 0.15) return; clock = 0; const [name, sign, , , m, q, year, use] = LIST[now()]; s.read('a', `${name[0].toUpperCase()}${name.slice(1)} (${sign}), charge ${q}`); s.read('b', mass(m)); s.read('c', m > 900 ? `As heavy as ${fmt(m / 938, m < 9000 ? 1 : 0)} protons` : m > 0.6 ? `As heavy as ${fmt(m / 0.511, m < 5 ? 1 : 0)} electrons` : m > 0.1 ? 'The lightest particle with a charge' : m ? 'Nobody has been able to weigh it yet' : 'Always moves at the speed of light'); s.read('d', `${use}. Found: ${year}`);
    },
  };
}

// ---------- 2. three quarks that cannot part ---------- (1 fm = 1.35 units)

function proton(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(10), F = 1.35, C = new THREE.Vector3(-0.95, 1.95, 0), V3 = THREE.Vector3;
  const bag = s.ball(1.12, 'violet', { opacity: 0.13, cast: false, seg: 56 }), RGB = ['#d8432f', '#3f9a4e', '#3a6fc4']; bag.position.copy(C); root.add(bag);
  const ball = (r) => { const b = s.ball(r, 'white', { rough: 0.32 }); b.material = b.material.clone(); root.add(b); return b; }, Q = [0, 1, 2].map((i) => ({ m: ball(0.21), at: new V3(), col: i, a: i * 2.1, tag: null })), pair = [ball(0.21), ball(0.21)], blank = Array.from({ length: 65 }, () => new V3());
  Q.forEach((q, i) => { q.tag = s.label('', () => root.visible && q.m, { side: 'center', plain: true, priority: 2 }); q.i = i; }); const tagNew = pair.map((m) => s.label('', () => root.visible && m.visible && m, { side: 'center', plain: true, priority: 2 }));
  const springs = [0, 1, 2].map(() => { const r = s.rope(64, 'green', { r: 0.02, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), extra = s.rope(64, 'green', { r: 0.02, cast: false }); root.add(extra.bodies.mesh, extra.joints.mesh);
  // Pairs that pop up and vanish all the time in the field between the quarks.
  const seaN = 26, sea = s.many('ball', seaN * 2, 'grey', { r: 0.055, seg: 2, cast: false }); root.add(sea.mesh); const S = Array.from({ length: seaN }, () => ({ k: rand(), at: new V3(), d: new V3() })), spawn = (o) => { o.k = 1; o.at.set(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(rand() ** 0.4 * 0.92); o.d.set(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(0.11); }; S.forEach(spawn);
  // Where the mass comes from: a glass tube filled with energy, the quarks' own mass as a thin layer at the bottom.
  const TX = 3.55, tube = s.group(s.cyl(0.33, 2.6, 'glass', { open: true, opacity: 0.2, side: 'double', cast: false, at: [0, 1.62, 0] }), s.cyl(0.42, 0.3, 'darkwood', { at: [0, 0.16, 0] }), s.cyl(0.36, 0.06, 'gold', { at: [0, 2.94, 0] }), s.cyl(0.29, 2.54, 'violet', { at: [0, 1.62, 0], opacity: 0.55, cast: false }), s.cyl(0.3, 0.035, 'hot', { at: [0, 0.35, 0], cast: false })); tube.position.x = TX; root.add(tube); s.label('motion and gluons: 99 %', () => root.visible && [TX - 0.36, 2.1, 0.2], { side: 'left', plain: true }); s.label('quarks alone: 1 %', () => root.visible && [TX - 0.36, 0.36, 0.2], { side: 'left', plain: true, priority: 3 });
  let stretchTo = 0, clock = 1, swap = 0, broken = 0, gone = 0; const kinds = () => (p.core === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd']), BREAK = 1.35, HOME = 0.55;
  s.anchor('quark', () => root.visible && Q[0].at.clone().add(new V3(0.05, 0.12, 0.18))); s.anchor('gluon', () => root.visible && Q[0].at.clone().add(Q[1].at).multiplyScalar(0.5).add(new V3(0, 0.05, 0.1))); s.anchor('string', () => root.visible && stretchTo > 0.3 && !broken && Q[2].at.clone().lerp(C, 0.45)); s.anchor('newborn', () => root.visible && broken > 0 && pair[1]);
  return {
    root,
    start() { stretchTo = 0; broken = 0; gone = 0; },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 2, ymin: -0.6, ymax: 1.9, series: [{ data: Array.from({ length: 60 }, (_, i) => { const r = 0.14 + i * 0.0316; return [r, stretch(r)]; }), color: c.good, width: 2.8 }, { data: Array.from({ length: 60 }, (_, i) => { const r = 0.02 + i * 0.0336; return [r, Math.max(-0.6, -0.00144 / r)]; }), color: c.muted, width: 1.6, dash: [4, 4] }] });
      label(ctx, 'energy between two quarks, GeV', 54, 22, { color: c.good, size: 12 }); label(ctx, w < 520 ? 'electric pull: nearly nothing' : 'electric pull at the same distance: nearly nothing', w - 20, my(0) - 7, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'distance, 0 to 2 millionths of a millionth of a millimetre →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); const r = broken ? HOME : HOME + stretchTo; dot(ctx, mx(r), my(stretch(r)), c.hot);
      ctx.strokeStyle = c.hot; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(mx(BREAK), my(-0.6)); ctx.lineTo(mx(BREAK), my(stretch(BREAK))); ctx.stroke(); ctx.setLineDash([]); label(ctx, w < 520 ? 'breaks here' : 'here the string breaks', mx(BREAK) + 6, my(-0.42), { color: c.hot, size: 11 });
    },
    update(dt, t) {
      const want = p.pull / 100; if (!broken) { stretchTo += (want * 0.95 - stretchTo) * Math.min(1, dt * 1.6); if (HOME + stretchTo > BREAK) { broken = 0.001; gone = 0; s.announce('The string breaks. A new quark and an antiquark appear.'); } } else { broken += dt; stretchTo *= Math.exp(-dt * 5); gone += dt; if (want < 0.05 && broken > 1) { broken = 0; } }
      swap += dt * 1.1; const turn = Math.floor(swap), mixf = clamp((swap - turn) * 4, 0, 1), order = [[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 1, 0], [2, 0, 1], [0, 2, 1]], col = (i, k) => new THREE.Color(RGB[order[k % 6][i]]), K = kinds(), calm = 1 - Math.min(1, stretchTo * 2);
      const free = new V3(3.7, 0.85, 0).normalize(), flight = broken ? 0.9 + 1.5 * (1 - Math.exp(-gone * 0.7)) : 0; Q.forEach((q, i) => {
        const w = 0.9 + i * 0.17; q.at.set(Math.cos(t * w + q.a) * 0.62, Math.sin(t * w * 1.13 + q.a * 1.7) * 0.6, Math.sin(t * w * 0.77 + q.a) * 0.5);
        if (i === 2 && !broken) q.at.multiplyScalar(calm).addScaledVector(free, stretchTo * F * 1.9 + (1 - calm) * 0.45); if (i === 2 && broken) q.at.copy(free).multiplyScalar(1.3 + flight); q.at.add(C); q.m.position.copy(q.at); q.m.material.color.copy(col(i, turn)).lerp(col(i, turn + 1), broken && i === 2 ? 0 : mixf); q.tag.set(K[i]);
      });
      pair.forEach((m) => { m.visible = Boolean(broken); }); if (broken) { const e = Math.min(1, gone * 3), back = new V3(Math.cos(t * 1.24 + 4.2) * 0.62, Math.sin(t * 1.4 + 7.1) * 0.6, Math.sin(t + 4.2) * 0.5); pair[0].position.copy(C).addScaledVector(free, 1.1 * (1 - e)).add(back.multiplyScalar(e)); pair[1].position.copy(Q[2].at).addScaledVector(free, -0.42).add(new V3(0, Math.sin(t * 4) * 0.12, Math.cos(t * 4) * 0.12)); pair[0].material.color.copy(col(2, turn)).lerp(col(2, turn + 1), mixf); pair[1].material.color.copy(col(2, turn)).lerp(s.tone('white'), 0.55); tagNew[0].set(K[2]); tagNew[1].set(`anti-${K[2]}`); }
      const ends = [[Q[0].at, Q[1].at], [Q[1].at, broken ? pair[0].position : Q[2].at], [broken ? pair[0].position : Q[2].at, Q[0].at]], far = !broken && stretchTo > 0.35; springs.forEach((r, i) => { r.set(coilPoints(THREE, ends[i][0], ends[i][1], far && i ? 15 : 7, far && i ? 0.05 : 0.075, 64, blank)); }); if (broken) extra.set(coilPoints(THREE, pair[1].position, Q[2].at, 5, 0.06, 64, blank)); extra.show(broken);
      S.forEach((o, i) => { o.k -= dt * 1.6; if (o.k < 0) spawn(o); const g = Math.sin(clamp(o.k, 0, 1) * Math.PI), a = C.x + o.at.x, b = C.y + o.at.y, c = C.z + o.at.z; sea.at(i * 2, a + o.d.x * g, b + o.d.y * g, c + o.d.z * g, g).at(i * 2 + 1, a - o.d.x * g, b - o.d.y * g, c - o.d.z * g, g); }); sea.done(); bag.scale.setScalar(1 + 0.02 * Math.sin(t * 5));
      if ((clock += dt) < 0.15) return; clock = 0; const r = HOME + stretchTo, up = K.filter((k) => k === 'u').length; s.read('a', `${p.core === 'p' ? 'Proton' : 'Neutron'}: ${up} up (+2/3 each), ${3 - up} down (−1/3 each)`); s.read('b', `${p.core === 'p' ? '+1' : '0'} together`); s.read('c', broken ? 'A new pair was made out of the energy' : `${fmt(TENSION * 1.602e5 / 9.81 / 1000)} tonnes, however far apart`); s.read('d', broken ? 'No single quark: a pion flies away' : stretchTo > 0.1 ? `${fmt(stretch(r) - stretch(HOME), 2)} GeV put in so far` : 'Three quarks, held together');
    },
  };
}

// ---------- 3. ring and detector ---------- (detector: 1 unit = 3 m)

function ring(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(125), V3 = THREE.Vector3, RC = [-3.35, 0.14], RR = 1.5;
  // The landscape above the ring, with the lake and the ring drawn on the ground.
  root.add(s.cyl(1.95, 0.24, 'soil', { at: [RC[0], 0, 0], seg: 72, texSize: 0.8 }), s.cyl(1.95, 0.03, 'grass', { at: [RC[0], 0.13, 0], seg: 72, texSize: 0.8 })); const lake = s.disc(0.75, 'water', { rough: 0.1 }); lake.scale.set(1.5, 0.42, 1); lake.position.set(RC[0] + 0.85, 0.152, 1.1); lake.rotation.z = 0.7; root.add(lake);
  root.add(s.sculpt([{ limb: [[-1.5, 0, 0], [1.4, 0, 0]], r: [0.2, 0.16] }, { ball: [-0.7, 0.16, 0], r: [0.42, 0.28, 0.2] }, { ball: [0.4, 0.13, 0.02], r: [0.5, 0.24, 0.2] }], 'leaf', { cell: 0.06, melt: 0.14, at: [RC[0] - 0.55, 0.12, -1.45], rot: [0, 0.35, 0] }));
  for (const [x, z, h] of [[-0.55, 0.25, 0.34], [0.2, -0.55, 0.3], [-0.2, 0.75, 0.3], [0.65, 0.05, 0.28], [-0.8, -0.35, 0.32]]) { const w = tree(s, { h, seed: x * 9 }); w.position.set(RC[0] + x, 0.14, z); root.add(w); } for (const [x, z] of [[0.15, 0.3], [-0.2, -0.05]]) { const hs = house(s, { w: 0.24, h: 0.15, d: 0.18 }); hs.position.set(RC[0] + x, 0.14, z); hs.rotation.y = x * 5; root.add(hs); }
  root.add(s.ring(RR, 0.05, 'steel', { at: [RC[0], 0.18, 0], rot: [Math.PI / 2, 0, 0], seg: 120 }), s.ring(RR, 0.053, 'physics', { at: [RC[0], 0.18, 0], rot: [Math.PI / 2, 0, 0], seg: 120, opacity: 0.5, cast: false })); const HOT = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]; HOT.forEach((a) => root.add(s.cyl(0.13, 0.26, 'red', { at: [RC[0] + Math.cos(a) * RR, 0.2, Math.sin(a) * RR], rot: [Math.PI / 2, 0, -a], seg: 24 })));
  const bunch = s.many('ball', 28, 'hot', { r: 0.035, seg: 2, cast: false }); root.add(bunch.mesh); for (let i = 0; i < 28; i++) bunch.tint(i, i % 2 ? 'hot' : 'cold'); s.label('ring, 27 km round', () => root.visible && [RC[0], 0.2, 1.95], { side: 'bottom', plain: true });
  // The detector, cut open: layers like an onion around the beam, which runs along x. Built of wedges with gaps.
  const D = [1.45, 1.95, 0], det = s.group(); det.position.set(...D); root.add(det); const GAP0 = -0.97, OPEN = 3.3; // the open half looks to the front and up
  const wedge = (r1, r2, len, n, name, gap, opt) => { const list = [], total = Math.PI * 2 - OPEN, step = total / n; for (let i = 0; i < n; i++) { const a = GAP0 + OPEN + i * step + gap / 2, g = new THREE.LatheGeometry([[r1, -len / 2], [r2, -len / 2], [r2, len / 2], [r1, len / 2], [r1, -len / 2]].map(([x, y]) => new THREE.Vector2(x, y)), s.low ? 3 : 7, a, step - gap).toNonIndexed(); g.computeVertexNormals(); for (const e of [0, 1]) { const q = a + e * (step - gap), c = new THREE.PlaneGeometry(r2 - r1, len).translate((r1 + r2) / 2, 0, 0).rotateY(q - Math.PI / 2).toNonIndexed(); list.push(c); } list.push(g); } const m = s.mesh(THREE.mergeGeometries(list.map((g) => { g.deleteAttribute('uv'); return g; })), name, { side: 'double', ...opt }); m.rotation.z = Math.PI / 2; det.add(m); return m; };
  for (const r of [0.06, 0.12, 0.19, 0.27, 0.35]) wedge(r, r + 0.012, 1.55, 14, '#c9b98a', 0.1, { rough: 0.5, cast: false }); wedge(0.43, 0.56, 1.95, 16, 'teal', 0.035, { rough: 0.35 }); wedge(0.61, 0.92, 2.25, 12, '#b98a3e', 0.04, { rough: 0.45, metal: 0.4 }); wedge(0.98, 1.16, 2.6, 6, 'zinc', 0.02, { rough: 0.3 });
  for (const [a, b] of [[1.28, 1.5], [1.62, 1.86], [1.98, 2.24]]) wedge(a, b, 3.1, 12, '#a93a32', 0.03, { rough: 0.55 }); for (const r of [1.21, 1.545, 1.905, 2.28]) wedge(r, r + 0.045, 3, 12, '#d9d4c4', 0.12, { rough: 0.6 }); det.add(s.cyl(0.028, 4.6, 'steel', { rot: [0, 0, Math.PI / 2], opacity: 0.55, cast: false }));
  root.add(s.box(3.6, 0.14, 2.4, 'concrete', { at: [D[0], 0.02, 0] })); for (const x of [-1.2, 0, 1.2]) for (const z of [-0.8, 0.8]) root.add(s.box(0.35, 0.42, 0.3, '#a93a32', { at: [D[0] + x, 0.2, z * 1.0] })); [0, 1].forEach((k) => { const r = s.rope(1, 'muted', { r: 0.01, cast: false }); r.set([[RC[0] + RR, 0.32, 0], [D[0] - 1.55, D[1] + (k ? -1.6 : 1.9), 0.4]]); root.add(r.bodies.mesh, r.joints.mesh); });
  // Tracks as short pieces of wire; energy left in the thick layers as glowing blocks.
  const SEG = s.low ? 420 : 900, wire = s.many(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), SEG, 'white', { cast: false, plain: true }), block = s.many(new THREE.BoxGeometry(1, 1, 1), 60, 'yellow', { cast: false, rough: 0.6 }); det.add(wire.mesh, block.mesh); const flash = s.glow('yellow', 1, { opacity: 0, add: false }); det.add(flash); const incoming = [0, 1].map((k) => { const b = s.ball(0.07, k ? 'hot' : 'cold', { glow: 0.5 }); det.add(b); return b; });
  // ----- kinematics: four-vectors [E, x, y, z] in GeV; the beam is x -----
  const iso = () => { const c = 2 * rand() - 1, a = 6.2832 * rand(), q = Math.sqrt(1 - c * c); return [c, q * Math.cos(a), q * Math.sin(a)]; }, len = (a) => Math.hypot(a[1], a[2], a[3]), inv = (list) => { const q = list.reduce((m, a) => m.map((x, i) => x + a[i]), [0, 0, 0, 0]); return Math.sqrt(Math.max(0, q[0] ** 2 - q[1] ** 2 - q[2] ** 2 - q[3] ** 2)); };
  const boost = (a, P) => { const M = Math.sqrt(Math.max(1e-9, P[0] ** 2 - len(P) ** 2)), g = P[0] / M, b = [P[1] / P[0], P[2] / P[0], P[3] / P[0]], b2 = b[0] ** 2 + b[1] ** 2 + b[2] ** 2, bp = b[0] * a[1] + b[1] * a[2] + b[2] * a[3], k = b2 ? ((g - 1) * bp) / b2 + g * a[0] : 0; return [g * (a[0] + bp), a[1] + k * b[0], a[2] + k * b[1], a[3] + k * b[2]]; };
  const decay = (P, m1, m2) => { const M = Math.sqrt(Math.max(0, P[0] ** 2 - len(P) ** 2)), q = Math.sqrt(Math.max(0, (M ** 2 - (m1 + m2) ** 2) * (M ** 2 - (m1 - m2) ** 2))) / (2 * M), d = iso(); return [boost([Math.hypot(q, m1), d[0] * q, d[1] * q, d[2] * q], P), boost([Math.hypot(q, m2), -d[0] * q, -d[1] * q, -d[2] * q], P)]; };
  const moving = (M) => { const x = rand.gauss() * 45, y = rand.gauss() * 14, z = rand.gauss() * 14; return [Math.hypot(M, x, y, z), x, y, z]; }, smear = (a) => { const k = 1 + rand.gauss() * 0.013; return a.map((x) => x * k); };
  const fourLeptons = (M) => { const m1 = M > 182 ? 91.2 : Math.min(M - 14, 91.2 - Math.abs(rand.gauss()) * 4), m2 = Math.min(M - m1 - 1, M > 182 ? 91.2 : 13 + rand() * Math.max(1, M - m1 - 14)), [A, B] = decay(moving(M), m1, m2); return [...decay(A, 0.1, 0.1), ...decay(B, 0.1, 0.1)]; };
  let hist = new Float64Array(26), seen = 0, T = 0, tracks = [], count = 0, clock = 1, auto = 0, todo = 0, info = ''; const BIN = (m) => Math.floor((m - 70) / 4);
  const draw4 = () => { const signal = rand() < 0.2, M = signal ? 125.1 : rand() < 0.28 ? 91.2 + rand.gauss() * 2 : 104 + 76 * rand(); return { list: fourLeptons(M), signal }; };
  /** Path through the layers: bent inside the magnet, back the other way outside it. */
  function track(a, kind, q) {
    const pt = Math.hypot(a[2], a[3]), stop = { muon: 2.34, electron: 0.5, photon: 0.5, hadron: 0.8, neutral: 0.8, neutrino: 2.6 }[kind], P = [new V3(0, 0, 0)], half = kind === 'muon' ? 1.7 : 1.15; let phi = Math.atan2(a[3], a[2]), x = 0, y = 0, z = 0; const h = 0.045, slope = a[1] / Math.max(0.05, pt);
    for (let i = 0; i < 170; i++) { const r = Math.hypot(y, z); if (r > stop || Math.abs(x) > half) break; const B = q ? (r < 1.08 ? 3.8 : -1.7) : 0; phi += (0.3 * B * q * h * 3) / Math.max(0.3, pt); y += Math.cos(phi) * h; z += Math.sin(phi) * h; x += slope * h; P.push(new V3(x, y, z)); if (i > 60 && r < 0.4 && pt < 1) break; }
    return { P, kind, E: a[0], q, pt };
  }
  // Turned round the beam until as many tracks as possible lie in the open half: nature has no preferred side.
  const rot = (a, w) => [a[0], a[1], a[2] * Math.cos(w) - a[3] * Math.sin(w), a[2] * Math.sin(w) + a[3] * Math.cos(w)], open = (a) => { const f = Math.PI / 2 - Math.atan2(a[3], a[2]) - GAP0; return ((f % 6.2832) + 6.2832) % 6.2832 < OPEN - 0.12 && ((f % 6.2832) + 6.2832) % 6.2832 > 0.12; }, face = (list) => { let best = list, top = -1; for (let i = 0; i < 48; i++) { const L = list.map((a) => rot(a, i * 0.1309)), n = L.filter(open).length + (open(L[0]) ? 0.5 : 0); if (n > top) { top = n; best = L; } } return best; };
  const COL = { muon: '#d8432f', electron: '#2f8f5b', photon: '#e0a92a', hadron: '#3a6fc4', neutral: '#8aa0c8', neutrino: '#b9b3a6' };
  function event() {
    tracks = []; info = ''; const add = (a, k, q) => tracks.push(track(a, k, q)), soft = (n) => { for (let i = 0; i < n; i++) { const pt = 0.45 + -Math.log(rand()) * 0.9, a = rand() * 6.283, x = pt * rand.gauss() * 1.1; add([Math.hypot(pt, x), x, pt * Math.cos(a), pt * Math.sin(a)], rand() < 0.75 ? 'hadron' : 'photon', rand() < 0.5 ? 1 : -1); } };
    tracks.length = 0; if (p.event === 'jets') { const phi = 2.4 + rand.range(-0.06, 0.06), E = p.beam * 1000 * 0.03; for (const k of [0, 1]) { const n = 9; for (let i = 0; i < n; i++) { const f = -Math.log(rand()) / n, pt = Math.max(0.7, E * f), a = phi + k * Math.PI + (rand.gauss() * 0.55) / Math.sqrt(1 + pt / 3), x = pt * ((k ? -0.35 : 0.3) + rand.gauss() * 0.16), u = rand(), kind = u < 0.6 ? 'hadron' : u < 0.86 ? 'photon' : 'neutral'; add([Math.hypot(pt, x), x, pt * Math.cos(a), pt * Math.sin(a)], kind, kind === 'hadron' ? (rand() < 0.5 ? 1 : -1) : 0); } } info = `Two sprays of particles, about ${fmt(E)} GeV each`; soft(5); }
    else if (p.event === 'z') { let L; do L = decay(moving(91.2), 0.106, 0.106); while (L.some((a) => Math.abs(a[1]) > 0.62 * Math.hypot(a[2], a[3]))); L = face(L); add(L[0], 'muon', 1); add(L[1], 'muon', -1); info = `Two muons. Their energies and angles give ${fmt(inv(L.map(smear)), 1)} GeV`; soft(8); }
    else { let e, tries = 0; do e = fourLeptons(125.1); while (tries++ < 300 && e.some((a) => Math.abs(a[1]) > 0.8 * Math.hypot(a[2], a[3]))); e = face(e); e.forEach((a, i) => add(a, i < 2 ? 'muon' : 'electron', i % 2 ? 1 : -1)); info = `Two muons and two electrons. Together ${fmt(inv(e.map(smear)), 1)} GeV`; soft(8); }
    tracks.forEach((q) => { q.P = q.P.slice(0, 170); }); tracks = tracks.filter((q) => q.P.length > 3);
  }
  const up = new V3(0, 1, 0), d = new V3(), quat = new THREE.Quaternion(), best = (k) => tracks.filter((q) => q.kind === k).sort((a, b) => b.pt - a.pt)[0], world = (v) => det.localToWorld(v.clone());
  s.anchor('tracker', () => root.visible && [D[0] - 0.4, D[1] + 0.16, 0.24]); s.anchor('muonwall', () => root.visible && world(new V3(1.2, 2.1, -0.4))); s.anchor('bunch', () => root.visible && [RC[0] + Math.cos(0.9) * RR, 0.25, Math.sin(0.9) * RR]); s.anchor('point', () => root.visible && [D[0], D[1], 0.05]); s.anchor('track', () => { const q = best('muon') || best('hadron'); return root.visible && T > 1.4 && q && world(q.P[Math.min(q.P.length - 1, Math.floor(q.P.length * 0.62))]); }); s.anchor('block', () => { const q = best('electron') || best('hadron'); return root.visible && T > 1.8 && q && world(q.P[q.P.length - 1]); });
  return {
    root,
    start(again) { if (again) { hist.fill(0); seen = 0; todo = 0; } this.fire(); },
    fire() { event(); T = 0; auto = 0; count += 1; },
    collect(n) { todo += n; },
    chart(ctx, w, h, c) {
      const top = Math.max(8, ...hist) * 1.2, { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 70, xmax: 174, ymax: top, series: [] }); hist.forEach((n, i) => { const x = mx(70 + i * 4), x2 = mx(74 + i * 4); ctx.fillStyle = i === BIN(125) || i === BIN(124) ? c.hot : c.accent; ctx.globalAlpha = 0.85; ctx.fillRect(x + 1, my(n), x2 - x - 2, my(0) - my(n)); ctx.globalAlpha = 1; });
      label(ctx, seen ? w < 520 ? `${fmt(seen)} events` : `${fmt(seen)} events with four leptons` : w < 520 ? 'press “Collect 200 rare events”' : 'events with four leptons: press “Collect 200 rare events”', 54, 22, { color: c.accent, size: 12 }); label(ctx, 'mass of what they came from, 70 to 174 GeV →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); if (seen > 150) label(ctx, 'Higgs: 125', mx(126), my(hist[BIN(125)]) - 6, { color: c.hot, size: 12, align: 'center' });
    },
    update(dt, t) {
      T += dt; auto += dt; if (auto > 9) this.fire(); for (let i = 0; i < 28; i++) { const g = (i % 2 ? 1 : -1) * (t * (0.7 + p.beam * 0.06)) + (i / 28) * 6.283, r = RR + (i % 2 ? 0.045 : -0.045); bunch.at(i, RC[0] + Math.cos(g) * r, 0.24, Math.sin(g) * r); } bunch.done();
      if (todo > 0) { const n = Math.min(todo, Math.max(1, Math.round(dt * 45))); todo -= n; for (let i = 0; i < n; i++) { const e = draw4(), b = BIN(inv(e.list.map(smear))); seen += 1; if (b >= 0 && b < 26) hist[b] += 1; } }
      const u = clamp(T / 0.7, 0, 1); incoming.forEach((b, k) => { b.visible = u < 1; b.position.set((k ? 1 : -1) * 2.3 * (1 - u), 0, 0); }); flash.material.opacity = T > 0.7 ? Math.max(0, 0.95 - (T - 0.7) * 1.4) : 0; flash.scale.setScalar(0.4 + (T - 0.7) * 1.5);
      // Tracks grow outwards from the collision, all at the speed of light.
      let n = 0, b = 0; const reach = Math.max(0, T - 0.7) * 2.2; for (const q of tracks) { const N = q.P.length, hop = N > 60 ? 3 : 2, thin = q.kind === 'photon' || q.kind === 'neutral' || q.kind === 'neutrino', r = q.kind === 'muon' ? 0.021 : thin ? 0.008 : q.pt < 2 ? 0.009 : 0.015; let gone = 0; for (let i = 0; i + hop < N && n < SEG; i += hop) { gone += hop * 0.045; if (gone > reach) break; if (thin && (i / hop) % 2) continue; const a = q.P[i], c = q.P[i + hop]; d.subVectors(c, a); const l = d.length() || 1e-6; wire.turn(n, (a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2, [r, l * 1.04, r], quat.setFromUnitVectors(up, d.multiplyScalar(1 / l))).tint(n++, COL[q.kind]); }
        if (reach > N * 0.045 && b < 58 && ['electron', 'photon', 'hadron', 'neutral'].includes(q.kind)) { const e = q.P[N - 1], f = q.P[Math.max(0, N - 4)]; d.subVectors(e, f).normalize(); if (Math.hypot(e.y, e.z) > 0.4) { const L = clamp(0.05 + 0.05 * Math.log2(1 + q.E), 0.06, 0.42); block.turn(b, e.x + d.x * L * 0.4, e.y + d.y * L * 0.4, e.z + d.z * L * 0.4, [0.07, L, 0.07], quat.setFromUnitVectors(up, d)).tint(b++, q.kind === 'electron' || q.kind === 'photon' ? '#f0c63c' : '#f08a3c'); } } }
      wire.show(n).done(); block.show(b).done();
      if ((clock += dt) < 0.15) return; clock = 0; const E = p.beam * 1000, g = E / 0.93827, slow = 299792458 / (2 * g * g); s.read('a', `At the speed of light minus ${slow >= 100 ? fmt(slow) : fmt(slow, 1)} m/s`); s.read('b', `${fmt(E / (0.2998 * 2804), 1)} tesla, ${fmt((E / (0.2998 * 2804)) / 5e-5 / 1000)} thousand times the Earth’s field`); s.read('c', T > 0.8 ? info : 'Two protons meet head on'); s.read('d', seen > 150 ? 'The bump at 125 GeV is the Higgs boson' : p.event === 'higgs' ? 'One event proves nothing: collect many' : `Collision ${count} in this lab; the real one makes a billion a second`);
    },
  };
}

// ---------- 4. rain of particles ---------- (the air: 1 unit = 4 km)

function rain(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(66), V3 = THREE.Vector3, X = -1.75, TOP = 5.1, KM = 3.75, BORN = 15; // kilometres per unit above the ground
  root.add(s.cyl(2.5, 0.2, 'soil', { at: [X, -0.02, 0], seg: 64 }), s.cyl(2.5, 0.03, 'grass', { at: [X, 0.09, 0], seg: 64 })); const air = s.lathe([[2.42, 0.1], [2.42, TOP + 0.5]], 'sky', { opacity: 0.13, cast: false, seg: 72 }); air.position.x = X; root.add(air);
  root.add(s.sculpt([{ limb: [[-0.9, 0, 0], [0.9, 0, 0]], r: [0.3, 0.25] }, { ball: [-0.35, 0.5, 0], r: [0.55, 0.85, 0.42] }, { ball: [0.45, 0.3, 0.05], r: [0.5, 0.6, 0.4] }], 'rock', { cell: 0.07, melt: 0.2, texSize: 0.8, at: [X - 1.05, 0.1, -1.1], rot: [0, 0.5, 0] }), s.sculpt([{ ball: [-0.35, 1.05, 0], r: [0.3, 0.34, 0.25] }, { limb: [[-0.35, 1.1, 0], [-0.2, 0.8, 0.2]], r: 0.12 }], 'white', { cell: 0.05, melt: 0.1, tex: 'snow', at: [X - 1.05, 0.1, -1.1], rot: [0, 0.5, 0] }));
  const who = person(s, { h: 1.15, shirt: 'teal' }); who.position.set(X + 0.55, 0.1, 0.9); who.rotation.y = 0.25; who.pose({ lArm: [-0.75, 0, 0.35], lFore: [-0.8, 0, 0] }); root.add(who); for (const [x, z, h] of [[-0.6, 0.55, 0.55], [1.55, -0.4, 0.6], [-1.6, 0.8, 0.5]]) { const w = tree(s, { h, kind: x > 0 ? 'round' : 'pine', seed: 3 }); w.position.set(X + x, 0.1, z); root.add(w); }
  for (const [x, y, z, k] of [[-0.9, 1.9, -0.7, 1.1], [1.1, 1.65, -0.9, 0.95]]) { const q = cloud(s, { size: k, seed: y * 10 }); q.position.set(X + x, y, z); root.add(q); }
  for (const km of [5, 10, 15]) { s.label(`${km} km`, () => root.visible && [X - 2.45, 0.1 + km / KM, 0.3], { side: 'left', plain: true }); root.add(s.ring(2.42, 0.006, 'muted', { at: [X, 0.1 + km / KM, 0], rot: [Math.PI / 2, 0, 0], cast: false, seg: 90 })); }
  // Showers: a proton from space hits an atom of the air; pions; from them muons.
  const M = 60, mu = s.many('ball', M, 'red', { r: 0.045, seg: 2, cast: false }), trail = s.many(new THREE.CylinderGeometry(0.014, 0.003, 1, 6).translate(0, 0.5, 0), M, 'red', { cast: false, plain: true, opacity: 0.7 }), puff = s.many('ball', 30, 'cold', { r: 0.035, cast: false }); root.add(mu.mesh, trail.mesh, puff.mesh); const P = Array.from({ length: M }, () => ({ on: false })), first = s.ball(0.055, 'gold', { glow: 0.5 }), streak = s.cyl(0.012, 1, 'gold', { cast: false, plain: true, opacity: 0.6 }), bang = s.glow('orange', 0.9, { opacity: 0, add: false }); root.add(first, streak, bang); const N2 = Array.from({ length: 30 }, () => ({ k: 0, at: new V3(), v: new V3() }));
  // Cloud chamber on a table: black floor, cold mist, tracks that form and fade.
  const CX = 2.75, CY = 0.95, bench = table(s, { w: 2.7, d: 1.9, h: 0.1, y: 0.62, name: 'wood', legs: 0.6 }); bench.position.set(CX, 0, 0.2); root.add(bench); const box = s.group(); box.position.set(CX, 0.64, 0.2); root.add(box); box.add(s.box(2.1, 0.14, 1.4, 'steel', { at: [0, 0.07, 0] }), s.box(1.94, 0.02, 1.24, '#17181a', { at: [0, 0.15, 0], rough: 0.25, r: 0 })); for (const [w, d, x, z] of [[2, 0.03, 0, -0.64], [2, 0.03, 0, 0.64], [0.03, 1.28, -0.99, 0], [0.03, 1.28, 0.99, 0]]) box.add(s.box(w, 0.62, d, 'glass', { at: [x, 0.46, z], opacity: 0.16, cast: false, r: 0 })); box.add(s.box(2.06, 0.06, 1.36, 'black', { at: [0, 0.8, 0], opacity: 0.35, cast: false }));
  const mist = s.many('ball', s.low ? 500 : 1100, 'white', { r: 0.011, seg: 1, cast: false, plain: true }); box.add(mist.mesh); let at = 0; const drops = Array.from({ length: mist.count }, () => ({ k: 0, x: 0, y: 0, z: 0, w: 0 })), lay = (pts, width, big) => pts.forEach(([x, y, z]) => { for (let i = 0; i < width; i++) { const o = drops[at = (at + 1) % drops.length]; o.k = 1 + rand() * 0.3; o.x = x + rand.gauss() * 0.006 * width; o.y = y + rand.gauss() * 0.006 * width; o.z = z + rand.gauss() * 0.006 * width; o.w = big; } }); let kindNow = '', lastFat = null;
  const makeTrack = () => { const u = rand(), a = rand() * 6.283, x = rand.range(-0.6, 0.6), z = rand.range(-0.35, 0.35), pts = []; if (u < 0.5) { for (let i = -46; i <= 46; i++) { const q = i * 0.024, X2 = x + Math.cos(a) * q, Z2 = z + Math.sin(a) * q; if (Math.abs(X2) < 0.94 && Math.abs(Z2) < 0.6) pts.push([X2, 0.21, Z2]); } lay(pts, 1, 1); kindNow = 'muon: long and straight'; } else if (u < 0.74) { let b = a, X2 = x, Z2 = z; for (let i = 0; i < 70; i++) { b += rand.gauss() * 0.24; X2 += Math.cos(b) * 0.018; Z2 += Math.sin(b) * 0.018; if (Math.abs(X2) < 0.94 && Math.abs(Z2) < 0.6) pts.push([X2, 0.2, Z2]); } lay(pts, 1, 0.8); kindNow = 'electron: thin and curly'; } else { for (let i = 0; i < 15; i++) pts.push([x + Math.cos(a) * i * 0.021, 0.2, z + Math.sin(a) * i * 0.021]); lay(pts, 5, 1.35); kindNow = 'alpha particle from radon gas: short and thick'; lastFat = pts[7]; } };
  let ended = 0, down = 0, T = 0, clock = 1, next = 0.4, tick = 0, hit = 0; const y = (km) => 0.1 + km / KM, up = new V3(0, 1, 0), v = new V3(), q = new THREE.Quaternion(), share = () => arrive(p.energy, BORN, p.slowClock);
  s.anchor('hand', () => root.visible && [who.position.x + 0.05, 0.85, 1.05]); s.anchor('mist', () => root.visible && [CX - 0.75, 1.32, 0.75]); s.anchor('birth', () => root.visible && [X + 0.3, y(BORN), 0]); s.anchor('shower', () => { const o = P.find((m) => m.on && m.at.y < y(9)); return root.visible && (o ? o.at : [X, y(8), 0]); }); s.anchor('fat', () => root.visible && lastFat && [CX + lastFat[0], 0.64 + 0.24, 0.2 + lastFat[2]]);
  return {
    root,
    start() { P.forEach((o) => { o.on = false; }); ended = down = hit = 0; T = 0; },
    chart(ctx, w, h, c) {
      const line = (slow) => Array.from({ length: 61 }, (_, i) => { const e = 1 + (19 * i) / 60; return [e, arrive(e, BORN, slow) * 100]; }), { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 1, xmax: 20, ymax: 100, series: [{ data: line(false), color: c.muted, width: 2, dash: [5, 4] }, { data: line(true), color: c.accent, width: 2.8 }] }); label(ctx, 'of 100 muons, so many reach the ground', 54, 22, { color: c.accent, size: 12 }); label(ctx, 'if fast clocks did not run slow: none', w - 20, my(0) - 7, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'energy at birth, 1 to 20 GeV →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '100', 40, 20, { color: c.muted, size: 11, align: 'right' }); dot(ctx, mx(p.energy), my(share() * 100), c.hot);
    },
    update(dt, t) {
      T += dt; const f = (T % 2.6) / 0.5, hx = X + 0.25 * Math.sin(Math.floor(T / 2.6) * 2.1), fall = f < 1; first.visible = streak.visible = fall; const fy = TOP + 1.2 - f * (TOP + 1.2 - y(BORN)); first.position.set(hx, fy, 0); streak.position.set(hx, fy + 0.5, 0); bang.position.set(hx, y(BORN), 0); bang.material.opacity = f > 1 && f < 2.2 ? (2.2 - f) * 0.7 : 0;
      if (f >= 1 && tick !== Math.floor(T / 2.6)) { tick = Math.floor(T / 2.6); for (let i = 0; i < 11; i++) { const o = P.find((m) => !m.on); if (!o) break; const a = rand() * 6.283, r = rand() * 0.24; const live = rand() < share(), g = p.energy / 0.1057, path = 0.6586 * (p.slowClock ? g : 1); let end = 0; if (!live) { end = BORN + Math.log(rand() * 0.999 + 0.0005) * Math.min(path, 12); end = clamp(end, 0.4, BORN - 0.15); } Object.assign(o, { on: true, at: new V3(hx, y(BORN), 0), d: new V3(Math.cos(a) * r, -1, Math.sin(a) * r).normalize(), end, live }); } for (let i = 0; i < 10; i++) { const o = N2.find((m) => m.k <= 0); if (o) { o.k = 1; o.at.set(hx, y(BORN), 0); o.v.set(rand.gauss() * 0.5, -0.9 - rand() * 0.8, rand.gauss() * 0.5); } } }
      P.forEach((o, i) => { if (!o.on) { mu.hide(i); trail.hide(i); return; } o.at.addScaledVector(o.d, dt * 3.1); const floor = o.live ? 0.1 : y(o.end); if (o.at.y <= floor) { o.on = false; ended += 1; if (o.live) { down += 1; if (Math.hypot(o.at.x - who.position.x, o.at.z - 0.9) < 0.35) hit += 1; } else { const n = N2.find((m) => m.k <= 0); if (n) { n.k = 1; n.at.copy(o.at); n.v.set(rand.gauss() * 0.8, -0.3, rand.gauss() * 0.8); } } mu.hide(i); trail.hide(i); return; } mu.at(i, o.at.x, o.at.y, o.at.z); trail.turn(i, o.at.x, o.at.y, o.at.z, [1, Math.min(0.75, y(BORN) - o.at.y + 0.01), 1], q.setFromUnitVectors(up, v.copy(o.d).negate())); }); mu.done(); trail.done();
      N2.forEach((o, i) => { if (o.k > 0) { o.k -= dt * 1.8; o.at.addScaledVector(o.v, dt); puff.at(i, o.at.x, o.at.y, o.at.z, clamp(o.k, 0, 1)); } else puff.hide(i); }); puff.done();
      next -= dt; if (next < 0) { next = 0.45 + rand() * 0.6; makeTrack(); } drops.forEach((o, i) => { if (o.k <= 0) { mist.hide(i); return; } o.k -= dt * 0.42; o.y -= dt * 0.012; o.x += dt * 0.008 * Math.sin(i); mist.at(i, o.x, o.y, o.z, o.w * clamp(o.k * 2, 0, 1) * (1.2 + (1 - clamp(o.k, 0, 1)) * 0.5)); }); mist.done();
      if ((clock += dt) < 0.2) return; clock = 0; const g = p.energy / 0.1057; s.read('a', `${fmt(p.energy, 1)} GeV, born ${BORN} km up`); s.read('b', `2.2 millionths of a second${p.slowClock ? `; for us ${fmt(g)} times longer` : ', and no longer'}`); s.read('c', `By the law ${share() < 0.0005 ? 'none' : fmt(share() * 100, share() < 0.01 ? 2 : 0)} of 100; here ${down} of ${ended}`); s.read('d', kindNow ? kindNow[0].toUpperCase() + kindNow.slice(1) : 'Waiting');
    },
  };
}
