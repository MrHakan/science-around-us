// Pushing air aside. Five scenes: an airliner and the air it leaves behind, a wing cut open in smoke (Joukowski flow),
// a sailing boat with its forces, a free kick with spin, and a spinning ball in a wind tunnel.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { person, plane as airliner, cloud, tree, sailboat, water } from '../sim/props.js';

const RAD = Math.PI / 180;
// Lift number of the wing by angle (degrees): a straight rise, then the flow breaks away above 15°.
const liftNumber = (a) => (a <= 15 ? 0.1024 * (a + 2) : Math.max(0.75, 1.7 - 0.24 * (a - 15)));
const WING = { mass: 65000, area: 122, span: 34, rho: 1.2 }, liftOf = (p) => 0.5 * WING.rho * (p.speed / 3.6) ** 2 * WING.area * liftNumber(p.angle);

export default {
  id: 'flight',
  label: 'An airliner in flight; the air it has passed through sinks behind it, and that push downwards keeps the plane up',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [-4.4, 4.1, 9.4], at: [-0.5, 2.1, 0] },
    plane: { from: [-4.4, 4.1, 9.4], at: [-0.5, 2.1, 0] },
    wing: { from: [0.8, 3, 8.2], at: [0.1, 2.2, 0] },
    sail: { from: [0.6, 6.4, 8.6], at: [0, 0.7, -0.2] },
    under: { from: [4.4, -0.75, 4.6], at: [0, 0.35, 0] },
    above: { from: [0.4, 9.2, 2.6], at: [0, 0.5, -0.1] },
    kick: { from: [-9.4, 3.2, 2.9], at: [-1.2, 0.45, -0.1] },
    tunnel: { from: [0.2, 7.4, 6.4], at: [0.3, 1.3, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'plane', options: [{ value: 'plane', label: 'Plane' }, { value: 'wing', label: 'Wing in smoke' }, { value: 'sail', label: 'Sailing boat' }, { value: 'kick', label: 'Free kick' }, { value: 'tunnel', label: 'Spinning ball' }] },
    angle: { label: 'Tilt of the wing', min: 0, max: 20, step: 0.5, value: 7, unit: '°', digits: 1, when: (p) => p.mode === 'plane' || p.mode === 'wing' },
    speed: { label: 'Speed of the plane', min: 200, max: 500, step: 10, value: 350, unit: 'km/h', when: (p) => p.mode === 'plane' || p.mode === 'wing' },
    course: { label: 'Course (0° = into the wind)', min: 0, max: 180, step: 5, value: 45, unit: '°', when: (p) => p.mode === 'sail' },
    keel: { label: 'Keel', value: true, when: (p) => p.mode === 'sail' },
    zig: { label: 'Zigzag against the wind', value: false, when: (p) => p.mode === 'sail' },
    spin: { label: 'Spin (+ left, − right)', min: -10, max: 10, step: 1, value: 8, unit: 'turns/s', when: (p) => p.mode === 'kick' || p.mode === 'tunnel' },
    kick: { label: 'Speed of the ball', min: 18, max: 34, step: 1, value: 26, unit: 'm/s', when: (p) => p.mode === 'kick' },
    aim: { label: 'Aim to the right', min: -15, max: 15, step: 1, value: 10, unit: '°', when: (p) => p.mode === 'kick' },
  },
  actions: { again: 'Start again' },
  readouts: { a: 'Now', b: 'Forces', c: { plane: 'Air', wing: 'Air', sail: 'Speeds', kick: 'Bend', tunnel: 'Air' }, d: 'In short' },
  notes: {
    wash: { title: 'Air on its way down', text: 'The dots hang still until the wing passes. Then they sink. That is the push that carries the plane.' },
    over: { title: 'Above the wing', text: 'Here the air is fastest and its pressure lowest. It overtakes the air below and does not wait for it.' },
    sail: { title: 'The sail', text: 'A wing standing upright. It turns the wind, and the wind pushes back.' },
    path: { title: 'Curved path', text: 'The thin grey line is the same kick without spin.' },
    wake: { title: 'Wake', text: 'The spinning ball throws the swirling air behind it to one side and is pushed to the other.' },
  },
  anchors: ['up', 'down', 'tail', 'under', 'bow', 'keel', 'forward', 'wall', 'goal', 'fast', 'slow', 'ballforce'],
  chart: { height: 130, label: 'Chart for the scene: lift by tilt, speed of the boat by course, path of the ball or push on it' },

  build(s) {
    const { p } = s;
    const scenes = { plane: flying(s), wing: wing(s), sail: sail(s), kick: kick(s), tunnel: tunnel(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, zig() { if (p.mode === 'sail') scenes.sail.start(); } },
      act: { again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const liftChart = (p) => (ctx, w, h, c) => {
  const d = [], W = WING.mass * 9.81; for (let a = 0; a <= 20; a += 0.25) d.push([a, (liftOf({ angle: a, speed: p.speed }) / W) * 100]); const { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 70, h: h - 36, xmin: 0, xmax: 20, ymax: 220, c, xlabel: 'tilt of the wing (degrees)', series: [{ data: [[0, 100], [20, 100]], color: c.hot, width: 1.5, dash: [5, 4] }, { data: d.map(([a, b]) => [a, Math.min(220, b)]), color: c.accent, width: 3 }] }); label(ctx, 'weight', mx(0.2), my(100) - 5, { color: c.hot, size: 11 }); label(ctx, 'lift at this speed', mx(20) - 4, 22, { color: c.accent, size: 11, align: 'right' }); for (const v of [0, 100, 200]) label(ctx, `${v} %`, 46, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.angle), my(Math.min(220, (liftOf(p) / W) * 100)), 6, 0, 7); ctx.fill();
};
const liftWords = (s, p) => { const L = liftOf(p), W = WING.mass * 9.81, n = L / W, v = p.speed / 3.6, flow = WING.rho * (Math.PI / 4) * WING.span ** 2 * v; s.read('a', p.angle > 15 ? 'Stall: the air breaks away from the wing' : n > 1.06 ? 'The plane climbs' : n < 0.94 ? 'The plane sinks' : 'The plane flies level'); s.read('b', `Weight 65 t, lift carries ${fmt(L / 9810)} t`); s.read('c', `${fmt(flow / 1000)} t each second, pushed down at ${fmt((L / flow) * 3.6)} km/h`); s.read('d', p.angle > 15 ? 'Too steep: less lift than at 15°' : n < 0.94 ? 'Too little air pushed down' : 'Air goes down, plane stays up'); return n; };

// ---------- 1. airliner ----------

function flying(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(5), jet = airliner(s, { l: 4.4 }); root.add(jet); const N = s.low ? 700 : 1200, X0 = -7, X1 = 5; root.add(s.ground(-0.6));
  const clouds = Array.from({ length: 5 }, (_, i) => { const c = cloud(s, { size: 1.5 + rand() * 0.8, seed: i * 7 + 2, opacity: 0.9 }); root.add(c); return [c, rand.range(X0, X1), rand.range(0.1, 4.6), rand.range(-6, -3.4)]; }), dots = s.many('ball', N, 'sky', { r: 0.035, cast: false }); root.add(dots.mesh); const Q = Array.from({ length: N }, () => [rand.range(X0, X1), rand.range(-0.4, 4.6), rand.range(-2.3, 2.3), 0]); const still = s.tone('sky'), moved = s.tone('accent');
  const up = s.arrow('good', { r: 0.09 }), down = s.arrow('hot', { r: 0.09 }), wash = [-1.2, 0, 1.2].map((z) => { const a = s.arrow('accent', { r: 0.05 }); root.add(a); return [a, z]; }); root.add(up, down); let y = 2.6, vy = 0, clock = 0, clock0 = 0; const mix = new s.THREE.Color();
  s.anchor('up', () => root.visible && [0, y + 1.25, 0]); s.anchor('down', () => root.visible && [0, y - 0.9, 0.1]); s.anchor('wash', () => root.visible && [-3.1, y - 0.75, 0.9]);
  return {
    root, start() { y = 2.6; vy = 0; clock = 1; },
    update(dt) {
      const n = liftOf(p) / (WING.mass * 9.81), v = (p.speed / 350) * 2.2; vy += (clamp(n - 1, -0.8, 0.8) * 3 - vy * 1.6) * dt; y += (2.6 + clamp(vy * 0.55, -1.1, 1) - y) * Math.min(1, dt * 3); jet.position.set(0, y, 0); jet.spin(clock0 += v * dt * 9); jet.rotation.z = (p.angle - 2) * RAD * 0.9 + (p.angle > 15 ? 0.03 * Math.sin(clock * 60) : 0); const drop = n * 0.62;
      Q.forEach((q, i) => { q[0] -= v * dt; q[1] -= vy * dt; if (q[0] < X0) { q[0] += X1 - X0; q[3] = 0; q[1] = rand.range(-0.4, 4.6); q[2] = rand.range(-2.3, 2.3); } if (q[1] < -0.45) q[1] += 5; if (q[1] > 4.6) q[1] -= 5; const inside = Math.exp(-(((q[1] - y + 0.1) / 0.85) ** 2)) * (Math.abs(q[2]) < 2.05 ? 1 : 0.15); if (q[0] < 0.25 && q[0] > -1.1) q[3] += (inside * drop - q[3]) * Math.min(1, dt * v * 1.6); q[1] -= q[3] * dt * (v / 2.2); const k = Math.min(1, q[3] * 2.2); dots.at(i, q[0], q[1], q[2], 1 + 0.5 * k); dots.tint(i, mix.lerpColors(still, moved, k)); }); dots.done();
      clouds.forEach((c) => { c[1] -= v * 0.35 * dt; c[2] -= vy * 0.35 * dt; if (c[1] < X0 - 2) c[1] = X1 + 2.5; if (c[2] < -0.5) c[2] = 5; if (c[2] > 5) c[2] = -0.5; c[0].position.set(c[1], c[2], c[3]); });
      up.set([0, y + 0.3, 0], [0, y + 0.3 + 1.35 * Math.min(1.7, n), 0]); down.set([0, y - 0.35, 0], [0, y - 0.35 - 1.35, 0]); wash.forEach(([a, z]) => { a.set([-1.35, y - 0.25, z], [-1.6, y - 0.25 - 1.0 * n, z]); a.visible = n > 0.1; });
      if ((clock += dt) < 0.1) return; clock = 0; liftWords(s, p);
    }, chart: liftChart(p),
  };
}

// ---------- smoke in a flat flow ----------

/** Rows of smoke puffs, let out in columns at the left. flow(x, y) → [u, v] with 1 = speed of the free stream. */
function smoke(s, root, { x0, x1, y0, y1, rows, every, flow, place, r = 0.052 }) {
  const cols = Math.ceil((x1 - x0) / every) + 6, N = rows * cols, m = s.many('ball', N, 'sky', { r, cast: false }); root.add(m.mesh); const X = new Float32Array(N).fill(99), Y = new Float32Array(N), low = s.tone('blue'), high = s.tone('orange'), mid = s.tone('grey'), mix = new s.THREE.Color(); let next = 0, left = 0;
  const birth = (x) => { for (let j = 0; j < rows; j++) { X[next * rows + j] = x; Y[next * rows + j] = lerp(y0, y1, (j + 0.5) / rows); } next = (next + 1) % cols; };
  return {
    fill() { X.fill(99); next = 0; left = 0; for (let i = 0; i < ((x1 - x0) / every) * 1.3; i++) { birth(x0); for (let k = 0; k < 6; k++) for (let q = 0; q < N; q++) if (X[q] < 90) { const [u, v] = flow(X[q], Y[q]); X[q] += (u * every) / 6; Y[q] += (v * every) / 6; } } },
    update(dt, U) { left += U * dt; while (left > every) { left -= every; birth(x0); } const h = U * dt, n = Math.max(1, Math.ceil(h / 0.05)); for (let q = 0; q < N; q++) { if (X[q] > x1) { m.hide(q); continue; } let sp = 1; for (let k = 0; k < n; k++) { const [u, v, w] = flow(X[q], Y[q]); X[q] += (u * h) / n; Y[q] += (v * h) / n; sp = w ?? Math.hypot(u, v); } const c = clamp(1 - sp * sp, -1.6, 1); m.at(q, ...place(X[q], Y[q]), 1); m.tint(q, mix.lerpColors(mid, c < 0 ? low : high, Math.min(1, Math.abs(c) * (c < 0 ? 1.1 : 1.8)))); } m.done(); },
  };
}

// ---------- 2. wing in smoke ----------

// Flow round a circle, turned into a wing by z = ζ + 1/ζ (Joukowski). The circulation is the one that lets the air
// leave smoothly at the sharp rear edge. Above 15° it is reduced and the upper side gets a swirling wake.
function wing(s) {
  const { p, THREE } = s, root = s.add(s.group()), CX = -0.1, CY = 0.06, R = Math.hypot(1 - CX, CY), BETA = Math.asin(CY / R), K = 0.85, Y = 2.3; root.add(s.ground(0)); const noise = s.rng(9);
  const outline = Array.from({ length: 90 }, (_, i) => { const a = -BETA + ((i + 0.5) / 90) * TAU, x = CX + R * Math.cos(a), y = CY + R * Math.sin(a), q = x * x + y * y; return [(x + x / q) * K, (y - y / q) * K]; }); const foil = s.extrude(outline, 2.2, 'white', { bevel: 0.01, at: [0, 0, -1.1] }), hold = s.group(foil); hold.position.y = Y; root.add(hold); // The cut shows what is inside a wing: a thin skin, a rib with round holes, and two spars that carry the load.
  const half = (x) => { let hi = 0, lo = 0, a = 9, b = 9; for (const [q, y] of outline) { const d = Math.abs(q - x); if (y > 0.02 * K && d < a) { a = d; hi = y; } if (y <= 0.02 * K && d < b) { b = d; lo = y; } } return [hi, lo]; }, rib = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x * 0.975, y * 0.88)));
  for (const x of [-1.36, -1.02, -0.4, -0.08, 0.24, 0.72]) { const [a, b] = half(x), c = (a + b) / 2, q = Math.min(0.14, (a - b) * 0.27); if (q > 0.02) { const h = new THREE.Path(); h.absellipse(x, c * 0.88, q * 1.05, q, 0, TAU, true); rib.holes.push(h); } }
  hold.add(s.extrude(outline.map(([x, y]) => [x * 0.972, y * 0.87]), 0.01, s.c.dark ? '#11161c' : '#232b34', { at: [0, 0, 0.006], cast: false }), s.mesh(new THREE.ExtrudeGeometry(rib, { depth: 0.02, bevelEnabled: false, curveSegments: 24 }), 'accent', { at: [0, 0, 0.012] }));
  for (const x of [-0.72, 0.48]) { const [a, b] = half(x); hold.add(s.box(0.055, (a - b) * 0.84, 0.03, 'steel', { at: [x, ((a + b) / 2) * 0.88, 0.03] }), s.box(0.15, 0.03, 0.03, 'steel', { at: [x, a * 0.86, 0.03] }), s.box(0.15, 0.03, 0.03, 'steel', { at: [x, b * 0.86, 0.03] })); }
  root.add(s.cyl(0.05, Y, 'steel', { at: [-0.3, Y / 2, -1.6] }), s.lathe([[0, 0], [0.42, 0], [0.42, 0.04], [0.12, 0.09], [0.06, 0.2], [0, 0.2]], 'steel', { at: [-0.3, 0, -1.6] }));
  let ca = 1, sa = 0, G = 0, stall = 0;
  const flow = (x, y) => { // display plane → wing plane (turned by the tilt) → circle plane, and back
    const zx = x * ca - y * sa, zy = x * sa + y * ca; let rx = zx * zx - zy * zy - 4, ry = 2 * zx * zy; const m = Math.sqrt((Math.hypot(rx, ry) + rx) / 2), n = Math.sqrt(Math.max(0, (Math.hypot(rx, ry) - rx) / 2)) * (ry < 0 ? -1 : 1); rx = m; ry = n; if (zx * rx + zy * ry < 0) { rx = -rx; ry = -ry; }
    const X = (zx + rx) / 2, Yy = (zy + ry) / 2, dx = X - CX, dy = Yy - CY, d2 = Math.max(R * R * 1.0001, dx * dx + dy * dy), ix = dx / d2, iy = -dy / d2, i2x = ix * ix - iy * iy, i2y = 2 * ix * iy; const wx = ca - R * R * (ca * i2x - sa * i2y) - (G / TAU) * iy, wy = -sa - R * R * (sa * i2x + ca * i2y) + (G / TAU) * ix;
    const q = X * X + Yy * Yy, q2 = q * q, ex = 1 - (X * X - Yy * Yy) / q2, ey = (2 * X * Yy) / q2, e = Math.max(0.05, ex * ex + ey * ey), vx = (wx * ex + wy * ey) / e, vy = -(wy * ex - wx * ey) / e; let u = vx * ca + vy * sa, v = vy * ca - vx * sa; const speed = Math.min(1.7, Math.hypot(u, v)); if (Math.hypot(u, v) > 2) { const f = 2 / Math.hypot(u, v); u *= f; v *= f; }
    if (stall > 0) { const top = 0.95 * (1 - Math.exp(-(x + 1.9))) - 0.1, inWake = x > -1.5 && y < top && y > -Math.max(0, x) * 0.35 - 0.25 ? stall : 0; if (inWake && zy > 0) { u = u * (1 - 0.72 * inWake) + noise.gauss() * 0.9 * inWake; v = v * (1 - 0.6 * inWake) + noise.gauss() * 1.0 * inWake; return [u, v, 0.92]; } }
    if (x > 1.6) v -= 0.1 * G * 0.25 * Math.min(1, x - 1.6); return [u, v, speed]; };
  const puffs = smoke(s, root, { x0: -5.2, x1: 5.4, y0: -2.35, y1: 2.35, rows: s.low ? 20 : 27, every: 0.62, flow, place: (x, y) => [x * K, Y + y * K, 0.12] }), lift = s.arrow('good', { r: 0.08 }), turn = s.arrow('accent', { r: 0.06 }); root.add(lift, turn); let clock = 0;
  const tune = () => { const a = p.angle * RAD; ca = Math.cos(a); sa = Math.sin(a); stall = clamp((p.angle - 14.5) / 2, 0, 1); G = 4 * Math.PI * R * Math.sin(a + BETA) * 0.9 * (1 - 0.55 * stall); hold.rotation.z = -a; };
  s.anchor('over', () => root.visible && [-0.55, Y + 0.62, 0.15]); s.anchor('under', () => root.visible && [-0.2, Y - 0.45, 0.15]); s.anchor('tail', () => root.visible && [2.45, Y - 0.62, 0.15]);
  let last = -1;
  return {
    root, start() { tune(); puffs.fill(); last = p.angle; clock = 1; },
    update(dt) { if (last !== p.angle) { last = p.angle; tune(); } puffs.update(dt, 1.15 * (p.speed / 350)); const n = liftWordsQuiet(p), x = -0.8; lift.set([x, Y + 0.45, 0.3], [x, Y + 0.45 + 1.15 * Math.min(1.6, n), 0.3]); turn.set([2.1, Y - 0.35, 0.35], [2.1 + 1.1, Y - 0.35 - 0.95 * Math.min(1.5, n) * 0.6, 0.35]); if ((clock += dt) < 0.1) return; clock = 0; liftWords(s, p); },
    chart: liftChart(p),
  };
}
const liftWordsQuiet = (p) => liftOf(p) / (WING.mass * 9.81);

