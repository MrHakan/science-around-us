// Cell division in four scenes: one cell into two, one cell into four eggs or sperm, a cut in the skin
// healing over a month, and what strong sunlight does to skin cells in an hour and over fifty years.
import { fmt, clamp, lerp } from '../kit.js';
import { dna } from '../sim/props.js';

const ease = (x) => x * x * (3 - 2 * x), ramp = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));

export default {
  id: 'cell-division',
  label: 'A see-through cell with four coloured chromosomes, dividing into two',
  shadow: 7,
  views: {
    home: { from: [0.7, 2.7, 7], at: [0, 1.7, 0] },
    four: { from: [0.8, 3, 9], at: [0, 1.75, 0] },
    wound: { from: [1.2, 3.6, 7], at: [0, 1.35, 0] },
    gap: { from: [0.5, 3.2, 4.6], at: [0, 1.6, 0.4] },
    sun: { from: [1.1, 3.5, 9], at: [0.4, 1.6, 0] },
    patch: { from: [-1.2, 3.7, 4.7], at: [-1.35, 1.3, 0.1] },
    strand: { from: [2.5, 2.2, 4.7], at: [2.25, 1.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'two', options: [{ value: 'two', label: 'One cell to two', view: 'home' }, { value: 'four', label: 'Eggs and sperm', view: 'four' }, { value: 'cut', label: 'A healing cut', view: 'wound' }, { value: 'sun', label: 'Skin in the sun', view: 'sun' }] },
    stage: { label: 'Stage', min: 0, max: 4, step: 0.05, value: 1.3, digits: 1, when: (p) => p.mode === 'two' || p.mode === 'four' },
    days: { label: 'Days since the cut', min: 0, max: 30, step: 0.5, value: 0, unit: 'days', digits: 1, when: (p) => p.mode === 'cut' },
    hours: { label: 'Hours in strong sun today', min: 0, max: 3, step: 0.1, value: 0, unit: 'h', digits: 1, when: (p) => p.mode === 'sun' },
    years: { label: 'Years of life so far', min: 0, max: 60, step: 1, value: 0, digits: 0, when: (p) => p.mode === 'sun' },
    cover: { label: 'Shade, clothes, sunscreen', value: false, when: (p) => p.mode === 'sun' },
    code: { label: 'DNA of one cell', value: 'fine', options: [{ value: 'fine', label: 'Intact' }, { value: 'hit', label: 'Damaged' }, { value: 'fix', label: 'Being repaired' }, { value: 'typo', label: 'Misspelt' }], when: (p) => p.mode === 'sun' },
  },
  actions: { play: { label: 'Play', primary: true }, next: 'Next stage', start: 'Start again' },
  readouts: { a: 'Now', b: 'Cells', c: 'Result' },
  notes: {
    pairAt: { title: 'Chromosomes', text: 'Bundles of DNA. One of each pair comes from the mother (red), one from the father (blue).' },
    mixAt: { title: 'Swapped tips', text: 'Partners trade pieces before they part. So no two eggs or sperm are the same.' },
    edge: { title: 'The outer skin', text: 'Layers of living cells. The ones at the bottom keep dividing and push the others up.' },
    root: { title: 'Bottom layer', text: 'These cells divide all your life, so a spelling mistake here is passed on.' },
    letters: { title: 'DNA of one cell', text: 'Enlarged. The coloured bars are the letters. Two neighbouring letters are what sunlight hits.' },
  },
  anchors: ['line', 'pinch', 'clot', 'guard', 'sheet', 'filler', 'scar', 'burnt', 'clone', 'tumour', 'link', 'mender', 'wrong'],

  build(s) {
    const { p } = s; s.ground(-0.02);
    const split = division(s), cut = wound(s), sun = sunny(s), scenes = { two: split, four: split, cut, sun }; let tick = 1, auto = false, mine = false;
    const KEY = { two: ['stage', 4, 0.42], four: ['stage', 4, 0.42], cut: ['days', 30, 2.2], sun: ['years', 60, 5] };
    const put = (v) => { mine = true; s.set(KEY[p.mode][0], v); mine = false; }, stop = () => { if (!mine) auto = false; };
    return {
      on: { mode(v) { for (const m of [split, cut, sun]) m.root.visible = scenes[v] === m; split.meiosis = v === 'four'; auto = false; tick = 1; }, stage: stop, days: stop, years: stop },
      act: { play() { const [k, max] = KEY[p.mode]; if (p[k] >= max) put(0); auto = true; }, next() { const [k, max] = KEY[p.mode], step = max / (max === 4 ? 4 : 6); auto = false; put(p[k] >= max ? 0 : Math.min(max, (Math.floor(p[k] / step + 0.01) + 1) * step)); }, start() { auto = false; put(0); if (p.mode === 'sun') { s.set('hours', 0); s.set('code', 'fine'); } } },
      update(dt, t) { if (auto) { const [k, max, v] = KEY[p.mode]; put(Math.min(max, p[k] + dt * v)); if (p[k] >= max) auto = false; } const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
    };
  },
};

// ---------- 1 and 2. division ----------

function division(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, Y = 1.75, self = { root, meiosis: false };
  // A cell that pinches in two: a turned shape around the x axis, made of two balls that move apart.
  const NU = 70, NV = 36, skins = [0, 1, 2].map(() => { const g = new T.BufferGeometry(), idx = []; for (let j = 0; j < NU; j++) for (let i = 0; i < NV; i++) { const q = j * (NV + 1) + i; idx.push(q, q + 1, q + NV + 1, q + 1, q + NV + 2, q + NV + 1); } g.setAttribute('position', new T.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3)); g.setIndex(idx); const m = s.mesh(g, 'teal', { opacity: 0.2, cast: false, side: 'front', rough: 0.35 }); m.renderOrder = 6; m.key = ''; root.add(m); return m; });
  const peanut = (m, d, r) => { const key = `${d.toFixed(3)}|${r.toFixed(3)}`; if (m.key === key) return; m.key = key; const a = m.geometry.attributes.position.array, L = d + r, ball = (x, c) => Math.sqrt(Math.max(0, r * r - (x - c) ** 2)); for (let j = 0; j <= NU; j++) { const x = d < r ? -L * Math.cos((j / NU) * Math.PI) : j <= 35 ? -d - r * Math.cos((j / 35) * Math.PI) : d - r * Math.cos(((j - 36) / (NU - 36)) * Math.PI), l = ball(x, -d), g = ball(x, d), waist = clamp(1 - d / r, 0, 1), k = Math.max(l, g, d < r && Math.abs(x) < d ? lerp(Math.min(l, g), r, waist * 0.55) * Math.min(1, waist * 2.2) : 0); for (let i = 0; i <= NV; i++) { const q = (j * (NV + 1) + i) * 3, f = (i / NV) * 2 * Math.PI; a[q] = x; a[q + 1] = k * Math.cos(f); a[q + 2] = k * Math.sin(f); } } m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); };
  // Eight half-chromosomes: pair 0 long, pair 1 short; red from the mother, blue from the father.
  const half = (col, other, h, side) => { const g = s.group(); for (const u of [1, -1]) { const arm = s.group(s.capsule(0.085, h * (u > 0 ? 0.5 : 0.36), col, { at: [0, u * h * (u > 0 ? 0.27 : 0.2), 0], seg: 16 })); if (u > 0) { g.tip = s.capsule(0.092, h * 0.14, other, { at: [0, h * 0.46, 0], seg: 16 }); arm.add(g.tip); } arm.rotation.z = -side * u * 0.42; g.add(arm); (g.arms ??= []).push(arm); } g.add(s.ball(0.1, 'ink', { seg: 14 })); return g; };
  const H = []; for (const pair of [0, 1]) for (const mum of [0, 1]) for (const k of [-1, 1]) { const g = half(mum ? 'blue' : 'red', mum ? 'red' : 'blue', pair ? 0.52 : 0.82, k); root.add(g); H.push({ g, pair, dad: mum, k, w: pair * 2 + mum + k }); }
  const ropes = Array.from({ length: 8 }, () => { const r = s.rope(2, 'gold', { r: 0.012 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), V = (x, y, z = 0) => new T.Vector3(x, y, z), start = [[-0.55, 0.42, 0.15], [0.5, -0.42, 0], [0.5, 0.55, 0.1], [-0.5, -0.55, 0.1]];
  const spot = (h) => { // where one half-chromosome sits at the current stage, and how close it is to its twin
    const t = p.stage, c = h.pair * 2 + h.dad, a = V(...start[c]), k = h.k;
    if (!self.meiosis) { const row = V(0, [0.92, -0.3, 0.33, -0.95][c], c % 2 ? 0.12 : -0.12), far = V(k * lerp(0, 0.95, ramp(t, 2, 2.9)), row.y * lerp(1, 0.75, ramp(t, 2, 2.9))), end = V(k * 1.45, 0).add(a.clone().multiplyScalar(0.8)); return { at: a.lerp(row, ramp(t, 1, 1.8)).lerp(far, ramp(t, 2, 2.9)).lerp(end, ramp(t, 3, 4)), gap: 0.07 * (1 - ramp(t, 2, 2.3)), pull: t > 1.7 && t < 3 ? V(k * lerp(1.32, 1.7, ramp(t, 2.6, 3)), 0) : null }; }
    const side = (h.pair ? !h.dad : h.dad) ? 1 : -1, y = h.pair ? -0.42 : 0.42, meet = V(side * 0.2, y), one = V(side * lerp(0.2, 1.5, ramp(t, 1.7, 2.4)), y), turn = ramp(t, 2.5, 2.9), up = k, line = V(side * 1.6 + (h.pair ? 0.42 : -0.32), 0), end = V(side * 1.6, up * 1.02 + (h.pair ? -0.28 : 0.2));
    return { at: a.lerp(meet, ramp(t, 0.8, 1.4)).lerp(one, ramp(t, 1.7, 2.4)).lerp(line, turn).lerp(end, ramp(t, 3, 3.8)), gap: 0.07 * (1 - ramp(t, 3, 3.3)), pull: t > 1.4 && t < 2.3 ? V(side * lerp(1.3, 1.95, ramp(t, 1.8, 2.3)), 0) : t > 2.85 && t < 3.6 ? V(side * 1.6, up * lerp(1.12, 1.6, ramp(t, 3.1, 3.7))) : null, turn };
  };
  const has = (f) => H.find(f).g.position; let two = 0;
  s.label('mother’s', () => root.visible && p.stage < 0.9 && has((h) => !h.dad && !h.pair).clone().add(V(-0.2, 0.62)), { side: 'top', plain: true }); s.label('father’s', () => root.visible && p.stage < 0.9 && has((h) => h.dad && !h.pair).clone().add(V(0.3, -0.62)), { side: 'bottom', plain: true });
  s.anchor('pairAt', () => root.visible && has((h) => !h.dad && !h.pair && h.k < 0).clone().add(V(0, 0.1, 0.12))); s.anchor('mixAt', () => root.visible && self.meiosis && p.stage > 1.3 && H.find((h) => h.dad && !h.pair && h.k > 0).g.tip.getWorldPosition(V(0, 0))); s.anchor('line', () => root.visible && [0.06, Y, 0.2]); s.anchor('pinch', () => root.visible && p.stage > 2.9 && [0, Y + 0.25, 0.3]);
  Object.assign(self, {
    update(dt, t) {
      const g = p.stage, copy = ramp(g, 0.1, 0.8), m = self.meiosis, pack = ramp(g, 0, 0.9);
      H.forEach((h, i) => { const q = spot(h), sis = copy, wob = 0.035 * (1 - pack) + 0.012; h.g.position.copy(q.at).add(V(h.k * (q.gap * sis), Y, h.k * 0.02)); h.g.position.y += wob * Math.sin(t * 1.3 + h.w); h.g.visible = h.k < 0 || copy > 0.03; h.g.scale.setScalar(h.k > 0 ? Math.max(0.01, copy) : 1); const lie = m ? (q.turn || 0) * (Math.PI / 2) : 0; h.g.rotation.set(0, 0, lie + (1 - pack) * 0.8 * Math.sin(h.w * 2)); h.g.arms.forEach((a, u) => { a.rotation.z = -h.k * (u ? -1 : 1) * 0.42 * (q.gap > 0 ? copy : 1 - 0.3 * ramp(g, 3, 4)); }); h.g.tip.visible = m && g > 1.45 && (h.dad ? h.k > 0 : h.k < 0); const r = ropes[i], on = !!q.pull && h.g.visible; r.bodies.mesh.visible = r.joints.mesh.visible = on; if (on) { const e = q.pull.clone().add(V(0, Y)); r.set([h.g.position.toArray(), e.toArray()]); } });
      const R0 = 1.42, R1 = 1.13, R2 = 0.9, first = m ? ramp(g, 1.8, 2.5) : ramp(g, 2.6, 3.7), second = m ? ramp(g, 3.1, 3.9) : 0; two = (first > 0.75 ? 2 : 1) * (second > 0.75 ? 2 : 1); skins[0].visible = second < 0.001 || !m; skins[1].visible = skins[2].visible = !skins[0].visible;
      const r = lerp(R0, m ? 1.24 : R1 + 0.12, first); peanut(skins[0], first * (m ? 1.6 : 1.45), r); skins[0].position.set(0, Y, 0); for (const k of [1, 2]) { peanut(skins[k], second * 1.02, lerp(1.24, R2, second)); skins[k].position.set(k === 1 ? -1.6 : 1.6, Y, 0); skins[k].rotation.z = Math.PI / 2; }
    },
    read() {
      const g = p.stage, m = self.meiosis, names = m ? ['DNA is copied', 'Partners pair up and swap tips', 'First split: partners part', 'Second split: twins part', 'Four different cells'] : ['DNA is copied', 'Copies packed into X shapes', 'Lined up across the middle', 'Pulled apart, cell pinches', 'Two identical cells'];
      s.read('a', names[Math.min(4, Math.floor(g + 0.15))]); s.read('b', `${two}, ${m && g > 2.3 ? 'each with 2 chromosomes' : 'each with 4 chromosomes'}`); s.read('c', g < 3.9 ? 'Still under way' : m ? 'Half a set each, every one with its own mix' : 'Same DNA in both');
    },
  });
  return self;
}

/** A layer of a cut-open block: front face and top face between two height curves. */
function layer(s, x0, x1, n, z0, z1, name, opts = {}) {
  const g = new s.THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 4 * 3), idx = []; for (let i = 0; i < n; i++) { const a = i * 4; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5, a + 2, a + 6, a + 3, a + 3, a + 6, a + 7); } g.setAttribute('position', new s.THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = s.mesh(g, name, { side: 'double', rough: 0.9, ...opts }); m.set = (low, top) => { for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), a = low(x), b = Math.max(a, top(x)); [[a, z1], [b, z1], [b, z1], [b, z0]].forEach(([y, z], k) => { pos[(i * 4 + k) * 3] = x; pos[(i * 4 + k) * 3 + 1] = y; pos[(i * 4 + k) * 3 + 2] = z; }); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); return m; };
  return m;
}

