// Inheritance in three scenes: a tray of all possible combinations that fills up child by child,
// a family whose faces are built from 23 pairs of chromosomes, and what makes an eye brown or blue.
import { fmt, clamp, lerp } from '../kit.js';

const ease = (x) => x * x * (3 - 2 * x), V3 = (s, a) => new s.THREE.Vector3(...a);
// For each trait: the versions (letter, colour), who wins, and three kinds of parents.
const TRAITS = {
  pea: { word: 'peas', ver: { Y: 'yellow', g: 'grass' }, out: (a, b) => (a === 'Y' || b === 'Y' ? 'Yellow' : 'Green'), kinds: { Yellow: 'yellow', Green: 'grass' }, parents: { both: ['Yg', 'Yg'], one: ['Yg', 'gg'], pure: ['YY', 'gg'] } },
  eye: { word: 'children', ver: { B: 'brown', b: 'water' }, out: (a, b) => (a === 'B' || b === 'B' ? 'Brown eyes' : 'Blue eyes'), kinds: { 'Brown eyes': 'brown', 'Blue eyes': 'water' }, parents: { both: ['Bb', 'Bb'], one: ['Bb', 'bb'], pure: ['BB', 'bb'] } },
  blood: { word: 'children', ver: { A: 'red', B: 'blue', O: 'white' }, out: (a, b) => ([...new Set([a, b].filter((x) => x !== 'O'))].sort().join('') || 'O'), kinds: { A: 'red', B: 'blue', AB: 'violet', O: 'white' }, parents: { both: ['AO', 'BO'], one: ['AO', 'OO'], pure: ['AA', 'BB'] } },
};

export default {
  id: 'inheritance',
  label: 'A tray with four boxes, one for each way to combine the parents’ gene versions, filling with peas',
  shadow: 7,
  views: {
    home: { from: [0.7, 4.7, 8], at: [0.05, 0.85, 0] },
    tray: { from: [-1.5, 4.5, 3.9], at: [-1.6, 0.35, 0] },
    family: { from: [0, 2.5, 8.4], at: [0, 1.65, 0] },
    faces: { from: [0, 2.8, 6.4], at: [0, 2.4, 0] },
    genes: { from: [0, 1.8, 5.2], at: [0, 1.3, 0] },
    eye: { from: [0.5, 2.6, 7.6], at: [0.05, 1.6, 0] },
    iris: { from: [1.9, 2.5, 4.9], at: [1.6, 1.5, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'tray', options: [{ value: 'tray', label: 'All combinations', view: 'home' }, { value: 'family', label: 'A family', view: 'family' }, { value: 'eye', label: 'Inside an eye', view: 'eye' }] },
    trait: { label: 'Trait', value: 'pea', options: [{ value: 'pea', label: 'Pea colour' }, { value: 'eye', label: 'Eye colour' }, { value: 'blood', label: 'Blood type' }], when: (p) => p.mode === 'tray' },
    who: { label: 'Parents', value: 'both', options: [{ value: 'both', label: 'Both carry a hidden version' }, { value: 'one', label: 'Only one is mixed' }, { value: 'pure', label: 'Both pure' }], when: (p) => p.mode === 'tray' },
    n: { label: 'Number of offspring', min: 0, max: 400, step: 1, value: 10, digits: 0, when: (p) => p.mode === 'tray' },
    child: { label: 'Draw of the genes', min: 1, max: 20, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'family' },
    kids: { label: 'Children', value: 'one', options: [{ value: 'one', label: 'One child' }, { value: 'three', label: 'Three siblings' }, { value: 'twins', label: 'Identical twins' }], when: (p) => p.mode === 'family' },
    pigment: { label: 'Brown pigment in the iris', min: 0, max: 100, step: 1, value: 85, unit: '%', when: (p) => p.mode === 'eye' },
  },
  actions: { one: '1 more', ten: '10 more', hundred: { label: '100 more', primary: true }, again: 'Start again' },
  readouts: { a: 'Parents', b: 'Expected', c: 'Result' },
  notes: {
    give: { title: 'What a parent can give', text: 'Two versions of the gene. Each egg, sperm or pollen grain gets only one of them, by chance.' },
    ringAt: { title: 'The black ring', text: 'It marks the share you would expect. Small families often miss it, large numbers come close.' },
    pairs: { title: '23 pairs', text: 'One of each pair came from the mother, one from the father. Together they hold all the genes.' },
    kidFace: { title: 'Built from the bars below', text: 'Every bar nudges hair, nose, ears and more a little. Nobody else has this mix.' },
    grain: { title: 'Brown pigment', text: 'It is called melanin, the same as in skin and hair. Blue eyes have very little of it here.' },
  },
  anchors: ['blueBox', 'tokens', 'tube', 'mum', 'dad', 'egg', 'sibling', 'twin', 'blueBack', 'wholeEye', 'dark'],

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { tray: tray(s), family: family(s), eye: eye(s) }; let tick = 1;
    const add = (k) => () => { if (p.mode === 'eye') s.set('mode', 'tray'); if (p.mode === 'family') s.set('child', ((p.child - 1 + 1) % 20) + 1); else s.set('n', Math.min(400, p.n + k)); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; tick = 1; }, trait: () => scenes.tray.cross(), who: () => scenes.tray.cross(), child: () => scenes.family.draw(), kids: () => scenes.family.draw() },
      act: { one: add(1), ten: add(10), hundred: add(100), again() { if (p.mode === 'family') s.set('child', 1); else { s.set('mode', 'tray'); scenes.tray.shuffle(); s.set('n', 0); } } },
      update(dt, t) { const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
    };
  },
};

