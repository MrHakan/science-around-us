// Other worlds, four scenes: landscapes to stand in with their real gravity, the ovens of Mercury and Venus, a river that
// builds a delta on Mars, and the rings of Saturn from far away down to the single pieces of ice.
import { fmt, clamp } from '../kit.js';
import { cloud, person, planet, starfield, thermometer } from '../sim/props.js';
import { SCANS, SURFACES, dress } from '../sim/surfaces.js';
import { wobble } from '../sim/shapes.js';

const TAU = Math.PI * 2, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// g in m/s², temperature on the ground in °C, pressure compared with the Earth.
const WORLDS = {
  mercury: { name: 'Mercury', g: 3.7, T: 430, air: 0, tell: 'At noon. At night it is 180 °C below zero' }, venus: { name: 'Venus', g: 8.87, T: 464, air: 91, tell: 'By day, by night and at the poles' },
  mars: { name: 'Mars', g: 3.71, T: -63, air: 0.006, tell: 'On average. A summer noon can reach 20 °C' }, titan: { name: 'Titan, moon of Saturn', g: 1.35, T: -179, air: 1.45, tell: 'So cold that natural gas is liquid' },
  europa: { name: 'Europa, moon of Jupiter', g: 1.31, T: -160, air: 0, tell: 'Under the ice lies an ocean of salt water' },
};
// Venus: 2601 W/m² of sunlight, clouds throw back 76 %. A grey blanket of thickness D keeps the ground at T⁴ = Te⁴ (1 + ¾ D).
const TE = 229, BLANKET = (4 / 3) * ((737 / TE) ** 4 - 1), venusT = (part) => TE * (1 + 0.75 * BLANKET * part) ** 0.25 - 273.15;
// Saturn: pull (km³/s²) and the main rings (km from the centre).
const GMS = 3.7931e7, R_S = 60268, INNER = 74658, OUTER = 136775, ringSpeed = (r) => Math.sqrt(GMS / r);
const AGES = [[0, 3.9], [0.7, 3.5], [0.8, 3.0], [1, 0]], ageOf = (e) => { for (let i = 1; i < AGES.length; i++) if (e <= AGES[i][0]) return mix(AGES[i - 1][1], AGES[i][1], (e - AGES[i - 1][0]) / (AGES[i][0] - AGES[i - 1][0])); return 0; };

