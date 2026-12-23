// Photosynthesis and respiration in four scenes: pondweed bubbling under a lamp, single rays of light
// wandering through a leaf, a person sealed in a room with pot plants, and the oxygen of the whole Earth.
import { fmt, clamp, plot, wavelengthToRGB } from '../kit.js';
import { person, vessel, globe, leaf as leafModel } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';
import { rimmed } from '../sim/surfaces.js';

// Oxygen a sprig makes per minute: the scarcest of light and carbon dioxide sets the pace; heat ruins the enzymes.
const HEAT = (T) => (T <= 25 ? Math.exp(-(((T - 25) / 14) ** 2)) : Math.exp(-(((T - 25) / 16) ** 2))) / (1 + Math.exp((T - 41) / 1.6));
const GROSS = (light, co2, T) => { const a = 62 * light / (light + 22), b = 56 * co2 / (co2 + 300), m = (a + b - Math.sqrt((a + b) ** 2 - 3.8 * a * b)) / 1.9; return Math.max(0, m) * HEAT(T); };
const BREATHE = 5;
// How strongly the pigments of a leaf swallow light of each wavelength (per leaf thickness), and how often its cell walls bounce it.
const bell = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
const CHLORO = (l) => 5.4 * bell(l, 435, 28) + 3.6 * bell(l, 470, 24) + 3.9 * bell(l, 672, 20) + 2.4 * bell(l, 640, 30) + 1.15 * bell(l, 590, 55) + 0.7;
const YELLOW = (l) => 1.9 * bell(l, 445, 26) + 1.6 * bell(l, 480, 24), BOUNCE = 2.2;
const LAMPS = { white: [410, 690], blue: [440, 465], green: [530, 555], red: [655, 678] };

export default {
  id: 'cell-energy',
  label: 'Pondweed in a glass of water giving off bubbles of oxygen under a lamp',
  shadow: 7,
  views: {
    home: { from: [1.8, 3, 9.2], at: [0, 1.75, 0] },
    slab: { from: [2.4, 3.5, 9.4], at: [0.55, 1.95, 0] },
    inside: { from: [1, 2.2, 5], at: [-0.5, 1.6, 0] },
    whole: { from: [3.4, 3.6, 5], at: [3, 1.6, 0.2] },
    room: { from: [2.6, 4.2, 10.4], at: [0, 1.35, 0] },
    breath: { from: [2.6, 2.1, 5.6], at: [0.5, 1.2, 0.4] },
    planet: { from: [0.8, 2.6, 9.6], at: [0.35, 1.75, 0] },
    year: { from: [2.9, 1.5, 4.4], at: [2.5, 0.65, 0.3] },
  },
  params: {
    mode: { label: 'Show', value: 'pond', options: [{ value: 'pond', label: 'Pondweed', view: 'home' }, { value: 'leaf', label: 'Light in a leaf', view: 'slab' }, { value: 'room', label: 'Sealed room', view: 'room' }, { value: 'planet', label: 'All of Earth', view: 'planet' }] },
    light: { label: 'Light', min: 0, max: 100, step: 1, value: 70, unit: '%', when: (p) => p.mode === 'pond' },
    co2: { label: 'Carbon dioxide', min: 0, max: 1500, step: 10, value: 420, unit: 'ppm', when: (p) => p.mode === 'pond' },
    temp: { label: 'Temperature', min: 0, max: 50, step: 1, value: 25, unit: '°C', when: (p) => p.mode === 'pond' },
    lamp: { label: 'Colour of the light', value: 'white', options: [{ value: 'white', label: 'White' }, { value: 'blue', label: 'Blue' }, { value: 'green', label: 'Green' }, { value: 'red', label: 'Red' }], when: (p) => p.mode === 'leaf' },
    chloro: { label: 'Chlorophyll in the leaf', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'leaf' },
    plants: { label: 'Pot plants', min: 0, max: 450, step: 10, value: 0, digits: 0, when: (p) => p.mode === 'room' },
    lit: { label: 'Bright lamps on', value: true, when: (p) => p.mode === 'room' },
    hours: { label: 'Hours since the door was sealed', min: 0, max: 72, step: 1, value: 0, unit: 'h', when: (p) => p.mode === 'room' },
    age: { label: 'Billion years ago', min: 0, max: 4, step: 0.05, value: 0, digits: 1, when: (p) => p.mode === 'planet' },
  },
  actions: { night: 'Night', even: 'Just break even', day: { label: 'Sunny day', primary: true } },
  readouts: { a: { pond: 'Made by plants', leaf: 'Caught', room: 'Made by plants', planet: 'Made by plants' }, b: { pond: 'Used up', leaf: 'Not caught', room: 'Used up', planet: 'Used up' }, c: 'Result' },
  chart: { height: 140, label: 'Oxygen made against light, light swallowed by colour, or the air over time' },
  notes: {
    weed: { title: 'Pondweed', text: 'It makes sugar from light, water and carbon dioxide. The bubbles are oxygen, the waste it does not need.' },
    lampSpot: { title: 'The lamp', text: 'Light brings the energy. With no light the leaves make no sugar, however much carbon dioxide there is.' },
    green: { title: 'Chloroplasts', text: 'These green grains hold chlorophyll. Each one is a small sugar factory driven by light.' },
    who: { title: 'One person', text: 'An adult uses about 550 litres of oxygen a day, and breathes out nearly as much carbon dioxide.' },
    stock: { title: 'All the oxygen in the air', text: 'Collected into one ball. The green speck is what green life gives off in a year beyond its own needs. The grey one is what other life uses up.' },
  },
  anchors: ['bounced', 'yellow', 'through', 'air', 'shelf', 'ceiling', 'speck', 'globe', 'eye'],

  build(s) {
    const { p } = s;
    s.ground(-0.02);
    const scenes = { pond: pond(s), leaf: leafScene(s), room: room(s), planet: planet(s) };
    const light = (v) => () => { s.set('mode', 'pond'); s.set('co2', 420); s.set('temp', 25); s.set('light', v); };
    const refresh = (k) => () => scenes[k].change?.();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, lamp: refresh('leaf'), chloro: refresh('leaf'), plants: refresh('room'), lit: refresh('room') },
      act: { night: light(0), day: light(70), even: light(2) },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, { x: 46, y: 12, w: w - 64, h: h - 40 }, c); },
    };
  },
};
/** Several nets as one (positions, normals, and colours if all of them have some). */
const merged = (s, list) => s.THREE.mergeGeometries(list.map((g) => { const h = new s.THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) if (k !== 'color' || list.every((q) => q.attributes.color)) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index || Array.from({ length: g.attributes.position.count }, (_, i) => i)); return h; }));
/** A narrow leaf along +x with a middle rib; it bends down by `hang` and folds up by `fold`. Its shades sit in the colours. */
function strap(s, l, w, { hang = 0.2, fold = 0.2, n = 10, tip = 1.4 } = {}) {
  const P = [], C = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { const u = i / n, v = j / 2 - 1, half = w * Math.min(1, u * 6 + 0.25) * (1 - u ** (tip * 2.2)), k = 0.86 + 0.16 * Math.abs(v) + (j === 2 ? 0.28 : 0) + 0.1 * u; P.push(l * u, fold * half * Math.abs(v) - hang * l * u * u, v * half); C.push(k, k, k); if (i < n && j < 4) { const a = i * 5 + j; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } }
  const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new s.THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const dot = (ctx, { mx, my }, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx(x), my(y), 5, 0, 7); ctx.fill(); };