// ---------- 3. sailing boat ----------

// Wind blows from the back of the scene to the front. Forces on sail and hull with simple lift and drag numbers;
// the sail is always trimmed for the strongest push forwards. 1 unit = 2 m, wind 6 m/s.
const SEA = { wind: 6 };
const sailForce = (ax, az, bx, bz) => { const A = Math.hypot(ax, az) || 1e-6, cx = ax / A, cz = az / A, sn = cx * bz - cz * bx, al = Math.asin(clamp(sn, -1, 1)), back = cx * bx + cz * bz < 0; if (al <= 0.02) return { x: 0.05 * ax * A, z: 0.05 * az * A, al, flap: true }; const L = back ? 0.2 : al < 0.3 ? 4.4 * al : 1.32 * Math.sin(2 * Math.max(al, 0.55)) ** 0.8 * (al < 0.55 ? 1 : 1), D = 0.05 + 0.07 * L * L + 1.15 * Math.sin(al) ** 2; return { x: A * A * (L * cz + D * cx), z: A * A * (-L * cx + D * cz), al, flap: false }; };
/** Best trim and forces for a boat with velocity (vx, vz) on course th (radians from the wind, + to the right). */
const trim = (th, vx, vz) => { const side = th < 0 ? -1 : 1, dx = Math.sin(th), dz = -Math.cos(th), rx = Math.cos(th) * side, rz = Math.sin(th) * side, ax = -vx, az = SEA.wind - vz; let best = null; const wind = 0.13 * Math.hypot(ax, az), hx = ax * wind, hz = az * wind; for (let d = 6; d <= 90; d += 2) { const c = Math.cos(d * RAD), n = Math.sin(d * RAD), f = side > 0 ? sailForce(ax, az, -dx * c + rx * n, -dz * c + rz * n) : mirror(ax, az, -dx * c + rx * n, -dz * c + rz * n), fw = (f.x + hx) * dx + (f.z + hz) * dz; if (!best || fw > best.fw + 1e-6) best = { d, fw, sw: (f.x + hx) * rx + (f.z + hz) * rz, f, side }; } return best; };
const mirror = (ax, az, bx, bz) => { const f = sailForce(-ax, az, -bx, bz); return { ...f, x: -f.x }; };
const drift = (sw, keel) => Math.sign(sw) * Math.sqrt((Math.abs(sw) * 0.085) / (keel ? 60 : 0.5));
const settle = (deg, keel = true) => { let V = 0, S = 0; const th = Math.max(0.001, deg * RAD), dx = Math.sin(th), dz = -Math.cos(th), rx = Math.cos(th), rz = Math.sin(th); for (let i = 0; i < 260; i++) { const b = trim(th, V * dx + S * rx, V * dz + S * rz); V += (b.fw * 0.085 - 0.17 * V * Math.abs(V) - 0.012 * b.sw * b.sw * 0.02) * 0.08; S += (drift(b.sw, keel) - S) * 0.12; } return [V, S]; };

