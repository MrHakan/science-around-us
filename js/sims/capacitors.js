// Capacitors: two plates on a bench (C = ε₀ εᵣ A / d), a rolled-up capacitor that charges and empties through a
// resistor (U = U₀ e^(−t/RC)), the grid of tiny capacitors in a touchscreen, and a defibrillator with a beating heart.
// Heart: excitable cells on a closed sheet (Barkley-type model of Bär and Eiswirth, which breaks up into many waves).
import { fmt, clamp } from '../kit.js';
import { battery, led, person, resistor, table } from '../sim/props.js';
import { fieldOf } from '../sim/sculpt.js';

const PI = Math.PI, EPS = 8.854e-12, QE = 1.602e-19, PLATE = PI * 0.1 ** 2; // plates 20 cm across
const FILL = { air: { label: 'Air', k: 1 }, plastic: { label: 'Plastic', k: 2.3 }, glass: { label: 'Glass', k: 6 } };
const CAP = 100e-6, CHEST = 75; // defibrillator: farads, ohms

export default {
  id: 'capacitors',
  label: 'Two metal plates facing each other on a bench, with charges on them and an electric field in the gap',
  shadow: 7,
  views: {
    home: { from: [1.7, 3.6, 10.4], at: [0, 1.45, 0] },
    between: { from: [1.5, 2.5, 5.2], at: [0.5, 1.75, 0] },
    curve: { from: [1.2, 4.4, 10.4], at: [0, 1.05, 0] },
    roll: { from: [1.6, 3.6, 5.6], at: [0.2, 1.1, 0.1] },
    touch: { from: [-0.9, 5.4, 9.6], at: [0.1, 1.75, -0.4] },
    under: { from: [-0.5, 2.5, 5.7], at: [0.3, 1.2, 0] },
    map: { from: [-1.6, 3.7, 6], at: [-0.75, 2.5, -2] },
    defib: { from: [1.1, 4.7, 12], at: [-0.05, 1.7, 0] },
    heart: { from: [2.7, 3.1, 6.6], at: [2.35, 2.3, -0.5] },
    device: { from: [-1.6, 3.2, 5.8], at: [-1.4, 0.9, -0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'plates', options: [{ value: 'plates', label: 'Two plates', view: 'home' }, { value: 'curve', label: 'Charge and empty' }, { value: 'touch', label: 'Touchscreen' }, { value: 'defib', label: 'Defibrillator' }] },
    volts: { label: 'Voltage', min: 0, max: 100, step: 1, value: 100, unit: 'V', when: (p) => p.mode === 'plates' && p.link },
    gap: { label: 'Distance between the plates', min: 1, max: 5, step: 0.1, value: 2, unit: 'mm', digits: 1, when: (p) => p.mode === 'plates' },
    fill: { label: 'Between the plates', value: 'air', options: Object.entries(FILL).map(([value, f]) => ({ value, label: f.label })), when: (p) => p.mode === 'plates' },
    link: { label: 'Supply connected', value: true, when: (p) => p.mode === 'plates' },
    farad: { label: 'Capacitance', min: 100, max: 1000, step: 50, value: 500, unit: 'µF', when: (p) => p.mode === 'curve' },
    ohm: { label: 'Resistor', min: 1, max: 10, step: 0.5, value: 4, unit: 'kΩ', digits: 1, when: (p) => p.mode === 'curve' },
    fx: { label: 'Finger, left to right', min: -2.2, max: 2.2, step: 0.05, value: 0.35, format: (v) => `${fmt(v * 10 + 27.5, 0)} mm`, when: (p) => p.mode === 'touch' },
    high: { label: 'Finger above the glass', min: 0, max: 15, step: 0.5, value: 0, unit: 'mm', digits: 1, when: (p) => p.mode === 'touch' },
    tip: { label: 'Touch with', value: 'finger', options: [{ value: 'finger', label: 'Bare finger' }, { value: 'glove', label: 'Woollen glove' }, { value: 'pen', label: 'Plastic pen' }], when: (p) => p.mode === 'touch' },
    lines: { label: 'Show the electric field', value: true, when: (p) => p.mode === 'touch' },
    joule: { label: 'Energy stored for the shock', min: 10, max: 200, step: 10, value: 150, unit: 'J', when: (p) => p.mode === 'defib' },
  },
  actions: { charge: 'Charge', empty: 'Empty it through the lamp', chaos: 'Heart loses its beat', fill: 'Charge the box', shock: 'Give the shock', reset: 'Reset' },
  readouts: { a: 'Capacitance', b: 'Voltage', c: 'Charge', d: 'Energy', e: 'What happens' },
  notes: {
    plus: { title: 'Positive plate', text: 'The supply has pulled electrons off this plate. What is left behind is a surplus of positive charge.' },
    minus: { title: 'Negative plate', text: 'The electrons end up here. They would love to cross over, but the gap does not conduct.' },
    can: { title: 'Rolled-up plates', text: 'Two long strips of metal foil with a thin separator between them, rolled up to fit into a small can.' },
    grid: { title: 'The grid', text: 'See-through strips, one layer lengthwise and one crosswise. Every crossing is a tiny capacitor.' },
    screen: { title: 'What the chip sees', text: 'One tile for each crossing. The brighter the tile, the more charge the finger has drawn away there.' },
    heart: { title: 'The heart', text: 'Red cells are active, dark ones have to recover. A healthy beat is one tidy wave from top to tip.' },
    store: { title: 'The capacitor', text: 'A small battery fills it within a few seconds. It then gives everything back in about a hundredth of a second.' },
  },
  anchors: ['gapmid', 'fillnote', 'meter', 'lamp', 'resistor', 'finger', 'steal', 'cross', 'pads', 'node', 'apex'],
  chart: { height: 150, label: 'Charge against voltage, voltage against time, signal along the screen, or the heart’s electrical trace' },

  build(s) {
    const { p } = s, scenes = { plates: plates(s), curve: rc(s), touch: touch(s), defib: defib(s) };
    s.ground(-0.18);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); scenes[v].refresh?.(); },
        fill: redo('plates'), link: redo('plates'), farad: redo('curve'), ohm: redo('curve'), tip: redo('touch'),
      },
      act: {
        charge() { s.set('mode', 'curve'); scenes.curve.go(1); }, empty() { s.set('mode', 'curve'); scenes.curve.go(-1); },
        chaos() { s.set('mode', 'defib'); scenes.defib.chaos(); }, shock() { s.set('mode', 'defib'); scenes.defib.shock(); }, fill() { s.set('mode', 'defib'); scenes.defib.chaos(); scenes.defib.fill(); },
        reset() { if (p.mode === 'plates') { s.set('link', true); s.set('volts', 100); s.set('gap', 2); s.set('fill', 'air'); } if (p.mode === 'touch') { s.set('fx', 0.35); s.set('high', 0); s.set('tip', 'finger'); } if (p.mode === 'defib') s.set('joule', 150); scenes[p.mode].start?.(); },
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
const metres = (v, u) => (v < 1e-9 ? `${fmt(v * 1e12, v < 1e-10 ? 1 : 0)} p${u}` : v < 1e-6 ? `${fmt(v * 1e9, v < 1e-8 ? 2 : 1)} n${u}` : v < 1e-3 ? `${fmt(v * 1e6, v < 1e-5 ? 1 : 0)} µ${u}` : v < 1 ? `${fmt(v * 1e3, v < 1e-2 ? 1 : 0)} m${u}` : `${fmt(v, 1)} ${u}`);
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
const trace = (ctx, pts, col, width = 2.4) => { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };

/** Needle instrument leaning back on a bench; .set(0–1). */
function dial(s) {
  const g = s.group(), back = s.group(), n = 21;
  back.add(s.box(1.5, 1.26, 0.42, 'black', { r: 0.08, at: [0, 0.63, 0] }), s.box(1.26, 0.8, 0.02, 'white', { r: 0.008, at: [0, 0.76, 0.212] }), s.cyl(0.075, 0.09, 'iron', { at: [0, 0.42, 0.23], rot: [PI / 2, 0, 0] }));
  for (let i = 0; i < n; i++) { const a = 0.95 - (i / (n - 1)) * 1.9, r = i % 5 ? 0.6 : 0.565; back.add(s.box(i % 5 ? 0.012 : 0.022, i % 5 ? 0.06 : 0.12, 0.008, 'black', { r: 0, cast: false, at: [-Math.sin(a) * r, 0.42 + Math.cos(a) * r, 0.225], rot: [0, 0, a] })); }
  for (const x of [-0.5, 0.5]) back.add(s.cyl(0.075, 0.12, x < 0 ? 'red' : 'blue', { at: [x, 0.19, 0.24], rot: [PI / 2, 0, 0] }), s.cyl(0.04, 0.2, 'gold', { at: [x, 0.19, 0.26], rot: [PI / 2, 0, 0] }));
  g.add(bake(s, back));
  const hand = s.group(s.box(0.022, 0.6, 0.012, 'red', { r: 0, at: [0, 0.3, 0], cast: false })); hand.position.set(0, 0.42, 0.25); g.add(hand, s.box(1.26, 0.8, 0.02, 'glass', { opacity: 0.16, cast: false, at: [0, 0.76, 0.275] }));
  g.rotation.x = -0.16;
  let now = 0; g.set = (v, k = 1) => { now += (clamp(v, 0, 1.06) - now) * k; hand.rotation.z = 0.95 - now * 1.9; };
  return g;
}

// ---------- 1. two plates ----------

function plates(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), Y = 1.95, R = 1.2, CX = 0.7; // the gap is drawn 30 times too wide
  root.add(table(s, { w: 10.4, d: 4.4, h: 0.18, name: 'wood' }));
  const still = s.group();
  still.add(s.box(2, 1.3, 1.5, 'grey', { r: 0.07, at: [-3.7, 0.7, -0.7] }), s.box(1.84, 1.12, 0.04, 'white', { r: 0.015, at: [-3.7, 0.7, 0.05] }), s.box(1.4, 0.34, 0.03, 'night', { r: 0.012, at: [-3.7, 1, 0.07] }));
  for (const x of [-4.2, -3.7]) still.add(s.cyl(0.15, 0.14, 'black', { at: [x, 0.5, 0.12], rot: [PI / 2, 0, 0] }), s.box(0.02, 0.1, 0.02, 'white', { r: 0, at: [x + 0.05, 0.57, 0.2] }));
  for (const [x, c] of [[-3.2, 'red'], [-2.95, 'black']]) still.add(s.cyl(0.08, 0.16, c, { at: [x, 0.42, 0.13], rot: [PI / 2, 0, 0] }), s.cyl(0.035, 0.24, 'gold', { at: [x, 0.42, 0.16], rot: [PI / 2, 0, 0] }));
  // Rail with a scale on which the right plate slides.
  still.add(s.box(5.6, 0.14, 0.34, 'iron', { at: [CX + 0.3, 0.07, 0] }), s.box(3, 0.02, 0.1, 'white', { r: 0, at: [CX + 0.8, 0.15, 0.2], rot: [0.5, 0, 0] })); for (let i = 0; i <= 25; i++) still.add(s.box(0.012, 0.006, i % 5 ? 0.05 : 0.09, 'black', { r: 0, cast: false, at: [CX - 0.45 + i * 0.1, 0.162, 0.2], rot: [0.5, 0, 0] }));
  root.add(bake(s, still));
  const disc = (k) => { // aluminium plate on a glass rod
    const g = s.group(s.lathe([[0, -0.05], [R - 0.05, -0.05], [R, -0.02], [R, 0.02], [R - 0.05, 0.05], [0, 0.05]], 'zinc', { seg: 72, rot: [0, 0, PI / 2], at: [0, Y, 0] }), s.cyl(0.13, 0.22, 'steel', { at: [k * 0.16, Y, 0], rot: [0, 0, PI / 2] }), s.cyl(0.07, 1.3, 'glass', { at: [k * 0.16, 0.95, 0], opacity: 0.5 }), s.cyl(0.1, 0.62, 'steel', { at: [k * 0.16, 1.62, 0] }), s.box(0.55, 0.26, 0.55, 'black', { r: 0.05, at: [k * 0.16, 0.2, 0] }), s.cyl(0.09, 0.2, 'steel', { at: [k * 0.16, 0.22, 0.34], rot: [PI / 2, 0, 0] }));
    root.add(g); return g;
  };
  const left = disc(-1), right = disc(1);
  s.drag(right, { plane: 'xy', onMove(v) { s.set('gap', Math.round(clamp((v.x - (CX - 0.55)) / 0.34, 1, 5) * 10) / 10); } });
  const slab = s.cyl(R * 0.94, 1, 'glass', { rot: [0, 0, PI / 2], opacity: 0.32, cast: false, r: 0 }); slab.material = slab.material.clone(); root.add(slab);
  const meter = dial(s); meter.position.set(3.95, 0.02, -0.35); meter.rotation.y = -0.25; root.add(meter);
  const N = 170, plus = dots(s, root, N, 'red', 0.062), minus = dots(s, root, N, 'blue', 0.062);
  // An even spread over the plate, whatever the number of charges.
  const order = Array.from({ length: N }, (_, i) => { const r = Math.sqrt((0.3 + i * 0.7548777) % 1) * (R - 0.12), a = ((i * 0.5698403) % 1) * PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const field = Array.from({ length: 14 }, () => { const a = s.arrow('violet', { r: 0.022 }); root.add(a); return a; }), fs = Array.from({ length: 14 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 14) * 1.02, a = i * 2.4; return [Math.cos(a) * r, Math.sin(a) * r]; });
  // Molecules of the filling: their charges are pulled apart a little and turn along the field.
  const M = 34, molA = dots(s, root, M, 'red', 0.045), molB = dots(s, root, M, 'blue', 0.045), mol = Array.from({ length: M }, (_, i) => ({ u: ((i * 0.618) % 1), y: order[i * 3][0] * 0.9, z: order[i * 3][1] * 0.9, a: i * 1.7 }));
  const lead = cord(s, root, 26, 'red', 0.034), back = cord(s, root, 26, 'black', 0.034), m1 = cord(s, root, 26, 'red', 0.026), m2 = cord(s, root, 26, 'blue', 0.026);
  const flow = dots(s, root, 12, 'blue', 0.055);
  let xr = 0, q = 0, k = 1, wires = null, clock = 0, was = 0, moved = 0, seen = -1;
  pin('plus', () => [CX - 0.62, Y + 0.75, 0.75]); pin('minus', () => [xr + 0.12, Y + 0.8, 0.75]); pin('gapmid', () => [(CX - 0.55 + xr) / 2, Y + 0.1, 0.6]); pin('fillnote', () => slab.visible && [(CX - 0.55 + xr) / 2, Y + 1.05, 0.2]); pin('meter', () => [3.9, 0.85, 0]);
  tag('voltmeter', () => [3.95, 1.36, -0.5], { side: 'top', plain: true });
  const place = () => {
    const x0 = CX - 0.55; xr = x0 + p.gap * 0.34 + 0.1; left.position.x = x0 - 0.05; right.position.x = xr + 0.05;
    wires = curve(s, [[-2.95, 0.42, 0.28], [-2.7, 0.1, 0.8], [0, 0.05, 1.25], [xr + 0.9, 0.06, 1.1], [xr + 0.8, 0.9, 0.3], [xr + 0.32, Y, 0]], 26); back.set(p.link ? wires : wires.slice(0, 9));
    const w2 = curve(s, [[-3.2, 0.42, 0.28], [-3, 0.2, 0.7], [-2.2, 0.08, 0.8], [-1.3, 0.3, 0.4], [-0.75, 1.3, 0.1], [x0 - 0.35, Y, 0]], 26); lead.set(w2);
    m1.set(curve(s, [[x0 - 0.21, 1.5, 0.08], [x0 - 0.5, 0.8, 0.7], [0.6, 0.06, 1.45], [3, 0.06, 1.2], [3.52, 0.2, 0.1]], 26)); m2.set(curve(s, [[xr + 0.21, 1.5, 0.08], [xr + 0.7, 0.8, 0.5], [xr + 1.1, 0.08, 0.8], [4.2, 0.07, 0.8], [4.42, 0.2, -0.1]], 26));
  };
  const C = () => (EPS * FILL[p.fill].k * PLATE) / (p.gap / 1000);
  return {
    root, start() { q = C() * p.volts; k = FILL[p.fill].k; seen = -1; },
    refresh() { slab.visible = p.fill !== 'air'; slab.material.color.copy(s.tone(p.fill === 'glass' ? 'glass' : 'yellow')); slab.material.opacity = p.fill === 'glass' ? 0.4 : 0.3; seen = -1; },
    update(dt, t) {
      if (seen !== p.gap) { seen = p.gap; place(); }
      const c = C(); if (p.link) q += (c * p.volts - q) * Math.min(1, dt * 4);
      const u = q / c, E = u / (p.gap / 1000), n = clamp(Math.round(q / 5e-10), 0, N), x0 = CX - 0.55;
      for (let i = 0; i < N; i++) if (i < n) { plus.at(i, x0 + 0.03, Y + order[i][0], order[i][1]); minus.at(i, xr - 0.03, Y + order[i][0], order[i][1]); } else { plus.hide(i); minus.hide(i); } plus.done(); minus.done();
      const w = xr - x0 - 0.2; slab.position.set((x0 + xr) / 2, Y, 0); slab.scale.y = Math.max(0.05, w + 0.04);
      field.forEach((a, i) => { const [y, z] = fs[i], len = w * clamp(E / 6e4, 0, 1) ** 0.6; a.set([(x0 + xr) / 2 - len / 2, Y + y, z], [(x0 + xr) / 2 + len / 2, Y + y, z]); });
      const lean = clamp(E / 5e4, 0, 1); for (let i = 0; i < M; i++) { const o = mol[i]; if (p.fill === 'air') { molA.hide(i); molB.hide(i); continue; } const a = o.a * (1 - lean) + 0.15 * Math.sin(t * 5 + o.a), x = x0 + 0.16 + o.u * Math.max(0, w - 0.1), h = 0.05; molA.at(i, x + Math.cos(a) * h, Y + o.y + Math.sin(a) * h, o.z); molB.at(i, x - Math.cos(a) * h, Y + o.y - Math.sin(a) * h, o.z); } molA.done(); molB.done();
      const rate = (n - was) / Math.max(dt, 1e-3); was += (n - was) * Math.min(1, dt * 5); moved += Math.sign(rate) * Math.min(4, Math.abs(rate) * 0.08) * dt; for (let i = 0; i < 12; i++) { const f = (((i / 12 + moved * 0.2) % 1) + 1) % 1, z = wires[Math.min(25, Math.floor(f * 26))]; if (p.link && Math.abs(n - was) > 0.6) flow.at(i, z.x, z.y, z.z); else flow.hide(i); } flow.done();
      meter.set(u / 500, 1 - Math.exp(-dt * 8));
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', metres(c, 'F')); s.read('b', `${fmt(u, 0)} V`); s.read('c', `${metres(q, 'C')}: ${fmt(q / QE / 1e9, 0)} billion electrons`); s.read('d', metres(0.5 * q * u, 'J')); s.read('e', p.link ? 'The supply keeps the voltage steady' : 'Cut off: the charge cannot leave');
    },
    chart(ctx, w, h, c) {
      const cap = C(), u = q / cap, U = u > 510 ? 3200 : 520, Q = q > 32e-9 ? 180e-9 : 34e-9, X = (v) => 58 + (v / U) * (w - 80), Y2 = (v) => h - 26 - (v / Q) * (h - 46);
      axes(ctx, c, X(0), Y2(Q), X(U), Y2(0), 'charge (nC)', 'voltage (V)', (U > 600 ? [1000, 2000] : [100, 200, 300, 400]).map((v) => [X(v), v])); ctx.fillStyle = c.muted; for (const v of Q > 1e-7 ? [50, 100, 150] : [10, 20, 30]) ctx.fillText(v, 30, Y2(v * 1e-9) + 4);
      const end = Math.min(U, Q / cap); ctx.fillStyle = c.accent; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(0), Y2(0)); ctx.lineTo(X(u), Y2(q)); ctx.lineTo(X(u), Y2(0)); ctx.fill(); ctx.globalAlpha = 1;
      trace(ctx, [[X(0), Y2(0)], [X(end), Y2(end * cap)]], c.accent); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(u), Y2(q), 5.5, 0, 7); ctx.fill(); ctx.fillStyle = c.muted; ctx.fillText('shaded: energy', w - 100, 13);
    },
  };
}

