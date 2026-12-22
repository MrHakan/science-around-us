// The atomic nucleus: a crowd of unstable atoms, one nucleus that decays, carbon-14 on its way from the sky into
// a body, a mummy with the machine that counts its carbon-14, and the potassium-40 in a banana.
// N(t) = N₀ · ½^(t / T½): every atom gets its own random moment once, so the same picture comes back for the same time.
// Potassium: 0.0117 % is K-40, 31 Bq per gram; banana 0.42 g, body 140 g. One banana: 0.1 µSv.
import { fmt, clamp } from '../kit.js';
import { person, plane } from '../sim/props.js';

const TAU = Math.PI * 2, big = (n) => fmt(n, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','), HALF = 5730;
const ISO = {
  c14: { label: 'Carbon-14', p: 6, n: 8, to: 'Nitrogen-14', half: 5730, unit: 'years', kind: 'beta', T: '5,730 years' },
  k40: { label: 'Potassium-40', p: 19, n: 21, to: 'Calcium-40', half: 1.25, unit: 'billion years', kind: 'beta', T: '1.25 billion years' },
  i131: { label: 'Iodine-131', p: 53, n: 78, to: 'Xenon-131', half: 8, unit: 'days', kind: 'beta', T: '8 days' },
  u238: { label: 'Uranium-238', p: 92, n: 146, to: 'Thorium-234', half: 4.47, unit: 'billion years', kind: 'alpha', T: '4.47 billion years' },
};