function sail(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(14), W = 13, D = 9.5; const sea = water(s, { w: W, d: D, h: 1.58, nx: s.low ? 26 : 56, nz: s.low ? 18 : 40, name: '#2490be', deep: '#0d6f9f', opacity: 0.62 }); root.add(sea, s.ground(-1.6)); { const m = sea.children[0].material; m.emissive = s.tone('#2a9cc9'); m.emissiveIntensity = 0.13; } // daylight shines through the surface: seen from below it is bright, not grey
  const nf = 260, flecks = s.many(new THREE.CapsuleGeometry(0.018, 0.16, 3, 8).rotateZ(Math.PI / 2).scale(1, 0.4, 1), nf, 'foam', { plain: true, cast: false }); root.add(flecks.mesh); const F = Array.from({ length: nf }, () => [rand.range(-W / 2, W / 2), rand.range(-D / 2, D / 2), rand.range(0.5, 1.3)]);
  // The shared yacht. Its keel is cut off the hull so that it can be taken away; both sails can flap.
  const boat = s.group(), yacht = sailboat(s, { l: 3.3 }), fin = s.group(); boat.add(yacht); yacht.add(fin); root.add(boat);
  for (const m of yacht.children.filter((o) => o.isMesh && o !== yacht.jib)) { const P = m.geometry.attributes.position, I = m.geometry.index, list = [[], []]; for (let i = 0; i < I.count; i += 3) { const q = [0, 1, 2].map((k) => I.getX(i + k)); list[Math.min(...q.map((k) => P.getY(k))) < -0.13 && Math.abs(P.getX(q[0])) < 0.4 ? 1 : 0].push(...q); } if (list[1].length) { const g = m.geometry.clone(); g.setIndex(list[1]); fin.add(new THREE.Mesh(g, m.material)); m.geometry.setIndex(list[0]); } }
  const helm = person(s, { h: 0.95, shirt: 'orange', sleeves: 'long' }); helm.position.set(-1.3, -0.06, 0); helm.rotation.y = Math.PI / 2; helm.pose({ lLeg: [-1.35, 0, 0.3], rLeg: [-1.35, 0, -0.3], lShin: [1.0, 0, 0], rShin: [1.0, 0, 0], lArm: [-0.75, 0, 0.1], rArm: [-0.75, 0, -0.1], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0] }); boat.add(helm);
  const cloths = [yacht.sail, yacht.jib].map((m) => { const P = m.geometry.attributes.position; return { m, P, base: P.array.slice(), n: Math.round((s.low ? 6 : 18) + 1) }; }); let slack = 0;
  const shape = (flap, t) => { if (!flap && !slack) return; slack = flap; for (const [k, { m, P, base }] of cloths.entries()) { for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = k ? clamp((0.98 - x - (y - 0.3) * 0.48) / 0.9, 0, 1) : clamp(-x, 0, 1); P.setZ(i, base[i * 3 + 2] * (1 - flap) + flap * 0.1 * u * Math.sin(t * 9 - u * 6 + y * 2.4 + k)); } P.needsUpdate = true; m.geometry.computeVertexNormals(); m.children.forEach((b) => { b.visible = flap < 0.1; }); } };
  const na = 170, air = s.many(new THREE.CapsuleGeometry(0.02, 0.26, 3, 6).rotateZ(Math.PI / 2), na, 'accent', { cast: false, opacity: 0.75, plain: true }); root.add(air.mesh); const A = Array.from({ length: na }, () => [rand.range(-3.4, 3.4), rand.range(-4.6, 4.4), rand.range(0.95, 2.7), 0, 1]); const wind = s.arrow('accent', { r: 0.11 }), push = s.arrow('orange', { r: 0.075 }), ahead = s.arrow('good', { r: 0.085 }), aside = s.arrow('hot', { r: 0.06 }), hold = s.arrow('violet', { r: 0.06 }); root.add(wind, push, ahead, aside, hold); s.label('wind', () => root.visible && s.camera.position.y > 0.3 && [-4.2, 0.8, -3.6], { tone: 'accent', side: 'top' });
  const q = new THREE.Quaternion(), UPY = new THREE.Vector3(0, 1, 0); let V = 0, S = 0, th = 45 * RAD, bd = 20, clock = 0, side = 1, time = 0, px = 0, pz = 0, track = [], best = null, polar = null, scan = 0, legs = 0; const BUOY = 60;
  const toW = (f, r) => [Math.sin(th) * f + Math.cos(th) * side * r, -Math.cos(th) * f + Math.sin(th) * side * r];
  s.anchor('sail', () => root.visible && [toW(-0.4, 0.35 * Math.sin(bd * RAD))[0], 1.9, toW(-0.4, 0.35)[1]]); s.anchor('bow', () => { const a = toW(1.6, 0); return root.visible && [a[0], 0.5, a[1]]; }); s.anchor('keel', () => { const a = toW(0.03, 0); return root.visible && [a[0], p.keel ? -0.75 : -0.08, a[1]]; }); s.anchor('forward', () => { const a = toW(1.95 + (best ? Math.max(0, best.fw) : 20) * 0.013, 0); return root.visible && [a[0], 0.62, a[1]]; });
  return {
    root, start() { V = S = 0; time = 0; px = 0; pz = 0; track = [[0, 0]]; legs = 0; side = 1; th = (p.zig ? 45 : p.course) * RAD; clock = 1; best = null; },
    update(dt, t) {
      time += dt; const want = p.zig ? 45 * side : p.course; if (p.zig && Math.abs(px) > 16 && Math.sign(px) === side) { side = -side; legs += 1; } if (!p.zig) side = 1; const goal = (p.zig ? 45 * side : want) * RAD; th += clamp(goal - th, -dt * 1.1, dt * 1.1); const sd = th < 0 ? -1 : 1, T = Math.abs(th) < 1e-3 ? 1e-3 : th;
      if (!best || (scan += dt) > 0.12) { scan = 0; const [vx, vz] = [V * Math.sin(T) + S * Math.cos(T) * sd, -V * Math.cos(T) + S * Math.sin(T) * sd]; best = trim(T, vx, vz); } const pace = 1.4 * dt; V += (best.fw * 0.085 - 0.17 * V * Math.abs(V) - 0.00024 * best.sw * best.sw) * pace; S += (drift(best.sw, p.keel) - S) * Math.min(1, pace * 1.5);
      const vx = V * Math.sin(T) + S * Math.cos(T) * sd, vz = -V * Math.cos(T) + S * Math.sin(T) * sd; px += vx * dt * 2.2; pz += vz * dt * 2.2; if (-pz > BUOY) { px = pz = 0; track = [[0, 0]]; legs = 0; }
      const flap = Math.abs(T) < 32 * RAD ? 1 - Math.abs(T) / (32 * RAD) : 0, face = Math.PI / 2 - T; bd += ((flap > 0.35 ? Math.abs(T) / RAD : best.d) - bd) * Math.min(1, dt * 4); const heel = clamp(best.sw * 0.0052, 0, 0.3) * (1 - flap) * sd; boat.rotation.set(0, face, 0); boat.rotateX(heel); boat.position.y = 0.04 + 0.03 * Math.sin(t * 1.7); yacht.trim(bd * RAD * sd); shape(flap, t); sea.set((x, z) => 0.022 * Math.sin((x + px * 0.8) * 1.5 + t * 1.3) + 0.016 * Math.sin((z + pz * 0.8) * 2.3 - t * 1.7 + x * 0.6) - 0.01); fin.visible = p.keel;
      F.forEach((f, i) => { f[0] -= vx * 0.5 * dt * 1.6; f[1] -= vz * 0.5 * dt * 1.6; if (f[0] < -W / 2) f[0] += W; if (f[0] > W / 2) f[0] -= W; if (f[1] < -D / 2) f[1] += D; if (f[1] > D / 2) f[1] -= D; flecks.at(i, f[0], 0.04, f[1], f[2]); }); flecks.done(); flecks.mesh.visible = s.camera.position.y > 0;
      const ax = -vx, az = SEA.wind - vz, Am = Math.hypot(ax, az), [bx, bz] = [-Math.sin(T) * Math.cos(bd * RAD) + Math.cos(T) * sd * Math.sin(bd * RAD), Math.cos(T) * Math.cos(bd * RAD) + Math.sin(T) * sd * Math.sin(bd * RAD)], mx = Math.sin(T) * 0.35, mz = -Math.cos(T) * 0.35; A.forEach((o, i) => { let ux = ax / Am, uz = az / Am; const lx = o[0] - mx, lz = o[1] - mz, al = lx * bx + lz * bz, off = Math.abs(lx * bz - lz * bx), near = flap > 0.35 ? 0 : clamp(1.25 - off / 0.95, 0, 1) * clamp((al + 0.35) / 0.8, 0, 1) * Math.exp(-Math.max(0, al - 1.7) / 1.6); ux = lerp(ux, bx, near); uz = lerp(uz, bz, near); const l = Math.hypot(ux, uz) || 1; o[3] = lerp(o[3], Math.atan2(-uz / l, ux / l), 1); o[0] += (ux / l) * dt * 2.3; o[1] += (uz / l) * dt * 2.3; if (o[1] > 4.4 || Math.abs(o[0]) > 4.4) { o[0] = rand.range(-3, 4.2); o[1] = -4.6; } q.setFromAxisAngle(UPY, o[3]); air.turn(i, o[0], o[2], o[1], 1, q); }); air.done();
      wind.set([-4.2, 0.6, -4.3], [-4.2, 0.6, -2.5]); const c = toW(0, 0), k = 0.021, y = 1.55; const f1 = toW(best.fw * k, 0), f2 = toW(0, best.sw * k), on = flap < 0.35; push.set([c[0], y, c[1]], [f1[0] + f2[0], y, f1[1] + f2[1]]); aside.set([c[0], 0.62, c[1]], [f2[0], 0.62, f2[1]]); const g = toW(best.fw * k + 1.9, 0), g0 = toW(1.9, 0); ahead.set([g0[0], 0.62, g0[1]], [g[0], 0.62, g[1]]); hold.set([c[0], 0.05, c[1]], [-f2[0], 0.05, -f2[1]]); push.visible = aside.visible = on; ahead.visible = on && best.fw > 1; hold.visible = on && p.keel;
      if ((clock += dt) < 0.1) return; clock = 0; if (p.zig) { track.push([-pz, px]); if (track.length > 900) track.shift(); } const kmh = (v) => fmt(v * 3.6), up = -vz; s.read('a', flap > 0.35 ? 'The sail flaps, the boat stops' : p.zig ? `Leg ${legs + 1} of the zigzag` : !p.keel && S > 0.8 ? 'The boat slides sideways' : Math.abs(T) < 79 * RAD ? 'Sailing towards the wind' : Math.abs(T) < 121 * RAD ? 'Wind from the side' : 'Sailing with the wind'); s.read('b', flap > 0.35 ? 'No push forwards' : `Sideways ${fmt(Math.abs(best.sw) / Math.max(1, best.fw), 1)} times the push forwards`); s.read('c', `Wind ${kmh(SEA.wind)} km/h, boat ${kmh(Math.max(0, V))} km/h${p.keel ? '' : ` ahead, ${kmh(Math.abs(S))} sideways`}`); s.read('d', up > 0.15 ? `Gains ${fmt(up * 3.6, 1)} km/h against the wind` : up < -0.15 ? (p.keel && flap <= 0.35 ? `Moves ${fmt(-up * 3.6, 1)} km/h downwind` : 'Driven away with the wind') : 'Gains nothing against the wind');
    },
    chart(ctx, w, h, c) {
      if (p.zig) { const { mx, my } = plot(ctx, { x: 20, y: 12, w: w - 40, h: h - 30, xmin: -4, xmax: BUOY + 8, ymin: -22, ymax: 22, c, series: [{ data: track, color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(BUOY), my(0), 6, 0, 7); ctx.fill(); label(ctx, 'buoy', mx(BUOY), my(0) - 10, { color: c.hot, size: 11, align: 'center' }); ctx.beginPath(); ctx.arc(mx(-pz), my(px), 5, 0, 7); ctx.fillStyle = c.accent; ctx.fill(); label(ctx, '← wind', w - 26, 24, { color: c.muted, size: 12, align: 'right' }); label(ctx, 'seen from above, wind from the right', 24, h - 6, { color: c.muted, size: 11 }); return; }
      if (!polar) { polar = []; for (let a = 0; a <= 180; a += 5) { const [v] = settle(a); polar.push([a, Math.max(0, v) * 3.6]); } } const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: 0, xmax: 180, ymax: 22, c, xlabel: 'course (0° = into the wind)', series: [{ data: polar, color: c.accent, width: 3 }] }); for (const v of [0, 10, 20]) label(ctx, `${v} km/h`, 52, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'speed of the boat', mx(180) - 4, 22, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.course), my(clamp(V * 3.6, 0, 22)), 6, 0, 7); ctx.fill();
    },
  };
}

