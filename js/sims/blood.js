// Blood in three scenes: a cut that closes (platelets, then fibrin), blood groups whose antibodies clump foreign cells,
// and a tube of blood that settles into its parts, with the thickness of blood against the oxygen it brings.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { bloodCell, hand, table } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

/** The wound after `min` minutes: plug of platelets and net of fibrin, both 0–1, and how fast it still bleeds. */
function wound(min, plate, factor) {
  let plug = 0.004, net = 0, lost = 0, leak = 1; const dt = 0.02;
  for (let t = 0; t < min; t += dt) {
    // Platelets call more platelets, so the plug grows faster the larger it is. Without the net it stays loose and leaks.
    plug += dt * plate * (2.6 * (plug + 0.05) * (1 - plug)) - dt * 0.55 * plug * (1 - net) * smooth(plug, 0.3, 0.9) * (factor ? 1 : 1.25);
    if (factor) net += dt * 0.62 * smooth(t, 0.6, 2.4) * (0.15 + 0.85 * plug) * (1 - net); else net = 0.05 * smooth(t, 2, 8);
    leak = Math.max(0, 1 - 0.8 * plug - 0.35 * net * (0.3 + 0.7 * plug)) ** 1.4; if (plug > 0.72 && net > 0.45) leak *= 1 - smooth(net, 0.45, 0.7); lost += dt * leak * 1.1;
  }
  return { plug: clamp(plug, 0, 1), net: clamp(net, 0, 1), leak, lost }; // lost: millilitres
}

const GROUPS = ['O', 'A', 'B', 'AB'], marks = (g) => ({ A: g.includes('A'), B: g.includes('B') });
/** Which antibodies of the receiver find a mark on the donor's cells. */
const clash = (donor, rec) => { const d = marks(donor), r = marks(rec); return { A: d.A && !r.A, B: d.B && !r.B }; };
// Thickness of blood rises steeply with its red cells; the oxygen brought is cells × flow (after Crowell & Smith 1967).
const thickness = (h) => Math.exp(2.31 * h), brought = (h) => (h / thickness(h)) / (0.433 / thickness(0.433));

