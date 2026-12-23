// Splitting and joining nuclei. Split or join: one uranium nucleus or one pair of hydrogen nuclei, with the measured
// binding energies. Chain: neutrons flying through fuel, water and control rods, followed one by one; the multiplication
// factor is counted from thousands of such histories. Plant: heat, steam, turbine, and the decay heat after a shutdown.
// Tokamak: fusion power against losses, with the reaction rate of Bosch and Hale and the size of ITER.
import { fmt, clamp, plot, label } from '../kit.js';
import { cloud, person, tree } from '../sim/props.js';

// Energy per particle in the nucleus (MeV) against the number of particles: measured values.
const BIND = [[1, 0], [2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [7, 5.61], [9, 6.46], [12, 7.68], [16, 7.98], [20, 8.03], [28, 8.45], [40, 8.55], [56, 8.79], [62, 8.79], [84, 8.72], [92, 8.51], [120, 8.5], [141, 8.33], [160, 8.18], [184, 8.0], [208, 7.87], [235, 7.59]];
const PROTON = 'red', NEUTRON = '#8f98a6', MEV = 1.602e-13;
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
/** Reaction rate of deuterium with tritium in m³/s; T in keV (Bosch and Hale 1992). */
export function rateDT(T) {
  const th = T / (1 - (T * (1.51361e-2 + T * (4.60643e-3 - T * 1.0675e-4))) / (1 + T * (7.51886e-2 + T * (1.35e-2 + T * 1.366e-5)))), x = Math.cbrt(34.3827 ** 2 / (4 * th));
  return 1.17302e-9 * th * Math.sqrt(x / (1124656 * T ** 3)) * Math.exp(-3 * x) * 1e-6;
}
const KEV = 1 / 11.6; // keV per million kelvin
/** Megawatts in a plasma of ITER's size: from fusion, lost, and what has to be fed in from outside. */
export function plasma(mk, tau, n) {
  const T = Math.max(0.2, mk * KEV), V = 837, N = n * 1e20, fuel = 0.6 * N, fus = 0.25 * fuel * fuel * rateDT(T) * 17.6 * MEV * V, lose = (3 * N * T * 1.602e-16 * V) / tau + 5.35e-37 * N * N * Math.sqrt(T) * V;
  return { fus: fus / 1e6, lose: lose / 1e6, feed: Math.max(0, lose - fus / 5) / 1e6 };
}

// ---------- the reactor tank: where things are, and what a neutron meets there ----------

const PX = [-1.44, -0.72, 0, 0.72, 1.44], PZ = [-0.7, 0, 0.7], RX = [-1.08, -0.36, 0.36, 1.08], RZ = [-0.35, 0.35], PIN = 0.2, ROD = 0.145, TANK = [1.95, 1.45, 1.15], SLOW = 5;
const FREE = [0.42, 0.38, 0.34, 0.3, 0.26, 0.2]; // mean way between two collisions, by how much the neutron has slowed down
const place = (x, y, z, rods) => { for (const a of PX) for (const b of PZ) if ((x - a) ** 2 + (z - b) ** 2 < PIN * PIN && Math.abs(y) < 1.3) return 1; for (const a of RX) for (const b of RZ) if ((x - a) ** 2 + (z - b) ** 2 < ROD * ROD && y > 1.45 - 2.9 * rods) return 2; return 0; };
const dense = (m, g, wet) => (m === 1 ? (g >= SLOW ? 0.95 : 0.35) : m === 2 || wet ? 1 : 0);
/** What a collision does. m: 0 water, 1 fuel, 2 control rod · g: 0 fast … 5 slow · e: share of uranium-235. Slow neutrons: measured cross-sections. */
function meet(m, g, e, rand) {
  if (m === 1) { if (g >= SLOW) return rand() < (585 * e) / (684 * e + 2.68 * (1 - e)) ? 'split' : 'lost'; if (g >= 2) return rand() < 0.05 * (1 - e) ? 'lost' : 'on'; return rand() < 0.035 ? 'split' : 'on'; }
  if (m === 2) return rand() < (g >= SLOW ? 0.98 : g > 1 ? 0.6 : 0.2) ? 'lost' : 'on';
  return g < SLOW ? 'slow' : rand() < 0.015 ? 'lost' : 'on';
}
/** The multiplication factor k: how many new neutrons follow from each one, counted from n histories. */
export function factor(e, rods, wet, n = 5000) {
  let s = 9, born = 0; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    let x = PX[i % 5] + (rand() - 0.5) * 0.2, z = PZ[i % 3] + (rand() - 0.5) * 0.2, y = (rand() - 0.5) * 2.5, g = 0;
    for (let q = 0; q < 400; q++) {
      const c = 2 * rand() - 1, t = 6.2832 * rand(), si = Math.sqrt(1 - c * c), d = -Math.log(rand() + 1e-12) * FREE[g]; x += si * Math.cos(t) * d; z += si * Math.sin(t) * d; y += c * d;
      if (Math.abs(x) > TANK[0] || Math.abs(y) > TANK[1] || Math.abs(z) > TANK[2]) { if (rand() > 0.94) break; x = clamp(x, -TANK[0], TANK[0]); y = clamp(y, -TANK[1], TANK[1]); z = clamp(z, -TANK[2], TANK[2]); }
      const m = place(x, y, z, rods); if (rand() > dense(m, g, wet)) continue; const r = meet(m, g, e, rand); if (r === 'split') { born += 2.43; break; } if (r === 'lost') break; if (r === 'slow') g++;
    }
  }
  return born / n;
}

