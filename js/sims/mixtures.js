// Four glasses: sugar or salt dissolving in water (measured solubility), salt water boiled and caught
// again, salt water pressed through a membrane (osmotic pressure decides the flow), and oil shaken
// into vinegar (drops rise by Stokes' law and merge). An enlarged view shows the molecules.
import { fmt, clamp } from '../kit.js';
import { vessel, burner, flame, balance, table, ATOM } from '../sim/props.js';

// Grams that dissolve in 100 g of water at 0, 20, 40, 60, 80, 100 °C.
const LIMIT = { sugar: [179, 204, 238, 287, 362, 487], salt: [35.7, 35.9, 36.4, 37.1, 38, 39.2] };
const limit = (k, T) => { const i = Math.min(4, Math.floor(T / 20)), f = T / 20 - i; return 2 * (LIMIT[k][i] * (1 - f) + LIMIT[k][i + 1] * f); };
const WATER = 200;

export default {
  id: 'mixtures',
  label: 'A glass of water on a kitchen scale with sugar on the bottom, and next to it the sugar’s molecules enlarged',
  views: {
    home: { from: [0.8, 3.4, 11.8], at: [0.1, 1.75, 0] },
    crystal: { from: [3.4, 2.9, 7.2], at: [2.35, 1.75, 0] },
    glass: { from: [-1.9, 3, 9], at: [-2.45, 1.35, 0], tall: true },
    flask: { from: [-1.9, 2.7, 6.2], at: [-2.4, 1.75, 0], tall: true },
    boil: { from: [0.5, 3.4, 11.2], at: [0, 1.85, 0] },
    press: { from: [0.1, 3.3, 12.4], at: [-0.7, 1.45, 0] },
    skin: { from: [1.2, 2.3, 5.4], at: [0.2, 1.35, 0] },
    oil: { from: [0.6, 3.2, 11.8], at: [0.1, 1.8, 0] },
    border: { from: [3.2, 2.6, 7.2], at: [2.45, 1.9, 0] },
    jar: { from: [-1.8, 2.7, 7.8], at: [-2.5, 1.65, 0], tall: true },
  },
  params: {
    mode: { label: 'Show', value: 'sugar', options: [{ value: 'sugar', label: 'Dissolve it', view: 'home' }, { value: 'boil', label: 'Boil seawater', view: 'boil' }, { value: 'press', label: 'Press seawater', view: 'press' }, { value: 'oil', label: 'Shake oil in', view: 'oil' }] },
    solid: { label: 'Stir in', value: 'sugar', options: [{ value: 'sugar', label: 'Sugar' }, { value: 'salt', label: 'Table salt' }], when: (p) => p.mode === 'sugar' },
    grams: { label: 'Amount in 200 g of water', min: 0, max: 600, step: 10, value: 50, unit: 'g', when: (p) => p.mode === 'sugar' },
    temp: { label: 'Water temperature', min: 0, max: 100, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'sugar' },
    stir: { label: 'Stir', value: false, when: (p) => p.mode === 'sugar' },
    heat: { label: 'Flame on', value: true, when: (p) => p.mode === 'boil' },
    bar: { label: 'Pressure on the seawater', min: 0, max: 80, step: 1, value: 60, unit: 'bar', when: (p) => p.mode === 'press' },
    yolk: { label: 'Add egg yolk', value: false, when: (p) => p.mode === 'oil' },
  },
  actions: { spoon: { label: 'Add 50 g', primary: true }, empty: 'Fresh water', shake: 'Shake the jar', again: 'Start again' },
  readouts: { a: 'State', b: { sugar: 'Dissolved', boil: 'In the flask', press: 'On the left', oil: 'Drops of oil' }, c: { sugar: 'Still solid', boil: 'Caught', press: 'Pull of the salt', oil: 'Back on top' }, d: { sugar: 'On the scale', boil: 'Heat needed', press: 'Push', oil: 'Joined' } },
  notes: {
    grain: { title: 'The crystal', text: 'Here one tiny crystal is enlarged. Water molecules tug its particles loose, one at a time.' },
    scale: { title: 'The scale', text: 'It always shows water plus everything you stirred in, dissolved or not.' },
    left: { title: 'Salt stays behind', text: 'Water leaves as steam. The salt cannot, so what remains gets saltier.' },
    membrane: { title: 'The membrane', text: 'Its gaps are less than a millionth of a millimetre wide. Water slips through; salt with its coat of water does not.' },
    layer: { title: 'Oil on top', text: 'Oil is about a tenth lighter than vinegar, so its drops rise and join up.' },
  },
  anchors: ['loose', 'tea', 'flask', 'steam', 'caught', 'ion', 'fresh', 'piston', 'drop', 'cling', 'chain', 'yolk', 'jar'],

  build(s) {
    const { p } = s;
    s.add(table(s, { w: 13.4, d: 5.6, h: 0.18, y: -0.32, legs: 3 })); s.ground(-3.5);
    const scenes = { sugar: dissolve(s), boil: boil(s), press: press(s), oil: oil(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, solid: () => scenes.sugar.start(), grams: (v) => scenes.sugar.pour(v) },
      act: {
        spoon() { s.set('mode', 'sugar'); s.set('grams', p.grams + 50); }, empty() { s.set('mode', 'sugar'); s.set('grams', 0); scenes.sugar.start(); },
        shake() { s.set('mode', 'oil'); scenes.oil.shake(); }, again() { scenes[p.mode].start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- shared pieces ----------

/** Many water molecules: .put(i, x, y, z, quaternion, scale). */
function waters(s, root, n, k = 1) {
  const o = s.many('ball', n, ATOM.O[0], { r: 0.095 * k, seg: 2, rough: 0.5 }), h = s.many('ball', n * 2, ATOM.H[0], { r: 0.062 * k, seg: 1, rough: 0.5 }), v = new s.THREE.Vector3();
  root.add(o.mesh, h.mesh);
  return {
    n,
    put(i, x, y, z, q, c = 1) { o.at(i, x, y, z, c); for (const e of [0, 1]) { v.set((e ? 1 : -1) * 0.082 * k * c, -0.058 * k * c, 0).applyQuaternion(q); h.at(i * 2 + e, x + v.x, y + v.y, z + v.z, c); } },
    hide(i) { o.hide(i); h.hide(i * 2); h.hide(i * 2 + 1); }, done() { o.done(); h.done(); },
  };
}
/** Thin edges around a block, to mark an enlarged piece. */
function frame(s, root, [w, h, d], [x, y, z]) {
  const o = { seg: 6, cast: false }, r = 0.012;
  for (const a of [-1, 1]) for (const b of [-1, 1]) root.add(s.cyl(r, h, 'faint', { ...o, at: [x + (a * w) / 2, y, z + (b * d) / 2] }), s.cyl(r, w, 'faint', { ...o, at: [x, y + (a * h) / 2, z + (b * d) / 2], rot: [0, 0, Math.PI / 2] }), s.cyl(r, d, 'faint', { ...o, at: [x + (a * w) / 2, y + (b * h) / 2, z], rot: [Math.PI / 2, 0, 0] }));
}
function pointer(s, root, from, ends) {
  for (const e of ends) { const a = new s.THREE.Vector3(...from), d = new s.THREE.Vector3(...e).sub(a), m = s.cyl(0.01, d.length(), 'faint', { seg: 6, cast: false }); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new s.THREE.Vector3(0, 1, 0), d.normalize()); root.add(m); }
}
const wander = (s, rand, sp = 1) => ({ v: [rand.gauss() * sp, rand.gauss() * sp, rand.gauss() * sp], q: new s.THREE.Quaternion().setFromEuler(new s.THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), ax: new s.THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize() });
/** Screw cap with a fluted edge, its rim at height y. */
function screwCap(s, r, h, name, y) {
  const n = s.low ? 60 : 180, g = new s.THREE.CylinderGeometry(r, r, h, n, 3), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), d = Math.hypot(x, z); if (d < r * 0.5) continue; const a = Math.atan2(z, x), up = q.getY(i) / h + 0.5, k = 1 + (up > 0.1 && up < 0.99 ? 0.012 * Math.sign(Math.sin(a * 30)) : 0) - (up > 0.99 ? 0.03 : 0); q.setX(i, x * k); q.setZ(i, z * k); } g.computeVertexNormals();
  return s.group(s.mesh(g, name, { rough: 0.4, at: [0, y + h / 2, 0] }), s.ring(r * 0.86, 0.018, name, { rough: 0.4, at: [0, y + h, 0], rot: [Math.PI / 2, 0, 0] }));
}
const turnQ = (o, w, tmp) => o.q.premultiply(tmp.setFromAxisAngle(o.ax, w));

// ---------- 1. dissolving ----------

function dissolve(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), GX = -2.5, NG = 300, tmp = new THREE.Quaternion();
  // Glass on a scale.
  const scale = balance(s, { w: 3.3 }); scale.scale.y = 0.3 / scale.top; scale.position.set(GX, -0.32, 0.33); root.add(scale);
  const glass = vessel(s, { kind: 'beaker', r: 1.12, h: 3, level: 0.34 }); glass.position.set(GX, 0, 0); root.add(glass);
  const scaleTag = s.label('', () => root.visible && [GX - 0.17, -0.13, 1.68], { side: 'center', priority: 1 });
  const grains = s.many(new THREE.BoxGeometry(0.12, 0.12, 0.12), NG, 'white', { rough: 0.6 }), dots = s.many('ball', NG, 'white', { r: 0.034, seg: 1, cast: false }); root.add(grains.mesh, dots.mesh);
  const heap = Array.from({ length: NG }, () => { const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.96; return [r * Math.cos(a), 0, r * Math.sin(a), new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6))]; });
  // Pile them up: each grain lands on what is already there, a little higher in the middle.
  heap.forEach((g, i) => { g[1] = 0.07 + (i / NG) * 0.95 * (1.25 - 0.75 * Math.hypot(g[0], g[2])); });
  const float = Array.from({ length: NG }, () => ({ r: Math.sqrt(rand()) * 1, a: rand() * 6.28, y: rand(), ph: rand() * 6 }));
  const spoon = s.group(s.loft([[0.4, 0.035, 0.03], [0.7, 0.028, 0.022], [2.4, 0.03, 0.022], [3.3, 0.06, 0.018], [3.68, 0.085, 0.016], [3.78, 0.05, 0.012]].map(([y, a, b]) => ({ at: [0, y, 0], r: [a, b] })), 'steel'), s.mesh(new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 1.35, 0.4), 'steel', { at: [0, 0.2, 0], side: 'double' })); root.add(spoon);
  // The enlarged corner of a crystal: 5 × 4 × 3 molecules.
  const C = [2.5, 1.85, 0], B = [4.4, 3.4, 2.2], M = 60; frame(s, root, B, C); pointer(s, root, [GX + 0.6, 0.25, 0.5], [[C[0] - B[0] / 2, C[1] + B[1] / 2, 1.1], [C[0] - B[0] / 2, C[1] - B[1] / 2, 1.1]]);
  const big = s.many('ball', M, 'bone', { r: 0.19, seg: 2, rough: 0.6 }), small = s.many('ball', M, 'sand', { r: 0.16, seg: 2, rough: 0.6 }); root.add(big.mesh, small.mesh);
  const site = Array.from({ length: M }, (_, i) => [i % 5, Math.floor(i / 5) % 4, Math.floor(i / 20)]), at0 = (q) => [C[0] - B[0] / 2 + 0.3 + q[0] * 0.4, C[1] - B[1] / 2 + 0.25 + q[1] * 0.4, (q[2] - 1) * 0.46];
  const mol = site.map((q) => ({ at: at0(q), home: at0(q), free: false, ...wander(s, rand), rank: q[0] + q[1] * 1.2 + rand() * 1.6 }));
  const NW = s.low ? 200 : 260, wat = waters(s, root, NW), W = Array.from({ length: NW }, () => ({ at: [0, 0, 0], ...wander(s, rand) }));
  const lo = C.map((c, i) => c - B[i] / 2 + 0.12), hi = C.map((c, i) => c + B[i] / 2 - 0.12);
  let S = 0, U = p.grams, seen = p.grams, level = 0, clock = 0, swap = 0, spin = 0;
  const salt = () => p.solid === 'salt';
  s.anchor('grain', () => root.visible && [C[0] - B[0] / 2 + 1, C[1] - B[1] / 2 + 1.1, 0.7]);
  s.anchor('scale', () => root.visible && [GX + 1.2, -0.1, 1.35]);
  s.anchor('loose', () => { const m = mol.filter((x) => x.free).sort((a, b) => b.at[2] - a.at[2])[0]; return root.visible && (m ? m.at : mol[59].at); });
  s.anchor('tea', () => root.visible && [GX + 0.45, level * 2.1, 0.75]);
  const reset = () => { mol.forEach((m) => { m.free = false; m.at = [...m.home]; }); };
  W.forEach((w) => { do w.at = lo.map((l, i) => rand.range(l, hi[i])); while (w.at[0] < C[0] - 0.1 && w.at[1] < C[1] + 0.1); });
  return {
    root,
    start() { U = seen = p.grams; S = 0; reset(); for (let i = 0; i < M; i++) { big.tint(i, salt() ? ((site[i][0] + site[i][1] + site[i][2]) % 2 ? ATOM.Na[0] : ATOM.Cl[0]) : 'bone'); small.tint(i, 'sand'); } },
    pour(g) { const d = g - seen; seen = g; if (d > 0) { U += d; if (U > d * 0.99 && d >= 10) reset(); } else { const cut = Math.min(U, -d); U -= cut; S = Math.max(0, S + d + cut); } },
    update(dt, t) {
      const T = p.temp, max = limit(p.solid, T);
      // Speed of dissolving: surface of the grains × how far the water is from full × heat × stirring.
      const rate = 0.3 * Math.exp((T - 20) / 32) * (p.stir ? 3.5 : 1) * U ** 0.67 * (1 - S / max);
      const move = S > max ? Math.max(-(S - max), -(S - max) * dt * 1.2) : Math.min(U, rate * dt);
      S += move; U -= move;
      const lev = (WATER + 0.62 * S + (salt() ? 0.46 : 0.63) * U * 0.99) / 600;
      if (Math.abs(lev - level) > 0.003) { level = lev; glass.level(level); }
      glass.liquid.material.color.lerp(s.tone(salt() ? 'water' : 'orange'), Math.min(1, dt * 4)); glass.liquid.material.opacity = 0.4;
      spin += ((p.stir ? 3.2 : 0) - spin) * Math.min(1, dt * 2);
      const ang = (this.ang = (this.ang || 0) + spin * dt); spoon.visible = spin > 0.05 || p.stir; spoon.position.set(GX + Math.cos(ang) * 0.55, 0.05, Math.sin(ang) * 0.55); spoon.rotation.z = -0.16;
      const nU = Math.ceil(U / 2), nS = Math.min(NG, Math.floor(S / 2));
      for (let i = 0; i < NG; i++) {
        if (i < nU) grains.turn(i, GX + heap[i][0], heap[i][1], heap[i][2], salt() ? 0.8 : 1, heap[i][3]); else grains.hide(i);
        if (i < nS) { const f = float[i]; f.a += dt * spin * 0.8; dots.at(i, GX + f.r * Math.cos(f.a + Math.sin(t * 0.3 + f.ph) * 0.3), 0.12 + ((f.y + Math.sin(t * 0.2 + f.ph) * 0.06 + 1) % 1) * (level * 3 - 0.2), f.r * Math.sin(f.a)); } else dots.hide(i);
      }
      grains.done(); dots.done();
      // The enlarged crystal follows the glass; when the water is full, as many come back as leave.
      const tot = S + U, goal = tot < 1 ? M : Math.round((S / tot) * M), have = mol.filter((m) => m.free).length, warm = Math.sqrt((T + 273) / 293) * (1 + spin * 0.25); swap += dt;
      const leave = () => { const m = mol.filter((x) => !x.free).sort((a, b) => b.rank - a.rank)[0]; if (m) { m.free = true; m.v = [1.6, 1.1, rand.gauss() * 0.4]; } }, back = () => { const m = mol.filter((x) => x.free).sort((a, b) => a.rank - b.rank)[0]; if (m) m.free = false; };
      if (have < goal && swap > 0.12) { leave(); swap = 0; } else if (have > goal && swap > 0.12) { back(); swap = 0; } else if (have === goal && goal > 0 && goal < M && swap > 1.1) { back(); leave(); swap = 0; }
      const wet = tot >= 1; let n = 0;
      mol.forEach((m, i) => {
        if (m.free) {
          if (rand() < dt * 0.9) m.v = [rand.gauss(), rand.gauss(), rand.gauss()];
          for (let k = 0; k < 3; k++) { m.at[k] += m.v[k] * dt * 0.62 * warm; if (m.at[k] < lo[k]) { m.at[k] = lo[k]; m.v[k] = Math.abs(m.v[k]); } else if (m.at[k] > hi[k]) { m.at[k] = hi[k]; m.v[k] = -Math.abs(m.v[k]); } }
          turnQ(m, dt * 0.8, tmp);
        } else for (let k = 0; k < 3; k++) m.at[k] += (m.home[k] - m.at[k]) * Math.min(1, dt * 4);
        const j = m.free ? 0 : Math.sin(t * 13 + i * 2) * 0.012 * warm, dx = m.free ? Math.cos(m.v[0] * 0 + i + t * 0.6) * 0.12 : 0.1, dy = m.free ? Math.sin(i + t * 0.6) * 0.12 : (i % 2 ? 0.07 : -0.07);
        if (!wet) { big.hide(i); small.hide(i); return; }
        if (salt()) { big.at(i, m.at[0] + j, m.at[1] + j, m.at[2], (site[i][0] + site[i][1] + site[i][2]) % 2 ? 0.75 : 1.05); small.hide(i); } else { big.at(i, m.at[0] - dx + j, m.at[1] - dy, m.at[2] + j); small.at(i, m.at[0] + dx + j, m.at[1] + dy, m.at[2] + j); }
        if (m.free) m.slot = n++;
      });
      big.done(); small.done();
      const free = mol.filter((m) => m.free), up = new THREE.Vector3(0, -1, 0), d = new THREE.Vector3();
      W.forEach((w, i) => {
        const h = i < free.length * 3 && wet ? free[Math.floor(i / 3)] : null;
        if (h) { // three of the water molecules that surround a dissolved particle
          const a = (i % 3) * 2.09 + t * 0.9 + i, b = Math.sin(i * 1.7 + t * 0.5) * 0.7, R = 0.36; d.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
          for (let k = 0; k < 3; k++) w.at[k] += (h.at[k] + d.getComponent(k) * R - w.at[k]) * Math.min(1, dt * 5);
          w.q.slerp(tmp.setFromUnitVectors(up, d.negate()), Math.min(1, dt * 5));
        } else {
          for (let k = 0; k < 3; k++) { if (rand() < dt * 3) w.v[k] = rand.gauss(); w.at[k] += w.v[k] * dt * 0.95 * warm; if (w.at[k] < lo[k]) { w.at[k] = lo[k]; w.v[k] = Math.abs(w.v[k]); } else if (w.at[k] > hi[k]) { w.at[k] = hi[k]; w.v[k] = -Math.abs(w.v[k]); } }
          for (const m of mol) if (!m.free && wet) { const x = w.at[0] - m.at[0], y = w.at[1] - m.at[1], z = w.at[2] - m.at[2], r = Math.hypot(x, y, z); if (r < 0.34) { const f = 0.34 / Math.max(r, 0.05); w.at[0] = m.at[0] + x * f; w.at[1] = m.at[1] + y * f; w.at[2] = m.at[2] + z * f; } }
          turnQ(w, dt * 2.4 * warm, tmp);
        }
        wat.put(i, ...w.at, w.q);
      });
      wat.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      const full = U > 1 && S > max * 0.985; scaleTag.set(`${fmt(WATER + S + U)} g`);
      s.read('a', tot < 1 ? 'Plain water' : U < 0.6 ? 'Clear solution' : full ? 'Saturated: no more fits' : 'Dissolving'); s.read('b', `${fmt(S)} g (at most ${fmt(max)} g)`); s.read('c', `${fmt(Math.max(0, U))} g`); s.read('d', `${fmt(WATER + S + U)} g`);
    },
  };
}

