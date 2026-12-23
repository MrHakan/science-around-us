// The chemistry of the kitchen: a slice of bread in the toaster with sugar and amino acid meeting on its surface;
// an egg in hot water and its unfolding proteins; and a dough with yeast cells that blow it up.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { ATOM, flame, pot, table, thermometer } from '../sim/props.js';

const sm = (u) => u * u * (3 - 2 * u), TAU = 6.2832;
// Surface of a slice in the toaster, second by second: it heats up, stays at 100 °C while water leaves, then browns.
const TOAST = (() => { const L = []; let T = 20, wet = 1, brown = 0; for (let t = 0; t <= 240; t++) { L.push([T, wet, brown]); const dT = (300 - T) / 150; if (T < 100 || wet <= 0) T += dT; else wet -= dT / 85; brown += 0.011 * 2 ** ((T - 150) / 10); } return L; })();
const rise = (T) => Math.max(0.1, Math.exp(-(((T - 34) / 14) ** 2)) * 2); // speed of the yeast against 25 °C ≈ 1.3
const step = (T, at, w) => 1 / (1 + Math.exp(-(T - at) / w)), white = (T) => 0.28 * step(T, 62, 1) + 0.72 * step(T, 80, 1.6), yolk = (T) => step(T, 67, 1.4);

// Molecules as lists of [atom, x, y, z] in bond lengths.
const SUGAR = (() => { const L = [], R = (k, r) => [Math.cos((k * TAU) / 6 + 0.5) * r, Math.sin((k * TAU) / 6 + 0.5) * r]; for (let k = 0; k < 6; k++) { const [x, y] = R(k, 1); L.push([k === 5 ? 'O' : 'C', x, y, 0]); } for (let k = 0; k < 4; k++) { const [x, y] = R(k, 1.95), [u, v] = R(k + 0.16, 2.55), [a, b] = R(k, 1.15); L.push(['O', x, y, 0.2], ['H', u, v, 0.35], ['H', a, b, -0.7]); } const [x, y] = R(4, 2.05), [a, b] = R(4.05, 3.0), [e, f] = R(4.18, 3.55), [g, h] = R(4, 1.15); L.push(['C', x, y, 0.2], ['O', a, b, 0.2], ['H', e, f, 0.2], ['H', x + 0.3, y, 0.8], ['H', x - 0.3, y, -0.5], ['H', g, h, -0.7]); return L; })(); // C6 H12 O6
const ALCOHOL = [['C', -1, 0, 0], ['C', 0, 0.35, 0], ['O', 0.95, -0.25, 0], ['H', 1.55, 0.2, 0], ['H', -1.1, -0.65, 0.4], ['H', -1.1, -0.35, -0.6], ['H', -1.75, 0.55, 0.1], ['H', 0.05, 0.95, 0.5], ['H', 0.05, 0.85, -0.6]], GAS = [['C', 0, 0, 0], ['O', 0.95, 0, 0], ['O', -0.95, 0, 0]]; // C2 H6 O and CO2

