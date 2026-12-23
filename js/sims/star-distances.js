// Measuring stars, four scenes: parallax (first with a thumb, then with the path of the Earth and real angles), light that
// thins out with the square of the distance, the colour of hot things, and real stars sorted by colour and brightness.
import { fmt, clamp } from '../kit.js';
import { globe, hand, person, starfield, sun, table, telescope, tower, tree } from '../sim/props.js';
import { SCANS, dress } from '../sim/surfaces.js';
import { wobble } from '../sim/shapes.js';

const TAU = Math.PI * 2, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// Nearby and far stars: distance in light years (ESA Gaia and Hipparcos), temperature in kelvin.
const NEAR = { proxima: { name: 'Proxima', ly: 4.247, T: 2900 }, sirius: { name: 'Sirius', ly: 8.6, T: 9940 }, vega: { name: 'Vega', ly: 25, T: 9600 }, rigel: { name: 'Rigel', ly: 860, T: 12100 } };
const angleOf = (ly) => 3.2616 / ly; // seconds of arc
// Real stars: name, temperature (K), light (Sun = 1); the size follows from both. A name in front of | is shown.
const STARS = [['Sun|', 5772, 1], ['Sirius A|', 9940, 25.4], ['Sirius B|', 25370, 0.0245], ['Procyon A', 6530, 6.9], ['Procyon B', 7740, 0.0005], ['Proxima|', 2900, 0.0016], ['Alpha Centauri A', 5790, 1.52], ['Alpha Centauri B', 5260, 0.5], ['Barnard’s Star', 3190, 0.0035], ['Epsilon Eridani', 5080, 0.34], ['61 Cygni A', 4530, 0.15], ['Vega|', 9600, 40], ['Altair', 7550, 10.6], ['Fomalhaut', 8590, 16.6], ['Arcturus|', 4290, 170], ['Aldebaran', 3900, 440], ['Pollux', 4590, 33], ['Capella', 4970, 79], ['Regulus', 12460, 290], ['Spica|', 25300, 20500], ['Achernar', 15000, 3150], ['Bellatrix', 21800, 9200], ['Rigel|', 12100, 120000], ['Deneb', 8530, 196000], ['Betelgeuse|', 3600, 87000], ['Antares', 3660, 76000], ['Canopus', 7400, 10700], ['Polaris', 6015, 1260], ['Zeta Puppis', 40000, 600000], ['40 Eridani B', 16500, 0.013], ['Van Maanen’s Star', 6220, 0.00017], ['Gliese 581', 3500, 0.012], ['TRAPPIST-1', 2566, 0.00055], ['Wolf 359', 2750, 0.0011], ['Tau Ceti', 5340, 0.49], ['Lalande 21185', 3550, 0.022], ['Alkaid', 15540, 594], ['Elnath', 13800, 700], ['Alphecca', 9700, 74], ['Algol B', 4900, 6.9], ['Mira', 3000, 8400], ['Gacrux', 3690, 820], ['Dubhe', 4650, 316], ['Castor A', 10290, 52], ['70 Ophiuchi A', 5300, 0.59], ['Adhara', 22200, 38700], ['Sigma Draconis', 5290, 0.43]].map(([n, T, L]) => ({ name: n.replace('|', ''), tag: n.includes('|'), T, L, R: Math.sqrt(L) * (5772 / T) ** 2 }));
/** A star on the main sequence from its mass (Sun = 1): light, size, temperature, life in billions of years.
 * Small stars are mixed through and burn a larger share of their hydrogen: 6 million million years at 0.1, 1 million million at 0.2 (Laughlin 1997). */
const life = (m) => { const L = m < 0.43 ? 0.23 * m ** 2.3 : m < 2 ? m ** 4 : 1.4 * m ** 3.5, R = m < 1 ? m ** 0.8 : m ** 0.57; return { L, R, T: 5772 * (L / (R * R)) ** 0.25, years: (10 * m * Math.max(1, (0.43 / m) ** 1.33)) / L }; };
// Light of a hot body (Planck) and its colour for the eye (fit to the CIE curves).
const planck = (nm, T) => 1 / ((nm / 1000) ** 5 * (Math.exp(14387.8 / ((nm / 1000) * T)) - 1));
const lobe = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2), hues = new Map();
function hue(T) { // sRGB 0–1, as bright as possible, a little stronger than in reality
  const k = Math.round(T / 40); if (hues.has(k)) return hues.get(k); let X = 0, Y = 0, Z = 0; for (let l = 380; l <= 780; l += 10) { const p = planck(l, T); X += p * (1.056 * lobe(l, 599.8, 37.9, 31) + 0.362 * lobe(l, 442, 16, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2)); Y += p * (0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1)); Z += p * (1.217 * lobe(l, 437, 11.8, 36) + 0.681 * lobe(l, 459, 26, 13.8)); }
  let c = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((v) => Math.max(0, v)); const top = Math.max(...c); c = c.map((v) => (v / top) ** 1.45); hues.set(k, c); return c; // linear light
}
const EYES = 6.4; // cm between the eyes

