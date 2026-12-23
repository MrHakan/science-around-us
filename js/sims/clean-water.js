// How a city washes its water, in two works cut open along their middle. Waterworks: flakes that catch mud (Stokes' law decides
// what sinks), a sand filter, chlorine (Chick and Watson's law). Sewage plant: bacteria that eat dirt as long as they get air.
import { fmt, clamp, lerp, label } from '../kit.js';
import { ATOM, fish, gasBottle, house, person, tree, vessel } from '../sim/props.js';

const TAU = Math.PI * 2, sm = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); }, seg = (u, a, b) => sm((u - a) / (b - a));
const SHOW = [{ value: 'works', label: 'Waterworks', view: 'home' }, { value: 'sewage', label: 'Sewage plant' }];

/** Speed (m/s) at which a grain of size d (metres), denser than water by `extra` kg/m³, sinks in calm water. */
export const sinking = (d, extra) => (extra * 9.81 * d * d) / (18 * 0.001);
/** The waterworks: cloudiness (NTU) and germs (share left) after each step. */
export function works(mud, dose, sand, chlorine) {
  const best = 12 + 1.9 * Math.sqrt(mud), hit = dose < 0.5 ? 0 : Math.exp(-((Math.log(dose / best) / 0.75) ** 2)), settle = 0.12 + 0.83 * hit, keep = sand ? 0.45 + 0.51 * hit : 0;
  const after = [mud, mud, mud * (1 - settle)], germs = [1, 1, 1 - settle * 0.85]; after.push(after[2] * (1 - keep)); germs.push(germs[2] * (1 - (sand ? 0.3 + 0.69 * hit : 0)));
  // Thirty minutes with chlorine: the share left falls by e with every 0.65 mg·min/l, but mud shields the germs and uses it up.
  after.push(after[3]); germs.push(germs[3] * Math.max(1e-9, Math.exp((-1.535 * chlorine * 30) / (1 + after[3] / 3)))); return { after, germs, hit, settle, keep, best };
}
/** The sewage plant: dirt that rots, in mg of oxygen it would use up per litre, after each step. */
export function plant(air, back) {
  const X = back ? 3.5 : 0.25, O = (air / 100) / (air / 100 + 0.12), eaten = 1 - Math.exp(-0.25 * X * 6 * O * 1.12); const a = [300, 290, 200, 200 * (1 - eaten) + 6, 200 * (1 - eaten) + 6]; a[4] = a[3] * (back || air < 5 ? 0.9 : 0.97); return { after: a, eaten, X, O };
}

