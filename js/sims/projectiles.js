// Throws: sideways and downwards are two separate motions. Three scenes: a launcher (or an athlete) on a sports
// ground, a dropped and a fired ball in front of a measuring wall, and a free throw with a real ring and board.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, tree } from '../sim/props.js';

const G = 9.81, RAD = Math.PI / 180;
// Pull of the air for each metre and each (m/s) of speed: ½ · 1.2 kg/m³ · 0.47 · area / mass.
const THINGS = { steel: 0.00044, pong: 0.131, arm: 0.00044 };
/** Speed at release. An athlete cannot push as hard uphill: about 1.7 m/s less for each radian (Linthorne 2001). */
const speedOf = (p, angle) => (p.thing === 'arm' ? p.speed + 1.7 * (0.6 - angle * RAD) : p.speed);

/** Flight of a ball from height h (metres): [[x, y, vx, vy, t], …] until it touches the ground. */
function fly(v, angle, h, k, dt = 0.01) {
  let x = 0, y = h, a = v * Math.cos(angle * RAD), b = v * Math.sin(angle * RAD), t = 0; const path = [[x, y, a, b, 0]];
  while (y > 0 && t < 12 || t === 0) {
    const w = Math.hypot(a, b), ma = a - k * w * a * dt / 2, mb = b - (G + k * w * b) * dt / 2, m = Math.hypot(ma, mb);
    x += ma * dt; y += mb * dt; a -= k * m * ma * dt; b -= (G + k * m * mb) * dt; t += dt; path.push([x, y, a, b, t]);
  }
  const [p, q] = path.slice(-2), f = q[1] < 0 ? p[1] / (p[1] - q[1] || 1) : 1; path[path.length - 1] = p.map((c, i) => c + (q[i] - c) * f);
  return path;
}

