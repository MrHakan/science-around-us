// Water pushes harder the deeper you go. Three scenes: a block (or a hollow hull) in a tank with
// real densities, a diver's ear, and a submarine that takes on ballast.
import { fmt, clamp } from '../kit.js';
import { water, person, submarine, fish, table } from '../sim/props.js';

const G = 9.81;
const FLUIDS = [{ value: 1000, label: 'Fresh water' }, { value: 1025, label: 'Seawater' }, { value: 1240, label: 'Dead Sea' }];

export default {
  id: 'pressure-buoyancy',
  label: 'A block floating in a glass tank, with arrows for its weight and the push of the water',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [6.5, 3.2, 12], at: [0, -1.5, 0] },
    block: { from: [3.4, 0.6, 7.6], at: [0, -1.1, 0] },
    below: { from: [3.2, -2.6, 7], at: [0, -1.2, 0] },
    floor: { from: [3.6, -2.6, 8], at: [0, -3.5, 0] },
    ear: { from: [0.8, 0.6, 12], at: [-0.95, -1.85, 0] },
    drum: { from: [0.9, -0.9, 6.2], at: [0.45, -1.55, 0] },
    sub: { from: [4.6, 1.9, 12.3], at: [0, -1.8, 0] },
    ballast: { from: [1.7, 0.5, 8.6], at: [0.1, -0.8, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'block', options: [{ value: 'block', label: 'Tank', view: 'home' }, { value: 'ear', label: 'Diver’s ear' }, { value: 'sub', label: 'Submarine' }] },
    density: { label: 'Material density', min: 100, max: 8000, step: 10, value: 700, unit: 'kg/m³', when: (p) => p.mode === 'block' && !p.hollow },
    fluid: { label: 'Fluid', value: 1000, options: FLUIDS, when: (p) => p.mode === 'block' },
    hollow: { label: 'Hollow hull (same mass)', value: false, when: (p) => p.mode === 'block' },
    push: { label: 'Show the water’s push', value: true, when: (p) => p.mode === 'block' },
    depth: { label: 'Diving depth', min: 0, max: 10, step: 0.1, value: 0, unit: 'm', digits: 1, when: (p) => p.mode === 'ear' },
    ballast: { label: 'Water in the ballast tanks', min: 0, max: 100, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'sub' },
  },
  actions: { cork: 'Cork', oak: 'Oak', ice: 'Ice', steel: 'Steel', equalise: 'Swallow (open the tube)', reset: 'Reset' },
  readouts: { a: { block: 'Average density', ear: 'Depth', sub: 'Average density' }, b: { block: 'Under water', ear: 'Water outside', sub: 'Under water' }, c: { block: 'Weight', ear: 'Air inside', sub: 'Weight' }, d: { block: 'Buoyancy', ear: 'Eardrum', sub: 'Buoyancy' }, e: { block: 'Pressure', ear: 'Extra push', sub: 'Movement' } },
  notes: {
    block: { title: 'Weight', text: 'Gravity pulls on all of its mass. Drag the block under water and let go to feel the difference.' },
    under: { title: 'The push from below', text: 'Water pushes on every side, but hardest on the bottom, because the bottom is deepest.' },
    drum: { title: 'The eardrum', text: 'A thin skin that closes the ear canal. Water pushes from outside, trapped air from inside.' },
    tank: { title: 'Ballast tank', text: 'Full of air the submarine floats. Let water in and it gets heavier without getting bigger.' },
  },
  anchors: ['side', 'pocket', 'tube', 'canal', 'subTop', 'subBottom'],

  build(s) {
    const { p } = s;
    const scenes = { block: tank(s), ear: ear(s), sub: boat(s) };
    s.ground(-4.72);
    const mat = (v) => () => { s.set('mode', 'block'); s.set('density', v); if (v !== 7850) s.set('hollow', false); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, hollow: () => scenes.block.shape(), density: () => scenes.block.shape()  },
      act: { cork: mat(240), oak: mat(700), ice: mat(917), steel: mat(7850), equalise() { s.set('mode', 'ear'); scenes.ear.open(); }, reset() { s.set('mode', 'block'); s.set('hollow', false); s.set('density', 700); s.set('fluid', 1000); scenes.block.start(); } },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
    };
  },
};

// ---------- a block or hull in a tank ----------

const SEA = '#27a3cf', DEEP = '#0d7fb4'; // clear, sunlit water: the usual blue looks grey behind glass

