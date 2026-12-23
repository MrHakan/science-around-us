// Silicon and its relatives: the crystal with one foreign atom, a solar cell, two lamps that give the same
// light, the glowing border inside an LED, a transistor switch, and a small adding machine made of switches.
// Numbers: gap of silicon 1.12 eV; cell of 16 × 16 cm at 21 % (9.7 A × 0.55 V in 1,000 W/m²); bulb 13 lm/W with 5 % visible light;
// LED 100 lm/W; adder = the common 28-transistor circuit for each column.
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { bulb, sun, battery, table } from '../sim/props.js';

const LED = { red: { label: 'Red', nm: 630, eV: 1.97 }, green: { label: 'Green', nm: 525, eV: 2.36 }, blue: { label: 'Blue', nm: 450, eV: 2.76 }, white: { label: 'White', nm: 450, eV: 2.76 } };
const RAYS = { sun: { label: 'Sunlight' }, blue: { label: 'Blue', nm: 450, depth: 0.12 }, red: { label: 'Red', nm: 650, depth: 0.42 }, heat: { label: 'Long heat rays', nm: 1400 } };

export default {
  id: 'semiconductors',
  label: 'A thick slice of silicon under the Sun; blue electrons leave it through a wire and light a lamp',
  shadow: 7,
  views: {
    home: { from: [1.5, 4.6, 11.4], at: [0.6, 2.3, 0] },
    cut: { from: [-0.6, 2.9, 6.6], at: [-0.7, 1.75, 0.6] },
    crystal: { from: [1.7, 3.1, 7.6], at: [0, 2.05, 0] },
    lamps: { from: [0.5, 3.6, 10], at: [0, 1.7, 0] },
    led: { from: [2, 5.1, 9.8], at: [0, 2, 0] },
    transistor: { from: [2.4, 4, 9.2], at: [0.75, 1.3, 0] },
    adder: { from: [-0.5, 8, 8.1], at: [-0.65, 0.2, 0.45] },
    column: { from: [2.4, 4.6, 5], at: [2, 0.4, 0.25] },
  },
  params: {
    mode: { label: 'Show', value: 'cell', options: [{ value: 'cell', label: 'Solar cell', view: 'home' }, { value: 'crystal', label: 'Silicon crystal' }, { value: 'lamps', label: 'Two lamps' }, { value: 'led', label: 'Inside an LED' }, { value: 'transistor', label: 'One switch' }, { value: 'adder', label: 'Adding machine' }] },
    light: { label: 'Strength of the light', min: 0, max: 100, step: 5, value: 100, unit: '%', when: (p) => p.mode === 'cell' },
    ray: { label: 'Kind of light', value: 'sun', options: Object.entries(RAYS).map(([value, o]) => ({ value, label: o.label })), when: (p) => p.mode === 'cell' },
    dope: { label: 'Atom in the middle', value: 'P', options: [{ value: 'Si', label: 'Silicon' }, { value: 'P', label: 'Phosphorus' }, { value: 'B', label: 'Boron' }], when: (p) => p.mode === 'crystal' },
    lumen: { label: 'Light you want', min: 200, max: 1200, step: 100, value: 800, unit: 'lumens', when: (p) => p.mode === 'lamps' },
    colour: { label: 'Colour of the LED', value: 'red', options: Object.entries(LED).map(([value, o]) => ({ value, label: o.label })), when: (p) => p.mode === 'led' },
    way: { label: 'Battery', value: 'on', options: [{ value: 'on', label: 'Right way round' }, { value: 'off', label: 'Wrong way round' }], when: (p) => p.mode === 'led' },
    gate: { label: 'Voltage on the gate', value: false, when: (p) => p.mode === 'transistor' },
    a: { label: 'First number', min: 0, max: 7, step: 1, value: 3, when: (p) => p.mode === 'adder' },
    b: { label: 'Second number', min: 0, max: 7, step: 1, value: 5, when: (p) => p.mode === 'adder' },
  },
  actions: { toggle: 'Flip the switch', more: 'Add one more' },
  readouts: { a: { cell: 'Current', crystal: 'Now', lamps: 'Light', led: 'Now', transistor: 'Now', adder: 'The sum' }, b: { cell: 'Voltage', crystal: 'How many', lamps: 'Power', led: 'Energy floors', transistor: 'The gate', adder: 'In ones and zeros' }, c: { cell: 'Power', crystal: 'It conducts', lamps: 'In 100 hours', led: 'The light', transistor: 'Way out', adder: 'Switches' } },
  notes: {
    border: { title: 'The border', text: 'Above it, silicon with a pinch of phosphorus. Below it, silicon with a pinch of boron. Free electrons from below pass up through it, and few come back.' },
    foreign: { title: 'The odd one out', text: 'Every silicon atom holds on to four neighbours. This place decides whether an electron is left over or missing.' },
    old: { title: 'Glowing wire', text: 'About 2,400 °C hot. Nearly all it sends out is heat that you cannot see.' },
    fall: { title: 'Here electrons fall', text: 'They drop from the upper floor to the lower one. The lost energy leaves as a packet of light.' },
    gatenote: { title: 'Gate', text: 'A metal plate. A paper-thin layer of glass keeps it apart from the silicon.' },
    tile: { title: 'One column', text: '28 switches that work out one digit of the sum and the carry. Blue ones are on.' },
  },
  anchors: ['freed', 'finger', 'load', 'spare', 'cold', 'gap', 'powder', 'channel', 'source', 'sum', 'carry', 'inputs'],

  build(s) {
    const { p } = s, scenes = { cell: cell(s), crystal: crystal(s), lamps: lamps(s), led: led(s), transistor: transistor(s), adder: adder(s) };
    s.ground(-0.15); const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(true); }, light: redo('cell'), ray: redo('cell'), dope: redo('crystal'), lumen: redo('lamps'), colour: redo('led'), way: redo('led'), gate: redo('transistor'), a: redo('adder'), b: redo('adder') },
      act: { toggle() { s.set('mode', 'transistor'); s.set('gate', !p.gate); }, more() { s.set('mode', 'adder'); s.set('b', (p.b + 1) % 8); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const toneOf = (THREE, nm) => { if (nm > 760) return new THREE.Color('#7a3b2e'); const [r, g, b] = wavelengthToRGB(nm).match(/[\d.]+/g).map((v) => v / 255); return new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace); };
/** Even walk along a line of corner points: f(0–1) → point. */
function track(THREE, pts) { const v = pts.map((q) => new THREE.Vector3(...q)), d = [0]; for (let i = 1; i < v.length; i++) d.push(d[i - 1] + v[i].distanceTo(v[i - 1])); const len = d[d.length - 1], out = new THREE.Vector3(); return { len, at(u) { const q = (((u % 1) + 1) % 1) * len; let i = 1; while (d[i] < q) i++; return out.copy(v[i - 1]).lerp(v[i], (q - d[i - 1]) / (d[i] - d[i - 1])); } }; }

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

/** Lamp holder: a turned wooden foot, h high, with a black socket and two brass screws for the wires. */
const holder = (s, h, k = 1) => weld(s, s.group(s.lathe([[0, 0], [0.4, 0], [0.42, 0.04], [0.4, 0.09], [0.26, 0.15], [0.14, 0.26], [0.11, 0.42], [0.12, 0.6], [0.1, 0.82], [0.17, 0.96], [0.2, 1], [0, 1]].map(([x, y]) => [x * k, y * (h - 0.3)]), 'wood', { tex: 'wood', seg: 40 }), s.lathe([[0, 0], [0.24, 0], [0.25, 0.03], [0.25, 0.22], [0.2, 0.27], [0.2, 0.36], [0.16, 0.37], [0.15, 0.3], [0, 0.3]].map(([x, y]) => [x * k, h - 0.3 + y]), 'black', { rough: 0.35, seg: 40 }), ...[-1, 1].map((q) => s.cyl(0.045, 0.05, 'gold', { rot: [Math.PI / 2, 0, 0], at: [q * 0.1 * k, h - 0.17, 0.25 * k], seg: 16 }))));
// ---------- 1. a solar cell, cut open ----------

function cell(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), X = 2.9, Z = 1.3, Y0 = 0.62, YB = 2.35, Y1 = 2.85;
  root.add(table(s, { w: 12, d: 5, h: 0.14, }), s.box(X * 2, YB - Y0, Z * 2, '#e79a8c', { at: [0, (YB + Y0) / 2, 0], opacity: 0.26, rough: 0.15 }), s.box(X * 2, Y1 - YB, Z * 2, 'accent', { at: [0, (Y1 + YB) / 2, 0], opacity: 0.24, rough: 0.15 }), s.box(X * 2 + 0.02, 0.035, Z * 2 + 0.02, 'gold', { at: [0, YB, 0], opacity: 0.55, metal: 0 }));
  // Printed silver fingers and their collecting bar, the aluminium back, clamps for the wires, blocks underneath.
  const FX = [-2.1, -0.7, 0.7, 2.1], line = (w, h, l) => s.extrude([[-w / 2, 0], [w / 2, 0], [w * 0.38, h * 0.7], [w * 0.18, h], [-w * 0.18, h], [-w * 0.38, h * 0.7]], l, 'steel', { rough: 0.45 }), bar = line(0.26, 0.13, X * 2); bar.rotation.y = Math.PI / 2; bar.position.set(0, Y1, -Z + 0.14);
  root.add(weld(s, s.group(s.box(X * 2, 0.16, Z * 2, 'zinc', { at: [0, Y0 - 0.08, 0], tex: 'concrete', texSize: 0.8, metal: 0.6 }), bar, ...FX.map((x) => { const m = line(0.17, 0.13, Z * 2); m.position.set(x, Y1, 0); return m; }), ...[[2.86, Y1 + 0.08, -Z + 0.1], [2.9, Y0 - 0.08, 0.2]].map(([x, y, z]) => s.box(0.3, 0.2, 0.26, 'copper', { at: [x, y, z], r: 0.03 })), ...[-2.4, 2.4].map((x) => s.box(0.34, Y0 - 0.16, 2.1, 'darkwood', { at: [x, (Y0 - 0.16) / 2, 0] })))));
  // The top is etched into tiny pyramids, so that light which bounces off gets a second chance (really thousandths of a millimetre).
  const NQ = 44, NZ = 19, spikes = s.many(new THREE.ConeGeometry(0.094, 0.075, 4, 1, true).rotateY(Math.PI / 4), NQ * NZ, 'accent', { r: 1, opacity: 0.32, rough: 0.2, cast: false, flat: true }); for (let i = 0; i < NQ * NZ; i++) spikes.at(i, -X + ((i % NQ) + 0.5) * (X * 2) / NQ, Y1 + 0.037, -Z + (Math.floor(i / NQ) + 0.5) * (Z * 2) / NZ); spikes.done(); root.add(spikes.mesh);
  const star = sun(s, { r: 0.5 }); star.position.set(-3.4, 5.1, -1.4); root.add(star); const lamp = bulb(s, { size: 1 }); lamp.position.set(4.7, 1.62, 0.2); const foot = holder(s, 1.62); foot.position.set(4.7, 0, 0.2); root.add(lamp, foot);
  const pts = [[2.9, Y1 + 0.08, -Z + 0.1], [3.8, Y1 + 0.08, -0.6], [3.8, 1.5, 0.3], [4.6, 1.45, 0.46], [4.8, 1.45, 0.46], [4.1, 0.5, 0.75], [2.9, Y0 - 0.08, 0.2]], wire = s.rope(16, 'copper', { r: 0.045 }), way = track(THREE, pts); wire.set(pts); root.add(wire.bodies.mesh, wire.joints.mesh); const NW = 22, run = s.many('ball', NW, 'accent', { r: 0.085, cast: false }); root.add(run.mesh); let flow = 0;
  const NP = 40, pho = s.many('ball', NP, 'white', { r: 0.06, cast: false, plain: true }), P = Array.from({ length: NP }, () => ({ on: false, q: new THREE.Vector3() })), NE = 46, el = s.many('ball', NE, 'accent', { r: 0.1, cast: false }), ho = s.many('ball', NE, 'warn', { r: 0.1, cast: false, opacity: 0.75 }), E = Array.from({ length: NE }, () => ({ on: false, e: new THREE.Vector3(), h: new THREE.Vector3(), eOn: false, hOn: false, age: 0 })), sparkle = s.glow('sun', 0.5, { opacity: 0.8 }); root.add(pho.mesh, el.mesh, ho.mesh, sparkle); let due = 0, last = E[0], spark = 0;
  const D = new THREE.Vector3(0.62, -1.95, 0.42), newP = () => { const o = P.find((q) => !q.on); if (!o) return; const nm = p.ray === 'sun' ? [450, 500, 550, 600, 650, 700, 1000, 1400][rand.int(0, 7)] : RAYS[p.ray].nm; o.on = true; o.nm = nm; o.q.set(rand.range(-X + 0.2, X - 0.3), Y1, rand.range(-Z + 0.3, Z - 0.05)).addScaledVector(D, -1.35); o.stop = nm > 1107 ? -1 : Y1 - (nm > 900 ? 0.8 : clamp(((nm - 400) / 300) * 0.5, 0.06, 0.55)) * (Y1 - Y0) * rand.range(0.7, 1.3); pho.tint(P.indexOf(o), toneOf(THREE, nm)); };
  s.anchor('border', () => root.visible && [-2.5, YB, Z]); s.anchor('freed', () => root.visible && (last.eOn ? last.e : [-0.6, 2.2, 0.9])); s.anchor('finger', () => root.visible && [FX[1], Y1 + 0.12, Z - 0.1]); s.anchor('load', () => root.visible && [4.7, 2.4, 0.4]);
  s.label('silicon with phosphorus', () => root.visible && [0.9, (Y1 + YB) / 2 - 0.03, Z], { side: 'center', plain: true }); s.label('silicon with boron', () => root.visible && [0.9, 0.8, Z], { side: 'center', plain: true });
  const good = () => (p.ray === 'heat' ? 0 : p.light / 100);
  return {
    root,
    refresh(first) { if (first) { P.forEach((o) => { o.on = false; }); E.forEach((o) => { o.on = false; }); for (let i = 0; i < 6 * good(); i++) { const o = E[i]; Object.assign(o, { on: true, eOn: true, hOn: true, age: 1 }); o.e.set(rand.range(-X, X), rand.range(1.2, 2.7), rand.range(-1, 1)); o.h.set(rand.range(-X, X), rand.range(0.9, 2), rand.range(-1, 1)); } } const k = good(), I = 9.7 * k, V = k > 0 ? 0.55 + 0.026 * Math.log(k) : 0; lamp.light(k ** 1.3); star.halo.material.opacity = 0.55 * p.light / 100; s.read('a', k === 0 ? (p.light && p.ray === 'heat' ? 'The long heat rays pass straight through' : 'Dark: no current') : `${fmt(I, 1)} amperes`); s.read('b', `${fmt(V, 2)} volts from one cell`); s.read('c', `${fmt(I * V, 1)} watts for a cell as big as a hand`); },
    update(dt, t) {
      due += dt * 11 * (p.light / 100); while (due > 1) { due--; newP(); } spark = Math.max(0, spark - dt * 2.5);
      P.forEach((o, i) => { if (!o.on) { pho.hide(i); return; } o.q.addScaledVector(D, dt * 1.5); if (o.q.y < o.stop) { o.on = false; const w = E.find((q) => !q.on); if (w) { Object.assign(w, { on: true, eOn: true, hOn: true, age: 0 }); w.e.copy(o.q); w.h.copy(o.q); w.h.x -= 0.12; if (o.q.z > 0.1 && o.q.y < YB - 0.2 && Math.abs(o.q.x + 0.6) < 1.8 && (!last.eOn || last.age > 2.2)) { last = w; sparkle.position.copy(o.q); spark = 1; } } } else if (o.q.y < -0.1 || (o.stop < 0 && o.q.y < Y0)) o.on = false; if (o.on) pho.at(i, o.q.x, o.q.y, o.q.z); else pho.hide(i); });
      const n = Math.sqrt(dt) * 0.42; E.forEach((o, i) => {
        if (o.on) { o.age += dt; if (o.eOn) { const up = o.e.y > YB - 0.12 && o.e.y < YB + 0.2; o.e.x += rand.gauss() * n; o.e.z = clamp(o.e.z + rand.gauss() * n, -Z + 0.1, Z - 0.1); o.e.y = clamp(o.e.y + rand.gauss() * n * 0.8 + (up ? 2.6 : o.e.y < YB ? 0.32 : 0.1) * dt, Y0 + 0.12, Y1 - 0.1); if (o.e.y > YB + 0.1) { const f = FX.reduce((a, b) => (Math.abs(b - o.e.x) < Math.abs(a - o.e.x) ? b : a)); o.e.x += Math.sign(f - o.e.x) * dt * 0.9; if (Math.abs(f - o.e.x) < 0.1 && o.e.y > Y1 - 0.3) o.eOn = false; } o.e.x = clamp(o.e.x, -X + 0.1, X - 0.1); }
          if (o.hOn) { const down = o.h.y > YB - 0.2; o.h.x = clamp(o.h.x + rand.gauss() * n * 0.7, -X + 0.1, X - 0.1); o.h.z = clamp(o.h.z + rand.gauss() * n * 0.7, -Z + 0.1, Z - 0.1); o.h.y += rand.gauss() * n * 0.6 - (down ? 2.2 : 0.42) * dt; if (o.h.y < Y0 + 0.1) o.hOn = false; } if (!o.eOn && !o.hOn) o.on = false; }
        if (o.on && o.eOn) el.at(i, o.e.x, o.e.y, o.e.z); else el.hide(i); if (o.on && o.hOn) ho.at(i, o.h.x, o.h.y, o.h.z); else ho.hide(i); });
      flow += dt * 0.09 * good(); for (let i = 0; i < NW; i++) { way.at(flow + i / NW); const q = way.at(flow + i / NW); run.at(i, q.x, q.y + 0.03, q.z + 0.03); } sparkle.material.opacity = spark * 0.8; sparkle.visible = spark > 0; pho.done(); el.done(); ho.done(); run.done();
    },
  };
}

