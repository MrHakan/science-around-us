// The air above us. Four scenes: a column of air up to 50 km (standard atmosphere), a mountain with a bubble of
// rising air that grows and cools, starlight bent by drifting patches of warm and cold air, and an aircraft
// cabin where a sealed crisp packet swells as the pressure round it falls.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, cloud, plane, rocket, sun, tree, house } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

// ---------- the standard atmosphere ----------
const LAYERS = [[0, 288.15, -6.5], [11, 216.65, 0], [20, 216.65, 1], [32, 228.65, 2.8], [47, 270.65, 0]]; // km, K, K/km
const G = 34.1632; // g·M/R in K/km
const BASE = []; LAYERS.reduce((P, [h, T, L], i) => { BASE.push(P); const n = LAYERS[i + 1]; return n ? P * (L ? (T / (T + L * (n[0] - h))) ** (G / L) : Math.exp((-G * (n[0] - h)) / T)) : P; }, 1013.25);
const layer = (h) => { let i = 0; while (i < 4 && h >= LAYERS[i + 1][0]) i++; return i; };
/** Average temperature (°C) and pressure (hPa) at a height in km. */
export const airT = (h) => { const [h0, T, L] = LAYERS[layer(h)]; return T + L * (h - h0) - 273.15; };
export const airP = (h) => { const i = layer(h), [h0, T, L] = LAYERS[i]; return BASE[i] * (L ? (T / (T + L * (h - h0))) ** (G / L) : Math.exp((-G * (h - h0)) / T)); };
/** Temperature (°C) of a bubble of air that rises from a valley: 9.8 °C per km while dry, less once cloud forms. */
export function bubble(valley, km) {
  const es = (T) => 6.11 * 10 ** ((7.5 * T) / (T + 237.3)), base = 1.4; let T = valley + 1.5, h = 0;
  while (h < km - 1e-6) { const d = Math.min(0.1, km - h), K = T + 273.15, q = (0.622 * es(T)) / airP(h); T -= d * (h < base ? 9.76 : (9.76 * (1 + (2.5e6 * q) / (287 * K))) / (1 + (0.622 * 2.5e6 ** 2 * q) / (1004 * 287 * K * K))); h += d; }
  return T;
}
/** Pressure in the cabin (hPa) of an airliner at a height in km; pumped, it never feels higher than 2.4 km. */
export const cabinP = (km, pumped) => airP(pumped ? Math.min(2.4, (km * 2.4) / 11) : km);

const PACK = 1.9; // a crisp packet can hold this many times the air it was sealed with