// ---------- 1. the tray of combinations ----------

function tray(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, CX = -1.55, W = 1.28, H = 2.2, mats = {}; const rand = s.rng(77);
  root.add(s.box(2 * W + 0.24, 0.1, 2 * W + 0.24, 'wood', { r: 0.04, at: [CX, 0.05, 0.25] })); for (const k of [-1, 0, 1]) root.add(s.box(0.08, 0.3, 2 * W + 0.24, 'wood', { r: 0.03, at: [CX + k * (W + 0.08), 0.22, 0.25] }), s.box(2 * W + 0.24, 0.3, 0.08, 'wood', { r: 0.03, at: [CX, 0.22, 0.25 + k * (W + 0.08)] }));
  const mat = (name) => (mats[name] ??= s.mat(name, { rough: 0.45 })), tokenShape = new T.CylinderGeometry(0.25, 0.25, 0.1, 40), token = (x, z) => { const g = s.group(new T.Mesh(tokenShape, mat('white'))); g.children[0].castShadow = true; g.position.set(x, 0.42, z); root.add(g); return g; }, X = [CX - W / 2 - 0.04, CX + W / 2 + 0.04], Z = [0.25 - W / 2 - 0.04, 0.25 + W / 2 + 0.04], top = X.map((x) => token(x, 0.25 - W - 0.55)), left = Z.map((z) => token(CX - W - 0.55, z));
  const tag = [...top, ...left].map((g) => s.label('', () => root.visible && [g.position.x, 0.5, g.position.z], { side: 'center', plain: true })), ghosts = [0, 1, 2, 3].map(() => { const g = s.group(...[-0.14, 0.14].map((x) => { const m = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.03, 28), mat('white')); m.position.x = x; return m; })); root.add(g); return g; });
  const CAP = 34, balls = s.many('ball', 4 * CAP, 'white', { r: 0.13, seg: 3, rough: 0.35 }), iris = s.many(new T.SphereGeometry(0.133, 18, 10, 0, Math.PI * 2, 0, 0.62), 4 * CAP, 'white', { cast: false }), pupil = s.many(new T.SphereGeometry(0.136, 14, 8, 0, Math.PI * 2, 0, 0.27), 4 * CAP, 'black', { cast: false }); root.add(balls.mesh, iris.mesh, pupil.mesh);
  const heap = Array.from({ length: CAP }, (_, i) => { const layerN = [16, 9, 6, 3]; let k = i, l = 0; while (k >= layerN[l]) { k -= layerN[l]; l++; } const side = [4, 3, 3, 2][l], step = 0.275; return [((k % side) - (side - 1) / 2) * step + rand.range(-0.015, 0.015), 0.23 + l * 0.2, (Math.floor(k / side) - (Math.ceil(layerN[l] / side) - 1) / 2) * step + rand.range(-0.015, 0.015)]; });
  const tubes = [0, 1, 2, 3].map((i) => { const g = s.group(s.cyl(0.27, H, 'glass', { opacity: 0.22, cast: false, open: true, at: [0, H / 2 + 0.08, 0] }), s.cyl(0.31, 0.08, 'stone', { at: [0, 0.04, 0] })), f = s.cyl(0.235, 1, 'yellow', { rough: 0.5 }), r = s.ring(0.29, 0.022, 'ink', { rot: [Math.PI / 2, 0, 0] }); f.material = f.material.clone(); g.add(f, r); g.f = f; g.r = r; root.add(g); g.tag = s.label('', () => root.visible && g.visible && [g.position.x, -0.02, g.position.z + 0.35], { side: 'bottom', plain: true }); return g; });
  let seq = [], cells = [], names = [], T0 = TRAITS.pea, seed = 5, shown = [0, 0, 0, 0], falling = [], prev = 0;
  const shuffle = () => { const r = s.rng(++seed * 13); seq = Array.from({ length: 400 }, () => r.int(0, 3)); prev = 0; falling = []; }; { const r = s.rng(480); seq = Array.from({ length: 400 }, () => r.int(0, 3)); }
  const quat = new T.Quaternion(), look = V3(s, [0.12, 0.75, 0.62]).normalize(); quat.setFromUnitVectors(V3(s, [0, 1, 0]), look);
  function cross() {
    T0 = TRAITS[p.trait]; const [A, B] = T0.parents[p.who]; top.forEach((g, i) => { g.children[0].material = mat(T0.ver[A[i]]); tag[i].set(A[i]); }); left.forEach((g, i) => { g.children[0].material = mat(T0.ver[B[i]]); tag[2 + i].set(B[i]); });
    cells = [0, 1, 2, 3].map((k) => ({ a: A[k % 2], b: B[k >> 1], kind: T0.out(A[k % 2], B[k >> 1]) })); names = Object.keys(T0.kinds); ghosts.forEach((g, k) => { g.children[0].material = mat(T0.ver[cells[k].a]); g.children[1].material = mat(T0.ver[cells[k].b]); g.position.set(X[k % 2], 0.4, Z[k >> 1] - 0.5); g.rotation.x = 0.6; });
    tubes.forEach((g, i) => { g.visible = i < names.length; if (!g.visible) return; g.position.set((names.length === 2 ? 1.25 : 0.75) + i * (names.length === 2 ? 1.15 : 0.84), 0, 0.2); g.f.material.color.copy(s.tone(T0.kinds[names[i]])); g.tag.set(names[i]); const e = cells.filter((c) => c.kind === names[i]).length / 4; g.r.position.y = 0.1 + e * H * 0.98; g.r.visible = e > 0; }); shown = [0, 0, 0, 0];
  }
  cross(); s.label('first parent', () => root.visible && [CX, 0.45, 0.25 - W - 0.9], { side: 'top', plain: true }); s.label('second parent', () => root.visible && [CX - W - 0.55, 0.3, 0.25 + W + 0.35], { side: 'bottom', plain: true });
  const odd = () => cells.findIndex((c) => c.kind === names[names.length - 1]); s.anchor('give', () => root.visible && [X[1] + 0.2, 0.5, 0.25 - W - 0.55]); s.anchor('tokens', () => root.visible && [X[0], 0.5, 0.25 - W - 0.55]); s.anchor('ringAt', () => root.visible && [tubes[0].position.x + 0.22, tubes[0].r.position.y, 0.4]); s.anchor('blueBox', () => root.visible && odd() >= 0 && [X[odd() % 2], 0.42, Z[odd() >> 1] + 0.1]); s.anchor('tube', () => root.visible && [tubes[1].position.x + 0.1, 0.1 + Math.max(0.05, shown[1]) * H * 0.98, 0.42]);
  return {
    root, cross, shuffle,
    update(dt) {
      const n = Math.round(p.n); if (n > prev && n - prev <= 12) for (let i = prev; i < n; i++) falling.push({ i, y: 2.6 + (i - prev) * 0.35 }); if (n < prev) falling = falling.filter((f) => f.i < n); prev = n; falling = falling.filter((f) => (f.y -= dt * 4.2) > 0); const air = new Map(falling.map((f) => [f.i, f.y])), used = [0, 0, 0, 0], count = {}; let o = 0;
      const eyes = p.trait === 'eye'; for (let i = 0; i < n; i++) { const k = seq[i], c = cells[k]; count[c.kind] = (count[c.kind] || 0) + 1; const u = used[k]++; if (u >= CAP) continue; const [x, y, z] = heap[u], q = k * CAP + u, px = X[k % 2] + x, py = Math.max(y, air.get(i) ?? 0), pz = Z[k >> 1] + z; balls.at(q, px, py, pz).tint(q, eyes ? s.tone('white') : s.tone(T0.kinds[c.kind])); if (eyes) { iris.turn(q, px, py, pz, 1, quat).tint(q, s.tone(T0.kinds[c.kind])); pupil.turn(q, px, py, pz, 1, quat); } else { iris.hide(q); pupil.hide(q); } o++; }
      for (let k = 0; k < 4; k++) for (let u = Math.min(CAP, used[k]); u < CAP; u++) { balls.hide(k * CAP + u); iris.hide(k * CAP + u); pupil.hide(k * CAP + u); } balls.done(); iris.done(); pupil.done();
      tubes.forEach((g, i) => { if (!g.visible) return; const goal = n ? (count[names[i]] || 0) / n : 0; shown[i] += (goal - shown[i]) * Math.min(1, dt * 5); const h = Math.max(0.004, shown[i] * H * 0.98); g.f.scale.y = h; g.f.position.y = 0.08 + h / 2; }); this.count = count;
    },
    read() { const [A, B] = T0.parents[p.who], n = Math.round(p.n), c = this.count || {}; s.read('a', `${A} and ${B}`); s.read('b', names.map((k) => [k, cells.filter((x) => x.kind === k).length]).filter((x) => x[1]).map(([k, m]) => `${k} ${m} in 4`).join(', ')); s.read('c', n ? names.filter((k) => c[k]).map((k) => `${c[k]} ${k.toLowerCase().length < 3 ? `type ${k}` : k.toLowerCase()}`).join(', ') : 'No offspring yet'); },
  };
}

