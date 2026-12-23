// Stars, five scenes: light’s way from the Sun’s core to an apple, nuclei fusing in the core (moving under
// real repulsion, sped-up odds), the life of the Sun at true scale (Schröder & Smith 2008), a heavy star
// whose atoms end up in a person, and stars of any mass with their colour, size and lifetime.
import { fmt, clamp } from '../kit.js';
import { sun, starfield, tree, person, globe, planet } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const TAU = Math.PI * 2;
// the Sun’s life: slider position, age (billion years), brightness, surface temperature, radius (Sun today = 1), mass
const LIFE = [[0, 0, 0.7, 5596, 0.89, 1], [3, 4.58, 1, 5774, 1, 1], [4, 7.13, 1.26, 5820, 1.11, 1], [5, 10, 1.84, 5751, 1.37, 1], [5.8, 11.5, 2.4, 5000, 2.3, 1], [6.5, 12.05, 34, 4500, 9.6, 0.99], [7, 12.15, 400, 3700, 49, 0.93], [7.5, 12.17, 2730, 2602, 256, 0.668], [7.8, 12.171, 53.7, 4667, 11.2, 0.668], [8.4, 12.27, 90, 4500, 16, 0.66], [8.9, 12.3, 2090, 3200, 149, 0.546], [9.2, 12.3001, 3500, 9000, 8, 0.541], [9.4, 12.301, 1500, 90000, 0.02, 0.54], [10, 12.6, 0.02, 20000, 0.013, 0.54]];
const at = (u) => { let i = 0; while (i < LIFE.length - 2 && LIFE[i + 1][0] < u) i++; const a = LIFE[i], b = LIFE[i + 1], t = clamp((u - a[0]) / (b[0] - a[0]), 0, 1), ln = (k) => Math.exp(Math.log(a[k]) * (1 - t) + Math.log(b[k]) * t); return { age: a[1] + (b[1] - a[1]) * t, L: ln(2), T: ln(3), R: ln(4), M: ln(5) }; };
const ageText = (u) => { const g = at(u).age; return `${fmt(g, g > 12.1 && g < 12.4 ? 2 : 1)} billion years`; };
/** Colour of a glowing body, 0–1 per channel. */
const heat = (T) => { const t = clamp(T, 1200, 40000) / 100, r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332, g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755, b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; return [r, g, b].map((v) => clamp(v, 0, 255) / 255); };
const star = (m) => { const L = m < 0.43 ? 0.23 * m ** 2.3 : m < 2 ? m ** 4 : 1.4 * m ** 3.5, R = m ** (m < 1 ? 0.8 : 0.57), T = 5772 * (L / R ** 2) ** 0.25; /* the same rules as in star-distances.js */ return { L, R, T, life: ((10 * m) / L) * Math.max(1, (0.43 / m) ** 1.33), /* small stars stir themselves and burn nearly all of their hydrogen: about 6,000 billion years at 0.1 (Laughlin 1997) */ end: m < 0.45 ? 'A small white dwarf' : m < 8 ? 'Red giant, then a white dwarf' : m < 20 ? 'Supernova, then a neutron star' : 'Supernova or collapse to a black hole' }; };
// the atoms of a body: share by weight, share by number, colour, layer of the star they start from
const ATOMS = [['Oxygen', 0.65, 0.24, 'red', 1.0], ['Carbon', 0.185, 0.12, '#8f97a8', 1.4], ['Hydrogen', 0.095, 0.62, '#f4f4f0', 2.25], ['Nitrogen', 0.032, 0.012, 'physics', 1.8], ['Calcium', 0.015, 0.004, 'green', 0.6], ['Phosphorus', 0.011, 0.002, 'orange', 0.75], ['Iron and others', 0.012, 0.002, 'copper', 0.35]];
const SHELLS = [[2.4, '#f4f4f0', 'hydrogen'], [1.95, '#f0dca0', 'helium'], [1.5, '#8f97a8', 'carbon'], [1.12, '#c4453a', 'oxygen'], [0.72, '#c98a3a', 'silicon'], [0.4, '#7c5a48', 'iron']];
const STAGE = [[0.12, 'The heavy star shines'], [0.19, 'The iron core collapses'], [0.42, 'The star explodes'], [0.66, 'Its atoms mix with other gas'], [0.86, 'New stars and planets form'], [2, 'Atoms in a person']];

/** Skin of a star of any colour: islands of hot gas that rise and sink, darker towards the rim. .cells: how many lie across the star. */
function starSkin(s, colour, cells = 13) {
  const { THREE, TSL: T } = s, m = new THREE.MeshBasicNodeMaterial({ color: colour }); m.cells = T.uniform(cells); if (s.low) return m;
  const p = T.normalize(T.positionGeometry), slow = s.calm ? T.float(0) : T.time.mul(0.045), drift = T.vec3(slow, slow.mul(0.6), slow.negate()), rim = T.float(1).sub(T.clamp(T.dot(T.normalView, T.positionViewDirection), 0, 1));
  const cell = T.smoothstep(0.05, 0.75, T.mx_worley_noise_float(p.mul(m.cells).add(drift))), patch = T.mx_noise_float(p.mul(m.cells.mul(0.2)).sub(drift)), light = T.mix(1.12, 0.88, cell.mul(0.75).add(patch.mul(0.4)).clamp(0, 1));
  m.colorNode = T.mix(T.materialColor.mul(light), T.pow(T.materialColor, T.vec3(1.8)).mul(0.62), rim.pow(2.3).mul(0.7)); return m;
}

