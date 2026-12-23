// Three things a plant does without a single moving part: lift water to the crown, lean towards the
// light, and take its leaves apart in autumn.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { house, leaf as leafProp, person, tree as treeProp } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const MPA = 0.00981; // megapascals of pressure for every metre of water lifted

export default {
  id: 'plants',
  label: 'A tall tree cut open to its water pipes, a seedling leaning into a lamp, and a branch turning in autumn',
  mood: 'sky',
  shadow: 6,
  views: {
    home: { from: [1.5, 3.2, 13], at: [0.35, 2.62, 0] },
    tree: { from: [1.5, 3.2, 13], at: [0.35, 2.62, 0] },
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
  readouts: { a: 'Now', b: { tree: 'Water', bend: 'Lean', autumn: 'Green' }, c: { tree: 'Pull', bend: 'Auxin', autumn: 'Yellow and red' }, d: 'What you see' },
  chart: { height: 140, label: 'Pressure up the trunk, bend over hours, or pigments over the autumn' },
  notes: {
    pore: { title: 'Pores', text: 'Mostly on the underside. Two guard cells open a slit to let carbon dioxide in, and water vapour leaves through it.' },
    column: { title: 'An unbroken thread', text: 'Water molecules hold on to each other. The whole column hangs together, so pulling at the top lifts the bottom.' },
    dark: { title: 'A growing substance', text: 'Auxin gathers on the shaded side. Cells there stretch more, so that side grows longer and the stem leans over.' },
    leaf: { title: 'Green on top of yellow', text: 'The yellow was in the leaf all summer. You only see it once the green is taken apart.' },
  },
  anchors: ['pore', 'column', 'thread', 'foot', 'dark', 'tip', 'leaf', 'cell', 'break'],

  build(s) {
    s.ground(-0.36);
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

const TAU = Math.PI * 2;
/** A net of triangles (P corners, I triangles, C a colour per corner); several nets as one. */
const net = (s, P, I, C) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new s.THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const merged = (s, list) => s.THREE.mergeGeometries(list.map((g) => { const h = new s.THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) if (k !== 'color' || list.every((q) => q.attributes.color)) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index || Array.from({ length: g.attributes.position.count }, (_, i) => i)); return h; }));
/** A round piece of meadow with its soil, top at y = 0; tufts keep clear of the places in `free` [x, z, radius]. */
function meadow(s, r, free = []) {
  const rand = s.rng(23), blades = []; for (let k = 0; k < 7; k++) { const a = k * 0.9, l = 0.13 + 0.07 * Math.sin(k * 2.3), c = Math.cos(a), d = Math.sin(a), w = 0.009; blades.push(net(s, [-d * w, 0, c * w, d * w, 0, -c * w, c * l * 0.25 - d * w * 0.8, l * 0.65, d * l * 0.25 + c * w * 0.8, c * l * 0.25 + d * w * 0.8, l * 0.65, d * l * 0.25 - c * w * 0.8, c * l * 0.6, l, d * l * 0.6], [0, 1, 2, 1, 3, 2, 2, 3, 4], [0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 1, 1, 1, 1, 1, 1, 1.25, 1.2, 1])); }
  const n = s.low ? 90 : 420, tufts = s.many(merged(s, blades), n, 'grass', { vertexColors: true, side: 'double', cast: false, rough: 0.8 }), q = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0), tones = ['grass', 'leaf', 'grass'].map((t, i) => s.tone(t).lerp(s.tone('yellow'), i * 0.12));
  for (let i = 0; i < n; i++) { const a = rand() * TAU, d = r * Math.sqrt(rand()) * 0.98, x = Math.cos(a) * d, z = Math.sin(a) * d; if (free.some(([fx, fz, fr]) => Math.hypot(x - fx, z - fz) < fr)) tufts.hide(i); else tufts.turn(i, x, -0.005, z, rand.range(0.6, 1.25), q.setFromAxisAngle(up, rand() * 6)).tint(i, tones[i % 3]); } tufts.done();
  return s.group(s.lathe([[0, -0.36], [r - 0.35, -0.36], [r - 0.08, -0.22], [r, -0.06], [r - 0.02, -0.004]], 'soil', { seg: 72, texSize: 0.9 }), s.lathe([[r, -0.05], [r + 0.015, -0.02], [r - 0.04, 0], [0, 0]], 'grass', { seg: 72, texSize: 1.1 }), tufts.mesh);
}

