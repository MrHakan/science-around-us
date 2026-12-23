// Gravity: Newton's cannon and the Moon (both integrated with the real pull of the Earth), a cabin in free
// fall, and a drop test with and without air.
import { fmt, clamp } from '../kit.js';
import { person, globe, moon, meter } from '../sim/props.js';

const GM = 3.986e14, RE = 6.371e6, G = 9.81, R0 = RE + 4e5, DM = 3.844e8, DAY = 86400;
const THINGS = { wood: { name: 'wooden ball', m: 0.6, k: 0.0032 }, feather: { name: 'feather', m: 0.002, k: 0.0196 }, paper: { name: 'sheet of paper', m: 0.005, k: 0.0218 } }; // kg, and drag = k v²
const big = (n) => Math.round(n).toLocaleString('en-GB');
const IRON = { m: 7.1, k: 0.0032 };

export default {
  id: 'gravity',
  label: 'A cannonball fired around the Earth, the Moon on its way, a falling cabin with a person inside, and a drop test',
  shadow: 7,
  views: {
    home: { from: [0.6, 1.2, 8.4], at: [0, 0, 0] },
    top: { from: [0.9, 2.5, 4.2], at: [0.45, 1.5, 0] },
    moon: { from: [0, 0.9, 11.6], at: [0, -0.05, 0] },
    start: { from: [1.1, 1.7, 8.2], at: [1, 1.4, 0] },
    cabin: { from: [1.2, 2.2, 7.1], at: [0.05, 1.5, 0] },
    drop: { from: [1.4, 3.3, 12.6], at: [0, 2.95, 0], tall: true },
  },
  params: {
    mode: { label: 'Show', value: 'cannon', options: [{ value: 'cannon', label: 'Cannon', view: 'home' }, { value: 'moon', label: 'Moon', view: 'moon' }, { value: 'cabin', label: 'Cabin', view: 'cabin' }, { value: 'drop', label: 'Drop test', view: 'drop' }] },
    speed: { label: 'Launch speed', min: 0, max: 12, step: 0.01, value: 7.67, unit: 'km/s', digits: 2, when: (p) => p.mode === 'cannon' },
    pace: { label: 'Speed of the Moon', min: 0, max: 1.6, step: 0.02, value: 1.02, unit: 'km/s', digits: 2, when: (p) => p.mode === 'moon' },
    pull: { label: 'The Earth pulls', value: true, when: (p) => p.mode === 'moon' },
    place: { label: 'Cabin', value: 'lift', options: [{ value: 'lift', label: 'Lift' }, { value: 'orbit', label: 'Space station' }], when: (p) => p.mode === 'cabin' },
    thing: { label: 'Beside the iron ball', value: 'wood', options: [{ value: 'wood', label: 'Wooden ball' }, { value: 'feather', label: 'Feather' }, { value: 'paper', label: 'Sheet of paper' }], when: (p) => p.mode === 'drop' },
    air: { label: 'Where', value: 'air', options: [{ value: 'air', label: 'In air' }, { value: 'none', label: 'Air pumped out' }, { value: 'moon', label: 'On the Moon' }], when: (p) => p.mode === 'drop' },
  },
  actions: { fire: { label: 'Fire the cannon', primary: true }, iss: 'Space station speed', cut: 'Cut the lift rope', drop: 'Drop both' },
  readouts: { a: 'Speed', b: 'Pull of gravity', c: 'What happens' },
  notes: {
    ball: { title: 'Two arrows', text: 'Blue: the way it is moving. Red: the pull of the Earth, always towards the centre.' },
    fallen: { title: 'It falls all the time', text: 'The grey line is the way it would go without the Earth. The gap is how far it has fallen.' },
    scale: { title: 'A bathroom scale', text: 'It shows how hard feet and floor press on each other, not how hard the Earth pulls.' },
    tube: { title: 'Two glass tubes', text: 'Five metres high. The air inside can be pumped out.' },
  },
  anchors: ['cannon', 'earth', 'ghost', 'moonball', 'person', 'apple', 'rope', 'window', 'iron', 'light', 'drag'],

  build(s) {
    const { p } = s, earth = globe(s, { r: 1.6, real: true }); // one Earth for two scenes: it moves to the one that is shown
    const scenes = {
      cannon: orbiter(s, { mode: 'cannon', earth, unit: 1.6 / RE, r0: R0, rate: 460, v: () => p.speed * 1000, tail: 2600 }),
      moon: orbiter(s, { mode: 'moon', earth: globe(s, { r: 1.45, real: true }), unit: 3 / DM, r0: DM, rate: DAY * 1.2, v: () => p.pace * 1000, tail: 1300 }),
      cabin: cabin(s, earth), drop: dropTest(s),
    };
    const floor = s.ground(0);
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; if (v === 'cannon' || v === 'cabin') scenes[v].take(earth); if (floor) floor.visible = v === 'drop'; },
        speed: () => scenes.cannon.fire(), pace: () => scenes.moon.fire(), pull: () => scenes.moon.fire(), place: () => scenes.cabin.again(), thing: () => scenes.drop.again(), air: () => scenes.drop.again(),
      },
      act: {
        fire() { s.set('mode', 'cannon'); scenes.cannon.fire(); }, iss() { s.set('mode', 'cannon'); s.set('speed', 7.67); scenes.cannon.fire(); },
        cut() { s.set('mode', 'cabin'); s.set('place', 'lift'); scenes.cabin.cut(); }, drop() { s.set('mode', 'drop'); scenes.drop.again(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- something that moves around the Earth ----------

/** An old ship's gun on a mountain that reaches out of the air, far too big for the globe. The muzzle is at the origin and looks to +x. */
function cannonModel(s) {
  const g = s.group(), lay = { rot: [0, 0, -Math.PI / 2] }, wood = 'darkwood';
  const barrel = s.lathe([[0, -0.335], [0.018, -0.328], [0.022, -0.31], [0.012, -0.297], [0.034, -0.29], [0.052, -0.275], [0.054, -0.25], [0.048, -0.243], [0.047, -0.17], [0.05, -0.166], [0.05, -0.155], [0.044, -0.15], [0.04, -0.075], [0.043, -0.071], [0.043, -0.062], [0.038, -0.058], [0.034, -0.02], [0.045, -0.006], [0.043, 0.002], [0.026, 0.002], [0.025, -0.12], [0, -0.12]], 'iron', { ...lay, seg: 32, rough: 0.4 });
  g.add(barrel, s.cyl(0.012, 0.13, 'iron', { rot: [Math.PI / 2, 0, 0], at: [-0.16, -0.012, 0] }));
  for (const z of [-0.055, 0.055]) { g.add(s.extrude([[-0.33, -0.075], [-0.33, -0.055], [-0.24, -0.03], [-0.2, 0.0], [-0.11, 0.0], [-0.08, -0.03], [-0.07, -0.075]], 0.016, wood, { at: [0, 0, z], bevel: 0.003 })); for (const x of [-0.28, -0.12]) g.add(s.cyl(0.03, 0.018, wood, { rot: [Math.PI / 2, 0, 0], at: [x, -0.078, z * 1.35], seg: 20 }), s.cyl(0.009, 0.022, 'iron', { rot: [Math.PI / 2, 0, 0], at: [x, -0.078, z * 1.35], seg: 12 })); }
  const top = s.blob(0.2, 'stone', { bump: 0.4, seed: 3, seg: 14, squash: [1.35, 0.62, 1.15], at: [-0.2, -0.22, 0], tex: 'rock', texSize: 0.5 }), foot = s.blob(0.15, 'stone', { bump: 0.5, seed: 8, seg: 12, squash: [1.4, 0.8, 1.2], at: [-0.42, -0.23, -0.05], tex: 'rock', texSize: 0.5 }); g.add(top, foot, s.box(0.36, 0.016, 0.2, wood, { at: [-0.2, -0.112, 0] }));
  return g;
}

function orbiter(s, { mode, earth, unit, r0, rate, v, tail }) {
  const { p } = s, root = s.add(s.group()), far = mode === 'moon', Re = RE * unit; root.add(earth);
  if (far) { earth.rotation.y = 0.5; } const small = far ? (Re * 6) / 1.45 : 1; earth.scale.setScalar(small);
  const ball = far ? moon(s, { r: 0.0136 * 6 }) : s.ball(0.055, 'iron', { rough: 0.35 }); root.add(ball); const mount = s.group(), blast = s.ball(0.12, 'orange'); root.add(mount, blast);
  if (!far) { const base = cannonModel(s); base.position.set(0, r0 * unit, 0); mount.add(base); }
  const N = 260, path = s.rope(N, 'accent', { r: far ? 0.014 : 0.016 }), line = s.rope(2, 'muted', { r: 0.01 }), gap = s.rope(2, 'hot', { r: 0.013 }), old = s.rope(N, 'faint', { r: 0.009 }); for (const q of [path, line, gap, old]) root.add(q.bodies.mesh, q.joints.mesh);
  const ghost = s.ball(far ? 0.05 : 0.035, 'muted', { opacity: 0.6 }), vel = s.arrow('accent', { r: 0.022 }), pull = s.arrow('hot', { r: 0.022 }); root.add(ghost, vel, pull); pull.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.depthTest = false; o.renderOrder = 5; } }); // drawn on top: it would vanish inside the globe
  const tg = s.label('', () => root.visible && gap.on && [(gx * unit * k + x * unit * k) / 2, (r0 * unit * k + y * unit * k) / 2, 0], { side: 'right', tone: 'hot' }), tn = s.label(far ? 'Moon' : '', () => root.visible && far && [x * unit * k, y * unit * k + 0.17, 0], { side: 'top' }); if (far) s.label('Earth', () => root.visible && [0, -0.3, 0], { side: 'bottom' });
  let x = 0, y = r0, vx = 0, vy = 0, gx = 0, T = 0, state = 'fly', wait = 0, pts = [], k = 1, goal = 1, clock = 1, acc = 0, lastRun = [];
  const g = () => (far && !p.pull ? 0 : GM), nearest = () => { const q = g() ? (r0 * v() ** 2) / GM : 9; return q >= 1 ? r0 : (r0 * q) / (2 - q); };
  // The Moon and its Earth are drawn six times too big: a Moon that will really hit stops where the drawn balls touch.
  const stop = () => (far && nearest() <= RE ? 6 * RE + 0.075 / unit : RE);
  function fire() {
    if (!far && pts.length > 8) lastRun = pts.slice();
    x = 0; y = r0; vx = v(); vy = 0; gx = 0; T = 0; state = 'fly'; wait = 0; pts = [[0, r0]]; acc = 0;
    // Zoom out for orbits that reach far.
    const e = g() ? (r0 * vx * vx) / GM - 1 : 9, reach = e >= 1 ? 3.2 : e > 0 ? (1 + e) / (1 - e) : 1; goal = far ? (g() ? clamp(1.12 / Math.max(1.12, Math.min(2, reach)), 0.5, 1) : 0.75) : clamp(2.35 / Math.max(2.35, 1.12 * Math.min(reach, 3.6)), 0.55, 1);
  }
  const at = (q) => [q[0] * unit * k, q[1] * unit * k, 0];
  s.anchor(far ? 'moonball' : 'ball', () => root.visible && [x * unit * k, y * unit * k, 0.05]); if (!far) { s.anchor('cannon', () => root.visible && [-0.12 * k, r0 * unit * k, 0.05]); s.anchor('earth', () => root.visible && [-0.3 * k, 0.4 * k, 1.5 * k]); }
  else { s.anchor('fallen', () => root.visible && (gap.on ? [((gx + x) / 2) * unit * k, ((r0 + y) / 2) * unit * k, 0] : [0, 0, 0.3])); s.anchor('ghost', () => root.visible && gap.on && [gx * unit * k, r0 * unit * k, 0]); }
  fire();
  return {
    root, fire, take(o) { root.add(o); o.position.set(0, 0, 0); o.rotation.set(0.35, 0.4, 0); },
    update(dt) {
      k += (goal - k) * Math.min(1, dt * 3); earth.scale.setScalar(small * k); ball.scale.setScalar(Math.sqrt(k)); mount.scale.setScalar(k); blast.visible = !far && state === 'hit' && wait < 1.6; if (blast.visible) { blast.position.set(x * unit * k, y * unit * k, 0); blast.scale.setScalar(k * (0.4 + Math.sin(Math.min(Math.PI, wait * 2))) + 0.01); }
      if (state === 'fly') {
        let rest = dt * rate; T += rest;
        while (rest > 0 && state === 'fly') { const h = Math.min(rest, 0.01 * Math.hypot(x, y) / Math.max(400, Math.hypot(vx, vy)), far ? 1800 : 4); rest -= h; // half a kick, a drift, half a kick
          let r = Math.hypot(x, y), a = -g() / r ** 3; vx += (a * x * h) / 2; vy += (a * y * h) / 2; x += vx * h; y += vy * h; r = Math.hypot(x, y); a = -g() / r ** 3; vx += (a * x * h) / 2; vy += (a * y * h) / 2; gx += v() * h;
          if (r <= stop()) { state = 'hit'; x *= stop() / r; y *= stop() / r; vx = vy = 0; } else if (r * unit * k > 7) state = 'gone';
          if ((acc += h) > tail / 60 * (far ? 200 : 1.4)) { acc = 0; pts.push([x, y]); if (pts.length > N - 2) pts.shift(); }
        }
      } else if ((wait += dt) > (far ? 9 : 5)) fire();
      const now = at([x, y]); ball.position.set(...now); if (state === 'gone') ball.position.x += wait * 2;
      path.set([...pts.map(at), now].slice(-N)); old.show(!far && lastRun.length > 2); if (!far && lastRun.length > 2) old.set(lastRun.map(at));
      // Where it would be without the Earth, and how far it has fallen from there.
      gap.on = state === 'fly' && gx * unit * k > 0.15 && gx * unit * k < (far ? 4.6 : 2.6) && g() > 0; for (const q of [line, gap]) q.show(gap.on); ghost.visible = gap.on; if (gap.on) { const q = at([gx, r0]); line.set([at([0, r0]), q]); gap.set([q, now]); ghost.position.set(...q); }
      const sp = Math.hypot(vx, vy), r = Math.hypot(x, y), a = g() / (r * r), fly = state === 'fly'; vel.visible = fly && sp > 10; if (vel.visible) { const L = far ? 0.75 * (sp / 1020) : 0.62 * (sp / 7670); vel.set(now, [now[0] + (vx / sp) * L, now[1] + (vy / sp) * L, 0]); }
      pull.visible = fly && a > 0; if (pull.visible) { const L = far ? clamp(0.55 * (a / 0.0027), 0.3, 1) : 0.5 * (a / G); pull.set(now, [now[0] - (x / r) * L, now[1] - (y / r) * L, 0]); }
      if ((clock += dt) < 0.1) return; clock = 0;
      const drop = Math.hypot(gx - x, r0 - y) / 1000; tg.set(`fallen ${big(drop > 1000 ? Math.round(drop / 100) * 100 : drop)} km`);
      s.read('a', `${fmt(sp / 1000, 2)} km/s`); s.read('b', far && state === 'hit' ? '9.8 m/s², it has reached the ground' : a === 0 ? 'Switched off' : far && a < 0.1 ? `${fmt(a * 1000, 1)} mm/s², 1 / ${fmt(G / a)} of ours` : `${fmt(a, 1)} m/s², ${fmt((100 * a) / (GM / RE / RE))} % of the ground value`);
      const M = far ? GM * 1.0123 : GM; // the Moon pulls at the Earth as well
      const e = g() ? (r0 * v() ** 2) / M - 1 : 9, e1 = Math.abs(e), aa = r0 / (1 - e), low = e < 0 ? aa * (1 - e1) : r0, time = 2 * Math.PI * Math.sqrt(aa ** 3 / M);
      s.read('c', state === 'hit' ? 'It hits the ground' : e >= 1 ? (g() ? 'Fast enough to leave the Earth for good' : 'Straight on, away from the Earth') : low <= RE ? 'Too slow: it will hit the ground' : `${e1 < 0.03 ? 'Round' : 'Oval'} orbit, ${far ? `${fmt(time / DAY)} days` : `${fmt(time / 60)} minutes`}`);
    },
  };
}

