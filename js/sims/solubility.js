// How much a liquid can hold. Four scenes, each beside a view of its particles: a beaker with the measured solubility
// curves of three solids; a cold pack whose temperature follows the measured heat of dissolving; a jar of honey in which
// glucose is more than saturated but moves slowly; and a kettle whose water loses its carbon dioxide and drops its chalk.
import { fmt, clamp, plot, label } from '../kit.js';
import { ATOM, burner, hand, stand, table, thermometer, vessel } from '../sim/props.js';

// Grams that dissolve in 100 g of water at 0, 20, 40, 60, 80, 100 °C.
const SOLID = {
  niter: { name: 'Saltpetre, KNO₃', short: 'saltpetre', g: [13.3, 31.6, 63.9, 110, 169, 246], a: [ATOM.K[0], 0.15], b: ['#7f9fd8', 0.13], col: '#f2f0ea' },
  salt: { name: 'Table salt, NaCl', short: 'table salt', g: [35.7, 35.9, 36.4, 37.1, 38, 39.2], a: [ATOM.Na[0], 0.1], b: [ATOM.Cl[0], 0.165], col: '#f4f4f2' },
  sugar: { name: 'Sugar', short: 'sugar', g: [179, 204, 238, 287, 362, 487], a: ['#e8c98d', 0.17], b: ['#e8c98d', 0.17], col: '#f3e6c8' },
};
const along = (list, step, T) => { const i = clamp(Math.floor(T / step), 0, list.length - 2), f = T / step - i; return list[i] * (1 - f) + list[i + 1] * f; };
const limit = (k, T) => along(SOLID[k].g, 20, clamp(T, 0, 100));
// What a cold pack can hold: g/mol, heat of dissolving in kJ/mol (minus: gives heat out), what the water gives back of the cost of taking the crystal apart
const PACK = {
  an: { name: 'Ammonium nitrate', M: 80.04, H: 25.7, back: 96, a: ['#8aa6de', 0.15], b: ['#d8705f', 0.13] }, urea: { name: 'Urea', M: 60.06, H: 15.4, back: 83, a: ['#8aa6de', 0.14], b: ['#d9d3c4', 0.14] },
  salt: { name: 'Table salt', M: 58.44, H: 3.9, back: 99.5, a: [ATOM.Na[0], 0.1], b: [ATOM.Cl[0], 0.165] }, cacl: { name: 'Calcium chloride', M: 110.98, H: -81.3, back: 104, a: [ATOM.Ca[0], 0.12], b: [ATOM.Cl[0], 0.16] },
};
// Grams of glucose that one gram of water can hold at 0, 10 … 60 °C, and what two kinds of honey contain.
const GLUCOSE = [0.54, 0.7, 0.92, 1.2, 1.6, 2.44, 2.9], HONEY = { rape: { name: 'Rapeseed honey', glu: 40, wat: 17 }, acacia: { name: 'Acacia honey', glu: 27, wat: 17 } };
const stiff = (T) => -6.5 + 780 / (T + 80); // log₁₀ of the viscosity of honey, Pa·s
const growth = (kind, T) => { const S = HONEY[kind].glu / HONEY[kind].wat / along(GLUCOSE, 10, clamp(T, 0, 60)), at20 = 0.006; return S <= 1 ? 0 : at20 * (S - 1) ** 3 * 10 ** (0.6 * (stiff(20) - stiff(T))); }; // share per day
/** Milligrams of chalk that a litre of water can hold in contact with air (constants of Plummer and Busenberg). */
export function chalk(C, co2 = 4.2e-4) {
  const T = C + 273.15, L = Math.log10(T), H = 108.3865 + 0.01985076 * T - 6919.53 / T - 40.45154 * L + 669365 / T ** 2, K1 = -356.3094 - 0.06091964 * T + 21834.37 / T + 126.8339 * L - 1684915 / T ** 2, K2 = -107.8871 - 0.03252849 * T + 5151.79 / T + 38.92561 * L - 563713.9 / T ** 2, Kc = -171.9065 - 0.077993 * T + 2839.319 / T + 71.595 * L;
  let ca = 1e-3; for (let i = 0; i < 30; i++) { const I = 3 * ca, g = -0.5 * (Math.sqrt(I) / (1 + Math.sqrt(I)) - 0.3 * I); ca = ((co2 * 10 ** (H + K1 + Kc - K2 - 6 * g)) / 4) ** (1 / 3); }
  return ca * 100090;
}
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