// ---------- 1. pondweed ----------

function pond(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(6), T = s.THREE;
  const jar = vessel(s, { kind: 'beaker', r: 1.25, h: 3.4, level: 0.88 }); jar.liquid.material.opacity = 0.3; root.add(jar);
  root.add(s.box(6.6, 0.14, 3.6, 'wood', { at: [-0.8, -0.08, 0.1] }));
  // Gravel at the bottom holds the stems.
  const stones = s.many(s.blob(0.1, 'stone', { bump: 0.2, seg: 2, seed: 3, squash: [1.2, 0.7, 1] }).geometry, 190, 'stone', { rough: 0.8 }), grit = ['stone', 'sand', 'rock', 'bone'].map((x) => s.tone(x)), spin = new T.Quaternion(), turn = new T.Euler(); for (let i = 0; i < 190; i++) { const a = i * 2.39996, r = 1.12 * Math.sqrt((i % 95 + 0.5) / 95); stones.turn(i, r * Math.cos(a), i < 95 ? 0.1 : 0.17, r * Math.sin(a), rand.range(0.7, 1.25), spin.setFromEuler(turn.set(rand() * 3, rand() * 6, rand() * 3))).tint(i, grit[i % 4]); } stones.done(); root.add(stones.mesh);
  const pad = strap(s, 0.44, 0.075, { hang: 0.35, fold: 0.25, n: s.low ? 4 : 9 });
  const pads = s.many(pad, 360, 'leaf', { vertexColors: true, side: 'double', rough: 0.45 }), q = new T.Quaternion(), e = new T.Euler(), tips = []; root.add(pads.mesh);
  let n = 0;
  for (const [x, z, top, lean] of [[0, 0.1, 2.45, 0.12], [-0.45, -0.2, 2, -0.18], [0.45, -0.1, 1.75, 0.22]]) {
    const at = (y) => [x + lean * (y / top) ** 2, y, z];
    root.add(s.tube([at(0.05), at(top * 0.35), at(top * 0.7), at(top)], 0.038, s.tone('leaf').lerp(s.tone('yellow'), 0.25)));
    for (let k = 0; k < 24; k++) for (let j = 0; j < 5; j++) { const f = k / 23, y = 0.24 + (1 - (1 - f) ** 1.25) * (top - 0.2), a = (j / 5) * Math.PI * 2 + k * 0.6 + 0.2 * Math.sin(n * 5), [px, , pz] = at(y), size = (1.1 - 0.45 * f ** 2) * (0.9 + 0.2 * Math.abs(Math.sin(n * 3.1))); pads.tint(n, s.tone('leaf').lerp(s.tone('grass'), 0.55 * f + 0.15 * Math.sin(n))).turn(n++, px, y, pz, size, q.setFromEuler(e.set(0, a, 0.2 + 0.75 * f ** 2, 'YXZ'))); if (k % 2) tips.push([px + Math.cos(a) * 0.4 * size, y + 0.12, pz - Math.sin(a) * 0.4 * size]); }
  }
  pads.done();
  // A desk lamp: heavy foot, two arms with joints, a white-lined shade with its bulb.
  const enamel = s.tone('green').lerp(s.tone('night'), 0.35), shade = s.group(s.lathe([[0.63, 0], [0.65, 0.02], [0.6, 0.16], [0.46, 0.36], [0.27, 0.52], [0.17, 0.58], [0.16, 0.78], [0.13, 0.82], [0, 0.83]], enamel, { rough: 0.32 }), s.ball(0.2, 'yellow', { at: [0, 0.2, 0], plain: true }), s.lathe([[0.61, 0.005], [0.57, 0.16], [0.43, 0.35], [0.24, 0.5], [0, 0.55]], 'white', { rough: 0.4 }), s.lathe([[0.1, 0.34], [0.11, 0.52]], 'zinc')); shade.position.set(-2.6, 3.1, 0.5); shade.rotation.z = 1.05;
  const joint = (x, y) => s.cyl(0.085, 0.16, 'steel', { rot: [Math.PI / 2, 0, 0], at: [x, y, 0.5] }), arm = (a, b) => s.group(...[-0.05, 0.05].map((z) => s.tube([[a[0], a[1], 0.5 + z], [b[0], b[1], 0.5 + z]], 0.022, 'steel', { seg: 2 })));
  root.add(shade, arm([-3.5, 0.12], [-3.75, 1.85]), arm([-3.75, 1.85], [-3.17, 3.42]), joint(-3.5, 0.17), joint(-3.75, 1.85), joint(-3.19, 3.42), s.lathe([[0, 0], [0.56, 0], [0.57, 0.05], [0.5, 0.1], [0.12, 0.15], [0, 0.15]], enamel, { rough: 0.32, at: [-3.5, 0, 0.5] }), s.tube([[-3.9, 0.05, 0.4], [-4.1, 0.02, 0.1], [-3.9, 0.02, -0.6], [-3.4, 0.02, -1.4]], 0.025, 'black'));
  const beam = s.mesh(new T.CylinderGeometry(0.45, 1.5, 2.7, 40, 1, true), 'yellow', { opacity: 0.2, plain: true, side: 'double', at: [-1.35, 2.35, 0.3], rot: [0, 0, 1.05] }); beam.material = beam.material.clone(); beam.renderOrder = 7; root.add(beam);
  const halo = s.glow('sun', 2.6, { opacity: 0.6 }); halo.position.set(-2.45, 3.0, 0.5); root.add(halo);
  const bubbles = s.many('ball', 130, 'white', { r: 0.062, seg: 2, cast: false, rough: 0.2 }), B = Array.from({ length: 130 }, () => ({ on: false })); root.add(bubbles.mesh);
  const out = s.arrow('good', { r: 0.06 }), tag = s.label('', () => root.visible && out.visible && [2.25, 2.55, 0], { side: 'right', tone: 'good' }); root.add(out);
  s.anchor('weed', () => root.visible && [0.35, 1.7, 0.35]); s.anchor('lampSpot', () => root.visible && [-2.75, 3.5, 0.6]);
  let due = 0, tick = 0;
  return {
    root,
    update(dt, t) {
      const made = GROSS(p.light, p.co2, p.temp), net = made - BREATHE, L = p.light / 100;
      beam.material.opacity = 0.32 * L; beam.visible = L > 0.01; halo.material.opacity = 0.75 * L; shade.children[1].visible = L > 0.01;
      due += Math.max(0, net) * dt * 0.75;
      B.forEach((b, i) => {
        if (!b.on && due > 1) { due -= 1; const [x, y, z] = rand.pick(tips); Object.assign(b, { on: true, x, y, z, k: rand.range(0.6, 1.4), f: rand() * 6 }); }
        if (b.on) { b.y += dt * (0.7 + 0.5 * b.k); b.x += Math.sin(t * 5 + b.f) * dt * 0.12; if (b.y > jar.top - 0.03) b.on = false; }
        if (b.on) bubbles.at(i, b.x, b.y, b.z, b.k * Math.min(1, 0.3 + (b.y % 9))); else bubbles.hide(i);
      });
      bubbles.done(); due = Math.min(due, 3);
      const len = clamp(Math.abs(net) / 40, 0, 1) * 1.7; if (net >= 0) out.set([2, 2.2 - len / 2 + 0.6, 0], [2, 2.2 + len / 2 + 0.6, 0]); else out.set([2, 3.1, 0], [2, 3.1 - Math.max(0.5, len), 0]);
      tag.set(Math.abs(net) < 0.4 ? '' : net > 0 ? 'oxygen out' : 'oxygen in');
      if ((tick += dt) < 0.12) return; tick = 0;
      const byLight = GROSS(p.light + 5, p.co2, p.temp) - made, byAir = GROSS(p.light, p.co2 + 90, p.temp) - made;
      s.read('a', `${fmt(made, 0)} units of oxygen`); s.read('b', `${BREATHE} units by its own breathing`); s.read('c', p.light === 0 ? 'Net −5: it only uses oxygen in the dark' : Math.abs(net) < 0.5 ? 'Net 0: it makes just what it uses' : `Net ${net > 0 ? '+' : ''}${fmt(net, 0)}. ${HEAT(p.temp) < 0.55 ? 'Held back by the temperature' : byLight > byAir ? 'Held back by the light' : 'Held back by carbon dioxide'}`);
    },
    chart(ctx, box, c) {
      const line = Array.from({ length: 51 }, (_, i) => [i * 2, GROSS(i * 2, p.co2, p.temp)]);
      const m = plot(ctx, { ...box, xmin: 0, xmax: 100, ymin: 0, ymax: 50, xlabel: 'light (%)', ylabel: 'oxygen made; dashed: used for breathing', c, grid: 3, series: [{ data: line, color: c.good }, { data: [[0, BREATHE], [100, BREATHE]], color: c.bad, dash: [5, 4] }] });
      dot(ctx, m, p.light, GROSS(p.light, p.co2, p.temp), c.good);
    },
  };
}

