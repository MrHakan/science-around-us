// Water pushes harder the deeper you go. Three scenes: a block (or a hollow hull) in a tank with
// real densities, a diver's ear, and a submarine that takes on ballast.
import { fmt, clamp } from '../kit.js';
import { water, person } from '../sim/props.js';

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
    ear: { from: [0.8, 1.2, 11.2], at: [-0.7, -1.7, 0] },
    drum: { from: [1.7, -0.5, 5], at: [0.5, -1.5, 0] },
    sub: { from: [5, 2.4, 12.5], at: [0, -1.9, 0] },
    ballast: { from: [2.4, 0.9, 9.4], at: [0, -0.9, 0] },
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
  readouts: { a: 'Average density', b: 'Under water', c: 'Weight', d: 'Buoyancy', e: 'Pressure at the base' },
  notes: {
    block: { title: 'Weight', text: 'Gravity pulls on all of its mass. Drag the block under water and let go to feel the difference.' },
    under: { title: 'The push from below', text: 'Water pushes on every side, but hardest on the bottom, because the bottom is deepest.' },
    drum: { title: 'The eardrum', text: 'A thin skin that closes the ear canal. Water pushes from outside, trapped air from inside.' },
    tank: { title: 'Ballast tank', text: 'Full of air the submarine floats. Let water in and it gets heavier without getting bigger.' },
  },
  anchors: ['side', 'pocket', 'tube', 'canal', 'subTop', 'subBottom'],

  build(s) {
    const { p } = s;
    const scenes = { block: tank(s), ear: ear(s), sub: submarine(s) };
    s.ground(-4.62);
    const mat = (v) => () => { s.set('mode', 'block'); s.set('density', v); if (v !== 7850) s.set('hollow', false); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, hollow: () => scenes.block.shape(), density: () => scenes.block.shape()  },
      act: { cork: mat(240), oak: mat(700), ice: mat(917), steel: mat(7850), equalise() { s.set('mode', 'ear'); scenes.ear.open(); }, reset() { s.set('mode', 'block'); s.set('hollow', false); s.set('density', 700); s.set('fluid', 1000); scenes.block.start(); } },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
    };
  },
};

// ---------- a block or hull in a tank ----------

function tank(s) {
  const { p } = s, root = s.add(s.group());
  const W = 7, D = 4, H = 4.5;
  root.add(s.box(W + 0.3, 0.12, D + 0.3, 'wood', { at: [0, -H - 0.06, 0] }));
  const wet = water(s, { w: W, d: D, h: H - 0.02 });
  root.add(wet);
  // Glass walls end a little above the water line.
  for (const [w, d, x, z] of [[W, 0.05, 0, -D / 2], [0.05, D, -W / 2, 0], [0.05, D, W / 2, 0]]) root.add(s.box(w, H + 0.7, d, 'glass', { at: [x, -H / 2 + 0.35, z], opacity: 0.16 }));

  const body = s.group(); root.add(body);
  const solid = s.box(1, 1, 1, 'wood', { r: 0.04 });
  solid.material = solid.material.clone();
  // A hollow hull of 12 m³ made from the same 7850 kg of steel (one cubic metre).
  const hull = s.group(s.box(3, 0.08, 2, 'steel', { at: [0, -0.96, 0] }), s.box(3, 2, 0.08, 'steel', { at: [0, 0, -0.96] }), s.box(3, 2, 0.08, 'steel', { at: [0, 0, 0.96] }), s.box(0.08, 2, 1.9, 'steel', { at: [-1.46, 0, 0] }), s.box(0.08, 2, 1.9, 'steel', { at: [1.46, 0, 0] }), s.box(3.12, 0.1, 0.16, 'accent', { at: [0, 1, 0.98] }), s.box(3.12, 0.1, 0.16, 'accent', { at: [0, 1, -0.98] }));
  body.add(solid, hull);
  s.drag(body, { plane: 'xy', onMove(v) { y = clamp(v.y, -H + half(), 1.6); vy = 0; held = true; }, onEnd() { held = false; } });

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
  let y = 0.6, vy = 0, held = false, clock = 0, splash = 0;
  const LOOK = [[600, 'sand'], [900, 'wood'], [1000, 'ice'], [1900, 'darkwood'], [3500, 'stone'], [8001, 'steel']];
  return {
    root,
    start() { y = p.hollow ? 1.1 : 0.7; vy = 0; },
    shape() {
      solid.visible = !p.hollow; hull.visible = p.hollow;
      solid.material.color.copy(s.tone(LOOK.find(([d]) => p.density < d)[1]));
      y = Math.max(y, -H + half());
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
          if (y < -H + h) { y = -H + h; vy = Math.max(0, -vy * 0.15); }
        }
      }
      splash += ((Math.abs(vy) * (sub > 0 && sub < 1 ? 1 : 0)) - splash) * Math.min(1, dt * 3);
      body.position.y = y;
      wet.set((x, z) => { const r = Math.hypot(x, z); return 0.012 * Math.sin(x * 2 + t * 1.6) + 0.07 * clamp(splash, 0, 1.4) * Math.sin(r * 4 - t * 7) * Math.exp(-r * 0.35); });
      // Both arrows share one scale, so their lengths can be compared.
      const k = 1.7 / Math.max(W1, rho * G * A * 2 * h * 0.15, B);
      const f = p.hollow ? 1.02 : 0.52;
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
      s.read('a', `${fmt(m / (A * 2 * h), 0)} kg/m³ (water: ${rho})`); s.read('b', `${fmt(sub * 100, 0)} %`); s.read('c', `${fmt(W1 / 1000, 1)} kN`); s.read('d', `${fmt(B / 1000, 1)} kN`); s.read('e', `${fmt((rho * G * Math.max(0, h - y)) / 1000, 1)} kPa more than the air`);
    },
  };
}

