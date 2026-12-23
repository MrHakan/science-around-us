// Four looks at the stern of a large tanker. Its propeller as a disc that throws water back (momentum theory with the
// measured thrust curve of the KVLCC2 tanker) and as four wings; vapour on its blades where the pressure falls too low;
// one collapsing bubble beside the metal; and the ship as a mass that has to be stopped or turned (MMG manoeuvring model).
import { fmt, clamp, lerp, label } from '../kit.js';
import { tanker, car, water } from '../sim/props.js';

const RHO = 1025, G = 9.81, KNOT = 0.514444, PI = Math.PI; // kg/m³ · m/s² · m/s
const DIA = 9.86, DISC = (PI * DIA * DIA) / 4, PITCH = 0.721 * DIA, WAKE = 0.35, LESS = 0.22; // the propeller: diameter, area, pitch in m · share of the ship's speed that the water behind the hull already has · thrust lost to suction on the hull
/** Thrust in N at n turns a second, water arriving with va m/s: the open-water curve of the KVLCC2 propeller. */
const thrustOf = (n, va) => RHO * DIA ** 2 * (0.2931 * n * n * DIA * DIA - 0.2753 * n * va * DIA - 0.1385 * va * va);
/** Speed that the water has gained far behind the propeller: thrust = mass of water per second × gain. */
const gainOf = (T, va) => (T > 0 ? -va + Math.sqrt(va * va + (2 * T) / (RHO * DISC)) : -Math.min(va, (-T / (RHO * DISC * Math.max(va, 0.5)))));

export default {
  id: 'propellers',
  label: 'The stern of a tanker under water, with a turning bronze propeller, the rudder and the water that streams through',
  mood: 'sea',
  shadow: 6,
  shade: 0.3,
  camera: { under: true },
  views: {
    home: { from: [-4.6, 1.7, 8.4], at: [-0.75, 0.4, 0.2] },
    wing: { from: [0.2, 0.2, 3.65], at: [0.13, 0.03, 0.9] },
    rudder: { from: [-7.9, 2.5, 5.7], at: [-1.7, 0, 0] },
    quick: { from: [4.4, 1.5, 5.4], at: [-0.5, 0.05, 0] },
    blade: { from: [2.6, 1.5, 3.5], at: [0, 0.45, 0.2] },
    drop: { from: [1.9, 2.3, 6.2], at: [0, 1.05, 0] },
    jet: { from: [0.9, 1.5, 3.0], at: [0, 0.68, 0] },
    metal: { from: [0.8, 3.5, 4.4], at: [0, 0.1, 0.1] },
    stop: { from: [0.3, 7.2, 11.0], at: [0.35, 0, 0.55] },
    race: { from: [-3.4, 2.1, 5.4], at: [-3.1, 0.05, 1.5] },
  },
  params: {
    mode: { label: 'Show', value: 'push', options: [{ value: 'push', label: 'How it pushes', view: 'home' }, { value: 'boil', label: 'Bubbles on the blades', view: 'quick' }, { value: 'drop', label: 'One bubble', view: 'drop' }, { value: 'stop', label: 'Stop or turn', view: 'stop' }] },
    turns: { label: 'Turns of the propeller', min: 0, max: 90, step: 1, value: 73, unit: 'a minute', when: (p) => p.mode === 'push' || p.mode === 'boil' },
    knots: { label: 'Speed of the ship', min: 0, max: 16, step: 0.5, value: 15.5, unit: 'knots', digits: 1, when: (p) => p.mode !== 'drop' },
    helm: { label: 'Rudder', min: -35, max: 35, step: 1, value: 0, unit: '°', when: (p) => p.mode === 'push' },
    cut: { label: 'Cut one blade', value: false, when: (p) => p.mode === 'push' },
    deep: { label: 'Depth of the propeller', min: 5, max: 16, step: 0.5, value: 6, unit: 'm', digits: 1, when: (p) => p.mode === 'boil' },
    near: { label: 'Distance from the metal', min: 1.1, max: 2.5, step: 0.1, value: 1.5, unit: '× its radius', digits: 1, when: (p) => p.mode === 'drop' },
    hold: { label: 'Stop at the jet', value: false, when: (p) => p.mode === 'drop' },
    press: { label: 'Pressure of the water', min: 50, max: 300, step: 10, value: 100, unit: 'kPa', when: (p) => p.mode === 'drop' },
    worn: { label: 'Wear', min: 0, max: 100, step: 1, value: 8, unit: '%', when: (p) => p.mode === 'drop' },
    order: { label: 'Order from the bridge', value: 'none', options: [{ value: 'none', label: 'Keep going' }, { value: 'coast', label: 'Stop the engine' }, { value: 'astern', label: 'Full astern' }, { value: 'turn', label: 'Rudder hard over' }], when: (p) => p.mode === 'stop' },
  },
  actions: { again: { label: 'Start again', primary: true } },
  readouts: { a: 'Now', b: { push: 'Force', boil: 'Force', drop: 'The jet', stop: 'Force' }, c: { push: 'Water', boil: 'Pressure', drop: 'Pressure', stop: 'Mass' }, d: { push: 'Result', boil: 'Result', drop: 'The metal', stop: 'Result' } },
  notes: {
    blade: { title: 'A twisted wing', text: 'Near the hub the blade moves slowly and stands steep. At the tip it is fast and lies flat.' },
    jet: { title: 'Water thrown back', text: 'The stream gets faster and thinner behind the propeller. The ship is pushed the other way.' },
    vapour: { title: 'Cold steam', text: 'Here the pressure is so low that sea water boils without being warm.' },
    wall: { title: 'Bronze', text: 'Large propellers are usually cast from nickel aluminium bronze. The pits are drawn too large.' },
    bubble: { title: 'Nearly empty', text: 'The bubble holds only thin water vapour. Nothing inside can resist the water around it.' },
    tanker: { title: 'Drawn to scale', text: 'The ship is 320 metres long. One square of the grid measures one kilometre.' },
    car: { title: 'A car at the same speed', text: 'Its road is drawn 100 times larger than the sea. It stops within about five metres.' },
  },
  anchors: ['section', 'lift', 'arrives', 'thrust', 'flap', 'tip', 'jetTip', 'above', 'pit', 'halt', 'ahead', 'aside'],
  chart: { height: 180, label: 'Speed and pressure of the water along the axis; lowest pressure on the blades; size of the bubble; or speed of the ship along its way' },

  build(s) {
    const { p } = s, scenes = { push: stern(s, 'push'), drop: collapse(s), stop: manoeuvre(s) }; scenes.boil = scenes.push;
    return {
      on: {
        mode(v) { for (const m of Object.values(scenes)) m.root.visible = m === scenes[v]; scenes[v].start?.(v); },
        cut: () => scenes.push.start(p.mode), near: () => scenes.drop.start(), press: () => scenes.drop.start(), worn: () => scenes.drop.wear(), order: () => scenes.stop.start(), knots: () => { if (p.mode === 'stop') scenes.stop.start(); },
      },
      act: { again() { if (scenes[p.mode].again) scenes[p.mode].again(); else for (const [k, v] of Object.entries({ turns: 73, knots: 15.5, helm: 0, cut: false, deep: 6 })) s.set(k, v); } },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, p.mode === 'stop' ? 0.2 : 0.05), t); },
      chart(...a) { scenes[p.mode].chart(...a); },
    };
  },
};

/** White thread with a thickness of its own at every point: .set([[x, y, z, radius], …]) with n + 1 points. */
function smoothRope(s, n, sides = 8) {
  const g = new s.THREE.BufferGeometry(), P = new Float32Array((n + 1) * sides * 3), Q = new Float32Array(P.length), I = []; for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + ((j + 1) % sides); I.push(a, b, a + sides, b, b + sides, a + sides); }
  g.setAttribute('position', new s.THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new s.THREE.BufferAttribute(Q, 3)); g.setIndex(I); const mesh = s.mesh(g, '#eef8fb', { rough: 0.35, side: 'double', cast: false }); mesh.frustumCulled = false; const d = new s.THREE.Vector3(), u = new s.THREE.Vector3(), v = new s.THREE.Vector3();
  return { mesh, set(pts) { for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], [x, y, z, r] = pts[i]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u.set(1, 0, 0).addScaledVector(d, -d.x).normalize(); v.crossVectors(d, u); for (let j = 0; j < sides; j++) { const w = (j / sides) * PI * 2, c = Math.cos(w), q = Math.sin(w), k = (i * sides + j) * 3; for (const [m, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const l = u[e] * c + v[e] * q; Q[k + m] = l; P[k + m] = [x, y, z][m] + l * r; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } };
}
/** The same number of points every time: a crowd of copies must not change its size once it has been drawn. */
const padded = (pts, n) => [...pts.slice(0, n), ...Array(Math.max(0, n - pts.length)).fill(pts.at(-1))];

// ---------- the propeller ----------

const R = 1.3, U = DIA / 2 / R; // radius in scene units · metres per scene unit: 3.79
const table = (tab, x) => { if (x <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) return lerp(tab[i - 1][1], tab[i][1], (x - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0])); return tab.at(-1)[1]; };
const CHORD = [[0.15, 0.36], [0.3, 0.45], [0.5, 0.545], [0.65, 0.57], [0.8, 0.53], [0.9, 0.44], [0.96, 0.31], [1, 0.05]]; // width of a blade, in radii
/** A point of a blade that points up. q: radius (0–1), a: 0 leading … 1 trailing edge, n: distance from the pitch surface towards the bow, in radii. */
function onBlade(q, a, n) {
  const c = table(CHORD, q), phi = Math.atan(PITCH / DIA / (PI * q)), l = (0.5 - a) * c, th = -0.34 * Math.max(0, q - 0.35) ** 1.6 * 1.6 + (l * Math.cos(phi) - n * Math.sin(phi)) / q, x = l * Math.sin(phi) + n * Math.cos(phi) - 0.09 * q;
  return [x * R, q * R * Math.cos(th), q * R * Math.sin(th)];
}
const thick = (a) => 5 * (0.2969 * Math.sqrt(a) - 0.126 * a - 0.3516 * a * a + 0.2843 * a ** 3 - 0.1015 * a ** 4), camber = (a) => 4 * a * (1 - a);
/** Skin of a blade: side +1 towards the bow (suction side), −1 towards the stern (pressure side). */
const face = (q, a, side, fat = 1) => { const c = table(CHORD, q), t = (0.1 - 0.075 * q) * fat; return camber(a) * 0.032 * fat * c + side * thick(a) * t * (0.6 + 0.4 * c); }; // fat: the cut blade is drawn thicker

