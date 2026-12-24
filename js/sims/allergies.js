// A false alarm of the immune system: pollen in the nose, one mast cell seen close up with its IgE antennae, and a peanut
// that sends the whole body into anaphylaxis.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, chair, table, tree, flower, cup } from '../sim/props.js';

const TAU = Math.PI * 2, smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

// Nose: minutes run 160 times faster. A grass pollen grain is 30 µm across; we breathe about 7 litres of air a minute.
const FAST = 160, AIR = 7, CATCH = 0.6, CELLS = 40; // litres a minute, share that sticks in the nose (chosen), mast cells drawn
const RISE = 1.2, FALL = 9, REFILL = 25, LATE = 230, LATE_W = 150; // minutes: histamine rises, fades; the late swelling peaks after about four hours
const BLOCK = 0.8; // share of the histamine docks that an antihistamine keeps shut (chosen; the tablets work on most but not all symptoms)
// Peanut: a mild reaction from about 1 mg of peanut protein; a whole peanut holds about 250 mg. Blood pressure in the model.
const BP0 = 118, SHOCK = 70, HALF = 60, PEN = 0.3; // mmHg, mmHg that the worst reaction takes away, mg for half of it (chosen), mg of adrenaline

export default {
  id: 'allergies',
  label: 'A person in a meadow of flowering grass, with a magnifier that shows the lining of the nose and its alarm cells',
  mood: 'sky',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.6, 12.4], at: [0.4, 2.3, 0] },
    nose: { from: [-1.5, 3.3, 7.0], at: [-2.3, 2.5, 0.3] },
    lining: { from: [2.9, 2.9, 6.2], at: [2.9, 2.35, 0] },
    cell: { from: [0.2, 2.9, 8.2], at: [0.1, 2.5, 0] },
    arms: { from: [-1.5, 3.1, 4.6], at: [-1.9, 2.75, 0.3] },
    vessel: { from: [2.6, 2.6, 5.2], at: [2.7, 1.75, 0] },
    table: { from: [0.3, 3.6, 10.6], at: [0.1, 1.95, -0.6] },
    face: { from: [0.5, 4.1, 4.0], at: [0.0, 2.85, -1.0] },
    pen: { from: [1.4, 2.6, 5.0], at: [0.9, 1.5, -0.3] },
  },
  params: {
    mode: { label: 'Show', value: 'hay', options: [{ value: 'hay', label: 'Hay fever', view: 'home' }, { value: 'cell', label: 'One alarm cell', view: 'cell' }, { value: 'peanut', label: 'A peanut', view: 'table' }] },
    pollen: { label: 'Pollen in the air', min: 0, max: 400, step: 10, value: 150, unit: 'grains per m³', digits: 0, when: (p) => p.mode !== 'peanut' },
    ige: { label: 'IgE antennae on the cells', value: 'many', options: [{ value: 'none', label: 'None: not allergic' }, { value: 'few', label: 'A few' }, { value: 'many', label: 'Many: allergic' }], when: (p) => p.mode !== 'peanut' },
    pill: { label: 'Antihistamine taken', value: false, when: (p) => p.mode !== 'peanut' },
    dose: { label: 'Peanut protein eaten', min: 0, max: 300, step: 5, value: 120, unit: 'mg', digits: 0, when: (p) => p.mode === 'peanut' },
    shot: { label: 'Adrenaline pen used', value: false, when: (p) => p.mode === 'peanut' },
  },
  actions: { gust: { label: 'Let the wind blow', primary: true }, bite: 'Eat the biscuit', again: 'Start again' },
  readouts: {
    a: { hay: 'Pollen caught in the nose', cell: 'Allergen on the antennae', peanut: 'Peanut protein eaten' },
    b: { hay: 'Alarm cells emptied', cell: 'Bridges between two antennae', peanut: 'Alarm cells firing' },
    c: { hay: 'Histamine in the lining', cell: 'Histamine that reaches the vessel', peanut: 'Blood pressure' },
    d: { hay: 'What you feel', cell: 'What it does', peanut: 'What happens' },
  },
  notes: {
    grain: { title: 'A grain of pollen', text: 'About a thirtieth of a millimetre. It carries proteins that are harmless to eat or to breathe.' },
    mast: { title: 'Alarm cell', text: 'A mast cell. It sits under the lining, packed with small bags of ready-made histamine.' },
    antenna: { title: 'IgE antenna', text: 'A Y-shaped protein that the body made against this pollen. It sits on the cell and waits.' },
    bags: { title: 'The bags', text: 'They hold histamine, made long before. Within seconds they merge with the wall and empty outwards.' },
    dock: { title: 'Docks on the vessel', text: 'Histamine fits into them. The vessel then widens and lets fluid out into the tissue.' },
    gut: { title: 'From the gut', text: 'Peanut protein crosses the lining of the gut and travels in the blood to the whole body.' },
    thigh: { title: 'The pen', text: 'It drives a needle into the thigh muscle and gives adrenaline, the body’s own emergency signal.' },
  },
  anchors: ['nose', 'cloud', 'sneeze', 'leak', 'wall', 'vessel', 'cell', 'arm', 'heart', 'face'],
  chart: { height: 142, label: 'Histamine and the swelling over the hours, the docks on the vessel, or the blood pressure after the bite' },

  build(s) {
    const { p } = s, scenes = { hay: meadow(s), cell: closeUp(s), peanut: lunch(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        gust() { if (p.mode === 'peanut') s.set('mode', 'hay'); scenes[p.mode === 'cell' ? 'cell' : 'hay'].gust(); },
        bite() { s.set('mode', 'peanut'); scenes.peanut.bite(); },
        again() { if (p.mode === 'peanut') scenes.peanut.start(); else { scenes.hay.start(); scenes.cell.start(); } },
      },
      update(dt, t) { scenes.hay.update(dt, t); scenes.cell.update(dt, t); if (p.mode === 'peanut') scenes.peanut.update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the nose in a meadow ----------

/** How much histamine and how much swelling an hour of this pollen leaves. Shared by the first two scenes. */
function nose(s) {
  const { p } = s;
  const q = { t: 0, caught: 0, fired: 0, H: 0, late: 0, gust: 0, total: 0 };
  const fit = () => ({ none: 0, few: 0.22, many: 1 })[p.ige];
  return {
    q, fit,
    /** Grains that stick in the lining each minute. */
    rate: () => (p.pollen * (AIR / 1000) * CATCH) * (1 + 2.5 * q.gust),
    start() { Object.assign(q, { t: 0, caught: 0, fired: 0, H: 0, late: 0, gust: 0, total: 0 }); },
    gust() { q.gust = 1; },
    step(min) {
      q.t += min; q.gust = Math.max(0, q.gust - min / 3);
      const land = this.rate() * min; q.caught += land;
      // Each grain that lands sets off some cells, the more IgE antennae the more. Empty cells fill up again in about an hour.
      const firing = land * fit() * 0.02 * (1 - q.fired);
      q.fired = clamp(q.fired + firing - (q.fired * min) / REFILL, 0, 1); q.total += firing;
      q.H += ((firing / min) * 220 - q.H) * (1 - Math.exp(-min / (q.H > (firing / min) * 220 ? FALL : RISE)));
      // Late swelling: cells called in by the first alarm arrive hours later.
      q.late = q.total * 0.55 * Math.exp(-((q.t - LATE) ** 2) / (2 * LATE_W * LATE_W));
    },
    felt: () => q.H * (p.pill ? 1 - BLOCK : 1),
    swell: () => q.late * (p.pill ? 0.75 : 1),
    words() { const f = this.felt(), l = this.swell(); if (f < 0.25 && l < 0.1) return 'nothing'; if (f > l * 3) return f > 3 ? 'streaming nose, sneezing, itchy eyes' : f > 1 ? 'a tickle and some sneezing' : 'a slight tickle'; return l > 0.4 ? 'a blocked nose, hours later' : 'a little blocked'; },
  };
}

function meadow(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(9), state = nose(s);
  take(s.disc(22, '#8fae62', { rough: 1, tex: 'grass', texSize: 3 }), 0, 0, -4);
  for (let i = 0; i < (s.low ? 40 : 90); i++) { const a = rand.range(0, TAU), r = rand.range(2.5, 11), x = Math.cos(a) * r, z = -Math.abs(Math.sin(a) * r) - 1.5; const stalk = s.group(); const h = rand.range(0.6, 1.1); stalk.add(s.cyl(0.012, h, '#9aad5c', { at: [0, h / 2, 0] }), s.sculpt([{ limb: [[0, h, 0], [0.02, h + 0.17, 0]], r: [0.028, 0.012] }], '#cbbf7e', { cell: 0.012, melt: 0.01 })); take(stalk, x, 0, z); stalk.rotation.z = rand.range(-0.2, 0.2); }
  for (const [x, z, h] of [[-7, -9, 3.6], [6.4, -10, 4.1]]) take(tree(s, { h, kind: 'round', seed: x > 0 ? 3 : 1 }), x, 0, z);
  const you = person(s, { h: 3.4, shirt: 'accent', hairstyle: 'long', trousers: '#46506a' }); take(you, -2.2, 0, 0.4); you.rotation.y = 0.45;
  const headAt = () => you.joints.head.getWorldPosition(new THREE.Vector3());
  // Pollen in the air.
  const NG = s.low ? 150 : 420, grains = take(s.many('ball', NG, '#e5c45c', { r: 0.035, cast: false })), seeds = Array.from({ length: NG }, () => ({ x: rand.range(-9, 9), y: rand.range(0.2, 4.6), z: rand.range(-8, 2.4), v: rand.range(0.6, 1.5), s: rand.range(0.7, 1.3) }));
  // The magnifier: the lining of the nose, with mast cells under it and a vessel below.
  const O = [2.95, 2.35, 0], R = 1.65, glass = s.group(); take(glass, ...O); glass.add(s.cyl(R, 0.05, s.c.dark ? '#3a2f2c' : '#f6e7df', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.5], r: 0 }), s.ring(R + 0.04, 0.08, 'darkwood'), s.cyl(0.1, 1.0, 'darkwood', { at: [0, -R - 0.42, 0] }), s.cyl(0.55, 0.12, 'darkwood', { at: [0, -R - 0.55, 0] }));
  const reach = (y) => Math.sqrt(Math.max(0, R * R - y * y)) - 0.08;
  const wall = s.group(); glass.add(wall); const lin = s.surface(s.low ? 40 : 90, 8, 2 * reach(1.05), 0.62, '#d98f86', { rough: 0.5, side: 'double' }); lin.rotation.x = Math.PI / 2; lin.position.set(0, 1.0, 0.05); wall.add(lin); wall.add(s.cyl(R - 0.05, 0.42, '#f0ccc3', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.32], r: 0, cast: false }));
  for (let i = 0; i < 40; i++) { const x = -reach(1.05) + 0.04 + i * (2 * reach(1.05)) / 40; if (Math.abs(x) > reach(1.2)) continue; wall.add(s.cyl(0.011, 0.26, '#e9b2a6', { at: [x, 1.2 + 0.02 * Math.sin(i), 0.2], rot: [0, 0, 0.1 * Math.sin(i * 1.7)], cast: false })); }
  const CN = CELLS, cells = s.many(s.blob(0.13, 'violet', { bump: 0.25, seed: 3, seg: 3 }).geometry, CN, 'violet', { rough: 0.5 }); glass.add(cells.mesh); const where = Array.from({ length: CN }, (_, i) => { const y = 0.6 - Math.floor(i / 8) * 0.34 + rand.range(-0.08, 0.08), x = clamp(lerp(-1, 1, (i % 8) / 7) * reach(Math.abs(y)) + rand.range(-0.12, 0.12), -reach(Math.abs(y)) + 0.12, reach(Math.abs(y)) - 0.12); return [x, y, rand.range(0.0, 0.16), rand.range(0.8, 1.25)]; });
  const tube = s.mesh(new THREE.CylinderGeometry(0.2, 0.2, 2 * reach(-1.05), 20, 1, true).rotateZ(Math.PI / 2), '#b8554c', { side: 'double', rough: 0.5 }); tube.position.set(0, -1.05, 0.1); glass.add(tube);
  const NH = 70, hist = s.many('ball', NH, 'orange', { r: 0.05, cast: false }); glass.add(hist.mesh); const puffs = Array.from({ length: NH }, () => ({ live: false, x: 0, y: 0, vx: 0, vy: 0 }));
  const dropsN = 40, drops = s.many('ball', dropsN, '#9fd4e8', { r: 0.06, cast: false, opacity: 0.8 }); glass.add(drops.mesh); const leak = Array.from({ length: dropsN }, () => ({ u: rand(), x: rand.range(-1, 1) }));
  s.label('lining of the nose', on(() => [0.0, O[1] + 1.52, O[2]]), { side: 'top', plain: true }); s.label('blood vessel', on(() => [O[0] - R + 0.3, O[1] - 1.42, O[2] + 0.2]), { side: 'bottom', plain: true });
  s.anchor('grain', on(() => [O[0] - 0.6, O[1] + 1.25, O[2] + 0.2])); s.anchor('mast', on(() => [O[0] + where[4][0], O[1] + where[4][1] + 0.16, O[2] + 0.1])); s.anchor('leak', on(() => [O[0] + 0.5, O[1] - 0.95, O[2] + 0.2]));
  s.anchor('nose', on(() => headAt().add(new THREE.Vector3(0.22, -0.02, 0.2)))); s.anchor('cloud', on(() => [-0.6, 3.1, 1.2])); s.anchor('sneeze', on(() => headAt().add(new THREE.Vector3(0, 0.12, 0.26)))); s.anchor('wall', on(() => [O[0], O[1] + 1.05, O[2] + 0.2])); s.anchor('vessel', on(() => [O[0] + 0.8, O[1] - 1.1, O[2] + 0.2]));
  const log = []; let clock = 0, fireT = [], blow = 0;
  const lit = s.tone('red'), calm = s.tone('violet');
  return {
    root, state, start() { state.start(); log.length = 0; fireT = []; }, gust() { state.gust(); blow = 1; },
    update(dt, t) {
      const was = state.q.fired; state.step((dt * FAST) / 60); const q = state.q; blow = Math.max(0, blow - dt * 0.35);
      if (q.fired - was > 0.004 && fireT.length < CN) fireT.push({ i: fireT.length, t: 0 });
      if (log.length === 0 || q.t - log.at(-1)[0] > 2) log.push([q.t, state.felt(), state.swell()]);
      if (log.length > 400) log.shift();
      // Pollen drifts past; a gust brings more.
      const drift = 0.5 + 2.5 * blow + p.pollen / 300; seeds.forEach((d, i) => { d.x += drift * d.v * dt; if (d.x > 9) d.x = -9; const show = i < Math.round((NG * p.pollen) / 400); grains.at(i, d.x, d.y + 0.12 * Math.sin(t * 0.7 + i), d.z, show ? d.s : 0); }); grains.done();
      const n = Math.min(CN, Math.round(fit2(p) * CN)); for (let i = 0; i < CN; i++) { const fired = fireT.some((f) => f.i === i), [x, y, z, k] = where[i]; cells.at(i, x, y, z, i < n || p.ige === 'none' ? k : 0).tint(i, fired ? lit : calm); } cells.show(CN).done();
      for (const f of fireT) { f.t += dt; if (f.t < 0.05) { for (let k = 0; k < 3; k++) { const q2 = puffs.find((u) => !u.live); if (q2) { const [x, y] = where[f.i]; Object.assign(q2, { live: true, x, y, vx: rand.range(-0.4, 0.4), vy: -rand.range(0.4, 1.1) }); } } } }
      let hn = 0; for (const u of puffs) { if (!u.live) continue; u.x += u.vx * dt; u.y += u.vy * dt; if (u.y < -1.0) u.live = false; else hist.at(hn++, u.x, u.y, 0.06, 1); } hist.show(hn).done();
      const open = clamp(state.felt() / 4, 0, 1); tube.scale.set(1, 1 + open * 1.2, 1 + open * 1.2); tube.material.color.copy(s.tone('#b8554c')).lerp(s.tone('red'), open * 0.6);
      let dn = 0; for (const d of leak) { d.u += dt * 0.5 * (0.2 + open); if (d.u > 1) d.u -= 1; if (open > 0.1) drops.at(dn++, d.x, -1.1 + d.u * (1.6 + 0.3), 0.14, 1); } drops.show(dn).done();
      lin.set((x, z) => 0.05 * Math.sin(x * 4) + 0.06 * Math.sin(z * 9) + state.swell() * 0.3); lin.position.y = 1.0 + state.swell() * 0.14;
      const sneeze = state.felt() > 1.6 && (t % 4) < 0.35; you.pose({ head: [sneeze ? 0.45 : 0.05, 0, 0], rArm: [sneeze ? -2.3 : -0.1, 0, -0.12], rFore: [sneeze ? -1.5 : -0.2, 0, 0], lArm: [0, 0, 0.1], body: [sneeze ? 0.18 : 0.02, 0, 0] });
      if (p.mode !== 'hay') return;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', state.rate() < 0.05 ? 'none' : state.rate() < 1.6 ? `about ${fmt(state.rate(), 1)} grains a minute` : `${fmt(state.rate())} grains a minute`); s.read('b', `${fmt(Math.min(100, q.fired * 100))} of 100`); s.read('c', state.felt() < 0.05 ? 'none' : `${fmt(state.felt(), 1)} of 10${p.pill ? ', most docks blocked' : ''}`); s.read('d', state.words()); }
    },
    chart(ctx, w, h, c) { hours(ctx, w, h, c, log, state, s); },
  };
}
const fit2 = (p) => ({ none: 0, few: 0.35, many: 1 })[p.ige];