export default {
  id: 'cooking',
  label: 'A slice of bread browns between glowing wires, and an enlarged view shows a sugar meeting an amino acid',
  shadow: 7,
  views: {
    home: { from: [0.5, 3, 9.6], at: [0.35, 1.85, 0] },
    slice: { from: [-1.5, 2.3, 5.6], at: [-1.65, 1.75, 0] },
    meet: { from: [2.5, 2.3, 5.2], at: [2.4, 2.05, 0] },
    egg: { from: [0.6, 3.4, 9.6], at: [0.35, 1.85, 0] },
    inside: { from: [-1.8, 2.5, 5.2], at: [-1.8, 1.75, 0] },
    protein: { from: [2.4, 2.3, 5.4], at: [2.35, 2.1, 0] },
    bread: { from: [0.6, 3.2, 9.6], at: [0.35, 1.8, 0] },
    loaf: { from: [-1.7, 2.6, 6.4], at: [-1.7, 1.45, 0] },
    yeast: { from: [2.4, 2.3, 5.4], at: [2.35, 2.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'toast', options: [{ value: 'toast', label: 'Toast', view: 'home' }, { value: 'egg', label: 'Egg', view: 'egg' }, { value: 'bread', label: 'Dough', view: 'bread' }] },
    time: { label: 'Time in the toaster', min: 0, max: 4, step: 0.1, value: 3.2, unit: 'minutes', digits: 1, when: (p) => p.mode === 'toast' },
    temp: { label: 'Temperature of the egg', min: 20, max: 100, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'egg' },
    hours: { label: 'Time to rise', min: 0, max: 4, step: 0.1, value: 1, unit: 'hours', digits: 1, when: (p) => p.mode === 'bread' },
    warm: { label: 'Temperature of the dough', min: 4, max: 36, step: 1, value: 25, unit: '°C', when: (p) => p.mode === 'bread' },
    yeast: { label: 'Yeast in the dough', value: true, when: (p) => p.mode === 'bread' },
  },
  actions: { again: { label: 'Start again', primary: true }, bake: 'Bake the dough' },
  readouts: { a: { toast: 'Surface', egg: 'Temperature', bread: 'Inside the dough' }, b: { toast: 'What happens', egg: 'The proteins', bread: 'The yeast' }, c: { toast: 'Colour', egg: 'The white', bread: 'Size' }, d: { toast: 'Smell and taste', egg: 'The yolk', bread: 'Now' } },
  chart: { height: 128, label: 'Surface temperature of the toast over time, firmness of the egg against temperature, or size of the dough over time' },
  notes: {
    slice: { title: 'The slice', text: 'Shown without the front of the toaster. Wires glow behind it and in front of it.' },
    meet: { title: 'On the surface', text: 'Left a sugar, right an amino acid, a building block of protein. Bread has plenty of both.' },
    white: { title: 'Egg white', text: 'Nine tenths water and one tenth protein. Raw, it lets light through.' },
    protein: { title: 'Proteins of the white', text: 'Long chains, each folded into its own shape. Every ball stands for many amino acids.' },
    dough: { title: 'The dough', text: 'Flour, water, salt and a little yeast. The tin is cut open.' },
    cell: { title: 'A yeast cell', text: 'A living fungus made of a single cell. About two hundred of them, side by side, would cross the head of a pin.' },
  },
  anchors: ['face', 'steam', 'aroma', 'water', 'yolk', 'chain', 'net', 'early', 'hole', 'gluten', 'gas', 'sugar', 'crust'],

  build(s) {
    const { p } = s;
    const scenes = { toast: toast(s), egg: egg(s), bread: bread(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, hours: () => scenes.bread.raw(), warm: () => scenes.bread.raw(), yeast: () => scenes.bread.raw() },
      act: { again() { if (p.mode === 'egg') s.set('temp', 20); if (p.mode === 'bread') s.set('hours', 0); scenes[p.mode].again(); }, bake() { if (p.mode !== 'bread') s.set('mode', 'bread'); scenes.bread.bake(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** The kitchen table, and its shadow on the floor. */
function kitchen(s, root) { root.add(table(s, { w: 9.8, d: 5, h: 0.16, name: 'planks', legs: 1.6 }).translateX(0.35)); s.add(s.ground(-1.76), undefined, undefined, undefined, root); }
/** Many pale balls whose rims fade: steam. */
function vapour(s, root, n, r) { const T = s.TSL, m = s.many('ball', n, 'foam', { r: r * 1.35, opacity: 0.35, cast: false }); m.mesh.material = m.mesh.material.clone(); m.mesh.material.depthWrite = false; m.mesh.material.opacityNode = T.pow(T.abs(T.normalView.z), 2.2).mul(0.4); root.add(m.mesh); return m; }
/** Round window on a brass stand for an enlarged view, with a line to the place it shows. */
function lens(s, root, L, R, from, tone = 'ice') {
  const foot = L[1] - R; root.add(s.ring(R, 0.055, 'gold', { at: [L[0], L[1], -0.5] }), s.lathe([[0.001, 0.12], [0.6, 0.12], [0.68, 0], [0.001, 0]], 'darkwood', { at: [L[0], 0, -0.6] }), s.cyl(0.065, foot + 0.02, 'gold', { at: [L[0], foot / 2, -0.6] }), s.cyl(R, 0.05, tone, { at: [L[0], L[1], -0.75], rot: [Math.PI / 2, 0, 0], cast: false }), s.tube([from, [L[0] - R, L[1], -0.4]], 0.012, 'muted', { cast: false }));
}

// ---------- 1. toast ----------

function toast(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(6), X = -1.7, L = [2.4, 2.05, 0], R = 1.7;
  kitchen(s, root); toaster(s, root, X);
  const coil = (z, rows) => { const pts = []; rows.forEach((y, i) => { const a = i % 2 ? 1 : -1; pts.push([X + a * 1.18, y, z], [X - a * 1.18, y, z]); }); const m = s.tube(pts, 0.024, 'orange', { seg: 220, tension: 0.04, cast: false }); m.material = m.material.clone(); m.material.emissive = s.tone('#ff5a1f'); root.add(m); return m; }, wires = [coil(-0.62, [0.5, 0.68, 0.86, 1.04, 1.22, 1.4, 1.58, 1.76, 1.94]), coil(0.55, [0.42, 0.52])];
  // The slice: rounded outline; its face is a grid of small squares whose colours change.
  const half = [[0.86, -0.92], [0.9, -0.5], [0.88, 0.05], [0.98, 0.38], [0.96, 0.68], [0.76, 0.88], [0.4, 0.98], [0, 1]], shape = new THREE.CatmullRomCurve3([...half, ...[...half].reverse().slice(1).map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getPoints(90).map((v) => [v.x, v.y]);
  const slice = s.group(), crust = s.extrude(shape, 0.3, '#c99a5b', { bevel: 0.03, rough: 0.9, tex: 'sand', texSize: 0.7 }); crust.material = crust.material.clone(); slice.add(crust); slice.position.set(X, 1.5, 0); root.add(slice);
  // Rings from the middle to the crust, so that the edge follows the outline.
  const n = 36, m = shape.length - 1, g = new THREE.BufferGeometry(), spots = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const k = (i / n) ** 0.8 * 0.985; spots.push(shape[j][0] * k, shape[j][1] * k, 0); if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); } } g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setIndex(idx); const q = g.attributes.position;
  const hole = Array.from({ length: 110 }, () => [rand.range(-0.9, 0.9), rand.range(-0.85, 0.95), rand.range(0.02, 0.055)]), spot = []; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); let d = 0; for (const o of hole) d = Math.max(d, 1 - Math.hypot(x - o[0], y - o[1]) / o[2] / 1.6); q.setZ(i, 0.205 - Math.max(0, d) * 0.015); spot.push([Math.max(0, d), 0.75 + 0.3 * Math.sin(x * 3.1 + 1) * Math.cos(y * 2.7) + 0.25 * Math.sin(x * 11 + y * 7) * 0.5 + (Math.hypot(x, y) > 0.8 ? 0.35 : 0.1)]); } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.count * 3), 3));
  const face = s.mesh(g, 'white', { rough: 0.95, cast: false, tex: 'sand', texSize: 0.45 }); face.material = face.material.clone(); face.material.color.set('#ffffff'); face.material.vertexColors = true; slice.add(face);
  const TONES = [[0, '#f1e3c2'], [0.35, '#e6c583'], [1, '#c98a3e'], [2.4, '#8a4f22'], [6, '#3a241a'], [14, '#1c1614']].map(([v, c]) => [v, s.tone(c)]), col = new THREE.Color(), shade = (b) => { let i = 1; while (i < TONES.length - 1 && b > TONES[i][0]) i++; const [a, A] = TONES[i - 1], [c, C] = TONES[i]; return col.lerpColors(A, C, clamp((b - a) / (c - a), 0, 1)); }; let shown = -1;
  const paint = (b) => { const c = g.attributes.color; for (let i = 0; i < q.count; i++) shade(b * spot[i][1]).multiplyScalar(1 - 0.25 * spot[i][0]).toArray(c.array, i * 3); c.needsUpdate = true; crust.material.color.copy(shade(1.5 + b * 0.8)); shown = b; };
  const steam = vapour(s, root, 22, 0.13), smell = s.many('ball', 40, 'orange', { r: 0.05, seg: 2 }), SM = ['orange', 'yellow', 'pink', 'brown'].map((c) => s.tone(c)); root.add(smell.mesh); for (let i = 0; i < 40; i++) smell.tint(i, SM[i % 4]); let aroma = null;
  // Sugar and glycine meet: C6H12O6 + C2H5NO2 → C8H15NO7 + H2O. The oxygen of the sugar's first OH leaves with two hydrogens.
  lens(s, root, L, R, [X + 0.6, 1.7, 0.34], 'sand'); const K = 0.24, A0 = 0.5, AM = [['N', 0, 0, 0], ['H', -0.35, 0.65, 0.3], ['H', -0.35, -0.65, 0.3], ['C', 1.05, 0.15, 0], ['H', 1.1, 0.85, 0.5], ['H', 1.1, 0.5, -0.75], ['C', 1.85, -0.9, 0], ['O', 1.6, -1.95, 0], ['O', 2.95, -0.55, 0], ['H', 3.4, -1.25, 0]], els = [...SUGAR, ...AM].map((o) => o[0]), balls = els.map((e) => { const b = s.ball(ATOM[e][1] * 0.37, ATOM[e][0], { rough: 0.5, seg: 18 }); root.add(b); return b; });
  const OUT = 6, HO = 7, HN = SUGAR.length + 1, c1 = SUGAR[0], tip = [c1[1] + Math.cos(A0) * 1.0, c1[2] + Math.sin(A0) * 1.0]; let film = 0; // indices: oxygen and hydrogen of the OH at C1, one hydrogen of the amine
  const place = (t) => { const near = sm(clamp((t - 0.8) / 2, 0, 1)), go = sm(clamp((t - 3) / 2.4, 0, 1)); els.forEach((e, i) => { let x, y, z; if (i < SUGAR.length) [, x, y, z] = SUGAR[i]; else { const [, a, b, c] = AM[i - SUGAR.length]; x = tip[0] + lerp(2.1, lerp(1.1, 0.0, go), near) + a; y = tip[1] + lerp(-0.9, 0.0, near) + b; z = c; } if (i === OUT || i === HO || i === HN) { const w = [tip[0] + 0.9, tip[1] + 3.1], d = i === OUT ? [0, 0] : i === HO ? [0.6, 0.45] : [-0.6, 0.45]; x = lerp(x, w[0] + d[0], go); y = lerp(y, w[1] + d[1], go); z = lerp(z, 0.3, go); } balls[i].position.set(L[0] - 0.45 + x * K * 1.08, L[1] - 0.2 + y * K * 1.08, z * K); }); };
  s.label('sugar', () => root.visible && film < 3 && [L[0] - 0.95, L[1] - 0.75, 0.1], { side: 'bottom' }); s.label('amino acid', () => root.visible && film < 3 && [L[0] + 0.75, L[1] - 0.72, 0.1], { side: 'bottom' }); s.label('water', () => root.visible && film > 5 && [balls[OUT].position.x + 0.15, balls[OUT].position.y, 0.1], { side: 'right' });
  let clock = 1, tm = 3.2; const at = (m) => { const x = clamp(m * 60, 0, 240), i = Math.min(239, Math.floor(x)); return [0, 1, 2].map((k) => lerp(TOAST[i][k], TOAST[i + 1][k], x - i)); };
  s.anchor('slice', () => root.visible && [X - 0.55, 2.1, 0.22]); s.anchor('face', () => root.visible && [X + 0.25, 1.35, 0.22]); s.anchor('meet', () => root.visible && [L[0] - 0.95, L[1] + 1.15, -0.4]); s.anchor('water', () => root.visible && [balls[OUT].position.x, balls[OUT].position.y, 0.15]); s.anchor('aroma', () => root.visible && aroma); s.anchor('steam', () => root.visible && [X + 0.3, 2.85, 0.1]);
  return {
    root, again() { film = 0; },
    update(dt, t) {
      tm += (p.time - tm) * Math.min(1, dt * 5); const [T, wet, b] = at(tm); film = film > 12 ? 0 : film + dt; place(film); if (Math.abs(b - shown) > 0.012 * (1 + shown)) paint(b); const hot = tm > 0.02 ? 1 : 0; wires.forEach((m) => { m.material.emissiveIntensity = hot * (1.5 + Math.sin(t * 3) * 0.08); });
      const st = clamp((T - 85) / 15, 0, 1) * (0.25 + 0.75 * clamp(wet * 4, 0, 1)); for (let i = 0; i < 22; i++) { const u = (t * 0.3 + i / 22) % 1; steam.at(i, X + Math.sin(i * 2.4) * 0.75 + Math.sin(t + i) * 0.08, 2.1 + u * 1.7, 0.1 + Math.cos(i * 2.4) * 0.25, st * Math.sin(u * 3.14) * (0.5 + u)); } steam.done();
      const ns = b > 0.25 ? Math.round(clamp(b * 26, 4, 40)) : 0; aroma = null; for (let i = 0; i < 40; i++) { if (i >= ns) { smell.hide(i); continue; } const u = (t * 0.16 + i * 0.381) % 1, x = X + Math.sin(i * 5.1) * 0.8 + Math.sin(t * 0.9 + i) * 0.15 * u, y = 1.7 + Math.cos(i * 3.3) * 0.5 * (1 - u) + u * 2.2; smell.at(i, x, y, 0.35 + Math.cos(i * 7) * 0.12, clamp(u * 8, 0, 1) * clamp((1 - u) * 5, 0, 1)); if (!aroma && y > 2.6 && u < 0.8) aroma = [x, y, 0.4]; } smell.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(T, 0)} °C`); s.read('b', tm < 0.05 ? 'Not switched on yet' : T < 99 ? 'The bread warms up' : wet > 0.01 ? 'Water boils off' : T < 138 ? 'The dry surface heats up' : 'Sugar and protein react'); s.read('c', b < 0.12 ? 'Still pale' : b < 0.6 ? 'Light gold' : b < 1.8 ? 'Golden brown' : b < 5 ? 'Dark brown' : 'Burnt'); s.read('d', b > 5 ? 'Bitter' : b > 0.25 ? 'Hundreds of new smells and flavours' : 'None yet');
    },
    chart(ctx, w, h, c) { const { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 170, h: h - 38, xmax: 240, ymin: 0, ymax: 260, grid: 2, c, xlabel: 'minutes, 0 to 4', series: [{ data: TOAST.map((q, i) => [i, q[0]]), color: c.accent, width: 2.5 }, { data: [[0, 140], [240, 140]], color: c.warn, dash: [4, 4], width: 1.2 }, { data: [[0, 100], [240, 100]], color: c.cold, dash: [4, 4], width: 1.2 }] }); label(ctx, 'browning speeds up', mx(240) + 6, my(140), { color: c.warn, size: 11 }); label(ctx, 'water boils', mx(240) + 6, my(100) + 8, { color: c.cold, size: 11 }); for (const v of [0, 100, 200]) label(ctx, `${v} °C`, 46, my(v) + (v ? 4 : 0), { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(tm * 60), my(at(tm)[0]), 5, 0, 7); ctx.fill(); },
  };
}

/** A toaster without its front: rounded steel shell, black ends of heat-proof plastic, mica plate, bread lift with its lever, dial and cord. */
function toaster(s, root, X) {
  const arch = (w, h, r) => { const o = [[-w, 0]]; for (const [cx, a0] of [[-1, Math.PI], [1, Math.PI / 2]]) for (let i = 0; i <= 10; i++) { const a = a0 - (i / 10) * Math.PI / 2; o.push([cx * (w - r) + Math.cos(a) * r, h - r + Math.sin(a) * r]); } o.push([w, 0]); return o; };
  root.add(s.box(3.15, 0.2, 1.9, 'black', { r: 0.07, at: [X, 0.17, 0], rough: 0.5 }), s.box(2.7, 0.06, 1.5, 'zinc', { at: [X, 0.29, 0] }), s.box(2.68, 1.72, 0.04, '#cfc3a8', { at: [X, 1.2, -0.7], rough: 0.85 }));
  for (const x of [-1.3, 1.3]) for (const z of [-0.75, 0.75]) root.add(s.cyl(0.09, 0.08, 'black', { at: [X + x, 0.04, z] }));
  for (const k of [-1, 1]) root.add(s.extrude(arch(0.86, 1.86, 0.42), 0.13, 'black', { bevel: 0.035, at: [X + k * 1.48, 0.27, 0], rot: [0, Math.PI / 2, 0], rough: 0.42 }), s.extrude(arch(0.8, 1.78, 0.4), 0.02, 'zinc', { at: [X + k * 1.385, 0.29, 0], rot: [0, Math.PI / 2, 0] }));
  // Back half of the shell: up the back, over the shoulder, down into the slot. x of the outline is −z.
  const skin = arch(0.86, 1.86, 0.42).slice(12).map(([x, y]) => [x, y + 0.27]), back = [[0.42, 1.95], [0.42, 2.13], ...skin], thin = [...back, ...[...back].reverse().map(([x, y]) => [x - (y > 1.9 ? 0.012 : 0.035), y - (y > 1.8 ? 0.035 : 0)])]; root.add(s.extrude(thin, 2.72, 'steel', { at: [X, 0, 0], rot: [0, Math.PI / 2, 0], rough: 0.2 }));
  // Lift, lever in its slit, browning dial, cord.
  root.add(s.box(2.5, 0.045, 0.34, 'steel', { at: [X + 0.05, 0.56, 0] }), s.box(0.02, 1.15, 0.09, '#0c0c0c', { r: 0, at: [X + 1.585, 1.1, 0] }), s.box(0.2, 0.05, 0.05, 'steel', { at: [X + 1.62, 0.72, 0] }), s.box(0.12, 0.14, 0.42, 'steel', { r: 0.05, at: [X + 1.74, 0.72, 0], rough: 0.25 }));
  root.add(s.lathe([[0.001, 0.12], [0.13, 0.12], [0.15, 0.1], [0.16, 0]], 'steel', { at: [X + 1.58, 0.6, 0.45], rot: [0, 0, -Math.PI / 2], rough: 0.25 }), s.box(0.02, 0.1, 0.025, 'red', { r: 0, at: [X + 1.71, 0.66, 0.45] }), s.tube([[X - 1.2, 0.18, -0.95], [X - 1.7, 0.08, -1.25], [X - 2.2, 0.05, -0.9], [X - 2.6, 0.05, -1.4], [X - 2.7, 0.05, -2.4]], 0.045, 'black', { seg: 60 }));
  // Butter on a small plate, with a knife.
  root.add(s.lathe([[0.001, 0.02], [0.32, 0.02], [0.36, 0], [0.4, 0.02], [0.62, 0.075], [0.6, 0.09], [0.38, 0.045], [0.001, 0.045]], 'white', { at: [-0.35, 0, 1.55], rough: 0.25 }), s.box(0.42, 0.18, 0.26, '#f2d36b', { r: 0.03, at: [-0.38, 0.135, 1.5], rot: [0, 0.3, 0], rough: 0.5 }), s.loft([{ at: [0.18, 0.12, 1.75], r: [0.035, 0.02] }, { at: [0.62, 0.06, 1.95], r: [0.04, 0.02] }], 'darkwood'), s.loft([{ at: [0.2, 0.12, 1.74], r: [0.03, 0.006] }, { at: [-0.05, 0.14, 1.64], r: [0.055, 0.006] }, { at: [-0.4, 0.14, 1.5], r: [0.04, 0.005] }], 'steel', { rough: 0.2 }));
}

// ---------- 2. the egg ----------

/** Gas ring: spill tray, burner cap with a crown of small blue flames, cast-iron grate. .flicker(t, size) like a single flame. */
function gasRing(s, X) {
  const g = s.group(s.box(3.5, 0.16, 3.1, 'steel', { r: 0.05, at: [0, 0.08, 0], rough: 0.3 }), s.lathe([[1.15, 0.2], [1.1, 0.17], [0.6, 0.165], [0.001, 0.165]], 'black', { rough: 0.35 }), s.lathe([[0.46, 0.16], [0.46, 0.3], [0.5, 0.32], [0.5, 0.36], [0.44, 0.42], [0.001, 0.44]], 'iron')), F = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, f = flame(s, { size: 0.36, inner: 'sky', outer: 'blue' }); f.position.set(Math.cos(a) * 0.56, 0.32, Math.sin(a) * 0.56); g.add(f); return f; });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), d = Math.sin(a); g.add(s.tube([[c * 1.22, 0.16, d * 1.22], [c * 1.2, 0.6, d * 1.2], [c * 1.1, 0.7, d * 1.1], [c * 0.35, 0.7, d * 0.35]], 0.05, 'black', { seg: 30, tension: 0.2, rough: 0.7 })); }
  for (const x of [-1.2, -0.75]) g.add(s.cyl(0.13, 0.1, 'black', { at: [x, 0.2, 1.36] }), s.box(0.03, 0.02, 0.16, 'white', { at: [x, 0.26, 1.32], cast: false }));
  g.position.x = X; g.flicker = (t, k) => F.forEach((f, i) => f.flicker(t * 1.6 + i * 0.7, k)); return g;
}

function egg(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), X = -1.8, L = [2.35, 2.1, 0], R = 1.75;
  const kettle = pot(s, { r: 1.55, h: 1.75, level: 0.82, cutaway: true }); kettle.position.set(X, 0.75, 0); kettle.rotation.y = -Math.PI / 4; kettle.fill.visible = false; root.add(kettle); const bath = s.box(2.75, 1.45, 0.5, 'water', { opacity: 0.3, at: [X, 1.55, -0.62], cast: false }); root.add(bath, s.disc(1.44, 'water', { at: [X, 2.28, -0.02], opacity: 0.3 })); kitchen(s, root); const fire = gasRing(s, X); root.add(fire);
  // The egg, cut in half: shell, white, yolk.
  const form = (k) => Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI; return [Math.sin(a) * 0.72 * (1 + 0.1 * Math.cos(a)) * k, -Math.cos(a) * 0.93 * k]; }), eggy = s.group(); eggy.position.set(X, 1.72, 0.25); root.add(eggy);
  const flat = (k) => [...form(k), ...[...form(k)].reverse().slice(1, -1).map(([x, y]) => [-x, y])]; const shell = s.lathe(form(1), '#d9a57c', { arc: Math.PI, from: Math.PI / 2, side: 'double', rough: 0.7, tex: 'bone', texSize: 0.5 }), albumen = s.extrude(flat(0.945), 0.05, 'white', { cast: false, rough: 0.3, opacity: 0.5, bevel: 0.015 }), core = s.ball(0.42, 'orange', { rough: 0.3, seg: 36 }), ringy = s.extrude(flat(1.0), 0.05, '#e6bd98', { cast: false }); core.scale.z = 0.5; core.position.set(0, -0.06, 0.06); ringy.position.z = -0.03; albumen.position.z = 0.02; for (const m of [albumen, core]) m.material = m.material.clone(); eggy.add(shell, ringy, albumen, core);
  const bub = s.many('ball', 26, 'foam', { r: 0.055, opacity: 0.7, cast: false }); root.add(bub.mesh); const th = thermometer(s, { h: 2.1 }); th.position.set(X + 2.05, 0, 0.4); root.add(th, s.lathe([[0.001, 0.09], [0.19, 0.09], [0.25, 0], [0.001, 0]], 'darkwood', { at: [X + 2.05, 0, 0.27] }));
  lens(s, root, L, R, [X + 0.55, 2.1, 0.35], 'ice');
  // Proteins: chains of beads between three shapes — folded, loose, and caught in a net. Two kinds unfold at different temperatures.
  const NC = 13, NB = 17, beads = s.many('ball', NC * NB, 'white', { r: 0.088, seg: 2, rough: 0.55 }), tones = ['teal', 'violet', 'blue'].map((q) => s.tone(q)); root.add(beads.mesh); const C = [];
  for (let k = 0; k < NC; k++) { const early = k % 4 === 2, a = k < 5 ? k * 1.571 + 0.2 : (k - 5) * 0.785 + 0.5, rr = k === 0 ? 0 : k < 5 ? 0.66 : 1.24, home = [L[0] + Math.cos(a) * rr, L[1] + Math.sin(a) * rr, rand.range(-0.2, 0.35)], fold = [], v = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(0.12), q = new THREE.Vector3(); for (let i = 0; i < NB; i++) { fold.push(q.toArray()); v.add(new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.075)).addScaledVector(q, -0.34).normalize().multiplyScalar(0.135); q.add(v); }
    const dir = rand() * TAU, net = [], bend = rand.range(-0.1, 0.1); let x = home[0] - Math.cos(dir) * 1.0, y = home[1] - Math.sin(dir) * 1.0, d = dir; for (let i = 0; i < NB; i++) { const r = Math.hypot(x - L[0], y - L[1]), m = r > R - 0.16 ? (R - 0.16) / r : 1; net.push([L[0] + (x - L[0]) * m, L[1] + (y - L[1]) * m, home[2] * 0.7 + Math.sin(i * 0.9 + k) * 0.08]); d += bend + Math.sin(i * 1.1 + k * 2) * 0.32; x += Math.cos(d) * 0.145; y += Math.sin(d) * 0.145; } C.push({ early, home, fold, net, a: rand() * 6, w: rand.range(0.5, 0.9) }); for (let i = 0; i < NB; i++) beads.tint(k * NB + i, tones[early ? 1 : (k + (k > 4 ? 1 : 0)) % 2 ? 0 : 2]); }
  const links = []; for (let a = 0; a < NC; a++) for (let b = a + 1; b < NC; b++) for (let i = 0; i < NB; i++) for (let j = 0; j < NB; j++) { const u = C[a].net[i], v = C[b].net[j]; if (Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.13 && links.length < 44 && !links.some((l) => Math.hypot(l[0] - u[0], l[1] - u[1]) < 0.22)) links.push([(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2 + 0.05]); } const knots = s.many('ball', 44, 'yellow', { r: 0.085, seg: 2 }); root.add(knots.mesh);
  const drops = s.many('ball', 30 * 3, 'white', { r: 1, seg: 1, cast: false }), DR = Array.from({ length: 30 }, () => { const a = rand() * TAU, r = Math.sqrt(rand()) * (R - 0.2); return [L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r, rand.range(-0.5, 0.1), rand() * 6]; }), red = s.tone(ATOM.O[0]), pale = s.tone(ATOM.H[0]); root.add(drops.mesh); DR.forEach((_, i) => { drops.tint(i * 3, red).tint(i * 3 + 1, pale).tint(i * 3 + 2, pale); });
  // The highest temperature so far decides: cooling does not undo it.
  let T = 20, top = 20, open = [0, 0], tie = [0, 0], clock = 1, spin = 0; const raw = [s.tone('#dfe6c4'), s.tone('#f0962a')], done = [s.tone('#fdfcf6'), s.tone('#f3cf62')];
  s.anchor('white', () => root.visible && [X + 0.42, 2.12, 0.42]); s.anchor('yolk', () => root.visible && [X - 0.05, 1.66, 0.6]); s.anchor('protein', () => root.visible && [L[0] - 0.95, L[1] + 1.2, -0.4]); s.anchor('chain', () => { const c = C[7]; return root.visible && [c.x + 0.05, c.y + 0.05, c.home[2] + 0.2]; }); s.anchor('net', () => root.visible && tie[1] > 0.4 && links[7]); s.anchor('early', () => { const c = C[2]; return root.visible && [lerp(c.x, c.net[8][0], open[0]), lerp(c.y, c.net[8][1], open[0]), 0.4]; });
  return {
    root, again() { top = 20; T = 20; open = [0, 0]; tie = [0, 0]; },
    update(dt, t) {
      T += (p.temp - T) * Math.min(1, dt * 3); top = Math.max(top, T); spin += dt * (0.5 + T / 60); [62, 80].forEach((m, k) => { const g = step(top, m, k ? 1.6 : 1); open[k] += (g - open[k]) * Math.min(1, dt * 0.9); tie[k] += (clamp(open[k] * 1.6 - 0.6, 0, 1) - tie[k]) * Math.min(1, dt * 1.2); }); fire.flicker(t, p.temp > 22 && T < p.temp + 3 ? clamp((p.temp - 10) / 80, 0.45, 1) : 0); th.set(clamp((T - 10) / 95, 0, 1));
      const w = 0.28 * open[0] + 0.72 * open[1], y = yolk(top); albumen.material.color.lerpColors(raw[0], done[0], w); albumen.material.opacity = 0.78 + 0.22 * w; core.material.color.lerpColors(raw[1], done[1], y); core.material.roughness = 0.25 + 0.7 * y;
      const shake = 0.012 + (T / 100) * 0.03; C.forEach((c, k) => { const o = sm(clamp(open[c.early ? 0 : 1] * 1.15, 0, 1)), h = tie[c.early ? 0 : 1], free = 1 - h * 0.92; c.x = c.home[0] + Math.sin(spin * c.w + c.a) * 0.16; c.y = c.home[1] + Math.cos(spin * c.w * 0.8 + c.a) * 0.16; const r = spin * c.w * 0.7 + c.a, cs = Math.cos(r), sn = Math.sin(r); c.fold.forEach((f, i) => { const n = c.net[i], jx = Math.sin(t * 9 + i * 2 + k) * shake * free, jy = Math.cos(t * 8 + i * 1.7 + k * 3) * shake * free; beads.at(k * NB + i, lerp(c.x + f[0] * cs - f[1] * sn, n[0], o) + jx, lerp(c.y + f[0] * sn + f[1] * cs, n[1], o) + jy, lerp(c.home[2] + f[2], n[2], o), 1); }); }); beads.done();
      links.forEach((q, i) => { const k = clamp(tie[1] * links.length - i, 0, 1); if (k > 0) knots.at(i, ...q, k); else knots.hide(i); }); for (let i = links.length; i < 44; i++) knots.hide(i); knots.done();
      DR.forEach((d, i) => { const a = t * 0.8 + d[3], x = d[0] + Math.sin(a) * 0.1 * (1 - tie[1] * 0.7), z = d[1] + Math.cos(a * 0.9) * 0.1 * (1 - tie[1] * 0.7); drops.at(i * 3, x, z, d[2], 0.062).at(i * 3 + 1, x + 0.055, z + 0.045, d[2], 0.04).at(i * 3 + 2, x - 0.055, z + 0.045, d[2], 0.04); }); drops.done();
      const nb = Math.round(clamp((T - 60) / 40, 0, 1) * 26); for (let i = 0; i < 26; i++) { if (i >= nb) { bub.hide(i); continue; } const u = (t * 0.45 + i * 0.37) % 1, a = i * 2.4; bub.at(i, X + Math.cos(a) * 1.15, 0.95 + u * 1.3, -0.3 + Math.sin(a) * 0.5, 0.5 + u); } bub.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(T, 0)} °C`); s.read('b', top < 59 ? 'Stay folded' : top < 76 ? 'The first ones unfold' : 'Form a net'); s.read('c', w < 0.08 ? 'Clear and runny' : w < 0.4 ? 'Milky and very soft' : w < 0.85 ? 'White and tender' : 'White and firm'); s.read('d', y < 0.15 ? 'Runny' : y < 0.8 ? 'Thick, like honey' : 'Solid');
    },
    chart(ctx, w, h, c) { const D = Array.from({ length: 81 }, (_, i) => 20 + i), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 120, h: h - 38, xmin: 20, xmax: 100, ymin: 0, ymax: 1.05, c, xlabel: 'temperature of the egg, 20 to 100 °C', series: [{ data: D.map((q) => [q, white(q)]), color: c.ink, width: 2.5 }, { data: D.map((q) => [q, yolk(q)]), color: c.warn, width: 2.5 }, { data: [[T, 0], [T, 1.05]], color: c.muted, dash: [3, 4], width: 1 }] }); label(ctx, 'firm', 52, my(1) + 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'runny', 52, my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'yolk', mx(65) - 6, my(0.6), { color: c.warn, align: 'right' }); label(ctx, 'white', mx(81) + 8, my(0.5), { color: c.ink }); if (top > T + 2) { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(top), my(0.02), 4, 0, 7); ctx.fill(); label(ctx, 'hottest so far', mx(top) - 7, my(0.05), { color: c.accent, size: 11, align: 'right' }); } },
  };
}

