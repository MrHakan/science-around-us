// Light in portions of E = h · f. Things that glow with heat (Planck's law, colours computed through the eye's response),
// light that knocks electrons out of metal (kinetic energy = E − W), ultraviolet in skin (sunburn curve of the CIE), and
// the pixels of a camera, which count portions and therefore show noise in the dark (Poisson statistics).
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { bloodCell, dna, meter, phone, starfield, table } from '../sim/props.js';

const PI = Math.PI, HC = 1239.84;
const THING = { bar: { label: 'Iron bar', low: 300, top: 1750 }, wire: { label: 'Lamp wire', low: 300, top: 3300 }, star: { label: 'Star', low: 2300, top: 12000 } };
const METAL = { cs: { label: 'Caesium', W: 2.14, tone: 'gold' }, na: { label: 'Sodium', W: 2.36, tone: 'white' }, zn: { label: 'Zinc', W: 4.3, tone: 'zinc' }, cu: { label: 'Copper', W: 4.65, tone: 'copper' } };
/** Planck's law per wavelength, in relative units; old: what the laws before Planck say when taken strictly. */
const planck = (nm, T) => (1000 / nm) ** 5 / (Math.exp(14387769 / (nm * T)) - 1), oldLaw = (nm, T) => ((1000 / nm) ** 4 * T) / 14387.8;
/** How strongly light of a wavelength burns skin (1 = as strong as 298 nm), and how much of it window glass lets through. */
const burn = (nm) => (nm <= 298 ? 1 : nm <= 328 ? 10 ** (0.094 * (298 - nm)) : nm <= 400 ? 10 ** (0.015 * (140 - nm)) : 0), through = (nm) => 0.9 / (1 + Math.exp(-(nm - 337) / 6));

// The eye's response (fits by Wyman, Sloan and Shirley, 2013) turns a spectrum into a screen colour.
const lobe = (x, m, a, b) => { const t = (x - m) / (x < m ? a : b); return Math.exp(-0.5 * t * t); };
const eye = (l) => [1.056 * lobe(l, 599.8, 37.9, 31) + 0.362 * lobe(l, 442, 16, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2), 0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1), 1.217 * lobe(l, 437, 11.8, 36) + 0.681 * lobe(l, 459, 26, 13.8)];
const EYE = Array.from({ length: 41 }, (_, i) => 380 + i * 10).map((l) => [l, eye(l)]);
/** [r, g, b] in linear light, brightest channel 1, and `lum`, the visible brightness compared with 1,000 K. */
function glowOf(T) {
  let X = 0, Y = 0, Z = 0; for (const [l, [x, y, z]] of EYE) { const v = planck(l, T); X += v * x; Y += v * y; Z += v * z; }
  const rgb = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((v) => Math.max(0, v)), top = Math.max(...rgb) || 1; return { rgb: rgb.map((v) => v / top), lum: Y };
}
const REF = glowOf(1000).lum;