function tank(s) {
  const { p } = s, root = s.add(s.group());
  const W = 7, D = 4, H = 4.5;
  root.add(table(s, { w: W + 1.3, d: D + 1.2, h: 0.2, y: -H }));
  const wet = water(s, { w: W, d: D, h: H - 0.12, name: SEA, deep: DEEP, opacity: 0.56 });
  root.add(wet, s.box(W, 0.12, D, '#e6d9b8', { r: 0, tex: 'sand', at: [0, -H + 0.06, 0], cast: false }));
  // Glass walls end a little above the water line, held by a steel frame; the marks are one metre apart.
  for (const [w, d, x, z] of [[W, 0.05, 0, -D / 2], [W, 0.05, 0, D / 2], [0.05, D, -W / 2, 0], [0.05, D, W / 2, 0]]) root.add(s.box(w, H + 0.55, d, 'glass', { at: [x, -H / 2 + 0.275, z], opacity: 0.09, r: 0, cast: false }));
  for (const y of [0.56, -H + 0.03]) for (const k of [-1, 1]) root.add(s.box(0.08, 0.08, D, 'iron', { at: [(k * W) / 2, y, 0] }), ...(y > 0 && k > 0 ? [] : [s.box(W + 0.14, 0.08, 0.08, 'iron', { at: [0, y, (k * D) / 2] })])); // no rail across the front: it would cover the water line
  for (const x of [-1, 1]) for (const z of [-1, 1]) root.add(s.box(0.07, H + 0.5, 0.07, 'iron', { at: [(x * W) / 2, -H / 2 + 0.3, (z * D) / 2] }));
  for (let i = 0; i <= 4; i++) root.add(s.box(i % 2 ? 0.16 : 0.26, 0.025, 0.02, 'ink', { at: [-W / 2 + (i % 2 ? 0.13 : 0.18), -i, D / 2 + 0.045], cast: false }));

  const body = s.group(); root.add(body);
  // One block of one cubic metre for every kind of material.
  const cube = (name, opts) => { const m = s.box(1, 1, 1, name, { r: 0.045, ...opts }); body.add(m); return m; };
  const LOOK = [[600, cube('#c99b63', { tex: 'soil', texSize: 1.1 })], [900, cube('wood', { texSize: 1.4 })], [1000, s.group(cube('ice', { opacity: 0.8 }), s.blob(0.3, 'white', { bump: 0.5, seed: 4, opacity: 0.35, cast: false }))], [1900, cube('darkwood')], [3500, cube('stone', { tex: 'stone' })], [8001, cube('steel', { rough: 0.42 })]];
  LOOK.forEach(([, m]) => body.add(m));
  const hull = barge(s); body.add(hull);
  s.drag(body, { plane: 'xy', onMove(v) { y = clamp(v.y, -H + 0.12 + half(), 1.6); vy = 0; held = true; }, onEnd() { held = false; } });

  const weight = s.arrow('hot', { r: 0.06 }), lift = s.arrow('good', { r: 0.06 });
  root.add(weight, lift);
  const wTag = s.label('weight', () => root.visible && weight.visible && weight.tip, { side: 'right', tone: 'hot' });
  const lTag = s.label('buoyancy', () => root.visible && lift.visible && lift.tip, { side: 'right', tone: 'good' });
  const push = Array.from({ length: 14 }, () => { const a = s.arrow('physics', { r: 0.028 }); root.add(a); return a; });
  s.anchor('block', () => root.visible && (p.hollow ? [1.2, y + 0.7, 0.98] : [0.3, y + 0.3, 0.5]));
  s.anchor('under', () => root.visible && [p.hollow ? 0.6 : 0.2, y - half() - 0.05, 0.3]);
  s.anchor('side', () => root.visible && [half() * (p.hollow ? 1.5 : 1) + 0.2, y - half() * 0.3, 0.2]);

  const half = () => (p.hollow ? 1 : 0.5);
  const len = (depth) => 0.3 * depth / (1 + depth * 0.22); // a push arrow, shortened when very deep
  const area = () => (p.hollow ? 6 : 1);
  const mass = () => (p.hollow ? 7850 : p.density);
  const floor = -H + 0.12;
  let y = 0.6, vy = 0, held = false, clock = 0, splash = 0;
  return {
    root,
    start() { y = p.hollow ? 1.1 : 0.7; vy = 0; },
    shape() {
      const now = LOOK.find(([d]) => p.density < d)[1];
      hull.visible = p.hollow; LOOK.forEach(([, m]) => { m.visible = !p.hollow && m === now; });
      y = Math.max(y, floor + half());
    },
    update(dt, t) {
      const h = half(), A = area(), m = mass(), rho = p.fluid;
      const sub = clamp((0 - (y - h)) / (2 * h), 0, 1);
      const W1 = m * G, B = rho * G * A * 2 * h * sub;
      if (!held) {
        for (let i = 0; i < 4; i++) {
          const q = clamp((0 - (y - h)) / (2 * h), 0, 1), dq = dt / 4;
          // The block also has to move some water along with it (added mass) and rubs against it.
          const drag = (0.5 * rho * A * Math.abs(vy) * vy + 900 * A * vy) * q;
          vy += ((rho * G * A * 2 * h * q - W1 - drag) / (m + 0.5 * rho * A * 2 * h * q)) * dq;
          y += vy * dq;
          if (y < floor + h) { y = floor + h; vy = Math.max(0, -vy * 0.15); }
        }
      }
      splash += ((Math.abs(vy) * (sub > 0 && sub < 1 ? 1 : 0)) - splash) * Math.min(1, dt * 3);
      body.position.y = y;
      wet.set((x, z) => { const r = Math.hypot(x, z); return 0.012 * Math.sin(x * 2 + t * 1.6) + 0.07 * clamp(splash, 0, 1.4) * Math.sin(r * 4 - t * 7) * Math.exp(-r * 0.35); });
      // Both arrows share one scale, so their lengths can be compared.
      const k = 1.7 / Math.max(W1, rho * G * A * 2 * h * 0.15, B);
      const f = p.hollow ? 1.12 : 0.56;
      weight.set([-0.06, y, f], [-0.06, y - W1 * k, f]);
      lift.set([0.1, y - (p.hollow ? 0.9 : 0.45), f + 0.02], [0.1, y - (p.hollow ? 0.9 : 0.45) + Math.max(0.001, B * k), f + 0.02]);
      const hx = p.hollow ? 1.5 : 0.5;
      push.forEach((a, i) => {
        let from, to;
        if (i < 6) { const px = -hx * 0.8 + (i / 5) * hx * 1.6, dep = Math.max(0, h - y); from = [px, y - h - 0.05 - len(dep), 0.2]; to = [px, y - h - 0.03, 0.2]; } else {
          const side = i < 10 ? 1 : -1, py = y - h + ((((i - 6) % 4) + 0.5) / 4) * 2 * h, dep = Math.max(0, -py);
          from = [side * (hx + 0.05 + len(dep)), py, 0.2]; to = [side * (hx + 0.03), py, 0.2];
        }
        a.set(from, to); if (!p.push) a.visible = false;
      });
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(m / (A * 2 * h), 0)} kg/m³ (water: ${rho})`); s.read('b', `${fmt(sub * 100, 0)} %`); s.read('c', `${fmt(W1 / 1000, 1)} kN`); s.read('d', `${fmt(B / 1000, 1)} kN`); s.read('e', `${fmt((rho * G * Math.max(0, h - y)) / 1000, 1)} kPa at the base, on top of the air`);
    },
  };
}

/** Open steel barge, 3 × 2 × 2 m outside, 12 m³ in all: the same 7850 kg (one cubic metre) of steel as the block. */
function barge(s) {
  const T = s.THREE, g = s.group();
  const plan = (x, z, r, into = new T.Shape()) => { into.moveTo(-x + r, -z); into.lineTo(x - r, -z); into.absarc(x - r, -z + r, r, -Math.PI / 2, 0); into.lineTo(x, z - r); into.absarc(x - r, z - r, r, 0, Math.PI / 2); into.lineTo(-x + r, z); into.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI); into.lineTo(-x, -z + r); into.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5); return into; };
  const wall = (x, z, r, t, h, y, name, opts) => { const o = plan(x, z, r); o.holes.push(plan(x - t, z - t, Math.max(0.02, r - t), new T.Path())); const q = new T.ExtrudeGeometry(o, { depth: h, bevelEnabled: false, curveSegments: 10 }); q.rotateX(-Math.PI / 2); g.add(s.mesh(q, name, { at: [0, y, 0], ...opts })); };
  wall(1.5, 1, 0.22, 0.06, 1.98, -0.99, 'steel', { rough: 0.45 });
  wall(1.545, 1.045, 0.26, 0.15, 0.09, 0.93, 'accent'); // the rail around the top
  wall(1.525, 1.025, 0.24, 0.08, 0.05, 0.42, 'iron');
  const floor = new T.ExtrudeGeometry(plan(1.49, 0.99, 0.22), { depth: 0.07, bevelEnabled: false, curveSegments: 10 }); floor.rotateX(-Math.PI / 2);
  g.add(s.mesh(floor, 'steel', { at: [0, -1, 0], rough: 0.45 }));
  // Frames that stiffen the walls, floor beams, and bollards for the ropes.
  for (const x of [-1, -0.5, 0, 0.5, 1]) g.add(s.box(0.05, 1.8, 0.09, 'iron', { at: [x, -0.02, -0.9] }), s.box(0.05, 1.8, 0.09, 'iron', { at: [x, -0.02, 0.9] }), s.box(0.05, 0.1, 1.8, 'iron', { at: [x, -0.88, 0] }));
  for (const x of [-1.25, 1.25]) for (const z of [-0.95, 0.95]) g.add(s.cyl(0.045, 0.16, 'iron', { at: [x, 1.09, z] }), s.cyl(0.065, 0.03, 'iron', { at: [x, 1.17, z] }));
  return g;
}

// ---------- the ear of a diver ----------

/** The outer ear of the right side, about 2 high, seen from outside: from the bowl over the inner ridge to the rolled rim and round the back. */
function auricle(s) {
  const T = s.THREE, nu = s.low ? 60 : 120, steps = s.low ? 3 : 5, P = [], I = [], v = new T.Vector3();
  // Every 30°, from the front over the top: distance of the outline and of the inner ridge, their heights, the width of the rolled rim.
  const ring = (list) => (a) => { const n = list.length, t = ((a / (Math.PI * 2)) * n + n) % n, i = Math.floor(t), u = t - i, q = (k) => list[(i + k + n) % n]; return q(0) + 0.5 * u * (q(1) - q(-1) + u * (2 * q(-1) - 5 * q(0) + 4 * q(1) - q(2) + u * (3 * (q(0) - q(1)) + q(2) - q(-1)))); };
  const edge = ring([0.4, 0.5, 0.8, 1.08, 1.03, 0.85, 0.7, 0.65, 0.79, 0.95, 0.75, 0.46]), ridge = ring([0.29, 0.3, 0.4, 0.5, 0.53, 0.47, 0.41, 0.38, 0.37, 0.36, 0.3, 0.29]);
  const high = ring([0.17, 0.09, 0.07, 0.07, 0.12, 0.16, 0.17, 0.16, 0.14, 0.14, -0.02, 0.15]), rim = ring([0.06, 0.13, 0.17, 0.17, 0.16, 0.14, 0.12, 0.08, 0.05, 0.03, 0.02, 0.04]);
  const roll = ring([0.05, 0.09, 0.13, 0.14, 0.14, 0.13, 0.12, 0.1, 0.08, 0.07, 0.07, 0.05]), low = ring([0.06, 0.03, -0.02, -0.03, -0.02, 0, 0, 0.01, 0.05, 0.08, 0.04, 0.04]);
  const bump = (x, y, x0, y0, a, b) => Math.exp(-(((x - x0) / a) ** 2) - (((y - y0) / b) ** 2));
  const n = 14 * steps, nv = n + 1;
  for (let i = 0; i < nu; i++) {
    const a = (i / nu) * Math.PI * 2, R = edge(a), r = ridge(a), h = high(a), H = rim(a), w = roll(a), z = low(a), c = Math.cos(a), q = Math.sin(a);
    const cut = [[0.1, -0.42, 1], [0.11, -0.3, 1], [r * 0.62, -0.2], [r * 0.86, h * 0.1 - 0.05], [r, h], [r + (R - w - r) * 0.45, (h + z) / 2 - 0.01], [r + (R - w - r) * 0.85, z], [R - w * 1.02, z + (H - z) * 0.35], [R - w * 0.85, H * 0.95], [R - w * 0.4, H + 0.025], [R - w * 0.03, H * 0.6], [R - 0.02, -0.02], [R * 0.8, -0.1], [R * 0.5, -0.24], [0.24, -0.42]];
    const line = new T.CatmullRomCurve3(cut.map(([d, up, canal]) => {
      const x = 0.05 + c * d + (canal ? 0.13 : 0), y = -0.1 + q * d;
      if (!canal && up > -0.21 && d < R - w * 0.9) { // the hollow between the two arms of the ridge, and the root of the rim that runs into the bowl
        up += 0.07 * bump(x, y, -0.2, 0.62, 0.08, 0.2) - 0.09 * bump(x, y, 0.1, 0.62, 0.17, 0.13);
        const t = clamp((0.42 - x) / 0.42, 0, 1); up += 0.2 * (1 - t * 0.55) * Math.exp(-(((y - 0.13 + t * 0.08) / 0.065) ** 2)) * (x > -0.05 ? 1 : Math.exp(-(((x + 0.05) / 0.06) ** 2))) * (d < r * 0.95 ? 1 : 0.3);
      }
      return new T.Vector3(x, y, up);
    }), false, 'centripetal');
    for (let j = 0; j <= n; j++) { line.getPoint(j / n, v); P.push(v.x, v.y, v.z); }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < n; j++) { const a = i * nv + j, b = ((i + 1) % nu) * nv + j; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  return s.mesh(g, 'skin', { side: 'double', texSize: 0.5 });
}

function ear(s) {
  const { p } = s, T = s.THREE, root = s.add(s.group()), rand = s.rng(5);
  // Cut through the side of the head, much enlarged: canal on the left, middle ear on the right. All of it is drawn from
  // pairs of points on the two walls of the hollows: they give the edge of the cut and the round back of each hollow.
  const cy = -1.5, z0 = 0.2;
  const line = (pts, n = 12) => new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal').getPoints((pts.length - 1) * n).map((v) => [v.x, v.y]);
  const top = line([[-2.3, -0.82], [-1.75, -0.95], [-1.1, -0.92], [-0.5, -1.08], [0.05, -1.05], [0.58, cy + 0.56]]), bottom = line([[-2.3, -1.95], [-1.75, -1.98], [-1.1, -1.82], [-0.5, -1.96], [0.05, -2.02], [0.58, cy - 0.56]]);
  const roof = line([[0.58, cy + 0.56], [0.8, -0.72], [1.2, -0.6], [1.7, -0.72], [2.06, -1.15], [2.1, -1.75], [2.16, -2.35], [2.36, -2.95], [2.68, -3.65], [3.02, -4.42]]), base = line([[0.58, cy - 0.56], [0.76, -2.27], [1.05, -2.42], [1.36, -2.52], [1.6, -2.66], [1.76, -2.84], [1.86, -3.0], [2.06, -3.35], [2.32, -3.85], [2.58, -4.42]]);
  const pipe = (A, B, name, opts) => {
    const n = A.length, m = s.low ? 10 : 20, P = [], I = [];
    for (let i = 0; i < n; i++) { const [ax, ay] = A[i], [bx, by] = B[i], h = Math.hypot(ax - bx, ay - by) / 2, d = Math.min(h, 0.62); for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI, c = Math.cos(a); P.push((ax + bx) / 2 + ((ax - bx) / 2) * c, (ay + by) / 2 + ((ay - by) / 2) * c, z0 - Math.sin(a) * d); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    root.add(s.mesh(g, name, { side: 'double', ...opts }));
  };
  pipe(top, bottom, '#dc9680', { rough: 0.45, tex: 'skin' }); pipe(roof, base, '#c96f6c', { rough: 0.35 });
  // The flesh around them in two pieces, then thin inlays on the cut face: fat, gristle, bone.
  const slab = (outline, name, depth, z, opts) => root.add(s.extrude(outline, depth, name, { at: [0, 0, z], ...opts }));
  const off = (pts, d) => pts.map(([x, y], i) => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [x - ((by - ay) / l) * d, y + ((bx - ax) / l) * d]; });
  const from = (pts, x) => pts.filter((q) => q[0] > x), upTo = (pts, x) => pts.filter((q) => q[0] < x), flip = (pts) => [...pts].reverse();
  const crown = line([[3.75, -4.36], [4.0, -3.2], [4.05, -1.4], [3.85, 0.1], [2.6, 0.62], [0.6, 0.72], [-1.1, 0.64], [-1.86, 0.36], [-2.02, -0.3], [-2.0, -0.86]], 8), chin = line([[-2.0, -1.96], [-2.02, -2.9], [-1.84, -3.8], [-1.2, -4.34], [0.4, -4.44], [2.58, -4.42]], 8);
  const D = 1.2, flesh = '#d98e76';
  slab([...from(top, -2.0), ...roof.slice(1), ...crown], flesh, D, z0 - D / 2, { tex: 'skin' });
  slab([...flip(from(bottom, -2.0)), ...chin, ...flip(base).slice(1, -1)], flesh, D, z0 - D / 2, { tex: 'skin' });
  // Skin on the outside of the head, as a rounded band.
  root.add(s.loft(crown.filter((q) => q[0] < 0.75).map(([x, y]) => ({ at: [x, y, z0 - D / 2], r: [0.004 + 0.096 * clamp((0.75 - x) / 1.2, 0, 1), D / 2 + 0.03] })), 'skin', { steps: 1, power: 5 }), s.loft(chin.filter((q) => q[0] < 0.4).map(([x, y]) => ({ at: [x, y, z0 - D / 2], r: [0.004 + 0.096 * clamp((0.4 - x) / 1.2, 0, 1), D / 2 + 0.03] })), 'skin', { steps: 1, power: 5 }));
  const zi = z0 + 0.012, fat = '#efc98c', gristle = '#cfd9de';
  slab([...off(top, 0.13).filter(([x]) => x > -1.86 && x < -0.55), ...line([[-0.5, -0.9], [-0.62, -0.35], [-0.35, 0.2], [0.1, 0.5], [-0.5, 0.52], [-1.1, 0.48], [-1.66, 0.26], [-1.88, -0.2], [-1.88, -0.78]], 6)], fat, 0.03, zi);
  slab([...flip(off(bottom, -0.13).filter(([x]) => x > -1.86 && x < -0.55)), ...line([[-1.88, -2.2], [-1.9, -2.9], [-1.74, -3.66], [-1.15, -4.18], [-0.3, -4.26], [-0.5, -3.7], [-0.32, -3.2], [-0.72, -2.7], [-0.6, -2.12]], 6)], fat, 0.03, zi);
  slab([...off(top, 0.05).filter(([x]) => x > -1.95 && x < -0.72), ...flip(off(top, 0.24).filter(([x]) => x > -1.8 && x < -0.8))], gristle, 0.05, zi + 0.01, { rough: 0.4 });
  slab([...off(bottom, -0.05).filter(([x]) => x > -1.95 && x < -0.72), ...flip(off(bottom, -0.24).filter(([x]) => x > -1.8 && x < -0.8))], gristle, 0.05, zi + 0.01, { rough: 0.4 });
  // The bone at the side of the skull, full of small hollows, holds the inner half of the canal, the air room and the inner ear.
  const bone = { tex: 'bone', texSize: 1.2 };
  slab([...off(top, 0.09).filter(([x]) => x > -0.66), ...off(roof, 0.1).filter(([, y], i) => i > 2 && y > -2.9), ...line([[2.45, -2.92], [2.9, -3.16], [3.5, -2.85], [3.8, -2.2], [3.84, -1.1], [3.62, -0.05], [2.5, 0.44], [0.9, 0.52], [0.1, 0.42], [-0.45, 0.02], [-0.72, -0.5], [-0.66, -0.88]], 6)], 'bone', 0.05, zi, bone);
  slab([...flip(off(bottom, -0.09).filter(([x]) => x > -0.66)), ...line([[-0.66, -2.12], [-0.72, -2.5], [-0.32, -3.05], [0.5, -3.36], [1.2, -3.34], [1.62, -3.12]], 6), ...flip(off(base, -0.1).filter(([, y], i) => i > 2 && y > -3.0))], 'bone', 0.05, zi, bone);
  slab(line([[-0.16, -3.55], [0.5, -3.66], [1.2, -3.68], [1.7, -3.55], [1.95, -3.75], [2.2, -4.2], [1.2, -4.3], [0.2, -4.28], [-0.2, -4.0], [-0.16, -3.55]], 6), 'muscle', 0.04, zi, { rough: 0.5 });
  const holes = s.many('ball', 90, s.c.dark ? '#a08c66' : '#cbb58a', { r: 0.05, cast: false, rough: 0.9 }), flat = new T.Quaternion(); root.add(holes.mesh);
  for (let i = 0, k = 0; i < 90 && k < 900; k++) { const x = rand.range(-0.55, 3.7), y = rand() < 0.62 ? rand.range(-0.35, 0.36) : rand.range(-3.1, -2.62), ok = y > -1 ? x > 0 ? y > -0.42 + 0.2 * Math.abs(x - 1.2) * (x > 2 ? 0 : 1) && x < 2.2 + rand() : y < 0.2 : x > -0.4 && x < 1.3; if (ok) { const k0 = [0.5, 1][i % 2] * rand.range(0.5, 1); holes.turn(i, x, y, zi + 0.026, [k0 * 1.3, k0, 0.1], flat); i++; } }
  holes.done();
  // Inner ear in the bone: the snail that hears, the three loops that feel turning, and their nerve.
  const lilac = '#a78cc4', snail = Array.from({ length: 46 }, (_, i) => { const a = i * 0.36 + 2.6, r = 0.43 * 0.956 ** i; return { at: [3.12 + Math.cos(a) * r, -2.0 - Math.sin(a) * r, zi + 0.07 + i * 0.0045], r: 0.125 * 0.968 ** i }; });
  root.add(s.loft([{ at: [2.52, -1.42, zi + 0.04], r: 0.13 }, { at: [2.6, -1.75, zi + 0.06], r: 0.13 }, ...snail], lilac, { steps: 2, seg: 14, rough: 0.35 }));
  root.add(s.sculpt([{ ball: [2.55, -1.32, zi + 0.02], r: [0.17, 0.24, 0.13] }], lilac, { cell: 0.03, melt: 0.05, rough: 0.35 }));
  for (const [r, x, y, rot] of [[0.27, 2.78, -0.92, [0, 0.25, 0]], [0.24, 2.5, -0.9, [0, 1.15, 0]], [0.22, 2.86, -1.2, [1.2, 0.2, 0]]]) root.add(s.ring(r, 0.045, lilac, { at: [x, y, zi + 0.05], rot, rough: 0.35 }));
  root.add(s.loft([{ at: [3.2, -1.98, zi + 0.02], r: 0.08 }, { at: [3.55, -1.72, zi + 0.03], r: 0.1 }, { at: [4.0, -1.62, zi], r: 0.13 }], 'nerve', { closed: [true, true] }));
  const outer = auricle(s); outer.scale.setScalar(1.72); outer.position.set(-2.72, -1.2, 0.52); outer.rotation.set(0.04, -0.5, 0.05); root.add(outer);

  // Three tiny bones lead from the drum to the inner ear; the first one moves with the drum.
  const hammer = s.sculpt([{ limb: [[0.03, 0, 0], [0.22, 0.42, -0.02]], r: [0.035, 0.05] }, { ball: [0.27, 0.56, -0.02], r: [0.1, 0.12, 0.09] }], 'bone', { cell: 0.02, melt: 0.06 }); root.add(hammer);
  root.add(s.sculpt([{ ball: [1.05, -0.98, 0], r: [0.13, 0.1, 0.09] }, { limb: [[1.1, -1.02, 0], [1.42, -1.42, 0.02]], r: [0.06, 0.035] }, { limb: [[1.0, -0.95, 0], [1.3, -0.84, -0.06]], r: [0.05, 0.03] }], 'bone', { cell: 0.02, melt: 0.06, at: [0, 0, -0.02] }));
  root.add(s.tube([[2.02, -1.31, 0], [1.72, -1.35, 0], [1.5, -1.43, 0], [1.72, -1.51, 0], [2.02, -1.55, 0]], 0.028, 'bone'), s.box(0.04, 0.32, 0.18, 'bone', { at: [2.03, -1.43, 0] }));

  // Water in the canal: its right end is the drum itself.
  const nw = top.length - 1, face = new T.BufferGeometry(), FP = new Float32Array((nw + 1) * 9 * 3), FI = [];
  for (let i = 0; i < nw; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; FI.push(a + 1, a, a + 9, a + 1, a + 9, a + 10); }
  face.setAttribute('position', new T.BufferAttribute(FP, 3)); face.setAttribute('normal', new T.BufferAttribute(new Float32Array(FP.length).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); face.setIndex(FI);
  const sea = s.mesh(face, SEA, { opacity: 0.5, rough: 0.12, cast: false, side: 'double' }); sea.frustumCulled = false; root.add(sea);
  // The drum: a thin round skin, seen as a half disc behind the cut, with its cut edge in front.
  const rho = 7, turnN = 14, skinG = new T.BufferGeometry(), DP = new Float32Array((rho + 1) * (turnN + 1) * 3), DI = [];
  for (let i = 0; i < rho; i++) for (let j = 0; j < turnN; j++) { const a = i * (turnN + 1) + j, b = a + turnN + 1; DI.push(a, a + 1, b, a + 1, b + 1, b); }
  skinG.setAttribute('position', new T.BufferAttribute(DP, 3)); skinG.setIndex(DI); skinG.computeVertexNormals();
  const drum = s.mesh(skinG, 'skin', { side: 'double', rough: 0.35, tex: false }); drum.material = drum.material.clone(); drum.frustumCulled = false; root.add(drum);
  const rimLine = s.rope(18, 'red', { r: 0.032 }); root.add(rimLine.bodies.mesh, rimLine.joints.mesh);
  root.add(s.ring(0.56, 0.05, '#e8c3a0', { arc: Math.PI, at: [0.58, cy, z0], rot: [-Math.PI / 2, Math.PI / 2, 0] }));

  const drops = s.many('ball', 90, SEA, { r: 0.05 }), gas = s.many('ball', 46, 'white', { r: 0.055 }), fresh = s.many('ball', 9, 'white', { r: 0.055 });
  root.add(drops.mesh, gas.mesh, fresh.mesh);
  const DR = Array.from({ length: 90 }, () => [rand(), rand(), rand(), rand() * 6]), Q = Array.from({ length: 46 }, () => ({ x: rand(), y: rand(), z: rand(), v: [rand.gauss(), rand.gauss(), rand.gauss()] }));
  // A small diver in deep water to the left, with a mark for every metre.
  const X = -5.15, col = water(s, { w: 1.5, d: 1.1, h: 4.3, nx: 8, nz: 6, name: SEA, deep: DEEP, opacity: 0.56 }); col.position.set(X, 0, 0); root.add(col);
  root.add(s.box(1.5, 0.12, 1.1, '#e6d9b8', { tex: 'sand', r: 0, at: [X, -4.36, 0] }));
  for (let i = 0; i <= 10; i++) root.add(s.box(i % 5 ? 0.12 : 0.24, 0.022, 0.022, 'ink', { at: [X + 0.75 - (i % 5 ? 0.06 : 0.12), -0.33 - i * 0.34, 0.565], cast: false }));
  s.label('0 m', () => root.visible && [X + 0.78, -0.33, 0.56], { side: 'right', plain: true }); s.label('10 m', () => root.visible && [X + 0.78, -3.73, 0.56], { side: 'right', plain: true });
  const diver = diverModel(s); root.add(diver);
  // The tube to the throat is shut by its own soft walls; swallowing pulls them apart.
  const lips = [1, -1].map((k) => { const m = s.sculpt([{ ball: [0, 0, 0], r: [0.12, 0.34, 0.15], turn: [0, 0, 0.5] }, { ball: [k * 0.1, 0, -0.04], r: [0.1, 0.5, 0.17], turn: [0, 0, 0.5] }], '#bd5c5a', { cell: 0.03, melt: 0.1, rough: 0.45 }); root.add(m); return m; });
  const pushIn = [0, 1, 2].map(() => { const a = s.arrow('physics', { r: 0.05 }); root.add(a); return a; });
  s.anchor('canal', () => root.visible && [-0.9, -1.4, z0]); s.anchor('drum', () => root.visible && [0.58 + bulge * 0.4, cy, z0]); s.anchor('pocket', () => root.visible && [1.5, -1.95, z0]); s.anchor('tube', () => root.visible && [2.12, -3.02, z0 + 0.1]);
  s.label('outside water', () => root.visible && p.depth > 0.05 && [-1.0, -1.0, 0.3], { side: 'top', plain: true });
  s.label('trapped air', () => root.visible && [1.4, -0.62, 0.3], { side: 'top', plain: true });
  let inside = 0, bulge = 0, opening = 0, wide = 0, at0 = 0, clock = 0; // pressures in metres of water above the surface value
  const wall = (pts, x) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; return ay + (by - ay) * clamp((x - ax) / (bx - ax), 0, 1); };
  const tubeWay = roof.slice(-60).map((q, i) => { const b = base[base.length - 60 + i]; return [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; });
  return {
    root,
    start() { inside = p.depth; bulge = 0; },
    open() { opening = 10; at0 = p.depth; },
    update(dt, t) {
      opening = Math.abs(p.depth - at0) > 0.05 ? 0 : Math.max(0, opening - dt); // diving on, the tube is shut again
      if (opening > 0) inside += (p.depth - inside) * Math.min(1, dt * 1.6);
      else if (inside > p.depth) inside += (p.depth - inside) * Math.min(1, dt * 2); // rising: air slips out by itself
      const gap = p.depth - inside;
      bulge += (clamp(gap / 5, 0, 1) - bulge) * Math.min(1, dt * 8);
      const at = (u) => 0.58 + bulge * 0.42 * (1 - (2 * u - 1) ** 2);
      for (let i = 0, k = 0; i <= rho; i++) for (let j = 0; j <= turnN; j++) { const q = i / rho, a = (j / turnN) * Math.PI; DP[k++] = at(0.5 + q / 2); DP[k++] = cy + Math.cos(a) * q * 0.56; DP[k++] = z0 - Math.sin(a) * q * 0.56; }
      skinG.attributes.position.needsUpdate = true; skinG.computeVertexNormals();
      const tone = s.tone('skin').lerp(s.tone('red'), 0.25 + 0.75 * bulge); drum.material.color.copy(tone);
      rimLine.set(Array.from({ length: 19 }, (_, i) => [at(i / 18), cy - 0.56 + (i / 18) * 1.12, z0 + 0.01])); rimLine.tint(tone);
      hammer.position.set(at(0.5), cy, 0); hammer.rotation.z = -bulge * 0.3;
      const wetIn = p.depth > 0.05; sea.visible = wetIn;
      if (wetIn) {
        for (let i = 0, k = 0; i <= nw; i++) for (let j = 0; j <= 8; j++) { const u = j / 8, f = i === nw ? at(1 - u) : top[i][0] + (bottom[i][0] - top[i][0]) * u; FP[k++] = Math.min(f, at(1 - u)) + (i === nw ? 0 : Math.max(0, i / nw - 0.8) * 5 * (at(1 - u) - 0.58)); FP[k++] = top[i][1] + (bottom[i][1] - top[i][1]) * u; FP[k++] = z0 - 0.015; }
        face.attributes.position.needsUpdate = true;
      }
      // Water hardly squeezes, so it carries the pressure to the drum; the arrows show how much.
      for (let i = 0; i < 90; i++) { const [a, b, c, d] = DR[i], x = -1.95 + a * 2.42 + Math.sin(t * 2 + d) * 0.03, u = 2 * b - 1, hi = wall(top, x), lo = wall(bottom, x), h = (hi - lo) / 2; if (wetIn) drops.at(i, x, (hi + lo) / 2 + u * h * 0.84, z0 - 0.07 - c * 0.72 * h * Math.sqrt(1 - u * u * 0.9)); else drops.hide(i); }
      drops.done();
      for (let i = 0; i < 46; i++) {
        const q = Q[i]; ['x', 'y', 'z'].forEach((k, j) => { q[k] += q.v[j] * dt * 1.1; if (q[k] < 0) { q[k] = 0; q.v[j] = Math.abs(q.v[j]); } if (q[k] > 1) { q[k] = 1; q.v[j] = -Math.abs(q.v[j]); } });
        // An egg-shaped room, cut on the left by the drum.
        const y = -1.52 + (q.y * 2 - 1) * 0.76, w = Math.sqrt(1 - ((y + 1.52) / 0.92) ** 2), right = 1.32 + 0.66 * w, u = (y - cy + 0.56) / 1.12, left = Math.max(u > 0 && u < 1 ? at(u) + 0.09 : 0.75, 1.32 - 0.66 * w), x = left + q.x * (right - left), e = 1 - ((x - 1.32) / 0.8) ** 2 - ((y + 1.52) / 1) ** 2;
        gas.at(i, x, y, z0 - 0.08 - q.z * 0.5 * Math.sqrt(Math.max(0.02, e)));
      }
      gas.done();
      wide += ((opening > 0.15 ? 1 : 0) - wide) * Math.min(1, dt * 9);
      lips.forEach((m, i) => { const k = i ? -1 : 1; m.position.set(2.1 + k * (0.115 + wide * 0.12), -3.02 - k * (0.055 + wide * 0.06), z0 - 0.1); });
      for (let i = 0; i < 9; i++) { const u = (t * 0.9 + i / 9) % 1, [x, y] = tubeWay[Math.min(59, Math.round((1 - u) * 59))]; if (wide > 0.5) fresh.at(i, x + 0.03 * Math.sin(i * 7), y, z0 - 0.02); else fresh.hide(i); }
      fresh.done();
      pushIn.forEach((a, i) => { const y = cy - 0.36 + i * 0.36; a.set([at(0.2 + i * 0.3) - 0.12 - gap * 0.16, y, z0 + 0.06], [at(0.2 + i * 0.3) - 0.04, y, z0 + 0.06]); });
      const under = clamp(p.depth / 0.6, 0, 1), still = clamp((0.6 - p.depth) / 0.6, 0, 1);
      diver.position.set(X - 0.1, -0.33 - p.depth * 0.34 + still * 0.32, 0.1); diver.rotation.z = -0.5 * under; diver.kick(t);
      col.set((x) => 0.03 * Math.sin(x * 4 + t * 2));
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(p.depth, 1)} m`); s.read('b', `${fmt(101 + p.depth * 10, 0)} kPa`); s.read('c', `${fmt(101 + inside * 10, 0)} kPa`); s.read('d', gap < 0.3 ? 'Relaxed' : gap < 1.5 ? 'You feel fullness' : 'It hurts: stop and equalise'); s.read('e', `${fmt(gap * 10 * 0.055, 1)} N on the drum from outside`);
    },
  };
}

