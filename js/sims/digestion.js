// Three models: a meal of chain molecules travelling through a see-through gut (one chain = one gram,
// real transit times on a squeezed clock), the finger-like villi that catch single sugars, and the
// stomach wall, where acid from above meets bicarbonate from below inside a layer of mucus.
import { fmt, clamp } from '../kit.js';
import { organ } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';
import { wobble } from '../sim/shapes.js';

// The slider runs evenly along the journey; the clock does not. [slider %, hours after the meal]
const CLOCK = [[0, 0], [8, 0.02], [12, 0.03], [36, 3], [72, 7], [100, 30]];
const hours = (v) => { let i = 1; while (i < CLOCK.length - 1 && v > CLOCK[i][0]) i++; const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i]; return x + ((y - x) * (v - a)) / (b - a); };
const clockText = (v) => { const h = hours(v); return h < 0.05 ? `${Math.max(0, Math.round(h * 60))} min` : h < 1 ? `${Math.round(h * 12) * 5} min` : `${fmt(h, h < 8 ? 1 : 0)} h`; };
const FOOD = { starch: ['white', 4], protein: ['violet', 4], fat: ['yellow', 9], fibre: ['green', 0] };
const isGut = (p) => p.mode === 'gut';

export default {
  id: 'digestion',
  label: 'A see-through body with food chains moving from the mouth through the stomach and gut, being cut up',
  mood: 'body',
  shadow: 0,
  camera: { under: true },
  views: {
    home: { from: [2.2, 3.6, 13.4], at: [0, 2.75, 0], tall: true },
    mouth: { from: [3.1, 5.5, 3.3], at: [0.1, 5.1, 0.2], tall: true },
    belly: { from: [1.5, 3, 7], at: [0.15, 2.85, 0], tall: true },
    small: { from: [0.8, 1.7, 5.4], at: [0, 1.25, 0], tall: true },
    large: { from: [1.2, 1.6, 7], at: [0.1, 1.15, 0], tall: true },
    villi: { from: [4, 4.4, 9.6], at: [0, 1.4, 0] },
    finger: { from: [1.7, 3.3, 5.6], at: [0.1, 1.35, 0.5] },
    wall: { from: [3.4, 3.4, 11], at: [0, 1.55, 0] },
    gel: { from: [1.6, 1.7, 5.6], at: [0, 1.2, 0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'gut', options: [{ value: 'gut', label: 'Whole gut', view: 'home' }, { value: 'villi', label: 'Gut wall', view: 'villi' }, { value: 'wall', label: 'Stomach wall', view: 'wall' }] },
    run: { label: 'Let time run', value: true, when: isGut },
    time: { label: 'Time after the meal', min: 0, max: 100, step: 0.5, value: 4, format: clockText, when: isGut },
    fat: { label: 'Fat in the meal', min: 0, max: 30, step: 1, value: 6, unit: 'g', when: isGut },
    fibre: { label: 'Fibre in the meal', min: 0, max: 20, step: 1, value: 5, unit: 'g', when: isGut },
    villi: { label: 'Height of the villi', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'villi' },
    mucus: { label: 'Mucus layer', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'wall' },
  },
  actions: { bread: { label: 'Eat a slice of bread', primary: true }, beans: 'Eat beans', chips: 'Eat chips', reset: 'Start again' },
  readouts: { a: { gut: 'Where', villi: 'Where', wall: 'Stomach juice' }, b: { gut: 'Energy in the meal', villi: 'Surface', wall: 'At the cells' }, c: { gut: 'Passed into the blood', villi: 'Passed into the blood', wall: 'Harm' }, d: { gut: 'Now', villi: 'Now', wall: 'What it means' } },
  notes: {
    stomach: { title: 'Stomach', text: 'A stretchy bag of muscle. It mixes the food with acid and lets it out a spoonful at a time.' },
    small: { title: 'Small intestine', text: 'About as wide as a thumb and several metres long. Nearly everything useful crosses into the blood here.' },
    finger: { title: 'A villus', text: 'A living finger less than a millimetre tall. Its skin takes sugar in, and the blood inside carries it off.' },
    acid: { title: 'Stomach juice', text: 'Strong acid (red) and pepsin, an enzyme that cuts protein (violet). Everything up here is stirred.' },
    gel: { title: 'Mucus', text: 'A still jelly. Acid creeps in from above, bicarbonate (blue) from below, and they cancel out.' },
  },
  anchors: ['mouth', 'food', 'liver', 'large', 'blood', 'sugar', 'cells'],

  build(s) {
    const { p } = s;
    const scenes = { gut: wholeGut(s), villi: villi(s), wall: stomachWall(s) };
    const eat = (starch, protein, fat, fibre) => () => { s.set('mode', 'gut'); s.set('fat', fat); s.set('fibre', fibre); scenes.gut.meal(starch, protein); s.set('time', 0); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, time: (v) => scenes.gut.jump(v), fat: () => scenes.gut.fill(), fibre: () => scenes.gut.fill(), villi: () => scenes.villi.shape() },
      act: { bread: eat(18, 4, 1, 3), beans: eat(16, 8, 1, 8), chips: eat(30, 3, 14, 3), reset() { if (p.mode === 'gut') s.set('time', 0); else scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const VEIN = '#5b7ba6';
/** Living tissue under the microscope: rounded cells side by side. scale: cells per unit on each axis; a small number draws them out into fibres. */
function living(s, m, scale, depth) {
  if (s.low) return m;
  const X = s.TSL, d = X.mx_worley_noise_float(X.positionGeometry.mul(X.vec3(...scale))).toVar();
  m.material = m.material.clone(); m.material.colorNode = X.materialColor.mul(X.float(1 + depth * 0.4).sub(d.mul(depth)));
  return m;
}
/** Turns a skin into tinted glass: clear where you look straight through it, denser towards its edges. */
const clear = (m, rim, opacity) => { m.material = m.material.clone(); Object.assign(m.material, { side: 0, transparent: true, depthWrite: false, opacity }); rimmed(m.material, rim); m.castShadow = m.receiveShadow = false; return m; };
const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. the whole gut ----------

// The organs are scans of one body, so its own millimetres are used: 1 unit = 130 mm, y = 757 mm is the bottom.
const MM = 1 / 130, body = (x, y, z) => [x * MM, (y - 757) * MM - 0.45, (z - 100) * MM];
// Middle line of the small intestine of that body, 3.3 metres in steps of 15 mm: [x + 130, y − 750, z], two digits each, base 36.
const SMALL = '3490462x8s3z2n8v3o2d8p3g288c3a257x38257i3829753c2k6y3j2x6u3p3a6y3t3m753v3p7j3y417p3v4f7n3w4c7c3u4l713t4y753q5b7a3o5p7f3r637e3u627a3z5q76425f70495d6s4j5m6p495z6s43676t3t626n3z5s6d435f6f46526e4c4o6j4g4e6k4q4a6o4u4i6c4r4o674h4f664n4c6h4x48694s4b5w4n4n5r4j4u5l49585h4a5m5h485y5o436b5q3y6f5t3v655i3v5x563y5v4v3y5x4x3x5n4q465d4o4g534u4l4t534n4g4x4q424u4r3p4x4u3o554s41504t4b4t4p4n4v4n50504i5d4x4c5n4z465q5d475j5m48575q4g4z614h5d604c4z5x4h4n5s4m4a5k4l405d4o3p594u3a5c4s2w594u325g4q3g5l4r3r5t4m3n5p4o3j634o3d6d4q30694m2r6h4l2f6p4l2l6u4j306w4n3c6q4n3k6e4o3n604o39654r2v664o2h654m236a4i1r6b4g1z6d4k216p4b1v6y421m733r1o713t1l6o3r1g6a3l1l613t1w5w40255r4a2h5n4f2o5c4n2j5a4h2a5c461z573x1p4z3q1s4r3q214x3y2c4y482e4t472b4m462k4h4h2i4b4d2f4a4e2q4k4h314o4m3c4q4r374j4n3j4b4l3x4g4n3o4i4p3y4i4o4b4e4n4e494n4d484o4q4f4o514h4g554j4f514b4g4v3x4g51414e5e42475r4442654a40684e3z6441455z3o415q3d405h314555364b5f33435r383y5l3i425d3947523e4e4o3i4i4b3f4k4m3l4i4l3i4i463j4j3s3n4j3m3l4h3r3m4f3d3p4g303w4g2y444i33424e2r3w4d2d3s4b283g452239462g3d442v3d442t3g472r3b442v2x49342o43372y453l2v443j37413632462z2p442u2o47382p433i2z413s393y443g41413943422u463v2p45492s464o2r47522u48532i444r2g434g283x44273q3p2b3n402d3n3q243p3i1s3p3r1o3p3g1y3s3d2c3o3b2k3n3b2k3p302a3p2n223s2n223r2t2f3n2s2h3n2h2p3m2f2v3m2n2p3k2c2i3r272e3s2b2f3o1z2m3p1o2u3m1r2s3o1q2v3p1m393p1l3m3p1n3l3n1w3w3l1y483e1q4j37';
const small = Array.from({ length: SMALL.length / 6 }, (_, i) => [130, -750, 0].map((o, k) => parseInt(SMALL.slice(i * 6 + k * 2, i * 6 + k * 2 + 2), 36) - o));

function wholeGut(s) {
  const { p, THREE: T } = s, { root, take } = own(s);
  // The body, seen from the front (the stomach is on the person's left, so on our right).
  const clay = (list, cell) => clear(take(s.sculpt(list.map((q) => ({ ...q, ...(q.ball ? { ball: body(...q.ball) } : { limb: q.limb.map((v) => body(...v)) }), r: Array.isArray(q.r) ? q.r.map((x) => x * MM) : q.r * MM, melt: q.melt * MM })), 'skin', { cell })), 0.5, 0.07);
  const pair = (q) => [q, { ...q, ...(q.ball ? { ball: [-q.ball[0], q.ball[1], q.ball[2]], turn: q.turn?.map((x, i) => (i ? -x : x)) } : { limb: q.limb.map(([x, y, z]) => [-x, y, z]) }) }];
  clay([
    { ball: [0, 1235, 98], r: [142, 165, 100], melt: 40 }, { ball: [0, 1060, 104], r: [128, 170, 98], melt: 80 }, { ball: [0, 900, 98], r: [158, 125, 104], melt: 80 },
    { limb: [[0, 1370, 62], [0, 1470, 78]], r: [62, 54], melt: 45 }, ...pair({ limb: [[0, 1372, 55], [150, 1338, 60]], r: [52, 50], melt: 60 }), ...pair({ limb: [[172, 1322, 62], [205, 1200, 70]], r: [54, 47], melt: 30 }),
    ...pair({ ball: [68, 1265, 168], r: [72, 58, 36], melt: 50 }), ...pair({ limb: [[80, 860, 92], [86, 740, 92]], r: [84, 78], melt: 25 }), { ball: [0, 700, 92], r: [260, 46, 200], cut: true, melt: 8 },
    { ball: [0, 1560, 78], r: [79, 92, 102], melt: 20 }, { ball: [0, 1490, 122], r: [61, 82, 66], melt: 45 }, { limb: [[0, 1545, 178], [0, 1505, 203]], r: [9, 13], melt: 14 }, { ball: [0, 1428, 160], r: [27, 20, 22], melt: 34 }, { limb: [[-15, 1469, 182], [15, 1469, 182]], r: 9, melt: 12 },
    ...pair({ ball: [82, 1508, 76], r: [9, 33, 20], turn: [0.2, 0.35, 0], melt: 8 }),
  ], 0.07);
  // Skull, jaw and tongue around the mouth; the jaw chews.
  const skull = take(organ(s, 'skull', { size: 214.6 * MM, opacity: 0.14 })), tongue = take(organ(s, 'mouth', { size: 86.4 * MM, opacity: 0.4, parts: { upperTeeth: false, lowerTeeth: false, upperGum: false, lowerGum: false, palate: false } }));
  skull.position.set(...body(-0.8, 1529, 86.7)); tongue.position.set(...body(-10, 1434, 126));
  for (const k of ['upperTeeth', 'lowerTeeth']) { const m = skull.parts[k]; m.material = m.material.clone(); m.material.opacity = 0.6; }
  const HINGE = [0, (1500 - 1529) * MM, (98 - 86.7) * MM];
  const chew = (a) => { for (const m of [skull.parts.jaw, skull.parts.lowerTeeth]) { m.rotation.x = a; m.position.set(0, HINGE[1] - (HINGE[1] * Math.cos(a) - HINGE[2] * Math.sin(a)), HINGE[2] - (HINGE[1] * Math.sin(a) + HINGE[2] * Math.cos(a))); } };
  // The food pipe, stomach and gut are see-through, so that the meal can be followed.
  const gut = take(organ(s, ['esophagus', 'stomach', 'smallIntestine', 'largeIntestine'], { size: 633.1 * MM, opacity: 0.3 })); gut.position.set(...body(-4.8, 1073.9, 104.1));
  for (const m of new Set(Object.values(gut.parts))) clear(m, 0.75, m.name === 'jejunum' || m.name === 'ileum' ? 0.24 : 0.3);
  const throat = clear(take(s.loft([[0, 1462, 122, 10], [0, 1455, 104, 14], [0, 1435, 92, 13], [0, 1410, 94, 11], [0, 1388, 94, 10]].map(([x, y, z, r]) => ({ at: body(x, y, z), r: r * MM })), 'pink')), 0.5, 0.25); throat.renderOrder = 1;
  const liver = take(organ(s, 'liver', { size: 230.1 * MM, cut: 'x', at: 0.12 })), pancreas = take(organ(s, 'pancreas', { size: 144.5 * MM }));
  // The left lobe of the liver is cut off, because it covers the stomach.
  liver.position.set(...body(-10.3, 1113.5, 136.5)); pancreas.position.set(...body(8, 1041.2, 121));
  // The way of the food through these organs.
  const line = (pts) => { const curve = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...body(...q)))), N = Math.max(240, pts.length * 5); curve.arcLengthDivisions = N * 2; return Object.assign(curve.getSpacedPoints(N), { long: curve.getLength() }); };
  const path = [
    line([[0, 1464, 172], [0, 1466, 150], [0, 1465, 128], [0, 1452, 103], [0, 1430, 92]]),
    line([[0, 1430, 92], [0, 1400, 95], [0, 1328, 83], [0, 1250, 71], [2, 1185, 82], [8, 1135, 108]]),
    line([[8, 1135, 108], [30, 1130, 106], [54, 1112, 134], [60, 1086, 150], [42, 1066, 162], [10, 1062, 162], [-16, 1072, 152]]),
    line(small),
    line([[-72, 893, 126], [-88, 898, 120], [-99, 932, 113], [-100, 962, 112], [-94, 994, 114], [-90, 1023, 115], [-82, 1044, 128], [-62, 1031, 150], [-27, 1019, 170], [18, 1017, 175], [60, 1030, 150], [84, 1046, 130], [96, 1042, 124], [84, 1014, 114], [90, 969, 109], [94, 926, 107], [88, 888, 113], [72, 868, 115], [50, 856, 110], [31, 849, 95], [14, 842, 80], [6, 836, 50], [12, 818, 40], [6, 790, 36], [0, 757, 30]]),
  ];
  // Vessels collect the food behind the small intestine and lead to the liver.
  const hub = body(-3, 1012, 104), gate = body(-28, 1088, 140), twig = (...q) => take(s.loft(q.map(([x, y, z, r]) => ({ at: body(x, y, z), r: r * MM })), '#5b7ba6', { rough: 0.42 }));
  twig([-3, 1010, 104, 6], [-6, 1045, 106, 7], [-14, 1075, 124, 7.5], [-28, 1088, 138, 7]); twig([-3, 1014, 104, 5], [-2, 960, 100, 4.4], [-10, 905, 102, 3.4], [-30, 868, 112, 2.2]);
  for (const [x, y, x2, y2] of [[-2, 990, 62, 1006], [-2, 962, 68, 968], [-4, 935, 62, 925], [-8, 912, 46, 880], [-2, 975, -50, 985], [-4, 945, -54, 948], [-9, 908, -50, 905]]) twig([x, y, 101, 3], [(x + x2) / 2, (y + y2) / 2 + 5, 98, 2.6], [x2, y2, 112, 1.6]);
  s.label('liver', () => root.visible && body(-128, 1140, 130), { side: 'left', plain: true }); s.label('stomach', () => root.visible && body(100, 1112, 130), { side: 'right', plain: true });
  s.label('small intestine', () => root.visible && body(-50, 850, 150), { side: 'left', plain: true }); s.label('large intestine', () => root.visible && body(116, 950, 110), { side: 'right', plain: true });

  // Every gram is one chain of eight links. Each chain and each link gets its own fixed timing.
  const MAX = 100, LINKS = 8, rand = s.rng(12), D = 0.085;
  const beads = take(s.many('ball', MAX * LINKS, 'white', { r: 0.05, seg: 2, cast: false }));
  const J = Array.from({ length: MAX * LINKS }, () => [rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1), rand()]);
  let chains = [], at = p.time, own2 = -1, starch = 18, protein = 6, clock = 0, tail = [0, 5, 0.8], sum = 0;
  const START = [0, 8, 12, 36, 72, 100]; // slider values at which the sections begin
  const v = new T.Vector3(), w = new T.Vector3();
  function fill() {
    chains = [];
    for (const [kind, n] of [['starch', starch], ['protein', protein], ['fat', p.fat], ['fibre', p.fibre]]) for (let i = 0; i < n && chains.length < MAX; i++) chains.push({ kind, late: rand() });
    chains.sort((a, b) => a.late - b.late);
    chains.forEach((c, i) => { c.late = (i / chains.length) * 5; const col = s.tone(FOOD[c.kind][0]); for (let k = 0; k < LINKS; k++) beads.tint(i * LINKS + k, col); });
    for (let i = chains.length * LINKS; i < MAX * LINKS; i++) beads.hide(i);
  }
  fill();
  // How many links hang together at journey time q (0–100), for each kind of food.
  const piece = (kind, q) => (kind === 'starch' ? (q < 5 ? 8 : q < 20 ? 4 : q < 42 ? 2 : 1) : kind === 'protein' ? (q < 22 ? 8 : q < 41 ? 4 : q < 46 ? 2 : 1) : 8);
  function draw(t) {
    let crossed = 0; sum = 0; tail = null;
    chains.forEach((c, i) => {
      const q = clamp(at * 1.02 - c.late * (at < 36 ? 0.9 : 1.1), 0, 100), n = piece(c.kind, q);
      sum += 1;
      for (let k = 0; k < LINKS; k++) {
        const j = J[i * LINKS + k], id = i * LINKS + k, lead = J[i * LINKS + Math.floor(k / n) * n];
        const out = 45 + j[3] * 22; // moment this link crosses into the blood
        const oily = c.kind === 'fat', drop = oily && q < 41;
        if (drop && k) { beads.hide(id); continue; }
        let sec = 0; while (sec < 4 && q >= START[sec + 1]) sec++;
        const f = clamp((q - START[sec]) / (START[sec + 1] - START[sec]), 0, 1), P = path[sec], last = P.length - 1, wide = [0.1, 0.03, 0.3, 0.035, 0.1][sec];
        // Position of the piece this link belongs to, then of the link inside the piece.
        const mid = (k % n) - (n - 1) / 2, spread = sec === 2 ? 0.34 : 0.06, u = clamp(sec === 2 ? 0.42 + f * 0.2 + lead[0] * spread : f + lead[0] * spread + (drop ? 0 : (mid * D * 0.8) / P.long), 0, 1), m = Math.min(last - 1, Math.floor(u * last));
        v.copy(P[m]).lerp(P[m + 1], u * last - m); w.copy(P[m + 1]).sub(P[m]).normalize();
        const swirl = sec === 2 ? t * 0.8 + lead[2] * 3 : lead[2] * 3, r = wide * (sec === 2 ? (u < 0.15 || u > 0.8 ? 0.35 : 0.9) : 1) * Math.sqrt(Math.abs(lead[1]));
        const jaw = sec === 0 ? Math.abs(Math.sin(t * 3.5)) * 0.04 : 0;
        v.x += Math.cos(swirl) * r; v.y += Math.sin(swirl) * r * 0.8 + jaw * lead[1]; v.z += Math.sin(swirl + 1) * r * 0.8;
        const curl = k * 0.9 + lead[2] * 4;
        if (!drop) { if (sec === 2) v.addScaledVector(w, mid * D * 0.8); v.x += Math.sin(curl) * 0.03; v.z += Math.cos(curl) * 0.03; }
        let size = drop ? [1.7, 1.4, 2.4, 1.6, 1][sec] : oily ? 0.85 : 1;
        if (c.kind !== 'fibre' && q > out) {
          // Through the wall, into a vessel, up to the liver.
          const g = clamp((q - out) / 7, 0, 1);
          if (g < 0.5) v.lerp(w.set(...hub), g * 2); else v.set(...hub).lerp(w.set(...gate), g * 2 - 1);
          crossed += 1; size *= g >= 1 ? 0 : 1;
        }
        if (c.kind === 'fibre' && sec === 4 && j[3] < f * 0.55) size = 0; // eaten by gut bacteria
        if (size && q < 99.5) beads.at(id, v.x, v.y, v.z, size); else beads.hide(id);
        if (size && !tail) tail = [v.x, v.y, v.z];
      }
    });
    beads.done();
    return crossed / LINKS;
  }
  s.anchor('mouth', () => root.visible && body(16, 1466, 168)); s.anchor('stomach', () => root.visible && body(84, 1100, 178)); s.anchor('small', () => root.visible && body(52, 912, 168));
  s.anchor('large', () => root.visible && body(108, 950, 130)); s.anchor('liver', () => root.visible && body(-70, 1110, 206)); s.anchor('food', () => root.visible && (tail || body(0, 880, 150)));
  const PLACE = [[8, 'In the mouth'], [12, 'Going down the gullet'], [38, 'In the stomach'], [75, 'In the small intestine'], [101, 'In the large intestine']];
  return {
    root, fill,
    meal(a, b) { starch = a; protein = b; fill(); },
    jump(q) { if (Math.abs(q - own2) > 1e-6) at = q; },
    update(dt, t) {
      if (p.run) { at += dt * 2.6; if (at > 104) at = 0; own2 = Math.round(clamp(at, 0, 100) * 2) / 2; if (own2 !== p.time) s.set('time', own2); }
      const blood = draw(t);
      chew(at < 9 ? 0.05 + 0.05 * Math.sin(t * 7) : 0.01);
      if ((clock += dt) < 0.12) return; clock = 0;
      const kcal = starch * 4 + protein * 4 + p.fat * 9;
      s.read('a', PLACE.find(([q]) => at < q)?.[1] || 'Gone'); s.read('b', `${fmt(kcal)} kcal`); s.read('c', `${fmt(blood)} of ${sum} g`); s.read('d', `${clockText(clamp(at, 0, 100))} after the meal`);
    },
  };
}

// ---------- 2. villi ----------

function villi(s) {
  const { p, THREE: T } = s, { root, take } = own(s);
  const W = 6.4, D = 3.4, R = 0.3, FULL = 2, rand = s.rng(4);
  const spots = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) spots.push([-2.75 + i * 0.9 + (j % 2) * 0.2, -1.25 + j * 0.84]);
  // The wall in layers: lining with small pits between the villi, a pale layer with vessels, two layers of muscle.
  const LINING = '#e08f80', F = D / 2, edge = [[-W / 2, -0.42], [-W / 2, 0]];
  for (const [x] of spots.filter((q) => q[1] > 0.9)) for (const k of [-0.47, 0.44]) edge.push([x + k - 0.055, 0], [x + k - 0.05, -0.24], [x + k - 0.025, -0.3], [x + k + 0.025, -0.3], [x + k + 0.05, -0.24], [x + k + 0.055, 0]);
  edge.push([W / 2, 0], [W / 2, -0.42]);
  take(living(s, s.extrude(edge, 0.3, LINING, { cast: false, rough: 0.5 }), [13, 13, 13], 0.3)).position.z = F - 0.15;
  take(living(s, s.box(W, 0.42, D - 0.3, LINING, { at: [0, -0.21, -0.15], r: 0.01, cast: false, rough: 0.5 }), [13, 13, 13], 0.3));
  take(living(s, s.box(W, 0.3, D, '#ecc6a6', { at: [0, -0.57, 0], r: 0.02, cast: false }), [5, 14, 14], 0.16));
  take(living(s, s.box(W, 0.22, D, 'muscle', { at: [0, -0.83, 0], r: 0.02, cast: false }), [16, 16, 1.5], 0.3));
  take(living(s, s.box(W, 0.18, D, 'muscle', { at: [0, -1.03, 0], r: 0.02, cast: false }), [1.5, 22, 22], 0.34));
  take(s.cyl(0.075, W + 0.04, 'blood', { at: [0, -0.54, F - 0.03], rot: [0, 0, Math.PI / 2] })); take(s.cyl(0.095, W + 0.04, VEIN, { at: [0, -0.57, F - 0.32], rot: [0, 0, Math.PI / 2] }));
  // One living finger, a unit tall: four shapes, each a little bent.
  const finger = (n) => s.loft([...Array.from({ length: 17 }, (_, i) => [i / 20, 0.97 + 0.27 * Math.exp(-i * 0.9) + 0.02 * Math.sin(i * 0.8 + n)]), ...Array.from({ length: 14 }, (_, i) => [0.8 + 0.2 * Math.sin((i / 13) * 1.56), 0.97 * Math.cos((i / 13) * 1.56)]).slice(1)].map(([y, k], i) => ({ at: [Math.sin(y * 2.6 + n * 1.7) * 0.05 * y, y, Math.cos(y * 2.2 + n * 2.3) * 0.04 * y], r: [R * k * (1 + 0.04 * Math.sin(y * 9 + n)), R * k * (1 + 0.04 * Math.cos(y * 8 + n * 2))] })), LINING, { side: undefined, cast: false, seg: 36, steps: 1, rough: 0.45 });
  const shapes = [0, 1, 2, 3].map((n) => living(s, finger(n), [15, 30, 15], 0.42)), glass = [0, 1, 2, 3].map((n) => clear(finger(n), 0.75, 0.24));
  // Artery up, vein down, fine vessels between them, and a pale lymph vessel in the middle.
  const V = (pts, r, name) => s.tube(pts, r, name, { cast: false, seg: 26 }), loops = [];
  const vessels = [V([[-0.13, 0, 0.05], [-0.16, 0.4, 0.05], [-0.12, 0.8, 0.05], [-0.02, 0.9, 0.06]], 0.034, 'blood'), V([[0.13, 0, 0.05], [0.16, 0.4, 0.05], [0.12, 0.8, 0.05], [-0.02, 0.9, 0.06]], 0.038, VEIN), V([[0, 0, -0.03], [0.02, 0.4, -0.03], [0, 0.78, -0.02]], 0.045, 'fat')];
  for (let k = 0; k < 6; k++) { const y = 0.12 + k * 0.125; vessels.push(V([[-0.15, y, 0.05], [-0.1, y + 0.05, 0.17], [0.03, y + 0.02, 0.2], [0.12, y + 0.06, 0.15], [0.15, y + 0.03, 0.05]], 0.013, k % 2 ? 'muscle' : 'blood')); }
  const fingers = spots.map(([x, z], i) => {
    const near = z > 0.9, g = s.group(), body = (near ? glass : shapes)[i % 4].clone();
    if (near) g.add(...vessels.map((m) => m.clone())); else body.rotation.y = i * 1.3;
    g.add(body); g.position.set(x, 0, z); take(g); loops.push(g);
    return g;
  });
  // The far side of the tube curves up behind, with villi of its own.
  const BR = 2.5, arc = (a, k) => [-F - Math.sin(a) * (BR + k), BR - Math.cos(a) * (BR + k)], A1 = 1.95, ribs = Array.from({ length: 25 }, (_, i) => (i / 24) * A1);
  const shell = (k0, k1, name, how) => { const m = take(living(s, s.extrude([...ribs.map((a) => arc(a, k0)), ...ribs.map((a) => arc(a, k1)).reverse()], W, name, { cast: false, rough: 0.5 }), how, 0.3)); m.rotation.y = -Math.PI / 2; return m; };
  // extrude pushes along z; turned by −90° its outline x runs along the scene's z
  shell(0, 0.42, LINING, [13, 13, 13]); shell(0.42, 0.72, '#ecc6a6', [14, 14, 5]); shell(0.72, 1.12, 'muscle', [16, 16, 1.5]);
  const BACK = 45, far = take(s.many(finger(1).geometry, BACK, LINING, { cast: false, rough: 0.45 })), lean = new T.Quaternion(), AX = new T.Vector3(1, 0, 0);
  const N = 300, sugar = take(s.many('ball', N, 'white', { r: 0.07, cast: false })), Q = [];
  const gold = s.tone('yellow'), pale = s.tone('white');
  let h = FULL, caught = 0, rate = 0, clock = 0, last = [0, 1, 1];
  const fresh = (q, high) => { q.x = rand.range(-W / 2, W / 2); q.z = rand.range(-D / 2, D / 2); q.y = high ? rand.range(3, 3.6) : rand.range(h + 0.2, 3.6); q.in = -1; return q; };
  function start() { for (let i = 0; i < N; i++) { Q[i] = fresh(Q[i] || {}, false); sugar.tint(i, pale); } caught = rate = 0; shape(); }
  function shape() { h = 0.02 + (FULL * p.villi) / 100; fingers.forEach((g, i) => { g.scale.y = h * (0.92 + 0.16 * ((i * 7) % 5) / 5); g.visible = p.villi > 1; });
    for (let i = 0; i < BACK; i++) { const a = 0.24 + Math.floor(i / 9) * 0.36, [z, y] = arc(a, 0); lean.setFromAxisAngle(AX, a); far.turn(i, -2.85 + (i % 9) * 0.7 + (Math.floor(i / 9) % 2) * 0.1, y, z, p.villi > 1 ? [0.95, h * 0.62 * (0.9 + 0.2 * ((i * 5) % 7) / 7), 0.95] : 0, lean); }
    far.done(); }
  s.anchor('finger', () => root.visible && [spots[15][0], h * 0.75, spots[15][1] + 0.3]); s.anchor('blood', () => root.visible && [spots[15][0], Math.min(h * 0.4, 0.8), spots[15][1] + 0.1]); s.anchor('sugar', () => root.visible && last);
  return {
    root, start, shape,
    update(dt, t) {
      let seen = null, got = 0;
      for (let i = 0; i < N; i++) {
        const q = Q[i];
        if (q.in >= 0) {
          // Carried down inside the villus and away with the blood.
          const f = fingers[q.in].position;
          if (q.y > -0.1) { q.x += (f.x + 0.13 - q.x) * dt * 6; q.z += (f.z + 0.05 - q.z) * dt * 6; q.y -= dt * 1.3; } else { q.z = f.z; q.x += dt * 4; if (q.x > W / 2) { fresh(q, true); sugar.tint(i, pale); } }
        } else {
          const k = Math.sqrt(dt) * 0.85; // a random walk, as in still water, and slow stirring
          q.x += rand.gauss() * k + Math.sin(t * 0.7 + q.y * 2) * dt * 0.4; q.z += rand.gauss() * k; q.y += rand.gauss() * k - dt * 0.05;
          if (Math.abs(q.x) > W / 2) q.x = Math.sign(q.x) * W - q.x; if (Math.abs(q.z) > D / 2) q.z = Math.sign(q.z) * D - q.z; if (q.y > 3.6) q.y = 7.2 - q.y;
          for (let j = 0; j < spots.length; j++) {
            const dx = q.x - spots[j][0], dz = q.z - spots[j][1];
            if (dx * dx + dz * dz < R * R && q.y < fingers[j].scale.y) { q.in = j; got += 1; sugar.tint(i, gold); break; }
          }
          if (q.in < 0 && q.y < 0.05) { let best = 0, near = 99; spots.forEach(([x, z], j) => { const d2 = (q.x - x) ** 2 + (q.z - z) ** 2; if (d2 < near) { near = d2; best = j; } }); q.in = best; got += 1; sugar.tint(i, gold); }
        }
        if (!seen && q.in < 0 && q.z > 0.6 && Math.abs(q.x) < 1.5 && q.y < 3) seen = [q.x, q.y, q.z];
        sugar.at(i, q.x, q.y, q.z);
      }
      sugar.done(); if (seen) last = seen; caught += got; if (dt > 0) rate += (got / dt - rate) * Math.min(1, dt * 0.6);
      if ((clock += dt) < 0.2) return; clock = 0;
      const area = 1 + (spots.length * 2 * Math.PI * R * (p.villi > 1 ? h : 0)) / (W * D);
      s.read('a', 'Wall of the small intestine'); s.read('b', `${fmt(area, 1)} × a flat wall`); s.read('c', `${caught} sugar molecules`); s.read('d', `${fmt(rate)} per second`);
    },
  };
}

