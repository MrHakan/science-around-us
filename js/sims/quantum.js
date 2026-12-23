// Light from single atoms: a glowing gas and its colour lines, the energy stairs of an electron, a torch
// beside a laser, the inside of a laser, and the electron traps of a glow-in-the-dark star.
// Line wavelengths: NIST. A 1 after a line: it starts from the lowest step, so a cool gas takes it out of white light too. In the
// other gases such lines are all ultraviolet (H 122, He 58, Ne 74, Hg 254 nm). Hydrogen steps: −13.6 eV / n². Traps: rate = 10¹¹/s · exp(−E / kT).
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { table } from '../sim/props.js';

const HC = 1239.84, LINES = {
  H: { name: 'Hydrogen', glow: '#e58ab4', lines: [[656.3, 1], [486.1, 0.78], [434, 0.55], [410.2, 0.4]] },
  He: { name: 'Helium', glow: '#f2cd95', lines: [[706.5, 0.45], [667.8, 0.75], [587.6, 1], [501.6, 0.65], [492.2, 0.35], [471.3, 0.4], [447.1, 0.85], [402.6, 0.4]] },
  Ne: { name: 'Neon', glow: '#f0602f', lines: [[703.2, 0.6], [692.9, 0.55], [659.9, 0.5], [650.7, 0.75], [640.2, 1], [633.4, 0.65], [626.6, 0.6], [614.3, 0.75], [609.6, 0.6], [585.2, 0.85], [540.1, 0.35]] },
  Na: { name: 'Sodium', glow: '#f3a92c', lines: [[616.1, 0.12], [589.6, 0.9, 1], [589, 1, 1], [568.8, 0.15]] },
  Hg: { name: 'Mercury', glow: '#a5cfe0', lines: [[579.1, 0.7], [577, 0.75], [546.1, 1], [435.8, 0.95], [404.7, 0.75]] },
};
const STEPS = { H: [1, 2, 3, 4, 5, 6].map((n) => ({ e: 13.6057 * (1 - 1 / n ** 2), y: 4 * (1 - 1 / n ** 2) })), Ne: [{ e: 0, y: 0 }, { e: 16.67, y: 1.9 }, { e: 18.61, y: 3.75 }], Na: [{ e: 0, y: 0 }, { e: 2.104, y: 2 }, { e: 3.617, y: 3.45 }] };
const nmOf = (de) => HC / de / 1.00028;

export default {
  id: 'quantum',
  label: 'A glowing tube of neon gas; its light passes a prism and falls on a screen as separate red and orange lines',
  shadow: 7,
  views: {
    home: { from: [0.4, 3.2, 11.4], at: [0.55, 1.95, 0] },
    gas: { from: [-1.6, 2.9, 5.4], at: [-1.6, 2.05, 0] },
    screen: { from: [2.6, 2.9, 5.6], at: [3.1, 1.95, -1] },
    ladder: { from: [2.6, 4, 11.4], at: [0.5, 2.05, 0] },
    beam: { from: [0.4, 5, 11.4], at: [0.2, 1.2, 0] },
    waves: { from: [-1.6, 3.9, 7.4], at: [-0.8, 1.45, 0.2] },
    laser: { from: [1.4, 3.5, 10.6], at: [0.3, 1.45, 0] },
    twin: { from: [0.5, 2.6, 6], at: [0.1, 1.5, 0] },
    stars: { from: [2.2, 5.4, 12.6], at: [0, 1.35, -0.4] },
    traps: { from: [1.6, 4.6, 7], at: [0, -0.05, 0.7] },
  },
  params: {
    mode: { label: 'Show', value: 'tube', options: [{ value: 'tube', label: 'Glowing gas', view: 'home' }, { value: 'ladder', label: 'Energy stairs' }, { value: 'beam', label: 'Torch and laser' }, { value: 'laser', label: 'Inside a laser' }, { value: 'stars', label: 'Glow star' }] },
    gas: { label: 'Gas in the tube', value: 'Ne', options: Object.entries(LINES).map(([value, o]) => ({ value, label: o.name })), when: (p) => p.mode === 'tube' },
    white: { label: 'Send white light through cool gas', value: false, when: (p) => p.mode === 'tube' },
    atom: { label: 'Atom', value: 'H', options: ['H', 'Ne', 'Na'].map((value) => ({ value, label: LINES[value].name })), when: (p) => p.mode === 'ladder' },
    up: { label: 'Lift the electron to step', min: 2, max: 6, step: 1, value: 3, when: (p) => p.mode === 'ladder' && p.atom === 'H' },
    down: { label: 'Let it fall to step', min: 1, max: 5, step: 1, value: 2, when: (p) => p.mode === 'ladder' && p.atom === 'H' },
    pump: { label: 'Power for lifting electrons', min: 0, max: 100, step: 5, value: 70, unit: '%', when: (p) => p.mode === 'laser' },
    lamp: { label: 'Lamp on', value: true, when: (p) => p.mode === 'stars' },
    temp: { label: 'Temperature of the star', min: -20, max: 60, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'stars' },
  },
  actions: { clear: 'Start the laser again', charge: 'Charge the star', dark: { label: 'Lights off', primary: true } },
  readouts: { a: { tube: 'Now', ladder: 'The jump', beam: 'Torch', laser: 'Atoms', stars: 'Now' }, b: { tube: 'Light', ladder: 'Light', beam: 'Laser', laser: 'Light inside', stars: 'The glow' }, c: { tube: 'Lines', ladder: 'Energy', beam: 'After 5 metres', laser: 'Result', stars: 'The traps' } },
  chart: { height: 120, label: 'Colours of the light, or its brightness over time' },
  notes: {
    tube: { title: 'Gas in a glass tube', text: 'Electricity drives fast electrons through it. They bump into the atoms and lift their electrons up.' },
    stairs: { title: 'Energy stairs', text: 'An electron can stand on a step, never between two steps.' },
    spot: { title: 'Two spots', text: 'The torch lights a wide circle. The laser puts all its light on a point.' },
    mirror: { title: 'Mirror', text: 'It sends light back through the atoms, so that it can call up more and more light.' },
    trap: { title: 'Electron traps', text: 'Small hollows in the energy landscape of the crystal. An electron can sit here for minutes or hours.' },
  },
  anchors: ['hit', 'lines', 'prism', 'electron', 'photon', 'torch', 'pointer', 'mixed', 'instep', 'twin', 'lifted', 'exit', 'star', 'centre', 'moving'],

  build(s) {
    s.key.usual = s.key.intensity; const { p } = s, ground = s.ground(-0.14), scenes = { tube: tube(s), ladder: ladder(s), beam: beam(s), laser: laser(s), stars: stars(s) };
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.position.y = v === 'stars' ? -2.36 : -0.14; s.key.intensity = s.key.usual; scenes[v].refresh(true); }, gas: redo('tube'), white: redo('tube'), atom: redo('ladder'), up: redo('ladder'), down: redo('ladder'), pump: redo('laser'), lamp: redo('stars'), temp: redo('stars') },
      act: { clear() { s.set('mode', 'laser'); scenes.laser.clear(); }, charge() { s.set('mode', 'stars'); s.set('lamp', true); scenes.stars.fill(); }, dark() { s.set('mode', 'stars'); scenes.stars.fill(); s.set('lamp', false); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { ctx.font = '12px Inter, system-ui, sans-serif'; scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const toneOf = (THREE, nm, k = 1) => { const [r, g, b] = wavelengthToRGB(clamp(nm, 381, 779)).match(/[\d.]+/g).map((v) => v / 255); return new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace).multiplyScalar(k); };
/** Colour strip from 380 to 750 nm in the chart; f(nm) = brightness 0–1. */
function strip(ctx, w, h, c, f, text) {
  const X = (nm) => 16 + ((nm - 380) / 370) * (w - 32); ctx.fillStyle = '#12151a'; ctx.fillRect(16, 26, w - 32, h - 54);
  for (let x = 16; x < w - 16; x += 1.5) { const nm = 380 + ((x - 16) / (w - 32)) * 370, k = f(nm); if (k > 0.02) { ctx.fillStyle = wavelengthToRGB(nm, Math.min(1, k)); ctx.fillRect(x, 26, 2, h - 54); } }
  ctx.fillStyle = c.muted; ctx.textAlign = 'left'; ctx.fillText(text, 16, 17); ctx.textAlign = 'center'; for (const nm of [400, 450, 500, 550, 600, 650, 700]) ctx.fillText(nm === 700 ? '700 nm' : nm, X(nm), h - 10); ctx.textAlign = 'left';
}
const peak = (lines, nm, wide) => lines.reduce((a, [l, k]) => Math.max(a, k * Math.exp(-(((nm - l) / wide) ** 2))), 0);

/** Joins all parts of a group that never move against each other into one mesh per material. */
function weld({ THREE }, g) {
  const sets = new Map(), own = new THREE.Matrix4(); g.updateMatrixWorld(true); own.copy(g.matrixWorld).invert();
  g.traverse((m) => {
    if (!m.isMesh) return;
    const key = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(), at = own.clone().multiply(m.matrixWorld), q = m.geometry.clone().applyMatrix4(at); q.deleteAttribute('uv');
    if (!q.index) q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i));
    if (at.determinant() < 0) { const a = q.index.array; for (let k = 0; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]]; }
    if (!sets.has(key)) sets.set(key, [m, []]); sets.get(key)[1].push(q);
  });
  g.clear(); for (const [m, list] of sets.values()) { const one = new THREE.Mesh(list.length > 1 ? THREE.mergeGeometries(list) : list[0], m.material); one.castShadow = m.castShadow; one.receiveShadow = m.receiveShadow; one.renderOrder = m.renderOrder; g.add(one); }
  return g;
}
// ---------- 1. a tube of gas and its lines ----------