export default {
  id: 'clean-water',
  label: 'A waterworks cut open: brown river water passes through basins and a bed of sand and gets clearer step by step',
  shadow: 10,
  views: {
    home: { from: [1.2, 6.4, 16.4], at: [-0.1, 2.25, -0.2] },
    river: { from: [-4.6, 4.6, 8.8], at: [-5, 2.1, 0] },
    flakes: { from: [-3.4, 5.2, 10.6], at: [-4, 3, 0] },
    settle: { from: [-1.7, 3.6, 7.8], at: [-1.8, 1.25, 0] },
    sand: { from: [1.7, 4.8, 10.6], at: [1.9, 2.95, 0] },
    chlorine: { from: [4, 3.7, 7.6], at: [3.6, 1.6, 0] },
    glass: { from: [6.4, 3.3, 7], at: [6, 1.8, 0] },
    sewage: { from: [1.1, 6.6, 16.8], at: [-0.1, 2.3, -0.3] },
    toilet: { from: [-5, 4.4, 8], at: [-5.7, 2.45, 0] },
    first: { from: [-2.6, 3.8, 8], at: [-2.9, 1.3, 0] },
    sludge: { from: [1.2, 5.4, 11.4], at: [0.9, 3.15, 0] },
    clear: { from: [5.4, 4.2, 9], at: [4.9, 1.5, 0] },
    gas: { from: [6.4, 5.6, 8.2], at: [4.9, 3.5, -2.8] },
  },
  params: {
    mode: { label: 'Show', value: 'works', options: SHOW },
    mud: { label: 'Mud in the river', min: 5, max: 300, step: 5, value: 120, unit: 'NTU', hint: 'NTU is a measure of cloudiness. Drinking water has less than 1.', when: (p) => p.mode === 'works' },
    dose: { label: 'Flocculant added', min: 0, max: 100, step: 1, value: 33, unit: 'mg/l', when: (p) => p.mode === 'works' },
    sand: { label: 'Sand in the filter', value: true, when: (p) => p.mode === 'works' },
    chlorine: { label: 'Chlorine', min: 0, max: 1, step: 0.05, value: 0.4, unit: 'mg/l', digits: 2, when: (p) => p.mode === 'works' },
    air: { label: 'Air for the bacteria', min: 0, max: 100, step: 5, value: 80, unit: '%', when: (p) => p.mode === 'sewage' },
    back: { label: 'Pump the bacteria back', value: true, when: (p) => p.mode === 'sewage' },
  },
  actions: { flush: { label: 'Flush the toilet', primary: true } },
  readouts: { a: 'Water at the end', b: { works: 'Cloudiness', sewage: 'Dirt left' }, c: { works: 'Germs', sewage: 'Bacteria' }, d: { works: 'Sinking', sewage: 'Cleaned' } },
  notes: {
    clump: { title: 'Mud, enlarged', text: 'Brown grains of clay repel each other. The white flocculant sticks to them and ties them together into flakes.' },
    calm: { title: 'Settling basin', text: 'The water moves so slowly that the flakes have time to sink. A scraper pushes the mud into a pit.' },
    sandAt: { title: 'Sand filter', text: 'Coal, sand and gravel, about as deep as you are tall. The last flakes get stuck between the grains.' },
    contact: { title: 'Chlorine', text: 'A few drops in a bathtub are enough. The water stays here for half an hour, so that it can work.' },
    screenAt: { title: 'Screen', text: 'Bars catch wet wipes, cotton buds and rags. None of these belong in a toilet.' },
    tankAt: { title: 'Bacteria at work', text: 'Air bubbles through brown sludge. The sludge is alive: every flake holds millions of bacteria.' },
    eggAt: { title: 'Digester', text: 'Other bacteria, which need no air, turn the sludge into gas that can be burned.' },
  },
  anchors: ['riverAt', 'paddle', 'mudAt', 'stuck', 'germAt', 'glassAt', 'bowl', 'primary', 'meal', 'outlet', 'returnAt', 'flameAt'],
  chart: { height: 140, label: 'Cloudiness and germs, or dirt that rots, after each step of the cleaning' },

  build(s) {
    const { p } = s, scenes = { works: waterworks(s), sewage: sewagePlant(s) }, redo = () => { scenes.works.tune(); scenes.sewage.tune(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, mud: redo, dose: redo, sand: redo, chlorine: redo, air: redo, back: redo },
      act: { flush() { s.set('mode', 'sewage'); scenes.sewage.flush(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

function dots(s, parent, n, opts) {
  const m = s.many('ball', n, 'white', { r: 1, seg: 3, rough: 0.6, ...opts }), was = [], tones = {}; parent.add(m.mesh); let k = 0;
  return {
    begin() { k = 0; },
    put(x, y, z, r, name) { if (k >= n || r <= 0.002) return; m.at(k, x, y, z, r); if (was[k] !== name) { was[k] = name; m.tint(k, tones[name] ??= s.tone(name)); } k++; },
    end() { m.show(k); m.done(); },
  };
}
/** Magnifying glass over a point of the scene: draw inside the returned group. */
function lens(s, root, at, r, from) {
  const g = s.group(); g.position.set(...at); root.add(g);
  g.add(s.disc(r, s.c.dark ? '#2d4149' : '#dcebee', { rot: [0, 0, 0], at: [0, 0, -0.42], plain: true }), s.ring(r + 0.03, 0.06, 'gold', { cast: false }));
  const d = [from[0] - at[0], from[1] - at[1]], len = Math.hypot(...d), a = Math.atan2(d[1], d[0]), b = Math.acos(clamp(r / len, 0, 1));
  for (const k of [-1, 1]) g.add(s.tube([[Math.cos(a + k * b) * r, Math.sin(a + k * b) * r, 0], [d[0], d[1], from[2] - at[2]]], 0.012, 'gold', { cast: false, seg: 2 }));
  g.r = r; g.fade = (x, y) => sm((r - 0.12 - Math.hypot(x, y)) / 0.16);
  return g;
}
const FRONT = 1.25, BACK = -1.65, DEEP = FRONT - BACK, MID = (FRONT + BACK) / 2, LAWN = 2.15;
/** Ground with a lawn behind the basins; the front is cut away and shows the soil. */
function land(s, root, x0, x1) {
  const w = x1 - x0, x = (x0 + x1) / 2; root.add(s.box(w, 0.5, 7.4, 'soil', { at: [x, -0.4, -2.45], r: 0.02 }), s.box(w, LAWN + 0.1, 4.4, 'soil', { at: [x, LAWN / 2 - 0.1, -3.95], r: 0.02 }), s.box(w, 0.1, 4.4, 'grass', { at: [x, LAWN, -3.95], r: 0.02 })); s.add(s.ground(-0.65), undefined, undefined, undefined, root);
}
/** Concrete basin from x0 to x1, open to the reader: floor, back wall, side walls; returns the block of water in it. */
function basin(s, root, x0, x1, { top = LAWN + 0.12, level = 1.85, left = true, right = true, tone = 'concrete' } = {}) {
  const w = x1 - x0, x = (x0 + x1) / 2; root.add(s.box(w + 0.16, 0.16, DEEP, tone, { at: [x, -0.08, MID] }), s.box(w + 0.16, top, 0.14, tone, { at: [x, top / 2, BACK + 0.07] })); if (left) root.add(s.box(0.14, top, DEEP, tone, { at: [x0 - 0.02, top / 2, MID] })); if (right) root.add(s.box(0.14, top, DEEP, tone, { at: [x1 + 0.02, top / 2, MID] }));
  const wet = s.box(w - 0.12, level, DEEP - 0.2, 'water', { at: [x, level / 2, MID + 0.04], opacity: 0.4, r: 0, cast: false, rough: 0.1 }); wet.material = wet.material.clone(); wet.renderOrder = 3; root.add(wet); return wet;
}
const railing = (s, root, x0, x1, z) => { const n = Math.max(2, Math.round((x1 - x0) / 0.7)); for (let i = 0; i <= n; i++) root.add(s.cyl(0.018, 0.5, 'yellow', { at: [lerp(x0, x1, i / n), LAWN + 0.36, z], seg: 8 })); for (const y of [0.36, 0.6]) root.add(s.box(x1 - x0, 0.025, 0.025, 'yellow', { at: [(x0 + x1) / 2, LAWN + y, z], r: 0 })); };
/** Bars after each step on a scale of powers of ten. */
function steps(ctx, w, h, c, names, rows, lo, hi) {
  const x0 = 14, cw = (w - x0 * 2) / names.length, Y = (v) => { const u = clamp((Math.log10(Math.max(v, 10 ** lo)) - lo) / (hi - lo), 0.02, 1); return h - 30 - u * (h - 74); };
  names.forEach((n, i) => { const x = x0 + i * cw, bw = Math.min(46, (cw * 0.62) / rows.length); label(ctx, n, x + cw / 2, h - 11, { color: c.muted, size: w < 460 ? 9.5 : 11.5, align: 'center' }); rows.forEach((r, k) => { const v = r.data[i], y = Y(v), bx = x + cw / 2 + (k - rows.length / 2) * bw + 2; ctx.fillStyle = r.color; ctx.globalAlpha = 0.85; ctx.fillRect(bx, y, bw - 4, h - 30 - y); ctx.globalAlpha = 1; label(ctx, r.show(v), bx + bw / 2 - 2, y - 5, { color: r.color, size: w < 460 ? 9 : 11, align: 'center' }); }); });
  let x = x0; for (const r of rows) { ctx.fillStyle = r.color; ctx.fillRect(x, 6, 9, 9); label(ctx, r.name, x + 14, 15, { color: c.muted, size: 11 }); x += 24 + r.name.length * 6.1; }
}

// ---------- 1. the waterworks ----------

function waterworks(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5); land(s, root, -7.6, 7.6);
  // The river at the left edge, its bank and the grating of the intake.
  const river = s.surface(10, 36, 1.75, 7.3, 'water', { opacity: 0.86, rough: 0.12, cast: false }); river.position.set(-7.2, 1.55, -2.4); river.material = river.material.clone(); root.add(river); const stream = s.box(1.75, 0.72, 7.3, 'water', { at: [-7.2, 1.16, -2.4], opacity: 0.86, r: 0, cast: false }); stream.material = river.material; root.add(stream, s.box(1.9, 0.62, 7.35, 'soil', { at: [-7.25, 0.42, -2.42], r: 0.02 }), s.box(1.9, 0.12, 7.35, 'sand', { at: [-7.25, 0.75, -2.42], tex: 'sand' })); for (const [x, z, r, q] of [[-6.45, 0.7, 0.2, 1], [-6.4, -1, 0.15, 2], [-6.55, -3.2, 0.24, 3], [-7.9, 0.6, 0.2, 4]]) root.add(s.blob(r, 'rock', { flat: true, seg: 2, bump: 0.3, seed: q, at: [x, 1.55, z] }));
  for (let i = 0; i < 7; i++) root.add(s.box(0.05, 0.9, 0.05, 'iron', { at: [-6.32, 1.35, -0.75 + i * 0.16] }));
  // Basins: mixing and flakes, settling, filter, chlorine.
  const T = [[-6.05, -3.75], [-3.55, 0.15], [0.35, 2.75], [2.95, 4.85]], wet = [basin(s, root, ...T[0]), basin(s, root, ...T[1], { level: 1.8 }), basin(s, root, ...T[2], { level: 1.75 }), basin(s, root, ...T[3], { level: 1.7 })];
  railing(s, root, -6.1, 4.9, -1.78);
  // Two slow paddles with their motors on a bridge.
  const paddles = [-5.45, -4.35].map((x) => { const g = s.group(s.cyl(0.045, 1.5, 'steel', { rot: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 4; i++) { const a = s.group(); for (const z of [-0.55, 0.55]) a.add(s.box(0.05, 0.62, 0.04, 'steel', { at: [0, 0.3, z] })); for (const y of [0.32, 0.55]) a.add(s.box(0.035, 0.1, 1.3, 'wood', { at: [0, y, 0] })); a.rotation.z = (i * Math.PI) / 2; g.add(a); } g.position.set(x, 0.85, -0.25); root.add(g); return g; });
  // Dosing tank for the flocculant, with its pipe.
  root.add(s.cyl(0.42, 0.9, 'white', { at: [-5.6, LAWN + 0.5, -2.7], rough: 0.4 }), s.cyl(0.44, 0.06, 'blue', { at: [-5.6, LAWN + 0.96, -2.7] }), s.tube([[-5.6, LAWN + 0.2, -2.3], [-5.75, LAWN + 0.45, -1.9], [-5.8, LAWN + 0.4, -1.2], [-5.8, LAWN - 0.05, -0.9]], 0.045, 'blue'));
  // Scraper that crawls along the floor of the settling basin; mud and its pit.
  const scraper = s.group(s.box(0.06, 0.16, 2.3, 'steel', { at: [0, 0.12, 0] }), s.box(0.05, 1.95, 0.05, 'steel', { at: [0, 1.1, -1.0] }), s.box(0.05, 1.95, 0.05, 'steel', { at: [0, 1.1, 1.0] }), s.box(0.5, 0.1, 2.75, 'orange', { at: [0, 2.12, 0] })); scraper.position.z = MID + 0.05; root.add(scraper); const mud = s.loft([{ at: [-3.5, 0.06, 0], r: [0.08, 1.2] }, { at: [-3.0, 0.12, 0], r: [0.2, 1.2] }, { at: [-1.6, 0.07, 0], r: [0.1, 1.2] }, { at: [0.05, 0.03, 0], r: [0.03, 1.15] }], '#6d4f33', { seg: 24, steps: 8, power: 6, tex: 'soil' }); mud.position.z = MID; root.add(mud);
  root.add(s.box(0.08, 0.95, DEEP - 0.3, 'concrete', { at: [-3.2, 1.55, MID] })); // the inlet baffle calms the water
  // The filter bed: coal, sand, gravel, and the pipes that collect the clean water.
  const bed = s.group(); root.add(bed); const layer = (y, h, name, opts) => { const m = s.box(T[2][1] - T[2][0] - 0.12, h, DEEP - 0.22, name, { at: [(T[2][0] + T[2][1]) / 2, y + h / 2, MID + 0.04], r: 0, ...opts }); bed.add(m); return m; }; layer(0.42, 0.44, 'sand', { tex: 'sand' }); layer(0.86, 0.22, '#33332f', { rough: 0.95 }); const pebble = s.many(new THREE.DodecahedronGeometry(1, 0), 330, 'stone', { rough: 0.9, flat: true }); bed.add(pebble.mesh); for (let i = 0; i < 330; i++) pebble.at(i, rand.range(0.45, 2.65), rand.range(0.05, 0.4), rand.range(FRONT - 0.7, FRONT - 0.12), rand.range(0.05, 0.085)).tint(i, ['#a49c8f', '#8b857b', '#b9b1a2'][i % 3]); pebble.done(); layer(0.02, 0.38, '#8f887c', { at: [(T[2][0] + T[2][1]) / 2, 0.21, MID - 0.35] });
  for (const z of [-0.9, -0.2, 0.5, 1.1]) root.add(s.cyl(0.06, 2.2, 'zinc', { rot: [0, 0, Math.PI / 2], at: [1.55, 0.1, z] })); root.add(s.tube([[2.6, 0.12, 0.3], [2.86, 0.12, 0.3], [2.86, 1.5, 0.3], [3.1, 1.55, 0.3]], 0.075, 'zinc'));
  // Chlorine bottle and the walls that send the water up and down.
  const gas = gasBottle(s, { h: 1.35, r: 0.2, name: 'yellow', band: 'white', gauge: true }); gas.position.set(4.35, LAWN + 0.06, -2.4); root.add(gas, s.tube([[4.45, LAWN + 1.2, -2.35], [4.2, LAWN + 1.25, -1.9], [3.5, LAWN + 0.6, -1.4], [3.3, LAWN - 0.1, -0.9]], 0.035, 'yellow')); root.add(s.box(0.08, 1.35, DEEP - 0.3, 'concrete', { at: [3.55, 0.68, MID] }), s.box(0.08, 1.35, DEEP - 0.3, 'concrete', { at: [4.2, 1.25, MID] }));
  // To the town: pipe, tap over a glass, a house, someone waiting.
  root.add(s.tube([[4.8, 0.3, 0.2], [5.3, 0.3, 0.2], [5.55, 0.32, 0.2], [5.6, 1.2, 0.2], [5.6, 2.55, 0.2], [5.75, 2.75, 0.2], [6.05, 2.72, 0.2], [6.12, 2.5, 0.2]], 0.07, 'steel', { seg: 80 }), s.box(2.2, 1.12, 1.7, 'plaster', { at: [6.35, 0.41, 0.2] }), s.box(2.4, 0.1, 1.9, 'stone', { at: [6.35, 1.0, 0.2], tex: 'stone' }), s.box(0.1, 0.08, 0.3, 'steel', { at: [5.78, 2.9, 0.2] }), s.cyl(0.04, 0.16, 'steel', { at: [5.78, 2.84, 0.2] }));
  const glass = vessel(s, { kind: 'glass', r: 0.36, h: 0.95, level: 0.72 }); glass.position.set(6.12, 1.05, 0.2); glass.liquid.material = glass.liquid.material.clone(); root.add(glass); const jet = s.cyl(0.03, 1.1, 'water', { opacity: 0.75, at: [6.12, 1.95, 0.2], cast: false }); jet.material = jet.material.clone(); root.add(jet);
  const home = house(s, { w: 1.7, h: 1.05, d: 1.3 }); home.position.set(6.2, LAWN + 0.05, -3.4); root.add(home); const hall = house(s, { w: 2.2, h: 0.95, d: 1.2, wall: 'bricks', roof: 'grey', chimney: false }); hall.position.set(1.4, LAWN + 0.05, -3.9); root.add(hall); for (const [x, z, h, kind, seed] of [[-4, -4.8, 1.9, 'round', 1], [-1.4, -4.6, 2.2, 'pine', 2], [3.6, -4.9, 1.9, 'round', 3], [-6.3, -4.6, 1.6, 'round', 4]]) { const g = tree(s, { h, kind, seed }); g.position.set(x, LAWN + 0.05, z); root.add(g); } const you = person(s, { h: 1.15, shirt: 'teal' }); you.position.set(4.95, LAWN + 0.05, -2.75); root.add(you);
  // Enlarged: grains that clump; sand that holds them back.
  const L1 = lens(s, root, [-4.05, 4.55, 0.6], 1.38, [-4.9, 1.2, FRONT - 0.1]), L2 = lens(s, root, [2.05, 4.55, 0.6], 1.38, [1.5, 0.95, FRONT - 0.1]), d1 = dots(s, L1, 170, { cast: false }), d2 = dots(s, L2, 130, { cast: false });
  const GR = Array.from({ length: 34 }, (_, i) => { const k = i % 4, c = [[-0.55, 0.42], [0.5, 0.5], [0.05, -0.5], [-0.75, -0.45]][k], a = i * 2.4, r = 0.075 * Math.sqrt(i / 4) * 2.3; return { x0: rand.range(-1.2, 1.2), y0: rand.range(-1.2, 1.2), x1: c[0] + Math.cos(a) * r, y1: c[1] + Math.sin(a) * r, z: rand.range(-0.08, 0.12), r: rand.range(0.07, 0.1), a: rand() * 6 }; });
  const SG = []; for (let i = 0; i < 9; i++) { const a = [[-0.85, 0.35], [-0.2, 0.5], [0.55, 0.45], [1.05, 0.05], [-0.62, -0.25], [0.12, -0.12], [0.62, -0.42], [-0.15, -0.8], [-0.95, -0.72]][i]; const m = s.blob(0.32 + (i % 3) * 0.04, i % 2 ? '#dcc48c' : '#c9ab6f', { bump: 0.22, seed: i + 1, seg: 6, at: [a[0], a[1], -0.05], tex: 'stone' }); L2.add(m); SG.push(m); }
  // Specks of mud and germs on their way through the works.
  const N = s.low ? 200 : 340, specks = s.many('ball', N, 'white', { r: 1, seg: 2, cast: false, rough: 0.9 }), P = Array.from({ length: N }, (_, i) => ({ i, q: rand.range(-6, 5), u: rand(), z: rand.range(FRONT - 0.55, FRONT - 0.08), a: rand() * TAU, f: [rand(), rand(), rand()], germ: i % 9 === 4, lead: i % 5 === 0 })); root.add(specks.mesh);
  const TINT = { mud: s.tone('#7a5432'), flake: s.tone('#8d6a45'), germ: s.tone('#4f9a55'), dead: s.tone('#a9aca6') }, CL = Array.from({ length: 26 }, () => [rand(), rand(), rand.range(-0.6, 1.1), rand() * 6]), chlor = s.many('ball', 26, 'yellow', { r: 0.04, seg: 1, cast: false }); root.add(chlor.mesh);
  const flow = [s.arrow('cold', { r: 0.045 }), s.arrow('cold', { r: 0.045 })]; root.add(...flow);
  let now = works(120, 33, true, 0.4), clock = 1, turn = 0, seen = 0.5, last = [0, 0, 0]; const col = new THREE.Color(), W = s.tone('water'), B = s.tone('#8a6440');
  const cloud = (m, ntu) => { const k = clamp(Math.log10(1 + ntu * 1.2) / 2.45, 0, 1); m.material.color.copy(col.copy(W).lerp(B, k)); m.material.opacity = 0.26 + 0.52 * k; };
  s.anchor('riverAt', () => root.visible && [-6.9, 1.6, 0.6]); s.anchor('clump', () => root.visible && [-4.0, 4.5, 1.0]); s.anchor('paddle', () => root.visible && [-4.35, 1.2, 0.5]); s.anchor('calm', () => root.visible && [-1.4, 1.2, 1.2]); s.anchor('mudAt', () => root.visible && [-2.9, 0.22, FRONT - 0.05]); s.anchor('sandAt', () => root.visible && [2.15, 0.65, FRONT - 0.05]); s.anchor('stuck', () => root.visible && [2.05, 4.75, 1.0]); s.anchor('contact', () => root.visible && [3.85, 1.1, FRONT]); s.anchor('glassAt', () => root.visible && [6.12, 1.45, 0.56]); s.anchor('germAt', () => root.visible && last);
  s.label('flakes form', () => root.visible && [-4.9, 0, FRONT], { side: 'bottom' }); s.label('mud sinks', () => root.visible && [-1.7, 0, FRONT], { side: 'bottom' }); s.label('sand', () => root.visible && [1.55, 0, FRONT], { side: 'bottom' }); s.label('chlorine', () => root.visible && [3.9, 0, FRONT], { side: 'bottom' });
  return {
    root,
    tune() { now = works(p.mud, p.dose, p.sand, p.chlorine); bed.visible = p.sand; cloud(river, now.after[0]); river.material.opacity = 0.95; cloud(wet[0], now.after[1]); cloud(wet[1], (now.after[1] * 0.35 + now.after[2] * 0.65)); cloud(wet[2], now.after[2]); cloud(wet[3], now.after[3]); cloud(glass.liquid, now.after[4]); glass.liquid.material.opacity += 0.12; cloud(jet, now.after[4]); mud.scale.y = 0.35 + 1.5 * now.settle; },
    update(dt, t) {
      for (const [i, g] of paddles.entries()) g.rotation.z -= dt * (i ? 0.5 : 0.9); scraper.position.x = -1.75 + 1.2 * Math.sin(t * 0.12); river.set((x, z) => 0.03 * Math.sin(z * 3 + t * 2.4) + 0.018 * Math.sin(x * 7 + z * 2 - t * 1.6)); const v = (t * 0.5) % 1; flow[0].set([-6.75 + v * 0.2, 1.95, 0.55], [-6.05 + v * 0.2, 1.95, 0.55]); flow[1].set([1.55, 1.68 - v * 0.15, FRONT + 0.05], [1.55, 1.18 - v * 0.15, FRONT + 0.05]);
      seen += (now.hit - seen) * Math.min(1, dt * 1.4);
      // A speck moves from basin to basin (q is its place along the works); its fate in each follows the shares worked out above.
      const thick = clamp(0.25 + Math.log10(p.mud) / 3, 0, 1), dirtEnd = -6.2; for (const o of P) {
        o.q += dt * (o.q > T[1][0] && o.q < T[1][1] ? 0.4 : 0.55) * (0.85 + 0.3 * o.f[2]); if (o.q > 5.2) { o.q = dirtEnd; o.f = [rand(), rand(), rand()]; o.dead = false; } const q = o.q, show = o.i / N < thick; let x = q, y = 1, r = o.germ ? 0.036 : 0.028, c = o.germ ? 'germ' : 'mud'; const w = Math.sin(t * 0.9 + o.a) * 0.05;
        const g = seen > 0.05 ? seg(q, -5.7, -3.9) * seen : 0, lead = o.lead || o.germ;
        if (q < T[1][0]) { y = 0.25 + o.u * 1.5 + Math.sin(t * 1.6 + o.a) * 0.13 * (1 - g); x += Math.cos(t * 1.3 + o.a) * 0.1; if (!lead) { const m = P[o.i - (o.i % 5)]; if (g > 0) { const e = sm(g * 1.4); y = lerp(y, 0.25 + m.u * 1.5, e); r *= 1 - 0.55 * e * seen; x = lerp(x, x + (m.q - q) * 0.8, e * (Math.abs(m.q - q) < 1.2 ? 1 : 0)); } } else if (!o.germ) r *= 1 + 1.9 * g; if (g > 0.4 && !o.germ) c = 'flake'; } else {
          const sinks = o.f[0] < now.settle, big = seen > 0.3 && !o.germ, y0 = 0.35 + o.u * 1.3; if (big) { r *= lead ? 1 + 1.9 * seen : 0.45; c = 'flake'; }
          if (q < T[1][1]) { const u = (q - T[1][0]) / (T[1][1] - T[1][0]), fall = 0.35 + o.f[1] * 0.55; if (sinks) { y = Math.max(0.14, lerp(y0, 0.12, clamp(u / fall, 0, 1))); if (y < 0.16) { x = lerp(T[1][0] + fall * 3.7, T[1][0] + 0.3, clamp((u - fall) * 1.2, 0, 1)); r *= 1 - seg(u, 0.85, 1); } } else y = lerp(y0, 1.72, u ** 2); } else if (sinks) r = 0; else if (q < T[2][1] + 0.1) { const u = clamp((q - T[2][0]) / (T[2][1] - T[2][0]), 0, 1), stuck = p.sand && o.f[1] < now.keep; x = 0.5 + o.f[2] * 2.1; y = lerp(1.65, stuck ? 1.02 - o.u * 0.14 : 0.1, u); if (stuck) r *= 1 - seg(u, 0.8, 1); if (u < 0.02) r *= u / 0.02; } else {
            if (p.sand && o.f[1] < now.keep) r = 0; const u = clamp((q - T[3][0]) / 1.9, 0, 1); x = lerp(3.05, 4.75, u); y = x < 3.55 ? lerp(0.4, 1.5, (x - 3.05) / 0.5) : x < 4.2 ? lerp(1.5, 0.35, (x - 3.55) / 0.65) : lerp(0.35, 1.2, (x - 4.2) / 0.55); y += (o.u - 0.5) * 0.35; if (o.germ) { r = 0.045 * (o.f[0] < 0.5 ? 1 : 0); if (u > 0.12 + o.f[2] * 0.35 && now.germs[4] < now.germs[3] * 0.02) { c = 'dead'; } last = r ? [x, y, o.z] : last; } } }
        if (!show || r < 0.004) { specks.hide(o.i); continue; } specks.at(o.i, x, clamp(y + w * 0.6, 0.07, 1.8), o.z, r).tint(o.i, TINT[c]); }
      specks.done(); CL.forEach(([a, b, z, k], i) => { const on = i / 26 < p.chlorine * 1.6; if (on) chlor.at(i, 3.1 + ((a + t * 0.05) % 1) * 1.65, 0.2 + b * 1.35 + Math.sin(t + k) * 0.05, z, 1); else chlor.hide(i); }); chlor.done();
      // Lens 1: grains repel each other until the flocculant links them. Lens 2: water winds between grains of sand.
      turn = (turn + dt * 0.12) % 1; const e = sm(seen * 1.15) * seg(turn, 0.05, 0.55), out = seg(turn, 0.88, 1); d1.begin(); for (const o of GR) { const x = lerp(o.x0, o.x1, e) + Math.sin(t * 1.1 + o.a) * 0.05 * (1.3 - e), y = lerp(o.y0, o.y1, e) + Math.cos(t + o.a) * 0.05 * (1.3 - e) - e * out * 1.4, f = L1.fade(x, y); d1.put(x, y, o.z, o.r * f, '#8a5f3a'); if (p.dose > 0) { const s2 = lerp(0.3, 0.09, e); for (const k of [0, 1]) { const a = o.a + k * 3 + t * 0.3 * (1 - e), sx = x + Math.cos(a) * s2, sy = y + Math.sin(a) * s2, on = k ? p.dose > 20 : true; if (on) d1.put(sx, sy, o.z + 0.06, 0.036 * L1.fade(sx, sy), '#f6f7f4'); } } } d1.end();
      d2.begin(); for (const m of SG) m.visible = p.sand; for (let i = 0; i < 22; i++) { const u = (t * 0.1 + i / 22) % 1, lane = [-1.15, -0.52, 0.18, 0.86][i % 4], x = lane + Math.sin(u * 9 + i) * 0.13, y = 1.3 - u * 2.6, f = L2.fade(x, y); d2.put(x, y, 0.32, 0.03 * f, '#4d97b8'); } const caught = p.sand ? Math.round(10 + 24 * now.keep) : 0; for (let i = 0; i < caught; i++) { const m = SG[i % 9].position, a = 1.57 + ((i * 1.7) % 2.6) - 1.3, r = 0.36, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; d2.put(x, y, 0.2, (0.05 + (i % 3) * 0.022) * L2.fade(x, y), '#8a5f3a'); } for (let i = 0; i < 7; i++) { const u = (t * 0.13 + i / 7) % 1, stop = p.sand && i / 7 < now.keep ? 0.35 + (i % 3) * 0.12 : 1, y = 1.3 - Math.min(u, stop) * 2.6, x = -1 + ((i * 0.77) % 2) + Math.sin(u * 5) * 0.05; d2.put(x, y, 0.3, 0.075 * L2.fade(x, y) * (u > stop ? 1 - seg(u, stop, stop + 0.25) : 1), '#8a5f3a'); } d2.end();
      if ((clock += dt) < 0.15) return; clock = 0; const a = now.after[4], left = now.germs[4] * 1e6, ok = a < 1 && left < 1000; s.read('a', ok ? 'Clear and safe to drink' : a < 1 ? 'Clear, but not safe' : a < 5 ? 'Slightly cloudy' : 'Brown and unsafe'); s.read('b', `${fmt(a, a < 1 ? 2 : a < 10 ? 1 : 0)} NTU (goal: below 1)`); s.read('c', left < 1 ? 'Fewer than 1 in a million is left' : left > 1e5 ? `${fmt(left / 1e4, 0)} % are left` : `${fmt(left, 0)} in a million are left`);
      const vS = now.hit > 0.3 ? sinking(2.5e-4, 40) : sinking(2e-6, 1600); s.read('d', now.hit > 0.3 ? `Flakes sink a metre in about ${fmt(1 / vS / 60, 0)} minutes` : `Single grains need ${fmt(1 / vS / 86400, 0)} days for a metre`);
    },
    chart(ctx, w, h, c) { steps(ctx, w, h, c, ['river', 'flakes', 'settled', 'filtered', 'chlorine'], [{ name: 'cloudiness (NTU)', data: now.after, color: '#9a6a3e', show: (v) => (v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : Math.round(v)) }, { name: 'germs in a million', data: now.germs.map((v) => v * 1e6 / 1e3), color: c.good, show: (v) => { const n = v * 1e3; return n < 1 ? '<1' : n >= 1e6 ? '1,000,000' : Math.round(n).toLocaleString('en'); } }], -2, 3); },
  };
}

// ---------- 2. the sewage plant ----------

function sewagePlant(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(19); land(s, root, -7.6, 7.6);
  // A slice of a bathroom, and the pipe under the street.
  const BX = -6.55; root.add(s.box(1.9, 0.14, 2.6, 'concrete', { at: [BX, LAWN + 0.02, 0] }), s.box(1.9, 1.95, 0.12, 'white', { at: [BX, LAWN + 1.06, -1.25], rough: 0.4 }), s.box(0.12, 1.95, 2.6, 'plaster', { at: [BX - 0.92, LAWN + 1.06, 0] })); for (let i = 0; i < 6; i++) root.add(s.box(1.78, 0.012, 0.01, '#cfd6d6', { at: [BX, LAWN + 0.3 + i * 0.26, -1.185], r: 0, cast: false })); for (let i = 0; i < 6; i++) root.add(s.box(0.012, 1.4, 0.01, '#cfd6d6', { at: [BX - 0.75 + i * 0.3, LAWN + 0.8, -1.185], r: 0, cast: false }));
  const CER = { rough: 0.14 }, wc = s.group(s.loft([{ at: [0, 0, 0.02], r: [0.2, 0.27] }, { at: [0, 0.28, 0.0], r: [0.16, 0.22] }, { at: [0, 0.48, 0.08], r: [0.26, 0.38] }, { at: [0, 0.6, 0.1], r: [0.29, 0.42] }], 'white', { seg: 40, steps: 8, closed: [true, false], side: 'double', ...CER }), s.box(0.62, 0.52, 0.22, 'white', { r: 0.05, at: [0, 0.88, -0.36], ...CER }), s.box(0.66, 0.06, 0.26, 'white', { r: 0.02, at: [0, 1.17, -0.36], ...CER }), s.cyl(0.06, 0.03, 'steel', { at: [0, 1.21, -0.36] })); const seat = s.ring(0.3, 0.045, 'white', CER); seat.rotation.x = Math.PI / 2; seat.scale.set(0.95, 1.36, 0.6); seat.position.set(0, 0.62, 0.1); const water = s.disc(0.2, 'water', { at: [0, 0.42, 0.1] }); wc.add(seat, water); wc.position.set(BX - 0.05, LAWN + 0.09, -0.35); root.add(wc, s.cyl(0.1, 0.2, 'white', { rot: [0, 0, Math.PI / 2], at: [BX + 0.62, LAWN + 0.75, -0.95] }));
  root.add(s.box(1.75, LAWN - 0.05, 2.9, 'soil', { at: [BX, LAWN / 2 - 0.08, -0.35] }), s.tube([[BX, LAWN - 0.12, 0.2], [BX, 1.5, 0.85], [BX, 1.05, 1.1], [BX + 0.25, 0.85, 1.14], [-5.4, 0.8, 1.0], [-5.05, 0.8, 0.8]], 0.13, '#b7794f', { seg: 60, rough: 0.7 }));
  const T = [[-5.1, -3.75], [-3.55, -1.15], [-0.95, 2.3], [2.5, 5.0]], wet = [basin(s, root, ...T[0], { level: 1.35 }), basin(s, root, ...T[1], { level: 1.75 }), basin(s, root, ...T[2], { level: 1.85 }), basin(s, root, ...T[3], { level: 1.7 })]; railing(s, root, -5.1, 5, -1.78);
  // Screen with a rake, and what it catches.
  for (let i = 0; i < 9; i++) root.add(s.box(0.035, 2, 0.05, 'steel', { at: [-4.55, 0.95, -1.35 + i * 0.3], rot: [0, 0, 0.35] })); const trash = s.group(...[['#e8ecee', -0.1, 0.6], ['#d9708c', 0.25, 0.95], ['#e8ecee', 0.6, 0.45], ['#6aa5e2', -0.55, 1.1], ['#f0e6d0', 0.95, 0.8]].map(([col, z, y], i) => s.blob(0.2, col, { bump: 0.5, seed: i + 3, seg: 3, squash: [0.45, 1, 1.3], at: [-4.62 - (y - 0.95) * 0.35, y, z], rough: 0.9 }))); root.add(trash); const bin = s.group(s.box(0.6, 0.45, 0.8, 'green', { at: [0, 0.23, 0] })); bin.position.set(-4.4, LAWN + 0.06, -2.5); root.add(bin);
  // Sludge on the floor of the first and the last basin.
  const heap = (x0, x1) => { const m = s.loft([{ at: [x0 + 0.1, 0.1, 0], r: [0.16, 1.2] }, { at: [(x0 + x1) / 2, 0.08, 0], r: [0.12, 1.2] }, { at: [x1 - 0.1, 0.05, 0], r: [0.05, 1.15] }], '#5d4a35', { seg: 22, steps: 8, power: 6, tex: 'soil' }); m.position.z = MID; root.add(m); return m; }; heap(...T[1]); const sl2 = heap(...T[3]);
  // Blower and the pipes with their nozzles; the pump that brings the sludge back.
  root.add(s.capsule(0.26, 0.5, 'blue', { rot: [0, 0, Math.PI / 2], at: [0.2, LAWN + 0.35, -2.5] }), s.box(0.9, 0.1, 0.6, 'iron', { at: [0.2, LAWN + 0.1, -2.5] }), s.tube([[0.6, LAWN + 0.35, -2.5], [0.95, LAWN + 0.4, -2.2], [0.95, LAWN + 0.3, -1.5], [0.95, 0.3, -1.4], [0.95, 0.12, -1.1]], 0.06, 'blue')); for (const z of [-0.9, 0, 0.9]) root.add(s.cyl(0.05, 3, 'blue', { rot: [0, 0, Math.PI / 2], at: [0.67, 0.08, z] }));
  const backPipe = [[4.6, 0.12, FRONT + 0.1], [4.2, -0.22, FRONT + 0.16], [2.4, -0.26, FRONT + 0.18], [-0.4, -0.26, FRONT + 0.18], [-0.86, -0.1, FRONT + 0.16], [-0.8, 0.35, FRONT + 0.05]]; root.add(s.tube(backPipe, 0.08, '#8a6a45', { seg: 80 })); const line = new THREE.CatmullRomCurve3(backPipe.map((q) => new THREE.Vector3(...q))).getSpacedPoints(60);
  // Digester, gas holder, flame of the engine.
  const egg = s.lathe([[0.55, 0], [0.95, 0.5], [1.15, 1.1], [1.08, 1.75], [0.75, 2.35], [0.35, 2.7], [0.3, 2.8], [0.001, 2.82]], '#c9ced0', { side: undefined, seg: 60, metal: 0.4, rough: 0.45 }); egg.position.set(3.4, LAWN, -3.6); root.add(egg, ...[0.5, 1.1, 1.75].map((y, i) => s.ring([0.96, 1.16, 1.09][i], 0.02, 'iron', { rot: [Math.PI / 2, 0, 0], at: [3.4, LAWN + y, -3.6] })), s.cyl(0.1, 0.25, 'yellow', { at: [3.4, LAWN + 2.9, -3.6] })); const ball = s.ball(0.72, 'white', { at: [5.4, LAWN + 0.95, -3.7], rough: 0.4 }); root.add(ball, s.tube([[3.4, LAWN + 3.0, -3.6], [4.3, LAWN + 2.9, -3.6], [5.2, LAWN + 2.2, -3.7], [5.4, LAWN + 1.6, -3.7]], 0.045, 'yellow')); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; root.add(s.cyl(0.03, 0.75, 'iron', { at: [5.4 + Math.cos(a) * 0.5, LAWN + 0.38, -3.7 + Math.sin(a) * 0.5], seg: 8 })); }
  const torch = s.group(s.cyl(0.06, 1.3, 'steel', { at: [0, 0.65, 0] }), s.cyl(0.1, 0.14, 'iron', { at: [0, 1.35, 0] })); torch.position.set(6.7, LAWN, -3.4); root.add(torch); const fire = [s.glow('#5a8fe0', 0.5, { opacity: 0.8 }), s.glow('#ffb04d', 0.75, { opacity: 0.75 })]; fire.forEach((g, i) => { g.position.set(6.7, LAWN + 1.55 + i * 0.12, -3.4); root.add(g); });
  // The river that takes the water, with fish.
  const channel = s.box(2.35, 1.2, 2.95, 'water', { at: [6.42, 0.55, -0.22], opacity: 0.55, r: 0, cast: false, rough: 0.1 }); channel.material = channel.material.clone(); root.add(channel, s.box(2.35, 0.16, 2.95, 'sand', { at: [6.42, -0.08, -0.22], tex: 'sand' }), s.tube([[4.9, 1.45, 0.3], [5.25, 1.45, 0.3], [5.4, 1.3, 0.3], [5.45, 1.1, 0.3]], 0.12, 'concrete')); const shoal = [0, 1, 2].map((i) => { const g = fish(s, { size: 0.66 - i * 0.08, name: ['orange', 'steel', 'teal'][i] }); root.add(g); return g; }); for (const [x, z, r, q] of [[5.7, 0.8, 0.14, 1], [7.1, 0.9, 0.18, 2], [6.4, -0.9, 0.16, 5]]) root.add(s.blob(r, 'rock', { flat: true, seg: 2, bump: 0.3, seed: q, at: [x, 0.05, z] }));
  for (const [x, z, h, kind, seed] of [[-6.2, -4.7, 1.9, 'round', 2], [-2.6, -4.5, 2.2, 'pine', 1], [0.9, -4.8, 1.8, 'round', 4]]) { const g = tree(s, { h, kind, seed }); g.position.set(x, LAWN + 0.05, z); root.add(g); } const hut = house(s, { w: 1.7, h: 0.9, d: 1.1, wall: 'plaster', roof: 'grey', chimney: false }); hut.position.set(-1.0, LAWN + 0.05, -3.8); root.add(hut);
  // Enlarged: one flake of living sludge.
  const C = lens(s, root, [0.75, 4.85, 0.6], 1.62, [0.7, 1.1, FRONT - 0.1]), rods = s.many(new THREE.CapsuleGeometry(0.075, 0.17, 5, 12), 46, 'teal', { rough: 0.45, cast: false }), RD = [], q4 = new THREE.Quaternion(), zz = new THREE.Vector3(0, 0, 1); C.add(rods.mesh); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i + 0.6) * (1 + 0.12 * Math.sin(a * 3)); RD.push([Math.cos(a) * r, Math.sin(a) * r * 0.86, rand.range(-0.12, 0.12), rand() * Math.PI, rand()]); rods.tint(i, ['#3f8f86', '#6aa15a', '#c08a4a', '#4f86a8'][i % 4]); }
  const slime = s.blob(1.02, '#b8a077', { bump: 0.16, seed: 6, seg: 12, squash: [1, 0.86, 0.12], opacity: 0.4, cast: false, at: [0, 0, -0.2] }); C.add(slime); const bell = s.group(s.sculpt([{ ball: [0, 0.32, 0], r: [0.15, 0.17, 0.15] }, { ball: [0, 0.5, 0], r: [0.13, 0.06, 0.13], cut: true, melt: 0.02 }, { limb: [[0, 0.2, 0], [0, 0.1, 0]], r: [0.07, 0.03] }], '#dfe7d2', { cell: 0.02, melt: 0.05 }), s.tube([[0, 0.12, 0], [0.03, 0, 0], [-0.02, -0.14, 0], [0, -0.3, 0]], 0.014, '#dfe7d2')); bell.position.set(0.78, 0.86, 0.1); bell.rotation.z = -0.5; C.add(bell); const d = dots(s, C, 90, { cast: false });
  // Bits in the water, living flakes, and bubbles.
  const N = s.low ? 170 : 300, bits = s.many('ball', N, 'white', { r: 1, seg: 1, cast: false, rough: 0.9 }), P = Array.from({ length: N }, (_, i) => ({ i, q: rand.range(-5, 5), u: rand(), z: rand.range(FRONT - 0.6, FRONT - 0.08), a: rand() * TAU, f: [rand(), rand(), rand()] })); root.add(bits.mesh); const NB = s.low ? 70 : 150, bub = s.many('ball', NB, 'white', { r: 0.035, seg: 1, cast: false }), BU = Array.from({ length: NB }, (_, i) => [rand.range(-0.8, 2.15), rand(), rand.range(-0.9, 1.15), rand.range(0.7, 1.3), i / NB]); root.add(bub.mesh); const crowd = s.many('ball', 90, '#7d6240', { r: 1, seg: 1, cast: false, rough: 1 }), CR = Array.from({ length: 90 }, () => [rand.range(-0.8, 2.15), rand.range(0.15, 1.75), rand.range(0.2, 1.15), rand.range(0.05, 0.1), rand() * 6]); root.add(crowd.mesh); const loop = s.many('ball', 16, '#6d5334', { r: 0.075, seg: 1, cast: false }); root.add(loop.mesh);
  const TINT = { dirt: s.tone('#6e5434'), paper: s.tone('#ece7da') }; let now = plant(80, true), clock = 1, flush = 0, live = 1, turn = 0; const col = new THREE.Color(), W = s.tone('water'), B = s.tone('#6f5a3a'), mix = (m, bod, extra = 0) => { const k = clamp(Math.log10(1 + bod * 0.35) / 2.1 + extra, 0, 1); m.material.color.copy(col.copy(W).lerp(B, k)); m.material.opacity = 0.3 + 0.5 * k; };
  s.anchor('bowl', () => root.visible && [BX, LAWN + 0.7, 0.05]); s.anchor('screenAt', () => root.visible && [-4.6, 0.95, 0.35]); s.anchor('primary', () => root.visible && [-2.6, 0.22, FRONT - 0.05]); s.anchor('tankAt', () => root.visible && [1.5, 0.95, FRONT]); s.anchor('meal', () => root.visible && [0.75, 4.85, 1.0]); s.anchor('returnAt', () => root.visible && [3.5, -0.24, FRONT + 0.25]); s.anchor('outlet', () => root.visible && [6.3, 0.75, 0.7]); s.anchor('eggAt', () => root.visible && [3.5, LAWN + 1.5, -2.5]); s.anchor('flameAt', () => root.visible && [6.7, LAWN + 1.65, -3.3]);
  s.label('screen', () => root.visible && [-4.45, 0, FRONT], { side: 'bottom' }); s.label('first settling', () => root.visible && [-2.35, 0, FRONT], { side: 'bottom' }); s.label('air and bacteria', () => root.visible && [0.7, -0.4, FRONT], { side: 'bottom' }); s.label('last settling', () => root.visible && [3.75, 0.05, FRONT], { side: 'top' }); s.label('river', () => root.visible && [6.4, 0, FRONT], { side: 'bottom' });
  return {
    root, flush() { flush = 5; },
    tune() { now = plant(p.air, p.back); mix(wet[0], now.after[0]); mix(wet[1], now.after[1] * 0.8); mix(wet[2], 30 + now.after[3], p.back ? 0.22 : 0.05); mix(wet[3], now.after[3] * 1.2); mix(channel, now.after[4] * 0.55); sl2.scale.y = p.back ? 1.25 : 0.35; },
    update(dt, t) {
      flush = Math.max(0, flush - dt); water.position.y = 0.42 + (flush > 3.6 ? 0.08 * Math.sin((5 - flush) * 9) : 0); live += ((p.back ? 1 : 0.12) - live) * Math.min(1, dt * 0.8); const O = now.O;
      for (const o of P) {
        o.q += dt * (0.42 + 0.14 * o.f[2]) * (1 + (flush > 0 && o.q < -3 ? 1.2 : 0)); if (o.q > 5.4) { o.q = -5.4 - rand() * 0.6; o.f = [rand(), rand(), rand()]; } const q = o.q, paper = o.i % 7 === 2; let x = q, y = 0.75, r = paper ? 0.05 : 0.032; const w = Math.sin(t * 1.2 + o.a) * 0.05;
        if (q < T[0][0]) { const u = clamp((q + 6) / 0.9, 0, 1); x = lerp(-5.6, -5.05, u); r = 0; } else if (q < T[1][0]) { y = 0.2 + o.u * 1.05; if (paper && q > -4.5) r = 0; } else if (q < T[1][1]) { const u = (q - T[1][0]) / 2.4, sink = o.f[0] < 0.36, fall = 0.4 + o.f[1] * 0.5; y = sink ? Math.max(0.16, lerp(0.4 + o.u * 1.2, 0.14, clamp(u / fall, 0, 1))) : 0.35 + o.u * 1.25; if (sink) r *= 1.35 * (1 - seg(u, 0.88, 1)); if (paper) r = 0; } else if (o.f[0] < 0.36 || paper) r = 0; else if (q < T[2][1]) { const u = (q - T[2][0]) / 3.25; y = 0.3 + o.u * 1.4 + Math.sin(t * 2.2 + o.a) * 0.12 * O; if (o.f[1] < now.eaten) r *= 1 - seg(u, 0.15 + o.f[2] * 0.55, 0.3 + o.f[2] * 0.6); } else if (o.f[1] < now.eaten) r = 0; else if (q < 5.02) { y = lerp(0.4 + o.u, 1.4, (q - 2.5) / 2.5); } else { x = 5.5 + ((q - 5) / 0.4) * 1.9; y = 0.35 + o.u * 0.6; }
        if (r < 0.004) { bits.hide(o.i); continue; } bits.at(o.i, x, y + w, o.z, r).tint(o.i, paper ? TINT.paper : TINT.dirt); } bits.done();
      BU.forEach(([x, u, z, v, k], i) => { if (k >= p.air / 100) { bub.hide(i); return; } const h = (u + t * 0.55 * v) % 1; bub.at(i, x + Math.sin(h * 9 + i) * 0.07, 0.12 + h * 1.72, z, 0.6 + h * 0.8); }); bub.done();
      CR.forEach(([x, y, z, r, a], i) => { if (i / 90 > live) { crowd.hide(i); return; } const calm = 1 - O, yy = lerp(y + Math.sin(t * 1.4 + a) * 0.16, 0.12 + (i % 5) * 0.045, calm * 0.95); crowd.at(i, x + Math.cos(t * 1.1 + a) * 0.16 * O, yy, z, r); }); crowd.done();
      for (let i = 0; i < 16; i++) { if (!p.back) { loop.hide(i); continue; } const q = line[Math.floor(((i / 16 + t * 0.06) % 1) * 60)]; loop.at(i, q.x, q.y, q.z + 0.03, 1); } loop.done();
      // In the lens: food and oxygen go in, carbon dioxide and new bacteria come out.
      RD.forEach(([x, y, z, a, k], i) => { if (i / 46 > 0.25 + 0.75 * live) { rods.hide(i); return; } const w = O * 0.03; rods.turn(i, x + Math.sin(t * 2 + k * 9) * w, y + Math.cos(t * 1.7 + k * 7) * w, z, 1, q4.setFromAxisAngle(zz, a + Math.sin(t + k * 6) * 0.2 * O)); }); rods.done(); slime.scale.setScalar(0.6 + 0.4 * live); bell.rotation.z = -0.5 + Math.sin(t * 1.3) * 0.08; bell.visible = O > 0.3 && live > 0.4;
      turn = (turn + dt * 0.16 * (0.15 + O)) % 1; d.begin(); for (let i = 0; i < 11; i++) { const u = (turn + i / 11) % 1, a = i * 2.4 + 0.5, come = seg(u, 0, 0.6), r = lerp(1.5, 0.35, come), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.9, f = C.fade(x, y) * (1 - seg(u, 0.55, 0.65)); d.put(x, y, 0.3, 0.075 * f, '#7a5a36'); if (O > 0.15) { const b = a + 1.1, ox = Math.cos(b) * r, oy = Math.sin(b) * r * 0.9, g = C.fade(ox, oy) * (1 - seg(u, 0.55, 0.65)) * sm(O * 1.6); d.put(ox - 0.045, oy, 0.32, 0.062 * g, ATOM.O[0]); d.put(ox + 0.045, oy, 0.32, 0.062 * g, ATOM.O[0]); const go = seg(u, 0.62, 1), c = a + 2.2, q = lerp(0.6, 1.5, go), cx = Math.cos(c) * q, cy = Math.sin(c) * q * 0.9, e = u > 0.62 ? C.fade(cx, cy) * sm(O * 1.6) : 0; d.put(cx, cy, 0.32, 0.06 * e, ATOM.C[0]); d.put(cx - 0.085, cy, 0.32, 0.055 * e, ATOM.O[0]); d.put(cx + 0.085, cy, 0.32, 0.055 * e, ATOM.O[0]); } } d.end();
      const clean = now.after[4] < 40; shoal.forEach((g, i) => { g.k = (g.k ?? 1) + clamp((clean ? 1 : 0) - (g.k ?? 1), -dt * 0.5, dt * 0.5); g.visible = g.k > 0.02; const a = t * (0.35 + i * 0.07) + i * 2, c = Math.cos(a); g.position.set(6.4 + c * 0.62 + (1 - g.k) * 0.9, 0.38 + i * 0.22 + Math.sin(a * 2) * 0.05, 0.55 + Math.sin(a) * 0.3 - i * 0.35 - (1 - g.k) * 2.6); g.rotation.y = -a - Math.PI / 2; g.swim(t * 7 + i); });
      const gasOn = p.back || p.air > 0; fire.forEach((g, i) => { g.visible = gasOn; g.scale.setScalar((i ? 0.75 : 0.5) * (1 + 0.1 * Math.sin(t * 9 + i * 2))); }); ball.scale.setScalar(0.96 + 0.04 * Math.sin(t * 0.4));
      if ((clock += dt) < 0.15) return; clock = 0; const v = now.after[4]; s.read('a', v < 20 ? 'Clean enough for the river' : v < 60 ? 'Still a burden for the river' : 'Dirty: fish would suffocate'); s.read('b', `${fmt(v)} mg/l, counted as oxygen (sewage: 300)`); s.read('c', !p.back ? 'Too few: they are washed out faster than they grow' : p.air < 10 ? 'They cannot breathe and stop eating' : `About ${fmt(now.X, 1)} grams of living flakes in a litre`); s.read('d', `${fmt((1 - v / 300) * 100, 0)} % after about a day`);
    },
    chart(ctx, w, h, c) { steps(ctx, w, h, c, ['sewer', 'screen', 'settled', 'bacteria', 'river'], [{ name: 'dirt that rots (mg of oxygen per litre)', data: now.after, color: '#8a6a45', show: (v) => Math.round(v) }], 0, 2.6); },
  };
}
