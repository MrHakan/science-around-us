// Diffusion and osmosis in five scenes: two tanks with a leaky wall between them, a blood cell cut in half,
// a litre of seawater and what the kidneys need to get rid of it, a fingertip in warm water, and salted food.
import { fmt, clamp, lerp } from '../kit.js';
import { person, vessel } from '../sim/props.js';

const ease = (x) => x * x * (3 - 2 * x), ramp = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));

export default {
  id: 'membranes',
  label: 'Two tanks of water with a leaky wall between them; the level on the salty side rises',
  shadow: 7,
  views: {
    home: { from: [1.6, 3, 7.4], at: [0, 1.5, 0] },
    cell: { from: [0.6, 3.1, 7.6], at: [0, 1.75, 0] },
    kidney: { from: [0.5, 2.5, 8.2], at: [0.1, 1.5, 0] },
    finger: { from: [4, 3.9, 5.1], at: [-0.1, 0.9, 0] },
    pad: { from: [1.4, 5.6, 4.2], at: [-0.1, 1.2, 0] },
    food: { from: [0.7, 4.3, 8.1], at: [0.15, 1.05, 0] },
    germ: { from: [1.9, 3.9, 4.9], at: [1.75, 1.6, 0] },
    slab: { from: [-1.6, 2.9, 5.2], at: [-1.75, 0.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'tank', options: [{ value: 'tank', label: 'Two tanks', view: 'home' }, { value: 'cell', label: 'Blood cell', view: 'cell' }, { value: 'drink', label: 'Drinking salt water', view: 'kidney' }, { value: 'finger', label: 'Wet fingertip', view: 'finger' }, { value: 'food', label: 'Salted food', view: 'food' }] },
    left: { label: 'Salt on the left', min: 0, max: 4, step: 0.1, value: 0.5, unit: '%', when: (p) => p.mode === 'tank' },
    right: { label: 'Salt on the right', min: 0, max: 4, step: 0.1, value: 3, unit: '%', when: (p) => p.mode === 'tank' },
    around: { label: 'Salt around the cell', min: 0, max: 4, step: 0.1, value: 0.9, unit: '%', when: (p) => p.mode === 'cell' },
    drink: { label: 'Salt in the drink', min: 0, max: 3.5, step: 0.1, value: 3.5, unit: '%', when: (p) => p.mode === 'drink' },
    mins: { label: 'Minutes in warm water', min: 0, max: 30, step: 1, value: 0, unit: 'min', when: (p) => p.mode === 'finger' },
    nerve: { label: 'Nerve is working', value: true, when: (p) => p.mode === 'finger' },
    press: { label: 'Press on wet glass', value: false, when: (p) => p.mode === 'finger' },
    salt: { label: 'Salt in the food', min: 0, max: 25, step: 0.5, value: 0, unit: '%', when: (p) => p.mode === 'food' },
    days: { label: 'Days in a warm kitchen', min: 0, max: 4, step: 0.1, value: 1, unit: 'days', digits: 1, when: (p) => p.mode === 'food' },
  },
  actions: { fresh: 'Fresh water (0 %)', match: 'Like blood (0.9 %)', sea: { label: 'Seawater (3.5 %)', primary: true } },
  readouts: { a: 'Salt', b: 'Water', c: 'Result' },
  notes: {
    wall: { title: 'A choosy wall', text: 'The gaps let water through but hold back the salt, much like the skin of a living cell.' },
    level: { title: 'The salty side rises', text: 'More water wanders in than out, until the higher water pushes back hard enough.' },
    skin: { title: 'The cell’s skin', text: 'Water slips through it all the time, both ways. Salt cannot.' },
    grams: { title: 'Grams of salt', text: 'Each orange cube is one gram. A litre of seawater holds about 35 of them.' },
    vessels: { title: 'Blood vessels', text: 'In warm water a nerve tells them to tighten. The fingertip loses a little volume and its skin folds.' },
    rot: { title: 'Food with bacteria', text: 'Hugely enlarged. Green rods cannot stand much salt. The violet balls are tougher.' },
    inner: { title: 'One of them, cut open', text: 'The stiff outer wall keeps its shape. The soft inner skin shrinks when water leaves.' },
  },
  anchors: ['urine', 'debt', 'person', 'fold', 'nerveCut', 'groove', 'gap', 'beads', 'tough', 'outflow'],

  build(s) {
    const { p } = s;
    s.ground(-0.02);
    const scenes = { tank: tank(s), cell: blood(s), drink: drink(s), finger: finger(s), food: food(s) };
    const water = (v) => () => { if (p.mode === 'drink') s.set('drink', v); else if (p.mode === 'tank') { s.set('left', v); s.set('right', 0.9); } else { s.set('mode', 'cell'); s.set('around', v); } };
    let tick = 1;
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; tick = 1; } },
      act: { fresh: water(0), match: water(0.9), sea: water(3.5) },
      update(dt, t) { const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
    };
  },
};

// ---------- 1. two tanks ----------

