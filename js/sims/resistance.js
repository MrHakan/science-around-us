// Ohm's law on real things: a wire on a test bench, a toaster and its cable, a current through a body, and a
// superconductor. R = ρ L / A, I = U / R, P = U I. ρ at 20 °C in Ω·mm²/m: copper 0.0168, iron 0.0971, nichrome 1.10.
// Hot wires: heating per metre = π d [h (T − T₀) + ε σ (T⁴ − T₀⁴)]. Floating magnet: frozen-image model,
// F = 3 µ₀ m² / 2π · [1/(2z)⁴ − 1/(z + z₀)⁴], with z₀ the height at which the disc became superconducting.
import { fmt, clamp } from '../kit.js';
import { battery, organ, person, table, thermometer } from '../sim/props.js';

const PI = Math.PI, SIGMA = 5.67e-8, ROOM = 293, LIMIT = 5, TC = 92;
const METAL = {
  copper: { label: 'Copper', rho: 0.0168, n: 8.5e28, tone: 'copper', bump: 0.05 },
  iron: { label: 'Iron', rho: 0.0971, n: 1.7e29, tone: 'iron', bump: 0.3 },
  nichrome: { label: 'Nichrome', rho: 1.1, n: 9e28, tone: 'zinc', bump: 1 },
};
const SOURCE = { cell: { label: 'Torch battery', u: 1.5 }, car: { label: 'Car battery', u: 12 }, mains: { label: 'Wall socket', u: 230 }, spark: { label: 'Door-handle spark', u: 10000 } };
const digits = (v) => (v < 0.095 ? 3 : v < 9.5 ? 2 : v < 95 ? 1 : 0);
const milli = (ma) => (ma < 0.095 ? `${fmt(ma, 3)} mA` : ma < 9.5 ? `${fmt(ma, 1)} mA` : ma < 1000 ? `${fmt(ma, 0)} mA` : `${fmt(ma / 1000, 0)} A`);
/** Skin holds back low voltages well and breaks down at high ones (dry palm); the wet inside of the body is about 500 Ω. */
const body = (u, wet) => 500 + (wet ? 500 : 1e5 / (1 + (u / 30) ** 2.28));

export default {
  id: 'resistance',
  label: 'A thin wire stretched over a metre rule on a workbench, with a power supply, two meters and a magnified piece of the wire',
  shadow: 7,
  views: {
    home: { from: [1.5, 4.1, 11.2], at: [0, 1.4, 0] },
    inside: { from: [2, 3.7, 7], at: [1.3, 2.35, -0.6] },
    meters: { from: [-0.6, 2.7, 7.4], at: [-0.6, 0.75, 0] },
    toast: { from: [1.4, 4.7, 11.6], at: [-0.1, 1.65, -0.2] },
    slot: { from: [-1.4, 3.4, 6.6], at: [-1.9, 1.5, 0] },
    pieces: { from: [3.4, 2.7, 6.9], at: [2.75, 1.65, 0.2] },
    socket: { from: [2, 2.9, 5.4], at: [0.75, 2.1, -2] },
    shock: { from: [1.1, 3.4, 11.2], at: [0, 2.05, 0] },
    heart: { from: [-0.1, 3.4, 5.5], at: [-0.6, 2.85, 0] },
    float: { from: [2.6, 3.7, 9.4], at: [0, 1.45, 0] },
    gap: { from: [0.7, 2.1, 5.4], at: [0, 1.6, 0] },
    hang: { from: [2.6, 3.6, 10.4], at: [0.1, 2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'wire', options: [{ value: 'wire', label: 'Wire on the bench', view: 'home' }, { value: 'toast', label: 'Toaster' }, { value: 'shock', label: 'Current through a body' }, { value: 'float', label: 'Superconductor' }] },
    volts: { label: 'Voltage', min: 0, max: 6, step: 0.1, value: 3, unit: 'V', digits: 1, when: (p) => p.mode === 'wire' },
    long: { label: 'Length of the wire', min: 0.1, max: 1, step: 0.01, value: 1, unit: 'm', digits: 2, when: (p) => p.mode === 'wire' },
    thick: { label: 'Thickness', min: 0.2, max: 0.6, step: 0.01, value: 0.3, unit: 'mm', digits: 2, when: (p) => p.mode === 'wire' },
    metal: { label: 'Metal', value: 'nichrome', options: Object.entries(METAL).map(([value, m]) => ({ value, label: m.label })), when: (p) => p.mode === 'wire' },
    heater: { label: 'Heating wire made of', value: 'nichrome', options: [{ value: 'nichrome', label: 'Nichrome' }, { value: 'copper', label: 'Copper' }], when: (p) => p.mode === 'toast' },
    cable: { label: 'Copper in the cable', min: 0.1, max: 1.5, step: 0.05, value: 0.75, unit: 'mm²', digits: 2, when: (p) => p.mode === 'toast' },
    source: { label: 'Touch a', value: 'cell', options: Object.entries(SOURCE).map(([value, q]) => ({ value, label: `${q.label}, ${q.u.toLocaleString('en')} V` })), when: (p) => p.mode === 'shock' },
    wet: { label: 'Wet skin', value: false, when: (p) => p.mode === 'shock' },
    guard: { label: 'Safety switch (RCD)', value: false, when: (p) => p.mode === 'shock' },
    kelvin: { label: 'Temperature of the disc', min: 77, max: 300, step: 1, value: 300, format: (v) => `${fmt(v, 0)} K (${fmt(v - 273, 0)} °C)`, when: (p) => p.mode === 'float' },
    block: { label: 'Wooden block under the magnet', value: true, when: (p) => p.mode === 'float' },
    turn: { label: 'Turn it upside down', value: false, when: (p) => p.mode === 'float' },
    field: { label: 'Show the magnetic field', value: true, when: (p) => p.mode === 'float' },
  },
  actions: { toast: 'Push the toaster lever', touch: 'Touch it', nudge: 'Nudge the magnet', reset: 'Reset' },
  readouts: { a: 'Voltage', b: 'Current', c: 'Resistance', d: 'Power', e: 'What happens' },
  notes: {
    ions: { title: 'Atoms of the metal', text: 'They sit in place and tremble. In nichrome, two kinds of atoms are mixed, and electrons are thrown off course all the time.' },
    clip: { title: 'Sliding clip', text: 'Only the wire between the left post and this clip carries current. Slide it to try a shorter wire.' },
    ribbon: { title: 'Heating wire', text: 'Six metres of thin nichrome ribbon. The whole current squeezes through a tenth of a square millimetre.' },
    cord: { title: 'Cable', text: 'Two thick bundles of copper wire. The same current passes, but hardly anything holds it back.' },
    heart: { title: 'The heart', text: 'It keeps time with tiny currents of its own. A strong current from outside can throw it out of step.' },
    gauge: { title: 'How much current?', text: 'Each step up this scale is ten times more current. The limits are for about one second of current from a wall socket.' },
    disc: { title: 'Superconductor', text: 'A ceramic of yttrium, barium, copper and oxygen. Below 92 kelvin (−181 °C) its resistance is exactly zero.' },
  },
  anchors: ['ammeter', 'voltmeter', 'electron', 'lever', 'breaker', 'pieceHot', 'pieceCool', 'hand', 'feet', 'supply', 'mark', 'magnet', 'ring', 'nitro'],
  chart: { height: 150, label: 'Current against voltage, temperature against time, current and time through a body, or resistance against temperature' },

  build(s) {
    const { p } = s, scenes = { wire: bench(s), toast: toaster(s), shock: shock(s), float: float(s) };
    s.ground(-0.18);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); scenes[v].refresh?.(); },
        volts: redo('wire'), long: redo('wire'), thick: redo('wire'), metal: redo('wire'), heater: redo('toast'), cable: redo('toast'), source: redo('shock'), wet: redo('shock'), guard: redo('shock'), block: redo('float'),
      },
      act: {
        toast() { s.set('mode', 'toast'); scenes.toast.push(); },
        touch() { s.set('mode', 'shock'); scenes.shock.touch(); },
        nudge() { s.set('mode', 'float'); scenes.float.nudge(); },
        reset() { if (p.mode === 'wire') { s.set('volts', 3); s.set('long', 1); s.set('thick', 0.3); s.set('metal', 'nichrome'); } if (p.mode === 'toast') { s.set('heater', 'nichrome'); s.set('cable', 0.75); } if (p.mode === 'float') { s.set('turn', false); s.set('block', true); s.set('kelvin', 300); } scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

/** Joins the parts of a group that never move: one mesh per material. */
function bake(s, g) {
  const lots = new Map(), { THREE } = s;
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const q = o.geometry.clone().applyMatrix4(o.matrixWorld), key = `${o.material.uuid}${o.castShadow}`;
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    if (!lots.has(key)) lots.set(key, { m: o, list: [] });
    lots.get(key).list.push(q.index ? q.toNonIndexed() : q);
  });
  const out = s.group();
  for (const { m, list } of lots.values()) { const q = new THREE.Mesh(THREE.mergeGeometries(list), m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; out.add(q); }
  return out;
}
const scene = (s) => { const root = s.add(s.group()); root.visible = false; return { root, tag: (text, at, o) => s.label(text, () => root.visible && at(), o), pin: (name, at) => s.anchor(name, () => root.visible && at()) }; };
const cord = (s, root, max, name, r) => { const q = s.rope(max, name, { r }); root.add(q.bodies.mesh, q.joints.mesh); return q; };
const curve = (s, pts, n) => new s.THREE.CatmullRomCurve3(pts.map((q) => new s.THREE.Vector3(...q))).getPoints(n);
/** Colour of something that glows with heat, on black below about 480 °C. */
const GLOW = [[740, '#000000'], [850, '#7a1606'], [960, '#d8330e'], [1120, '#ff6420'], [1350, '#ff9b3e'], [1700, '#ffd892']];
function glowing(s, m, T, cold) {
  let i = 0; while (i < GLOW.length - 2 && T > GLOW[i + 1][0]) i++;
  const [a, x] = GLOW[i], [b, y] = GLOW[i + 1], k = clamp((T - a) / (b - a), 0, 1);
  m.emissive.set(x).lerp(new s.THREE.Color(y), k); m.emissiveIntensity = 1.35;
  m.color.copy(s.tone(cold)).multiplyScalar(1 - 0.92 * clamp((T - 700) / 160, 0, 1)); // the glow, not the grey of the metal
}
/** Heat balance of a wire in still air: temperature at which it gives off `w` watts per metre. rim: its surface per metre (m²). */
function warm(w, rim, h) { let a = ROOM, b = 3000; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (rim * (h * (m - ROOM) + 0.8 * SIGMA * (m ** 4 - ROOM ** 4)) < w) a = m; else b = m; } return a; }

