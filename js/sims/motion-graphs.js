// A journey as a line. Three scenes: a car that you drive while its two graphs draw themselves, two cars
// that brake for the same ball at different speeds, and two cameras that measure an average speed.
import { fmt, clamp, plot, label } from '../kit.js';
import { car, tree, house } from '../sim/props.js';

const KMH = 3.6;

export default {
  id: 'motion-graphs',
  label: 'A car driving along a model road while its distance and its speed are drawn as graphs below',
  shadow: 8,
  views: {
    home: { from: [1.4, 3.3, 9.4], at: [0.5, 0.95, 0] },
    side: { from: [2.6, 1.9, 7], at: [1.5, 0.8, 0] },
    stop: { from: [-1.4, 6, 12.6], at: [-0.1, 0.75, 0] },
    line: { from: [-7, 2.9, 6.2], at: [-2.7, 0.55, 0] },
    marks: { from: [-1.7, 4.6, 7.6], at: [-0.9, 0.3, 0.2] },
    cameras: { from: [0.8, 4.7, 13.4], at: [0.1, 1.1, 0] },
    first: { from: [-6.6, 2.5, 6.2], at: [-3.9, 0.95, 0] },
    second: { from: [6.4, 2.8, 6.8], at: [3.9, 0.95, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'drive', options: [{ value: 'drive', label: 'Drive and draw', view: 'home' }, { value: 'stop', label: 'Emergency stop', view: 'stop' }, { value: 'cameras', label: 'Two cameras', view: 'cameras' }] },
    auto: { label: 'Drive the same trip again and again', value: true, when: (p) => p.mode === 'drive' },
    pedal: { label: 'Pedals', min: -6, max: 3, step: 0.1, value: 0, unit: 'm/s²', digits: 1, hint: 'brake … accelerate', when: (p) => p.mode === 'drive' },
    slow: { label: 'Speed of the blue car', min: 20, max: 60, step: 5, value: 30, unit: 'km/h', when: (p) => p.mode === 'stop' },
    fast: { label: 'Speed of the red car', min: 20, max: 60, step: 5, value: 60, unit: 'km/h', when: (p) => p.mode === 'stop' },
    react: { label: 'Time to react', min: 0, max: 2, step: 0.1, value: 1, unit: 's', digits: 1, when: (p) => p.mode === 'stop' },
    wet: { label: 'Wet road', value: false, when: (p) => p.mode === 'stop' },
    cruise: { label: 'Speed between the cameras', min: 60, max: 150, step: 5, value: 120, unit: 'km/h', when: (p) => p.mode === 'cameras' },
    trick: { label: 'Slow down at each camera', value: true, when: (p) => p.mode === 'cameras' },
  },
  actions: { go: { label: 'Start again', primary: true }, late: 'Skip to the second camera' },
  readouts: { a: 'Time', b: { drive: 'Speed', stop: 'Speeds', cameras: 'Speed' }, c: { drive: 'Distance', stop: 'To stop', cameras: 'Distance' }, d: 'In short' },
  notes: {
    paint: { title: 'A dot every half second', text: 'Wide gaps mean a fast car, narrow gaps a slow one. The car writes its own graph on the road.' },
    ball: { title: 'The ball', text: 'It rolls onto the road 15 metres ahead. Both drivers see it at the same moment.' },
    gate: { title: 'Second camera', text: 'It reads the number plate and the clock. The first camera did the same, two kilometres earlier.' },
  },
  anchors: ['car', 'speedo', 'post', 'react', 'brake', 'tiles', 'start', 'slowcar', 'fastcar', 'gate1', 'driver', 'pace'],
  chart: { height: 170, label: 'Left: distance against time. Right: speed against time' },

  build(s) {
    const { p } = s;
    const scenes = { drive: drive(s), stop: stop(s), cameras: cameras(s) };
    s.ground(-0.36);
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); },
        auto(v) { if (v) { s.set('pedal', 0); scenes.drive.start(); } },
        pedal(v) { if (v && p.auto) s.set('auto', false); },
        slow: () => scenes.stop.start(), fast: () => scenes.stop.start(), react: () => scenes.stop.start(), wet: () => scenes.stop.start(),
        cruise: () => scenes.cameras.start(), trick: () => scenes.cameras.start(),
      },
      act: { go() { scenes[p.mode].start(); }, late() { s.set('mode', 'cameras'); scenes.cameras.late(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A piece of landscape cut out like a cake: grass, a road along x with edge lines. */
function slab(s, root, w, d, road) {
  root.add(s.box(w, 0.34, d, 'soil', { at: [0, -0.19, 0], r: 0.03 }), s.box(w + 0.02, 0.07, d + 0.02, 'grass', { at: [0, -0.035, 0], r: 0.02 }));
  root.add(s.box(w + 0.03, 0.035, road, '#5d5f64', { at: [0, 0.004, 0], r: 0, tex: 'concrete', texSize: 0.8, rough: 0.95 }));
  for (const z of [-1, 1]) root.add(s.box(w + 0.032, 0.004, 0.045, 'white', { at: [0, 0.0225, z * (road / 2 - 0.12)], r: 0, cast: false }));
}

const ticks = (ctx, m, values, c, unit, axis, at) => { for (const v of values) { if (axis === 'y') label(ctx, `${v}${unit}`, at - 5, m(v) + 4, { color: c.muted, size: 10.5, align: 'right' }); else label(ctx, `${v}${unit}`, m(v), at + 13, { color: c.muted, size: 10.5, align: 'center' }); } };
const dot = (ctx, x, y, colour, r = 4.5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

// ---------- 1. drive ----------

// The car stays in place and the landscape rolls past (1 unit = 2 m). Speed and distance are integrated from the pedals.
function drive(s) {
  const { p } = s, root = s.add(s.group()), U = 0.5, W = 13, AT = 2.6;
  slab(s, root, W, 6.4, 2.5);
  const dashes = s.many(new s.THREE.BoxGeometry(1, 0.004, 0.06), 12, 'white', { cast: false }); root.add(dashes.mesh);
  const dots = s.many(new s.THREE.CylinderGeometry(0.1, 0.1, 0.012, 24), 40, 'yellow', { cast: false }); root.add(dots.mesh);
  const auto = car(s, { l: 2.15, name: 'accent' }); auto.position.set(AT, 0.022, 0.55); root.add(auto);
  // A distance post every ten metres, trees and houses farther away: they all come round again.
  const posts = Array.from({ length: 4 }, () => { const g = s.group(s.cyl(0.035, 0.62, 'white', { at: [0, 0.31, 0] }), s.cyl(0.037, 0.12, 'red', { at: [0, 0.5, 0] })); root.add(g); return { g, tag: s.label('', () => root.visible && g.visible && [g.position.x, 0.7, -1.55], { side: 'top', plain: true }), n: 0 }; });
  const rand = s.rng(4), P = 30, stuff = [];
  const put = (o, x, z) => { o.position.z = z; root.add(o); stuff.push({ o, x, k: o.scale.x }); };
  [[1, 0.9], [4.5, 1.25], [9, 1.05], [13.4, 1.3], [17, 0.85], [22, 1.2], [26.5, 1]].forEach(([x, h], i) => { const o = tree(s, { h: h * 1.45, kind: i % 3 === 1 ? 'pine' : 'round', seed: i + 2 }); o.rotation.y = rand() * 6; put(o, x, -2.15 - (i % 3) * 0.4); });
  [[6.8, 'white', 'brick'], [15.3, 'yellow', 'darkwood'], [24.5, 'stone', 'brick']].forEach(([x, wall, roof]) => put(house(s, { w: 1.5, h: 0.95, d: 1.1, wall, roof }), x, -2.35));
  const vel = s.arrow('good', { r: 0.055 }), acc = s.arrow('orange', { r: 0.055 }); root.add(vel, acc);
  s.label('speed', () => root.visible && vel.visible && [vel.tip.x, vel.tip.y, vel.tip.z], { side: 'right', tone: 'good' });
  const aTag = s.label('gains speed', () => root.visible && acc.visible && acc.tip, { side: 'top', tone: 'warn' });
  // The trip: [seconds, acceleration].
  const TRIP = [[4, 2.5], [5, 0], [2, -5], [3, 0], [2, 2.5], [6, 0], [1, -5], [2.5, 0]], LONG = TRIP.reduce((n, q) => n + q[0], 0);
  const legAt = (time) => { let u = time; for (const [d, a] of TRIP) { if (u < d) return a; u -= d; } return 0; };
  let x = 0, v = 0, a = 0, time = 0, hist = [], drops = [], next = 0, clock = 0;
  s.anchor('car', () => root.visible && [AT - 0.2, 0.9, 0.7]); s.anchor('speedo', () => root.visible && [AT + 1.1 + v * 0.05, 0.42, 0.75]);
  s.anchor('paint', () => { if (!root.visible) return false; const q = drops.findLast((d) => (x - d) * U > 1.7 && (x - d) * U < 7); return q === undefined ? [AT - 2.2, 0.03, 0.55] : [AT - (x - q) * U, 0.03, 0.55]; });
  s.anchor('post', () => root.visible && [posts.reduce((b, q) => (q.g.visible && Math.abs(q.g.position.x) < Math.abs(b) ? q.g.position.x : b), 9), 0.4, -1.5]);
  return {
    root,
    start() { x = 0; v = 0; a = 0; time = 0; hist = [[0, 0, 0]]; drops = [0]; next = 0.5; clock = 1; },
    update(dt) {
      const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
      for (let i = 0; i < n; i++) {
        time += h;
        if (p.auto) { if (time > LONG) { this.start(); break; } a = legAt(time); } else a = p.pedal;
        const was = v; v = clamp(v + a * h, 0, 25); if ((v === 0 && a < 0) || (v === 25 && a > 0)) a = 0;
        x += ((v + was) / 2) * h;
        if (time >= next) { if (v > 0.05 || !drops.length) drops.push(x); next += 0.5; if (drops.length > 40) drops.shift(); }
      }
      auto.roll?.(((v * dt) * U)); if (auto.body) auto.body.rotation.z += (a * 0.006 - auto.body.rotation.z) * Math.min(1, dt * 6);
      const shift = x * U, edge = W / 2, fade = (px) => clamp((edge - Math.abs(px)) * 2.5, 0.001, 1);
      for (let i = 0; i < 12; i++) { const px = ((((i * 1.2 - shift) % 14.4) + 14.4) % 14.4) - 7.2, l = Math.min(0.6, 2 * (edge - Math.abs(px))); if (l > 0.02) dashes.turn(i, px, 0.0235, 0, [l, 1, 1], ID(s)); else dashes.hide(i); } dashes.done();
      for (let i = 0; i < 40; i++) { const px = i < drops.length ? AT - (x - drops[i]) * U : -99; if (px > -edge + 0.12) dots.at(i, px, 0.03, 0.55); else dots.hide(i); } dots.done();
      stuff.forEach((q) => { const px = ((((q.x - shift) % P) + P) % P) - P / 2; q.o.visible = Math.abs(px) < edge - 0.35; q.o.position.x = px; q.o.scale.setScalar(q.k * clamp((edge - 0.35 - Math.abs(px)) * 1.6, 0.001, 1)); });
      const first = Math.ceil((x - (AT + edge) / U) / 10);
      posts.forEach((q, i) => { const m = (first + i) * 10, px = AT + (m - x) * U; q.g.position.set(px, 0.02, -1.5); q.g.visible = Math.abs(px) < edge - 0.1 && m >= 0; q.g.scale.setScalar(fade(px)); if (q.n !== m) { q.n = m; q.tag.set(`${m} m`); } });
      vel.set([AT + 1.12, 0.4, 0.75], [AT + 1.12 + v * 0.16, 0.4, 0.75]);
      acc.set([AT, 1.12, 0.55], [AT + a * 0.42, 1.12, 0.55]); aTag.set(a > 0 ? 'gains speed' : 'loses speed');
      if ((clock += dt) < 0.1) return; clock = 0;
      hist.push([time, x, v]); if (hist.length > 700) hist.shift();
      s.read('a', `${fmt(time, 1)} s`); s.read('b', `${fmt(v, 1)} m/s = ${fmt(v * KMH)} km/h`); s.read('c', `${fmt(x)} m`);
      s.read('d', v < 0.05 ? 'Standing still: the distance line is flat' : a > 0.05 ? 'Faster and faster: the line bends upwards' : a < -0.05 ? 'Slowing down: the line gets flatter' : 'Steady speed: a straight, sloping line');
    },
    chart(ctx, w, h, c) {
      const wide0 = w > 560, span = 26, x1 = Math.max(span, time), x0 = x1 - span, win = hist.filter((q) => q[0] >= x0), half = w / 2, top = Math.max(120, Math.ceil(x / 40) * 40), low = p.auto ? 0 : Math.max(0, Math.floor((win[0]?.[1] || 0) / 40) * 40);
      const L = plot(ctx, { x: 44, y: 20, w: half - 62, h: h - 46, xmin: x0, xmax: x1, ymin: low, ymax: top, c, series: [{ data: win.map((q) => [q[0], q[1]]), color: c.accent, width: 3 }] });
      const R = plot(ctx, { x: half + 42, y: 20, w: half - 56, h: h - 46, xmin: x0, xmax: x1, ymax: 25, c, series: [] });
      // The area under the speed line is the distance.
      ctx.save(); ctx.fillStyle = c.good; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(R.mx(win[0]?.[0] ?? x0), R.my(0)); for (const q of win) ctx.lineTo(R.mx(q[0]), R.my(q[2])); ctx.lineTo(R.mx(time), R.my(0)); ctx.fill(); ctx.restore();
      ctx.strokeStyle = c.good; ctx.lineWidth = 3; ctx.beginPath(); win.forEach((q, i) => (i ? ctx.lineTo(R.mx(q[0]), R.my(q[2])) : ctx.moveTo(R.mx(q[0]), R.my(q[2])))); ctx.stroke();
      // The slope of the distance line is the speed.
      const d = 2.6; ctx.save(); ctx.beginPath(); ctx.rect(44, 14, half - 62, h - 40); ctx.clip(); ctx.strokeStyle = c.good; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(L.mx(time - d), L.my(x - v * d)); ctx.lineTo(L.mx(time + d), L.my(x + v * d)); ctx.stroke(); ctx.restore();
      dot(ctx, L.mx(time), L.my(x), c.accent); dot(ctx, R.mx(time), R.my(v), c.good);
      ticks(ctx, L.my, [low, (low + top) / 2, top], c, '', 'y', 44); ticks(ctx, R.my, [0, 12.5, 25], c, '', 'y', half + 42);
      const T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (Math.ceil(x0 / 5) + i) * 5).filter((q) => q <= x1 && (wide0 || q % 10 === 0)); ticks(ctx, L.mx, T, c, ' s', 'x', h - 26); ticks(ctx, R.mx, T, c, ' s', 'x', h - 26);
      label(ctx, wide0 ? 'distance (m): how steep it is = speed' : 'distance (m)', 48, 12, { color: c.ink, size: 11.5, weight: 600 }); label(ctx, wide0 ? 'speed (m/s): area below = distance' : 'speed (m/s)', half + 46, 12, { color: c.ink, size: 11.5, weight: 600 });
    },
  };
}

const ids = new WeakMap();
/** One shared "no rotation" per scene. */
const ID = (s) => { if (!ids.has(s)) ids.set(s, new s.THREE.Quaternion()); return ids.get(s); };

// ---------- 2. emergency stop ----------

// 1 unit = 4 m, cars and distances to the same scale. Both drivers see the ball at the moment they cross the white
// line, react, and brake equally hard: 7 m/s² on a dry road, 4.5 m/s² on a wet one.
function stop(s) {
  const { p } = s, root = s.add(s.group()), U = 0.25, W = 15.4, X0 = -5.1, BALL = 15, CAR = 4.4, hue = ['accent', 'red'];
  slab(s, root, W, 5.2, 3);
  for (let i = 0; i < 13; i++) root.add(s.box(0.55, 0.004, 0.045, 'white', { at: [-7.1 + i * 1.18, 0.023, 0], r: 0, cast: false }));
  root.add(s.box(0.07, 0.005, 2.7, 'white', { at: [X0, 0.024, 0], r: 0, cast: false }));
  for (const [x, z, h, kind] of [[-6.4, -2.1, 1.5, 'round'], [-2.6, -2.15, 1.2, 'pine'], [3.4, -2.1, 1.55, 'round'], [6.7, -2.05, 1.25, 'pine'], [6, 2.2, 0.9, 'round']]) { const o = tree(s, { h, kind, seed: Math.round(h * 9) }); o.position.set(x, 0, z); root.add(o); }
  const home = house(s, { w: 1.5, h: 0.95, d: 0.9 }); home.position.set(0.6, 0, -2.1); root.add(home);
  const cars = [0, 1].map((i) => { const g = car(s, { l: CAR * U, name: hue[i] }); g.position.z = i ? -0.72 : 0.72; root.add(g); return g; });
  // Tape on the road: blue while the driver reacts, red while the brakes work. White lines cut the red tape into pieces of equal length.
  const strip = (name, z) => { const m = s.box(1, 0.008, 0.34, name, { r: 0, cast: false, rough: 0.9 }); m.position.set(0, 0.026, z); root.add(m); return m; };
  const think = cars.map((g, i) => strip('blue', i ? -0.72 : 0.72)), brake = cars.map((g, i) => strip('orange', i ? -0.72 : 0.72));
  const cuts = s.many(new s.THREE.BoxGeometry(0.05, 0.012, 0.4), 12, 'white', { cast: false }); root.add(cuts.mesh);
  const toy = s.group(), skinned = s.textured(new s.THREE.SphereGeometry(0.17, 32, 20), s.paint(128, 64, (ctx) => { ['#d7402f', '#fbfaf6', '#2f6fb3', '#fbfaf6', '#ecc23f', '#fbfaf6'].forEach((q, i) => { ctx.fillStyle = q; ctx.fillRect(i * 21.4, 0, 22, 64); }); }), { rough: 0.4 }); toy.add(skinned); root.add(toy);
  const tags = cars.map((g, i) => [s.label('', () => root.visible && think[i].visible && think[i], { side: i ? 'top' : 'bottom', tone: 'physics' }), s.label('', () => root.visible && brake[i].visible && brake[i], { side: i ? 'top' : 'bottom', tone: 'warn' })]);
  const names = cars.map((g) => s.label('', () => root.visible && [g.position.x + 0.62, 0.24, g.position.z], { side: 'right', plain: true }));
  const V = (i) => (i ? p.fast : p.slow) / KMH, B = () => (p.wet ? 4.5 : 7), dR = (i) => V(i) * p.react, dB = (i) => V(i) ** 2 / (2 * B());
  /** Distance and speed at a time counted from the white line. */
  const at = (i, t) => { const v = V(i); if (t < p.react) return [v * t, v]; const q = Math.min(t - p.react, v / B()); return [v * p.react + v * q - (B() * q * q) / 2, v - B() * q]; };
  const wetness = s.box(W, 0.004, 2.75, 'deep', { at: [0, 0.0235, 0], r: 0, opacity: 0.35, rough: 0.05, cast: false }); root.add(wetness);
  let time = -1, last = [0, 0], hit = 0, bx = 0, bz = 0, bv = [0, 0], clock = 0;
  const front = (i) => X0 + at(i, time)[0] * U;
  s.anchor('ball', () => root.visible && toy); s.anchor('start', () => root.visible && [X0, 0.03, 1.25]);
  s.anchor('slowcar', () => root.visible && [cars[0].position.x, 0.42, 0.9]); s.anchor('fastcar', () => root.visible && [cars[1].position.x, 0.42, -0.5]);
  s.anchor('react', () => root.visible && [X0 + Math.max(0.05, Math.min(time * V(1), dR(1))) * U * 0.6, 0.04, -0.62]);
  s.anchor('brake', () => root.visible && [X0 + (dR(1) + dB(1) * 0.3) * U, 0.04, -0.62]); s.anchor('tiles', () => root.visible && [X0 + (dR(0) + dB(0) / 2) * U, 0.04, 0.85]);
  return {
    root,
    start() { time = -0.55; last = [at(0, time)[0], at(1, time)[0]]; hit = 0; bx = X0 + BALL * U; bz = -2; bv = [0, 1.55]; clock = 1; },
    update(dt) {
      time += dt;
      cars.forEach((g, i) => {
        const [d, v] = at(i, time), t = time - p.react, on = t > 0 && v > 0.01;
        g.roll?.((d - last[i]) * U); last[i] = d;
        g.position.x = X0 + d * U - (CAR * U) / 2; g.position.y = 0.022; if (g.body) g.body.rotation.z += ((on ? -0.035 : 0) - g.body.rotation.z) * Math.min(1, dt * 9);
        const a = clamp(d, 0, dR(i)) * U, b = Math.max(0, d - dR(i)) * U;
        think[i].visible = a > 0.02; think[i].scale.x = Math.max(0.001, a); think[i].position.x = X0 + a / 2;
        brake[i].visible = b > 0.02; brake[i].scale.x = Math.max(0.001, b); brake[i].position.x = X0 + dR(i) * U + b / 2;
        tags[i][0].set(`react ${fmt(a / U)} m`); tags[i][1].set(`brake ${fmt(b / U)} m`); names[i].set(v > 0.05 ? `${fmt(v * KMH)} km/h` : 'stopped');
      });
      let n = 0; const one = dB(0); for (let k = 1; k < 9; k++) { const d = dR(1) + one * k; if (dB(1) > one * k * 0.999 && at(1, time)[0] >= d - 0.05) cuts.at(n++, X0 + d * U, 0.028, -0.72); } if (at(1, time)[0] > dR(1)) cuts.at(n++, X0 + dR(1) * U, 0.028, -0.72); cuts.show(n); cuts.done();
      // The ball rolls in and stays in the middle of the road until a car meets it.
      if (!hit) { bv[1] = bz < 0.02 ? 1.55 : 0; for (const i of [1, 0]) if (front(i) > bx - 0.15 && Math.abs(bz) < 0.95 && at(i, time)[1] > 0.3 && time > 0) { hit = i + 1; bv = [at(i, time)[1] * U * 1.25, i ? 0.55 : -0.5]; } } else { bv[0] *= Math.exp(-dt * 0.8); bv[1] *= Math.exp(-dt * 0.8); }
      bx += (hit ? bv[0] : 0) * dt; bz += bv[1] * dt; toy.position.set(Math.min(bx, 7.4), 0.195 + (hit ? 0.35 * Math.abs(Math.sin(time * 5)) * Math.min(1, bv[0]) : 0), bz); toy.rotation.set(bz / 0.17, 0, -bx / 0.17);
      toy.visible = bx < 7.35; wetness.visible = p.wet;
      if (time > 9) this.start();
      if ((clock += dt) < 0.1) return; clock = 0;
      const total = [0, 1].map((i) => dR(i) + dB(i)), end = at(0, time)[1] < 0.05 && at(1, time)[1] < 0.05;
      s.read('a', time < 0 ? 'Not seen yet' : `${fmt(time, 1)} s after the ball appears`); s.read('b', `Blue ${fmt(at(0, time)[1] * KMH)}, red ${fmt(at(1, time)[1] * KMH)} km/h`); s.read('c', `Blue needs ${fmt(total[0])} m, red ${fmt(total[1])} m`);
      const xb = at(1, (BALL - 0.3) / V(1))[1]; s.read('d', end ? `Braking alone: ${fmt(dB(1) / dB(0), 1)} times as long for the red car` : total[1] > BALL ? `The red car reaches the ball at ${fmt((total[1] > BALL && BALL > dR(1) ? Math.sqrt(Math.max(0, V(1) ** 2 - 2 * B() * (BALL - dR(1)))) : xb) * KMH)} km/h` : 'Both cars stop before the ball');
    },
    chart(ctx, w, h, c) {
      const tm = Math.max(4, p.react + Math.max(V(0), V(1)) / B() + 0.4), { mx, my } = plot(ctx, { x: 60, y: 20, w: w - 84, h: h - 46, xmax: tm, ymax: 70, c, series: [] });
      [[1, c.hot], [0, c.accent]].forEach(([i, col]) => {
        const pts = []; for (let t = 0; t <= Math.min(tm, Math.max(0, time)) + 1e-6; t += 0.02) pts.push([t, at(i, t)[1] * KMH]);
        if (!pts.length) return; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.moveTo(mx(0), my(0)); pts.forEach((q) => ctx.lineTo(mx(q[0]), my(q[1]))); ctx.lineTo(mx(pts.at(-1)[0]), my(0)); ctx.fill(); ctx.restore();
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(mx(q[0]), my(q[1])) : ctx.moveTo(mx(q[0]), my(q[1])))); ctx.stroke(); dot(ctx, mx(pts.at(-1)[0]), my(pts.at(-1)[1]), col);
      });
      ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(p.react), my(0)); ctx.lineTo(mx(p.react), my(70)); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'speed (km/h): coloured area = distance', 64, 12, { color: c.ink, size: 11.5, weight: 600 }); if (p.react > 0.35) label(ctx, 'reacting', mx(p.react) - 6, my(63), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'braking', mx(p.react) + 6, my(63), { color: c.muted, size: 11 });
      ticks(ctx, my, [0, 30, 60], c, '', 'y', 60); ticks(ctx, mx, [1, 2, 3, 4, 5].filter((q) => q <= tm), c, ' s', 'x', h - 26);
    },
  };
}