function bladeGeometry(THREE, from, to, nq, na, cap, fat = 1) {
  const P = [], I = [], loop = na * 2, row = (q) => { for (let j = 0; j < loop; j++) { const u = j / na, side = u <= 1 ? 1 : -1, w = u <= 1 ? u : 2 - u, a = 0.5 - 0.5 * Math.cos(PI * w); P.push(...onBlade(q, a, face(q, a, side, fat))); } };
  for (let i = 0; i <= nq; i++) row(lerp(from, to, to === 1 ? 1 - (1 - i / nq) ** 1.5 : i / nq)); for (let i = 0; i < nq; i++) for (let j = 0; j < loop; j++) { const a = i * loop + j, b = i * loop + ((j + 1) % loop); I.push(a, a + loop, b, b, a + loop, b + loop); }
  if (cap) { const o = P.length / 3; row(to); for (let j = 0; j < na; j++) { const a = o + j, b = o + j + 1, c = o + ((loop - j) % loop), d = o + loop - j - 1; I.push(a, b, c, b, d, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function propeller(s) {
  const { THREE } = s, g = s.group(), whole = bladeGeometry(THREE, 0.15, 1, s.low ? 14 : 30, s.low ? 9 : 18), blades = [], bronze = { rough: 0.3, metal: 0.8, side: 'double' };
  for (let i = 0; i < 4; i++) { const b = s.mesh(whole, 'gold', bronze); const h = s.group(b); h.rotation.x = (i * PI) / 2; g.add(h); blades.push(h); }
  const short = s.group(s.mesh(bladeGeometry(THREE, 0.15, 0.7, 16, 24, false, 2), 'gold', bronze)), lid = bladeGeometry(THREE, 0.699, 0.7, 1, 24, true, 2); short.add(s.mesh(lid, '#ff9a3d', { side: 'double', rough: 0.7, metal: 0, glow: 0.25 })); short.rotation.x = PI / 2; g.add(short);
  g.add(s.lathe([[0, -0.62], [0.07, -0.6], [0.14, -0.5], [0.185, -0.34], [0.215, -0.2], [0.24, 0], [0.245, 0.2], [0.23, 0.3], [0, 0.3]], 'gold', { rot: [0, 0, -PI / 2], rough: 0.3, metal: 0.8 })); // boss with its cap
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; g.add(s.cyl(0.018, 0.03, 'iron', { at: [-0.35, Math.cos(a) * 0.155, Math.sin(a) * 0.155], rot: [0, 0, PI / 2] })); }
  g.blades = blades; g.short = short; return g;
}

/** Skin of the ship's stern: the narrow end around the shaft, and the wide counter above the propeller. */
const EDGE = [[-1.6, 1.2], [-1.0, 0.9], [-0.34, 0.52], [0, 0.42], [0.34, 0.52], [1.0, 1.0], [1.4, 0.95], [1.75, 0.45], [1.98, -0.45], [2.18, -1.45], [2.42, -2.45], [2.8, -2.9], [4.6, -3.15]];
function hullSkin(s, opts, name, y0, y1) {
  const nx = s.low ? 24 : 54, ny = s.low ? 18 : 44, P = [], I = [], far = 5.4;
  for (const sd of [1, -1]) { const o = P.length / 3; for (let j = 0; j <= ny; j++) { const y = lerp(y0, y1, j / ny), e = table(EDGE, y), up = clamp((y - 0.9) / 1.7, 0, 1), wide = lerp(2.5, 3.3, up * up * (3 - 2 * up)) * clamp((y + 1.62) / 0.5, 0.02, 1) ** 0.4, long = lerp(3.6, 1.9, up); for (let i = 0; i <= nx; i++) { const x = lerp(e, far, (i / nx) ** 1.8), d = x - e, boss = 0.27 * Math.exp(-((y / 0.3) ** 2)) * Math.min(1, d * 6) * Math.exp(-d * 0.6); P.push(x, y, sd * Math.max(i ? 0.004 : 0, wide * (1 - Math.exp(-d / long)) ** 0.95 + boss)); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; if (sd > 0) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return s.mesh(g, name, { side: 'double', ...opts });
}

const BOIL = 1.7, SKY = 101.3; // kPa: pressure at which cold sea water boils, and that of the air
/** Share of the blade's width, from the leading edge, where the water boils. q: radius, up: height of that spot above the shaft in m, n: turns a second. Also gives the lowest pressure in kPa. */
function vapour(q, up, n, va, deep, load) {
  const w = 2 * PI * n * q * (DIA / 2), dyn = (0.0005 * RHO) * (w * w + va * va), still = SKY + (RHO * G * (deep - up)) / 1000, dip = (0.08 + load) * clamp((q - 0.25) / 0.5, 0, 1) * (1 + 0.2 * clamp((up / DIA) * 2, 0, 1)); // depth of the suction, chosen; more in the slow water at the top
  const low = still - dip * dyn; return [low, low >= BOIL ? 0 : clamp(((BOIL - low) / (dip * dyn)) * 1.25, 0, 0.92)]; // suction falls off towards the trailing edge
}

function stern(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), rand = s.rng(6), prop = propeller(s); root.add(prop);
  const solid = s.group(hullSkin(s, { rough: 0.75 }, '#9c3f30', -1.6, 3.4), hullSkin(s, { rough: 0.5 }, '#26384c', 3.4, 4.6)), ghost = hullSkin(s, { opacity: 0.1, rough: 0.4, cast: false, receive: false }, '#9c3f30', -1.6, 4.0); root.add(solid, ghost);
  root.add(s.cyl(0.13, 2.6, 'steel', { at: [1.6, 0, 0], rot: [0, 0, PI / 2] }), s.lathe([[0.3, 0], [0.31, 0.16], [0.25, 0.24]], 'iron', { at: [0.62, 0, 0], rot: [0, 0, PI / 2] }));
  // Zinc blocks that rust in place of the hull, and the rudder: a hollow wing on its horn.
  for (const [x, y] of [[1.5, 0.75], [1.9, 0.75], [1.5, -0.8], [1.9, -0.8]]) { solid.add(s.box(0.2, 0.07, 0.05, 'zinc', { at: [x, y, table([[1.5, 0.52], [1.9, 0.78]], x)] })); }
  const flap = s.group(), foil = (c, t, k) => Array.from({ length: 25 }, (_, i) => { const u = i / 24, a = 0.5 - 0.5 * Math.cos(PI * u); return [k * a * c, thick(a) * t]; }), wing = (c, t) => { const f = foil(c, t, -1); return [...f, ...f.slice(1, -1).reverse().map(([a, b]) => [a, -b])]; };
  flap.add(s.extrude(wing(1.75, 0.27), 3.0, '#9c3f30', { rot: [-PI / 2, 0, 0], at: [0.5, 0.05, 0], rough: 0.7, bevel: 0.01 })); flap.position.set(-1.85, 0, 0); root.add(flap, s.extrude(wing(1.75, 0.3), 0.7, '#9c3f30', { rot: [-PI / 2, 0, 0], at: [-1.35, 1.95, 0], rough: 0.7 }));
  for (const y of [-0.95, -0.2, 0.55]) flap.add(s.box(1.3, 0.012, 0.29, '#7d3227', { at: [-0.05, y, 0], r: 0 }));
  const top = s.surface(s.low ? 20 : 60, s.low ? 14 : 40, 26, 18, 'water', { opacity: 0.3, rough: 0.15, cast: false, receive: false }); root.add(top);
  // Grains that show the water: those that go through the propeller, and some beside it.
  const N = s.low ? 300 : 640, dots = s.many('ball', N, 'white', { r: 0.026, rough: 0.5, cast: false, seg: 2 }), flat = new THREE.Quaternion(), lean = new THREE.Quaternion(), ahead = new THREE.Vector3(0, 0, 1); root.add(dots.mesh); const D = Array.from({ length: N }, (_, i) => ({ x: 0, q: i < N * 0.84 ? Math.sqrt(rand()) : 1.05 + rand() * 0.4, a: rand() * 6.283, z: 0, left: 0, all: 1 })), slowT = s.tone('#7fc4e0'), fastT = s.tone('#ffb347'), mixT = new THREE.Color();
  const forward = s.arrow('good', { r: 0.075 }), back = [0, 1, 2].map(() => { const a = s.arrow('orange', { r: 0.045 }); root.add(a); return a; }), side = s.arrow('good', { r: 0.06 }); root.add(forward, side);
  const lines = s.many('ball', 180, '#a9dcf0', { r: 0.011, cast: false, seg: 2 }), LN = Array.from({ length: 180 }, (_, i) => [rand(), [-0.42, -0.28, -0.17, -0.08, 0.02, 0.1, 0.19, 0.3, 0.44][i % 9]]); root.add(lines.mesh); // water that passes the cut blade, seen from the blade
  const meets = s.arrow('sky', { r: 0.026 }), lift = s.arrow('good', { r: 0.03 }), part = s.arrow('warn', { r: 0.024 }), swing = s.arrow('white', { r: 0.028 }); root.add(meets, lift, part, swing);
  const pushing = () => root.visible && p.mode === 'push', boiling = () => root.visible && p.mode === 'boil';
  s.label('push on the ship', () => pushing() && !p.cut && forward.visible && forward.tip, { side: 'top', tone: 'good' }); s.label('water', () => pushing() && !p.cut && back[0].visible && Math.abs(p.helm) < 3 && back[0].tip, { side: 'top', tone: 'orange' }); s.label('push on the stern', () => pushing() && !p.cut && side.visible && side.tip, { side: 'top', tone: 'good' });
  s.label('water arrives', () => pushing() && p.cut && meets.visible && [meets.tip.x + 0.06, meets.tip.y - 0.14, meets.tip.z], { side: 'right', tone: 'accent' }); s.label('lift', () => pushing() && p.cut && lift.visible && lift.tip, { side: 'top', tone: 'good' }); s.label('forward', () => pushing() && p.cut && part.visible && part.tip, { side: 'right', tone: 'warn' }); s.label('blade moves', () => pushing() && p.cut && swing.visible && swing.tip, { side: 'left', plain: true });
  // Vapour: a white skin on the bow side of each blade, bubbles that break off behind it, and a thread from every tip.
  const nq = 12, na = 7, sheets = [0, 1, 2, 3].map(() => { const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < nq; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((nq + 1) * (na + 1) * 3), 3)); g.setIndex(I); const m = s.mesh(g, 'white', { opacity: 0.92, rough: 0.35, side: 'double', cast: false }); m.frustumCulled = false; root.add(m); return m; });
  const NB = s.low ? 160 : 360, foam = s.many('ball', NB, 'white', { r: 0.05, rough: 0.3, opacity: 0.85, cast: false }), F = Array.from({ length: NB }, () => ({ age: 9, x: 0, r: 0, a: 0, k: 1 })), threads = [0, 1, 2, 3].map(() => { const a = smoothRope(s, 90); root.add(a.mesh); return a; }); root.add(foam.mesh);
  s.anchor('blade', () => pushing() && !p.cut && [0.05, Math.cos(angle % (PI / 2) - 0.5) * 0.95, Math.sin(angle % (PI / 2) - 0.5) * 0.95 + 0.05]); s.anchor('jet', () => pushing() && !p.cut && [-3.0, 0.62, 0.45]); s.anchor('thrust', () => root.visible && forward.visible && [2.0, 0, 1.95]); s.anchor('flap', () => root.visible && [-1.75, -0.7, 0.2]);
  s.anchor('section', () => root.visible && [-0.02, 0.02, 0.92]); s.anchor('lift', () => root.visible && lift.visible && [lerp(lift.position.x, lift.tip.x, 0.6), lerp(lift.position.y, lift.tip.y, 0.6), lift.tip.z]); s.anchor('arrives', () => root.visible && [lerp(meets.position.x, meets.tip.x, 0.4), lerp(meets.position.y, meets.tip.y, 0.4), 0.95]);
  s.anchor('vapour', () => boiling() && [0.12, R * 0.86, 0.1]); s.anchor('tip', () => boiling() && [-1.3, R * 0.93, 0]);
  let angle = 0, now = {}, clock = 1, shift = 0;
  const flow = () => { const n = p.turns / 60, va = p.knots * KNOT * (1 - WAKE), T = thrustOf(n, va), w = gainOf(T, va); return { n, va, T, w, mass: RHO * DISC * Math.max(0, va + w / 2) }; };
  const speed = (x) => now.va + (now.w / 2) * (1 - x / Math.sqrt(R * R + x * x)); // vortex-tube form of the actuator disc; the bow lies at +x
  return {
    root,
    start(m) { const cut = m === 'push' && p.cut; prop.short.visible = cut; prop.blades.forEach((b, i) => { b.visible = !(cut && i === 1); }); solid.visible = m !== 'boil'; ghost.visible = m === 'boil'; if (cut) angle = 0; for (const o of [meets, lift, part, swing]) o.visible = false; for (const o of [dots.mesh, forward, side, ...back]) o.visible = m === 'push' && !cut; dots.mesh.visible = m === 'push' && !cut; lines.mesh.visible = cut; for (const o of sheets) o.visible = m === 'boil'; foam.mesh.visible = m === 'boil'; if (m !== 'boil') for (const o of threads) o.mesh.visible = false; clock = 1; },
    update(dt, t) {
      now = flow(); const cut = p.mode === 'push' && p.cut; if (!cut) angle += 2 * PI * now.n * dt; prop.rotation.x = angle; flap.rotation.y = -(p.mode === 'push' ? p.helm : 0) * (PI / 180);
      const deep = p.mode === 'boil' ? p.deep : 15; shift += (deep - shift) * (shift ? Math.min(1, dt * 4) : 1); const Y = Math.min(4.35, shift / U); top.set((x, z) => Y + 0.03 * Math.sin(x * 1.3 + t * 1.2) + 0.03 * Math.sin(z * 1.7 - t));
      if (p.mode === 'push') {
        const vd = Math.max(0.05, now.va + now.w / 2), turn = Math.tan(p.helm * 0.62 * (PI / 180));
        D.forEach((d, i) => {
          // Each grain lives for a second or two and then starts at a new place, so that they stay evenly spread whatever the speed.
          const wide = (x) => Math.min(1.7, Math.sqrt(vd / Math.max(0.05, speed(x)))); d.left -= dt; if (d.left < 0 || d.x < -4.9) { let x; do x = 3.4 - rand() * 8.2; while (d.q < 1.01 && rand() * 2.9 > wide(x) ** 2); d.x = x; d.a = rand() * 6.283; d.all = d.left = 0.7 + rand() * 1.4; d.z = x < -1.7 ? (-1.7 - x) * turn : 0; }
          const v = d.q > 1.01 ? now.va : Math.max(0.02, speed(d.x)); d.x -= (v / U) * dt; if (d.x < 0 && d.q < 1) d.a += dt * now.n * 0.55; if (d.x < -1.7) d.z += (v / U) * dt * turn * (d.q < 1.02 ? 1 : 0.4);
          const r = d.q * R * (d.q > 1.01 ? 1 : wide(d.x)), a = Math.min(1, 4 * Math.min(d.left, d.all - d.left) / d.all) * (d.q > 1.01 ? 0.7 : 1);
          if (cut || a < 0.02) dots.hide(i); else dots.turn(i, d.x, Math.cos(d.a) * r, Math.sin(d.a) * r + d.z, [a * (1 + v * 0.32), a, a], flat).tint(i, mixT.copy(slowT).lerp(fastT, clamp((v - now.va) / 4.5, 0, 1)));
        }); dots.done();
        const F1 = (now.T * (1 - LESS)) / 1e6; if (!cut) { forward.set([1.9 - (F1 < 0 ? -0.1 : 0), 0, 1.9], [1.9 + F1 * 0.62, 0, 1.9]); back.forEach((a, i) => { const y = [0.85, 0, -0.85][i], l = 0.19 * (now.va + now.w); a.set([-2.95, y * 0.8, turn * 0.7], [-2.95 - l, y * 0.8, turn * (0.7 + l)]); }); const f = 0.5 * RHO * 112.5 * (1.09 * (now.va + now.w * 0.8)) ** 2 * 2.747 * Math.sin((p.helm * PI) / 180) / 1e6; side.visible = false; if (Math.abs(p.helm) > 2) side.set([-1.9, 1.05, -Math.sign(f) * 0.25], [-1.9, 1.05, -Math.sign(f) * 0.25 - f * 0.5]); now.side = f; }
        for (const a of [meets, lift, part, swing]) a.visible = false;
        if (cut) { // the section at 0.7 of the radius, seen from outside: bow to the right, the blade moves down
          const wr = 2 * PI * now.n * 0.7 * (DIA / 2), ax = now.va + now.w / 2, be = Math.atan2(ax, wr), phi = Math.atan(PITCH / DIA / (PI * 0.7)), W = Math.hypot(ax, wr), c = table(CHORD, 0.7) * R, z = 0.7 * R + 0.03, lead = [Math.sin(phi) * c * 0.5 - 0.08, -Math.cos(phi) * c * 0.5], dir = [-Math.sin(be), Math.cos(be)], k = 0.036;
          meets.set([lead[0] - dir[0] * (0.12 + W * k), lead[1] - dir[1] * (0.12 + W * k), z], [lead[0] - dir[0] * 0.08, lead[1] - dir[1] * 0.08, z]); const L = Math.max(0, W * W * (phi - be) * 0.021), o = [0.0, 0.1]; if (W > 0.5) { lift.set([...o, z + 0.02], [o[0] + Math.cos(be) * L, o[1] + Math.sin(be) * L, z + 0.02]); part.set([o[0], o[1], z + 0.02], [o[0] + Math.cos(be) * L, o[1], z + 0.02]); swing.set([-0.62, 0.35, z], [-0.62, 0.35 - wr * 0.02, z]); }
          now.angle = ((phi - be) * 180) / PI;
          const along = [-Math.sin(phi), Math.cos(phi)], up = [Math.cos(phi), Math.sin(phi)], turn2 = 2 * (phi - be), off = [Math.cos(turn2) * along[0] - Math.sin(turn2) * along[1], Math.sin(turn2) * along[0] + Math.cos(turn2) * along[1]], LE = [Math.sin(phi) * c * 0.5 - 0.075, -Math.cos(phi) * c * 0.5];
          LN.forEach((q, i) => { q[0] += (W / U) * dt * 0.035 * (q[1] > 0 ? 1.12 : 0.94); if (q[0] > 1) q[0] -= 1; const u = -1 + q[0] * 3.1, h = q[1], v = clamp(u, 0, 1), bulge = Math.sign(h) * 0.085 * Math.exp(-Math.abs(h) * 5) * Math.sin(PI * clamp((u + 0.35) / 1.7, 0, 1)) + camber(v) * 0.04 * c; let x = LE[0] + along[0] * v * c, y = LE[1] + along[1] * v * c; if (u < 0) { x += dir[0] * u * c; y += dir[1] * u * c; } if (u > 1) { x += off[0] * (u - 1) * c; y += off[1] * (u - 1) * c; } lines.turn(i, x + up[0] * (h * 0.9 + bulge), y + up[1] * (h * 0.9 + bulge), z + 0.01, W > 0.5 ? [1, 3.4, 1] : 0, lean.setFromAxisAngle(ahead, u < 0 ? be : u > 1 ? phi + turn2 : phi)); }); lines.done();
        }
      } else {
        const load = clamp((now.T / (RHO * now.n * now.n * DIA ** 4 || 1)) / 1.0, 0, 0.3); let worst = 999, most = 0;
        sheets.forEach((m, b) => { const th = angle + (b * PI) / 2, at = m.geometry.attributes.position; let any = 0; for (let i = 0; i <= nq; i++) { const q = 0.42 + 0.565 * (i / nq), [low, L] = vapour(q, q * (DIA / 2) * Math.cos(th), now.n, now.va, p.deep, load); worst = Math.min(worst, low); any = Math.max(any, L); for (let j = 0; j <= na; j++) { const a = 0.01 + L * (j / na), pt = onBlade(q, a, face(q, a, 1) + 0.004 + 0.045 * L * Math.sin(PI * Math.min(1, 0.15 + (0.85 * j) / na)) * (0.85 + 0.15 * Math.sin(i * 2.1 + j * 1.7 + t * 23))), c = Math.cos(th), sn = Math.sin(th); at.setXYZ(i * (na + 1) + j, pt[0], pt[1] * c - pt[2] * sn, pt[1] * sn + pt[2] * c); } } m.visible = any > 0.012; at.needsUpdate = true; m.geometry.computeVertexNormals(); most = Math.max(most, any);
          const size = clamp(any * 1.8, 0, 1), pts = []; if (size > 0.03) for (let i = 0; i <= 90; i++) { const u = (i / 90) * (0.35 + 0.65 * size), b2 = u * 6.6, x = -0.12 - (b2 * (now.va + now.w)) / U / Math.max(0.3, now.n * 2 * PI), a = th - 0.42 - b2, r = R * (0.97 - 0.06 * clamp(b2, 0, 1)); pts.push([x, Math.cos(a) * r, Math.sin(a) * r, (0.012 + 0.032 * size) * (1 - (i / 90) ** 3) * (1 + 0.28 * Math.sin(b2 * 9 - t * 13))]); }
          threads[b].mesh.visible = pts.length > 0; if (pts.length) threads[b].set(pts); });
        now.low = worst; now.part = most;
        F.forEach((f, i) => { f.age += dt * 1.6; if (f.age > 1) { const b = i % 4, th = angle + (b * PI) / 2, q = 0.62 + 0.36 * rand(), L = vapour(q, q * (DIA / 2) * Math.cos(th), now.n, now.va, p.deep, load)[1]; if (L > 0.04) { const pt = onBlade(q, L, face(q, L, 1) + 0.03); f.x = pt[0]; f.r = Math.hypot(pt[1], pt[2]); f.a = Math.atan2(pt[2], pt[1]) + th; f.age = rand() * 0.2; f.k = 0.4 + rand() * L; } } if (f.age < 1) { f.x -= ((now.va + now.w / 2) / U) * dt; f.a += now.n * 0.9 * dt; foam.at(i, f.x, Math.cos(f.a) * f.r, Math.sin(f.a) * f.r, f.k * (1 - f.age ** 3)); } else foam.hide(i); }); foam.done();
      }
      if ((clock += dt) < 0.1) return; clock = 0;
      if (p.mode === 'push') {
        const slip = now.n > 0 ? 1 - now.va / (now.n * PITCH) : 0, eff = now.va > 0.05 && now.T > 0 ? 2 / (1 + Math.sqrt(1 + now.T / (0.5 * RHO * DISC * now.va * now.va))) : 0;
        s.read('a', `${fmt(p.turns)} turns a minute at ${fmt(p.knots, 1)} knots`); s.read('b', cut ? `The water meets the blade at ${fmt(now.angle, 1)}°` : Math.abs(p.helm) > 2 ? `Forward ${fmt(now.T / 1e6, 1)} MN, sideways ${fmt(Math.abs(now.side || 0), 1)} MN` : now.T >= 0 ? `Thrust ${fmt(now.T / 1e6, 1)} MN` : `The propeller holds back with ${fmt(-now.T / 1e6, 1)} MN`); s.read('c', `${fmt(now.mass / 1000)} t each second, ${now.w >= 0 ? `${fmt(now.w, 1)} m/s faster` : `${fmt(-now.w, 1)} m/s slower`}`); s.read('d', now.T <= 0 ? 'No push' : `Slip ${fmt(slip * 100)} %; ${eff ? `at best ${fmt(eff * 100)} % of the power moves the ship` : 'the ship is held at the quay'}`);
      } else { s.read('a', `${fmt(p.turns)} turns a minute, tips at ${fmt(2 * PI * now.n * (DIA / 2) * 3.6)} km/h`); s.read('b', `Thrust ${fmt(now.T / 1e6, 1)} MN`); s.read('c', `Around the propeller ${fmt(SKY + (RHO * G * p.deep) / 1000)} kPa`); s.read('d', now.part > 0.02 ? `Boils on up to ${fmt(now.part * 100)} % of a blade’s width` : `No bubbles: at least ${fmt(Math.max(0, now.low))} kPa everywhere`); }
    },
    chart(ctx, w, h, c) {
      const small = { size: 11 }, L = 62, Rr = 14, B = 26; if (!now.n && now.n !== 0) return;
      const curve = (pts, color, width = 2.6, dash = []) => { ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); ctx.setLineDash([]); };
      if (p.mode === 'push') {
        const mx = (x) => L + ((3.4 - x) / 7.4) * (w - L - Rr), T0 = 12, h1 = (h - T0 - B - 12) / 2, my = (v) => T0 + h1 - (clamp(v, 0, 13) / 13) * h1, py = (q) => T0 + h1 + 12 + h1 / 2 - (clamp(q, -32, 32) / 32) * (h1 / 2), X = Array.from({ length: 75 }, (_, i) => 3.4 - i * 0.1);
        ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const y of [my(0), py(0)]) { ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(w - Rr, y); ctx.stroke(); } ctx.fillStyle = c.muted; ctx.globalAlpha = 0.25; ctx.fillRect(mx(0) - 3, T0, 6, h - T0 - B); ctx.globalAlpha = 1;
        curve(X.map((x) => [mx(x), my(speed(x))]), c.accent); const pr = (x) => { const v = speed(x), v0 = x > 0 ? now.va : now.va + now.w; return (0.5 * RHO * (v0 * v0 - v * v)) / 1000; }; curve(X.filter((x) => x > 0.001).map((x) => [mx(x), py(pr(x))]).concat([[mx(0), py(pr(1e-9))], [mx(0), py(pr(-1e-9))]], X.filter((x) => x < -0.001).map((x) => [mx(x), py(pr(x))])), c.warn);
        label(ctx, `speed of the water: ${fmt(now.va, 1)} → ${fmt(now.va + now.w, 1)} m/s`, L + 6, T0 + 10, { ...small, color: c.accent }); label(ctx, 'pressure: lower in front, higher behind', L + 6, T0 + h1 + 22, { ...small, color: c.warn }); label(ctx, 'm/s', L - 6, T0 + 10, { ...small, color: c.muted, align: 'right' }); label(ctx, '±32 kPa', L - 6, py(0) + 4, { ...small, color: c.muted, align: 'right' }); label(ctx, 'propeller', mx(0), h - 8, { ...small, color: c.muted, align: 'center' }); label(ctx, 'bow', L, h - 8, { ...small, color: c.muted }); label(ctx, 'behind the ship →', w - Rr, h - 8, { ...small, color: c.muted, align: 'right' }); return;
      }
      const T0 = 14, hi = 260, lo = -140, mx = (v) => L + ((v - 20) / 70) * (w - L - Rr), my = (v) => T0 + ((hi - clamp(v, lo, hi)) / (hi - lo)) * (h - T0 - B), va = now.va, line = Array.from({ length: 36 }, (_, i) => { const r = 20 + i * 2, n = r / 60, load = clamp(thrustOf(n, va) / (RHO * n * n * DIA ** 4), 0, 0.3); let m = 999; for (let k = 0; k <= 6; k++) m = Math.min(m, vapour(0.6 + k * 0.065, (0.6 + k * 0.065) * (DIA / 2), n, va, p.deep, load)[0]); return [r, m]; });
      ctx.fillStyle = c.bad; ctx.globalAlpha = 0.1; ctx.fillRect(L, my(BOIL), w - L - Rr, my(lo) - my(BOIL)); ctx.globalAlpha = 1; ctx.strokeStyle = c.rule; for (const v of [200, 100, 0, -100]) { ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(w - Rr, my(v)); ctx.stroke(); label(ctx, `${v < 0 ? '−' : ''}${Math.abs(v)} kPa`, L - 6, my(v) + 4, { ...small, color: c.muted, align: 'right' }); } for (const v of [30, 50, 70, 90]) label(ctx, String(v), mx(v) - (v === 90 ? 8 : 0), h - 10, { ...small, color: c.muted, align: 'center' });
      curve(line.map(([r, m]) => [mx(r), my(m)]), c.accent); const i = clamp((p.turns - 20) / 2, 0, 34.99), k = Math.floor(i), y = lerp(line[k][1], line[k + 1][1], i - k); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(Math.max(20, p.turns)), my(y), 5.5, 0, 7); ctx.fill(); label(ctx, 'lowest pressure on the blades', L + 8, my(BOIL) - 8, { ...small, color: c.accent }); label(ctx, 'here the water boils', L + 8, my(BOIL) + 16, { ...small, color: c.bad }); label(ctx, 'turns a minute', mx(60), h - 10, { ...small, color: c.muted, align: 'center' });
    },
  };
}

