// The Solar System, three scenes: the planets with their real periods and tilts (distances squeezed by a
// square root), a spinning cloud of grains that collides itself flat and grows planets, and one jump on four worlds.
import { fmt, clamp } from '../kit.js';
import { PLANETS as REAL, person, planet, starfield, sun } from '../sim/props.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2;
// name, distance (Earth = 1), period (years), longitude in 2000, tilt of the path, node, drawn radius, colour
const PLANETS = [
  ['Mercury', 0.387, 0.2408, 252.3, 7.0, 48.3, 0.05, '#b3a79a'], ['Venus', 0.723, 0.6152, 182.0, 3.4, 76.7, 0.075, '#e8cf9a'], ['Earth', 1, 1, 100.5, 0, 0, 0.08, '#4f93d8'], ['Mars', 1.524, 1.881, 355.4, 1.9, 49.6, 0.06, '#c9623c'],
  ['Jupiter', 5.203, 11.86, 34.4, 1.3, 100.5, 0.2, '#d9b38c'], ['Saturn', 9.537, 29.45, 49.9, 2.5, 113.7, 0.16, '#e2cf9a'], ['Uranus', 19.19, 84.0, 313.2, 0.8, 74.0, 0.12, '#9fd8dc'], ['Neptune', 30.07, 164.8, 304.9, 1.8, 131.8, 0.12, '#5f86e0'],
];
const far = (r) => 0.8 * Math.sqrt(r); // squeezed distance
// name, pull in m/s² (what a scale feels at the equator: on Jupiter the fast spin takes 2 off), then the side that faces us: longitude in the middle, and how far the globe is tipped back (degrees)
const WORLDS = [['Moon', 1.62, 0, 0], ['Mars', 3.71, -72, 40], ['Earth', 9.81, 15, 38], ['Jupiter', 23.1, -60, 8]], BALL = 0.94;
const M = 0.75, BODY = 70, START = 26.97; // scene units per metre; a person of 70 kg; years since 2000

/** Soft round puffs of light: .put(i, x, y, z, size, r, g, b, alpha), then .done(). */
function puffs(s, root, n) {
  const { THREE, TSL: T } = s, at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), col = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); col.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), a = T.instancedDynamicBufferAttribute(at), c = T.instancedDynamicBufferAttribute(col), d = T.smoothstep(0.5, 0, T.length(T.uv().sub(0.5)));
  m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = c.rgb; m.opacityNode = d.mul(d).mul(c.a);
  const mesh = new THREE.Sprite(m), A = at.array, C = col.array; mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 3; root.add(mesh);
  return { mesh, put(i, x, y, z, k, r, g, b, o) { const j = i * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = k; C[j] = r; C[j + 1] = g; C[j + 2] = b; C[j + 3] = o; }, hide(i) { A[i * 4 + 3] = 0; C[i * 4 + 3] = 0; }, done() { at.needsUpdate = true; col.needsUpdate = true; } };
}

/** Backpack and helmet of a space suit, hung on the body joint of a person (in metres, like the joints). */
function backpack(s) {
  const g = s.group(s.box(0.38, 0.54, 0.18, 'white', { r: 0.05, at: [0, 0.32, -0.235] }), s.box(0.3, 0.16, 0.14, '#c9ced8', { r: 0.04, at: [0, 0.64, -0.215] }), s.box(0.13, 0.09, 0.03, 'steel', { r: 0.01, at: [0, 0.46, -0.33] }));
  for (const k of [-1, 1]) g.add(s.cyl(0.045, 0.32, '#c9ced8', { at: [k * 0.095, 0.21, -0.335], seg: 20 }), s.tube([[k * 0.15, 0.54, -0.16], [k * 0.19, 0.615, -0.02], [k * 0.13, 0.54, 0.13], [k * 0.09, 0.36, 0.15]], 0.017, '#5f6672', { seg: 24 }), s.tube([[k * 0.15, 0.1, -0.16], [k * 0.2, 0.13, 0], [k * 0.13, 0.22, 0.135]], 0.013, '#5f6672', { seg: 18 }));
  g.add(s.box(0.21, 0.13, 0.07, 'white', { r: 0.025, at: [0, 0.33, 0.15] }), s.box(0.055, 0.035, 0.02, 'red', { r: 0.006, at: [-0.05, 0.34, 0.19] }), s.box(0.055, 0.035, 0.02, 'physics', { r: 0.006, at: [0.05, 0.34, 0.19] }));
  g.add(s.ring(0.145, 0.026, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.6, 0], seg: 40 }), s.ball(0.205, 'glass', { opacity: 0.28, at: [0, 0.745, 0.015] })); return g;
}