/** A swimmer lying face down, head to +x, centred on the ears: suit, mask, bottle and fins. .kick(t) */
function diverModel(s) {
  const who = person(s, { h: 1.1, shirt: 'black', trousers: 'black', sleeves: 'long', shoes: 'black' }), g = s.group(), J = who.joints;
  const mask = s.group(s.box(0.2, 0.11, 0.07, 'orange', { r: 0.03 }), s.box(0.16, 0.075, 0.075, 'glass', { r: 0.025, opacity: 0.8, at: [0, 0, 0.004] })); mask.position.set(0, 0.155, 0.125); J.head.add(mask);
  J.body.add(s.capsule(0.075, 0.4, 'yellow', { at: [0, 0.32, -0.2] }), s.cyl(0.03, 0.08, 'steel', { at: [0, 0.62, -0.2] }), s.tube([[0, 0.64, -0.2], [0.18, 0.7, -0.08], [0.1, 0.69, 0.14]], 0.018, 'black'));
  for (const k of ['l', 'r']) J[`${k}Shin`].add(s.extrude([[-0.05, 0], [0.05, 0], [0.1, -0.42], [-0.1, -0.42]], 0.02, 'orange', { bevel: 0.012, at: [0, -0.4, 0.04], rot: [0.25, 0, 0] }));
  who.position.y = -1.0; // the ears lie at the origin
  const lie = s.group(who); lie.rotation.set(0, Math.PI / 2, 0); const tilt = s.group(lie); tilt.rotation.z = -Math.PI / 2; g.add(tilt); g.scale.setScalar(0.62);
  who.pose({ lArm: [0.25, 0, 0.12], rArm: [0.25, 0, -0.12], head: [-0.6, 0, 0] });
  g.kick = (t) => { const a = Math.sin(t * 3.2) * 0.3; J.lLeg.rotation.x = -a; J.rLeg.rotation.x = a; J.lShin.rotation.x = 0.25 + a * 0.5; J.rShin.rotation.x = 0.25 - a * 0.5; };
  return g;
}