// ---------- one bubble beside the metal ----------

// Shapes of an empty bubble that collapses near a flat wall, calculated beforehand with the boundary integral method (potential flow, no surface
// tension). For three distances of its middle from the wall, in radii: 15 moments of 21 points [r, z], three base-36 digits each, in thousandths of the radius.
// time: moments in units of R·√(ρ/Δp). jet: speed of the jet at impact in units of √(Δp/ρ). Plesset and Chapman (1971) found 13 for a bubble that touches the wall and 17 at 1.5 radii.
const FALL = [
  { near: 1.1, jet: 12.4, time: [0, 0.15, 0.29, 0.41, 0.53, 0.63, 0.73, 0.81, 0.881, 0.942, 0.991, 1.029, 1.056, 1.072, 1.078], data: '00002s04c03408l0450cm05t0gc0830jn0ax0mh0e80or0hy0qf0lz0rg0q80rs0uk0rg0yw0qf1350or1760mh1aw0jn1e70gc1h10cm1jb08l1kz04c1m00001mc00002s04b03408j0450ci05t0g70840jg0ax0m90e80oi0hx0q60lx0r60q50rj0ug0r70yr0q712z0ok16z0mb1ao0ji1dy0g71gs0cj1j108j1kp04b1lp0001m200002s04803408c0450c805u0fs0850iy0az0ln0e80nu0hv0ph0ls0qh0pw0qt0u40qj0yc0pk12h0nz16e0ls1a10j21da0fv1g10c91ia08c1jx0481kx0001l900002t0440350830460bt05w0f70870i80b00kt0e70mw0hr0og0lj0pg0pj0pt0tn0pk0xq0oo11r0n615l0l31940ig1ca0fd1f00bw1h60831is0441jr0001k300002t03x03507q0460b805x0ee0890h70b10jl0e50lk0hk0n20l70o00p00oe0sx0o70wv0ne10p0m014e0k217t0hl1av0eo1dh0bc1fm07q1h603x1i40001ig00002u03q03607b0480al05z0dj08b0g30b10ia0e10k30hb0lh0ks0me0oe0mt0s40mo0vu0lz0zi0kq1310ix16b0gm1990dw1bs0ar1du07c1fc03q1g90001gk00002w03h03706s04909s0610ce08b0eo0ay0gn0du0i90gw0ji0k50kd0nj0ks0qz0kp0ug0k40xw0j11170hg14a0fd1730cv19i0a01bg06u1cw03h1ds0001e300002y03703a06804c08y0630ba08a0da0at0f00dj0gg0ge0hk0jf0ic0mk0iq0pr0iq0sy0i90w50hb0z80fx1240e314r0bu17209718x06b1ab0371b60001bg00003102w03d05m04f0800640a10870br0ak0d90d20eh0fp0fg0ig0g40lb0gh0o70gi0r40g50u00fd0wt0e70zh0cm11x0am14308b15u05p17602x17z00018900003702k03j04x04j06y06408o0810a50a50be0cd0cf0eq0d80h60dt0jo0e50m80e60os0dw0rc0da0tu0cb0w80az0yf09a10d07a11z05013602k13x00014600003g02503s04404o05t06207807p08g09i09h0bf0ad0df0b20fh0bl0hl0bw0jq0bz0lx0bu0o30be0q70am0s909j0u40830vr06c0x104b0xv0260y80000ya00003v01t04603g05004u06805z07o06z09807u0av08k0ck0940eb09k0g309t0hx09w0js09q0lm09b0ne08k0p307f0qj05u0rf0410r802n0pz01j0oj0000nk00004i01m04u03105q04706x05508a05z09q06n0b90770ct07m0eg07w0g307y0hr07s0je0790kz0690mb04o0mj03o0l80390jm02v0hz02a0gf01e0f00000e600005801g05m02o06i03o07n04h08x0550a905p0bo0640d506e0em06g0g50690hm05m0iz04a0jc03n0hz03l0gh03h0ey0380dh02t0c10270an01c09e00008q00005r01d06402h06z03e08204409a04q0ak0570bx05j0da05p0ep05n0g40560hg03y0hu03k0gi03n0f303o0do03i0ca0380aw02r09j02508901a07400006j' },
  { near: 1.5, jet: 16.2, time: [0, 0.14, 0.27, 0.39, 0.51, 0.61, 0.7, 0.77, 0.845, 0.898, 0.947, 0.985, 1.011, 1.028, 1.032], data: '0000dw04c0e808l0f90cm0gx0gc0j70jn0m10mh0pc0or0t20qf0x30rg11c0rs15o0rg1a00qf1e90or1ia0mh1m00jn1pb0gc1s50cm1uf08l1w304c1x40001xg0000dz04b0eb08j0fc0cj0h00g70ja0jh0m30ma0pe0ok0t30q70x30r811a0rk15m0r819x0q81e40ok1i40mb1lt0ji1p40g71rx0cj1u708j1vu04b1wv0001x70000e80480ek08c0fl0c90h90fu0ji0j20ma0ls0pj0nz0t50pm0x20qm1170qy15f0qm19n0pn1ds0o11hp0lu1lc0j31ok0fw1rc0ca1tk08d1v60481w60001wi0000em0430ez0830fz0bu0hn0fb0ju0id0mk0l00pq0n40t90op0x20pn1110q01550pp1980os1d80n81h10l41kk0ih1np0fd1qe0bw1sk0831u50431v40001vg0000f803w0fk07o0gl0b90i70ei0kd0he0n00jv0q10lv0te0nd0x00oa10t0om14q0od18m0ni1cg0m21g30k21jg0hk1mh0em1p10bb1r407p1sn03w1tl0001tw0000fy03o0ga0790ha0al0iv0dm0ky0gb0nh0im0qd0kh0tk0lv0wz0mr10k0n31490mv17y0m31bk0kr1f00iw1i70gk1l20ds1ni0ao1pi07a1qy03p1ru0001s50000gt03f0h506q0i409t0jn0cm0ln0f30o10h70qr0iw0tq0k60wy0kz10a0lb13p0l41750kf1ai0j71dq0hi1gq0fd1jf0ct1lq09x1nl06s1oy03f1pt0001q30000hq0360i20680iz0920kf0bn0mb0dw0ol0ft0r40hd0tx0ij0ww0ja0zz0jl1360jf16c0it19h0hq1ch0g61f90e71hs0bv1jy0971lp06a1mz0361nr0001o10000j202u0jc05k0k70820lj0ac0n90cb0pb0e00rm0fd0u40gd0ws0h10zk0hb12e0h61580gn1810fp1aq0ec1d80cm1fi0ak1hg0871j205l1k802u1ky0001l70000kc02i0km04x0ld0750ml0950o40aw0py0cc0s10dj0u90ee0wm0ez0z30f711m0f31450en16m0dt1900cn1b90b51da09c1f10791gh04y1hj02j1i70001if0000lx0250m50460ms0620nt07r0p40970qo0ag0sg0bg0uc0c60wc0cn0yf0cu10k0cr12p0cd14t0bo16u0ap18r09f1ah07w1bz0651d70471e40251eo0001eu0000nq01p0nw03b0od04t0p50660q607d0rd08d0sr0960u809s0vt0a70xh0ad0z50ac10u0a112i09i14408q15m07o16z06f18404y18z03d19k01p19v00019y0000pk0190po02i0q003n0qj04p0r905m0s406e0t40710u707j0vd07v0wl0810xv0810z407t10d07e11k06p12n05s13i04m13z03d13x02813c01712m0001270000rj00y0rl01v0rt02q0s703j0sp0480tc04s0u30590ux05k0vt05q0wr05p0xp05h0ym04x0zd0410zn03b0z202y0y602n0xa0280wg01o0vo00x0v40000uw0000s900u0sb01m0si02e0st0330t903p0tt0470ug04k0v704s0vz04v0wt04o0xm0450y803f0y00360x80320we02v0vm02k0uu0240u501j0tk00t0t60000t2' },
  { near: 2.5, jet: 41, time: [0, 0.14, 0.26, 0.38, 0.48, 0.58, 0.66, 0.74, 0.809, 0.863, 0.906, 0.941, 0.966, 0.981, 0.986], data: '00015o04c16008l1710cm18p0gc1az0jn1dt0mh1h40or1ku0qf1ov0rg1t40rs1xg0rg21s0qf2610or2a20mh2ds0jn2h30gc2jx0cm2m708l2nv04c2ow0002p800015v04b16708i1770ci18v0g71b40jh1dy0ma1h80ok1kx0q71ox0r71t40rk1xf0r721q0q725y0ok29x0ma2dm0jh2gw0g72jq0ci2lz08i2nm04b2on0002oz00016c04816o08c17o0c919a0fv1bi0j21e90lt1hh0o11l30pn1p00qn1t50qz1xd0qn21l0pn25p0o129m0lu2d80j32gg0fv2j70c92lf08c2n10482o10002od00017504317g08218f0bt1a00fa1c50ie1et0l11hx0n61lf0oq1p70po1t60q01x90po21b0oq25a0n62920l22ck0if2fo0fb2ic0bu2kh0822m10432n00002nb00018303w18e07p19c0bb1au0em1cw0hl1fh0k41ig0m51ls0nn1pf0oj1t80ou1x40ok2100nn24t0m628f0k52bs0hm2er0en2hb0bb2jd07p2kv03w2ls0002m300019d03o19o0781aj0am1bz0dq1dx0gi1gc0iw1j50ks1mb0m61pp0n11ta0nc1wy0n220m0m72470kt27l0ix2aq0gj2dj0dr2fy0an2hw0792jb03o2k60002kg0001ap03f1az06r1bt09x1d50cu1ez0ff1h90hm1jv0je1mt0kp1q00lh1tc0lr1wr0li2070kq23j0jf26q0ho29o0fg2ca0cv2ej09x2gd06r2hp03f2ii0002is0001ce0341cn0661de0911en0bo1gb0e11ie0g01kt0hm1nh0it1qe0jj1tf0js1wj0jk1zo0iu22q0ho25m0g228b0e22ap0bp2cr0912ef0662fm0342gd0002gm0001ea02s1ei05h1f70821gb0ae1ht0ch1jo0e91lt0fo1o70gq1qs0hd1ti0hl1wa0he1z20gr21s0fq24e0eb26s0cj28x0af2ar0822c905i2dc02s2e00002e80001g802g1gf04t1h10711i00931jb0aw1ky0cg1mu0dp1oy0el1r70f51tl0fc1w00f61yg0en20t0dq2330ci2570ay27209428p0722a004t2ay02g2bj0002bq0001i70231ie0431iw0601jq07r1kv09a1m90am1nv0bo1pn0cf1rl0cw1tm0d21vo0cx1xr0cg1zs0bp21q0an23i09b25407r26i06027m04328g02328y0002940001kh01o1km03a1l104s1lo0671ml07f1np08h1oz09c1qe09y1ry0ab1tk0ag1v80ac1wv09y1yi09c20108i21h07g22r06723v04t24r03a25e01o25t00025x0001mv0171my02d1n803h1np04i1oc05f1p40671q106t1r207a1s507k1tb07o1ui07l1vp07c1ww06v1y00691z005g1zx04j20o03i21a02d21q01721z0002220001p900p1pb01d1pg0211po02n1q00371qf03p1qw0441rg04f1s204o1sq04s1te04s1u304n1us04d1ve03y1vy03e1wd02q1wl0211wl01d1wg00p1w90001w70001qt00d1qu00q1qw0131r001f1r501q1rc0201rl0291rv02g1s602k1sj02l1sw02g1t80241t70201su01x1sh01q1s601f1rz0131rt00q1rp00d1rn0001rn' },
].map((f) => ({ ...f, at: (k, i) => { const o = (k * 21 + i) * 6; return [parseInt(f.data.slice(o, o + 3), 36) / 1000, parseInt(f.data.slice(o + 3, o + 6), 36) / 1000]; } }));
const MM = 1e-3; // radius of the bubble: 1 mm