function tank(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(5), W = 2.15, D = 1.2, H0 = 1.65, TOP = 3.1, N = 240, M = 40;
  const pane = (w, h, d, at) => root.add(s.box(w, h, d, 'glass', { opacity: 0.18, at, cast: false }));
  pane(2 * W + 0.1, TOP, 0.05, [0, TOP / 2, -D / 2 - 0.03]); pane(2 * W + 0.1, TOP, 0.05, [0, TOP / 2, D / 2 + 0.03]); for (const x of [-1, 1]) pane(0.05, TOP, D + 0.1, [x * (W + 0.05), TOP / 2, 0]);
  root.add(s.box(2 * W + 0.3, 0.1, D + 0.25, 'stone', { at: [0, -0.02, 0], r: 0.03 }));
  // The wall: a double sheet of balls with gaps for the water.
  const NY = 22, NZ = 9, gapAt = (j, k) => j % 4 === 2 && k % 3 === 1, beads = s.many('ball', NY * NZ * 2, 'gold', { r: 0.075, seg: 2 }); root.add(beads.mesh);
  let n = 0; for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) for (const x of [-0.06, 0.06]) { if (gapAt(j, k)) beads.hide(n++); else beads.at(n++, x, 0.1 + j * 0.14, -D / 2 + 0.05 + k * 0.137); } beads.done();
  const gaps = []; for (let j = 2; j < NY; j += 4) for (let k = 1; k < NZ; k += 3) gaps.push([0.1 + j * 0.14, -D / 2 + 0.05 + k * 0.137]);
  const body = [-1, 1].map((x) => { const b = s.box(W - 0.12, 1, D - 0.02, 'water', { opacity: 0.22, cast: false, at: [x * (W / 2 + 0.05), 0.5, 0] }); b.renderOrder = 6; root.add(b); return b; });
  const water = s.many('ball', N, 'blue', { r: 0.05, seg: 1, cast: false }), salt = s.many('ball', 2 * M, 'orange', { r: 0.085, seg: 2, cast: false }); root.add(water.mesh, salt.mesh);
  const spot = (side) => [side * rand.range(0.2, W - 0.1), rand(), rand.range(-D / 2 + 0.08, D / 2 - 0.08)], go = () => [rand.gauss() * 0.7, rand.gauss() * 0.5, rand.gauss() * 0.5];
  const drops = Array.from({ length: N }, (_, i) => ({ side: i % 2 ? 1 : -1, x: spot(i % 2 ? 1 : -1), v: go(), to: null })), grains = Array.from({ length: 2 * M }, (_, i) => ({ x: spot(i < M ? -1 : 1), v: go() }));
  // Relative level on the right (1 = even). Salt pulls water over; the height difference pushes it back.
  const pull = (h) => 0.43 * (p.right / h - p.left / (2 - h)) - (2 * h - 2); let hR = 1; for (let i = 0; i < 400; i++) hR = clamp(hR + pull(hR) * 0.02, 0.3, 1.7);
  s.anchor('wall', () => root.visible && [0.08, 1.1, D / 2]); s.anchor('level', () => root.visible && [W * 0.6, hR * H0, D / 2]);
  s.label('water', () => root.visible && [drops[0].x[0], drops[0].x[1] * (drops[0].side > 0 ? hR : 2 - hR) * H0, drops[0].x[2]], { side: 'left', plain: true }); s.label('salt', () => root.visible && p.right > 0 && [grains[M].x[0], grains[M].x[1] * hR * H0, grains[M].x[2]], { side: 'right', plain: true });
  return {
    root,
    update(dt) {
      hR = clamp(hR + pull(hR) * dt * 0.45, 0.3, 1.7);
      const h = [(2 - hR) * H0, hR * H0]; body.forEach((b, i) => { b.scale.y = h[i]; b.position.y = h[i] / 2; });
      let right = 0; for (const d of drops) if (d.side > 0) right++; const want = (N * hR) / 2;
      const roam = (q, side, low) => { if (rand() < dt * 2) q.v = go(); q.x[0] += q.v[0] * dt; q.x[1] += (q.v[1] * dt) / h[side > 0 ? 1 : 0]; q.x[2] += q.v[2] * dt; const a = q.x[0] * side; if (a > W - 0.1) { q.x[0] = side * (W - 0.1); q.v[0] = -q.v[0]; } if (q.x[1] < 0.05 || q.x[1] > 0.95) { q.x[1] = clamp(q.x[1], 0.05, 0.95); q.v[1] = -q.v[1]; } if (Math.abs(q.x[2]) > D / 2 - 0.08) { q.x[2] = clamp(q.x[2], -D / 2 + 0.08, D / 2 - 0.08); q.v[2] = -q.v[2]; } if (a < low) { q.x[0] = side * low; q.v[0] = Math.abs(q.v[0]) * side; return true; } return false; };
      drops.forEach((d, i) => {
        if (d.to) { // slipping through a gap
          d.x[0] += d.to * dt * 0.9; if (d.x[0] * d.to > 0.22) { d.side = d.to; d.to = null; d.v = [d.side * 0.8, 0, 0]; d.x[1] = d.y / h[d.side > 0 ? 1 : 0]; }
        } else if (roam(d, d.side, 0.2)) {
          const over = d.side < 0 ? right < want + 1.5 : right > want - 1.5, y = d.x[1] * h[d.side > 0 ? 1 : 0];
          if (over && rand() < 0.8) { const g = gaps.filter(([gy]) => gy < Math.min(...h) - 0.05).sort((a, b) => Math.hypot(a[0] - y, a[1] - d.x[2]) - Math.hypot(b[0] - y, b[1] - d.x[2]))[0]; if (g) { d.to = -d.side; d.y = g[0]; d.x[2] = g[1]; right -= d.side; } }
        }
        water.at(i, d.x[0], d.to ? d.y : d.x[1] * h[d.side > 0 ? 1 : 0], d.x[2]);
      });
      water.done();
      grains.forEach((g, i) => { const side = i < M ? -1 : 1, on = (i % M) < Math.round((side < 0 ? p.left : p.right) * 10); roam(g, side, 0.24); if (on) salt.at(i, g.x[0], g.x[1] * h[side > 0 ? 1 : 0], g.x[2]); else salt.hide(i); }); salt.done();
    },
    read() {
      const f = pull(hR); s.read('a', `${fmt(p.left / (2 - hR), 1)} % on the left, ${fmt(p.right / hR, 1)} % on the right now`);
      s.read('b', Math.abs(f) < 0.03 ? 'Equal numbers cross both ways' : f > 0 ? 'More crosses to the right' : 'More crosses to the left'); s.read('c', Math.abs(hR - 1) < 0.02 ? 'Both levels are even' : `The ${hR > 1 ? 'right' : 'left'} side stands ${fmt(Math.abs(2 * hR - 2) * 50, 0)} % higher`);
    },
  };
}