export default {
  id: 'photons',
  label: 'A smithy at night: an iron bar with a glowing end on an anvil, a clear light bulb and a model star',
  mood: 'night',
  shadow: 7,
  views: {
    home: { from: [-0.1, 3.6, 13.4], at: [-0.35, 1.7, 0] },
    bar: { from: [-2.6, 2.9, 5.6], at: [-3, 1.5, 0.1] },
    wire: { from: [1.2, 2.6, 5.4], at: [0.75, 1.6, 0] },
    star: { from: [3.4, 2.5, 6], at: [3.7, 1.75, 0] },
    photo: { from: [0.9, 3.5, 11], at: [0, 1.75, 0] },
    plate: { from: [-0.4, 3, 6], at: [-1, 2.15, 0] },
    skin: { from: [0.4, 4.1, 12.8], at: [-0.45, 1.85, 0] },
    gene: { from: [3.4, 2.7, 6.2], at: [3.15, 1.95, 0] },
    camera: { from: [0.4, 4.6, 12], at: [0.15, 1.75, 0] },
    pixel: { from: [-1.2, 3.1, 5.6], at: [-1.7, 1.05, 0.2] },
    screen: { from: [3.2, 3, 6.4], at: [3.2, 2.05, -0.5] },
  },
  params: {
    mode: { label: 'Show', value: 'glow', options: [{ value: 'glow', label: 'Glowing with heat', view: 'home' }, { value: 'photo', label: 'Light knocks out electrons' }, { value: 'skin', label: 'Light in the skin' }, { value: 'camera', label: 'Camera' }] },
    thing: { label: 'Heat the', value: 'bar', options: Object.entries(THING).map(([value, q]) => ({ value, label: q.label.toLowerCase() })), when: (p) => p.mode === 'glow' },
    kelvin: { label: 'Temperature', min: 300, max: 12000, step: 50, value: 1100, format: (v) => `${v} K (${v - 273} °C)`, when: (p) => p.mode === 'glow' },
    old: { label: 'What the older laws predict', value: false, when: (p) => p.mode === 'glow' },
    metal: { label: 'Metal plate', value: 'zn', options: Object.entries(METAL).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'photo' },
    wave: { label: 'Wavelength of the light', min: 200, max: 700, step: 5, value: 650, unit: 'nm', when: (p) => p.mode === 'photo' },
    many: { label: 'Brightness', min: 1, max: 10, step: 1, value: 4, when: (p) => p.mode === 'photo' || p.mode === 'skin' },
    brake: { label: 'Braking voltage', min: 0, max: 4, step: 0.1, value: 0, unit: 'V', digits: 1, when: (p) => p.mode === 'photo' },
    ray: { label: 'Wavelength of the light', min: 280, max: 700, step: 5, value: 650, unit: 'nm', when: (p) => p.mode === 'skin' },
    pane: { label: 'Behind a window pane', value: false, when: (p) => p.mode === 'skin' },
    dose: { label: 'Photons for each pixel', min: 0, max: 4, step: 0.05, value: 2.6, format: (v) => `${fmt(10 ** v, 0)}`, when: (p) => p.mode === 'camera' },
    beam: { label: 'Light on the chip', value: 'white', options: [{ value: 'white', label: 'White' }, { value: 'red', label: 'Red' }, { value: 'green', label: 'Green' }, { value: 'blue', label: 'Blue' }], when: (p) => p.mode === 'camera' },
  },
  actions: { heal: 'Let the skin repair itself', shoot: 'Take a new picture', reset: 'Reset' },
  readouts: { a: 'One photon', b: { glow: 'Strongest at', photo: 'The metal', skin: 'Sunburn', camera: 'Colours' }, c: { glow: 'Visible part', photo: 'Energy', skin: 'The window', camera: 'Each photon' }, d: { glow: 'How much', photo: 'Electrons', skin: 'So far', camera: 'In one pixel' }, e: 'What happens' },
  notes: {
    bar: { title: 'Iron bar', text: 'Hotter towards the end. The colours follow only from the temperature. Steel or stone would glow the same.' },
    wire: { title: 'Tungsten wire', text: 'It stands about 2,700 kelvin. Most of its light is still infrared, which you feel as warmth but cannot see.' },
    star: { title: 'A star', text: 'Red stars are the cooler ones, blue stars the hottest. Our Sun lies in between with 5,772 kelvin.' },
    plate: { title: 'Metal plate', text: 'Its electrons are bound. Each needs a certain minimum of energy to get out, and it must come from one single photon.' },
    collector: { title: 'Collector', text: 'Electrons that arrive here run through the meter as an electric current.' },
    layer: { title: 'Outer skin', text: 'Living cells under a thin horny layer. Ultraviolet light with short waves is swallowed here.' },
    strand: { title: 'DNA', text: 'One photon with enough energy can weld two neighbouring building blocks together. Then the cell can no longer copy this place properly.' },
    pixels: { title: 'Pixels', text: 'A lens, a coloured filter and below them a well of silicon. Each photon that is caught frees one electron.' },
    photo: { title: 'The picture', text: 'With few photons, neighbouring pixels get different numbers by chance. We see this as noise.' },
  },
  anchors: ['coals', 'photon', 'free', 'spot', 'glass', 'deep', 'well', 'filter', 'tube'],
  chart: { height: 160, label: 'Brightness against wavelength for a glowing body, energy of the electrons, sunburn curve, or electrons in each pixel' },

  build(s) {
    const { p } = s; s.scene.add(starfield(s, { n: s.low ? 200 : 600, r: 60, size: 0.09 }));
    const scenes = { glow: glow(s), photo: photo(s), skin: skin(s), camera: camera(s) }, on = { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(); } }, redo = (...ms) => () => { for (const m of ms) if (p.mode === m) scenes[m].refresh(); };
    for (const [ms, keys] of [[['glow'], ['thing', 'kelvin']], [['photo'], ['metal', 'wave', 'brake']], [['photo', 'skin'], ['many']], [['skin'], ['ray', 'pane']], [['camera'], ['dose', 'beam']]]) for (const k of keys) on[k] = redo(...ms);
    return {
      on,
      act: {
        heal() { s.set('mode', 'skin'); scenes.skin.heal(); }, shoot() { s.set('mode', 'camera'); scenes.camera.shoot(); },
        reset() { const back = { glow: { thing: 'bar', kelvin: 1100, old: false }, photo: { metal: 'zn', wave: 650, many: 4, brake: 0 }, skin: { ray: 650, many: 4, pane: false }, camera: { dose: 2.6, beam: 'white' } }[p.mode]; for (const [k, v] of Object.entries(back)) s.set(k, v); if (p.mode === 'skin') scenes.skin.clear(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

/** Joins the parts of a group that never move: one mesh per material. */
function bake(s, g) {
  const lots = new Map(), { THREE } = s;
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const q = o.geometry.clone().applyMatrix4(o.matrixWorld), key = `${o.material.uuid}${o.castShadow}`;
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    if (!lots.has(key)) lots.set(key, { m: o, list: [] });
    lots.get(key).list.push(q.index ? q.toNonIndexed() : q);
  });
  const out = s.group();
  for (const { m, list } of lots.values()) { const q = new THREE.Mesh(THREE.mergeGeometries(list), m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; out.add(q); }
  return out;
}
const scene = (s) => { const root = s.add(s.group()); root.visible = false; return { root, tag: (text, at, o) => s.label(text, () => root.visible && at(), o), pin: (name, at) => s.anchor(name, () => root.visible && at()) }; };
const dots = (s, root, n, name, r, o = {}) => { const m = s.many(new s.THREE.SphereGeometry(r, 12, 8), n, name, { cast: false, plain: true, ...o }); root.add(m.mesh); return m; };
/** Light of a wavelength as a colour; ultraviolet is drawn in pale violet. */
const hue = (s, nm) => (nm < 390 ? new s.THREE.Color('#c39bff') : new s.THREE.Color(wavelengthToRGB(Math.min(nm, 690)).replace(/rgba\((.+),1\)/, 'rgb($1)')));
const kindOf = (nm) => (nm < 315 ? 'ultraviolet B' : nm < 390 ? 'ultraviolet A' : nm < 440 ? 'violet' : nm < 490 ? 'blue' : nm < 570 ? 'green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : 'red');
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
const trace = (ctx, pts, col, width = 2.4) => { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };

// ---------- 1. glowing with heat ----------

function glow(s) {
  const { p, THREE, TSL: T } = s, { root, pin, tag } = scene(s), BX = -3.1, BY = 1.72, WX = 0.75, SX = 3.75;
  root.add(s.box(12.4, 0.18, 5.4, 'concrete', { at: [0, -0.09, 0], r: 0.04 }));
  // Anvil on its block, forge behind, hammer.
  const still = s.group(s.cyl(0.78, 0.72, 'bark', { at: [BX, 0.36, 0] }), s.cyl(0.79, 0.07, 'iron', { at: [BX, 0.62, 0] }), s.extrude([[-0.62, 0.72], [0.62, 0.72], [0.62, 0.86], [0.3, 1.0], [0.27, 1.2], [0.62, 1.36], [0.72, 1.58], [-0.95, 1.58], [-0.9, 1.4], [-0.3, 1.2], [-0.32, 1.0], [-0.62, 0.86]], 0.44, 'iron', { bevel: 0.03, at: [BX, 0, 0] }), s.loft([{ at: [BX + 0.6, 1.45, 0], r: [0.13, 0.22] }, { at: [BX + 1.0, 1.47, 0], r: [0.11, 0.15] }, { at: [BX + 1.45, 1.55, 0], r: [0.03, 0.035] }], 'iron'));
  still.add(s.box(3.1, 1.15, 1.35, 'bricks', { r: 0.02, at: [BX - 1.0, 0.57, -1.75] }), s.box(3.3, 0.12, 1.55, 'stone', { r: 0.03, at: [BX - 1.0, 1.2, -1.75] }), s.extrude([[-1.1, 0], [1.1, 0], [0.42, 1.25], [0.42, 2.6], [-0.42, 2.6], [-0.42, 1.25]], 1.1, 'iron', { bevel: 0.03, at: [BX - 1.0, 2.35, -1.8] })); for (const k of [-1, 1]) still.add(s.box(0.09, 1.2, 0.09, 'iron', { at: [BX - 1 + k * 1.0, 1.8, -2.2] }));
  still.add(s.cyl(0.045, 1.35, 'wood', { rot: [0, 0, PI / 2 - 0.12], at: [BX - 0.05, 0.12, 1.35] }), s.box(0.24, 0.26, 0.52, 'iron', { at: [BX + 0.62, 0.17, 1.35], rot: [0, 0, -0.12] })); root.add(bake(s, still));
  const coals = s.many(new THREE.IcosahedronGeometry(0.13, 1), 60, 'black', { flat: true, plain: true, cast: false }); root.add(coals.mesh); const rand = s.rng(12), C = Array.from({ length: 60 }, () => { const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.85; return [BX - 1 + Math.cos(a) * r * 1.2, 1.28 + 0.2 * (1 - r) + rand() * 0.05, -1.7 + Math.sin(a) * r * 0.55, rand() * 6]; }), ember = s.glow('#ff6a2a', 3.4, { opacity: 0.4 }); ember.position.set(BX - 1, 1.4, -1.5); root.add(ember);
  // The bar: its own light is laid on corner by corner.
  const rod = new THREE.CapsuleGeometry(0.1, 3.1, 6, 18, 60); rod.rotateZ(PI / 2); const pos = rod.attributes.position, tint = new Float32Array(pos.count * 3); rod.setAttribute('light', new THREE.BufferAttribute(tint, 3)); const m = new THREE.MeshStandardNodeMaterial({ color: s.tone('iron').multiplyScalar(0.55), roughness: 0.6, metalness: s.low ? 0.2 : 0.5 }); m.emissiveNode = T.attribute('light', 'vec3'); const bar = new THREE.Mesh(rod, m); bar.position.set(BX - 0.25, BY, 0.02); bar.castShadow = true; root.add(bar); const haloB = s.glow('white', 2.2, { opacity: 0 }); haloB.position.set(BX + 1.1, BY, 0.1); root.add(haloB);
  const tongs = s.group(); for (const k of [-1, 1]) tongs.add(s.tube([[0.22, 0.12 * k, 0], [-0.05, 0.13 * k, 0], [-0.25, 0.02 * k, 0], [-0.6, -0.1 * k, 0], [-1.35, -0.13 * k, 0]], 0.035, 'steel')); tongs.position.set(BX - 1.75, BY, 0.02); tongs.rotation.x = 0.4; root.add(tongs);
  // Clear bulb with a coiled wire.
  const bulb = s.group(s.cyl(0.62, 0.12, 'darkwood', { at: [0, 0.06, 0] }), s.cyl(0.3, 0.3, 'white', { at: [0, 0.27, 0] }), s.lathe([[0.27, 0.42], [0.27, 0.72], [0.22, 0.82]], 'gold', { seg: 40 })); const coilPts = Array.from({ length: 150 }, (_, i) => { const u = i / 149, a = u * 2 * PI * 16, q = (u - 0.5) * PI * 0.95; return [Math.sin(q) * 0.42 + Math.cos(a) * 0.035 * Math.cos(q), 1.95 + Math.cos(q) * 0.16 + Math.cos(a) * 0.035 * Math.sin(q), Math.sin(a) * 0.035]; }), coil = s.tube(coilPts, 0.012, 'white', { seg: 600, plain: true, cast: false }); coil.material = coil.material.clone();
  bulb.add(coil, s.lathe(new THREE.CatmullRomCurve3([[0.22, 0.8], [0.26, 0.98], [0.5, 1.4], [0.66, 1.85], [0.61, 2.24], [0.36, 2.53], [0, 2.64]].map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(40).map((v) => [Math.max(0, v.x), v.y]), 'glass', { opacity: 0.16, rough: 0.05, side: undefined, cast: false, seg: 60 }), s.cyl(0.09, 0.65, 'glass', { at: [0, 1.15, 0], opacity: 0.4, top: 0.05 })); for (const k of [-1, 1]) bulb.add(s.tube([[k * 0.05, 0.85, 0], [k * 0.08, 1.45, 0], [k * 0.42, 1.98, 0]], 0.012, 'steel')); bulb.position.x = WX; root.add(bulb); const haloW = s.glow('white', 1, { opacity: 0 }); haloW.position.set(WX, 2.05, 0.05); root.add(haloW);
  // A star: bright disc that is a little darker at its rim.
  const ownS = T.uniform(new THREE.Color('#ffffff')), sm = new THREE.MeshBasicNodeMaterial(), mu = T.abs(T.dot(T.normalView, T.positionViewDirection)); sm.colorNode = ownS.mul(T.mix(0.55, 1.05, T.pow(mu, 0.6))); const star = new THREE.Mesh(new THREE.SphereGeometry(0.85, 64, 40), sm); star.position.set(SX, 1.95, 0); root.add(star, s.cyl(0.05, 1.1, 'steel', { at: [SX, 0.55, 0] }), s.cyl(0.45, 0.08, 'iron', { at: [SX, 0.04, 0] })); const haloS = s.glow('white', 4.2, { opacity: 0.6 }); haloS.position.copy(star.position); root.add(haloS);
  const temp = () => clamp(p.kelvin, THING[p.thing].low, THING[p.thing].top); let clock = 0;
  pin('bar', () => [BX + 1.0, BY + 0.1, 0.1]); pin('wire', () => [WX + 0.1, 2.15, 0.05]); pin('star', () => [SX - 0.3, 2.45, 0.6]); pin('coals', () => [BX - 1, 1.5, -1.3]);
  const name = tag('', () => (p.thing === 'bar' ? [BX + 0.6, BY + 0.55, 0] : p.thing === 'wire' ? [WX, 2.8, 0] : [SX, 2.95, 0]), { side: 'top', tone: 'warn' });
  /**
   * Brightness on the screen grows far more slowly than in reality: from hardly visible (750 K) to glare. When it gets very
   * bright, red reaches its limit first, then green: the glow looks more yellow, as it does to the eye and to a camera.
   */
  const show = (K) => { const g = glowOf(K), v = clamp(0.55 + 0.13 * Math.log10(g.lum / REF + 1e-12), 0, 1.4), gain = 1 + clamp((v - 0.8) * 2.6, 0, 0.62), w = clamp((v - 1.08) * 1.3, 0, 0.32); return { rgb: g.rgb.map((q) => { const o = Math.min(1, q * gain); return Math.min(1, v) * (o + (1 - o) * w); }), v }; };
  return {
    root,
    refresh() {
      const K = temp(); name.set(`${fmt(K, 0)} K`); const Tb = p.thing === 'bar' ? K : 300; for (let i = 0; i < pos.count; i++) { const u = clamp((pos.getX(i) + 0.4) / 1.9, 0, 1), k = 300 + (Tb - 300) * u ** 0.55, q = show(k).rgb; tint.set(q, i * 3); } rod.attributes.light.needsUpdate = true; const b = show(Tb); haloB.material.color.setRGB(...b.rgb); haloB.material.opacity = 0.5 * clamp(b.v, 0, 1);
      const w = show(p.thing === 'wire' ? K : 300); coil.material.color.setRGB(...w.rgb.map((q) => 0.05 + q)); haloW.material.color.setRGB(...w.rgb); haloW.material.opacity = 0.85 * clamp(w.v, 0, 1); haloW.scale.setScalar(1.2 + 2.6 * clamp(w.v, 0, 1.2)); const st = glowOf(p.thing === 'star' ? K : 5772).rgb; ownS.value.setRGB(...st); haloS.material.color.setRGB(...st);
    },
    update(dt, t) {
      for (let i = 0; i < 60; i++) { const c = C[i], q = show(1000 + 190 * Math.sin(t * 1.1 + c[3]) + 60 * Math.sin(t * 2.7 + c[3] * 2)).rgb; coals.at(i, c[0], c[1], c[2]); if (i % 6 === Math.floor(t * 20) % 6) coals.tint(i, new THREE.Color().setRGB(...q)); } coals.done(); ember.material.opacity = 0.32 + 0.05 * Math.sin(t * 1.7);
      if ((clock += dt) < 0.12) return; clock = 0; const K = temp(), peak = 2897772 / K; let vis = 0, all = 0; for (let l = 100; l < 60000; l *= 1.03) { const v = planck(l, K) * l; all += v; if (l > 390 && l < 760) vis += v; }
      s.read('a', `${fmt(HC / peak, 2)} electronvolts at the peak`); s.read('b', `${fmt(peak, 0)} nm (${peak > 760 ? 'infrared' : peak < 390 ? 'ultraviolet' : kindOf(peak)})`); s.read('c', `${fmt((vis / all) * 100, vis / all < 0.001 ? 4 : vis / all < 0.05 ? 1 : 0)} % of the radiation`); s.read('d', `${fmt((K / 300) ** 4, 0)} times the radiation of a warm room`); s.read('e', p.kelvin < THING[p.thing].low ? 'Hardly any star is cooler than this' : p.kelvin > THING[p.thing].top ? (p.thing === 'bar' ? 'Iron melts at 1,811 K: no further' : 'Tungsten would melt: no further') : K < 750 ? 'It glows only in the infrared' : p.thing === 'star' && K < 5000 ? (K < 3700 ? 'A reddish star' : 'An orange star') : K < 1150 ? 'Red heat' : K < 1500 ? 'Orange' : K < 2400 ? 'Yellow' : K < 5000 ? 'Yellowish white' : K < 7500 ? 'White' : 'Bluish white');
    },
    chart(ctx, w, h, c) {
      const K = temp(), to = K > 4000 ? 1500 : 3000, from = 100, X = (l) => 22 + ((l - from) / (to - from)) * (w - 40), top = planck(Math.min(to, 2897772 / K), K), high = p.old ? 3 : 1.22, Y = (v) => h - 26 - clamp(v / top / high, 0, 1) * (h - 52); const n = Math.round(w - 40);
      for (let i = 0; i < n; i++) { const l = from + ((i + 0.5) / n) * (to - from); ctx.fillStyle = l > 390 && l < 750 ? wavelengthToRGB(l) : c.rule; ctx.globalAlpha = l > 390 && l < 750 ? 1 : 0.55; ctx.fillRect(22 + i, Y(planck(l, K)), 1.4, Y(0) - Y(planck(l, K))); } ctx.globalAlpha = 1;
      axes(ctx, c, X(from), 20, X(to), Y(0), `radiation at ${fmt(K, 0)} K`, 'wavelength (nm)', [500, 1000, 1500, 2000].filter((v) => v < to).map((v) => [X(v), v])); const pts = []; for (let l = from; l <= to; l += (to - from) / 160) pts.push([X(l), Y(planck(l, K))]); trace(ctx, pts, c.accent);
      if (p.old) { const q = []; for (let l = to; l > from; l -= (to - from) / 200) { const y = Y(oldLaw(l, K)); q.push([X(l), y]); if (oldLaw(l, K) / top > high) break; } ctx.setLineDash([5, 4]); trace(ctx, q, c.bad, 2); ctx.setLineDash([]); ctx.fillStyle = c.bad; const [ex] = q.at(-1), left = ex > w * 0.55; ctx.textAlign = left ? 'right' : 'left'; ctx.fillText('the older laws', ex + (left ? -10 : 14), 34); ctx.textAlign = 'left'; }
    },
  };
}

// ---------- 2. light knocks electrons out ----------

function photo(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), Y = 2.2, X0 = -2.35, X1 = 1.75, GAP = X1 - X0; root.add(table(s, { w: 11, d: 4.6, h: 0.18, name: 'darkwood' }));
  const tube = s.cyl(1.05, 5.2, 'glass', { open: true, rot: [0, 0, PI / 2], at: [-0.3, Y, 0], opacity: 0.12, cast: false }); root.add(tube); const still = s.group(); for (const k of [-1, 1]) still.add(s.lathe([[0, 0], [0.5, 0.02], [0.9, 0.14], [1.06, 0.34]], 'steel', { rot: [0, 0, k * PI / 2], at: [-0.3 + k * 2.93, Y, 0], seg: 48 }), s.box(0.4, 1.12, 1.1, 'black', { r: 0.03, at: [-0.3 + k * 1.75, 0.56, 0] }), s.ring(1.08, 0.06, 'steel', { rot: [0, PI / 2, 0], at: [-0.3 + k * 1.75, Y, 0] })); root.add(bake(s, still));
  const plate = s.cyl(0.72, 0.08, 'zinc', { rot: [0, 0, PI / 2 + 0.0], at: [X0, Y, 0] }), catcher = s.cyl(0.62, 0.06, 'steel', { rot: [0, 0, PI / 2], at: [X1, Y, 0] }); plate.material = plate.material.clone(); root.add(plate, catcher, s.cyl(0.05, 0.7, 'steel', { rot: [0, 0, PI / 2], at: [X0 - 0.4, Y, 0] }), s.cyl(0.05, 0.7, 'steel', { rot: [0, 0, PI / 2], at: [X1 + 0.4, Y, 0] }));
  // Lamp above on the right, shining down onto the plate.
  const LP = new THREE.Vector3(1.0, 4.35, 0.75), head = s.group(s.cyl(0.3, 0.85, 'black', { at: [0, 0.35, 0] }), s.cyl(0.36, 0.12, 'steel', { at: [0, -0.08, 0] })), face = s.disc(0.28, 'white', { rot: [PI / 2, 0, 0], at: [0, -0.145, 0], plain: true }), hal = s.glow('white', 1.3, { opacity: 0.6 }); face.material = face.material.clone(); head.add(face); head.position.copy(LP); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(X0, Y, 0).sub(LP).normalize()); hal.position.copy(LP); root.add(head, hal, s.tube([[1.3, 0, -1.2], [1.35, 3, -1.25], [1.3, 4.6, -0.6], [1.15, 4.7, 0.5]], 0.05, 'iron'), s.box(0.9, 0.08, 0.8, 'iron', { at: [1.3, 0.04, -1.2] }));
  const gauge = meter(s, { r: 0.6, red: null }); gauge.position.set(3.9, 0, 0.7); gauge.rotation.y = -0.25; root.add(gauge); const lead = (name, pts) => { const q = s.rope(24, name, { r: 0.034 }); root.add(q.bodies.mesh, q.joints.mesh); q.set(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))).getPoints(24)); }; lead('red', [[X1 + 0.75, Y, 0], [2.95, 2.2, 0.1], [3.4, 1.2, 0.5], [3.6, 0.2, 0.7]]); lead('blue', [[X0 - 0.75, Y, 0], [-3.7, 1.6, 0.4], [-3.4, 0.1, 1.4], [0, 0.05, 1.7], [3, 0.06, 1.4], [4.1, 0.15, 0.8]]);
  const N = 70, light = dots(s, root, N, 'white', 0.055), M = 60, elec = dots(s, root, M, '#6fb1ff', 0.055), rand = s.rng(9), P = Array.from({ length: N }, (_, i) => ({ u: i / N, y: rand.range(-0.5, 0.5), z: rand.range(-0.5, 0.5) })), E = Array.from({ length: M }, () => ({ on: false, x: 0, y: 0, z: 0, v: 0 })), bound = dots(s, root, 26, '#3f73b8', 0.05), B = Array.from({ length: 26 }, () => { const r = Math.sqrt(rand()) * 0.62, a = rand() * 6.28; return [Math.cos(a) * r, Math.sin(a) * r, rand() * 6]; });
  let now = 0, clock = 0, sent = 0; const V = new THREE.Vector3(), A = new THREE.Vector3(), energy = () => HC / p.wave, rest = () => energy() - METAL[p.metal].W;
  pin('plate', () => [X0 + 0.06, Y + 0.45, 0.35]); pin('collector', () => [X1, Y + 0.5, 0.2]); pin('photon', () => { const q = P[8]; return V.copy(LP).lerp(A.set(X0 + 0.05, Y + q.y, q.z), 0.45); }); pin('free', () => { const q = E.find((e) => e.on && e.x > X0 + 0.5); return q && [q.x, q.y, q.z]; }); pin('tube', () => [-0.3, Y + 1.05, 0.2]);
  tag('lamp', () => [LP.x + 0.2, LP.y + 0.95, LP.z], { side: 'top', plain: true }); tag('current', () => [3.9, 1.5, 0.7], { side: 'top', plain: true }); const pt = tag('', () => [X0, Y - 1.1, 0.2], { side: 'bottom', plain: true });
  return {
    root,
    refresh() { const c = hue(s, p.wave); face.material.color.copy(c); hal.material.color.copy(c); for (let i = 0; i < N; i++) light.tint(i, c); plate.material.color.copy(s.tone(METAL[p.metal].tone)); pt.set(`${METAL[p.metal].label.toLowerCase()} plate`); for (const e of E) e.on = false; sent = 0; },
    update(dt, t) {
      const show = Math.round((N * p.many) / 10), K = rest(); for (let i = 0; i < N; i++) { const q = P[i]; if (i >= show) { light.hide(i); continue; } q.u += dt * 0.62; if (q.u >= 1) { q.u -= 1; if (K > 0 && rand() < 0.5) { const e = E.find((o) => !o.on); if (e) { e.on = true; e.x = X0 + 0.08; e.y = Y + q.y; e.z = q.z; e.k = K * (rand() < 0.35 ? 1 : rand.range(0.35, 1)); e.v = 0; e.dir = 1; sent++; } } q.y = rand.range(-0.5, 0.5); q.z = rand.range(-0.5, 0.5); } V.copy(LP).lerp(A.set(X0 + 0.05, Y + q.y, q.z), q.u); light.at(i, V.x + 0.02 * Math.sin(t * 40 + i), V.y, V.z); } light.done();
      // Against the braking voltage an electron climbs a slope: energy left = k − U · (way done).
      let got = 0; for (let i = 0; i < M; i++) { const e = E[i]; if (!e.on) { elec.hide(i); continue; } const u = (e.x - X0) / GAP, left = e.k - p.brake * u; if (left <= 0.004 && e.dir > 0) e.dir = -1; const v = 1.9 * Math.sqrt(Math.max(0.012, left)) * e.dir; e.x += v * dt; if (e.x >= X1 - 0.05) { e.on = false; got += 1; elec.hide(i); continue; } if (e.x <= X0 + 0.04) { e.on = false; elec.hide(i); continue; } elec.at(i, e.x, e.y, e.z); } elec.done();
      now += ((got / Math.max(dt, 1e-3)) / 26 - now) * Math.min(1, dt * 1.2); gauge.set(clamp(now, 0, 1)); B.forEach((b, i) => bound.at(i, X0 + 0.055, Y + b[0] + 0.02 * Math.sin(t * 5 + b[2]), b[1] + 0.02 * Math.cos(t * 6 + b[2]))); bound.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(energy(), 2)} electronvolts (${kindOf(p.wave)})`); s.read('b', `${METAL[p.metal].label} lets go at ${fmt(HC / METAL[p.metal].W, 0)} nm or shorter`); s.read('c', K > 0 ? `${fmt(energy(), 2)} − ${fmt(METAL[p.metal].W, 2)} = ${fmt(K, 2)} left for the electron` : `${fmt(METAL[p.metal].W, 2)} needed: ${fmt(-K, 2)} too little`); s.read('d', `${sent} set free`); s.read('e', K <= 0 ? 'Nothing, however bright the light' : p.brake >= K ? 'All electrons turn back' : 'Electrons fly off at once');
    },
    chart(ctx, w, h, c) {
      const X = (e) => 46 + ((e - 1.5) / 5) * (w - 60), Y2 = (k) => h - 26 - (k / 4.4) * (h - 50); axes(ctx, c, X(1.5), Y2(4.4), X(6.5), Y2(0), 'most energy an electron has left (eV)', 'energy of one photon (eV)', [2, 3, 4, 5].map((v) => [X(v), v])); ctx.fillStyle = c.muted; for (const v of [0, 2, 4]) ctx.fillText(v, 30, Y2(v) + 4);
      for (const [k, m] of Object.entries(METAL)) { const on = k === p.metal; ctx.setLineDash(on ? [] : [4, 4]); trace(ctx, [[X(1.5), Y2(0)], [X(m.W), Y2(0)], [X(Math.min(6.5, m.W + 4.2)), Y2(Math.min(6.5 - m.W, 4.2))]], on ? c.accent : c.faint, on ? 2.6 : 1.3); } ctx.setLineDash([]); const K = Math.max(0, rest()); if (p.brake > 0) { ctx.strokeStyle = c.warn; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(X(1.5), Y2(p.brake)); ctx.lineTo(X(6.5), Y2(p.brake)); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(energy()), Y2(K), 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 3. light in the skin ----------

function skin(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), W = 5.4, D = 2.5, X0 = -2.2, TOP = 2.3, LY = [2.3, 2.12, 1.5, 0.12]; root.add(table(s, { w: 11.8, d: 4.6, h: 0.18, name: 'darkwood' }));
  // A cut block of skin: horny layer, living cells on small waves, and below the firm layer with its vessels.
  const wave = (x) => 0.11 * Math.sin(x * 3.1) + 0.05 * Math.sin(x * 7.3 + 1), band = (a, b, name, z = D, o = {}) => { const n = 60, up = [], dn = []; for (let i = 0; i <= n; i++) { const x = -W / 2 + (i / n) * W; up.push([x, a(x)]); dn.push([x, b(x)]); } const m = s.extrude([...up, ...dn.reverse()], z, name, { at: [X0, 0, 0], ...o }); root.add(m); return m; };
  const horn = band(() => LY[0], () => LY[1], 'bone', D, { rough: 0.7 }), living = band(() => LY[1], (x) => LY[2] + wave(x), 'skin', D - 0.02, { tex: false }), firm = band((x) => LY[2] + wave(x), () => LY[3], 'pink', D, { rough: 0.6 }); horn.material = horn.material.clone(); living.material = living.material.clone(); firm.material = firm.material.clone();
  const cells = s.many(new THREE.SphereGeometry(0.105, 14, 10), 130, '#d99a86', { cast: false }); root.add(cells.mesh); const rand = s.rng(4), Q = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) { const x = -W / 2 + 0.12 + i * 0.206 + (r % 2) * 0.1, y = LY[1] - 0.08 - r * 0.125; if (x < W / 2 - 0.05 && y > LY[2] + wave(x) + 0.06) Q.push({ x: X0 + x, y, hurt: 0, flat: 1 - r * 0.02 }); }
  const kern = dots(s, root, 130, '#8a4a5e', 0.034, { plain: false }); const flat = new THREE.Quaternion(); Q.forEach((q, i) => { cells.turn(i, q.x, q.y, D / 2 - 0.03, [1, 0.55, 0.5], flat); kern.at(i, q.x, q.y, D / 2 + 0.025); }); for (let i = Q.length; i < 130; i++) { cells.hide(i); kern.hide(i); } cells.done(); kern.done();
  const vessels = s.group(); for (const [a, b] of [[-2.4, -0.3], [-0.1, 2.3]]) vessels.add(s.tube([[a, 0.35, 0], [a + 0.25, 1.0, 0], [(a + b) / 2, 1.28, 0], [b - 0.25, 1.0, 0], [b, 0.35, 0]], 0.075, 'blood')); vessels.position.set(X0, 0, D / 2 - 0.02); root.add(vessels); for (let i = 0; i < 5; i++) { const c = bloodCell(s, { r: 0.07 }); c.position.set(X0 - 2.0 + i * 0.95, 0.75 + (i % 2) * 0.15, D / 2 + 0.05); c.rotation.x = 1.1; root.add(c); }
  for (let i = 0; i < 9; i++) root.add(s.tube([[X0 - 2.5 + i * 0.6, 0.45 + (i % 3) * 0.2, D / 2 + 0.005], [X0 - 2.2 + i * 0.6, 0.55 + (i % 2) * 0.25, D / 2 + 0.01], [X0 - 1.95 + i * 0.6, 0.4 + (i % 3) * 0.22, D / 2 + 0.005]], 0.022, 'bone'));
  const pane = s.group(s.box(4.2, 0.09, 2.7, 'glass', { opacity: 0.3, cast: false, r: 0.01 }), s.box(4.4, 0.1, 0.1, 'wood', { at: [0, 0, 1.4] }), s.box(4.4, 0.1, 0.1, 'wood', { at: [0, 0, -1.4] }), s.box(0.1, 0.1, 2.9, 'wood', { at: [-2.15, 0, 0] }), s.box(0.1, 0.1, 2.9, 'wood', { at: [2.15, 0, 0] })); pane.position.set(X0 - 0.35, 3.3, 0); pane.rotation.set(0.3, 0, 0.06); root.add(pane);
  // DNA of one cell, enlarged; damaged spots are marked and bulge.
  const DX = 3.4, coil = dna(s, { pairs: 13, r: 0.62, rise: 0.27, turn: 0.55, seq: 'ATTGCTTACGTTA' }); coil.position.set(DX, 2.1, 0); root.add(coil, s.cyl(0.5, 0.08, 'iron', { at: [DX, 0.04, 0] }), s.cyl(0.045, 0.45, 'steel', { at: [DX, 0.25, 0] })); const PAIR = [1, 5, 10].map((i) => i + 0.5), welds = PAIR.map(() => { const g = s.group(s.ball(0.17, 'bad', { glow: 0.8 }), s.glow('bad', 1.1, { opacity: 0.7 })); coil.add(g); g.visible = false; return g; }), rays = [0, 1].map(() => { const q = s.rope(1, 'faint', { r: 0.008, cast: false }); root.add(q.bodies.mesh, q.joints.mesh); return q; });
  const N = 60, light = dots(s, root, N, 'white', 0.06), flash = s.many(new THREE.SphereGeometry(0.13, 12, 8), 12, 'orange', { cast: false, plain: true, opacity: 0.7 }); root.add(flash.mesh); const F = Array.from({ length: 12 }, () => ({ a: 0, x: 0, y: 0 })), SLOPE = 0.35, P = Array.from({ length: N }, () => ({ u: rand(), x: 0, z: 0, end: 1, cut: false, hit: null })); let harm = 0, count = 0, red = 0, clock = 0, slot = 0;
  // How deep light goes: short ultraviolet stops in the outer skin, red light gets right through to the vessels.
  const plan = (q) => { const nm = p.ray, d = nm < 315 ? rand.range(0.05, 0.7) : nm < 400 ? rand.range(0.3, 1.2) : nm < 500 ? rand.range(0.5, 1.5) : rand.range(0.9, 2.1); q.x = X0 + rand.range(-2.2, 2.45); q.z = rand.range(-0.5, 1.05); q.end = Math.max(LY[3] + 0.08, TOP - d); q.cut = p.pane && rand() > through(nm); };
  P.forEach(plan); let key = ''; const yOf = (u, q) => 4.75 - u * (4.75 - (q.cut ? 3.45 : q.end)), clear = () => { harm = 0; count = 0; red = 0; Q.forEach((q, i) => { q.hurt = 0; cells.tint(i, s.tone('#d99a86')); }); welds.forEach((g) => { g.visible = false; }); };
  pin('layer', () => [X0 - 1.6, 1.85, D / 2 + 0.05]); pin('strand', () => coil.localToWorld(new THREE.Vector3(0.5, 0.6, 0.35))); pin('spot', () => { const g = welds.find((q) => q.visible); return g && g.getWorldPosition(new THREE.Vector3()); }); pin('glass', () => p.pane && [X0 + 1.0, 3.55, 0.8]); pin('deep', () => [X0 + 0.6, 0.95, D / 2 + 0.05]);
  tag('outer skin', () => [X0 - W / 2, 1.8, D / 2], { side: 'left', plain: true }); tag('inner skin', () => [X0 - W / 2, 0.8, D / 2], { side: 'left', plain: true }); tag('DNA of one cell', () => [DX, 0.02, 0.5], { side: 'bottom', plain: true });
  return {
    root, clear, heal() { harm *= 0.25; red *= 0.4; Q.forEach((q, i) => { q.hurt = 0; cells.tint(i, s.tone('#d99a86')); }); s.announce('The cells repair most of the damage.'); },
    refresh() { if (key !== `${p.ray}${p.pane}`) { key = `${p.ray}${p.pane}`; clear(); } const c = hue(s, p.ray); for (let i = 0; i < N; i++) light.tint(i, c); pane.visible = p.pane; P.forEach((q) => plan(q)); rays[0].set([[X0 + W / 2 - 0.35, 1.93, D / 2], [DX - 0.75, 3.75, 0]]); rays[1].set([[X0 + W / 2 - 0.35, 1.83, D / 2], [DX - 0.75, 0.55, 0]]); },
    update(dt, t) {
      const show = Math.round((N * p.many) / 10), danger = burn(p.ray); for (let i = 0; i < N; i++) { const q = P[i]; if (i >= show) { light.hide(i); continue; } q.u += (dt * 2.2) / (4.75 - (q.cut ? 3.45 : q.end)); if (q.u >= 1) { if (!q.cut) { count++; const cell = Q.reduce((a, o, j) => { const d = (o.x - q.x) ** 2 + (o.y - q.end) ** 2; return d < a.d ? { d, j } : a; }, { d: 0.03, j: -1 }); if (cell.j >= 0 && rand() < danger * 0.6) { harm++; Q[cell.j].hurt = 1; cells.tint(cell.j, s.tone('#e0402c')); const f = F[slot++ % 12]; f.a = 1; f.x = Q[cell.j].x; f.y = Q[cell.j].y; } } plan(q); q.u = 0; } const y = yOf(q.u, q); light.at(i, q.x + (y - q.end) * SLOPE, y, y < TOP + 0.05 ? D / 2 + 0.07 : q.z, y < TOP ? 0.85 : 1); } light.done();
      F.forEach((f, i) => { f.a = Math.max(0, f.a - dt * 1.8); if (f.a > 0) flash.at(i, f.x, f.y, D / 2 + 0.05, 0.6 + (1 - f.a) * 1.4); else flash.hide(i); }); flash.done(); coil.rotation.y += dt * 0.25; welds.forEach((g, i) => { g.visible = harm > [0, 8, 20][i]; if (g.visible) { const a = PAIR[i] * 0.55, y = -((12 * 0.27) / 2) + PAIR[i] * 0.27; g.position.set(Math.cos(a) * 0.42, y, Math.sin(a) * 0.42); } });
      red += (clamp(harm / 45, 0, 1) - red) * Math.min(1, dt * 0.8); firm.material.color.copy(s.tone('pink')).lerp(s.tone('red'), red * 0.75); living.material.color.copy(s.tone('skin')).lerp(s.tone('red'), red * 0.5);
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(HC / p.ray, 2)} electronvolts (${kindOf(p.ray)})`); s.read('b', danger > 0 ? `burns ${danger > 0.9 ? 'as strongly as light can' : `${fmt(1 / danger, danger > 0.1 ? 1 : 0)} times less than 298 nm`}` : 'none from this light'); s.read('c', p.pane ? `glass lets ${fmt(through(p.ray) * 100, 0)} % through` : 'no glass in the way'); s.read('d', `${count} photon${count === 1 ? '' : 's'}, ${fmt(harm, 0)} damaged spots`); s.read('e', harm > 40 ? 'Sunburn: the vessels open, the skin turns red' : harm > 2 ? 'DNA is damaged' : p.ray > 400 ? 'The skin only gets a little warmer' : p.pane && p.ray < 320 ? 'The glass swallows it' : 'Hardly any damage yet');
    },
    chart(ctx, w, h, c) {
      const X = (l) => 58 + ((l - 280) / 160) * (w - 74), Y = (v) => h - 26 - ((Math.log10(Math.max(v, 1e-4)) + 4) / 4) * (h - 50); axes(ctx, c, X(280), Y(1), X(440), Y(1e-4), 'how strongly it burns', 'wavelength (nm)', [300, 320, 340, 360, 380].map((v) => [X(v), v])); ctx.fillStyle = c.muted; for (const [v, n] of [[1, '1'], [0.01, '1/100'], [0.0001, '1/10,000']]) ctx.fillText(n, 6, Y(v) + (v === 1 ? 10 : 4));
      const a = [], b = []; for (let l = 280; l <= 440; l += 2) { if (l <= 400) a.push([X(l), Y(burn(l))]); b.push([X(l), Y(through(l))]); } if (p.pane) { ctx.setLineDash([5, 4]); trace(ctx, b, c.physics, 1.8); ctx.setLineDash([]); ctx.fillStyle = c.physics; ctx.fillText('passes through glass', X(362), Y(0.35)); } trace(ctx, a, c.bad); if (p.ray <= 440) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(p.ray), Y(p.ray > 400 ? 1e-4 : burn(p.ray)), 5.5, 0, 7); ctx.fill(); } else { ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText(`${p.ray} nm: off the scale, no sunburn`, X(440), 32); ctx.textAlign = 'left'; }
    },
  };
}