// ---------- 3. a healing cut ----------

function wound(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(41), T = s.THREE, X = 3.1, ZB = -1.25, ZF = 1.15, TOP = 1.95, SK = 0.36, HALF = 1.05, q = new T.Quaternion(), e = new T.Euler();
  const pit = (x) => (Math.abs(x) >= HALF ? 0 : (1 - (Math.abs(x) / HALF) ** 2.2) * 1.15), deep = (x) => TOP - SK - Math.max(0, pit(x) - SK); // floor of the wound
  const fat = layer(s, -X, X, 10, ZB, ZF, 'fat').set(() => 0, () => 0.55), flesh = layer(s, -X, X, 120, ZB, ZF, s.tone('pink').lerp(s.tone('white'), 0.25)).set(() => 0.55, deep), fill = layer(s, -HALF, HALF, 60, ZB, ZF, 'red'), clot = layer(s, -HALF, HALF, 60, ZB, ZF, 'blood'), skin = [-1, 1].map((k) => layer(s, k < 0 ? -X : 0, k < 0 ? 0 : X, 90, ZB, ZF, 'skin'));
  fill.material = fill.material.clone(); clot.material = clot.material.clone(); root.add(fat, flesh, fill, clot, ...skin); for (const k of [-1, 1]) root.add(s.box(0.02, TOP, ZF - ZB, 'pink', { at: [k * X, TOP / 2, (ZF + ZB) / 2] }));
  // Heights that change as the days go by.
  let D = p.days; const grown = () => ramp(D, 2.5, 11), reach = () => HALF * (1 - ramp(D, 0.7, 9)), bump = () => 0.05 * ramp(D, 7, 11) * (1 - 0.8 * ramp(D, 14, 30)), floor = (x) => (Math.abs(x) >= HALF ? TOP - SK : lerp(deep(x), TOP - SK, grown())), roof = (x) => { const hole = clamp((HALF - Math.abs(x)) / 0.12, 0, 1); return Math.max(floor(x), Math.max(floor(x) + 0.05, TOP + 0.02 - 0.16 * hole + 0.14 * ramp(D, 1, 3) * hole)); }, thick = (x) => { const a = Math.abs(x), r = reach(); return a >= HALF + 0.001 ? SK : a < r ? 0 : SK * lerp(clamp((a - r) / 0.35, 0.28, 1), 1, ramp(D, 8, 14)); };
  let drawn = -1; const shape = () => { if (Math.abs(D - drawn) < 0.02) return; drawn = D; fill.set(deep, floor); const scab = D < 11.5; clot.visible = scab; const over = (x) => floor(x) + thick(x); clot.set(over, (x) => Math.max(over(x), roof(x) * (Math.abs(x) < HALF - 0.02 ? 1 : 0))); skin.forEach((m) => m.set(floor, (x) => over(x) + (thick(x) > 0 ? bump() * Math.max(0, 1 - Math.abs(x) / HALF) : 0))); fill.material.color.copy(s.tone('red')).lerp(s.tone('pink').lerp(s.tone('white'), 0.45), ramp(D, 9, 28)); clot.material.color.copy(s.tone('blood')).lerp(s.tone('brown'), ramp(D, 0.8, 4)); };
  // Skin cells on the front face and on top, three rows high; cells near the edge glow while they divide.
  const cols = 44, cells = s.many('ball', cols * 3, 'white', { r: 0.075, seg: 2, cast: false }), top = s.many('ball', 260, 'white', { r: 0.075, seg: 1, cast: false }); root.add(cells.mesh, top.mesh); const pale = s.tone('skin').lerp(s.tone('white'), 0.35), busy = s.tone('orange'), scarred = s.tone('white').lerp(s.tone('pink'), 0.3), tiles = Array.from({ length: 260 }, (_, i) => [-X + 0.12 + (i % 26) * 0.24 + (Math.floor(i / 26) % 2) * 0.1, ZB + 0.12 + Math.floor(i / 26) * 0.235]);
  const red = s.many(new T.SphereGeometry(0.085, 14, 8).scale(1, 0.4, 1), 70, 'red', { cast: false }), R = Array.from({ length: 70 }, (_, i) => ({ x: rand.range(-0.8, 0.8), f: rand(), a: rand() * 6, z: i % 3 ? ZF + 0.02 : rand.range(ZB + 0.2, ZF - 0.1) })), white = s.many('ball', 16, 'white', { r: 0.1, seg: 2 }), G = Array.from({ length: 16 }, (_, i) => ({ from: [rand.range(-2.3, 2.3), rand.range(0.75, 0.95)], to: [-0.62 + (i % 8) * 0.178, i < 8 ? 0.38 : 0.74], w: rand() * 6, d: 0.3 + (i % 8) * 0.25 })), germs = s.many(new T.CapsuleGeometry(0.03, 0.08, 3, 8), 26, 'green', { cast: false }), Bz = Array.from({ length: 26 }, () => ({ x: rand.range(-0.7, 0.7), f: rand.range(0.3, 0.95), a: rand() * 3 })); root.add(red.mesh, white.mesh, germs.mesh);
  root.add(s.tube([[-X, 0.92, ZF], [-1.6, 0.84, ZF], [0, 0.72, ZF], [1.6, 0.84, ZF], [X, 0.92, ZF]], 0.085, 'red')); const sprouts = [-0.62, -0.2, 0.22, 0.64].map((x, i) => { const m = s.tube([[x, 0.74, ZF], [x + 0.08, 1.0, ZF + 0.01], [x - 0.06, 1.25, ZF], [x + 0.04, 1.5, ZF]], 0.032, 'red'); root.add(m); return m; }), weavers = Array.from({ length: 7 }, (_, i) => { const m = s.ball(0.08, 'violet', { at: [-0.72 + i * 0.24, 0, ZF + 0.02], seg: 14, cast: false }); m.scale.set(2.3, 0.7, 0.6); m.rotation.z = 0.5 * Math.sin(i * 2); root.add(m); return m; }), threads = s.many(new T.CylinderGeometry(0.012, 0.012, 0.62, 6), 34, 'white', { cast: false }), Th = Array.from({ length: 34 }, () => [rand.range(-0.72, 0.72), rand(), rand.range(-0.5, 0.5)]); root.add(threads.mesh);
  for (let i = 0; i < 11; i++) { const x = (i % 2 ? 1 : -1) * rand.range(1.35, 2.9), z = rand.range(ZB + 0.3, ZF - 0.3); root.add(s.tube([[x, TOP - 0.05, z], [x + 0.06, TOP + 0.25, z], [x + 0.2, TOP + 0.5, z + 0.05]], 0.014, 'darkwood')); }
  s.label('outer skin', () => root.visible && [-2.5, TOP + 0.05, ZF], { side: 'top', plain: true }); s.label('blood vessel', () => root.visible && [2.35, 0.82, ZF], { side: 'bottom', plain: true }); s.label('scab', () => root.visible && D > 2.5 && D < 11 && [0, roof(0) + 0.05, 0.4], { side: 'top', plain: true });
  s.anchor('edge', () => root.visible && [-1.75, TOP - 0.16, ZF + 0.06]); s.anchor('clot', () => root.visible && D < 11 && [0.25, roof(0.25) - 0.12, ZF + 0.03]); s.anchor('guard', () => root.visible && spot); s.anchor('sheet', () => root.visible && [-Math.max(0.05, reach()) - 0.04, floor(reach()) + 0.16, ZF + 0.08]); s.anchor('filler', () => root.visible && [0.3, lerp(deep(0.3), floor(0.3), 0.55), ZF + 0.04]); s.anchor('scar', () => root.visible && [0.1, TOP + bump() + 0.02, 0.3]); let spot = [0, 1.2, ZF];
  return {
    root,
    update(dt, t) {
      D += clamp(p.days - D, -9 * dt, 9 * dt); if (Math.abs(p.days - D) < 0.01) D = p.days; shape();
      for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) { const x = -X + 0.08 + (i / (cols - 1)) * (2 * X - 0.16), h = thick(x), k = i * 3 + j; if (h < 0.05 || (h < 0.2 && j > 0) || (h < 0.3 && j > 1)) { cells.hide(k); continue; } const near = clamp(1 - (Math.abs(x) - reach()) / 0.9, 0, 1) * ramp(D, 0.8, 2) * (1 - ramp(D, 11, 14)), beat = near > 0.1 && (i * 7 + j * 3 + Math.floor(t * 0.7 + i * 0.37)) % 5 === 0 ? 0.1 : 0; cells.at(k, x, floor(x) + ((j + 0.5) * h) / (h < 0.2 ? 1 : h < 0.3 ? 2 : 3), ZF + 0.015, 0.92 + beat).tint(k, pale.clone().lerp(busy, near * (0.55 + beat * 3))); } cells.done();
      tiles.forEach(([x, z], i) => { const h = thick(x); if (h < 0.08) { top.hide(i); return; } const old = clamp(1 - Math.abs(x) / HALF, 0, 1) > 0 ? ramp(D, 12, 24) : 0; top.at(i, x, floor(x) + h + bump() * Math.max(0, 1 - Math.abs(x) / HALF) - 0.035, z, 1.25).tint(i, pale.clone().lerp(scarred, old)); }); top.done();
      R.forEach((r, i) => { const spill = 1 - ramp(D, 1, 3), y = lerp(floor(r.x) + 0.08, roof(r.x) - 0.06, r.f); if (spill < 0.02 || roof(r.x) - floor(r.x) < 0.2) red.hide(i); else red.turn(i, r.x, y, r.z, spill, q.setFromEuler(e.set(1.2 + r.a, r.a, 0))); }); red.done();
      G.forEach((g, i) => { const go = ramp(D, g.d * 0.5, g.d * 0.5 + 0.6), leave = ramp(D, 6, 9), x = lerp(g.from[0], g.to[0], go) + 0.05 * Math.sin(t * 0.8 + g.w), y = lerp(g.from[1], lerp(floor(g.to[0]), roof(g.to[0]), g.to[1]), go) + 0.04 * Math.cos(t + g.w); if (go < 0.02 || leave > 0.98) white.hide(i); else white.at(i, x, y, ZF + 0.07, (1 - leave) * (1 + 0.06 * Math.sin(t * 2 + g.w))); if (i === 2) spot = [x, y, ZF + 0.16]; }); white.done();
      Bz.forEach((b, i) => { const left = 1 - ramp(D, 0.8 + (i % 13) * 0.18, 1.4 + (i % 13) * 0.18), y = lerp(floor(b.x), roof(b.x), b.f); if (left < 0.03) germs.hide(i); else germs.turn(i, b.x, y, ZF + 0.05, left, q.setFromEuler(e.set(0, 0, b.a))); }); germs.done();
      const f = grown(), late = ramp(D, 13, 26); sprouts.forEach((m, i) => { m.visible = f > 0.1 && late < 0.97; m.scale.y = 0.6 + 0.4 * f; m.position.y = 0.74 * (1 - m.scale.y); m.scale.x = m.scale.z = 1; if (f * (i % 3 ? 0.95 : 0.85) * 0.8 < 0.2) m.visible = false; }); weavers.forEach((m, i) => { const x = -0.72 + i * 0.24, h = floor(x) - deep(x); m.visible = h > 0.12 && late < 0.98; m.position.y = deep(x) + h * (0.35 + 0.45 * ((i * 0.37) % 1)); });
      Th.forEach(([x, u, a], i) => { const h = floor(x) - deep(x), on = ramp(D, 4 + (i % 9), 7 + (i % 9)); if (on < 0.05 || h < 0.1) threads.hide(i); else threads.turn(i, x, deep(x) + 0.04 + u * (h - 0.06), ZF + 0.012, on, q.setFromEuler(e.set(0, 0, Math.PI / 2 + a * (1 - 0.6 * late)))); }); threads.done();
    },
    read() { s.read('a', D < 0.5 ? 'Bleeding, and the first clot' : D < 2.5 ? 'White blood cells clean up' : D < 9 ? 'New skin creeps in from both sides' : D < 13 ? 'Closed: the scab falls off' : 'The scar is rebuilt and fades'); const r = reach() / HALF; s.read('b', r > 0.98 ? 'Skin cells at the edge get the signal to divide' : r > 0.03 ? `${fmt((1 - r) * 100, 0)} % of the gap covered` : 'They meet, touch and stop dividing'); s.read('c', D < 9 ? 'The scab protects the work below' : D < 20 ? 'Closed, but still weak' : 'Strong again, though not quite as before'); },
  };
}