export default {
  id: 'nuclear-energy',
  label: 'Neutrons fly between fuel rods in a tank of water, split uranium nuclei and set new neutrons free',
  shadow: 7,
  views: {
    home: { from: [1.7, 3.6, 10], at: [0, 2.15, 0] },
    pin: { from: [0.9, 2.6, 5], at: [0, 1.75, 0] },
    split: { from: [0.2, 2.5, 7.8], at: [0, 1.75, 0] },
    plant: { from: [0.6, 5, 12.6], at: [0.1, 1.15, 0] },
    core: { from: [-2.6, 3, 7], at: [-2.9, 1.25, 0] },
    hall: { from: [1.8, 2.8, 7], at: [1.3, 0.85, 0.2] },
    tower: { from: [4.2, 4, 11], at: [2.6, 1.8, -0.6] },
    tokamak: { from: [1.6, 4, 10.6], at: [0.1, 1.6, 0] },
    glow: { from: [1.5, 2.7, 7], at: [0.6, 1.7, 0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'chain', options: [{ value: 'chain', label: 'Chain reaction', view: 'home' }, { value: 'split', label: 'Split or join', view: 'split' }, { value: 'plant', label: 'Power plant', view: 'plant' }, { value: 'tokamak', label: 'Fusion reactor', view: 'tokamak' }] },
    rich: { label: 'Uranium-235 in the fuel', min: 0.7, max: 5, step: 0.1, value: 4, unit: '%', digits: 1, when: (p) => p.mode === 'chain' },
    rods: { label: 'Control rods in', min: 0, max: 100, step: 1, value: 60, unit: '%', when: (p) => p.mode === 'chain' || p.mode === 'plant' },
    wet: { label: 'Water between the fuel', value: true, when: (p) => p.mode === 'chain' },
    which: { label: 'Do this', value: 'fission', options: [{ value: 'fission', label: 'Split uranium' }, { value: 'fusion', label: 'Join hydrogen' }], when: (p) => p.mode === 'split' },
    heat: { label: 'Temperature', min: 5, max: 300, step: 5, value: 150, unit: 'million °C', when: (p) => p.mode === 'tokamak' || (p.mode === 'split' && p.which === 'fusion') },
    hold: { label: 'Time the heat stays in', min: 0.1, max: 6, step: 0.1, value: 1, unit: 's', digits: 1, when: (p) => p.mode === 'tokamak' },
    magnets: { label: 'Magnets on', value: true, when: (p) => p.mode === 'tokamak' },
  },
  actions: { fire: { label: 'Fire a neutron', primary: true }, scram: 'Drop all rods', again: 'Start again' },
  readouts: { a: { chain: 'Fuel', split: 'Reaction', plant: 'Power', tokamak: 'Plasma' }, b: { chain: 'Next round', split: 'Energy', plant: 'State', tokamak: 'Fusion' }, c: { chain: 'In the tank', split: 'Numbers', plant: 'Fuel or waste', tokamak: 'Heating' }, d: 'Result' },
  notes: {
    fuel: { title: 'Fuel rod', text: 'A metal tube filled with pills of uranium oxide. A split nucleus shows as a flash.' },
    rod: { title: 'Control rod', text: 'Its metal swallows neutrons without splitting. Pushed in, it slows the reaction down.' },
    nucleus: { title: 'The nucleus', text: 'Protons push each other away, a stronger force of short reach holds them together. The balance decides whether splitting or joining sets energy free.' },
    vessel: { title: 'Reactor', text: 'Walls of steel 20 centimetres thick. The water inside is under such pressure that it cannot boil.' },
    turbine: { title: 'Turbine', text: 'Steam pushes the blades round, 25 or 30 times a second. From here on it is like any other power plant.' },
    plasma: { title: 'Plasma', text: 'A gas so hot that its atoms have lost their electrons. That is why magnets can hold it.' },
    magnet: { title: 'Magnets', text: 'Coils almost as cold as outer space, one metre away from one of the hottest places in the solar system.' },
  },
  anchors: ['fast', 'slow', 'flash', 'pieces', 'hill', 'steam', 'cooling', 'dome', 'worker', 'waste', 'gen'],
  chart: { height: 150, label: 'Neutrons against time, binding energy, or power' },

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    const scenes = { chain: chain(s), split: split(s), plant: plant(s), tokamak: tokamak(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, rich: () => scenes.chain.tune(), rods: () => scenes.chain.tune(), wet: () => scenes.chain.tune(), which: () => scenes.split.start() },
      act: { fire() { if (p.mode !== 'split') s.set('mode', 'chain'); scenes[p.mode].fire(); }, scram() { if (p.mode !== 'plant') s.set('mode', 'chain'); s.set('rods', 100); scenes[p.mode].scram?.(); }, again: () => scenes[p.mode].start() },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, col, r = 6) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

// ---------- 1. the chain ----------

function chain(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(41), C = [0, 1.85, 0], MAX = s.low ? 110 : 190, tank = s.group(); tank.position.set(...C); root.add(tank);
  // A tank with a cut-away look: steel foot and rim, clear walls, water.
  const [TX, TY, TZ] = TANK; tank.add(s.box(TX * 2 + 0.5, 0.18, TZ * 2 + 0.5, 'steel', { at: [0, -TY - 0.12, 0], r: 0.05 }), s.box(TX * 2 + 0.3, 0.1, TZ * 2 + 0.3, 'iron', { at: [0, -TY - 0.3, 0] }));
  for (const [w, d, x, z] of [[TX * 2 + 0.24, 0.05, 0, -TZ - 0.1], [TX * 2 + 0.24, 0.05, 0, TZ + 0.1], [0.05, TZ * 2 + 0.2, -TX - 0.1, 0], [0.05, TZ * 2 + 0.2, TX + 0.1, 0]]) tank.add(s.box(w, TY * 2 + 0.2, d, 'glass', { at: [x, 0.05, z], opacity: 0.1, cast: false, r: 0 }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) tank.add(s.cyl(0.05, TY * 2 + 0.3, 'steel', { at: [x * (TX + 0.1), 0.05, z * (TZ + 0.1)] })); for (const y of [TY + 0.18]) for (const z of [-1, 1]) tank.add(s.box(TX * 2 + 0.3, 0.08, 0.08, 'steel', { at: [0, y, z * (TZ + 0.1)] })); for (const x of [-1, 1]) tank.add(s.box(0.08, 0.08, TZ * 2 + 0.2, 'steel', { at: [x * (TX + 0.1), TY + 0.18, 0] }));
  const wet = s.box(TX * 2 + 0.18, TY * 2, TZ * 2 + 0.18, 'water', { opacity: 0.1, cast: false, r: 0 }); wet.renderOrder = 4; tank.add(wet);
  // Fuel rods: see-through tubes with pills, a cap and a spring at the top.
  const skin = s.many(new THREE.CylinderGeometry(PIN, PIN, 2.6, 28, 1, true), 15, 'glass', { opacity: 0.22, cast: false }), pills = s.many(new THREE.CylinderGeometry(PIN * 0.8, PIN * 0.8, 0.15, 20), 15 * 15, '#6d7a52', { rough: 0.75 }), caps = s.many(new THREE.CylinderGeometry(PIN * 1.02, PIN * 1.02, 0.08, 24), 30, 'zinc'); tank.add(skin.mesh, pills.mesh, caps.mesh);
  PX.forEach((x, i) => PZ.forEach((z, j) => { const n = i * 3 + j; skin.at(n, x, 0, z); caps.at(n * 2, x, 1.32, z).at(n * 2 + 1, x, -1.32, z); for (let k = 0; k < 15; k++) pills.at(n * 15 + k, x, -1.17 + k * 0.165, z); })); skin.done(); pills.done(); caps.done();
  const bank = s.group(); tank.add(bank); for (const x of RX) for (const z of RZ) bank.add(s.cyl(ROD, 2.9, '#3c3f45', { at: [x, 1.45, z], rough: 0.35, metal: 0.6 }), s.cyl(0.03, 0.9, 'steel', { at: [x, 3.3, z] })); bank.add(s.box(2.6, 0.1, 1.1, 'orange', { at: [0, 3.78, 0], r: 0.04 }));
  const N = Array.from({ length: MAX }, () => ({ on: false, x: 0, y: 0, z: 0, d: [0, 0, 0], g: 0, left: 0, age: 0 })), balls = s.many('ball', MAX, 'hot', { r: 0.068, seg: 2, rough: 0.35, cast: false }), tails = s.many(new THREE.CylinderGeometry(0.014, 0.003, 1, 5).translate(0, -0.5, 0), MAX, 'hot', { cast: false, opacity: 0.5 }); tank.add(balls.mesh, tails.mesh);
  const flashes = Array.from({ length: 14 }, () => { const g = s.group(s.glow('orange', 0.9, { opacity: 0.8, add: false }), s.ball(0.055, 'orange', { glow: 0.5 }), s.ball(0.045, 'yellow', { glow: 0.5 })); g.visible = false; tank.add(g); g.k = 0; return g; }); let nf = 0;
  const hot = s.tone('hot'), cold = s.tone('cold'), mix = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion();
  let weight = 1, k = 1, data = [], T = 0, clock = 1, source = 0, watch = [null, null], burst = 0, alarm = 0, lastFlash = null; const e = () => p.rich / 100, SPEED = [4.6, 3.9, 3.2, 2.6, 2.1, 1.5];
  const aim = (n) => { const c = 2 * rand() - 1, a = 6.2832 * rand(), si = Math.sqrt(1 - c * c); n.d = [si * Math.cos(a), c, si * Math.sin(a)]; n.left = -Math.log(rand() + 1e-9) * FREE[n.g]; };
  const add = (x, y, z, d) => { const n = N.find((o) => !o.on); if (!n) return; Object.assign(n, { on: true, x, y, z, g: 0, age: 0 }); aim(n); if (d) { n.d = d; n.left = 1.2; } };
  const split = (x, y, z) => { const f = flashes[nf = (nf + 1) % 14], a = rand() * 6.3; f.position.set(x, y, z); f.k = 1; f.visible = true; f.dir = [Math.cos(a), rand.range(-0.6, 0.6), Math.sin(a)]; lastFlash = f; burst += weight; const m = 2 + (rand() < 0.43 ? 1 : 0); for (let i = 0; i < m; i++) add(x, y, z); };
  s.anchor('fuel', () => root.visible && [C[0] - 1.44, C[1] + 0.6, 0.95]); s.anchor('rod', () => root.visible && [C[0] + 1.08, C[1] + clamp(1.45 + 2.9 * (1 - p.rods / 100) - 0.4, 1.3, 2.4), 0.5]); s.anchor('fast', () => root.visible && watch[0]?.on && watch[0].g < 2 && [C[0] + watch[0].x, C[1] + watch[0].y, watch[0].z]); s.anchor('slow', () => root.visible && watch[1]?.on && [C[0] + watch[1].x, C[1] + watch[1].y, watch[1].z]); s.anchor('flash', () => root.visible && lastFlash && lastFlash.k > 0.02 && lastFlash);
  const power = () => N.reduce((m, n) => m + (n.on ? 1 : 0), 0) * weight;
  return {
    root,
    tune() { k = factor(e(), p.rods / 100, p.wet, s.low ? 2500 : 6000); wet.visible = p.wet; },
    start() { this.tune(); N.forEach((n) => { n.on = false; }); weight = 1; data = []; T = 0; alarm = 0; flashes.forEach((f) => { f.visible = false; f.k = 0; }); for (let i = 0; i < 70; i++) add(rand.range(-1.6, 1.6), rand.range(-1.1, 1.1), rand.range(-0.9, 0.9)); },
    fire() { add(-TX + 0.02, 0.2, 0.32, [0.97, -0.05, 0.12]); },
    chart(ctx, w, h, c) {
      const t0 = Math.max(0, T - 30), top = Math.max(60, ...data.filter((d) => d[0] >= t0).map((d) => d[1])) * 1.15, { my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: t0, xmax: t0 + 30, ymax: top, series: [{ data: data.filter((d) => d[0] >= t0), color: c.hot, width: 2.6 }] });
      label(ctx, 'neutrons in the tank', 54, 22, { color: c.hot, size: 12 }); label(ctx, 'time →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, fmt(top), 40, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, `k = ${fmt(k, 2)}: ${k > 1.02 ? 'grows' : k < 0.98 ? 'dies out' : 'stays steady'}`, w - 20, 24, { color: k > 1.02 ? c.bad : k < 0.98 ? c.cold : c.good, size: 14, align: 'right', weight: 700 });
    },
    update(dt) {
      T += dt; bank.position.y = 2.9 * (1 - p.rods / 100); const wetNow = p.wet, E = e(), rods = p.rods / 100; alarm = Math.max(0, alarm - dt);
      source += dt * (p.wet ? 7 : 0.6); if (source > 1 && power() < 55) { source = 0; add(rand.range(-1.6, 1.6), rand.range(-1, 1), rand.range(-0.8, 0.8)); } else if (source > 1) source = 0;
      for (const n of N) {
        if (!n.on) continue; n.age += dt; let go = SPEED[n.g] * dt; if (n.age > 14) n.on = false;
        while (go > 0 && n.on) {
          const d = Math.min(go, n.left); n.x += n.d[0] * d; n.y += n.d[1] * d; n.z += n.d[2] * d; go -= d; n.left -= d;
          if (Math.abs(n.x) > TX || Math.abs(n.y) > TY || Math.abs(n.z) > TZ) { if (rand() > 0.94) { n.on = false; break; } n.x = clamp(n.x, -TX, TX); n.y = clamp(n.y, -TY, TY); n.z = clamp(n.z, -TZ, TZ); aim(n); continue; }
          if (n.left > 1e-6) continue; const m = place(n.x, n.y, n.z, rods); if (rand() > dense(m, n.g, wetNow)) { n.left = -Math.log(rand() + 1e-9) * FREE[n.g]; continue; }
          const r = meet(m, n.g, E, rand); if (r === 'split') { n.on = false; split(n.x, n.y, n.z); } else if (r === 'lost') n.on = false; else { if (r === 'slow') n.g++; aim(n); }
        }
      }
      // Too many to draw: every second one stands for two.
      const live = N.filter((n) => n.on); if (live.length > MAX - 25) { live.forEach((n, i) => { if (i % 2) n.on = false; }); weight *= 2; } else if (weight > 1 && live.length < MAX * 0.2) weight /= 2;
      if (power() > 6000 && p.rods < 100 && !alarm) { alarm = 6; s.set('rods', 100); s.announce('The reaction runs too fast. The control rods fall in by themselves.'); }
      N.forEach((n, i) => { if (!n.on) { balls.hide(i); tails.hide(i); return; } balls.at(i, n.x, n.y, n.z, n.g >= SLOW ? 1.05 : 0.95); mix.copy(hot).lerp(cold, n.g / SLOW); balls.tint(i, mix); tails.tint(i, mix); tails.turn(i, n.x, n.y, n.z, [1, 0.08 + 0.4 * (1 - n.g / SLOW), 1], q.setFromUnitVectors(up, v.set(...n.d))); }); balls.done(); tails.done();
      if (!watch[0]?.on || watch[0].g > 1) watch[0] = N.find((n) => n.on && n.g === 0 && n.z > -0.3); if (!watch[1]?.on) watch[1] = N.find((n) => n.on && n.g >= SLOW && n.z > 0.1);
      for (const f of flashes) if (f.k > 0) { f.k -= dt * 1.5; const u = 1 - f.k; f.children[0].material.opacity = Math.max(0, f.k) * 0.85; f.children[0].scale.setScalar(0.35 + u * 0.75); f.children[1].position.set(f.dir[0] * u * 0.17, f.dir[1] * u * 0.17, f.dir[2] * u * 0.17); f.children[2].position.copy(f.children[1].position).negate(); if (f.k <= 0) f.visible = false; }
      if (!data.length || T - data[data.length - 1][0] > 0.15) { data.push([T, power()]); if (data.length > 420) data.shift(); }
      if ((clock += dt) < 0.2) return; clock = 0; s.read('a', `${fmt(p.rich, 1)} % uranium-235${p.rich < 0.8 ? ', as it comes from the mine' : ''}`); s.read('b', `k = ${fmt(k, 2)} new neutrons for each one`); s.read('c', `${fmt(power())} neutrons${weight > 1 ? `, each dot stands for ${weight}` : ''}`); s.read('d', alarm ? 'Too fast: the rods have dropped in' : !p.wet ? 'Without water neutrons stay fast and rarely split anything' : k > 1.02 ? 'More and more: push the rods in' : k < 0.98 ? 'Fewer and fewer: it dies out' : 'Steady: as many as before');
    },
  };
}

// ---------- 2. one nucleus ----------

function split(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), C = [0, 1.95, 0], A = 239, r = 0.135;
  // Balls packed around a point: sites of a close-packed lattice, sorted by distance.
  const pack = (n, seed) => { const g = s.rng(seed), list = []; for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) for (let z = -7; z <= 7; z++) if (!((x + y + z) & 1)) { const q = [(x + 0.31) * r * 1.36, (y + 0.17) * r * 1.36, (z + 0.23) * r * 1.36]; list.push([...q, Math.hypot(...q) + g() * 0.03]); } return list.sort((a, b) => a[3] - b[3]).slice(0, n).map(([x, y, z]) => [x + (g() - 0.5) * 0.04, y + (g() - 0.5) * 0.04, z + (g() - 0.5) * 0.04]); };
  const U = pack(236, 5).sort((a, b) => a[0] - b[0]), KR = pack(92, 6).sort((a, b) => a[0] - b[0]), BA = pack(141, 7).sort((a, b) => a[0] - b[0]), kind = U.map((_, i) => i); // left part becomes krypton, right part barium, three are left over
  for (let i = kind.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [kind[i], kind[j]] = [kind[j], kind[i]]; } const charged = kind.map((k) => k < 92), loose = [95, 96, 97], nuc = s.many('ball', A, 'white', { r, rough: 0.42 }); root.add(nuc.mesh);
  loose.forEach((i) => { charged[i] = false; }); let missing = 92 - charged.filter(Boolean).length; for (let i = 0; missing > 0 && i < 236; i++) if (!charged[i] && !loose.includes(i)) { charged[i] = true; missing -= 1; }
  const glow = s.glow('orange', 1, { opacity: 0, add: false }), gamma = [0, 1].map(() => { const a = s.arrow('violet', { r: 0.03 }); root.add(a); return a; }), push = [0, 1].map(() => { const a = s.arrow('hot', { r: 0.05 }); root.add(a); return a; }); root.add(glow);
  const tagL = s.label('', () => root.visible && where[0], { side: 'bottom' }), tagR = s.label('', () => root.visible && where[1], { side: 'bottom' }), where = [null, null];
  // For joining: two light nuclei and the hill of repulsion between them.
  const D = [[-0.1, 0.04, 0], [0.1, -0.04, 0]], Tr = [[-0.11, -0.06, 0.03], [0.11, -0.06, 0.03], [0, 0.12, -0.03]], He = [[-0.1, -0.07, 0.07], [0.1, -0.07, 0.07], [0, 0.1, 0.07], [0, 0, -0.1]], HX = (d) => C[0] + d * 0.62, HY = -0.02, KE = 0.0042, hill = s.rope(70, 'stone', { r: 0.035 }), floorLine = s.rope(1, 'muted', { r: 0.012, cast: false }), level = s.rope(1, 'hot', { r: 0.014, cast: false }), rider = s.ball(0.12, 'accent'); root.add(hill.bodies.mesh, hill.joints.mesh, floorLine.bodies.mesh, floorLine.joints.mesh, level.bodies.mesh, level.joints.mesh, rider);
  const V = (d) => (d < 0.62 ? -0.15 : 1440 / (d * 6.4)), y = (keV) => HY + 0.25 + keV * KE; // d in units of 6.4 fm; keV
  hill.set(Array.from({ length: 71 }, (_, i) => { const x = -4.4 + (8.8 * i) / 70, d = Math.abs(x) / 0.62; return [C[0] + x, y(V(Math.max(d, 0.0))), -0.75]; })); floorLine.set([[C[0] - 4.4, y(0), -0.75], [C[0] + 4.4, y(0), -0.75]]);
  s.label('hill of repulsion', () => root.visible && fus() && [C[0] + 0.62, y(300), -0.75], { side: 'right', plain: true }); const mine = s.label('', () => root.visible && fus() && [C[0] - 4.3, y(E) + 0.02, -0.75], { side: 'top', tone: 'hot' });
  const fus = () => p.which === 'fusion'; let T = -1, E = 40, ok = false, tries = 0, wins = 0, hot = 0, wait = 0, clock = 1, due = []; const gam = (e) => Math.exp(-34.383 / Math.sqrt(Math.max(0.2, e))), draw = () => { const kT = p.heat * KEV; return -kT * Math.log(rand() + 1e-9) - kT * Math.log(rand() + 1e-9) * Math.cos(rand() * 1.5708) ** 2; };
  s.anchor('nucleus', () => root.visible && (fus() ? where[0] && [where[0][0], where[0][1] + 0.55, 0.3] : [C[0] + 0.35, C[1] + 0.75, 0.5])); s.anchor('pieces', () => root.visible && where[1] && [where[1][0], where[1][1] + 1, 0.3]); s.anchor('hill', () => root.visible && fus() && [C[0] - 0.66, y(270), -0.7]);
  return {
    root,
    start() { T = -1; tries = wins = 0; wait = 0.8; due = []; for (const o of [hill, floorLine, level]) o.show(fus()); rider.visible = fus(); for (let i = 0; i < A; i++) nuc.hide(i); },
    fire() { T = 0; if (fus()) { ok = due.length > 0; E = ok ? due.shift() : draw(); } },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 240, ymax: 9.5, series: [{ data: BIND, color: c.accent, width: 2.6 }] }); label(ctx, 'how firmly each particle is held, MeV', 120, h * 0.55, { color: c.accent, size: 12 }); label(ctx, 'particles in the nucleus, 1 to 240 →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '9', 40, my(9) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'iron', mx(56), my(8.79) + 16, { color: c.muted, size: 11, align: 'center' });
      const u = fus() ? smooth((T - 1.55) / 0.8) * (ok ? 1 : 0) : smooth((T - 1.4) / 1.2), P = fus() ? [[2, 1.11, 4, 7.07], [3, 2.83, 4, 7.07]] : [[235, 7.59, 92, 8.51], [235, 7.59, 141, 8.33]]; for (const [a, b, d, e] of P) { ctx.strokeStyle = c.hot; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(mx(a), my(b)); ctx.lineTo(mx(d), my(e)); ctx.stroke(); ctx.setLineDash([]); dot(ctx, mx(a + (d - a) * u), my(b + (e - b) * u), c.hot); }
    },
    update(dt, t) {
      const red = s.tone(PROTON), grey = s.tone(NEUTRON); where[0] = where[1] = null; tagL.show(false); tagR.show(false); gamma.forEach((a) => { a.visible = false; }); push.forEach((a) => { a.visible = false; }); if (T >= 0) T += dt;
      if (!fus()) {
        // A slow neutron flies in; the nucleus swallows it, wobbles, gets a neck and breaks.
        if (T < 0 && (wait -= dt) < 0) { T = 0; } if (T > 10.5) { T = -1; wait = 1; }
        const hit = 0.9, w = T < 0 ? 0 : clamp((T - hit) / 0.9, 0, 1), sep = T < 0 ? 0 : smooth((T - 1.6) / 0.35), far = T > 1.7 ? (1 - Math.exp(-(T - 1.7) * 1.1)) * 1.75 : 0, wob = w * (1 - sep) * Math.sin((T - hit) * 11) * 0.16, neck = smooth(w) * (1 - sep);
        for (let i = 0; i < 236; i++) {
          const q = U[i], left = i < 95, sx = 1 + 0.42 * neck + wob, sy = 1 / Math.sqrt(sx) * (1 - 0.34 * neck * Math.exp(-((q[0] / 0.35) ** 2))), a = [q[0] * sx, q[1] * sy, q[2] * sy]; let b; const f = loose.indexOf(i);
          if (f >= 0) { const ang = 0.9 + f * 2.1, d = far * 1.5 + (T > 1.7 ? (T - 1.7) * 0.9 : 0); b = [Math.cos(ang) * d * 0.7, Math.sin(ang) * d, 0.3 + d * 0.25]; } else if (left) { const k = KR[Math.min(91, i > 97 ? i - 3 : i)]; b = [k[0] - 0.72 - far, k[1] + far * 0.1, k[2]]; } else { const k = BA[Math.min(140, i - 95)]; b = [k[0] + 0.6 + far * 0.75, k[1] - far * 0.08, k[2]]; }
          const j = 0.012 * Math.sin(t * 13 + i * 2.1) * (1 + w * 2.5); nuc.at(i, C[0] + a[0] * (1 - sep) + b[0] * sep + j, C[1] + a[1] * (1 - sep) + b[1] * sep - j, C[2] + a[2] * (1 - sep) + b[2] * sep); nuc.tint(i, charged[i] ? red : grey);
        }
        const inn = T >= 0 && T < hit; if (inn) { nuc.at(236, C[0] - 4.2 + (T / hit) * 3.3, C[1] + 0.12, 0.1).tint(236, 'cold'); } else nuc.hide(236); nuc.hide(237).hide(238);
        glow.material.opacity = T > 1.6 && T < 2.6 ? 0.75 * (2.6 - T) : 0; glow.scale.setScalar(2 + Math.max(0, T - 1.6) * 4); glow.position.set(...C); if (sep > 0.6) { where[0] = [C[0] - 0.72 - far, C[1] - 0.95 + far * 0.1, 0]; where[1] = [C[0] + 0.6 + far * 0.75, C[1] - 1.05 - far * 0.08, 0]; tagL.set('krypton-92').show(true); tagR.set('barium-141').show(true); } else if (T < hit) { where[0] = [C[0], C[1] - 1.15, 0]; tagL.set('uranium-235').show(true); }
        if (T > 1.75 && T < 3.6) gamma.forEach((a, i) => { const d = (T - 1.75) * 2.4, g = i ? 0.6 : 2.4; a.set([C[0] + Math.cos(g) * d, C[1] + Math.sin(g) * d, 0.5], [C[0] + Math.cos(g) * (d + 0.6), C[1] + Math.sin(g) * (d + 0.6), 0.5]); });
      } else {
        // Many pairs are tried out of sight, one at a time is shown. Each has a chance to slip through the hill (Gamow).
        if (p.heat !== hot) { hot = p.heat; tries = wins = 0; } const n = Math.round(dt * 500); tries += n; for (let i = 0; i < n; i++) { const e = draw(); if (rand() < gam(e)) { wins += 1; if (due.length < 2) due.push(e); } }
        if (T < 0 && (wait -= dt) < 0) this.fire(); if (T > (ok ? 5 : 3.1)) { T = -1; wait = 0.25; }
        const near = Math.max(1.55, 1440 / 6.4 / Math.max(4, E)), u = clamp(T / 1.5, 0, 2), back = T > 1.5 && !ok ? T - 1.5 : 0, d0 = 6.6, dn = Math.min(near, 5.2), x = T < 0 ? d0 : T < 1.5 ? dn + (d0 - dn) * (1 - Math.sin((u * Math.PI) / 2)) : ok ? dn * Math.max(0, 1 - (T - 1.5) * 7) : dn + (d0 - dn) * (1 - Math.cos(clamp(back / 1.6, 0, 1) * 1.5708)), join = ok && T > 1.68, L = C[0] - x * 0.31, R = C[0] + x * 0.31, h = C[1] + 0.55;
        for (let i = 0; i < A; i++) nuc.hide(i); const put = (i, X, q, c) => nuc.at(i, X + q[0] * 1.8 + 0.012 * Math.sin(t * 15 + i), h + q[1] * 1.8, q[2] * 1.8, 1.8).tint(i, c);
        if (!join) { D.forEach((q, i) => put(i, L, q, i ? grey : red)); Tr.forEach((q, i) => put(2 + i, R, q, i ? grey : red)); where[0] = [L, h - 0.5, 0]; where[1] = [R, h - 0.5, 0]; if (x > 1.6) { tagL.set('deuterium').show(true); tagR.set('tritium').show(true); } const f = clamp(4 / (x * x), 0.05, 1.5); push[0].set([L - 0.5, h, 0], [L - 0.5 - f, h, 0]); push[1].set([R + 0.5, h, 0], [R + 0.5 + f, h, 0]); }
        else { const o = T - 1.68; He.forEach((q, i) => put(i, C[0] - o * 0.35, q, i < 2 ? red : grey)); nuc.at(4, C[0] + 0.3 + o * 1.5, h + o * 0.35, 0.1, 1.8).tint(4, 'cold'); where[0] = [C[0] - o * 0.35, h - 0.55, 0]; where[1] = [C[0] + 0.3 + o * 1.5, h + o * 0.35 + 0.75, 0]; tagL.set('helium').show(true); tagR.set('fast neutron').show(true); }
        glow.material.opacity = join ? Math.max(0, 0.85 - (T - 1.68) * 0.8) : 0; glow.position.set(C[0], h, 0); glow.scale.setScalar(1.2 + Math.max(0, T - 1.68) * 3); level.set([[C[0] - 4.4, y(E), -0.75], [C[0] + 4.4, y(E), -0.75]]); mine.set(`energy of this pair: ${fmt(E)} keV`); rider.position.set(HX(x), y(Math.min(E, V(Math.max(0.62, x)))) + 0.14, -0.75); if (join) rider.position.set(C[0], y(-0.15) + 0.14, -0.75);
      }
      nuc.done(); if ((clock += dt) < 0.15) return; clock = 0;
      if (!fus()) { s.read('a', 'n + uranium-235 → barium-141 + krypton-92 + 3 n'); s.read('b', 'About 200 MeV from one nucleus'); s.read('c', 'Burning one carbon atom gives 0.000 004 MeV'); s.read('d', T > 1.7 ? 'The pieces are held more firmly: the difference is set free' : 'A slow neutron is enough'); } else { s.read('a', 'Deuterium + tritium → helium-4 + neutron, 17.6 MeV'); s.read('b', `${fmt(p.heat)} million °C: ${fmt(p.heat * KEV * 1.5)} keV on average, the hill is about 360 keV high`); s.read('c', `${wins} of ${fmt(tries)} pairs joined`); s.read('d', p.heat < 40 ? 'They bounce off each other' : 'A few slip through the hill without climbing it'); }
    },
  };
}

