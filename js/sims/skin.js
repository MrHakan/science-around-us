// Skin in four scenes: the outer cells under the sun (dose, damage and pigment day by day), a block of skin with all
// its touch sensors, the smallest distance at which two points are felt as two, and hairs that stand up in the cold.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { hand, sun as sunModel, balloon, table, thermometer } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const TONES = ['#f4d6bf', '#e9bd98', '#d09a6c', '#a06a45', '#6d442c', '#4a2d1f'], TYPES = ['very light', 'light', 'olive', 'light brown', 'brown', 'dark brown'];
const FIELD = { tip: ['Fingertip', 2.5], palm: ['Palm', 10], arm: ['Forearm', 35], back: ['Back', 42] }; // two-point distance in mm (after Weinstein 1968)
const block = (p) => p.mode === 'touch' || p.mode === 'cold';

export default {
  id: 'skin',
  label: 'A block of skin cut open: hairs, glands, blood vessels and yellow nerves that end in different touch sensors',
  shadow: 7,
  views: {
    home: { from: [2.6, 5.2, 11.4], at: [0, 2.35, 0] },
    lift: { from: [2.4, 5.4, 13.4], at: [0.1, 3.05, 0] },
    sun: { from: [1.6, 3.8, 11.6], at: [0.4, 2.35, 0] },
    cells: { from: [0.4, 3.1, 7.4], at: [-0.8, 2.1, 0] },
    root: { from: [1.1, 3.9, 6], at: [0.35, 2.75, 1] },
    deep: { from: [-0.4, 2.8, 6.4], at: [-0.75, 1.95, 1] },
    two: { from: [0.6, 6.4, 9], at: [0, 0.9, 0] },
    cold: { from: [2.4, 5.2, 12], at: [-0.1, 2.75, 0] },
    muscle: { from: [1.4, 4, 6.4], at: [0.35, 2.7, 1] },
  },
  params: {
    mode: { label: 'Show', value: 'touch', options: [{ value: 'touch', label: 'Touch', view: 'home' }, { value: 'sun', label: 'In the sun', view: 'sun' }, { value: 'two', label: 'Two points', view: 'two' }, { value: 'cold', label: 'Goosebumps', view: 'cold' }] },
    what: { label: 'What happens', value: 'hair', options: [{ value: 'hair', label: 'A hair is bent', view: 'home' }, { value: 'balloon', label: 'A charged balloon', view: 'lift' }, { value: 'tap', label: 'A light tap' }, { value: 'press', label: 'A steady press' }, { value: 'buzz', label: 'A buzzing phone' }], when: (p) => p.mode === 'touch' },
    type: { label: 'Skin tone', min: 1, max: 6, step: 1, value: 2, format: (v) => TYPES[Math.round(v) - 1], when: (p) => p.mode === 'sun' },
    uv: { label: 'UV index', min: 0, max: 12, step: 1, value: 7, when: (p) => p.mode === 'sun' },
    mins: { label: 'Time in the sun each day', min: 0, max: 120, step: 5, value: 15, unit: 'min', when: (p) => p.mode === 'sun' },
    cream: { label: 'Sun cream', value: false, when: (p) => p.mode === 'sun' },
    place: { label: 'Where', value: 'tip', options: Object.entries(FIELD).map(([value, [l]]) => ({ value, label: l })), when: (p) => p.mode === 'two' },
    apart: { label: 'Distance of the points', min: 1, max: 60, step: 0.5, value: 8, digits: 1, unit: 'mm', when: (p) => p.mode === 'two' },
    temp: { label: 'Air temperature', min: 0, max: 30, step: 1, value: 24, unit: '°C', when: (p) => p.mode === 'cold' },
    coat: { label: 'Whose skin', value: 'human', options: [{ value: 'human', label: 'Your arm' }, { value: 'cat', label: 'A cat’s back' }], when: (p) => p.mode === 'cold' },
  },
  actions: { days: 'Start the holiday again', scare: 'Get a fright', reset: 'Reset' },
  readouts: { a: 'Now', b: 'Measured', c: { touch: 'Signal', sun: 'Pigment', two: 'Signal', cold: 'Heat lost' }, d: 'What it means' },
  notes: {
    plexus: { title: 'Nerve around the hair root', text: 'It winds round the hair like a hand round a stick. A very small tilt is enough.' },
    onion: { title: 'Vibration sensor', text: 'A nerve ending wrapped in up to sixty thin layers, like an onion. It feels trembling best.' },
    pigment: { title: 'Pigment cell', text: 'It makes brown grains and hands them on through its arms. Everybody has about the same number of these cells.' },
    nucleus: { title: 'Cell nucleus', text: 'It holds the genetic material. The brown grains gather above it like a parasol.' },
    fields: { title: 'One nerve, one patch', text: 'Each ring is the patch of skin watched by one nerve fibre. Two points in one patch feel like one.' },
    erector: { title: 'Hair muscle', text: 'A tiny muscle at each hair. When it tightens, it pulls the hair upright and the skin bulges.' },
    air: { title: 'Trapped air', text: 'Air between hairs hardly moves and lets little heat through.' },
  },
  anchors: ['hairTip', 'nerve', 'papilla', 'disc', 'ray', 'hurt', 'grains', 'bump', 'heat', 'fat', 'top'],
  chart: { height: 146, label: 'Signals of the touch sensors, pigment and damage over the days, or loss of heat' },

  build(s) {
    const { p } = s, B = skinBlock(s), scenes = { touch: touch(s, B), sun: sunny(s), two: two(s), cold: cold(s, B) };
    s.ground(-0.18);
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; B.root.visible = block(p); B.sensors.visible = v === 'touch'; scenes[v].start?.(); },
        what() { scenes.touch.start(); }, type() { scenes.sun.start(); }, place() { scenes.two.lay(); }, coat() { scenes.cold.dress(); },
      },
      act: {
        days() { s.set('mode', 'sun'); scenes.sun.start(); }, scare() { s.set('mode', 'cold'); scenes.cold.scare(); },
        reset() { for (const [k, v] of Object.entries({ what: 'hair', type: 2, uv: 7, mins: 15, cream: false, place: 'tip', apart: 8, temp: 24, coat: 'human' })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a block of skin ----------

// 1 unit is about half a millimetre. The front of the block is the cut; everything that matters lies on it.
const W = 3.7, ZF = 1.35, TOP = 3.45, HAIRS = [-2.45, 0.3, 2.6], LEAN = 0.62;
const wave = (x) => 2.98 + 0.085 * Math.sin(x * 7.4) + 0.03 * Math.sin(x * 3.1 + 1);
function skinBlock(s) {
  const { THREE } = s, { root, take } = own(s), rand = s.rng(5), EX = s.low ? 60 : 150, EZ = s.low ? 16 : 40;
  // Bumps rise round the hairs when their muscles pull.
  const dots = []; for (let i = 0; i < 26; i++) dots.push([rand.range(-W, W), rand.range(-ZF, ZF - 0.35)]); const spots = [...HAIRS.map((x) => [x, ZF]), ...dots];
  const lift = (x, z, e) => { let y = TOP + 0.012 * wobble(x * 5, z * 5, 1); for (const [a, b] of spots) { const d = (x - a) ** 2 + (z - b) ** 2; if (d < 0.5) y += e * 0.2 * Math.exp(-d * 16) - 0.045 * Math.exp(-d * 190); } return y; };
  const rise = (x, z) => { let b = 0; for (const [a, c] of spots) { const d = (x - a) ** 2 + (z - c) ** 2; if (d < 0.5) b += 0.2 * Math.exp(-d * 16); } return b; }, flatY = [], bumpY = [], edgeY = [], edgeB = [];
  const skinMat = s.mat('skin').clone(), topG = new THREE.PlaneGeometry(W * 2, ZF * 2, EX, EZ).rotateX(-Math.PI / 2), tp = topG.attributes.position, top = take(new THREE.Mesh(topG, skinMat)); top.castShadow = top.receiveShadow = true;
  const strip = (name, look) => { const g = new THREE.PlaneGeometry(1, 1, EX, 1), m = take(s.mesh(g, name, { side: 'double', rough: 0.7, ...look })); m.lay = (hi, lo, z = ZF) => { const q = g.attributes.position; for (let i = 0; i <= EX; i++) { const x = -W + (i / EX) * 2 * W; q.setXYZ(i, x, hi(x), z); q.setXYZ(EX + 1 + i, x, lo(x), z); } q.needsUpdate = true; g.computeVertexNormals(); return m; }; return m; };
  const horn = strip('#ead2b6'), live = strip('#dd9f82'), derm = strip('#e9b3a2').lay(wave, (x) => 1.02 + 0.09 * Math.sin(x * 2.6) + 0.05 * Math.sin(x * 6.1));
  take(s.box(W * 2, 2, ZF * 2 - 0.02, '#e9b3a2', { r: 0, at: [0, 2.0, -0.01] })); take(s.box(W * 2, 0.42, ZF * 2 - 0.02, '#dd9f82', { r: 0, at: [0, 3.2, -0.012] })); take(s.box(W * 2, 1.05, ZF * 2 - 0.02, '#efcf83', { r: 0, at: [0, 0.52, -0.01] })); void derm;
  take(s.box(W * 2 + 0.5, 0.16, ZF * 2 + 0.6, 'darkwood', { at: [0, -0.09, 0] }));
  // Fat cells, packed; collagen fibres; a row of young cells at the bottom of the outer layer.
  const fat = take(s.many('ball', 190, 'fat', { r: 0.2 })); let n = 0; for (let r = 0; n < 190 && r < 6; r++) for (let i = 0; n < 190 && i < 32; i++) { const x = -W + 0.13 + i * 0.236 + (r % 2) * 0.118, y = 0.13 + r * 0.178; if (x > W - 0.1 || y > 0.94 + 0.09 * Math.sin(x * 2.6)) continue; fat.at(n++, x + rand.range(-0.02, 0.02), y, ZF - 0.12 + rand.range(-0.03, 0.03), rand.range(0.62, 0.78)); } fat.show(n).done();
  const fibre = take(s.many(new THREE.CapsuleGeometry(0.016, 0.42, 3, 6), 150, '#f6d9cd', { cast: false })), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 150; i++) fibre.turn(i, rand.range(-W + 0.25, W - 0.25), rand.range(1.2, 2.75), ZF + 0.003, rand.range(0.6, 1.3), q.setFromEuler(e.set(0, 0, 1.57 + rand.range(-0.7, 0.7)))); fibre.done();
  const base = take(s.many('ball', 66, '#c9808a', { r: 0.058, cast: false })); for (let i = 0; i < 66; i++) { const x = -W + 0.06 + i * 0.1125; base.turn(i, x, wave(x) + 0.055, ZF + 0.01, [0.8, 1.15, 0.7], q.identity()); } base.done();
  // Vessels: a red and a blue pipe in the depth, with loops up into the bumps of the lower layer.
  const pipe = (pts, r, name) => take(s.tube(pts, r, name)); pipe([[-W, 1.28, ZF], [-2, 1.16, ZF], [-0.4, 1.0, ZF - 0.1], [1.2, 1.2, ZF], [2.6, 1.12, ZF], [W, 1.24, ZF]], 0.055, 'blood'); pipe([[-W, 1.1, ZF], [-1.8, 1.0, ZF], [-0.2, 0.9, ZF - 0.1], [1.4, 1.02, ZF], [2.8, 0.95, ZF], [W, 1.08, ZF]], 0.065, '#4f6f9c');
  for (let k = 0; k < 8; k++) { const x = -3.32 + k * 0.849; if (HAIRS.some((h) => Math.abs(h - x) < 0.18) || Math.abs(x + 1.2) < 0.2) continue; const y = wave(x) - 0.06; pipe([[x - 0.1, 1.2, ZF], [x - 0.13, 2.1, ZF + 0.01], [x - 0.05, y - 0.12, ZF + 0.01], [x, y - 0.02, ZF + 0.01], [x + 0.05, y - 0.12, ZF + 0.01], [x + 0.1, 2.0, ZF + 0.01], [x + 0.14, 1.1, ZF]], 0.017, k % 2 ? 'blood' : '#7d5d8c'); }
  // Sweat gland: a coil with a duct that winds up to a pore.
  const coil = []; for (let i = 0; i <= 60; i++) { const a = i * 0.62; coil.push([1.28 + Math.cos(a) * (0.2 - 0.0012 * i) + 0.03 * Math.sin(i), 1.62 + Math.sin(a) * 0.17 + 0.06 * Math.sin(i * 0.5), ZF + 0.02 + 0.05 * Math.sin(a * 0.5)]); } for (let i = 0; i <= 22; i++) coil.push([1.3 + 0.035 * Math.sin(i * 1.4), 1.8 + i * 0.075, ZF + 0.02]); take(s.tube(coil, 0.034, '#c98d6e', { seg: s.low ? 120 : 360 }));
  // Hairs: sheath, shaft, oil gland and the small muscle that can pull them upright.
  const hairs = HAIRS.map((x, i) => {
    const g = take(s.group(), x, TOP - 0.62, ZF), L = [2.1, 2.5, 1.9][i];
    g.add(s.loft([{ at: [0, 0.6, 0], r: 0.075 }, { at: [0, 0, 0], r: 0.09 }, { at: [0, -0.9, 0], r: 0.105 }, { at: [0, -1.12, 0], r: 0.16 }, { at: [0, -1.3, 0], r: 0.12 }], '#b9745a', { rough: 0.55 }), s.loft([{ at: [0, 0.6, 0.01], r: 0.05 }, { at: [0, 0, 0.02], r: 0.06 }, { at: [0, -0.9, 0.02], r: 0.075 }, { at: [0, -1.1, 0.03], r: 0.12 }, { at: [0, -1.2, 0.03], r: 0.09 }], '#f0d3b2', { rough: 0.6 }));
    const shaft = s.group(), segs = []; let parent = shaft; for (let k = 0; k < 6; k++) { const j = s.group(), l = (L + 0.6) / 6, r = 0.036 * (1 - k * 0.13); j.add(s.mesh(new THREE.CylinderGeometry(r * 0.87, r, l * 1.04, 10).translate(0, l / 2, 0), '#4b2f22', { rough: 0.4 })); j.position.y = k ? l : 0; parent.add(j); segs.push(j); parent = j; } shaft.position.set(0, 0, 0.05); g.add(shaft); g.add(s.mesh(new THREE.CylinderGeometry(0.036, 0.045, 1.1, 10), '#4b2f22', { at: [0, -0.52, 0.05], rough: 0.4 }));
    const gland = s.sculpt([{ ball: [0, 0, 0], r: 0.11 }, { ball: [0.12, 0.05, 0], r: 0.1 }, { ball: [0.1, -0.08, 0.02], r: 0.09 }, { ball: [0.02, 0.12, 0], r: 0.08 }, { ball: [0.2, -0.02, 0], r: 0.075 }], '#f2d684', { cell: 0.03, melt: 0.04, rough: 0.5 }); gland.position.set(-0.27, -0.08, 0.02); g.add(gland);
    const tail = s.group(); g.add(tail); return { g, x, L, segs, bulb: tail, muscle: null };
  });
  // The muscles are drawn anew as the hair turns: one end on the root, the other under the outer layer.
  for (const h of hairs) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 8), s.mat('muscle').clone()), a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = 0.75 + 0.5 * Math.cos(y * Math.PI); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } m.geometry.computeVertexNormals(); m.castShadow = true; h.muscle = take(m); }
  const A = new THREE.Vector3(), D = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let was = -1, tiltWas = '';
  const api = {
    root, take, hairs, lift, skinMat, spots,
    /** erect 0–1: how hard the hair muscles pull; bends: extra lean of each hair above the skin. */
    pose(erect, bends = [0, 0, 0]) {
      hairs.forEach((h, i) => { const tilt = -LEAN * (1 - 0.88 * erect); h.g.rotation.z = tilt; h.g.position.y = TOP - 0.62 + erect * 0.14; h.segs.forEach((j, k) => { j.rotation.z = k === 0 ? bends[i] * 0.35 : bends[i] * 0.22 - 0.035; }); A.set(-0.07, -0.74, 0.03).applyAxisAngle(new THREE.Vector3(0, 0, 1), tilt).add(h.g.position); const far = [h.x - 0.98, wave(h.x - 0.98) - 0.05, ZF + 0.04]; h.g.position.y -= 0; D.set(...far).sub(A); const len = D.length(); h.muscle.position.set((A.x + far[0]) / 2, (A.y + far[1]) / 2, ZF + 0.035); h.muscle.quaternion.setFromUnitVectors(Y, D.normalize()); const fat2 = 0.062 * (1 + 0.75 * erect); h.muscle.scale.set(fat2, len, fat2); h.end = far; });
      const key = erect.toFixed(2); if (key === tiltWas && was >= 0) return; tiltWas = key; was = erect;
      if (!flatY.length) { for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i); flatY.push(lift(x, z, 0)); bumpY.push(rise(x, z)); } for (let i = 0; i <= EX; i++) { const x = -W + (i / EX) * 2 * W; edgeY.push(lift(x, ZF, 0)); edgeB.push(rise(x, ZF)); } }
      for (let i = 0; i < tp.count; i++) tp.setY(i, flatY[i] + erect * bumpY[i]); tp.needsUpdate = true; topG.computeVertexNormals(); const hi = (x) => { const i = Math.round(((x + W) / (2 * W)) * EX); return edgeY[i] + erect * edgeB[i]; }; horn.lay(hi, (x) => hi(x) - 0.13); live.lay((x) => hi(x) - 0.13, wave, ZF + 0.001);
    },
  };
  // Nerves (yellow) and the sensors at their ends. They are lit in the touch scene only.
  const S = s.group(); root.add(S); api.sensors = S; const cord = (pts, r = 0.028) => { S.add(s.tube(pts, r, 'nerve', { rough: 0.45 })); return new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))); }, F = ZF + 0.05, trunk = [[2.2, 0.72, F], [3.1, 0.62, F], [W + 0.05, 0.6, F]];
  S.add(s.tube([[-2.6, 0.78, F - 0.02], [-1, 0.7, F], [0.8, 0.76, F], ...trunk], 0.055, 'nerve', { rough: 0.45 }));
  const lit = (name) => { const m = s.mat(name, { rough: 0.45 }).clone(); m.emissive = s.tone('accent'); m.emissiveIntensity = 0; return m; }, put = (obj, mat) => { obj.material = mat; S.add(obj); return obj; };
  const plexM = lit('nerve'), rings = []; const hx = HAIRS[1]; for (let k = 0; k < 4; k++) { const y = -0.32 - k * 0.12, m = put(s.ring(0.135, 0.02, 'nerve', { rot: [Math.PI / 2, 0, 0] }), plexM); m.position.set(0, y, 0.01); hairs[1].g.add(m); rings.push(m); } for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.45, m = s.mesh(new THREE.CapsuleGeometry(0.016, 0.5, 4, 8), 'nerve', { at: [Math.sin(a) * 0.14, -0.5, Math.cos(a) * 0.14] }); m.material = plexM; hairs[1].g.add(m); rings.push(m); }
  const meissM = lit('#f0d9a0'), meiss = s.group(); S.add(meiss); for (let k = 0; k < 7; k++) { const m = s.ball(0.075, 'nerve', { seg: 18 }); m.material = meissM; m.scale.set(1.05 - Math.abs(k - 3) * 0.1, 0.32, 0.7); m.position.set(0.012 * (k % 2 ? 1 : -1), -0.12 + k * 0.042, 0); m.rotation.z = k % 2 ? 0.2 : -0.2; meiss.add(m); } const mx = -1.2; meiss.position.set(mx, wave(mx) - 0.13, F);
  const merkM = lit('#e8a04a'), merk = [0, 1, 2, 3].map((k) => { const x = -0.62 + k * 0.115, m = s.ball(0.05, 'nerve', { seg: 18, at: [x, wave(x) - 0.03, F] }); m.material = merkM; m.scale.set(1.15, 0.42, 0.8); S.add(m); return m; }); void merk;
  const onionM = lit('#ecd6b0'), onion = s.group(); S.add(onion); for (let k = 0; k < 6; k++) { const r = 0.36 - k * 0.056, m = s.mesh(new THREE.SphereGeometry(r, 36, 20, 0, Math.PI), k % 2 ? '#d9b98a' : '#f3e4c8', { side: 'double', rough: 0.5 }); m.scale.set(1.45, 0.92, 0.22 + 0.03 * k); m.position.z = -0.02 + k * 0.012; m.material = k % 2 ? onionM : m.material; onion.add(m); } onion.add(s.capsule(0.035, 0.5, 'nerve', { rot: [0, 0, Math.PI / 2], at: [0, 0, 0.12] })); onion.position.set(-0.95, 1.3, F - 0.02);
  const free = cord([[2.05, 0.95, F], [2.0, 1.8, F], [1.92, 2.5, F], [1.95, 3.1, F]], 0.014); cord([[1.96, 2.2, F], [2.12, 2.7, F], [2.16, 3.12, F]], 0.011); cord([[1.93, 2.45, F], [1.78, 2.8, F], [1.76, 3.08, F]], 0.011); void free;
  api.organs = {
    hair: { mat: plexM, path: cord([[hx - 0.75, 2.25, F], [hx - 0.35, 1.6, F], [0.75, 1.0, F], ...trunk], 0.03), at: [hx - 0.32, 2.35, F + 0.12] },
    tap: { mat: meissM, path: cord([[mx, wave(mx) - 0.27, F], [mx - 0.06, 2.2, F], [mx - 0.42, 1.4, F], [-1.4, 0.8, F], [0.8, 0.8, F], ...trunk], 0.026), at: [mx, wave(mx) - 0.1, F + 0.08] },
    press: { mat: merkM, path: cord([[-0.44, wave(-0.44) - 0.07, F], [-0.42, 2.3, F], [-0.2, 1.5, F], [0.3, 0.86, F], ...trunk], 0.026), at: [-0.44, wave(-0.44) - 0.02, F + 0.08] },
    buzz: { mat: onionM, path: cord([[-0.52, 1.28, F], [-0.1, 1.08, F], [0.5, 0.84, F], ...trunk], 0.03), at: [-0.95, 1.38, F + 0.1] },
  };
  s.anchor('plexus', () => root.visible && S.visible && api.organs.hair.at); s.anchor('onion', () => root.visible && S.visible && api.organs.buzz.at); s.anchor('papilla', () => root.visible && S.visible && api.organs.tap.at); s.anchor('disc', () => root.visible && S.visible && api.organs.press.at); s.anchor('nerve', () => root.visible && S.visible && [2.7, 0.68, F + 0.05]); s.anchor('fat', () => root.visible && [-2.4, 0.45, F + 0.05]);
  s.anchor('erector', () => root.visible && !S.visible && hairs[1].muscle.position); s.anchor('bump', () => root.visible && [HAIRS[1] + 0.13, lift(HAIRS[1] + 0.05, ZF, was) + 0.01, ZF]); s.anchor('top', () => root.visible && [-1.4, TOP - 0.05, ZF]);
  const tip = new THREE.Vector3(); api.tipOf = (i, k = 5) => { hairs[i].segs[k].updateWorldMatrix(true, false); return hairs[i].segs[k].localToWorld(tip.set(0, 0.2, 0)); };
  s.anchor('hairTip', () => root.visible && api.tipOf(1, 4));
  s.label('outer skin', () => root.visible && [W + 0.02, 3.2, ZF], { side: 'right', plain: true }); s.label('inner skin', () => root.visible && [W + 0.02, 2.1, ZF], { side: 'right', plain: true }); s.label('fat', () => root.visible && api.sensors.visible && [-W - 0.02, 0.45, ZF], { side: 'left', plain: true });
  return api;
}

