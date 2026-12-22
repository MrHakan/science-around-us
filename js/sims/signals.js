// Radio waves at work: Wi-Fi crossing the walls of a flat, the standing wave in a microwave oven and what it
// does to food and to single water molecules, the length of waves of every kind, and a radio message.
// Wall losses follow the ITU recommendation P.2040-3 (loss in the material plus reflection at both faces).
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { person, table, car, ship, house } from '../sim/props.js';

const C = 299792458, lg = Math.log10;
// Relative permittivity, conductivity c·f^d (S/m, f in GHz), thickness (m).
const WALLS = { none: null, plaster: [2.73, 0.0085, 0.9395, 0.025], brick: [3.91, 0.0238, 0.16, 0.12], concrete: [5.24, 0.0462, 0.7822, 0.2], metal: [1, 1e7, 0, 0.0001] };
/** Shares of the power that a wall sends back, swallows and lets through. */
function split(kind, f) {
  if (!WALLS[kind]) return { back: 0, heat: 0, on: 1 };
  if (kind === 'metal') return { back: 0.99999, heat: 0, on: 0.00001 };
  const [e, c, d, w] = WALLS[kind], a = 10 ** (-(1636 * c * f ** d) / Math.sqrt(e) * w / 10), r = ((Math.sqrt(e) - 1) / (Math.sqrt(e) + 1)) ** 2, k = 1 - (r * a) ** 2;
  const on = ((1 - r) ** 2 * a) / k, back = r + (r * (1 - r) ** 2 * a * a) / k;
  return { back, heat: 1 - back - on, on };
}