export default {
  id: 'solubility',
  label: 'A beaker of salt water over a gas burner with crystals on the bottom, and beside it the particles of the crystal enlarged',
  shadow: 7,
  views: {
    home: { from: [0.3, 3.4, 11.6], at: [0, 1.95, 0] },
    beaker: { from: [-1.4, 3.4, 6.8], at: [-1.95, 2.15, 0] },
    close: { from: [2.3, 2.9, 7.2], at: [2.2, 2, 0] },
    pack: { from: [0.2, 4.1, 10.6], at: [0.1, 1.15, 0] },
    bill: { from: [3.7, 2.7, 8.2], at: [3.05, 1.75, 0] },
    pouch: { from: [-1.7, 3.6, 6.2], at: [-2, 0.7, 0] },
    honey: { from: [0.2, 3, 11.4], at: [0.05, 1.7, 0] },
    jar: { from: [-1.7, 2.7, 7.2], at: [-2.1, 1.5, 0] },
    kettle: { from: [0, 3.2, 11.6], at: [0, 1.7, 0] },
    crust: { from: [-1.6, 2.5, 6.4], at: [-2.1, 1.05, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'curve', options: [{ value: 'curve', label: 'Heat and cool', view: 'home' }, { value: 'pack', label: 'Cold pack', view: 'pack' }, { value: 'honey', label: 'Honey', view: 'honey' }, { value: 'kettle', label: 'Kettle', view: 'kettle' }] },
    solid: { label: 'Solid', value: 'niter', options: [{ value: 'niter', label: 'Saltpetre' }, { value: 'salt', label: 'Table salt' }, { value: 'sugar', label: 'Sugar' }], when: (p) => p.mode === 'curve' },
    grams: { label: 'Stirred into 100 g of water', min: 0, max: 250, step: 5, value: 100, unit: 'g', when: (p) => p.mode === 'curve' },
    temp: { label: 'Temperature of the water', min: 5, max: 95, step: 1, value: 15, unit: '°C', when: (p) => p.mode === 'curve' },
    fill: { label: 'Salt in the pack', value: 'an', options: [{ value: 'an', label: 'Ammonium nitrate' }, { value: 'urea', label: 'Urea' }, { value: 'salt', label: 'Table salt' }, { value: 'cacl', label: 'Calcium chloride' }], when: (p) => p.mode === 'pack' },
    dose: { label: 'Amount for 150 g of water', min: 10, max: 80, step: 5, value: 50, unit: 'g', when: (p) => p.mode === 'pack' },
    kind: { label: 'Honey', value: 'rape', options: [{ value: 'rape', label: 'Rapeseed' }, { value: 'acacia', label: 'Acacia' }], when: (p) => p.mode === 'honey' },
    store: { label: 'Temperature of the jar', min: -20, max: 60, step: 1, value: 14, unit: '°C', when: (p) => p.mode === 'honey' },
    hard: { label: 'Chalk in the tap water', min: 50, max: 500, step: 10, value: 300, unit: 'mg/L', when: (p) => p.mode === 'kettle' },
    hot: { label: 'Water temperature', min: 10, max: 100, step: 1, value: 15, unit: '°C', when: (p) => p.mode === 'kettle' },
    boils: { label: 'Times it has boiled', min: 0, max: 300, step: 5, value: 0, when: (p) => p.mode === 'kettle' },
  },
  actions: { cool: { label: 'Let it cool', primary: true }, squeeze: 'Squeeze the pack', boil: 'Boil the kettle', vinegar: 'Pour in vinegar', again: 'Start again' },
  readouts: { a: { curve: 'Beaker', pack: 'Salt', honey: 'Honey', kettle: 'Recipe' }, b: 'Dissolved', c: { curve: 'Limit', pack: 'Limit', honey: 'Glucose', kettle: 'Limit' }, d: { curve: 'Result', pack: 'The pack', honey: 'The jar', kettle: 'The plate' } },
  notes: {
    crystals: { title: 'Solid at the bottom', text: 'The water is full. What it cannot hold lies here as crystals.' },
    lattice: { title: 'The crystal, enlarged', text: 'Particles leave the crystal and others join it all the time. At the limit both happen equally often.' },
    pouchNote: { title: 'Two bags in one', text: 'Salt pellets in the outer bag, water in the thin inner bag. Squeezing breaks the inner one.' },
    grain: { title: 'Crystals of glucose', text: 'Harmless, and a sign that the honey was not heated much.' },
    scale: { title: 'Limescale', text: 'The same stuff as marble, chalk and egg shells: calcium carbonate.' },
  },
  anchors: ['gauge', 'freeIon', 'cost', 'gain', 'inflow', 'syrup', 'fizz', 'plate', 'spoon'],
  chart: { height: 150, label: 'How much dissolves, or how the temperature runs' },

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    const zoom = lens(s), scenes = { curve: curve(s, zoom), pack: pack(s, zoom), honey: honey(s, zoom), kettle: kettle(s, zoom) };
    const run = (k, f) => () => { s.set('mode', k); scenes[k][f](); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); },
        solid: () => scenes.curve.start(), fill: () => scenes.pack.start(), dose: () => scenes.pack.start(), kind: () => scenes.honey.start(), hard: () => scenes.kettle.start(),
      },
      act: { cool() { s.set('mode', 'curve'); s.set('temp', 10); }, squeeze: run('pack', 'go'), boil: run('kettle', 'go'), vinegar: run('kettle', 'clean'), again: () => scenes[p.mode].start(true) },
      update(dt, t) { scenes[p.mode].update(dt, t); zoom.update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Axes with their names; returns the two scales. */
function axes(ctx, w, h, c, { xmin = 0, xmax, ymax, x, y, colour, series }) {
  const m = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin, xmax, ymax, series });
  label(ctx, y, 54, 22, { color: colour || c.accent, size: 12 }); label(ctx, x, w - 18, h - 8, { color: c.muted, size: 11, align: 'right' });
  label(ctx, String(ymax), 40, m.my(ymax) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, m.my(0) + 3, { color: c.muted, size: 11, align: 'right' });
  return m;
}
const dot = (ctx, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); };

// ---------- the enlarged view: a crystal whose particles come and go ----------