// ---------- 3. a power plant, cut open ---------- (1 unit = about 15 m)

function plant(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), hot = '#d2552d', warm = '#e2925a', cool = '#3f7fb4';
  root.add(s.box(10.4, 0.16, 4.6, 'grass', { at: [0, -0.05, 0], r: 0.04 }), s.box(5.6, 0.03, 2.9, 'concrete', { at: [-0.6, 0.04, 0.25], r: 0 }));
  // Containment: thick concrete, open to the front.
  const DX = -2.9, open = { arc: Math.PI * 1.2, from: Math.PI * 0.4 }; root.add(s.lathe([[1.42, 0.04], [1.42, 1.75], [1.32, 2.25], [1.02, 2.7], [0.55, 2.98], [0.001, 3.08], [0.001, 2.94], [0.5, 2.85], [0.93, 2.6], [1.2, 2.2], [1.29, 1.75], [1.29, 0.04]], 'concrete', { ...open, at: [DX, 0, 0], seg: 64 }), s.cyl(1.42, 0.08, 'concrete', { at: [DX, 0.07, 0], seg: 64 }));
  // Reactor vessel with core and rods.
  const RX0 = DX - 0.5, RY = 0.98; root.add(s.lathe([[0.001, -0.72], [0.2, -0.68], [0.33, -0.5], [0.36, -0.25], [0.36, 0.3], [0.4, 0.33], [0.4, 0.4], [0.34, 0.44], [0.22, 0.6], [0.001, 0.66], [0.001, 0.6], [0.2, 0.54], [0.3, 0.38], [0.3, -0.25], [0.27, -0.46], [0.001, -0.64]], 'steel', { ...open, at: [RX0, RY, 0], seg: 56 }), s.cyl(0.3, 0.1, 'iron', { at: [RX0, 0.2, 0] }), s.cyl(0.29, 0.98, 'water', { at: [RX0, RY - 0.12, 0], opacity: 0.35, cast: false }));
  const core = []; for (let i = 0; i < 19; i++) { const a = i < 1 ? 0 : i < 7 ? (i - 1) * 1.047 : (i - 7) * 0.5236, r = i < 1 ? 0 : i < 7 ? 0.105 : 0.205; const c = s.cyl(0.036, 0.6, 'orange', { at: [RX0 + Math.cos(a) * r, RY - 0.2, Math.sin(a) * r], seg: 12, glow: 0.6, cast: false }); core.push(c); root.add(c); } const ember = core[0].material.clone(); core.forEach((c) => { c.material = ember; }); const bank = s.group(...[0, 1, 2, 3, 4].map((i) => s.cyl(0.02, 0.72, 'black', { at: [RX0 + Math.cos(i * 1.257) * 0.155, 0, Math.sin(i * 1.257) * 0.155], seg: 10 }))); root.add(bank); const halo = s.glow('orange', 1.3, { opacity: 0.4, add: false }); halo.position.set(RX0, RY - 0.18, 0.1); root.add(halo);
  // Steam generator, pressure vessel, pump.
  const SX = DX + 0.48; root.add(s.lathe([[0.001, -0.95], [0.2, -0.9], [0.27, -0.7], [0.27, 0.25], [0.36, 0.42], [0.36, 0.85], [0.24, 1.02], [0.001, 1.08], [0.001, 1.02], [0.2, 0.96], [0.3, 0.82], [0.3, 0.44], [0.215, 0.27], [0.215, -0.7], [0.001, -0.88]], 'steel', { ...open, at: [SX, 1.2, 0], seg: 48 }), s.cyl(0.21, 1.1, 'water', { at: [SX, 0.95, 0], opacity: 0.3, cast: false })); for (let i = 0; i < 4; i++) root.add(s.tube([[SX - 0.13 + i * 0.022, 0.42, 0.05], [SX - 0.13 + i * 0.022, 1.25, 0.05], [SX, 1.42 - i * 0.03, 0.05], [SX + 0.13 - i * 0.022, 1.25, 0.05], [SX + 0.13 - i * 0.022, 0.42, 0.05]], 0.011, 'copper', { cast: false }));
  root.add(s.capsule(0.14, 0.42, 'zinc', { at: [DX - 0.1, 1.95, -0.65] }), s.cyl(0.13, 0.28, 'physics', { at: [DX - 0.02, 0.35, 0.42] }), s.cyl(0.1, 0.3, 'iron', { at: [DX - 0.02, 0.62, 0.42] }));
  // Pipes are drawn see-through; small balls show which way the water and the steam go.
  const pipe = (pts, r, name) => { const m = s.tube(pts, r, name, { opacity: 0.42, cast: false, tension: 0.15, seg: pts.length * 9 }); root.add(m); return new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.15); };
  const TXp = 0.15, loops = [
    { c: pipe([[RX0 + 0.3, RY + 0.12, 0.04], [RX0 + 0.55, RY + 0.14, 0.12], [SX - 0.42, 0.52, 0.12], [SX - 0.14, 0.34, 0.06]], 0.062, hot), n: 9, name: 'hot', v: 0.32 }, { c: pipe([[SX + 0.12, 0.34, 0.08], [SX + 0.05, 0.22, 0.4], [DX - 0.02, 0.26, 0.5], [RX0 + 0.5, 0.75, 0.36], [RX0 + 0.3, RY - 0.05, 0.12]], 0.062, warm), n: 10, name: 'orange', v: 0.3 },
    { c: pipe([[SX, 2.24, 0], [SX + 0.1, 2.44, 0.05], [DX + 1.5, 2.44, 0.1], [DX + 1.9, 1.75, 0.2], [TXp - 0.62, 1.42, 0.2], [TXp - 0.1, 1.18, 0.15]], 0.07, 'white'), n: 18, name: 'white', v: 0.3, steam: true }, { c: pipe([[TXp + 0.6, 0.28, 0.15], [TXp - 0.4, 0.2, 0.75], [DX + 1.7, 0.2, 0.75], [DX + 1.25, 0.5, 0.35], [SX + 0.27, 0.62, 0.1]], 0.05, cool), n: 13, name: 'cold', v: 0.24 },
    { c: pipe([[TXp + 0.95, 0.5, 0.3], [TXp + 1.6, 0.16, 0.95], [2.9, 0.16, 0.85], [3.35, 0.4, -0.3], [3.45, 0.75, -0.75]], 0.055, warm), n: 12, name: 'orange', v: 0.22 }, { c: pipe([[3.35, 0.16, 0.1], [2.6, 0.12, 1.25], [TXp + 1.3, 0.12, 1.25], [TXp + 0.75, 0.3, 0.4]], 0.055, cool), n: 11, name: 'cold', v: 0.22 }];
  const flow = s.many('ball', 90, 'white', { r: 0.037, seg: 2, cast: false }); root.add(flow.mesh); { let i = 0; for (const L of loops) { L.i0 = i; for (let k = 0; k < L.n; k++) flow.tint(i++, L.name); } flow.show(i); }
  // Turbine hall: rotor with rows of blades in a half-open casing, generator, condenser under it.
  const TY0 = 1.05, hall = s.group(); root.add(hall); hall.add(s.box(3, 0.08, 1.35, 'concrete', { at: [TXp + 0.95, 0.62, 0.15] }), s.box(3.1, 0.06, 0.06, 'steel', { at: [TXp + 0.95, 1.95, -0.52] })); for (const x of [-0.5, 1, 2.4]) hall.add(s.box(0.06, 1.35, 0.06, 'steel', { at: [TXp + x, 1.3, -0.52] })); hall.add(s.box(3, 1.3, 0.02, 'glass', { at: [TXp + 0.95, 1.3, -0.56], opacity: 0.22, cast: false }));
  const rotor = s.group(s.cyl(0.05, 2.7, 'steel', { rot: [0, 0, Math.PI / 2], at: [1.05, 0, 0] })), blade = new THREE.BoxGeometry(0.025, 1, 0.05).translate(0, 0.5, 0), rows = [[0, 0.17], [0.13, 0.21], [0.26, 0.25], [0.39, 0.29], [0.56, 0.25], [0.68, 0.32], [0.8, 0.39]]; let nb = 0; const blades = s.many(blade, rows.length * 18, 'zinc', { cast: false }), q = new THREE.Quaternion(), tw = new THREE.Quaternion(); rows.forEach(([x, R]) => { rotor.add(s.cyl(R * 0.45, 0.06, 'steel', { rot: [0, 0, Math.PI / 2], at: [x, 0, 0], seg: 24 })); for (let i = 0; i < 18; i++) { q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), (i / 18) * 6.283).multiply(tw.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.6)); blades.turn(nb++, x, 0, 0, [1, R, 1], q); } }); blades.done(); rotor.add(blades.mesh); rotor.position.set(TXp - 0.1, TY0, 0.15); hall.add(rotor);
  hall.add(s.loft([{ at: [TXp - 0.25, TY0, 0.15], r: [0.2, 0.2] }, { at: [TXp + 0.35, TY0, 0.15], r: [0.34, 0.34] }, { at: [TXp + 0.75, TY0, 0.15], r: [0.45, 0.45] }, { at: [TXp + 0.85, TY0, 0.15], r: [0.45, 0.45] }], 'accent', { opacity: 0.22, closed: [false, false], cast: false }), s.box(1.15, 0.14, 0.9, 'physics', { at: [TXp + 0.3, TY0 - 0.36, 0.15] }));
  const GX = TXp + 1.62; hall.add(s.cyl(0.36, 0.95, 'physics', { rot: [0, 0, Math.PI / 2], at: [GX, TY0, 0.15], open: true, arc: Math.PI * 1.35, side: 'double' }), s.box(0.9, 0.2, 0.6, 'iron', { at: [GX, TY0 - 0.36, 0.15] })); for (let i = 0; i < 7; i++) hall.add(s.ring(0.29, 0.035, 'copper', { at: [GX - 0.36 + i * 0.12, TY0, 0.15], rot: [0, Math.PI / 2, 0], arc: Math.PI * 1.6, seg: 40 })); const magnet = s.group(s.box(0.8, 0.3, 0.16, 'red', { at: [0, 0.07, 0] }), s.box(0.8, 0.16, 0.16, 'blue', { at: [0, -0.12, 0] })); magnet.position.set(GX, TY0, 0.15); hall.add(magnet);
  hall.add(s.box(1.25, 0.5, 1, 'zinc', { at: [TXp + 0.55, 0.32, 0.15], opacity: 0.6, r: 0 })); for (let i = 0; i < 6; i++) hall.add(s.cyl(0.02, 1.2, cool, { rot: [0, 0, Math.PI / 2], at: [TXp + 0.55, 0.22 + (i % 3) * 0.1, 0.3 + Math.floor(i / 3) * 0.2], seg: 8, cast: false }));
  // Cooling tower and the line to the towns.
  const CX = 3.6, CZ = -0.95; root.add(s.lathe([[1, 0.3], [0.84, 0.9], [0.68, 1.6], [0.62, 2.1], [0.66, 2.6], [0.72, 2.85], [0.69, 2.85], [0.63, 2.6], [0.59, 2.1], [0.65, 1.6], [0.81, 0.9], [0.97, 0.3]], 'concrete', { at: [CX, 0, CZ], seg: 72 })); for (let i = 0; i < 22; i++) root.add(s.cyl(0.02, 0.34, 'concrete', { at: [CX + Math.cos(i * 0.2856) * 1.0, 0.18, CZ + Math.sin(i * 0.2856) * 1.0], rot: [Math.sin(i * 0.2856) * 0.3, 0, -Math.cos(i * 0.2856) * 0.3], seg: 8 }));
  const plume = [0, 1, 2, 3, 4].map((i) => { const c = cloud(s, { size: 1.3, seed: i + 2 }); root.add(c); return c; }); for (const [x, z, h] of [[-4.75, 1.6, 0.8], [-4.4, -1.8, 0.95], [1.3, -1.9, 0.8], [2.3, -2, 0.7], [4.7, 1.7, 0.75]]) { const w = tree(s, { h, seed: x * 3 }); w.position.set(x, 0.03, z); root.add(w); }
  const mast = s.group(); for (const k of [-1, 1]) mast.add(s.tube([[k * 0.22, 0, 0], [k * 0.07, 0.95, 0], [k * 0.05, 1.7, 0]], 0.018, 'steel')); for (const [y, w] of [[1.1, 0.5], [1.4, 0.4]]) mast.add(s.box(w * 2, 0.025, 0.025, 'steel', { at: [0, y, 0] })); for (let i = 0; i < 5; i++) mast.add(s.tube([[(i % 2 ? 1 : -1) * (0.2 - i * 0.03), i * 0.2, 0], [(i % 2 ? -1 : 1) * (0.17 - i * 0.03), (i + 1) * 0.2, 0]], 0.01, 'steel')); mast.position.set(2.75, 0.03, 1.55); mast.rotation.y = 0.5; root.add(mast); const wire = s.tube([[GX + 0.4, TY0 + 0.1, 0.2], [GX + 0.75, 1.55, 0.9], [2.45, 1.44, 1.7]], 0.012, 'black'), wire2 = s.tube([[3.0, 1.44, 1.42], [4, 1.15, 1.8], [5.1, 1.3, 2.2]], 0.012, 'black'); root.add(wire, wire2);
  s.label('reactor', () => root.visible && [RX0, 1.75, 0.2], { side: 'top', plain: true }); s.label('steam', () => root.visible && [DX + 1.6, 2.5, 0.1], { side: 'top', plain: true }); s.label('turbine', () => root.visible && [TXp + 0.2, 1.62, 0.2], { side: 'top', plain: true }); s.label('generator', () => root.visible && [GX, 1.5, 0.2], { side: 'top', plain: true }); s.label('cooling tower', () => root.visible && [CX, 1.45, CZ + 0.72], { side: 'center', plain: true });
  let power = 1, off = -1, clock = 1, spin = 0, data = [], T = 0; const goal = () => clamp((100 - p.rods) / 42, 0, 1), rest = (sec) => 0.0622 * ((sec + 1) ** -0.2 - (sec + 3e7) ** -0.2); // Way and Wigner: heat from the decay of the pieces
  s.anchor('vessel', () => root.visible && [RX0 - 0.1, RY - 0.2, 0.25]); s.anchor('dome', () => root.visible && [DX - 1.15, 2.1, 0.5]); s.anchor('steam', () => root.visible && [DX + 1.75, 2.1, 0.2]); s.anchor('turbine', () => root.visible && [TXp + 0.3, TY0 + 0.2, 0.55]); s.anchor('gen', () => root.visible && [GX, TY0 + 0.2, 0.45]); s.anchor('cooling', () => root.visible && [CX + 0.2, 3.35, CZ]); s.anchor('waste', () => root.visible && [RX0 + 0.1, RY - 0.25, 0.26]);
  return {
    root,
    start() { off = p.rods > 97 ? 0 : -1; power = goal(); data = []; T = 0; },
    scram() { off = 0; },
    chart(ctx, w, h, c) {
      if (off >= 0) { // after the shutdown: heat from the waste, on a clock that runs faster and faster
        const X = (sec) => Math.log10(sec + 1) / 7, { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 1, ymax: 7, series: [{ data: Array.from({ length: 80 }, (_, i) => { const sec = 10 ** ((i / 79) * 7) - 1; return [i / 79, rest(sec) * 100]; }), color: c.hot, width: 2.6 }] }); label(ctx, 'heat after the shutdown, % of full power', 54, 22, { color: c.hot, size: 12 }); for (const [sec, n] of [[60, 'minute'], [3600, 'hour'], [86400, 'day'], [2.6e6, 'month']]) label(ctx, n, mx(X(sec)), h - 8, { color: c.muted, size: 11, align: 'center' }); dot(ctx, mx(X(off)), my(rest(off) * 100), c.hot); label(ctx, '7', 40, 20, { color: c.muted, size: 11, align: 'right' }); return;
      }
      const P = power * 3000, rows = [['heat from the reactor', P, c.hot], ['electricity', P * 0.33, c.good], ['heat to the air and river', P * 0.67, c.cold]], H = (h - 20) / 3; rows.forEach(([n, v, col], i) => { const y = 10 + i * H; label(ctx, n, 168, y + H * 0.58, { color: c.muted, size: 12, align: 'right' }); ctx.fillStyle = c.rule; ctx.fillRect(178, y + 4, w - 280, H - 16); ctx.fillStyle = col; ctx.fillRect(178, y + 4, ((w - 280) * v) / 3000, H - 16); label(ctx, `${fmt(v / 10) * 10} MW`, w - 92, y + H * 0.58, { color: c.ink, size: 12 }); });
    },
    update(dt, t) {
      T += dt; if (p.rods > 97 && off < 0) off = 0; if (p.rods < 95) off = -1; if (off >= 0) off += dt * Math.max(2, off * 0.75); const want = off >= 0 ? rest(off) : goal(); power += (want - power) * Math.min(1, dt * (off >= 0 ? 3 : 0.9));
      bank.position.y = RY - 0.2 + 0.68 * (1 - p.rods / 100); const run = off >= 0 ? Math.max(0, power - 0.03) : power; spin += dt * (0.6 + 11 * run) * (run > 0.01 ? 1 : 0); rotor.rotation.x = spin; magnet.rotation.x = spin; ember.emissiveIntensity = 0.1 + 0.95 * Math.sqrt(power); ember.color.copy(s.tone('#5b4a42')).lerp(s.tone('orange'), Math.sqrt(power)); halo.material.opacity = 0.55 * Math.sqrt(power) * (0.9 + 0.1 * Math.sin(t * 5));
      for (const [k, L] of loops.entries()) for (let i = 0; i < L.n; i++) { const pace = k < 2 ? 0.35 + 0.65 * power : k > 3 ? 0.3 + 0.7 * power : run; L.u = (L.u ?? 0) + (i ? 0 : dt * L.v * pace); const u = (i / L.n + L.u) % 1, a = L.c.getPoint(u), big = L.steam ? 0.9 + 0.5 * Math.sin(i * 7) : 1; flow.at(L.i0 + i, a.x, a.y + (L.steam ? 0.02 * Math.sin(t * 6 + i) : 0), a.z, k > 1 && k < 4 && run < 0.02 ? 0 : big); } flow.done();
      plume.forEach((c, i) => { const f = (t * 0.09 + i / 5) % 1, a = clamp(run * 1.4, 0, 1); c.visible = a > 0.04; c.position.set(CX + f * 0.7, 2.75 + f * 1.35, CZ); c.scale.setScalar((0.45 + f * 0.75) * a * Math.min(1, (1 - f) * 4)); });
      if ((clock += dt) < 0.15) return; clock = 0; const P = power * 3000; s.read('a', `${fmt(P)} MW of heat, ${fmt(run * 1000)} MW of electricity`); s.read('b', off >= 0 ? `Shut down for ${off < 90 ? `${fmt(off)} seconds` : off < 5400 ? `${fmt(off / 60)} minutes` : off < 130000 ? `${fmt(off / 3600)} hours` : `${fmt(off / 86400)} days`}` : `Rods ${fmt(p.rods)} % in`); s.read('c', off >= 0 ? `Heat from waste: still ${fmt(power * 100, 1)} % of full power` : `${fmt((P * 1e6 * 86400) / 7.9e13, 1)} kg of uranium-235 a day, or ${fmt((P * 1e6 * 86400) / 2.9e10)} tonnes of coal`); s.read('d', off >= 0 ? 'Cooling must go on, for days and weeks' : run > 0.01 ? `Enough for about ${fmt(run * 2.5, 1)} million homes` : 'No steam, no electricity');
    },
  };
}