export default {
  id: 'nuclear',
  label: 'A tray of unstable atoms, some of them already decayed, and a curve that shows how many are left',
  shadow: 8,
  views: {
    home: { from: [0.3, 5.7, 11], at: [0.05, 1, 0.1] },
    nucleus: { from: [1.2, 2.9, 7], at: [0.5, 2, 0] },
    air: { from: [0.8, 4.1, 11.6], at: [0, 2.9, 0] },
    sky: { from: [0.5, 5.2, 6.6], at: [-1, 4.7, 0] },
    field: { from: [0.6, 2.6, 7.8], at: [0.1, 1.4, 0] },
    mummy: { from: [0.3, 3.9, 11], at: [0.55, 1.75, 0] },
    linen: { from: [-1.6, 3.4, 7.4], at: [-2, 2.1, 0] },
    counter: { from: [2.9, 2.8, 7.6], at: [2.95, 1.75, 0] },
    banana: { from: [0.9, 3, 6.2], at: [0, 1.35, 0] },
    atoms: { from: [2.4, 3.3, 6.4], at: [0, 1.65, 0] },
    you: { from: [0.4, 2.8, 7.6], at: [0.1, 1.75, 0] },
    piles: { from: [0.6, 4, 9.6], at: [0.2, 0.9, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'crowd', options: [{ value: 'crowd', label: 'A crowd of atoms', view: 'home' }, { value: 'nucleus', label: 'One nucleus' }, { value: 'air', label: 'From the sky to you' }, { value: 'mummy', label: 'The mummy' }, { value: 'banana', label: 'The banana', view: 'banana' }] },
    iso: { label: 'Kind of atom', value: 'c14', options: Object.entries(ISO).map(([value, o]) => ({ value, label: o.label })), when: (p) => p.mode === 'crowd' || p.mode === 'nucleus' },
    passed: { label: 'Half-lives passed', min: 0, max: 6, step: 0.1, value: 0, digits: 1, when: (p) => p.mode === 'crowd' },
    count: { label: 'Atoms at the start', min: 25, max: 400, step: 25, value: 400, when: (p) => p.mode === 'crowd' },
    alive: { label: 'The person', value: 'yes', options: [{ value: 'yes', label: 'Alive' }, { value: 'no', label: 'Dead' }], when: (p) => p.mode === 'air' },
    age: { label: 'Years since death', min: 0, max: 60000, step: 100, value: 3300, format: big, when: (p) => p.mode === 'mummy' },
    look: { label: 'Look at', value: 'banana', options: [{ value: 'banana', label: 'The banana' }, { value: 'atoms', label: 'Its potassium' }, { value: 'you', label: 'Banana and you' }, { value: 'piles', label: 'Counted in bananas' }], when: (p) => p.mode === 'banana' },
  },
  actions: { wait: { label: 'Wait one half-life', primary: true }, again: 'Take fresh atoms', decay: 'Let one nucleus decay' },
  readouts: { a: 'Now', b: 'Numbers', c: 'Result' },
  notes: {
    curve: { title: 'What is left', text: 'Grey is the rule: half, then half of the half. Blue is what these atoms really did.' },
    core: { title: 'Nucleus', text: 'Protons are red, neutrons grey. The electrons far around it are not drawn.' },
    cosmic: { title: 'Air, high up', text: 'Blue pairs are nitrogen, the main part of the air. Neutrons are knocked loose up here by rays from space.' },
    magnet: { title: 'Magnet', text: 'It bends the path of every atom. The heavier the atom, the wider its curve.' },
    fruit: { title: 'Natural, not added', text: 'Every banana, and all other food with potassium, has a little of this radioactivity.' },
  },
  anchors: ['tray', 'halfway', 'changed', 'electron', 'strike', 'plant', 'body', 'linen', 'atomsbox', 'gold', 'rings', 'track', 'rare', 'yourbody', 'snack', 'pile1', 'pileday', 'pilexray', 'pileflight'],

  build(s) {
    const { p } = s, scenes = { crowd: crowd(s), nucleus: nucleus(s), air: air(s), mummy: mummyScene(s), banana: bananaScene(s) }; s.ground(0);
    const redo = (...ms) => () => { if (ms.includes(p.mode)) scenes[p.mode].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(true); }, iso() { if (p.mode === 'nucleus') scenes.nucleus.refresh(true); if (p.mode === 'crowd') scenes.crowd.refresh(); }, passed: redo('crowd'), count: redo('crowd'), alive() { if (p.mode === 'air') scenes.air.refresh(true); }, age: redo('mummy'), look: redo('banana') },
      act: { wait() { s.set('mode', 'crowd'); s.set('passed', Math.min(6, Math.round((p.passed + 1) * 10) / 10)); }, again() { s.set('mode', 'crowd'); s.set('passed', 0); scenes.crowd.fresh(); }, decay() { s.set('mode', 'nucleus'); scenes.nucleus.go(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- 1. a crowd of atoms and the curve ----------

function crowd(s) {
  const { p, THREE } = s, root = s.add(s.group()), TX = -1.95, BX = 1.35, BW = 3.3, BY = 0.55, BH = 2.3, BZ = -0.7, X = (h) => BX + (h / 6) * BW, YY = (q) => BY + q * BH; const M = s.many('ball', 400, 'gold', { r: 0.108 }); root.add(M.mesh, s.box(4.9, 0.14, 4.9, 'wood', { at: [TX, 0.07, 0.35], r: 0.04 }), s.box(BW + 0.9, BH + 0.95, 0.1, 'white', { at: [BX + BW / 2 - 0.05, BY + BH / 2 - 0.05, BZ - 0.09], r: 0.03 }), s.box(BW + 0.1, 0.03, 0.03, '#2b2b2b', { at: [BX + BW / 2, BY, BZ] }), s.box(0.03, BH + 0.1, 0.03, '#2b2b2b', { at: [BX, BY + BH / 2, BZ] }));
  for (let i = 1; i <= 6; i++) root.add(s.box(0.02, i <= 3 ? BH * 0.5 ** i : 0.08, 0.01, '#857e72', { at: [X(i), BY + (i <= 3 ? BH * 0.5 ** i : 0.08) / 2, BZ - 0.02] })); const rule = s.rope(40, '#857e72', { r: 0.02, cast: false }), real = s.rope(100, 'accent', { r: 0.028, cast: false }), dot = s.ball(0.085, 'hot'); root.add(rule.bodies.mesh, rule.joints.mesh, real.bodies.mesh, real.joints.mesh, dot); rule.set(Array.from({ length: 41 }, (_, i) => [X(i * 0.15), YY(0.5 ** (i * 0.15)), BZ - 0.01]));
  for (const i of [0, 1, 2, 3, 4, 5, 6]) s.label(String(i), () => root.visible && [X(i), BY - 0.06, BZ], { side: 'bottom', plain: true }); s.label('half-lives', () => root.visible && [X(4.6), BY - 0.28, BZ + 0.1], { side: 'bottom', plain: true }); for (const [q, name] of [[1, 'all'], [0.5, 'half']]) s.label(name, () => root.visible && [BX - 0.05, YY(q), BZ], { side: 'left', plain: true });
  let seed = 5, tau = [], T = 0, seen = 0; const gold = s.tone('gold'), blue = s.tone('blue'), deal = () => { const r = s.rng(seed); tau = Array.from({ length: 400 }, () => -Math.log2(Math.max(1e-6, r()))); }; deal(); const left = (h) => { let n = 0; for (let i = 0; i < p.count; i++) if (tau[i] > h) n++; return n; };
  s.anchor('curve', () => root.visible && [X(3.6), YY(0.62), BZ]); s.anchor('tray', () => root.visible && [TX + 0.6, 0.3, 2.4]); s.anchor('halfway', () => root.visible && dot);
  const draw = () => {
    const side = Math.ceil(Math.sqrt(p.count)), gap = Math.min(0.42, 4.5 / side); for (let i = 0; i < 400; i++) { if (i >= p.count) { M.hide(i); continue; } const x = TX + ((i % side) - (side - 1) / 2) * gap, z = 0.35 + (Math.floor(i / side) - (side - 1) / 2) * gap, d = T - tau[i]; if (d < 0) { M.at(i, x, 0.27, z, 1); M.tint(i, gold); } else { const pop = T === p.passed ? 0 : Math.max(0, 1 - d / 0.07); M.at(i, x, 0.2 + 0.5 * pop * (1 - pop) * 4 * 0.6, z, 0.5 + 0.5 * pop); M.tint(i, blue); } } M.done();
    const N = Math.max(2, Math.round(T * 16) + 1), pts = []; for (let i = 0; i < N; i++) { const h = (T * i) / (N - 1); pts.push([X(h), YY(left(h) / p.count), BZ + 0.03]); } real.show(T > 0.02); if (T > 0.02) real.set(pts); const n = left(T); dot.position.set(X(T), YY(n / p.count), BZ + 0.05);
    const o = ISO[p.iso], time = T * o.half; s.read('a', `${o.label}: ${o.unit === 'years' ? big(time) : fmt(time, 1)} ${o.unit} have passed`); s.read('b', `${n} of ${p.count} left (${fmt((100 * n) / p.count, 0)} %), the rule says ${fmt(100 * 0.5 ** T, 0)} %`); s.read('c', T < 0.05 ? 'Nobody can say which one goes first' : n === 0 ? 'All have decayed' : `${p.count - n} have turned into ${o.to.toLowerCase()}`);
  };
  return { root, fresh() { seed += 1; T = 0; deal(); draw(); }, refresh(first) { if (first) T = p.passed; draw(); }, update(dt) { if (Math.abs(p.passed - T) < 1e-4) return; const d = p.passed - T; T += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.42, Math.abs(d) * 0.8)); if ((seen += dt) > 0.03 || T === p.passed) { seen = 0; draw(); } } };
}

// ---------- 2. one nucleus ----------

function nucleus(s) {
  const { p, THREE } = s, root = s.add(s.group()), R0 = 0.24, SIZE = { c14: 0.4, k40: 0.3, i131: 0.22, u238: 0.185 }, CY = 2, C = new THREE.Vector3(-0.6, CY, 0), M = s.many('ball', 238, 'stone', { r: R0 }), red = s.tone('hot'), grey = s.tone('stone'); root.visible = false; const e = s.ball(0.11, 'accent'), nu = s.ball(0.05, 'faint'), trail = s.rope(24, 'accent', { r: 0.022, cast: false }), ring = s.ring(1.25, 0.1, 'ink'), halo = s.glow('gold', 2.6, { opacity: 0.6 }); root.add(M.mesh, e, nu, trail.bodies.mesh, trail.joints.mesh, ring, halo);
  const packs = {}, pack = (key) => {
    if (packs[key]) return packs[key]; const o = ISO[key], R = SIZE[key], A = o.p + o.n, r = s.rng(A), P = Array.from({ length: A }, () => new THREE.Vector3(r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)).multiplyScalar(R * Math.cbrt(A) * 1.1)), d = new THREE.Vector3(); for (let it = 0; it < (A > 100 ? 90 : 160); it++) { for (const q of P) q.multiplyScalar(0.975); for (let i = 0; i < A; i++) for (let j = i + 1; j < A; j++) { d.subVectors(P[i], P[j]); const l = d.length() || 1e-3; if (l < 1.86 * R) { d.multiplyScalar(((1.86 * R - l) / l) * 0.5); P[i].add(d); P[j].sub(d); } } }
    const kind = Array.from({ length: A }, (_, i) => i < o.p); for (let i = A - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kind[i], kind[j]] = [kind[j], kind[i]]; } const dir = new THREE.Vector3(0.62, 0.35, 0.7).normalize(), rank = P.map((q, i) => [q.dot(dir), i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]), pick = rank.find((i) => !kind[i]), four = []; let np = 0, nn = 0; for (const i of rank) { if (kind[i] && np < 2) { np++; four.push(i); } else if (!kind[i] && nn < 2) { nn++; four.push(i); } if (four.length === 4) break; }
    return (packs[key] = { P, kind, pick, four, r: Math.max(...P.map((q) => q.length())) + R });
  };
  let clock = -1, K = null, seen = 0; const out = new THREE.Vector3(1, 0.42, 0.25).normalize(), v = new THREE.Vector3(), start = new THREE.Vector3(), mid = new THREE.Vector3(); const name = s.label('', () => root.visible && K && [C.x, CY + K.r + 0.25, 0], { side: 'top' }), en = s.label('', () => root.visible && clock > 1.9 && (ISO[p.iso].kind === 'beta' ? [e.position.x, e.position.y + 0.14, e.position.z] : [mid.x, mid.y + 0.42, mid.z]), { side: 'top', plain: true });
  s.anchor('core', () => root.visible && K && [C.x - K.r * 0.7, CY - K.r * 0.45, K.r * 0.5]); s.anchor('changed', () => root.visible && clock > 1.6 && ring); s.anchor('electron', () => root.visible && clock > 1.6 && (ISO[p.iso].kind === 'beta' ? e : mid));
  const read = () => { const o = ISO[p.iso], done = clock > 1.6; name.set(done ? o.to : o.label); en.set(o.kind === 'beta' ? 'electron' : 'alpha particle'); s.read('a', done ? (o.kind === 'beta' ? `${o.to}: ${o.p + 1} protons, ${o.n - 1} neutrons` : `${o.to}: ${o.p - 2} protons, ${o.n - 2} neutrons`) : `${o.label}: ${o.p} protons, ${o.n} neutrons`); s.read('b', `Half-life: ${o.T}`); s.read('c', !done ? 'It may break now or much later' : o.kind === 'beta' ? 'A neutron became a proton, an electron flew off' : 'Two protons and two neutrons flew off together'); };
  return {
    root, go() { clock = 0; read(); }, refresh(first) { if (first) clock = -1; K = pack(p.iso); read(); },
    update(dt, t) {
      if (clock >= 0) clock += dt; const o = ISO[p.iso], done = clock > 1.6, u = done ? 1 - Math.exp(-(clock - 1.6) * 1.1) : 0, beta = o.kind === 'beta', shake = clock >= 0 && clock < 1.6 ? 0.025 + 0.03 * clock : 0.012, A = K.P.length; mid.set(0, 0, 0); for (let i = 0; i < 238; i++) { if (i >= A) { M.hide(i); continue; } const q = K.P[i]; v.copy(C).add(q); v.x += shake * Math.sin(t * 9 + i * 1.7); v.y += shake * Math.sin(t * 11 + i * 2.3); v.z += shake * Math.sin(t * 10 + i * 3.1); if (!beta && done && K.four.includes(i)) { v.addScaledVector(out, u * 1.7); mid.addScaledVector(v, 0.25); } M.at(i, v.x, v.y, v.z, SIZE[p.iso] / R0); M.tint(i, K.kind[i] || (beta && done && i === K.pick) ? red : grey); if (i === K.pick) start.copy(v); } M.done();
      e.visible = nu.visible = done && beta; ring.visible = done && beta; trail.show(done && (beta || u > 0.3)); halo.visible = done && clock < 3; if (done) { const from = beta ? start : v.copy(C).addScaledVector(out, K.r); if (beta) { e.position.copy(start).addScaledVector(out, u * 2.9); nu.position.copy(start).add(v.set(-0.3, 1, 0.3).multiplyScalar(u * 2.2)); ring.position.copy(start); ring.scale.setScalar(SIZE[p.iso]); ring.quaternion.copy(s.camera.quaternion); } const to = beta ? e.position : mid; if (u > (beta ? 0 : 0.3)) trail.set([[from.x, from.y, from.z], [to.x, to.y, to.z]]); halo.position.copy(beta ? start : C); halo.material.opacity = 0.6 * clamp((3 - clock) / 1.4, 0, 1); } if ((seen += dt) > 0.15) { seen = 0; read(); }
    },
  };
}

// ---------- a wrapped mummy, lying along x ----------

function mummy(s, L = 3) {
  const g = s.group(), k = L / 3.05, prof = [[0, 0], [0.15, 0.02], [0.19, 0.16], [0.15, 0.3], [0.2, 0.8], [0.27, 1.25], [0.31, 1.6], [0.38, 1.95], [0.39, 2.15], [0.24, 2.38], [0.15, 2.46], [0.2, 2.56], [0.25, 2.75], [0.19, 2.98], [0, 3.05]], at = (y) => { let i = 1; while (prof[i][1] < y && i < prof.length - 1) i++; const [a, b] = [prof[i - 1], prof[i]]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); }; const body = s.group(s.lathe(prof, 'bone', { rough: 0.95 })); for (let i = 0; i < 17; i++) { const y = 0.22 + i * 0.165; if (y > 2.38 && y < 2.55) continue; body.add(s.ring(at(y) * 1.01, 0.022, i % 2 ? 'sand' : 'stone', { at: [0, y, 0], rot: [Math.PI / 2 + (i % 2 ? 0.16 : -0.16), 0, 0], cast: false })); } body.scale.set(1, 1, 0.82); for (const m of [-1, 1]) body.add(s.capsule(0.075, 0.5, 'bone', { at: [m * 0.02, 1.75 + m * 0.07, 0.37], rot: [0, 0, m * 1.05] })); body.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); body.scale.multiplyScalar(k); g.add(body); return g;
}