// ---------- 2. a rolled capacitor, a resistor and a lamp ----------

/** Upright band of foil along a line in the ground plane. */
function band(s, pts, h, y, name, opts) {
  const g = new s.THREE.BufferGeometry(), P = [], I = []; pts.forEach(([x, z], i) => { P.push(x, y, z, x, y + h, z); if (i) { const a = i * 2 - 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  g.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return s.mesh(g, name, { side: 'double', ...opts });
}
function rc(s) {
  const { p } = s, { root, tag, pin } = scene(s), U0 = 9, KX = 0.2;
  root.add(table(s, { w: 10.4, d: 4.8, h: 0.18, name: 'wood' }));
  const still = s.group();
  // The can, cut open at the front; a strip of the winding is rolled out to the right.
  still.add(s.lathe([[0, 0], [0.98, 0], [1.05, 0.06], [1.05, 2.1], [0.97, 2.16], [0.97, 2.24], [1.03, 2.32]], 'physics', { arc: PI * 1.42, from: PI * 0.42, rough: 0.35, at: [KX, 0.02, 0] }), s.cyl(0.99, 0.05, 'black', { r: 0, at: [KX, 0.045, 0] }));
  still.add(s.cyl(0.96, 0.08, 'zinc', { arc: PI * 1.42, rot: [0, PI * 0.42, 0], at: [KX, 2.22, 0] }));
  const spiral = (off) => { const out = []; for (let i = 0; i <= 300; i++) { const a = (i / 300) * PI * 2 * 6.05, r = 0.14 + off + a * 0.0205; out.push([KX + Math.sin(a + 0.5) * r, Math.cos(a + 0.5) * r]); } const [ex, ez] = out.at(-1); const way = (off - 0.031) * 26; for (let i = 1; i <= 20; i++) out.push([ex + i * 0.085, ez - 0.05 * Math.sin(i * 0.3) + way * (i / 20) ** 1.6 * 0.85]); return out; };
  const foilA = band(s, spiral(0), 1.86, 0.12, 'zinc', { metal: 0.12, rough: 0.4 }), foilB = band(s, spiral(0.062), 1.86, 0.12, 'zinc', { metal: 0.12, rough: 0.4 }); foilA.material = foilA.material.clone(); foilB.material = foilB.material.clone(); root.add(foilA, foilB);
  still.add(band(s, spiral(0.031).slice(0, -5), 1.98, 0.06, 'bone', { rough: 0.95 }));
  for (const x of [-0.14, 0.16]) still.add(s.cyl(0.035, 0.55, 'steel', { at: [KX + x, 2.45, 0] }));
  // Two-way switch, resistor, lamp holder.
  still.add(s.box(1.5, 0.12, 0.9, 'black', { r: 0.03, at: [-2.4, 0.06, 1.1] })); for (const [x, c] of [[-2.95, 'gold'], [-2.4, 'gold'], [-1.85, 'gold']]) still.add(s.cyl(0.07, 0.24, c, { at: [x, 0.22, 1.1] }));
  const load = resistor(s, { l: 1.05, leads: 0.32 }); load.position.set(-1.9, 0.16, -0.9); still.add(load);
  still.add(s.cyl(0.42, 0.16, 'black', { at: [3.55, 0.08, 1.0] }), s.cyl(0.24, 0.3, 'white', { at: [3.55, 0.25, 1.0] }));
  root.add(bake(s, still));
  const cell = s.group(); for (let i = 0; i < 2; i++) { const b = battery(s, { h: 1.15 }); b.position.set(-4.1 + i * 0.62, 0.02, -0.7); cell.add(b); } cell.add(s.box(0.7, 0.05, 0.2, 'steel', { r: 0.01, at: [-3.79, 1.17, -0.7] }), s.box(1.5, 0.3, 0.75, 'black', { r: 0.04, at: [-3.79, 0.15, -0.7] })); root.add(cell);
  const lamp = led(s, { size: 1.15, legs: 0.2 }); lamp.position.set(3.55, 0.45, 1.0); root.add(lamp);
  const meter = dial(s); meter.position.set(3.75, 0.02, -1.15); meter.rotation.y = -0.2; root.add(meter);
  const arm = s.group(s.box(0.62, 0.05, 0.12, 'copper', { at: [0.28, 0, 0] }), s.capsule(0.07, 0.16, 'red', { at: [0.62, 0.02, 0], rot: [0, 0, PI / 2] })); arm.position.set(-2.4, 0.38, 1.1); root.add(arm);
  const wire = (name, pts) => { const q = cord(s, root, 30, name, 0.034), P = curve(s, pts, 30); q.set(P); return P; };
  const A = [KX - 0.14, 2.7, 0], B = [KX + 0.16, 2.7, 0];
  wire('red', [[-3.17, 1.2, -0.7], [-2.7, 1.1, -0.85], [-2.45, 0.2, -0.9], [-2.25, 0.2, -0.9]]); wire('red', [[-1.5, 0.2, -0.9], [-1.3, 0.1, -0.5], [-2, 0.06, 0.3], [-2.9, 0.1, 0.6], [-2.95, 0.34, 1.1]]);
  const top = wire('red', [[-2.4, 0.34, 1.1], [-2.3, 0.15, 1.7], [-1.3, 0.06, 1.6], [-1.05, 1.2, 0.8], [-0.6, 2.75, 0.2], A]);
  const down = wire('black', [B, [1.05, 3.05, -0.4], [1.5, 1.6, -1.6], [1, 0.1, -2], [-2, 0.05, -1.75], [-4.2, 0.06, -1.6], [-4.45, 0.3, -1], [-4.2, 0.2, -0.7]]);
  wire('red', [[-1.85, 0.34, 1.1], [-1.5, 0.1, 1.9], [0.8, 0.05, 2], [2.8, 0.05, 1.8], [3.3, 0.15, 1.4], [3.4, 0.2, 1.2]]); wire('black', [[3.7, 0.2, 0.85], [3, 0.06, 0.2], [2.2, 0.05, -1.2], [1.4, 0.1, -1.9], [1, 0.07, -2]]);
  const run = dots(s, root, 40, 'blue', 0.058);
  tag('battery', () => [-3.79, 1.35, -0.7], { side: 'top', plain: true }); tag('resistor', () => [-1.9, 0.45, -0.95], { side: 'top', plain: true }); tag('voltmeter', () => [3.75, 1.36, -1.25], { side: 'top', plain: true });
  pin('can', () => [KX + 0.45, 1.5, 0.75]); pin('lamp', () => [3.55, 1.1, 1.1]); pin('resistor', () => [-1.75, 0.3, -0.75]);
  let u = 0, dir = 0, mid = 0, seen = -1, clock = 0, tick = 0, log = [], swing = PI / 2;
  const LAMP = 1.5; // kΩ
  return {
    root, start() { u = 0; dir = 0; log = []; mid = 0; }, refresh() {},
    go(d) { dir = d; if (d < 0 && u < 1) u = U0; log = log.length > 160 ? [] : log; s.announce(d > 0 ? 'Charging.' : 'Emptying through the lamp.'); },
    update(dt) {
      const tau = (dir < 0 ? LAMP * 1e3 * p.farad : p.ohm * 1e3 * p.farad) * 1e-6;
      if (dir) u += ((dir > 0 ? U0 : 0) - u) * (1 - Math.exp(-dt / tau)); const i = dir > 0 ? (U0 - u) / p.ohm : dir < 0 ? u / LAMP : 0; // mA
      swing += ((dir > 0 ? PI : dir < 0 ? 0 : PI / 2) - swing) * Math.min(1, dt * 9); arm.rotation.set(0, 0, 0); arm.rotation.y = 0; arm.rotation.z = Math.min(swing, PI); arm.position.y = 0.36;
      lamp.light(dir < 0 ? clamp(i / 5, 0, 1) : 0); meter.set(u / 10, 1 - Math.exp(-dt * 9));
      if (Math.abs(u - seen) > 0.05) { seen = u; foilA.material.color.copy(s.tone('zinc')).lerp(s.tone('red'), (u / U0) * 0.9); foilB.material.color.copy(s.tone('zinc')).lerp(s.tone('blue'), (u / U0) * 0.85); }
      mid += Math.sign(dir) * dt * Math.min(1.6, i * 0.7); const path = [top, down]; for (let k = 0; k < 40; k++) { const P = path[k % 2], f = ((((k >> 1) / 20 - mid * 0.22) % 1) + 1) % 1, a = f * 29.99, j = Math.floor(a), v = P[j].clone().lerp(P[j + 1], a - j); if (i > 0.03 && (dir > 0 || k % 2 === 0 || j < 14)) run.at(k, v.x, v.y, v.z); else run.hide(k); } run.done();
      if ((tick += dt) > 0.1 && dir) { tick = 0; log.push(u); if (log.length > 200) log.shift(); }
      if ((clock += dt) < 0.12) return; clock = 0;
      const cap = p.farad * 1e-6; s.read('a', `${fmt(p.farad, 0)} µF`); s.read('b', `${fmt(u, 1)} V of 9 V`); s.read('c', metres(cap * u, 'C')); s.read('d', metres(0.5 * cap * u * u, 'J')); s.read('e', dir > 0 ? `63 % full after ${fmt(tau, 1)} s` : dir < 0 ? `63 % gone after ${fmt(tau, 1)} s` : 'Press “Charge”');
    },
    chart(ctx, w, h, c) {
      const X = (i) => 46 + (i / 200) * (w - 60), Y = (v) => h - 26 - (v / 10) * (h - 46);
      axes(ctx, c, X(0), Y(10), X(200), Y(0), 'voltage of the capacitor (V)', 'time (s)', [5, 10, 15].map((q) => [X(q * 10), q])); ctx.fillStyle = c.muted; for (const v of [0, 5, 9]) ctx.fillText(v, 28, Y(v) + 4);
      ctx.strokeStyle = c.rule; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(9)); ctx.lineTo(X(200), Y(9)); ctx.stroke(); ctx.setLineDash([]); if (log.length > 1) { trace(ctx, log.map((v, i) => [X(i), Y(v)]), c.accent); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(log.length - 1), Y(log.at(-1)), 5, 0, 7); ctx.fill(); }
    },
  };
}

// ---------- 3. a touchscreen ----------

function touch(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), NX = 11, NZ = 8, G = 0.5, W = 6.1, D = 4.5, FZ = 0.2; // 1 unit = 1 cm; layers pulled apart
  const px = (i) => (i - (NX - 1) / 2) * G, pz = (j) => (j - (NZ - 1) / 2) * G, YR = 0.62, YC = 0.95, YG = 1.32;
  root.add(table(s, { w: 9.6, d: 7.6, h: 0.18, name: 'darkwood' }));
  const picture = s.paint(610, 450, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1c2f4d'); g.addColorStop(1, '#3a3050'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ['#e0a02e', '#4c9a5b', '#c9402c', '#2f8f8b', '#f3ede0', '#7450a8', '#d9708c', '#2f6fb3', '#9ab356', '#e08a2e', '#5f8db0', '#b5593f'].forEach((q, i) => { ctx.fillStyle = q; ctx.beginPath(); ctx.roundRect(45 + (i % 4) * 140, 45 + Math.floor(i / 4) * 130, 96, 96, 24); ctx.fill(); }); });
  const show = s.textured(new THREE.PlaneGeometry(W - 0.12, D - 0.12), picture, { rough: 0.35 }); show.rotation.x = -PI / 2; show.position.y = 0.262; root.add(show);
  const still = s.group(s.box(W + 0.3, 0.2, D + 0.3, 'black', { r: 0.09, at: [0, 0.12, 0] }), s.box(W, 0.06, D, 'iron', { r: 0.02, at: [0, 0.225, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) still.add(s.cyl(0.05, 1.2, 'steel', { at: [x * (W / 2 + 0.02), 0.72, z * (D / 2 + 0.02)] }));
  // The board behind shows one tile per crossing.
  still.add(s.box(5.3, 3.9, 0.16, 'night', { r: 0.05, at: [-1.35, 2.95, -2.95] }), s.box(0.22, 1.05, 0.22, 'iron', { at: [-3.1, 0.52, -2.95] }), s.box(0.22, 1.05, 0.22, 'iron', { at: [0.4, 0.52, -2.95] })); root.add(bake(s, still));
  const rows = s.many(new THREE.BoxGeometry(W - 0.2, 0.035, 0.3), NZ, 'orange', { opacity: 0.62, cast: false }), cols = s.many(new THREE.BoxGeometry(0.3, 0.035, D - 0.2), NX, 'accent', { opacity: 0.62, cast: false }); root.add(rows.mesh, cols.mesh); for (let j = 0; j < NZ; j++) rows.at(j, 0, YR, pz(j)); for (let i = 0; i < NX; i++) cols.at(i, px(i), YC, 0); rows.done(); cols.done();
  const pane = s.box(W, 0.1, D, 'glass', { opacity: 0.26, r: 0.03, cast: false, at: [0, YG, 0] }); pane.renderOrder = 4; root.add(pane);
  const tiles = s.many(s.box(0.4, 0.4, 0.06, 'white', { r: 0.03 }).geometry, NX * NZ, 'blue', { cast: false }); root.add(tiles.mesh);
  const TX = (x) => -1.35 + x * 0.88, TY = (z) => 2.95 - z * 0.88, aim = s.group(s.ring(0.24, 0.022, 'warn', { plain: true }), s.box(0.7, 0.02, 0.02, 'warn', { plain: true, r: 0 }), s.box(0.02, 0.7, 0.02, 'warn', { plain: true, r: 0 })); aim.position.z = -2.72; root.add(aim);
  // Finger model on a rod: tip at the origin, coming in from the upper right.
  const A = [0.8, 0.98, 0.02], B = [2.15, 1.85, 0.12], C = [3.2, 2.35, 0.2];
  const skin = s.sculpt([{ ball: [0.14, 0.56, 0], r: [0.6, 0.56, 0.6] }, { limb: [[0.2, 0.62, 0], A], r: [0.6, 0.64] }, { limb: [A, B], r: [0.66, 0.74], melt: 0.2 }, { limb: [B, C], r: [0.76, 0.8], melt: 0.25 }], 'skin', { cell: 0.075, melt: 0.3 });
  const nail = s.ball(1, '#f4d2c2', { rough: 0.25, at: [0.0, 1.13, 0], rot: [0, 0, 0.6] }); nail.scale.set(0.43, 0.09, 0.4); skin.add(nail);
  const wool = s.sculpt([{ ball: [0.14, 0.72, 0], r: [0.76, 0.72, 0.76] }, { limb: [[0.2, 0.78, 0], A], r: [0.76, 0.8] }, { limb: [A, B], r: [0.82, 0.88], melt: 0.2 }, { limb: [B, C], r: [0.9, 0.9], melt: 0.25 }], 'red', { cell: 0.09, melt: 0.3, tex: 'fabric' });
  const pen = s.group(s.cone(0.16, 0.42, 'bone', { rot: [PI, 0, 0], at: [0, 0.21, 0] }), s.cyl(0.17, 3.6, 'green', { at: [0, 2.2, 0] }), s.cyl(0.18, 0.2, 'white', { at: [0, 4, 0] })); pen.rotation.set(0.15, 0, -0.8);
  const stub = s.group(s.cyl(0.72, 0.12, 'wood', { at: [3.9, 2.69, 0.25] }), s.cyl(0.08, 1.7, 'steel', { at: [4.7, 3.08, 0.32] })); const lean = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.9, 0.43, 0.07).normalize()); stub.children.forEach((m) => m.quaternion.copy(lean));
  const tip = s.group(skin, wool, pen, stub); root.add(tip); s.drag(tip, { plane: 'xy', onMove(v) { s.set('fx', Math.round(clamp(v.x, -2.2, 2.2) * 20) / 20); s.set('high', Math.round(clamp((v.y - YG - 0.05) * 10, 0, 15) * 2) / 2); } });
  // Field lines from a lengthwise strip round to a crosswise strip; near a finger some end on the skin.
  const NODES = 9, ARC = 14, L = NODES * 3, seg = s.many(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), L * ARC, 'violet', { cast: false }); root.add(seg.mesh);
  const q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const spread = 0.42, noise = s.rng(9), jitter = Array.from({ length: NX * NZ }, () => noise.gauss() * 0.004);
  /** Share of a crossing's field that ends on the finger: falls with the distance sideways and with the air (or wool) below it. */
  const steal = (x, z) => { if (p.tip === 'pen') return 0.01; const gap = p.high + (p.tip === 'glove' ? 5 : 0); return 0.27 * Math.exp(-((x - p.fx) ** 2 + (z - FZ) ** 2) / (2 * (spread + gap * 0.03) ** 2)) * Math.exp(-gap / 2.6); };
  let map = [], best = null, clock = 0; const blue = s.tone('#23365c'), lit = s.tone('sun'), mix = new THREE.Color();
  pin('grid', () => [px(1), YC, pz(6)]); pin('screen', () => [-3.3, 4.4, -2.8]); pin('finger', () => [p.fx + 0.25, YG + 0.6 + p.high / 10, FZ + 0.65]); pin('steal', () => [p.fx - 0.1, (YG + YC) / 2, FZ + 0.4]); pin('cross', () => best && aim.position);
  tag('cover glass', () => [-W / 2, YG, D / 2], { side: 'left', plain: true }); tag('picture', () => [-W / 2, 0.25, D / 2], { side: 'left', plain: true });
  return {
    root, refresh() { skin.visible = p.tip === 'finger'; wool.visible = p.tip === 'glove'; pen.visible = p.tip === 'pen'; stub.visible = p.tip !== 'pen'; },
    update(dt, t) {
      tip.position.set(p.fx, YG + 0.06 + p.high / 10, FZ);
      let sum = 0, sx = 0, sz = 0, top = 0; map = [];
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, v = steal(px(i), pz(j)) + jitter[k] * Math.sin(t * 9 + k * 2.3); map[k] = v; const w = Math.max(0, v - 0.02); sum += w; sx += w * px(i); sz += w * pz(j); top = Math.max(top, v); tiles.at(k, TX(px(i)), TY(pz(j)), -2.82 + clamp(v, 0, 0.3) * 0.9); tiles.tint(k, mix.copy(blue).lerp(lit, clamp(v / 0.24, 0, 1))); }
      tiles.done(); best = top > 0.05 ? [sx / sum, sz / sum] : null; aim.visible = Boolean(best); if (best) aim.position.set(TX(best[0]), TY(best[1]), -2.45);
      seg.mesh.visible = p.lines;
      if (p.lines) { let n = 0; const jz = clamp(Math.round(FZ / G + (NZ - 1) / 2), 0, NZ - 1); for (let a = 0; a < NODES; a++) { const x = px(a + 1), z = pz(jz), f = steal(x, z) / 0.27, on = p.tip === 'pen' ? 0 : 1; for (let l = 0; l < 3; l++) {
        const h = 0.5 + l * 0.2, take = clamp(f * 1.7 - (2 - l) * 0.42, 0, 1) * on, side = a % 2 ? 1 : -1, pts = []; // each line leaves the row beside the column, climbs through the glass and bends down to the column
        for (let k = 0; k <= ARC; k++) { const u = k / ARC, bx = x + side * (0.24 - 0.2 * u), by = YR + 0.02 + (YC + 0.03 - YR) * u + Math.sin(u * PI) * h, bz = z + 0.2 + Math.sin(u * PI) * 0.04 + l * 0.05, gx = p.fx + clamp(x - p.fx, -0.45, 0.45), gy = tip.position.y + 0.06 + (x - p.fx) ** 2 * 0.5; pts.push([bx + (x + side * 0.24 + (gx - x - side * 0.24) * u - bx) * take, by + (YR + 0.02 + (gy - YR) * u - by) * take, bz + (z + 0.25 + (FZ - z) * u - bz) * take]); }
        for (let k = 0; k < ARC; k++, n++) { const A1 = pts[k], B1 = pts[k + 1]; dir.set(B1[0] - A1[0], B1[1] - A1[1], B1[2] - A1[2]); const len = dir.length() || 1e-4; q4.setFromUnitVectors(UP, dir.divideScalar(len)); seg.turn(n, (A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2, (A1[2] + B1[2]) / 2, [0.0115, len, 0.0115], q4); }
      } } seg.done(); }
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `1 pF at each crossing, ${fmt(1 - top, 2)} pF under the ${p.tip === 'pen' ? 'pen' : 'finger'}`); s.read('b', 'a few volts, switched very fast'); s.read('c', `${fmt(top * 3, 1)} pC less than usual`); s.read('d', 'tiny'); s.read('e', best ? `Touch seen at ${fmt(best[0] * 10 + 27.5, 1)} mm` : 'No touch noticed');
    },
    chart(ctx, w, h, c) {
      const X = (x) => 46 + ((x + 2.75) / 5.5) * (w - 60), Y = (v) => h - 26 - (v / 0.3) * (h - 46), j = clamp(Math.round(FZ / G + (NZ - 1) / 2), 0, NZ - 1);
      axes(ctx, c, X(-2.75), Y(0.3), X(2.75), Y(0), 'charge drawn away (share)', 'across the screen (mm)', [0, 10, 20, 30, 40].map((q) => [X(q / 10 - 2.75), q])); ctx.fillStyle = c.muted; for (const v of [0.1, 0.2]) ctx.fillText(`${v * 100} %`, 8, Y(v) + 4);
      const bw = (w - 60) / 11 * 0.62; for (let i = 0; i < NX; i++) { const v = Math.max(0, map[j * NX + i] || 0); ctx.fillStyle = c.accent; ctx.fillRect(X(px(i)) - bw / 2, Y(v), bw, Y(0) - Y(v)); }
      ctx.strokeStyle = c.rule; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(-2.75), Y(0.05)); ctx.lineTo(X(2.75), Y(0.05)); ctx.stroke(); ctx.setLineDash([]); if (best) { ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(best[0]), Y(0.29)); ctx.lineTo(X(best[0]), Y(0)); ctx.stroke(); }
    },
  };
}