function lens(s) {
  const root = s.add(s.group()), rand = s.rng(6), C = [2.25, 2, 0], B = [1.75, 1.4, 0.95], NX = 6, NY = 6, NZ = 4, N = NX * NY * NZ, D = 0.31, WET = s.low ? 50 : 90;
  // A thin frame, and two lines to the place it shows.
  for (const x of [-1, 1]) for (const y of [-1, 1]) root.add(s.cyl(0.012, B[2] * 2, 'muted', { rot: [Math.PI / 2, 0, 0], at: [C[0] + x * B[0], C[1] + y * B[1], 0], cast: false, r: 0, seg: 8 }));
  for (const z of [-1, 1]) for (const k of [-1, 1]) root.add(s.cyl(0.012, B[0] * 2, 'muted', { rot: [0, 0, Math.PI / 2], at: [C[0], C[1] + k * B[1], z * B[2]], cast: false, r: 0, seg: 8 }), s.cyl(0.012, B[1] * 2, 'muted', { at: [C[0] + k * B[0], C[1], z * B[2]], cast: false, r: 0, seg: 8 }));
  const lines = [0, 1].map(() => { const r = s.rope(1, 'muted', { r: 0.01, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const A = s.many('ball', N, 'white', { r: 0.1, seg: 3, rough: 0.45 }), O = s.many('ball', WET, ATOM.O[0], { r: 0.075, seg: 2, cast: false }), Hy = s.many('ball', WET * 2, 'white', { r: 0.045, seg: 2, cast: false }), shell = s.many('ball', N, 'sky', { r: 0.1, opacity: 0.2, cast: false, seg: 3 }); root.add(A.mesh, O.mesh, Hy.mesh, shell.mesh);
  // The crystal fills the lower left corner; it grows outwards from there.
  const sites = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) sites.push({ i: (x + y + z) % 2, at: [C[0] - B[0] + 0.2 + x * D, C[1] - B[1] + 0.2 + y * D, (z - 1.5) * D], far: y * 1.25 + x * 0.8 + Math.abs(z - 1.5) * 0.5 + rand() * 0.6 });
  sites.sort((a, b) => a.far - b.far);
  const spot = () => [C[0] + rand.range(-1, 1) * (B[0] - 0.2), C[1] + rand.range(-1, 1) * (B[1] - 0.2), rand.range(-1, 1) * (B[2] - 0.2)];
  const P = sites.map((q) => ({ q, k: 1, on: true, at: [...q.at], v: spot().map(() => rand.gauss() * 0.5) })), W = Array.from({ length: WET }, () => ({ at: spot(), v: [0, 0, 0].map(() => rand.gauss() * 0.6), f: rand() * 6.3 }));
  let look = null, want = N, warm = 1, free = null, tie = null;
  const bounce = (o) => { for (let k = 0; k < 3; k++) { const d = o.at[k] - C[k], l = B[k] - 0.12; if (Math.abs(d) > l) { o.at[k] = C[k] + Math.sign(d) * l; o.v[k] = -Math.sign(d) * Math.abs(o.v[k]); } } };
  s.anchor('lattice', () => root.visible && [C[0] - B[0] + 0.45, C[1] - B[1] + 0.5, 0.6]); s.anchor('freeIon', () => root.visible && free && free.at);
  return {
    root, count: () => P.filter((q) => q.on).length / N,
    /** a, b: [colour, radius] of the two kinds · share: part that is solid now · from: the place that is enlarged */
    show({ a, b, share, from, cold = 1, wet = true, instant = false }) {
      const key = JSON.stringify([a, b]); if (key !== look) { look = key; P.forEach((o, i) => A.tint(i, o.q.i ? b[0] : a[0])); this.size = [a[1] / 0.1, b[1] / 0.1]; }
      want = Math.round(clamp(share, 0, 1) * N); warm = cold; O.mesh.visible = Hy.mesh.visible = wet; this.wet = wet;
      if (from && from !== tie) { tie = from; lines[0].set([from, [C[0] - B[0], C[1] + B[1], B[2]]]); lines[1].set([from, [C[0] - B[0], C[1] - B[1], B[2]]]); }
      if (instant) P.forEach((o, i) => { o.on = i < want; o.k = o.on ? 1 : 0; if (o.on) o.at = [...o.q.at]; else o.at = spot(); });
    },
    update(dt, t) {
      let have = 0; for (const o of P) if (o.on) have += 1;
      // One step of trade: the outermost particle leaves, or a free one takes the next place.
      const many = Math.min(6, Math.ceil(Math.abs(have - want) / 12)); for (let q = 0; q < many; q++) { if (have > want) { const o = P[have - 1]; if (o) { o.on = false; o.v = [0.7 + rand() * 0.5, 0.6 + rand() * 0.6, rand.gauss() * 0.5]; } have -= 1; } else if (have < want) { P[have].on = true; have += 1; } }
      free = null; const pace = 0.35 + warm;
      P.forEach((o, i) => {
        if (o.on) { for (let k = 0; k < 3; k++) o.at[k] += (o.q.at[k] + Math.sin(t * 9 * pace + i * (k + 1.7)) * 0.012 * warm - o.at[k]) * Math.min(1, dt * 5); o.k = Math.min(1, o.k + dt * 3); } else {
          o.k = Math.max(0, o.k - dt * 3); for (let k = 0; k < 3; k++) { o.at[k] += o.v[k] * dt * pace; } if (rand() < dt * 1.2) o.v = [rand.gauss() * 0.6, rand.gauss() * 0.6, rand.gauss() * 0.6]; bounce(o);
          // No swimming through the crystal.
          if (have > 20 && o.at[0] < P[have - 1].q.at[0] && o.at[1] < P[Math.floor(have / 2)].q.at[1]) o.v[1] = Math.abs(o.v[1]) + 0.2;
          if (!free && o.at[2] > 0.1 && o.at[0] > C[0] - 0.2 && o.at[1] > C[1] - 0.6) free = o;
        }
        const r = this.size?.[o.q.i] || 1; A.at(i, ...o.at, r); if (!o.on && this.wet) shell.at(i, ...o.at, r + 0.9); else shell.hide(i);
      });
      if (this.wet) W.forEach((o, i) => { for (let k = 0; k < 3; k++) o.at[k] += o.v[k] * dt * pace; if (rand() < dt) o.v = [rand.gauss() * 0.6, rand.gauss() * 0.6, rand.gauss() * 0.6]; bounce(o); const inX = have > 12 && o.at[1] < C[1] - B[1] + 0.35 + (have / N) * NY * D && o.at[0] < C[0] - B[0] + 0.3 + NX * D * Math.min(1, have / 40) && Math.abs(o.at[2]) < 0.6; if (inX) { O.hide(i); Hy.hide(i * 2); Hy.hide(i * 2 + 1); return; } O.at(i, ...o.at); const a = o.f + t * o.v[0] * pace; for (const k of [-1, 1]) Hy.at(i * 2 + (k + 1) / 2, o.at[0] + Math.cos(a + k * 0.9) * 0.08, o.at[1] + Math.sin(a + k * 0.9) * 0.08, o.at[2] + 0.02 * k); });
      A.done(); O.done(); Hy.done(); shell.done();
    },
  };
}

// ---------- 1. heat and cool ---------- (1 unit = about 4 cm)

function curve(s, zoom) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(2), X = -2.05, Y = 1.72, R = 0.78, H = 1.75;
  root.add(table(s, { w: 9, d: 3.4, h: 0.14, y: 0, name: 'wood' }));
  const rig = stand(s, { h: 4, reach: 1.15, y: Y - 0.03, hold: 'gauze', grip: 0.62 }); rig.position.set(X - 1.15, 0, 0); const fire = burner(s, { h: 1.15 }); fire.position.set(X, 0, 0);
  const jar = vessel(s, { r: R, h: H, level: 0.62, liquid: 'ice' }), therm = thermometer(s, { h: 2.5 }); jar.position.set(X, Y, 0); therm.position.set(X + 0.34, Y + 0.12, -0.2); therm.rotation.z = -0.1; root.add(rig, fire, jar, therm);
  // Three habits: long needles, cubes, slanted blocks.
  const needle = new THREE.CylinderGeometry(0.075, 0.075, 1, 6).translate(0, 0.5, 0), cube = new THREE.BoxGeometry(0.19, 0.19, 0.19).translate(0, 0.095, 0), block = new THREE.BoxGeometry(0.15, 0.13, 0.22).applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0.4, 0, 0, 0)).translate(0, 0.065, 0);
  const n = 130, G = { niter: needle, salt: cube, sugar: block }, crowd = Object.fromEntries(Object.entries(G).map(([k, g]) => { const m = s.many(g, n, SOLID[k].col, { rough: 0.2, opacity: k === 'sugar' ? 1 : 0.94 }); root.add(m.mesh); return [k, m]; }));
  const E = Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n) * (R - 0.12), a = i * 2.399; return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: rand() * 0.05, late: rand(), turn: rand() * 6.3, lean: rand.range(0.1, 1.15), len: rand.range(0.5, 1) }; }), q = new THREE.Quaternion(), e = new THREE.Euler(), Y1 = new THREE.Vector3(0, 1, 0), tip = new THREE.Vector3(); // needles lean towards the middle
  let T = 70, held = 0, solid = 0, clock = 1, trail = [], first = true; // at the first glance the beaker is cooling down
  const at = [X + R * 0.6, Y + 0.18, R * 0.7];
  s.anchor('crystals', () => root.visible && solid > 3 && [X + 0.1, Y + 0.16, R * 0.7]); s.anchor('gauge', () => root.visible && [X + 0.5, Y + 0.4 + 1.9 * (T / 100), -0.15]);
  s.label('burner on', () => root.visible && fire.on > 0.3 && [X, 0.35, 0.4], { side: 'right', plain: true });
  return {
    root,
    start() { T = first ? 75 : p.temp; first = false; held = Math.min(p.grams, limit(p.solid, T)); solid = p.grams - held; trail = []; const S = SOLID[p.solid]; for (const [k, m] of Object.entries(crowd)) m.mesh.visible = k === p.solid; zoom.root.visible = true; zoom.show({ a: S.a, b: S.b, share: this.share(), from: at, instant: true }); },
    share: () => clamp(0.12 + 0.88 * (solid / Math.max(40, p.grams)), 0, 1) * (solid < 0.5 ? 0 : 1),
    chart(ctx, w, h, c) {
      const top = p.solid === 'sugar' ? 500 : 250, line = (k) => Array.from({ length: 41 }, (_, i) => [i * 2.5, Math.min(top, limit(k, i * 2.5))]);
      const { mx, my } = axes(ctx, w, h, c, { xmax: 100, ymax: top, x: 'temperature, 0 to 100 °C →', y: 'grams that dissolve in 100 g of water', series: [...Object.keys(SOLID).filter((k) => k !== p.solid && (k !== 'sugar' || top > 250)).map((k) => ({ data: line(k), color: c.muted, width: 1.4, dash: [4, 4] })), { data: line(p.solid), color: c.accent, width: 2.8 }, { data: trail, color: c.hot, width: 2 }] });
      const y = my(Math.min(top, held)), Yg = my(Math.min(top, p.grams)); ctx.strokeStyle = c.hot; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(mx(T), Yg); ctx.lineTo(mx(T), y); ctx.stroke(); ctx.setLineDash([]); dot(ctx, mx(T), y, c.hot);
      if (solid > 4) label(ctx, `${fmt(solid)} g solid`, mx(T) + (T > 70 ? -9 : 9), (y + Yg) / 2 + 4, { color: c.hot, size: 11, align: T > 70 ? 'right' : 'left' });
    },
    update(dt, t) {
      T += clamp(p.temp - T, -dt * 11, dt * 14); const heat = p.temp > T + 0.3 || (p.temp > 30 && Math.abs(p.temp - T) < 0.3) ? (p.temp > T + 0.3 ? 1 : 0.45) : 0; fire.on = heat; fire.light(heat).flicker(t); therm.set(clamp(T / 100, 0, 1));
      // Dissolving and growing both slow down close to the limit.
      const goal = Math.min(p.grams, limit(p.solid, T)); held += (goal - held) * Math.min(1, dt * (goal > held ? 0.9 : 0.7)); held = Math.min(held, p.grams); solid = Math.max(0, p.grams - held); if (solid < 0.4) solid = 0;
      const last = trail[trail.length - 1]; if (!last || Math.abs(last[0] - T) > 0.6) { trail.push([T, held]); if (trail.length > 260) trail.shift(); }
      const m = crowd[p.solid], use = clamp(solid / 90, 0, 1); E.forEach((o, i) => {
        const k = smooth((use * 1.35 - o.late * 0.75) / 0.6); if (k < 0.02) { m.hide(i); return; }
        const up = p.solid === 'niter'; if (up) q.setFromUnitVectors(Y1, tip.set(Math.sin(o.turn) * 0.5 - o.x * o.lean, 0.45, Math.cos(o.turn) * 0.5 - o.z * o.lean).normalize()); else q.setFromEuler(e.set(0, o.turn, 0)); const len = up ? 0.75 * o.len * k : k; m.turn(i, X + o.x * (up ? 0.86 : 1), Y + 0.05 + (up ? 0 : o.y + (i % 3) * 0.12 * use), o.z * (up ? 0.86 : 1), up ? [0.5 + k * 0.6, len, 0.5 + k * 0.6] : [k, k, k], q);
      }); m.done();
      const S = SOLID[p.solid]; zoom.show({ a: S.a, b: S.b, share: this.share(), from: at, cold: 0.5 + T / 90 });
      if ((clock += dt) < 0.15) return; clock = 0; const L = limit(p.solid, T);
      s.read('a', `${S.name}, water at ${fmt(T)} °C`); s.read('b', `${fmt(held)} g of ${fmt(p.grams)} g`); s.read('c', `${fmt(L)} g in 100 g of water`); s.read('d', solid > 0.5 ? `Full (saturated): ${fmt(solid)} g stays solid` : p.grams > L - 1 && p.grams ? 'Exactly full' : `Room for ${fmt(L - p.grams)} g more`);
    },
  };
}