// ---------- 2. boiling seawater ----------

function boil(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(9), FX = -2.7, CX = 2.9, tmp = new THREE.Quaternion();
  root.add(s.box(8.4, 0.18, 2.7, 'stone', { at: [0, -0.23, 0], r: 0.03 }));
  for (const a of [0, 2.09, 4.19]) root.add(s.cyl(0.035, 1, 'iron', { at: [FX + Math.cos(a) * 0.85, 0.36, Math.sin(a) * 0.85] })); root.add(s.ring(0.88, 0.04, 'iron', { at: [FX, 0.88, 0], rot: [Math.PI / 2, 0, 0] }));
  const pot = vessel(s, { kind: 'flask', r: 1.15, h: 2.1, level: 0.42 }); pot.position.set(FX, 0.92, 0); root.add(pot);
  const cup = vessel(s, { kind: 'beaker', r: 0.72, h: 1.5, level: 0.04 }); cup.position.set(CX, -0.12, 0); root.add(cup);
  const lit = burner(s, { h: 0.5 }), fire = flame(s, { size: 0.62 }); lit.scale.set(1.5, 1, 1.5); lit.position.set(FX, -0.14, 0); fire.position.set(FX, 0.34, 0); root.add(lit, fire);
  // Steam rises, bends over and turns back into drops inside a cold water jacket.
  const path = new THREE.CatmullRomCurve3([[FX, 2.6, 0], [FX, 3.45, 0], [FX + 0.7, 3.85, 0], [FX + 1.7, 3.6, 0], [CX - 1.5, 2.4, 0], [CX - 0.35, 1.7, 0], [CX, 1.3, 0]].map((q) => new THREE.Vector3(...q)));
  root.add(s.mesh(new THREE.TubeGeometry(path, 60, 0.3, 14), 'glass', { opacity: 0.25, cast: false, rough: 0.2 }));
  const a = path.getPoint(0.5), b = path.getPoint(0.84), jacket = s.cyl(0.55, a.distanceTo(b), 'ice', { opacity: 0.35, cast: false }); jacket.position.copy(a).lerp(b, 0.5); jacket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); root.add(jacket);
  // Condenser: rounded glass ends, two pipes for the cooling water with rubber hoses, and a stand that holds it.
  const J = a.distanceTo(b), along = jacket.quaternion, spot = (u, side) => new THREE.Vector3(0, side, 0).applyQuaternion(along).multiplyScalar(0).add(new THREE.Vector3(side, (u - 0.5) * J, 0).applyQuaternion(along)).add(jacket.position);
  for (const e of [-1, 1]) { const cap = s.lathe([[0.31, 0.2], [0.4, 0.17], [0.52, 0.06], [0.55, 0]], 'glass', { opacity: 0.45, cast: false }); if (e < 0) cap.rotation.x = Math.PI; const g = s.group(cap); g.position.copy(spot(e > 0 ? 1 : 0, 0)); g.quaternion.copy(along); root.add(g); }
  for (const [u, side, col, drop] of [[0.86, 0.55, 'blue', 1], [0.14, -0.55, 'red', -1]]) { const q0 = spot(u, side), q1 = spot(u, side * 1.55); root.add(s.tube([q0, q1], 0.085, 'glass', { opacity: 0.55, cast: false }), s.tube(drop > 0 ? [spot(u, side * 1.35), q1, [q1.x - 0.12, q1.y - 0.3, -0.12], [q1.x - 0.1, 0.12, -0.75], [q1.x, -0.2, -1.5], [q1.x + 0.4, -0.24, -2.4]] : [spot(u, side * 1.35), q1, [q1.x + 0.12, q1.y + 0.16, -0.25], [q1.x + 0.1, q1.y - 0.9, -1.1], [q1.x, 0.3, -1.6], [q1.x + 0.1, -0.22, -2.5]], 0.075, col, { rough: 0.6 })); }
  const hold = spot(0.42, 0); root.add(s.cyl(0.05, 4, 'steel', { at: [hold.x, 1.86, -1.05] }), s.box(0.9, 0.1, 1.1, 'iron', { at: [hold.x, -0.08, -0.85] }), s.cyl(0.035, 0.7, 'steel', { at: [hold.x, hold.y, -0.72], rot: [Math.PI / 2, 0, 0] }), s.box(0.16, 0.18, 0.16, 'iron', { at: [hold.x, hold.y, -1.02] })); const clampRing = s.ring(0.58, 0.035, 'iron', { seg: 48 }); clampRing.position.copy(hold); clampRing.quaternion.copy(along).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)); root.add(clampRing);
  s.label('cold water jacket', () => root.visible && [jacket.position.x + 0.25, jacket.position.y + 0.6, 0], { side: 'right', plain: true });
  const N = 170, wat = waters(s, root, N, 1.05), ions = s.many('ball', 28, ATOM.Na[0], { r: 0.12, seg: 2 }); root.add(ions.mesh);
  const M = Array.from({ length: N }, () => ({ u: 0, where: 0, r: Math.sqrt(rand()), a: rand() * 6.28, y: rand(), ...wander(s, rand) })), I = Array.from({ length: 28 }, (_, i) => { ions.tint(i, i % 2 ? ATOM.Na[0] : ATOM.Cl[0]); return { r: Math.sqrt(rand()), a: rand() * 6.28, y: rand(), w: rand.range(0.5, 1.4) }; });
  let out = 0, hot = 0, clock = 0, wait = 0, low = 0, was = [0, 0]; const START = 130;
  const inPot = () => M.reduce((n, m) => n + (m.where === 0 ? 1 : 0), 0);
  s.anchor('left', () => root.visible && [FX + 0.55, 1.25, 0.7]); s.anchor('flask', () => root.visible && [FX + 0.7, 1.3, 0.6]); s.anchor('steam', () => root.visible && path.getPoint(0.36)); s.anchor('caught', () => root.visible && [CX + 0.2, 0.05 + low * 0.5, 0.55]);
  return {
    root,
    start() { M.forEach((m, i) => { m.where = i < START ? 0 : 3; m.u = 0; }); out = 0; hot = p.heat ? 1 : 0; },
    update(dt, t) {
      hot += ((p.heat ? 1 : 0) - hot) * Math.min(1, dt * 1.2); fire.flicker(t, hot * 1.15);
      const n = inPot(), H = 0.42 * (0.3 + 0.7 * n / START) * 2.1;
      if (hot > 0.7 && n > 34 && (wait += dt) > 0.2) { wait = 0; const m = M.filter((x) => x.where === 0).sort((x, y) => y.y - x.y)[0]; m.where = 1; m.u = 0; }
      const cupH = Math.max(0.04, (out / 110) * 0.8); low = cupH; if (Math.abs(was[0] - H) > 0.01) { was[0] = H; pot.level(H / 2.1); } if (Math.abs(was[1] - cupH) > 0.01) { was[1] = cupH; cup.level(cupH); }
      const wide = (y) => 1.05 * (1 - Math.max(0, y - 0.1) / 1.95), P = new THREE.Vector3();
      M.forEach((m, i) => {
        turnQ(m, dt * (m.where === 1 ? 4 : 1.8), tmp); m.a += dt * m.v[0] * 0.25; m.y = clamp(m.y + m.v[1] * dt * 0.12 * (0.5 + hot), 0, 1); if (m.y <= 0 || m.y >= 1 || rand() < dt) m.v[1] = rand.gauss();
        if (m.where === 0) { const y = 0.1 + m.y * (H - 0.18); wat.put(i, FX + Math.cos(m.a) * m.r * wide(y) * 0.9, 0.92 + y, Math.sin(m.a) * m.r * wide(y) * 0.9, m.q); } else if (m.where === 1) {
          m.u += dt * (m.u < 0.2 ? 0.16 : m.u < 0.5 ? 0.11 : 0.2); if (m.u >= 1.18) { m.where = 2; out += 1; m.y = 1; return; }
          if (m.u < 0.2) { const f = m.u / 0.2, y = 0.92 + H + (2.65 - 0.92 - H) * f; wat.put(i, FX + Math.cos(m.a) * m.r * (0.8 - 0.55 * f), y, Math.sin(m.a) * m.r * (0.8 - 0.55 * f), m.q); } else { const f = Math.min(1, (m.u - 0.2) / 0.9); path.getPoint(f, P); const wet = clamp((f - 0.45) * 5, 0, 1), k = 0.2 * (1 - wet * 0.55); const drop = Math.max(0, m.u - 1.1) * 14 * (1.3 - low); wat.put(i, P.x + Math.cos(m.a * 3) * k, P.y + Math.sin(m.a * 3) * k * (1 - wet) - wet * 0.18 - drop, Math.sin(m.a * 2) * k, m.q); }
        } else if (m.where === 2) wat.put(i, CX + Math.cos(m.a) * m.r * 0.58, -0.02 + m.y * Math.max(0.05, cupH * 1.5 - 0.15), Math.sin(m.a) * m.r * 0.58, m.q); else wat.hide(i);
      });
      wat.done(); I.forEach((o, i) => { o.a += dt * o.w * 0.2; o.y = clamp(o.y + Math.sin(t * o.w + i) * dt * 0.14, 0, 1); const y = 0.13 + o.y * (H - 0.24); ions.at(i, FX + Math.cos(o.a) * o.r * wide(y) * 0.85, 0.92 + y, Math.sin(o.a) * o.r * wide(y) * 0.85, i % 2 ? 0.8 : 1.1); }); ions.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', hot > 0.6 ? (n > 34 ? 'Boiling' : 'Only strong brine is left') : 'Flame off'); s.read('b', `${fmt(3.5 / (0.965 * n / START + 0.035), 1)} % salt`); s.read('c', `${fmt((out / START) * 100)} % of the water, no salt`); s.read('d', 'About 630 kWh for 1,000 litres');
    },
  };
}

