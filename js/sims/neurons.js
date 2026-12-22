// Three views of nerves at work: a spike running along one axon (Hodgkin and Huxley's equations on a chain
// of 90 pieces, slowed down), a reflex through the spinal cord with real delays, and a nerve that is squeezed.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, pot, hand } from '../sim/props.js';

export default {
  id: 'neurons',
  label: 'A nerve cell with a long see-through fibre: sodium rushes in and a glowing spike runs along it',
  shadow: 7,
  views: {
    home: { from: [1.4, 3.6, 14.2], at: [0.35, 1.8, 0] },
    axon: { from: [0.9, 2.9, 6.6], at: [0.3, 1.65, 0] },
    reflex: { from: [3, 4.6, 9.2], at: [1.05, 2.85, 0.2] },
    pan: { from: [2.6, 4.4, 5.8], at: [1.4, 3, 0.4] },
    cord: { from: [1.8, 4.6, 4.9], at: [0.75, 3.75, 0] },
    foot: { from: [-1, 3.6, 13], at: [0.55, 1.7, 0] },
    squeeze: { from: [0.4, 2.7, 6], at: [-0.2, 1.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'axon', options: [{ value: 'axon', label: 'One nerve cell', view: 'home' }, { value: 'reflex', label: 'Reflex', view: 'reflex' }, { value: 'foot', label: 'Sleeping foot', view: 'foot' }] },
    steady: { label: 'Steady push', value: false, when: (p) => p.mode === 'axon' },
    push: { label: 'Push strength', min: 0, max: 40, step: 1, value: 14, when: (p) => p.mode === 'axon' && p.steady },
    myelin: { label: 'Myelin sleeves', value: false, when: (p) => p.mode === 'axon' },
    short: { label: 'Shortcut in the spinal cord', value: true, when: (p) => p.mode === 'reflex' },
    sit: { label: 'Sit on the leg', value: false, when: (p) => p.mode === 'foot' },
  },
  actions: { pulse: { label: 'Send a pulse', primary: true }, weak: 'Weak pulse', touch: 'Touch the hot pan', stand: 'Stand up', reset: 'Reset' },
  readouts: { a: 'Now', b: 'Signal', c: 'Brain', d: 'Time' },
  chart: { height: 130, label: 'What the nerve does over time' },
  notes: {
    channels: { title: 'Gates in the wall', text: 'When the voltage passes a tipping point, sodium gates snap open here. Positive ions rush in and set off the next stretch.' },
    cord: { title: 'Spinal cord', text: 'Here the pain nerve meets the nerve that drives the arm. One short stop, and the order goes out.' },
    nerve: { title: 'A cable of living cells', text: 'One nerve holds thousands of fibres and tiny blood vessels that keep them supplied.' },
  },
  anchors: ['spike', 'cellBody', 'sleeve', 'ending', 'palm', 'muscle', 'brain', 'slow', 'numb', 'spark', 'toes'],

  build(s) {
    s.ground(0);
    const scenes = { axon: axon(s), reflex: reflex(s), foot: foot(s) }, { p } = s, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, myelin: () => scenes.axon.start(), short: () => scenes.reflex.start(false) },
      act: { pulse() { go('axon'); scenes.axon.kick(1); }, weak() { go('axon'); scenes.axon.kick(0.18); }, touch() { go('reflex'); scenes.reflex.start(true); }, stand() { go('foot'); s.set('sit', false); }, reset() { s.set('steady', false); s.set('sit', false); s.set('short', true); scenes[p.mode].start(false); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. one nerve cell ----------

function axon(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(5), N = 90, X0 = -4.2, L = 8.4, DX = L / N, Y = 1.7, R = 0.42, xi = (i) => X0 + (i + 0.5) * DX;
  // Cell body with branches, the fibre, and the ending with its packets.
  const soma = take(s.blob(0.85, 'nerve', { bump: 0.12, seed: 4, at: [-5, Y, 0], opacity: 0.9 })); take(s.ball(0.3, 'violet', { at: [-4.85, Y + 0.1, 0.62] }));
  for (const [a, b, l] of [[2.4, 0.3, 1.5], [3, -0.4, 1.4], [3.8, 0.4, 1.5], [1.7, -0.2, 1.2], [4.5, -0.3, 1.1]]) { const d = [Math.cos(a), Math.sin(a), b], at = (k, o = 0) => [-5 + d[0] * k + o * d[1], Math.max(0.12, Y + d[1] * k - o * d[0]), d[2] * k]; take(s.tube([at(0.5), at(l * 0.8), at(l * 1.2, 0.12)], 0.11, 'nerve')); take(s.tube([at(l * 0.8), at(l * 1.25, -0.3)], 0.06, 'nerve')); take(s.tube([at(l * 0.55), at(l * 0.95, 0.4)], 0.06, 'nerve')); }
  const V0 = -65, V = new Float64Array(N).fill(V0), m = new Float64Array(N), h = new Float64Array(N), n = new Float64Array(N), aa = new Float64Array(N), bb = new Float64Array(N), cc = new Float64Array(N), dd = new Float64Array(N);
  const rings = take(s.many(new T.CylinderGeometry(R, R, DX * 1.02, 24, 1, true).rotateZ(Math.PI / 2), N, 'white', { opacity: 0.5, side: 'double', cast: false }));
  const isNode = (i) => i < 6 || i % 10 === 5 || i > N - 4, sleeves = take(s.group()); for (let i = 10; i < N - 4; i += 10) { const c = s.cyl(R + 0.2, DX * 8, 'sand', { rot: [0, 0, Math.PI / 2], opacity: 0.72, at: [xi(i), Y, 0], cast: false }); sleeves.add(c); }
  const gates = take(s.many(new T.CylinderGeometry(0.06, 0.06, 0.2, 10), N, 'bone', { cast: false }));
  take(s.cone(0.6, 0.9, 'nerve', { rot: [0, 0, Math.PI / 2], at: [X0 + L + 0.35, Y, 0], opacity: 0.55, cast: false })); const next = take(s.blob(0.7, 'accent', { bump: 0.1, seed: 9, squash: [0.55, 1.2, 1.1], at: [6.05, Y, 0] })); next.material = next.material.clone();
  const packets = take(s.many('ball', 30, 'violet', { r: 0.055, cast: false })); let let0 = -9;
  // Ions: sodium waits outside, potassium inside; each follows the gates of its own stretch.
  const NA = 270, K = 200, na = take(s.many('ball', NA, 'orange', { r: 0.055, cast: false })), k = take(s.many('ball', K, 'teal', { r: 0.055, cast: false }));
  const ion = (inside) => { const a = rand() * 6.28; return { x: rand() * N, a, r0: inside ? Math.sqrt(rand()) * R * 0.78 : R + 0.16 + rand() * 0.55, r1: inside ? R + 0.16 + rand() * 0.5 : Math.sqrt(rand()) * R * 0.75, q: 0, lag: rand.range(0.5, 1.3), go: rand() < 0.6 }; }, NI = Array.from({ length: NA }, () => ion(false)), KI = Array.from({ length: K }, () => ion(true));
  s.label('sodium outside', () => root.visible && [2.6, Y + 1.15, 0], { side: 'top' }); s.label('potassium inside', () => root.visible && [2.6, Y - 0.5, 0.3], { side: 'bottom' }); s.label('cell body', () => root.visible && [-5, Y + 0.9, 0], { side: 'top', plain: true }); s.label('next cell', () => root.visible && [6.05, Y + 0.9, 0], { side: 'top', plain: true });
  const gNaMax = 120, probe = 48; let kick = 0, kickLeft = 0, ms = 0, hist = [], spikes = [], armed = true, upA = true, upB = true, first = [], speed = 0, front = -1, clock = 0, sent = 'At rest: the inside is 65 millivolts negative';
  const rate = (v) => { const a = v + 40, b = v + 55, am = Math.abs(a) < 1e-4 ? 1 : (0.1 * a) / (1 - Math.exp(-a / 10)), an = Math.abs(b) < 1e-4 ? 0.1 : (0.01 * b) / (1 - Math.exp(-b / 10)); return [am, 4 * Math.exp(-(v + 65) / 18), 0.07 * Math.exp(-(v + 65) / 20), 1 / (1 + Math.exp(-(v + 35) / 10)), an, 0.125 * Math.exp(-(v + 65) / 80)]; };
  function start() { for (let i = 0; i < N; i++) { V[i] = V0; const [am, bm, ah, bh, an, bn] = rate(V0); m[i] = am / (am + bm); h[i] = ah / (ah + bh); n[i] = an / (an + bn); } hist = []; spikes = []; ms = 0; kick = kickLeft = 0; first = []; front = -1; speed = 0; for (const q of [...NI, ...KI]) q.q = 0; }
  const D = 7; // coupling between neighbouring pieces, mS/cm²
  function step(d) {
    if (kickLeft > 0) kickLeft -= d; const I = (kickLeft > 0 ? kick * 150 : 0) + (p.steady ? p.push * 3.2 : 0);
    for (let i = 0; i < N; i++) {
      const open = !p.myelin || isNode(i), C = open ? 1 : 0.004, dense = p.myelin && i > 5 ? 3 : 1; let G = open ? 0 : 0.0005, E = G * -65;
      if (open) { const [am, bm, ah, bh, an, bn] = rate(V[i]); m[i] += (am / (am + bm) - m[i]) * (1 - Math.exp(-d * (am + bm))); h[i] += (ah / (ah + bh) - h[i]) * (1 - Math.exp(-d * (ah + bh))); n[i] += (an / (an + bn) - n[i]) * (1 - Math.exp(-d * (an + bn))); const gn = dense * gNaMax * m[i] ** 3 * h[i], gk = dense * 36 * n[i] ** 4; G = gn + gk + 0.3; E = gn * 50 - gk * 77 - 0.3 * 54.4; }
      const l = i ? D : 0, r = i < N - 1 ? D : 0; aa[i] = -l; cc[i] = -r; bb[i] = C / d + G + l + r; dd[i] = (C / d) * V[i] + E + (i < 4 ? I / 4 : 0);
    }
    for (let i = 1; i < N; i++) { const w = aa[i] / bb[i - 1]; bb[i] -= w * cc[i - 1]; dd[i] -= w * dd[i - 1]; } V[N - 1] = dd[N - 1] / bb[N - 1]; for (let i = N - 2; i >= 0; i--) V[i] = (dd[i] - cc[i] * V[i + 1]) / bb[i];
    ms += d; if (V[20] > 0 && upA) { upA = false; first.push(ms); } else if (V[20] < -40) upA = true; if (V[80] > 0 && upB) { upB = false; if (first.length) speed = 60 / (ms - first.shift()); } else if (V[80] < -40) upB = true;
    if (V[probe] > 0 && armed) { armed = false; spikes.push(ms); } else if (V[probe] < -40) armed = true;
    if (V[N - 2] > 0) let0 = Math.max(let0, 0);
  }
  start();
  const cool = s.tone('water'), rest = s.tone('white'), hot = s.tone('hot'), col = new T.Color();
  s.anchor('channels', () => root.visible && [xi(55), Y + R, 0.2]); s.anchor('spike', () => root.visible && [front >= 0 ? xi(front) : xi(2), Y + 0.1, R]); s.anchor('cellBody', () => root.visible && [-5, Y + 0.2, 0.8]); s.anchor('sleeve', () => root.visible && p.myelin && [xi(40), Y + 0.45, 0.4]); s.anchor('ending', () => root.visible && [5.05, Y, 0.4]);
  return {
    root, start, kick(a) { kick = a; kickLeft = 0.6; sent = a > 0.5 ? 'A pulse from the cell body' : 'A weak push: below the tipping point'; },
    update(dt, t) {
      const adv = dt * 2.2, S = Math.ceil(adv / 0.02); let0 = let0 >= 0 ? let0 + dt : let0; for (let i = 0; i < S; i++) step(adv / S);
      hist.push([ms, V[probe]]); while (hist.length && ms - hist[0][0] > 50) hist.shift(); spikes = spikes.filter((q) => ms - q < 60); sleeves.visible = p.myelin;
      let best = -20; front = -1; for (let i = 0; i < N; i++) if (V[i] > best) { best = V[i]; front = i; }
      for (let i = 0; i < N; i++) { const v = V[i]; rings.at(i, xi(i), Y, 0, 1); rings.tint(i, v < -65 ? col.lerpColors(rest, cool, clamp((-65 - v) / 12, 0, 1)) : col.lerpColors(rest, hot, clamp((v + 62) / 80, 0, 1))); const on = p.myelin ? isNode(i) : i % 2 === 0, a = i * 1.2, g = on ? clamp(m[i] ** 3 * h[i] * 6, 0, 1) : 0; if (on) gates.at(i, xi(i), Y + Math.cos(a) * R, Math.sin(a) * R, 1 + g * 0.5); else gates.hide(i); }
      rings.done(); gates.done();
      const flow = (list, mesh, isNa) => { list.forEach((q, i) => { const c = Math.min(N - 1, Math.floor(q.x)), shut = p.myelin && !isNode(c); const drive = shut ? 0 : isNa ? clamp(m[c] ** 3 * h[c] * 8, 0, 1) : clamp((n[c] ** 4 - 0.02) * 6, 0, 1); if (q.go) q.q += ((drive > 0.12 ? 1 : 0) - q.q) * Math.min(1, dt * (drive > 0.12 ? 7 : 0.7) * q.lag); const r = q.r0 + (q.r1 - q.r0) * q.q, a = q.a + 0.12 * Math.sin(t * 1.3 + i), out = p.myelin && shut && r > R; mesh.at(i, X0 + q.x * DX + 0.04 * Math.sin(t * 2 + i * 1.7), Y + Math.cos(a) * r, Math.sin(a) * r, out ? 0.55 : 1); }); mesh.done(); };
      flow(NI, na, true); flow(KI, k, false);
      if (let0 > 1.6) let0 = -9; for (let i = 0; i < 30; i++) { const u = let0 >= 0 ? clamp(let0 * 1.3 - (i % 5) * 0.08, 0, 1) : 0, a = i * 2.4, r = 0.12 + (i % 6) * 0.05; packets.at(i, 4.72 + (i % 4) * 0.06 + u * 0.95, Y + Math.cos(a) * r * (1 + u * 0.6), Math.sin(a) * r * (1 + u * 0.6), u >= 1 ? 0 : 1); } packets.done();
      next.material.emissive?.copy(s.tone('yellow')).multiplyScalar(let0 > 0.7 ? 0.5 * (1.6 - let0) : 0); soma.scale.setScalar(1 + (kickLeft > 0 ? 0.05 : 0));
      if ((clock += dt) < 0.15) return; clock = 0; const last = spikes.slice(-3), hz = last.length > 1 && ms - last[last.length - 1] < 40 ? 1000 / ((last[last.length - 1] - last[0]) / (last.length - 1)) : 0;
      s.read('a', p.steady ? (hz ? `About ${fmt(hz)} spikes a second` : 'The push is too weak to fire') : front >= 0 ? 'A spike is running' : sent); s.read('b', front >= 0 ? `Peak ${fmt(best)} millivolts` : `${fmt(V[probe])} millivolts inside`); s.read('c', speed ? `${p.myelin ? 'Jumping' : 'Creeping'} at ${fmt(speed * 0.2, 1)} metres a second` : 'Nothing sent yet'); s.read('d', 'Slowed down about 450 times');
    },
    chart(ctx, w, hh, c) { const x = 46, W = w - 62, t0 = Math.max(0, ms - 50), H = hh - 34; plot(ctx, { x, y: 10, w: W, h: H, xmin: 0, xmax: 50, ymin: -85, ymax: 55, c, grid: 2, series: [{ data: [[0, -55], [50, -55]], color: c.muted, width: 1, dash: [4, 4] }, { data: hist.map(([a, b]) => [a - t0, b]), color: c.hot, width: 2.2 }] }); label(ctx, 'voltage half-way along', x + 6, 22, { color: c.hot, size: 12 }); label(ctx, 'tipping point', x + W - 4, 10 + H * (110 / 140) - 5, { color: c.muted, size: 11, align: 'right' }); for (const q of [0, -65]) label(ctx, `${q}`, x - 5, 14 + H * ((55 - q) / 140), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'the last 50 thousandths of a second', x + W, hh - 5, { color: c.muted, size: 11, align: 'right' }); },
  };
}

// ---------- 2. the reflex ----------

function reflex(s) {
  const { p, THREE: T } = s, { root, take } = own(s), H = 4.9, flesh = s.mat('skin', { opacity: 0.42, rough: 0.7 }).clone();
  const who = take(person(s, { h: H, shirt: flesh, trousers: flesh, skin: flesh, hair: flesh })), J = who.joints; who.traverse((o) => { if (o.isMesh) o.castShadow = o.material === flesh; });
  const stove = take(s.group(s.box(1.7, 2.4, 1.4, 'white', { r: 0.06, at: [0, 1.2, 0] }))), pan = pot(s, { r: 0.55, h: 0.42, level: 0.1, liquid: 'orange' }); pan.position.set(0, 2.45, 0); stove.add(pan); stove.position.set(2.4, 0, 0.95); stove.add(s.cyl(0.62, 0.05, 'hot', { glow: 0.7, at: [0, 2.42, 0], cast: false }));
  const brain = s.group(s.blob(0.095, 'nerve', { bump: 0.18, seed: 3, detail: 4, at: [0, 0.145, 0], squash: [0.9, 0.85, 1.05] })); J.head.add(brain); const bm = brain.children[0]; bm.material = bm.material.clone();
  const bi = s.capsule(0.034, 0.14, 'muscle', { at: [0, -0.13, 0.035], cast: false }); J.lArm.add(bi); const palm = s.ball(0.05, 'skin', { cast: false, opacity: 0.95 }); palm.material = palm.material.clone(); J.lFore.add(palm); palm.position.y = -0.25; const thumb = hand(s, { size: 0.16 }); thumb.position.y = -0.21; J.lFore.add(thumb);
  const mk = (n, c, r) => { const q = s.rope(n, c, { r, cast: false }); root.add(q.bodies.mesh, q.joints.mesh); return q; }, sense = mk(26, 'physics', 0.05), motor = mk(20, 'good', 0.05), up = mk(18, 'violet', 0.05), spine = mk(12, 'bone', 0.1);
  const dots = take(s.many('ball', 26, 'yellow', { r: 0.125, glow: 0.3, cast: false })), v = new T.Vector3(), loc = (j, x, y, z) => { J[j].updateWorldMatrix(true, false); return v.set(x, y, z).applyMatrix4(J[j].matrixWorld).clone(); };
  s.label('brain', () => root.visible && loc('head', 0, 0.28, 0), { side: 'top', plain: true }); s.label('spinal cord', () => root.visible && loc('body', -0.02, 0.2, -0.05), { side: 'left', plain: true }); s.label('hot pan', () => root.visible && [2.4, 1.9, 1.7], { plain: true });
  const at = (list, u) => { const f = clamp(u, 0, 1) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(f)); return new T.Vector3().lerpVectors(list[i], list[i + 1], f - i); };
  // Times in seconds for a grown-up: 1 m of sharp-pain fibre at 15 m/s, two synapses, motor nerve at 50 m/s,
  // muscle needs about 40 ms to build up force; the brain's work adds a few tenths; slow fibres run at 1 m/s.
  const T0 = { cord: 0.068, out: 0.075, muscle: 0.09, move: 0.13, brain: 0.12, sharp: 0.32, slow: 1.35, will: 0.42 };
  let time = -1, lift = 1, heat = 0, clock = 0, moved = false; const curve = (a, b) => { const c = new T.CatmullRomCurve3(a); return c.getPoints(b); };
  function start(touch) { time = touch ? 0 : -1; lift = touch ? 0 : 1; heat = 0; moved = false; }
  const paths = {}; start(false);
  s.anchor('cord', () => root.visible && loc('body', 0, 0.42, 0)); s.anchor('palm', () => root.visible && loc('lFore', 0, -0.25, 0.04)); s.anchor('muscle', () => root.visible && loc('lArm', 0, -0.13, 0.05)); s.anchor('brain', () => root.visible && loc('head', 0, 0.16, 0.08)); s.anchor('slow', () => root.visible && paths.sense && at(paths.sense, clamp((time - 0.02) / 1.1, 0.05, 1)));
  return {
    root, start,
    update(dt, t) {
      // Slow motion: 30 times for the first moments, then 7 times.
      const go = p.short ? T0.move : T0.will; if (time >= 0) time += dt * (time < 0.17 ? 1 / 30 : 1 / 7); if (time > 3.2) { time = 3.2; }
      const aim = time < 0 ? 0.55 : clamp((time - go) / 0.12, 0, 1); lift += (aim - lift) * Math.min(1, dt * (time < 0 ? 4 : 9)); if (time >= 0 && time < go + 0.03) heat = time; if (time > go) moved = true;
      const e = lift; who.pose({ lArm: [-0.9 + 0.5 * e, 0.4 + 0.4 * e, 0.5 - 0.5 * e], lFore: [-0.2 - 1.7 * e, 0, 0], rArm: [0, 0, -0.14], rFore: [-0.2, 0, 0], lLeg: [0, 0, 0.05], rLeg: [0, 0, -0.05], head: [0.12, 0.45, 0] }); who.position.set(0.35, 0, -0.1); root.updateMatrixWorld(true);
      const cd = loc('body', 0, 0.44, -0.04), hnd = loc('lFore', 0.012, -0.27, 0), el = loc('lFore', 0.02, 0, -0.02), sh = loc('lArm', 0.02, 0.01, -0.02), hd = loc('head', 0, 0.12, 0), el2 = loc('lArm', -0.02, -0.1, 0.03), sh2 = loc('lArm', -0.03, 0.035, 0.02), cd2 = loc('body', 0.02, 0.45, 0.02);
      paths.sense = curve([hnd, loc('lFore', 0.02, -0.13, 0), el, loc('lArm', 0.03, -0.14, -0.02), sh, cd], 25); paths.motor = curve([cd2, sh2, el2, loc('lArm', 0, -0.14, 0.03)], 19); paths.up = curve([cd, loc('body', 0, 0.55, -0.03), hd], 17); sense.set(paths.sense); motor.set(paths.motor); up.set(paths.up); spine.set(curve([loc('body', 0, 0.02, -0.06), loc('body', 0, 0.25, -0.07), loc('body', 0, 0.5, -0.05), loc('head', 0, 0.06, -0.02)], 11));
      let d = 0; const pulse = (path, a, b) => { const u = (time - a) / (b - a); if (time >= 0 && u >= 0 && u <= 1) for (let i = 0; i < 4; i++) if (u - i * 0.045 >= 0) { dots.at(d, ...at(path, u - i * 0.045).toArray(), 1 - i * 0.2); dots.tint(d++, s.tone('yellow')); } };
      pulse(paths.sense, 0.004, T0.cord); if (p.short) pulse(paths.motor, T0.out, T0.muscle); else pulse(paths.motor, T0.will - 0.055, T0.will - 0.04); pulse(paths.up, T0.out, T0.brain);
      if (time >= 0) for (let i = 0; i < 5; i++) { const u = (time - 0.02 - i * 0.05) / 1.1; if (u > 0 && u < 1) { dots.at(d, ...at(paths.sense, u).toArray(), 0.62); dots.tint(d++, s.tone('red')); } else if (u >= 1 && u < 1.12) { dots.at(d, ...at(paths.up, (u - 1) / 0.12).toArray(), 0.62); dots.tint(d++, s.tone('red')); } }
      for (let i = d; i < 26; i++) dots.hide(i); dots.done();
      const sharp = time > T0.sharp ? Math.exp(-(time - T0.sharp) / 0.5) : 0, ache = clamp((time - T0.slow) / 0.3, 0, 1), feel = Math.max(sharp, ache * 0.7); bm.material.emissive.copy(s.tone('red')).multiplyScalar(feel * 0.9); brain.scale.setScalar(1 + feel * 0.25 * (0.8 + 0.2 * Math.sin(t * 6)));
      const pull = clamp((time - (go - 0.04)) / 0.03, 0, 1) * (time < go + 0.5 ? 1 : 0); bi.scale.set(1 + pull * 0.5, 1 - pull * 0.12, 1 + pull * 0.5); palm.material.color.copy(s.tone('skin')).lerp(s.tone('red'), clamp(heat / 0.45, 0, 1));
      if ((clock += dt) < 0.1) return; clock = 0; const f = (q) => `${fmt(q, 2)} s`;
      s.read('a', time < 0 ? 'Press “Touch the hot pan”' : moved ? `Hand off after ${f(go)}` : 'Hand on the hot pan'); s.read('b', time < 0 ? 'Quiet' : time < T0.cord ? 'Running up the arm' : p.short && time < T0.muscle ? 'Order on its way to the arm' : time < T0.brain ? 'On its way to the brain' : time < 1.1 ? 'Slow pain fibres still on the way' : 'All signals have arrived');
      s.read('c', time < T0.sharp ? 'Feels nothing yet' : time < T0.slow ? 'A sharp sting' : 'A dull, burning ache'); s.read('d', time < 0 ? '–' : `${f(time)} since the touch`);
    },
    chart(ctx, w, h, c) {
      const x = 118, W = w - x - 16, X = (q) => x + (Math.min(q, 1.6) / 1.6) * W, go = p.short ? T0.move : T0.will, rows = [['hand on the pan', 0, go, c.hot], ['pain nerve', 0.004, T0.cord, c.physics || c.accent], ['order to the arm', p.short ? T0.out : T0.will - 0.055, p.short ? T0.move : T0.will, c.good], ['sharp pain felt', T0.sharp, 1.2, c.violet || c.accent], ['burning ache', T0.slow, 1.6, c.muted]];
      rows.forEach(([name, a, b, col], i) => { const y = 14 + i * ((h - 34) / 5); label(ctx, name, x - 8, y + 9, { color: c.ink, size: 11, align: 'right' }); ctx.fillStyle = c.line || '#ddd'; ctx.globalAlpha = 0.35; ctx.fillRect(X(a), y, Math.max(3, X(b) - X(a)), 11); ctx.globalAlpha = 1; if (time >= a) { ctx.fillStyle = col; ctx.fillRect(X(a), y, Math.max(3, X(Math.min(b, time)) - X(a)), 11); } });
      if (time >= 0) { ctx.fillStyle = c.ink; ctx.fillRect(X(time), 8, 1.5, h - 30); } for (const q of [0, 0.5, 1, 1.5]) label(ctx, `${q} s`, X(q), h - 5, { color: c.muted, size: 11, align: 'center' });
    },
  };
}

// ---------- 3. the sleeping foot ----------

function foot(s) {
  const { p } = s, { root, take } = own(s), rand = s.rng(11), Y = 1.5, XA = -3.6, XB = 4, PX = -0.2;
  // A lower leg lying down, cut open along the nerve: foot at the left, knee and back at the right.
  take(s.lathe([[0.5, 0], [0.62, 1], [0.92, 3.2], [0.98, 4.6], [0.85, 6], [0.95, 7.2]], 'skin', { opacity: 0.3, side: 'double', cast: false, rot: [0, 0, -Math.PI / 2], at: [XA, Y, 0] })); const ft = take(s.group(s.extrude([[-0.3, -0.75], [-0.42, 0.2], [-0.4, 1.05], [-0.18, 1.2], [0, 0.95], [0.3, 0.35], [0.5, 0.05], [0.5, -0.5], [0.15, -0.8]], 0.55, 'skin', { bevel: 0.16 }), ...[0, 1, 2, 3, 4].map((i) => s.ball(0.2 - i * 0.022, 'skin', { at: [-0.3, 1.38 - i * 0.05, 0.32 - i * 0.17] })))); ft.position.set(XA - 0.35, Y, 0);
  const NF = 7, fib = Array.from({ length: NF }, (_, i) => { const a = (i / 6) * 6.283, r = i === 6 ? 0 : 0.27; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const nerve = take(s.mesh(new s.THREE.CylinderGeometry(0.46, 0.46, XB - XA, 28, 40, true).rotateZ(Math.PI / 2), 'nerve', { opacity: 0.22, side: 'double', cast: false, at: [(XA + XB) / 2, Y, 0] })), base = nerve.geometry.attributes.position.array.slice();
  const cords = fib.map(([y, z]) => { const r = s.rope(24, 'nerve', { r: 0.05, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return { r, y, z }; }), art = s.rope(24, 'red', { r: 0.075, cast: false }); root.add(art.bodies.mesh, art.joints.mesh);
  const press = take(s.group(s.capsule(0.75, 1.9, 'physics', { rot: [Math.PI / 2, 0, 0], at: [0, 0.75, 0] }))), cells = take(s.many('ball', 26, 'blood', { r: 0.07, cast: false }));
  const brain = take(s.blob(0.72, 'nerve', { bump: 0.16, seed: 3, detail: 4, at: [5.15, Y + 0.45, 0], squash: [1.1, 0.85, 0.9] })); brain.material = brain.material.clone();
  s.label('foot', () => root.visible && [XA - 0.35, Y + 1.75, 0], { side: 'top', plain: true }); s.label('spinal cord and brain', () => root.visible && [5.05, Y + 1.2, 0], { side: 'top', plain: true }); s.label('nerve', () => root.visible && [2.6, Y - 0.45, 0.3], { side: 'bottom', plain: true }); s.label('leg on top', () => root.visible && squeeze > 0.6 && [PX, Y + 2.05, 0], { side: 'top', plain: true });
  const M = 60, sig = take(s.many('ball', M, 'white', { r: 0.12, cast: false })), P = Array.from({ length: M }, () => ({ on: false }));
  // Slow variables, in minutes: supply of the squeezed stretch, and how badly its pumps have run down.
  let squeeze = 0, tired = 0, rebound = 0, mins = 0, clock = 0, next = 0, feel = 0, hist = [], arrived = [], sent = [], sparkX = 0, run = 0;
  function start() { squeeze = tired = rebound = mins = feel = run = 0; hist = []; arrived = []; sent = []; for (const q of P) q.on = false; }
  start(); const pass = () => clamp(1 - (tired - 0.35) / 0.4, 0, 1);
  const fire = (x, f, dir, own2) => { const q = P.find((a) => !a.on); if (q) Object.assign(q, { on: true, x, f, dir, own: own2, ok: rand() < pass() }); };
  const narrow = (x) => 1 - squeeze * 0.55 * Math.exp(-(((x - PX) / 0.62) ** 2));
  s.anchor('nerve', () => root.visible && [2.4, Y + 0.1, 0.45]); s.anchor('numb', () => root.visible && [PX, Y + 0.1, 0.35]); s.anchor('spark', () => root.visible && [PX + sparkX, Y + 0.05, 0.3]); s.anchor('toes', () => root.visible && [XA - 0.35, Y + 1.3, 0.35]);
  return {
    root, start,
    update(dt, t) {
      const min = dt * (p.sit ? 1.5 : 0.5); mins += min; squeeze += ((p.sit ? 1 : 0) - squeeze) * Math.min(1, dt * 2.5);
      if (squeeze > 0.5) { tired = Math.min(1, tired + min / 24); rebound = 0; } else if (tired > 0) { if (tired > 0.3) rebound = Math.max(rebound, tired); tired = Math.max(0, tired - min / 1.6); } if (squeeze < 0.5 && tired < 0.4) rebound = Math.max(0, rebound - min / 4.5);
      if ((next -= dt) < 0) { next = 0.32; fire(XA, Math.floor(rand() * NF), 1, false); sent.push(t); }
      if (rebound > 0.05 && rand() < dt * 11 * rebound) { const x = PX + rand.range(-0.5, 0.5), f = Math.floor(rand() * NF); sparkX = x - PX; fire(x, f, 1, true); fire(x, f, -1, true); }
      const q0 = nerve.geometry.attributes.position; for (let i = 0; i < q0.count; i++) { const x = base[i * 3] + (XA + XB) / 2, k = narrow(x); q0.array[i * 3 + 1] = base[i * 3 + 1] * k; } q0.needsUpdate = true;
      for (const c of cords) c.r.set(Array.from({ length: 24 }, (_, i) => { const x = XA + (i / 23) * (XB - XA); return [x, Y + c.y * narrow(x), c.z]; })); const ay = (x) => Y + 0.6 * narrow(x) * (1 - 0.1 * squeeze); art.set(Array.from({ length: 24 }, (_, i) => { const x = XA + (i / 23) * (XB - XA); return [x, ay(x), 0.12]; }));
      for (let i = 0; i < 26; i++) { const flow = squeeze > 0.7, u = (i / 26 + t * 0.06) % 1, x = XB - u * (XB - XA); if (flow && x < PX + 0.7) cells.hide(i); else cells.at(i, flow ? PX + 0.7 + ((x - PX - 0.7) * 0.98) : x, ay(x) + 0.02, 0.2, 1); } cells.done();
      press.position.set(PX, Y + 0.25 + (1 - squeeze) * 3.4, 0); press.visible = squeeze > 0.03;
      P.forEach((q, i) => { if (!q.on) { sig.hide(i); return; } q.x += q.dir * dt * 3.1; if (!q.own && !q.ok && q.x > PX - 0.25) { q.on = false; } if (q.x > XB + 0.7) { q.on = false; arrived.push([t, q.own]); feel = Math.min(1, feel + (q.own ? 0.35 : 0.12)); } if (q.x < XA) q.on = false; const c = fib[q.f], xx = Math.min(q.x, XB), up = clamp((q.x - XB) / 0.7, 0, 1); sig.at(i, q.x, Y + c[0] * narrow(xx) + up * 0.35, c[1], q.own ? 1.15 : 1); sig.tint(i, s.tone(q.own ? 'red' : 'physics')); }); sig.done();
      feel = Math.max(0, feel - dt * 0.7); brain.material.emissive.copy(s.tone(rebound > 0.1 ? 'red' : 'yellow')).multiplyScalar(feel * 0.5); arrived = arrived.filter((q) => t - q[0] < 4); if (sent.length > 20) sent.shift();
      const real = arrived.filter((q) => !q[1]).length / 12.5, fake = arrived.filter((q) => q[1]).length / 12.5; run += dt; if (run > 4.4 && (!hist.length || mins - hist[hist.length - 1][0] > 0.15)) hist.push([mins, Math.min(1.15, real), Math.min(1.15, fake * 0.5)]); while (hist.length && mins - hist[0][0] > 40) hist.shift();
      if ((clock += dt) < 0.15) return; clock = 0; const pc = pass();
      s.read('a', p.sit ? (pc > 0.95 ? 'Nerve squeezed, still working' : pc > 0.05 ? 'Going numb' : 'Numb: nothing gets through') : rebound > 0.1 ? 'Pins and needles' : 'Working normally'); s.read('b', `${fmt(pc * 100)} % of real signals get past`); s.read('c', rebound > 0.1 ? 'Told of touches that never happened' : pc < 0.05 ? 'Hears nothing from the foot' : 'Feels the floor'); s.read('d', `${fmt(mins)} minutes`);
    },
    chart(ctx, w, h, c) { const x = 20, W = w - 36, t0 = Math.max(0, mins - 40); plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: 40, ymin: 0, ymax: 2, c, grid: 2, series: [{ data: hist.map((q) => [q[0] - t0, q[1]]), color: c.physics, width: 2.2 }, { data: hist.map((q) => [q[0] - t0, q[2]]), color: c.hot, width: 2.2 }] }); label(ctx, 'real signals from the foot', x + 6, 22, { color: c.physics, size: 12 }); label(ctx, 'false signals from the squeezed nerve', x + 6, 37, { color: c.hot, size: 12 }); label(ctx, 'the last 40 minutes', x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); },
  };
}