function collapse(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), M = 21, SEG = s.low ? 20 : 40;
  // The metal: a cut-out piece of a blade. Its surface wears from polished to spongy.
  const n = s.low ? 60 : 120, W = 6.4, D = 4.2, rand = s.rng(21), skin = s.surface(n, Math.round(n * 0.66), W, D, 'gold', { rough: 0.32, metal: 0.8 }); root.add(skin); skin.material = skin.material.clone(); const polished = skin.material.color.clone(), dull = s.tone('#6f5a34'); const pits = Array.from({ length: 330 }, () => { const a = rand() * 6.283, r = 2.7 * Math.sqrt(rand()); return [Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.72, 0.05 + 0.17 * rand() ** 2, rand()]; });
  const body = [s.box(W, 0.5, 0.03, 'gold', { at: [0, -0.3, D / 2 - 0.016], r: 0, rough: 0.55 }), s.box(0.03, 0.5, D, 'gold', { at: [W / 2 - 0.016, -0.3, 0], r: 0, rough: 0.55 }), s.box(0.03, 0.5, D, 'gold', { at: [-W / 2 + 0.016, -0.3, 0], r: 0, rough: 0.55 }), s.box(W, 0.03, D, 'gold', { at: [0, -0.55, 0], r: 0 })]; root.add(...body);
  let hits = []; const wear = () => { const w = p.worn / 100; skin.material.roughness = 0.32 + 0.5 * Math.min(1, w * 1.6); skin.material.metalness = s.low ? 0.2 : 0.8 - 0.45 * w; skin.material.color.copy(polished).lerp(dull, 0.55 * w); const list = [...pits.filter((q) => q[3] < w * 1.05).map(([x, z, r, k]) => [x, z, r * (0.7 + 0.8 * w), (0.45 + k) * r * (0.7 + 0.9 * w)]), ...hits]; skin.set((x, z) => { let y = 0; const e = Math.min(W / 2 - Math.abs(x), D / 2 - Math.abs(z)); for (const [a, b, r, d] of list) { const u = ((x - a) ** 2 + (z - b) ** 2) / (r * r); if (u < 3) y += -d * (1 - 0.5 * u) * Math.exp(-1.6 * u); } return -0.02 * w + y * clamp(e * 5, 0, 1); }); };
  // The bubble, cut open at the front: its back half, its edge, and the water that rushes in.
  const g = new THREE.BufferGeometry(), P = new Float32Array(M * (SEG + 1) * 3), I = []; for (let i = 0; i < M - 1; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
  const shell = s.mesh(g, '#cfeaf5', { side: 'double', rough: 0.12, opacity: 0.93, cast: true }); shell.frustumCulled = false; root.add(shell); const front = new THREE.BufferGeometry(), Q = new Float32Array(P.length); front.setAttribute('position', new THREE.BufferAttribute(Q, 3)); front.setIndex(I); const veil = s.mesh(front, 'glass', { side: 'double', opacity: 0.16, rough: 0.05, cast: false }); veil.frustumCulled = false; root.add(veil);
  const rimA = s.rope(M - 1, 'white', { r: 0.018, cast: false }), rimB = s.rope(M - 1, 'white', { r: 0.018, cast: false }); root.add(rimA.bodies.mesh, rimA.joints.mesh, rimB.bodies.mesh, rimB.joints.mesh);
  const rush = [[0], [5], [-5], [10], [-10], [15], [-15], [20]].map(([k]) => { const a = s.arrow('orange', { r: 0.03 }); root.add(a); return [k, a]; });
  const bits = s.many('ball', 90, '#e6f6fc', { r: 0.05, rough: 0.2, cast: false }), BT = Array.from({ length: 90 }, () => [rand() * 6.283, rand(), rand()]), wave = s.ring(1, 0.012, 'white', { rot: [-PI / 2, 0, 0], plain: true, opacity: 0.6, seg: 60 }), wave2 = s.ring(1, 0.012, 'white', { plain: true, opacity: 0.6, arc: PI, seg: 60 }), flash = s.glow('white', 1.1, { opacity: 0 }); wave.material = wave.material.clone(); wave2.material = wave2.material.clone(); root.add(bits.mesh, wave, wave2, flash);
  s.label('jet of water', () => root.visible && f > 0.86 && f < 1 && jetTop() && [0.06, jetTop() + 0.42, 0.05], { side: 'right', tone: 'orange' }); s.label('2 mm', () => root.visible && f < 0.4 && [1.12, p.near, 0], { side: 'right', plain: true }); s.label('about 50,000 times slower than real', () => root.visible && [0, -0.62, D / 2], { side: 'bottom', plain: true });
  s.anchor('bubble', () => root.visible && f < 0.97 && [0.75 * now[10][0], now[10][1], 0.35]); s.anchor('jetTip', () => root.visible && [0, now[M - 1][1] + 0.02, 0.05]); s.anchor('above', () => root.visible && [0, now[M - 1][1] + 0.5, 0]); s.anchor('pit', () => root.visible && [px, 0.02, pz]); s.anchor('wall', () => root.visible && [-1.15, 0.0, 0.95]);
  const jetTop = () => now[M - 1][1] + 0.1;
  let clock = 0, f = 0, stage = 0, now = Array.from({ length: M }, () => [0, 1]), last = now, tick = 1, px = 0, pz = 0, struck = false;
  /** Outline at the share f of the collapse, between the calculated distances and moments. */
  const outline = (q) => { const a = p.near <= 1.5 ? 0 : 1, u = a ? (p.near - 1.5) : (p.near - 1.1) / 0.4, [A, B] = [FALL[a], FALL[a + 1]], K = 14 * (1 - Math.sqrt(1 - clamp(q, 0, 1))), k = Math.min(13, Math.floor(K)), v = K - k; return Array.from({ length: M }, (_, i) => { const at = (F2) => { const x = F2.at(k, i), y = F2.at(k + 1, i); return [lerp(x[0], y[0], v), lerp(x[1], y[1], v)]; }, x = at(A), y = at(B); return [lerp(x[0], y[0], u), lerp(x[1], y[1], u)]; }); };
  const jet = () => { const a = p.near <= 1.5 ? 0 : 1, u = a ? p.near - 1.5 : (p.near - 1.1) / 0.4; return lerp(FALL[a].jet, FALL[a + 1].jet, u) * Math.sqrt((p.press * 1000) / RHO); }, lasts = () => { const a = p.near <= 1.5 ? 0 : 1, u = a ? p.near - 1.5 : (p.near - 1.1) / 0.4; return lerp(FALL[a].time[14], FALL[a + 1].time[14], u) * MM * Math.sqrt(RHO / (p.press * 1000)); }; // m/s · seconds
  const size = (o) => { let V = 0; for (let i = 1; i < M; i++) V += PI * ((o[i][0] + o[i - 1][0]) / 2) ** 2 * (o[i][1] - o[i - 1][1]); return Math.cbrt(Math.max(0, V) / ((4 / 3) * PI)); };
  const start = () => { clock = 0; struck = false; };
  return {
    root, start, wear() { hits = []; wear(); }, again: start,
    update(dt, t) {
      const T = lasts() * 50000, grow = 0.7; clock = p.hold ? Math.min(clock + dt, grow + T * 0.9965) : clock + dt; f = clock < grow ? 0 : Math.min(1, (clock - grow) / T); stage = clock - grow - T; // seconds after the jet has struck
      const k = clock < grow ? Math.sin((clock / grow) * (PI / 2)) : 1; last = now; now = outline(f); if (k < 1) now = now.map(([r, z]) => [r * k, p.near + (z - p.near) * k]);
      const alive = stage < 0; shell.visible = veil.visible = alive; rimA.show(alive); rimB.show(alive);
      if (alive) { for (let i = 0, a = 0, b = 0; i < M; i++) for (let j = 0; j <= SEG; j++) { const th = (j / SEG) * PI, [r, z] = now[i]; P[a++] = Math.cos(th) * r; P[a++] = z; P[a++] = -Math.sin(th) * r; Q[b++] = Math.cos(th) * r; Q[b++] = z; Q[b++] = Math.sin(th) * r; } g.attributes.position.needsUpdate = front.attributes.position.needsUpdate = true; g.computeVertexNormals(); front.computeVertexNormals(); rimA.set(now.map(([r, z]) => [r, z, 0.004])); rimB.set(now.map(([r, z]) => [-r, z, 0.004])); }
      // Arrows of the inflow: as long as the skin of the bubble is fast at that place.
      rush.forEach(([k2, a]) => { const i = Math.abs(k2), sd = k2 < 0 ? -1 : 1, q = Math.min(1, f + 0.012), next = outline(q), dx = ((next[i][0] - now[i][0]) / 0.012) * sd, dz = (next[i][1] - now[i][1]) / 0.012, v = Math.hypot(dx, dz); if (!alive || f < 0.02 || v < 0.05 || (i === 0 && p.near < 1.3) || (f > 0.93 && (i === 15 || i === 5))) { a.visible = false; return; } const l = Math.min(0.85, 0.16 + v * 0.17), ux = dx / v, uz = dz / v; a.set([sd * now[i][0] - ux * (l + 0.05), now[i][1] - uz * (l + 0.05), 0.05], [sd * now[i][0] - ux * 0.05, now[i][1] - uz * 0.05, 0.05]); });
      // After the impact: a ring of tiny bubbles, a pressure wave, and one more pit.
      const hard = clamp((2.1 - p.near) / 0.8, 0, 1); if (stage >= 0 && !struck) { struck = true; if (hard > 0) { hits.push([px, pz, 0.13, 0.07 * hard * Math.sqrt(p.press / 100)]); if (hits.length > 24) hits.shift(); wear(); } s.announce('The bubble has collapsed.'); }
      const zc = outline(1)[10][1], a = stage >= 0 ? stage : 9; BT.forEach(([th, u, v], i) => { const r = (0.1 + 0.55 * Math.min(1, a * 1.6) ** 0.5) * (0.75 + 0.5 * u) , y = Math.max(0.04, lerp(zc, zc * 0.45, Math.min(1, a)) + (v - 0.5) * 0.22); if (a < 1.8) bits.at(i, Math.cos(th) * r, y, Math.sin(th) * r, (1 - a / 1.8) * (0.5 + u)); else bits.hide(i); }); bits.done();
      const e = Math.min(1, a / 0.9); wave.visible = wave2.visible = a < 0.9; wave.position.set(0, Math.max(0.05, zc), 0); wave2.position.set(0, Math.max(0.05, zc), 0); wave.scale.setScalar(0.1 + e * 2.6); wave2.scale.setScalar(0.1 + e * 2.6); wave.material.opacity = wave2.material.opacity = 0.7 * (1 - e); flash.position.set(0, Math.max(0.1, zc), 0.1); flash.material.opacity = a < 0.25 ? 0.8 * (1 - a / 0.25) : 0;
      if (stage > 3.2) start();
      if ((tick += dt) < 0.1) return; tick = 0; const us = lasts() * 1e6;
      s.read('a', f < 1 ? `${fmt(f * us)} of ${fmt(us)} millionths of a second` : 'Collapsed'); s.read('b', p.near < 2.1 ? `About ${fmt(Math.round(jet() / 10) * 10)} m/s towards the metal` : 'It ends far from the metal'); s.read('c', `${fmt(p.press)} kPa outside, almost nothing inside`); s.read('d', p.worn < 15 ? 'Still smooth' : p.worn < 55 ? 'The surface becomes rough' : 'Deep holes, like a sponge');
    },
    chart(ctx, w, h, c) {
      const L = 62, Rr = 16, T0 = 14, B = 26, us = lasts() * 1e6, top = 160, mx = (v) => L + (v / top) * (w - L - Rr), my = (v) => T0 + (1 - v / 1.05) * (h - T0 - B), small = { size: 11 };
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const v of [0, 0.5, 1]) { ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(w - Rr, my(v)); ctx.stroke(); label(ctx, `${fmt(v, 1)} mm`, L - 6, my(v) + 4, { ...small, color: c.muted, align: 'right' }); } for (const v of [0, 50, 100, 150]) label(ctx, String(v), mx(v), h - 10, { ...small, color: c.muted, align: 'center' });
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2.8; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40; ctx[i ? 'lineTo' : 'moveTo'](mx(q * us), my(size(outline(q)))); } ctx.stroke(); if (f < 1) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(f * us), my(size(now)), 5.5, 0, 7); ctx.fill(); }
      label(ctx, 'radius of the bubble', L + 8, my(0.3), { ...small, color: c.accent }); label(ctx, 'millionths of a second', mx(125), h - 10, { ...small, color: c.muted, align: 'center' });
    },
  };
}