export default {
  id: 'solar-system',
  label: 'The eight planets going round the Sun, a cloud of dust that turns into a disc, and people jumping on four worlds',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.3, 2.2] },
  views: {
    home: { from: [0, 5.2, 9.4], at: [0, -0.2, 0.2] },
    side: { from: [0, 0.75, 10.2], at: [0, 0, 0] },
    inner: { from: [0, 2.1, 3.6], at: [0, 0, 0] },
    cloud: { from: [0, 3, 10.6], at: [0, 0, 0] },
    mid: { from: [0, 2.7, 7.2], at: [0, 0, 0] },
    disc: { from: [0, 2.5, 5], at: [0, 0, 0] },
    jump: { from: [0, 1.9, 10], at: [0, 1.12, 0] },
    mars: { from: [-0.6, 1.4, 5.6], at: [-1, 1.25, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'planets', options: [{ value: 'planets', label: 'The planets', view: 'home' }, { value: 'cloud', label: 'How it began' }, { value: 'jump', label: 'A jump' }] },
    pace: { label: 'Years per second', min: 0, max: 10, step: 0.1, value: 0.4, digits: 1, when: (p) => p.mode === 'planets' },
    comet: { label: 'Halley’s Comet', value: true, when: (p) => p.mode === 'planets' },
    spin: { label: 'Spin of the cloud', min: 0, max: 1, step: 0.01, value: 0.55, format: (v) => (v < 0.05 ? 'none' : v < 0.4 ? 'slow' : v < 0.75 ? 'medium' : 'fast'), when: (p) => p.mode === 'cloud' },
    bump: { label: 'Grains collide', value: true, when: (p) => p.mode === 'cloud' },
    lift: { label: 'Your jump on Earth', min: 20, max: 80, step: 5, value: 45, unit: 'cm', digits: 0, when: (p) => p.mode === 'jump' },
    suit: { label: 'Space suit', min: 0, max: 120, step: 5, value: 0, unit: 'kg', digits: 0, when: (p) => p.mode === 'jump' },
  },
  actions: { cloud: 'Start with a cloud', skip: 'Skip to the planets', jump: { label: 'Jump', primary: true }, reset: 'Reset' },
  readouts: { a: { planets: 'Now', cloud: 'Now', jump: 'On Mars you weigh' }, b: { planets: 'Direction', cloud: 'Direction', jump: 'You jump' }, c: { planets: 'Paths', cloud: 'Thickness', jump: 'In the air' }, d: { planets: 'Since 2026', cloud: 'In the middle', jump: 'On Mars' } },
  notes: {
    order: { title: 'Earth', text: 'It takes one year for one round. The nearer a planet is to the Sun, the faster it moves.' },
    edge: { title: 'Neptune', text: 'The farthest planet needs 165 years for one round. It was found in 1846 and has finished only one since.' },
    middle: { title: 'The young Sun', text: 'Nearly all of the cloud falls to the middle and becomes the Sun: more than 99 percent.' },
    grains: { title: 'Dust and gas', text: 'Orange grains go round one way, blue ones the other way.' },
    martian: { title: 'Mars', text: 'The pull is 38 percent of Earth’s. You keep your muscles, but everything about you is lighter.' },
    giant: { title: 'Jupiter', text: 'It has no solid ground. Imagine a floor at the top of its clouds, on the equator.' },
  },
  anchors: ['star', 'comet', 'jupiter', 'grown', 'against', 'moonman', 'earthman'],
  chart: { height: 116, label: 'The planets from the side, the share of grains going the same way, or height against time for four jumps' },

  build(s) {
    const { p, THREE } = s, V = (...a) => new THREE.Vector3(...a);
    s.scene.add(starfield(s, { n: s.low ? 300 : 700, r: 60, size: 0.12 }));
    const lamp = new THREE.PointLight('#fff4e0', 3.6, 0, 0); s.scene.add(lamp);

    // ----- 1. the planets today -----
    const now = s.add(s.group()), T = s.TSL, star = sun(s, { r: 0.26 }); now.add(star);
    /** Place on a path: angle in the plane, tilt and node in degrees. */
    const where = (r, a, tilt, nd, out = V()) => { const u = a - nd * RAD, i = tilt * RAD, x = Math.cos(u), y = Math.sin(u) * Math.cos(i), z = Math.sin(u) * Math.sin(i), c = Math.cos(nd * RAD), q = Math.sin(nd * RAD); return out.set(r * (x * c - y * q), r * z, -r * (x * q + y * c)); };
    const orbs = PLANETS.map(([name, a, years1, L, tilt, nd, size, colour], i) => {
      const ball = planet(s, name.toLowerCase(), { r: size, light: star }), g = s.group(ball); now.add(g); ball.rotation.z = -REAL[name.toLowerCase()].tilt * RAD;
      // The path glows behind the planet and fades: a trail that shows the direction.
      const track = s.tube(Array.from({ length: 90 }, (_, k) => where(far(a), (k / 90) * TAU, tilt, nd)), 0.0075, 'white', { closed: true, plain: true, opacity: 0.9, seg: 180 }), head = T.uniform(0), behind = T.fract(head.sub(T.uv().x)), trail = T.exp(behind.mul(-9)); now.add(track);
      track.material = track.material.clone(); track.material.colorNode = T.mix(T.color('#8f8a80'), T.color(colour), T.smoothstep(0.05, 0.5, trail)); track.material.opacityNode = T.mix(0.3, 1, trail);
      s.label(name, () => now.visible && (i > 3 || s.camera.position.length() < 6.5) && g, { side: 'top', plain: true }); return { g, ball, head, a, T: years1, L, tilt, nd, i, size };
    });
    // Halley’s Comet: real path elements, going round the other way.
    const E = 0.967, kepler = (m) => { let e = m + E * Math.sin(m) * 0.8; for (let i = 0; i < 12; i++) e -= (e - E * Math.sin(e) - m) / (1 - E * Math.cos(e)); return e; };
    const halley = (m, out) => { const e = kepler(((m + Math.PI) % TAU + TAU) % TAU - Math.PI), r = 17.83 * (1 - E * Math.cos(e)), f = 2 * Math.atan2(Math.sqrt(1 + E) * Math.sin(e / 2), Math.sqrt(1 - E) * Math.cos(e / 2)); return where(far(r), f + (111.3 + 58.4) * RAD, 162.3, 58.4, out); };
    const comet = s.group(s.ball(0.022, 'white', { plain: true })), coma = s.glow('#cfeaff', 0.36, { opacity: 0.85 }); comet.add(coma); now.add(comet);
    const PUFFS = 80, tail = puffs(s, now, PUFFS); // the gas tail points straight away from the Sun, the dust tail lags behind
    const ring = s.tube(Array.from({ length: 160 }, (_, k) => { const e = (k / 160) * TAU; return halley(e - E * Math.sin(e), V()); }), 0.006, '#8fc4ea', { closed: true, plain: true, seg: 320 }); now.add(ring);
    s.label('Halley’s Comet', () => now.visible && p.comet && comet, { side: 'bottom', plain: true });
    let years = START, q = V();
    const drawNow = () => {
      for (const o of orbs) { const a = o.L * RAD + (years / o.T) * TAU; where(far(o.a), a, o.tilt, o.nd, o.g.position); o.head.value = (a / TAU) % 1; }
      halley(((years + 13.89) / 75.3) * TAU, comet.position); const d = comet.position.length(), n = comet.position.clone().normalize(), long = 1.3 / (0.4 + d * 0.5); halley(((years + 13.6) / 75.3) * TAU, q).sub(comet.position).normalize();
      for (let k = 0; k < PUFFS; k++) { const f = ((k >> 1) + 0.5) / (PUFFS / 2), dust = k % 2, w = 0.07 + f * (dust ? 0.17 : 0.07); tail.put(k, ...comet.position.clone().addScaledVector(n, f * long * (dust ? 0.75 : 1.15)).addScaledVector(q, dust * f * f * long * 0.32).toArray(), w, ...(dust ? [1, 0.86, 0.62] : [0.5, 0.75, 1]), 0.5 * (1 - f) ** 1.4); } tail.done();
    };

    // ----- 2. the cloud: grains pulled to the middle; collisions average out their movements -----
    const past = s.add(s.group()), GM = 3, SOFT = 0.25, BINS = 14, N = s.low ? 420 : 760, rand = s.rng(5);
    const grains = s.many('ball', N, 'orange', { r: 0.02, plain: true, seg: 8 }); past.add(grains.mesh);
    const gas = puffs(s, past, N), HUE = [[1, 0.56, 0.2], [0.3, 0.55, 1]]; // every grain carries some glowing gas along: together a cloud
    const heart = sun(s, { r: 0.3 }); past.add(heart);
    const kids = ['mercury', 'venus', 'mars', 'jupiter', 'uranus'].map((name) => { const b = planet(s, name, { r: 1, light: heart }); past.add(b); return { b, r: 1, a: 0, m: 0 }; });
    let P = [], born = false, age = 0, share = 0.5, thick = 1, alive = N, log = [], total = 0; const sums = new Float32Array(BINS * 4);
    const measure = () => { let a = 0, h = 0, r = 0, n = 0; for (const g of P) if (g.on) { n++; if (g.vx * g.z - g.vz * g.x > 0) a++; h += Math.abs(g.y); r += Math.hypot(g.x, g.z); } alive = n; share = n > 8 ? a / n : 1; thick = n > 8 ? h / r : 0; };
    const gather = () => {
      P = []; for (let i = 0; i < N; i++) { let x, y, z; do { x = rand.range(-1, 1); y = rand.range(-1, 1); z = rand.range(-1, 1); } while (x * x + y * y + z * z > 1); x *= 3.9; y *= 3.9; z *= 3.9; const v = Math.sqrt(GM / Math.hypot(x, y, z, 0.4)), w = (p.spin * 1.12 * v) / Math.hypot(x, y, z, 0.4), h = 0.55 * v; P.push({ x, y, z, vx: w * z + h * rand.gauss(), vy: h * rand.gauss() * 0.9, vz: -w * x + h * rand.gauss(), on: true }); }
      born = false; age = 0; total = 0; log = []; for (const k of kids) { k.b.visible = false; k.m = 0; } measure();
    };
    const drift = (dt) => {
      age += dt; sums.fill(0); const bin = (r) => Math.min(BINS - 1, Math.floor((r / 4.6) * BINS)) * 4, w = p.bump ? 1 - Math.exp(-dt * 0.5) : 0;
      for (const g of P) if (g.on) { g.r = Math.hypot(g.x, g.z) + 1e-6; const k = bin(g.r); sums[k]++; sums[k + 1] += (g.vx * g.z - g.vz * g.x) / g.r; sums[k + 2] += (g.vx * g.x + g.vz * g.z) / g.r; sums[k + 3] += g.vy; }
      for (const g of P) if (g.on) {
        const k = bin(g.r), n = sums[k], d2 = g.x * g.x + g.y * g.y + g.z * g.z, f = (-GM / (d2 + SOFT * SOFT) ** 1.5) * dt; g.vx += f * g.x; g.vy += f * g.y; g.vz += f * g.z;
        if (w) { const t = sums[k + 1] / n, o = sums[k + 2] / n; g.vx += ((t * g.z + o * g.x) / g.r - g.vx) * w; g.vz += ((-t * g.x + o * g.z) / g.r - g.vz) * w; g.vy += (sums[k + 3] / n - g.vy) * w; }
        g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; if (d2 < 0.06) { g.on = false; total++; }
        if (born) for (const c of kids) { const e = 0.1 + c.b.scale.x; if ((g.x - c.b.position.x) ** 2 + (g.y - c.b.position.y) ** 2 + (g.z - c.b.position.z) ** 2 < e * e) { g.on = false; c.m++; break; } }
      }
      if (!born && p.bump && thick < 0.07 && alive > 60 && age > 5) { born = true; const r = P.filter((g) => g.on).map((g) => Math.hypot(g.x, g.z)).sort((a, b) => a - b); kids.forEach((c, i) => { c.r = Math.max(r[Math.floor(r.length * [0.08, 0.28, 0.5, 0.72, 0.93][i])], 0.5 + i * 0.16); c.a = i * 2.4; c.b.visible = true; }); }
      if (born) for (const c of kids) { c.a += (Math.sqrt(GM / c.r) / c.r) * dt; c.b.position.set(c.r * Math.cos(c.a), 0, -c.r * Math.sin(c.a)); c.b.scale.setScalar(0.035 + 0.024 * Math.cbrt(c.m)); }
    };
    const paintCloud = () => { const spread = Math.min(1, thick * 1.4), wide = 0.4 + 0.85 * spread, faint = 0.022 + 0.028 * spread; P.forEach((g, i) => { if (!g.on) { grains.hide(i); gas.hide(i); return; } const against = g.vx * g.z - g.vz * g.x > 0 ? 0 : 1; grains.at(i, g.x, g.y, g.z, 1).tint(i, against ? '#6aa5e2' : '#f0a24a'); const h = HUE[against]; gas.put(i, g.x, g.y, g.z, wide, h[0], h[1], h[2], faint); }); grains.done(); gas.done(); heart.scale.setScalar(0.4 + 0.6 * Math.cbrt(total / N)); };

    // ----- 3. the same jump on four worlds -----
    const field = s.add(s.group()); const men = WORLDS.map(([name, g, lon, back], i) => {
      const x = -3.3 + i * 2.2, root = s.group(); root.position.x = x; field.add(root); const globe = planet(s, name.toLowerCase(), { r: BALL }), tip = s.group(globe); if (name !== 'Moon') globe.rotation.y = -Math.PI / 2 - lon * RAD; tip.rotation.x = -back * RAD; tip.position.y = -BALL * (REAL[name.toLowerCase()].flat || 1); root.add(tip); // each stands on a small globe of the world
      const rule = s.group(s.cyl(0.02, 0.4, 'steel', { at: [0, -0.2, 0], seg: 16 })); for (let k = 0; k < 7; k++) rule.add(s.cyl(0.028, 0.5 * M, k % 2 ? 'white' : 'red', { at: [0, (k + 0.5) * 0.5 * M, 0], r: 0, seg: 20, glow: 0.12 })); rule.position.set(-0.6, 0, -0.1); root.add(rule); // a surveyor’s rod: each band is half a metre
      const man = person(s, { h: 1.75 * M, sleeves: 'long', shirt: ['violet', 'orange', 'physics', 'teal'][i] }); root.add(man); const pack = backpack(s); man.joints.body.add(pack);
      // Cloth and hands turn white with the space suit.
      const cloth = ['shirt', 'trousers', 'skin'].map((k) => { const m = man.looks[k], own = m.clone(), parts = []; own.colorNode = m.colorNode; own.normalNode = m.normalNode; own.roughnessNode = m.roughnessNode; man.traverse((o) => { if (o.isMesh && o.material === m && (k !== 'skin' || !o.isSkinnedMesh)) parts.push(o); }); for (const o of parts) o.material = own; return [own, own.color.clone()]; });
      const dress = (suit) => { for (const [m, c] of cloth) m.color.set(suit ? '#e6e8ec' : c); pack.visible = suit; };
      const mark = s.box(0.95, 0.025, 0.03, 'sun', { plain: true }); mark.position.set(0, 0, -0.12); root.add(mark);
      const tag = s.label('', () => field.visible && [x, -0.6, BALL], { side: 'center', plain: true }), top = s.label('', () => field.visible && [x + 0.42, mark.position.y, 0], { side: 'right', tone: 'warn' });
      return { name, g, man, dress, mark, tag, top, best: 0 };
    });
    let tick = 9, again = false; // seconds since the crouch began; keep jumping?
    const speed = () => Math.sqrt((2 * 9.81 * (p.lift / 100) * BODY) / (BODY + p.suit)); // the legs always give the same energy
    const PUSH = 0.55, air = (m) => (2 * speed()) / m.g;
    const pose = (m, bend) => { const J = m.man.joints; m.man.pose({ lLeg: [-bend, 0, 0], rLeg: [-bend, 0, 0], lShin: [bend * 1.9, 0, 0], rShin: [bend * 1.9, 0, 0] }); J.body.position.y = 0.9 - 0.42 * (1 - Math.cos(bend)) - 0.42 * (1 - Math.cos(bend * 0.9)); };
    const jumpAt = () => men.forEach((m) => {
      const t = tick - PUSH, T = air(m), v = speed(), top = (v * v) / (2 * m.g), fly = t > 0 && t < T, h = fly ? v * t - (m.g * t * t) / 2 : 0; m.best = Math.max(m.best, fly && t > T / 2 ? top : h); m.man.position.y = h * M;
      pose(m, t < 0 ? Math.sin(clamp(tick / PUSH, 0, 1) * Math.PI) * 0.9 : fly ? 0.12 : 0.7 * Math.max(0, 1 - Math.abs(t - T - 0.18) / 0.25)); m.man.joints.lArm.rotation.x = m.man.joints.rArm.rotation.x = fly ? -2.4 * Math.min(1, t * 6) * Math.min(1, (T - t) * 6) : 0;
      m.mark.position.y = m.best * M; m.mark.visible = m.best > 0.02; m.top.set(`${fmt(m.best, m.best < 1 ? 2 : 1)} m`); m.top.show(m.best > 0.02);
    });
    const weigh = () => { men.forEach((m) => { m.best = 0; m.tag.set(`${m.name}<br>${fmt((BODY + p.suit) * (m.g / 9.81), 0)} kg`); m.dress(p.suit > 0); }); jumpAt(); };

    const on = (g, f) => () => g.visible && f(), front = (i) => on(field, () => [men[i].man.getWorldPosition(V()).x + 0.1, men[i].man.position.y + 0.95 * M, 0.15]);
    s.anchor('order', on(now, () => orbs[2].g.position)); s.anchor('edge', on(now, () => orbs[7].g.position)); s.anchor('jupiter', on(now, () => orbs[4].g.position)); s.anchor('comet', on(now, () => p.comet && comet.position)); s.anchor('star', on(now, () => [0, 0.2, 0]));
    s.anchor('middle', on(past, () => [0, 0.25, 0])); const seen = {}, follow = (key, ok) => on(past, () => { let g = seen[key]; if (!g?.on || !P.includes(g) || !ok(g) || Math.hypot(g.x, g.y, g.z) > 2.6) g = seen[key] = P.find((e) => e.on && ok(e) && e.z > 0 && Math.hypot(e.x, e.y) > 0.8 && Math.hypot(e.x, e.y, e.z) < 2.1); return g && [g.x, g.y, g.z]; }); // stay with one grain
    s.anchor('grains', follow('grains', () => true)); s.anchor('against', follow('against', (g) => g.vx * g.z - g.vz * g.x < 0)); s.anchor('grown', on(past, () => born && kids[3].b.position));
    s.anchor('moonman', front(0)); s.anchor('martian', front(1)); s.anchor('earthman', front(2)); s.anchor('giant', front(3));
    let clock = 0;
    const tell = () => {
      const gone = Math.max(years - START, 0);
      if (now.visible) { s.read('a', `Year ${Math.floor(2000 + years)}`); s.read('b', p.comet ? '8 planets one way, the comet the other' : 'All 8 planets go the same way'); s.read('c', 'Nearly in one plane: tilted by 7° at most'); s.read('d', `Earth ${fmt(gone, 1)} rounds, Neptune ${fmt(gone / 164.8, 2)}`); }
      else if (past.visible) { s.read('a', alive < 9 ? 'All has fallen into the middle' : born ? 'Planets are growing' : thick < 0.2 ? 'A flat disc' : thick < 0.4 && share > 0.95 ? 'A cloud that gets flatter' : 'A cloud'); s.read('b', alive < 9 ? '—' : `${fmt(share * 100, 0)} % go the same way`); s.read('c', alive < 9 ? '—' : `${fmt(clamp(thick * 100, 0, 100), 0)} % as thick as it is wide`); s.read('d', `${fmt((total / N) * 100, 0)} % of the grains`); }
      else { const v2 = speed() ** 2 / 2; s.read('a', `${fmt((BODY + p.suit) * 0.378, 0)} kg${p.suit ? ', with the suit' : ''}`); s.read('b', `Mars ${fmt(v2 / 3.71, 2)} m, Earth ${fmt(v2 / 9.81, 2)} m`); s.read('c', `Mars ${fmt(air(men[1]), 1)} s, Earth ${fmt(air(men[2]), 1)} s`); s.read('d', `${fmt(9.81 / 3.71, 1)} times as high as at home`); }
    };
    const show = () => { const m = p.mode; now.visible = m === 'planets'; past.visible = m === 'cloud'; field.visible = m === 'jump'; lamp.visible = m !== 'jump'; s.key.position.set(4, 7, 9); s.key.intensity = m === 'jump' ? 2.8 : 0; s.hemi.intensity = m === 'jump' ? 1 : 0.5; if (m === 'cloud' && !P.length) gather(); if (now.visible) drawNow(); if (past.visible) paintCloud(); if (field.visible) weigh(); tell(); };
    return {
      on: { mode: show, comet(v) { comet.visible = tail.mesh.visible = ring.visible = v; tell(); }, spin() { gather(); paintCloud(); tell(); }, bump: tell, lift: weigh, suit: weigh },
      act: {
        cloud() { s.set('mode', 'cloud'); gather(); paintCloud(); tell(); },
        skip() { s.set('mode', 'cloud'); s.set('bump', true); if (p.spin < 0.3) s.set('spin', 0.55); gather(); for (let i = 0; i < 560; i++) { drift(1 / 30); if (i % 10 === 0) { measure(); log.push([share, thick]); } } measure(); paintCloud(); tell(); },
        jump() { s.set('mode', 'jump'); tick = 0; again = true; men.forEach((m) => { m.best = 0; }); },
        reset() { years = START; s.set('pace', 0.4); s.set('spin', 0.55); s.set('bump', true); s.set('lift', 45); s.set('suit', 0); s.set('comet', true); tick = 9; again = false; gather(); show(); },
      },
      update(dt) {
        if (now.visible) { years += dt * p.pace; drawNow(); for (const o of orbs) o.ball.rotateY(dt * (o.i > 3 ? 0.5 : 0.25)); }
        if (past.visible) { drift(dt); paintCloud(); }
        if (field.visible) { tick += dt; if (again && tick > air(men[0]) + PUSH + 1.6) tick = 0; jumpAt(); }
        if ((clock += dt) < 0.12) return; clock = 0; if (past.visible) { measure(); if (log.length < 400) log.push([share, thick]); } tell(); s.lab.redraw();
      },
      chart(ctx, w, h, c) {
        ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; ctx.fillStyle = c.muted; const L = 14, R = w - 14, line = (f, n, colour, y0, y1) => { ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = L + (i / 200) * (R - L), y = y0 + (y1 - y0) * f(i); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); };
        if (p.mode === 'planets') {
          const mid = h / 2 + 6, sc = (w / 2 - 20) / 4.6, X = (v) => w / 2 + v * sc; ctx.fillText('the same planets, seen exactly from the side', L, 12); ctx.fillStyle = c.accent; ctx.globalAlpha = 0.13; ctx.fillRect(L, mid - 9, R - L, 18); ctx.globalAlpha = 1;
          ctx.fillStyle = '#f4bd3c'; ctx.beginPath(); ctx.arc(w / 2, mid, 7, 0, 7); ctx.fill(); for (const o of orbs) { ctx.fillStyle = PLANETS[o.i][7]; ctx.strokeStyle = c.muted; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(X(o.g.position.x), mid - o.g.position.y * sc, 2.5 + o.size * 18, 0, 7); ctx.fill(); ctx.stroke(); }
          if (p.comet) { const y = clamp(mid - comet.position.y * sc, 24, h - 6); ctx.fillStyle = '#4f9bcb'; ctx.beginPath(); ctx.arc(X(comet.position.x), y, 3.5, 0, 7); ctx.fill(); ctx.textAlign = 'center'; ctx.fillText('comet', X(comet.position.x), y - 7); } return;
        }
        if (p.mode === 'cloud') {
          const y0 = h - 16, y1 = 20; ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const v of [0, 0.5, 1]) { ctx.beginPath(); ctx.moveTo(L, y0 + (y1 - y0) * v); ctx.lineTo(R, y0 + (y1 - y0) * v); ctx.stroke(); }
          const n = Math.min(log.length, 201); line((i) => log[i][0], n, '#e08a2e', y0, y1); line((i) => Math.min(1, log[i][1]), n, '#7a57b8', y0, y1); ctx.fillStyle = '#c26d12'; ctx.fillText('share of grains going the same way', L, 12); ctx.fillStyle = '#7a57b8'; ctx.textAlign = 'right'; ctx.fillText('thickness', R, 12); ctx.fillStyle = c.muted; ctx.textAlign = 'left'; ctx.fillText('time →', L, h - 3); return;
        }
        const T = Math.max(air(men[0]) + 0.4, 3), v = speed(), top = (v * v) / 2 / 1.62, X = (t) => L + (t / T) * (R - L), y0 = h - 16; ctx.fillText('height of the jump against time', L, 12); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, y0); ctx.lineTo(R, y0); ctx.stroke();
        men.forEach((m, i) => { const end = air(m); ctx.strokeStyle = ['#8a63c9', '#e08a2e', '#2f6fc4', '#2a9d8f'][i]; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const t = (k / 40) * end, y = y0 - ((v * t - (m.g * t * t) / 2) / top) * (h - 38); if (k) ctx.lineTo(X(t), y); else ctx.moveTo(X(t), y); } ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.textAlign = 'center'; if (i < 3) ctx.fillText(m.name, X(end / 2) + (i === 2 ? 30 : 0), y0 - ((v * v) / 2 / m.g / top) * (h - 38) - 4 + (i === 0 ? 16 : 0)); });
        const t = tick - PUSH; if (t > 0 && t < T) { ctx.strokeStyle = c.accent; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(t), 18); ctx.lineTo(X(t), y0); ctx.stroke(); }
        ctx.fillStyle = c.muted; for (let k = 1; k < T; k++) ctx.fillText(`${k} s`, X(k), h - 3);
      },
    };
  },
};