// ---------- 2. cold pack ---------- (1 unit = 5 cm)

/** A soft bag: two bulging sheets with a flat, welded rim. .plump(k) changes how full it is. */
function pillow(s, w, d, h, name, opts) {
  const nx = s.low ? 16 : 34, nz = s.low ? 12 : 24, g = new s.THREE.PlaneGeometry(w, d, nx, nz), under = g.clone(), both = s.THREE.mergeGeometries([g.rotateX(-Math.PI / 2), under.rotateX(Math.PI / 2)]), pos = both.attributes.position, half = pos.count / 2;
  const m = s.mesh(both, name, { side: 'double', ...opts });
  m.plump = (k, press = 0) => {
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / (w / 2), z = pos.getZ(i) / (d / 2), rim = Math.max(0, 1 - Math.abs(x) ** 2.6) * Math.max(0, 1 - Math.abs(z) ** 2.6), fold = 0.05 * Math.sin(x * 9 + z * 4) * Math.sin(z * 8 - x * 3), dip = press * Math.exp(-((x - 0.1) ** 2 + z * z) * 5); const y = h * k * Math.sqrt(rim) * (1 + fold - dip); pos.setY(i, i < half ? h * 0.42 + y * 0.72 : Math.max(0.01, h * 0.42 - y * 0.42)); }
    pos.needsUpdate = true; both.computeVertexNormals(); return m;
  };
  return m.plump(1);
}

/** The flat welded edge of a plastic bag, with its row of pressed lines. */
function seam(s, w, d, b) {
  const { THREE } = s, frame = (x, y, r) => { const q = new THREE.Path(); q.moveTo(-x + r, -y); q.lineTo(x - r, -y); q.quadraticCurveTo(x, -y, x, -y + r); q.lineTo(x, y - r); q.quadraticCurveTo(x, y, x - r, y); q.lineTo(-x + r, y); q.quadraticCurveTo(-x, y, -x, y - r); q.lineTo(-x, -y + r); q.quadraticCurveTo(-x, -y, -x + r, -y); return q; };
  const shape = new THREE.Shape(frame(w / 2, d / 2, 0.14).getPoints(8)); shape.holes.push(frame(w / 2 - b, d / 2 - b, 0.1));
  const g = s.group(s.mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }).rotateX(-Math.PI / 2), 'blue', { rough: 0.35, opacity: 0.8 })); g.position.y = 0.255;
  if (!s.low) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) g.add(s.box(w - 0.12, 0.006, 0.012, 'white', { at: [0, 0.016, k * (d / 2 - 0.04 - i * 0.04)], r: 0, cast: false }));
  return g;
}

