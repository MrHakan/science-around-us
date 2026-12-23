// How loads find their way to the ground. Three scenes: a stone arch with its line of push (or a flat stone beam),
// frames of bars whose pushes and pulls are solved joint by joint, and the Leaning Tower of Pisa on soft clay.
import { fmt, clamp, plot, label } from '../kit.js';
import { tree, truck } from '../sim/props.js';

const PI = Math.PI, TAU = PI * 2;

export default {
  id: 'bridges',
  label: 'A small lorry drives over a stone arch, and an orange line shows how its weight is passed on to the ground',
  shadow: 8,
  views: {
    home: { from: [1.4, 4.2, 14], at: [0, 2.55, 0] },
    ring: { from: [1.2, 3.6, 8.6], at: [0, 2.9, 0] },
    foot: { from: [-4.6, 2.7, 7.4], at: [-3.6, 1.7, 0] },
    truss: { from: [1.2, 4, 12.6], at: [0, 2.05, 0] },
    frame: { from: [0.6, 3.4, 11.4], at: [0, 1.75, 0] },
    middle: { from: [0.8, 3.1, 7.2], at: [0.2, 2.2, 0] },
    crane: { from: [2, 4.8, 15], at: [0.9, 3.6, 0], tall: true },
    tower: { from: [2.6, 5, 18], at: [0.35, 3.95, 0], tall: true },
    base: { from: [1.5, 2.6, 8.2], at: [0.2, 1.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'arch', options: [{ value: 'arch', label: 'Stone bridge', view: 'home' }, { value: 'truss', label: 'Bars and triangles' }, { value: 'tower', label: 'Leaning tower' }] },
    form: { label: 'Bridge made of', value: 'arch', options: [{ value: 'arch', label: 'An arch' }, { value: 'beam', label: 'One flat stone' }], when: (p) => p.mode === 'arch' },
    thick: { label: 'Thickness of the stones', min: 0.2, max: 1, step: 0.05, value: 0.6, unit: 'm', digits: 2, when: (p) => p.mode === 'arch' },
    what: { label: 'Built as', value: 'bridge', options: [{ value: 'frame', label: 'Square or triangle', view: 'frame' }, { value: 'bridge', label: 'Bridge', view: 'truss' }, { value: 'crane', label: 'Crane', view: 'crane' }], when: (p) => p.mode === 'truss' },
    brace: { label: 'With diagonals', value: true, when: (p) => p.mode === 'truss' && p.what === 'bridge' },
    load: { label: 'Load', min: 0, max: 40, step: 1, value: 20, unit: 't', when: (p) => p.mode === 'arch' || (p.mode === 'truss' && p.what === 'bridge') },
    lift: { label: 'Load on the hook', min: 0, max: 10, step: 0.5, value: 4, unit: 't', digits: 1, when: (p) => p.mode === 'truss' && p.what === 'crane' },
    place: { label: 'Where the load is', min: -100, max: 100, step: 1, value: 0, unit: '%', hint: 'left … right', when: (p) => p.mode === 'arch' || (p.mode === 'truss' && p.what !== 'frame') },
    lean: { label: 'How far it leans', min: 0, max: 28, step: 0.5, value: 5.5, unit: '°', digits: 1, when: (p) => p.mode === 'tower' },
    rock: { label: 'On solid rock', value: false, when: (p) => p.mode === 'tower' },
  },
  actions: { drive: { label: 'Drive across', primary: true }, build: 'Build the arch', key: 'Take out the top stone', push: 'Push the frames', dig: 'Take soil away on the left', years: 'Watch 850 years' },
  readouts: { a: { arch: 'Load', truss: 'Load', tower: 'The tower' }, b: { arch: 'Strongest push', truss: 'The bars', tower: 'The ground' }, c: { arch: 'Strongest pull', truss: 'The shape', tower: 'Plumb line' }, d: 'In short' },
  notes: {
    line: { title: 'Line of push', text: 'Along this line the weight is handed on from stone to stone. As long as it stays inside the stones, the arch stands.' },
    bars: { title: 'Push and pull', text: 'Orange bars are squeezed, blue bars are stretched. The thicker the bar is drawn, the stronger the force in it.' },
    mass: { title: 'Centre of mass', text: 'The whole weight acts as if it sat here. The question is where a plumb line from this point meets the ground.' },
  },
  anchors: ['crown', 'footpush', 'under', 'centring', 'square', 'triangle', 'chordtop', 'chordlow', 'diagonal', 'jib', 'ballast', 'plumb', 'edge', 'clay', 'drills'],
  chart: { height: 150, label: 'Place of the line of push inside the stones, force in every bar, or tilt of the tower through the centuries' },

  build(s) {
    const { p } = s;
    const scenes = { arch: arch(s), truss: truss(s), tower: pisa(s) };
    s.ground(-0.42);
    // The engine calls every handler once after building; only real changes count.
    const seen = { ...p }, changed = (key, v) => { const c = seen[key] !== v; seen[key] = v; return c; }, on = (key, k, f) => (v) => { if (changed(key, v) && p.mode === k) scenes[k][f]?.(v); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, form: on('form', 'arch', 'start'), thick: on('thick', 'arch', 'shape'), what: on('what', 'truss', 'start'), brace: on('brace', 'truss', 'start'),
        place(v) { if (changed('place', v)) { scenes.arch.halt(); scenes.truss.halt(); } }, load: on('load', 'arch', 'halt'), lean: on('lean', 'tower', 'tilt'), rock: on('rock', 'tower', 'start'),
      },
      act: {
        drive() { if (p.mode === 'tower') s.set('mode', 'arch'); scenes[p.mode].drive(); }, build() { s.set('mode', 'arch'); s.set('form', 'arch'); scenes.arch.build(); }, key() { s.set('mode', 'arch'); s.set('form', 'arch'); scenes.arch.key(); },
        push() { s.set('mode', 'truss'); s.set('what', 'frame'); scenes.truss.push(); }, dig() { s.set('mode', 'tower'); scenes.tower.dig(); }, years() { s.set('mode', 'tower'); scenes.tower.years(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, colour, r = 5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const head = (ctx, text, x, c, colour) => label(ctx, text, x, 12, { color: colour || c.ink, size: 11.5, weight: 600 });
const ticksX = (ctx, mx, y, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, mx(v), y, { color: c.muted, size: 10.5, align: 'center' }); };
const ticksY = (ctx, my, x, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`.replace('-', '−'), x, my(v) + 4, { color: c.muted, size: 10.5, align: 'right' }); };

/** River between two banks, cut out like a piece of cake. half: half the width of the water. */
function valley(s, root, w, d, half) {
  root.add(s.box(w, 0.36, d, 'soil', { at: [0, -0.22, 0], r: 0.03 })); for (const k of [-1, 1]) root.add(s.box(w / 2 - half, 0.09, d + 0.02, 'grass', { at: [k * (w / 4 + half / 2), -0.01, 0], r: 0.03 }));
  root.add(s.box(half * 2, 0.05, d + 0.015, 'water', { at: [0, -0.035, 0], r: 0, rough: 0.12, cast: false })); const rand = s.rng(12); for (let i = 0; i < 14; i++) root.add(s.blob(rand.range(0.08, 0.2), 'rock', { flat: true, seg: 1, seed: i + 2, bump: 0.3, at: [(i % 2 ? 1 : -1) * (half + rand.range(-0.12, 0.1)), 0.02, rand.range(-d / 2 + 0.2, d / 2 - 0.2)] }));
}

// ---------- 1. stone arch ----------

const HALF = 1.135, R = 4.6, CY = -0.95, N = 15, WIDE = 2.5, TOP = 4.22; // metres: angle from the top to the foot, radius, centre, stones, width, road

/**
 * Line of push through N stones of weight W: of all lines in balance with the weights, the one that keeps closest to the
 * middle of the ring. A semicircle under its own weight needs a thickness of 0.107 radii, as in the textbooks.
 */
function lineOfPush(W, xs) {
  const th = Array.from({ length: N + 1 }, (_, j) => -HALF + (2 * HALF * j) / N), S = [0], M = [0]; for (let i = 0; i < N; i++) { S.push(S[i] + W[i]); M.push(M[i] + W[i] * xs[i]); }
  const line = (a, b, c) => { // the only line through three chosen points: left foot, near the top, right foot
    const Q = [[0, a], [N >> 1, b], [N, c]].map(([j, r]) => [-r * Math.cos(th[j]), r * Math.sin(th[j]), -1, r * Math.sin(th[j]) * S[j] - M[j]]);
    for (let i = 0; i < 3; i++) { let q = i; for (let k = i + 1; k < 3; k++) if (Math.abs(Q[k][i]) > Math.abs(Q[q][i])) q = k; [Q[i], Q[q]] = [Q[q], Q[i]]; for (let k = 0; k < 3; k++) if (k !== i) { const f = Q[k][i] / Q[i][i]; for (let n = i; n < 4; n++) Q[k][n] -= f * Q[i][n]; } }
    const H = Q[0][3] / Q[0][0], V = Q[1][3] / Q[1][1], m = Q[2][3] / Q[2][2], r = th.map((t, j) => (m - M[j]) / (Math.sin(t) * (V - S[j]) - Math.cos(t) * H)); return { H, V, r, dev: Math.max(...r.map((q) => (Number.isFinite(q) ? Math.abs(q - R) : 99))) };
  };
  let at = [R, R, R], best = line(...at); const ways = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, -1, 1], [1, 0, -1]];
  for (let step = 0.4; step > 0.003; step *= 0.55) for (let n = 0; n < 6; n++) { let moved = false; for (const d of ways) for (const g of [-1, 1]) { const q = at.map((v, i) => v + d[i] * g * step), l = line(...q); if (l.dev < best.dev) { best = l; at = q; moved = true; } } if (!moved) break; }
  return { ...best, th, total: S[N] };
}

function arch(s) {
  const { p, THREE } = s, root = s.add(s.group()), ringG = s.group(), slabG = s.group(), Z = 1.1; root.add(ringG, slabG); valley(s, root, 13.4, 5, 3.6);
  for (const [x, z, h, kind] of [[-5.9, -1.9, 1.7, 'round'], [5.8, -1.9, 1.5, 'pine'], [5.4, 1.95, 0.9, 'round']]) { const o = tree(s, { h, kind, seed: Math.round(h * 9) }); o.position.set(x, 0.03, z); root.add(o); }
  const at = (r, a) => [r * Math.sin(a), CY + r * Math.cos(a)], stoneMat = { tex: 'stone', texSize: 1.3 }, tones = ['#c9bfae', '#bfb4a2', '#d2c8b7', '#c4b8a4', '#cabfaa'];
  // Banks of masonry that take the push of the arch.
  const I = at(R - 0.55, HALF), O = at(R + 0.55, HALF); for (const k of [-1, 1]) { const pts = [[6.35, 0], [I[0], 0], I, O, [O[0], TOP - 0.12], [6.35, TOP - 0.12]].map(([x, y]) => [k * x, y]); ringG.add(s.extrude(k > 0 ? pts.reverse() : pts, Z * 2, 'concrete', { bevel: 0.02, ...stoneMat })); }
  const joints = s.many(new THREE.BoxGeometry(1, 1, 1), 60, '#8d8372', { cast: false }); ringG.add(joints.mesh); { const q = new THREE.Quaternion(); let n = 0; for (const k of [-1, 1]) for (let j = 0; j < 6; j++) { const y = 0.62 + j * 0.62, x0 = y > O[1] ? O[0] : I[0] + ((O[0] - I[0]) * clamp((y - I[1]) / (O[1] - I[1]), 0, 1)); if (y > TOP - 0.3) continue; joints.turn(n++, k * (x0 + 6.35) / 2, y, 0, [6.35 - x0 - 0.02, 0.018, Z * 2 + 0.05], q); for (let i = 0; i < 3; i++) { const x = x0 + ((i + (j % 2 ? 0.75 : 0.35)) / 3) * (6.35 - x0); if (x < 6.3) joints.turn(n++, k * x, y - 0.31, 0, [0.018, 0.6, Z * 2 + 0.05], q); } } joints.show(n); joints.done(); }
  const deck = s.group(s.box(12.75, 0.12, Z * 2 + 0.14, 'stone', { at: [0, TOP - 0.05, 0], tex: 'stone', texSize: 0.9 }), ...[-1, 1].map((k) => s.box(12.75, 0.24, 0.16, 'concrete', { at: [0, TOP + 0.1, k * (Z - 0.02)], ...stoneMat }))); root.add(deck);
  const lorry = truck(s, { l: 2.9, name: 'red', load: 'flat' }), cargo = s.group(...[0, 1, 2].map((i) => s.box(0.42, 0.34, 0.5, 'concrete', { at: [-1.05 + i * 0.5, 0, 0], ...stoneMat, r: 0.03 }))); lorry.add(cargo); cargo.scale.setScalar(1 / lorry.scale.x); cargo.position.y = lorry.deck ? lorry.deck + 0.17 / lorry.scale.x : 0.6; root.add(lorry);
  // Ring of wedge stones, and the filling up to the road.
  let stones = [], fill = null; const key = N >> 1; const wedges = () => {
    for (const m of [...stones, fill]) if (m) { ringG.remove(m); m.geometry.dispose(); } const t = p.thick, g = 0.006; stones = Array.from({ length: N }, (_, i) => { const a = -HALF + (2 * HALF * i) / N + g, b = -HALF + (2 * HALF * (i + 1)) / N - g, m = (a + b) / 2, [cx, cy] = at(R, m), out = i === key ? 0.09 : 0; const o = s.extrude([at(R - t / 2 - out * 0.6, a), at(R - t / 2 - out * 0.6, m), at(R - t / 2 - out * 0.6, b), at(R + t / 2, b), at(R + t / 2, m), at(R + t / 2, a)].map(([x, y]) => [x - cx, y - cy]).reverse(), Z * 2 + 0.06 + out, tones[i % 5], { bevel: 0.014, ...stoneMat }); o.position.set(cx, cy, 0); ringG.add(o); o.userData = { x: cx, y: cy, vy: 0, vx: 0, w: 0, d: 0 }; return o; });
    const line = Array.from({ length: 25 }, (_, i) => at(R + t / 2 + 0.01, HALF - (2 * HALF * i) / 24)); fill = s.extrude([[O[0], O[1]], [O[0], TOP - 0.12], [-O[0], TOP - 0.12], [-O[0], O[1]], ...line.slice().reverse()], Z * 2 - 0.16, 'sand', { tex: 'soil', texSize: 1.4 }); ringG.add(fill);
  };
  // Wooden scaffold that carries the ring until the last stone is in.
  const wood = s.group(); root.add(wood); for (const z of [-0.8, 0, 0.8]) { const o = [], q = []; for (let i = 0; i <= 20; i++) { const a = -1.05 + (2.1 * i) / 20; o.push(at(R - 0.62, a)); q.unshift(at(R - 1.0, a)); } wood.add(s.extrude([...o, ...q].reverse(), 0.12, 'wood', { at: [0, 0, z] })); for (const x of [-2.2, 0, 2.2]) wood.add(s.box(0.14, CY + Math.sqrt((R - 0.9) ** 2 - x * x), 0.14, 'wood', { at: [x, (CY + Math.sqrt((R - 0.9) ** 2 - x * x)) / 2, z] })); } for (let i = 0; i < 24; i++) { const a = -1.08 + (2.16 * i) / 23, [x, y] = at(R - 0.58, a); wood.add(s.box(0.19, 0.05, 2.1, 'planks', { at: [x, y, 0], rot: [0, 0, -a], r: 0.008 })); }
  // One flat stone on the same banks.
  const LY = 3.45, SPAN = 8.3, halves = [-1, 1].map((k) => { const g = s.group(s.box(4.55, 1, Z * 2, '#c9bfae', { at: [k * (2.275 - SPAN / 2), 0, 0], ...stoneMat, r: 0.02 })); slabG.add(g); return { g, k, a: 0, y: 0, v: 0, w: 0 }; }); for (const k of [-1, 1]) slabG.add(s.box(6.35 - SPAN / 2, LY, Z * 2, 'concrete', { at: [k * (6.35 + SPAN / 2) / 2, LY / 2, 0], ...stoneMat }));
  const tears = [-1, 1].flatMap((k) => ['cold', 'orange'].map((c) => { const a = s.arrow(c, { r: 0.05 }); slabG.add(a); return { a, k, c }; })); const pullTag = s.label('pulled apart', () => root.visible && slabG.visible && !broken && [0, LY - 0.2, Z + 0.1], { side: 'bottom', tone: 'cold' }), squeezeTag = s.label('squeezed', () => root.visible && slabG.visible && !broken && [0, LY + p.thick + 0.32, Z + 0.1], { side: 'top', tone: 'warn' }); void pullTag; void squeezeTag;
  const rope = s.rope(N + 2, 'orange', { r: 0.055, cast: false }), feet = [-1, 1].map(() => { const a = s.arrow('orange', { r: 0.08 }); root.add(a); return a; }); root.add(rope.bodies.mesh, rope.joints.mesh); s.label('line of push', () => root.visible && ringG.visible && show && [at(sol.r[4], sol.th[4])[0] - 0.1, at(sol.r[4], sol.th[4])[1], Z + 0.15], { side: 'left', tone: 'warn' }); const dust = s.many('ball', 60, 'sand', { r: 0.12, opacity: 0.5, cast: false }); root.add(dust.mesh);
  const rand = s.rng(5), D = Array.from({ length: 60 }, () => ({ x: rand.range(-3.4, 3.4), z: rand.range(-1.3, 1.3), s: rand.range(0.6, 2), d: rand() }));
  let sol = { r: [], th: [], H: 0, V: 0, dev: 0, total: 1 }, pos = 0, driving = false, fall = 0, broken = false, work = -1, clock = 0, show = true, sig = '', stress = 0;
  const X = () => pos * 3.9, weights = () => {
    const t = p.thick, d = (2 * HALF) / N, W = [], xs = [], P = p.load * 9.81; for (let i = 0; i < N; i++) { const a = -HALF + d * (i + 0.5), [x, y] = at(R + t / 2, a); xs.push(R * Math.sin(a)); W.push(26 * t * R * d * WIDE + 18 * WIDE * Math.max(0, TOP - y) * (R + t / 2) * d * Math.cos(a)); }
    const share = xs.map((x) => Math.exp(-(((x - X()) / 0.75) ** 2))), sum = share.reduce((a, b) => a + b, 0) || 1; share.forEach((q, i) => { W[i] += (P * q) / sum; }); return [W, xs];
  };
  s.anchor('line', () => root.visible && ringG.visible && show && [...at(sol.r[10], sol.th[10]), Z + 0.12]); s.anchor('crown', () => root.visible && ringG.visible && [stones[key].position.x + 0.1, stones[key].position.y, Z + 0.1]); s.anchor('footpush', () => root.visible && ringG.visible && show && [...at((sol.r[0] || R) + 0.02, -HALF + 0.03), Z + 0.16]); s.anchor('under', () => root.visible && slabG.visible && [broken ? -(SPAN / 2) * (1 - Math.cos(halves[0].a)) - 0.25 : 0.05, LY + (broken ? 0.3 : 0.05) - Math.sin(halves[0].a) * SPAN / 2, Z + 0.05]); s.anchor('centring', () => root.visible && wood.visible && [1.4, 1.9 + wood.position.y, 0.9]);
  const reset = () => { fall = 0; broken = false; work = -1; stones.forEach((o) => { Object.assign(o.userData, { vy: 0, vx: 0, w: 0, d: 0 }); o.position.set(o.userData.x, o.userData.y, 0); o.rotation.set(0, 0, 0); o.visible = true; }); halves.forEach((o) => Object.assign(o, { a: 0, y: 0, v: 0, w: 0 })); sig = ''; };
  return {
    root, shape() { wedges(); reset(); }, start() { wedges(); reset(); pos = p.place / 100; driving = p.place === 0; if (driving) pos = -1; }, halt() { driving = false; pos = p.place / 100; if (fall || broken) reset(); sig = ''; }, drive() { reset(); driving = true; pos = -1; },
    build() { reset(); work = 0; driving = false; }, key() { reset(); driving = false; fall = 0.001; stones[key].userData.first = true; },
    update(dt, t) {
      const isArch = p.form === 'arch', th = p.thick; ringG.visible = isArch; slabG.visible = !isArch;
      if (driving && !fall && !broken) { pos += dt * 0.17; if (pos > 1) { driving = false; pos = p.place / 100; } }
      const now = `${pos.toFixed(3)} ${p.load} ${th} ${p.form}`; if (now !== sig) { sig = now; if (isArch) { sol = lineOfPush(...weights()); if (!fall && work < 0 && sol.dev > th / 2) { fall = 0.001; stones.forEach((o) => { o.userData.first = false; }); } } else { const L = SPAN, x = X() + L / 2, P = p.load * 9.81, q = 26 * WIDE * th, M = Math.max((q * L * L) / 8 + (P * Math.min(x, L - x)) / 2, (P * x * (L - x)) / L + (q * x * (L - x)) / 2); stress = (6 * M) / (WIDE * th * th) / 1000; if (stress > 4) broken = true; } }
      // Building: from both feet upwards, the wedge in the middle comes last. Then the scaffold sinks away.
      const making = work >= 0; if (making) { work += dt; stones.forEach((o, i) => { const turn = i === key ? N - 1 : i < key ? i * 2 : (N - 1 - i) * 2 + 1, u = clamp((work - turn * 0.34) / 0.5, 0, 1); o.visible = u > 0; o.position.y = o.userData.y + (1 - u) ** 2 * 1.4; }); if (work > 13) work = -1; }
      const done = !making || work > 6.6; wood.visible = making && work < 9; wood.position.y = making ? -Math.max(0, work - 6.4) * 0.9 : 0; fill.visible = isArch && !fall && (!making || work > 9.6); deck.visible = isArch ? !fall && (!making || work > 10.4) : !broken && false; joints.mesh.visible = true;
      if (fall && isArch) { fall += dt; stones.forEach((o, i) => { const u = o.userData, wait = u.first ? 0 : 0.25 + Math.abs(i - key) * 0.07; if (fall < wait) return; if (!u.vx && !u.w) { u.vx = rand.gauss() * 0.25; u.w = rand.gauss() * 1.4; } u.vy -= 9.81 * dt * 0.8; o.position.y += u.vy * dt; o.position.x += u.vx * dt; o.rotation.z += u.w * dt; const low = 0.24 + (i % 3) * 0.28; if (o.position.y < low) { o.position.y = low; u.vy = 0; u.vx = 1e-6; u.w = 1e-6; } }); if (fall > 7 && !stones[key].userData.first) { this.halt(); pos = Math.sign(pos) * -1; if (p.place === 0) driving = false; pos = 0; } }
      show = isArch && !fall && done; rope.show(show); if (show) rope.set(sol.r.map((r, j) => [...at(r, sol.th[j]), Z + 0.12]));
      feet.forEach((a, i) => { const j = i ? N : 0, [x, y] = at(sol.r[j] || R, i ? HALF : -HALF), k = 0.0019, V = i ? sol.total - sol.V : sol.V; a.set([x, y, Z + 0.14], [x + (i ? 1 : -1) * Math.abs(sol.H) * k, y - Math.abs(V) * k, Z + 0.14]); if (!show) a.visible = false; });
      // Flat stone: sags, tears from below, and breaks in two.
      if (!isArch) { const sag = Math.min(0.05, stress * 0.009); halves.forEach((o) => { if (broken) { o.w += dt * 1.6; o.a = Math.min(0.8, o.a + o.w * dt); } o.g.scale.y = th; o.g.position.set(o.k * SPAN / 2, LY + th / 2, 0); o.g.rotation.z = o.k * (o.a + sag * 0.24); }); tears.forEach((o) => { const low = o.c === 'cold', l = 0.25 + stress * 0.24, y = low ? LY + 0.1 : LY + th - 0.1; if (low) o.a.set([o.k * 0.12, y, Z + 0.08], [o.k * (0.12 + l), y, Z + 0.08]); else o.a.set([o.k * (0.12 + l), y, Z + 0.08], [o.k * 0.12, y, Z + 0.08]); if (broken) o.a.visible = false; }); if (broken && halves[0].a >= 0.79 && (fall += dt) > 6 && p.place === 0) reset(); }
      const gone = isArch ? fall : broken ? 1 : 0, y = isArch ? TOP + 0.015 : LY + th; lorry.visible = !making && !(gone && stones[key].userData.first); lorry.position.set(gone && !isArch ? (X() - 0.05) * (1 - halves[0].a) : X() - 0.05, gone ? Math.max(0.5, y - (isArch ? 4 * Math.max(0, fall - 0.35) ** 2 : (SPAN / 2 - Math.min(SPAN / 2, Math.abs(lorry.position.x))) * Math.sin(halves[0].a))) : y, 0); lorry.rotation.z = gone ? -0.16 * clamp(isArch ? fall * 2 - 0.7 : halves[0].a * 2, 0, 1) : 0; if (driving) lorry.roll?.(dt * 0.17 * 3.9); cargo.children.forEach((o, i) => { o.visible = p.load > i * 12; });
      D.forEach((o, i) => { const u = gone && isArch ? fall - 0.75 - o.d * 0.5 : -1; if (u > 0 && u < 2.4) dust.at(i, o.x * (1 + u * 0.12), 0.2 + u * 0.55 * o.d, o.z * (1 + u * 0.4), o.s * Math.sin((u / 2.4) * PI) * 2); else dust.hide(i); }); dust.done(); void t;
      if ((clock += dt) < 0.1) return; clock = 0; const F = Math.max(Math.hypot(sol.H, sol.V), Math.hypot(sol.H, sol.total - sol.V));
      s.read('a', `${p.load} t on the bridge, bridge itself ${fmt((isArch ? sol.total : 26 * WIDE * th * SPAN) / 9.81 - (isArch ? p.load : 0))} t`); s.read('b', isArch ? `${fmt(F / 9.81)} t in the stones at the feet` : `${fmt(stress, 1)} MPa on the upper side`); s.read('c', isArch ? 'None: the stones only push' : `${fmt(stress, 1)} MPa on the lower side, limestone tears at about 4`); s.read('d', isArch ? (fall ? (stones[key].userData.first ? 'Without the top stone nothing holds' : 'The line has left the stones: the arch folds up') : `The line of push stays inside, with ${fmt((1 - sol.dev / (th / 2)) * 100)} % to spare`) : broken ? 'The stone has torn from below' : 'The stone holds, but only just: it is being pulled apart below');
    },
    chart(ctx, w, h, c) {
      if (p.form === 'beam') { const { mx, my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmax: 1, xmin: 0.2, ymax: 8, c, series: [{ data: [[0.2, 4], [1, 4]], color: c.bad, width: 1.5, dash: [5, 4] }, { data: Array.from({ length: 41 }, (_, i) => { const t = 0.2 + i * 0.02, L = SPAN, x = X() + L / 2, P = p.load * 9.81, M = (26 * WIDE * t * L * L) / 8 + (P * Math.min(x, L - x)) / 2; return [t, Math.min(8.4, (6 * M) / (WIDE * t * t) / 1000)]; }), color: c.accent, width: 3 }] }); head(ctx, 'pull on the lower side (MPa) for each thickness (m)', 52, c); ticksY(ctx, my, 43, [0, 4, 8], '', c); ticksX(ctx, mx, h - 12, [0.2, 0.4, 0.6, 0.8, 1], '', c); label(ctx, 'here limestone tears', mx(0.99), my(4) - 5, { color: c.bad, size: 10.5, align: 'right' }); dot(ctx, mx(p.thick), my(Math.min(8, stress)), stress > 4 ? c.hot : c.accent); return; }
      const T = p.thick / 2, d = sol.r.map((r, j) => [j, clamp((r - R) * 100, -72, 72)]), { mx, my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmax: N, ymin: -70, ymax: 70, c, series: [] }); ctx.save(); ctx.fillStyle = c.good; ctx.globalAlpha = 0.16; ctx.fillRect(mx(0), my(T * 100), mx(N) - mx(0), my(-T * 100) - my(T * 100)); ctx.restore(); ctx.strokeStyle = sol.dev > T ? c.hot : c.warn; ctx.lineWidth = 3; ctx.beginPath(); d.forEach(([x, y], i) => (i ? ctx.lineTo(mx(x), my(y)) : ctx.moveTo(mx(x), my(y)))); ctx.stroke();
      head(ctx, w > 480 ? 'line of push: distance from the middle of the stones (cm)' : 'line of push in the stones (cm)', 52, c); ticksY(ctx, my, 43, [-50, 0, 50], '', c); [[0.6, 'left foot'], [N / 2, 'top'], [N - 0.7, 'right foot']].forEach(([x, q]) => label(ctx, q, mx(x), h - 12, { color: c.muted, size: 10.5, align: 'center' })); label(ctx, 'stone', mx(N) - 6, my(T * 100) + 13, { color: c.good, size: 10.5, align: 'right' });
    },
  };
}

// ---------- 2. bars and triangles ----------

/**
 * Forces in a frame of bars that are free to turn at their joints. At every joint all pushes and pulls must cancel;
 * that gives one equation for each direction. held: [[joint, 'x' | 'y'], …]. Returns F(loads) with loads [[joint, fx, fy], …]; + is pull.
 */
function solveBars(P, bars, held) {
  const free = []; P.forEach((_, i) => { for (const k of ['x', 'y']) if (!held.some(([j, d]) => j === i && d === k)) free.push([i, k]); }); const n = bars.length; if (free.length !== n) throw new Error(`frame: ${n} bars for ${free.length} equations`);
  const A = free.map(([i, k], row) => [...bars.map(([a, b]) => { if (a !== i && b !== i) return 0; const o = a === i ? b : a, dx = P[o][0] - P[i][0], dy = P[o][1] - P[i][1], l = Math.hypot(dx, dy); return (k === 'x' ? dx : dy) / l; }), ...free.map((_, q) => (q === row ? 1 : 0))]);
  for (let i = 0; i < n; i++) { let q = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[q][i])) q = k; [A[i], A[q]] = [A[q], A[i]]; const d = A[i][i]; for (let k = i; k < 2 * n; k++) A[i][k] /= d; for (let k = 0; k < n; k++) if (k !== i && A[k][i]) { const f = A[k][i]; for (let m = i; m < 2 * n; m++) A[k][m] -= f * A[i][m]; } }
  const row = new Map(free.map(([i, k], r) => [`${i}${k}`, r])); return (loads) => A.map((r) => { let f = 0; for (const [i, x, y] of loads) { const a = row.get(`${i}x`), b = row.get(`${i}y`); if (x && a !== undefined) f -= r[n + a] * x; if (y && b !== undefined) f -= r[n + b] * y; } return f; });
}

function truss(s) {
  const { p, THREE } = s, root = s.add(s.group()), groups = { frame: s.group(), bridge: s.group(), crane: s.group() }; root.add(...Object.values(groups));
  const UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), push = s.tone('orange').clone(), pull = s.tone('cold').clone(), none = s.tone('grey').clone(), mix = new THREE.Color();
  /** Many steel bars in one mesh: .put(i, a, b, force share −1 … 1, thickness). */
  const steel = (n, group) => { const m = s.many(new THREE.CylinderGeometry(1, 1, 1, s.low ? 8 : 14), n, 'white', { rough: 0.45, metal: 0.25 }), nodes = s.many('ball', n * 2, 'iron', { r: 0.075 }); group.add(m.mesh, nodes.mesh); return { m, nodes, put(i, a, b, f, r) { v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v.length(); q.setFromUnitVectors(UP, v.divideScalar(l)); m.turn(i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, [r, l, r], q); m.tint(i, mix.lerpColors(none, f < 0 ? push : pull, clamp(Math.abs(f) * 2.6, 0, 1))); } }; };

  // Two frames on a table: a square and a square with one diagonal.
  const gF = groups.frame, S = 2.1, Y0 = 0.32, bars1 = steel(9, gF); gF.add(s.box(9.8, 0.34, 3, 'wood', { at: [0, -0.17, 0], r: 0.04 })); const blocks = [-2.75, 2.55].map((x) => { gF.add(s.box(3.1, 0.2, 0.9, 'darkwood', { at: [x, 0.1, 0] }), ...[-1, 1].map((k) => s.box(0.3, 0.22, 0.4, 'iron', { at: [x + (k * S) / 2, 0.28, 0] }))); const w = s.group(s.box(1.5, 0.5, 0.7, 'concrete', { tex: 'stone', texSize: 1.2 })); gF.add(w); return w; }); const arrows = [0, 1].map(() => { const a = s.arrow('hot', { r: 0.07 }); gF.add(a); return a; }); s.label('push', () => root.visible && gF.visible && arrows[0].visible && [arrows[0].tip.x - 0.7, arrows[0].tip.y, 0.1], { side: 'top', tone: 'hot' });
  let tip = 0, vt = 0, pushT = 99;

  // Bridge with two walls of bars, six panels long.
  const gB = groups.bridge, n = 6, L = 1.56, H = 1.62, YB = 1.35, xb = (i) => (i - n / 2) * L, ZB = 0.78, P = [...Array.from({ length: n + 1 }, (_, i) => [xb(i), YB]), ...Array.from({ length: n - 1 }, (_, i) => [xb(i + 1), YB + H])], T = (i) => n + i, B = []; for (let i = 0; i < n; i++) B.push([i, i + 1, 'low']); for (let i = 1; i < n - 1; i++) B.push([T(i), T(i + 1), 'top']); for (let i = 1; i < n; i++) B.push([i, T(i), 'post']); B.push([0, T(1), 'end'], [n, T(n - 1), 'end']); for (let i = 1; i < n - 1; i++) B.push(i < n / 2 ? [T(i), i + 1, 'diag'] : [T(i + 1), i, 'diag']);
  const forceB = solveBars(P, B, [[0, 'x'], [0, 'y'], [n, 'y']]), barsB = steel(B.length * 2, gB); valley(s, gB, 13, 4.6, 3.9); for (const k of [-1, 1]) gB.add(s.box(1.7, YB - 0.1, 2.5, 'concrete', { at: [k * (xb(n) + 0.75), (YB - 0.1) / 2, 0], tex: 'stone', texSize: 1.2 }), s.box(1.72, 0.14, 1.5, '#5d5f64', { at: [k * (xb(n) + 0.75), YB + 0.05, 0], tex: 'concrete' })); for (const [x, z, h, kind] of [[-5.6, -1.7, 1.6, 'pine'], [5.7, -1.75, 1.8, 'round']]) { const o = tree(s, { h, kind, seed: 4 }); o.position.set(x, 0.03, z); gB.add(o); }
  const planks = Array.from({ length: n }, () => { const m = s.box(L - 0.02, 0.09, ZB * 2 - 0.12, '#5d5f64', { tex: 'concrete', texSize: 0.8 }); gB.add(m); return m; }), cross = s.many(new THREE.BoxGeometry(0.07, 0.1, ZB * 2), 2 * n, 'iron'); gB.add(cross.mesh); const lorry = truck(s, { l: 1.95, name: 'red' }); gB.add(lorry);

  // Tower crane: a mast, a long arm to the right, a short one with a ballast block to the left.
  const gC = groups.crane, C = [], K = [], W = 0.3, E = 0.72, LV = 7, J = 0.64, NJ = 8; const add = (x, y) => C.push([x, y]) - 1; let l0 = add(-W, 0.35), r0 = add(W, 0.35); for (let k = 1; k <= LV; k++) { const l1 = add(-W, 0.35 + k * E), r1 = add(W, 0.35 + k * E); K.push([l0, l1, 'mast'], [r0, r1, 'mast'], [l1, r1, 'mast'], k % 2 ? [r0, l1, 'mast'] : [l0, r1, 'mast']); l0 = l1; r0 = r1; }
  const YJ = 0.35 + LV * E, peak = add(0, YJ + 1.05); K.push([l0, peak, 'mast'], [r0, peak, 'mast']); const low = [r0]; let b0 = r0, t0 = peak; for (let j = 1; j <= NJ; j++) { const b1 = add(W + j * J, YJ), t1 = add(W + j * J, YJ + 0.86 - j * 0.082); K.push([b0, b1, 'jib'], [t0, t1, 'jib'], [b1, t1, 'jib'], [t0, b1, 'jib']); b0 = b1; t0 = t1; low.push(b1); } b0 = l0; t0 = peak; let heavy = 0; for (let j = 1; j <= 3; j++) { const b1 = add(-W - j * J, YJ), t1 = add(-W - j * J, YJ + 0.8 - j * 0.16); K.push([b0, b1, 'back'], [t0, t1, 'back'], [b1, t1, 'back'], [t0, b1, 'back']); b0 = b1; t0 = t1; heavy = b1; }
  const forceC = solveBars(C, K, [[0, 'x'], [0, 'y'], [1, 'x'], [1, 'y']]), barsC = steel(K.length * 2, gC), ZC = 0.24; gC.add(s.cyl(5.4, 0.34, 'soil', { at: [0.8, -0.2, 0], seg: 80 }), s.cyl(5.42, 0.07, 'sand', { at: [0.8, -0.035, 0], seg: 80, tex: 'soil' }), s.box(2, 0.35, 1.6, 'concrete', { at: [0, 0.17, 0], r: 0.04 }), s.box(0.95, 0.95, 0.7, 'concrete', { at: [-W - 2.6 * J, YJ - 0.52, 0], r: 0.04 }), s.box(0.62, 0.62, 0.6, 'white', { at: [W + 0.42, YJ - 0.42, 0.42], r: 0.05 }), s.box(0.5, 0.34, 0.02, 'glass', { at: [W + 0.42, YJ - 0.34, 0.73], opacity: 0.8 }));
  for (let i = 0; i < 5; i++) gC.add(s.box(1.6, 0.16, 0.22, 'wood', { at: [3.6 + (i % 2) * 0.05, 0.1 + Math.floor(i / 2) * 0.18, -0.9 + (i % 2) * 0.3], r: 0.01 })); const trolley = s.group(s.box(0.42, 0.12, 0.62, 'red')), cable = s.rope(1, 'black', { r: 0.014 }), crate = s.group(s.box(0.8, 0.52, 0.55, 'bricks', { r: 0.02 }), s.box(0.9, 0.07, 0.6, 'wood', { at: [0, -0.29, 0] })); gC.add(trolley, cable.bodies.mesh, cable.joints.mesh, crate);

  let pos = 0, driving = false, F = [], sag = 0, vs = 0, clock = 0, top = [0, 0]; const node = (i) => { const [x, y] = P[i], k = i <= n ? i : i - n; return [x, y - sag * Math.min(k, n - k) * (1 / (n / 2))]; };
  const worst = (bars, f) => { let a = 0, b = 0; f.forEach((x) => { a = Math.min(a, x); b = Math.max(b, x); }); void bars; return [-a, b]; };
  const mid = (i, z) => { const [a, b] = B[i], u = node(a), w = node(b); return [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2, z]; };
  s.anchor('bars', () => root.visible && (gB.visible ? mid(7, ZB + 0.05) : gC.visible ? [W + 2.2 * J, YJ + 0.68, ZC] : [2.55, Y0 + S / 2, 0.1])); s.anchor('square', () => root.visible && gF.visible && [-2.75 + S * Math.sin(tip) * 0.5 - S / 2, Y0 + (S / 2) * Math.cos(tip), 0.06]); s.anchor('triangle', () => root.visible && gF.visible && [2.55, Y0 + S / 2, 0.08]); s.anchor('chordtop', () => root.visible && gB.visible && mid(7, ZB + 0.05)); s.anchor('chordlow', () => root.visible && gB.visible && mid(2, ZB + 0.05)); s.anchor('diagonal', () => root.visible && gB.visible && mid(p.brace ? B.length - 2 : 11, ZB + 0.05)); s.anchor('jib', () => root.visible && gC.visible && [W + 3 * J, YJ, ZC]); s.anchor('ballast', () => root.visible && gC.visible && [-W - 2.6 * J, YJ - 0.5, 0.36]);
  return {
    root, start() { for (const [k, g] of Object.entries(groups)) g.visible = k === p.what; pos = p.place / 100; driving = p.place === 0 && p.what !== 'frame'; if (driving) pos = p.what === 'crane' ? -0.6 : -1; sag = vs = 0; tip = vt = 0; pushT = p.what === 'frame' ? -0.8 : 99; clock = 1; }, halt() { driving = false; pos = p.place / 100; }, drive() { if (p.what === 'frame') s.set('what', 'bridge'); driving = true; pos = -1; sag = vs = 0; }, push() { tip = vt = 0; pushT = -0.5; },
    update(dt) {
      if (driving) { pos += dt * (p.what === 'crane' ? 0.14 : 0.2); if (pos > 1) { driving = false; pos = p.place / 100; } }
      if (p.what === 'frame') {
        pushT += dt; const f = pushT > 0 ? Math.min(1, pushT * 1.5) : 0; if (f && tip < 1.2) { vt += (1.1 * f + 3.4 * Math.sin(tip)) * dt; tip = Math.min(1.2, tip + vt * dt); } if (pushT > 9) this.push(); const shake = f && pushT < 2 ? 0.006 * Math.sin(pushT * 28) * Math.exp(-pushT * 2) : 0;
        [[-2.75, tip, false], [2.55, shake, true]].forEach(([cx, a, brace], k) => { const x0 = cx - S / 2, x1 = cx + S / 2, dx = S * Math.sin(a), dy = S * Math.cos(a), A = [x0, Y0, 0], Bq = [x1, Y0, 0], D = [x0 + dx, Y0 + dy, 0], Eq = [x1 + dx, Y0 + dy, 0], i = k * 4, r = 0.075; const Q = 1.2 * f, G0 = 1; // forces for a push Q and a weight G0 on top
          bars1.put(i, A, Bq, 0.02, r); bars1.put(i + 1, A, D, brace ? clamp(Q - G0 / 2, -1, 1) * 0.5 : -0.2, r); bars1.put(i + 2, D, Eq, brace ? -0.02 : -0.2 * f, r); bars1.put(i + 3, Bq, Eq, -0.5 - (brace ? 0.12 : 0), r); if (brace) bars1.put(8, D, Bq, -Q * 0.9, r); [A, Bq, D, Eq].forEach((o, j) => bars1.nodes.at(i + j, o[0], o[1], 0.02, 1.5)); blocks[k].position.set((D[0] + Eq[0]) / 2 + (k ? 0 : Math.max(0, tip - 0.7) * 0.6), D[1] + 0.33, 0); blocks[k].rotation.z = k ? 0 : -Math.max(0, tip - 0.8) * 0.4; arrows[k].set([D[0] - 0.15 - 0.95 * f, D[1], 0], [D[0] - 0.12, D[1], 0]); if (!f || pushT > 6) arrows[k].visible = false; });
        bars1.m.show(9); bars1.m.done(); bars1.nodes.show(8); bars1.nodes.done(); if ((clock += dt) > 0.1) { clock = 0; s.read('a', 'A stone on top, and the same push from the side'); s.read('b', tip > 0.1 ? 'Left they only turn at the corners, right one would have to stretch' : 'Four on the left, five on the right'); s.read('c', 'A square, and a square made of two triangles'); s.read('d', tip > 1 ? 'The square has folded flat, the triangles have not moved' : 'Which one gives way?'); } return;
      }
      const isB = p.what === 'bridge';
      if (isB) {
        if (!p.brace) { if (sag < 1.12) { vs += (0.25 + p.load * 0.05) * dt; sag = Math.min(1.12, sag + vs * dt); } } else { sag = 0; vs = 0; }
        const x = pos * (n / 2) * L, u = clamp((x + (n / 2) * L) / L, 0, n), W1 = p.load * 9.81, loads = []; for (let i = 1; i < n; i++) loads.push([i, 0, -20]); for (const [dx, part] of [[-0.55, 0.65], [0.65, 0.35]]) { const a = clamp(u + dx / L, 0, n - 1e-6), i = Math.floor(a), f = a - i; loads.push([i, 0, -W1 * part * (1 - f)], [i + 1, 0, -W1 * part * f]); } F = forceB(loads); top = worst(B, F); const big = Math.max(420, ...top); let hidden = 0;
        B.forEach(([a, b, kind], i) => { const A = node(a), D = node(b); for (const k of [0, 1]) { const z = k ? ZB : -ZB; if (!p.brace && kind === 'diag') { barsB.m.hide(i * 2 + k); hidden++; } else { const g = p.brace ? F[i] / big : 0; barsB.put(i * 2 + k, [A[0], A[1], z], [D[0], D[1], z], g, (kind === 'low' || kind === 'top' || kind === 'end' ? 0.05 : 0.036) + 0.05 * Math.min(1, Math.abs(g))); } } }); barsB.m.done(); for (let i = 0; i < P.length; i++) for (const k of [0, 1]) { const [X, Y] = node(i); barsB.nodes.at(i * 2 + k, X, Y, k ? ZB : -ZB, 1.05); } barsB.nodes.show(P.length * 2); barsB.nodes.done(); void hidden;
        q2.identity(); for (let i = 0; i <= n; i++) { const [X, Y] = node(i); cross.turn(i, X, Y - 0.02, 0, 1, q2); } for (let i = 1; i < n; i++) { const [X, Y] = node(T(i)); cross.turn(n + i, X, Y, 0, [0.7, 0.6, 1], q2); } cross.done(); planks.forEach((m, i) => { const a = node(i), b = node(i + 1); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.08, 0); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); }); const a = node(Math.min(n - 1, Math.floor(u))), b = node(Math.min(n, Math.floor(u) + 1)), f = u - Math.min(n - 1, Math.floor(u)); lorry.position.set(x, a[1] + (b[1] - a[1]) * f + 0.13, 0); lorry.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) * 0.8; if (driving) lorry.roll?.(dt * 0.2 * (n / 2) * L);
      } else {
        const u = clamp(0.6 + ((pos + 1) / 2) * (NJ - 0.7), 0.3, NJ - 0.05), i = Math.floor(u), f = u - i, W1 = p.lift * 9.81, loads = C.map((_, k) => [k, 0, -1.2]); loads.push([heavy, 0, -120], [low[i], 0, -W1 * (1 - f)], [low[Math.min(NJ, i + 1)], 0, -W1 * f]); F = forceC(loads); top = worst(K, F); const big = Math.max(260, ...top); K.forEach(([a, b, kind], j) => { for (const k of [0, 1]) { const z = (k ? 1 : -1) * ZC, g = F[j] / big; barsC.put(j * 2 + k, [...C[a], z], [...C[b], z], g, (kind === 'mast' ? 0.03 : 0.024) + 0.05 * Math.min(1, Math.abs(g))); } }); barsC.m.done(); C.forEach((o, j) => { for (const k of [0, 1]) barsC.nodes.at(j * 2 + k, o[0], o[1], (k ? 1 : -1) * ZC, 0.62); }); barsC.nodes.show(C.length * 2); barsC.nodes.done();
        const x = W + u * J, yh = 1.55 + 0.25 * Math.sin(pos * 3), sw = driving ? -0.1 : 0; trolley.position.set(x, YJ - 0.12, 0); crate.position.set(x + sw, yh, 0); crate.visible = p.lift > 0; crate.scale.setScalar(0.7 + p.lift * 0.05); cable.set([[x, YJ - 0.15, 0], [x + sw * 0.9, yh + 0.27, 0]]);
      }
      if ((clock += dt) < 0.1) return; clock = 0; const bad = isB && !p.brace; s.read('a', isB ? `Lorry of ${p.load} t` : `${fmt(p.lift, 1)} t on the hook, ballast 12 t`); s.read('b', bad ? 'Unhurt, but nothing holds the corners' : `Up to ${fmt(top[0] / 9.81)} t of push (orange) and ${fmt(top[1] / 9.81)} t of pull (blue)`); s.read('c', bad ? 'A row of squares' : 'Triangles from end to end'); s.read('d', bad ? 'Without diagonals the bridge folds' : isB ? 'Above everything is squeezed, below everything is stretched' : 'The arm hangs from its upper bars and leans on its lower ones');
    },
    chart(ctx, w, h, c) {
      if (p.what === 'frame' || (p.what === 'bridge' && !p.brace)) { const { mx, my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmax: 3, ymax: 1, c, series: [] }); head(ctx, 'how far each frame leans', 52, c); void mx; const v0 = p.what === 'frame' ? tip / 1.2 : sag / 1.12; [['squares', v0, c.hot], ['triangles', 0.012, c.good]].forEach(([q0, val, col], i) => { const x = 60 + i * (w / 2 - 20); ctx.fillStyle = col; ctx.fillRect(x, my(val), w / 4, my(0) - my(val)); label(ctx, q0, x + w / 8, h - 12, { color: c.muted, size: 11, align: 'center' }); }); return; }
      const list = F.map((f, i) => [f / 9.81, (p.what === 'bridge' ? B : K)[i][2]]), max = Math.max(20, ...list.map((o) => Math.abs(o[0]))), { my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmax: 1, ymin: -max, ymax: max, c, grid: 2, series: [] }), bw = (w - 66) / list.length; list.forEach(([f], i) => { ctx.fillStyle = f < 0 ? c.warn : c.cold; ctx.fillRect(48 + i * bw + 1, Math.min(my(0), my(-f)), Math.max(1.5, bw - 2), Math.abs(my(f) - my(0))); }); head(ctx, w > 480 ? 'force in every bar (tonnes)' : 'force in every bar (t)', 52, c); label(ctx, 'push', w - 74, 12, { color: c.warn, size: 11.5, weight: 600 }); label(ctx, 'pull', w - 40, 12, { color: c.cold, size: 11.5, weight: 600 }); ticksY(ctx, my, 43, [Math.round(max / 2), 0, -Math.round(max / 2)], '', c);
    },
  };
}

// ---------- 3. leaning tower ----------

// 1 unit = 8 m. Tower of Pisa: 14,500 tonnes on a ring-shaped foundation 19.6 m wide, centre of mass 22.6 m above it.
/** Tilt of the foundation, [year, degrees to the south]: up to 1360 worked out from the shape of the walls (Burland et al. 2003), measured in 1817 and 1990, in between a rough guide. At first it leaned a trace to the north. */
const TILT = [[1173, 0], [1178, -0.1], [1272, -0.2], [1278, 0.6], [1360, 1.6], [1550, 3.6], [1817, 5.0], [1911, 5.2], [1990, 5.5], [1999, 5.5], [2001, 5.0], [2022, 5.0]];

function pisa(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 1 / 8, FR = 9.8 * U, HM = 22.6 * U, marble = '#ece5d6', stone = { tex: 'stone', texSize: 0.5 }; const soil = s.group(); root.add(soil);
  // Ground cut open: turf, silt, soft clay. On rock it is all grey.
  const FZ = 1.27, layer = (y, h, name, o = {}, notch = 0) => { const g = s.group(s.box(9.2, h, 2.3 + (notch ? 0 : FZ), name, { at: [0, y - h / 2, notch ? -1.15 : (FZ - 2.3) / 2], r: 0, ...o })); if (notch) for (const k of [-1, 1]) g.add(s.box(4.6 - FR - 0.03, h, FZ, name, { at: [(k * (4.6 + FR + 0.03)) / 2, y - h / 2, FZ / 2], r: 0, ...o })); if (notch && h > 0.35) g.add(s.box(FR * 2 + 0.06, h - 0.33, FZ, name, { at: [0, y - h + (h - 0.33) / 2, FZ / 2], r: 0, ...o })); soil.add(g); return g; }; // the front is cut away, with a notch for the foundation
  const layers = [layer(0.03, 0.07, 'grass', {}, 1), layer(-0.04, 0.75, 'sand', { tex: 'soil', texSize: 1.6 }, 1), layer(-0.79, 0.9, '#7f8a86', { tex: 'soil', texSize: 2.4 })], bed = layer(0.02, 1.71, 'rock', { texSize: 2 }, 1); root.position.y = 1.28;
  const pivot = s.group(), body = s.group(); pivot.add(body); root.add(pivot); const add = (m) => { body.add(m); return m; };
  add(s.cyl(FR, 0.37, '#b9ad99', { at: [0, 0.185, 0], ...stone, seg: 72 })); add(s.cyl(0.99, 0.09, marble, { at: [0, 0.41, 0], ...stone, seg: 72 })); add(s.cyl(0.92, 1.36, marble, { at: [0, 1.13, 0], ...stone, seg: 72 }));
  const Y1 = 1.83, HF = 0.735, col = s.many(new THREE.CylinderGeometry(0.024, 0.028, 1, 10), 30 * 6 + 15 + 12, marble, { rough: 0.6 }), arc = s.many(new THREE.TorusGeometry(0.095, 0.019, 6, 12, PI), 30 * 6, marble, { rough: 0.6 }), big = s.many(new THREE.TorusGeometry(0.185, 0.024, 6, 14, PI), 15, marble, { rough: 0.6 }), caps = s.many(new THREE.BoxGeometry(0.075, 0.035, 0.075), 30 * 6 + 15, marble); body.add(col.mesh, arc.mesh, big.mesh, caps.mesh);
  const q = new THREE.Quaternion(), YA = new THREE.Vector3(0, 1, 0); let ci = 0, ai = 0, ki = 0; const ring = (y, h, nr, r, arcs, ar) => { for (let i = 0; i < nr; i++) { const a = (i / nr) * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; col.turn(ci++, x, y + h / 2, z, [ar > 0.15 ? 1.5 : 1, h, ar > 0.15 ? 1.5 : 1], q.setFromAxisAngle(YA, a)); caps.turn(ki++, x, y + h, z, ar > 0.15 ? 1.4 : 1, q); const b = a + PI / nr; if (arcs === arc) arc.turn(ai++, Math.sin(b) * r, y + h + 0.015, Math.cos(b) * r, 1, q.setFromAxisAngle(YA, b)); else big.turn(i, Math.sin(b) * r, y + h + 0.015, Math.cos(b) * r, 1, q.setFromAxisAngle(YA, b)); } };
  ring(0.46, 0.95, 15, 0.935, big, 0.2); const floors = [], bells = s.group(); body.add(bells); for (let f = 0; f < 6; f++) { const y = Y1 + f * HF; floors.push(add(s.group(s.cyl(1.0, 0.07, marble, { at: [0, y, 0], ...stone, seg: 72 }), s.cyl(0.74, HF - 0.05, '#d8cebb', { at: [0, y + HF / 2, 0], ...stone, seg: 56 })))); ring(y + 0.035, HF * 0.62, 30, 0.93, arc, 0.1); } const Y7 = Y1 + 6 * HF; floors.push(add(s.cyl(1.0, 0.08, marble, { at: [0, Y7, 0], ...stone, seg: 72 }))); bells.add(s.cyl(0.66, 0.86, marble, { at: [0, Y7 + 0.46, 0], ...stone, seg: 56 }), s.cyl(0.74, 0.07, marble, { at: [0, Y7 + 0.92, 0], ...stone, seg: 56 }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, m = s.extrude([[-0.13, 0], [0.13, 0], [0.13, 0.42], [0.09, 0.53], [0, 0.57], [-0.09, 0.53], [-0.13, 0.42]], 0.05, '#3a342c', { cast: false }); m.position.set(Math.sin(a) * 0.645, Y7 + 0.1, Math.cos(a) * 0.645); m.rotation.y = a; bells.add(m); const bell = s.lathe([[0.075, 0], [0.055, 0.03], [0.045, 0.1], [0.02, 0.14], [0, 0.145]], 'copper', { at: [Math.sin(a) * 0.675, Y7 + 0.36, Math.cos(a) * 0.675], seg: 20 }); bells.add(bell); } const door = s.extrude([[-0.11, 0], [0.11, 0], [0.11, 0.38], [0, 0.47], [-0.11, 0.38]], 0.05, '#3a2c20', { at: [0.28, 0.46, 0.9] }); door.rotation.y = 0.3; add(door); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; col.turn(ci++, Math.sin(a) * 0.72, Y7 + 0.44, Math.cos(a) * 0.72, [0.8, 0.8, 0.8], q.identity()); } col.done(); arc.done(); big.done(); caps.done(); void Y7;
  const heavy = s.ball(0.12, 'hot', { cast: false }), halo = s.ring(0.19, 0.016, 'hot', { cast: false }); root.add(heavy, halo); const plumb = s.rope(1, 'hot', { r: 0.018, cast: false }), foot = s.ring(0.09, 0.014, 'hot', { rot: [PI / 2, 0, 0], cast: false }); root.add(plumb.bodies.mesh, plumb.joints.mesh, foot); s.label('centre of mass', () => root.visible && !fell && story < 0 && heavy, { side: 'left', tone: 'hot' }); const span = s.rope(1, 'good', { r: 0.03, cast: false }); root.add(span.bodies.mesh, span.joints.mesh); s.label('base', () => root.visible && !fell && story < 0 && [-FR - 0.05, 1.4, 1.3], { side: 'left', tone: 'good' });
  const ups = Array.from({ length: 9 }, () => { const a = s.arrow('physics', { r: 0.04 }); root.add(a); return a; }); s.label('push of the ground', () => root.visible && !fell && [ups[8].position.x, 0.5, 1.4], { side: 'right', tone: 'physics' });
  const drills = s.group(); root.add(drills); for (const z of [-0.5, 0, 0.5]) { const t = s.group(s.cyl(0.035, 2.5, 'steel', { at: [0, 0, 0] }), s.cyl(0.05, 0.3, 'iron', { top: 0.02, at: [0, -1.3, 0], rot: [PI, 0, 0] }), s.box(0.26, 0.3, 0.2, 'orange', { at: [0, 1.05, 0] })); t.position.set(-1.72, 0.15, z); t.rotation.z = 0.98; drills.add(t); } const crumbs = s.many('ball', 40, 'soil', { r: 0.045 }); root.add(crumbs.mesh); const heap = s.blob(0.3, 'soil', { bump: 0.2, squash: [1.4, 0.5, 1.1], at: [-3.3, 0.02, 0.3] }); drills.add(heap);
  for (const [x, z, h] of [[-3.7, -1.7, 1.1], [3.9, -1.7, 0.95], [3.5, 0.6, 0.55]]) { const o = tree(s, { h, kind: 'round', seed: Math.round(h * 20) }); o.position.set(x, 0.03, z); root.add(o); }
  /** Shows the tower as far as it had been built: n galleries, and the bell chamber from 7 on. */
  const built = (n) => { floors.forEach((m, i) => { m.visible = i < n || (i === 6 && n >= 6); }); bells.visible = n >= 7; const k = Math.min(6, n); arc.show(30 * k); caps.show(15 + 30 * k); col.show(n >= 7 ? 207 : 15 + 30 * k); }; let story = -1, year = 2100; const yearTag = s.label('', () => root.visible && story >= 0 && [1.35, 5.4, 0], { side: 'right', tone: 'warn' }), tiltAt = (y) => { const i = TILT.findIndex((o) => o[0] > y); if (i < 1) return TILT.at(i < 0 ? -1 : 0)[1]; const [a, b] = [TILT[i - 1], TILT[i]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); };
  let theta = 5.5, phi = 0, w = 0, fell = 0, dig = -1, clock = 0, creep = 0; const deg = PI / 180, limit = () => (p.rock ? 23.4 : 6.1);
  const world = (x, y) => { const c = Math.cos(-theta * deg), n = Math.sin(-theta * deg); if (p.rock) { const d = x - FR; return [FR + d * c - y * n, d * n + y * c - 0.33]; } return [x * c - y * n, x * n + y * c - 0.33]; };
  s.anchor('mass', () => root.visible && heavy.visible && [heavy.position.x + 0.08, heavy.position.y + 1.28, 0.95]); s.anchor('plumb', () => root.visible && !fell && [heavy.position.x, 1.5, 1.06]); s.anchor('edge', () => root.visible && !fell && [world(FR, 0.2)[0], world(FR, 0.2)[1] + 1.28, FZ + 0.05]); s.anchor('clay', () => root.visible && [1.0, 0.72, FZ + 0.05]); s.anchor('drills', () => root.visible && drills.visible && [-1.9, 1.65, 0.5]);
  const rest = () => { phi = w = fell = creep = 0; };
  return {
    root, start() { theta = p.lean; rest(); dig = -1; clock = 1; story = -1; year = 2100; built(7); }, tilt() { theta = p.lean; if (dig < 0) rest(); if (story >= 0) { story = -1; year = 2100; built(7); } }, years() { rest(); dig = -1; s.set('rock', false); story = 0; }, dig() { this.start(); dig = 0; s.set('rock', false); s.set('lean', 5.5); theta = 5.5; }, drive() {},
    update(dt) {
      for (const m of layers) m.visible = !p.rock; bed.visible = p.rock; if (dig >= 0) { dig += dt; if (dig < 8) { theta = 5.5 - 0.5 * clamp((dig - 1) / 6.5, 0, 1); } else if (dig > 14) { s.set('lean', 5); dig = -1; } } drills.visible = dig >= 0; for (let i = 0; i < 40; i++) { const u = ((dig * 0.35 + i / 40) % 1), z = ((i % 3) - 1) * 0.5; if (dig >= 0 && dig < 8) crumbs.at(i, -0.75 - u * 1.9, -0.5 + u * 1.27 + 0.02 * (i % 4), z + 0.03 * (i % 5), 0.8 + (i % 3) * 0.3); else crumbs.hide(i); } crumbs.done();
      if (story >= 0) { // building stops twice, for almost a century each time
        story += dt; year = story < 1 ? 1173 : story < 2.2 ? 1173 + 5 * (story - 1) / 1.2 : story < 4 ? 1178 + 94 * (story - 2.2) / 1.8 : story < 5.4 ? 1272 + 6 * (story - 4) / 1.4 : story < 7 ? 1278 + 82 * (story - 5.4) / 1.6 : story < 8 ? 1360 + 12 * (story - 7) : Math.min(2022, 1372 + 650 * (story - 8) / 5); theta = tiltAt(year); built(year < 1174 ? 0 : year < 1177 ? 1 : year < 1272.5 ? 3 : year < 1275 ? 4 : year < 1277.5 ? 5 : year < 1361 ? 6 : 7); yearTag.set(fmt(year)); if (story > 17) this.start(); }
      if (theta > limit()) { creep += dt; if (creep > 0.8) { w += (p.rock ? 0.17 : 0.1) * (0.25 + Math.sin(phi + 0.1) * 3) * dt; phi = Math.min(PI / 2 - theta * deg - 0.05, phi + w * dt); if (phi > 0.12) fell = fell || 0.001; } } if (fell) { fell += dt; if (fell > 9) { s.set('lean', 5.5); this.start(); } }
      const E = world(FR, 0); pivot.position.set(E[0], E[1], 0); pivot.rotation.z = -phi; const C0 = world(0, 0); body.position.set(C0[0] - E[0], C0[1] - E[1], 0); body.rotation.z = -theta * deg;
      const [gx, gy] = world(0, HM), cf = Math.cos(-phi), sf = Math.sin(-phi), mx = E[0] + (gx - E[0]) * cf - (gy - E[1]) * sf, my = E[1] + (gx - E[0]) * sf + (gy - E[1]) * cf; heavy.position.set(mx, my, 1.02); halo.position.copy(heavy.position); plumb.set([[mx, my, 1.02], [mx, 0.06, 1.02]]); foot.position.set(mx, 0.065, 1.02); span.set([[...world(-FR, 0.37), FZ + 0.04], [...world(FR, 0.37), FZ + 0.04]]); const seen = phi < 1.25 && story < 0; heavy.visible = halo.visible = foot.visible = seen; plumb.show(seen); span.show(seen && !fell);
      // Pressure under a round base: weight / area, more on the low side: 1 + 4 e / R at its edge.
      const e = (HM * Math.tan(theta * deg)) / FR; ups.forEach((a, i) => { const x = ((i - 4) / 4) * FR * 0.94, k = p.rock ? (theta < 0.3 ? 1 : i === 8 ? 4 : 0) : Math.max(0, 1 + 4 * e * (x / FR)), y = world(x, 0)[1]; a.set([x, y - 0.05 - k * 0.36, FZ + 0.08], [x, y - 0.03, FZ + 0.08]); if (fell) a.visible = false; });
      if ((clock += dt) < 0.1) return; clock = 0; const off = 22.6 * Math.tan(theta * deg), press = 143e6 / (PI * 9.8 ** 2 - PI * 2.25 ** 2) / 1000; const raw = year < 1372; s.read('a', raw ? 'Still being built, on a base 19.6 m wide' : '14,500 t on a base 19.6 m wide'); s.read('b', raw ? 'Not yet under the full weight' : `Low side ${fmt(press * (1 + (4 * off) / 9.8))} kPa, high side ${fmt(Math.max(0, press * (1 - (4 * off) / 9.8)))} kPa`); s.read('c', `${fmt(Math.abs(9.8 * Math.cos(theta * deg) - 22.6 * Math.sin(theta * deg)), 1)} m ${theta < 23.4 ? 'inside' : 'outside'} the edge of the base${year < 2100 ? `, in ${Math.round(year)}` : ''}`); s.read('d', fell ? 'It has tipped over' : theta > limit() ? (p.rock ? 'The plumb line has left the base' : 'It topples: the soft clay cannot hold it any longer') : p.rock ? 'The plumb line meets the base: it stands' : theta > 5.7 ? 'On this soft clay it is close to toppling' : theta < 4.5 ? 'It stands, and the clay slowly gives way' : 'It stands, and the clay holds just enough');
    },
    chart(ctx, w1, h, c) {
      const data = TILT, { mx, my } = plot(ctx, { x: 44, y: 20, w: w1 - 62, h: h - 46, xmin: 1150, xmax: 2030, ymax: 8, c, series: [{ data: [[1150, 6.1], [2030, 6.1]], color: c.bad, width: 1.5, dash: [5, 4] }, { data, color: c.accent, width: 3 }] }); head(ctx, w1 > 480 ? 'tilt of the foundation since 1173 (degrees, roughly)' : 'tilt since 1173 (degrees)', 48, c); label(ctx, 'here it would topple', mx(1160), my(6.1) - 5, { color: c.bad, size: 10.5 }); ticksY(ctx, my, 39, [0, 2, 4, 6, 8], '', c); ticksX(ctx, mx, h - 12, w1 > 480 ? [1200, 1400, 1600, 1800, 2000] : [1200, 1600, 2000], '', c); dot(ctx, mx(story >= 0 ? year : 2010), my(Math.min(8, theta)), theta > limit() ? c.hot : c.good);
    },
  };
}