// ---------- 2. a red blood cell, cut in half ----------

// Volume compared with normal: the part that is water follows the salt outside, the rest stays.
const SIZE = (salt) => Math.min(1.62, 0.45 + (0.55 * 0.9) / Math.max(0.05, salt));

function blood(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(12), T = s.THREE, Y = 1.75, NT = 60, NA = 44, X = 3.1, HY = 1.6;
  const g = new T.BufferGeometry(), half = new Float32Array((NT + 1) * (NA + 1) * 3), idx = []; for (let j = 0; j < NA; j++) for (let i = 0; i < NT; i++) { const q = j * (NT + 1) + i; idx.push(q, q + 1, q + NT + 1, q + 1, q + NT + 2, q + NT + 1); } g.setAttribute('position', new T.BufferAttribute(half, 3)); g.setIndex(idx);
  const fg = new T.BufferGeometry(), flat = new Float32Array((NT + 1) * 6), fidx = []; for (let i = 0; i < NT; i++) fidx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); fg.setAttribute('position', new T.BufferAttribute(flat, 3)); fg.setIndex(fidx);
  const shell = s.mesh(g, 'red', { side: 'double', rough: 0.55 }), cut = s.mesh(fg, 'pink', { side: 'double', rough: 0.9 }), rim = s.rope(2 * NT + 2, 'red', { r: 0.055 }); root.add(shell, cut, rim.bodies.mesh, rim.joints.mesh); shell.position.y = cut.position.y = Y; cut.material = cut.material.clone(); shell.material = shell.material.clone();
  // Outline at angle t from the top centre: a dented disc, blended into a ball when swollen and spiky when dried out.
  let vol = SIZE(p.around), popped = 0; const R0 = 1.75;
  const edge = (t) => { const x = Math.sin(t), sw = clamp((vol - 1) / 0.6, 0, 1), dry = clamp((1 - vol) / 0.42, 0, 1) , f = lerp(0.5 * (0.207 + 2.003 * x * x - 1.123 * x ** 4), 1, sw) * (1 - 0.28 * dry), k = R0 * lerp(1, 0.84, sw) * (1 - 0.09 * dry) * (1 + 0.075 * dry * Math.sin(t * 15) * (0.3 + 0.7 * x)); return [k * x, k * f * Math.cos(t)]; };
  const inside = (x, y) => { const t = Math.asin(clamp(Math.abs(x) / (R0 * lerp(1, 0.84, clamp((vol - 1) / 0.6, 0, 1))), 0, 1)); return Math.abs(x) < edge(Math.PI / 2)[0] && Math.abs(y) < edge(t)[1]; };
  let shown = -1;
  function shape() {
    if (Math.abs(vol - shown) < 0.002) return; shown = vol; const line = [];
    for (let j = 0; j <= NA; j++) for (let i = 0; i <= NT; i++) { const [r, y] = edge((i / NT) * Math.PI), a = Math.PI + (j / NA) * Math.PI, w = 1 + 0.05 * clamp((1 - vol) / 0.42, 0, 1) * Math.sin(a * 14) * Math.sin((i / NT) * Math.PI), q = (j * (NT + 1) + i) * 3; half[q] = r * w * Math.cos(a); half[q + 1] = y; half[q + 2] = r * w * Math.sin(a); }
    for (let i = 0; i <= NT; i++) { const [r, y] = edge((i / NT) * Math.PI); flat.set([-r, y, 0.005, r, y, 0.005], i * 6); line.push([r, y + Y, 0.01]); } for (let i = NT; i >= 0; i--) { const [r, y] = edge((i / NT) * Math.PI); line.push([-r, y + Y, 0.01]); }
    g.attributes.position.needsUpdate = fg.attributes.position.needsUpdate = true; g.computeVertexNormals(); fg.computeVertexNormals(); g.computeBoundingSphere(); fg.computeBoundingSphere(); rim.set(line);
  }
  shape();
  const NW = 230, NS = 190, NI = 9, water = s.many('ball', NW, 'blue', { r: 0.045, seg: 1, cast: false }), salt = s.many('ball', NS + NI, 'orange', { r: 0.072, seg: 2, cast: false }), hb = s.many('ball', 40, 'red', { r: 0.06, seg: 1, cast: false }); root.add(water.mesh, salt.mesh, hb.mesh);
  const go = () => [rand.gauss() * 0.8, rand.gauss() * 0.8], W = Array.from({ length: NW }, () => ({ x: rand.range(-X, X), y: rand.range(-HY, HY), v: go(), z: rand.range(0.06, 0.16) }));
  const S = Array.from({ length: NS + NI }, (_, i) => { const q = { v: go(), z: 0.14, inn: i >= NS }; do { q.x = rand.range(-X, X) * (q.inn ? 0.5 : 1); q.y = rand.range(-HY, HY); } while (inside(q.x, q.y) !== q.inn); return q; }), H = Array.from({ length: 40 }, () => ({ x: 0, y: 0, v: go(), z: 0.1, out: false }));
  const box = s.box(2 * X + 0.3, 2 * HY + 0.25, 0.9, 'water', { opacity: 0.1, cast: false, at: [0, Y, -0.6] }); root.add(box);
  const arrows = [-1, 1].map(() => { const a = s.arrow('blue', { r: 0.07 }); root.add(a); return a; }), tag = s.label('', () => root.visible && arrows[1].visible && [0, Y + 1.62, 0.2], { side: 'top', tone: 'cold' });
  s.label('salt', () => root.visible && p.around > 0 && [S[0].x, S[0].y + Y, 0.2], { side: 'top', plain: true }); s.anchor('skin', () => root.visible && [edge(1.35)[0], edge(1.35)[1] + Y, 0.05]); s.anchor('outflow', () => root.visible && [-edge(Math.PI / 2)[0] - 0.35, Y, 0.1]);
  const step = (q, dt) => { if (rand() < dt * 2) q.v = go(); q.x += q.v[0] * dt; q.y += q.v[1] * dt; if (Math.abs(q.x) > X) { q.x = clamp(q.x, -X, X); q.v[0] *= -1; } if (Math.abs(q.y) > HY) { q.y = clamp(q.y, -HY, HY); q.v[1] *= -1; } };
  return {
    root,
    update(dt) {
      const aim = SIZE(p.around), gap = aim - vol; vol += clamp(gap * 0.7, -0.16, 0.16) * dt; if (Math.abs(gap) < 0.004) vol = aim; shape();
      popped = clamp(popped + (vol > 1.6 ? dt * 0.5 : -dt), 0, 1); const pale = s.tone('white'); cut.material.color.copy(s.tone('red')).lerp(pale, 0.45 + 0.4 * popped); shell.material.color.copy(s.tone('red')).lerp(pale, 0.6 * popped);
      W.forEach((q, i) => { step(q, dt); water.at(i, q.x, q.y + Y, q.z); }); water.done();
      const n = Math.round(p.around * 47);
      S.forEach((q, i) => { const x = q.x, y = q.y; step(q, dt); if (!(popped > 0.2) && inside(q.x, q.y) !== q.inn) { q.x = x; q.y = y; q.v = go(); if (inside(x, y) !== q.inn) { if (q.inn) { q.x *= 0.9; q.y *= 0.8; } else q.y += (Math.sign(q.y) || 1) * dt * 1.5; } } if (q.inn || i < n) salt.at(i, q.x, q.y + Y, q.z); else salt.hide(i); }); salt.done();
      H.forEach((q, i) => { if (popped > 0.02) { step(q, dt); hb.at(i, q.x, q.y + Y, q.z); } else { q.x = rand.range(-1, 1); q.y = rand.range(-0.6, 0.6); hb.hide(i); } }); hb.done();
      const moving = Math.abs(gap) > 0.03 && popped < 0.1, r = edge(Math.PI / 2)[0]; arrows.forEach((a, i) => { const k = i ? 1 : -1; a.visible = moving; if (moving) { if (gap < 0) a.set([k * (r + 0.1), Y, 0.25], [k * (r + 0.85), Y, 0.25]); else a.set([k * (r + 0.9), Y, 0.25], [k * (r + 0.12), Y, 0.25]); } }); tag.set(gap < 0 ? 'water moves out' : 'water moves in');
    },
    read() {
      const gap = SIZE(p.around) - vol; s.read('a', `${fmt(p.around, 1)} % outside; the cell is built for 0.9 %`); s.read('b', popped > 0.2 ? 'Water rushed in' : Math.abs(gap) < 0.03 ? 'Equal numbers cross both ways' : gap < 0 ? 'More leaves than enters' : 'More enters than leaves');
      s.read('c', popped > 0.2 ? 'The skin tore: the cell has burst' : `${fmt(vol * 100, 0)} % of its normal size: ${vol > 1.12 ? 'swollen' : vol < 0.85 ? 'shrivelled' : 'healthy'}`);
    },
  };
}

