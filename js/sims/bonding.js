// How atoms hold together. Pair: energy of two atoms against their distance (Morse curves with measured
// bond energies; for sodium and chlorine the ionic curve crosses the neutral one at 943 pm), with the
// shared pair drawn as a cloud that is sampled from its wave (Metropolis steps). Salt: 32 sodium atoms
// and 16 chlorine molecules turn into a 64-ion crystal, all to scale. Carbon: the two real crystals.
import { fmt, clamp } from '../kit.js';
import { bySymbol } from '../data/elements.js';
import { ATOM, flame, table } from '../sim/props.js';

const chi = (el) => bySymbol(el).electronegativity;
// re: distance of the nuclei when bound (pm); D: energy to pull them apart (kJ/mol); a: width of the valley (1/Å)
const PAIRS = {
  cl2: { A: 'Cl', B: 'Cl', re: 199, D: 243, a: 2.0, own: [6, 6] },
  hcl: { A: 'H', B: 'Cl', re: 127, D: 431, a: 1.87, own: [0, 6] },
  oh: { A: 'H', B: 'O', re: 96, D: 497, a: 2.3, own: [0, 5] },
  nacl: { A: 'Na', B: 'Cl', re: 236, D: 408, own: [0, 6], cross: 943 },
};
const SIZE = { H: 0.5, O: 0.7, Cl: 0.99, Na: 1.86 }, ION = { Na: 1.02, Cl: 1.81 }; // radii in Å
const NAMES = { cl2: 'Shared evenly', hcl: 'Shared unevenly', oh: 'Shared unevenly', nacl: 'Mostly handed over (ionic)' };
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

