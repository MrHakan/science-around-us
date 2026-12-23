// Smell and taste in four scenes: a head cut down the middle in which the scent of a bite climbs up to the nose from
// behind, scent molecules that dock on sensors, the tongue and its old, wrong map, and the heat sensor that chilli fools.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { organ, molecule, cup, table, thermometer, leaf, vessel } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const TASTES = ['sweet', 'sour', 'salty', 'bitter', 'umami'];
// What a bite tells the tongue (0–1 for each taste) and the nose (a pattern over sensor types, made up but fixed for each food).
const FOODS = {
  strawberry: { label: 'Strawberry', taste: [0.7, 0.35, 0, 0.04, 0], seed: 3, say: 'Strawberry', dull: 'Something sweet and a little sour' },
  apple: { label: 'Apple', taste: [0.65, 0.4, 0, 0.05, 0], seed: 8, say: 'Apple', dull: 'Something sweet and a little sour' },
  onion: { label: 'Raw onion', taste: [0.5, 0.15, 0.03, 0.12, 0.05], seed: 21, say: 'Onion', dull: 'Something sweet that stings' },
  coffee: { label: 'Coffee', taste: [0.03, 0.3, 0.02, 0.8, 0.03], seed: 34, say: 'Coffee', dull: 'Something bitter and warm' },
};
// Heavy atoms of four scents (computed shapes, lowest energy). Hydrogen on carbon is left out.
const SCENT = {
  menthol: { atoms: [['C', -2.62, 0.21, 1.37], ['C', -2.23, 0.20, -0.11], ['C', -3.02, 1.28, -0.86], ['C', -0.70, 0.32, -0.37], ['C', -0.09, 1.64, 0.15], ['C', 1.41, 1.74, -0.17], ['C', 2.19, 0.54, 0.37], ['C', 3.67, 0.64, -0.01], ['C', 1.59, -0.77, -0.14], ['C', 0.10, -0.88, 0.18], ['O', -0.40, -2.09, -0.39], ['H', 0.10, -2.83, -0.01]], bonds: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10], [9, 3], [10, 11]] },
  vanillin: { atoms: [['C', -1.21, 2.77, 0], ['O', -1.64, 1.42, 0], ['C', -0.65, 0.47, 0], ['C', 0.73, 0.71, 0], ['C', 1.62, -0.37, 0], ['C', 3.08, -0.13, 0], ['O', 3.54, 1.01, 0], ['C', 1.16, -1.69, 0], ['C', -0.22, -1.94, 0], ['C', -1.10, -0.86, 0], ['O', -2.44, -1.13, 0], ['H', -2.87, -0.25, 0]], bonds: [[0, 1], [1, 2], [2, 3], [3, 4, 2], [4, 5], [5, 6, 2], [4, 7], [7, 8, 2], [8, 9], [9, 10], [9, 2, 2], [10, 11]] },
  banana: { atoms: [['C', -3.58, -0.84, 0.29], ['C', -2.44, 0.08, -0.03], ['O', -2.57, 1.25, -0.38], ['O', -1.25, -0.56, 0.14], ['C', -0.10, 0.24, -0.14], ['C', 1.14, -0.62, 0.07], ['C', 2.45, 0.07, -0.31], ['C', 2.73, 1.30, 0.56], ['C', 3.62, -0.91, -0.19]], bonds: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8]] },
  limonene: { atoms: [['C', -3.67, 0.11, 0.08], ['C', -2.17, 0.08, 0.01], ['C', -1.45, 1.15, -0.39], ['C', 0.05, 1.17, -0.43], ['C', 0.72, -0.01, 0.31], ['C', -0.04, -1.31, -0.02], ['C', -1.51, -1.22, 0.41], ['C', 2.22, -0.04, 0.04], ['C', 2.84, -0.97, -0.71], ['C', 3.03, 1.04, 0.70]], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4], [4, 5], [5, 6], [4, 7], [7, 8, 2], [7, 9], [6, 1]] },
};
// Which of the six sensor types on show each scent fits, 0–1. Real patterns run over some 400 types.
const FIT = { banana: [0, 0.9, 0, 0.6, 0, 0.25], vanillin: [0.95, 0, 0, 0.5, 0.7, 0], menthol: [0, 0, 0.95, 0, 0.4, 0.8], limonene: [0, 0.55, 0.45, 0, 0, 0.95] };
const NAME = { banana: 'banana', vanillin: 'vanilla', menthol: 'mint', limonene: 'lemon peel' };
// Two heat gates: energy of opening = H − T·S − z·F·V (Voets and others, 2004), in joules per mole. A spice makes opening cheaper.
const RGAS = 8.314, FAR = 96485;
const gate = (kind, T, spice) => { const K = T + 273.15, G = kind === 'hot' ? 150000 - 470 * K + 0.71 * FAR * 0.06 - 11000 * spice : -156000 + 550 * K + 0.87 * FAR * 0.06 - 6000 - 10000 * spice; return 1 / (1 + Math.exp(G / (RGAS * K))); };