export default {
  id: 'signals',
  label: 'A flat with a Wi-Fi router sending waves through two walls to a person with a phone',
  shadow: 7,
  views: {
    home: { from: [3.6, 6.6, 9.6], at: [0.1, 0.3, 0.1] },
    walls: { from: [0.35, 2.7, 3.6], at: [-1, 0.85, -0.35] },
    phone: { from: [5.6, 3, 5.4], at: [3, 1.05, -0.3] },
    above: { from: [0.2, 10.6, 3.6], at: [0.1, 0, 0] },
    oven: { from: [3.4, 4.6, 12], at: [0.3, 1.9, 0] },
    food: { from: [3.4, 4.4, 6.6], at: [0, 1.1, 0.1] },
    door: { from: [-3.4, 2.8, 8.8], at: [-2.5, 2.1, 3.3] },
    water: { from: [2.2, 1.4, 9], at: [0.3, 0, 0] },
    close: { from: [1.4, 0.9, 5.2], at: [0.4, 0.3, 0.3] },
    size: { from: [1.4, 1.8, 11.4], at: [0, 0.45, 0] },
    message: { from: [1.4, 2.8, 10.6], at: [0.3, 1.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'wifi', options: [{ value: 'wifi', label: 'Wi-Fi at home', view: 'home' }, { value: 'oven', label: 'Microwave oven' }, { value: 'water', label: 'Water molecules' }, { value: 'size', label: 'Length of a wave' }, { value: 'message', label: 'Sending a message' }] },
    wall: { label: 'Walls', value: 'brick', options: [{ value: 'none', label: 'None' }, { value: 'plaster', label: 'Plasterboard' }, { value: 'brick', label: 'Brick' }, { value: 'concrete', label: 'Concrete' }, { value: 'metal', label: 'Metal foil' }], when: (p) => p.mode === 'wifi' },
    band: { label: 'Wi-Fi band', value: 'low', options: [{ value: 'low', label: '2.4 GHz' }, { value: 'high', label: '5 GHz' }], when: (p) => p.mode === 'wifi' },
    dist: { label: 'Distance to the phone', min: 1, max: 7.6, step: 0.1, value: 7, unit: 'm', digits: 1, when: (p) => p.mode === 'wifi' },
    shares: { label: 'Show what the wall does', value: false, when: (p) => p.mode === 'wifi' },
    turn: { label: 'Turn the plate', value: true, when: (p) => p.mode === 'oven' },
    field: { label: 'Show the waves', value: false, when: (p) => p.mode === 'oven' },
    state: { label: 'Water is', value: 'liquid', options: [{ value: 'liquid', label: 'Liquid' }, { value: 'ice', label: 'Ice' }], when: (p) => p.mode === 'water' },
    freq: { label: 'Waves per second', min: 5.7, max: 18.3, step: 0.02, value: 9.38, format: (v) => hertz(10 ** v), when: (p) => p.mode === 'size' },
    kind: { label: 'Way of sending', value: 'am', options: [{ value: 'am', label: 'AM' }, { value: 'fm', label: 'FM' }, { value: 'digital', label: 'Digital' }], when: (p) => p.mode === 'message' },
  },
  actions: { cook: { label: 'Heat a cold meal', primary: true }, fm: 'FM radio', wifi: 'Wi-Fi', light: 'Visible light', xray: 'X-rays' },
  readouts: { a: 'Now', b: 'Reading', c: 'Result' },
  notes: {
    router: { title: 'Router', text: 'Shakes electric charges back and forth in its aerial. That sends out waves in all directions.' },
    food: { title: 'The meal', text: 'Cut open, in blocks of one centimetre. Blue is cold, red is hot.' },
    molecule: { title: 'Water molecule', text: 'One side is slightly positive, the other slightly negative. The field pulls them opposite ways.' },
    ruler: { title: 'One wave', text: 'From crest to crest. The things beside it are drawn to the same scale.' },
    wavy: { title: 'The wave that is sent', text: 'Its height, its timing or its shape carries the message to the radio.' },
  },
  anchors: ['phone', 'wall', 'back', 'through', 'doorway', 'behind', 'hot', 'coldspot', 'magnetron', 'mesh', 'crust', 'arrow', 'bump', 'thing'],

  build(s) {
    const { p } = s, ground = s.ground(0);
    const scenes = { wifi: wifi(s), oven: oven(s), water: molecules(s), size: size(s), message: message(s) };
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    const go = (f) => { s.set('mode', 'size'); s.set('freq', f); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.position.y = { wifi: -0.06, oven: -0.12, water: -2.6, size: -1.9, message: 0 }[v]; scenes[v].refresh(); },
        wall: redo('wifi'), band: redo('wifi'), dist: redo('wifi'), shares: redo('wifi'), turn: redo('oven'), field: redo('oven'), state: redo('water'), freq: redo('size'), kind: redo('message'),
      },
      act: { cook() { s.set('mode', 'oven'); scenes.oven.cold(); }, fm: () => go(8), wifi: () => go(9.38), light: () => go(14.74), xray: () => go(18.1) },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

function hertz(f) { const [k, u] = f >= 1e15 ? [1e15, 'PHz'] : f >= 1e12 ? [1e12, 'THz'] : f >= 1e9 ? [1e9, 'GHz'] : f >= 1e6 ? [1e6, 'MHz'] : [1e3, 'kHz']; return `${fmt(f / k, f / k < 10 ? 1 : 0)} ${u}`; }
function metres(l) { const [k, u] = l >= 1 ? [1, 'm'] : l >= 0.01 ? [0.01, 'cm'] : l >= 1e-3 ? [1e-3, 'mm'] : l >= 1e-6 ? [1e-6, 'µm'] : [1e-9, 'nm']; return `${fmt(l / k, l / k < 10 ? 1 : 0)} ${u}`; }

// ---------- 1. Wi-Fi in a flat (1 unit = 1 m) ----------

function wifi(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 9, D = 5.6, SRC = [-3.6, -0.4], XW = [-1, 1.8], DOOR = [[1.35, 2.25], [-2.35, -1.45]];
  root.add(s.box(W, 0.08, D, 'bone', { at: [0, -0.04, 0] }));
  const stand = table(s, { w: 0.7, d: 0.6, y: 0.62, legs: 0.62, h: 0.06 }); stand.position.set(SRC[0], 0, SRC[1]);
  const router = s.group(s.box(0.34, 0.09, 0.24, 'white', { r: 0.03 }), s.cyl(0.016, 0.34, 'white', { at: [-0.12, 0.2, -0.08] }), s.cyl(0.016, 0.34, 'white', { at: [0.12, 0.2, -0.08] }), s.ball(0.02, 'good', { at: [0.1, 0.03, 0.12], glow: 1 })); router.position.set(SRC[0], 0.71, SRC[1]);
  root.add(stand, router);
  const parts = [], boxes = s.group(); root.add(boxes);
  XW.forEach((x, k) => { const [a, b] = DOOR[k]; for (const [z0, z1] of [[-D / 2, a], [b, D / 2]]) { const m = s.box(1, 1.35, z1 - z0, 'brick', { at: [x, 0.675, (z0 + z1) / 2] }); boxes.add(m); parts.push(m); } });
  const who = person(s, { h: 1.7, shirt: 'orange' }), phone = s.box(0.1, 0.2, 0.02, 'ink', { r: 0.02 }); who.rotation.y = -Math.PI / 2; who.pose({ rArm: [-0.75, 0, 0], rFore: [-1.35, 0, 0.35] }); who.joints.rFore.add(phone); phone.position.set(0, -0.3, 0.08); root.add(who);
  const bars = [0, 1, 2, 3].map((i) => { const b = s.box(0.12, 0.14 + i * 0.12, 0.05, 'good', { at: [(i - 1.5) * 0.17, (0.14 + i * 0.12) / 2, 0], cast: false }); b.material = b.material.clone(); return b; }), sign = s.group(...bars); root.add(sign);
  const nx = 100, nz = 62, sea = s.surface(nx, nz, W, D, 'accent', { paint: true, opacity: 0.8, cast: false }); root.add(sea); sea.position.y = 0.72;
  const n = (nx + 1) * (nz + 1), R = new Float32Array(n), A = new Float32Array(n), tint = Array.from({ length: n }, () => new THREE.Color());
  const strong = s.tone('accent'), weak = s.tone('sky'), none = s.tone('bone');
  const arrows = { in: s.arrow('warn'), back: s.arrow('hot'), on: s.arrow('good') }; root.add(...Object.values(arrows)); const warm = s.box(0.3, 0.7, 0.7, 'hot', { opacity: 0.6, plain: true, cast: false, at: [XW[0], 0.9, SRC[1]] }); root.add(warm);
  let loss = 0, f0 = -30, now = split('none', 2.4);
  // Decibel-milliwatts at a point: free-space spreading, plus the loss of every wall on the straight way,
  // or the way round through the doorways (about 12 dB for each corner), whichever is stronger.
  const level = (x, z) => {
    const seg = (x0, z0, x1, z1) => { let q = 0; XW.forEach((w, k) => { if ((x0 - w) * (x1 - w) < 0) { const zz = z0 + ((z1 - z0) * (w - x0)) / (x1 - x0); if (zz < DOOR[k][0] || zz > DOOR[k][1]) q += loss; } }); return q; };
    const r = Math.hypot(x - SRC[0], z - SRC[1]); let best = f0 - 20 * lg(Math.max(0.25, r)) - seg(SRC[0], SRC[1], x, z);
    XW.forEach((w, k) => { if (x > w) { const zd = (DOOR[k][0] + DOOR[k][1]) / 2, a = Math.hypot(w - SRC[0], zd - SRC[1]), b = Math.hypot(x - w, z - zd); best = Math.max(best, f0 - 20 * lg(a + b) - 12 - seg(SRC[0], SRC[1], w + 1e-3, zd) - seg(w + 1e-3, zd, x, z)); } });
    return best;
  };
  const px = () => SRC[0] + p.dist, tmp = new THREE.Vector3();
  s.anchor('router', () => root.visible && [SRC[0], 0.85, SRC[1]]); s.anchor('phone', () => root.visible && phone.getWorldPosition(tmp)); s.anchor('wall', () => root.visible && p.wall !== 'none' && [XW[0], 1.0, SRC[1] + 0.35]);
  s.anchor('back', () => root.visible && [XW[0] - 0.85, 1.2, SRC[1] - 0.35]); s.anchor('through', () => root.visible && [XW[0] + 0.75, 0.9, SRC[1]]); s.anchor('doorway', () => root.visible && [XW[0], 0.7, 1.8]); s.anchor('behind', () => root.visible && [0.6, 0.75, -1.4]);
  return {
    root,
    refresh() {
      const f = p.band === 'low' ? 2.4 : 5.2; now = split(p.wall, f); loss = -10 * lg(now.on); f0 = p.band === 'low' ? -30 : -30 - 20 * lg(5.2 / 2.4);
      const w = WALLS[p.wall], tone = { plaster: 'white', brick: 'brick', concrete: 'concrete', metal: 'steel' }[p.wall]; boxes.visible = !!w;
      if (w) parts.forEach((m) => { m.scale.x = p.wall === 'metal' ? 0.05 : Math.max(0.06, w[3]); m.material = s.mat(tone, p.wall === 'metal' ? { metal: 0.6, rough: 0.35 } : {}); });
      const pos = sea.geometry.attributes.position; for (let i = 0; i < n; i++) { const x = pos.getX(i), z = pos.getZ(i), q = level(x, z), k = clamp((q + 92) / 62, 0, 1); R[i] = Math.hypot(x - SRC[0], z - SRC[1]); A[i] = 0.19 * k * Math.min(1, R[i] / 0.5); tint[i].copy(none).lerp(weak, clamp(k * 3, 0, 1)).lerp(strong, clamp((k - 0.33) * 1.7, 0, 1)); }
      who.position.set(px() + 0.42, 0, SRC[1] - 0.1); const q = level(px(), SRC[1]), full = q > -60 ? 4 : q > -68 ? 3 : q > -76 ? 2 : q > -85 ? 1 : 0; sign.position.set(px() + 0.42, 1.95, SRC[1] - 0.1); bars.forEach((b, i) => b.material.color.copy(s.tone(i < full ? (full > 2 ? 'good' : full > 1 ? 'warn' : 'hot') : 'rule')));
      const show = p.shares && !!w, z = SRC[1], half = w ? w[3] / 2 + 0.03 : 0; for (const a of Object.values(arrows)) a.visible = show; warm.visible = show && now.heat > 0.01;
      if (show) { const g = (v) => 0.09 * Math.sqrt(v) + 0.006; const put = (a, u, v, k) => { a.visible = k > 0.002; if (!a.visible) return; a.set(u, v); a.children.forEach((c, i) => { c.scale.x = c.scale.z = g(k) * (i ? 2 : 1); }); }; put(arrows.in, [XW[0] - 1.35, 0.95, z], [XW[0] - half, 0.95, z], 1); put(arrows.back, [XW[0] - half, 1.2, z - 0.1], [XW[0] - 1.1, 1.2, z - 0.45], now.back); put(arrows.on, [XW[0] + half, 0.95, z], [XW[0] + 1.25, 0.95, z], now.on); warm.scale.set(w[3] * 3.4, 1, 1); warm.material.opacity = 0.25 + 0.5 * now.heat; }
      const crossed = w ? XW.filter((x) => x < px()).length : 0;
      s.read('a', `${metres(C / (f * 1e9))} waves, ${crossed} wall${crossed === 1 ? '' : 's'} between`); s.read('b', `${fmt(q, 0)} dBm: ${full} of 4 bars`); s.read('c', w ? `Each wall lets ${now.on < 0.001 ? 'almost nothing' : `${fmt(now.on * 100, now.on < 0.095 ? 1 : 0)} %`} through` : 'Only distance weakens the signal');
    },
    update(dt, t) {
      const k = (2 * Math.PI) / (p.band === 'low' ? 1.06 : 0.5), w = 5; let i = 0, j = 0; sea.set(() => { const y = A[i] * Math.cos(k * R[i] - w * t); i++; return y; }, () => tint[j++]);
    },
  };
}

// ---------- 2. the oven (1 unit = 5 cm) ----------

function oven(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 7, H = 4.2, D = 6.4, PLATE = 0.62, K = Math.PI / 1.35; // hot spots 6.7 cm apart
  root.visible = false;
  root.add(s.box(W, 0.1, D, 'steel', { at: [0, -0.05, 0] }), s.box(W, H, 0.1, 'steel', { at: [0, H / 2, -D / 2] }), s.box(0.1, H, D, 'steel', { at: [-W / 2, H / 2, 0] }), s.box(1.7, H + 0.1, D, 'white', { at: [W / 2 + 0.9, H / 2, 0], r: 0.08 }), s.box(0.7, 0.36, 0.04, 'ink', { at: [W / 2 + 0.9, H - 0.7, D / 2 + 0.01] }), ...[0, 1, 2, 3, 4, 5].map((i) => s.cyl(0.13, 0.06, 'rule', { at: [W / 2 + 0.62 + (i % 2) * 0.56, H - 1.4 - Math.floor(i / 2) * 0.44, D / 2 + 0.02], rot: [Math.PI / 2, 0, 0] })));
  const tube = s.group(s.cyl(0.34, 0.8, 'copper'), ...[-0.3, -0.1, 0.1, 0.3].map((y) => s.cyl(0.52, 0.05, 'steel', { at: [0, y, 0] }))); tube.position.set(W / 2 - 0.45, 3.3, -0.4); root.add(tube, s.box(0.06, 0.8, 1.3, 'glass', { at: [W / 2 - 0.02, 3.3, 0.9] }));
  // A piece of the door: a metal sheet full of 2 mm holes.
  const door = s.group(s.box(2.3, H, 0.08, 'steel', { at: [0, H / 2, 0] })), holes = s.many(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 8), 20 * 34, 'ink', { cast: false }); door.add(holes.mesh); door.position.set(-W / 2 + 1.1, 0, D / 2); root.add(door);
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); for (let i = 0; i < 680; i++) holes.turn(i, -0.95 + (i % 20) * 0.1, 0.45 + Math.floor(i / 20) * 0.1, 0, 1, flat); holes.done();
  const plate = s.group(s.cyl(2.35, 0.09, 'glass', { opacity: 0.7, seg: 64 }), s.cyl(0.25, 0.4, 'white', { at: [0, -0.26, 0] })); plate.position.y = PLATE - 0.1; root.add(plate);
  // The meal: 1 cm blocks, 16 cm wide and 5 cm high, with the front quarter cut away.
  const cells = [], U = 0.2; for (let i = -8; i < 8; i++) for (let k = -8; k < 8; k++) for (let j = 0; j < 5; j++) { const x = (i + 0.5) * U, z = (k + 0.5) * U, r = Math.hypot(x, z); if (r < 8 * U) cells.push({ x, z, y: (j + 0.5) * U, i, j, k, T: 5, edge: Math.min(j + 0.5, 4.5 - j, (8 * U - r) / U) }); }
  const index = new Map(cells.map((c, n) => [`${c.i},${c.j},${c.k}`, n])); for (const c of cells) c.near = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([a, b, d]) => index.get(`${c.i + a},${c.j + b},${c.k + d}`)).filter((q) => q !== undefined);
  const meal = s.many(new THREE.BoxGeometry(U * 0.97, U * 0.97, U * 0.97), cells.length, 'orange', { cast: true }), dish = s.group(meal.mesh); dish.position.y = PLATE; root.add(dish);
  const cut = (c) => c.x > 0 && c.z > 0; cells.forEach((c, i) => { if (cut(c)) meal.hide(i); else meal.at(i, c.x, c.y, c.z); }); meal.done();
  const wave = s.surface(46, 42, W - 0.2, D - 0.2, 'warn', { paint: true, opacity: 0.6, cast: false }); root.add(wave); wave.material.depthWrite = false; wave.position.y = 2.6;
  // Standing wave across the floor of the oven: strong and weak places half a wave apart. A second, slanted pattern makes it uneven.
  const pale = s.tone('paper'), rosy = s.tone('hot');
  const amp = (x, z) => 0.78 * Math.cos(K * x) * Math.cos(K * z) + 0.32 * Math.cos(K * 0.62 * x + 0.8) * Math.cos(K * 1.27 * z);
  const cold = s.tone('blue'), mild = s.tone('yellow'), hot = s.tone('red'), c1 = new THREE.Color(), at = (n) => new THREE.Vector3(cells[n].x, cells[n].y + 0.1, cells[n].z).applyMatrix4(dish.matrixWorld);
  const shade = (T) => (T < 50 ? c1.copy(cold).lerp(mild, clamp((T - 5) / 45, 0, 1)) : c1.copy(mild).lerp(hot, clamp((T - 50) / 40, 0, 1)));
  let angle = 0, clock = 0, tick = 0, max = 0, min = 0; const mean = cells.reduce((v, c) => v + Math.exp(-c.edge / 1.5), 0) / cells.length;
  const heat = (sec) => { // 700 W into about 1 kg of food: 0.2 °C a second on average
    const ca = Math.cos(angle), sa = Math.sin(angle), new_ = []; for (const c of cells) { const x = c.x * ca + c.z * sa, z = -c.x * sa + c.z * ca, e = amp(x, z) ** 2 / 0.2; let flow = 0; for (const q of c.near) flow += cells[q].T - c.T; new_.push(c.T + 0.2 * sec * e * (Math.exp(-c.edge / 1.5) / mean) + 0.0014 * sec * flow); }
    cells.forEach((c, i) => { c.T = Math.min(100, new_[i]); });
  };
  const paint = () => { cells.forEach((c, i) => meal.tint(i, shade(c.T))); const top = cells.map((c, i) => [c.T, i]).filter(([, i]) => !cut(cells[i])).sort((a, b) => a[0] - b[0]); min = top[0][1]; max = top[top.length - 1][1]; s.read('a', `${fmt(clock, 0)} seconds in the oven`); s.read('b', `Hottest block ${fmt(cells[max].T, 0)} °C`); s.read('c', `Coldest block ${fmt(cells[min].T, 0)} °C`); };
  const fresh = () => { cells.forEach((c) => { c.T = 5; }); clock = 0; angle = 0; paint(); };
  fresh();
  s.anchor('food', () => root.visible && [-0.8, PLATE + 1.05, 0.7]); s.anchor('hot', () => root.visible && at(max)); s.anchor('coldspot', () => root.visible && at(min)); s.anchor('magnetron', () => root.visible && [W / 2 - 0.55, 3.35, 0]); s.anchor('mesh', () => root.visible && [-W / 2 + 1.5, 2.4, D / 2 + 0.05]); s.anchor('crust', () => root.visible && dish.localToWorld(new THREE.Vector3(0, 0.75, 0.9)));
  s.label('sends the waves', () => root.visible && p.field && [W / 2 - 0.6, 3.75, -0.3], { side: 'top' });
  return {
    root, cold: fresh,
    refresh() { wave.visible = p.field; paint(); },
    update(dt, t) {
      if (clock < 240) { clock += dt * 12; heat(dt * 12); }
      if (p.turn && (clock < 240 || angle % 6.2832 > 0.1)) angle += dt * 1.6; // stops with the cut in front
      dish.rotation.y = plate.rotation.y = -angle; root.updateMatrixWorld();
      if (p.field) wave.set((x, z) => 0.42 * amp(x, z) * Math.cos(t * 5), (x, z) => c1.copy(pale).lerp(rosy, clamp(amp(x, z) ** 2 * 1.5, 0, 1)));
      if ((tick += dt) > 0.15) { tick = 0; paint(); }
    },
  };
}

