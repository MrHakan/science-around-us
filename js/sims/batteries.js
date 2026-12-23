// A lithium-ion battery: the layers and the two-way traffic of ions and electrons; the crust that grows with every
// charge; and a phone in the cold, where the ions crawl and the voltage sinks.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { battery, bulb, phone as handset, table, thermometer } from '../sim/props.js';

const sm = (u) => u * u * (3 - 2 * u);
const REST = [[0, 3.0], [0.05, 3.35], [0.1, 3.5], [0.2, 3.62], [0.4, 3.75], [0.6, 3.88], [0.8, 4.03], [1, 4.2]]; // volts at rest against charge
const ocv = (x) => { let i = 1; while (i < REST.length - 1 && x > REST[i][0]) i++; const [a, A] = REST[i - 1], [b, B] = REST[i]; return lerp(A, B, clamp((x - a) / (b - a), 0, 1)); };
const slow = (T) => Math.exp(3600 * (1 / (T + 273.15) - 1 / 298.15)); // how much harder the way is than at 25 °C
const kept = (n, hard) => clamp(1 - (hard ? 2 : 1) * (0.0045 * Math.sqrt(n) + 0.0001 * n), 0.2, 1); // share of the first charge
const LOW = 3.3, R25 = 0.12;

export default {
  id: 'batteries',
  label: 'A battery enlarged: layers of carbon and of metal oxide, with violet lithium ions crossing between them',
  shadow: 8,
  views: {
    home: { from: [0.5, 3.4, 10.6], at: [0, 2.2, 0] },
    carbon: { from: [-1.7, 2.3, 5.2], at: [-1.8, 1.6, 0] },
    middle: { from: [0.3, 2.2, 5.4], at: [0, 1.55, 0] },
    wear: { from: [1, 2.9, 10.1], at: [0.6, 1.75, 0] },
    crust: { from: [-0.4, 2.1, 5.4], at: [-0.75, 1.65, 0] },
    crack: { from: [1.6, 2.1, 5], at: [1.55, 1.7, 0] },
    cold: { from: [0.8, 2.9, 10.2], at: [0.4, 1.95, 0] },
    door: { from: [2.6, 2.3, 5.6], at: [2.35, 2.05, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cell', options: [{ value: 'cell', label: 'Inside', view: 'home' }, { value: 'wear', label: 'Growing old', view: 'wear' }, { value: 'cold', label: 'In the cold', view: 'cold' }] },
    use: { label: 'The battery is', value: 'on', options: [{ value: 'on', label: 'In use' }, { value: 'off', label: 'Switched off' }, { value: 'charge', label: 'Charging' }], when: (p) => p.mode === 'cell' },
    cycles: { label: 'Full charges so far', min: 0, max: 1500, step: 25, value: 100, hint: 'Two half charges count as one full charge.', when: (p) => p.mode === 'wear' },
    hard: { label: 'Often hot and full', value: false, when: (p) => p.mode === 'wear' },
    temp: { label: 'Temperature', min: -20, max: 40, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'cold' },
    left: { label: 'Charge left', min: 5, max: 100, step: 5, value: 40, unit: '%', when: (p) => p.mode === 'cold' },
    video: { label: 'Filming a video', value: true, when: (p) => p.mode === 'cold' },
  },
  actions: { full: { label: 'Full battery', primary: true } },
  readouts: { a: { cell: 'Charge', wear: 'Holds', cold: 'Charge' }, b: 'Voltage', c: { cell: 'Lithium', wear: 'The battery', cold: 'The phone' }, d: { cell: 'Electrons', wear: 'Age', cold: 'The ions' } },
  chart: { height: 128, label: 'Voltage against charge, capacity against number of charges, or voltage against temperature' },
  notes: {
    carbon: { title: 'Graphite', text: 'Sheets of carbon atoms, as in a pencil. The violet lithium fits between them, like cards in a drawer.' },
    oxide: { title: 'Metal oxide', text: 'Layers of metal, here cobalt in blue, and oxygen in red. Lithium is held more tightly here.' },
    film: { title: 'A thin film with holes', text: 'It keeps the two sides apart. Lithium slips through. Electrons cannot cross the liquid.' },
    crust: { title: 'The crust', text: 'It forms where the liquid touches the graphite, and it holds lithium for good.' },
    grain: { title: 'A grain of metal oxide', text: 'It swells and shrinks a little with every charge. In time it cracks.' },
    phone: { title: 'The phone', text: 'It needs at least about 3.3 volts. Below that it switches itself off.' },
    door: { title: 'Inside the battery', text: 'Each lithium ion drags along a coat of liquid molecules. It must take it off before it can enter.' },
  },
  anchors: ['ion', 'electron', 'lamp', 'trapped', 'free', 'gauge', 'gauge2', 'queue'],

  build(s) {
    const { p } = s;
    const scenes = { cell: cell(s), wear: wear(s), cold: cold(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, use: () => scenes.cell.turn(), cycles: () => scenes.wear.age(), hard: () => scenes.wear.age() },
      act: { full() { if (p.mode === 'cell') scenes.cell.fill(); else if (p.mode === 'cold') s.set('left', 100); else s.set('cycles', 0); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A table to stand on, and the shadows on the floor below it. */
const desk = (s, root, w, d, x = 0) => { root.add(table(s, { w, d, h: 0.16, name: 'planks', legs: 1.6 }).translateX(x)); s.add(s.ground(-1.76), undefined, undefined, undefined, root); };

/** Sheets of graphite: honeycombs of carbon between x0 and x1, one above the other. */
function graphite(s, root, x0, x1, ys, d = 1.5, a = 0.2) {
  const C = []; for (const [k, y] of ys.entries()) for (let i = 0; x0 + i * a * 1.5 <= x1; i++) for (let j = 0; j * a * 1.732 <= d; j++) for (const o of [0, 1]) { const x = x0 + i * a * 1.5 + o * a * 0.5, z = -d / 2 + (j + (i % 2 ? 0.5 : 0)) * a * 1.732 + (o ? a * 0.866 : 0); if (x <= x1 + 0.01 && z <= d / 2 + 0.05) C.push([x + (k % 2 ? 0.1 : 0), y, z]); }
  const m = s.many('ball', C.length, 'stone', { r: 0.066, seg: 1, rough: 0.6 }), dark = s.tone('#4a4a4e'); C.forEach((q, i) => m.tint(i, dark).at(i, ...q, 1)); m.done(); root.add(m.mesh);
  const B = []; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < Math.min(C.length, i + 40); j++) if (C[i][1] === C[j][1] && Math.hypot(C[i][0] - C[j][0], C[i][2] - C[j][2]) < a * 1.05) B.push([i, j]);
  const b = s.many(new s.THREE.CylinderGeometry(0.026, 0.026, a, 6), B.length, '#5a5a5e', { cast: false }), q = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0), v = new s.THREE.Vector3(); B.forEach(([i, j], k) => { v.set(C[j][0] - C[i][0], 0, C[j][2] - C[i][2]).normalize(); b.turn(k, (C[i][0] + C[j][0]) / 2, C[i][1], (C[i][2] + C[j][2]) / 2, 1, q.setFromUnitVectors(up, v)); }); b.done(); root.add(b.mesh);
}
/** Slabs of metal oxide: a layer of metal between two layers of oxygen. */
function oxide(s, root, x0, x1, ys, d = 1.4, a = 0.3) {
  const O = [], M = []; for (const y of ys) for (let i = 0; x0 + i * a <= x1 + 0.01; i++) for (let j = 0; j * a * 0.87 <= d; j++) { const x = x0 + i * a + (j % 2) * a * 0.5, z = -d / 2 + j * a * 0.87; M.push([x, y, z]); O.push([x + 0.08, y + 0.095, z + 0.05], [x - 0.08, y - 0.095, z - 0.05]); }
  const m = s.many('ball', M.length, 'blue', { r: 0.078, seg: 2 }), o = s.many('ball', O.length, 'red', { r: 0.085, seg: 2 }); M.forEach((q, i) => m.at(i, ...q, 1)); O.forEach((q, i) => o.at(i, ...q, 1)); m.done(); o.done(); root.add(m.mesh, o.mesh);
}

// ---------- 1. inside ----------

function cell(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(11), G = Array.from({ length: 7 }, (_, i) => 0.42 + i * 0.4), K = Array.from({ length: 5 }, (_, i) => 0.45 + i * 0.58), N = 30;
  graphite(s, root, -3, -1.35, G); oxide(s, root, 1.35, 2.95, K);
  root.add(s.box(0.09, 2.95, 1.75, 'copper', { at: [-3.22, 1.6, 0], metal: 0.3, rough: 0.4 }), s.box(0.09, 2.95, 1.75, 'iron', { at: [3.32, 1.6, 0], metal: 0.3, rough: 0.4 }), s.box(7.0, 0.14, 2.15, 'darkwood', { r: 0.04, at: [0.05, 0.07, 0] })); desk(s, root, 10.6, 5);
  // For scale of thought: a real cell and the phone it could come from.
  { const real = battery(s, { h: 1.35, r: 0.2, name: '#2f7d6b', band: '#2f7d6b' }); real.position.set(-4.1, 0, 0.75); const ph = handset(s, { h: 1.25, on: 0.25, screen: 'water' }); ph.position.set(4.03, 0.05, 0.5); ph.rotation.set(-0.16, -0.28, 0); ph.screen.position.z += 0.006; root.add(real, ph, s.box(0.52, 0.09, 0.34, 'wood', { at: [4.03, 0.045, 0.46], rot: [0, -0.28, 0] })); }
  const liquid = s.box(6.4, 2.85, 1.7, 'water', { opacity: 0.13, at: [0.05, 1.57, 0], cast: false }); liquid.renderOrder = 5; root.add(liquid);
  const film = s.many('ball', 170, 'white', { r: 0.13, seg: 1, rough: 0.9 }); let n = 0; for (let i = 0; i < 17; i++) for (let j = 0; j < 10; j++) film.at(n++, rand.gauss() * 0.03, 0.27 + i * 0.165 + rand.range(-0.04, 0.04), -0.77 + j * 0.171 + (i % 2) * 0.08 + rand.range(-0.04, 0.04), rand.range(0.55, 0.95)); film.done(); root.add(film.mesh);
  // The outer circuit: lamp or charger in the middle, with a switch at the left.
  const lamp = bulb(s, { size: 1.05 }), plug = s.group(s.box(0.95, 0.75, 0.6, 'white', { r: 0.12, rough: 0.35 }), s.box(0.8, 0.6, 0.02, '#dfe0de', { r: 0.008, at: [0, 0, 0.3] }), s.cyl(0.05, 0.03, 'green', { at: [0.25, 0.17, 0.31], rot: [Math.PI / 2, 0, 0], glow: 0.7 }), s.extrude([[-0.07, -0.16], [0.02, -0.02], [-0.03, 0], [0.07, 0.18], [-0.02, 0.03], [0.03, 0]], 0.01, 'gold', { at: [-0.1, 0.02, 0.315] }), ...[-0.18, 0.18].map((x) => s.cyl(0.035, 0.34, 'steel', { at: [x, 0.53, 0] }))); lamp.position.set(0, 3.85, 0); plug.position.set(0, 4.1, 0); root.add(lamp, plug, s.lathe([[0.001, -0.1], [0.3, -0.1], [0.32, -0.07], [0.3, -0.02], [0.2, 0.02], [0.19, 0.12], [0.16, 0.13]], 'black', { at: [0, 3.82, 0], rough: 0.4 }));
  root.add(s.tube([[-3.22, 3, 0], [-3.22, 3.7, 0], [-2.9, 3.9, 0], [-2.15, 3.9, 0]], 0.045, 'orange', { seg: 40 }), s.tube([[-1.45, 3.9, 0], [-0.8, 3.9, 0], [-0.12, 3.86, 0]], 0.045, 'orange'), s.tube([[0.12, 3.86, 0], [0.8, 3.9, 0], [2.9, 3.9, 0], [3.32, 3.7, 0], [3.32, 3, 0]], 0.045, 'orange', { seg: 40 }), s.box(1.05, 0.07, 0.34, 'darkwood', { at: [-1.8, 3.78, 0] }), ...[-2.15, -1.45].map((x) => s.lathe([[0.001, 0.09], [0.06, 0.08], [0.09, 0.03], [0.09, -0.02], [0.05, -0.04], [0.05, -0.1]], 'gold', { at: [x, 3.91, 0] })));
  const lever = s.group(s.box(0.74, 0.05, 0.12, 'gold', { at: [0.36, 0.03, 0] }), s.lathe([[0.001, 0], [0.05, 0], [0.045, 0.12], [0.07, 0.2], [0.06, 0.28], [0.001, 0.3]], 'black', { at: [0.62, 0.05, 0], rough: 0.4 })); lever.position.set(-2.15, 3.9, 0); root.add(lever);
  s.label('graphite', () => root.visible && [-2.2, 0, 1.15], { side: 'bottom' }); s.label('metal oxide', () => root.visible && [2.2, 0, 1.15], { side: 'bottom' });
  const outer = new THREE.CatmullRomCurve3([[-3.22, 1.6, 0.3], [-3.22, 3, 0.09], [-3.22, 3.7, 0.09], [-2.9, 3.9, 0.09], [-0.8, 3.9, 0.09], [0, 3.95, 0.12], [0.8, 3.9, 0.09], [2.9, 3.9, 0.09], [3.32, 3.7, 0.09], [3.32, 3, 0.09], [3.32, 1.6, 0.3]].map((q) => new THREE.Vector3(...q)));
  const siteG = (i) => [-2.75 + (i % 5) * 0.31, 0.62 + (Math.floor(i / 5) % 6) * 0.4, [0.35, -0.3, 0.1, 0.5, -0.1][(i * 3) % 5]], siteK = (i) => [1.5 + (Math.floor(i / 4) % 8) * 0.19, 0.74 + (i % 4) * 0.58, [0.6, 0.25, 0.66, -0.1][Math.floor(i / 4) % 4]];
  const li = s.many('ball', N, 'violet', { r: 0.105, seg: 3, rough: 0.4 }), el = s.many('ball', 60, 'yellow', { r: 0.062, seg: 2, glow: 0.35 }); root.add(li.mesh, el.mesh);
  // Every ion: side 0 = graphite, 1 = oxide; u runs while it crosses, and one electron runs with it outside.
  let ions = [], wait = 0, clock = 1, light = 0, open = 0; const fill = () => { ions = Array.from({ length: N }, (_, i) => ({ i, side: i < 28 ? 0 : 1, u: -1, y: rand.range(0.5, 2.7), z: rand.range(-0.5, 0.55) })); }; fill();
  const at = (o) => { const a = siteG(o.i), b = siteK(o.i); if (o.u < 0) return o.side ? b : a; const u = o.side ? 1 - o.u : o.u; if (u < 0.3) return [lerp(a[0], -1.05, sm(u / 0.3)), a[1], a[2]]; if (u < 0.72) { const v = (u - 0.3) / 0.42; return [lerp(-1.05, 1.05, v), lerp(a[1], b[1], sm(v)) + Math.sin(v * 9 + o.i) * 0.08, lerp(a[2], b[2], sm(v)) + Math.cos(v * 8 + o.i) * 0.08]; } return [lerp(1.05, b[0], sm((u - 0.72) / 0.28)), b[1], b[2]]; };
  let lastI = null, lastE = null; const share = () => clamp((ions.reduce((q, o) => q + (o.side ? 0 : 1), 0) - 2) / 26, 0, 1);
  s.anchor('carbon', () => root.visible && [-2.5, 2.85, 0.6]); s.anchor('oxide', () => root.visible && [2.6, 2.95, 0.6]); s.anchor('film', () => root.visible && [0.05, 2.7, 0.75]); s.anchor('lamp', () => root.visible && [0, 4.6, 0.2]); s.anchor('ion', () => root.visible && (lastI || siteG(3))); s.anchor('electron', () => root.visible && lastE);
  return {
    root, fill, turn() { wait = 0.2; },
    update(dt, t) {
      const dir = p.use === 'on' ? 0 : p.use === 'charge' ? 1 : -1, from = ions.filter((o) => o.side === dir && o.u < 0), can = dir >= 0 && from.length > 2; open += ((dir < 0 ? 1 : 0) - open) * Math.min(1, dt * 6); lever.rotation.z = open * 0.7; lamp.visible = p.use !== 'charge'; plug.visible = !lamp.visible;
      if (can && (wait -= dt) < 0) { wait = 0.8; const o = from[(from.length * 0.37 + ions.indexOf(from[0])) % from.length | 0]; o.u = 0; }
      let e = 0, moving = 0; lastI = null; lastE = null; for (const o of ions) { if (o.u >= 0) { if (dir >= 0) o.u += dt / 2.6; moving++; if (o.u >= 1) { o.u = -1; o.side = 1 - o.side; } } const q = at(o); li.at(o.i, ...q, 1); if (o.u > 0.3 && o.u < 0.72) lastI = [q[0], q[1], q[2] + 0.1]; if (o.u >= 0) { const c = outer.getPoint(o.side ? 1 - o.u : o.u); el.at(e++, c.x, c.y, c.z, 1); if (o.u > 0.3 && o.u < 0.7) lastE = c.toArray(); } } li.done(); for (let i = e; i < 60; i++) el.hide(i); el.done();
      light += ((dir === 0 && moving > 1 ? 0.45 + 0.4 * share() : 0) - light) * Math.min(1, dt * 4); lamp.light(light);
      if ((clock += dt) < 0.12) return; clock = 0; const x = share(); s.read('a', `${fmt(x * 100, 0)} %`); s.read('b', `${fmt(ocv(x), 2)} V`); s.read('c', dir < 0 ? 'Rests' : can ? (dir ? 'Goes back into the graphite' : 'Moves to the oxide') : dir ? (x > 0.97 ? 'All back in the graphite: full' : 'The last ones go back') : x < 0.03 ? 'All in the oxide: empty' : 'The last ones move over'); s.read('d', dir < 0 ? 'Have no way across' : can || (x > 0.03 && x < 0.97) ? 'One outside for every ion inside' : 'Stand still');
    },
    chart(ctx, w, h, c) { const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 80, h: h - 38, xmax: 1, ymin: 2.8, ymax: 4.4, grid: 2, c, xlabel: 'charge, from empty to full', series: [{ data: REST, color: c.accent, width: 2.5 }] }), x = share(); for (const v of [3, 3.6, 4.2]) label(ctx, `${v} V`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(x), my(ocv(x)), 5, 0, 7); ctx.fill(); },
  };
}

/** A phone with a large battery sign on its screen: .set(charge 0–1, share that can still be filled, awake). */
function phone(s) {
  const g = s.group(), body = handset(s, { h: 3.4, screen: 'water' }), glass = body.screen, bar = s.box(0.86, 1, 0.03, 'green', { at: [0, 0, 0.14] }), gone = s.box(0.86, 1, 0.03, 'stone', { at: [0, 0, 0.14] }); body.position.y = -1.7; glass.position.z += 0.008; for (const m of [bar, gone]) m.material = m.material.clone();
  const edge = [s.box(1.02, 0.07, 0.04, 'white', { at: [0, -0.98, 0.14] }), s.box(1.02, 0.07, 0.04, 'white', { at: [0, 0.98, 0.14] }), s.box(0.07, 1.96, 0.04, 'white', { at: [-0.49, 0, 0.14] }), s.box(0.07, 1.96, 0.04, 'white', { at: [0.49, 0, 0.14] }), s.box(0.4, 0.14, 0.04, 'white', { at: [0, 1.08, 0.14] })], lit = s.tone('water'), dead = s.tone('black'), ok = s.tone('green'), bad = s.tone('red'), dim = s.tone('leaf').clone().multiplyScalar(0.55); g.add(body, bar, gone, ...edge); let on = 1;
  g.set = (q, cap, awake, dt = 1) => { on += ((awake ? 1 : 0) - on) * Math.min(1, dt * 7); glass.material.color.lerpColors(dead, lit, on); glass.material.emissive.copy(lit); glass.material.emissiveIntensity = 0.25 * on; const hgt = 1.86; bar.scale.y = Math.max(0.01, q * hgt); bar.position.y = -hgt / 2 + (q * hgt) / 2; bar.material.color.copy(on > 0.5 ? (q < 0.15 ? bad : ok) : dim); gone.visible = cap < 0.995; gone.scale.y = Math.max(0.01, (1 - cap) * hgt); gone.position.y = hgt / 2 - ((1 - cap) * hgt) / 2; };
  return g;
}

// ---------- 2. growing old ----------

/** A grain of metal oxide is itself a cluster of hundreds of tiny crystals, like a blackberry. */
function berry(s, r) {
  const m = s.blob(r, '#2f5fa8', { bump: 0.16, seed: 9, seg: s.low ? 12 : 26, rough: 0.72 }), g = m.geometry, P = g.attributes.position, n = 260, S = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, k = Math.sqrt(1 - y * y), a = i * 2.39996 + 0.35 * Math.sin(i * 7.3); return [Math.cos(a) * k, y, Math.sin(a) * k, 0.8 + 0.3 * Math.sin(i * 3.1)]; }), far = 0.017;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), l = Math.hypot(x, y, z); let d = 9; for (const q of S) { const e = ((x / l - q[0]) ** 2 + (y / l - q[1]) ** 2 + (z / l - q[2]) ** 2) / q[3]; if (e < d) d = e; } const k = 0.965 + 0.075 * Math.sqrt(Math.max(0, 1 - d / far)); P.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return m;
}