// ---------- 3. a litre of seawater ----------

const MAXURINE = 23; // grams of salt that human kidneys can pack into one litre, at the very most

function drink(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(8), K = 1.45, R = 0.72;
  const glass = [vessel(s, { kind: 'beaker', r: R, h: 2.7, level: 0 }), vessel(s, { kind: 'beaker', r: R, h: 2.7, level: 0 })]; glass.forEach((g, i) => { g.position.x = i ? 2.35 : -2.35; if (g.liquid) g.liquid.visible = false; root.add(g); });
  const fill = (x, name, op) => { const c = s.cyl(R - 0.06, 1, name, { opacity: op, at: [x, 0.5, 0], cast: false, seg: 48 }); c.renderOrder = 6; root.add(c); return c; }, sea = fill(-2.35, 'water', 0.45), wee = fill(2.35, 'yellow', 0.5), debt = fill(2.35, 'red', 0.45); sea.scale.y = K; sea.position.y = 0.06 + K / 2;
  const who = person(s, { h: 2.7, shirt: 'teal' }); who.position.set(0, 0, 0); root.add(who);
  const cubes = s.many(new s.THREE.BoxGeometry(0.13, 0.13, 0.13), 70, 'orange', { rough: 0.4 }), q = new s.THREE.Quaternion(), C = Array.from({ length: 35 }, (_, i) => ({ a: i * 2.4, r: (R - 0.2) * Math.sqrt((i + 0.5) / 35), f: rand(), w: rand() * 6 })); root.add(cubes.mesh);
  const a1 = s.arrow('blue', { r: 0.06 }), a2 = s.arrow('yellow', { r: 0.06 }); root.add(a1, a2); a1.set([-1.45, 1.9, 0], [-0.6, 1.9, 0]); a2.set([0.6, 1.2, 0], [1.45, 1.2, 0]);
  let need = 0; const goal = () => (p.drink * 10) / MAXURINE;
  s.label('1 litre in', () => root.visible && [-2.35, 0.06 + K, 0.7], { side: 'left', plain: true }); s.label('urine out', () => root.visible && need > 0.15 && [2.35 + R, 0.06 + Math.min(1, need) * K * 0.5, 0.2], { side: 'right', plain: true }); const more = s.label('from your body', () => root.visible && need > 1.06 && [2.35 + R, 0.06 + ((1 + need) / 2) * K, 0.2], { side: 'right', tone: 'bad' });
  s.anchor('grams', () => root.visible && [-2.6, 0.75, R - 0.1]); s.anchor('urine', () => root.visible && need > 0.1 && [2.1, 0.06 + Math.min(1, need) * K * 0.6, R - 0.08]); s.anchor('debt', () => root.visible && need > 1.05 && [2.1, 0.06 + ((1 + need) / 2) * K, R - 0.08]); s.anchor('person', () => root.visible && [0.12, 1.55, 0.3]);
  return {
    root,
    update(dt, t) {
      need += (goal() - need) * Math.min(1, dt * 1.6); const low = Math.min(1, need) * K, up = Math.max(0, need - 1) * K, n = Math.round(p.drink * 10);
      wee.visible = low > 0.02; wee.scale.y = Math.max(0.01, low); wee.position.y = 0.06 + low / 2; debt.visible = up > 0.02; debt.scale.y = Math.max(0.01, up); debt.position.y = 0.06 + K + up / 2;
      C.forEach((c, i) => { const y = (c.f + 0.02 * Math.sin(t + c.w)) * 0.86 + 0.07, x = c.r * Math.cos(c.a + t * 0.15), z = c.r * Math.sin(c.a + t * 0.15); q.setFromEuler(new s.THREE.Euler(c.w + t * 0.3, c.w * 2, t * 0.2)); if (i < n) { cubes.turn(i, -2.35 + x, 0.06 + y * K, z, 1, q); if (need > 0.05) cubes.turn(35 + i, 2.35 + x, 0.06 + y * need * K, z, 1, q); else cubes.hide(35 + i); } else { cubes.hide(i); cubes.hide(35 + i); } }); cubes.done();
      who.joints.body.scale.z = 1 + 0.015 * Math.sin(t * 1.6);
    },
    read() { const g = goal(), net = 1 - g; s.read('a', `${fmt(p.drink * 10, 0)} grams in the litre you drink`); s.read('b', `At least ${fmt(g, 1)} litres of urine to carry it out`); s.read('c', Math.abs(net) < 0.04 ? 'You gain nothing' : net > 0 ? `You keep up to ${fmt(net, 1)} litres` : `Your body loses ${fmt(-net, 1)} litres`); },
  };
}