// ---------- 1. water up a tree ----------

function trunk(s) {
  const { p, THREE: T } = s, { root, take } = own(s), HU = (h) => 4 + 0.9 * (h / 120);
  // The trunk, 1 high and then stretched: bark outside, open to the front; it widens towards the roots.
  const flare = (v) => 0.36 + 0.09 * (1 - v) + 0.2 * Math.exp(-v * 16), shellNet = (r0, wave) => { const nu = s.low ? 20 : 64, nv = s.low ? 20 : 60, P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = (j / nv) ** 1.7, a = Math.PI + (i / nu) * Math.PI, r = flare(v) * r0 * (1 + wave * (0.05 * Math.sin(a * 13 + 3 * v) + 0.03 * Math.sin(a * 29 - 5 * v) + 0.22 * Math.exp(-v * 16) * Math.sin(a * 4 + 1))); P.push(r * Math.cos(a), v, r * Math.sin(a)); if (i < nu && j < nv) { const q = j * (nu + 1) + i; I.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } } return net(s, P, I); };
  const strip = (from, to, z) => { const P = [], I = [], n = 60; for (let j = 0; j <= n; j++) { const v = (j / n) ** 1.7, r = flare(v); P.push(r * from, v, z, r * to, v, z); if (j < n) I.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); } return net(s, P, I); };
  const bole = take(s.group(s.mesh(shellNet(1.06, 1), 'bark', { side: 'double', texSize: 0.7 }), s.mesh(merged(s, [strip(-1.1, -0.95, 0.004), strip(0.95, 1.1, 0.004)]), 'darkwood', { side: 'double', cast: false, texSize: 0.6 }), s.mesh(strip(-0.96, 0.96, 0), s.tone('wood').lerp(s.tone('white'), 0.45), { tex: 'wood', texSize: 1.6, cast: false }), s.mesh(strip(-0.16, 0.16, 0.006), s.tone('wood').lerp(s.tone('red'), 0.12), { tex: 'wood', texSize: 1.6, cast: false })));
  take(meadow(s, 3.5, [[0, 0, 0.75], [1.05, 1.35, 0.25], [1.95, 1.2, 0.6]])).position.set(0.2, 0, 0.1);
  take(s.group(...[[2.4, 0.95], [3.4, 1.15], [4.2, 1.0], [5.1, 1.2], [5.9, 0.9], [0.5, 0.75], [2.75, 0.75]].map(([a, l]) => s.loft([[0.42, 0.16, 0.12], [0.62, 0.05, 0.1], [0.62 + l * 0.45, 0.0, 0.07], [0.62 + l * 0.8, -0.05, 0.045]].map(([d, y, r], i) => ({ at: [Math.cos(a + 0.12 * i * Math.sin(a * 7)) * d, y, -Math.sin(a + 0.12 * i * Math.sin(a * 7)) * d], r })), 'bark', { seg: 14, texSize: 0.7 }))));
  const VX = [-0.22, 0, 0.22], pipes = VX.map((x) => take(s.cyl(0.08, 1, 'glass', { at: [x, 0.5, 0.14], opacity: 0.35, open: true, side: 'double', cast: false })));
  const PER = 16, NB = PER * 3, beads = take(s.many('ball', NB, 'water', { r: 0.062, cast: false })), links = take(s.many(new T.CylinderGeometry(0.03, 0.03, 1, 8), NB, 'water', { cast: false, opacity: 0.8 }));
  // The crown: leaves of three trees grown together, on boughs that spread from the top of the trunk.
  const leaves = (h, seed, x, y, z) => { const g = treeProp(s, { h, seed }), c = g.children[0].children[1]; g.children[0].remove(g.children[0].children[0]); c.castShadow = true; g.position.set(x, y - h * 0.68, z); return g; };
  const crown = take(s.group(leaves(2.7, 1, 0, 0.12, 0), leaves(1.9, 2, 0.75, -0.2, 0.1), leaves(1.85, 3, -0.75, -0.15, -0.05), s.sculpt([[0, 0.7, 0], [0.7, 0.2, 0.1], [-0.7, 0.25, -0.05], [0.25, 0.45, -0.5], [-0.3, 0.4, 0.45]].map(([x, y, z]) => ({ limb: [[0, -0.42, -0.1], [x * 0.35, -0.12, z * 0.4 - 0.05], [x, y, z]], r: [0.2, 0.12, 0.04] })), 'bark', { cell: 0.06, melt: 0.09, texSize: 0.6 })));
  // one leaf held so that its underside faces you, with three pores that open and close
  const big = take(leafProp(s, { size: 2.1, name: 'leaf' })); big.rotation.set(-1.28, 0, 0.12);
  const PL = [[0.34, 0.055], [0.56, -0.085], [0.76, 0.06]], guards = PL.map(([x, z]) => {
    const g = s.group(), hole = s.ball(0.05, 'black', { cast: false }), bean = (k) => s.loft([[0.004, -0.142, 0.012], [0.014, -0.128, 0.028], [0.04, -0.07, 0.036], [0.05, 0, 0.038], [0.04, 0.07, 0.036], [0.014, 0.128, 0.028], [0.004, 0.142, 0.012]].map(([x, z, r]) => ({ at: [x * k, 0, z], r })), s.tone('grass').lerp(s.tone('yellow'), 0.15), { seg: 18, rough: 0.4 }), a = bean(1), b = bean(-1);
    hole.scale.set(1, 0.3, 1.75); g.add(hole, a, b); g.position.set(x, -0.02, z); g.rotation.y = x;
    g.set = (o) => { a.scale.x = b.scale.x = 0.85 + 0.75 * o; hole.scale.x = 0.1 + 0.9 * o; }; // the ends stay joined, the middles bow apart
    big.add(g); return g;
  });
  const NV = 18, vapour = take(s.many('ball', NV, 'foam', { r: 0.048, cast: false, opacity: 0.8 }));
  // the magnifying lens: four water molecules holding hands
  const lens = take(s.group(s.cyl(0.8, 0.03, 'white', { rot: [Math.PI / 2, 0, 0], opacity: 0.3, cast: false }), s.lathe([[0.79, -0.05], [0.86, -0.05], [0.88, 0], [0.86, 0.05], [0.79, 0.05], [0.79, -0.05]], 'steel', { rot: [Math.PI / 2, 0, 0], seg: 80 }), s.cyl(0.055, 0.16, 'gold', { at: [0.66, -0.66, 0], rot: [0, 0, Math.PI / 4] }), s.loft([[0.71, 0.05], [0.8, 0.075], [1.05, 0.062], [1.3, 0.085], [1.38, 0.05]].map(([d, r]) => ({ at: [d, -d, 0], r })), 'darkwood', { seg: 20 })));
  lens.position.set(-2.45, 2.35, 0.5);
  const NM = 3, mol = Array.from({ length: NM }, () => { const g = s.group(s.ball(0.135, 'water', { rough: 0.35 }), s.ball(0.08, 'white', { at: [0.1, 0.1, 0.02], rough: 0.35 }), s.ball(0.08, 'white', { at: [-0.11, 0.078, 0.02], rough: 0.35 })); lens.add(g); return g; });
  const bonds = take(s.many('ball', 8, 'steel', { r: 0.032, cast: false }));
  s.label('one thread of water, magnified', () => root.visible && [-2.45, 1.43, 0.5], { side: 'bottom' });
  const mark = take(s.ring(0.5, 0.04, 'hot', { rot: [Math.PI / 2, 0, 0] }));
  const who = take(person(s, { h: 1.7, shirt: 'hot' })), home = take(house(s, { w: 1.6, h: 1, d: 1.2, wall: 'bone', roof: 'brick' }));
  s.label('what suction can lift', () => root.visible && mark.visible && [0.55, mark.position.y, 0.1], { side: 'right' });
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
      bole.scale.y = H; for (const q of pipes) { q.scale.y = H; q.position.y = H / 2; }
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
      s.read('c', `${fmt(pull(), 2)} MPa at the top (${fmt(pull() / 0.1, 1)} atmospheres)`);
      s.read('d', !p.pores ? 'The threads hang still: nothing is moving' : pull() > 2.2 ? 'Close to the pull at which threads snap' : p.height > 115 ? 'Taller than any tree alive today' : `Suction lifts water 10 m at most. This tree lifts it ${fmt(p.height / 10, p.height % 10 ? 1 : 0)} times as far.`);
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
  take(s.box(6.4, 0.14, 2.6, 'wood', { at: [0, -0.07, 0.1] })); // table, clay pot on its saucer, crumbly soil
  take(s.lathe([[0, 0.03], [0.24, 0.03], [0.26, 0.05], [0.35, 0.36], [0.4, 0.37], [0.41, 0.48], [0.37, 0.49], [0.34, 0.41], [0, 0.4]], 'brick', { seg: 56, tex: 'plaster', texSize: 0.7 })); take(s.lathe([[0, 0], [0.38, 0], [0.45, 0.06], [0.42, 0.065], [0.36, 0.03], [0, 0.03]], 'brick', { seg: 56, tex: 'plaster', texSize: 0.7 }));
  const dirt = take(s.many(s.blob(0.05, 'soil', { bump: 0.25, seg: 1, seed: 4 }).geometry, 150, 'soil', { tex: 'soil', texSize: 0.4 })), dq = new T.Quaternion(), de = new T.Euler(); for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = 0.34 * Math.sqrt((i + 0.5) / 150); dirt.turn(i, r * Math.cos(a), 0.415 + 0.012 * Math.sin(i * 3), r * Math.sin(a), 0.7 + 0.5 * Math.abs(Math.sin(i * 5)), dq.setFromEuler(de.set(i, i * 2, i * 3))); } dirt.done();
  // A plant cell: a long soft brick with its nucleus showing through.
  const brick = (() => { const g = new T.SphereGeometry(1, s.low ? 12 : 26, s.low ? 10 : 22), at = g.attributes.position, C = []; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), k = (Math.abs(x) ** 5 + Math.abs(y) ** 8 + Math.abs(z) ** 5) ** (-1 / 6); at.setXYZ(i, x * k * 0.084, y * k * 0.5, z * k * 0.11); const near = Math.hypot(x * k * 0.084, y * k * 0.17) + (z > 0 ? 0 : 1), v = near < 0.035 ? 0.62 : 0.93 + 0.12 * Math.abs(y * k); C.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; })();
  const cells = take(s.many(brick, NS * 2, 'grass', { vertexColors: true, rough: 0.45 })), AUX = 66, aux = take(s.many('ball', AUX, 'orange', { r: 0.03, cast: false, rough: 0.4 }));
  const tipG = take(s.group(leafProp(s, { size: 0.66, name: 'grass' }), leafProp(s, { size: 0.66, name: 'grass' })));
  tipG.add(s.sculpt([{ ball: [0, -0.02, 0], r: [0.075, 0.09, 0.075] }, { limb: [[0, 0, 0], [0.02, 0.15, 0.01]], r: [0.05, 0.012] }], 'grass', { cell: 0.018, melt: 0.04, tex: false })); tipG.children[0].rotation.y = 0.55; tipG.children[1].rotation.y = Math.PI - 0.55;
  const lamps = { left: [-2.3, 2, 0.4], right: [2.3, 2, 0.4], above: [0, 3.5, 0.4] }, lamp = take(s.group(s.ball(0.17, 'sun', { glow: 0.95, cast: false }), s.lathe([[0.36, 0.1], [0.38, 0.09], [0.33, -0.1], [0.2, -0.26], [0.1, -0.31], [0.09, -0.42], [0, -0.43]], 'steel', { rough: 0.45, metal: 0.4, cast: false }), s.lathe([[0.35, 0.09], [0.31, -0.09], [0.18, -0.24], [0, -0.28]], 'white', { rough: 0.3, cast: false }), s.glow('sun', 1.5, { opacity: 0.55 }))), cord = s.rope(8, 'black', { r: 0.014 }), wire = ([x, y, z]) => { const k = Math.sign(x), a = x ? [x + k * 0.4, y + 0.05, z - 0.02] : [0, y + 0.42, z]; cord.set([a, [a[0] + k * 0.12, a[1] + 0.15, z - 0.05], [a[0] + k * 0.1, a[1] + 0.7, z - 0.1], [a[0], a[1] + 3.5, z - 0.12]]); }; root.add(cord.bodies.mesh, cord.joints.mesh);
  const NR = 7, rays = take(s.many(new T.CylinderGeometry(0.009, 0.009, 1, 6), NR, 'sun', { cast: false, opacity: 0.4 }));
  const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), P = [], L = [], Rr = [];
  let bend = 0, hours = 0, clock = 0, side = -1, flowT = 0;
  const want = () => (p.lamp === 'above' ? 0 : p.lamp === 'left' ? -1 : 1);
  const shape = () => {
    P.length = 0; L.length = 0; Rr.length = 0; let x = 0, y = 0.42;
    for (let i = 0; i <= NS; i++) { const k = i < 4 ? 0 : (i - 3) / (NS - 3), a = bend * k * k, nx = Math.cos(a), ny = -Math.sin(a); P.push([x, y, a]); L.push([x + nx * R, y + ny * R]); Rr.push([x - nx * R, y - ny * R]); x += Math.sin(a) * SEG; y += Math.cos(a) * SEG; }
  };
  const seg = (n, A, B, tone) => { v.set(B[0] - A[0], B[1] - A[1], 0); const len = v.length(); q.setFromUnitVectors(up, v.clone().normalize()); cells.turn(n, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0, [1, Math.max(0.02, len - 0.008), 1], q); cells.tint(n, tone); };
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
      const LP = lamps[p.lamp]; if (lamp.at !== p.lamp) { lamp.at = p.lamp; lamp.position.set(...LP); lamp.quaternion.setFromUnitVectors(up, v.set(-LP[0], 1.9 - LP[1] - (LP[0] ? 0 : 0.6), -0.4).normalize()); wire(LP); }
      for (let i = 0; i < NR; i++) { const j = Math.floor((i / NR) * (NS - 2)) + 2, [x, y] = P[j]; v.set(x - LP[0], y - LP[1], 0); const len = v.length(); q.setFromUnitVectors(up, v.clone().normalize()); rays.turn(i, (x + LP[0]) / 2, (y + LP[1]) / 2, 0.42, [1, len * 0.82, 1], q); }
      rays.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      const deg = (Math.abs(bend) * 180) / Math.PI, share = w ? 67 : 50;
      s.read('a', hours > 0.05 ? 'Growing, hour by hour' : p.lamp === 'above' ? 'Light from straight above' : `Light from the ${p.lamp}`);
      s.read('b', `${fmt(deg)}°${p.lamp === 'above' ? ' from upright' : ' towards the lamp'}`);
      s.read('c', w ? `${share} % of it on the shaded side` : 'Evenly spread, both sides alike');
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

