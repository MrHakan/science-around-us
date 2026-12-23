// Why things run one way. Four scenes that use nothing but chance: packets of energy hopping from
// ball to ball, gas in a divided box, stirring an egg (and stirring it back), and egg protein on heating.
import { fmt, clamp, TAU, plot, label } from '../kit.js';
import { table } from '../sim/props.js';

const odds = (n) => (n <= 30 ? fmt(2 ** n) : `10${[...String(Math.round(n * Math.log10(2)))].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`);

export default {
  id: 'entropy',
  label: 'A glass mug full of red, energy-rich balls standing in a room of pale balls; packets of energy hop out at random',
  shadow: 6,
  views: {
    home: { from: [3.2, 3.7, 11.2], at: [0, 1.95, 0] },
    coffee: { from: [3.2, 3.7, 11.2], at: [0, 1.95, 0] },
    mug: { from: [1.8, 3, 6.2], at: [0, 1.4, 0] },
    box: { from: [2.2, 3.8, 10.2], at: [0, 1.7, 0] },
    egg: { from: [0.6, 7.6, 7.2], at: [0, 0.65, 0.1] },
    protein: { from: [1.4, 2.8, 8.5], at: [0, 1.85, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'coffee', options: [{ value: 'coffee', label: 'Hot coffee' }, { value: 'box', label: 'Gas in a box' }, { value: 'egg', label: 'Stirring an egg' }, { value: 'protein', label: 'Boiling an egg' }] },
    pace: { label: 'Hops per second', min: 0, max: 8, step: 0.1, value: 0.8, digits: 1, when: (p) => p.mode === 'coffee' },
    trail: { label: 'Follow one packet', value: true, when: (p) => p.mode === 'coffee' },
    n: { label: 'Number of particles', min: 2, max: 200, step: 1, value: 60, when: (p) => p.mode === 'box' },
    wall: { label: 'Wall in the middle', value: false, when: (p) => p.mode === 'box' },
    jiggle: { label: 'Random jiggling', value: true, when: (p) => p.mode === 'egg' },
    temp: { label: 'Temperature', min: 20, max: 100, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'protein' },
  },
  actions: { again: 'Start again', stir: 'Stir', back: 'Stir backwards' },
  readouts: { a: 'Now', b: { coffee: 'Packets', box: 'All back left', egg: 'Mixed', protein: 'Chains' }, c: { coffee: 'Each hop', box: 'The odds', egg: 'Jiggling', protein: 'Links' }, d: 'In short' },
  notes: {
    mug: { title: 'Hot coffee', text: 'Each red ball holds several packets of energy. Pale balls hold none to spare.' },
    room: { title: 'The air in the room', text: 'A packet that has left the mug has many more places to go out here.' },
    left: { title: 'The left half', text: 'Every particle flies about on its own. None of them knows where the others are.' },
    yolk: { title: 'Yolk and white', text: 'The whisk pulls the yolk into long, thin strips and folds them, again and again.' },
    chain: { title: 'Protein', text: 'Egg white is water with folded chains like these. They are far smaller than anything you can see.' },
  },
  anchors: ['hop', 'rim', 'middle', 'right', 'whisk', 'tangle', 'strip'],
  chart: { height: 130, label: 'Chart for the scene: temperatures, share on the left, how well mixed, or folded chains' },

  build(s) {
    const { p } = s;
    s.ground(-0.16);
    const scenes = { coffee: coffee(s), box: gasBox(s), egg: egg(s), protein: protein(s) };
    const need = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, n() { if (p.mode === 'box') scenes.box.start(); } },
      act: { again() { scenes[p.mode].start(); }, stir() { need('egg'); scenes.egg.stir(1); }, back() { need('egg'); scenes.egg.stir(-1); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Joins all parts of a group that never move against each other into one mesh per material. */
function weld({ THREE }, g) {
  const sets = new Map(), own = new THREE.Matrix4(); g.updateMatrixWorld(true); own.copy(g.matrixWorld).invert();
  g.traverse((m) => {
    if (!m.isMesh) return;
    const key = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(), at = own.clone().multiply(m.matrixWorld), q = m.geometry.clone().applyMatrix4(at); q.deleteAttribute('uv');
    if (!q.index) q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i));
    if (at.determinant() < 0) { const a = q.index.array; for (let k = 0; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]]; }
    if (!sets.has(key)) sets.set(key, [m, []]); sets.get(key)[1].push(q);
  });
  g.clear(); for (const [m, list] of sets.values()) { const one = new THREE.Mesh(list.length > 1 ? THREE.mergeGeometries(list) : list[0], m.material); one.castShadow = m.castShadow; one.receiveShadow = m.receiveShadow; one.renderOrder = m.renderOrder; g.add(one); }
  return g;
}
/** A smooth turned profile through a few points [radius, y]. */
const smooth = ({ THREE }, pts, n = 6) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints((pts.length - 1) * n).map((v) => [Math.max(0, v.x), v.y]);
// ---------- 1. packets of energy ----------

// Balls sit on a grid of 15 × 9 × 7 places. Extra energy comes in equal packets, and each packet jumps to a
// random neighbour, on average `pace` times a second. A jump out of the mug is exactly as likely as the same jump back.
function coffee(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(6), NX = 15, NY = 9, NZ = 7, D = 0.5, K = NX * NY * NZ, N0 = 5;
  const id = (x, y, z) => x + NX * (y + NY * z), pos = [], mug = new Uint8Array(K);
  for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = id(x, y, z); if (Math.hypot(x - 7, z - 3) < 2.4 && y < 5) mug[i] = 1; const j = mug[i] ? 0.03 : 0.12; pos[i] = [(x - 7) * D + rand.range(-j, j), 0.44 + y * D * 0.93 + rand.range(-j, j) * 0.7, (z - 3) * D + rand.range(-j, j)]; }
  const wet = pos.map((_, i) => i).filter((i) => mug[i]), dry = pos.map((_, i) => i).filter((i) => !mug[i]);
  root.add(table(s, { w: 8.8, d: 4.6, h: 0.26, y: 0.12 }));
  const R = 1.36, H = 2.62, cup = s.lathe(smooth(s, [[0, 0.13], [1.05, 0.13], [1.24, 0.17], [1.33, 0.3], [R, 0.6], [R, 2.3], [R + 0.01, H - 0.02], [R - 0.02, H + 0.02], [R - 0.06, H - 0.01], [R - 0.08, 2.3], [R - 0.08, 0.6], [1.22, 0.32], [1.0, 0.26], [0, 0.25]]), 'glass', { opacity: 0.26, rough: 0.08, cast: false, seg: 90 });
  const ear = s.loft([{ at: [R - 0.04, 2.2, 0], r: [0.09, 0.17] }, { at: [R + 0.35, 2.24, 0], r: [0.075, 0.12] }, { at: [R + 0.66, 1.95, 0], r: [0.075, 0.12] }, { at: [R + 0.7, 1.4, 0], r: [0.075, 0.12] }, { at: [R + 0.5, 0.9, 0], r: [0.075, 0.12] }, { at: [R - 0.04, 0.66, 0], r: [0.09, 0.17] }], 'glass', { opacity: 0.4, rough: 0.08, cast: false, steps: 12 }); root.add(cup, ear, s.ring(R - 0.025, 0.035, 'glass', { at: [0, H, 0], rot: [Math.PI / 2, 0, 0], opacity: 0.7, cast: false }));
  const balls = s.many('ball', K, 'white', { r: 0.12, cast: false }); root.add(balls.mesh); const wob = pos.map(() => rand() * 40);
  const M = wet.length * N0, at = new Int32Array(M), full = new Int32Array(K), path = [], rope = s.rope(26, 'ink', { r: 0.028 }); root.add(rope.bodies.mesh, rope.joints.mesh);
  const cols = ['bone', 'yellow', 'orange', 'hot'].map((c) => s.tone(c)), step = [1, -1, NX, -NX, NX * NY, -NX * NY];
  let inn = M, out = 0, back = 0, acc = 0, clock = 0, time = 0, hist = [], spot = [0, 1, 0];
  s.label('coffee', () => root.visible && [-1.3, 2.1, 0.9], { side: 'left', tone: 'hot' }); s.label('room', () => root.visible && [-3.1, 4.55, 0.9], { side: 'top', plain: true });
  s.anchor('mug', () => root.visible && [0.55, 1.35, 1.2]); s.anchor('room', () => root.visible && [2.5, 3.3, 1.5]); s.anchor('hop', () => root.visible && spot); s.anchor('rim', () => root.visible && [-0.7, 2.62, 1.05]);
  const T = () => [20 + (60 * (inn / wet.length)) / N0, 20 + (60 * ((M - inn) / dry.length)) / N0];
  return {
    root,
    start() { for (let i = 0; i < M; i++) at[i] = wet[i % wet.length]; at[0] = id(8, 4, 5); inn = M; out = back = time = 0; hist = []; path.length = 0; path.push(pos[at[0]]); clock = 1; },
    update(dt, t) {
      time += dt; acc += dt * M * p.pace;
      while (acc > 1) {
        acc -= 1; const i = rand.int(0, M - 1), a = at[i], x = a % NX, y = Math.floor(a / NX) % NY, z = Math.floor(a / (NX * NY)), k = rand.int(0, 5); if ((k === 0 && x === NX - 1) || (k === 1 && x === 0) || (k === 2 && y === NY - 1) || (k === 3 && y === 0) || (k === 4 && z === NZ - 1) || (k === 5 && z === 0)) continue;
        const b = a + step[k]; at[i] = b; if (mug[a] !== mug[b]) { if (mug[a]) { inn -= 1; out += 1; } else { inn += 1; back += 1; } } if (i === 0) { path.push(pos[b]); if (path.length > 26) path.shift(); }
      }
      full.fill(0); for (let i = 0; i < M; i++) full[at[i]] += 1;
      for (let i = 0; i < K; i++) { const q = full[i], e = 0.02 + 0.035 * Math.min(2, Math.sqrt(q)), w = wob[i]; balls.at(i, pos[i][0] + e * Math.sin(t * 9 + w), pos[i][1] + e * Math.cos(t * 8 + w * 2), pos[i][2] + e * Math.sin(t * 7 + w * 3), mug[i] ? (q ? 1.05 : 0.75) : q ? 0.9 : 0.36); balls.tint(i, cols[Math.min(3, q)]); } balls.done();
      const show = p.trail && path.length > 1; if (show) rope.set(path); rope.show(show); spot = p.trail ? path[path.length - 1] : [0, 2.2, 1];
      if ((clock += dt) < 0.1) return; clock = 0; const [a, b] = T();
      hist.push([time, a, b]); if (hist.length > 900) hist.splice(0, 2);
      s.read('a', `Coffee ${fmt(a)} °C, room ${fmt(b)} °C`); s.read('b', `${out} hopped out, ${back} hopped back in`); s.read('c', 'As likely as its reverse'); s.read('d', !out ? 'Nothing hops yet' : a - b > 8 ? 'More hop out, because more are inside' : 'As many hop in as out: same temperature');
    },
    chart(ctx, w, h, c) {
      const end = Math.max(40, time), [a, b] = T(), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 118, h: h - 36, xmax: end, ymin: 10, ymax: 90, c, xlabel: 'time', series: [{ data: hist.map((q) => [q[0], q[1]]), color: c.hot }, { data: hist.map((q) => [q[0], q[2]]), color: c.cold }] });
      for (const v of [20, 50, 80]) label(ctx, `${v} °C`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); const ya = my(a), yb = my(b); label(ctx, 'coffee', mx(end) + 6, Math.min(ya, yb - 13) + 4, { color: c.hot }); label(ctx, 'room', mx(end) + 6, yb + 4, { color: c.cold });
    },
  };
}

