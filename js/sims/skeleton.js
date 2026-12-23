// Bones in four scenes: a break that mends over a year, the fine struts inside the hip that grow where the load
// runs (a real truss, solved and thickened step by step), a bending test of tubes and rods, and a knuckle that cracks.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { organ, hand, table, weight as ironWeight } from '../sim/props.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const HALVES = (names) => names.flatMap((k) => [`${k}Left`, `${k}Right`]);
const ALL = ['skull', 'jaw', 'spine', 'discs', 'ribs', 'ribCartilage', 'sternum', 'pelvis', ...HALVES(['clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'hand', 'femur', 'patella', 'tibia', 'fibula', 'foot'])];
// The real outline of the top of a left thigh bone, sliced lengthways (millimetres; from the same scan as the skeleton).
const HIP = [[67.4, -149.4], [68.6, -142.5], [69.9, -135.6], [70.8, -128.6], [71.5, -121.7], [72.2, -114.7], [72.9, -107.7], [73.6, -100.7], [74.4, -93.8], [75.2, -86.8], [77.4, -80.2], [80.6, -74], [83.6, -67.7], [85.3, -61], [86.7, -54.1], [87.1, -47.1], [86.6, -40.2], [84.9, -33.4], [81.1, -28.7], [75.1, -29.6], [69.3, -31.2], [63.6, -28.1], [57.7, -24.4], [53.6, -19.1], [50.7, -12.7], [47.1, -6.8], [41.7, -3.1], [34.9, -1.4], [28.2, -0.7], [22, -4], [16.2, -7.9], [12.9, -13.6], [9.8, -19.9], [10.2, -26.5], [14.3, -32.2], [18.3, -38], [24, -41.6], [29.1, -45.6], [33.9, -50.5], [39.1, -55.2], [40.8, -62], [42.3, -68.8], [43.8, -75.7], [44.6, -82.6], [44.1, -89.6], [43.6, -96.6], [43, -103.6], [42.5, -110.6], [42, -117.6], [41.5, -124.6], [41, -131.6], [40.9, -138.6], [41, -145.6], [41, -149.4]];

// ---------- the healing of a break ----------

const OUT = 0.85, IN = 0.42; // radii of the shaft in scene units (1 unit = 1.6 cm)
/** State of the break after `w` weeks; still: held by a cast. */
function healing(w, still) {
  const v = still ? w : Math.min(w, 5) + Math.max(0, w - 5) * 0.012, clot = smooth(v, 0, 0.6) * (1 - smooth(v, 1.2, 3.4)), bulge = 0.62 * smooth(v, 0.8, 4.2) * (1 - 0.88 * smooth(v, 16, 60)), hard = smooth(v, 4, 20), neat = smooth(v, 16, 58), stuff = 0.003 * smooth(v, 0.8, 3) + 0.17 * hard * (1 + 5 * neat);
  const R = OUT + bulge, hole = IN * neat, sound = (OUT ** 4 - IN ** 4) / OUT, strength = clamp((stuff * (R ** 4 - hole ** 4)) / R / sound, 0, 1);
  return { clot, bulge, hard, neat, strength, stage: v < 1.2 ? 'Blood clot' : v < 4 ? 'Soft bridge of cartilage' : v < 20 ? 'Hard bridge of new bone' : 'Shaped back to a tube' };
}

export default {
  id: 'skeleton',
  label: 'A broken shin bone, cut open: a lump of new tissue bridges the gap, hardens and is shaped back into a tube',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [2.4, 4.1, 13.6], at: [-0.35, 2.55, 0], tall: true },
    gap: { from: [2.6, 3.3, 6.4], at: [1.25, 2.7, 0], tall: true },
    inside: { from: [1.6, 3.8, 13.4], at: [0.1, 2.6, 0], tall: true },
    struts: { from: [2.2, 4.6, 6.6], at: [1.35, 3.95, 0] },
    bend: { from: [6.4, 5.6, 9.4], at: [0.1, 1.5, 0] },
    crack: { from: [1.2, 3.4, 11.6], at: [0.1, 2.2, 0] },
    joint: { from: [1.6, 2.9, 6.2], at: [1.15, 2.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'heal', options: [{ value: 'heal', label: 'A broken bone', view: 'home' }, { value: 'inside', label: 'Inside the hip', view: 'inside' }, { value: 'bend', label: 'Tube or rod', view: 'bend' }, { value: 'crack', label: 'Knuckle', view: 'crack' }] },
    week: { label: 'Weeks after the break', min: 0, max: 60, step: 0.1, value: 5, digits: 0, when: (p) => p.mode === 'heal' },
    still: { label: 'Held still by a cast', value: true, when: (p) => p.mode === 'heal' },
    load: { label: 'Load on the hip', min: 0, max: 5, step: 0.1, value: 2.5, digits: 1, unit: '× body weight', when: (p) => p.mode === 'inside' },
    lean: { label: 'Direction of the load', min: -30, max: 50, step: 1, value: 14, unit: '°', when: (p) => p.mode === 'inside' },
    signs: { label: 'Show push and pull', value: false, when: (p) => p.mode === 'inside' },
    force: { label: 'Weight in the middle', min: 0, max: 400, step: 5, value: 60, unit: 'kg', when: (p) => p.mode === 'bend' },
    hole: { label: 'Size of the hollow', min: 0, max: 85, step: 1, value: 50, unit: '% of the width', when: (p) => p.mode === 'bend' },
    pull: { label: 'Pull on the finger', min: 0, max: 150, step: 1, value: 20, unit: 'N', when: (p) => p.mode === 'crack' },
  },
  actions: { heal: 'Watch it heal', crack: { label: 'Crack the knuckle', primary: true }, wait: 'Wait 20 minutes', reset: 'Reset' },
  readouts: { a: 'Now', b: 'Measured', c: { heal: 'Strength', inside: 'Bone here', bend: 'Limits', crack: 'Pull' }, d: 'What it means' },
  notes: {
    callus: { title: 'Callus', text: 'A lump of new tissue that bridges the gap. It starts soft like gristle and hardens as lime salts are built in.' },
    marrow: { title: 'Marrow', text: 'Long bones are tubes. In their hollow lies soft marrow; in some bones it makes blood cells.' },
    strut: { title: 'Spongy bone', text: 'A web of struts a fifth of a millimetre thick. Each strut thickens when it is loaded and fades when it is not.' },
    head: { title: 'Head of the thigh bone', text: 'This ball sits in the hip. In walking, two to three times your weight presses on it.' },
    tubeBeam: { title: 'Bone as a tube', text: 'When it bends, only the top and bottom edges are strained. Material in the middle does little.' },
    fluid: { title: 'Joint fluid', text: 'A few drops of slippery liquid between two caps of cartilage. Gas is dissolved in it.' },
    knuckle: { title: 'This joint', text: 'The knuckle between hand and finger. The model shows it cut open and enlarged ten times.' },
  },
  anchors: ['clot', 'builder', 'eater', 'steelRod', 'solidRod', 'bubble', 'cartilage', 'shell', 'shin'],
  chart: { height: 140, label: 'Strength of the bone over the weeks, bending of the beams, or gap against pull in the joint' },

  build(s) {
    const { p } = s, scenes = { heal: heal(s), inside: inside(s), bend: bend(s), crack: crack(s) };
    s.ground(-0.02);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, hole() { scenes.bend.shape(); } },
      act: {
        heal() { s.set('mode', 'heal'); scenes.heal.play(); }, crack() { s.set('mode', 'crack'); scenes.crack.snap(); }, wait() { s.set('mode', 'crack'); scenes.crack.wait(); },
        reset() { for (const [k, v] of Object.entries({ week: 5, still: true, load: 2.5, lean: 14, signs: false, force: 60, hole: 50, pull: 20 })) s.set(k, v); scenes[p.mode].start?.(true); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/**
 * A wall of bone turned round y with a window cut into it: .lay(outer(y, a), inner(y, a), low(a), high(a)) shapes it anew.
 * a runs round the axis from the left edge of the window to its right edge.
 */
function sleeve(s, name, { from = 0.62, arc = 4.75, na = 56, ny = 22, ...look } = {}) {
  const { THREE } = s, A = s.low ? 26 : na, Y = s.low ? 12 : ny, ring = Y * 2 + 2, pos = new Float32Array((A + 1) * ring * 3 + ring * 2 * 3), idx = [];
  for (let i = 0; i < A; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + ((j + 1) % ring), c = a + ring, d = b + ring; idx.push(a, c, b, b, c, d); }
  const base = (A + 1) * ring; for (const [e, turn] of [[0, 1], [1, 0]]) for (let j = 0; j < Y; j++) { const o = base + e * ring, a = o + j, b = o + j + 1, c = o + ring - 1 - j, d = o + ring - 2 - j; if (turn) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = s.mesh(g, name, { side: 'double', rough: 0.6, ...look }); m.frustumCulled = false;
  m.lay = (outer, inner, low, high) => {
    for (let i = 0; i <= A; i++) { const a = from + (i / A) * arc, sa = Math.sin(a), ca = Math.cos(a), y0 = low(a), y1 = high(a); for (let j = 0; j < ring; j++) { const out = j <= Y, k = out ? j / Y : (ring - 1 - j) / Y, y = lerp(y0, y1, k), r = out ? outer(y, a) : inner(y, a), q = (i * ring + j) * 3; pos[q] = sa * r; pos[q + 1] = y; pos[q + 2] = ca * r; if (i === 0 || i === A) { const w = (base + (i ? ring : 0) + j) * 3; pos[w] = pos[q]; pos[w + 1] = y; pos[w + 2] = pos[q + 2]; } } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); return m;
  };
  return m;
}

// ---------- 1. a break that mends ----------

function heal(s) {
  const { p } = s, { root, take } = own(s), rand = s.rng(14), X = 1.35, MID = 2.7, TOP = 5.35, BOT = 0.28;
  // Where it is: the shin of a real skeleton. How it is held: a stand with two clamps.
  const all = take(organ(s, 'skeleton', { size: 5.5, parts: { tibiaLeft: 'red' } }), -3.05, 2.77, 0); void all; const shin = [-2.67, 1.42, 0.05];
  take(s.cyl(0.95, 0.14, 'darkwood', { at: [X, 0.07, 0] })); take(s.cyl(0.62, 0.16, 'steel', { at: [X, 0.2, 0] })); take(s.cyl(1.35, 0.1, 'darkwood', { at: [-3.05, 0.03, 0] }));
  const jag = (a) => 0.16 * Math.sin(a) + 0.055 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 11 + 2) + 0.02 * Math.sin(a * 23), GAP = 0.13;
  const upper = take(s.group(), X, 0, 0), lower = take(s.group(), X, 0, 0), swell = (y) => 0.16 * smooth(Math.abs(y - MID), 1.5, 2.7), bore = (y) => IN * (1 - 0.3 * smooth(Math.abs(y - MID), 1.6, 2.7));
  const hi = sleeve(s, 'bone', { tex: 'bone', texSize: 1.2 }).lay((y) => OUT + swell(y), bore, (a) => MID + GAP + jag(a), () => TOP), lo = sleeve(s, 'bone', { tex: 'bone', texSize: 1.2 }).lay((y) => OUT + swell(y), bore, () => BOT, (a) => MID - GAP + jag(a)); upper.add(hi); lower.add(lo);
  for (const [g, y, h] of [[upper, 4.12, 2.4], [lower, 1.4, 2.2]]) g.add(s.cyl(0.4, h, '#d9925e', { at: [0, y, 0], rough: 0.7 }));
  const callus = take(sleeve(s, '#c9d8d6', { ny: 30, rough: 0.5 }), X, 0, 0); callus.material = callus.material.clone(); const plug = take(s.cyl(IN + 0.004, 0.66, '#c9d8d6', { at: [X, MID, 0] })); plug.material = plug.material.clone();
  const clot = take(s.sculpt([{ ball: [0, 0, 0], r: [1.0, 0.42, 0.95] }, { ball: [0.45, 0.2, 0.5], r: 0.34 }, { ball: [-0.5, -0.18, 0.45], r: 0.36 }, { ball: [0.2, -0.22, 0.72], r: 0.28 }, { ball: [-0.3, 0.24, 0.62], r: 0.27 }], '#7d1f1f', { cell: 0.07, melt: 0.2, rough: 0.25 }), X, MID, 0);
  const cast = take(s.cyl(1.72, 3.5, 'white', { open: true, arc: 4.4, rot: [0, 0.8, 0], side: 'double', opacity: 0.42, at: [X, MID, 0], cast: false, rough: 0.95 })), rims = [-1.75, 1.75].map((y) => take(s.ring(1.72, 0.07, 'white', { arc: 4.4, rot: [Math.PI / 2, 0, -2.23], at: [X, MID + y, 0], rough: 0.95 })));
  // Vessels that grow into the bridge, and the cells at work on it.
  const veins = [[-0.5, 0.9, 0.62], [0.35, -0.95, 0.75], [-0.15, -0.7, 0.8]].map(([x, y, z], i) => take(s.tube([[x * 1.5, y * 1.5, z * 1.3], [x * 1.55, y, z * 1.55], [x * 1.1, y * 0.5, z * 1.6], [x * 0.7 + 0.1, y * 0.15, z * 1.35], [x * 0.2 + i * 0.1, -y * 0.2, z]], 0.022, 'blood'), X, MID, 0));
  const makers = take(s.many(new s.THREE.CapsuleGeometry(0.055, 0.05, 4, 10), 46, 'blue')), eaters = take(s.many('ball', 9, 'violet', { r: 0.13 })), M = Array.from({ length: 55 }, () => ({ a: rand.range(-0.05, 0.65) + (rand() < 0.5 ? 4.72 : 0), y: rand.gauss() * 0.55, f: rand() * 6 }));
  const link = s.rope(1, 'iron', { r: 0.018 }); take(link.bodies.mesh); take(link.joints.mesh); link.set([shin, [X - 1.8, MID, 0]]);
  const CART = s.tone('#bcd3d2'), WOVEN = s.tone('#e2bd8a'), BONE = s.tone('bone'), mix = new s.THREE.Color(), q0 = new s.THREE.Quaternion(), e0 = new s.THREE.Euler();
  s.label('bone builders', () => root.visible && now.hard > 0.05 && now.neat < 0.95 && spots.builder, { side: 'left', plain: true }); s.label('bone eaters', () => root.visible && now.neat > 0.05 && now.neat < 0.95 && spots.eater, { side: 'right', plain: true });
  const spots = { builder: null, eater: null }; let now = healing(5, true), laid = '', playing = false, clock = 0, shake = 0;
  s.anchor('callus', () => root.visible && [X + 0.62, MID - 0.08, (OUT + now.bulge) * 0.72]); s.anchor('marrow', () => root.visible && [X + 0.1, 4.3, 0.42]); s.anchor('clot', () => root.visible && now.clot > 0.15 && [X + 0.25, MID - 0.1, 1.0]); s.anchor('builder', () => root.visible && spots.builder); s.anchor('eater', () => root.visible && spots.eater); s.anchor('shin', () => root.visible && shin);
  return {
    root, start(reset) { if (reset) playing = false; }, play() { s.set('week', 0); playing = true; },
    update(dt, t) {
      if (playing) { s.set('week', Math.min(60, p.week + dt * lerp(0.8, 4.6, smooth(p.week, 4, 20)))); if (p.week >= 60) playing = false; }
      now = healing(p.week, p.still); const loose = p.still ? 0 : 1 - 0.25 * smooth(p.week, 1, 5); shake = 0.05 * loose * Math.sin(t * 2.2); upper.rotation.z = shake; upper.position.x = X - shake * MID; cast.visible = p.still && p.week < 14; rims.forEach((r) => { r.visible = cast.visible; });
      const key = `${now.bulge.toFixed(3)}|${now.neat.toFixed(3)}`;
      if (key !== laid) { laid = key; const H = 1.25 + 0.25 * (now.bulge / 0.62); callus.visible = now.bulge > 0.015; if (callus.visible) callus.lay((y, a) => { const u = (y - MID) / H; return OUT - 0.02 + (now.bulge + 0.02) * Math.max(0, 1 - u * u) ** 1.6 * (1 + 0.05 * (1 - now.neat) * Math.sin(a * 3 + y * 2)); }, (y) => { return Math.abs(y - MID) < GAP + 0.1 ? Math.max(0.3, IN * now.neat) : OUT - 0.05; }, () => MID - H, () => MID + H); }
      mix.lerpColors(CART, WOVEN, now.hard).lerp(BONE, now.neat); callus.material.color.copy(mix); plug.material.color.copy(mix); plug.visible = now.bulge > 0.02 && now.neat < 0.6; plug.scale.y = lerp(1, 0.3, now.neat);
      clot.visible = now.clot > 0.02; clot.scale.setScalar(0.2 + 0.86 * now.clot ** 0.5);
      const grow = smooth(p.week, 1.5, 5) * (1 - 0.8 * now.neat); veins.forEach((v) => { v.visible = grow > 0.02; v.scale.setScalar(0.5 + 0.5 * grow); });
      // Cells sit on the cut faces and the surface: builders first, eaters when the lump is trimmed.
      const H = 1.3, R = (y) => OUT + now.bulge * Math.max(0, 1 - ((y / H) ** 2)) ** 1.6; const nB = Math.round(46 * smooth(p.week, 1, 4) * (1 - 0.85 * now.neat)), nE = p.still ? Math.round(9 * smooth(p.week, 9, 18) * (1 - smooth(p.week, 48, 60))) : 0; spots.builder = spots.eater = null;
      for (let i = 0; i < 46; i++) { const m = M[i], y = clamp(m.y, -1.1, 1.1), a = m.a + 0.04 * Math.sin(t * 0.7 + m.f), r = R(y) + 0.03; if (i >= nB) { makers.hide(i); continue; } makers.turn(i, X + Math.sin(a) * r, MID + y, Math.cos(a) * r, 1, q0.setFromEuler(e0.set(0, a, 1.57))); if (!spots.builder && a < 0.3 && a > 0) spots.builder = [X + Math.sin(a) * r, MID + y, Math.cos(a) * r]; } makers.done();
      for (let i = 0; i < 9; i++) { const m = M[46 + i], y = clamp(m.y * 1.3, -1.1, 1.1), a = 0.15 + ((i * 0.37) % 0.6) + 0.05 * Math.sin(t * 0.4 + m.f), r = R(y) + 0.05; if (i >= nE) { eaters.hide(i); continue; } eaters.at(i, X + Math.sin(a) * r, MID + y, Math.cos(a) * r, 0.9 + 0.12 * Math.sin(t * 2 + m.f)); if (!spots.eater) spots.eater = [X + Math.sin(a) * r, MID + y, Math.cos(a) * r + 0.1]; } eaters.done();
      if ((clock += dt) < 0.12) return; clock = 0; const S = Math.round(now.strength * 100);
      s.read('a', p.still || p.week < 5 ? now.stage : 'Stuck: still only gristle'); s.read('b', `Lump ${fmt((OUT + now.bulge) * 3.2, 1)} cm wide, bone ${fmt(OUT * 3.2, 1)} cm`); s.read('c', `${S} % of an unbroken bone`); s.read('d', S < 3 ? 'It cannot carry anything yet' : S < 40 ? 'It would bend or break again' : S < 90 ? 'It can carry part of the weight' : 'As strong as before the break');
    },
    chart(ctx, w, h, c) {
      const line = (still) => Array.from({ length: 121 }, (_, i) => [i / 2, healing(i / 2, still).strength * 100]), m = plot(ctx, { x: 58, y: 10, w: w - 74, h: h - 34, series: [{ data: line(false), color: c.muted, dash: [5, 4] }, { data: line(true), color: c.accent, width: 2.5 }], xmin: 0, xmax: 60, ymin: 0, ymax: 110, c, grid: 2 });
      for (const [a, name] of [[0.2, 'clot'], [3, 'soft'], [10, 'hard'], [30, 'shaped']]) if (w > 480 || a !== 3) label(ctx, name, m.mx(a), h - 7, { color: c.muted, size: 11 }); label(ctx, '100 %', 52, m.my(100) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'strength, held still', w - 20, m.my(84), { color: c.accent, size: 12, align: 'right' }); label(ctx, 'moved all the time', w - 20, m.my(9), { color: c.muted, size: 12, align: 'right' }); label(ctx, 'weeks, 0 to 60', w - 18, h - 7, { color: c.muted, size: 11, align: 'right' });
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(m.mx(p.week), m.my(now.strength * 100), 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 2. struts that follow the load ----------

function inside(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(6), U = 0.0345, OX = -0.4, OY = 5.35, put = ([x, y], z = 0) => [OX + x * U, OY + y * U, z];
  // The whole bone, a real scan, on a stand; and its top, sliced open.
  const whole = take(organ(s, 'skeleton', { size: 4.9, parts: Object.fromEntries(ALL.filter((k) => k !== 'femurLeft').map((k) => [k, false])) }), -2.75, 2.62, 0); void whole;
  take(s.cyl(0.75, 0.14, 'darkwood', { at: [-2.75, 0.07, 0] })); take(s.box(2.1, 0.16, 1.1, 'darkwood', { at: [OX + 55 * U, 0.06, 0] })); take(s.box(0.95, 0.14, 0.75, 'steel', { at: [OX + 54 * U, 0.18, 0] }));
  const n = HIP.length - 1, inner = HIP.map(([x, y], i) => { const a = HIP[(i + n) % (n + 1)], b = HIP[(i + 1) % (n + 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1, w = i === 0 || i === n ? 0 : y < -84 ? 7 : y < -62 ? lerp(7, 2.4, (y + 84) / 22) : y < -40 && x < 45 ? 2.8 : 1.7; return [x - (ty / L) * w * -1 * -1, y + (tx / L) * w]; });
  inner[0] = [HIP[0][0] - 7, HIP[0][1]]; inner[n] = [HIP[n][0] + 7, HIP[n][1]];
  const V2 = (q) => new THREE.Vector2(OX + q[0] * U, OY + q[1] * U), shape = new THREE.Shape(HIP.map(V2)); shape.holes.push(new THREE.Path(inner.map(V2)));
  const D = 0.62, rimG = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: !s.low, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); rimG.translate(0, 0, -D / 2); const rim = take(s.mesh(rimG, 'bone', { tex: 'bone', texSize: 1.4 })); void rim;
  const back = new THREE.ExtrudeGeometry(new THREE.Shape(HIP.map(V2)), { depth: 0.08, bevelEnabled: false }); back.translate(0, 0, -D / 2 - 0.06); take(s.mesh(back, '#c98a63', { rough: 0.8 }));
  take(s.box(37 * U, 2.95 - (OY - 149.4 * U) * 0 - 2.75, D * 0.9, 'bone', { at: [OX + 54 * U, 0.2, 0] }));
  // A web of thin bars between points inside the bone.
  const inPoly = (x, y) => { let on = false; for (let i = 0, j = n; i <= n; j = i++) { const [a, b] = inner[i], [c, d] = inner[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };
  const H = 5.0, P = []; inner.forEach((q) => P.push([q[0], q[1], 1])); for (let r = 0, y = -146; y < 0; r++, y += H * 0.866) for (let x = 6 + (r % 2 ? H / 2 : 0); x < 90; x += H) { const a = x + rand.range(-1, 1), b = y + rand.range(-1, 1); if (inPoly(a, b) && inner.every((q) => Math.hypot(q[0] - a, q[1] - b) > H * 0.5)) P.push([a, b, 0]); }
  const E = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const L = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), skin = i <= n && j <= n && (j === i + 1 || (i === 0 && j === n)); if (skin && !(i === 0 && j === n)) { E.push({ i, j, L, skin: true, A: P[i][1] < -84 ? 40 : P[i][1] < -55 ? 14 : P[i][1] < -40 && P[i][0] < 45 ? 9 : 2.4 }); continue; } if (L > H * 1.86 || (i <= n && j <= n)) continue; if (inPoly((P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2)) E.push({ i, j, L, skin: false, A: 0.3 }); }
  for (const e of E) { e.x = (P[e.j][0] - P[e.i][0]) / e.L; e.y = (P[e.j][1] - P[e.i][1]) / e.L; e.S = 0; }
  const N = P.length, fixed = P.map((q) => q[1] < -145), F = new Float64Array(N * 2), u = new Float64Array(N * 2), r = new Float64Array(N * 2), d = new Float64Array(N * 2), Kd = new Float64Array(N * 2);
  // The hip presses on the top of the ball; the muscle at the side of the hip pulls the outer knob up and inwards.
  const press = (load, lean) => { F.fill(0); const a = (lean * Math.PI) / 180, dir = [Math.sin(a), -Math.cos(a)], C = [33, -24], w = []; let sum = 0; for (let i = 0; i <= n; i++) { const vx = P[i][0] - C[0], vy = P[i][1] - C[1], L = Math.hypot(vx, vy), k = P[i][0] < 58 && P[i][1] > -40 ? Math.max(0, -(vx * dir[0] + vy * dir[1]) / L - 0.55) : 0; w.push(k); sum += k; } for (let i = 0; i <= n; i++) if (sum) { F[i * 2] += (dir[0] * load * w[i]) / sum; F[i * 2 + 1] += (dir[1] * load * w[i]) / sum; } const knob = []; for (let i = 0; i <= n; i++) if (P[i][0] > 80 && P[i][1] > -58) knob.push(i); const m = load * 0.62; for (const i of knob) { F[i * 2] += (-0.36 * m) / knob.length; F[i * 2 + 1] += (0.93 * m) / knob.length; } };
  const mult = (x, out) => { out.fill(0); for (const e of E) { const a = e.i * 2, b = e.j * 2, f = ((x[b] - x[a]) * e.x + (x[b + 1] - x[a + 1]) * e.y) * (e.A / e.L); out[a] -= f * e.x; out[a + 1] -= f * e.y; out[b] += f * e.x; out[b + 1] += f * e.y; } for (let i = 0; i < N; i++) if (fixed[i]) out[i * 2] = out[i * 2 + 1] = 0; };
  // Balance of forces at every joint, by conjugate gradients that start from the answer of the frame before.
  const diag = new Float64Array(N * 2), z = new Float64Array(N * 2);
  const solve = (steps) => {
    diag.fill(1e-9); for (const e of E) { const k = e.A / e.L; for (const q of [e.i, e.j]) { diag[q * 2] += k * e.x * e.x; diag[q * 2 + 1] += k * e.y * e.y; } }
    mult(u, Kd); let rz = 0; for (let k = 0; k < N * 2; k++) { r[k] = fixed[k >> 1] ? 0 : F[k] - Kd[k]; z[k] = r[k] / diag[k]; d[k] = z[k]; rz += r[k] * z[k]; }
    for (let q = 0; q < steps && rz > 1e-9; q++) { mult(d, Kd); let dk = 0; for (let k = 0; k < N * 2; k++) dk += d[k] * Kd[k]; if (dk < 1e-14) break; const a = rz / dk; let next = 0; for (let k = 0; k < N * 2; k++) { u[k] += a * d[k]; r[k] -= a * Kd[k]; z[k] = r[k] / diag[k]; next += r[k] * z[k]; } const b = next / rz; rz = next; for (let k = 0; k < N * 2; k++) d[k] = z[k] + b * d[k]; }
    for (const e of E) { const a = e.i * 2, b = e.j * 2; e.S = ((u[b] - u[a]) * e.x + (u[b + 1] - u[a + 1]) * e.y) / e.L; }
  };
  // Rule of growth: a strut that is strained more than `SET` gets thicker, one that is strained less gets thinner.
  const SET = 0.12; const grow = (months) => { for (const e of E) { if (e.skin) continue; const x = Math.abs(e.S) / SET - 1; e.A = clamp(e.A * (1 + months * (x > 0 ? 0.035 * Math.min(x, 2.5) : 0.017 * x)), 0.012, 3.2); } };
  const free = E.filter((e) => !e.skin), bars = take(s.many(new THREE.CylinderGeometry(1, 1, 1, s.low ? 5 : 8, 1, true), free.length * 2, 'bone')), q0 = new THREE.Quaternion(), dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), Z = free.map(() => [rand.range(-0.2, 0.02), rand.range(0.02, 0.24)]);
  const PUSH = s.tone('cold'), PULL = s.tone('hot'), BONE = s.tone('bone'), mix = new THREE.Color();
  const joint = s.arrow('hot', { r: 0.075 }), muscle = s.arrow('muscle', { r: 0.06 }); take(joint); take(muscle); const lj = s.label('', () => root.visible && joint.visible && joint.start, { side: 'top' }), lm = s.label('muscle', () => root.visible && muscle.visible && muscle.tip, { side: 'right', plain: true }); void lm;
  s.anchor('strut', () => root.visible && put([45, -52], 0.28)); s.anchor('head', () => root.visible && put([20, -12], 0.3)); s.anchor('shell', () => root.visible && put([71, -110], 0.32));
  let months = 0, clock = 0, first = 1, was = [], odd = false;
  const mass = () => free.reduce((a, e) => a + e.A * e.L, 0);
  const settle = () => { for (const e of free) e.A = 0.3; u.fill(0); press(2.5, 14); for (let i = 0; i < (s.low ? 40 : 70); i++) { solve(i < 3 ? 160 : 34); grow(9); } first = mass(); months = 0; };
  let ready = false;
  return {
    root, start(reset) { if (!ready || reset) { settle(); ready = true; } months = 0; was = [p.load, p.lean]; },
    update(dt) {
      if (was[0] !== p.load || was[1] !== p.lean) { months = 0; was = [p.load, p.lean]; }
      const step = Math.min(dt * 7, 0.35); months += step; press(p.load, p.lean); if (p.load < 0.02) { u.fill(0); for (const e of E) e.S = 0; } else if ((odd = !odd)) solve(s.low ? 12 : 20); grow(step);
      free.forEach((e, i) => { const a = put(P[e.i]), b = put(P[e.j]), L = e.L * U, rr = 0.0385 * Math.sqrt(Math.max(0, e.A - 0.012)), hide = rr < 0.0075; dir.set((b[0] - a[0]) / L, (b[1] - a[1]) / L, 0); q0.setFromUnitVectors(UP, dir); for (let k = 0; k < 2; k++) { const j = i * 2 + k; if (hide) bars.hide(j); else bars.turn(j, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Z[i][k] * 0.9, [rr * (k ? 1 : 0.85), L * 1.02, rr * (k ? 1 : 0.85)], q0); if (p.signs) { mix.lerpColors(BONE, e.S < 0 ? PUSH : PULL, clamp((Math.abs(e.S) / SET) * 0.9, 0, 1)); bars.tint(j, mix); } else bars.tint(j, k ? BONE : mix.copy(BONE).multiplyScalar(0.82)); } }); bars.done();
      const a = (p.lean * Math.PI) / 180, tip = put([33 - Math.sin(a) * 25.5, -24 + Math.cos(a) * 25.5], 0), len = 0.36 * p.load; joint.start = [tip[0] - Math.sin(a) * len, tip[1] + Math.cos(a) * len, 0]; if (p.load > 0.05) joint.set(joint.start, tip); else joint.visible = false; const k = put([88, -40], 0.42); if (p.load > 0.05) muscle.set(k, [k[0] - 0.36 * len * 0.85, k[1] + 0.93 * len * 0.85, 0.42]); else muscle.visible = false;
      if ((clock += dt) < 0.12) return; clock = 0; const now = mass() / first; lj.set(`${fmt(p.load * 70)} kg`);
      s.read('a', `${fmt(months / 12, 1)} years under this load`); s.read('b', `${fmt(p.load * 690)} N press on the hip`); s.read('c', `${fmt(now * 100)} % of the usual spongy bone`); s.read('d', p.load < 0.4 ? 'No load: the struts fade, as in bed or in space' : now > 1.12 ? 'More load, thicker struts' : now < 0.88 ? (p.load < 2 ? 'Less load, thinner struts' : 'New direction: old struts fade first, new ones follow') : 'Struts line up with the push and the pull');
    },
    chart(ctx, w, h, c) {
      // How much strut runs in which direction, as a fan of bars.
      const B = new Array(12).fill(0), Q = new Array(12).fill(1e-6); for (const e of free) { if (P[e.i][1] < -75) continue; let a = Math.atan2(e.y, e.x) * 57.296; if (a < 0) a += 180; const k = Math.min(11, Math.floor(a / 15)); B[k] += e.A * e.L; Q[k] += e.L; } B.forEach((v, i) => { B[i] = v / Q[i]; }); const top = Math.max(...B, 0.45), X = 58, W = w - 78, bw = W / 12;
      ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X, h - 28.5); ctx.lineTo(X + W, h - 28.5); ctx.stroke(); B.forEach((v, i) => { const k = ((v / top) * (h - 60)) || 0; ctx.fillStyle = c.accent; ctx.globalAlpha = 0.85; ctx.fillRect(X + i * bw + 2, h - 29 - k, bw - 4, k); ctx.globalAlpha = 1; });
      const load = 90 + p.lean, x = X + (load / 180) * W; ctx.strokeStyle = c.hot; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, h - 29); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'direction of the load', x + 6, w < 480 ? 34 : 20, { color: c.hot, size: 12 }); label(ctx, w < 480 ? 'thickness of the struts by direction' : 'average thickness of the struts in each direction', X, 14, { color: c.ink, size: 12 }); for (const [a, t] of [[0, 'level'], [90, 'upright'], [180, 'level']]) label(ctx, t, X + (a / 180) * W, h - 10, { color: c.muted, size: 11, align: a === 0 ? 'left' : a === 180 ? 'right' : 'center' });
    },
  };
}

// ---------- 3. tube or rod ----------

function bend(s) {
  const { p, THREE } = s, { root, take } = own(s), TOP = 0.9, SPAN = 6, R0 = 13.5, AREA = Math.PI * (R0 ** 2 - (R0 / 2) ** 2); // mm, mm²: as much bone as in the shaft of a thigh
  take(table(s, { w: 9, d: 5.4, h: 0.2 }), 0, TOP, 0); for (const x of [-4.1, 4.1]) for (const z of [-2.3, 2.3]) take(s.box(0.24, TOP - 0.18, 0.24, 'wood', { at: [x, (TOP - 0.18) / 2, z] }));
  for (const x of [-SPAN / 2, SPAN / 2]) { take(s.extrude([[-0.3, 0], [0.3, 0], [0.06, 0.9], [-0.06, 0.9]], 4.6, 'steel', { bevel: 0.02, at: [x, TOP, 0] })); }
  // Three beams with the same mass: E in GPa, breaking stress in MPa, density in g/cm³.
  const KINDS = [{ z: 1.6, name: 'bone tube', col: 'bone', E: 17, max: 180, rho: 1.9, tube: true }, { z: 0, name: 'bone rod', col: '#e2cfa6', E: 17, max: 180, rho: 1.9 }, { z: -1.6, name: 'steel rod', col: 'steel', E: 200, max: 350, rho: 7.85 }];
  const SC = 0.0185, seg = s.low ? 20 : 36, around = s.low ? 16 : 28; // drawn 1 unit = 5.4 cm across, 6.7 cm along
  const beams = KINDS.map((k) => { const g = new THREE.BufferGeometry(), ring = around * 2, pos = new Float32Array((seg + 1) * ring * 3), idx = []; for (let i = 0; i < seg; i++) for (const o of [0, around]) for (let j = 0; j < around; j++) { const a = i * ring + o + j, b = i * ring + o + ((j + 1) % around); if (o) idx.push(a, a + ring, b, b, a + ring, b + ring); else idx.push(a, b, a + ring, b, b + ring, a + ring); } for (const e of [0, seg]) for (let j = 0; j < around; j++) { const a = e * ring + j, b = e * ring + ((j + 1) % around), c = a + around, d = b + around; if (e) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = take(s.mesh(g, k.col, { side: 'double', ...(k.col === 'steel' ? {} : { rough: 0.6 }) })), hold = take(s.group(s.box(0.42, 0.1, 0.62, 'brown', { rough: 0.8, r: 0.04 }))), load = s.group(); hold.add(load); return { ...k, m, pos, g, hold, load, w: 0, broke: 0 }; });
  const discs = beams.map((b) => { const D = s.many(new THREE.CylinderGeometry(0.42, 0.42, 0.13, 40), 9, 'iron'); b.load.add(D.mesh); return D; }); void ironWeight;
  const arrow = s.arrow('hot', { r: 0.07 }); take(arrow);
  for (const b of beams) { s.label(b.name, () => root.visible && [-SPAN / 2 - 0.45, TOP + 1.12, b.z], { side: 'top', plain: true }); b.tag = s.label('', () => root.visible && [1.0, TOP + 1.25 - b.w * 0.9, b.z], { side: 'top' }); }
  s.anchor('tubeBeam', () => root.visible && [3.38, TOP + 1.22, 1.6]); s.anchor('solidRod', () => root.visible && [1.5, TOP + 1.0 - beams[1].w * 0.75, 0.2]); s.anchor('steelRod', () => root.visible && [-1.2, TOP + 0.98 - beams[2].w * 0.7, -1.55]);
  const sizes = () => { for (const b of beams) { const A = (AREA * 1.9) / b.rho, q = b.tube ? p.hole / 100 : 0; b.R = Math.sqrt(A / Math.PI / (1 - q * q)); b.r = b.R * q; b.I = (Math.PI / 4) * (b.R ** 4 - b.r ** 4); b.limit = (b.max * b.I * 4) / (b.R * 400) / 9.81; } }; sizes(); // kg that break or bend it for good (span 40 cm)
  let clock = 0;
  return {
    root, shape: sizes, start() { for (const b of beams) b.broke = 0; },
    update(dt) {
      for (const [n, b] of beams.entries()) {
        const N = p.force * 9.81, sag = (N * 400 ** 3) / (48 * b.E * 1000 * b.I), over = p.force > b.limit; b.sag = sag; b.over = over; if (!over) b.broke = Math.max(0, b.broke - dt * 2); else b.broke = Math.min(1, b.broke + dt * 2.5);
        const want = (Math.min(sag, 60) / 66.7) * 5 * 0.2 + b.broke * (b.rho > 5 ? 0.3 : 0.42); b.w += (want - b.w) * Math.min(1, dt * 7); const key = `${b.w.toFixed(3)} ${b.broke.toFixed(2)} ${b.R.toFixed(2)}`, still2 = key === b.key; b.key = key; const R = b.R * SC * 1.05, r = Math.max(0.0005, b.r * SC * 1.05), snap = b.rho < 5 ? b.broke : 0;
        if (!still2) for (let i = 0; i <= seg; i++) { const x = (i / seg - 0.5) * (SPAN + 0.8), u = Math.min(1, Math.abs(x) / (SPAN / 2)), over2 = Math.max(0, Math.abs(x) - SPAN / 2), curve = 1 - 1.5 * u + 0.5 * u ** 3, kink = 1 - u, y = TOP + 0.9 + R - b.w * lerp(curve, kink, Math.max(snap, b.rho > 5 ? b.broke : 0)) + over2 * b.w * 0.45, crackGap = snap * 0.05 * Math.sign(x || 1) * Math.max(0, 1 - Math.abs(x) * 9); for (let j = 0; j < around; j++) { const a = (j / around) * Math.PI * 2, tooth = snap * (Math.abs(x) < 0.08 ? 0.09 * Math.sin(j * 2.7) : 0); for (const [o, rr] of [[0, R], [around, r]]) { const q = (i * around * 2 + o + j) * 3; b.pos[q] = x + crackGap + tooth; b.pos[q + 1] = y + Math.cos(a) * rr; b.pos[q + 2] = b.z + Math.sin(a) * rr; } } }
        if (!still2) { b.g.attributes.position.needsUpdate = true; b.g.computeVertexNormals(); } const top = TOP + 0.9 + 2 * R - b.w; b.hold.position.set(0, top + 0.03, b.z); const k = p.force / 50; for (let i = 0; i < 9; i++) { const f = clamp(k - i, 0, 1); if (f > 0.02) discs[n].turn(i, 0, 0.12 + i * 0.135 + 0.065 * f - 0.065, 0, [1, f, 1], IDENT(THREE)); else discs[n].hide(i); } discs[n].done(); b.hold.visible = p.force > 0;
        b.tag.set(over ? (b.rho > 5 ? 'bent for good' : 'broken') : `${fmt(sag, sag < 10 ? 1 : 0)} mm`);
      }
      const t = beams[0]; arrow.visible = false; void t;
      if ((clock += dt) < 0.12) return; clock = 0; const kg = AREA * 400 * 1.9e-6;
      s.read('a', `All three weigh ${fmt(kg * 1000)} g`); s.read('b', beams.map((b) => `${b.name} ${b.over ? (b.rho > 5 ? 'bent' : 'broken') : `${fmt(b.sag, 1)} mm`}`).join(', ')); s.read('c', `Tube ${fmt(beams[0].limit)} kg, rod ${fmt(beams[1].limit)} kg, steel ${fmt(beams[2].limit)} kg`); s.read('d', beams[0].over ? 'Even the tube gives way' : beams[1].over ? 'Same bone, same weight: only the tube holds' : beams[2].over ? 'The steel rod is thin and folds first' : 'All three hold, but they sag differently');
    },
    chart(ctx, w, h, c) {
      const X = 92, W = w - X - 90, top = 420, H = (h - 26) / 3; beams.forEach((b, i) => { const y = 8 + i * H, L = Math.min(top, b.limit); label(ctx, b.name, X - 10, y + H * 0.55, { color: c.ink, size: 12, align: 'right' }); ctx.fillStyle = c.rule; ctx.fillRect(X, y + 4, W, H - 12); ctx.fillStyle = b.over ? c.bad : [c.accent, c.warn, c.muted][i]; ctx.fillRect(X, y + 4, (W * L) / top, H - 12); label(ctx, `${fmt(b.limit)} kg`, X + W + 8, y + H * 0.55, { color: c.muted, size: 12 }); });
      const x = X + (W * p.force) / top; ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x, h - 20); ctx.stroke(); label(ctx, 'weight now', x, h - 6, { color: c.hot, size: 11, align: 'center' }); if (w > 480) label(ctx, 'how much each one carries', X + W, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
let still = null; const IDENT = (T) => (still ??= new T.Quaternion());

// ---------- 4. a knuckle ----------

function crack(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(33), Y = 2.15;
  // The hand it belongs to, and the joint cut open: the round end of the hand bone and the shallow cup of the finger bone.
  take(s.cyl(0.95, 0.14, 'darkwood', { at: [-3.5, 0.07, 0] })); take(s.cyl(0.05, 1.1, 'steel', { at: [-3.5, 0.6, 0] })); const palm = take(hand(s, { size: 2.7 }), -3.5, 0.95, 0); palm.rotation.set(0, 0, Math.PI); palm.curl(0.1);
  const mark = [-3.93, 2.32, 0.24]; take(s.ring(0.27, 0.03, 'accent', { at: mark })); const link = s.rope(1, 'iron', { r: 0.018 }); take(link.bodies.mesh); take(link.joints.mesh); link.set([[mark[0] + 0.27, mark[1], mark[2]], [-1.95, Y + 0.35, 0]]);
  take(s.box(6.2, 0.14, 2, 'darkwood', { at: [1.1, 0.07, 0] })); for (const x of [-1.2, 3.4]) take(s.box(0.14, 0.7, 0.14, 'steel', { at: [x, 0.45, -0.3] }));
  const left = take(s.group()), right = take(s.group());
  // Each bone is a turned shape halved lengthways: the back half stands, the flat cut faces the reader.
  const halved = (profile, name) => s.group(s.lathe(profile.map(([x, q]) => [q, x]), name, { from: 0, arc: Math.PI, seg: 40, rot: [Math.PI / 2, 0, -Math.PI / 2], rough: 0.6 }), s.mesh(new THREE.ShapeGeometry(new THREE.Shape([...profile, ...[...profile].reverse().map(([x, q]) => [x, -q])].map(([x, q]) => new THREE.Vector2(x, q)))), '#ecd9b4', { side: 'double', rough: 0.8 }));
  const round = (pts, k = 5) => new THREE.CatmullRomCurve3(pts.map(([x, q]) => new THREE.Vector3(x, q, 0)), false, 'centripetal').getPoints(pts.length * k).map((v) => [v.x, Math.max(0, v.y)]);
  const metacarpal = halved(round([[-2, 0], [-1.98, 0.5], [-1.6, 0.6], [-1.1, 0.62], [-0.72, 0.72], [-0.42, 0.93], [0, 1.0], [0.4, 0.92], [0.68, 0.7], [0.84, 0.36], [0.88, 0]]), 'bone'), phalanx = halved(round([[1.22, 0], [1.17, 0.35], [1.04, 0.72], [0.86, 0.98], [0.98, 1.12], [1.35, 1.12], [1.8, 0.95], [2.3, 0.74], [3, 0.6], [3.9, 0.56], [4.08, 0.4], [4.1, 0]]), 'bone');
  for (const m of [metacarpal, phalanx]) m.position.set(0, Y, 0); left.add(metacarpal); right.add(phalanx);
  // Spongy inside on the cut face, and the smooth caps of cartilage.
  const web = (n, x0, x1, half, g) => { const m = s.many('ball', n, '#c9a06d', { r: 0.045, cast: false }); for (let i = 0; i < n; i++) { const x = rand.range(x0, x1); m.at(i, x, Y + rand.range(-1, 1) * half(x), 0.0, rand.range(0.5, 1.3)); } m.done(); g.add(m.mesh); }; web(150, -1.8, 0.6, (x) => (x < -0.7 ? 0.42 : 0.72 * Math.sqrt(Math.max(0, 1 - (x / 0.85) ** 2))), left); web(130, 1.55, 3.6, (x) => lerp(0.8, 0.34, (x - 1.55) / 2.05), right);
  const cap = (r0, r1, a) => { const o = [], q = []; for (let i = 0; i <= 28; i++) { const t = -a + (i / 28) * 2 * a; o.push([Math.cos(t) * r1[0], Math.sin(t) * r1[1]]); q.unshift([Math.cos(t) * r0[0], Math.sin(t) * r0[1]]); } return s.extrude([...o, ...q], 0.5, '#bcd3d6', { rough: 0.2, at: [0.02, Y, -0.13], bevel: 0.015 }); };
  left.add(cap([0.84, 0.97], [1.0, 1.13], 1.25)); right.add(cap([1.12, 1.27], [1.26, 1.4], 0.92));
  // The capsule: two arched bands that close the joint above and below. Between them the fluid.
  const bands = [1, -1].map((k) => { const r = s.rope(22, '#d08f7d', { r: 0.085 }); take(r.bodies.mesh); take(r.joints.mesh); return { k, r }; });
  const fluidG = new THREE.PlaneGeometry(1, 1, 1, 40), fp = fluidG.attributes.position, fluid = take(s.mesh(fluidG, '#e8c95f', { side: 'double', opacity: 0.72, rough: 0.15, cast: false }));
  const gas = take(s.many('ball', 220, '#5a6b78', { r: 0.02, cast: false })), G = Array.from({ length: 220 }, () => [rand.range(-0.86, 0.86), rand(), rand.range(-0.1, 0.14)]);
  const bubble = take(s.mesh(new THREE.SphereGeometry(1, 40, 24), '#f7fbff', { rough: 0.05, opacity: 0.9 })), wave = [0, 1, 2].map(() => { const m = take(s.ring(1, 0.018, 'accent', { opacity: 0.7, cast: false })); m.material = m.material.clone(); return m; });
  const finger = take(s.loft([{ at: [-2.3, Y, 0], r: 1.45 }, { at: [-0.6, Y, 0], r: 1.62 }, { at: [0.8, Y, 0], r: 1.72 }, { at: [2.2, Y, 0], r: 1.45 }, { at: [4.3, Y, 0], r: 1.12 }], 'skin', { opacity: 0.17, cast: false, closed: [false, false], seg: 48 }));
  const pull = s.arrow('hot', { r: 0.09 }), hold = s.arrow('muted', { r: 0.07 }); take(pull); take(hold); const tag = s.label('', () => root.visible && pull.visible && pull.tip, { side: 'right' }), press = s.label('', () => root.visible && [1.2, Y + 1.75, 0], { side: 'top' });
  s.label('cartilage', () => root.visible && [0.5, Y - 1.03, 0.2], { side: 'left', plain: true });
  // Millimetres and newtons. The film of fluid holds the bones together until a hollow tears open in it.
  let gap = 1, bubbleV = 0, F = 0, ramp = 0, tired = 0, clock = 0, sound = -1, flash = 0, hist = [], fast = 0;
  s.anchor('fluid', () => root.visible && [0.9 + shift() * 0.5, Y - 0.72, 0.16]); s.anchor('knuckle', () => root.visible && [mark[0] - 0.05, mark[1] + 0.1, mark[2]]); s.anchor('bubble', () => root.visible && [1.12 + shift() * 0.5, Y + 0.1, 0.25]); s.anchor('cartilage', () => root.visible && [0.75, Y + 0.72, 0.2]);
  const shift = () => (gap - 1) * 0.21, CRACK = 105;
  return {
    root, start(reset) { if (reset || !hist.length) { gap = 1; bubbleV = 0; tired = 0; hist = []; ramp = 0; sound = -1; } },
    snap() { if (tired < 0.35) { gap = 1; bubbleV = 0; hist = []; } ramp = 0.001; sound = -1; }, wait() { fast = 1; s.set('pull', 0); ramp = 0; },
    update(dt, t) {
      if (ramp) { ramp += dt; s.set('pull', Math.round(clamp(ramp * 26, 0, 125))); if (ramp > 7.5) { ramp = 0; } } F += (p.pull - F) * Math.min(1, dt * 8);
      if (fast > 0) { fast -= dt / 4; tired = Math.max(0, tired - dt / 4); }
      const torn = tired > 0.05; if (!torn && F >= CRACK) { tired = 1; sound = 0; s.announce('Crack!'); } else if (torn && F < 30 && sound > 1.2) sound = -1; // let go: the next pull is a new try
      // Before the crack the gap opens a little and springs back; once torn, the capsule alone holds, and it is slack.
      const want = tired > 0.05 ? 1.25 + 1.45 * clamp(F / 60, 0, 1) ** 0.7 * (0.35 + 0.65 * tired) + 0.35 * tired : 1 + 0.55 * (F / CRACK) ** 1.6; gap += (want - gap) * Math.min(1, dt * (sound >= 0 && sound < 0.6 ? 14 : 4));
      if (sound >= 0) sound += dt; bubbleV += ((tired > 0.05 ? clamp((gap - 1.1) / 1.4, 0.12, 1) * tired : 0) - bubbleV) * Math.min(1, dt * (sound < 0.5 && sound >= 0 ? 12 : 3)); right.position.x = shift(); finger.scale.x = 1 + shift() / 9;
      const mid = (k) => { const a = k * 0.98, x0 = 0.02 + Math.cos(a) * 1.0, x1 = 0.02 + Math.cos(a) * 1.12 + shift(), y0 = Math.sin(a) * 1.13, y1 = Math.sin(a) * 1.27; return [x0, y0, x1, y1]; };
      for (let i = 0; i <= 40; i++) { const [x0, y0, x1, y1] = mid(1 - (i / 40) * 2); fp.setXYZ(i * 2, x0, Y + y0, 0.11); fp.setXYZ(i * 2 + 1, x1, Y + y1, 0.11); } fp.needsUpdate = true; fluidG.computeVertexNormals();
      const suck = tired > 0.05 ? 0 : clamp(F / CRACK, 0, 1); for (const { k, r } of bands) { const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22; pts.push([lerp(-0.42, 1.85 + shift(), u), Y + k * (0.98 + 0.42 * Math.sin(u * Math.PI) - 0.2 * suck * Math.sin(u * Math.PI)), 0.05]); } r.set(pts); }
      const nG = Math.round(220 * (1 - 0.75 * bubbleV)); G.forEach(([a, b, z], i) => { if (i >= nG) { gas.hide(i); return; } const [x0, y0, x1, y1] = mid(a + 0.02 * Math.sin(t + i)); gas.at(i, lerp(x0, x1, 0.15 + b * 0.7), Y + lerp(y0, y1, b), 0.13 + z * 0.3); }); gas.done();
      const w = shift(); bubble.visible = bubbleV > 0.03; bubble.scale.set(Math.max(0.02, (0.03 + w * 0.36) * (0.4 + 0.6 * bubbleV)), 0.5 * Math.cbrt(bubbleV) * (1 + (sound >= 0 && sound < 0.5 ? 0.12 * Math.sin(sound * 40) * (1 - sound * 2) : 0)), 0.2); bubble.position.set(1.08 + w * 0.5, Y, 0.12);
      wave.forEach((m, i) => { const u = sound - i * 0.16, on = sound >= 0 && u > 0 && u < 0.9 && !s.calm; m.visible = on; if (on) { m.position.set(1.1, Y, 0.3); m.scale.setScalar(0.4 + u * 3.4); m.material.opacity = 0.75 * (1 - u / 0.9); } });
      flash = F; if (F > 1) { pull.set([4.35 + shift(), Y, 0], [4.4 + shift() + flash * 0.011, Y, 0]); hold.set([-2.2, Y, 0], [-2.25 - flash * 0.011, Y, 0]); } else pull.visible = hold.visible = false; tag.set(`${fmt(F)} N`);
      press.set(tired > 0.05 ? (sound >= 0 && sound < 1.2 ? 'crack!' : 'gas-filled hollow') : F < 12 ? 'fluid at rest' : F < 60 ? 'pressure falls' : 'very low pressure');
      if ((clock += dt) < 0.06) return; clock = 0; hist.push([F, gap]); if (hist.length > 500) hist.shift();
      s.read('a', tired > 0.05 ? (tired > 0.98 ? 'Cracked' : `The gas dissolves again: ${fmt((1 - tired) * 20)} of 20 minutes`) : F > 60 ? 'The fluid is being pulled apart' : 'At rest'); s.read('b', `Gap between the caps ${fmt(gap, 1)} mm`); s.read('c', `${fmt(F)} N, like lifting ${fmt(F / 9.81, 1)} kg`); s.read('d', tired > 0.05 ? (F > 60 && sound < 0 ? 'No second crack: the hollow is already there' : 'A hollow filled with gas has opened') : 'No crack yet');
    },
    chart(ctx, w, h, c) {
      const m = plot(ctx, { x: 58, y: 10, w: w - 74, h: h - 34, series: [{ data: [[CRACK, 1], [CRACK, 3.2]], color: c.muted, width: 1, dash: [4, 4] }, { data: hist, color: c.accent, width: 2.5 }], xmin: 0, xmax: 150, ymin: 0.8, ymax: 3.3, c, grid: 2 }), q = hist.at(-1); if (q) { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(m.mx(q[0]), m.my(q[1]), 5, 0, 7); ctx.fill(); }
      label(ctx, '3 mm', 52, m.my(3) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '1 mm', 52, m.my(1) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'gap', 64, 22, { color: c.ink, size: 12 }); label(ctx, 'here it cracks', m.mx(CRACK) + 6, 22, { color: c.muted, size: 12 }); label(ctx, 'pull, 0 to 150 N', w - 18, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