// ---------- the ear of a diver ----------

function ear(s) {
  const { p } = s, root = s.add(s.group());
  const rand = s.rng(5);
  // Cut through the side of the head, much enlarged: canal on the left, middle ear on the right.
  const flesh = 'skin', cy = -1.5;
  const slab = (outline, name, depth, z) => { const m = s.extrude(outline, depth, name, { at: [0, 0, z] }); root.add(m); return m; };
  slab([[-1.9, 0.3], [3.4, 0.3], [3.4, -4.4], [-1.9, -4.4], [-1.9, -2.1], [0.55, -2.05], [0.62, -2.5], [1.5, -2.55], [2.2, -3.5], [2.45, -3.4], [1.95, -2.4], [2.05, -1.2], [1.6, -0.75], [0.75, -0.7], [0.55, -0.95], [-1.9, -0.9]], flesh, 0.9, -0.25);
  root.add(s.box(5.3, 4.7, 0.12, 'pink', { at: [0.75, -2.05, -0.76] }));
  // The outside of the ear.
  root.add(s.tube([[-1.9, -0.7, 0], [-2.5, 0.1, 0.1], [-2.9, -0.6, 0.1], [-2.75, -1.6, 0.1], [-2.35, -2.5, 0.05], [-1.95, -2.35, 0]], 0.2, flesh));
  const sea = s.box(1, 1.12, 0.9, 'water', { opacity: 0.5, cast: false }); root.add(sea);
  const air = s.box(1.3, 1.6, 0.85, 'sky', { opacity: 0.28, cast: false, at: [1.35, -1.62, -0.25] }); root.add(air);
  const drum = s.surface(1, 14, 0.08, 1.2, 'red', { cast: true }); root.add(drum);
  const drops = s.many('ball', 90, 'water', { r: 0.05 }), gas = s.many('ball', 46, 'white', { r: 0.055 });
  root.add(drops.mesh, gas.mesh);
  const D = Array.from({ length: 90 }, () => [rand(), rand(), rand(), rand() * 6]), Q = Array.from({ length: 46 }, () => ({ x: rand(), y: rand(), z: rand(), v: [rand.gauss(), rand.gauss(), rand.gauss()] }));
  // A small diver and a depth scale to the left.
  const col = water(s, { w: 1.5, d: 1.1, h: 4.4, nx: 8, nz: 6 }); col.position.set(-4.6, 0, 0); root.add(col);
  const diver = person(s, { h: 0.7, shirt: 'orange' }); root.add(diver);
  const plugTube = s.ball(0.17, 'red', { at: [1.98, -2.98, -0.2] }); root.add(plugTube);
  const pushIn = [0, 1, 2].map(() => { const a = s.arrow('physics', { r: 0.05 }); root.add(a); return a; });
  s.anchor('canal', [-0.9, -1.4, 0.2]); s.anchor('drum', () => [0.58 + bulge * 0.4, cy, 0.2]); s.anchor('pocket', [1.4, -1.3, 0.2]); s.anchor('tube', [2.05, -3, 0.2]);
  s.label('outside water', () => root.visible && [-1.2, -0.95, 0.3], { side: 'top', plain: true });
  s.label('trapped air', () => root.visible && [1.4, -0.8, 0.3], { side: 'top', plain: true });
  let inside = 0, bulge = 0, opening = 0, clock = 0; // pressures in metres of water above the surface value
  return {
    root,
    start() { inside = p.depth; bulge = 0; },
    open() { opening = 1.6; },
    update(dt, t) {
      opening = Math.max(0, opening - dt);
      if (opening > 0) inside += (p.depth - inside) * Math.min(1, dt * 3.5);
      else if (inside > p.depth) inside += (p.depth - inside) * Math.min(1, dt * 2); // rising: air slips out by itself
      const gap = p.depth - inside;
      bulge += (clamp(gap / 5, 0, 1) - bulge) * Math.min(1, dt * 8);
      const at = (u) => 0.58 + bulge * 0.42 * (1 - (2 * u - 1) ** 2);
      drum.set(() => 0);
      const g = drum.geometry.attributes.position;
      for (let i = 0; i < g.count; i++) { const row = Math.floor(i / 2), u = row / 14; g.setXYZ(i, at(u), cy - 0.56 + u * 1.12, i % 2 ? 0.2 : -0.7); }
      drum.geometry.computeVertexNormals(); g.needsUpdate = true;
      drum.material.color.copy(s.tone('skin')).lerp(s.tone('red'), 0.25 + 0.75 * bulge);
      const wetIn = p.depth > 0.05;
      sea.visible = wetIn; sea.scale.x = 2.5; sea.position.set(-0.68, cy, -0.25);
      // Water hardly squeezes, so it carries the pressure to the drum; the arrows show how much.
      for (let i = 0; i < 90; i++) { const [a, b, c, d] = D[i]; if (wetIn) drops.at(i, -1.85 + a * 2.35 + Math.sin(t * 2 + d) * 0.03, cy - 0.48 + b * 0.96, -0.62 + c * 0.75); else drops.hide(i); }
      drops.done();
      for (let i = 0; i < 46; i++) {
        const q = Q[i]; ['x', 'y', 'z'].forEach((k, j) => { q[k] += q.v[j] * dt * 1.1; if (q[k] < 0) { q[k] = 0; q.v[j] = Math.abs(q.v[j]); } if (q[k] > 1) { q[k] = 1; q.v[j] = -Math.abs(q.v[j]); } });
        const u = 0.08 + q.y * 0.84, left = (Math.abs(u - 0.5) < 0.42 ? at(clamp((u - 0.12) / 0.72, 0, 1)) : 0.7) + 0.1;
        gas.at(i, left + q.x * (1.92 - left), -2.42 + u * 1.65, -0.6 + q.z * 0.7);
      }
      gas.done();
      plugTube.scale.setScalar(opening > 0 ? 0.001 : 1);
      pushIn.forEach((a, i) => { const y = cy - 0.36 + i * 0.36; a.set([at(0.2 + i * 0.3) - 0.12 - gap * 0.16, y, 0.15], [at(0.2 + i * 0.3) - 0.04, y, 0.15]); });
      const dy = -0.55 - p.depth * 0.34;
      diver.position.set(-4.6, dy - 0.2 + (p.depth < 0.1 ? 0.35 : 0), 0); diver.rotation.set(0, Math.PI / 2, 0); diver.walk(t * 3, 0.35);
      col.set((x) => 0.03 * Math.sin(x * 4 + t * 2));
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(p.depth, 1)} m deep`); s.read('b', `Water outside: ${fmt(101 + p.depth * 10, 0)} kPa`); s.read('c', `Air inside: ${fmt(101 + inside * 10, 0)} kPa`); s.read('d', gap < 0.3 ? 'Eardrum relaxed' : gap < 1.5 ? 'You feel fullness' : 'It hurts: stop and equalise'); s.read('e', `Push on the drum: ${fmt(gap * 10 * 0.055, 1)} N`);
    },
  };
}

// ---------- a submarine ----------

function submarine(s) {
  const { p } = s, root = s.add(s.group());
  const sea = water(s, { w: 9, d: 4.4, h: 4.5, name: 'water' }); root.add(sea);
  root.add(s.box(9.1, 0.14, 4.5, 'sand', { at: [0, -4.55, 0] }));
  for (const [x, z, r, q] of [[-3.4, -1.2, 0.5, 1], [3.2, 0.9, 0.35, 2], [2.6, -1.5, 0.6, 4]]) root.add(s.blob(r, 'rock', { flat: true, seg: 2, seed: q, bump: 0.3, at: [x, -4.45, z] }));
  const sub = s.group(); root.add(sub);
  // Pressure hull (crew) inside an outer hull; the ballast tanks sit between them, open to view.
  const shell = s.capsule(0.62, 2.9, 'accent', { rot: [0, 0, Math.PI / 2], opacity: 0.22, cast: false });
  const inner = s.capsule(0.36, 2.5, 'white', { rot: [0, 0, Math.PI / 2] });
  sub.add(shell, inner, s.box(0.7, 0.55, 0.26, 'accent', { r: 0.08, at: [0.25, 0.78, 0] }), s.cyl(0.035, 0.5, 'steel', { at: [0.3, 1.25, 0] }), s.box(0.4, 0.04, 1.5, 'accent', { at: [-1.75, 0, 0] }), s.box(0.4, 1.1, 0.05, 'accent', { at: [-1.75, 0, 0] }));
  for (const x of [-0.9, -0.3, 0.3, 0.9]) sub.add(s.cyl(0.09, 0.03, 'glass', { at: [x, 0.08, 0.36], rot: [Math.PI / 2, 0, 0] }));
  const prop = s.group(s.box(0.05, 0.75, 0.12, 'gold'), s.box(0.05, 0.12, 0.75, 'gold')); prop.position.x = -2.15; sub.add(prop);
  const rand = s.rng(3), N = 260, spots = [];
  while (spots.length < N) { const x = rand.range(-1.75, 1.75), y = rand.range(-0.56, 0.56), z = rand.range(-0.56, 0.56), r = Math.hypot(y, z); if (r > 0.43 && r < 0.55 && (Math.abs(x) < 1.5 || r < 0.5)) spots.push([x, y, z]); }
  spots.sort((a, b) => a[1] - b[1]);
  const fill = s.many('ball', N, 'water', { r: 0.075 }); sub.add(fill.mesh);
  const bubbles = s.many('ball', 40, 'foam', { r: 0.05, cast: false }); root.add(bubbles.mesh);
  const B = Array.from({ length: 40 }, () => ({ on: false, x: 0, y: 0, z: 0 }));
  const weight = s.arrow('hot', { r: 0.055 }), lift = s.arrow('good', { r: 0.055 }); root.add(weight, lift);
  s.label('weight', () => root.visible && weight.visible && weight.tip, { side: 'right', tone: 'hot' }); s.label('buoyancy', () => root.visible && lift.visible && lift.tip, { side: 'right', tone: 'good' });
  s.anchor('tank', () => [0.8, y - 0.5, 0.35]); s.anchor('subTop', () => [0.2, y + 0.55, 0.3]); s.anchor('subBottom', () => [-0.9, y - 0.6, 0.2]);
  let y = -0.2, vy = 0, now = 0, clock = 0;
  return {
    root,
    start() { y = -0.2; vy = 0; now = p.ballast; },
    update(dt, t) {
      const was = now;
      now += clamp(p.ballast - now, -28 * dt, 28 * dt);
      // Empty it weighs 88 % of the water it pushes aside when under; full, 104 %.
      const m = 0.88 + 0.0016 * now, q = clamp((0.62 - y) / 1.24, 0, 1);
      vy += ((q - m) * G * 0.55 - vy * 1.1) * dt; y += vy * dt;
      if (y < -3.85) { y = -3.85; vy = 0; }
      sub.position.set(0, y, 0); sub.rotation.z = clamp(vy * 0.09, -0.16, 0.16);
      prop.rotation.x += dt * 5;
      const n = Math.round((now / 100) * N); for (let i = 0; i < N; i++) if (i < n) fill.at(i, ...spots[i]); else fill.hide(i); fill.done();
      const venting = Math.abs(now - was) > 0.01;
      B.forEach((b, i) => { if (!b.on && venting && Math.random() < 0.25) { b.on = true; b.x = (i % 8) * 0.4 - 1.4; b.z = ((i % 3) - 1) * 0.3; b.y = now > was ? y + 0.6 : y - 0.55; } if (b.on) { b.y += dt * 1.8; b.x += Math.sin(t * 6 + i) * dt * 0.2; if (b.y > 0) b.on = false; } if (b.on) bubbles.at(i, b.x, b.y, b.z, 0.7 + (i % 4) * 0.25); else bubbles.hide(i); });
      bubbles.done();
      sea.set((x, z) => 0.05 * Math.sin(x * 1.4 + t * 1.5) + 0.03 * Math.sin(z * 2 - t));
      weight.set([1.15, y - 0.1, 0.68], [1.15, y - 0.1 - m * 1.35, 0.68]); lift.set([1.45, y - 0.1, 0.68], [1.45, y - 0.1 + Math.max(0.001, q * 1.35), 0.68]);
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(1025 * m, 0)} kg/m³ (sea: 1,025)`); s.read('b', `${fmt(q * 100, 0)} %`); s.read('c', `${fmt(m * 100, 0)} % of the full push`); s.read('d', `${fmt(q * 100, 0)} % of the full push`); s.read('e', m > 1.002 ? 'Sinking' : q < 1 ? 'Floating' : 'Rising or hovering');
    },
  };
}