// ---------- 3. two cameras ----------

// Two kilometres of road on 9.6 units, nine times faster than real; the cars are drawn far too large.
function cameras(s) {
  const { p } = s, root = s.add(s.group()), LEN = 2000, X = 4.8, U = (2 * X) / LEN, LIMIT = 90, FAST = 9, NEAR = 170, SLOW = 70;
  slab(s, root, 14.6, 5.4, 2.6);
  for (let i = 0; i < 12; i++) root.add(s.box(0.6, 0.004, 0.05, 'white', { at: [-6.7 + i * 1.22, 0.023, 0], r: 0, cast: false }));
  for (const [x, z, h, kind] of [[-6.6, -2, 1.5, 'round'], [-2.7, -2.1, 1.4, 'pine'], [-1.8, -1.9, 1.05, 'pine'], [0.4, -2.15, 1.6, 'round'], [2.7, -2, 1.35, 'pine'], [6.5, -2.1, 1.4, 'round'], [-1.2, 2.1, 0.8, 'round'], [1.9, 2.2, 0.7, 'round']]) { const o = tree(s, { h, kind, seed: Math.round(h * 13) }); o.position.set(x, 0, z); root.add(o); }
  const gate = (x) => { // a steel portal with one camera above each lane
    const g = s.group(); g.position.x = x; root.add(g);
    for (const z of [-1.5, 1.5]) g.add(s.box(0.3, 0.12, 0.3, 'concrete', { at: [0, 0.05, z] }), s.box(0.12, 1.75, 0.12, 'steel', { at: [0, 0.95, z] }));
    for (const y of [1.58, 1.82]) g.add(s.box(0.07, 0.07, 3.1, 'steel', { at: [0, y, 0] })); for (let i = 0; i < 9; i++) g.add(s.cyl(0.014, 0.36, 'steel', { at: [0, 1.7, -1.32 + i * 0.33], rot: [i % 2 ? 0.85 : -0.85, 0, 0], seg: 8 }));
    for (const z of [-0.62, 0.62]) { const q = s.group(s.box(0.34, 0.17, 0.2, 'white', { r: 0.03 }), s.box(0.4, 0.025, 0.24, 'white', { at: [0.02, 0.11, 0], r: 0.01 }), s.cyl(0.062, 0.1, 'black', { at: [-0.19, 0, 0], rot: [0, 0, Math.PI / 2] }), s.cyl(0.045, 0.02, 'glass', { at: [-0.245, 0, 0], rot: [0, 0, Math.PI / 2], opacity: 0.8 }), s.cyl(0.02, 0.16, 'steel', { at: [0.05, 0.17, 0] })); q.position.set(-0.12, 1.36, z); q.rotation.z = 0.32; g.add(q); }
    const beams = [-0.62, 0.62].map((z) => { const m = s.mesh(new s.THREE.ConeGeometry(0.42, 1.5, 4, 1, true), 'cold', { opacity: 0.16, side: 'double', cast: false, receive: false }); m.position.set(-0.62, 0.72, z); m.rotation.z = -0.62; g.add(m); return m; });
    return { g, beams };
  };
  const gates = [gate(-X), gate(X)];
  const mine = car(s, { l: 1.35, name: 'red' }), pace = car(s, { l: 1.35, name: 'green' }); mine.position.z = 0.62; pace.position.z = -0.62; root.add(mine, pace);
  const vTag = s.label('', () => root.visible && [mine.position.x, 0.72, 0.62], { side: 'top', tone: 'hot' }), pTag = s.label(`${LIMIT} km/h all the way`, () => root.visible && [pace.position.x, 0.72, -0.62], { side: 'top', tone: 'good' });
  const clocks = [s.label('', () => root.visible && [-X, 1.95, 0], { side: 'top', plain: true }), s.label('', () => root.visible && [X, 1.95, 0], { side: 'top', plain: true })];
  const want = (x) => (p.trick && (Math.abs(x) < NEAR || Math.abs(x - LEN) < NEAR) ? Math.min(SLOW, p.cruise) : p.cruise) / KMH;
  let x = 0, g = 0, v = 0, time = 0, wait = 0, hist = [], done = 0, clock = 0;
  s.anchor('gate1', () => root.visible && [-X - 0.12, 1.36, 0.62]); s.anchor('gate', () => root.visible && [X - 0.12, 1.36, 0.62]);
  s.anchor('driver', () => root.visible && [mine.position.x + 0.1, 0.42, 0.85]); s.anchor('pace', () => root.visible && [pace.position.x, 0.45, -0.4]);
  return {
    root,
    late() { this.start(); while (x < LEN - 420) this.update(0.02); },
    start() { x = -200; g = (x / want(x)) * (LIMIT / KMH); v = want(x); time = x / v; wait = 0; hist = []; done = 0; clock = 1; },
    update(dt) {
      const T = Math.min(dt * FAST, 0.5), n = 6, h = T / n, was = [x, g];
      // The picture stops shortly after the red car has passed the second camera, so the gap can be read.
      if (x < LEN + 40) for (let i = 0; i < n; i++) {
        time += h; const a = clamp((want(x) - v) / 1.2, -3, 1.6); v += a * h; const old = x; x += v * h; g += (LIMIT / KMH) * h; if (old < 0 && x >= 0) { time = x / v; g = time * (LIMIT / KMH); } // both clocks start at the first camera
        if (old < LEN && x >= LEN) done = time - (x - LEN) / v;
        if (x > -5 && !done) hist.push([time, x]);
      }
      if (x >= LEN + 40) wait += dt; if (wait > 8) this.start();
      const px = (m) => clamp(-X + m * U, -6.6, 6.6); mine.position.set(px(x), 0.022, 0.62); pace.position.set(px(g), 0.022, -0.62); mine.roll?.((x - was[0]) * U * 1.5); pace.roll?.((g - was[1]) * U * 1.5);
      gates.forEach((q, i) => { const at = i * LEN; q.beams[1].visible = Math.abs(x - at + 80) < 130; q.beams[0].visible = Math.abs(g - at + 80) < 130; });
      vTag.set(`${fmt(v * KMH)} km/h`); clocks[0].set(x < 0 ? 'camera 1' : 'camera 1: 0 s'); clocks[1].set(done ? `camera 2: ${fmt(done)} s` : 'camera 2');
      if ((clock += dt) < 0.1) return; clock = 0; if (hist.length > 1500) hist = hist.filter((q, i) => i % 2 === 0);
      const mean = done ? (LEN / done) * KMH : 0;
      s.read('a', x < 0 ? 'Not at the first camera yet' : done ? `${fmt(done, 1)} s from camera to camera` : `${fmt(time)} s since the first camera`); s.read('b', `${fmt(v * KMH)} km/h now, limit ${LIMIT}`); s.read('c', '2.0 km between the cameras');
      s.read('d', !done ? 'The average is known at the second camera' : `2,000 m in ${fmt(done, 1)} s = ${fmt(mean)} km/h: ${mean > LIMIT + 0.5 ? 'too fast' : 'fine'}`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 64, y: 20, w: w - 88, h: h - 46, xmax: 125, ymax: 2.5, c, series: [{ data: [[0, 0], [LEN / (LIMIT / KMH), 2]], color: c.good, width: 2.5, dash: [6, 4] }, { data: hist.map((q) => [q[0], Math.max(0, q[1] / 1000)]), color: c.hot, width: 3 }, ...(done ? [{ data: [[0, 0], [done, 2]], color: c.ink, width: 1.5, dash: [3, 4] }] : [])] });
      label(ctx, 'distance (km) against time: steeper = faster', 68, 12, { color: c.ink, size: 11.5, weight: 600 }); label(ctx, `${LIMIT} km/h`, mx(63), my(1.38), { color: c.good, size: 11, weight: 600 });
      if (done) label(ctx, `average ${fmt((LEN / done) * KMH)} km/h`, mx(done) + 4, my(2) - 7, { color: c.hot, size: 11, align: 'right', weight: 600 }); if (hist.length) dot(ctx, mx(hist.at(-1)[0]), my(Math.min(2, hist.at(-1)[1] / 1000)), c.hot);
      ticks(ctx, my, [0, 1, 2], c, '', 'y', 64); ticks(ctx, mx, [0, 30, 60, 90, 120], c, ' s', 'x', h - 26);
    },
  };
}
