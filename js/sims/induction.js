// Induction: a magnet moved through a coil, a power station whose turbine spins a magnet between coils,
// and the two flat coils of a wireless charger. Voltage = −N dΦ/dt in all three.
// Magnet on the axis of a loop: Φ(x) = Φ₀/2 [(x+h)/√((x+h)²+a²) − (x−h)/√((x−h)²+a²)], a = 3 cm, 2h = 10 cm.
import { fmt, clamp } from '../kit.js';
import { barMagnet, bulb, flame, house } from '../sim/props.js';

const H = 0.05, A = 0.03, CM = 0.25, AREA = 4e-4, TAU = Math.PI * 2;
const share = (x) => 0.5 * ((x + H) / Math.hypot(x + H, A) - (x - H) / Math.hypot(x - H, A));

export default {
  id: 'induction',
  label: 'A bar magnet moving in and out of a copper coil, with a voltmeter and a small lamp joined to the coil',
  shadow: 8,
  views: {
    home: { from: [1.5, 4, 9.6], at: [-0.35, 1.8, 0] },
    station: { from: [0.3, 4.4, 12.9], at: [0.8, 1.45, 0] },
    generator: { from: [1.9, 3, 5.4], at: [0.65, 1.65, 0] },
    grid: { from: [4.2, 3.2, 6.8], at: [3.6, 1.2, 0] },
    pad: { from: [2.2, 3.3, 6.6], at: [0.15, 0.75, -0.2] },
    coils: { from: [1, 2.3, 4.5], at: [0, 0.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'push', options: [{ value: 'push', label: 'Magnet and coil', view: 'home' }, { value: 'station', label: 'Power station' }, { value: 'pad', label: 'Wireless charger' }] },
    place: { label: 'Magnet position', min: -14, max: 14, step: 0.5, value: -11, digits: 1, unit: 'cm', hint: '0 is the middle of the coil. You can also drag the magnet.', when: (p) => p.mode === 'push' },
    pace: { label: 'Speed of the magnet', min: 0.1, max: 1, step: 0.05, value: 0.5, digits: 2, unit: 'm/s', when: (p) => p.mode === 'push' },
    turns: { label: 'Turns of wire', min: 50, max: 400, step: 25, value: 200, when: (p) => p.mode === 'push' },
    power: { label: 'Strength of the magnet', min: 0.2, max: 1.2, step: 0.1, value: 1, digits: 1, unit: 'T', when: (p) => p.mode === 'push' },
    drive: { label: 'What turns the wheel', value: 'steam', options: [{ value: 'steam', label: 'Hot steam' }, { value: 'water', label: 'Falling water' }, { value: 'wind', label: 'Wind' }], when: (p) => p.mode === 'station' },
    rpm: { label: 'Turns per minute', min: 0, max: 3600, step: 300, value: 3000, when: (p) => p.mode === 'station' },
    towns: { label: 'Towns switched on', min: 0, max: 4, step: 1, value: 2, when: (p) => p.mode === 'station' },
    kind: { label: 'Current in the pad', value: 'ac', options: [{ value: 'ac', label: 'To and fro' }, { value: 'dc', label: 'Steady' }], when: (p) => p.mode === 'pad' },
    lift: { label: 'Phone above the pad', min: 3, max: 40, step: 1, value: 4, unit: 'mm', when: (p) => p.mode === 'pad' },
    shift: { label: 'Phone off centre', min: 0, max: 40, step: 1, value: 0, unit: 'mm', when: (p) => p.mode === 'pad' },
  },
  actions: { push: { label: 'Push it in and out', primary: true }, stop: 'Stop it inside the coil', flip: 'Flip the magnet' },
  readouts: { a: 'Now', b: 'Numbers', c: 'Result' },
  notes: {
    meter: { title: 'Voltmeter', text: 'The needle stands in the middle at zero. It swings left or right with the direction of the voltage.' },
    turbine: { title: 'Turbine', text: 'A wheel with blades. Whatever streams past pushes it round, and the shaft carries the turning on.' },
    padnote: { title: 'Charging pad', text: 'A flat coil of copper wire lies under the cover. It is joined to the wall socket.' },
  },
  anchors: ['magnet', 'coil', 'rotor', 'stator', 'jet', 'trafo', 'town', 'padcoil', 'phonecoil', 'fieldline', 'battery'],
  chart: { height: 120, label: 'Voltage over time' },

  build(s) {
    const { p } = s, scenes = { push: push(s), station: station(s), pad: pad(s) }; s.ground(0);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); }; const on = {}; for (const [m, keys] of Object.entries({ push: ['turns', 'power', 'pace'], station: ['drive', 'rpm', 'towns'], pad: ['kind', 'lift', 'shift'] })) for (const k of keys) on[k] = redo(m);
    return {
      on: { ...on, mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(true); }, place(v) { if (p.mode === 'push') scenes.push.to(v); } },
      act: { push() { s.set('mode', 'push'); scenes.push.go(); }, stop() { s.set('mode', 'push'); scenes.push.stop(); }, flip() { s.set('mode', 'push'); scenes.push.flip(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A strip chart that remembers the last seconds: .add(dt, values), .draw(…). */
function strip(names, cols, seconds) {
  const N = 240, buf = names.map(() => new Float32Array(N)); let n = 0, wait = 0;
  return {
    clear() { buf.forEach((b) => b.fill(0)); n = 0; },
    add(dt, vals) { wait += dt; while (wait >= seconds / N) { wait -= seconds / N; vals.forEach((v, i) => { buf[i][n % N] = v; }); n++; } },
    draw(ctx, w, h, c, max, unit) {
      const L = 54, R = w - 10, mid = h / 2 + 4, amp = h / 2 - 20; ctx.strokeStyle = c.line ?? c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(R, mid); ctx.stroke(); ctx.fillStyle = c.muted; ctx.font = '12px Inter, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(`+${unit}`, L - 6, mid - amp); ctx.fillText('0', L - 6, mid); ctx.fillText(`−${unit}`, L - 6, mid + amp);
      buf.forEach((b, i) => { ctx.strokeStyle = c[cols[i]] ?? c.ink; ctx.lineWidth = 2.2; ctx.beginPath(); for (let k = 0; k < N; k++) { const y = mid - clamp(b[(n + k) % N] / max, -1.1, 1.1) * amp, x = L + ((R - L) * k) / (N - 1); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; let x = L; names.forEach((nm, i) => { ctx.fillStyle = c[cols[i]] ?? c.ink; ctx.fillText(nm, x, 12); x += ctx.measureText(nm).width + 18; });
    },
  };
}

// ---------- 1. a magnet and a coil (1 unit = 4 cm) ----------

function push(s) {
  const { p, THREE } = s, root = s.add(s.group()), Y = 1.35, NR = 16, mag = s.group(barMagnet(s, { l: 2.5, w: 0.5, h: 0.5 })), rings = s.many(new THREE.TorusGeometry(0.78, 0.04, 10, 56), NR, 'copper'), beads = s.many('ball', NR * 3, 'accent', { r: 0.075, cast: false }), log = strip(['Voltage of the coil'], ['accent'], 8); root.add(mag, rings.mesh, beads.mesh, s.box(2.2, 0.14, 1.5, 'wood', { at: [0, 0.07, 0] }), ...[-0.95, 0.95].map((x) => s.box(0.12, 0.5, 1.1, 'wood', { at: [x, 0.35, 0] })), s.box(9.6, 0.05, 0.12, 'stone', { at: [0, 0.03, 0.95] })); mag.position.y = Y;
  for (let i = 0; i < 10; i++) { const a = (i % 5) * (TAU / 5) + (i > 4 ? TAU / 10 : 0), th = i > 4 ? 2.3 : 1.55, pts = [], q = [1.1, 0]; let x = q[0] + 0.28 * Math.cos(th), y = 0.28 * Math.sin(th); for (let k = 0; k < 320; k++) { if (k % 8 === 0) pts.push([x, y * Math.cos(a), y * Math.sin(a)]); const r1 = Math.hypot(x - 1.1, y) ** 3, r2 = Math.hypot(x + 1.1, y) ** 3; let ex = (x - 1.1) / r1 - (x + 1.1) / r2, ey = y / r1 - y / r2; const l = Math.hypot(ex, ey); x += (ex / l) * 0.035; y += (ey / l) * 0.035; if (Math.hypot(x + 1.1, y) < 0.28) break; } const r = s.rope(40, 'stone', { r: 0.013, cast: false }); r.set(pts.slice(0, 41)); mag.add(r.bodies.mesh, r.joints.mesh); }
  const meter = s.group(s.box(1.7, 1.25, 0.3, 'ink', { r: 0.06 }), s.box(1.5, 0.9, 0.04, 'paper', { at: [0, 0.1, 0.15] }), s.ball(0.07, 'ink', { at: [0, -0.28, 0.19] })), pin = s.group(s.box(0.035, 0.72, 0.02, 'red', { at: [0, 0.36, 0] })); pin.position.set(0, -0.28, 0.2); meter.add(pin, ...[-2, -1, 0, 1, 2].map((k) => s.box(0.025, k ? 0.08 : 0.14, 0.02, 'ink', { at: [0.76 * Math.sin(k * 0.45), -0.28 + 0.76 * Math.cos(k * 0.45), 0.18], rot: [0, 0, -k * 0.45] }))); meter.position.set(-1.1, 3.35, -1.2); const lamp = bulb(s, { size: 0.75 }); lamp.position.set(1.35, 2.75, -1.2); const wires = ['copper', 'copper'].map((q) => { const r = s.rope(4, q, { r: 0.04 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }); root.add(meter, lamp, s.box(4.6, 0.08, 0.7, 'wood', { at: [0.1, 2.7, -1.25] }), ...[-2, 2.2].map((x) => s.box(0.1, 2.7, 0.1, 'wood', { at: [x, 1.35, -1.4] })));
  root.add(s.tube([[-0.7, 2.76, -1], [0.3, 2.77, -0.95], [1.2, 2.78, -1.05]], 0.035, 'copper'));
  const SLOW = 0.25; let x = -0.11, goal = -0.11, volt = 0, run = false, pulled = false, dir = 1, sign = 1, spin = 0, seen = 0, flipT = 0, quiet = false; const flux = () => sign * p.power * AREA * share(x), full = () => (p.turns * p.power * p.pace * AREA * 16.7 > 1.5 ? 3.5 : 1.5);
  s.drag(mag, { plane: 'view', onMove(v) { run = false; pulled = true; goal = clamp(v.x * 0.04, -0.14, 0.14); quiet = true; s.set('place', Math.round(goal * 200) / 2); quiet = false; } });
  s.anchor('meter', () => root.visible && [-0.45, 3.75, -1]); s.anchor('magnet', () => root.visible && [mag.position.x + (x < 0 ? -0.6 : 0.6), Y + 0.26, 0.1]); s.anchor('coil', () => root.visible && [0.4, Y + 0.7, 0.35]); s.label('N', () => root.visible && [mag.position.x + 1.05 * Math.cos(mag.rotation.y), Y + 0.27, 0.1], { side: 'center', plain: true }); s.label('S', () => root.visible && [mag.position.x - 1.05 * Math.cos(mag.rotation.y), Y + 0.27, 0.1], { side: 'center', plain: true });
  return {
    root, to(v) { if (!quiet) { run = false; pulled = false; goal = v / 100; } }, go() { run = true; dir = x > 0.02 ? -1 : 1; if (p.pace < 0.2) s.set('pace', 0.5); }, stop() { run = false; pulled = false; goal = 0; quiet = true; s.set('place', 0); quiet = false; }, flip() { sign = -sign; run = true; dir = x > 0.02 ? -1 : 1; },
    refresh(first) { if (first) { run = false; sign = 1; flipT = 0; x = goal = p.place / 100; volt = 0; log.clear(); } const n = Math.round(p.turns / 25); for (let i = 0; i < NR; i++) if (i < n) { const X = (i - (n - 1) / 2) * 0.115; rings.turn(i, X, Y, 0, [1, 1, 1], new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)); } else rings.hide(i); rings.done(); const e = ((n - 1) / 2) * 0.115; wires[0].set([[-e, Y + 0.76, -0.1], [-e - 0.1, 2.35, -0.6], [-1.2, 2.55, -0.85], [-1.4, 2.78, -1.05]]); wires[1].set([[e, Y + 0.76, -0.1], [e + 0.1, 2.35, -0.6], [1.2, 2.5, -0.85], [1.35, 2.8, -1.1]]); },
    update(dt, t) {
      const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let k = 0; k < n; k++) { const f0 = flux(); if (run) { x += dir * p.pace * h * SLOW; if (Math.abs(x) > 0.13) { x = 0.13 * Math.sign(x); dir = -Math.sign(x); } } else { const lim = pulled ? 1 : p.pace, v = clamp((goal - x) * 36, -lim, lim); x += v * h * SLOW; } const e = h > 0 ? (-p.turns * (flux() - f0)) / (h * SLOW) : 0; volt += (e - volt) * Math.min(1, h * 60); log.add(h, [volt]); }
      flipT += ((sign < 0 ? Math.PI : 0) - flipT) * Math.min(1, dt * 7); mag.position.x = x / 0.04; mag.rotation.y = flipT; pin.rotation.z = -clamp(volt / full(), -1.05, 1.05); lamp.light(clamp(Math.abs(volt) / 0.8, 0, 1)); spin += volt * dt * 3; const m = Math.round(p.turns / 25); for (let i = 0; i < NR * 3; i++) { const r = Math.floor(i / 3); if (r >= m) { beads.hide(i); continue; } const a = spin + (i % 3) * (TAU / 3) + r * 0.4; beads.at(i, (r - (m - 1) / 2) * 0.115, Y + 0.78 * Math.cos(a), 0.78 * Math.sin(a)); } beads.done();
      if ((seen += dt) > 0.1) { seen = 0; const still = !run && Math.abs(goal - x) < 0.0008, weak = Math.abs(volt) < 0.03; s.read('a', still ? 'The magnet stands still' : 'The magnet moves'); s.read('b', `Voltage ${fmt(Math.abs(volt) < 0.005 ? 0 : volt, 2)} V, field through the coil ${fmt(share(x) * 100, 0)} %`); s.read('c', still ? (share(x) > 0.5 ? 'Much field, but no change: no voltage' : 'No change, no voltage') : weak ? 'The field hardly changes: almost no push' : 'The field changes: electrons are pushed'); }
    },
    chart(ctx, w, h, c) { log.draw(ctx, w, h, c, full(), `${full()} V`); },
  };
}

// ---------- 2. a power station (3,000 turns a minute shown as 0.7 turns a second) ----------

function station(s) {
  const { p, THREE } = s, root = s.add(s.group()), Y = 1.6, GX = 0.65, TX = -1.9, log = strip(['Voltage of the generator'], ['accent'], 6), shaft = s.group(), PI = Math.PI; root.visible = false; root.add(shaft); shaft.position.y = Y; shaft.add(s.cyl(0.09, 3.6, 'steel', { at: [-0.75, 0, 0], rot: [0, 0, PI / 2] }));
  // turbines
  const steam = s.group(), wet = s.group(), windy = s.group(); shaft.add(steam, wet, windy); const blade = (g, x, r, n, tilt, col) => { const m = s.many(new THREE.BoxGeometry(0.05, r - 0.22, 0.2), n, col), e = new THREE.Euler(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; q.setFromEuler(e.set(a, 0, 0)); q2.setFromEuler(e.set(0, tilt, 0)); q.multiply(q2); m.turn(i, x, ((r + 0.22) / 2) * Math.cos(a), ((r + 0.22) / 2) * Math.sin(a), [1, 1, 1], q); } m.done(); g.add(m.mesh, s.cyl(0.24, 0.24, 'steel', { at: [x, 0, 0], rot: [0, 0, PI / 2], metal: 0.4 })); };
  blade(steam, TX - 0.42, 0.62, 14, 0.7, 'steel'); blade(steam, TX, 0.82, 16, 0.7, 'stone'); blade(steam, TX + 0.42, 1.02, 18, 0.7, 'steel'); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; wet.add(s.box(0.5, 0.34, 0.06, 'copper', { at: [TX, 0.92 * Math.cos(a), 0.92 * Math.sin(a)], rot: [a, 0, 0] })); } wet.add(s.cyl(0.8, 0.14, 'steel', { at: [TX, 0, 0], rot: [0, 0, PI / 2] })); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, arm = s.group(s.extrude([[-0.12, 0.1], [0.12, 0.1], [0.2, 0.5], [0.03, 1.5], [-0.03, 1.5]], 0.05, 'white', { rot: [0, PI / 2 + 0.35, 0] })); arm.rotation.x = a; arm.position.x = TX - 0.6; windy.add(arm); } windy.add(s.ball(0.22, 'white', { at: [TX - 0.62, 0, 0] }));
  const boiler = s.group(s.cyl(0.62, 1.5, 'steel', { at: [-4, 1.45, 0], metal: 0.4 }), s.ball(0.62, 'steel', { at: [-4, 2.2, 0], metal: 0.4 }), s.box(1.5, 0.12, 1.4, 'brick', { at: [-4, 0.06, 0] }), ...[-0.5, 0.5].map((z) => s.box(1.3, 0.6, 0.12, 'brick', { at: [-4, 0.35, z * 1.2] })), s.tube([[-4, 2.7, 0], [-4, 3, 0], [-3.6, 3.05, 0], [-3.1, 2.6, 0], [-2.95, 1.95, 0], [-2.75, 1.75, 0]], 0.15, 'steel')), fires = [-0.25, 0, 0.25].map((x) => { const f = flame(s); f.scale.setScalar(0.55); f.position.set(-4 + x, 0.12, 0.1); boiler.add(f); return f; }), dam = s.group(s.box(1.3, 3.5, 2, 'concrete', { at: [-4.1, 1.75, -0.4] }), s.box(1.2, 0.5, 1.8, 'water', { at: [-4.1, 3.55, -0.4] }), s.tube([[-3.5, 3.1, 0.2], [-3, 2.9, 0.6], [-2.45, 2.2, 1.05], [-2.05, 1.95, 1.1]], 0.16, 'steel')), mast = s.group(s.cyl(0.16, Y, 'white', { at: [-1.6, Y / 2, 0] })); root.add(boiler, dam, mast); const housing = s.mesh(new THREE.CylinderGeometry(1.14, 0.74, 1.5, 40, 1, true, PI * 0.55, PI * 1.0), 'blue', { side: 'double' }); housing.rotation.z = -PI / 2; housing.position.set(TX, Y, 0); root.add(housing);
  const NP = 120, rand = s.rng(3), drops = s.many('ball', NP, 'white', { r: 0.06, cast: false }), P = Array.from({ length: NP }, (_, i) => ({ u: i / NP, a: rand() * TAU, r: 0.3 + 0.6 * rand(), k: rand() })); root.add(drops.mesh); const wc = { steam: s.tone('white'), water: s.tone('water'), wind: s.tone('sky') };
  // generator: a magnet on the shaft, two coils, an iron ring cut open in front
  const rotor = barMagnet(s, { l: 1.75, w: 0.7, h: 0.55 }); rotor.rotation.z = PI / 2; const hold = s.group(rotor); hold.position.x = GX; shaft.add(hold); const ring = s.mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.95, 56, 1, true, PI * 0.62, PI * 1.0), 'ink', { side: 'double' }); ring.rotation.z = -PI / 2; ring.position.set(GX, Y, 0); root.add(ring, s.box(1.4, 0.12, 2.6, 'concrete', { at: [GX, 0.06, 0] })); const coils = s.many(new THREE.TorusGeometry(0.42, 0.04, 10, 40), 10, 'copper'), qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2); for (let i = 0; i < 10; i++) coils.turn(i, GX, Y + (i < 5 ? 1 : -1) * (1.02 + (i % 5) * 0.085), 0, [1, 1, 1], qx); coils.done(); root.add(coils.mesh); const NE = 16, el = s.many('ball', NE, 'accent', { r: 0.07, cast: false }); root.add(el.mesh);
  // transformer, line and towns
  const iron = 'stone', TR = 3; root.add(...[-0.45, 0.45].map((x) => s.box(0.22, 1.3, 0.3, iron, { at: [TR + x, 0.75, 0] })), ...[0.21, 1.29].map((y) => s.box(1.12, 0.22, 0.3, iron, { at: [TR, y, 0] }))); const w = s.many(new THREE.TorusGeometry(0.25, 0.026, 8, 28), 18, 'copper'); for (let i = 0; i < 18; i++) w.turn(i, TR + (i < 5 ? -0.45 : 0.45), i < 5 ? 0.55 + i * 0.1 : 0.42 + (i - 5) * 0.055, 0, [1, 1, 1], qx); w.done(); root.add(w.mesh);
  const line = (pts) => root.add(s.tube(pts, 0.03, 'copper')); line([[GX + 0.4, Y + 1.36, 0.1], [1.7, 2.7, 0.2], [2.2, 1.5, 0.3], [2.35, 0.95, 0.15], [TR - 0.7, 0.95, 0.1]]); line([[GX + 0.4, Y - 1.3, 0.1], [1.6, 0.25, 0.3], [2.1, 0.35, 0.3], [TR - 0.7, 0.55, 0.1]]); for (const X of [4.05, 5.6]) root.add(s.cyl(0.05, 2.4, 'steel', { at: [X, 1.2, -0.7] }), s.box(0.06, 0.06, 0.9, 'steel', { at: [X, 2.25, -0.7] })); for (const z of [-0.35, -1.05]) { line([[TR + 0.7, z < -0.5 ? 0.45 : 1.05, 0], [3.7, 1.7, z * 0.6], [4.05, 2.28, z], [4.8, 2.1, z], [5.6, 2.28, z]]); } const homes = [[4.35, 0.45], [5.15, 0.75], [5.85, 0.25], [5.05, -0.1]].map(([x, z], i) => { const g = house(s, { w: 0.62, h: 0.42, d: 0.5, roof: i % 2 ? 'brick' : 'soil', lit: false }); g.position.set(x, 0, z); const halo = s.glow('sun', 1.1, { opacity: 0.75 }); halo.position.set(x, 0.28, z + 0.32); root.add(g, halo); return halo; });
  let a = 0, seen = 0, swing = 0, flow = 0; s.anchor('turbine', () => root.visible && [TX + (p.drive === 'wind' ? -0.6 : 0.42), Y + (p.drive === 'wind' ? 0.3 : 0.8), 0.45]); s.anchor('rotor', () => root.visible && [GX, Y, 0.38]); s.anchor('stator', () => root.visible && [GX + 0.15, Y + 1.25, 0.4]); s.anchor('jet', () => root.visible && (p.drive === 'steam' ? [-3.4, 3, 0.1] : p.drive === 'water' ? [-2.05, 2.05, 1.2] : [-3.6, Y + 0.6, 0.4])); s.anchor('trafo', () => root.visible && [TR + 0.45, 1, 0.27]); s.anchor('town', () => root.visible && [homes[1].position.x, 0.6, homes[1].position.z]); s.label('generator', () => root.visible && [GX, 0.05, 1.45], { side: 'bottom' }); s.label('turbine', () => root.visible && [TX, 0.05, 1.2], { side: 'bottom' }); s.label('transformer', () => root.visible && [TR, 0.05, 0.4], { side: 'bottom' });
  return {
    root,
    refresh(first) { if (first) log.clear(); steam.visible = boiler.visible = housing.visible = p.drive === 'steam'; wet.visible = dam.visible = p.drive === 'water'; windy.visible = mast.visible = p.drive === 'wind'; for (let i = 0; i < NP; i++) drops.tint(i, wc[p.drive]); homes.forEach((g, i) => { g.visible = i < p.towns && p.rpm > 0; }); const V = (20 * p.rpm) / 3000; s.read('a', p.rpm ? `${fmt(p.rpm, 0)} turns a minute, ${fmt(p.rpm / 60, 0)} a second` : 'The wheel stands still'); s.read('b', `Voltage up to ${fmt(V, 0)} thousand volts, ${fmt(p.rpm ? p.towns * 100 : 0, 0)} megawatts`); s.read('c', !p.rpm ? 'Nothing changes: no electricity' : p.towns === 0 ? 'No current drawn: the magnet turns easily' : `The magnet is hard to turn: ${['', 'a little', 'more', 'much more', 'a lot of'][p.towns]} ${p.drive} needed`); },
    update(dt, t) {
      const w0 = (p.rpm / 3000) * 0.7 * TAU, on = p.rpm ? 1 : 0; a += w0 * dt; shaft.rotation.x = a; for (const f of fires) f.update?.(dt, t); const v = -Math.sin(a) * (p.rpm / 3000), n = Math.max(1, Math.ceil(dt / 0.02)); for (let k = 0; k < n; k++) log.add(dt / n, [-Math.sin(a - (w0 * dt * (n - 1 - k)) / n) * (p.rpm / 3000) * 20]); swing += v * dt * (p.towns ? 3.2 : 0); for (let i = 0; i < NE; i++) { const up = i < 8, b = (i / 8) * TAU + swing * (up ? 1 : 1); el.at(i, GX + 0.42 * Math.cos(b), Y + (up ? 1 : -1) * 1.19, 0.42 * Math.sin(b)); } el.done(); homes.forEach((g) => { g.material.opacity = 0.35 + 0.4 * Math.abs(v); });
      flow += dt * (0.12 + 0.28 * (p.rpm / 3000)) * on; const use = NP * (0.35 + 0.16 * p.towns); P.forEach((q, i) => { if (!on || i > use) { drops.hide(i); return; } const u = (q.u * 7.13 + flow + q.k * 0.05) % 1; if (p.drive === 'steam') { if (u < 0.35) { const x = u / 0.35; drops.at(i, -2.85 + 0.35 * x, Y + 0.45 * q.r * Math.cos(q.a) * x, 0.45 * q.r * Math.sin(q.a) * x, 0.8); } else { const x = (u - 0.35) / 0.65, r = (0.35 + 0.6 * q.r) * (0.75 + 0.35 * x), b = q.a + x * 2.4; drops.at(i, -2.5 + 1.35 * x, Y + r * Math.cos(b), r * Math.sin(b), 0.8 + 0.5 * x); } } else if (p.drive === 'water') { if (u < 0.18) drops.at(i, -2.05 + 0.1 * u, 1.95 - 0.35 * (u / 0.18), 1.1 - 0.05 * (u / 0.18) + 0.05 * (q.k - 0.5), 1); else { const x = (u - 0.18) / 0.82; drops.at(i, TX + 0.45 * (q.k - 0.5) * (0.4 + x), Math.max(0.06, 1.6 - 1.2 * x - 1.6 * x * x), 1.05 + 0.5 * x * (q.r - 0.4), 0.9); } } else drops.at(i, -5 + 4.4 * u, Y + (q.r * 1.9 - 0.1) * Math.cos(q.a), (q.r * 1.9 - 0.1) * Math.sin(q.a) + 0.15 * Math.sin(u * 9 + q.a), 0.75); }); drops.done(); void seen;
    },
    chart(ctx, w1, h, c) { log.draw(ctx, w1, h, c, 24, '24 kV'); },
  };
}

// ---------- 3. a wireless charger (1 unit = 25 mm) ----------

const RADII = [0.35, 0.5, 0.65, 0.8];
/** Mutual inductance of the two flat coils (arbitrary unit), Neumann's sum over 4 × 4 loops. */
const mutual = (d, off) => { let m = 0; const n = 28; for (const a of RADII) for (const b of RADII) for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const u = (i / n) * TAU, w = ((k + 0.5) / n) * TAU; m += (a * b * Math.cos(u - w)) / Math.hypot(a * Math.cos(u) - b * Math.cos(w) - off, a * Math.sin(u) - b * Math.sin(w), d); } return m / (n * n); };

function pad(s) {
  const { p, THREE } = s, root = s.add(s.group()), Y = 0.3, NT = 7, M0 = mutual(0.12, 0), log = strip(['Current in the pad', 'Voltage in the phone'], ['warn', 'accent'], 6); root.visible = false;
  const spiral = (u) => { const r = 0.35 + 0.45 * u, a = u * NT * TAU; return [r * Math.cos(a), 0, r * Math.sin(a)]; }, coilOf = (extra) => s.tube([...Array.from({ length: 141 }, (_, i) => spiral(i / 140)), ...extra], 0.024, 'copper', { seg: 420 }); const low = coilOf([[1.1, 0, 0.1], [1.5, -0.1, 0.5], [2.3, -0.24, 1.2], [3.6, -0.26, 1.5]]); low.position.y = Y; root.add(low, s.cyl(1.25, 0.16, 'white', { at: [0, Y - 0.14, 0] }), s.cyl(0.95, 0.04, 'ink', { at: [0, Y - 0.05, 0] }));
  const phone = s.group(), high = coilOf([[1, 0.02, 0], [1.15, 0.03, -0.4]]); high.position.y = 0; phone.add(high, s.box(2.7, 0.3, 4.6, 'glass', { at: [0, 0.14, -0.35], r: 0.12, opacity: 0.22, cast: false }), s.box(2.5, 0.02, 4.4, 'ink', { at: [0, 0.29, -0.35], opacity: 0.18, cast: false }), ...[-1.35, 1.35].map((x) => s.box(0.07, 0.3, 4.6, 'ink', { at: [x, 0.14, -0.35], r: 0.03 })), ...[-2.65, 1.95].map((z) => s.box(2.7, 0.3, 0.07, 'ink', { at: [0, 0.14, z], r: 0.03 }))); const cell = s.box(1.5, 0.12, 0.95, 'stone', { at: [0.2, 0.12, -1.75] }), juice = s.box(1.4, 0.13, 0.85, 'good', { at: [0.2, 0.125, -1.75] }); phone.add(cell, juice, s.box(0.1, 0.12, 0.3, 'steel', { at: [1, 0.12, -1.75] }), s.box(0.4, 0.06, 0.3, 'violet', { at: [1.05, 0.08, -0.75] }), s.tube([[1.15, 0.06, -0.4], [1.1, 0.08, -0.6]], 0.024, 'copper'), s.tube([[1.05, 0.08, -0.9], [1.02, 0.1, -1.6]], 0.024, 'copper')); root.add(phone);
  const NB = 34, e1 = s.many('ball', NB, 'accent', { r: 0.055, cast: false }), e2 = s.many('ball', NB, 'accent', { r: 0.055, cast: false }); root.add(e1.mesh); phone.add(e2.mesh); const lines = [], NL = 16, tips = s.many(new THREE.ConeGeometry(0.055, 0.14, 10), NL, 'violet', { cast: false }); root.add(tips.mesh); const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), v = new THREE.Vector3();
  /** Field of the pad coil in a plane through its axis: (r, y) → (Br, By). */
  const B = (r, y) => { let br = 0, by = 0; for (const a of RADII) for (let i = 0; i < 20; i++) { const f = ((i + 0.5) / 20) * TAU, d = (r * r + y * y + a * a - 2 * a * r * Math.cos(f) + 0.004) ** 1.5; br += (a * y * Math.cos(f)) / d; by += (a * (a - r * Math.cos(f))) / d; } return [br, by]; };
  for (let i = 0; i < NL; i++) { const r0 = [0.2, 0.4][Math.floor(i / 8)], az = ((i % 8) + [0, 0.5][Math.floor(i / 8)]) * (TAU / 8); let r = r0, y = 0.02; const flat = []; for (let k = 0; k < 500 && y > 0 && y < 2.6 && r < 2.6; k++) { if (k % 5 === 0) flat.push([r, y]); const [br, by] = B(r, y), l = Math.hypot(br, by); r += (br / l) * 0.03; y += (by / l) * 0.03; } const step = Math.max(1, Math.ceil(flat.length / 38)), pts = flat.filter((_, k) => k % step === 0).map(([a, b]) => [a * Math.cos(az), Y + b, a * Math.sin(az)]); const rope = s.rope(40, 'violet', { r: 0.02, cast: false }); rope.set(pts); root.add(rope.bodies.mesh, rope.joints.mesh); const m = Math.min(pts.length - 2, Math.round(pts.length * 0.3)); lines.push({ rope, pts, at: pts[m], dir: new THREE.Vector3(pts[m + 1][0] - pts[m][0], pts[m + 1][1] - pts[m][1], pts[m + 1][2] - pts[m][2]).normalize() }); }
  let k = 0.75, eff = 0, level = 0.35, clock = 0, seen = 0, dcAge = 9; s.anchor('padnote', () => root.visible && [-0.95, Y - 0.05, 0.75]); s.anchor('padcoil', () => root.visible && [-0.35, Y + 0.02, 0.62]); s.anchor('phonecoil', () => root.visible && [phone.position.x + 0.55, phone.position.y + 0.03, 0.55]); s.anchor('fieldline', () => root.visible && [lines[2].pts[6][0], lines[2].pts[6][1], lines[2].pts[6][2]]); s.anchor('battery', () => root.visible && [phone.position.x + 0.2, phone.position.y + 0.32, -1.55]); s.label('to the wall socket', () => root.visible && [2.5, 0.16, 1.2], { side: 'top', plain: true });
  return {
    root,
    refresh(first) { if (first) { log.clear(); level = 0.35; clock = 0; dcAge = 0; } k = (0.72 * mutual(p.lift / 25, p.shift / 25)) / M0; const x = (k * 25) ** 2; eff = p.kind === 'ac' ? (0.85 * x) / (1 + Math.sqrt(1 + x)) ** 2 : 0; const good = eff > 0.4; s.read('a', p.kind === 'ac' ? 'The field swings to and fro 130,000 times a second' : 'The field stands still'); s.read('b', `${fmt(eff * 100, 0)} % of the energy arrives${good ? `, ${fmt(eff * 13, 0)} watts` : ''}`); s.read('c', p.kind === 'dc' ? 'No change, so nothing reaches the phone' : good ? 'The phone charges' : 'Too weak: the phone does not charge'); },
    update(dt, t) {
      clock += dt; dcAge += dt; const ac = p.kind === 'ac', ph = clock * TAU * 0.55, I = ac ? Math.sin(ph) : Math.min(1, dcAge * 2), n = Math.max(1, Math.ceil(dt / 0.02)); for (let j = 1; j <= n; j++) { const f = ph - (dt * (1 - j / n)) * TAU * 0.55; log.add(dt / n, [ac ? Math.sin(f) : I, ac ? -Math.cos(f) * clamp(Math.abs(k) / 0.72, 0, 1.05) : 0]); } phone.position.x += (p.shift / 25 - phone.position.x) * Math.min(1, dt * 5); const py = Y + p.lift / 25; phone.position.y += (py - phone.position.y) * Math.min(1, dt * 5); if (phone.position.y < Y + 0.05) phone.position.y = py;
      const run = ac ? 0.022 * -Math.cos(ph) : clock * 0.03, back = ac ? -0.02 * clamp(Math.abs(k) / 0.72, 0, 1) * Math.sin(ph) : 0; for (let i = 0; i < NB; i++) { const a = spiral((((i + 0.5) / NB + run) % 1 + 1) % 1), b = spiral(clamp((i + 0.5) / NB + back, 0, 1)); e1.at(i, a[0], Y + 0.03, a[2]); e2.at(i, b[0], 0.03, b[2]); } e1.done(); e2.done(); const w = Math.abs(I); lines.forEach((l, i) => { l.rope.set(l.pts, 0.003 + 0.013 * w); if (w < 0.12) { tips.hide(i); return; } v.copy(l.dir).multiplyScalar(Math.sign(I)); q.setFromUnitVectors(up, v); const z = 0.5 + 0.6 * w; tips.turn(i, l.at[0], l.at[1], l.at[2], [z, z, z], q); }); tips.done();
      if (eff > 0.4) level += dt * 0.05 * eff; if (level > 1) level = 0.15; juice.scale.x = level; juice.position.x = 0.2 - 0.7 * (1 - level); if ((seen += dt) > 0.3) seen = 0; void t;
    },
    chart(ctx, w, h, c) { log.draw(ctx, w, h, c, 1.15, 'max'); },
  };
}