// ---------- a submarine ----------

function boat(s) {
  const { p } = s, T = s.THREE, root = s.add(s.group()), rand = s.rng(3);
  const sea = water(s, { w: 9, d: 4.4, h: 4.4, name: SEA, deep: DEEP, opacity: 0.56 }); root.add(sea);
  // The sea floor: rippled sand with stones and weed.
  const bed = s.surface(s.low ? 40 : 90, s.low ? 20 : 44, 9, 4.4, '#e3cf9f', { tex: 'sand', cast: false }); bed.set((x, z) => -4.36 + 0.05 * Math.sin(x * 0.9 + z * 0.6) + 0.018 * Math.sin(x * 7 + Math.sin(z * 2.2) * 1.6)); root.add(bed);
  root.add(s.box(9, 0.36, 4.4, '#d6c08f', { tex: 'sand', r: 0, at: [0, -4.54, 0] }));
  for (const [x, z, r, q] of [[-3.4, -1.2, 0.5, 1], [-2.75, -1.45, 0.28, 6], [3.2, 0.9, 0.32, 2], [2.6, -1.5, 0.6, 4], [3.35, -1.35, 0.36, 9]]) root.add(s.blob(r, 'rock', { seg: 14, seed: q, bump: 0.34, squash: [1.15, 0.72, 1], at: [x, -4.3, z] }));
  const blade = (x, z, h, k) => s.loft(Array.from({ length: 6 }, (_, i) => ({ at: [x + 0.09 * Math.sin(i * 1.3 + k), -4.42 + (i / 5) * h, z + 0.05 * Math.cos(i * 1.7 + k)], r: [0.05 * (1 - (i / 5) ** 3) + 0.004, 0.012] })), i2(k), { steps: 4, seg: 8 }), i2 = (k) => (Math.round(k) % 2 ? 'leaf' : '#7d8f3f');
  for (let i = 0; i < 16; i++) root.add(blade((i < 9 ? -2.9 : 3.0) + rand.range(-0.5, 0.5), -1.3 + rand.range(-0.35, 0.35), rand.range(0.5, 1.25), i));
  const shoal = Array.from({ length: 5 }, (_, i) => { const f = fish(s, { size: 0.3, name: i % 2 ? '#8fa7b5' : 'orange' }); root.add(f); return f; });

  // The boat, a little stouter than a real one. Its outer hull is open on this side: the ballast tanks lie between it and the crew's hull.
  const sub = s.group(), model = submarine(s, { l: 6.6 }), Y = -0.125, R = 0.235, r = 0.152, x0 = -1.03, x1 = 1.2, stout = 2.1; root.add(sub); sub.add(model);
  model.scale.y = model.scale.z = stout; model.position.y = -Y * stout;
  for (const m of model.children) if (m.isMesh) {
    const at = m.geometry.attributes.position, I = m.geometry.index, keep = [];
    for (let i = 0; i < I.count; i += 3) { const q = [0, 1, 2].map((k) => I.getX(i + k)), mid = (f) => (at[f](q[0]) + at[f](q[1]) + at[f](q[2])) / 3, x = mid('getX'), y = mid('getY') - Y, z = mid('getZ'); if (!(z > 0 && x > x0 && x < x1 && Math.hypot(y, z) < R + 0.014 && Math.atan2(y, z) < 1.25)) keep.push(...q); }
    m.geometry.setIndex(keep); m.material = m.material.clone(); m.material.side = T.DoubleSide;
  }
  const inner = s.capsule(r, x1 - x0 + 0.1, '#f1ead9', { rot: [0, 0, Math.PI / 2], at: [(x0 + x1) / 2, Y, 0], seg: 32, rough: 0.5 }); model.add(inner);
  const arc = (r0, r1, dx) => { const q = new T.Shape(); q.absarc(0, 0, r1, -Math.PI / 2, 1.2); q.absarc(0, 0, r0, 1.2, -Math.PI / 2, true); const g = new T.ExtrudeGeometry(q, { depth: dx, bevelEnabled: false, curveSegments: 24 }); g.rotateY(Math.PI / 2); g.scale(1, 1, -1); return g; };
  const walls = [x0, -0.46, 0.09, 0.64, x1 - 0.02];
  walls.forEach((x) => model.add(s.mesh(arc(r - 0.004, R + 0.002, 0.02), 'orange', { at: [x, Y, 0], side: 'double', rough: 0.55 })));
  for (let i = 1; i < 12; i++) model.add(s.ring(r + 0.003, 0.005, 'steel', { at: [x0 + (i / 12) * (x1 - x0), Y, 0], rot: [0, Math.PI / 2, 0], seg: 40 }));
  model.add(s.box(x1 - x0, 0.008, 0.012, 'orange', { at: [(x0 + x1) / 2, Y - R + 0.002, 0.004] }));
  // Water in the tanks: a jacket whose level rises. TABLE turns "how full" into a height, because the tanks are round.
  const N = 26, jacket = new T.BufferGeometry(), JP = new Float32Array(N * 4 * 3), JI = [], R1 = R - 0.006, half = (h, q) => (Math.abs(h) < q ? Math.sqrt(q * q - h * h) : 0);
  for (let i = 0; i < N - 1; i++) for (const k of [0, 2]) { const a = i * 4 + k; JI.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
  jacket.setAttribute('position', new T.BufferAttribute(JP, 3)); jacket.setIndex(JI); jacket.computeVertexNormals();
  const fill = s.mesh(jacket, SEA, { opacity: 0.72, rough: 0.12, side: 'double', cast: false }); fill.frustumCulled = false; model.add(fill);
  const TABLE = [0]; for (let i = 1; i <= 60; i++) { const h = -R1 + ((i - 0.5) / 60) * 2 * R1; TABLE.push(TABLE[i - 1] + half(h, R1) - half(h, r)); }
  const level = (q) => { const goal = q * TABLE[60]; let i = 1; while (i < 60 && TABLE[i] < goal) i++; return -R1 + ((i - 1 + (goal - TABLE[i - 1]) / (TABLE[i] - TABLE[i - 1])) / 60) * 2 * R1; };
  const pour = (q) => {
    const h = level(q), top = Math.min(1.2, Math.asin(clamp(h / R1, -1, 1)));
    for (let i = 0, k = 0; i < N; i++) { const a = -Math.PI / 2 + (i / (N - 1)) * (top + Math.PI / 2), y = Y + Math.sin(a) * R1, z = Math.cos(a) * R1, w = i / (N - 1), zi = half(h, r) + w * (Math.cos(top) * R1 - half(h, r)); for (const v of [x0 + 0.02, y, z, x1 - 0.02, y, z, x0 + 0.02, Y + Math.sin(top) * R1, zi, x1 - 0.02, Y + Math.sin(top) * R1, zi]) JP[k++] = v; }
    jacket.attributes.position.needsUpdate = true; jacket.computeVertexNormals();
  };
  const bubbles = s.many('ball', 40, 'foam', { r: 0.05, cast: false }); root.add(bubbles.mesh);
  const B = Array.from({ length: 40 }, () => ({ on: false, x: 0, y: 0, z: 0 }));
  const weight = s.arrow('hot', { r: 0.055 }), lift = s.arrow('good', { r: 0.055 }); root.add(weight, lift);
  s.label('weight', () => root.visible && weight.visible && weight.tip, { side: 'right', tone: 'hot' }); s.label('buoyancy', () => root.visible && lift.visible && lift.tip, { side: 'right', tone: 'good' });
  const H = R * stout; // half the height of the hull
  s.anchor('tank', () => root.visible && [0.62, y - 0.37, 0.36]); s.anchor('subTop', () => root.visible && [0.2, y + 0.55, 0.12]); s.anchor('subBottom', () => root.visible && [-0.9, y - H, 0.1]);
  let y = -0.2, vy = 0, now = 0, clock = 0, shown = -1;
  return {
    root,
    start() { y = -0.2; vy = 0; now = p.ballast; },
    update(dt, t) {
      const was = now;
      now += clamp(p.ballast - now, -28 * dt, 28 * dt);
      // Empty it weighs 88 % of the water it pushes aside when under; full, 104 %.
      const m = 0.88 + 0.0016 * now, q = clamp((H - y) / (2 * H), 0, 1);
      vy += ((q - m) * G * 0.55 - vy * 1.1) * dt; y += vy * dt;
      if (y < -3.75) { y = -3.75; vy = 0; }
      sub.position.set(0, y, 0); sub.rotation.z = clamp(vy * 0.09, -0.16, 0.16);
      model.spin(t * 5); model.planes(clamp(-vy * 0.5, -0.35, 0.35));
      if (now !== shown) { fill.visible = now > 0.5; if (fill.visible) pour(now / 100); shown = now; }
      const venting = Math.abs(now - was) > 0.01;
      B.forEach((b, i) => { if (!b.on && venting && Math.random() < 0.25) { b.on = true; b.x = (i % 8) * 0.44 - 1.55; b.z = ((i % 3) - 1) * 0.2; b.y = now > was ? y + H : y - H; } if (b.on) { b.y += dt * 1.8; b.x += Math.sin(t * 6 + i) * dt * 0.2; if (b.y > 0) b.on = false; } if (b.on) bubbles.at(i, b.x, b.y, b.z + (now < was ? 0.45 : 0), 0.7 + (i % 4) * 0.25); else bubbles.hide(i); });
      bubbles.done();
      shoal.forEach((f, i) => { const a = t * 0.16 + i * 0.16; f.position.set(Math.cos(a) * (3.3 - i * 0.12), -3.35 + 0.22 * Math.sin(i * 2.4) + 0.08 * Math.sin(t + i), -0.6 + Math.sin(a) * 1.1 + (i % 2) * 0.25); f.rotation.y = Math.atan2(-Math.cos(a) * 1.1, -Math.sin(a) * 3.3); f.swim(t * 1.3 + i); });
      sea.set((x, z) => 0.05 * Math.sin(x * 1.4 + t * 1.5) + 0.03 * Math.sin(z * 2 - t));
      weight.set([2.3, y - 0.1, 0.62], [2.3, y - 0.1 - m * 1.35, 0.62]); lift.set([2.62, y - 0.1, 0.6], [2.62, y - 0.1 + Math.max(0.001, q * 1.35), 0.6]);
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(1025 * m, 0)} kg/m³ (sea: 1,025)`); s.read('b', `${fmt(q * 100, 0)} %`); s.read('c', `${fmt(m * 100, 1)} % of the full push`); s.read('d', `${fmt(q * 100, 1)} % of the full push`); s.read('e', m > 1.002 ? 'Sinking' : q < 1 ? 'Floating' : m < 0.998 ? 'Rising' : 'Hovering');
    },
  };
}
