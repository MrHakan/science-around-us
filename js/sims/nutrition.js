// Four models: what is in a portion of food (weight against energy), the burning of one fat molecule with
// every atom counted, collagen with and without vitamin C, and James Lind's trial on board in 1747.
import { fmt, clamp, lerp } from '../kit.js';
import { person, vessel, cup, bloodCell } from '../sim/props.js';

// Per portion, in grams: whole weight, starch and sugar, protein, fat, fibre (US food composition tables, rounded).
const FOODS = {
  apple: { name: 'medium apple', g: 182, c: 20.7, p: 0.5, f: 0.3, b: 4.4 }, bread: { name: 'slice of white bread', g: 36, c: 17, p: 3.3, f: 1.2, b: 1 },
  cheese: { name: 'piece of cheddar', g: 30, c: 0.9, p: 7, f: 10, b: 0 }, nuts: { name: 'handful of almonds', g: 30, c: 2.7, p: 6.3, f: 15, b: 3.7 },
  oil: { name: 'tablespoon of olive oil', g: 14, c: 0, p: 0, f: 14, b: 0 }, cola: { name: 'can of cola', g: 340, c: 35, p: 0, f: 0, b: 0 },
};
const PARTS = [['c', 'starch and sugar', 'orange', 4], ['p', 'protein', 'violet', 4], ['f', 'fat', 'yellow', 9], ['b', 'fibre', 'green', 2], ['w', 'water', 'sky', 0]];
const kcalOf = (x) => PARTS.reduce((n, [k, , , e]) => n + (x[k] || 0) * e, 0);

export default {
  id: 'nutrition',
  label: 'A plate of food beside two columns that compare its weight with the energy it gives',
  shadow: 7,
  views: {
    home: { from: [1.4, 4, 11.8], at: [0.55, 1.45, 0] },
    fat: { from: [1, 2.4, 13], at: [0.5, 1.9, 0] },
    chain: { from: [-0.5, 2.5, 7.8], at: [-0.3, 2.35, 0] },
    breath: { from: [2.2, 3.2, 9.4], at: [2.9, 2.2, 0] },
    stacks: { from: [15.2, 3.6, 10], at: [14.05, 0.85, 0] },
    rope: { from: [1, 3.2, 10], at: [0, 1.55, 0] },
    strands: { from: [0.8, 3.3, 5.4], at: [0.1, 2.6, 0] },
    vesselWall: { from: [1.2, 1.9, 6.4], at: [0.1, 0.55, 0] },
    deck: { from: [1.2, 5.6, 11.4], at: [0, 0.45, 0.2] },
    pair: { from: [0.9, 2.1, 6.6], at: [0.15, 0.6, 1.2] },
  },
  params: {
    mode: { label: 'Show', value: 'plate', options: [{ value: 'plate', label: 'Food energy', view: 'home' }, { value: 'fat', label: 'Burn fat', view: 'fat' }, { value: 'rope', label: 'Vitamin C', view: 'rope' }, { value: 'trial', label: 'Lind’s trial', view: 'deck' }] },
    food: { label: 'Food', value: 'bread', options: [{ value: 'apple', label: 'Apple' }, { value: 'bread', label: 'Bread' }, { value: 'cheese', label: 'Cheese' }, { value: 'nuts', label: 'Nuts' }, { value: 'oil', label: 'Olive oil' }, { value: 'cola', label: 'Cola' }], when: (p) => p.mode === 'plate' },
    portions: { label: 'Portions', min: 1, max: 4, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'plate' },
    burned: { label: 'Fat burned', min: 0, max: 100, step: 1, value: 12, unit: '%', when: (p) => p.mode === 'fat' },
    weeks: { label: 'Weeks without fresh food', min: 0, max: 16, step: 0.5, value: 0, digits: 1, unit: 'weeks', when: (p) => p.mode === 'rope' },
    day: { label: 'Day of the trial', min: 0, max: 14, step: 0.5, value: 0, digits: 0, when: (p) => p.mode === 'trial' },
  },
  actions: { burn: { label: 'Burn it all', primary: true }, orange: 'Eat an orange a day', reset: 'Reset' },
  readouts: { a: 'Scene', b: 'Amount', c: 'Detail', d: 'In other words' },
  notes: {
    weight: { title: 'Where the weight comes from', text: 'Most fresh food is mainly water. Water weighs a lot and gives no energy.' },
    energy: { title: 'Where the energy comes from', text: 'The same portion, sorted by energy. A gram of fat counts more than twice as much as a gram of starch.' },
    molecule: { title: 'Fat', text: 'Three long chains of carbon and hydrogen on a short backbone. Your fat cells are full of these.' },
    mouth: { title: 'The way out', text: 'Carbon leaves the body as carbon dioxide, with every breath, day and night.' },
    strand: { title: 'Collagen', text: 'A rope of three strands. It is the most common protein in your body: skin, bone, gums and vessel walls.' },
    wall: { title: 'Vessel wall', text: 'Collagen fibres wrap the vessel and keep it from tearing.' },
    fruit: { title: 'Two oranges and a lemon', text: 'The daily extra for one pair. The others got cider, acid, vinegar, sea water or a spice paste.' },
  },
  anchors: ['oxygen', 'water', 'stackIn', 'stackOut', 'pin', 'leak', 'sick', 'others'],

  build(s) {
    const { p } = s;
    s.ground(-0.02);
    const scenes = { plate: plate(s), fat: burnFat(s), rope: collagen(s), trial: trial(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, food: () => scenes.plate.serve(), portions: () => scenes.plate.serve() },
      act: { burn() { s.set('mode', 'fat'); scenes.fat.run(); }, orange() { s.set('mode', 'rope'); s.set('weeks', 0); }, reset() { if (p.mode === 'plate') { s.set('food', 'bread'); s.set('portions', 1); } s.set('burned', 0); s.set('weeks', 0); s.set('day', 0); scenes.fat.stop(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. what is in a portion ----------

function plate(s) {
  const { p } = s, { root, take } = own(s);
  take(s.cyl(2, 0.12, 'wood', { at: [-2.5, 0.06, 0.2], seg: 64 }));
  take(s.lathe([[0, 0], [0.8, 0], [1.3, 0.12], [1.34, 0.16], [0.82, 0.06], [0, 0.06]], 'white', { at: [-2.5, 0.12, 0.2] }));
  const MAKE = {
    apple: () => s.group(s.blob(0.36, 'red', { bump: 0.04, squash: [1.05, 0.92, 1.05], at: [0, 0.34, 0] }), s.cyl(0.025, 0.2, 'darkwood', { at: [0.02, 0.75, 0], rot: [0, 0, 0.2] })),
    bread: () => s.extrude([[-0.42, -0.4], [0.42, -0.4], [0.42, 0.2], [0.5, 0.36], [0.36, 0.5], [-0.36, 0.5], [-0.5, 0.36], [-0.42, 0.2]], 0.13, 'sand', { rot: [-Math.PI / 2, 0, 0.2], bevel: 0.03, at: [0, 0.08, 0] }),
    cheese: () => s.extrude([[-0.45, -0.25], [0.5, 0], [-0.45, 0.25]], 0.28, 'yellow', { rot: [-Math.PI / 2, 0, 0], bevel: 0.02, at: [0, 0.16, 0] }),
    nuts: () => { const r = s.rng(4), g = s.group(); for (let i = 0; i < 15; i++) { const m = s.ball(0.1, 'brown', { seg: 14, at: [r.range(-0.32, 0.32), 0.07 + (i % 3) * 0.08, r.range(-0.3, 0.3)] }); m.scale.set(1.5, 0.7, 0.9); m.rotation.y = r() * 6; g.add(m); } return g; },
    oil: () => { const g = s.group(s.ball(0.3, 'steel', { rough: 0.4, seg: 24 }), s.capsule(0.045, 1, 'steel', { at: [0.72, 0.13, 0], rot: [0, 0, 1.4], rough: 0.4 }), s.disc(0.27, 'yellow', { at: [0, 0.1, 0], rough: 0.2 })); g.children[0].scale.set(1, 0.32, 0.8); g.children[2].scale.y = 0.8; g.position.y = 0.12; return s.group(g); },
    cola: () => s.group(s.cyl(0.26, 0.92, 'red', { at: [0, 0.5, 0] }), s.cyl(0.21, 0.05, 'steel', { top: 0.21, at: [0, 0.985, 0] }), s.cyl(0.262, 0.16, 'white', { at: [0, 0.52, 0] })),
  };
  const PLACES = [[0, 0], [0.55, 0.42], [-0.6, 0.3], [0.05, -0.62]];
  const sets = {};
  for (const [k, make] of Object.entries(MAKE)) sets[k] = PLACES.map(([x, z]) => { const m = take(s.group(make())); m.position.set(-2.5 + x * 1.1, 0.19, 0.2 + z * 1.1); return m; });
  // Two columns of equal height, split by share: what the food weighs and what its energy comes from.
  const bars = [0.75, 2.25].map((x) => { take(s.box(1.1, 0.08, 1.1, 'stone', { at: [x, 0.04, 0] })); return PARTS.map(([, , col]) => take(s.box(0.9, 1, 0.9, col))); });
  const share = bars.map(() => PARTS.map(() => 0.2));
  const mids = bars.map(() => PARTS.map(() => 1));
  PARTS.forEach(([, name], i) => s.label(name, () => root.visible && share[1][i] > 0.06 && [2.75, mids[1][i], 0.3], { side: 'right', plain: true }));
  s.label('water', () => root.visible && share[0][4] > 0.06 && [0.25, mids[0][4], 0.3], { side: 'left', plain: true });
  s.label('its weight', () => root.visible && [0.75, 3.25, 0], { side: 'top' }); s.label('its energy', () => root.visible && [2.25, 3.25, 0], { side: 'top', tone: 'hot' });
  // One cube = 25 kcal.
  const cubes = take(s.many(new s.THREE.BoxGeometry(0.3, 0.3, 0.3), 48, 'hot', { rough: 0.6 }));
  const walker = take(person(s, { h: 1.7, shirt: 'teal' })); walker.position.set(5.2, 0, -1); walker.rotation.y = -0.7;
  s.anchor('weight', () => root.visible && [0.75, Math.max(0.5, mids[0][4]), 0.46]); s.anchor('energy', () => root.visible && [2.25, 1.7, 0.46]);
  let want = null, kcal = 0;
  function serve() {
    for (const [k, list] of Object.entries(sets)) list.forEach((m, i) => { m.visible = k === p.food && i < p.portions; });
    const x = { ...FOODS[p.food] }; x.w = Math.max(0, x.g - x.c - x.p - x.f - x.b); kcal = kcalOf(x) * p.portions;
    want = [PARTS.map(([k]) => x[k] / x.g), PARTS.map(([k, , , e]) => (x[k] * e) / kcalOf(x))];
    const n = Math.round(kcal / 25); for (let i = 0; i < 48; i++) if (i < n) cubes.at(i, -0.55 + (i % 2) * 0.34, 0.16 + Math.floor(i / 4) * 0.33, 1 + (Math.floor(i / 2) % 2) * 0.34); else cubes.hide(i); cubes.done();
    const walk = kcal / 5.2;
    s.read('a', `${p.portions} × ${x.name}`); s.read('b', `${fmt(kcal)} kcal`); s.read('c', `${fmt(x.g * p.portions)} g`); s.read('d', `As much as ${fmt(walk)} min of brisk walking`);
  }
  s.label('1 cube = 25 kcal', () => root.visible && [-0.38, 0.1 + Math.ceil(Math.round(kcal / 25) / 4) * 0.33, 1.2], { side: 'top', plain: true });
  return {
    root, serve,
    update(dt, t) {
      bars.forEach((bar, j) => { let y = 0.08; bar.forEach((m, i) => { const v = share[j][i] += (want[j][i] - share[j][i]) * Math.min(1, dt * 5), h = Math.max(0.0001, v * 3); m.scale.y = h; m.position.set(0.75 + j * 1.5, y + h / 2, 0); m.visible = h > 0.012; mids[j][i] = y + h / 2; y += h; }); });
      walker.walk(t * 5.5, 0.6);
    },
  };
}

// ---------- 2. where the atoms of fat go ----------

function burnFat(s) {
  const { p } = s, { root, take } = own(s);
  // C55 H104 O6 (one common body fat) + 78 O2 → 55 CO2 + 52 H2O. Every ball is one atom.
  const rand = s.rng(8), atoms = [], K = 0.255;
  const add = (el, x, y, z, order) => atoms.push({ el, from: [x, y, z], order, fat: true });
  [18, 16, 18].forEach((n, c) => {
    const y = 3.35 - c * 1.05;
    add('C', -2.5, y, 0, 60 + c); add('O', -2.22, y - 0.17, 0, 58 + c); add('H', -2.7, y + 0.1, 0.2, 60 + c); if (c !== 1) add('H', -2.7, y + 0.1, -0.2, 60 + c); // glycerol, the backbone
    for (let i = 0; i < n; i++) {
      const x = -1.95 + i * K, up = (i % 2 ? 0.09 : -0.09); add('C', x, y + up, 0, (n - i) * 3 + c);
      if (i === 0) { add('O', x, y + 0.3, 0, n * 3 + c); continue; }
      const H = i === n - 1 ? 3 : c === 0 && (i === 8 || i === 9) ? 1 : 2; // the top chain (oleic acid) has one double bond
      for (let h = 0; h < H; h++) add('H', x + (h === 2 ? 0.2 : 0), y + up * 2.6, h === 2 ? 0 : h ? -0.17 : 0.17, (n - i) * 3 + c + h * 0.1);
    }
  });
  const count = (e) => atoms.filter((a) => a.el === e).length;
  for (let i = 0; i < 78; i++) { const a = [-4.6 + rand.range(-0.8, 0.9), 0.5 + rand() * 3.6, rand.range(-1.1, 1.1)], q = rand() * 6; for (const k of [-1, 1]) atoms.push({ el: 'O', from: [a[0] + Math.cos(q) * 0.09 * k, a[1] + Math.sin(q) * 0.09 * k, a[2]], order: 0 }); }
  atoms.nC = count('C'); atoms.nH = count('H');
  // Hand out places in the products.
  const C = atoms.filter((a) => a.el === 'C').sort((a, b) => a.order - b.order), H = atoms.filter((a) => a.el === 'H').sort((a, b) => a.order - b.order), O = [...atoms.filter((a) => a.el === 'O' && !a.fat), ...atoms.filter((a) => a.el === 'O' && a.fat)];
  let o = 0; const nw = Math.floor(H.length / 2);
  const mouth = [3.62, 3.02, 0.42], out = (i, n, a, m) => ({ a, when: (i + 0.5) / n, n: i, m });
  C.forEach((c, i) => { const w = out(i, C.length, 0, 'co2'); c.go = w; for (const k of [-1, 1]) if (O[o]) O[o++].go = { ...w, a: k }; });
  for (let i = 0; i < nw; i++) { const w = out(i, nw, 0, 'h2o'); if (O[o]) O[o++].go = w; H[i * 2].go = { ...w, a: -1 }; H[i * 2 + 1].go = { ...w, a: 1 }; }
  const LOOK = { C: ['#4a4a4c', 1], O: ['#cc3f33', 0.92], H: ['#f4f1ea', 0.62] };
  const balls = take(s.many('ball', atoms.length, 'white', { r: 0.13, seg: 2 })); atoms.forEach((a, i) => balls.tint(i, s.tone(LOOK[a.el][0])));
  const R = Array.from({ length: 60 }, () => [rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1), rand()]);
  const who = take(person(s, { h: 3.4, shirt: 'accent' })); who.position.set(4, 0, 0); who.rotation.y = 0.75;
  const glass = take(vessel(s, { kind: 'beaker', r: 0.62, h: 1.1, level: 0 })); glass.position.set(1.85, 0, 0.7);
  s.label('oxygen you breathe in', () => root.visible && p.burned < 90 && [-4.6, 4.15, 0], { side: 'top', plain: true }); s.label('one fat molecule', () => root.visible && p.burned < 60 && [-0.2, 3.8, 0], { side: 'top' });
  s.label('water', () => root.visible && p.burned > 5 && [1.85, 0.1, 1.3], { side: 'bottom', plain: true }); s.label('carbon dioxide', () => root.visible && p.burned > 5 && [5, 4.35, 0.6], { side: 'top', plain: true });
  // The same sum in kilograms: 10 kg of fat need 29 kg of oxygen and give 28 kg CO2 and 11 kg water.
  const X = 14, cube = new s.THREE.BoxGeometry(0.42, 0.42, 0.42), kg = take(s.many(cube, 80, 'yellow', {})), spot = (x, i) => [x + (i % 3) * 0.46 - 0.46, 0.23 + Math.floor(i / 9) * 0.46, (Math.floor(i / 3) % 3) * 0.46 - 0.46];
  for (const x of [-2.6, -0.9, 1.1, 2.8]) take(s.box(1.6, 0.05, 1.6, 'stone', { at: [X + x, 0, 0] }));
  [['10 kg fat', -2.6, 10], ['29 kg oxygen', -0.9, 29], ['28 kg carbon dioxide', 1.1, 28], ['11 kg water', 2.8, 11]].forEach(([text, x]) => s.label(text, () => root.visible && [X + x, 0, 0.9], { side: 'bottom', plain: true }));
  for (let i = 0; i < 39; i++) kg.tint(i, s.tone(i < 10 ? 'yellow' : 'red')).tint(39 + i, s.tone(i < 28 ? '#4a4a4c' : 'water'));
  s.anchor('molecule', () => root.visible && [-0.6, 3.35, 0.2]); s.anchor('oxygen', () => root.visible && [-4.4, 2.4, 0.6]); s.anchor('mouth', () => root.visible && mouth); s.anchor('water', () => root.visible && [1.85, 0.5, 1.3]);
  s.anchor('stackIn', () => root.visible && [X - 2.6, 0.7, 0.7]); s.anchor('stackOut', () => root.visible && [X + 1.1, 1.4, 0.7]);
  let going = false, clock = 0, lvl = -1; const pos = [0, 0, 0];
  return {
    root, run() { s.set('burned', 0); going = true; }, stop() { going = false; },
    update(dt, t) {
      if (going) { s.set('burned', Math.min(100, Math.round((p.burned + dt * 14) * 10) / 10)); if (p.burned >= 100) going = false; }
      const b = p.burned / 100;
      atoms.forEach((a, i) => {
        const j = a.fat ? 0.03 : 0.12, f = a.from; pos[0] = f[0] + Math.sin(t * 1.7 + i) * j; pos[1] = f[1] + Math.sin(t * 1.3 + i * 2) * j; pos[2] = f[2] + Math.cos(t * 1.5 + i * 3) * j;
        let size = LOOK[a.el][1]; const g = a.go;
        if (g) {
          const u = clamp((b * 1.12 - g.when) / 0.12, 0, 1);
          if (u > 0) {
            const r = R[g.n], turn = t * 0.8 + g.n, e = u * u * (3 - 2 * u); let to, dx, dy;
            if (g.m === 'co2') { const m = clamp((u - 0.55) / 0.45, 0, 1), fly = [5.1 + r[0] * 1.05, 3.45 + r[1] * 0.75, 0.6 + r[2] * 0.8]; to = mouth.map((q, k) => lerp(q, fly[k], m)); dx = Math.cos(turn) * 0.15 * a.go.a; dy = Math.sin(turn) * 0.15 * a.go.a; } else { to = [1.85 + r[0] * 0.38, 0.2 + (g.n / nw) * 0.75, 0.7 + r[2] * 0.38]; dx = 0.1 * a.go.a; dy = -0.07 * Math.abs(a.go.a); }
            const k = Math.min(1, e * 1.9), mid = [0.6, 2.2, 0.8]; // atoms meet in the cell, then leave together
            for (let q = 0; q < 3; q++) { const way = u < 0.5 ? lerp(pos[q], mid[q], u * 2) : lerp(mid[q], to[q], (u - 0.5) * 2); pos[q] = way; } pos[0] += dx * k; pos[1] += dy * k; size *= g.m === 'h2o' ? 0.85 : 1;
          }
        } else size = b > 0.98 ? 0 : size;
        balls.at(i, pos[0], pos[1], pos[2], size);
      });
      balls.done();
      const v = Math.round(b * 40) / 40; if (v !== lvl) { lvl = v; glass.level(v * 0.9); }
      for (let i = 0; i < 39; i++) { const gone = i < 10 ? i >= 10 * (1 - b) : i - 10 >= 29 * (1 - b); kg.at(i, ...spot(X + (i < 10 ? -2.6 : -0.9), i < 10 ? i : i - 10), gone ? 0.3 : 1); const made = i < 28 ? i < 28 * b : i - 28 < 11 * b; if (made) kg.at(39 + i, ...spot(X + (i < 28 ? 1.1 : 2.8), i < 28 ? i : i - 28)); else kg.hide(39 + i); }
      kg.done(); who.joints.body.scale.setScalar(1 + 0.018 * Math.sin(t * 1.6));
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${atoms.nC} C, ${atoms.nH} H and 6 O atoms of fat, 156 O atoms of air`); s.read('b', `${fmt(b * 10, 1)} of 10 kg of fat burned`); s.read('c', `${fmt(b * 94)} thousand kcal set free`); s.read('d', `${fmt(b * 8.4, 1)} kg breathed out, ${fmt(b * 1.6, 1)} kg became water`);
    },
  };
}

// ---------- 3. vitamin C holds collagen together ----------

function collagen(s) {
  const { p } = s, { root, take } = own(s);
  const N = 60, L = 6.4, ropes = ['bone', 'sand', 'white'].map((c) => { const r = s.rope(N, c, { r: 0.085, cast: true }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const PINS = 36, pins = take(s.many('ball', PINS, 'red', { r: 0.085 })), pts = ropes.map(() => Array.from({ length: N + 1 }, () => [0, 0, 0]));
  // A small blood vessel, wrapped in the same rope.
  const V = 6.4, VR = 0.62, y0 = 0.55; const wallTube = take(s.cyl(VR, V, 'pink', { open: true, opacity: 0.3, side: 'double', rot: [0, 0, Math.PI / 2], at: [0, y0, 0], cast: false }));
  const hoops = Array.from({ length: 22 }, (_, i) => take(s.ring(VR + 0.03, 0.045, 'bone', { seg: 40, at: [-V / 2 + 0.2 + i * 0.286, y0, 0], rot: [0.12, Math.PI / 2, 0] })));
  const cell = bloodCell(s, { r: 0.15 }).geometry, B = 90, cells = take(s.many(cell, B, 'blood', {})), rand = s.rng(5), q = new s.THREE.Quaternion(), e = new s.THREE.Euler();
  const Q = Array.from({ length: B }, () => ({ x: rand.range(-V / 2, V / 2), a: rand() * 6.28, r: Math.sqrt(rand()) * 0.42, out: 0, k: rand() }));
  s.label('collagen, magnified', () => root.visible && [-2.3, 3.35, 0], { side: 'top', plain: true }); s.label('a small blood vessel', () => root.visible && [-2.4, 1.3, 0], { side: 'top', plain: true });
  let loose = 0, pool = 1500, clock = 0; const pinAt = [0, 2.7, 0];
  s.anchor('strand', () => root.visible && pts[0][38]); s.anchor('pin', () => root.visible && pinAt); s.anchor('leak', () => root.visible && [0.9, y0 + VR + 0.25, 0.4]); s.anchor('wall', () => root.visible && [-0.6, y0 + 0.35, VR]);
  return {
    root,
    update(dt, t) {
      // The body holds about 1.5 g and loses about 3 % a day; signs of scurvy appear below about 0.35 g.
      pool = 1500 * Math.exp(-0.03 * p.weeks * 7);
      const want = clamp((520 - pool) / 420, 0, 1); loose += (want - loose) * Math.min(1, dt * 1.6);
      ropes.forEach((r, j) => {
        for (let i = 0; i <= N; i++) { const u = i / N, a = u * 15 + (j * 6.283) / 3 + t * 0.25, sway = loose * (0.32 + 0.24 * Math.sin(u * 9 + j * 2 + t * 1.6)), rad = 0.17 + sway; pts[j][i] = [(u - 0.5) * L, 2.6 + Math.sin(a) * rad + loose * 0.16 * Math.sin(u * 13 + j * 4 + t), Math.cos(a) * rad]; }
        r.set(pts[j]);
      });
      for (let i = 0; i < PINS; i++) { const k = 1 + Math.floor((i / PINS) * (N - 1)), P = pts[i % 3][k], gone = ((i * 7) % PINS) / PINS < loose * 1.05; if (gone) pins.hide(i); else { const l = Math.hypot(P[1] - 2.6, P[2]) || 1; pins.at(i, P[0], P[1] + ((P[1] - 2.6) / l) * 0.1, P[2] + (P[2] / l) * 0.1); if (i === 20) { pinAt[0] = P[0]; pinAt[1] = P[1]; pinAt[2] = P[2]; } } }
      pins.done();
      hoops.forEach((h, i) => { const g = ((i * 5) % 22) / 22 < loose * 0.8; h.scale.setScalar(g ? 1 + loose * 0.12 : 1); h.rotation.x = 0.12 + (g ? loose * 0.5 * Math.sin(i * 3) : 0); h.visible = !(g && loose > 0.85 && i % 3 === 0); });
      wallTube.scale.set(1 + loose * 0.06, 1, 1 + loose * 0.06);
      Q.forEach((c, i) => {
        if (c.out > 0) { c.out += dt * 0.22; if (c.out > 1 || loose < 0.1) { c.out = 0; c.x = -V / 2; } } else { c.x += dt * 1.1; if (c.x > V / 2) c.x -= V; if (loose > 0.4 && c.k < loose * 0.5 && rand() < dt * 0.5 && Math.abs(c.x) < 2.6) c.out = 0.01; }
        const r = c.out ? VR + 0.12 + c.out * 0.75 : c.r; if (!c.out) c.a += dt * 0.3;
        cells.turn(i, c.x, y0 + Math.sin(c.a) * r - (c.out ? c.out * 0.2 : 0), Math.cos(c.a) * r, 1, q.setFromEuler(e.set(c.a + t * 0.6, i, t * 0.5 + i)));
      });
      cells.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', p.weeks < 0.5 ? 'Fresh fruit or vegetables every day' : `${fmt(p.weeks, 1)} weeks on biscuit and salted meat`); s.read('b', `Vitamin C left in the body: ${fmt(pool)} mg`); s.read('c', pool > 520 ? 'Collagen is sound' : pool > 300 ? 'New collagen is getting weak' : 'Collagen falls apart'); s.read('d', pool > 520 ? 'No symptoms' : pool > 300 ? 'Tired, bruises easily' : 'Scurvy: bleeding gums, old wounds open');
    },
  };
}

// ---------- 4. twelve sailors, six remedies ----------

function trial(s) {
  const { p } = s, { root, take } = own(s);
  for (let i = 0; i < 11; i++) take(s.box(8.6, 0.08, 0.5, i % 2 ? 'wood' : 'darkwood', { at: [0, -0.06, -2.6 + i * 0.52] }));
  take(s.box(8.6, 0.75, 0.12, 'darkwood', { at: [0, 0.3, -2.9] })); take(s.cyl(0.16, 5, 'darkwood', { at: [-3.95, 2.4, -2.2] }));
  const ITEMS = [
    ['cider', () => cup(s, { r: 0.13, h: 0.2, name: 'wood', drink: 'gold' }), 0.35], ['weak acid', () => vessel(s, { kind: 'bottle', r: 0.1, h: 0.34, liquid: 'green', level: 0.4 }), 0.08], ['vinegar', () => vessel(s, { kind: 'bottle', r: 0.1, h: 0.34, liquid: 'brown', level: 0.5 }), 0.08],
    ['sea water', () => vessel(s, { kind: 'glass', r: 0.12, h: 0.24, liquid: 'water', level: 0.8 }), 0], ['oranges and lemon', () => s.group(s.ball(0.12, 'orange', { at: [-0.13, 0.12, 0] }), s.ball(0.12, 'orange', { at: [0.13, 0.12, 0.03] }), s.ball(0.1, 'yellow', { at: [0, 0.1, 0.18] })), 1], ['spice paste', () => cup(s, { r: 0.14, h: 0.12, name: 'white', drink: 'brown' }), 0.05],
  ];
  const men = [];
  ITEMS.forEach(([name, make, power], i) => {
    const x = -2.8 + (i % 3) * 2.8, z = i < 3 ? -1.35 : 1.25; const it = take(make()); it.position.set(x, 0, z + 0.95);
    s.label(name, () => root.visible && [x, 0.02, z + 1.15], { side: 'bottom', tone: i === 4 ? 'good' : undefined });
    for (const k of [-1, 1]) { const m = take(person(s, { h: 1.45, shirt: ['accent', 'cold', 'white', 'sand'][(i + (k > 0)) % 4], hair: ['brown', 'black', 'orange'][(i * 2 + (k > 0)) % 3], trousers: '#5c6676' })); m.position.set(x + k * 0.5, 0, z); men.push({ m, power, k, seed: i * 2 + k, well: 0 }); }
  });
  s.anchor('fruit', () => root.visible && [0, 0.25, 2.2]); s.anchor('sick', () => root.visible && [-2.3, 0.85, 1.35]); s.anchor('others', () => root.visible && [2.8, 0.9, -1.3]);
  let clock = 0;
  return {
    root,
    update(dt, t) {
      men.forEach((w) => {
        // Lind: the citrus pair were almost fit after six days; the cider pair a little better after two weeks.
        const goal = clamp((p.day - (w.power === 1 ? 2 : 7)) / (w.power === 1 ? 4 : 7), 0, 1) * w.power; w.well += (goal - w.well) * Math.min(1, dt * 2.5);
        const u = w.well, J = w.m.joints, sit = 1 - clamp(u * 1.15, 0, 1), breath = Math.sin(t * 1.4 + w.seed) * 0.03;
        w.m.position.y = -0.6 * sit; J.body.rotation.x = -0.32 * sit; J.head.rotation.x = 0.75 * sit + breath; J.head.rotation.z = 0.25 * sit * w.k;
        J.lLeg.rotation.x = J.rLeg.rotation.x = -1.25 * sit; J.lShin.rotation.x = 0.25 * sit; J.rShin.rotation.x = 0.7 * sit; if (sit > 0) J.rLeg.rotation.x -= 0.35 * sit;
        J.lArm.rotation.x = 0.35 * sit - (w.power === 1 ? (1 - sit) * 0.3 : 0); J.rArm.rotation.x = 0.35 * sit; if (w.power === 1 && u > 0.95) { J.rArm.rotation.x = -2.6 + Math.sin(t * 5 + w.seed) * 0.25; w.m.position.y = Math.abs(Math.sin(t * 2.5 + w.seed)) * 0.05; }
      });
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `Day ${fmt(p.day)}: twelve sick sailors, six pairs`); s.read('b', 'All eat the same food'); s.read('c', 'Each pair gets one extra remedy'); s.read('d', p.day < 4 ? 'No difference yet' : p.day < 6 ? 'One pair is getting up' : 'Oranges and lemons: nearly well');
    },
  };
}