// ---------- 4. a tokamak ---------- (1 unit = 2.6 m)

function tokamak(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(77), C = [0, 1.75, 0], R = 2.3, A = 0.78, SPAN = Math.PI * 1.42, FROM = Math.PI * 0.42, tor = s.group(); tor.position.set(...C); root.add(tor);
  // The cross-section of plasma and wall: a D, taller than wide. a: how far out, th: around the section.
  const sec = (a, th) => [R + a * Math.cos(th + 0.36 * Math.sin(th)), 1.62 * a * Math.sin(th)], ring = (a, from = 0, to = 1, n = 48) => Array.from({ length: n + 1 }, (_, i) => sec(a, (from + ((to - from) * i) / n) * Math.PI * 2));
  const shell = (a, name, opt) => s.lathe(ring(a), name, { arc: SPAN, from: FROM, seg: 90, ...opt }); tor.add(shell(A * 1.28, 'steel', { rough: 0.3, side: 'double' }), shell(A * 1.16, '#7a6a5c', { rough: 0.55, tex: false }));
  for (const k of [0, 1]) { const a = FROM + k * SPAN, outer = ring(A * 1.28), inner = ring(A * 1.16), shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x, y))); shape.holes.push(new THREE.Path(inner.map(([x, y]) => new THREE.Vector2(x, y)))); const cap = s.mesh(new THREE.ShapeGeometry(shape), 'zinc', { side: 'double', rough: 0.4 }); cap.rotation.y = a - Math.PI / 2; tor.add(cap); }
  const gas = [0.98, 0.72, 0.42].map((k, i) => { const m = shell(A * k, ['#e0709a', '#f09ab8', '#ffe3ea'][i], { opacity: [0.2, 0.22, 0.4][i], cast: false, glow: 0.7, tex: false }); m.material = m.material.clone(); m.renderOrder = 3 - i; tor.add(m); return m; }), faces = [0, 1].map((k) => { const g = s.group(...[0.98, 0.72, 0.42].map((a, i) => { const m = s.mesh(new THREE.ShapeGeometry(new THREE.Shape(ring(A * a).map(([x, y]) => new THREE.Vector2(x, y)))), ['#e0709a', '#f6adc6', '#fff1f4'][i], { side: 'double', plain: true, opacity: 0.6, cast: false }); m.position.z = i * 0.004; return m; })); g.rotation.y = FROM + k * SPAN - Math.PI / 2; tor.add(g); return g; });
  // Field coils: thick D-shaped rings of copper in steel, all around; the central column; the foot.
  const coilPts = Array.from({ length: 30 }, (_, i) => { const [x, y] = sec(A * 1.62, (i / 30) * Math.PI * 2); return [x + 0.05, y, 0]; }), M = 12, step = SPAN / M; for (let i = 0; i < M; i++) { const g = s.group(s.tube(coilPts, 0.12, 'copper', { closed: true, seg: 90 })); for (const j of [2, 9, 15, 21, 27]) { const [x, y] = coilPts[j]; g.add(s.box(0.32, 0.32, 0.3, 'steel', { at: [x, y, 0], rot: [0, 0, Math.atan2(y, x - R)], r: 0.04 })); } g.rotation.y = FROM + (i + 0.5) * step - Math.PI / 2; tor.add(g); }
  tor.add(s.cyl(0.62, 3.5, 'copper', { seg: 48 }), s.cyl(0.7, 0.16, 'steel', { at: [0, 1.8, 0] }), s.cyl(0.7, 0.16, 'steel', { at: [0, -1.68, 0] })); for (let i = 0; i < 9; i++) tor.add(s.ring(0.635, 0.03, '#8a5637', { at: [0, -1.4 + i * 0.35, 0], rot: [Math.PI / 2, 0, 0], cast: false })); root.add(s.cyl(3.9, 0.14, 'concrete', { at: [0, -0.05, 0], seg: 80 })); for (let i = 0; i < 8; i++) { const a = FROM + ((i + 0.5) / 8) * SPAN; root.add(s.box(0.2, 0.36, 0.2, 'steel', { at: [Math.sin(a) * R, 0.17, Math.cos(a) * R] })); }
  const guy = person(s, { h: 0.66, shirt: 'orange' }); guy.position.set(2.35, 0.02, 2.2); guy.rotation.y = -2.2; root.add(guy);
  // Hot nuclei circle along the twisted field; without the field they fly straight into the wall.
  const N = s.low ? 90 : 220, bits = s.many('ball', N, 'white', { r: 0.028, seg: 1, cast: false, plain: true }); tor.add(bits.mesh); const P = Array.from({ length: N }, (_, i) => ({ a: Math.sqrt(rand()) * 0.95, th: rand() * 6.283, ph: rand() * SPAN, t: i % 2, w: rand.range(0.75, 1.25), off: 0 })), flashes = Array.from({ length: 10 }, () => { const g = s.glow('yellow', 0.4, { opacity: 0, add: false }); g.k = 0; tor.add(g); return g; }), rays = s.many('ball', 40, 'cold', { r: 0.035, seg: 1, cast: false }); tor.add(rays.mesh); const Y = Array.from({ length: 40 }, () => ({ k: 0, at: new THREE.Vector3(), v: new THREE.Vector3() }));
  const field = [0, 1, 2].map((k) => { const pts = Array.from({ length: 70 }, (_, i) => { const u = i / 69, ph = FROM + 0.02 + u * (SPAN - 0.04), [x, y] = sec(A * 1.02, k * 2.1 + u * SPAN / 2.6); return [Math.sin(ph) * x, y, Math.cos(ph) * x]; }), m = s.tube(pts, 0.012, 'physics', { cast: false, seg: 200 }); tor.add(m); return m; });
  const v = new THREE.Vector3(), at = (o, out) => { const [x, y] = sec(A * (o.a + o.off), o.th), ph = FROM + 0.03 + o.ph * 0.98; return out.set(Math.sin(ph) * x, y, Math.cos(ph) * x); }; let T = 20, clock = 1, acc = 0, nf = 0, cold = 0;
  s.anchor('plasma', () => root.visible && [C[0] + Math.sin(FROM) * R, C[1] + 0.15, Math.cos(FROM) * R + 0.1]); s.anchor('magnet', () => root.visible && tor.localToWorld(v.set(Math.sin(FROM + step * 0.5) * (R + 1.35), 0.3, Math.cos(FROM + step * 0.5) * (R + 1.35)))); s.anchor('worker', () => root.visible && [2.35, 0.75, 2.2]);
  return {
    root,
    start() { T = p.magnets ? Math.min(p.heat, 60) : 5; },
    chart(ctx, w, h, c) {
      const line = (k) => Array.from({ length: 60 }, (_, i) => { const mk = 5 + i * 5; return [mk, Math.min(900, plasma(mk, p.hold, 1)[k])]; }), { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 300, ymax: 800, series: [{ data: line('lose').filter((d) => d[1] < 800), color: c.cold, width: 2.4 }, { data: line('fus').filter((d) => d[1] < 800), color: c.hot, width: 2.8 }] });
      label(ctx, 'power from fusion, megawatts', 54, 22, { color: c.hot, size: 12 }); label(ctx, 'power that leaks away', 54, 38, { color: c.cold, size: 12 }); label(ctx, 'temperature, up to 300 million °C →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '800', 40, 20, { color: c.muted, size: 11, align: 'right' }); const q = plasma(T, p.hold, 1); dot(ctx, mx(T), my(Math.min(800, q.fus)), c.hot); dot(ctx, mx(T), my(Math.min(800, q.lose)), c.cold);
    },
    update(dt, t) {
      cold = clamp(cold + (p.magnets ? -dt * 0.8 : dt * 1.5), 0, 1); const goal = p.magnets ? p.heat : 3; T += (goal - T) * Math.min(1, dt * (p.magnets ? 0.9 : 2.5)); const q = plasma(T, p.hold, 1), bright = clamp(0.25 + T / 160, 0.25, 1.25) * (1 - cold * 0.85);
      gas.forEach((m, i) => { m.material.opacity = [0.2, 0.22, 0.4][i] * bright * (1 + 0.06 * Math.sin(t * 9 + i)); m.material.emissiveIntensity = 0.4 + 0.6 * bright; }); faces.forEach((g) => g.children.forEach((m, i) => { m.material.opacity = [0.35, 0.45, 0.75][i] * Math.min(1, bright); })); field.forEach((m) => { m.visible = p.magnets; });
      const pace = 0.25 + Math.sqrt(T) * 0.05; P.forEach((o, i) => { o.ph += dt * pace * o.w; if (o.ph > SPAN) { o.ph -= SPAN; o.off = 0; } o.th += (dt * pace * o.w) / 2.6; if (!p.magnets) o.off = Math.min(1.12 - o.a, o.off + dt * pace * 0.9); else o.off = Math.max(0, o.off - dt * 0.8); at(o, v); bits.at(i, v.x, v.y, v.z, 0.8 + 0.4 * bright); bits.tint(i, o.t ? '#ffd2df' : '#cfe0ff'); }); bits.done();
      acc += dt * clamp(q.fus / 60, 0, 9) * (1 - cold); if (acc > 1) { acc -= 1; const o = P[Math.floor(rand() * N)], f = flashes[nf = (nf + 1) % 10]; at(o, f.position); f.k = 1; const y = Y.find((r) => r.k <= 0); if (y) { y.at.copy(f.position); y.v.set(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(2.6); y.k = 1; } }
      flashes.forEach((f) => { f.k = Math.max(0, f.k - dt * 1.8); f.material.opacity = f.k * 0.9; f.scale.setScalar(0.25 + (1 - f.k) * 0.5); }); Y.forEach((y, i) => { if (y.k > 0) { y.k -= dt * 0.8; y.at.addScaledVector(y.v, dt); rays.at(i, y.at.x, y.at.y, y.at.z, 1); } else rays.hide(i); }); rays.done();
      if ((clock += dt) < 0.15) return; clock = 0; const Q = q.feed < 1 ? Infinity : q.fus / q.feed; s.read('a', `${fmt(T)} million °C${T > 30 ? `, ${fmt(T / 15)} times as hot as the centre of the Sun` : ''}`); s.read('b', `Gives ${fmt(q.fus)} MW; ${fmt(q.lose)} MW leak out`); s.read('c', p.magnets ? `${fmt(q.feed)} MW from outside` : 'No field: the plasma touches the wall'); s.read('d', !p.magnets ? 'It cools in an instant, and fusion stops' : Q === Infinity ? 'It keeps itself hot: ignition' : `Gives ${fmt(Q, Q < 1 ? 2 : 1)} times what is put in${Q >= 10 ? ': enough for a power plant' : ''}`);
    },
  };
}