// ---------- a cabin in free fall, one unit = one metre ----------

function cabin(s, earth) {
  const { p } = s, root = s.add(s.group()), box = s.group(), W = 2.3, H = 2.6, D = 1.7, Y = 0.3; box.position.y = Y; root.add(box);
  // The same cabin twice: a lift with wooden walls and a handrail, or a module of a space station with padded walls.
  const lift = s.group(), lab = s.group(), solid = (o, name, opts) => { const [w, h, d, x, y, z] = o; return s.box(w, h, d, name, { at: [x, y, z], ...opts }); }; box.add(lift, lab, s.box(1.25, 1.3, 0.02, 'glass', { opacity: 0.16, at: [0, 1.4, -D / 2], cast: false }));
  const WALLS = [[0.08, H, D, -W / 2, H / 2, 0], [0.08, H, D, W / 2, H / 2, 0], [W, 0.75, 0.06, 0, 0.38, -D / 2], [W, 0.55, 0.06, 0, H - 0.27, -D / 2], [0.55, 1.3, 0.06, -0.9, 1.4, -D / 2], [0.55, 1.3, 0.06, 0.9, 1.4, -D / 2]];
  lift.add(s.box(W + 0.1, 0.1, D + 0.04, 'steel', { at: [0, -0.05, 0] }), s.box(W + 0.1, 0.1, D + 0.04, 'steel', { at: [0, H + 0.05, 0] }), s.box(W - 0.1, 0.012, D - 0.06, '#6d6a66', { at: [0, 0.003, 0], tex: 'stone', texSize: 0.8, cast: false }), ...WALLS.map((o) => solid(o, 'wood', { texSize: 2.2, r: 0.008 })));
  for (const k of [-1, 1]) { lift.add(s.cyl(0.022, D - 0.4, 'steel', { rot: [Math.PI / 2, 0, 0], at: [k * (W / 2 - 0.12), 0.92, -0.05] }), s.box(0.02, 0.12, D, 'steel', { at: [k * (W / 2 - 0.05), 0.07, 0] }), s.box(0.03, H, 0.05, 'steel', { at: [k * (W / 2 + 0.02), H / 2, D / 2] })); for (const z of [-0.5, 0.4]) lift.add(s.cyl(0.012, 0.1, 'steel', { rot: [0, 0, Math.PI / 2], at: [k * (W / 2 - 0.08), 0.92, z] })); }
  lift.add(s.cyl(0.022, 1.9, 'steel', { rot: [0, 0, Math.PI / 2], at: [0, 0.66, -D / 2 + 0.1] })); for (const x of [-0.55, 0.55]) lift.add(s.cyl(0.17, 0.02, 'white', { at: [x, H - 0.012, 0.05], glow: 0.7, cast: false }), s.ring(0.175, 0.014, 'steel', { rot: [Math.PI / 2, 0, 0], at: [x, H - 0.008, 0.05] }));
  // Panel with buttons on the left wall; frame and rope clamp on the roof.
  lift.add(s.box(0.02, 0.62, 0.24, 'steel', { at: [-W / 2 + 0.05, 1.35, 0.45], rough: 0.25 }), s.box(0.012, 0.1, 0.17, 'black', { at: [-W / 2 + 0.062, 1.56, 0.45], rough: 0.2 })); for (let i = 0; i < 8; i++) lift.add(s.cyl(0.024, 0.014, i === 2 ? 'orange' : 'white', { rot: [0, 0, Math.PI / 2], at: [-W / 2 + 0.066, 1.45 - Math.floor(i / 2) * 0.085, 0.41 + (i % 2) * 0.08], glow: i === 2 ? 0.6 : 0 }));
  lift.add(s.box(0.9, 0.07, 0.12, 'iron', { at: [0, H + 0.15, 0] }), s.cyl(0.05, 0.12, 'steel', { at: [0, H + 0.2, 0] })); for (const x of [-1.24, 1.24]) lift.add(s.box(0.1, 0.24, 0.16, 'black', { at: [x, H + 0.02, -0.6] }), s.box(0.1, 0.24, 0.16, 'black', { at: [x, -0.02, -0.6] }));
  const pad = '#ece8dc'; lab.add(s.box(W + 0.1, 0.1, D + 0.04, '#b9bdbd', { at: [0, -0.05, 0] }), s.box(W + 0.1, 0.1, D + 0.04, '#d9d6cb', { at: [0, H + 0.05, 0] }), ...WALLS.map((o) => solid(o, '#c9c6bb', { r: 0.01 })));
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) lab.add(s.box(0.05, 0.8, D / 3 - 0.05, j === 1 && i === 1 ? '#7f97a8' : pad, { at: [k * (W / 2 - 0.05), 0.44 + i * 0.855, (j - 1) * (D / 3)], r: 0.02, tex: 'fabric', texSize: 0.3 }));
  for (const [w, h, x, y] of [[0.5, 0.6, -0.88, 1.07], [0.5, 0.6, -0.88, 1.71], [0.5, 0.6, 0.88, 1.07], [0.5, 0.6, 0.88, 1.71], [0.7, 0.66, -0.74, 0.38], [0.7, 0.66, 0, 0.38], [0.7, 0.66, 0.74, 0.38], [0.7, 0.46, -0.74, 2.32], [0.7, 0.46, 0, 2.32], [0.7, 0.46, 0.74, 2.32]]) lab.add(s.box(w, h, 0.05, pad, { at: [x, y, -D / 2 + 0.05], r: 0.02, tex: 'fabric', texSize: 0.3 }));
  lab.add(...[[1.33, 0.05, 0, 0.74], [1.33, 0.05, 0, 2.06], [0.05, 1.33, -0.64, 1.4], [0.05, 1.33, 0.64, 1.4]].map(([w, h, x, y]) => s.box(w, h, 0.05, 'steel', { at: [x, y, -D / 2 + 0.06] })), s.box(1.2, 0.03, 0.18, 'white', { at: [0, H - 0.01, 0.1], glow: 0.7, cast: false }));
  for (const [a, b, q] of [[[-0.55, 0.62, -0.72], [0.55, 0.62, -0.72], 'accent'], [[-1.02, 0.9, -0.5], [-1.02, 0.9, 0.5], 'accent'], [[-1.02, 1.75, -0.5], [-1.02, 1.75, 0.5], 'accent'], [[1.02, 1.75, -0.5], [1.02, 1.75, 0.5], 'accent']]) lab.add(s.tube([a.map((v, i) => (i === 1 ? v : v * 1.06)), a, b, b.map((v, i) => (i === 1 ? v : v * 1.06))], 0.016, q, { tension: 0.1, seg: 50 }));
  lab.add(s.group(s.box(0.02, 0.24, 0.36, 'black', { rough: 0.2 }), s.box(0.012, 0.2, 0.32, 'sky', { at: [-0.01, 0, 0], glow: 0.5 })).translateX(1.02).translateY(1.62).translateZ(0.2), s.tube([[1.06, 1.45, 0.3], [0.98, 1.3, 0.34], [1.03, 1.15, 0.22], [0.96, 1.03, 0.12]], 0.01, 'black'));
  box.add(s.box(0.5, 0.04, 0.36, 'white', { at: [0.86, 1.005, 0], r: 0.012 }), s.extrude([[0, 0], [0.4, 0], [0, -0.28]], 0.02, 'steel', { at: [1.09, 0.985, 0], rot: [0, Math.PI, 0] }));
  const scale = s.group(s.box(0.52, 0.055, 0.42, '#e9e7e0', { r: 0.025, at: [0, 0.04, 0], rough: 0.3 }), ...[-1, 1].flatMap((x) => [s.box(0.18, 0.006, 0.32, '#7d8184', { at: [x * 0.13, 0.07, -0.02], tex: 'fabric', texSize: 0.12 }), ...[-1, 1].map((z) => s.cyl(0.03, 0.02, 'black', { at: [x * 0.2, 0.01, z * 0.15] }))]), s.box(0.17, 0.008, 0.075, 'black', { at: [0, 0.071, 0.165], rough: 0.15, cast: false })); scale.position.set(-0.3, 0, 0.1); box.add(scale);
  const who = person(s, { h: 1.7 }); box.add(who);
  const apple = s.group(s.lathe([[0, -0.066], [0.018, -0.08], [0.045, -0.086], [0.072, -0.068], [0.092, -0.03], [0.099, 0.012], [0.092, 0.05], [0.07, 0.078], [0.042, 0.086], [0.02, 0.076], [0, 0.056]], 'red', { rough: 0.3, seg: 32 }), s.tube([[0, 0.055, 0], [0.004, 0.1, 0], [0.02, 0.135, 0.006]], 0.006, 'darkwood'), s.extrude([[0, 0], [0.03, 0.022], [0.08, 0.02], [0.115, 0], [0.08, -0.018], [0.03, -0.02]], 0.004, 'leaf', { at: [0.012, 0.11, 0], rot: [0.5, 0.3, 0.3] })); box.add(apple);
  // The shaft: concrete, a beam and a pair of doors on every floor, guide rails. Its pattern repeats, so it can run past for ever.
  const shaft = s.group(), REP = 1.1, back = s.box(4.4, 14, 0.12, 'concrete', { tex: 'concrete', texSize: REP, at: [0, 3, -1.62], cast: false }), rungs = Array.from({ length: 5 }, () => s.group(s.box(4.4, 0.2, 0.3, 'stone', { at: [0, 0, -1.42] }), s.box(4.4, 0.03, 0.31, '#8a8378', { at: [0, 0.115, -1.42] }), ...[-1, 1].map((k) => s.box(0.6, 2.1, 0.05, 'steel', { at: [k * 0.31, 1.2, -1.52] })), s.box(1.44, 0.1, 0.09, 'iron', { at: [0, 2.3, -1.5] }), ...[-1, 1].map((k) => s.box(0.1, 2.1, 0.09, 'iron', { at: [k * 0.67, 1.2, -1.5] })), s.box(0.52, 0.36, 0.03, 'steel', { at: [1.72, 0.55, -1.52] }), s.box(0.48, 0.32, 0.01, 'panel', { at: [1.72, 0.55, -1.5], r: 0 })));
  const rail = (x) => s.group(s.box(0.05, 11, 0.14, 'steel', { at: [x, 3, -0.6] }), s.box(0.14, 11, 0.03, 'iron', { at: [x + Math.sign(x) * 0.02, 3, -0.68] })); shaft.add(back, ...rungs, rail(-1.36), rail(1.36)); root.add(shaft);
  const nums = rungs.map((q) => s.label('', () => root.visible && shaft.visible && q.position.y > -1.1 && q.position.y < 3.2 && [1.72, q.position.y + 0.55, -1.48], { side: 'center', plain: true }));
  const cable = s.group(...[-0.035, 0.035].flatMap((x) => [-0.03, 0.03].map((z) => s.cyl(0.013, 6, 'iron', { at: [x, 0, z] })))), stub = s.group(...[-0.035, 0.035].map((x) => s.cyl(0.013, 0.3, 'iron', { at: [x, 0, 0] }))); cable.position.set(0, Y + H + 3.1, 0); stub.position.set(0, H + 0.36, 0); root.add(cable); box.add(stub);
  const home = s.group(); home.scale.setScalar(5); home.position.set(0.5, -7.1, -9); root.add(home); const wing = s.group(), none = new s.THREE.Quaternion(), cells = s.many(new s.THREE.BoxGeometry(0.21, 0.23, 0.02), 48, s.c.dark ? '#31538f' : '#27498a', { rough: 0.2, cast: false }); wing.add(cells.mesh); let nc = 0;
  for (const k of [-1, 1]) { wing.add(s.box(1.5, 1.1, 0.02, '#cfcabb', { at: [k * 2.35, 1.6, -0.52] }), s.cyl(0.04, 0.5, 'steel', { rot: [0, 0, Math.PI / 2], at: [k * 1.4, 1.6, -0.5] }), s.box(0.05, 1.16, 0.06, 'gold', { at: [k * 1.6, 1.6, -0.5] })); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) cells.turn(nc++, k * 2.35 - 0.6 + i * 0.24, 1.6 - 0.39 + j * 0.26, -0.505, 1, none); } cells.done(); root.add(wing);
  const down = s.arrow('hot', { r: 0.045 }), up = s.arrow('good', { r: 0.045 }); root.add(down, up);
  const show = s.label('', () => root.visible && [-0.3, Y + 0.02, 0.45], { side: 'bottom' }), l1 = s.label('pull of the Earth', () => root.visible && [-0.62, Y + 0.72 + ride, 0.42], { side: 'left', tone: 'hot' }); s.label('push of the floor', () => root.visible && up.visible && [0.05, Y + 0.3, 0.5], { side: 'right', tone: 'good' });
  let T = -3, fall = 0, v = 0, ride = 0, clock = 1;
  s.anchor('scale', () => root.visible && [-0.12, Y + 0.06, 0.3]); s.anchor('person', () => root.visible && [-0.22, Y + 1.25 + ride, 0.22]); s.anchor('apple', () => root.visible && [0.8, Y + 1.12 + ride * 1.35, 0.1]); s.anchor('rope', () => root.visible && p.place === 'lift' && [0, Y + H + (T > 0 ? 0.35 : 0.5), 0.04]); s.anchor('window', () => root.visible && [0.35, Y + 1.0, -D / 2 + 0.05]);
  return {
    root, take(o) { home.add(o); o.position.set(0, 0, 0); o.rotation.set(0.35, 0.4, 0); o.scale.setScalar(1); }, cut() { T = -0.6; fall = 0; v = 0; ride = 0; }, again() { T = -3; fall = 0; v = 0; ride = 0; },
    update(dt, t) {
      const orbit = p.place === 'orbit'; T += dt; shaft.visible = cable.visible = stub.visible = !orbit; home.visible = wing.visible = lab.visible = orbit; lift.visible = !orbit;
      const free = orbit || T > 0; if (!orbit && free) { v = G * T; fall = (G * T * T) / 2; if (T > 3.6) { T = -3; fall = 0; v = 0; } } const goal = free ? 0.34 : 0; ride += (goal - ride) * Math.min(1, dt * (free ? 0.75 : 9)); if (orbit) ride = 0.34;
      // Person and apple are not held by anything: they fall exactly as fast as the cabin does.
      const bob = free ? 0.03 * Math.sin(t * 0.9) : 0, loose = clamp(ride / 0.34, 0, 1); who.position.set(-0.3, 0.07 + ride + bob, 0.1); who.rotation.set(0.12 * loose * Math.sin(t * 0.5), 0.35 + 0.25 * loose * Math.sin(t * 0.37), 0.16 * loose * Math.sin(t * 0.6)); who.pose({ lArm: [-0.5 * loose, 0, 0.12 + 0.9 * loose], rArm: [-0.4 * loose, 0, -0.12 - 0.8 * loose], lFore: [-0.5 * loose, 0, 0], rFore: [-0.6 * loose, 0, 0], lLeg: [-0.5 * loose, 0, 0.05], rLeg: [-0.2 * loose, 0, -0.05], lShin: [0.8 * loose, 0, 0], rShin: [0.55 * loose, 0, 0] });
      apple.position.set(0.8, 1.12 + ride * 1.35 + bob, 0.02); apple.rotation.set(loose * t * 0.4, 0, loose * t * 0.3);
      rungs.forEach((q, i) => { const base = i * 3 - 4 + fall, top = 11; q.position.y = -4 + ((((base + 4) % 15) + 15) % 15); nums[i].set(`${Math.round(40 - (fall - (q.position.y + 4 - i * 0)) / 3) }`); q.visible = q.position.y < top; });
      back.position.y = 3 + (fall % REP); cable.position.y = Y + H + 3.1 + (free && !orbit ? Math.min(6, T * 5 + 0.25) : 0); home.rotation.z = -t * 0.06;
      down.set([-0.62, Y + 0.95 + ride, 0.42], [-0.62, Y + 0.25 + ride, 0.42]); up.visible = !free; if (up.visible) up.set([0.02, Y + 0.05, 0.5], [0.02, Y + 0.75, 0.5]);
      if ((clock += dt) < 0.1) return; clock = 0;
      show.set(free ? 'scale shows 0 kg' : 'scale shows 70 kg'); s.read('a', orbit ? '7.67 km/s around the Earth' : `${fmt(v, 1)} m/s downwards`); s.read('b', orbit ? '8.7 m/s², 89 % of the ground value' : '9.8 m/s², the same as ever'); s.read('c', orbit ? 'Station and crew fall around the Earth together' : free ? 'All fall together, so nothing presses on anything' : 'The rope holds the cabin, the floor holds the person');
    },
  };
}