// ---------- 3. water molecules in the changing field ----------

function molecules(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), N = 48, O = s.many('ball', N, 'red', { r: 0.26 }), Hy = s.many('ball', N * 2, 'white', { r: 0.17 }); root.add(O.mesh, Hy.mesh);
  root.visible = false;
  const A = s.arrow('accent', { r: 0.07 }), big = [-1, 1].map((k) => s.box(6.4, 0.08, 2.6, 'steel', { at: [0, 2.35 * k, 0], opacity: 0.6 })), gauge = s.many('ball', 1, 'hot', { r: 0.001 }); root.add(A, gauge.mesh); big.forEach((b) => { b.material = b.material.clone(); root.add(b); });
  // Each molecule: position, velocity, and a direction u (towards the hydrogen side) with an angular velocity w.
  const M = Array.from({ length: N }, (_, i) => ({ home: new THREE.Vector3(((i % 6) - 2.5) * 0.98 + (Math.floor(i / 6) % 2) * 0.3, (Math.floor(i / 6) % 4 - 1.5) * 0.98, i < 24 ? -0.55 : 0.5), q: new THREE.Vector3(), v: new THREE.Vector3(), u: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize(), w: new THREE.Vector3(), side: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()) }));
  M.forEach((m) => { m.q.copy(m.home); m.rest = m.u.clone(); });
  const E = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let T = 20, clock = 0, shown = 0;
  s.anchor('molecule', () => root.visible && M[28].q); s.anchor('arrow', () => root.visible && [3.75, 0, 0]); s.anchor('bump', () => root.visible && a.copy(M[32].q).lerp(M[33].q, 0.5)); s.label('electric field', () => root.visible && [3.75, 1.75, 0], { side: 'top' });
  return {
    root,
    refresh() { T = p.state === 'ice' ? -10 : 20; M.forEach((m) => { m.w.set(0, 0, 0); m.v.set(0, 0, 0); m.q.copy(m.home); if (p.state === 'ice') m.u.copy(m.rest); }); },
    update(dt, t) {
      const ice = p.state === 'ice', f = Math.sin(t * 2.4), kT = ice ? 0.15 : 0.5 + (T - 20) / 60; E.set(0, f, 0); clock += dt;
      for (const m of M) {
        // Torque u × E. In ice the bonds hold every molecule in its place; in liquid they slip, late and with friction.
        a.crossVectors(m.u, E).multiplyScalar(11); if (ice) a.multiplyScalar(0.35).add(b.crossVectors(m.u, m.rest).multiplyScalar(60));
        m.w.addScaledVector(a, dt).multiplyScalar(Math.exp(-dt * (ice ? 6 : 2.6))); m.w.x += rand.gauss() * kT * Math.sqrt(dt) * 2; m.w.y += rand.gauss() * kT * Math.sqrt(dt) * 2; m.w.z += rand.gauss() * kT * Math.sqrt(dt) * 2;
        m.u.add(b.crossVectors(m.w, m.u).multiplyScalar(dt)).normalize();
        m.v.addScaledVector(b.subVectors(m.home, m.q), dt * (ice ? 60 : 9)).multiplyScalar(Math.exp(-dt * 2)); m.v.x += rand.gauss() * kT * Math.sqrt(dt); m.v.y += rand.gauss() * kT * Math.sqrt(dt); m.v.z += rand.gauss() * kT * Math.sqrt(dt); m.q.addScaledVector(m.v, dt);
      }
      M.forEach((m, i) => { O.at(i, m.q.x, m.q.y, m.q.z); a.crossVectors(m.u, m.side).normalize(); for (const k of [0, 1]) { b.copy(m.u).multiplyScalar(0.19).addScaledVector(a, (k ? 1 : -1) * 0.24); Hy.at(i * 2 + k, m.q.x + b.x, m.q.y + b.y, m.q.z + b.z); } }); O.done(); Hy.done();
      if (!ice && T < 95) T += dt * 2.2; if (ice && T < -1) T += dt * 0.012;
      if (Math.abs(f) > 0.06) { A.visible = true; A.set([3.75, -f * 1.5, 0], [3.75, f * 1.5, 0]); } else A.visible = false;
      big[0].material.color.copy(s.tone('steel')).lerp(s.tone(f > 0 ? 'hot' : 'cold'), Math.abs(f) * 0.7); big[1].material.color.copy(s.tone('steel')).lerp(s.tone(f > 0 ? 'cold' : 'hot'), Math.abs(f) * 0.7);
      if (clock - shown > 0.15 || shown > clock) { shown = clock; s.read('a', 'The field flips 4.9 billion times a second'); s.read('b', `${fmt(T, 0)} °C`); s.read('c', ice ? 'Locked in place: hardly any warming' : 'Turning, bumping, warming'); }
    },
  };
}