// ---------- 4. a defibrillator ----------

function defib(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), HX = 2.55, HY = 2.35, HZ = -0.55;
  root.add(s.box(10.4, 0.18, 5.4, 'planks', { at: [0, -0.09, 0], r: 0.03 }));
  // The patient, a dummy, on a mat with two pads on the chest.
  root.add(s.box(5.6, 0.12, 1.8, 'teal', { tex: 'fabric', r: 0.05, at: [-1.75, 0.06, 1.35] }));
  const man = person(s, { h: 4.1, shirt: 'skin', trousers: '#46506a' }); man.rotation.set(-PI / 2, 0, PI / 2); man.position.set(0.3, 0.42, 1.35); man.pose({ lArm: [0, 0, 0.16], rArm: [0, 0, -0.16] }); root.add(man);
  // Device, cut open at the front so that the capacitor and the battery can be seen.
  const still = s.group(s.box(2.5, 0.12, 1.5, 'green', { r: 0.05, at: [-2.4, 0.1, -1.1] }), s.box(2.5, 1.0, 0.12, 'green', { r: 0.05, at: [-2.4, 0.6, -1.79] }), s.box(0.12, 1.0, 1.5, 'green', { r: 0.05, at: [-3.59, 0.6, -1.1] }), s.box(0.12, 1.0, 1.5, 'green', { r: 0.05, at: [-1.21, 0.6, -1.1] }), s.box(2.5, 0.12, 1.1, 'green', { r: 0.05, at: [-2.4, 1.1, -1.3] }), s.box(0.95, 0.05, 0.6, 'night', { r: 0.02, at: [-2.95, 1.17, -1.3] }), s.cyl(0.24, 0.1, 'orange', { at: [-1.85, 1.2, -1.25] }), s.tube([[-2.9, 1.15, -1.7], [-2.85, 1.5, -1.75], [-2.4, 1.62, -1.75], [-1.95, 1.5, -1.75], [-1.9, 1.15, -1.7]], 0.07, 'black'), s.box(0.62, 0.55, 0.8, 'black', { r: 0.04, at: [-3.1, 0.46, -1.0] }), s.box(0.4, 0.05, 0.8, 'copper', { r: 0, at: [-3.1, 0.75, -1] }), s.box(0.75, 0.04, 0.9, 'leaf', { r: 0, at: [-1.65, 0.24, -1.05] }), s.box(0.2, 0.12, 0.2, 'black', { r: 0, at: [-1.55, 0.32, -0.85] }), s.box(0.12, 0.2, 0.3, 'zinc', { r: 0, at: [-1.75, 0.35, -1.1] }));
  // Stand of the enlarged heart, and its two electrodes.
  still.add(s.box(1.6, 0.14, 1.1, 'darkwood', { at: [HX, 0.07, HZ] }), s.cyl(0.06, 1.25, 'steel', { at: [HX, 0.7, HZ] })); for (const k of [-1, 1]) still.add(s.tube([[HX + k * 0.55, 0.1, HZ], [HX + k * 1.35, 0.7, HZ], [HX + k * 1.62, 1.7, HZ + 0.02]], 0.045, 'steel'));
  root.add(bake(s, still));
  const store = s.cyl(0.3, 0.95, 'physics', { at: [-2.33, 0.5, -0.98], rot: [PI / 2, 0, 0], rough: 0.3 }); store.material = store.material.clone(); root.add(store, s.cyl(0.29, 0.02, 'zinc', { at: [-2.33, 0.5, -0.5], rot: [PI / 2, 0, 0] }));
  const plate = (at, rot, w = 0.62, h = 0.8) => { const g = s.group(s.box(w, h, 0.045, 'sky', { r: 0.02, rough: 0.5 }), s.box(w * 0.72, h * 0.72, 0.05, 'zinc', { r: 0.02, at: [0, 0, 0.004] })); g.position.set(...at); g.rotation.set(...rot); root.add(g); return g; };
  plate([-2.55, 0.86, 1.62], [-PI / 2 + 0.1, 0, 0.3], 0.38, 0.5); plate([-1.85, 0.78, 0.98], [-PI / 2 - 0.5, 0, 0.1], 0.38, 0.5);
  const pads = [-1, 1].map((k) => plate([HX + k * 1.62, HY - 0.1, HZ + 0.02], [0, k * -1.12, 0], 1.1, 1.4));
  const line = (name, pts) => cord(s, root, 24, name, 0.032).set(curve(s, pts, 24));
  line('red', [[-1.9, 0.5, -0.4], [-1.9, 0.2, 0.1], [-2.6, 0.3, 0.5], [-2.95, 0.75, 1.1], [-2.6, 0.92, 1.5]]); line('blue', [[-1.6, 0.5, -0.4], [-1.5, 0.15, 0], [-1.5, 0.4, 0.45], [-1.8, 0.86, 0.95]]);
  // The heart: clay seen from its middle, so that every cell of a round sheet has its place on the surface.
  const NT = s.low ? 40 : 60, NP = s.low ? 60 : 92, N = NT * NP, clay = fieldOf([{ ball: [0.02, -0.18, 0], r: [0.86, 0.95, 0.74] }, { ball: [0.2, -0.82, 0.12], r: 0.46 }, { ball: [-0.42, 0.62, 0.05], r: [0.46, 0.46, 0.44] }, { ball: [0.46, 0.66, -0.12], r: [0.44, 0.4, 0.42] }], 0.28);
  const P = new Float32Array(N * 3), col = new Float32Array(N * 3), I = [];
  for (let i = 0; i < NT; i++) for (let j = 0; j < NP; j++) { const a = ((i + 0.02) / (NT - 0.96)) * PI, b = (j / NP) * PI * 2, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; let lo = 0, hi = 1.7; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (clay(d[0] * m, d[1] * m, d[2] * m) < 0) lo = m; else hi = m; } d.forEach((v, k) => { P[(i * NP + j) * 3 + k] = v * lo; }); if (i) { const q = (i - 1) * NP + j, r = (i - 1) * NP + ((j + 1) % NP); I.push(q, r, q + NP, r, r + NP, q + NP); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(I); g.computeVertexNormals();
  const muscle = s.mesh(g, '#ffffff', { vertexColors: true, rough: 0.42, side: 'double' }), vessels = s.group(s.sculpt([{ limb: [[0, 0.7, 0], [-0.08, 1.3, -0.02]], r: [0.27, 0.24] }, { limb: [[-0.08, 1.3, -0.02], [0.25, 1.62, -0.1]], r: [0.24, 0.22] }, { limb: [[0.25, 1.62, -0.1], [0.62, 1.42, -0.25]], r: [0.22, 0.2] }, { limb: [[-0.02, 1.5, -0.05], [-0.1, 1.95, -0.05]], r: [0.1, 0.09] }, { limb: [[0.24, 1.65, -0.1], [0.24, 2, -0.1]], r: [0.09, 0.08] }], 'red', { cell: 0.05, melt: 0.12 }), s.sculpt([{ limb: [[0.18, 0.7, 0.26], [0.34, 1.12, 0.14]], r: [0.23, 0.21] }, { limb: [[0.34, 1.12, 0.14], [0.72, 1.2, -0.05]], r: [0.2, 0.17] }, { limb: [[-0.55, 0.8, 0], [-0.58, 1.6, -0.05]], r: [0.18, 0.17] }], 'blue', { cell: 0.05, melt: 0.12 }));
  const heart = s.group(muscle, vessels); heart.position.set(HX, HY, HZ); heart.rotation.z = 0.22; root.add(heart);
  const bolt = Array.from({ length: 7 }, () => { const a = s.arrow('warn', { r: 0.05 }); root.add(a); return a; });
  pin('heart', () => [HX + 0.2, HY + 0.1, HZ + 0.85]); pin('store', () => [-2.33, 0.62, -0.45]); pin('pads', () => [HX - 1.62, HY + 0.3, HZ + 0.4]); pin('node', () => [HX - 0.72, HY + 0.72, HZ + 0.42]); pin('apex', () => [HX + 0.4, HY - 0.9, HZ + 0.5]);
  tag('heart, enlarged', () => [HX, 0.2, HZ + 0.5], { side: 'bottom', plain: true });
  // Excitable cells: u active, v tired. A ring of tissue that does not conduct lies between the upper and the lower chambers.
  let u = new Float32Array(N), nu = new Float32Array(N); const v = new Float32Array(N), RING = Math.round(NT * 0.33), rand = s.rng(12), H2 = s.low ? 0.36 : 0.2, DT = 0.028;
  const at = (i, j) => i * NP + ((j + NP) % NP), spot = (i0, j0, r) => { for (let i = Math.max(0, i0 - r); i <= Math.min(NT - 1, i0 + r); i++) for (let j = j0 - r * 2; j <= j0 + r * 2; j++) u[at(i, j)] = 1; };
  let beat = 0, wait = -1, wild = false, calm = 0, zap = 0, ready = 1, squeeze = 0, log = [], clock = 0, tick = 0, wave = 0, fails = false; const redc = s.tone('#e8452e'), rest = s.tone('#a9635a'), tired = s.tone('#5d2f35'), mix = new THREE.Color();
  function cells(n) {
    for (let r = 0; r < n; r++) {
      for (let i = 0; i < NT; i++) { if (i === RING) continue; const up = i === 0 || i - 1 === RING ? i : i - 1, dn = i === NT - 1 || i + 1 === RING ? i : i + 1; for (let j = 0; j < NP; j++) { const k = i * NP + j, a = u[k], L = u[i * NP + (j ? j - 1 : NP - 1)] + u[i * NP + (j < NP - 1 ? j + 1 : 0)] + u[up * NP + j] + u[dn * NP + j] - 4 * a, f = a < 1 / 3 ? 0 : a > 1 ? 1 : 1 - 6.75 * a * (a - 1) ** 2; nu[k] = a + DT * (14 * a * (1 - a) * (a - (v[k] + 0.07) / 0.84) + L / H2); v[k] += DT * (f - v[k]); } }
      [u, nu] = [nu, u];
    }
  }
  const quiet = () => { u.fill(0); v.fill(0); beat = 1.25; wait = -1; };
  const strength = () => Math.sqrt((2 * p.joule) / CAP) / CHEST; // amperes at the start of the shock
  return {
    root, start() { quiet(); wild = false; calm = 0; zap = 0; ready = 1; log = []; fails = false; }, fill() { ready = 0; },
    chaos() { wild = true; calm = 0; fails = false; zap = 0; ready = 1; for (let i = RING + 1; i < NT; i++) for (let j = 0; j < NP; j++) { const k = i * NP + j, q = Math.sin(i * 0.21 + 1) * Math.cos(j * 0.17) + Math.sin(j * 0.31 + i * 0.13); u[k] = q > 0.45 ? 1 : 0; v[k] = Math.sin(i * 0.17 + 2) * Math.sin(j * 0.21 + 0.6) > 0 ? 0.7 : 0; } s.announce('The heart has lost its beat.'); },
    shock() {
      if (ready < 0.98) return; zap = 0.55; ready = 0; const I0 = strength(); let left = 0;
      // A cell takes part if the current around it is strong enough: weaker far from the line between the pads.
      for (let i = 0; i < N; i++) { const local = I0 * (0.62 + 0.38 * Math.abs(P[i * 3]) + 0.12 * Math.sin(i * 0.013)); if (Math.floor(i / NP) === RING) continue; if (local > 11.5) { u[i] = 0.96; v[i] = Math.max(v[i], 0.45); } else left++; }
      fails = left > N * 0.03; calm = fails ? 0 : 1.7; if (!fails) wild = false; wait = -1; beat = fails ? beat : -1.1; s.announce(fails ? 'Too weak: some waves survive.' : 'All cells were reset. The heart starts again by itself.');
    },
    update(dt, t) {
      calm = Math.max(0, calm - dt); zap = Math.max(0, zap - dt); ready = Math.min(1, ready + dt / 5);
      if (!wild) { beat += dt; if (beat > 1.5) { beat = 0; spot(Math.round(NT * 0.16), Math.round(NP * 0.47), 2); wait = 0.42; } if (wait > 0 && (wait -= dt) <= 0) { spot(NT - 3, Math.round(NP * 0.1), 3); squeeze = 1; } }
      const n = Math.min(12, Math.round(dt * 420)); cells(n);
      // After a weak shock the last waves can also die out by themselves: then the pacemaker takes over here too.
      if (wild && fails && zap <= 0 && !u.some((q, i) => q > 0.3 && i >= (RING + 1) * NP)) { wild = fails = false; calm = 0.8; beat = -0.6; wait = -1; }
      let ax = 0; for (let i = RING + 1; i < NT - 1; i += 2) for (let j = 0; j < NP; j += 2) { const k = i * NP + j; ax += (u[k + NP] - u[k - NP]) * 0.6 + (u[i * NP + ((j + 2) % NP)] - u[k]) * P[k * 3]; }
      for (let i = 0; i < N; i++) { mix.copy(rest).lerp(tired, clamp(v[i] * 1.15, 0, 1)).lerp(redc, clamp(u[i] * 1.2 - v[i] * 0.7, 0, 1)); if (Math.floor(i / NP) === RING) mix.copy(s.tone('fat')); col[i * 3] = mix.r; col[i * 3 + 1] = mix.g; col[i * 3 + 2] = mix.b; } g.attributes.color.needsUpdate = true;
      squeeze = Math.max(0, squeeze - dt * 1.5); const k = wild ? 1 + 0.012 * Math.sin(t * 34) + 0.01 * Math.sin(t * 27) : 1 - 0.1 * Math.sin(Math.PI * squeeze) ** 2; heart.scale.set(k, 1 - (1 - k) * 0.5, k);
      const I0 = strength(); bolt.forEach((a, i) => { const y = HY + 0.75 - i * 0.27, w = 1.5; if (zap > 0) a.set([HX - w, y, HZ + 0.1], [HX - w + 0.45 * clamp(I0 / 15, 0.3, 1.4), y, HZ + 0.1]); else a.visible = false; }); pads.forEach((q) => { q.children[1].material = zap > 0 ? s.mat('warn', { glow: 0.5 }) : s.mat('zinc'); });
      store.material.emissive.copy(s.tone('warn')); store.material.emissiveIntensity = 0.55 * ready * (p.joule / 200);
      if ((tick += dt) > 0.03) { tick = 0; wave += (ax / 26 - wave) * 0.5; log.push(zap > 0.4 ? 3 : clamp(wave, -1.4, 1.4)); if (log.length > 260) log.shift(); }
      if ((clock += dt) < 0.12) return; clock = 0;
      const V = Math.sqrt((2 * p.joule) / CAP); s.read('a', '100 µF'); s.read('b', `${fmt(V * Math.sqrt(ready), 0)} V${ready < 1 ? ', filling up' : ''}`); s.read('c', metres(CAP * V * Math.sqrt(ready), 'C')); s.read('d', `${fmt(p.joule * ready, 0)} J, up to ${fmt(I0, 0)} A through the chest`); s.read('e', zap > 0 ? 'Shock' : wild ? (fails ? 'Too weak: waves have survived' : 'Fibrillation: no blood is pumped') : calm > 0 ? 'All cells rest for a moment' : 'A steady beat');
    },
    chart(ctx, w, h, c) {
      const X = (i) => 14 + (i / 260) * (w - 28), Y = (q) => h * 0.55 - q * h * 0.24; ctx.font = `12px ${c.sans}`; ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (let i = 0; i <= 260; i += 20) { ctx.beginPath(); ctx.moveTo(X(i), 22); ctx.lineTo(X(i), h - 8); ctx.stroke(); } ctx.fillStyle = c.muted; ctx.fillText('electrical trace of the heart (ECG), slowed down', 14, 14);
      if (log.length > 1) { trace(ctx, log.map((q, i) => [X(i), clamp(Y(q), 20, h - 4)]), c.hot, 2); }
    },
  };
}