// ---------- 4. a fingertip in warm water ----------

function finger(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, NU = 96, NA = 132, X0 = 1.35, LEN = 3.5, CY = 0.98;
  const g = new T.BufferGeometry(), pos = new Float32Array((NU + 1) * (NA + 1) * 3), col = new Float32Array(pos.length), idx = []; for (let j = 0; j < NU; j++) for (let i = 0; i < NA; i++) { const q = j * (NA + 1) + i; idx.push(q, q + NA + 1, q + 1, q + 1, q + NA + 1, q + NA + 2); } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
  // Cut face: rings from the middle to the skin, coloured as bone, soft pulp and skin.
  const FR = [0, 0.5, 0.86, 0.861, 0.955, 0.956, 1], fg = new T.BufferGeometry(), fp = new Float32Array(FR.length * (NA + 1) * 3), fc = new Float32Array(fp.length), fi = []; for (let j = 0; j < FR.length - 1; j++) for (let i = 0; i < NA; i++) { const q = j * (NA + 1) + i; fi.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); } fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fc, 3)); fg.setIndex(fi);
  const tone = (n, w = 0) => s.tone(n).lerp(s.tone('white'), w), skin = tone('skin', 0.15), deep = skin.clone().multiplyScalar(0.55), wet = tone('blue', 0.25), pulp = tone('pink', 0.45), derm = tone('pink', 0.1), outer = tone('skin', 0.45), pale = tone('skin', 0.6), C = new T.Color();
  FR.forEach((f, j) => { const c = j <= 2 ? pulp : j <= 4 ? derm : outer; for (let i = 0; i <= NA; i++) c.toArray(fc, (j * (NA + 1) + i) * 3); });
  root.add(s.mesh(g, '#ffffff', { vertexColors: true, side: 'double', rough: 0.7 }), s.mesh(fg, '#ffffff', { vertexColors: true, side: 'double', rough: 0.9 }));
  root.add(s.cyl(0.3, 0.06, 'bone', { rot: [0, 0, Math.PI / 2], at: [X0 + 0.02, CY - 0.18, 0] }), s.ball(0.62, 'bone', { at: [-1.35, CY - 0.36, 0], rough: 0.25 })); root.children[3].scale.set(1.05, 0.52, 1.02);
  // Three blood vessels and a nerve stick out of the cut like cables.
  const pipes = [[0.33, -0.36], [0.47, 0.02], [0.33, 0.4]].map(([y, z]) => { const v = s.cyl(1, 0.75, 'red', { rot: [0, 0, Math.PI / 2], at: [X0 + 0.33, CY + y, z], seg: 28 }); root.add(v); return v; });
  const nerve = s.cyl(0.075, 0.95, 'yellow', { rot: [0, 0, Math.PI / 2], at: [X0 + 0.42, CY + 0.13, 0.62] }), stump = s.cyl(0.075, 0.3, 'grey', { rot: [0, 0, Math.PI / 2], at: [X0 + 0.12, CY + 0.13, 0.62] }), loose = s.cyl(0.075, 0.42, 'yellow', { rot: [0, 0, Math.PI / 2 - 0.35], at: [X0 + 0.72, CY + 0.02, 0.7] }), spark = s.glow('yellow', 0.55, { opacity: 0.9 }); root.add(nerve, stump, loose, spark);
  const bath = s.box(LEN + 0.7, 1.5, 2.7, 'water', { opacity: 0.16, cast: false, r: 0.05, at: [-0.7, 0.75, 0] }); bath.renderOrder = 6; root.add(bath);
  const plate = s.box(3.6, 0.09, 2.3, 'glass', { opacity: 0.25, cast: false }); plate.renderOrder = 8; root.add(plate);
  const beads = s.many('ball', 40, 'blue', { r: 0.045, seg: 1, cast: false }); root.add(beads.mesh);
  const wrinkle = () => (p.nerve ? ramp(p.mins, 3, 28) : 0), LINES = [-0.86, -0.56, -0.27, 0.03, 0.31, 0.6, 0.9], swerve = (k, x) => 0.09 * Math.sin(x * 2.1 + k * 1.9) + 0.05 * Math.sin(x * 4.3 + k * 4);
  const plan = (x, a, w) => { // half-width, how deep the skin folds here (0–1), and the point itself
    const u = clamp((x + LEN - X0 - 1.15) / -1.15, 0, 1), cap = Math.sqrt(Math.max(0, 1 - u ** 2.3)), top = Math.max(0, Math.cos(a)), side = a; let v = 0; if (top > 0) for (let k = 0; k < 7; k++) { const d = (side - LINES[k] * 1.25 - swerve(k, x)) / 0.085; v = Math.max(v, Math.exp(-d * d)); }
    const reach = ramp(X0 - x, 0.05, 0.5) * 0.75 + 0.25, fold = v * w * Math.min(1, top * 1.6) * reach * (0.35 + 0.65 * cap), slack = 0.045 * w * top;
    const r = cap * (1 - slack) - 0.15 * fold; return [Math.sin(a) * r * 0.98, CY + Math.cos(a) * r * (a > -1.57 && a < 1.57 ? 0.86 : 0.78), fold];
  };
  let was = '';
  function shape(w, down) {
    const key = `${w.toFixed(3)}|${down.toFixed(2)}`; if (key === was) return; was = key; const lid = CY + 0.86 - 0.17 * down - 0.02 * w;
    for (let j = 0; j <= NU; j++) { const x = X0 - LEN * (1 - (1 - j / NU) ** 1.35); for (let i = 0; i <= NA; i++) { const a = -Math.PI + (i / NA) * 2 * Math.PI, [z, y0, fold] = plan(x, a, w), touch = down > 0.05 && y0 > lid - 0.035, y = Math.min(y0, lid), q = (j * (NA + 1) + i) * 3; pos[q] = x; pos[q + 1] = y; pos[q + 2] = z; C.copy(skin).lerp(deep, 0.75 * fold); if (down > 0.05 && y0 > lid - 0.2) { if (touch) C.copy(w > 0.3 ? pale : wet).lerp(w > 0.3 ? wet : skin, w > 0.3 ? 0.55 * (1 - w) : 0.35); else if (fold > 0.25 && y0 > lid - 0.2) C.copy(wet); } C.toArray(col, q); } }
    FR.forEach((f, j) => { for (let i = 0; i <= NA; i++) { const a = -Math.PI + (i / NA) * 2 * Math.PI, [z, y] = plan(X0, a, w), q = (j * (NA + 1) + i) * 3; fp[q] = X0 + 0.004; fp[q + 1] = CY + (Math.min(y, lid) - CY) * f; fp[q + 2] = z * f; } });
    for (const m of [g, fg]) { m.attributes.position.needsUpdate = true; m.attributes.color.needsUpdate = true; m.computeVertexNormals(); m.computeBoundingSphere(); } plate.position.set(-0.5, lid + 0.055 + (1 - down) * 1.1, 0);
  }
  let w = wrinkle(), down = p.press ? 1 : 0; shape(w, down);
  s.label('blood vessel', () => root.visible && !p.press && [X0 + 0.7, CY + 0.55, 0.02], { side: 'top', plain: true }); s.label('nerve', () => root.visible && [X0 + 0.95, CY + 0.02, 0.68], { side: 'right', plain: true }); s.label('bone', () => root.visible && [X0 + 0.06, CY - 0.28, 0], { side: 'bottom', plain: true }); s.label('wet glass', () => root.visible && p.press && [-2.2, plate.position.y, 1], { side: 'left', plain: true });
  s.anchor('vessels', () => root.visible && [X0 + 0.71, CY + 0.4, 0.45]); s.anchor('fold', () => root.visible && [-0.55, CY + 0.76, 0.3]); s.anchor('nerveCut', () => root.visible && [X0 + 0.4, CY + 0.13, 0.66]); s.anchor('groove', () => root.visible && [-0.6, plate.position.y + 0.02, 0.05]);
  return {
    root,
    update(dt, t) {
      w += clamp(wrinkle() - w, -0.5 * dt, 0.5 * dt); down += clamp((p.press ? 1 : 0) - down, -1.6 * dt, 1.6 * dt); shape(w, down);
      const wide = 0.125 - 0.062 * w + 0.006 * Math.sin(t * 6.5) * (1 - 0.7 * w); pipes.forEach((v, i) => v.scale.set(i === 1 ? wide * 1.15 : wide, 1, i === 1 ? wide * 1.15 : wide));
      nerve.visible = p.nerve; stump.visible = loose.visible = !p.nerve; const f = (t * 0.55) % 1; spark.visible = p.nerve && p.mins > 2; spark.position.set(X0 + 0.95 - f * 0.95, CY + 0.13, 0.7); plate.visible = down > 0.02; bath.visible = down < 0.3 && p.mins > 0;
      for (let i = 0; i < 40; i++) { const k = i % 7, u = ((i * 0.37 + t * 0.12) % 1), x = 0.7 - 2.3 * u; if (down > 0.95 && w > 0.4 && k > 0 && k < 6) { const a = LINES[k] * 1.25 + swerve(k, x), [z, y] = plan(x, a, w); beads.at(i, x, y + 0.05, z, 1.1); } else beads.hide(i); } beads.done();
    },
    read() { s.read('a', p.nerve ? 'Not the cause: it works in fresh water too' : 'Nerve cut: no orders reach the vessels'); s.read('b', p.press ? (w > 0.4 ? 'Squeezed into the folds and away' : 'Caught as a thin film: slippery') : `${fmt(p.mins, 0)} minutes in warm water`); s.read('c', w < 0.05 ? 'Vessels wide open, skin smooth' : w < 0.7 ? 'Vessels tighten, first folds' : 'Vessels narrow, skin deeply wrinkled'); },
  };
}

