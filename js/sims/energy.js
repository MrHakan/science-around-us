// Energy changes its form but the total stays the same: a roller coaster on real rails, a bouncing ball, and a
// look inside the ball. Friction and squashing move energy into heat; the glass column always stays equally full.
import { fmt, clamp, lerp, label } from '../kit.js';
import { person, tree } from '../sim/props.js';

const G = 9.81, U = 0.1; // coaster: one scene unit is 10 metres
const BALLS = { super: { name: 'bouncy ball', e: 0.9, m: 0.045, c: 'violet' }, tennis: { name: 'tennis ball', e: 0.74, m: 0.058, c: 'yellow' }, clay: { name: 'lump of clay', e: 0.12, m: 0.08, c: 'brown' } }; // e: speed after a bounce ÷ speed before

export default {
  id: 'energy',
  label: 'A roller coaster and a bouncing ball, each with a glass column that shows height, motion and heat energy',
  shadow: 8,
  views: {
    home: { from: [1.9, 4.4, 11.8], at: [0.4, 1.45, 0] },
    top: { from: [-2.9, 4.6, 5.8], at: [-2.9, 2.1, -0.4] },
    hill: { from: [0.6, 3.3, 7.6], at: [-0.7, 1.75, 0] },
    bounce: { from: [0.8, 2.3, 9.4], at: [0.1, 1.6, 0] },
    inside: { from: [0.9, 2.3, 7.4], at: [0.45, 1.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'coaster', options: [{ value: 'coaster', label: 'Roller coaster', view: 'home' }, { value: 'bounce', label: 'Bouncing ball', view: 'bounce' }, { value: 'inside', label: 'Inside the ball', view: 'inside' }] },
    start: { label: 'Start height', min: 15, max: 35, step: 1, value: 30, unit: 'm', digits: 0, when: (p) => p.mode === 'coaster' },
    hill: { label: 'Second hill', min: 10, max: 38, step: 1, value: 24, unit: 'm', digits: 0, when: (p) => p.mode === 'coaster' },
    rub: { label: 'Friction', min: 0, max: 0.1, step: 0.01, value: 0.03, digits: 2, when: (p) => p.mode === 'coaster' },
    mass: { label: 'Mass of the train', min: 500, max: 2000, step: 100, value: 1000, unit: 'kg', digits: 0, when: (p) => p.mode === 'coaster' },
    ball: { label: 'Ball', value: 'tennis', options: [{ value: 'super', label: 'Bouncy ball' }, { value: 'tennis', label: 'Tennis ball' }, { value: 'clay', label: 'Lump of clay' }], when: (p) => p.mode !== 'coaster' },
    height: { label: 'Drop height', min: 0.5, max: 3, step: 0.1, value: 2.5, unit: 'm', digits: 1, when: (p) => p.mode === 'bounce' },
  },
  actions: { go: { label: 'Start the train', primary: true }, drop: 'Drop the ball' },
  readouts: { a: 'Height and motion', b: 'Heat', c: 'What happens' },
  notes: {
    level: { title: 'What is left to climb with', text: 'The blue line sinks as friction makes heat. The train can never get above it.' },
    peak: { title: 'Lower every time', text: 'Each bounce returns only a part of the energy. The rest stays behind as heat.' },
    beads: { title: 'Tiny parts of the ball', text: 'Drawn far too big and far too few. When they jiggle more, the ball is warmer.' },
  },
  anchors: ['train', 'starttop', 'second', 'valley', 'heat', 'motion', 'column', 'ball', 'contact'],
  chart: { height: 120, label: 'Height, motion and heat energy, stacked, against time' },

  build(s) {
    const { p } = s, col = column(s), scenes = { coaster: coaster(s, col), bounce: bounce(s, col), inside: inside(s, col) };
    s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; col.move(v); scenes[v].again(); }, start: () => scenes.coaster.rebuild(), hill: () => scenes.coaster.rebuild(), rub: () => scenes.coaster.again(), mass: () => scenes.coaster.again(), ball: () => { scenes.bounce.again(); scenes.inside.again(); }, height: () => scenes.bounce.again() },
      act: { go() { s.set('mode', 'coaster'); scenes.coaster.again(); }, drop() { if (p.mode === 'coaster') s.set('mode', 'bounce'); scenes[p.mode].again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart: (ctx, w, h, c) => col.chart(ctx, w, h, c),
    };
  },
};