function tube(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), X0 = -4, X1 = 0.6, Y = 2.1, R = 0.62;
  const LEN = X1 - X0, glass = s.lathe([[0.36, -0.06], [0.4, -0.02], [0.46, 0.03], [0.57, 0.12], [R, 0.3], [R, LEN - 0.3], [0.57, LEN - 0.12], [0.46, LEN - 0.03], [0.4, LEN + 0.02], [0.36, LEN + 0.06]], 'glass', { rot: [0, 0, -Math.PI / 2], at: [X0, Y, 0], opacity: 0.24, seg: 72 }), glow = s.cyl(R * 0.9, X1 - X0 - 0.5, '#ffffff', { rot: [0, 0, Math.PI / 2], at: [(X0 + X1) / 2, Y, 0], opacity: 0.3, plain: true }); glow.material = glow.material.clone();
  root.add(glass, glow, table(s, { w: 12.4, d: 5.6, h: 0.13 }));
  // Metal ends with a window for the beam, ring electrodes with their terminals, clamps, and the box that supplies the high voltage.
  const fix = s.group(), along = { rot: [0, 0, -Math.PI / 2] }, wireTo = [];
  for (const [x, k] of [[X0, -1], [X1, 1]]) {
    fix.add(s.lathe([[0.34, -0.12], [0.44, -0.12], [0.47, -0.08], [0.47, 0.08], [0.44, 0.12], [0.34, 0.12], [0.34, -0.12]], 'steel', { ...along, at: [x + k * 0.03, Y, 0], rough: 0.25, seg: 60 }), s.ring(0.42, 0.045, 'steel', { at: [x - k * 0.42, Y, 0], rot: [0, Math.PI / 2, 0], rough: 0.3 }), s.cyl(0.02, 0.36, 'steel', { at: [x - k * 0.42, Y + 0.55, 0] }), s.lathe([[0, 0], [0.11, 0], [0.11, 0.05], [0.06, 0.07], [0.06, 0.13], [0.1, 0.15], [0.1, 0.24], [0, 0.26]], k > 0 ? 'red' : 'black', { at: [x - k * 0.42, Y + R + 0.0, 0], rough: 0.4 })); wireTo.push([x - k * 0.42, Y + R + 0.2, 0]);
    const p0 = x - k * 1.0; fix.add(s.lathe([[0, 0], [0.42, 0], [0.42, 0.05], [0.12, 0.11], [0.06, 0.18], [0.05, Y - R - 0.14], [0.09, Y - R - 0.12], [0.09, Y - R - 0.02], [0, Y - R - 0.02]], 'iron', { at: [p0, 0, 0] }), s.ring(R + 0.035, 0.035, 'iron', { at: [p0, Y, 0], rot: [0, Math.PI / 2, 0] }));
  }
  fix.add(s.box(1.5, 0.75, 0.8, '#3d4a55', { r: 0.05, rough: 0.5, at: [-1.7, 0.4, -1.75] }), s.box(1.3, 0.56, 0.02, 'zinc', { r: 0.02, at: [-1.7, 0.42, -1.345] }), s.cyl(0.13, 0.08, 'black', { rot: [Math.PI / 2, 0, 0], at: [-1.32, 0.42, -1.3] }), s.box(0.025, 0.11, 0.02, 'white', { at: [-1.32, 0.46, -1.255] }), s.cyl(0.18, 0.03, 'white', { rot: [Math.PI / 2, 0, 0], at: [-1.95, 0.46, -1.33] }), s.ring(0.18, 0.02, 'black', { at: [-1.95, 0.46, -1.32] }), s.box(0.012, 0.15, 0.01, 'red', { at: [-1.92, 0.49, -1.31], rot: [0, 0, -0.5] }), s.cyl(0.03, 0.02, 'green', { rot: [Math.PI / 2, 0, 0], at: [-1.62, 0.3, -1.33], glow: 0.5 }));
  fix.add(s.tube([wireTo[0], [X0 + 0.3, Y + 0.95, -0.35], [X0 + 0.1, 1.4, -1.2], [-3.3, 0.25, -1.6], [-2.45, 0.35, -1.75]], 0.026, 'black', { seg: 60 }), s.tube([wireTo[1], [X1 - 0.3, Y + 0.95, -0.35], [X1 - 0.35, 1.4, -1.2], [-0.35, 0.25, -1.6], [-0.95, 0.35, -1.75]], 0.026, 'red', { seg: 60 }));
  const lampBox = weld(s, s.group(s.box(0.85, 0.8, 0.8, 'black', { r: 0.07, rough: 0.6 }), ...[-0.24, -0.08, 0.08, 0.24].map((x) => s.box(0.05, 0.12, 0.7, 'iron', { at: [x - 0.05, 0.44, 0] })), s.lathe([[0.3, 0], [0.3, 0.14], [0.26, 0.16], [0.24, 0.1], [0, 0.1]], 'steel', { rot: [0, 0, -Math.PI / 2], at: [0.42, 0, 0] }), s.cyl(0.24, 0.02, '#fff3cf', { rot: [0, 0, Math.PI / 2], at: [0.55, 0, 0], glow: 0.7 }), s.cyl(0.05, Y - 0.4, 'iron', { at: [0, -Y / 2 - 0.2, 0] }), s.cyl(0.34, 0.06, 'iron', { at: [0, -Y + 0.03, 0] }))); lampBox.position.set(X0 - 1.15, Y, 0); root.add(lampBox);
  const prism = s.mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.2, 3), 'glass', { opacity: 0.5, rough: 0.05, at: [1.9, Y, 0] }); root.add(prism); fix.add(s.lathe([[0, 0], [0.44, 0], [0.44, 0.06], [0.13, 0.12], [0.07, 0.2], [0.07, Y - 0.78], [0.12, Y - 0.72], [0.55, Y - 0.69], [0.57, Y - 0.66], [0.57, Y - 0.61], [0, Y - 0.6]], 'iron', { at: [1.9, 0, 0], seg: 60 }));
  const board = s.group(s.box(3.6, 1.9, 0.08, '#14171c', { r: 0.03, plain: true })), N = 124, bars = s.many(new THREE.BoxGeometry(3.4 / N + 0.004, 1.5, 0.02), N, 'black', { cast: false, plain: true }); board.add(bars.mesh); board.position.set(3.9, Y, -1.7); board.rotation.y = -0.5; root.add(board); { const legs = s.group(...[-1.2, 1.2].flatMap((x) => [s.cyl(0.045, Y + 0.5, 'iron', { at: [x, (Y + 0.5) / 2 - Y, -0.1] }), s.box(0.12, 0.05, 0.9, 'iron', { at: [x, 0.03 - Y, -0.1] })]), ...[-1, 1].flatMap((k) => [s.box(3.72, 0.06, 0.14, 'iron', { at: [0, k * 0.96, 0] }), s.box(0.06, 1.98, 0.14, 'iron', { at: [k * 1.83, 0, 0] })])); board.add(weld(s, legs)); } root.add(weld(s, fix)); for (let i = 0; i < N; i++) bars.at(i, -1.7 + (3.4 * (i + 0.5)) / N, 0, 0.05); bars.done();
  const at = (nm) => board.localToWorld(new THREE.Vector3(1.7 - ((nm - 380) / 370) * 3.4, 0.05, 0.06)), fan = Array.from({ length: 11 }, () => { const r = s.rope(1, '#ffffff', { r: 0.014, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); r.bodies.mesh.material = r.joints.mesh.material = new THREE.MeshBasicNodeMaterial(); return r; });
  const beamIn = s.rope(1, '#fffffe', { r: 0.035, cast: false }), beamLamp = s.rope(1, 'sun', { r: 0.05, cast: false }); root.add(beamIn.bodies.mesh, beamIn.joints.mesh, beamLamp.bodies.mesh, beamLamp.joints.mesh); beamIn.bodies.mesh.material = beamIn.joints.mesh.material = new THREE.MeshBasicNodeMaterial(); for (let i = 0; i < 2; i++) { beamIn.bodies.tint(Math.min(i, 0), '#ffffff'); beamIn.joints.tint(i, '#ffffff'); }
  const inTube = () => { const a = rand.range(0, 6.28), r = R * 0.78 * Math.sqrt(rand()); return [rand.range(X0 + 0.4, X1 - 0.4), Y + r * Math.sin(a), r * Math.cos(a)]; };
  const NA = 34, atoms = s.many('ball', NA, 'stone', { r: 0.085 }), A = Array.from({ length: NA }, () => ({ q: new THREE.Vector3(...inTube()), v: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.12), up: 0, f: rand() * 6 })), NE = 16, elec = s.many('ball', NE, 'accent', { r: 0.04, cast: false }), E = Array.from({ length: NE }, () => { const [x, y, z] = inTube(); return { q: new THREE.Vector3(x, y, z), vx: 1 }; });
  const NP = 60, pho = s.many('ball', NP, 'white', { r: 0.045, cast: false, plain: true }), F = Array.from({ length: NP }, () => ({ q: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), life: 0 })); root.add(atoms.mesh, elec.mesh, pho.mesh); let nextP = 0, live = [], hue = [], sum = 1, last = new THREE.Vector3(-1.6, Y, 0.3); const rest = s.tone('stone');
  const emit = (q, k, dir) => { const f = F[nextP]; f.q.copy(q); f.v.copy(dir ?? new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(2.4)); f.life = 1.5; pho.tint(nextP, hue[k]); nextP = (nextP + 1) % NP; };
  const pick = () => { const L = live; let u = rand() * sum; for (let i = 0; i < L.length; i++) if ((u -= L[i][1]) <= 0) return i; return 0; };
  s.anchor('tube', () => root.visible && [-1.7, Y + R * 0.9, 0.2]); s.anchor('hit', () => root.visible && last); s.anchor('prism', () => root.visible && [1.9, Y + 0.6, 0]); s.anchor('lines', () => root.visible && at(LINES[p.gas].lines.reduce((a, b) => (b[1] > a[1] ? b : a))[0]));
  s.label('−', () => root.visible && !p.white && [X0 + 0.42, Y + 0.98, 0], { side: 'top' }); s.label('+', () => root.visible && !p.white && [X1 - 0.42, Y + 0.98, 0], { side: 'top' });
  return {
    root,
    refresh() {
      board.updateWorldMatrix(true, false); const g = LINES[p.gas]; live = p.white ? g.lines.filter((l) => l[2]) : g.lines; hue = live.map(([l]) => toneOf(THREE, l)); sum = live.reduce((a, b) => a + b[1], 0); glow.material.color.set(p.white ? '#cfd6d8' : g.glow); glow.material.opacity = p.white ? 0.12 : 0.48; lampBox.visible = p.white; beamLamp.show(p.white); beamLamp.set([[X0 - 0.58, Y, 0], [1.6, Y, 0]]); beamIn.show(!p.white); beamIn.set([[X1 + 0.1, Y, 0], [1.6, Y, 0]]); beamIn.bodies.mesh.material.color.set(g.glow);
      for (let i = 0; i < N; i++) { const nm = 750 - ((i + 0.5) / N) * 370, k = peak(live, nm, 2.6); bars.tint(i, toneOf(THREE, nm, p.white ? Math.max(0.015, 1 - 1.15 * Math.min(1, k * 1.6)) : Math.max(0.012, Math.min(1, k * 1.15)))); }
      const list = p.white ? [390, 420, 450, 480, 510, 540, 570, 600, 630, 670, 720] : g.lines.map(([l]) => l); fan.forEach((r, i) => { r.show(i < list.length); if (i < list.length) { r.set([[2.05, Y, -0.1], at(list[i])], p.white ? 0.012 : 0.008 + 0.014 * g.lines[i][1]); r.bodies.mesh.material.color.copy(toneOf(THREE, list[i])); } });
      A.forEach((a) => { a.up = 0; }); const best = g.lines.reduce((a, b) => (b[1] > a[1] ? b : a))[0]; s.read('a', p.white ? `White light through cool ${g.name.toLowerCase()}` : `${g.name} gas, electricity on`); s.read('b', !p.white ? `Strongest line: ${fmt(best, 0)} nm` : live.length ? `Missing: ${fmt(best, 0)} nm` : 'No visible colour is missing'); s.read('c', !p.white ? `${g.lines.length} main lines, dark in between` : live.length ? 'Dark where the gas takes light away' : 'This cool gas takes only ultraviolet light');
    },
    update(dt, t) {
      A.forEach((a, i) => {
        a.q.addScaledVector(a.v, dt); const r = Math.hypot(a.q.y - Y, a.q.z); if (r > R * 0.82) { a.v.y -= (2 * a.v.y * (a.q.y - Y) ** 2) / r / r; a.v.y *= 0.98; a.q.y = Y + (a.q.y - Y) * 0.97; a.q.z *= 0.97; a.v.z *= -1; } if (a.q.x < X0 + 0.3 || a.q.x > X1 - 0.3) { a.v.x *= -1; a.q.x = clamp(a.q.x, X0 + 0.3, X1 - 0.3); }
        if (a.up > 0 && (a.up -= dt) <= 0) emit(a.q, a.k); atoms.at(i, a.q.x, a.q.y, a.q.z, a.up > 0 ? 1.5 : 1); atoms.tint(i, a.up > 0 ? hue[a.k] : rest);
      }); atoms.done();
      E.forEach((e, i) => { if (p.white) { elec.hide(i); return; } e.vx += 3.4 * dt; e.q.x += e.vx * dt; if (e.q.x > X1 - 0.2) { const [, y, z] = inTube(); e.q.set(X0 + 0.2, y, z); e.vx = 0.5; } if (e.vx > 1.7) for (const a of A) if (a.up <= 0 && a.q.distanceToSquared(e.q) < 0.045) { a.up = 0.45; a.k = pick(); e.vx = 0.2; last.copy(a.q); break; } elec.at(i, e.q.x, e.q.y, e.q.z); }); elec.done();
      // Cool gas in white light: atoms catch their own colours and throw them out sideways.
      if (p.white && live.length && rand() < dt * 7) { const a = A[rand.int(0, NA - 1)]; if (a.up <= 0) { a.up = 0.5; a.k = pick(); last.copy(a.q); } }
      F.forEach((f, i) => { if (f.life > 0) { f.life -= dt; f.q.addScaledVector(f.v, dt); pho.at(i, f.q.x, f.q.y, f.q.z); } else pho.hide(i); }); pho.done();
    },
    chart(ctx, w, h, c) { strip(ctx, w, h, c, (nm) => { const k = peak(live, nm, 0.9); return p.white ? 0.95 - Math.min(0.95, k * 2) : k * 1.2; }, p.white ? `White light after passing through ${LINES[p.gas].name.toLowerCase()}` : `Light of ${LINES[p.gas].name.toLowerCase()}, sorted by wavelength`); },
  };
}