export default {
  id: 'smell-taste',
  label: 'A head cut down the middle: scent dots from a bite of strawberry rise behind the palate to the top of the nose',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [-0.6, 3.6, 14.6], at: [-0.75, 2.65, 0] },
    nose: { from: [-1.4, 3, 7], at: [-1.45, 2.35, 0] },
    sensor: { from: [1, 4.4, 12], at: [0, 1.35, 0] },
    dock: { from: [0.1, 5.2, 5.4], at: [-0.1, 1.95, 0.2] },
    tongue: { from: [0.2, 6.6, 7.6], at: [0, 0.4, 0.1] },
    hot: { from: [0.8, 3.9, 12.6], at: [0.1, 2.05, 0] },
    gates: { from: [1, 2.9, 6.6], at: [0.75, 2.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'eat', options: [{ value: 'eat', label: 'A bite to eat', view: 'home' }, { value: 'sensor', label: 'Scent sensors', view: 'sensor' }, { value: 'tongue', label: 'The tongue', view: 'tongue' }, { value: 'hot', label: 'Chilli and mint', view: 'hot' }] },
    food: { label: 'Food', value: 'strawberry', options: Object.entries(FOODS).map(([value, f]) => ({ value, label: f.label })), when: (p) => p.mode === 'eat' },
    where: { label: 'Where it is', value: 'mouth', options: [{ value: 'mouth', label: 'In the mouth' }, { value: 'front', label: 'Under the nose' }], when: (p) => p.mode === 'eat' },
    cold: { label: 'Blocked nose', value: false, when: (p) => p.mode === 'eat' },
    scent: { label: 'Scent', value: 'banana', options: Object.entries(NAME).map(([value, l]) => ({ value, label: l[0].toUpperCase() + l.slice(1) })), when: (p) => p.mode === 'sensor' },
    taste: { label: 'Put a drop on it', value: 'sweet', options: TASTES.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) })), when: (p) => p.mode === 'tongue' },
    myth: { label: 'Show the old tongue map', value: false, when: (p) => p.mode === 'tongue' },
    temp: { label: 'Temperature in the mouth', min: 0, max: 60, step: 1, value: 35, unit: '°C', when: (p) => p.mode === 'hot' },
    chilli: { label: 'Chilli', min: 0, max: 100, step: 5, value: 0, unit: '%', when: (p) => p.mode === 'hot' },
    mint: { label: 'Mint', min: 0, max: 100, step: 5, value: 0, unit: '%', when: (p) => p.mode === 'hot' },
  },
  actions: { chilliBite: { label: 'Bite a chilli', primary: true }, mintBite: 'Take a mint sweet', drink: 'Sip iced water', reset: 'Reset' },
  readouts: { a: 'Now', b: { eat: 'Tongue', sensor: 'Tongue', tongue: 'Tongue', hot: 'Gates' }, c: { eat: 'Nose', sensor: 'Nose', tongue: 'Where', hot: 'Nerve' }, d: 'What you notice' },
  notes: {
    patch: { title: 'Smell sensors', text: 'A patch as small as a stamp at the very top of the nose, with millions of nerve cells.' },
    back: { title: 'The back door', text: 'Mouth and nose are joined behind the palate. With every breath out, scent from the mouth goes up here.' },
    tongueNote: { title: 'Tongue', text: 'It tells only five things apart: sweet, sour, salty, bitter and umami, the taste of broth.' },
    pocket: { title: 'A pocket for scents', text: 'A molecule that fits in shape and charge makes the sensor send a signal.' },
    lamps: { title: 'The pattern counts', text: 'One scent lights several lamps, and each lamp answers to several scents. The brain reads the pattern.' },
    papilla: { title: 'Papillae', text: 'These bumps carry the taste buds. Each bud holds sensors for all five tastes.' },
    hotGate: { title: 'Heat gate', text: 'A protein that opens above about 43 °C and warns you of burns. Chilli opens it when it is cooler.' },
    coldGate: { title: 'Cold gate', text: 'It opens when it gets cooler than about 25 °C. Mint opens it when it is warmer.' },
  },
  anchors: ['swollen', 'bulb', 'bits', 'zone', 'pepper', 'nerveHot', 'brainHot'],
  chart: { height: 146, label: 'What tongue and nose report, or how far the heat and cold gates are open at each temperature' },

  build(s) {
    const { p } = s, scenes = { eat: eat(s), sensor: sensor(s), tongue: tongue(s), hot: hot(s) };
    s.ground(-1.62);
    const quick = (o) => () => { s.set('mode', 'hot'); for (const [k, v] of Object.entries(o)) s.set(k, v); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, food() { scenes.eat.dress(); }, where() { scenes.eat.dress(); }, scent() { scenes.sensor.dress(); }, taste() { scenes.tongue.drip(); } },
      act: { chilliBite: quick({ chilli: 100, mint: 0, temp: 35 }), mintBite: quick({ mint: 100, chilli: 0, temp: 33 }), drink: quick({ temp: 6 }), reset() { for (const [k, v] of Object.entries({ food: 'strawberry', where: 'mouth', cold: false, scent: 'banana', taste: 'sweet', myth: false, temp: 35, chilli: 0, mint: 0 })) s.set(k, v); scenes[p.mode].start?.(); } },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. a bite to eat ----------

function eat(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(6), K = 0.024;
  // Atlas millimetres: z from the back of the head to the nose, y up; the face looks to the left. d is the depth.
  const H = (z, y, d = 0) => [-(z - 95) * K, (y - 1400) * K, d], V2 = ([z, y]) => new THREE.Vector2(...H(z, y).slice(0, 2));
  const face = [[80, 1650], [128, 1645], [165, 1625], [188, 1594], [196, 1562], [192, 1546], [201, 1526], [212, 1508], [219, 1497], [214, 1489], [207.5, 1487]], inlet = [[205, 1496], [197, 1512], [182, 1525], [160, 1531], [138, 1530], [118, 1522], [104, 1509], [94, 1488], [90, 1455], [92, 1415], [95, 1375], [97, 1346], [112, 1346], [113, 1375], [110, 1403], [120, 1412], [150, 1414], [175, 1426], [187, 1443], [192, 1457], [191, 1470], [190, 1480], [197, 1483.5]], jaw = [[200, 1481], [201, 1474], [206, 1467], [202, 1460], [205, 1453], [199, 1443], [194, 1436], [198, 1424], [193, 1410], [178, 1401], [150, 1394], [142, 1372], [142, 1336], [6, 1336], [0, 1380], [-10, 1430], [-25, 1480], [-31, 1540], [-23, 1592], [5, 1630], [40, 1648]];
  const skull = [[172, 1548], [176, 1580], [160, 1612], [125, 1632], [80, 1638], [35, 1630], [0, 1607], [-18, 1570], [-17, 1530], [-6, 1498], [20, 1478], [45, 1466], [72, 1470], [80, 1505], [95, 1522], [120, 1532], [150, 1537]];
  const curve = (pts, k = 5) => new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(z, y, 0)), false, 'centripetal').getPoints(pts.length * k).map((v) => [v.x, v.y]), outline = [...curve(face), ...curve(inlet), ...curve(jaw)];
  const slab = (pts, holes, depth, at, a, b) => { const sh = new THREE.Shape(pts.map(V2)); for (const h of holes) sh.holes.push(new THREE.Path(h.map(V2))); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, at); const m = take(new THREE.Mesh(g, [s.mat(a, { rough: 0.62 }), s.mat(b, { rough: 0.6 })])); m.castShadow = m.receiveShadow = true; return m; }, hollow = curve(skull);
  slab(outline, [hollow], 0.95, -0.98, '#e39c88', 'skin'); slab([...curve(face), ...curve(jaw)], [hollow], 0.08, -1.05, '#b4615a', 'skin');
  slab([[205, 1488], [203, 1500], [195, 1513], [181, 1525], [160, 1531], [138, 1530], [118, 1522], [104, 1509], [100, 1494], [118, 1487], [190, 1485]], [], 0.1, -0.52, '#d98a80', '#d98a80');
  // The far side of the head, in the round, behind the cut.
  const P = (z, y, d) => H(z, y, d); take(s.sculpt([{ ball: P(78, 1556, -0.6), r: [2.5, 2.16, 1.6] }, { ball: P(140, 1490, -0.6), r: [1.25, 1.6, 1.05] }, { limb: [P(150, 1432, -0.6), P(92, 1440, -0.9)], r: [0.75, 0.8] }, { limb: [P(75, 1450, -0.7), P(75, 1340, -0.7)], r: [1.35, 1.38] }, { ball: P(75, 1300, 0), r: [3, 0.87, 3], cut: true, melt: 0.02 }, { ball: [0, 3, 30], r: 31, cut: true, melt: 0.02 }], 'skin', { cell: s.low ? 0.16 : 0.11, melt: 0.5 }));
  take(s.cyl(1.7, 0.16, 'darkwood', { at: [0.55, -1.63 + 0.08, -0.5] }));
  const bones = take(organ(s, ['skull', 'brain'], { size: 194.4 * K, cut: 'x', parts: { 'skull.face': false, 'skull.jaw': false, 'skull.upperTeeth': false, 'skull.lowerTeeth': false } })); bones.rotation.y = -Math.PI / 2; bones.position.set(...H(80.1, 1552.84, 0));
  const mouth = take(organ(s, 'mouth', { size: 86.3 * K, cut: 'x', parts: { upperGum: '#d98c86', lowerGum: '#d98c86', tongue: false } })); mouth.rotation.y = -Math.PI / 2; mouth.position.set(...H(137.5, 1451.5, -0.02));
  take(s.sculpt([{ limb: [H(176, 1460, -0.25), H(150, 1466, -0.25)], r: [0.17, 0.27] }, { ball: H(134, 1452, -0.25), r: [0.85, 0.52, 0.55] }, { limb: [H(120, 1448, -0.25), H(114, 1424, -0.25)], r: [0.4, 0.3] }, { ball: H(152, 1434, -0.25), r: [0.75, 0.42, 0.45] }, { ball: [0, 2, 10.0], r: 10, cut: true, melt: 0.01 }], '#cf7a74', { cell: 0.06, melt: 0.16, rough: 0.45 }));
  // Three shelves on the side wall of the nose; they swell when you have a cold. At the top, the patch with the sensors.
  const shelf = (a, b, r) => { const A = H(...a, -0.36), B = H(...b, -0.36), g = take(s.group(), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, -0.36), w = (B[0] - A[0]) / 2, h = (B[1] - A[1]) / 2; g.add(s.loft([{ at: [-w, -h, 0], r: r * 0.35 }, { at: [-w * 0.6, -h * 0.6, 0], r }, { at: [w * 0.4, h * 0.4, 0], r: r * 0.95 }, { at: [w, h, 0], r: r * 0.3 }], '#d4756d', { steps: 8, rough: 0.35 })); return g; }, shelves = [shelf([190, 1494], [112, 1496], 0.125), shelf([176, 1507], [114, 1506], 0.105), shelf([156, 1517], [118, 1514], 0.07)];
  const slime = take(s.sculpt([{ ball: H(168, 1516, -0.22), r: [0.5, 0.16, 0.2] }, { ball: H(140, 1514, -0.2), r: [0.42, 0.2, 0.2] }, { ball: H(186, 1502, -0.2), r: [0.34, 0.16, 0.18] }, { ball: H(118, 1506, -0.2), r: [0.3, 0.2, 0.18] }, { limb: [H(112, 1504, -0.2), H(106, 1492, -0.2)], r: [0.13, 0.05] }], '#c9cf7a', { cell: 0.05, melt: 0.12, opacity: 0.8, rough: 0.15 }));
  const patch = take(s.loft([{ at: H(156, 1527, -0.3), r: 0.03 }, { at: H(148, 1528, -0.3), r: [0.06, 0.13] }, { at: H(134, 1527, -0.3), r: [0.06, 0.13] }, { at: H(126, 1524, -0.3), r: 0.03 }], '#e8b23c', { steps: 6, rough: 0.4 })); patch.material = patch.material.clone(); patch.material.emissive = s.tone('#ff9a2a');
  const bulb = H(140, 1537, -0.08); for (let i = 0; i < 5; i++) take(s.tube([H(152 - i * 5.5, 1527.5, -0.24), H(149 - i * 4, 1532, -0.16), H(146 - i * 3, 1535.5, -0.1)], 0.014, 'nerve')); take(s.loft([{ at: H(152, 1536, -0.06), r: 0.03 }, { at: H(144, 1537.5, -0.05), r: 0.075 }, { at: H(134, 1537, -0.05), r: 0.06 }, { at: H(112, 1536, -0.04), r: 0.032 }, { at: H(92, 1538, -0.03), r: 0.032 }], 'nerve', { steps: 6 }));
  const wire = [H(132, 1470, 0.02), H(112, 1450, 0.04), H(86, 1452, 0.06), H(70, 1490, 0.06), H(76, 1530, 0.06), H(84, 1550, 0.05)]; take(s.tube(wire, 0.022, 'nerve', { opacity: 0.85 })); const tasteWay = new THREE.CatmullRomCurve3(wire.map((q) => new THREE.Vector3(...q))), smellWay = new THREE.CatmullRomCurve3([H(142, 1529, -0.2), H(140, 1537, 0), H(112, 1536, 0.02), H(90, 1540, 0.04), H(84, 1552, 0.05)].map((q) => new THREE.Vector3(...q)));
  // Food: whole in front of the face, and as crumbs on the tongue.
  const make = {
    strawberry: () => { const g = s.group(s.sculpt([{ ball: [0, 0.1, 0], r: [0.42, 0.36, 0.42] }, { limb: [[0, 0.05, 0], [0, -0.42, 0]], r: [0.36, 0.13] }], '#cf2f2b', { cell: 0.05, melt: 0.2, rough: 0.28 })), seed = s.many(new THREE.SphereGeometry(1, 8, 6), 46, '#f0d484', { cast: false }), q = new THREE.Quaternion(), a = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1); for (let i = 0; i < 46; i++) { const y = 0.32 - (i / 45) * 0.74, r = 0.004 + Math.max(0.42 * Math.sqrt(Math.max(0, 1 - ((y - 0.1) / 0.36) ** 2)), y < 0.05 ? 0.36 - 0.49 * (0.05 - y) : 0), f = i * 2.4; a.set(Math.cos(f), -0.25, Math.sin(f)).normalize(); seed.turn(i, Math.cos(f) * r, y, Math.sin(f) * r, [0.02, 0.034, 0.012], q.setFromUnitVectors(up, a)); } seed.done(); g.add(seed.mesh); for (let i = 0; i < 7; i++) { const f = (i / 7) * 6.28, m = s.loft([{ at: [0, 0, 0], r: [0.05, 0.012] }, { at: [0.14, 0.04, 0], r: [0.075, 0.012] }, { at: [0.32, -0.02, 0], r: [0.012, 0.006] }], 'leaf'); m.rotation.set(0, f, 0); m.position.y = 0.43; g.add(m); } g.add(s.tube([[0, 0.43, 0], [0.02, 0.58, 0], [0.08, 0.7, 0]], 0.028, 'leaf')); return g; },
    apple: () => { const pro = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + (i / 20) * Math.PI, r = 0.5 * Math.cos(a) * (1 + 0.1 * Math.sin(a)); pro.push([Math.max(0.001, r), 0.46 * Math.sin(a) - 0.14 * Math.exp(-((r / 0.13) ** 2)) * Math.sign(Math.sin(a))]); } return s.group(s.lathe(pro, '#c8402f', { rough: 0.25 }), s.tube([[0, 0.28, 0], [0.03, 0.46, 0], [0.1, 0.6, 0]], 0.022, 'bark')); },
    onion: () => { const pro = [[0.001, -0.42], [0.16, -0.4], [0.4, -0.2], [0.5, 0.02], [0.42, 0.25], [0.2, 0.42], [0.1, 0.6], [0.05, 0.72], [0.001, 0.74]], g = s.group(s.lathe(new THREE.CatmullRomCurve3(pro.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(40).map((v) => [Math.max(0.001, v.x), v.y]), '#c98a45', { rough: 0.35 })); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; g.add(s.tube([[Math.cos(a) * 0.1, -0.41, Math.sin(a) * 0.1], [Math.cos(a) * 0.505, 0.02, Math.sin(a) * 0.505], [Math.cos(a) * 0.1, 0.6, Math.sin(a) * 0.1]], 0.008, '#a96c30', { cast: false, seg: 24 })); } return g; },
    coffee: () => cup(s, { r: 0.46, h: 0.72, drink: '#3b2114' }),
  }, items = Object.fromEntries(Object.entries(make).map(([k, f]) => [k, take(f())])), bits = take(s.many(s.blob(1, 'red', { bump: 0.25, seg: 3 }).geometry, 9, 'red', { rough: 0.3 })), BIT = { strawberry: '#cf2f2b', apple: '#f0e2b4', onion: '#efe9dc', coffee: '#4a2a18' };
  take(s.cyl(0.03, 2.55, 'steel', { at: [-3.95, -0.2, 0.2] })); take(s.cyl(0.55, 0.12, 'darkwood', { at: [-3.95, -1.55, 0.2] })); const dish = take(s.cyl(0.55, 0.06, 'white', { at: [-3.95, 1.06, 0.2], rough: 0.25 })); void dish;
  // Scent runs up behind the palate and past the patch when you breathe out, or in through the nostrils when you sniff.
  const line = (pts) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...H(...q))), false, 'centripetal'), UPWAY = line([[165, 1482, 0.05], [135, 1484, 0.05], [106, 1476, 0], [98, 1492, -0.05], [108, 1508, -0.1], [128, 1522, -0.12], [152, 1525, -0.12], [178, 1518, -0.1], [198, 1500, -0.05], [208, 1484, 0.05], [232, 1462, 0.1]]), SNIFF = line([[250, 1470, 0.1], [214, 1482, 0.05], [203, 1498, -0.05], [184, 1518, -0.1], [150, 1526, -0.12], [124, 1520, -0.12], [106, 1506, -0.1], [99, 1488, -0.05], [98, 1450, 0], [102, 1400, 0], [104, 1352, 0]]), BLOCK = line([[165, 1482, 0.05], [135, 1484, 0.05], [106, 1476, 0], [98, 1488, -0.05], [101, 1497, -0.05], [97, 1484, 0], [99, 1450, 0], [102, 1400, 0], [104, 1352, 0]]), STUCK = line([[250, 1470, 0.1], [216, 1482, 0.05], [204, 1494, -0.02], [198, 1500, -0.02], [206, 1489, 0.05], [240, 1468, 0.1]]);
  const N = 110, scent = take(s.many('ball', N, 'violet', { r: 0.045, cast: false })), air = take(s.many('ball', 60, 'cold', { r: 0.032, cast: false })), S = Array.from({ length: N }, () => ({ u: rand(), w: rand.range(0.7, 1.3), o: [rand.gauss() * 0.045, rand.gauss() * 0.05, rand.gauss() * 0.05] })), sparks = take(s.many('ball', 18, 'hot', { r: 0.05, cast: false })), v = new THREE.Vector3();
  s.label('brain', () => root.visible && H(120, 1600, 0.1), { side: 'center', plain: true }); s.label('palate', () => root.visible && H(150, 1489, 0.1), { side: 'top', plain: true, size: 11 });
  s.anchor('patch', () => root.visible && H(141, 1527, -0.1)); s.anchor('back', () => root.visible && H(100, 1490, 0.05)); s.anchor('tongueNote', () => root.visible && H(140, 1450, 0.05)); s.anchor('swollen', () => root.visible && p.cold && H(160, 1512, 0)); s.anchor('bulb', () => root.visible && bulb); s.anchor('bits', () => root.visible && H(152, 1480, 0.1));
  const pattern = Object.fromEntries(Object.entries(FOODS).map(([k, f]) => { const r = s.rng(f.seed); return [k, Array.from({ length: 24 }, () => { const x = r(); return x > 0.55 ? 0.25 + 0.75 * r() : 0.03; })]; }));
  let reach = 0, gust = 0, clock = 0, swell = 0, phase = 0;
  return {
    root, start() { this.dress(); reach = p.cold ? 0 : 1; swell = p.cold ? 1 : 0; for (let i = 0; i < 60; i++) this.flow(0.05); },
    dress() { for (const [k, m] of Object.entries(items)) { m.visible = k === p.food; m.position.set(-3.95, k === 'coffee' ? 1.1 : k === 'strawberry' ? 1.62 : 1.52, 0.2); if (p.where === 'front') m.position.x = -3.55; } const on = p.where === 'mouth'; for (let i = 0; i < 9; i++) { if (!on) { bits.hide(i); continue; } const q = H(120 + i * 6.5, 1478.5 + 1.5 * Math.sin(i * 3) - Math.abs(i - 4) * 0.5, 0.0 + 0.05 * Math.sin(i * 5)); bits.at(i, ...q, 0.055 + 0.02 * ((i * 7) % 3)); bits.tint(i, BIT[p.food]); } bits.done(); },
    flow(dt) { for (const d of S) { d.u += dt * gust * 0.3 * d.w; if (d.u > 1) { d.u -= 1; } else if (d.u < 0) d.u = 0; } },
    update(dt, t) {
      phase = (phase + dt / 4.2) % 1; const out = p.where === 'mouth' ? smooth(phase, 0.3, 0.45) * (1 - smooth(phase, 0.9, 1)) : smooth(phase, 0.05, 0.15) * (1 - smooth(phase, 0.55, 0.7)); gust = 0.12 + 1.15 * out; swell += ((p.cold ? 1 : 0) - swell) * Math.min(1, dt * 1.6); this.flow(dt);
      shelves.forEach((g, i) => { const k = 1 + swell * [0.95, 1.05, 1.1][i]; g.scale.set(1, k, k); }); slime.visible = swell > 0.05; slime.scale.setScalar(1); slime.material.opacity = 0.8 * swell; const way = p.cold ? (p.where === 'mouth' ? BLOCK : STUCK) : p.where === 'mouth' ? UPWAY : SNIFF, near = p.where === 'mouth' ? 0.55 : 0.42; let hits = 0;
      S.forEach((d, i) => { way.getPoint(clamp(d.u, 0, 1), v); const spread = d.u < 0.15 || d.u > 0.9 ? 2.4 : 1; scent.at(i, v.x + d.o[0] * spread, v.y + d.o[1] * spread, v.z + d.o[2], smooth(d.u, 0, 0.05) * (1 - smooth(d.u, 0.94, 1))); if (Math.abs(d.u - near) < 0.09) hits++; }); scent.done(); const want = p.cold ? 0.03 : clamp(hits / 14, 0.35, 1); reach += (want - reach) * Math.min(1, dt * 1.6); patch.material.emissiveIntensity = 0.55 * reach;
      for (let i = 0; i < 60; i++) { const u = (i / 60 + t * 0.05) % 1; (p.where === 'mouth' ? UPWAY : SNIFF).getPoint(u, v); if (p.cold && v.x < H(106, 0)[0] && v.y > H(0, 1486)[1]) { air.hide(i); continue; } air.at(i, v.x + 0.09 * Math.sin(i * 5 + t), v.y + 0.08 * Math.cos(i * 7 + t * 0.8), v.z - 0.08); } air.done();
      const f = FOODS[p.food], tasteOn = p.where === 'mouth' ? 1 : 0; for (let i = 0; i < 18; i++) { const smell = i % 3 !== 0, on = smell ? reach > 0.12 : tasteOn, u = (t * 0.5 + i * 0.275) % 1; if (!on || (smell && i / 18 > reach)) { sparks.hide(i); continue; } (smell ? smellWay : tasteWay).getPointAt(u, v); sparks.at(i, v.x, v.y, v.z + 0.05); } sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; const best = f.taste.map((x, i) => [x, TASTES[i]]).filter(([x]) => x > 0.1).sort((a, b) => b[0] - a[0]).map(([, n]) => n);
      s.read('a', p.where === 'mouth' ? `Chewing: ${f.label.toLowerCase()}` : `Sniffing: ${f.label.toLowerCase()}`); s.read('b', tasteOn ? best.join(', ') : 'Nothing on the tongue yet'); s.read('c', p.cold ? 'No scent gets through' : `${fmt(reach * 100)} % of the scent reaches the patch`); s.read('d', p.cold ? (tasteOn ? f.dull : 'Nothing') : `${f.say}!`);
    },
    chart(ctx, w, h, c) {
      const X = 16, slim = w < 480, half = (w - 48) * (slim ? 0.44 : 0.36), base = h - 30, H1 = h - 62, f = FOODS[p.food], on = p.where === 'mouth' ? 1 : 0; label(ctx, 'tongue: 5 tastes', X, 16, { color: c.ink, size: 12 }); f.taste.forEach((v2, i) => { const bw = half / 5, x = X + i * bw, y = v2 * on * H1; ctx.fillStyle = c.warn; ctx.fillRect(x + 4, base - y - 1.5, bw - 8, y + 1.5); if (!slim || v2 > 0.1) label(ctx, TASTES[i], x + bw / 2, h - 12, { color: c.muted, size: 11, align: 'center' }); });
      const x0 = X + half + 28, W2 = w - x0 - 14; label(ctx, slim ? 'nose: a pattern' : 'nose: a pattern over hundreds of sensors', x0, 16, { color: c.ink, size: 12 }); pattern[p.food].forEach((q, i) => { const bw = W2 / 24, y = q * reach * H1; ctx.fillStyle = c.accent; ctx.fillRect(x0 + i * bw + 1.5, base - y - 1.5, bw - 3, y + 1.5); }); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X, base + 0.5); ctx.lineTo(X + half, base + 0.5); ctx.moveTo(x0, base + 0.5); ctx.lineTo(w - 14, base + 0.5); ctx.stroke(); label(ctx, p.cold ? 'blocked: almost nothing arrives' : 'each food has its own pattern', x0, h - 12, { color: c.muted, size: 11 });
    },
  };
}