// ---------- 2. a family ----------

const KEYS = ['wide', 'noseW', 'noseL', 'ears', 'mouth', 'brow', 'hair', 'skin', 'curl', 'eyes'];

/** A friendly head whose features follow ten numbers between −1 and 1. */
function face(s, { long = false, shirt = 'teal' } = {}) {
  const g = s.group(), own = (m) => { m.material = m.material.clone(); return m; }, skin = own(s.ball(0.5, 'skin', { seg: 40 })), like = (m) => { m.material = skin.material; return m; }, nose = like(s.ball(0.1, 'skin')), ears = [-1, 1].map((k) => { const e = like(s.ball(0.12, 'skin')); g.add(e); e.k = k; return e; }), shell = own(s.mesh(new s.THREE.SphereGeometry(0.535, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), 'brown', { side: 'double' }));
  const curls = s.many('ball', 90, 'white', { r: 0.1, seg: 2 }), spots = Array.from({ length: 90 }, (_, i) => { const y = 1 - (i / 89) * (long ? 1.65 : 1.05), a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * r, y, Math.sin(a) * r]; }).filter(([x, y, z]) => !(z > 0.25 && y < 0.62) && !(z > -0.05 && y < 0.1 && Math.abs(x) < 0.9));
  const eyes = [-1, 1].map((k) => { const e = s.group(s.ball(0.082, 'white', { seg: 20 }), own(s.ball(0.047, 'brown', { at: [0, 0, 0.052], seg: 16 })), s.ball(0.024, 'black', { at: [0, 0, 0.083], seg: 10 })); e.k = k; g.add(e); return e; }), brows = [-1, 1].map((k) => { const b = s.capsule(0.022, 0.14, 'brown', { rot: [0, 0, Math.PI / 2 - k * 0.14] }); b.material = shell.material; b.k = k; g.add(b); return b; }), smile = s.tube([[-0.15, 0.05, -0.02], [-0.08, 0, 0.01], [0, -0.015, 0.02], [0.08, 0, 0.01], [0.15, 0.05, -0.02]], 0.02, 'red');
  g.add(skin, nose, shell, curls.mesh, smile, like(s.cyl(0.17, 0.3, 'skin', { at: [0, -0.58, 0] })), s.capsule(0.2, 0.62, shirt, { rot: [0, 0, Math.PI / 2], at: [0, -0.82, 0] })); const dark = s.tone('skin').lerp(s.tone('darkwood'), 0.55), light = s.tone('skin').lerp(s.tone('white'), 0.35), blond = s.tone('gold').lerp(s.tone('yellow'), 0.35), black = s.tone('darkwood').lerp(s.tone('black'), 0.55);
  g.set = (f) => {
    skin.scale.set(0.84 + 0.09 * f.wide, 1.04 - 0.03 * f.wide, 0.88); skin.material.color.copy(light).lerp(dark, clamp(0.5 + 0.5 * f.skin, 0, 1)); shell.scale.set(0.86 + 0.09 * f.wide, 1.04, 0.92); shell.position.set(0, 0.03, -0.035); shell.rotation.x = -0.28; shell.material.color.copy(blond).lerp(black, clamp(0.5 + 0.55 * f.hair, 0, 1));
    nose.scale.set(0.75 + 0.35 * f.noseW, 1 + 0.45 * f.noseL, 1.0 + 0.2 * f.noseL); nose.position.set(0, -0.06 - 0.03 * f.noseL, 0.45); smile.scale.x = 1 + 0.4 * f.mouth; smile.position.set(0, -0.26, 0.395); ears.forEach((e) => { e.scale.set(0.45, 1 + 0.45 * f.ears, 0.7 + 0.3 * f.ears); e.position.set(e.k * (0.43 + 0.045 * f.wide + 0.025 * f.ears), -0.02, 0); }); eyes.forEach((e) => { e.position.set(e.k * 0.165, 0.08, 0.375); e.children[1].material.color.copy(s.tone('water')).lerp(s.tone('brown'), clamp(0.5 + 1.1 * f.eyes, 0, 1)); }); brows.forEach((b) => { b.position.set(b.k * 0.165, 0.215, 0.42); b.scale.set(1 + 0.6 * f.brow, 1, 1); });
    const c = clamp(0.5 + 0.5 * f.curl, 0, 1); curls.mesh.visible = c > 0.12 || long; spots.forEach(([x, y, z], i) => { const k = 0.5 + 0.03 * c; curls.at(i, x * k * (0.9 + 0.09 * f.wide), y * k * 1.06 + 0.05, z * k * 0.95 - 0.05, 0.75 + 0.75 * c).tint(i, shell.material.color); }); for (let i = spots.length; i < 90; i++) curls.hide(i); curls.done();
  };
  return g;
}