// ---------- 2. the crystal and one foreign atom ----------

function crystal(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), A = 2.3, atoms = [], bonds = []; root.visible = false; root.position.set(0, 2.05, 0);
  const base = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], C = new THREE.Vector3(1.25, 1.25, 1.25);
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) for (const b of base) for (const k of [0, 0.25]) { const v = new THREE.Vector3(x + b[0] + k, y + b[1] + k, z + b[2] + k).sub(C); if (Math.abs(v.x) < 0.88 && Math.abs(v.y) < 0.76 && Math.abs(v.z) < 0.51) atoms.push(v.multiplyScalar(A)); }
  const near = A * Math.sqrt(3) / 4; for (let i = 0; i < atoms.length; i++) for (let j = 0; j < i; j++) if (Math.abs(atoms[i].distanceTo(atoms[j]) - near) < 0.02) bonds.push([i, j]);
  const links = atoms.map((_, i) => bonds.filter((b) => b.includes(i)).length), far = (v) => Math.hypot(v.x, v.y) - v.z * 0.9, mid = atoms.reduce((a, v, i) => (links[i] === 4 && (a < 0 || far(v) < far(atoms[a])) ? i : a), -1), balls = s.many('ball', atoms.length, 'stone', { r: 0.17 }), sticks = s.many(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), bonds.length, 'bone', { cast: false }), el = s.many('ball', bonds.length * 2, 'accent', { r: 0.05, cast: false }), odd = s.ball(0.24, 'gold', { metal: 0, rough: 0.5 }), free = s.ball(0.12, 'accent', { glow: 0.35 }), hole = s.ball(0.12, 'warn', { opacity: 0.8 }), halo = s.glow('accent', 0.8, { opacity: 0.5 }); root.add(balls.mesh, sticks.mesh, el.mesh, odd, free, hole, halo);
  odd.material = odd.material.clone(); const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), m = new THREE.Vector3(); bonds.forEach(([i, j], k) => { m.copy(atoms[i]).add(atoms[j]).multiplyScalar(0.5); d.copy(atoms[i]).sub(atoms[j]); q.setFromUnitVectors(up, d.clone().normalize()); sticks.turn(k, m.x, m.y, m.z, [1, d.length(), 1], q); }); sticks.done(); odd.position.copy(atoms[mid]);
  const centre = (k) => m.copy(atoms[bonds[k][0]]).add(atoms[bonds[k][1]]).multiplyScalar(0.5).clone(), touch = bonds.map(([i, j]) => bonds.map((_, k) => k).filter((k) => bonds[k].includes(i) || bonds[k].includes(j)).filter((k) => !(bonds[k][0] === i && bonds[k][1] === j))); let from = 0, to = 0, k = 0, gone = -1; const start = bonds.findIndex((b) => b.includes(mid)), a = new THREE.Vector3(), b = new THREE.Vector3();
  s.anchor('foreign', () => root.visible && odd); s.anchor('spare', () => root.visible && (p.dope === 'P' ? free : p.dope === 'B' ? hole : [root.position.x + 0.4, 2.6, 0.9]));
  return {
    root, refresh() { odd.material.color.copy(s.tone(p.dope === 'P' ? 'gold' : p.dope === 'B' ? 'leaf' : 'stone')); odd.scale.setScalar(p.dope === 'Si' ? 0.72 : 1); from = to = start; k = 0; free.visible = halo.visible = p.dope === 'P'; hole.visible = p.dope === 'B'; s.read('a', { Si: 'Pure silicon: every electron is busy', P: 'Phosphorus brings five electrons, one too many', B: 'Boron brings three electrons, one too few' }[p.dope]); s.read('b', p.dope === 'Si' ? 'Hardly any electron is free' : 'One such atom in 5 million is enough'); s.read('c', p.dope === 'Si' ? 'Very badly' : `More than ${p.dope === 'P' ? '400,000' : '100,000'} times better`); },
    update(dt, t) {
      k += dt * (p.dope === 'P' ? 1.7 : 1.1); if (k >= 1) { k = 0; from = to; const list = touch[to].filter((q) => centre(q).z > 0.05 && Math.abs(centre(q).x) < 1.5); to = list[rand.int(0, list.length - 1)] ?? to; } a.copy(centre(from)).lerp(centre(to), k * k * (3 - 2 * k)); gone = p.dope === 'B' ? (k < 0.5 ? from : to) : -1; if (p.dope === 'P') { a.addScaledVector(a.clone().normalize(), 0.16); free.position.copy(a); halo.position.copy(a); } hole.position.copy(a);
      atoms.forEach((v, i) => { const w = 0.012; balls.at(i, v.x + w * Math.sin(t * 7 + i), v.y + w * Math.sin(t * 8 + i * 2), v.z + w * Math.sin(t * 6 + i * 3), i === mid ? 0.01 : 1); }); balls.done();
      bonds.forEach(([i, j], n) => { for (const e of [0, 1]) { if (n === gone && e) { el.hide(n * 2 + e); continue; } const u = 0.5 + 0.17 * Math.sin(t * 2.4 + n * 1.7 + e * Math.PI), c = 0.07 * Math.cos(t * 2.4 + n * 1.7 + e * Math.PI); el.at(n * 2 + e, atoms[i].x + (atoms[j].x - atoms[i].x) * u + c, atoms[i].y + (atoms[j].y - atoms[i].y) * u + c, atoms[i].z + (atoms[j].z - atoms[i].z) * u - c); } }); el.done();
    },
  };
}