// ---------- 2. the stairs of one electron ----------

function ladder(s) {
  const { p, THREE } = s, root = s.add(s.group()); root.visible = false; let set = STEPS.H, from = 3, to = 2, phase = 0, nm = 656, hue = new THREE.Color();
  const X = (i) => (set.length > 3 ? -3 + i * 0.95 : -2.4 + i * 1.75), wide = () => (set.length > 3 ? 0.9 : 1.6), base = 0.35, steps = Array.from({ length: 6 }, () => { const b = s.box(1, 1, 1.6, '#efe6d6', { rough: 0.8 }); root.add(b); const e = s.box(1, 0.08, 1.72, 'wood'); root.add(e); return [b, e]; }); root.add(s.box(9.6, 0.12, 3.6, 'planks', { r: 0, at: [0, -0.06, 0] }));
  const el = s.ball(0.19, 'accent'), hit = s.ball(0.12, 'warn'), wave = s.rope(60, '#ffffff', { r: 0.045, cast: false }), drop = s.arrow('hot', { r: 0.035 }); root.add(el, hit, wave.bodies.mesh, wave.joints.mesh, drop); wave.bodies.mesh.material = wave.joints.mesh.material = new THREE.MeshBasicNodeMaterial();
  const tags = steps.map((_, i) => s.label('', () => root.visible && i < set.length && [X(i), base + set[i].y - 0.24, 0.86], { side: 'center', plain: true })), note = s.label('', () => root.visible && phase > 2.1 && phase < 4.2 && [3.4, base + set[Math.min(set.length, to) - 1].y + 1.45, 0], { side: 'top', tone: 'hot' }), gap = s.label('', () => root.visible && [drop.tip.x + 0.1, (base * 2 + set[from - 1].y + set[to - 1].y) / 2, 0.8], { side: 'left', tone: 'hot' });
  const place = (i) => new THREE.Vector3(X(i - 1), base + set[i - 1].y + 0.22, 0.25), a = new THREE.Vector3(), b = new THREE.Vector3(), ph = new THREE.Vector3();
  s.anchor('stairs', () => root.visible && [X(0), base + set[0].y, 0.86]); s.anchor('electron', () => root.visible && el); s.anchor('photon', () => root.visible && phase > 2.1 && phase < 4.4 && ph);
  return {
    root,
    refresh() {
      set = STEPS[p.atom]; from = p.atom === 'H' ? p.up : 3; to = p.atom === 'H' ? Math.min(p.down, p.up - 1) : p.atom === 'Ne' ? 2 : 1; if (p.atom === 'Na') from = 2; phase = 0; const de = set[from - 1].e - set[to - 1].e; nm = p.atom === 'Ne' ? 640.2 : p.atom === 'Na' ? 589.3 : nmOf(de);
      steps.forEach(([q, e], i) => { q.visible = e.visible = i < set.length; if (i < set.length) { const y = base + set[i].y; q.scale.set(wide(), y, 1); q.position.set(X(i), y / 2, 0); e.scale.set(wide() + 0.02, 1, 1); e.position.set(X(i), y - 0.015, 0.03); tags[i].set(set.length > 3 ? `step ${i + 1}` : `${fmt(set[i].e, 1)} eV${p.atom === 'Ne' && i === 1 ? ' (shortened)' : ''}`); } });
      const seen = nm > 380 && nm < 760; hue = seen ? toneOf(THREE, nm) : s.tone(nm < 380 ? 'violet' : 'brown'); wave.bodies.mesh.material.color.copy(hue); drop.set([X(from - 1) - wide() / 2 + 0.05, base + set[from - 1].y, 0.95], [X(from - 1) - wide() / 2 + 0.05, base + set[to - 1].y + 0.05, 0.95]); gap.set(`${fmt(de, 2)} eV`);
      const word = nm < 380 ? 'ultraviolet, invisible' : nm > 760 ? 'infrared, invisible' : nm > 625 ? 'red' : nm > 585 ? 'orange-yellow' : nm > 495 ? 'green' : nm > 475 ? 'blue-green' : nm > 440 ? 'blue' : 'violet'; note.set(`${fmt(nm, 0)} nm, ${word}`);
      s.read('a', `${LINES[p.atom].name}: from step ${from} down to step ${to}`); s.read('b', `${fmt(nm, 0)} nm: ${word}`); s.read('c', `${fmt(de, 2)} electronvolts`);
    },
    update(dt, t) {
      phase = (phase + dt) % 5.2; const lo = place(p.atom === 'H' ? to : to), hi = place(from); hit.visible = phase < 0.9; // a fast electron arrives, bumps, and leaves slower
      if (phase < 0.9) { const k = phase / 0.9; hit.position.set(lo.x - 2.6 + 2.3 * k, lo.y + 0.9 - 0.75 * k, 0.6); }
      const rise = clamp((phase - 0.9) / 0.5, 0, 1), fall = clamp((phase - 2) / 0.32, 0, 1); a.copy(lo).lerp(hi, rise); a.y += Math.sin(rise * Math.PI) * 0.55; if (phase >= 2) { a.copy(hi).lerp(lo, fall); a.y = hi.y + (lo.y - hi.y) * fall * fall + Math.sin(fall * Math.PI) * 0.3; } el.position.copy(a);
      const go = phase - 2.15; wave.show(go > 0 && phase < 4.9); if (go > 0) { const lam = clamp(nm / 1000, 0.12, 2.2) * 0.95, x0 = Math.max(lo.x, -1) + go * 2.1, y = lo.y + 0.75 + go * 0.25; ph.set(x0, y, 1.2); wave.set(Array.from({ length: 61 }, (_, i) => { const u = (i / 60 - 0.5) * 2.2; return b.set(x0 + u, y + u * 0.12 + 0.3 * Math.exp(-((u / 0.62) ** 2)) * Math.sin((2 * Math.PI * u) / lam), 1.2).toArray(); })); }
    },
    chart(ctx, w, h, c) { const seen = nm > 380 && nm < 750; strip(ctx, w, h, c, (q) => Math.exp(-(((q - nm) / 1.4) ** 2)), seen ? 'Where this light sits among the colours we can see' : nm < 380 ? 'This light is beyond violet: we cannot see it' : 'This light is beyond red: we cannot see it'); },
  };
}