// ---------- 4. free kick ----------

/** A football: twelve black and twenty white patches with seams. Which patch a point belongs to is worked out for every pixel. */
function football(s, R) {
  const T = s.TSL, g = (1 + Math.sqrt(5)) / 2, unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, five = [[0, 1, g], [0, 1, -g], [1, g, 0], [1, -g, 0], [g, 0, 1], [g, 0, -1]].map(unit), six = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1], [0, 1 / g, g], [0, 1 / g, -g], [1 / g, g, 0], [1 / g, -g, 0], [g, 0, 1 / g], [g, 0, -1 / g]].map(unit);
  const m = s.ball(R, 'white', { rough: 0.38, seg: 64 }), p = T.normalize(T.positionGeometry); m.material = m.material.clone(); let first = T.float(0), second = T.float(0), dark = T.float(0), light = T.float(0);
  for (const [list, far] of [[five, 0.9393], [six, 0.9149]]) for (const v of list) { const q = T.abs(T.dot(p, T.vec3(...v))).div(far); second = T.max(second, T.min(first, q)); first = T.max(first, q); if (list === five) dark = T.max(dark, q); else light = T.max(light, q); }
  m.material.colorNode = T.mix(T.materialColor, T.color(s.tone('black')), T.smoothstep(-0.003, 0.003, dark.sub(light))).mul(T.mix(0.45, 1, T.smoothstep(0.002, 0.012, first.sub(second))));
  return s.group(m);
}

