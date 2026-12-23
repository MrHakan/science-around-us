// Three small models of particles in motion: atoms that attract and repel (Lennard-Jones, so they
// really freeze, melt and boil), a smell spreading between two rooms, and a gas squeezed by a pump.
import { fmt, clamp } from '../kit.js';
import { chair, person, pot, table, thermometer } from '../sim/props.js';

const K = 0.5; // scene units per atom diameter

export default {
  id: 'atoms',
  label: 'Atoms in a glass box that freeze, melt and boil as the temperature changes',
  views: {
    home: { from: [5.5, 4.2, 9.5], at: [0, 2, 0] },
    close: { from: [2.6, 1.9, 3.6], at: [0, 0.9, 0] },
    rooms: { from: [0.5, 7.2, 9.6], at: [0.2, 0.7, 0] },
    nose: { from: [5.6, 3.1, 4.6], at: [2.9, 1.2, 0] },
    pump: { from: [5.2, 5, 11.6], at: [0, 2.85, 0], tall: true },
    piston: { from: [3.3, 4.7, 7.2], at: [0, 2.35, 0], tall: true },
  },
  params: {
    mode: { label: 'Show', value: 'state', options: [{ value: 'state', label: 'Heat it' }, { value: 'smell', label: 'Let a smell loose', view: 'rooms' }, { value: 'pump', label: 'Squeeze it' }] },
    temp: { label: 'Temperature', min: 0.05, max: 2, step: 0.01, value: 0.25, hint: 'In model units: a solid below about 0.5, boiling above about 1.2.', when: (p) => p.mode === 'state' },
    speed: { label: 'Colour by speed', value: false, when: (p) => p.mode !== 'smell' },
    door: { label: 'Door open', value: true, when: (p) => p.mode === 'smell' },
    squeeze: { label: 'Push the handle down', min: 0, max: 1, step: 0.01, value: 0, digits: 0, format: (v) => `${Math.round(v * 100)} %`, when: (p) => p.mode === 'pump' },
  },
  actions: { freeze: 'Freeze', melt: 'Melt', boil: 'Boil', reset: 'Start again' },
  readouts: { state: 'Looks like', a: { state: 'Measured temperature', smell: 'Temperature', pump: 'Temperature' }, b: { state: 'Neighbours per atom', smell: 'Next door', pump: 'Room' } },
  notes: {
    atom: { title: 'One atom', text: 'It never sits still. Its speed changes with every bump, but its size never does.' },
    box: { title: 'The box', text: 'Atoms bounce off the walls. All those tiny knocks together are what we call pressure.' },
  },
  anchors: ['heat', 'cook', 'nose', 'door', 'handle', 'gas'],

  build(s) {
    const { p } = s;
    s.ground(-0.16);
    const scenes = { state: stateModel(s), smell: smellModel(s), pump: pumpModel(s) };
    let now = scenes[p.mode];
    s.anchor('atom', () => now.atom());
    s.anchor('box', () => (p.mode === 'smell' ? [-4, 1.6, 2] : p.mode === 'pump' ? [1.1, 1, 0] : [3, 4, 2]));
    const preset = (t) => () => { s.set('mode', 'state'); s.set('temp', t); };
    return {
      on: {
        mode(v) { now = scenes[v]; for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; now.reset(); },
      },
      act: { freeze: preset(0.08), melt: preset(0.7), boil: preset(1.5), reset() { if (p.mode === 'pump') s.set('squeeze', 0); if (p.mode === 'state') s.set('temp', 0.25); now.reset(); } },
      update(dt, t) { now.update(dt, t); },
    };
  },
};