// ---------- the glass column and the chart, shared by all scenes ----------

function column(s) {
  const g = s.add(s.group()), H = 3, NAMES = [['height', 'accent'], ['motion', 'yellow'], ['heat', 'red']]; g.add(s.box(0.62, H, 0.62, 'glass', { opacity: 0.2, at: [0, H / 2 + 0.06, 0], cast: false }), s.box(0.8, 0.08, 0.8, 'wood', { at: [0, 0.03, 0], r: 0.02 }), s.box(0.7, 0.03, 0.7, 'steel', { at: [0, H + 0.07, 0] }));
  const parts = NAMES.map(([, c]) => { const b = s.box(0.54, 1, 0.54, c); g.add(b); return b; }), mid = [0, 0, 0], val = [1, 0, 0], data = []; let t0 = 0, last = -1, seen = [0, 0, 0];
  NAMES.forEach(([n, c], i) => s.label(n, () => val[i] > 0.045 && [g.position.x + 0.36, mid[i], g.position.z + 0.3], { side: 'right', tone: { accent: 'accent', yellow: 'warn', red: 'hot' }[c] }));
  s.anchor('column', () => [g.position.x, H * 0.97, g.position.z + 0.32]); s.anchor('heat', () => val[2] > 0.02 && [g.position.x, mid[2], g.position.z + 0.32]); s.anchor('motion', () => val[1] > 0.02 && [g.position.x, mid[1], g.position.z + 0.32]);
  return {
    move(mode) { g.position.set(...{ coaster: [5.2, 0, 0.5], bounce: [3.5, 0, 0], inside: [2.75, 0, 0] }[mode]); },
    clear() { data.length = 0; t0 = 0; last = -1; },
    set(dt, a, b, c) { // shares of the starting energy; from bottom to top: heat, motion, height
      val[0] = a; val[1] = b; val[2] = c; let y = 0.07; for (const i of [2, 1, 0]) { const h = Math.max(0.001, val[i] * (H - 0.03)); parts[i].visible = val[i] > 0.002; parts[i].scale.y = h; parts[i].position.y = y + h / 2; mid[i] = y + h / 2; y += h; }
      t0 += dt; if (t0 - last > 0.05) { last = t0; data.push([t0, c, b + c, a + b + c]); if (data.length > 1200) data.shift(); }
    },
    chart(ctx, w, h, c) {
      const X0 = 16, X1 = w - 74, Y = (v) => h - 20 - v * (h - 32), t1 = Math.max(12, t0), X = (t) => X0 + (t / t1) * (X1 - X0); if (data.length > 1) {
        const band = (lo, hi, color) => { ctx.fillStyle = color; ctx.globalAlpha = 0.85; ctx.beginPath(); data.forEach((d, i) => ctx[i ? 'lineTo' : 'moveTo'](X(d[0]), Y(hi(d)))); for (let i = data.length - 1; i >= 0; i--) ctx.lineTo(X(data[i][0]), Y(lo(data[i]))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
        band(() => 0, (d) => d[1], c.hot); band((d) => d[1], (d) => d[2], c.warn); band((d) => d[2], (d) => d[3], c.accent); }
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, Y(0)); ctx.lineTo(X1, Y(0)); ctx.moveTo(X0, Y(1)); ctx.lineTo(X1, Y(1)); ctx.stroke();
      label(ctx, 'height', X1 + 8, Y(0.8), { color: c.accent, size: 12 }); label(ctx, 'motion', X1 + 8, Y(0.47), { color: c.warn, size: 12 }); label(ctx, 'heat', X1 + 8, Y(0.12), { color: c.hot, size: 12 }); label(ctx, 'time →', X1, h - 5, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the roller coaster ----------

/** Lawn, trees, and the platform where the ride ends. */
function fairground(s, root) {
  const lawn = s.disc(1, 'grass', { rough: 1, at: [0.2, 0.004, -0.1], texSize: 1.3 }); lawn.geometry.scale(7.2, 3.5, 1); root.add(lawn);
  for (const [x, z, h, seed, kind] of [[-5.6, -1.5, 1.5, 1, 'round'], [-3.6, -2.5, 1.15, 4, 'round'], [1.2, -2.6, 1.3, 2, 'round'], [2.3, -2.2, 0.95, 6, 'pine'], [0.5, -2.3, 0.8, 3, 'pine'], [-1.6, -2.7, 1.0, 5, 'pine']]) { const q = tree(s, { h, seed, kind }); q.position.set(x, 0, z); root.add(q); }
  const hut = s.group(s.box(1.5, 0.34, 0.5, 'planks', { at: [0, 0.17, 0], texSize: 0.8 }), s.extrude([[-0.42, 0], [0.42, 0], [0.36, 0.05], [0, 0.2], [-0.36, 0.05]], 1.7, 'red', { rot: [0, Math.PI / 2, 0], at: [0, 1.02, 0], bevel: 0.01, rough: 0.5 })); for (const x of [-0.68, 0.68]) for (const z of [-0.2, 0.2]) hut.add(s.cyl(0.02, 0.7, 'white', { at: [x, 0.68, z] })); for (const [x, c, h] of [[-0.3, 'violet', 0.34], [0.15, 'green', 0.36]]) { const q = person(s, { h, shirt: c, hairstyle: x < 0 ? 'long' : 'short' }); q.position.set(x, 0.34, 0.08); hut.add(q); }
  hut.position.set(3.85, 0, -0.62); root.add(hut);
}

/** One wagon of the train, 0.46 long, wheels on the rails at y = 0.03: tub, two seats with a lap bar, and riders with their arms up. The first one has a pointed nose. */
function wagon(s, i) {
  const g = s.group(), c = i ? 'accent' : 'orange', gloss = { rough: 0.3 };
  g.add(s.loft([{ at: [-0.23, 0.14, 0], r: [0.04, 0.1] }, { at: [-0.21, 0.145, 0], r: [0.075, 0.135] }, { at: [0.0, 0.14, 0], r: [0.08, 0.145] }, { at: [0.17, 0.13, 0], r: [0.07, 0.14] }, ...(i ? [{ at: [0.215, 0.125, 0], r: [0.045, 0.11] }] : [{ at: [0.27, 0.115, 0], r: [0.045, 0.1] }, { at: [0.33, 0.105, 0], r: [0.012, 0.03] }])], c, { power: 4, seg: 36, ...gloss }));
  g.add(s.box(0.36, 0.02, 0.292, 'white', { at: [-0.02, 0.13, 0], r: 0.008, ...gloss }), s.box(0.27, 0.05, 0.24, '#2d2c2a', { at: [-0.06, 0.205, 0], r: 0.015 }), s.box(0.4, 0.025, 0.12, 'iron', { at: [0, 0.058, 0] }));
  for (const z of [-0.12, 0.12]) for (const x of [-0.15, 0.14]) g.add(s.cyl(0.032, 0.03, 'black', { rot: [Math.PI / 2, 0, 0], at: [x, 0.052, z] }), s.cyl(0.015, 0.034, 'steel', { rot: [Math.PI / 2, 0, 0], at: [x, 0.052, z] }));
  for (const z of [-0.068, 0.068]) {
    g.add(s.sculpt([{ limb: [[-0.145, 0.2, 0], [-0.175, 0.37, 0]], r: [0.022, 0.02], flat: [1, 1, 2.4] }, { limb: [[-0.176, 0.4, -0.012], [-0.176, 0.4, 0.012]], r: [0.02, 0.02] }], '#3a3836', { cell: 0.009, melt: 0.02, at: [0, 0, z] }));
    const up = i === 1 || z > 0, cloth = [['green', 'yellow'], ['violet', 'red'], ['yellow', 'teal']][i][z > 0 ? 0 : 1], arm = (k) => (up ? [{ limb: [[-0.085, 0.31, k * 0.04], [-0.06, 0.385, k * 0.058]], r: [0.014, 0.011] }, { limb: [[-0.06, 0.385, k * 0.058], [-0.045, 0.455, k * 0.05]], r: [0.011, 0.01], name: 'skin', melt: 0.004 }] : [{ limb: [[-0.085, 0.31, k * 0.04], [-0.03, 0.265, k * 0.05]], r: [0.014, 0.011] }, { limb: [[-0.03, 0.265, k * 0.05], [0.025, 0.285, k * 0.03]], r: [0.011, 0.01], name: 'skin', melt: 0.004 }]);
    g.add(s.sculpt([{ limb: [[-0.09, 0.22, 0], [-0.09, 0.305, 0]], r: [0.036, 0.04], flat: [0.9, 1, 1.15] }, ...arm(1), ...arm(-1), { ball: [-0.082, 0.375, 0], r: [0.036, 0.042, 0.033], name: 'skin', melt: 0.012 }, { ball: [-0.092, 0.392, 0], r: [0.038, 0.034, 0.036], name: z > 0 ? 'brown' : '#3a2a1e', melt: 0.004 }], cloth, { cell: 0.0085, melt: 0.02, at: [0, 0, z], rough: 0.8 }));
  }
  g.add(s.tube([[0.03, 0.2, -0.125], [0.0, 0.27, -0.125], [0.0, 0.275, -0.1], [0.0, 0.275, 0.1], [0.0, 0.27, 0.125], [0.03, 0.2, 0.125]], 0.009, 'steel', { seg: 50 }));
  return g;
}

function coaster(s, col) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), N = 240, rails = [-1, 1].map(() => s.rope(N, 'red', { r: 0.028 })), spine = s.rope(N, 'iron', { r: 0.045 }), ties = s.many(new THREE.BoxGeometry(0.04, 0.03, 0.3), 60, 'steel'), POSTS = 24, legs = s.many(new THREE.CylinderGeometry(0.024, 0.032, 1, 12).translate(0, 0.5, 0), POSTS * 5, 'white', { rough: 0.5 }), feet = s.many(new THREE.CylinderGeometry(0.07, 0.08, 0.05, 16), POSTS * 2, 'concrete'); for (const r of [...rails, spine]) root.add(r.bodies.mesh, r.joints.mesh); root.add(ties.mesh, legs.mesh, feet.mesh); fairground(s, root);
  const left = s.box(9.6, 0.04, 0.04, 'accent', { cast: false }), first = s.box(9.6, 0.028, 0.028, 'muted', { cast: false }); root.add(left, first); left.position.z = first.position.z = -0.3;
  const cars = [0, 1, 2].map((i) => { const g = wagon(s, i); root.add(g); return g; });
  // The track: hills and dips as smooth cosine waves, laid out along a gentle S so that it really is three-dimensional.
  let P = [], S = [], LEN = 1; const smooth = (a, b, t) => a + (b - a) * (1 - Math.cos(Math.PI * t)) / 2;
  const shape = (x) => { const k = [[-4.7, p.start], [-4.2, p.start], [-2.35, 3], [-0.15, p.hill], [1.75, 3], [3.0, 11], [4.0, 3], [4.7, 3]]; let i = 0; while (i < k.length - 2 && x > k[i + 1][0]) i++; return smooth(k[i][1], k[i + 1][1], clamp((x - k[i][0]) / (k[i + 1][0] - k[i][0]), 0, 1)); };
  function rebuild() {
    P = []; S = [0]; for (let i = 0; i < N; i++) { const x = -4.7 + (9.4 * i) / (N - 1); P.push(new THREE.Vector3(x, shape(x) * U, -0.95 * Math.sin((x + 0.4) * 0.62))); if (i) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); } LEN = S[N - 1];
    rails.forEach((r, j) => r.set(P.map((q, i) => { const d = P[Math.min(N - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]), n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar((j ? 1 : -1) * 0.12); return [q.x + n.x, q.y + 0.3, q.z + n.z]; }))); spine.set(P.map((q) => [q.x, q.y + 0.2, q.z]));
    for (let i = 0; i < 60; i++) { const f = frame((LEN * (i + 0.5)) / 60); ties.turn(i, f.at.x, f.at.y + 0.27, f.at.z, 1, f.q); } ties.done(); // Supports: two legs that lean against each other, a bar between them on tall ones, a brace to the next pair.
    const turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), beam = (i, a, b, k = 1) => { way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = way.length(); legs.turn(i, ...a, [k, l, k], turn.setFromUnitVectors(UP, way.divideScalar(l))); };
    let was = null; for (let i = 0; i < POSTS; i++) {
      const k = Math.round(4 + (i * (N - 9)) / (POSTS - 1)), q = P[k], d = P[k + 1].clone().sub(P[k - 1]).setY(0).normalize(), top = q.y + 0.17, out = 0.06 + top * 0.13, a = [q.x - d.z * out, 0, q.z + d.x * out], b = [q.x + d.z * out, 0, q.z - d.x * out], at = (p0, u) => [p0[0] + (q.x - p0[0]) * u, top * u, p0[2] + (q.z - p0[2]) * u];
      beam(i * 5, a, [q.x, top, q.z]); beam(i * 5 + 1, b, [q.x, top, q.z]); feet.at(i * 2, a[0], 0.025, a[2]); feet.at(i * 2 + 1, b[0], 0.025, b[2]); const now = top > 0.9 ? [at(a, 0.55), at(b, 0.55)] : null;
      if (now) beam(i * 5 + 2, now[0], now[1], 0.6); else legs.hide(i * 5 + 2); if (now && was) { beam(i * 5 + 3, was[0], now[0], 0.5); beam(i * 5 + 4, was[1], now[1], 0.5); } else { legs.hide(i * 5 + 3); legs.hide(i * 5 + 4); } was = now;
    } legs.done(); feet.done(); again();
  }
  const find = (d) => { d = clamp(d, 0, LEN); let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= d) a = m; else b = m; } return [a, (d - S[a]) / (S[a + 1] - S[a])]; };
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  function frame(d) { const [i, f] = find(d), at = P[i].clone().lerp(P[i + 1], f); X.copy(P[i + 1]).sub(P[i]).normalize(); Z.crossVectors(X, new THREE.Vector3(0, 1, 0)).normalize(); Y.crossVectors(Z, X); return { at, q: new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(X, Y, Z)), rise: X.y }; }
  let d = 0, v = 0, heat = 0, wait = 0, clock = 1, state = 'go', still = 0; const HEAD = 0.85;
  function again() { d = HEAD; v = 1.2; heat = 0; wait = 0; state = 'go'; still = 0; col.clear(); }
  const total = () => G * (P[0].y / U) + 0.72;
  s.anchor('train', () => root.visible && [cars[1].position.x, cars[1].position.y + 0.3, cars[1].position.z + 0.1]); s.anchor('starttop', () => root.visible && [-4.4, p.start * U + 0.3, P[5].z]); s.anchor('second', () => { if (!root.visible) return false; const q = P[Math.round(((4.7 - 0.15) / 9.4) * (N - 1))]; return [q.x, q.y + 0.32, q.z]; }); s.anchor('valley', () => root.visible && [-2.35, 0.62, P[Math.round((2.35 / 9.4) * (N - 1))].z]); s.anchor('level', () => root.visible && [0.9, left.position.y, -0.3]);
  s.label('start height', () => root.visible && [4.3, first.position.y, -0.3], { side: 'top', plain: true });
  rebuild();
  return {
    root, again, rebuild,
    update(dt) {
      if (state === 'go') { const n = 20, h = dt / n; for (let i = 0; i < n && state === 'go'; i++) {
        // Along the rails: gravity pulls downhill, friction always works against the motion and turns it into heat.
        const f = frame(d), cos = Math.sqrt(1 - f.rise ** 2), rub = p.rub * G * cos, flat = Math.abs(f.rise) <= p.rub * cos && Math.abs(v) < 0.02; if (flat) { v = 0; still += h; if (still > 1.5) state = 'stuck'; continue; }
        still = 0; v += (-G * f.rise - Math.sign(v) * rub) * h; const step = v * h * U; d += step; heat += rub * Math.abs(v * h);
        const left0 = total() - heat - G * (frame(d).at.y / U); if (left0 <= 0) { v = -Math.sign(f.rise || 1) * 0.001; } else if (Math.abs(v) > 0.4) v = Math.sign(v) * Math.sqrt(2 * left0); // keep the books exact
        if (d > LEN - 0.35) { state = 'end'; } if (d < HEAD - 0.05 && v < 0) { v = Math.abs(v) * 0.2 + 0.3; } } }
      else if ((wait += dt) > 5) again();
      cars.forEach((c, i) => { const f = frame(d - i * 0.5 + 0.15); c.position.set(f.at.x, f.at.y + 0.28, f.at.z); c.quaternion.copy(f.q); });
      const f = frame(d), E = total(), pe = (G * f.at.y) / U, ke = Math.max(0, E - heat - pe); col.set(state === 'go' ? dt : 0, pe / E, ke / E, heat / E);
      first.position.y = p.start * U + 0.28; left.position.y = Math.max(0.05, (E - heat) / G * U + 0.28);
      if ((clock += dt) < 0.1) return; clock = 0; const kj = (e) => fmt((e * p.mass) / 1000);
      s.read('a', `Height ${kj(pe)} kJ, motion ${kj(ke)} kJ (${fmt(Math.abs(v) * 3.6)} km/h)`); s.read('b', `${kj(heat)} kJ`); s.read('c', state === 'end' ? `Over the hill. Total still ${kj(E)} kJ` : state === 'stuck' ? 'Trapped between the hills' : v < -0.05 ? 'Too little energy: it rolls back' : `Total ${kj(E)} kJ all the way`);
    },
  };
}