export default {
  id: 'other-worlds',
  label: 'An astronaut in the landscapes of other worlds, a river delta on Mars, and the rings of Saturn seen from far and from inside',
  mood: 'night',
  shadow: 7,
  shade: 0,
  camera: { under: false, zoom: [0.35, 2.2] },
  views: {
    home: { from: [1.6, 1.75, 7.4], at: [0.1, 1.45, 0] },
    wide: { from: [-0.6, 2.6, 10.4], at: [0.2, 1.7, 0] },
    oven: { from: [0.2, 2.9, 11], at: [0, 1.75, 0] },
    trapped: { from: [2.6, 1.9, 7.2], at: [2.1, 1.3, 0] },
    river: { from: [1.2, 5.4, 8.6], at: [-0.3, 0.1, 0] },
    delta: { from: [0.9, 1.75, 5.9], at: [-0.75, 0, 0] },
    rover: { from: [3.5, 0.75, 3.5], at: [1.95, 0.22, 1.35], tall: true },
    rings: { from: [0, 2.6, 8.4], at: [0, 0, 0] },
    edge: { from: [0, -0.985, 8.3], at: [0, 0, 0] },
    band: { from: [2.6, 2.2, 3.6], at: [1.5, -0.1, 0.4] },
    near: { from: [0.4, 1.3, 7.2], at: [0, 0.35, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'stand', options: [{ value: 'stand', label: 'Stand on another world', view: 'home' }, { value: 'oven', label: 'Mercury and Venus' }, { value: 'river', label: 'A river on Mars' }, { value: 'rings', label: 'Saturn’s rings' }] },
    world: { label: 'World', value: 'mars', options: Object.entries(WORLDS).map(([value, w]) => ({ value, label: w.name.split(',')[0], view: 'home' })), when: (p) => p.mode === 'stand' },
    air: { label: 'Greenhouse gas on Venus', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'oven' },
    night: { label: 'Night', value: false, when: (p) => p.mode === 'oven' },
    era: { label: 'Time', min: 0, max: 1, step: 0.005, value: 1, format: (v) => (v > 0.985 ? 'today' : `${fmt(ageOf(v), 1)} billion years ago`), when: (p) => p.mode === 'river' },
    cut: { label: 'Cut the delta open', value: false, when: (p) => p.mode === 'river' },
    place: { label: 'Look from', value: 'far', options: [{ value: 'far', label: 'Far away', view: 'rings' }, { value: 'near', label: 'Among the pieces', view: 'near' }], when: (p) => p.mode === 'rings' },
    solid: { label: 'Turn like one solid plate', value: false, when: (p) => p.mode === 'rings' && p.place === 'far' },
  },
  actions: { drop: { label: 'Drop a stone', primary: true }, flow: 'Let the river run', mark: 'Mark a line across the rings', moon: 'Send a moon too close', reset: 'Reset' },
  readouts: { a: { stand: 'You are on', oven: 'Time', river: 'Place', rings: 'You see' }, b: { stand: 'Temperature', oven: 'The ground', river: 'Temperature', rings: 'Temperature' }, c: { stand: 'Air', oven: 'Air of Venus', river: 'Air', rings: 'Size' }, d: { stand: 'Gravity', oven: 'Sunlight taken in', river: 'Water', rings: 'Speed' } },
  notes: {
    visitor: { title: 'You, in a space suit', text: 'Your body stays the same everywhere. What changes is how hard the ground pulls, and whether there is air to breathe.' },
    stone: { title: 'A dropped stone', text: 'It falls with the real pull of this world. The pale one beside it falls as on the Earth.' },
    clouds: { title: 'Bright clouds', text: 'Tiny drops of sulphuric acid. They throw back three quarters of the sunlight before it can reach the ground.' },
    bare: { title: 'Mercury has no air', text: 'Bare rock heats up fast in the Sun and loses all its heat at night. Nothing holds it back.' },
    fan: { title: 'The delta', text: 'A fan of mud and sand that a river dropped where it ran into a lake, in Jezero crater.' },
    robot: { title: 'The rover', text: 'Perseverance landed here in 2021 and explored the delta. It is as large as a car. Drawn much too big here.' },
    ring: { title: 'Rings', text: '280,000 kilometres from edge to edge, but in most places only about ten metres thick.' },
    ice: { title: 'Nearly pure water ice', text: 'Pieces from the size of a sugar cube to that of a house. Neighbours pass each other at millimetres per second.' },
  },
  anchors: ['special', 'horizon', 'mercuryT', 'venusT', 'heat', 'lake', 'channel', 'layers', 'pebbles', 'innerEdge', 'outerEdge', 'line', 'crumbs', 'suitNear', 'thin'],
  chart: { height: 116, label: 'Temperatures of worlds, the greenhouse of Venus, the lake on Mars, or speeds in the rings of Saturn' },

  build(s) {
    const { p } = s, stars = starfield(s, { n: s.low ? 350 : 800, r: 95, size: 0.18, band: true }); s.scene.add(stars);
    const scenes = { stand: stand(s, stars), oven: oven(s), river: river(s), rings: rings(s) };
    const now = () => scenes[p.mode], tell = () => { now().tell(); s.lab.redraw(); };
    const show = () => { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === p.mode; s.scene.fog = null; stars.visible = true; s.key.color.set('#fff6e8'); s.hemi.color.set('#ffffff'); s.key.castShadow = p.mode !== 'rings'; now().show(); tell(); };
    let clock = 0;
    return {
      on: { mode: show, world: show, place: show, air() { tell(); }, night() { tell(); }, era: () => scenes.river.shape(), cut: () => scenes.river.shape(), solid: (v) => scenes.rings.restart(v) },
      act: {
        drop() { s.set('mode', 'stand'); scenes.stand.drop(); }, flow() { s.set('mode', 'river'); s.set('era', 0); scenes.river.run(true); },
        mark() { s.set('mode', 'rings'); s.set('place', 'far'); scenes.rings.restart(true); }, moon() { s.set('mode', 'rings'); s.set('place', 'far'); s.set('solid', false); scenes.rings.send(); },
        reset() { for (const [k, v] of Object.entries({ world: 'mars', air: 100, night: false, era: 1, cut: false, place: 'far', solid: false })) s.set(k, v); scenes.river.run(false); scenes.rings.restart(); show(); },
      },
      update(dt, t) { now().update(dt, t); if ((clock += dt) < 0.1) return; clock = 0; tell(); },
      chart(ctx, w, h, c) { ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; ctx.lineWidth = 1; now().chart(ctx, w, h, c); },
    };
  },
};

// ---------- small tools ----------

const frame = (ctx, w, h, c, L = 48) => { ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, 18); ctx.lineTo(L, h - 18); ctx.lineTo(w - 12, h - 18); ctx.stroke(); return { L, R: w - 12, T: 18, B: h - 18 }; };
const curve = (ctx, n, fx, fy, colour, dash = []) => { ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= n; i++) ctx[i ? 'lineTo' : 'moveTo'](fx(i / n), fy(i / n)); ctx.stroke(); ctx.setLineDash([]); };
const dot = (ctx, x, y, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); };
/** Ground with painted corners and a scan on top. */
function terrain(s, root, [nx, nz, w, d, dense = 1], z0, height, colour, tex, size) {
  const m = s.surface(s.low ? Math.round(nx * 0.6) : nx, s.low ? Math.round(nz * 0.6) : nz, w, d, '#ffffff', { paint: true, rough: 1 }); m.position.z = z0;
  if (dense > 1) { const q = m.geometry.attributes.position, bend = (v, half) => Math.sign(v) * half * Math.abs(v / half) ** dense; for (let i = 0; i < q.count; i++) q.setXYZ(i, bend(q.getX(i), w / 2), 0, bend(q.getZ(i), d / 2)); } // finer near the middle
  m.material = m.material.clone(); m.material.side = s.THREE.FrontSide;
  if (!s.low) dress(m.material, { ...(SCANS[tex] || SURFACES[tex]), size }); m.shape = () => m.set((x, z) => height(x, z + z0), (x, z, y) => colour(x, z + z0, y)); m.shape(); root.add(m); return m;
}
/** Craters: a bowl with a raised rim. list: [x, z, radius, depth]. */
const craters = (list) => (x, z) => { let h = 0; for (const [a, b, r, d] of list) { const q = Math.hypot(x - a, z - b) / r; if (q < 2.2) h += q < 1 ? d * (1.25 * q * q - 1) : d * 0.25 * Math.exp(-(q - 1) * 3.6); } return h; };
function astronaut(s, h = 1.72, suit = '#eceae4') {
  const man = person(s, { h, shirt: suit, trousers: suit, sleeves: 'long', shoes: '#77787a' }), k = h / 1.72, body = man.joints.body, head = man.joints.head, g = { rough: 0.35 };
  const helmet = s.group(s.ball(0.185 * k, 'glass', { opacity: 0.28, cast: false }), s.ring(0.135 * k, 0.026 * k, '#c9cbcd', { rot: [Math.PI / 2, 0, 0], at: [0, -0.14 * k, 0], ...g })); helmet.position.set(0, 0.11 * k, 0.015 * k); head.add(helmet);
  body.add(s.box(0.38 * k, 0.52 * k, 0.19 * k, '#dedcd5', { r: 0.045 * k, at: [0, 0.34 * k, -0.2 * k] }), s.box(0.2 * k, 0.13 * k, 0.07 * k, '#b9bcc0', { r: 0.02 * k, at: [0, 0.32 * k, 0.15 * k] }), s.box(0.05 * k, 0.03 * k, 0.02 * k, 'hot', { at: [-0.05 * k, 0.33 * k, 0.19 * k] }), s.box(0.05 * k, 0.03 * k, 0.02 * k, 'accent', { at: [0.05 * k, 0.33 * k, 0.19 * k] }));
  body.add(s.tube([[0.1 * k, 0.32 * k, 0.17 * k], [0.24 * k, 0.24 * k, 0.12 * k], [0.24 * k, 0.24 * k, -0.08 * k], [0.14 * k, 0.24 * k, -0.17 * k]], 0.014 * k, '#8a8d90')); man.scale.set(1.13 * man.scale.x, man.scale.y, 1.15 * man.scale.z); return man;
}
/** A rover with six wheels, like Perseverance, about l long, driving to +x. .roll(angle) turns the wheels. */
function rover(s, l = 1) {
  const g = s.group(), G = s.group(), w = '#e9e6df', m = '#8f959b'; g.add(G); G.scale.setScalar(l / 3);
  G.add(s.box(1.7, 0.42, 1.15, w, { r: 0.05, at: [0, 1.0, 0] }), s.box(1.78, 0.05, 1.24, '#d4d1c9', { at: [0, 1.23, 0] }), s.box(0.42, 0.09, 0.5, '#b8bdc2', { at: [0.15, 1.3, 0.25] }), s.cyl(0.17, 0.1, w, { at: [-0.35, 1.31, -0.3] }), s.box(0.3, 0.16, 0.3, m, { r: 0.02, at: [0.55, 1.33, -0.3] }));
  G.add(s.cyl(0.2, 0.62, '#4b4e52', { at: [-1.22, 1.12, 0], rot: [0, 0, 0.6] })); for (let i = 0; i < 8; i++) { const f = s.box(0.02, 0.6, 0.16, '#5d6166', { r: 0 }), a = (i / 8) * TAU, q = s.group(f); f.position.set(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25); f.rotation.y = -a + Math.PI / 2; q.position.set(-1.22, 1.12, 0); q.rotation.z = 0.6; G.add(q); }
  const mast = s.group(s.cyl(0.05, 0.85, w, { at: [0, 0.42, 0] }), s.box(0.2, 0.22, 0.5, w, { r: 0.03, at: [0.02, 0.95, 0] }), s.cyl(0.075, 0.05, 'black', { at: [0.13, 0.97, 0], rot: [0, 0, Math.PI / 2] }), s.cyl(0.035, 0.05, 'black', { at: [0.13, 0.95, 0.17], rot: [0, 0, Math.PI / 2] }), s.cyl(0.035, 0.05, 'black', { at: [0.13, 0.95, -0.17], rot: [0, 0, Math.PI / 2] })); mast.position.set(0.68, 1.24, 0.38); G.add(mast);
  const arm = s.tube([[0.85, 0.95, -0.25], [1.25, 1.15, -0.3], [1.6, 0.85, -0.2]], 0.045, m, { tension: 0.1 }); G.add(arm, s.cyl(0.14, 0.24, '#a9aeb3', { at: [1.62, 0.76, -0.2] }), s.box(0.12, 0.18, 0.26, w, { r: 0.02, at: [1.66, 0.74, -0.02] }));
  const wheels = []; for (const z of [0.78, -0.78]) {
    G.add(s.tube([[1.05, 0.36, z], [0.75, 0.75, z * 0.92], [0.05, 0.86, z * 0.9], [-0.3, 0.66, z * 0.94]], 0.04, m, { tension: 0.15 }), s.tube([[-0.95, 0.36, z], [-0.72, 0.62, z * 0.94], [-0.3, 0.66, z * 0.94], [0.08, 0.36, z]], 0.04, m, { tension: 0.15 }));
    for (const x of [1.05, 0.06, -0.95]) { const q = s.group(s.cyl(0.29, 0.26, '#54585c', { rot: [Math.PI / 2, 0, 0], metal: 0.5, rough: 0.5 }), s.cyl(0.1, 0.28, w, { rot: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; q.add(s.box(0.03, 0.02, 0.27, '#3d4043', { r: 0, at: [Math.cos(a) * 0.292, Math.sin(a) * 0.292, 0], rot: [0, 0, a + Math.PI / 2] })); } q.position.set(x, 0.3, z); G.add(q); wheels.push(q); }
  }
  g.roll = (a) => { for (const q of wheels) q.rotation.z = -a; }; return g;
}

// ---------- 1. stand there ----------

function stand(s, stars) {
  const { p, THREE, TSL: T } = s, root = s.add(s.group()), C = (h) => new THREE.Color(h), c1 = C(0), flat = (x, z) => smooth(0.7, 3.2, Math.hypot(x, z * 1.1)); // it is level where the visitor stands
  const high = T.uniform(C(0)), low = T.uniform(C(0)), sky = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false }), dome = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), sky); sky.colorNode = T.mix(low, high, T.smoothstep(-0.02, 0.5, T.normalize(T.positionGeometry).y)); dome.renderOrder = -2; root.add(dome);
  const grid = [150, 100, 40, 32, 1.55], Z0 = -3, rand = s.rng(12), made = {}, blobs = [1, 2, 3].map((k) => s.blob(1, 'rock', { flat: true, seg: 2, bump: 0.35, seed: k * 3, squash: [1, 0.7, 0.9] }).geometry);
  const litter = (g, height, n, colour, size, geo = blobs) => geo.forEach((q, k) => { const m = s.many(q, Math.ceil(n / geo.length), colour, { rough: 0.95 }), turn = new THREE.Quaternion(); g.add(m.mesh); for (let i = 0; i < m.count; i++) { let x, z; do { x = rand.range(-9, 9); z = rand.range(-10, 4.2); } while (Math.hypot(x - 0.4, z - 0.2) < 1.5); const r = size * (0.25 + 1.6 * rand() ** 4) * (z < -4 ? 1.5 : 1); m.turn(i, x, height(x, z) + r * 0.25, z, r, turn.setFromEuler(new THREE.Euler(0, rand() * TAU, rand.gauss() * 0.15))).tint(i, c1.copy(s.tone(colour)).multiplyScalar(rand.range(0.75, 1.15))); } m.done(); });
  const build = {
    mercury() {
      const g = s.group(), pits = craters([[-3.6, -3.4, 2.3, 0.7], [3.9, -2.6, 1.3, 0.42], [1.2, -6.8, 2.6, 0.7], [-1.9, 1.6, 0.55, 0.16], [2.5, 1.9, 0.38, 0.12], [-6.6, 0.2, 1.1, 0.35], [6.8, 0.6, 1.5, 0.4], [-8.5, -8, 3.2, 1], [8.8, -8.6, 2.8, 0.9], [-0.6, -3.0, 0.5, 0.14]]), h = (x, z) => (pits(x, z) + 0.1 * wobble(x, z, 2) + 0.03 * wobble(x * 4, z * 4, 1)) * flat(x, z) + smooth(-9, -17, z) * 1.6 * (0.6 + 0.5 * wobble(x * 0.4, 1, 3));
      terrain(s, g, grid, Z0, h, (x, z, y) => c1.set('#9c958c').multiplyScalar(0.86 + 0.16 * wobble(x * 2, z * 2, 5) + clamp(y, -0.3, 0.3) * 0.35), 'sand', 1.8); litter(g, h, 60, '#8c857d', 0.14); const disc = s.group(s.disc(0.82, '#fffdf2', { rot: [0, 0, 0], plain: true }), s.glow('#fff3cf', 6.4, { opacity: 0.75 })); disc.position.set(-10, 10.4, -33); g.add(disc);
      return { g, sky: null, key: ['#fffaf0', 4.2, [-8, 6.5, -0.5]], hemi: 0.34, spot: [-10, 10.4, -33], tag: 'the Sun, 2.6 times as wide as from the Earth' };
    },
    venus() {
      // Flat slabs of dark lava rock, as in the pictures of the Venera landers, under an orange sky.
      const g = s.group(), step = (x, z) => { const n = wobble(x * 0.95 + 0.6 * wobble(z, x, 1), z * 1.35, 4) * 2.6; return (Math.floor(n) + smooth(0.84, 1, n - Math.floor(n))) * 0.075; }, h = (x, z) => step(x, z) * (0.35 + 0.65 * flat(x, z)) + smooth(-6, -18, z) * 4.6 * Math.max(0, 1 - Math.abs(x + 5) / 10) ** 1.7 - 0.02;
      terrain(s, g, [190, 130, 40, 32, 1.55], Z0, h, (x, z) => { const n = wobble(x * 0.95 + 0.6 * wobble(z, x, 1), z * 1.35, 4) * 2.6, crack = smooth(0.8, 0.9, n - Math.floor(n)) * (1 - smooth(0.93, 1, n - Math.floor(n))); return c1.set('#a8783f').multiplyScalar((0.82 + 0.14 * wobble(x * 3, z * 3, 2)) * (1 - 0.45 * crack)); }, 'stone', 2.2); litter(g, h, 70, '#8a6034', 0.12);
      const v = s.group(s.ball(0.42, '#b9a27c', { at: [0, 0.78, 0], metal: 0.4, rough: 0.5 }), s.ring(0.5, 0.075, '#a08a66', { rot: [Math.PI / 2, 0, 0], at: [0, 0.09, 0] }), s.cyl(0.62, 0.035, '#a89370', { at: [0, 1.2, 0] }), s.cyl(0.2, 0.62, '#b9a27c', { at: [0, 1.5, 0] }), s.cyl(0.26, 0.05, '#a08a66', { at: [0, 1.82, 0] })); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; v.add(s.tube([[Math.cos(a) * 0.48, 0.1, Math.sin(a) * 0.48], [Math.cos(a) * 0.34, 0.6, Math.sin(a) * 0.34]], 0.022, '#8d7857')); } for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; v.add(s.cone(0.04, 0.09, '#8d7857', { at: [Math.cos(a) * 0.52, 0.02, Math.sin(a) * 0.52], seg: 8 })); } v.position.set(-2.3, h(-2.3, -1.6) + 0.05, -1.6); v.rotation.z = 0.05; g.add(v);
      return { g, sky: ['#b9702a', '#e0a050'], fog: ['#cf8c3e', 9, 34], key: ['#ffc583', 1.5, [-2, 9, 3]], hemi: 1.25, tint: '#ffd9a8', spot: [-2.3, 1.9, -1.6], tag: 'Venera lander' };
    },
    mars() {
      const g = s.group(), h = (x, z) => (0.13 * wobble(x * 0.8, z * 1.1, 1) + 0.035 * Math.sin(x * 2.2 + z * 6 + wobble(x, z, 2) * 2)) * flat(x, z) + smooth(-7, -16, z) * (1.5 + 1.3 * wobble(x * 0.33, 4, 1)) + smooth(-9, -11, z) * 1.5 * smooth(2.4, 1.5, Math.abs(x - 6.2));
      terrain(s, g, grid, Z0, h, (x, z, y) => c1.set('#c0703f').lerp(C('#9a5532'), smooth(0.5, 2.4, y) * 0.6 + 0.2 * wobble(x * 1.4, z * 2, 3)), 'sand', 1.7); litter(g, h, 130, '#a35c38', 0.15); const r = rover(s, 2.7); r.position.set(-2.7, h(-2.7, -2.1) + 0.01, -2.1); r.rotation.y = -0.45; g.add(r); const S = s.group(s.disc(0.24, '#fffaf0', { rot: [0, 0, 0], plain: true }), s.glow('#dfe9ff', 2.6, { opacity: 0.5 })); S.position.set(-10, 13, -34); g.add(S);
      return { g, sky: ['#a98463', '#dcb48a'], fog: ['#d3a57a', 16, 60], key: ['#ffe9d2', 2.7, [-5, 7, 5]], hemi: 0.8, tint: '#ffdcbc', spot: [-2.2, 2.2, -1.9], tag: 'rover' };
    },
    titan() {
      const g = s.group(), shore = (x, z) => x * 0.8 - z * 0.35 + 2.9 + 0.5 * wobble(x * 0.7, z * 0.7, 2), h = (x, z) => 0.05 * wobble(x * 1.3, z * 1.3, 1) * flat(x, z) + smooth(0.4, -1.6, shore(x, z)) * -0.42 + smooth(-8, -17, z) * 1.5 * (0.6 + 0.6 * wobble(x * 0.35, 7, 1));
      terrain(s, g, grid, Z0, h, (x, z) => c1.set('#9a6a36').multiplyScalar(0.85 + 0.15 * wobble(x * 2, z * 2, 4) - 0.3 * smooth(0.9, 0, shore(x, z))), 'sand', 1.6); g.add(s.box(26, 0.01, 26, '#2c1a0d', { at: [-10, -0.16, -8], opacity: 0.94, rough: 0.08, cast: false, r: 0 }));
      litter(g, (x, z) => h(x, z) - (shore(x, z) < 0.4 ? 9 : 0), 150, '#d6bf98', 0.11, [new THREE.SphereGeometry(1, 20, 12).scale(1, 0.62, 0.85), new THREE.SphereGeometry(1, 20, 12).scale(0.9, 0.5, 1)]);
      const q = s.group(s.lathe([[0, 0], [0.35, 0.02], [0.62, 0.16], [0.66, 0.2], [0.64, 0.27], [0.5, 0.36], [0.2, 0.42], [0, 0.43]], '#b9a184', { side: 'front', rough: 0.5 }), s.cyl(0.05, 0.2, '#8d7a62', { at: [0.2, 0.5, 0.1] }), s.box(0.16, 0.1, 0.12, '#d3cfc6', { at: [-0.2, 0.46, 0] })); q.position.set(2.5, h(2.5, -1.5) + 0.02, -1.5); q.rotation.z = -0.1; g.add(q);
      return { g, sky: ['#7d4c1b', '#c88a3c'], fog: ['#a86f2e', 8, 36], key: ['#ffc680', 1.1, [-3, 8, 4]], hemi: 1.0, tint: '#ffcf93', spot: [-3.4, -0.12, -1.4], tag: 'lake of liquid natural gas' };
    },
    europa() {
      const g = s.group(), lines = [[0.5, -2.6, 0.2], [-0.62, -4.8, 0.34], [0.1, -7.6, 0.3], [1.5, 3.4, 0.18], [-0.25, 2.6, 0.16]], off = (x, z, [k, b]) => (z - k * x - b + 0.12 * wobble(x, b, 1)) / Math.sqrt(1 + k * k), ridge = (x, z) => { let v = 0; for (const l of lines) { const d = Math.abs(off(x, z, l)) / l[2]; if (d < 4) v += l[2] * 1.6 * (Math.exp(-((d - 1.1) ** 2) * 3.2) - 0.25 * Math.exp(-d * d * 6)); } return v; };
      const h = (x, z) => ridge(x, z) * (0.35 + 0.65 * flat(x, z)) + 0.05 * wobble(x * 0.9, z * 0.9, 2) * flat(x, z) + smooth(-10, -17, z) * 0.9 * (0.6 + 0.6 * wobble(x * 0.6, 3, 1)); const stain = (x, z) => { let v = 0; for (const l of lines) v = Math.max(v, Math.exp(-((off(x, z, l) / l[2] / 1.7) ** 2))); return v; };
      terrain(s, g, [200, 140, 40, 32, 1.6], Z0, h, (x, z) => c1.set('#dfe9ee').lerp(C('#a0603c'), 0.72 * stain(x, z)).multiplyScalar(0.93 + 0.07 * wobble(x * 3, z * 3, 3)), 'snow', 2); for (const [x, z, a, b, k] of [[-3.6, -2.5, 0.5, 0.35, 0.9], [-4.6, -1.6, -0.3, 1.2, 0.7], [3.9, -3.2, 0.4, -0.5, 1.1], [5.2, -1.9, -0.45, 0.3, 0.8], [-2.8, -5.6, 0.35, 2, 1.2]]) g.add(s.box(1.3 * k, 0.55 * k, 0.9 * k, '#cfe1ea', { r: 0.03, tex: 'snow', texSize: 1.5, at: [x, h(x, z) + 0.12 * k, z], rot: [0.2, b, a] }));
      const J = planet(s, 'jupiter', { r: 5 }); J.position.set(3.5, 10, -44); J.rotation.set(0.2, -1.2, 0.35); g.add(J); return { g, sky: null, key: ['#fffaf0', 3, [-6, 6, 4.5]], hemi: 0.32, spot: [3.5, 10, -44], tag: 'Jupiter, 24 times as wide as our Moon' };
    },
  };
  const man = astronaut(s), rock = s.blob(0.075, '#6f655c', { flat: true, seg: 2, bump: 0.3 }), pale = s.ball(0.07, '#8fb8e8', { opacity: 0.75, plain: true }), H = 1.75, rule = s.group(s.box(0.05, 2, 0.03, 'white', { at: [0, 1, 0] })), X = 1.05; root.add(man, rock, pale, rule);
  for (let i = 1; i <= 20; i++) rule.add(s.box(i % 5 ? 0.02 : 0.035, 0.008, 0.004, 'black', { r: 0, at: [i % 5 ? 0.015 : 0.0075, i * 0.1, 0.0175] })); man.position.set(0.1, 0, 0.1); man.rotation.y = 0.35; rule.position.set(X + 0.42, 0, 0.1); man.pose({ lArm: [-1.25, 0, 0.35], lFore: [-0.3, 0, 0] });
  let t = 0, now = null; const G = () => WORLDS[p.world].g, tFall = (g) => Math.sqrt((2 * H) / g), on = (f) => () => root.visible && f();
  s.anchor('visitor', on(() => [0.1, 1.3, 0.3])); s.anchor('stone', on(() => rock.position)); s.anchor('special', on(() => now?.spot)); s.anchor('horizon', on(() => [2.6, 1.7, -12]));
  const tag = s.label('', on(() => now?.spot && [now.spot[0], now.spot[1] + (p.world === 'mercury' ? -2.6 : p.world === 'europa' ? -5.2 : 0.15), now.spot[2]]), { side: 'top', plain: true }), fall = s.label('', on(() => t > 0 && [rock.position.x, 0.02, 0.25]), { side: 'bottom', tone: 'warn' }); s.label('as on the Earth', on(() => t > 0 && pale.position.y > 0.2 && t < 3 && pale.position), { side: 'right', tone: 'cold' });
  return {
    root, drop() { t = 0.001; },
    show() {
      made[p.world] ??= build[p.world](); now = made[p.world]; for (const [k, m] of Object.entries(made)) { m.g.visible = k === p.world; if (!m.g.parent) root.add(m.g); } dome.visible = Boolean(now.sky); stars.visible = !now.sky; if (now.sky) { high.value.set(now.sky[0]); low.value.set(now.sky[1]); }
      s.scene.fog = now.fog ? new THREE.Fog(new THREE.Color(now.fog[0]), now.fog[1], now.fog[2]) : null; s.key.color.set(now.key[0]); s.key.intensity = now.key[1]; s.key.position.set(...now.key[2]).multiplyScalar(1.6); s.hemi.intensity = now.hemi; s.hemi.color.set(now.tint || '#ffffff'); tag.set(now.tag); t = 0.001;
    },
    update(dt) {
      if (t > 0) t += dt; const T0 = 0.9, g = G(), q = Math.max(0, t - T0), y = (a) => Math.max(0.06, H - (a * q * q) / 2); if (q > Math.max(2.2, tFall(g)) + 1.6) t = 0.001; rock.position.set(X, y(g), 0.2); pale.position.set(X + 0.2, y(9.81), 0.2); rock.rotation.z = -Math.min(q, tFall(g)) * 2; fall.set(q >= tFall(g) ? `${fmt(tFall(g), 1)} s` : `${fmt(q, 1)} s`);
    },
    tell() { const w = WORLDS[p.world]; s.read('a', w.name); s.read('b', `${w.T > 0 ? w.T : `−${-w.T}`} °C. ${w.tell}`); s.read('c', w.air === 0 ? 'Practically none' : w.air < 0.1 ? 'Less than 1 % of ours' : `${fmt(w.air, w.air < 10 ? 1 : 0)} times our pressure`); s.read('d', `${fmt(w.g, 1)} m/s²: 70 kg feel like ${fmt((70 * w.g) / 9.81, 0)} kg`); },
    chart(ctx, w, h, k) {
      const L = 48, R = w - 12, list = [['Mercury', 430, 'mercury'], ['Venus', 464, 'venus'], ['Earth', 15, ''], ['Mars', -63, 'mars'], ['Europa', -160, 'europa'], ['Titan', -179, 'titan']], Y = (v) => 16 + ((500 - v) / 720) * (h - 34), W = (R - L) / list.length; ctx.fillStyle = k.muted; ctx.fillText(w < 480 ? 'temperature on the ground (°C)' : 'temperature on the ground (°C), in order of the distance from the Sun', L, 11);
      ctx.strokeStyle = k.rule; ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(R, Y(0)); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText('0', L - 6, Y(0) + 4); list.forEach(([n, v, id], i) => { const x = L + W * (i + 0.2); ctx.globalAlpha = id === p.world ? 1 : 0.4; ctx.fillStyle = v > 0 ? k.hot : k.cold; ctx.fillRect(x, Math.min(Y(0), Y(v)), W * 0.6, Math.abs(Y(v) - Y(0))); ctx.globalAlpha = 1; ctx.fillStyle = id === p.world ? k.ink : k.muted; ctx.textAlign = 'center'; ctx.fillText(n, x + W * 0.3, h - 4); ctx.fillText(v > 0 ? v : `−${-v}`, x + W * 0.3, v > 0 ? (v > 100 ? Y(v) + 12 : Y(v) - 3) : Y(v) - 4 > Y(0) + 9 ? Y(v) - 4 : Y(v) + 11); });
    },
  };
}

