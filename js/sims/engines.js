// Heat and work. Three scenes: a four-stroke petrol engine cut open (its pressure is integrated over
// the cycle), a fridge with its refrigerant loop, and two houses heated with the same electricity.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

export default {
  id: 'engines',
  label: 'A petrol engine cut open, with a piston, a spinning crank, two valves and gas particles in the cylinder',
  shadow: 7,
  views: {
    home: { from: [3.6, 7, 15.4], at: [0.1, 4, 0], tall: true },
    engine: { from: [3.6, 7, 15.4], at: [0.1, 4, 0], tall: true },
    chamber: { from: [1.7, 6.9, 8.4], at: [0, 5.6, 0] },
    crank: { from: [3.2, 3.3, 9.4], at: [0, 2.2, 0] },
    fridge: { from: [1.7, 4.4, 12], at: [0.75, 2.4, 0] },
    inside: { from: [-0.6, 3.9, 7.2], at: [-1.4, 2.9, 0] },
    outside: { from: [3.8, 3.1, 8.4], at: [2.3, 2.2, 0] },
    valve: { from: [0.9, 4.3, 5.4], at: [0.25, 3.7, 0] },
    pump: { from: [1.7, 4.6, 14], at: [0.6, 1.75, 0] },
    unit: { from: [6.8, 3, 7.8], at: [4.7, 1.3, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'engine', options: [{ value: 'engine', label: 'Engine' }, { value: 'fridge', label: 'Fridge' }, { value: 'pump', label: 'Heat pump' }] },
    speed: { label: 'Turns per second (slow motion)', min: 0, max: 1.2, step: 0.01, value: 0.35, digits: 2, when: (p) => p.mode === 'engine' },
    ratio: { label: 'Squeeze (compression ratio)', min: 4, max: 14, step: 1, value: 10, when: (p) => p.mode === 'engine' },
    spark: { label: 'Spark plug', value: true, when: (p) => p.mode === 'engine' },
    comp: { label: 'Compressor switched on', value: true, when: (p) => p.mode === 'fridge' },
    door: { label: 'Door open', value: false, when: (p) => p.mode === 'fridge' },
    out: { label: 'Outdoor temperature', min: -20, max: 15, step: 1, value: 5, unit: '°C', when: (p) => p.mode === 'pump' },
    flow: { label: 'Water in the radiators', min: 30, max: 65, step: 1, value: 45, unit: '°C', when: (p) => p.mode === 'pump' },
  },
  actions: { suck: 'Suck in', squeeze: 'Squeeze', bang: 'Push', blow: 'Blow out', warm: 'Put warm food in the fridge', again: 'Start again' },
  readouts: { a: 'Now', b: 'Energy in', c: 'Energy out', d: 'In short' },
  notes: {
    piston: { title: 'Piston', text: 'The hot gas pushes it down. That push is where the motion comes from.' },
    crank: { title: 'Crankshaft', text: 'It turns up-and-down into round and round, like your leg on a bicycle pedal.' },
    coldCoil: { title: 'Cold coil', text: 'Inside this pipe a liquid boils at about −20 °C and takes the heat for that from the fridge.' },
    hotCoil: { title: 'Warm grid', text: 'It normally sits at the back of the fridge. Here it is moved to the side so that you can see it.' },
    heater: { title: 'Electric heater', text: 'It turns every bit of electricity into heat. More than one for one is impossible for it.' },
    unit: { title: 'Outdoor unit', text: 'A fan pulls outdoor air past a cold pipe. The air leaves a few degrees colder.' },
  },
  anchors: ['intake', 'exhaust', 'plug', 'gas', 'wheel', 'food', 'compressor', 'narrow', 'kitchen', 'door', 'pile', 'onePile', 'air', 'wire'],
  chart: { height: 140, label: 'Chart for the scene: pressure in the cylinder, temperatures, or heat for each unit of electricity' },

  build(s) {
    const { p } = s;
    s.ground(-0.12);
    const scenes = { engine: engine(s), fridge: fridge(s), pump: houses(s) };
    const stroke = (deg) => { if (p.mode !== 'engine') s.set('mode', 'engine'); scenes.engine.start(deg); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, ratio() { scenes.engine.solve(); }, spark() { scenes.engine.solve(); } },
      act: { warm() { if (p.mode !== 'fridge') s.set('mode', 'fridge'); scenes.fridge.start(); }, suck: () => stroke(20), squeeze: () => stroke(215), bang: () => stroke(342), blow: () => stroke(550), again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. four-stroke engine ----------

function engine(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5);
  const YC = 1.35, RC = 0.95, L = 2.5, BORE = 1.35, G = 1.33, N = 84, TOP = YC + RC + L + 0.35;
  const pin = (a) => YC + RC * Math.cos(a) + Math.sqrt(L * L - (RC * Math.sin(a)) ** 2); // crank angle a, 0 = top
  // Pressure (bar), volume (1 = largest) and temperature (K) for 720 degrees of crank angle.
  let P = [], V = [], T = [], eff = 0;
  const solve = () => {
    const r = p.ratio, vol = (d) => { const x = (pin((d * TAU) / 360) - pin(Math.PI)) / (2 * RC); return 1 - x * (1 - 1 / r); };
    const heat = p.spark ? 2150 : 0, burn = (d) => { const u = clamp((d - 345) / 50, 0, 1); return 1 - Math.exp(-5 * u ** 3); }; // Wiebe curve: the flame needs 50° of crank angle
    let t = 320, work = 0, prev = 1; P = []; V = []; T = [];
    for (let d = 0; d < 720; d++) {
      const v = vol(d); V[d] = v;
      if (d <= 180) { t = 320; P[d] = 1 - 0.12 * Math.sin((d * Math.PI) / 180); } else if (d <= 540) {
        const v0 = V[d - 1]; t *= (v0 / v) ** (G - 1); t += heat * (burn(d) - burn(d - 1)); if (d > 350) t -= (t - 450) * 0.0045; // some heat leaks into the cylinder wall
        P[d] = (t / 320) / v; work += ((P[d] + prev) / 2) * (v - v0);
      } else { t += (Math.min(t, 900) - t) * 0.03; P[d] = 1 + (P[540] - 1) * Math.exp(-(d - 540) / 12) + 0.12 * Math.sin(((d - 540) * Math.PI) / 180); }
      prev = P[d]; T[d] = t;
    }
    eff = heat ? work / ((heat / 320) / (G - 1)) : 0; // work ÷ heat released, both in units of bar × volume
  };
  solve();
  // The whole engine is lifted a little, so that the flywheel clears the wooden stand.
  const UP = 0.42; root.position.y = UP;
  const cutTone = '#ab4a3e', cast = { tex: 'concrete', texSize: 1.3, metal: 0.35, rough: 0.62 }; // cut faces are painted red, as on engines cut open for a museum
  const plate = (outer, depth, name, { holes = [], bevel = 0, ...o } = {}) => { const v = (q) => q.map(([x, y]) => new THREE.Vector2(x, y)), sh = new THREE.Shape(v(outer)); holes.forEach((q) => sh.holes.push(new THREE.Path(v(q)))); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return s.mesh(g, name, o); };
  const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), circle = (cx, cy, r, n = 28) => arc(cx, cy, r, 0, TAU, n).slice(0, -1);
  const soft = (pts, n = 6) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints((pts.length - 1) * n).map((v) => [v.x, v.y]), mirror = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
  // Crank shaft: two cheeks with counterweights, the pin between them, and the flywheel with its toothed ring behind.
  const shaft = s.group(); shaft.position.y = YC; root.add(shaft); const lying = { rot: [Math.PI / 2, 0, 0] };
  const teeth = Array.from({ length: 96 * 4 }, (_, i) => { const a = (i / 384) * TAU, r = i % 4 < 2 ? 1.6 : 1.53; return [Math.cos(a) * r, Math.sin(a) * r]; });
  shaft.add(plate(teeth, 0.14, 'iron', { at: [0, 0, -1.78], holes: Array.from({ length: 6 }, (_, i) => circle(Math.cos((i / 6) * TAU) * 0.86, Math.sin((i / 6) * TAU) * 0.86, 0.27)) }), s.ring(1.36, 0.13, 'iron', { at: [0, 0, -1.72] }), s.cyl(0.46, 0.4, 'iron', { ...lying, at: [0, 0, -1.72] }), s.cyl(0.075, 0.05, 'warn', { ...lying, at: [0, 1.36, -1.585] }));
  for (let i = 0; i < 6; i++) shaft.add(s.cyl(0.055, 0.06, 'steel', { ...lying, seg: 6, at: [Math.cos(i * 1.047) * 0.34, Math.sin(i * 1.047) * 0.34, -1.5] }));
  const cheek = [...arc(0, RC, 0.37, -0.35, Math.PI + 0.35, 18), [-0.46, 0.18], ...arc(0, 0, 1.06, Math.PI + 0.42, TAU - 0.42, 24), [0.46, 0.18]];
  for (const z of [-0.38, 0.38]) shaft.add(plate(cheek, 0.2, 'iron', { bevel: 0.035, at: [0, 0, z], metal: 0.6, rough: 0.42 }));
  shaft.add(s.cyl(0.24, 2.0, 'steel', { ...lying, at: [0, 0, -1.3], rough: 0.2 }), s.cyl(0.24, 1.1, 'steel', { ...lying, at: [0, 0, 1.0], rough: 0.2 }), s.cyl(0.2, 0.9, 'steel', { ...lying, at: [0, RC, 0], rough: 0.2 }), s.cyl(0.2, 0.06, 'iron', { ...lying, at: [0, 0, 1.56], seg: 6 }));
  // Housing: one casting behind the cut, open at the front, with a bearing for the shaft and oil in its sump.
  const outside = [...soft([[-2.02, 2.78], [-2.02, 2.55], [-1.86, 2.36], [-1.88, 1.6], [-1.78, 0.9], [-1.42, 0.2], [-1.2, -0.05], [-1.16, -0.2]]), ...soft([[1.16, -0.2], [1.2, -0.05], [1.42, 0.2], [1.78, 0.9], [1.88, 1.6], [1.86, 2.36], [2.02, 2.55], [2.02, 2.78]])];
  const inside = [...soft([[1.4, 2.78], [1.4, 2.6], [1.62, 2.3], [1.66, 1.6], [1.56, 0.95], [1.22, 0.3], [1.04, 0.08], [0.9, -0.06]]), ...soft([[-0.9, -0.06], [-1.04, 0.08], [-1.22, 0.3], [-1.56, 0.95], [-1.66, 1.6], [-1.62, 2.3], [-1.4, 2.6], [-1.4, 2.78]])];
  root.add(plate([...outside, ...inside], 1.25, 'zinc', { ...cast, at: [0, 0, -0.64] }), plate([...outside, ...inside], 0.02, cutTone, { at: [0, 0, -0.004], cast: false }), s.box(1.86, 0.17, 1.16, '#a8722c', { r: 0, at: [0, 0.02, -0.64], opacity: 0.85, rough: 0.08, cast: false }));
  const saddle = [[-0.95, -0.15], [-0.62, 0.55], ...arc(0, YC, 0.46, Math.PI + 0.55, -0.55, 24), [0.62, 0.55], [0.95, -0.15]];
  root.add(plate(saddle, 0.22, 'zinc', { ...cast, at: [0, 0, -1.12], holes: [circle(0, YC, 0.25)] }), plate([[-0.42, -0.2], [-0.3, 0.55], ...arc(0, YC, 0.4, Math.PI + 0.7, -0.7, 24), [0.3, 0.55], [0.42, -0.2]], 0.2, 'zinc', { ...cast, bevel: 0.02, at: [0, 0, 1.02], holes: [circle(0, YC, 0.25)] }));
  for (const z of [-1.12, 1.02]) root.add(plate(circle(0, YC, 0.31), 0.27, 'copper', { at: [0, 0, z], holes: [circle(0, YC, 0.25)] }));
  root.add(s.box(4.9, 0.3, 4.3, 'darkwood', { r: 0.05, at: [0, -0.39, -0.45] }), s.box(3.3, 0.07, 0.42, 'iron', { at: [0, -0.215, -0.64] }), s.box(1.1, 0.07, 0.5, 'iron', { at: [0, -0.215, 1.02] })); for (const [x, z] of [[-1.5, -0.64], [1.5, -0.64], [-0.46, 1.02], [0.46, 1.02]]) root.add(s.cyl(0.075, 0.07, 'steel', { at: [x, -0.16, z], seg: 6 }));
  // Connecting rod: a forged bar, thin in the middle and thick at its edges, with bronze in both eyes.
  const shank = [...arc(0, 0, 0.43, 2.35, TAU + 0.79, 26), [0.2, 0.62], [0.13, L - 0.42], ...arc(0, L, 0.29, -0.9, Math.PI + 0.9, 22), [-0.13, L - 0.42], [-0.2, 0.62]], rod = s.group(plate(shank, 0.12, 'steel', { rough: 0.42, holes: [circle(0, 0, 0.27), circle(0, L, 0.18)] })); root.add(rod);
  for (const k of [-1, 1]) rod.add(plate([[k * 0.3, 0.36], [k * 0.19, 0.66], [k * 0.125, L - 0.3], [k * 0.055, L - 0.3], [k * 0.11, 0.62], [k * 0.12, 0.42]], 0.25, 'steel', { rough: 0.42, bevel: 0.012 }), s.cyl(0.055, 0.34, 'iron', { at: [k * 0.36, -0.05, 0] }), s.cyl(0.075, 0.08, 'iron', { at: [k * 0.36, -0.24, 0], seg: 6 }));
  rod.add(plate(circle(0, 0, 0.42), 0.26, 'steel', { rough: 0.42, bevel: 0.012, holes: [circle(0, 0, 0.27)] }), plate(circle(0, 0, 0.27), 0.29, 'copper', { holes: [circle(0, 0, 0.2)] }), plate(circle(0, L, 0.28), 0.26, 'steel', { rough: 0.42, holes: [circle(0, L, 0.18)] }));
  // Piston: light alloy with three grooves for its rings and a skirt; its pin shows in front.
  const R = BORE - 0.03, groove = (y) => [[R, y + 0.035], [R - 0.05, y + 0.035], [R - 0.05, y - 0.035], [R, y - 0.035]];
  const piston = s.group(s.lathe([[0, 0.29], [0.78, 0.29], [0.92, 0.35], [R - 0.03, 0.35], [R, 0.32], ...groove(0.24), ...groove(0.12), ...groove(0), [R, -0.36], [R - 0.03, -0.4], [R - 0.14, -0.4], [R - 0.14, -0.1], [0, -0.1]], 'zinc', { metal: 0.8, rough: 0.32, seg: 72 })); root.add(piston);
  for (const y of [0.24, 0.12, 0]) piston.add(s.ring(BORE - 0.028, 0.027, 'iron', { at: [0, y, 0], ...lying })); piston.add(s.cyl(0.19, 0.1, 'steel', { ...lying, at: [0, -0.2, R - 0.035], rough: 0.2 }), s.ring(0.205, 0.022, 'black', { at: [0, -0.2, R + 0.004] }));
  // Cylinder: a smooth steel sleeve in a casting with cooling fins. The front half is cut away.
  const half = { from: Math.PI * 0.5, arc: Math.PI }, HI = TOP + 0.62, fins = [[2.02, 2.79], [2.02, 2.96], [1.72, 3.0]]; for (let y = 3.16; y < HI - 0.35; y += 0.27) fins.push([1.68, y], [2.04, y + 0.03], [2.07, y + 0.055], [2.04, y + 0.08], [1.68, y + 0.115]); fins.push([1.72, HI - 0.2], [2.02, HI - 0.17], [2.02, HI]);
  const barrel = [[1.46, HI], [1.46, 2.79], ...fins, [1.46, HI]]; root.add(s.lathe([[1.36, 2.62], [1.46, 2.62], [1.46, HI], [1.36, HI], [1.36, 2.62]], 'steel', { ...half, rough: 0.26, seg: 64 }), s.lathe(barrel, 'zinc', { ...half, ...cast, seg: 64 }));
  for (const k of [-1, 1]) root.add(plate(barrel.slice(0, -1).map(([x, y]) => [k * x, y]), 0.02, cutTone, { cast: false }), plate([[k * 1.36, 2.62], [k * 1.46, 2.62], [k * 1.46, HI], [k * 1.36, HI]], 0.03, 'steel', { cast: false }));
  // Head: cut through both ports. The fresh mixture comes in on the left, the exhaust leaves on the right.
  const head = s.group(); root.add(head); const port = [[0.62, 0.02], [0.62, 0.26], [0.76, 0.6], [1.18, 0.86], [1.98, 0.92]], W = 0.27, mid = soft(port, 8), side = (d) => mid.map(([x, y], i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * d, y + ((b[0] - a[0]) / l) * d]; });
  const upper = side(W), lower = side(-W), core = [...mirror(upper), ...upper, [1.98, 1.3], [1.86, 1.36], [-1.86, 1.36], [-1.98, 1.3]], flank = [...lower, [1.98, 0.5], [1.352, 0.5], [1.352, 0.02]];
  for (const q of [core, flank, mirror(flank)]) head.add(plate(q, 1.3, 'zinc', { ...cast, at: [0, 0, -0.66] }), plate(q, 0.02, cutTone, { at: [0, 0, -0.002], cast: false }));
  // Half pipes behind the cut: ports, then the two manifolds.
  const gutter = (pts, r, name, o) => { const line = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'), n = pts.length * 9, m = 14, P = [], I = []; for (let i = 0; i <= n; i++) { const c = line.getPoint(i / n), t = line.getTangent(i / n), q = Array.isArray(r) ? lerp(r[0], r[1], i / n) : r; for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI; P.push(c.x - t.y * Math.cos(a) * q, c.y + t.x * Math.cos(a) * q, -Math.sin(a) * q); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return s.mesh(g, name, { side: 'double', ...o }); };
  for (const [k, name, metal] of [[-1, 'sky', 'zinc'], [1, '#d98a5a', '#7d5a48']]) {
    const flip = (q) => q.map(([x, y]) => [k * x, y]), run = flip([[1.98, 0.92], [2.4, 0.93], [2.75, 0.98], [3.05, 1.12]]); head.add(gutter(flip(port), W, name, { rough: 0.55, cast: false }), gutter(run, W, name, { rough: 0.55, cast: false }), gutter(run, W + 0.08, metal, { ...cast, side: 'double' }));
    for (const d of [W + 0.04, -W - 0.04]) head.add(s.tube(soft(run, 4).map(([x, y], i, a) => { const [u, v] = [a[Math.max(0, i - 1)], a[Math.min(a.length - 1, i + 1)]], l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [x - ((v[1] - u[1]) / l) * d, y + ((v[0] - u[0]) / l) * d, 0]; }), 0.042, cutTone, { cast: false }));
    for (const y of [0.52, 1.3]) head.add(s.box(0.1, 0.13, 0.95, metal, { ...cast, at: [k * 2.04, y - (y > 1 ? 0.03 : -0.02), -0.42] }));
  }
  // Valves with springs, each opened by the lobe of a cam. The lobe is shaped so that it always touches the stem.
  const LIFT = 0.34, ways = [-1, 1].map((k) => new THREE.CatmullRomCurve3([[0.62, -0.15, 0.02], [0.62, 0.26, -0.04], [0.76, 0.6, -0.08], [1.18, 0.86, -0.1], [1.98, 0.92, -0.1], [2.6, 0.95, -0.1], [3.1, 1.14, -0.1]].map(([x, y, z]) => new THREE.Vector3(k * x, y, z))));
  const valves = [-1, 1].map((k) => {
    const v = s.group(s.lathe([[0, -0.035], [0.36, -0.035], [0.4, -0.02], [0.41, 0.02], [0.33, 0.07], [0.17, 0.12], [0.08, 0.22], [0.055, 0.36], [0.055, 1.98], [0, 1.98]], 'steel', { rough: 0.22, seg: 40 }), s.lathe([[0.05, 1.84], [0.2, 1.84], [0.21, 1.89], [0.12, 1.93], [0.05, 1.93]], 'iron')); v.position.set(k * 0.62, 0, 0.02); head.add(v);
    const coil = s.tube(Array.from({ length: 67 }, (_, i) => [Math.cos((i / 12) * TAU) * 0.15, i / 66, Math.sin((i / 12) * TAU) * 0.15]), 0.026, 'steel', { seg: 200 }); coil.position.set(k * 0.62, 1.36, 0.02); head.add(coil, s.cyl(0.21, 0.05, 'iron', { at: [k * 0.62, 1.375, 0.02] }), s.ring(0.4, 0.03, 'steel', { at: [k * 0.62, 0.005, 0.02], ...lying, rough: 0.25 }));
    const cam = s.group(plate(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * TAU, f = a > Math.PI ? a - TAU : a, r = 0.24 + LIFT * (Math.abs(f) < Math.PI / 4 ? Math.cos(2 * f) : 0); return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.2, 'steel', { rough: 0.25, bevel: 0.012 }), s.cyl(0.11, 1.5, 'steel', { ...lying, at: [0, 0, -0.55] })); cam.position.set(k * 0.62, 2.23, 0.02); head.add(cam);
    head.add(plate([[-0.24, 1.36], [-0.17, 2.1], ...arc(0, 2.23, 0.21, Math.PI + 0.5, -0.5, 16), [0.17, 2.1], [0.24, 1.36]].map(([x, y]) => [x + k * 0.62, y]), 0.16, 'zinc', { ...cast, at: [0, 0, -0.95] })); return { v, cam, coil, k };
  });
  // Spark plug: thread, nut, ribbed white insulator, rubber cap with its cable.
  head.add(s.lathe([[0, -0.02], [0.03, -0.02], [0.03, 0.02], [0.1, 0.02], [0.1, 0.34], [0.17, 0.38], [0.17, 0.5], [0.12, 0.54], [0, 0.54]], 'steel', { at: [0, 0, 0.02], rough: 0.3 }), s.lathe([[0.11, 0.53], [0.11, 0.66], ...[0, 1, 2, 3].flatMap((i) => [[0.115, 0.7 + i * 0.08], [0.09, 0.735 + i * 0.08]]), [0.08, 1.06], [0, 1.06]], 'white', { at: [0, 0, 0.02], rough: 0.2 }), s.lathe([[0.105, 1.02], [0.11, 1.3], [0.08, 1.4], [0, 1.42]], 'black', { at: [0, 0, 0.02] }), s.tube([[0, 1.36, 0.02], [0, 1.75, -0.02], [0.02, 2.3, -0.5], [0.3, 2.45, -1.2], [0.7, 1.9, -1.9]], 0.05, 'black'), s.tube([[0.09, 0.03, 0.02], [0.1, -0.06, 0.02], [0.05, -0.09, 0.02], [-0.02, -0.09, 0.02]], 0.018, 'steel'));
  const flash = s.glow('yellow', 1.5, { opacity: 0.9 }); flash.position.set(0, -0.12, 0.25); head.add(flash);
  const gas = s.many('ball', N, 'sky', { r: 0.085, cast: false }); root.add(gas.mesh);
  const Q = Array.from({ length: N }, (_, i) => ({ x: 0, z: 0, u: 0.5, vx: rand.gauss(), vz: rand.gauss(), vu: rand.gauss(), k: (i + 0.5) / N, w: rand.range(0, 0.5), fuel: i % 6 === 0 }));
  const put = (q) => { const r = Math.sqrt(rand()) * 1.2, a = rand() * TAU; q.x = Math.cos(a) * r; q.z = Math.sin(a) * r * 0.95; q.u = rand(); }; Q.forEach(put);
  const push = [-0.55, 0.55].map((x) => { const a = s.arrow('hot', { r: 0.07 }); root.add(a); return [a, x]; });
  const names = ['1. Suck in', '2. Squeeze', '3. Bang: push', '4. Blow out'], tag = s.label('', () => root.visible && [2.1, 4.3 + UP, 0.6], { side: 'right', tone: 'hot' });
  s.label('air and fuel', () => root.visible && [-2.7, UP + head.position.y + 1.5, 0], { side: 'top', plain: true }); s.label('exhaust gas', () => root.visible && [2.7, UP + head.position.y + 1.5, 0], { side: 'top', plain: true });
  let deg = 0, clock = 0, crown = 4;
  const at = (x, y, z) => () => root.visible && [x, UP + (typeof y === 'function' ? y() : y), z];
  s.anchor('piston', at(-0.7, () => crown - 0.5, 1.1)); s.anchor('crank', at(0.35, 1.2, 0.5)); s.anchor('wheel', at(1.12, 2.2, -1.6)); s.anchor('gas', at(0.3, () => (crown + head.position.y) / 2, 0.6)); s.anchor('intake', at(-1.05, () => head.position.y + 0.78, 0.02)); s.anchor('exhaust', at(2.1, () => head.position.y + 0.93, 0.02)); s.anchor('plug', at(0, () => head.position.y + 0.85, 0.25));
  const cool = s.tone('sky'), green = s.tone('green'), hot = s.tone('orange'), red = s.tone('hot'), grey = s.tone('grey'), mix = new THREE.Color(), pos = new THREE.Vector3();
  return {
    root, solve,
    start(from = 0) { deg = from; solve(); clock = 1; },
    update(dt) {
      deg = (deg + p.speed * 360 * dt) % 720; const i = Math.floor(deg), a = (deg * TAU) / 360, st = Math.floor(deg / 180), y = pin(a);
      shaft.rotation.z = -a; const cx = RC * Math.sin(a), cy = YC + RC * Math.cos(a); rod.position.set(cx, cy, 0); rod.rotation.z = Math.atan2(cx, y - cy); piston.position.y = y; crown = y + 0.35;
      head.position.y = TOP + (2 * RC) / (p.ratio - 1);
      const lift = [st === 0 ? Math.sin(a) : 0, st === 3 ? Math.sin(((deg - 540) * TAU) / 360) : 0]; valves.forEach((o, k) => { const down = LIFT * Math.max(0, lift[k]); o.v.position.y = -down; o.coil.scale.y = 0.48 - down; o.cam.rotation.z = -((deg - (k ? 630 : 90)) / 2) * (TAU / 360) + Math.PI; });
      const spark = p.spark && deg > 345 && deg < 372; flash.visible = spark && !s.calm; flash.material.opacity = 0.9;
      const Tn = T[i], v = 0.5 * Math.sqrt(Tn / 320), room = head.position.y - 0.12 - crown - 0.09, full = (crown - pin(Math.PI) - 0.35) / (2 * RC); // full: 1 at the top, 0 at the bottom
      Q.forEach((q, n) => {
        const inn = st === 0 ? clamp((1 - full) * 1.25 - q.k * 0.95, 0, 0.3) / 0.3 : 1, gone = st === 3 ? clamp(full * 1.25 - q.k * 0.95, 0, 0.3) / 0.3 : 0;
        const slow = p.speed ? clamp(p.speed * 3, 0.3, 1) : 0; q.x += q.vx * v * dt * slow; q.z += q.vz * v * dt * slow; q.u += (q.vu * v * dt * slow) / Math.max(0.35, room);
        const r = Math.hypot(q.x, q.z); if (r > 1.24) { const nx = q.x / r, nz = q.z / r, d = q.vx * nx + q.vz * nz; if (d > 0) { q.vx -= 2 * d * nx; q.vz -= 2 * d * nz; } q.x = nx * 1.24; q.z = nz * 1.24; } if (q.u < 0) { q.u = 0; q.vu = Math.abs(q.vu); } if (q.u > 1) { q.u = 1; q.vu = -Math.abs(q.vu); }
        let x = q.x, z = q.z, yy = crown + 0.09 + q.u * Math.max(0, room), k = 1;
        if (inn < 1) { if (inn <= 0) return gas.hide(n); ways[0].getPoint(1 - Math.min(1, inn * 1.4), pos); const e = clamp((inn - 0.71) / 0.29, 0, 1); x += (pos.x - x) * (1 - e); z += (pos.z - z) * (1 - e); yy += (pos.y + head.position.y - yy) * (1 - e); k = Math.min(1, inn * 4); }
        if (gone > 0) { if (gone >= 1) return gas.hide(n); ways[1].getPoint(clamp((gone - 0.3) / 0.7, 0, 1), pos); const e = clamp(gone / 0.3, 0, 1); x += (pos.x - x) * e; z += (pos.z - z) * e; yy += (pos.y + head.position.y - yy) * e; k = Math.min(1, (1 - gone) * 4); }
        const burnt = p.spark && deg > 347 && Math.hypot(q.x, q.z) < ((deg - 345) / 45) * 1.35; // the flame spreads out from the plug
        if (burnt) mix.lerpColors(red, hot, clamp((Tn - 900) / 1500, 0, 1)); else mix.copy(q.fuel ? green : cool); if (st === 3 && p.spark) mix.lerpColors(red, grey, clamp((deg - 540) / 130, 0, 1)); gas.tint(n, mix);
        return gas.at(n, x, yy, z, k);
      }); gas.done();
      const F = st === 2 ? clamp(P[i] / 60, 0, 1) : 0; push.forEach(([q, x]) => { q.set([x, crown + 0.95 * F + 0.18, 0.95], [x, crown + 0.02, 0.95]); q.visible = F > 0.03; });
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.set(names[st]); s.read('a', `${names[st].slice(3)}: ${fmt(P[i], P[i] < 10 ? 1 : 0)} × air pressure`); s.read('b', p.spark ? '100 % from burning fuel' : 'None: the fuel does not burn'); s.read('c', `${fmt(eff * 100)} % pushes the piston, the rest leaves as heat`); s.read('d', p.spark ? `Peak ${fmt(Math.max(...P))} × air pressure` : 'A starter motor has to turn it');
    },
    chart(ctx, w, h, c) {
      const top = 90, d = V.map((v, i) => [v, P[i]]), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 0, xmax: 1.02, ymax: top, c, xlabel: 'room above the piston', series: [{ data: d.slice(180, 361), color: c.cold, width: 2.5 }, { data: d.slice(360, 541), color: c.hot, width: 2.5 }, { data: [...d.slice(541), ...d.slice(0, 180)], color: c.muted, width: 1.5 }] });
      for (const v of [0, 40, 80]) label(ctx, `${v} ×`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'pressure in the cylinder', mx(0.4), my(top) + 12, { color: c.muted, size: 11 }); label(ctx, 'push', mx(0.5), my(P[430] || 0) - 8, { color: c.hot, size: 12 });
      const i = Math.floor(deg); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(V[i]), my(P[i]), 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 2. fridge ----------

function fridge(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), Z = -0.35;
  // Cabinet: thick insulated walls, a see-through door. The coil on the back wall is the cold end of the loop.
  const X0 = -3.05, X1 = -0.05, H = 4.5;
  root.add(s.box(X1 - X0, H, 0.22, 'white', { at: [(X0 + X1) / 2, H / 2 + 0.1, -0.95] }), s.box(0.2, H, 1.9, 'white', { at: [X0, H / 2 + 0.1, -0.1] }), s.box(0.2, H, 1.9, 'white', { at: [X1, H / 2 + 0.1, -0.1] }), s.box(X1 - X0 + 0.2, 0.2, 1.9, 'white', { at: [(X0 + X1) / 2, H + 0.1, -0.1] }), s.box(X1 - X0 + 0.2, 0.2, 1.9, 'white', { at: [(X0 + X1) / 2, 0.1, -0.1] }));
  for (const y of [1.05, 2.05]) root.add(s.box(X1 - X0 - 0.25, 0.05, 1.5, 'glass', { at: [(X0 + X1) / 2, y, -0.05], opacity: 0.55 }));
  const door = s.group(s.box(X1 - X0 + 0.1, H, 0.07, 'glass', { at: [(X1 - X0) / 2, H / 2 + 0.1, 0], opacity: 0.16, cast: false }), ...[[(X1 - X0) / 2, 0.16, X1 - X0 + 0.15, 0.12], [(X1 - X0) / 2, H + 0.04, X1 - X0 + 0.15, 0.12]].map(([x, y, w, h]) => s.box(w, h, 0.12, 'white', { at: [x, y, 0] })), s.box(0.12, H, 0.12, 'white', { at: [0, H / 2 + 0.1, 0] }), s.box(0.12, H, 0.12, 'white', { at: [X1 - X0, H / 2 + 0.1, 0] }), s.box(0.09, 0.9, 0.14, 'steel', { at: [X1 - X0 - 0.12, 2.3, 0.12] })); door.position.set(X0, 0, 0.92); root.add(door);
  // Food
  const milk = s.group(s.box(0.42, 0.62, 0.42, 'white', { at: [0, 0.31, 0] }), s.box(0.43, 0.22, 0.43, 'accent', { at: [0, 0.3, 0] }), s.extrude([[-0.21, 0], [0.21, 0], [0, 0.22]], 0.4, 'white', { at: [0, 0.62, 0] })); milk.position.set(-2.55, 1.08, 0.1);
  const apple = (x, y, z, c) => s.group(s.blob(0.2, c, { bump: 0.05, seed: 2, at: [0, 0.19, 0] }), s.cyl(0.02, 0.14, 'darkwood', { at: [0.02, 0.42, 0] })).translateX(x).translateY(y).translateZ(z);
  root.add(milk, apple(-1.85, 1.08, 0.2, 'red'), apple(-1.45, 1.08, 0, 'red'), apple(-1.35, 1.08, 0.45, 'green'), s.extrude([[0, 0], [0.8, 0], [0, 0.42]], 0.4, 'yellow', { at: [-0.95, 1.08, -0.1] }), s.blob(0.36, 'leaf', { bump: 0.25, seed: 4, seg: 3, at: [-2.4, 0.52, 0.15] }), s.blob(0.3, 'orange', { bump: 0.06, seed: 6, squash: [1, 0.85, 1], at: [-1.55, 0.45, 0.2] }), s.cyl(0.24, 0.42, 'glass', { at: [-0.7, 0.42, 0.15], opacity: 0.7 }), s.cyl(0.25, 0.08, 'red', { at: [-0.7, 0.66, 0.15] }));
  // The refrigerant loop. [point, …] with the property zones: how dense and how warm the fluid is.
  const pts = [], zone = []; const add = (z, ...q) => q.forEach((v) => { pts.push(new THREE.Vector3(v[0], v[1], v[2] ?? Z)); zone.push(z); });
  const rows = [4.05, 3.7, 3.35, 3, 2.65]; rows.forEach((y, i) => { const l = -2.65, r = -0.5; add(0, ...(i % 2 ? [[l, y, -0.68], [r, y, -0.68]] : [[r, y, -0.68], [l, y, -0.68]])); }); // 0 evaporator (ends at the left)
  add(1, [-2.65, 2.35, -0.68], [-0.4, 2.35, -0.68], [0.4, 2.35, -0.5], [0.4, 0.6, -0.1], [1.3, 0.6, 0]); // 1 cold gas to the compressor
  add(2, [2.3, 0.6, 0], [4.15, 0.6, 0], [4.15, 3.95, 0]); // 2 hot gas
  [3.95, 3.55, 3.15, 2.75, 2.35, 1.95].forEach((y, i) => add(3, ...(i % 2 ? [[1.45, y, 0], [3.75, y, 0]] : [[3.75, y, 0], [1.45, y, 0]]))); // 3 condenser
  add(4, [3.75, 1.5, 0], [0.95, 1.5, 0], [0.95, 4.05, 0], [0.7, 4.05, -0.1]); // 4 warm liquid
  add(5, [-0.2, 4.05, -0.6]); // 5 through the narrow tube, back into the cold coil
  const seg = [0]; for (let i = 1; i <= pts.length; i++) seg.push(seg[i - 1] + pts[i % pts.length].distanceTo(pts[i - 1])); const LEN = seg[pts.length];
  const spot = (d, out) => { let i = 0; while (i < pts.length - 1 && seg[i + 1] < d) i++; const f = (d - seg[i]) / Math.max(1e-6, seg[i + 1] - seg[i]); out.lerpVectors(pts[i], pts[(i + 1) % pts.length], f); return zone[i]; };
  const range = zone.reduce((o, z, i) => { o[z] = [Math.min(o[z]?.[0] ?? 1e9, seg[i]), Math.max(o[z]?.[1] ?? 0, seg[i + 1])]; return o; }, []);
  const [e0, e1] = range[0], [c0, c1] = range[3]; const dens = (d, z) => (z === 0 ? 1 - 0.78 * ((d - e0) / (e1 - e0)) : z === 1 ? 0.22 : z === 2 ? 0.42 : z === 3 ? 0.42 + 0.58 * ((d - c0) / (c1 - c0)) : 1), warm = (d, z) => [-20, -8, 62, 62 - 24 * Math.min(1, ((d - c0) / (c1 - c0)) * 4), 36, 36][z];
  // The same mass passes every point each second, so thin gas has to move faster than dense liquid.
  const M = 900, cum = [0], tmp = new THREE.Vector3(); for (let i = 1; i <= M; i++) { const d = ((i - 0.5) / M) * LEN; cum.push(cum[i - 1] + dens(d, spot(d, tmp))); }
  const inv = (m) => { const q = m * cum[M]; let a = 0, b = M; while (b - a > 1) { const c = (a + b) >> 1; if (cum[c] > q) b = c; else a = c; } return ((a + (q - cum[a]) / (cum[b] - cum[a])) / M) * LEN; };
  const tubes = [[0, 'cold', 0.115], [1, 'cold', 0.115], [2, 'hot', 0.115], [3, 'orange', 0.115], [4, 'orange', 0.115], [5, 'copper', 0.05]]; tubes.forEach(([z, c, r]) => { const path = pts.filter((_, i) => zone[i] === z), first = pts[(zone.lastIndexOf(z) + 1) % pts.length]; for (let i = 0; i < path.length; i++) { const a = path[i], b = path[i + 1] || first, l = a.distanceTo(b); if (l < 0.01) continue; const m = s.cyl(r, l, c, { opacity: z === 5 ? 1 : 0.3, seg: 14, cast: false }); m.position.lerpVectors(a, b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); root.add(m); if (z !== 5) { const j = s.ball(r, c, { opacity: 0.3, cast: false }); j.position.copy(a); root.add(j); } } });
  for (let i = 0; i < 12; i++) root.add(s.cyl(0.022, 2.35, 'iron', { at: [1.6 + i * 0.18, 2.95, -0.13], cast: false })); // cooling wires
  const N = 210, ref = s.many('ball', N, 'cold', { r: 0.062, cast: false }); root.add(ref.mesh);
  const pump = s.group(s.lathe([[0, 0], [0.62, 0.02], [0.68, 0.2], [0.68, 0.62], [0.5, 0.95], [0, 1.02]], 'black', { rough: 0.5 }), ...[-0.4, 0.4].map((x) => s.box(0.2, 0.12, 0.5, 'iron', { at: [x, -0.03, 0] }))); pump.position.set(1.8, 0.1, 0); root.add(pump);
  root.add(s.tube([[2.2, 0.35, 0.5], [2.9, 0.12, 1], [3.7, 0.08, 1.2], [4.8, 0.08, 1.2]], 0.05, 'ink'), s.box(0.4, 0.3, 0.3, 'white', { r: 0.05, at: [4.9, 0.15, 1.2] }));
  const inward = [[-2.3, 1.75], [-1.55, 1.75], [-0.85, 1.75]].map(([x, y]) => { const a = s.arrow('hot', { r: 0.06 }); root.add(a); return [a, x, y]; }), outward = [[1.9, 3.75], [2.6, 3.95], [3.3, 3.75], [2.25, 2.35], [2.95, 2.35]].map(([x, y]) => { const a = s.arrow('hot', { r: 0.07 }); root.add(a); return [a, x, y]; }), volt = s.arrow('warn', { r: 0.08 }); root.add(volt);
  const tin = s.label('', () => root.visible && [-1.55, 4.85, 0.6], { side: 'top', tone: 'cold' }), tk = s.label('', () => root.visible && [4.6, 4.35, 0], { side: 'top', tone: 'hot' }); s.label('compressor', () => root.visible && [1.8, 0.35, 0.7], { side: 'bottom', plain: true });
  const at = (x, y, z) => () => root.visible && [x, y, z];
  s.anchor('coldCoil', at(-2.1, 3.35, -0.5)); s.anchor('hotCoil', at(2.6, 2.95, 0.1)); s.anchor('compressor', at(1.6, 0.85, 0.55)); s.anchor('narrow', at(0.3, 4.05, -0.3)); s.anchor('food', at(-1.75, 1.35, 0.35)); s.anchor('kitchen', at(3.3, 3.3, 0.3)); s.anchor('door', () => root.visible && [X0 + Math.cos(turn) * 2.6, 3, 0.92 + Math.sin(turn) * 2.6]);
  let Tin = 20, Tk = 20, flow = 0, on = true, time = 0, clock = 0, hist = [], turn = 0; const cold = s.tone('cold'), hot = s.tone('hot'), mid = s.tone('orange'), mix = new THREE.Color();
  const W = 80, COP = 1.6; // W of electricity; heat lifted per unit of electricity
  return {
    root,
    start() { Tin = 20; Tk = 20; time = 0; hist = []; on = true; clock = 1; },
    update(dt, t) {
      const h = dt * 300; time += h; // one second here is five minutes
      turn += ((p.door ? 1.25 : 0) - turn) * Math.min(1, dt * 4); door.rotation.y = -turn;
      if (Tin < 3.5) on = false; if (Tin > 5.5) on = true; const run = p.comp && on;
      const leak = (1.5 + (p.door ? 24 : 0)) * (Tk - Tin), Qc = run ? W * COP : 0, Qh = run ? W * (COP + 1) : 0;
      Tin += ((leak - Qc) * h) / 8.5e4; Tk += ((Qh - leak - 10 * (Tk - 20)) * h) / 3e5;
      flow += ((run ? 1 : 0) - flow) * Math.min(1, dt * 3); phase = (phase + flow * dt * 0.05) % 1;
      for (let i = 0; i < N; i++) { const d = inv((i / N + phase) % 1), z = spot(d, tmp), T = Tin + (warm(d, z) - Tin) * Math.max(flow, z ? 0.25 : 0.1), j = z === 5 ? 0 : 0.045; ref.at(i, tmp.x + Math.sin(i * 7.1) * j, tmp.y + Math.cos(i * 5.3) * j, tmp.z + Math.sin(i * 3.7) * j, z === 5 ? 0.6 : 1); ref.tint(i, T < 20 ? mix.lerpColors(cold, mid, clamp((T + 20) / 45, 0, 1)) : mix.lerpColors(mid, hot, clamp((T - 30) / 25, 0, 1))); } ref.done();
      const b = 0.06 * Math.sin(t * 5), k = flow * clamp((Tin + 12) / 20, 0.5, 1.2); inward.forEach(([a, x, y]) => { a.set([x, y + b, 0], [x, y + b + 0.7 * k, -0.4]); a.visible = flow > 0.1; }); outward.forEach(([a, x, y]) => { a.set([x, y + b, 0.35], [x, y + b + 0.95 * flow, 0.35]); a.visible = flow > 0.1; }); volt.set([3.4 + b, 0.95, 0.9], [2.55 + b, 0.72, 0.5]); volt.visible = flow > 0.1;
      pump.position.x = 1.8 + (run && !s.calm ? 0.008 * Math.sin(t * 60) : 0);
      if ((clock += dt) < 0.1) return; clock = 0;
      hist.push([time / 3600, Tin, Tk]); if (hist.length > 900) hist.shift();
      tin.set(`inside ${fmt(Tin)} °C`); tk.set(`kitchen ${fmt(Tk, 1)} °C`); s.read('a', `Inside ${fmt(Tin, 1)} °C, kitchen ${fmt(Tk, 1)} °C, after ${fmt(time / 3600, 1)} h`); s.read('b', run ? `${W} W electricity + ${fmt(Qc)} W heat out of the fridge` : p.comp ? 'Cold enough: compressor rests' : 'Compressor off'); s.read('c', run ? `${fmt(Qh)} W heat into the kitchen` : 'No heat pumped'); s.read('d', p.door ? 'An open fridge warms the kitchen' : run ? 'Heat is carried out of the fridge' : 'Heat leaks slowly back in');
    },
    chart(ctx, w, h, c) {
      const end = hist.length ? hist[hist.length - 1][0] : 1, a = Math.max(0, end - 9), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 120, h: h - 36, xmin: a, xmax: Math.max(3, end), ymin: 0, ymax: 28, c, xlabel: 'hours', series: [{ data: hist.map((q) => [q[0], q[2]]).filter((q) => q[0] >= a), color: c.hot }, { data: hist.map((q) => [q[0], q[1]]).filter((q) => q[0] >= a), color: c.cold }] });
      for (const v of [0, 10, 20]) label(ctx, `${v} °C`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); const x = mx(Math.max(3, end)) + 6, ya = my(Tk), yb = my(Tin); label(ctx, 'kitchen', x, ya + 4, { color: c.hot }); label(ctx, 'inside', x, Math.max(yb, ya + 14) + 4, { color: c.cold });
    },
  };
}
let phase = 0;