// ---------- 2. light in a leaf ----------

/** An eye that looks along +z: white with fine vessels, a streaky iris behind a clear bulge, and the nerve at the back. */
function eyeball(s, r) {
  const T = s.THREE, P = new T.SphereGeometry(r, 48, 40).rotateX(Math.PI / 2), C = [], white = s.tone('white'), pink = s.tone('red'), iris = s.tone('brown').lerp(s.tone('gold'), 0.25), rim = s.tone('darkwood'), c = new T.Color(), at = P.attributes.position;
  for (let i = 0; i < at.count; i++) { const x = at.getX(i) / r, y = at.getY(i) / r, back = clamp(0.35 - at.getZ(i) / r, 0, 1); c.copy(white).lerp(pink, 0.4 * back * clamp(1.4 * Math.abs(wobble(x * 7, y * 7, 3)) - 0.5, 0, 1)); c.toArray(C, i * 3); }
  P.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const disc = new T.SphereGeometry(r * 1.004, 72, 14, 0, Math.PI * 2, 0, 0.47).rotateX(Math.PI / 2), D = [], q = disc.attributes.position;
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getY(i), q.getX(i)), f = Math.hypot(q.getX(i), q.getY(i)) / (r * 0.454); c.copy(iris).multiplyScalar(0.85 + 0.35 * Math.sin(a * 29 + Math.sin(a * 11) * 2) ** 2).lerp(rim, clamp((f - 0.86) / 0.14, 0, 1) * 0.8); c.toArray(D, i * 3); } disc.setAttribute('color', new T.Float32BufferAttribute(D, 3));
  return s.group(s.mesh(P, '#ffffff', { vertexColors: true, rough: 0.25 }), s.mesh(disc, '#ffffff', { vertexColors: true, rough: 0.4 }), s.mesh(new T.SphereGeometry(r * 1.012, 32, 8, 0, Math.PI * 2, 0, 0.19).rotateX(Math.PI / 2), 'black', { rough: 0.15 }), s.ball(r * 0.56, 'glass', { at: [0, 0, r * 0.55], opacity: 0.14, rough: 0.03, cast: false }), s.loft([{ at: [0, 0, -r * 0.9], r: r * 0.3 }, { at: [0, -r * 0.05, -r * 1.25], r: r * 0.2 }, { at: [0, -r * 0.2, -r * 1.7], r: r * 0.18 }], 'fat', { seg: 16 }));
}

