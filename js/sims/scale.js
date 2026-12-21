// Three ways to feel size: a dive through 42 steps of ten in which every object keeps its real size and
// place, cubes built from cubes, and an ant that grows until its legs give way.
import { fmt, clamp } from '../kit.js';
import { person, house, globe, sun, virus, bacterium, bloodCell, dna, cup } from '../sim/props.js';

const FILL = 0.45; // an object is in focus when it fills this part of the view's width
const UNITS = 10; // the view is 10 scene units wide, whatever that means in metres
const HOLD = 50; // model ant: legs that can just hold 50 times its own weight

// Outline of an apple: a ball with a dent at the top and the bottom.
const APPLE = Array.from({ length: 29 }, (_, i) => { const a = (Math.PI * i) / 28; return [0.48 * Math.sin(a) ** 0.9 * (1 - 0.1 * Math.cos(a)), -0.44 * Math.cos(a) + 0.09 * Math.exp(-((a / 0.4) ** 2)) - 0.17 * Math.exp(-(((Math.PI - a) / 0.5) ** 2))]; });
const sup = (n) => String(n).replace(/./g, (d) => (d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
const ten = (z) => `10${sup(Math.round(z))} m`;
/** Length in the unit people use for it. */
function metres(L, digits) {
  const [k, unit] = [[1e-12, 'fm', 1e-15], [1e-9, 'pm', 1e-12], [9e-7, 'nm', 1e-9], [9e-4, 'µm', 1e-6], [0.01, 'mm', 1e-3], [1, 'cm', 0.01], [2000, 'm', 1], [1e9, 'km', 1e3], [1e12, 'million km', 1e9], [9e14, 'billion km', 1e12], [Infinity, 'light-years', 9.46e15]].filter(([max]) => L < max).map(([, u, q]) => [q, u])[0];
  const v = L / k, d = digits ?? (v < 9.95 && v % 1 > 0.05 ? 1 : 0);
  return v >= 2e9 ? `${fmt(v / 1e9)} billion ${unit}` : v >= 2e6 ? `${fmt(v / 1e6)} million ${unit}` : `${d ? fmt(v, d) : Number(v.toPrecision(3)).toLocaleString('en')} ${unit}`;
}

export default {
  id: 'scale',
  label: 'Objects from atoms to galaxies side by side at their true sizes, while the view zooms in and out',
  shadow: 7,
  views: {
    home: { from: [1.4, 1.6, 10.7], at: [0, 0, 0] },
    ant: { from: [5, 3.6, 11.8], at: [1, 1.6, 0] },
    legs: { from: [6, 2.4, 10], at: [0.9, 1.5, 0] },
    cube: { from: [5, 4.2, 8.6], at: [0.2, 1.5, 0] },
      },
  params: {
    mode: { label: 'Show', value: 'zoom', options: [{ value: 'zoom', label: 'Steps of ten', view: 'home' }, { value: 'cube', label: 'Bigger cubes', view: 'cube' }, { value: 'giant', label: 'Giant ant', view: 'ant' }] },
    zoom: { label: 'Zoom', min: -15, max: 27.4, step: 0.1, value: 0.6, format: ten, hint: 'The width of the view. One whole step makes everything ten times larger or smaller.', when: (p) => p.mode === 'zoom' },
    side: { label: 'Side length', min: 1, max: 5, step: 1, value: 2, format: (v) => `${Math.round(v)}×`, when: (p) => p.mode === 'cube' },
    grow: { label: 'Length of the ant', min: 0, max: 3, step: 0.01, value: 0, format: (v) => `${fmt(10 ** v, v < 0.99 ? 1 : 0)}×`, when: (p) => p.mode === 'giant' },
    legs: { label: 'Leg thickness', min: 1, max: 6, step: 0.1, value: 1, format: (v) => `${fmt(v, 1)}×`, when: (p) => p.mode === 'giant' },
  },
  actions: { atom: 'Atom', cell: 'Blood cell', hair: 'Hair', person: 'Person', earth: 'Earth', galaxy: 'Milky Way' },
  readouts: { a: 'Size', b: 'Compare', c: 'Result' },
  notes: {
    focus: { title: 'True sizes', text: 'Everything here has its real size. Zoom in, and the next smaller thing appears beside it.' },
    ruler: { title: 'The ruler', text: 'It always shows a round length. Each time it jumps, the view has changed by a factor of ten.' },
    blocks: { title: 'Weight runs away', text: 'Every extra row adds cubes in all three directions, but the tiles underneath only grow in two.' },
    leg: { title: 'Leg strength', text: 'What a leg can carry depends on how thick it is, not on how long it is.' },
  },
  anchors: ['hair', 'cell', 'light', 'atom', 'nucleus', 'earth', 'apple', 'feet', 'ant', 'holes', 'beside', 'weight'],

  build(s) {
    const { p } = s;
    const scenes = { zoom: dive(s), cube: cubes(s), giant: giant(s) };
    const go = (z) => () => { s.set('mode', 'zoom'); s.set('zoom', z); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { atom: go(-9.5), cell: go(-4.8), hair: go(-3.75), person: go(0.6), earth: go(7.5), galaxy: go(21.4) },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
    };
  },
};

// ---------- a dive through the powers of ten ----------

function dive(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(6);
  const dots = (n, colour, r, place) => { const m = s.many('ball', n, colour, { r, seg: 1, cast: false }); for (let i = 0; i < n; i++) m.at(i, ...place(i)); m.done(); return m.mesh; };
  const orbit = (r) => s.ring(r, 0.0035, 'muted', { rot: [Math.PI / 2, 0, 0], seg: 90, cast: false });
  const tilt = (...parts) => { const g = s.group(...parts); g.rotation.x = 0.75; return s.group(g); };
  // [real size in metres, name, height of its tag, model one unit across]
  const LIST = [
    [1.7e-15, 'proton', 0.6, () => s.group(s.ball(0.5, 'red', { opacity: 0.35 }), ...[0, 2.1, 4.2].map((a, i) => s.ball(0.15, ['orange', 'yellow', 'teal'][i], { at: [Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0] })))],
    [5.5e-15, 'carbon nucleus', 0.6, () => { const g = s.group(); for (let i = 0; i < 12; i++) { const y = 1 - (2 * i + 1) / 12, q = Math.sqrt(1 - y * y); g.add(s.ball(0.17, i % 2 ? 'red' : 'grey', { at: [Math.cos(i * 2.4) * q * 0.32, y * 0.32, Math.sin(i * 2.4) * q * 0.32], seg: 20 })); } return g; }],
    [1.5e-10, 'carbon atom', 0.6, () => s.group(s.ball(0.5, 'physics', { opacity: 0.16, cast: false }), dots(220, 'physics', 0.012, () => { const r = 0.07 + 0.42 * rand() ** 0.8, y = rand.range(-1, 1), a = rand() * 6.283, q = Math.sqrt(1 - y * y); return [r * q * Math.cos(a), r * y, r * q * Math.sin(a)]; }))],
    [2e-9, 'DNA', 1.5, () => { const d = dna(s, { pairs: 13, r: 0.44, rise: 0.17 }); d.rotation.z = 0.25; return d; }],
    [1e-7, 'virus', 0.62, () => virus(s, { r: 0.39, n: 20 })],
    [5.3e-7, 'one wave of green light', 0.35, () => { const pts = []; for (let i = -14; i <= 14; i++) pts.push([i / 14, 0.17 * Math.sin((i / 14) * Math.PI * 2), 0]); return s.tube(pts, 0.022, 'green', { seg: 120, rot: [0, 0.25, 0] }); }],
    [2e-6, 'bacterium', 0.35, () => bacterium(s, { l: 1 })],
    [7.5e-6, 'red blood cell', 0.45, () => { const c = bloodCell(s, { r: 0.5 }); c.rotation.set(0.9, 0, 0.2); return s.group(c); }],
    [8e-5, 'human hair', 1.35, () => { const g = s.group(s.cyl(0.5, 5, 'brown', { rough: 0.6 })); for (let i = 0; i < 14; i++) g.add(s.lathe([[0.5, 0], [0.53, 0.06], [0.5, 0.36]], 'darkwood', { at: [0, -2.4 + i * 0.36, 0], rot: [0.03, i, 0.04] })); return g; }],
    [5e-3, 'ant', 0.35, () => { const a = ant(s); a.pose(1, 1); a.scale.setScalar(0.2); const g = s.group(a); a.position.y = -0.3; return g; }],
    [0.08, 'apple', 0.62, () => s.group(s.lathe(APPLE, 'red', { side: undefined }), s.cyl(0.02, 0.26, 'darkwood', { at: [0.02, 0.4, 0], rot: [0, 0, -0.2] }), s.extrude([[0, 0], [0.14, 0.08], [0.3, 0.05], [0.16, -0.05]], 0.02, 'leaf', { at: [0.02, 0.46, 0] }))],
    [1.7, 'person', 0.58, () => { const m = person(s, { h: 1 }); m.position.y = -0.5; m.rotation.y = 0.5; return s.group(m); }],
    [10, 'house', 0.62, () => { const m = house(s, { w: 1, h: 0.5, d: 0.7 }); m.position.y = -0.4; m.rotation.y = 0.4; return s.group(m, s.disc(0.8, 'grass', { at: [0, -0.4, 0] })); }],
    [8.8e3, 'Mount Everest', 0.53, () => s.group(s.lathe([[1.1, -0.5], [0.7, -0.25], [0.42, 0.05], [0.2, 0.32], [0, 0.5]], 'rock', { seg: 9, flat: true }), s.lathe([[0.31, 0.19], [0.2, 0.335], [0, 0.515]], 'white', { seg: 9, flat: true, at: [0, 0.01, 0] }))],
    [1.27e7, 'Earth', 0.6, () => { const g = globe(s, { r: 0.5 }); g.rotation.y = -0.4; return g; }],
    [1.39e9, 'the Sun', 0.6, () => s.ball(0.5, 'sun', { glow: 0.5, cast: false })],
    [9e12, 'Solar System, out to Neptune', 0.42, () => tilt(s.ball(0.012, 'sun', { glow: 0.6 }), ...[0.5, 0.32, 0.16, 0.0865, 0.0254, 0.0167].map(orbit), s.ball(0.014, 'blue', { at: [0.35, 0, 0.357] }), s.ball(0.014, 'teal', { at: [-0.3, 0, 0.11] }), s.ball(0.02, 'sand', { at: [-0.1, 0, -0.125] }), s.ball(0.02, 'orange', { at: [0.083, 0, 0.025] }))],
    [2.3e17, 'Orion Nebula, a birthplace of stars', 0.5, () => s.group(...[[0, 0, 0, 0.3, 'pink'], [0.2, 0.1, 0.05, 0.2, 'violet'], [-0.2, 0.05, 0, 0.22, 'pink'], [0.04, 0.2, -0.1, 0.18, 'violet'], [-0.06, -0.14, 0.1, 0.2, 'blue']].map(([x, y, z, r, c], i) => s.blob(r, c, { opacity: 0.3, seed: i, bump: 0.35, at: [x, y, z], cast: false })), dots(60, 'yellow', 0.008, () => [rand.gauss() * 0.16, rand.gauss() * 0.13, rand.gauss() * 0.16]))],
    [9.5e20, 'the Milky Way', 0.42, () => tilt(s.ball(0.06, 'orange', { glow: 0.4, cast: false }), dots(1100, 'violet', 0.0045, (i) => { const r = 0.03 + 0.47 * Math.sqrt(rand()), arm = (i % 4) * (Math.PI / 2), a = arm + 5.4 * Math.log(r / 0.03 + 1) + rand.gauss() * 0.24; return [r * Math.cos(a), rand.gauss() * 0.008, r * Math.sin(a)]; }))],
    [8.8e26, 'all we can see of the universe', 0.6, () => s.group(s.ball(0.5, 'night', { opacity: 0.14, cast: false }), dots(1100, 'violet', 0.0045, () => { let v; do { v = [rand.range(-0.5, 0.5), rand.range(-0.5, 0.5), rand.range(-0.5, 0.5)]; } while (Math.hypot(...v) > 0.49 || Math.abs(Math.sin(v[0] * 19) + Math.sin(v[1] * 21) + Math.sin(v[2] * 18)) > 0.42); return v; }))],
  ];
  const things = LIST.map(([L, name, top, make], i) => {
    const g = s.group(make()); root.add(g);
    const mats = new Map();
    g.traverse((o) => { if (!o.isMesh) return; if (!mats.has(o.material)) { const m = o.material.clone(); m.transparent = true; m.depthWrite = o.material.depthWrite; mats.set(o.material, m); } o.material = mats.get(o.material); });
    const side = i % 2 ? -1 : 1, far = L * 0.74;
    const it = { L, name, top, g, r: 0, pos: [side * far * 0.86, far * (i % 3 ? -0.06 : 0.1), -far * 0.5], mats: [...mats.values()].map((m) => [m, m.opacity]) };
    it.tag = s.label(`${name} <small>${metres(L)}</small>`, () => root.visible && it.r > 0.55 && it.r < 11 && [g.position.x, g.position.y + it.r * top, g.position.z], { side: 'top' });
    return it;
  });
  // A ruler of ten parts, always a round number of metres long.
  const bar = s.group(); root.add(bar);
  for (let i = 0; i < 10; i++) bar.add(s.box(0.1, 0.1, 0.16, i % 2 ? 'gold' : 'ink', { at: [-0.45 + i * 0.1, 0, 0], cast: false }));
  const barTag = s.label('', () => root.visible && [-0.9 + bar.scale.x * 0.5, -2.35, 1.5], { side: 'right', plain: true });
  s.label('inside an atom: almost nothing', () => root.visible && !things.some((q) => q.r > 0.25 && q.r < 24) && [0, 0, 0], { side: 'center' });
  const by = (name) => things.find((q) => q.name === name);
  const on = (name, dx = 0, dy = 0) => () => { const q = by(name); return root.visible && q.r > 0.02 && q.r < 26 && [q.g.position.x + dx * q.r, q.g.position.y + dy * q.r, q.g.position.z + 0.3 * q.r]; };
  s.anchor('hair', on('human hair', 0.2)); s.anchor('cell', on('red blood cell')); s.anchor('light', on('one wave of green light', 0.25, 0.17)); s.anchor('atom', on('carbon atom', 0.2, 0.2)); s.anchor('nucleus', on('carbon nucleus')); s.anchor('apple', on('apple', 0.1, 0.1)); s.anchor('earth', on('Earth', 0.15, 0.1));
  s.anchor('focus', () => { const q = [...things].sort((a, b) => Math.abs(Math.log(a.r / 4.5)) - Math.abs(Math.log(b.r / 4.5)))[0]; return root.visible && [q.g.position.x + q.r * 0.1, q.g.position.y, q.g.position.z + q.r * 0.3]; });
  s.anchor('ruler', () => root.visible && [-0.9 - bar.scale.x * 0.4, -2.3, 1.6]);
  let z = p.zoom, clock = 1;
  return {
    root,
    update(dt) {
      // Glide to the chosen zoom, at most five steps of ten per second.
      const gap = p.zoom - z; z += clamp(gap * Math.min(1, dt * 3.5), -4.5 * dt, 4.5 * dt); if (Math.abs(gap) < 0.002) z = p.zoom;
      const W = 10 ** z, k = UNITS / W, w = W * FILL;
      // The middle of the view moves in a straight line from one object to the next.
      let i = things.findIndex((q) => q.L >= w); if (i < 0) i = things.length - 1;
      const b = things[i], a = things[Math.max(0, i - 1)], u = b === a ? 1 : clamp((w - a.L) / (b.L - a.L), 0, 1);
      const mid = [0, 1, 2].map((n) => a.pos[n] + (b.pos[n] - a.pos[n]) * u);
      for (const q of things) {
        q.r = q.L * k;
        q.g.visible = q.r > 0.008 && q.r < 30;
        if (!q.g.visible) continue;
        q.g.scale.setScalar(q.r);
        q.g.position.set(...q.pos.map((x, n) => (x - mid[n]) * k));
        const see = clamp((30 - q.r) / 15, 0, 1);
        for (const [m, o] of q.mats) m.opacity = o * see;
      }
      const ly = W > 1e16 ? 9.46e15 : 1, long = 10 ** Math.floor(Math.log10((W * 0.56) / ly)) * ly, len = long * k;
      bar.scale.set(len, 1, 1); bar.position.set(-0.9, -2.35, 1.5);
      if ((clock += dt) < 0.1) return; clock = 0;
      barTag.set(metres(long, 0));
      const near = [...things].sort((c, d) => Math.abs(Math.log(c.r / 4.5)) - Math.abs(Math.log(d.r / 4.5)))[0], f = 1.7 / W;
      s.read('a', `The view is ${metres(W)} wide`); s.read('b', f > 1.5 ? `${f > 1e4 ? `10${sup(Math.round(Math.log10(f)))}` : fmt(f)} views would fit into a person’s height` : `As wide as ${1 / f > 1e4 ? `10${sup(Math.round(-Math.log10(f)))}` : fmt(1 / f)} ${1 / f > 1.5 ? 'people' : 'person'} lying in a row`); s.read('c', `Nearest: ${near.name}`);
    },
  };
}

// ---------- cubes built from cubes ----------

function cubes(s) {
  const { p } = s, root = s.add(s.group()), U = 0.72;
  const base = s.box(4.6, 0.12, 4.6, 'wood', { r: 0.03, at: [0, -0.06, 0] }); root.add(base);
  const geo = new s.THREE.BoxGeometry(U * 0.94, U * 0.94, U * 0.94), foot = new s.THREE.BoxGeometry(U * 0.94, 0.05, U * 0.94);
  const m = s.many(geo, 125, 'sand'), f = s.many(foot, 25, 'hot'), one = s.box(U * 0.94, U * 0.94, U * 0.94, 'accent', { at: [-3.1, U * 0.5, 1.2] });
  root.add(m.mesh, f.mesh, one, s.ground(-0.12));
  const pale = s.tone('sand'), deep = s.tone('orange'), c = new s.THREE.Color();
  s.label('1 cube on 1 tile', () => root.visible && [-3.1, U, 1.2], { side: 'top' });
  const tag = s.label('', () => root.visible && [0, n * U + 0.15, 0], { side: 'top' }), low = s.label('', () => root.visible && [n * U * 0.5, 0.05, n * U * 0.5], { side: 'right', tone: 'hot' });
  s.anchor('blocks', () => root.visible && [n * U * 0.3, n * U * 0.75, n * U * 0.5]); s.anchor('feet', () => root.visible && [n * U * 0.2, 0.04, n * U * 0.5]);
  let n = 2, grown = 0, clock = 1;
  return {
    root,
    update(dt) {
      const want = Math.round(p.side); if (want !== n) { n = want; grown = 0; }
      grown = Math.min(1.4, grown + dt * 1.2);
      let i = 0;
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++, i++) {
        if (x >= n || y >= n || z >= n) { m.hide(i); continue; }
        const fall = Math.max(0, 1 - Math.max(0, grown * 1.7 - y * 0.26) * 1.6); // rows drop into place one after another
        m.at(i, (x - (n - 1) / 2) * U, (y + 0.5) * U + 0.05 + fall * fall * 2.4, (z - (n - 1) / 2) * U, fall < 0.98 ? 1 : 0.001);
        // The lower a cube sits, the more cubes press on it.
        m.tint(i, c.lerpColors(pale, deep, ((n - 1 - y) / 4) * 0.95));
      }
      m.done();
      for (let j = 0; j < 25; j++) { const x = j % 5, z = Math.floor(j / 5); if (x < n && z < n) f.at(j, (x - (n - 1) / 2) * U, 0.02, (z - (n - 1) / 2) * U); else f.hide(j); } f.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.set(`${n ** 3} cube${n > 1 ? 's' : ''}`); low.set(`on ${n * n} tile${n > 1 ? 's' : ''}`);
      s.read('a', `${n}× as long, ${n}× as wide, ${n}× as high`); s.read('b', `Weight ${n ** 3}×, standing area ${n * n}×, outside area ${n * n}×`); s.read('c', `Each tile carries ${n} cube${n > 1 ? 's' : ''}`);
    },
  };
}

// ---------- an ant that grows ----------

/** Ant facing −x, about 5 units long. .pose(0 lying … 1 standing, leg thickness) */
function ant(s) {
  const g = s.group(), body = s.group(), K = 'brick'; g.add(body);
  const egg = (r, x, y, sx, sy, sz) => { const b = s.ball(r, K, { at: [x, y, 0], rough: 0.45 }); b.scale.set(sx, sy, sz); body.add(b); return b; };
  egg(0.95, 1.65, 0.28, 1.22, 0.95, 1); egg(0.2, 0.62, 0.02, 1, 1.5, 1); egg(0.55, -0.2, 0.12, 1.35, 0.85, 0.8); egg(0.66, -1.62, 0.18, 0.98, 0.92, 1);
  for (const z of [-1, 1]) {
    body.add(s.ball(0.13, 'black', { at: [-1.86, 0.4, z * 0.5], seg: 16 }), s.tube([[-2.0, 0.42, z * 0.18], [-2.35, 0.95, z * 0.42], [-3.0, 0.75, z * 0.62]], 0.045, K), s.tube([[-2.15, -0.02, z * 0.3], [-2.55, -0.08, z * 0.32], [-2.62, -0.1, z * 0.04]], 0.07, 'darkwood'));
    for (let i = 0; i < 4; i++) body.add(s.ball(0.05, 'black', { at: [1.0 + i * 0.42, 0.28, z * (0.86 + 0.13 * Math.sin(i * 1.05))], seg: 10, cast: false }));
  }
  const legs = [];
  for (const z of [-1, 1]) for (const [hx, fx] of [[-0.62, -1.9], [-0.2, -0.1], [0.22, 1.75]]) { const r = s.rope(3, K, { r: 0.09 }); g.add(r.bodies.mesh, r.joints.mesh); legs.push({ r, hx, fx, z }); }
  g.pose = (stand, thick, shake = 0) => {
    const y = 0.72 + 1.08 * stand; body.position.set(0, y + shake, 0);
    for (const l of legs) {
      const h = [l.hx, y - 0.08 + shake, l.z * 0.36], out = 2.15 + (1 - stand) * 0.85, f = [l.fx * (1 + (1 - stand) * 0.25), 0.07 * thick, l.z * out];
      const d = [0, 1, 2].map((n) => f[n] - h[n]), D = Math.hypot(...d), A = 1.5, B = 2.1, along = clamp((A * A - B * B + D * D) / (2 * D), -A, A), up = Math.sqrt(Math.max(0, A * A - along * along));
      const flat = Math.hypot(d[0], d[2]) || 1, e = [-d[1] * d[0] / flat / D, flat / D, -d[1] * d[2] / flat / D]; // at right angles to hip–foot, pointing up
      const knee = [0, 1, 2].map((n) => h[n] + (d[n] / D) * along + e[n] * up);
      l.r.set([h, knee, f], 0.085 * thick); l.knee = knee;
    }
    return g;
  };
  g.body = body; g.legs = legs;
  return g;
}

function giant(s) {
  const { p } = s, root = s.add(s.group());
  const bug = ant(s); root.add(bug, s.ground(0));
  // Things to compare with: [real length in mm, model of length 1 standing on the floor]
  const rice = s.ball(0.5, 'white', { at: [0, 0.18, 0] }); rice.scale.set(1, 0.36, 0.36);
  const person1 = person(s, { h: 1, shirt: 'teal' }), mug = cup(s, { r: 0.42, h: 1 });
  const REF = [[1, 'grain of sand', s.blob(0.5, 'gold', { bump: 0.3, seg: 2, flat: true }), 0.6], [7, 'grain of rice', s.group(rice), 0.4], [24, 'coin', s.group(s.cyl(0.5, 0.09, 'gold', { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0.2] })), 1], [95, 'mug', s.group(mug), 1], [1700, 'person', s.group(person1), 1]].map(([mm, name, g, h]) => { root.add(g); g.rotation.y = -0.5; const q = { mm, g, h, r: 0 }; s.label(name, () => root.visible && g.visible && q.r > 0.35 && [g.position.x, q.r * h, 0], { side: 'top', plain: true }); return q; });
  const weight = s.arrow('hot', { r: 0.075 }), hold = s.arrow('good', { r: 0.075 }); root.add(weight, hold);
  const wTag = s.label('its weight', () => root.visible && weight.visible && [weight.position.x, weight.position.y, 1.5], { side: 'left', tone: 'hot' });
  s.label('the legs can hold', () => root.visible && hold.tip, { side: 'left', tone: 'good' });
  s.anchor('ant', () => root.visible && [-1.4, bug.body.position.y + 0.6, 0.4]); s.anchor('leg', () => root.visible && bug.legs[4].knee); s.anchor('holes', () => root.visible && [1.86, bug.body.position.y + 0.28, 1]);
  s.anchor('weight', () => root.visible && [-3.55, 3.6 - Math.min(2.4, 0.8 * was), 0]);
  s.anchor('beside', () => { const q = REF.find((x) => x.g.visible && x.r > 0.3); return root.visible && q && [q.g.position.x, q.r * q.h * 0.6, 0.2]; });
  let was = 0, g = p.grow, thick = p.legs, stand = 1, clock = 1;
  return {
    root,
    update(dt, t) {
      g += clamp(p.grow - g, -1.1 * dt, 1.1 * dt); thick += (p.legs - thick) * Math.min(1, dt * 4);
      const f = 10 ** g, load = f / (HOLD * thick * thick); // weight ∝ length³, strength ∝ leg cross-section ∝ length²
      was = load;
      const goal = load > 1.02 ? 0 : 1 - 0.3 * clamp((load - 0.5) * 2, 0, 1);
      stand += (goal - stand) * Math.min(1, dt * (goal < stand ? 3.2 : 2));
      bug.pose(clamp(stand, 0, 1), thick, load > 0.6 && stand > 0.3 && !s.calm ? Math.sin(t * 31) * 0.015 : 0);
      let x = 3.1;
      for (const q of REF) { q.r = q.mm / f; q.g.visible = q.r > 0.24 && q.r < 4.2; if (q.g.visible) { q.g.scale.setScalar(q.r); q.g.position.set(x + q.r * 0.5, 0, 0); x += q.r * 1.05 + 0.4; } }
      weight.set([-3.55, 3.6, 0], [-3.55, 3.6 - Math.min(3.5, 1.7 * load), 0]); hold.set([-4.2, 1.9, 0], [-4.2, 3.6, 0]);
      weight.position.x = -3.55;
      if ((clock += dt) < 0.1) return; clock = 0;
      const kg = 5e-6 * f ** 3, mass = (m) => (m < 1e-3 ? `${fmt(m * 1e6)} mg` : m < 1 ? `${fmt(m * 1000)} g` : m < 1000 ? `${fmt(m)} kg` : `${fmt(m / 1000, 1)} tonnes`);
      wTag.set(load > 2.05 ? `weight: ${fmt(load)}× too much` : 'its weight');
      s.read('a', `${metres(0.005 * f)} long, weighs ${mass(kg)}`); s.read('b', `Its legs can hold ${mass(kg / load)}`); s.read('c', load > 1.02 ? 'The legs give way' : load > 0.5 ? 'It can barely stand' : `Stands, with strength for ${fmt(1 / load, load > 0.1 ? 1 : 0)}× its weight`);
    },
  };
}
