// A current in a magnetic field feels a push: F = N B I L. Four scenes: a direct-current motor with its commutator,
// a loudspeaker (driven mass on a spring), a transformer (U₂ / U₁ = N₂ / N₁) and a power line with its losses,
// lost share = P R / U². Model motor: coil of 40 turns, 4 × 4 cm. Line: 0.1 Ω per kilometre, 10 MW sent.
import { fmt, clamp } from '../kit.js';
import { battery, bulb, dam, house, lamp, motor, person, phone, speaker, table, transformer, tree } from '../sim/props.js';

const PI = Math.PI, TAU = PI * 2, POWER = 10e6, OHM_KM = 0.1;
const LINE = [0.4, 10, 30, 110, 400];
const lost = (kv, km) => (POWER * OHM_KM * km) / (kv * 1000) ** 2; // share of the power that heats the wires

export default {
  id: 'electric-motors',
  label: 'A wire loop on an axle turning between a red and a blue magnet pole, with arrows for the forces on its two sides',
  shadow: 7,
  views: {
    home: { from: [1.7, 4.4, 10.2], at: [0.35, 1.45, 0.2] },
    ring: { from: [1.5, 3.7, 5.7], at: [0.05, 1.8, 1] },
    front: { from: [0.5, 2.6, 8.4], at: [0, 1.75, 0] },
    speaker: { from: [0.8, 3.5, 11.6], at: [0.15, 1.75, 0] },
    voice: { from: [-1.6, 3, 6], at: [-1.75, 1.95, 0] },
    trafo: { from: [1.6, 3.7, 10.4], at: [0, 1.5, 0] },
    core: { from: [0.8, 2.9, 6.6], at: [0, 1.6, 0] },
    line: { from: [1.1, 4.7, 13.4], at: [0.05, 1.15, 0] },
    sky: { from: [-1.4, 3, 9.6], at: [-1, 1.8, 0] },
    town: { from: [4.6, 3.2, 8.2], at: [4.1, 0.8, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'motor', options: [{ value: 'motor', label: 'Motor', view: 'home' }, { value: 'speaker', label: 'Loudspeaker' }, { value: 'trafo', label: 'Transformer' }, { value: 'line', label: 'Power line' }] },
    volts: { label: 'Battery voltage', min: -6, max: 6, step: 0.5, value: 4, unit: 'V', digits: 1, when: (p) => p.mode === 'motor' },
    tesla: { label: 'Strength of the magnets', min: 0, max: 0.5, step: 0.05, value: 0.3, unit: 'T', digits: 2, when: (p) => p.mode === 'motor' },
    split: { label: 'Commutator (split ring)', value: true, when: (p) => p.mode === 'motor' },
    coils: { label: 'Coils on the axle', value: 'one', options: [{ value: 'one', label: 'One' }, { value: 'three', label: 'Three' }], when: (p) => p.mode === 'motor' },
    pitch: { label: 'Pitch', min: 1.5, max: 3.7, step: 0.02, value: 2, format: (v) => `${fmt(10 ** v, 0)} Hz`, when: (p) => p.mode === 'speaker' },
    loud: { label: 'Current in the coil', min: 0, max: 1.5, step: 0.05, value: 0.8, unit: 'A', digits: 2, when: (p) => p.mode === 'speaker' },
    n1: { label: 'Turns on the left', min: 5, max: 40, step: 5, value: 20, when: (p) => p.mode === 'trafo' },
    n2: { label: 'Turns on the right', min: 5, max: 40, step: 5, value: 10, when: (p) => p.mode === 'trafo' },
    kind: { label: 'Current from the supply', value: 'ac', options: [{ value: 'ac', label: 'Alternating' }, { value: 'dc', label: 'Direct' }], when: (p) => p.mode === 'trafo' },
    kv: { label: 'Voltage of the line', value: 10, options: LINE.map((v) => ({ value: v, label: v < 1 ? '400 V' : `${v} kV` })), when: (p) => p.mode === 'line' },
    km: { label: 'Length of the line', min: 10, max: 200, step: 5, value: 50, unit: 'km', when: (p) => p.mode === 'line' },
  },
  actions: { push: 'Give the coil a push', reset: 'Reset' },
  readouts: { a: 'Voltage', b: 'Current', c: { motor: 'Push', speaker: 'Push', trafo: 'Loss', line: 'Loss' }, d: { motor: 'Speed', speaker: 'Movement', trafo: 'Power', line: 'Power' }, e: 'What happens' },
  notes: {
    side: { title: 'One side of the coil', text: 'Current flows along here, across the field from red to blue. The wire is pushed at right angles to both.' },
    ring: { title: 'Commutator', text: 'A copper ring with two gaps. Every half turn it swaps the ends of the coil, so the push never turns against itself.' },
    cone: { title: 'Cone', text: 'Stiff, light paper on a soft rim. It moves with the coil and pushes the air.' },
    coil: { title: 'Voice coil', text: 'Thin copper wire on a paper tube. It hangs in the narrow gap of a ring magnet without touching it.' },
    core: { title: 'Iron core', text: 'It leads the changing magnetic field from one coil to the other. No current passes between them.' },
    wire: { title: 'The line', text: 'Bare aluminium wire. The stronger the current in it, the more energy it turns into heat.' },
    step: { title: 'Transformer', text: 'Raises the voltage before the long journey. Another one lowers it again near the houses.' },
  },
  anchors: ['other', 'brush', 'air', 'lampnote', 'second', 'heat', 'houses', 'down', 'plant'],
  chart: { height: 150, label: 'Turning force against angle, current and cone movement, the two voltages, or the loss against the line voltage' },

  build(s) {
    const { p } = s, scenes = { motor: motorScene(s), speaker: speakerScene(s), trafo: trafoScene(s), line: lineScene(s) };
    s.ground(-0.18);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); scenes[v].refresh(); },
        coils: redo('motor'), split: redo('motor'), tesla: redo('motor'), n1: redo('trafo'), n2: redo('trafo'), kind: redo('trafo'), kv: redo('line'), km: redo('line'),
      },
      act: {
        push() { s.set('mode', 'motor'); scenes.motor.push(); },
        reset() { const back = { motor: { volts: 4, tesla: 0.3, split: true, coils: 'one' }, speaker: { pitch: 2, loud: 0.8 }, trafo: { n1: 20, n2: 10, kind: 'ac' }, line: { kv: 10, km: 50 } }[p.mode]; for (const [k, v] of Object.entries(back)) s.set(k, v); scenes[p.mode].start?.(); },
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
const dots = (s, root, n, name, r, o = {}) => { const m = s.many(new s.THREE.SphereGeometry(r, 14, 9), n, name, { cast: false, ...o }); root.add(m.mesh); return m; };
const arrow = (s, root, name, r) => { const a = s.arrow(name, { r }); root.add(a); return a; };
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
const trace = (ctx, pts, col, width = 2.4) => { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };
/** Needle instrument leaning back on a bench; .set(−1 … 1), resting in the middle. */
function dial(s) {
  const g = s.group(), back = s.group(), n = 21;
  back.add(s.box(1.5, 1.26, 0.42, 'black', { r: 0.08, at: [0, 0.63, 0] }), s.box(1.26, 0.8, 0.02, 'white', { r: 0.008, at: [0, 0.76, 0.212] }), s.cyl(0.075, 0.09, 'iron', { at: [0, 0.42, 0.23], rot: [PI / 2, 0, 0] }));
  for (let i = 0; i < n; i++) { const a = 0.95 - (i / (n - 1)) * 1.9, r = i % 5 ? 0.6 : 0.565; back.add(s.box(i % 5 ? 0.012 : 0.022, i % 5 ? 0.06 : 0.12, 0.008, 'black', { r: 0, cast: false, at: [-Math.sin(a) * r, 0.42 + Math.cos(a) * r, 0.225], rot: [0, 0, a] })); }
  for (const x of [-0.5, 0.5]) back.add(s.cyl(0.075, 0.12, x < 0 ? 'red' : 'blue', { at: [x, 0.19, 0.24], rot: [PI / 2, 0, 0] }), s.cyl(0.04, 0.2, 'gold', { at: [x, 0.19, 0.26], rot: [PI / 2, 0, 0] }));
  g.add(bake(s, back));
  const hand = s.group(s.box(0.022, 0.6, 0.012, 'red', { r: 0, at: [0, 0.3, 0], cast: false })); hand.position.set(0, 0.42, 0.25); g.add(hand, s.box(1.26, 0.8, 0.02, 'glass', { opacity: 0.16, cast: false, at: [0, 0.76, 0.275] }));
  g.rotation.x = -0.16; g.set = (v) => { hand.rotation.z = -clamp(v, -1.05, 1.05) * 0.95; };
  return g;
}

// ---------- 1. the motor ----------

function motorScene(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), Y = 1.95, R = 0.98, Z0 = -1.35, Z1 = 1.15, N = 40, OHM = 3; // 1 unit = 2 cm
  root.add(table(s, { w: 9.4, d: 6, h: 0.18, name: 'wood' }));
  const still = s.group();
  still.add(s.box(4.9, 0.16, 4.6, 'darkwood', { r: 0.05, at: [0, 0.08, 0.1] }));
  // Two magnet poles with hollow faces, joined by an iron yoke below.
  const pole = (k, name) => { const pts = [[k * 2.2, -1.05], [k * 2.2, 1.05]]; for (let i = 0; i <= 14; i++) { const a = 0.92 - (i / 14) * 1.84; pts.push([k * Math.cos(a) * 1.32, Math.sin(a) * 1.32]); } still.add(s.extrude(pts, 2.4, name, { bevel: 0.035, at: [0, Y, -0.1] })); };
  pole(-1, 'red'); pole(1, 'blue');
  still.add(s.box(4.75, 0.26, 2.2, 'iron', { at: [0, 0.3, -0.1] })); for (const k of [-1, 1]) still.add(s.box(0.22, 2.7, 2.2, 'iron', { at: [k * 2.36, 1.6, -0.1] }));
  for (const z of [-1.95, 2.35]) still.add(s.extrude([[-0.34, 0], [0.34, 0], [0.12, 0.7], [0.12, Y - 0.04], [-0.12, Y - 0.04], [-0.12, 0.7]], 0.16, 'zinc', { bevel: 0.02, at: [0, 0.16, z] }), s.cyl(0.14, 0.24, 'gold', { rot: [PI / 2, 0, 0], at: [0, Y, z] }));
  // Carbon brushes on springy holders.
  for (const k of [-1, 1]) still.add(s.box(0.2, 0.22, 0.26, 'black', { r: 0.015, at: [k * 0.43, Y, 1.75] }), s.box(0.42, 0.1, 0.16, 'copper', { at: [k * 0.72, Y, 1.75] }), s.box(0.1, Y - 0.1, 0.16, 'copper', { at: [k * 0.94, Y / 2 + 0.06, 1.75] }));
  root.add(bake(s, still));
  const cells = s.group(); for (let i = 0; i < 2; i++) { const b = battery(s, { h: 1.05, r: 0.23 }); b.rotation.z = -PI / 2; b.position.set(-1.05 + i * 1.05, 0.26, 0); cells.add(b); } cells.add(s.box(2.3, 0.09, 0.62, 'black', { r: 0.03, at: [0, 0.05, 0] })); cells.position.set(3.35, 0, 2.2); cells.rotation.y = 0.15; root.add(cells);
  const real = motor(s, { l: 1.25, r: 0.46 }); real.position.set(3.45, 0.55, -1.1); real.rotation.y = 0.5; root.add(real);
  const red = cord(s, root, 24, 'red', 0.04), black = cord(s, root, 24, 'black', 0.04);
  black.set(curve(s, [[0.94, 0.2, 1.75], [1.3, 0.1, 2.1], [1.7, 0.06, 2.2], [2.05, 0.15, 2.3], [2.2, 0.27, 2.36]], 24)); red.set(curve(s, [[-0.94, 0.2, 1.75], [-1.1, 0.08, 2.35], [0.4, 0.06, 2.72], [3, 0.06, 2.85], [4.45, 0.07, 2.65], [4.55, 0.27, 2.02]], 24));
  // The turning part: axle, three coils (one or all shown) and the commutator.
  const turn = s.group(); turn.position.set(0, Y, 0); root.add(turn);
  turn.add(s.cyl(0.075, 4.75, 'steel', { rot: [PI / 2, 0, 0], at: [0, 0, 0.25] }));
  const frames = [0, 1, 2].map((i) => {
    const g = s.group(), tubes = s.group(); for (let k = 0; k < 5; k++) { const o = (k - 2) * 0.05, e = 0.045 * (k % 2); tubes.add(s.tube([[0.26, o, Z1 + 0.35], [0.4, o, Z1 + 0.1], [R - 0.1, o, Z1], [R + e, o, Z1 - 0.12], [R + e, o, 0], [R + e, o, Z0 + 0.12], [R - 0.1, o, Z0], [-R + 0.1, o, Z0], [-R - e, o, Z0 + 0.12], [-R - e, o, 0], [-R - e, o, Z1 - 0.12], [-R + 0.1, o, Z1], [-0.4, o, Z1 + 0.1], [-0.26, o, Z1 + 0.35]], 0.03, 'copper', { tension: 0.25, seg: 90 })); }
    g.add(bake(s, tubes), s.box(R * 2 - 0.1, 0.16, 0.1, 'bone', { r: 0.02, at: [0, 0, Z0 + 0.2] }), s.box(R * 2 - 0.1, 0.16, 0.1, 'bone', { r: 0.02, at: [0, 0, Z1 - 0.2] })); g.rotation.z = (i * PI) / 3; turn.add(g); return g;
  });
  const shells = s.group(), whole = s.group(); shells.add(s.cyl(0.17, 0.52, 'bone', { rot: [PI / 2, 0, 0], at: [0, 0, 1.75] })); turn.add(shells, whole);
  const arcs = (n) => { const g = s.group(); for (let i = 0; i < n; i++) g.add(s.cyl(0.32, 0.44, 'copper', { arc: TAU / n - 0.16, open: true, side: 'double', rot: [PI / 2, 0, 0], at: [0, 0, 1.75] })); g.children.forEach((m, i) => { m.rotation.set(PI / 2, (i * TAU) / n + (n === 2 ? 0.08 : 0.08), 0); }); shells.add(g); return g; };
  const two = arcs(2), six = arcs(6); whole.add(s.cyl(0.32, 0.18, 'gold', { rot: [PI / 2, 0, 0], at: [0, 0, 1.63] }), s.cyl(0.32, 0.18, 'gold', { rot: [PI / 2, 0, 0], at: [0, 0, 1.87] }));
  const field = Array.from({ length: 9 }, () => arrow(s, root, 'violet', 0.02)), F1 = arrow(s, root, 'good', 0.065), F2 = arrow(s, root, 'good', 0.065), run = dots(s, root, 26, 'warn', 0.06, { plain: true });
  tag('force', () => F1.visible && F1.tip, { side: 'right', tone: 'good' }); tag('force', () => F2.visible && F2.tip, { side: 'left', tone: 'good' }); tag('current', () => Math.abs(I) > 0.05 && flowAt, { side: 'right', tone: 'warn' }); tag('real motor', () => [3.45, 1.15, -1.1], { side: 'top', plain: true });
  let th = 0.35, w = 0, I = 0, act = 0, clock = 0, mid = 0, stuck = 0; const flowAt = new THREE.Vector3(), V = new THREE.Vector3();
  const side = (k) => { const a = th + (act * PI) / 3; return [Math.cos(a) * R * k, Y + Math.sin(a) * R * k]; };
  pin('side', () => [side(1)[0], side(1)[1], 0.6]); pin('other', () => [side(-1)[0], side(-1)[1], 0.6]); pin('ring', () => [0.05, Y + 0.33, 1.85]); pin('brush', () => [0.5, Y + 0.1, 1.9]);
  /** Turning effect of the coil i at this angle: +1 … −1, swapped by the commutator so that it never changes sign. */
  const grip = (a) => { const c = Math.cos(a); return p.split ? Math.abs(c) : c; };
  return {
    root, start() { th = 0.35; w = 0; },
    push() { w += 3; },
    refresh() { const three = p.coils === 'three'; frames.forEach((g, i) => { g.visible = i === 0 || three; }); shells.visible = p.split; whole.visible = !p.split; two.visible = !three; six.visible = three; },
    update(dt) {
      // Shown 35 times slower: at 4 volts the real coil would make well over 1,000 turns per minute.
      const K = 0.0032 * p.tesla * N * 40, n = p.coils === 'three' && p.split ? 3 : 1;
      for (let q = 0; q < 4; q++) {
        const h = dt / 4; act = 0; if (n === 3) for (let i = 1; i < 3; i++) if (Math.abs(Math.cos(th + (i * PI) / 3)) > Math.abs(Math.cos(th + (act * PI) / 3))) act = i;
        const g = grip(th + (act * PI) / 3); I = clamp((p.volts - K * 0.4375 * w * g) / OHM, -4, 4); // the turning coil works against the battery
        w += (I * g * K * 3 - w * 0.5 - Math.sign(w) * 0.1 * Math.min(1, Math.abs(w) * 8) - (p.split ? 0 : w * 0.4)) * h; th += w * h;
      }
      turn.rotation.z = th; real.spin(th); const a = th + (act * PI) / 3, up = Math.cos(a) >= 0 ? 1 : -1, sense = p.split ? up : 1; // sense: which way the current runs through the coil
      const force = N * p.tesla * I * 0.04; // newtons on each side
      for (const [k, A] of [[1, F1], [-1, F2]]) { const [x, y] = side(k), L = clamp(force * 1.1, -1.35, 1.35) * sense * k; A.set([x, y + Math.sign(L) * 0.12, 0.1], [x, y + Math.sign(L) * 0.12 + L, 0.1]); if (Math.abs(L) < 0.05) A.visible = false; }
      field.forEach((A, i) => { const y = Y + (Math.floor(i / 3) - 1) * 0.55, z = -0.9 + (i % 3) * 0.8, L = 0.75 * (p.tesla / 0.5) ** 0.5; A.set([-L, y, z], [L, y, z]); });
      cells.rotation.y = p.volts < 0 ? 0.15 + PI : 0.15; mid -= I * sense * dt * 0.5; // the current comes from the plus end into the left-hand brush; the path below starts at the right-hand one
      frames[act].updateMatrixWorld(true);
      const path = [[0.26, Z1 + 0.35], [R + 0.05, Z1], [R + 0.05, Z0], [-R - 0.05, Z0], [-R - 0.05, Z1], [-0.26, Z1 + 0.35]], len = [1.05, 2.5, 2.06, 2.5, 1.05], all = 9.16;
      for (let i = 0; i < 26; i++) { let d = ((((i / 26 + mid / all * 1.4) % 1) + 1) % 1) * all, k = 0; while (k < 4 && d > len[k]) { d -= len[k]; k++; } const u = d / len[k], A = path[k], B = path[k + 1]; V.set(A[0] + (B[0] - A[0]) * u, 0.16, A[1] + (B[1] - A[1]) * u).applyMatrix4(frames[act].matrixWorld); if (Math.abs(I) > 0.03) run.at(i, V.x, V.y, V.z); else run.hide(i); if (i === 5) flowAt.copy(V); } run.done();
      stuck = Math.abs(w) < 0.12 ? stuck + dt : 0;
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${fmt(p.volts, 1)} V`); s.read('b', `${fmt(I, 2)} A`); s.read('c', `${fmt(Math.abs(force), 2)} N on each side`); s.read('d', `${fmt((Math.abs(w) * 35 * 60) / TAU, 0)} turns per minute`);
      s.read('e', stuck > 1.2 ? (p.split ? (p.volts === 0 ? 'No current, no push' : p.tesla === 0 ? 'No field, no push' : 'At the dead point: give it a push') : 'Stuck: the push now points outwards') : p.split ? 'It keeps turning' : 'It only swings to and fro');
    },
    chart(ctx, W, h, c) {
      const X = (a) => 46 + (a / TAU) * (W - 60), Y0 = h * 0.55, S = h * 0.32 * clamp((p.volts / 6) * (p.tesla / 0.3), -1, 1);
      axes(ctx, c, X(0), 20, X(TAU), Y0, 'turning force', '', []); ctx.textAlign = 'center'; for (const q of [90, 180, 270]) if (X((q * PI) / 180) < X(TAU) - ctx.measureText('angle of the coil').width - 16) ctx.fillText(`${q}°`, X((q * PI) / 180), h - 8); ctx.textAlign = 'right'; ctx.fillText('angle of the coil', X(TAU), h - 8); ctx.textAlign = 'left';
      const f = (a) => (p.coils === 'three' && p.split ? Math.max(...[0, 1, 2].map((i) => Math.abs(Math.cos(a + (i * PI) / 3)))) : grip(a)), pts = []; for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU; pts.push([X(a), Y0 - f(a) * S]); } trace(ctx, pts, c.accent);
      const now = ((th % TAU) + TAU) % TAU; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(now), Y0 - f(now) * S, 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 2. the loudspeaker ----------

function speakerScene(s) {
  const { p } = s, { root, tag, pin } = scene(s), SR = 1.75, SX = -1.55, SY = 2.1, MASS = 0.012, SPRING = 1700, DAMP = 1.8, BL = 6; // 20 cm speaker
  root.add(table(s, { w: 10.6, d: 4.4, h: 0.18, name: 'wood' }));
  const box = speaker(s, { r: SR, cutaway: true }); box.rotation.y = -PI / 2; const flip = s.group(box); flip.scale.x = -1; flip.position.set(SX, SY, 0); root.add(flip); // mirrored: the cut faces the reader, the cone looks to the right
  const still = s.group(s.box(1.5, 0.16, 1.7, 'darkwood', { at: [SX - 0.75, 0.08, 0] }), s.box(0.3, 0.75, 1, 'darkwood', { at: [SX - 0.95, 0.5, 0] }), s.box(1.25, 0.62, 1.1, 'black', { r: 0.05, at: [-4.25, 0.32, -0.5] }), s.cyl(0.17, 0.12, 'steel', { rot: [PI / 2, 0, 0], at: [-3.95, 0.34, 0.08] }), s.box(0.42, 0.18, 0.03, 'night', { r: 0.01, at: [-4.45, 0.4, 0.055] })); root.add(bake(s, still));
  const song = phone(s, { h: 1.25, on: 0.7, screen: 'orange' }); song.position.set(-4.35, 0.02, 0.95); song.rotation.set(-0.28, 0.25, 0); root.add(song, s.box(0.7, 0.12, 0.3, 'wood', { at: [-4.35, 0.06, 0.75] }));
  const line = (name, pts) => cord(s, root, 24, name, 0.035).set(curve(s, pts, 24));
  line('black', [[-4.35, 0.12, 0.85], [-4.85, 0.06, 0.6], [-5, 0.15, 0], [-4.9, 0.3, -0.4]]); line('red', [[-3.62, 0.4, -0.35], [-3.2, 0.15, 0.1], [-2.9, 0.5, 0.6], [-2.95, 1.5, 0.75], [SX - 0.75, SY + 0.05, 0.62], [SX - 0.78, SY + 0.12, 0.33]]); line('blue', [[-3.62, 0.25, -0.35], [-3.1, 0.06, 0.4], [-2.6, 0.4, 0.9], [-2.6, 1.3, 0.95], [SX - 0.72, SY - 0.2, 0.62], [SX - 0.74, SY - 0.12, 0.33]]);
  const ear = person(s, { h: 3.6, shirt: 'orange' }); ear.position.set(4.7, 0.02, 0); ear.rotation.y = -PI / 2; root.add(ear);
  const N = s.low ? 380 : 900, air = s.many(new s.THREE.SphereGeometry(0.036, 7, 5), N, 'muted', { cast: false }); root.add(air.mesh); const rand = s.rng(6), A = Array.from({ length: N }, () => { const u = rand(); return { x: u * 5.4, y: rand.range(-1, 1), z: rand.range(-1, 1) }; });
  const push = [0, 1].map(() => arrow(s, root, 'good', 0.06)), mag = Array.from({ length: 4 }, () => arrow(s, root, 'violet', 0.022));
  tag('push', () => push[0].visible && push[0].tip, { side: 'top', tone: 'good' }); tag('amplifier', () => [-4.2, 0.75, -0.5], { side: 'top', plain: true });
  let ph = 0, x = 0, i = 0, amp = 0, late = 0, clock = 0, log = []; const low = s.tone('faint'), high = s.tone('accent'), mix = new s.THREE.Color(), CX = SX - SR * 0.6;
  pin('cone', () => [SX - 0.35, SY - 0.6, 0.95]); pin('coil', () => [CX, SY + 0.05, 0.36]); pin('air', () => [1.6, SY + 0.5, 0.5]);
  return {
    root, start() { log = []; }, refresh() {},
    update(dt) {
      const f = 10 ** p.pitch, om = TAU * f, show = clamp(0.45 + (p.pitch - 1.5) * 0.75, 0.4, 2.1); // drawn slower: between 0.5 and 2 swings per second
      amp = (BL * p.loud) / Math.hypot(SPRING - MASS * om * om, DAMP * om); late = Math.atan2(DAMP * om, SPRING - MASS * om * om);
      ph += TAU * show * dt; i = p.loud * Math.sin(ph); x = amp * Math.sin(ph - late);
      const seen = clamp(Math.sign(x) * (Math.abs(x) * 1000 / 6) ** 0.6, -1, 1), big = clamp((amp * 1000 / 6) ** 0.6, 0, 1); box.push(seen);
      const lam = 3.4 * (100 / f) ** 0.4, k = TAU / Math.max(0.42, lam), loudness = clamp(big * 0.6 + p.loud * 0.12, 0, 0.6);
      for (let q = 0; q < N; q++) { const a = A[q], wide = 1.05 + a.x * 0.09, sw = Math.sin(ph - late - k * a.x), dx = (loudness / k) * 1.25 * sw * Math.exp(-a.x * 0.07), dense = -Math.cos(ph - late - k * a.x) * loudness; const X = SX + 0.12 - 0.9 * (1 - Math.min(1, Math.hypot(a.y, a.z) / 1.2)) * Math.max(0, 1 - a.x) + a.x + dx; air.at(q, X, SY + a.y * wide, a.z * 0.95 * wide, 1 + 0.5 * Math.max(0, -dense)); air.tint(q, mix.copy(low).lerp(high, clamp(0.35 - dense * 1.6, 0, 1))); } air.done();
      const F = BL * i, L = clamp(F / 9, -1, 1) * 1.05; push.forEach((a, j) => { const y = SY + (j ? -0.3 : 0.3); a.set([CX + Math.sign(L) * 0.1, y, 0.42], [CX + Math.sign(L) * 0.1 + L, y, 0.42]); if (Math.abs(L) < 0.06) a.visible = false; });
      mag.forEach((a, j) => { const an = 0.5 + j * 0.75, r1 = SR * 0.13, r2 = SR * 0.27, yy = Math.cos(an - PI / 2 + 0.2), zz = Math.sin(an - PI / 2 + 0.2); a.set([CX, SY + yy * r1, Math.abs(zz) * r1 + 0.02], [CX, SY + yy * r2, Math.abs(zz) * r2 + 0.02]); });
      if ((clock += dt) < 0.05) return; clock = 0; log.push([i / 1.5, x === 0 ? 0 : (x / Math.max(amp, 1e-9)) * big]); if (log.length > 150) log.shift();
      s.read('a', `${fmt(p.loud * 8, 1)} V at the peak`); s.read('b', `${fmt(p.loud, 2)} A, to and fro ${fmt(f, 0)} times a second`); s.read('c', `${fmt(BL * p.loud, 1)} N on the coil`); s.read('d', `the cone moves ${amp > 1e-4 ? `${fmt(amp * 1000, amp > 1e-3 ? 1 : 2)} mm` : `${fmt(amp * 1e6, amp < 1e-6 ? 1 : 0)} thousandths of a mm`} each way`); s.read('e', f < 110 ? 'A deep note' : f < 900 ? 'A middle note' : 'A high note');
    },
    chart(ctx, w, h, c) {
      const X = (q) => 14 + (q / 150) * (w - 28), Y = (v) => h * 0.56 - v * h * 0.36; ctx.font = `12px ${c.sans}`; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(150), Y(0)); ctx.stroke();
      if (log.length > 1) { trace(ctx, log.map((q, j) => [X(j), Y(q[0])]), c.warn, 2); trace(ctx, log.map((q, j) => [X(j), Y(q[1])]), c.accent, 2.6); } ctx.fillStyle = c.warn; ctx.fillText('current', 14, 14); ctx.fillStyle = c.accent; ctx.fillText('position of the cone', 74, 14); ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText('slowed down', w - 14, 14); ctx.textAlign = 'left';
    },
  };
}

// ---------- 3. the transformer ----------

function trafoScene(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), H = 2.7;
  root.add(table(s, { w: 10, d: 4.4, h: 0.18, name: 'wood' }));
  const still = s.group(s.box(1.7, 1.15, 1.3, 'grey', { r: 0.07, at: [-3.9, 0.6, -0.9] }), s.box(1.54, 0.97, 0.04, 'white', { r: 0.015, at: [-3.75, 0.6, -0.25] }), s.cyl(0.2, 0.14, 'black', { rot: [PI / 2, 0, 0], at: [-4.05, 0.62, -0.18] }), s.box(0.03, 0.14, 0.02, 'white', { r: 0, at: [-4.0, 0.7, -0.105] }), s.cyl(0.07, 0.16, 'red', { rot: [PI / 2, 0, 0], at: [-3.45, 0.75, -0.2] }), s.cyl(0.07, 0.16, 'black', { rot: [PI / 2, 0, 0], at: [-3.45, 0.42, -0.2] }), s.cyl(0.4, 0.14, 'black', { at: [4.15, 0.07, -0.5] }), s.cyl(0.22, 0.34, 'white', { at: [4.15, 0.25, -0.5] })); root.add(bake(s, still));
  const glow = bulb(s, { size: 1.15 }); glow.position.set(4.15, 0.4, -0.5); root.add(glow);
  const left = dial(s), right = dial(s); left.position.set(-2.75, 0.02, 1.25); right.position.set(2.75, 0.02, 1.25); left.rotation.y = 0.25; right.rotation.y = -0.25; root.add(left, right);
  const wires = [0, 1, 2, 3].map((i) => cord(s, root, 22, i % 2 ? 'black' : 'red', 0.034));
  let iron = null, made = '', clock = 0, ph = 0, u1 = 0, u2 = 0, log = [], on = 0, cut = 0;
  const M = 26, cones = s.many(new THREE.ConeGeometry(0.09, 0.26, 14), M, 'violet', { cast: false, plain: true }); root.add(cones.mesh);
  const wd = H * 1.12, leg = H * 0.2, hx = wd / 2 - leg / 2, y0 = H * 0.07 + leg * 0.5, y1 = H * 0.07 + H * 0.93 - leg * 0.5, zf = H * 0.13 + 0.06, qz = (a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a);
  pin('core', () => [0.2, y1, zf]); pin('second', () => [hx + 0.35, 1.4, 0.55]); pin('lampnote', () => [4.15, 1.2, -0.3]);
  const t1 = tag('', () => [-hx, 0.55, 0.9], { side: 'bottom', tone: 'copper' }), t2 = tag('', () => [hx, 0.55, 0.9], { side: 'bottom', tone: 'orange' });
  tag('voltage in', () => [-2.75, 1.36, 1.15], { side: 'top', plain: true }); tag('voltage out', () => [2.75, 1.36, 1.15], { side: 'top', plain: true });
  return {
    root, start() { log = []; on = 0; },
    refresh() {
      const key = `${p.n1}|${p.n2}`; cut = 1; t1.set(`${p.n1} turns`); t2.set(`${p.n2} turns`); log = []; if (key === made) return; made = key;
      if (iron) { root.remove(iron); iron.traverse((o) => o.geometry?.dispose()); } iron = transformer(s, { h: H, turns: [p.n1, p.n2] }); root.add(iron); const [[a, b], [c, d]] = iron.ends;
      wires[0].set(curve(s, [[-3.45, 0.75, -0.1], [-3.1, 0.9, 0.2], [-2.3, b[1], 0.9], [b[0] - 0.3, b[1] + 0.05, 1.05], b], 22)); wires[1].set(curve(s, [[-3.45, 0.42, -0.1], [-3, 0.3, 0.25], [-2.3, 0.25, 0.7], [a[0] - 0.4, a[1] - 0.05, 1.05], a], 22)); wires[2].set(curve(s, [d, [d[0] + 0.35, d[1] + 0.05, 1.05], [2.7, 1.8, 0.3], [3.5, 0.9, -0.3], [3.95, 0.3, -0.35]], 22)); wires[3].set(curve(s, [c, [c[0] + 0.3, c[1] - 0.05, 1.05], [2.3, 0.3, 0.3], [3.2, 0.12, 0], [3.95, 0.2, -0.4]], 22));
    },
    update(dt) {
      ph += dt * TAU * 0.5; on = Math.min(1, on + dt * 2.5); cut = Math.max(0, cut - dt); const ac = p.kind === 'ac', k = p.n2 / p.n1;
      const flux = ac ? Math.sin(ph) : on; u1 = ac ? 12 * Math.cos(ph) : 12; u2 = ac ? u1 * k : on < 1 ? 9 * k * (1 - on) : 0;
      left.set(u1 / 30); right.set(u2 / 30); glow.light(ac ? clamp((k * 12) / 14, 0, 1.15) ** 2 : on < 1 ? 0.3 * (1 - on) : 0);
      // The field runs round the window of the core: its size and sense follow the current of the left coil.
      const lens = [y1 - y0, hx * 2, y1 - y0, hx * 2], all = 2 * (lens[0] + lens[1]);
      for (let i = 0; i < M; i++) { let d = (((i / M + 0.004) % 1) + 1) % 1 * all, q = 0; while (d > lens[q]) { d -= lens[q]; q++; } const at = [[-hx, y0 + d, 0], [-hx + d, y1, -PI / 2], [hx, y1 - d, PI], [hx - d, y0, PI / 2]][q], front = q % 2 ? zf : H * 0.24 + 0.17; cones.turn(i, at[0], at[1], front, Math.max(0.001, Math.abs(flux)), qz(at[2] + (flux < 0 ? PI : 0))); } cones.done();
      if ((clock += dt) < 0.05) return; clock = 0; log.push([u1, u2]); if (log.length > 150) log.shift();
      const top = 12 * k; s.read('a', ac ? `12 V in, ${fmt(top, 1)} V out` : '12 V in, 0 V out'); s.read('b', ac ? `${fmt((top / 24) * k, 2)} A in, ${fmt(top / 24, 2)} A out` : 'nothing arrives on the right'); s.read('c', ac ? 'almost none' : 'all of it: the coil only gets warm'); s.read('d', ac ? `${fmt((top * top) / 24, 1)} W on both sides` : '0 W on the right'); s.read('e', !ac ? 'A steady field makes no voltage' : k > 1 ? 'Voltage up, current down' : k < 1 ? 'Voltage down, current up' : 'Same voltage on both sides');
    },
    chart(ctx, w, h, c) {
      const X = (q) => 14 + (q / 150) * (w - 28), big = Math.max(15, (13 * p.n2) / p.n1), Y = (v) => h * 0.56 - (v / big) * h * 0.38; ctx.font = `12px ${c.sans}`; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(150), Y(0)); ctx.stroke();
      if (log.length > 1) { trace(ctx, log.map((q, j) => [X(j), clamp(Y(q[0]), 18, h - 3)]), c.muted, 2); trace(ctx, log.map((q, j) => [X(j), clamp(Y(q[1]), 18, h - 3)]), c.accent, 2.6); } ctx.fillStyle = c.muted; ctx.fillText('voltage in', 14, 14); ctx.fillStyle = c.accent; ctx.fillText('voltage out', 84, 14); ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText('slowed down', w - 14, 14); ctx.textAlign = 'left';
    },
  };
}

// ---------- 4. the power line ----------

/** Lattice mast with three arms on each side; the wires hang from .tips. */
function mast(s, h) {
  const { THREE } = s, list = [], up = new THREE.Vector3(0, 1, 0), rod = (a, b, r) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), len = d.length(), g = new THREE.CylinderGeometry(r, r, len, 5, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())); g.translate(...A.addScaledVector(d, len / 2).toArray()); list.push(g); };
  const wide = (y) => 0.27 - 0.235 * Math.min(1, y / (h * 0.62)) ** 0.8, steps = s.low ? 5 : 8, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], r = 0.014;
  for (let i = 0; i < steps; i++) { const y = (i / steps) * h, z = ((i + 1) / steps) * h, a = wide(y), b = i === steps - 1 ? 0.01 : wide(z); C.forEach(([x, q], k) => { const [x2, q2] = C[(k + 1) % 4]; rod([x * a, y, q * a], [x * b, z, q * b], r * 1.2); rod([x * a, y, q * a], [x2 * b, z, q2 * b], r * 0.7); rod([x2 * a, y, q2 * a], [x * b, z, q * b], r * 0.7); }); }
  const tips = []; for (const [f, w] of [[0.62, 0.62], [0.76, 0.78], [0.9, 0.55]]) for (const k of [-1, 1]) { const y = f * h; rod([0, y, 0.03], [0, y, k * w], r); rod([0, y + 0.13, 0], [0, y, k * w], r * 0.8); tips.push([0, y - 0.17, k * w]); }
  const g = s.group(s.mesh(THREE.mergeGeometries(list), 'zinc', { flat: false })); for (const [x, y, z] of tips) g.add(s.cyl(0.022, 0.16, 'teal', { at: [x, y + 0.085, z], seg: 10 })); const out = bake(s, g); out.tips = tips; return out;
}
function lineScene(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), XS = [-2.45, -0.65, 1.15, 2.95], MH = 2.85;
  const base = s.box(15.6, 0.2, 6.2, 'grass', { r: 0.05, at: [0, -0.1, 0] }); root.add(base);
  const plant = dam(s, { h: 1.9, w: 2.4, lake: 1.7 }); plant.position.set(-5.9, 0, -0.4); root.add(plant);
  const up = transformer(s, { h: 0.85, turns: [6, 24] }), down = transformer(s, { h: 0.85, turns: [24, 6] }); up.position.set(-3.65, 0.06, 0.15); down.position.set(4.1, 0.06, 0.15); root.add(up, down);
  const still = s.group(s.box(1.5, 0.07, 1.1, 'concrete', { at: [-3.65, 0.035, 0.15] }), s.box(1.5, 0.07, 1.1, 'concrete', { at: [4.1, 0.035, 0.15] }), s.box(15.5, 0.02, 0.6, 'grey', { r: 0, at: [0, 0.012, 2.35] })); for (let i = 0; i < 13; i++) still.add(s.box(0.5, 0.005, 0.035, 'white', { r: 0, at: [-7 + i * 1.15, 0.025, 2.35], cast: false }));
  const m = mast(s, MH); for (const x of XS) { const q = s.group(...m.children.map((c) => c.clone())); q.position.x = x; still.add(q, s.box(0.7, 0.05, 0.7, 'concrete', { at: [x, 0.02, 0] })); } root.add(bake(s, still));
  for (const [x, z, h, sd] of [[-2.9, -2, 1, 1], [-1.7, -2.4, 1.3, 2], [0.2, -2.1, 1.1, 3], [1.9, -2.5, 1.4, 4], [-0.4, 1.45, 0.75, 5], [6.9, -2.2, 1.1, 6], [-4.4, 1.6, 0.8, 7]]) { const t = tree(s, { h, seed: sd }); t.position.set(x, 0, z); root.add(t); }
  const homes = [[5.35, 0.65, 0.1], [6.55, 0.55, -0.2], [5.25, -1.15, 0.15], [6.4, -1.0, -0.05], [4.2, -1.7, 0.1]].map(([x, z, r], i) => { const q = house(s, { w: 0.95, h: 0.62, d: 0.75, wall: ['white', 'plaster', 'sand'][i % 3], roof: i % 2 ? 'brick' : 'darkwood', lit: true }); q.position.set(x, 0, z); q.rotation.y = r; const g = s.glow('sun', 1.5, { opacity: 0 }); g.position.set(x + 0.03, 0.42, z + 0.5); root.add(q, g); return g; });
  const street = lamp(s, { h: 1.25 }); street.position.set(4.75, 0, 1.85); street.rotation.y = PI / 2; root.add(street);
  // Wires with their sag; one material, so that the whole line can glow with its heat.
  const hang = (a, b, sag, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; }), all = s.group(), ways = [];
  const ends = (x, k) => [x, 1.0, 0.15 + (k - 1) * 0.22];
  m.tips.forEach((tip, k) => { const P = XS.map((x) => [x, tip[1], tip[2]]), path = [...hang(ends(-3.2, k % 3), P[0], 0.05, 8), ...P.slice(1).flatMap((q, i) => hang(P[i], q, 0.24).slice(1)), ...hang(P.at(-1), ends(3.65, k % 3), 0.05, 8).slice(1)]; ways.push(path.map((q) => new THREE.Vector3(...q))); all.add(s.tube(path, 0.016, 'iron', { seg: path.length * 2, tension: 0.4 })); });
  for (const [a, b] of [[[-4.6, 0.85, 0.1], [-4.05, 0.95, 0.2]], [[4.5, 0.95, 0.2], [5.2, 0.8, 0.5]]]) all.add(s.tube(hang(a, b, 0.05, 5), 0.02, 'iron'));
  const cable = bake(s, all); root.add(cable); const wire = cable.children[0].material.clone(); cable.children[0].material = wire;
  const N = 72, pack = dots(s, root, N, 'warn', 0.055, { plain: true }), rand = s.rng(8), E = Array.from({ length: N }, (_, i) => ({ u: i / N, way: i % 6, die: rand(), luck: rand() })), hot = s.tone('hot'), good = s.tone('warn'), mix = new THREE.Color(), V = new THREE.Vector3();
  const haze = [0, 1, 2, 3, 4].map((i) => { const g = s.glow('hot', 2.6, { opacity: 0 }); g.position.set(-2.6 + i * 1.45, 2.1, 0); root.add(g); return g; });
  pin('wire', () => [0.25, MH * 0.76 - 0.36, 0.78]); pin('step', () => [-3.2, 0.7, 0.4]); pin('down', () => [4.45, 0.7, 0.4]); pin('heat', () => [0.3, MH * 0.62 - 0.36, 0.62]); pin('houses', () => [5.5, 0.6, 1]); pin('plant', () => [-5.6, 1.2, 0.8]);
  const tag1 = tag('', () => [0.25, MH + 0.35, 0], { side: 'top', tone: 'accent' }); let f = 0, now = 0, clock = 0;
  return {
    root, refresh() { f = lost(p.kv, p.km); tag1.set(`${p.kv < 1 ? '400 V' : `${p.kv} kV`}, ${p.km} km`); },
    update(dt, t) {
      plant.spin?.(t * 3); const share = Math.min(1, f); now += (share - now) * Math.min(1, dt * 2);
      for (let i = 0; i < N; i++) {
        const e = E[i]; e.u += dt * 0.11; if (e.u > 1) { e.u -= 1; e.luck = rand(); e.die = 0.08 + rand() * 0.84; } const P = ways[e.way], gone = e.luck < now && e.u > e.die, u = gone ? e.die : e.u, a = u * (P.length - 1.001), j = Math.floor(a); V.lerpVectors(P[j], P[j + 1], a - j);
        const age = gone ? (e.u - e.die) / 0.16 : 0; if (age > 1) { pack.hide(i); continue; } pack.at(i, V.x, V.y + age * 1.1, V.z, gone ? 1.7 - age : 1); pack.tint(i, mix.copy(good).lerp(hot, gone ? 1 : 0)); // a red dot rises: energy lost as heat
      } pack.done();
      wire.emissive.copy(hot); wire.emissiveIntensity = clamp(now * 1.2, 0, 0.9); haze.forEach((g) => { g.material.opacity = now * 0.28; }); homes.forEach((g) => { g.material.opacity = (1 - now) * 0.75; }); street.light(1 - now);
      if ((clock += dt) < 0.12) return; clock = 0; const I = POWER / (Math.sqrt(3) * p.kv * 1000);
      s.read('a', p.kv < 1 ? '400 V' : `${p.kv},000 V`); s.read('b', f > 1 ? 'more than the wires can carry' : `${fmt(I, 0)} A in each wire`); s.read('c', f >= 1 ? 'everything' : `${fmt(f * 100, f < 0.01 ? 2 : f < 0.095 ? 1 : 0)} % on the way`); s.read('d', `10 MW sent, ${fmt(10 * (1 - share), share < 0.01 ? 2 : 1)} MW arrive`); s.read('e', f >= 1 ? 'The town stays dark' : f > 0.2 ? 'A great waste' : f > 0.02 ? 'A small loss' : 'Almost everything arrives');
    },
    chart(ctx, w, h, c) {
      const X = (kv) => 52 + (Math.log(kv / 0.3) / Math.log(600 / 0.3)) * (w - 66), Y = (q) => h - 26 - Math.min(1, q) * (h - 48);
      axes(ctx, c, X(0.3), Y(1), X(600), Y(0), 'share of the power lost', 'line voltage', LINE.map((v) => [X(v), v < 1 ? '400 V' : `${v} kV`])); ctx.fillStyle = c.muted; for (const q of [0.5, 1]) ctx.fillText(`${q * 100} %`, 10, Y(q) + 4);
      const pts = []; for (let i = 0; i <= 100; i++) { const kv = 0.3 * 2000 ** (i / 100); pts.push([X(kv), Y(lost(kv, p.km))]); } trace(ctx, pts, c.accent); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(p.kv), Y(f), 5.5, 0, 7); ctx.fill();
    },
  };
}