// ---------- 3. the same light from two lamps ----------

function lamps(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(9); root.visible = false; const XO = -2.3, XL = 2.3, H = 2.55;
  const mk = (x) => { const g = s.group(holder(s, 0.62, 1.25)); g.position.set(x, 0, -0.7); root.add(g); return g; }, l = mk(XO), r = mk(XL), old = bulb(s, { size: 1.9 }), bend = (pts) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(pts.length * 6).map((v) => [Math.max(0, v.x), v.y]);
  // LED lamp: screw base, white body with cooling ribs of metal, frosted dome.
  const body = weld(s, s.group(s.lathe(bend([[0.2, 0.02], [0.27, 0.05], [0.29, 0.2], [0.34, 0.5], [0.47, 0.88], [0.55, 1.1], [0.56, 1.2], [0.52, 1.23]]), 'white', { rough: 0.35, at: [0, 0.72, 0], seg: 72 }), ...Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283, m = s.extrude([[0.27, 0.12], [0.31, 0.14], [0.375, 0.5], [0.505, 0.88], [0.575, 1.06], [0.52, 1.06], [0.46, 0.88], [0.33, 0.5]], 0.028, 'zinc', { rough: 0.4 }); m.position.y = 0.72; m.rotation.y = a; return m; }), s.lathe([[0.2, 0.56], ...Array.from({ length: 12 }, (_, i) => [0.235 + (i % 2) * 0.022, 0.57 + i * 0.016]), [0.2, 0.77]], 'steel', { rough: 0.28 }))), dome = s.lathe(bend([[0.545, 1.21], [0.585, 1.4], [0.55, 1.66], [0.38, 1.88], [0.16, 1.975], [0, 1.985]]), '#fff3c4', { at: [0, 0.72, 0], plain: true, seg: 72 }), glow = s.glow('sun', 3.6, { opacity: 0.55 }); root.add(table(s, { w: 9.6, d: 5.6, h: 0.14 })); old.position.y = 0.5; old.light(1); glow.position.y = 2.2; l.add(old); r.add(body, dome, glow);
  const N = 100, cube = new THREE.BoxGeometry(0.235, 0.235, 0.235), W = { oh: s.many(cube, N, 'hot'), ol: s.many(cube, N, 'yellow'), lh: s.many(cube, N, 'hot'), ll: s.many(cube, N, 'yellow') }; for (const v of Object.values(W)) root.add(v.mesh); const top = {}, stack = (key, n, x) => { const full = Math.floor(n), rest = n - full; for (let i = 0; i < N; i++) { const sc = i < full ? 1 : i === full ? rest : 0; if (sc < 0.05) { W[key].hide(i); continue; } const lay = Math.floor(i / 12), j = i % 12; W[key].at(i, x + (j % 4 - 1.5) * 0.255, 0.12 * sc + lay * 0.25, 1.35 + (Math.floor(j / 4) - 1) * 0.255, sc); } W[key].done(); top[key] = [x, 0.25 * Math.ceil(n / 12), 1.5]; };
  const NR = 90, rays = s.many('ball', NR, 'white', { r: 0.05, cast: false, plain: true }), R = Array.from({ length: NR }, () => ({ q: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, w: rand() })); root.add(rays.mesh); const heat = new THREE.Color('#c4472f'), vis = new THREE.Color('#ffd84a');
  const tag = (key, x, word) => s.label('', () => root.visible && [x, top[key]?.[1] ?? 0.4, 1.4], { side: 'top', plain: true }), T = { oh: tag('oh', XO - 0.62), ol: tag('ol', XO + 0.62), lh: tag('lh', XL - 0.62), ll: tag('ll', XL + 0.62) };
  s.anchor('old', () => root.visible && [XO, 2, -0.45]); s.anchor('cold', () => root.visible && [XL + 0.35, 1.7, -0.35]); s.label('old bulb', () => root.visible && [XO, 3.15, -0.7], { side: 'top' }); s.label('LED lamp', () => root.visible && [XL, 3.15, -0.7], { side: 'top' });
  return {
    root, refresh() { const po = p.lumen / 13.3, pl = p.lumen / 100, vo = p.lumen / 247, vl = p.lumen / 320; stack('oh', po - vo, XO - 0.62); stack('ol', vo, XO + 0.62); stack('lh', pl - vl, XL - 0.62); stack('ll', vl, XL + 0.62); T.oh.set(`heat ${fmt(po - vo, 0)} W`); T.ol.set(`light ${fmt(vo, 1)} W`); T.lh.set(`heat ${fmt(pl - vl, 1)} W`); T.ll.set(`light ${fmt(vl, 1)} W`); s.read('a', `Both give ${fmt(p.lumen, 0)} lumens`); s.read('b', `Old bulb ${fmt(po, 0)} W, LED ${fmt(pl, 0)} W`); s.read('c', `${fmt(po / 10, 1)} against ${fmt(pl / 10, 1)} kilowatt-hours`); },
    update(dt) { R.forEach((o, i) => { if ((o.life -= dt) <= 0) { const left = o.w < 0.8, hot = left && rand() > 0.07; if (!left && rand() > 0.35) { o.life = 0.4; rays.hide(i); o.off = true; return; } o.off = false; o.life = rand.range(0.7, 1.3); o.q.set(left ? XO : XL, H - 0.4, -0.7); o.v.set(rand.gauss(), rand.gauss() * 0.8 + 0.2, rand.gauss()).normalize(); o.q.addScaledVector(o.v, 0.55); o.v.multiplyScalar(1.5); rays.tint(i, hot ? heat : vis); } if (o.off) return; o.q.addScaledVector(o.v, dt); rays.at(i, o.q.x, o.q.y, o.q.z); }); rays.done(); },
  };
}