/** Blade of a maple leaf, stalk at the origin, tip at +x: five pointed lobes, a vein to each of them; its shades sit in the colours. */
function maple(s) {
  const half = [[0.12, 0], [0.07, 0.09], [0.03, 0.23], [0.1, 0.22], [0.12, 0.34], [0.2, 0.27], [0.29, 0.235], [0.3, 0.33], [0.34, 0.47], [0.42, 0.42], [0.52, 0.54], [0.55, 0.42], [0.66, 0.41], [0.585, 0.3], [0.55, 0.19], [0.62, 0.155], [0.7, 0.205], [0.74, 0.13], [0.87, 0.12], [0.86, 0.055], [1.02, 0]], rim = [...half, ...half.slice(1, -1).reverse().map(([x, z]) => [x, -z])], fine = [];
  const each = s.low ? 1 : 5; rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; for (let k = 0; k < each; k++) fine.push([a[0] + ((b[0] - a[0]) * k) / each, a[1] + ((b[1] - a[1]) * k) / each]); });
  const cx = 0.36, J = s.low ? 5 : 16, n = fine.length, veins = [[1, 0], [0.52, 0.52], [0.52, -0.52], [0.11, 0.32], [0.11, -0.32]].map(([x, z]) => [0.12, 0, x, z]); for (const k of [1, -1]) for (const [a, b, c, d] of [[0.45, 0, 0.7, 0.19], [0.62, 0, 0.86, 0.11], [0.3, 0.23, 0.34, 0.44], [0.36, 0.31, 0.64, 0.4], [0.28, 0, 0.5, 0.2]]) veins.push([a, b * k, c, d * k, 1]);
  const near = (x, z, [a, b, c, d]) => { const dx = c - a, dz = d - b, t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a - dx * t, z - b - dz * t); };
  const P = [], C = [], I = []; for (let j = 0; j <= J; j++) for (let i = 0; i < n; i++) { const q = j / J, x = cx + (fine[i][0] - cx) * q, z = fine[i][1] * q; let v = 0; for (const w of veins) v = Math.max(v, (w[4] ? 0.6 : 1) * Math.exp(-((near(x, z, w) / (w[4] ? 0.008 : 0.012)) ** 2))); P.push(x, 0.05 * Math.abs(z) - 0.1 * ((x - cx) ** 2 + z * z) + 0.018 * wobble(x * 7, z * 7, 2) - 0.006 * v, z); const k = 0.92 + 0.14 * wobble(x * 5 + 1, z * 5, 6) - 0.12 * q ** 6; C.push(k + 0.5 * v, k + 0.3 * v, k + 0.25 * v); if (j < J) { const m = (i + 1) % n, o = j * n; I.push(o + i, o + n + i, o + m, o + m, o + n + i, o + n + m); } }
  return net(s, P, I, C);
}