export default {
  id: 'star-distances',
  label: 'A thumb that jumps between two eyes, the path of the Earth with a nearby star, a lamp and a wall, and a shelf of real stars',
  mood: 'night',
  shadow: 7,
  shade: 0,
  camera: { under: false, zoom: [0.4, 2.2] },
  views: {
    home: { from: [0.45, 4.3, 11], at: [0.45, 0.78, 0] },
    base: { from: [-3.1, 2.4, 4.6], at: [-2.5, 0.1, 0] },
    screen: { from: [0.6, 2.3, 6.2], at: [0.1, 1.95, 0] },
    thumb: { from: [0, 0, 6], at: [0, 0, 0], tall: true },
    bright: { from: [-6.6, 2.9, 7.4], at: [-0.95, 0.75, 0] },
    wall: { from: [-3.6, 2.2, 4.8], at: [1.0, 0.9, 0] },
    sky: { from: [0, 1.0, 10.4], at: [0, 2.75, 0] },
    iron: { from: [0.8, 1.5, 6], at: [0, 0.8, 0] },
    star: { from: [0, 0.4, 8], at: [0, 0, 0] },
    shelf: { from: [0.45, 3.1, 11.6], at: [0, 2.72, 0] },
    dwarfs: { from: [-0.6, 1.9, 6.4], at: [-0.2, 2.0, 0] },
    giants: { from: [2.4, 4.7, 6.2], at: [1.8, 4.6, 0] },
    sizes: { from: [0.8, 3.7, 14.6], at: [0.45, 3.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'parallax', options: [{ value: 'parallax', label: 'Two places, one star', view: 'home' }, { value: 'bright', label: 'Light thins out' }, { value: 'colour', label: 'Colour and heat', view: 'star' }, { value: 'shelf', label: 'The shelf of stars' }] },
    where: { label: 'Try it with', value: 'space', options: [{ value: 'thumb', label: 'Your thumb', view: 'thumb' }, { value: 'space', label: 'A star', view: 'home' }], when: (p) => p.mode === 'parallax' },
    reach: { label: 'Distance of the thumb', min: 15, max: 70, step: 1, value: 60, unit: 'cm', when: (p) => p.mode === 'parallax' && p.where === 'thumb' },
    star: { label: 'Star', value: 'proxima', options: Object.entries(NEAR).map(([value, n]) => ({ value, label: n.name })), when: (p) => p.mode === 'parallax' && p.where === 'space' },
    far: { label: 'Distance of the wall', min: 1, max: 4, step: 0.05, value: 1, format: (v) => `${fmt(v, 1)} m`, when: (p) => p.mode === 'bright' },
    thing: { label: 'Look at', value: 'star', options: [{ value: 'sky', label: 'Orion' }, { value: 'iron', label: 'Hot iron' }, { value: 'star', label: 'A star' }], when: (p) => p.mode === 'colour' },
    temp: { label: 'Temperature', min: 2.9, max: 4.5, step: 0.005, value: 3.761, format: (v) => (10 ** v < 1810 ? `${fmt(10 ** v - 273, 0)} °C` : `${Math.round(10 ** v / 100) * 100} K`.replace(/(\d)(\d{3}) K/, '$1,$2 K')), when: (p) => p.mode === 'colour' && p.thing !== 'sky' },
    mass: { label: 'Mass of a new star', min: -1, max: 1.35, step: 0.01, value: 0, format: (v) => `${fmt(10 ** v, 10 ** v < 1 ? 2 : 1)} × Sun`, when: (p) => p.mode === 'shelf' },
    real: { label: 'True sizes', value: false, when: (p) => p.mode === 'shelf' },
  },
  actions: { red: '3,000 K', white: 'Like the Sun', blue: '20,000 K', reset: 'Reset' },
  readouts: { a: 'You see', b: { parallax: 'It shifts by', bright: 'The patch covers', colour: 'Temperature', shelf: 'Temperature' }, c: { parallax: 'Distance', bright: 'Each tile gets', colour: 'Compare', shelf: 'Light' }, d: { parallax: 'In other words', bright: 'The rule', colour: 'Strongest light', shelf: 'Size and life' } },
  notes: {
    near: { title: 'A nearby star', text: 'Drawn at least a hundred thousand times too close. The angle that you read is the real one.' },
    wallStars: { title: 'Stars far behind', text: 'They are so far away that they do not seem to move. The near star slides to and fro in front of them.' },
    finger: { title: 'Your thumb', text: 'It jumps to the side when you change eyes. The nearer it is, the wider the jump.' },
    patch: { title: 'The same light', text: 'All the light that passes the frame lands here. The larger the patch, the less there is for each tile.' },
    ball: { title: 'Colour is a thermometer', text: 'Hotter things give off more light of every colour, and most of all more blue.' },
    sunHere: { title: 'The Sun', text: 'A rather ordinary star. Nine out of ten stars lie on the long band through its place.' },
    dwarf: { title: 'White dwarfs', text: 'White-hot but faint, so they must be tiny: about as large as the Earth.' },
  },
  anchors: ['january', 'july', 'eyepiece', 'towerFar', 'lampAt', 'frameAt', 'betelgeuse', 'rigel', 'tip', 'giant', 'mine', 'dim', 'hotEnd'],
  chart: { height: 120, label: 'Shift of a star through the year, brightness against distance, the spectrum of a hot body, or the life of stars' },

  build(s) {
    const { p } = s, stars = starfield(s, { n: s.low ? 350 : 800, r: 95, size: 0.18, band: true }); s.scene.add(stars);
    const scenes = { thumb: thumb(s), space: space(s), bright: bright(s), colour: colour(s), shelf: shelf(s) }, now = () => scenes[p.mode === 'parallax' ? p.where : p.mode], tell = () => { now().tell(); s.lab.redraw(); };
    const show = () => { const n = now(); for (const m of Object.values(scenes)) m.root.visible = m === n; stars.visible = n !== scenes.thumb && n !== scenes.shelf && n !== scenes.bright; s.key.color.set('#fff6e8'); s.key.castShadow = n !== scenes.space; n.show(); tell(); };
    const warm = (v, thing) => () => { s.set('mode', 'colour'); if (thing || p.thing !== 'star') s.set('thing', 'star'); s.set('temp', v); }; let clock = 0;
    return {
      on: { mode: show, where: show, thing: show, star: () => scenes.space.pick(), reach() { tell(); }, far() { tell(); }, temp: () => scenes.colour.heat(), mass: () => scenes.shelf.birth(), real() { tell(); } },
      act: { red: warm(3.477), white: warm(3.761), blue: warm(4.301), reset() { for (const [k, v] of Object.entries({ where: 'space', reach: 60, star: 'proxima', far: 1, thing: 'star', temp: 3.761, mass: 0, real: false })) s.set(k, v); show(); } },
      update(dt, t) { now().update(dt, t); if ((clock += dt) < 0.1) return; clock = 0; tell(); },
      chart(ctx, w, h, c) { ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; ctx.lineWidth = 1; now().chart(ctx, w, h, c); },
    };
  },
};

// ---------- small tools ----------

const frame = (ctx, w, h, c, L = 48) => { ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, 18); ctx.lineTo(L, h - 18); ctx.lineTo(w - 12, h - 18); ctx.stroke(); return { L, R: w - 12, T: 18, B: h - 18 }; };
const curve = (ctx, n, fx, fy, colour) => { ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx[i ? 'lineTo' : 'moveTo'](fx(i / n), fy(i / n)); ctx.stroke(); };
const dot = (ctx, x, y, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); };
const ground = (s, root, [w, d], [nx, nz], z0, height, colour, tex, size) => { const m = s.surface(s.low ? nx / 2 : nx, s.low ? nz / 2 : nz, w, d, colour, { paint: true, rough: 1 }); m.position.z = z0; m.material = m.material.clone(); if (!s.low) dress(m.material, { ...(SCANS[tex] || { tex, bump: 0.9, rough: 0.96 }), size }); const c = s.tone(colour); m.set((x, z) => height(x, z + z0), () => c); root.add(m); return m; };
/** Ball of glowing gas in the colour of its temperature. .heat(T) */
function glowing(s, r) {
  const g = sun(s, { r }), T = s.TSL, m = g.ball.material = g.ball.material.clone(), u = T.uniform(new s.THREE.Color()); if (s.low) m.colorNode = u; else { const p = T.positionGeometry.div(r), slow = T.time.mul(s.calm ? 0 : 0.045), cells = T.clamp(T.smoothstep(0.05, 0.75, T.mx_worley_noise_float(p.mul(15).add(slow))).mul(0.7).add(T.mx_noise_float(p.mul(2.6).sub(slow)).mul(0.6)).add(0.1), 0, 1), rim = T.float(1).sub(T.clamp(T.dot(T.normalView, T.positionViewDirection), 0, 1)); m.colorNode = T.mix(T.mix(u, T.vec3(1), 0.24), u.mul(0.9), cells).mul(T.mix(1, 0.6, rim.pow(2))); }
  g.heat = (K) => { const [a, b, c] = hue(K); u.value.setRGB(a, b, c); g.halo.material.color.setRGB(a, b, c); return g; }; return g;
}