// 1 unit = 2.5 m. Ball 0.43 kg, 22 cm: gravity, drag (0.22) and a side force that grows with spin (lift number = spin
// ratio, at most 0.3). Shown three times slower than real; the ball is drawn four times too large.
const fly = (o, spin, h) => { const v = Math.hypot(o.u, o.v, o.w), w = spin * TAU, S = Math.min(0.3, (Math.abs(w) * 0.11) / v) * Math.sign(w), k = (0.5 * 1.2 * 0.038) / 0.43, d = k * 0.22 * v, m = k * S * v, a = Math.hypot(o.u, o.w) || 1; o.u += (-d * o.u + ((m * v * o.w) / a)) * h; o.w += (-d * o.w - (m * v * o.u) / a) * h; o.v += (-9.81 - d * o.v) * h; o.x += o.u * h; o.y += o.v * h; o.z += o.w * h; };

function kick(s) {
  const { p } = s, root = s.add(s.group()), U = 1 / 2.5, BX = -5.2, GX = BX + 25 * U, WX = BX + 9.15 * U, SLOW = 3; root.add(s.ground(-0.06)); for (let i = 0; i < 7; i++) root.add(s.box(1.75, 0.06, 9, i % 2 ? '#86ad5c' : '#6f9a49', { at: [-5.6 + i * 1.75, -0.03, 0], cast: false, r: 0, tex: 'grass', texSize: 0.9 })); for (const [x, z, w, d] of [[GX, 0, 0.04, 9], [GX - 2.2, 0, 0.04, 7.4], [GX - 6.6 * 0.4, 0, 0.001, 0.001], [BX, 0, 0.12, 0.12]]) root.add(s.box(w, 0.012, d, 'white', { at: [x, 0.004, z], cast: false }));
  const HW = 3.66 * U, HH = 2.44 * U; for (const k of [-1, 1]) root.add(s.cyl(0.035, HH, 'white', { at: [GX, HH / 2, k * HW] })); root.add(s.cyl(0.035, HW * 2 + 0.07, 'white', { rot: [Math.PI / 2, 0, 0], at: [GX, HH, 0] })); // The net: back, roof and both sides, knotted from thin cords.
  const cord = [], top = [GX + 0.24, HH], foot = [GX + 0.62, 0.01], NB = 22, NV = 9; for (let i = 0; i <= NB; i++) { const z = lerp(-HW, HW, i / NB); cord.push([[top[0], top[1], z], [foot[0], foot[1], z]], [[GX, HH, z], [top[0], top[1], z]]); } for (let j = 0; j <= NV; j++) { const x = lerp(foot[0], top[0], j / NV), y = lerp(foot[1], top[1], j / NV); cord.push([[x, y, -HW], [x, y, HW]]); for (const z of [-HW, HW]) cord.push([[GX, y, z], [x, y, z]]); } cord.push([[GX + 0.12, HH, -HW], [GX + 0.12, HH, HW]]); for (const z of [-HW, HW]) for (const u of [0.12, 0.24, 0.36, 0.5]) cord.push([[GX + u, 0.01, z], [GX + u, u <= 0.24 ? HH : HH * ((0.62 - u) / 0.38), z]]);
  const net = s.many(new s.THREE.CylinderGeometry(0.0045, 0.0045, 1, 5), cord.length, 'white', { cast: false }), turn = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0), way = new s.THREE.Vector3(); cord.forEach(([a, b], i) => { way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = way.length(); net.turn(i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, [1, l, 1], turn.setFromUnitVectors(up, way.divideScalar(l))); }); net.done(); root.add(net.mesh); for (const z of [-HW, HW]) root.add(s.tube([[GX, HH, z], [top[0], top[1], z], [foot[0], foot[1], z]], 0.018, 'white', { tension: 0.05 }));
  for (const [x, z] of [[GX + 2.2, -3], [GX + 2.6, 0.6], [GX + 2.1, 3.4]]) { const t = tree(s, { h: 1.9 }); t.position.set(x, 0, z); root.add(t); }
  const wallZ = [-0.62, -0.34, -0.06, 0.22]; wallZ.forEach((z, i) => { const m = person(s, { h: 1.84 * U, shirt: 'accent', hair: i % 2 ? 'black' : 'brown' }); m.position.set(WX, 0, z); m.rotation.y = -Math.PI / 2; root.add(m); }); const striker = person(s, { h: 1.8 * U, shirt: 'red' }); striker.position.set(BX - 0.35, 0, -0.32); striker.rotation.y = Math.PI / 2; root.add(striker);
  const ball = football(s, 0.17); root.add(ball); const trail = s.rope(120, 'orange', { r: 0.035, cast: false }), plain = s.rope(120, 'grey', { r: 0.016, cast: false }), ground = s.rope(120, 'black', { r: 0.012, cast: false, opacity: 0.35 }); root.add(trail.bodies.mesh, trail.joints.mesh, plain.bodies.mesh, plain.joints.mesh, ground.bodies.mesh, ground.joints.mesh); const side = s.arrow('hot', { r: 0.05 }); root.add(side);
  const shoot = (spin) => { const e = 14 * RAD, a = p.aim * RAD, o = { x: 0, y: 0.11, z: 0, u: p.kick * Math.cos(e) * Math.cos(a), v: p.kick * Math.sin(e), w: p.kick * Math.cos(e) * Math.sin(a) }, P = [[0, 0.11, 0]]; let end = 'It drops short'; for (let i = 0; i < 1400; i++) { const x0 = o.x; fly(o, spin, 0.002); if (x0 < 9.15 && o.x >= 9.15 && o.y < 1.95 && o.z * U > wallZ[0] - 0.16 && o.z * U < wallZ[3] + 0.16) { end = 'It hits the wall'; P.push([o.x, o.y, o.z]); break; } if (o.x >= 25) { end = Math.abs(o.z) < 3.6 ? (o.y < 2.4 ? 'Goal!' : 'Over the bar') : o.z > 0 ? 'Wide on the right' : 'Wide on the left'; P.push([o.x, o.y, o.z]); break; } if (o.y < 0.1) { o.y = 0.1; o.v = Math.abs(o.v) * 0.5; } if (i % 12 === 0) P.push([o.x, o.y, o.z, i * 0.002]); } return { P, end, T: (P.length - 1) * 0.024, bend: P[P.length - 1][2] }; };
  const at = (q) => [BX + q[0] * U, q[1] * U + 0.06, q[2] * U]; let t0 = 0, shot = null, dull = null, key = '', clock = 0; s.anchor('path', () => { if (!root.visible || !shot) return false; const q = at(shot.P[Math.floor(shot.P.length * 0.55)]); return [q[0], q[1] + 0.05, q[2]]; }); s.anchor('wall', () => root.visible && [WX, 0.75, -0.2]); s.anchor('goal', () => root.visible && [GX, HH, 0.5]);
  return {
    root, start() { t0 = 0; key = ''; clock = 1; },
    update(dt) {
      const now = `${p.spin}|${p.kick}|${p.aim}`; if (now !== key) { key = now; shot = shoot(p.spin); dull = shoot(0); t0 = 0; plain.set(dull.P.map(at)); plain.show(p.spin !== 0); } t0 += dt; const T = shot.T * SLOW, u = clamp((t0 - 0.5) / T, 0, 1), n = u * (shot.P.length - 1), i = Math.min(shot.P.length - 2, Math.floor(n)), a = at(shot.P[i]), b = at(shot.P[i + 1]), f = n - i, q = a.map((v, k) => lerp(v, b[k], f)); if (t0 > T + 4.5) t0 = 0;
      ball.position.set(...q); ball.rotation.y += p.spin * dt * 1.6 * (u < 1 ? 1 : 0); const seen = shot.P.slice(0, i + 1).map(at).concat([q]); trail.set(seen); ground.set(seen.map((r) => [r[0], 0.012, r[2]])); const dir = Math.sign(p.spin), len = 0.13 * Math.abs(p.spin); side.set([q[0], q[1], q[2] - dir * 0.18], [q[0], q[1], q[2] - dir * (0.18 + len)]); side.visible = u > 0 && u < 1 && len > 0; striker.pose({ rLeg: [-0.9 * Math.exp(-(((t0 - 0.55) / 0.22) ** 2)), 0, 0], lArm: [-0.5, 0, 0.4], rArm: [0.4, 0, -0.3] });
      if ((clock += dt) < 0.1) return; clock = 0; const S = Math.min(0.3, (Math.abs(p.spin) * TAU * 0.11) / p.kick), Fm = 0.5 * 1.2 * 0.038 * S * p.kick ** 2; s.read('a', u < 0.02 ? 'Ready …' : u < 1 ? 'The ball is flying (three times slower)' : shot.end); s.read('b', `Push to the side ${fmt(Fm, 1)} N, weight 4.2 N`); s.read('c', `${fmt(Math.abs(shot.bend - dull.bend), 1)} m away from the straight line`); s.read('d', p.spin ? `Spin turns the ball to the ${p.spin > 0 ? 'left' : 'right'}` : 'No spin, no bend');
    },
    chart(ctx, w, h, c) {
      if (!shot) return; const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: 0, xmax: 26, ymin: -7, ymax: 7, c, xlabel: 'distance (m)', series: [{ data: [[25, -3.66], [25, 3.66]], color: c.ink, width: 4 }, { data: [[9.15, wallZ[0] / U], [9.15, wallZ[3] / U]].map(([a, b]) => [a, -b]), color: c.accent, width: 5 }, { data: dull.P.map((q) => [q[0], -q[2]]), color: c.muted, width: 1.5, dash: [5, 4] }, { data: shot.P.map((q) => [q[0], -q[2]]), color: c.warn, width: 3 }] }); label(ctx, 'left', 52, my(5), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'right', 52, my(-6), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'seen from above', mx(0.4), 24, { color: c.muted, size: 11 }); label(ctx, 'wall', mx(9.6), my(0.2), { color: c.accent, size: 11 });
    },
  };
}