// ---------- 4. the energy floors inside an LED ----------

function led(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), X = 3.6, D = 1.7, K = 0.72, Y0 = 0.75; root.visible = false; let step = 0, gap = 1.5, due = 0; const lastFall = new THREE.Vector3(0, 2, 0);
  const lift = (x) => step / (1 + Math.exp(-x * 5.5)), upper = s.surface(48, 4, X * 2, D, 'accent', { opacity: 0.5, cast: false }), lower = s.surface(48, 4, X * 2, D, '#e79a8c', { opacity: 0.6, cast: false }); root.add(upper, lower, table(s, { w: 9.4, d: 5, h: 0.14 }));
  const bat = battery(s, { h: 1, r: 0.22 }); bat.rotation.z = Math.PI / 2; bat.position.set(0.5, 0.24, 1.6); root.add(bat); const wires = [[-1, -0.3], [1, 0.5]].map(([sg]) => { const r = s.rope(8, 'copper', { r: 0.035 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), signs = [s.label('−', () => root.visible && [-0.62, 0.5, 1.6], { side: 'top' }), s.label('+', () => root.visible && [0.62, 0.5, 1.6], { side: 'top' })];
  const NE = 26, el = s.many('ball', NE, 'accent', { r: 0.11 }), ho = s.many('ball', NE, 'warn', { r: 0.11 }), E = Array.from({ length: NE }, () => ({ x: rand.range(-X, -0.4), z: rand.range(-0.7, 0.7), f: 0 })), H = Array.from({ length: NE }, () => ({ x: rand.range(0.4, X), z: rand.range(-0.7, 0.7), hid: 0 })), NF = 30, pho = s.many('ball', NF, 'white', { r: 0.08, cast: false, plain: true }), F = Array.from({ length: NF }, () => ({ life: 0, q: new THREE.Vector3(), v: new THREE.Vector3() })), flash = s.glow('#ffffff', 1.1, { opacity: 0.8 }), plate = s.box(3.4, 0.09, D, 'yellow', { at: [0, 4.05, 0], opacity: 0.55 }), ruler = s.arrow('hot', { r: 0.03 }); root.add(el.mesh, ho.mesh, pho.mesh, flash, plate, ruler); let nF = 0, fl = 0, hue = new THREE.Color(); const warm = new THREE.Color('#ffd84a');
  const g = s.label('', () => root.visible && [-X + 0.35, Y0 + gap / 2, 0.9], { side: 'right', tone: 'hot' });
  s.anchor('fall', () => root.visible && [0, Y0 + step / 2 + gap / 2, 0.3]); s.anchor('gap', () => root.visible && [-X + 0.35, Y0 + gap * 0.75, 0.9]); s.anchor('powder', () => root.visible && plate.visible && [0.9, 4.1, 0.6]);
  s.label('upper floor: free electrons', () => root.visible && [-1.9, Y0 + gap + 0.5, 0], { side: 'top', plain: true }); s.label('lower floor: empty places', () => root.visible && [2.2, Y0 + step + 0.05, 0.95], { side: 'bottom', plain: true });
  const light = () => { const f = F[nF]; f.life = 2.4; f.q.copy(lastFall); f.v.set(rand.gauss() * 0.35, 1.5, rand.gauss() * 0.25); f.w = false; pho.tint(nF, hue); nF = (nF + 1) % NF; };
  return {
    root, refresh() { const c = LED[p.colour], on = p.way === 'on'; gap = c.eV * K; step = on ? 0.16 : 1.5; hue = toneOf(THREE, c.nm); upper.set((x) => Y0 + gap + lift(x)); lower.set((x) => Y0 + lift(x)); plate.visible = p.colour === 'white'; plate.position.y = Y0 + gap + (on ? 1.3 : 1.9); ruler.set([-X + 0.35, Y0 + 0.03, 0.9], [-X + 0.35, Y0 + gap - 0.02, 0.9]); g.set(`${fmt(c.eV, 1)} eV`); signs[0].set(on ? '−' : '+'); signs[1].set(on ? '+' : '−'); bat.rotation.z = on ? -Math.PI / 2 : Math.PI / 2; bat.position.x = on ? -0.5 : 0.5; wires[0].set([[-X + 0.1, Y0 + 0.02, 0.8], [-X + 0.1, 0.24, 1.6], [-0.5, 0.24, 1.6]]); wires[1].set([[X - 0.1, Y0 + step, 0.8], [X - 0.1, 0.24, 1.6], [0.5, 0.24, 1.6]]); E.forEach((o) => { o.f = 0; o.x = Math.min(o.x, -0.35); }); H.forEach((o) => { o.x = Math.max(o.x, 0.35); }); s.read('a', on ? 'Current flows, light comes out' : 'The ramp is too steep: no current, no light'); s.read('b', `${fmt(c.eV, 2)} electronvolts apart`); s.read('c', on ? (p.colour === 'white' ? 'Blue and yellow together look white' : `${c.nm} nm: ${c.label.toLowerCase()}`) : 'Dark'); },
    update(dt, t) {
      const on = p.way === 'on', n = Math.sqrt(dt) * 0.5; E.forEach((o, i) => { if (o.f > 0) { o.f += dt * 2.6; const y = Y0 + lift(o.x) + gap * (1 - Math.min(1, o.f - 0.001) ** 2) + 0.11; el.at(i, o.x, y, o.z); if (o.f >= 1) { lastFall.set(o.x, Y0 + gap * 0.55, o.z); fl = 1; light(); o.f = 0; o.x = -X + 0.1; o.z = rand.range(-0.7, 0.7); const h = H[o.h]; h.x = X - 0.1; h.hid = 0; } return; }
        o.x += rand.gauss() * n + (on ? 0.34 : -0.05) * dt; o.x = clamp(o.x, -X + 0.1, on ? 0.6 : -0.42); o.z = clamp(o.z + rand.gauss() * n, -0.72, 0.72); el.at(i, o.x, Y0 + gap + lift(o.x) + 0.11, o.z); });
      H.forEach((o, i) => { if (!o.hid) { o.x = clamp(o.x + rand.gauss() * n - (on ? 0.34 : -0.05) * dt, on ? -0.6 : 0.42, X - 0.1); o.z = clamp(o.z + rand.gauss() * n, -0.72, 0.72); } ho.at(i, o.x, Y0 + lift(o.x) - 0.02, o.z); });
      due += dt; if (on && due > 0.3) { const e = E.find((o) => !o.f && o.x > -0.4), j = H.findIndex((o) => !o.hid && o.x < 0.45); if (e && j >= 0) { due = 0; e.f = 0.001; e.h = j; H[j].hid = 1; H[j].x = e.x; H[j].z = e.z; } }
      F.forEach((o, i) => { if (o.life > 0) { o.life -= dt; o.q.addScaledVector(o.v, dt); if (p.colour === 'white' && !o.w && o.q.y > plate.position.y) { o.w = true; if (rand() < 0.65) pho.tint(i, warm); } pho.at(i, o.q.x, o.q.y, o.q.z); } else pho.hide(i); }); fl = Math.max(0, fl - dt * 3); flash.visible = fl > 0; flash.position.copy(lastFall); flash.material.opacity = fl * 0.6; flash.material.color.copy(hue); el.done(); ho.done(); pho.done();
    },
  };
}

// ---------- 5. one transistor ----------

function transistor(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(33), Y = 1.25, ZF = 1.15; root.visible = false;
  // Silicon with its two wells, walls of glass that fence the switch in, the thin glass layer, and slanting shoulders beside the gate.
  const well = (x) => { const w = 0.85, r = 0.24, arc = (cx, a) => Array.from({ length: 7 }, (_, i) => { const q = a + (i / 6) * Math.PI / 2; return [cx + Math.cos(q) * r, 0.64 + r + Math.sin(q) * r]; }); return s.extrude([[x - w, 1.06], ...arc(x - w + r, Math.PI), ...arc(x + w - r, Math.PI * 1.5), [x + w, 1.06]], ZF * 2 + 0.01, 'accent', { opacity: 0.45, rough: 0.2 }); };
  root.add(table(s, { w: 11, d: 4.6, h: 0.14 }), s.box(6, 0.95, ZF * 2, '#e79a8c', { at: [0, 0.52, 0], opacity: 0.55, rough: 0.25 }), well(-1.95), well(1.95), ...[-1, 1].map((k) => s.box(0.24, 0.5, ZF * 2 + 0.02, 'ice', { at: [k * 2.94, 0.83, 0], opacity: 0.85 })), s.box(2.3, 0.07, ZF * 2, 'glass', { at: [0, 1.06, 0], opacity: 0.8 }));
  root.add(weld(s, s.group(...[-1, 1].map((k) => s.extrude([[k * 1.1, 1.09], [k * 1.42, 1.09], [k * 1.38, 1.2], [k * 1.28, 1.32], [k * 1.1, 1.39]], ZF * 2, '#dfe5d8', { rough: 0.5 })), ...[-2.2, 2.2].flatMap((x) => [s.extrude([[x - 0.3, 1.04], [x + 0.3, 1.04], [x + 0.36, 1.2], [x - 0.36, 1.2]], ZF * 2 - 0.1, 'copper', { bevel: 0.015, rough: 0.35 }), s.ball(0.1, 'steel', { at: [x, 1.22, -0.5] })]), s.ball(0.1, 'steel', { at: [0, 1.43, -0.5] }))));
  const gate = s.box(2.2, 0.32, ZF * 2, 'steel', { at: [0, 1.26, 0], opacity: 0.96, r: 0.03, rough: 0.4 }); gate.material = gate.material.clone(); root.add(gate); const channel = s.box(2.3, 0.1, ZF * 2, 'accent', { at: [0, 0.98, 0], opacity: 0.5, cast: false }); root.add(channel);
  const lamp = bulb(s, { size: 1 }); lamp.position.set(3.9, 1.3, -0.5); const foot = holder(s, 1.3); foot.position.set(3.9, 0, -0.5); root.add(lamp, foot); const rope = (pts, col = 'copper') => { const r = s.rope(12, col, { r: 0.045 }); r.set(pts); root.add(r.bodies.mesh, r.joints.mesh); }; rope([[2.2, 1.2, -0.5], [2.2, 1.75, -0.5], [3.1, 1.75, -0.5], [3.45, 1.2, -0.3], [3.8, 1.13, -0.22]]); rope([[-2.2, 1.2, -0.5], [-2.2, 1.9, -0.5], [-3.6, 1.9, -0.5]]); rope([[0, 1.4, -0.5], [0, 2.3, -0.5]], 'warn'); const knob = s.lathe([[0, 0], [0.09, 0], [0.12, 0.05], [0.12, 0.09], [0.24, 0.13], [0.26, 0.2], [0.22, 0.28], [0, 0.31]], 'warn', { at: [0, 2.28, -0.5], rough: 0.35 }); root.add(knob);
  const NE = 60, el = s.many('ball', NE, 'accent', { r: 0.085, cast: false }), E = Array.from({ length: NE }, (_, i) => ({ x: (i % 2 ? 1 : -1) * rand.range(1.2, 2.7), y: rand.range(0.72, 1), z: rand.range(-1, 1), v: 0 })), plus = s.many('ball', 14, 'hot', { r: 0.075, cast: false }); root.add(el.mesh, plus.mesh); let k = 0; for (let i = 0; i < 14; i++) plus.at(i, -0.95 + (i % 7) * 0.317, 1.25, i < 7 ? ZF + 0.01 : 0.35); plus.done();
  s.onClick(gate, () => s.set('gate', !p.gate)); s.onClick(knob, () => s.set('gate', !p.gate));
  s.anchor('gatenote', () => root.visible && [0.5, 1.42, 0.8]); s.anchor('channel', () => root.visible && [-0.1, 0.96, ZF]); s.anchor('source', () => root.visible && [-1.9, 0.86, ZF]);
  s.label('way in', () => root.visible && [-2.2, 1.98, -0.5], { side: 'top' }); s.label('way out', () => root.visible && [2.2, 1.8, -0.5], { side: 'top' }); const sign = s.label('gate', () => root.visible && [0, 2.62, -0.5], { side: 'top' });
  return {
    root, refresh() { sign.set(p.gate ? 'gate: on' : 'gate: off'); s.read('a', p.gate ? 'The switch is on: current flows' : 'The switch is off: no way through'); s.read('b', p.gate ? '1' : '0'); s.read('c', p.gate ? '1' : '0'); },
    update(dt, t) {
      k += clamp((p.gate ? 1 : 0) - k, -dt * 2, dt * 2); channel.material.opacity = 0.5; channel.visible = k > 0.05; channel.scale.y = Math.max(0.05, k); plus.mesh.visible = k > 0.3; lamp.light(k > 0.6 ? (k - 0.6) * 2.5 : 0); const n = Math.sqrt(dt) * 0.4;
      E.forEach((o, i) => { const inside = Math.abs(o.x) < 1.1; o.x += rand.gauss() * n + (k > 0.6 ? 0.95 : 0) * dt; o.z = clamp(o.z + rand.gauss() * n, -1.05, 1.08); if (k > 0.6) { if (o.x > 2.75) { o.x = -2.7; } if (o.x < -2.75) o.x = -2.75; if (Math.abs(o.x) < 1.15) o.y += (0.98 - o.y) * Math.min(1, dt * 8); else o.y = clamp(o.y + rand.gauss() * n * 0.5, 0.7, 1.02); } else if (inside) { o.x += Math.sign(o.x || 1) * dt * 5; } else { const sg = Math.sign(o.x); o.x = sg * clamp(Math.abs(o.x), 1.16, 2.72); o.y = clamp(o.y + rand.gauss() * n * 0.5, 0.7, 1.02); } el.at(i, o.x, o.y, o.z); }); el.done();
    },
  };
}

// ---------- 6. three columns of switches ----------

function adder(s) {
  const { p, THREE } = s, root = s.add(s.group()), CX = [2, 0, -2], ZA = -2.55, ZB = -1.75, ZS = 2.45; root.visible = false; root.add(table(s, { w: 10, d: 7.6, h: 0.14 }));
  // Circuit board: lacquered plate with copper tracks under the lacquer, plated holes, and screws in its corners.
  const plan = s.group(s.box(8.2, 0.16, 6.2, '#3d5a52', { at: [-0.6, 0.08, 0], r: 0.04, rough: 0.35 })), rnd = s.rng(44); for (const x of [-4.45, 3.25]) for (const z of [-2.85, 2.85]) plan.add(s.cyl(0.17, 0.02, '#c9b26a', { at: [x, 0.165, z] }), s.cyl(0.12, 0.08, 'steel', { at: [x, 0.19, z], seg: 28 }), s.box(0.18, 0.02, 0.03, 'black', { at: [x, 0.235, z], r: 0 }));
  for (let i = 0; i < 26; i++) { const x = rnd.range(-4.2, 2.9), z = rnd.pick([-2.2, -1.35, -1.15, 1.75, 1.95, 2.95, -2.95]) + rnd.range(-0.05, 0.05), l = rnd.range(0.5, 1.6), x1 = Math.min(3.1, x + l), d = rnd.pick([-0.22, 0.22]), y = 0.163; const track = (a, b, c, q) => { const m = s.box(Math.hypot(c - a, q - b) + 0.03, 0.006, 0.035, '#5d8172', { r: 0, at: [(a + c) / 2, y, (b + q) / 2], rot: [0, -Math.atan2(q - b, c - a), 0], cast: false, rough: 0.35 }); plan.add(m); }; track(x, z, x1, z); track(x1, z, x1 + 0.2, z + d); for (const [a, b] of [[x, z], [x1 + 0.2, z + d]]) plan.add(s.cyl(0.05, 0.012, '#c9b26a', { at: [a, y, b], seg: 14, cast: false })); }
  root.add(weld(s, plan));
  const lampOf = (x, z, r = 0.27) => { const m = s.ball(r, 'white', { at: [x, 0.32, z] }), g = s.glow('sun', r * 5, { opacity: 0.6 }); m.material = m.material.clone(); g.position.set(x, 0.5, z); root.add(m, g, s.lathe([[r * 0.98, 0.32], [r * 1.12, 0.32], [r * 1.18, 0.27], [r * 1.18, 0.16], [0, 0.16]], 'black', { at: [x, 0, z], rough: 0.4, seg: 40 })); return (v) => { m.material.color.copy(s.tone(v ? 'yellow' : 'stone')); g.visible = v; }; }, tag = (x, z, col = false) => s.label('', () => root.visible && [x, 0.32, z], { side: 'center', plain: true });
  const LA = CX.map((x) => lampOf(x, ZA)), LB = CX.map((x) => lampOf(x, ZB)), LS = [...CX, -4].map((x) => lampOf(x, ZS, 0.36)), TA = CX.map((x) => tag(x, ZA)), TB = CX.map((x) => tag(x, ZB)), TS = [...CX, -4].map((x) => tag(x, ZS)); [1, 2, 4, 8].forEach((v, i) => s.label(`worth ${v}`, () => root.visible && [[...CX, -4][i], 0.2, ZS + 0.52], { side: 'bottom', plain: true }));
  // The 28 switches of one column: signal at the gate (A, B, carry in C, not-carry K, not-sum S) and kind.
  const LIST = [...'ABCABABCKABCKS'], sw = s.many(new THREE.BoxGeometry(0.17, 0.12, 0.17), 84, 'white'), legs = s.many(new THREE.BoxGeometry(0.05, 0.05, 0.34), 84, 'copper', { cast: false }); root.add(sw.mesh, legs.mesh); const on = s.tone('accent'), offC = s.tone('bone'), H = 0.24;
  CX.forEach((x, c) => { root.add(s.box(1.56, 0.08, 2.3, 'black', { at: [x, 0.2, 0.35], r: 0.03, rough: 0.35 })); LIST.forEach((_, i) => { for (const u of [0, 1]) { const n = c * 28 + i * 2 + u, X = x - 0.6 + (i % 7) * 0.2, Z = 0.35 + (u ? 0.28 : -0.85) + Math.floor(i / 7) * 0.56; sw.at(n, X, 0.3, Z); legs.at(n, X, 0.26, Z); } }); }); sw.done(); legs.done();
  const wire = (pts, r = 0.03) => { const w = s.rope(8, '#ffffff', { r, cast: false }); w.set(pts); root.add(w.bodies.mesh, w.joints.mesh); w.bodies.mesh.material = w.joints.mesh.material = w.bodies.mesh.material.clone(); w.bodies.mesh.material.color.set('#ffffff'); const set = (v) => { const q = s.tone(v ? 'yellow' : 'stone'); for (let i = 0; i < 8; i++) { w.bodies.tint(i, q); w.joints.tint(i, q); } w.set(pts); }; return set; };
  const WA = CX.map((x) => wire([[x - 0.45, H, ZA], [x - 0.6, H, ZA], [x - 0.6, H, -0.8]])), WB = CX.map((x) => wire([[x, H, ZB], [x, H, -0.8]])), WC = [0, 1, 2].map((c) => (c < 2 ? wire([[CX[c] - 0.78, H + 0.04, 0.35], [CX[c + 1] + 0.78, H + 0.04, 0.35]], 0.06) : wire([[CX[2] - 0.78, H + 0.04, 0.35], [-4, H + 0.04, 0.35], [-4, H + 0.04, ZS - 0.3]], 0.06))), WS = CX.map((x) => wire([[x, H, 1.5], [x, H, ZS]]));
  const TC = [0, 1, 2].map((c) => s.label('', () => root.visible && [c < 2 ? CX[c] - 1 : -3.5, 0.42, 0.35], { side: 'top', tone: 'hot' })); s.label('first number', () => root.visible && [-2.75, 0.4, ZA], { side: 'left' }); s.label('second number', () => root.visible && [-2.75, 0.4, ZB], { side: 'left' }); let clock = 9, shown = -1;
  s.anchor('inputs', () => root.visible && [2.25, 0.4, ZA]); s.anchor('tile', () => root.visible && [2.5, 0.36, 0.9]); s.anchor('sum', () => root.visible && [LS.length && CX.concat(-4)[Math.max(0, Math.floor(Math.log2(Math.max(1, p.a + p.b))))], 0.6, ZS]); s.anchor('carry', () => root.visible && [1, 0.32, 0.35]);
  const draw = (ready) => { let c = 0; const A = p.a, B = p.b; for (let k = 0; k < 3; k++) { const a = (A >> k) & 1, b = (B >> k) & 1, ok = k < ready, ci = c, co = a + b + ci > 1 ? 1 : 0, sum = (a + b + ci) & 1, sig = { A: a, B: b, C: ci, K: 1 - co, S: 1 - sum }; LA[k](Boolean(a)); LB[k](Boolean(b)); TA[k].set(String(a)); TB[k].set(String(b)); LIST.forEach((g, i) => { for (const u of [0, 1]) sw.tint(k * 28 + i * 2 + u, ok && sig[g] === (u ? 0 : 1) ? on : offC); }); WA[k](a); WB[k](b); WC[k](ok && co); TC[k].set(ok && co ? 'carry 1' : ''); TC[k].show(Boolean(ok && co)); WS[k](ok && sum); LS[k](Boolean(ok && sum)); TS[k].set(ok ? String(sum) : ''); c = ok ? co : 0; if (k === 2) { LS[3](Boolean(ok && co)); TS[3].set(ok ? String(co) : ''); } } sw.done(); const bin = (v, n) => v.toString(2).padStart(n, '0'); s.read('a', `${A} + ${B} = ${ready > 2 ? A + B : '…'}`); s.read('b', `${bin(A, 3)} + ${bin(B, 3)} = ${ready > 2 ? bin(A + B, 4) : '…'}`); s.read('c', '84 of them do this sum'); };
  return { root, refresh(first) { clock = first ? 9 : 0; shown = -1; }, update(dt) { clock += dt; const r = Math.min(3, Math.floor(clock / 0.7)); if (r !== shown) { shown = r; draw(r); } } };
}
