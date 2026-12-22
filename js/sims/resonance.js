// Small pushes in the right rhythm. Three scenes: a playground swing, a wine glass and a singer,
// and a skyscraper with a heavy ball hanging in its top floors.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { person, table, tower as block, tree } from '../sim/props.js';

const NOTE = 556, SELF = 6.8; // the note of the glass (Hz) and the period of the tower (s)

export default {
  id: 'resonance',
  label: 'A child on a playground swing; with every push at the right moment the swing goes a little higher',
  shadow: 7,
  views: {
    home: { from: [2, 2.6, 8.8], at: [-0.1, 1.9, 0] },
    swing: { from: [2, 2.6, 8.8], at: [-0.1, 1.9, 0] },
    rider: { from: [1.8, 1.9, 6.4], at: [0, 1.45, 0] },
    glass: { from: [0.8, 3.7, 8.4], at: [-0.35, 2.2, 0] },
    rim: { from: [1.7, 6.1, 4], at: [0.75, 2.85, 0] },
    tower: { from: [0.4, 4, 13.2], at: [0.1, 2.75, 0] },
    ball: { from: [3.4, 4, 8], at: [1.9, 2.4, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'swing', options: [{ value: 'swing', label: 'Swing' }, { value: 'glass', label: 'Singer and glass' }, { value: 'tower', label: 'Skyscraper' }] },
    how: { label: 'What keeps the swing going?', value: 'push', options: [{ value: 'push', label: 'Someone pushes' }, { value: 'pump', label: 'Lean in time' }, { value: 'wrong', label: 'Lean the other way' }, { value: 'still', label: 'Nothing' }], when: (p) => p.mode === 'swing' },
    beat: { label: 'Time between pushes', min: 1.5, max: 5, step: 0.1, value: 3, unit: 's', digits: 1, when: (p) => p.mode === 'swing' && p.how === 'push' },
    sing: { label: 'The singer sings', value: true, when: (p) => p.mode === 'glass' },
    tone: { label: 'Pitch of the voice', min: 536, max: 576, step: 1, value: 548, unit: 'Hz', when: (p) => p.mode === 'glass' && p.sing },
    loud: { label: 'Loudness at the glass', min: 70, max: 115, step: 1, value: 95, unit: 'dB', when: (p) => p.mode === 'glass' && p.sing },
    thick: { label: 'Thick everyday glass', value: false, when: (p) => p.mode === 'glass' },
    gust: { label: 'Time between gusts', min: 4, max: 10, step: 0.2, value: 6.8, unit: 's', digits: 1, when: (p) => p.mode === 'tower' },
    ball: { label: 'Let the ball swing', value: true, when: (p) => p.mode === 'tower' },
  },
  actions: { tap: 'Tap the glass', quake: 'Earthquake', again: 'Start again' },
  readouts: { a: 'Now', b: 'Own rhythm', c: 'Size of the swing', d: 'In short' },
  notes: {
    seat: { title: 'Own rhythm', text: 'Whatever you do, this swing needs about 3 seconds to and fro. Only the length of the ropes matters.' },
    rim: { title: 'The rim', text: 'It swings between two ovals. Four places on the rim hardly move.' },
    weight: { title: 'The ball', text: '660 tonnes of steel. It hangs on ropes and swings in the same rhythm as the tower.' },
  },
  anchors: ['push', 'body', 'legs', 'singer', 'wave', 'shards', 'top', 'piston', 'street'],
  chart: { height: 130, label: 'Chart for the scene: angle of the swing over time, how strongly the glass answers each pitch, or sway of the tower' },

  build(s) {
    const { p } = s;
    const scenes = { swing: swing(s), glass: glass(s), tower: tower(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, thick() { if (p.mode === 'glass') scenes.glass.start(); } },
      act: { tap() { go('glass'); scenes.glass.tap(); }, quake() { go('tower'); scenes.tower.quake(); }, again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. swing ----------

// A pendulum 2.24 m long with friction. A push is a short kick forwards. Leaning turns the body against the ropes
// and works like a torque (driven oscillation, the larger part according to Post et al. 2007).
function swing(s) {
  const { p } = s, root = s.add(s.group()), M = 1.35, L = 2.24 * M, TOP = 3.75; root.add(s.ground(0));
  root.add(s.cyl(4.7, 0.16, 'grass', { at: [0, -0.1, 0], texSize: 1.6, r: 0.05 }), s.cyl(3.05, 0.05, 'sand', { at: [0.1, -0.025, 0], tex: 'sand' })); for (const [x, z, h, seed] of [[-3.3, -2.5, 3.3, 2], [3.4, -2.2, 2.3, 4]]) { const g = tree(s, { h, seed }); g.position.set(x, -0.03, z); root.add(g); }
  // Steel frame: two pairs of legs on concrete feet, a cross bar in each pair, the beam with its brackets.
  for (const z of [-1, 1]) { for (const x of [-1, 1]) root.add(s.tube([[x * 1.95, 0, z * 1.3], [0, TOP, z * 0.95]], 0.07, 'red', { rough: 0.35 }), s.cyl(0.14, 0.07, 'concrete', { at: [x * 1.95, 0.03, z * 1.3] })); root.add(s.cyl(0.04, 0.92, 'red', { at: [0, TOP * 0.77, z * 1.03], rot: [0, 0, Math.PI / 2], rough: 0.35 }), s.ball(0.11, 'red', { at: [0, TOP, z * 0.97], rough: 0.35 }), s.cyl(0.1, 0.07, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, TOP, z * 0.36] })); } root.add(s.cyl(0.07, 2.1, 'red', { rot: [Math.PI / 2, 0, 0], at: [0, TOP, 0], rough: 0.35 }));
  const pend = s.group(); pend.position.y = TOP; root.add(pend); const NC = Math.floor((L - 0.14) / 0.062), chain = s.many(new s.THREE.TorusGeometry(0.03, 0.009, 7, 14).scale(0.72, 1.3, 1), NC * 2, 'steel'), across = [0, Math.PI / 2].map((q) => new s.THREE.Quaternion().setFromAxisAngle(new s.THREE.Vector3(0, 1, 0), q)); pend.add(chain.mesh); for (let i = 0; i < NC * 2; i++) chain.turn(i, 0, -0.12 - (i >> 1) * 0.062, i % 2 ? 0.36 : -0.36, 1, across[(i >> 1) % 2]); chain.done();
  pend.add(s.box(0.42, 0.05, 0.84, 'black', { at: [0, -L, 0], r: 0.02, tex: 'leather', texSize: 0.4 })); for (const z of [-0.36, 0.36]) pend.add(s.box(0.24, 0.03, 0.035, 'steel', { at: [0, -L + 0.03, z] }), s.cyl(0.012, 0.2, 'steel', { at: [-0.055, -L + 0.12, z], rot: [0, 0, -0.55] }), s.cyl(0.012, 0.2, 'steel', { at: [0.055, -L + 0.12, z], rot: [0, 0, 0.55] }));
  const kid = person(s, { h: 1.85, shirt: 'yellow', trousers: 'accent', child: true }); kid.rotation.y = Math.PI / 2; const seat = s.group(kid); seat.position.y = -L + 0.1; kid.position.y = -0.88 + 0.1; pend.add(seat);
  const pal = person(s, { h: 2.3, shirt: 'teal', hair: 'black' }); pal.rotation.y = Math.PI / 2; pal.position.set(-2.35, 0, 0); root.add(pal); const arrow = s.arrow('good', { r: 0.07 }); root.add(arrow);
  const arc = s.tube(Array.from({ length: 40 }, (_, i) => { const a = lerp(-1.1, 1.1, i / 39); return [Math.sin(a) * (L + 0.35), TOP - Math.cos(a) * (L + 0.35), 0]; }), 0.008, 'muted', { cast: false }); root.add(arc); const marks = [0, 1].map(() => { const m = s.ball(0.07, 'hot'); root.add(m); return m; });
  // Both hands stay on the chains: the arm turns to the grip and the elbow bends to fit the distance.
  const V = s.THREE.Vector3, grip = new V(), hang = new V(), UP = 0.25, FORE = 0.27, holding = (k, n) => {
    const arm = kid.joints[`${n}Arm`]; pend.localToWorld(grip.set(0.03, -L + 0.98, -k * 0.36)); arm.parent.worldToLocal(grip).sub(arm.position); const d = clamp(grip.length(), 0.12, UP + FORE - 0.004), bend = Math.PI - Math.acos((UP * UP + FORE * FORE - d * d) / (2 * UP * FORE));
    hang.set(0, -UP - FORE * Math.cos(bend), FORE * Math.sin(bend)).normalize(); arm.quaternion.setFromUnitVectors(hang, grip.normalize()); kid.joints[`${n}Fore`].rotation.set(-bend, 0, 0);
  };
  let th = 0.1, om = 0, lean = 0, next = 0, show = 0, time = 0, clock = 0, hist = [], peak = [0.1, 0.1], good = 1; const W2 = 9.81 / 2.24;
  s.anchor('seat', () => root.visible && [Math.sin(th) * L, TOP - Math.cos(th) * L, 0.45]); s.anchor('push', () => root.visible && p.how === 'push' && [-1.75, 1.75, 0.2]); s.anchor('body', () => root.visible && [Math.sin(th) * (L - 0.75) - 0.3 * lean, TOP - Math.cos(th) * (L - 0.75), 0.2]); s.anchor('legs', () => root.visible && [Math.sin(th) * L + 0.62, TOP - Math.cos(th) * L - 0.12, 0.15]);
  return {
    root, start() { th = p.how === 'push' ? 0.02 : p.how === 'pump' ? -0.12 : -0.7; om = 0; lean = 0; next = 0.4; show = 0; time = 0; hist = []; clock = 1; peak = [Math.abs(th), Math.abs(th)]; },
    update(dt) {
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) {
        time += h; const A = Math.max(0.08, Math.hypot(th, om / Math.sqrt(W2))), want = p.how === 'pump' || p.how === 'wrong' ? (p.how === 'pump' ? 1 : -1) * clamp(om / Math.sqrt(W2) / A - 0.35 * A * (th / A), -1, 1) * 0.6 : 0; lean += (want - lean) * Math.min(1, h * 9);
        om += (-W2 * Math.sin(th) - 0.062 * om + 0.055 * W2 * lean) * h; if (p.how === 'push' && time > next) { good = om > -0.05 ? 1 : 0; om += 0.17; next = time + p.beat; show = 0.45; } const old = om; th += om * h; if (Math.sign(old - W2 * Math.sin(th) * h) !== Math.sign(old)) peak[th > 0 ? 1 : 0] = Math.abs(th); }
      show = Math.max(0, show - dt); pend.rotation.z = th; const b = lean / 0.6; kid.pose({ body: [-0.12 - 0.62 * b, 0, 0], head: [0.1 + 0.35 * b, 0, 0], lLeg: [-1.5 + 0.5 * b, 0, 0], rLeg: [-1.5 + 0.5 * b, 0, 0], lShin: [0.85 - 0.85 * b, 0, 0], rShin: [0.85 - 0.85 * b, 0, 0], lArm: [-1.9 - 0.25 * b, 0, -0.2], rArm: [-1.9 - 0.25 * b, 0, 0.2], lFore: [-0.75 + 0.65 * b, 0, 0], rFore: [-0.75 + 0.65 * b, 0, 0] });
      kid.updateMatrixWorld(true); holding(1, 'l'); holding(-1, 'r'); pal.visible = p.how === 'push'; const e = Math.sin((show / 0.45) * Math.PI); pal.pose({ body: [0.12 + 0.2 * e, 0, 0], lArm: [-1.15 - 0.35 * e, 0, 0], rArm: [-1.15 - 0.35 * e, 0, 0], lFore: [-0.9 + 0.8 * e, 0, 0], rFore: [-0.9 + 0.8 * e, 0, 0], lLeg: [-0.35, 0, 0], rLeg: [0.3, 0, 0] }); const x = Math.sin(th) * (L - 0.6), y = TOP - Math.cos(th) * (L - 0.6); arrow.set([x - 1.15, y, 0.5], [x - 0.25, y, 0.5]); arrow.visible = show > 0;
      marks.forEach((m, i) => { const a = (i ? 1 : -1) * peak[i]; m.position.set(Math.sin(a) * (L + 0.35), TOP - Math.cos(a) * (L + 0.35), 0); });
      if ((clock += dt) < 0.1) return; clock = 0; hist.push([time, (th * 180) / Math.PI]); if (hist.length > 700) hist.shift(); const deg = (Math.max(...peak) * 180) / Math.PI;
      s.read('a', p.how === 'push' ? (good ? 'Last push: with the swing' : 'Last push: against the swing') : p.how === 'still' ? 'The swing dies away' : lean > 0.2 ? 'Leaning back, legs out' : lean < -0.2 ? 'Leaning forward, legs in' : 'Changing over'); s.read('b', '3 seconds to and fro'); s.read('c', `${fmt(deg)} degrees to each side`); s.read('d', p.how === 'push' ? (Math.abs(p.beat - 3) < 0.25 ? 'Pushes in the right rhythm add up' : 'Pushes out of step get in each other’s way') : p.how === 'pump' ? 'Your own body gives the push' : p.how === 'wrong' ? 'Leaning the other way brakes' : 'Friction takes the energy');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(30, time), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: e - 30, xmax: e, ymin: -60, ymax: 60, c, xlabel: 'time', series: [{ data: [[e - 30, 0], [e, 0]], color: c.rule, width: 1 }, { data: hist.filter((q) => q[0] > e - 30), color: c.accent, width: 3 }] }); for (const v of [-50, 0, 50]) label(ctx, `${String(v).replace('-', '−')}°`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'angle of the swing', mx(e) - 4, 22, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. singer and glass ----------

// The bowl swings in its slowest pattern (two ovals in turn). a is the complex size of this swing, 1 = it breaks.
// Build-up and ringing run eight times slower than in a real glass with quality factor 400.
function glass(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), GX = 0.95, TY = 1, NU = 72, NV = 26, SLOW = 8, K = 8.4, FLOOR = 2.72 - 1.55 * K;
  // The glass stands on a cabinet, as high as the chest of the singer (8.4 units to the metre; the glass itself is drawn larger).
  const top = table(s, { w: 3.1, d: 2.3, h: 0.14, y: TY }), CH = TY - 0.14 - FLOOR; top.position.x = 1.1; root.add(s.ground(FLOOR), top, s.box(2.8, CH, 2, 'darkwood', { at: [1.1, FLOOR + CH / 2, 0], texSize: 2.4 })); for (let i = 0; i < 4; i++) root.add(s.box(2.56, 1.5, 0.05, 'wood', { at: [1.1, TY - 1.02 - i * 1.62, 1.01], r: 0.03 }), ...[-0.6, 0.6].map((x) => s.ball(0.08, 'gold', { at: [1.1 + x, TY - 1.02 - i * 1.62, 1.1] })));
  const Y0 = TY + 1.05, H = 1.5, prof = new THREE.SplineCurve([[0.03, 0], [0.42, 0.1], [0.72, 0.42], [0.8, 0.85], [0.7, 1.5]].map((q) => new THREE.Vector2(...q))); const ring = Array.from({ length: NV + 1 }, (_, j) => { const q = prof.getPoint(j / NV); return [q.x, q.y]; });
  const geo = new THREE.PlaneGeometry(1, 1, NU, NV), P = geo.attributes.position, bowl = s.mesh(geo, 'glass', { opacity: 0.5, side: 'double', rough: 0.12, metal: 0.05 }); bowl.castShadow = true; bowl.position.set(GX, Y0, 0); const rimT = s.rope(NU, 'glass', { r: 0.022 }); root.add(bowl, rimT.bodies.mesh, rimT.joints.mesh);
  const stem = s.group(s.lathe([[0, 0], [0.56, 0], [0.58, 0.02], [0.5, 0.045], [0.2, 0.085], [0.08, 0.17], [0.055, 0.35], [0.055, 0.75], [0.075, 0.95], [0.12, 1.05], [0, 1.06]], 'glass', { opacity: 0.62, rough: 0.1, seg: 64 })); stem.position.set(GX, TY, 0); root.add(stem); const straw = s.cyl(0.035, 1.9, 'red'); root.add(straw);
  const NS = 90, bits = s.many(new THREE.TetrahedronGeometry(1, 0), NS, 'glass', { opacity: 0.7, rough: 0.15 }); root.add(bits.mesh); const S = Array.from({ length: NS }, () => ({ x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, k: rand.range(0.05, 0.14), q: new THREE.Quaternion(), ax: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize(), sp: rand.range(2, 8) })), dq = new THREE.Quaternion();
  // The singer: the shared figure, mouth at the height of the bowl. An open mouth is laid over the closed one.
  const diva = person(s, { h: 1.7 * K, shirt: 'violet', trousers: '#4a3560', hairstyle: 'bun', hair: 'darkwood', sleeves: 'long', skirt: true }); diva.position.set(-3.1, FLOOR, -0.3); diva.rotation.y = 1.1; diva.pose({ lArm: [0.05, 0, 0.14], rArm: [-0.55, 0, -0.22], lFore: [-0.25, 0, 0], rFore: [-1.55, 0, 0.45], head: [-0.06, 0.12, 0] }); root.add(diva);
  const mouth = s.group(s.ball(1, '#4d1716', { cast: false }), s.ring(1, 0.17, '#bb6a5c', { cast: false, seg: 40 })); mouth.children[0].scale.set(0.98, 0.98, 0.45); mouth.position.set(0, 0.046, 0.0862); mouth.rotation.x = -0.22; diva.joints.head.add(mouth);
  const NW = 7, waves = s.many(new THREE.TorusGeometry(1, 0.045, 10, 48), NW, 'orange', { opacity: 0.55, cast: false }); root.add(waves.mesh); const face = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  let re = 0, im = 0, broken = false, phase = 0, clock = 0; const size = () => Math.hypot(re, im), Q = () => (p.thick ? 60 : 400), answer = (f, dB) => { const w = NOTE / (2 * Q()), A = 10 ** ((dB - 105) / 20) * (p.thick ? 0.02 : 1.03); return A / Math.hypot(1, (f - NOTE) / w); };
  s.anchor('rim', () => root.visible && !broken && [GX + 0.5, Y0 + H, 0.5]); s.anchor('singer', () => root.visible && [-2.42, 2.85, 0.25]); s.anchor('wave', () => root.visible && p.sing && [-1.1, 3.15, 0.45]); s.anchor('shards', () => root.visible && broken && [GX + 0.4, TY + 0.08, 0.6]);
  const smash = () => { broken = true; S.forEach((o, i) => { const u = (i * 2.399) % TAU, j = 0.15 + 0.85 * ((i + 0.5) / NS), q = prof.getPoint(j); Object.assign(o, { x: GX + q.x * Math.cos(u), y: Y0 + q.y, z: q.x * Math.sin(u), u: Math.cos(u) * rand.range(0.5, 2), v: rand.range(-0.2, 1.6), w: Math.sin(u) * rand.range(0.5, 2) }); }); };
  return {
    root, start() { re = im = 0; broken = false; clock = 1; }, tap() { if (broken) broken = false; re = 0.8; im = 0; },
    update(dt, t) {
      const f = p.sing ? p.tone : NOTE, g = ((Math.PI * NOTE) / Q() / SLOW) * (p.sing || p.thick ? 1 : 0.25), D = (TAU * (f - NOTE)) / SLOW, F = p.sing ? answer(NOTE, p.loud) * g : 0, n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let i = 0; i < n; i++) { const a = re + (-g * re - D * im + F) * h, b = im + (D * a - g * im) * h; re = a; im = b; } if (!broken && p.sing && size() > 1) smash();
      phase += dt * TAU * 1.5; const k = 0.27 * (re * Math.cos(phase) + im * Math.sin(phase)), rim = []; bowl.visible = !broken; rimT.show(!broken);
      if (!broken) { for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = (i / NU) * TAU, [r, y] = ring[j], d = k * (y / H) ** 1.7, R = r * (1 + d * Math.cos(2 * u)); P.setXYZ(j * (NU + 1) + i, R * Math.cos(u), y - 0.12 * k * k * (y / H), R * Math.sin(u)); if (j === NV) rim.push([GX + R * Math.cos(u), Y0 + y, R * Math.sin(u)]); } P.needsUpdate = true; geo.computeVertexNormals(); rimT.set(rim); bits.show(0); bits.done(); const j = size() * 0.12; straw.position.set(GX + 0.12 + j * Math.sin(t * 19), Y0 + 0.98 + j * Math.abs(Math.sin(t * 13)), 0); straw.rotation.set(0.1, 0, -0.42 + j * Math.sin(t * 17)); } else {
        S.forEach((o, i) => { if (o.y > FLOOR + 0.04) { const onTable = Math.abs(o.x - 1.1) < 1.55 && Math.abs(o.z) < 1.15; o.v -= 6 * dt; o.x += o.u * dt; o.y += o.v * dt; o.z += o.w * dt; if (onTable && o.y < TY + 0.03 && o.y > TY - 0.3) { o.y = TY + 0.03; o.v = Math.abs(o.v) * 0.25; o.u *= 0.55; o.w *= 0.55; o.sp *= 0.6; if (o.v < 0.12) { o.v = 0; o.sp = 0; if (Math.hypot(o.u, o.w) < 0.05) o.u = o.w = 0; } } dq.setFromAxisAngle(o.ax, o.sp * dt); o.q.premultiply(dq); } else { o.y = FLOOR + 0.04; o.sp = 0; } bits.turn(i, o.x, o.y, o.z, [o.k, o.k * 0.35, o.k], o.q); }); bits.show(NS); bits.done(); straw.position.set(GX + 0.4, TY + 0.05, 0.35); straw.rotation.set(Math.PI / 2, 0, -1.1); }
      const strong = clamp((p.loud - 65) / 45, 0.15, 1.1); for (let i = 0; i < NW; i++) { const u = ((phase / TAU + i) % NW) / NW, x = lerp(-2.25, 0.1, u); if (!p.sing) waves.hide(i); else waves.turn(i, x, 2.75 + 0.1 * u, 0, (0.2 + 0.85 * u) * (0.6 + 0.4 * strong), face); } waves.done(); { const o = p.sing ? 0.8 + 0.35 * strong + 0.05 * Math.sin(t * 9) : 0; mouth.visible = p.sing; mouth.scale.set(0.0165 * (0.8 + 0.2 * o), 0.0195 * o, 0.0145); } diva.joints.body.rotation.x = -0.02 + 0.015 * Math.sin(t * 1.6);
      if ((clock += dt) < 0.1) return; clock = 0; const a = size(); s.read('a', broken ? 'The glass has broken' : !p.sing ? (a > 0.05 ? 'The glass rings by itself' : 'All quiet') : a > 0.6 ? 'The glass swings wildly' : a > 0.25 ? 'The rim swings strongly' : 'The glass hardly stirs'); s.read('b', `This glass rings at ${NOTE} Hz`); s.read('c', broken ? 'Too much for the glass' : `${fmt(Math.min(1, a) * 100)} % of what breaks it`); s.read('d', p.thick ? 'Thick glass loses its swing at once' : !p.sing ? 'Every glass has its own note' : Math.abs(p.tone - NOTE) > 1 ? 'Wrong note: no build-up' : p.loud > 104 ? 'Right note and very loud' : 'Right note, but not loud enough');
    },
    chart(ctx, w, h, c) {
      const d = []; for (let f = 536; f <= 576; f += 0.25) d.push([f, Math.min(1.3, answer(f, p.loud)) * 100]); const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 536, xmax: 576, ymax: 125, c, xlabel: '', series: [{ data: [[536, 100], [576, 100]], color: c.bad, width: 1.5, dash: [5, 4] }, { data: d, color: c.accent, width: 3 }] }); label(ctx, 'here it breaks', mx(537), my(100) - 5, { color: c.bad, size: 11 }); label(ctx, 'swing of the glass', mx(576) - 4, my(80), { color: c.muted, size: 11, align: 'right' }); for (const f of [540, 550, 560, 570]) label(ctx, `${f} Hz`, mx(f), my(0) + 13, { color: c.muted, size: 11, align: 'center' }); if (p.sing) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.tone), my(Math.min(120, answer(p.tone, p.loud) * 100)), 6, 0, 7); ctx.fill(); }
    },
  };
}