// ---------- 5. salted food ----------

function food(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(21), T = s.THREE, q = new T.Quaternion(), e = new T.Euler();
  const slab = s.box(3.5, 0.62, 2.3, 'lava', { r: 0.14, at: [-1.75, 0.31, 0] }); slab.material = slab.material.clone(); slab.material.color.copy(s.tone('orange').lerp(s.tone('pink'), 0.6)); root.add(slab); for (let i = 0; i < 6; i++) root.add(s.tube([[-3.2 + i * 0.55, 0.627, -1], [-3.0 + i * 0.55, 0.632, 0], [-3.2 + i * 0.55, 0.627, 1]], 0.022, 'white'));
  // Bacteria fill the surface outwards from a few starting points.
  const seeds = [[-2.7, 0.3], [-1.2, -0.4], [-0.9, 0.7], [-2.2, -0.7]], spots = []; for (let i = 0; i < 17; i++) for (let j = 0; j < 11; j++) spots.push([-3.3 + i * 0.194 + rand.range(-0.03, 0.03), -0.98 + j * 0.196 + rand.range(-0.03, 0.03)]);
  const near = (c) => spots.map((x) => [x, Math.min(...c.map(([a, b]) => Math.hypot(a - x[0], b - x[1]))) + rand() * 0.12]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  const GA = near(seeds), GB = near([[-1.8, 0.15], [-0.5, -0.1], [-3, -0.8]]), NA = 150, NB = 80, rods = s.many(new T.CapsuleGeometry(0.055, 0.13, 4, 10), NA, 'green'), cocci = s.many('ball', NB, 'violet', { r: 0.075, seg: 2 }); root.add(rods.mesh, cocci.mesh); const turn = GA.map(() => rand() * 6);
  // Growth slows as the salt rises and stops at a limit: about 10 % for ordinary spoilers, about 20 % for the toughest germs in food.
  const count = (limit, speed, max) => (p.salt >= limit ? 4 : Math.min(max, 4 * 2 ** (speed * (1 - p.salt / limit) * p.days)));
  const grains = s.many(new T.BoxGeometry(0.075, 0.075, 0.075), 130, 'white', { rough: 0.3 }), G = Array.from({ length: 130 }, () => [rand.range(-3.4, -0.1), rand.range(-1.05, 1.05), rand() * 6]), beads = s.many('ball', 46, s.tone('water').lerp(s.tone('white'), 0.45), { r: 0.1, seg: 3, rough: 0.05, cast: false, opacity: 0.8 }), B = Array.from({ length: 46 }, (_, i) => (i % 2 ? [rand.range(-3.4, -0.1), 0.62, rand.range(-1, 1.1)] : [rand.range(-3.4, -0.1), rand.range(0.08, 0.55), 1.16])); root.add(grains.mesh, beads.mesh);
  // The enlarged bacterium, cut open and tilted towards the viewer.
  const big = s.group(), A = 0.95, R = 0.62; big.position.set(1.95, 1.75, 0); big.rotation.set(0.75, 0, 0.0); root.add(big);
  const bowl = (r, a, name, wave) => { const nu = 80, nv = 12, P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 * Math.PI, f = (j / nv) * (Math.PI / 2), k = r * wave(u); P.push(Math.sign(Math.cos(u)) * a + k * Math.cos(f) * Math.cos(u), -r * 0.85 * Math.sin(f), k * Math.cos(f) * Math.sin(u)); if (i < nu && j < nv) { const o = j * (nu + 1) + i; I.push(o, o + 1, o + nu + 1, o + 1, o + nu + 2, o + nu + 1); } } const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.setIndex(I); m.computeVertexNormals(); return s.mesh(m, name, { side: 'double' }); };
  const line = (r, a, wave) => Array.from({ length: 90 }, (_, i) => { const u = (i / 90) * 2 * Math.PI; return [Math.sign(Math.cos(u)) * a + r * wave(u) * Math.cos(u), r * wave(u) * Math.sin(u)]; });
  big.add(bowl(R, A, 'leaf', () => 1), s.tube(line(R, A, () => 1).map(([x, z]) => [x, 0, z]), 0.05, 'green', { closed: true, seg: 200 }));
  const wave = (u) => 1 - 0.13 * Math.max(0, Math.sin(u * 5 + 1)) , inner = s.group(), full = s.group(), dried = s.group(), fillIn = (g, w) => { const pts = line(R - 0.08, A, w); g.add(s.extrude(pts, 0.04, s.tone('leaf').lerp(s.tone('white'), 0.6), { rot: [Math.PI / 2, 0, 0], at: [0, -0.01, 0] }), s.tube(pts.map(([x, z]) => [x, 0, z]), 0.032, 'orange', { closed: true, seg: 200 })); }; fillIn(full, () => 1); fillIn(dried, wave); inner.add(full, dried); inner.add(s.tube(Array.from({ length: 40 }, (_, i) => [-0.55 + (i / 39) * 1.1, 0.05, 0.2 * Math.sin(i * 1.1) * Math.sin((i / 39) * Math.PI)]), 0.026, 'blue', { seg: 220 })); big.add(inner);
  const NW = 150, NS = 60, water = s.many('ball', NW, 'blue', { r: 0.036, seg: 1, cast: false }), salt = s.many('ball', NS, 'orange', { r: 0.055, seg: 1, cast: false }); big.add(water.mesh, salt.mesh); const go = () => [rand.gauss() * 0.5, rand.gauss() * 0.5], BX = 1.95, BZ = 1.05;
  let k = 1; const squeeze = () => 1 - 0.4 * ramp(p.salt, 2, 20), inn = (x, z) => { const X = Math.max(0, Math.abs(x) / k - A), r = (R - 0.05) * (k < 0.97 ? 0.95 : 1); return Math.hypot(X, z / k) < r; };
  const W = Array.from({ length: NW }, () => ({ x: rand.range(-BX, BX), z: rand.range(-BZ, BZ), v: go() })), S = Array.from({ length: NS }, (_, i) => ({ x: rand.range(-BX, BX), z: (i % 2 ? 1 : -1) * rand.range(0.72, BZ), v: go() }));
  const step = (o, dt) => { if (rand() < dt * 2) o.v = go(); o.x += o.v[0] * dt; o.z += o.v[1] * dt; if (Math.abs(o.x) > BX) { o.x = clamp(o.x, -BX, BX); o.v[0] *= -1; } if (Math.abs(o.z) > BZ) { o.z = clamp(o.z, -BZ, BZ); o.v[1] *= -1; } };
  const at = (x, y, z) => big.localToWorld(new T.Vector3(x, y, z)); s.label('one bacterium', () => root.visible && at(0, 0.1, -R - 0.42), { side: 'top', plain: true }); s.label('a piece of fish', () => root.visible && [-1.9, 0.1, 1.3], { side: 'bottom', plain: true });
  s.anchor('rot', () => root.visible && [GA[0][0], 0.7, GA[0][1]]); s.anchor('inner', () => root.visible && at((A + R) * k * 0.72, 0.04, 0.3 * k)); s.anchor('gap', () => root.visible && at(A + R - 0.09, 0.03, 0.05)); s.anchor('beads', () => root.visible && [-1.4, 0.55, 1.2]); s.anchor('tough', () => root.visible && [GB[0][0], 0.72, GB[0][1]]);
  const ok = s.tone('green'), weak = s.tone('grey'), vio = s.tone('violet');
  return {
    root,
    update(dt) {
      const nA = count(10, 3.2, NA), nB = count(20, 1.7, NB), dryA = clamp((p.salt - 6) / 5, 0, 1), dryB = clamp((p.salt - 16) / 5, 0, 1), drawn = clamp(p.salt / 14, 0, 1) * clamp(0.35 + p.days / 2, 0, 1);
      for (let i = 0; i < NA; i++) if (i < Math.round(nA)) { rods.turn(i, GA[i][0], 0.69, GA[i][1], 1 - 0.32 * dryA, q.setFromEuler(e.set(Math.PI / 2, 0, turn[i]))); rods.tint(i, ok.clone().lerp(weak, dryA * 0.8)); } else rods.hide(i); rods.done();
      for (let i = 0; i < NB; i++) if (i < Math.round(nB)) cocci.at(i, GB[i][0], 0.7 + (i < nA ? 0.06 : 0), GB[i][1], 1 - 0.25 * dryB).tint(i, vio.clone().lerp(weak, dryB * 0.7)); else cocci.hide(i); cocci.done();
      G.forEach(([x, z, a], i) => { if (i < p.salt * 5.2) grains.turn(i, x, 0.655, z, 1, q.setFromEuler(e.set(0, a, 0))); else grains.hide(i); }); grains.done(); B.forEach(([x, y, z], i) => { const f = clamp(drawn * 1.5 - (i % 23) / 46, 0, 1); if (f > 0.05) beads.at(i, x, y, z, f * (0.7 + (i % 5) * 0.12)); else beads.hide(i); }); beads.done();
      k += clamp(squeeze() - k, -0.09 * dt, 0.09 * dt); inner.scale.set(k, 1, k); full.visible = k > 0.97; dried.visible = !full.visible;
      W.forEach((o, i) => { step(o, dt); water.at(i, o.x, 0.07, o.z); }); water.done(); S.forEach((o, i) => { const x = o.x, z = o.z; step(o, dt); if (inn(o.x, o.z)) { o.x = x; o.z = z; o.v = go(); if (inn(x, z)) o.z += Math.sign(o.z) * dt * 2; } if (i < p.salt * 2.4) salt.at(i, o.x, 0.09, o.z); else salt.hide(i); }); salt.done();
    },
    read() { const wet = p.salt < 3 ? 'Plenty of water free for germs' : p.salt < 10 ? 'Germs struggle to hold their water' : 'Water leaves the germs'; s.read('a', `${fmt(p.salt, 1)} % of the food’s water phase`); s.read('b', wet); const a = count(10, 3.2, NA), b = count(20, 1.7, NB); s.read('c', a > 60 ? 'Spoiled: crowded with bacteria' : p.salt >= 20 ? 'Nothing grows, but most are still alive' : a < 6 && b > 12 ? 'Common germs stopped, tough ones still grow' : a < 6 ? 'Hardly any growth' : 'Bacteria are multiplying'); },
  };
}
