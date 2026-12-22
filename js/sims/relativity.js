// Light keeps its speed, clocks do not. Three scenes: a light clock on Earth and one in a passing spaceship, the clocks of
// the navigation satellites and the map in your phone, and a race between a flash of light and an electron.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { globe, person, starfield, latLon } from '../sim/props.js';

const gammaOf = (v) => 1 / Math.sqrt(1 - v * v);
const sign = (x, d = 1) => `${x < 0 ? '−' : '+'}${fmt(Math.abs(x), d)}`;
// Clock shifts of a satellite in a round orbit, in microseconds per day (G·mass of the Earth / c² = 4.435 mm).
const RE = 6371, MU = 4.435e-6, DAY = 86400e6;
const shifts = (h) => { const r = RE + h, speed = -(MU / (2 * r)) * DAY, gravity = (MU / RE - MU / r) * DAY; return { speed, gravity, both: speed + gravity }; };
// Speed of an electron after a push by U million volts, as a part of the speed of light.
const real = (U) => { const g = 1 + U / 0.511; return Math.sqrt(1 - 1 / (g * g)); }, old = (U) => Math.sqrt((2 * U) / 0.511);

export default {
  id: 'relativity',
  label: 'Two light clocks, one on Earth and one in a passing spaceship; the light on the ship takes a longer, slanted way and ticks more slowly',
  mood: 'night',
  views: {
    home: { from: [1.4, 3.1, 10.6], at: [0, 2.05, 0] },
    clock: { from: [1.4, 3.1, 10.6], at: [0, 2.05, 0] },
    gps: { from: [0.7, 3.8, 11.9], at: [0.2, 1.75, 0] },
    map: { from: [3.4, 3.9, 5.9], at: [3.4, 1.25, 0] },
    race: { from: [1.6, 5, 11], at: [0.05, 0.6, 0] },
    finish: { from: [7.6, 2.6, 4.4], at: [3.3, 0.7, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'clock', options: [{ value: 'clock', label: 'Two light clocks' }, { value: 'gps', label: 'Satellite clocks' }, { value: 'race', label: 'Race against light' }] },
    v: { label: 'Speed of the ship', min: 0, max: 99, step: 1, value: 87, unit: '% of light', when: (p) => p.mode === 'clock' },
    eyes: { label: 'Seen from', value: 'earth', options: [{ value: 'earth', label: 'Earth' }, { value: 'ship', label: 'the ship' }], when: (p) => p.mode === 'clock' },
    trace: { label: 'Draw the way of the light', value: true, when: (p) => p.mode === 'clock' },
    height: { label: 'Height of the satellites', min: 400, max: 24000, step: 100, value: 20200, unit: 'km', when: (p) => p.mode === 'gps' },
    cause: { label: 'Which effect?', value: 'both', options: [{ value: 'both', label: 'Both' }, { value: 'speed', label: 'Speed only' }, { value: 'gravity', label: 'Gravity only' }], when: (p) => p.mode === 'gps' },
    fix: { label: 'Correct the clocks', value: false, when: (p) => p.mode === 'gps' },
    volts: { label: 'Push on the electron', min: 0.1, max: 15, step: 0.1, value: 1, unit: 'million volts', digits: 1, when: (p) => p.mode === 'race' },
    rule: { label: 'Show what the old rule says', value: false, when: (p) => p.mode === 'race' },
  },
  actions: { again: 'Start again' },
  readouts: { a: 'Now', b: 'Compare', c: 'Difference', d: 'In short' },
  notes: {
    ship: { title: 'Clock on the ship', text: 'Light bounces between two mirrors. While it flies, the mirrors move on, so its way is longer.' },
    home: { title: 'Clock on Earth', text: 'The same clock at rest. Each bounce is one tick.' },
    sat: { title: 'Satellite', text: 'Each one carries atomic clocks and keeps sending out the time. Orbits are drawn to scale.' },
    pin: { title: 'Where the phone thinks it is', text: 'The map is 100 km wide. The pin drifts if nobody corrects the clocks.' },
    light: { title: 'Flash of light', text: 'It needs 28 billionths of a second for these 8.4 metres. No electron has ever been faster.' },
    electron: { title: 'Electron', text: 'A very light particle. That makes it easy to bring close to the speed of light.' },
  },
  anchors: ['way', 'person', 'phone', 'orbit', 'finish', 'oldrule', 'gun', 'earthclock'],
  chart: { height: 130, label: 'Chart for the scene: ticks of the two clocks, clock shift by height, or speed by push' },

  build(s) {
    const { p } = s;
    s.scene.add(starfield(s, { n: s.low ? 300 : 700, r: 55, size: 0.11 }));
    const scenes = { clock: clocks(s), gps: satellites(s), race: race(s) };
    const show = (v) => { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); };
    return {
      on: { mode: show, v() { if (p.mode === 'clock') scenes.clock.start(); }, eyes() { if (p.mode === 'clock') scenes.clock.start(); }, fix() { if (p.mode === 'gps') scenes.gps.start(); }, cause() { if (p.mode === 'gps') scenes.gps.start(); }, volts() { if (p.mode === 'race') scenes.race.start(); } },
      act: { again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. two light clocks ----------

const GAP = 1.3, C = 1.5, T0 = GAP / C, EDGE = 6.4; // light: 1.5 units per second, one bounce at rest: 0.87 s

function clocks(s) {
  const { p } = s, root = s.add(s.group()), YE = 1.25, YS = 3.35;
  const mirrors = (g, y) => { for (const k of [-1, 1]) g.add(s.box(0.8, 0.07, 0.6, 'steel', { r: 0.02, at: [0, y + k * (GAP / 2 + 0.05), 0], metal: 0.6, rough: 0.25 })); for (const x of [-0.34, 0.34]) g.add(s.cyl(0.018, GAP + 0.1, 'steel', { at: [x, y, -0.24] })); };
  const earth = s.group(), ball = globe(s, { r: 2.6 }); ball.position.y = -2.2; ball.rotation.set(0.75, -1.75, 0); earth.add(ball, s.box(1, 0.12, 0.8, 'stone', { at: [0, 0.42, 0] }), s.cyl(0.1, 0.16, 'stone', { at: [0, 0.5, 0] })); mirrors(earth, YE); const watcher = person(s, { h: 1.05, shirt: 'orange' }); watcher.position.set(1.15, 0.12, 0.25); watcher.rotation.y = -0.5; earth.add(watcher);
  const ship = s.group(), hull = s.capsule(0.98, 1.7, 'accent', { rot: [0, 0, Math.PI / 2], at: [0, YS, 0], opacity: 0.2, cast: false, rough: 0.15 }), pilot = person(s, { h: 1.05, shirt: 'teal' }); pilot.position.set(0.92, YS - 0.72, 0); pilot.rotation.y = 0.5; ship.add(hull, s.box(2.3, 0.05, 0.9, 'white', { at: [0, YS - 0.76, 0] }), s.cyl(0.42, 0.45, 'iron', { top: 0.26, rot: [0, 0, -Math.PI / 2], at: [-1.95, YS, 0] }), pilot); for (const k of [-1, 1]) ship.add(s.extrude([[-1.75, 0.55 * k], [-0.9, 0.9 * k], [-1.75, 1.45 * k], [-2.1, 1.45 * k]], 0.07, 'accent', { at: [0, YS, 0] })); mirrors(ship, YS); const jet = s.glow('orange', 1.3, { opacity: 0.7 }); ship.add(jet); jet.position.set(-2.3, YS, 0);
  root.add(earth, ship); const lamp = () => { const g = s.group(s.ball(0.1, 'sun', { glow: 1, cast: false }), s.glow('sun', 0.75, { opacity: 0.8 })); root.add(g); return g; }, L = [lamp(), lamp()], ways = [s.rope(60, 'sun', { r: 0.022, cast: false }), s.rope(60, 'sun', { r: 0.022, cast: false })]; ways.forEach((w) => root.add(w.bodies.mesh, w.joints.mesh));
  const tri = (n) => { const f = n % 2; return f < 1 ? f : 2 - f; }; let n = [0, 0], x = 0, pts = [], clock = 0, xs = [0, 0] ; const Y = [YE, YS]; s.label('Earth', () => root.visible && [xs[0] - 0.75, YE, 0], { side: 'left', plain: true }); s.label('ship', () => root.visible && [xs[1] - 1.1 / (p.eyes === 'earth' ? gammaOf(p.v / 100) : 1), YS + 1.15, 0], { side: 'top', plain: true });
  s.anchor('ship', () => root.visible && [xs[1], YS + GAP / 2 + 0.1, 0.2]); s.anchor('home', () => root.visible && [xs[0], YE + GAP / 2 + 0.1, 0.2]); s.anchor('way', () => { if (!root.visible || pts.length < 2) return false; const k = Math.max(1, pts.length - 2), a = pts[k - 1], b = pts[k]; return [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), 0]; }); s.anchor('person', () => root.visible && [xs[1] + 0.92 / (p.eyes === 'earth' ? gammaOf(p.v / 100) : 1), YS + 0.3, 0.1]); s.anchor('earthclock', () => root.visible && [xs[0] + 0.42, YE, 0.2]);
  return {
    root, start() { n = [0, 0]; x = p.v > 0 ? (p.eyes === 'earth' ? -EDGE + 1.6 : EDGE - 1.6) : 0; if (p.v < 3) x = 0; pts = []; clock = 1; },
    update(dt) {
      const v = p.v / 100, g = gammaOf(v), m = p.eyes === 'earth' ? 1 : 0, dir = m ? 1 : -1, o = 1 - m; if (n[o] > 60) this.start(); x += dir * v * C * dt; if (Math.abs(x) > EDGE && Math.sign(x) === dir) { x = -dir * EDGE; pts = []; } xs[o] = 0; xs[m] = x; const was = Math.floor(n[m]); n[o] += dt / T0; n[m] += dt / T0 / g; earth.position.x = xs[0]; ship.position.x = xs[1]; earth.scale.x = m ? 1 : 1 / g; ship.scale.x = m ? 1 / g : 1; jet.visible = v > 0;
      [0, 1].forEach((i) => { const y = Y[i] + (tri(n[i]) - 0.5) * GAP; L[i].position.set(xs[i], y, 0); }); const now = [x, Y[m] + (tri(n[m]) - 0.5) * GAP, 0]; if (!pts.length) pts.push([...now]); if (Math.floor(n[m]) !== was) pts.push([x, Y[m] + (Math.floor(n[m]) % 2 ? 0.5 : -0.5) * GAP, 0]); if (pts.length > 56) pts.shift(); ways[m].set([...pts, now]); ways[o].set([[0, Y[o] - GAP / 2, 0], [0, Y[o] + GAP / 2, 0]]); ways.forEach((w) => w.show(p.trace));
      if ((clock += dt) < 0.1) return; clock = 0; const e = Math.floor(n[0]), q = Math.floor(n[1]); s.read('a', p.v === 0 ? 'Both clocks at rest' : m ? 'The ship flies past the Earth' : 'The Earth flies past the ship'); s.read('b', `Earth ${e} ticks, ship ${q} ticks`); s.read('c', p.v === 0 ? 'None' : `${m ? 'Ship' : 'Earth'} clock ${fmt(g, 2)} times slower`); s.read('d', p.v === 0 ? 'Same way, same time' : 'Longer way at the same speed of light');
    },
    chart(ctx, w, h, c) {
      const top = Math.max(12, Math.ceil(Math.max(...n) / 4) * 4), X0 = 62, W = w - X0 - 24, u = W / top; [['Earth', n[0], c.accent], ['Ship', n[1], c.warn]].forEach(([name, k, col], i) => { const y = 16 + i * (h - 34) * 0.5, bh = (h - 50) * 0.42; label(ctx, name, X0 - 10, y + bh / 2 + 5, { color: c.ink, size: 13, align: 'right' }); ctx.fillStyle = c.rule; ctx.fillRect(X0, y, W, bh); ctx.fillStyle = col; for (let j = 0; j < Math.floor(k); j++) ctx.fillRect(X0 + j * u + 1, y, u - 2, bh); ctx.globalAlpha = 0.4; ctx.fillRect(X0 + Math.floor(k) * u + 1, y, Math.max(0, (k % 1) * u - 2), bh); ctx.globalAlpha = 1; }); label(ctx, 'ticks counted so far', w - 24, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. navigation satellites ----------

const DAYS = 4, PACE = 4; // one day passes in 4 seconds

function satellites(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 0.72, CX = -2, CY = 1.8, O = new THREE.Vector3(CX, CY, 0), earth = globe(s, { r: R }), home = [46, 8]; earth.position.copy(O); earth.rotation.set(0.35, 1.35, 0); root.add(earth, s.glow('water', R * 3.2, { opacity: 0.25 })); root.children.at(-1).position.copy(O);
  const rings = Array.from({ length: 6 }, (_, i) => { const r = s.ring(1, 0.0035, 'accent', { plain: true, opacity: 0.5, cast: false }); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(55 * TAU / 360) * Math.cos((i * TAU) / 6), Math.cos(55 * TAU / 360), Math.sin(55 * TAU / 360) * Math.sin((i * TAU) / 6))); r.position.copy(O); root.add(r); return r; }), bodies = s.many(new THREE.BoxGeometry(0.1, 0.1, 0.12), 24, 'sun', { cast: false }), wings = s.many(new THREE.BoxGeometry(0.42, 0.012, 0.1), 24, 'accent', { cast: false }); root.add(bodies.mesh, wings.mesh);
  const beams = Array.from({ length: 4 }, () => { const b = s.cyl(0.006, 1, 'sun', { plain: true, opacity: 0.45, cast: false }); root.add(b); return b; }), pulse = s.many('ball', 12, 'sun', { r: 0.045, plain: true, cast: false, seg: 10 }); root.add(pulse.mesh); const spot = s.ball(0.045, 'red', { glow: 0.6, cast: false }); root.add(spot);
  // the map: 100 km wide, 3 units
  const K = 3 / 100, map = s.group(), rand = s.rng(8), paper = s.paint(768, 768, (ctx, w) => { const css = (n) => `#${s.tone(n).getHexString()}`, k = w / 100; ctx.fillStyle = css('grass'); ctx.globalAlpha = 1; ctx.fillRect(0, 0, w, w); ctx.fillStyle = css('leaf'); for (const [x, y, r] of [[14, 20, 13], [82, 74, 15], [70, 12, 9], [22, 84, 11]]) { ctx.beginPath(); ctx.ellipse(x * k, y * k, r * k, r * 0.7 * k, 0.5, 0, 7); ctx.fill(); } ctx.strokeStyle = css('water'); ctx.lineWidth = 3.4 * k; ctx.beginPath(); ctx.moveTo(-5 * k, 62 * k); ctx.bezierCurveTo(30 * k, 50 * k, 36 * k, 88 * k, 62 * k, 70 * k); ctx.bezierCurveTo(80 * k, 58 * k, 84 * k, 40 * k, 105 * k, 44 * k); ctx.stroke(); ctx.strokeStyle = css('white'); ctx.lineWidth = 1.1 * k; for (const l of [[50, 50, 0, 38], [50, 50, 100, 22], [50, 50, 44, 0], [50, 50, 60, 100], [73, 36, 100, 60]]) { ctx.beginPath(); ctx.moveTo(l[0] * k, l[1] * k); ctx.lineTo(l[2] * k, l[3] * k); ctx.stroke(); } });
  map.add(s.box(3.16, 0.1, 3.16, 'wood', { r: 0.03, at: [0, -0.06, 0] })); const sheet = s.textured(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), paper, { rough: 0.95 }); map.add(sheet); for (const [cx, cz, n, r] of [[0, 0, 22, 6], [23, -14, 9, 3.4], [-30, -8, 7, 3], [8, 34, 7, 3], [-6, -36, 6, 3], [38, 8, 6, 3]]) for (let i = 0; i < n; i++) { const a = rand() * TAU, d = r * Math.sqrt(rand()) + (n > 20 ? 1.6 : 0); const h = rand.range(0.05, n > 20 ? 0.2 : 0.1); map.add(s.box(0.055, h, 0.055, rand.pick(['white', 'red', 'orange', 'stone']), { at: [(cx + d * Math.cos(a)) * K, h / 2, (cz + d * Math.sin(a)) * K], cast: false })); }
  const me = person(s, { h: 0.42, shirt: 'orange' }); map.add(me); const pin = s.group(s.cone(0.1, 0.3, 'red', { rot: [Math.PI, 0, 0], at: [0, 0.15, 0] }), s.ball(0.13, 'red', { at: [0, 0.38, 0] }), s.ball(0.055, 'white', { at: [0, 0.4, 0.1] })); map.add(pin); const trail = s.rope(4, 'red', { r: 0.02, cast: false }); map.add(trail.bodies.mesh, trail.joints.mesh); map.position.set(3.45, 1.15, 0); map.rotation.set(0.62, -0.18, 0); root.add(map); const wires = s.rope(3, 'faint', { r: 0.006, cast: false }), wires2 = s.rope(3, 'faint', { r: 0.006, cast: false }); for (const w of [wires, wires2]) root.add(w.bodies.mesh, w.joints.mesh);
  const corner = (x, z) => map.localToWorld(new THREE.Vector3(x, 0, z)), sats = Array.from({ length: 24 }, () => new THREE.Vector3()), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); let day = 0, ang = 0, clock = 0, err = 0, near = [0, 1, 2, 3];
  s.label('you', () => root.visible && !p.fix && Math.abs(err) > 7 && map.localToWorld(new THREE.Vector3(0, 0.45, 0)), { side: 'top', plain: true }); s.anchor('sat', () => root.visible && sats[near[0]].toArray()); s.anchor('pin', () => root.visible && map.localToWorld(new THREE.Vector3(pin.position.x, 0.45, pin.position.z)).toArray()); s.anchor('phone', () => root.visible && spot.position.toArray()); s.anchor('orbit', () => root.visible && sats[near[1]].toArray());
  const place = () => { earth.updateMatrixWorld(); spot.position.copy(earth.localToWorld(latLon(home[0], home[1], R * 1.02))); map.updateMatrixWorld(); wires.set([spot.position.toArray(), corner(-1.55, -1.55).toArray()]); wires2.set([spot.position.toArray(), corner(-1.55, 1.55).toArray()]); };
  return {
    root, start() { day = 0; clock = 1; place(); },
    update(dt, t) {
      day += dt / PACE; if (day > DAYS + 0.9) day = 0; const d = Math.min(day, DAYS), sh = shifts(p.height)[p.cause], r = R * (1 + p.height / RE); ang += dt * 0.16 * Math.min(3, (26571 / (RE + p.height)) ** 1.5); err = p.fix ? 0 : sh * 0.2998 * d; rings.forEach((o) => o.scale.setScalar(r));
      for (let i = 0; i < 24; i++) { const k = i % 6, a = ang + ((i - k) / 24) * TAU + k * 0.9; v3.set(Math.cos(a), Math.sin(a), 0).applyQuaternion(rings[k].quaternion).multiplyScalar(r).add(O); sats[i].copy(v3); const small = Math.min(1, r / 1.6 + 0.2); bodies.at(i, v3.x, v3.y, v3.z, small); q.setFromUnitVectors(UP, v3.sub(O).normalize()); wings.turn(i, sats[i].x, sats[i].y, sats[i].z, small, q); } bodies.done(); wings.done();
      const n = spot.position.clone().sub(O).normalize(); if ((t * 0.5) % 1 < dt * 0.5 || near.some((i) => sats[i].clone().sub(spot.position).normalize().dot(n) < 0.08)) near = sats.map((_, i) => i).sort((a, b) => sats[b].clone().sub(spot.position).normalize().dot(n) - sats[a].clone().sub(spot.position).normalize().dot(n)).slice(0, 4); near.forEach((i, j) => { const a = sats[i], b = spot.position, l = a.distanceTo(b); beams[j].position.copy(a).lerp(b, 0.5); beams[j].scale.set(1, l, 1); beams[j].quaternion.setFromUnitVectors(UP, v3.copy(b).sub(a).normalize()); for (let u = 0; u < 3; u++) { const f = (t * 0.45 + u / 3 + j * 0.13) % 1; v3.copy(a).lerp(b, f); pulse.at(j * 3 + u, v3.x, v3.y, v3.z, 1); } }); pulse.done();
      const ex = clamp(err, -52, 52) * 0.94 * K, ez = clamp(err, -52, 52) * -0.34 * K; pin.position.set(ex, 0.02, ez); trail.set([[0, 0.03, 0], [ex, 0.03, ez]]); trail.show(Math.abs(err) > 1.5); me.position.set(-0.02, 0, 0.12);
      if ((clock += dt) < 0.1) return; clock = 0; const f = shifts(p.height); s.read('a', p.fix ? `Day ${fmt(d, 1)}: the pin stays with you` : `Day ${fmt(d, 1)}: the pin is ${fmt(Math.abs(err))} km off`); s.read('b', `Speed ${sign(f.speed)}, gravity ${sign(f.gravity)} millionths of a second a day`); s.read('c', p.fix ? 'Corrected' : `${sign(sh)} millionths, or ${fmt(Math.abs(sh) * 0.2998, 1)} km a day`); s.read('d', p.fix ? 'Einstein is built in' : Math.abs(sh) < 0.5 ? 'Here the two effects cancel' : sh > 0 ? 'The clocks up there run fast' : 'The clocks up there run slow');
    },
    chart(ctx, w, h, c) {
      const A = [], B = [], D = []; for (let a = 0; a <= 24000; a += 200) { const f = shifts(a); A.push([a / 1000, f.speed]); B.push([a / 1000, f.gravity]); D.push([a / 1000, f.both]); } const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: 0, xmax: 24, ymin: -35, ymax: 55, c, xlabel: 'height (thousand km)', series: [{ data: [[0, 0], [24, 0]], color: c.rule, width: 1 }, { data: A, color: c.cold, width: 2 }, { data: B, color: c.warn, width: 2 }, { data: D, color: c.good, width: 3.5 }] }); for (const v of [-30, 0, 45]) label(ctx, `${sign(v, 0).replace('+0', '0')}`, 52, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'gravity', mx(5), my(shifts(5000).gravity) - 8, { color: c.warn, size: 11, align: 'right' }); label(ctx, 'speed', mx(9), my(shifts(9000).speed) + 14, { color: c.cold, size: 11 }); label(ctx, 'both together', mx(9), my(shifts(9000).both) + 16, { color: c.good, size: 11 }); if (w > 480) label(ctx, 'millionths of a second per day', w - 22, my(-26), { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.height / 1000), my(shifts(p.height)[p.cause]), 6, 0, 7); ctx.fill();
    },
  };
}

// ---------- 3. race ----------

function race(s) {
  const { p } = s, root = s.add(s.group()), X0 = -4.3, X1 = 4.3, LEN = 8.4, U = (X1 - X0) / LEN, TL = 3.4, Z = [-1.1, 0, 1.1], Yp = 0.72; root.add(s.box(10, 0.12, 3.9, 'iron', { r: 0.04, at: [0, -0.06, 0] })); for (let i = 0; i <= 8; i++) root.add(s.box(0.02, 0.012, 3.5, 'faint', { at: [X0 + i * U, 0.01, 0], cast: false })); for (const z of Z) root.add(s.cyl(0.3, X1 - X0, 'accent', { rot: [0, 0, Math.PI / 2], at: [0, Yp, z], opacity: 0.08, open: true, side: 'double', cast: false }));
  for (const [i, z] of Z.entries()) { root.add(s.cyl(0.36, 0.5, 'steel', { rot: [0, 0, Math.PI / 2], at: [X0 - 0.3, Yp, z], metal: 0.5 }), s.box(0.4, Yp - 0.3, 0.3, 'grey', { at: [X0 - 0.3, (Yp - 0.3) / 2, z] })); if (i === 1) for (let j = 0; j < 4; j++) root.add(s.ring(0.38, 0.045, 'orange', { rot: [0, Math.PI / 2, 0], at: [X0 - 0.5 + j * 0.14, Yp, z] })); }
  const ends = Z.map((z) => { const g = s.group(s.box(0.16, 0.86, 0.86, 'steel', { r: 0.03 }), s.box(0.04, 0.62, 0.62, 'white', { at: [-0.09, 0, 0] })); g.position.set(X1 + 0.1, Yp, z); root.add(g, s.box(0.12, 0.3, 0.3, 'grey', { at: [X1 + 0.1, 0.15, z] })); const f = s.glow('white', 1.7, { opacity: 0.9 }); f.position.set(X1 - 0.05, Yp, z); root.add(f); return f; });
  const flash = s.group(s.ball(0.13, 'sun', { glow: 1, cast: false }), s.glow('sun', 1.1, { opacity: 0.9 })), el = s.group(s.ball(0.17, 'accent', { glow: 0.35 }), s.box(0.16, 0.035, 0.02, 'white', { at: [0, 0, 0.17] })), gho = s.ball(0.17, 'white', { opacity: 0.4, cast: false }), run = [flash, el, gho]; root.add(...run); const tails = ['sun', 'accent', 'white'].map((c, i) => { const r = s.rope(3, c, { r: 0.03, cast: false, opacity: i === 2 ? 0.3 : 0.55 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }); let t0 = 0, clock = 0, pos = [0, 0, 0], times = [1, 1, 1];
  s.label('light', () => root.visible && [pos[0] - 0.1, Yp + 0.35, Z[0]], { side: 'top', plain: true }); s.label('electron', () => root.visible && [pos[1], Yp - 0.3, Z[1]], { side: 'bottom', plain: true }); s.label('old rule', () => root.visible && p.rule && [pos[2] - 0.1, Yp - 0.3, Z[2]], { side: 'bottom', plain: true });
  s.anchor('light', () => root.visible && [pos[0], Yp + 0.15, Z[0]]); s.anchor('electron', () => root.visible && [pos[1], Yp + 0.18, Z[1]]); s.anchor('oldrule', () => root.visible && p.rule && [pos[2], Yp + 0.18, Z[2]]); s.anchor('finish', () => root.visible && [X1 + 0.1, Yp + 0.43, Z[1]]); s.anchor('gun', () => root.visible && [X0 - 0.3, Yp + 0.42, Z[1]]);
  return {
    root, start() { t0 = -0.4; clock = 1; },
    update(dt) {
      const b = real(p.volts), o = old(p.volts), sp = [1, b, o]; t0 += dt; times = sp.map((v) => TL / v); if (t0 > Math.max(times[1], times[0]) + 3.2) t0 = -0.4; sp.forEach((v, i) => { const u = clamp((t0 / TL) * v, 0, 1), x = lerp(X0, X1 - 0.05, u); pos[i] = x; run[i].position.set(x, Yp, Z[i]); const on = i < 2 || p.rule; run[i].visible = on && !(i === 0 && u >= 1); tails[i].set([[X0, Yp, Z[i]], [Math.max(X0 + 0.01, x), Yp, Z[i]]]); tails[i].show(on && u > 0.01); const since = t0 - times[i]; ends[i].visible = on && since > 0 && since < 0.6; ends[i].scale.setScalar(ends[i].visible ? 1.7 * (1 - since / 0.75) : 0.01); });
      if ((clock += dt) < 0.1) return; clock = 0; const gap = LEN * (1 - b), tell = gap >= 0.1 ? `${fmt(gap, 1)} metres` : gap >= 0.01 ? `${fmt(gap * 100)} centimetres` : `${fmt(gap * 1000)} millimetres`; s.read('a', t0 < 0 ? 'Ready …' : t0 < TL ? 'Light and electron are on their way' : t0 < times[1] ? 'Light is there, the electron is not' : `Light wins by ${tell}`); s.read('b', `Electron at ${fmt(Math.floor(b * 1e4) / 100, 2)} % of the speed of light`); s.read('c', `The old rule says ${fmt(o * 100)} %`); s.read('d', p.volts < 3 ? 'More push, more speed' : 'More push, hardly any more speed');
    },
    chart(ctx, w, h, c) {
      const A = [], B = []; for (let u = 0; u <= 15; u += u < 1 ? 0.02 : 0.1) { A.push([u, real(u) * 100]); const o = old(u) * 100; if (o <= 210) B.push([u, o]); } const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: 0, xmax: 15, ymax: 215, c, xlabel: 'push (million volts)', series: [{ data: [[0, 100], [15, 100]], color: c.warn, width: 1.5, dash: [5, 4] }, { data: B, color: c.muted, width: 2, dash: [2, 4] }, { data: A, color: c.accent, width: 3 }] }); for (const v of [0, 100, 200]) label(ctx, `${v} %`, 52, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'speed of light', mx(15) - 4, my(100) - 6, { color: c.warn, size: 11, align: 'right' }); label(ctx, 'old rule', mx(1.4), my(190), { color: c.muted, size: 11 }); label(ctx, 'electron', mx(15) - 4, my(100) + 16, { color: c.accent, size: 11, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.volts), my(real(p.volts) * 100), 6, 0, 7); ctx.fill();
    },
  };
}