// ---------- a skin of fat molecules, two layers thick ----------

function membrane(s, take, { w = 8, d = 2.2, y = 1.6, holes = [] }) {
  const { THREE } = s, step = 0.23, nx = Math.floor(w / step), nz = Math.floor(d / step), list = []; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = (i - (nx - 1) / 2) * step + (k % 2) * step * 0.5, z = (k - (nz - 1) / 2) * step; if (!holes.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) list.push([x, z]); }
  const heads = take(s.many('ball', list.length * 2, '#e9b45c', { r: 0.115, seg: 3 })), tails = take(s.many(new THREE.CapsuleGeometry(0.026, 0.24, 2, 6), list.length * 4, '#f3e3bf', { cast: false })), q = new THREE.Quaternion(); list.forEach(([x, z], i) => { for (const k of [0, 1]) { const sgn = k ? -1 : 1; heads.at(i * 2 + k, x, y + sgn * 0.42, z); for (const j of [0, 1]) tails.turn(i * 4 + k * 2 + j, x + (j ? 0.05 : -0.05), y + sgn * 0.19, z, 1, q.identity()); } }); heads.done(); tails.done();
  return { heads, tails };
}

// ---------- 2. sensors for scents ----------

function sensor(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(15), X = [-3.3, -1.98, -0.66, 0.66, 1.98, 3.3], COL = ['#c65b4d', '#d9983a', '#5f9e63', '#3f8f9b', '#5b74b8', '#8c62a8'], Y = 1.5;
  take(s.box(8.8, 0.16, 3, 'darkwood', { at: [0, -1.54, 0] })); membrane(s, take, { w: 8.4, d: 1.9, y: Y, holes: X.map((x) => [x, 0.25, 0.5]) }); for (const x of [-4, 4]) take(s.box(0.14, 2.7, 0.5, 'darkwood', { at: [x, -0.1, -0.5] }));
  // Six sensors: bundles of seven rods with a pocket on top, each with a pocket of its own shape.
  const pockets = [[0.2, 0.26, 0], [0.3, 0.14, 0], [0.23, 0.23, 0], [0.16, 0.16, 0.12], [0.26, 0.2, -0.1], [0.22, 0.2, 0.06]], cells = X.map((x, i) => {
    const mat = s.mat(COL[i], { rough: 0.4 }).clone(), rods = []; for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + 0.3, r = 0.27; rods.push({ limb: [[Math.cos(a) * r, -0.62, Math.sin(a) * r], [Math.cos(a + 0.35) * (r + 0.06), 0.66, Math.sin(a + 0.35) * (r + 0.06)]], r: 0.115, melt: 0.03 }); } const [pw, ph, off] = pockets[i]; const m = s.sculpt([...rods, { ball: [0, -0.1, 0], r: [0.26, 0.4, 0.26], melt: 0.06 }, { ball: [off, 0.62, 0.02], r: [pw + 0.1, ph + 0.18, 0.34], cut: true, melt: 0.05 }], COL[i], { cell: 0.055, melt: 0.04 }); m.material = mat; mat.emissive = s.tone(COL[i]); mat.emissiveIntensity = 0; take(m, x, Y, 0.25);
    const wire = [[x, Y - 0.6, 0.25], [x + 0.05, Y - 1.2, 0.3], [x * 0.96, Y - 1.9, 0.35], [x * 0.92, -0.95, 0.6]]; take(s.tube(wire, 0.045, 'nerve')); const lamp = take(s.ball(0.27, '#cfc6b4', { rough: 0.25 }), x * 0.92, -1.15, 0.72); lamp.material = lamp.material.clone(); lamp.material.emissive = s.tone(COL[i]); lamp.material.emissiveIntensity = 0; take(s.cyl(0.2, 0.2, 'iron', { at: [x * 0.92, -1.42, 0.72] })); return { x, m, mat, lamp, way: new THREE.CatmullRomCurve3(wire.map((q) => new THREE.Vector3(...q))), glow: 0, busy: null };
  });
  const N = 8, groups = Array.from({ length: N }, () => take(s.group())), Q = groups.map((g, i) => ({ g, state: 'free', t: 0, target: 0, pos: new THREE.Vector3(rand.range(-3.8, 3.8), rand.range(2.9, 4.6), rand.range(-0.4, 0.9)), vel: new THREE.Vector3(rand.gauss() * 0.5, rand.gauss() * 0.3, rand.gauss() * 0.2), spin: [rand.range(-1, 1), rand.range(-1, 1)], rest: i * 0.5 }));
  const sparks = take(s.many('ball', 24, 'hot', { r: 0.06, cast: false })), run = []; let clock = 0, was = '';
  s.anchor('pocket', () => root.visible && [X[2], Y + 0.72, 0.5]); s.anchor('lamps', () => root.visible && [X[3] * 0.92, -1.0, 0.95]);
  return {
    root, dress() { if (was === p.scent) return; was = p.scent; for (const q of Q) { q.g.clear(); const m = molecule(s, SCENT[p.scent], { size: 0.155 }); q.g.add(m); if (q.state !== 'free') { q.state = 'free'; q.rest = 0.4; } } for (const c of cells) c.busy = null; },
    start() { this.dress(); },
    update(dt, t) {
      const fit = FIT[p.scent];
      for (const q of Q) {
        if (q.state === 'free') { q.vel.x += rand.gauss() * dt * 1.4; q.vel.y += rand.gauss() * dt * 1.2 - (q.pos.y - 3.4) * dt * 0.35; q.vel.z += rand.gauss() * dt - (q.pos.z - 0.3) * dt * 0.5; q.vel.multiplyScalar(1 - dt * 0.5); q.pos.addScaledVector(q.vel, dt); if (Math.abs(q.pos.x) > 4) q.vel.x = -Math.sign(q.pos.x) * Math.abs(q.vel.x); if (q.pos.y < Y + 1.15) q.vel.y = Math.abs(q.vel.y) + 0.1; if (q.pos.y > 4.8) q.vel.y = -Math.abs(q.vel.y); q.g.rotation.x += q.spin[0] * dt; q.g.rotation.y += q.spin[1] * dt; if ((q.rest -= dt) < 0) { const c = Math.floor(rand() * 6); if (!cells[c].busy) { q.state = 'down'; q.t = 0; q.target = c; cells[c].busy = q; q.from = q.pos.clone(); } else q.rest = 0.3; } } else if (q.state === 'down') { q.t += dt * 1.25; const c = cells[q.target], good = fit[q.target] > 0.2, k = Math.min(1, q.t); q.pos.lerpVectors(q.from, new THREE.Vector3(c.x + pockets[q.target][2], Y + (good ? 0.68 : 1.12), 0.36), k * k * (3 - 2 * k)); if (q.t >= 1) { q.state = good ? 'in' : 'off'; q.t = 0; if (!good) q.vel.set(rand.gauss() * 0.7, 1.2, 0.3); } } else if (q.state === 'in') { q.t += dt; const c = cells[q.target]; c.glow = Math.max(c.glow, fit[q.target]); if (rand() < dt * 5 * fit[q.target] && run.length < 24) run.push({ c: q.target, u: 0 }); q.pos.y = Y + 0.68 + 0.02 * Math.sin(t * 9); if (q.t > 1.6 + 1.6 * fit[q.target]) { q.state = 'off'; q.vel.set(rand.gauss() * 0.5, 1.1, 0.3); } } else { cells[q.target].busy = null; q.state = 'free'; q.rest = rand.range(0.5, 2.4); }
        q.g.position.copy(q.pos);
      }
      for (const c of cells) { c.glow *= Math.exp(-dt * 0.9); const a = clamp(c.glow, 0, 1); c.mat.emissiveIntensity = 0.55 * a; c.lamp.material.emissiveIntensity = 1.1 * a; c.lamp.material.color.copy(s.tone('#cfc6b4')).lerp(s.tone(COL[cells.indexOf(c)]), a); }
      for (let i = run.length - 1; i >= 0; i--) { run[i].u += dt * 1.1; if (run[i].u > 1) run.splice(i, 1); } const v = new THREE.Vector3(); for (let i = 0; i < 24; i++) { if (!run[i]) { sparks.hide(i); continue; } cells[run[i].c].way.getPointAt(run[i].u, v); sparks.at(i, v.x, v.y, v.z + 0.03); } sparks.done();
      if ((clock += dt) < 0.15) return; clock = 0; const n = fit.filter((x) => x > 0.2).length; s.read('a', `Scent of ${NAME[p.scent]}: ${{ banana: 'isoamyl acetate', vanillin: 'vanillin', menthol: 'menthol', limonene: 'limonene' }[p.scent]}`); s.read('b', 'The tongue has no sensor for it'); s.read('c', `Fits ${n} of the 6 sensors on show`); s.read('d', `The pattern means “${NAME[p.scent]}”`);
    },
    chart(ctx, w, h, c) { const rows = Object.entries(FIT), X0 = 92, bw = (w - X0 - 20) / 6, H = (h - 30) / 4; rows.forEach(([k, f], r) => { const y = 8 + r * H; label(ctx, NAME[k], X0 - 12, y + H * 0.62, { color: k === p.scent ? c.ink : c.muted, size: 12, align: 'right' }); f.forEach((v, i) => { ctx.globalAlpha = k === p.scent ? 1 : 0.45; ctx.fillStyle = c.rule; ctx.fillRect(X0 + i * bw + 3, y + 3, bw - 6, H - 8); if (v) { ctx.fillStyle = COL[i]; ctx.fillRect(X0 + i * bw + 3, y + 3, (bw - 6) * v, H - 8); } ctx.globalAlpha = 1; }); }); label(ctx, w < 480 ? 'answers of the six sensors' : 'how strongly each of the six sensors answers to four scents', X0, h - 6, { color: c.muted, size: 11 }); },
  };
}