function wear(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(33), G = Array.from({ length: 8 }, (_, i) => 0.4 + i * 0.36), X = -1.25;
  graphite(s, root, -3.4, X - 0.05, G, 1.5);
  desk(s, root, 10.2, 4.8, 0.7); root.add(s.box(2.35, 0.14, 1.9, 'darkwood', { r: 0.03, at: [-2.25, 0.07, 0] }), s.lathe([[0.001, 0.1], [0.5, 0.1], [0.56, 0], [0.001, 0]], 'darkwood', { at: [1.75, 0, 0] }), s.cyl(0.05, 0.75, 'steel', { at: [1.75, 0.4, 0] }), s.box(0.95, 0.1, 0.5, 'wood', { at: [4, 0.05, 0.2], rot: [0, -0.22, 0] }));
  const grain = berry(s, 1.02); grain.position.set(1.75, 1.65, 0); root.add(grain); grain.updateMatrixWorld(true); const ray = new THREE.Raycaster();
  const cracks = Array.from({ length: 6 }, (_, k) => { let a = 0.5 + k * 1.05, b = 0.1 + (k % 2) * 0.16; const pts = Array.from({ length: 27 }, () => { a += rand.range(-0.075, 0.08); b += 0.028; ray.set(new THREE.Vector3(1.75, 1.65, 0).add(new THREE.Vector3(Math.cos(a) * b, Math.sin(a) * b, 1).multiplyScalar(3)), new THREE.Vector3(-Math.cos(a) * b, -Math.sin(a) * b, -1).normalize()); return ray.intersectObject(grain)[0]?.point || [1.75, 1.65, 1]; }), m = s.tube(pts, 0.02 + (k % 3) * 0.006, 'black', { seg: 24, cast: false }); root.add(m); m.mid = [pts[13].x ?? 1.75, pts[13].y ?? 1.65, (pts[13].z ?? 1) + 0.05]; return m; });
  // The crust, grain by grain, from the graphite outwards; some grains are lithium caught in it.
  const NC = 620, C = Array.from({ length: NC }, () => [rand(), rand.range(0.28, 3.05), rand.range(-0.78, 0.8), rand.range(0.7, 1.25)]).sort((a, b) => a[0] - b[0]), crust = s.many('ball', NC, 'sand', { r: 0.075, seg: 1, rough: 0.95 }), TR = Array.from({ length: 22 }, (_, i) => [(i + 0.5) / 22, rand.range(0.45, 2.9), rand.range(0.25, 0.84)]), caught = s.many('ball', 22, 'violet', { r: 0.105, seg: 3 }); root.add(crust.mesh, caught.mesh); const tones = ['#c9a874', '#b8945e', '#a98450'].map((q) => s.tone(q)); C.forEach((_, i) => crust.tint(i, tones[i % 3]));
  const free = s.many('ball', 44, 'violet', { r: 0.105, seg: 3 }), F = Array.from({ length: 44 }, () => ({ u: rand(), y: G[rand.int(0, 6)] + 0.18, z: rand.range(-0.5, 0.6), a: rand() * 6, v: rand.range(0.16, 0.24) })); root.add(free.mesh);
  const ph = phone(s); ph.scale.setScalar(0.72); ph.position.set(4, 1.32, 0.2); ph.rotation.y = -0.22; root.add(ph); s.label('full charge', () => root.visible && [4, 0, 0.7], { side: 'bottom' }); s.label('graphite', () => root.visible && [-2.4, 0, 1.05], { side: 'bottom' }); s.label('metal oxide', () => root.visible && [1.75, 0, 0.75], { side: 'bottom' });
  let clock = 1, q = 1, thick = 0.05; const loss = () => 1 - q;
  s.anchor('crust', () => root.visible && [X + thick * 0.6, 2.75, 0.8]); s.anchor('grain', () => root.visible && cracks[0].mid); s.anchor('trapped', () => root.visible && [X + TR[1][0] * thick + 0.05, TR[1][1], TR[1][2] + 0.1]); s.anchor('free', () => { const o = F.slice(0, 20).find((f) => f.x > -0.3 && f.x < 0.5); return root.visible && (o ? [o.x, o.py, o.z] : [0.1, 1.7, 0.4]); }); s.anchor('gauge', () => root.visible && [3.95, 1.85, 0.4]);
  TR[1][1] = 1.7; TR[1][2] = 0.84;
  return {
    root, age() {},
    update(dt, t) {
      q += (kept(p.cycles, p.hard) - q) * Math.min(1, dt * 5); thick = 0.05 + loss() * 1.6; const nc = clamp(60 + loss() * 1500, 0, NC); C.forEach((c, i) => { const f = i / nc; if (f > 1) crust.hide(i); else crust.at(i, X + f * thick, c[1], c[2], c[3]); }); crust.done(); const nt = Math.round(loss() * 44); TR.forEach((c, i) => { if (i < nt) caught.at(i, X + (i / Math.max(1, nt)) * thick + 0.05, c[1], c[2], 1); else caught.hide(i); }); caught.done();
      const nf = 44 - nt; F.forEach((f, i) => { if (i >= nf) { free.hide(i); return; } f.u = (f.u + dt * f.v) % 1; const k = 0.5 - 0.5 * Math.cos(f.u * 6.2832), x = lerp(-2.9 + (i % 5) * 0.3, 1.25 + (i % 4) * 0.12, clamp((k - 0.12) / 0.76, 0, 1)); f.x = x; f.py = f.y + (x > X ? Math.sin(t * 1.3 + f.a) * 0.08 : 0); free.at(i, x, lerp(f.py, 1.65 + (f.py - 1.65) * 0.5, clamp((x + 0.8) / 2, 0, 1)), f.z * (x > 0.6 ? 0.6 : 1), 1); }); free.done();
      cracks.forEach((m, i) => { const v = clamp((loss() - 0.05 - i * 0.03) * 9, 0, 1); m.visible = v > 0.02; m.scale.z = 1; m.geometry.setDrawRange(0, Math.floor((m.geometry.index.count * v) / 6) * 6); }); ph.set(q, q, true, dt); grain.scale.setScalar(1 + 0.012 * Math.sin(t * 1.2));
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(q * 100, 0)} % of what it held when new`); s.read('b', 'About the same as before'); s.read('c', q > 0.9 ? 'Nearly as good as new' : q > 0.8 ? 'Runs down a little sooner' : 'Is worn: time for a new one'); s.read('d', p.cycles ? `About ${fmt(p.cycles / 250, p.cycles < 250 ? 1 : 0)} years at five full charges a week` : 'Fresh from the factory');
    },
    chart(ctx, w, h, c) { const L = Array.from({ length: 51 }, (_, i) => i * 30), { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 150, h: h - 38, xmax: 1500, ymin: 0.2, ymax: 1, grid: 2, c, xlabel: 'full charges, 0 to 1,500', series: [{ data: L.map((n) => [n, kept(n, false)]), color: p.hard ? c.muted : c.accent, width: 2.5 }, { data: L.map((n) => [n, kept(n, true)]), color: p.hard ? c.accent : c.muted, width: 2.5 }] }); for (const v of [1, 0.6, 0.2]) label(ctx, `${v * 100} %`, 46, my(v) + 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'treated gently', mx(1500) + 6, my(kept(1500, false)) + 4, { color: c.muted, size: 11 }); label(ctx, 'hot and full', mx(1500) + 6, my(kept(1500, true)) + 4, { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.cycles), my(q), 5, 0, 7); ctx.fill(); },
  };
}

// ---------- 3. in the cold ----------

/** Snow blown over the table, piled up against the phone and the thermometer. */
function drift(s) {
  const { THREE } = s, g = new THREE.PlaneGeometry(5.6, 3.6, s.low ? 40 : 110, s.low ? 26 : 70).rotateX(-Math.PI / 2), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), e = Math.max(0, 1 - ((x / 2.72) ** 2 + (z / 1.75) ** 2) * (1 + 0.16 * Math.sin(Math.atan2(z, x) * 5 + 1))), pile = 0.16 * Math.exp(-(((x + 0.42) / 0.75) ** 2) - ((z + 0.32) / 0.4) ** 2) + 0.12 * Math.exp(-(((x - 1.3) / 0.35) ** 2) - ((z - 0.1) / 0.3) ** 2); P.setY(i, e ? 0.17 * e ** 0.45 + pile + 0.045 * Math.sin(x * 3.1 + z * 2.3) * Math.sin(z * 4.2 - x) * e : -0.03); }
  g.computeVertexNormals(); return s.mesh(g, '#b7c7d4', { at: [-1.62, 0.005, 0.12], tex: 'snow', texSize: 1.2, side: 'double' });
}

function cold(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), L = [2.45, 2.05, 0], RL = 1.75;
  desk(s, root, 10.2, 4.2, 0.3); const snow = drift(s); root.add(snow); const ph = phone(s); ph.position.set(-2.05, 1.74, 0); ph.rotation.set(-0.08, 0.2, 0); root.add(ph, s.box(1.15, 0.16, 0.5, 'wood', { at: [-2.05, 0.08, -0.05], rot: [0, 0.2, 0] })); const th = thermometer(s, { h: 2.2 }); th.position.set(-0.35, 0, 0.25); root.add(th, s.lathe([[0.001, 0.09], [0.2, 0.09], [0.26, 0], [0.001, 0]], 'darkwood', { at: [-0.35, 0, 0.12] }));
  const flakes = s.many('ball', 90, 'white', { r: 0.045, seg: 1, cast: false }), FL = Array.from({ length: 90 }, () => [rand.range(-4.2, 0.4), rand() * 4.4, rand.range(-1.4, 1.4), rand() * 6]); root.add(flakes.mesh); const cloudy = s.tone('#b9cddb'); for (let i = 0; i < 90; i++) flakes.tint(i, cloudy);
  // The lens: liquid between the two sides, where ions arrive at the oxide.
  root.add(s.ring(RL, 0.055, 'gold', { at: [L[0], L[1], -0.5] }), s.lathe([[0.001, 0.12], [0.62, 0.12], [0.7, 0], [0.001, 0]], 'darkwood', { at: [L[0], 0, -0.6] }), s.cyl(0.07, 0.26, 'gold', { at: [L[0], 0.2, -0.6] }), s.cyl(RL, 0.05, 'ice', { at: [L[0], L[1], -0.75], rot: [Math.PI / 2, 0, 0], cast: false }), s.tube([[-1.35, 2.3, 0.1], [L[0] - RL, L[1], -0.4]], 0.012, 'muted', { cast: false }));
  const O = [], M = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) for (let d = 0; d < 2; d++) { const y = L[1] - 1.05 + r * 0.7, x = L[0] + 0.72 + c * 0.3, z = -0.35 + d * 0.32; if (Math.hypot(x - L[0], y - L[1]) > RL - 0.12) continue; M.push([x, y, z]); O.push([x + 0.09, y + 0.12, z + 0.05], [x - 0.09, y - 0.12, z - 0.05]); } const mo = s.many('ball', M.length, 'blue', { r: 0.1, seg: 2 }), oo = s.many('ball', O.length, 'red', { r: 0.11, seg: 2 }); M.forEach((q, i) => mo.at(i, ...q, 1)); O.forEach((q, i) => oo.at(i, ...q, 1)); mo.done(); oo.done(); root.add(mo.mesh, oo.mesh);
  const NI = 9, li = s.many('ball', NI, 'violet', { r: 0.12, seg: 3 }), coat = s.many('ball', NI * 4, 'teal', { r: 0.105, seg: 2, opacity: 0.85 }), I = Array.from({ length: NI }, (_, i) => ({ u: i / NI, row: i % 3, z: rand.range(-0.1, 0.25), a: rand() * 6 })); root.add(li.mesh, coat.mesh);
  const tag = s.label('', () => root.visible && [-2.05, 0.12, 0.8], { side: 'bottom' }); let clock = 1, T = 20, q = 0.4, awake = true, spin = 0, near = null;
  const volts = (temp, x = q) => ocv(x) - (p.video ? 1.8 : 0.2) * R25 * slow(temp);
  s.anchor('phone', () => root.visible && [-1.5, 3.05, 0.2]); s.anchor('gauge2', () => root.visible && [-2.1, 1.15, 0.25]); s.anchor('door', () => root.visible && [L[0] - 0.55, L[1] + 1.35, -0.3]); s.anchor('queue', () => root.visible && near);
  return {
    root,
    update(dt, t) {
      T += (p.temp - T) * Math.min(1, dt * 5); q += (p.left / 100 - q) * Math.min(1, dt * 6); const V = volts(T), f = slow(T); awake = V >= LOW; ph.set(q, 1, awake, dt); th.set(clamp((T + 25) / 70, 0, 1)); snow.visible = T < 3; const sn = Math.round(clamp((3 - T) * 9, 0, 90)); FL.forEach((o, i) => { if (i >= sn) { flakes.hide(i); return; } o[1] -= dt * 0.55; if (o[1] < 0) o[1] = 4.4; flakes.at(i, o[0] + Math.sin(t * 0.8 + o[3]) * 0.15, o[1], o[2], 1); }); flakes.done();
      const pace = awake ? (p.video ? 1 : 0.3) : 0.12; spin += dt / Math.sqrt(f); near = null; let best = 9;
      I.forEach((o, i) => { o.u += (dt * 0.2 * pace) / f ** 0.55; if (o.u > 1) { o.u -= 1; o.row = (o.row + 1) % 3; } const y0 = L[1] - 0.7 + o.row * 0.7, u = o.u, x = u < 0.4 ? lerp(L[0] - 1.35, L[0] + 0.22, u / 0.4) : u < 0.78 ? L[0] + 0.22 : lerp(L[0] + 0.22, L[0] + 1.25, (u - 0.78) / 0.22), y = u < 0.4 ? y0 + Math.sin(u * 14 + o.a) * 0.14 * (1 - u / 0.4) : y0, k = clamp(u * 14, 0, 1) * clamp((1 - u) * 9, 0, 1), off = clamp((u - 0.6) / 0.18, 0, 1), wob = Math.sin(spin * 3 + o.a) * 0.02;
        li.at(i, x + wob, y, o.z, k); if (u > 0.4 && u < 0.7 && Math.abs(u - 0.5) < best) { best = Math.abs(u - 0.5); near = [x, y, o.z + 0.1]; } for (let j = 0; j < 4; j++) { const a = j * 1.571 + spin * 0.7 + o.a, r = 0.2 + off * 0.55; coat.at(i * 4 + j, (u < 0.78 ? x : L[0] + 0.22) + Math.cos(a) * r - off * 0.3, y + Math.sin(a) * r, o.z + 0.03, k * (1 - off)); } }); li.done(); coat.done();
      if ((clock += dt) < 0.12) return; clock = 0; tag.set(awake ? `${fmt(q * 100, 0)} % left` : `off, with ${fmt(q * 100, 0)} % left`); s.read('a', `${fmt(q * 100, 0)} %`); s.read('b', `${fmt(Math.max(0, V), 2)} V under load, ${fmt(ocv(q), 2)} V at rest`); s.read('c', awake ? 'Runs' : 'Switches off: too few volts'); s.read('d', f > 1.15 ? `Find it ${fmt(f, 1)} times harder than at 25 °C` : 'Move easily');
    },
    chart(ctx, w, h, c) { const D = Array.from({ length: 31 }, (_, i) => [-20 + i * 2, clamp(volts(-20 + i * 2), 2.2, 4.4)]), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 160, h: h - 38, xmin: -20, xmax: 40, ymin: 2.2, ymax: 4.4, grid: 2, c, xlabel: 'temperature, −20 to 40 °C', series: [{ data: D, color: c.accent, width: 2.5 }, { data: [[-20, LOW], [40, LOW]], color: c.hot, dash: [4, 4], width: 1.5 }] }); label(ctx, 'phone needs this', mx(40) + 6, my(LOW) + 4, { color: c.hot, size: 11 }); label(ctx, 'it gets this', mx(40) + 6, my(volts(40)) + (Math.abs(volts(40) - LOW) > 0.4 ? 2 : volts(40) > LOW ? -8 : 17), { color: c.accent, size: 11 }); for (const v of [4.2, 3.3, 2.4]) label(ctx, `${v} V`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(T), my(clamp(volts(T), 2.2, 4.4)), 5, 0, 7); ctx.fill(); },
  };
}
