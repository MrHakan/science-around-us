// Flowers, seeds and pollinators in three scenes: a flower cut open while pollen tubes grow down to its egg cells,
// strawberries that swell only where a pip was fertilised, and seeds that count water, warmth and winter before they sprout.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { bee, flower, leaf, seedling, thermometer } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- when a seed sprouts (the hydrothermal time model) ----------

// Water is measured as pull (MPa, 0 = wet). A seed sprouts after a fixed sum of (pull above its own threshold) × (warmth above 4 °C).
// The hormone ABA sets the threshold; weeks of cold, damp soil break it down.
const COLD = 4, SUM = 40, pull = (wet) => -0.02 - 3 * (1 - wet / 100) ** 3, brake = (weeks) => Math.exp(-weeks / 4), threshold = (weeks, T) => -0.92 + 1.3 * brake(weeks) + 0.1 * Math.max(0, T - 26);
/** Days until a seed sprouts; z: how sleepy it is compared with the others (in standard deviations). */
export function sproutDay(z, { wet, warmth, winter }) { const left = pull(wet) - threshold(winter, warmth) - 0.16 * z, heat = Math.min(warmth, 26) - COLD; return left > 0.01 && heat > 0 ? SUM / (left * heat) : Infinity; }

export default {
  id: 'flowers',
  label: 'A flower cut open: pollen on its tip, thin tubes growing down through it, and the egg cells at the bottom',
  shadow: 7,
  views: {
    home: { from: [0.8, 3.8, 8.4], at: [0.1, 2.35, 0] },
    tip: { from: [0.7, 4.7, 4.4], at: [0.15, 3.75, 0] },
    ovary: { from: [0.5, 2.3, 4.4], at: [0, 1.95, 0] },
    fruit: { from: [0.8, 2.9, 7], at: [0.1, 2.1, 0] },
    berry: { from: [0.1, 3.1, 11], at: [-0.25, 2.0, 0] },
    lumpy: { from: [0.2, 2.3, 4.9], at: [0.25, 1.95, 0] },
    seed: { from: [0.4, 3.0, 10.8], at: [0, 2.15, 0] },
    inside: { from: [-2.2, 2.9, 5.6], at: [-2.45, 2.55, 0] },
    soil: { from: [1.9, 2.3, 6.6], at: [1.9, 1.85, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'flower', options: [{ value: 'flower', label: 'Inside a flower', view: 'home' }, { value: 'berry', label: 'Bees and strawberries' }, { value: 'seed', label: 'A seed wakes up' }] },
    grains: { label: 'Pollen grains from another plant', min: 0, max: 12, step: 1, value: 9, when: (p) => p.mode === 'flower' },
    after: { label: 'Days after the bee came', min: 0, max: 30, step: 0.1, value: 0.6, digits: 1, when: (p) => p.mode === 'flower' },
    visits: { label: 'Visits by bees', min: 0, max: 20, step: 1, value: 12, when: (p) => p.mode === 'berry' },
    day: { label: 'Days in spring soil', min: 0, max: 20, step: 0.1, value: 6, digits: 1, when: (p) => p.mode === 'seed' },
    winter: { label: 'Weeks of winter before', min: 0, max: 14, step: 0.5, value: 12, digits: 1, when: (p) => p.mode === 'seed' },
    wet: { label: 'Water in the soil', min: 0, max: 100, step: 1, value: 60, unit: '%', when: (p) => p.mode === 'seed' },
    warmth: { label: 'Soil temperature', min: 0, max: 38, step: 1, value: 18, unit: '°C', when: (p) => p.mode === 'seed' },
  },
  actions: { play: { label: 'Play', primary: true }, land: 'Send a bee', start: 'Start again' },
  readouts: { a: 'Now', b: 'Counted', c: 'Result' },
  notes: {
    stigma: { title: 'The sticky tip', text: 'Pollen that lands here can sprout. The plant checks where it comes from: many flowers refuse their own.' },
    anther: { title: 'Pollen', text: 'Each grain brings two sperm cells to an egg. In most plants they form only while the tube grows. A large flower makes hundreds of thousands of grains.' },
    pip: { title: 'Not a seed, a fruit', text: 'Each “pip” on a strawberry is a tiny fruit of its own. The red part is the swollen end of the stalk.' },
    brakeAt: { title: 'Wait or go', text: 'Two hormones pull in opposite directions. Abscisic acid (ABA) says wait, gibberellin (GA) says go.' },
  },
  anchors: ['visitor', 'tube', 'ovule', 'fruit', 'lonely', 'bees', 'flowerAt', 'store', 'root', 'shoot', 'late'],
  chart: { height: 140, label: 'Growth of the pollen tubes, share of fertilised pips, or share of seeds that have sprouted by day' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { flower: cutFlower(s), berry: berries(s), seed: seeds(s) }, KEY = { flower: ['after', 30], seed: ['day', 20], berry: ['visits', 20] };
    let auto = false, mine = false, real = 0; const put = (v) => { mine = true; s.set(KEY[p.mode][0], v); mine = false; }, stop = () => { if (!mine) auto = false; };
    const again = (k) => () => { scenes[k].renew(); }, both = (k) => () => { stop(); scenes[k].renew(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; auto = false; }, after: both('flower'), day: both('seed'), visits: both('berry'), grains: again('flower'), winter: again('seed'), wet: again('seed'), warmth: again('seed') },
      act: { play() { const [k, max] = KEY[p.mode]; if (p[k] >= max) put(0); real = p[k]; auto = true; }, land() { if (p.mode === 'seed') s.set('mode', 'flower'); scenes[p.mode].land(); }, start() { auto = false; put(0); } },
      update(dt, t) {
        // The first two days in the flower go slowly: that is when the tubes grow.
        if (auto) { const [k, max] = KEY[p.mode]; real = Math.min(max, real + dt * (p.mode === 'flower' ? (real < 2 ? 0.28 : 3) : p.mode === 'seed' ? 1.5 : 1.6)); put(k === 'visits' ? Math.round(real) : real); if (real >= max) auto = false; }
        scenes[p.mode].update(dt, t);
      },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const show = (root, m) => { root.add(m.mesh || m); return m; };

// ---------- 1. inside a flower ----------

function cutFlower(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(14), low = s.low, Y0 = 1.12, TOP = 3.72, N = 8;
  // Stem and leaves, petals of the shared flower (the two in front are taken off).
  root.add(s.loft([{ at: [0.35, 0, -0.1], r: 0.1 }, { at: [0.12, 0.5, -0.05], r: 0.09 }, { at: [0, 0.95, 0], r: 0.11 }, { at: [0, Y0 + 0.02, 0], r: 0.24 }], 'leaf', { seg: 20 })); for (const [y, a, k] of [[0.28, 0.35, 1.9], [0.5, 2.9, 1.7]]) { const l = leaf(s, { size: k }); l.position.set(0.2, y, -0.05); l.rotation.set(0, a, 0.35); root.add(l); }
  const whole = flower(s, { h: 9, petal: 'pink' }), { head, petals, sepals, stamens, pistil } = whole.parts; head.removeFromParent(); head.scale.setScalar(9); head.position.set(0, Y0 + 0.02, 0); head.rotation.set(0, Math.PI / 6, 0); root.add(head); stamens.visible = pistil.visible = false; petals.forEach((m, i) => { m.visible = i !== 0 && i !== 5; m.userData.bend[0].position.z = 0.042; }); sepals.scale.setScalar(1.35);
  // The pistil, cut lengthwise: ovary, long neck, sticky tip.
  const shell = (k, name) => s.lathe([[0.02, 0], [0.3, 0.03], [0.46, 0.22], [0.52, 0.5], [0.44, 0.8], [0.24, 1.02], [0.135, 1.2], [0.115, 1.7], [0.12, 2.3], [0.15, 2.46]].map(([x, y]) => [x * k, y]), name, { from: Math.PI / 2, arc: Math.PI, seg: 40, side: 'double', rough: 0.5 }), wall = shell(1, s.tone('leaf').lerp(s.tone('grass'), 0.6)), inner = shell(0.86, s.tone('grass').lerp(s.tone('white'), 0.62)); wall.material = wall.material.clone(); const ovary = s.group(wall, inner); ovary.position.y = Y0; root.add(ovary);
  // The cut edges of the wall, as a flat rim.
  const prof = [[0.3, 0.03], [0.46, 0.22], [0.52, 0.5], [0.44, 0.8], [0.24, 1.02], [0.135, 1.2], [0.115, 1.7], [0.12, 2.3]], curve = new T.CatmullRomCurve3(prof.map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(40); for (const k of [1, -1]) { const m = s.extrude([...curve.map((v) => [v.x * k, v.y]), ...[...curve].reverse().map((v) => [v.x * 0.84 * k, v.y])], 0.02, s.tone('grass').lerp(s.tone('white'), 0.4), { rough: 0.6, side: 'double' }); m.position.z = 0.005; ovary.add(m); }
  const tip = s.sculpt([0, 1, 2].map((i) => { const a = (i / 3) * TAU + 0.5; return { ball: [Math.cos(a) * 0.17, 0.02, Math.sin(a) * 0.13], r: [0.17, 0.12, 0.15] }; }).concat([{ limb: [[0, -0.14, 0], [0, 0, 0]], r: 0.13 }]), 'yellow', { cell: low ? 0.06 : 0.03, melt: 0.1, rough: 0.25 }); tip.position.y = TOP - 0.02; root.add(tip);
  // Egg cells in their seed buds, on stalks along the middle.
  const SEAT = Array.from({ length: N }, (_, i) => [(i % 2 ? 1 : -1) * [0.25, 0.27, 0.26, 0.2][Math.floor(i / 2)], 0.2 + Math.floor(i / 2) * 0.2]); ovary.add(s.loft([{ at: [0, 0.03, 0.02], r: 0.05 }, { at: [0, 0.5, 0.02], r: 0.06 }, { at: [0, 0.95, 0.02], r: 0.04 }], s.tone('grass').lerp(s.tone('white'), 0.45)));
  const buds = SEAT.map(([x, y]) => { const g = s.group(), m = s.ball(0.092, 'white', { rough: 0.35, seg: 24 }), egg = s.ball(0.034, 'orange', { at: [-0.02 * Math.sign(x), 0.0, 0.082], seg: 14, glow: 0.2 }), core = s.ball(0.026, 'violet', { at: [0.03 * Math.sign(x), 0.01, 0.085], seg: 12 }); m.material = m.material.clone(); m.scale.set(1.12, 0.92, 1); g.add(m, egg, core); g.position.set(x, y, 0.07); g.m = m; g.egg = egg; g.core = core; ovary.add(g, s.tube([[0, y - 0.02, 0.03], [x * 0.5, y + 0.02, 0.05], [x * 0.72, y, 0.06]], 0.018, 'grass', { seg: 8 })); return g; });
  // Stamens: threads with pollen sacks.
  const sack = s.sculpt([1, -1].flatMap((k) => [{ limb: [[k * 0.055, -0.2, 0], [k * 0.055, 0.2, 0]], r: 0.062 }, { limb: [[k * 0.05, -0.18, 0.05], [k * 0.05, 0.18, 0.05]], r: 0.05 }]), 'gold', { cell: low ? 0.05 : 0.024, melt: 0.03, rough: 0.8 }), dust = show(root, s.many('ball', 200, 'yellow', { r: 0.026, rough: 0.6, cast: false })), yard = s.group(), ST = [[-1.0, 0.25, 2.2], [1.0, 0.2, 2.35], [-0.62, -0.75, 2.55], [0.66, -0.75, 2.5], [0.05, -1.05, 2.65]]; let nd = 0;
  root.add(yard); yard.add(dust.mesh); ST.forEach(([x, z, h], i) => { yard.add(s.tube([[x * 0.3, Y0 + 0.1, z * 0.3], [x * 0.55, Y0 + h * 0.55, z * 0.55], [x, Y0 + h, z]], 0.028, 'white', { seg: 24 })); const m = sack.clone(); m.position.set(x, Y0 + h + 0.1, z); m.rotation.set(0.15, i, -x * 0.25); yard.add(m); for (let k = 0; k < 40; k++) dust.at(nd++, x + rand.range(-0.13, 0.13), Y0 + h + 0.1 + rand.range(-0.22, 0.22), z + 0.08 + rand.range(-0.03, 0.05), rand.range(0.7, 1.2)); }); dust.done();
  // Pollen on the tip. Blue-grey grains come from the flower itself: their tubes are stopped halfway.
  const spiky = s.blob(0.062, 'yellow', { bump: 0.3, flat: true, seg: 2 }).geometry, M = 12 + 3, load = show(root, s.many(spiky, M, 'yellow', { rough: 0.7 })), GR = Array.from({ length: M }, (_, i) => { const a = i * 2.4, r = 0.07 + 0.2 * Math.sqrt((i + 0.5) / M); return [Math.cos(a) * r, TOP + 0.13 - r * r * 0.9, Math.abs(Math.sin(a)) * r * 0.8 + 0.04]; }), own = (i) => i >= 12, speed = Array.from({ length: M }, () => rand.range(0.78, 1.15)), Q = new T.Quaternion(); GR.forEach((_, i) => { load.tint(i, own(i) ? s.tone('steel') : s.tone('yellow')); });
  const tubes = GR.map(([x, y, z], i) => { const [ox, oy] = SEAT[i % N], lane = ((i * 0.37) % 1 - 0.5) * 0.13, pts = [[x, y, z], [x * 0.5, TOP - 0.05, 0.05], [lane, TOP - 0.4, 0.03 + (i % 3) * 0.015], [lane * 0.9, 3.0, 0.03 + (i % 3) * 0.015], [lane, 2.45, 0.04], [lane * 1.2 + ox * 0.2, Y0 + 1.0, 0.09], [ox * 0.55, Y0 + (oy + 1.0) / 2, 0.14], [ox * 0.8, Y0 + oy + 0.07, 0.17], [ox * 0.93, Y0 + oy + 0.02, 0.165]], path = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), false, 'centripetal'), g = new T.TubeGeometry(path, 120, 0.0165, 6), m = s.mesh(g, own(i) ? 'steel' : 'orange', { cast: false, rough: 0.4 }); root.add(m); return { m, path, count: g.index.count, u: 0 }; });
  const sperm = show(root, s.many('ball', M * 2, 'blue', { r: 0.026, cast: false, glow: 0.3 }));
  const guest = bee(s, { l: 1.35 }), fluff = show(root, s.many('ball', 40, 'yellow', { r: 0.022, cast: false })); root.add(guest); const FL = Array.from({ length: 40 }, () => [rand.range(-0.25, 0.4), rand.range(-0.16, 0.2), rand.range(-0.17, 0.17)]); let came = 0, clock = 1;
  let ripe = 0, set = 0, neck = -1;
  // Neck and tip wither once the seeds are set: every corner above the chamber sinks down to a stub.
  const skins = ovary.children.filter((m) => m.isMesh && (m === wall || m === inner || m.geometry.type === 'ExtrudeGeometry')).map((m) => [m.geometry, Float32Array.from(m.geometry.attributes.position.array)]);
  const wither = (v) => { if (Math.abs(v - neck) < 0.01) return; neck = v; for (const [g, old] of skins) { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = old[i * 3 + 1], up = Math.max(0, y - 0.98), thin = 1 - 0.7 * v * Math.min(1, up / 0.22); q.setXYZ(i, old[i * 3] * thin, y - up * 0.88 * v, old[i * 3 + 2] * thin); } q.needsUpdate = true; g.computeVertexNormals(); } tip.scale.setScalar(Math.max(0.01, 1 - v)); tip.visible = v < 0.9; };
  function renew() {
    const d = p.after; GR.forEach(([x, y, z], i) => { const on = own(i) || i < p.grains; load.at(i, x, y, z, on && d < 5 ? 1 : 0); }); load.done(); set = 0;
    tubes.forEach((q, i) => { const on = own(i) || i < p.grains, far = own(i) ? 0.34 : 1, spare = !own(i) && i >= N; q.u = on ? clamp((d * speed[i]) / 1.7, 0, spare ? 0.72 : far) : 0; q.m.visible = q.u > 0.01 && d < 5; q.m.geometry.setDrawRange(0, Math.floor((q.count / 6 / 120) * Math.ceil(q.u * 120)) * 6 > 0 ? Math.round(q.u * 120) * (q.count / 120) : 0); if (!own(i) && i < N && q.u >= 1) set++; });
    const share = set / N; ripe = ramp(d, 4, 30) * (0.25 + 0.75 * share) * (set ? 1 : 0); const k = 1 + 1.25 * ripe; ovary.scale.set(k, 1 + 0.55 * ripe, k); wither(ramp(d, 5, 10) * (set ? 1 : 0)); tip.position.y = Y0 + (TOP - 0.02 - Y0 - 1.62 * 0.88 * Math.max(0, neck)) * (1 + 0.55 * ripe); wall.material.color.copy(s.tone('leaf')).lerp(s.tone('grass'), 0.6).lerp(s.tone('red'), ramp(d, 18, 29) * (set ? 1 : 0));
    buds.forEach((g, i) => { const done = i < p.grains && d * speed[i] >= 1.7, grow = done ? ramp(d, 3, 26) : 0; g.scale.set((1 + 0.75 * grow) / (1 + 0.6 * ripe), 1 + 0.12 * grow, 1 + 0.5 * grow); g.m.material.color.copy(s.tone('white')).lerp(s.tone('brown'), done ? grow * 0.85 : 0).lerp(s.tone('grey'), done ? 0 : ramp(d, 5, 12) * 0.6); if (!done && d > 5) g.scale.multiplyScalar(lerp(1, 0.6, ramp(d, 5, 12))); g.egg.material = s.mat(done ? 'green' : 'orange', { glow: 0.3 }); g.egg.visible = g.core.visible = d < 12; });
    // Petals wither once their work is done.
    whole.open(1); const old = ramp(d, 3, 8), off = d > 9; yard.visible = !off; petals.forEach((m, i) => { const [a, b, c] = m.userData.bend; a.rotation.x += old * 0.95; b.rotation.x += old * 0.7; c.rotation.x += old * 0.5; a.scale.multiplyScalar(1 - 0.35 * old); m.visible = !off && i !== 0 && i !== 5; }); petals[1].material.color.copy(s.tone('pink')).lerp(s.tone('brown'), old * 0.75);
  }
  petals.forEach((m) => { m.material = petals[0].material; }); petals[1].material = petals[1].material.clone(); petals.forEach((m) => { m.material = petals[1].material; });
  renew();
  s.label('stamen', () => root.visible && p.after < 9 && [1.0, Y0 + 2.75, 0.2], { side: 'right', plain: true }); s.label('petal', () => root.visible && p.after < 6 && [-1.9, Y0 + 1.6, 0], { side: 'left', plain: true }); s.label('ovary', () => root.visible && [0.55 * ovary.scale.x, Y0 + 0.35, 0.2], { side: 'right', plain: true });
  s.anchor('stigma', () => root.visible && p.after < 5 && [0.1, TOP + 0.08, 0.2]); s.anchor('anther', () => root.visible && yard.visible && [1.02, Y0 + 2.35, 0.32]); s.anchor('visitor', () => root.visible && came < 10 && guest.position); s.anchor('tube', () => { const q = tubes[0]; return root.visible && q.u > 0.05 && q.path.getPointAt(Math.min(1, q.u)); }); s.anchor('ovule', () => root.visible && [ovary.scale.x * SEAT[2][0], Y0 + SEAT[2][1] * ovary.scale.y, 0.2]); s.anchor('fruit', () => root.visible && [0.42 * ovary.scale.x, Y0 + 0.62 * ovary.scale.y, 0.1]);
  const q0 = new T.Vector3();
  return {
    root, renew, land() { came = 0; if (p.after > 0.05) s.set('after', 0); if (p.grains < 9) s.set('grains', 9); },
    update(dt, t) {
      came += dt; const u = came; let k = ramp(u, 0, 2.2), away = ramp(u, 8.5, 11); guest.visible = u < 11.5 && p.after < 4; // flies in, brushes the tip, flies on
      const x = lerp(lerp(-4.2, -0.62, k), 4.5, away), y = lerp(lerp(4.6, TOP + 0.34, k), 5.2, away) + 0.05 * Math.sin(t * 3) * (1 - k + away), z = lerp(lerp(1.6, 0.18, k), 0.8, away); guest.position.set(x, y, z); guest.rotation.set(0, 0.12 * Math.sin(t * 2), lerp(-0.12, 0.06, k)); guest.flap(k > 0.97 && away < 0.03 ? 0.25 + 0.08 * Math.sin(t * 20) : 0.5 + 0.75 * Math.sin(t * 46));
      const c = Math.cos(guest.rotation.z), n = Math.sin(guest.rotation.z), left = u > 2.4 ? Math.max(0, 1 - (u - 2.4) * 0.3) : 1; FL.forEach(([a, b, e], i) => { fluff.at(i, x + (a * c - b * n) * 1.45, y + (a * n + b * c) * 1.45, z + e * 1.2, guest.visible && i < 14 + 26 * left ? 1 : 0); }); fluff.done(); load.mesh.visible = u > 2.6;
      tubes.forEach((q, i) => { for (const j of [0, 1]) { const f = q.u - 0.012 - j * 0.02; if (q.m.visible && f > 0.02 && q.u < 0.995 && u > 2.6) { q.path.getPointAt(f, q0); sperm.at(i * 2 + j, q0.x, q0.y, q0.z + 0.018); } else sperm.hide(i * 2 + j); } if (u < 2.6) q.m.visible = false; else if (p.after < 5 && q.u > 0.01) q.m.visible = true; }); sperm.done();
      if ((clock += dt) < 0.12) return; clock = 0; const d = p.after, best = Math.max(0, ...tubes.slice(0, 12).map((q) => q.u));
      s.read('a', !p.grains ? 'No foreign pollen: the flower waits in vain' : d < 0.05 ? 'Pollen sticks to the tip' : best < 1 ? `Longest tube has done ${fmt(best * 100, 0)} % of the way` : d < 4 ? 'Sperm cells reach the egg cells' : d < 18 ? 'Seeds and fruit grow, petals fall' : 'Ripe'); s.read('b', `${set} of ${N} egg cells fertilised`); s.read('c', d < 4 ? 'Own pollen (grey) is stopped halfway' : set === 0 ? 'No seeds, so no fruit' : set < N ? `A small fruit with ${set} seeds` : 'A full fruit');
    },
    chart(ctx, w, h, c) {
      const X1 = 2.6, D = Array.from({ length: 53 }, (_, i) => (i / 52) * X1), list = tubes.map((_, i) => i).filter((i) => own(i) || i < p.grains), { mx, my } = plot(ctx, { x: 96, y: 12, w: w - 220, h: h - 38, xmin: 0, xmax: X1, ymin: 0, ymax: 1.05, grid: 2, c, xlabel: 'days after the visit', series: list.map((i) => ({ data: D.map((d) => [d, Math.min(own(i) ? 0.34 : i >= N ? 0.72 : 1, (d * speed[i]) / 1.7)]), color: own(i) ? c.muted : c.warn, width: 1.5 })) });
      label(ctx, 'egg cell', 90, my(1) + 4, { color: c.muted, size: 10.5, align: 'right' }); label(ctx, 'tip of the pistil', 90, my(0) + 4, { color: c.muted, size: 10.5, align: 'right' }); label(ctx, 'own pollen, stopped', mx(X1) + 6, my(0.34) + 4, { color: c.muted, size: 11 }); if (p.grains) label(ctx, 'pollen tubes', mx(X1) + 6, my(1) + 4, { color: c.warn, size: 11 }); const v = Math.min(X1, p.after); ctx.strokeStyle = c.ink; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(mx(v), my(0)); ctx.lineTo(mx(v), my(1.05)); ctx.stroke(); ctx.setLineDash([]);
    },
  };
}

// ---------- 2. bees and strawberries ----------

/** Share of pips that get pollen: from the flower itself, shaken by wind, brought by bees (cage trials: 53, 67 and 91 %). */
const share = (wind, visits) => { const calm = wind ? 0.67 : 0.53; return calm + (0.91 - calm) * (1 - Math.exp(-visits / 4)); };
/** Grams of a berry by share of fertilised pips. Measured are the ratios (Klatt 2014: with bees 11.0 % heavier than with wind, 30.3 % heavier than without help); the grams are a usual size. */
const weight = (live) => (live < 0.67 ? lerp(14, 16.4, (live - 0.53) / 0.14) : lerp(16.4, 18.2, (live - 0.67) / 0.24)), GRAMS = 36.2; // GRAMS: turns the size of the model into grams, so that a full berry keeps its shape

function berries(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(33), low = s.low, NP = 150, NU = low ? 30 : 56, NV = low ? 20 : 38;
  root.add(s.box(9.6, 0.16, 3.2, 'soil', { at: [0, 0.06, 0], r: 0.06 })); const straw = show(root, s.many(new T.CylinderGeometry(0.014, 0.014, 1, 5), 260, 'sand', { rough: 0.8 })), e = new T.Euler(), q = new T.Quaternion(); for (let i = 0; i < 260; i++) { e.set(Math.PI / 2 + rand.range(-0.12, 0.12), rand.range(-0.2, 0.2), rand() * TAU); q.setFromEuler(e); straw.turn(i, rand.range(-4.4, 4.4), 0.16 + rand() * 0.07, rand.range(-1.3, 1.4), [1, rand.range(0.4, 1), 1], q).tint(i, s.tone('sand').offsetHSL(0, 0, rand.range(-0.08, 0.05))); } straw.done();
  // Every pip has a place on the swollen stalk. Pollen from the flower's own stamens reaches the lower ones first; the tip depends on bees.
  const PIP = Array.from({ length: NP }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / NP, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r], patch = 0.5 + 0.5 * Math.sin(d[0] * 3.1 + 1.2) * Math.cos(d[2] * 2.7 + 0.6 + d[1]); return { d, late: 0.34 * (1 - (y + 1) / 2) + 0.42 * patch + 0.24 * rand() }; }), rank = [...PIP].sort((a, b) => a.late - b.late); rank.forEach((o, i) => { o.order = (i + 0.5) / NP; });
  const form = (y) => (y > 0 ? 0.9 - 0.07 * y : 0.9 + 0.12 * y - 0.42 * y ** 3); // wide at the leaves, pointed at the tip
  const make = (x) => {
    const g = new T.SphereGeometry(1, NU, NV), at = g.attributes.position, D = Float32Array.from(at.array), col = new Float32Array(at.count * 3); g.setAttribute('color', new T.BufferAttribute(col, 3)); const m = s.mesh(g, '#ffffff', { vertexColors: true, rough: 0.28 }), pips = s.many(new T.SphereGeometry(0.03, 8, 6).scale(0.8, 1.25, 0.6), NP, 'yellow', { rough: 0.5 }), fruit = s.group(m, pips.mesh), hang = s.group(fruit); hang.position.set(x, 1.95, 0); root.add(hang);
    // Leaves at the top and the stalk it hangs from.
    for (let i = 0; i < 7; i++) { const l = leaf(s, { size: 0.55, name: 'leaf' }); l.rotation.set(0, (i / 7) * TAU, -0.1 + 0.4 * (i % 2)); l.scale.z *= 0.75; l.position.y = 0.86; hang.add(l); } hang.add(s.tube([[0, 0.8, 0], [0.05, 1.15, -0.05], [-0.25, 1.75, -0.25], [-0.75, 1.9, -0.6]], 0.035, 'leaf', { seg: 24 }));
    const ripe = s.tone('red').lerp(s.tone('blood'), 0.35), pale = s.tone('grass').lerp(s.tone('white'), 0.55), c = new T.Color(), up = new T.Vector3(0, 0, 1), v = new T.Vector3(), o = { x, hang, part: 0, grams: 0 };
    const radius = (dx, dy, dz, live) => { let sum = 0, all = 0; for (const o2 of PIP) { const dot = dx * o2.d[0] + dy * o2.d[1] + dz * o2.d[2]; if (dot < 0.8) continue; const w2 = Math.exp((dot - 1) * 22); all += w2; if (o2.order < live) sum += w2; } return sum / (all || 1); };
    o.set = (live) => {
      o.part = live; let vol = 0, all = 0; for (let i = 0; i < at.count; i++) { const dx = D[i * 3], dy = D[i * 3 + 1], dz = D[i * 3 + 2], k = radius(dx, dy, dz, live), r = 0.92 * form(dy) * (0.46 + 0.54 * k ** 0.8); at.setXYZ(i, dx * r, dy * r * 1.12, dz * r); const w = Math.hypot(dx, dz); vol += w * r ** 3; all += w; c.copy(pale).lerp(ripe, ramp(k, 0.15, 0.7)); c.toArray(col, i * 3); }
      at.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals(); o.grams = weight(live); const grow = Math.cbrt(o.grams / (GRAMS * (vol / all))); fruit.scale.setScalar(grow); fruit.position.y = 0.855 * (1 - grow); /* the whole berry swells until its volume fits the weight; the top stays under the leaves */ let i = 0; for (const o2 of PIP) { const [dx, dy, dz] = o2.d, on = o2.order < live, k = radius(dx, dy, dz, live), r = 0.92 * form(dy) * (0.46 + 0.54 * k ** 0.8); v.set(dx, dy * 0.95, dz).normalize(); q.setFromUnitVectors(up, v); pips.turn(i, dx * r * 1.005, dy * r * 1.12, dz * r * 1.005, on ? 1.15 : 0.55, q).tint(i++, on ? 'yellow' : 'brown'); } pips.done(); return o;
    };
    return o;
  };
  const three = [make(-1.35), make(0.85), make(3.05)]; three[0].set(share(false, 0)); three[1].set(share(true, 0)); let shown = -1;
  // The flower of the strawberry: five white petals, a ring of stamens, a dome of pistils; and a bee that walks over it.
  const F = s.group(); F.position.set(-3.55, 1.7, 0.35); F.rotation.x = 0.55; root.add(F, s.tube([[-3.55, 1.68, 0.33], [-3.6, 1.1, 0.1], [-3.3, 0.15, 0]], 0.045, 'leaf', { seg: 20 })); const petal = s.sculpt([{ ball: [0.46, 0, 0], r: [0.36, 0.045, 0.36] }, { limb: [[0, 0, 0], [0.4, 0.01, 0]], r: [0.07, 0.2], flat: [1, 0.25, 1] }], 'white', { cell: 0.03, melt: 0.1, rough: 0.6 }); for (let i = 0; i < 5; i++) { const m = petal.clone(); m.rotation.set(0, (i / 5) * TAU, 0.16); F.add(m); const l = leaf(s, { size: 0.62 }); l.rotation.set(0, ((i + 0.5) / 5) * TAU, -0.05); l.position.y = -0.06; F.add(l); }
  F.add(s.ball(0.2, 'grass', { at: [0, 0.04, 0], seg: 24 })); const knobs = s.many('ball', 90, 'yellow', { r: 0.024 }); F.add(knobs.mesh); for (let i = 0; i < 90; i++) { const y = 1 - (i + 0.5) / 90, a = i * 2.4, r = Math.sqrt(1 - y * y); knobs.at(i, Math.cos(a) * r * 0.215, 0.04 + y * 0.215, Math.sin(a) * r * 0.215); } knobs.done(); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; F.add(s.tube([[Math.cos(a) * 0.2, 0.0, Math.sin(a) * 0.2], [Math.cos(a) * 0.32, 0.16 + 0.03 * (i % 2), Math.sin(a) * 0.32]], 0.009, 'white', { seg: 4 }), s.ball(0.035, 'gold', { at: [Math.cos(a) * 0.33, 0.18 + 0.03 * (i % 2), Math.sin(a) * 0.33], seg: 10 })); }
  for (const [x, z, a, k] of [[-4.2, -0.6, 2.6, 1.15], [-2.7, -0.75, 0.4, 1.0], [-3.8, 0.9, 4.0, 0.85], [2.0, -1.0, 1.3, 1.1], [4.1, -0.7, 0.2, 1.0]]) { const g = s.group(s.tube([[0, 0, 0], [0.05, 0.5, 0], [0.18, 0.95, 0]], 0.03, 'leaf', { seg: 10 })); for (const r of [-0.95, 0, 0.95]) { const l = leaf(s, { size: 0.95 }); l.position.set(0.18, 0.95, 0); l.rotation.set(0, r, -0.1); l.scale.z *= 1.35; g.add(l); } g.position.set(x, 0.12, z); g.rotation.y = a; g.scale.setScalar(k); root.add(g); }
  const guest = bee(s, { l: 0.78 }); root.add(guest); let clock = 1, extra = 0;
  const gram = (o) => `${fmt(o.grams, 0)} g`; const NAMES = ['no wind, no bees', 'wind only', 'with bees'], tags = three.map((o, i) => s.label(NAMES[i], () => root.visible && [o.x, 0.55, 0.9], { side: 'center' }));
  s.anchor('pip', () => root.visible && [three[2].x + 0.3, 2.0, 0.85]); s.anchor('lonely', () => root.visible && [three[0].x - 0.02, 1.66, 0.62]); s.anchor('bees', () => root.visible && [three[2].x - 0.3, 1.6, 0.7]); s.anchor('flowerAt', () => root.visible && [-3.52, 1.92, 0.55]);
  const renew = () => { if (p.visits !== shown) { shown = p.visits; three[2].set(share(true, shown)); } };
  return {
    root, renew, land() { extra = 0; s.set('visits', Math.min(20, p.visits + 1)); },
    update(dt, t) {
      extra += dt; guest.visible = p.visits > 0; const u = (t * 0.16) % 1, on = ramp(u, 0.12, 0.3) * (1 - ramp(u, 0.72, 0.88)), a = t * 0.9, x = lerp(-3.4 + 2.6 * Math.cos(u * TAU + 0.6), -3.55 + 0.16 * Math.cos(a), on), y = lerp(3.3 + 0.35 * Math.sin(u * TAU * 2), 2.26 + 0.03 * Math.sin(t * 5), on), z = lerp(0.9 + 0.5 * Math.sin(u * TAU), 0.62 + 0.14 * Math.sin(a), on); guest.position.set(x, y, z); guest.rotation.set(0.35 * on, on > 0.5 ? -a : Math.sin(u * TAU) * 1.2, 0); guest.flap(on > 0.97 ? 0.25 : 0.5 + 0.75 * Math.sin(t * 46));
      three.forEach((o, i) => { o.hang.rotation.z = 0.025 * Math.sin(t * 1.1 + i * 2); });
      if ((clock += dt) < 0.12) return; clock = 0; tags[2].set(p.visits ? 'with bees' : 'no bee came'); s.read('a', p.visits ? `${p.visits} visits to one flower` : 'No bee came: wind has to do'); s.read('b', `${three.map((o) => `${fmt(o.part * 100, 0)} %`).join(', ')} of the pips fertilised`); s.read('c', `${three.map(gram).join(', ')}`);
    },
    chart(ctx, w, h, c) {
      const D = Array.from({ length: 41 }, (_, i) => i / 2), { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 210, h: h - 38, xmin: 0, xmax: 20, ymin: 0, ymax: 1, grid: 4, c, xlabel: 'visits by bees to one flower, 0 to 20', series: [{ data: [[0, 0.53], [20, 0.53]], color: c.muted, dash: [4, 4], width: 1.4 }, { data: D.map((x) => [x, share(true, x)]), color: c.accent, width: 2.6 }] }); for (const v of [0, 0.5, 1]) label(ctx, `${v * 100} %`, 46, my(v) + 4, { color: c.muted, size: 10, align: 'right' });
      label(ctx, 'pips fertilised', mx(20) + 8, my(0.91) + 4, { color: c.accent, size: 11 }); label(ctx, 'neither wind nor bees', mx(20) + 8, my(0.53) + 4, { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.visits), my(share(true, p.visits)), 5, 0, TAU); ctx.fill();
    },
  };
}