// ---------- 1. touch ----------

const FIBRES = [['hair', 'hair root'], ['tap', 'light touch'], ['press', 'pressure'], ['buzz', 'vibration']];
function touch(s, B) {
  const { p, THREE } = s, { root, take } = own(s);
  const finger = take(s.sculpt([{ limb: [[0, 0.3, 0], [0, 2.4, 0]], r: [0.36, 0.42] }, { ball: [0, 0.32, 0], r: [0.36, 0.34, 0.36] }], 'skin', { cell: 0.06, melt: 0.1 })); finger.add(s.ball(0.24, '#f0cdb8', { at: [0, 0.6, 0.22], rough: 0.3 })); finger.children[0].scale.set(1, 1.35, 0.72);
  const stick = take(s.cyl(0.045, 1.9, 'accent', { rot: [0, 0, Math.PI / 2 - 0.12] })), ball = take(balloon(s, { r: 0.85, name: 'red' })), phone = take(s.group(s.box(1.5, 0.12, 0.8, 'black', { r: 0.05 }), s.box(1.36, 0.02, 0.7, '#87b4cf', { at: [0, 0.066, 0], glow: 0.2 })));
  const plus = [0, 1, 2, 3, 4, 5, 6].map((i) => s.label(i < 3 ? '+' : '−', () => root.visible && p.what === 'balloon' && (i < 3 ? B.tipOf(i, 5) : [ball.position.x - 0.55 + (i - 3) * 0.36, ball.position.y + 0.42 + 0.1 * ((i - 4.5) ** 2), 0.5]), { side: 'center', tone: i < 3 ? 'hot' : 'cold', plain: true })); void plus;
  const sparks = take(s.many('ball', 48, 'hot', { r: 0.066, cast: false })), run = [], v = new THREE.Vector3();
  const st = Object.fromEntries(FIBRES.map(([k]) => [k, { charge: 0, rate: 0, spikes: [] }])); let time = 0, clock = 0, was = { x: 0, a: 0 };
  /** What the object does at time t: x how far the skin is pushed in (mm), hair: lean of the middle hair (rad), f: trembling (Hz). */
  const stimulus = (t) => { const u = t % 4; if (p.what === 'hair') return { x: 0, hair: -0.75 * smooth(u, 0.4, 1.3) * (1 - smooth(u, 2.6, 2.75)), f: 0 }; if (p.what === 'balloon') { const n = 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 5); return { x: 0, hair: 0.5 * n, near: n, f: 0 }; } if (p.what === 'tap') { const w = t % 1.4; return { x: 0.5 * Math.max(0, Math.sin((clamp(w, 0.2, 0.55) - 0.2) * 8.98)), hair: 0, f: 0 }; } if (p.what === 'press') return { x: 0.75 * smooth(u, 0.4, 0.7) * (1 - smooth(u, 3.2, 3.5)), hair: 0, f: 0 }; const on = u < 2.6 ? 1 : 0; return { x: 0.3, hair: 0, f: on * 200 }; };
  return {
    root, start() { time = 0; for (const q of Object.values(st)) { q.spikes = []; q.charge = 0; } run.length = 0; },
    update(dt, t) {
      time += dt; const a = stimulus(time), speed = Math.abs(a.x - was.x) / Math.max(dt, 1e-3), swing = Math.abs(a.hair - was.a) / Math.max(dt, 1e-3); was = { x: a.x, a: a.hair };
      B.pose(p.what === 'balloon' ? 0.1 * a.near : 0, p.what === 'balloon' ? [0.2 * a.near, 0.36 * a.near, 0.75 * a.near] : [0, a.hair, 0]);
      // Impulses per second of the four kinds of nerve: two answer to change only, one to lasting pressure, one to fast trembling.
      st.hair.rate = Math.min(90, swing * 65); st.tap.rate = Math.min(80, speed * 26) + (a.f ? 6 : 0); st.press.rate = p.what === 'hair' || p.what === 'balloon' ? 0 : a.x * 62 + Math.min(40, speed * 6); st.buzz.rate = a.f ? 95 : Math.min(30, speed * 5);
      for (const [k, q] of Object.entries(st)) { q.charge += q.rate * dt; if (q.rate < 0.5) q.charge = Math.min(q.charge, 0.9); let made = 0; while (q.charge >= 1) { q.charge -= 1; q.spikes.push(time - dt * (made++ / 5)); } while (q.spikes.length && time - q.spikes[0] > 8) q.spikes.shift(); q.seen = (q.seen || 0) + made; if (q.seen >= 7 || (made && time - (q.last || -9) > 0.35)) { q.seen = 0; q.last = time; if (run.length < 48) run.push({ k, u: 0 }); } B.organs[k].mat.emissiveIntensity += (clamp(q.rate / 60, 0, 1) * 0.75 - B.organs[k].mat.emissiveIntensity) * Math.min(1, dt * 9); }
      for (let i = run.length - 1; i >= 0; i--) { run[i].u += dt * 0.95; if (run[i].u > 1) run.splice(i, 1); } for (let i = 0; i < 48; i++) { if (!run[i]) { sparks.hide(i); continue; } B.organs[run[i].k].path.getPointAt(run[i].u, v); sparks.at(i, v.x, v.y, v.z + 0.02); } sparks.done();
      finger.visible = p.what === 'tap' || p.what === 'press'; stick.visible = p.what === 'hair'; ball.visible = p.what === 'balloon'; phone.visible = p.what === 'buzz'; const touchX = -0.95; if (finger.visible) finger.position.set(touchX, TOP + 0.02 + 0.55 * (a.x > 0.02 ? 0 : 1) * 1 - a.x * 0.16, ZF - 0.42);
      if (stick.visible) { const q = B.tipOf(1, 3); const r = smooth(time % 4, 2.6, 2.9) * (1 - smooth(time % 4, 3.6, 4)); stick.position.set(q.x - 0.98 - r * 0.4 - 0.5 * (1 - smooth(time % 4, 0, 0.4)) * 0, q.y + 0.12 + r * 0.2, ZF + 0.06); }
      if (ball.visible) ball.position.set(1.35, TOP + 1.05 + 1.2 * (1 - a.near), -0.35); if (phone.visible) phone.position.set(-0.9 + 0.012 * Math.sin(t * 90) * (a.f ? 1 : 0), TOP + 0.09, 0.45);
      if ((clock += dt) < 0.1) return; clock = 0; const best = FIBRES.reduce((m, [k]) => (st[k].rate > st[m].rate ? k : m), 'hair'), rate = st[best].rate;
      s.read('a', { hair: a.hair < -0.05 ? 'The stick bends one hair' : 'The hair is free', balloon: 'The charged balloon pulls the hairs', tap: a.x > 0.02 ? 'Tap' : 'Between two taps', press: a.x > 0.5 ? 'The finger rests on the skin' : 'No contact', buzz: a.f ? 'The phone buzzes 200 times a second' : 'The phone lies still' }[p.what]); s.read('b', p.what === 'hair' || p.what === 'balloon' ? `The hair leans ${fmt(Math.abs(a.hair) * 57)}° further` : `The skin is pushed in ${fmt(a.x, 1)} mm`); s.read('c', rate < 3 ? 'All nerves are quiet' : `Most from the ${FIBRES.find(([k]) => k === best)[1]} nerve: ${fmt(rate)} a second`); s.read('d', { hair: 'It answers to movement, not to a bent hair at rest', balloon: 'Hair moves long before the balloon touches the skin', tap: 'Touch nerves fire when the skin moves', press: 'The pressure nerve keeps firing as long as you press', buzz: 'Only the onion-like sensor can follow such fast trembling' }[p.what]);
    },
    chart(ctx, w, h, c) {
      const X = 92, W2 = w - X - 14, H = (h - 24) / 4; FIBRES.forEach(([k, name], i) => { const y = 6 + i * H; label(ctx, name, X - 10, y + H * 0.66, { color: st[k].rate > 5 ? c.ink : c.muted, size: 12, align: 'right' }); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, y + H - 4.5); ctx.lineTo(X + W2, y + H - 4.5); ctx.stroke(); ctx.strokeStyle = c.accent; ctx.lineWidth = 1.2; ctx.beginPath(); for (const q of st[k].spikes) { const x = X + W2 * (1 - (time - q) / 8); ctx.moveTo(x, y + H - 5); ctx.lineTo(x, y + 5); } ctx.stroke(); });
      label(ctx, 'each line is one nerve impulse, last 8 seconds', w - 14, h - 5, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. in the sun ----------

const pigmentOf = (type) => 0.03 + ((type - 1) / 5) * 0.9; // 0 = none, 1 = the darkest skin
const natural = (M) => 3.4 * Math.exp(1.35 * M); // how many times less UV reaches the lower cells (Brenner & Hearing 2008)
const burnDose = (M) => 200 * Math.exp(1.79 * (M - 0.03)); // joules per m² that redden the skin

function sunny(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(19), CX = -0.75, COL = 11, CW = 0.6, Y0 = 0.62, Z = 0.5, x0 = CX - ((COL - 1) / 2) * CW;
  take(s.box(7.4, 0.16, 2.1, 'darkwood', { at: [CX, -0.09, 0] })); take(s.extrude([[CX - 3.4, 0], [CX + 3.4, 0], ...Array.from({ length: 35 }, (_, i) => [CX + 3.4 - (i / 34) * 6.8, Y0 - 0.06 + 0.05 * Math.sin(i * 1.1)])], 1.3, '#e9b3a2', { rough: 0.7 }));
  // Living cells in four rows, flatter towards the top, and dead flakes above them.
  const ROW = [[0.62, 0.5], [0.52, 0.56], [0.44, 0.6], [0.34, 0.62]], cells = [], cellG = s.box(1, 1, 1, 'white', { r: 0.13 }).geometry, mesh = take(s.many(cellG, 44, '#ecb7a0', { rough: 0.5 })), q0 = new THREE.Quaternion();
  let y = Y0; ROW.forEach(([h, w], r) => { for (let i = 0; i < COL; i++) { const x = x0 + i * CW + (r % 2 ? 0.14 : -0.1) + rand.range(-0.02, 0.02); cells.push({ x, y: y + h / 2, h, r, dmg: 0 }); mesh.turn(cells.length - 1, x, y + h / 2, 0, [CW * 0.955, h * 0.94, 1.25], q0); } y += h; }); mesh.done(); const HORN = y;
  const flakes = take(s.many(cellG, 60, '#e8cfb4', { rough: 0.75 })); for (let i = 0; i < 60; i++) { const r = Math.floor(i / 12), k = i % 12; flakes.turn(i, x0 - 0.35 + k * 0.62 + (r % 2) * 0.3, HORN + 0.05 + r * 0.082, rand.range(-0.03, 0.03), [0.66, 0.06, 1.24 - r * 0.02], q0.setFromEuler(new THREE.Euler(0, 0, rand.range(-0.05, 0.05)))); } flakes.done();
  const nuclei = take(s.many('ball', 44, '#7f5fa3', { r: 0.13, rough: 0.35 })); cells.forEach((c, i) => nuclei.turn(i, c.x, c.y - 0.03, 0.6, [1.05, c.r === 3 ? 0.62 : 0.95, 0.7], q0.identity())); nuclei.done();
  // Two pigment cells at the bottom, with arms between their neighbours.
  const makers = [x0 + 2.5 * CW, x0 + 7.5 * CW].map((x, k) => { const m = k ? -1 : 1, arm = (pts, r) => pts.slice(1).map((q, i) => ({ limb: [pts[i], q], r: [r * (1 - i * 0.22), r * (1 - (i + 1) * 0.22)] })); return take(s.sculpt([{ ball: [0, 0, 0], r: [0.2, 0.24, 0.16] }, ...arm([[0, 0.1, 0], [-0.08 * m, 0.55, 0.02], [-0.02 * m, 0.95, 0.03], [-0.14 * m, 1.3, 0.03]], 0.075), ...arm([[0.1, 0.05, 0], [0.38, 0.38, 0.03], [0.55, 0.62, 0.04], [0.56, 1.0, 0.04]], 0.07), ...arm([[-0.1, 0.05, 0], [-0.4, 0.34, 0.03], [-0.62, 0.62, 0.04], [-0.66, 0.96, 0.04]], 0.07), ...arm([[0.14, -0.06, 0], [0.55, 0.02, 0.03], [0.95, 0.24, 0.04]], 0.06), ...arm([[-0.14, -0.06, 0], [-0.55, 0.02, 0.03], [-0.95, 0.22, 0.04]], 0.06)], '#5f8f93', { cell: 0.036, melt: 0.09, rough: 0.4 }), x, Y0 + 0.24, 0.66); });
  // Brown grains: a cap over every nucleus, and some on their way through the arms.
  const G = 44 * 11, grains = take(s.many('ball', G + 40, '#3d2214', { r: 0.034, cast: false, rough: 0.5 })), cap = Array.from({ length: G }, (_, i) => { const k = i % 11, a = Math.PI * (0.12 + 0.76 * (((k * 7) % 11) / 10)), r = 0.175 + 0.035 * (k % 3); return [Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.9, 0.04 * Math.sin(k * 3)]; });
  const RAYS = 26, rays = take(s.many(new THREE.CapsuleGeometry(0.02, 0.3, 4, 8), RAYS, 'violet', { glow: 0.1, cast: false })), R = Array.from({ length: RAYS }, () => ({ on: false })), dir = new THREE.Vector3(0.28, -1, 0).normalize(), qr = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), marks = take(s.many('ball', 44, 'bad', { r: 0.055, cast: false, glow: 0.4 }));
  const disc = take(sunModel(s, { r: 0.55 }), -3.5, 5.0, -0.8), film = take(s.box(6.9, 0.07, 1.3, 'white', { opacity: 0.75, at: [CX, HORN + 0.5, 0] }));
  // The arm that shows the colour of the whole.
  const flesh = s.mat('skin').clone(), arm = take(hand(s, { size: 2.6, skin: flesh })); arm.curl(0.12); arm.rotation.set(-0.15, -0.35, Math.PI); arm.position.set(4.05, 0.85, 0); take(s.cyl(0.7, 0.14, 'darkwood', { at: [4.05, -0.09, 0] })); take(s.cyl(0.05, 0.9, 'steel', { at: [4.05, 0.4, 0] }));
  const ramp = TONES.map((t) => new THREE.Color(t)), mix = new THREE.Color(), tone = (M, out) => { const k = clamp(M / 0.93, 0, 1) * 5, i = Math.min(4, Math.floor(k)); return out.lerpColors(ramp[i], ramp[i + 1], k - i); }, RED = new THREE.Color('#d9483a');
  let day = 0, M = pigmentOf(2), signal = 0, harm = 0, burn = 0, clock = 0, hist = [], hurtAt = null, rayAt = null, lastDay = -1; const v = new THREE.Vector3();
  const start = () => { day = 0; M = pigmentOf(p.type); signal = 0; harm = 0; burn = 0; hist = []; cells.forEach((c) => { c.dmg = 0; }); };
  s.anchor('pigment', () => root.visible && [makers[0].position.x - 0.02, makers[0].position.y + 0.05, 0.85]); s.anchor('nucleus', () => root.visible && [cells[5].x, cells[5].y - 0.04, 0.72]); s.anchor('ray', () => root.visible && (rayAt || [CX - 0.6, HORN + 0.9, 0.4])); s.anchor('hurt', () => root.visible && (hurtAt || [cells[38].x, cells[38].y, 0.72])); s.anchor('grains', () => root.visible && [cells[16].x + 0.02, cells[16].y + 0.13, 0.74]);
  s.label('dead flakes', () => root.visible && [CX - 3.2, HORN + 0.45, 0.6], { side: 'top', plain: true }); s.label('living cells', () => root.visible && [CX - 3.45, HORN - 0.9, 0.6], { side: 'left', plain: true });
  return {
    root, start,
    update(dt, t) {
      const step = dt / 2.6; day += step; const hour = (day % 1) * 24, shining = hour > 2 && hour < 14, dose = p.uv * 0.025 * p.mins * 60 * (p.cream ? 1 / 15 : 1); // joules per m² a day, weighted for sunburn
      const M0 = pigmentOf(p.type), through = 1 / natural(M), now = shining ? step * 2 : 0; // the day's dose arrives in half a day of model time
      harm += dose * through * now * 0.012; harm *= Math.exp(-step / 1.3); signal += (dose / burnDose(M)) * now; signal *= Math.exp(-step / 4); burn += ((dose / burnDose(M) > 1 ? 1 : 0) * now * 1.6); burn *= Math.exp(-step / 1.6); burn = Math.min(1, burn);
      const goal = M0 + 0.24 * (1 - Math.exp(-signal * 0.75)) * (0.35 + 0.65 * smooth(M0, 0.02, 0.3)); M += (goal - M) * (step / (goal > M ? 3 : 9));
      const power = clamp((p.uv * Math.min(1, p.mins / 20)) / 12, 0, 1); disc.position.set(-3.5, 5.0, -0.8); disc.scale.setScalar(shining ? 1 : 0.82); film.visible = p.cream;
      rayAt = null; R.forEach((r, i) => {
        if (!r.on) { if (shining && i / RAYS < power * 1.05 && rand() < dt * 3) { r.on = true; r.y = HORN + rand.range(1.6, 2.4); r.x = CX + rand.range(-3.2, 3) - 0.28 * (r.y - HORN); const c = cells[Math.floor(rand() * 44)]; r.end = p.cream && rand() < 0.93 ? HORN + 0.5 : rand() < 1 - 1 / 3.4 ? HORN + rand.range(-0.5, 0.35) : rand() < 1 - 3.4 / natural(M) || rand() < 0.35 ? c.y + 0.16 : c.y; r.c = r.end === c.y ? c : null; if (r.end <= c.y + 0.17) r.x = c.x - 0.28 * (r.y - r.end); } else { rays.hide(i); return; } }
        r.y -= dt * 2.6; r.x += dt * 2.6 * 0.28; if (r.y <= r.end) { r.on = false; if (r.c) r.c.dmg = 1; rays.hide(i); return; } rays.turn(i, r.x, r.y, 0.68, 1, qr); if (!rayAt && r.y > HORN + 0.3 && r.y < HORN + 1.6) rayAt = [r.x, r.y, 0.68]; }); rays.done();
      hurtAt = null; cells.forEach((c, i) => { if (c.dmg > 0) { c.dmg -= dt / 5.5; if (c.dmg > 0.15 && c.r > 1 && Math.abs(c.x - CX) < 2.4) hurtAt ??= [c.x, c.y - 0.03, 0.74]; } if (c.dmg > 0) marks.at(i, c.x + 0.03, c.y - 0.03, 0.7, 0.5 + 0.7 * c.dmg); else marks.hide(i); }); marks.done();
      const shown = M * 11 * 0.95 + 0.4; for (let i = 0; i < G; i++) { const c = cells[Math.floor(i / 11)], k = i % 11, less = c.r * 0.35; if (k + 0.5 > shown * (1 - less * 0.28)) { grains.hide(i); continue; } const [a, b, z] = cap[i]; grains.at(i, c.x + a, c.y - 0.03 + b * (c.r === 3 ? 0.7 : 1), 0.67 + z); }
      const busy = clamp(4 + signal * 12 + M * 14, 0, 40); for (let i = 0; i < 40; i++) { if (i > busy) { grains.hide(G + i); continue; } const m = makers[i % 2], u = (t * 0.16 + i * 0.137) % 1, W3 = [[0, 0], [[-0.08, 0.55], [0.38, 0.38], [-0.4, 0.34], [0.55, 0.02], [-0.55, 0.02]][i % 5], [[-0.02, 0.95], [0.55, 0.62], [-0.62, 0.62], [0.95, 0.24], [-0.95, 0.22]][i % 5]], a = u * 2, k = Math.min(1, Math.floor(a)), f = a - k, s1 = i % 2 && i % 5 === 0 ? -1 : 1; grains.at(G + i, m.position.x + lerp(W3[k][0], W3[k + 1][0], f) * s1, m.position.y + lerp(W3[k][1], W3[k + 1][1], f), 0.66 + 0.15 * (1 - u * 0.55), 0.9); } grains.done();
      tone(M, mix).lerp(RED, 0.42 * burn); flesh.color.copy(mix).multiplyScalar(1.02);
      if ((clock += dt) < 0.12) return; clock = 0; if (hist.length === 0 || day - hist.at(-1)[0] > 0.08) hist.push([day, (M - M0) / 0.24, harm]); if (day > 21) start(); void lastDay;
      const limit = p.uv ? (burnDose(M) / (p.uv * 0.025)) / 60 * (p.cream ? 15 : 1) : Infinity; s.read('a', `Day ${fmt(Math.floor(day) + 1)}${!p.uv || !p.mins ? ', out of the sun' : shining ? ', in the sun' : ', in the shade'}`); s.read('b', Number.isFinite(limit) ? (limit > 600 ? 'No sunburn on this day' : `Sunburn after about ${fmt(Math.round(limit / 5) * 5 || 5)} minutes`) : 'No UV, no sunburn'); s.read('c', `${fmt((M / M0) * 100)} % of what it was`); s.read('d', burn > 0.25 ? 'Burnt: cells die and the skin peels' : harm > 0.55 ? 'Many hits in the genetic material' : harm > 0.12 ? 'Some hits; most are repaired within a day or two' : 'Hardly any hits');
    },
    chart(ctx, w, h, c) {
      const m = plot(ctx, { x: 58, y: 10, w: w - 74, h: h - 34, series: [{ data: hist.map(([a, , d]) => [a, Math.min(1.4, d)]), color: c.bad, width: 2 }, { data: hist.map(([a, b]) => [a, b * 1.3]), color: c.warn, width: 2.5 }], xmin: 0, xmax: 21, ymin: 0, ymax: 1.45, c, grid: 2 }); void m;
      label(ctx, 'much', 52, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'none', 52, h - 25, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'extra pigment', w - 18, 22, { color: c.warn, size: 12, align: 'right' }); label(ctx, 'damage not yet repaired', w - 18, 38, { color: c.bad, size: 12, align: 'right' }); label(ctx, 'days, 0 to 21', w - 18, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. two points ----------

function two(s) {
  const { p, THREE } = s, { root, take } = own(s), U = 0.1; // 1 unit = 10 mm of skin
  take(table(s, { w: 9, d: 5.4, h: 0.16 }), 0, -0.02, 0); const slab = take(s.box(7.4, 0.36, 3.7, 'skin', { r: 0.12, at: [0, 0.17, 0] })); void slab;
  const N = 620, rings = take(s.many(new THREE.TorusGeometry(1, 0.045, 6, s.low ? 16 : 32).rotateX(-Math.PI / 2), N, 'nerve', { cast: false })), fills = take(s.many(new THREE.CylinderGeometry(1, 1, 0.01, s.low ? 14 : 28), N, 'accent', { cast: false, opacity: 0.8 })), q0 = new THREE.Quaternion(); let F = [];
  const pin = () => { const g = take(s.group(s.cone(0.05, 0.5, 'steel', { rot: [Math.PI, 0, 0], at: [0, 0.25, 0] }), s.cyl(0.05, 1.3, 'steel', { at: [0, 1.12, 0] }))); return g; }, pins = [pin(), pin()], bar = take(s.box(1, 0.12, 0.16, 'accent', { r: 0.03 })), knobs = [take(s.cyl(0.11, 0.24, 'darkwood')), take(s.cyl(0.11, 0.24, 'darkwood'))];
  const wires = [0, 1].map(() => { const r = s.rope(14, 'nerve', { r: 0.03 }); take(r.bodies.mesh); take(r.joints.mesh); return r; }), sparks = take(s.many('ball', 12, 'hot', { r: 0.075, cast: false }));
  const verdict = s.label('', () => root.visible && [0, 2.55, 0], { side: 'top' }), size = s.label('', () => root.visible && bar.visible && [0, 1.72, 0.1], { side: 'top' });
  s.anchor('fields', () => root.visible && F.length && [F[Math.floor(F.length * 0.62)][0], 0.37, F[Math.floor(F.length * 0.62)][1]]);
  let clock = 0, felt = 2;
  return {
    root, start() { this.lay(); },
    lay() { // patches half as wide as the distance that people can just tell apart
      const d = FIELD[p.place][1] * U * 0.5, reach = p.place === 'tip' ? 1.45 : 9; F = []; const row = d * 0.866; for (let r = -Math.floor(1.7 / row); r <= 1.7 / row; r++) for (let i = -Math.ceil(3.6 / d); i <= 3.6 / d; i++) { const x = (i + (r & 1 ? 0 : 0.5)) * d, z = r * row; if (Math.abs(x) < 3.65 - d * 0.35 && Math.abs(z) < 1.8 - d * 0.35 && Math.hypot(x, z) < reach && F.length < N) F.push([x, z]); } F.d = d;
      for (let i = 0; i < N; i++) if (F[i]) rings.turn(i, F[i][0], 0.362, F[i][1], [d * 0.47, 1, d * 0.47], q0); else rings.hide(i); rings.done();
    },
    update(dt, t) {
      const half = (p.apart * U) / 2, press = 0.5 + 0.5 * Math.sin(t * 2.2), y = 0.35 + 0.3 * Math.max(0, -Math.cos(t * 1.1)) ** 0.5 * 0; pins.forEach((g, i) => { g.position.set((i ? 1 : -1) * half, y, 0); knobs[i].position.set((i ? 1 : -1) * half, 1.95, 0); }); bar.scale.x = Math.max(0.2, half * 2 + 0.3); bar.position.set(0, 1.74, 0);
      const hit = [-half, half].map((x) => F.reduce((b, q, i) => ((q[0] - x) ** 2 + q[1] ** 2 < (F[b][0] - x) ** 2 + F[b][1] ** 2 - 1e-9 ? i : b), 0)), gap = Math.abs(F[hit[0]][0] - F[hit[1]][0]); felt = gap > F.d * 1.5 ? 2 : 1; const d = F.d;
      for (let i = 0; i < N; i++) { if (hit.includes(i)) fills.turn(i, F[i][0], 0.366, F[i][1], [d * 0.45, 1, d * 0.45], q0); else fills.hide(i); } fills.done();
      const end = [4.6, 1.5, -1.5]; wires.forEach((w, k) => { const a = F[hit[k]], pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, sx = lerp(a[0], end[0], u), sz = lerp(a[1] - d * 0.45, end[2], Math.min(1, u * 1.6)), sy = 0.37 + (end[1] - 0.37) * u * u + 0.0 * k; pts.push([sx, sy, sz - 0.12 * k * u]); } w.set(pts); w.pts = pts; w.show(true); }); if (hit[0] === hit[1]) wires[1].show(false);
      for (let i = 0; i < 12; i++) { const k = i % 2, u = (t * 0.7 + Math.floor(i / 2) / 6) % 1, a = u * 14, j = Math.min(13, Math.floor(a)), P = wires[k].pts; if (k && hit[0] === hit[1]) { sparks.hide(i); continue; } sparks.at(i, lerp(P[j][0], P[j + 1][0], a - j), lerp(P[j][1], P[j + 1][1], a - j) + 0.03, lerp(P[j][2], P[j + 1][2], a - j)); } sparks.done(); void press;
      if ((clock += dt) < 0.1) return; clock = 0; verdict.set(felt === 2 ? 'You feel two points' : 'You feel one point'); size.set(`${fmt(p.apart, 1)} mm`);
      s.read('a', `${FIELD[p.place][0]}, points ${fmt(p.apart, 1)} mm apart`); s.read('b', `One nerve watches about ${fmt(F.d * 10, 1)} mm of skin`); s.read('c', felt === 2 ? 'Two separate nerves fire, with a silent one between' : hit[0] === hit[1] ? 'Only one nerve fires' : 'Two neighbours fire: it feels like one spot'); s.read('d', felt === 2 ? 'Two points' : 'One point');
    },
    chart(ctx, w, h, c) {
      const X = 88, W2 = w - X - 70, H = (h - 26) / 4; Object.entries(FIELD).forEach(([k, [name, d]], i) => { const y = 8 + i * H; label(ctx, name, X - 10, y + H * 0.55, { color: k === p.place ? c.ink : c.muted, size: 12, align: 'right' }); ctx.fillStyle = k === p.place ? c.accent : c.rule; ctx.fillRect(X, y + 3, (W2 * d) / 60, H - 10); label(ctx, `${fmt(d, d < 5 ? 1 : 0)} mm`, X + (W2 * d) / 60 + 8, y + H * 0.55, { color: c.muted, size: 12 }); });
      const x = X + (W2 * p.apart) / 60; ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x, h - 20); ctx.stroke(); label(ctx, 'smallest distance felt as two; red: your points', w - 12, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 4. goosebumps ----------

function cold(s, B) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(27), therm = take(thermometer(s, { h: 2.6, name: 'cold' }), -4.75, -0.1, 0.6); s.label('air', () => root.visible && [-4.75, 2.65, 0.6], { side: 'top', plain: true });
  // Small hairs on the rest of the arm, or the dense fur of a cat.
  const thin = new THREE.ConeGeometry(0.028, 1, 6, 5).translate(0, 0.5, 0); { const a = thin.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + 0.1 * a.getY(i) ** 2); thin.computeVertexNormals(); }
  const FUR = s.low ? 420 : 1100, fur = take(s.many(thin, FUR, '#8a7060', { rough: 0.7 })), few = take(s.many(thin, 26, '#4b2f22', { rough: 0.5 })), P = Array.from({ length: FUR }, (_, i) => ({ x: rand.range(-W, W), z: i < FUR * 0.16 ? ZF - rand() * 0.12 : rand.range(-ZF, ZF), l: rand.range(0.85, 1.12), a: rand.range(-0.12, 0.12), k: rand() })); P.forEach((q, i) => fur.tint(i, new THREE.Color('#6f5847').lerp(new THREE.Color('#c9ab8c'), (0.5 + 0.5 * Math.sin(q.x * 2.4 + 0.5)) * 0.8 + q.k * 0.2)));
  const air = take(s.many('ball', 130, 'cold', { r: 0.045, cast: false })), Q = Array.from({ length: 130 }, () => ({ x: rand.range(-W, W), y: rand(), z: rand.range(-ZF, ZF + 0.25), v: rand.range(0.8, 1.6), f: rand() * 6 }));
  const heat = [-2.9, -1.15, 1.35, 3.1].map(() => { const a = s.arrow('hot', { r: 0.075 }); take(a); return a; }), layer = take(s.box(W * 2, 1, ZF * 2, 'sky', { opacity: 0.1, cast: false, r: 0 }));
  let erect = 0, scare = 0, clock = 0, depth = 0.2, loss = 0, odd = false; const q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  s.anchor('air', () => root.visible && [-0.75, TOP + depth * 0.55 + 0.1, ZF]); s.anchor('heat', () => root.visible && heat[2].visible && heat[2].tip);
  const muscleTag = s.label('hair muscle', () => root.visible && [B.hairs[1].muscle.position.x - 0.15, B.hairs[1].muscle.position.y + 0.05, ZF + 0.1], { side: 'left', plain: true }); void muscleTag;
  /** Watts through a square metre: skin at 33 °C, hairs with the air trapped in them (0.042 W/(m·K), like wool; still air alone has about 0.025), then the moving air outside. */
  const lossOf = (T, e, cat) => { const mm = cat ? lerp(9, 20, e) : lerp(0.3, 0.5, e), skinT = 33 - (cat ? 0 : 0); return (skinT - T) / (mm / 1000 / 0.042 + 0.11); };
  return {
    root, dress() { const cat = p.coat === 'cat'; B.hairs.forEach((h) => { h.g.visible = h.muscle.visible = true; h.segs[0].visible = true; }); fur.mesh.visible = cat; few.mesh.visible = !cat; B.skinMat.color.copy(s.tone(cat ? '#d8b9a6' : 'skin')); }, start() { this.dress(); }, scare() { scare = 9; },
    update(dt, t) {
      const cat = p.coat === 'cat'; scare = Math.max(0, scare - dt); const want = Math.max(smooth(18 - p.temp, 0, 10), scare > 0 ? 1 : 0), shiver = s.calm ? 0 : 0.03 * want * Math.sin(t * 40) * (p.temp < 8 ? 1 : 0); erect += (want - erect) * Math.min(1, dt * 1.7); B.pose(erect, [shiver, shiver, shiver]);
      const len = cat ? 1.75 : 1.5, tilt = lerp(cat ? 1.12 : 0.95, 0.1, erect); if (cat) { if ((odd = !odd)) P.forEach((q, i) => fur.turn(i, q.x, B.lift(q.x, Math.min(q.z, ZF), erect * 0.6) - 0.03, q.z, [1.1, len * q.l, 1.1], q0.setFromEuler(e0.set(q.a, 0, -(tilt + q.a + 0.03 * Math.sin(t * 1.3 + q.x * 2)))))); fur.done(); } else { for (let i = 0; i < 26; i++) { const [x, z] = B.spots[i + 3]; few.turn(i, x, B.lift(x, z, erect) - 0.04, z, [1.3, len * (0.8 + 0.02 * i), 1.3], q0.setFromEuler(e0.set(0.03 * (i % 5), 0, -tilt))); } few.done(); }
      depth = cat ? len * Math.cos(tilt) + 0.12 : 0.07 + 0.06 * erect; layer.scale.y = depth; layer.position.y = TOP + depth / 2; layer.visible = cat;
      // Dots of air: calm between dense hairs, blown along above them.
      Q.forEach((q, i) => { const Y = TOP + 0.08 + q.y * 2.9, still = Y < TOP + depth; q.x += dt * (still ? 0.05 : q.v * 1.4); if (q.x > W + 0.8) q.x -= 2 * W + 1.6; air.at(i, q.x + (still ? 0.04 * Math.sin(t + q.f) : 0), Y + 0.05 * Math.sin(t * 1.5 + q.f), q.z); }); air.done();
      loss = lossOf(p.temp, erect, cat); heat.forEach((a, i) => { const x = [-2.9, -1.15, 1.35, 3.1][i], y = TOP + 0.05 + (cat ? depth : 0); a.set([x, y, ZF + 0.16], [x, y + Math.max(0.03, loss / 190) + 0.03 * Math.sin(t * 3 + i), ZF + 0.16]); }); therm.set(clamp((p.temp + 5) / 45, 0, 1));
      if ((clock += dt) < 0.1) return; clock = 0; const flat = lossOf(p.temp, 0, cat), save = 1 - loss / Math.max(1e-6, flat); s.read('a', scare > 0 ? 'A fright: every hair muscle gets a signal' : erect > 0.5 ? 'Hair muscles pulled tight' : erect > 0.06 ? 'The muscles begin to pull' : 'Hair muscles relaxed'); s.read('b', `Hairs stand at ${fmt(90 - tilt * 57.3)}°, ${cat ? `${fmt(lerp(9, 20, erect))} mm of fur and still air` : 'too few to hold the air'}`); s.read('c', `${fmt(loss)} watts per square metre`); s.read('d', erect < 0.1 ? 'Skin at rest' : `Raising the hairs saves ${fmt(save * 100)} % of the heat`);
    },
    chart(ctx, w, h, c) {
      const cat = p.coat === 'cat', line = (k, C) => Array.from({ length: 31 }, (_, T) => [T, lossOf(T, k, C)]), m = plot(ctx, { x: 58, y: 10, w: w - 168, h: h - 34, series: [{ data: line(0, false), color: cat ? c.rule : c.muted, dash: [5, 4] }, { data: line(1, false), color: cat ? c.rule : c.hot, width: 2 }, { data: line(0, true), color: cat ? c.muted : c.rule, dash: [5, 4] }, { data: line(1, true), color: cat ? c.hot : c.rule, width: 2 }], xmin: 0, xmax: 30, ymin: 0, ymax: 300, c, grid: 2 });
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(m.mx(p.temp), m.my(loss), 5, 0, 7); ctx.fill(); label(ctx, '300 W', 52, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'heat lost', m.mx(21), 22, { color: c.ink, size: 12 }); label(ctx, 'your arm', m.mx(9), m.my(238), { color: cat ? c.muted : c.hot, size: 12 }); label(ctx, 'a cat’s back', m.mx(0.6), m.my(20), { color: cat ? c.hot : c.muted, size: 12 }); label(ctx, 'dashed: hairs flat', w - 104, 22, { color: c.muted, size: 11 }); label(ctx, 'line: hairs up', w - 104, 38, { color: c.hot, size: 11 }); label(ctx, 'air temperature, 0 to 30 °C', w - 112, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