// ---------- 3. two houses, the same electricity ----------

// Coefficient of performance: 42 % of the best value nature allows (Carnot) between the outdoor air and
// the water in the radiators. That is typical of measured air-to-water heat pumps.
const cop = (out, flow) => (0.42 * (flow + 273.15)) / Math.max(5, flow - out);

function houses(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), W = 3, D = 2.4, HH = 2.2;
  const lawn = s.cyl(7.6, 0.08, 'grass', { at: [0.4, -0.05, 0], seg: 70, receive: true }); lawn.material = lawn.material.clone(); lawn.scale.z = 0.52; root.add(lawn);
  const build = (x) => { const g = s.group(s.box(W, 0.12, D, 'wood', { at: [0, 0.06, 0] }), s.box(W, HH, 0.14, 'fat', { at: [0, HH / 2, -D / 2] }), s.box(0.14, HH, D, 'white', { at: [-W / 2, HH / 2, 0] }), s.box(0.14, HH, D, 'white', { at: [W / 2, HH / 2, 0] }), s.extrude([[-W * 0.6, 0], [W * 0.6, 0], [0, 1.25]], D * 1.06, 'brick', { at: [0, HH, 0] }), s.box(0.6, 0.6, 0.05, 'sky', { at: [-0.85, 1.4, -D / 2 + 0.1] })); g.position.x = x; root.add(g); return g; };
  const A = build(-3.3), B = build(1.7);
  const p1 = person(s, { h: 1.15, shirt: 'accent' }), p2 = person(s, { h: 1.15, shirt: 'green', hair: 'black' }); p1.position.set(-4.35, 0.12, 0.35); p2.position.set(0.7, 0.12, 0.35); root.add(p1, p2);
  // Electric heater on the left, radiator on the right
  const coils = [0.35, 0.5, 0.65].map((y) => s.cyl(0.035, 0.75, 'lava', { rot: [0, 0, Math.PI / 2], at: [-3.1, y, -0.75], glow: 0.7 })); root.add(s.box(0.95, 0.65, 0.14, 'iron', { r: 0.04, at: [-3.1, 0.5, -0.86] }), ...coils); for (let i = 0; i < 6; i++) root.add(s.box(0.12, 0.65, 0.12, 'white', { r: 0.04, at: [1.6 + i * 0.16, 0.52, -0.95] }));
  // Outdoor unit with a fan
  const unit = s.group(s.box(1.25, 1.15, 0.6, 'bone', { r: 0.05, at: [0, 0.68, 0] }), s.cyl(0.46, 0.04, 'iron', { rot: [Math.PI / 2, 0, 0], at: [-0.12, 0.68, 0.3] }), s.ring(0.47, 0.035, 'steel', { at: [-0.12, 0.68, 0.33] }), s.box(1.35, 0.1, 0.4, 'stone', { at: [0, 0.05, 0] })); unit.position.set(4.7, 0, 0.35); root.add(unit);
  const fan = s.group(...[0, 1, 2].map((i) => s.box(0.36, 0.15, 0.03, 'white', { r: 0.02, at: [Math.cos(i * 2.094) * 0.2, Math.sin(i * 2.094) * 0.2, 0], rot: [0.35, 0, i * 2.094] }))); fan.position.set(-0.12, 0.68, 0.34); unit.add(fan); root.add(s.tube([[4.05, 0.45, 0.2], [3.6, 0.45, 0.1], [3.15, 0.45, 0], [2.6, 0.4, -0.8]], 0.07, 'copper'));
  // Power line
  root.add(s.cyl(0.07, 3.6, 'darkwood', { at: [-0.8, 1.8, -1.6] }), s.box(0.9, 0.09, 0.09, 'darkwood', { at: [-0.8, 3.4, -1.6] })); const wires = [[[-1.2, 3.45, -1.6], [-1.6, 2.3, -1.45], [-1.9, 1.75, -1.2], [-2.6, 0.6, -0.8]], [[-0.4, 3.45, -1.6], [0, 2.45, -1.45], [0.3, 1.9, -1.35], [1.9, 1.75, -1.35], [3.4, 1.4, -0.5], [4.3, 1.1, 0.1]]]; wires.forEach((w) => root.add(s.tube(w, 0.025, 'ink', { seg: 50 })));
  const path = (q) => new THREE.CatmullRomCurve3(q.map((v) => new THREE.Vector3(...v))), way = wires.map(path), into = path([[4.5, 0.75, 0.35], [3.7, 0.7, 0.3], [2.9, 0.75, 0.1], [2.2, 0.8, -0.4]]), airways = Array.from({ length: 7 }, (_, i) => path([[7.4, 0.5 + (i % 4) * 0.7, -1.2 + ((i * 0.61) % 1) * 2.6], [6.2, 0.7 + (i % 4) * 0.35, -0.3 + ((i * 0.61) % 1) * 1.2], [4.9, 0.7, 0.35]]));
  // One cube is one kilowatt-hour. The piles show one hour of heating.
  const box = new THREE.BoxGeometry(0.42, 0.42, 0.42), cubes = s.many(box, 24, 'warn', { r: 1 }), run = s.many(box, 40, 'warn', { r: 1, cast: false }); root.add(cubes.mesh, run.mesh); const elec = s.tone('yellow'), heat = s.tone('orange');
  const snow = s.many('ball', 90, 'white', { r: 0.045, cast: false }); root.add(snow.mesh); const flakes = Array.from({ length: 90 }, () => [rand.range(-6.5, 7.5), rand() * 5, rand.range(-2.8, 2.8)]);
  const la = s.label('', () => root.visible && [-2.35, 1.2, 0.6], { side: 'top', tone: 'hot' }), lb = s.label('', () => root.visible && [2.65, tall + 0.35, 0.6], { side: 'top', tone: 'hot' }), lt = s.label('', () => root.visible && [5.9, 3.1, 0], { side: 'top', tone: 'cold' });
  const at = (x, y, z) => () => root.visible && [x, y, z]; let tall = 1, t0 = 0, clock = 0, cp = 3;
  s.anchor('heater', at(-3.1, 0.7, -0.7)); s.anchor('unit', at(4.95, 1.15, 0.7)); s.anchor('onePile', at(-2.35, 0.4, 0.75)); s.anchor('pile', () => root.visible && [2.65, Math.max(0.75, tall * 0.62), 0.8]); s.anchor('air', at(6.1, 1.3, 0.4)); s.anchor('wire', at(-0.4, 3.45, -1.55));
  const green = s.tone('grass'), white = s.tone('white');
  return {
    root, start() { t0 = 0; clock = 1; },
    update(dt, t) {
      t0 += dt; cp += (cop(p.out, p.flow) - cp) * Math.min(1, dt * 3); fan.rotation.z = -t * 7;
      lawn.material.color.lerpColors(green, white, clamp((1 - p.out) / 4, 0, 1)); coils.forEach((c) => { c.scale.y = 1; });
      p1.pose?.({ lArm: [0, 0, 0.15 + 0.03 * Math.sin(t * 1.5)] }); p2.pose?.({ lArm: [0, 0, 0.15 + 0.03 * Math.sin(t * 1.3)] });
      const grow = clamp(t0 / 1.5, 0, 1), pile = (x, n, from) => { for (let i = 0; i < 12; i++) { const f = clamp(n * grow - i, 0, 1); if (f <= 0.01) { cubes.hide(from + i); continue; } cubes.turn(from + i, x, 0.12 + i * 0.45 + f * 0.21, 0.6, [1, f, 1], still); cubes.tint(from + i, i ? heat : elec); } }; const still = quiet ??= new THREE.Quaternion(); pile(-2.35, 1, 0); pile(2.65, cp, 12); cubes.done(); tall = 0.12 + cp * 0.45;
      // Moving cubes: electricity along the wires, heat from the air through the unit into the house.
      let k = 0; const go = (c, u, col, z) => { if (k >= 40) return; c.getPoint(clamp(u, 0, 1), spot); run.at(k, spot.x, spot.y, spot.z, z); run.tint(k, col); k += 1; };
      const v = 0.2; for (let i = 0; i < 4; i++) { const u = (t * v + i / 4) % 1; go(way[0], u, elec, 0.36); go(way[1], u, elec, 0.36); }
      const n = Math.round((cp - 1) * 6); for (let i = 0; i < n; i++) { const u = (t * v + i / n) % 1; go(airways[i % 7], u, heat, 0.55 * clamp(u * 5, 0, 1)); }
      const m = Math.round(cp * 2); for (let i = 0; i < m; i++) { const u = (t * v * 2 + i / m) % 1; go(into, u, i % Math.max(1, Math.round(cp)) ? heat : elec, 0.36); } for (; k < 40; k++) run.hide(k); run.done();
      flakes.forEach((f, i) => { if (p.out > 0) return snow.hide(i); f[1] -= dt * 0.7; if (f[1] < 0) f[1] = 5; const inside = f[1] < 3.3 && ((f[0] > -5.1 && f[0] < -1.5) || (f[0] > -0.1 && f[0] < 3.5)) && Math.abs(f[2]) < 1.4; return inside ? snow.hide(i) : snow.at(i, f[0] + Math.sin(t + i) * 0.1, f[1], f[2], 1); }); snow.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      la.set('1 kWh of heat'); lb.set(`${fmt(cp, 1)} kWh of heat`); lt.set(`outside ${fmt(p.out).replace('-', '−')} °C`); s.read('a', `Outside ${fmt(p.out).replace('-', '−')} °C, radiators ${fmt(p.flow)} °C`); s.read('b', `Heat pump: 1 kWh electricity + ${fmt(cp - 1, 1)} kWh from the outdoor air`); s.read('c', `${fmt(cp, 1)} kWh of heat (electric heater: 1 kWh)`); s.read('d', `${fmt(cp, 1)} times as much heat as the electric heater`);
    },
    chart(ctx, w, h, c) {
      const d = []; for (let q = -20; q <= 15; q++) d.push([q, cop(q, p.flow)]); const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: -20, xmax: 15, ymax: 8, c, xlabel: 'outdoor temperature (°C)', series: [{ data: d, color: c.hot, width: 3 }, { data: [[-20, 1], [15, 1]], color: c.warn, dash: [6, 5], width: 2 }] });
      for (const v of [1, 4, 8]) label(ctx, `${v}`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'heat for each unit of electricity', mx(-20) + 6, my(8) + 12, { color: c.muted, size: 11 }); label(ctx, 'electric heater', mx(15) - 4, my(1) - 6, { color: c.warn, size: 12, align: 'right' });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.out), my(cop(p.out, p.flow)), 6, 0, 7); ctx.fill(); label(ctx, fmt(cop(p.out, p.flow), 1), mx(p.out), my(cop(p.out, p.flow)) - 11, { color: c.hot, align: 'center' });
    },
  };
}
let quiet = null; const spot = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };
