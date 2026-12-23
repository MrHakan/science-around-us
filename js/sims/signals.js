// Radio waves at work: Wi-Fi crossing the walls of a flat, the standing wave in a microwave oven and what it
// does to food and to single water molecules, the length of waves of every kind, and a radio message.
// Wall losses follow the ITU recommendation P.2040-3 (loss in the material plus reflection at both faces).
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { bed, bloodCell, car, chair, dna, house, person, phone as handset, ship, table, virus } from '../sim/props.js';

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
  readouts: { a: { wifi: 'Waves', oven: 'Time', water: 'The field', size: 'Kind', message: 'How' }, b: { wifi: 'Signal', oven: 'Hottest block', water: 'Temperature', size: 'One wave', message: 'Arriving now' }, c: { wifi: 'Walls', oven: 'Coldest block', water: 'Molecules', size: 'Harm', message: 'Crackle' } },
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
  // The flat: boards, low outer walls, and a few things in each room, away from the straight way of the signal.
  root.add(s.box(W, 0.08, D, 'planks', { at: [0, -0.04, 0] }), s.box(W + 0.2, 0.06, D + 0.2, 'concrete', { at: [0, -0.1, 0] }), ...[-1, 1].map((k) => s.box(0.1, 0.46, D + 0.2, 'plaster', { at: [k * (W / 2 + 0.05), 0.15, 0] })), s.box(W, 0.46, 0.1, 'plaster', { at: [0, 0.15, -D / 2 - 0.05] }), s.box(W, 0.16, 0.1, 'plaster', { at: [0, 0, D / 2 + 0.05] }));
  const put = (o, x, z, turn = 0) => { o.position.set(x, 0, z); o.rotation.y = turn; root.add(o); return o; };
  const sofa = s.group(s.box(1.75, 0.26, 0.8, 'physics', { at: [0, 0.27, 0], r: 0.07, tex: 'fabric' }), s.box(1.75, 0.5, 0.22, 'physics', { at: [0, 0.52, -0.32], r: 0.08, tex: 'fabric' }), ...[-1, 1].flatMap((k) => [s.box(0.2, 0.42, 0.8, 'physics', { at: [k * 0.86, 0.38, 0], r: 0.07, tex: 'fabric' }), s.box(0.76, 0.14, 0.62, 'accent', { at: [k * 0.38, 0.45, 0.06], r: 0.05, tex: 'fabric' }), s.cyl(0.03, 0.14, 'darkwood', { at: [k * 0.75, 0.07, 0.28] })]));
  put(sofa, -2.6, -2.25); put(s.cyl(0.95, 0.02, 'sand', { tex: 'fabric' }), -2.6, 1.4); put(table(s, { w: 1.1, d: 0.6, y: 0.4, legs: 0.36, h: 0.05 }), -2.6, 1.4); put(bed(s, { l: 2, cover: 'teal' }), 0.55, -2.2); put(s.box(0.7, 0.62, 0.42, 'wood', { at: [0, 0.31, 0] }), 1.3, 2.4); put(s.group(s.box(1.5, 0.8, 0.58, 'white', { at: [0, 0.4, 0] }), s.box(1.54, 0.05, 0.62, 'stone', { at: [0, 0.82, 0], tex: 'stone' }), ...[-0.5, 0, 0.5].flatMap((x) => [s.box(0.46, 0.66, 0.02, 'bone', { at: [x, 0.42, 0.295] }), s.box(0.12, 0.02, 0.03, 'steel', { at: [x, 0.7, 0.315] })])), 3.25, -2.42); put(table(s, { w: 1.2, d: 0.8, y: 0.64, legs: 0.6, h: 0.05 }), 3.3, 1.75); put(chair(s, { seat: 'orange' }), 3.3, 1.15); put(chair(s, { seat: 'orange' }), 3.3, 2.4, Math.PI);
  const stand = table(s, { w: 0.7, d: 0.6, y: 0.62, legs: 0.62, h: 0.06 }); stand.position.set(SRC[0], 0, SRC[1]);
  const router = s.group(s.box(0.36, 0.07, 0.24, 'white', { r: 0.025 }), s.box(0.3, 0.012, 0.03, 'black', { at: [0, 0.038, -0.06] }), ...[-0.14, 0, 0.14].map((x) => s.group(s.cyl(0.013, 0.32, 'white', { at: [x, 0.19, -0.12], rot: [0, 0, -x * 1.1] }), s.cyl(0.019, 0.05, 'white', { at: [x, 0.02, -0.12] }))), ...[0, 1, 2, 3].map((i) => s.ball(0.011, 'good', { at: [-0.06 + i * 0.04, 0.0, 0.122], glow: 1 })), s.tube([[0.1, 0, -0.12], [0.16, 0.0, -0.26], [0.2, -0.3, -0.33], [0.24, -0.66, -0.3], [0.2, -0.68, -0.9]], 0.012, 'black')); router.position.set(SRC[0], 0.655, SRC[1]);
  root.add(stand, router);
  const parts = [], boxes = s.group(); root.add(boxes);
  XW.forEach((x, k) => { const [a, b] = DOOR[k]; for (const [z0, z1] of [[-D / 2, a], [b, D / 2]]) { const m = s.box(1, 1.35, z1 - z0, 'brick', { at: [x, 0.675, (z0 + z1) / 2] }); boxes.add(m); parts.push(m); } });
  const who = person(s, { h: 1.7, shirt: 'orange' }), phone = s.group(handset(s, { h: 0.19, on: 0.8 }).translateY(-0.095)); who.rotation.y = -Math.PI / 2; who.pose({ rArm: [-0.75, 0, 0], rFore: [-1.35, 0, 0.35] }); who.joints.rFore.add(phone); phone.position.set(0, -0.3, 0.035); phone.rotation.z = Math.PI; root.add(who);
  const bars = [0, 1, 2, 3].map((i) => { const b = s.box(0.12, 0.14 + i * 0.12, 0.05, 'good', { at: [(i - 1.5) * 0.17, (0.14 + i * 0.12) / 2, 0], cast: false }); b.material = b.material.clone(); return b; }), sign = s.group(...bars); root.add(sign);
  const nx = 100, nz = 62, sea = s.surface(nx, nz, W, D, 'accent', { paint: true, opacity: 0.68, cast: false }); root.add(sea); sea.position.y = 0.72;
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
      const w = WALLS[p.wall], tone = { plaster: 'plaster', brick: 'bricks', concrete: 'concrete', metal: 'zinc' }[p.wall]; boxes.visible = !!w;
      if (w) parts.forEach((m) => { m.scale.x = p.wall === 'metal' ? 0.05 : Math.max(0.06, w[3]); m.material = s.mat(tone, p.wall === 'metal' ? { rough: 0.3 } : p.wall === 'brick' ? { texSize: 0.9 } : {}); });
      const pos = sea.geometry.attributes.position; for (let i = 0; i < n; i++) { const x = pos.getX(i), z = pos.getZ(i), q = level(x, z), k = clamp((q + 92) / 62, 0, 1); R[i] = Math.hypot(x - SRC[0], z - SRC[1]); A[i] = 0.19 * k * Math.min(1, R[i] / 0.5); tint[i].copy(none).lerp(weak, clamp(k * 3, 0, 1)).lerp(strong, clamp((k - 0.33) * 1.7, 0, 1)); }
      who.position.set(px() + 0.42, 0, SRC[1] - 0.1); const q = level(px(), SRC[1]), full = q > -60 ? 4 : q > -68 ? 3 : q > -76 ? 2 : q > -85 ? 1 : 0; sign.position.set(px() + 0.42, 1.95, SRC[1] - 0.1); bars.forEach((b, i) => b.material.color.copy(s.tone(i < full ? (full > 2 ? 'good' : full > 1 ? 'warn' : 'hot') : 'rule')));
      const show = p.shares && !!w, z = SRC[1], half = w ? w[3] / 2 + 0.03 : 0; for (const a of Object.values(arrows)) a.visible = show; warm.visible = show && now.heat > 0.01;
      if (show) { const g = (v) => 0.09 * Math.sqrt(v) + 0.006; const put = (a, u, v, k) => { a.visible = k > 0.002; if (!a.visible) return; a.set(u, v); a.children.forEach((c, i) => { c.scale.x = c.scale.z = g(k) * (i ? 2 : 1); }); }; put(arrows.in, [XW[0] - 1.35, 0.95, z], [XW[0] - half, 0.95, z], 1); put(arrows.back, [XW[0] - half, 1.2, z - 0.1], [XW[0] - 1.1, 1.2, z - 0.45], now.back); put(arrows.on, [XW[0] + half, 0.95, z], [XW[0] + 1.25, 0.95, z], now.on); warm.scale.set(w[3] * 3.4, 1, 1); warm.material.opacity = 0.25 + 0.5 * now.heat; }
      const crossed = w ? XW.filter((x) => x < px()).length : 0;
      s.read('a', `${metres(C / (f * 1e9))} long, ${crossed || 'no'} wall${crossed === 1 ? '' : 's'} between`); s.read('b', `${fmt(q, 0)} dBm: ${full} of 4 bars`); s.read('c', w ? `Each wall lets ${now.on < 0.001 ? 'almost nothing' : `${fmt(now.on * 100, now.on < 0.095 ? 1 : 0)} %`} through` : 'Only distance weakens the signal');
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
  // The oven without its lid: enamelled metal inside, a white case outside, the controls on the right.
  root.add(s.box(W, 0.1, D, 'zinc', { at: [0, -0.05, 0] }), s.box(W, H, 0.08, 'zinc', { at: [0, H / 2, -D / 2] }), s.box(0.08, H, D, 'zinc', { at: [-W / 2, H / 2, 0] }), s.box(W + 2.1, 0.16, D + 0.3, 'white', { at: [0.85, -0.18, 0], r: 0.05 }), s.box(W + 2.1, H + 0.2, 0.12, 'white', { at: [0.85, H / 2, -D / 2 - 0.12], r: 0.04 }), s.box(0.12, H + 0.2, D + 0.3, 'white', { at: [-W / 2 - 0.12, H / 2, 0], r: 0.04 }), ...[-1, 1].flatMap((k) => [-1, 1].map((q) => s.cyl(0.22, 0.14, 'black', { at: [0.85 + k * 3.9, -0.3, q * 2.7] }))));
  const PX = W / 2 + 0.95, FZ = D / 2; root.add(s.box(1.72, H + 0.12, D + 0.1, 'white', { at: [PX, H / 2, -0.05], r: 0.08 }), s.box(1.5, H - 0.24, 0.06, 'black', { at: [PX, H / 2, FZ + 0.02], r: 0.03, rough: 0.12 }), s.box(1.14, 0.44, 0.03, '#10231f', { at: [PX, H - 0.62, FZ + 0.05], rough: 0.1 }), ...[-0.36, -0.15, 0.15, 0.36].flatMap((x) => [-1, 1].flatMap((k) => [s.box(0.026, 0.27, 0.012, 'good', { at: [PX + x + k * 0.06, H - 0.62, FZ + 0.068], r: 0, glow: 0.9, cast: false }), s.box(0.1, 0.024, 0.012, 'good', { at: [PX + x, H - 0.62 + k * 0.15, FZ + 0.068], r: 0, glow: 0.9, cast: false })])), ...[-0.06, 0.06].map((y) => s.box(0.03, 0.03, 0.012, 'good', { at: [PX, H - 0.62 + y, FZ + 0.068], r: 0, glow: 0.9, cast: false })), ...Array.from({ length: 9 }, (_, i) => s.box(0.3, 0.2, 0.04, 'steel', { at: [PX + ((i % 3) - 1) * 0.4, H - 1.24 - Math.floor(i / 3) * 0.32, FZ + 0.05], r: 0.02 })), s.cyl(0.36, 0.16, 'steel', { at: [PX, 1.1, FZ + 0.1], rot: [Math.PI / 2, 0, 0] }), s.box(0.035, 0.2, 0.02, 'black', { at: [PX, 1.3, FZ + 0.185] }), s.box(1.1, 0.24, 0.05, 'steel', { at: [PX, 0.36, FZ + 0.05], r: 0.02 }));
  // Magnetron: copper block with cooling fins between two ring magnets, its aerial, and the window of mica in front of it.
  const tube = s.group(s.cyl(0.3, 0.86, 'copper'), ...[-0.28, -0.17, -0.06, 0.06, 0.17, 0.28].map((y) => s.cyl(0.47, 0.03, 'steel', { at: [0, y, 0] })), ...[-0.44, 0.44].map((y) => s.cyl(0.42, 0.14, 'black', { at: [0, y, 0] })), s.cyl(0.1, 0.34, 'steel', { at: [0, -0.66, 0], top: 0.13 }), s.box(0.94, 1.1, 0.05, 'zinc', { at: [0, 0, -0.5] })); tube.position.set(W / 2 - 0.5, 3.35, -0.4); root.add(tube, s.box(0.05, 0.9, 1.4, 'sand', { at: [W / 2 + 0.06, 3.3, 0.9] }));
  // A piece of the door: a metal sheet full of 2 mm holes behind glass, in its frame, on two hinges.
  const door = s.group(s.box(2.3, H, 0.06, 'zinc', { at: [0, H / 2, 0] }), s.box(2.34, 0.3, 0.2, 'white', { at: [0, 0.13, 0.08], r: 0.04 }), s.box(2.34, 0.3, 0.2, 'white', { at: [0, H - 0.13, 0.08], r: 0.04 }), s.box(0.16, H, 0.2, 'white', { at: [-1.1, H / 2, 0.08], r: 0.04 }), ...[0.7, H - 0.7].map((y) => s.cyl(0.07, 0.4, 'steel', { at: [-1.2, y, -0.02] }))), holes = s.many(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 8), 20 * 34, 'black', { cast: false }); door.add(holes.mesh); door.position.set(-W / 2 + 1.1, 0, D / 2); root.add(door);
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); for (let i = 0; i < 680; i++) holes.turn(i, -0.95 + (i % 20) * 0.1, 0.45 + Math.floor(i / 20) * 0.1, 0, 1, flat); holes.done();
  // Glass plate with a rim on its roller ring; the meal lies on a white dish.
  const plate = s.group(s.lathe([[0, 0], [2.2, 0], [2.42, 0.07], [2.46, 0.07], [2.24, -0.05], [0, -0.05]], 'glass', { opacity: 0.6, seg: 72 }), s.cyl(0.25, 0.32, 'white', { at: [0, -0.26, 0] }), s.ring(1.5, 0.035, 'white', { at: [0, -0.32, 0], rot: [Math.PI / 2, 0, 0] }), ...[0, 1, 2].map((i) => { const a = (i * Math.PI * 2) / 3; return s.cyl(0.13, 0.08, 'white', { at: [1.62 * Math.cos(a), -0.36, 1.62 * Math.sin(a)], rot: [Math.PI / 2, 0, Math.PI / 2 - a] }); }), s.lathe([[0, 0.02], [1.55, 0.02], [1.9, 0.2], [1.94, 0.2], [1.62, -0.015], [0, -0.015]], 'white', { at: [0, 0.03, 0], rough: 0.3, seg: 72 })); plate.position.y = PLATE - 0.06; root.add(plate);
  // The meal: 1 cm blocks, 16 cm wide and 5 cm high, with the front quarter cut away.
  const cells = [], U = 0.2; for (let i = -8; i < 8; i++) for (let k = -8; k < 8; k++) for (let j = 0; j < 5; j++) { const x = (i + 0.5) * U, z = (k + 0.5) * U, r = Math.hypot(x, z); if (r < 8 * U) cells.push({ x, z, y: (j + 0.5) * U, i, j, k, T: 5, edge: Math.min(j + 0.5, 4.5 - j, (8 * U - r) / U) }); }
  const index = new Map(cells.map((c, n) => [`${c.i},${c.j},${c.k}`, n])); for (const c of cells) c.near = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([a, b, d]) => index.get(`${c.i + a},${c.j + b},${c.k + d}`)).filter((q) => q !== undefined);
  const meal = s.many(new THREE.BoxGeometry(U * 0.97, U * 0.97, U * 0.97), cells.length, 'orange', { cast: true }), dish = s.group(meal.mesh); dish.position.y = PLATE; root.add(dish);
  const cut = (c) => c.x > 0 && c.z > 0; cells.forEach((c, i) => { if (cut(c)) meal.hide(i); else meal.at(i, c.x, c.y, c.z); }); meal.done();
  const wave = s.surface(46, 42, W - 0.2, D - 0.2, 'warn', { paint: true, opacity: 0.6, cast: false }); root.add(wave); wave.material.depthWrite = false; wave.position.y = 2.6;
  // Standing wave across the floor of the oven: strong and weak places half a wave apart. A second, slanted pattern makes it uneven.
  // The axis of the plate lies in a weak place (shifted by 0.6), so the middle of the meal stays cold.
  const pale = s.tone('bone'), rosy = s.tone('hot');
  const amp = (x, z) => 0.78 * Math.cos(K * (x + 0.6)) * Math.cos(K * z) + 0.32 * Math.cos(K * 0.62 * (x + 0.6) + 0.8) * Math.cos(K * 1.27 * z);
  const cold = s.tone('blue'), mild = s.tone('yellow'), hot = s.tone('red'), c1 = new THREE.Color(), at = (n) => new THREE.Vector3(cells[n].x, cells[n].y + 0.1, cells[n].z).applyMatrix4(dish.matrixWorld);
  const shade = (T) => (T < 50 ? c1.copy(cold).lerp(mild, clamp((T - 5) / 45, 0, 1)) : c1.copy(mild).lerp(hot, clamp((T - 50) / 40, 0, 1)));
  let angle = 0, clock = 0, tick = 0, max = 0, min = 0; const mean = cells.reduce((v, c) => v + Math.exp(-c.edge / 1.5), 0) / cells.length;
  const heat = (sec) => { // 700 W into about 1 kg of food: 0.2 °C a second on average
    const ca = Math.cos(angle), sa = Math.sin(angle), new_ = []; for (const c of cells) { const x = c.x * ca + c.z * sa, z = -c.x * sa + c.z * ca, e = amp(x, z) ** 2 / 0.2; let flow = 0; for (const q of c.near) flow += cells[q].T - c.T; new_.push(c.T + 0.2 * sec * e * (Math.exp(-c.edge / 1.5) / mean) + 0.0014 * sec * flow); }
    cells.forEach((c, i) => { c.T = Math.min(100, new_[i]); });
  };
  const paint = () => { cells.forEach((c, i) => meal.tint(i, shade(c.T))); const top = cells.map((c, i) => [c.T, i]).filter(([, i]) => !cut(cells[i])).sort((a, b) => a[0] - b[0]); min = top[0][1]; max = top[top.length - 1][1]; s.read('a', `${fmt(clock, 0)} seconds in the oven`); s.read('b', `${fmt(cells[max].T, 0)} °C`); s.read('c', `${fmt(cells[min].T, 0)} °C`); };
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
      if (clock - shown > 0.15 || shown > clock) { shown = clock; s.read('a', 'Flips 4.9 billion times a second'); s.read('b', `${fmt(T, 0)} °C`); s.read('c', ice ? 'Locked in place: hardly any warming' : 'Turning, bumping, warming'); }
    },
  };
}

// ---------- 4. how long is one wave? ----------

function size(s) {
  const { p, THREE } = s, root = s.add(s.group()), L = 5.2; root.visible = false;
  const line = s.rope(150, 'accent', { r: 0.07 }); root.add(line.bodies.mesh, line.joints.mesh); line.joints.mesh.material = line.bodies.mesh.material = line.bodies.mesh.material.clone(); line.bodies.mesh.material.color.set('#ffffff');
  const mark = s.group(s.cyl(0.025, L, 'ink', { rot: [0, 0, Math.PI / 2], cast: false }), s.box(0.03, 0.34, 0.03, 'ink', { at: [-L / 2, 0, 0], cast: false }), s.box(0.03, 0.34, 0.03, 'ink', { at: [L / 2, 0, 0], cast: false })); mark.position.set(0, 2.75, 0); root.add(mark); for (const m of [line.bodies.mesh, line.joints.mesh, ...mark.children]) { if (m.parent === mark) m.material = m.material.clone(); m.material.depthTest = false; m.renderOrder = 5; } line.joints.mesh.visible = false; // the wave stays in sight in front of big things
  const DEPTH = -1.85, holder = (len, obj, name) => { const g = s.group(obj); g.position.y = DEPTH; root.add(g); return { len, g, name }; };
  const fit = (o, l, y = 0) => { o.scale.multiplyScalar(1 / l); o.position.y = y; return s.group(o); };
  // An ant in side view: three bodies, a bent feeler, six jointed legs.
  const ant = s.group(s.sculpt([{ ball: [-0.33, 0.24, 0], r: [0.19, 0.13, 0.13], turn: [0, 0, 0.12] }, { ball: [-0.12, 0.21, 0], r: 0.035 }, { limb: [[-0.05, 0.22, 0], [0.14, 0.24, 0]], r: [0.05, 0.06] }, { ball: [0.31, 0.27, 0], r: [0.12, 0.1, 0.11] }, { ball: [0.4, 0.23, 0], r: [0.05, 0.035, 0.07] }], '#4a2c20', { cell: 0.016, melt: 0.05, rough: 0.3 }), ...[-1, 1].flatMap((k) => [s.ball(0.022, 'black', { at: [0.35, 0.31, k * 0.075] }), s.tube([[0.39, 0.32, k * 0.04], [0.45, 0.42, k * 0.1], [0.53, 0.33, k * 0.13]], 0.01, '#4a2c20'), ...[[-0.02, -0.26], [0.05, 0.02], [0.12, 0.3]].map(([x, d]) => s.tube([[x, 0.2, k * 0.04], [x + d * 0.45, 0.31, k * 0.16], [x + d * 0.8, 0.1, k * 0.25], [x + d, 0.01, k * 0.3]], 0.013, '#4a2c20', { tension: 0.25 }))]));
  const coin = s.group(s.lathe([[0, 0.035], [0.4, 0.035], [0.42, 0.055], [0.485, 0.055], [0.5, 0.04], [0.5, -0.04], [0.485, -0.055], [0.42, -0.055], [0.4, -0.035], [0, -0.035]], 'gold', { rough: 0.25, seg: 72 }), ...Array.from({ length: 12 }, (_, i) => s.ball(0.02, 'gold', { at: [0.35 * Math.cos((i * Math.PI) / 6), 0.036, 0.35 * Math.sin((i * Math.PI) / 6)] })), s.extrude(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, r = i % 2 ? 0.11 : 0.25; return [r * Math.sin(a), r * Math.cos(a)]; }), 0.03, 'gold', { rot: [-Math.PI / 2, 0, 0], at: [0, 0.03, 0], bevel: 0.01 })); coin.position.y = 0.5; coin.rotation.set(Math.PI / 2 - 0.12, 0, 0.35);
  const hair = s.group(s.lathe([[0, -0.9], ...Array.from({ length: 27 }, (_, i) => [0.5 - (i % 2 ? 0 : 0.035), -0.9 + Math.floor(i / 2) * 0.14 + (i % 2 ? 0.125 : 0)]), [0, 0.93]], 'brown', { rough: 0.5, seg: 40 }), s.cyl(0.13, 0.02, 'darkwood', { at: [0, 0.935, 0], tex: false })), cell = bloodCell(s, { r: 0.5 }), germ = virus(s, { r: 0.41 }), helix = dna(s, { pairs: 14, r: 0.5, rise: 0.17, turn: 0.6 }), mobile = handset(s, { h: 1, on: 0.6 }); hair.position.y = 0.5; hair.rotation.set(Math.PI / 2 - 0.25, 0, 0.35); cell.position.y = 0.42; cell.rotation.x = 1.0; germ.position.y = 0.5; helix.position.y = 1.2; mobile.position.set(0.5, 0.26, 0); mobile.rotation.z = Math.PI / 2;
  const things = [
    holder(200, fit(ship(s, { l: 4 }), 4, 0.05), 'a ship, 200 m'), holder(10, fit(house(s, { w: 1.6, h: 1, d: 1.2 }), 1.6), 'a house, 10 m wide'), holder(3, fit(car(s, { l: 2 }), 2), 'a very small car, 3 m'),
    holder(0.15, mobile, 'a phone, 15 cm'), holder(0.023, coin, 'a coin, 2 cm'), holder(0.005, ant, 'an ant, 5 mm'), holder(1e-4, hair, 'a hair, 0.1 mm thick'),
    holder(7.5e-6, cell, 'a red blood cell'), holder(1e-7, germ, 'a virus, 100 nm'),
    holder(2e-9, helix, 'DNA, 2 nm thick'), holder(1e-10, s.ball(0.5, 'red', { at: [0, 0.5, 0] }), 'one atom'),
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
      amp = 0.7; const eV = 4.1357e-15 * f; s.read('a', `${name()}: ${hertz(f)}`); s.read('b', `${metres(l)} from crest to crest`); s.read('c', eV > 10 ? 'Ionising: can break molecules' : f >= 7.5e14 ? 'Not ionising, but can harm the skin' : 'Not ionising');
    },
    update(dt, t) { line.set(Array.from({ length: 121 }, (_, i) => { const x = -5 + i / 12; return [x, 1.75 + amp * Math.cos((2 * Math.PI * (x - L / 2)) / L - t * 1.2), 0]; })); },
  };
}