// ---------- 4. skin in the sun ----------

function sunny(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(52), T = s.THREE, NX = 17, NZ = 9, ROWS = 4, DX = 0.27, CX = -1.55, q = new T.Quaternion();
  root.add(s.box(NX * DX + 0.1, 0.62, NZ * DX + 0.1, s.tone('pink').lerp(s.tone('white'), 0.25), { r: 0.05, at: [CX, 0.31, 0] })); const sunBall = s.ball(0.34, 'sun', { at: [-2.95, 3.35, -0.6], plain: true }), halo = s.glow('sun', 1.7, { opacity: 0.8 }); halo.position.copy(sunBall.position); root.add(sunBall, halo);
  const cells = s.many('ball', NX * NZ * ROWS, 'white', { r: 0.145, seg: 2 }), rays = s.many(new T.CylinderGeometry(0.016, 0.016, 0.34, 6), 40, 'violet', { plain: true, cast: false }), extra = s.many('ball', 90, 'white', { r: 0.15, seg: 2 }); root.add(cells.mesh, rays.mesh, extra.mesh); const shield = s.box(NX * DX + 0.25, 0.05, NZ * DX + 0.25, 'ice', { opacity: 0.6, cast: false, r: 0.02, at: [CX, 1.86, 0] }); root.add(shield);
  const at = (i, k, j) => [CX + (i - (NX - 1) / 2) * DX + (j % 2 ? 0.06 : -0.06), 0.74 + j * 0.235 - (j === 3 ? 0.05 : 0), (k - (NZ - 1) / 2) * DX + (j % 2 ? 0.05 : -0.05)];
  // Patches of cells that share one spelling mistake, each with the year it starts; the last one loses its brakes.
  const SEEDS = [[3, 6, 9], [13, 2, 14], [7, 1, 18], [14, 7, 22], [1, 2, 27], [9, 6, 16]].map(([i, k, y], n) => ({ i, k, y, n })), tints = ['yellow', 'teal', 'orange', 'blue', 'gold', 'violet'].map((n) => s.tone(n)); const rate = () => (p.cover ? 0.22 : 1);
  const size = (c) => Math.max(0, ((Y - c.y / rate()) * rate()) * 0.054), hurt = Array.from({ length: NX * NZ * ROWS }, () => rand()); let Y = p.years, H = p.hours; const lump = () => ramp(size(SEEDS[5]), 1.4, 2.3);
  const mound = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996, r = 0.115 * Math.sqrt(i); return [Math.cos(a) * r, 0.9 * Math.sqrt(Math.max(0, 1 - (r / 1.12) ** 2)) * rand.range(0.55, 1), Math.sin(a) * r, r]; });
  // One cell's DNA, enlarged: a ladder lying across, with a spot that sunlight can weld together.
  const strand = dna(s, { pairs: 13, r: 0.5, rise: 0.235, turn: 0.5, seq: 'GACGACCATGCTA' }), hang = s.group(strand); strand.rotation.z = -Math.PI / 2; hang.position.set(2.45, 1.75, 0); root.add(hang); const HIT = [5, 6], weld = s.tube([[0, 0, 0], [0.235, 0, 0]], 0.075, 'ink'), spark = s.glow('violet', 1.1, { opacity: 0.8 }), mend = s.group(s.blob(0.5, 'gold', { bump: 0.2, seed: 4 }), s.blob(0.34, 'orange', { bump: 0.2, seed: 8, at: [0.45, 0.12, 0.05] })), ringA = s.ring(0.27, 0.035, 'red', {}); root.add(weld, spark, mend, ringA);
  const mid = () => { const a = strand.rungs[HIT[0]][0].getWorldPosition(new T.Vector3()), b = strand.rungs[HIT[1]][0].getWorldPosition(new T.Vector3()); return [root.worldToLocal(a), root.worldToLocal(b)]; }, basis = strand.rungs.map((r) => r.map((m) => ({ m, x: m.position.clone(), mat: m.material }))), thread = s.rope(2, 'muted', { r: 0.012 }); root.add(thread.bodies.mesh, thread.joints.mesh);
  s.label('sunlight', () => root.visible && [-2.95, 3.72, -0.6], { side: 'top', plain: true }); s.label('skin cells', () => root.visible && [CX - 1.5, 0.35, 1.3], { side: 'bottom', plain: true }); s.label('sunscreen', () => root.visible && p.cover && [CX - 1.2, 1.9, 1.2], { side: 'top', plain: true });
  const cellOf = (c, j = 3) => { const [x, y, z] = at(c.i, c.k, j); return [x, y + 0.12, z + 0.05]; }; s.anchor('root', () => root.visible && [at(12, 8, 0)[0], at(12, 8, 0)[1], at(0, 8, 0)[2] + 0.13]); s.anchor('burnt', () => root.visible && H > 0.4 && dead); s.anchor('clone', () => root.visible && size(SEEDS[0]) > 0.4 && cellOf(SEEDS[0])); s.anchor('tumour', () => root.visible && lump() > 0.2 && [at(9, 6, 3)[0], 1.5 + 0.75 * lump(), at(9, 6, 3)[2] + 0.2]);
  s.anchor('letters', () => root.visible && [3.35, 1.95, 0.3]); let dead = at(5, 5, 3), joint = [2.2, 1.9, 0.4]; for (const k of ['link', 'mender', 'wrong']) s.anchor(k, () => root.visible && p.code === { link: 'hit', mender: 'fix', wrong: 'typo' }[k] && joint);
  return {
    root,
    update(dt, t) {
      Y += clamp(p.years - Y, -30 * dt, 30 * dt); H += clamp(p.hours - H, -2.4 * dt, 2.4 * dt); const dose = clamp((H - (p.cover ? 3 : 0.25)) / 2.6, 0, 1) * (p.cover ? 0 : 1), flesh = s.tone('skin'), sore = s.tone('red'), gone = s.tone('darkwood'); shield.visible = p.cover; let n = 0, found = false;
      for (let j = 0; j < ROWS; j++) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const [x, y, z] = at(i, k, j), c = flesh.clone().lerp(s.tone('white'), j === 3 ? 0.35 : 0.12); let sc = 1; c.lerp(sore, dose * 0.38); const own = SEEDS.find((d) => Math.hypot(d.i - i, d.k - k) < size(d) * (1 - 0.05 * (3 - j))); if (own) c.lerp(tints[own.n], 0.8); else if (j > 0 && hurt[n] < dose * 0.24) { c.copy(gone); sc = 0.62; if (!found && k > 5 && j === 3 && i > 4) { dead = [x, y + 0.08, z]; found = true; } } cells.turn(n, x, y, z, sc * (1 + 0.012 * Math.sin(t * 1.5 + n)), q.identity()).tint(n, c); n++; } cells.done();
      const L = lump(), [mx, my, mz] = at(9, 6, 3); mound.forEach(([x, h, z, r], i) => { const on = clamp(L * 1.5 - r * 0.45, 0, 1); if (on < 0.03) extra.hide(i); else extra.at(i, mx + x * L, my + h * L * 0.95, mz + z * L, on).tint(i, tints[5].clone().lerp(s.tone('ink'), (i % 5) * 0.07)); }); extra.done();
      const beam = clamp(H * 2, 0, 1); halo.material.opacity = 0.35 + 0.55 * beam; for (let i = 0; i < 40; i++) { const f = (i * 0.618 + t * 0.45) % 1, tx = CX + ((i % 8) - 3.5) * 0.55, tz = ((i * 3) % 5 - 2) * 0.45, end = p.cover ? 1.95 : 1.55, y = lerp(3.3, end, f), x = tx - 0.45 * (1 - f); if (i / 40 > beam) rays.hide(i); else rays.turn(i, x, y, tz, 1, q.setFromAxisAngle(new T.Vector3(0, 0, 1), 0.25)); } rays.done();
      // The DNA: the welded pair is drawn together and the ladder bends there.
      hang.rotation.x = 0.25 + 0.12 * Math.sin(t * 0.5); hang.updateWorldMatrix(true, true); const hit = p.code === 'hit' || p.code === 'fix'; basis.forEach((r, i) => r.forEach((b, k) => { b.m.position.copy(b.x); if (hit && k === 0 && HIT.includes(i)) b.m.position.y += i === HIT[0] ? 0.07 : -0.07; b.m.visible = !(p.code === 'fix' && k === 0 && i >= 4 && i <= 7); if (i === HIT[1]) b.m.material = p.code === 'typo' ? basis[8][k].mat : b.mat; }));
      const [a, b] = mid(); joint = a.clone().add(b).multiplyScalar(0.5).add(new T.Vector3(0, 0.02, 0.1)); weld.visible = p.code === 'hit'; weld.position.copy(a); weld.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), b.clone().sub(a).normalize()); spark.visible = p.code === 'hit'; spark.position.copy(joint); spark.material.opacity = 0.55 + 0.25 * Math.sin(t * 2.5); mend.visible = p.code === 'fix'; mend.position.copy(joint).add(new T.Vector3(-0.1 + 0.12 * Math.sin(t), 0.12, -0.1)); ringA.visible = p.code === 'typo'; ringA.position.copy(b).add(new T.Vector3(0, 0, 0.12)); if (p.code === 'fix') joint = mend.position.clone().add(new T.Vector3(0.1, 0.1, 0.45)); thread.set([[at(12, 8, 2)[0] + 0.1, at(12, 8, 2)[1], 1.1], [hang.position.x - 1.45, 1.75, 0.1]]);
    },
    read() { const n = SEEDS.filter((c) => size(c) > 0.35).length, burn = p.cover ? 0 : p.hours; s.read('a', burn < 0.3 ? 'No sunburn' : burn < 1 ? 'Skin turns red' : 'A strong sunburn: many cells die'); s.read('b', n ? `${n} patch${n > 1 ? 'es' : ''} with a spelling mistake` : 'No lasting mistakes yet'); s.read('c', lump() > 0.2 ? 'One patch has lost its brakes: a tumour' : n > 2 ? 'Most patches never become dangerous' : 'The skin keeps itself in order'); },
  };
}