// ---------- 3. the dough ----------

/** Rolling pin and a bowl of flour. */
function baking(s, root) {
  root.add(s.lathe([[0.001, -1.15], [0.05, -1.14], [0.075, -1.0], [0.05, -0.8], [0.05, -0.72], [0.15, -0.7], [0.165, -0.66], [0.165, 0.66], [0.15, 0.7], [0.05, 0.72], [0.05, 0.8], [0.075, 1.0], [0.05, 1.14], [0.001, 1.15]], 'wood', { at: [-2.1, 0.17, 1.72], rot: [0, 0.08, Math.PI / 2], side: undefined, tex: 'wood' }));
  root.add(s.lathe([[0.001, 0.03], [0.26, 0.03], [0.28, 0], [0.32, 0.02], [0.52, 0.22], [0.6, 0.45], [0.58, 0.47], [0.49, 0.25], [0.3, 0.07], [0.001, 0.06]], '#dfe6e4', { at: [0.05, 0, 1.35], rough: 0.25 }), s.lathe([[0.53, 0.34], [0.4, 0.38], [0.2, 0.45], [0.001, 0.5]], 'white', { at: [0.05, 0, 1.35], tex: 'snow', texSize: 0.7 }));
}

function bread(s) {
  const { p, THREE } = s, one = new THREE.Quaternion(), root = s.add(s.group()), rand = s.rng(40), X = -1.75, L = [2.35, 2.1, 0], R = 1.75, W = 1.28;
  root.add(s.box(2 * W + 0.12, 0.05, 1.66, 'zinc', { at: [X, 0.295, -0.01] }), s.box(0.045, 1.22, 1.66, 'zinc', { at: [X - W - 0.035, 0.88, -0.01] }), s.box(0.045, 1.22, 1.66, 'zinc', { at: [X + W + 0.035, 0.88, -0.01] }), s.box(2 * W + 0.12, 1.22, 0.04, 'zinc', { at: [X, 0.88, -0.82] }), s.tube([[X - W - 0.05, 1.49, 0.83], [X - W - 0.05, 1.49, -0.8], [X - W + 0.05, 1.49, -0.86], [X + W - 0.05, 1.49, -0.86], [X + W + 0.05, 1.49, -0.8], [X + W + 0.05, 1.49, 0.83]], 0.042, 'zinc', { seg: 120, tension: 0.05 }), s.box(3.5, 0.2, 2.3, 'wood', { r: 0.04, at: [X, 0.13, 0] })); kitchen(s, root); baking(s, root); const glow = s.glow('orange', 6.5, { opacity: 0 }); glow.position.set(X, 1.4, -1.2); root.add(glow);
  const size = (h, T = p.warm, y = p.yeast) => (y ? 1 + 1.35 * (1 - Math.exp(-((0.42 * rise(T) * h) ** 1.35))) : 1), H0 = 0.62;
  const loaf = s.mesh(new THREE.BufferGeometry(), 'sand', { rough: 0.9, tex: 'sand', texSize: 0.8 }); loaf.material = loaf.material.clone(); loaf.position.set(X, 0.34, 0); root.add(loaf); let built = 0; const build = (v) => { const y = H0 * v, dome = clamp((v - 0.9) * 0.24, 0.02, 0.45), n = 26, o = [[-W, 0], [W, 0]]; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, x = Math.cos(a) * W; o.push([x * (1 + clamp(y + dome - 1.25, 0, 0.3) * 0.22 * Math.sin(a * 0.98)), y - dome * 0.55 + dome * Math.sin(a) ** 0.6]); } loaf.geometry.dispose(); const g = new THREE.ExtrudeGeometry(new THREE.Shape(o.map((q) => new THREE.Vector2(...q))), { depth: 1.5, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -0.78); loaf.geometry = g; built = v; return y; };
  const holes = s.many('ball', 150, 'wood', { r: 1, seg: 2, rough: 0.95, cast: false, tex: false }), HO = []; for (let k = 0; HO.length < 150 && k < 4000; k++) { const q = [rand.range(-0.94, 0.94), rand.range(0.06, 0.93), rand.range(0.45, 1.3)]; if (HO.every((o) => Math.hypot((o[0] - q[0]) * 1.3, o[1] - q[1]) > 0.042 * (o[2] + q[2]))) HO.push(q); } root.add(holes.mesh); const inner = s.tone('#c9a56b'), baked = s.tone('#d9b98a'); const top = s.mesh(new THREE.BufferGeometry(), 'brown', { rough: 0.8, side: 'double', cast: false, tex: 'sand', texSize: 0.6 }); top.material = top.material.clone(); top.position.copy(loaf.position); root.add(top);
  const lid = (v) => { const y = H0 * v, dome = clamp((v - 0.9) * 0.24, 0.02, 0.45), n = 40, q = [], ix = []; for (let i = 0; i <= n; i++) { const a = 0.02 + (i / n) * (Math.PI - 0.04), x = Math.cos(a) * W * (1 + clamp(y + dome - 1.25, 0, 0.3) * 0.22 * Math.sin(a * 0.98)), h = y - dome * 0.55 + dome * Math.sin(a) ** 0.6; for (const [d, z] of [[0.012, -0.79], [0.012, 0.725], [-0.05, 0.727]]) q.push(x * (d < 0 ? 0.985 : 1.004), h + d, z); } for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const b = i * 3 + j; ix.push(b, b + 1, b + 3, b + 1, b + 4, b + 3); } top.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals(); top.geometry = g; }; build(1); lid(1); // a shape before the first picture
  // Enlarged: yeast cells around a bubble in a net of gluten.
  lens(s, root, L, R, [X + 0.75, 1.1, 0.9], 'sand'); const B = [L[0] + 0.42, L[1] + 0.25, -0.1], bubble = s.ball(1, 'foam', { opacity: 0.42, rough: 0.2, seg: 40, cast: false }); bubble.position.set(...B); bubble.renderOrder = 3; root.add(bubble); const net = s.group(); net.position.set(...B); root.add(net); for (let i = 0; i < 9; i++) net.add(s.ring(1, 0.035, '#bd8a4c', { rot: [rand() * 3, rand() * 3, rand() * 3], rough: 0.45 })); { const r = s.rng(8); for (let i = 0; i < 9; i++) net.add(s.ring(1, 0.017, '#cf9f63', { rot: [r() * 3, r() * 3, r() * 3], rough: 0.45, cast: false })); }
  const yeast = [[-1.12, 0.62, 0.32], [-1.02, -0.5, 0.36], [0.1, -1.18, 0.33]].map(([x, y, r], k) => { const a = s.blob(r, 'yellow', { bump: 0.06, seed: k + 2, seg: 14, squash: [1.15, 0.95, 0.9] }), b = s.blob(r * 0.5, 'yellow', { bump: 0.05, seed: k + 7, seg: 10 }); b.position.set(r * 1.2, r * 0.5, 0); const g = s.group(a, b, s.ball(r * 0.36, '#fbf3d2', { at: [-r * 0.32, r * 0.1, r * 0.2], seg: 20, cast: false, rough: 0.2 }), s.ball(r * 0.24, '#8d5a86', { at: [r * 0.42, -r * 0.05, r * 0.25], seg: 18, cast: false }), s.ring(r * 0.2, r * 0.035, '#b99a4e', { at: [-r * 0.75, -r * 0.45, r * 0.5], rot: [0.5, -0.7, 0], seg: 20, cast: false })); g.position.set(L[0] + x, L[1] + y, 0); g.rotation.z = k * 1.7; for (const m of [a, b]) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.74; m.renderOrder = 2; } g.at = [L[0] + x, L[1] + y]; root.add(g); return g; }), live = s.tone('#e3cf8f'), dead = s.tone('stone');
  const NM = 7, atoms = s.many('ball', NM * 24, 'white', { r: 1, seg: 1, rough: 0.5 }), MO = Array.from({ length: NM }, (_, i) => ({ u: i / NM, y: i % 3, a: rand() * 6, o: rand.range(-0.5, 0.5) })); root.add(atoms.mesh); const TN = Object.fromEntries(['C', 'H', 'O'].map((e) => [e, s.tone(ATOM[e][0])])); let gasAt = null, sweet = null, clock = 1, v = 1, bakeT = -1, spin = 0;
  const steam = vapour(s, root, 16, 0.14); const heat = () => (bakeT < 0 ? 0 : clamp(bakeT / 7, 0, 1));
  s.anchor('dough', () => root.visible && [X - 0.6, 0.34 + H0 * v * 0.6, 0.75]); s.anchor('hole', () => { const q = HO[9]; return root.visible && [X + q[0] * W, 0.34 + q[1] * H0 * v * 0.93, 0.8]; }); s.anchor('cell', () => root.visible && [yeast[0].at[0] - 0.1, yeast[0].at[1] + 0.05, 0.35]); s.anchor('gluten', () => root.visible && [B[0] + bubble.scale.x * 0.72, B[1] + bubble.scale.x * 0.72, 0.1]); s.anchor('gas', () => root.visible && gasAt); s.anchor('sugar', () => root.visible && sweet); s.anchor('crust', () => root.visible && [X + 0.35, 0.36 + H0 * v + 0.12, 0.4]);
  return {
    root, raw() { bakeT = -1; }, again() { bakeT = -1; }, bake() { bakeT = 0; },
    update(dt, t) {
      if (bakeT >= 0) bakeT += dt; const q = heat(), T = lerp(p.warm, 96, q), puff = p.yeast ? 1 + 0.2 * sm(clamp((q - 0.1) / 0.45, 0, 1)) : 1 + 0.03 * q; v += (size(p.hours) * puff - v) * Math.min(1, dt * 4); if (Math.abs(v - built) > 0.004) { build(v); lid(v); } const crust = sm(clamp((bakeT - 4.5) / 4.5, 0, 1)); top.visible = crust > 0.01; top.material.color.lerpColors(inner, s.tone('#9c5a26'), crust); loaf.material.color.lerpColors(s.tone('#e9d5a8'), s.tone('#f0e0bc'), q); glow.material.opacity = bakeT >= 0 ? 0.55 * clamp(bakeT, 0, 1) : 0;
      const g = Math.cbrt(clamp((v - 1) / 1.35, 0, 1.6)); HO.forEach((o, i) => { const r = 0.012 + 0.058 * o[2] * g; holes.tint(i, q > 0.6 ? baked : inner).turn(i, X + o[0] * W * 0.97, 0.34 + o[1] * H0 * v * (0.86 + 0.08 * Math.sqrt(1 - o[0] * o[0])), 0.722, [r, r * 0.88, 0.012 + r * 0.12], one); }); for (let i = HO.length; i < 150; i++) holes.hide(i); holes.done();
      const alive = p.yeast && T < 55, pace = alive ? rise(T) / 1.3 : 0; const br = 0.3 + 0.62 * clamp((v - 1) / 1.6, 0, 1.05); bubble.scale.setScalar(br); net.scale.setScalar(br * 1.02); yeast.forEach((y, k) => { y.visible = p.yeast; y.scale.setScalar(1 + 0.03 * Math.sin(t * 2 + k * 2) * (alive ? 1 : 0)); y.children.slice(0, 2).forEach((m) => m.material.color.copy(alive ? live : dead)); }); spin += dt;
      gasAt = sweet = null; MO.forEach((m, i) => { m.u += dt * 0.13 * pace; if (m.u > 1) { m.u -= 1; m.y = rand.int(0, 2); } if (!p.yeast || pace < 0.004) { for (let j = 0; j < 24; j++) atoms.hide(i * 24 + j); return; } const Y = yeast[m.y].at, u = m.u, put = (list, n0, x, y, k, a) => { const cs = Math.cos(a), sn = Math.sin(a), K = 0.072; list.forEach((e, j) => atoms.tint(i * 24 + n0 + j, TN[e[0]]).at(i * 24 + n0 + j, x + (e[1] * cs - e[2] * sn) * K, y + (e[1] * sn + e[2] * cs) * K, 0.42 + e[3] * K, ATOM[e[0]][1] * 0.175 * k)); };
        if (u < 0.45) { const w = sm(u / 0.45), S = [[-1.25, 0.05], [-0.95, -1.0], [-0.6, -1.1]][m.y].map((q, j) => L[j] + q), k = clamp(u * 10, 0, 1) * clamp((0.45 - u) * 9, 0, 1), x = lerp(S[0], Y[0], w), y = lerp(S[1], Y[1], w); put(SUGAR, 0, x, y, k, spin * 0.4 + m.a); if (u > 0.1 && u < 0.35) sweet = [x, y, 0.6]; } else { const w = sm((u - 0.45) / 0.55), k = clamp((u - 0.45) * 12, 0, 1), f = clamp((1 - u) * 9, 0, 1); for (const j of [0, 1]) { const G = [B[0] + (j - 0.5) * br * 0.8, B[1] + m.o * br * 0.9], x = lerp(Y[0], G[0], w), y = lerp(Y[1], G[1], w); put(GAS, j * 3, x, y, k * f, spin + m.a + j); if (u > 0.6 && u < 0.92) gasAt = [x, y, 0.55]; put(ALCOHOL, 6 + j * 9, lerp(Y[0], Y[0] - 0.2 + j * 0.6, w), lerp(Y[1], Y[1] + (m.y ? 0.55 : -0.6) + j * 0.15, w), k * f, spin * 0.6 + m.a + j * 2); } } }); atoms.done();
      const st = clamp((bakeT - 2.5) / 2, 0, 1); for (let i = 0; i < 16; i++) { const u = (t * 0.28 + i / 16) % 1; steam.at(i, X + Math.sin(i * 2.4) * 0.95, 0.4 + H0 * v + u * 1.5, Math.cos(i * 2.4) * 0.4, st * Math.sin(u * 3.14) * (0.5 + u)); } steam.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(T, 0)} °C`); s.read('b', !p.yeast ? 'None, so no gas' : !alive ? 'Is dead, but the gas swells in the heat' : pace < 0.12 ? 'Is nearly asleep' : 'Turns sugar into gas and alcohol'); s.read('c', `${fmt(v, 1)} times its first size`); s.read('d', q > 0.95 ? (p.yeast ? 'Baked: the holes stay' : 'Baked: flat and dense') : bakeT >= 0 ? 'In the oven' : v > 2 ? 'Ready for the oven' : 'Still rising');
    },
    chart(ctx, w, h, c) { const D = Array.from({ length: 41 }, (_, i) => i / 10), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 170, h: h - 38, xmax: 4, ymin: 0.9, ymax: 3, grid: 2, c, xlabel: 'hours, 0 to 4', series: [{ data: D.map((q) => [q, size(q, 5, true)]), color: c.cold, width: 1.5, dash: [4, 4] }, { data: D.map((q) => [q, size(q)]), color: c.accent, width: 2.5 }] }); label(ctx, 'in the fridge', mx(4) + 6, my(size(4, 5, true)) + 4, { color: c.cold, size: 11 }); label(ctx, 'this dough', mx(4) + 6, my(size(4)) + (size(4) < size(4, 5, true) ? 16 : size(4) < 1.35 ? -9 : 4), { color: c.accent, size: 11 }); for (const q of [1, 2, 3]) label(ctx, q === 1 ? 'as at first' : `${q} times`, 52, my(q) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.hours), my(Math.min(3, v)), 5, 0, 7); ctx.fill(); },
  };
}
