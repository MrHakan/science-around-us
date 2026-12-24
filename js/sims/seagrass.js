// Seagrass. A flowering plant under water whose depth is set by light, the mat of old roots and stems that grows under a meadow
// for thousands of years, and the scar of an anchor that the slow runners have to close from both sides.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';
import { fish } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'seagrass',
  label: 'Seagrass on the sea floor, cut open: ribbon leaves above, a creeping stem with roots below, and a column that shows how light fades with depth',
  mood: 'sea',
  shadow: 7,
  views: {
    home: { from: [0.9, 2.9, 9.8], at: [0.25, 2.0, 0] },
    plant: { from: [0.9, 2.9, 9.8], at: [0.25, 2.0, 0] },
    root: { from: [2.1, 1.9, 6.2], at: [1.2, 0.95, 0] },
    mat: { from: [2.6, 3.5, 9.4], at: [0, 1.95, 0] },
    core: { from: [1.0, 2.0, 7.0], at: [0.1, 1.6, 0] },
    scar: { from: [1.4, 6.0, 8.6], at: [0, 0.35, 0.2] },
    edge: { from: [2.6, 2.5, 5.2], at: [0.3, 0.45, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'plant', options: [{ value: 'plant', label: 'A plant under water' }, { value: 'mat', label: 'The mat below the meadow' }, { value: 'scar', label: 'The scar of an anchor' }] },
    depth: { label: 'Depth', min: 0, max: 60, step: 1, value: 12, unit: 'm', digits: 0, when: (p) => p.mode === 'plant' },
    water: { label: 'The water is', value: 'clear', options: [{ value: 'clear', label: 'Very clear' }, { value: 'usual', label: 'A little cloudy' }, { value: 'murky', label: 'Murky' }], when: (p) => p.mode === 'plant' },
    age: { label: 'Years gone by', min: 0, max: 6000, step: 50, value: 4000, digits: 0, when: (p) => p.mode === 'mat' },
    rise: { label: 'The mat rises by', min: 0.3, max: 1, step: 0.1, value: 0.6, unit: 'mm a year', digits: 1, when: (p) => p.mode === 'mat' },
    carbon: { label: 'Carbon buried', min: 10, max: 140, step: 1, value: 25, unit: 'g per m² a year', digits: 0, when: (p) => p.mode === 'mat' },
    years: { label: 'Years since the anchor', min: 0, max: 60, step: 0.5, value: 0, digits: 0, when: (p) => p.mode === 'scar' },
    wide: { label: 'Width of the scar', min: 0.2, max: 4, step: 0.1, value: 1.6, unit: 'm', digits: 1, when: (p) => p.mode === 'scar' },
    creep: { label: 'Runners grow', min: 1, max: 6, step: 0.5, value: 3, unit: 'cm a year', digits: 1, when: (p) => p.mode === 'scar' },
    again: { label: 'Another anchor every ten years', value: false, when: (p) => p.mode === 'scar' },
  },
  actions: { bloom: { label: 'Flower and fruit', primary: true }, grow: 'Let the mat grow', die: 'The meadow dies', heal: 'Let the years pass' },
  readouts: {
    a: { plant: 'Light that is left', mat: 'The mat is', scar: 'Bare strip' },
    b: { plant: 'For each gram of sugar it uses', mat: 'Its lowest layer is', scar: 'Years since the first anchor' },
    c: { plant: 'In this water it can grow down to', mat: 'Carbon under each square metre', scar: 'The scar would close after' },
    d: { plant: 'The meadow at this depth', mat: 'A forest soil buries', scar: 'New ground each year' },
  },
  notes: {
    leaf: { title: 'Leaves', text: 'Flat green ribbons. They take up light, and also gases and nutrients from the water.' },
    stem: { title: 'A creeping stem', text: 'It grows along the ground or upwards and sends up a bundle of leaves every few centimetres.' },
    light: { title: 'Light', text: 'Every metre of water takes away a part of it. In the deep it gets too dark for any plant.' },
    top: { title: 'The meadow', text: 'Its leaves slow the water. Sand and fine bits sink down between them.' },
    mat: { title: 'The mat', text: 'Old stems and roots with sand in the gaps. Hardly any oxygen gets in, so they barely rot.' },
    strip: { title: 'The scar', text: 'Anchor and chain have torn out plants with their stems.' },
    rim: { title: 'The edge', text: 'From here the stems have to creep back in, a few centimetres a year.' },
  },
  anchors: ['roots', 'flower', 'bottom', 'anchor'],
  chart: { height: 146, label: 'How much light is left at each depth, how the mat grows over the years, or how the bare strip closes' },

  build(s) {
    const { p } = s, scenes = { plant: plant(s), mat: mat(s), scar: scar(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { bloom() { go('plant'); scenes.plant.bloom(); }, grow() { go('mat'); scenes.mat.grow(); }, die() { go('mat'); scenes.mat.die(); }, heal() { go('scar'); scenes.scar.heal(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** One ribbon leaf, 1 high, bent a little; or a tuft of several, leaning outwards. */
function ribbon(s, n = 1, wide = 0.07) { const { THREE } = s, pos = [], idx = [], SEG = 7, r = rng(n * 7 + 3); for (let k = 0; k < n; k++) { const a = (k / n) * TAU + r() * 0.8, lean = n > 1 ? 0.12 + 0.22 * r() : 0.1, tall = n > 1 ? 0.7 + 0.3 * r() : 1, twist = r() * 1.2, o = pos.length / 3; for (let i = 0; i <= SEG; i++) { const u = i / SEG, x = lean * u ** 1.7, w = (wide / 2) * (u > 0.92 ? 0.6 : 1), b = a + twist * u; for (const q of [-1, 1]) pos.push(Math.cos(a) * x - Math.sin(b) * w * q, u * tall, Math.sin(a) * x + Math.cos(b) * w * q); if (i < SEG) idx.push(o + 2 * i, o + 2 * i + 1, o + 2 * i + 2, o + 2 * i + 1, o + 2 * i + 3, o + 2 * i + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const swing = (THREE) => { const e = new THREE.Euler(), q = new THREE.Quaternion(); return (x, z, turn) => q.setFromEuler(e.set(x, turn, z, 'XYZ')); };

// ---------- light and depth: 1 unit = 20 cm for the plant ----------

export const FADE = { clear: 0.057, usual: 0.09, murky: 0.2 };
/** Share of the light at the surface that is left at a depth in metres. */
export const lit = (depth, water) => Math.exp(-FADE[water] * depth);
/** Sugar made for each gram used through the year: 1 at a tenth of the light, no more than 3.6 in full light. */
export const gain = (light) => 3.6 * Math.tanh(light / 0.35);
export const limit = (water) => Math.log(10) / FADE[water];

function plant(s) {
  const { p, THREE } = s, { root, take, on } = own(s), SX = 1.35, G = 0.95; take(s.box(6.0, G, 1.9, 'sand', { at: [SX, G / 2 - 0.02, -0.5], tex: 'sand', r: 0.04 }));
  // The cut: a creeping stem in front of the sand with roots below and bundles of leaves above.
  const pts = Array.from({ length: 9 }, (_, i) => [SX - 2.4 + i * 0.6, G - 0.3 + 0.07 * Math.sin(i * 1.7), 0.5]), stem = take(s.tube(pts, 0.095, '#8a5a34', { seg: 60 })); void stem; const fuzz = take(s.many(new THREE.CylinderGeometry(0.012, 0.03, 0.2, 5), 70, '#5e3d24', { cast: false })), turn = swing(THREE), r = rng(5); for (let i = 0; i < 70; i++) { const u = r(), k = u * 8, a = Math.floor(k), f = k - a, A = pts[a], B = pts[Math.min(8, a + 1)]; fuzz.turn(i, lerp(A[0], B[0], f), lerp(A[1], B[1], f) + 0.08, 0.5 + r.range(-0.06, 0.09), 1, turn(r.range(-0.7, 0.7), r.range(-0.9, 0.9), 0)); } fuzz.done(); for (let i = 0; i < 13; i++) { const x = SX - 2.2 + i * 0.37, y = G - 0.36, d = r.range(0.28, 0.52), k = r.range(-0.16, 0.16); take(s.tube([[x, y, 0.5], [x + k * 0.5, y - d * 0.5, 0.52], [x + k, y - d, 0.5]], 0.022, '#d9c7a0', { seg: 12 })); }
  const SH = [0.5, 1.7, 2.9, 4.1, 5.3, 6.6, 7.6], PER = 6, bases = SH.map((k) => { const a = Math.floor(k), f = k - a; return [lerp(pts[a][0], pts[a + 1][0], f), G - 0.18, 0.5]; }), leaves = take(s.many(ribbon(s, 1, 0.075), SH.length * PER + 150, 'white', { rough: 0.6, flat: false })), info = Array.from({ length: SH.length * PER + 150 }, (_, i) => { if (i < SH.length * PER) { const b = bases[Math.floor(i / PER)]; return [b[0] + r.range(-0.05, 0.05), b[1], b[2] + r.range(-0.05, 0.05), r.range(2.0, 3.7), r() * TAU, r.range(-0.16, 0.16), r()]; } return [SX + r.range(-2.85, 2.85), G - 0.03, r.range(-1.35, 0.25), r.range(1.7, 3.3), r() * TAU, r.range(-0.14, 0.14), r()]; }); for (const b of bases) take(s.cyl(0.07, 0.42, '#7b5534', { top: 0.05, at: [b[0], b[1] - 0.02, b[2]] }));
  // The water column with the light that is left, 60 m high.
  const CX = -2.75, CH = 4.4, cells = Array.from({ length: 30 }, (_, i) => { const m = take(s.box(0.78, CH / 30 + 0.002, 0.5, 'white', { r: 0, plain: true, cast: false, at: [CX, 0.12 + CH - ((i + 0.5) * CH) / 30, 0] })); m.material = m.material.clone(); return m; }), bright = s.tone('#bfe9ee'), dark = s.tone('#0b2338'); take(s.box(1.0, 0.1, 0.7, 'darkwood', { at: [CX, 0.05, 0] })); const at = (d) => 0.12 + CH - (d / 60) * CH, mark = take(s.group(s.cone(0.12, 0.28, 'hot', { rot: [0, 0, Math.PI / 2] }))), floor = take(s.box(0.98, 0.03, 0.66, 'warn', { r: 0 })); for (const d of [0, 20, 40, 60]) s.label(`${d} m`, on(() => [CX - 0.45, at(d), 0.2]), { side: 'left', plain: true });
  // Flower stalk, then fruits that rise like corks.
  const fx = bases[3], stalk = take(s.group(s.cyl(0.03, 1.7, '#8fae5a', { at: [0, 0.85, 0] }), ...[-1, 0, 1].map((k) => s.group(...Array.from({ length: 4 }, (_, i) => s.ball(0.055, i % 2 ? '#d9d08a' : '#a9b85a', { at: [k * 0.1, 1.55 + i * 0.1 - Math.abs(k) * 0.12, 0.03 * (i % 2)] }))))) ), fruits = Array.from({ length: 3 }, () => take(s.ball(0.13, '#5f7d2f', { rough: 0.35 }))); fruits.forEach((f) => f.scale.set(1, 1.3, 1)); stalk.position.set(fx[0] + 0.12, fx[1], fx[2] + 0.1); let bloom = 0, clock = 0; const swimmer = take(fish(s, { l: 0.55, colour: '#c9b06a' }));
  const colour = new THREE.Color(), green = s.tone('#4f8f3a'), young = s.tone('#8fc05a'), brown = s.tone('#7a6238'), look = () => { const l = lit(p.depth, p.water), g = gain(l); return { l, g, ok: clamp((g - 0.75) / 0.35, 0, 1) }; };
  s.anchor('leaf', on(() => [bases[5][0] + 0.1, G + 1.9 * lerp(0.35, 1, look().ok), 0.55])); s.anchor('stem', on(() => [pts[2][0], pts[2][1], 0.62])); s.anchor('roots', on(() => [pts[6][0], G - 0.7, 0.56])); s.anchor('light', on(() => [CX + 0.42, at(p.depth), 0.3])); s.anchor('flower', on(() => bloom > 0 && [stalk.position.x + 0.05, G + 1.55 * Math.min(1, bloom / 3), 0.65])); s.label('light', on(() => [CX, 0.12 + CH + 0.02, 0]), { side: 'top' });
  return {
    root, start() { bloom = 0; }, bloom() { bloom = 0.01; },
    update(dt, t) {
      const { l, g, ok } = look(); cells.forEach((m, i) => { const q = lit((i + 0.5) * 2, p.water); m.material.color.copy(dark).lerp(bright, q ** 0.6); }); mark.position.set(CX + 0.62, at(p.depth), 0.1); floor.position.set(CX, at(Math.min(60, limit(p.water))), 0);
      info.forEach(([x, y, z, tall, a, lean, q], i) => { const h = tall * lerp(0.28, 1, ok), w = 0.09 * Math.sin(t * 0.9 + x * 0.8 + q) + 0.05 * Math.sin(t * 1.7 + z * 2 + q * 5); if (ok < 0.02 && i % 3) return leaves.hide(i); leaves.turn(i, x, y, z, [1, h, 1], turn(lean * 0.6 + w * 0.4, -lean - w - (1 - ok) * 0.5 * (q - 0.5), a)); leaves.tint(i, colour.copy(q > 0.7 ? young : green).lerp(brown, 1 - ok)); return 0; }); leaves.done();
      if (bloom > 0) { bloom += dt; if (bloom > 14) bloom = 0; } const up = clamp(bloom / 3, 0, 1) * (bloom > 12 ? clamp(14 - bloom, 0, 1) / 2 : 1) * (ok > 0.3 ? 1 : 0); stalk.visible = up > 0.02; stalk.scale.setScalar(Math.max(0.02, up)); fruits.forEach((f, i) => { const u = bloom - 5 - i * 0.9; f.visible = bloom > 4 && ok > 0.3 && u < 7; const rise = Math.max(0, u - 1) ** 1.3 * 0.55; f.position.set(stalk.position.x - 0.12 + i * 0.13 + 0.25 * rise * 0.5 + 0.08 * Math.sin(t * 2 + i), G + 1.42 + 0.1 * i + rise, 0.68); f.scale.setScalar(clamp((bloom - 4) / 1.5, 0.05, 1)); });
      swimmer.position.set(SX + 2.6 * Math.sin(t * 0.17), 3.5 + 0.2 * Math.sin(t * 0.6), -0.9); swimmer.rotation.y = Math.cos(t * 0.17) > 0 ? 0 : Math.PI;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${fmt(100 * l, l < 0.095 ? 1 : 0)} %`); s.read('b', `it makes ${fmt(g, 1)} grams`); s.read('c', `about ${fmt(limit(p.water))} m`); s.read('d', g >= 1.5 ? 'thrives' : g >= 1.05 ? 'gets by, but thinly' : g >= 0.95 ? 'is at its limit' : 'starves, too dark'); }
    },
    chart(ctx, w, h, c) {
      const X = 58, xs = Array.from({ length: 61 }, (_, i) => i), lines = ['clear', 'usual', 'murky'].map((k) => ({ data: xs.map((d) => [d, 100 * lit(d, k)]), color: k === p.water ? c.accent : c.muted, width: k === p.water ? 3 : 1.2 })), m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: 100, series: [{ data: [[0, 10], [60, 10]], color: c.hot, width: 1.4, dash: [5, 4] }, ...lines] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.depth), m.my(100 * lit(p.depth, p.water)), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 10, 20, 30, 40]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '60 m deep', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'light that is left' : 'light that is left, in clear, cloudy and murky water', w - 24, 27, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'needed', w - 24, m.my(10) - 6, { color: c.hot, size: 11, align: 'right' });
    },
  };
}

// ---------- the mat: 1 metre is 0.7 units ----------

/** Thickness in metres and carbon in kilograms per m² after some years; when the meadow is dead, the top wears away by 2 cm a year. */
export const layers = (years, rise, carbon) => ({ thick: (years * rise) / 1000, stock: (years * carbon) / 1000 });
const WEAR = 0.02, UPM = 0.7;

function mat(s) {
  const { p, THREE } = s, { root, take, on } = own(s), W = 5.6, D = 2.4, B = 0.55; take(s.box(W, B, D, 'rock', { at: [0, B / 2, -0.4], r: 0.03 })); const body = take(s.box(W, 1, D, '#6d5238', { r: 0, rough: 1 })), turn = swing(THREE), r = rng(8), sticks = take(s.many(new THREE.CylinderGeometry(0.022, 0.022, 1, 6), 520, 'white', { cast: false })), list = Array.from({ length: 520 }, () => [r.range(-W / 2 + 0.12, W / 2 - 0.12), r(), r.range(0.16, 0.5), r() < 0.62 ? r.range(-0.35, 0.35) : r.range(1.1, 1.9), r()]), grains = take(s.many('ball', 380, 'white', { r: 0.026, cast: false })), sand = Array.from({ length: 380 }, () => [r.range(-W / 2 + 0.05, W / 2 - 0.05), r(), r()]), tufts = take(s.many(ribbon(s, 6, 0.05), 260, 'white', { rough: 0.6 })), ground = Array.from({ length: 260 }, () => [r.range(-W / 2 + 0.1, W / 2 - 0.1), r.range(-1.5, 0.75), r.range(0.55, 0.95), r() * TAU, r()]), drops = take(s.many('ball', 60, '#d8c08a', { r: 0.03, cast: false })), fall = Array.from({ length: 60 }, () => [r.range(-W / 2, W / 2), r(), r.range(-1.3, 0.8), r.range(0.1, 0.2)]), gas = take(s.many('ball', 40, 'white', { r: 0.04, cast: false, opacity: 0.7 })); const bright = s.tone('#a5805a'), old = s.tone('#4a3526'), c1 = new THREE.Color(), g1 = s.tone('#4f8f3a'), g2 = s.tone('#7fb04f'), pale = s.tone('#d9c79a'), sandOld = s.tone('#a18f68');
  for (let k = 1; k <= 6; k++) { take(s.box(0.16, 0.02, 0.05, 'white', { at: [W / 2 + 0.12, B + k * UPM, 0.8], r: 0 })); s.label(`${k} m`, on(() => [W / 2 + 0.24, B + k * UPM, 0.8]), { side: 'right', plain: true }); } take(s.cyl(0.025, 4.3, 'white', { at: [W / 2 + 0.12, B + 2.15, 0.8] }));
  let run = 0, mine = 0, dead = 0, lost = 0, left = 0, clock = 0; const now = () => layers(p.age, p.rise, p.carbon), left2 = () => Math.max(0, now().thick - lost), tall2 = () => left2() * UPM;
  s.anchor('top', on(() => [0.7, B + tall2() + 0.5, 0.6])); s.anchor('mat', on(() => left2() > 0.15 && [-0.9, B + tall2() * 0.55, 0.85])); s.anchor('bottom', on(() => [1.4, B + 0.06, 0.85]));
  return {
    root, start() { run = 0; dead = 0; lost = 0; }, grow() { s.set('age', 0); mine = 0; run = 1; dead = 0; lost = 0; left = 0; }, die() { run = 0; dead = 0.001; lost = 0; left = 0; if (p.age < 500) s.set('age', 4000); },
    update(dt, t) {
      if (run && Math.abs(p.age - mine) > 120) run = 0; if (run) { const next = Math.min(6000, p.age + dt * 420); s.set('age', next); mine = next; if (next >= 6000) run = 0; }
      if (dead) for (left = Math.min(left + dt * 6, 2); left >= 0.1; left -= 0.1) { dead += 0.1; lost = Math.min(now().thick, lost + WEAR * 0.1); } // six years a second
      const H = tall2(), alive = !dead; body.scale.y = Math.max(0.001, H); body.position.set(0, B + H / 2, -0.4); body.visible = H > 0.005; const z = -0.4 + D / 2, full = Math.max(0.001, now().thick * UPM);
      list.forEach(([x, u, len, a, q], i) => { const y = u * full; if (y > H - 0.03 || i > 60 + full * 180) return sticks.hide(i); const l = Math.min(len, 0.1 + H); sticks.turn(i, x, B + y, z + 0.015, [1, l, 1], turn(0, a > 1 ? Math.PI / 2 + (a - 1.5) : a, 0)); sticks.tint(i, c1.copy(old).lerp(bright, clamp(1 - (H - y) / 1.6, 0.05, 1) * (0.6 + 0.4 * q))); return 0; }); sticks.done(); sand.forEach(([x, u, q], i) => { const y = u * full; if (y > H - 0.02 || i > 40 + full * 130) return grains.hide(i); grains.at(i, x, B + y, z + 0.01, 0.6 + 0.7 * q).tint(i, c1.copy(sandOld).lerp(pale, u)); return 0; }); grains.done();
      ground.forEach(([x, gz, tall, a, q], i) => { const w = 0.12 * Math.sin(t * 1.1 + x * 1.2 + q * 2); if (!alive && (q > 0.12 || dead > 12)) return tufts.hide(i); tufts.turn(i, x, B + H - 0.03, gz, [1, tall, 1], turn(w * 0.4, -w, a)).tint(i, q > 0.6 ? g2 : g1); return 0; }); tufts.done(); fall.forEach(([x, u, fz, sp], i) => { if (!alive) return drops.hide(i); const v = (u + t * sp) % 1; drops.at(i, x + 0.35 * v, B + H + 1.7 * (1 - v), fz); return 0; }); drops.done(); for (let i = 0; i < 40; i++) { const v = (i / 40 + t * 0.22) % 1; if (alive || H < 0.05) gas.hide(i); else gas.at(i, ((i * 0.618) % 1 - 0.5) * W, B + H + 2.2 * v, -1 + ((i * 0.381) % 1) * 1.8, 0.6 + v); } gas.done();
      if ((clock -= dt) < 0) { clock = 0.12; const { stock } = now(), part = H / full; s.read('a', H < 0.02 ? (p.age > 100 ? 'worn away' : 'not there yet') : `${fmt(H / UPM, 1)} m thick`); s.read('b', p.age ? `${fmt(Math.round(p.age / 50) * 50)} years old` : 'just begun'); s.read('c', `${fmt(stock * (dead ? part : 1), stock < 10 ? 1 : 0)} kg${dead ? `, dead for ${fmt(Math.floor(dead))} years` : ''}`); s.read('d', 'about 4 to 6 g per m² a year'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, top = Math.max(2, Math.ceil(6 * p.rise)), m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 6000, ymin: 0, ymax: top, series: [{ data: [[0, 0], [6000, 6 * p.rise]], color: c.muted, width: 1.4, dash: [5, 4] }, { data: [[0, 0], [p.age, now().thick]], color: c.accent, width: 3.2 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.age), m.my(left2()), 5.5, 0, TAU); ctx.fill(); for (const v of [0, top / 2, top]) label(ctx, `${fmt(v, v % 1 ? 1 : 0)} m`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 1000, 2000, 3000, 4000]) label(ctx, fmt(v), m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '6000' : '6000 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'thickness of the mat', X + 10, 27, { color: c.accent, size: 12 });
    },
  };
}

// ---------- the scar: 1 unit = 1 m ----------

/** Width in metres that is still bare after t years, when runners creep in from both sides; with a new anchor every ten years if wanted. */
export const bare = (t, wide, creep, again) => Math.max(0, wide - (2 * creep * (again ? t % 10 : t)) / 100);

function scar(s) {
  const { p, THREE } = s, { root, take, on } = own(s), W = 8.4, D = 5.0; take(s.box(W + 0.2, 0.5, D + 0.2, 'sand', { at: [0, -0.26, 0], tex: 'sand', r: 0.04 })); const turn = swing(THREE), r = rng(14), COL = 58, ROW = 30, n = COL * ROW, tufts = take(s.many(ribbon(s, 5, 0.045), n, 'white', { rough: 0.6 })), line = (z) => 0.55 * Math.sin(z * 0.8 + 0.4), field = Array.from({ length: n }, (_, i) => { const x = ((i % COL) / (COL - 1) - 0.5) * W + r.range(-0.06, 0.06), z = (Math.floor(i / COL) / (ROW - 1) - 0.5) * D + r.range(-0.07, 0.07); return [x, z, r.range(0.5, 0.85), r() * TAU, r(), Math.abs(x - line(z)), Math.cos(Math.atan(0.44 * Math.cos(z * 0.8 + 0.4)))]; });
  const hook = take(s.group(s.box(0.09, 1.0, 0.09, 'iron', { at: [0, 0.5, 0], r: 0.02 }), s.tube([[-0.42, 0.34, 0], [-0.3, 0.06, 0], [0, -0.04, 0], [0.3, 0.06, 0], [0.42, 0.34, 0]], 0.055, 'iron', { seg: 30 }), s.cone(0.1, 0.2, 'iron', { at: [-0.45, 0.4, 0], rot: [0, 0, 0.35] }), s.cone(0.1, 0.2, 'iron', { at: [0.45, 0.4, 0], rot: [0, 0, -0.35] }), s.cyl(0.035, 0.6, 'iron', { at: [0, 0.88, 0], rot: [Math.PI / 2, 0, 0] }), s.ring(0.09, 0.025, 'iron', { at: [0, 1.08, 0] }))); hook.position.set(line(1.9), 0.12, 1.9); hook.rotation.set(-1.15, 0.2, 0); const chain = take(s.many(new THREE.TorusGeometry(0.06, 0.018, 6, 12), 60, 'iron')), bits = take(s.many(ribbon(s, 1, 0.05), 26, 'white')), loose = Array.from({ length: 26 }, () => [r.range(-0.45, 0.45), r.range(-2.3, 2.3), r() * TAU, r()]), dead = s.tone('#8a7445'), g1 = s.tone('#4f8f3a'), g2 = s.tone('#83b652'), c1 = new THREE.Color();
  let run = 0, mine = 0, clock = 0; const now = () => bare(p.years, p.wide, p.creep, p.again), fresh = () => (p.again ? p.years % 10 < 1.5 : p.years < 1.5); s.anchor('strip', on(() => [line(0.4), 0.05, 0.4])); s.anchor('rim', on(() => [line(1.3) + Math.max(0.12, now() / 2) + 0.05, 0.35, 1.3])); s.anchor('anchor', on(() => fresh() && [line(1.9) + 0.1, 0.35, 2.0]));
  return {
    root, start() { run = 0; }, heal() { s.set('years', 0); mine = 0; run = 1; },
    update(dt, t) {
      if (run && Math.abs(p.years - mine) > 2) run = 0; if (run) { const next = Math.min(60, p.years + dt * 2.6); s.set('years', next); mine = next; if (next >= 60) run = 0; } const half = now() / 2, first = p.wide / 2; field.forEach(([x, z, tall, a, q, off, k], i) => { const d = off * k; if (d < half) return tufts.hide(i); const w = 0.11 * Math.sin(t * 1.0 + x * 0.9 + z * 0.5 + q), young = d < first ? clamp(1 - (d - half) / 0.35, 0, 1) : 0; tufts.turn(i, x, -0.02, z, [1, tall * lerp(1, 0.4, young), 1], turn(w * 0.5, -w, a)).tint(i, c1.copy(q > 0.6 ? g2 : g1).lerp(g2, young)); return 0; }); tufts.done();
      const show = fresh(); hook.visible = show; for (let i = 0; i < 60; i++) { if (!show) { chain.hide(i); continue; } const z = 1.35 - i * 0.075; chain.turn(i, line(z) + 0.05 * Math.sin(i * 0.7), 0.05, z, 1, turn(i % 2 ? Math.PI / 2 : 0.2, 0, Math.PI / 2)); } chain.done(); loose.forEach(([x, z, a, q], i) => { if (!show) return bits.hide(i); bits.turn(i, line(z) + x * p.wide, 0.03, z, [1, 0.6, 1], turn(1.5, 0, a)).tint(i, c1.copy(dead).lerp(g1, q * 0.5)); return 0; }); bits.done();
      if ((clock -= dt) < 0) { clock = 0.12; const b = now(), close = (100 * p.wide) / (2 * p.creep); s.read('a', b > 0.005 ? `${fmt(b, 2)} m wide` : 'has closed'); s.read('b', `${fmt(Math.floor(p.years + 1e-6))}`); s.read('c', p.again && close > 10 ? 'never, the next anchor comes too soon' : `about ${fmt(close)} years`); s.read('d', `${fmt(p.creep, 1)} cm on each side`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, xs = Array.from({ length: 241 }, (_, i) => i / 4), m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: Math.max(1, p.wide * 1.1), series: [{ data: xs.map((v) => [v, bare(v, p.wide, 1, false)]), color: c.muted, width: 1.3 }, { data: xs.map((v) => [v, bare(v, p.wide, 6, false)]), color: c.muted, width: 1.3 }, { data: xs.map((v) => [v, bare(v, p.wide, p.creep, p.again)]), color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.years), m.my(now()), 5.5, 0, TAU); ctx.fill(); for (const v of [0, p.wide]) label(ctx, `${fmt(v, v ? 1 : 0)} m`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 10, 20, 30, 40]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '60' : '60 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'thin: 1 and 6 cm a year' : 'bare strip; thin lines: runners of 1 and of 6 cm a year', w - 24, 27, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