export default {
  id: 'projectiles',
  label: 'A small launcher throws balls across a sports ground and leaves a trail of dots behind each one',
  shadow: 8,
  views: {
    home: { from: [0.8, 3.7, 12.4], at: [0.1, 1.45, 0] },
    near: { from: [-3.4, 2.1, 6.4], at: [-4, 1.25, 0] },
    land: { from: [4.4, 3, 8.4], at: [2.6, 0.6, 0] },
    pair: { from: [1.6, 3, 10.6], at: [0.3, 2.1, 0] },
    top: { from: [-2.2, 4.9, 5.4], at: [-2.1, 3.7, 0] },
    middle: { from: [1.2, 2.6, 6.6], at: [-0.6, 2, 0] },
    hoop: { from: [-0.5, 4.3, 12], at: [0.1, 2.85, 0] },
    high: { from: [-0.5, 5, 15.8], at: [0.1, 3.9, 0] },
    ring: { from: [-0.5, 5.6, 4.6], at: [2.5, 3.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'throw', options: [{ value: 'throw', label: 'Throw far', view: 'home' }, { value: 'pair', label: 'Dropped and fired', view: 'pair' }, { value: 'hoop', label: 'Free throw', view: 'hoop' }] },
    angle: { label: 'Angle', min: 5, max: 85, step: 1, value: 45, unit: '°', when: (p) => p.mode === 'throw' },
    speed: { label: 'Speed', min: 5, max: 14, step: 0.5, value: 12, unit: 'm/s', digits: 1, when: (p) => p.mode === 'throw' },
    height: { label: 'Height of the hand', min: 0.4, max: 2.4, step: 0.1, value: 0.4, unit: 'm', digits: 1, when: (p) => p.mode === 'throw' && p.thing !== 'arm' },
    thing: { label: 'What flies', value: 'steel', options: [{ value: 'steel', label: 'Steel ball' }, { value: 'pong', label: 'Table tennis ball' }, { value: 'arm', label: 'Shot, pushed by an athlete' }], when: (p) => p.mode === 'throw' },
    side: { label: 'Speed of the fired ball', min: 0, max: 5, step: 0.25, value: 3.5, unit: 'm/s', digits: 2, when: (p) => p.mode === 'pair' },
    moon: { label: 'On the Moon', value: false, when: (p) => p.mode === 'pair' },
    lines: { label: 'Join balls of the same moment', value: true, when: (p) => p.mode === 'pair' },
    arc: { label: 'Angle of the shot', min: 36, max: 70, step: 1, value: 52, unit: '°', when: (p) => p.mode === 'hoop' },
    shaky: { label: 'How shaky the hand is', min: 0.2, max: 3, step: 0.1, value: 1, digits: 1, hint: '1 = about 1 % in speed and 1° in angle', when: (p) => p.mode === 'hoop' },
  },
  actions: { go: { label: 'Throw', primary: true }, many: 'Take 40 free throws', clear: 'Clear the trails' },
  readouts: { a: 'Now', b: { throw: 'Sideways', pair: 'Sideways', hoop: 'The throw' }, c: { throw: 'Up and down', pair: 'Up and down', hoop: 'At the ring' }, d: 'In short' },
  notes: {
    launcher: { title: 'The launcher', text: 'It throws every ball in the same way, so that only the thing you change makes a difference.' },
    fired: { title: 'Fired ball', text: 'It leaves the tube sideways at the very moment when the clamp lets go of the other ball.' },
    ring: { title: 'The ring', text: '45 cm wide inside, 3.05 m above the floor. The ball is 24 cm wide, so there is less room than you think.' },
  },
  anchors: ['ball', 'landing', 'athlete', 'line', 'dropped', 'pairline', 'shooter', 'window', 'peak'],
  chart: { height: 150, label: 'Reach against angle, height against time for both balls, or chance to score against angle' },

  build(s) {
    const { p } = s;
    const scenes = { throw: field(s), pair: pair(s), hoop: hoop(s) };
    s.ground(-0.36);
    const again = () => p.mode === 'throw' && scenes.throw.start();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, angle: again, speed: again, height: again, thing: again, side: () => scenes.pair.start(), moon: () => scenes.pair.start(), arc: () => scenes.hoop.turn(), shaky: () => scenes.hoop.learn() },
      act: { go() { scenes[p.mode].go(); }, many() { s.set('mode', 'hoop'); scenes.hoop.many(); }, clear() { scenes[p.mode].clear?.(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, colour, r = 4.5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const ticksX = (ctx, mx, y, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, mx(v), y, { color: c.muted, size: 10.5, align: 'center' }); };
const ticksY = (ctx, my, x, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, x, my(v) + 4, { color: c.muted, size: 10.5, align: 'right' }); };

// ---------- 1. throw far ----------

// 1 unit = 2 m. The balls are drawn larger than they are; their flight is computed for the true size.
function field(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 0.5, X0 = -5.1, N = 60, OLD = 3;
  root.add(s.box(14, 0.34, 5, 'soil', { at: [0, -0.2, 0], r: 0.03 }), s.box(14.02, 0.08, 5.02, 'grass', { at: [0, -0.04, 0], r: 0.02 }));
  // Throwing circle and distance lines every five metres.
  root.add(s.cyl(0.62, 0.03, 'concrete', { at: [X0 + 0.02, 0.008, 0] }), s.ring(0.62, 0.016, 'white', { rot: [Math.PI / 2, 0, 0], at: [X0 + 0.02, 0.022, 0] }));
  for (let i = 1; i <= 4; i++) { const r = i * 5 * U; root.add(s.tube(Array.from({ length: 21 }, (_, k) => { const a = (k / 20 - 0.5) * Math.min(1.1, 3.8 / r); return [X0 + r * Math.cos(a), 0.003, r * Math.sin(a)]; }), 0.018, 'white', { cast: false })); s.label(`${i * 5} m`, () => root.visible && [X0 + r * Math.cos(Math.min(0.55, 1.9 / r)), 0.03, r * Math.sin(Math.min(0.55, 1.9 / r))], { side: 'bottom', plain: true }); }
  for (const k of [-1, 1]) { const a = 0.17 * k; root.add(s.box(11.6, 0.008, 0.035, 'white', { at: [X0 + 0.6 + 5.7 * Math.cos(a), 0.004, 5.7 * Math.sin(a) * 1.55], rot: [0, -a * 1.55, 0], r: 0, cast: false })); }
  for (const [x, z, h, kind] of [[-6.3, -1.9, 1.7, 'round'], [-3.6, -2.05, 1.3, 'pine'], [0.8, -2.1, 1.6, 'round'], [3.2, -2, 1.35, 'pine'], [6.3, -1.95, 1.8, 'round']]) { const o = tree(s, { h, kind, seed: Math.round(h * 11) }); o.position.set(x, 0, z); root.add(o); }
  // Launcher: a stand that slides up, a tube with a spring that tilts, a dial for the angle.
  const rig = s.group(); rig.position.set(X0, 0, 0); root.add(rig); // drawn a little larger than the athlete would find it
  rig.add(s.box(0.62, 0.07, 0.5, 'darkwood', { at: [0, 0.055, 0] }), s.cyl(0.055, 0.3, 'iron', { at: [0, 0.2, 0] }));
  const mast = s.cyl(0.035, 1.4, 'steel'); rig.add(mast);
  const gun = s.group(s.cyl(0.095, 0.62, 'copper', { rot: [0, 0, -Math.PI / 2], at: [0.06, 0, 0], open: true, side: 'double' }), s.ring(0.095, 0.018, 'gold', { rot: [0, Math.PI / 2, 0], at: [0.37, 0, 0] }), s.ring(0.095, 0.014, 'gold', { rot: [0, Math.PI / 2, 0], at: [-0.25, 0, 0] }), s.cyl(0.03, 0.26, 'steel', { rot: [0, 0, Math.PI / 2], at: [-0.36, 0, 0] }), s.ball(0.05, 'red', { at: [-0.5, 0, 0] }), s.box(0.12, 0.1, 0.24, 'iron', { at: [0, -0.06, 0] }));
  rig.add(gun);
  const dial = s.group(s.ring(0.3, 0.009, 'black', { arc: Math.PI / 2 }), ...[0, 15, 30, 45, 60, 75, 90].map((a) => s.box(a % 45 ? 0.04 : 0.075, 0.008, 0.008, 'black', { at: [Math.cos(a * RAD) * 0.31, Math.sin(a * RAD) * 0.31, 0], rot: [0, 0, a * RAD], r: 0 }))); dial.position.z = 0.16; rig.add(dial);
  const athlete = person(s, { h: 0.95, shirt: 'red', trousers: 'white', hairstyle: 'short', shoes: 'white' }); athlete.position.set(X0 - 0.1, 0.02, 0); athlete.rotation.y = Math.PI / 2; root.add(athlete);
  const trail = s.many('ball', N * (OLD + 1), 'accent', { r: 0.045, cast: false }); root.add(trail.mesh);
  const ball = s.ball(0.085, 'steel'); ball.material = ball.material.clone(); root.add(ball);
  const side = s.arrow('physics', { r: 0.035 }), up = s.arrow('hot', { r: 0.035 }); root.add(side, up);
  s.label('sideways', () => root.visible && side.visible && side.tip, { side: 'right', tone: 'physics' }); s.label('up or down', () => root.visible && up.visible && up.tip, { side: 'left', tone: 'hot' });
  const flag = s.group(s.cyl(0.014, 0.5, 'white', { at: [0, 0.25, 0] }), s.extrude([[0, 0.5], [0.24, 0.42], [0, 0.34]], 0.01, 'orange')); root.add(flag); const far = s.label('', () => root.visible && flag.visible && [flag.position.x, 0.55, flag.position.z], { side: 'top', tone: 'warn' });
  const tint = Array.from({ length: OLD + 1 }, (_, i) => s.tone('accent').clone().lerp(s.tone(s.c.dark ? 'grey' : 'white'), i ? 0.35 + i * 0.13 : 0));
  let path = [[0, 0, 0, 0, 0]], t = 0, seen = false, setup = '', old = [], curve = [], best = [45, 0], done = [], clock = 0, wait = 0, kind = '';
  const h0 = () => (p.thing === 'arm' ? 2.05 : p.height), reach = (a) => fly(speedOf(p, a), a, h0(), THINGS[p.thing], 0.02).at(-1)[0];
  const at = (q) => [X0 + q[0] * U, q[1] * U + 0.06, 0], now = () => path[Math.min(path.length - 1, Math.floor(t / 0.01))];
  s.anchor('launcher', () => root.visible && p.thing !== 'arm' && [X0 + 0.2, h0() * U + 0.12, 0.12]); s.anchor('athlete', () => root.visible && p.thing === 'arm' && [X0, 0.75, 0.12]);
  s.anchor('ball', () => root.visible && ball); s.anchor('landing', () => root.visible && [X0 + path.at(-1)[0] * U, 0.05, 0]); s.anchor('peak', () => { if (!root.visible) return false; const q = path.reduce((a, b) => (b[1] > a[1] ? b : a)); return at(q); });
  const mark = () => { const n = done.at(-1), x = path.at(-1)[0]; if (!n || n[0] !== p.angle || Math.abs(n[1] - x) > 0.01) done.push([p.angle, x]); if (done.length > 12) done.shift(); };
  return {
    root,
    clear() { old = []; done = []; },
    start() { // the setting has changed: aim, work out the graph, and throw again
      const key = `${p.thing} ${p.speed} ${p.height}`; if (key !== setup) { setup = key; done = []; } if (p.thing !== kind) { kind = p.thing; old = []; path = [[0, 0, 0, 0, 0]]; }
      curve = []; for (let a = 0; a <= 90; a += 2.5) curve.push([a, reach(a)]);
      best = [0, 0]; for (let a = 20; a <= 60; a += 1) { const r = reach(a); if (r > best[1]) best = [a, r]; }
      if (t >= path.at(-1)[4] && path.length > 2) { old.unshift(path); old.length = Math.min(old.length, OLD); }
      path = fly(speedOf(p, p.angle), p.angle, h0(), THINGS[p.thing]); t = 0; wait = 0; clock = 1; seen = false;
      ball.material.color.copy(s.tone(p.thing === 'pong' ? 'orange' : 'iron')); rig.visible = p.thing !== 'arm'; athlete.visible = !rig.visible;
    },
    go() { this.start(); },
    update(dt) {
      t += dt; const end = path.at(-1)[4], q = now(); if (t >= end) { if (!wait) mark(); seen = true; wait += dt; if (wait > 2.6) { t = 0; wait = 0; } }
      const y = h0() * U; mast.scale.y = Math.max(0.05, (y - 0.15) / 1.4); mast.position.y = 0.12 + (y - 0.15) / 2; gun.position.y = dial.position.y = y + 0.04; gun.rotation.z = p.angle * RAD;
      const push = clamp(1 - t * 3, 0, 1); athlete.pose({ body: [0.05 + 0.1 * (1 - push), 0.25 * push, 0], rArm: [-(90 + p.angle) * RAD - 0.1, 0, 0.1], rFore: [-0.15 - 1.1 * push, 0, 0], lArm: [-0.5 + 0.9 * push * -1, 0, -0.35], lFore: [-0.5, 0, 0], lLeg: [-0.35, 0, -0.08], rLeg: [0.4, 0, 0.08], rShin: [0.35, 0, 0], lShin: [0.15, 0, 0] });
      ball.position.set(...at(q));
      const nowN = seen ? N : Math.floor(Math.min(t, end) / 0.1); let i = 0;
      for (let k = 0; k <= OLD; k++) { const list = k ? old[k - 1] : path; for (let j = 0; j < N; j++, i++) { const d = list?.[j * 10]; if (d && (k || j <= nowN)) { trail.at(i, ...at(d), k ? 0.7 : 1); trail.tint(i, tint[k]); } else trail.hide(i); } } trail.done();
      const K = 0.11, [bx, by] = at(q), fly1 = t < end; side.set([bx + 0.09, by, 0.04], [bx + 0.09 + q[2] * K, by, 0.04]); up.set([bx, by + Math.sign(q[3]) * 0.09, 0.04], [bx, by + Math.sign(q[3]) * 0.09 + q[3] * K, 0.04]); if (!fly1) side.visible = up.visible = false;
      flag.visible = !fly1; flag.position.set(X0 + path.at(-1)[0] * U, 0, -0.12); far.set(`${fmt(path.at(-1)[0], 1)} m`);
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', fly1 ? `In the air for ${fmt(t, 1)} s` : `Landed after ${fmt(end, 1)} s`); s.read('b', `${fmt(q[2], 1)} m/s${p.thing === 'pong' ? '' : ', always the same'}`); s.read('c', `${fmt(Math.abs(q[3]), 1)} m/s ${q[3] > 0 ? 'upwards' : 'downwards'}`);
      s.read('d', `Lands at ${fmt(path.at(-1)[0], 1)} m. Best angle here: ${best[0]}° with ${fmt(best[1], 1)} m`);
    },
    chart(ctx, w, h, c) {
      const top = Math.max(8, Math.ceil(best[1] / 4) * 4), { mx, my } = plot(ctx, { x: 52, y: 20, w: w - 70, h: h - 46, xmax: 90, ymax: top, c, series: [{ data: curve, color: c.accent, width: 3 }] });
      label(ctx, 'how far (m), for every angle', 56, 12, { color: c.ink, size: 11.5, weight: 600 }); ticksX(ctx, mx, h - 12, [0, 15, 30, 45, 60, 75, 90], '°', c); ticksY(ctx, my, 47, [0, top / 2, top], '', c);
      ctx.strokeStyle = c.good; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(best[0]), my(0)); ctx.lineTo(mx(best[0]), my(best[1])); ctx.stroke(); ctx.setLineDash([]); label(ctx, `best: ${best[0]}°`, mx(best[0]) + 6, my(0) - 6, { color: c.good, size: 11, weight: 600 });
      for (const q of done) dot(ctx, mx(q[0]), my(q[1]), c.muted, 3); dot(ctx, mx(p.angle), my(path.at(-1)[0]), c.hot, 5.5);
    },
  };
}

// ---------- 2. dropped and fired ----------

// 1 unit = 0.5 m, four times slower than real. Both balls start 2 m above the floor at the same moment.
function pair(s) {
  const { p } = s, root = s.add(s.group()), K = 2, H = 2, X = -2.55, SLOW = 0.25, STEP = 0.08, NB = 16, R = 0.13;
  root.add(s.box(9.6, 0.34, 3.6, 'planks', { at: [0.3, -0.17, 0], r: 0.02 }));
  // Measuring wall: a line every 25 cm, thicker every metre.
  const map = s.paint(1024, 512, (ctx, w, h) => { ctx.fillStyle = s.c.dark ? '#26313b' : '#3c4a57'; ctx.fillRect(0, 0, w, h); for (let i = 0; i <= 18; i++) { ctx.strokeStyle = i % 4 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.55)'; ctx.lineWidth = i % 4 ? 2 : 4; ctx.beginPath(); ctx.moveTo((i / 18) * w, 0); ctx.lineTo((i / 18) * w, h); ctx.stroke(); } for (let i = 0; i <= 9; i++) { ctx.strokeStyle = i % 4 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.55)'; ctx.lineWidth = i % 4 ? 2 : 4; ctx.beginPath(); ctx.moveTo(0, h - (i / 9) * h); ctx.lineTo(w, h - (i / 9) * h); ctx.stroke(); } });
  root.add(s.box(9.2, 4.7, 0.1, 'wood', { at: [0.3, 2.36, -0.86] })); const wall = s.textured(new s.THREE.PlaneGeometry(9, 4.5), map, { rough: 0.95 }); wall.position.set(0.3, 2.36, -0.805); root.add(wall);
  for (const x of [-3.7, 4.3]) root.add(s.box(0.14, 0.1, 1.5, 'darkwood', { at: [x, 0.05, -0.75] }), s.box(0.1, 4.7, 0.1, 'darkwood', { at: [x, 2.35, -0.96] }));
  for (const v of [0, 1, 2]) s.label(`${v} m`, () => root.visible && [-4.25, v * K + 0.02, -0.78], { side: 'left', plain: true });
  // Stand with a spring tube (to the right) and an electric clamp (to the left).
  const y0 = H * K; root.add(s.box(0.9, 0.1, 0.8, 'iron', { at: [X - 0.35, 0.05, 0] }), s.cyl(0.05, y0 + 0.5, 'steel', { at: [X - 0.35, (y0 + 0.5) / 2, 0] }), s.box(0.2, 0.22, 0.24, 'iron', { at: [X - 0.35, y0 + 0.02, 0] }));
  root.add(s.cyl(R + 0.045, 0.44, 'copper', { open: true, side: 'double', rot: [0, 0, Math.PI / 2], at: [X - 0.05, y0, 0] }), s.ring(R + 0.045, 0.02, 'gold', { rot: [0, Math.PI / 2, 0], at: [X + 0.17, y0, 0] }), s.cyl(0.025, 1.05, 'steel', { rot: [0, 0, Math.PI / 2], at: [X - 0.85, y0 + 0.2, 0] }));
  const XD = X - 1.25, jaws = [-1, 1].map((k) => { const m = s.group(s.box(0.05, 0.34, 0.12, 'red', { at: [k * 0.16, -0.12, 0] }), s.box(0.12, 0.05, 0.12, 'red', { at: [k * 0.1, 0.06, 0] })); m.position.set(XD, y0 + 0.14, 0); root.add(m); return m; }); root.add(s.box(0.24, 0.14, 0.16, 'iron', { at: [XD, y0 + 0.26, 0] }));
  const ghosts = s.many('ball', NB * 2, 'orange', { r: R, cast: false }), bars = s.many(new s.THREE.CylinderGeometry(0.014, 0.014, 1, 8).rotateZ(Math.PI / 2), NB, 'white', { cast: false }); root.add(ghosts.mesh, bars.mesh);
  const A = s.ball(R, 'yellow'), B = s.ball(R, 'red'); root.add(A, B); const id = new s.THREE.Quaternion();
  const g = () => (p.moon ? 1.62 : G), end = () => Math.sqrt((2 * H) / g());
  let t = 0, hold = 0, clock = 0; const pos = (u) => { const y = Math.max(0, H - 0.5 * g() * u * u); return [p.side * Math.min(u, end()), y]; };
  s.anchor('fired', () => root.visible && B); s.anchor('dropped', () => root.visible && A); const step = () => (p.moon ? 0.2 : STEP);
  s.anchor('pairline', () => root.visible && [(XD + X + pos(Math.floor(t / step()) * step())[0] * K) / 2, pos(Math.floor(t / step()) * step())[1] * K + R, 0]);
  return {
    root, start() { t = -0.18; hold = 0; clock = 1; }, go() { this.start(); }, clear() { this.start(); },
    update(dt) {
      if (t < end()) t += dt * SLOW; else if ((hold += dt) > 9) this.start();
      const u = clamp(t, 0, end()), [x, y] = pos(u); A.position.set(XD, y * K + (y < 0.001 ? R : R * (1 - y / H)), 0); B.position.set(X + 0.02 + x * K, A.position.y, 0);
      jaws.forEach((m, i) => { m.position.x = XD + (i ? 1 : -1) * (t > 0 ? 0.13 : 0); });
      for (let i = 0; i < NB; i++) { const v = i * step(), on = t > 0 && v <= u; if (!on) { ghosts.hide(i * 2); ghosts.hide(i * 2 + 1); bars.hide(i); continue; } const [gx, gy] = pos(v), Y = gy * K + R * (1 - gy / H); ghosts.at(i * 2, XD, Y, 0, 0.8); ghosts.tint(i * 2, 'yellow'); ghosts.at(i * 2 + 1, X + 0.02 + gx * K, Y, 0, 0.8); ghosts.tint(i * 2 + 1, 'red'); const len = X + 0.02 + gx * K - XD - R * 1.8; if (p.lines && len > 0.05) bars.turn(i, XD + R * 0.9 + len / 2, Y, 0, [len, 1, 1], id); else bars.hide(i); }
      ghosts.done(); bars.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', t < end() ? `${fmt(u, 2)} s after the start (4 times slower)` : `Both land after ${fmt(end(), 2)} s`); s.read('b', `Red ${fmt(p.side, 2)} m/s, yellow 0`); s.read('c', `Both ${fmt(g() * u, 1)} m/s downwards`); s.read('d', p.moon ? 'Weaker pull, slower fall, but still the same for both' : 'The sideways speed does not change the fall');
    },
    chart(ctx, w, h, c) {
      const e = end(), half = w / 2, now = clamp(t, 0, e), line = (f) => { const d = []; for (let i = 0; i <= 30; i++) d.push([(now * i) / 30, f((now * i) / 30)]); return d; };
      const L = plot(ctx, { x: 40, y: 20, w: half - 56, h: h - 46, xmax: e * 1.1, ymax: 2.2, c, series: [{ data: line((u) => pos(u)[1]), color: c.warn, width: 6 }, { data: line((u) => pos(u)[1]), color: c.hot, width: 2 }] }), Rr = plot(ctx, { x: half + 36, y: 20, w: half - 52, h: h - 46, xmax: e * 1.1, ymax: 5 * e, c, series: [{ data: line((u) => 0 * u), color: c.warn, width: 3 }, { data: line((u) => pos(u)[0]), color: c.hot, width: 3 }] });
      label(ctx, 'height (m): the same for both', 44, 12, { color: c.ink, size: 11.5, weight: 600 }); label(ctx, 'way to the side (m)', half + 40, 12, { color: c.ink, size: 11.5, weight: 600 }); ticksY(ctx, L.my, 35, [0, 1, 2], '', c); ticksY(ctx, Rr.my, half + 31, p.moon ? [0, 4, 8] : [0, 1, 2, 3], '', c);
      const T = p.moon ? [0.5, 1, 1.5] : [0.2, 0.4, 0.6]; ticksX(ctx, L.mx, h - 12, T, ' s', c); ticksX(ctx, Rr.mx, h - 12, T, ' s', c); dot(ctx, L.mx(now), L.my(pos(now)[1]), c.hot); dot(ctx, Rr.mx(now), Rr.my(pos(now)[0]), c.hot);
    },
  };
}

// ---------- 3. free throw ----------

const COURT = { d: 4.19, ring: 3.05, R: 0.2286, r: 0.12, board: 0.38, hand: 2.1 }; // metres; the shot starts at x = 0
/** Speed that sends the ball through the ring, 5 cm behind its middle, as good shooters do. */
const aim = (angle) => { const a = angle * RAD, up = COURT.ring - COURT.hand, x = COURT.d + 0.05; return Math.sqrt((G * x * x) / (2 * Math.cos(a) ** 2 * (x * Math.tan(a) - up))); };
/** Moves one ball by dt: flight, ring, board and floor. q = { x, y, z, a, b, c, hit, net }. */
function shoot(q, dt) {
  const was = q.y; q.b -= G * dt; q.x += q.a * dt; q.y += q.b * dt; q.z += q.c * dt; const { d, ring, R, r, board } = COURT, bx = d + board;
  if (q.x + r > bx && q.x < bx + 0.2 && Math.abs(q.z) < 0.9 && q.y > 2.85 && q.y < 4) { q.x = bx - r; if (q.a > 0) { q.a *= -0.7; q.b *= 0.86; } q.hit = 1; }
  const dx = q.x - d, l = Math.hypot(dx, q.z) || 1e-6, px = d + (dx / l) * R, pz = (q.z / l) * R, nx = q.x - px, ny = q.y - ring, nz = q.z - pz, n = Math.hypot(nx, ny, nz);
  if (n < r + 0.008) { const v = (q.a * nx + q.b * ny + q.c * nz) / n; if (v < 0) { const k = 1.55 * v / n; q.a -= k * nx; q.b -= k * ny; q.c -= k * nz; } const f = (r + 0.008 - n) / n; q.x += nx * f; q.y += ny * f; q.z += nz * f; q.hit = 1; }
  if (was >= ring && q.y < ring && l < R) q.net = 1;
  if (q.net === 1 && q.y < ring - 0.02) { const k = Math.exp(-dt * 9); q.a *= k; q.c *= k; if (q.b < -2.6) q.b += (-2.6 - q.b) * Math.min(1, dt * 14); if (q.y < ring - 0.5) q.net = 2; }
  if (q.y < r) { q.y = r; q.b = Math.abs(q.b) > 0.5 ? Math.abs(q.b) * 0.72 : 0; q.a *= 0.86; q.c *= 0.86; q.down = 1; }
  return q;
}

function hoop(s) {
  const { p, THREE } = s, root = s.add(s.group()), K = 1.25, X0 = -2.62, rand = s.rng(21), N = 40, { d, ring, R, r } = COURT, X = (m) => X0 + m * K;
  root.add(s.box(9.4, 0.34, 5.4, 'planks', { at: [0.1, -0.17, 0], r: 0.02 }));
  const paintIt = (w, dd, x, z, name = 'white') => root.add(s.box(w, 0.006, dd, name, { at: [x, 0.004, z], r: 0, cast: false }));
  const base = X(d + 1.575); paintIt(base - X(0), 3.6 * 1.12, (base + X(0)) / 2, 0, 'teal'); paintIt(0.06, 3.6 * 1.12, X(0.02), 0); for (const z of [-1, 1]) paintIt(base - X(0), 0.06, (base + X(0)) / 2, z * 1.8 * 1.12); root.add(s.tube(Array.from({ length: 31 }, (_, i) => { const a = Math.PI / 2 + (i / 30) * Math.PI; return [X(0) + Math.cos(a) * 1.8 * K, 0.004, Math.sin(a) * 1.8 * K]; }), 0.028, 'white', { cast: false }));
  // Post, board, ring and net at their true size.
  const Y = ring * K, xb = X(d + COURT.board); root.add(s.box(0.9, 0.3, 0.9, 'iron', { at: [X(d + 1.75), 0.15, 0], r: 0.05 }), s.tube([[X(d + 1.75), 0.2, 0], [X(d + 1.7), 2.2, 0], [X(d + 1.35), 3.7, 0], [X(d + 0.62), Y + 0.35, 0], [xb + 0.09, Y + 0.38, 0]], 0.085, 'grey', { metal: 0.4, rough: 0.4 }), s.box(0.05, 1.05 * K, 1.8 * K, 'white', { at: [xb + 0.026, Y + 0.375 * K, 0], opacity: 0.88, rough: 0.2 }));
  for (const [w, h, y] of [[0.59, 0.45, ring + 0.24], [1.8, 1.05, ring + 0.375]]) for (const q of [-1, 1]) root.add(s.box(0.012, 0.05 * K, w * K, w > 1 ? 'black' : 'red', { at: [xb - 0.006, (y + (q * (h - 0.05)) / 2) * K, 0], r: 0, cast: false }), s.box(0.012, h * K, 0.05 * K, w > 1 ? 'black' : 'red', { at: [xb - 0.006, y * K, (q * (w - 0.05) * K) / 2], r: 0, cast: false }));
  root.add(s.ring(R * K + 0.012, 0.014, 'orange', { rot: [Math.PI / 2, 0, 0], at: [X(d), Y, 0] }), s.box(0.2, 0.03, 0.12, 'orange', { at: [X(d + R + 0.075), Y - 0.01, 0] }));
  const cord = s.many(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), 96, 'white', { cast: false }); root.add(cord.mesh); const va = new THREE.Vector3(), vb = new THREE.Vector3(), q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), knots = [[1, 0], [0.86, 0.12], [0.72, 0.23], [0.62, 0.33], [0.58, 0.42]];
  const weave = (bulge) => { let i = 0; for (let j = 0; j < 4; j++) for (let k = 0; k < 12; k++) for (const e of [-0.5, 0.5]) { const pt = (o, row, a) => { const u = knots[row], w = a * (Math.PI / 6), f = u[0] + bulge * Math.sin((row / 4) * Math.PI) * 0.3; return o.set(X(d) + Math.cos(w) * R * K * f, Y - u[1] * K * (1 + bulge * 0.1), Math.sin(w) * R * K * f); }; pt(va, j, k + (j % 2) * 0.5); pt(vb, j + 1, k + (j % 2) * 0.5 + e); const l = va.distanceTo(vb); q4.setFromUnitVectors(UP, vb.clone().sub(va).divideScalar(l)); cord.turn(i++, (va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2, [1, l, 1], q4); } cord.done(); };
  const you = person(s, { h: 1.95 * K, shirt: 'red', trousers: 'red', hair: 'black', shoes: 'white' }); you.position.set(X(-0.33), 0, -0.08); you.rotation.y = Math.PI / 2; root.add(you);
  // A leather ball with black seams, and plain ones for the forty throws.
  const skinOf = s.paint(512, 256, (ctx) => { ctx.fillStyle = '#d0702c'; ctx.fillRect(0, 0, 512, 256); ctx.strokeStyle = '#2b211b'; ctx.lineWidth = 5; for (const x of [0, 256, 512]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(512, 128); ctx.stroke(); for (const x of [128, 384]) { ctx.beginPath(); ctx.ellipse(x, 128, 74, 88, 0, 0, 7); ctx.stroke(); } });
  const globe = new THREE.SphereGeometry(r * K, 40, 24), ball = s.textured(globe, skinOf, { rough: 0.75 }); root.add(ball); const crowd = s.many('ball', N, '#d0702c', { r: r * K }); root.add(crowd.mesh);
  const trail = s.many('ball', 60, 'accent', { r: 0.038, cast: false }); root.add(trail.mesh);
  // What the flying ball "sees": the ring looks like an oval, squashed by the flat angle of its path.
  const win = s.group(); root.add(win); const oval = s.ring(R * K, 0.016, 'good', { cast: false }), disc = s.ring(r * K, 0.012, 'orange', { cast: false }), pane = s.disc(R * K, 'good', { opacity: 0.16, rot: [0, 0, 0], side: 'double' }); win.add(oval, disc, pane); s.label('', win, {}).show(false);
  const gap = s.label('', () => root.visible && [win.position.x - 0.35, win.position.y + 0.62, 0], { side: 'left', tone: 'good' });
  const count = s.label('', () => root.visible && [xb, Y + 1.25, 0], { side: 'top', tone: 'warn' }).show(false);
  let one = null, flying = [], score = [0], queue = 0, next = 0, t = 0, wait = 0, clock = 0, chance = [], todo = 36, tally = [], bulge = 0;
  const throwOne = (angle, f) => { const a = (angle + rand.gauss() * f) * RAD, v = aim(angle) * (1 + rand.gauss() * f * 0.01), w = rand.gauss() * f * 0.6 * RAD; return { x: 0, y: COURT.hand, z: 0, a: v * Math.cos(a) * Math.cos(w), b: v * Math.sin(a), c: v * Math.cos(a) * Math.sin(w), hit: 0, net: 0, down: 0, t: 0 }; };
  const entry = (angle) => { const v = aim(angle), a = v * Math.cos(angle * RAD), b = Math.sqrt(Math.max(0, (v * Math.sin(angle * RAD)) ** 2 - 2 * G * (ring - COURT.hand))); return Math.atan2(b, a); };
  s.anchor('ring', () => root.visible && [X(d - R), Y, 0.1]); s.anchor('shooter', () => root.visible && [X(-0.2), 1.75 * K, 0.12]); s.anchor('window', () => root.visible && [win.position.x, win.position.y, R * K * 0.8]);
  weave(0);
  return {
    root,
    learn() { chance = []; todo = 36; tally = []; }, clear() { flying = []; score = [0]; tally = []; },
    start() { one = throwOne(p.arc, 0); t = -0.5; wait = 0; clock = 1; flying = []; queue = 0; score = [0]; },
    turn() { if (queue) this.many(); else this.start(); }, go() { this.start(); one = throwOne(p.arc, p.shaky); }, many() { this.start(); one = null; queue = N; next = 0; score = [0]; },
    update(dt) {
      t += dt; const step = (q) => { const n = Math.max(1, Math.ceil(dt / 0.004)); for (let i = 0; i < n; i++) shoot(q, dt / n); q.t += dt; };
      if (one && t > 0) { step(one); if (one.t > 3.4) { one = throwOne(p.arc, 0); t = -0.6; } }
      if (queue && (next -= dt) < 0) { next = 0.13; queue--; flying.push(throwOne(p.arc, p.shaky)); }
      let busy = 0; flying.forEach((q, i) => { if (q.t < 4.2) { const net = q.net; step(q); busy++; if (!net && q.net) score[0]++; if (q.net === 1) bulge = 1; } const e = clamp((4.2 - q.t) * 3, 0, 1); if (e > 0 && q.x < 5.6) crowd.at(i, X(q.x), q.y * K, q.z * K, e); else crowd.hide(i); }); crowd.show(flying.length); crowd.done();
      const through = flying.filter((q) => q.net || q.down).length; if (through > 5) tally = [...tally.filter((q) => q[0] !== p.arc), [p.arc, (score[0] / through) * 100]]; count.set(`${score[0]} of ${through} went in`).show(through > 0); if (!queue && !busy && flying.length && (wait += dt) > 5) this.start();
      const b = one || { x: 0, y: COURT.hand, z: 0, t: 0, net: 0 }; ball.visible = Boolean(one); ball.position.set(X(b.x), b.y * K, b.z * K); ball.rotation.z = b.down ? ball.rotation.z - b.a * dt / r : b.t * 18; if (b.net === 1) bulge = 1; bulge = Math.max(0, bulge - dt * 4); weave(bulge);
      const angle = p.arc * RAD, v = aim(p.arc); for (let i = 0; i < 60; i++) { const u = i * 0.033, x = v * Math.cos(angle) * u, y = COURT.hand + v * Math.sin(angle) * u - (G * u * u) / 2; if (x < d - 0.02) trail.at(i, X(x), y * K, 0); else trail.hide(i); } trail.done();
      const e = entry(p.arc), away = 0.62; win.position.set(X(d) - Math.cos(e) * away, Y + Math.sin(e) * away, 0); win.rotation.set(0, Math.PI / 2, 0); win.rotation.order = 'ZYX'; win.rotation.z = -e; oval.scale.y = pane.scale.y = Math.sin(e); const room = (2 * R * Math.sin(e) - 2 * r) * 100; gap.set(room > 0 ? `${fmt(room)} cm to spare` : 'too flat to fit');
      const c = clamp(1 - Math.abs(t < 0 ? t : 0) * 1.6, 0, 1), up = t < 0 && one ? c : 1; you.pose({ body: [0.12 * (1 - up), 0, 0], rArm: [-1.6 - 1.05 * up, 0, 0.05], lArm: [-1.5 - 0.95 * up, 0, -0.12], rFore: [-1.3 + 1.15 * up, 0, 0], lFore: [-1.35 + 0.85 * up, 0, 0], lLeg: [-0.5 * (1 - up), 0, -0.05], rLeg: [-0.5 * (1 - up), 0, 0.05], lShin: [0.9 * (1 - up), 0, 0], rShin: [0.9 * (1 - up), 0, 0], head: [-0.25, 0, 0] });
      if (todo <= 70) { let n = 0; const M = s.low ? 80 : 160; for (let i = 0; i < M; i++) { const q = throwOne(todo, p.shaky); for (let k = 0; k < 420 && !q.net && !(q.y < 2.2 && q.b < 0); k++) shoot(q, 0.006); if (q.net) n++; } chance.push([todo, (n / M) * 100]); todo += 2; }
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', flying.length ? `${score[0]} of ${flying.length} went in` : one?.net ? (one.hit ? 'In, but only after touching the ring' : 'In') : 'One perfect shot at a time'); s.read('b', `Leaves the hand at ${fmt(v, 1)} m/s`); s.read('c', `Comes down at ${fmt(e / RAD)}°`); s.read('d', room < 0 ? 'Too flat: the ball does not fit through without touching' : `The ring looks ${fmt(200 * R * Math.sin(e))} cm wide, the ball needs 24`);
    },
    chart(ctx, w, h, c) {
      const smooth = chance.map((q, i) => { const n = chance.slice(Math.max(0, i - 1), i + 2); return [q[0], n.reduce((a, b) => a + b[1], 0) / n.length]; }), { mx, my } = plot(ctx, { x: 52, y: 20, w: w - 70, h: h - 46, xmin: 36, xmax: 70, ymax: 100, c, series: [{ data: smooth, color: c.accent, width: 3 }] });
      label(ctx, 'throws that go in (%), for every angle', 56, 12, { color: c.ink, size: 11.5, weight: 600 }); ticksX(ctx, mx, h - 12, [40, 45, 50, 55, 60, 65, 70], '°', c); ticksY(ctx, my, 47, [0, 50, 100], '', c); for (const q of tally) dot(ctx, mx(q[0]), my(q[1]), c.warn, 5);
      ctx.strokeStyle = c.hot; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.arc), my(0)); ctx.lineTo(mx(p.arc), my(100)); ctx.stroke(); ctx.setLineDash([]);
    },
  };
}