// ---------- 3. the stomach's own wall ----------

function stomachWall(s) {
  const { p } = s, { root, take } = own(s);
  const W = 6, D = 3, THICK = 1.7, TOP = 3.7, rand = s.rng(21);
  // Below the cells: a pale layer with fine vessels, then muscle.
  take(living(s, s.box(W, 0.36, D, '#ecc6a6', { at: [0, -0.77, 0], r: 0.02 }), [5, 14, 14], 0.16)); take(living(s, s.box(W, 0.34, D, 'muscle', { at: [0, -1.12, 0], r: 0.03 }), [1.5, 20, 20], 0.34));
  for (const [y, z, r, n] of [[-0.78, D / 2 - 0.02, 0.06, 'blood'], [-0.8, D / 2 - 0.3, 0.075, VEIN]]) take(s.cyl(r, W + 0.05, n, { at: [0, y, z], rot: [0, 0, Math.PI / 2] }));
  const cellCount = 40, block = s.box(0.735, 0.6, 0.59, 'pink', { r: 0.1 }).geometry, lid = s.box(0.62, 0.2, 0.5, 'pink', { r: 0.095 }).geometry;
  // Each cell holds its nucleus at the bottom and a store of ready mucus under its top.
  const cells = take(s.many(block, cellCount, 'pink', { cast: false, rough: 0.5 })), store = take(s.many(lid, cellCount, 'white', { cast: false, rough: 0.35 })), core = take(s.many('ball', cellCount, 'violet', { r: 0.11, cast: false }));
  const spots = Array.from({ length: cellCount }, (_, i) => [-W / 2 + 0.375 + (i % 8) * 0.75, -D / 2 + 0.3 + Math.floor(i / 8) * 0.6]);
  const hurt = new Float32Array(cellCount);
  const slab = new s.THREE.BoxGeometry(W, 1, D, 48, 1, 24), top = slab.attributes.position; // a soft, uneven top
  for (let i = 0; i < top.count; i++) if (top.getY(i) > 0) top.setY(i, 0.5 + 0.035 * wobble(top.getX(i) * 1.6, 0, top.getZ(i) * 1.8));
  slab.computeVertexNormals(); const gel = take(s.mesh(slab, 'ice', { opacity: 0.34, cast: false, receive: false })); gel.renderOrder = 2;
  const N = 150, acid = take(s.many('ball', N, 'hot', { r: 0.06, cast: false })), base = take(s.many('ball', N, 'cold', { r: 0.06, cast: false }));
  const A = [], B = [], sparks = [], flash = take(s.many('ball', 40, 'white', { r: 0.1, cast: false, opacity: 0.8 }));
  // Pepsin: a lumpy protein folded around a deep cleft, where the cutting happens.
  const hook = s.sculpt(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 4.4; return { ball: [Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.025 * Math.sin(i * 2.3)], r: 0.068 + 0.016 * Math.sin(i * 1.9 + 1) }; }), 'violet', { cell: 0.018, melt: 0.035 });
  const pepsin = take(s.many(hook.geometry, 14, 'violet', { cast: false, rough: 0.5 }));
  const E = Array.from({ length: 14 }, () => ({ x: rand.range(-W / 2, W / 2), z: rand.range(-D / 2, D / 2), y: rand.range(2, TOP), a: rand() * 6 })), quat = new s.THREE.Quaternion(), eul = new s.THREE.Euler();
  let thick = THICK, ph = 7, clock = 0, spare = 0;
  const pink = s.tone('#e08f80'), pale = s.tone('#f3cfc4'), dead = s.tone('brown'), mix = new s.THREE.Color();
  const put = (q, y) => { q.x = rand.range(-W / 2, W / 2); q.z = rand.range(-D / 2, D / 2); q.y = y; q.on = true; return q; };
  function start() {
    thick = 0.02 + (THICK * p.mucus) / 100; hurt.fill(0); ph = 7;
    for (let i = 0; i < N; i++) { A[i] = put(A[i] || {}, rand.range(thick, TOP)); B[i] = put(B[i] || {}, rand.range(0, thick * 0.55)); B[i].on = i < 90; }
  }
  start();
  const step = (q, k) => { q.x += rand.gauss() * k; q.y += rand.gauss() * k; q.z += rand.gauss() * k; if (Math.abs(q.x) > W / 2) q.x = Math.sign(q.x) * W - q.x; if (Math.abs(q.z) > D / 2) q.z = Math.sign(q.z) * D - q.z; };
  s.anchor('gel', () => root.visible && [-1.5, Math.max(0.1, thick * 0.6), D / 2]); s.anchor('cells', () => root.visible && [0.4, -0.05, D / 2]); s.anchor('acid', () => root.visible && [0.7, 2.6, 1]);
  s.label('stomach acid', () => root.visible && [-W / 2, 2.8, D / 2], { side: 'left', tone: 'hot', plain: true }); s.label('mucus', () => root.visible && p.mucus > 12 && [-W / 2, thick * 0.55, D / 2], { side: 'left', plain: true }); s.label('cells', () => root.visible && [-W / 2, -0.2, D / 2], { side: 'left', plain: true });
  return {
    root, start,
    update(dt, t) {
      thick += (0.02 + (THICK * p.mucus) / 100 - thick) * Math.min(1, dt * 2);
      gel.scale.y = thick; gel.position.y = 0.05 + thick / 2; gel.visible = thick > 0.06;
      const slow = Math.sqrt(dt) * 0.3, fast = Math.sqrt(dt) * 1.7; // still gel against stirred juice
      spare += dt * 34; let hits = 0;
      for (let i = 0; i < N; i++) {
        const a = A[i], b = B[i];
        step(a, a.y < thick ? slow : fast);
        if (a.y > TOP) a.y = 2 * TOP - a.y;
        if (a.y < 0.08) { hits += 1; let best = 0, near = 9; spots.forEach(([x, z], j) => { const d = (x - a.x) ** 2 + (z - a.z) ** 2; if (d < near) { near = d; best = j; } }); hurt[best] = Math.min(1, hurt[best] + 0.16); put(a, rand.range(2.6, TOP)); }
        if (!b.on && spare > 1) { spare -= 1; put(b, 0.05); }
        if (b.on) { step(b, b.y < thick ? slow : fast); if (b.y < 0.03) b.y = 0.06 - b.y; if (b.y > thick + 0.5) b.on = false; } // swept away by the stirring
      }
      spare = Math.min(spare, 3);
      // Acid and bicarbonate that meet cancel out: water and carbon dioxide are left.
      for (const a of A) { if (a.y > thick + 0.4) continue; for (const b of B) { if (!b.on) continue; const dx = a.x - b.x; if (dx > 0.24 || dx < -0.24) continue; const dy = a.y - b.y, dz = a.z - b.z; if (dx * dx + dy * dy + dz * dz < 0.058) { if (sparks.length < 40) sparks.push([(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 1]); b.on = false; put(a, rand.range(2.6, TOP)); break; } } }
      A.forEach((q, i) => acid.at(i, q.x, q.y + 0.03, q.z)); B.forEach((q, i) => (q.on ? base.at(i, q.x, q.y + 0.03, q.z) : base.hide(i))); acid.done(); base.done();
      for (let i = 0; i < 40; i++) { const f = sparks[i]; if (f) { f[3] -= dt * 2; flash.at(i, f[0], f[1], f[2], Math.max(0, f[3])); } else flash.hide(i); } while (sparks.length && sparks[0][3] <= 0) sparks.shift(); flash.done();
      E.forEach((q, i) => { step(q, fast * 0.4); q.y = clamp(q.y, thick + 0.2, TOP); q.a += dt; quat.setFromEuler(eul.set(q.a, i, q.a * 0.6)); pepsin.turn(i, q.x, q.y, q.z, 1, quat); }); pepsin.done();
      let bad = 0;
      spots.forEach(([x, z], j) => { hurt[j] = Math.max(0, hurt[j] - dt * 0.055); if (hurt[j] > 0.5) bad += 1; const k = 1 - 0.32 * hurt[j]; cells.at(j, x, -0.3 - 0.1 * hurt[j], z, k); cells.tint(j, mix.lerpColors(pink, dead, hurt[j])); core.at(j, x, -0.44 - 0.06 * hurt[j], z + 0.23 * k, k); store.at(j, x, -0.115 - 0.2 * hurt[j], z + 0.06 * k, k * (1 - 0.5 * hurt[j])); store.tint(j, mix.lerpColors(pale, dead, hurt[j])); });
      cells.done(); core.done(); store.done();
      ph += (clamp(7 - 0.6 * (dt > 0 ? hits / dt : 0), -4, 7) - ph) * Math.min(1, dt * 0.7);
      if ((clock += dt) < 0.25) return; clock = 0;
      s.read('a', 'About pH 2'); s.read('b', `About pH ${fmt(clamp(ph, 2, 7), 0)}`); s.read('c', `${bad} of ${cellCount} cells damaged`); s.read('d', ph < 4.5 ? 'Acid is burning the cells' : bad > 2 ? 'New cells are healing the wall' : 'The wall is safe');
    },
  };
}