function leafScene(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(14), T = s.THREE;
  const X = 2.1, Z = 0.9, TOP = 2.55, BOT = 0.75, H = TOP - BOT, CX = -0.7;
  // Top skin, a palisade of upright cells, loose cells with air between them, bottom skin.
  // The front rows are clear, so that the light inside can be seen; the row at the back is drawn solid and cut open.
  const seeds = [], pale = s.tone('leaf').lerp(s.tone('white'), 0.42), film = s.tone('grass').lerp(s.tone('white'), 0.4), clear = s.mat('leaf', { opacity: s.low ? 0.2 : 0.13, rough: 0.35 }), veil = s.low ? clear : rimmed(clear.clone(), 0.75), wall = { cast: false };
  root.add(s.box(4.9, 0.12, 2.1, 'wood', { at: [CX, -0.01, 0] }), ...[-1.95, 1.95].map((x) => s.cyl(0.035, BOT, 'steel', { at: [CX + x, BOT / 2 + 0.03, -0.72] })));
  const tile = (i, k, w, d) => { const o = [], m = s.low ? 12 : 40; for (let j = 0; j < m; j++) { const a = (j / m) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a), f = (Math.abs(c) ** 5 + Math.abs(z) ** 5) ** -0.2; o.push([c * f * w * (1 + 0.05 * Math.sin(3 * a + i * 2 + k)), z * f * d * (1 + 0.05 * Math.sin(4 * a + i))]); } return o; };
  const roof = [], sole = []; for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) { const x = CX - 1.8 + i * 0.6 + (k % 2 ? 0.12 : -0.06), z = -0.6 + k * 0.6; roof.push(s.extrude(tile(i, k, 0.265, 0.265), 0.08, film, { bevel: 0.03 }).geometry.rotateX(Math.PI / 2).translate(x, TOP - 0.07, z)); if (!(k === 1 && i === 4)) sole.push(s.extrude(tile(i + 9, k, 0.265, 0.265), 0.08, film, { bevel: 0.03 }).geometry.rotateX(Math.PI / 2).translate(x, BOT + 0.07, z)); }
  root.add(s.mesh(merged(s, roof), film, { opacity: 0.72, cast: false, rough: 0.3 }), s.mesh(merged(s, sole), film, { opacity: 0.72, cast: false, rough: 0.3 }), s.box(4.36, 0.03, 1.86, 'glass', { opacity: 0.35, cast: false, at: [CX, TOP + 0.03, 0], rough: 0.05 }));
  const hull = new T.CapsuleGeometry(0.21, 0.46, 8, 24), husk = []; // upright cells; the last row as open shells
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { const x = CX - 1.88 + i * 0.47, z = 0.6 - k * 0.6; if (k < 2) root.add(s.mesh(hull, veil, { ...wall, at: [x, 2.0, z] })); else husk.push(s.lathe([[0.004, -0.44], [0.1, -0.41], [0.18, -0.33], [0.215, -0.22], [0.215, 0.22], [0.18, 0.33], [0.1, 0.41], [0.004, 0.44]], pale, { arc: Math.PI, from: Math.PI / 2, seg: 24 }).geometry.translate(x, 2.0, z)); for (let j = 0; j < 9; j++) { const a = k === 2 ? Math.PI + (j * 0.62 % 1) * Math.PI : j * 2.4 + i; seeds.push([x + Math.cos(a) * 0.165, 1.66 + (j / 8) * 0.68, z + Math.sin(a) * 0.165, -a, 1]); } }
  root.add(s.mesh(merged(s, husk), pale, { side: 'double', rough: 0.7, cast: false }));
  const loose = [0, 1, 2].map((v) => s.sculpt([{ ball: [0, 0, 0], r: [0.19, 0.17, 0.17] }, ...[0, 1, 2, 3, 4].map((j) => { const a = j * 1.26 + v * 0.5, l = 0.27 + 0.05 * Math.sin(j * 3 + v * 2); return { limb: [[0, 0, 0], [l * Math.cos(a), l * 0.85 * Math.sin(a), 0.12 * Math.sin(j * 2 + v)]], r: [0.13, 0.075] }; })], 'leaf', { cell: 0.035, melt: 0.09 }).geometry);
  for (let i = 0; i < 16; i++) { const x = CX - 1.8 + (i % 8) * 0.52 + (i > 7 ? 0.2 : 0), y = i > 7 ? 1.08 : 1.38, z = i % 3 ? rand.range(-0.1, 0.6) : -0.6; root.add(i % 3 ? s.mesh(loose[i % 3], veil, { ...wall, at: [x, y, z] }) : s.mesh(loose[0], pale, { at: [x, y, z], rough: 0.7, cast: false })); for (let j = 0; j < 6; j++) { const a = j * 1.05 + i; seeds.push([x + Math.cos(a) * 0.18, y + Math.sin(a) * 0.17, z + (i % 3 ? 0.06 : 0.14), a, 0]); } }
  // The pore in the lower skin, between two bean-shaped cells.
  const lips = s.sculpt([1, -1].map((k) => ({ limb: [[-0.2, 0, 0.02 * k], [-0.1, 0, 0.1 * k], [0.1, 0, 0.1 * k], [0.2, 0, 0.02 * k]], r: [0.05, 0.07, 0.07, 0.05], melt: 0.02 })), 'green', { cell: 0.018, melt: 0.02, rough: 0.4 }); lips.position.set(CX + 0.72, BOT + 0.07, 0); lips.scale.set(1.25, 1, 1.5); root.add(lips);
  const grains = s.many(new T.SphereGeometry(0.072, s.low ? 8 : 16, s.low ? 6 : 10).scale(0.52, 1.1, 0.95), seeds.length, 'green', { cast: false, rough: 0.4 }), gq = new T.Quaternion(), ge = new T.Euler(); root.add(grains.mesh); seeds.forEach(([x, y, z, a, up], i) => grains.turn(i, x, y, z, 1, gq.setFromEuler(up ? ge.set(0, a, 0) : ge.set(0, Math.PI / 2, a)))); grains.done();
  const N = s.low ? 90 : 130, rays = s.many('ball', N, 'white', { r: 0.055, seg: 1, plain: true }); root.add(rays.mesh);
  const P = Array.from({ length: N }, () => ({ state: 0, wait: rand() * 2.4 })), sparks = Array.from({ length: 10 }, () => { const g = s.glow('yellow', 0.5, { opacity: 0 }); root.add(g); g.life = 0; return g; });
  const lampBox = s.group(s.box(3, 0.1, 0.9, 'zinc', { at: [CX, 4.36, 0] }), ...Array.from({ length: 13 }, (_, i) => s.box(0.03, 0.13, 0.7, 'zinc', { at: [CX - 1.2 + i * 0.2, 4.47, 0] })), ...[-1.35, 1.35].map((x) => s.tube([[CX + x, 4.41, 0], [CX + x * 0.98, 6.5, 0]], 0.012, 'steel', { seg: 2 }))), panel = s.box(2.9, 0.05, 0.8, 'white', { at: [CX, 4.27, 0], plain: true }); panel.material = panel.material.clone(); lampBox.add(panel); root.add(lampBox);
  // The whole leaf at the right gets the colour that the same calculation sends back.
  const whole = leafModel(s, { size: 1.9 }); whole.position.set(2.35, 1.25, 0.3); whole.rotation.set(0.55, 0.35, 0.18); root.add(whole); whole.children[0].material = whole.children[0].material.clone(); root.add(s.cyl(0.035, 1.2, 'darkwood', { at: [2.35, 0.62, 0.3] }), s.cyl(0.35, 0.06, 'darkwood', { at: [2.35, 0.03, 0.3] }));
  const eye = eyeball(s, 0.27); eye.position.set(2.1, 3.75, 0.5); eye.scale.setScalar(1.25); eye.lookAt(-0.2, 1.9, 4); root.add(eye);
  s.label('leaf, cut open', () => root.visible && [CX, BOT - 0.12, 0.9], { side: 'bottom', plain: true }); s.label('the whole leaf', () => root.visible && [3.3, 0.85, 0.4], { side: 'bottom', plain: true }); s.label('eye', () => root.visible && [2.1, 4.02, 0.5], { side: 'top', plain: true });
  s.anchor('green', () => root.visible && [CX + 0.95, 1.85, 0.78]); s.anchor('yellow', () => root.visible && [2.95, 1.42, 0.6]); s.anchor('eye', () => root.visible && [1.95, 3.7, 0.75]);
  const seen = { up: new T.Vector3(CX + 0.6, 3.3, 0.5), down: new T.Vector3(CX + 0.4, 0.4, 0.5) }; s.anchor('bounced', () => root.visible && seen.up); s.anchor('through', () => root.visible && seen.down);
  const soak = (l) => CHLORO(l) * (p.chloro / 100) + YELLOW(l), rgb = (l) => new T.Color(wavelengthToRGB(l));
  let table = [], back = 0.1, tick = 0; const glow = (v) => 0.6 * (1 - Math.exp(-3.6 * v)); // share sent back → brightness; bright leaves do not burn out
  // Follow many rays through a flat leaf to find what share of each colour is swallowed or sent back.
  function change() {
    const r = s.rng(3); table = [];
    for (let l = 400; l <= 700; l += 15) { const a = soak(l); let up = 0, down = 0; for (let i = 0; i < 700; i++) { let z = 0, mu = 1; for (;;) { z -= (mu * Math.log(1 - r())) / (a + BOUNCE); if (z < 0) { up++; break; } if (z > 1) { down++; break; } if (r() * (a + BOUNCE) < a) break; mu = 2 * r() - 1; } } table.push([l, 100 * (1 - (up + down) / 700), up / 700]); }
    const [lo, hi] = LAMPS[p.lamp], sum = new T.Color(0, 0, 0), white = new T.Color(0, 0, 0); let kept = 0, sent = 0, n = 0;
    for (const [l, a, R] of table) { const c = rgb(l); white.add(c); if (l < lo - 14 || l > hi + 14) continue; sum.add(c.multiplyScalar(R)); kept += a; sent += R; n += 1; }
    const leafTone = whole.children[0].material.color.setRGB(sum.r / white.r, sum.g / white.g, sum.b / white.b), top = Math.max(leafTone.r, leafTone.g, leafTone.b, 1e-4); leafTone.multiplyScalar(glow(top) / top);
    back = sent / n;
    const g = s.tone('yellow').lerp(s.tone('green'), Math.sqrt(p.chloro / 100)); seeds.forEach((_, i) => grains.tint(i, g)); grains.done();
    panel.material.color.copy(p.lamp === 'white' ? s.tone('white') : rgb((lo + hi) / 2));
    s.read('a', `${fmt(kept / n, 0)} % of this light is swallowed`); s.read('b', `${fmt(back * 100, 0)} % bounces back, ${fmt(100 - kept / n - back * 100, 0)} % goes through`);
    s.read('c', p.chloro < 15 ? 'Yellow: only the other pigments are left' : p.lamp === 'white' ? 'What comes back is mostly green' : p.lamp === 'green' ? 'Even green light mostly stays in the leaf' : 'Hardly any light comes back: the leaf looks dark');
  }
  return {
    root, change,
    update(dt) {
      const [lo, hi] = LAMPS[p.lamp];
      P.forEach((q, i) => {
        if (q.state === 0) { q.wait -= dt; if (q.wait > 0) { rays.hide(i); return; } Object.assign(q, { state: 1, x: CX + rand.range(-1.4, 1.4), y: 4.2, z: rand.range(-0.2, 0.75), l: rand.range(lo, hi), d: [0, -1, 0], ran: 0 }); q.free = -Math.log(1 - rand()) / (soak(q.l) + BOUNCE); rays.tint(i, rgb(q.l)); }
        const inside = q.state === 2, v = inside ? 1.5 : 3; q.x += q.d[0] * v * dt; q.y += q.d[1] * v * dt; q.z += q.d[2] * v * dt;
        if (q.state === 1 && q.y < TOP) q.state = 2;
        if (inside) {
          q.ran += (v * dt) / H;
          if (q.y > TOP || q.y < BOT) { q.state = 3; q.up = q.y > TOP; }
          else if (q.ran > q.free) {
            const a = soak(q.l);
            if (rand() * (a + BOUNCE) < a) { const g = sparks.find((k) => k.life <= 0); if (g) { g.position.set(q.x, q.y, q.z); g.life = 1; } q.state = 0; q.wait = rand() * 0.6; rays.hide(i); return; }
            const m = rand.range(-1, 1), f = rand() * 6.283, h = Math.sqrt(1 - m * m); q.d = [h * Math.cos(f), m, h * Math.sin(f)]; q.ran = 0; q.free = -Math.log(1 - rand()) / (a + BOUNCE);
          }
          if (Math.abs(q.x - CX) > X || Math.abs(q.z) > Z) q.state = 0;
        }
        if (q.state === 3) { if (q.y > TOP + 0.3 && q.y < 3.6 && q.up && Math.abs(q.x - CX) < 1.4) seen.up.set(q.x, q.y, q.z); if (!q.up && q.y > 0.25) seen.down.set(q.x, q.y, q.z); if (q.y > 4.6 || q.y < 0 || Math.abs(q.x) > 4) { q.state = 0; q.wait = rand() * 0.6; } }
        if (q.state) rays.at(i, q.x, q.y, q.z, q.state === 3 ? 1.35 : 1); else rays.hide(i);
      });
      rays.done();
      for (const g of sparks) { g.life = Math.max(0, g.life - dt * 2.2); g.material.opacity = 0.7 * g.life; }
      if ((tick += dt) > 1) { tick = 0; }
    },
    chart(ctx, box, c) {
      const m = plot(ctx, { ...box, xmin: 400, xmax: 700, ymin: 0, ymax: 100, xlabel: 'colour of the light', ylabel: '', c, grid: 2, series: [] }), step = box.w / (table.length - 1);
      table.forEach(([l, a], i) => { ctx.fillStyle = wavelengthToRGB(clamp(l, 405, 695)); const x0 = Math.max(box.x, m.mx(l) - step / 2), x1 = Math.min(box.x + box.w, m.mx(l) + step / 2 + 1); ctx.fillRect(x0, m.my(a), x1 - x0, m.my(0) - m.my(a)); });
      ctx.fillStyle = c.ink; ctx.font = '500 11px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('100 %', box.x - 6, box.y + 8); ctx.textAlign = 'left'; ctx.fillStyle = c.muted; ctx.fillText('share of each colour that the leaf swallows', box.x, box.y + box.h + 18);
    },
  };
}