/** A small piece of Earth that floats in space: meadow on top, soil and rock below. top(r): height of the meadow. */
function isle(s, R, top) {
  const { THREE } = s, SEG = s.low ? 48 : 96, g = s.group(), rim = (a) => R * (1 + 0.035 * wobble(Math.cos(a) * 3, Math.sin(a) * 3, 2));
  const net = (rows, at) => { const P = [], I = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= SEG; i++) { const a = (i / SEG) * TAU, [r, y] = at(j / rows, a); P.push(Math.cos(a) * r, y, Math.sin(a) * r); } for (let j = 0; j < rows; j++) for (let i = 0; i < SEG; i++) { const k = j * (SEG + 1) + i; I.push(k, k + SEG + 1, k + 1, k + 1, k + SEG + 1, k + SEG + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return q; };
  const edge = top(R) - 0.05, rough = (a, v) => 1 + 0.12 * wobble(Math.cos(a) * 4, v * 6, Math.sin(a) * 4) + 0.06 * wobble(Math.cos(a) * 11, v * 15, Math.sin(a) * 11);
  g.add(s.mesh(net(16, (v, a) => { const r = rim(a) * (1 - v); return [r, v ? top(r) - 0.03 * Math.max(0, 1 - v * 8) ** 2 : edge]; }), 'grass', { texSize: 0.8 }));
  g.add(s.mesh(net(8, (v, a) => [rim(a) * (1 - 0.16 * v ** 2) * (v ? rough(a, v) * 0.99 : 1), edge - 0.17 * v]), 'soil', { texSize: 0.7, side: 'double' }), s.mesh(net(12, (v, a) => [rim(a) * 0.86 * rough(a, 1 + v) * Math.sqrt(1 - v ** 1.5), edge - 0.15 - 0.42 * v + 0.03 * wobble(Math.cos(a) * 3, v * 4, Math.sin(a) * 3)]), 'rock', { texSize: 0.8, side: 'double' }));
  return g;
}

/** Soft round puffs of light: .put(i, x, y, z, size, r, g, b, alpha), then .done(). */
function puffs(s, root, n) {
  const { THREE, TSL: T } = s, at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), col = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); col.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), a = T.instancedDynamicBufferAttribute(at), c = T.instancedDynamicBufferAttribute(col), d = T.smoothstep(0.5, 0, T.length(T.uv().sub(0.5)));
  m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = c.rgb; m.opacityNode = d.mul(d).mul(c.a);
  const mesh = new THREE.Sprite(m), A = at.array, C = col.array; mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 3; root.add(mesh);
  return { mesh, put(i, x, y, z, k, r, g, b, o) { const j = i * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = k; C[j] = r; C[j + 1] = g; C[j + 2] = b; C[j + 3] = o; }, hide(i) { A[i * 4 + 3] = 0; C[i * 4 + 3] = 0; }, done() { at.needsUpdate = true; col.needsUpdate = true; } };
}

/** An apple with its stalk, about 2 r wide. */
const apple = (s, r = 0.065) => s.group(s.lathe([[0, -0.72], [0.22, -0.88], [0.5, -0.78], [0.84, -0.36], [1, 0.12], [0.94, 0.5], [0.68, 0.78], [0.36, 0.82], [0.12, 0.66], [0, 0.55]].map(([x, y]) => [x * r, y * r]), '#c43a2a', { rough: 0.32, seg: 32 }), s.tube([[0, 0.5 * r, 0], [0.05 * r, 0.95 * r, 0], [0.2 * r, 1.35 * r, 0]], 0.07 * r, 'bark', { seg: 8 }));