function autumn(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NL = 5, col = new T.Color(), col2 = new T.Color();
  take(s.loft([[-3.3, 2.68, 0, 0.15], [-2.2, 2.86, 0, 0.13], [-1, 3, -0.05, 0.115], [0.1, 3.06, -0.03, 0.1], [1.2, 3.1, -0.05, 0.085], [2.2, 3.06, -0.04, 0.066], [3.1, 3.1, -0.1, 0.04], [3.5, 3.2, -0.05, 0.016]].map(([x, y, z, r]) => ({ at: [x, y, z], r })), 'bark', { seg: 22, texSize: 0.8 }));
  for (const [x, y, dx, dy, dz, l] of [[-1.7, 2.93, 0.5, 0.8, -0.2, 0.9], [-0.35, 3.04, 0.6, 0.7, 0.25, 0.75], [0.7, 3.08, 0.7, 0.75, -0.3, 0.85], [2.0, 3.07, 0.8, 0.6, 0.2, 0.7]]) { const at = (u, k = 0) => [x + dx * l * u + 0.05 * Math.sin(u * 5 + k), y + dy * l * u, dz * l * u]; take(s.loft([{ at: at(0), r: 0.05 }, { at: at(0.3), r: 0.032 }, { at: at(0.65), r: 0.024 }, { at: at(1), r: 0.012 }], 'bark', { seg: 12, texSize: 0.6 })); take(s.sculpt([{ ball: [0, 0, 0], r: [0.024, 0.05, 0.024] }, { ball: [0, 0.045, 0], r: [0.012, 0.03, 0.012] }], 'brown', { cell: 0.009, melt: 0.02, at: at(1.03) })); }
  take(meadow(s, 3.7, [[-2.5, 0.4, 0.45]])); take(s.cyl(0.03, 0.85, 'steel', { at: [-2.5, 0.42, 0.25] })); take(s.cyl(0.3, 0.06, 'darkwood', { at: [-2.5, 0.03, 0.25] }));
  const lobed = maple(s);
  const AT = Array.from({ length: NL }, (_, i) => { const u = (i + 0.5) / NL; return [-2.75 + u * 5.6, 2.86 + u * 0.3 - (i % 2) * 0.12]; });
  const HANG = [-0.85, -1.25, -1.05, -0.75, -1.35]; // how steeply each leaf hangs
  const leaves = AT.map(([x, y], i) => {
    const g = take(s.group()), blade = leafProp(s, { size: 1.3, name: 'leaf' });
    blade.children[0].material = blade.children[0].material.clone(); blade.children[1].material = blade.children[1].material.clone();
    // The same two materials dress the maple's five-pointed blade.
    const palm = s.mesh(lobed, blade.children[0].material), stalk = s.tube([[-0.16, 0.02, 0], [0, 0, 0], [0.13, 0.006, 0]], 0.012, 'leaf'); palm.castShadow = true; stalk.material = blade.children[1].material; blade.add(s.group(palm, stalk)); palm.scale.setScalar(1.12);
    blade.position.set(0.12, 0, 0); g.add(blade); g.blade = blade;
    const brk = s.cyl(0.032, 0.05, 'brown', { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }); brk.material = brk.material.clone(); g.rotation.order = 'ZXY'; g.add(brk); g.brk = brk;
    g.position.set(x, y - 0.08, 0.26); g.rotation.set(Math.PI / 2, 0, HANG[i]);
    take(s.disc(0.055, 'darkwood', { at: [x, y - 0.07, 0.17], rot: [-1.1, 0, 0] }));
    return g;
  });
  // The cell is cut open: a green wall with its soft skin inside, and in the middle a bag of water that takes up the red.
  const hoop = (w, h, r) => { const o = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 8; i++) { const a = ((a0 + i / 8) * Math.PI) / 2; o.push([sx * (w - r) + r * Math.cos(a), sy * (h - r) + r * Math.sin(a)]); } return o; };
  const plan = new T.Shape(hoop(0.8, 0.6, 0.2).map(([x, y]) => new T.Vector2(x, y))); plan.holes.push(new T.Path(hoop(0.71, 0.51, 0.15).map(([x, y]) => new T.Vector2(x, y))));
  const paleWall = s.tone('leaf').lerp(s.tone('white'), 0.4), cellG = take(s.group(s.mesh(new T.ExtrudeGeometry(plan, { depth: 0.55, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(0, 0, -0.3), paleWall, { tex: 'fabric', texSize: 0.6 }), s.extrude(hoop(0.76, 0.56, 0.18), 0.04, s.tone('leaf').lerp(s.tone('white'), 0.68), { at: [0, 0, -0.3], tex: 'bone', texSize: 0.8 }), s.tube(hoop(0.695, 0.495, 0.15).map(([x, y]) => [x, y, 0.24]), 0.022, 'skin', { closed: true, seg: 160 }))); cellG.position.set(-2.5, 1.35, 0.4);
  const bag = s.sculpt([{ ball: [0, 0, 0], r: [0.5, 0.31, 0.2] }, { ball: [0.25, 0.1, 0], r: [0.25, 0.2, 0.17] }, { ball: [-0.28, -0.08, 0], r: [0.25, 0.2, 0.17] }], 'water', { cell: 0.05, melt: 0.1, rough: 0.1, opacity: 0.4, cast: false, at: [0, 0, 0.06] }); bag.material = bag.material.clone(); bag.renderOrder = 4; cellG.add(bag); const clear = s.tone('water').lerp(s.tone('white'), 0.3);
  // Chloroplasts are lenses with darker stacks inside; they lie along the wall.
  const lens = new T.SphereGeometry(0.115, s.low ? 14 : 28, s.low ? 9 : 18).scale(1, 0.55, 0.8), lp = lens.attributes.position, LC = []; for (let i = 0; i < lp.count; i++) { const v = 0.8 + 0.3 * clamp(0.5 + 1.4 * Math.sin(lp.getX(i) * 95) * Math.cos(lp.getZ(i) * 70), 0, 1); LC.push(v, v, v); } lens.setAttribute('color', new T.Float32BufferAttribute(LC, 3));
  const NC = 11, cq = new T.Quaternion(), ce = new T.Euler(), chlo = take(s.many(lens, NC, 'leaf', { vertexColors: true, rough: 0.45 })), reds = take(s.many('ball', 10, 'red', { r: 0.05, cast: false, rough: 0.3 }));
  const CP = [[0.12, 0.4, 0.02], [-0.28, 0.4, 0], [0.47, 0.37, 0.4], [-0.56, 0.24, -0.9], [-0.6, -0.12, -1.4], [-0.42, -0.36, -2.7], [-0.05, -0.4, -3.1], [0.3, -0.4, 3.2], [0.58, -0.22, 2.0], [0.61, 0.08, 1.5], [-0.12, -0.39, 3]].slice(0, NC).map(([x, y, a]) => [-2.5 + x, 1.35 + y, 0.52, a]);
  s.label('one cell of the leaf', () => root.visible && [-2.5, 0.68, 0.4], { side: 'bottom' });
  const fall = new Float32Array(NL), G = s.tone('leaf'), Y = s.tone('yellow'), RD = s.tone('red'), BR = s.tone('brown');
  let shown = 0, clock = 0;
  const colour = (d, c = col) => { const a = chl(d) ** 1.3 * 2.2, b = car(d) * 0.95, e = ant(d, p.kind, p.sunny) * 1.4, tot = a + b + e + 0.2; return c.setRGB((G.r * a + Y.r * b + RD.r * e + BR.r * 0.2) / tot, (G.g * a + Y.g * b + RD.g * e + BR.g * 0.2) / tot, (G.b * a + Y.b * b + RD.b * e + BR.b * 0.2) / tot); };
  const when = (i) => 60 + i * 3.2 + (p.sunny ? 2 : 0);
  s.anchor('leaf', () => root.visible && leaves[2].localToWorld(new T.Vector3(0.74, 0.04, 0.05)));
  s.anchor('break', () => { if (!root.visible) return false; let b = 0, best = -99, low = 9; for (let i = 0; i < NL; i++) { const k = shown - when(i); if (fall[i] < 0.25 && k > best) { best = k; b = i; } if (fall[i] < low) { low = fall[i]; if (best < -98) b = i; } } return leaves[b].localToWorld(new T.Vector3(0.02, 0.05, 0.16)); });
  s.anchor('cell', () => root.visible && [CP[1][0], CP[1][1], CP[1][2] + 0.1]);
  return {
    root, reset() { s.set('day', 0); s.set('kind', 'maple'); s.set('sunny', true); }, jump(v) { if (Math.abs(v - shown) > 9) shown = v; },
    update(dt, t) {
      shown += clamp(p.day - shown, -24, 24) * Math.min(1, dt * 1.6);
      const d = shown; colour(d); col2.copy(col).multiplyScalar(0.72);
      leaves.forEach((g, i) => {
        const drop = clamp((d - when(i)) / 2.5, 0, 1);
        fall[i] += (drop * (AT[i][1] - 0.08) - fall[i]) * Math.min(1, dt * 1.6);
        g.position.set(AT[i][0] + drop * 0.5 * ((i % 3) - 1), AT[i][1] - 0.08 - fall[i], 0.26 + drop * 0.25);
        g.rotation.set(Math.PI / 2 - drop * 1.45, drop * 2.2 + 0.22 * (i % 2 ? 1 : -1) * (1 - drop), HANG[i] * (1 - drop) + 0.08 * Math.sin(t * 0.8 + i) * (1 - drop));
        const mapleLeaf = p.kind === 'maple'; g.blade.children[0].visible = g.blade.children[1].visible = !mapleLeaf; g.blade.children[2].visible = mapleLeaf; g.blade.children[0].material.color.copy(col); g.blade.children[1].material.color.copy(col2);
        g.brk.material.color.copy(col).lerp(BR, clamp((d - when(i) + 9) / 9, 0, 1)); g.brk.scale.setScalar(1 + clamp((d - when(i) + 9) / 9, 0, 1) * 0.6);
      });
      bag.material.color.copy(clear).lerp(RD, clamp(ant(d, p.kind, p.sunny) / 0.8, 0, 1)); bag.material.opacity = 0.4 + 0.25 * clamp(ant(d, p.kind, p.sunny) / 0.8, 0, 1); CP.forEach(([x, y, z, tilt], i) => { const a = chl(d); chlo.turn(i, x, y, z, 0.55 + 0.45 * Math.max(a, 0.6), cq.setFromEuler(ce.set(0.5, 0, tilt))); chlo.tint(i, col2.copy(G).lerp(Y, 1 - a)); });
      chlo.done(); colour(d);
      const nR = Math.round(10 * (ant(d, p.kind, p.sunny) / 0.8));
      for (let i = 0; i < 10; i++) { if (i < nR) reds.at(i, -2.5 + Math.cos(i * 2.4) * 0.38, 1.35 + Math.sin(i * 1.7) * 0.2, 0.62); else reds.hide(i); } reds.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      const a = chl(d), b = car(d), e = ant(d, p.kind, p.sunny), gone = fall.filter((f) => f > 0.5).length;
      s.read('a', `${Math.round(d)} days in: ${d < 18 ? 'still full summer' : d < 50 ? 'the green is being taken apart' : 'the leaves are letting go'}`);
      s.read('b', `Chlorophyll ${fmt(a * 100)} % of its summer level`);
      s.read('c', `Yellow pigment ${fmt((b / 0.3) * 100)} %, new red ${fmt((e / 0.8) * 100)} %${gone ? `, ${gone} ${gone > 1 ? 'leaves' : 'leaf'} down` : ''}`);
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