/** Needle instrument leaning back on a bench; .set(0–1). */
function dial(s, face = 'white') {
  const g = s.group(), back = s.group(), n = 21;
  back.add(s.box(1.5, 1.26, 0.42, 'black', { r: 0.08, at: [0, 0.63, 0] }), s.box(1.26, 0.8, 0.02, face, { r: 0.008, at: [0, 0.76, 0.212] }), s.cyl(0.075, 0.09, 'iron', { at: [0, 0.42, 0.23], rot: [PI / 2, 0, 0] }));
  for (let i = 0; i < n; i++) { const a = 0.95 - (i / (n - 1)) * 1.9, r = i % 5 ? 0.6 : 0.565; back.add(s.box(i % 5 ? 0.012 : 0.022, i % 5 ? 0.06 : 0.12, 0.008, 'black', { r: 0, cast: false, at: [-Math.sin(a) * r, 0.42 + Math.cos(a) * r, 0.225], rot: [0, 0, a] })); }
  for (const x of [-0.5, 0.5]) back.add(s.cyl(0.075, 0.12, x < 0 ? 'red' : 'blue', { at: [x, 0.19, 0.24], rot: [PI / 2, 0, 0] }), s.cyl(0.04, 0.2, 'gold', { at: [x, 0.19, 0.26], rot: [PI / 2, 0, 0] }));
  g.add(bake(s, back));
  const hand = s.group(s.box(0.022, 0.6, 0.012, 'red', { r: 0, at: [0, 0.3, 0], cast: false })); hand.position.set(0, 0.42, 0.25); g.add(hand);
  g.add(s.box(1.26, 0.8, 0.02, 'glass', { opacity: 0.16, cast: false, at: [0, 0.76, 0.275] }));
  g.rotation.x = -0.16;
  let now = 0; g.set = (v, k = 1) => { now += (clamp(v, 0, 1.06) - now) * k; hand.rotation.z = 0.95 - now * 1.9; };
  return g;
}

/**
 * A piece of wire, enormously enlarged and cut open: atoms on their places, electrons that drift (to the left) and are
 * thrown off course by some of the atoms. set({ r, metal }) · run(dt, drift, heat): drift in units/s, heat 0–1.
 */
function innards(s, { len = 4, max = 0.9, seed = 3, count = 90 } = {}) {
  const { THREE } = s, g = s.group(), rand = s.rng(seed), GAP = 0.36;
  const shell = s.group(s.cyl(1, len, 'copper', { arc: PI * 1.06, open: true, side: 'double', rot: [0, PI / 2 - 0.09, 0], tex: false })); shell.rotation.z = PI / 2;
  const skin = shell.children[0]; skin.material = skin.material.clone(); const turned = s.group(shell); turned.rotation.x = -0.5; g.add(turned);
  const ends = [-1, 1].map((k) => { const m = s.ring(1, 0.035, 'copper', { rot: [0, PI / 2, 0] }); m.position.x = (k * len) / 2; m.material = skin.material; g.add(m); return m; });
  const nMax = 190, ions = s.many(new THREE.SphereGeometry(0.115, 18, 12), nMax, 'copper', { rough: 0.45 }), dots = s.many(new THREE.SphereGeometry(0.062, 14, 9), count, 'blue', { cast: false }); g.add(ions.mesh, dots.mesh);
  const I = Array.from({ length: nMax }, () => ({ x: 0, y: 0, z: 0, k: 0, a: rand() * 6, b: rand() * 6, odd: rand() < 0.3 })), E = Array.from({ length: count }, () => ({ x: rand.range(-len / 2, len / 2), u: rand(), a: rand() * 6.28, v: [rand.gauss(), rand.gauss(), rand.gauss()], y: 0, z: 0 }));
  const hot = s.tone('hot'), mix = new THREE.Color(), other = s.tone('gold'); let n = 0, on = count, R = 0.5, m = METAL.copper, passed = 0;
  return {
    g, get r() { return R; }, get passed() { return passed; }, spot: () => I[Math.floor(n * 0.62)], one: () => E.find((e) => Math.abs(e.x) < len * 0.3 && e.z > 0) || E[0],
    set({ r, metal }) {
      R = Math.min(r, max); m = METAL[metal]; n = 0;
      const k = Math.floor(R / GAP) + 1, cols = Math.floor(len / GAP);
      for (let c = 0; c < cols; c++) for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) { const y = a * GAP * 0.94 + (c % 2 ? GAP * 0.47 : 0), z = b * GAP * 0.94 + (c % 2 ? GAP * 0.47 : 0); if (n < nMax && Math.hypot(y, z) < R - 0.09) Object.assign(I[n++], { x: (c + 0.5) * GAP - (cols * GAP) / 2, y, z }); }
      if (n === 0) for (let c = 0; c < cols; c++) Object.assign(I[n++], { x: (c + 0.5) * GAP - (cols * GAP) / 2, y: 0, z: 0 });
      on = Math.round(clamp(count * (R / max) ** 2, 12, count));
      skin.scale.set(R, 1, R); ends.forEach((q) => q.scale.set(R, R, 1)); skin.material.color.copy(s.tone(m.tone)); skin.material.metalness = s.low ? 0.15 : 0.6;
      for (const e of E) { const q = Math.sqrt(e.u) * (R - 0.09); e.y = Math.cos(e.a) * q; e.z = Math.sin(e.a) * q; }
    },
    run(dt, t, drift, heat) {
      const shake = 0.012 + 0.05 * heat, lim = R - 0.07;
      for (let i = 0; i < on; i++) {
        const e = E[i];
        e.x += (e.v[0] * 0.55 - drift) * dt; e.y += e.v[1] * 0.55 * dt; e.z += e.v[2] * 0.55 * dt;
        const q = Math.hypot(e.y, e.z); if (q > lim) { const a = e.y / q, b = e.z / q, d = e.v[1] * a + e.v[2] * b; if (d > 0) { e.v[1] -= 2 * d * a; e.v[2] -= 2 * d * b; } e.y = a * lim; e.z = b * lim; }
        if (e.x < -len / 2) { e.x += len; passed++; } else if (e.x > len / 2) { e.x -= len; passed--; }
        // An electron slips through a tidy row of atoms; disorder and trembling throw it off course.
        for (let j = 0; j < n; j++) { const o = I[j], dx = e.x - o.x; if (dx > 0.17 || dx < -0.17) continue; if (dx * dx + (e.y - o.y) ** 2 + (e.z - o.z) ** 2 < 0.029 && o.k < 0.4 && rand() < m.bump) { o.k = 1; const z = rand.range(-1, 1), a = rand() * 6.28, h = Math.sqrt(1 - z * z) * 1.7; e.v[0] = h * Math.cos(a); e.v[1] = h * Math.sin(a); e.v[2] = z * 1.7; } }
        dots.at(i, e.x, e.y, e.z);
      }
      for (let i = on; i < count; i++) dots.hide(i);
      const base = s.tone(m.tone);
      for (let i = 0; i < n; i++) { const o = I[i], a = shake * (1 + o.k); o.k = Math.max(0, o.k - dt * 3); ions.at(i, o.x + Math.sin(t * 17 + o.a) * a, o.y + Math.sin(t * 19 + o.b) * a, o.z + Math.cos(t * 16 + o.a) * a, m.bump === 1 && o.odd ? 0.86 : 1); ions.tint(i, mix.copy(m.bump === 1 && o.odd ? other : base).lerp(hot, clamp(heat * 1.1 + o.k * 0.35 * (drift > 0.02 ? 1 : 0), 0, 0.92))); }
      for (let i = n; i < nMax; i++) ions.hide(i);
      ions.done(); dots.done();
    },
  };
}

