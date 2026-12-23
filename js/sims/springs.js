// Things that swing back. Four scenes: two weights on springs side by side, a pendulum clock beside a pendulum of
// your own, a car cut open over its front wheel, and a bungee jump from a bridge.
import { fmt, clamp, plot, label } from '../kit.js';
import { bridge, car, pendulumBob, person, springCoil, stand, tree, weight } from '../sim/props.js';

const G = 9.81, TAU = Math.PI * 2, MOON = 1.62;

export default {
  id: 'springs',
  label: 'Two brass weights bob up and down on steel springs that hang from laboratory stands',
  shadow: 8,
  views: {
    home: { from: [0.6, 3.8, 13], at: [0.1, 2.95, 0] },
    scale: { from: [1.4, 3.6, 8.6], at: [0.6, 3.1, 0] },
    clock: { from: [1.2, 4.4, 14.2], at: [0.35, 3.25, 0], tall: true },
    escape: { from: [-1.25, 5.75, 3.5], at: [-1.72, 5.42, 0] },
    bobs: { from: [1.4, 3, 7.4], at: [0.4, 2.4, 0] },
    car: { from: [0.6, 3.4, 10.6], at: [0.1, 1.9, -0.8] },
    strut: { from: [2.6, 2.1, 4.6], at: [1.8, 1.45, -0.9] },
    bungee: { from: [2.6, 5.4, 17.4], at: [0, 3.9, 0], tall: true },
    low: { from: [2.6, 2.6, 7.6], at: [0.6, 1.9, 1], tall: true },
  },
  params: {
    mode: { label: 'Show', value: 'scale', options: [{ value: 'scale', label: 'Springs', view: 'home' }, { value: 'clock', label: 'Pendulum' }, { value: 'car', label: 'Car' }, { value: 'bungee', label: 'Bungee' }] },
    mass: { label: 'Mass on the right spring', min: 50, max: 400, step: 10, value: 200, unit: 'g', when: (p) => p.mode === 'scale' },
    stiff: { label: 'Stiffness of the right spring', min: 15, max: 60, step: 1, value: 20, unit: 'N/m', when: (p) => p.mode === 'scale' },
    pull: { label: 'How far you pull', min: 1, max: 5, step: 0.5, value: 3, unit: 'cm', digits: 1, when: (p) => p.mode === 'scale' },
    len: { label: 'Length of your pendulum', min: 20, max: 150, step: 1, value: 99, unit: 'cm', when: (p) => p.mode === 'clock' },
    swing: { label: 'How far it swings', min: 3, max: 60, step: 1, value: 10, unit: '°', when: (p) => p.mode === 'clock' },
    bob: { label: 'Mass of the ball', min: 0.2, max: 5, step: 0.1, value: 1, unit: 'kg', digits: 1, when: (p) => p.mode === 'clock' },
    moon: { label: 'On the Moon', value: false, when: (p) => p.mode === 'clock' },
    way: { label: 'Road', value: 'bump', options: [{ value: 'bump', label: 'Speed bumps' }, { value: 'cobbles', label: 'Cobbles' }, { value: 'waves', label: 'Long waves' }], when: (p) => p.mode === 'car' },
    speed: { label: 'Speed', min: 10, max: 80, step: 1, value: 30, unit: 'km/h', when: (p) => p.mode === 'car' },
    coil: { label: 'Springs built in', value: true, when: (p) => p.mode === 'car' },
    damp: { label: 'Shock absorber', min: 0, max: 100, step: 5, value: 45, unit: '%', hint: 'worn out … racing car', when: (p) => p.mode === 'car' && p.coil },
    cord: { label: 'Rope', value: 'rubber', options: [{ value: 'rubber', label: 'Rubber cord' }, { value: 'climb', label: 'Climbing rope' }, { value: 'steel', label: 'Steel cable' }], when: (p) => p.mode === 'bungee' },
    body: { label: 'Mass of the jumper', min: 45, max: 100, step: 1, value: 75, unit: 'kg', when: (p) => p.mode === 'bungee' },
    slack: { label: 'Length of the rope', min: 8, max: 20, step: 1, value: 18, unit: 'm', when: (p) => p.mode === 'bungee' },
  },
  actions: { go: { label: 'Pull and let go', primary: true } },
  readouts: { a: { scale: 'Stretch', clock: 'Time', car: 'Shown', bungee: 'Now' }, b: 'Rhythm', c: { scale: 'Force', clock: 'Weight', car: 'Jolts', bungee: 'The rope' }, d: 'In short' },
  notes: {
    coil: { title: 'A spring', text: 'Pull it twice as far, and it pulls back twice as hard. That simple rule is behind every swing in this lab.' },
    anchor: { title: 'Anchor and wheel', text: 'With every swing there and back the anchor lets exactly one tooth slip by. That makes two ticks of the clock.' },
    strut: { title: 'Spring and shock absorber', text: 'The spring lets the wheel jump alone. The oil in the tube inside stops the swinging afterwards.' },
    rope: { title: 'Rubber cord', text: 'It can grow to more than twice its length. So it has a long way to stop the fall.' },
  },
  anchors: ['mine', 'other', 'bobs', 'gravity', 'dial', 'driver', 'tyre', 'bump', 'damper', 'jumper', 'edge', 'river'],
  chart: { height: 150, label: 'Movement against time for the scene: weights, pendulums, road and seat, or height and pull of the rope' },

  build(s) {
    const { p } = s;
    const scenes = { scale: scale(s), clock: clock(s), car: ride(s), bungee: bungee(s) };
    s.ground(-0.36);
    const again = (k) => () => { if (p.mode === k) scenes[k].start(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, mass: again('scale'), stiff: again('scale'), pull: again('scale'), len: again('clock'), swing: again('clock'), bob: again('clock'), moon: again('clock'), cord: again('bungee'), body: again('bungee'), slack: again('bungee') },
      act: { go() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, colour, r = 4.5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const head = (ctx, text, x, c, colour) => label(ctx, text, x, 12, { color: colour || c.ink, size: 11.5, weight: 600 });
const ticksX = (ctx, mx, y, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, mx(v), y, { color: c.muted, size: 10.5, align: 'center' }); };
const ticksY = (ctx, my, x, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`.replace('-', '−'), x, my(v) + 4, { color: c.muted, size: 10.5, align: 'right' }); };
const every = (a, b, step) => { const l = []; for (let v = Math.ceil(a / step) * step; v <= b; v += step) l.push(v); return l; };

// ---------- 1. springs ----------

// 1 unit = 8 cm, at half the real speed. Left: always 200 g on a spring of 20 N/m. Right: whatever the reader sets.
function scale(s) {
  const { p } = s, root = s.add(s.group()), U = 100 / 8, TOP = 5.7, L0 = 0.12 * U, SLOW = 0.5;
  root.add(s.box(9, 0.34, 3.6, 'wood', { at: [0, -0.17, 0], r: 0.04 }));
  const one = (x, name) => {
    const holder = stand(s, { h: 6.1, reach: 1.25, y: TOP, hold: null }); holder.position.set(x - 1.25, 0, 0); root.add(holder);
    root.add(s.cyl(0.045, 1.55, 'steel', { rot: [0, 0, Math.PI / 2], at: [x - 0.55, TOP, 0] }), s.box(0.26, 0.26, 0.26, 'grey', { at: [x - 1.25, TOP, 0], r: 0.04 }), s.ring(0.07, 0.022, 'steel', { at: [x, TOP - 0.08, 0] }));
    const coil = springCoil(s, { l: L0, r: 0.25, turns: 11, wire: 0.028 }); coil.position.set(x, TOP - 0.12, 0); root.add(coil);
    const load = s.group(weight(s, { h: 1, hook: true, name })); load.children[0].position.y = -load.children[0].top; root.add(load); // it hangs from the top of its hook
    // Ruler with a pointer that marks where the weight rests.
    root.add(s.box(0.26, 4.5, 0.05, 'white', { at: [x + 0.95, 2.25, -0.12], r: 0.01 })); const lines = s.many(new s.THREE.BoxGeometry(1, 0.012, 0.01), 36, 'black', { cast: false }); root.add(lines.mesh); for (let i = 0; i < 36; i++) { const w = i % 5 ? 0.09 : 0.17; lines.turn(i, x + 0.82 + w / 2, 0.25 + i * 0.01 * U, -0.09, [w, 1, 1], new s.THREE.Quaternion()); } lines.done();
    const rest = s.group(s.box(0.9, 0.018, 0.018, 'red', { at: [0.45, 0, 0], r: 0 })); rest.position.set(x + 0.28, 1, 0); root.add(rest);
    const up = s.arrow('good', { r: 0.045 }), down = s.arrow('hot', { r: 0.045 }); root.add(up, down);
    return { x, coil, load, rest, up, down, y: 0, v: 0 };
  };
  const a = one(-1.9, 'gold'), b = one(2, 'copper');
  s.label('200 g, 20 N/m', () => root.visible && [a.x, 0.02, 0.5], { side: 'bottom', plain: true }); const tag = s.label('', () => root.visible && [b.x, 0.02, 0.5], { side: 'bottom', tone: 'hot' });
  s.label('pull of the spring', () => root.visible && b.up.visible && b.up.tip, { side: 'right', tone: 'good' }); s.label('weight', () => root.visible && b.down.visible && b.down.tip, { side: 'right', tone: 'hot' });
  const set = (o) => (o === a ? [0.2, 20] : [p.mass / 1000, p.stiff]), period = (o) => TAU * Math.sqrt(set(o)[0] / set(o)[1]);
  let time = 0, hold = 0, hist = [], clock = 0;
  s.anchor('coil', () => root.visible && [b.x + 0.2, TOP - 0.9, 0.1]); s.anchor('mine', () => root.visible && [b.x + 0.25, b.load.position.y - 0.75, 0.15]); s.anchor('other', () => root.visible && [a.x + 0.25, a.load.position.y - 0.75, 0.15]);
  s.drag(b.load, { plane: 'xy', onMove(v) { hold = 1; b.y = clamp((restOf(b) - v.y) / U, -0.05, 0.07); b.v = 0; }, onEnd() { hold = 0; a.y = b.y; a.v = 0; hist = []; time = 0; } });
  const restOf = (o) => { const [m, k] = set(o); return TOP - 0.12 - L0 - ((m * G) / k) * U; };
  return {
    root, start() { for (const o of [a, b]) { o.y = p.pull / 100; o.v = 0; } time = -0.5; hist = []; hold = 0; clock = 1; },
    update(dt) {
      const d = dt * SLOW; time += d; const n = Math.max(1, Math.ceil(d / 0.002));
      if (time > 0 && !hold) for (const o of [a, b]) { const [m, k] = set(o); for (let i = 0; i < n; i++) { o.v += ((-k * o.y) / m - 0.035 * o.v) * (d / n); o.y += o.v * (d / n); } }
      for (const o of [a, b]) {
        const [m, k] = set(o), rest = restOf(o), y = rest - o.y * U; o.coil.stretch(TOP - 0.12 - y); o.load.position.set(o.x, y, 0); o.load.scale.setScalar(0.72 + 0.42 * Math.cbrt(m / 0.2)); o.rest.position.y = rest;
        const f = (k * ((m * G) / k + o.y)) / (m * G), z = 0.42, S = 0.62; o.up.set([o.x - 0.1, y - 0.5, z], [o.x - 0.1, y - 0.5 + Math.max(0.03, f * S), z]); o.down.set([o.x + 0.1, y - 0.5, z], [o.x + 0.1, y - 0.5 - S, z]); if (o === a) o.up.visible = o.down.visible = false;
      }
      tag.set(`${p.mass} g, ${p.stiff} N/m`); if (time > 0 && !hold) hist.push([time, -a.y * 100, -b.y * 100]); if (hist.length > 900) hist.shift();
      if ((clock += dt) < 0.1) return; clock = 0; const [m, k] = set(b), T = period(b);
      s.read('a', `${fmt((((m * G) / k) + b.y) * 100, 1)} cm (shown at half speed)`); s.read('b', `Right ${fmt(T, 2)} s for one swing, left ${fmt(period(a), 2)} s`); s.read('c', `Spring pulls with ${fmt(m * G + k * b.y, 2)} N, weight ${fmt(m * G, 2)} N`); s.read('d', Math.abs(T - period(a)) < 0.01 ? 'Same mass, same spring: same rhythm' : T > period(a) ? 'More mass or a softer spring swings more slowly' : 'Less mass or a stiffer spring swings faster');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(4, time), x0 = e - 4, { mx, my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmin: x0, xmax: e, ymin: -5.5, ymax: 5.5, c, series: [{ data: [[x0, 0], [e, 0]], color: c.rule, width: 1 }, { data: hist.filter((q) => q[0] > x0).map((q) => [q[0], q[1]]), color: c.warn, width: 2.5 }, { data: hist.filter((q) => q[0] > x0).map((q) => [q[0], q[2]]), color: c.hot, width: 3 }] });
      head(ctx, 'height above the resting place (cm)', 52, c); label(ctx, 'left', w - 60, 12, { color: c.warn, size: 11.5, weight: 600 }); label(ctx, 'right', w - 34, 12, { color: c.hot, size: 11.5, weight: 600 }); ticksY(ctx, my, 43, [-4, 0, 4], '', c); ticksX(ctx, mx, h - 12, every(x0, e, 1), ' s', c);
    },
  };
}

// ---------- 2. pendulum clock ----------

// 1 unit = 30 cm. The clock has a pendulum of 99.4 cm: one second each way. Its hands and wheel are driven by it.
function clock(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 1 / 0.3, X = -1.75, PIV = 5.68, L = 0.994, DIAL = 5.24, wood = 'darkwood';
  root.add(s.box(9, 0.34, 3.4, 'planks', { at: [0.2, -0.17, 0], r: 0.02 }));
  // Case of a longcase clock: plinth, trunk behind glass, hood with columns. The front is open so that the works can be seen.
  const box = (w, h, d, x, y, z, name = wood, o = {}) => { const m = s.box(w, h, d, name, { at: [X + x, y, z], ...o }); root.add(m); return m; };
  box(1.75, 0.14, 0.95, 0, 0.07, 0); box(1.6, 1.05, 0.82, 0, 0.66, 0); box(1.7, 0.09, 0.92, 0, 1.22, 0); box(1.05, 0.7, 0.03, 0, 0.66, 0.42, 'wood', { r: 0.015 });
  box(0.09, 3.2, 0.7, -0.66, 2.86, 0); box(0.09, 3.2, 0.7, 0.66, 2.86, 0); box(1.4, 3.2, 0.05, 0, 2.86, -0.34, 'wood'); for (const x of [-0.6, 0.6]) box(0.1, 3.2, 0.06, x, 2.86, 0.35, wood, { r: 0.01 }); box(1.2, 3.15, 0.012, 0, 2.86, 0.34, 'glass', { opacity: 0.13, cast: false });
  box(1.98, 0.12, 0.98, 0, 4.42, 0); box(0.08, 1.6, 0.8, -0.92, 5.28, 0); box(0.08, 1.6, 0.8, 0.92, 5.28, 0); box(1.8, 1.6, 0.05, 0, 5.28, -0.38, 'wood'); box(2.06, 0.1, 1, 0, 6.12, 0); root.add(s.extrude([[-1, 0], [1, 0], [1, 0.1], [0.5, 0.2], [0.15, 0.48], [0, 0.54], [-0.15, 0.48], [-0.5, 0.2], [-1, 0.1]], 0.12, wood, { bevel: 0.02, at: [X, 6.17, 0.38] })); for (const [x, y] of [[-0.92, 6.35], [0, 6.8], [0.92, 6.35]]) root.add(s.ball(0.075, 'gold', { at: [X + x, y, 0.36] }));
  for (const x of [-0.92, 0.92]) root.add(s.cyl(0.055, 1.56, wood, { at: [X + x, 5.28, 0.44] }), s.cyl(0.08, 0.06, 'gold', { at: [X + x, 4.53, 0.44] }), s.cyl(0.08, 0.06, 'gold', { at: [X + x, 6.03, 0.44] }));
  // Dial as an open ring, so the wheel behind it stays in view.
  const face = s.mesh(new THREE.RingGeometry(0.58, 0.8, 72, 1), 'white', { at: [X, DIAL, 0.3], side: 'double', rough: 0.4 }); root.add(face, s.ring(0.8, 0.022, 'gold', { at: [X, DIAL, 0.3] }), s.ring(0.58, 0.014, 'gold', { at: [X, DIAL, 0.3] }));
  const marks = s.many(new THREE.BoxGeometry(1, 1, 0.012), 60, 'black', { cast: false }), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1); root.add(marks.mesh); for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 5 === 0, r = big ? 0.69 : 0.755; marks.turn(i, X + Math.sin(a) * r, DIAL + Math.cos(a) * r, 0.31, [big ? 0.024 : 0.009, big ? 0.13 : 0.04, 1], q.setFromAxisAngle(Z, -a)); } marks.done();
  const hand = (l, w, name, z) => { const g = s.group(s.extrude([[-w / 2, -0.1], [w / 2, -0.1], [w * 0.9, l * 0.65], [0, l], [-w * 0.9, l * 0.65]], 0.012, name)); g.position.set(X, DIAL, z); root.add(g); return g; }, hours = hand(0.44, 0.03, 'black', 0.34), minutes = hand(0.68, 0.02, 'black', 0.36), seconds = hand(0.62, 0.009, 'red', 0.38); root.add(s.cyl(0.035, 0.12, 'gold', { rot: [Math.PI / 2, 0, 0], at: [X, DIAL, 0.35] }));
  // Escape wheel with 30 teeth, and the anchor that sits on the axle of the pendulum.
  const teeth = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; teeth.push([Math.cos(a) * 0.33, Math.sin(a) * 0.33], [Math.cos(a + 0.03) * 0.262, Math.sin(a + 0.03) * 0.262], [Math.cos(a + 0.17) * 0.262, Math.sin(a + 0.17) * 0.262]); }
  const wheel = s.group(s.extrude(teeth, 0.05, 'gold', { rough: 0.3 })); wheel.position.set(X, DIAL, 0.12); root.add(wheel); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; wheel.add(s.cyl(0.055, 0.06, 'black', { rot: [Math.PI / 2, 0, 0], at: [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0], cast: false })); }
  const pallet = s.group(s.extrude([[-0.27, -0.33], [-0.2, -0.27], [-0.17, -0.12], [0, 0.0], [0.17, -0.12], [0.2, -0.27], [0.27, -0.33], [0.29, -0.15], [0.16, 0.05], [0, 0.1], [-0.16, 0.05], [-0.29, -0.15]], 0.06, 'steel', { bevel: 0.006 }), s.cyl(0.05, 0.3, 'steel', { rot: [Math.PI / 2, 0, 0] })); pallet.position.set(X, PIV, 0.13); root.add(pallet);
  const own = s.group(s.box(0.06, L * U - 0.2, 0.025, 'wood', { at: [0, -(L * U - 0.2) / 2, 0] }), s.lathe([[0, -0.08], [0.2, -0.055], [0.3, 0], [0.2, 0.055], [0, 0.08]], 'gold', { rot: [Math.PI / 2, 0, 0], at: [0, -L * U, 0.03], side: undefined, seg: 56 }), s.cyl(0.035, 0.12, 'gold', { at: [0, -L * U - 0.36, 0] })); own.position.set(X, PIV, -0.02); root.add(own);
  // Two driving weights on cords.
  const drive = [-0.38, 0.38].map((x) => { const g = s.group(s.cyl(0.13, 0.62, 'gold', { at: [0, -0.31, 0] }), s.ring(0.05, 0.014, 'steel', { at: [0, 0.04, 0] })); root.add(g); const c = s.rope(1, 'muted', { r: 0.009 }); root.add(c.bodies.mesh, c.joints.mesh); return { x: X + x, g, c }; });
  // Your pendulum hangs from a wooden frame.
  const X2 = 2.1; for (const x of [-1.75, 1.75]) root.add(s.box(0.16, 6.1, 0.16, 'wood', { at: [X2 + x, 3.05, -0.35] }), s.box(0.2, 0.12, 1.5, 'wood', { at: [X2 + x, 0.06, -0.1] }), s.box(0.12, 1.15, 0.1, 'wood', { at: [X2 + x, 0.5, 0.12], rot: [-0.75, 0, 0] })); root.add(s.box(3.9, 0.18, 0.2, 'wood', { at: [X2, 6.1, -0.35] }), s.box(0.14, 0.16, 0.5, 'iron', { at: [X2, 5.95, -0.15] }), s.cyl(0.05, 0.2, 'steel', { rot: [Math.PI / 2, 0, 0], at: [X2, PIV, 0.02] }), s.box(0.1, 0.32, 0.06, 'iron', { at: [X2, 5.8, 0.02] }));
  const cord = s.rope(1, s.c.dark ? 'white' : 'black', { r: 0.011 }), ball = pendulumBob(s, { r: 0.24, name: 'steel' }), arc = s.many('ball', 41, 'muted', { r: 0.016, cast: false }); root.add(cord.bodies.mesh, cord.joints.mesh, ball, arc.mesh);
  s.label('the clock: 1 second each way', () => root.visible && [X, 0.02, 0.6], { side: 'bottom', plain: true }); const tag = s.label('', () => root.visible && [X2, 0.02, 0.6], { side: 'bottom', tone: 'hot' }); const w8 = s.arrow('hot', { r: 0.04 }), back = s.arrow('good', { r: 0.045 }); root.add(w8, back); s.label('weight', () => root.visible && w8.visible && w8.tip, { side: 'right', tone: 'hot' }); s.label('pull back', () => root.visible && back.visible && back.tip, { side: 'top', tone: 'good' });
  const g = () => (p.moon ? MOON : G), om = () => Math.sqrt(g() / L), A = 0.055, len = () => p.len / 100;
  let phase = 0, count = 0, ang = 0, th = 0, w = 0, time = 0, told = 36.5 * 60, hist = [], clk = 0, own2 = 0, crossed = null, wound = 0;
  s.anchor('anchor', () => root.visible && [X + 0.2, PIV - 0.25, 0.17]); s.anchor('bobs', () => root.visible && ball); s.anchor('dial', () => root.visible && [X + 0.5, DIAL + 0.2, 0.32]); s.anchor('gravity', () => root.visible && back.visible && back.tip.clone().lerp(ball.position, 0.4));
  return {
    root, start() { phase = 0; time = 0; th = (p.swing * Math.PI) / 180; w = 0; hist = []; crossed = null; clk = 1; ang = 0; count = 0; },
    update(dt) {
      const n = Math.max(1, Math.ceil(dt / 0.002)), d = dt / n; time += dt; phase += om() * dt; for (let i = 0; i < n; i++) { const was = th; w += (-(g() / len()) * Math.sin(th) - 0.004 * w) * d; th += w * d; if (was > 0 && th <= 0) { const now = time - dt + i * d; if (crossed !== null) own2 = now - crossed; crossed = now; } }
      const a = A * Math.cos(phase), ticks = Math.floor(phase / Math.PI + 0.5); if (ticks !== count) { count = ticks; told += 1; wound += 1; } ang += ((-count * TAU) / 60 - ang) * Math.min(1, dt * 26);
      own.rotation.z = a; pallet.rotation.z = a * 1.7; wheel.rotation.z = ang; seconds.rotation.z = -((told % 60) / 60) * TAU; minutes.rotation.z = -((told % 3600) / 3600) * TAU; hours.rotation.z = -(((told + 36000) % 43200) / 43200) * TAU;
      drive.forEach((o, i) => { const y = 3.6 - i * 0.35 - ((wound * 0.0012) % 1.2); o.g.position.set(o.x, y, -0.12); o.c.set([[o.x, 4.9, -0.12], [o.x, y + 0.08, -0.12]]); });
      const R = len() * U, k = Math.cbrt(p.bob), px = X2 + Math.sin(th) * R, py = PIV - Math.cos(th) * R; ball.position.set(px, py, 0.05); ball.rotation.z = th; ball.scale.setScalar(k * 0.78); cord.set([[X2, PIV, 0.05], [X2 + Math.sin(th) * (R - 0.24 * k), PIV - Math.cos(th) * (R - 0.24 * k), 0.05]]);
      const m = (p.swing * Math.PI) / 180; for (let i = 0; i <= 40; i++) { const u = -m + (i / 20) * m; arc.at(i, X2 + Math.sin(u) * R, PIV - Math.cos(u) * R, -0.02); } arc.done();
      w8.set([px, py, 0.35], [px, py - 0.75, 0.35]); const f = -Math.sin(th) * 0.75; back.set([px, py, 0.36], [px + Math.cos(th) * f * 1.6, py + Math.sin(th) * f * 1.6, 0.36]); if (Math.abs(th) < 0.12) back.visible = false;
      tag.set(`yours: ${p.len} cm`); if (!hist.length || time - hist.at(-1)[0] > 0.03) hist.push([time, a / A, th / m]); if (hist.length > 700) hist.shift();
      if ((clk += dt) < 0.1) return; clk = 0; const T0 = TAU * Math.sqrt(len() / g()), T = T0 * (1 + m * m / 16 + (11 * m ** 4) / 3072), Tc = TAU / om(), late = 1 - Tc / T; // share of an hour that a clock with this pendulum would lose
      s.read('a', `${fmt(time, 1)} s, ${count} ticks of the clock`); s.read('b', `Yours needs ${fmt(T, 2)} s for one swing there and back, the clock ${fmt(Tc, 2)} s`); s.read('c', `${fmt(p.bob * g(), 1)} N for the ball`); s.read('d', p.moon ? 'Weak pull, slow swing: this clock would run 2.5 times too slowly' : Math.abs(late) < 0.006 ? 'In step with the clock' : `A clock with your pendulum would be ${fmt(Math.abs(late) * 60, 1)} minutes ${late > 0 ? 'late' : 'early'} after one hour`);
    },
    chart(ctx, w1, h, c) {
      const e = Math.max(12, time), x0 = e - 12, win = hist.filter((o) => o[0] > x0), { mx, my } = plot(ctx, { x: 40, y: 20, w: w1 - 58, h: h - 46, xmin: x0, xmax: e, ymin: -1.15, ymax: 1.15, c, grid: 2, series: [{ data: win.map((o) => [o[0], o[1]]), color: c.warn, width: 2.5 }, { data: win.map((o) => [o[0], o[2]]), color: c.hot, width: 3 }] });
      head(ctx, w1 > 480 ? 'swing to the right and left, each drawn equally large' : 'swing to the right and left', 44, c); label(ctx, 'clock', w1 - 76, 12, { color: c.warn, size: 11.5, weight: 600 }); label(ctx, 'yours', w1 - 40, 12, { color: c.hot, size: 11.5, weight: 600 }); ticksX(ctx, mx, h - 12, every(x0, e, 2), ' s', c); void my;
    },
  };
}

// ---------- 3. car ----------

// 1 unit = 40 cm, four times slower than real, heights drawn 1.6 times too large. We look from the middle of the car
// at the wheel on the far side. Quarter-car model: 320 kg of car on the spring, 40 kg of wheel on its tyre.
function ride(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 2.5, EX = U * 1.6, SLOW = 0.25, W = 9.6, NX = 160, WX = 1.9, R = 0.8, body = s.group(), wheel = s.group(); root.add(body, wheel);
  const MS = 320, MU = 40, KS = 20000, KT = 180000, rand = s.rng(5), stones = Array.from({ length: 64 }, () => rand.range(0.3, 1));
  /** Height of the road in metres at a place x (metres). */
  const road = (x) => { if (p.way === 'waves') return 0.032 * (1 - Math.cos((TAU * x) / 8)); if (p.way === 'cobbles') { const u = x / 0.17, i = Math.floor(u), f = u - i; return 0.02 * stones[((i % 64) + 64) % 64] * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 4)); } const u = (((x % 11) + 11) % 11) / 0.75; return u < 1 ? 0.075 * Math.sin(Math.PI * u) ** 2 : 0; };
  const topG = new THREE.PlaneGeometry(W, 2.7, NX, 1).rotateX(-Math.PI / 2), frontG = new THREE.PlaneGeometry(W, 1, NX, 1), top = s.mesh(topG, '#5d5f64', { at: [0, 0, -1.05], tex: 'concrete', texSize: 0.7, rough: 0.95, cast: false }), front = s.mesh(frontG, '#4a4c50', { at: [0, 0, 0.3], cast: false, rough: 0.95 }), tp = topG.attributes.position, fp = frontG.attributes.position; root.add(top, front, s.box(W, 0.26, 2.7, 'soil', { at: [0, -0.25, -1.05], r: 0 }));
  // The far half of the car: outer skin, floor, bulkhead, bonnet, windscreen, roof.
  const skinZ = -1.72, paint = { rough: 0.28, bevel: 0.02 }, arch = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i / 12) * Math.PI; return [WX + Math.cos(a) * 1.02, 0.78 + Math.sin(a) * 1.02]; });
  body.add(s.extrude([[-3.7, 0.55], [WX - 1.02, 0.55], ...arch, [WX + 1.02, 0.62], [3.95, 0.68], [4.05, 1.2], [3.85, 1.85], [3.2, 2.08], [0.55, 2.42], [-3.7, 2.5]], 0.08, 'accent', { ...paint, at: [0, 0, skinZ] }));
  body.add(s.extrude([[0.55, 2.4], [0.38, 2.42], [-1.35, 3.55], [-3.7, 3.72], [-3.7, 3.86], [-1.25, 3.68]], 0.1, 'accent', { ...paint, at: [0, 0, skinZ + 0.06] }), s.extrude([[0.3, 2.45], [-1.33, 3.52], [-3.68, 3.68], [-3.68, 2.5]], 0.02, 'glass', { at: [0, 0, skinZ], opacity: 0.35, cast: false }));
  const plate = (pts, name, o = {}) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); body.add(s.box(l + 0.03, 0.055, 1.62, name, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.88], rot: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])], r: 0.012, ...o })); } };
  plate([[0.55, 2.42], [2, 2.3], [3.2, 2.08], [3.85, 1.85]], 'accent', { rough: 0.28 }); plate([[3.85, 1.85], [4.02, 1.3]], 'accent', { rough: 0.28 }); plate([[-1.3, 3.62], [-3.7, 3.79]], 'accent', { rough: 0.28 }); plate([[-3.7, 0.62], [0.5, 0.62]], 'iron'); plate([[0.5, 0.62], [0.78, 1.3], [0.62, 2.38]], 'iron'); body.add(s.box(0.02, 1.98, 1.58, 'glass', { at: [-0.4, 3.02, -0.88], rot: [0, 0, 0.985], opacity: 0.25, cast: false }), s.box(0.4, 0.66, 1.72, 'grey', { at: [3.86, 1.0, -0.88], r: 0.14, rough: 0.3 }), s.ball(0.17, 'white', { at: [3.86, 1.62, -1.35], rough: 0.15 }));
  body.add(s.box(0.55, 0.5, 1.5, 'black', { at: [0.3, 2.12, -0.88], r: 0.1 }), s.cyl(0.03, 0.8, 'black', { at: [-0.05, 2.12, -0.85], rot: [0, 0, 1.15] }), s.ring(0.42, 0.04, 'black', { at: [-0.42, 2.3, -0.85], rot: [0, Math.PI / 2, 0] }));
  body.add(s.box(1.25, 0.32, 1, 'grey', { at: [-2.05, 1.08, -0.85], r: 0.12, tex: 'fabric', texSize: 0.5 }), s.box(0.3, 1.65, 0.95, 'grey', { at: [-2.85, 1.98, -0.85], r: 0.12, rot: [0, 0, 0.22], tex: 'fabric', texSize: 0.5 }), s.box(0.2, 0.42, 0.5, 'grey', { at: [-3.1, 3.05, -0.85], r: 0.09, rot: [0, 0, 0.22] }), s.box(1, 0.3, 0.9, 'black', { at: [-2.05, 0.78, -0.85], r: 0.05 }));
  const driver = person(s, { h: 3.85, shirt: 'yellow', trousers: '#46506a', hairstyle: 'short' }); driver.rotation.y = Math.PI / 2; driver.pose({ body: [-0.16, 0, 0], lLeg: [-1.42, 0, 0], rLeg: [-1.42, 0, 0], lShin: [0.95, 0, 0], rShin: [0.95, 0, 0], lArm: [-0.95, 0, 0.06], rArm: [-0.95, 0, -0.06], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0], head: [0.12, 0, 0] }); driver.position.set(-2.25, -0.62, -0.85); body.add(driver); const base = driver.position.y;
  // Wheel, hub, strut: the coil sits around the shock absorber.
  const spare = car(s, { l: 2 }).wheels[1], tyre = s.group(spare); spare.position.set(0, 0, 0); spare.rotation.set(0, 0, 0); spare.scale.setScalar(R / 0.19); spare.scale.z *= 0.8; tyre.position.z = -1.28; wheel.add(tyre, s.cyl(0.5, 0.05, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.98] }), s.cyl(0.2, 0.22, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.9] }), s.extrude([[-0.17, -0.22], [0.17, -0.22], [0.13, 0.45], [-0.13, 0.45]], 0.14, 'iron', { bevel: 0.03, at: [0, 0, -0.78] }));
  const SZ = -0.72, tube = s.cyl(0.115, 0.78, 'gold', { at: [0, 0.72, SZ] }), perch = s.cyl(0.36, 0.05, 'iron', { at: [0, 0.52, SZ] }); wheel.add(tube, perch, s.cyl(0.125, 0.06, 'black', { at: [0, 1.12, SZ] })); body.add(s.cyl(0.4, 0.09, 'iron', { at: [WX, 2.27, SZ] }), s.cyl(0.42, 0.05, 'black', { at: [WX, 2.21, SZ] })); const rod = s.cyl(0.045, 1.25, 'steel', { at: [WX, 1.62, SZ] }); body.add(rod);
  const coil = springCoil(s, { l: 1, r: 0.31, turns: 5, wire: 0.05, rings: false, name: 'red' }); body.add(coil); coil.position.set(WX, 2.19, SZ); const arm = s.rope(1, 'iron', { r: 0.075 }); root.add(arm.bodies.mesh, arm.joints.mesh); body.add(s.box(0.5, 0.16, 0.2, 'iron', { at: [WX, 0.72, -0.05] })); const solid = s.cyl(0.13, 1, 'iron', { at: [WX, 1.7, SZ] }); body.add(solid);
  let zs = 0, vs = 0, zu = 0, vu = 0, x = 0, time = 0, hist = [], clk = 0, acc = 0, worst = 0, sway = 0;
  s.anchor('strut', () => root.visible && [WX + 0.3, 1.75 + zs * EX, SZ + 0.1]); s.anchor('damper', () => root.visible && [WX, 1.42 + zu * EX, SZ + 0.1]); s.anchor('driver', () => root.visible && [-1.75, 3.15 + zs * EX, -0.6]); s.anchor('tyre', () => root.visible && [WX + 0.35, 0.35 + zu * EX, -1.05]); s.anchor('bump', () => root.visible && [WX, road(x) * EX + 0.02, 0.05]);
  return {
    root, start() { zs = vs = zu = vu = 0; time = 0; hist = []; worst = 0; clk = 1; x = p.way === 'bump' ? 7.5 : 0; },
    update(dt) {
      const T = dt * SLOW, n = Math.max(1, Math.ceil(T / 0.0004)), d = T / n, v = p.speed / 3.6, C = p.damp * 32; time += T;
      for (let i = 0; i < n; i++) {
        x += v * d; const y = road(x), ft = Math.max(-(MS + MU) * G, KT * (y - zu));
        if (p.coil) { const f = KS * (zu - zs) + C * (vu - vs); acc = f / MS; vs += acc * d; zs += vs * d; vu += ((ft - f) / MU) * d; zu += vu * d; if (Math.abs(zs - zu) > 0.105) { const m = (vs * MS + vu * MU) / (MS + MU), hit = Math.sign(zs - zu) * 0.105; if ((vs - vu) * hit > 0) { vs = vu = m; } zs = zu + hit; } } else { acc = (ft - 700 * vu) / (MS + MU); vu += acc * d; zu += vu * d; vs = vu; zs = zu; }
        sway = Math.max(Math.abs(acc), sway * Math.exp(-d * 2.2));
      }
      const uy = (q) => road(x + (q - WX) / U) * EX; for (let i = 0; i <= NX; i++) { const px = tp.getX(i), y = uy(px); tp.setY(i, y); tp.setY(i + NX + 1, y); fp.setY(i, y); fp.setY(i + NX + 1, -0.13); } tp.needsUpdate = fp.needsUpdate = true; if (p.way !== 'cobbles') topG.computeVertexNormals(); else topG.computeVertexNormals();
      body.position.y = zs * EX; wheel.position.set(WX, R + zu * EX, 0); tyre.rotation.z -= (v * T * U) / R; const len = 2.19 + zs * EX - (R + zu * EX + 0.55); coil.visible = rod.visible = p.coil; solid.visible = !p.coil; tube.visible = perch.visible = p.coil; if (p.coil) coil.stretch(len); arm.set([[WX, 0.72 + zs * EX, -0.05], [WX, R + zu * EX - 0.1, -0.82]]);
      driver.position.y = base + clamp(-acc * 0.004, -0.05, 0.05); driver.joints.head.rotation.x = 0.12 + clamp(-acc * 0.012, -0.25, 0.25);
      hist.push([time, road(x) * 100, zs * 100]); if (hist.length > 1500) hist.shift(); worst = sway;
      if ((clk += dt) < 0.1) return; clk = 0;
      s.read('a', 'Four times slower than real'); s.read('b', p.coil ? `The car rocks ${fmt(Math.sqrt(KS / MS) / TAU, 1)} times a second, the wheel about ${fmt(Math.sqrt((KS + KT) / MU) / TAU)} times` : 'No spring: car and wheel move as one'); s.read('c', `Up to ${fmt(worst / G, 2)} times your weight`); s.read('d', worst > 0.8 * G ? 'You are thrown about in the seat' : worst > 0.19 * G ? 'You feel it in the seat' : 'A soft ride');
    },
    chart(ctx, w, h, c) {
      const span = 3, e = Math.max(span, time), x0 = e - span, win = hist.filter((q) => q[0] > x0), { mx, my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmin: x0, xmax: e, ymin: p.way === 'waves' ? -20 : -12, ymax: p.way === 'waves' ? 24 : 12, c, series: [{ data: win.map((q) => [q[0], q[1]]), color: c.muted, width: 2 }, { data: win.map((q) => [q[0], q[2]]), color: c.hot, width: 3 }] });
      head(ctx, 'height (cm)', 52, c); label(ctx, 'road', w - 96, 12, { color: c.muted, size: 11.5, weight: 600 }); label(ctx, 'your seat', w - 64, 12, { color: c.hot, size: 11.5, weight: 600 }); ticksY(ctx, my, 43, [-10, 0, 10], '', c); ticksX(ctx, mx, h - 12, every(x0, e, 1), ' s', c);
    },
  };
}

// ---------- 4. bungee ----------

// 1 unit = 8 m, the jumper is drawn four times too large. Rubber gives back only part of the energy it has taken.
function bungee(s) {
  const { p } = s, root = s.add(s.group()), U = 1 / 8, HB = 7.5, DECK = HB / U, X = 0.75, ZF = 1.15, K = { rubber: 100, climb: 24000, steel: 5e6 };
  root.add(s.box(13, 0.34, 6, 'soil', { at: [0, -0.19, 0], r: 0.03 }), s.box(13.02, 0.07, 6.02, 'grass', { at: [0, -0.035, 0], r: 0.02 }), s.box(4.6, 0.03, 6.03, 'water', { at: [0.4, 0.004, 0], r: 0, rough: 0.12, cast: false }));
  for (const [sg, pts] of [[-1, [[-6.5, 0], [-4.4, 0], [-4.75, 1.4], [-4.6, 3], [-5.05, 4.6], [-4.95, 6.2], [-5.25, HB - 0.12], [-6.5, HB - 0.12]]], [1, [[6.5, 0], [4.6, 0], [4.75, 1.8], [5, 3.4], [4.85, 5], [5.2, HB - 0.12], [6.5, HB - 0.12]]]]) root.add(s.extrude(sg > 0 ? pts.slice().reverse() : pts, 4.6, 'rock', { bevel: 0.12, at: [0, 0, -0.2], texSize: 3 }), s.box(1.35, 0.1, 4.7, 'grass', { at: [sg * 5.87, HB - 0.03, -0.2], r: 0.03 }));
  const span = bridge(s, { kind: 'truss', l: 10.6, h: HB, w: 1.1, name: 'steel' }); root.add(span); const rand = s.rng(3);
  for (let i = 0; i < 9; i++) { const o = tree(s, { h: rand.range(0.45, 0.8), kind: i % 3 ? 'pine' : 'round', seed: i + 1 }); const side = i % 2 ? 1 : -1; o.position.set(side * rand.range(3.1, 4.1), 0, rand.range(-2.3, 2.3)); root.add(o); } for (let i = 0; i < 12; i++) root.add(s.blob(rand.range(0.1, 0.22), 'rock', { flat: true, seg: 1, seed: i, bump: 0.3, at: [(i % 2 ? 1 : -1) * 2.15 + 0.4 + rand.range(-0.15, 0.15), 0.03, rand.range(-2.8, 2.8)] }));
  root.add(s.box(0.7, 0.07, 0.95, 'planks', { at: [X, HB + 0.02, ZF - 0.38], r: 0.01 }), s.box(0.05, 0.3, 0.05, 'red', { at: [X - 0.3, HB + 0.2, ZF] }), s.box(0.05, 0.3, 0.05, 'red', { at: [X + 0.3, HB + 0.2, ZF] }));
  const you = person(s, { h: 0.95, shirt: 'orange', trousers: 'blue', hairstyle: 'short' }), hero = s.group(you); root.add(hero); you.rotation.x = Math.PI; you.rotation.y = 0;
  const cord = s.rope(26, 'yellow', { r: 0.035 }); root.add(cord.bodies.mesh, cord.joints.mesh); const pull = s.arrow('good', { r: 0.045 }), wt = s.arrow('hot', { r: 0.045 }); root.add(pull, wt); s.label('pull of the rope', () => root.visible && pull.visible && pull.tip, { side: 'right', tone: 'good' }); s.label('weight', () => root.visible && wt.visible && wt.tip, { side: 'left', tone: 'hot' });
  const lowMark = s.box(1.1, 0.02, 0.02, 'red', { r: 0 }); root.add(lowMark); const lowTag = s.label('', () => root.visible && lowMark.visible && [X + 0.62, lowMark.position.y, ZF], { side: 'right', tone: 'warn' });
  const spring = () => K[p.cord] / (p.cord === 'rubber' ? 1 : p.slack); let y = 0, v = 0, T = 0, time = 0, hist = [], clk = 0, peak = 0, low = 0, far = 0; // y: metres below the bridge
  const yf = () => HB - y * U;
  s.anchor('rope', () => root.visible && [X, (HB + yf()) / 2 + 0.05, ZF + 0.03]); s.anchor('jumper', () => root.visible && [X + 0.08, yf() - 0.5, ZF + 0.12]); s.anchor('edge', () => root.visible && [X, HB + 0.05, ZF]); s.anchor('river', () => root.visible && [X, 0.05, ZF + 0.6]);
  return {
    root, start() { y = 0; v = 0; T = 0; time = -0.8; hist = []; peak = 0; low = 0; far = 0; clk = 1; },
    update(dt) {
      time += dt; const m = p.body, k = spring(), n = Math.max(1, Math.ceil(dt / (p.cord === 'steel' ? 0.0002 : 0.001))), d = dt / n;
      if (time > 0) for (let i = 0; i < n; i++) { const x = y - p.slack, ease = Math.tanh(v / 2), loss = p.cord === 'rubber' ? 0.89 + 0.11 * ease : 0.675 + 0.325 * ease; T = x > 0 ? k * x * loss : 0; v += (G - T / m - 0.0035 * v * Math.abs(v) - (x > 0 ? 0.05 : 0) * v) * d; y += v * d; if (y < 0) { y = 0; v = 0; } peak = Math.max(peak, T); if (y > far) far = y; if (v < 0 && !low) low = far; }
      const fy = yf(); hero.position.set(X, fy, ZF); const sw = Math.sin(time * 2.1) * 0.05; hero.rotation.z = sw; const loose = clamp(1 - T / (m * G), 0, 1); if (time <= 0) { you.rotation.x = 0; you.position.y = 0.05; you.pose({ body: [0.1, 0, 0], lArm: [0, 0, 1.45], rArm: [0, 0, -1.45], lLeg: [0, 0, 0.03], rLeg: [0, 0, -0.03] }); } else { you.rotation.x = Math.PI; you.position.y = 0; you.pose({ body: [0, 0, 0], lArm: [-0.3, 0, 1.2 + 1.3 * (1 - loose)], rArm: [-0.3, 0, -1.2 - 1.3 * (1 - loose)], lLeg: [0, 0, 0.02], rLeg: [0, 0, -0.02], lFore: [-0.2, 0, 0], rFore: [-0.2, 0, 0] }); }
      // Slack rope hangs in a loop beside the jumper, a tight one is straight and gets thinner as it stretches.
      const a = [X - 0.12, HB + 0.02, ZF - 0.05], pts = []; if (y < p.slack) { const b = ((y - p.slack) / 2 - y) * U + HB, hang = Math.min(HB, fy) - b, g = 0.34; for (let i = 0; i <= 26; i++) { const u = i / 26; if (u < 0.42) pts.push([a[0] - g * Math.sin((u / 0.42) * Math.PI / 2) * 0.6, HB + (b + 0.14 - HB) * (u / 0.42), ZF - 0.05]); else if (u < 0.58) { const q = ((u - 0.42) / 0.16) * Math.PI; pts.push([a[0] - g * 0.6 + (g * 0.5 + 0.12) * (1 - Math.cos(q)) / 2, b + 0.14 - Math.sin(q) * 0.14, ZF - 0.05]); } else { const q = (u - 0.58) / 0.42; pts.push([X - 0.12 + 0.05 * q + (0.07 * q - 0.02 * (1 - q)), b + 0.14 + (fy - b - 0.14) * q, ZF - 0.05 + 0.05 * q]); } } void hang; } else for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push([a[0] + (X - a[0]) * u, HB + (fy - HB) * u, ZF - 0.05 + 0.05 * u]); }
      cord.set(pts, p.cord === 'rubber' ? 0.042 * Math.sqrt(p.slack / Math.max(p.slack, y)) : p.cord === 'climb' ? 0.022 : 0.013);
      const f = clamp(T / (m * G), 0, 6), z = ZF + 0.2; pull.set([X + 0.2, fy - 0.42, z], [X + 0.2, fy - 0.42 + f * 0.42, z]); wt.set([X - 0.2, fy - 0.42, z], [X - 0.2, fy - 0.84, z]); if (time <= 0) pull.visible = wt.visible = false;
      lowMark.visible = low > 0; lowMark.position.set(X, HB - low * U, ZF); lowTag.set(`lowest: ${fmt(low)} m down`);
      if (time > 0 && (!hist.length || time - hist.at(-1)[0] > 0.03)) hist.push([time, DECK - y, Math.min(9.9, T / (m * G))]); if (hist.length > 1200) hist.shift();
      if ((clk += dt) < 0.1) return; clk = 0; const w = peak / (m * G);
      s.read('a', `${fmt(Math.abs(v) * 3.6)} km/h ${v >= 0 ? 'down' : 'up'}, ${fmt(DECK - y)} m above the river`); s.read('b', p.cord === 'rubber' ? `Swings about ${fmt(TAU * Math.sqrt(m / k), 1)} s when it hangs` : 'Too stiff to swing'); s.read('c', `Pulls with ${fmt(T / 1000, 1)} kN, at most ${fmt(w, w > 20 ? 0 : 1)} times the weight`); s.read('d', !low ? (T > m * G ? 'The rope brakes' : T > 0 ? 'The rope pulls less than the weight: still faster' : 'Free fall') : `Stopped within ${low - p.slack < 1 ? `${fmt((low - p.slack) * 100)} cm` : `${fmt(low - p.slack)} m`}${w > 15 ? ': deadly' : w > 6 ? ': badly hurt' : ''}`);
    },
    chart(ctx, w, h, c) {
      const half = w / 2, span = 16, e = Math.max(span, time), x0 = e - span, win = hist.filter((q) => q[0] > x0), Lp = plot(ctx, { x: 40, y: 20, w: half - 56, h: h - 46, xmin: x0, xmax: e, ymax: DECK, c, series: [{ data: win.map((q) => [q[0], q[1]]), color: c.accent, width: 3 }] }), top = p.cord === 'rubber' ? 5 : 10, Rp = plot(ctx, { x: half + 36, y: 20, w: half - 52, h: h - 46, xmin: x0, xmax: e, ymax: top, c, grid: 5, series: [{ data: [[x0, 1], [e, 1]], color: c.hot, width: 1.5, dash: [5, 4] }, { data: win.map((q) => [q[0], q[2]]), color: c.good, width: 3 }] });
      head(ctx, w > 480 ? 'height above the river (m)' : 'height (m)', 44, c); head(ctx, w > 480 ? 'pull of the rope (1 = the weight)' : 'pull of the rope', half + 40, c); ticksY(ctx, Lp.my, 35, [0, 30, 60], '', c); ticksY(ctx, Rp.my, half + 31, [0, 1, top], '', c); const t = every(x0, e, w > 480 ? 4 : 8); ticksX(ctx, Lp.mx, h - 12, t, ' s', c); ticksX(ctx, Rp.mx, h - 12, t, ' s', c); if (win.length) { dot(ctx, Lp.mx(win.at(-1)[0]), Lp.my(win.at(-1)[1]), c.accent); dot(ctx, Rp.mx(win.at(-1)[0]), Rp.my(Math.min(top, win.at(-1)[2])), c.good); }
    },
  };
}