// ---------- 3. pressing seawater through a membrane ----------

const OSMOTIC = 27; // bar, seawater against fresh water

function press(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(15), N = 176, N0 = 140, H = 2.5, D = 1.9, X0 = -3.9, MX = 0.2, TH = 0.55, tmp = new THREE.Quaternion();
  root.add(s.box(8.8, 0.14, 2.3, 'iron', { at: [0, -0.1, 0], r: 0.04 }), s.box(8.6, H, 0.05, 'glass', { at: [0, H / 2, -D / 2 - 0.03], opacity: 0.25 }), s.box(0.06, H, D, 'glass', { at: [4.2, H / 2, 0], opacity: 0.3 }), s.box(4.2, 0.06, D, 'glass', { at: [-1.95, H + 0.02, 0], opacity: 0.35 }));
  const sea = s.box(1, H - 0.04, D - 0.02, 'water', { opacity: 0.3, cast: false }), fresh = s.box(3.65, 1, D - 0.02, 'sky', { opacity: 0.32, cast: false }); sea.renderOrder = fresh.renderOrder = 4; root.add(sea, fresh);
  const piston = s.group(s.box(0.22, H, D, 'steel', { r: 0.04, at: [0, H / 2, 0] }), s.cyl(0.13, 1.2, 'steel', { at: [-0.65, H / 2, 0], rot: [0, 0, Math.PI / 2] })); root.add(piston);
  // The membrane: a thin tangled plastic film with gaps, drawn as a sponge of beads.
  const beads = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) for (let k = 0; k < 7; k++) if (rand() < 0.86) beads.push([MX + (i - 1) * 0.2 + rand.gauss() * 0.03, 0.14 + j * 0.28 + (i % 2) * 0.13 + rand.gauss() * 0.03, (k - 3) * 0.27 + (i % 2) * 0.12 + rand.gauss() * 0.03]);
  const film = s.many('ball', beads.length, 'teal', { r: 0.125, seg: 2 }); beads.forEach((b, i) => film.at(i, ...b)); film.done(); root.add(film.mesh);
  const wat = waters(s, root, N, 1.05), ions = s.many('ball', 36, ATOM.Na[0], { r: 0.13, seg: 2 }); root.add(ions.mesh);
  const W = Array.from({ length: N }, () => ({ at: [0, 0, 0], side: 0, u: -1, ...wander(s, rand) })), I = Array.from({ length: 36 }, (_, i) => { ions.tint(i, i % 2 ? ATOM.Na[0] : ATOM.Cl[0]); return { at: [0, 0, 0], ...wander(s, rand) }; });
  const push = s.arrow('hot', { r: 0.09 }), flow = s.arrow('good', { r: 0.07 }); root.add(push, flow);
  s.label('seawater', () => root.visible && [-2, H + 0.05, 0], { side: 'top' }); s.label('fresh water', () => root.visible && [2.4, H + 0.05, 0], { side: 'top' });
  let left = N0, face = X0, debt = 0, clock = 0, passed = 0;
  const wall = () => MX - TH / 2 - 0.12, top = () => clamp(0.2 + ((N - left) / 105) * 2.1, 0.3, H - 0.05);
  s.anchor('membrane', () => root.visible && [MX, 1.85, D / 2 - 0.1]); s.anchor('piston', () => root.visible && [face, 1.9, 0.6]); s.anchor('fresh', () => root.visible && [2.6, top() * 0.7, 0.8]);
  s.anchor('ion', () => { let b = I[0]; for (const o of I) if (o.at[0] + o.at[2] > b.at[0] + b.at[2]) b = o; return root.visible && b.at; });
  return {
    root,
    start() { left = N0; face = X0; W.forEach((w, i) => { w.side = i < N0 ? 0 : 1; w.u = -1; w.at = w.side ? [rand.range(0.75, 4), rand.range(0.1, 0.6), rand.range(-0.8, 0.8)] : [rand.range(X0 + 0.3, -0.4), rand.range(0.1, H - 0.1), rand.range(-0.8, 0.8)]; }); I.forEach((o) => { o.at = [rand.range(X0 + 0.3, -0.4), rand.range(0.15, H - 0.15), rand.range(-0.8, 0.8)]; }); },
    update(dt) {
      // Fewer water molecules with the same salt: the back pressure rises as water leaves.
      const pi = OSMOTIC * N0 / left, net = p.bar - pi; debt += dt * clamp(net * 0.09, -2.2, 4.5);
      const room = N - left;
      if (debt >= 1 || debt <= -1) { const dir = debt > 0 ? 0 : 1; debt -= dir ? -1 : 1; const c = W.filter((w) => w.side === dir && w.u < 0).sort((a, b) => Math.abs(a.at[0] - MX) - Math.abs(b.at[0] - MX))[0]; if (c && (dir ? room > 8 : left > 30)) { c.u = 0; c.dir = dir; left += dir ? 1 : -1; passed += dir ? -1 : 1; } }
      const L = (wall() - X0) * (0.25 + 0.75 * left / N0); face += (wall() - Math.min(L, wall() - X0 + 0.35) - face) * Math.min(1, dt * 2);
      piston.position.x = face - 0.12; sea.scale.x = Math.max(0.1, wall() - face); sea.position.set((wall() + face) / 2, H / 2, 0); const h = top(); fresh.scale.y = h; fresh.position.set(2.35, h / 2, 0);
      const bound = (o, side, pad) => { const l = side ? [MX + TH / 2 + 0.16, pad, -D / 2 + pad] : [face + pad, pad, -D / 2 + pad], r = side ? [4.1, Math.max(0.2, h - 0.06), D / 2 - pad] : [wall(), H - pad, D / 2 - pad]; for (let k = 0; k < 3; k++) { if (rand() < dt * 3) o.v[k] = rand.gauss(); o.at[k] += o.v[k] * dt * 0.8; if (o.at[k] < l[k]) { o.at[k] = l[k]; o.v[k] = Math.abs(o.v[k]); } else if (o.at[k] > r[k]) { o.at[k] = r[k]; o.v[k] = -Math.abs(o.v[k]); } } };
      W.forEach((w, i) => {
        turnQ(w, dt * 2, tmp);
        if (w.u >= 0) { w.u += dt * 0.8; const a = w.dir ? MX + TH / 2 + 0.16 : wall(), b = w.dir ? wall() : MX + TH / 2 + 0.16; w.at[0] += (a + (b - a) * Math.min(1, w.u) - w.at[0]) * Math.min(1, dt * 8); w.at[1] += Math.sin(w.u * 14 + i) * dt * 0.6; w.at[2] += Math.cos(w.u * 11 + i) * dt * 0.4; if (w.u >= 1) { w.side = w.dir ? 0 : 1; w.u = -1; w.v[0] = w.dir ? -1 : 1; } } else bound(w, w.side, 0.1);
        wat.put(i, ...w.at, w.q);
      });
      wat.done(); I.forEach((o, i) => { bound(o, 0, 0.15); ions.at(i, ...o.at, i % 2 ? 0.8 : 1.1); }); ions.done();
      push.set([face - 1.05 - p.bar * 0.017, H / 2, 0.5], [face - 1.05, H / 2, 0.5]); const f = clamp(net * 0.03, -0.9, 0.9); flow.set([MX - f, H + 0.32, 0], [MX + f, H + 0.32, 0]); if (Math.abs(net) < 1) flow.visible = false;
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', net > 1 ? 'Fresh water comes through' : net < -1 ? 'Water flows back to the salt' : 'In balance: nothing flows'); s.read('b', `${fmt(3.5 * N0 / left, 1)} % salt`); s.read('c', `${fmt(pi)} bar`); s.read('d', `${fmt(p.bar)} bar`);
    },
  };
}

