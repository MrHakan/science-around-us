// Three things a plant does without a single moving part: lift water to the crown, lean towards the
// light, and take its leaves apart in autumn.
import { fmt, clamp, plot, label } from '../kit.js';
import { leaf as leafProp, person, pot as potProp } from '../sim/props.js';

const MPA = 0.00981; // megapascals of pressure for every metre of water lifted

export default {
  id: 'plants',
  label: 'A tall tree cut open to its water pipes, a seedling leaning into a lamp, and a branch turning in autumn',
  mood: 'sky',
  shadow: 6,
  views: {
    home: { from: [1.4, 3.4, 10.4], at: [0.2, 3, 0] },
    tree: { from: [1.4, 3.4, 10.4], at: [0.2, 3, 0] },
    crown: { from: [2.05, 5.6, 3.3], at: [1.6, 4.72, 0.15] },
    foot: { from: [0.7, 0.75, 3.1], at: [0, 0.6, 0] },
    bend: { from: [0.4, 2.2, 6.4], at: [-0.15, 1.8, 0] },
    tip: { from: [-0.25, 2.95, 3.4], at: [-0.5, 2.5, 0] },
    autumn: { from: [0.3, 2.6, 7.8], at: [0, 2.05, 0] },
    inside: { from: [-2.1, 1.3, 3.2], at: [-2.4, 1.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'tree', options: [{ value: 'tree', label: 'Water up a tree', view: 'tree' }, { value: 'bend', label: 'Leaning to the light', view: 'bend' }, { value: 'autumn', label: 'Autumn colours', view: 'autumn' }] },
    height: { label: 'Height of the tree', min: 5, max: 120, step: 5, value: 60, format: (v) => `${v} m`, when: (p) => p.mode === 'tree' },
    pores: { label: 'Pores in the leaves open', value: true, when: (p) => p.mode === 'tree' },
    damp: { label: 'Damp, still air', value: false, when: (p) => p.mode === 'tree' },
    lamp: { label: 'Lamp', value: 'left', options: [{ value: 'left', label: 'On the left' }, { value: 'right', label: 'On the right' }, { value: 'above', label: 'Straight above' }], when: (p) => p.mode === 'bend' },
    kind: { label: 'Tree', value: 'maple', options: [{ value: 'maple', label: 'Maple' }, { value: 'birch', label: 'Birch' }], when: (p) => p.mode === 'autumn' },
    sunny: { label: 'Bright days, cold nights', value: true, when: (p) => p.mode === 'autumn' },
    day: { label: 'Days since 1 September', min: 0, max: 75, step: 1, value: 0, when: (p) => p.mode === 'autumn' },
  },
  actions: { dry: 'A dry, windy hour', turn: 'Move the lamp', hours: { label: 'Two more hours', primary: true }, week: 'A week later', reset: 'Start again' },
  readouts: { a: 'Now', b: 'What it costs', c: 'Inside', d: 'What you see' },
  chart: { height: 140, label: 'Pressure up the trunk, bend over hours, or pigments over the autumn' },
  notes: {
    pore: { title: 'Pores', text: 'Each leaf has thousands. They open to let carbon dioxide in, and water vapour leaves through the same gaps.' },
    column: { title: 'An unbroken thread', text: 'Water molecules hold on to each other. The whole column hangs together, so pulling at the top lifts the bottom.' },
    dark: { title: 'A growing substance', text: 'Auxin gathers on the shaded side. Cells there stretch more, so that side grows longer and the stem leans over.' },
    leaf: { title: 'Green on top of yellow', text: 'The yellow was in the leaf all summer. You only see it once the green is taken apart and carried away.' },
  },
  anchors: ['pore', 'column', 'foot', 'dark', 'tip', 'leaf', 'cell'],

  build(s) {
    s.ground(0, 'grass');
    const scenes = { tree: trunk(s), bend: bending(s), autumn: autumn(s) }, { p } = s;
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, day: (v) => scenes.autumn.jump(v), lamp: () => scenes.bend.turn() },
      act: {
        dry() { if (p.mode !== 'tree') s.set('mode', 'tree'); s.set('damp', false); s.set('pores', true); scenes.tree.gust(); },
        turn() { if (p.mode !== 'bend') s.set('mode', 'bend'); s.set('lamp', p.lamp === 'left' ? 'right' : 'left'); },
        hours() { if (p.mode !== 'bend') s.set('mode', 'bend'); scenes.bend.wait(2); },
        week() { if (p.mode !== 'autumn') s.set('mode', 'autumn'); s.set('day', Math.min(75, p.day + 7)); },
        reset() { scenes[p.mode].reset(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. water up a tree ----------

function trunk(s) {
  const { p, THREE: T } = s, { root, take } = own(s), HU = (h) => 4 + 0.9 * (h / 120);
  const bole = take(s.cyl(0.42, 1, 'darkwood', { arc: Math.PI, rot: [0, Math.PI / 2, 0], at: [0, 0.5, 0], open: true, side: 'double', seg: 28 }));
  const back = take(s.box(0.8, 1, 0.03, 'bone', { at: [0, 0.5, -0.03], cast: false }));
  const VX = [-0.2, 0, 0.2], pipes = VX.map((x) => take(s.cyl(0.062, 1, 'glass', { at: [x, 0.5, 0.13], opacity: 0.45, open: true, side: 'double', cast: false })));
  const NB = 60, beads = take(s.many('ball', NB, 'water', { r: 0.05, cast: false }));
  const crown = take(s.group(s.blob(0.95, 'leaf', { bump: 0.18, seed: 2 }), s.blob(0.62, 'leaf', { bump: 0.18, seed: 5, at: [0.75, -0.3, 0.1] }), s.blob(0.58, 'leaf', { bump: 0.18, seed: 7, at: [-0.72, -0.25, -0.1] })));
  const big = take(leafProp(s, { size: 1.9, name: 'leaf' })); big.rotation.set(-0.3, 0, 0.1);
  const NP = 7, PP = Array.from({ length: NP }, (_, i) => [0.35 + (i % 4) * 0.36, ((i % 3) - 1) * 0.21]), pores = take(s.many(new T.CapsuleGeometry(0.045, 0.16, 4, 10).rotateZ(Math.PI / 2), NP, 'ink', { cast: false }));
  const NV = 18, vapour = take(s.many('ball', NV, 'foam', { r: 0.042, cast: false, opacity: 0.75 }));
  const mark = take(s.ring(0.5, 0.035, 'hot', { rot: [Math.PI / 2, 0, 0] })), who = take(person(s, { h: 1.7, shirt: 'hot' }));
  s.label('what a pump could lift', () => root.visible && [0.55, mark.position.y, 0], { side: 'right' });
  const V = Array.from({ length: NV }, () => ({ u: -1, i: 0 })), ID = new T.Quaternion();
  let u = 0, gust = 0, clock = 0, rand = s.rng(5);
  const flow = () => (p.pores ? 1 : 0.04) * (p.damp ? 0.3 : 1) * (1 + gust);
  const litres = () => 5 * p.height * flow();
  const pull = () => p.height * MPA * (1 + 0.95 * flow());
  s.anchor('pore', () => root.visible && [1.55 + big.position.x - 1.5, big.position.y + 0.22, 0.1]);
  s.anchor('column', () => root.visible && [0.2, HU(p.height) * 0.45, 0.2]);
  s.anchor('foot', () => root.visible && [0.46, 0.22, 0.3]);
  return {
    root, reset() { s.set('height', 60); s.set('pores', true); s.set('damp', false); gust = 0; },
    gust() { gust = 1.4; },
    update(dt, t) {
      gust = Math.max(0, gust - dt * 0.22); const H = HU(p.height), f = flow();
      bole.scale.y = H; bole.position.y = H / 2; back.scale.y = H; back.position.y = H / 2; for (const q of pipes) { q.scale.y = H; q.position.y = H / 2; }
      crown.position.set(0, H + 0.5, 0); crown.scale.setScalar(0.8 + 0.3 * (p.height / 120));
      big.position.set(1.5, H + 0.25, 0.2); big.scale.setScalar(1.9 * (0.55 + 0.3 * (p.height / 120)));
      const k = big.scale.x / 1.9;
      PP.forEach(([x, z], i) => { pores.turn(i, 1.5 + x * k, H + 0.3 + 0.03 * k, 0.2 + z * k, [k, (p.pores ? 1 : 0.25) * k, k], ID); }); pores.done();
      mark.position.y = Math.min(H + 0.1, H * (10 / p.height)); mark.visible = p.height > 10;
      who.scale.setScalar(clamp((1.7 / p.height) * (H / 1.7), 0.05, 1)); who.position.set(0.85, 0, 0.5); who.rotation.y = -0.5;
      u = (u + dt * (0.08 + 0.3 * f)) % 1;
      for (let i = 0; i < NB; i++) { const lane = i % 3, q = ((i / NB + u) % 1); beads.at(i, VX[lane] + 0.012 * Math.sin(q * 30 + lane), 0.1 + q * (H - 0.1), 0.13); }
      beads.done();
      V.forEach((v, i) => { if (v.u < 0) { if (p.pores && rand() < dt * 9 * f) { v.u = 0; v.i = Math.floor(rand() * NP); } else { vapour.hide(i); return; } } v.u += dt * 0.7; const [x, z] = PP[v.i]; if (v.u > 1) { v.u = -1; vapour.hide(i); return; } vapour.at(i, 1.5 + x * k + v.u * 0.3 * Math.sin(i), H + 0.35 + v.u * 1.1, 0.2 + z * k, 1 - v.u * 0.7); });
      vapour.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${p.height} m tall${gust > 0.05 ? ', dry wind' : p.damp ? ', damp still air' : ''}`);
      s.read('b', p.pores ? `About ${fmt(litres())} litres of water a day` : 'Pores shut: almost no water lost, and no food made either');
      s.read('c', `Pull at the top: ${fmt(pull(), 2)} MPa (${fmt(pull() / 0.1, 1)} atmospheres)`);
      s.read('d', p.height > 115 ? 'Taller than any tree ever measured' : `A pump could lift water 10 m. This tree lifts it ${fmt(p.height / 10, 1)} times as far.`);
    },
    chart(ctx, w, h, c) {
      const x = 48, W = w - 64, H = p.height, top = -pull(), data = []; for (let i = 0; i <= 40; i++) { const m = (i / 40) * H; data.push([m, -m * MPA * (1 + 0.95 * flow())]); }
      plot(ctx, { x, y: 12, w: W, h: h - 36, xmin: 0, xmax: Math.max(20, H), ymin: Math.min(-2.6, top - 0.2), ymax: 0.25, c, grid: 2, series: [{ data: [[0, -0.1], [Math.max(20, H), -0.1]], color: c.muted, width: 1.2, dash: [4, 4] }, { data, color: c.hot, width: 2.4 }] });
      label(ctx, 'pressure in the water', x + 6, h - 34, { color: c.hot, size: 12 });
      label(ctx, 'all a vacuum pump could do', x + W - 4, 12 + (h - 36) * (0.35 / (0.25 - Math.min(-2.6, top - 0.2))) + 15, { color: c.muted, size: 11, align: 'right' });
      label(ctx, `${fmt(top, 1)} MPa`, x - 5, h - 30, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', x - 5, 26, { color: c.muted, size: 11, align: 'right' });
      label(ctx, `${H} m up`, x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'roots', x, h - 5, { color: c.muted, size: 11 });
    },
  };
}

// ---------- 2. leaning to the light ----------

function bending(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NS = 14, SEG = 0.17;
  take(s.cyl(0.42, 0.44, 'brick', { top: 0.34, at: [0, 0.22, 0] })); take(s.disc(0.35, 'soil', { at: [0, 0.44, 0] }));
  const stem = take(s.many(new T.CylinderGeometry(0.058, 0.055, SEG, 10), NS, 'grass')), aux = take(s.many('ball', 40, 'orange', { r: 0.035, cast: false, glow: 0.2 }));
  const tipG = take(s.group(leafProp(s, { size: 0.62, name: 'grass' }), leafProp(s, { size: 0.62, name: 'grass' })));
  tipG.children[0].rotation.y = 0.5; tipG.children[1].rotation.y = Math.PI - 0.5;
  const lampL = take(s.ball(0.26, 'sun', { at: [-2.3, 2, 0.4], glow: 0.9, cast: false })), lampR = take(s.ball(0.26, 'sun', { at: [2.3, 2, 0.4], glow: 0.9, cast: false })), lampU = take(s.ball(0.26, 'sun', { at: [0, 4, 0.4], glow: 0.9, cast: false }));
  const NR = 7, rays = take(s.many(new T.CylinderGeometry(0.013, 0.013, 1, 6), NR, 'sun', { cast: false, opacity: 0.55 }));
  const q = new T.Quaternion(), ax = new T.Vector3(0, 0, 1), v = new T.Vector3(), pts = [];
  let bend = 0, hours = 0, clock = 0, side = -1;
  const MAXB = 0.95;
  const want = () => (p.lamp === 'above' ? 0 : p.lamp === 'left' ? -1 : 1);
  const shape = () => { pts.length = 0; let x = 0, y = 0.44, a = 0; for (let i = 0; i < NS; i++) { const k = i < 5 ? 0 : (i - 4) / (NS - 5); a = bend * k * k; pts.push([x + Math.sin(a) * SEG * 0.5, y + Math.cos(a) * SEG * 0.5, a]); x += Math.sin(a) * SEG; y += Math.cos(a) * SEG; } return [x, y]; };
  s.anchor('dark', () => root.visible && [pts[8][0] - side * 0.14, pts[8][1], 0.1]);
  s.anchor('tip', () => root.visible && [tipG.position.x, tipG.position.y + 0.12, 0.1]);
  return {
    root, reset() { bend = 0; hours = 0; s.set('lamp', 'left'); }, turn() { side = want() || side; }, wait(n) { hours += n; },
    update(dt, t) {
      const w = want(); if (w) side = w;
      const goal = w * MAXB; bend += (goal - bend) * Math.min(1, dt * (hours > 0 ? 1.1 : 0.16));
      if (hours > 0) hours = Math.max(0, hours - dt * 1.4);
      const [tx, ty] = shape();
      pts.forEach(([x, y, a], i) => { q.setFromAxisAngle(ax, -a); stem.turn(i, x, y, 0, [1, 1 + 0.35 * (i > 4 ? (side === -1 ? 1 : 1) : 0) * 0, 1], q); });
      stem.done();
      tipG.position.set(tx, ty + 0.05, 0); tipG.rotation.z = -bend; tipG.children[0].rotation.z = 0.3; tipG.children[1].rotation.z = 0.3;
      const share = w ? 0.66 : 0.5, lean = Math.abs(bend);
      for (let i = 0; i < 40; i++) { const lane = i % 2, k = ((i / 40) * 1.7 + t * 0.05) % 1, j = clamp(Math.floor(k * NS), 0, NS - 1), [x, y, a] = pts[j], off = (lane ? 1 : -1) * 0.075, on = lane === (side < 0 ? 0 : 1) ? share : 1 - share; if (i / 40 > on * 1.7) { aux.hide(i); continue; } aux.at(i, x + Math.cos(a) * off, y - Math.sin(a) * off * 0, 0.05 + (lane ? -0.02 : 0.02), 1); }
      aux.done();
      lampL.visible = p.lamp === 'left'; lampR.visible = p.lamp === 'right'; lampU.visible = p.lamp === 'above';
      const L = p.lamp === 'left' ? lampL : p.lamp === 'right' ? lampR : lampU;
      for (let i = 0; i < NR; i++) { const j = Math.floor((i / NR) * (NS - 3)) + 2, [x, y] = pts[j]; v.set(x - L.position.x, y - L.position.y, 0); const len = v.length(); q.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); rays.turn(i, (x + L.position.x) / 2, (y + L.position.y) / 2, 0.3, [1, len * 0.86, 1], q); }
      rays.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      const deg = (lean * 180) / Math.PI;
      s.read('a', hours > 0.05 ? 'Growing, hour by hour' : p.lamp === 'above' ? 'Light from straight above' : `Light from the ${p.lamp}`);
      s.read('b', `Leaning ${fmt(deg)}° ${p.lamp === 'above' ? 'from upright' : 'towards the lamp'}`);
      s.read('c', w ? `Auxin: ${fmt(share * 100)} % of it on the shaded side` : 'Auxin: evenly spread, both sides alike');
      s.read('d', !w ? 'Light all round, so it grows straight up' : deg < 8 ? 'Nothing visible yet' : deg < 30 ? 'The stem is starting to lean' : 'Bent well over towards the lamp');
    },
    chart(ctx, w, h, c) {
      const x = 44, W = w - 60, data = []; for (let i = 0; i <= 60; i++) { const t2 = (i / 60) * 8; data.push([t2, ((MAXB * 180) / Math.PI) * (1 - Math.exp(-t2 / 2.2))]); }
      plot(ctx, { x, y: 12, w: W, h: h - 36, xmin: 0, xmax: 8, ymin: 0, ymax: 60, c, grid: 2, series: [{ data, color: c.muted, width: 1.3, dash: [4, 4] }, { data: data.filter((q2) => q2[1] <= (Math.abs(bend) * 180) / Math.PI + 0.01), color: c.hot, width: 2.6 }] });
      label(ctx, 'how far a seedling leans', x + 6, 24, { color: c.hot, size: 12 });
      label(ctx, '60°', x - 5, 24, { color: c.muted, size: 11, align: 'right' });
      for (const t2 of [0, 2, 4, 6, 8]) label(ctx, t2 ? `${t2} h` : '0', x + (t2 / 8) * W, h - 5, { color: c.muted, size: 11, align: t2 === 8 ? 'right' : 'center' });
    },
  };
}

// ---------- 3. autumn colours ----------

const chl = (d) => (d < 18 ? 1 : Math.exp(-(d - 18) / 12));
const car = (d) => 0.3 * (d < 50 ? 1 : Math.exp(-(d - 50) / 25));
const ant = (d, kind, sunny) => { const A = kind === 'maple' ? (sunny ? 0.8 : 0.3) : sunny ? 0.12 : 0.05; return d < 22 ? 0 : A * (1 - Math.exp(-(d - 22) / 9)); };

function autumn(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NL = 9, col = new T.Color();
  const branch = take(s.tube([[-2.6, 2.45, 0], [-1, 2.75, 0.1], [1, 2.95, 0.05], [2.7, 3.05, -0.1]], 0.1, 'darkwood'));
  const stalks = [], leaves = Array.from({ length: NL }, (_, i) => {
    const u = (i + 0.5) / NL, g = take(leafProp(s, { size: 0.78, name: 'leaf' }));
    g.children[0].material = g.children[0].material.clone();
    const x = -2.5 + u * 5.1, y = 2.5 + u * 0.55 + (i % 2) * 0.1; stalks.push([x, y, (i % 3) - 1]);
    return g;
  });
  const cell = take(s.group(s.box(1.5, 1.1, 0.7, 'foam', { r: 0.12, opacity: 0.4, side: 'double', cast: false })));
  cell.position.set(-2.4, 1.1, 0.4);
  const NC = 7, chlo = take(s.many(new T.SphereGeometry(0.15, 16, 10).scale(1, 0.55, 1), NC, 'leaf')), reds = take(s.many('ball', 10, 'red', { r: 0.075, cast: false }));
  const CP = Array.from({ length: NC }, (_, i) => [-2.4 + ((i % 4) - 1.5) * 0.33, 1.1 + (Math.floor(i / 4) - 0.5) * 0.4, 0.4 + ((i % 3) - 1) * 0.18]);
  s.label('one cell of the leaf', () => root.visible && [-2.4, 0.42, 0.4], { side: 'bottom' });
  const fallen = new Float32Array(NL); let shown = 0, clock = 0;
  const G = s.tone('leaf'), Y = s.tone('yellow'), RD = s.tone('red'), BR = s.tone('brown');
  const colour = (d) => { const a = chl(d) ** 1.3 * 2.2, b = car(d) * 0.95, e = ant(d, p.kind, p.sunny) * 1.4, tot = a + b + e + 0.2; return col.setRGB((G.r * a + Y.r * b + RD.r * e + BR.r * 0.2) / tot, (G.g * a + Y.g * b + RD.g * e + BR.g * 0.2) / tot, (G.b * a + Y.b * b + RD.b * e + BR.b * 0.2) / tot); };
  s.anchor('leaf', () => root.visible && [stalks[4][0] + 0.5, stalks[4][1] + 0.1 - fallen[4], 0.1]);
  s.anchor('cell', () => root.visible && [CP[1][0], CP[1][1] + 0.18, CP[1][2] + 0.1]);
  return {
    root, reset() { s.set('day', 0); s.set('kind', 'maple'); s.set('sunny', true); }, jump(v) { if (Math.abs(v - shown) > 9) shown = v; },
    update(dt, t) {
      shown += clamp(p.day - shown, -24, 24) * Math.min(1, dt * 1.6);
      const d = shown, c2 = colour(d);
      leaves.forEach((g, i) => {
        const when = 55 + i * 2.2 + (p.sunny ? 3 : 0), drop = clamp((d - when) / 3, 0, 1);
        fallen[i] += (drop * (stalks[i][1] - 0.06) - fallen[i]) * Math.min(1, dt * 2);
        g.position.set(stalks[i][0] + drop * 0.35 * stalks[i][2], stalks[i][1] - fallen[i], 0.1 * stalks[i][2]);
        g.rotation.set(drop * 1.4 + 0.2 * Math.sin(t * 0.7 + i), stalks[i][2] * 0.5 + i, -0.5 + drop * 1.9);
        g.children[0].material.color.copy(c2);
      });
      CP.forEach(([x, y, z], i) => { const a = chl(d), live = i / NC < 0.15 + 0.85 * a; chlo.at(i, x, y, z, live ? 1 : 0.55 + 0.2 * a); chlo.tint(i, col.copy(s.tone('leaf')).lerp(s.tone('yellow'), 1 - a)); });
      chlo.done();
      const nR = Math.round(10 * (ant(d, p.kind, p.sunny) / 0.8));
      for (let i = 0; i < 10; i++) { if (i < nR) reds.at(i, -2.4 + Math.cos(i * 2.4) * 0.55, 1.1 + Math.sin(i * 1.7) * 0.36, 0.66); else reds.hide(i); } reds.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      const a = chl(d), b = car(d), e = ant(d, p.kind, p.sunny), gone = fallen.filter((f) => f > 0.5).length;
      s.read('a', `${Math.round(d)} days in: ${d < 18 ? 'still full summer' : d < 50 ? 'the green is being taken apart' : 'the leaves are letting go'}`);
      s.read('b', `Chlorophyll ${fmt(a * 100)} % of its summer level`);
      s.read('c', `Yellow pigment ${fmt((b / 0.3) * 100)} %, new red ${fmt((e / 0.8) * 100)} %${gone ? `, ${gone} leaves down` : ''}`);
      s.read('d', a > 0.6 ? 'Green' : a > 0.25 ? 'Turning' : e > 0.3 ? 'Red and orange' : 'Yellow and brown');
    },
    chart(ctx, w, h, c) {
      const x = 44, W = w - 60, g = [], y = [], r = []; for (let i = 0; i <= 75; i++) { g.push([i, chl(i)]); y.push([i, car(i) / 0.3]); r.push([i, ant(i, p.kind, p.sunny) / 0.8]); }
      plot(ctx, { x, y: 12, w: W, h: h - 36, xmin: 0, xmax: 75, ymin: 0, ymax: 1.12, c, grid: 2, series: [{ data: g, color: c.good, width: 2.2 }, { data: y, color: c.warn || c.hot, width: 2, dash: [5, 3] }, { data: r, color: c.hot, width: 2.2 }] });
      const X = x + (clamp(shown, 0, 75) / 75) * W; ctx.fillStyle = c.ink; ctx.fillRect(X, 12, 1.5, h - 36);
      label(ctx, 'green', x + 6, 24, { color: c.good, size: 12 }); label(ctx, 'yellow', x + 52, 24, { color: c.warn || c.hot, size: 12 }); label(ctx, 'red', x + 112, 24, { color: c.hot, size: 12 });
      for (const [d, n] of [[0, '1 Sept'], [30, '1 Oct'], [61, '1 Nov'], [75, '15 Nov']]) label(ctx, n, x + (d / 75) * W, h - 5, { color: c.muted, size: 11, align: d === 75 ? 'right' : d === 0 ? 'left' : 'center' });
    },
  };
}
