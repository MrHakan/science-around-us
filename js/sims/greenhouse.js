// The greenhouse effect. Three scenes: a column of air with sunlight, infrared light and the molecules that
// catch it (temperature from an energy balance with a warm upper and a slow deep ocean), a parked car cut open,
// and the fingerprints that show where the extra carbon dioxide comes from.
import { fmt, clamp, plot, label } from '../kit.js';
import { tree, house, cloud, thermometer, sun, car, flame, water } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

const SUN = 340, SIGMA = 5.67e-8, T0 = 14, KEEP = 1.25; // W/m² of sunlight, °C in 1750 (280 ppm), W/m² more heat to space per °C (3 °C for doubled CO₂)
export const trapped = (ppm) => 5.35 * Math.log(ppm / 280); // W/m² held back compared with 1750
export const heatOut = (T, ppm, gases) => (gases ? SUN * 0.7 - trapped(ppm) + KEEP * (T - T0) : SIGMA * (T + 273.15) ** 4);
export const settle = (ppm, bright, gases) => { const take = SUN * (1 - bright / 100); return gases ? T0 + (take - SUN * 0.7 + trapped(ppm)) / KEEP : (take / SIGMA) ** 0.25 - 273.15; };

// Measured carbon dioxide in the air (parts per million; ice cores, world mean of NOAA from 1980) and its carbon-13 (‰; Graven et al. 2017, from 2020 Scripps CO2 Program).
const CO2 = [[1850, 285], [1875, 290], [1900, 296], [1925, 305], [1950, 311], [1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 369], [2010, 388.8], [2020, 412.4], [2025, 425.6]];
const C13 = [[1850, -6.61], [1875, -6.68], [1900, -6.73], [1925, -6.86], [1950, -6.98], [1960, -7.06], [1970, -7.32], [1980, -7.58], [1990, -7.86], [2000, -8.06], [2010, -8.31], [2020, -8.55], [2025, -8.7]];
// Carbon-14 against 1850 (‰), from tree rings (Graven et al. 2017), up to the bomb tests; oxygen lost since 1991 (molecules per million of air), mean of three stations of the Scripps O2 Program.
const C14 = [[1850, 0], [1875, -4], [1900, -2], [1925, -10], [1950, -21]], OXY = [[1991, 0], [1995, -12], [2000, -32], [2005, -53], [2010, -75], [2015, -99], [2020, -127], [2025, -154]];
const look = (table, x) => { let i = 1; while (i < table.length - 1 && x > table[i][0]) i++; const [a, b] = [table[i - 1], table[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
// Where extra carbon might come from: its carbon-13 (‰), its carbon-14 (‰ against fresh air) and the oxygen used up per CO₂ left in the air.
const SOURCES = { fossil: [-28, -1000, -2.1], volcano: [-5, -1000, 0], ocean: [-8, -100, 0.3], wood: [-26, 0, -1.8] };
const MIXED = 0.29; // the sea and the forests swap carbon with the air all the time, which waters every change down
/** What the air would look like in a year if all the extra carbon dioxide came from one source. */
export function fingerprint(source, year) {
  const [d13, d14, ox] = SOURCES[source], c = look(CO2, year), part = ((c - 285) / c) * MIXED;
  return { c13: -6.6 + (d13 + 6.6) * part, c14: d14 * part, o2: ox * (c - 285) };
}
/** The real air in a year. Where nothing clean was measured (carbon-14 after 1950, oxygen before 1991) the value is calculated from coal, oil and gas; `sure` says which are measured. */
export function realAir(year) {
  const f = fingerprint('fossil', year), sure = [true, year <= 1950, year >= 1991];
  return { c13: look(C13, year), c14: sure[1] ? look(C14, year) : f.c14, o2: sure[2] ? fingerprint('fossil', 1991).o2 + look(OXY, year) : f.o2, sure };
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
  actions: { y1750: '1750 (280 ppm)', now: '2023 (420 ppm)', double: 'Doubled (560 ppm)', reset: 'Reset' },
  readouts: { a: { air: 'Average now', car: 'Air inside', source: 'CO₂ in the air' }, b: { air: 'The Earth', car: 'Dashboard', source: 'Gauges' }, c: { air: 'Settles at', car: 'That is', source: 'Carbon-13' } },
  notes: {
    molecule: { title: 'Carbon dioxide', text: 'Three atoms in a row, black and red. They bend and shake when infrared light hits them. Nitrogen and oxygen, which are not drawn, let it pass.' },
    balance: { title: 'The balance at the top', text: 'As long as less heat goes out than comes in, the Earth gets warmer. A warmer Earth sends out more, until both are equal again.' },
    dash: { title: 'The dashboard', text: 'Dark plastic takes up sunlight and can get hotter than 70 °C. It then heats the air and everything around it.' },
    glass: { title: 'The window', text: 'Glass lets sunlight in. It holds back infrared light and, above all, it keeps the hot air from blowing away.' },
    ring: { title: 'Thick ring: measured', text: 'Thick rings show the real air, from ice, tree rings and air samples. A thin ring is calculated from the coal, oil and gas burned. Columns show the chosen source.' },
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
        y1750: () => go(280, T0), now: () => go(420, 15), double: () => go(560, 15),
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
  // A piece of the Earth: ice on the left (it grows with the brightness), meadows and woods, a beach and the sea.
  const hill = hills(s.rng(9)), shore = (z) => 2.1 + 0.3 * Math.sin(z * 1.3 + 0.6), flat = (x, z) => 0.4 + 0.1 * (hill(x * 0.9, z * 0.9, 3) - 0.5) + 0.22 * clamp(-z - 0.7, 0, 1) * hill(x * 0.8 + 6, z, 3) * clamp((shore(z) - x) * 1.2, 0, 1) - 0.3 * clamp((x - shore(z)) * 1.1 + 0.08, 0, 1);
  let icy = 1; const sheet = (x, z) => clamp((-3.9 + icy + 0.5 * (hill(z * 1.4 + 2, 7, 2) - 0.5) - x) * 3.6, 0, 1), field = land(s, { w: 7.8, d: 4, nx: s.low ? 80 : 156, nz: s.low ? 42 : 80, grounds: [['grass', 0.8, 0.9, 'grass'], ['rock', 1.2, 1.2, 'rock'], ['snow', 0.9, 0.6, 'white'], ['sand', 0.9, 0.6, 'sand']], layers: [[(x, z) => 0.03 + 0.14 * sheet(x, z), '#6a5a48'], [(x, z) => 0.16 + 0.05 * hill(x * 1.3, z * 1.3), '#8a6b4c'], [9, '#8f887d']] });
  root.add(field, s.box(2.35, 0.3, 3.99, 'water', { r: 0, opacity: 0.8, cast: false, at: [2.72, 0.215, 0] }), edges(s, 7.8, TOP - 0.42, 4, 'faint', [0, (TOP + 0.42) / 2, 0]));
  const home = house(s, { w: 0.6, h: 0.4, d: 0.45 }); home.position.set(-0.4, flat(-0.4, 1.1) - 0.01, 1.1); root.add(home);
  for (const [x, z, h] of [[0.4, 1.3, 0.75], [0.8, -0.9, 0.9], [-1, -1.1, 0.8], [1.5, 0.6, 0.7], [-0.2, -0.4, 0.65], [1.2, 1.4, 0.6], [0.2, -1.6, 0.7], [1.4, -1.5, 0.8], [-0.6, -1.7, 0.6], [1.75, 1.1, 0.5]]) { const o = tree(s, { h, seed: x * 3, kind: x > 1 ? 'pine' : 'round' }); o.position.set(x, flat(x, z) - 0.02, z); root.add(o); }
  const puff = cloud(s, { size: 1.5, seed: 4 }); puff.position.set(-0.9, 3.35, -0.7); root.add(puff);
  const therm = thermometer(s, { h: 2 }); therm.position.set(-3.55, 0.5, 1.65); root.add(therm);
  // Molecules: carbon dioxide (one for 10 ppm) and water vapour.
  const NC = 112, NW = 26, N = NC + NW, core = s.many('ball', N, 'black', { r: 0.085, cast: false, seg: 2 }), sides = s.many('ball', N * 2, 'red', { r: 0.065, cast: false, seg: 2 }); root.add(core.mesh, sides.mesh);
  const M = Array.from({ length: N }, (_, i) => ({ x: rand.range(-X, X), y: rand.range(0.8, TOP - 0.25), z: rand.range(-Z, Z), vx: rand.gauss() * 0.12, vy: rand.gauss() * 0.12, vz: rand.gauss() * 0.12, a: rand() * 6.3, b: rand() * 3, hot: 0, wet: i >= NC, held: null }));
  const black = s.tone('black'), blue = s.tone('water'), white = s.tone('white'), glowing = s.tone('orange');
  M.forEach((m, i) => { for (const k of [0, 1]) sides.tint(i * 2 + k, m.wet ? white : 'red'); });
  // Light: yellow darts from the Sun, red ones for infrared.
  const dart = new THREE.CapsuleGeometry(0.035, 0.24, 3, 8), NS = 26, NI = 54, rays = s.many(dart, NS, 'sun', { cast: false, plain: true }), heat = s.many(dart, NI, 'hot', { cast: false, plain: true }); root.add(rays.mesh, heat.mesh);
  const UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion();
  const S = Array.from({ length: NS }, () => ({})), I = Array.from({ length: NI }, () => ({ on: false, wait: rand() * 5 }));
  const sunny = (r, first) => { r.x = rand.range(-X + 1, X + 0.4); r.y = first ? rand.range(0.5, 6) : 6 + rand() * 1.5; r.z = rand.range(-Z, Z); r.vx = -0.75; r.vy = -2.6; r.back = rand() * 100 < p.bright; r.high = r.back && rand() < 0.65; };
  S.forEach((r) => sunny(r, true));
  const send = (r) => { const a = rand() * 6.283, c = rand.range(0.55, 1), k = 1.9; r.on = true; r.free = 0.3; r.x = rand.range(-X, X); r.y = 0.45; r.z = rand.range(-Z, Z); r.v = [Math.cos(a) * Math.sqrt(1 - c * c) * k, c * k, Math.sin(a) * Math.sqrt(1 - c * c) * k]; };
  const inA = s.arrow('sun', { r: 0.075 }), outA = s.arrow('hot', { r: 0.075 }); root.add(inA, outA);
  let built = 0, stale = false, T = 15.2, deep = 14.4, yr = 0, clock = 1, hist = [];
  const on = (f) => () => root.visible && f();
  const lin = s.label('', on(() => [-2.5, 5.75, 0]), { side: 'top', tone: 'warn' }), lout = s.label('', on(() => [2.5, 5.75, 0]), { side: 'top', tone: 'hot' }), lt = s.label('', on(() => [-3.55, 2.5, 1.65]), { side: 'top', tone: 'hot', priority: 3 });
  s.anchor('molecule', on(() => { if (!p.gases) return false; const n = Math.round(p.co2 / 10); let best = null, score = -9; for (let i = 0; i < n; i++) { const m = M[i], k = m.z - Math.abs(m.x - 0.4) * 0.7 - Math.abs(m.y - 2.4) * 0.6; if (k > score) { score = k; best = m; } } return [best.x, best.y, best.z]; }));
  s.anchor('balance', on(() => [2.5, 5.2, 0])); s.anchor('in', on(() => [-2.5, 5.2, 0])); s.anchor('out', on(() => [2.5, 5.2, 0])); s.anchor('ice', on(() => [-2.9, 0.48, 1.2])); s.anchor('therm', on(() => [-3.55, 2.25, 1.7]));
  s.anchor('sunlight', on(() => { const r = S.reduce((a, b) => (Math.abs(b.y - 4) < Math.abs(a.y - 4) ? b : a)); return [r.x, r.y, r.z]; })); s.anchor('infra', on(() => { const r = I.filter((k) => k.on && k.z > 0).sort((a, b) => Math.abs(a.y - 1.6) - Math.abs(b.y - 1.6))[0]; return r && [r.x, r.y, r.z]; }));
  return {
    root,
    snow() { if (!s.lab.paused && performance.now() - built < 70) { stale = true; return; } built = performance.now(); stale = false; /* a gliding slider shapes the ice at most every 70 ms */ icy = 0.35 + ((p.bright - 20) / 20) * 2.1; field.set((x, z) => flat(x, z) + sheet(x, z) * (0.1 + 0.08 * hill(x * 2.2, z * 2.2, 3)), (x, z, y, up) => { const i = clamp((sheet(x, z) - 0.12) * 2.4, 0, 1), b = (1 - i) * clamp((x - shore(z) + 0.28) * 7, 0, 1), r = (1 - i - b) * clamp((0.86 - up) * 5, 0, 1); return [1 - i - b - r, r, i, b]; }); },
    from(v) { T = v; deep = T - 0.55 * (v > T0); yr = 0; hist = [[0, T]]; clock = 1; },
    start() { const e = settle(p.co2, p.bright, p.gases); T = p.gases && p.co2 === 420 && p.bright === 30 ? 15 : e; deep = T - 0.55; yr = 0; hist = [[0, T]]; clock = 1; },
    update(dt) {
      // Energy balance: six years pass every second. The upper ocean warms first and hands heat on to the deep sea.
      const take = SUN * (1 - p.bright / 100), step = (dt * 6) / 4; let out = 0;
      for (let i = 0; i < 4; i++) { out = heatOut(T, p.co2, p.gases); const down = 0.67 * (T - deep); T += ((take - out - down) / 8.2) * step; deep += (down / 109) * step; }
      yr += dt * 6; if (stale) this.snow();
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
        if (r.vy < 0 && r.y < floor) { if (r.back) { r.vy = 2.6; if (!r.high) r.x = Math.min(r.x, -3.9 + icy); } else sunny(r); } else if (r.y > 6.6 && r.vy > 0) sunny(r);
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
      const d = take - out; s.read('a', `${fmt(T, 1).replace('-', '−')} °C`); s.read('b', Math.abs(d) < 0.12 ? 'Is in balance' : `${d > 0 ? 'Gains' : 'Loses'} ${fmt(Math.abs(d), 1)} W per m²`); s.read('c', `${fmt(settle(p.co2, p.bright, p.gases), 1).replace('-', '−')} °C`);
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
  // A car park: asphalt with white bays, a kerb and a strip of grass.
  root.add(s.box(8.8, 0.1, 4.7, '#6b6e72', { at: [0, 0.03, 0], rough: 0.9, tex: 'concrete', texSize: 1.3 }), s.box(8.8, 0.16, 0.14, 'concrete', { at: [0, 0.08, -2.4] }), s.box(8.8, 0.14, 1, 'grass', { at: [0, 0.07, -2.97] })); for (const z of [-1.95, 1.95]) root.add(s.box(7.4, 0.012, 0.09, '#efece2', { at: [-0.2, 0.084, z], rough: 0.8, cast: false })); root.add(s.box(0.09, 0.012, 3.99, '#efece2', { at: [3.55, 0.084, 0], rough: 0.8, cast: false }));
  // The near doors are left away so that we look inside; the side windows slide down with "Windows open".
  const own = (m) => { m.material = m.material.clone(); return m; }, shell = openCar(s, paint); root.add(shell, s.box(4, 0.08, 1.9, '#3a3d42', { at: [-0.25, 0.66, 0], tex: 'fabric', texSize: 0.6 }));
  const dash = own(s.extrude([[0.99, 1.22], [0.95, 1.46], [1.02, 1.58], [1.3, 1.62], [1.44, 1.48], [1.4, 0.8], [1.2, 0.75]], 1.9, 'black', { bevel: 0.04, rough: 0.75 })), seats = []; root.add(dash);
  for (const x of [-0.05, -1.42]) for (const z of [-0.47, 0.47]) { const o = seat(s, 0.82, '#5d6470'); o.position.set(x, 0.7, z); o.cloth.forEach((m) => seats.push(own(m))); root.add(o); }
  root.add(s.ring(0.25, 0.032, 'black', { at: [0.84, 1.52, -0.47], rot: [0, Math.PI / 2, 0.38] }), s.cyl(0.075, 0.05, 'black', { at: [0.86, 1.52, -0.47], rot: [0, 0, Math.PI / 2 + 0.38] }), s.cyl(0.03, 0.4, 'iron', { at: [1.03, 1.45, -0.47], rot: [0, 0, Math.PI / 2 + 0.38] })); for (const a of [0.5, 2.64, 4.71]) root.add(s.box(0.022, 0.23, 0.045, 'black', { at: [0.84 - Math.sin(a) * 0.045, 1.52 + Math.sin(a) * 0.125, -0.47 + Math.cos(a) * 0.125], rot: [Math.PI / 2 - a, 0, 0.38] }));
  const star = sun(s, { r: 0.42 }); star.position.set(3.4, 5, -1.4); root.add(star);
  const shadeTree = tree(s, { h: 5.4, seed: 3 }); shadeTree.position.set(0.7, 0.1, -2.75); shadeTree.rotation.y = 0.8; root.add(shadeTree);
  // Sunlight aims at the dashboard and the seats; every ray that arrives leaves a red one that stays inside.
  const dart = new THREE.CapsuleGeometry(0.03, 0.22, 3, 8), NR = 30, rays = s.many(dart, NR, 'sun', { cast: false, plain: true }), infra = s.many(dart, NR, 'hot', { cast: false, plain: true }); root.add(rays.mesh, infra.mesh);
  const dir = new THREE.Vector3(-0.55, -0.83, 0.16).normalize(), UP = new THREE.Vector3(0, 1, 0), qs = new THREE.Quaternion().setFromUnitVectors(UP, dir), q = new THREE.Quaternion(), v = new THREE.Vector3();
  const goals = [[1.24, 1.68], [1.1, 1.67], [0.1, 0.98], [0.25, 0.99], [-0.05, 0.97], [-1.3, 0.97]], R = Array.from({ length: NR }, (_, i) => ({ g: goals[i % goals.length], z: rand.range(-0.85, 0.85), u: rand() * 1.8, a: rand() * 6.28 }));
  // Air inside: grains that heat up, rise and go round; an open window lets some of them out.
  const NA = 130, air = s.many('ball', NA, 'sky', { r: 0.045, cast: false }); root.add(air.mesh);
  const A = Array.from({ length: NA }, () => ({ x: rand.range(-1.8, 1.2), y: rand.range(1, 2.25), z: rand.range(-0.9, 0.9), k: rand.range(0.6, 1.3), s: rand() * 6.3, out: 0 }));
  const cool = s.tone('water'), warm = s.tone('orange'), hot = s.tone('red'), dark = s.tone('black'), cloth = s.tone('#5d6470'), mix = new THREE.Color(), shadeOf = (T) => (T < 40 ? mix.lerpColors(cool, warm, clamp((T - 15) / 25, 0, 1)) : mix.lerpColors(warm, hot, clamp((T - 40) / 25, 0, 1)));
  const therm = thermometer(s, { h: 1.5 }), outer = thermometer(s, { h: 1.5, name: 'cold' }); therm.scale.setScalar(0.75); therm.position.set(-0.62, 1.14, 1.0); outer.position.set(-3.7, 0.08, 1.5); root.add(therm, outer);
  let clock = 1, T = 28, low = -1;
  const on = (f) => () => root.visible && f();
  const lIn = s.label('', on(() => [-0.62, 2.62, 0.9]), { side: 'top', tone: 'hot', priority: 3 }), lOut = s.label('', on(() => [-3.7, 1.62, 1.5]), { side: 'top', tone: 'cold' }), lDash = s.label('', on(() => [1.5, 1.78, 0.75]), { side: 'right', tone: 'hot' });
  s.anchor('dash', on(() => [1.18, 1.65, 0.05])); s.anchor('glass', on(() => [0.9, 2.05, 0.6])); s.anchor('air', on(() => [-0.9, 2.05, 0.6])); s.anchor('seat', on(() => [-0.05, 1.0, 0.75])); s.anchor('gap', on(() => p.open > 0 && [0.2, 2.24 - (p.open / 100) * 0.4, 1])); s.anchor('rays', on(() => !p.shade && [1.95, 2.55, 0.1]));
  const surface = () => T + (p.shade ? 4 : 23) * (1 - Math.exp(-p.minutes / 12));
  return {
    root,
    update(dt, t) {
      T = cabin(p.minutes, p.outside, p.open, p.shade); const top = surface(), wind = p.open / 100;
      shadeTree.visible = p.shade;
      if (wind !== low) shell.open(low = wind);
      R.forEach((r, i) => {
        r.u += dt * 0.75; if (r.u > 2) { r.u -= 2; r.z = rand.range(-0.85, 0.85); r.a = rand() * 6.28; }
        if (p.shade) { rays.hide(i); infra.hide(i); return; }
        const back = Math.max(0, 1 - r.u) * 3.6; // way still to go
        if (r.u < 1) rays.turn(i, r.g[0] - dir.x * back, r.g[1] - dir.y * back, r.z - dir.z * back, 1, qs); else rays.hide(i);
        // Infrared light runs from the hot surface to the glass or the roof and is taken up there.
        const w = clamp(r.u - 1, 0, 1) * 1.15; v.set(Math.cos(r.a) * 0.75, 0.9, Math.sin(r.a) * 0.5).normalize();
        const y = r.g[1] + v.y * w; if (r.u >= 1 && y < 2.28 && p.minutes > 1) infra.turn(i, clamp(r.g[0] + v.x * w, -1.7, Math.min(1.2, 1.2 - (y - 1.75) * 1.5)), y, clamp(r.z + v.z * w, -0.9, 0.9), 1, q.setFromUnitVectors(UP, v)); else infra.hide(i);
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
      s.read('a', `${fmt(T, 0)} °C`); s.read('b', `${fmt(top, 0)} °C`); s.read('c', T > 40 ? 'Deadly for a child or a dog' : `${fmt(T - p.outside, 0)} °C warmer than outside`);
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
  const hill = hills(s.rng(4)), stage = (height = () => 0, kinds, seam = '#8f887d') => { const g = s.group(), up = (x, z) => 0.35 + 0.04 * (hill(x * 1.4, z * 1.4, 3) - 0.5) + height(x, z), n = s.low ? 40 : 84; g.position.set(-3.35, 0, 0); root.add(g); g.at = up; g.land = land(s, { w: 2.6, d: 2.6, nx: n, nz: n, grounds: [['grass', 0.6, 0.8, 'grass'], ['soil', 0.6, 0.8, '#8a7a66'], ['rock', 0.9, 1.3, '#6d6259']], layers: [[0.05, '#54402e'], [0.13, '#8a6b4c'], [0.18, '#8f887d'], [0.27, seam], [9, '#79726a']] }).set(up, kinds || ((x, z) => { const k = clamp((hill(x * 2, z * 2, 3) - 0.62) * 8, 0, 0.7); return [1 - k, k, 0]; })); g.add(g.land); return g; };
  { // A coal power station: boiler house, turbine hall, cooling tower, chimney, and a heap of coal on its belt.
    const g = (G.fossil = stage(undefined, (x, z) => { const y = clamp((1.15 - Math.max(Math.abs(x), Math.abs(z)) + 0.15 * hill(x * 3, z * 3)) * 8, 0, 1); return [1 - y, y, 0]; }, '#1f1d1c')), y = 0.36, wall = { texSize: 0.5 };
    g.add(s.box(0.62, 1.12, 0.7, 'bricks', { at: [-0.05, y + 0.56, -0.25], ...wall }), s.box(0.66, 0.05, 0.74, 'concrete', { at: [-0.05, y + 1.14, -0.25] }), s.box(0.2, 0.16, 0.24, 'steel', { at: [-0.15, y + 1.24, -0.3] }), s.box(0.95, 0.5, 0.62, 'bricks', { at: [-0.05, y + 0.25, 0.42], ...wall }));
    const roof = s.extrude([[-0.36, 0], [0.36, 0], [0, 0.17]], 0.99, 'zinc', { bevel: 0.01, rough: 0.6 }); roof.rotation.y = Math.PI / 2; roof.position.set(-0.05, y + 0.51, 0.42); g.add(roof);
    for (let i = 0; i < 5; i++) g.add(s.box(0.1, 0.24, 0.02, '#ffd98a', { at: [-0.42 + i * 0.185, y + 0.28, 0.735], glow: 0.25 })); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.add(s.box(0.1, 0.16, 0.02, '#4e6470', { at: [-0.24 + i * 0.19, y + 0.62 + j * 0.2 - (j ? 0 : 0.0), 0.107], rough: 0.2 }));
    g.add(s.cyl(0.15, 1.95, 'concrete', { top: 0.1, at: [0.7, y + 0.97, 0] }), ...[0, 1].map((i) => s.cyl(0.118 - i * 0.008, 0.13, 'red', { top: 0.115 - i * 0.008, at: [0.7, y + 1.5 + i * 0.27, 0] })), s.cyl(0.19, 0.1, 'concrete', { at: [0.7, y + 0.05, 0] }), s.tube([[0.26, y + 0.8, -0.2], [0.45, y + 0.82, -0.12], [0.62, y + 0.7, -0.03]], 0.06, 'zinc'));
    g.add(s.lathe([[0.36, 0], [0.31, 0.2], [0.25, 0.55], [0.225, 0.8], [0.24, 1.0], [0.225, 1.0], [0.21, 0.8], [0.235, 0.55], [0.3, 0.2]], 'concrete', { at: [-0.86, y, -0.72], seg: 40 }), s.blob(0.34, 'black', { at: [0.72, y + 0.05, 0.82], squash: [1.2, 0.62, 0.95], bump: 0.2, seed: 4, tex: 'stone', texSize: 0.35 }), s.box(0.86, 0.035, 0.1, 'iron', { at: [0.42, y + 0.62, -0.62], rot: [0, 0.0, -0.75] }), s.cyl(0.015, 0.5, 'iron', { at: [0.55, y + 0.25, -0.62] }));
    g.mouth = [0.7, 2.4, 0]; }
  { // A volcano with gullies and an open crater.
    const cone = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), f = clamp(1.72 - r * 1.75 + 0.42 * r * r, 0, 1.3); return r < 0.19 ? 1.2 : f * (1 + 0.1 * Math.min(1, r) * (Math.sin(a * 9 + 2 * hill(x * 2, z * 2)) + (hill(x * 4, z * 4, 3, true) - 0.6) * 2)) * 1.12; }, g = (G.volcano = stage(cone, (x, z, y, up) => { const h = y - 0.4, r = clamp(h * 4 - 0.6 + hill(x * 4, z * 4, 2), 0, 1); return [1 - r, r * 0.35, r * 0.65]; }));
    g.add(s.disc(0.21, 'lava', { at: [0, 1.66, 0], glow: 0.9 })); const stream = []; for (let i = 0; i < 8; i++) { const r = 0.22 + i * 0.1, a = 1.15 + 0.12 * Math.sin(i), x = r * Math.cos(a), z = r * Math.sin(a); stream.push([x, g.at(x, z) + 0.005, z]); } g.add(s.tube(stream, 0.03, 'lava', { glow: 0.7 })); g.mouth = [0, 1.9, 0]; }
  { const g = s.group(s.box(2.6, 0.32, 2.6, 'sand', { at: [0, 0.16, 0], tex: 'sand', texSize: 0.8 })), w = water(s, { w: 2.58, d: 2.58, h: 0.9, nx: 26, nz: 26, opacity: 0.6 }); g.position.set(-3.35, 0, 0); root.add(g); G.ocean = g; w.position.y = 1.24; g.add(w); g.sea = w; for (const [x, z, r] of [[-0.7, 0.8, 0.16], [0.5, 0.9, 0.2], [0.8, 0.4, 0.12], [-0.2, 1.0, 0.1]]) g.add(s.blob(r, 'stone', { at: [x, 0.36, z], squash: [1.2, 0.7, 1], seed: x * 9, seg: 3, tex: 'stone', texSize: 0.5 })); g.mouth = [0, 1.35, 0]; }
  { const g = (G.wood = stage()); [[-0.8, -0.7], [0.1, -0.8], [0.9, -0.5], [-0.9, 0.3], [0.85, 0.5], [-0.35, -1.05], [0.5, -1.05]].forEach(([x, z], i) => { const o = tree(s, { h: 1.2, kind: i % 2 ? 'pine' : 'round', seed: i + 2 }); o.position.set(x, 0.34, z); g.add(o); });
    [[-0.12, 0.45, 0.2, 0], [0.12, 0.45, -0.25, 0], [0, 0.4, 0.1, 0.13], [0.02, 0.5, 1.5, 0.08]].forEach(([x, z, a, y]) => g.add(s.cyl(0.065, 0.8, 'bark', { at: [x, 0.42 + y, z], rot: [Math.PI / 2, 0, a], texSize: 0.5 }), s.cyl(0.055, 0.806, '#d9b98a', { at: [x, 0.42 + y, z], rot: [Math.PI / 2, 0, a] }))); g.fires = [[0, 0.45, 0.8], [-0.17, 0.55, 0.5], [0.18, 0.5, 0.6]].map(([x, z, size]) => { const f = flame(s, { size }); f.position.set(x, 0.42, z); g.add(f); return f; }); g.add(s.disc(0.42, '#2b2723', { at: [0, 0.376, 0.45] })); g.mouth = [0, 1.3, 0.35]; }
  // A glass box with a sample of the air: one molecule for 4 ppm.
  const B = [0.05, 1.9, 0], W = 2.5, H = 2.9, D = 1.9; root.add(s.box(W, H, D, 'sky', { opacity: 0.16, at: B, cast: false }), edges(s, W, H, D, 'muted', B), s.box(W + 0.2, 0.12, D + 0.2, 'wood', { at: [B[0], 0.38, 0] }), s.box(W - 0.3, 0.32, D - 0.3, 'darkwood', { at: [B[0], 0.16, 0] }));
  const N = 110, core = s.many('ball', N, 'black', { r: 0.075, cast: false, seg: 2 }), sides = s.many('ball', N * 2, 'red', { r: 0.058, cast: false, seg: 2 }); root.add(core.mesh, sides.mesh);
  const M = Array.from({ length: N }, () => ({ x: rand.range(-1.1, 1.1), y: rand.range(-1.3, 1.3), z: rand.range(-0.8, 0.8), v: [rand.gauss() * 0.16, rand.gauss() * 0.16, rand.gauss() * 0.16], a: rand() * 6.3, b: rand() * 3 }));
  for (let i = 72; i < N; i++) core.tint(i, 'orange');
  const F = 26, fumes = s.many('ball', F, 'orange', { r: 0.07, cast: false }), flow = Array.from({ length: F }, (_, i) => [i / F, rand.range(-0.25, 0.25), rand.range(-0.4, 0.4)]); root.add(fumes.mesh);
  // Three gauges: what the chosen source does (column) and the real air (ring: thick where measured, thin where calculated).
  const L = 2.5, names = ['c13', 'c14', 'o2'], hues = ['physics', 'violet', 'teal'], col = names.map((k, i) => {
    const x = 2.35 + i * 0.95; root.add(s.cyl(0.24, L, 'glass', { opacity: 0.22, open: true, at: [x, 0.35 + L / 2, 0], cast: false }), s.cyl(0.33, 0.35, 'wood', { at: [x, 0.175, 0] }));
    const fill = s.cyl(0.2, 1, hues[i]), ring = s.group(s.ring(0.285, 0.04, 'ink', { rot: [Math.PI / 2, 0, 0] }), s.ring(0.275, 0.022, 'muted', { rot: [Math.PI / 2, 0, 0], cast: false })); root.add(fill, ring, s.ring(0.245, 0.008, 'muted', { at: [x, 0.35 + L * 0.75, 0], rot: [Math.PI / 2, 0, 0], cast: false })); return { x, fill, ring, y: 0.75 };
  });
  const on = (f) => () => root.visible && f(), CAP = ['carbon-13', 'carbon-14', 'oxygen'];
  col.forEach((g, i) => s.label(CAP[i], on(() => [g.x, 0.02, 0.35]), { side: 'bottom', tone: hues[i] === 'physics' ? 'physics' : undefined }));
  s.label('level in 1850', on(() => [4.78, 0.35 + L * 0.75, 0]), { side: 'right', plain: true }); const ppm = s.label('', on(() => [B[0], 3.45, 0]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('box', on(() => [B[0] + 0.3, 2.2, 0.95])); s.anchor('ring', on(() => [col[2].x, 0.35 + L * scale(2, realAir(p.year).o2), 0.28])); names.forEach((k, i) => s.anchor(k, on(() => [col[i].x, 0.35 + L * col[i].y, 0.22]))); s.anchor('maker', on(() => { const m = G[p.origin].mouth; return [m[0] - 3.35, m[1] - 0.05, m[2] + 0.1]; }));
  // Level in the gauge: 0.75 is 1850; full scales are 5 ‰, 180 ‰ and 760 oxygen molecules per million.
  const scale = (i, v) => clamp(0.75 + [(v + 6.6) / 5, v / 180, v / 760][i], 0.03, 1);
  let clock = 1;
  return {
    root,
    pick() { for (const [k, g] of Object.entries(G)) g.visible = k === p.origin; },
    update(dt, t) {
      const c = look(CO2, p.year), n = Math.round(c / 4), f = fingerprint(p.origin, p.year), m = realAir(p.year), aim = [f.c13, f.c14, f.o2], real = [m.c13, m.c14, m.o2];
      col.forEach((g, i) => { g.y += (scale(i, aim[i]) - g.y) * Math.min(1, dt * 3); g.fill.scale.y = L * g.y; g.fill.position.set(g.x, 0.35 + (L * g.y) / 2, 0); g.ring.position.set(g.x, 0.35 + L * scale(i, real[i]), 0); g.ring.children.forEach((r, k) => { r.visible = m.sure[i] === (k === 0); }); });
      M.forEach((q, i) => {
        if (i >= n) { core.hide(i); sides.hide(i * 2); sides.hide(i * 2 + 1); return; }
        q.x += q.v[0] * dt; q.y += q.v[1] * dt; q.z += q.v[2] * dt; if (Math.abs(q.x) > 1.1) q.v[0] = -Math.sign(q.x) * Math.abs(q.v[0]); if (Math.abs(q.y) > 1.3) q.v[1] = -Math.sign(q.y) * Math.abs(q.v[1]); if (Math.abs(q.z) > 0.8) q.v[2] = -Math.sign(q.z) * Math.abs(q.v[2]);
        const x = B[0] + q.x, y = B[1] + q.y, z = q.z, a = q.a + t * 0.3, ux = Math.cos(a) * Math.cos(q.b) * 0.13, uy = Math.sin(a) * 0.13, uz = Math.cos(a) * Math.sin(q.b) * 0.13; core.at(i, x, y, z); sides.at(i * 2, x + ux, y + uy, z + uz); sides.at(i * 2 + 1, x - ux, y - uy, z - uz);
      }); core.done(); sides.done();
      const g = G[p.origin], more = clamp((look(CO2, Math.min(2025, p.year + 3)) - look(CO2, p.year - 5)) / 15, 0.12, 1);
      flow.forEach((k, i) => { k[0] = (k[0] + dt * 0.16) % 1; if (i > F * more) { fumes.hide(i); return; } const u = k[0], x0 = g.mouth[0] - 3.35, y0 = g.mouth[1]; fumes.at(i, x0 + (B[0] - 1.1 - x0) * u * u + k[1] * u, y0 + (3 - y0) * Math.sin(u * 1.57) + 0.12 * Math.sin(u * 9 + i), g.mouth[2] * (1 - u) + k[2] * u, 0.6 + 0.8 * u * (1 - u) * 2); }); fumes.done();
      if (g.sea) g.sea.set((x, z) => 0.05 * Math.sin(x * 3 + t * 1.4) + 0.04 * Math.sin(z * 3.4 - t)); g.fires?.forEach((f, i) => f.flicker(t + i * 1.7));
      if ((clock += dt) < 0.12) return; clock = 0;
      ppm.set(`${fmt(c, 0)} ppm CO₂`);
      const fit = aim.map((v, i) => Math.abs(scale(i, v) - scale(i, real[i])) < 0.07), count = fit.filter(Boolean).length;
      s.read('a', `${fmt(c, 0)} ppm in ${Math.round(p.year)}`); s.read('b', p.year < 1950 ? 'Too early to tell: move the year on' : count === 3 ? 'All three gauges fit' : `${count} of 3 gauges fit`); s.read('c', `${fmt(f.c13, 1)} ‰ (measured ${fmt(m.c13, 1)} ‰)`.replaceAll('-', '−'));
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 128, h: h - 36, xmin: 1850, xmax: 2025, ymin: 260, ymax: 440, c, xlabel: 'year', series: [{ data: CO2, color: c.warn }] }), y13 = (v) => my(260 + ((v + 9) / 2.8) * 180);
      ctx.strokeStyle = c.physics; ctx.lineWidth = 2; ctx.beginPath(); C13.forEach(([x, v], i) => ctx[i ? 'lineTo' : 'moveTo'](mx(x), y13(v))); ctx.stroke();
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx(p.year), 12); ctx.lineTo(mx(p.year), h - 24); ctx.stroke();
      label(ctx, 'CO₂', mx(2025) + 6, my(425.6) + 4, { color: c.warn }); label(ctx, 'carbon-13', mx(2025) + 6, y13(-8.7) + 4, { color: c.physics }); label(ctx, '420', 38, my(420) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '280', 38, my(280) + 4, { color: c.muted, size: 11, align: 'right' });
      for (const x of [1900, 1950, 2000]) label(ctx, String(x), mx(x), h - 10, { color: c.muted, size: 11, align: 'center' });
    },
  };
}

// ---------- helpers ----------

/**
 * The shared car, 6.2 long, without the doors on the near side (+z) and with clear glass, so that one can look inside.
 * .windows: panes of the doors [{ mesh, side }], .open(0–1) lets them down.
 */
function openCar(s, paint, opacity = 1) {
  const { THREE } = s, g = car(s, { l: 6.2, name: paint }), body = [...g.body.children], dark = s.tone('glass').lerp(s.tone('night'), 0.85), coat = s.tone(paint), panes = new Set(), key = (x, y, z) => `${Math.round(x * 150)},${Math.round(y * 150)},${Math.round(z * 150)}`;
  const parts = body.map((m) => { const q = m.geometry.toNonIndexed(), P = q.attributes.position.array, C = q.attributes.color?.array, own = m.material.color; return { m, q, P, n: P.length / 9, is: (i, c) => { const j = i * 9; return C ? Math.abs(C[j] - c.r) + Math.abs(C[j + 1] - c.g) + Math.abs(C[j + 2] - c.b) < 0.02 : own.equals(c); }, mid: (i) => [0, 1, 2].map((k) => (P[i * 9 + k] + P[i * 9 + 3 + k] + P[i * 9 + 6 + k]) / 3) }; });
  const upright = (P, i) => { const j = i * 9, a = [0, 1, 2].map((k) => P[j + 3 + k] - P[j + k]), b = [0, 1, 2].map((k) => P[j + 6 + k] - P[j + k]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.abs(n[2]) > 0.6 * Math.hypot(...n); };
  const pick = (q, list) => { const out = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(q.attributes)) { const n = a.itemSize * 3, b = new Float32Array(list.length * n); list.forEach((v, j) => { for (let k = 0; k < n; k++) b[j * n + k] = a.array[v * n + k]; }); out.setAttribute(name, new THREE.BufferAttribute(b, a.itemSize)); } return out; };
  for (const k of parts) for (let i = 0; i < k.n; i++) if (k.is(i, dark)) { const c = k.mid(i); for (const a of [-0.0033, 0.0033]) for (const b of [-0.0033, 0.0033]) for (const d of [-0.0033, 0.0033]) panes.add(key(c[0] + a, c[1] + b, c[2] + d)); }
  // Paint lies under every pane: take it away there, as well as the doors between the sill, the wheels and the middle post.
  const door = (c) => c[2] > 0.26 && c[2] < 0.43 && c[1] > 0.185 && c[1] < 0.73 && ((c[0] > -0.6 && c[0] < -0.13) || (c[0] > -0.05 && c[0] < 0.362));
  g.windows = [];
  for (const { m, q, P, n, is, mid } of parts) {
    const keep = [], glass = { 1: [], '-1': [], 0: [] }; let painted = false;
    for (let i = 0; i < n; i++) { const c = mid(i); painted ||= is(i, coat); if (is(i, dark)) glass[upright(P, i) ? Math.sign(c[2]) : 0].push(i); else if (!panes.has(key(...c)) && !(door(c) && (c[1] < 0.6 || upright(P, i)))) keep.push(i); }
    for (const side of [1, -1, 0]) if (glass[side].length) { const mesh = s.mesh(pick(q, glass[side]), 'glass', { opacity: 0.2, side: 'double', cast: false }); g.body.add(mesh); if (side) g.windows.push({ mesh, side, all: mesh.geometry.attributes.position.array.slice() }); }
    m.geometry = pick(q, keep); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; if (painted && opacity < 1) { m.material.transparent = true; m.material.opacity = opacity; m.castShadow = false; }
  }
  g.open = (u) => g.windows.forEach(({ mesh, all }) => { const a = mesh.geometry.attributes.position, foot = 0.545; for (let i = 0; i < a.count; i++) { const y = all[i * 3 + 1]; a.setY(i, y > foot ? foot + (y - foot) * (1 - 0.92 * u) : y); } a.needsUpdate = true; });
  return g;
}

/** A seat for w wide that faces +x: cushion, leaning back and headrests; .cloth are its cushions. */
function seat(s, w, name) {
  const cloth = { bevel: 0.05, tex: 'fabric', texSize: 0.4, rough: 0.95 }, heads = w > 1.2 ? [-w / 4, w / 4] : [0];
  const soft = [s.extrude([[-0.42, 0.08], [0.34, 0.1], [0.4, 0.2], [0.34, 0.28], [0, 0.24], [-0.36, 0.2]], w - 0.1, name, cloth), s.extrude([[-0.5, 0.16], [-0.34, 0.16], [-0.38, 0.5], [-0.46, 0.96], [-0.58, 0.94], [-0.6, 0.6]], w - 0.1, name, cloth), ...heads.map((z) => s.box(0.12, 0.2, 0.36, name, { r: 0.05, tex: 'fabric', texSize: 0.4, at: [-0.54, 1.16, z], rot: [0, 0, 0.12] }))];
  const g = s.group(...soft, ...heads.flatMap((z) => [-0.07, 0.07].map((d) => s.cyl(0.012, 0.14, 'steel', { at: [-0.53, 1.03, z + d] }))), s.box(0.5, 0.1, w * 0.8, 'iron', { at: [-0.05, 0.02, 0] })); g.cloth = soft; return g;
}

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones, sharp turns the hollows into crests. */
function hills(rand) {
  const G = Array.from({ length: 1024 }, () => rand()), q = (a, b) => G[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1, sharp = false) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { const v = one(x + i * 7.3, y - i * 3.1); h += k * (sharp ? 1 - Math.abs(2 * v - 1) : v); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}

/**
 * Land cut out as a block of w × d: a skin with several grounds over cut faces that show the layers below.
 * grounds: up to four [scan, size of a tile, relief, colour]; layers: [[lower edge below the skin, colour], …] from the top down.
 * .set((x, z) => height, (x, z, height, level) => [weight of each ground])
 */
function land(s, { w, d, nx, nz, base = 0, grounds, layers, tex = 'rock', size = 1.6 }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, 'white', { paint: true, rough: 0.96 }), { position: P, normal: N, color: C } = top.geometry.attributes, K = new THREE.BufferAttribute(new Float32Array(P.count * 4), 4), hue = grounds.map((q) => s.tone(q[3])), L = layers.length;
  top.geometry.setAttribute('kinds', K); top.material = top.material.clone(); top.material.side = THREE.FrontSide; g.add(top);
  const rock = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) { dressLand(top.material, grounds.map(([scan, tile, bump], i) => ({ tex: scan, size: tile, bump, where: (y, up, T) => T.attribute('kinds', 'vec4')['xyzw'[i]] }))); dress(rock, { tex, size, bump: 0.9, shade: 0.8 }); }
  const walls = [[nx, 0, 1], [nz, 1, 0], [nx, 0, -1], [nz, -1, 0]].map(([n, ax, az]) => {
    const m = n + 1, p = new Float32Array(m * L * 6), q = new Float32Array(m * L * 6), c = new Float32Array(m * L * 6), idx = [];
    layers.forEach(([, colour], k) => { const t = s.tone(colour); for (let i = 0; i < m; i++) for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3, u = i / n - 0.5; p[o] = ax ? (ax * w) / 2 : az * u * w; p[o + 2] = az ? (az * d) / 2 : -ax * u * d; q[o] = ax; q[o + 2] = az; t.toArray(c, o); if (!e && i < n) { const a = (k * m + i) * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.setIndex(idx);
    const o = new THREE.Mesh(b, rock); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return { m, p, b };
  });
  g.set = (height, kinds) => {
    top.set(height);
    for (let i = 0; i < P.count; i++) { const k = kinds(P.getX(i), P.getZ(i), P.getY(i), N.getY(i)); let r = 0, a = 0, b = 0, all = 1e-4; for (let j = 0; j < hue.length; j++) { const v = Math.max(0, k[j] || 0); K.array[i * 4 + j] = v; r += v * hue[j].r; a += v * hue[j].g; b += v * hue[j].b; all += v; } C.setXYZ(i, r / all, a / all, b / all); }
    K.needsUpdate = C.needsUpdate = true;
    for (const { m, p, b } of walls) { for (let i = 0; i < m; i++) { const x = p[i * 6], z = p[i * 6 + 2], h = height(x, z); let hi = h; layers.forEach(([deep], k) => { const lo = k === L - 1 ? base : Math.min(hi, Math.max(base, h - (typeof deep === 'function' ? deep(x, z) : deep))), o = (k * m + i) * 6; p[o + 1] = lo; p[o + 4] = hi; hi = lo; }); } b.attributes.position.needsUpdate = true; }
    return g;
  };
  return g;
}

/** The twelve edges of a box round a centre. */
function edges(s, w, h, d, name, at = [0, 0, 0]) {
  const g = s.group(), o = { seg: 6, cast: false };
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(s.cyl(0.014, h, name, { at: [(a * w) / 2, 0, (b * d) / 2], ...o }), s.cyl(0.014, w, name, { at: [0, (a * h) / 2, (b * d) / 2], rot: [0, 0, Math.PI / 2], ...o }), s.cyl(0.014, d, name, { at: [(a * w) / 2, (b * h) / 2, 0], rot: [Math.PI / 2, 0, 0], ...o }));
  g.position.set(...at); return g;
}