export default {
  id: 'blood',
  label: 'A blood vessel under the skin, cut open: red cells stream past a wound, and small platelets begin to plug it',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [1.4, 4, 12.6], at: [0, 2.1, 0] },
    plug: { from: [0.8, 3.1, 6.2], at: [0, 2.05, 0] },
    skin: { from: [1.6, 6.2, 7.2], at: [0, 3.3, 0] },
    groups: { from: [0.8, 3.8, 13.2], at: [0.25, 2.55, 0] },
    clump: { from: [2.4, 3.2, 6.8], at: [2.15, 2.85, 0] },
    tube: { from: [0.8, 3.6, 12], at: [0.25, 2.3, 0] },
    drop: { from: [2.1, 3, 6.6], at: [1.95, 2.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cut', options: [{ value: 'cut', label: 'A cut', view: 'home' }, { value: 'groups', label: 'Blood groups', view: 'groups' }, { value: 'tube', label: 'What is in it', view: 'tube' }] },
    minute: { label: 'Minutes after the cut', min: 0, max: 12, step: 0.05, value: 1, digits: 1, unit: 'min', when: (p) => p.mode === 'cut' },
    plate: { label: 'Platelets', min: 0, max: 150, step: 5, value: 100, unit: '% of normal', when: (p) => p.mode === 'cut' },
    factor: { label: 'Clotting proteins complete', value: true, when: (p) => p.mode === 'cut' },
    donor: { label: 'Blood in the bag', value: 'O', options: GROUPS.map((g) => ({ value: g, label: g })), when: (p) => p.mode === 'groups' },
    rec: { label: 'Blood of the patient', value: 'A', options: GROUPS.map((g) => ({ value: g, label: g })), when: (p) => p.mode === 'groups' },
    spun: { label: 'Spun in a centrifuge', value: true, when: (p) => p.mode === 'tube' },
    share: { label: 'Share of red cells', min: 10, max: 70, step: 1, value: 45, unit: '%', when: (p) => p.mode === 'tube' },
  },
  actions: { cut: { label: 'Cut again', primary: true }, give: 'Give the blood', reset: 'Reset' },
  readouts: { a: 'Now', b: 'Measured', c: 'Inside', d: 'What it means' },
  notes: {
    platelet: { title: 'Platelet', text: 'A scrap of a cell, a quarter as wide as a red one. It sticks to torn tissue and calls others.' },
    fibrin: { title: 'Fibrin', text: 'Protein dissolved in the blood that joins into threads. They tie the plug together.' },
    stream: { title: 'Red cells', text: 'A cube of blood one millimetre wide holds about five million of them. They carry the oxygen.' },
    badge: { title: 'Marks on the cell', text: 'Group A carries orange marks, group B blue ones, AB both and O none.' },
    antibody: { title: 'Antibody', text: 'A Y-shaped protein in the liquid of the blood. Both its arms grab the same mark.' },
    plasma: { title: 'Plasma', text: 'A yellowish liquid: nine tenths water, the rest proteins, salt, sugar and messengers.' },
    packed: { title: 'Red cells', text: 'They are the heaviest part and sink to the bottom.' },
  },
  anchors: ['rim', 'pool', 'bag', 'clot', 'white', 'coat', 'dot'],
  chart: { height: 146, label: 'Bleeding, plug and net over the minutes, the table of blood groups, or oxygen against thickness' },

  build(s) {
    const { p } = s, scenes = { cut: cut(s), groups: groups(s), tube: tube(s) };
    s.ground(-0.02);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, donor() { scenes.groups.start(); }, rec() { scenes.groups.start(); } },
      act: {
        cut() { s.set('mode', 'cut'); s.set('minute', 0); scenes.cut.play(); }, give() { s.set('mode', 'groups'); scenes.groups.start(); },
        reset() { for (const [k, v] of Object.entries({ minute: 1, plate: 100, factor: true, donor: 'O', rec: 'A', spun: true, share: 45 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.1), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. a cut ----------

function cut(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(52), VY = 1.25, R = 0.95, SKIN = 3.75, half = (y) => lerp(0.42, 0.85, clamp((y - VY - R * 0.9) / (SKIN - VY - R * 0.9), 0, 1));
  take(s.box(9.4, 0.18, 3, 'darkwood', { at: [0, 0.07, -0.2] }));
  // Tissue left and right of the wound, sliced open in front, with the skin on top and the vessel running through.
  const slab = (pts, depth, z, name, look) => take(s.extrude(pts, depth, name, { at: [0, 0, z], rough: 0.65, ...look })), wavy = (x) => SKIN - 0.42 + 0.07 * Math.sin(x * 7);
  for (const k of [-1, 1]) { const X = (x) => k * x, inner = Array.from({ length: 9 }, (_, i) => { const y = lerp(VY + R + 0.12, SKIN - 0.4, i / 8); return [X(half(y) + 0.04 * Math.sin(y * 9 + k)), y]; }), line = Array.from({ length: 20 }, (_, i) => lerp(half(SKIN), 4.4, i / 19)); slab([...inner, ...line.map((x) => [X(x), wavy(x)]), [X(4.4), VY + R + 0.12]], 1.9, -0.65, '#e6aa99'); slab([...line.map((x) => [X(x), wavy(x)]), [X(4.4), SKIN], [X(half(SKIN) + 0.02), SKIN + 0.04]], 1.92, -0.65, 'skin'); slab([[X(half(SKIN) + 0.02), SKIN + 0.05], [X(4.42), SKIN + 0.01], [X(4.42), SKIN + 0.09], [X(half(SKIN) + 0.06), SKIN + 0.13]], 1.94, -0.65, '#efd2b8'); }
  slab([[-4.4, 0.16], [4.4, 0.16], [4.4, VY - R - 0.05], [-4.4, VY - R - 0.05]], 1.9, -0.65, '#e6aa99'); take(s.box(8.8, SKIN - 0.2, 0.1, '#c98473', { at: [0, SKIN / 2 + 0.05, -1.62] }));
  // Blood that fills the wound behind the plug.
  slab([[-0.4, VY + R - 0.1], [0.4, VY + R - 0.1], [half(SKIN) + 0.03, SKIN + 0.02], [-half(SKIN) - 0.03, SKIN + 0.02]], 0.75, -1.05, '#7d1a1a', { rough: 0.2 });
  // The vessel: back half of a tube with a hole on top, a muscle coat and a lining of flat cells.
  const shell = (r, name, gap, look) => { const n = s.low ? 60 : 140, m = 20, pos = [], idx = []; for (let i = 0; i <= n; i++) { const x = -4.4 + (i / n) * 8.8; for (let j = 0; j <= m; j++) { const a = -0.02 + (j / m) * (Math.PI + 0.04), q = [Math.cos(a) * r, -Math.sin(a) * r]; pos.push(x, VY + q[0], q[1]); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = -4.4 + ((i + 0.5) / n) * 8.8, a = (j / m) * Math.PI; if (Math.hypot(x / gap, a / 0.62) < 1) continue; const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return take(s.mesh(g, name, { side: 'double', rough: 0.45, ...look })); }; shell(R + 0.12, '#b4564d', 0.46); shell(R, '#e8b1a0', 0.42);
  for (const y of [VY + R + 0.06, VY - R - 0.06]) for (const [a, b] of y > VY ? [[-4.4, -0.46], [0.46, 4.4]] : [[-4.4, 4.4]]) take(s.box(b - a, 0.13, 0.06, '#c4665b', { at: [(a + b) / 2, y, 0.0], r: 0.02 }));
  const lining = take(s.many('ball', 26, '#d98f80', { r: 0.1 })), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(); for (let i = 0; i < 26; i++) { const x = -4.2 + i * 0.336; if (Math.abs(x) < 0.55) lining.hide(i); else lining.turn(i, x, VY + R - 0.03, 0.0, [1.5, 0.4, 0.8], q0.identity()); } lining.done();
  // Fibres of the torn tissue: this is what the platelets recognise.
  for (let i = 0; i < 14; i++) { const k = i % 2 ? 1 : -1, y = lerp(VY + R + 0.15, SKIN - 0.6, (i / 14)), x = half(y); take(s.tube([[k * (x + 0.5), y - 0.05, -0.1 - (i % 3) * 0.25], [k * (x + 0.1), y + 0.03, 0.05 - (i % 3) * 0.25], [k * (x - 0.16), y - 0.04, 0.06 - (i % 3) * 0.25]], 0.018, '#f6e3d2', { seg: 8 })); }
  // Red cells, platelets, white cells in the stream.
  const NR = 88, NP = 46, reds = take(s.many(bloodCell(s, { r: 0.21 }).geometry, NR + 44, 'blood')), loose = take(s.many(s.ball(0.062, 'white').geometry, NP, '#e7c9e8')), stream = (n) => Array.from({ length: n }, () => ({ x: rand.range(-4.4, 4.4), a: rand() * 6.283, r: Math.sqrt(rand()) * 0.78, f: rand() * 6, out: 0, t: 0 })), RC = stream(NR), PC = stream(NP), whites = [take(s.blob(0.33, '#efe6ef', { bump: 0.16, seed: 4 })), take(s.blob(0.31, '#efe6ef', { bump: 0.18, seed: 9 }))]; whites.forEach((w, i) => { w.add(s.sculpt([{ limb: [[-0.13, -0.11, 0.23], [-0.05, 0.03, 0.27]], r: [0.1, 0.07] }, { limb: [[-0.05, 0.03, 0.27], [0.1, 0.1, 0.24]], r: [0.07, 0.11] }, { ball: [0.12, -0.02, 0.26], r: 0.085 }], '#7d5a9c', { cell: 0.03, melt: 0.05 })); w.userData.x = i * 4.4; });
  // Places in the plug, filled from the torn edges towards the middle. Active platelets are spiky and stick.
  const spike = s.sculpt([{ ball: [0, 0, 0], r: 0.078 }, ...[[1, 0.3, 0.2], [-0.8, 0.7, 0], [0.2, -1, 0.3], [-0.6, -0.6, -0.4], [0.3, 0.9, -0.5], [0.5, -0.4, 0.9]].map(([x, y, z]) => ({ limb: [[0, 0, 0], [x * 0.145, y * 0.145, z * 0.145]], r: [0.045, 0.012] }))], 'white', { cell: 0.018, melt: 0.03 }).geometry, SITES = []; while (SITES.length < 230) { const y = rand.range(VY + R - 0.16, VY + R + 0.98), x = rand.range(-1, 1) * (half(y) - 0.05), z = rand.range(-0.55, 0.22); SITES.push({ x, y, z, rank: (1 - Math.abs(x) / half(y)) * 0.75 + smooth(y, VY + R + 0.1, VY + R + 1.0) * 0.25 + rand.range(0, 0.12), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), k: 0, from: [rand.range(-1.4, 0), VY + rand.range(0, 0.7), rand.range(-0.4, 0.3)] }); } SITES.sort((a, b) => a.rank - b.rank); const plugM = take(s.many(spike, 230, '#cfa3d6', { rough: 0.45 }));
  const TH = 130, thread = take(s.many(new THREE.CylinderGeometry(0.0125, 0.0125, 1, 5), TH, '#f0dfa0', { rough: 0.6 })), TT = Array.from({ length: TH }, () => { const y = rand.range(VY + R - 0.2, VY + R + 1.15), w = half(y); return { y, x: rand.range(-0.5, 0.5) * w, z: rand.range(-0.5, 0.36), l: rand.range(0.5, 1.15), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand.range(-0.5, 0.5), 0, 1.57 + rand.gauss() * 0.6)), r: rand() }; }), caught = Array.from({ length: 44 }, () => { const y = rand.range(VY + R - 0.05, VY + R + 1.2); return { x: rand.range(-0.85, 0.85) * half(y), y, z: rand.range(-0.5, 0.15), r: rand(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, 0)) }; });
  const poolM = take(s.ball(1, '#8f1f1f', { rough: 0.12, seg: 48 })), dripM = take(s.ball(1, '#8f1f1f', { rough: 0.12 }));
  s.label('skin', () => root.visible && [-4.45, SKIN - 0.1, 0.3], { side: 'left', plain: true }); s.label('blood vessel', () => root.visible && [-4.45, VY, 0.3], { side: 'left', plain: true });
  let now = wound(1, 1, true), key = '', playing = false, clock = 0, seePlate = null; s.anchor('platelet', () => root.visible && seePlate); s.anchor('fibrin', () => root.visible && now.net > 0.08 && [0.22, VY + R + 0.55, 0.38]); s.anchor('stream', () => root.visible && [-2.3, VY + 0.1, 0.4]); s.anchor('rim', () => root.visible && [0.5, VY + R + 0.25, 0.25]); s.anchor('pool', () => root.visible && [0.55, SKIN + 0.2, 0.4]);
  let curves = null, curveKey = '';
  return {
    root, play() { playing = true; }, start() { playing = false; },
    update(dt, t) {
      if (playing) { s.set('minute', Math.min(12, p.minute + dt * 0.42)); if (p.minute >= 12) playing = false; } const k = `${p.minute.toFixed(2)}|${p.plate}|${p.factor}`; if (k !== key) { key = k; now = wound(p.minute, p.plate / 100, p.factor); }
      const fast = 1.25, leak = now.leak * smooth(p.minute, 0, 0.1); RC.forEach((c, i) => { if (!c.out) { c.x += dt * fast * (1.25 - c.r * c.r); if (c.x > 4.5) c.x -= 9; const y = VY + Math.cos(c.a) * c.r; if (Math.abs(c.x) < 0.3 && y > VY - 0.2 && rand() < dt * 5 * leak) { c.out = 1; c.t = 0; c.y0 = y; c.x0 = c.x; } reds.turn(i, c.x, y, -Math.abs(Math.sin(c.a)) * c.r + 0.05, 1, q0.setFromEuler(e0.set(1.1 + 0.5 * Math.sin(t + c.f), c.f, t * 0.6 + c.f))); } else { c.t += dt * 0.75 * (0.35 + 0.65 * leak); const u = c.t, y = lerp(c.y0, SKIN + 0.16, Math.min(1, u)), over = Math.max(0, u - 1); if (u > 1.6) { c.out = 0; c.x = -4.5; reds.hide(i); return; } reds.turn(i, c.x0 * (1 - Math.min(1, u)) + (c.f - 3) * 0.12 * Math.min(1, u) + Math.sign(c.f - 3) * over * 0.9, y - over * 0.05, 0.12 - 0.25 * (c.f / 6) + over * 0.3, 1 - smooth(u, 1.35, 1.6), q0.setFromEuler(e0.set(t * 2 + c.f, c.f, t))); } });
      const few = p.plate / 100; PC.forEach((c, i) => { c.x += dt * fast * 0.95; if (c.x > 4.5) c.x -= 9; if (i / NP > few / 1.5) { loose.hide(i); return; } const r = 0.55 + 0.3 * (c.r / 0.78); loose.turn(i, c.x, VY + Math.cos(c.a) * r, -Math.abs(Math.sin(c.a)) * r + 0.1, [1.2, 0.55, 1.2], q0.setFromEuler(e0.set(t + c.f, 0, c.f))); }); loose.done();
      const n = now.plug * 230 * (p.minute > 0.02 ? 1 : 0); seePlate = null; SITES.forEach((q, i) => { const want = i < n ? 1 : 0; q.k += clamp(want - q.k, -dt * 1.6, dt * 1.3); if (q.k <= 0.01) { plugM.hide(i); return; } const u = smooth(q.k, 0, 1), wob = (1 - now.net) * 0.02 * Math.sin(t * 5 + i); plugM.turn(i, lerp(q.from[0], q.x, u) + wob, lerp(q.from[1], q.y, u), lerp(q.from[2], q.z, u), 0.7 + 0.4 * u, q.q); if (!seePlate && q.z > 0.05 && q.k > 0.95 && Math.abs(q.x) > 0.12) seePlate = [q.x, q.y, q.z + 0.08]; }); plugM.done(); seePlate ??= [-1.0, VY + 0.6, 0.25];
      TT.forEach((q, i) => { const g = clamp((now.net - q.r * 0.8) * 5, 0, 1); if (g <= 0) thread.hide(i); else thread.turn(i, q.x, q.y, q.z, [1, q.l * g, 1], q.q); }); thread.done(); caught.forEach((q, i) => { const g = clamp((now.net - 0.12 - q.r * 0.75) * 6, 0, 1); if (g <= 0) reds.hide(NR + i); else reds.turn(NR + i, q.x, q.y, q.z, 0.95 * g, q.q); }); reds.done();
      whites.forEach((w) => { w.userData.x += dt * fast * 0.55; if (w.userData.x > 4.6) w.userData.x -= 9.2; w.position.set(w.userData.x, VY - 0.52 + 0.05 * Math.sin(t + w.id), -0.1); w.rotation.z = -t * 0.5; });
      const V = Math.cbrt(now.lost); poolM.visible = now.lost > 0.02; poolM.scale.set(0.42 + 0.62 * V, 0.07 + 0.13 * V * (0.5 + 0.5 * leak) + 0.05 * now.net, 0.4 + 0.35 * V); poolM.position.set(0, SKIN + 0.07, -0.15); dripM.visible = leak > 0.25 && now.lost > 0.6; const du = (t * 0.45) % 1; dripM.scale.set(0.09, 0.11, 0.09); dripM.position.set(0.75 + 0.85 * V * 0.6 + du * 0.9, SKIN + 0.12 - du * 0.03, 0.2);
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', p.minute < 0.05 ? 'The moment of the cut' : `${fmt(p.minute, 1)} minutes after the cut`); s.read('b', `Bleeding ${fmt(leak * 100)} % of the start, ${fmt(now.lost, 1)} ml lost`); s.read('c', `Plug ${fmt(now.plug * 100)} %, net of fibrin ${fmt(now.net * 100)} %`); s.read('d', leak < 0.03 ? 'Closed. The net will dry to a scab' : p.plate < 20 ? 'Hardly any platelets: no plug' : !p.factor && p.minute > 4 ? 'The plug is loose and keeps leaking' : now.plug > 0.6 ? 'Plugged, but still soft' : p.minute < 0.05 ? 'Press “Cut again”' : 'Platelets gather at the torn edge');
    },
    chart(ctx, w, h, c) {
      const k = `${p.plate}|${p.factor}`; if (k !== curveKey) { curveKey = k; curves = Array.from({ length: 49 }, (_, i) => [i / 4, wound(i / 4, p.plate / 100, p.factor)]); } const m = plot(ctx, { x: 58, y: 12, w: w - 74, h: h - 38, series: [{ data: curves.map(([a, q]) => [a, q.plug * 100]), color: c.biology, width: 2 }, { data: curves.map(([a, q]) => [a, q.net * 100]), color: c.warn, width: 2 }, { data: curves.map(([a, q]) => [a, q.leak * 100]), color: c.hot, width: 2.6 }], xmin: 0, xmax: 12, ymin: 0, ymax: 105, c, grid: 2 }); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(m.mx(p.minute), m.my(0)); ctx.lineTo(m.mx(p.minute), m.my(103)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.minute), m.my(now.leak * 100), 5, 0, 7); ctx.fill();
      label(ctx, '100 %', 52, m.my(100) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); const X = Math.min(w * 0.62, w - 158); label(ctx, 'bleeding', X, m.my(52), { color: c.hot, size: 12 }); label(ctx, 'plug', X + 66, m.my(52), { color: c.biology, size: 12 }); label(ctx, 'fibrin', X + 104, m.my(52), { color: c.warn, size: 12 }); label(ctx, 'minutes, 0 to 12', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. blood groups ----------

function groups(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(71), C = [2.3, 2.85, 0], R = 2.35;
  // A drip stand with a bag, and the arm of the patient on a table.
  take(table(s, { w: 4.3, d: 2.7, h: 0.16, legs: 1.0 }), -2.95, 1.16, 0.2); take(s.cyl(0.05, 6, 'steel', { at: [-4.75, 3, -0.6] })); take(s.cyl(0.55, 0.1, 'iron', { at: [-4.75, 0.05, -0.6] })); take(s.tube([[-4.75, 5.95, -0.6], [-4.4, 6.12, -0.5], [-3.95, 6.0, -0.4], [-3.95, 5.82, -0.38]], 0.04, 'steel'));
  const bag = take(s.group(), -3.95, 4.95, -0.35), skin = s.box(1.35, 1.75, 0.4, '#c23a35', { r: 0.18, opacity: 0.93, rough: 0.2 }); bag.add(skin, s.box(0.95, 0.72, 0.03, 'white', { at: [0, 0.05, 0.205], r: 0.01 }), s.box(0.5, 0.12, 0.1, '#d9d4ca', { at: [0, 0.9, 0] }), s.cyl(0.07, 0.3, '#d9d4ca', { at: [0, -0.98, 0] })); const tag = s.label('', () => root.visible && [-3.95, 5.02, 0], { side: 'center' }); const pipe = [[-3.95, 3.85, -0.35], [-3.98, 3.2, -0.1], [-3.55, 2.2, 0.6], [-2.95, 1.62, 0.72], [-2.7, 1.52, 0.6]]; take(s.tube(pipe, 0.05, '#c23a35', { opacity: 0.85 })); const flow = new THREE.CatmullRomCurve3(pipe.map((q) => new THREE.Vector3(...q)));
  const arm = take(s.group(), -3.6, 1.36, 0.25); arm.add(s.loft([{ at: [-1.5, 0.08, 0], r: [0.36, 0.33] }, { at: [-0.6, 0.08, 0], r: [0.35, 0.31] }, { at: [0.5, 0.05, 0], r: [0.27, 0.23] }, { at: [1.35, 0.02, 0], r: [0.21, 0.16] }], 'skin', { steps: 8 })); const palm = hand(s, { size: 1.55 }); palm.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'YXZ'); palm.position.set(1.75, 0.03, 0); palm.curl(0.22); arm.add(palm); take(s.box(0.42, 0.02, 0.5, 'white', { at: [-2.95, 1.7, 0.42], rot: [0.5, 0, 0], r: 0 }));
  take(s.disc(R, '#f3dfc2', { at: [C[0], C[1], -1.0], rot: [0, 0, 0], rough: 0.95 })); take(s.lathe([[R - 0.02, -1.02], [R + 0.02, -1.04], [R + 0.02, 0], [R - 0.03, 0.02]], 'bone', { rot: [Math.PI / 2, 0, 0], at: C, seg: 80 })); take(s.ring(R + 0.03, 0.08, 'iron', { at: C })); take(s.cyl(0.08, 0.5, 'iron', { at: [C[0], 0.28, 0] })); take(s.cyl(0.8, 0.12, 'iron', { at: [C[0], 0.06, 0] })); const link = s.rope(1, 'iron', { r: 0.02 }); take(link.bodies.mesh); take(link.joints.mesh); link.set([[-2.7, 1.55, 0.6], [C[0] - R * 0.86, C[1] - R * 0.53, 0]]);
  // Cells: darker ones belong to the patient, brighter ones come from the bag. Marks sit round the rim.
  const N = 24, M = 7, cellR = 0.36, reds = take(s.many(bloodCell(s, { r: cellR }).geometry, N, 'blood', { rough: 0.35 })), markA = take(s.many(new THREE.ConeGeometry(0.062, 0.13, 3), N * M, 'orange', { cast: false })), markB = take(s.many(new THREE.BoxGeometry(0.095, 0.095, 0.095), N * M, 'blue', { cast: false })), Q = Array.from({ length: N }, (_, i) => ({ mine: i % 2 === 0, x: 0, y: 0, vx: 0, vy: 0, z: rand.range(-0.55, -0.1), a: rand() * 6, w: rand.range(-0.4, 0.4), tilt: rand.range(-0.35, 0.35), burst: 0 }));
  const yg = s.sculpt([{ limb: [[0, -0.17, 0], [0, 0, 0]], r: 0.034 }, { limb: [[0, 0, 0], [-0.125, 0.13, 0]], r: 0.03 }, { limb: [[0, 0, 0], [0.125, 0.13, 0]], r: 0.03 }], 'white', { cell: 0.014, melt: 0.02 }).geometry, tip = new THREE.SphereGeometry(0.046, 10, 8), NY = 34, Y = { A: take(s.many(yg, NY, '#8f8a82')), B: take(s.many(yg, NY, '#8f8a82')) }, T = { A: take(s.many(tip, NY * 2, 'orange', { cast: false })), B: take(s.many(tip, NY * 2, 'blue', { cast: false })) }, F = { A: [], B: [] }; for (const k of ['A', 'B']) for (let i = 0; i < NY; i++) { const a = rand() * 6.283, r = Math.sqrt(rand()) * (R - 0.4); F[k].push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: rand.range(-0.2, 0.15), a: rand() * 6.28, f: rand() * 6, hold: null }); }
  const haze = take(s.many('ball', 80, '#c23a35', { r: 0.045, cast: false })), HZ = Array.from({ length: 80 }, () => [rand() * 6.28, rand(), rand() * 6]); let time = 0, clock = 0, c0 = { A: false, B: false }, bad = false, clumped = 0, antiAt = null; const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), drops = take(s.many('ball', 9, '#a8231f', { r: 0.075, cast: false }));
  s.label('antibodies of the patient', () => root.visible && (!marks(p.rec).A || !marks(p.rec).B) && [C[0] + 1.35, C[1] + 2.1, 0], { side: 'top', plain: true }); s.anchor('badge', () => { const c = Q.find((q) => !q.mine && q.burst < 0.2 && marks(p.donor).A + marks(p.donor).B > 0) || Q.find((q) => q.mine && marks(p.rec).A + marks(p.rec).B > 0) || Q[1]; return root.visible && [C[0] + c.x + 0.24, C[1] + c.y + 0.24, c.z + 0.15]; }); s.anchor('antibody', () => root.visible && antiAt); s.anchor('bag', () => root.visible && [-3.5, 4.55, 0]); s.anchor('clot', () => root.visible && [C[0] + Q[1].x, C[1] + Q[1].y, Q[1].z + 0.15]);
  return {
    root, start() { time = 0; clumped = 0; Q.forEach((q, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / N) * (R - 0.5); q.x = Math.cos(a) * r; q.y = Math.sin(a) * r; q.vx = rand.gauss() * 0.15; q.vy = rand.gauss() * 0.15; q.burst = 0; }); for (const k of ['A', 'B']) F[k].forEach((f) => { f.hold = null; }); c0 = clash(p.donor, p.rec); bad = c0.A || c0.B; },
    update(dt, t) {
      time += dt; tag.set(`group ${p.donor}`); const pull = bad ? smooth(time, 1.5, 6) : 0; const D = marks(p.donor), P2 = marks(p.rec); clumped = pull;
      // Donor cells with a foreign mark are tied to each other; all cells push each other apart when they overlap.
      for (const q of Q) { q.vx += rand.gauss() * dt * 1.1; q.vy += rand.gauss() * dt * 1.1; q.vx *= 1 - dt * 1.4; q.vy *= 1 - dt * 1.4; } for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = Q[i], b = Q[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = !a.mine && !b.mine && bad ? lerp(0.74, 0.58, pull) : 0.7; if (d < min) { const f = (min - d) * dt * 9; a.vx -= (dx / d) * f; a.vy -= (dy / d) * f; b.vx += (dx / d) * f; b.vy += (dy / d) * f; } else if (bad && !a.mine && !b.mine && d < 2.6) { const f = pull * dt * 0.75 * (d - min); a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f; } }
      let am = 0, burst = 0; Q.forEach((q, i) => { q.x += q.vx * dt; q.y += q.vy * dt; const L = Math.hypot(q.x, q.y); if (L > R - 0.42) { q.x *= (R - 0.42) / L; q.y *= (R - 0.42) / L; q.vx -= (q.x / L) * dt * 2; q.vy -= (q.y / L) * dt * 2; } q.a += q.w * dt * (1 - pull * (q.mine ? 0 : 0.9)); if (bad && !q.mine && time > 8 + i * 0.55) q.burst = Math.min(1, q.burst + dt * 0.6); burst += q.burst; const k = 1 - 0.25 * q.burst; reds.turn(i, C[0] + q.x, C[1] + q.y, q.z, [k, k * (1 - 0.4 * q.burst), k], q0.setFromEuler(e0.set(1.35 + q.tilt, q.a * 0.2, q.a))); reds.tint(i, q.burst > 0.1 ? '#e9c9bd' : q.mine ? '#9f2f2b' : '#dd4a3d'); const g = q.mine ? P2 : D; for (let j = 0; j < M; j++, am++) { const a = q.a + (j / M) * 6.283, x = C[0] + q.x + Math.cos(a) * cellR * k, y = C[1] + q.y + Math.sin(a) * cellR * k, both = g.A && g.B, showA = g.A && (!both || j % 2 === 0), showB = g.B && (!both || j % 2 === 1); if (showA) markA.turn(am, x, y, q.z + 0.06, 1, q0.setFromEuler(e0.set(0, 0, a - 1.571))); else markA.hide(am); if (showB) markB.turn(am, x, y, q.z + 0.06, 1, q0.setFromEuler(e0.set(0, 0, a))); else markB.hide(am); } }); reds.done(); markA.done(); markB.done();
      antiAt = null; for (const k of ['A', 'B']) { const have = !P2[k], hits = c0[k]; F[k].forEach((f, i) => { if (!have) { Y[k].hide(i); T[k].hide(i * 2); T[k].hide(i * 2 + 1); return; } let { x, y, a } = f; if (hits && i < 24) { const p1 = Q[1 + 2 * (i % 12)], b = Q[1 + 2 * ((i * 5 + 3) % 12)]; let near = b, best = 9; for (const o of Q) if (!o.mine && o !== p1) { const d = Math.hypot(o.x - p1.x, o.y - p1.y); const w = d + ((i * 7 + Q.indexOf(o)) % 5) * 0.12; if (w < best) { best = w; near = o; } } const tx = (p1.x + near.x) / 2, ty = (p1.y + near.y) / 2, g = smooth(time, 0.8 + i * 0.09, 2.6 + i * 0.12), ang = Math.atan2(near.y - p1.y, near.x - p1.x); x = lerp(x, tx - Math.sin(ang) * -0.05, g); y = lerp(y, ty + Math.cos(ang) * -0.05, g); a = lerp(a, ang, g); if (g < 1) { f.x += 0.12 * Math.cos(f.f + t) * dt; f.y += 0.12 * Math.sin(f.f + t * 0.8) * dt; } } else { f.x += 0.25 * Math.cos(f.f + t * 0.6) * dt; f.y += 0.25 * Math.sin(f.f * 2 + t * 0.5) * dt; f.a += dt * 0.4 * Math.sin(f.f); const L = Math.hypot(f.x, f.y); if (L > R - 0.35) { f.x *= (R - 0.35) / L; f.y *= (R - 0.35) / L; } a = f.a; } const X = C[0] + x, Yy = C[1] + y, z = 0.12 + f.z * 0.5; Y[k].turn(i, X, Yy, z, 1, q0.setFromEuler(e0.set(0, 0, a))); for (const e of [-1, 1]) { v.set(e * 0.135, 0.142, 0).applyQuaternion(q0); T[k].at(i * 2 + (e > 0 ? 1 : 0), X + v.x, Yy + v.y, z + v.z); } if (!antiAt && Math.hypot(x, y) < R - 0.6) antiAt = [X, Yy, z + 0.06]; }); Y[k].done(); T[k].done(); }
      const leaks = Math.round(burst * 7); HZ.forEach(([a, r, f], i) => { if (i >= leaks) { haze.hide(i); return; } const c = Q[1 + 2 * (i % 12)], u = (t * 0.12 + r) % 1; haze.at(i, clamp(C[0] + c.x + Math.cos(a) * (0.2 + u), C[0] - 2, C[0] + 2), C[1] + clamp(c.y + Math.sin(a) * (0.2 + u), -1.7, 1.7), 0.05 + 0.05 * Math.sin(f), 1 - u * 0.6); }); haze.done(); for (let i = 0; i < 9; i++) { flow.getPointAt((t * 0.16 + i / 9) % 1, v2); drops.at(i, v2.x, v2.y, v2.z + 0.02); } drops.done();
      if ((clock += dt) < 0.12) return; clock = 0; const an = [!P2.A && 'against A', !P2.B && 'against B'].filter(Boolean); s.read('a', `Group ${p.donor} runs into a patient of group ${p.rec}`); s.read('b', `Marks on the donor’s cells: ${[D.A && 'A', D.B && 'B'].filter(Boolean).join(' and ') || 'none'}`); s.read('c', `Antibodies of the patient: ${an.join(' and ') || 'none'}`); s.read('d', bad ? (burst > 1 ? 'Cells clump and burst: this can kill within hours' : 'The antibodies grab the foreign cells') : 'Compatible: the cells mix freely');
    },
    chart(ctx, w, h, c) { // who can give to whom
      const X0 = Math.min(190, w * 0.36), cw = Math.min(92, (w - X0 - 20) / 4), Y0 = 30, rh = (h - Y0 - 8) / 4; label(ctx, 'patient', X0 - 14, 16, { color: c.muted, size: 11, align: 'right' }); GROUPS.forEach((r, i) => label(ctx, r, X0 + (i + 0.5) * cw, 17, { color: r === p.rec ? c.ink : c.muted, size: 13, align: 'center' })); GROUPS.forEach((d, j) => { const y = Y0 + j * rh; label(ctx, `bag ${d}`, X0 - 14, y + rh * 0.62, { color: d === p.donor ? c.ink : c.muted, size: 12, align: 'right' }); GROUPS.forEach((r, i) => { const q = clash(d, r), ko = q.A || q.B, on = d === p.donor && r === p.rec, x = X0 + i * cw; ctx.globalAlpha = on ? 1 : 0.32; ctx.fillStyle = ko ? c.bad : c.good; ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4); ctx.globalAlpha = 1; label(ctx, ko ? 'clumps' : 'fine', x + cw / 2, y + rh * 0.64, { color: on ? c.paper : c.ink, size: 11, align: 'center' }); if (on) { ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, cw - 4, rh - 4); } }); });
    },
  };
}