export default {
  id: 'stars',
  label: 'The Sun cut open, with light wandering from its core to the surface and then flying to a tree on Earth',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.25, 2.4] },
  views: {
    home: { from: [1.1, 2.3, 11.2], at: [0.72, 0.05, 0] },
    inside: { from: [1.6, 1.4, 6], at: [-1.2, 0, 0.3] },
    plant: { from: [4.4, 1.2, 4.8], at: [4.2, 0.35, 0] },
    core: { from: [0, 1.6, 8.6], at: [0, 0, 0] },
    life: { from: [0, 5.6, 9.6], at: [0, 0, 0] },
    close: { from: [0, 2, 4.4], at: [0, 0, 0] },
    dust: { from: [3.6, 1.8, 9.2], at: [0, 0, 0] },
    you: { from: [0, 0.3, 7], at: [0, 0, 0] },
    mass: { from: [0, 1, 9.6], at: [0.3, 0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'sun', options: [{ value: 'sun', label: 'Light’s journey', view: 'home' }, { value: 'core', label: 'In the core' }, { value: 'life', label: 'The Sun’s life' }, { value: 'dust', label: 'Stardust' }, { value: 'mass', label: 'Other stars' }] },
    temp: { label: 'Temperature', min: 2, max: 30, step: 1, value: 15, unit: 'million °C', digits: 0, when: (p) => p.mode === 'core' },
    age: { label: 'Age of the Sun', min: 0, max: 10, step: 0.01, value: 3, format: ageText, when: (p) => p.mode === 'life' },
    time: { label: 'From the star to you', min: 0, max: 1, step: 0.002, value: 0, format: (v) => STAGE.find((e) => v < e[0])[1], when: (p) => p.mode === 'dust' },
    count: { label: 'Share of each atom', value: 'weight', options: [{ value: 'weight', label: 'By weight' }, { value: 'number', label: 'By number' }], when: (p) => p.mode === 'dust' },
    mass: { label: 'Mass of the star', min: -1, max: 1.6, step: 0.01, value: 0, format: (v) => `${fmt(10 ** v, 10 ** v < 3 ? 2 : 0)} Suns`, when: (p) => p.mode === 'mass' },
    ref: { label: 'Compare with the Sun', value: true, when: (p) => p.mode === 'mass' },
  },
  actions: { boom: 'Explode the star', dwarf: 'Red dwarf', one: 'The Sun', ten: '10 Suns', reset: 'Reset' },
  readouts: { a: { sun: 'You see', core: 'Up to now', life: 'Age of the Sun', dust: 'Now', mass: 'Width' }, b: { sun: 'Heat', core: 'Temperature', life: 'Surface', dust: 'The star', mass: 'Surface' }, c: { sun: 'Core to surface', core: 'The nuclei', life: 'Brightness', dust: 'Made in stars', mass: 'Brightness' }, d: { sun: 'Surface to Earth', core: 'The whole Sun', life: 'Width', dust: 'Hydrogen', mass: 'It shines for' } },
  notes: {
    middle: { title: 'The core', text: 'Only here, at 15 million °C, do hydrogen nuclei fuse. All sunlight starts in this small part.' },
    tree: { title: 'A leaf on Earth', text: 'It catches sunlight and stores the energy in sugar. The apple is made with it, and so is your lunch.' },
    helium: { title: 'Helium', text: 'Two red protons and two grey neutrons. It weighs 0.7 percent less than the hydrogen that went in.' },
    path: { title: 'Earth’s path', text: 'The Sun and the paths have their true scale. The planets themselves are drawn far too large.' },
    shell: { title: 'Layers like an onion', text: 'The deeper, the hotter, and the heavier the atoms that are made. Iron in the middle is the last step.' },
    star: { title: 'Your star', text: 'Colour and temperature are roughly right. The sizes are squeezed, so that small and large stars fit in one picture.' },
  },
  anchors: ['wander', 'skin', 'apple', 'proton', 'flash', 'sunball', 'earth', 'then', 'shed', 'boom', 'born', 'person', 'heart'],
  chart: { height: 112, label: 'How long light travels, what is lost in fusion, the brightness of the Sun over its life, the atoms of a body, or a star’s spectrum' },

  build(s) {
    const { p, THREE } = s, V = (...a) => new THREE.Vector3(...a), rand = s.rng(11), rootOf = () => s.add(s.group());
    s.scene.add(starfield(s, { n: s.low ? 300 : 700, r: 60, size: 0.12 }));
    s.key.position.set(-6, 4, 9);
    const own = (m, c) => { m.material = m.material.clone(); m.material.color.set(c); return m; };
    /** A ball with the front right quarter cut away; paint(ctx, size) draws the cut. */
    const cutaway = (r, skin, cells, paint) => { const g = s.group(), tex = s.paint(1024, 1024, (c, w) => paint(c, w)), shell = new THREE.Mesh(new THREE.SphereGeometry(r, 72, 48, Math.PI, Math.PI * 1.5), starSkin(s, skin, cells)); g.add(shell); for (const y of [0, -Math.PI / 2]) { const m = new THREE.MeshBasicNodeMaterial({ map: tex, side: THREE.DoubleSide }), f = new THREE.Mesh(new THREE.CircleGeometry(r, 48, -Math.PI / 2, Math.PI), m); f.rotation.y = y; g.add(f); } return g; };

    // ----- 1. from the core to the apple -----
    const trip = rootOf(), RS = 2.1, X0 = -1.9, CORE = 0.25 * RS, RAD = 0.71 * RS, XE = 4.4;
    const solar = cutaway(RS, '#ffbe3c', 26, (c, w) => { const h = w / 2, g = c.createRadialGradient(h, h, 0, h, h, h); for (const [t, k] of [[0, '#fffbe6'], [0.22, '#fff0b0'], [0.27, '#ffd257'], [0.68, '#f08a24'], [0.715, '#d35c18'], [0.75, '#df7420'], [0.93, '#ee9a2c'], [1, '#fbc24a']]) g.addColorStop(t, k); c.fillStyle = g; c.fillRect(0, 0, w, w); const q = s.rng(3), ray = (a, r0, r1, wide, k) => { c.strokeStyle = k; c.lineWidth = wide; c.beginPath(); c.moveTo(h + Math.cos(a) * r0 * h, h + Math.sin(a) * r0 * h); c.lineTo(h + Math.cos(a) * r1 * h, h + Math.sin(a) * r1 * h); c.stroke(); };
      for (let i = 0; i < 520; i++) { const a = q() * TAU, r0 = q.range(0.27, 0.6); ray(a, r0, r0 + q.range(0.04, 0.1), 2, q() < 0.5 ? 'rgba(255,240,180,.10)' : 'rgba(150,50,0,.10)'); } // light fights its way outwards
      for (let i = 0; i < 2600; i++) { const a = q() * TAU, up = Math.cos(a * 27 + 0.5 * Math.sin(a * 5)), r0 = q.range(0.73, 0.93); ray(a, r0, r0 + q.range(0.03, 0.07), 7, up > 0 ? `rgba(255,206,110,${0.045 * up})` : `rgba(160,52,8,${-0.045 * up})`); } // hot gas rises, cooler gas sinks
      c.strokeStyle = 'rgba(120,40,0,.35)'; c.lineWidth = 3; for (const r of [0.25, 0.71]) { c.beginPath(); c.arc(h, h, r * h, 0, 7); c.stroke(); } });
    solar.position.x = X0; trip.add(solar); const shine = s.glow('sun', 8, { opacity: 0.32 }); shine.position.set(X0, 0, -1); trip.add(shine);
    const CELLS = 9, LOOP = 11, boil = s.many('ball', CELLS * LOOP, '#ffe6a8', { r: 0.024, plain: true, seg: 8 }); trip.add(boil.mesh);
    const NL = s.low ? 60 : 110, rays = s.many('ball', NL, 'yellow', { r: 0.045, plain: true, seg: 10 }), walk = Array.from({ length: NL }, (_, i) => ({ x: 0, y: 0, a: 0, out: false, t: (i / NL) * 14, gone: true })); trip.add(rays.mesh);
    const hill = isle(s, 0.95, (r) => -0.34 - 0.14 * r * r); hill.position.set(XE, 0, 0); const plant = tree(s, { h: 1.35 }); plant.position.set(XE - 0.15, -0.36, 0); const eater = person(s, { h: 0.55, shirt: 'teal' }); eater.position.set(XE + 0.5, -0.4, 0.2); eater.pose({ rArm: [-1.5, 0, 0.2], rFore: [-1.1, 0, 0] }); { const snack = apple(s, 0.045); snack.position.set(0, -0.31, 0.03); eater.joints.rFore.add(snack); } trip.add(hill, plant, eater);
    const crown = V(XE - 0.15, 0.55, 0), apples = [[-0.28, 0.25, 0.38], [0.1, 0.4, 0.45], [0.27, 0.18, 0.36]].map(([x, y, z]) => { const a = apple(s); a.position.set(crown.x + x, y, z); trip.add(a); return a; });
    const sugar = s.many('ball', 12, 'white', { r: 0.028, plain: true, seg: 8 }); trip.add(sugar.mesh);
    s.label('core', () => trip.visible && [X0 + 0.2, -0.22, 0.3], { side: 'center', plain: true }); s.label('Earth, not to scale', () => trip.visible && [XE, -1.02, 0], { side: 'bottom', plain: true });
    const roam = (dt, t) => {
      walk.forEach((o, i) => {
        o.t += dt; if (o.gone) { if (o.t < 14) { rays.hide(i); return; } o.gone = false; o.out = false; o.t = rand.range(0, 6); o.x = rand.range(0.02, CORE); o.y = rand.range(-CORE, CORE) * 0.8; }
        if (!o.out) { o.a = rand.range(0, TAU); const r = Math.hypot(o.x, o.y) + 1e-6, v = 0.045; o.x += Math.cos(o.a) * v + (o.x / r) * 0.004; o.y += Math.sin(o.a) * v + (o.y / r) * 0.004; if (o.x < 0.03) o.x = 0.03; if (r > RAD) { o.x += (o.x / r) * dt * 1.2; o.y += (o.y / r) * dt * 1.2; } if (r > RS) { o.out = true; const goal = i % 2 ? Math.atan2(crown.y - o.y + rand.range(-0.3, 0.3), crown.x - X0 - o.x) : Math.atan2(o.y, o.x) + rand.range(-0.5, 0.5); o.vx = Math.cos(goal) * 3; o.vy = Math.sin(goal) * 3; } }
        else { o.x += o.vx * dt; o.y += o.vy * dt; if (Math.hypot(o.x + X0 - crown.x, o.y - crown.y) < 0.42 || Math.hypot(o.x, o.y) > 9) { o.gone = true; o.t = rand.range(6, 14); } }
        const r = Math.hypot(o.x, o.y); rays.at(i, X0 + o.x, o.y, 0.03, 1); rays.tint(i, r < CORE ? 'violet' : r < RAD ? 'blue' : o.out ? 'yellow' : 'white');
      }); rays.done();
      for (let c = 0; c < CELLS; c++) { const a = (-0.42 + (0.84 * (c + 0.5)) / CELLS) * Math.PI, dir = c % 2 ? 1 : -1; for (let k = 0; k < LOOP; k++) { const w = t * 0.9 * dir + (k / LOOP) * TAU, r = 0.855 * RS + Math.cos(w) * 0.19, b = a + (Math.sin(w) * 0.2) / RS; boil.at(c * LOOP + k, X0 + Math.cos(b) * r, Math.sin(b) * r, 0.025, 1 + 0.35 * Math.cos(w)); } } boil.done();
      for (let k = 0; k < 12; k++) { const u = (t * 0.16 + k / 12) % 1, a = apples[k % 3].position; sugar.at(k, crown.x + (a.x - crown.x) * u + Math.sin(k * 5) * 0.2 * (1 - u), crown.y + 0.12 + (a.y - crown.y - 0.12) * u, 0.42 + (a.z - 0.4) * u, 1); } sugar.done(); apples.forEach((a, i) => a.scale.setScalar(1 + 0.12 * Math.sin(t * 1.4 + i * 2)));
    };

    // ----- 2. the core: nuclei that repel each other, and stick if they come close enough -----
    const heart = rootOf(), BOX = V(3.6, 1.9, 1.3), CAP = 150, prot = s.many('ball', CAP, 'red', { r: 0.13 }), neut = s.many('ball', CAP, 'steel', { r: 0.13 }); heart.add(prot.mesh, neut.mesh);
    const light = s.many('ball', 40, 'yellow', { r: 0.05, plain: true }), ghost = s.many('ball', 20, 'white', { r: 0.03, plain: true }); heart.add(light.mesh, ghost.mesh);
    const pops = Array.from({ length: 4 }, () => { const g = s.glow('yellow', 1.8, { opacity: 0 }); heart.add(g); return { g, t: 9 }; });
    const KIND = [[1, 0], [1, 1], [2, 1], [2, 2]], SLOTS = [[0, 0, 0], [0.17, 0.06, 0], [0.04, 0.17, 0.08], [-0.1, 0.09, -0.12]]; // hydrogen, heavy hydrogen, light helium, helium
    let nuclei = [], made = 0, joined = 0, last = null; const flying = [], ghosts = [];
    const fresh = (edge) => { const q = V(rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1)).multiply(BOX); if (edge) q.x = rand.pick([-1, 1]) * BOX.x; const v = V(rand.gauss(), rand.gauss(), rand.gauss()); return { k: 0, x: q, v, t: 0, r: rand() * 6 }; };
    const fill = () => { nuclei = Array.from({ length: 50 }, (_, i) => { const n = fresh(false); n.k = i === 12 ? 3 : i < 4 ? 2 : i < 6 ? 1 : 0; if (i === 12) { n.t = -25; n.x.set(0.6, 0.3, 0.8); } return n; }); made = joined = wait = 0; last = null; flying.length = ghosts.length = 0; };
    const emit = (q, helium) => { const f = pops.reduce((a, b) => (a.t > b.t ? a : b)); f.t = 0; f.g.position.copy(q); f.big = helium; for (let i = 0; i < (helium ? 5 : 2); i++) flying.push({ x: q.clone(), v: V(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(4), t: 0 }); if (!helium) ghosts.push({ x: q.clone(), v: V(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(9), t: 0 }); };
    const d = V(), mid = V();
    let wait = 0; // seconds since the last new helium: then two light helium nuclei are led together, so that it can be seen
    const fuse = (dt) => {
      const light3 = (wait += dt) > 3.5 ? nuclei.filter((n) => n.k === 2).slice(0, 2) : []; if (light3.length === 2) { const [g, h] = light3; d.subVectors(h.x, g.x); const r = d.length() + 1e-6; g.v.lerp(d.clone().multiplyScalar(1.6 / r), Math.min(1, dt * 5)); h.v.lerp(d.clone().multiplyScalar(-1.6 / r), Math.min(1, dt * 5)); }
      const busy = nuclei.reduce((a, n) => a + (n.k === 1 || n.k === 2), 0) > 9; // keep mostly hydrogen in the picture
      const vt = 0.52 * Math.sqrt(p.temp / 15) * 1.75;
      for (let i = 0; i < nuclei.length; i++) for (let j = i + 1; j < nuclei.length; j++) {
        const a = nuclei[i], b = nuclei[j]; if (a.dead || b.dead) continue; d.subVectors(a.x, b.x); const r2 = d.lengthSq(); if (r2 > 1.7) continue; const r = Math.sqrt(r2), f = light3.includes(a) && light3.includes(b) ? 0 : (0.42 * KIND[a.k][0] * KIND[b.k][0]) / (r2 + 0.02); a.v.addScaledVector(d, (f / r / (1 + a.k)) * dt); b.v.addScaledVector(d, (-f / r / (1 + b.k)) * dt);
        if (r > 0.36) continue; const key = a.k + b.k * 10, pair = Math.min(a.k, b.k) * 10 + Math.max(a.k, b.k); mid.addVectors(a.x, b.x).multiplyScalar(0.5);
        const join = pair === 0 ? (!busy && rand() < 0.3 ? 1 : 0) : pair === 1 ? 2 : pair === 22 ? 3 : 0; if (!join || key < 0) continue;
        a.k = join; a.x.copy(mid); a.v.add(b.v).multiplyScalar(0.5); a.t = 0; b.dead = true; joined++; emit(mid, join === 3); if (join === 3) { made++; wait = 0; last = a; for (let n = 0; n < 2; n++) { const h = fresh(false); h.x.copy(mid).add(V(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.5)); nuclei.push(h); } }
      }
      nuclei = nuclei.filter((n) => !n.dead && !(n.k === 3 && n.t > 9)); while (nuclei.reduce((a, n) => a + (n.k === 0), 0) < 34) nuclei.push(fresh(true));
      const cool = 1 - Math.exp(-dt * 1.2); let ip = 0, ineu = 0;
      for (const n of nuclei) { n.t += dt; const v = n.v.length() + 1e-6, want = (vt / Math.sqrt(1 + n.k)) * 1.6; n.v.multiplyScalar(1 + ((want - v) / v) * cool * 0.6); n.x.addScaledVector(n.v, dt); for (const k of ['x', 'y', 'z']) if (Math.abs(n.x[k]) > BOX[k]) { n.x[k] = Math.sign(n.x[k]) * BOX[k]; n.v[k] *= -1; } n.r += dt * 1.5; const c = Math.cos(n.r), q = Math.sin(n.r), [np, nn] = KIND[n.k]; for (let i = 0; i < np + nn; i++) { const o = SLOTS[i], x = n.x.x + o[0] * c - o[2] * q, z = n.x.z + o[0] * q + o[2] * c, y = n.x.y + o[1]; if (i % 2 === 0 && ip < CAP && i / 2 < np) prot.at(ip++, x, y, z, 1); else if (ineu < CAP && (i - 1) / 2 < nn) neut.at(ineu++, x, y, z, 1); } }
      for (let i = ip; i < CAP; i++) prot.hide(i); for (let i = ineu; i < CAP; i++) neut.hide(i); prot.done(); neut.done();
      for (const [list, mesh, n] of [[flying, light, 40], [ghosts, ghost, 20]]) { for (const o of list) { o.t += dt; o.x.addScaledVector(o.v, dt); } while (list.length && (list[0].t > 1.6 || list.length > n)) list.shift(); for (let i = 0; i < n; i++) { const o = list[i]; if (o) mesh.at(i, o.x.x, o.x.y, o.x.z, 1); else mesh.hide(i); } mesh.done(); }
      for (const f of pops) { f.t += dt; f.g.material.opacity = Math.max(0, (f.big ? 0.9 : 0.45) * (1 - f.t / 0.9)); }
    };

    // ----- 3. the Sun’s life: 1 unit = 100 radii of today’s Sun -----
    const life = rootOf(), AU = 2.15, lamp = new THREE.PointLight('#fff4e0', 3.2, 0, 0), orbs = [['Mercury', 0.387, 0.05, '#b3a79a', 0.24], ['Venus', 0.723, 0.07, '#e8cf9a', 0.62], ['Earth', 1, 0.075, '#4f93d8', 1], ['Mars', 1.524, 0.055, '#c9623c', 1.88]].map(([name, a, r, c, T], i) => { const b = planet(s, name.toLowerCase(), { r, light: lamp }), ring = s.ring(1, 0.004, 'faint', { rot: [Math.PI / 2, 0, 0], plain: true, seg: 120 }); life.add(b, ring); s.label(name, () => life.visible && b.visible && s.camera.position.length() > 6 && b, { side: 'top', plain: true }); return { name, a, b, ring, T, ph: i * 1.9 + 0.6 }; });
    life.add(lamp); const ember = own(s.ball(0.075, 'rock'), '#b08a5a'); life.add(ember); // the Earth once it has dried out
    const giant = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), starSkin(s, '#ffffff')), halo = s.glow('#fff', 1, { opacity: 0.6 }); halo.material = halo.material.clone(); life.add(giant, halo);
    const PUFFS = s.low ? 260 : 700, puff = puffs(s, life, PUFFS), dirs = Array.from({ length: PUFFS }, (_, i) => { const y = 1 - (2 * i + 1) / PUFFS, a = i * 2.39996, r = Math.sqrt(1 - y * y); return V(Math.cos(a) * r, y, Math.sin(a) * r).applyAxisAngle(V(1, 0, 0), 1); }); /* evenly over a ball */ const veil = s.glow('teal', 7, { opacity: 0 }); veil.material = veil.material.clone(); life.add(veil);
    const wet = globe(s, { r: 0.72, real: true, light: [0, 0, 60] }), dry = globe(s, { r: 0.715, ocean: '#c9a878', ground: '#94704a', ice: false }), then = s.group(wet, dry); then.position.set(-3.75, 1.85, 0); life.add(then); wet.ball.material.transparent = true;
    const thenTag = s.label('', () => life.visible && then.visible && [then.position.x, then.position.y - 0.75, 0], { side: 'bottom', plain: true });
    let now = at(3);
    const grow = () => {
      now = at(p.age); const r = now.R / 100, c = heat(now.T); giant.scale.setScalar(Math.max(r, 0.014)); giant.material.color.setRGB(...c, THREE.SRGBColorSpace); halo.material.color.setRGB(...c, THREE.SRGBColorSpace); halo.scale.setScalar(Math.max(r * 3.1, 0.5 + 0.16 * Math.log10(now.L + 1))); const lost = p.age > 9.05 ? clamp((p.age - 9.05) / 0.95, 0, 1) : 0;
      dirs.forEach((v, i) => { if (!lost) { puff.hide(i); return; } const k = (i % 7) / 7, q = (1.5 + lost * (2.2 + k * 0.9)) * (0.97 + 0.05 * wobble(v.x * 3, v.y * 3, v.z * 3)), f = (s.low ? 0.075 : 0.03) * (1 - 0.6 * lost) * (1 + 0.75 * wobble(v.x * 4, v.y * 4, v.z * 4)); if (k > 0.55) puff.put(i, v.x * q, v.y * q, v.z * q, 1.5, 1, 0.3, 0.3, f * 1.7); else puff.put(i, v.x * q, v.y * q, v.z * q, 1.6, 0.22, 0.85, 0.72, f); }); puff.done(); veil.material.opacity = lost ? 0.4 * (1 - lost * 0.6) : 0; veil.scale.setScalar(5 + lost * 4); // glowing shell: hydrogen red outside, oxygen green inside
      const gone = p.age >= 7.4; for (const o of orbs) { const d2 = (o.a * AU) / now.M; o.d = o.name === 'Mars' || p.age < 7 ? d2 : Math.min(d2, o.a * AU * 1.22); o.ring.scale.setScalar(o.d); o.b.visible = o.name === 'Mars' || (o.name === 'Earth' ? !gone : p.age < (o.name === 'Venus' ? 7.33 : 7.18)); o.ring.visible = o.b.visible; }
      const boil2 = clamp((p.age - 3.35) / 0.5, 0, 1), glow = clamp((p.age - 6.3) / 0.9, 0, 1); { const m = dry.ball.material; m.color.setRGB(1, 1 - 0.55 * glow, 1 - 0.7 * glow); m.emissive.setRGB(1, 0.16, 0.03); m.emissiveIntensity = 0.75 * glow; } dry.scale.setScalar(0.985); for (const m of [wet.clouds, wet.air]) if (m) m.visible = boil2 < 0.3; wet.ball.material.opacity = 1 - boil2; wet.visible = boil2 < 1; then.visible = !gone; ember.visible = boil2 >= 0.5 && !gone; orbs[2].b.scale.setScalar(ember.visible ? 0.9 : 1); ember.material.color.set(glow > 0.4 ? '#ff6a3c' : '#b08a5a'); giant.material.cells.value = clamp(13 - 3.4 * Math.log10(Math.max(now.R, 1)), 4.5, 13); thenTag.set(boil2 < 0.3 ? 'Earth: oceans and life' : glow < 0.3 ? 'Earth: dry and hot' : 'Earth: molten rock');
      s.read('a', `${fmt(now.age, 2)} billion years`); s.read('b', `${Number((now.T - 273).toPrecision(3)).toLocaleString('en-US')} °C`); s.read('c', now.L < 0.95 ? `${fmt(now.L, 2)} × today` : `${fmt(now.L, now.L < 10 ? 2 : 0)} × as bright as today`); s.read('d', now.R > 1.5 ? `${fmt(now.R, 0)} × as wide as today` : now.R < 0.1 ? 'As small as the Earth' : `${fmt(now.R, 2)} × as wide as today`);
    };

    // ----- 4. a heavy star, its explosion, and a person -----
    const dust = rootOf(), onion = cutaway(2.4, '#cfe0ff', 11, (c, w) => {
      const h = w / 2, q = s.rng(5), px = (r) => (r / 2.4) * h, disc = (r, k) => { c.fillStyle = k; c.beginPath(); c.arc(h, h, r, 0, 7); c.fill(); };
      SHELLS.forEach(([r, k], i) => { // each layer glows more towards its hot inner side, where the next fusion burns
        const inner = SHELLS[i + 1]?.[0] ?? 0, g = c.createRadialGradient(h, h, px(inner), h, h, px(r)), base = new THREE.Color(k), mixed = (o, f) => `#${base.clone().lerp(new THREE.Color(o), f).getHexString()}`; g.addColorStop(0, mixed(inner ? '#fff2cf' : '#ffb070', 0.3)); g.addColorStop(0.35, k); g.addColorStop(1, mixed('#1c1420', 0.16)); disc(px(r), g);
        for (let n = 0; n < 190; n++) { const a = q() * TAU, d2 = px(q.range(inner + 0.02, r - 0.02)); c.strokeStyle = q() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(60,20,30,.035)'; c.lineWidth = q.range(2, 9); c.beginPath(); c.arc(h, h, d2, a, a + q.range(0.05, 0.3)); c.stroke(); }
      });
      SHELLS.slice(1).forEach(([r]) => { c.strokeStyle = 'rgba(255,226,160,.6)'; c.lineWidth = 5; c.beginPath(); c.arc(h, h, px(r), 0, 7); c.stroke(); });
    }); dust.add(onion);
    SHELLS.forEach(([r, , name], i) => { const m = (r + (SHELLS[i + 1]?.[0] ?? 0)) / 2, a = [62, 42, 22, 0, -48, 0][i] * (Math.PI / 180); s.label(name, () => dust.visible && p.time < 0.12 && (i < 5 ? [m * Math.cos(a), m * Math.sin(a), 0.05] : [0.05, 0, 0.1]), { side: i < 5 ? 'center' : 'left' }); });
    const young = s.group(sun(s, { r: 0.3 }), s.group(planet(s, 'earth', { r: 0.15 }))); young.children[1].position.set(1, -0.1, 0.4); young.position.set(-2.7, 1.25, -0.5); dust.add(young);
    s.label('new Sun and Earth', () => dust.visible && young.visible && young.scale.x > 0.8 && [-2.4, 0.85, -0.5], { side: 'bottom', plain: true });
    const NA = s.low ? 520 : 760, atoms = s.many('ball', NA, 'white', { r: 0.062, seg: 10 }), flash = s.glow('#eaf2ff', 9, { opacity: 0 }), rest = s.ball(0.09, '#cfe0ff', { plain: true }); dust.add(atoms.mesh, flash, rest);
    // Points inside a standing person: [x1, y1, x2, y2, thickness] for body, head, arms and legs.
    const PARTS = [[0, 0.98, 0, 1.4, 0.165, 5], [0, 1.44, 0, 1.6, 0.055, 0.45], [0, 1.66, 0, 1.7, 0.12, 1.4], [0.24, 1.38, 0.36, 0.86, 0.055, 1], [-0.24, 1.38, -0.36, 0.86, 0.055, 1], [0.1, 0.9, 0.13, 0.06, 0.082, 2.3], [-0.1, 0.9, -0.13, 0.06, 0.082, 2.3]], WEIGHT = PARTS.reduce((a, q) => a + q[5], 0);
    const bits = Array.from({ length: NA }, () => { let w = rand() * WEIGHT, q = PARTS[0]; for (const e of PARTS) { if (w < e[5]) { q = e; break; } w -= e[5]; } const t = rand(), g = V(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(q[4] * Math.cbrt(rand())), k = 2.05; return { to: V((q[0] + (q[2] - q[0]) * t + g.x) * k, (q[1] + (q[3] - q[1]) * t + g.y - 0.9) * k, g.z * k), dir: V(rand.gauss(), rand.gauss(), rand.gauss()).normalize(), v: rand.range(0.7, 1.15), late: rand.range(0, 0.35), kind: 0, wob: rand() * 6 }; });
    const sort = () => { const k = p.count === 'weight' ? 1 : 2; let i = 0; const order = [...bits.keys()].sort((a, b) => bits[a].wob - bits[b].wob); ATOMS.forEach((e, n) => { const last2 = n === ATOMS.length - 1, m = last2 ? NA - i : Math.max(2, Math.round(e[k] * NA)); for (let c = 0; c < m && i < NA; c++, i++) { bits[order[i]].kind = n; atoms.tint(order[i], e[3]); } }); };
    const ease = (x) => { const v = clamp(x, 0, 1); return v * v * (3 - 2 * v); };
    let wave = 0;
    const scatter = () => {
      const w = p.time, crush = ease((w - 0.12) / 0.07), out = clamp((w - 0.19) / 0.3, 0, 1), home2 = (w - 0.62) / 0.34; onion.visible = w < 0.19; onion.scale.setScalar(1 - 0.12 * crush); flash.material.opacity = w > 0.17 && w < 0.4 ? 0.95 * Math.exp(-(((w - 0.205) / 0.05) ** 2)) : 0; rest.visible = w > 0.2 && w < 0.7; young.visible = w > 0.64; young.scale.setScalar(Math.max(0.01, ease((w - 0.64) / 0.12)));
      bits.forEach((b, i) => { if (w < 0.19) { atoms.hide(i); return; } const r0 = ATOMS[b.kind][4], r = r0 * 0.9 + (1.2 + r0 * 1.25) * b.v * (1 - (1 - out) ** 2.2), g = ease((home2 - b.late) / 0.65), sw = (1 - g) * out * 0.25, x = b.dir.x * r + Math.sin(wave * 0.5 + b.wob) * sw, y = b.dir.y * r * 0.8 + Math.cos(wave * 0.4 + b.wob * 2) * sw, z = b.dir.z * r; atoms.at(i, x + (b.to.x - x) * g, y + (b.to.y - y) * g, z + (b.to.z - z) * g, 1); }); atoms.done();
    };
    s.label('neutron star', () => dust.visible && rest.visible && p.time > 0.36 && p.time < 0.6 && rest, { side: 'bottom', plain: true });

    // ----- 5. stars of other mass -----
    const many = rootOf(), body = new THREE.SphereGeometry(1, 72, 48), sunny = new THREE.Color().setRGB(...heat(5772), THREE.SRGBColorSpace), other = new THREE.Mesh(body, starSkin(s, '#ffffff')), aura = s.glow('#fff', 1, { opacity: 0.55 }), base = s.group(new THREE.Mesh(body, starSkin(s, sunny)), s.glow('#fff', 5.2, { opacity: 0.55 })); aura.material = aura.material.clone(); base.scale.setScalar(0.75); base.children[1].material.color.copy(sunny); many.add(other, aura, base); base.position.x = 3.6;
    s.label('the Sun', () => many.visible && base.visible && [3.6, -0.8, 0], { side: 'bottom', plain: true }); const nameTag = s.label('', () => many.visible && [-0.9, -other.scale.y, 0], { side: 'bottom', plain: true });
    let that = star(1); const weigh = () => { that = star(10 ** p.mass); const c = heat(that.T), r = 0.75 * that.R ** 0.45; other.position.x = aura.position.x = -0.9; other.scale.setScalar(r); aura.scale.setScalar(r * 5.2); other.material.color.setRGB(...c, THREE.SRGBColorSpace); aura.material.color.setRGB(...c, THREE.SRGBColorSpace); base.visible = p.ref; nameTag.set(`${fmt(10 ** p.mass, 10 ** p.mass < 3 ? 2 : 0)} Suns`); s.read('a', that.R < 0.95 || that.R > 1.05 ? `${fmt(that.R, that.R < 3 ? 2 : 1)} × as wide as the Sun` : 'As wide as the Sun'); s.read('b', `${Number(that.T.toPrecision(3)).toLocaleString('en-US')} K`); s.read('c', `${that.L < 1 ? fmt(that.L, 3) : fmt(that.L, 0)} × as bright as the Sun`); s.read('d', `${that.life >= 1 ? `${fmt(that.life, 0)} billion` : `${fmt(that.life * 1000, 0)} million`} years. ${that.end}`); };

    const on = (g, f) => () => g.visible && f();
    s.anchor('middle', on(trip, () => [X0 + 0.25, 0.12, 0.25])); s.anchor('tree', on(trip, () => [crown.x, crown.y + 0.3, 0.45])); s.anchor('wander', on(trip, () => [X0 + 0.85, 0.55, 0.05])); s.anchor('skin', on(trip, () => [X0 + RS * 0.98, 0.1, 0.1])); s.anchor('apple', on(trip, () => apples[1].position));
    s.anchor('proton', on(heart, () => nuclei.find((n) => n.k === 0 && Math.abs(n.x.x) < 2.4)?.x)); s.anchor('helium', on(heart, () => { const h = last && !last.dead && nuclei.includes(last) ? last : nuclei.find((n) => n.k === 3) ?? nuclei.find((n) => n.k === 2); return h && h.x; })); s.anchor('flash', on(heart, () => pops.reduce((a, b) => (a.t < b.t ? a : b)).g.position));
    s.anchor('path', on(life, () => orbs[2].ring.visible && [orbs[2].d * 0.72, 0, orbs[2].d * 0.69])); s.anchor('sunball', on(life, () => { const r = Math.max(now.R / 100, 0.02); return [r * 0.5, r * 0.6, r * 0.6]; })); s.anchor('earth', on(life, () => orbs[2].b.visible && orbs[2].b.position)); s.anchor('then', on(life, () => then.visible && [then.position.x + 0.35, then.position.y + 0.25, 0.55])); s.anchor('shed', on(life, () => p.age > 9.05 && [2 + (p.age - 9.05) * 1.4, 1.1, 0]));
    s.anchor('shell', on(dust, () => onion.visible && [0.95, 0.9, 0.05])); s.anchor('heart', on(dust, () => onion.visible && [0.2, 0, 0.2])); s.anchor('boom', on(dust, () => p.time > 0.19 && p.time < 0.7 && [1.6, 1.1, 0.6])); s.anchor('born', on(dust, () => young.visible && young.localToWorld(V(0.18, 0.18, 0.2)))); s.anchor('person', on(dust, () => p.time > 0.8 && [0.2, 0.75, 0.35])); s.anchor('star', on(many, () => [-0.9 + other.scale.x * 0.5, other.scale.x * 0.55, other.scale.x * 0.6]));
    let clock = 0, running = false;
    const tell = () => {
      if (trip.visible) { s.read('a', 'Light on its way out'); s.read('b', 'Core 15 million °C, surface 5,500 °C'); s.read('c', 'Over 100,000 years'); s.read('d', '8 min 20 s'); }
      else if (heart.visible) { s.read('a', `${joined} fusion${joined === 1 ? '' : 's'}, ${made} new helium`); s.read('b', `${fmt(p.temp, 0)} million °C`); s.read('c', p.temp < 6 ? 'Bounce off: too cool' : 'Sometimes get close enough'); s.read('d', 'Fuses 600 million tonnes of hydrogen a second'); }
      else if (dust.visible) { s.read('a', STAGE.find((e) => p.time < e[0])[1]); s.read('b', p.time < 0.12 ? 'Iron core, over 3 billion °C' : p.time < 0.42 ? 'Falls together and blows up' : p.time < 0.86 ? 'Only its core is left' : 'Long gone'); s.read('c', p.count === 'weight' ? '90 % of your weight' : '38 % of your atoms'); s.read('d', 'From the Big Bang'); }
    };
    const show = () => {
      const m = p.mode; trip.visible = m === 'sun'; heart.visible = m === 'core'; life.visible = m === 'life'; dust.visible = m === 'dust'; many.visible = m === 'mass'; running = false; s.key.intensity = m === 'life' ? 1.7 : 2.4; s.hemi.intensity = m === 'life' ? 0.3 : 0.9;
      if (m === 'core' && !nuclei.length) fill(); if (m === 'life') grow(); if (m === 'dust') { sort(); scatter(); } if (m === 'mass') weigh(); tell();
    };
    const pickMass = (v) => () => { s.set('mode', 'mass'); s.set('mass', v); };
    return {
      on: { mode: show, age: () => life.visible && grow(), time() { if (dust.visible) { scatter(); tell(); } }, count() { sort(); if (dust.visible) { scatter(); tell(); } }, mass: () => many.visible && weigh(), ref: () => many.visible && weigh(), temp: tell },
      act: { boom() { s.set('mode', 'dust'); s.set('time', 0.1); running = true; }, dwarf: pickMass(-0.7), one: pickMass(0), ten: pickMass(1), reset() { s.set('temp', 15); s.set('age', 3); s.set('time', 0); s.set('count', 'weight'); s.set('mass', 0); s.set('ref', true); running = false; fill(); show(); } },
      update(dt, t) {
        wave += dt; if (trip.visible) roam(dt, t); if (heart.visible) fuse(dt);
        if (life.visible) for (const o of orbs) { const a = (t * 0.9) / Math.sqrt(o.T) + o.ph; o.b.position.set(Math.cos(a) * o.d, 0, -Math.sin(a) * o.d); } if (life.visible) { wet.rotation.y = t * 0.3; dry.rotation.y = t * 0.3; ember.position.copy(orbs[2].b.position); for (const o of orbs) o.b.rotation.y = t * 0.8; }
        if (dust.visible) { if (running) { const v = p.time + dt * 0.075; s.set('time', Math.min(v, 1)); if (v >= 1) running = false; } else if (p.time > 0.19 && p.time < 0.98) scatter(); }
        if ((clock += dt) > 0.15) { clock = 0; tell(); s.lab.redraw(); }
      },
      chart(ctx, w, h, c) {
        ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; const L = 14, R = w - 14, W = R - L, text = (t, x, y, k = c.muted, a = 'left') => { ctx.fillStyle = k; ctx.textAlign = a; ctx.fillText(t, x, y); };
        if (p.mode === 'sun') { const y = h / 2 + 4; ctx.fillStyle = '#ef8d2a'; ctx.fillRect(L, y - 9, W * 0.62, 18); ctx.fillStyle = '#f4d35e'; ctx.fillRect(L + W * 0.62, y - 9, W * 0.24, 18); ctx.fillStyle = '#5a9e4b'; ctx.fillRect(L + W * 0.86, y - 9, W * 0.14, 18); text('how long each part of the way takes (not to scale)', L, 13); text('out of the Sun: more than 100,000 years', L, y + 26); text('to Earth: 8 minutes', L + W * 0.62, y - 14); text('leaf: seconds', R, y + 26, c.muted, 'right'); return; }
        if (p.mode === 'core') { const y = 34, full = W * 0.86; text('mass before and after', L, 13); ctx.fillStyle = '#c4453a'; for (let i = 0; i < 4; i++) ctx.fillRect(L + (i * full) / 4, y - 8, full / 4 - 2, 16); text('4 hydrogen', L + full + 6, y + 4); ctx.fillStyle = '#d9a441'; ctx.fillRect(L, y + 22, full * 0.9929 - 2, 16); ctx.fillStyle = c.bad; ctx.fillRect(L + full * 0.9929, y + 22, full * 0.0071 + 1, 16); text('helium', L + full + 6, y + 34); text('the red sliver, 0.7 %, has become light and movement', L + full, y + 56, c.muted, 'right'); return; }
        if (p.mode === 'life') { const X = (a) => L + (a / 12.6) * W, Y = (l) => h - 18 - ((Math.log10(l) + 1) / 4.6) * (h - 38); text('brightness of the Sun (each line: 10 times brighter)', L, 12); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const l of [1, 10, 100, 1000]) { ctx.beginPath(); ctx.moveTo(L, Y(l)); ctx.lineTo(R, Y(l)); ctx.stroke(); } ctx.strokeStyle = '#e08a2e'; ctx.lineWidth = 2; ctx.beginPath(); for (let u = 0; u <= 10; u += 0.02) { const q = at(u), y = Math.min(Y(Math.max(q.L, 0.1)), h - 18); if (u) ctx.lineTo(X(q.age), y); else ctx.moveTo(X(q.age), y); } ctx.stroke(); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(X(now.age), Math.min(Y(Math.max(now.L, 0.1)), h - 18), 5, 0, 7); ctx.fill(); for (const a of [0, 4, 8, 12]) text(a ? `${a} billion years` : 'birth', X(a), h - 4, c.muted, a ? (a > 11 ? 'right' : 'center') : 'left'); text('today', X(4.58), Y(1) - 8, c.muted, 'center'); return; }
        if (p.mode === 'dust') { const k = p.count === 'weight' ? 1 : 2; let x = L; text(k === 1 ? 'your body by weight' : 'your body by number of atoms', L, 13); ATOMS.forEach((e) => { const q = e[k] * W; ctx.fillStyle = ['#c4453a', '#8f97a8', '#e9e6dc', '#3f6fb5', '#5a9e4b', '#e08a2e', '#a5673f'][ATOMS.indexOf(e)]; ctx.fillRect(x, 26, q, 24); ctx.strokeStyle = c.rule; ctx.strokeRect(x, 26, q, 24); if (q > 44) { text(e[0], x + q / 2, 64, c.ink, 'center'); text(`${fmt(e[k] * 100, 0)} %`, x + q / 2, 78, c.muted, 'center'); } x += q; }); text('the rest: nitrogen, calcium, phosphorus, iron …', R, h - 6, c.muted, 'right'); return; }
        const lo = 100, hi = 1600, X = (l) => L + ((l - lo) / (hi - lo)) * W, y0 = h - 18, planck = (l) => 1 / (l ** 5 * (Math.exp(1.4388e7 / (l * that.T)) - 1)); let top = 0; for (let l = lo; l <= hi; l += 10) top = Math.max(top, planck(l)); for (let l = 380; l < 740; l += 6) { const u = (l - 380) / 360; ctx.fillStyle = `hsl(${270 - 270 * u}, 75%, 55%)`; ctx.globalAlpha = 0.45; ctx.fillRect(X(l), 20, X(l + 6) - X(l) + 0.5, y0 - 20); } ctx.globalAlpha = 1; ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); for (let l = lo; l <= hi; l += 10) { const y = y0 - (planck(l) / top) * (y0 - 24); if (l > lo) ctx.lineTo(X(l), y); else ctx.moveTo(X(l), y); } ctx.stroke(); text('the light of this star', L, 12); text('ultraviolet', X(240), h - 4, c.muted, 'center'); text('visible', X(560), h - 4, c.muted, 'center'); text('infrared', X(1200), h - 4, c.muted, 'center');
      },
    };
  },
};