export default {
  id: 'bonding',
  label: 'Two chlorine atoms sharing a pair of electrons, above a valley that shows their energy at each distance',
  shadow: 7,
  views: {
    home: { from: [0.5, 2.9, 8.9], at: [0, 1.75, 0] },
    bond: { from: [0.3, 3, 4], at: [0, 2.62, 0] },
    block: { from: [2.4, 3.9, 8.4], at: [0, 1.4, 0] },
    salt: { from: [0.5, 3.3, 12.2], at: [0.1, 1.75, 0] },
    jar: { from: [-3.1, 2.7, 8.6], at: [-3.4, 1.4, 0], tall: true },
    close: { from: [2.7, 2.7, 7.8], at: [1.75, 1.75, 0] },
    lattice: { from: [5, 2.6, 6.2], at: [3.45, 0.95, 0] },
    carbon: { from: [1.2, 4, 14], at: [0.1, 2, 0.4] },
    diamond: { from: [-1.6, 3.6, 7.4], at: [-2.5, 2.75, 0] },
    graphite: { from: [4.2, 4.1, 9.8], at: [3, 2.75, 0] },
    pencil: { from: [2.7, 2.4, 7.6], at: [2.5, 0.75, 2.3] },
    cutter: { from: [-2.7, 2.4, 7.6], at: [-2.5, 0.75, 2.3] },
  },
  params: {
    mode: { label: 'Show', value: 'pair', options: [{ value: 'pair', label: 'Two atoms', view: 'home' }, { value: 'metal', label: 'A metal', view: 'block' }, { value: 'salt', label: 'Make salt', view: 'salt' }, { value: 'carbon', label: 'Diamond, graphite', view: 'carbon' }] },
    pair: { label: 'Which two', value: 'cl2', options: [{ value: 'cl2', label: 'Cl–Cl' }, { value: 'hcl', label: 'H–Cl' }, { value: 'oh', label: 'H–O (water)' }, { value: 'nacl', label: 'Na–Cl' }], when: (p) => p.mode === 'pair' },
    apart: { label: 'Pull them apart', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'pair' },
    slide: { label: 'Slide the layers', min: 0, max: 3, step: 0.1, value: 0, digits: 1, unit: 'atoms', when: (p) => p.mode === 'metal' },
    push: { label: 'Push the top sideways', min: 0, max: 10, step: 0.1, value: 0, digits: 1, unit: 'GPa', hint: '1 GPa is ten thousand times the pressure of the air', when: (p) => p.mode === 'carbon' },
    mark: { label: 'Mark one atom’s neighbours', value: false, when: (p) => p.mode === 'carbon' },
  },
  actions: { burn: { label: 'Burn sodium in chlorine', primary: true }, crystal: 'Finished salt crystal', again: 'Start again' },
  readouts: { a: { pair: 'Bond', metal: 'Bond', salt: 'Now', carbon: 'Bonds' }, b: { pair: 'Distance', metal: 'Layers', salt: 'Ions', carbon: 'Under the push' }, c: 'Electrons', d: { pair: 'Energy', metal: 'Energy', salt: 'Heat', carbon: 'Push' } },
  notes: {
    cloud: { title: 'The shared pair', text: 'Each dot is a place where the two shared electrons may be found. The denser the dots, the more often they are there.' },
    valley: { title: 'The energy valley', text: 'The ball shows the energy at this distance. It takes work to push it up and out of the valley.' },
    roam: { title: 'Free electrons', text: 'Each copper atom lets go of about one electron. They belong to the whole piece.' },
    gas: { title: 'Chlorine', text: 'A yellow-green, poisonous gas. Its atoms travel in pairs.' },
    metal: { title: 'Sodium', text: 'A soft, silvery metal. Each atom holds its outermost electron loosely.' },
    gem: { title: 'Diamond', text: 'Every carbon atom is tied to four others in all directions.' },
    sheets: { title: 'Graphite', text: 'Flat sheets of carbon. Strong ties inside a sheet, hardly any between the sheets.' },
  },
  anchors: ['left', 'right', 'jump', 'loose', 'lump', 'fire', 'powder', 'crystal', 'ion', 'gap', 'four', 'three', 'flake', 'tip', 'top'],

  build(s) {
    const { p } = s;
    s.ground(-0.5);
    const scenes = { pair: pair(s), metal: metal(s), salt: salt(s), carbon: carbon(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, pair: () => scenes.pair.start(), mark: () => scenes.carbon.mark() },
      act: { burn() { s.set('mode', 'salt'); scenes.salt.burn(); }, crystal() { s.set('mode', 'salt'); scenes.salt.finish(); }, again() { scenes[p.mode].again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- two atoms ---------- (1 Å = 0.5 units)

function pair(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), U = 0.5, Y = 2.65, Z = 0, FAR = 1200, N = s.low ? 260 : 420;
  const shells = [0, 1].map(() => { const m = s.ball(1, 'grey', { opacity: 0.2, cast: false }); m.material = m.material.clone(); m.renderOrder = 3; root.add(m); return m; });
  const cores = [0, 1].map(() => { const m = s.ball(1, 'grey', { rough: 0.5 }); m.material = m.material.clone(); root.add(m); return m; });
  const third = s.ball(0.12, ATOM.H[0], { rough: 0.5 }); root.add(third);
  const cloud = s.many('ball', N, 'cold', { r: 0.017, seg: 1, cast: false }), dots = s.many('ball', 14, 'accent', { r: 0.06, seg: 2 }); root.add(cloud.mesh, dots.mesh);
  const track = s.rope(90, 'muted', { r: 0.03 }), zero = s.rope(3, 'faint', { r: 0.012 }), ball = s.ball(0.12, 'hot'); root.add(track.bodies.mesh, track.joints.mesh, zero.bodies.mesh, zero.joints.mesh, ball);
  const W = Array.from({ length: N }, (_, i) => ({ side: i % 2, d: [rand.gauss() * 0.3, rand.gauss() * 0.3, rand.gauss() * 0.3] }));
  const tags = [0, 1].map((i) => s.label('', () => root.visible && [cores[i].position.x, Y + shells[i].scale.x + 0.08, 0], { side: 'top', priority: 2 }));
  s.label('energy', () => root.visible && [-3.15, 1.12, 0.9], { side: 'left', plain: true }); s.label('distance', () => root.visible && [3.1, 0.92, 0.9], { side: 'bottom', plain: true });
  let q = PAIRS.cl2, r = 2, tie = 1, f = 0, clock = 0, x = [0, 0], R = [1, 1];
  const f0 = () => 1 - Math.exp(-((chi(q.B) - chi(q.A)) ** 2) / 4);
  // Energy in kJ/mol at distance d (Å); zero when the two neutral atoms are far apart.
  const energy = (d) => {
    const re = q.re / 100; if (!q.cross) return q.D * ((1 - Math.exp(-q.a * (d - re))) ** 2 - 1);
    const K = 1389.4, gap = 147.3, wall = q.D - K / re + gap, rho = -wall / (K / re / re); // ions: pull 1389/d, wall chosen so that the minimum sits at the measured place
    return Math.min(0, gap - K / d - wall * Math.exp(-(d - re) / rho));
  };
  const place = (d) => [-3.1 + d * U, 0.95 + energy(d) * 0.0027, 0.9];
  s.anchor('cloud', () => root.visible && [(x[0] + x[1]) / 2 + (x[1] - x[0]) * 0.34 * f, Y + 0.05, 0.25]);
  s.anchor('valley', () => root.visible && ball.position); s.anchor('left', () => root.visible && [x[0] - 0.2, Y - 0.05, R[0] * U * 0.8]); s.anchor('right', () => root.visible && [x[1] + 0.22, Y - 0.05, R[1] * U * 0.8]);
  s.anchor('jump', () => root.visible && dotAt[1]); s.anchor('loose', () => root.visible && dotAt[0]);
  const dotAt = [[0, Y, 0], [0, Y, 0]];
  const goal = () => (p.apart / 100) ** 1.5 * (FAR - q.re) / 100 + q.re / 100;
  const tied = (d) => (q.cross ? (d < q.cross / 100 ? 1 : 0) : 1 - smooth((d / (q.re / 100) - 1.5) / 1.3));
  return {
    root,
    start() {
      q = PAIRS[p.pair]; r = goal(); tie = tied(r); W.forEach((w, i) => { w.side = i % 2; }); third.visible = p.pair === 'oh';
      [q.A, q.B].forEach((el, i) => { const c = s.tone(ATOM[el][0]); shells[i].material.color.copy(c); cores[i].material.color.copy(c); cores[i].scale.setScalar(ATOM[el][1] * 0.55); });
      const pts = []; for (let i = 0; i < 90; i++) { const d = q.re / 100 * 0.6 + ((12 - q.re / 100 * 0.6) * (i / 89) ** 1.8); if (energy(d) < 60) pts.push(place(d)); } track.set(pts); zero.set([[-3.1, 0.95, 0.9], [2.9, 0.95, 0.9]]);
    },
    again() { s.set('apart', 0); this.start(); },
    update(dt, t) {
      const old = [...x]; r += (goal() - r) * Math.min(1, dt * 5); const to = tied(r); tie += clamp(to - tie, -dt * (q.cross ? 1.1 : 3), dt * (q.cross ? 1.1 : 3));
      f = f0() * tie; x = [-r * U / 2, r * U / 2]; R = [q.A, q.B].map((el) => SIZE[el] + ((q.cross ? ION[el] : SIZE[el]) - SIZE[el]) * tie);
      [0, 1].forEach((i) => { shells[i].position.set(x[i], Y, 0); shells[i].scale.setScalar(R[i] * U); cores[i].position.set(x[i], Y, 0); });
      third.position.set(x[1] + 0.96 * U * Math.cos(1.316), Y - 0.96 * U * Math.sin(1.316), 0); // 104.5° between water’s two hydrogens
      // The cloud: accept a random step when the wave is stronger there.
      const cA = Math.sqrt((1 - f) / 2), cB = Math.sqrt((1 + f) / 2), aA = 0.24 + R[0] * 0.2, aB = 0.24 + R[1] * 0.2, kA = aA ** -1.5, kB = aB ** -1.5;
      const wave = (X, y, z) => cA * kA * Math.exp(-Math.hypot(X + r / 2, y, z) / aA) + cB * kB * Math.exp(-Math.hypot(X - r / 2, y, z) / aB), P = [0, 0, 0];
      W.forEach((w, i) => {
        for (let k = 0; k < 3; k++) {
          const side = rand() < 0.12 ? 1 - w.side : w.side, st = side === w.side ? 0.3 : 0; P[0] = w.d[0] + rand.gauss() * st; P[1] = w.d[1] + rand.gauss() * st; P[2] = w.d[2] + rand.gauss() * st;
          const now = wave(w.d[0] + (w.side - 0.5) * r, w.d[1], w.d[2]), next = wave(P[0] + (side - 0.5) * r, P[1], P[2]);
          if (rand() * now * now < next * next) { w.side = side; w.d[0] = P[0]; w.d[1] = P[1]; w.d[2] = P[2]; if (w.d[0] * (side - 0.5) < -r / 4) { w.d[0] += (side - 0.5) * 2 * r; w.side = 1 - side; } }
        }
        cloud.at(i, x[w.side] + w.d[0] * U, Y + w.d[1] * U, w.d[2] * U);
      }); cloud.done();
      // Outer electrons, counted.
      let n = 0; [0, 1].forEach((i) => { const dir = i ? 1 : -1; for (let k = 0; k < q.own[i]; k++) { const az = Math.floor(k / 2) * 2.094 + t * 0.35 * dir + (k % 2 ? 0.17 : -0.17), pol = 1.2, X = Math.cos(pol) * R[i] * U; dots.at(n++, x[i] + dir * X, Y + Math.sin(pol) * Math.sin(az) * R[i] * U, Math.sin(pol) * Math.cos(az) * R[i] * U); } });
      const mid = x[0] + (x[1] - x[0]) * (0.5 + 0.36 * f), meet = q.cross ? x[1] - R[1] * U : mid; [0, 1].forEach((i) => { const free = x[i] + (i ? -1 : 1) * R[i] * U, e = smooth(tie), up = Math.sin(e * Math.PI) * (q.cross && !i ? 0.5 : 0); dotAt[i] = [free + (meet - free) * e, Y + (i ? -0.09 : 0.09) * e + up, R[i] * U * 0.1]; dots.at(n++, ...dotAt[i]); });
      while (n < 14) dots.hide(n++); dots.done(); ball.position.set(...place(r)); ball.position.y += 0.1;
      if ((clock += dt) < 0.1) return; clock = 0; const E = -energy(r), sign = f > 0.5 ? ['⁺', '⁻'] : f > 0.1 ? [' δ+', ' δ−'] : ['', '']; tags[0].set(q.A + sign[0]); tags[1].set(q.B + sign[1]);
      s.read('a', tie > 0.5 ? NAMES[p.pair] : 'Two separate atoms'); s.read('b', `${fmt(r * 100)} pm between the nuclei`); s.read('c', `Pull difference ${fmt(chi(q.B) - chi(q.A), 2)}, ionic share ${fmt(f * 100)} %`); s.read('d', `${fmt(Math.max(0, E))} kJ/mol to pull them apart`);
    },
  };
}

// ---------- a metal ----------

function metal(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(8), NX = 7, NY = 4, NZ = 4, d = 0.66, H = d * 0.72, ions = s.many('ball', NX * NY * NZ, ATOM.Cu[0], { r: 0.2, seg: 3, rough: 0.4 }), NE = NX * NY * NZ, el = s.many('ball', NE, 'cold', { r: 0.065, seg: 1, cast: false }); root.add(ions.mesh, el.mesh);
  const E = Array.from({ length: NE }, () => ({ at: [rand.range(-1, 1), rand.range(0, 1), rand.range(-1, 1)], v: [rand.gauss(), rand.gauss(), rand.gauss()] })), push = s.arrow('hot', { r: 0.07 }); root.add(push); let clock = 0, now = 0;
  // Each layer rests in the hollows of the one below, so it moves up and down a little while sliding.
  const off = (k) => (now * d * k) / 3, lift = () => Math.sin(((now / 3) % 1) * Math.PI) ** 2 * 0.06, X = (k) => (k % 2) * d / 2 + off(k) - (now * d) / 2;
  s.anchor('roam', () => root.visible && [0.35, 0.75 + H * 3 + 0.32, 0.9]);
  return {
    root, start() { now = p.slide; }, again() { s.set('slide', 0); },
    update(dt, t) {
      now += (p.slide - now) * Math.min(1, dt * 4); let i = 0; for (let k = 0; k < NY; k++) for (let a = 0; a < NX; a++) for (let b = 0; b < NZ; b++, i++) ions.at(i, (a - 3) * d + X(k) + Math.sin(t * 9 + i * 1.7) * 0.012, 0.75 + k * (H + lift()) + Math.cos(t * 8 + i) * 0.012, (b - 1.5) * d + (k % 2) * d / 2); ions.done();
      E.forEach((e, j) => { for (let c = 0; c < 3; c++) { if (rand() < dt * 2.2) e.v[c] = rand.gauss() * (c ? 0.8 : 0.5); e.at[c] += e.v[c] * dt * 1.2; const lo = c === 1 ? 0 : -1; if (e.at[c] < lo) { e.at[c] = lo; e.v[c] = Math.abs(e.v[c]); } else if (e.at[c] > 1) { e.at[c] = 1; e.v[c] = -Math.abs(e.v[c]); } } const k = e.at[1] * 3; el.at(j, e.at[0] * 2.5 + X(k), 0.6 + e.at[1] * (3 * H + 0.35), e.at[2] * 1.5 + 0.1); }); el.done();
      push.set([-3.3 + X(3), 0.75 + 3 * H, 0], [-2.35 + X(3) - 0.1, 0.75 + 3 * H, 0]); push.visible = p.slide > 0.02;
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', 'Metallic: held by shared electrons'); s.read('b', p.slide > 0.05 ? 'Each has moved on, still attached' : 'At rest'); s.read('c', 'About one free electron per copper atom'); s.read('d', 'Sliding costs little, tearing apart a lot');
    },
  };
}

// ---------- sodium burns in chlorine ---------- (enlarged part: 1 Å = 0.17 units)

function salt(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), JX = -3.6, u = 0.17, C = [1.9, 1.75, 0], B = [6, 3.7, 2.5];
  // The jar with a lump of sodium on a spoon, on the lab bench.
  root.add(s.group(table(s, { w: 12.4, d: 4.6, h: 0.2, y: -0.42, legs: 0 })));
  root.add(s.lathe([[0, -0.4], [1.05, -0.4], [1.1, -0.3], [1.1, 2.75], [1.02, 2.85]], 'glass', { opacity: 0.25, rough: 0.12, cast: false }), s.cyl(1.15, 0.12, 'steel', { at: [JX, 2.95, 0] }), s.cyl(0.035, 1.75, 'iron', { at: [JX + 0.3, 2.1, 0] }), s.lathe([[0, 0], [0.3, 0.06], [0.36, 0.18]], 'iron', { side: 'double' })); root.children[1].position.x = JX; root.children[4].position.set(JX + 0.03, 1.14, 0); root.children[1].renderOrder = 6;
  const gas = s.cyl(1.05, 3.1, '#c3cf52', { at: [JX, 1.2, 0], opacity: 0.5, cast: false }); gas.material = gas.material.clone(); gas.renderOrder = 5; root.add(gas);
  const lump = s.blob(0.24, 'steel', { bump: 0.2, seed: 4, metal: 0.4 }); lump.position.set(JX + 0.03, 1.36, 0); root.add(lump); const fire = flame(s, { size: 0.62 }); fire.position.set(JX + 0.03, 1.4, 0); root.add(fire); const glow = s.glow('yellow', 2.6, { opacity: 0.5 }); glow.position.set(JX, 1.6, 0.2); root.add(glow);
  const NF = 150, fume = s.many('ball', NF, 'white', { r: 0.034, seg: 1, cast: false }), F = Array.from({ length: NF }, () => ({ a: rand() * 6.28, r: Math.sqrt(rand()), ph: rand(), v: rand.range(0.14, 0.3) })), heap = s.cyl(1.02, 1, 'white', { at: [JX, -0.36, 0] }); root.add(fume.mesh, heap);
  // The enlarged piece.
  const o = { seg: 6, cast: false }, rr = 0.012; for (const a of [-1, 1]) for (const b of [-1, 1]) root.add(s.cyl(rr, B[1], 'faint', { ...o, at: [C[0] + (a * B[0]) / 2, C[1], (b * B[2]) / 2] }), s.cyl(rr, B[0], 'faint', { ...o, at: [C[0], C[1] + (a * B[1]) / 2, (b * B[2]) / 2], rot: [0, 0, Math.PI / 2] }), s.cyl(rr, B[2], 'faint', { ...o, at: [C[0] + (a * B[0]) / 2, C[1] + (b * B[1]) / 2, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const y of [-1, 1]) { const line = s.rope(2, 'faint', { r: 0.01 }); line.set([[JX + 0.25, 1.4, 0.15], [C[0] - B[0] / 2, C[1] + (y * B[1]) / 2, B[2] / 2]]); root.add(line.bodies.mesh, line.joints.mesh); }
  const atoms = s.many('ball', 64, 'white', { r: 1, seg: 3, rough: 0.5 }), dots = s.many('ball', 32, 'accent', { r: 0.055, seg: 1 }); root.add(atoms.mesh, dots.mesh);
  // Sodium metal: body-centred cubes, 429 pm. Salt: alternating ions, 282 pm apart.
  const na = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) for (const h of [0, 0.5]) na.push([C[0] - B[0] / 2 + 0.45 + (i + h) * 4.29 * u, C[1] - B[1] / 2 + 0.42 + (j + h) * 4.29 * u, (k + h - 0.75) * 4.29 * u]);
  na.sort((a, b) => b[0] - a[0] || b[1] - a[1]); const sites = [[], []]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) sites[(i + j + k) % 2].push([C[0] + 1 + i * 2.82 * u, C[1] - B[1] / 2 + 0.36 + j * 2.82 * u, (k - 1.5) * 2.82 * u]);
  sites.forEach((l) => l.sort((a, b) => (a[1] - b[1]) * 3 + (Math.abs(a[0] - C[0] - 1.6) - Math.abs(b[0] - C[0] - 1.6))));
  const gasAt = Array.from({ length: 16 }, () => ({ at: [rand.range(C[0] - 0.9, C[0] + B[0] / 2 - 0.4), rand.range(C[1] - 1, C[1] + B[1] / 2 - 0.35), rand.range(-0.95, 0.95)], v: [rand.gauss(), rand.gauss(), rand.gauss()], q: rand() * 6 }));
  const tint = () => { for (let i = 0; i < 32; i++) { atoms.tint(i, ATOM.Na[0]); atoms.tint(32 + i, ATOM.Cl[0]); } }; tint();
  let T = -1, clock = 0, given = 0; const STEP = 0.72, END = 16 * STEP + 2.4, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), pos = Array.from({ length: 64 }, () => [0, 0, 0]);
  const done = () => clamp(T / END, 0, 1);
  s.anchor('metal', () => root.visible && done() < 0.75 && [C[0] - B[0] / 2 + 0.6, C[1] + 0.35, 0.75]); s.anchor('gas', () => root.visible && done() < 0.9 && [JX - 0.55, 2.15, 0.75]); s.anchor('lump', () => root.visible && [JX + 0.1, 1.4, 0.24]); s.anchor('fire', () => root.visible && [JX + 0.05, 1.75, 0.15]); s.anchor('powder', () => root.visible && [JX + 0.3, -0.38 + heap.scale.y, 0.6]);
  s.anchor('crystal', () => root.visible && [C[0] + 1.5, C[1] - B[1] / 2 + 1.2, 0.95]); s.anchor('ion', () => root.visible && [C[0] + 1 + 2.82 * u * 2, C[1] - B[1] / 2 + 0.36 + 2.82 * u, 1.5 * 2.82 * u + 0.28]);
  return {
    root, start() { T = -1; }, again() { T = -1; }, burn() { T = 0; }, finish() { T = END; },
    update(dt, t) {
      if (T >= 0) T = Math.min(END + 1, T + dt); given = 0; const hot = T >= 0 && T < END ? Math.min(1, T * 2, (END - T) * 0.8) : 0, w = done();
      gasAt.forEach((g, i) => { for (let k = 0; k < 3; k++) { if (rand() < dt) g.v[k] = rand.gauss(); g.at[k] += g.v[k] * dt * 0.7; const lo = [C[0] - 0.95, C[1] - 0.6, -0.95][k], hi = [C[0] + B[0] / 2 - 0.4, C[1] + B[1] / 2 - 0.35, 0.95][k]; if (g.at[k] < lo) { g.at[k] = lo; g.v[k] = Math.abs(g.v[k]); } else if (g.at[k] > hi) { g.at[k] = hi; g.v[k] = -Math.abs(g.v[k]); } } g.q += dt * 1.6; });
      for (let i = 0; i < 16; i++) {
        const k = T - i * STEP, meet = mix(na[2 * i], na[2 * i + 1], 0.5); meet[0] += 0.35; meet[2] += 0.45; const go = smooth(k / 0.8), swap = smooth((k - 0.8) / 0.5), fly = smooth((k - 1.3) / 1.1), g = gasAt[i];
        for (const e of [0, 1]) {
          const dir = e ? 1 : -1, off = [Math.cos(g.q) * 0.17 * dir * (1 + swap * 0.8), Math.sin(g.q) * 0.17 * dir * (1 + swap * 0.8), 0], a = 2 * i + e, jit = (n) => Math.sin(t * 11 + n * 2.1) * 0.014 * (1 + hot * 1.5);
          const N = mix(na[a], sites[0][a], fly), L = mix(mix(g.at, meet, go).map((v, n) => v + off[n]), sites[1][a], fly); N[1] += Math.sin(fly * Math.PI) * 0.5; L[1] += Math.sin(fly * Math.PI) * 0.7; N[0] += jit(a); L[0] += jit(a + 40);
          pos[a] = N; pos[32 + a] = L; atoms.at(a, ...N, u * (1.86 - 0.84 * swap)); atoms.at(32 + a, ...L, u * (0.99 + 0.82 * swap)); given += swap;
          const from = [N[0] + 0.1, N[1] + 0.12, N[2] + 0.31 * (1 - 0.45 * swap)], to = [L[0], L[1] + 0.1, L[2] + u * (0.99 + 0.82 * swap)]; const E = mix(from, to, swap); if (fly > 0.02) dots.hide(a); else dots.at(a, E[0], E[1] + Math.sin(swap * Math.PI) * 0.18, E[2]);
        }
      } atoms.done(); dots.done();
      fire.visible = hot > 0.02; fire.flicker(t, hot * 1.1); glow.visible = fire.visible; glow.material.opacity = 0.5 * hot; lump.scale.setScalar(Math.max(0.05, 1 - w * 0.95)); lump.visible = w < 0.98; gas.material.opacity = 0.5 * (1 - w) + 0.02; heap.scale.y = 0.02 + w * 0.26; heap.position.y = -0.38 + heap.scale.y / 2; heap.visible = w > 0.08;
      F.forEach((g, i) => { const k = (t * g.v + g.ph) % 1, on = hot > 0.05 && i < NF * Math.min(1, T); if (!on) { fume.hide(i); return; } const up = k < 0.25 ? k / 0.25 : 1; fume.at(i, JX + Math.cos(g.a + k * 2) * g.r * 0.95 * up, k < 0.25 ? 1.6 + up * 0.75 : 2.35 - ((k - 0.25) / 0.75) * 2.6, Math.sin(g.a + k * 2) * g.r * 0.95 * up); }); fume.done();
      if ((clock += dt) < 0.1) return; clock = 0; const n = Math.round(given); s.read('a', T < 0 ? 'Metal and gas, not yet touching' : n < 32 ? 'Burning' : 'Ionic: opposite charges attract'); s.read('b', `${n * 2} of 64 atoms`); s.read('c', `${n} of 32 handed over`); s.read('d', n ? `${fmt((n / 32) * 7, 1)} kJ per gram of salt` : 'None yet');
    },
  };
}

// ---------- diamond and graphite ---------- (1 Å = 0.36 units)

function carbon(s) {
  const { p, THREE } = s, root = s.add(s.group()), u = 0.36, Y = new THREE.Vector3(0, 1, 0), quat = new THREE.Quaternion(), CD = [-2.5, 2.75, 0], CG = [2.5, 2.75, 0], BLACK = '#4a4a4c';
  // Balls and sticks in a group of their own; spec: positions in Å.
  const model = (pts, center) => {
    const g = s.group(); g.position.set(...center); root.add(g); const balls = s.many('ball', pts.length, BLACK, { r: 0.13, seg: 2, rough: 0.45 }), bonds = [];
    for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]) < 1.7) bonds.push([i, j]);
    const sticks = s.many(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), bonds.length, 'grey', {}); g.add(balls.mesh, sticks.mesh); pts.forEach((q, i) => balls.at(i, q[0] * u, q[1] * u, q[2] * u)); balls.done();
    bonds.forEach(([i, j], k) => { const a = new THREE.Vector3(...pts[i]).multiplyScalar(u), d = new THREE.Vector3(...pts[j]).multiplyScalar(u).sub(a), l = d.length(); sticks.turn(k, a.x + d.x / 2, a.y + d.y / 2, a.z + d.z / 2, [1, l, 1], quat.setFromUnitVectors(Y, d.divideScalar(l))); }); sticks.done();
    const near = (i) => bonds.filter((b) => b.includes(i)).map((b) => b[0] + b[1] - i);
    return { g, pts, near, paint(i, on) { const n = on ? near(i) : []; pts.forEach((_, k) => balls.tint(k, on && k === i ? 'accent' : n.includes(k) ? 'yellow' : BLACK)); bonds.forEach((b, k) => sticks.tint(k, on && b.includes(i) ? 'accent' : 'grey')); balls.done(); sticks.done(); } };
  };
  const a0 = 3.567, cube = [], base = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) for (const b of base) for (const h of [0, 0.25]) { const q = [i + b[0] + h, j + b[1] + h, k + b[2] + h]; if (q.every((v) => v <= 2.01)) cube.push(q.map((v) => (v - 1) * a0)); }
  const gem = model(cube.filter((a) => cube.filter((b) => a !== b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.7).length > 1), CD);
  const centre = gem.pts.reduce((m, q, i) => (gem.near(i).length === 4 && Math.hypot(q[0] + 0.9, q[1], q[2] - 1.8) < Math.hypot(gem.pts[m][0] + 0.9, gem.pts[m][1], gem.pts[m][2] - 1.8) ? i : m), 0);
  const layers = [0, 1, 2, 3].map((k) => { const l = []; for (let i = -6; i < 7; i++) for (let j = -5; j < 6; j++) for (const h of [0, 1]) { const x = i * 2.46 + (((j % 2) + 2) % 2) * 1.23, z = j * 2.13 + h * 1.42 + (k % 2 ? 1.42 : 0) - 0.7; if (Math.abs(x) < 4.4 && Math.abs(z) < 3.7) l.push([x, 0, z]); } const n = (a) => l.filter((b) => a !== b && Math.hypot(a[0] - b[0], a[2] - b[2]) < 1.7).length; return model(l.filter((a) => n(a) > 1), [CG[0], CG[1] + (k - 1.5) * 3.35 * u, 0]); });
  const top = layers[3], mid = top.pts.reduce((m, q, i) => (top.near(i).length === 3 && Math.hypot(q[0], q[2] - 1) < Math.hypot(top.pts[m][0], top.pts[m][2] - 1) ? i : m), 0);
  const arrows = [CD, CG].map(() => { const a = s.arrow('hot', { r: 0.07 }); root.add(a); return a; });
  s.label('diamond', () => root.visible && [CD[0], 4.35, 0], { side: 'top' }); s.label('graphite', () => root.visible && [CG[0], 4.85, 0], { side: 'top' });
  // Below: the same two at work. A glass cutter on a pane, a pencil on paper.
  root.add(s.box(9.4, 0.14, 3, 'wood', { at: [0, -0.535, 2.2], r: 0.03 }), s.box(3.2, 0.08, 1.5, 'glass', { at: [-2.5, -0.42, 2.3], opacity: 0.55 }), s.box(3.2, 0.03, 1.5, 'white', { at: [2.5, -0.45, 2.3], r: 0 }));
  const tool = s.group(s.mesh(new THREE.OctahedronGeometry(0.085), 'ice', { rough: 0.05, flat: true }), s.lathe([[0.05, 0.03], [0.085, 0.09], [0.1, 0.2], [0.075, 0.26], [0.055, 0.32], [0.055, 0.6], [0.09, 0.64]], 'steel', { side: undefined }), s.lathe([[0.105, 0.62], [0.115, 0.66], [0.115, 0.76], [0.1, 0.8]], 'gold', { side: undefined }), s.lathe([[0.09, 0.78], [0.1, 0.84], [0.13, 1.05], [0.115, 1.35], [0.085, 1.62], [0.1, 1.82], [0.09, 1.93], [0.001, 1.97]], 'darkwood', { side: undefined, rough: 0.4 })),
    // A pencil: lead, the wood that the sharpener bared, six painted sides, a metal sleeve and a rubber.
    pen = s.group(s.lathe([[0.001, 0], [0.012, 0.01], [0.044, 0.15]], 'black', { side: undefined, rough: 0.4 }), s.lathe([[0.043, 0.148], [0.13, 0.46], [0.12, 0.5]], '#dcb482', { side: undefined, tex: 'wood', texSize: 0.7 }), s.extrude(Array.from({ length: 6 }, (_, i) => [0.125 * Math.cos((i * Math.PI) / 3), 0.125 * Math.sin((i * Math.PI) / 3)]), 1.42, 'yellow', { rot: [Math.PI / 2, 0, 0], at: [0, 1.17, 0], bevel: 0.012, rough: 0.35 }), s.lathe([[0.12, 1.86], ...[0, 1, 2, 3, 4, 5].map((i) => [i % 2 ? 0.118 : 0.132, 1.89 + i * 0.03]), [0.125, 2.08]], 'zinc', { side: undefined }), s.lathe([[0.115, 2.06], [0.118, 2.2], [0.09, 2.24], [0.001, 2.25]], 'pink', { side: undefined, rough: 0.9 })); for (const g of [tool, pen]) { g.rotation.set(0.35, 0, -0.5); root.add(g); }
  const cut = s.rope(3, 'white', { r: 0.016 }), line = s.rope(90, 'black', { r: 0.018 }); root.add(cut.bodies.mesh, cut.joints.mesh, line.bodies.mesh, line.joints.mesh);
  const flakes = s.many(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 6), 40, BLACK, {}); root.add(flakes.mesh); const rand = s.rng(4), FL = Array.from({ length: 40 }, () => [rand.gauss() * 0.05, rand.gauss() * 0.05, rand() * 6]);
  const path = (k) => [1.25 + k * 2.4, -0.425, 2.35 + Math.sin(k * 26) * 0.24]; let off = 0, clock = 0, turn = 0, tipAt = [0, 0, 0], penAt = [0, 0, 0]; const SLIP = 0.14; // GPa, measured for perfect graphite
  s.anchor('gem', () => root.visible && [CD[0] - 0.9, CD[1] + 0.9, 1.2]); s.anchor('sheets', () => root.visible && [CG[0] + 1.35 + off, CG[1] + 0.5 * 3.35 * u, 0.9]); s.anchor('gap', () => root.visible && [CG[0] + 0.9, CG[1], 1.2]); s.anchor('four', () => root.visible && gem.pts[centre].map((v, i) => v * u + CD[i])); s.anchor('three', () => root.visible && [CG[0] + top.pts[mid][0] * u + off * 3, CG[1] + 1.5 * 3.35 * u, top.pts[mid][2] * u]); s.anchor('top', () => root.visible && [CG[0] + off * 3 - 1.3, CG[1] + 1.5 * 3.35 * u, 0.9]);
  s.anchor('flake', () => root.visible && [penAt[0] - 0.25, -0.42, path((penAt[0] - 1.25 - 0.25) / 2.4)[2]]); s.anchor('tip', () => root.visible && [tool.position.x, tool.position.y, tipAt[2]]);
  return {
    root, start() { off = 0; this.mark(); }, again() { s.set('push', 0); off = 0; }, mark() { gem.paint(centre, p.mark); top.paint(mid, p.mark); },
    update(dt, t) {
      const strain = p.push / 535; gem.g.matrixAutoUpdate = false; gem.g.matrix.makeShear(0, 0, strain, 0, 0, 0).setPosition(CD[0] + strain * 1.3, CD[1], CD[2]); // stiffness of diamond against shear: 535 GPa
      if (p.push > SLIP) off = Math.min(0.62, off + dt * (0.12 + p.push * 0.05)); layers.forEach((l, k) => { l.g.position.x = CG[0] + off * k + (p.push > 0 && off < 0.6 ? Math.sin(t * 9 + k) * 0.006 : 0); });
      const L = 0.35 + p.push * 0.05; arrows[0].set([CD[0] - 1.7 - L, CD[1] + 1.3, 0], [CD[0] - 1.6, CD[1] + 1.3, 0]); arrows[1].set([CG[0] - 1.75 - L + off * 3, CG[1] + 1.8, 0], [CG[0] - 1.65 + off * 3, CG[1] + 1.8, 0]); arrows.forEach((a) => { a.visible = p.push > 0; });
      turn = (turn + dt / 9) % 1; const k = Math.min(1, turn / 0.8), away = smooth((turn - 0.85) / 0.1) * 0.5; tipAt = [-3.8 + k * 2.6, -0.37, 2.3]; tool.position.set(tipAt[0], tipAt[1] + 0.07 + away, tipAt[2]); cut.set([[-3.8, -0.375, 2.3], [Math.max(-3.79, tipAt[0]), -0.375, 2.3]]);
      const pts = []; for (let i = 0; i <= 88 * k; i++) pts.push(path(i / 88)); pts.push(path(k)); penAt = path(k); pen.position.set(penAt[0], penAt[1] + away, penAt[2]); line.set(pts); FL.forEach((f, i) => { const m = (i + 0.5) / 40; if (m > k) { flakes.hide(i); return; } const q = path(m); flakes.turn(i, q[0] + f[0], q[1] + 0.02, q[2] + f[1], 1, quat.setFromAxisAngle(Y, f[2])); }); flakes.done();
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', 'Shared pairs of electrons in both'); s.read('b', `Diamond bends by ${fmt(strain * 100, 1)} %; graphite ${off > 0.02 ? 'has slipped' : 'holds'}`); s.read('c', 'Shared with 4 neighbours in diamond, 3 in graphite'); s.read('d', `${fmt(p.push, 1)} GPa. Graphite slips above ${fmt(SLIP, 2)}`);
    },
  };
}