function family(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(19), N = 23, SEG = 5, B = 0.86;
  // Every chromosome half carries a small push for each feature. A face is the sum of all 46.
  const strand = (lean) => Array.from({ length: N }, () => Array.from({ length: SEG }, () => KEYS.map((k, i) => lean[i] / (N * SEG * 2) * 1.0 + rand.gauss() * 0.036))), mum = [strand([-0.4, -0.5, -0.4, 0.2, 0.5, -0.5, 0.75, 0.35, 0.8, 0.8]), strand([-0.5, -0.4, -0.6, -0.4, 0.7, -0.6, 0.6, 0.3, 0.6, 0.5])], dad = [strand([0.7, 0.6, 0.8, 0.6, -0.5, 0.7, -0.5, -0.5, -0.8, -0.3]), strand([0.5, 0.5, 0.5, 0.9, -0.5, 0.6, -0.4, -0.4, -0.7, -0.6])];
  const sum = (pair) => Object.fromEntries(KEYS.map((k, i) => { let v = 0; for (const h of pair) for (const c of h) for (const g of c) v += g[i]; return [k, clamp(v, -1.15, 1.15)]; }));
  // An egg or a sperm: for every pair pick one partner, and switch over once somewhere along it.
  const deal = (r) => Array.from({ length: N }, () => { const a = r.int(0, 1), cut = r.int(1, SEG + 1); return Array.from({ length: SEG }, (_, k) => (k < cut ? a : 1 - a)); }), join = (par, pick) => pick.map((c, i) => c.map((h, k) => par[h][i][k]));
  const Mum = face(s, { long: true, shirt: 'red' }), Dad = face(s, { shirt: 'blue' }), kids = ['yellow', 'green', 'orange'].map((c) => face(s, { shirt: c })); Mum.position.set(-2.55, 2.7, 0); Dad.position.set(2.55, 2.7, 0); root.add(Mum, Dad, ...kids); Mum.set(sum(mum)); Dad.set(sum(dad));
  const bars = s.many(new s.THREE.CylinderGeometry(0.026, 0.026, 0.1, 10), 5 * N * 2 * SEG, 'white', { rough: 0.6, cast: false }); root.add(bars.mesh); const tone = [[s.tone('red'), s.tone('yellow').lerp(s.tone('orange'), 0.45)], [s.tone('blue'), s.tone('teal').lerp(s.tone('white'), 0.45)]]; const still = new s.THREE.Quaternion(), tall = Array.from({ length: N }, (_, i) => 1.15 - i * 0.03);
  const plot = (slot, x0, y0, wide, left, right) => { for (let i = 0; i < N; i++) for (const h of [0, 1]) for (let k = 0; k < SEG; k++) { const q = slot * N * 2 * SEG + (i * 2 + h) * SEG + k, len = tall[i], row = i < 12 ? 0 : 1, col = row ? i - 12 : i, step = wide / 12; bars.turn(q, x0 + (col - (row ? 5 : 5.5)) * step + (h ? 0.032 : -0.032) * (wide / 1.7), y0 - row * 0.68 + (SEG / 2 - k - 0.5) * 0.1 * len, 0.1, [1, len, 1], still).tint(q, (h ? right : left)[i][k]); } }, empty = (slot) => { for (let q = slot * N * 2 * SEG; q < (slot + 1) * N * 2 * SEG; q++) bars.hide(q); }, all = (c) => Array.from({ length: N }, () => Array(SEG).fill(c));
  plot(0, -2.55, B + 0.35, 1.75, all(tone[0][0]), all(tone[0][1])); plot(1, 2.55, B + 0.35, 1.75, all(tone[1][0]), all(tone[1][1])); let grow = 1, n = 1, share = '';
  function draw() {
    n = p.kids === 'one' ? 1 : p.kids === 'three' ? 3 : 2; const list = kids.map((_, i) => { const r = s.rng(100 + p.child * 31 + (p.kids === 'three' ? i * 977 : 0)); return [deal(r), deal(r)]; }); grow = 0;
    kids.forEach((k, i) => { k.visible = i < n; if (i >= n) { empty(2 + i); return; } const [a, b] = list[i], f = sum([join(mum, a), join(dad, b)]); if (p.kids === 'twins' && i) { f.wide += 0.12; f.ears -= 0.08; } k.set(f); const x = n === 1 ? 0 : n === 2 ? (i ? 0.62 : -0.62) : (i - 1) * 1.12; k.position.set(x, n === 1 ? 2.62 : 2.55, 0.25); k.size = n === 1 ? 0.95 : 0.72; plot(2 + i, x, B + 0.35, n === 1 ? 1.75 : n === 2 ? 1.12 : 1.0, a.map((c) => c.map((h) => tone[0][h])), b.map((c) => c.map((h) => tone[1][h]))); }); bars.done(); const m = list[0][0].flat().filter((h) => !h).length / (N * SEG); share = `${fmt(m * 50, 0)} % from mother’s mother, ${fmt(50 - m * 50, 0)} % from mother’s father`;
  }
  draw(); s.label('mother', () => root.visible && [-2.55, 3.4, 0], { side: 'top', plain: true }); s.label('father', () => root.visible && [2.55, 3.4, 0], { side: 'top', plain: true });
  s.anchor('mum', () => root.visible && [-2.4, 2.65, 0.5]); s.anchor('dad', () => root.visible && [2.4, 2.65, 0.5]); s.anchor('pairs', () => root.visible && [-2.55 - 0.8, B + 0.62, 0.15]); s.anchor('kidFace', () => root.visible && [kids[0].position.x + 0.1, kids[0].position.y + 0.02, kids[0].position.z + 0.45]); s.anchor('egg', () => root.visible && [kids[0].position.x - (n === 1 ? 0.8 : 0.4), B + 0.55, 0.2]); s.anchor('sibling', () => root.visible && n === 3 && [1.2, 2.5, 0.7]); s.anchor('twin', () => root.visible && n === 2 && [0.7, 2.5, 0.7]);
  return {
    root, draw,
    update(dt, t) { grow = Math.min(1, grow + dt * 2.2); kids.forEach((k, i) => { k.scale.setScalar((k.size || 0.8) * (0.55 + 0.45 * ease(grow))); k.rotation.y = 0.12 * Math.sin(t * 0.5 + i * 2); }); Mum.rotation.y = 0.3 + 0.08 * Math.sin(t * 0.4); Dad.rotation.y = -0.3 + 0.08 * Math.sin(t * 0.45 + 1); },
    read() { s.read('a', '23 pairs of chromosomes each'); s.read('b', n === 2 ? 'Twins from one egg: the same draw' : 'One of each pair from the mother, one from the father'); s.read('c', n === 1 ? share : n === 2 ? 'Same genes, still two people' : 'Siblings share about half of their draw'); },
  };
}