// ---------- 4. how long is one wave? ----------

function size(s) {
  const { p, THREE } = s, root = s.add(s.group()), L = 5.2; root.visible = false;
  const line = s.rope(150, 'accent', { r: 0.07 }); root.add(line.bodies.mesh, line.joints.mesh); line.joints.mesh.material = line.bodies.mesh.material = line.bodies.mesh.material.clone(); line.bodies.mesh.material.color.set('#ffffff');
  const mark = s.group(s.cyl(0.025, L, 'ink', { rot: [0, 0, Math.PI / 2], cast: false }), s.box(0.03, 0.34, 0.03, 'ink', { at: [-L / 2, 0, 0], cast: false }), s.box(0.03, 0.34, 0.03, 'ink', { at: [L / 2, 0, 0], cast: false })); mark.position.set(0, 2.75, 0); root.add(mark);
  const DEPTH = -1.85, holder = (len, obj, name) => { const g = s.group(obj); g.position.y = DEPTH; root.add(g); return { len, g, name }; };
  const fit = (o, l, y = 0) => { o.scale.multiplyScalar(1 / l); o.position.y = y; return s.group(o); };
  const ant = s.group(s.ball(0.2, 'ink', { at: [-0.34, 0.16, 0] }), s.ball(0.13, 'ink', { at: [0, 0.16, 0] }), s.ball(0.15, 'ink', { at: [0.3, 0.19, 0] }), ...[-1, 1].flatMap((k) => [-0.12, 0, 0.12].map((x) => s.cyl(0.02, 0.4, 'ink', { at: [x * 1.6, 0.09, k * 0.17], rot: [k * 1.05, 0, 0] }))));
  const things = [
    holder(200, fit(ship(s, { l: 4 }), 4, 0.05), 'a ship, 200 m'), holder(10, fit(house(s, { w: 1.6, h: 1, d: 1.2 }), 1.6), 'a house, 10 m wide'), holder(3, fit(car(s, { l: 2 }), 2), 'a very small car, 3 m'),
    holder(0.15, s.box(1, 0.06, 0.48, 'ink', { r: 0.03, at: [0, 0.03, 0] }), 'a phone, 15 cm'), holder(0.023, s.cyl(0.5, 0.09, 'gold', { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0.3], metal: 0.4 }), 'a coin, 2 cm'), holder(0.005, ant, 'an ant, 5 mm'), holder(1e-4, s.cyl(0.5, 1.6, 'brown', { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0] }), 'a hair, 0.1 mm thick'),
    holder(7.5e-6, s.lathe([[0, -0.1], [0.3, -0.15], [0.48, -0.1], [0.5, 0], [0.48, 0.1], [0.3, 0.15], [0, 0.08]], 'blood', { at: [0, 0.5, 0], rot: [1.1, 0, 0] }), 'a red blood cell'), holder(1e-7, s.blob(0.5, 'violet', { bump: 0.12, at: [0, 0.5, 0] }), 'a virus, 100 nm'),
    holder(2e-9, s.group(...Array.from({ length: 14 }, (_, i) => s.ball(0.12, i % 2 ? 'teal' : 'orange', { at: [Math.cos(i * 0.9) * 0.4, 0.12 + i * 0.09, Math.sin(i * 0.9) * 0.4] }))), 'DNA, 2 nm thick'), holder(1e-10, s.ball(0.5, 'red', { at: [0, 0.5, 0] }), 'one atom'),
  ];
  const cost = (o) => { const q = lg(o.len / l); return Math.abs(q + 0.2) + (q > 0.05 ? 1 : 0); };
  let f = 1, l = 1, pick = things[3], tone = new THREE.Color(), amp = 1;
  const lab = s.label('', () => root.visible && [pick.g.position.x, DEPTH - 0.05, 0.9], { side: 'bottom' }); s.anchor('ruler', () => root.visible && [0, 2.75, 0]); s.anchor('thing', () => root.visible && [pick.g.position.x, DEPTH + 0.3, 0.1]);
  const name = () => (f < 3e8 ? 'Radio waves' : f < 3e11 ? 'Microwaves' : f < 4.3e14 ? 'Infrared' : f < 7.5e14 ? 'Visible light' : f < 3e16 ? 'Ultraviolet' : 'X-rays');
  return {
    root,
    refresh() {
      f = 10 ** p.freq; l = C / f; pick = things.reduce((a, b) => (cost(b) < cost(a) ? b : a));
      for (const o of things) { const k = (o.len / l) * L; o.g.visible = o === pick; o.g.scale.setScalar(clamp(k, 0.02, 40)); } pick.g.position.x = 0; lab.set(pick.name);
      const nm = l * 1e9; if (nm > 400 && nm < 700) tone.setRGB(...wavelengthToRGB(nm).match(/[\d.]+/g).slice(0, 3).map((v) => v / 255), THREE.SRGBColorSpace); else tone.copy(s.tone('accent')); line.bodies.mesh.material.color.copy(tone);
      amp = 0.7; const eV = 4.1357e-15 * f; s.read('a', `${name()}: ${hertz(f)}`); s.read('b', `${metres(l)} from crest to crest`); s.read('c', eV > 10 ? 'Ionising: can break molecules' : 'Not ionising');
    },
    update(dt, t) { line.set(Array.from({ length: 121 }, (_, i) => { const x = -5 + i / 12; return [x, 1.75 + amp * Math.cos((2 * Math.PI * (x - L / 2)) / L - t * 1.2), 0]; })); },
  };
}