// ---------- 1a. thumb ----------

function thumb(s) {
  const { p, THREE, TSL: T } = s, root = s.add(s.group()), world = s.group(); root.add(world); // ten centimetres are one unit; the eyes are at z = 6
  const sky = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false }), dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), sky); sky.colorNode = T.mix(T.color('#dbe8ea'), T.color('#5f9ccc'), T.smoothstep(-0.02, 0.4, T.normalize(T.positionGeometry).y)); dome.renderOrder = -2; root.add(dome);
  const high = (x, z) => -13 + 1.6 * wobble(x * 0.03, z * 0.03, 2) * smooth(-40, -120, z) + smooth(-122, -185, z) * 16, lawn = ground(s, world, [360, 190], [60, 40], -90, high, '#86a860', 'grass', 9); lawn.receiveShadow = false;
  const put = (o, x, z) => { o.position.set(x, high(x, z) - 0.15, z); world.add(o); return o; }; const tall = put(tower(s, { w: 13, h: 34, d: 13, floors: 9 }), 0, -128); tall.rotation.y = 0.35; for (const [x, z, h, k] of [[-16, -118, 17, 1], [-27, -126, 21, 2], [17, -122, 16, 3], [-44, -120, 18, 1], [-62, -130, 23, 3], [33, -128, 20, 2], [47, -119, 16, 1], [62, -126, 21, 3], [74, -118, 17, 1]]) put(tree(s, { h, kind: 'round', seed: k }), x, z);
  const arm = s.group(), h = hand(s, { size: 1.55 }); arm.add(h); h.curl(1); h.rotation.set(0, 0, 0); // fist with the thumb up: fingers away from you, back of the hand to the right
  const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)); h.quaternion.setFromRotationMatrix(basis); const J = h.children.filter((o) => o.isGroup || o.type === 'Group'); const th = J.at(-1); th.rotation.set(-0.05, 0.1, 1.5); if (th.children[0]) th.children[0].rotation.x = -0.1; h.position.set(0, -0.78, 0.55);
  const sleeve = s.loft([{ at: [0, -0.83, 0.4], r: 0.31 }, { at: [0.12, -1.1, 1.6], r: 0.4 }, { at: [0.95, -2.5, 5.4], r: 0.6 }], 'accent', { rough: 0.95, tex: 'fabric', texSize: 0.5 }); arm.add(sleeve); root.add(arm);
  let eye = 1, side = 1, t = 0; const tag = s.label('', () => root.visible && [0, 1.45, 0], { side: 'top', tone: 'warn', priority: 3 }), jump = () => 2 * Math.atan(EYES / 2 / p.reach) / TAU * 360; s.anchor('finger', () => root.visible && [arm.position.x, 0.1, arm.position.z + 0.1]); s.anchor('towerFar', () => root.visible && [world.position.x, 12, -121]);
  return {
    root, show() { s.key.position.set(-6, 9, 7); s.key.intensity = 2.3; s.hemi.intensity = 0.95; }, update(dt) { t += dt; if (t > 1.5) { t = 0; eye = -eye; } side += (eye - side) * Math.min(1, dt * (s.calm ? 3 : 11)); const x = -side * (EYES / 20); world.position.x = x; arm.position.set(x, 0, 6 - p.reach / 10); tag.set(eye > 0 ? 'right eye open' : 'left eye open'); },
    tell() { s.read('a', 'Your thumb, with eyes 6.4 cm apart'); s.read('b', `${fmt(jump(), 1)}°`); s.read('c', `${fmt(p.reach, 0)} cm`); s.read('d', 'Half the distance, twice the jump'); },
    chart(ctx, w, hh, k) { const { L, R, T: a, B } = frame(ctx, w, hh, k), X = (d) => L + (d / 75) * (R - L), Y = (v) => B - (v / 26) * (B - a); ctx.fillStyle = k.muted; ctx.fillText('jump of the thumb (degrees)', L, 12); ctx.textAlign = 'right'; ctx.fillText('20°', L - 5, Y(20) + 4); ctx.fillText('10°', L - 5, Y(10) + 4); ctx.fillText('distance (cm) →', R, hh - 4); ctx.textAlign = 'center'; for (const d of [20, 40]) ctx.fillText(d, X(d), hh - 4); curve(ctx, 80, (f) => X(15 + f * 60), (f) => Y((2 * Math.atan(EYES / 2 / (15 + f * 60)) * 360) / TAU), k.accent); dot(ctx, X(p.reach), Y(jump()), k.hot); },
  };
}

// ---------- 1b. the same with a star ----------

