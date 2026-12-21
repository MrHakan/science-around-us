// Magnets: field lines and compasses round a bar magnet, two magnets and a coil; the Earth as a tilted magnet
// with a compass on it and the liquid iron inside; and the small magnetic patches in a steel door.
// Pole model: B = (µ0 / 4π) q r̂ / r² with q = ±12 A·m. Earth: dipole of 2025, pole at 80.8° N 72.8° W, 29.7 µT at its equator.
import { fmt, clamp } from '../kit.js';
import { barMagnet, coil, compass, globe, latLon } from '../sim/props.js';

const U = 0.04, SIGMA = (1e-7 * 12) / (U * U), DEG = Math.PI / 180, POLE = [80.8, -72.8];

export default {
  id: 'magnetism',
  label: 'A bar magnet with curved field lines, among many small compasses that all turn along these lines',
  shadow: 7,
  views: {
    home: { from: [0.6, 5.6, 7.4], at: [0, 0.35, 0.1] },
    earth: { from: [1.4, 4.1, 9.2], at: [0, 2.5, 0] },
    arctic: { from: [0.35, 6.9, 4.3], at: [-0.05, 3.55, 0.35] },
    core: { from: [0.8, 3.3, 6], at: [0, 2.45, 0] },
    fridge: { from: [0.4, 3.4, 9], at: [0.1, 2.25, 0] },
    door: { from: [-1.5, 3, 4.6], at: [-1.75, 2.7, 0] },
    can: { from: [2.4, 2.8, 4.6], at: [2.15, 2.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'field', options: [{ value: 'field', label: 'Magnet and compasses', view: 'home' }, { value: 'earth', label: 'Compass on the Earth' }, { value: 'fridge', label: 'Fridge and can' }] },
    setup: { label: 'On the table', value: 'bar', options: [{ value: 'bar', label: 'One magnet' }, { value: 'two', label: 'Two magnets' }, { value: 'coil', label: 'Electromagnet' }], when: (p) => p.mode === 'field' },
    angle: { label: 'Magnet angle', min: 0, max: 360, step: 5, value: 0, unit: '°', when: (p) => p.mode === 'field' && p.setup === 'bar' },
    gap: { label: 'Gap between the magnets', min: 2, max: 10, step: 0.5, value: 4, digits: 1, unit: 'cm', when: (p) => p.mode === 'field' && p.setup === 'two' },
    current: { label: 'Current in the coil', min: -5, max: 5, step: 0.5, value: 4, digits: 1, unit: 'A', when: (p) => p.mode === 'field' && p.setup === 'coil' },
    lat: { label: 'Latitude of the compass', min: -80, max: 80, step: 2, value: 48, unit: '°', hint: 'Minus means south of the equator.', when: (p) => p.mode === 'earth' },
    inside: { label: 'The Earth', value: 'globe', options: [{ value: 'globe', label: 'From outside' }, { value: 'bar', label: 'With an imagined magnet' }, { value: 'core', label: 'Cut open' }], when: (p) => p.mode === 'earth' },
    era: { label: 'Time', value: 'now', options: [{ value: 'now', label: 'Today' }, { value: 'then', label: '800,000 years ago' }], when: (p) => p.mode === 'earth' },
    metal: { label: 'The can is made of', value: 'aluminium', options: [{ value: 'aluminium', label: 'Aluminium' }, { value: 'steel', label: 'Steel' }], when: (p) => p.mode === 'fridge' },
    paper: { label: 'Sheets of paper on the door', min: 0, max: 40, step: 1, value: 0, when: (p) => p.mode === 'fridge' },
  },
  actions: { flip: 'Flip the poles', close: { label: 'Bring the magnets close', primary: true }, away: 'Take the magnets away' },
  readouts: { a: 'Now', b: 'Numbers', c: 'Result' },
  notes: {
    lines: { title: 'Field lines', text: 'They leave at the north pole and come back at the south pole. A compass needle points along them.' },
    axis: { title: 'Axis of the Earth', text: 'The Earth turns around this line once a day. Its magnetic axis is tilted by about nine degrees.' },
    window: { title: 'A look into the steel', text: 'Each arrow stands for a patch of iron atoms. Its colour shows its direction. Drawn far too large.' },
  },
  anchors: ['compass', 'north', 'south', 'needle', 'truenorth', 'magpole', 'outer', 'steel', 'alu', 'doormagnet', 'canmagnet', 'sheets'],

  build(s) {
    const { p } = s, scenes = { field: table(s), earth: earth(s), fridge: fridge(s) }; s.ground(0);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(true); }, setup: redo('field'), angle: redo('field'), gap: redo('field'), current: redo('field'), lat: redo('earth'), inside: redo('earth'), era: redo('earth'), metal: () => { if (p.mode === 'fridge') scenes.fridge.refresh(true); }, paper: redo('fridge') },
      act: { flip() { s.set('mode', 'field'); scenes.field.flip(); }, close() { s.set('mode', 'fridge'); scenes.fridge.go(true); }, away() { s.set('mode', 'fridge'); scenes.fridge.go(false); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- 1. magnets on a table among compasses (1 unit = 4 cm) ----------

function table(s) {
  const { p, THREE } = s, root = s.add(s.group()), NL = 40, bars = [barMagnet(s), barMagnet(s)], wire = coil(s, { turns: 11, r: 0.5, l: 2, wire: 0.045 }), beads = s.many('ball', 22, 'accent', { r: 0.07, cast: false }), leads = [-1, 1].map((x) => s.tube([[x, 0.5, 0], [x * 1.06, 0.2, 0.3], [x * 1.1, 0.04, 1.2], [x * 0.5, 0.04, 2.6]], 0.045, 'copper'));
  const coilG = s.group(wire, ...leads); coilG.position.y = 0.55; for (const l of leads) l.position.y = -0.5; root.add(s.box(10.4, 0.16, 6.6, 'wood', { at: [0, -0.08, 0], r: 0.05 }), ...bars, coilG, beads.mesh); const big = compass(s, { r: 0.46 }); root.add(big); big.position.set(-2.15, 0, 0.95);
  const lines = Array.from({ length: NL }, () => { const r = s.rope(40, 'stone', { r: 0.018, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), tips = s.many(new THREE.ConeGeometry(0.065, 0.15, 10), NL, 'ink', { cast: false }); root.add(tips.mesh); const pull = [s.arrow('good', { r: 0.06 }), s.arrow('good', { r: 0.06 })]; root.add(...pull);
  const GX = 13, GZ = 8, red = s.many(new THREE.ConeGeometry(0.075, 0.24, 8), GX * GZ, 'red', { cast: false }), tail = s.many(new THREE.ConeGeometry(0.075, 0.24, 8), GX * GZ, 'steel', { cast: false }), plate = s.many(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 20), GX * GZ, 'paper', { cast: false }); root.add(red.mesh, tail.mesh, plate.mesh);
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), d = new THREE.Vector3(), e = new THREE.Vector3(), x = new THREE.Vector3(), w = new THREE.Vector3(); let Y = 0.2, poles = [], flipped = false, seen = 0;
  const E = (at, out) => { out.set(0, 0, 0); for (const o of poles) { d.set(at.x - o.x, at.y - Y, at.z - o.z); const r2 = d.lengthSq() + 0.02; out.addScaledVector(d, o.q / (r2 * Math.sqrt(r2))); } return out; };
  const seeds = Array.from({ length: 34 }, (_, i) => { const c = 1 - (1.75 * (i + 0.5)) / 34, a = i * 2.39996, r = Math.sqrt(1 - c * c); return [c, Math.abs(r * Math.sin(a)), r * Math.cos(a)]; });
  s.drag(big, { plane: 'xz', onMove(v) { big.position.set(clamp(v.x, -4.7, 4.7), 0, clamp(v.z, -2.8, 2.8)); needles(); read(); } });
  s.anchor('compass', () => root.visible && [big.position.x, 0.16, big.position.z]); s.anchor('lines', () => root.visible && [0, p.setup === 'two' ? 1 : 1.5, 0]); const pole = (sg) => () => { const o = root.visible && poles.find((k) => k.q * sg > 0); return o ? [o.x, Y + 0.2, o.z] : false; }; s.anchor('north', pole(1)); s.anchor('south', pole(-1));
  const tags = [0, 1, 2, 3].map((i) => s.label('', () => root.visible && poles[i] && poles[i].q !== 0 && [poles[i].x, Y + (p.setup === 'coil' ? 0.7 : 0.19), poles[i].z], { side: 'center', plain: p.setup !== 'coil' })); s.label('drag me', () => root.visible && [big.position.x, 0.02, big.position.z + 0.5], { side: 'bottom', plain: true });
  const inMagnet = (px, pz) => { if (p.setup === 'coil') return Math.abs(px) < 1.3 && (Math.abs(pz) < 0.8 || (pz > 0 && Math.abs(px) > 0.2)); return bars.some((b) => { if (!b.visible) return false; const c = Math.cos(b.rotation.y), n = Math.sin(b.rotation.y), dx = px - b.position.x, dz = pz; return Math.abs(dx * c - dz * n) < 1.28 && Math.abs(dx * n + dz * c) < 0.52; }); };
  const needles = () => {
    let n = 0; for (let i = 0; i < GX; i++) for (let k = 0; k < GZ; k++, n++) { const px = (i - (GX - 1) / 2) * 0.78, pz = (k - (GZ - 1) / 2) * 0.8; if (inMagnet(px, pz) || Math.hypot(px - big.position.x, pz - big.position.z) < 0.75) { red.hide(n); tail.hide(n); plate.hide(n); continue; } E(w.set(px, Y, pz), e); e.z -= 0.003; e.y = 0; e.normalize(); q.setFromUnitVectors(up, e); red.turn(n, px + e.x * 0.12, 0.09, pz + e.z * 0.12, [1, 1, 1], q); q.setFromUnitVectors(up, e.negate()); tail.turn(n, px + e.x * 0.12, 0.09, pz + e.z * 0.12, [1, 1, 1], q); plate.at(n, px, 0.02, pz); }
    red.done(); tail.done(); plate.done(); E(w.set(big.position.x, Y, big.position.z), e); e.z -= 0.003; big.point(Math.atan2(e.x, -e.z));
  };
  const read = () => { const B = E(w.set(big.position.x, Y, big.position.z), e).length() * SIGMA * 1000, same = p.setup === 'two' && !flipped; s.read('b', `At the big compass: ${fmt(B, 2)} millitesla, ${fmt(B / 0.05, 0)} × the Earth’s field`); if (p.setup === 'two') { const F = Math.abs(poles.reduce((a, o, i) => a + (i < 2 ? poles.slice(2).reduce((b, o2) => b + (o.q * o2.q) / ((o.x - o2.x) ** 2), 0) : 0), 0)) * 12 * SIGMA; s.read('a', same ? 'North faces north' : 'North faces south'); s.read('c', `They ${same ? 'push each other away' : 'pull each other'}: ${fmt(F * 1000, 0)} thousandths of a newton`); } else if (p.setup === 'coil') { s.read('a', p.current === 0 ? 'No current' : `${fmt(Math.abs(p.current), 1)} amperes in the coil`); s.read('c', p.current === 0 ? 'No magnet: the needles obey the Earth' : `North pole on the ${p.current > 0 ? 'right' : 'left'}`); } else { s.read('a', 'One bar magnet, 8 cm long'); s.read('c', 'Red tips point away from N, towards S'); } };
  return {
    root, flip() { if (p.setup === 'coil') s.set('current', -p.current || 4); else if (p.setup === 'bar') s.set('angle', (p.angle + 180) % 360); else { flipped = !flipped; this.refresh(); } },
    refresh(first) {
      if (first) { flipped = false; big.position.set(-2.15, 0, 0.95); } const a = p.angle * DEG, two = p.setup === 'two', isCoil = p.setup === 'coil'; Y = isCoil ? 0.55 : 0.2; bars[0].visible = !isCoil; bars[1].visible = two; coilG.visible = isCoil; const cx = 1 + p.gap / 8;
      if (two) { bars[0].position.set(-cx, Y, 0); bars[0].rotation.y = 0; bars[1].position.set(cx, Y, 0); bars[1].rotation.y = flipped ? 0 : Math.PI; const k = flipped ? 1 : -1; poles = [{ x: -cx + 0.86, z: 0, q: 1 }, { x: -cx - 0.86, z: 0, q: -1 }, { x: cx + 0.86 * k, z: 0, q: 1 }, { x: cx - 0.86 * k, z: 0, q: -1 }]; } else { bars[0].position.set(0, Y, 0); bars[0].rotation.y = -a; const c = isCoil ? 1 : Math.cos(a), n = isCoil ? 0 : Math.sin(a), k = isCoil ? p.current / 5 : 1; poles = [{ x: 0.86 * c, z: 0.86 * n, q: k }, { x: -0.86 * c, z: -0.86 * n, q: -k }]; }
      tags.forEach((g, i) => g.set(poles[i] ? (poles[i].q > 0 ? 'N' : 'S') : '')); const from = poles.filter((o) => o.q > 0), per = NL / Math.max(1, from.length); let n = 0;
      for (const o of from) { const other = poles.find((k) => k !== o && Math.abs(Math.hypot(k.x - o.x, k.z - o.z) - 1.72) < 0.01), ax = (o.x - other.x) / 1.72, az = (o.z - other.z) / 1.72; for (let i = 0; i < per; i++, n++) { const [c, b, l] = seeds[Math.floor((i * 34) / per)]; x.set(o.x + 0.3 * (c * ax - l * az), Y + 0.3 * b, o.z + 0.3 * (c * az + l * ax)); const pts = [x.toArray()]; let tip = null; for (let k = 0; k < 360 && x.y > 0.03 && Math.abs(x.x) < 5 && Math.abs(x.z) < 3.2 && x.y < 3.4; k++) { E(x, e).normalize(); x.addScaledVector(e, 0.04); if (k % 9 === 8) pts.push(x.toArray()); if (k === 24) tip = [x.clone(), e.clone()]; if (poles.some((m) => m.q < 0 && Math.hypot(x.x - m.x, x.y - Y, x.z - m.z) < 0.26)) break; } lines[n].show(true); lines[n].set([...pts, x.toArray()].slice(0, 41)); if (tip) { q.setFromUnitVectors(up, tip[1]); tips.turn(n, tip[0].x, tip[0].y, tip[0].z, [1, 1, 1], q); } else tips.hide(n); } }
      for (; n < NL; n++) { lines[n].show(false); tips.hide(n); } tips.done(); pull.forEach((f, i) => { f.visible = two; if (two) { const sg = i ? 1 : -1, dir = flipped ? -sg : sg; f.set([sg * cx - dir * 0.4, 0.95, 0], [sg * cx - dir * 0.4 + dir * clamp(2.6 / p.gap, 0.35, 1.2), 0.95, 0]); } }); needles(); read();
    },
    update(dt, t) { if (p.setup === 'coil' && p.current) { seen = (seen - dt * p.current * 0.02 + 1) % 1; for (let i = 0; i < 22; i++) { const u = (i / 22 + seen) % 1, a = -u * 11 * Math.PI * 2; beads.at(i, -1 + u * 2, 0.55 + 0.5 * Math.cos(a), -0.5 * Math.sin(a)); } } else for (let i = 0; i < 22; i++) beads.hide(i); beads.done(); void t; },
  };
}

// ---------- 2. the Earth, its field and a compass ----------

function earth(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 1.45, CY = 2.45, RC = R * 0.546, RI = R * 0.192, turn = s.group(); root.visible = false; root.add(turn); turn.position.y = CY; turn.rotation.y = -Math.PI / 2 - 10 * DEG;
  const g = globe(s, { r: R }); turn.add(g); const ghost = s.textured(new THREE.SphereGeometry(R, 64, 40), g.texture, { opacity: 0.24, cast: false }); turn.add(ghost);
  // The cut globe: a quarter facing the reader is missing, the picture of the land stays in place.
  const S0 = 1.35 * Math.PI, cut = s.group(); turn.add(cut);
  const phi = [S0, S0 + Math.PI * 1.5], part = (r, col, o = {}) => s.mesh(new THREE.SphereGeometry(r, 48, 32, S0, Math.PI * 1.5), col, { side: 'double', ...o }); const uv2 = new THREE.SphereGeometry(R, 72, 40, S0, Math.PI * 1.5), a2 = uv2.attributes.uv; for (let i = 0; i < a2.count; i++) a2.setX(i, S0 / (2 * Math.PI) + a2.getX(i) * 0.75); g.texture.wrapS = THREE.RepeatWrapping; cut.add(s.textured(uv2, g.texture, { side: THREE.DoubleSide }), s.ball(RI, 'yellow', { glow: 0.5 }), part(RC, 'orange', { glow: 0.25 }));
  for (const f of phi) { const face = s.group(), half = (r0, r1, col, z, o) => { const m = s.mesh(new THREE.RingGeometry(r0, r1, 48, 1, -Math.PI / 2, Math.PI), col, { side: 'double', cast: false, ...o }); m.position.z = z; return m; }; face.add(half(RC, R * 0.985, 'brick', 0), half(RI, RC, 'orange', 0.002, { glow: 0.3 })); face.rotation.y = Math.PI + f; cut.add(face); }
  const m = new THREE.Vector3(), axis = latLon(...POLE, 1), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Vector3(), v = new THREE.Vector3(), bar = barMagnet(s, { l: 1.7, w: 0.34, h: 0.34 }); turn.add(bar); const rod = s.cyl(0.025, R * 2 + 1.1, 'stone'); turn.add(rod, ...[-1, 1].map((k) => { const c = s.ball(0.05, 'ink'); c.position.copy(axis).multiplyScalar(k * R * 1.01); return c; }));
  const NL = 24, lines = Array.from({ length: NL }, () => { const r = s.rope(40, 'accent', { r: 0.016, cast: false }); turn.add(r.bodies.mesh, r.joints.mesh); return r; }), tips = s.many(new THREE.ConeGeometry(0.06, 0.15, 10), NL, 'ink', { cast: false }); turn.add(tips.mesh); const a1 = new THREE.Vector3(1, 0, 0).cross(axis).normalize(), b1 = axis.clone().cross(a1), mids = [];
  for (let i = 0; i < NL; i++) { const f = ((i % 8) + (i > 7 ? 0.5 : 0)) * (Math.PI / 4), L = R * [1.55, 2.15, 4.2][Math.floor(i / 8)], t0 = Math.asin(Math.sqrt((R * 1.005) / L)), pts = []; const at = (th) => { const r = L * Math.sin(th) ** 2, k = r * Math.sin(th); return a1.clone().multiplyScalar(k * Math.cos(f)).addScaledVector(b1, k * Math.sin(f)).addScaledVector(axis, r * Math.cos(th)); }; if (i < 16) { for (let j = 0; j <= 40; j++) pts.push(at(t0 + ((Math.PI - 2 * t0) * j) / 40).toArray()); lines[i].set(pts); mids.push([at(Math.PI / 2), axis.clone()]); } else { const N = i % 2 === 0; for (let j = 0; j <= 24; j++) { const th = t0 + 0.42 * (j / 24); pts.push(at(N ? th : Math.PI - th).toArray()); } lines[i].set(pts); mids.push([at(N ? t0 + 0.2 : Math.PI - t0 - 0.2), at(N ? t0 + 0.19 : Math.PI - t0 - 0.21).sub(at(N ? t0 + 0.21 : Math.PI - t0 - 0.19)).normalize()]); } }
  const seat = s.group(), comp = compass(s, { r: 0.4 }), mer = s.rope(16, 'white', { r: 0.02, cast: false }), way = s.rope(16, 'red', { r: 0.02, cast: false }), arcs = s.group(mer.bodies.mesh, mer.joints.mesh, way.bodies.mesh, way.joints.mesh); seat.add(comp); turn.add(seat, arcs); const wedge = latLon(0, 18, 1), front = mids.map((_, i) => { const f = ((i % 8) + (i > 7 ? 0.5 : 0)) * (Math.PI / 4); return a1.dot(wedge) * Math.cos(f) + b1.dot(wedge) * Math.sin(f); }), arc = (a, b) => Array.from({ length: 17 }, (_, i) => a.clone().lerp(b, i / 16).normalize().multiplyScalar(R * 1.012).toArray()); const M3 = new THREE.Matrix4(), east = new THREE.Vector3(), north = new THREE.Vector3(), rad = new THREE.Vector3(), world = (h) => { v.copy(h); return turn.localToWorld(v); }; let head = 0, goal = 0; const place = new THREE.Vector3();
  const NB = 170, rand = s.rng(8), blobs = s.many('ball', NB, 'white', { r: 0.05, cast: false }); cut.add(blobs.mesh); const cells = Array.from({ length: NB }, (_, i) => ({ c: i % 6, u: rand(), r: 0.07 + 0.13 * rand(), y: rand() * 2 - 1 })); const warm = new THREE.Color('#fff3b8'), dark = new THREE.Color('#8f2c10'); cells.forEach((k, i) => blobs.tint(i, k.c % 2 ? dark : warm));
  s.anchor('axis', () => root.visible && [0, CY + R + 0.45, 0]); s.anchor('needle', () => root.visible && world(place).clone()); s.anchor('truenorth', () => root.visible && [0, CY + R + 0.03, 0]); s.anchor('magpole', () => root.visible && world(axis.clone().multiplyScalar(R * 1.03)).clone()); s.anchor('outer', () => root.visible && [0.42, CY + 0.2, 0.55]);
  return {
    root,
    refresh(first) {
      const sg = p.era === 'now' ? 1 : -1, form = p.inside; m.copy(axis).multiplyScalar(-sg); g.ball.visible = form === 'globe'; ghost.visible = form === 'bar'; cut.visible = form === 'core'; bar.visible = form === 'bar'; rod.visible = form !== 'core'; q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), v.copy(axis).multiplyScalar(-sg)); bar.quaternion.copy(q);
      mids.forEach(([at, dir], i) => { const gone = front[i] > (form === 'core' ? 0.62 : 0.9); lines[i].show(!gone); if (gone) { tips.hide(i); return; } v.copy(dir).multiplyScalar(sg); q.setFromUnitVectors(up, v); tips.turn(i, at.x, at.y, at.z, [1, 1, 1], q); }); tips.done(); rad.copy(latLon(p.lat, 10, 1)); north.set(0, 1, 0).addScaledVector(rad, -rad.y).normalize(); east.crossVectors(north, rad); M3.makeBasis(east, rad, north.clone().negate()); seat.quaternion.setFromRotationMatrix(M3); seat.position.copy(rad).multiplyScalar(R); place.copy(rad).multiplyScalar(R + 0.13); arcs.visible = form !== 'core'; mer.set(arc(rad, north.set(0, 1, 0).clone())); way.set(arc(rad, axis)); north.set(0, 1, 0).addScaledVector(rad, -rad.y).normalize();
      e.copy(rad).multiplyScalar(3 * m.dot(rad)).sub(m); const n = e.dot(north), o = e.dot(east), d = e.dot(rad), D = Math.atan2(o, n) / DEG, I = Math.atan2(-d, Math.hypot(n, o)) / DEG; goal = Math.atan2(o, n); if (first) head = goal; seat.visible = form !== 'core';
      s.read('a', `${Math.abs(p.lat)}° ${p.lat < 0 ? 'south' : 'north'}: field ${fmt(29.7 * e.length(), 0)} microtesla`); s.read('b', sg > 0 ? `Red tip: ${fmt(Math.abs(D), 0)}° ${D < 0 ? 'west' : 'east'} of true north` : 'Red tip points south'); s.read('c', `The field ${Math.abs(I) < 1 ? 'runs level with the ground' : `points ${fmt(Math.abs(I), 0)}° ${I > 0 ? 'down into' : 'up out of'} the ground`}`);
    },
    update(dt, t) {
      const dd = Math.atan2(Math.sin(goal - head), Math.cos(goal - head)); head += dd * Math.min(1, dt * 3); comp.point(head + 0.05 * Math.sin(t * 2.3)); if (!cut.visible) return;
      cells.forEach((k, i) => { const a = k.c * (Math.PI / 3) + 0.1 * t, cx = 0.52 * Math.cos(a), cz = 0.52 * Math.sin(a), w = (k.c % 2 ? -1 : 1) * 1.5 * t + k.u * 6.28, x = cx + k.r * Math.cos(w), z = cz + k.r * Math.sin(w), h = Math.sqrt(Math.max(0, (RC * 0.95) ** 2 - x * x - z * z)), y = (((k.y + 1) / 2 + (k.c % 2 ? -0.05 : 0.05) * t) % 1 + 1) % 1; blobs.at(i, x, (y * 2 - 1) * h, z, 0.8); }); blobs.done();
    },
  };
}

// ---------- 3. a fridge door, a can and two round magnets (1 unit = 3 cm for magnet and paper) ----------

function fridge(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(11), FX = -1.75, FY = 2.7, CX = 2.15, CYL = 0.95, CZ = -0.95, CY = 2.1, dark = '#2b3036'; root.visible = false;
  root.add(s.box(3, 4.6, 1.5, 'white', { at: [FX, 2.3, -0.78], r: 0.08 }), s.box(3.02, 0.03, 1.52, 'stone', { at: [FX, 1.35, -0.77] }), s.box(0.08, 1.1, 0.12, 'steel', { at: [FX + 1.32, 2.7, 0.04] }), s.box(2.5, 0.1, 2.6, 'wood', { at: [CX, 0.75, -0.5] }), ...[-1.1, 1.1].flatMap((x) => [-1.6, 0.6].map((z) => s.box(0.1, 0.72, 0.1, 'wood', { at: [CX + x, 0.36, z] }))));
  const can = [s.cyl(CYL, 2.3, '#c8443a', { at: [CX, 1.98, CZ], metal: 0.25, rough: 0.4 }), s.cyl(CYL, 2.3, 'steel', { at: [CX, 1.98, CZ], metal: 0.4, rough: 0.4 })]; root.add(...can, ...[0.84, 3.14].map((y) => s.cyl(CYL * 0.97, 0.1, 'steel', { at: [CX, y, CZ], metal: 0.4 }))); const pane = (o, at) => { const m = s.mesh(o, dark, { plain: true, side: 'double', cast: false }); m.position.set(...at); root.add(m); return m; }; pane(new THREE.PlaneGeometry(2.1, 1.9), [FX - 0.15, FY, -0.015]); pane(new THREE.CylinderGeometry(CYL + 0.012, CYL + 0.012, 1.4, 32, 1, true, -0.8, 1.6), [CX, CY, CZ]);
  const cone = new THREE.ConeGeometry(0.045, 0.15, 8), D = 0.17, spots = (nx, ny) => { const out = []; for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) out.push([(i - (nx - 1) / 2) * D, (k - (ny - 1) / 2) * D]); return out; }, A = spots(12, 11), B = spots(8, 8), doorA = s.many(cone, A.length, 'white', { cast: false }), canA = s.many(cone, B.length, 'white', { cast: false }), atoms = s.many('ball', B.length, 'steel', { r: 0.062, cast: false }); root.add(doorA.mesh, canA.mesh, atoms.mesh);
  const patches = (n) => Array.from({ length: n }, () => ({ x: rand.range(-1, 1), y: rand.range(-0.9, 0.9), a: rand() * 6.28 })), near = (P, [x, y]) => P.reduce((b, o) => ((o.x - x) ** 2 + (o.y - y) ** 2 < (b.x - x) ** 2 + (b.y - y) ** 2 ? o : b), P[0]), PA = patches(12), PB = patches(8), fixA = A.map((o) => near(PA, o)), fixB = B.map((o) => near(PB, o)); atoms.mesh.visible = false; B.forEach(([x, y], i) => { const a = x / CYL; atoms.at(i, CX + (CYL + 0.03) * Math.sin(a), CY + y, CZ + (CYL + 0.03) * Math.cos(a)); }); atoms.done();
  const disc = () => { const g = s.group(s.cyl(0.33, 0.09, 'red', { at: [0, 0, 0.045], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.33, 0.09, 'blue', { at: [0, 0, 0.135], rot: [Math.PI / 2, 0, 0] })); root.add(g); return g; }, M = [disc(), disc()], paper = s.box(1.3, 1.5, 1, 'paper', { opacity: 0.45 }); root.add(paper);
  const st = [{ z: 2, y: 0, v: 0, tilt: 0 }, { z: 2, y: 0, v: 0, tilt: 0 }]; let near1 = false, clock = 9, seen = 0; const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), col = new THREE.Color(); const pullOf = (mm) => 40 / (1 + mm / 2) ** 4, thick = () => p.paper * 0.0033 * 1.6, holds = (i) => (i ? p.metal === 'steel' : 0.3 * pullOf(p.paper * 0.1) > 1);
  const angle = (own, want, w) => { const d = Math.atan2(Math.sin(want - own), Math.cos(want - own)); return own + d * w; };
  const draw = (mesh, S, fix, i, put) => { const m = st[i], c = m.y < -0.1 ? 0 : 1 / (1 + ((m.z - (i ? 0 : 0)) / 0.55) ** 2); S.forEach(([x, y], k) => { const r = Math.hypot(x, y), own = fix[k].a, want = Math.atan2(y, x), late = 0.35 + 0.35 * Math.abs(Math.sin((want - own) / 2)) + 0.12 * r, w = clamp((c - late) / 0.25, 0, 1), a = angle(own, want, w); put(k, x, y, a); mesh.tint(k, col.setHSL((((a / 6.2832) % 1) + 1) % 1, 0.7, 0.62)); }); mesh.done(); };
  s.anchor('window', () => root.visible && [FX - 0.95, FY + 0.7, 0.05]); s.anchor('steel', () => root.visible && [FX - 0.8, FY - 0.4, 0.05]); s.anchor('alu', () => root.visible && [CX - 0.45, CY - 0.45, CZ + CYL * 0.92]); s.anchor('doormagnet', () => root.visible && [M[0].position.x + 0.2, M[0].position.y + 0.15, M[0].position.z + 0.2]); s.anchor('canmagnet', () => root.visible && [M[1].position.x + 0.2, M[1].position.y + 0.1, M[1].position.z + 0.2]); s.anchor('sheets', () => root.visible && p.paper > 0 && [FX - 0.5, FY - 0.6, thick() + 0.02]);
  s.label('fridge door, steel', () => root.visible && [FX, 4.65, 0], { side: 'top' }); const tag = s.label('', () => root.visible && [CX, 3.25, CZ], { side: 'top' });
  const read = () => { const F = pullOf(p.paper * 0.1), on = near1 && clock > 1.6; const c2 = p.metal === 'steel', d2 = holds(0); s.read('a', !near1 ? 'The magnets are far away' : !on ? 'The magnets come close' : d2 && c2 ? 'Both magnets stick' : d2 ? 'One sticks to the door, one falls off the can' : c2 ? 'One falls off the paper, one sticks to the can' : 'Both magnets fall down'); s.read('b', `Door: pull ${fmt(F, F < 10 ? 1 : 0)} × the magnet’s weight${on && !holds(0) ? ', too weak to hold' : ''}`); s.read('c', p.metal === 'steel' ? 'Steel can: pulls like the door' : 'Aluminium can: pull far too weak to feel'); };
  return {
    root, go(v) { near1 = v; clock = 0; for (const m of st) { m.v = 0; if (v) { m.y = 0; m.z = Math.max(m.z, 1.6); m.tilt = 0; } } read(); },
    refresh(first) { if (first) { near1 = false; clock = 9; for (const m of st) Object.assign(m, { z: 2, y: 0, v: 0, tilt: 0 }); } can[0].visible = p.metal === 'aluminium'; can[1].visible = !can[0].visible; atoms.mesh.visible = can[0].visible; canA.mesh.visible = can[1].visible; tag.set(can[0].visible ? 'drink can, aluminium' : 'food can, steel'); paper.visible = p.paper > 0; paper.scale.z = Math.max(0.003, thick()); paper.position.set(FX - 0.15, FY - 0.1, thick() / 2 + 0.004); if (near1 && clock > 1.6 && holds(0) && st[0].y < 0) { clock = 0; st[0].y = 0; st[0].v = 0; st[0].z = 1.6; st[0].tilt = 0; } read(); },
    update(dt, t) {
      clock += dt; st.forEach((m, i) => { const rest = i ? 0.02 : thick() + 0.01, floor = (i ? 0.8 + 0.09 : 0.09) - (i ? CY : FY); if (!near1) { if (m.y < 0) { m.y += (0 - m.y) * Math.min(1, dt * 3); m.tilt *= 1 - Math.min(1, dt * 4); if (m.y > -0.05) m.y = 0; } m.z += (2 - m.z) * Math.min(1, dt * 2.2); return; } if (clock < 1.6 || holds(i)) { const jump = m.z - rest < 0.45 && holds(i) ? 9 : 1.9; m.z = Math.max(rest, m.z - dt * jump * (0.25 + (m.z - rest) * 0.6)); return; } if (m.y > floor) { m.v -= 9 * dt; m.y = Math.max(floor, m.y + m.v * dt); m.z += dt * 0.5; m.tilt = Math.min(Math.PI / 2, m.tilt + dt * 3); } else m.tilt = Math.PI / 2; });
      M[0].position.set(FX - 0.15, FY + st[0].y, st[0].z); M[1].position.set(CX, CY + st[1].y, st[1].z); M.forEach((g, i) => { g.rotation.x = -st[i].tilt; if (!near1) g.position.y += 0.03 * Math.sin(t * 2 + i); const k = clamp((st[i].z - 0.9) / 0.7, 0, 1); if (st[i].y === 0) g.position.x += (i ? 1.65 : 1.95) * k * k * (3 - 2 * k); });
      draw(doorA, A, fixA, 0, (k, x, y, a) => { dir.set(Math.cos(a), Math.sin(a), 0); q.setFromUnitVectors(up, dir); doorA.turn(k, FX - 0.15 + x, FY + y, 0.03, [1, 1, 0.6], q); }); if (canA.mesh.visible) draw(canA, B, fixB, 1, (k, x, y, a) => { const f = x / CYL; dir.set(Math.cos(a) * Math.cos(f), Math.sin(a), -Math.cos(a) * Math.sin(f)); q.setFromUnitVectors(up, dir); canA.turn(k, CX + (CYL + 0.04) * Math.sin(f), CY + y, CZ + (CYL + 0.04) * Math.cos(f), [1, 1, 1], q); });
      if ((seen += dt) > 0.2) { seen = 0; read(); }
    },
  };
}