export default {
  id: 'atmosphere',
  label: 'Models of the air: a column of thinning air up to 50 kilometres, a mountain, starlight in restless air and an aircraft cabin',
  shadow: 7,
  views: {
    home: { from: [3.4, 4.6, 13.6], at: [0, 3.75, 0], tall: true },
    low: { from: [2.6, 2.4, 7.4], at: [0, 1.6, 0] },
    mountain: { from: [1.2, 4.4, 12.2], at: [0, 2.75, 0] },
    bubble: { from: [-1.2, 3.3, 8.2], at: [-1.3, 2.35, 0] },
    peak: { from: [0.2, 5.6, 8.6], at: [-0.3, 4.4, 0] },
    star: { from: [1.6, 4.7, 14.4], at: [0.3, 3.6, 0] },
    ground: { from: [2, 3.9, 8.8], at: [1.15, 1.6, 0] },
    plane: { from: [2.4, 4, 13.4], at: [0.1, 3.1, 0] },
    bottle: { from: [2.9, 3.3, 5], at: [1.05, 2.4, 0.1] },
    packet: { from: [1.7, 3.1, 6.2], at: [0.35, 2.25, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'up', options: [{ value: 'up', label: 'Up to 50 km', view: 'home' }, { value: 'mountain', label: 'Mountain', view: 'mountain' }, { value: 'star', label: 'Starlight', view: 'star' }, { value: 'plane', label: 'On a plane', view: 'plane' }] },
    height: { label: 'Height', min: 0, max: 50, step: 0.5, value: 8, unit: 'km', digits: 1, when: (p) => p.mode === 'up' },
    climb: { label: 'Climb to', min: 0, max: 8.8, step: 0.1, value: 4, unit: 'km', digits: 1, when: (p) => p.mode === 'mountain' },
    valley: { label: 'Air in the valley', min: 0, max: 40, step: 1, value: 25, unit: '°C', digits: 0, when: (p) => p.mode === 'mountain' },
    restless: { label: 'Restless air', min: 0, max: 100, step: 5, value: 50, unit: '%', digits: 0, when: (p) => p.mode === 'star' },
    light: { label: 'Light from', value: 'star', options: [{ value: 'star', label: 'A star' }, { value: 'planet', label: 'A planet' }], when: (p) => p.mode === 'star' },
    tool: { label: 'Look with', value: 'eye', options: [{ value: 'eye', label: 'Your eye' }, { value: 'scope', label: 'A 1 m telescope' }], when: (p) => p.mode === 'star' },
    fly: { label: 'Height of the plane', min: 0, max: 12, step: 0.1, value: 11, unit: 'km', digits: 1, when: (p) => p.mode === 'plane' },
    pumped: { label: 'Pump air into the cabin', value: true, when: (p) => p.mode === 'plane' },
  },
  actions: { launch: 'Send it up', land: 'Close the bottle and land', reset: 'Reset' },
  readouts: { a: { up: 'Temperature', mountain: 'Air up here', star: 'Brightness now', plane: 'Packet' }, b: { up: 'Pressure', mountain: 'Bubble', star: 'It swings by', plane: 'Cabin pressure' }, c: { up: 'Air below you', mountain: 'Pressure', star: 'Way of the light', plane: 'Bottle' } },
  notes: {
    probe: { title: 'Weather balloon', text: 'It is filled only a little at the start. The air round it gets thinner, so the balloon swells, until it bursts at about 35 km.' },
    ozone: { title: 'Ozone', text: 'Between about 15 and 35 km there is a little ozone gas. It takes up ultraviolet light from the Sun, and that heats the air up here.' },
    parcel: { title: 'A bubble of rising air', text: 'The thin ring shows how big it was in the valley. The balls stand for its molecules: none are added and none are lost.' },
    boxes: { title: 'Two boxes of the same size', text: 'One stands in the valley, one at the height of the climber. Count the dots: that is how much air each holds.' },
    patches: { title: 'Restless air', text: 'Blue patches are a little colder and denser than the orange ones, often by less than one degree. That is enough to bend light by a hair.' },
    screen: { title: 'What you see', text: 'The dot as it reaches the eye or the telescope, hugely enlarged. It dances and changes its brightness.' },
    packet: { title: 'Crisp packet, drawn large', text: 'It was sealed on the ground. The balls stand for the gas inside, mostly nitrogen, which keeps the crisps fresh.' },
    window: { title: 'Outside', text: 'At 11 km the air has less than a quarter of the pressure at sea level, and it is about 56 °C below zero.' },
  },
  anchors: ['weather', 'planeUp', 'strip', 'hot', 'summit', 'climber', 'sunny', 'above', 'cold', 'patch', 'beam', 'push', 'gas', 'bottle', 'cabinAir', 'home'],
  chart: { height: 130, label: 'Temperature against height, brightness of the star against time, or pressure against height' },

  build(s) {
    s.ground(0);
    const { p } = s, scenes = { up: column(s), mountain: mountain(s), star: starlight(s), plane: cabin(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, height: (v) => scenes.up.moved(v), tool: () => scenes.star.pick(), light: () => scenes.star.pick() },
      act: {
        launch() { if (p.mode === 'mountain') { s.set('climb', 0); scenes.mountain.go(); } else if (p.mode === 'plane') { s.set('fly', 0); scenes.plane.go(); } else { s.set('mode', 'up'); s.set('height', 0); scenes.up.go(); } },
        land() { s.set('mode', 'plane'); scenes.plane.land(); },
        reset() { for (const [k, v] of Object.entries({ height: 8, climb: 4, valley: 25, restless: 50, light: 'star', tool: 'eye', fly: 11, pumped: true })) s.set(k, v); for (const m of Object.values(scenes)) m.start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const heat = (s) => { const cold = s.tone('physics'), mid = s.tone('sky'), warm = s.tone('orange'), out = new s.THREE.Color(); return (T) => (T < 0 ? out.lerpColors(cold, mid, clamp((T + 60) / 60, 0, 1)) : out.lerpColors(mid, warm, clamp(T / 24, 0, 1))); };
const signed = (v, d = 0) => fmt(Math.abs(v) < 0.5 / 10 ** d ? 0 : v, d).replace('-', '−');

// ---------- a column of air, 50 km high ----------

function column(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(8), K = 0.136, Y = (h) => 0.4 + h * K, W = 5, D = 2.2, hue = heat(s);
  // A coast with one very high mountain (8.8 km, drawn to the scale of the column) and the sea.
  const hill = hills(s.rng(31)), high = (x, z) => { let f = 0; for (const [a, b, h, w] of [[-1.45, -0.1, 8.8, 0.36], [-2.05, 0.1, 6, 0.27], [-0.9, -0.35, 5.4, 0.26], [-1.75, -0.7, 4.8, 0.3], [-1.2, 0.5, 2.6, 0.24]]) f = Math.max(f, h * K * Math.exp(-((Math.hypot(x - a, z - b) / w) ** 1.25))); return f; };
  const coast = (x, z) => { const f = high(x, z), shore = clamp((0.75 + 0.55 * Math.sin(z * 1.7 + 0.5) + 0.5 * (hill(x * 2, z * 2, 3) - 0.5) - x) * 0.28, -0.16, 0.06); return Y(0) - 0.04 + shore + f * (1 + 0.55 * (hill(x * 3.4, z * 3.4, 4, true) - 0.62) * clamp(1.6 - f * 1.3, 0, 1)) + 0.05 * hill(x * 2, z * 2 + 5, 2) * clamp(shore * 20, 0, 1); };
  const ground = land(s, { w: W + 0.3, d: D + 0.3, nx: s.low ? 90 : 170, nz: s.low ? 44 : 82, grounds: [['grass', 0.7, 0.7, 'grass'], ['rock', 0.9, 1.2, 'rock'], ['snow', 0.8, 0.4, 'white'], ['sand', 0.8, 0.5, 'sand']], layers: [[0.05, '#5a4330'], [(x, z) => 0.14 + 0.05 * hill(x * 1.5, z * 1.5), '#96714d'], [9, '#8f887d']] });
  ground.set(coast, (x, z, y, up) => { const h = (y - Y(0)) / K, w = clamp((h - 4 - 1.4 * (hill(x * 6, z * 6, 2) - 0.5)) * 1.6, 0, 1) * clamp((up - 0.3) * 6, 0.15, 1), r = clamp((h - 1.3) * 1.2 + (0.8 - up) * 2, 0, 1) * (1 - w), b = clamp((Y(0) + 0.015 - y) * 60, 0, 1); return [(1 - w - r) * (1 - b), r * (1 - b), w, b]; }); root.add(ground);
  root.add(s.box(3.2, 0.26, D + 0.29, 'water', { r: 0, opacity: 0.82, at: [W / 2 + 0.145 - 1.6, Y(0) - 0.16, 0], cast: false }));
  const sky = s.paint(8, 256, (ctx, w, h) => { const g = ctx.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#a9cfe6'); g.addColorStop(0.24, '#6fa3cc'); g.addColorStop(0.5, '#33557f'); g.addColorStop(1, '#101c33'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const back = s.textured(new s.THREE.PlaneGeometry(W, 50 * K), sky, { plain: true }); back.position.set(0, Y(25), -D / 2); root.add(back);
  // Temperature strip on the left edge.
  const band = s.paint(4, 256, (ctx, w, h) => { for (let i = 0; i < h; i++) { ctx.fillStyle = `#${hue(airT(((h - i) / h) * 50)).getHexString()}`; ctx.fillRect(0, i, w, 1); } });
  const strip = s.textured(new s.THREE.BoxGeometry(0.28, 50 * K, 0.28), band); strip.position.set(-W / 2 - 0.35, Y(25), 0.6); root.add(strip, s.box(0.46, 0.4, 0.46, 'wood', { at: [-W / 2 - 0.35, 0.2, 0.6] }), s.box(0.34, 0.06, 0.34, 'wood', { at: [-W / 2 - 0.35, Y(50) + 0.03, 0.6] }));
  for (const [x, z, h, z0] of [[0.3, 0.3, 2.4, 2], [1.6, -0.4, 3, 4], [0.9, 0.5, 1.5, 7]]) { const c = cloud(s, { size: 0.75, seed: z0 }); c.position.set(x, Y(h), z); root.add(c); }
  const jet = plane(s, { l: 0.95 }); jet.position.set(1.35, Y(11), 0.6); root.add(jet);
  // Air: every grain stands for the same weight of air, so they crowd at the bottom.
  const N = s.low ? 520 : 820, air = s.many('ball', N, 'sky', { r: 0.038, cast: false, seg: 2 }); root.add(air.mesh);
  const at = (P) => { let a = 0, b = 50; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (airP(m) > P) a = m; else b = m; } return a; };
  const A = Array.from({ length: N }, (_, i) => { const h = at(airP(50) + (airP(0) - airP(50)) * rand()); air.tint(i, hue(airT(h))); return [rand.range(-W / 2 + 0.1, W / 2 - 0.1), Y(h) + 0.03, rand.range(-D / 2 + 0.15, D / 2), rand() * 6.3]; });
  const NO = 70, oz = s.many('ball', NO, 'violet', { r: 0.05, cast: false, seg: 2 }); root.add(oz.mesh);
  const O = Array.from({ length: NO }, () => [rand.range(-W / 2 + 0.1, W / 2 - 0.1), Y(clamp(24 + rand.gauss() * 5.5, 13, 38)), rand.range(-D / 2 + 0.2, D / 2), rand() * 6.3]);
  // What the slider moves: a weather balloon, and above 35 km a small research rocket.
  const bag = s.ball(1, 'white', { opacity: 0.8, rough: 0.4 }), box = s.box(0.12, 0.1, 0.1, 'orange'), line = s.cyl(0.008, 1, 'black', { cast: false }), balloon = s.group(bag, box, line), shot = rocket(s, { h: 0.8 }); root.add(balloon, shot);
  const on = (f) => () => root.visible && f(), X = -0.15, Z = 0.75;
  const lt = s.label('', on(() => [X + 0.42, Y(p.height) + 0.1, Z]), { side: 'right', tone: 'hot', priority: 3 });
  for (const h of [0, 10, 20, 30, 40, 50]) s.label(`${h} km`, on(() => [W / 2 + 0.12, Y(h), 0.6]), { side: 'right', plain: true });
  s.anchor('probe', on(() => [X, Y(p.height) + 0.2, Z])); s.anchor('ozone', on(() => [1.5, Y(25), 0.6])); s.anchor('weather', on(() => [1.6, Y(3) + 0.1, 0])); s.anchor('planeUp', on(() => [1.35, Y(11), 0.6])); s.anchor('strip', on(() => [-W / 2 - 0.35, Y(17), 0.75])); s.anchor('hot', on(() => [-W / 2 - 0.35, Y(48), 0.75])); s.anchor('summit', on(() => [-1.43, Y(8.8), 0]));
  let going = false, h1 = 0, clock = 1;
  return {
    root,
    start() { going = false; },
    go() { going = true; h1 = 0; },
    moved(v) { if (going && Math.abs(v - h1) > 1) going = false; },
    update(dt, t) {
      if (going) { h1 = Math.min(35, h1 + dt * 2.6); s.set('height', h1); if (h1 >= 35) going = false; }
      A.forEach((a, i) => air.at(i, a[0] + 0.05 * Math.sin(t * 0.7 + a[3]), a[1] + 0.03 * Math.sin(t * 0.9 + a[3] * 2), a[2])); air.done();
      O.forEach((a, i) => oz.at(i, a[0] + 0.05 * Math.sin(t * 0.5 + a[3]), a[1] + 0.03 * Math.sin(t * 0.6 + a[3] * 2), a[2])); oz.done();
      const h = p.height, T = airT(h), P = airP(h), y = Y(h);
      balloon.visible = h <= 35; shot.visible = !balloon.visible;
      if (balloon.visible) { const r = 0.12 * (((1013.25 / P) * (T + 273.15)) / 288.15) ** (1 / 3); balloon.position.set(X, y, Z); bag.scale.set(r, r * 1.08, r); bag.position.y = 0.22 + r; line.scale.y = 0.18; line.position.y = 0.13; } else shot.position.set(X, y - 0.3, Z);
      if ((clock += dt) < 0.1) return; clock = 0;
      lt.set(`${signed(T)} °C`);
      s.read('a', `${signed(T)} °C`); s.read('b', `${fmt((P / 1013.25) * 100, P < 50 ? 1 : 0)} % of sea level`); s.read('c', `${fmt((1 - P / 1013.25) * 100, P < 50 ? 1 : 0)} %`);
    },
    chart(ctx, w, h, c) {
      const line2 = Array.from({ length: 101 }, (_, i) => [i / 2, airT(i / 2)]), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmax: 50, ymin: -70, ymax: 25, c, xlabel: 'height in km', series: [{ data: [[0, 0], [50, 0]], color: c.muted, dash: [4, 4] }, { data: line2, color: c.hot }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.height), my(airT(p.height)), 5, 0, 7); ctx.fill();
      for (const v of [15, 0, -57]) label(ctx, `${signed(v)} °C`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [10, 20, 30, 40]) label(ctx, String(v), mx(v), h - 10, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'temperature', mx(50) + 6, my(-2.5) + 4, { color: c.hot });
    },
  };
}

// ---------- the mountain ----------

function mountain(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), KM = 1 / 1.9, Y0 = 0.4, hue = heat(s), TOP = 8.8 * KM, PX = 1.35, PZ = -0.35;
  // A massif with ridges and gullies; a lower top stands behind it on each side.
  const hill = hills(s.rng(17)), rise = (x, z, a, b, w) => Math.exp(-((Math.hypot(x - a, (z - b) * 1.05) / w) ** 1.3));
  const terrain = (x, z) => {
    const dx = x - PX, dz = z - PZ, a = Math.atan2(dz, dx), r = Math.hypot(dx, dz), bend = 1 + (0.16 * Math.cos(a * 3 + 0.6) + 0.1 * Math.cos(a * 5 + 2)) * Math.min(1, r);
    const f = rise(x, z, PX, PZ, 1.5 * bend), g = 0.26 * rise(x, z, -0.75, -1.5, 0.75) + 0.36 * rise(x, z, 3.2, -1.25, 0.8), h = Math.max(f, g), steep = 4 * h * (1 - h);
    return TOP * (h + 0.3 * steep * (hill(x * 1.15 + 3, z * 1.15, 5, true) - 0.66)) + 0.12 * hill(x * 1.2, z * 1.2 + 4, 2) * (1 - f);
  };
  const block = land(s, { w: 8.2, d: 4.6, nx: s.low ? 110 : 200, nz: s.low ? 62 : 112, grounds: [['grass', 0.9, 0.8, 'grass'], ['rock', 1.7, 1.3, 'rock'], ['snow', 1.2, 0.5, 'white'], ['soil', 0.9, 0.9, '#7d7a4e']], layers: [[0.09, '#54402e'], [(x, z) => 0.24 + 0.1 * hill(x, z * 1.3, 2), '#96714d'], [(x, z) => 0.7 + 0.25 * hill(x * 0.6, z + 3, 2), '#a39a8c'], [(x, z) => 1.15 + 0.3 * hill(x * 0.6 + 5, z, 2), '#857e74'], [9, '#97907f']] });
  block.set((x, z) => Y0 + terrain(x, z), (x, z, y, up) => { const h = y - Y0, n = hill(x * 2.6, z * 2.6, 3) - 0.5, w = clamp((h - 2.35 - 1.1 * n) * 2.2, 0, 1) * clamp((up - 0.24) * 5, 0.12, 1), r = clamp((h - 1.05 - 0.9 * n) * 1.5 + (0.72 - up) * 1.6, 0, 1) * (1 - w), m = clamp((h - 0.5 - n) * 1.4, 0, 0.75) * (1 - w - r); return [1 - w - r - m, r, w, m]; }); root.add(block);
  for (const [x, z, h] of [[-3.5, 1.5, 0.5], [-3.7, 1.1, 0.42], [-2.4, 1.95, 0.45], [-1.45, 2.0, 0.38], [-3.8, -1.2, 0.5], [-3.3, -1.7, 0.42], [-2.7, -1.3, 0.46], [-2.2, -1.9, 0.4], [-2.0, -0.7, 0.36], [2.9, 1.9, 0.4], [3.4, 1.6, 0.46], [3.8, 1.95, 0.38], [0.2, 2.05, 0.34], [-0.4, 1.8, 0.36]]) { const o = tree(s, { h, seed: x * 5, kind: 'pine' }); o.position.set(x, Y0 + terrain(x, z) - 0.02, z); root.add(o); }
  const home = house(s, { w: 0.42, h: 0.28, d: 0.32 }); home.position.set(-1.9, Y0 + terrain(-1.9, 1.75) - 0.01, 1.75); root.add(home);
  // The way up: along the left front ridge.
  const path = []; { const A = [-1.1, 1.35]; for (let i = 0; i <= 200; i++) { const u = i / 200, x = A[0] + (PX - A[0]) * u, z = A[1] + (PZ - A[1]) * u; path.push([terrain(x, z), x, z]); } }
  const spot = (km) => path.find((q) => q[0] >= km * KM - 0.02) || path[path.length - 1];
  const walker = person(s, { h: 0.62, shirt: 'red' }); walker.rotation.y = 0.5; root.add(walker);
  // The bubble of air.
  const BX = -1.65, BZ = 0.45, skin = s.ball(1, 'white', { opacity: 0.22, cast: false, rough: 0.3 }), ring = s.ring(0.5, 0.012, 'ink', { cast: false }), NB = 26, core = s.many('ball', NB, 'orange', { r: 0.05, cast: false }), fog = s.many('ball', 40, 'white', { r: 0.045, cast: false }); root.add(skin, ring, core.mesh, fog.mesh);
  const ballPoint = () => { for (;;) { const v = [rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1)]; if (Math.hypot(...v) < 0.88) return v; } }, B = Array.from({ length: NB }, ballPoint), F = Array.from({ length: 40 }, ballPoint);
  // Two boxes of the same size with the air they hold.
  const BOX = 0.95, boxAt = -3.35, low = edges(s, BOX, 'muted'), high = edges(s, BOX, 'muted'), NM = 40, dots = s.many('ball', NM * 2, 'physics', { r: 0.045, cast: false }); low.position.set(boxAt, Y0 + 0.6, 0.35); root.add(low, high, dots.mesh);
  const Q = Array.from({ length: NM * 2 }, () => [rand.range(-0.42, 0.42), rand.range(-0.42, 0.42), rand.range(-0.42, 0.42), rand() * 6.3]);
  // Sunlight and the warmth that the ground gives back.
  const star = sun(s, { r: 0.42 }); star.position.set(3.7, 6.1, -1.6); root.add(star);
  const dart = new THREE.CapsuleGeometry(0.028, 0.24, 3, 8), NR = 26, NI = 36, rays = s.many(dart, NR, 'sun', { cast: false, plain: true }), warm = s.many(dart, NI, 'hot', { cast: false, plain: true }); root.add(rays.mesh, warm.mesh);
  const dir = new THREE.Vector3(-0.42, -0.9, 0.12).normalize(), UP = new THREE.Vector3(0, 1, 0), qs = new THREE.Quaternion().setFromUnitVectors(UP, dir), qi = new THREE.Quaternion();
  const ray = (r) => { r.gx = rand.range(-3.9, 3.8); r.gz = rand.range(-1.4, 1.8); r.gy = Y0 + terrain(r.gx, r.gz); r.u = (5.7 - r.gy) / -dir.y; return r; }, R = Array.from({ length: NR }, () => { const r = ray({}); r.u *= rand(); return r; }), I = Array.from({ length: NI }, () => ({ x: rand.range(-3.9, 0.4), z: rand.range(-0.4, 1.8), u: rand() }));
  const on = (f) => () => root.visible && f();
  let clock = 1, going = false, h1 = 0;
  const env = (h) => p.valley - 6.5 * h, me = () => spot(p.climb), by = () => Y0 + 0.62 + p.climb * KM;
  const lw = s.label('', on(() => { const q = me(); return [q[1] + 0.12, Y0 + q[0] + 0.72, q[2]]; }), { side: 'right', tone: 'cold', priority: 3 }), lb = s.label('', on(() => [BX, by() + skin.scale.x, BZ]), { side: 'top', tone: 'hot' }), lq = s.label('', on(() => [boxAt, high.position.y + 0.5, 0.35]), { side: 'top' }); s.label('100 % air', on(() => p.climb > 1.7 && [boxAt, Y0 + 1.08, 0.35]), { side: 'top' });
  s.anchor('parcel', on(() => [BX + 0.1, by(), BZ + skin.scale.x * 0.8])); s.anchor('boxes', on(() => [boxAt + 0.2, high.position.y, 0.8])); s.anchor('climber', on(() => { const q = me(); return [q[1], Y0 + q[0] + 0.4, q[2] + 0.05]; })); s.anchor('sunny', on(() => [-2.6, Y0 + 0.04, 1.1])); s.anchor('above', on(() => [star.position.x - 0.35, 5.9, -1.3])); s.anchor('cold', on(() => [PX, Y0 + TOP, PZ]));
  return {
    root,
    start() { going = false; },
    go() { going = true; h1 = 0; },
    update(dt, t) {
      if (going) { if (Math.abs(p.climb - h1) > 0.35) going = false; else { h1 = Math.min(8.8, h1 + dt * 0.75); s.set('climb', h1); if (h1 >= 8.8) going = false; } }
      const h = p.climb, q = me(), Tb = bubble(p.valley, h), P = airP(h), r = 0.5 * ((1013.25 / P) * ((Tb + 273.15) / (p.valley + 274.65))) ** (1 / 3), y = by();
      walker.position.set(q[1], Y0 + q[0] - 0.02, q[2]); skin.scale.setScalar(r); skin.position.set(BX, y, BZ); ring.position.set(BX, y, BZ); ring.lookAt(s.camera.position);
      const col = hue(Tb); B.forEach((b, i) => { const a = 0.06 * Math.sin(t * 2 + i); core.at(i, BX + (b[0] + a) * r, y + (b[1] + a * 0.7) * r, BZ + (b[2] - a) * r).tint(i, col); }); core.done();
      const wet = clamp((h - 1.4) / 2, 0, 1); F.forEach((b, i) => { if (i < wet * 40) fog.at(i, BX + b[1] * r, y + b[2] * r, BZ + b[0] * r); else fog.hide(i); }); fog.done();
      high.position.set(boxAt, Math.max(Y0 + 0.6, y), 0.35); high.visible = h > 1.6; const part = (P / 1013.25) * ((p.valley + 273.15) / (env(h) + 273.15));
      Q.forEach((b, i) => { const upper = i >= NM, k = i % NM; if (upper ? !high.visible || k >= NM * part : false) { dots.hide(i); return; } const c = upper ? high.position : low.position; dots.at(i, c.x + b[0] + 0.03 * Math.sin(t * 2 + b[3]), c.y + b[1] + 0.03 * Math.cos(t * 1.7 + b[3]), c.z + b[2]); }); dots.done();
      R.forEach((k, i) => { k.u -= dt * 2.6; if (k.u < 0.12) ray(k); rays.turn(i, k.gx - dir.x * k.u, k.gy - dir.y * k.u, k.gz - dir.z * k.u, 1, qs); }); rays.done();
      I.forEach((k, i) => { k.u += dt * 0.55; if (k.u > 1) { k.u = 0; k.x = rand.range(-3.9, 0.4); k.z = rand.range(-0.4, 1.8); } const g = Y0 + terrain(k.x, k.z); warm.turn(i, k.x, g + 0.1 + k.u * 0.75, k.z, 1 - k.u * 0.85, qi); }); warm.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      lw.set(`${signed(env(h))} °C`); lb.set(`${signed(Tb)} °C`); lq.set(`${fmt(part * 100)} % air`);
      s.read('a', `${signed(env(h))} °C at ${fmt(h, 1)} km`); s.read('b', `${fmt((r / 0.5) ** 3, 2)} × its size in the valley`); s.read('c', `${fmt((P / 1013.25) * 100)} % of sea level`);
    },
    chart(ctx, w, h, c) {
      const e = [[0, env(0)], [8.8, env(8.8)]], b = Array.from({ length: 45 }, (_, i) => [i * 0.2, bubble(p.valley, i * 0.2)]), lo = env(8.8) - 6, hi = p.valley + 6, { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmax: 8.8, ymin: lo, ymax: hi, c, xlabel: 'height in km', series: [{ data: e, color: c.cold }, { data: b, color: c.hot, dash: [5, 3] }] });
      ctx.fillStyle = c.cold; ctx.beginPath(); ctx.arc(mx(p.climb), my(env(p.climb)), 5, 0, 7); ctx.fill();
      for (const v of [p.valley, 0, Math.round(env(8.8))]) if (v === 0 ? p.valley > 12 : true) label(ctx, `${signed(v)} °C`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [2, 4, 6]) label(ctx, String(v), mx(v), h - 10, { color: c.muted, size: 11, align: 'center' });
      label(ctx, 'the air', mx(8.8) + 6, my(env(8.8)) + 10, { color: c.cold }); label(ctx, 'the bubble', mx(8.8) + 6, my(bubble(p.valley, 8.8)) - 4, { color: c.hot });
    },
  };
}

// ---------- starlight ----------
// Sideways 1 unit = 30 cm, upwards the 10 km of air are squeezed into 4 units: the bending looks far bigger than it is.

function starlight(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(77), W = 8, D = 3, YL = 5, YG = 0.42;
  root.add(s.box(W + 0.2, 0.36, D + 0.2, 'soil', { at: [0, 0.18, 0] }));
  const wall = s.box(W + 0.2, 6.9, 0.08, '#16233f', { at: [0, 3.75, -D / 2 - 0.08], rough: 1, cast: false }); root.add(wall); const specks = s.many('ball', 70, 'white', { r: 0.014, cast: false, plain: true }); for (let i = 0; i < 70; i++) specks.at(i, rand.range(-3.9, 3.9), rand.range(1.2, 7), -D / 2 - 0.02, rand.range(0.5, 1.4)); specks.done(); root.add(specks.mesh);
  // Restless air as a sum of drifting waves; the light is bent towards the colder, denser side.
  const waves = Array.from({ length: 16 }, (_, i) => { const L = 0.75 * 1.115 ** i, a = rand() * 6.283, k = 6.283 / L; return { x: k * Math.cos(a), z: k * Math.sin(a), f: rand() * 6.283, a: 0.13 * (L / 6.283) ** 2 * (L / 1.6) ** -0.2 }; });
  let shift = 0;
  const field = (x, z, out) => { let S = 0, gx = 0, gz = 0, xx = 0, zz = 0, xz = 0; for (const w of waves) { const q = w.x * (x - shift) + w.z * z + w.f, c = w.a * Math.cos(q), n = w.a * Math.sin(q); S += c; gx -= w.x * n; gz -= w.z * n; xx -= w.x * w.x * c; zz -= w.z * w.z * c; xz -= w.x * w.z * c; } const k = p.restless / 50; out.S = S; out.dx = gx * k; out.dz = gz * k; out.I = clamp(1 / Math.max(0.12, Math.abs((1 + xx * k) * (1 + zz * k) - (xz * k) ** 2)), 0, 5); return out; };
  const o = {}, land = (X, Z) => { field(X, Z, o); field(X - o.dx, Z - o.dz, o); return o; }; // the light that arrives at X, Z
  const lawn = s.surface(s.low ? 60 : 84, s.low ? 22 : 30, W, D, 'grass', { paint: true, rough: 1 }); lawn.position.y = YG; lawn.receiveShadow = false; root.add(lawn); if (!s.low) { lawn.material = lawn.material.clone(); dress(lawn.material, { tex: 'grass', size: 0.9, bump: 0.8 }); }
  const dark = s.tone('#3f5a45'), bright = s.tone('#fff1b8'), mix = new THREE.Color();
  // The patches of air.
  const NP = 190, puffs = s.many('ball', NP, 'water', { r: 0.15, cast: false, opacity: 0.55 }), PU = Array.from({ length: NP }, () => [rand.range(-W / 2, W / 2), rand.range(-0.3, 0.42), rand.range(-D / 2 + 0.1, D / 2 - 0.1), rand.range(0.6, 1.2)]); root.add(puffs.mesh); const blue = s.tone('physics'), warm = s.tone('orange'), none = s.tone('sky');
  const NL = 41, thin = lines(s, NL * 2, 'sand', 0.01), thick = lines(s, 40, 'yellow', 0.026); root.add(thin, thick);
  const star = s.group(s.ball(0.13, 'white', { plain: true, cast: false }), s.glow('sun', 1.1, { opacity: 0.9 })); star.position.set(0, 6.95, -1.1); root.add(star); const planet = s.ball(0.24, 'orange', { plain: true, cast: false, at: [0, 6.95, -1.1] }); root.add(planet);
  const viewer = person(s, { h: 1.25, shirt: 'teal' }); viewer.position.set(0, YG, 0); viewer.joints.head.rotation.x = -0.9; root.add(viewer); const EY = YG + 1.17;
  const dish = s.group(s.lathe([[0, 0.05], [0.8, 0.12], [1.55, 0.32], [1.67, 0.32], [1.67, 0], [0, 0]], 'steel', { seg: 48, metal: 0.4, rough: 0.25 }), s.ring(1.66, 0.05, 'black', { at: [0, 0.32, 0], rot: [Math.PI / 2, 0, 0] }), s.ring(1.7, 0.045, 'black', { at: [0, 2.05, 0], rot: [Math.PI / 2, 0, 0] }), s.ring(1.7, 0.045, 'black', { at: [0, 1.95, 0], rot: [Math.PI / 2, 0, 0] }), s.cyl(1.72, 0.28, '#3b414d', { at: [0, 0.14, 0], seg: 48, open: true, rough: 0.5 }), ...Array.from({ length: 16 }, (_, i) => { const a = ((i >> 1) * Math.PI) / 4, b = a + (i % 2 ? 1 : -1) * (Math.PI / 8); return s.tube([[1.68 * Math.cos(a), 0.3, 1.68 * Math.sin(a)], [1.7 * Math.cos(b), 1.95, 1.7 * Math.sin(b)]], 0.022, 'steel', { seg: 2 }); })); dish.position.set(0, YG + 0.05, 0); root.add(dish);
  // The view through the eye or the telescope.
  const SX = 3.25, SY = 2.35, SZ = 1.75; root.add(s.cyl(1, 0.1, '#0d1526', { at: [SX, SY, SZ - 0.06], rot: [Math.PI / 2, 0, 0], plain: true }), s.ring(1, 0.06, 'wood', { at: [SX, SY, SZ] }), s.cyl(0.06, 1.4, 'wood', { at: [SX, 0.7, SZ - 0.06] }));
  const ND = 36, spots = s.many('ball', ND, 'white', { r: 0.1, cast: false, plain: true }); root.add(spots.mesh); const disc = Array.from({ length: ND }, (_, i) => { const r = Math.sqrt((i + 0.5) / ND), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a)]; });
  const RP = 3.2, RT = 1.6, v = new THREE.Vector3(), white = s.tone('white'), dim = s.tone('#41506e');
  let hist = [], T = 0, clock = 1, level = 1;
  const on = (f) => () => root.visible && f();
  const ls = s.label('', on(() => [SX, SY + 1.05, SZ]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('patches', on(() => [-1.9, YL + 0.1, D / 2])); s.anchor('screen', on(() => [SX + 0.45, SY - 0.45, SZ])); s.anchor('beam', on(() => [0, 3.4, 0])); let px = 9; const glint = (x) => { land(x, 1); return o.I; }; // follows one bright patch as it drifts
  s.anchor('patch', on(() => { if (px > 0.9 || glint(px) < 1.1) { px = -2; for (let x = -2; x < 0; x += 0.15) if (glint(x) > glint(px)) px = x; } for (const d of [0.02, -0.02]) if (glint(px + d) > glint(px)) px += d; return [px, YG, 1]; }));
  s.anchor('source', on(() => star.position));
  return {
    root,
    pick() { hist = []; star.visible = p.light === 'star'; planet.visible = !star.visible; viewer.visible = p.tool === 'eye'; dish.visible = !viewer.visible; },
    update(dt) {
      shift += dt * 0.75; T += dt;
      const wide = p.light === 'planet', scope = p.tool === 'scope', yEnd = scope ? YG + 0.15 : EY;
      for (let i = 0; i < NL; i++) { const x = -3.9 + (i * 7.8) / (NL - 1); field(x, 0, o); const near = !scope && Math.abs(x + o.dx) < 0.25; thin.line(i * 2, [x, 6.9, 0], [x, YL, 0]); if (near) thin.line(i * 2 + 1, [0, 0, 0], [0, 0, 0]); else thin.line(i * 2 + 1, [x, YL, 0], [x + o.dx, scope && Math.abs(x + o.dx) < RT ? YG + 0.2 : YG + 0.02, 0]); } thin.done();
      // Light that reaches the opening: one narrow beam from a star, a whole cone from a planet.
      let sum = 0;
      for (let i = 0; i < ND; i++) {
        const [a, b] = disc[i], ox = scope ? a * RT : 0, oz = scope ? b * RT * 0.8 : 0, j = (i * 7) % ND, sx = wide ? disc[j][0] : 0, sz = wide ? disc[j][1] : 0; land(ox + sx * RP, oz + sz * RP); sum += o.I;
        spots.at(i, SX + sx * 0.42 - o.dx * (wide ? 0.2 : 0.7), SY + sz * 0.42 - o.dz * (wide ? 0.2 : 0.7), SZ + 0.06, (wide ? 0.95 : scope ? 0.42 : i ? 0.001 : 1.25) * Math.sqrt(clamp(o.I, 0.08, 2.4))).tint(i, mix.lerpColors(dim, white, clamp(o.I / 1.1, 0, 1)));
        if (i < 18) { const show = wide ? Math.abs(sz) < 0.45 : scope ? true : i === 0; if (show) { const x0 = ox + sx * RP - o.dx, z0 = clamp(oz + sz * RP - o.dz, -1.3, 1.3); thick.line(i * 2, [x0, YL, z0], [ox, yEnd, oz]); thick.line(i * 2 + 1, [clamp(x0 + sx * 0.6, -3.9, 3.9), 6.9, z0], [x0, YL, z0]); } else { thick.line(i * 2, [0, 0, 0], [0, 0, 0]); thick.line(i * 2 + 1, [0, 0, 0], [0, 0, 0]); } }
      } spots.done(); thick.done(); level = sum / ND;
      PU.forEach((k, i) => { let x = k[0] + ((shift + 40) % W); if (x > W / 2) x -= W; field(x, k[2], o); const e = clamp(o.S * 18, -1, 1) * Math.min(1, p.restless / 40); puffs.at(i, x, YL + k[1], k[2], k[3]).tint(i, mix.lerpColors(none, e > 0 ? blue : warm, Math.abs(e))); }); puffs.done();
      if ((clock += dt) < 0.06) return; clock = 0;
      lawn.set(() => 0, (x, z) => { if (!wide) land(x, z); return mix.lerpColors(dark, bright, wide ? 0.42 : clamp((o.I - 0.35) / 2, 0, 1)); });
      hist.push([T, level]); while (hist.length && hist[0][0] < T - 12) hist.shift();
      ls.set(p.restless ? (scope ? (wide ? 'blurred' : 'steady but blurred') : wide ? 'calm' : 'twinkling') : 'perfectly calm');
      const m = hist.reduce((a, b) => a + b[1], 0) / hist.length, sd = Math.sqrt(hist.reduce((a, b) => a + (b[1] - m) ** 2, 0) / hist.length);
      s.read('a', `${fmt(level * 100)} %`); s.read('b', `About ±${fmt(sd * 100)} %`); s.read('c', scope ? 'Collects many patches at once' : wide ? 'Through many patches' : 'Through one patch');
    },
    chart(ctx, w, h, c) {
      const { my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmin: T - 12, xmax: T, ymin: 0, ymax: 3, c, xlabel: 'time, slowed down', series: [{ data: [[T - 12, 1], [T, 1]], color: c.muted, dash: [4, 4] }, { data: hist.map(([a, b]) => [a, Math.min(3, b)]), color: c.warn }] });
      label(ctx, '100 %', 42, my(1) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '200 %', 42, my(2) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'brightness', w - 96, my(Math.min(2.8, level)) + 4, { color: c.warn });
    },
  };
}

// ---------- an aircraft cabin, cut open ----------

function cabin(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(14), R = 2.35, L = 6.6, CY = 2.85;
  const shell = (r, name) => { const m = s.mesh(new THREE.CylinderGeometry(r, r, L, 56, 1, true, 1.25, 3.75), name, { side: 'double' }); m.rotation.z = Math.PI / 2; m.position.y = CY; return m; };
  root.add(shell(R, '#efe9dc'), shell(R + 0.14, 'white'), s.box(L, 0.1, 3.6, 'steel', { at: [0, 0.96, -0.35] }), s.box(L - 0.02, 0.05, 3.56, '#4c5a74', { at: [0, 1.03, -0.35], tex: 'fabric', texSize: 0.7, rough: 1 }));
  // The cut edges show the wall: skin outside, insulation, lining inside; ribs of the hull stand in between.
  for (const x of [-L / 2, L / 2]) root.add(s.mesh(new THREE.RingGeometry(R, R + 0.14, 60, 1, Math.PI - 5, 3.75), '#d9b45a', { side: 'double', tex: 'fabric', texSize: 0.4, at: [x, CY, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // Windows: a rounded frame, a deep reveal, the pane with the sky behind, and a blind that is half down in one of them.
  const round = (w, h) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.2832, c = Math.cos(a), n = Math.sin(a); return [(Math.sign(c) * Math.abs(c) ** 0.6 * w) / 2, (Math.sign(n) * Math.abs(n) ** 0.6 * h) / 2]; });
  const skyPic = s.paint(8, 128, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d4f91'); g.addColorStop(0.55, '#7fb4dd'); g.addColorStop(0.72, '#eaf3f7'); g.addColorStop(1, '#c9dbe6'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  for (const x of [-2.3, -0.75, 0.8, 2.35]) { const z = -R + 0.1; root.add(s.extrude(round(0.66, 0.86), 0.05, 'white', { bevel: 0.03, at: [x, 3.15, z], rough: 0.5 }), s.extrude(round(0.5, 0.7), 0.05, '#c4bfb2', { bevel: 0.01, at: [x, 3.15, z + 0.035], rough: 0.6 })); const pane = s.textured(new THREE.ShapeGeometry(new THREE.Shape(round(0.44, 0.64).map(([a, b]) => new THREE.Vector2(a, b)))), skyPic, { plain: true }); { const u = pane.geometry.attributes.uv, q = pane.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) + 0.5, q.getY(i) / 0.64 + 0.5); } pane.position.set(x, 3.15, z + 0.075); root.add(pane); if (x > 2) root.add(s.box(0.42, 0.24, 0.012, '#e9e4d6', { at: [x, 3.32, z + 0.083], r: 0.004 })); }
  // Lockers for the bags along the ceiling, with their doors, and a strip of light below.
  const locker = s.extrude([[2.02, 4.06], [1.35, 4.12], [1.22, 4.3], [1.3, 4.68], [1.62, 4.72]], L - 0.04, '#f4f0e6', { bevel: 0.03, rough: 0.45 }); locker.rotation.y = Math.PI / 2; root.add(locker, s.box(L - 0.3, 0.02, 0.12, '#fff4d6', { at: [0, 4.03, -1.78], glow: 0.7, cast: false })); for (const x of [-1.65, 0, 1.65]) root.add(s.box(0.014, 0.42, 0.02, '#a9a496', { at: [x, 4.46, -1.24], rot: [-0.2, 0, 0], cast: false })); for (const x of [-2.45, -0.8, 0.8, 2.45]) root.add(s.box(0.2, 0.035, 0.03, 'steel', { at: [x, 4.33, -1.19] }));
  // The wall below the windows is a panel of its own.
  root.add(s.box(L - 0.04, 0.05, 0.05, '#c4bfb2', { at: [0, 2.35, -2.27], cast: false }));
  // Aircraft seats: shell, cushions with a seam, headrest, armrests, belt and legs on a rail.
  const cloth = { tex: 'fabric', texSize: 0.35, rough: 0.95 }, seat = (x) => { const g = s.group(
    s.extrude([[-0.45, 1.52], [0.36, 1.5], [0.45, 1.58], [0.42, 1.7], [0.3, 1.75], [-0.1, 1.7], [-0.42, 1.68]], 0.86, 'physics', { bevel: 0.045, ...cloth }), s.extrude([[-0.42, 1.66], [-0.3, 1.7], [-0.36, 2.0], [-0.42, 2.35], [-0.5, 2.62], [-0.62, 2.6], [-0.6, 2.2], [-0.55, 1.8]], 0.82, 'physics', { bevel: 0.05, ...cloth }),
    s.box(0.13, 0.3, 0.6, '#5f8fd0', { r: 0.06, at: [-0.5, 2.78, 0], rot: [0, 0, 0.12], ...cloth }), s.box(0.016, 0.26, 0.5, 'white', { r: 0.006, at: [-0.436, 2.8, 0], rot: [0, 0, 0.12], tex: 'fabric', texSize: 0.2 }),
    s.extrude([[-0.52, 1.5], [-0.47, 1.62], [-0.64, 2.3], [-0.68, 2.94], [-0.74, 2.94], [-0.72, 2.2], [-0.6, 1.46]], 0.96, '#d6d2c6', { bevel: 0.02, rough: 0.5 }),
    ...[-0.53, 0.53].flatMap((z) => [s.box(0.62, 0.07, 0.1, '#3b3f47', { r: 0.03, at: [-0.12, 1.98, z] }), s.box(0.08, 0.42, 0.06, '#8d9299', { r: 0.02, at: [-0.4, 1.78, z] })]),
    s.box(0.03, 0.02, 0.7, '#2f3238', { at: [0.02, 1.76, 0], rot: [0, 0.18, 0] }), s.box(0.07, 0.03, 0.09, 'steel', { at: [0.02, 1.77, 0.02], rot: [0, 0.18, 0] }), ...[-0.3, 0.3].flatMap((z) => [s.tube([[0.26, 1.48, z], [0.2, 1.3, z], [0.3, 1.06, z]], 0.03, 'steel', { seg: 12 }), s.tube([[-0.36, 1.48, z], [-0.3, 1.3, z], [-0.42, 1.06, z]], 0.03, 'steel', { seg: 12 }), s.box(0.9, 0.03, 0.06, 'steel', { at: [-0.06, 1.07, z] })])); g.position.set(x, 0, -0.55); root.add(g); }; seat(-1.9); seat(2.5);
  const guest = person(s, { h: 1.95, shirt: 'orange' }); guest.rotation.y = Math.PI / 2; guest.position.set(-1.88, 0.8, -0.55); guest.pose({ lLeg: [-1.5, 0, 0], rLeg: [-1.5, 0, 0], lShin: [1.45, 0, 0], rShin: [1.45, 0, 0], lArm: [-0.75, 0, 0.1], rArm: [-0.75, 0, -0.1], lFore: [-0.6, 0, 0], rFore: [-0.6, 0, 0] }); root.add(guest);
  root.add(s.box(2.7, 0.07, 1.3, '#f1ede2', { r: 0.03, at: [0.62, 1.725, 0.05], rough: 0.4 }), s.box(2.74, 0.03, 1.34, 'steel', { r: 0.012, at: [0.62, 1.685, 0.05] }), ...[-0.35, 0.45].map((z) => s.tube([[1.88, 1.68, z], [1.8, 1.4, z], [1.88, 1.08, z]], 0.035, 'steel')), s.box(0.12, 0.04, 1.1, 'steel', { at: [1.88, 1.07, 0.05] }));
  // The packet: a pillow whose thickness follows from the volume of the gas inside.
  const packet = (hues) => {
    const nu = 26, nv = 30, g = new THREE.BufferGeometry(), n = (nu + 1) * (nv + 1), pos = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = [];
    for (let k = 0; k < 2; k++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = k * n + j * (nu + 1) + i, w = (j / nv) * 2 - 1; (Math.abs(w) > 0.88 ? hues[1] : Math.abs(w - 0.12) < 0.24 ? hues[2] : hues[0]).toArray(col, a * 3); if (i < nu && j < nv) { const q = [a, a + 1, a + nu + 1, a + nu + 2]; idx.push(...(k ? [q[0], q[2], q[1], q[1], q[2], q[3]] : [q[0], q[1], q[2], q[1], q[3], q[2]])); } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    const m = s.mesh(g, '#ffffff', { opacity: 0.62, side: 'double', rough: 0.35 }); m.material = m.material.clone(); m.material.vertexColors = true; m.material.depthWrite = false;
    m.fill = (vol) => { // vol = 1: as sealed. The half thickness T grows a little faster than the volume because the sides are drawn in.
      let T = 0.25 * vol; for (let i = 0; i < 4; i++) T = (0.25 * vol) / ((1 - 0.35 * T * T) * (1 - 0.2 * T * T)) * 0.965; const W = 0.62 * (1 - 0.35 * T * T), H = 0.85 * (1 - 0.2 * T * T);
      for (let k = 0; k < 2; k++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, w = (j / nv) * 2 - 1, y = clamp(Math.abs(w) / 0.88, 0, 1), f = T * (1 - Math.abs(u) ** 2.4) ** 0.6 * (1 - y ** 2.6) ** 0.6 + 0.012, crease = 0.02 * Math.sin(u * 17) * Math.max(0, y - 0.55) * (1.9 - vol), a = (k * n + j * (nu + 1) + i) * 3; pos[a] = u * W * (1 - 0.1 * y ** 3 * T * 2); pos[a + 1] = w * H; pos[a + 2] = (k ? -1 : 1) * f + crease; }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); m.T = T; return m;
    }; return m;
  };
  const hues = [s.tone('red'), s.tone('bone'), s.tone('yellow')], bag = packet(hues), PX = 0.35, PY = 2.63, PZ = 0.1, hold = s.group(bag); hold.position.set(PX, PY, PZ); hold.rotation.y = 1.2; root.add(hold);
  const twin = packet(hues).fill(1), stand = s.group(twin, s.cyl(0.62, 0.07, 'wood', { at: [0, -0.9, 0] }), s.cyl(0.07, 0.4, 'darkwood', { at: [0, -1.12, 0] }), s.cyl(0.4, 0.06, 'wood', { at: [0, -1.33, 0] })); stand.position.set(-2.55, 1.37, 2.35); stand.rotation.y = 1.2; root.add(stand);
  const crisp = (parent, seed) => { const q = s.rng(seed); for (let i = 0; i < 7; i++) parent.add(s.mesh(new THREE.SphereGeometry(0.19, 14, 6, 0, 6.3, 0, 0.8), 'yellow', { side: 'double', at: [q.range(-0.3, 0.3), q.range(-0.62, -0.25), q.range(-0.05, 0.05)], rot: [q.range(1, 2), q.range(0, 3), q.range(0, 3)] })); }; crisp(hold, 3); crisp(stand, 3);
  const NG = 34, gas = s.many('ball', NG, 'physics', { r: 0.04, cast: false }), GP = Array.from({ length: NG }, () => ({ u: rand.range(-0.75, 0.75), v: rand.range(-0.72, 0.8), w: rand.range(-0.8, 0.8), f: rand() * 6.3 })); root.add(gas.mesh);
  // Air in the cabin and outside, at the same scale: 3 balls for each cubic unit at sea level.
  const NC = 150, NO = 66, air = s.many('ball', NC + NO, 'physics', { r: 0.04, cast: false }); root.add(air.mesh);
  const A = Array.from({ length: NC + NO }, (_, i) => { if (i >= NC) return [rand.range(-3.3, 3.3), rand.range(5.5, 6.7), rand.range(-1.6, 0.6), rand() * 6.3]; for (;;) { const y = rand.range(1.2, 5), z = rand.range(-2.1, 1); if (Math.hypot(y - CY, z) < 2.15) return [rand.range(-3.2, 3.2), y, z, rand() * 6.3]; } });
  // Water bottle with soft walls.
  const prof = [[0, 0], [0.27, 0.02], [0.3, 0.1], [0.3, 0.35], [0.3, 0.6], [0.3, 0.85], [0.24, 1.02], [0.12, 1.15], [0.11, 1.28]], jar = s.lathe(prof, 'glass', { seg: 40, opacity: 0.45, side: 'double', rough: 0.15 }), cap = s.cyl(0.13, 0.13, 'accent', { at: [0, 1.32, 0] }), fluid = s.cyl(0.24, 0.22, 'water', { opacity: 0.8, at: [0, 0.14, 0] }), bottle = s.group(jar, cap, fluid); bottle.position.set(1.5, 1.76, 0.1); root.add(bottle);
  const jp = jar.geometry.attributes.position, j0 = jp.array.slice(); let sealed = null, dent = -1;
  const crush = (k) => { if (Math.abs(k - dent) < 0.002) return; dent = k; for (let i = 0; i < jp.count; i++) { const x = j0[i * 3], y = j0[i * 3 + 1], z = j0[i * 3 + 2], a = Math.atan2(z, x), b = clamp(y / 0.15, 0, 1) * clamp((1.1 - y) / 0.3, 0, 1), q = 1 - k * 2.3 * b * Math.max(0, Math.cos(2 * a + 1.2 * Math.sin(y * 5))) ** 1.4; jp.setXYZ(i, x * q, y, z * q); } jp.needsUpdate = true; jar.geometry.computeVertexNormals(); };
  const outP = [s.arrow('cold', { r: 0.05 }), s.arrow('cold', { r: 0.05 })], inP = [s.arrow('ink', { r: 0.045 }), s.arrow('ink', { r: 0.045 })]; root.add(...outP, ...inP);
  const on = (f) => () => root.visible && f(), axis = new THREE.Vector3(Math.sin(1.2), 0, Math.cos(1.2));
  const lp = s.label('', on(() => [PX, PY + 0.92, PZ]), { side: 'top', tone: 'hot', priority: 3 }), lo = s.label('', on(() => [1.9, 5.75, 0.3]), { side: 'right', tone: 'cold' }), lc = s.label('', on(() => [-0.7, 4.55, 0.2]), { side: 'top', tone: 'cold' }); s.label('at home', on(() => [-2.55, 0.22, 2.97]), { side: 'center' });
  s.anchor('packet', on(() => [PX + 0.1, PY + 0.45, PZ + 0.35])); s.anchor('window', on(() => [0.8, 3.15, -R + 0.24])); s.anchor('push', on(() => [PX + axis.x * (bag.T + 0.3), PY, PZ + axis.z * (bag.T + 0.3)])); s.anchor('gas', on(() => [PX, PY + 0.1, PZ + 0.2])); s.anchor('bottle', on(() => [1.62, 2.35, 0.3])); s.anchor('cabinAir', on(() => [-1.05, 3.72, 0.4])); s.anchor('home', on(() => [-2.45, 1.7, 2.6]));
  let clock = 1, going = 0, h1 = 0;
  return {
    root,
    start() { going = 0; sealed = null; },
    go() { going = 1; h1 = 0; sealed = null; },
    land() { h1 = p.fly < 3 ? 11 : p.fly; s.set('fly', h1); sealed = cabinP(h1, p.pumped); going = -1; },
    update(dt, t) {
      if (going) { if (Math.abs(p.fly - h1) > 0.5) going = 0; else { h1 = clamp(h1 + going * dt * 1.4, 0, 11); s.set('fly', h1); if (h1 === 0 || h1 === 11) going = 0; } }
      const P0 = 1013.25, P = cabinP(p.fly, p.pumped), O = airP(p.fly), free = P0 / P, vol = Math.min(PACK, free), Pin = P0 / vol;
      bag.fill(vol); const T = bag.T;
      GP.forEach((k, i) => { const u = k.u + 0.08 * Math.sin(t * 1.9 + k.f), v = k.v + 0.06 * Math.cos(t * 1.6 + k.f * 2), d = T * 0.8 * (1 - Math.abs(u) ** 2.4) ** 0.6 * (1 - Math.min(1, Math.abs(v)) ** 2.6) ** 0.6, w = k.w * d, x = u * 0.6; gas.at(i, PX + x * Math.cos(1.2) + w * Math.sin(1.2), PY + v * 0.75, PZ - x * Math.sin(1.2) + w * Math.cos(1.2)); }); gas.done();
      A.forEach((k, i) => { const inside = i < NC, part = (inside ? P : O) / P0; if ((inside ? i / NC : (i - NC) / NO) >= part) { air.hide(i); return; } air.at(i, k[0] + 0.08 * Math.sin(t * 1.7 + k[3]), k[1] + 0.07 * Math.cos(t * 1.5 + k[3] * 2), k[2] + 0.05 * Math.sin(t * 1.3 + k[3] * 3)); }); air.done();
      for (const k of [0, 1]) { const g = k ? -1 : 1, a = (d, y = 0.05) => [PX + axis.x * d * g, PY + y, PZ + axis.z * d * g]; inP[k].set(a(T - 0.02 - 0.62 * (Pin / P0), 0.05 - 0.2 * g), a(T - 0.02, 0.05 - 0.2 * g)); outP[k].set(a(T + 0.05 + 0.62 * (P / P0)), a(T + 0.05)); }
      crush(sealed === null || P <= sealed ? 0 : 1 - sealed / P); cap.position.set(sealed === null ? -0.35 : 0, sealed === null ? 0.05 : 1.32, sealed === null ? 0.45 : 0);
      if ((clock += dt) < 0.1) return; clock = 0;
      lp.set(free > PACK ? 'about to burst' : vol < 1.01 ? 'as sealed' : `+${fmt((vol - 1) * 100)} %`); lo.set(`outside ${fmt((O / P0) * 100)} %`); lc.set(`cabin ${fmt((P / P0) * 100)} %`);
      s.read('a', `${fmt(vol * 100)} % of its first volume`); s.read('b', `${fmt((P / P0) * 100)} % of sea level`);
      s.read('c', sealed === null ? 'Open' : P > sealed ? `Its air is squeezed to ${fmt((sealed / P) * 100)} %` : 'Closed');
    },
    chart(ctx, w, h, c) {
      const a = Array.from({ length: 61 }, (_, i) => [i / 5, (airP(i / 5) / 1013.25) * 100]), b = a.map(([x]) => [x, (cabinP(x, p.pumped) / 1013.25) * 100]), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmax: 12, ymax: 110, c, xlabel: 'height of the plane in km', series: [{ data: a, color: c.cold }, { data: b, color: c.hot, dash: p.pumped ? undefined : [5, 4] }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.fly), my((cabinP(p.fly, p.pumped) / 1013.25) * 100), 5, 0, 7); ctx.fill();
      for (const v of [100, 50, 0]) label(ctx, `${v} %`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [3, 6]) label(ctx, String(v), mx(v), h - 10, { color: c.muted, size: 11, align: 'center' });
      label(ctx, 'outside', mx(12) + 6, my(a[60][1]) + 4, { color: c.cold }); label(ctx, 'in the cabin', mx(12) + 6, my(b[60][1]) + (p.pumped ? 4 : -10), { color: c.hot });
    },
  };
}

// ---------- helpers ----------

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

/** The twelve edges of a cube round the origin. */
function edges(s, a, name) {
  const g = s.group(), h = a / 2, o = { seg: 6, cast: false };
  for (const i of [-h, h]) for (const j of [-h, h]) g.add(s.cyl(0.012, a, name, { at: [i, 0, j], ...o }), s.cyl(0.012, a, name, { at: [0, i, j], rot: [0, 0, Math.PI / 2], ...o }), s.cyl(0.012, a, name, { at: [i, j, 0], rot: [Math.PI / 2, 0, 0], ...o }));
  return g;
}

/** Many thin straight rods, set one by one with .line(i, from, to). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(1, l, 1))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
