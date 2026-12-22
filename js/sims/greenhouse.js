// The greenhouse effect. Three scenes: a column of air with sunlight, infrared light and the molecules that
// catch it (temperature from an energy balance with a warm upper and a slow deep ocean), a parked car cut open,
// and the fingerprints that show where the extra carbon dioxide comes from.
import { fmt, clamp, plot, label } from '../kit.js';
import { tree, house, cloud, thermometer, sun } from '../sim/props.js';

const SUN = 340, SIGMA = 5.67e-8, T0 = 14, KEEP = 1.25; // W/m² of sunlight, °C in 1850, W/m² more heat to space per °C (3 °C for doubled CO₂)
export const trapped = (ppm) => 5.35 * Math.log(ppm / 280); // W/m² held back compared with 1850
export const heatOut = (T, ppm, gases) => (gases ? SUN * 0.7 - trapped(ppm) + KEEP * (T - T0) : SIGMA * (T + 273.15) ** 4);
export const settle = (ppm, bright, gases) => { const take = SUN * (1 - bright / 100); return gases ? T0 + (take - SUN * 0.7 + trapped(ppm)) / KEEP : (take / SIGMA) ** 0.25 - 273.15; };

// Measured carbon dioxide in the air (parts per million) and its carbon-13 (‰), from ice cores and air samples.
const CO2 = [[1850, 285], [1875, 290], [1900, 296], [1925, 305], [1950, 311], [1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414], [2025, 427]];
const C13 = [[1850, -6.6], [1875, -6.65], [1900, -6.7], [1925, -6.85], [1950, -6.95], [1960, -7.05], [1970, -7.25], [1980, -7.55], [1990, -7.8], [2000, -8.05], [2010, -8.3], [2020, -8.5], [2025, -8.6]];
const look = (table, x) => { let i = 1; while (i < table.length - 1 && x > table[i][0]) i++; const [a, b] = [table[i - 1], table[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
// Where extra carbon might come from: its carbon-13 (‰), its carbon-14 (‰ against fresh air) and the oxygen used up per CO₂ left in the air.
const SOURCES = { fossil: [-28, -1000, -2.1], volcano: [-5, -1000, 0], ocean: [-8, -100, 0.3], wood: [-26, 0, -1.8] };
const MIXED = 0.29; // the sea and the forests swap carbon with the air all the time, which waters every change down
/** What the air would look like in a year if all the extra carbon dioxide came from one source. */
export function fingerprint(source, year) {
  const [d13, d14, ox] = SOURCES[source], c = look(CO2, year), part = ((c - 285) / c) * MIXED;
  return { c13: -6.6 + (d13 + 6.6) * part, c14: d14 * part, o2: ox * (c - 285) };
}

/** Air inside a parked car (°C) after some minutes: heat in through the glass against heat out through body and windows. */
export function cabin(minutes, outside, open, shade) {
  const loss = 55 + 220 * (open / 100) ** 1.3, gain = shade ? 330 : 1500; // W/K, W
  return outside + (gain / loss) * (1 - Math.exp((-minutes * 60 * loss) / 92000));
}

export default {
  id: 'greenhouse',
  label: 'A block of air over land and sea: sunlight comes in, infrared light is caught by gas molecules on its way out',
  shadow: 7,
  views: {
    home: { from: [3.4, 4.7, 13.4], at: [0, 2.85, 0] },
    catch: { from: [1.6, 3.2, 7.4], at: [-0.2, 2.2, 0] },
    top: { from: [1.8, 5.4, 10], at: [0.2, 4, 0] },
    car: { from: [3.6, 4, 9.4], at: [0, 1.6, 0] },
    cabin: { from: [1.6, 2.7, 5.4], at: [0.3, 1.5, 0] },
    source: { from: [2.2, 3.8, 11.4], at: [0.55, 1.75, 0] },
    gauges: { from: [3.2, 2.8, 7.6], at: [2.9, 1.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'air', options: [{ value: 'air', label: 'Light and air', view: 'home' }, { value: 'car', label: 'Parked car', view: 'car' }, { value: 'source', label: 'Whose CO₂?', view: 'source' }] },
    co2: { label: 'Carbon dioxide', min: 180, max: 1120, step: 10, value: 420, unit: 'ppm', digits: 0, when: (p) => p.mode === 'air' && p.gases },
    bright: { label: 'Sunlight reflected', min: 20, max: 40, step: 1, value: 30, unit: '%', digits: 0, when: (p) => p.mode === 'air' },
    gases: { label: 'Greenhouse gases in the air', value: true, when: (p) => p.mode === 'air' },
    minutes: { label: 'Time in the Sun', min: 0, max: 90, step: 1, value: 45, unit: 'min', digits: 0, when: (p) => p.mode === 'car' },
    outside: { label: 'Air outside', min: 5, max: 42, step: 1, value: 28, unit: '°C', digits: 0, when: (p) => p.mode === 'car' },
    open: { label: 'Windows open', min: 0, max: 100, step: 5, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'car' },
    shade: { label: 'Park in the shade', value: false, when: (p) => p.mode === 'car' },
    origin: { label: 'Extra carbon comes from', value: 'fossil', options: [{ value: 'fossil', label: 'Coal, oil, gas' }, { value: 'volcano', label: 'Volcanoes' }, { value: 'ocean', label: 'The sea' }, { value: 'wood', label: 'Forests' }], when: (p) => p.mode === 'source' },
    year: { label: 'Year', min: 1850, max: 2025, step: 1, value: 2025, format: (v) => String(Math.round(v)), when: (p) => p.mode === 'source' },
  },
  actions: { y1850: '1850 (280 ppm)', now: 'Today (420 ppm)', double: 'Doubled (560 ppm)', reset: 'Reset' },
  readouts: { a: 'First', b: 'Second', c: 'Third' },
  notes: {
    molecule: { title: 'Carbon dioxide', text: 'Three atoms in a row, black and red. They bend and shake when infrared light hits them. Nitrogen and oxygen, which are not drawn, let it pass.' },
    balance: { title: 'The balance at the top', text: 'As long as less heat goes out than comes in, the Earth gets warmer. A warmer Earth sends out more, until both are equal again.' },
    dash: { title: 'The dashboard', text: 'Dark plastic takes up sunlight and can get hotter than 70 °C. It then heats the air and everything around it.' },
    glass: { title: 'The window', text: 'Glass lets sunlight in. It holds back infrared light and, above all, it keeps the hot air from blowing away.' },
    ring: { title: 'Dark ring: measured', text: 'The rings show what has really been measured in the air. The coloured columns show what the chosen source would do.' },
    box: { title: 'A sample of the air', text: 'Each molecule stands for 4 parts per million of carbon dioxide. The orange ones have been added since 1850.' },
  },
  anchors: ['sunlight', 'infra', 'ice', 'therm', 'in', 'out', 'air', 'gap', 'rays', 'c13', 'c14', 'o2', 'maker', 'seat'],
  chart: { height: 130, label: 'Temperature over the years, temperature in the car, or carbon dioxide since 1850' },

  build(s) {
    s.ground(0);
    const { p } = s, scenes = { air: air(s), car: parked(s), source: origin(s) };
    const go = (ppm, T) => { s.set('mode', 'air'); s.set('gases', true); s.set('bright', 30); s.set('co2', ppm); scenes.air.from(T); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, origin: () => scenes.source.pick(), bright: () => scenes.air.snow() },
      act: {
        y1850: () => go(280, T0), now: () => go(420, 15), double: () => go(560, 15),
        reset() { for (const [k, v] of Object.entries({ co2: 420, bright: 30, gases: true, minutes: 45, outside: 28, open: 0, shade: false, origin: 'fossil', year: 2025 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- light, heat and molecules ----------

function air(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), X = 3.7, Z = 1.8, TOP = 4.7;
  root.add(s.box(7.8, 0.36, 4, 'soil', { at: [0, 0.18, 0] }), s.box(4.7, 0.07, 4, 'grass', { at: [-0.2, 0.39, 0] }), s.box(1.75, 0.05, 4, 'water', { at: [3.02, 0.385, 0] }));
  const snow = s.box(1, 0.1, 4, 'white'); root.add(snow, edges(s, 7.8, TOP - 0.42, 4, 'faint', [0, (TOP + 0.42) / 2, 0]));
  const home = house(s, { w: 0.6, h: 0.4, d: 0.45 }); home.position.set(-0.4, 0.42, 1.1); root.add(home);
  for (const [x, z, h] of [[0.4, 1.3, 0.75], [0.8, -0.9, 0.9], [-1, -1.1, 0.8], [1.5, 0.6, 0.7], [-0.2, -0.4, 0.65], [1.2, 1.4, 0.6]]) { const o = tree(s, { h, seed: x * 3, kind: x > 1 ? 'pine' : 'round' }); o.position.set(x, 0.42, z); root.add(o); }
  const puff = cloud(s, { size: 1.5, seed: 4 }); puff.position.set(-0.9, 3.35, -0.7); root.add(puff);
  const therm = thermometer(s, { h: 2 }); therm.position.set(-3.55, 0.42, 1.65); root.add(therm);
  // Molecules: carbon dioxide (one for 10 ppm) and water vapour.
  const NC = 112, NW = 26, N = NC + NW, core = s.many('ball', N, 'ink', { r: 0.085, cast: false, seg: 2 }), sides = s.many('ball', N * 2, 'red', { r: 0.065, cast: false, seg: 2 }); root.add(core.mesh, sides.mesh);
  const M = Array.from({ length: N }, (_, i) => ({ x: rand.range(-X, X), y: rand.range(0.8, TOP - 0.25), z: rand.range(-Z, Z), vx: rand.gauss() * 0.12, vy: rand.gauss() * 0.12, vz: rand.gauss() * 0.12, a: rand() * 6.3, b: rand() * 3, hot: 0, wet: i >= NC, held: null }));
  const black = s.tone('ink'), blue = s.tone('water'), white = s.tone('white'), glowing = s.tone('orange');
  M.forEach((m, i) => { for (const k of [0, 1]) sides.tint(i * 2 + k, m.wet ? white : 'red'); });
  // Light: yellow darts from the Sun, red ones for infrared.
  const dart = new THREE.CapsuleGeometry(0.035, 0.24, 3, 8), NS = 26, NI = 54, rays = s.many(dart, NS, 'sun', { cast: false, plain: true }), heat = s.many(dart, NI, 'hot', { cast: false, plain: true }); root.add(rays.mesh, heat.mesh);
  const UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion();
  const S = Array.from({ length: NS }, () => ({})), I = Array.from({ length: NI }, () => ({ on: false, wait: rand() * 5 }));
  const sunny = (r, first) => { r.x = rand.range(-X + 1, X + 0.4); r.y = first ? rand.range(0.5, 6) : 6 + rand() * 1.5; r.z = rand.range(-Z, Z); r.vx = -0.75; r.vy = -2.6; r.back = rand() * 100 < p.bright; r.high = r.back && rand() < 0.65; };
  S.forEach((r) => sunny(r, true));
  const send = (r) => { const a = rand() * 6.283, c = rand.range(0.55, 1), k = 1.9; r.on = true; r.free = 0.3; r.x = rand.range(-X, X); r.y = 0.45; r.z = rand.range(-Z, Z); r.v = [Math.cos(a) * Math.sqrt(1 - c * c) * k, c * k, Math.sin(a) * Math.sqrt(1 - c * c) * k]; };
  const inA = s.arrow('sun', { r: 0.075 }), outA = s.arrow('hot', { r: 0.075 }); root.add(inA, outA);
  let T = 15.2, deep = 14.4, yr = 0, clock = 1, hist = [];
  const on = (f) => () => root.visible && f();
  const lin = s.label('', on(() => [-2.5, 5.75, 0]), { side: 'top', tone: 'warn' }), lout = s.label('', on(() => [2.5, 5.75, 0]), { side: 'top', tone: 'hot' }), lt = s.label('', on(() => [-3.55, 2.5, 1.65]), { side: 'top', tone: 'hot', priority: 3 });
  s.anchor('molecule', on(() => { if (!p.gases) return false; const n = Math.round(p.co2 / 10); let best = null, score = -9; for (let i = 0; i < n; i++) { const m = M[i], k = m.z - Math.abs(m.x - 0.4) * 0.7 - Math.abs(m.y - 2.4) * 0.6; if (k > score) { score = k; best = m; } } return [best.x, best.y, best.z]; }));
  s.anchor('balance', on(() => [2.5, 5.2, 0])); s.anchor('in', on(() => [-2.5, 5.2, 0])); s.anchor('out', on(() => [2.5, 5.2, 0])); s.anchor('ice', on(() => [-2.9, 0.48, 1.2])); s.anchor('therm', on(() => [-3.55, 2.25, 1.7]));
  s.anchor('sunlight', on(() => { const r = S.reduce((a, b) => (Math.abs(b.y - 4) < Math.abs(a.y - 4) ? b : a)); return [r.x, r.y, r.z]; })); s.anchor('infra', on(() => { const r = I.filter((k) => k.on && k.z > 0).sort((a, b) => Math.abs(a.y - 1.6) - Math.abs(b.y - 1.6))[0]; return r && [r.x, r.y, r.z]; }));
  return {
    root,
    snow() { const w = 0.35 + ((p.bright - 20) / 20) * 2.1; snow.scale.x = w; snow.position.set(-3.9 + w / 2, 0.4, 0); },
    from(v) { T = v; deep = T - 0.55 * (v > T0); yr = 0; hist = [[0, T]]; clock = 1; },
    start() { const e = settle(p.co2, p.bright, p.gases); T = p.gases && p.co2 === 420 && p.bright === 30 ? 15 : e; deep = T - 0.55; yr = 0; hist = [[0, T]]; clock = 1; },
    update(dt) {
      // Energy balance: six years pass every second. The upper ocean warms first and hands heat on to the deep sea.
      const take = SUN * (1 - p.bright / 100), step = (dt * 6) / 4; let out = 0;
      for (let i = 0; i < 4; i++) { out = heatOut(T, p.co2, p.gases); const down = 0.67 * (T - deep); T += ((take - out - down) / 8.2) * step; deep += (down / 109) * step; }
      yr += dt * 6;
      const nC = p.gases ? Math.round(p.co2 / 10) : 0, nW = p.gases ? Math.round(clamp(16 * Math.exp(0.065 * (T - 14)), 4, NW)) : 0;
      M.forEach((m, i) => {
        if (m.wet ? i - NC >= nW : i >= nC) { core.hide(i); sides.hide(i * 2); sides.hide(i * 2 + 1); m.held = null; m.off = true; return; }
        m.off = false; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt;
        if (Math.abs(m.x) > X) m.vx = -Math.sign(m.x) * Math.abs(m.vx); if (m.y > TOP - 0.2) m.vy = -Math.abs(m.vy); else if (m.y < 0.75) m.vy = Math.abs(m.vy); if (Math.abs(m.z) > Z) m.vz = -Math.sign(m.z) * Math.abs(m.vz);
        const shake = m.held ? 0.05 * Math.sin(m.hot * 45) : 0, ca = Math.cos(m.a), sa = Math.sin(m.a), cb = Math.cos(m.b), L = m.wet ? 0.085 : 0.15, bend = m.wet ? 0.06 : shake;
        core.at(i, m.x, m.y + bend, m.z, m.held ? 1.35 : 1).tint(i, m.held ? glowing : m.wet ? blue : black);
        sides.at(i * 2, m.x + ca * cb * L, m.y + sa * L - bend, m.z + ca * Math.sin(m.b) * L, m.wet ? 0.75 : 1); sides.at(i * 2 + 1, m.x - ca * cb * L, m.y - sa * L - bend, m.z - ca * Math.sin(m.b) * L, m.wet ? 0.75 : 1);
        if (m.held && (m.hot -= dt) <= 0) { const r = m.held, a = rand() * 6.283, c = rand.range(-1, 1), k = 1.9; m.held = null; r.on = true; r.free = 0.28; r.x = m.x; r.y = m.y; r.z = m.z; r.v = [Math.cos(a) * Math.sqrt(1 - c * c) * k, c * k, Math.sin(a) * Math.sqrt(1 - c * c) * k]; }
      });
      core.done(); sides.done();
      S.forEach((r, i) => {
        r.x += r.vx * dt; r.y += r.vy * dt;
        const floor = r.high ? 3.6 : 0.5;
        if (r.vy < 0 && r.y < floor) { if (r.back) { r.vy = 2.6; if (!r.high) r.x = Math.min(r.x, -3.9 + snow.scale.x); } else sunny(r); } else if (r.y > 6.6 && r.vy > 0) sunny(r);
        if (Math.abs(r.x) < 4.4 && r.y < 6) rays.turn(i, r.x, r.y, r.z, 1, q.setFromUnitVectors(UP, v.set(r.vx, r.vy, 0).normalize())); else rays.hide(i);
      }); rays.done();
      I.forEach((r, i) => {
        if (!r.on) { heat.hide(i); if (r.caught) return; if ((r.wait -= dt) < 0) { send(r); } return; }
        r.free -= dt; r.x += r.v[0] * dt; r.y += r.v[1] * dt; r.z += r.v[2] * dt;
        if (Math.abs(r.x) > X) r.v[0] = -Math.sign(r.x) * Math.abs(r.v[0]); if (Math.abs(r.z) > Z) r.v[2] = -Math.sign(r.z) * Math.abs(r.v[2]);
        if (r.y > 6 || r.y < 0.42) { r.on = false; r.wait = rand.range(0.1, 1.6); heat.hide(i); return; }
        if (r.free < 0 && r.y < TOP) for (const m of M) if (!m.off && !m.held && (m.x - r.x) ** 2 + (m.y - r.y) ** 2 + (m.z - r.z) ** 2 < 0.075) { m.held = r; m.hot = 0.5; r.on = false; r.caught = true; heat.hide(i); return; }
        r.caught = false; heat.turn(i, r.x, r.y, r.z, 1, q.setFromUnitVectors(UP, v.set(...r.v).normalize()));
      }); heat.done();
      inA.set([-2.5, 5.7, 0], [-2.5, 4.75, 0]); outA.set([2.5, 4.75, 0], [2.5, 4.75 + 0.95 * clamp(out / take, 0.3, 1.3), 0]); therm.set((T + 25) / 50);
      if ((clock += dt) < 0.12) return; clock = 0;
      hist.push([yr, T]); if (hist.length > 700) hist = hist.filter((_, i) => i % 2 === 0);
      lin.set(`in ${fmt(take, 1)} W/m²`); lout.set(`out ${fmt(out, 1)} W/m²`); lt.set(`${fmt(T, 1)} °C`);
      const d = take - out; s.read('a', `Average temperature: ${fmt(T, 1)} °C`); s.read('b', Math.abs(d) < 0.12 ? 'In balance' : `${d > 0 ? 'Gains' : 'Loses'} ${fmt(Math.abs(d), 1)} W per m²`); s.read('c', `Will settle at ${fmt(settle(p.co2, p.bright, p.gases), 1)} °C`);
    },
    chart(ctx, w, h, c) {
      const end = settle(p.co2, p.bright, p.gases), all = hist.map((k) => k[1]), lo = Math.min(end, 13.5, ...all) - 0.4, hi = Math.max(end, 16.5, ...all) + 0.4, x1 = Math.max(100, yr);
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 128, h: h - 36, xmax: x1, ymin: lo, ymax: hi, c, xlabel: 'years from now on', series: [{ data: [[0, end], [x1, end]], color: c.muted, dash: [4, 4] }, { data: hist, color: c.hot }] });
      label(ctx, `${fmt(hi - 0.4, 0)} °C`, 38, my(hi - 0.4) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, `${fmt(lo + 0.4, 0)} °C`, 38, my(lo + 0.4) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'settles here', mx(x1) + 6, my(end) + 4, { color: c.muted, size: 11 });
    },
  };
}

// ---------- a car in the Sun, cut open ----------

function parked(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), paint = 'teal';
  root.add(s.box(8.4, 0.1, 4.6, 'concrete', { at: [0, 0.03, 0] }));
  // Front and rear are solid; the near door is left away so that we look inside.
  root.add(s.extrude([[1.5, 0.45], [2.85, 0.45], [2.98, 0.8], [2.85, 1.12], [1.45, 1.36]], 2.2, paint, { bevel: 0.06 }), s.extrude([[-2.9, 0.5], [-2, 0.45], [-1.95, 1.4], [-2.8, 1.36], [-2.98, 1.1]], 2.2, paint, { bevel: 0.06 }));
  root.add(s.box(3.6, 0.12, 2.2, 'iron', { at: [-0.25, 0.48, 0] }), s.box(3.5, 0.9, 0.09, paint, { at: [-0.25, 0.94, -1.1] }), s.box(3.5, 0.16, 0.09, paint, { at: [-0.25, 0.5, 1.1] }));
  const post = (a, b, r = 0.05) => root.add(s.tube([a, a.map((v, i) => (v + b[i]) / 2), b], r, paint));
  for (const z of [-1.05, 1.05]) { post([1.5, 1.38, z], [0.55, 2.36, z * 0.92]); post([-0.6, 1.38, z], [-0.6, 2.38, z * 0.92], 0.04); post([-2, 1.4, z], [-1.6, 2.36, z * 0.92]); }
  root.add(s.box(2.25, 0.09, 2.05, paint, { r: 0.04, at: [-0.52, 2.4, 0] }));
  const pane = (pts, o = 0.2) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 1, 2, 0, 2, 3].flatMap((i) => pts[i])), 3)); g.computeVertexNormals(); const m = s.mesh(g, 'glass', { opacity: o, side: 'double', rough: 0.1 }); root.add(m); return m; };
  pane([[1.5, 1.36, -1.05], [1.5, 1.36, 1.05], [0.55, 2.36, 0.97], [0.55, 2.36, -0.97]], 0.3); pane([[-2, 1.4, -1.05], [-2, 1.4, 1.05], [-1.6, 2.36, 0.97], [-1.6, 2.36, -0.97]], 0.3);
  // Side windows slide down with "Windows open".
  const slide = [-1, 1].flatMap((k) => [[[1.45, 1.38], [-0.55, 1.38], [-0.55, 2.35], [0.52, 2.35]], [[-0.65, 1.38], [-1.95, 1.4], [-1.6, 2.35], [-0.65, 2.35]]].map((q) => ({ q, k, m: pane(q.map(([x, y]) => [x, y, k * (1.05 - (y > 2 ? 0.08 : 0))]), 0.2) })));
  const wheel = (x, z) => { root.add(s.cyl(0.46, 0.3, 'black', { at: [x, 0.52, z], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.25, 0.32, 'steel', { at: [x, 0.52, z], rot: [Math.PI / 2, 0, 0], seg: 8 })); }; for (const x of [1.95, -2.2]) for (const z of [-1.05, 1.05]) wheel(x, z);
  for (const z of [-0.75, 0.75]) root.add(s.ball(0.14, 'yellow', { at: [2.93, 0.95, z], glow: 0.2 }));
  const own = (m) => { m.material = m.material.clone(); return m; };
  const dash = own(s.box(0.5, 0.3, 2, 'black', { r: 0.1, at: [1.28, 1.36, 0] })), seats = []; root.add(dash);
  for (const [x, w] of [[-0.05, 0.75], [-1.35, 0.75]]) for (const z of [-0.5, 0.5]) { const a = own(s.box(w, 0.24, 0.8, 'iron', { r: 0.1, at: [x, 0.8, z] })), b = own(s.box(0.2, 0.95, 0.78, 'iron', { r: 0.08, at: [x - 0.42, 1.28, z], rot: [0, 0, 0.16] })); seats.push(a, b); root.add(a, b); }
  root.add(s.ring(0.24, 0.035, 'black', { at: [0.92, 1.5, -0.5], rot: [0, Math.PI / 2 - 0.35, 0] }));
  const star = sun(s, { r: 0.42 }); star.position.set(3.4, 5, -1.4); root.add(star);
  const shadeTree = s.group(s.cyl(0.14, 2.6, 'darkwood', { at: [0, 1.3, 0] }), s.blob(1.75, 'leaf', { at: [0, 3.9, 0], squash: [1.5, 0.62, 1], bump: 0.25, seed: 3 })); shadeTree.position.set(0.9, 0.05, -1.9); root.add(shadeTree);
  // Sunlight aims at the dashboard and the seats; every ray that arrives leaves a red one that stays inside.
  const dart = new THREE.CapsuleGeometry(0.03, 0.22, 3, 8), NR = 30, rays = s.many(dart, NR, 'sun', { cast: false, plain: true }), infra = s.many(dart, NR, 'hot', { cast: false, plain: true }); root.add(rays.mesh, infra.mesh);
  const dir = new THREE.Vector3(-0.55, -0.83, 0.16).normalize(), UP = new THREE.Vector3(0, 1, 0), qs = new THREE.Quaternion().setFromUnitVectors(UP, dir), q = new THREE.Quaternion(), v = new THREE.Vector3();
  const goals = [[1.28, 1.5], [1.15, 1.5], [0.05, 0.94], [0.2, 0.94], [-0.1, 0.94], [-1.2, 0.94]], R = Array.from({ length: NR }, (_, i) => ({ g: goals[i % goals.length], z: rand.range(-0.85, 0.85), u: rand() * 1.8, a: rand() * 6.28 }));
  // Air inside: grains that heat up, rise and go round; an open window lets some of them out.
  const NA = 130, air = s.many('ball', NA, 'sky', { r: 0.045, cast: false }); root.add(air.mesh);
  const A = Array.from({ length: NA }, () => ({ x: rand.range(-1.8, 1.2), y: rand.range(1, 2.25), z: rand.range(-0.9, 0.9), k: rand.range(0.6, 1.3), s: rand() * 6.3, out: 0 }));
  const cool = s.tone('water'), warm = s.tone('orange'), hot = s.tone('red'), dark = s.tone('black'), cloth = s.tone('iron'), mix = new THREE.Color(), shadeOf = (T) => (T < 40 ? mix.lerpColors(cool, warm, clamp((T - 15) / 25, 0, 1)) : mix.lerpColors(warm, hot, clamp((T - 40) / 25, 0, 1)));
  const therm = thermometer(s, { h: 1.5 }), outer = thermometer(s, { h: 1.5, name: 'cold' }); therm.scale.setScalar(0.75); therm.position.set(-0.62, 1.14, 1.0); outer.position.set(-3.7, 0.08, 1.5); root.add(therm, outer);
  let clock = 1, T = 28;
  const on = (f) => () => root.visible && f();
  const lIn = s.label('', on(() => [-0.62, 2.55, 0.9]), { side: 'top', tone: 'hot', priority: 3 }), lOut = s.label('', on(() => [-3.7, 1.62, 1.5]), { side: 'top', tone: 'cold' }), lDash = s.label('', on(() => [1.45, 1.55, 0.7]), { side: 'right', tone: 'hot' });
  s.anchor('dash', on(() => [1.25, 1.5, 0.6])); s.anchor('glass', on(() => [0.95, 1.95, 0.7])); s.anchor('air', on(() => [-0.9, 2.05, 0.6])); s.anchor('seat', on(() => [-0.05, 0.95, 0.75])); s.anchor('gap', on(() => p.open > 0 && [-0.1, 2.36 - (p.open / 100) * 0.4, 1])); s.anchor('rays', on(() => !p.shade && [1.95, 2.55, 0.1]));
  const surface = () => T + (p.shade ? 4 : 23) * (1 - Math.exp(-p.minutes / 12));
  return {
    root,
    update(dt, t) {
      T = cabin(p.minutes, p.outside, p.open, p.shade); const top = surface(), wind = p.open / 100;
      shadeTree.visible = p.shade;
      slide.forEach(({ m, q: c, k }) => { const pos = m.geometry.attributes.position, order = [0, 1, 2, 0, 2, 3]; order.forEach((j, i) => { const low = c[j][1] < 2 ? c[j] : null, y = low ? c[j][1] : 2.35 - 0.93 * wind, twin = c[j === 2 ? 1 : 0], x = low ? c[j][0] : c[j][0] + (twin[0] - c[j][0]) * wind; pos.setXYZ(i, x, y, k * (1.05 - (low ? 0 : 0.08 * (1 - wind)))); }); pos.needsUpdate = true; });
      R.forEach((r, i) => {
        r.u += dt * 0.75; if (r.u > 2) { r.u -= 2; r.z = rand.range(-0.85, 0.85); r.a = rand() * 6.28; }
        if (p.shade) { rays.hide(i); infra.hide(i); return; }
        const back = Math.max(0, 1 - r.u) * 3.6; // way still to go
        if (r.u < 1) rays.turn(i, r.g[0] - dir.x * back, r.g[1] - dir.y * back, r.z - dir.z * back, 1, qs); else rays.hide(i);
        // Infrared light runs from the hot surface to the glass or the roof and is taken up there.
        const w = clamp(r.u - 1, 0, 1) * 1.15; v.set(Math.cos(r.a) * 0.75, 0.9, Math.sin(r.a) * 0.5).normalize();
        const y = r.g[1] + v.y * w; if (r.u >= 1 && y < 2.28 && p.minutes > 1) infra.turn(i, clamp(r.g[0] + v.x * w, -1.7, 1.2), y, clamp(r.z + v.z * w, -0.9, 0.9), 1, q.setFromUnitVectors(UP, v)); else infra.hide(i);
      }); rays.done(); infra.done();
      const c = shadeOf(T).clone();
      A.forEach((a, i) => {
        if (a.out > 0) { a.out += dt; a.z += Math.sign(a.z) * dt * 0.8; a.y += dt * 0.5; if (a.out > 1.6) { a.out = 0; a.z = -Math.sign(a.z) * 0.9; a.y = rand.range(1.1, 1.5); a.x = rand.range(-1.5, 1); } } else {
          // A slow roll: up over the hot dashboard, back under the roof, down at the rear.
          const cx = -0.3, cy = 1.6, dx = (a.x - cx) / 1.45, dy = (a.y - cy) / 0.6, k = 0.35 * a.k; a.x += (-dy * k * 1.45 + 0.12 * Math.sin(t * 1.3 + a.s)) * dt; a.y += (dx * k * 0.6 + 0.1 * Math.cos(t * 1.1 + a.s * 2)) * dt; a.z += 0.14 * Math.sin(t * 0.9 + a.s * 3) * dt;
          const r = Math.hypot(dx, dy); if (r > 1) { a.x = cx + (dx / r) * 1.45; a.y = cy + (dy / r) * 0.6; } a.z = clamp(a.z, -0.92, 0.92);
          if (wind > 0 && a.y > 2.3 - 0.9 * wind && rand() < dt * (0.25 + 1.4 * wind)) { a.out = 0.01; a.z = (rand() < 0.75 ? 1 : -1) * 0.95; }
        }
        air.at(i, a.x, a.y, a.z, a.out ? 1.1 - a.out * 0.4 : 1).tint(i, c);
      }); air.done();
      dash.material.color.copy(dark).lerp(hot, clamp((top - 35) / 60, 0, 0.75)); seats.forEach((m) => m.material.color.copy(cloth).lerp(hot, clamp((T + 5 - 38) / 80, 0, 0.45)));
      therm.set((T + 5) / 75); outer.set((p.outside + 5) / 75);
      if ((clock += dt) < 0.12) return; clock = 0;
      lIn.set(`inside ${fmt(T, 0)} °C`); lOut.set(`outside ${fmt(p.outside, 0)} °C`); lDash.set(`${fmt(top, 0)} °C`);
      s.read('a', `Air inside: ${fmt(T, 0)} °C`); s.read('b', `Dashboard: ${fmt(top, 0)} °C`); s.read('c', T > 40 ? 'Deadly for a child or a dog' : `${fmt(T - p.outside, 0)} °C warmer than outside`);
    },
    chart(ctx, w, h, c) {
      const line = (open, shade) => Array.from({ length: 46 }, (_, i) => [i * 2, cabin(i * 2, p.outside, open, shade)]), hi = p.outside + 30, lo = p.outside - 3;
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 128, h: h - 36, xmax: 90, ymin: lo, ymax: hi, c, xlabel: 'minutes', series: [{ data: [[0, p.outside], [90, p.outside]], color: c.cold, dash: [4, 4] }, { data: line(p.open, p.shade), color: c.hot }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.minutes), my(T), 5, 0, 7); ctx.fill();
      for (const k of [p.outside, p.outside + 25]) label(ctx, `${k} °C`, 38, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'inside', mx(90) + 6, my(cabin(90, p.outside, p.open, p.shade)) + 4, { color: c.hot }); label(ctx, 'outside', mx(90) + 6, my(p.outside) + 4, { color: c.cold });
    },
  };
}

// ---------- whose carbon dioxide? ----------

function origin(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), G = {};
  // Four possible makers on the left, one shown at a time.
  const stage = () => { const g = s.group(s.box(2.6, 0.3, 2.6, 'soil', { at: [0, 0.15, 0] })); g.position.set(-3.35, 0, 0); root.add(g); return g; };
  { const g = (G.fossil = stage()); g.add(s.box(2.6, 0.08, 2.6, 'grass', { at: [0, 0.33, 0] }), s.box(2.62, 0.12, 2.62, 'black', { at: [0, 0.12, 0] }), s.box(1.3, 0.75, 1, 'brick', { at: [-0.3, 0.74, 0] }), s.cyl(0.17, 2.1, 'concrete', { top: 0.12, at: [0.7, 1.4, 0] }), s.cyl(0.125, 0.16, 'red', { at: [0.7, 2.2, 0] }), s.box(0.5, 0.35, 1.02, 'iron', { at: [-0.55, 1.28, 0] })); g.mouth = [0.7, 2.5, 0]; }
  { const g = (G.volcano = stage()); g.add(s.box(2.6, 0.08, 2.6, 'grass', { at: [0, 0.33, 0] }), s.lathe([[1.2, 0], [0.75, 0.55], [0.42, 1.2], [0.27, 1.75], [0.16, 1.6], [0, 1.55]], 'rock', { at: [0, 0.35, 0], seg: 28 }), s.disc(0.19, 'lava', { at: [0, 1.96, 0], glow: 0.9 })); g.mouth = [0, 2.15, 0]; }
  { const g = (G.ocean = stage()); const w = s.surface(26, 26, 2.6, 2.6, 'water', { opacity: 0.9, rough: 0.25 }); g.add(w, s.box(2.58, 0.9, 2.58, 'water', { opacity: 0.7, at: [0, 0.75, 0], cast: false })); w.position.y = 1.22; g.sea = w; g.mouth = [0, 1.35, 0]; }
  { const g = (G.wood = stage()); g.add(s.box(2.6, 0.08, 2.6, 'grass', { at: [0, 0.33, 0] })); [[-0.8, -0.7], [0.1, -0.8], [0.9, -0.5], [-0.9, 0.3], [0.85, 0.5]].forEach(([x, z], i) => { const o = tree(s, { h: 1.2, kind: i % 2 ? 'pine' : 'round', seed: i + 2 }); o.position.set(x, 0.36, z); g.add(o); }); [[-0.2, 0.35], [0.1, 0.55], [-0.05, 0.2]].forEach(([x, z], i) => g.add(s.cyl(0.08, 0.8, 'darkwood', { at: [x, 0.47 + i * 0.05, z], rot: [Math.PI / 2 - 0.15, 0, i * 1.1] }))); g.fire = s.group(s.cone(0.26, 0.6, 'orange', { at: [0, 0.85, 0.35], glow: 0.8 }), s.cone(0.14, 0.4, 'yellow', { at: [0.05, 0.8, 0.45], glow: 1 })); g.add(g.fire); g.mouth = [0, 1.3, 0.35]; }
  // A glass box with a sample of the air: one molecule for 4 ppm.
  const B = [0.05, 1.9, 0], W = 2.5, H = 2.9, D = 1.9; root.add(s.box(W, H, D, 'sky', { opacity: 0.16, at: B, cast: false }), edges(s, W, H, D, 'muted', B), s.box(W + 0.2, 0.12, D + 0.2, 'wood', { at: [B[0], 0.38, 0] }), s.box(W - 0.3, 0.32, D - 0.3, 'darkwood', { at: [B[0], 0.16, 0] }));
  const N = 110, core = s.many('ball', N, 'ink', { r: 0.075, cast: false, seg: 2 }), sides = s.many('ball', N * 2, 'red', { r: 0.058, cast: false, seg: 2 }); root.add(core.mesh, sides.mesh);
  const M = Array.from({ length: N }, () => ({ x: rand.range(-1.1, 1.1), y: rand.range(-1.3, 1.3), z: rand.range(-0.8, 0.8), v: [rand.gauss() * 0.16, rand.gauss() * 0.16, rand.gauss() * 0.16], a: rand() * 6.3, b: rand() * 3 }));
  for (let i = 72; i < N; i++) core.tint(i, 'orange');
  const F = 26, fumes = s.many('ball', F, 'orange', { r: 0.07, cast: false }), flow = Array.from({ length: F }, (_, i) => [i / F, rand.range(-0.25, 0.25), rand.range(-0.4, 0.4)]); root.add(fumes.mesh);
  // Three gauges: what the chosen source does (column) and what has been measured (ring).
  const L = 2.5, names = ['c13', 'c14', 'o2'], hues = ['physics', 'violet', 'teal'], col = names.map((k, i) => {
    const x = 2.35 + i * 0.95; root.add(s.cyl(0.24, L, 'glass', { opacity: 0.22, open: true, at: [x, 0.35 + L / 2, 0], cast: false }), s.cyl(0.33, 0.35, 'wood', { at: [x, 0.175, 0] }));
    const fill = s.cyl(0.2, 1, hues[i]), ring = s.ring(0.285, 0.04, 'ink'); ring.rotation.x = Math.PI / 2; root.add(fill, ring, s.ring(0.245, 0.008, 'muted', { at: [x, 0.35 + L * 0.75, 0], rot: [Math.PI / 2, 0, 0], cast: false })); return { x, fill, ring, y: 0.75 };
  });
  const on = (f) => () => root.visible && f(), CAP = ['carbon-13', 'carbon-14', 'oxygen'];
  col.forEach((g, i) => s.label(CAP[i], on(() => [g.x, 0.02, 0.35]), { side: 'bottom', tone: hues[i] === 'physics' ? 'physics' : undefined }));
  s.label('level in 1850', on(() => [4.78, 0.35 + L * 0.75, 0]), { side: 'right', plain: true }); const ppm = s.label('', on(() => [B[0], 3.45, 0]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('box', on(() => [B[0] + 0.3, 2.2, 0.95])); s.anchor('ring', on(() => [col[2].x, 0.35 + L * scale(2, measured().o2), 0.28])); names.forEach((k, i) => s.anchor(k, on(() => [col[i].x, 0.35 + L * col[i].y, 0.22]))); s.anchor('maker', on(() => { const m = G[p.origin].mouth; return [m[0] - 3.35, m[1] - 0.05, m[2] + 0.1]; }));
  const measured = () => { const c = look(CO2, p.year), f = fingerprint('fossil', p.year); return { c13: look(C13, p.year), c14: f.c14, o2: -2.1 * (c - 285) }; };
  // Level in the gauge: 0.75 is 1850; full scales are 5 ‰, 250 ‰ and 760 oxygen molecules per million.
  const scale = (i, v) => clamp(0.75 + [(v + 6.6) / 5, v / 250, v / 760][i], 0.03, 1);
  let clock = 1;
  return {
    root,
    pick() { for (const [k, g] of Object.entries(G)) g.visible = k === p.origin; },
    update(dt, t) {
      const c = look(CO2, p.year), n = Math.round(c / 4), f = fingerprint(p.origin, p.year), m = measured(), aim = [f.c13, f.c14, f.o2], real = [m.c13, m.c14, m.o2];
      col.forEach((g, i) => { g.y += (scale(i, aim[i]) - g.y) * Math.min(1, dt * 3); g.fill.scale.y = L * g.y; g.fill.position.set(g.x, 0.35 + (L * g.y) / 2, 0); g.ring.position.set(g.x, 0.35 + L * scale(i, real[i]), 0); });
      M.forEach((q, i) => {
        if (i >= n) { core.hide(i); sides.hide(i * 2); sides.hide(i * 2 + 1); return; }
        q.x += q.v[0] * dt; q.y += q.v[1] * dt; q.z += q.v[2] * dt; if (Math.abs(q.x) > 1.1) q.v[0] = -Math.sign(q.x) * Math.abs(q.v[0]); if (Math.abs(q.y) > 1.3) q.v[1] = -Math.sign(q.y) * Math.abs(q.v[1]); if (Math.abs(q.z) > 0.8) q.v[2] = -Math.sign(q.z) * Math.abs(q.v[2]);
        const x = B[0] + q.x, y = B[1] + q.y, z = q.z, a = q.a + t * 0.3, ux = Math.cos(a) * Math.cos(q.b) * 0.13, uy = Math.sin(a) * 0.13, uz = Math.cos(a) * Math.sin(q.b) * 0.13; core.at(i, x, y, z); sides.at(i * 2, x + ux, y + uy, z + uz); sides.at(i * 2 + 1, x - ux, y - uy, z - uz);
      }); core.done(); sides.done();
      const g = G[p.origin], more = clamp((look(CO2, Math.min(2025, p.year + 3)) - look(CO2, p.year - 5)) / 15, 0.12, 1);
      flow.forEach((k, i) => { k[0] = (k[0] + dt * 0.16) % 1; if (i > F * more) { fumes.hide(i); return; } const u = k[0], x0 = g.mouth[0] - 3.35, y0 = g.mouth[1]; fumes.at(i, x0 + (B[0] - 1.1 - x0) * u * u + k[1] * u, y0 + (3 - y0) * Math.sin(u * 1.57) + 0.12 * Math.sin(u * 9 + i), g.mouth[2] * (1 - u) + k[2] * u, 0.6 + 0.8 * u * (1 - u) * 2); }); fumes.done();
      if (g.sea) g.sea.set((x, z) => 0.05 * Math.sin(x * 3 + t * 1.4) + 0.04 * Math.sin(z * 3.4 - t)); if (g.fire) g.fire.scale.set(1, 1 + 0.12 * Math.sin(t * 5), 1);
      if ((clock += dt) < 0.12) return; clock = 0;
      ppm.set(`${fmt(c, 0)} ppm CO₂`);
      const fit = aim.map((v, i) => Math.abs(scale(i, v) - scale(i, real[i])) < 0.07), count = fit.filter(Boolean).length;
      s.read('a', `Carbon dioxide in ${Math.round(p.year)}: ${fmt(c, 0)} ppm`); s.read('b', p.year < 1950 ? 'Too early to tell: move the year on' : count === 3 ? 'All three gauges fit' : `${count} of 3 gauges fit`); s.read('c', `Carbon-13: ${fmt(f.c13, 1)} ‰ (measured ${fmt(m.c13, 1)} ‰)`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 128, h: h - 36, xmin: 1850, xmax: 2025, ymin: 260, ymax: 440, c, xlabel: 'year', series: [{ data: CO2, color: c.warn }] }), y13 = (v) => my(260 + ((v + 9) / 2.8) * 180);
      ctx.strokeStyle = c.physics; ctx.lineWidth = 2; ctx.beginPath(); C13.forEach(([x, v], i) => ctx[i ? 'lineTo' : 'moveTo'](mx(x), y13(v))); ctx.stroke();
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx(p.year), 12); ctx.lineTo(mx(p.year), h - 24); ctx.stroke();
      label(ctx, 'CO₂', mx(2025) + 6, my(427) + 4, { color: c.warn }); label(ctx, 'carbon-13', mx(2025) + 6, y13(-8.6) + 4, { color: c.physics }); label(ctx, '420', 38, my(420) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '280', 38, my(280) + 4, { color: c.muted, size: 11, align: 'right' });
      for (const x of [1900, 1950, 2000]) label(ctx, String(x), mx(x), h - 10, { color: c.muted, size: 11, align: 'center' });
    },
  };
}

// ---------- helpers ----------

/** The twelve edges of a box round a centre. */
function edges(s, w, h, d, name, at = [0, 0, 0]) {
  const g = s.group(), o = { seg: 6, cast: false };
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(s.cyl(0.014, h, name, { at: [(a * w) / 2, 0, (b * d) / 2], ...o }), s.cyl(0.014, w, name, { at: [0, (a * h) / 2, (b * d) / 2], rot: [0, 0, Math.PI / 2], ...o }), s.cyl(0.014, d, name, { at: [(a * w) / 2, (b * h) / 2, 0], rot: [Math.PI / 2, 0, 0], ...o }));
  g.position.set(...at); return g;
}