/** Joins all parts of a group that never move against each other into one mesh per material. */
function weld({ THREE }, g) {
  const sets = new Map(), own = new THREE.Matrix4(); g.updateMatrixWorld(true); own.copy(g.matrixWorld).invert();
  g.traverse((m) => {
    if (!m.isMesh) return;
    const key = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(), at = own.clone().multiply(m.matrixWorld), q = m.geometry.clone().applyMatrix4(at); q.deleteAttribute('uv');
    if (!q.index) q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i));
    if (at.determinant() < 0) { const a = q.index.array; for (let k = 0; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]]; }
    if (!sets.has(key)) sets.set(key, [m, []]); sets.get(key)[1].push(q);
  });
  g.clear(); for (const [m, list] of sets.values()) { const one = new THREE.Mesh(list.length > 1 ? THREE.mergeGeometries(list) : list[0], m.material); one.castShadow = m.castShadow; one.receiveShadow = m.receiveShadow; one.renderOrder = m.renderOrder; g.add(one); }
  return g;
}
/** Turned wooden foot that carries a thermometer. */
const foot = (s, h) => s.lathe([[0, 0], [0.4, 0], [0.42, 0.03], [0.4, 0.07], [0.24, 0.12], [0.13, 0.2], [0.13, h - 0.08], [0.2, h - 0.04], [0.2, h], [0, h]], 'wood', { tex: 'wood', seg: 44 });
// Everything a model draws goes into its own group so models can be shown one at a time.
const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. attraction, repulsion, temperature ----------

function stateModel(s) {
  const { p, rng } = s, { root, take } = own(s);
  const N = 160, L = [12, 9, 8], DT = 0.005, G = 0.06, CUT2 = 6.25;
  const x = new Float64Array(N * 3), v = new Float64Array(N * 3), a = new Float64Array(N * 3);
  const rand = rng(42);
  const balls = take(s.many('ball', N, 'accent', { r: K * 0.5, rough: 0.55 }));
  take(glassBox(s, L.map((l) => l * K), [0, (L[1] * K) / 2 + 0.03, 0]));
  const therm = take(thermometer(s, { h: 3.4 }));
  therm.position.set(-3.9, 0.32, 0.6); const base = take(foot(s, 0.32)); base.position.set(-3.9, 0, 0.6); take(table(s, { w: 9.8, d: 5.8, h: 0.15 }));
  s.anchor('heat', () => therm.getWorldPosition(new s.THREE.Vector3()).add(new s.THREE.Vector3(0, 1.6, 0)));
  let T = 0.25, count = 0;

  function reset() {
    // Close-packed layers on the floor of the box.
    const d = 1.12; let i = 0;
    for (let k = 0; i < N; k++) for (let r = 0; r < 6 && i < N; r++) for (let c = 0; c < 7 && i < N; c++, i++) {
      x[i * 3] = L[0] / 2 + (c - 3 + ((r + k) % 2) * 0.5) * d;
      x[i * 3 + 2] = L[2] / 2 + (r - 2.5 + (k % 2) / 3) * d * 0.866;
      x[i * 3 + 1] = 0.55 + k * d * 0.816;
      for (let q = 0; q < 3; q++) v[i * 3 + q] = rand.gauss() * Math.sqrt(p.temp);
    }
    T = p.temp;
    forces();
  }
  function forces() {
    a.fill(0);
    for (let i = 0; i < N; i++) {
      const xi = x[i * 3], yi = x[i * 3 + 1], zi = x[i * 3 + 2];
      for (let j = i + 1; j < N; j++) {
        const dx = xi - x[j * 3]; if (dx > 2.5 || dx < -2.5) continue;
        const dy = yi - x[j * 3 + 1], dz = zi - x[j * 3 + 2];
        let r2 = dx * dx + dy * dy + dz * dz;
        if (r2 > CUT2) continue;
        r2 = Math.max(r2, 0.68);
        const i2 = 1 / r2, i6 = i2 * i2 * i2, f = 24 * i2 * i6 * (2 * i6 - 1);
        a[i * 3] += f * dx; a[i * 3 + 1] += f * dy; a[i * 3 + 2] += f * dz;
        a[j * 3] -= f * dx; a[j * 3 + 1] -= f * dy; a[j * 3 + 2] -= f * dz;
      }
      a[i * 3 + 1] -= G;
    }
  }
  function step() {
    let ke = 0;
    for (let i = 0; i < N * 3; i++) {
      v[i] += 0.5 * DT * a[i]; x[i] += DT * v[i];
      const l = L[i % 3];
      if (x[i] < 0.5) { x[i] = 0.5; v[i] = Math.abs(v[i]); } else if (x[i] > l - 0.5) { x[i] = l - 0.5; v[i] = -Math.abs(v[i]); }
    }
    forces();
    for (let i = 0; i < N * 3; i++) { v[i] += 0.5 * DT * a[i]; ke += v[i] * v[i]; }
    const now = ke / (3 * N);
    const k = Math.sqrt(clamp(1 + (DT / 0.2) * (p.temp / Math.max(now, 1e-6) - 1), 0.9, 1.1));
    for (let i = 0; i < N * 3; i++) v[i] *= k;
    T += (now - T) * 0.01;
  }
  const at = (i) => [(x[i * 3] - L[0] / 2) * K, x[i * 3 + 1] * K, (x[i * 3 + 2] - L[2] / 2) * K];
  const hot = s.tone('hot'), cold = s.tone('cold'), mid = s.tone('accent');
  return {
    root, reset,
    atom: () => at(12),
    update(dt) {
      const n = dt > 0 ? 7 : 0;
      for (let k = 0; k < n; k++) step();
      for (let i = 0; i < N; i++) {
        balls.at(i, ...at(i));
        if (p.speed) { const q = Math.hypot(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]) / Math.sqrt(3 * Math.max(T, 0.05)); balls.tint(i, q > 1.25 ? hot : q < 0.7 ? cold : mid); } else balls.tint(i, mid);
      }
      balls.done();
      therm.set(T / 2);
      if (count++ % 12) return;
      let near = 0;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if ((x[i * 3] - x[j * 3]) ** 2 + (x[i * 3 + 1] - x[j * 3 + 1]) ** 2 + (x[i * 3 + 2] - x[j * 3 + 2]) ** 2 < 2.1) near += 2;
      const c = near / N;
      s.read('state', c > 5.5 && T < 0.5 ? 'Solid (crystal)' : c > 4 ? 'Liquid' : c > 2.4 ? 'Liquid and vapour' : 'Gas');
      s.read('a', `${fmt(T, 2)} (model units)`); s.read('b', fmt(c, 1));
    },
  };
}