// ---------- 3. skyscraper ----------

// Tower and ball as two coupled oscillators: the ball has 0.5 % of the swinging mass of the tower and nearly the same
// period, oil pistons brake it. Four times faster than real. Sway of the tower at the left: 100 times too large.
function tower(s) {
  const { p } = s, root = s.add(s.group()), NF = 24, HT = 5.4, TX = -2.9, RX = 2, M = 0.4, FAST = 4; root.add(s.ground(0));
  // Glass front painted once: panes that reflect a little differently, pale bars between them.
  const front = s.paint(256, 64, (ctx, w, h) => { const q = s.rng(5), c = s.tone('teal'), pane = new s.THREE.Color(); ctx.fillStyle = '#c9d6d2'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { pane.copy(c).lerp(s.tone(q() > 0.5 ? 'night' : 'glass'), 0.12 + 0.3 * q()); ctx.fillStyle = `#${pane.getHexString()}`; ctx.fillRect((i * w) / 16 + 1.5, (j * h) / 2 + 2, w / 16 - 3, h / 2 - 7); } });
  const town = s.group(); root.add(town); const slabs = Array.from({ length: NF }, (_, i) => { const u = i / (NF - 1), up = (i % 4) / 3, k = 0.62 - 0.2 * u + 0.09 * up, m = s.group(s.textured(new s.THREE.BoxGeometry(k * 2, 0.2, k * 2), front, { rough: 0.25 }), s.box(k * 2 + 0.05, 0.035, k * 2 + 0.05, 'glass', { at: [0, 0.1, 0] })); if (i % 4 === 3) { m.add(s.box(k * 2 + 0.12, 0.05, k * 2 + 0.12, 'bone', { at: [0, 0.12, 0] })); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.add(s.box(x ? 0.05 : 0.2, 0.13, x ? 0.2 : 0.05, 'gold', { at: [x * (k + 0.05), 0.05, z * (k + 0.05)] })); } root.add(m); return m; });
  const spire = s.group(s.box(0.5, 0.2, 0.5, 'bone', { at: [0, -0.42, 0] }), s.box(0.34, 0.26, 0.34, 'teal', { at: [0, -0.2, 0], rough: 0.3 }), s.cyl(0.11, 0.3, 'steel', { at: [0, 0.05, 0], top: 0.08 }), s.cyl(0.035, 0.7, 'steel', { at: [0, 0.5, 0], top: 0.012 })); root.add(spire);
  // The streets around it, with ordinary buildings and trees.
  town.add(s.box(4.1, 0.07, 3.5, 'concrete', { at: [TX, 0.0, 0.1], r: 0.02 }), s.box(1.9, 0.12, 1.9, 'stone', { at: [TX, 0.06, 0], tex: 'stone' })); for (const [x, z, h, w, name, floors] of [[-1.5, -0.9, 0.95, 0.55, 'stone', 5], [-1.55, 0.85, 0.6, 0.6, 'brick', 3], [1.45, -0.95, 0.75, 0.5, 'concrete', 4], [1.5, 0.75, 1.05, 0.5, 'stone', 6], [-0.55, 1.5, 0.45, 0.6, 'sand', 3]]) { const g = block(s, { w, d: 0.5, h, name, floors }); g.position.set(TX + x, 0.03, z); town.add(g); } for (const [x, z] of [[0.35, 1.5], [0.8, 1.55], [-1.2, 0.1], [1.25, 0.0]]) { const g = tree(s, { h: 0.36, seed: 3 }); g.position.set(TX + x, 0.03, z); town.add(g); }
  const room = s.group(); room.position.x = RX; root.add(room); room.add(s.box(5, 0.16, 2.6, 'concrete', { at: [0, 0.3, 0] }), s.box(5, 0.16, 2.6, 'concrete', { at: [0, 4.75, 0] }), s.box(5, 0.09, 0.5, 'concrete', { at: [0, 2.35, -1.05] }), s.box(0.16, 4.5, 2.6, 'glass', { at: [-2.45, 2.5, 0], opacity: 0.35 }), s.box(0.16, 4.5, 2.6, 'glass', { at: [2.45, 2.5, 0], opacity: 0.35 })); for (const x of [-2.3, 2.3]) for (const z of [-1.1]) room.add(s.box(0.22, 4.4, 0.22, 'steel', { at: [x, 2.5, z] })); for (const [x, c] of [[-1.75, 'orange'], [1.75, 'blue']]) { const v = person(s, { h: 0.68, shirt: c }); v.position.set(x, 2.4, -0.95); room.add(v); } for (const k of [-1, 1]) { for (const x of [1.3, 1.6, 1.9, 2.2]) room.add(s.cyl(0.014, 0.42, 'steel', { at: [k * x, 2.6, -0.82] })); for (const y of [2.6, 2.81]) room.add(s.cyl(0.016, 1.1, 'steel', { at: [k * 1.8, y, -0.82], rot: [0, 0, Math.PI / 2] })); for (const z of [-1.28, -0.43, 0.43, 1.28]) room.add(s.box(0.2, 4.4, 0.05, 'steel', { at: [k * 2.45, 2.5, z] })); for (const y of [1.6, 3.2]) room.add(s.box(0.2, 0.05, 2.6, 'steel', { at: [k * 2.45, y, 0] })); room.add(s.box(0.5, 0.2, 0.5, 'steel', { at: [k * 1.95, 0.44, 0.55] })); }
  room.add(s.box(4.9, 0.03, 2.5, '#8d999d', { at: [0, 0.385, 0], rough: 0.6 }), s.box(1.5, 0.18, 1.3, 'steel', { at: [0, 4.6, 0] }));
  const orb = s.group(); for (let i = 0; i < 15; i++) { const y = (i - 7) / 7.5; orb.add(s.cyl(1.1 * Math.sqrt(1 - y * y), 0.125, 'gold', { at: [0, y * 1.1, 0], rough: 0.34 })); } for (const q of [0, Math.PI / 2]) orb.add(s.ring(1.13, 0.045, 'steel', { arc: Math.PI, rot: [0, q + Math.PI / 4, Math.PI], at: [0, 0.02, 0] })); orb.add(s.cyl(0.62, 0.1, 'steel', { at: [0, 1.0, 0] })); room.add(orb); const ropes = [[-0.45, 0.4], [0.45, 0.4], [-0.45, -0.4], [0.45, -0.4]].map(([x, z]) => { const r = s.rope(1, 'steel', { r: 0.028 }); room.add(r.bodies.mesh, r.joints.mesh); return { r, x, z }; }), pistons = [-1, 1].map((k) => { const a = s.rope(1, 'red', { r: 0.075 }), b = s.rope(1, 'steel', { r: 0.045 }); room.add(a.bodies.mesh, a.joints.mesh, b.bodies.mesh, b.joints.mesh); return { a, b, k }; });
  const zoom = [0, 1].map(() => { const r = s.rope(1, 'muted', { r: 0.012, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), gusts = s.many('ball', 90, 'sky', { r: 0.045, seg: 8, cast: false, opacity: 0.8 }); root.add(gusts.mesh); const rand = s.rng(3), Q = Array.from({ length: 90 }, () => [rand(), rand.range(0.8, 5.6), rand.range(-0.9, 0.9), rand.range(0.7, 1.2)]);
  let x1 = 0, v1 = 0, x2 = 0, v2 = 0, time = 0, clock = 0, hist = [], shake = -1, wide = 0; const W1 = TAU / SELF, MU = 0.005, Z1 = 0.01, W2 = W1 / (1 + MU), Z2 = 0.045;
  s.anchor('weight', () => root.visible && [RX + orb.position.x + 0.5, 2.05, 1.02]); s.anchor('top', () => root.visible && [TX + x1 + 0.3, 5, 0.35]); s.anchor('piston', () => root.visible && [RX + 1.15 + orb.position.x * 0.5, 0.95, 0.7]); s.anchor('street', () => root.visible && [TX + 0.7, 0.1, 0.9]);
  return {
    root, start() { x1 = v1 = x2 = v2 = 0; time = 0; hist = []; shake = -1; clock = 1; wide = 0; }, quake() { x1 = v1 = x2 = v2 = 0; time = 0; hist = []; clock = 1; shake = 0; wide = 0; },
    update(dt) {
      const T = dt * FAST, n = Math.max(1, Math.ceil(T / 0.04)), h = T / n; let push = 0, ground = 0; for (let i = 0; i < n; i++) { time += h; if (shake >= 0) { shake += h; const e = shake < 45 ? Math.sin((Math.PI * shake) / 45) ** 2 : 0; ground = e * (0.034 * Math.sin((TAU * shake) / 6.6) + 0.12 * Math.sin((TAU * shake) / 2.3) + 0.09 * Math.sin((TAU * shake) / 3.7 + 1)); push = 0; if (shake > 110) shake = -1; } else { push = 0.0087 * Math.sin((TAU * time) / p.gust); }
        const rel = x2 - x1, rv = v2 - v1, link = p.ball ? W2 * W2 * rel + 2 * Z2 * W2 * rv : 0; v1 += (push - ground * 0.25 - W1 * W1 * x1 - 2 * Z1 * W1 * v1 + MU * link) * h; x1 += v1 * h; if (p.ball) { v2 += (-link - ground * 0.25) * h; x2 += v2 * h; } else { x2 += (x1 - x2) * Math.min(1, h); v2 = v1; } }
      const gx = shake >= 0 ? ground * 1.1 : 0; town.position.x = gx; slabs.forEach((m, i) => { const u = i / (NF - 1); m.position.set(TX + gx + x1 * 1.0 * u ** 1.5, 0.12 + u * HT, 0); m.rotation.z = -x1 * 0.25 * u ** 0.5; }); spire.position.set(TX + gx + x1 * 1.12, HT + 0.72, 0); spire.rotation.z = -x1 * 0.3;
      const o = clamp((x2 - x1) * M, -1.05, 1.05); room.position.x = RX + x1 * M + gx; orb.position.set(o, 2.05, 0); ropes.forEach((q) => q.r.set([[q.x, 4.67, q.z], [q.x + o, 2.85, q.z]])); pistons.forEach((q) => { const foot = [q.k * 1.95, 0.45, 0.55], eye = [q.k * 0.75 + o, 1.45, 0.55], mid = foot.map((v, i) => lerp(v, eye[i], 0.55 / Math.max(0.6, Math.hypot(eye[0] - foot[0], eye[1] - foot[1])))); q.a.set([foot, mid]); q.b.set([mid, eye]); });
      const tx = TX + x1 * 0.9; zoom[0].set([[tx + 0.45, 5.05, 0.4], [room.position.x - 2.5, 4.8, 1.3]]); zoom[1].set([[tx + 0.45, 4.6, 0.4], [room.position.x - 2.5, 0.25, 1.3]]); const blow = shake >= 0 ? 0 : 0.5 + 0.5 * Math.sin((TAU * time) / p.gust); Q.forEach((q, i) => { q[0] = (q[0] + dt * (0.1 + 0.5 * blow) * q[3]) % 1; if (shake >= 0) gusts.hide(i); else gusts.at(i, -6.4 + 2.8 * q[0], q[1], q[2], 0.4 + blow); }); gusts.done();
      if ((clock += dt) < 0.1) return; clock = 0; wide = Math.max(wide * 0.985, Math.abs(x1)); hist.push([time, x1 * 100]); if (hist.length > 900) hist.shift(); s.read('a', shake >= 0 ? (shake < 45 ? 'The ground shakes' : 'The shaking is over, the tower sways on') : Math.abs(p.gust - SELF) < 0.5 ? 'The gusts hit the rhythm of the tower' : 'The gusts miss the rhythm of the tower'); s.read('b', `${SELF} seconds to and fro`); s.read('c', `Top floor sways ${fmt(wide * 100)} cm to each side`); s.read('d', p.ball ? 'The ball swings later and pulls the tower back' : 'The ball is held fast and does nothing');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(120, time), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: e - 120, xmax: e, ymin: -60, ymax: 60, c, xlabel: 'time', series: [{ data: [[e - 120, 0], [e, 0]], color: c.rule, width: 1 }, { data: hist.filter((q) => q[0] > e - 120), color: c.accent, width: 2.5 }] }); for (const v of [-50, 0, 50]) label(ctx, `${String(v).replace('-', '−')} cm`, 52, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'sway of the top floor (2 minutes)', mx(e) - 4, 22, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