/** The chart that both nose scenes share: histamine now and the swelling hours later. */
function hours(ctx, w, h, c, log, state, s) {
  const top = 6, X1 = Math.max(60, state.q.t + 20), { mx } = plot(ctx, { x: 62, y: 10, w: w - 78, h: h - 34, c, grid: 2, xmin: 0, xmax: Math.max(480, X1), ymin: 0, ymax: top, series: [{ data: log.map((d) => [d[0], Math.min(top, d[1])]), color: c.hot, width: 2.6 }, { data: log.map((d) => [d[0], Math.min(top, d[2])]), color: c.accent, width: 2.4, dash: [6, 4] }] });
  label(ctx, 'strong', 56, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'none', 56, h - 28, { color: c.muted, size: 11, align: 'right' });
  label(ctx, 'histamine now', 70, 24, { color: c.hot, size: 12 }); label(ctx, 'swelling hours later', 70, 40, { color: c.accent, size: 12 });
  for (const t of [0, 120, 240, 360, 480]) label(ctx, t ? `${t / 60} h` : '0', mx(t), h - 10, { color: c.muted, size: 11, align: 'center' });
  void s;
}

// ---------- one mast cell ----------

function closeUp(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(14), state = nose(s);
  const C = [-1.0, 2.5, 0], RC = 1.25;
  take(s.disc(26, '#f0dfd6', { rough: 1 }), 0, 0, -6); take(s.box(32, 14, 0.2, '#f6e8e2', { r: 0, cast: false }), 0, 7, -6);
  const cell = s.sculpt([{ ball: [0, 0, 0], r: RC }, { ball: [0.7, 0.5, 0.3], r: 0.55, melt: 0.3 }, { ball: [-0.75, -0.3, 0.2], r: 0.6, melt: 0.3 }], 'violet', { cell: 0.05, melt: 0.15, rough: 0.4, opacity: 0.55 }); take(cell, ...C);
  take(s.ball(0.42, '#6a4b86', { at: [C[0] - 0.1, C[1] - 0.1, C[2] - 0.35] }));
  // Bags of histamine inside.
  const NB = 22, bags = s.many('ball', NB, 'orange', { r: 0.14 }); take(bags.mesh); const spots = Array.from({ length: NB }, () => { const a = rand.range(0, TAU), b = Math.acos(rand.range(-1, 1)), r = rand.range(0.4, 1.0); return { p: [Math.sin(b) * Math.cos(a) * r, Math.sin(b) * Math.sin(a) * r * 0.8, Math.cos(b) * r * 0.7], out: 0, dir: [Math.cos(a), Math.sin(a) * 0.6, 0] }; });
  // IgE antennae: a stalk with two arms, standing on the cell.
  const NA = 16, arms = Array.from({ length: NA }, (_, i) => { const a = -0.9 + (i / (NA - 1)) * TAU * 0.78, dirx = Math.cos(a), diry = Math.sin(a); const g = s.group(), stalk = s.sculpt([{ limb: [[0, 0, 0], [0, 0.42, 0]], r: [0.05, 0.045] }, { limb: [[0, 0.42, 0], [-0.16, 0.66, 0]], r: [0.045, 0.035] }, { limb: [[0, 0.42, 0], [0.16, 0.66, 0]], r: [0.045, 0.035] }], 'teal', { cell: 0.02, melt: 0.04, rough: 0.45 }); g.add(stalk); g.position.set(C[0] + dirx * RC * 0.95, C[1] + diry * RC * 0.95, C[2] + 0.15); g.rotation.z = Math.atan2(diry, dirx) - Math.PI / 2; take(g); return { g, a, busy: false }; });
  const NP = 10, prots = s.many('ball', NP, '#e5c45c', { r: 0.13 }); take(prots.mesh); const bridges = Array.from({ length: NP }, () => ({ live: false, i: 0, u: 0 }));
  // The vessel below, with docks for histamine; the pill sits in them instead.
  const V = [2.3, 1.75, 0], vessel = s.mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.4, 24, 1, true).rotateZ(Math.PI / 2), '#b8554c', { side: 'double', rough: 0.5 }); take(vessel, ...V);
  const ND = 9, docks = Array.from({ length: ND }, (_, i) => { const m = s.sculpt([{ limb: [[0, 0, 0], [0, 0.2, 0]], r: [0.12, 0.1] }, { limb: [[0, 0.2, 0], [-0.1, 0.3, 0]], r: [0.07, 0.05] }, { limb: [[0, 0.2, 0], [0.1, 0.3, 0]], r: [0.07, 0.05] }], 'good', { cell: 0.02, melt: 0.03, rough: 0.45 }); take(m, V[0] - 1.8 + i * 0.45, V[1] + 0.4, V[2] + 0.1); m.material = m.material.clone(); return m; });
  const NH2 = 44, flo = s.many('ball', NH2, 'orange', { r: 0.1, cast: false }); take(flo.mesh); const flow = Array.from({ length: NH2 }, () => ({ live: false, x: 0, y: 0, vx: 0, vy: 0, stuck: -1 }));
  s.label('mast cell', on(() => [C[0] - 0.1, C[1] + RC + 0.8, C[2]]), { side: 'top' }); s.label('blood vessel', on(() => [V[0] + 0.6, V[1] - 0.45, V[2]]), { side: 'bottom' });
  s.anchor('antenna', on(() => { const q = arms[3]; return [q.g.position.x, q.g.position.y + 0.3, q.g.position.z + 0.1]; })); s.anchor('bags', on(() => [C[0] + 0.1, C[1] - 0.2, C[2] + RC * 0.6])); s.anchor('cell', on(() => [C[0], C[1] + 0.3, C[2] + 0.5])); s.anchor('arm', on(() => { const q = arms[6]; return [q.g.position.x, q.g.position.y + 0.4, q.g.position.z]; })); s.anchor('dock', on(() => [docks[4].position.x, docks[4].position.y + 0.35, docks[4].position.z]));
  const free = s.tone('good'), taken = s.tone('orange'), shut = s.tone('blue'), log = []; let clock = 0, burst = 0;
  return {
    root, state, start() { state.start(); log.length = 0; for (const b of spots) b.out = 0; for (const f of flow) f.live = false; }, gust() { state.gust(); },
    update(dt, t) {
      if (p.mode !== 'cell') { if (p.mode === 'hay') return; }
      const was = state.q.fired; if (p.mode === 'cell') state.step((dt * FAST) / 60); const q = state.q; if (state.q.fired - was > 0.002) burst = 1; burst = Math.max(0, burst - dt * 0.6);
      const fit = state.fit(), busy = clamp(fit * (0.2 + state.rate() / 90), 0, 1), pairs = Math.round(busy * (NA / 2));
      arms.forEach((a, i) => { a.busy = i < pairs * 2; a.g.children[0].material.emissiveIntensity = 0; a.g.rotation.z = Math.atan2(Math.sin(a.a), Math.cos(a.a)) - Math.PI / 2 + (a.busy ? ((i % 2 ? -1 : 1) * 0.26) : 0.06 * Math.sin(t * 1.5 + i)); });
      let pn = 0; bridges.forEach((b, i) => { const on2 = i < pairs; if (!on2) return; const A = arms[i * 2], B = arms[i * 2 + 1]; if (!A || !B) return; const x = (A.g.position.x + B.g.position.x) / 2, y = (A.g.position.y + B.g.position.y) / 2, r = Math.hypot(x - C[0], y - C[1]) || 1; prots.at(pn++, C[0] + ((x - C[0]) / r) * (RC + 0.72), C[1] + ((y - C[1]) / r) * (RC + 0.72), (A.g.position.z + B.g.position.z) / 2, 1); }); prots.show(pn).done();
      spots.forEach((b, i) => { const want = i < busy * NB ? 1 : 0; b.out += (want - b.out) * Math.min(1, dt * 0.7); const o = b.out, x = C[0] + b.p[0] + b.dir[0] * o * 1.5, y = C[1] + b.p[1] + b.dir[1] * o * 1.5; bags.at(i, x, y, C[2] + b.p[2] * (1 - o * 0.5), 1 - 0.5 * o); if (o > 0.55 && rand() < dt * 2) { const f = flow.find((u) => !u.live); if (f) Object.assign(f, { live: true, x, y, vx: rand.range(0.4, 1.4), vy: -rand.range(0.2, 0.9), stuck: -1 }); } }); bags.done();
      let fn = 0; for (const f of flow) { if (!f.live) continue; if (f.stuck >= 0) { const d = docks[f.stuck]; f.x = d.position.x; f.y = d.position.y + 0.42; } else { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= dt * 0.25; const near = docks.findIndex((d, i) => !flow.some((o) => o.live && o.stuck === i) && Math.hypot(f.x - d.position.x, f.y - d.position.y - 0.4) < 0.3); if (near >= 0 && !p.pill) f.stuck = near; if (f.y < V[1] - 1 || f.x > V[0] + 2.4) f.live = false; } flo.at(fn++, f.x, f.y, 0.2, 1); } flo.show(fn).done();
      docks.forEach((d, i) => { const full = flow.some((f) => f.live && f.stuck === i); d.material.color.copy(p.pill ? shut : full ? taken : free); d.scale.setScalar(p.pill ? 1.1 : 1); });
      const open = clamp(state.felt() / 4, 0, 1); vessel.scale.set(1, 1 + open * 0.8, 1 + open * 0.8);
      if (log.length === 0 || q.t - log.at(-1)[0] > 2) log.push([q.t, state.felt(), state.swell()]); if (log.length > 400) log.shift();
      if (p.mode !== 'cell') return;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', p.ige === 'none' ? 'no antennae to sit on' : `${fmt(busy * 100)} in 100 antennae`); s.read('b', `${pairs} of ${NA / 2}`); s.read('c', p.pill ? 'it arrives, but the docks are blocked' : `${fmt(flow.filter((f) => f.live && f.stuck >= 0).length)} of ${ND} docks taken`); s.read('d', state.words()); }
    },
    chart(ctx, w, h, c) { hours(ctx, w, h, c, log, state, s); },
  };
}