// ---------- 3. the tongue ----------

const OLD = { sweet: ['tip', (x, z) => z > 1.35], salty: ['front sides', (x, z) => z <= 1.35 && z > 0.35 && Math.abs(x) > 0.75], sour: ['back sides', (x, z) => z <= 0.35 && z > -1.0 && Math.abs(x) > 0.85], bitter: ['back', (x, z) => z <= -1.0], umami: ['nowhere: it was not known', () => false] };
function tongue(s) {
  const { p } = s, { root, take } = own(s), rand = s.rng(23), TONE = { sweet: '#e58ba3', sour: '#e3c33d', salty: '#6f9fc9', bitter: '#6f9a57', umami: '#a9683a' }, G = -0.55;
  take(table(s, { w: 8.4, d: 5.6, h: 0.18 }), 0, G - 0.02, 0); for (const x of [-3.7, 3.7]) for (const z of [-2.3, 2.3]) take(s.box(0.26, 0.95, 0.26, 'wood', { at: [x, G - 0.62, z] })); take(s.box(4.4, 0.12, 5.1, 'white', { r: 0.05, at: [0, G + 0.04, 0], rough: 0.3 }));
  // Half as wide at the tip as at the root, with a groove along the middle. .top(x, z) is its upper side.
  const wide = (z) => 1.42 * Math.sqrt(Math.max(0, 1 - Math.max(0, (z - 0.2) / 2.12) ** 2.6)) * (z < -1.2 ? 1 - 0.09 * (z + 1.2) ** 2 : 1), high = (z) => (0.72 - 0.1 * Math.max(0, z) ** 1.35 - 0.12 * Math.max(0, -1.2 - z)) * Math.sqrt(1 - clamp((z - 1.1) / 1.2, 0, 1) ** 2.4), top = (x, z) => { const w = Math.max(0.01, wide(z)), q = Math.min(1, Math.abs(x) / w); return G + 0.1 + high(z) * (1 - q ** 3) ** 0.55 - 0.1 * Math.exp(-((x / 0.09) ** 2)) * smooth(2.1 - z, 0, 0.8); };
  const NX = s.low ? 36 : 64, NZ = s.low ? 46 : 92, m = s.surface(NX, NZ, 2, 4.6, '#d5807a', { paint: true, rough: 0.42, side: 'double' }); take(m); const pos = m.geometry.attributes.position, col = m.geometry.attributes.color, home = []; for (let i = 0; i < pos.count; i++) { const u = pos.getX(i), z = pos.getZ(i) + 0.02, x = u * wide(z), y = top(x, z) + 0.014 * Math.sin(x * 31) * Math.sin(z * 29); home.push([x, z]); pos.setXYZ(i, x, y, z); } m.geometry.computeVertexNormals();
  const RIM = []; for (let i = 0; i <= 40; i++) { const z = -2.28 + (i / 40) * 4.58; RIM.push([wide(z), z]); } const under = new s.THREE.Shape(RIM.map(([x, z]) => new s.THREE.Vector2(x, z)).concat([...RIM].reverse().map(([x, z]) => new s.THREE.Vector2(-x, z)))), ug = new s.THREE.ExtrudeGeometry(under, { depth: 0.12, bevelEnabled: false }); ug.rotateX(Math.PI / 2); take(s.mesh(ug, '#c26d68', { at: [0, G + 0.2, 0.0] }));
  // Papillae: small mushrooms at the front and sides, eight large ringed ones at the back.
  const P = []; while (P.length < 230) { const z = rand.range(-1.15, 2.15), x = rand.range(-1, 1) * wide(z) * 0.94; if (rand() < 0.35 + 0.65 * Math.max(smooth(z, 0.8, 2), Math.abs(x) / Math.max(0.1, wide(z)))) P.push([x, z]); } const caps = take(s.many('ball', 230, '#e59a92', { r: 0.05 })); P.forEach(([x, z], i) => caps.at(i, x, top(x, z) + 0.012, z, rand.range(0.7, 1.15))); caps.done(); const BIG = Array.from({ length: 9 }, (_, i) => { const a = (i - 4) / 4; return [a * 1.0, -1.72 + Math.abs(a) * 0.52]; }); for (const [x, z] of BIG) { take(s.ball(0.115, '#e08f87', { at: [x, top(x, z) + 0.0, z] })); take(s.ring(0.165, 0.035, '#cf756f', { rot: [Math.PI / 2, 0, 0], at: [x, top(x, z) + 0.005, z] })); }
  // A drop falls on a different place each time; every place answers.
  const SPOTS = [[0.25, 1.75], [-0.98, 0.6], [0.95, -0.35], [-0.45, -1.45], [0.4, 0.2]], drop = take(s.ball(0.16, 'water', { rough: 0.05 })); drop.material = drop.material.clone(); const wet = take(s.ring(1, 0.03, 'white', { rot: [Math.PI / 2, 0, 0], cast: false })), pipe = take(s.group(s.cyl(0.05, 1.2, 'glass', { top: 0.09, opacity: 0.5 }), s.ball(0.2, 'red', { at: [0, 0.78, 0] })));
  const tags = Object.entries({ sweet: [0, 1.85], salty: [1.05, 0.9], sour: [-1.12, -0.35], bitter: [0, -1.5] }).map(([k, [x, z]]) => s.label(k, () => root.visible && p.myth && [x, top(x, z) + 0.12, z], { side: 'center' })); void tags; const say = s.label('', () => root.visible && drop.visible && landed && [spot[0], top(...spot) + 0.35, spot[1]], { side: 'top' });
  s.anchor('papilla', () => root.visible && [BIG[2][0], top(...BIG[2]) + 0.08, BIG[2][1]]); s.anchor('zone', () => root.visible && [spot[0], top(...spot) + 0.05, spot[1]]);
  const FLESH = s.tone('#d5807a'), DARK = s.tone('#bf6660'), mix = new s.THREE.Color(); let n = 0, time = 0, spot = SPOTS[0], landed = false, glow = 0, painted = '', clock = 0;
  const paint = () => { for (let i = 0; i < pos.count; i++) { const [x, z] = home[i]; mix.copy(FLESH).lerp(DARK, 0.5 * smooth(-z, 0.6, 2.2) + 0.15 * Math.abs(Math.sin(x * 23) * Math.sin(z * 19))); if (p.myth) for (const [k, [, f]] of Object.entries(OLD)) if (f(x, z)) mix.lerp(s.tone(TONE[k]), 0.72); const d = Math.hypot(x - spot[0], z - spot[1]); if (glow > 0.01) mix.lerp(s.tone(TONE[p.taste]), 0.85 * glow * (1 - smooth(d, 0.28, 0.5))); mix.toArray(col.array, i * 3); } col.needsUpdate = true; };
  return {
    root, start() { time = 0; n = 0; }, drip() { time = 0; },
    update(dt) {
      time += dt; const u = time % 2.6; if (time > 2.6) { time -= 2.6; n = (n + 1) % SPOTS.length; } spot = SPOTS[n]; const y = top(...spot), fall = clamp((u - 0.35) / 0.4, 0, 1); landed = u > 0.75; drop.material.color.copy(s.tone(TONE[p.taste])); drop.position.set(spot[0], lerp(y + 1.1, y + 0.05, fall * fall), spot[1]); drop.scale.set(landed ? 1.5 : 1, landed ? 0.42 : 1, landed ? 1.5 : 1); pipe.position.set(spot[0], y + 1.85, spot[1]); glow = landed ? 1 - smooth(u, 2.1, 2.6) : 0; wet.visible = landed; wet.position.set(spot[0], y + 0.05, spot[1]); wet.scale.setScalar(0.25 + 0.35 * smooth(u, 0.75, 1.5));
      const key = `${p.myth}|${glow.toFixed(1)}|${n}|${p.taste}`; if (key !== painted) { painted = key; paint(); } if ((clock += dt) < 0.12) return; clock = 0; const inside = OLD[p.taste][1](...spot); say.set(landed ? `${p.taste}!` : ''); say.show(landed);
      s.read('a', `A drop of something ${p.taste} on ${['the tip', 'the left edge', 'the right edge', 'the back', 'the middle'][n]}`); s.read('b', landed ? `Tastes ${p.taste} here too` : 'Waiting for the drop'); s.read('c', p.myth ? `Old map: only at ${OLD[p.taste][0]}` : 'Every region reports every taste'); s.read('d', p.myth && landed ? (inside ? 'Here the old map happens to be right' : 'The old map says this is impossible') : 'Edges and tip have more buds, the middle has few');
    },
    chart(ctx, w, h, c) { // how strongly each region answers, after threshold measurements: small differences only
      const R = { tip: [1, 0.86, 0.95, 0.8, 0.85], edges: [0.88, 1, 1, 0.84, 0.88], back: [0.8, 0.88, 0.82, 1, 1] }, k = TASTES.indexOf(p.taste), names = Object.keys(R), X0 = 70, H = (h - 26) / 3, W = w - X0 - 30; names.forEach((nm, i) => { const y = 8 + i * H; label(ctx, nm, X0 - 10, y + H * 0.58, { color: c.ink, size: 12, align: 'right' }); ctx.fillStyle = c.rule; ctx.fillRect(X0, y + 4, W, H - 12); ctx.fillStyle = c.accent; ctx.fillRect(X0, y + 4, W * R[names[i]][k], H - 12); if (p.myth) { const only = { sweet: 'tip', bitter: 'back', sour: 'edges', salty: 'edges' }[p.taste] === nm ? 1 : 0; ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.strokeRect(X0, y + 4, Math.max(2, W * only), H - 12); ctx.setLineDash([]); } }); label(ctx, p.myth ? `${p.taste}: measured (green), claimed by the old map (dashed)` : `how strongly each region answers to ${p.taste}`, X0, h - 6, { color: c.muted, size: 11 });
    },
  };
}