// ---------- 3. carbon-14 on its way from the sky into a body ----------

function air(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), NM = 30, N2 = s.many('ball', NM * 2, 'blue', { r: 0.12, cast: false }), K = 6, gold = s.many('ball', K, 'gold', { r: 0.13, cast: false }), ox = s.many('ball', K * 2, 'red', { r: 0.12, cast: false }); root.visible = false; root.add(N2.mesh, gold.mesh, ox.mesh, s.cyl(4.7, 0.12, 'grass', { at: [0, 0.02, 0] })); const mol = Array.from({ length: NM }, (_, i) => ({ x: -3.9 + ((i * 2.39996) % 7.8), y: 4 + 2.1 * rand(), z: rand.range(-1.2, 0.8), a: rand() * TAU, b: rand() * 3 }));
  const stalks = s.group(); for (let i = 0; i < 16; i++) { const x = -2.9 + (i % 8) * 0.27 + rand.range(-0.05, 0.05), z = (i > 7 ? 0.35 : -0.2) + rand.range(-0.08, 0.08), h = 1.25 + rand.range(-0.12, 0.12); stalks.add(s.cyl(0.022, h, 'leaf', { at: [x, h / 2, z] }), s.capsule(0.06, 0.24, 'sun', { at: [x, h + 0.12, z] })); } root.add(stalks); const man = person(s, { h: 2.5, shirt: 'white', trousers: '#b9a06a' }); man.position.set(2, 0.08, 0); man.rotation.y = -0.5; const slab = s.box(3.1, 0.5, 1.1, 'sand', { at: [2, 0.3, 0], r: 0.04 }), dead = mummy(s, 2.7); dead.position.set(0.7, 0.86, 0); root.add(man, slab, dead);
  const neutron = s.ball(0.07, 'ink'), path = s.rope(4, 'ink', { r: 0.014, cast: false }), burst = s.glow('gold', 1.1, { opacity: 0.8 }), hitp = s.ball(0.06, 'hot'); root.add(neutron, path.bodies.mesh, path.joints.mesh, burst, hitp); const NB = 16, dots = s.many('ball', NB, 'gold', { r: 0.075, cast: false }); root.add(dots.mesh); const spot = Array.from({ length: NB }, (_, i) => ({ y: 0.35 + 1.95 * ((i + 0.5) / NB), x: (i % 2 ? 1 : -1) * (0.05 + 0.1 * rand()), die: -Math.log2(1 - (i * 7 % NB + 0.5) / NB) }));
  const sites = [[-2.5, 5.1, 0.7], [-0.4, 5.6, 0.7], [-3.1, 4.5, 0.8], [0.6, 4.9, 0.8], [-1.5, 4.7, 0.8], [-1.0, 5.3, 0.6]], ears = sites.map((_, i) => [-2.8 + ((i * 3) % 7) * 0.27, 1.1, 0.42]), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), newest = new THREE.Vector3(), leaf = new THREE.Vector3(...ears[2]); let clock = 0, since = 0, seen = 0; const PERIOD = 21;
  const label = s.label('', () => root.visible && (p.alive === 'yes' ? [2, 2.85, 0] : [2.1, 1.45, 0.2]), { side: 'top' }); s.anchor('cosmic', () => root.visible && [3.4, 5.4, 0]); s.anchor('strike', () => root.visible && newest); s.anchor('plant', () => root.visible && [-2.05, 1.2, 0.45]); s.anchor('body', () => root.visible && (p.alive === 'yes' ? [2.12, 0.85, 0.35] : [2.2, 1.05, 0.42]));
  const read = () => { const q = 0.5 ** (since / HALF); label.set(p.alive === 'yes' ? 'you, eating plants' : `${big(Math.round(since / 100) * 100)} years after death`); s.read('a', p.alive === 'yes' ? 'New carbon-14 arrives with every meal' : 'No meal, no new carbon-14'); s.read('b', `Share of carbon-14 in the body: ${fmt(100 * q, 0)} % of that in the air`); s.read('c', p.alive === 'yes' ? 'Arrival and decay balance' : 'It only gets less'); };
  return {
    root, refresh(first) { if (first) since = 0; const y = p.alive === 'yes'; man.visible = y; slab.visible = dead.visible = !y; read(); },
    update(dt, t) {
      clock += dt; const live = p.alive === 'yes'; if (!live) since = Math.min(2 * HALF, since + dt * 1100); mol.forEach((m, i) => { const ang = m.a + t * 0.4, dx = 0.1 * Math.cos(ang), dy = 0.1 * Math.sin(ang), x = ((m.x + 3.9 + t * 0.05) % 7.8) - 3.9, y = m.y + 0.06 * Math.sin(t + m.b); N2.at(i * 2, x + dx, y + dy, m.z - 0.3); N2.at(i * 2 + 1, x - dx, y - dy, m.z - 0.3); }); N2.done();
      let young = 9; for (let i = 0; i < K; i++) {
        const u = (clock / PERIOD + i / K + 0.14) % 1, S = sites[i], age = u * PERIOD; a.set(...S); b.set(...ears[i]); if (age < 0.7) { neutron.visible = true; path.show(true); const w = age / 0.7; neutron.position.set(S[0] + 0.5 * (1 - w), S[1] + 1.7 * (1 - w), S[2]); path.set([[S[0] + 0.5, S[1] + 1.7, S[2]], [neutron.position.x, neutron.position.y, neutron.position.z]]); } if (age < 0.7) { gold.at(i, S[0], S[1], S[2], 1); gold.tint(i, s.tone('blue')); ox.hide(i * 2); ox.hide(i * 2 + 1); young = 0.7; continue; } gold.tint(i, s.tone('gold')); if (age < young + 9 && age < 0.7 + PERIOD / K) { newest.copy(a); }
        if (u < 0.5) { const w = clamp((age - 2) / (0.5 * PERIOD - 2), 0, 1), k = w * w * (3 - 2 * w); v.lerpVectors(a, b, k); v.x += 0.35 * Math.sin(k * 9) * (1 - k); if (age < 0.7 + PERIOD / K) newest.copy(v); } else if (u < 0.64) { v.copy(b); v.y = 1.1 + 0.25 * ((u - 0.5) / 0.14); } else if (u < 0.8 && live) { const w = (u - 0.64) / 0.16; v.set(b.x + (1.85 - b.x) * w, 1.35 + 0.95 * w + 0.6 * Math.sin(w * Math.PI), 0.45); } else { gold.hide(i); ox.hide(i * 2); ox.hide(i * 2 + 1); continue; } gold.at(i, v.x, v.y, v.z, u < 0.5 ? 1 : 0.7); if (u < 0.5 && age > 3.6) { ox.at(i * 2, v.x - 0.19, v.y, v.z); ox.at(i * 2 + 1, v.x + 0.19, v.y, v.z); } else { ox.hide(i * 2); ox.hide(i * 2 + 1); }
      } const first = ((clock / PERIOD + 0.14) * K) % 1 * (PERIOD / K); neutron.visible = first < 0.7; path.show(first < 1.6); burst.visible = hitp.visible = first > 0.7 && first < 1.8; if (burst.visible) { let idx = 0; for (let i = 0; i < K; i++) if (((clock / PERIOD + i / K + 0.14) % 1) * PERIOD < PERIOD / K) idx = i; burst.position.set(...sites[idx]); burst.material.opacity = 0.8 * (1 - (first - 0.7) / 1.1); hitp.position.set(sites[idx][0] - (first - 0.7) * 0.9, sites[idx][1] - (first - 0.7) * 0.8, sites[idx][2]); } gold.done(); ox.done();
      spot.forEach((q, i) => { if (!live && since / HALF > q.die) { dots.hide(i); return; } if (live) dots.at(i, 2 + q.x, 0.1 + q.y, 0.34); else dots.at(i, 0.8 + (q.y - 0.3) * 1.2, 1.12 + q.x * 0.2, 0.34 + q.x * 0.4); }); dots.done(); if ((seen += dt) > 0.2) { seen = 0; read(); }
    },
  };
}