function space(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), SX = -3.5, R = 1.15, WX = 4.6; // Sun, path of the Earth, wall of far stars
  const star = sun(s, { r: 0.24 }), lamp = new THREE.PointLight('#fff4e0', 3.2, 0, 0); star.position.x = SX; star.add(lamp); root.add(star); const ring = s.ring(R, 0.008, '#6fa3dd', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.8 }); ring.position.x = SX; root.add(ring);
  const earth = globe(s, { r: 0.17, real: true, light: star }), ghosts = [1, -1].map(() => { const g = s.ball(0.1, '#7fb2ea', { opacity: 0.5, plain: true }); root.add(g); return g; }); root.add(earth); ghosts[0].position.set(SX, 0, R); ghosts[1].position.set(SX, 0, -R);
  const near = glowing(s, 0.17), rand = s.rng(14), field = s.many('ball', 150, 'white', { r: 0.03, plain: true, seg: 1 }); root.add(near, field.mesh); for (let i = 0; i < 150; i++) { const q = hue(3500 + 9000 * rand() ** 2), v = 0.45 + 0.55 * rand(); field.at(i, WX + rand.range(-0.15, 0.5), rand.range(-1.3, 1.35), rand.range(-2.9, 2.9), 0.35 + 0.9 * rand() ** 3).tint(i, new THREE.Color(q[0] * v, q[1] * v, q[2] * v)); } field.done();
  const line = s.rope(1, '#ffe08a', { r: 0.009, plain: true }), faint = [0, 1].map(() => s.rope(1, '#ffe08a', { r: 0.0045, plain: true, opacity: 0.35 })), spot = s.ring(0.12, 0.012, 'hot', { plain: true }), track = s.rope(1, 'hot', { r: 0.012, plain: true }); for (const r of [line, ...faint, track]) root.add(r.bodies.mesh, r.joints.mesh); spot.rotation.y = Math.PI / 2; root.add(spot);
  // What the telescope shows: a round picture of the sky, always turned to the reader.
  const eye = s.group(), E = 1.02; eye.position.set(-0.15, 2.45, 0.2); root.add(eye); eye.add(s.disc(E, '#0a0f1c', { rot: [0, 0, 0], plain: true }), s.ring(E, 0.05, 'steel'), s.ring(E + 0.05, 0.02, 'black')); const far = s.many('ball', 46, 'white', { r: 0.02, plain: true, seg: 1 }); eye.add(far.mesh); for (let i = 0; i < 46; i++) { const a = rand() * TAU, r = Math.sqrt(rand()) * E * 0.93, q = hue(3400 + 9000 * rand() ** 2), v = rand.range(0.4, 1); far.at(i, Math.cos(a) * r, Math.sin(a) * r, 0.02, 0.4 + 1.1 * rand() ** 3).tint(i, new THREE.Color(q[0] * v, q[1] * v, q[2] * v)); } far.done();
  const image = glowing(s, 0.06), scale = s.rope(1, 'white', { r: 0.008, plain: true }), oval = s.ring(1, 0.006, 'hot', { plain: true, opacity: 0.75 }); image.halo.scale.setScalar(0.3); eye.add(image, scale.bodies.mesh, scale.joints.mesh, oval); scale.set([[-0.36, -0.78, 0.03], [0.36, -0.78, 0.03]]); s.label('1 second of arc', () => root.visible && [-0.15, 1.7, 0.25], { side: 'top', plain: true }); // 0.72 units
  let m = 0.4; const N = () => NEAR[p.star], X = () => mix(-0.55, 3.4, Math.log(N().ly / 4) / Math.log(250)), hit = (z) => { const k = (WX - SX) / (X() - SX); return z * (1 - k); }, on = (f) => () => root.visible && f();
  const pick = () => { near.position.set(X(), 0, 0); near.heat(N().T); image.heat(N().T); faint.forEach((r, i) => r.set([ghosts[i].position, [WX, 0, hit(ghosts[i].position.z)]])); track.set([[WX, 0, hit(R)], [WX, 0, hit(-R)]]); const a = angleOf(N().ly) * 0.72; oval.scale.set(Math.max(a, 0.004), Math.max(a * 0.55, 0.003), 1); draw(); };
  function draw() { earth.position.set(SX + R * Math.sin(m) * -1, 0, R * Math.cos(m)); const e = earth.position, k = (WX - e.x) / (X() - e.x), z = e.z * (1 - k); line.set([e, [WX, 0, z]]); spot.position.set(WX, 0, z); const a = angleOf(N().ly) * 0.72; image.position.set((-e.z / R) * a, ((e.x - SX) / R) * a * 0.55, 0.06); }
  s.anchor('near', on(() => near.position)); s.anchor('wallStars', on(() => [WX, 0.5, 1.4])); s.anchor('january', on(() => ghosts[0].position)); s.anchor('july', on(() => ghosts[1].position)); s.anchor('eyepiece', on(() => [image.position.x - 0.15, image.position.y + 2.45, 0.3])); s.label('January', on(() => ghosts[0].position), { side: 'bottom', plain: true }); s.label('July', on(() => ghosts[1].position), { side: 'top', plain: true }); s.label('in the telescope', on(() => [-0.15, 3.5, 0.2]), { side: 'top', plain: true }); const tag = s.label('', on(() => near.position), { side: 'bottom', tone: 'warn' });
  return {
    root, pick, show() { s.key.position.set(3, 5, 8); s.key.intensity = 0.25; s.hemi.intensity = 0.3; tag.set(N().name); pick(); }, update(dt) { m += dt * 0.95; earth.rotation.y += dt * 2; tag.set(N().name); eye.quaternion.copy(s.camera.quaternion); draw(); },
    tell() { const n = N(), a = angleOf(n.ly), km = 0.02575 / (a / 206265) / 1000; s.read('a', n.name); s.read('b', `${fmt(a, a < 0.01 ? 4 : 2)} seconds of arc (parallax)`); s.read('c', `${fmt(n.ly, n.ly < 10 ? 1 : 0)} light years`); s.read('d', `As small as a 2-euro coin seen from ${km < 10 ? fmt(km, 0) : Math.round(km / 10 ** Math.floor(Math.log10(km) - 1)) * 10 ** Math.floor(Math.log10(km) - 1)} km`.replace(/(\d)(\d{3}) km/, '$1,$2 km')); },
    chart(ctx, w, h, k) { const { L, R: r, T, B } = frame(ctx, w, h, k), Xx = (f) => L + f * (r - L), Y = (v) => (T + B) / 2 - (v / 0.85) * ((B - T) / 2); ctx.fillStyle = k.muted; ctx.fillText('where the star stands in the telescope (seconds of arc)', L, 12); ctx.textAlign = 'right'; ctx.fillText('+0.5', L - 5, Y(0.5) + 4); ctx.fillText('0', L - 5, Y(0) + 4); ctx.fillText('−0.5', L - 5, Y(-0.5) + 4); ctx.textAlign = 'center'; for (const [f, n] of [[0.02, 'Jan'], [0.25, 'Apr'], [0.5, 'Jul'], [0.75, 'Oct']]) ctx.fillText(n, Math.max(Xx(f), L + 10), h - 4); const a = angleOf(N().ly); curve(ctx, 100, Xx, (f) => Y(-a * Math.cos(f * TAU)), k.accent); const f = (((m / TAU) % 1) + 1) % 1; dot(ctx, Xx(f), Y(-a * Math.cos(f * TAU)), k.hot); },
  };
}

// ---------- 2. light thins out ----------