// ---------- the peanut ----------

function lunch(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(17);
  take(s.disc(16, '#d9cfc0', { rough: 1, tex: 'tiles', texSize: 2.6 }), 0, 0, -3); take(s.box(24, 12, 0.2, '#efe6d8', { r: 0, cast: false }), 0, 6, -4.4);
  const desk = table(s, { w: 5.2, d: 2.6, h: 0.16, y: 1.5, legs: 1.34 }); take(desk); const seat = chair(s, { h: 2.1 }); take(seat, -0.1, 0, -1.45);
  const you = person(s, { h: 3.5, shirt: 'teal', trousers: '#46506a', hairstyle: 'short' }); take(you, -0.1, 0.0, -1.3);
  const rest = { lLeg: [-1.5, 0, 0.07], rLeg: [-1.5, 0, -0.07], lShin: [1.45, 0, 0], rShin: [1.45, 0, 0], body: [0.06, 0, 0] };
  const plate = s.lathe([[0.62, 0], [0.66, 0.03], [0.6, 0.1], [0, 0.07]], 'white', { rough: 0.3 }); take(plate, 0.1, 1.5, 0.1);
  const cake = s.cyl(0.3, 0.12, '#c99a5e', { at: [0.1, 1.6, 0.1], rough: 0.8 }); take(cake); for (let i = 0; i < 9; i++) { const a = rand.range(0, TAU), r = rand.range(0.05, 0.22); take(s.sculpt([{ ball: [0, 0, 0], r: [0.055, 0.04, 0.04] }], '#d9b37c', { cell: 0.016, melt: 0.02 }), 0.1 + Math.cos(a) * r, 1.67, 0.1 + Math.sin(a) * r); }
  take(cup(s, { r: 0.28, h: 0.42, drink: '#a8743c' }), 1.1, 1.5, 0.3);
  const mug = s.group(); void mug;
  // Pen on the table.
  const pen = s.group(s.cyl(0.07, 0.5, '#d9892f', { rot: [0, 0, Math.PI / 2] }), s.cyl(0.055, 0.12, '#3c4146', { at: [0.29, 0, 0], rot: [0, 0, Math.PI / 2] }), s.cyl(0.045, 0.1, 'white', { at: [-0.29, 0, 0], rot: [0, 0, Math.PI / 2] })); take(pen, 1.55, 1.61, 0.5); pen.rotation.y = 0.4;
  // Red marks on the skin and a swollen face.
  const NW = 26, welts = s.many('ball', NW, 'red', { r: 0.075, cast: false, opacity: 0.85 }); take(welts.mesh);
  const head = you.joints.head; const flush = s.glow('red', 1.3, { opacity: 0 }); take(flush);
  s.anchor('gut', on(() => [you.position.x + 0.02, 2.3, -0.85])); s.anchor('thigh', on(() => [you.position.x + 0.2, 1.78, -0.75])); s.anchor('face', on(() => head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.12, 0.1, 0.2)))); s.anchor('heart', on(() => [you.position.x + 0.2, 2.6, -0.9]));
  s.label('adrenaline pen', on(() => [pen.position.x + 0.1, pen.position.y - 0.05, pen.position.z + 0.15]), { side: 'bottom' });
  const log = []; let t0 = -1, bp = BP0, clock = 0, shotAt = -1, held = 0;
  const fall = () => (SHOCK * p.dose) / (p.dose + HALF);
  return {
    root,
    start() { t0 = -1; bp = BP0; log.length = 0; shotAt = -1; held = 0; },
    bite() { t0 = 0; bp = BP0; log.length = 0; shotAt = -1; },
    update(dt, t) {
      const run = t0 >= 0; if (run) t0 += dt * 0.5; const min = t0;
      if (p.shot && run && shotAt < 0 && min > 1) shotAt = min;
      if (!p.shot) shotAt = -1;
      // Blood pressure: the fall follows the allergen, adrenaline brings it back within minutes.
      const want = run ? BP0 - fall() * smooth(min, 1, 12) * (1 - (shotAt > 0 ? smooth(min - shotAt, 0, 6) * 0.92 : 0)) : BP0;
      bp += (want - bp) * Math.min(1, dt * 1.2);
      if (run && (log.length === 0 || min - log.at(-1)[0] > 0.3)) log.push([min, bp]);
      const bad = clamp((BP0 - bp) / SHOCK, 0, 1), skin = run ? smooth(min, 0.5, 6) * clamp(p.dose / 30, 0, 1) : 0;
      let wn = 0; for (let i = 0; i < NW; i++) { if (skin < (i + 1) / NW) continue; const a = i * 2.39, y = 2.02 + (i / NW) * 0.92, r = 0.29 * Math.sin(i * 1.1 + 1); welts.at(wn++, you.position.x + r, y, -1.08 + 0.03 * Math.cos(a), 0.5 + 0.3 * Math.abs(Math.sin(i))); } welts.show(wn).done();
      const hp = head.getWorldPosition(new THREE.Vector3()); flush.position.copy(hp).add(new THREE.Vector3(0, 0, 0.12)); flush.material.opacity = skin * 0.5;
      held += dt; const slump = bad * 0.7; you.pose({ ...rest, head: [0.1 + slump * 0.6, 0, 0], body: [0.06 + slump * 0.5, 0, 0], lArm: [-0.2 - slump, 0, 0.12], rArm: [-0.25 - slump * 0.4 + (run && min < 1 ? -1.1 : 0), 0, -0.12], rFore: [-0.3 + (run && min < 1 ? -1.3 : 0), 0, 0], lFore: [-0.3, 0, 0] });
      const using = shotAt > 0 && min - shotAt < 2; pen.position.set(using ? you.position.x + 0.2 : 1.55, using ? 2.05 : 1.61, using ? -0.75 : 0.5); pen.rotation.z = using ? 1.45 : 0;
      void t; void held;
      if ((clock -= dt) < 0) {
        clock = 0.12; s.read('a', !run ? `none yet; ${fmt(p.dose)} mg are in the biscuit` : `${fmt(p.dose)} mg, about ${p.dose < 10 ? 'a crumb' : p.dose < 120 ? 'half a peanut or less' : `${fmt(p.dose / 250, 1)} of a peanut`}`); s.read('b', !run ? 'none' : `${fmt(100 * clamp(p.dose / (p.dose + HALF), 0, 1))} in 100`); s.read('c', `${fmt(bp)} mmHg${bp < 90 ? ', too low' : ''}`);
        s.read('d', !run ? 'Nothing eaten yet' : p.dose < 2 ? 'Too little to matter' : shotAt > 0 && min > shotAt + 2 ? 'The adrenaline is working' : bp < 80 ? 'Shock: this needs the pen and an ambulance' : bp < 95 ? 'Blood pressure falling' : min < 3 ? 'The first itch in the mouth' : p.dose < 20 ? 'An itchy mouth and a rash' : 'Rash and swelling, so far no shock');
      }
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 62, y: 10, w: w - 78, h: h - 34, c, grid: 3, xmin: 0, xmax: 30, ymin: 40, ymax: 130, series: [{ data: log.map((d) => [Math.min(30, d[0]), d[1]]), color: c.hot, width: 2.8 }] });
      ctx.setLineDash([5, 4]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx(0), my(90)); ctx.lineTo(mx(30), my(90)); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'too low', 56, my(90) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '130', 56, 20, { color: c.muted, size: 11, align: 'right' });
      if (shotAt > 0) { ctx.strokeStyle = c.good; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx(shotAt), 10); ctx.lineTo(mx(shotAt), h - 26); ctx.stroke(); label(ctx, 'pen', mx(shotAt) + 6, my(44), { color: c.good, size: 12 }); }
      for (const m of [0, 10, 20, 30]) label(ctx, `${m} min`, mx(m), h - 9, { color: c.muted, size: 11, align: m === 30 ? 'right' : 'center' });
      label(ctx, 'blood pressure after the bite', w - 16, 24, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
