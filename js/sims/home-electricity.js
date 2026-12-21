// Electricity at home: nine appliances with cubes for the energy they use in a day, the same energy as power
// times time on a 24-hour floor, and a 16-ampere socket circuit with a fuse that heats up and melts.
// E = P · t; I = P / 230 V. Fuse wire: heating I²R(T), R grows 0.39 % per degree, melts at 1,085 °C (copper).
import { fmt, clamp } from '../kit.js';
import { bulb } from '../sim/props.js';

const APPS = [
  { id: 'heater', name: 'Electric heater', w: 2000, h: 3, start: 18, at: [-3.3, -1.5] }, { id: 'water', name: 'Water heater', w: 2000, h: 2, start: 6, at: [-1.55, -1.5] }, { id: 'fridge', name: 'Fridge', w: 50, h: 24, start: 0, at: [0.2, -1.5] },
  { id: 'oven', name: 'Oven', w: 2000, h: 0.5, start: 17.5, at: [1.95, -1.5] }, { id: 'wash', name: 'Washing machine', w: 500, h: 1, start: 10, at: [3.7, -1.5] }, { id: 'kettle', name: 'Kettle', w: 2000, h: 0.25, start: 7, at: [-2.75, 1.1] },
  { id: 'tv', name: 'Television', w: 100, h: 4, start: 19, at: [-0.9, 1.1] }, { id: 'light', name: 'Five LED lamps', w: 40, h: 5, start: 18, at: [0.95, 1.1] }, { id: 'standby', name: 'Router and standby', w: 15, h: 24, start: 0, at: [2.8, 1.1] },
];
const V = 230, LOADS = { kettle: 2200, heater: 2000, iron: 2400 }, MELT = 1085;

export default {
  id: 'home-electricity',
  label: 'Nine household appliances, each beside a stack of cubes that shows the energy it uses in one day',
  shadow: 7,
  views: {
    home: { from: [1.7, 5, 9], at: [0.35, 0.6, -0.1] },
    small: { from: [-0.4, 3, 6.4], at: [-0.5, 0.55, 0.6] },
    time: { from: [-2.6, 6.4, 9.4], at: [-0.75, 0.7, 0] },
    sockets: { from: [0.6, 3.6, 10.4], at: [0, 1.6, 0] },
    fuse: { from: [2, 3, 5], at: [1.9, 2.25, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'day', options: [{ value: 'day', label: 'One day at home', view: 'home' }, { value: 'time', label: 'Power and time' }, { value: 'fuse', label: 'Sockets and fuse', view: 'sockets' }] },
    pick: { label: 'Appliance', value: 'heater', options: APPS.map((a) => ({ value: a.id, label: a.name })), when: (p) => p.mode !== 'fuse' },
    hours: { label: 'Hours a day', min: 0, max: 24, step: 0.25, value: 3, digits: 2, unit: 'h', when: (p) => p.mode !== 'fuse' },
    price: { label: 'Price of 1 kilowatt-hour', min: 0.05, max: 5, step: 0.05, value: 0.25, digits: 2, hint: 'Take it from your own bill, in any currency.', when: (p) => p.mode === 'day' },
    kettle: { label: 'Kettle on', value: true, when: (p) => p.mode === 'fuse' },
    heater: { label: 'Heater on', value: false, when: (p) => p.mode === 'fuse' },
    iron: { label: 'Iron on', value: false, when: (p) => p.mode === 'fuse' },
    guard: { label: 'Fuse', value: 'yes', options: [{ value: 'yes', label: '16-ampere fuse' }, { value: 'no', label: 'Bridged with thick wire' }], when: (p) => p.mode === 'fuse' },
  },
  actions: { short: 'Cause a short circuit', renew: 'Put in a new fuse' },
  readouts: { a: 'Now', b: 'Numbers', c: 'Result' },
  notes: {
    cubes: { title: 'Energy cubes', text: 'Each cube is a fifth of a kilowatt-hour: a kettle boiling for six minutes.' },
    clock: { title: 'One day', text: 'From midnight at the left to midnight at the right. The height is the power.' },
    fusenote: { title: 'Fuse', text: 'All the current of this circuit goes through this thin wire. Drawn many times larger.' },
  },
  anchors: ['picked', 'pickbox', 'fridgebox', 'fridge', 'kettlebox', 'kettle', 'heater', 'lights', 'wall', 'thin', 'plugs', 'fault'],

  build(s) {
    const { p } = s, hours = Object.fromEntries(APPS.map((a) => [a.id, a.h])), day = home(s, hours), time = clock(s, hours), fuse = circuit(s), scenes = { day, time, fuse }; s.ground(0); let quiet = false;
    const redo = () => { if (p.mode !== 'fuse') scenes[p.mode].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(true); }, pick(v) { quiet = true; s.set('hours', hours[v]); quiet = false; redo(); }, hours(v) { if (!quiet) hours[p.pick] = v; redo(); }, price: redo, kettle: () => fuse.refresh(), heater: () => fuse.refresh(), iron: () => fuse.refresh(), guard: () => fuse.refresh(true) },
      act: { short() { s.set('mode', 'fuse'); fuse.short(); }, renew() { s.set('mode', 'fuse'); s.set('guard', 'yes'); fuse.refresh(true); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

/** Small models of the appliances, about one unit wide, standing on y = 0. */
function model(s, id) {
  const g = s.group();
  if (id === 'heater') { for (let i = 0; i < 7; i++) g.add(s.box(0.09, 0.8, 0.22, 'white', { at: [-0.36 + i * 0.12, 0.52, 0], r: 0.03 })); g.add(s.box(0.9, 0.06, 0.3, 'ink', { at: [0, 0.08, 0] })); g.halo = s.glow('hot', 1.7, { opacity: 0.4 }); g.halo.position.set(0, 0.55, 0.15); g.add(g.halo); }
  if (id === 'water') g.add(s.cyl(0.36, 1.25, 'white', { at: [0, 0.72, 0] }), s.cyl(0.3, 0.1, 'steel', { at: [0, 0.05, 0] }), s.cyl(0.035, 0.4, 'copper', { at: [-0.15, 1.5, 0] }), s.cyl(0.035, 0.4, 'copper', { at: [0.15, 1.5, 0] }), s.ball(0.05, 'hot', { at: [0, 0.4, 0.35] }));
  if (id === 'fridge') g.add(s.box(0.8, 1.6, 0.7, 'steel', { at: [0, 0.82, 0], r: 0.05 }), s.box(0.82, 0.03, 0.72, 'ink', { at: [0, 1.12, 0] }), s.box(0.04, 0.3, 0.05, 'white', { at: [0.3, 1.32, 0.37] }), s.box(0.04, 0.5, 0.05, 'white', { at: [0.3, 0.75, 0.37] }));
  if (id === 'oven') g.add(s.box(0.9, 1, 0.75, 'white', { at: [0, 0.5, 0], r: 0.04 }), s.box(0.66, 0.42, 0.04, 'ink', { at: [0, 0.42, 0.38] }), s.box(0.6, 0.04, 0.05, 'steel', { at: [0, 0.72, 0.41] }), ...[-0.2, 0.2].map((x) => s.cyl(0.15, 0.03, 'ink', { at: [x, 1.01, 0] })));
  if (id === 'wash') g.add(s.box(0.85, 1.05, 0.75, 'white', { at: [0, 0.53, 0], r: 0.05 }), s.ring(0.25, 0.045, 'steel', { at: [0, 0.5, 0.39] }), s.disc(0.23, 'glass', { at: [0, 0.5, 0.385], rot: [Math.PI / 2, 0, 0] }), s.box(0.7, 0.03, 0.02, 'steel', { at: [0, 0.88, 0.38] }));
  if (id === 'kettle') g.add(s.lathe([[0, 0], [0.3, 0], [0.32, 0.06], [0.23, 0.55], [0.2, 0.6], [0, 0.63]], 'blue', { rough: 0.35 }), s.ball(0.045, 'ink', { at: [0, 0.66, 0] }), s.box(0.06, 0.42, 0.07, 'ink', { at: [-0.4, 0.36, 0], r: 0.02 }), s.box(0.2, 0.06, 0.07, 'ink', { at: [-0.31, 0.55, 0], r: 0.02 }), s.cone(0.07, 0.22, 'blue', { at: [0.29, 0.48, 0], rot: [0, 0, -0.9] }));
  if (id === 'tv') g.add(s.box(1.05, 0.62, 0.06, 'ink', { at: [0, 0.5, 0], r: 0.02 }), s.box(0.97, 0.54, 0.02, 'accent', { at: [0, 0.5, 0.035], glow: 0.35 }), s.box(0.5, 0.05, 0.25, 'ink', { at: [0, 0.03, 0] }), s.box(0.07, 0.2, 0.05, 'ink', { at: [0, 0.12, -0.02] }));
  if (id === 'light') { g.add(s.cyl(0.2, 0.05, 'wood', { at: [0, 0.03, 0] }), s.cyl(0.03, 0.7, 'wood', { at: [0, 0.4, 0] })); const b = bulb(s, { size: 0.5 }); b.position.y = 0.68; b.light(0.8); g.add(b); }
  if (id === 'standby') g.add(s.box(0.7, 0.13, 0.42, 'white', { at: [0, 0.08, 0], r: 0.03 }), ...[-0.25, 0.25].map((x) => s.cyl(0.02, 0.5, 'ink', { at: [x, 0.35, -0.16] })), s.ball(0.03, 'good', { at: [-0.1, 0.1, 0.22] }), s.ball(0.03, 'good', { at: [0.02, 0.1, 0.22] }));
  if (id === 'iron') g.add(s.extrude([[-0.4, 0], [0.45, 0], [0.12, 0.2], [-0.4, 0.24]], 0.36, 'steel', { rough: 0.3 }), s.box(0.5, 0.07, 0.1, 'accent', { at: [-0.14, 0.42, 0], r: 0.03 }), s.box(0.07, 0.2, 0.1, 'accent', { at: [-0.34, 0.33, 0] }), s.box(0.07, 0.2, 0.1, 'accent', { at: [0.05, 0.31, 0] }));
  return g;
}

// ---------- 1. nine appliances and their energy cubes ----------

function home(s, hours) {
  const { p, THREE } = s, root = s.add(s.group()), N = 420, G = 0.2, cube = new THREE.BoxGeometry(G * 0.92, G * 0.92, G * 0.92), M = s.many(cube, N, 'yellow'), hot = s.tone('hot'), gold = s.tone('gold'); root.add(s.box(9.3, 0.1, 4.6, 'wood', { at: [0.55, -0.05, -0.2], r: 0.04 }), M.mesh); const tops = {}, kwh = (a) => (a.w * hours[a.id]) / 1000, ring = s.ring(0.62, 0.03, 'accent', { rot: [Math.PI / 2, 0, 0] }); root.add(ring);
  APPS.forEach((a) => { const m = model(s, a.id); m.position.set(a.at[0], 0, a.at[1]); root.add(m); a.model = m; s.onClick(m, () => s.set('pick', a.id)); }); const stackX = (a) => a.at[0] + 0.82;
  const tags = APPS.map((a) => s.label('', () => root.visible && [stackX(a), tops[a.id] ?? 0.2, a.at[1] + 0.15], { side: 'top', plain: true }));
  const spot = (id, dy = 0) => () => { if (!root.visible) return false; const a = APPS.find((q) => q.id === id); return [stackX(a), Math.max(0.12, (tops[id] ?? 0.2) * 0.7) + dy, a.at[1] + 0.25]; };
  s.anchor('cubes', spot('water')); s.anchor('fridge', spot('fridge')); s.anchor('kettle', spot('kettle')); s.anchor('heater', spot('heater')); s.anchor('lights', () => { const a = APPS[7]; return root.visible && [stackX(a) - G, 0.14, a.at[1] + 0.02]; }); s.anchor('picked', () => spot(p.pick)());
  return {
    root,
    refresh() {
      let n = 0, sum = 0; for (const [i, a] of APPS.entries()) { const E = kwh(a), c = E / 0.2; sum += E; const full = Math.floor(c + 1e-6), rest = c - full, all = full + (rest > 0.02 ? 1 : 0); for (let k = 0; k < all && n < N; k++) { const sc = k < full ? 1 : Math.cbrt(rest), lay = Math.floor(k / 9), j = k % 9; M.at(n, stackX(a) + ((j % 3) - 1) * G, G * (lay + 0.5 * sc), a.at[1] + (Math.floor(j / 3) - 1) * G + 0.1, sc); M.tint(n++, a.w >= 1000 ? hot : gold); } tops[a.id] = Math.max(0.12, G * Math.ceil(all / 9)); tags[i].set(`${fmt(E, E < 1 ? 2 : 1)} kWh`); if (a.id === p.pick) ring.position.set(a.at[0], 0.03, a.at[1]); if (a.model.halo) a.model.halo.visible = E > 0; } for (; n < N; n++) M.hide(n); M.done();
      const a = APPS.find((q) => q.id === p.pick); s.read('a', `${a.name}: ${fmt(a.w, 0)} watts, ${fmt(hours[a.id], 2)} h = ${fmt(kwh(a), 2)} kWh`); s.read('b', `Whole home: ${fmt(sum, 1)} kWh a day`); s.read('c', `${fmt(sum * 30, 0)} kWh a month, cost ${fmt(sum * 30 * p.price, 0)}`);
    },
    update(dt, t) { ring.scale.setScalar(1 + 0.03 * Math.sin(t * 3)); },
  };
}

// ---------- 2. power times time ----------

function clock(s, hours) {
  const { p } = s, root = s.add(s.group()), X = (h) => -3.7 + h * 0.31, H = (w) => w / 700; root.visible = false; const rows = [...APPS].sort((a, b) => b.w - a.w || b.h - a.h), ZR = (i) => -2.3 + i * 0.57; root.add(s.box(7.9, 0.08, 5.4, 'bone', { at: [0.02, -0.04, 0] }), ...Array.from({ length: 9 }, (_, i) => s.box(0.02, 0.012, 5.2, 'stone', { at: [X(i * 3), 0.006, 0], cast: false })));
  const boxes = rows.map((a, i) => { const m = s.box(1, 1, 0.3, '#ffffff'); m.material = m.material.clone(); root.add(m); m.position.z = ZR(i); s.onClick(m, () => s.set('pick', a.id)); return m; }); for (const h of [0, 6, 12, 18, 24]) s.label(h === 0 ? 'midnight' : h === 12 ? 'noon' : `${h}:00`, () => root.visible && [X(h), 0, 2.7], { side: 'bottom', plain: true });
  const names = rows.map((a, i) => s.label(a.name, () => root.visible && [X(0) - 0.1, 0.05, ZR(i)], { side: 'left', plain: true })), top = (id) => () => { if (!root.visible) return false; const i = rows.findIndex((a) => a.id === id), m = boxes[i]; return [m.position.x, m.scale.y, m.position.z + 0.15]; }; void names; s.anchor('clock', () => root.visible && [X(12), 0.02, 2.55]); s.anchor('pickbox', () => top(p.pick)()); s.anchor('fridgebox', top('fridge')); s.anchor('kettlebox', top('kettle'));
  return {
    root,
    refresh() { rows.forEach((a, i) => { const h = hours[a.id], x0 = Math.min(a.start, 24 - h), m = boxes[i]; m.visible = h > 0; m.scale.set(Math.max(0.01, h * 0.31), H(a.w), 1); m.position.set(X(x0 + h / 2), H(a.w) / 2, ZR(i)); m.material.color.copy(s.tone(a.id === p.pick ? 'accent' : a.w >= 1000 ? 'hot' : 'gold')); }); const a = APPS.find((q) => q.id === p.pick); s.read('a', `${a.name}: ${fmt(a.w, 0)} watts`); s.read('b', `${fmt(hours[a.id], 2)} hours a day`); s.read('c', `${fmt(a.w, 0)} W × ${fmt(hours[a.id], 2)} h = ${fmt((a.w * hours[a.id]) / 1000, 2)} kWh`); },
    update() {},
  };
}

// ---------- 3. one socket circuit and its fuse ----------

function circuit(s) {
  const { p, THREE } = s, root = s.add(s.group()), FX = 2, FY = 2.35, XS = { kettle: -3.6, heater: -2, iron: -0.4 }; root.visible = false;
  root.add(s.box(9.4, 4.2, 0.12, 'white', { at: [0, 2.1, -0.75] }), s.box(4.9, 0.1, 1.1, 'wood', { at: [-2, 0.75, -0.1] }), ...[-4.2, 0.2].map((x) => s.box(0.1, 0.7, 0.8, 'wood', { at: [x, 0.35, -0.1] })));
  const things = Object.fromEntries(Object.keys(LOADS).map((k) => { const m = model(s, k); m.position.set(XS[k], 0.8, 0); root.add(m); s.onClick(m, () => s.set(k, !p[k])); const sock = s.group(s.box(0.42, 0.42, 0.06, 'bone', { at: [XS[k], 2.05, -0.66], r: 0.03 }), s.disc(0.13, 'ink', { at: [XS[k], 2.05, -0.62], rot: [Math.PI / 2, 0, 0] })); root.add(sock); return [k, m]; }));
  const glass = s.cyl(0.42, 2, 'glass', { at: [FX, FY, 0], rot: [0, 0, Math.PI / 2], opacity: 0.25, open: true, side: 'double' }); root.add(glass, ...[-1.05, 1.05].map((x) => s.cyl(0.46, 0.34, 'steel', { at: [FX + x, FY, 0], rot: [0, 0, Math.PI / 2], metal: 0.5, rough: 0.35 })), ...[-1.05, 1.05].map((x) => s.box(0.16, 0.5, 0.7, 'copper', { at: [FX + x, FY - 0.55, -0.35] })));
  const NW = 12, mat = new THREE.MeshBasicNodeMaterial(), ends = [0, 1].map(() => { const thin = s.rope(NW, '#ffffff', { r: 0.045, cast: false }); thin.bodies.mesh.material = thin.joints.mesh.material = mat; root.add(thin.bodies.mesh, thin.joints.mesh); for (let i = 0; i <= NW; i++) { if (i < NW) thin.bodies.tint(i, '#ffffff'); thin.joints.tint(i, '#ffffff'); } return thin; }); const thick = s.cyl(0.13, 2.1, 'copper', { at: [FX, FY, 0], rot: [0, 0, Math.PI / 2] }), halo = s.glow('orange', 2.6, { opacity: 0.6 }), drops = s.many('ball', 10, 'copper', { r: 0.05 }), flash = s.glow('sun', 2.4, { opacity: 0.9 }); halo.position.set(FX, FY, 0.1); root.add(thick, halo, drops.mesh, flash);
  const LINE = [[4.6, 3.4, -0.6], [FX + 1.3, 3.4, -0.6], [FX + 1.3, FY, -0.3], [FX + 1.2, FY, 0]], MAIN = [[FX - 1.2, FY, 0], [FX - 1.35, FY, -0.3], [FX - 1.35, 2.75, -0.6], [-3.75, 2.75, -0.6]], BACK = [[-3.45, 2.6, -0.6], [0.4, 2.6, -0.6], [0.4, 1.45, -0.6], [4.6, 1.45, -0.6]]; const wire = (pts, col, r = 0.05) => { const q = s.rope(8, '#ffffff', { r }), m = new THREE.MeshStandardNodeMaterial({ roughness: 0.6 }); m.color.copy(s.tone(col)); q.bodies.mesh.material = q.joints.mesh.material = m; for (let i = 0; i < 9; i++) { if (i < 8) q.bodies.tint(i, '#ffffff'); q.joints.tint(i, '#ffffff'); } q.set(pts); root.add(q.bodies.mesh, q.joints.mesh); return m; };
  const hotWires = [wire(LINE, 'brown', 0.062), wire(MAIN, 'brown', 0.062)], cold = wire(BACK, 'blue'); for (const k of Object.keys(XS)) { wire([[XS[k] - 0.1, 2.75, -0.6], [XS[k] - 0.1, 2.05, -0.6]], 'brown', 0.035); wire([[XS[k] + 0.1, 2.6, -0.6], [XS[k] + 0.1, 2.05, -0.6]], 'blue', 0.035); wire([[XS[k], 2.03, -0.58], [XS[k] + 0.05, 1.7, -0.4], [XS[k], 1.35, -0.25], [XS[k], 1, -0.12]], 'ink', 0.03); } void cold;
  const NB = 34, el = s.many('ball', NB, 'accent', { r: 0.065, cast: false }); root.add(el.mesh); let T = 25, melted = 0, wt = 25, shorted = false, wob = 0, age = 9, seen = 0; const brown = s.tone('brown'), red = new THREE.Color('#ff3b1f'), glowC = new THREE.Color(), pts = [...LINE, ...MAIN].map((q) => new THREE.Vector3(...q)), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); const L = len[len.length - 1], v = new THREE.Vector3(), at = (x) => { const q = clamp(x, 0, L); let i = 1; while (len[i] < q && i < len.length - 1) i++; return v.copy(pts[i - 1]).lerp(pts[i], (q - len[i - 1]) / (len[i] - len[i - 1])); };
  const amps = () => (melted ? 0 : shorted ? 900 : Object.entries(LOADS).reduce((a, [k, w]) => a + (p[k] ? w / V : 0), 0)); const fixing = [-1.7, 2.68, -0.55], soot = s.group(s.ball(0.15, 'ink', { at: [-1.7, 2.68, -0.6], rough: 1 }), ...[0.5, 1.6, 2.7, 3.9, 5.2].map((a) => s.ball(0.06, 'ink', { at: [-1.7 + 0.2 * Math.cos(a), 2.68 + 0.17 * Math.sin(a), -0.62] }))); root.add(soot); soot.visible = false;
  s.anchor('fusenote', () => root.visible && [FX + 0.1, FY + 0.4, 0.2]); s.anchor('thin', () => root.visible && [FX, FY - 0.05, 0.1]); s.anchor('wall', () => root.visible && [-0.9, 2.75, -0.5]); s.anchor('plugs', () => root.visible && [XS.heater, 2.05, -0.5]); s.anchor('fault', () => root.visible && fixing);
  s.label('from the street', () => root.visible && [4.3, 3.45, -0.5], { side: 'top' }); const cur = s.label('', () => root.visible && [FX - 2.3, 2.85, -0.5], { side: 'top', tone: 'hot' });
  const read = () => { const I = amps(), heatW = Math.round(wt); cur.set(I > 100 ? 'about 900 A' : `${fmt(I, 1)} A`); s.read('a', melted ? 'The fuse has melted: no current' : shorted ? 'Short circuit!' : `${fmt(I, 1)} amperes through one wire`); s.read('b', p.guard === 'yes' ? (melted ? 'Fuse wire: gone' : `Fuse wire: ${fmt(T, 0)} °C`) : `No fuse. Wire in the wall: ${fmt(heatW, 0)} °C`); s.read('c', melted ? 'The wire in the wall stayed safe' : p.guard === 'no' && wt > 160 ? 'The wire in the wall can start a fire' : p.guard === 'no' && wt > 70 ? 'Too hot for the plastic around the wire' : I > 22 ? 'Far too much' : I > 16 ? 'A little over the limit: it holds for a while' : 'Within the limit of 16 amperes'); };
  /** Hot metal: dark, then red, orange, yellow. */
  const heatTone = (deg, base) => { glowC.copy(base); const k = clamp((deg - 450) / 600, 0, 1); if (k > 0) glowC.lerp(new THREE.Color(k < 0.5 ? '#d43a1c' : '#ff9a2e'), Math.min(1, k * 1.6)); return glowC; };
  return {
    root, short() { if (melted || p.guard === 'yes') { T = 25; melted = 0; } shorted = true; soot.visible = true; wt = 25; age = 0; read(); },
    refresh(first) { if (first) { T = 25; wt = 25; melted = 0; shorted = false; soot.visible = false; age = 9; } const y = p.guard === 'yes'; ends.forEach((e) => e.show(y)); glass.visible = y; thick.visible = !y; for (const [k, m] of Object.entries(things)) if (m.halo) m.halo.visible = p[k] && !melted; if (root.visible) read(); },
    update(dt, t) {
      age += dt; const I = amps(), sub = 20; for (let i = 0; i < sub; i++) { const h = dt / sub, q = 0.4426 * Math.min(I * I, shorted ? 2e5 : 3000); if (!melted && p.guard === 'yes') { T += ((q * (1 + 0.0039 * (T - 20)) - (T - 20)) / 4) * h; if (T > MELT) { melted = 1; age = 0; shorted = false; } } wt += ((40 * (Math.min(I, 90) / 24) ** 2 - (wt - 25)) / 9) * h; } if (melted) T = Math.max(25, T - dt * 700);
      mat.color.copy(heatTone(T, s.tone('copper'))); halo.visible = p.guard === 'yes' && T > 500; halo.material.opacity = clamp((T - 500) / 900, 0, 0.7); hotWires.forEach((m) => m.color.copy(brown).lerp(red, clamp((wt - 60) / 16, 0, 1))); if (p.guard === 'yes') { wob = clamp((T - 300) / 800, 0, 1); const gap = melted ? 0.42 : 0, half = (sg) => Array.from({ length: 12 }, (_, i) => { const u = i / 11, x = sg * (1 - u * (1 - gap)); return [FX + x, FY - 0.13 * wob * (1 - x * x) - (melted && u > 0.8 ? 0.05 : 0), 0]; }); ends[0].set(half(-1)); ends[1].set(half(1)); }
      for (let i = 0; i < 10; i++) { if (!melted || p.guard === 'no') { drops.hide(i); continue; } const y = Math.max(FY - 0.36, FY - 0.1 - 3 * age * age); drops.at(i, FX + (i - 4.5) * 0.075, y, 0.12 * Math.sin(i * 2.1), 0.6 + 0.5 * Math.abs(Math.sin(i * 5))); } drops.done();
      flash.visible = shorted || (melted && age < 0.7); flash.position.set(...(soot.visible ? fixing : [FX, FY, 0.2])); flash.material.opacity = shorted ? 0.5 + 0.15 * Math.sin(t * 6) : 0.9 * Math.max(0, 1 - age / 0.7);
      wire.f = (wire.f ?? 0) + dt * Math.min(I, 40) * 0.045; for (let i = 0; i < NB; i++) { const x = ((i / NB) * L + (wire.f % (L / NB))), q = at(x), inFuse = Math.abs(q.x - FX) < 1.25 && q.z > -0.05; if (inFuse) { el.hide(i); continue; } el.at(i, q.x, q.y, q.z + 0.05); } el.done(); if ((seen += dt) > 0.12) { seen = 0; read(); const h = things.heater.halo; h.visible = p.heater && !melted; }
    },
  };
}