// ---------- 2. a smell crosses two rooms ----------

function smellModel(s) {
  const { p, rng } = s, { root, take } = own(s);
  const rand = rng(7), N = 420, SMELL = 130, X = 4, Z = 2, H = 2.1, R = 0.055;
  const pos = [], vel = [];
  const dots = take(s.many('ball', N, 'faint', { r: R, cast: false }));
  // Two rooms with glass outer walls: floor boards, a plastered wall with a door frame, a panelled door with its handle.
  const fix = take(s.group()), trim = '#8a5a34'; fix.add(s.box(X * 2 + 0.3, 0.12, Z * 2 + 0.3, 'planks', { r: 0, at: [0, -0.06, 0] }), s.box(X * 2 + 0.16, H, 0.06, 'glass', { at: [0, H / 2, -Z - 0.04], opacity: 0.35 }), s.box(X * 2 + 0.24, 0.05, 0.1, 'white', { at: [0, H + 0.02, -Z - 0.04] }), s.box(X * 2, 0.12, 0.03, 'white', { at: [0, 0.06, -Z + 0.01] }));
  for (const x of [-1, 1]) fix.add(s.box(0.06, H, Z * 2, 'glass', { at: [x * (X + 0.04), H / 2, 0], opacity: 0.25 }));
  for (const z of [-1.25, 1.25]) fix.add(s.box(0.1, H, 1.5, 'plaster', { r: 0, at: [0, H / 2, z] }), s.box(0.13, 0.12, 1.42, 'white', { at: [0, 0.06, z * 1.03] })); fix.add(s.box(0.1, 0.5, 1, 'plaster', { r: 0, at: [0, H - 0.25, 0] }), s.box(0.14, 0.05, 4, 'white', { at: [0, H + 0.02, 0] }));
  for (const z of [-0.53, 0.53]) fix.add(s.box(0.16, H - 0.46, 0.07, trim, { at: [0, (H - 0.46) / 2, z] })); fix.add(s.box(0.16, 0.07, 1.13, trim, { at: [0, H - 0.47, 0] }));
  const LH = H - 0.53, leaf = take(weld(s, s.group(s.box(0.05, LH, 0.96, 'wood', { at: [0, LH / 2 + 0.01, 0.5] }), ...[0.42, 1.12].flatMap((y) => [-1, 1].map((k) => s.box(0.014, y > 1 ? 0.6 : 0.52, 0.66, 'wood', { at: [k * 0.03, y, 0.5], r: 0.006 }))), ...[-1, 1].flatMap((k) => [s.cyl(0.03, 0.02, 'steel', { rot: [0, 0, Math.PI / 2], at: [k * 0.035, 0.8, 0.89] }), s.box(0.02, 0.022, 0.14, 'steel', { at: [k * 0.065, 0.8, 0.84] }), s.cyl(0.01, 0.05, 'steel', { rot: [0, 0, Math.PI / 2], at: [k * 0.05, 0.8, 0.89] })]))));
  leaf.position.set(0, 0, -0.5);
  // Kitchen: cooker with its oven, a cupboard with a worktop, a pot of soup. Next door: a table and a chair.
  const kit = s.group(s.box(1.1, 0.74, 0.68, 'white', { rough: 0.3, at: [0, 0.39, 0] }), s.box(1.12, 0.04, 0.7, '#2f3236', { rough: 0.15, at: [0, 0.78, 0] }), s.box(0.86, 0.42, 0.03, '#2f3236', { rough: 0.15, at: [0, 0.32, 0.345] }), s.box(0.62, 0.24, 0.02, '#5b4632', { rough: 0.1, at: [0, 0.31, 0.36] }), s.cyl(0.014, 0.8, 'steel', { rot: [0, 0, Math.PI / 2], at: [0, 0.57, 0.4] }), ...[-0.36, 0.36].map((x) => s.box(0.02, 0.02, 0.05, 'steel', { at: [x, 0.57, 0.375] })), ...[-0.4, -0.24, 0.24, 0.4].map((x) => s.cyl(0.035, 0.04, 'steel', { rot: [Math.PI / 2, 0, 0], at: [x, 0.68, 0.355], seg: 20 })), ...[[-0.3, 0.12], [0.3, -0.12], [-0.3, -0.18], [0.3, 0.2]].map(([x, z], i) => s.ring(i < 2 ? 0.14 : 0.1, 0.006, 'grey', { rot: [Math.PI / 2, 0, 0], at: [x, 0.802, z], cast: false })),
    s.box(1.0, 0.7, 0.62, '#7fa3a0', { at: [1.08, 0.4, -0.02], rough: 0.6 }), s.box(1.04, 0.05, 0.7, 'wood', { at: [1.08, 0.775, 0] }), ...[0.84, 1.33].flatMap((x) => [s.box(0.45, 0.6, 0.02, '#8db1ae', { at: [x, 0.42, 0.3], rough: 0.6 }), s.ball(0.02, 'steel', { at: [x + (x < 1 ? 0.18 : -0.18), 0.55, 0.32], seg: 12 })]), s.box(0.5, 0.02, 0.32, 'darkwood', { at: [1.0, 0.81, 0.08] }), ...[[0.92, 0.02], [1.06, 0.12], [1.12, 0.0]].map(([x, z]) => s.ball(0.06, x > 1.1 ? 'green' : 'red', { at: [x, 0.87, z], seg: 20 }))); kit.position.set(-3.2, 0, -1.2); fix.add(kit);
  const stool = chair(s, { h: 0.95, seat: 'red' }), board = table(s, { w: 1.3, d: 0.8, h: 0.05, legs: 0.68, y: 0.74 }); stool.position.set(1.25, 0, -1.1); stool.rotation.y = Math.PI / 2; board.position.set(2.15, 0, -1.4); fix.add(s.cyl(0.17, 0.02, 'white', { at: [2.0, 0.75, -1.3], rough: 0.2 }), s.cyl(0.05, 0.13, 'glass', { at: [2.35, 0.805, -1.35], opacity: 0.6 })); take(stool); take(board); weld(s, fix);
  const soup = take(pot(s, { r: 0.27, h: 0.3, liquid: 'orange', level: 0.8 })); soup.position.set(-3.2, 0.81, -1.2);
  const nose = take(person(s, { h: 1.6, shirt: 'teal' })); nose.position.set(3.1, 0, 0); nose.rotation.y = -Math.PI / 2;
  s.anchor('cook', [-3.2, 1.3, -1.2]);
  s.anchor('door', () => [0, 1.1, 0]);
  s.anchor('nose', [2.97, 1.49, 0]);
  const orange = s.tone('orange'), air = s.tone(s.c.dark ? 'grey' : 'rule');
  let time = 0, swing = 0, clock = 0;
  function reset() {
    time = 0;
    for (let i = 0; i < N; i++) {
      const smell = i < SMELL;
      pos[i] = smell ? [-3.2 + rand.range(-0.25, 0.25), 1.2 + rand() * 0.2, -1.2 + rand.range(-0.25, 0.25)] : [rand.range(-X, X), rand.range(0.1, H), rand.range(-Z, Z)];
      if (!smell && Math.abs(pos[i][0]) < 0.12) pos[i][0] = 0.4;
      vel[i] = [rand.gauss(), rand.gauss(), rand.gauss()].map((q) => q * 1.5);
      dots.tint(i, smell ? orange : air);
    }
  }
  return {
    root, reset,
    atom: () => pos[3] || [0, 1, 0],
    update(dt) {
      time += dt;
      swing += ((p.door ? 1.9 : 0) - swing) * Math.min(1, dt * 5);
      leaf.rotation.y = -swing;
      let there = 0;
      for (let i = 0; i < N; i++) {
        const q = pos[i], w = vel[i], old = q[0];
        // Knocked onto a new path by other molecules every so often: a random walk.
        if (rand() < dt * 5) { w[0] = rand.gauss() * 1.5; w[1] = rand.gauss() * 1.5; w[2] = rand.gauss() * 1.5; }
        for (let k = 0; k < 3; k++) q[k] += w[k] * dt;
        const inDoor = p.door && Math.abs(q[2]) < 0.45 && q[1] < H - 0.55;
        if (old * q[0] <= 0 && !inDoor) { q[0] = old || 0.1; w[0] = -w[0]; }
        if (Math.abs(q[0]) > X - R) { q[0] = Math.sign(q[0]) * (X - R); w[0] = -w[0]; }
        if (Math.abs(q[2]) > Z - R) { q[2] = Math.sign(q[2]) * (Z - R); w[2] = -w[2]; }
        if (q[1] < R) { q[1] = R; w[1] = Math.abs(w[1]); } else if (q[1] > H - R) { q[1] = H - R; w[1] = -Math.abs(w[1]); }
        if (i < SMELL && q[0] > 0) there += 1;
        dots.at(i, q[0], q[1], q[2], i < SMELL ? 1.5 : 1);
      }
      dots.done();
      if ((clock += dt) > 0.25) { clock = 0; s.read('state', there < 2 ? 'No smell next door yet' : there < 30 ? 'A faint smell' : 'Smells of dinner'); s.read('a', '20 °C'); s.read('b', `${there} of ${SMELL} smell molecules next door`); }
    },
  };
}