function bright(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), U = 1.75, LX = -3.9, Y0 = 0.98, W = 0.34; // one metre, lamp, height of the axis, half a tile
  const top = table(s, { w: 9.2, d: 3.2, y: -0.56, name: 'darkwood', legs: 1.12 }); root.add(top); root.add(s.box(34, 13, 0.1, '#343a48', { at: [4, 4.6, -5.5], cast: false, tex: 'plaster', texSize: 2.2 }), s.box(0.1, 13, 26, '#2f3542', { at: [13, 4.6, 4], cast: false, tex: 'plaster', texSize: 2.2 }), s.box(34, 0.1, 26, '#4a3c30', { at: [4, -1.85, 5], cast: false, tex: 'planks', texSize: 3 }));
  const rail = s.group(...[-0.35, 0.35].map((z) => s.cyl(0.035, 8.2, 'steel', { at: [0, -0.5, z], rot: [0, 0, Math.PI / 2] }))); root.add(rail); for (let i = 0; i <= 4; i++) { root.add(s.box(0.02, 0.012, 0.16, 'white', { r: 0, at: [LX + i * U, -0.555, 0.75], plain: true })); s.label(`${i} m`, () => root.visible && [LX + i * U, -0.55, 0.95], { side: 'bottom', plain: true }); }
  const holder = (x, h) => s.group(s.box(0.34, 0.14, 0.9, 'iron', { r: 0.02, at: [x, -0.44, 0] }), s.cyl(0.04, h, 'steel', { at: [x, -0.4 + h / 2, 0] })); const lampB = glowing(s, 0.17); lampB.position.set(LX, Y0, 0); lampB.heat(5772); lampB.halo.scale.setScalar(1.5); root.add(holder(LX, 1.2), lampB);
  const plate = s.group(), hole = W, big = 1.12, t = 0.05; for (const [y, z, h, d] of [[0, (big + hole) / 2, big * 2, big - hole], [0, -(big + hole) / 2, big * 2, big - hole], [(big + hole) / 2, 0, big - hole, hole * 2], [-(big + hole) / 2, 0, big - hole, hole * 2]]) plate.add(s.box(t, h, d, 'black', { r: 0.008, at: [0, y, z] })); for (const [y, z, h, d] of [[0, hole, hole * 2 + 0.06, 0.03], [0, -hole, hole * 2 + 0.06, 0.03], [hole, 0, 0.03, hole * 2 + 0.06], [-hole, 0, 0.03, hole * 2 + 0.06]]) plate.add(s.box(t + 0.03, h, d, 'gold', { r: 0.006, at: [0, y, z] })); plate.position.set(LX + U, Y0, 0); root.add(plate, s.box(0.34, 0.14, 0.9, 'iron', { r: 0.02, at: [LX + U, -0.44, 0] }));
  const wall = s.group(), tiles = Array.from({ length: 25 }, (_, i) => { const m = s.box(0.05, W * 2 - 0.03, W * 2 - 0.03, '#ffffff', { r: 0.01 }); m.material = m.material.clone(); const a = (i % 5) - 2, b = Math.floor(i / 5) - 2; m.position.set(0.03, b * W * 2, a * W * 2); wall.add(m); return m; }); wall.add(s.box(0.05, W * 10 + 0.12, W * 10 + 0.12, 'wood', { at: [0.075, 0, 0] }), s.box(0.34, 0.14, 1.1, 'iron', { r: 0.02, at: [0.15, -0.44 - Y0, 0] })); root.add(wall); wall.position.y = Y0;
  const shine = s.mesh(new THREE.PlaneGeometry(1, 1), '#fff2c8', { plain: true, opacity: 0.9, side: 'double' }); shine.rotation.y = -Math.PI / 2; wall.add(shine); const beam = s.mesh(new THREE.BufferGeometry(), '#ffe7a6', { plain: true, opacity: 0.085, side: 'double' }); beam.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 3), 3)); root.add(beam); beam.renderOrder = 4; const edges = [0, 1, 2, 3].map(() => { const r = s.rope(1, '#ffe08a', { r: 0.007, plain: true, opacity: 0.6 }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const rand = s.rng(6), N = s.low ? 140 : 300, dots = s.many('ball', N, '#fff0b8', { r: 0.022, plain: true, seg: 1 }); root.add(dots.mesh); const D = Array.from({ length: N }, () => [rand.range(-1, 1), rand.range(-1, 1), rand()]); const on = (f) => () => root.visible && f(), wx = () => LX + p.far * U; s.anchor('patch', on(() => [wx() - 0.02, Y0 + W * p.far * 0.5, W * p.far * 0.6])); s.anchor('lampAt', on(() => [LX, Y0 + 0.17, 0.1])); s.anchor('frameAt', on(() => [LX + U, Y0 + W, 0.3])); s.anchor('dim', on(() => [wx() - 0.02, Y0 - W * 0.5, W * 0.6])); const tag = s.label('', on(() => [wx(), Y0 + W * 5 + 0.05, 0]), { side: 'top', tone: 'warn' });
  return {
    root, show() { s.key.position.set(-3, 8, 7); s.key.intensity = 0.65; s.hemi.intensity = 0.5; },
    update(dt, time) {
      const d = p.far, x = wx(), a = W * d, B = 1 / (d * d); wall.position.x = x + 0.03; shine.scale.set(a * 2, a * 2, 1); shine.position.set(-0.005, 0, 0); shine.material = shine.material.userData.own ? shine.material : Object.assign(shine.material.clone(), { userData: { own: true } }); shine.material.opacity = 0.16 + 0.8 * B ** 0.8; plate.visible = d > 1.02; tiles.forEach((m) => { m.material.color.set('#c9ccd2'); });
      const q = beam.geometry.attributes.position, cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; cs.forEach(([y, z], i) => { const [y2, z2] = cs[(i + 1) % 4]; q.setXYZ(i * 3, LX, Y0, 0); q.setXYZ(i * 3 + 1, x, Y0 + y * a, z * a); q.setXYZ(i * 3 + 2, x, Y0 + y2 * a, z2 * a); edges[i].set([[LX, Y0, 0], [x, Y0 + y * a, z * a]]); }); q.needsUpdate = true;
      D.forEach(([y, z, u], i) => { const f = (u + time * 0.16) % 1, k = f * 4.2; if (k > d) { dots.at(i, x - 0.03, Y0 + y * a, z * a, 1); } else dots.at(i, LX + k * U, Y0 + y * W * k, z * W * k, 1); }); dots.done(); tag.set(`${fmt(B * 100, 0)} % on each tile`);
    },
    tell() { const d = p.far; s.read('a', 'A lamp and a white wall'); s.read('b', `${fmt(d * d, 1)} tiles`); s.read('c', `${fmt(100 / (d * d), 0)} % of the light`); s.read('d', 'Twice as far: a quarter. Three times: a ninth'); },
    chart(ctx, w, h, k) { const { L, R, T, B } = frame(ctx, w, h, k), X = (d) => L + ((d - 1) / 3) * (R - L - 10), Y = (v) => B - v * (B - T) * 0.92; ctx.fillStyle = k.muted; ctx.fillText('light on one tile', L, 12); ctx.textAlign = 'right'; ctx.fillText('100 %', L - 4, Y(1) + 4); ctx.fillText('25 %', L - 4, Y(0.25) + 4); ctx.textAlign = 'center'; for (const d of [1, 2, 3, 4]) ctx.fillText(`${d} m`, Math.max(X(d), L + 10), h - 4); curve(ctx, 80, (f) => X(1 + f * 3), (f) => Y(1 / (1 + f * 3) ** 2), k.accent); dot(ctx, X(p.far), Y(1 / p.far ** 2), k.hot); },
  };
}

// ---------- 3. colour ----------

function colour(s) {
  const { p, THREE } = s, root = s.add(s.group()), sky = s.group(), forge = s.group(), ball = glowing(s, 1.45), C = new THREE.Color(); root.add(sky, forge, ball);
  // Orion as it stands in the southern sky in winter. Right ascension and declination in degrees, magnitude, temperature.
  const ORION = [['Betelgeuse', 88.8, 7.4, 0.4, 3600], ['Rigel', 78.6, -8.2, 0.1, 12100], ['', 81.3, 6.3, 1.6, 21800], ['', 83, -0.3, 2.2, 29500], ['', 84.05, -1.2, 1.7, 27000], ['', 85.2, -1.9, 1.8, 29000], ['', 86.9, -9.7, 2.1, 26000], ['', 83.8, 9.9, 3.4, 35000], ['Sirius', 101.3, -16.7, -1.5, 9940], ['Aldebaran', 69, 16.5, 0.9, 3900], ['', 83.8, -5.4, 4, 30000]], K = 0.19, at = (ra, de) => [-(ra - 84) * K * Math.cos(de * 0.01745), 4.15 + de * K, -4];
  const pins = ORION.map(([n, ra, de, mag, T]) => { const g = s.group(), k = 0.05 * 2.512 ** (-mag * 0.22), q = hue(T), b = s.ball(k, 'white', { plain: true, seg: 16 }), h = s.glow('white', k * 11, { opacity: 0.75 }); b.material = b.material.clone(); b.material.color.setRGB(...q.map((v) => mix(v, 1, 0.25))); h.material.color.setRGB(...q); g.add(b, h); g.position.set(...at(ra, de)); sky.add(g); if (n) s.label(n, () => root.visible && sky.visible && g.position, { side: n === 'Rigel' ? 'right' : 'top', plain: true }); return g; });
  for (const [a, b] of [[0, 5], [2, 3], [3, 4], [4, 5], [3, 1], [5, 6], [0, 2], [0, 7], [2, 7], [1, 6]]) { const r = s.rope(1, '#8fa6cc', { r: 0.006, plain: true, opacity: 0.28 }); sky.add(r.bodies.mesh, r.joints.mesh); r.set([pins[a].position, pins[b].position]); }
  const hill = (x, z) => 0.13 * wobble(x * 0.6, z * 0.8, 3) + smooth(0, -5, z) * 0.35 * (1 + wobble(x * 0.5, 1, 4)) - 0.1; ground(s, sky, [24, 11], [90, 44], 0.6, hill, '#6b8658', 'grass', 1.3); const tel = telescope(s, { h: 1.25 }); tel.position.set(-0.75, hill(-0.75, 1.2), 1.2); tel.aim?.(0.7, 1.35); sky.add(tel); const you = person(s, { h: 1.2, shirt: 'orange', sleeves: 'long', hairstyle: 'bun' }); you.position.set(0.55, hill(0.55, 1.3), 1.3); you.rotation.y = 2.7; you.pose({ rArm: [-2.3, 0, 0.1], head: [-0.4, 0, 0] }); sky.add(you); for (const [x, z, h] of [[-5, -1.4, 1.7], [-3.9, -2.2, 1.35], [4.6, -1.7, 1.6], [5.7, -0.8, 1.9]]) { const t = tree(s, { h, kind: 'pine', seed: 1 }); t.position.set(x, hill(x, z) - 0.03, z); sky.add(t); }
  // A bar of iron on the anvil.
  forge.add(s.cyl(0.72, 1.0, 'bark', { at: [0, -0.62, 0] }), s.disc(0.7, 'wood', { at: [0, -0.115, 0], tex: 'wood' })); forge.add(s.extrude([[-0.42, 0], [0.42, 0], [0.38, 0.1], [0.2, 0.17], [0.16, 0.36], [0.3, 0.44], [0.78, 0.46], [0.78, 0.72], [-0.42, 0.72], [-1.25, 0.66], [-1.02, 0.56], [-0.55, 0.45], [-0.3, 0.42], [-0.16, 0.34], [-0.2, 0.17], [-0.38, 0.1]], 0.42, '#5a5e63', { bevel: 0.025, metal: 0.65, rough: 0.42, at: [0, -0.1, 0] })); forge.add(s.disc(6, '#4d453f', { at: [0, -1.12, 0], tex: 'stone', texSize: 1.8, receive: true }));
  const bar = new THREE.BoxGeometry(2.5, 0.085, 0.13, 60, 1, 1), heat = s.TSL.uniform(0), glowC = s.TSL.uniform(new THREE.Color()), iron = new THREE.MeshStandardNodeMaterial({ color: '#4a4d52', metalness: 0.6, roughness: 0.5 }); { const T = s.TSL, k = T.smoothstep(1.1, -0.35, T.positionGeometry.x); iron.emissiveNode = glowC.mul(k.pow(1.6)).mul(heat); iron.colorNode = T.mix(T.color('#565a60'), T.color('#2e2624'), k.mul(heat)); } const rod = new THREE.Mesh(bar, iron); rod.castShadow = true; rod.position.set(0.45, 0.72, 0.02); rod.rotation.y = 0.08; const aura = s.glow('#ff7a30', 1.7, { opacity: 0.5 }), lampF = new THREE.PointLight('#ff7a30', 0, 6, 1.6); aura.position.set(-0.35, 0.78, 0.15); lampF.position.set(-0.3, 1.15, 0.5); forge.add(rod, aura, lampF, s.cyl(0.095, 1.1, 'wood', { at: [2.05, 0.72, -0.11], rot: [0, 0.08, Math.PI / 2] }));
  const hammer = s.group(s.cyl(0.05, 1.35, 'wood', { rot: [0, 0, Math.PI / 2] }), s.box(0.24, 0.24, 0.52, 'iron', { r: 0.03, at: [-0.62, 0.02, 0] })); hammer.position.set(1.25, -1.0, 1.0); hammer.rotation.y = 0.5; forge.add(hammer); forge.position.y = 0;
  const on = (f) => () => root.visible && f(), K0 = () => 10 ** p.temp, KI = () => Math.min(1800, K0()), heatUp = () => { ball.heat(Math.max(1000, K0())); const T = KI(), q = hue(T); glowC.value.setRGB(...q); const v = smooth(780, 1500, T); heat.value = v * 1.35; aura.material.color.setRGB(...q); aura.material.opacity = 0.62 * v; lampF.color.setRGB(...q); lampF.intensity = 7 * v; };
  s.anchor('ball', on(() => ball.visible && [0.55, 0.75, 1.1])); s.anchor('betelgeuse', on(() => sky.visible && pins[0].position)); s.anchor('rigel', on(() => sky.visible && pins[1].position)); s.anchor('hotEnd', on(() => forge.visible && [-0.6, 0.78, 0.12])); s.anchor('tip', on(() => forge.visible && [1.5, 0.76, 0]));
  return {
    root, heat() { heatUp(); if (root.visible) { s.lab.redraw(); } }, show() { const v = p.thing; sky.visible = v === 'sky'; forge.visible = v === 'iron'; ball.visible = v === 'star'; s.key.position.set(-4, 6, 7); s.key.intensity = v === 'sky' ? 1.1 : 0.9; s.key.color.set(v === 'sky' ? '#b9ccff' : '#cfd9ff'); s.hemi.intensity = v === 'sky' ? 0.5 : 0.42; heatUp(); }, update(dt) { ball.rotation.y += dt * 0.12; },
    tell() { const T = p.thing === 'iron' ? KI() : K0(), peak = 2.898e6 / T; if (p.thing === 'sky') { s.read('a', 'Orion, high in the south in January'); s.read('b', 'Betelgeuse 3,600 K, Rigel 12,100 K'); s.read('c', 'Betelgeuse about 550, Rigel about 860 light years away'); s.read('d', 'Betelgeuse infrared, Rigel ultraviolet'); return; } s.read('a', p.thing === 'iron' ? 'A bar of iron' : T < 3700 ? 'Like Betelgeuse or Proxima' : T < 5200 ? 'Like Arcturus' : T < 6200 ? 'Like the Sun' : T < 11000 ? 'Like Sirius or Vega' : 'Like Rigel or Spica'); s.read('b', p.thing === 'iron' ? `${(Math.round((T - 273) / 5) * 5).toLocaleString('en-US')} °C` : `${(Math.round(T / 100) * 100).toLocaleString('en-US')} kelvin`); s.read('c', `A square metre gives ${fmt((T / 5772) ** 4, T < 4000 ? 3 : T < 9000 ? 1 : 0)} × as much light as on the Sun`); s.read('d', `${Math.round(peak).toLocaleString('en-US')} nm: ${peak > 780 ? 'infrared, felt as heat' : peak < 380 ? 'ultraviolet' : 'visible light'}`); },
    chart(ctx, w, h, k) { const { L, R, T: a, B } = frame(ctx, w, h, k), T = p.thing === 'iron' ? KI() : p.thing === 'sky' ? 12100 : K0(), X = (nm) => L + ((nm - 100) / 1500) * (R - L), top = (t) => { const pk = 2.898e6 / t; let m = 0; for (let l = 100; l <= 1600; l += 20) m = Math.max(m, planck(l, t)); return pk > 100 ? m : planck(100, t); }; for (let nm = 380; nm < 760; nm += 5) { const q = (nm - 380) / 380, col = [[110, 60, 200], [60, 90, 230], [40, 180, 200], [60, 190, 80], [230, 210, 50], [235, 130, 40], [210, 50, 40]], i = Math.min(5, Math.floor(q * 6)), f = q * 6 - i; ctx.fillStyle = `rgba(${[0, 1, 2].map((j) => Math.round(mix(col[i][j], col[i + 1][j], f)))},.32)`; ctx.fillRect(X(nm), a, X(nm + 5) - X(nm) + 0.6, B - a); }
      const line = (t, c2, m) => curve(ctx, 100, (f) => X(100 + f * 1500), (f) => B - (planck(100 + f * 1500, t) / m) * (B - a) * 0.95, c2); if (p.thing === 'sky') { line(12100, k.cold, top(12100)); line(3600, k.hot, top(3600)); } else line(T, k.accent, top(T)); ctx.fillStyle = k.muted; ctx.textAlign = 'left'; ctx.fillText('how much light of each colour', L, 12); ctx.textAlign = 'center'; ctx.fillText('ultraviolet', X(240), h - 4); ctx.fillText('visible', X(570), h - 4); ctx.fillText('infrared (heat)', X(1150), h - 4); },
  };
}

// ---------- 4. the shelf ----------

function shelf(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 8.2, H = 5.7, Z = 0.06, X = (T) => W / 2 - 0.45 - ((Math.log10(T) - Math.log10(2300)) / (Math.log10(45000) - Math.log10(2300))) * (W - 0.9), Y = (L) => 0.28 + ((Math.log10(L) + 4.2) / 10.4) * (H - 0.5);
  // A shallow wooden case with a dark back; the axes are painted on it.
  const art = s.paint(1640, 1140, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1c2438'); g.addColorStop(1, '#131a2a'); c.fillStyle = g; c.fillRect(0, 0, w, h); const px = (x) => ((x + W / 2) / W) * w, py = (y) => h - (y / H) * h; c.strokeStyle = 'rgba(170,190,225,.2)'; c.lineWidth = 2; for (let e = -4; e <= 6; e += 2) { c.beginPath(); c.moveTo(0, py(Y(10 ** e))); c.lineTo(w, py(Y(10 ** e))); c.stroke(); } for (const T of [30000, 20000, 10000, 6000, 4000, 3000]) { c.beginPath(); c.moveTo(px(X(T)), 0); c.lineTo(px(X(T)), h); c.stroke(); }
    c.lineWidth = 74; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,214,150,.11)'; c.beginPath(); for (let i = 0; i <= 60; i++) { const q = life(10 ** (-1.05 + (i / 60) * 2.6)); c[i ? 'lineTo' : 'moveTo'](px(X(q.T)), py(Y(q.L))); } c.stroke(); });
  const back = s.textured(new THREE.BoxGeometry(W, H, 0.08), art, { rough: 0.95 }); back.position.set(0, H / 2, -0.04); root.add(back); const rim = (w, h, x, y) => root.add(s.box(w, h, 0.5, 'wood', { at: [x, y, 0.13] })); rim(W + 0.36, 0.18, 0, -0.09); rim(W + 0.36, 0.18, 0, H + 0.09); rim(0.18, H, -W / 2 - 0.09, H / 2); rim(0.18, H, W / 2 + 0.09, H / 2); root.add(s.box(26, 0.1, 9, '#2b2621', { at: [0, -0.72, 1.4], tex: 'planks', texSize: 3 }), s.box(26, 13, 0.1, '#3a3f4a', { at: [0, 4.5, -1.1], tex: 'plaster', texSize: 2 }), s.box(W + 0.2, 0.5, 0.7, 'darkwood', { at: [0, -0.43, 0] }));
  const c = new THREE.Color(), balls = STARS.map((q) => { const m = s.ball(1, 'white', { plain: true, seg: 40 }), [a, b, d] = hue(q.T), T = s.TSL; m.material = m.material.clone(); m.material.color.setRGB(a, b, d); if (!s.low) { const rim2 = T.float(1).sub(T.clamp(T.dot(T.normalView, T.positionViewDirection), 0, 1)); m.material.colorNode = T.mix(T.mix(T.materialColor, T.vec3(1), 0.35), T.materialColor.mul(0.5), rim2.pow(1.4)); } root.add(m); const pin = s.cyl(0.012, 1, 'gold', { rot: [Math.PI / 2, 0, 0] }); root.add(pin); return { ...q, m, pin, x: X(q.T), y: Y(q.L) }; }), of = (n) => balls.find((b) => b.name === n);
  const mark = s.group(s.ring(1, 0.09, 'hot', { plain: true })), own = glowing(s, 1); mark.scale.setScalar(0.3); root.add(mark, own); let k = 0; // 0: handy sizes, 1: true sizes
  const small = (R) => 0.068 * clamp(R, 0.004, 1200) ** 0.23, trueR = (R) => R * 0.0022, size = (R) => mix(small(R), trueR(R), k); const on = (f) => () => root.visible && f(), put = (b) => { const r = Math.max(0.006, size(b.R)), z = Z + 0.22 * (1 - k) + r * 0.2 * (1 - k); b.m.scale.setScalar(r); b.m.position.set(b.x, b.y, z); b.pin.scale.y = Math.max(0.02, z); b.pin.position.set(b.x, b.y, z / 2); }; const draw = () => { balls.forEach(put); birth(); };
  function birth() { const q = life(10 ** p.mass), x = X(q.T), y = Y(q.L), r = Math.max(0.012, size(q.R)); own.position.set(x, y, Z + 0.32); own.scale.setScalar(r); own.heat(q.T); own.halo.scale.setScalar(4.4); mark.position.set(x, y, Z + 0.33); mark.scale.setScalar(Math.max(0.2, r * 1.5)); }
  for (const b of balls) if (b.tag) s.label(b.name, on(() => (k < 0.5 || b.name !== 'Arcturus') && [b.x, b.y + Math.min(1.4, Math.max(0.05, size(b.R)) * 0.9), b.m.position.z]), { side: 'top', plain: true }); const Ax = (t, x, y, side) => s.label(t, on(() => [x, y, 0.4]), { side, plain: true }); for (const [T, t] of [[30000, '30,000 K'], [10000, '10,000 K'], [6000, '6,000 K'], [3000, '3,000 K']]) Ax(t, X(T), 0.02, 'bottom'); for (const [L, t] of [[1e6, 'a million Suns'], [1e4, '10,000'], [100, '100'], [1, '1 Sun'], [0.01, '1/100'], [1e-4, '1/10,000']]) Ax(t, -W / 2 - 0.12, Y(L), 'left');
  s.anchor('sunHere', on(() => of('Sun').m.position)); s.anchor('dwarf', on(() => of('Sirius B').m.position)); s.anchor('giant', on(() => { const b = of('Betelgeuse'); return [b.x - b.m.scale.x * 0.45 * k, b.y - b.m.scale.x * 0.45 * k, b.m.position.z + b.m.scale.x * 0.76 * k]; })); s.anchor('mine', on(() => own.position));
  return {
    root, birth() { if (root.visible) birth(); }, show() { s.key.position.set(-4, 8, 9); s.key.intensity = 2.0; s.hemi.intensity = 0.75; draw(); }, update(dt) { const goal = p.real ? 1 : 0, old = k; k += clamp(goal - k, -dt * 0.7, dt * 0.7); if (k !== old) draw(); mark.rotation.z += dt * 0.4; own.rotation.y += dt * 0.3; },
    tell() { const m = 10 ** p.mass, q = life(m); if (p.real) { const g = STARS.find((e) => e.name === 'Betelgeuse'); s.read('a', 'Betelgeuse in its true size'); s.read('b', `${g.T.toLocaleString('en-US')} kelvin`); s.read('c', `Shines like ${g.L.toLocaleString('en-US')} Suns`); s.read('d', `${Math.round(g.R / 10) * 10} × as wide as the Sun`); return; } s.read('a', `A new star of ${fmt(m, m < 1 ? 2 : 1)} Sun masses`); s.read('b', `${(Math.round(q.T / 100) * 100).toLocaleString('en-US')} kelvin`); s.read('c', `Shines like ${q.L < 0.1 ? fmt(q.L, 4) : q.L < 100 ? fmt(q.L, 1) : Math.round(q.L).toLocaleString('en-GB')} Suns`); s.read('d', `${fmt(q.R, q.R < 1 ? 2 : 1)} × as wide as the Sun, lives ${q.years > 2000 ? 'thousands of billions of years' : q.years > 1 ? `${fmt(q.years, 0)} billion years` : `${fmt(q.years * 1000, 0)} million years`}`); },
    chart(ctx, w, h, kk) { const { L, R, T, B } = frame(ctx, w, h, kk), Xx = (m) => L + ((m + 1) / 2.35) * (R - L), Yy = (v) => B - ((v + 3) / 6.8) * (B - T); ctx.fillStyle = kk.muted; ctx.fillText('life of a star against its mass', L, 12); ctx.textAlign = 'right'; ctx.fillText('10 billion y', L + 62, Yy(1) - 3); ctx.fillText('10 million y', L + 62, Yy(-2) - 3); ctx.textAlign = 'center'; for (const [m, t] of [[-1, '0.1'], [0, '1 Sun'], [1, '10 Suns']]) ctx.fillText(t, Math.max(Xx(m), L + 12), h - 4); curve(ctx, 80, (f) => Xx(-1 + f * 2.35), (f) => Yy(Math.log10(life(10 ** (-1 + f * 2.35)).years)), kk.accent); dot(ctx, Xx(p.mass), Yy(Math.log10(life(10 ** p.mass).years)), kk.hot); },
  };
}