// ---------- 3. a seed wakes up ----------

function seeds(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(9), low = s.low, S = 1.62, Z = 0.62;
  // A box of earth with a glass front: seven seeds of one plant.
  const X0 = 0.05, X1 = 4.35, soil = s.box(X1 - X0, 1.35, 1.7, 'soil', { at: [(X0 + X1) / 2, S - 0.675, Z - 0.87] }); soil.material = soil.material.clone(); const frame = s.group(soil); root.add(frame); for (const x of [X0 - 0.07, X1 + 0.07]) root.add(s.box(0.12, 1.62, 1.95, 'wood', { at: [x, 0.98, Z - 0.8] })); root.add(s.box(X1 - X0 + 0.26, 0.14, 1.95, 'wood', { at: [(X0 + X1) / 2, 0.2, Z - 0.8] }), s.box(X1 - X0, 1.45, 0.03, 'glass', { at: [(X0 + X1) / 2, 0.98, Z + 0.14], opacity: 0.12, cast: false })); for (const x of [X0 + 0.2, X1 - 0.2]) root.add(s.box(0.16, 0.14, 1.6, 'darkwood', { at: [x, 0.07, Z - 0.8] }));
  const grit = show(root, s.many(s.blob(0.05, 'soil', { bump: 0.3, flat: true, seg: 1 }).geometry, 240, 'soil', { rough: 1 })); for (let i = 0; i < 240; i++) { const top = i < 170; grit.at(i, rand.range(X0 + 0.05, X1 - 0.05), top ? S + 0.0 : rand.range(0.35, S - 0.1), top ? rand.range(Z - 1.65, Z - 0.03) : Z - 0.02, rand.range(0.35, top ? 1.1 : 0.7)).tint(i, s.tone('soil').offsetHSL(0, 0, rand.range(-0.08, 0.06))); } grit.done();
  const drops = show(root, s.many('ball', 150, 'water', { r: 0.028, cast: false, rough: 0.15 })), DR = Array.from({ length: 150 }, () => [rand.range(X0 + 0.08, X1 - 0.08), rand.range(0.32, S - 0.05), Z + 0.0]); const snow = s.box(X1 - X0, 0.14, 1.72, 'white', { at: [(X0 + X1) / 2, S + 0.06, Z - 0.86], tex: 'snow', rough: 0.9 }); root.add(snow); const flakes = show(root, s.many('ball', 90, 'white', { r: 0.03, cast: false })), FK = Array.from({ length: 90 }, () => [rand.range(X0, X1), rand(), rand.range(Z - 1.6, Z), rand() * 6]);
  const therm = thermometer(s, { h: 1.7 }); therm.position.set(X1 + 0.42, 0, 0.5); root.add(therm);
  const Zs = [-1.4, 0.15, 1.35, -0.55, 0.62, -0.95, 0.35], plants = Zs.map((z, i) => { const g = seedling(s, { h: 1.35 }); g.position.set(X0 + 0.42 + i * 0.58, S, Z + 0.03); g.rotation.y = 0.25 * Math.sin(i * 2.3); root.add(g); return { g, z, u: -1 }; });
  // One of the seeds, twenty times larger and cut in half: coat, food store, embryo.
  const L = [-2.45, 2.62, 0], big = s.group(), coat = s.sculpt([{ ball: [0, 0, 0], r: [1.12, 0.78, 0.5] }, { ball: [-0.12, -0.72, 0], r: [0.3, 0.12, 0.3], cut: true }, { ball: [0, 0, 1.55], r: [3, 3, 1.5], cut: true, melt: 0.01 }], 'brown', { cell: low ? 0.08 : 0.045, melt: 0.15, rough: 0.35 }), store = s.sculpt([{ ball: [0.06, 0.03, 0], r: [1.0, 0.67, 0.42] }, { ball: [0, 0, 1.57], r: [3, 3, 1.5], cut: true, melt: 0.01 }], 'bone', { cell: low ? 0.08 : 0.045, melt: 0.1, rough: 0.7 }); store.material = store.material.clone(); store.position.z = 0.03; big.position.set(...L); big.add(coat, store); root.add(big, s.tube([[X0 + 0.42 + 1 * 0.58 - 0.05, S - 0.1, Z + 0.15], [-0.6, 2.0, 0.6], [L[0] + 1.35, L[1] - 0.1, 0.1]], 0.008, 'muted', { cast: false }));
  const embryo = s.sculpt([{ limb: [[-0.62, -0.02, 0.06], [-0.35, -0.16, 0.08]], r: [0.1, 0.13] }, { limb: [[-0.35, -0.16, 0.08], [0.02, -0.12, 0.08]], r: [0.13, 0.09] }, { ball: [0.2, -0.03, 0.09], r: [0.2, 0.07, 0.06], turn: [0, 0, 0.45] }, { ball: [0.22, -0.13, 0.09], r: [0.19, 0.06, 0.06], turn: [0, 0, -0.1] }], 'grass', { cell: low ? 0.05 : 0.028, melt: 0.07, rough: 0.5 }); embryo.position.z = 0.06; big.add(embryo);
  const rootRope = s.rope(26, 'white', { r: 0.1 }); root.add(rootRope.bodies.mesh, rootRope.joints.mesh);
  const N1 = 34, aba = show(root, s.many('ball', N1, 'red', { r: 0.05, cast: false })), ga = show(root, s.many('ball', N1, 'green', { r: 0.05, cast: false })), wetIn = show(root, s.many('ball', 40, 'water', { r: 0.045, cast: false })), sweet = show(root, s.many('ball', 26, 'yellow', { r: 0.042, cast: false })), spots = Array.from({ length: N1 * 2 }, () => { let x, y; do { x = rand.range(-0.95, 1); y = rand.range(-0.62, 0.62); } while ((x / 0.98) ** 2 + (y / 0.62) ** 2 > 0.95); return [x, y, rand() * TAU]; });
  // A seesaw below it: wait on one side, go on the other.
  const see = s.group(s.box(2.5, 0.07, 0.42, 'wood')); see.position.set(L[0], 0.78, 0.2); root.add(see, s.extrude([[-0.32, 0], [0.32, 0], [0.06, 0.7], [-0.06, 0.7]], 0.36, 'darkwood', { bevel: 0.02, at: [L[0], 0.02, 0.2] })); const heap = [s.many('ball', 10, 'red', { r: 0.1 }), s.many('ball', 10, 'green', { r: 0.1 })]; heap.forEach((m) => see.add(m.mesh)); const PILE = [[0, 0, 0], [0.2, 0, 0], [-0.2, 0, 0], [0.1, 0, 0.12], [-0.1, 0, 0.12], [0, 1, 0.05], [0.18, 1, 0.05], [-0.12, 1, 0.06], [0.05, 2, 0.05], [0.0, 0, -0.12]];
  let days = [], go = Infinity, chill = 9, before = p.winter, clock = 1, tilt = 0, view = 0;
  const renew = () => { if (p.winter !== before) { if (p.winter > before) chill = 0; before = p.winter; } days = plants.map((q) => sproutDay(q.z, p)); go = days[1]; };
  renew();
  s.label('ABA: wait', () => root.visible && [L[0] - 1.0, 1.32 + 0.9 * Math.sin(tilt), 0.3], { side: 'top', tone: 'hot' }); s.label('GA: go', () => root.visible && [L[0] + 1.0, 1.32 - 0.9 * Math.sin(tilt), 0.3], { side: 'top', tone: 'good' }); s.label('one seed, cut open', () => root.visible && [L[0], L[1] + 0.95, 0], { side: 'top', plain: true });
  s.anchor('brakeAt', () => root.visible && [L[0] + 0.05, 0.84, 0.42]); s.anchor('store', () => root.visible && [L[0] + 0.62, L[1] + 0.28, 0.15]); s.anchor('root', () => root.visible && [plants[1].g.position.x, S - 0.32, Z + 0.1]); s.anchor('shoot', () => { const i = days.indexOf(Math.min(...days)); return root.visible && [plants[i].g.position.x, S + 0.62 * clamp(plants[i].u, 0.1, 1), Z + 0.05]; }); s.anchor('late', () => root.visible && [plants[2].g.position.x, S - 0.13, Z + 0.12]);
  return {
    root, renew, land() {},
    update(dt, t) {
      chill += dt; const snowy = 1 - ramp(chill, 2.2, 4); snow.visible = snowy > 0.02; snow.scale.y = Math.max(0.02, snowy); FK.forEach(([x, y, z, a], i) => { const f = (y + t * 0.22) % 1; flakes.at(i, x + 0.15 * Math.sin(t + a), S + 3 * (1 - f), z, snowy > 0.05 ? snowy : 0); }); flakes.done();
      const w = p.wet / 100, dark = 1 - 0.45 * w; soil.material.color.copy(s.tone('soil')).multiplyScalar(dark); DR.forEach(([x, y, z], i) => drops.at(i, x + 0.01 * Math.sin(t + i), y, z, i < w * 150 ? 1 : 0)); drops.done(); therm.set(clamp((p.warmth + 5) / 50, 0, 1));
      plants.forEach((q, i) => { const u = p.day <= days[i] ? 0 : clamp(((p.day - days[i]) * (Math.min(p.warmth, 28) - COLD)) / 150, 0, 1) * 0.94 + 0.06, k = Math.round(u * 160) / 160; if (k !== q.u) { q.u = k; q.g.grow(k); } });
      // The large seed: it soaks up water in the first day, sprouts when its sum is full.
      const soak = clamp(p.day / 0.9, 0, 1) * clamp(w * 1.5, 0, 1), size = 1 + 0.2 * soak, near = clamp(p.day / (Number.isFinite(go) ? go : 1e9), 0, 1), out = p.day > go ? clamp(((p.day - go) * (Math.min(p.warmth, 28) - COLD)) / 40, 0, 1) : 0; big.scale.setScalar(size); store.material.color.copy(s.tone('bone')).lerp(s.tone('yellow'), 0.25 * out);
      const stop = clamp(brake(p.winter) * 1.05 + 0.1 * Math.max(0, p.warmth - 26) / 1.2, 0, 1) * (1 - 0.7 * near), start = soak * (Number.isFinite(go) ? 0.25 + 0.75 * near : 0.12) * clamp((p.warmth - COLD) / 8, 0.1, 1), nA = Math.round(3 + stop * (N1 - 4)), nG = Math.round(start * (N1 - 2));
      for (let i = 0; i < N1; i++) { const [x, y, a] = spots[i], [x2, y2, b] = spots[i + N1], j = 0.03 + 0.05 * soak; aba.at(i, L[0] + (x + j * Math.sin(t * 1.3 + a)) * size * 0.92, L[1] + (y + j * Math.cos(t * 1.1 + a * 2)) * size * 0.92, 0.18, i < nA ? 1 : 0); ga.at(i, L[0] + (x2 + j * Math.sin(t * 1.2 + b)) * size * 0.92, L[1] + (y2 + j * Math.cos(t * 1.4 + b)) * size * 0.92, 0.21, i < nG ? 1 : 0); } aba.done(); ga.done();
      for (let i = 0; i < 40; i++) { const a = i * 2.4, u = (t * 0.16 + i / 40) % 1, far = lerp(1.65, 0.45, u), on = p.day < 4 && soak < 0.99 + 0.2 * Math.sin(i) && w > 0.05 ? Math.min(1, u * 6, (1 - u) * 4) * Math.min(1, w * 2) : 0; wetIn.at(i, L[0] + Math.cos(a) * far * 1.1, L[1] + Math.sin(a) * far * 0.8, 0.22, on); } wetIn.done();
      for (let i = 0; i < 26; i++) { const u = (t * 0.25 + i / 26) % 1, [x, y] = spots[i * 2]; sweet.at(i, L[0] + lerp(Math.abs(x) * 0.7 + 0.25, -0.35, u) * size, L[1] + lerp(y, -0.14, u) * size, 0.24, out > 0.02 || near > 0.85 ? Math.min(1, u * 5, (1 - u) * 5) : 0); } sweet.done();
      const n = 25, len = 1.25 * out, pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, d = u * (0.12 + len); return [L[0] + (-0.6 - 0.42 * Math.sin(Math.min(1.5, d * 1.6))) * size, L[1] + (-0.02 - Math.max(0, d - 0.25) * 1.0) * size, 0.14]; }); rootRope.show(out > 0.001); if (out > 0.001) rootRope.set(pts, 0.085 * (0.6 + 0.4 * out));
      const lean = clamp((stop - start) * 1.1, -0.42, 0.42); tilt += (lean - tilt) * Math.min(1, dt * 3); see.rotation.z = tilt; [stop, start].forEach((v, k) => { PILE.forEach(([x, y, z], i) => heap[k].at(i, (k ? 1 : -1) * 0.98 + x, 0.135 + y * 0.165, z, i < Math.round(v * 10) ? 1 : 0)); heap[k].done(); });
      if ((clock += dt) < 0.12) return; clock = 0; view = days.filter((d) => d < p.day).length; const all = days.filter((d) => d < 20).length;
      s.read('a', p.wet < 25 ? 'Too dry: the seed stays asleep' : p.warmth <= COLD ? 'Too cold: it waits' : !Number.isFinite(go) ? (p.winter < 5 ? 'Wet and warm, but the brake is still on' : 'The signals do not add up') : p.day < go ? `Counting: ${fmt(near * 100, 0)} % of its sum` : out < 1 ? 'The root breaks out first' : 'Growing on its food store'); s.read('b', `${view} of 7 have sprouted`); s.read('c', all === 0 ? 'None of these will sprout now' : all < 7 ? `${7 - all} ${all === 6 ? 'keeps' : 'keep'} waiting: a reserve for later` : `All sprout between day ${fmt(Math.min(...days), 0)} and ${fmt(Math.max(...days), 0)}`);
    },
    chart(ctx, w, h, c) {
      const cdf = (z) => 1 / (1 + Math.exp(-1.7 * z)), part = (d) => { const heat = Math.min(p.warmth, 26) - COLD; if (d <= 0 || heat <= 0) return 0; return cdf((pull(p.wet) - threshold(p.winter, p.warmth) - SUM / (heat * d)) / 0.16); }, D = Array.from({ length: 81 }, (_, i) => i / 4), { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 190, h: h - 38, xmin: 0, xmax: 20, ymin: 0, ymax: 1, grid: 2, c, xlabel: 'days in spring soil, 0 to 20', series: [{ data: D.map((d) => [d, part(d)]), color: c.accent, width: 2.6 }, { data: [[p.day, 0], [p.day, 1]], color: c.muted, dash: [3, 4], width: 1 }] }); for (const v of [0, 0.5, 1]) label(ctx, `${v * 100} %`, 46, my(v) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'of all seeds sprouted', mx(20) + 8, my(part(20)) + 4, { color: c.accent, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.day), my(part(p.day)), 4.5, 0, TAU); ctx.fill();
    },
  };
}