// ---------- 5. a message on a wave ----------

function message(s) {
  const { p } = s, root = s.add(s.group()), X0 = -3.5, X1 = 3.5, V = 1.5; root.visible = false;
  const mast = s.group(...[-1, 1].flatMap((a) => [-1, 1].map((b) => s.cyl(0.035, 3, 'steel', { at: [a * 0.17, 1.5, b * 0.17], rot: [-b * 0.09, 0, a * 0.09] }))), ...[0.5, 1.1, 1.7, 2.3].map((y) => s.box(0.62 - y * 0.2, 0.04, 0.62 - y * 0.2, 'steel', { at: [0, y, 0] })), s.cyl(0.03, 0.7, 'red', { at: [0, 3.2, 0] })); mast.position.x = X0 - 0.4; root.add(mast);
  const box = s.group(s.box(1.2, 0.72, 0.4, 'wood', { r: 0.06, at: [0, 0.36, 0] }), s.cyl(0.24, 0.05, 'ink', { at: [-0.28, 0.36, 0.21], rot: [Math.PI / 2, 0, 0] }), s.box(0.4, 0.16, 0.04, 'paper', { at: [0.3, 0.47, 0.2] }), s.cyl(0.015, 1.1, 'steel', { at: [0.45, 1.25, 0], rot: [0, 0, -0.12] })); const stand = s.box(1.6, 0.7, 0.8, 'wood', { at: [0, 0.35, 0] }); box.position.set(X1 + 0.5, 0.7, 0); stand.position.x = X1 + 0.5; root.add(box, stand);
  const wave = s.rope(s.low ? 260 : 360, 'accent', { r: 0.028, cast: false }), sound = s.rope(90, 'orange', { r: 0.03, cast: false }); for (const r of [wave, sound]) root.add(r.bodies.mesh, r.joints.mesh);
  const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1], bit = (u) => BITS[((Math.floor(u / 0.8) % 16) + 16) % 16], tune = (u) => 0.62 * Math.sin(u * 1.9) + 0.38 * Math.sin(u * 3.1 + 1), area = (u) => -0.62 / 1.9 * Math.cos(u * 1.9) - 0.38 / 3.1 * Math.cos(u * 3.1 + 1);
  s.anchor('wavy', () => root.visible && [-0.6, 2.3, 0]); s.label('the message', () => root.visible && [-2.2, 0.55, 0], { side: 'top', tone: 'warn' }); s.label('radio mast', () => root.visible && [X0 - 0.4, 3.6, 0], { side: 'top', plain: true });
  const bits = s.label('', () => root.visible && p.kind === 'digital' && [0.9, 0.62, 0], { side: 'top', tone: 'warn' });
  return {
    root,
    refresh() { s.read('a', { am: 'AM: the height follows the sound', fm: 'FM: the timing follows the sound', digital: 'Digital: two shapes, 1 and 0' }[p.kind]); s.read('b', '—'); s.read('c', { am: 'Crackle adds to the height: you hear it', fm: 'Crackle changes the height, not the timing', digital: 'The receiver only has to tell 1 from 0' }[p.kind]); },
    update(dt, t) {
      const n = wave.bodies.count, pts = [], low = []; for (let i = 0; i <= n; i++) { const x = X0 + ((X1 - X0) * i) / n, u = x - V * t, m = tune(u), k = 13; const y = p.kind === 'am' ? (0.42 + 0.33 * m) * Math.sin(k * u) : p.kind === 'fm' ? 0.52 * Math.sin(k * u + 6.5 * area(u)) : (bit(u) ? 0.66 : 0.2) * Math.sin(k * u); pts.push([x, 1.95 + y, 0]); }
      for (let i = 0; i <= 90; i++) { const x = X0 + ((X1 - X0) * i) / 90, u = x - V * t; low.push([x, 0.42 + (p.kind === 'digital' ? (bit(u) ? 0.17 : -0.17) : 0.22 * tune(u)), 0]); } wave.set(pts); sound.set(low);
      if (p.kind === 'digital') bits.set('high = 1, low = 0'); s.read('b', p.kind === 'digital' ? `Arriving now: ${bit(X1 - V * t)}` : `Sound arriving: ${tune(X1 - V * t) > 0 ? 'crest' : 'trough'}`);
    },
  };
}