// ---------- stopping and turning ----------

// The tanker KVLCC2 at full load: 320 m long, 312,600 m³. Coefficients of its hull, propeller and rudder from Yasukawa and Yoshimura (2015).
const SHIP = { L: 320, d: 20.8, m: RHO * 312600, xG: 11.2, wet: 27194 }, Q0 = 0.5 * RHO * SHIP.L ** 2 * SHIP.d, MX = 0.022 * Q0, MY = 0.223 * Q0, IZ = SHIP.m * (0.25 * SHIP.L) ** 2 + 0.011 * 0.5 * RHO * SHIP.L ** 4 * SHIP.d + SHIP.xG ** 2 * SHIP.m;
const ASTERN = 1.5e6; // N: pull of the propeller when it runs backwards; chosen for a fixed propeller at about two thirds of its turns
/** Drag of the full-size hull in N: friction line, a form factor of 1.2 and a little roughness. */
const holds = (u) => 0.5 * RHO * SHIP.wet * u * Math.abs(u) * ((1.2 * 0.075) / (Math.log10(Math.max(1e6, (Math.abs(u) * SHIP.L) / 1.19e-6)) - 2) ** 2 + 0.0002);
const steady = (u) => { let lo = 0, hi = 3; for (let i = 0; i < 40; i++) { const n = (lo + hi) / 2; if ((1 - LESS) * thrustOf(n, u * (1 - WAKE)) < holds(u)) lo = n; else hi = n; } return hi; };