// ---------- 3. torch beside laser ----------

function beam(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), X0 = -3.6, X1 = 3.9, ZT = -1.35, ZL = 1.45, Y = 1.55; root.visible = false;
  // A corner of a room: floor, dark wall with its skirting board, a bench with the two lamps in wooden cradles.
  const bench = table(s, { w: 4.3, d: 1.5, h: 0.11, legs: 1.06, y: 1.17 }), fix = s.group(s.box(10.4, 0.13, 5.9, 'planks', { r: 0, at: [-0.9, -0.065, 0] }), s.box(0.16, 3.5, 5.9, '#4a5059', { tex: 'plaster', texSize: 1.8, r: 0, at: [X1 + 0.08, 1.75, 0] }), s.box(0.06, 0.22, 5.9, '#2f343b', { at: [X1 - 0.02, 0.11, 0] })); bench.rotation.y = Math.PI / 2; bench.position.set(X0 - 0.4, 0, 0.05); root.add(bench);
  const cradle = (x, z, r, top) => { const w = r * 3.2; return s.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, top - 1.17 - r * 0.35], [r * 0.9, top - 1.17 - r * 0.35], [0, top - 1.17 - r * 1.35], [-r * 0.9, top - 1.17 - r * 0.35], [-w / 2, top - 1.17 - r * 0.35]], 0.14, 'darkwood', { bevel: 0.01, at: [x, 1.17, z], rot: [0, Math.PI / 2, 0] }); }; for (const x of [-0.75, -0.25]) fix.add(cradle(X0 + x, ZT, 0.17, Y), cradle(X0 + x, ZL, 0.1, Y)); root.add(weld(s, fix));
  const lying = { rot: [0, 0, -Math.PI / 2], seg: 48 }, torch = weld(s, s.group(s.lathe([[0, -0.98], [0.13, -0.98], [0.16, -0.94], [0.16, -0.82], [0.14, -0.8], ...Array.from({ length: 9 }, (_, i) => [[0.155, -0.77 + i * 0.05], [0.142, -0.745 + i * 0.05]]).flat(), [0.155, -0.3], [0.16, -0.06], [0.2, 0.02], [0.31, 0.12], [0.33, 0.16], [0.33, 0.25], [0.3, 0.27], [0.28, 0.25], [0.12, 0.05]], 'red', { ...lying, rough: 0.35 }), s.cyl(0.29, 0.015, 'glass', { rot: [0, 0, Math.PI / 2], at: [0.24, 0, 0], opacity: 0.4 }), s.ball(0.07, '#fff6d8', { at: [0.13, 0, 0], glow: 0.9 }), s.box(0.18, 0.05, 0.09, 'black', { r: 0.02, at: [-0.28, 0.165, 0] })));
  const pen = weld(s, s.group(s.lathe([[0, -0.92], [0.05, -0.92], [0.05, -0.86], [0.085, -0.85], [0.092, -0.8], [0.092, 0.12], [0.08, 0.14]], 'black', { ...lying, rough: 0.3 }), s.lathe([[0.08, 0.13], [0.094, 0.14], [0.094, 0.2], [0.06, 0.26], [0.03, 0.26], [0.03, 0.2]], 'gold', { ...lying, rough: 0.25 }), s.lathe([[0.093, -0.42], [0.097, -0.41], [0.097, -0.37], [0.093, -0.36]], 'gold', lying), s.box(0.46, 0.02, 0.04, 'steel', { r: 0.008, at: [-0.62, 0.115, 0] }), s.cyl(0.03, 0.03, 'steel', { at: [-0.22, 0.1, 0] }))); torch.position.set(X0, Y, ZT); pen.position.set(X0, Y, ZL); root.add(torch, pen);
  const L = X1 - X0 - 0.3, cone = s.mesh(new THREE.CylinderGeometry(1.15, 0.27, L, 48, 1, true), 'sun', { opacity: 0.16, plain: true, side: 'double', rot: [0, 0, -Math.PI / 2], at: [X0 + 0.3 + L / 2, Y, ZT] }), pool = s.disc(1.15, '#e9dba4', { plain: true, at: [X1 - 0.02, Y, ZT], rot: [0, 0, Math.PI / 2] }), core = s.disc(0.6, '#fff6d8', { plain: true, at: [X1 - 0.09, Y, ZT], rot: [0, 0, Math.PI / 2] }), line = s.cyl(0.035, L, 'red', { rot: [0, 0, Math.PI / 2], at: [X0 + 0.3 + L / 2, Y, ZL], opacity: 0.35, plain: true }), dot = s.disc(0.05, '#ff5a4a', { plain: true, at: [X1 - 0.02, Y, ZL], rot: [0, 0, Math.PI / 2] }), shine = s.glow('red', 0.6, { opacity: 0.7 }); shine.position.set(X1 - 0.1, Y, ZL); root.add(cone, pool, core, line, dot, shine);
  // Short trains of waves, thousands of times enlarged: mixed and unordered beside equal and in step.
  const mk = (nm) => { const r = s.rope(46, '#ffffff', { r: 0.028, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); r.bodies.mesh.material = r.joints.mesh.material = new THREE.MeshBasicNodeMaterial({ color: toneOf(THREE, nm) }); return r; };
  const T = Array.from({ length: 11 }, (_, i) => { const a = rand.range(0, 6.28), k = Math.sqrt(rand()); return { r: mk([460, 520, 560, 590, 620, 660][i % 6]), nm: [460, 520, 560, 590, 620, 660][i % 6], a: k * Math.cos(a), b: k * Math.sin(a), o: (i / 11) * L, f: rand() * 6 }; }), Z = [-1, 0, 1].flatMap((j) => [0, 1, 2].map((i) => ({ r: mk(650), y: j * 0.16, o: (i / 3) * L })));
  s.anchor('spot', () => root.visible && [X1 - 0.05, Y - 0.2, ZL]); s.anchor('torch', () => root.visible && [X1 - 0.05, Y + 0.7, ZT + 0.2]); s.anchor('pointer', () => root.visible && [X1 - 0.05, Y, ZL]); s.anchor('mixed', () => root.visible && [-1, Y + 0.4, ZT + 0.2]); s.anchor('instep', () => root.visible && [-0.8, Y, ZL]);
  s.label('torch', () => root.visible && [X0 - 0.4, Y + 0.3, ZT], { side: 'top' }); s.label('laser', () => root.visible && [X0 - 0.4, Y + 0.12, ZL], { side: 'top' });
  return {
    root, refresh() { s.read('a', 'All colours, spreading out'); s.read('b', 'One colour, 650 nm'); s.read('c', 'The laser spot is a few millimetres wide'); },
    update(dt, t) {
      const train = (r, x, spread, nm, f, mid, z0) => { const lam = nm / 1000 * 0.62; r.set(Array.from({ length: 47 }, (_, i) => { const u = (i / 46 - 0.5) * 1.5, q = clamp(x + u, X0 + 0.32, X1 - 0.05), [dy, dz] = spread(q); return [q, mid + dy + 0.075 * Math.exp(-((u / 0.42) ** 2)) * Math.sin((2 * Math.PI * u) / lam + f), z0 + dz]; })); };
      T.forEach((w) => { const x = X0 + 0.3 + ((w.o + t * 1.7) % L); train(w.r, x, (q) => { const R = 0.2 + (0.9 * (q - X0 - 0.3)) / L; return [w.b * R, w.a * R]; }, w.nm, w.f, Y, ZT); });
      Z.forEach((w) => { const x = X0 + 0.3 + ((w.o + t * 1.7) % L); train(w.r, x, () => [w.y, 0], 650, 0, Y, ZL); });
    },
    chart(ctx, w, h, c) { const m = (h - 30) / 2, X = (nm) => 16 + ((nm - 380) / 370) * (w - 32); [[(nm) => Math.exp(-(((nm - 455) / 14) ** 2)) * 0.9 + 0.75 * Math.exp(-(((nm - 565) / 62) ** 2)), 'white torch: a mix of many colours'], [(nm) => Math.exp(-(((nm - 650) / 1.6) ** 2)), 'laser: one colour']].forEach(([f, text], j) => { const y0 = 14 + (j + 1) * (m + 2); for (let x = 16; x < w - 16; x += 2) { const nm = 380 + ((x - 16) / (w - 32)) * 370, k = f(nm); ctx.fillStyle = wavelengthToRGB(nm); ctx.fillRect(x, y0 - k * (m - 16), 2, k * (m - 16)); } ctx.fillStyle = c.rule; ctx.fillRect(16, y0, w - 32, 1); ctx.fillStyle = c.muted; ctx.fillText(text, 16, y0 - m + 14); }); ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText('wavelength →', X(750), h - 3); ctx.textAlign = 'left'; },
  };
}

