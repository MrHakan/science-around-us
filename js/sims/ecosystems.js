// Who eats whom: a piece of savanna with its grazers and lions counted out; the energy of a year as cubes, passed on
// from grass to grazer to lion; rabbits and foxes chasing each other through the years; and a kelp forest with sea otters.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { fish, sun, water } from '../sim/props.js';

const sm = (u) => u * u * (3 - 2 * u), TAU = 6.2832;
// Rough numbers for good lion country (Serengeti): 50 large grazers and a tenth of a lion on each square kilometre at 800 mm of rain.
const grazers = (rain) => 50 * (rain / 800) ** 1.5, lions = (rain) => 0.1 * (grazers(rain) / 50) ** 0.75; // three quarters: predators do not keep pace with their prey

export default {
  id: 'ecosystems',
  label: 'A piece of savanna with hundreds of wildebeest and zebras and a single lion among them',
  shadow: 8,
  views: {
    home: { from: [0, 5.2, 8.2], at: [0, 0.35, 0.1] },
    lion: { from: [1.5, 1.05, 3.1], at: [0.62, 0.2, 1.0] },
    energy: { from: [0.35, 3.6, 10.6], at: [0.25, 1.55, 0] },
    grass: { from: [-2.3, 3.2, 8.2], at: [-2.7, 2.2, 0] },
    eat: { from: [-0.3, 2.6, 7.2], at: [-0.55, 1.35, 0] },
    top: { from: [3.1, 2.2, 6.2], at: [2.85, 1.0, 0] },
    waves: { from: [0, 5.4, 8.6], at: [0, 0.25, 0.1] },
    kelp: { from: [0.4, 3.6, 10.4], at: [0, 2.05, 0] },
    floor: { from: [0.6, 2.0, 5.4], at: [0.3, 1.0, 0] },
    surface: { from: [-0.5, 4.9, 5.0], at: [-0.75, 3.55, 0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'plain', options: [{ value: 'plain', label: 'Savanna', view: 'home' }, { value: 'energy', label: 'Energy', view: 'energy' }, { value: 'waves', label: 'Rabbits and foxes', view: 'waves' }, { value: 'kelp', label: 'Kelp forest', view: 'kelp' }] },
    land: { label: 'Size of the land', min: 1, max: 20, step: 1, value: 10, unit: 'km²', when: (p) => p.mode === 'plain' },
    rain: { label: 'Rain in a year', min: 400, max: 1000, step: 50, value: 800, unit: 'mm', when: (p) => p.mode === 'plain' },
    share: { label: 'Energy passed on', min: 5, max: 20, step: 1, value: 10, unit: '%', hint: 'The share that ends up in the body of the next animal. About 10 % is typical.', when: (p) => p.mode === 'energy' },
    births: { label: 'Rabbit births', min: 50, max: 130, step: 5, value: 100, unit: '%', when: (p) => p.mode === 'waves' },
    skill: { label: 'Hunting skill of the foxes', min: 80, max: 180, step: 5, value: 100, unit: '%', when: (p) => p.mode === 'waves' },
    otters: { label: 'Sea otters', value: true, when: (p) => p.mode === 'kelp' },
  },
  actions: { again: { label: 'Start again', primary: true } },
  readouts: { a: 'Eaten', b: 'Eaters', c: 'Hunters', d: 'Also' },
  chart: { height: 128, label: 'Lions against grazers, energy at each step, animals over the years, or kelp and urchins over the years' },
  notes: {
    herd: { title: 'Wildebeest and zebras', text: 'One figure is one animal. They are drawn far too large, or you could not see them.' },
    stack: { title: 'Energy as cubes', text: 'Yellow cubes are the energy that grass stores in a year. Red ones are lost as heat or dung.' },
    meadow: { title: 'Two numbers in balance', text: 'Each figure is one animal. The model knows only births, hunting and hunger.' },
    forest: { title: 'A kelp forest', text: 'Giant seaweed on the west coast of North America. It can grow up to half a metre in a day.' },
    bed: { title: 'Sea urchins', text: 'Spiny balls that graze on the sea floor. They love kelp.' },
  },
  anchors: ['oneLion', 'sunlight', 'chew', 'lost', 'gnuStack', 'lionStack', 'single', 'otter', 'urchin', 'stalk', 'bare', 'gnaw'],

  build(s) {
    const { p } = s;
    s.ground(-0.01);
    const make = { plain, energy, waves, kelp }, scenes = Object.fromEntries(Object.entries(make).map(([k, f]) => [k, f(s)]));
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { again() { scenes[p.mode].again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- animals ----------

/** Animal as one coloured geometry, looking along +x, feet on y = 0, about 1 long: usable for a single model and for herds. */
function beast(s, kind, fine = false) {
  const { THREE } = s, parts = [], Y = new THREE.Vector3(0, 1, 0), tone = (c) => s.tone(c), seg = fine ? 22 : 7;
  const put = (g, c) => { const q = g.attributes.position, col = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) tone(typeof c === 'function' ? c(q.getX(i), q.getY(i), q.getZ(i)) : c).toArray(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g); };
  const ell = (x, y, z, a, b, d, c, rot = 0) => { const g = new THREE.SphereGeometry(1, seg, fine ? 26 : kind === 'zebra' ? 11 : 6); g.rotateZ(Math.PI / 2); g.scale(a, b, d); g.rotateZ(rot); g.translate(x, y, z); put(g, c); };
  const rod = (a, b, r1, r2, c) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r2, r1, D.length(), fine ? 14 : 4); g.translate(0, D.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, D.clone().normalize())); g.translate(...a); put(g, c); };
  const legs = (xs, z, y, r, c, foot = c) => { for (const x of xs) for (const k of [-1, 1]) { rod([x, y, z * k], [x + 0.015, y * 0.45, z * k], r * 1.5, r, c); rod([x + 0.015, y * 0.47, z * k], [x, 0, z * k], r, r * 0.8, foot); } };
  if (kind === 'gnu') { const B = '#6b625c', D = '#2d2927'; ell(-0.02, 0.62, 0, 0.42, 0.17, 0.14, B); ell(0.24, 0.68, 0, 0.2, 0.2, 0.145, '#5a524d'); legs([-0.3, 0.27], 0.075, 0.55, 0.026, B, D); rod([0.36, 0.74, 0], [0.6, 0.4, 0], 0.12, 0.075, D); ell(0.66, 0.25, 0, 0.07, 0.19, 0.06, D, 0.3); for (const k of [-1, 1]) { rod([0.6, 0.42, 0.05 * k], [0.62, 0.42, 0.18 * k], 0.022, 0.018, '#3b332c'); rod([0.62, 0.42, 0.18 * k], [0.6, 0.54, 0.16 * k], 0.018, 0.004, '#3b332c'); } rod([-0.42, 0.66, 0], [-0.5, 0.2, 0], 0.018, 0.035, D); }
  if (kind === 'zebra') { const stripe = (f, o = 0) => (x, y) => (Math.sin(x * f + y * o) > 0 ? '#2b2a2a' : '#f3efe6'); ell(0, 0.62, 0, 0.43, 0.18, 0.15, stripe(48)); ell(-0.26, 0.64, 0, 0.18, 0.18, 0.145, stripe(40, 24)); legs([-0.3, 0.29], 0.075, 0.55, 0.027, stripe(0, 60), '#d9d4c9'); rod([0.33, 0.7, 0], [0.6, 0.42, 0], 0.11, 0.07, stripe(40, -30)); ell(0.68, 0.3, 0, 0.07, 0.17, 0.055, (x, y) => (y < 0.2 ? '#2b2a2a' : stripe(0, 70)(x, y)), 0.35); rod([0.3, 0.82, 0], [0.6, 0.5, 0], 0.035, 0.03, '#2b2a2a'); for (const k of [-1, 1]) rod([0.58, 0.48, 0.03 * k], [0.55, 0.58, 0.06 * k], 0.02, 0.005, '#d9d4c9'); rod([-0.42, 0.68, 0], [-0.49, 0.28, 0], 0.014, 0.028, '#2b2a2a'); }
  if (kind === 'lion') { const G = '#d1913d', M = '#66371c'; ell(-0.04, 0.5, 0, 0.44, 0.16, 0.13, G); ell(0.22, 0.52, 0, 0.2, 0.19, 0.145, G); ell(-0.32, 0.49, 0, 0.16, 0.17, 0.135, G); legs([-0.34, 0.27], 0.085, 0.44, 0.036, G); for (const x of [-0.31, 0.3]) for (const k of [-1, 1]) ell(x, 0.025, 0.085 * k, 0.065, 0.03, 0.045, G); ell(0.38, 0.66, 0, 0.17, 0.25, 0.21, M, -0.2); ell(0.44, 0.7, 0, 0.13, 0.21, 0.185, '#8a5529', -0.15); ell(0.57, 0.73, 0, 0.115, 0.115, 0.095, G); ell(0.67, 0.69, 0, 0.075, 0.055, 0.058, '#e6c795'); ell(0.735, 0.715, 0, 0.02, 0.018, 0.026, '#3a2620'); for (const k of [-1, 1]) { ell(0.52, 0.86, 0.095 * k, 0.03, 0.045, 0.035, G); ell(0.66, 0.765, 0.05 * k, 0.014, 0.016, 0.014, '#2a1a12'); } rod([-0.46, 0.52, 0], [-0.7, 0.3, 0.03], 0.024, 0.016, G); rod([-0.7, 0.3, 0.03], [-0.82, 0.36, 0.04], 0.016, 0.014, G); ell(-0.85, 0.38, 0.04, 0.06, 0.04, 0.035, M, -0.4); }
  if (kind === 'rabbit') { const G = '#a98f72'; ell(-0.06, 0.3, 0, 0.32, 0.23, 0.19, G, 0.12); ell(-0.2, 0.27, 0, 0.21, 0.24, 0.21, G); ell(0.28, 0.46, 0, 0.17, 0.14, 0.125, G); ell(0.4, 0.42, 0, 0.06, 0.05, 0.06, '#d9c9b2'); ell(-0.42, 0.3, 0, 0.09, 0.09, 0.09, '#f7f3ea'); for (const k of [-1, 1]) { ell(0.2, 0.72, 0.06 * k, 0.05, 0.2, 0.035, '#957a5e', 0.18); ell(0.34, 0.5, 0.1 * k, 0.022, 0.026, 0.02, '#241c18'); ell(-0.16, 0.05, 0.13 * k, 0.17, 0.05, 0.05, G); rod([0.16, 0.24, 0.08 * k], [0.2, 0, 0.08 * k], 0.045, 0.035, G); } }
  if (kind === 'fox') { const O = '#cf6a2c', K = '#33231c'; ell(-0.04, 0.42, 0, 0.36, 0.13, 0.11, O); ell(0.2, 0.43, 0, 0.15, 0.15, 0.115, O); ell(0.29, 0.38, 0, 0.08, 0.11, 0.085, '#f2e8d8'); legs([-0.27, 0.24], 0.065, 0.36, 0.022, O, K); ell(0.4, 0.58, 0, 0.12, 0.1, 0.1, O); rod([0.46, 0.56, 0], [0.64, 0.51, 0], 0.062, 0.018, '#e9a270'); ell(0.645, 0.512, 0, 0.022, 0.02, 0.02, K); for (const k of [-1, 1]) { rod([0.36, 0.64, 0.06 * k], [0.34, 0.79, 0.08 * k], 0.045, 0.004, K); ell(0.48, 0.61, 0.062 * k, 0.015, 0.016, 0.013, '#1c1310'); } ell(-0.52, 0.35, 0, 0.22, 0.085, 0.085, O, 0.35); ell(-0.7, 0.28, 0, 0.09, 0.055, 0.055, '#f2e8d8', 0.35); }
  if (kind === 'otter') { const B = '#6a4a35', H = '#c2a283'; ell(-0.05, 0, 0, 0.44, 0.13, 0.14, B); ell(0.32, 0.03, 0, 0.17, 0.115, 0.12, '#86634a'); ell(0.5, 0.07, 0, 0.115, 0.1, 0.1, H); ell(0.6, 0.055, 0, 0.05, 0.045, 0.06, '#e5d2ba'); ell(0.645, 0.07, 0, 0.02, 0.018, 0.026, '#241a16'); for (const k of [-1, 1]) { ell(0.57, 0.12, 0.05 * k, 0.014, 0.015, 0.013, '#1c1310'); ell(0.45, 0.13, 0.085 * k, 0.02, 0.025, 0.02, B); ell(-0.48, 0, 0.1 * k, 0.12, 0.022, 0.05, '#4c3324'); ell(0.26, 0.13, 0.085 * k, 0.09, 0.03, 0.03, '#4c3324'); } ell(-0.62, 0, 0, 0.18, 0.028, 0.05, B); }
  if (kind === 'urchin') { const V = '#5b3470'; ell(0, 0, 0, 0.5, 0.42, 0.5, V); const n = fine ? 90 : 44; for (let i = 0; i < n; i++) { const y = 1 - ((i + 0.5) / n) * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, d = [Math.cos(a) * r, y, Math.sin(a) * r]; rod(d.map((v, k) => v * (k === 1 ? 0.36 : 0.44)), d.map((v) => v), 0.035, 0.006, i % 3 ? '#7a4a94' : '#9468ad'); } }
  let nv = 0, ni = 0; for (const g of parts) { nv += g.attributes.position.count; ni += g.index.count; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, i = 0; for (const g of parts) { P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); C.set(g.attributes.color.array, v * 3); for (const k of g.index.array) I[i++] = k + v; v += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}
const dyed = (mesh) => { mesh.material = mesh.material.clone(); mesh.material.color.set('#ffffff'); mesh.material.vertexColors = true; return mesh; };
const herd = (s, root, kind, n, opts = {}) => { const m = s.many(beast(s, kind), n, 'white', { rough: 0.85, ...opts }); dyed(m.mesh); root.add(m.mesh); return m; };
const single = (s, kind, size) => { const m = dyed(s.mesh(beast(s, kind, true), 'white', { rough: 0.8 })); m.scale.setScalar(size); return m; };

// ---------- 1. the savanna ----------

function plain(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), NG = 1060, NZ = 350, gnus = herd(s, root, 'gnu', NG, { cast: !s.low }), zebras = herd(s, root, 'zebra', NZ, { cast: !s.low }), UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const turf = s.box(1, 0.16, 1, 'grass', { at: [0, -0.08, 0], cast: false }); turf.material = turf.material.clone(); const soil = s.box(1, 0.16, 1, 'soil', { at: [0, -0.24, 0], cast: false }); root.add(turf, soil); root.position.y = 0.32; const dry = s.tone('#d8bd74'), lush = s.tone('#8fae55');
  const blades = s.many(new THREE.ConeGeometry(0.016, 0.12, 3), 900, 'grass', { cast: false }), BL = Array.from({ length: 900 }, () => [rand() - 0.5, rand() - 0.5, rand.range(0.6, 1.3)]); root.add(blades.mesh);
  const trees = [[-0.4, -0.36, 1], [0.36, -0.42, 0.8], [-0.44, 0.22, 0.7], [0.43, 0.08, 0.9], [-0.06, -0.45, 0.75], [-0.2, 0.46, 0.6]].map(([x, z, k], i) => { const g = s.group(s.cyl(0.03, 0.42, 'darkwood', { top: 0.02, at: [0, 0.2, 0] }), s.blob(0.34, 'leaf', { bump: 0.14, seed: i + 1, squash: [1.15, 0.26, 1.05], at: [0, 0.47, 0] }), s.blob(0.2, 'leaf', { bump: 0.14, seed: i + 9, squash: [1.1, 0.3, 1], at: [0.2, 0.36, 0.1] })); g.scale.setScalar(k * 1.25); g.at = [x, z]; root.add(g); return g; });
  const SEAT = Array.from({ length: NG + NZ }, (_, i) => { const u = ((i * 0.7549) % 1) - 0.5, v = ((i * 0.5698) % 1) - 0.5; return { x: (u + 0.03 * Math.sin(v * 21 + 1)) * 0.93, z: (v + 0.03 * Math.sin(u * 17)) * 0.93, a: Math.sin(u * 5 + v * 4) * 0.9 + rand.gauss() * 0.5, w: rand() * 6, k: rand.range(0.85, 1.1) }; });
  const HOME = [[0.121, 0.2], [-0.27, -0.12], [0.3, -0.3]], cats = HOME.map(() => { const m = single(s, 'lion', 0.46), r = s.ring(0.37, 0.02, 'red', { rot: [Math.PI / 2, 0, 0], cast: false }), g = s.group(m, r); root.add(g); return g; }); let side = 4.8, A = 10, W = 800, clock = 1, nl = 1; const edge = s.label('3.2 km', () => root.visible && [0, 0.06, side / 2 + 0.12], { side: 'bottom', plain: true });
  s.anchor('herd', () => root.visible && [-side * 0.17, 0.5, side * 0.2]); s.anchor('oneLion', () => root.visible && nl > 0 && [cats[0].position.x + 0.08, 0.62, cats[0].position.z]);
  return {
    root, again() { s.set('land', 10); s.set('rain', 800); },
    update(dt, t) {
      A += (p.land - A) * Math.min(1, dt * 4); W += (p.rain - W) * Math.min(1, dt * 4); side = 1.46 * Math.sqrt(A); turf.scale.set(side, 1, side); soil.scale.set(side, 1, side); const wet = clamp((W - 400) / 600, 0, 1); turf.material.color.lerpColors(dry, lush, wet); const n = Math.min(NG + NZ, Math.round(grazers(W) * A)), nf = lions(W) * A; nl = Math.min(3, Math.floor(nf + 0.05));
      BL.forEach(([x, z, k], i) => { if (i > 900 * A / 20) blades.hide(i); else blades.at(i, x * side * 0.98, 0.05 * k * (0.5 + wet), z * side * 0.98, k * (0.5 + wet)).tint(i, turf.material.color); }); blades.done(); trees.forEach((g, i) => { g.visible = i < 2 + A / 3; g.position.set(g.at[0] * side, 0, g.at[1] * side); });
      cats.forEach((c, i) => { const on = i < nl; c.visible = on; const a = t * 0.12 + i * 2; c.position.set(HOME[i][0] * side + Math.cos(a) * 0.12, 0, HOME[i][1] * side + Math.sin(a) * 0.12); c.children[0].rotation.y = 0.35 + Math.sin(t * 0.25 + i) * 0.35; });
      let g = 0, z = 0; for (let i = 0; i < n; i++) { const o = SEAT[i]; let x = o.x * side + Math.sin(t * 0.17 + o.w) * 0.05, y = o.z * side + Math.cos(t * 0.13 + o.w) * 0.05; for (let k = 0; k < nl; k++) { const c = cats[k].position, dx = x - c.x, dz = y - c.z, d = Math.hypot(dx, dz) || 1; if (d < 0.75) { const m = 0.52 + d * 0.307; x = c.x + (dx / d) * m; y = c.z + (dz / d) * m; } } x = clamp(x, -side / 2 + 0.05, side / 2 - 0.05); y = clamp(y, -side / 2 + 0.05, side / 2 - 0.05); q.setFromAxisAngle(UP, o.a + Math.sin(t * 0.2 + o.w) * 0.25); if (i % 4 === 3) { if (z < NZ) zebras.turn(z++, x, 0, y, 0.2 * o.k, q); } else if (g < NG) gnus.turn(g++, x, 0, y, 0.2 * o.k, q); } gnus.show(g).done(); zebras.show(z).done();
      if ((clock += dt) < 0.12) return; clock = 0; edge.set(`${fmt(Math.sqrt(A), 1)} km`); s.read('a', `Grass for ${fmt(grazers(W), 0)} large grazers on each km²`); s.read('b', `${fmt(Math.round(grazers(W) * A / 10) * 10, 0)} wildebeest and zebras`); s.read('c', nf < 0.95 ? `Too little food for one lion` : `${nl} lion${nl > 1 ? 's' : ''}`); s.read('d', `${fmt(Math.round(grazers(W) / lions(W) / 10) * 10, 0)} grazers for every lion`);
    },
    chart(ctx, w, h, c) { const { mx, my } = plot(ctx, { x: 40, y: 14, w: w - 190, h: h - 40, xmax: 100, ymin: 0, ymax: 20, grid: 2, c, xlabel: 'grazers on each km², 0 to 100', series: [{ data: [[0, 0], [100, 20]], color: c.muted, dash: [4, 4], width: 1.3 }, { data: Array.from({ length: 51 }, (_, i) => [i * 2, 10 * ((i * 2) / 50) ** 0.75]), color: c.accent, width: 2.5 }] }); label(ctx, 'if lions kept pace', mx(100) + 6, my(20) + 6, { color: c.muted, size: 11 }); label(ctx, 'lions on 100 km²', mx(100) + 6, my(16.8) + 12, { color: c.accent, size: 11 }); for (const v of [0, 10, 20]) label(ctx, String(v), 34, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(grazers(W)), my(lions(W) * 100), 5, 0, 7); ctx.fill(); },
  };
}

// ---------- 2. energy as cubes ----------

function energy(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(11), K = 0.166, B = 0.14, X = [-2.95, 0.05, 2.7, 4.55], cube = () => new THREE.BoxGeometry(B, B, B);
  for (const [x, r] of [[-2.95, 1.55], [-0.35, 1.0], [2.45, 0.95], [4.55, 0.42]]) root.add(s.cyl(r, 0.08, 'grass', { at: [x, 0.04, 0], cast: false })); const star = sun(s, { r: 0.42 }); star.position.set(-4.0, 4.05, -0.8); root.add(star);
  const tufts = s.many(new THREE.ConeGeometry(0.03, 0.42, 4), 160, 'leaf', { cast: false }); for (let i = 0; i < 160; i++) { const a = rand() * TAU, r = 1.12 + rand() * 0.4; tufts.at(i, X[0] + Math.cos(a) * r, 0.24, Math.sin(a) * r, rand.range(0.6, 1.2)); } tufts.done(); root.add(tufts.mesh);
  const gnu = single(s, 'gnu', 1.25); gnu.rotation.y = Math.PI; gnu.position.set(-0.35, 0.08, 0.35); const cat = single(s, 'lion', 1.15); cat.position.set(2.35, 0.08, 0.35); cat.rotation.y = Math.PI - 0.25; root.add(gnu, cat);
  const block = (n) => { const m = s.many(cube(), n, 'yellow', { rough: 0.5 }); root.add(m.mesh); return m; }, first = block(1000), second = block(200), third = block(40), last = block(1); for (let i = 0; i < 1000; i++) first.at(i, X[0] + ((i % 10) - 4.5) * K, 0.16 + Math.floor(i / 100) * K, (Math.floor(i / 10) % 10 - 4.5) * K); first.done();
  const seat2 = (i) => [X[1] - 0.45 + ((i % 5) - 2) * K, 1.35 + Math.floor(i / 25) * K, -0.55 + (Math.floor(i / 5) % 5 - 2) * K], seat3 = (i) => [X[2] - 0.3 + ((i % 5) - 2) * K, 1.35 + Math.floor(i / 10) * K, -0.45 + (Math.floor(i / 5) % 2 - 0.5) * K]; root.add(s.box(1.0, 0.05, 1.0, 'wood', { at: [X[1] - 0.45, 1.24, -0.55] }), s.box(1.0, 0.05, 0.5, 'wood', { at: [X[2] - 0.3, 1.24, -0.45] }), ...[-0.45, 0.45].flatMap((d) => [s.cyl(0.025, 1.2, 'wood', { at: [X[1] - 0.45 + d, 0.65, -0.95] }), s.cyl(0.025, 1.2, 'wood', { at: [X[2] - 0.3 + d, 0.65, -0.62] })]));
  // Flying cubes: from the sun to the grass, from grass to grazer, from grazer to lion. One in ten stays, the rest goes up as heat.
  const N = 100, fly = s.many(cube(), N, 'yellow', { rough: 0.5, cast: false }), Y = s.tone('yellow'), H = s.tone('red'), F = Array.from({ length: N }, (_, i) => ({ g: i < 26 ? 0 : i < 76 ? 1 : 2, u: rand(), i, r: rand() })); root.add(fly.mesh); const mouth = [[-1.17, 0.42, 0.35], [1.62, 0.9, 0.55]], back = [[-0.2, 1.05, 0.35], [2.5, 0.8, 0.35]]; let share = 10, clock = 1; const ease = (a, b, u, arc = 0) => [0, 1, 2].map((k) => lerp(a[k], b[k], u) + (k === 1 ? Math.sin(u * Math.PI) * arc : 0));
  const signs = [['1,000', () => [X[0], 0.16 + 10 * K, 0]], ['100', () => [X[1] - 0.45, 1.35 + Math.ceil((share * 10) / 25) * K, -0.55]], ['10', () => [X[2] - 0.3, 1.35 + Math.ceil(share * share / 100) * K, -0.45]], ['1', () => [X[3], 0.42, 0]]].map(([h, f]) => s.label(h, () => root.visible && f(), { side: 'top' })); s.label('nobody', () => root.visible && [X[3], 0.02, 0.45], { side: 'bottom', plain: true });
  s.anchor('stack', () => root.visible && [X[0] + 0.7, 1.35, 0.84]); s.anchor('sunlight', () => root.visible && [star.position.x + 0.35, star.position.y - 0.15, -0.5]); s.anchor('chew', () => root.visible && [-0.72, 1.0, 0.5]); s.anchor('lost', () => root.visible && [-0.15, 2.35, 0.4]); s.anchor('gnuStack', () => root.visible && [X[1] - 0.1, 1.55, -0.1]); s.anchor('lionStack', () => root.visible && [X[2] - 0.1, 1.4, -0.2]); s.anchor('single', () => root.visible && [X[3], 0.24, 0.08]);
  return {
    root, again() { s.set('share', 10); },
    update(dt, t) {
      share += (p.share - share) * Math.min(1, dt * 5); const f = share / 100, n2 = 1000 * f, n3 = n2 * f, n4 = n3 * f; for (const [m, n, seat, max] of [[second, n2, seat2, 200], [third, n3, seat3, 40]]) { for (let i = 0; i < max; i++) { const k = clamp(n - i, 0, 1); if (k < 0.05) m.hide(i); else m.at(i, ...seat(i), Math.cbrt(k)); } m.done(); } last.at(0, X[3], 0.16, 0, Math.cbrt(n4)).done();
      star.scale.setScalar(1 + Math.sin(t * 2) * 0.02); for (const o of F) { o.u += dt * [0.24, 0.13, 0.11][o.g]; if (o.u > 1) { o.u -= 1; o.r = rand(); } const u = o.u; if (o.g === 0) { fly.tint(o.i, Y).at(o.i, ...ease([star.position.x + 0.3, star.position.y - 0.3, -0.6], [X[0] + (o.r - 0.5) * 1.5, 1.85, (((o.i * 0.37) % 1) - 0.5) * 1.4], sm(u)), clamp(u * 8, 0, 1) * clamp((1 - u) * 8, 0, 1) * 0.6); continue; } const k = o.g - 1, from = k ? [X[1] + 0.05, 1.45, -0.3] : [X[0] + 0.85, 0.3 + ((o.i * 0.618) % 1) * 1.3, 0.35], keep = (o.i * 0.618 + 0.05) % 1 < f; if (u < 0.35) { const w = sm(u / 0.35); fly.tint(o.i, Y).at(o.i, ...ease(from, mouth[k], w, 0.25), clamp(u * 14, 0, 1) * (1 - 0.6 * clamp((u - 0.28) / 0.07, 0, 1))); } else if (u < 0.42) fly.hide(o.i); else { const w = (u - 0.42) / 0.58, end = keep ? (k ? seat3(Math.floor(n3 / 2)) : seat2(Math.floor(n2 / 2))) : [back[k][0] + (o.r - 0.5) * 2.2, 3.3 + o.r * 0.5, 0.35 + (((o.i * 0.37) % 1) - 0.5) * 1.2], v = keep ? ease(back[k], end, sm(clamp(w * 2, 0, 1)), 0.3) : ease(back[k], end, w); fly.tint(o.i, keep ? Y : H).at(o.i, ...v, keep ? clamp((1 - w) * 8, 0, 1) : clamp(w * 10, 0, 1) * clamp((1 - w) * 4, 0, 1) * 0.8); } } fly.done();
      if ((clock += dt) < 0.12) return; clock = 0; const show = (n) => (n >= 9.95 ? fmt(Math.round(n), 0) : fmt(n, 1)); [n2, n3, n4].forEach((n, i) => signs[i + 1].set(show(n).replace(/\.0$/, ''))); s.read('a', '1,000 cubes in the grass'); s.read('b', `${show(n2)} cubes in wildebeest`); s.read('c', `${show(n3).replace(/\.0$/, '')} cubes in lions`); s.read('d', `${fmt(100 - share, 0)} % lost at every step`);
    },
    chart(ctx, w, h, c) { const f = share / 100, L = [['grass', 1000, c.good || c.accent], ['wildebeest', 1000 * f, c.warn], ['lions', 1000 * f * f, c.accent]], x0 = 92, W = w - x0 - 70; L.forEach(([name, n, col], i) => { const y = 16 + i * 36; ctx.fillStyle = col; ctx.fillRect(x0, y, Math.max(2, (W * n) / 1000), 22); label(ctx, name, x0 - 8, y + 15, { color: c.ink, size: 12, align: 'right' }); label(ctx, n === 1000 ? '1,000' : n >= 9.95 ? fmt(Math.round(n), 0) : fmt(n, 1), x0 + Math.max(2, (W * n) / 1000) + 7, y + 15, { color: c.muted, size: 12 }); }); },
  };
}

// ---------- 3. rabbits and foxes ----------

function waves(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), NR = 330, NF = 70, rabbits = herd(s, root, 'rabbit', NR), foxes = herd(s, root, 'fox', NF), W = 6.9, D = 4.8, UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  root.position.y = 0.3; root.add(s.box(W, 0.16, D, 'grass', { at: [0, -0.08, 0], cast: false }), s.box(W, 0.14, D, 'soil', { at: [0, -0.23, 0], cast: false })); const tufts = s.many(new THREE.ConeGeometry(0.02, 0.16, 3), 500, 'leaf', { cast: false }); for (let i = 0; i < 500; i++) tufts.at(i, (rand() - 0.5) * W * 0.98, 0.06, (rand() - 0.5) * D * 0.98, rand.range(0.6, 1.3)); tufts.done(); root.add(tufts.mesh); for (let i = 0; i < 9; i++) { const b = s.blob(0.24, 'leaf', { bump: 0.2, seed: i, squash: [1.2, 0.8, 1], at: [(rand() - 0.5) * W * 0.9, 0.12, (i % 2 ? 1 : -1) * rand.range(0.3, 0.46) * D] }); root.add(b); }
  const spot = (i, a, b) => [(((i * 0.7549 + a) % 1) - 0.5) * W * 0.92, (((i * 0.5698 + b) % 1) - 0.5) * D * 0.9], RS = Array.from({ length: NR }, (_, i) => [...spot(i, 0.1, 0.4), rand() * 6, rand.range(0.7, 1.3)]), FS = Array.from({ length: NF }, (_, i) => [...spot(i, 0.55, 0.15), rand() * 6, rand.range(0.8, 1.2)]);
  let R = 130, F = 12, year = 0, log = [], clock = 1, mark = 0; const step = (dt) => { const a = 0.8 * (p.births / 100), b = 0.04 * (p.skill / 100), d = b / 8, g = 0.45, f = (r, k) => [a * r * clamp((600 - r) / 200, 0, 1) - b * r * k, d * r * k - g * k], [x, y] = f(R, F), [u, v] = f(R + (x * dt) / 2, F + (y * dt) / 2); R = clamp(R + u * dt, 1, 600); F = clamp(F + v * dt, 1, 600); }, again = () => { R = 130; F = 12; year = 0; log = []; mark = 0; };
  s.anchor('meadow', () => root.visible && [RS[7][0], 0.35, RS[7][1]]);
  return {
    root, again,
    update(dt, t) {
      const go = dt * 0.9; for (let k = 0, n = Math.max(1, Math.ceil(go / 0.01)); k < n; k++) step(go / n); year += go; if (year >= mark) { log.push([year, R, F]); mark = year + 0.12; if (log.length > 260) log.shift(); }
      for (let i = 0; i < NR; i++) { const k = clamp(R - i, 0, 1); if (!k) { rabbits.hide(i); continue; } const [x, z, a, w] = RS[i], u = t * 0.5 * w + a, hop = Math.abs(Math.sin(t * 5 * w + a)) * clamp(Math.sin(u * 2.1) * 3, 0, 1); q.setFromAxisAngle(UP, -u + Math.PI); rabbits.turn(i, x + Math.cos(u + 1.57) * 0.14, hop * 0.09, z + Math.sin(u + 1.57) * 0.14, 0.33 * k, q); } rabbits.done();
      for (let i = 0; i < NF; i++) { const k = clamp(F - i, 0, 1); if (!k) { foxes.hide(i); continue; } const [x, z, a, w] = FS[i], u = t * 0.55 * w + a, r = 0.34; q.setFromAxisAngle(UP, -u - Math.PI / 2); foxes.turn(i, clamp(x + Math.cos(u) * r, -W / 2 + 0.2, W / 2 - 0.2), Math.abs(Math.sin(t * 6 + a)) * 0.015, clamp(z + Math.sin(u) * r, -D / 2 + 0.2, D / 2 - 0.2), 0.42 * k, q); } foxes.done();
      if ((clock += dt) < 0.12) return; clock = 0; const [, B, C] = log[Math.max(0, log.length - 4)] || [0, R, F]; s.read('a', 'Grass, always enough in this model'); s.read('b', `${fmt(R, 0)} rabbits, ${R > B ? 'rising' : 'falling'}`); s.read('c', `${fmt(F, 0)} foxes, ${F > C ? 'rising' : 'falling'}`); s.read('d', `Year ${fmt(Math.floor(year) + 1, 0)}`);
    },
    chart(ctx, w, h, c) { const x0 = Math.max(0, year - 28), top = Math.max(100, ...log.map((o) => Math.max(o[1], o[2]))) * 1.05, { mx, my } = plot(ctx, { x: 40, y: 14, w: w - 120, h: h - 40, xmin: x0, xmax: x0 + 30, ymin: 0, ymax: top, grid: 2, c, xlabel: 'years', series: [{ data: log.map((o) => [o[0], o[1]]), color: c.accent, width: 2.3 }, { data: log.map((o) => [o[0], o[2]]), color: c.cold, width: 2.3 }] }); label(ctx, 'rabbits', mx(year) + 7, my(R) + 4 + (Math.abs(R - F) < top / 8 ? (R > F ? -8 : 8) : 0), { color: c.accent, size: 12 }); label(ctx, 'foxes', mx(year) + 7, my(F) + 4 + (Math.abs(R - F) < top / 8 ? (R > F ? 8 : -8) : 0), { color: c.cold, size: 12 }); label(ctx, '0', 34, my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, fmt(top / 1.05, 0), 34, my(top / 1.05) + 4, { color: c.muted, size: 11, align: 'right' }); },
  };
}