// ---------- a ball that bounces along ----------

/** The white seam of a tennis ball of radius R: one closed curve that divides the felt into two equal pieces. */
const seam = (s, R, opts) => s.tube(Array.from({ length: 64 }, (_, i) => { const t = (i / 64) * Math.PI * 2, a = 0.72, b = 0.28, k = R * 1.002; return [k * (a * Math.cos(t) + b * Math.cos(3 * t)), k * (a * Math.sin(t) - b * Math.sin(3 * t)), k * 2 * Math.sqrt(a * b) * Math.sin(2 * t)]; }), R * 0.045, 'white', { closed: true, seg: 200, cast: false, ...opts });

function bounce(s, col) {
  const { p } = s, root = s.add(s.group()), R = 0.16, balls = Object.fromEntries(Object.entries(BALLS).map(([k, b]) => [k, k === 'clay' ? s.blob(R, b.c, { bump: 0.16, seed: 4, seg: 14 }) : k === 'tennis' ? s.ball(R, '#cddb45', { tex: 'fabric', texSize: 0.12, rough: 1 }) : s.ball(R, b.c, { rough: 0.2 })])); root.add(...Object.values(balls)); balls.tennis.add(seam(s, R)); balls.super.add(s.ring(R * 0.9, R * 0.13, '#f1a24a', { rot: [0.9, 0.3, 0], rough: 0.2 }));
  root.add(s.box(6.6, 0.12, 1.5, 'concrete', { at: [-0.45, 0.06, 0], r: 0.015 }), s.box(6.6, 0.004, 0.07, 'white', { at: [-0.45, 0.121, 0.5], cast: false, r: 0 })); const rule = s.group(s.box(0.16, 3.2, 0.03, 'panel', { at: [0, 1.72, 0] }), s.box(0.19, 3.23, 0.02, 'wood', { at: [0, 1.72, -0.012] }), s.box(0.4, 0.04, 0.24, 'wood', { at: [0, 0.14, 0] })); for (let i = 1; i <= 6; i++) rule.add(s.box(i % 2 ? 0.09 : 0.14, 0.012, 0.035, 'ink', { at: [i % 2 ? 0.03 : 0.008, 0.12 + i / 2, 0.005], cast: false })); rule.position.set(-3.6, 0, -0.3); root.add(rule); for (let i = 1; i <= 3; i++) s.label(`${i} m`, () => root.visible && [-3.66, 0.12 + i, -0.28], { side: 'left', plain: true });
  const trail = s.rope(420, 'accent', { r: 0.012 }); root.add(trail.bodies.mesh, trail.joints.mesh); const FLOOR = 0.12, tops = Array.from({ length: 7 }, () => s.label('', () => false, { side: 'top' })); let marks = [];
  let y = 0, v = 0, x = 0, heat = 0, rest = 0, pts = [], clock = 1, hits = 0, squash = 0; const E0 = () => G * p.height, ball = () => BALLS[p.ball];
  tops.forEach((l, i) => l.move(() => root.visible && marks[i] && marks[i][1] > 0.12 && [marks[i][0], FLOOR + marks[i][1] + 2 * R, 0]));
  const again = () => { y = p.height; v = 0; x = -2.7; heat = 0; rest = 0; hits = 0; squash = 0; marks = []; pts = []; col.clear(); };
  s.anchor('ball', () => root.visible ? [x, FLOOR + y + R, R] : undefined); s.anchor('peak', () => root.visible && marks[0] && [marks[0][0], FLOOR + marks[0][1] + R, 0.05]);
  return {
    root, again,
    update(dt) {
      const b = ball(), n = 10, h = dt / n, pace = Math.min(0.62, 4.9 / (Math.sqrt((2 * p.height) / G) * (1 + b.e) / (1 - b.e))); for (const [k, o] of Object.entries(balls)) o.visible = k === p.ball;
      for (let i = 0; i < n; i++) { if (rest) break; const before = v; v -= G * h; y += v * h; if (before > 0 && v <= 0 && hits) marks.push([x, y]); x += pace * h;
        if (y <= 0) { // the squashing keeps a part of the energy: speed after = e × speed before
          const vin = Math.sqrt(Math.max(0, 2 * (E0() - heat))), out = vin * b.e; heat += (vin * vin - out * out) / 2; y = 0; v = out; hits += 1; squash = 0.09; if (out < 0.28) { heat = E0(); v = 0; rest = 1e-6; } } }
      squash = Math.max(0, squash - dt); if (rest) rest += dt; if (rest > 6 || x > 2.7) again();
      const o = balls[p.ball], q = clamp(squash / 0.09, 0, 1) * (p.ball === 'clay' ? 0 : 0.3), flat = p.ball === 'clay' && hits ? 0.35 : 0; o.position.set(x, FLOOR + y + R * (1 - q - flat), 0); o.scale.set(1 + (q + flat) / 2, 1 - q - flat, 1 + (q + flat) / 2); o.rotation.z -= rest ? 0 : dt * 1.6; if (flat) o.rotation.z = 0;
      if (!rest && (!pts.length || Math.hypot(x - pts[pts.length - 1][0], y - pts[pts.length - 1][1]) > 0.035)) { pts.push([x, y]); if (pts.length > 418) pts.shift(); } if (pts.length > 1) trail.set(pts.map(([a, c]) => [a, FLOOR + c + R, 0])); trail.show(pts.length > 1);
      const pe = G * y, ke = rest ? 0 : Math.max(0, E0() - heat - pe); col.set(rest ? 0 : dt, pe / E0(), ke / E0(), heat / E0());
      if ((clock += dt) < 0.1) return; clock = 0; marks.slice(0, 7).forEach((m, i) => tops[i].set(`${fmt(m[1] * 100)} cm`));
      const J = (e) => fmt(e * b.m, 2); s.read('a', `Height ${J(pe)} J, motion ${J(ke)} J`); s.read('b', `${J(heat)} J, enough to warm the ball by ${fmt(heat / 1500, 3)} °C`); s.read('c', rest ? 'At rest: all its energy is now heat' : hits ? `Bounce ${hits}: it keeps ${fmt(b.e * b.e * 100)} % of its energy each time` : 'Falling: height turns into motion');
    },
  };
}