// ---------- 4. the mummy and the machine that counts ----------

function mummyScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), man = mummy(s, 3.1), GX = -2.15, GY = 2.95; root.visible = false; man.position.set(-3.7, 0.82, 0.1); root.add(man, s.box(3.9, 0.16, 1.7, 'gold', { at: [GX, 0.08, 0.1] }), s.box(3.9, 0.62, 0.12, 'gold', { at: [GX, 0.4, -0.72] }), s.box(3.9, 0.3, 0.12, 'gold', { at: [GX, 0.24, 0.92] }), ...[-1.95, 1.95].map((x) => s.box(0.12, 0.62, 1.7, 'gold', { at: [GX + x, 0.4, 0.1] })), ...[-1.4, -0.7, 0, 0.7, 1.4].map((x) => s.box(0.32, 0.18, 0.02, 'blue', { at: [GX + x, 0.24, 0.985] }))); const linen = s.box(0.3, 0.02, 0.24, 'red', { at: [-2, 1.22, 0.42], rot: [0.5, 0, 0.1] }); root.add(linen);
  const box = s.box(3.2, 1.7, 0.75, 'glass', { at: [GX, GY, 0], opacity: 0.16, cast: false }), old = s.many('ball', 100, 'gold', { r: 0.095, cast: false }); root.add(box, old.mesh, s.tube([[-2, 1.26, 0.45], [-2, 1.7, 0.4], [GX - 0.2, GY - 0.86, 0.3]], 0.012, 'ink')); const r = s.rng(7), order = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } const rank = []; order.forEach((o, i) => { rank[o] = i; }); const gold = s.tone('gold'), pale = s.tone('blue');
  // the counting machine: atoms shot along a tube, bent by a magnet, sorted into three lanes
  const SX = 0.75, SY = 0.95, MX = 2.35, lanes = [0.8, 1.15, 1.55], cols = ['ink', 'grey', 'gold'], nn = [26, 6, 9], start = [0, 0.4, 0.8]; const lane = (k, u) => { const R = lanes[k], l1 = MX - SX, l2 = (R * Math.PI) / 2, l3 = 3 - SY - R, x = u * (l1 + l2 + l3); if (x < l1) return [SX + x, SY, 0]; if (x < l1 + l2) { const f = (x - l1) / R; return [MX + R * Math.sin(f), SY + R * (1 - Math.cos(f)), 0]; } return [MX + R, SY + R + (x - l1 - l2), 0]; };
  root.add(s.box(0.7, 0.8, 0.8, 'steel', { at: [0.5, SY, 0], r: 0.05 }), s.cyl(0.13, 1.1, 'glass', { at: [1.55, SY, 0], rot: [0, 0, Math.PI / 2], opacity: 0.3, open: true, side: 'double', cast: false }), s.box(3.6, 0.12, 1, 'stone', { at: [2.1, 0.06, 0] }), s.box(0.3, 0.5, 0.5, 'stone', { at: [0.5, 0.3, 0] })); const fan = [[0.1, 0], [1.9, 0], [1.9, 1.5], [1.6, 1.85], [0.1, 0.6]], plate = s.extrude(fan.map(([x, y]) => [x, y]), 0.14, 'blue', { at: [MX - 0.1, SY - 0.3, -0.42] }); root.add(plate, s.box(0.3, 0.7, 0.3, 'stone', { at: [MX + 0.8, 0.4, -0.36] })); const cups = lanes.map((R, k) => s.cyl(0.125, 0.26, cols[k] === 'gold' ? 'gold' : 'steel', { at: [MX + R, 3.1, 0], open: true, side: 'double' })); root.add(...cups); const beam = nn.map((n, k) => { const m = s.many('ball', n, cols[k], { r: k === 2 ? 0.1 : 0.055, cast: false }); root.add(m.mesh); return m; });
  const wood = s.group(s.cyl(0.62, 0.16, 'wood', { rot: [Math.PI / 2, 0, 0] }), s.ring(0.62, 0.045, 'darkwood', { at: [0, 0, 0.02] }), ...[0.08, 0.15, 0.2, 0.28, 0.33, 0.41, 0.46, 0.53].map((q) => s.ring(q, 0.011, 'darkwood', { at: [0, 0, 0.085], cast: false }))); wood.position.set(5, 0.68, 0.3); wood.rotation.x = -0.12; root.add(wood);
  s.label('carbon-14 left', () => root.visible && [GX, GY + 0.87, 0], { side: 'top' }); s.label('tree rings', () => root.visible && [5, 1.36, 0.3], { side: 'top', plain: true }); ['12', '14'].forEach((x, k) => s.label(x, () => root.visible && [MX + lanes[k * 2], 3.25, 0], { side: 'top', plain: true })); s.anchor('linen', () => root.visible && linen); s.anchor('atomsbox', () => root.visible && [GX + 0.9, GY + 0.3, 0.35]); s.anchor('gold', () => root.visible && [MX + lanes[2], 2.5, 0.08]); s.anchor('magnet', () => root.visible && [MX + 0.45, SY - 0.12, -0.2]); s.anchor('rings', () => root.visible && [5.25, 0.95, 0.4]); let flow = 0;
  const share = () => 0.5 ** (p.age / HALF);
  return {
    root,
    refresh() { const q = share(), n = Math.round(q * 100); for (let i = 0; i < 100; i++) { const x = GX + ((i % 10) - 4.5) * 0.3, y = GY + ((Math.floor(i / 10) % 5) - 2) * 0.31, z = i < 50 ? -0.18 : 0.18, on = rank[i] < n; old.at(i, x, y, z, on ? 1 : 0.3); old.tint(i, on ? gold : pale); } old.done(); s.read('a', `Dead for ${big(p.age)} years`); s.read('b', `${q > 0.095 ? fmt(100 * q, 0) : fmt(100 * q, 1)} % of the carbon-14 is left`); s.read('c', p.age < 300 ? 'Hardly any change yet: hard to date' : p.age <= 50000 ? 'Enough left to measure the age' : 'Too little left: this method ends here'); },
    update(dt) { flow += dt * 0.16; const q = share(); beam.forEach((m, k) => { for (let i = 0; i < nn[k]; i++) { const w = flow + i / nn[k] + start[k] * 0.1, u = w % 1, cyc = Math.floor(w), h = Math.abs(Math.sin((cyc * 7.13 + i * 3.77 + 1.1) * 43.7)) % 1; if (k === 2 && h > q) { m.hide(i); continue; } const [x, y, z] = lane(k, u); m.at(i, x, y, z); } m.done(); }); },
  };
}