/** The track after an order, one point every four seconds: [seconds, x, y, heading, speed] in metres. */
function track(order, v0) {
  const out = [], n = steady(v0), dt = 0.5, L = SHIP.L, d = SHIP.d, m = SHIP.m; let x = 0, y = 0, head = 0, u = v0, v = 0, r = 0, del = 0;
  for (let i = 0; i <= 7200; i++) {
    const t = i * dt; if (i % 8 === 0) out.push([t, x, y, head, Math.hypot(u, v)]); if (order !== 'none' && u < 0.12) { out.push([t, x, y, head, 0]); break; } if (Math.abs(head) > 2.05 * PI) break;
    if (order !== 'turn') { const T = order === 'none' ? holds(u) : order === 'astern' ? -ASTERN * clamp((t - 60) / 120, 0, 1) : 0; u += ((T - holds(u)) / (m + MX)) * dt; x += u * dt; continue; } // the engine needs a minute to reverse
    del = Math.min(35, del + 1.76 * dt); const D = (del * PI) / 180, W = Math.hypot(u, v), a = v / W, q = (r * L) / W, k = 0.5 * RHO * L * d * W * W, beta = Math.atan2(-v, u), bp = beta + 0.48 * q, wake = 1 - (1 - WAKE) * (1 + (1 - Math.exp(-2 * Math.abs(bp))) * ((bp > 0 ? 1.6 : 1.1) - 1)), J = Math.max(0.02, (u * (1 - wake)) / n / DIA), KT = 0.2931 - 0.2753 * J - 0.1385 * J * J, T = RHO * n * n * DIA ** 4 * KT;
    const X = k * (-0.04 * a * a + 0.002 * a * q + 0.011 * q * q + 0.771 * a ** 4) - holds(u), Y = k * (-0.315 * a + 0.083 * q - 1.607 * a ** 3 + 0.379 * a * a * q - 0.391 * a * q * q + 0.008 * q ** 3), N = k * L * (-0.137 * a - 0.049 * q - 0.03 * a ** 3 - 0.294 * a * a * q + 0.055 * a * q * q - 0.013 * q ** 3);
    const eta = DIA / 15.8, ur = 1.09 * (1 - wake) * u * Math.sqrt(eta * (1 + 0.5 * (Math.sqrt(1 + (8 * KT) / (PI * J * J)) - 1)) ** 2 + 1 - eta), br = beta + 0.71 * q, vr = W * (br < 0 ? 0.395 : 0.64) * br, F = 0.5 * RHO * 112.5 * (ur * ur + vr * vr) * 2.747 * Math.sin(D - Math.atan2(vr, ur));
    const fx = X + (1 - LESS) * T - 0.613 * F * Math.sin(D), fy = Y - 1.312 * F * Math.cos(D), fn = N + (0.5 + 0.312 * 0.464) * L * F * Math.cos(D), c = SHIP.xG * m, A = m + MY, b1 = fy - (m + MX) * u * r, b2 = fn - c * u * r, det = A * IZ - c * c, du = (fx + (m + MY) * v * r + c * r * r) / (m + MX);
    v += ((b1 * IZ - c * b2) / det) * dt; r += ((A * b2 - c * b1) / det) * dt; u += du * dt; head += r * dt; x += (u * Math.cos(head) - v * Math.sin(head)) * dt; y += (u * Math.sin(head) + v * Math.cos(head)) * dt;
  }
  return out;
}