// ---------- 4. chilli and mint ----------

function hot(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(29), C = [0.75, 2.15, 0], R = 2.3, Y = 2.05, GX = [-0.05, 1.6];
  take(table(s, { w: 9, d: 3.6, h: 0.18 }), 0, -1.02, 0); for (const x of [-4, 4]) for (const z of [-1.4, 1.4]) take(s.box(0.24, 0.5, 0.24, 'wood', { at: [x, -1.42, z] }));
  // On the table: a chilli, mint leaves, a glass of iced water, a thermometer.
  const pep = take(s.group(s.loft([{ at: [-0.62, 0.16, 0], r: 0.13 }, { at: [-0.42, 0.18, 0], r: 0.19 }, { at: [0, 0.14, 0], r: 0.17 }, { at: [0.5, 0.05, 0], r: 0.11 }, { at: [0.86, 0.1, 0], r: 0.05 }, { at: [1.0, 0.18, 0], r: 0.012 }], '#c8261d', { steps: 8, rough: 0.18 }), s.loft([{ at: [-0.6, 0.16, 0], r: 0.14 }, { at: [-0.72, 0.18, 0], r: 0.09 }, { at: [-0.95, 0.3, 0], r: 0.045 }, { at: [-1.1, 0.42, 0], r: 0.05 }], 'leaf', { steps: 6 })), -3.35, -0.82, 0.75); pep.rotation.y = 0.3; const mint = take(s.group(), 3.55, -0.98, 0.7); for (const [a, k] of [[0.3, 1], [2.2, 0.9], [4.2, 0.95], [5.3, 0.7]]) { const l = leaf(s, { l: 0.85 * k }); l.rotation.set(-1.25, a, 0, 'YXZ'); l.position.set(Math.sin(a) * 0.12, 0.05 + 0.03 * k, Math.cos(a) * 0.12); mint.add(l); }
  const glass = take(vessel(s, { kind: 'glass', r: 0.36, h: 1.05, level: 0.72 }), -3.5, -1.02, -0.55); for (const [x, y, z, a] of [[0.05, 0.62, 0.05, 0.4], [-0.12, 0.72, -0.08, 1.1]]) glass.add(s.box(0.24, 0.22, 0.24, 'ice', { r: 0.04, opacity: 0.55, rot: [a * 0.3, a, 0.2], at: [x, y, z] })); const therm = take(thermometer(s, { h: 2.7 }), -2.35, -1.0, 0.1);
  // The window: the skin of a nerve ending in the tongue with its two gates.
  take(s.disc(R, '#f3d9cd', { at: [C[0], C[1], -1.0], rot: [0, 0, 0], rough: 0.95 })); take(s.lathe([[R - 0.02, -1.02], [R + 0.02, -1.04], [R + 0.02, 0], [R - 0.03, 0.02]], 'bone', { rot: [Math.PI / 2, 0, 0], at: C, seg: 80 })); take(s.ring(R + 0.03, 0.08, 'iron', { at: C })); take(s.cyl(0.07, 1.0, 'iron', { at: [C[0], -0.6, 0] })); take(s.cyl(0.6, 0.12, 'iron', { at: [C[0], -0.97, 0] }));
  const skinY = Y, step = 0.215, list = []; for (let i = -14; i <= 14; i++) for (let k = 0; k < 4; k++) { const x = C[0] + i * step + (k % 2) * step * 0.5, z = -0.72 + k * 0.2; if (Math.hypot(x - C[0], 0.42) < R - 0.1 && !GX.some((g) => Math.abs(x - g) < 0.52)) list.push([x, z]); } const heads = take(s.many('ball', list.length * 2, '#e9b45c', { r: 0.11 })), tails = take(s.many(new THREE.CapsuleGeometry(0.026, 0.22, 2, 6), list.length * 4, '#f7ead0', { cast: false })), q0 = new THREE.Quaternion(); list.forEach(([x, z], i) => { for (const k of [1, -1]) { heads.at(i * 2 + (k > 0 ? 0 : 1), x, skinY + k * 0.4, z); for (const j of [0, 1]) tails.turn(i * 4 + (k > 0 ? 0 : 2) + j, x + (j ? 0.05 : -0.05), skinY + k * 0.18, z, 1, q0); } }); heads.done(); tails.done();
  const half = (sgn, col) => s.sculpt([{ limb: [[sgn * 0.3, -0.66, 0], [sgn * 0.27, 0.62, 0]], r: [0.2, 0.17] }, { limb: [[sgn * 0.24, -0.6, -0.26], [sgn * 0.22, 0.56, -0.26]], r: 0.16 }, { ball: [sgn * 0.42, 0.62, -0.08], r: [0.24, 0.15, 0.26] }, { ball: [sgn * 0.46, -0.84, -0.06], r: [0.3, 0.26, 0.3] }, { limb: [[sgn * 0.22, -0.52, 0], [sgn * 0.09, -0.36, 0]], r: [0.12, 0.09] }], col, { cell: 0.05, melt: 0.09, rough: 0.4 }), gates = [['hot', '#c94f3d', GX[0]], ['cold', '#3f7fb4', GX[1]]].map(([kind, col, x]) => { const g = take(s.group(), x, skinY, -0.3), a = half(-1, col), b = half(1, col); g.add(a, b); const spice = kind === 'hot' ? s.sculpt([{ ball: [0, 0, 0], r: 0.12 }, { limb: [[0, 0, 0], [0.3, 0.06, 0]], r: 0.05 }, { limb: [[0.3, 0.06, 0], [0.62, -0.02, 0]], r: [0.05, 0.035] }], '#e98a2a', { cell: 0.03, melt: 0.05 }) : s.sculpt([{ ball: [0, 0, 0], r: 0.13 }, { ball: [0.15, 0.06, 0], r: 0.09 }, { ball: [-0.12, 0.09, 0], r: 0.07 }], '#5fae7a', { cell: 0.03, melt: 0.06 }); g.add(spice); return { kind, g, a, b, spice, x, open: 0, col }; });
  const N = 130, ions = take(s.many('ball', N, 'yellow', { r: 0.06, cast: false })), I = Array.from({ length: N }, () => ({ x: rand.range(-1, 1), y: rand(), vx: rand.gauss() * 0.3, vy: rand.gauss() * 0.3, z: rand.range(-0.5, 0.05), go: 0, t: 0 })), float = [0, 1].map((k) => { const m = take(s.many('ball', 26, k ? '#5fae7a' : '#e98a2a', { r: 0.075, cast: false })); return { m, q: Array.from({ length: 26 }, () => [rand.range(-1.6, 1.6), rand.range(0.75, 1.75), rand.range(-0.4, 0.1), rand() * 6]) }; });
  const cords = GX.map((x, i) => { const pts = [[x, skinY - 0.95, -0.3], [x + (i ? -0.2 : 0.2), skinY - 1.5, -0.2], [C[0] + (i ? 0.5 : -0.1), C[1] - R - 0.1, 0.1], [C[0] + 1.4 + i * 0.25, -0.35 + i * 0.12, 0.5], [4.5, -0.1 + i * 0.35, 0.4], [5.6, 0.4 + i * 0.4, 0.2]]; take(s.tube(pts, 0.055, i ? '#9fbfd6' : '#e6b06a')); return new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))); }), sparks = take(s.many('ball', 30, 'hot', { r: 0.075, cast: false })), v = new THREE.Vector3();
  s.label('heat gate', () => root.visible && [GX[0], skinY + 0.95, 0.1], { side: 'top', tone: 'hot' }); s.label('cold gate', () => root.visible && [GX[1], skinY + 0.95, 0.1], { side: 'top', tone: 'cold' }); s.label('to the brain', () => root.visible && [4.2, 0.45, 0.4], { side: 'top', plain: true });
  s.anchor('hotGate', () => root.visible && [GX[0] - 0.3, skinY + 0.25, 0.0]); s.anchor('coldGate', () => root.visible && [GX[1] + 0.3, skinY + 0.25, 0.0]); s.anchor('pepper', () => root.visible && [-3.3, -0.6, 0.85]); s.anchor('nerveHot', () => root.visible && [C[0] + 1.5, -0.3, 0.55]); s.anchor('brainHot', () => root.visible && [2.6, 0.02, 0.5]);
  let clock = 0, act = [0, 0];
  return {
    root,
    update(dt, t) {
      gates.forEach((g, i) => { const want = gate(g.kind, p.temp, (i ? p.mint : p.chilli) / 100); act[i] += (want - act[i]) * Math.min(1, dt * 4); const jitter = act[i] * (1 + 0.25 * Math.sin(t * 7 + i * 2)); g.open += (jitter - g.open) * Math.min(1, dt * 10); const d = 0.24 * clamp(g.open * 1.3, 0, 1); g.a.position.x = -d; g.b.position.x = d; const dose = (i ? p.mint : p.chilli) / 100; g.spice.visible = dose > 0.04; g.spice.position.set(-0.62 - d, 0.18 + 0.02 * Math.sin(t * 3), 0.2); g.spice.scale.setScalar(0.6 + 0.4 * dose); });
      I.forEach((q, i) => { const W = R - 0.25; if (q.go) { q.t += dt * 1.5; const g = gates[q.go - 1]; const y = lerp(skinY + 0.75, skinY - 1.05, q.t); ions.at(i, g.x + 0.03 * Math.sin(t * 20 + i), y, -0.12); if (q.t >= 1) { q.go = 0; q.y = -0.55 - rand() * 0.4; q.x = (g.x - C[0]) / W; q.side = -1; } return; } q.x += q.vx * dt; q.y += q.vy * dt * 0.8; if (rand() < dt * 0.8) { q.vx = rand.gauss() * 0.35; q.vy = rand.gauss() * 0.35; } const up = q.side !== -1; if (up) { q.y = clamp(q.y, 0.3, 0.92); } else { q.y = clamp(q.y, -0.92, -0.42); if (rand() < dt * 0.35) { q.side = 1; q.y = 0.9; } } const lim = Math.sqrt(Math.max(0, 1 - q.y * q.y)) * 0.96; q.x = clamp(q.x, -lim, lim); if (up) for (let k = 0; k < 2; k++) if (Math.abs(q.x * W + C[0] - gates[k].x) < 0.35 && q.y < 0.55 && rand() < dt * 9 * gates[k].open) { q.go = k + 1; q.t = 0; } ions.at(i, C[0] + q.x * W, C[1] + q.y * W, q.z); }); ions.done();
      float.forEach(({ m, q }, k) => { const n = Math.round((k ? p.mint : p.chilli) * 0.26); q.forEach(([x, y, z, f], i) => { if (i >= n) { m.hide(i); return; } m.at(i, C[0] + x + 0.1 * Math.sin(t * 0.7 + f), C[1] + y + 0.08 * Math.cos(t * 0.9 + f), z); }); m.done(); });
      for (let i = 0; i < 30; i++) { const k = i % 2, a = act[k], u = (t * 0.55 + Math.floor(i / 2) / 15) % 1; if (Math.floor(i / 2) / 15 > a * 1.25 - 0.05) { sparks.hide(i); continue; } cords[k].getPointAt(u, v); sparks.at(i, v.x, v.y, v.z + 0.04); } sparks.done(); therm.set(clamp(p.temp / 60, 0, 1));
      if ((clock += dt) < 0.12) return; clock = 0; const [H, K2] = act; s.read('a', `${p.temp} °C in the mouth${p.chilli > 4 ? ', with chilli' : ''}${p.mint > 4 ? ', with mint' : ''}`); s.read('b', `Heat gate open ${fmt(H * 100)} % of the time, cold gate ${fmt(K2 * 100)} %`); s.read('c', H > 0.1 ? 'The heat nerve fires' : K2 > 0.1 ? 'The cold nerve fires' : 'Both nerves are quiet'); s.read('d', H > 0.1 ? (p.temp > 43 ? 'Hot, and it really is' : `Burning hot, although it is only ${p.temp} °C`) : K2 > 0.1 ? (p.temp < 25 ? 'Cold, and it really is' : `Cool, although it is ${p.temp} °C`) : 'Neither hot nor cold');
    },
    chart(ctx, w, h, c) {
      const line = (k, x) => Array.from({ length: 61 }, (_, T) => [T, gate(k, T, x) * 100]), m = plot(ctx, { x: 54, y: 12, w: w - 72, h: h - 38, series: [{ data: line('hot', 0), color: c.hot, width: 1.4, dash: [4, 4] }, { data: line('cold', 0), color: c.cold, width: 1.4, dash: [4, 4] }, { data: line('hot', p.chilli / 100), color: c.hot, width: 2.6 }, { data: line('cold', p.mint / 100), color: c.cold, width: 2.6 }], xmin: 0, xmax: 60, ymin: 0, ymax: 100, c, grid: 2 }); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(m.mx(p.temp), m.my(0)); ctx.lineTo(m.mx(p.temp), m.my(100)); ctx.stroke(); ctx.setLineDash([]); for (const [k, x, col] of [['hot', p.chilli, c.hot], ['cold', p.mint, c.cold]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m.mx(p.temp), m.my(gate(k, p.temp, x / 100) * 100), 5, 0, 7); ctx.fill(); }
      label(ctx, 'open', 48, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'shut', 48, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'heat gate', w - 20, 26, { color: c.hot, size: 12, align: 'right' }); label(ctx, 'cold gate', 62, m.my(12), { color: c.cold, size: 12 }); label(ctx, 'temperature, 0 to 60 °C; dashed: without spice', w - 18, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