// ---------- 5. ball in the wind tunnel ----------

// Seen from above. Air comes from the left. Flow round a cylinder with circulation, plus a swirling wake that leans away
// from the side on which the surface runs with the air.
function tunnel(s) {
  const { p } = s, root = s.add(s.group()), R = 0.85, Y = 1.35, rand = s.rng(21); root.add(s.ground(0)); const ball = football(s, R); ball.position.y = Y; root.add(ball, s.cyl(0.05, Y - R + 0.1, 'steel', { at: [0, (Y - R + 0.1) / 2, 0] }), s.lathe([[0, 0], [0.46, 0], [0.46, 0.05], [0.2, 0.1], [0.08, 0.2], [0, 0.2]], 'steel'), s.ring(0.13, 0.03, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, Y - R + 0.02, 0] }));
  let G = 0, lean = 0; const flow = (x, y) => { const r2 = Math.max(1.02, x * x + y * y), c = (x * x - y * y) / (r2 * r2), d = (2 * x * y) / (r2 * r2); let u = 1 - c + (G * y) / r2, v = -d - (G * x) / r2; const mid = -lean * Math.max(0, x - 0.3), half = 0.72 + 0.12 * Math.max(0, x), wake = x > 0.35 ? clamp(1.6 - Math.abs(y - mid) / half, 0, 1) * Math.min(1, (x - 0.35) * 2) : 0; const sp = Math.hypot(u, v); if (wake > 0) { u = u * (1 - 0.65 * wake) + rand.gauss() * 0.75 * wake; v = v * (1 - 0.65 * wake) + rand.gauss() * 0.75 * wake - lean * 0.75 * wake; return [u, v, lerp(sp, 1, wake)]; } if (x > 0.4) v -= lean * 0.45 * Math.min(1, x - 0.4); return [u, v, Math.min(1.8, sp)]; };
  const puffs = smoke(s, root, { x0: -5, x1: 6, y0: -3.2, y1: 3.2, rows: s.low ? 22 : 30, every: 0.55, flow, place: (x, y) => [x * R, Y, y * R], r: 0.055 }), force = s.arrow('hot', { r: 0.09 }), away = s.arrow('accent', { r: 0.07 }); root.add(force, away); const spinA = [0, Math.PI].map((a) => { const q = s.arrow('orange', { r: 0.045 }); root.add(q); return [q, a]; }); let clock = 0, last = null; const sgn = () => Math.sign(p.spin) || 1, tune = () => { G = 0.075 * p.spin; lean = 0.052 * p.spin; };
  s.anchor('wake', () => root.visible && [2.3, Y + 0.05, -lean * 2.2 * R]); s.anchor('fast', () => root.visible && [0, Y + 0.05, 1.2 * sgn()]); s.anchor('slow', () => root.visible && [0, Y + 0.05, -1.2 * sgn()]); s.anchor('ballforce', () => root.visible && p.spin !== 0 && [0, Y + 0.9, 1.0 * sgn()]);
  return {
    root, start() { tune(); puffs.fill(); last = p.spin; clock = 1; },
    update(dt, t) {
      if (last !== p.spin) { last = p.spin; tune(); } puffs.update(dt, 1.35); ball.rotation.y += p.spin * dt * 0.35; const k = p.spin / 10; force.set([0, Y + 0.95, 0], [0, Y + 0.95, 2.1 * k]); away.set([1.9, Y + 0.25, -lean * 1.2], [3.6, Y + 0.25, -lean * 3.4]); spinA.forEach(([q, a]) => { const u = (x) => [Math.cos(x) * (R + 0.16), Y + 0.35, Math.sin(x) * (R + 0.16)], g = Math.PI / 2 + a; q.set(u(g), u(g - 0.95 * k)); q.visible = Math.abs(k) > 0.05; });
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', !p.spin ? 'No spin: the wake runs straight back' : `The ball turns ${Math.abs(p.spin)} times a second`); s.read('b', p.spin ? 'Air one way, ball the other' : 'No push to the side'); s.read('c', p.spin ? 'Faster on the side that runs with the air' : 'The same speed on both sides'); s.read('d', p.spin ? 'The ball throws air aside' : 'Both sides are alike');
    },
    chart(ctx, w, h, c) {
      const d = []; for (let q = -10; q <= 10; q += 0.25) d.push([q, Math.min(0.3, (Math.abs(q) * TAU * 0.11) / 26) * Math.sign(q) * 0.5 * 1.2 * 0.038 * 26 * 26]); const { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: -10, xmax: 10, ymin: -5, ymax: 5, c, xlabel: 'turns per second', series: [{ data: [[-10, 0], [10, 0]], color: c.rule, width: 1 }, { data: d, color: c.accent, width: 3 }] }); for (const v of [-4, 0, 4]) label(ctx, `${String(v).replace('-', '−')} N`, 52, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'push to the side at 26 m/s', mx(-9.8), 24, { color: c.muted, size: 11 }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.spin), my(Math.min(0.3, (Math.abs(p.spin) * TAU * 0.11) / 26) * Math.sign(p.spin) * 0.5 * 1.2 * 0.038 * 676), 6, 0, 7); ctx.fill();
    },
  };
}