// ---------- 2. gas in a divided box ----------

function gasBox(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(14), W = 3.3, H = 3.2, Z = 1.3, N = 200;
  // Glass box on a wooden base, its panes held by brass bars with a knob at every corner. 
  const bars = s.group(s.box(2 * W + 0.5, 0.16, 2 * Z + 0.5, 'darkwood', { at: [0, 0.01, 0] }), s.box(2 * W + 0.02, 0.03, 2 * Z + 0.02, 'white', { at: [0, 0.095, 0], r: 0 })), rod = { cast: false, seg: 16 };
  for (const z of [-Z, Z]) bars.add(s.cyl(0.035, 2 * W, 'gold', { rot: [0, 0, Math.PI / 2], at: [0, H, z], ...rod })); for (const x of [-W, W]) { bars.add(s.cyl(0.035, 2 * Z, 'gold', { rot: [Math.PI / 2, 0, 0], at: [x, H, 0], ...rod })); for (const z of [-Z, Z]) bars.add(s.cyl(0.035, H - 0.08, 'gold', { at: [x, H / 2 + 0.04, z], ...rod }), s.ball(0.07, 'gold', { at: [x, H + 0.01, z], seg: 18, cast: false })); }
  root.add(weld(s, bars), s.box(2 * W, H - 0.1, 2 * Z, 'glass', { at: [0, H / 2 + 0.05, 0], opacity: 0.08, cast: false, receive: false, r: 0 }), table(s, { w: 9, d: 5, h: 0.12, y: -0.07 }));
  const mid = s.box(0.05, H - 0.1, 2 * Z, 'glass', { at: [0, H / 2 + 0.05, 0], opacity: 0.5, cast: false }), dash = s.tube([[0, 0.12, Z], [0, H, Z]], 0.018, 'muted', { cast: false }); root.add(mid, dash);
  const balls = s.many('ball', N, 'accent', { r: 0.1 }); root.add(balls.mesh); const Q = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, u: 0, v: 0, w: 0 }));
  const lab = [-1, 1].map((k) => s.label('', () => root.visible && [k * W * 0.55, H + 0.1, 0], { side: 'top' }));
  s.anchor('left', () => root.visible && [-1.9, 1.7, 0.9]); s.anchor('right', () => root.visible && [1.9, 1.7, 0.9]); s.anchor('middle', () => root.visible && [0, 2.4, Z]);
  let time = 0, clock = 0, hist = [], back = 0, was = true, L = 0;
  return {
    root,
    start() { for (const q of Q) { q.x = rand.range(-W + 0.1, -0.15); q.y = rand.range(0.25, H - 0.15); q.z = rand.range(-Z + 0.1, Z - 0.1); q.u = rand.gauss() * 1.5; q.v = rand.gauss() * 1.5; q.w = rand.gauss() * 1.5; } time = back = 0; hist = []; was = true; clock = 1; },
    update(dt) {
      time += dt; mid.visible = p.wall; dash.visible = !p.wall; L = 0;
      Q.forEach((q, i) => {
        if (i >= p.n) return balls.hide(i); const x0 = q.x;
        if (rand() < dt * 1.2) { const v = Math.hypot(q.u, q.v, q.w), a = rand() * TAU, c = rand.range(-1, 1), r = Math.sqrt(1 - c * c); q.u = v * r * Math.cos(a); q.v = v * c; q.w = v * r * Math.sin(a); } // a knock from another molecule
        q.x += q.u * dt; q.y += q.v * dt; q.z += q.w * dt; if (Math.abs(q.x) > W - 0.1) { q.x = Math.sign(q.x) * (W - 0.1); q.u *= -1; } if (q.y < 0.2 || q.y > H - 0.1) { q.y = clamp(q.y, 0.2, H - 0.1); q.v *= -1; } if (Math.abs(q.z) > Z - 0.1) { q.z = Math.sign(q.z) * (Z - 0.1); q.w *= -1; }
        if (p.wall && x0 * q.x < 0) { q.x = Math.sign(x0) * 0.1; q.u *= -1; } if (q.x < 0) L += 1; return balls.at(i, q.x, q.y, q.z, p.n < 12 ? 1.7 : 1);
      }); balls.done();
      const all = L === p.n; if (all && !was) back += 1; was = all;
      if ((clock += dt) < 0.1) return; clock = 0; hist.push([time, L / p.n]); if (hist.length > 500) hist.shift();
      lab[0].set(`left ${L}`); lab[1].set(`right ${p.n - L}`); s.read('a', p.wall ? 'The wall keeps the halves apart' : `${L} left, ${p.n - L} right`); s.read('b', back ? `${back === 1 ? 'Once' : `${back} times`} so far` : 'Not once so far'); s.read('c', `All on the left: 1 in ${odds(p.n)}`); s.read('d', p.n < 8 ? 'With few particles it happens' : p.n < 25 ? 'Possible, but rare' : 'You would wait for ever');
    },
    chart(ctx, w, h, c) {
      const a = hist.length ? hist[0][0] : 0, { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: a, xmax: Math.max(a + 25, time), ymax: 1.04, c, xlabel: 'time', series: [{ data: hist, color: c.accent }, { data: [[a, 0.5], [Math.max(a + 25, time), 0.5]], color: c.muted, dash: [4, 5], width: 1 }] });
      for (const v of [0, 0.5, 1]) label(ctx, `${v * 100} %`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'share in the left half', mx(Math.max(a + 25, time)) - 4, my(1) + 12, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. stirring an egg ----------

// The whisk turns everything near it by a certain angle. This step can be undone exactly, so stirring
// backwards would unmix the egg, if it were not for the small random jiggles added in between.
function egg(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(31), R = 2.5, N = s.low ? 700 : 1100, W = 1.42, Y = 0.72;
  const bowl = smooth(s, [[1.12, 0.12], [1.2, 0], [1.42, 0], [1.5, 0.13], [2.2, 0.36], [2.75, 0.86], [2.98, 1.3], [3.07, 1.38], [3.1, 1.32], [2.98, 0.95], [2.55, 0.45], [1.8, 0.24], [0, 0.18]]);
  root.add(s.lathe(bowl, 'sky', { rough: 0.2, seg: 110 }), s.lathe([[3.055, 1.375], [3.085, 1.395], [3.11, 1.36], [3.095, 1.3]], 'accent', { rough: 0.2, seg: 110 }), s.cyl(2.72, 0.22, 'foam', { at: [0, Y - 0.2, 0], opacity: 0.75, cast: false }), table(s, { w: 11.4, d: 8.4, h: 0.15 }), s.box(8.4, 0.03, 7.2, '#c8b9a0', { tex: 'fabric', texSize: 0.8, r: 0.014, at: [0, 0.012, 0] }));
  // The broken shell: two halves with a jagged edge, white inside.
  const shell = (x, z, rot, seed) => { const { THREE } = s, r = s.rng(seed), cut = Array.from({ length: 26 }, () => r.range(-0.1, 0.1)), mk = (k, name) => { const g = new THREE.SphereGeometry(0.62 * k, 52, 18, 0, TAU, Math.PI * 0.48, Math.PI * 0.52), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = ((Math.atan2(P.getZ(i), P.getX(i)) / TAU + 1) % 1) * 26, u = 1 + P.getY(i) / (0.62 * k), e = cut[Math.floor(a) % 26] * (1 - (a % 1)) + cut[(Math.floor(a) + 1) % 26] * (a % 1); P.setY(i, P.getY(i) * 1.2 + (u > 0.75 ? e * (u - 0.75) * 4 : 0)); } g.computeVertexNormals(); return s.mesh(g, name, { side: 'double', rough: 0.55 }); }; const g = s.group(mk(1, '#d9a27a'), mk(0.965, 'white')); g.position.set(x, 0.76, z); g.rotation.set(...rot); root.add(g); }; shell(-3.2, 2.25, [0.55, 0, 0.5], 3); shell(-2.35, 3.05, [0.2, 0.6, -0.75], 8);
  const balls = s.many('ball', N, 'white', { r: 0.105, cast: false }); root.add(balls.mesh);
  const Q = Array.from({ length: N }, (_, i) => { const r = R * Math.sqrt((i + 0.5) / N), a = i * 2.39996, y = Math.hypot(r * Math.cos(a) - 0.45, r * Math.sin(a) - 0.2) < 0.95; return { x0: r * Math.cos(a), z0: r * Math.sin(a), x: 0, z: 0, yolk: y, h: rand() }; });
  const whisk = s.group(s.lathe(smooth(s, [[0, 1.3], [0.06, 1.31], [0.085, 1.4], [0.075, 1.7], [0.1, 2.0], [0.115, 2.5], [0.1, 3.0], [0.075, 3.12], [0, 3.14]]), 'steel', { rough: 0.24, seg: 28 }), s.ring(0.07, 0.016, 'steel', { at: [0, 3.2, 0], seg: 28 })); for (let i = 0; i < 5; i++) { const w = s.tube([[0.03, 1.35, 0], [0.14, 1.15, 0], [0.34, 0.75, 0], [0.33, 0.38, 0], [0.18, 0.15, 0], [0, 0.1, 0], [-0.18, 0.15, 0], [-0.33, 0.38, 0], [-0.34, 0.75, 0], [-0.14, 1.15, 0], [-0.03, 1.35, 0]], 0.017, 'steel', { seg: 80, rough: 0.24 }); w.rotation.y = (i * Math.PI) / 5; whisk.add(w); } weld(s, whisk); whisk.position.y = Y - 0.35; whisk.rotation.z = -0.12; root.add(whisk);
  const yolk = s.tone('orange'), white = s.tone('white'), dome = s.tone('yellow'); let k = 0, dir = 0, goal = 0, acc = 0, clock = 0, hist = [], mix = 0, m0 = 0.15, idle = 0, phase = 'fresh';
  const spin = (i, d) => { const a = i * 0.043, cx = 1.05 * Math.cos(a), cz = 1.05 * Math.sin(a); for (const q of Q) { const x = q.x - cx, z = q.z - cz, r2 = (x * x + z * z) / (W * W); if (r2 < 1) { const f = d * 0.3 * (1 - r2) ** 2, c = Math.cos(f), n = Math.sin(f); q.x = cx + x * c - z * n; q.z = cz + x * n + z * c; } } };
  // How mixed: compare yolk and white in small patches. 0 = separate, 100 % = evenly spread.
  const cells = new Float32Array(200), all = new Float32Array(200), share = Q.filter((q) => q.yolk).length / N; const measure = () => { cells.fill(0); all.fill(0); for (const q of Q) { const i = Math.floor((q.x + 2.8) / 0.4) + 14 * Math.floor((q.z + 2.8) / 0.4); all[i] += 1; if (q.yolk) cells[i] += 1; } let v = 0, n = 0, noise = 0; for (let i = 0; i < 200; i++) if (all[i] > 2) { v += (cells[i] / all[i] - share) ** 2 * all[i]; n += all[i]; noise += share * (1 - share); } return clamp(1 - Math.sqrt(Math.max(0, v / n - noise / n) / (share * (1 - share))), 0, 1); };
  s.anchor('yolk', () => root.visible && [0.45, Y + 0.3, 0.35]); s.anchor('whisk', () => root.visible && [whisk.position.x, 1.35, whisk.position.z]); s.anchor('strip', () => root.visible && [-1.1, Y + 0.05, 0.9]);
  return {
    root,
    start() { for (const q of Q) { q.x = q.x0; q.z = q.z0; } k = 0; goal = 0; dir = 0; hist = []; clock = 1; phase = 'fresh'; idle = 0; },
    stir(d) { if (d > 0) { goal = k + 420; phase = 'on'; } else if (k <= 0) { goal = 420; phase = 'both'; } else { goal = 0; phase = 'back'; } }, // 420 steps are nearly three rounds of the whisk
    update(dt) {
      acc += dt * 60; let moved = 0; while (acc >= 1) { acc -= 1; dir = Math.sign(goal - k); if (!dir) { if (phase === 'both') { goal = 0; phase = 'back'; } continue; } if (dir > 0) { spin(k, 1); k += 1; } else { k -= 1; spin(k, -1); } moved = 1; if (p.jiggle) for (const q of Q) { q.x += rand.gauss() * 0.014; q.z += rand.gauss() * 0.014; const r = Math.hypot(q.x, q.z); if (r > R) { q.x *= R / r; q.z *= R / r; } } }
      idle += ((dir ? 0 : 1) - idle) * Math.min(1, dt * 4); const a = k * 0.043; whisk.position.set(1.05 * Math.cos(a) * (1 - idle) + 3.1 * idle, Y - 0.35 + idle * 0.9, 1.05 * Math.sin(a) * (1 - idle) - 1.2 * idle); whisk.rotation.y = a * 6;
      const up = 1 - mix; Q.forEach((q, i) => { const r = Math.hypot(q.x - 0.45, q.z - 0.2) / 0.95, y = q.yolk ? 0.05 + (r < 1 ? 0.3 * Math.sqrt(1 - r * r) * up * up : 0) : 0; balls.at(i, q.x, Y - 0.05 + y + q.h * 0.06, q.z, q.yolk ? 1.1 : 1); balls.tint(i, q.yolk ? (r < 0.5 && up > 0.8 ? yolk : dome) : white); }); balls.done();
      if ((clock += dt) < 0.1) return; clock = 0; const m = measure(); if (phase === 'fresh') m0 = m; mix = clamp((m - m0) / (0.82 - m0), 0, 1); if (moved || !hist.length) hist.push(mix); if (hist.length > 400) hist.shift();
      s.read('a', !dir ? (k ? 'The whisk rests' : phase === 'back' ? 'Every stir has been undone' : 'A fresh egg') : dir > 0 ? 'Stirring forwards' : 'Stirring backwards, step by step'); s.read('b', `${fmt(mix * 100)} %`); s.read('c', p.jiggle ? 'On, as in a real egg' : 'Off: this cannot be done in a kitchen'); s.read('d', phase === 'back' && !dir ? (mix > 0.4 ? 'Stirring back did not help' : 'Without jiggling, it unmixes') : 'Mixing is easy, unmixing is not');
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmax: 150, ymax: 1.04, c, xlabel: 'stirring time', series: [{ data: hist.map((v, i) => [i, v]), color: c.warn, width: 3 }] }); for (const v of [0, 1]) label(ctx, v ? 'mixed' : 'apart', 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); if (hist.length > 1) { ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(mx(Math.min(150, hist.length - 1)), my(hist[hist.length - 1]), 5, 0, 7); ctx.fill(); }
    },
  };
}