// ---------- 4. a camera ----------

function camera(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), NX = 6, NZ = 4, G = 0.74, CX = -1.9, FY = 1.42, H1 = 1.0; root.add(table(s, { w: 11.8, d: 5, h: 0.18, name: 'darkwood' }));
  const px = (i) => CX + (i - (NX - 1) / 2) * G, pz = (j) => (j - (NZ - 1) / 2) * G, kind = (i, j) => (i % 2 === j % 2 ? 'g' : j % 2 ? 'b' : 'r'), NAME = { r: '#d8392b', g: '#3fae4a', b: '#2f62d8' };
  // Block of silicon with one well below each pixel, seen through its front.
  root.add(s.box(NX * G + 0.16, 0.24, NZ * G + 0.16, 'iron', { at: [CX, 0.12, 0] }), s.box(NX * G + 0.02, H1, NZ * G + 0.02, 'physics', { opacity: 0.16, cast: false, r: 0, at: [CX, 0.24 + H1 / 2, 0] })); const frame = s.group(); for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) frame.add(s.box(0.022, H1, 0.022, 'faint', { r: 0, cast: false, at: [CX + (i - NX / 2) * G, 0.24 + H1 / 2, (j - NZ / 2) * G] })); for (let i = 0; i <= NX; i++) frame.add(s.box(0.03, 0.05, NZ * G, 'black', { r: 0, at: [CX + (i - NX / 2) * G, 0.24 + H1, 0] })); for (let j = 0; j <= NZ; j++) frame.add(s.box(NX * G, 0.05, 0.03, 'black', { r: 0, at: [CX, 0.24 + H1, (j - NZ / 2) * G] })); root.add(bake(s, frame));
  const tiles = s.many(new THREE.BoxGeometry(G * 0.93, 0.07, G * 0.93), NX * NZ, 'white', { opacity: 0.7, cast: false }), dome = new THREE.SphereGeometry(G * 0.46, 22, 10, 0, 2 * PI, 0, PI / 2); dome.scale(1, 0.5, 1); const domes = s.many(dome, NX * NZ, 'glass', { opacity: 0.34, rough: 0.08, cast: false }); root.add(tiles.mesh, domes.mesh); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; tiles.at(k, px(i), 0.24 + H1 + 0.09, pz(j)); tiles.tint(k, NAME[kind(i, j)]); domes.at(k, px(i), 0.24 + H1 + 0.14, pz(j)); } tiles.done(); domes.done();
  const CAP = 30, wells = Array.from({ length: NX * NZ }, () => 0), el = dots(s, root, NX * NZ * CAP, '#7fc0ff', 0.042, { plain: true }), N = 90, light = dots(s, root, N, 'white', 0.055), rand = s.rng(19), P = Array.from({ length: N }, () => ({ u: rand(), i: 0, j: 0, c: 'g', dx: 0, dz: 0, pass: false }));
  const roll = (q) => { q.i = rand.int(0, NX - 1); q.j = rand.int(0, NZ - 1); q.dx = rand.range(-0.26, 0.26); q.dz = rand.range(-0.26, 0.26); q.c = p.beam === 'white' ? 'rgb'[rand.int(0, 2)] : p.beam[0]; q.pass = q.c === kind(q.i, q.j) && rand() < 0.85; }; P.forEach(roll);
  // The phone with the picture: a small photo in which every pixel counts its photons.
  const W = 144, HH = 108, cam = phone(s, { h: 4.3, on: 0.05, screen: 'black' }), hold = s.group(cam); cam.position.y = -2.15; hold.rotation.set(0, -0.16, 0); cam.rotation.z = 0; const turn = s.group(cam); turn.rotation.z = PI / 2; hold.add(turn); hold.position.set(3.35, 2.15, -0.75); root.add(hold, s.box(1.6, 0.14, 0.9, 'wood', { at: [3.35, 0.07, -0.8] }), s.box(1.3, 0.95, 0.14, 'wood', { at: [3.35, 0.55, -0.98] }));
  let paint = null; const seen = s.paint(W, HH, (c) => { paint = c; }); seen.magFilter = THREE.NearestFilter; const pic = s.textured(new THREE.PlaneGeometry(2.55, 1.91), seen, { plain: true }); pic.position.z = 0.13; hold.add(pic);
  const src = (() => { const e = document.createElement('canvas'); e.width = W; e.height = HH; const c = e.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, '#5f93c4'); g.addColorStop(1, '#f0c79a'); c.fillStyle = g; c.fillRect(0, 0, W, HH); c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(112, 34, 9, 0, 7); c.fill(); c.fillStyle = '#6c7fa0'; c.beginPath(); c.moveTo(0, 70); c.lineTo(28, 38); c.lineTo(52, 62); c.lineTo(76, 44); c.lineTo(108, 70); c.fill(); c.fillStyle = '#6f9a4e'; c.fillRect(0, 68, W, 40); c.fillStyle = '#4b86a8'; c.beginPath(); c.moveTo(84, 108); c.quadraticCurveTo(70, 86, 98, 74); c.lineTo(112, 74); c.quadraticCurveTo(96, 88, 128, 108); c.fill(); c.fillStyle = '#efe6d6'; c.fillRect(26, 62, 30, 22); c.fillStyle = '#b5452f'; c.beginPath(); c.moveTo(22, 63); c.lineTo(41, 48); c.lineTo(60, 63); c.fill(); c.fillStyle = '#5a3d2a'; c.fillRect(37, 72, 8, 12); c.fillStyle = '#ffd36a'; c.fillRect(29, 67, 6, 6); c.fillRect(48, 67, 6, 6); c.fillStyle = '#6b4a30'; c.fillRect(13, 66, 3, 16); c.fillStyle = '#3f7a3c'; c.beginPath(); c.arc(14, 58, 11, 0, 7); c.fill(); return c.getImageData(0, 0, W, HH).data; })();
  const poisson = (m) => { if (m > 40) return Math.max(0, Math.round(m + Math.sqrt(m) * rand.gauss())); const L = Math.exp(-m); let k = 0, q = 1; do { k++; q *= rand(); } while (q > L); return k - 1; }, lin = (v) => (v / 255) ** 2.2;
  const shoot = () => { const n = 10 ** p.dose, img = paint.createImageData(W, HH); for (let i = 0; i < W * HH; i++) { for (let k = 0; k < 3; k++) { const v = poisson(n * lin(src[i * 4 + k])) / n; img.data[i * 4 + k] = 255 * Math.min(1, v) ** (1 / 2.2); } img.data[i * 4 + 3] = 255; } paint.putImageData(img, 0, 0); seen.needsUpdate = true; };
  let clock = 0, full = 0; pin('pixels', () => [px(1), 0.24 + H1 + 0.3, pz(3)]); pin('photo', () => hold.localToWorld(new THREE.Vector3(-0.4, 0.4, 0.15))); pin('well', () => [px(2), 0.42, pz(3) + 0.3]); pin('filter', () => [px(3), 0.24 + H1 + 0.12, pz(3) + 0.3]);
  tag('silicon', () => [px(0) - G / 2, 0.7, pz(3) + G / 2], { side: 'left', plain: true }); tag('a few pixels, enlarged', () => [CX, 0.02, 1.7], { side: 'bottom', plain: true }); tag('the picture', () => [3.35, 3.2, -0.7], { side: 'top', plain: true });
  return {
    root, shoot() { wells.fill(0); shoot(); },
    refresh() { P.forEach((q, i) => { roll(q); light.tint(i, NAME[q.c]); }); wells.fill(0); shoot(); },
    update(dt, t) {
      const show = Math.round(clamp(6 + p.dose * 21, 4, N)); for (let i = 0; i < N; i++) { const q = P[i]; if (i >= show) { light.hide(i); continue; } q.u += dt * 0.75; if (q.u >= 1) { if (q.pass) { const k = q.j * NX + q.i; wells[k] = Math.min(CAP, wells[k] + 1); } q.u = 0; roll(q); light.tint(i, NAME[q.c]); } const stop = q.pass ? 0.75 : 0.24 + H1 + 0.14, y = 4.4 - q.u * (4.4 - stop), in1 = clamp((1.75 - y) / 0.9, 0, 1); light.at(i, px(q.i) + q.dx * (1 - in1 * 0.75), y, pz(q.j) + q.dz * (1 - in1 * 0.75), y < 1.3 ? 0.85 : 1); } light.done();
      full = Math.max(...wells); if (full >= CAP) { for (let k = 0; k < wells.length; k++) wells[k] = 0; } for (let k = 0; k < wells.length; k++) for (let n = 0; n < CAP; n++) { const id = k * CAP + n; if (n >= wells[k]) { el.hide(id); continue; } const i = k % NX, j = Math.floor(k / NX), a = n * 2.4, r = 0.07 + 0.2 * Math.sqrt((n % 10) / 10); el.at(id, px(i) + Math.cos(a) * r, 0.31 + Math.floor(n / 10) * 0.13 + 0.01 * Math.sin(t * 6 + n), pz(j) + Math.sin(a) * r); } el.done();
      if ((clock += dt) < 0.12) return; clock = 0; const n = 10 ** p.dose; s.read('a', '1.8 to 3.1 electronvolts, 1.1 are enough'); s.read('b', p.beam === 'white' ? 'all visible colours' : `${p.beam} light only`); s.read('c', 'sets one electron free if it is caught'); s.read('d', `about ${fmt(n, 0)} photons, give or take ${fmt(Math.sqrt(n), n < 100 ? 1 : 0)}`); s.read('e', p.beam !== 'white' ? `Only the ${p.beam} pixels fill up` : n < 12 ? 'Mostly noise' : n < 150 ? 'Grainy, as at night' : n < 1500 ? 'A little grain' : 'A clean picture');
    },
    chart(ctx, w, h, c) {
      const bw = (w - 40) / 24, Y = (v) => h - 26 - (v / CAP) * (h - 50); axes(ctx, c, 22, Y(CAP), w - 18, Y(0), 'electrons in each of the 24 wells', 'one bar for each pixel'); wells.forEach((v, k) => { ctx.fillStyle = NAME[kind(k % NX, Math.floor(k / NX))]; ctx.fillRect(24 + k * bw, Y(v), bw - 3, Y(0) - Y(v)); });
    },
  };
}