// ---------- 5. the banana ----------

/** A banana: a bent tube that gets thin at both ends. */
function bananaShape(THREE, L, tube, round) {
  const pts = Array.from({ length: 9 }, (_, i) => { const a = -1.05 + (2.1 * i) / 8; return new THREE.Vector3(L * 0.56 * Math.sin(a), -L * 0.56 * (Math.cos(a) - 0.75), 0); }), c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, tube, L * 0.115, round), P = g.attributes.position, N = round + 1, o = new THREE.Vector3(); for (let i = 0; i <= tube; i++) { const t = i / tube, f = t < 0.12 ? 0.26 + 0.06 * (t / 0.12) + 0.55 * Math.max(0, (t - 0.06) / 0.06) ** 2 : t > 0.85 ? Math.max(0.16, Math.sqrt(Math.max(0, 1 - ((t - 0.85) / 0.152) ** 2))) : 0.87 + 0.13 * Math.sin((Math.PI * (t - 0.12)) / 0.73); c.getPointAt(t, o); for (let j = 0; j < N; j++) { const k = i * N + j; P.setXYZ(k, o.x + (P.getX(k) - o.x) * f, o.y + (P.getY(k) - o.y) * f, o.z + (P.getZ(k) - o.z) * f); } } g.computeVertexNormals(); return { g, c };
}

function bananaScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), G = { banana: s.group(), atoms: s.group(), you: s.group(), piles: s.group() }, rand = s.rng(21); root.visible = false; root.add(...Object.values(G)); const is = (k) => root.visible && p.look === k;
  // the fruit with its last few decays
  const L = 4.4, { g, c } = bananaShape(THREE, L, 60, 7), fruit = s.group(s.mesh(g, 'yellow', { rough: 0.55 })), end = [c.getPointAt(0), c.getPointAt(1)]; fruit.add(s.cyl(0.12, 0.16, 'brown', { at: end[0].toArray(), rot: [0, 0, -1.05 + Math.PI / 2] }), s.ball(0.09, 'brown', { at: end[1].toArray() })); fruit.rotation.x = -0.25; fruit.position.y = 1.35; G.banana.add(fruit, s.box(6.4, 0.14, 3, 'wood', { at: [0, 0.07, 0], r: 0.04 }), s.cyl(1.7, 0.1, 'white', { at: [0, 0.2, 0], top: 1.9 })); const NT = 6, tracks = Array.from({ length: NT }, () => { const q = s.rope(2, 'accent', { r: 0.02, cast: false }); G.banana.add(q.bodies.mesh, q.joints.mesh); return q; }), seedsAt = s.many('ball', NT, 'gold', { r: 0.09, cast: false }), els = s.many('ball', NT, 'accent', { r: 0.07, cast: false }), ev = Array.from({ length: NT }, () => ({ from: new THREE.Vector3(), dir: new THREE.Vector3(), age: 99 })); G.banana.add(seedsAt.mesh, els.mesh); let next = 0, wait = 0; const newest = new THREE.Vector3(0, 1.6, 0.5);
  const spawn = (e) => { const t = 0.2 + 0.6 * rand(), a = rand.range(0.15, 2.2); c.getPointAt(t, e.from); e.from.y += 1.35 + 0.42 * Math.sin(a); e.from.z = 0.42 * Math.max(0.35, Math.cos(a - 0.6)); e.dir.set(rand.range(-0.6, 0.6), 0.55 + 0.5 * rand(), rand.range(0.1, 0.8)).normalize(); e.age = 0; };
  // 19 × 18 × 25 = 8,550 potassium atoms, one of them potassium-40; only the outside is drawn
  const NX = 25, NY = 18, NZ = 19, D = 0.15, shell = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) if (i === 0 || j === 0 || k === 0 || i === NX - 1 || j === NY - 1 || k === NZ - 1) shell.push([i, j, k]); const lump = s.many(new THREE.IcosahedronGeometry(0.074, 1), shell.length, 'violet', { cast: false }); const rare = new THREE.Vector3(); shell.forEach(([i, j, k], n) => { const x = (i - (NX - 1) / 2) * D, y = 0.35 + j * D, z = (k - (NZ - 1) / 2) * D, one = i === 16 && j === 11 && k === NZ - 1; if (one) { rare.set(x, y, z + 0.06); lump.hide(n); } else lump.at(n, x, y, z); }); lump.done(); const spark = s.glow('gold', 1, { opacity: 0.6 }); spark.position.copy(rare); G.atoms.add(lump.mesh, s.box(NX * D - 0.12, NY * D - 0.12, NZ * D - 0.12, '#4a2f73', { at: [0, 0.35 + ((NY - 1) / 2) * D, 0], cast: false }), s.box(4.6, 0.2, 3.6, 'wood', { at: [0, 0.12, 0], r: 0.04 }), s.ball(0.12, 'gold', { at: rare.toArray(), glow: 0.4 }), spark);
  // you and a banana, drawn to scale: each dot stands for about 100 decays
  const you = person(s, { h: 3.2 }); you.position.set(-1.1, 0, 0); const small = s.mesh(bananaShape(THREE, 0.36, 30, 7).g, 'yellow'); small.position.set(1.75, 1.16, 0.1); G.you.add(you, small, s.cyl(0.55, 0.08, 'wood', { at: [1.75, 1, 0] }), s.cyl(0.07, 0.98, 'wood', { at: [1.75, 0.49, 0] })); const ND = 80, fly = s.many('ball', ND, 'accent', { r: 0.045, cast: false }), F = Array.from({ length: ND }, (_, i) => ({ y: 0.3 + 2.75 * ((i * 0.618) % 1), a: rand() * TAU, u: rand() })); G.you.add(fly.mesh);
  // piles of bananas
  const P = [['one banana', 1, -3.9, 'pile1'], ['one normal day', 71, -2.35, 'pileday'], ['chest X-ray', 140, -0.25, 'pilexray'], ['flight over the Atlantic', 800, 3, 'pileflight']], heap = s.many(bananaShape(THREE, 0.42, 9, 5).g, 1012, 'yellow'), tops = {}; let n = 0; const qt = new THREE.Quaternion(), eu = new THREE.Euler(); for (const [, count, x0, key] of P) { let R = 0.12, S = []; while (S.length < count) { R += 0.03; S = []; const Hh = R * 0.95; for (let k = 0; k * 0.115 < Hh; k++) for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { const x = (i + (j % 2) / 2) * 0.27 + (k % 2) * 0.1, z = j * 0.17 + (k % 2) * 0.06, q = Math.hypot(x, z) / R + (k * 0.115) / Hh; if (q <= 1) S.push([q, x, k * 0.115, z]); } } S.sort((a, b) => a[0] - b[0]); let top = 0; for (const [, x, y, z] of S.slice(0, count)) { qt.setFromEuler(eu.set(rand.range(-1.7, -1.2), rand.range(-0.5, 0.5) + (rand() < 0.5 ? Math.PI : 0), rand.range(-0.9, 0.9), 'YXZ')); heap.turn(n, x0 + x, 0.07 + y, z, [1, 1, 1], qt); heap.tint(n++, new THREE.Color().copy(s.tone('yellow')).multiplyScalar(rand.range(0.82, 1.05))); top = Math.max(top, y); } tops[key] = [x0, top + 0.2, 0]; } heap.done(); const jet = plane(s, { l: 1.7 }); jet.position.set(3.1, 2.75, -0.4); jet.rotation.z = 0.12; const film = s.group(s.box(0.9, 1.1, 0.03, 'steel', { at: [0, 0, -0.02] }), s.box(0.8, 1, 0.04, 'black', {}), s.box(0.05, 0.75, 0.02, 'white', { at: [0, 0, 0.03] }), ...[0, 1, 2, 3].flatMap((i) => [-1, 1].map((m) => s.ring(0.17 + 0.015 * i, 0.014, 'white', { arc: 2.6, at: [m * 0.16, 0.24 - i * 0.16, 0.03], rot: [0, 0, m > 0 ? -1.3 : 1.85] })))); film.position.set(-0.25, 1.75, -0.5); G.piles.add(heap.mesh, jet, film); P.forEach(([name, , x], i) => s.label(name, () => is('piles') && [x, 0.02, [0.35, 0.95, 1.1, 1.7][i]], { side: 'bottom', plain: true })); P.forEach(([, , , key]) => s.anchor(key, () => is('piles') && (key === 'pileflight' ? [2.15, 0.62, 0.75] : [tops[key][0], tops[key][1] - 0.08, 0.1])));
  s.label('13 a second', () => is('you') && [1.75, 0.02, 0.7], { side: 'bottom' }); s.label('about 8,000 a second', () => is('you') && [-1.1, 0.02, 0.7], { side: 'bottom' }); s.anchor('fruit', () => root.visible && { banana: [-1.3, 1.9, 0.4], atoms: [-1.2, 2.4, 1.45], you: [1.6, 1.3, 0.2], piles: [-3.9, 0.3, 0.1] }[p.look]); s.anchor('track', () => is('banana') && newest); s.anchor('rare', () => is('atoms') && rare); s.anchor('yourbody', () => is('you') && [-0.95, 2.05, 0.3]); s.anchor('snack', () => is('you') && [1.85, 1.25, 0.2]);
  return {
    root,
    refresh(first) { for (const [k, m] of Object.entries(G)) m.visible = k === p.look; if (first) { ev.forEach((e, i) => { spawn(e); e.age = 0.6 + i * 0.75; }); next = NT - 1; wait = 0.7; } const T = { banana: ['A banana of 120 grams without its skin', '0.42 g of potassium: 13 decays a second', 'Shown ten times slower'], atoms: ['8,550 potassium atoms', 'One of them is potassium-40', 'The other 8,549 never decay'], you: ['You hold about 140 g of potassium', 'Your body: 8,000 decays a second', 'As many as 600 bananas'], piles: ['One banana: 0.1 microsievert', 'Day 7, X-ray 14, flight 80 microsieverts', 'To fall ill: about ten million bananas at once'] }[p.look]; ['a', 'b', 'c'].forEach((k, i) => s.read(k, T[i])); },
    update(dt, t) {
      if (p.look === 'banana') { wait -= dt; if (wait < 0) { wait += 0.77; spawn(ev[next]); next = (next + NT - 1) % NT; } let y0 = 99; ev.forEach((e, i) => { e.age += dt; if (e.age < y0) { y0 = e.age; } const u = 1 - Math.exp(-e.age * 3), fade = clamp((4.6 - e.age) / 0.8, 0, 1), k = 1.25 * u; seedsAt.at(i, e.from.x, e.from.y, e.from.z, (1 + 0.8 * Math.max(0, 1 - e.age * 2)) * fade); els.at(i, e.from.x + e.dir.x * k, e.from.y + e.dir.y * k, e.from.z + e.dir.z * k, fade); tracks[i].show(fade > 0.02); if (fade > 0.02) tracks[i].set([e.from.toArray(), [e.from.x + e.dir.x * k, e.from.y + e.dir.y * k, e.from.z + e.dir.z * k]], 0.02 * fade); }); const m = ev.reduce((a, b) => (b.age > 0.9 && b.age < a.age ? b : a), { age: 99, from: newest, dir: new THREE.Vector3() }); if (m.age < 90) newest.lerpVectors(newest, m.from, 1); seedsAt.done(); els.done(); }
      if (p.look === 'atoms') spark.material.opacity = 0.45 + 0.2 * Math.sin(t * 2.5); if (p.look === 'you') { F.forEach((f, i) => { const u = (f.u + t * 0.35) % 1, r = 0.12 + 1.15 * u, w = Math.min(1, u * 6) * (1 - u); fly.at(i, -1.1 + r * Math.cos(f.a), f.y + 0.25 * u, r * Math.sin(f.a) * 0.8, w * 1.3 + 0.001); }); fly.done(); }
    },
  };
}