// ---------- 2. two ovens ----------

function oven(s) {
  const { p, THREE } = s, root = s.add(s.group()), TOP = 3.9, C = (h) => new THREE.Color(h), c1 = C(0); // 25 km are one unit of height
  const half = (x) => { const g = s.group(); g.position.x = x; root.add(g); return g; }, me = half(-2.75), ve = half(1.95), pits = craters([[-0.5, 0.2, 0.62, 0.2], [0.75, -0.6, 0.45, 0.15], [0.6, 0.75, 0.3, 0.1], [-1.05, -0.85, 0.3, 0.1]]);
  const block = (g, w, d, height, colour, side, tex) => { const m = s.surface(s.low ? 40 : 80, s.low ? 30 : 56, w, d, '#ffffff', { paint: true, rough: 1 }); m.material = m.material.clone(); if (!s.low) dress(m.material, { ...(SCANS[tex] || SURFACES[tex]), size: 1.4 }); m.set(height, colour); g.add(m); const E = 60, wall = (pts) => { const P = [], I = []; pts.forEach(([x, z]) => { P.push(x, height(x, z), z, x, -0.62, z); }); for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); g.add(s.mesh(q, side, { side: 'double', tex: 'rock', texSize: 1.1 })); }; const row = (f) => Array.from({ length: E + 1 }, (_, i) => f(i / E - 0.5)); wall(row((u) => [u * w, d / 2])); wall(row((u) => [w / 2, -u * d])); wall(row((u) => [-w / 2, u * d])); g.add(s.box(w + 0.16, 0.1, d + 0.16, '#3b4152', { at: [0, -0.67, 0] })); return m; };
  const mg = block(me, 3, 2.6, (x, z) => pits(x, z) + 0.04 * wobble(x * 2, z * 2, 1), (x, z, y) => c1.set('#9a938b').multiplyScalar(0.9 + y * 0.9), '#7b756e', 'sand');
  const plates = (x, z) => { const n = wobble(x * 1.5, z * 1.9, 4) * 2.2; return (Math.floor(n) + smooth(0.8, 1, n - Math.floor(n))) * 0.06; }; block(ve, 5, 2.6, (x, z) => plates(x, z) + 0.85 * Math.max(0, 1 - Math.hypot(x - 1.5, z + 0.5) / 0.95) ** 1.5, (x, z) => c1.set('#a8743c').multiplyScalar(0.9 + 0.12 * wobble(x * 3, z * 3, 1)), '#7a5532', 'stone');
  // The air of Venus: thick below, with a deck of cloud 48 to 70 km up.
  const haze = s.box(4.96, TOP, 2.56, '#e0a050', { opacity: 0.5, at: [0, TOP / 2, 0], cast: false, receive: false, r: 0 }), T = s.TSL, thick = T.uniform(1); haze.material = haze.material.clone(); haze.material.opacityNode = T.mix(0.62, 0.03, T.clamp(T.positionGeometry.y.div(TOP).add(0.5), 0, 1).pow(0.6)).mul(thick); haze.renderOrder = 2; ve.add(haze);
  const rand = s.rng(3); [[-1.55, 2.32, -0.3, 1.9, 1], [-0.35, 2.42, 0.35, 1.8, 2], [0.75, 2.3, -0.35, 2.1, 3], [1.6, 2.4, 0.3, 1.6, 4], [-1.75, 2.5, 0.55, 1.35, 5], [0.35, 2.62, -0.65, 1.6, 0], [1.65, 2.62, -0.6, 1.5, 2]].forEach(([x, y, z, size, seed]) => { const c = cloud(s, { size, seed, name: '#fff0c4' }); c.position.set(x, y, z); ve.add(c); });
  const co2 = triple(s), gas = s.many(co2, 150, '#6b5a48', { rough: 0.6 }); ve.add(gas.mesh); const M = Array.from({ length: 150 }, () => { const u = rand(); return [rand.range(-2.3, 2.3), 0.12 + (TOP - 0.3) * u ** 2.4 * 0.95, rand.range(-1.1, 1.15), rand() * TAU, rand.range(0.3, 1)]; });
  // Heat (infrared light) wanders from molecule to molecule; the more there are, the later it gets out at the top.
  const N = s.low ? 90 : 170, heat = s.many('ball', N, 'hot', { r: 0.045, plain: true, seg: 2 }); root.add(heat.mesh); const Q = Array.from({ length: N }, () => ({ on: false }));
  const arrow = (c, r) => { const a = s.arrow(c, { r, plain: true }); root.add(a); return a; }, sunM = arrow('sun', 0.075), sunV = arrow('sun', 0.055), back = arrow('sun', 0.05), rest = arrow('sun', 0.026), space = arrow('hot', 0.05);
  const tm = thermometer(s, { h: 1.9 }), tv = thermometer(s, { h: 1.9 }); tm.position.set(-1.0, 0, 1.0); tv.position.set(-0.05, 0.02, 1.05); root.add(tm, tv); s.label('90 km', () => root.visible && [4.55, TOP, 1.3], { side: 'right', plain: true });
  let Tm = 430, Tv = 464, spawn = 0; const on = (f) => () => root.visible && f(), deg = (v) => `${v < 0 ? '−' : ''}${fmt(Math.abs(v), 0)} °C`;
  s.label('Mercury', on(() => [-2.75, -0.72, 1.3]), { side: 'bottom', plain: true }); s.label('Venus', on(() => [1.95, -0.72, 1.3]), { side: 'bottom', plain: true }); const lm = s.label('', on(() => [-1.0, 1.95, 1.0]), { side: 'top', tone: 'hot' }), lv = s.label('', on(() => [-0.05, 1.97, 1.05]), { side: 'top', tone: 'hot' });
  s.anchor('bare', on(() => [-3.4, 0.05, 0.6])); s.anchor('clouds', on(() => [2.9, 2.6, 0.9])); s.anchor('mercuryT', on(() => [-0.95, 1.1, 1.05])); s.anchor('venusT', on(() => [0, 1.3, 1.1])); s.anchor('heat', on(() => [2.4, 0.95, 1.15]));
  return {
    root, show() { s.key.position.set(-5, 9, 6); s.key.intensity = p.night ? 0.5 : 2.5; s.hemi.intensity = p.night ? 0.4 : 0.6; },
    update(dt, t) {
      s.key.intensity += ((p.night ? 0.45 : 2.5) - s.key.intensity) * Math.min(1, dt * 2); s.hemi.intensity += ((p.night ? 0.38 : 0.6) - s.hemi.intensity) * Math.min(1, dt * 2);
      const part = p.air / 100, goal = venusT(part); Tm += ((p.night ? -180 : 430) - Tm) * Math.min(1, dt * 0.55); Tv += (goal - Tv) * Math.min(1, dt * 1.6); tm.set((Tm + 200) / 700); tv.set((Tv + 200) / 700); lm.set(deg(Tm)); lv.set(deg(Tv));
      const day = !p.night; sunM.visible = sunV.visible = back.visible = rest.visible = day; if (day) { sunM.set([-3.5, 4.2, 0.4], [-3.5, 0.25, 0.4]); sunV.set([2.1, 4.75, 0.7], [2.55, 2.95, 0.7]); back.set([2.95, 2.95, 0.7], [3.35, 4.45, 0.7]); rest.set([2.62, 1.98, 0.9], [2.85, 0.35, 0.9]); } space.set([-2.1, 0.3, 0.7], [-2.1, 0.3 + clamp((Tm + 180) / 610, 0, 1) ** 1 * 2.2 + 0.18, 0.7]);
      thick.value = 0.12 + 0.88 * Math.sqrt(part); const live = Math.round(150 * part), q = new THREE.Quaternion(), e = new THREE.Euler(); M.forEach(([x, y, z, a, w], i) => { if (i >= live) return gas.hide(i); e.set(a + t * w, a * 2 + t * 0.6 * w, 0); gas.turn(i, x + 0.05 * Math.sin(t * w + a), y, z, 1, q.setFromEuler(e)); }); gas.done();
      spawn += dt * 26; const free = 6 / (1 + 14 * part); // mean free path; much longer than in reality, where heat would never get out of this picture
      Q.forEach((g, i) => { if (!g.on) { if (spawn < 1) return heat.hide(i); spawn--; Object.assign(g, { on: true, x: 1.95 + rand.range(-2.2, 2.2), y: 0.1, z: rand.range(-0.9, 1.15), u: rand.gauss() * 0.25, v: 1, w: 0, age: 0 }); } const v = 1.7 * dt; g.x += g.u * v; g.y += g.v * v; g.z += g.w * v; g.age += dt; if (rand() < v / (free * (0.5 + g.y * 0.5))) { const a = rand() * TAU, c = rand.range(-1, 1), b = Math.sqrt(1 - c * c); g.u = Math.cos(a) * b * 0.8; g.v = c; g.w = Math.sin(a) * b * 0.4; } if (g.y < 0.05 || g.y > TOP + 0.5 || Math.abs(g.x - 1.95) > 2.45 || Math.abs(g.z) > 1.28 || g.age > 9) g.on = false; heat.at(i, g.x, g.y, g.z, 1); }); heat.done();
    },
    tell() { s.read('a', p.night ? 'Night on both planets' : 'Noon on both planets'); s.read('b', `Mercury ${deg(Tm)}, Venus ${deg(Tv)}`); s.read('c', p.air > 98 ? '91 times our pressure, almost all of it carbon dioxide' : `${p.air} % of its greenhouse gas`); s.read('d', 'Venus 156 W/m², Earth 240 W/m², Mercury 2,070 W/m²'); },
    chart(ctx, w, h, k) { const { L, R, T, B } = frame(ctx, w, h, k), X = (a) => L + a * (R - L), Y = (v) => B - ((v + 80) / 580) * (B - T); ctx.fillStyle = k.muted; ctx.fillText(w < 480 ? 'ground of Venus (°C)' : 'ground of Venus (°C) against the thickness of its greenhouse blanket', L, 12); ctx.textAlign = 'right'; for (const v of [0, 200, 400]) ctx.fillText(v, L - 5, Y(v) + 4); ctx.fillText('as today', R, h - 4); ctx.textAlign = 'left'; ctx.fillText('none', L, h - 4); curve(ctx, 120, (f) => X(f * f), (f) => Y(venusT(f * f)), k.accent); dot(ctx, X(p.air / 100), Y(Tv), k.hot); },
  };
}
/** Carbon dioxide: three balls in a row. */
function triple(s) { const { THREE } = s, P = [], N = [], I = []; for (const [x, r] of [[-0.062, 0.042], [0, 0.05], [0.062, 0.042]]) { const A = new THREE.SphereGeometry(r, 10, 7), o = P.length / 3; for (let i = 0; i < A.attributes.position.count; i++) { P.push(A.attributes.position.getX(i) + x, A.attributes.position.getY(i), A.attributes.position.getZ(i)); N.push(A.attributes.normal.getX(i), A.attributes.normal.getY(i), A.attributes.normal.getZ(i)); } for (const i of A.index.array) I.push(i + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }

// ---------- 3. a river on Mars ----------

function river(s) {
  const { p, THREE } = s, root = s.add(s.group()), c1 = new THREE.Color(), C = (h) => new THREE.Color(h), AX = -2.55, W = 10, D = 7.4, FLOOR = -1.25; // AX: mouth of the river
  const run = (z) => 0.32 * Math.sin(z * 0.9); // the valley winds a little
  const rim = (x, z) => { const r = Math.hypot((x - 1.6) * 0.9, z) - 0.25 * wobble(x * 0.7, z * 0.7, 2); return smooth(3.45, 4.35, r) * (1.02 + 0.14 * wobble(x * 1.3, z * 1.3, 1)) - smooth(4.6, 6.5, r) * 0.22; };
  const mid = (x) => 0.3 * Math.sin((x - AX) * 1.5) * smooth(AX + 0.4, AX - 0.8, x), valley = (x, z) => Math.abs(z - mid(x));
  const grown = (e) => smooth(0.05, 0.66, e), lake = (e) => 0.6 * smooth(0, 0.12, e) * (1 - smooth(0.68, 0.8, e)), old = (e) => smooth(0.8, 1, e);
  // The delta: a fan with lobes, level on top, steep in front. It grows into the lake.
  const reach = (a, e) => (0.35 + 2.75 * grown(e)) * (0.86 + 0.13 * Math.sin(a * 5.2 + 0.6) + 0.06 * Math.sin(a * 11 + 2)) * (1 - 0.1 * old(e)), arms = [-0.72, -0.28, 0.12, 0.55, 0.95];
  const fan = (x, z, e) => { const dx = x - AX, r = Math.hypot(dx, z), a = Math.atan2(z, dx); if (Math.abs(a) > 1.35 && r > 0.4) return -9; const R = reach(a, e) * smooth(1.45, 0.95, Math.abs(a)), top = 0.62 - 0.03 * r, f = R - r; let y = f > 0 ? top : top + f * mix(0.95, 1.5, old(e)); if (f > 0.05) for (const q of arms) { const d = Math.abs(a - q - 0.12 * Math.sin(r * 2.4 + q * 7)) * r; y -= (e < 0.7 ? 0.07 : -0.055 * old(e)) * Math.exp(-((d / 0.07) ** 2)) * smooth(0.1, 0.5, r); } return y - old(e) * 0.05 * Math.max(0, wobble(x * 5, z * 5, 2)); };
  const base = (x, z) => { const v = smooth(0.62, 0.2, valley(x, z)) * smooth(AX + 0.55, AX - 0.15, x); let h = Math.max(0, rim(x, z)); h = mix(h, Math.min(h, 0.52 + (AX - x) * 0.05), v); return h + 0.035 * wobble(x * 2.2, z * 2.2, 1) + 0.012 * wobble(x * 7, z * 7, 3); };
  const height = (x, z) => Math.max(base(x, z), fan(x, z, p.era));
  const red = C('#b9693f'), dark = C('#8f4c2e'), pale = C('#d9a878'), wet = C('#7b4a34'), tint = (x, z, y) => { const f = fan(x, z, p.era) > base(x, z), n = wobble(x * 1.6, z * 1.6, 3); c1.copy(red).lerp(dark, clamp(0.35 + 0.35 * n + 0.25 * y, 0, 1)); if (f) c1.lerp(pale, 0.62 + 0.2 * wobble(x * 4, z * 4, 1)); const w = lake(p.era); if (w > 0.05) c1.lerp(wet, 0.55 * smooth(w + 0.05, w - 0.08, y)); return c1; };
  const grid = s.low ? [100, 38] : [190, 70], back = terrain(s, root, [grid[0], grid[1], W, D / 2], -D / 4, height, tint, 'sand', 1.5), front = terrain(s, root, [grid[0], grid[1], W, D / 2], D / 4, height, tint, 'sand', 1.5);
  // Side walls of the block, and the cut through the middle with the layers of the delta painted on it.
  const wall = (n, at, material) => { const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), U = new Float32Array((n + 1) * 4), I = []; for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, material); root.add(m); m.shape = () => { for (let i = 0; i <= n; i++) { const [x, z] = at(i / n), y = height(x, z); P.set([x, y, z, x, FLOOR, z], i * 6); U.set([x / W + 0.5, (y - FLOOR) / 2.6, x / W + 0.5, 0], i * 4); } g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; g.computeVertexNormals(); }; return m; };
  const plain = s.mat('#8a4a2e', { side: 'double', tex: 'rock', texSize: 1.4, rough: 1 }), layers = s.paint(2048, 540, (x, w, h) => {
    const X = (v) => (v / W + 0.5) * w, Y = (v) => h - ((v - FLOOR) / 2.6) * h; x.fillStyle = '#7d4530'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${40 + (i % 5) * 20},${20 + (i % 3) * 14},15,.16)`; x.fillRect((i * 733) % w, Y(-0.1) + ((i * 97) % (h - Y(-0.1))), 30 + (i % 7) * 14, 3 + (i % 4)); }
    x.fillStyle = '#c9905f'; x.beginPath(); x.moveTo(X(AX - 0.6), Y(0.9)); x.lineTo(X(1.6), Y(0.9)); x.lineTo(X(1.6), Y(-0.02)); x.lineTo(X(AX - 0.6), Y(-0.02)); x.fill(); const tones = ['#e0b283', '#a8653f', '#cf9a68', '#8f5236', '#d8a878', '#b57549']; // beds that slope into the lake, then the level beds on top
    for (let k = 40; k >= 0; k--) { const f = AX + 0.2 + k * 0.078; x.fillStyle = tones[k % 6]; x.beginPath(); x.moveTo(X(AX - 0.7), Y(0.56)); x.lineTo(X(f), Y(0.56)); x.bezierCurveTo(X(f + 0.22), Y(0.34), X(f + 0.45), Y(0.08), X(f + 1.15), Y(0.02)); x.lineTo(X(f + 1.15), Y(-0.05)); x.lineTo(X(AX - 0.7), Y(-0.05)); x.fill(); } ['#e6bd92', '#b87a50', '#dcae80'].forEach((c, i) => { x.fillStyle = c; x.fillRect(X(AX - 0.8), Y(0.7 - i * 0.045), X(1.4) - X(AX - 0.8), Y(0) - Y(0.05)); }); x.fillStyle = '#6d3b29'; x.fillRect(0, Y(-0.03), w, 5);
  }), cutMat = new THREE.MeshStandardNodeMaterial({ map: layers, roughness: 1, side: THREE.DoubleSide }), E = s.low ? 70 : 130;
  const face = wall(E * 2, (u) => [(u - 0.5) * W, 0], cutMat), sides = [wall(E, (u) => [(u - 0.5) * W, D / 2], plain), wall(E, (u) => [(u - 0.5) * W, -D / 2], plain)], ends = [-1, 1].map((k) => wall(E, (u) => [(k * W) / 2, (u - 0.5) * D * (1 - 0)], plain)), half = [-1, 1].map((k) => wall(E, (u) => [(k * W) / 2, -D / 2 + (u * D) / 2], plain));
  const water = s.box(1, 1, 1, '#4d8fae', { opacity: 0.62, rough: 0.12, cast: false, r: 0 }), stream = s.many('ball', 130, '#d8ecf2', { r: 0.03, plain: true, opacity: 0.85 }), ribbon = s.surface(60, 2, 1, 1, '#4d8fae', { opacity: 0.75, rough: 0.1, cast: false }); root.add(water, stream.mesh, ribbon); const rand = s.rng(5), F = Array.from({ length: 130 }, () => [rand(), rand.range(-0.1, 0.1), rand.int(0, 4)]);
  const car = rover(s, 0.95); root.add(car); const PX = 2.55, PZ = 1.75, slab = s.group(s.blob(0.4, '#b98a62', { bump: 0.18, squash: [1.25, 0.42, 0.8], seed: 6, tex: 'stone', texSize: 0.7 })); for (let i = 0; i < 70; i++) { const a = rand() * TAU, b = rand.range(0.15, 1), r = 0.02 + 0.045 * rand() ** 2, q = s.ball(r, ['#8d6b56', '#d8c0a4', '#75503f', '#b9a08a'][i % 4], { seg: 14 }); const x = Math.cos(a) * b * 0.42, z = Math.sin(a) * b * 0.27; q.position.set(x, 0.165 * Math.sqrt(Math.max(0.02, 1 - (x / 0.5) ** 2 - (z / 0.33) ** 2)), z); q.scale.set(1.2, 0.75, 1); slab.add(q); } slab.position.set(PX, 0.06, PZ); root.add(slab);
  const stones = s.many(s.blob(1, 'rock', { flat: true, seg: 1, bump: 0.4, seed: 2 }).geometry, 120, '#8f4c2e'); root.add(stones.mesh); const S = Array.from({ length: 120 }, () => [rand.range(-1.5, 4.4), rand.range(-3.4, 3.4), 0.02 + 0.06 * rand() ** 3]); let going = false; const on = (f) => () => root.visible && f(), wetNow = () => p.era > 0.02 && p.era < 0.72;
  const shape = () => {
    for (const m of [back, front]) m.shape(); front.visible = !p.cut; face.visible = p.cut; face.shape(); sides.forEach((m) => m.shape()); sides[0].visible = !p.cut; ends.forEach((m) => { m.shape(); m.visible = !p.cut; }); half.forEach((m) => { m.shape(); m.visible = p.cut; });
    const L = lake(p.era); water.visible = L > 0.03; if (water.visible) { const d = p.cut ? D / 2 - 0.02 : D - 0.04; water.scale.set(W - 0.06, L + 0.04, d); water.position.set(0, L / 2 - 0.02, p.cut ? -D / 4 : 0); } // it only shows where it lies above the ground
    const dry = p.era > 0.85; car.visible = slab.visible = dry; stones.mesh.visible = dry && !p.cut; car.position.set(1.9, height(1.9, 1.35), 1.35); car.rotation.y = Math.PI - 0.55; slab.position.y = height(PX, PZ) + 0.05; if (stones.mesh.visible) { S.forEach(([x, z, r], i) => stones.at(i, x, height(x, z) + r * 0.3, z, r)); stones.done(); }
    ribbon.visible = wetNow() && !p.cut; if (ribbon.visible) { const g = ribbon.geometry.attributes.position; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 2; j++) { const x = -W / 2 + (i / 60) * (W / 2 + AX + 0.35), z = mid(x) + (j - 1) * 0.17; g.setXYZ(j * 61 + i, x, Math.max(base(x, mid(x)) + 0.03, L + 0.005), z); } g.needsUpdate = true; ribbon.geometry.computeVertexNormals(); }
    draw(0);
  };
  function draw(t) { const wetR = wetNow(); stream.mesh.visible = wetR && !p.cut; if (stream.mesh.visible) { F.forEach(([u0, o, k], i) => { const u = (u0 + t * 0.11) % 1, len = W / 2 + AX + 0.3, x0 = -W / 2 + u * (len + 2.6); let x = x0, z = mid(x0) + o; if (x0 > AX + 0.25) { const r = x0 - AX, a = arms[k] + 0.12 * Math.sin(r * 2.4 + arms[k] * 7); if (r > reach(a, p.era) * 0.98) return stream.hide(i); x = AX + Math.cos(a) * r; z = Math.sin(a) * r + o * 0.3; } stream.at(i, x, Math.max(height(x, z), lake(p.era)) + 0.03, z, x0 > AX + 0.25 ? 0.7 : 1); }); stream.done(); } }
  s.anchor('fan', on(() => [-0.9, height(-0.9, 0.7) + 0.03, p.cut ? -0.35 : 0.7])); s.anchor('robot', on(() => car.visible && [1.95, height(1.9, 1.35) + 0.5, 1.4])); s.anchor('lake', on(() => water.visible && [2.7, lake(p.era), p.cut ? -0.9 : 0.8])); s.anchor('channel', on(() => [-3.7, height(-3.7, mid(-3.7)) + 0.05, mid(-3.7)])); s.anchor('layers', on(() => p.cut && [-0.55, 0.25, 0.03])); s.anchor('pebbles', on(() => slab.visible && [PX + 0.1, slab.position.y + 0.17, PZ + 0.12]));
  s.label('lake', on(() => water.visible && [2.6, lake(p.era), p.cut ? -1.6 : -1.2]), { side: 'top', tone: 'cold' }); s.label('river', on(() => wetNow() && [-4.2, 0.75, mid(-4.2)]), { side: 'top', tone: 'cold' }); s.label('wall of the crater', on(() => [3.4, 1.1, -2.9]), { side: 'top', plain: true });
  return {
    root, shape, run(v) { going = v; }, show() { s.key.position.set(-5, 6.5, 6.5); s.key.color.set('#ffeeda'); s.key.intensity = 2.7; s.hemi.intensity = 0.62; shape(); },
    update(dt, t) { if (going) { s.set('era', Math.min(1, p.era + dt * 0.075)); if (p.era >= 1) going = false; } draw(t); },
    tell() { const e = p.era; s.read('a', e > 0.985 ? 'Jezero crater today' : `Jezero crater, ${fmt(ageOf(e), 1)} billion years ago`); s.read('b', e < 0.72 ? 'Above freezing, at least for long periods' : e < 0.9 ? 'Getting colder' : '−63 °C on average'); s.read('c', e < 0.72 ? 'Thicker: water can stay liquid' : e > 0.9 ? 'So thin that water boils or freezes' : 'Escapes into space'); s.read('d', e < 0.72 ? `Delta ${fmt(reach(0, e) * 2.2, 0)} km long and growing` : e < 0.8 ? 'The lake is drying up' : e > 0.985 ? 'Dry for more than 3 billion years' : 'The lake has dried up'); },
    chart(ctx, w, h, k) { const { L, R, T, B } = frame(ctx, w, h, k), X = (e) => L + e * (R - L), Y = (f) => B - f * (B - T) * 0.92; ctx.fillStyle = k.cold; ctx.fillText('water level of the lake', L, 12); ctx.fillStyle = k.warn; ctx.fillText('length of the delta', L + 140, 12); curve(ctx, 120, X, (e) => Y(lake(e) / 0.6), k.cold); curve(ctx, 120, X, (e) => Y(reach(0, e) / 3), k.warn); ctx.fillStyle = k.muted; ctx.textAlign = 'center'; for (const [e, n] of [[0.02, '3.9'], [0.35, '3.7'], [0.7, '3.5 billion years ago']]) ctx.fillText(n, Math.max(X(e), L + 10), h - 4); ctx.textAlign = 'right'; ctx.fillText('today', R, h - 4); ctx.strokeStyle = k.hot; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(p.era), T); ctx.lineTo(X(p.era), B); ctx.stroke(); },
  };
}

// ---------- 4. the rings of Saturn ----------

function rings(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), far = s.group(), near = s.group(); root.add(far, near); far.rotation.set(0.12, 0, -0.32);
  const R1 = 1.3, K = R1 / R_S, saturn = planet(s, 'saturn', { r: R1 }); far.add(saturn); const rand = s.rng(9), TIME = 3600 * 1.15; // seconds of Saturn in one second here
  const gap = (r) => r > 92000 && (r < 117580 || r > 122170), N = s.low ? 700 : 1500, dots = s.many('ball', N, '#f1e6d2', { r: 0.0095, plain: true, seg: 1 }); far.add(dots.mesh); const D = Array.from({ length: N }, () => { let r; do { r = rand.range(INNER, OUTER); } while (!gap(r) && rand() < 0.8); return { r, a: rand() * TAU, y: rand.gauss() * 0.002, k: rand.range(0.6, 1.25) }; });
  const L = 130, line = s.many('ball', L, 'hot', { r: 0.02, plain: true }); far.add(line.mesh); const LR = Array.from({ length: L }, (_, i) => mix(INNER * 1.01, OUTER * 0.99, i / (L - 1)));
  const pairs = [0, 1, 2].map((k) => { const slow = s.arrow('cold', { r: 0.026, plain: true }), fast = s.arrow('#ffb347', { r: 0.026, plain: true }); far.add(slow, fast); return { slow, fast, a: (k * TAU) / 3 }; });
  // A moon of ice that came too close: every piece keeps the orbit it was on, inner ones run ahead, outer ones fall behind.
  const MN = s.low ? 400 : 900, crumbs = s.many('ball', MN, '#dfeaf0', { r: 0.026, plain: false, seg: 1, rough: 0.6 }), ball = s.ball(0.17, '#dfe8ee', { tex: 'snow', texSize: 0.4 }); far.add(crumbs.mesh, ball); const MR = 122000, B = Array.from({ length: MN }, () => { const v = V(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(0.17 * Math.cbrt(rand())); return { x: v.x, y: v.y, z: v.z }; });
  let t = 0, sent = -1, marked = false; const front = () => pairs.reduce((a, b) => (Math.sin(a.a + t * rate(1)) < Math.sin(b.a + t * rate(1)) ? a : b)).a + t * rate(1); const rate = (r) => (p.solid ? Math.sqrt(GMS / 110000 ** 3) : Math.sqrt(GMS / r ** 3)) * TIME, spot = (r, a, y = 0) => [Math.cos(a) * r * K, y, -Math.sin(a) * r * K];
  const drawFar = () => {
    const show = sent < 0; saturn.ring.visible = true; if (saturn.ring.material) saturn.ring.material.transparent = true; dots.mesh.visible = show; line.mesh.visible = show && marked && side() > 0.05;
    if (show) { D.forEach((d, i) => { const [x, y, z] = spot(d.r, d.a + t * rate(d.r), d.y); dots.at(i, x, y, z, d.k); }); dots.done(); LR.forEach((r, i) => { const [x, y, z] = spot(r, 5.2 + t * rate(r), 0.012); line.at(i, x, y, z, 1); }); line.done(); }
    for (const q of pairs) { q.slow.visible = q.fast.visible = p.solid && show; if (!q.slow.visible) continue; const a = q.a + t * rate(1), i0 = V(...spot(INNER, a, 0.03)), o0 = V(...spot(OUTER, a, 0.03)), u = i0.clone().normalize(); q.slow.set(i0, i0.clone().addScaledVector(u, -0.3)); q.fast.set(o0, o0.clone().addScaledVector(u, 0.45)); }
    const m = sent >= 0; ball.visible = m && sent < 2.2; crumbs.mesh.visible = m && sent >= 2.2; saturn.ring.scale.setScalar(m ? 0.0001 : 1);
    if (m) { const w = Math.sqrt(GMS / MR ** 3) * TIME, a = 4.9 + (sent - 2.2) * w * 0.8; if (sent < 2.2) { const r = mix(190000, MR, smooth(0, 2.1, sent)); ball.position.set(...spot(r, a)); const e = smooth(1, 2.2, sent) * 0.35; ball.scale.set(1 + e, 1 - e * 0.4, 1 - e * 0.4); ball.rotation.y = a; } else { const q = (sent - 2.2) * 1.9; B.forEach((b, i) => { const r = MR + (b.x * 1.7) / K, w2 = Math.sqrt(GMS / r ** 3) * TIME * 0.8, d = 4.9 - b.z / (MR * K) + q * w2; const [x, , z] = spot(r, d); crumbs.at(i, x, b.y * Math.cos(q * w2) * (0.15 + 0.85 * Math.exp(-q * 0.16)), z, 0.6 + (i % 5) * 0.14); }); crumbs.done(); } }
  };
  // Among the pieces: five metres are one unit. Farther from Saturn (towards the reader) they lag behind, nearer they run ahead.
  const big = planet(s, 'saturn', { r: 15, ring: false }); big.position.set(2.5, 6.4, -34); big.rotation.set(0.1, 0.8, -0.12); near.add(big); const mats = [1, 2, 3].map((k) => s.blob(1, 'white', { bump: 0.42, seg: 4, seed: k * 2.3, squash: [1, 0.78, 0.88] }).geometry), PER = s.low ? 130 : 300, sets = mats.map((g) => { const m = s.many(g, PER, '#e9eef0', { tex: 'snow', texSize: 0.9, rough: 0.8 }); near.add(m.mesh); return m; });
  const P = sets.map((m) => Array.from({ length: PER }, (_, i) => { const r = Math.min(1.05, 0.045 * (1 - rand()) ** -0.62), o = { x: rand.range(-9, 9), y: rand.gauss() * 0.75, z: rand.range(-13, 3.4), r, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * TAU, rand() * TAU, 0)), w: rand.range(-0.25, 0.25), ph: rand() * TAU }; if (o.z > 0.5 && r > 0.26) o.z -= 5; m.tint(i, new THREE.Color('#edf2f4').lerp(new THREE.Color('#cdb79c'), rand() * 0.55)); return o; })), grit = s.many('ball', s.low ? 250 : 700, '#f4f7f8', { r: 0.02, seg: 1 }); near.add(grit.mesh); const Gt = Array.from({ length: grit.count }, () => [rand.range(-8, 8), rand.gauss() * 0.8, rand.range(-9, 3.6), rand.range(0.5, 1.5)]);
  const suit = astronaut(s, 0.42, '#d9793a'); suit.position.set(0.95, 0.42, 3.1); near.add(suit); suit.pose({ lArm: [-0.7, 0, 0.8], rArm: [-0.5, 0, -0.9], lLeg: [-0.4, 0, 0.1], rLeg: [0.1, 0, -0.1], rShin: [0.6, 0, 0], lShin: [0.5, 0, 0] }); const spin = new THREE.Quaternion(), up = V(0.3, 1, 0.2).normalize(), qq = new THREE.Quaternion(); let tn = 0;
  const drawNear = (dt) => { tn += dt; sets.forEach((m, k) => { P[k].forEach((o, i) => { o.x += dt * (-(o.z + 1) * 0.055); if (o.x > 9) o.x -= 18; if (o.x < -9) o.x += 18; const keep = o.z > 1.8 && Math.abs(o.x - 0.8) < 1.6 ? -2.4 : 0; m.turn(i, o.x, o.y * (1 + 0.12 * Math.sin(tn * 0.35 + o.ph)) + keep, o.z, o.r, qq.multiplyQuaternions(spin.setFromAxisAngle(up, tn * o.w), o.q)); }); m.done(); }); Gt.forEach((g, i) => { g[0] += dt * (-(g[2] + 1) * 0.055); if (g[0] > 8) g[0] -= 16; if (g[0] < -8) g[0] += 16; grit.at(i, g[0], g[1], g[2], g[3]); }); grit.done(); suit.position.y = 0.42 + 0.03 * Math.sin(tn * 0.7); suit.rotation.set(0.25 * Math.sin(tn * 0.21), 0.5 + 0.2 * Math.sin(tn * 0.17), 0.35); };
  const on = (f) => () => root.visible && far.visible && f(), inn = (f) => () => root.visible && near.visible && f(), W = (a) => far.localToWorld(V(...a));
  const plane = V(), side = () => Math.abs(plane.set(0, 1, 0).applyQuaternion(far.quaternion).dot(e2.copy(s.camera.position).normalize())), e2 = V();
  s.anchor('ring', on(() => W(spot(105000, 5.0)))); s.anchor('innerEdge', on(() => W(spot(INNER, p.solid ? front() : 5.35)))); s.anchor('outerEdge', on(() => W(spot(OUTER, p.solid ? front() : 5.35)))); s.anchor('line', on(() => line.mesh.visible && W(spot(LR[84], 5.2 + t * rate(LR[84]))))); s.anchor('thin', on(() => W(spot(OUTER * 0.97, 5.9)))); s.anchor('crumbs', on(() => sent >= 0 && W(sent < 2.2 ? ball.position.toArray() : spot(MR, 4.9 + (sent - 2.2) * 1.9 * Math.sqrt(GMS / MR ** 3) * TIME * 0.8))));
  s.anchor('ice', inn(() => { const o = P[0].reduce((a, b) => (Math.hypot(b.x + 1.4, b.z + 0.4) - b.r * 2 < Math.hypot(a.x + 1.4, a.z + 0.4) - a.r * 2 ? b : a)); return [o.x, o.y + o.r * 0.4, o.z + o.r * 0.7]; })); s.anchor('suitNear', inn(() => [0.98, suit.position.y + 0.3, 3.2]));
    return {
    root, restart(mark = false) { t = 0; sent = -1; marked = mark; if (root.visible && far.visible) drawFar(); }, send() { sent = 0; t = 0; },
    show() { far.visible = p.place === 'far'; near.visible = !far.visible; s.key.position.set(...(far.visible ? [6, 5.5, 7] : [-7, 6.5, 5])); s.key.intensity = far.visible ? 3 : 3.4; s.hemi.intensity = far.visible ? 0.28 : 0.4; if (far.visible) drawFar(); else drawNear(0); },
    update(dt) { if (near.visible) return drawNear(dt); saturn.ball.rotation.y += dt * ((TAU * TIME) / 38000); t += dt; if (t > 40 && sent < 0) t = 0; if (sent >= 0) sent += dt; drawFar(); },
    tell() { s.read('a', p.place === 'far' ? 'Saturn from about a million kilometres' : 'Inside the bright B ring'); s.read('b', 'About −180 °C'); s.read('c', p.place === 'far' ? '280,000 km wide, about 10 m thick' : 'Pieces from 1 cm to 10 m'); s.read('d', p.solid ? 'A solid plate would be torn: too slow inside, too fast outside' : `Inner edge ${fmt(ringSpeed(INNER), 0)} km/s, outer edge ${fmt(ringSpeed(OUTER), 0)} km/s`); },
    chart(ctx, w, h, k) { const { L: l, R, T, B: b } = frame(ctx, w, h, k), X = (r) => l + ((r - INNER) / (OUTER - INNER)) * (R - l), Y = (v) => b - ((v - 8) / 24) * (b - T), plate = (r) => Math.sqrt(GMS / 110000 ** 3) * r; ctx.fillStyle = k.accent; ctx.fillText('speed of a piece on its own orbit (km/s)', l, 12); ctx.fillStyle = k.hot; ctx.fillText(w > 460 ? 'speed in a solid plate' : 'solid plate', l + 235, 12); ctx.fillStyle = k.muted; ctx.textAlign = 'right'; for (const v of [10, 20, 30]) ctx.fillText(v, l - 5, Y(v) + 4); ctx.fillText('outer edge', R, h - 4); ctx.textAlign = 'left'; ctx.fillText('inner edge', l, h - 4); curve(ctx, 60, (f) => X(mix(INNER, OUTER, f)), (f) => Y(ringSpeed(mix(INNER, OUTER, f))), k.accent); curve(ctx, 60, (f) => X(mix(INNER, OUTER, f)), (f) => Y(plate(mix(INNER, OUTER, f))), k.hot, p.solid ? [] : [4, 5]); },
  };
}
