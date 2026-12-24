// Pain, warmth and cold in three scenes: a bumped knee whose alarm has to pass a gate in the spinal cord, two hands that
// get used to cold and warm water, and sunburnt skin whose heat channels open too early.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, chair, table, hand, organ } from '../sim/props.js';

const smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

// The knee. Real nerve signals come much faster than the eye can follow: this scene runs ten times slower.
const SLOW = 0.1, FIBRES = 10, HURT = 9, RUB = 50; // signals a second: of each of ten pain fibres after a hard knock, of the touch fibre at full rubbing (chosen)
const LEAK = 0.03, PUSH = 0.6, BRAKE = 0.5, FADE = 0.03; // relay cell: a leaky counter that sends a signal when it reaches 1 (chosen, so that firm rubbing halves the pain)
// The bowls. The skin adapts fully between 28 and 37.5 °C, within about 25 minutes (Kenshalo and Scott 1966).
const FAST = 30, COLD = 18, WARM = 40, FREE = 33, LOW = 28, HIGH = 37.5, SKIN = 25, HABIT = 240, JUMP = 14; // seconds, °C
// The sunburn. Healthy skin begins to hurt at 44 °C, skin with a sunburn of two doses 2.6 to 4.5 °C earlier (Siebenga et al. 2019).
const PAIN_AT = 44, burnt = (dose, pill) => 4.5 * (1 - Math.exp(-0.75 * dose)) * (pill ? 0.5 : 1), BURN = ['none', 'light', 'red and sore', 'strong'];