// ---------- 4. protein chains in egg white ----------

// Nine chains of 16 beads in a warm, jostling liquid. Contacts inside a chain hold it folded. Heat breaks
// them; the sticky beads that were hidden inside then bond to beads of other chains, and these bonds stay.
function protein(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(17), C = 9, B = 16, N = C * B, R0 = 0.2;
  const balls = s.many('ball', N, 'violet', { r: 0.115 }), sticks = s.many('ball', N * 2, 'muted', { r: 0.05, cast: false }); root.add(balls.mesh, sticks.mesh, s.box(6.9, 0.16, 3.3, '#d9d2c4', { tex: 'stone', texSize: 1.8, at: [0, -0.02, 0], r: 0.03 })); const NW = 130, wet = s.many('ball', NW, 'sky', { r: 0.05, cast: false }); root.add(wet.mesh); const drops = Array.from({ length: NW }, () => [rand.range(-3.2, 3.2), rand.range(0.2, 3.6), rand.range(-1.3, 1.3)]);
  const home = Array.from({ length: C }, (_, c) => [((c % 5) - 2) * 1.22 + (c > 4 ? 0.61 : 0), c > 4 ? 2.85 : 1.15, ((c * 0.37) % 1) * 1.2 - 0.6]), X = new Float32Array(N * 3), V = new Float32Array(N * 3), col = ['violet', 'teal', 'orange', 'blue', 'green', 'pink', 'gold', 'accent', 'red'].map((c) => s.tone(c)), sticky = (i) => i % B % 3 === 1;
  // Folded shape: a compact coil. All pairs closer than 0.46 in it are contacts.
  const shape = Array.from({ length: B }, (_, i) => { const a = i * 1.45, u = (i / (B - 1) - 0.5) * 1.7, r = 0.3 * Math.sqrt(1 - (u / 1.05) ** 2); return [r * Math.cos(a), u * 0.36, r * Math.sin(a)]; }), pairs = []; for (let i = 0; i < B; i++) for (let j = i + 2; j < B; j++) { const d = Math.hypot(...[0, 1, 2].map((k) => shape[i][k] - shape[j][k])); if (d < 0.46) pairs.push([i, j, d]); }
  const len = Array.from({ length: B - 1 }, (_, i) => Math.hypot(...[0, 1, 2].map((k) => shape[i][k] - shape[i + 1][k])));
  let folded = [], bonds = [], hist = [], clock = 0, time = 0; const busy = new Uint8Array(N);
  const spring = (i, j, d0, k, dt) => { const a = i * 3, b = j * 3, x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], d = Math.hypot(x, y, z) || 1e-3, f = (k * (d - d0) * dt) / d; V[a] += x * f; V[a + 1] += y * f; V[a + 2] += z * f; V[b] -= x * f; V[b + 1] -= y * f; V[b + 2] -= z * f; };
  s.anchor('chain', () => root.visible && [X[8 * 3], X[8 * 3 + 1], X[8 * 3 + 2] + 0.1]); s.anchor('tangle', () => { if (!root.visible) return false; const q = bonds[Math.floor(bonds.length / 2)]; return q ? [X[q[0] * 3], X[q[0] * 3 + 1], X[q[0] * 3 + 2] + 0.1] : [0, 1.9, 0]; });
  return {
    root,
    start() { for (let c = 0; c < C; c++) { const a = rand() * TAU; for (let i = 0; i < B; i++) { const [x, y, z] = shape[i], k = (c * B + i) * 3; X[k] = home[c][0] + x * Math.cos(a) - z * Math.sin(a); X[k + 1] = home[c][1] + y; X[k + 2] = home[c][2] + x * Math.sin(a) + z * Math.cos(a); V[k] = V[k + 1] = V[k + 2] = 0; } } folded = new Array(C).fill(1); bonds = []; busy.fill(0); hist = []; time = 0; clock = 1; },
    update(dt) {
      time += dt; const heat = (p.temp + 273) / 293, steps = 3, h = Math.min(dt, 1 / 40) / steps, hot = p.temp > 62;
      if (hot) for (let c = 0; c < C; c++) if (folded[c] && rand() < dt * 0.02 * (p.temp - 60)) folded[c] = 0; // the hotter, the sooner it unfolds
      if (!hot) for (let c = 0; c < C; c++) if (!folded[c] && !bonds.some((q) => Math.floor(q[0] / B) === c || Math.floor(q[1] / B) === c) && rand() < dt * 0.4) folded[c] = 1; // a lone chain can still fold back
      for (let n = 0; n < steps; n++) {
        for (let c = 0; c < C; c++) { const o = c * B; for (let i = 0; i < B - 1; i++) spring(o + i, o + i + 1, folded[c] ? len[i] : 0.27, 500, h); if (folded[c]) for (const [i, j, d] of pairs) spring(o + i, o + j, d, 130, h); }
        for (const [i, j] of bonds) spring(i, j, 0.26, 160, h);
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = i * 3, b = j * 3, x = X[b] - X[a]; if (x > 0.3 || x < -0.3) continue; const y = X[b + 1] - X[a + 1]; if (y > 0.3 || y < -0.3) continue; const z = X[b + 2] - X[a + 2], d2 = x * x + y * y + z * z; if (d2 > 0.09) continue; const ci = Math.floor(i / B), cj = Math.floor(j / B); if (d2 < R0 * R0) spring(i, j, R0, 260, h); if (ci !== cj && !folded[ci] && !folded[cj] && sticky(i) && sticky(j) && busy[i] < 2 && busy[j] < 2 && rand() < 0.2 && !bonds.some((q) => q[0] === i && q[1] === j)) { bonds.push([i, j]); busy[i] += 1; busy[j] += 1; } }
        const kick = 6.2 * Math.sqrt(heat * h), drag = Math.exp(-5 * h); for (let i = 0; i < N; i++) { const c = Math.floor(i / B), k = i * 3, pull = folded[c] ? 1.1 : 0.55, own = folded[c] ? 0.55 : 1; V[k] = V[k] * drag + rand.gauss() * kick * own + (home[c][0] * (folded[c] ? 1 : 0.55) - X[k]) * pull * h; V[k + 1] = V[k + 1] * drag + rand.gauss() * kick * own + ((folded[c] ? home[c][1] : 1.95) - X[k + 1]) * pull * h; V[k + 2] = V[k + 2] * drag + rand.gauss() * kick * own + (home[c][2] * (folded[c] ? 1 : 0.5) - X[k + 2]) * pull * h; for (let q = 0; q < 3; q++) X[k + q] += V[k + q] * h; if (Math.abs(X[k]) > 3.15) { X[k] = Math.sign(X[k]) * 3.15; V[k] *= -0.5; } if (X[k + 1] < 0.2 || X[k + 1] > 3.6) { X[k + 1] = clamp(X[k + 1], 0.2, 3.6); V[k + 1] *= -0.5; } if (Math.abs(X[k + 2]) > 1.35) { X[k + 2] = Math.sign(X[k + 2]) * 1.35; V[k + 2] *= -0.5; } }
      }
      drops.forEach((q, i) => { const e = 0.9 * Math.sqrt(dt) * (bonds.length > 15 ? 0.35 : 1); q[0] = clamp(q[0] + rand.gauss() * e, -3.2, 3.2); q[1] = clamp(q[1] + rand.gauss() * e, 0.15, 3.65); q[2] = clamp(q[2] + rand.gauss() * e, -1.3, 1.3); wet.at(i, q[0], q[1], q[2]); }); wet.done(); // water, held back by the net
      let m = 0; for (let i = 0; i < N; i++) { const k = i * 3; balls.at(i, X[k], X[k + 1], X[k + 2], sticky(i) ? 0.95 : 1.1); balls.tint(i, col[Math.floor(i / B)]); if (i % B < B - 1) sticks.at(m++, (X[k] + X[k + 3]) / 2, (X[k + 1] + X[k + 4]) / 2, (X[k + 2] + X[k + 5]) / 2, 1.3); } for (const [i, j] of bonds) { if (m >= N * 2) break; sticks.at(m, (X[i * 3] + X[j * 3]) / 2, (X[i * 3 + 1] + X[j * 3 + 1]) / 2, (X[i * 3 + 2] + X[j * 3 + 2]) / 2, 1.9); m += 1; } while (m < N * 2) sticks.hide(m++); balls.done(); sticks.done();
      if ((clock += dt) < 0.1) return; clock = 0; const f = folded.reduce((a, b) => a + b, 0); hist.push([time, f / C, Math.min(1, bonds.length / 40)]); if (hist.length > 700) hist.shift();
      s.read('a', `${fmt(p.temp)} °C: ${hot ? 'hot enough to unfold' : bonds.length ? 'cool again' : 'raw egg white'}`); s.read('b', `${f} of ${C} neatly folded`); s.read('c', `${bonds.length} between chains`); s.read('d', bonds.length > 8 ? (hot ? 'A net that traps the water: solid egg' : 'Cooling does not untangle it') : hot ? 'The chains come undone' : 'Loose chains: runny egg');
    },
    chart(ctx, w, h, c) {
      const a = hist.length ? hist[0][0] : 0, e = Math.max(a + 25, time), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 130, h: h - 36, xmin: a, xmax: e, ymax: 1.04, c, xlabel: 'time', series: [{ data: hist.map((q) => [q[0], q[1]]), color: c.accent }, { data: hist.map((q) => [q[0], q[2]]), color: c.hot }] }), l = hist[hist.length - 1] || [0, 1, 0], y1 = my(l[1]), y2 = my(l[2]); label(ctx, 'none', 42, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'all', 42, my(1) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'folded', mx(e) + 6, y1 + 4, { color: c.accent }); label(ctx, 'tangled', mx(e) + 6, Math.abs(y2 - y1) < 13 ? y1 - 10 : y2 + 4, { color: c.hot });
    },
  };
}