function pack(s, zoom) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(12), X = -2.1, WATER = 150, AIR = 22;
  root.add(table(s, { w: 9.4, d: 4.2, h: 0.14, y: 0, name: 'wood' }));
  const bag = pillow(s, 3, 2.1, 0.62, 'glass', { opacity: 0.32, rough: 0.2 }), rim = seam(s, 3.16, 2.26, 0.16), inner = pillow(s, 1.75, 1.25, 0.42, 'water', { opacity: 0.62, rough: 0.1 }), pool = pillow(s, 2.84, 1.95, 0.5, 'water', { opacity: 0.5, rough: 0.1 });
  const body = s.group(bag, rim, inner, pool); body.position.set(X, 0.01, 0); inner.position.y = 0.1; pool.position.y = 0.04; bag.renderOrder = 4; root.add(body);
  const pellets = s.many('ball', 150, '#f4f1e6', { r: 0.075, seg: 2, rough: 0.6 }), G = Array.from({ length: 150 }, (_, i) => { const a = i * 2.399, r = Math.sqrt((i + 0.5) / 150); return { x: Math.cos(a) * r * 1.22, z: Math.sin(a) * r * 0.82, y: 0.1 + rand() * 0.1, late: rand(), r: rand.range(0.75, 1.1) }; }); body.add(pellets.mesh);
  const push = hand(s, { size: 1.15 }); push.rotation.set(-0.9, 0, 0); root.add(push);
  const therm = thermometer(s, { h: 2.2, name: 'hot' }); therm.position.set(X - 1.25, 0.02, -1.2); root.add(therm);
  const flow = Array.from({ length: 5 }, () => { const a = s.arrow('hot', { r: 0.05 }); root.add(a); return a; });
  // What it costs to take the crystal apart, and what the water gives back: two bars of energy.
  const bars = s.group(s.box(0.3, 1, 0.3, 'hot'), s.box(0.3, 1, 0.3, 'good')), BX = 4.35, FULL = 2.2; root.add(bars, s.box(1.15, 0.08, 0.6, 'darkwood', { at: [BX, 0.62, 0] }), s.box(0.1, 0.6, 0.1, 'darkwood', { at: [BX, 0.3, 0] })); bars.children[0].position.x = BX - 0.27; bars.children[1].position.x = BX + 0.27;
  s.label('100 in', () => root.visible && [BX - 0.27, 0.72 + FULL, 0], { side: 'top', tone: 'hot' }); const gain = s.label('', () => root.visible && bars.children[1].scale.y > 0.05 && [BX + 0.32, 0.6, 0.35], { side: 'bottom', tone: 'good' });
  const tag = s.label('', () => root.visible && [X - 1.25, 2.45, -1.2], { side: 'top', priority: 2 });
  let T = AIR, clock = 1, time = -1, solved = 0, data = [], temp = AIR, press = 0;
  const K = () => WATER * 4.18 + p.dose * 1.6, coldest = () => AIR - ((p.dose / PACK[p.fill].M) * PACK[p.fill].H * 1000) / K();
  s.anchor('pouchNote', () => root.visible && [X + 0.95, 0.4, 0.75]); s.anchor('cost', () => root.visible && [BX - 0.27, 1.6, 0.16]); s.anchor('gain', () => root.visible && [BX + 0.27, 1.6, 0.16]); s.anchor('inflow', () => root.visible && flow[1].visible && flow[1].tip);
  const from = [X + 1.1, 0.45, 0.6];
  return {
    root,
    start() { time = -1; solved = 0; temp = AIR; data = []; press = 0; zoom.root.visible = true; const S = PACK[p.fill]; zoom.show({ a: S.a, b: S.b, share: 0.8, from, wet: false, instant: true }); },
    go() { this.start(); time = 0; },
    chart(ctx, w, h, c) {
      const lo = Math.min(-10, Math.floor(coldest() / 10) * 10), hi = Math.max(30, Math.ceil(coldest() / 10) * 10 + 5), m = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 30, ymin: lo, ymax: hi, series: [{ data, color: PACK[p.fill].H > 0 ? c.cold : c.hot, width: 2.8 }] });
      for (const v of [0, 22]) { ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m.mx(0), m.my(v)); ctx.lineTo(m.mx(30), m.my(v)); ctx.stroke(); ctx.setLineDash([]); label(ctx, `${v}°`, 40, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); }
      label(ctx, 'temperature of the pack, °C', 54, 22, { color: PACK[p.fill].H > 0 ? c.cold : c.hot, size: 12 }); label(ctx, '30 minutes →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'freezing point of water', w - 20, m.my(0) - 5, { color: c.muted, size: 11, align: 'right' });
    },
    update(dt, t) {
      const S = PACK[p.fill], sign = S.H > 0 ? 1 : -1;
      if (time >= 0 && time < 1800) {
        // The first 40 seconds in slow motion, then a minute per second.
        const real = dt * (time < 40 ? 7 : 75), n = 6; press = time < 7 ? Math.sin(Math.min(1, time / 7) * Math.PI) : 0;
        for (let i = 0; i < n; i++) { const h = real / n; time += h; const was = solved; if (time > 3) solved += (1 - solved) * Math.min(1, h / 9); const cp = K(); temp += (-(solved - was) * (p.dose / S.M) * S.H * 1000) / cp + ((AIR - temp) * 0.42 * h) / cp; }
        if (!data.length || time / 60 - data[data.length - 1][0] > 0.05) data.push([time / 60, temp]);
      }
      const broken = time > 3, mix = broken ? smooth((time - 3) / 6) : 0; inner.visible = mix < 0.95; inner.plump(1 - mix * 0.9, press); inner.material.opacity = 0.62; bag.plump(1, press * 0.55); pool.visible = mix > 0.05; pool.plump(0.3 + 0.7 * mix, press * 0.5);
      push.position.set(X + 0.15, 1.95 - press * 0.42 + (time > 9 ? Math.min(2.6, (time - 9) * 0.3) : 0), 1.1); push.visible = time < 26; push.curl(0.18 + press * 0.25);
      G.forEach((q, i) => { const on = i < (p.dose / 80) * 150, k = on ? q.r * Math.cbrt(clamp(1 - solved * (0.8 + q.late * 0.7), 0, 1)) : 0; if (k > 0.05) pellets.at(i, q.x, q.y + (broken ? 0.03 * Math.sin(t * 3 + i) : 0), q.z, k); else pellets.hide(i); }); pellets.done();
      therm.set(clamp((temp + 20) / 90, 0, 1)); tag.set(`${fmt(temp, 0)} °C`);
      flow.forEach((a, i) => { const d = clamp(Math.abs(AIR - temp) / 22, 0, 1.6), x = X - 1.1 + i * 0.55, z = 1.1 - (i % 2) * 0.2, near = [x, 0.62, z * 0.8], far = [x, 0.62 + 0.28 + d * 0.65, z * 0.8 + 0.35]; if (temp < AIR) a.set(far, near); else a.set(near, far); a.visible = d > 0.12 && time > 12; });
      const show = solved; bars.children.forEach((b, i) => { const v = (i ? S.back / 100 : 1) * FULL * (i ? show : 1); b.scale.y = Math.max(0.001, v); b.position.y = 0.66 + v / 2; }); gain.set(`${S.back} back`);
      zoom.show({ a: S.a, b: S.b, share: 0.8 * (1 - solved), from, wet: broken, cold: clamp(0.35 + (temp + 10) / 45, 0.2, 1.8) });
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${S.name}, ${sign > 0 ? '' : 'gives out '}${fmt(Math.abs(S.H), 1)} kJ per mole${sign > 0 ? ' taken in' : ''}`); s.read('b', `${fmt(solved * p.dose)} g of ${fmt(p.dose)} g`); s.read('c', `${sign > 0 ? 'Coldest' : 'Hottest'} possible: ${fmt(coldest(), 0)} °C`); s.read('d', time < 0 ? 'Room temperature, waiting' : `${fmt(temp, 0)} °C after ${time < 60 ? `${fmt(time)} s` : `${fmt(time / 60)} min`}`);
    },
  };
}

// ---------- 3. honey ---------- (1 unit = 3.5 cm)

function honey(s, zoom) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), X = -2.15, R = 1.12, H = 2.35;
  root.add(table(s, { w: 9.4, d: 3.6, h: 0.14, y: 0, name: 'planks' }));
  const skin = [[0.001, 0.02], [R - 0.2, 0.02], [R - 0.08, 0.05], [R, 0.16], [R, H * 0.8], [R - 0.03, H * 0.88], [R - 0.16, H * 0.95], [R - 0.17, H * 1.12], [R - 0.15, H * 1.13]], jar = s.group(s.lathe(skin, 'glass', { opacity: 0.06, rough: 0.05, seg: 72, cast: false, side: undefined }), ...[1, 1.05].map((y) => s.ring(R - 0.16, 0.02, 'glass', { at: [0, H * y, 0], rot: [Math.PI / 2, 0, 0], opacity: 0.5, cast: false }))), syrup = s.lathe([[0.001, 0.07], [R - 0.2, 0.07], [R - 0.05, 0.18], [R - 0.05, H * 0.79], [R - 0.08, H * 0.86], [0.001, H * 0.86]], '#d0921a', { opacity: 0.86, rough: 0.42, glow: 0.22, side: undefined, seg: 72 }); syrup.material = syrup.material.clone(); jar.position.set(X, 0, 0); syrup.position.set(X, 0, 0); jar.renderOrder = 3; root.add(syrup, jar);
  // Lid with a screw thread leaning on the jar, and a wooden honey dipper.
  const lid = s.group(s.cyl(R * 0.9, 0.28, 'gold', { rough: 0.35, seg: 64 }), s.cyl(R * 0.74, 0.02, 'gold', { at: [0, 0.145, 0], rough: 0.3, seg: 64 })); for (let i = 0; i < (s.low ? 0 : 44); i++) lid.add(s.box(0.035, 0.22, 0.02, 'gold', { at: [Math.cos(i * 0.1428) * R * 0.905, 0, Math.sin(i * 0.1428) * R * 0.905], rot: [0, -i * 0.1428 + Math.PI / 2, 0], r: 0, cast: false })); lid.position.set(X - 1.35, 0.16, 1.05); root.add(lid);
  const stick = s.group(s.cyl(0.055, 2.7, 'wood', { at: [0, 1.75, 0] }), s.ball(0.08, 'wood', { at: [0, 3.1, 0] })); for (let i = 0; i < 7; i++) stick.add(s.cyl([0.16, 0.24, 0.28, 0.29, 0.27, 0.22, 0.14][i], 0.05, 'wood', { at: [0, 0.1 + i * 0.085, 0], seg: 28 })); stick.add(s.cyl(0.09, 0.62, 'wood', { at: [0, 0.35, 0] })); stick.position.set(X + 0.1, 0.8, 0.1); stick.rotation.z = -0.3; root.add(stick);
  const leafG = new THREE.CylinderGeometry(0.5, 0.5, 0.16, 6).scale(0.1, 1, 0.055), rosette = THREE.mergeGeometries([0, 1, 2, 3, 4, 5].map((i) => leafG.clone().scale(1, 7, 1).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(i * 1.1, i * 0.7, i * 0.52))))).scale(0.16, 0.16, 0.16);
  const n = s.low ? 260 : 620, C = s.many(rosette, n, '#f6e7bd', { rough: 0.35 }), E = Array.from({ length: n }, () => { const r = Math.sqrt(rand()) * (R - 0.16), a = rand() * 6.3, y = rand() ** 1.25; return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.14 + y * (H * 0.86 - 0.24), late: y * 0.62 + rand() * 0.38, size: rand.range(0.6, 1.25), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)) }; }).sort((a, b) => a.late - b.late); root.add(C.mesh);
  const calendar = s.label('', () => root.visible && [X, H + 1.15, 0], { side: 'top', priority: 2 });
  let day = 0, x = 0, clock = 1, data = [], seen = '';
  const GOLD = new THREE.Color('#d0921a'), CREAM = new THREE.Color('#ead39a'), from = [X + R * 0.75, 0.6, R * 0.6];
  s.anchor('grain', () => root.visible && x > 0.08 && [X - 0.3, 0.45, R * 0.85]); s.anchor('syrup', () => root.visible && [X + 0.45, H * 0.7, R * 0.8]); s.anchor('spoon', () => root.visible && [X + 0.62, 2.6, 0.1]);
  const G = { a: ['#e9b64f', 0.17], b: ['#e9b64f', 0.17] }, most = () => clamp(1 - (HONEY[p.kind].wat * along(GLUCOSE, 10, clamp(p.store, 0, 60))) / HONEY[p.kind].glu, 0, 1);
  return {
    root,
    start(again) { if (again || seen !== p.kind) { day = 0; x = 0; data = []; seen = p.kind; } zoom.root.visible = true; zoom.show({ ...G, share: x * 0.95, from, wet: true, instant: true }); },
    chart(ctx, w, h, c) {
      const rate = (k) => Array.from({ length: 81 }, (_, i) => [i - 20, growth(k, i - 20) * 100]), { mx, my } = axes(ctx, w, h, c, { xmin: -20, xmax: 60, ymax: 3, x: 'storage temperature, −20 to 60 °C →', y: 'how fast it sets, % per day', series: [{ data: rate(p.kind === 'rape' ? 'acacia' : 'rape'), color: c.muted, width: 1.4, dash: [4, 4] }, { data: rate(p.kind), color: c.accent, width: 2.8 }] });
      dot(ctx, mx(p.store), my(Math.min(3, growth(p.kind, p.store) * 100)), c.hot); label(ctx, 'too stiff to move', mx(-19), my(0) - 8, { color: c.muted, size: 11 }); label(ctx, 'too warm: it dissolves', mx(59), my(0) - 8, { color: c.muted, size: 11, align: 'right' });
    },
    update(dt, t) {
      const step = dt * 4.5, X1 = most(); day += step; const g = growth(p.kind, p.store); // 4.5 days per second
      if (x < X1) x = Math.min(X1, x + g * (0.15 + x * 1.7) * (1 - x / Math.max(0.05, X1)) * step + (g > 0 ? g * 0.02 * step : 0)); else x = Math.max(X1, x - step * 0.012 * Math.max(1, (p.store - 25) * 0.6));
      const k = x / 0.6; for (let i = 0; i < n; i++) { const q = E[i], u = smooth((k * 1.25 - q.late) / 0.24); if (u < 0.03) { C.hide(i); continue; } C.turn(i, X + q.x, q.y, q.z, q.size * u, q.q); } C.done();
      syrup.material.color.copy(GOLD).lerp(CREAM, clamp(k, 0, 1)); syrup.material.emissive.copy(syrup.material.color); syrup.material.opacity = 0.84 + 0.1 * clamp(k, 0, 1);
      calendar.set(day < 60 ? `day ${fmt(day)}` : `month ${fmt(day / 30.4)}`); zoom.show({ ...G, share: clamp(k, 0, 1) * 0.95, from, wet: true, cold: clamp(10 ** (0.35 * (stiff(20) - stiff(p.store))) * 0.5, 0.06, 1.6) });
      if ((clock += dt) < 0.15) return; clock = 0; const q = HONEY[p.kind], S = q.glu / q.wat / along(GLUCOSE, 10, clamp(p.store, 0, 60));
      s.read('a', `${q.name}: ${q.glu} % glucose, ${q.wat} % water`); s.read('b', `${fmt((1 - x) * 100)} % of the glucose`); s.read('c', S > 1 ? `${fmt(S, 1)} times what its water can keep` : 'Not full: everything can dissolve'); s.read('d', x > 0.35 ? 'Set, pale and spreadable' : x > 0.08 ? 'Grainy at the bottom' : S <= 1 ? 'Clear and runny, stays so' : 'Still clear');
    },
  };
}

// ---------- 4. kettle ---------- (1 unit = 6 cm)

function kettle(s, zoom) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(30), X = -2.1, Y = 0.36, R = 1.2, H = 2.5, WET = 1.55;
  root.add(table(s, { w: 9.4, d: 3.8, h: 0.14, y: 0, name: 'wood' }));
  const wall = [[R * 0.98, 0], [R, 0.05], [R * 0.98, 0.9], [R * 0.86, 1.9], [R * 0.72, H - 0.08], [R * 0.7, H]], open = { arc: Math.PI * 1.36, from: Math.PI * 0.42 };
  const k = s.group(); k.position.set(X, Y, 0); root.add(k, s.cyl(R * 1.06, 0.2, 'black', { at: [X, 0.1, 0], seg: 64 }), s.tube([[X - 1.2, 0.08, -0.3], [X - 1.9, 0.05, -0.9], [X - 2.3, 0.04, -1.6]], 0.045, 'black'));
  k.add(s.lathe([...wall, ...[...wall].reverse().map(([a, b]) => [a - 0.05, b])], 'steel', { ...open, rough: 0.22 }), s.lathe([[0.001, 0], [R * 0.98, 0], [R * 0.98, 0.05], [0.001, 0.05]], 'steel', { rough: 0.3 }), s.cyl(R * 1.01, 0.14, 'black', { at: [0, -0.08, 0], seg: 64 }));
  // Heating plate, lid with a knob, spout, handle with the switch.
  k.add(s.cyl(R * 0.86, 0.05, 'iron', { at: [0, 0.07, 0], seg: 60 }), s.lathe([[0.001, 0.2], [0.3, 0.17], [R * 0.66, 0.05], [R * 0.71, 0], [R * 0.71, -0.03], [0.001, -0.03]], 'steel', { at: [0, H, 0], rough: 0.22, seg: 60 }), s.lathe([[0.001, 0.2], [0.13, 0.17], [0.15, 0.08], [0.07, 0.03], [0.06, 0]], 'black', { at: [0, H + 0.17, 0] }));
  k.add(s.loft([{ at: [R * 0.75, 1.85, 0], r: [0.3, 0.3] }, { at: [R * 0.98, 2.12, 0], r: [0.2, 0.22] }, { at: [R * 1.2, 2.33, 0], r: [0.11, 0.14] }], 'steel', { closed: [true, false], rough: 0.22 }).rotateY(-0.6));
  k.add(s.loft([{ at: [-R * 0.7, 2.32, -0.12], r: [0.1, 0.13] }, { at: [-R * 1.15, 2.42, -0.14], r: [0.12, 0.15] }, { at: [-R * 1.52, 2.05, -0.16], r: [0.12, 0.15] }, { at: [-R * 1.55, 1.2, -0.16], r: [0.11, 0.14] }, { at: [-R * 1.38, 0.55, -0.14], r: [0.11, 0.14] }, { at: [-R * 1.02, 0.35, -0.12], r: [0.1, 0.12] }], 'black', { power: 2.6, rough: 0.5 }), s.box(0.1, 0.12, 0.2, 'red', { at: [-R * 1.6, 0.62, -0.15], rot: [0, 0, 0.5] }));
  const wide = (y) => (y < 0.9 ? R * 0.98 : R * (0.98 - 0.12 * (y - 0.9))) - 0.07, pool = s.lathe([[0.001, 0.1], [wide(0.1), 0.1], [wide(0.9), 0.9], [wide(WET), WET], [0.001, WET]], 'water', { opacity: 0.42, rough: 0.1, seg: 60, side: undefined, cast: false }); pool.renderOrder = 2; k.add(pool);
  // The crust: a rough disc on the plate and a ring up the wall.
  const seg = s.low ? 26 : 60, disc = new THREE.CircleGeometry(R * 0.84, seg).rotateX(-Math.PI / 2), rings = s.low ? 6 : 16, plate = new THREE.RingGeometry(0.001, R * 0.88, seg, rings).rotateX(-Math.PI / 2), base = plate.attributes.position.array.slice(), rough = Array.from({ length: base.length / 3 }, (_, i) => 0.45 + 0.55 * Math.abs(Math.sin(base[i * 3] * 7.3 + Math.sin(base[i * 3 + 2] * 9)) * Math.sin(base[i * 3 + 2] * 8.1 + 1)) + rand.range(-0.1, 0.12)); disc.dispose();
  const crust = s.mesh(plate, '#ece6d8', { tex: 'plaster', texSize: 0.5, rough: 0.95, side: 'double' }); crust.position.y = 0.098; k.add(crust);
  const band = s.lathe([[wide(0.12) + 0.012, 0.12], [wide(0.9) + 0.012, 0.9], [wide(WET) + 0.012, WET - 0.02]], '#ece6d8', { ...open, tex: 'plaster', texSize: 0.5, rough: 0.95 }); band.material = band.material.clone(); band.material.transparent = true; k.add(band);
  const bub = s.many('ball', 90, 'white', { r: 0.06, opacity: 0.55, cast: false }), U = Array.from({ length: 90 }, () => ({ a: rand() * 6.3, r: Math.sqrt(rand()), f: rand(), v: rand.range(0.5, 1) })); k.add(bub.mesh);
  const steam = s.many('ball', 26, 'foam', { r: 0.16, opacity: 0.22, cast: false }); root.add(steam.mesh);
  s.label('CO₂ leaves', () => root.visible && fizz > 0.35 && [X + 0.35, Y + WET + 0.45, 0.5], { side: 'right', plain: true });
  let T = 15, auto = 0, mm = 0, acid = 0, clock = 1, fizz = 0, target = 0, gone = 0, left = 0, washed = false; // gone: share of the extra carbon dioxide that has left
  const from = [X + 0.6, Y + 0.2, 0.75], drops = (C, g = gone) => (g * Math.max(0, p.hard - chalk(C))) / 1000; // grams per litre that fall out
  // One litre per boil on 200 square centimetres, 2.7 g per cubic centimetre; about half sticks.
  const thick = () => (p.boils * drops(100, 1) * 0.5) / (200 * 2.71) * 10;
  s.anchor('scale', () => root.visible && target > 0.02 && [X - 0.35, Y + 0.16, 0.7]); s.anchor('plate', () => root.visible && [X + 0.3, Y + 0.12, 0.85]); s.anchor('fizz', () => root.visible && [X + 0.1, Y + 0.75, 0.6]);
  const KIND = { a: [ATOM.Ca[0], 0.15], b: ['#d8d2c4', 0.16] };
  return {
    root,
    start(again) { washed = false; T = p.hot; gone = smooth((T - 35) / 55); auto = 0; acid = 0; if (again) { s.set('hot', 15); s.set('boils', 0); T = 15; gone = 0; } mm = thick(); zoom.root.visible = true; zoom.show({ ...KIND, share: this.share(), from, instant: true }); },
    share: () => clamp(drops(T) / Math.max(0.05, p.hard / 1000), 0, 1) * 0.6 + clamp(mm / 0.6, 0, 1) * 0.35,
    go() { acid = 0; washed = false; auto = 1; left = 3.4; s.set('hot', 100); },
    clean() { acid = 1; washed = true; auto = 0; s.set('hot', 40); if (mm < 0.02) mm = 0.5; },
    chart(ctx, w, h, c) {
      const { mx, my } = axes(ctx, w, h, c, { xmin: 10, xmax: 100, ymax: 500, x: 'water temperature, 10 to 100 °C →', y: 'milligrams of chalk per litre', series: [{ data: Array.from({ length: 46 }, (_, i) => [10 + i * 2, Math.min(500, chalk(10 + i * 2, 0.05))]), color: c.cold, width: 2 }, { data: Array.from({ length: 46 }, (_, i) => [10 + i * 2, chalk(10 + i * 2)]), color: c.accent, width: 2.8 }] });
      const y = my(Math.min(500, p.hard - drops(T) * 1000)); label(ctx, 'fresh from the ground, rich in CO₂', mx(30), my(Math.min(500, chalk(30, 0.05))) - 7, { color: c.cold, size: 11 }); label(ctx, 'after the CO₂ has left', mx(12), my(chalk(12)) - 7, { color: c.accent, size: 11 });
      ctx.strokeStyle = c.hot; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(mx(T), my(Math.min(500, p.hard))); ctx.lineTo(mx(T), y); ctx.stroke(); ctx.setLineDash([]); dot(ctx, mx(T), y, c.hot);
    },
    update(dt, t) {
      T += clamp(p.hot - T, -dt * 30, dt * 13); if (T < 30 && p.hot < 30) gone = Math.max(0, gone - dt); else gone = Math.max(gone, Math.min(gone + dt * 0.5, smooth((T - 35) / 55))); // cold again: fresh water
      if (auto && T > 99) { s.set('boils', Math.min(300, p.boils + Math.max(1, Math.round(dt * 45)))); if ((left -= dt) < 0) auto = 0; }
      if (acid) { mm = Math.max(0, mm - dt * 0.085); if (mm <= 0) { acid = 0; if (p.boils) s.set('boils', 0); } } else mm += (thick() - mm) * Math.min(1, dt * 3);
      target = mm; fizz = acid && mm > 0.02 ? 1 : clamp((T - 35) / 60, 0, 1) * clamp((100.5 - T) / 3 + 0.4, 0.2, 1);
      const pos = plate.attributes.position; for (let i = 0; i < rough.length; i++) pos.setY(i, Math.min(0.5, mm * 0.42 * rough[i])); pos.needsUpdate = true; plate.computeVertexNormals(); crust.visible = mm > 0.004; band.material.opacity = clamp(mm * 1.3, 0, 0.9); band.visible = mm > 0.03;
      const boil = clamp((T - 92) / 7, 0, 1), many = acid ? 80 : fizz * 26 + boil * 60; U.forEach((q, i) => { if (i > many) { bub.hide(i); return; } q.f += dt * q.v * (0.45 + boil * 0.9); if (q.f > 1) q.f -= 1; const y = 0.14 + q.f * (WET - 0.2), r = q.r * (R - 0.3); bub.at(i, Math.cos(q.a) * r + Math.sin(t * 4 + i) * 0.03, y, Math.sin(q.a) * r, (0.4 + q.f * 0.7) * (boil > 0.3 && i % 2 ? 1.9 : 1) * (acid ? 0.6 : 1)); }); bub.done();
      const n = clamp((T - 70) / 28, 0, 1); for (let i = 0; i < 26; i++) { const f = (i / 26 + t * 0.22) % 1; if (f > n * 1.2 || n < 0.05) steam.hide(i); else steam.at(i, X + 1.12 + f * 0.5 + Math.sin(t + i) * 0.07, Y + 2.3 + f * 1.25, 0.72 + f * 0.2, 0.35 + f * 1.4); } steam.done();
      zoom.show({ ...KIND, share: this.share(), from, cold: 0.5 + T / 80 });
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', acid ? 'Vinegar: CaCO₃ + acid → dissolved calcium + CO₂ + water' : 'Ca²⁺ + 2 HCO₃⁻ → CaCO₃ + CO₂ + H₂O'); s.read('b', `${fmt(p.hard - drops(T) * 1000)} of ${fmt(p.hard)} mg per litre`); s.read('c', `${fmt(chalk(T))} mg per litre at ${fmt(T)} °C, in open air`); s.read('d', mm < 0.005 ? (washed ? 'Clean again' : drops(T) > 0.02 ? `${fmt(drops(T) * 1000)} mg per litre fall out as chalk` : 'The plate is clean') : `Crust about ${fmt(mm, 2)} mm thick after ${fmt(p.boils)} boils`);
    },
  };
}