// ---------- inside the ball ----------

function inside(s, col) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), R = 0.95, rand = s.rng(8), X = -0.5, beads = []; root.add(s.box(5.2, 0.16, 2.4, 'concrete', { at: [0, 0.08, 0], r: 0.02 }));
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const a = 0.27, x = (i + (j % 2 ? 0.5 : 0) ) * a, y = j * a * 0.87, z = (k + (j % 2 ? 0.5 : 0)) * a; if (Math.hypot(x, y, z) < R - 0.1 && z < 0.3) beads.push([x, y, z, rand() * 6.28, rand() * 6.28, rand() * 6.28, rand.range(0.8, 1.25)]); }
  const many = s.many('ball', beads.length, 'white', { r: 0.085 }), tint = new THREE.Color(); root.add(many.mesh); const skin = s.mesh(new THREE.SphereGeometry(R, 48, 32, Math.PI * 0.86, Math.PI * 1.28), 'yellow', { side: 'double', opacity: 0.5 }); root.add(skin);
  const vel = s.arrow('accent', { r: 0.06 }); root.add(vel); const word = s.label('', () => root.visible && vel.visible && [X - R - 0.28, y0(), 0.2], { side: 'left', tone: 'accent' }); s.label('a hundred times slower, much enlarged', () => root.visible && [X + 0.35, 0.05, 1.3], { side: 'bottom', plain: true });
  const E = 1.75, SLOW = 0.42; let h = E, v = 0, heat = 0, press = 0, T = 0, rest = 0, clock = 1, q = 0, hits = 0, lost = 0; const y0 = () => 0.16 + R + h; const again = () => { h = E; v = 0; heat = 0; press = 0; q = 0; rest = 0; hits = 0; lost = 0; if (p.mode === 'inside') col.clear(); };
  s.anchor('beads', () => root.visible && [X + 0.25, 0.16 + R * (1 - q) + h, 0.3]); s.anchor('contact', () => root.visible && [X, 0.2, 0.35]);
  return {
    root, again,
    update(dt, t) {
      const b = BALLS[p.ball], g = 2.4, e0 = g * E; T += dt; const soft = p.ball === 'clay';
      if (rest) { rest += dt; if (rest > 6) again(); } else if (press > 0) { // squashed and springing back, like a spring
        press += dt / (0.95 * (soft ? 1.4 : 1)); const top = 0.42 * Math.sqrt(Math.max(0.02, lost > 0 ? lost.in / (g * E) : 1)); q = soft ? top * Math.min(1, Math.sin(Math.min(press, 0.5) * Math.PI)) : top * Math.sin(Math.PI * Math.min(1, press)); heat = lost.h0 + lost.dh * clamp(press * 1.2, 0, 1); if (press >= 1) { press = 0; v = lost.out; if (v < 0.35) { rest = 0.01; v = 0; heat = e0; } if (!soft) q = 0; }
      } else { v -= g * dt; h += v * dt; if (h <= 0) { h = 0; const vin = Math.sqrt(Math.max(0, 2 * (e0 - heat))), out = vin * b.e; lost = { out, h0: heat, dh: (vin * vin - out * out) / 2, in: (vin * vin) / 2 }; press = 1e-4; hits += 1; } }
      const jig = 0.012 + 0.085 * Math.sqrt(heat / e0), cy = 0.16 + R * (1 - q) + h, cold = s.tone('yellow'), warm = s.tone('red'); tint.lerpColors(cold, warm, clamp(heat / e0, 0, 1) * 0.95);
      beads.forEach((d, i) => { const w = 26 * d[6]; many.at(i, X + d[0] * (1 + q / 2) + jig * Math.sin(w * T + d[3]), cy + d[1] * (1 - q) + jig * Math.sin(w * 1.13 * T + d[4]), d[2] * (1 + q / 2) + jig * Math.sin(w * 0.91 * T + d[5])); many.tint(i, tint); }); many.done(); skin.position.set(X, cy, 0); skin.scale.set(1 + q / 2, 1 - q, 1 + q / 2);
      const moving = !rest && !press && Math.abs(v) > 0.25; vel.visible = moving; if (moving) vel.set([X - R - 0.28, cy - v * 0.18, 0.2], [X - R - 0.28, cy + v * 0.18, 0.2]); if (Math.abs(v) * 0.36 < 0.2) vel.visible = false;
      const pe = g * h, spring = press ? Math.max(0, lost.in - (heat - lost.h0)) : 0, ke = rest ? 0 : press ? spring : Math.max(0, e0 - heat - pe); col.set(rest ? 0 : dt, pe / e0, ke / e0, heat / e0);
      if ((clock += dt) < 0.1) return; clock = 0; word.set(v < 0 ? 'all parts move<br>down together' : 'all parts move<br>up together'); s.read('a', `${fmt((100 * (pe + ke)) / e0)} % of the start`); s.read('b', `${fmt((100 * heat) / e0)} %`); s.read('c', rest ? 'No motion left, only jiggling' : press ? 'Squashed: some motion turns into jiggling' : v < 0 ? 'Falling' : 'Rising');
    },
  };
}