// ---------- the drop test, one unit = one metre, things drawn three times too big ----------

/** A feather, 0.85 long, tip up, in the x-y plane: a bent shaft and two vanes with a few splits and down at the foot. */
function featherModel(s) {
  const g = s.group(), T = s.THREE, n = s.low ? 40 : 110, m = 6, P = [], C = [], I = [], wide = (u) => 0.17 * Math.min(1, u * 5) ** 0.7 * (1 - Math.max(0, u - 0.25) ** 2.4 * 1.85), a = s.tone('#8a6a4b'), b = s.tone('#e8dcc4'), c = new T.Color();
  for (const k of [-1, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const u = i / n, v = j / m, split = k > 0 ? Math.max(0, 1 - Math.abs(u - 0.62) * 45) : Math.max(0, 1 - Math.abs(u - 0.4) * 45), fluff = u < 0.14 ? 0.35 * Math.sin(i * 2.4) : 0.035 * Math.sin(i * 1.9), w = Math.max(0.002, wide(u)) * (k > 0 ? 1.12 : 0.86) * (1 + fluff - split * 0.75);
    P.push(k * v * w + 0.03 * (u - 0.4) ** 2, -0.3 + u * 0.72 + v * w * 0.75 - 0.05 * v * v, 0.02 * Math.sin(v * 2.4) + 0.12 * (u - 0.4) ** 2); c.lerpColors(b, a, Math.min(1, Math.max(0, (u - 0.12) * 5)) * (0.72 + 0.28 * Math.sin(u * 34 + v * 3))).multiplyScalar(0.94 + 0.06 * (i % 2)); C.push(c.r, c.g, c.b);
    if (i < n && j < m) { const q = (k > 0 ? n + 1 : 0) * (m + 1) + i * (m + 1) + j; I.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
  g.add(s.mesh(geo, '#ffffff', { vertexColors: true, side: 'double', rough: 0.85 }), s.loft([{ at: [0.0, -0.5, 0.14], r: 0.011 }, { at: [0.0, -0.3, 0.032], r: 0.012 }, { at: [0, 0, 0.004], r: 0.009 }, { at: [0.012, 0.42, 0.045], r: 0.002 }], 'bone'));
  return g;
}

function dropTest(s) {
  const { p } = s, root = s.add(s.group()), TOP = 5.05, X = 1.05, FLOOR = 0.12, SLOW = 0.5;
  root.add(s.box(4.2, 0.12, 1.5, 'wood', { r: 0.03, at: [0, 0.06, 0] })); for (const x of [-X, X]) root.add(s.cyl(0.52, 5.5, 'glass', { open: true, opacity: 0.16, at: [x, 2.87, 0], cast: false, side: 'double' }), s.lathe([[0, 5.6], [0.5, 5.6], [0.6, 5.6], [0.6, 5.68], [0.56, 5.7], [0.2, 5.72], [0.12, 5.78], [0, 5.78]], 'steel', { at: [x, 0, 0] }), s.lathe([[0.5, 0.125], [0.62, 0.125], [0.62, 0.17], [0.56, 0.2], [0.535, 0.2], [0.535, 0.13]], 'steel', { at: [x, 0, 0] }), ...Array.from({ length: 8 }, (_, i) => s.cyl(0.024, 0.03, 'iron', { at: [x + 0.565 * Math.cos(i * 0.785), 5.7, 0.565 * Math.sin(i * 0.785)], seg: 6 })));
  root.add(s.tube([[-X, 5.74, 0], [-X, 5.95, 0], [-X + 0.12, 6.05, 0], [X - 0.12, 6.05, 0], [X, 5.95, 0], [X, 5.74, 0]], 0.04, 'steel', { tension: 0.2, seg: 80 }), s.cyl(0.05, 0.16, 'gold', { at: [0, 6.12, 0] })); const gauge = meter(s, { r: 0.2, stand: false, red: null }); gauge.position.set(0, 6.38, 0); root.add(gauge); // the pressure of the air in the tubes
    for (let i = 1; i <= 5; i++) root.add(s.box(0.22, 0.02, 0.05, 'ink', { at: [0, FLOOR + i, 0], cast: false })); root.add(s.cyl(0.02, 5.4, 'ink', { at: [0, 2.8, 0], cast: false })); for (let i = 1; i <= 5; i++) s.label(`${i} m`, () => root.visible && [0.14, FLOOR + i, 0.05], { side: 'right', plain: true });
  const iron = s.ball(0.19, 'iron', { rough: 0.4 }), wood = s.ball(0.19, 'wood'), feather = featherModel(s), paper = s.surface(12, 8, 0.75, 0.55, 'white', { rough: 0.9 }); paper.set((x, z) => 0.05 * Math.sin(x * 4) + 0.03 * Math.cos(z * 5)); const others = { wood, feather, paper }; root.add(iron, wood, feather, paper);
  // Loose air: a few dots so that "air" and "no air" look different.
  const AIR = 150, dots = s.many('ball', AIR, 'cold', { r: 0.022 }), rand = s.rng(3), spots = Array.from({ length: AIR }, (_, i) => { const a = rand() * 6.28, r = 0.44 * Math.sqrt(rand()); return [(i % 2 ? -X : X) + r * Math.cos(a), rand.range(0.25, 5.5), r * Math.sin(a), rand() * 6]; }); root.add(dots.mesh);
  const w1 = s.arrow('hot', { r: 0.035 }), w2 = s.arrow('hot', { r: 0.035 }), d2 = s.arrow('cold', { r: 0.035 }); root.add(w1, w2, d2);
  const t1 = s.label('', () => root.visible && [-X, 0, 0.75], { side: 'bottom' }), t2 = s.label('', () => root.visible && [X, 0, 0.75], { side: 'bottom' });
  let T = -0.8, a = { y: TOP, v: 0, t: 0 }, b = { y: TOP, v: 0, t: 0 }, clock = 1, spin = 0;
  const again = () => { T = -0.8; a = { y: TOP, v: 0, t: 0 }; b = { y: TOP, v: 0, t: 0 }; spin = 0; }, info = () => THINGS[p.thing];
  s.anchor('tube', () => root.visible && [-X + 0.35, 4.2, 0.38]); s.anchor('iron', () => root.visible && [-X, a.y + 0.1, 0.18]); s.anchor('light', () => root.visible && [X, b.y + 0.1, 0.12]); s.anchor('drag', () => root.visible && [X, b.y + 0.45, 0.1]);
  return {
    root, again,
    update(dt, t) {
      T += dt; const g = p.air === 'moon' ? 1.62 : G, air = p.air === 'air' ? 1 : 0, it = info();
      if (T > 0) for (const [q, m, kk] of [[a, IRON.m, IRON.k], [b, it.m, it.k]]) { const n = 12, h = (dt * SLOW) / n; for (let i = 0; i < n && q.y > FLOOR + 0.05; i++) { q.v += (g - (air * kk * q.v * q.v) / m) * h; q.y -= q.v * h; q.t += h; } if (q.y <= FLOOR + 0.05) q.y = FLOOR + 0.05; }
      const done = a.y <= FLOOR + 0.05 && b.y <= FLOOR + 0.05; if (done && T > (b.t / SLOW) + 5) again();
      for (const [k, o] of Object.entries(others)) o.visible = k === p.thing; const o = others[p.thing], fl = air && b.y > FLOOR + 0.06 && T > 0 && p.thing !== 'wood'; if (fl) spin += dt; iron.position.set(-X, a.y + 0.14, 0); o.position.set(X + (fl || spin ? 0.12 * Math.sin(spin * 2.6) : 0), b.y + (p.thing === 'wood' ? 0.14 : 0.03), 0); if (p.thing === 'feather') o.rotation.set(-0.75, 0.2, 1.25 + 0.35 * Math.cos(spin * 2.6)); if (p.thing === 'paper') o.rotation.set(0.5, 0.3, 0.22 * Math.cos(spin * 2.6) * (spin ? 1 : 0));
      dots.show(air ? AIR : 0); spots.forEach((q, i) => dots.at(i, q[0] + 0.03 * Math.sin(t * 2 + q[3]), q[1] + 0.03 * Math.cos(t * 1.7 + q[3] * 2), q[2])); dots.done();
      gauge.set(air ? 0.72 : 0.02);
      const flying = (q) => q.y > FLOOR + 0.06, low = p.air === 'moon' ? 0.45 : 1, wa = 1.5 * low, wb = (p.thing === 'wood' ? 0.2 : 0.42) * (p.thing === 'wood' ? 1 : low); w1.visible = flying(a); if (w1.visible) w1.set([-X, a.y + 0.1, 0.3], [-X, a.y + 0.1 - wa, 0.3]); w2.visible = flying(b); if (w2.visible) w2.set([X, b.y + 0.05, 0.3], [X, b.y + 0.05 - wb, 0.3]); const dr = (air * it.k * b.v * b.v) / (it.m * g); d2.visible = flying(b) && dr > 0.04; if (d2.visible) d2.set([X, b.y + 0.12, 0.3], [X, b.y + 0.12 + wb * Math.min(1, dr), 0.3]);
      if ((clock += dt) < 0.1) return; clock = 0;
      const say = (q) => (q.t === 0 ? '' : q.y <= FLOOR + 0.05 ? `landed after ${fmt(q.t, 2)} s` : `${fmt(q.t, 2)} s`); t1.set(`iron ball, 7.1 kg<br><b>${say(a) || '&nbsp;'}</b>`); t2.set(`${it.name}, ${it.m < 0.1 ? `${fmt(it.m * 1000)} g` : `${fmt(it.m, 1)} kg`}<br><b>${say(b) || '&nbsp;'}</b>`);
      s.read('a', `Iron ${fmt(a.v, 1)} m/s, ${it.name} ${fmt(b.v, 1)} m/s`); s.read('b', p.air === 'moon' ? '1.6 m/s², a sixth of ours' : '9.8 m/s² for both'); const lag = b.t - a.t;
      s.read('c', !done ? (air && dr > 0.9 ? 'Air holds the light one: it no longer speeds up' : 'Both fall') : lag < 0.05 ? 'They land together' : `The ${it.name} lands ${fmt(lag, 1)} s later`);
    },
  };
}