// ---------- 3. what blood is made of ----------

function tube(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(90), TX = -2.6, R0 = 0.62, H = 4.2, Y0 = 0.55, C = [1.95, 2.6, 0], R = 2.15;
  // A tube with ten millilitres in a wooden stand.
  take(s.box(3.1, 0.24, 1.9, 'wood', { at: [TX, 0.12, 0] })); for (const x of [-1.25, 1.25]) take(s.box(0.2, 3.2, 1.2, 'wood', { at: [TX + x, 1.75, 0] })); { const top = new THREE.Shape(); top.absellipse(0, 0, 1.35, 0.95, 0, Math.PI * 2); top.holes.push(new THREE.Path().absarc(0, 0, R0 + 0.08, 0, Math.PI * 2, true)); const g = new THREE.ExtrudeGeometry(top, { depth: 0.2, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); take(s.mesh(g, 'wood', { at: [TX, 3.2, 0] })); }
  const round = (r, y0, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (i / n) * (Math.PI / 2); return [Math.max(0.001, Math.cos(a) * r), y0 + r + Math.sin(a) * r]; }); take(s.lathe([...round(R0 + 0.05, Y0 - 0.05), [R0 + 0.05, Y0 + H + 0.5], [R0 + 0.12, Y0 + H + 0.56], [R0 + 0.02, Y0 + H + 0.58]], 'glass', { opacity: 0.22, seg: 60, cast: false })); take(s.cyl(R0 + 0.1, 0.34, '#8a5bb0', { at: [TX, Y0 + H + 0.62, 0] })); root.children.at(-2).position.x = TX;
  const col = (name, look) => take(s.cyl(R0 - 0.01, 1, name, { r: 0, rough: 0.25, ...look })), plasma = col('#ecc968', { opacity: 0.82 }), buffy = col('#f1e4d8', {}), redC = col('#8e1c1c', {}), foot = take(s.lathe(round(R0 - 0.01, Y0), '#8e1c1c', { rough: 0.25, seg: 48 }), TX, 0, 0); for (const m of [redC, foot]) m.material = m.material.clone();
  s.label('plasma', () => root.visible && settled > 0.6 && [TX - R0, plasma.position.y, 0.2], { side: 'left', plain: true }); s.label('white cells and platelets', () => root.visible && settled > 0.6 && [TX + R0 + 0.05, buffy.position.y, 0.3], { side: 'right', plain: true }); s.label('red cells', () => root.visible && settled > 0.6 && [TX - R0, redC.position.y, 0.2], { side: 'left', plain: true });
  take(s.disc(R, '#f5e2b4', { at: [C[0], C[1], -1.1], rot: [0, 0, 0], rough: 0.9 })); take(s.lathe([[R - 0.02, -1.12], [R + 0.02, -1.14], [R + 0.02, 0], [R - 0.03, 0.02]], 'bone', { rot: [Math.PI / 2, 0, 0], at: C, seg: 80 })); take(s.ring(R + 0.03, 0.08, 'iron', { at: C })); take(s.cyl(0.08, 0.5, 'iron', { at: [C[0], 0.3, 0] })); take(s.cyl(0.8, 0.12, 'iron', { at: [C[0], 0.06, 0] }));
  const N = 170, reds = take(s.many(bloodCell(s, { r: 0.23 }).geometry, N, 'blood')), plate = take(s.many(s.ball(0.055, 'white').geometry, 12, '#cfa3d6')), D = []; for (let i = 0; i < N + 12; i++) { const a = i * 2.39996, r = Math.sqrt((((i * 0.7548) % 1) + 0.001)) * (R - 0.3); D.push([Math.cos(a) * r, Math.sin(a) * r, -0.85 + ((i * 0.5698) % 1) * 0.9, rand() * 6, rand.range(0.7, 1.2)]); } const white = take(s.blob(0.42, '#efe8f0', { bump: 0.13, seed: 6, seg: 5 }), C[0] + 0.5, C[1] + 0.45, 0.05); white.add(s.sculpt([{ limb: [[-0.17, -0.14, 0.29], [-0.06, 0.04, 0.34]], r: [0.13, 0.09] }, { limb: [[-0.06, 0.04, 0.34], [0.13, 0.13, 0.3]], r: [0.09, 0.14] }, { ball: [0.16, -0.03, 0.32], r: 0.11 }], '#7d5a9c', { cell: 0.035, melt: 0.07 }));
  s.anchor('plasma', () => root.visible && [TX + 0.15, plasma.position.y + 0.3, R0]); s.anchor('coat', () => root.visible && settled > 0.6 && [TX + 0.3, buffy.position.y, R0 - 0.08]); s.anchor('packed', () => root.visible && [TX + 0.2, redC.position.y * 0.85, R0]); s.anchor('white', () => root.visible && [C[0] + 0.62, C[1] + 0.62, 0.4]); s.anchor('dot', () => root.visible && [C[0] - 0.6, C[1] - 0.5, 0.15]);
  let settled = 1, clock = 0; const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), CLEAR = s.tone('#ecc968'), mixed = s.tone('#a3201f'), DARK = s.tone('#a01418'), mix = new THREE.Color();
  return {
    root, start() { settled = p.spun ? 1 : 0; },
    update(dt, t) {
      settled += clamp((p.spun ? 1 : 0) - settled, -dt * 1.2, dt * 0.4); const h = p.share / 100, base = Y0 + R0 - 0.02, body = H - R0, red = lerp(body, Math.max(0.05, h * H - R0 * 0.67), settled), coat = 0.045 * settled + 0.001, rest = Math.max(0.01, body - red - coat); redC.scale.y = red; redC.position.set(TX, base + red / 2, 0); buffy.scale.y = coat; buffy.position.set(TX, base + red + coat / 2, 0); plasma.scale.y = rest; plasma.position.set(TX, base + red + coat + rest / 2, 0); buffy.visible = plasma.visible = settled > 0.02; mix.lerpColors(CLEAR, mixed, clamp(0.55 + h, 0, 1)); redC.material.color.copy(mix).lerp(DARK, settled); foot.material.color.copy(redC.material.color);
      const slow = 0.5 / thickness(h), n = Math.round(h * 245); for (let i = 0; i < N; i++) { const [x, y, z, f] = D[i]; if (i >= n) { reds.hide(i); continue; } const X = x + 0.1 * Math.sin(t * slow * 1.4 + f), Y = y + 0.1 * Math.cos(t * slow * 1.2 + f * 2); if (Math.hypot(X - 0.5, Y - 0.45) < 0.52 && z > -0.45) { reds.hide(i); continue; } reds.turn(i, C[0] + X, C[1] + Y, z, 1, q0.setFromEuler(e0.set(f + t * slow * 0.8, f * 2, t * slow * 0.5))); } reds.done(); for (let i = 0; i < 12; i++) { const [x, y, , f] = D[N + i]; plate.turn(i, C[0] + x * 0.95, C[1] + y * 0.95, 0.12, [1.3, 0.55, 1.2], q0.setFromEuler(e0.set(f + t * 0.4, 0, f))); } plate.done(); white.rotation.z = t * 0.1; white.scale.setScalar(1 + 0.03 * Math.sin(t));
      if ((clock += dt) < 0.12) return; clock = 0; const o2 = h * 340 * 1.34 * 0.97; s.read('a', settled > 0.9 ? 'Settled into three layers' : settled < 0.1 ? 'Mixed, as it flows in you' : 'The heavy cells sink'); s.read('b', `${fmt(h * 11.1, 1)} million red cells in a cubic millimetre`); s.read('c', `A litre carries ${fmt(o2)} ml of oxygen and is ${fmt(thickness(h) * 1.2, 1)} times as thick as water`); s.read('d', h < 0.3 ? 'Too few cells: tired and pale' : h > 0.56 ? 'Too thick: the heart can hardly pump it' : h > 0.36 && h < 0.52 ? 'Healthy adults lie between 36 and 52 %' : 'At the edge of the usual range');
    },
    chart(ctx, w, h, c) {
      const xs = Array.from({ length: 61 }, (_, i) => 10 + i), m = plot(ctx, { x: 58, y: 12, w: w - 74, h: h - 38, series: [{ data: xs.map((x) => [x, (thickness(x / 100) / thickness(0.7)) * 100]), color: c.muted, width: 1.8, dash: [5, 4] }, { data: xs.map((x) => [x, brought(x / 100) * 100]), color: c.hot, width: 2.6 }], xmin: 10, xmax: 70, ymin: 0, ymax: 108, c, grid: 2 }); ctx.globalAlpha = 0.14; ctx.fillStyle = c.good; ctx.fillRect(m.mx(36), m.my(108), m.mx(52) - m.mx(36), m.my(0) - m.my(108)); ctx.globalAlpha = 1; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.share), m.my(brought(p.share / 100) * 100), 5.5, 0, 7); ctx.fill();
      label(ctx, 'most', 52, m.my(100) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'oxygen brought to the body', m.mx(23), m.my(60), { color: c.hot, size: 12 }); label(ctx, 'thickness', m.mx(12), m.my(10), { color: c.muted, size: 12 }); label(ctx, 'healthy', m.mx(44), m.my(8), { color: c.good, size: 11, align: 'center' }); label(ctx, 'share of red cells, 10 to 70 %', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