// ---------- 3. a sealed room ----------

// 40 m³ of air. A person uses 24 litres of oxygen an hour and breathes out 20 of carbon dioxide. A pot plant
// (0.2 m² of leaves) in bright light trades 0.08 litres an hour, a little more when the air is rich in CO₂;
// in the dark it uses 0.012. These are middling values from plant and life-support studies.
const AIR = (n, lit) => { let o = 20.9, c = 0.04; const out = []; for (let h = 0; h <= 72; h++) { out.push([h, o, c]); for (let k = 0; k < 20; k++) { const g = n * (lit ? 0.08 * 1.5 * (c / (c + 0.02)) - 0.012 * (c < 0.005 ? 0 : 1) : -0.012), d = 0.05 / 400; o += (g - 24) * d; c = Math.max(0.001, c + (20 - g) * d); } } return out; };

function room(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(17), W = 6.6, D = 3.8, HT = 2.9;
  root.add(s.box(W + 0.2, 0.12, D + 0.2, 'planks', { at: [0, -0.06, 0] }), s.box(W + 0.2, HT, 0.1, 'plaster', { at: [0, HT / 2, -D / 2 - 0.05] }), s.box(0.1, HT, D, 'plaster', { at: [-W / 2 - 0.05, HT / 2, 0] }), s.box(0.04, HT - 0.1, D - 0.1, 'glass', { opacity: 0.2, at: [W / 2 + 0.03, HT / 2, 0], cast: false }), s.box(W, 0.1, 0.03, 'white', { at: [0, 0.05, -D / 2 + 0.015] }), s.box(0.03, 0.1, D, 'white', { at: [-W / 2 + 0.015, 0.05, 0] }));
  // The glass side has a steel frame, and in it a heavy door with a rubber seal and a wheel.
  const side = W / 2 + 0.03, bar = (h, d, y, z, n = 'steel', w = 0.09) => root.add(s.box(w, h, d, n, { at: [side, y, z] })); bar(HT, 0.09, HT / 2, -D / 2 + 0.05); bar(HT, 0.09, HT / 2, D / 2 - 0.05); bar(0.09, D, HT - 0.045, 0); bar(0.09, D, 0.045, 0); for (const z of [0.35, 1.45]) { bar(2.15, 0.08, 1.1, z); bar(2.05, 0.03, 1.1, z + (z < 1 ? 0.055 : -0.055), 'black', 0.11); } bar(0.08, 1.1, 2.17, 0.9);
  root.add(s.ring(0.16, 0.022, 'red', { at: [side + 0.12, 1.1, 0.9], rot: [0, Math.PI / 2, 0] }), s.cyl(0.02, 0.32, 'steel', { at: [side + 0.12, 1.1, 0.9] }), s.cyl(0.02, 0.32, 'steel', { at: [side + 0.12, 1.1, 0.9], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.03, 0.14, 'steel', { at: [side + 0.06, 1.1, 0.9], rot: [0, 0, Math.PI / 2] }), s.box(3.6, 0.08, 0.66, 'zinc', { at: [-0.4, HT + 0.11, -0.8] }));
  const lamp = s.box(3.4, 0.07, 0.5, 'yellow', { at: [-0.4, HT + 0.05, -0.8], plain: true }); lamp.material = lamp.material.clone(); root.add(lamp);
  const who = person(s, { h: 1.75, shirt: 'orange' }); who.position.set(0.9, 0, 0.75); who.rotation.y = 0.25; root.add(who);
  const spots = [];
  for (let k = 0; k < 90; k++) { const x = -W / 2 + 0.3 + (k % 18) * 0.355, z = -D / 2 + 0.62 + Math.floor(k / 18) * 0.52; if (Math.hypot(x - 0.9, z - 0.75) > 0.62) spots.push([x, 0, z]); }
  const shelf = (y) => { root.add(s.box(W, 0.035, 0.52, 'wood', { at: [0, y, -D / 2 + 0.26] }), s.box(0.52, 0.035, D - 0.55, 'wood', { at: [-W / 2 + 0.26, y, 0.25] })); for (let i = 0; i < 26; i++) for (const z of [0.38, 0.14]) spots.push([-W / 2 + 0.14 + i * 0.253, y + 0.02, -D / 2 + z]); for (let i = 0; i < 12; i++) for (const x of [0.38, 0.14]) spots.push([-W / 2 + x, y + 0.02, -D / 2 + 0.72 + i * 0.255]); };
  const boards = root.children.length; for (let y = 0.62; y < HT - 0.3; y += 0.4) shelf(y); const shelves = root.children.slice(boards);
  const rosette = merged(s, Array.from({ length: s.low ? 9 : 15 }, (_, i) => { const u = i / 14, g = strap(s, 0.13 + 0.05 * Math.sin(i * 2), 0.036, { hang: 0.75 - 0.5 * u, fold: 0.35, n: s.low ? 3 : 5, tip: 1 }); return g.rotateZ(0.35 + 0.95 * u).rotateY(i * 2.4).translate(0, -0.1, 0); }));
  const pots = s.many(s.lathe([[0.05, 0.03], [0, 0.03], [0, -0.06], [0.054, -0.06], [0.07, 0.03], [0.082, 0.032], [0.084, 0.06], [0.074, 0.06], [0.07, 0.035], [0, 0.035]], 'brick', { seg: s.low ? 10 : 18 }).geometry, 500, 'brick'), tufts = s.many(rosette, 500, 'leaf', { vertexColors: true, side: 'double', rough: 0.55 }), q = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0); root.add(pots.mesh, tufts.mesh);
  const size = spots.map(() => rand.range(0.85, 1.15)), green = ['leaf', 'grass', 'green'].map((x) => s.tone(x)); for (let i = 0; i < 500; i++) tufts.tint(i, green[i % 3]);
  const gas = s.many('ball', 150, 'red', { r: 0.042, seg: 1, cast: false }), G = Array.from({ length: 150 }, () => ({ x: [rand.range(-3.1, 3.1), rand.range(0.2, HT - 0.1), rand.range(-1.2, 1.8)], v: [rand.gauss(), rand.gauss(), rand.gauss()] })); root.add(gas.mesh);
  const red = s.tone('red'), dark = s.tone('black'); let air = AIR(0, true), tick = 0;
  s.label('oxygen', () => root.visible && G[0].x, { side: 'top', plain: true }); s.label('carbon dioxide', () => root.visible && air[Math.round(p.hours)][2] > 0.5 && G[149].x, { side: 'top', plain: true });
  s.anchor('who', () => root.visible && [1, 1.35, 0.95]); s.anchor('air', () => root.visible && (air[Math.round(p.hours)][2] > 0.5 ? G[149].x : [2.2, 2, 0.8])); s.anchor('shelf', () => root.visible && (p.plants > 80 ? [-1.6, 1.25, -D / 2 + 0.45] : [-1.2, 0.3, -0.7])); s.anchor('ceiling', () => root.visible && [-0.2, HT + 0.02, -0.55]);
  return {
    root,
    change() { air = AIR(p.plants, p.lit); lamp.material.color.copy(s.tone(p.lit ? 'yellow' : 'iron')); shelves.forEach((b) => { b.visible = p.plants > 80; }); for (let i = 0; i < 500; i++) if (i < p.plants && spots[i]) { const [x, y, z] = spots[i], k = size[i]; pots.at(i, x, y + 0.06, z, 1); tufts.turn(i, x, y + 0.12 + 0.11 * k, z, k, q.setFromAxisAngle(up, i)); } else { pots.hide(i); tufts.hide(i); } pots.done(); tufts.done(); },
    update(dt, t) {
      const [, o, c] = air[Math.round(p.hours)], nO = Math.round(o / 0.2), nC = Math.round(c / 0.2);
      // Every dot is one part in five hundred of the air in the room; nitrogen is not drawn.
      G.forEach((g, i) => { if (rand() < dt * 1.5) g.v = [rand.gauss(), rand.gauss(), rand.gauss()]; const lim = [[-3.2, 3.2], [0.15, HT - 0.1], [-1.3, 1.85]]; for (let k = 0; k < 3; k++) { g.x[k] += g.v[k] * dt * 0.7; if (g.x[k] < lim[k][0]) { g.x[k] = lim[k][0]; g.v[k] *= -1; } if (g.x[k] > lim[k][1]) { g.x[k] = lim[k][1]; g.v[k] *= -1; } } const isO = i < nO, isC = i >= 150 - nC; if (isO || isC) gas.at(i, ...g.x, isC ? 1.25 : 1).tint(i, isC ? dark : red); else gas.hide(i); }); gas.done();
      const pace = 1.4 + Math.min(3, c) * 1.2; who.joints.body.scale.z = 1 + 0.06 * Math.sin(t * pace); who.joints.head.rotation.x = Math.min(0.35, c * 0.09);
      if ((tick += dt) < 0.12) return; tick = 0;
      const made = p.plants * (p.lit ? 0.12 * (c / (c + 0.02)) : 0);
      s.read('a', `${fmt(made, made > 0 && made < 10 ? 1 : 0)} litres of oxygen an hour`); s.read('b', `24 litres an hour by the person${p.plants ? `, ${fmt(p.plants * 0.012, 0)} by the plants` : ''}`); s.read('c', `Oxygen ${fmt(o, 1)} %, carbon dioxide ${fmt(c, c < 0.1 ? 2 : 1)} %: ${c < 0.12 ? 'fresh air' : c < 1 ? 'stuffy' : c < 2.5 ? 'heavy air, drowsy' : 'headache, fast breathing: get out'}`);
    },
    chart(ctx, box, c) {
      const m = plot(ctx, { ...box, xmin: 0, xmax: 72, ymin: 0, ymax: 5, xlabel: 'hours', ylabel: '% of the air: carbon dioxide (dark), oxygen lost (red)', c, grid: 5, series: [{ data: air.map(([h, , x]) => [h, x]), color: c.ink }, { data: air.map(([h, o]) => [h, clamp(20.9 - o, 0, 5)]), color: c.bad }] });
      const [h, o, x] = air[Math.round(p.hours)]; dot(ctx, m, h, x, c.ink); dot(ctx, m, h, clamp(20.9 - o, 0, 5), c.bad);
    },
  };
}