// ---------- 4. the kelp forest ----------

function kelp(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(77), W = 8, D = 3.8, H = 3.55, FL = 0.3, UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  root.add(s.box(W, 0.3, D, 'sand', { at: [0, 0.15, 0], cast: false })); for (let i = 0; i < 16; i++) root.add(s.blob(rand.range(0.14, 0.34), i % 2 ? 'rock' : 'stone', { bump: 0.2, seed: i, squash: [1.3, 0.6, 1], at: [(rand() - 0.5) * W * 0.92, FL + 0.03, (rand() - 0.5) * D * 0.86] })); const sea = water(s, { w: W, d: D, h: H - 0.03, deep: 'water', opacity: 0.4 }); sea.position.y = FL + H; root.add(sea);
  const NS = 34, NK = 15, stems = s.many(new THREE.CylinderGeometry(0.022, 0.026, 1, 6), NS * NK, '#7b6a2a'), bg = new THREE.SphereGeometry(1, 8, 6); bg.scale(0.3, 0.014, 0.095); bg.translate(0.3, 0, 0); const leaves = s.many(bg, NS * NK * 2, '#97822f'), ST = Array.from({ length: NS }, (_, i) => ({ x: (((i * 0.7549 + 0.2) % 1) - 0.5) * W * 0.9, z: (((i * 0.5698 + 0.7) % 1) - 0.5) * D * 0.82, h: rand.range(0.86, 1.12), w: rand() * 6, g: 1, cut: false })), LT = ['#97822f', '#7f8b35', '#b09a3c'].map((c) => s.tone(c)); for (let i = 0; i < NS * NK * 2; i++) leaves.tint(i, LT[i % 3]); root.add(stems.mesh, leaves.mesh);
  const NU = 150, urchins = herd(s, root, 'urchin', NU), US = Array.from({ length: NU }, (_, i) => ({ x: (((i * 0.7549 + 0.45) % 1) - 0.5) * W * 0.93, z: (((i * 0.5698 + 0.1) % 1) - 0.5) * D * 0.9, w: rand() * 6, k: rand.range(0.8, 1.2) })), shoal = Array.from({ length: 9 }, (_, i) => { const f = fish(s, { size: 0.32, name: i % 2 ? 'orange' : 'teal' }); root.add(f); return f; });
  const OT = [[-1.9, 0.75, 0], [0.9, 0.35, 3.7], [2.7, 0.9, 7.1]].map(([x, z, w]) => { const m = single(s, 'otter', 1.0), u = single(s, 'urchin', 0.12); root.add(m, u); return { m, u, x, z, w, y: 0 }; });
  // Kelp K (1 = full forest), urchins U (1 = kept down by otters) and otters O (0 or 1) by the year: without otters urchins grow eightfold, and a twelfth of the kelp is left.
  let K = 0.885, U = 1, O = 1, year = 0, log = [], mark = 0, clock = 1; const again = () => { K = 0.885; U = 1; O = p.otters ? 1 : 0; year = 0; log = []; mark = 0; for (const o of ST) { o.g = 1; o.cut = false; } }; const Y = FL + H; let best = null, near = null;
  s.anchor('forest', () => root.visible && K > 0.4 && [ST[3].x, 2.7, ST[3].z]); s.anchor('stalk', () => root.visible && [ST[0].x, 1.9, ST[0].z + 0.05]); s.anchor('gnaw', () => root.visible && [ST[2].x, FL + 0.3, ST[2].z + 0.05]); s.anchor('bed', () => root.visible && [US[2].x, FL + 0.18, US[2].z]); s.anchor('urchin', () => root.visible && near); s.anchor('otter', () => root.visible && O > 0.3 && best); s.anchor('bare', () => root.visible && [0.9, FL + 0.05, 1.2]);
  return {
    root, again() { s.set('otters', true); again(); },
    update(dt, t) {
      const go = dt * 0.6; for (let k = 0, n = Math.max(1, Math.ceil(go / 0.02)); k < n; k++) { const h = go / n; O += ((p.otters ? 1 : 0) - O) * Math.min(1, h * (p.otters ? 1.5 : 4)); U = clamp(U + U * (1 - U / 9 - 0.889 * O) * h, 0.5, 9); K = clamp(K + (2 * K * (1 - K) - 0.23 * U * K) * h, 0.06, 1); } year += go; if (year >= mark) { log.push([year, K, U]); mark = year + 0.1; if (log.length > 260) log.shift(); }
      sea.set((x, z) => Math.sin(x * 1.6 + t * 1.1) * 0.035 + Math.sin(z * 2 - t * 0.8 + x) * 0.025);
      const stand = Math.round((K / 0.885) * NS); // stalks still standing: one that is bitten off floats up and drifts away, a new one grows from the ground
      ST.forEach((o, i) => { if (i < stand) { if (o.g < 0.02) o.cut = false; o.g = Math.min(1, o.g + go / 1.3); } else { if (o.g > 0) o.cut = true; o.g = Math.max(0, o.g - go / 1.1); } const g = sm(o.g), lift = o.cut ? (1 - g) * 1.9 : 0, off = o.cut ? (1 - g) * 1.3 : 0, thin = o.cut ? Math.min(1, g * 2.5) : 1, hh = (H - 0.06) * (o.cut ? 1 : g ** 0.6), n = g > 0.02 ? NK : 0; let ax = o.x + off, ay = Math.min(FL + lift, Y - 0.05), az = o.z; for (let j = 0; j < NK; j++) { const id = i * NK + j; if (j >= n) { stems.hide(id); leaves.hide(id * 2).hide(id * 2 + 1); continue; } const u = (j + 1) / NK, len = hh * o.h, y = Math.min(FL + lift + len * u, Y - 0.05), over = Math.max(0, FL + lift + len * u - Y + 0.05), bx = o.x + off + Math.sin(t * 0.7 + o.w + u * 2) * 0.22 * u + over * (o.cut ? 0.9 : 1.4) + u * u * 0.12, bz = o.z + Math.cos(t * 0.55 + o.w + u * 1.6) * 0.12 * u; v.set(bx - ax, y - ay, bz - az); const l = v.length() || 1e-4; q.setFromUnitVectors(UP, v.multiplyScalar(1 / l)); stems.turn(id, (ax + bx) / 2, (ay + y) / 2, (az + bz) / 2, [thin, l, thin], q); for (const k of [0, 1]) { e.set(0.3 * Math.sin(t + j), j * 2.4 + k * 3.1 + Math.sin(t * 0.6 + j) * 0.25, 0.35 + 0.15 * Math.sin(t * 0.9 + j + o.w)); leaves.turn(id * 2 + k, bx, y, bz, (0.6 + 0.6 * u) * Math.min(thin, g * 1.4), q.setFromEuler(e)); } ax = bx; ay = y; az = bz; } }); stems.done(); leaves.done();
      const nu = Math.round((U / 9) * 160); near = null; US.forEach((o, i) => { const k = clamp(nu - i, 0, 1); if (!k) { urchins.hide(i); return; } const x = o.x + Math.sin(t * 0.1 + o.w) * 0.16, z = o.z + Math.cos(t * 0.08 + o.w) * 0.12; q.setFromAxisAngle(UP, o.w + t * 0.05); urchins.turn(i, x, FL + 0.1, z, 0.15 * o.k, q); if (z > 0.7 && Math.abs(x - 0.4) < 1.5 && !near) near = [x, FL + 0.2, z]; }); urchins.done(); if (!near) near = [US[0].x, FL + 0.2, US[0].z];
      shoal.forEach((f, i) => { f.visible = K * 9.5 > i + 0.6; const a = t * (0.16 + (i % 3) * 0.03) + i * 0.7; f.position.set(Math.cos(a) * (2.2 + (i % 4) * 0.4), 1.2 + ((i * 0.37) % 1) * 1.7, Math.sin(a) * 1.25); f.rotation.y = -a - Math.PI / 2; });
      // Otters: float on the back and eat, dive, take an urchin, come up again.
      best = null; OT.forEach((o, i) => { const on = O > 0.12 + i * 0.25, u = i ? (t * 0.09 + o.w * 0.1) % 1 : 0.2, away = (1 - O) * 3; o.m.visible = o.u.visible = on; if (!on) return; const dive = u < 0.55 ? 0 : u < 0.68 ? sm((u - 0.55) / 0.13) : u < 0.78 ? 1 : u < 0.93 ? 1 - sm((u - 0.78) / 0.15) : 0, x = o.x + Math.sin(t * 0.15 + o.w) * 0.15 + dive * 0.7 + away, y = lerp(Y + 0.03, FL + 0.4, dive), vy = y - o.y; o.y = y; o.m.position.set(x, y, o.z); const back = u < 0.53 || u > 0.95, tip = clamp((vy / Math.max(dt, 1e-3)) * 0.8, -1.2, 1.2); o.m.rotation.set(back ? 0 : 0, back ? 0.25 * Math.sin(t * 0.3 + i) : 0, back ? 0.12 : Math.abs(vy) > 1e-4 ? tip : -0.35); o.u.visible = on && (back || u > 0.76); if (back) o.u.position.set(x + 0.2, y + 0.2, o.z + 0.02); else o.u.position.set(x + 0.45, y + 0.12, o.z); if (!best && back) best = [x + 0.45, y + 0.16, o.z + 0.05]; });
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `Kelp: ${fmt(Math.max(1, K / 0.0885) * 10, 0)} % of a full forest`); s.read('b', `Urchins: ${U < 1.25 ? 'few, kept down by otters' : `${fmt(U, 1)} times as many as with otters`}`); s.read('c', O > 0.5 ? 'Sea otters hunt here' : 'No sea otters'); s.read('d', K > 0.6 ? 'Food and shelter for many animals' : K > 0.25 ? 'The forest is changing' : 'Bare rock, hardly any fish');
    },
    chart(ctx, w, h, c) { const x0 = Math.max(0, year - 23), { mx, my } = plot(ctx, { x: 20, y: 14, w: w - 110, h: h - 40, xmin: x0, xmax: x0 + 25, ymin: 0, ymax: 1.08, c, xlabel: 'years', series: [{ data: log.map((o) => [o[0], o[1] / 0.885]), color: c.accent, width: 2.5 }, { data: log.map((o) => [o[0], o[2] / 8.6]), color: c.cold, width: 2.3 }] }); const a = K / 0.885, b = U / 8.6, n = Math.abs(a - b) < 0.13 ? 8 : 0; label(ctx, 'kelp', mx(year) + 7, my(a) + 4 + (a > b ? -n : n), { color: c.accent, size: 12 }); label(ctx, 'urchins', mx(year) + 7, my(b) + 4 + (a > b ? n : -n), { color: c.cold, size: 12 }); },
  };
}