// ---------- 4. inside a laser ----------

function laser(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17), X0 = -3.4, X1 = 2.6, Y = 1.5, NA = 84, NF = 160, V = 3.4; root.visible = false;
  // Optical bench: a rail that carries the gas tube and the two mirrors in their adjustable mounts.
  const LEN = X1 - X0, fix = s.group(s.box(LEN + 2.4, 0.1, 1.0, 'zinc', { at: [(X0 + X1) / 2, 0.17, 0], r: 0.02 }), ...[-0.42, 0.42].map((z) => s.box(LEN + 2.4, 0.1, 0.12, 'zinc', { at: [(X0 + X1) / 2, 0.26, z], r: 0.02 })), ...[X0 - 0.6, X1 + 0.6].map((x) => s.box(0.5, 0.12, 1.3, 'black', { at: [x, 0.06, 0], r: 0.02 })));
  root.add(table(s, { w: 11.6, d: 4.4, h: 0.13 }), s.lathe([[0.3, 0.0], [0.5, 0.02], [0.68, 0.12], [0.73, 0.3], [0.73, LEN - 0.3], [0.68, LEN - 0.12], [0.5, LEN - 0.02], [0.3, LEN]], 'glass', { rot: [0, 0, -Math.PI / 2], at: [X0, Y, 0], opacity: 0.2, seg: 80 }));
  for (const [x, k] of [[X0 - 0.2, -1], [X1 + 0.2, 1]]) { fix.add(s.lathe([[0.82, -0.12], [0.97, -0.12], [1.0, -0.08], [1.0, 0.08], [0.97, 0.12], [0.82, 0.12], [0.82, -0.12]], 'black', { rot: [0, 0, -Math.PI / 2], at: [x, Y, 0], seg: 72, rough: 0.45 }), s.box(0.22, Y - 1.2, 0.5, 'black', { at: [x, (Y - 0.6) / 2, 0], r: 0.02 }), s.box(0.5, 0.12, 0.95, 'black', { at: [x, 0.36, 0], r: 0.02 }), ...[0.6, 2.1, 4.2].map((a) => s.cyl(0.055, 0.22, 'gold', { rot: [0, 0, Math.PI / 2], at: [x + k * 0.2, Y + Math.sin(a) * 0.9, Math.cos(a) * 0.9], rough: 0.3 }))); }
  for (const x of [X0 + 1.1, X1 - 1.1]) fix.add(s.ring(0.76, 0.045, 'iron', { at: [x, Y, 0], rot: [0, Math.PI / 2, 0] }), s.box(0.14, Y - 1.0, 0.22, 'iron', { at: [x, (Y - 0.75) / 2 + 0.12, 0], r: 0.02 }), s.box(0.4, 0.12, 0.95, 'iron', { at: [x, 0.36, 0], r: 0.02 }));
  root.add(weld(s, fix), s.lathe([[0, -0.06], [0.82, -0.06], [0.82, 0.05], [0, 0.035]], '#e4ebee', { rot: [0, 0, -Math.PI / 2], at: [X0 - 0.2, Y, 0], metal: 0.95, rough: 0.06, seg: 72 }), s.cyl(0.82, 0.08, '#a9c8d8', { rot: [0, 0, Math.PI / 2], at: [X1 + 0.2, Y, 0], opacity: 0.42, metal: 0.3, rough: 0.05 }));
  const atoms = s.many('ball', NA, 'stone', { r: 0.075 }), A = Array.from({ length: NA }, (_, i) => { const a = rand.range(0, 6.28), r = 0.55 * Math.sqrt(rand()); return { x: X0 + 0.15 + ((X1 - X0 - 0.3) * (i + 0.5)) / NA, y: Y + r * Math.sin(a), z: r * Math.cos(a), up: false }; }), pho = s.many('ball', NF, 'red', { r: 0.055, cast: false, plain: true }), F = []; root.add(atoms.mesh, pho.mesh);
  const waves = Array.from({ length: 14 }, () => { const r = s.rope(16, 'red', { r: 0.018, cast: false, plain: true }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), flash = s.glow('hot', 0.7, { opacity: 0.9 }); root.add(flash); let out = 0, rate = 0, clock = 0, shown = 0, born = 0, was = 0; const hist = [], lastTwin = new THREE.Vector3(0, Y, 0), rest = s.tone('stone'), high = s.tone('gold');
  s.anchor('mirror', () => root.visible && [X0 - 0.2, Y + 0.9, 0.2]); s.anchor('exit', () => root.visible && [X1 + 0.25, Y + 0.3, 0.5]); s.anchor('lifted', () => { if (!root.visible) return false; const a = A.find((q) => q.up && q.z > 0.2 && q.x > -2.4 && q.y > Y); return a ? [a.x, a.y, a.z] : false; }); s.anchor('twin', () => root.visible && lastTwin);
  s.label('lets some light out', () => root.visible && [X1 + 0.2, Y + 1, 0], { side: 'top' });
  const clear = () => { F.length = 0; A.forEach((a) => { a.up = false; }); hist.length = 0; clock = shown = out = rate = 0; };
  return {
    root, clear, refresh(first) { if (first) clear(); },
    update(dt, t) {
      clock += dt; for (const a of A) { if (!a.up && rand() < dt * p.pump * 0.006) a.up = true; else if (a.up && rand() < dt * 0.25) { a.up = false; if (F.length < NF) { const on = rand() < 0.35, d = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize(); if (on) d.set(rand() < 0.5 ? -1 : 1, 0, 0); F.push({ x: a.x, y: on ? Y + (a.y - Y) * 0.7 : a.y, z: a.z * (on ? 0.7 : 1), d, axis: on }); } } }
      // A photon that passes a lifted atom calls out a twin: same direction, same colour, in step.
      for (let i = F.length - 1; i >= 0; i--) {
        const f = F[i]; f.x += f.d.x * V * dt; f.y += f.d.y * V * dt; f.z += f.d.z * V * dt;
        if (f.axis && !f.out) { for (const a of A) if (a.up && Math.abs(a.x - f.x) < V * dt * 0.6 && rand() < 0.035 && F.length < NF) { a.up = false; F.push({ x: clamp(f.x + 0.3 * rand.int(-2, 2), X0, X1), y: Y + clamp(f.y - Y + rand.gauss() * 0.12, -0.45, 0.45), z: clamp(f.z + rand.gauss() * 0.12, -0.45, 0.45), d: f.d.clone(), axis: true }); born = 0.5; lastTwin.set(a.x, a.y, a.z); break; }
          if (f.x < X0 && f.d.x < 0) f.d.x = 1; if (f.x > X1 && f.d.x > 0) { if (rand() < 0.5) { f.out = true; out++; } else f.d.x = -1; } if (rand() < dt * 0.2) { F.splice(i, 1); continue; } }
        if (f.x > 5.2 || Math.abs(f.y - Y) > 2.4 || Math.abs(f.z) > 2.4 || f.x < X0 - 1) F.splice(i, 1);
      }
      for (let i = 0; i < NF; i++) if (F[i]) pho.at(i, F[i].x, F[i].y, F[i].z); else pho.hide(i); pho.done(); A.forEach((a, i) => { atoms.at(i, a.x, a.y, a.z, a.up ? 1.5 : 1); atoms.tint(i, a.up ? high : rest); }); atoms.done();
      const on = F.filter((f) => f.axis).slice(0, 14); waves.forEach((r, i) => { r.show(Boolean(on[i])); if (on[i]) { const f = on[i]; r.set(Array.from({ length: 17 }, (_, k) => [f.x + (k / 16 - 0.5) * 0.9, f.y + 0.09 * Math.sin((k / 16) * 6 * Math.PI) * Math.sin((k / 16) * Math.PI), f.z])); } });
      born = Math.max(0, born - dt); flash.visible = born > 0 && !s.calm; flash.position.copy(lastTwin); flash.material.opacity = born;
      if (clock - shown > 0.25) { rate = rate * 0.8 + (out / (clock - shown)) * 0.2; out = 0; shown = clock; const inside = F.filter((f) => f.axis && !f.out).length, up = A.filter((a) => a.up).length; hist.push([clock, inside]); if (hist.length > 160) hist.shift(); s.read('a', `${fmt((up / NA) * 100, 0)} % are lifted`); s.read('b', `${inside} packets between the mirrors`); s.read('c', inside > 25 ? 'A strong beam comes out' : inside > 9 ? (inside < was - 1 ? 'The light is dying down' : 'The light is building up') : 'Too weak for a beam'); was += (inside - was) * 0.4; }
    },
    chart(ctx, w, h, c) { const t0 = hist.length ? hist[0][0] : 0, X = (q) => 40 + ((q - t0) / 40) * (w - 56), Y1 = (v) => h - 24 - Math.min(1, v / 110) * (h - 46); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(40, 14); ctx.lineTo(40, h - 24); ctx.lineTo(w - 16, h - 24); ctx.stroke(); ctx.fillStyle = c.muted; ctx.fillText('light in step between the mirrors', 46, 18); ctx.textAlign = 'right'; ctx.fillText('time →', w - 16, h - 8); ctx.textAlign = 'left'; ctx.strokeStyle = c.hot; ctx.lineWidth = 2.4; ctx.beginPath(); hist.forEach(([q, v], i) => ctx[i ? 'lineTo' : 'moveTo'](X(q), Y1(v))); ctx.stroke(); },
  };
}

// ---------- 5. the glow star ----------

function stars(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), SPEED = 40; root.visible = false; // 40 s pass in one second
  const wall = s.box(9.4, 6.8, 0.12, '#ffffff', { at: [0, 1.2, -2.3], cast: false, r: 0 }); wall.material = wall.material.clone(); root.add(wall, s.box(9.4, 0.14, 5.4, 'planks', { r: 0, at: [0, -2.27, 0.34] }), s.box(9.4, 0.26, 0.05, 'white', { at: [0, -2.07, -2.21] })); const day = new THREE.Color('#d9dfe6'), night = new THREE.Color('#1b2029');
  const shape = (r) => Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [q * Math.cos(a), q * Math.sin(a)]; }), star = s.mat('#ffffff', { plain: true }).clone(), list = [[-0.2, 2.9, 0.95], [-2.7, 3.7, 0.35], [2.1, 3.9, 0.4], [-1.9, 2.1, 0.28], [3.1, 2.4, 0.3]].map(([x, y, r]) => { const m = s.extrude(shape(r), 0.05, star, { bevel: 0.02 }); m.position.set(x, y, -2.16); root.add(m); const g = s.glow('#7dffb0', r * 4.2, { opacity: 0.5 }); g.position.set(x, y, -1.95); g.material.depthTest = false; root.add(g); return g; });
  const lamp = s.group(s.cyl(0.018, 1.7, 'black', { at: [0, 0.9, 0], seg: 10 }), s.lathe([[0.54, -0.42], [0.55, -0.4], [0.5, -0.3], [0.3, -0.04], [0.13, 0.06], [0.1, 0.16], [0.05, 0.2], [0.02, 0.2]], '#e2b23a', { rough: 0.35, seg: 60 }), s.ball(0.15, '#fff3c4', { at: [0, -0.28, 0], plain: true })); lamp.position.set(3.2, 3.6, 0.2); root.add(lamp); const bright = lamp.children[2]; bright.material = bright.material.clone();
  // The energy landscape inside the crystal: deep wells are the glowing atoms, shallow hollows are the traps.
  const W = 7.6, D = 3.4, ZC = 0.7, wells = [[-2.7, 0.3], [-0.9, -0.5], [0.9, 0.55], [2.7, -0.35]].map(([x, z]) => ({ x, z, r: 0.5, h: 1.9 })), traps = []; while (traps.length < 34) { const x = rand.range(-3.5, 3.5), z = rand.range(-1.4, 1.4); if ([...wells, ...traps].every((o) => Math.hypot(o.x - x, o.z - z) > o.r + 0.27)) { const E = 0.68 + 0.22 * rand(); traps.push({ x, z, r: 0.27, h: 0.14 + (E - 0.68) * 1.3, E, q: new THREE.Vector3(), full: false, wait: 0 }); } }
  const all = [...wells, ...traps], dip = (x, z) => { let y = 0; for (const o of all) { const q = Math.hypot(x - o.x, z - o.z) / o.r; if (q < 1.5) y -= o.h / (1 + q ** 6 * 3); } return y; }, land = s.surface(s.low ? 150 : 200, s.low ? 68 : 90, W, D, 'bone', { paint: true, rough: 0.9 }); root.add(land); land.position.z = ZC; const flat = s.tone('bone'), deep = s.tone('green'), hollow = s.tone('gold'), mix = new THREE.Color(); land.set(dip, (x, z, y) => mix.copy(flat).lerp(y < -0.75 ? deep : hollow, clamp(-y * (y < -0.75 ? 0.7 : 2.2), 0, 0.8)));
  const skirt = s.box(W, 0.12, D, '#9d958a', { tex: 'stone', texSize: 1.6, at: [0, -2.1, ZC] }); root.add(skirt); const balls = s.many('ball', 34 + 12, 'accent', { r: 0.12 }); root.add(balls.mesh); const M = Array.from({ length: 12 }, () => ({ on: false, a: new THREE.Vector3(), b: new THREE.Vector3(), t: 0, back: null, trap: null })), lights = s.many('ball', 24, 'white', { r: 0.07, cast: false, plain: true }), G = Array.from({ length: 24 }, () => ({ q: new THREE.Vector3(), v: new THREE.Vector3(), life: 0 })); root.add(lights.mesh); let nG = 0;
  const rate = (E) => 1e11 * Math.exp(-E / (8.617e-5 * (273.15 + p.temp))), CROWD = Array.from({ length: 240 }, (_, i) => ({ E: 0.68 + (0.22 * (i + 0.5)) / 240, n: 1 })); let glow = 0, dark = 0, hist = [], tick = 0, moving = new THREE.Vector3(0, 0.3, 1), clock = 0;
  const send = (q, dir, col, life = 1.1) => { const g = G[nG]; g.q.copy(q); g.v.copy(dir); g.life = life; lights.tint(nG, col); nG = (nG + 1) % 24; }, green = new THREE.Color('#35d07a'), violet = s.tone('violet'), near = (tr) => wells.reduce((a, b) => (Math.hypot(b.x - tr.x, b.z - tr.z) < Math.hypot(a.x - tr.x, a.z - tr.z) ? b : a));
  const hop = (from, to, trap) => { const m = M.find((q) => !q.on); if (!m) return false; Object.assign(m, { on: true, t: 0, trap }); m.a.set(from.x, -from.h + 0.1, from.z + ZC); m.b.set(to.x, -to.h + 0.1, to.z + ZC); return true; };
  const fill = () => { traps.forEach((q) => { q.full = true; }); CROWD.forEach((q) => { q.n = 1; }); hist = []; dark = 0; };
  fill();
  s.anchor('star', () => root.visible && [0.1, 3.1, -2.1]); s.anchor('trap', () => root.visible && [traps[3].x, 0, traps[3].z + ZC]); s.anchor('centre', () => root.visible && [wells[2].x, -0.5, wells[2].z + ZC]); s.anchor('moving', () => root.visible && moving);
  s.label('atom that glows', () => root.visible && [wells[0].x, 0.1, wells[0].z + ZC], { side: 'top' });
  return {
    root, fill, refresh(first) { if (first) { fill(); M.forEach((m) => { m.on = false; }); } if (p.lamp) { hist = []; dark = 0; } },
    update(dt, t) {
      clock += dt; const real = dt * SPEED; let I = 0; for (const q of CROWD) { const r = rate(q.E); if (p.lamp) q.n += (1 - q.n) * Math.min(1, dt * 1.2) - q.n * Math.min(0.5, r * real) * 0.2; else { const n = q.n * Math.exp(-r * real); I += (q.n - n) / Math.max(real, 1e-6); q.n = n; } } if (!p.lamp) { dark += real; glow = I / CROWD.length; } const level = p.lamp ? 0 : clamp(1 + Math.log10(Math.max(1e-9, glow) / 0.03) / 3.6, 0, 1);
      for (const q of traps) { if (q.full) { if (!p.lamp && rand() < 1 - Math.exp(-rate(q.E) * real) && hop(q, near(q), null)) q.full = false; } else if (p.lamp && !q.coming && rand() < dt * 0.9) { const c = near(q); if (hop(c, q, q)) { q.coming = true; send(new THREE.Vector3(c.x + 1.6, 2.6, c.z + ZC - 0.4), new THREE.Vector3(-1.6, -3.3, 0.4).multiplyScalar(1.6), violet, 0.6); } } }
      // Path of a moving electron: up out of its hollow, across the plateau, down into the next one.
      const v = new THREE.Vector3(); M.forEach((m, i) => { if (!m.on) { balls.hide(34 + i); return; } m.t += dt * 0.9; const k = m.t; if (k < 0.3) v.set(m.a.x, m.a.y + (0.3 - m.a.y) * (k / 0.3), m.a.z); else if (k < 1) v.copy(m.a).lerp(m.b, (k - 0.3) / 0.7).setY(0.3); else v.set(m.b.x, 0.3 + (m.b.y - 0.3) * Math.min(1, (k - 1) / 0.25), m.b.z); balls.at(34 + i, v.x, v.y, v.z); moving.copy(v); if (k >= 1.25) { m.on = false; if (m.trap) { m.trap.full = true; m.trap.coming = false; } else send(m.b, new THREE.Vector3(rand.gauss() * 0.3, 2.3, rand.gauss() * 0.3), green); } });
      const shake = 0.02 + 0.0009 * (p.temp + 40); traps.forEach((q, i) => { if (q.full) balls.at(i, q.x + shake * Math.sin(t * 9 + i * 2), -q.h + 0.14 + shake * Math.abs(Math.sin(t * 13 + i)), q.z + ZC + shake * Math.cos(t * 8 + i * 3)); else balls.hide(i); }); balls.done();
      G.forEach((g, i) => { if (g.life > 0) { g.life -= dt; g.q.addScaledVector(g.v, dt); lights.at(i, g.q.x, g.q.y, g.q.z); } else lights.hide(i); }); lights.done();
      const lit = p.lamp ? 1 : 0; wall.material.color.lerp(lit ? day : night, Math.min(1, dt * 5)); s.key.intensity += ((lit ? s.key.usual : s.key.usual * 0.3) - s.key.intensity) * Math.min(1, dt * 5); star.color.copy(new THREE.Color('#dfe9d2')).lerp(night, lit ? 0 : 0.75).lerp(new THREE.Color('#8dffbb'), level); list.forEach((g) => { g.material.opacity = 0.75 * level; }); bright.material.color.set(lit ? '#fff3c4' : '#4a4f57');
      if ((tick += dt) > 0.12) { tick = 0; if (!p.lamp && dark < 7300) hist.push([dark / 60, level]); const left = CROWD.reduce((a, q) => a + q.n, 0) / CROWD.length; s.read('a', p.lamp ? 'Lamp on: the traps fill up' : `${fmt(dark / 60, 0)} minute${Math.round(dark / 60) === 1 ? '' : 's'} in the dark`); s.read('b', p.lamp ? 'Outshone by the lamp' : level > 0.7 ? 'Bright green' : level > 0.4 ? 'Weaker' : 'Very faint'); s.read('c', `${fmt(left * 100, 0)} % hold an electron`); }
    },
    chart(ctx, w, h, c) { const X = (m) => 40 + (m / 60) * (w - 56), Y1 = (v) => h - 24 - v * (h - 46); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(40, 14); ctx.lineTo(40, h - 24); ctx.lineTo(w - 16, h - 24); ctx.stroke(); ctx.fillStyle = c.muted; ctx.fillText('how bright the star looks', 46, 18); ctx.textAlign = 'center'; for (const m of [0, 15, 30, 45]) ctx.fillText(m, X(m), h - 8); ctx.textAlign = 'right'; ctx.fillText('60 minutes', w - 16, h - 8); ctx.textAlign = 'left'; ctx.strokeStyle = c.good; ctx.lineWidth = 2.6; ctx.beginPath(); hist.filter(([m]) => m <= 60).forEach(([m, v], i) => ctx[i ? 'lineTo' : 'moveTo'](X(m), Y1(v))); ctx.stroke(); if (!hist.length) ctx.fillText('Press “Lights off”', w / 2 - 50, h / 2); },
  };
}