// ---------- 4. the oxygen of the whole Earth ----------

// Share of oxygen in the air over time, in per cent: a rough curve, the middle part is only known within a factor of ten.
const PAST = [[4, 0], [2.45, 0.0005], [2.3, 0.8], [2, 0.5], [0.85, 0.5], [0.6, 4], [0.42, 15], [0.3, 30], [0.2, 20], [0, 21]];
const oxygenAt = (a) => { for (let i = 1; i < PAST.length; i++) if (a >= PAST[i][0]) { const [a0, v0] = PAST[i - 1], [a1, v1] = PAST[i]; return v0 + ((v1 - v0) * (a0 - a)) / (a0 - a1); } return 21; };

function planet(s) {
  const { p } = s, root = s.add(s.group());
  const earth = globe(s, { r: 1.15, real: true }); earth.position.set(-2.35, 1.6, 0); root.add(earth);
  // The air holds 1.2 million billion tonnes of oxygen; green life gives off about 1/4000 of it each year beyond its own needs (105 billion tonnes of carbon times 32/12), and other life uses it up.
  const BIG = 1.45, stock = s.group(s.ball(1, 'red', { seg: 64, rough: 0.35, opacity: 0.42, cast: false }), s.ball(0.72, 'red', { seg: 32, opacity: 0.45, cast: false })); root.add(stock);
  // Oxygen goes in pairs: a crowd of them under the skin of the ball shows that it is a gas, not a solid thing.
  const pairs = s.many(merged(s, [-1, 1].map((k) => new s.THREE.SphereGeometry(0.03, 14, 10).translate(k * 0.021, 0, 0))), 420, 'red', { rough: 0.45 }), q = new s.THREE.Quaternion(), e = new s.THREE.Euler(); for (let i = 0; i < 420; i++) { const y = 1 - (2 * (i + 0.5)) / 420, a = i * 2.39996, r = Math.sqrt(1 - y * y), k = 0.78 + 0.18 * ((i * 0.618) % 1); pairs.turn(i, k * r * Math.cos(a), k * y, k * r * Math.sin(a), 1, q.setFromEuler(e.set(i, i * 2.1, i * 0.7))); } pairs.done(); stock.add(pairs.mesh);
  const speck = BIG / Math.cbrt(4000), made = s.ball(speck, 'green', { at: [2.6, speck, 0.7] }), used = s.ball(speck, 'grey', { at: [2.95, speck, 0.7] }); root.add(made, used);
  s.label('all the oxygen in the air', () => root.visible && p.age < 2.4 && [0.95, stock.scale.x * 2 + 0.05, 0], { side: 'top' }); s.label('left over in a year', () => root.visible && p.age < 0.1 && [2.6, speck * 2, 0.7], { side: 'top', plain: true }); s.label('used by other life', () => root.visible && p.age < 0.1 && [2.95, 0, 0.7], { side: 'bottom', plain: true });
  s.anchor('stock', () => root.visible && p.age < 2.4 && [0.95 + stock.scale.x * 0.55, stock.scale.x * 1.4, stock.scale.x * 0.6]); s.anchor('speck', () => root.visible && [2.6, speck, 0.78]); s.anchor('globe', () => root.visible && [-1.7, 2.1, 0.85]);
  let tick = 0;
  return {
    root,
    update(dt, t) {
      earth.rotation.y = t * 0.12; const o = oxygenAt(p.age), r = Math.max(0.0001, BIG * Math.cbrt(o / 21)); stock.scale.setScalar(r); stock.rotation.y = -t * 0.1; stock.position.set(0.95, r, 0); stock.visible = o > 0.001;
      made.visible = used.visible = p.age < 0.1;
      if ((tick += dt) < 0.12) return; tick = 0;
      s.read('a', p.age < 0.1 ? 'About 300 billion tonnes a year beyond their own needs' : p.age > 3.2 ? 'None yet' : 'Oxygen from microbes, later also plants'); s.read('b', p.age < 0.1 ? 'Almost exactly the same amount' : p.age > 2.4 ? 'All of it: iron and volcanic gas grab it' : 'A little less than is made'); s.read('c', `${o < 0.01 ? 'Almost no' : `${fmt(o, o < 10 ? 1 : 0)} %`} oxygen in the air`);
    },
    chart(ctx, box, c) {
      const m = plot(ctx, { ...box, xmin: -4, xmax: 0, ymin: 0, ymax: 32, xlabel: 'today', ylabel: '% oxygen in the air over the last 4 billion years (rough)', c, grid: 2, series: [{ data: Array.from({ length: 161 }, (_, i) => [-4 + i / 40, oxygenAt(4 - i / 40)]), color: c.bad }] });
      dot(ctx, m, -p.age, oxygenAt(p.age), c.bad);
    },
  };
}