function manoeuvre(s) {
  const { p } = s, root = s.add(s.group()), K = 1000 / 1.75, X0 = -4.6, Z0 = -0.35, FAST = 90; // metres per scene unit · place of the ship when the order is given · seconds of the sea in one second of the lab
  const sea = water(s, { w: 12.4, d: 5.4, h: 0.5, nx: s.low ? 40 : 110, nz: s.low ? 20 : 48, opacity: 0.86, name: '#2f86ad' }); sea.position.set(0.6, 0, -0.45); root.add(sea);
  const lines = s.many(new s.THREE.BoxGeometry(1, 1, 1), 14, '#7fb9d3', { plain: true, cast: false }), q0 = new s.THREE.Quaternion(); root.add(lines.mesh); let k = 0; for (let i = 0; i <= 6; i++) lines.turn(k++, X0 + i * 1.75, 0.032, -0.5, [0.022, 0.004, 4.9], q0); for (let i = -1; i <= 1; i++) lines.turn(k++, 0.65, 0.032, Z0 + i * 1.75, [10.5, 0.004, 0.022], q0); for (; k < 14; k++) lines.hide(k); lines.done();
  const boat = tanker(s, { l: 320 / K }); boat.position.y = 0.0; root.add(boat); for (const i of [1, 2, 3, 4, 5]) s.label(`${i} km`, () => root.visible && [X0 + i * 1.75, 0.03, 1.95], { side: 'top', plain: true });
  const path = s.rope(120, 'yellow', { r: 0.022, cast: false }), olds = { coast: s.rope(60, 'white', { r: 0.01, cast: false }), astern: s.rope(60, 'white', { r: 0.01, cast: false }), turn: s.rope(60, 'white', { r: 0.01, cast: false }) }; root.add(path.bodies.mesh, path.joints.mesh); for (const o of Object.values(olds)) root.add(o.bodies.mesh, o.joints.mesh);
  const flag = s.group(s.cyl(0.014, 0.5, 'white', { at: [0, 0.25, 0] }), s.extrude([[0, 0], [0.26, 0.07], [0, 0.15]], 0.012, 'red', { at: [0.01, 0.33, 0] }), s.ball(0.05, 'orange', { at: [0, 0.03, 0] })); root.add(flag); const gate = s.group(...[-1, 1].map((sd) => s.group(s.cone(0.05, 0.16, 'good', { at: [0, 0.1, sd * 0.32] }), s.cyl(0.06, 0.05, 'good', { at: [0, 0.02, sd * 0.32] })))); gate.position.set(X0 + (15 * 320) / K, 0, Z0); root.add(gate);
  s.label('rule: 15 ship lengths', () => root.visible && p.order === 'astern' && [gate.position.x, 0.2, Z0 - 0.32], { side: 'top', tone: 'good' });
  // A quay in front with a piece of road, 100 times larger: the car brakes from the same speed.
  const ZR = 2.95, road = s.group(); root.add(road); road.add(s.box(12.4, 0.62, 1.05, 'concrete', { at: [0.6, -0.2, ZR] }), s.box(12.4, 0.02, 0.72, '#4c4f52', { at: [0.6, 0.118, ZR], r: 0, rough: 0.95, cast: false }), s.box(12.4, 0.05, 0.06, 'bone', { at: [0.6, 0.13, ZR - 0.47] })); for (let i = 0; i < 16; i++) road.add(s.box(0.42, 0.006, 0.025, 'white', { at: [-5.2 + i * 0.78, 0.131, ZR], r: 0, cast: false }));
  const auto = car(s, { l: 0.72, name: 'red' }); auto.position.set(X0, 0.13, ZR + 0.17); root.add(auto); const mark = s.rope(1, 'black', { r: 0.012, cast: false }); root.add(mark.bodies.mesh, mark.joints.mesh);
  s.label('car, drawn 100 times larger', () => root.visible && [auto.position.x + 0.3, 0.42, ZR], { side: 'top', plain: true }); s.label('90 times faster than real', () => root.visible && [5.4, 0.05, -2.9], { side: 'top', plain: true });
  // The two forces along the ship, to one scale: they are all that can change its speed.
  const pull = s.arrow('good', { r: 0.03 }), slow = s.arrow('orange', { r: 0.03 }); root.add(pull, slow); let force = 0;
  s.label('propeller', () => root.visible && pull.visible && pull.tip, { side: 'top', tone: 'good' }); s.label('drag', () => root.visible && slow.visible && slow.tip, { side: 'top', tone: 'orange' });
  let way = [], T = 0, clock = 1, now = [0, 0, 0, 0, 0], carX = 0, carV = 0, others = {}, key = '';
  const v0 = () => Math.max(0.5, p.knots * KNOT), spot = ([, x, y]) => [X0 + x / K, 0.03, Z0 + y / K];
  const start = () => { way = track(p.order, v0()); T = p.order === 'none' ? -0.0 : 0; carX = 0; carV = v0(); const q = String(p.knots); if (q !== key) { key = q; others = Object.fromEntries(['coast', 'astern', 'turn'].map((o) => [o, track(o, v0())])); } for (const [o, r] of Object.entries(olds)) { const w = others[o], e = Math.max(1, Math.ceil(w.length / 58)); r.set(padded(w.filter((_, i) => i % e === 0 || i === w.length - 1).map(spot).filter((a) => a[0] < 6.6), 61)); r.show(o !== p.order && p.order !== 'none' && o !== 'coast'); } const end = way.at(-1); flag.visible = p.order === 'astern' && end[4] === 0; flag.position.set(...spot(end)); gate.visible = p.order === 'astern'; clock = 1; };
  s.anchor('tanker', () => root.visible && [boat.position.x, 0.06, boat.position.z]); s.anchor('car', () => root.visible && [auto.position.x, 0.28, ZR + 0.2]); s.anchor('halt', () => root.visible && [flag.position.x, 0.4, Z0]); s.anchor('ahead', () => root.visible && [X0 + 3, 0.03, Z0]); s.anchor('aside', () => { const w = others.turn; if (!root.visible || !w) return false; const e = w.find((a) => a[3] >= PI / 2) || w.at(-1); return spot(e); });
  return {
    root, start, again: start,
    update(dt, t) {
      T += dt * FAST; const end = way.at(-1)[0], run = p.order === 'none' ? T % 520 : Math.min(T, end + 1), i = Math.min(way.length - 2, Math.max(0, way.findIndex((a) => a[0] > run) - 1 + (run >= end ? way.length : 0))), a = way[Math.min(i, way.length - 2)], b = way[Math.min(i, way.length - 2) + 1], u = clamp((run - a[0]) / Math.max(0.1, b[0] - a[0]), 0, 1); now = a.map((v, j) => lerp(v, b[j], u));
      const [x, y, z] = spot(now); boat.position.set(Math.min(x, 7.4), y - 0.015, z); boat.visible = x < 6.9; boat.rotation.y = -now[3]; boat.spin(now[4] > 0 && p.order !== 'coast' ? t * (p.order === 'astern' ? -6 : 6) : 0);
      { const dx = Math.cos(now[3]), dz = Math.sin(now[3]), D2 = (holds(now[4]) / 1e6) * 0.42; force = p.order === 'none' ? holds(v0()) / 1e6 : p.order === 'astern' && now[4] > 0 ? (-ASTERN * clamp((run - 60) / 120, 0, 1)) / 1e6 : 0; const F = force * 0.42, on = boat.visible && p.order !== 'turn'; pull.visible = slow.visible = false; if (on && D2 > 0.03) slow.set([x - dx * 0.34, 0.2, z - dz * 0.34], [x - dx * (0.34 + D2), 0.2, z - dz * (0.34 + D2)]); if (on && F > 0.03) pull.set([x + 0.34, 0.2, z], [x + 0.34 + F, 0.2, z]); if (on && F < -0.03) pull.set([x - 0.34, 0.34, z], [x - 0.34 + F, 0.34, z]); }
      const done = way.filter((q) => q[0] <= run), e = Math.max(1, Math.ceil(done.length / 116)), pts = done.filter((_, j) => j % e === 0).map(spot).filter((q) => q[0] < 6.75); if (pts.length && x < 6.75) pts.push([x, 0.03, z]); path.show(pts.length > 1); if (pts.length > 1) path.set(padded(pts, 121));
      sea.set((x2, z2) => 0.012 * Math.sin(x2 * 5 + t * 1.6) + 0.01 * Math.sin(z2 * 6 - t * 1.2 + x2 * 2));
      // Car: 1 scene unit = 5.71 m. It brakes with 7 m/s² after the driver has reacted, in real time.
      if (p.order === 'none') { carX += carV * dt; if (carX > 50) carX = 0; } else if (carV > 0) { carV = Math.max(0, carV - 7 * dt); carX += carV * dt; } auto.position.x = X0 + (carX * 100) / K; mark.show(p.order !== 'none' && carX > 0.3); mark.set([[X0 + 0.02, 0.136, ZR + 0.3], [auto.position.x + 0.02, 0.136, ZR + 0.3]]);
      if ((clock += dt) < 0.1) return; clock = 0; const kn = now[4] / KNOT, way2 = way.filter((q) => q[0] <= run).reduce((d, q, j, l) => (j ? d + Math.hypot(q[1] - l[j - 1][1], q[2] - l[j - 1][2]) : 0), 0);
      s.read('a', p.order === 'none' ? `${fmt(p.knots, 1)} knots, ${fmt(p.knots * 1.852)} km/h` : `${fmt(run / 60, run < 600 ? 1 : 0)} minutes after the order, ${fmt(kn, 1)} knots`); s.read('b', { none: `Propeller and drag both ${fmt(holds(v0()) / 1e6, 1)} MN`, coast: `Drag alone: ${fmt(holds(now[4]) / 1e6, 2)} MN`, astern: `Drag ${fmt(holds(now[4]) / 1e6, 1)} MN, propeller ${fmt((ASTERN * clamp((run - 60) / 120, 0, 1) * (now[4] > 0 ? 1 : 0)) / 1e6, 1)} MN`, turn: 'The rudder turns the ship, its side slows it' }[p.order]); s.read('c', `${fmt(SHIP.m / 1e6)} thousand tonnes in motion`); s.read('d', p.order === 'none' ? 'Steady speed' : now[4] === 0 ? `Stopped after ${fmt(way2 / 1000, 1)} km, ${fmt(way2 / 320)} ship lengths` : `${fmt(way2 / 1000, 1)} km travelled`);
    },
    chart(ctx, w, h, c) {
      const L = 62, Rr = 16, T0 = 14, B = 26, mx = (v) => L + (v / 8) * (w - L - Rr), my = (v) => T0 + (1 - v / 17) * (h - T0 - B), small = { size: 11 }, along = (l) => { let d = 0; return l.map((q, j) => { if (j) d += Math.hypot(q[1] - l[j - 1][1], q[2] - l[j - 1][2]); return [d / 1000, q[4] / KNOT, q[0]]; }); };
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const v of [0, 5, 10, 15]) { ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(w - Rr, my(v)); ctx.stroke(); label(ctx, `${v} knots`, L - 6, my(v) + 4, { ...small, color: c.muted, align: 'right' }); } for (const v of [1, 2, 3, 4, 5, 6, 7]) label(ctx, v === 1 ? '1 km' : String(v), mx(v), h - 10, { ...small, color: c.muted, align: 'center' });
      const names = { coast: 'engine stopped', astern: 'full astern', turn: 'rudder hard over' }; for (const [o, l] of Object.entries(others)) { const pts = along(l).filter((q) => q[0] <= 8), on = o === p.order; ctx.strokeStyle = on ? c.accent : c.muted; ctx.lineWidth = on ? 2.8 : 1.6; ctx.setLineDash(on ? [] : [5, 4]); ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](mx(x), my(y))); ctx.stroke(); ctx.setLineDash([]); const e = pts[Math.floor(pts.length * (o === 'coast' ? 0.92 : o === 'astern' ? 0.62 : 0.8))]; if (e) label(ctx, names[o], mx(e[0]) + (o === 'astern' ? 8 : 0), my(e[1]) + (o === 'turn' ? 16 : o === 'coast' ? -16 : -8), { ...small, color: on ? c.accent : c.muted, align: o === 'coast' ? 'right' : o === 'turn' ? 'center' : 'left' }); }
      if (p.order !== 'none') { const l = along(way), e = [...l].reverse().find((q) => q[2] <= T) || l[0]; if (e[0] <= 8) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(e[0]), my(now[4] / KNOT), 5.5, 0, 7); ctx.fill(); } } ctx.fillStyle = c.bad; ctx.fillRect(mx(0) - 1, my(v0() / KNOT), 3, my(0) - my(v0() / KNOT)); label(ctx, 'car', mx(0) + 7, my(2) , { ...small, color: c.bad });
    },
  };
}