// ---------- 3. inside an eye ----------

function eye(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(8), T = s.THREE, CX = 1.75, W = 2.7, TOP = 2.25, BOT = 0.95, D = 1.3;
  const ball = s.group(s.ball(1.25, 'white', { seg: 56, rough: 0.35 })), disc = s.mesh(new T.SphereGeometry(1.265, 72, 24, 0, Math.PI * 2, 0, 0.52), '#ffffff', { vertexColors: true, rough: 0.5 }), pupil = s.mesh(new T.SphereGeometry(1.28, 40, 10, 0, Math.PI * 2, 0, 0.19), 'black', { rough: 0.15 }), cap = s.mesh(new T.SphereGeometry(1.36, 48, 20, 0, Math.PI * 2, 0, 0.56), 'glass', { opacity: 0.16, rough: 0.05, cast: false }); ball.add(disc, pupil, cap); ball.position.set(-1.85, 1.55, 0); ball.rotation.set(1.15, 0, -0.28); root.add(ball);
  const cols = new Float32Array(disc.geometry.attributes.position.count * 3); disc.geometry.setAttribute('color', new T.BufferAttribute(cols, 3)); const blue = s.tone('water').lerp(s.tone('ice'), 0.25), green = s.tone('leaf').lerp(s.tone('gold'), 0.35), brown = s.tone('brown'), deep = s.tone('darkwood').lerp(s.tone('brown'), 0.35), C = new T.Color();
  const colour = (v) => (v < 0.25 ? C.copy(blue).lerp(green, ease(v / 0.25) * 0.75) : v < 0.55 ? C.copy(blue).lerp(green, 0.75).lerp(brown, ease((v - 0.25) / 0.3)) : C.copy(brown).lerp(deep, (v - 0.55) / 0.45)); let was = -1;
  const paint = (v) => { if (Math.abs(v - was) < 0.004) return; was = v; const P = disc.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), r = Math.hypot(P.getX(i), P.getZ(i)) / 0.63; colour(clamp(v + 0.05 * Math.sin(a * 23) + 0.16 * (0.62 - r) * (v < 0.8 ? 1 : 0.2), 0, 1)); C.multiplyScalar(0.92 + 0.12 * Math.sin(a * 41 + r * 5) - 0.35 * clamp((r - 0.88) / 0.12, 0, 1)); C.toArray(cols, i * 3); } disc.geometry.attributes.color.needsUpdate = true; };
  // A piece of the iris, enlarged: a loose front layer with threads and pigment, and a black layer at the back.
  root.add(s.box(W, 0.3, D, 'black', { r: 0.04, at: [CX, BOT - 0.15, 0] }), s.box(W, TOP - BOT, D, 'glass', { opacity: 0.16, cast: false, at: [CX, (TOP + BOT) / 2, 0] })); for (let i = 0; i < 26; i++) { const y = rand.range(BOT + 0.12, TOP - 0.1), z = rand.range(-0.55, 0.55), k = rand.range(-0.15, 0.15); root.add(s.tube([[CX - W / 2 + 0.03, y, z], [CX - 0.4, y + k, z + k], [CX + 0.4, y - k, z], [CX + W / 2 - 0.03, y + k * 0.5, z - k]], 0.014, 'white')); }
  const NG = 170, grains = s.many(new T.SphereGeometry(0.066, 14, 10).scale(1.3, 0.85, 0.85), NG, 'brown', { cast: false }), G = Array.from({ length: NG }, () => [CX + rand.range(-W / 2 + 0.12, W / 2 - 0.12), BOT + 0.1 + (TOP - BOT - 0.15) * Math.sqrt(rand()), rand.range(-0.55, 0.6)]); root.add(grains.mesh);
  const N = 90, light = s.many('ball', N, 'white', { r: 0.052, seg: 1, plain: true }), LAMPS = ['red', 'orange', 'yellow', 'green', 'blue', 'blue'].map((x) => s.tone(x)), L = Array.from({ length: N }, () => ({ s: 0, w: rand() * 3 })); root.add(light.mesh); const v = () => p.pigment / 100; let back = [CX, 2.8, 0.4];
  s.label('iris, a tiny piece', () => root.visible && [CX, BOT - 0.35, D / 2], { side: 'bottom', plain: true }); s.label('light', () => root.visible && [CX - 1.0, 3.65, 0], { side: 'top', plain: true });
  s.anchor('grain', () => root.visible && [G[3][0], G[3][1], 0.62]); s.anchor('blueBack', () => root.visible && back); s.anchor('wholeEye', () => root.visible && [-1.72, 2.02, 1.12]); s.anchor('dark', () => root.visible && [CX + 0.7, BOT - 0.12, D / 2]);
  return {
    root,
    update(dt, t) {
      paint(v()); const n = v() * NG; G.forEach(([x, y, z], i) => { if (i < n) grains.at(i, x, y, z, 1); else grains.hide(i); }); grains.done(); ball.rotation.z = -0.28 + 0.03 * Math.sin(t * 0.7);
      L.forEach((q, i) => {
        if (!q.s) { q.w -= dt; if (q.w > 0) { light.hide(i); return; } q.c = rand.int(0, 5); q.x = CX + rand.range(-W / 2 + 0.2, W / 2 - 0.2); q.y = 3.6; q.z = rand.range(-0.4, 0.5); q.d = [0, -1, 0]; q.s = 1; q.stop = rand() < clamp(v() * 1.25, 0, 0.97) ? lerp(TOP, BOT, rand() ** 1.6 * lerp(0.9, 0.35, v())) : null; q.turn = q.c > 3 && rand() < 0.55 ? lerp(TOP, BOT, rand.range(0.2, 0.9)) : null; light.tint(i, LAMPS[q.c]); }
        q.x += q.d[0] * dt * 1.7; q.y += q.d[1] * dt * 1.7; q.z += q.d[2] * dt * 1.7;
        if (q.s === 1) { if (q.stop !== null && q.y < q.stop) { if (q.c < 3 && rand() < 0.3) { q.s = 2; q.d = [rand.range(-0.4, 0.4), 0.9, rand.range(-0.1, 0.4)]; } else { q.s = 0; q.w = rand(); light.hide(i); return; } } else if (q.turn !== null && q.y < q.turn) { q.s = 2; q.d = [rand.range(-0.5, 0.5), 0.86, rand.range(-0.1, 0.4)]; } else if (q.y < BOT) { q.s = 0; q.w = rand(); light.hide(i); return; } }
        if (q.s === 2 && q.y > TOP + 0.25 && q.y < 3.3 && q.c > 3) back = [q.x, q.y, q.z]; if (q.y > 3.75) { q.s = 0; q.w = rand(); light.hide(i); return; } light.at(i, q.x, q.y, q.z, q.s === 2 ? 1.35 : 1);
      }); light.done();
    },
    read() { const x = v(); s.read('a', x < 0.15 ? 'Usually two quiet copies of the pigment switch' : 'At least one copy keeps pigment coming'); s.read('b', x < 0.15 ? 'Hardly any brown pigment' : x < 0.4 ? 'A little brown pigment' : 'Plenty of brown pigment'); s.read('c', x < 0.12 ? 'Blue eyes, without any blue pigment' : x < 0.35 ? 'Green or grey-green eyes' : x < 0.55 ? 'Hazel eyes' : x < 0.85 ? 'Brown eyes' : 'Dark brown eyes'); },
  };
}