// ---------- 1. the wire on the bench ----------

function bench(s) {
  const { p } = s, { root, tag, pin } = scene(s), X0 = -2.1, X1 = 3.9, Z = 1.35, Y = 0.52;
  root.add(table(s, { w: 10.6, d: 4.6, h: 0.18, name: 'wood' }));
  const still = s.group();
  // Power supply with two terminals and two knobs.
  still.add(s.box(2.1, 1.35, 1.5, 'grey', { r: 0.07, at: [-4, 0.72, -0.9] }), s.box(1.94, 1.17, 0.04, 'white', { r: 0.015, at: [-4, 0.72, -0.15] }), s.box(1.5, 0.36, 0.03, 'night', { r: 0.012, at: [-4, 1.03, -0.13] }));
  for (const x of [-4.45, -3.9]) still.add(s.cyl(0.15, 0.14, 'black', { at: [x, 0.5, -0.08], rot: [PI / 2, 0, 0] }), s.box(0.02, 0.1, 0.02, 'white', { r: 0, at: [x + 0.05, 0.57, 0] }));
  for (const [x, c] of [[-3.42, 'red'], [-3.18, 'black']]) still.add(s.cyl(0.08, 0.16, c, { at: [x, 0.42, -0.06], rot: [PI / 2, 0, 0] }), s.cyl(0.035, 0.24, 'gold', { at: [x, 0.42, -0.03], rot: [PI / 2, 0, 0] }));
  for (let i = 0; i < 7; i++) still.add(s.box(0.02, 0.6, 0.05, 'black', { r: 0, at: [-2.945, 0.75, -1.35 + i * 0.13], cast: false }));
  // Board with a metre rule and two brass posts.
  still.add(s.box(6.9, 0.16, 0.95, 'darkwood', { at: [0.9, 0.08, Z] }), s.box(6.1, 0.03, 0.34, 'yellow', { r: 0.006, at: [0.9, 0.175, Z + 0.2] }));
  for (let i = 0; i <= 100; i++) if (!s.low || i % 5 === 0) still.add(s.box(i % 10 ? 0.012 : 0.022, 0.006, i % 10 ? (i % 5 ? 0.07 : 0.12) : 0.2, 'black', { r: 0, cast: false, at: [X0 + i * 0.06, 0.193, Z + 0.35 - (i % 10 ? (i % 5 ? 0.035 : 0.06) : 0.1)] }));
  for (const x of [X0 - 0.12, X1 + 0.12]) still.add(s.box(0.34, 0.1, 0.34, 'black', { r: 0.03, at: [x, 0.2, Z - 0.12] }), s.cyl(0.085, 0.34, 'gold', { at: [x, 0.4, Z - 0.12] }), s.cyl(0.13, 0.1, 'gold', { at: [x, 0.6, Z - 0.12] }));
  // Two stands that hold the enlarged piece.
  for (const x of [-0.6, 3.2]) still.add(s.cyl(0.36, 0.08, 'iron', { at: [x, 0.04, -1.35] }), s.cyl(0.04, 2.3, 'steel', { at: [x, 1.2, -1.35] }), s.tube([[x, 2.35, -1.35], [x, 2.36, -1.2], [x, 2.36, -1.0]], 0.045, 'steel'));
  root.add(bake(s, still));
  const lamp = s.ball(0.05, 'good', { glow: 0.8, at: [-3.3, 1.03, -0.1] }); root.add(lamp);
  const amp = dial(s), volt = dial(s); amp.position.set(-1.75, 0.02, -0.75); volt.position.set(1.3, 0.02, -0.55); root.add(amp, volt);
  const live = s.cyl(0.03, 1, 'zinc', { rot: [0, 0, PI / 2] }), idle = s.cyl(0.03, 1, 'zinc', { rot: [0, 0, PI / 2] }); live.material = live.material.clone(); idle.material = idle.material.clone(); root.add(live, idle);
  const halo = Array.from({ length: 5 }, () => { const q = s.glow('orange', 1, { opacity: 0 }); root.add(q); return q; });
  const clip = s.group(s.box(0.2, 0.34, 0.3, 'red', { r: 0.05, at: [0, 0.2, 0] }), s.box(0.09, 0.16, 0.12, 'gold', { at: [0, 0, 0] })); root.add(clip);
  s.drag(clip, { plane: 'xy', onMove(v) { s.set('long', Math.round(((v.x - X0) / (X1 - X0)) * 100) / 100); } });
  const lead = (name, pts) => { const q = cord(s, root, 28, name, 0.032); q.set(curve(s, pts, 28)); return q; };
  lead('red', [[-3.42, 0.42, 0.1], [-3.42, 0.2, 0.55], [-2.9, 0.12, 0.6], [-2.5, 0.12, 0.2], [-2.25, 0.21, -0.38]]);
  lead('red', [[-1.25, 0.21, -0.38], [-1.05, 0.1, 0.1], [-1.5, 0.08, 0.62], [-2.4, 0.1, 0.75], [-2.55, 0.35, 1.05], [X0 - 0.12, 0.6, Z - 0.12]]);
  lead('blue', [[0.8, 0.21, -0.2], [0.5, 0.07, 0.15], [-0.6, 0.06, 0.55], [-1.75, 0.08, 0.72], [-2.05, 0.4, 0.95], [X0 - 0.12, 0.62, Z - 0.12]]);
  const home = cord(s, root, 28, 'black', 0.032), sense = cord(s, root, 28, 'blue', 0.032);
  const metal = innards(s, { len: 4.6, max: 0.82, count: s.low ? 60 : 100 }); metal.g.position.set(1.3, 2.45, -0.85); root.add(metal.g);
  const zoom = [0, 1].map(() => cord(s, root, 1, 'faint', 0.008));
  const way = s.arrow('blue', { r: 0.035 }); root.add(way);
  tag('ammeter', () => [-1.75, 1.36, -0.9], { side: 'top', plain: true }); tag('voltmeter', () => [1.3, 1.36, -0.7], { side: 'top', plain: true }); tag('electrons', () => way.visible && way.tip, { side: 'left', tone: 'blue' });
  pin('clip', () => [clip.position.x, Y + 0.32, Z]); pin('ammeter', () => [-1.75, 0.9, -0.45]); pin('voltmeter', () => [1.3, 0.9, -0.25]); pin('supply', () => [-3.42, 0.42, 0]);
  pin('ions', () => { const q = metal.spot(); return [q.x + 1.3, q.y + 2.45, q.z - 0.85]; }); pin('electron', () => { const q = metal.one(); return [q.x + 1.3, q.y + 2.45, q.z - 0.85]; });
  let q = {}, T = ROOM, clock = 0;
  const solve = (m = p.metal) => { const A = (PI * p.thick * p.thick) / 4, R = (METAL[m].rho * p.long) / A, want = p.volts / R, I = Math.min(want, LIMIT); return { A, R, I, U: I * R, cut: want > LIMIT, w: (I * I * R) / p.long }; };
  return {
    root,
    refresh() {
      q = solve();
      const x = X0 + p.long * (X1 - X0), r = 0.024 + p.thick * 0.06;
      live.scale.set(r / 0.03, x - X0 + 0.12, r / 0.03); live.position.set((X0 - 0.12 + x) / 2, Y, Z - 0.12); idle.scale.set(r / 0.03, X1 - x + 0.12, r / 0.03); idle.position.set((X1 + 0.12 + x) / 2, Y, Z - 0.12); idle.visible = p.long < 0.995;
      clip.position.set(x, Y, Z - 0.12); idle.material.color.copy(s.tone(METAL[p.metal].tone));
      const k = Math.min(1, (X1 - x) / 1.2);
      home.set(curve(s, [[x, Y + 0.3, Z - 0.12], [x + 0.25, Y + 0.45, Z + 0.35], [x + 0.35 - k * 0.2, 0.25, Z + 0.78], [x - 0.8, 0.05, Z + 0.85], [-1.6, 0.05, Z + 0.8], [-2.9, 0.06, 1.55], [-3.1, 0.12, 0.7], [-3.18, 0.42, 0.1]], 28));
      sense.set(curve(s, [[1.8, 0.21, -0.2], [2.05, 0.08, 0.25], [(x + 2) / 2, 0.3, 0.62], [x, 0.5, 0.8], [x, Y + 0.33, Z - 0.16]], 28));
      metal.set({ r: 0.22 + (p.thick - 0.2) * 1.5, metal: p.metal });
      const m = (X0 + x) / 2; zoom[0].set([[m - 0.08, Y, Z - 0.1], [-0.95, 2.45 - metal.r, -0.7]]); zoom[1].set([[m + 0.08, Y, Z - 0.1], [3.55, 2.45 - metal.r, -0.7]]);
    },
    start() { T = ROOM; },
    update(dt, t) {
      const goal = warm(q.w, PI * p.thick * 1e-3, 40); T += (goal - T) * Math.min(1, dt * 2.2);
      const drift = q.I / (METAL[p.metal].n * q.A * 1e-6 * 1.602e-19) * 1000; // mm/s
      metal.run(dt, t, clamp(drift * 0.55, 0, 3.2), clamp((T - ROOM) / 700, 0, 1));
      way.set([-0.2, 2.45 + metal.r + 0.28, -0.6], [-0.2 - clamp(0.35 + drift * 0.22, 0, 1.3) * (q.I > 1e-4 ? 1 : 0), 2.45 + metal.r + 0.28, -0.6]);
      glowing(s, live.material, T, METAL[p.metal].tone); halo.forEach((h, i) => { const k = clamp((T - 850) / 500, 0, 1); h.position.set(live.position.x + ((i - 2) / 5) * live.scale.y, Y, Z - 0.1); h.scale.set(live.scale.y / 3 + 0.3, 0.55, 1); h.material.opacity = k * 0.4; });
      amp.set(q.I / LIMIT, 1 - Math.exp(-dt * 7)); volt.set(q.U / 6, 1 - Math.exp(-dt * 7));
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${fmt(q.U, digits(q.U))} V`); s.read('b', `${fmt(q.I, digits(q.I))} A`); s.read('c', `${fmt(q.R, digits(q.R))} Ω`); s.read('d', `${fmt(q.U * q.I, digits(q.U * q.I))} W, wire at ${fmt(T - 273, 0)} °C`);
      s.read('e', q.cut ? 'The supply stops at 5 A' : T > 800 ? 'The wire glows' : `Electrons drift ${fmt(drift, drift < 0.95 ? 2 : 1)} mm per second`);
    },
    chart(ctx, w, h, c) {
      const X = (u) => 46 + (u / 6) * (w - 130), Y2 = (i) => h - 26 - (i / LIMIT) * (h - 48);
      axes(ctx, c, X(0), Y2(LIMIT), X(6), Y2(0), 'current (A)', 'voltage (V)', [1, 2, 3, 4, 5].map((u) => [X(u), u]));
      ctx.fillStyle = c.muted; for (const i of [1, 3, 5]) ctx.fillText(i, 32, Y2(i) + 4);
      for (const [k, m] of Object.entries(METAL)) { const r = solve(k).R, on = k === p.metal, u = Math.min(6, LIMIT * r); ctx.strokeStyle = on ? c.accent : c.faint; ctx.lineWidth = on ? 2.6 : 1.4; ctx.setLineDash(on ? [] : [5, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y2(0)); ctx.lineTo(X(u), Y2(u / r)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = on ? c.accent : c.muted; ctx.fillText(m.label.toLowerCase(), u < 6 ? X(u) + 6 : X(6) + 6, u < 6 ? Y2(LIMIT) + 4 + (k === 'copper' && u < 0.6 ? 10 : 0) : Y2(6 / r) + 4); }
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(q.U || 0), Y2(q.I || 0), 5, 0, 7); ctx.fill();
    },
  };
}
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16; ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}

// ---------- 2. toaster and cable ----------

function toaster(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), CX = -1.9, W = 4.7, LEN = 6.27, AREA = 0.12; // 1 unit = 6 cm
  const still = s.group();
  root.add(s.box(10.6, 0.18, 4.9, 'stone', { tex: 'stone', at: [0, -0.09, 0], r: 0.05 }));
  still.add(s.box(10.5, 5.75, 0.12, 'plaster', { r: 0.01, at: [0, 2.87, -2.37] }));
  // Tiled wall behind the worktop.
  const tile = s.box(0.82, 0.82, 0.07, 'white', { r: 0.03, rough: 0.25 }).geometry, tiles = s.many(tile, 72, 'white', { rough: 0.22 }); root.add(tiles.mesh);
  const rand = s.rng(4); for (let i = 0; i < 72; i++) { tiles.at(i, -4.75 + (i % 12) * 0.864, 0.46 + Math.floor(i / 12) * 0.864, -2.29); tiles.tint(i, s.tone('white').lerp(s.tone('ice'), 0.25 + rand() * 0.35)); } tiles.done();
  // Body of the toaster, cut open at the front: outline of the metal seen from the side (z, y), pushed along x.
  const T0 = 0.07, D = 1.12, H = 3.05, round = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const back = [[-0.42, H], ...round(-D + 0.45, H - 0.45, 0.45, PI / 2, PI), ...round(-D + 0.15, 0.4, 0.15, PI, PI * 1.5), [D, 0.25], [D, 0.25 + T0], ...round(-D + 0.15, 0.4, 0.15 - T0, PI * 1.5, PI).map(([x, y]) => [x, y]), ...round(-D + 0.45, H - 0.45, 0.45 - T0, PI, PI / 2), [-0.42, H - T0]];
  const front = [[0.42, H], [0.42, H - T0], ...round(D - 0.45, H - 0.45, 0.45 - T0, PI / 2, 0), [D - T0, H - 0.62], [D, H - 0.62], ...round(D - 0.45, H - 0.45, 0.45, 0, PI / 2)];
  const shell = (outline, name) => s.extrude(outline, W - 0.5, name, { at: [CX, 0, 0], rot: [0, -PI / 2, 0] });
  still.add(shell(back.map(([z, y]) => [z, y]), 'steel'), shell(front, 'steel'));
  still.add(s.box(W - 0.5, 0.075, 0.075, 'red', { r: 0, at: [CX, H - 0.62, D - T0 / 2] }), s.box(W - 0.5, 0.075, 0.03, 'red', { r: 0, at: [CX, 0.285, D + 0.005] }));
  const cap = [...round(-D + 0.45, H - 0.42, 0.5, PI / 2, PI), ...round(-D + 0.12, 0.34, 0.17, PI, PI * 1.5), ...round(D - 0.12, 0.34, 0.17, -PI / 2, 0), ...round(D - 0.45, H - 0.42, 0.5, 0, PI / 2)];
  for (const k of [-1, 1]) still.add(s.extrude(cap, 0.3, 'black', { bevel: 0.05, at: [CX + k * (W / 2 - 0.16), 0, 0], rot: [0, -PI / 2, 0] }));
  for (const x of [-1, 1]) for (const z of [-0.8, 0.8]) still.add(s.cyl(0.15, 0.17, 'black', { at: [CX + x * (W / 2 - 0.5), 0.085, z] }));
  still.add(s.cyl(0.2, 0.12, 'steel', { at: [CX + W / 2 + 0.08, 0.75, 0.5], rot: [0, 0, PI / 2] }), s.box(0.05, 1.75, 0.09, 'iron', { r: 0.01, at: [CX + W / 2 + 0.05, 1.75, 0] }));
  // Mica cards that carry the heating ribbon; slot walls of thin guide wires.
  still.add(s.box(W - 0.75, 2.0, 0.035, 'bone', { r: 0, at: [CX, 1.5, -0.58] }), s.box(W - 0.75, 0.14, 0.05, 'bone', { r: 0, at: [CX, 2.45, 0.6] }), s.box(W - 0.75, 0.14, 0.05, 'bone', { r: 0, at: [CX, 0.55, 0.6] }));
  for (let i = 0; i < 6; i++) for (const z of [-0.36, 0.36]) still.add(s.cyl(0.018, 2.35, 'steel', { seg: 8, at: [CX - 1.75 + i * 0.7, 1.55, z] }));
  // Wall socket, plug and circuit breaker.
  const SX = 0.95; still.add(s.box(0.95, 0.95, 0.09, 'white', { r: 0.04, rough: 0.35, at: [SX, 1.5, -2.22] }), s.cyl(0.36, 0.05, 'bone', { rot: [PI / 2, 0, 0], at: [SX, 1.5, -2.17] }), s.cyl(0.31, 0.34, 'black', { top: 0.24, rot: [PI / 2, 0, 0], at: [SX, 1.5, -2.0] }), s.cyl(0.13, 0.26, 'black', { top: 0.08, rot: [PI / 2, 0, 0], at: [SX, 1.5, -1.76] }));
  still.add(s.box(0.95, 1.05, 0.3, 'white', { r: 0.05, rough: 0.35, at: [SX, 3.15, -2.15] }), s.box(0.4, 0.66, 0.1, 'grey', { r: 0.02, at: [SX, 3.15, -1.98] }));
  // Stands of the two enlarged pieces.
  for (const x of [1.95, 4.35]) still.add(s.box(0.16, 3.1, 0.16, 'wood', { at: [x, 1.55, -0.42] }), s.box(0.5, 0.1, 0.9, 'wood', { at: [x, 0.05, -0.3] }));
  root.add(bake(s, still));
  const toggle = s.box(0.16, 0.3, 0.2, 'physics', { r: 0.04 }); root.add(toggle);
  // Heating ribbon, wound up and down on both cards.
  const zig = (z) => { const pts = []; for (let i = 0; i <= 17; i++) { const x = CX - 1.88 + i * 0.221; pts.push(...(i % 2 ? [[x, 2.4, z], [x, 0.6, z]] : [[x, 0.6, z], [x, 2.4, z]])); } return s.tube(pts, 0.03, 'zinc', { tension: 0.02, seg: 420 }); };
  const hot = s.group(zig(-0.54), zig(0.62)); root.add(hot); const wire = hot.children[0].material.clone(); hot.children.forEach((m) => { m.material = wire; });
  const shine = [-0.5, 0.7].map((z) => { const q = s.glow('orange', 1, { opacity: 0 }); q.scale.set(5.6, 3.6, 1); q.position.set(CX, 1.5, z); root.add(q); return q; });
  const crumb = (r) => [[-0.86 * r, -0.85 * r], [0.86 * r, -0.85 * r], [0.88 * r, 0.3 * r], ...round(0.52 * r, 0.52 * r, 0.42 * r, -0.2, PI * 0.62), [0, 0.86 * r], ...round(-0.52 * r, 0.52 * r, 0.42 * r, PI * 0.38, PI + 0.2)];
  const bread = s.group(s.extrude(crumb(1.05), 0.2, 'brown', { bevel: 0.04 }), s.extrude(crumb(0.95), 0.27, 'bone', { bevel: 0.03, tex: 'bone' })); bread.position.set(CX, 1.45, 0); root.add(bread);
  const face = bread.children[1]; face.material = face.material.clone();
  const knob = s.box(0.42, 0.16, 0.5, 'physics', { r: 0.05 }); root.add(knob);
  const flex = cord(s, root, 40, 'black', 0.085); flex.set(curve(s, [[CX + W / 2 - 0.2, 0.3, -1.05], [0.9, 0.1, -1.35], [1.45, 0.09, -0.95], [1.5, 0.09, -1.55], [1.05, 0.35, -1.75], [SX, 1.5, -1.62]], 40));
  // One metre of each, much enlarged.
  const thin = innards(s, { len: 2.5, max: 0.86, seed: 5, count: 60 }), fat = innards(s, { len: 2.5, max: 0.86, seed: 8, count: 60 }); thin.g.position.set(3.15, 2.7, 0.15); fat.g.position.set(3.15, 1.12, 0.15); root.add(thin.g, fat.g);
  const tHot = tag('', () => [3.15, 3.2, 0.2], { side: 'top', tone: 'hot' }), tCool = tag('', () => [3.15, 1.95, 0.4], { side: 'center', tone: 'copper' });
  pin('ribbon', () => [CX + 0.9, 1.9, 0.66]); pin('cord', () => [1.45, 0.15, -1]); pin('lever', () => [CX + W / 2 + 0.3, knob.position.y, 0.1]); pin('breaker', () => [SX, 3.2, -1.9]); pin('pieceHot', () => [2.6, 2.75, 0.4]); pin('pieceCool', () => [2.6, 1.2, 0.8]);
  let on = false, down = 0, T = ROOM, Tc = ROOM, brown = 0, tripped = false, spark = 0, clock = 0, tick = 0, run = 0, log = [];
  const R = () => (METAL[p.heater].rho * LEN) / AREA, rc = () => (0.0168 * 3) / p.cable; // 1.5 m there and back
  const amps = () => (on && !tripped ? 230 / (R() + rc() + 0.25) : 0);
  return {
    root,
    start() { on = false; down = 0; T = Tc = ROOM; brown = 0; tripped = false; run = 0; log = []; },
    push() { on = true; tripped = false; brown = 0; T = Tc = ROOM; run = 0; log = []; s.announce('The toaster is on.'); },
    refresh() { thin.set({ r: 0.24, metal: p.heater }); fat.set({ r: clamp(0.24 * Math.sqrt(p.cable / AREA), 0.24, 0.84), metal: 'copper' }); },
    update(dt, t) {
      let I = amps();
      if (I > 60) { spark += dt; if (spark > 0.25) { tripped = true; on = false; I = 0; s.announce('The circuit breaker has switched off.'); } } else spark = 0;
      const w = (I * I * METAL[p.heater].rho) / AREA, wc = (I * I * 0.0168) / p.cable, short = I > 60;
      for (let i = 0; i < 4; i++) if (!short) T += (dt / 4) * (w - 2.6e-3 * (40 * (T - ROOM) + 0.8 * SIGMA * (T ** 4 - ROOM ** 4))) / 0.45;
      // The cable takes minutes to warm up: shown 20 times faster.
      if (!short) Tc += (ROOM + (2 * wc) / 0.3 - Tc) * Math.min(1, dt * 0.25);
      down += ((on ? 1 : 0) - down) * Math.min(1, dt * 7); if (on) { run += dt; brown = Math.min(1, brown + dt * 0.035 * clamp((T - 700) / 200, 0, 1)); if (brown >= 1) on = false; }
      bread.position.y = 2.3 - down * 0.78; knob.position.set(CX + W / 2 + 0.28, 2.5 - down * 1.55, 0); face.material.color.copy(s.tone('bone')).lerp(s.tone('#a8642c'), brown * 0.95);
      toggle.position.set(SX, 3.15 + (tripped ? -0.17 : 0.17), -1.9); toggle.rotation.x = tripped ? 0.5 : -0.5;
      glowing(s, wire, T, METAL[p.heater].tone); shine.forEach((q) => { q.material.opacity = clamp((T - 760) / 300, 0, 1) * 0.3; });
      const v = (A, m) => clamp((I / (METAL[m].n * A * 1e-6 * 1.602e-19)) * 1000 * 0.75, 0, 4);
      thin.run(dt, t, v(AREA, p.heater), clamp((T - ROOM) / 640, 0, 1)); fat.run(dt, t, v(p.cable, 'copper'), clamp((Tc - ROOM) / 200, 0, 1));
      if ((clock += dt) < 0.12) return; if ((tick += clock) > 0.24) { tick = 0; log.push([T - 273, Tc - 273]); if (log.length > 130) log.shift(); } clock = 0;
      tHot.set(`1 m of heating wire: ${short ? 'thousands of' : fmt(w, w < 9.5 ? 1 : 0)} W`); tCool.set(`1 m of cable: ${short ? 'thousands of' : fmt(wc * 2, wc < 4.5 ? 1 : 0)} W`);
      s.read('a', on || tripped ? '230 V' : 'switched off'); s.read('b', short || tripped ? 'more than 150 A' : `${fmt(I, 1)} A in every part`); s.read('c', `${fmt(R(), R() < 9.5 ? 1 : 0)} Ω in the heating wire, ${fmt(rc(), 2)} Ω in the cable`); s.read('d', short || tripped ? 'cut off at once' : `${fmt(I * I * R(), 0)} W and ${fmt(I * I * rc(), 1)} W`);
      s.read('e', tripped ? 'The breaker has cut the current' : on ? `Heating wire ${fmt(T - 273, 0)} °C, cable ${fmt(Tc - 273, 0)} °C` : brown >= 1 ? 'Toast is ready' : 'Push the lever');
    },
    chart(ctx, w, h, c) {
      const X = (i) => 46 + (i / 130) * (w - 60), Y = (v) => h - 26 - (v / 800) * (h - 46);
      axes(ctx, c, X(0), Y(800), X(130), Y(0), 'temperature (°C)', 'time →'); for (const v of [0, 400, 800]) ctx.fillText(v, 18, Y(v) + 4);
      ctx.strokeStyle = c.rule; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(500)); ctx.lineTo(X(130), Y(500)); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign = 'right'; ctx.fillText('starts to glow', X(130), Y(500) - 5); ctx.textAlign = 'left';
      [[0, c.hot, 'heating wire'], [1, c.accent, 'cable']].forEach(([k, col, name]) => { if (log.length < 2) return; ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); log.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](X(i), Y(q[k]))); ctx.stroke(); const y = Y(log.at(-1)[k]); ctx.fillText(name, Math.min(X(log.length) + 4, w - 80) + (k && log.at(-1)[0] < 150 ? 74 : 0), y - 7); });
    },
  };
}

// ---------- 3. a current through a body ----------

function shock(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), H = 4.1, V = new THREE.Vector3(), TX = 2.35, BX = -3.6, KX = -2.08, KY = 2.72;
  const still = s.group();
  root.add(s.box(10, 0.18, 4.4, 'concrete', { at: [-0.05, -0.09, 0], r: 0.04 }));
  still.add(s.box(1.9, 0.05, 1.6, 'steel', { r: 0.015, at: [0, 0.025, 0] })); // the metal plate closes the circuit
  still.add(s.box(1.7, 0.1, 1.2, 'wood', { at: [BX, 1.55, 0] })); for (const x of [-0.72, 0.72]) for (const z of [-0.48, 0.48]) still.add(s.box(0.1, 1.5, 0.1, 'wood', { at: [BX + x, 0.75, z] })); still.add(s.box(1.5, 0.08, 1, 'wood', { at: [BX, 0.5, 0] }));
  still.add(s.cyl(0.24, 0.06, 'black', { at: [KX, 0.03, 0.08] }), s.cyl(0.05, 2.6, 'steel', { at: [KX, 1.32, 0.08] })); root.add(bake(s, still));
  const knob = s.ball(0.17, 'gold', { at: [KX, KY, 0.08] }); root.add(knob);
  // The visitor is a glass figure, so that the way of the current can be seen.
  const man = person(s, { h: H, sleeves: 'short' }); root.add(man);
  const clear = s.mat('sky', { opacity: s.low ? 0.3 : 0.26, rough: 0.2 }).clone(); man.traverse((o) => { if (o.isMesh) { o.material = clear; o.renderOrder = 4; } });
  const heart = organ(s, 'heart', { size: 0.62 }); root.add(heart);
  const dots = s.many(new THREE.SphereGeometry(0.06, 14, 10), 60, 'orange', { cast: false, plain: true }); dots.mesh.renderOrder = 6; dots.mesh.material.depthTest = false; // seen through the glass
  root.add(dots.mesh);
  // Four things to touch, one at a time on the table.
  const things = {
    cell: s.group(battery(s, { h: 0.95 })),
    car: s.group(s.box(1.15, 0.7, 0.62, 'black', { r: 0.04, at: [0, 0.35, 0] }), s.box(1.2, 0.14, 0.66, 'grey', { r: 0.03, at: [0, 0.74, 0] }), ...[-0.42, 0.42].map((x, i) => s.cyl(0.08, 0.16, 'zinc', { at: [x, 0.88, 0.12], top: 0.07 })), s.ring(0.09, 0.03, 'red', { at: [-0.42, 0.83, 0.12], rot: [PI / 2, 0, 0] }), s.box(0.75, 0.3, 0.02, 'physics', { r: 0, at: [0, 0.36, 0.32] }), ...[-0.3, -0.1, 0.1, 0.3].map((x) => s.cyl(0.055, 0.04, 'black', { at: [x, 0.82, -0.12] }))),
    mains: s.group(s.box(1.3, 1.35, 0.16, 'plaster', { r: 0.01, at: [0, 0.68, -0.2] }), s.box(0.85, 0.85, 0.08, 'white', { r: 0.04, rough: 0.35, at: [0, 0.72, -0.09] }), s.cyl(0.31, 0.03, 'bone', { rot: [PI / 2, 0, 0], at: [0, 0.72, -0.05] }), ...[-0.12, 0.12].map((x) => s.cyl(0.045, 0.02, 'black', { rot: [PI / 2, 0, 0], at: [x, 0.72, -0.03] }))),
    spark: s.group(s.box(1.25, 1.45, 0.14, 'darkwood', { at: [0, 0.73, -0.2] }), s.box(0.26, 0.8, 0.05, 'gold', { r: 0.02, at: [-0.3, 0.75, -0.11] }), s.cyl(0.055, 0.22, 'gold', { rot: [PI / 2, 0, 0], at: [-0.3, 0.92, 0] }), s.capsule(0.06, 0.52, 'gold', { rot: [0, 0, PI / 2], at: [-0.05, 0.92, 0.1] }), s.cyl(0.035, 0.03, 'black', { rot: [PI / 2, 0, 0], at: [-0.3, 0.55, -0.08] })),
  };
  for (const g of Object.values(things)) { g.position.set(BX, 1.6, 0); root.add(g); }
  const red = cord(s, root, 20, 'red', 0.035), black = cord(s, root, 24, 'black', 0.035);
  const TOP = { cell: [0, 0.95, 0], car: [-0.42, 0.95, 0.12], mains: [0.12, 0.72, 0], spark: [0.25, 0.92, 0.1] }, LOW = { cell: [0, 0.02, 0.1], car: [0.42, 0.95, 0.12], mains: [-0.12, 0.72, 0], spark: [-0.3, 0.45, -0.05] };
  // Scale of currents: every segment is ten times the one below.
  const zones = [['muted', 0.95], ['good', 0.95], ['warn', 0.6], ['bad', 1.4]], post = s.group(s.box(0.8, 0.12, 0.8, 'darkwood', { at: [TX, 0.06, 0] })); let y0 = 0.14;
  for (const [c, h] of zones) { post.add(s.cyl(0.16, h, c, { r: 0, at: [TX, y0 + h / 2, 0] })); y0 += h; } post.add(s.ball(0.16, 'bad', { at: [TX, y0, 0] })); root.add(post);
  const steady = () => p.source === 'cell' || p.source === 'car'; // a battery's direct current does not lock the muscles
  const Yof = (ma) => 0.14 + clamp((Math.log10(Math.max(ma, 1e-9)) + 2) * 0.78, 0, 3.95); // 0.01 mA at the foot
  for (const [ma, text] of [[0.05, 'not felt'], [2, 'tingling, pain'], [16, 'muscles lock'], [130, 'heart in danger']]) tag(text, () => (ma !== 16 || !steady()) && [TX + 0.2, Yof(ma), 0], { side: 'right', plain: true });
  const mark = s.cone(0.16, 0.42, 'ink', { rot: [0, 0, -PI / 2] }), rung = s.many(new THREE.BoxGeometry(0.44, 0.018, 0.02), 5, 'ink', { cast: false }); for (let i = 0; i < 5; i++) rung.at(i, TX, Yof(10 ** (i - 1)), 0.16); rung.done(); root.add(mark, rung.mesh);
  const mTag = tag('', () => mark.position && [TX - 0.55, mark.position.y, 0], { side: 'left', tone: 'ink' });
  const flash = s.glow('#cfe0ff', 1.3, { opacity: 0 }); flash.position.set(KX, KY, 0.12); root.add(flash);
  man.pose({ rArm: [-0.05, 0, -1.2], rFore: [-0.05, 0, -0.08] });
  const J = man.joints, at = (j, x = 0, y = 0, z = 0) => J[j].localToWorld(V.set(x, y, z)).toArray();
  let way = null, lens = null, held = 0, live = 0, shown = -2, clock = 0, state = 'idle', beat = 0;
  const route = () => { root.updateMatrixWorld(true); const up = at('rArm'), el = at('rFore'), tip = [KX, KY, 0.08], chest = [heart.position.x, heart.position.y, 0], l = at('lShin'), r = at('rShin'); way = [[tip, el, up, [up[0] * 0.55, up[1] - 0.1, 0], chest, [0.1, H * 0.56, 0], at('lLeg'), l, [l[0], 0.1, 0.05]], [tip, el, up, [up[0] * 0.55, up[1] - 0.1, 0], chest, [-0.1, H * 0.56, 0], at('rLeg'), r, [r[0], 0.1, 0.05]]].map((q) => new THREE.CatmullRomCurve3(q.map((v) => new THREE.Vector3(...v)), false, 'centripetal')); lens = way.map((q) => q.getLength()); };
  const calc = () => { const u = SOURCE[p.source].u; if (p.source === 'spark') return { u, r: 1500, ma: 6000, time: 1e-6 }; const r = body(u, p.wet), ma = (u / r) * 1000; return { u, r, ma, time: p.guard && ma > 30 ? 0.03 : 5 }; };
  heart.position.set(0.1, H * 0.735, 0.08); pin('heart', () => [0.12, H * 0.74, 0.25]); pin('hand', () => [KX + 0.05, KY + 0.05, 0.2]); pin('feet', () => [0.25, 0.12, 0.35]); pin('gauge', () => [TX, 2.2, 0.16]); pin('mark', () => mark.position);
  return {
    root,
    start() { way ??= (route(), way); held = 0; state = 'idle'; shown = -2; },
    refresh() { for (const [k, g] of Object.entries(things)) g.visible = k === p.source; const a = TOP[p.source], b = LOW[p.source]; red.set(curve(s, [[BX + a[0], 1.6 + a[1], a[2]], [(BX + KX) / 2 - 0.1, KY + 0.12, 0.3], [KX - 0.3, KY + 0.12, 0.25], [KX - 0.1, KY, 0.1]], 20)); black.set(curve(s, [[BX + b[0], 1.6 + b[1], b[2]], [BX - 0.1, 1.75, 0.72], [BX, 0.9, 0.8], [BX + 0.6, 0.08, 0.85], [-1.6, 0.05, 0.7], [-0.9, 0.06, 0.4]], 24)); this.touch(); },
    touch() { held = 0; state = 'on'; },
    update(dt, t) {
      const q = calc(); if (state === 'on') held += dt;
      // The spark is over in a millionth of a second, the safety switch acts in 0.03 s: both are shown much longer here.
      const over = q.time < 1 && held > (p.source === 'spark' ? 0.5 : 1.3), run = state === 'on' && !over; live = run ? q.ma : 0;
      shown += ((live > 0 ? Math.log10(live) : -2.2) - shown) * Math.min(1, dt * (over ? 4 : 9));
      mark.position.set(TX - 0.42, Yof(10 ** shown), 0); if (live) mTag.set(milli(live)); else if (over) mTag.set(p.source === 'spark' ? 'over' : 'switched off'); mTag.show(state === 'on');
      const pace = live ? 0.5 + 0.75 * clamp(shown + 1.5, 0, 4) : 0, many = live ? Math.round(clamp(8 + (shown + 2) * 13, 6, 60)) : 0; beat += dt * pace;
      for (let i = 0; i < 60; i++) { if (i >= many || !way) { dots.hide(i); continue; } const w = i % 2, u = (beat / lens[w] + i / many) % 1; way[w].getPointAt(u, V); dots.at(i, V.x, V.y, V.z, 0.8 + 0.4 * clamp((shown - 1) / 1.5, 0, 1)); } dots.done();
      const bad = live > 50 && p.source !== 'spark' && held > 0.8, b = t * 7.2 % (2 * PI), k = bad ? 1 + 0.045 * Math.sin(t * 31) + 0.035 * Math.sin(t * 23 + 1) : 1 + 0.11 * Math.max(0, Math.sin(b)) ** 6; heart.scale.set(k, bad ? 1 + 0.05 * Math.sin(t * 27) : k, k);
      flash.material.opacity = p.source === 'spark' && run ? 0.9 * (1 - held / 0.5) : 0;
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${q.u.toLocaleString('en')} V`); s.read('b', `${milli(q.ma)}${p.source === 'spark' ? ' at the peak' : ''}`); s.read('c', p.source === 'spark' ? 'about 1,500 Ω (body only)' : `about ${(Math.round(q.r / 100) * 100).toLocaleString('en')} Ω`); s.read('d', q.time < 1e-3 ? 'only for a millionth of a second' : `${fmt((q.u * q.ma) / 1000, digits((q.u * q.ma) / 1000))} W${q.time < 1 ? ', cut off after 0.03 s' : ' for as long as you hold on'}`);
      s.read('e', p.source === 'spark' ? 'A prick, nothing more' : q.time < 1 ? 'A nasty jolt, the heart keeps beating' : steady() ? (q.ma < 2 ? 'You feel nothing' : 'A jolt when you touch and when you let go') : q.ma < 0.5 ? 'You feel nothing' : q.ma < 10 ? 'Tingling or pain' : q.ma < 50 ? 'Muscles lock: you cannot let go' : 'The heart can lose its beat: deadly');
    },
    chart(ctx, w, h, c) {
      const X = (ma) => 74 + ((Math.log10(ma) + 2) / 6) * (w - 90), Y = (sec) => h - 26 - ((Math.log10(sec) + 6) / 7) * (h - 46), q = calc();
      const edge = [[40, 10], [40, 3], [50, 1], [80, 0.5], [200, 0.2], [400, 0.1], [500, 0.03], [500, 0.01], [1500, 0.001], [10000, 0.0001]];
      ctx.fillStyle = c.bad; ctx.globalAlpha = 0.16; ctx.beginPath(); edge.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); ctx.lineTo(X(10000), Y(10)); ctx.fill(); ctx.fillStyle = c.good; ctx.beginPath(); ctx.moveTo(X(0.01), Y(10)); ctx.lineTo(X(0.5), Y(10)); ctx.lineTo(X(0.5), Y(1e-6)); ctx.lineTo(X(0.01), Y(1e-6)); ctx.fill(); ctx.globalAlpha = 1;
      axes(ctx, c, X(0.01), Y(10), X(10000), Y(1e-6), 'time', 'current', [[0.1, '0.1 mA'], [10, '10 mA'], [1000, '1 A']].map(([v, n]) => [X(v), n])); ctx.textAlign = 'right'; for (const [v, n] of [[1, '1 s'], [1e-3, '1 ms'], [1e-6, '1 µs']]) ctx.fillText(n, 68, Y(v) + 4); ctx.textAlign = 'left';
      ctx.fillText('not felt', X(0.02), Y(1) + 4); ctx.fillStyle = c.bad; ctx.textAlign = 'right'; ctx.fillText('heart in danger', X(10000) - 6, Y(1) + 4); ctx.textAlign = 'left'; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(clamp(q.ma, 0.011, 9000)), Y(q.time), 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 4. the floating magnet ----------

function float(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), LIFT = 8, HALF = 2.5; // 1 unit = 10 mm; magnet 12 mm wide, 5 mm high
  const MOM = (1.25 * PI * 0.006 ** 2 * 0.005) / 1.2566e-6, MASS = 7500 * PI * 0.006 ** 2 * 0.005, K = (3 * 1.2566e-6 * MOM * MOM) / (2 * PI);
  root.add(table(s, { w: 9, d: 4.8, h: 0.18, name: 'darkwood' }));
  const still = s.group(s.lathe([[0, 0], [2.65, 0], [2.8, 0.12], [2.85, 1.0], [2.78, 1.06], [2.55, 1.06], [2.5, 1.0], [2.45, 0.28], [0, 0.25]], 'white', { rough: 0.95 }), s.box(1.5, 0.12, 1.1, 'iron', { at: [3.75, 0.06, -0.9] }), s.cyl(0.07, 4.3, 'steel', { at: [3.75, 2.2, -0.9] })); root.add(bake(s, still));
  const pool = s.cyl(2.47, 0.55, 'ice', { r: 0, opacity: 0.55, cast: false, at: [0, 0.52, 0] }); root.add(pool);
  const therm = thermometer(s, { h: 2.7, name: 'cold' }); therm.position.set(-3.65, 0, 0.3); root.add(therm);
  // The disc in its holder: this part can be turned over.
  const rig = s.group(), disc = s.cyl(1.75, 0.55, '#24262b', { rough: 0.62, at: [0, -0.275, 0] }); rig.add(disc, s.ring(1.79, 0.07, 'steel', { rot: [PI / 2, 0, 0], at: [0, -0.32, 0] }), s.tube([[1.85, -0.32, 0], [2.3, -0.32, 0], [2.95, -0.1, -0.1], [3.4, 0, -0.5]], 0.06, 'steel')); root.add(rig);
  const collar = s.cyl(0.2, 0.36, 'black'); root.add(collar);
  const top = 1.02, mag = s.group(s.cyl(0.6, 0.25, 'red', { at: [0, 0.125, 0], rough: 0.25, metal: 0.4 }), s.cyl(0.6, 0.25, 'blue', { at: [0, -0.125, 0], rough: 0.25, metal: 0.4 }), s.cyl(0.05, 0.02, 'white', { at: [0.4, 0.26, 0], cast: false })); rig.add(mag);
  const block = s.group(s.box(1, LIFT / 10, 0.9, 'wood', { r: 0.03 })); rig.add(block);
  // Currents that circle in the skin of the disc: they never die down.
  const N = 54, ring = s.many(new THREE.SphereGeometry(0.05, 12, 8), N, '#6fb1ff', { cast: false, plain: true }), rings = [0.42, 0.8, 1.2].map((r) => { const m = s.ring(r, 0.014, '#6fb1ff', { rot: [PI / 2, 0, 0], at: [0, 0.012, 0], cast: false, plain: true, opacity: 0.7 }); rig.add(m); return m; }); rig.add(ring.mesh);
  const LINES = 8, HULLS = 5, SEG = 44, seg = s.many(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), LINES * HULLS * SEG, 'violet', { cast: false }); rig.add(seg.mesh);
  const fog = Array.from({ length: 18 }, (_, i) => { const q = s.glow('white', 1.2, { opacity: 0 }); root.add(q); return { q, u: i / 18, a: i * 2.4 }; });
  pin('disc', () => rig.localToWorld(new THREE.Vector3(-1.2, 0, 1))); pin('magnet', () => mag.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.3, 0.1, 0.5))); pin('ring', () => cold && rig.localToWorld(new THREE.Vector3(0.75, 0.03, 0.85))); pin('nitro', () => pool.visible && [-1.9, 0.85, 1.3]);
  tag('liquid nitrogen', () => pool.visible && [-0.2, 0.55, 2.86], { side: 'center', plain: true });
  let z = LIFT + HALF, v = 0, z0 = LIFT + HALF, off = 0, vo = 0, ang = 0, rise = 0, cold = false, clock = 0, drawn = -1, spin = 0;
  /** How strongly the disc shuts the field out: weaker close to its limit of 92 K. */
  const power = () => (p.kelvin < TC ? 1 - (p.kelvin / TC) ** 4 : 0) * 2;
  const push = (h) => K * Math.min(1, power()) * (1 / (2 * h) ** 4 - 1 / (h + z0 / 1000) ** 4);
  // Field of a small upright magnet at height a, plus its mirror image in the disc and the image frozen in when it was cooled.
  const B = (r, y, a, k) => { let br = 0, by = 0; for (const [h, m] of [[a, 1], [-a, -k], [-z0, k]]) { const d = y - h, R2 = r * r + d * d + 0.02, R5 = R2 ** 2.5; br += (m * 3 * r * d) / R5; by += (m * (2 * d * d - r * r)) / R5; } return [br, by]; };
  function lines() {
    const k = Math.min(1, power()), a = z / 10, zz = z0; z0 = zz / 10; const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(); let i = 0;
    for (let hull = 0; hull < HULLS; hull++) {
      const pts = [[0.1 + hull * 0.1, a + 0.27]];
      for (let n = 0; n < SEG; n++) { let [r, y] = pts[n]; const step = 0.045 + 0.05 * Math.hypot(r, y - a); let [br, by] = B(r, y, a, k), l = Math.hypot(br, by) || 1; const rm = r + (br / l) * step * 0.5, ym = y + (by / l) * step * 0.5; [br, by] = B(rm, ym, a, k); l = Math.hypot(br, by) || 1; r += (br / l) * step; y += (by / l) * step; if (k > 0.3 && y < 0.03) y = 0.03; pts.push([Math.max(0.01, r), y]); if ((Math.hypot(r, y - a) < 0.55 && n > 6) || Math.hypot(r, y - a) > 3.2 || y < -0.9) break; }
      for (let l = 0; l < LINES; l++) { const w = ((l + (hull % 2) * 0.5) / LINES) * PI * 2, c = Math.cos(w), sn = Math.sin(w); for (let n = 0; n < SEG; n++, i++) { const A = pts[n], C = pts[n + 1]; if (!C) { seg.hide(i); continue; } d.set((C[0] - A[0]) * c, C[1] - A[1], (C[0] - A[0]) * sn); const len = d.length(); q.setFromUnitVectors(up, d.divideScalar(len)); seg.turn(i, ((A[0] + C[0]) / 2) * c, (A[1] + C[1]) / 2, ((A[0] + C[0]) / 2) * sn, [0.011, len, 0.011], q); } }
    }
    z0 = zz; seg.done();
  }
  return {
    root,
    start() { z = z0 = LIFT + HALF; v = off = vo = 0; ang = p.turn ? PI : 0; rise = p.turn ? 1 : 0; drawn = -1; cold = p.kelvin < TC; if (!p.block && !cold) z = HALF; },
    refresh() { if (p.block) { z = LIFT + HALF; v = off = vo = 0; if (p.kelvin >= TC) z0 = z; } },
    nudge() { if (!p.block) { vo += 26; v += 9; } spin += 7; },
    update(dt, t) {
      const was = cold; cold = p.kelvin < TC; if (cold && !was) z0 = z; // the field that passes now is frozen in
      rise += clamp((p.turn ? 1 : 0) - rise, -dt * 0.9, dt * 0.9); const goal = p.turn && rise > 0.55 ? PI : 0; ang += clamp(goal - ang, -dt * 2, dt * 2);
      const g = Math.cos(ang), low = g < 0 ? (top + rise * 2.35 - 0.53) * 10 : 60; // a magnet that falls off ends in the dish
      // Real trembling is too quick for the eye (27 times a second): shown eight times slower.
      if (p.block && !p.turn) { z = LIFT + HALF; v = 0; } else for (let i = 0, h = dt / 8 / 10; i < 10; i++) { const F = push(Math.max(z, HALF) / 1000) - MASS * 9.81 * g; v += (F / MASS) * 1000 * h - v * 9 * h; z += v * h; if (z < HALF) { z = HALF; v = Math.max(0, -v * 0.2); } if (z > low) { z = low; v = 0; } vo += (-1500 * Math.min(1, power()) * off - 7 * vo) * h * 3; off += vo * h * 3 * (cold ? 1 : 0); }
      off = clamp(off, -8, 8);
      rig.position.set(0, top + rise * 2.35, 0); rig.rotation.x = ang; collar.position.set(3.75, rig.position.y, -0.9); block.visible = p.block && !p.turn; block.position.y = LIFT / 20; mag.position.set(off / 10, z / 10, 0); spin *= Math.exp(-dt * 0.35); mag.rotation.y += spin * dt; mag.rotation.z = -off * 0.02;
      seg.mesh.position.x = off / 10; seg.mesh.visible = p.field; if (Math.abs(z - drawn) > 0.12 || clock === 0) { drawn = z; lines(); }
      pool.visible = p.kelvin < 200; pool.material.opacity = clamp((200 - p.kelvin) / 100, 0, 0.55); therm.set(clamp((p.kelvin - 60) / 250, 0.02, 1));
      const turnOn = cold ? Math.min(1, power()) : 0; rings.forEach((m) => { m.visible = turnOn > 0.02; }); for (let i = 0; i < N; i++) { const k = i % 3, r = [0.42, 0.8, 1.2][k], a = (i / N) * PI * 2 * 3 + t * (1.5 / r); if (turnOn > 0.02) ring.at(i, Math.cos(a) * r + (off / 10) * 0.6, 0.03, Math.sin(a) * r, 0.75 + 0.5 * turnOn); else ring.hide(i); } ring.done();
      const mist = clamp((170 - p.kelvin) / 70, 0, 1); for (const f of fog) { f.u = (f.u + dt * 0.11) % 1; const r = 1.3 + f.u * 3, y = r < 2.7 ? 1.15 + 0.25 * Math.sin(f.u * 9) : Math.max(0.2, 1.2 - (r - 2.7) * 0.9); f.q.position.set(Math.cos(f.a + t * 0.05) * r, y, Math.sin(f.a + t * 0.05) * r * 0.85); f.q.scale.setScalar(1.3 + f.u * 1.8); f.q.material.opacity = mist * 0.6 * Math.sin(f.u * PI); }
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', cold ? 'None is needed' : 'Needed to keep a current going'); s.read('b', cold ? 'Circles in the disc for ever' : 'Dies out at once'); s.read('c', cold ? 'Exactly zero' : 'As in a poor metal'); s.read('d', cold ? '0 W' : 'Any current warms the disc'); s.read('e', p.block && !p.turn ? 'The block holds the magnet' : g < 0 && (z > 15 || !cold) ? 'The magnet has fallen off the disc' : z > HALF + 1.5 ? `${p.turn ? 'Hangs' : 'Floats'} ${fmt(z - HALF, 0)} mm ${p.turn ? 'below' : 'above'} the disc` : 'The magnet lies on the disc');
    },
    chart(ctx, w, h, c) {
      const X = (T) => 46 + ((T - 60) / 240) * (w - 60), Y = (r) => h - 26 - r * (h - 50), disc2 = (T) => (T < TC ? 0 : 0.3 + (0.7 * (T - TC)) / (300 - TC)), cu = (T) => Math.max(0.03, 0.125 + (0.875 * (T - 77)) / 223);
      axes(ctx, c, X(60), Y(1), X(300), Y(0), 'resistance (at 300 K = 1)', 'temperature (K)', [77, 92, 150, 200, 250].map((T) => [X(T), T]));
      ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.strokeStyle = c.muted; ctx.beginPath(); for (let T = 60; T <= 300; T += 4) ctx[T === 60 ? 'moveTo' : 'lineTo'](X(T), Y(cu(T))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(X(60), Y(0)); ctx.lineTo(X(TC - 0.6), Y(0)); ctx.lineTo(X(TC + 0.6), Y(0.3)); ctx.lineTo(X(300), Y(1)); ctx.stroke();
      ctx.fillStyle = c.accent; ctx.textAlign = 'right'; ctx.fillText('the disc', X(150), Y(disc2(150)) - 9); ctx.textAlign = 'left'; ctx.fillStyle = c.muted; ctx.fillText('copper', X(200), Y(cu(200)) + 18); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(p.kelvin), Y(disc2(p.kelvin)), 5.5, 0, 7); ctx.fill();
    },
  };
}