export default {
  id: 'pain',
  label: 'A seated person rubs a bumped knee; two nerve fibres run from it to a large slice of the spinal cord and on to the brain',
  shadow: 7,
  views: {
    home: { from: [1.0, 3.5, 12.2], at: [0.2, 2.45, 0] },
    knee: { from: [0.5, 3.4, 5.0], at: [-1.95, 1.35, 0.6] },
    gate: { from: [2.6, 3.2, 7.4], at: [1.75, 2.55, 0] },
    brain: { from: [2.6, 3.6, 9.6], at: [2.1, 3.0, 0] },
    bowls: { from: [0, 5.1, 11], at: [0, 1.75, 0] },
    middle: { from: [0, 3.9, 7.6], at: [0, 1.7, 0] },
    burn: { from: [0.4, 3.9, 12.2], at: [0.35, 2.15, 0] },
    arm: { from: [-1.6, 4.0, 8.2], at: [-1.7, 1.9, 0] },
    ending: { from: [3.0, 2.8, 7.6], at: [3.0, 2.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'rub', options: [{ value: 'rub', label: 'A bumped knee', view: 'home' }, { value: 'bowls', label: 'Three bowls', view: 'bowls' }, { value: 'burn', label: 'Sunburn', view: 'burn' }] },
    knock: { label: 'How hard the knock was', min: 0, max: 10, step: 1, value: 8, digits: 0, when: (p) => p.mode === 'rub' },
    rub: { label: 'Rubbing', min: 0, max: 100, step: 10, value: 0, format: (v) => (v < 5 ? 'none' : v < 45 ? 'gently' : v < 85 ? 'well' : 'firmly'), when: (p) => p.mode === 'rub' },
    gate: { label: 'Gate cell at work', value: true, when: (p) => p.mode === 'rub' },
    place: { label: 'Where the hands are', value: 'apart', options: [{ value: 'out', label: 'In the air' }, { value: 'apart', label: 'One cold, one warm' }, { value: 'middle', label: 'Both in the middle' }], when: (p) => p.mode === 'bowls' },
    mid: { label: 'Water in the middle bowl', min: 24, max: 38, step: 1, value: 32, unit: '°C', digits: 0, when: (p) => p.mode === 'bowls' },
    water: { label: 'Water of the shower', min: 25, max: 46, step: 1, value: 38, unit: '°C', digits: 0, when: (p) => p.mode === 'burn' },
    dose: { label: 'Sunburn', min: 0, max: 3, step: 1, value: 2, format: (v) => BURN[Math.round(v)], when: (p) => p.mode === 'burn' },
    pill: { label: 'Painkiller taken', value: false, when: (p) => p.mode === 'burn' },
  },
  actions: { bump: { label: 'Bump the knee', primary: true }, soak: 'Start the bowls again', reset: 'Reset' },
  readouts: {
    a: { rub: 'Alarm from the knee', bowls: 'Skin of the left hand', burn: 'Healthy skin hurts from' },
    b: { rub: 'Touch signals', bowls: 'It feels', burn: 'Burnt skin hurts from' },
    c: { rub: 'Passed on to the brain', bowls: 'Skin of the right hand', burn: 'Heat channels open' },
    d: { rub: 'It hurts', bowls: 'It feels', burn: 'The water on the arm' },
  },
  notes: {
    bruise: { title: 'The bump', text: 'Bruised cells spill chemicals. Bare nerve endings notice them and raise the alarm.' },
    gatecell: { title: 'The gate cell', text: 'Touch wakes it up. Then it holds back the relay cell next to it.' },
    relay: { title: 'The relay cell', text: 'It adds up the pain signals. When enough come together, it sends one on to the brain.' },
    left: { title: 'Left hand', text: 'Blue dots are signals of fibres for cool, red dots of fibres for warm.' },
    bowl: { title: 'Lukewarm water', text: 'One bowl, one temperature, and still two feelings.' },
    channel: { title: 'Heat channel', text: 'A protein with a gate. Heat opens it, charged atoms rush in, and the nerve fires.' },
    red: { title: 'Burnt by the sun', text: 'Hurt cells release messengers that make the nerve endings touchy.' },
  },
  anchors: ['rubbing', 'touch', 'painline', 'up', 'right', 'coldbowl', 'warmbowl', 'pale', 'drops'],
  chart: { height: 140, label: 'Signals of the nerves, or what the two hands feel, or how many heat channels are open' },

  build(s) {
    const { p } = s, scenes = { rub: knee(s), bowls: bowls(s), burn: burn(s) };
    s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, place() { scenes.bowls.move(); } },
      act: {
        bump() { s.set('mode', 'rub'); if (p.knock < 1) s.set('knock', 8); scenes.rub.hit(); },
        soak() { s.set('mode', 'bowls'); s.set('place', 'apart'); scenes.bowls.start(); },
        reset() { for (const [k, v] of Object.entries({ knock: 8, rub: 0, gate: true, place: 'apart', mid: 32, water: 38, dose: 2, pill: false })) s.set(k, v); scenes.rub.hit(); scenes.bowls.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the knee and the gate in the spinal cord ----------

function knee(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(11);
  // A child on a chair, one hand on the knee.
  const seat = chair(s, { h: 2.5 }), you = person(s, { h: 4.3, shirt: 'orange', trousers: '#46506a', child: true, hairstyle: 'short' }), set = s.group(seat, you);
  you.position.set(0, -0.73, 0.14); set.rotation.y = 0.95; take(set, -3.15, 0, 0);
  const rest = { lLeg: [-1.5, 0, 0.08], rLeg: [-1.5, 0, -0.08], lShin: [1.42, 0, 0], rShin: [1.42, 0, 0], rArm: [-0.4, 0, -0.1], rFore: [-0.75, 0, 0], head: [0.28, 0, 0], body: [0.12, 0, 0] };
  you.pose(rest); root.updateMatrixWorld(true);
  const kneeAt = you.joints.lShin.getWorldPosition(new THREE.Vector3()), swell = s.sculpt([{ ball: [0, 0, 0], r: [0.17, 0.13, 0.17] }], 'red', { cell: 0.03, rough: 0.6 }); take(swell); swell.position.copy(kneeAt).add(new THREE.Vector3(0.12, 0.13, 0.09));
  // Shoulder and elbow angles that bring the left palm to a point on the thigh, found by trying.
  const reach = (goal) => { let best = null; const v = new THREE.Vector3(), J = you.joints; for (let a = -1.5; a <= 0.1; a += 0.05) for (let b = -1.7; b <= 0; b += 0.05) for (let z = -0.35; z <= 0.36; z += 0.1) { J.lArm.rotation.set(a, 0, z); J.lFore.rotation.set(b, 0, 0); J.lArm.updateMatrixWorld(true); const d = J.lFore.localToWorld(v.set(0, -0.3, 0)).distanceTo(goal); if (!best || d < best.d) best = { d, a, b, z }; } return [best.a, best.b, best.z]; };
  const hip = you.joints.lLeg.getWorldPosition(new THREE.Vector3()), spot = (u, up) => hip.clone().lerp(kneeAt, u).add(new THREE.Vector3(0, up, 0)), LAP = reach(spot(0.5, 0.27)), REAR = reach(spot(0.86, 0.21)), FRONT = reach(spot(1.08, 0.2));
  const flash = s.glow('red', 1.6, { opacity: 0 }); take(flash); flash.position.copy(swell.position);

  // Slice of the spinal cord: white matter round a grey butterfly. The back of the body is at the top.
  const C = [1.75, 2.5, 0], R = 1.55, D = 0.42, F = D / 2, disc = s.group(); take(disc, ...C);
  const outline = (r) => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, q = 1 - 0.1 * Math.exp(-(((a - Math.PI / 2) / 0.14) ** 2)) - 0.16 * Math.exp(-(((a - Math.PI * 1.5) / 0.11) ** 2)); return [Math.cos(a) * r * 1.12 * q, Math.sin(a) * r * q]; });
  disc.add(s.extrude(outline(R), D, '#ead8b4', { bevel: 0.03, rough: 0.6 }));
  const half = [[0.0, 0.14], [0.22, 0.2], [0.42, 0.52], [0.52, 0.9], [0.66, 1.16], [0.86, 1.2], [0.92, 1.0], [0.8, 0.62], [0.74, 0.2], [0.86, -0.12], [1.02, -0.5], [0.98, -0.86], [0.74, -0.98], [0.5, -0.8], [0.4, -0.42], [0.2, -0.16], [0.0, -0.14]], wing = new THREE.CatmullRomCurve3([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector3(x, y, 0)), true).getPoints(s.low ? 70 : 150).map((v) => [v.x, v.y]);
  const grey = s.extrude(wing, 0.05, '#cf9f95', { bevel: 0.015, rough: 0.7 }); grey.position.z = F + 0.03; disc.add(grey);
  disc.add(s.cyl(0.05, 0.03, '#7c5a55', { at: [0, 0, F + 0.07], rot: [Math.PI / 2, 0, 0] }));
  take(s.cyl(0.62, 0.14, 'darkwood', { at: [C[0], 0.07, 0] })); take(s.cyl(0.07, C[1] - R, 'darkwood', { at: [C[0], (C[1] - R) / 2 + 0.05, 0] })); take(s.ring(0.3, 0.05, 'darkwood', { arc: Math.PI, at: [C[0], C[1] - R + 0.2, 0], rot: [0, 0, Math.PI] }));
  // Cells in the upper horn: star shapes with a round body.
  const Z = F + 0.16, cell = (at, r, name, arms) => { const parts = [{ ball: [0, 0, 0], r }]; for (const [dx, dy] of arms) parts.push({ limb: [[0, 0, 0], [dx * 0.55, dy * 0.6, 0.02], [dx, dy, 0]], r: [r * 0.45, r * 0.12] }); const m = s.sculpt(parts, name, { cell: 0.022, melt: 0.05, rough: 0.45 }); m.material = m.material.clone(); m.material.emissive = s.tone(name); m.material.emissiveIntensity = 0; take(m, C[0] + at[0], C[1] + at[1], Z); return m; };
  const GATE = [-1.12, 0.78], RELAY = [-0.55, 0.4], inhibitor = cell(GATE, 0.16, 'blue', [[-0.24, 0.16], [-0.26, -0.1], [0.02, 0.32], [0.05, -0.27]]), relay = cell(RELAY, 0.22, 'violet', [[-0.12, 0.4], [0.16, 0.36], [-0.34, 0.12], [-0.3, -0.2], [0.12, -0.34]]);
  const P = (x, y, z = Z) => [C[0] + x, C[1] + y, z], from = swell.position.toArray();
  // Two fibres from the knee: the thick one for touch, the thin one for pain. The third leads up to the brain.
  const path = (pts) => new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), fibre = (curve, r, name) => take(s.mesh(new THREE.TubeGeometry(curve, s.low ? 60 : 140, r, 10), name, { rough: 0.45 }));
  const touchWay = path([[from[0] + 0.06, from[1] + 0.02, from[2] + 0.1], [from[0] + 0.7, from[1] + 0.55, 0.7], [-0.45, 3.55, 0.6], P(-1.75, 1.25, 0.5), P(-1.3, 1.08), P(-1.14, 0.84)]), painWay = path([[from[0] + 0.12, from[1] - 0.12, from[2] + 0.06], [from[0] + 0.85, from[1] + 0.2, 0.8], [-0.35, 3.0, 0.7], P(-1.8, 0.72, 0.55), P(-1.35, 0.3), P(-0.62, 0.4)]);
  const upWay = path([P(-0.42, 0.36), P(0.1, -0.18, Z + 0.02), P(0.85, -0.35), P(1.5, 0.25, 0.5), [3.55, 3.3, 0.35], [3.72, 4.0, 0.1], [3.72, 4.35, 0.0]]), brakeWay = path([P(-1.02, 0.72), P(-0.86, 0.66, Z + 0.07), P(-0.7, 0.52)]);
  fibre(touchWay, 0.05, 'teal'); fibre(painWay, 0.026, 'red'); fibre(upWay, 0.032, 'violet'); fibre(brakeWay, 0.024, 'blue'); take(s.ball(0.06, 'blue', { at: P(-0.69, 0.52) }));
  const head = organ(s, 'brain', { size: 1.75 }); take(head, 3.72, 4.95, 0); head.rotation.y = -0.7; const glow = s.glow('red', 2.6, { opacity: 0 }); take(glow, 3.72, 4.95, 0.9);
  const N = 60, dots = take(s.many('ball', N, 'red', { r: 0.08, cast: false })), runs = [], tones = { touch: s.tone('teal'), pain: s.tone('red'), up: s.tone('violet'), brake: s.tone('blue') }, ways = { touch: [touchWay, 0.9], pain: [painWay, 1.5], up: [upWay, 1.2], brake: [brakeWay, 0.25] };
  s.label('touch fibre', on(() => touchWay.getPoint(0.5)), { side: 'top', plain: true }); s.label('pain fibre', on(() => painWay.getPoint(0.42)), { side: 'bottom', plain: true }); s.label('slice of the spinal cord', on(() => [C[0] + 0.2, C[1] - R - 0.05, 0.3]), { side: 'bottom', plain: true }); s.label('to the brain', on(() => upWay.getPoint(0.72)), { side: 'right', plain: true });
  s.anchor('bruise', on(() => swell.position)); s.anchor('gatecell', on(() => P(...GATE, Z + 0.1))); s.anchor('relay', on(() => P(...RELAY, Z + 0.14))); s.anchor('touch', on(() => touchWay.getPoint(0.42))); s.anchor('painline', on(() => painWay.getPoint(0.35))); s.anchor('up', on(() => [3.72, 4.6, 0.6]));
  const palm = new THREE.Vector3(); s.anchor('rubbing', on(() => you.joints.lFore.localToWorld(palm.set(0, -0.28, 0))));

  const on1 = s.tone('blue'), off1 = s.tone('#b9b6ae');
  // The model: ten pain fibres push the relay cell, the gate cell brakes it. Rates are counted over the last three seconds of nerve time.
  let V = 0, brake = 0, clock = 0, now = 0, nextTouch = 0, hitT = 9, lit = 0, litGate = 0, ache = 0; const log = { touch: [], pain: [], up: [] }, WINDOW = 1.2;
  const step = (dt) => {
    now += dt; const rate = (HURT * p.knock) / 10, push = [];
    for (let i = 0; i < FIBRES; i++) if (rand() < rate * dt) push.push(i);
    V *= Math.exp(-dt / LEAK); brake *= Math.exp(-dt / FADE);
    if (push.length) { V += PUSH * push.length / (1 + brake); log.pain.push(now); if (runs.length < N) runs.push({ k: 'pain', u: 0 }); }
    if (p.rub > 4 && now >= nextTouch) { const r = (RUB * p.rub) / 100; nextTouch = now + (0.6 + 0.8 * rand()) / r; log.touch.push(now); if (runs.length < N) runs.push({ k: 'touch', u: 0 }); if (p.gate) { brake += BRAKE; litGate = 1; if (runs.length < N) runs.push({ k: 'brake', u: 0 }); } }
    if (V >= 1) { V = 0; lit = 1; log.up.push(now); if (runs.length < N) runs.push({ k: 'up', u: 0 }); }
  };
  // What the model settles at, worked out over 40 seconds of nerve time, so that the numbers do not flicker.
  const memo = new Map(), settle = () => {
    const key = `${Math.round(p.knock)}|${Math.round(p.rub / 10)}|${p.gate}`; if (memo.has(key)) return memo.get(key);
    const q = s.rng(5), dt = 0.001, rate = (HURT * p.knock) / 10, touch = (RUB * p.rub) / 100; let v = 0, b = 0, out = 0, pains = 0, next = 0;
    for (let i = 0; i < 40000; i++) { v *= 1 - dt / LEAK; b *= 1 - dt / FADE; if (q() < rate * FIBRES * dt) { v += PUSH / (1 + b); pains++; } if (touch > 2 && i * dt >= next) { next = i * dt + (0.6 + 0.8 * q()) / touch; if (p.gate) b += BRAKE; } if (v >= 1) { v = 0; out++; } }
    const got = { pain: pains / 40, touch: touch > 2 ? touch : 0, out: out / 40 }; memo.set(key, got); return got;
  };
  const words = (r) => (r < 0.5 ? 'not at all' : r < 8 ? 'a little' : r < 16 ? 'moderately' : r < 26 ? 'a lot' : 'very much');
  return {
    root,
    hit() { hitT = 0; ache = 0; },
    update(dt, t) {
      let left = dt * SLOW; while (left > 1e-9) { const h = Math.min(0.002, left); step(h); left -= h; }
      for (const l of Object.values(log)) while (l.length && l[0] < now - WINDOW) l.shift();
      let k = 0; for (let i = runs.length - 1; i >= 0; i--) { const r = runs[i]; r.u += dt / ways[r.k][1]; if (r.u >= 1) runs.splice(i, 1); }
      for (const r of runs) { const v = ways[r.k][0].getPoint(r.u); dots.at(k, v.x, v.y, v.z + 0.03, r.k === 'touch' ? 1.15 : r.k === 'brake' ? 0.6 : 0.9).tint(k, tones[r.k]); k++; } dots.show(k).done();
      lit = Math.max(0, lit - dt * 4); litGate = Math.max(0, litGate - dt * 3); relay.material.emissiveIntensity = lit * 0.9; inhibitor.material.emissiveIntensity = litGate * 0.9; inhibitor.material.color.copy(p.gate ? on1 : off1);
      hitT += dt; const shock = Math.max(0, 1 - hitT / 0.9), r = p.rub / 100, near = smooth(r, 0, 0.1), slide = 0.5 + 0.5 * Math.sin(t * (4 + 4 * r)), arm = LAP.map((v, i) => lerp(v, lerp(REAR[i], FRONT[i], slide), near));
      flash.material.opacity = shock * 0.8; swell.scale.setScalar(0.35 + 0.075 * p.knock + 0.05 * shock); swell.visible = p.knock > 0;
      you.pose({ ...rest, head: [0.28 + 0.1 * shock, 0, 0], lArm: [arm[0], 0, arm[2]], lFore: [arm[1], 0, 0] });
      const q = settle(); ache += (q.out - ache) * Math.min(1, dt * 2); glow.material.opacity = clamp(ache / 45, 0, 0.75);
      if ((clock -= dt) < 0) { clock = 0.15; s.read('a', q.pain ? `${fmt(q.pain)} signals a second` : 'none'); s.read('b', q.touch ? `${fmt(q.touch)} signals a second` : 'none'); s.read('c', q.out >= 0.5 ? `${fmt(q.out)} signals a second` : 'none'); s.read('d', words(q.out)); }
    },
    chart(ctx, w, h, c) {
      const x0 = 92, W = w - x0 - 16, rows = [['touch', 'touch fibre', c.good], ['pain', 'pain fibres', c.hot], ['up', 'to the brain', c.accent]];
      rows.forEach(([k, name, col], i) => { const y = 24 + i * 34; ctx.fillStyle = c.rule; ctx.fillRect(x0, y + 12, W, 1); label(ctx, name, x0 - 8, y + 6, { color: c.ink, size: 11.5, align: 'right' }); ctx.fillStyle = col; for (const v of log[k]) ctx.fillRect(x0 + W * (1 - (now - v) / WINDOW) - 1, y - 9, 2, 20); });
      label(ctx, 'each line is one signal; the picture runs ten times slower than life', x0 + W, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- three bowls ----------

function bowls(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(3);
  const desk = table(s, { w: 8.6, d: 3.2, h: 0.14, y: 1.1, legs: 0.96 }); take(desk); const Y = 1.1, X = [-2.75, 0, 2.75];
  const outer = [[0.45, 0], [0.55, 0.03], [0.62, 0.1], [0.95, 0.4], [1.12, 0.78], [1.15, 0.9], [1.1, 0.9], [1.06, 0.78], [0.9, 0.44], [0.55, 0.14], [0, 0.1]];
  const waters = X.map((x, i) => { take(s.lathe(outer, ['#dfe6ea', '#efe9dc', '#ecd9cf'][i], { rough: 0.35, seg: 64 }), x, Y, 0); const m = s.disc(1.05, 'water', { opacity: 0.72, rough: 0.12 }); m.material = m.material.clone(); m.renderOrder = 3; take(m, x, Y + 0.74, 0); return m; });
  const steam = Array.from({ length: 7 }, () => { const m = s.glow(s.c.dark ? '#d8dde0' : '#e2e6e8', 0.8, { opacity: 0, add: false }); take(m); m.userData = { u: rand(), x: rand.range(-0.6, 0.6), z: rand.range(-0.5, 0.4) }; return m; });
  // Two hands with a bit of arm. The left hand is on the left, as you see your own.
  const own2 = s.tone('skin'), blue = s.tone('#a9b4cf'), rosy = s.tone('#ee8a72'), make = (side) => {
    const g = s.group(), h = hand(s, { size: 1.42 }); h.scale.x *= side; h.rotation.y = Math.PI; const flesh = []; h.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); flesh.push(m.material); } });
    const fore = s.loft([{ at: [0, 0.32, 0], r: [0.19, 0.14] }, { at: [0, 0.9, 0], r: [0.22, 0.19] }, { at: [0, 1.7, 0], r: [0.3, 0.27] }], 'skin', { rough: 0.6 }); fore.material = fore.material.clone(); flesh.push(fore.material);
    const cuff = s.loft([{ at: [0, 1.45, 0], r: [0.33, 0.3] }, { at: [0, 1.52, 0], r: [0.36, 0.33] }, { at: [0, 3.2, 0], r: [0.46, 0.42] }], 'accent', { rough: 0.85, tex: 'fabric' }); g.add(h, fore, cuff); g.rotation.x = 0.3; take(g); h.curl(0.12);
    return { g, flesh, side, x: 0, y: 0, T: FREE, A: FREE, S: 0, was: FREE, runs: [], due: [0, 0] };
  }, L = make(1), Rr = make(-1), hands = [L, Rr];
  const dots = take(s.many('ball', 90, 'blue', { r: 0.06, cast: false })), cool = s.tone('blue'), hot = s.tone('red');
  const tags = X.map((x, i) => s.label('', on(() => [x, Y + 0.05, 1.12]), { side: 'bottom' })), feel = hands.map((h) => s.label('', on(() => [h.x + h.side * -0.35, h.y + 1.35, 0.5]), { side: h.side > 0 ? 'left' : 'right' }));
  s.anchor('left', on(() => [L.x, L.y + 0.7, 0.4])); s.anchor('right', on(() => [Rr.x, Rr.y + 0.7, 0.4])); s.anchor('bowl', on(() => [0, Y + 0.76, 0.75])); s.anchor('coldbowl', on(() => [X[0], Y + 0.76, 0.8])); s.anchor('warmbowl', on(() => [X[2], Y + 0.76, 0.8]));
  const goal = (h) => (p.place === 'out' ? [h.side > 0 ? -1.4 : 1.4, Y + 2.7] : p.place === 'apart' ? [h.side > 0 ? X[0] : X[2], Y + 1.42] : [h.side * -0.44, Y + 1.42]);
  const bath = (h) => (h.y > Y + 1.95 ? FREE : Math.abs(h.x) < 1.3 ? p.mid : h.x < 0 ? COLD : WARM);
  let time = 0, log = [], clock = 0, tick = 0;
  const word = (S) => (S > 6 ? 'hot' : S > 3.2 ? 'warm' : S > 0.7 ? 'slightly warm' : S < -11 ? 'very cold' : S < -2.7 ? 'cold' : S < -0.7 ? 'slightly cool' : 'neither warm nor cold');
  const start = () => { time = 0; log = []; for (const h of hands) { h.T = h.A = h.was = FREE; h.S = 0; h.runs.length = 0; [h.x, h.y] = goal(h); h.y = Y + 2.7; } };
  start();
  return {
    root, start, move() { tick = 0; },
    update(dt, t) {
      for (const h of hands) { const [gx, gy] = goal(h), far = Math.abs(gx - h.x) > 0.25, up = far ? Y + 2.55 : gy; h.y += clamp(up - h.y, -dt * 2.6, dt * 2.6); if (!far || h.y > Y + 2.3) h.x += clamp(gx - h.x, -dt * 3.4, dt * 3.4); h.g.position.set(h.x, h.y, 0.02); }
      // Heat goes into the skin, the feeling follows the change, and the nerves slowly get used to the new temperature.
      let left = dt * FAST; time += left; while (left > 1e-9) { const q = Math.min(1, left); left -= q; for (const h of hands) { const T0 = h.T; h.T += (bath(h) - h.T) * (1 - Math.exp(-q / SKIN)); h.A += (clamp(h.T, LOW, HIGH) - h.A) * (1 - Math.exp(-q / HABIT)); h.S = h.T - h.A + (JUMP * (h.T - T0)) / q; } }
      if ((tick += dt) > 0.1) { tick = 0; log.push([time / 60, L.S, Rr.S]); if (log.length > 700) log.shift(); }
      waters[0].material.color.set('#5f9fc6'); waters[1].material.color.copy(cool).lerp(hot, clamp((p.mid - 18) / 24, 0, 1)).lerp(s.tone('water'), 0.7); waters[2].material.color.set('#d98b77');
      let k = 0; for (const h of hands) {
        for (const m of h.flesh) m.color.copy(own2).lerp(h.T < FREE ? blue : rosy, clamp(Math.abs(h.T - FREE) / 18, 0, 0.75));
        // Signals a second of the two kinds of fibre: both hum a little, one gets loud (chosen).
        [2 + 1.6 * Math.max(0, -h.S), 1 + 1.6 * Math.max(0, h.S)].forEach((rate, j) => { h.due[j] -= dt * Math.min(9, rate); if (h.due[j] <= 0) { h.due[j] += 1; if (h.runs.length < 44) h.runs.push([j, 0]); } });
        for (let i = h.runs.length - 1; i >= 0; i--) { const r = h.runs[i]; r[1] += dt * 0.75; if (r[1] >= 1) { h.runs.splice(i, 1); continue; } const u = r[1], yy = lerp(-0.55, 1.42, u), out = 0.19 + 0.09 * smooth(yy, 0.2, 1.4), sx = (r[0] ? 0.08 : -0.08), c0 = Math.cos(0.3), s0 = Math.sin(0.3); dots.at(k, h.x + sx, h.y + yy * c0 - out * s0, 0.02 + yy * s0 + out * c0, 1).tint(k, r[0] ? hot : cool); k++; }
      } dots.show(k).done();
      for (const m of steam) { m.userData.u = (m.userData.u + dt * 0.22) % 1; const u = m.userData.u; m.position.set(X[2] + m.userData.x + 0.12 * Math.sin(t + u * 5), Y + 0.9 + u * 1.4, m.userData.z); m.material.opacity = 0.32 * Math.sin(Math.PI * u); m.scale.setScalar(0.6 + 0.7 * u); }
      waters.forEach((m, i) => { m.position.y = Y + 0.74 + 0.006 * Math.sin(t * 2 + i); });
      if ((clock -= dt) < 0) { clock = 0.12; tags[0].set(`${COLD} °C`); tags[1].set(`${fmt(p.mid)} °C`); tags[2].set(`${WARM} °C`); hands.forEach((h, i) => { feel[i].set(word(h.S)); feel[i].el.style.setProperty('--tone', `var(--${h.S > 0.7 ? 'hot' : h.S < -0.7 ? 'cold' : 'muted'})`); s.read(i ? 'c' : 'a', `${fmt(h.T)} °C`); s.read(i ? 'd' : 'b', word(h.S)); }); }
    },
    chart(ctx, w, h, c) {
      const x1 = Math.max(12, time / 60), x0 = x1 - 12, cut = (v) => clamp(v, -18, 18), view = log.filter((d) => d[0] >= x0), { my } = plot(ctx, { x: 66, y: 10, w: w - 82, h: h - 34, c, grid: 2, xmin: x0, xmax: x1, ymin: -18, ymax: 18, series: [{ data: view.map((d) => [d[0], cut(d[1])]), color: c.cold, width: 2.6 }, { data: view.map((d) => [d[0], cut(d[2])]), color: c.hot, width: 2.6 }] });
      label(ctx, 'feels warm', 60, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'neutral', 60, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'feels cold', 60, h - 28, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'left hand', 66, h - 6, { color: c.cold, size: 12 }); label(ctx, 'right hand', 126, h - 6, { color: c.hot, size: 12 }); label(ctx, w < 520 ? '12 minutes, 30 times faster' : 'the last 12 minutes; the picture runs 30 times faster than life', w - 16, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- a sunburnt arm under the shower ----------

function burn(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(8);
  take(s.box(10.6, 5.4, 0.16, '#dfe6e2', { rough: 0.3 }), 0, 2.7, -2.2); for (let i = -7; i <= 7; i++) take(s.box(0.03, 5.4, 0.02, '#c3ccc8', { r: 0, cast: false }), i * 0.7, 2.7, -2.115); for (let i = 1; i < 8; i++) take(s.box(10.6, 0.03, 0.02, '#c3ccc8', { r: 0, cast: false }), 0, i * 0.7, -2.115); take(s.box(10.6, 0.14, 4.4, '#cfd6d2', { at: [0, -0.0, -0.1], rough: 0.4 }));
  // Shower head with its pipe.
  const HX = -1.75, HY = 4.45, rose = s.group(s.lathe([[0.02, 0.34], [0.1, 0.32], [0.14, 0.16], [0.8, 0.05], [0.84, 0], [0.8, -0.03], [0, -0.03]], 'steel', { rough: 0.25, metal: 0.8 }), s.tube([[0, 0.3, 0], [0, 0.62, -0.1], [0, 0.78, -0.6], [0, 0.78, -2.1]], 0.075, 'steel', { rough: 0.25, metal: 0.8 })); take(rose, HX, HY, 0);
  // The arm comes out of a sleeve on the left; what the shirt had covered is pale, the rest is burnt.
  const pale = s.mat('skin').clone(), red = s.mat('skin').clone(), arm = s.group(); take(arm, 0, 1.95, 0);
  const part = (rings, m) => { const o = s.loft(rings.map(([x, y, a, b]) => ({ at: [x, y, 0], r: [a, b] })), 'skin', { steps: 6, seg: 40 }); o.material = m; arm.add(o); return o; };
  part([[-5.4, 0.2, 0.5, 0.52], [-4.4, 0.14, 0.47, 0.5], [-3.35, 0.1, 0.44, 0.46]], pale); part([[-3.36, 0.1, 0.44, 0.46], [-2.8, 0.09, 0.43, 0.45], [-2.0, 0.08, 0.45, 0.45], [-1.2, 0.04, 0.38, 0.4], [-0.5, 0.0, 0.28, 0.31], [-0.05, 0, 0.23, 0.24], [0.12, 0, 0.21, 0.2]], red);
  const h = hand(s, { size: 1.75 }); h.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'ZXY'); h.position.set(0.3, 0, 0); arm.add(h); h.curl(0.2); h.traverse((m) => { if (m.isMesh) m.material = red; });
  const mark = s.label('covered by the shirt', on(() => [-4.15, 2.62, 0.3]), { side: 'top', plain: true }); void mark; s.label('burnt', on(() => p.dose > 0.5 && [-2.35, 2.5, 0.3]), { side: 'top', tone: 'hot' });
  // Water: drops fall, hit the arm and run off.
  const ND = s.low ? 90 : 220, drops = take(s.many(new THREE.SphereGeometry(0.03, 8, 6).scale(1, 2.6, 1), ND, '#7fc0da', { cast: false, opacity: 0.8 })), seeds = Array.from({ length: ND }, () => ({ x: rand.range(-1, 1), z: rand.range(-0.5, 0.5), u: rand(), v: rand.range(0.85, 1.15) })), top = (x) => 1.95 + 0.06 + 0.42 * clamp(1 - (x + 1.6) * 0.12, 0.6, 1);
  const steam = Array.from({ length: 6 }, () => { const m = s.glow(s.c.dark ? '#d8dde0' : '#ffffff', 1.2, { opacity: 0, add: false }); take(m); m.userData = { u: rand(), x: rand.range(-1.2, 1.2), z: rand.range(-0.2, 0.8) }; return m; });

  // Through the magnifying glass: the skin of one nerve ending with its heat channels.
  const O = [3.25, 2.35, 0.2], RAD = 1.72, glass = s.group(); take(glass, ...O); glass.add(s.cyl(RAD, 0.06, s.c.dark ? '#3a3330' : '#fdf3ec', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.62], r: 0 }), s.ring(RAD + 0.04, 0.08, 'darkwood', { at: [0, 0, 0] }), s.cyl(0.1, 0.9, 'darkwood', { at: [0, -RAD - 0.38, 0] }), s.cyl(0.55, 0.12, 'darkwood', { at: [0, -RAD - 0.52, 0] }));
  const reach = (y) => Math.sqrt(Math.max(0, RAD * RAD - y * y)) - 0.1, lip = take(s.many('ball', 200, '#e8c98f', { r: 0.075, cast: false })), tail = take(s.many(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6), 400, '#d9b26c', { cast: false })), CH = 6, spots = Array.from({ length: CH }, (_, i) => -1.25 + i * 0.5);
  let nl = 0, nt = 0; for (const z of [-0.24, 0, 0.24]) for (let x = -reach(0); x <= reach(0); x += 0.158) { if (Math.abs(z) < 0.3 && spots.some((c) => Math.abs(c - x) < 0.15)) continue; for (const q of [1, -1]) { lip.at(nl++, O[0] + x, O[1] + q * 0.21, O[2] + z, 1); tail.at(nt++, O[0] + x - 0.03, O[1] + q * 0.1, O[2] + z, 1).at(nt++, O[0] + x + 0.03, O[1] + q * 0.1, O[2] + z, 1); } } lip.show(nl).done(); tail.show(nt).done();
  const gates = spots.map((x) => { const g = s.group(), sides = [1, -1].map((q) => { const m = s.sculpt([{ limb: [[0, 0.33, 0], [0.025, 0.1, 0], [-0.012, -0.12, 0], [0.03, -0.36, 0]], r: [0.085, 0.075, 0.085, 0.09] }, { ball: [0.03, 0.36, 0], r: 0.1 }], 'accent', { cell: 0.03, melt: 0.04, rough: 0.5, cast: false }); m.scale.x = q; g.add(m); return m; }); for (const m of sides) m.material = m.material.clone(); glass.add(g); g.position.set(x, 0, 0.0); return { g, sides, open: 0, luck: 0 }; }), order = [3, 1, 4, 2, 5, 0];
  const NI = 70, ions = take(s.many('ball', NI, 'orange', { r: 0.055, cast: false })), swarm = Array.from({ length: NI }, () => ({ x: rand.range(-1.5, 1.5), y: rand.range(0.4, 1.4), vx: 0, vy: 0, in: -1 })), sparks = s.glow('red', 2.4, { opacity: 0 }); take(sparks, O[0], O[1] - 0.95, O[2] + 0.3);
  const cable = new THREE.CatmullRomCurve3([[-2.3, 2.42, 0.42], [-1.4, 2.9, 0.9], [0.3, 3.3, 0.7], [1.6, 2.75, 0.4]].map((v) => new THREE.Vector3(...v))); take(s.mesh(new THREE.TubeGeometry(cable, 50, 0.016, 8), 'ink', { plain: true, cast: false }));
  s.label('outside', on(() => [O[0] + 0.0, O[1] + 1.42, O[2]]), { side: 'center', plain: true }); s.label('inside the nerve', on(() => [O[0], O[1] - 1.35, O[2]]), { side: 'center', plain: true });
  s.anchor('channel', on(() => [O[0] + spots[3], O[1] + 0.35, O[2] + 0.15])); s.anchor('red', on(() => [-1.55, 2.3, 0.35])); s.anchor('pale', on(() => [-4.0, 2.4, 0.4])); s.anchor('drops', on(() => [HX + 0.3, 3.4, 0.2]));
  // Share of channels that are open; pain begins at 15 in 100 (chosen), at the measured temperature.
  const open = (T, at) => 1 / (1 + Math.exp(-(T - at - 1.75) / 1.0)); let clock = 0, share = 0;
  const base = s.tone('skin'), sore = s.tone('#d5452f');
  return {
    root,
    update(dt, t) {
      const at = PAIN_AT - burnt(p.dose, p.pill), T = p.water, P = open(T, at); share += (P - share) * Math.min(1, dt * 3);
      red.color.copy(base).lerp(sore, [0, 0.3, 0.52, 0.72][Math.round(p.dose)] ?? 0.5); pale.color.copy(base).lerp(s.tone('white'), 0.12);
      seeds.forEach((d, i) => { d.u += dt * 1.25 * d.v; if (d.u > 1.5) d.u -= 1.5; const x = HX + d.x * (0.72 + 0.35 * d.u), yT = top(x), hit = Math.abs(d.z) < 0.4 && d.u * d.u * 2.6 > HY - yT; let y = HY - 0.05 - d.u * d.u * 2.6, z = d.z; if (hit) { const u0 = Math.sqrt((HY - yT) / 2.6), e = (d.u - u0) * 2.2, q = d.z >= 0 ? 1 : -1; z = q * (Math.abs(d.z) + (0.5 - Math.abs(d.z)) * Math.min(1, e * 2)); y = yT - e * e * 3.2; } drops.at(i, x, Math.max(0.08, y), z, y < 0.1 ? 0 : 1); }); drops.done();
      for (const m of steam) { m.userData.u = (m.userData.u + dt * 0.2) % 1; const u = m.userData.u; m.position.set(HX + m.userData.x, 2.4 + u * 2.2, m.userData.z); m.scale.setScalar(0.9 + u); m.material.opacity = 0.4 * Math.sin(Math.PI * u) * clamp((T - 32) / 10, 0, 1); }
      const want = share * CH; gates.forEach((g, i) => { const k = order.indexOf(i), on2 = smooth(want - k, 0.25, 0.75); g.open += (on2 - g.open) * Math.min(1, dt * 6); g.sides.forEach((m, j) => { m.position.x = (j ? -1 : 1) * (0.055 + 0.05 * g.open); m.material.color.copy(s.tone('accent')).lerp(s.tone('orange'), g.open); }); });
      ions.mesh.visible = true; swarm.forEach((a, i) => { a.vx += rand.gauss() * dt * 6; a.vy += rand.gauss() * dt * 6; a.vx *= Math.exp(-dt * 3); a.vy *= Math.exp(-dt * 3); if (a.in >= 0) { const g = gates[a.in]; a.x += (spots[a.in] - a.x) * Math.min(1, dt * 14); a.y -= dt * 2.4; if (a.y < -0.45) { a.in = -1; a.vy = -1.2; } void g; } else { a.x += a.vx * dt; a.y += a.vy * dt; const lim = reach(a.y) - 0.08; if (Math.abs(a.x) > lim) { a.x = Math.sign(a.x) * lim; a.vx *= -1; } if (a.y > 0) { if (a.y > 1.45) { a.y = 1.45; a.vy *= -1; } if (a.y < 0.45) { const c0 = spots.findIndex((x, j) => Math.abs(x - a.x) < 0.16 && gates[j].open > 0.6); if (c0 >= 0) a.in = c0; else { a.y = 0.45; a.vy = Math.abs(a.vy); } } } else { if (a.y > -0.45) { a.y = -0.45; a.vy = -Math.abs(a.vy); } if (a.y < -1.4) { a.y = rand.range(0.7, 1.3); a.x = rand.range(-0.9, 0.9); a.vy = 0; } a.vy -= dt * 0.5; } } ions.at(i, O[0] + a.x, O[1] + a.y, O[2] + 0.12, 1); }); ions.done();
      sparks.material.opacity = 0.65 * smooth(share, 0.12, 0.6) * (0.75 + 0.25 * Math.sin(t * 9));
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${fmt(PAIN_AT)} °C`); s.read('b', p.dose < 0.5 ? 'no burn here' : `${fmt(at, 1)} °C`); s.read('c', `${fmt(P * 100)} in 100`); s.read('d', T >= at + 2 ? 'hurts a lot' : T >= at ? 'hurts' : T > 35 ? 'pleasantly warm' : T >= 30 ? 'lukewarm' : 'cool'); }
    },
    chart(ctx, w, h, c) {
      const line = (at) => Array.from({ length: 85 }, (_, i) => [25 + i * 0.25, 100 * open(25 + i * 0.25, at)]), at = PAIN_AT - burnt(p.dose, p.pill), series = [{ data: line(PAIN_AT), color: c.muted, width: 2, dash: [5, 4] }]; if (p.dose > 0.5) series.push({ data: line(at), color: c.hot, width: 2.8 });
      const { mx, my } = plot(ctx, { x: 60, y: 10, w: w - 76, h: h - 36, c, grid: 2, xmin: 25, xmax: 46, ymin: 0, ymax: 100, series }); label(ctx, 'all open', 54, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'none', 54, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.water), 10); ctx.lineTo(mx(p.water), h - 26); ctx.stroke(); label(ctx, `water ${fmt(p.water)} °C`, mx(p.water) - 6, 22, { color: c.ink, size: 12, align: 'right' });
      for (const T of [30, 35, 40, 45]) label(ctx, `${T} °C`, mx(T), h - 10, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'dashed: healthy skin' : 'heat channels open: dashed healthy, red burnt', 68, 40, { color: c.muted, size: 11 });
    },
  };
}