// ---------- 3. squeezing a gas heats it ----------

function pumpModel(s) {
  const { p, rng } = s, { root, take } = own(s);
  const rand = rng(11), N = 150, R = 0.07, W = 0.86, FULL = 3.2, V0 = 2.4;
  const pos = [], vel = [];
  const dots = take(s.many('ball', N, 'accent', { r: R }));
  // A floor pump with a clear barrel: foot plates, a hose with its end plugged, a piston with rubber seals, wooden grips.
  const TOP = FULL + 0.36; take(s.box(7.4, 0.14, 4.2, 'planks', { r: 0, at: [-0.4, -0.29, 0] })); take(s.lathe([[1, 0.02], [1, TOP], [0.94, TOP], [0.94, 0.02]], 'glass', { opacity: 0.24, seg: 72, cast: false }));
  take(weld(s, s.group(s.lathe([[0, -0.2], [1.12, -0.2], [1.16, -0.16], [1.16, 0.06], [1.1, 0.12], [1.02, 0.14], [1.02, 0.02], [0, 0.02]], 'iron', { seg: 72 }), ...[-1, 1].map((k) => s.box(0.95, 0.09, 0.8, 'iron', { at: [k * 1.35, -0.165, 0], r: 0.035 })), ...[-1, 1].flatMap((k) => [0, 1, 2, 3].map((i) => s.box(0.06, 0.03, 0.62, 'black', { at: [k * (1.3 + i * 0.13), -0.11, 0], r: 0.012 }))),
    s.lathe([[0.94, TOP - 0.1], [1.05, TOP - 0.1], [1.07, TOP - 0.05], [1.07, TOP + 0.05], [1.0, TOP + 0.1], [0.22, TOP + 0.16], [0.2, TOP + 0.3], [0.11, TOP + 0.32], [0.11, TOP]], 'steel', { seg: 72, rough: 0.3 }), s.cyl(0.07, 0.3, 'steel', { at: [0.3, -0.06, 1.14], rot: [Math.PI / 2, 0, 0] }),
    s.tube([[0.3, -0.06, 1.25], [0.32, -0.1, 1.5], [0.7, -0.15, 1.8], [1.5, -0.15, 1.75], [2.1, -0.15, 1.2], [2.35, -0.15, 0.6]], 0.06, 'black', { seg: 70, rough: 0.7 }), s.lathe([[0, 0], [0.08, 0], [0.09, 0.03], [0.09, 0.24], [0.06, 0.27], [0, 0.28]], 'steel', { at: [2.35, -0.14, 0.62], rot: [-Math.PI / 2, 0, -0.35], rough: 0.3 }), s.cyl(0.12, 0.14, 'red', { at: [2.44, -0.14, 0.33], rot: [Math.PI / 2, 0, 0.3] }))));
  const piston = take(weld(s, s.group(s.lathe([[0, 0], [0.88, 0], [0.9, 0.02], [0.9, 0.16], [0.86, 0.18], [0.3, 0.2], [0.22, 0.3], [0.12, 0.34], [0, 0.34]], 'steel', { seg: 64, rough: 0.3 }), ...[0.045, 0.135].map((y) => s.ring(0.9, 0.034, 'black', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], rough: 0.8 })), s.cyl(0.085, 2.55, 'steel', { at: [0, 1.45, 0], rough: 0.2 }), s.lathe([[0, 0], [0.13, 0], [0.13, 0.28], [0, 0.28]], 'steel', { at: [0, 2.6, 0], rough: 0.3 }), ...[-1, 1].map((k) => s.lathe([[0, 0], [0.09, 0], [0.13, 0.08], [0.145, 0.25], [0.12, 0.48], [0.13, 0.62], [0.08, 0.68], [0, 0.68]], 'darkwood', { tex: 'darkwood', at: [k * 0.1, 2.75, 0], rot: [0, 0, -k * Math.PI / 2], seg: 32 }))))); 
  const therm = take(thermometer(s, { h: 2.8 })); therm.position.set(-2.1, 0.14, 0.4); const base = take(foot(s, 0.36)); base.position.set(-2.1, -0.22, 0.4);
  s.anchor('handle', () => [0.5, piston.position.y + 2.78, 0.05]);
  s.anchor('gas', () => [0.3, piston.position.y * 0.5, 0.5]);
  const hot = s.tone('hot'), cold = s.tone('cold'), mid = s.tone('accent'), mix = new s.THREE.Color();
  let y = FULL, T = 293, clock = 0;
  function reset() {
    y = FULL - p.squeeze * (FULL - 1.1); T = 293;
    for (let i = 0; i < N; i++) { const r = Math.sqrt(rand()) * W, q = rand() * 6.283; pos[i] = [r * Math.cos(q), rand.range(R, y - R), r * Math.sin(q)]; vel[i] = [rand.gauss(), rand.gauss(), rand.gauss()].map((k) => k * V0 * 0.577); }
    const even = V0 / Math.sqrt(vel.reduce((m, w) => m + w[0] ** 2 + w[1] ** 2 + w[2] ** 2, 0) / N); for (const w of vel) for (let k = 0; k < 3; k++) w[k] *= even; // starts at exactly 20 °C
  }
  return {
    root, reset,
    atom: () => pos[5] || [0, 1, 0],
    update(dt) {
      const goal = FULL - p.squeeze * (FULL - 1.1);
      const vy = clamp((goal - y) * 5, -0.3, 0.3); // slow compared with the molecules, as in a real pump
      y += vy * dt;
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const q = pos[i], w = vel[i];
        for (let k = 0; k < 3; k++) q[k] += w[k] * dt;
        const r = Math.hypot(q[0], q[2]);
        if (r > W) { const nx = q[0] / r, nz = q[2] / r, d = w[0] * nx + w[2] * nz; if (d > 0) { w[0] -= 2 * d * nx; w[2] -= 2 * d * nz; } q[0] = nx * W; q[2] = nz * W; }
        if (q[1] < R) { q[1] = R; w[1] = Math.abs(w[1]); }
        // Off a moving piston a molecule leaves faster: that is the work of your arm.
        if (q[1] > y - R) { q[1] = y - R; if (w[1] > vy) { const u = 2 * vy - w[1]; w[1] = Math.sign(u) * Math.sqrt(Math.max(0, w[1] ** 2 + 0.6 * (u * u - w[1] ** 2))); } } // two fifths of the work go into the spinning of the molecules
        // Bumps between molecules share the extra speed between all directions.
        if (rand() < dt * 4) { const m = Math.hypot(...w), z = rand.range(-1, 1), a = rand() * 6.283, h = Math.sqrt(1 - z * z); w[0] = m * h * Math.cos(a); w[1] = m * z; w[2] = m * h * Math.sin(a); }
        const e = w[0] ** 2 + w[1] ** 2 + w[2] ** 2;
        sum += e;
        dots.at(i, q[0], q[1], q[2]);
        dots.tint(i, p.speed ? (e > sum / (i + 1) ? hot : cold) : mix.lerpColors(mid, hot, clamp((T - 300) / 260, 0, 1)));
      }
      dots.done();
      // The walls slowly carry the heat away again.
      const now = 293 * (sum / N / (V0 * V0)), leak = Math.sqrt(1 + dt * 0.12 * (293 / Math.max(now, 1) - 1));
      for (const w of vel) { w[0] *= leak; w[1] *= leak; w[2] *= leak; }
      T += (now - T) * Math.min(1, dt * 6);
      piston.position.y = y;
      therm.set(clamp((T - 230) / 450, 0, 1));
      if ((clock += dt) > 0.15) { clock = 0; s.read('state', 'Air in a blocked pump'); s.read('a', `${fmt(T - 273, 0)} °C`); s.read('b', `${y > FULL * 0.98 ? 'All of its space' : `Squeezed to ${fmt((y / FULL) * 100, 0)} % of its space`}`); }
    },
  };
}

/** Thin-edged glass box. */
export function glassBox(s, [w, h, d], at) {
  const g = s.group(s.box(w, h, d, 'glass', { opacity: 0.1, cast: false, receive: false, r: 0 })), bars = s.group(), rod = { seg: 12, cast: false }, name = 'steel';
  g.children[0].renderOrder = 3;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bars.add(s.cyl(0.028, h, name, { at: [(x * w) / 2, 0, (z * d) / 2], ...rod }), s.ball(0.055, name, { at: [(x * w) / 2, h / 2, (z * d) / 2], seg: 14, cast: false }));
  for (const z of [-1, 1]) bars.add(s.cyl(0.028, w, name, { at: [0, h / 2, (z * d) / 2], rot: [0, 0, Math.PI / 2], ...rod })); for (const x of [-1, 1]) bars.add(s.cyl(0.028, d, name, { at: [(x * w) / 2, h / 2, 0], rot: [Math.PI / 2, 0, 0], ...rod }));
  bars.add(s.box(w + 0.24, 0.1, d + 0.24, 'darkwood', { at: [0, -h / 2 - 0.03, 0] })); g.add(weld(s, bars));
  g.position.set(...at);
  return g;
}
