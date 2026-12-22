// Three things a plant does without a single moving part: lift water to the crown, lean towards the
// light, and take its leaves apart in autumn.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { leaf as leafProp, person, house } from '../sim/props.js';

const MPA = 0.00981; // megapascals of pressure for every metre of water lifted

export default {
  id: 'plants',
  label: 'A tall tree cut open to its water pipes, a seedling leaning into a lamp, and a branch turning in autumn',
  mood: 'sky',
  shadow: 6,
  views: {
    home: { from: [1.5, 3.1, 12.4], at: [0.4, 2.45, 0] },
    tree: { from: [1.5, 3.1, 12.4], at: [0.4, 2.45, 0] },
    lens: { from: [-2.4, 2.4, 3.5], at: [-2.45, 2.35, 0.5] },
    under: { from: [2.45, 4.35, 3.4], at: [2.2, 4.5, 0.35] },
    foot: { from: [1.1, 1.1, 4], at: [0.3, 0.75, 0] },
    bend: { from: [0.5, 2.1, 6.8], at: [-0.15, 1.9, 0] },
    cells: { from: [-0.3, 2.3, 2.6], at: [-0.42, 2.02, 0] },
    autumn: { from: [0.2, 2.45, 6.2], at: [0.1, 2.15, 0] },
    inside: { from: [-2.2, 1.45, 3], at: [-2.5, 1.33, 0] },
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
    pore: { title: 'Pores', text: 'Mostly on the underside. Two guard cells open a slit to let carbon dioxide in, and water vapour leaves through it.' },
    column: { title: 'An unbroken thread', text: 'Water molecules hold on to each other. The whole column hangs together, so pulling at the top lifts the bottom.' },
    dark: { title: 'A growing substance', text: 'Auxin gathers on the shaded side. Cells there stretch more, so that side grows longer and the stem leans over.' },
    leaf: { title: 'Green on top of yellow', text: 'The yellow was in the leaf all summer. You only see it once the green is taken apart and carried away.' },
  },
  anchors: ['pore', 'column', 'thread', 'foot', 'dark', 'tip', 'leaf', 'cell', 'break'],

  build(s) {
    s.ground(0, 'grass');
    const scenes = { tree: trunk(s), bend: bending(s), autumn: autumn(s) }, { p } = s;
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, day: (v) => scenes.autumn.jump(v) },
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
  const VX = [-0.22, 0, 0.22], pipes = VX.map((x) => take(s.cyl(0.08, 1, 'glass', { at: [x, 0.5, 0.14], opacity: 0.35, open: true, side: 'double', cast: false })));
  const PER = 16, NB = PER * 3, beads = take(s.many('ball', NB, 'water', { r: 0.062, cast: false })), links = take(s.many(new T.CylinderGeometry(0.03, 0.03, 1, 8), NB, 'water', { cast: false, opacity: 0.8 }));
  const crown = take(s.group(s.blob(0.95, 'leaf', { bump: 0.18, seed: 2 }), s.blob(0.62, 'leaf', { bump: 0.18, seed: 5, at: [0.75, -0.3, 0.1] }), s.blob(0.58, 'leaf', { bump: 0.18, seed: 7, at: [-0.72, -0.25, -0.1] })));
  // one leaf held so that its underside faces you, with three pores that open and close
  const big = take(leafProp(s, { size: 2.1, name: 'leaf' })); big.rotation.set(-1.28, 0, 0.12);
  const PL = [[0.34, 0.055], [0.56, -0.085], [0.76, 0.06]], guards = PL.map(([x, z]) => {
    const g = s.group(), hole = s.ball(0.05, 'ink', { cast: false }), a = s.capsule(0.042, 0.17, 'grass'), b = s.capsule(0.042, 0.17, 'grass');
    hole.scale.set(1, 0.3, 1.5); a.rotation.x = Math.PI / 2; b.rotation.x = Math.PI / 2; g.add(hole, a, b); g.position.set(x, -0.02, z); g.rotation.y = x;
    g.set = (o) => { a.position.x = 0.042 + 0.042 * o; b.position.x = -(0.042 + 0.042 * o); hole.scale.x = 0.25 + 1.1 * o; };
    big.add(g); return g;
  });
  const NV = 18, vapour = take(s.many('ball', NV, 'foam', { r: 0.062, cast: false, opacity: 0.8 }));
  // the magnifying lens: four water molecules holding hands
  const lens = take(s.group(s.cyl(0.8, 0.03, 'white', { rot: [Math.PI / 2, 0, 0], opacity: 0.3, cast: false }), s.ring(0.81, 0.04, 'steel')));
  lens.position.set(-2.45, 2.35, 0.5);
  const NM = 3, mol = Array.from({ length: NM }, () => { const g = s.group(s.ball(0.125, 'water'), s.ball(0.065, 'foam', { at: [0.105, 0.105, 0.02] }), s.ball(0.065, 'foam', { at: [-0.115, 0.08, 0.02] })); lens.add(g); return g; });
  const bonds = take(s.many('ball', 8, 'steel', { r: 0.032, cast: false }));
  s.label('one thread of water, magnified', () => root.visible && [-2.45, 1.43, 0.5], { side: 'bottom' });
  const mark = take(s.ring(0.5, 0.04, 'hot', { rot: [Math.PI / 2, 0, 0] }));
  const who = take(person(s, { h: 1.7, shirt: 'hot' })), home = take(house(s, { w: 1.6, h: 1, d: 1.2, wall: 'bone', roof: 'brick' }));
  s.label('what a pump could lift', () => root.visible && mark.visible && [0.55, mark.position.y, 0.1], { side: 'right' });
  const V = Array.from({ length: NV }, () => ({ u: -1, i: 0 })), ID = new T.Quaternion(), dir = new T.Vector3(), wp = new T.Vector3();
  let u = 0, u2 = 0, gust = 0, clock = 0, open = 1; const rand = s.rng(5);
  const flow = () => (p.pores ? 1 : 0) * (p.damp ? 0.35 : 1) * (1 + gust);
  const litres = () => 5 * p.height * flow();
  const pull = () => p.height * MPA * (1 + 0.95 * flow());
  s.anchor('pore', () => root.visible && guards[1].getWorldPosition(wp).clone().add(dir.set(0, 0, 0.12)));
  s.anchor('column', () => root.visible && [0.22, HU(p.height) * 0.42, 0.25]);
  s.anchor('thread', () => root.visible && [lens.position.x + 0.06, lens.position.y + 0.42, lens.position.z + 0.12]);
  s.anchor('foot', () => root.visible && [0.3, mark.position.y + 0.05, 0.45]);
  return {
    root, reset() { s.set('height', 60); s.set('pores', true); s.set('damp', false); gust = 0; },
    gust() { gust = 0.7; },
    update(dt, t) {
      gust = Math.max(0, gust - dt * 0.22); const H = HU(p.height), f = flow(), m = H / p.height; // units per metre
      bole.scale.y = H; bole.position.y = H / 2; back.scale.y = H; back.position.y = H / 2; for (const q of pipes) { q.scale.y = H; q.position.y = H / 2; }
      crown.position.set(0, H + 0.45, 0); crown.scale.setScalar(0.8 + 0.3 * (p.height / 120));
      big.position.set(1.65, H + 0.1, 0.35); big.scale.setScalar(2.1 * 0.62);
      open += ((p.pores ? 1 : 0) - open) * Math.min(1, dt * 3); guards.forEach((g) => g.set(open));
      mark.position.y = Math.min(H - 0.2, 10 * m); mark.visible = p.height > 12;
      who.scale.setScalar(clamp(1.7 * m, 0.04, 1.2)); who.position.set(1.05, 0, 1.35); who.rotation.y = -0.6;
      home.scale.setScalar(clamp(5 * m, 0.08, 2.2)); home.position.set(1.95, 0, 1.2); home.rotation.y = -0.35;
      u = (u + dt * (0.05 + 0.5 * f)) % 1;
      const gap = (H - 0.25) / PER;
      for (let i = 0; i < NB; i++) { const lane = i % 3, k = Math.floor(i / 3), y = 0.12 + (((k + u) % PER) + 0.02) * gap; beads.at(i, VX[lane], y, 0.14); links.turn(i, VX[lane], y + gap / 2, 0.14, [1, gap * 0.78, 1], ID); }
      beads.done(); links.done();
      dir.set(0, -1, 0).applyQuaternion(big.quaternion);
      V.forEach((v, i) => { if (v.u < 0) { if (open > 0.5 && rand() < dt * 7 * f) { v.u = 0; v.i = Math.floor(rand() * 3); } else { vapour.hide(i); return; } } v.u += dt * 0.6; if (v.u > 1) { v.u = -1; vapour.hide(i); return; } guards[v.i].getWorldPosition(wp); vapour.at(i, wp.x + dir.x * v.u * 1.1 + 0.12 * Math.sin(i + t), wp.y + dir.y * v.u * 1.1 + 0.1 * v.u, wp.z + dir.z * v.u * 1.1, 1 - v.u * 0.65); });
      vapour.done();
      u2 = (u2 + dt * (0.03 + 0.22 * f)) % 1;
      mol.forEach((g, i) => { g.position.set(0.03 * Math.sin(t + i), -0.52 + (((i + u2) % NM) / NM) * 1.1, 0.06); g.rotation.z = 0.18 * Math.sin(t * 0.7 + i); });
      const ord = [...mol].sort((a, b) => a.position.y - b.position.y);
      for (let i = 0; i < 8; i++) { const k = i < 4 ? 0 : 1, a = ord[k], b = ord[k + 1], q = ((i % 4) + 1) / 5; if (b.position.y - a.position.y > 0.6) { bonds.hide(i); continue; } bonds.at(i, lens.position.x + a.position.x + (b.position.x - a.position.x) * q, lens.position.y + a.position.y + 0.1 + (b.position.y - a.position.y - 0.02) * q, lens.position.z + 0.08, 1); }
      bonds.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${p.height} m tall${gust > 0.05 ? ', dry wind' : p.damp ? ', damp still air' : ''}`);
      s.read('b', p.pores ? `About ${fmt(litres())} litres of water a day` : 'Pores shut: no water lost, and no food made either');
      s.read('c', `Pull at the top: ${fmt(pull(), 2)} MPa (${fmt(pull() / 0.1, 1)} atmospheres)`);
      s.read('d', !p.pores ? 'The threads hang still: nothing is moving' : pull() > 2.2 ? 'Close to the pull at which threads snap' : p.height > 115 ? 'Taller than any tree ever measured' : `A pump could lift water 10 m. This tree lifts it ${fmt(p.height / 10, 1)} times as far.`);
    },
    chart(ctx, w, h, c) {
      const x = 60, W = w - 76, H = p.height, top = -pull(), lo = Math.min(-2.6, top - 0.2), data = [];
      for (let i = 0; i <= 40; i++) { const mm = (i / 40) * H; data.push([mm, -mm * MPA * (1 + 0.95 * flow())]); }
      plot(ctx, { x, y: 12, w: W, h: h - 36, xmin: 0, xmax: Math.max(20, H), ymin: lo, ymax: 0.25, c, grid: 2, series: [{ data: [[0, -0.1], [Math.max(20, H), -0.1]], color: c.muted, width: 1.2, dash: [4, 4] }, { data, color: c.hot, width: 2.4 }] });
      const dashY = 12 + (h - 36) * (0.35 / (0.25 - lo));
      label(ctx, 'all a vacuum pump could do', x + W - 4, dashY - 5, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'pressure in the water', x + 6, h - 32, { color: c.hot, size: 12 });
      label(ctx, '0', x - 6, 24, { color: c.muted, size: 11, align: 'right' }); label(ctx, `${fmt(top, 1)} MPa`, x - 6, h - 30, { color: c.muted, size: 11, align: 'right' });
      label(ctx, `${H} m up`, x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'roots', x, h - 5, { color: c.muted, size: 11 });
    },
  };
}

// ---------- 2. leaning to the light ----------

function bending(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NS = 13, SEG = 0.185, R = 0.085, MAXB = 0.95;
  take(s.cyl(0.42, 0.44, 'brick', { top: 0.34, at: [0, 0.22, 0] })); take(s.disc(0.35, 'soil', { at: [0, 0.44, 0] }));
  const cells = take(s.many(new T.CapsuleGeometry(R * 0.78, 1, 4, 12), NS * 2, 'grass')), AUX = 66, aux = take(s.many('ball', AUX, 'orange', { r: 0.03, cast: false, glow: 0.25 }));
  const tipG = take(s.group(leafProp(s, { size: 0.66, name: 'grass' }), leafProp(s, { size: 0.66, name: 'grass' })));
  tipG.children[0].rotation.y = 0.55; tipG.children[1].rotation.y = Math.PI - 0.55;
  const lamps = { left: [-2.3, 2, 0.4], right: [2.3, 2, 0.4], above: [0, 3.5, 0.4] }, lamp = take(s.ball(0.3, 'sun', { glow: 0.95, cast: false }));
  const NR = 7, rays = take(s.many(new T.CylinderGeometry(0.009, 0.009, 1, 6), NR, 'sun', { cast: false, opacity: 0.4 }));
  const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), P = [], L = [], Rr = [];
  let bend = 0, hours = 0, clock = 0, side = -1, flowT = 0;
  const want = () => (p.lamp === 'above' ? 0 : p.lamp === 'left' ? -1 : 1);
  const shape = () => {
    P.length = 0; L.length = 0; Rr.length = 0; let x = 0, y = 0.42;
    for (let i = 0; i <= NS; i++) { const k = i < 4 ? 0 : (i - 3) / (NS - 3), a = bend * k * k, nx = Math.cos(a), ny = -Math.sin(a); P.push([x, y, a]); L.push([x + nx * R, y + ny * R]); Rr.push([x - nx * R, y - ny * R]); x += Math.sin(a) * SEG; y += Math.cos(a) * SEG; }
  };
  const seg = (n, A, B, tone) => { v.set(B[0] - A[0], B[1] - A[1], 0); const len = v.length(); q.setFromUnitVectors(up, v.clone().normalize()); cells.turn(n, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0, [1, Math.max(0.02, len - 0.055), 1], q); cells.tint(n, tone); };
  const pale = s.tone('grass'), deep = s.tone('leaf');
  shape(); // the anchors below need the stem before the first update
  const darkFlank = () => (side < 0 ? L : Rr);
  s.anchor('dark', () => root.visible && [darkFlank()[9][0] + (side < 0 ? 0.12 : -0.12), darkFlank()[9][1], 0.14]);
  s.anchor('tip', () => root.visible && [tipG.position.x, tipG.position.y + 0.1, 0.1]);
  return {
    root, reset() { bend = 0; hours = 0; s.set('lamp', 'left'); }, wait(n) { hours += n; },
    update(dt, t) {
      const w = want(); if (w) side = w;
      bend += (w * MAXB - bend) * Math.min(1, dt * (hours > 0 ? 1.15 : 0.02));
      if (hours > 0) hours = Math.max(0, hours - dt * 1.4);
      shape();
      for (let i = 0; i < NS; i++) { seg(i, L[i], L[i + 1], side < 0 ? deep : pale); seg(NS + i, Rr[i], Rr[i + 1], side < 0 ? pale : deep); }
      cells.done();
      tipG.position.set(P[NS][0], P[NS][1] + 0.04, 0); tipG.rotation.z = -bend;
      // auxin: about two thirds of it travels down the shaded flank
      flowT = (flowT + dt * 0.18) % 1;
      const dark = w ? Math.round(AUX * 0.67) : AUX / 2, out = side < 0 ? 1 : -1;
      for (let i = 0; i < AUX; i++) {
        const onDark = i < dark, lane = onDark === side < 0 ? L : Rr, n = onDark ? dark : AUX - dark, m = onDark ? i : i - dark;
        // Evenly along the flank, in three loose files, so that every dot can be seen and counted.
        const k = (1 - (((m + 0.5) / n + flowT) % 1)) * NS, a = Math.min(NS - 1, Math.floor(k)), u = k - a, file = (m % 3) * 0.045 + 0.02;
        aux.at(i, lerp(lane[a][0], lane[a + 1][0], u) + (onDark ? out : -out) * file, lerp(lane[a][1], lane[a + 1][1], u), 0.13 - (m % 3) * 0.05);
      }
      aux.done();
      const LP = lamps[p.lamp]; lamp.position.set(...LP);
      for (let i = 0; i < NR; i++) { const j = Math.floor((i / NR) * (NS - 2)) + 2, [x, y] = P[j]; v.set(x - LP[0], y - LP[1], 0); const len = v.length(); q.setFromUnitVectors(up, v.clone().normalize()); rays.turn(i, (x + LP[0]) / 2, (y + LP[1]) / 2, 0.42, [1, len * 0.82, 1], q); }
      rays.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      const deg = (Math.abs(bend) * 180) / Math.PI, share = w ? 67 : 50;
      s.read('a', hours > 0.05 ? 'Growing, hour by hour' : p.lamp === 'above' ? 'Light from straight above' : `Light from the ${p.lamp}`);
      s.read('b', `Leaning ${fmt(deg)}°${p.lamp === 'above' ? ' from upright' : ' towards the lamp'}`);
      s.read('c', w ? `Auxin: ${share} % of it on the shaded side` : 'Auxin: evenly spread, both sides alike');
      s.read('d', !w ? 'Light all round, so it grows straight up' : deg < 8 ? 'Nothing visible yet' : deg < 30 ? 'The shaded side is getting longer' : 'The shaded flank is clearly the longer one');
    },
    chart(ctx, w, h, c) {
      const x = 48, W = w - 64, data = []; for (let i = 0; i <= 60; i++) { const t2 = (i / 60) * 8; data.push([t2, ((MAXB * 180) / Math.PI) * (1 - Math.exp(-t2 / 2.2))]); }
      const now = (Math.abs(bend) * 180) / Math.PI;
      plot(ctx, { x, y: 12, w: W, h: h - 36, xmin: 0, xmax: 8, ymin: 0, ymax: 60, c, grid: 2, series: [{ data, color: c.muted, width: 1.3, dash: [4, 4] }, { data: data.filter((d) => d[1] <= now + 0.01), color: c.hot, width: 2.6 }] });
      label(ctx, 'how far a seedling leans', x + 6, 24, { color: c.hot, size: 12 });
      label(ctx, '60°', x - 6, 24, { color: c.muted, size: 11, align: 'right' });
      for (const t2 of [0, 2, 4, 6, 8]) label(ctx, t2 ? `${t2} h` : '0', x + (t2 / 8) * W, h - 5, { color: c.muted, size: 11, align: t2 === 8 ? 'right' : 'center' });
    },
  };
}

// ---------- 3. autumn colours ----------

const chl = (d) => (d < 18 ? 1 : Math.exp(-(d - 18) / 12));
const car = (d) => 0.3 * (d < 50 ? 1 : Math.exp(-(d - 50) / 25));
const ant = (d, kind, sunny) => { const A = kind === 'maple' ? (sunny ? 0.8 : 0.3) : sunny ? 0.12 : 0.05; return d < 22 ? 0 : A * (1 - Math.exp(-(d - 22) / 9)); };

function autumn(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NL = 5, col = new T.Color(), col2 = new T.Color();
  take(s.tube([[-3, 2.75, 0], [-1, 3, -0.05], [1.2, 3.1, -0.05], [3, 3.05, -0.1]], 0.1, 'darkwood'));
  const AT = Array.from({ length: NL }, (_, i) => { const u = (i + 0.5) / NL; return [-2.75 + u * 5.6, 2.86 + u * 0.3 - (i % 2) * 0.12]; });
  const leaves = AT.map(([x, y], i) => {
    const g = take(s.group()), blade = leafProp(s, { size: 1.3, name: 'leaf' });
    blade.children[0].material = blade.children[0].material.clone(); blade.children[1].material = blade.children[1].material.clone();
    for (let k = 0; k < 6; k++) { const f = 0.22 + (k % 3) * 0.2, sgn = k < 3 ? 1 : -1, vn = s.cyl(0.012, 0.3, 'leaf', { at: [f + 0.1, 0.022, sgn * 0.11], rot: [0, 0, Math.PI / 2 - sgn * 0.9] }); vn.material = blade.children[1].material; blade.add(vn); }
    blade.position.set(0.12, 0, 0); g.add(blade); g.blade = blade;
    const brk = s.cyl(0.05, 0.05, 'brown', { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }); g.add(brk); g.brk = brk;
    g.position.set(x, y - 0.08, 0.26); g.rotation.set(Math.PI / 2, 0, -0.45 - (i % 3) * 0.42);
    take(s.disc(0.055, 'darkwood', { at: [x, y - 0.07, 0.17], rot: [-1.1, 0, 0] }));
    return g;
  });
  const cellG = take(s.group(s.box(1.5, 1.1, 0.7, 'foam', { r: 0.12, opacity: 0.35, side: 'double', cast: false }))); cellG.position.set(-2.5, 1.35, 0.4);
  const NC = 7, chlo = take(s.many(new T.SphereGeometry(0.15, 16, 10).scale(1, 0.55, 1), NC, 'leaf')), reds = take(s.many('ball', 10, 'red', { r: 0.075, cast: false }));
  const CP = Array.from({ length: NC }, (_, i) => [-2.5 + ((i % 4) - 1.5) * 0.33, 1.35 + (Math.floor(i / 4) - 0.5) * 0.4, 0.4 + ((i % 3) - 1) * 0.18]);
  s.label('one cell of the leaf', () => root.visible && [-2.5, 0.68, 0.4], { side: 'bottom' });
  const fall = new Float32Array(NL), G = s.tone('leaf'), Y = s.tone('yellow'), RD = s.tone('red'), BR = s.tone('brown');
  let shown = 0, clock = 0;
  const colour = (d, c = col) => { const a = chl(d) ** 1.3 * 2.2, b = car(d) * 0.95, e = ant(d, p.kind, p.sunny) * 1.4, tot = a + b + e + 0.2; return c.setRGB((G.r * a + Y.r * b + RD.r * e + BR.r * 0.2) / tot, (G.g * a + Y.g * b + RD.g * e + BR.g * 0.2) / tot, (G.b * a + Y.b * b + RD.b * e + BR.b * 0.2) / tot); };
  const when = (i) => 60 + i * 3.2 + (p.sunny ? 2 : 0);
  s.anchor('leaf', () => root.visible && leaves[2].localToWorld(new T.Vector3(0.74, 0.04, 0.05)));
  s.anchor('break', () => { if (!root.visible) return false; let b = 0, best = -99, low = 9; for (let i = 0; i < NL; i++) { const k = shown - when(i); if (fall[i] < 0.25 && k > best) { best = k; b = i; } if (fall[i] < low) { low = fall[i]; if (best < -98) b = i; } } return leaves[b].localToWorld(new T.Vector3(0.02, 0.05, 0.16)); });
  s.anchor('cell', () => root.visible && [CP[1][0], CP[1][1] + 0.2, CP[1][2] + 0.1]);
  return {
    root, reset() { s.set('day', 0); s.set('kind', 'maple'); s.set('sunny', true); }, jump(v) { if (Math.abs(v - shown) > 9) shown = v; },
    update(dt, t) {
      shown += clamp(p.day - shown, -24, 24) * Math.min(1, dt * 1.6);
      const d = shown; colour(d); col2.copy(col).multiplyScalar(0.72);
      leaves.forEach((g, i) => {
        const drop = clamp((d - when(i)) / 2.5, 0, 1);
        fall[i] += (drop * (AT[i][1] - 0.08) - fall[i]) * Math.min(1, dt * 1.6);
        g.position.set(AT[i][0] + drop * 0.5 * ((i % 3) - 1), AT[i][1] - 0.08 - fall[i], 0.26 + drop * 0.25);
        g.rotation.set(Math.PI / 2 - drop * 1.3, drop * 2.2, -0.45 - (i % 3) * 0.42 + 0.08 * Math.sin(t * 0.8 + i) + drop * 0.9);
        g.blade.children[0].material.color.copy(col); g.blade.children[1].material.color.copy(col2);
        g.brk.material.color.copy(col).lerp(BR, clamp((d - when(i) + 9) / 9, 0, 1)); g.brk.scale.setScalar(1 + clamp((d - when(i) + 9) / 9, 0, 1) * 0.6);
      });
      CP.forEach(([x, y, z], i) => { const a = chl(d); chlo.at(i, x, y, z, 1); chlo.tint(i, col2.copy(G).lerp(Y, 1 - a)); });
      chlo.done(); colour(d);
      const nR = Math.round(10 * (ant(d, p.kind, p.sunny) / 0.8));
      for (let i = 0; i < 10; i++) { if (i < nR) reds.at(i, -2.5 + Math.cos(i * 2.4) * 0.55, 1.35 + Math.sin(i * 1.7) * 0.36, 0.66); else reds.hide(i); } reds.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      const a = chl(d), b = car(d), e = ant(d, p.kind, p.sunny), gone = fall.filter((f) => f > 0.5).length;
      s.read('a', `${Math.round(d)} days in: ${d < 18 ? 'still full summer' : d < 50 ? 'the green is being taken apart' : 'the leaves are letting go'}`);
      s.read('b', `Chlorophyll ${fmt(a * 100)} % of its summer level`);
      s.read('c', `Yellow pigment ${fmt((b / 0.3) * 100)} %, new red ${fmt((e / 0.8) * 100)} %${gone ? `, ${gone} leaf${gone > 1 ? 'ves' : ''} down` : ''}`);
      s.read('d', a > 0.6 ? 'Green' : a > 0.25 ? 'Turning' : e > 0.3 ? 'Red and orange' : 'Yellow and brown');
    },
    chart(ctx, w, h, c) {
      const x = 48, W = w - 64, g = [], y = [], r = []; for (let i = 0; i <= 75; i++) { g.push([i, chl(i)]); y.push([i, car(i) / 0.3]); r.push([i, ant(i, p.kind, p.sunny) / 0.8]); }
      plot(ctx, { x, y: 12, w: W, h: h - 36, xmin: 0, xmax: 75, ymin: 0, ymax: 1.12, c, grid: 2, series: [{ data: g, color: c.good, width: 2.2 }, { data: y, color: c.warn || c.hot, width: 2, dash: [5, 3] }, { data: r, color: c.hot, width: 2.2 }] });
      const X = x + (clamp(shown, 0, 75) / 75) * W; ctx.fillStyle = c.ink; ctx.fillRect(X, 12, 1.5, h - 36);
      label(ctx, 'green', x + 6, h - 32, { color: c.good, size: 12 }); label(ctx, 'yellow', x + 52, h - 32, { color: c.warn || c.hot, size: 12 }); label(ctx, 'red', x + 108, h - 32, { color: c.hot, size: 12 });
      label(ctx, 'all of it', x - 6, 24, { color: c.muted, size: 11, align: 'right' });
      for (const [d, n] of [[0, '1 Sept'], [30, '1 Oct'], [61, '1 Nov'], [75, '15 Nov']]) label(ctx, n, x + (d / 75) * W, h - 5, { color: c.muted, size: 11, align: d === 75 ? 'right' : d === 0 ? 'left' : 'center' });
    },
  };
}