// ---------- 4. oil and vinegar ----------

function oil(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(27), JX = -2.5, R = 1.12, TOP = 2.9, MAX = 560, V = 0.32 * Math.PI * R * R * TOP, tmp = new THREE.Quaternion();
  const jar = s.group(); jar.position.set(JX, 0, 0); root.add(jar); root.add(s.cyl(1.35, 0.12, 'wood', { at: [JX, -0.22, 0] }));
  const shell = s.lathe([[0, -0.1], [R + 0.05, -0.1], [R + 0.08, 0], [R + 0.08, 3], [R * 0.8, 3.3], [R * 0.8, 3.45]], 'glass', { opacity: 0.26, rough: 0.12, cast: false }); shell.renderOrder = 6;
  const vinegar = s.cyl(R, 1, 'ice', { opacity: 0.42, cast: false }), top = s.cyl(R, 1, 'yellow', { opacity: 0.72, cast: false, rough: 0.3 }); vinegar.renderOrder = 4; top.renderOrder = 5;
  jar.add(vinegar, top, shell, screwCap(s, R * 0.86, 0.34, 'accent', 3.38));
  const ball = s.many('ball', MAX, 'yellow', { r: 1, seg: 2, rough: 0.35, cast: false }); jar.add(ball.mesh);
  let drops = [], layer = V, rock = 0, clock = 0, age = 9, mixed = false, joined = 0;
  // Right: the border between a drop of oil and the water around it.
  const C = [2.6, 1.9, 0], B = [4.4, 3.4, 1.8]; frame(s, root, B, C); pointer(s, root, [JX + 0.9, 1.95, 0.6], [[C[0] - B[0] / 2, C[1] + B[1] / 2, 0.9], [C[0] - B[0] / 2, C[1] - B[1] / 2, 0.9]]);
  const NW = s.low ? 90 : 120, wat = waters(s, root, NW, 1.3), W = Array.from({ length: NW }, () => ({ at: [C[0] + rand.range(-2.1, 2.1), C[1] - rand.range(0.1, 1.6), rand.range(-0.8, 0.8)], ...wander(s, rand) }));
  const NC = 24, bead = s.many('ball', NC * 8, 'yellow', { r: 0.12, seg: 2 }), O = Array.from({ length: NC }, (_, i) => ({ at: [C[0] - 1.75 + (i % 6) * 0.7, C[1] + 0.42 + Math.floor(i / 6) * 0.36, rand.range(-0.6, 0.6)], a: rand.gauss() * 0.4, ph: rand() * 6, v: rand.gauss() * 0.2 })); root.add(bead.mesh);
  const bond = s.many(new THREE.CylinderGeometry(0.014, 0.014, 1, 5), 110, 'cold', { cast: false, opacity: 0.8 }); root.add(bond.mesh);
  const NL = 18, head = s.many('ball', NL, 'orange', { r: 0.19, seg: 2 }), tail = s.many('ball', NL * 8, 'fat', { r: 0.085, seg: 1 }); root.add(head.mesh, tail.mesh); let there = 0;
  s.anchor('layer', () => root.visible && [JX + 0.5, layer > 0.3 ? 2.6 : 2.3, 0.95]); s.anchor('jar', () => root.visible && [JX + 0.4, 1.1, 1]); s.anchor('cling', () => root.visible && [C[0] - 0.6, C[1] - 0.75, 0.7]); s.anchor('chain', () => root.visible && [C[0] + 0.4, C[1] + 0.8, 0.5]); s.anchor('yolk', () => root.visible && (there > 0.3 ? [C[0] + 0.25, C[1] - 0.05, 0.6] : [C[0] + 0.3, C[1] + 0.1, 0.6]));
  s.anchor('drop', () => { const d = [...drops].sort((a, b) => b.r * 2 + b.z - a.r * 2 - a.z)[0]; return root.visible && (d ? [JX + d.x, d.y, d.z + d.r] : [JX + 0.3, 1.8, 0.9]); });
  s.label('oil', () => root.visible && [C[0], C[1] + B[1] / 2 + 0.03, 0.9], { side: 'top' }); s.label('water', () => root.visible && [C[0], C[1] - B[1] / 2 - 0.03, 0.9], { side: 'bottom' });
  return {
    root,
    start() { drops = []; layer = V; rock = 0; mixed = false; age = 9; },
    shake() {
      layer = 0; drops = []; rock = 1.3; mixed = true; joined = 0; age = 0; let left = V;
      // Shaking tears the oil into drops; egg yolk coats them, so they stay small.
      while (left > 0.002 && drops.length < MAX) { const r = p.yolk ? rand.range(0.085, 0.13) : rand.range(0.1, 0.26), a = rand() * 6.28, q = Math.sqrt(rand()) * (R - r); drops.push({ x: q * Math.cos(a), y: rand.range(r, TOP - r), z: q * Math.sin(a), r, w: rand() }); left -= 4.189 * r ** 3; }
      const got = drops.reduce((n, d) => n + 4.189 * d.r ** 3, 0); drops.forEach((d) => { d.r *= Math.cbrt(V / got); });
    },
    update(dt, t) {
      rock = Math.max(0, rock - dt); age += dt; jar.rotation.z = Math.sin(t * 17) * 0.22 * Math.min(1, rock * 2) * (s.calm ? 0.3 : 1); jar.position.y = Math.abs(Math.sin(t * 13)) * 0.16 * Math.min(1, rock * 2);
      const edge = TOP - layer / (Math.PI * R * R);
      if (rock <= 0) {
        for (const d of drops) {
          d.y += 6.5 * d.r * d.r * (p.yolk ? 0.12 : 1) * dt; // Stokes: twice the radius, four times the speed
          d.x += Math.sin(t + d.w * 9) * dt * 0.02; if (d.y > edge - d.r * 0.6) { if (p.yolk) d.y = Math.min(d.y, TOP - d.r); else { layer += 4.189 * d.r ** 3; d.r = 0; } }
        }
        if (!p.yolk) for (let i = 0; i < drops.length; i++) for (let j = i + 1; j < drops.length; j++) { const a = drops[i], b = drops[j]; if (!a.r || !b.r) continue; const q = a.r + b.r; if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 < q * q * 0.8 && rand() < dt * 1.6) { joined += 1; const r = Math.cbrt(a.r ** 3 + b.r ** 3); a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2; a.z = (a.z + b.z) / 2; a.r = r; b.r = 0; const m = Math.hypot(a.x, a.z); if (m > R - r) { a.x *= Math.max(0, R - r) / m; a.z *= Math.max(0, R - r) / m; } } }
        drops = drops.filter((d) => d.r > 0);
      }
      for (let i = 0; i < MAX; i++) { const d = drops[i]; if (d) ball.at(i, d.x, d.y, d.z, d.r); else ball.hide(i); } ball.done();
      const h = Math.max(0.001, layer / (Math.PI * R * R)); top.visible = h > 0.02; top.scale.y = h; top.position.y = TOP - h / 2; vinegar.scale.y = TOP - h; vinegar.position.y = (TOP - h) / 2;
      // Enlarged border.
      there += ((p.yolk ? 1 : 0) - there) * Math.min(1, dt * 1.5); const mid = C[1] + 0.12;
      W.forEach((w, i) => {
        const l = [C[0] - 2.1, C[1] - 1.6, -0.8], r = [C[0] + 2.1, mid - 0.1 - there * 0.16, 0.8]; for (let k = 0; k < 3; k++) { if (rand() < dt * 2.5) w.v[k] = rand.gauss(); w.at[k] += w.v[k] * dt * 0.32; if (w.at[k] < l[k]) { w.at[k] = l[k]; w.v[k] = Math.abs(w.v[k]); } else if (w.at[k] > r[k]) { w.at[k] = r[k]; w.v[k] = -Math.abs(w.v[k]); } }
        turnQ(w, dt * 0.9, tmp); for (let j = 0; j < i; j++) { const o = W[j].at, x = w.at[0] - o[0], y = w.at[1] - o[1], z = w.at[2] - o[2], q = Math.hypot(x, y, z); if (q < 0.4) { const f = ((0.4 - q) / Math.max(q, 0.05)) * 0.25; w.at[0] += x * f; w.at[1] += y * f; w.at[2] += z * f; o[0] -= x * f; o[1] -= y * f; o[2] -= z * f; } }
        wat.put(i, ...w.at, w.q);
      }); wat.done();
      let n = 0; const A = new THREE.Vector3(), d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < NW && n < 110; i++) for (let j = 0, own = 0; j < i && n < 110 && own < 2; j++) { d.fromArray(W[j].at).sub(A.fromArray(W[i].at)); const q = d.length(); if (q < 0.52 && q > 0.3) { own += 1; bond.turn(n++, A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2, [1, q, 1], tmp.setFromUnitVectors(Y, d.divideScalar(q))); } } while (n < 110) bond.hide(n++); bond.done();
      O.forEach((o, i) => { o.at[0] += o.v * dt; if (Math.abs(o.at[0] - C[0]) > 1.3) o.v = -Math.sign(o.at[0] - C[0]) * Math.abs(o.v); const lift = there * 0.32 * (i < 12 ? 1 : 0.4); for (let k = 0; k < 8; k++) { const u = k - 3.5, y = o.at[1] + lift + (k % 2 ? 0.05 : -0.05) + Math.sin(o.a + t * 0.4 + o.ph) * u * 0.05; bead.at(i * 8 + k, o.at[0] + u * 0.17, clamp(y, mid + 0.16, C[1] + 1.6), o.at[2] + Math.sin(t * 0.7 + o.ph + k * 0.5) * 0.06); } }); bead.done();
      for (let i = 0; i < NL; i++) { const x = C[0] - 1.95 + (i % 9) * 0.49, z = i < 9 ? 0.42 : -0.38, y = mid - 0.12 + Math.sin(t * 1.3 + i) * 0.03 - (1 - there) * 3; if (there < 0.02) { head.hide(i); for (let k = 0; k < 8; k++) tail.hide(i * 8 + k); continue; } head.at(i, x, y, z, there); for (let k = 0; k < 8; k++) { const leg = k < 4 ? -1 : 1, u = (k % 4) + 1; tail.at(i * 8 + k, x + leg * 0.09 + Math.sin(t + i + u) * 0.02, y + 0.1 + u * 0.15, z, there); } } head.done(); tail.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      const r = drops.length ? drops.reduce((q, x) => q + x.r, 0) / drops.length : 0;
      s.read('a', !drops.length ? 'Two layers' : p.yolk ? 'Creamy: the drops stay small' : 'Drops rise and merge'); s.read('b', drops.length ? fmt(drops.length) : 'None: oil and water do not mix'); s.read('c', `${fmt((layer / V) * 100)} % of the oil`); s.read('d', !mixed ? 'Not shaken yet' : p.yolk ? 'None: the coat keeps them apart' : `${fmt(joined)} times two drops became one`);
    },
  };
}