// ---------- 5. a message on a wave ----------

function message(s) {
  const { p } = s, root = s.add(s.group()), X0 = -3.5, X1 = 3.5, V = 1.5; root.visible = false;
  // Lattice mast in red and white on a patch of grass, held by wires.
  const leg = (y) => 0.36 - 0.095 * y, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]], mast = s.group(s.cyl(0.95, 0.12, 'grass', { at: [0, -0.02, 0], texSize: 1.2 }), s.box(0.86, 0.14, 0.86, 'concrete', { at: [0, 0.07, 0] }));
  const LV = [0.12, 0.72, 1.26, 1.74, 2.17, 2.56, 2.92]; for (let i = 0; i < 6; i++) { const [a, b] = [LV[i], LV[i + 1]], c = i % 2 ? 'white' : 'red', at = (k, y) => [corners[k % 4][0] * leg(y), y, corners[k % 4][1] * leg(y)]; for (let k = 0; k < 4; k++) mast.add(s.tube([at(k, a), at(k, b)], 0.024, c, { seg: 1 }), s.tube([at(k, a), at(k + 1, b)], 0.011, c, { seg: 1, cast: false }), s.tube([at(k + 1, a), at(k, b)], 0.011, c, { seg: 1, cast: false })); mast.add(s.box(2 * leg(b) + 0.04, 0.025, 2 * leg(b) + 0.04, c, { at: [0, b, 0] })); }
  mast.add(s.cyl(0.03, 0.75, 'steel', { at: [0, 3.28, 0] }), s.ball(0.05, 'red', { at: [0, 3.68, 0], glow: 0.6 }), ...[0, 1, 2, 3].map((k) => s.cyl(0.05, 0.42, 'white', { at: [corners[k][0] * 0.15, 3.18, corners[k][1] * 0.15] }))); mast.position.x = X0 - 0.4; root.add(mast);
  // A radio with a cloth front, a scale with a pointer, two knobs, a handle and a pull-out aerial, on a small table.
  const box = s.group(s.box(1.24, 0.74, 0.42, 'darkwood', { r: 0.07, at: [0, 0.4, 0] }), s.box(1.1, 0.6, 0.03, 'bone', { at: [0, 0.4, 0.205], r: 0.02 }), s.cyl(0.235, 0.03, 'sand', { at: [-0.27, 0.4, 0.22], rot: [Math.PI / 2, 0, 0], tex: 'fabric', texSize: 0.16 }), s.ring(0.235, 0.018, 'gold', { at: [-0.27, 0.4, 0.23] }), s.box(0.46, 0.18, 0.02, 'black', { at: [0.27, 0.55, 0.222], rough: 0.1 }), ...Array.from({ length: 11 }, (_, i) => s.box(0.006, i % 5 ? 0.035 : 0.07, 0.006, 'white', { at: [0.07 + i * 0.04, 0.57, 0.234], r: 0, cast: false })), s.box(0.01, 0.13, 0.008, 'red', { at: [0.3, 0.55, 0.236], r: 0, cast: false }), ...[0.14, 0.4].map((x) => s.group(s.cyl(0.065, 0.07, 'darkwood', { at: [x, 0.29, 0.25], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.07, 0.02, 'gold', { at: [x, 0.29, 0.225], rot: [Math.PI / 2, 0, 0] }))), s.tube([[-0.42, 0.75, 0], [-0.38, 0.88, 0], [0.18, 0.88, 0], [0.22, 0.75, 0]], 0.022, 'black', { tension: 0.2 }), s.tube([[0.5, 0.74, -0.1], [0.58, 1.3, -0.1]], 0.017, 'steel', { seg: 1 }), s.tube([[0.58, 1.3, -0.1], [0.65, 1.85, -0.1]], 0.01, 'steel', { seg: 1 }), s.ball(0.022, 'steel', { at: [0.65, 1.86, -0.1] }), ...[-0.5, 0.5].map((x) => s.cyl(0.04, 0.05, 'black', { at: [x, 0.02, 0.1] }))), stand = table(s, { w: 1.7, d: 0.9, y: 0.7, legs: 0.64, h: 0.07 }); box.position.set(X1 + 0.5, 0.7, 0); stand.position.x = X1 + 0.5; root.add(box, stand);
  const wave = s.rope(s.low ? 260 : 360, 'accent', { r: 0.028, cast: false }), sound = s.rope(90, 'orange', { r: 0.03, cast: false }); for (const r of [wave, sound]) root.add(r.bodies.mesh, r.joints.mesh);
  const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1], bit = (u) => BITS[((Math.floor(u / 0.8) % 16) + 16) % 16], tune = (u) => 0.62 * Math.sin(u * 1.9) + 0.38 * Math.sin(u * 3.1 + 1), area = (u) => -0.62 / 1.9 * Math.cos(u * 1.9) - 0.38 / 3.1 * Math.cos(u * 3.1 + 1);
  s.anchor('wavy', () => root.visible && [-0.6, 2.3, 0]); s.label('the message', () => root.visible && [-2.2, 0.55, 0], { side: 'top', tone: 'warn' }); s.label('radio mast', () => root.visible && [X0 - 0.4, 3.75, 0], { side: 'top', plain: true });
  const bits = s.label('', () => root.visible && p.kind === 'digital' && [0.9, 0.62, 0], { side: 'top', tone: 'warn' });
  return {
    root,
    refresh() { s.read('a', { am: 'AM: the height follows the sound', fm: 'FM: the timing follows the sound', digital: 'Digital: two shapes, 1 and 0' }[p.kind]); s.read('b', '…'); s.read('c', { am: 'Adds to the height: you hear it', fm: 'Changes the height, not the timing', digital: 'The receiver only has to tell 1 from 0' }[p.kind]); },
    update(dt, t) {
      const n = wave.bodies.count, pts = [], low = []; for (let i = 0; i <= n; i++) { const x = X0 + ((X1 - X0) * i) / n, u = x - V * t, m = tune(u), k = 13; const y = p.kind === 'am' ? (0.42 + 0.33 * m) * Math.sin(k * u) : p.kind === 'fm' ? 0.52 * Math.sin(k * u + 6.5 * area(u)) : (bit(u) ? 0.66 : 0.2) * Math.sin(k * u); pts.push([x, 1.95 + y, 0]); }
      for (let i = 0; i <= 90; i++) { const x = X0 + ((X1 - X0) * i) / 90, u = x - V * t; low.push([x, 0.42 + (p.kind === 'digital' ? (bit(u) ? 0.17 : -0.17) : 0.22 * tune(u)), 0]); } wave.set(pts); sound.set(low);
      if (p.kind === 'digital') bits.set('high = 1, low = 0'); s.read('b', p.kind === 'digital' ? `${bit(X1 - V * t)}` : `${tune(X1 - V * t) > 0 ? 'A crest' : 'A trough'} of the sound`);
    },
  };
}
