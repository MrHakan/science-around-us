// Three models: a meal of chain molecules travelling through a see-through gut (one chain = one gram,
// real transit times on a squeezed clock), the finger-like villi that catch single sugars, and the
// stomach wall, where acid from above meets bicarbonate from below inside a layer of mucus.
import { fmt, clamp, lerp } from '../kit.js';

// The slider runs evenly along the journey; the clock does not. [slider %, hours after the meal]
const CLOCK = [[0, 0], [8, 0.02], [12, 0.03], [36, 3], [72, 7], [100, 30]];
const hours = (v) => { let i = 1; while (i < CLOCK.length - 1 && v > CLOCK[i][0]) i++; const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i]; return x + ((y - x) * (v - a)) / (b - a); };
const clockText = (v) => { const h = hours(v); return h < 0.05 ? `${Math.max(0, Math.round(h * 60))} min` : h < 1 ? `${Math.round(h * 12) * 5} min` : `${fmt(h, h < 8 ? 1 : 0)} h`; };
const FOOD = { starch: ['white', 4], protein: ['violet', 4], fat: ['yellow', 9], fibre: ['green', 0] };
const isGut = (p) => p.mode === 'gut';

export default {
  id: 'digestion',
  label: 'A see-through body with food chains moving from the mouth through the stomach and gut, being cut up',
  mood: 'body',
  shadow: 0,
  camera: { under: true },
  views: {
    home: { from: [2.2, 3.6, 13.4], at: [0, 2.75, 0], tall: true },
    mouth: { from: [1.7, 5.5, 3.9], at: [0.05, 5.15, 0.1], tall: true },
    belly: { from: [1.5, 3, 7], at: [0.15, 2.85, 0], tall: true },
    small: { from: [0.8, 1.7, 5.4], at: [0, 1.25, 0], tall: true },
    large: { from: [1.2, 1.6, 7], at: [0.1, 1.15, 0], tall: true },
    villi: { from: [4, 4.4, 9.6], at: [0, 1.4, 0] },
    finger: { from: [1.7, 3.3, 5.6], at: [0.1, 1.35, 0.5] },
    wall: { from: [3.4, 3.4, 11], at: [0, 1.55, 0] },
    gel: { from: [1.6, 1.7, 5.6], at: [0, 1.2, 0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'gut', options: [{ value: 'gut', label: 'Whole gut', view: 'home' }, { value: 'villi', label: 'Gut wall', view: 'villi' }, { value: 'wall', label: 'Stomach wall', view: 'wall' }] },
    run: { label: 'Let time run', value: true, when: isGut },
    time: { label: 'Time after the meal', min: 0, max: 100, step: 0.5, value: 4, format: clockText, when: isGut },
    fat: { label: 'Fat in the meal', min: 0, max: 30, step: 1, value: 6, unit: 'g', when: isGut },
    fibre: { label: 'Fibre in the meal', min: 0, max: 20, step: 1, value: 5, unit: 'g', when: isGut },
    villi: { label: 'Height of the villi', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'villi' },
    mucus: { label: 'Mucus layer', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'wall' },
  },
  actions: { bread: { label: 'Eat a slice of bread', primary: true }, beans: 'Eat beans', chips: 'Eat chips', reset: 'Start again' },
  readouts: { a: 'Where', b: 'Energy in the meal', c: 'Passed into the blood', d: 'Now' },
  notes: {
    stomach: { title: 'Stomach', text: 'A stretchy bag of muscle. It mixes the food with acid and lets it out a spoonful at a time.' },
    small: { title: 'Small intestine', text: 'About as wide as a thumb and several metres long. Nearly everything useful crosses into the blood here.' },
    finger: { title: 'A villus', text: 'A living finger less than a millimetre tall. Its skin takes sugar in, and the blood inside carries it off.' },
    acid: { title: 'Stomach juice', text: 'Strong acid (red) and pepsin, an enzyme that cuts protein (violet). Everything up here is stirred.' },
    gel: { title: 'Mucus', text: 'A still jelly. Acid creeps in from above, bicarbonate (blue) from below, and they cancel out.' },
  },
  anchors: ['mouth', 'food', 'liver', 'large', 'blood', 'sugar', 'cells'],

  build(s) {
    const { p } = s;
    const scenes = { gut: wholeGut(s), villi: villi(s), wall: stomachWall(s) };
    const eat = (starch, protein, fat, fibre) => () => { s.set('mode', 'gut'); s.set('fat', fat); s.set('fibre', fibre); scenes.gut.meal(starch, protein); s.set('time', 0); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, time: (v) => scenes.gut.jump(v), fat: () => scenes.gut.fill(), fibre: () => scenes.gut.fill(), villi: () => scenes.villi.shape() },
      act: { bread: eat(18, 4, 1, 3), beans: eat(16, 8, 1, 8), chips: eat(30, 3, 14, 3), reset() { if (p.mode === 'gut') s.set('time', 0); else scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

// ---------- 1. the whole gut ----------

function wholeGut(s) {
  const { p, THREE: T } = s, { root, take } = own(s);
  const glass = { opacity: 0.13, side: 'double', cast: false, receive: false };
  // The body, seen from the front (the stomach is on the person's left, so on our right).
  const trunk = take(s.lathe([[0.25, -0.5], [1.15, -0.45], [1.5, 0.2], [1.42, 1.4], [1.5, 2.6], [1.62, 3.5], [1.3, 4.05], [0.5, 4.3], [0.42, 4.65]], 'skin', glass)); trunk.scale.z = 0.62;
  const head = take(s.ball(0.78, 'skin', { ...glass, at: [0, 5.35, 0.05] })); head.scale.set(0.88, 1.1, 1);
  // One pipe whose width changes along the way.
  const pipe = (pts, radii, name, opacity) => {
    const curve = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), n = pts.length * 14, g = new T.TubeGeometry(curve, n, 1, 18), pos = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i <= n; i++) {
      const c = curve.getPointAt(i / n), f = (i / n) * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(f)), r = lerp(radii[k], radii[k + 1], f - k);
      for (let j = 0; j <= 18; j++) { const m = i * 19 + j; v.fromBufferAttribute(pos, m).sub(c).multiplyScalar(r).add(c); pos.setXYZ(m, v.x, v.y, v.z); }
    }
    g.computeVertexNormals();
    take(s.mesh(g, name, { opacity, side: 'double', cast: false, receive: false, rough: 0.5 }));
    return Array.from({ length: 241 }, (_, i) => curve.getPointAt(i / 240));
  };
  const coil = [];
  for (let row = 0; row < 5; row++) { const y = 1.55 - row * 0.3, d = row % 2 ? 1 : -1; for (const x of [-0.62, 0, 0.62]) coil.push([x * -d, y - (x * d === 0.62 ? 0.02 : 0), 0.34 - Math.abs(x) * 0.18]); }
  const path = [
    pipe([[0, 5.05, 0.85], [0, 5.06, 0.5], [0, 5, 0.18], [0, 4.7, 0]], [0.1, 0.22, 0.2, 0.12], 'pink', 0.35),
    pipe([[0, 4.7, 0], [0, 4, -0.05], [0.05, 3.3, 0]], [0.12, 0.11, 0.13], 'pink', 0.4),
    pipe([[0.05, 3.3, 0], [0.55, 3.2, 0.08], [0.92, 2.75, 0.12], [0.6, 2.25, 0.18], [0, 2.2, 0.15], [-0.35, 2.15, 0.08]], [0.14, 0.4, 0.5, 0.42, 0.24, 0.1], 'red', 0.24),
    pipe([[-0.35, 2.15, 0.08], [-0.72, 1.95, 0.05], [-0.55, 1.68, 0.1], ...coil, [-0.7, 0.2, 0.2], [-1, 0.28, 0.1]], [0.11, 0.15], 'orange', 0.26),
    pipe([[-1, 0.28, 0.1], [-1.1, 0.8, 0], [-1.05, 1.6, 0], [-0.6, 1.86, 0.02], [0.3, 1.82, 0.05], [0.98, 1.7, 0], [1.1, 1, 0], [1, 0.4, 0], [0.5, 0.08, 0], [0.05, 0, 0], [0, -0.45, 0]], [0.24, 0.24, 0.23, 0.22, 0.22, 0.2, 0.18, 0.15], 'brown', 0.3),
  ];
  const liver = take(s.blob(0.62, 'brick', { bump: 0.1, seed: 3, squash: [1.15, 0.62, 0.7], at: [-0.68, 2.82, 0.08], cast: false })); liver.rotation.z = -0.25;
  take(s.ball(0.13, 'green', { at: [-0.72, 2.32, 0.36], cast: false }));
  take(s.capsule(0.09, 0.7, 'sand', { at: [0.05, 1.98, -0.28], rot: [0, 0, 1.45], cast: false }));
  // Vessels collect behind the small intestine and lead to the liver.
  const hub = [0, 1.05, -0.42];
  for (const [x, y] of [[-0.6, 1.5], [0.6, 1.4], [-0.6, 0.6], [0.6, 0.7], [0, 0.35]]) take(s.tube([[x, y, 0.02], [x * 0.5, (y + 1) / 2, -0.25], hub], 0.028, 'blood', { cast: false }));
  take(s.tube([hub, [-0.12, 1.8, -0.45], [-0.45, 2.5, -0.2]], 0.055, 'blood', { cast: false }));
  s.label('liver', () => root.visible && [-1.2, 3.05, 0.2], { side: 'left', plain: true }); s.label('stomach', () => root.visible && [1.4, 2.8, 0.2], { side: 'right', plain: true });
  s.label('small intestine', () => root.visible && [-0.62, 0.95, 0.3], { side: 'left', plain: true }); s.label('large intestine', () => root.visible && [1.25, 1.1, 0], { side: 'right', plain: true });

  // Every gram is one chain of eight links. Each chain and each link gets its own fixed timing.
  const MAX = 100, LINKS = 8, rand = s.rng(12), D = 0.085;
  const beads = take(s.many('ball', MAX * LINKS, 'white', { r: 0.05, seg: 2, cast: false }));
  const J = Array.from({ length: MAX * LINKS }, () => [rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1), rand()]);
  let chains = [], at = p.time, own2 = -1, starch = 18, protein = 6, clock = 0, tail = [0, 5, 0.8], sum = 0;
  const START = [0, 8, 12, 36, 72, 100]; // slider values at which the sections begin
  const v = new T.Vector3(), w = new T.Vector3();
  function fill() {
    chains = [];
    for (const [kind, n] of [['starch', starch], ['protein', protein], ['fat', p.fat], ['fibre', p.fibre]]) for (let i = 0; i < n && chains.length < MAX; i++) chains.push({ kind, late: rand() });
    chains.sort((a, b) => a.late - b.late);
    chains.forEach((c, i) => { c.late = (i / chains.length) * 5; const col = s.tone(FOOD[c.kind][0]); for (let k = 0; k < LINKS; k++) beads.tint(i * LINKS + k, col); });
    for (let i = chains.length * LINKS; i < MAX * LINKS; i++) beads.hide(i);
  }
  fill();
  // How many links hang together at journey time q (0–100), for each kind of food.
  const piece = (kind, q) => (kind === 'starch' ? (q < 5 ? 8 : q < 20 ? 4 : q < 42 ? 2 : 1) : kind === 'protein' ? (q < 22 ? 8 : q < 41 ? 4 : q < 46 ? 2 : 1) : 8);
  function draw(t) {
    let crossed = 0; sum = 0; tail = null;
    chains.forEach((c, i) => {
      const q = clamp(at * 1.02 - c.late * (at < 36 ? 0.9 : 1.1), 0, 100), n = piece(c.kind, q);
      sum += 1;
      for (let k = 0; k < LINKS; k++) {
        const j = J[i * LINKS + k], id = i * LINKS + k, lead = J[i * LINKS + Math.floor(k / n) * n];
        const out = 45 + j[3] * 22; // moment this link crosses into the blood
        const oily = c.kind === 'fat', drop = oily && q < 41;
        if (drop && k) { beads.hide(id); continue; }
        let sec = 0; while (sec < 4 && q >= START[sec + 1]) sec++;
        const f = clamp((q - START[sec]) / (START[sec + 1] - START[sec]), 0, 1), P = path[sec], wide = [0.13, 0.05, 0.33, 0.085, 0.13][sec];
        // Position of the piece this link belongs to, then of the link inside the piece.
        const spread = sec === 2 ? 0.34 : 0.06, u = clamp(sec === 2 ? 0.42 + f * 0.2 + lead[0] * spread : f + lead[0] * spread, 0, 1), m = Math.min(239, Math.floor(u * 240));
        v.copy(P[m]).lerp(P[m + 1], u * 240 - m); w.copy(P[m + 1]).sub(P[m]).normalize();
        const swirl = sec === 2 ? t * 0.8 + lead[2] * 3 : lead[2] * 3, r = wide * (sec === 2 ? (u < 0.15 || u > 0.8 ? 0.35 : 0.9) : 1) * Math.sqrt(Math.abs(lead[1]));
        const jaw = sec === 0 ? Math.abs(Math.sin(t * 5)) * 0.05 : 0;
        v.x += Math.cos(swirl) * r; v.y += Math.sin(swirl) * r * 0.8 + jaw * lead[1]; v.z += Math.sin(swirl + 1) * r * 0.8;
        const mid = (k % n) - (n - 1) / 2, curl = k * 0.9 + lead[2] * 4;
        if (!drop) { v.addScaledVector(w, mid * D * 0.8); v.x += Math.sin(curl) * 0.035; v.z += Math.cos(curl) * 0.035; }
        let size = drop ? 2.7 : oily ? 0.85 : 1;
        if (c.kind !== 'fibre' && q > out) {
          // Through the wall, into a vessel, up to the liver.
          const g = clamp((q - out) / 7, 0, 1);
          if (g < 0.5) v.lerp(w.set(...hub), g * 2); else v.set(...hub).lerp(w.set(-0.45, 2.5, -0.2), g * 2 - 1);
          crossed += 1; size *= g >= 1 ? 0 : 1;
        }
        if (c.kind === 'fibre' && sec === 4 && j[3] < f * 0.55) size = 0; // eaten by gut bacteria
        if (size && q < 99.5) beads.at(id, v.x, v.y, v.z, size); else beads.hide(id);
        if (size && !tail) tail = [v.x, v.y, v.z];
      }
    });
    beads.done();
    return crossed / LINKS;
  }
  s.anchor('mouth', () => root.visible && [0, 5.08, 0.75]); s.anchor('stomach', () => root.visible && [1.1, 2.55, 0.5]); s.anchor('small', () => root.visible && [0.55, 0.95, 0.42]);
  s.anchor('large', () => root.visible && [1.12, 0.9, 0.2]); s.anchor('liver', () => root.visible && [-0.8, 2.85, 0.5]); s.anchor('food', () => root.visible && (tail || [0, 1, 0.4]));
  const PLACE = [[8, 'In the mouth'], [12, 'Going down the gullet'], [38, 'In the stomach'], [75, 'In the small intestine'], [101, 'In the large intestine']];
  return {
    root, fill,
    meal(a, b) { starch = a; protein = b; fill(); },
    jump(q) { if (Math.abs(q - own2) > 1e-6) at = q; },
    update(dt, t) {
      if (p.run) { at += dt * 2.6; if (at > 104) at = 0; own2 = Math.round(clamp(at, 0, 100) * 2) / 2; if (own2 !== p.time) s.set('time', own2); }
      const blood = draw(t);
      if ((clock += dt) < 0.12) return; clock = 0;
      const kcal = starch * 4 + protein * 4 + p.fat * 9;
      s.read('a', PLACE.find(([q]) => at < q)?.[1] || 'Gone'); s.read('b', `${fmt(kcal)} kcal`); s.read('c', `${fmt(blood)} of ${sum} g`); s.read('d', `${clockText(clamp(at, 0, 100))} after the meal`);
    },
  };
}

// ---------- 2. villi ----------

function villi(s) {
  const { p, THREE: T } = s, { root, take } = own(s);
  const W = 6.4, D = 3.4, R = 0.3, FULL = 2, rand = s.rng(4);
  take(s.box(W, 0.5, D, 'pink', { r: 0.05, at: [0, -0.25, 0] }));
  take(s.box(W, 0.22, D, 'muscle', { at: [0, -0.62, 0] }));
  take(s.box(W, 4.5, 0.14, 'muscle', { at: [0, 1.52, -D / 2 - 0.1], cast: false })); // the far side of the tube
  const spots = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) spots.push([-2.75 + i * 0.9 + (j % 2) * 0.2, -1.25 + j * 0.84]);
  const fingers = spots.map(([x, z], i) => {
    const near = z > 0.9, g = s.group();
    const skin = s.lathe([[R * 1.12, 0], [R, 0.18], [R, 0.8], [R * 0.93, 0.92], [R * 0.6, 0.985], [0, 1]], 'pink', { opacity: near ? 0.26 : 0.9, side: undefined, cast: false });
    // Artery up, vein down: a loop inside every villus.
    const loop = s.tube([[-0.13, 0, 0.05], [-0.15, 0.45, 0.05], [-0.1, 0.82, 0.05], [0.1, 0.82, 0.05], [0.15, 0.45, 0.05], [0.13, 0, 0.05]], 0.035, 'blood', { cast: false });
    g.add(skin, loop); g.position.set(x, 0, z); g.rotation.y = i; take(g);
    return g;
  });
  for (const z of spots.slice(0, 4).map((q) => q[1])) take(s.cyl(0.07, W, 'blood', { at: [0, -0.12, z], rot: [0, 0, Math.PI / 2] }));
  const N = 300, sugar = take(s.many('ball', N, 'white', { r: 0.07, cast: false })), Q = [];
  const gold = s.tone('yellow'), pale = s.tone('white');
  let h = FULL, caught = 0, rate = 0, clock = 0, last = [0, 1, 1];
  const fresh = (q, high) => { q.x = rand.range(-W / 2, W / 2); q.z = rand.range(-D / 2, D / 2); q.y = high ? rand.range(3, 3.6) : rand.range(h + 0.2, 3.6); q.in = -1; return q; };
  function start() { for (let i = 0; i < N; i++) Q[i] = fresh(Q[i] || {}, false); caught = rate = 0; shape(); }
  function shape() { h = 0.02 + (FULL * p.villi) / 100; fingers.forEach((g, i) => { g.scale.y = h * (0.92 + 0.16 * ((i * 7) % 5) / 5); g.visible = p.villi > 1; }); }
  s.anchor('finger', () => root.visible && [spots[15][0], h * 0.75, spots[15][1] + 0.3]); s.anchor('blood', () => root.visible && [spots[15][0], Math.min(h * 0.4, 0.8), spots[15][1] + 0.1]); s.anchor('sugar', () => root.visible && last);
  return {
    root, start, shape,
    update(dt, t) {
      let seen = null, got = 0;
      for (let i = 0; i < N; i++) {
        const q = Q[i];
        if (q.in >= 0) {
          // Carried down inside the villus and away with the blood.
          const f = fingers[q.in].position;
          if (q.y > -0.1) { q.x += (f.x + 0.13 - q.x) * dt * 6; q.z += (f.z + 0.05 - q.z) * dt * 6; q.y -= dt * 1.3; } else { q.z = f.z; q.x += dt * 4; if (q.x > W / 2) { fresh(q, true); sugar.tint(i, pale); } }
        } else {
          const k = Math.sqrt(dt) * 0.85; // a random walk, as in still water, and slow stirring
          q.x += rand.gauss() * k + Math.sin(t * 0.7 + q.y * 2) * dt * 0.4; q.z += rand.gauss() * k; q.y += rand.gauss() * k - dt * 0.05;
          if (Math.abs(q.x) > W / 2) q.x = Math.sign(q.x) * W - q.x; if (Math.abs(q.z) > D / 2) q.z = Math.sign(q.z) * D - q.z; if (q.y > 3.6) q.y = 7.2 - q.y;
          for (let j = 0; j < spots.length; j++) {
            const dx = q.x - spots[j][0], dz = q.z - spots[j][1];
            if (dx * dx + dz * dz < R * R && q.y < fingers[j].scale.y) { q.in = j; got += 1; sugar.tint(i, gold); break; }
          }
          if (q.in < 0 && q.y < 0.05) { let best = 0, near = 99; spots.forEach(([x, z], j) => { const d2 = (q.x - x) ** 2 + (q.z - z) ** 2; if (d2 < near) { near = d2; best = j; } }); q.in = best; got += 1; sugar.tint(i, gold); }
        }
        if (!seen && q.in < 0 && q.z > 0.6 && Math.abs(q.x) < 1.5 && q.y < 3) seen = [q.x, q.y, q.z];
        sugar.at(i, q.x, q.y, q.z);
      }
      sugar.done(); if (seen) last = seen; caught += got; if (dt > 0) rate += (got / dt - rate) * Math.min(1, dt * 0.6);
      if ((clock += dt) < 0.2) return; clock = 0;
      const area = 1 + (spots.length * 2 * Math.PI * R * (p.villi > 1 ? h : 0)) / (W * D);
      s.read('a', 'Wall of the small intestine'); s.read('b', `Surface: ${fmt(area, 1)} × a flat wall`); s.read('c', `${caught} sugar molecules`); s.read('d', `${fmt(rate)} per second`);
    },
  };
}

// ---------- 3. the stomach's own wall ----------

function stomachWall(s) {
  const { p } = s, { root, take } = own(s);
  const W = 6, D = 3, THICK = 1.7, TOP = 3.7, rand = s.rng(21);
  take(s.box(W, 0.3, D, 'muscle', { at: [0, -0.65, 0] }));
  const cellCount = 40, block = s.mesh(new s.THREE.BoxGeometry(0.7, 0.5, 0.68, 1, 1, 1), 'pink').geometry;
  const cells = take(s.many(block, cellCount, 'pink', { cast: false })), core = take(s.many('ball', cellCount, 'violet', { r: 0.12, cast: false }));
  const spots = Array.from({ length: cellCount }, (_, i) => [-W / 2 + 0.375 + (i % 8) * 0.75, -D / 2 + 0.3 + Math.floor(i / 8) * 0.6]);
  const hurt = new Float32Array(cellCount);
  const gel = take(s.box(W, 1, D, 'ice', { opacity: 0.34, cast: false, receive: false })); gel.renderOrder = 2;
  const N = 150, acid = take(s.many('ball', N, 'hot', { r: 0.06, cast: false })), base = take(s.many('ball', N, 'cold', { r: 0.06, cast: false }));
  const A = [], B = [], sparks = [], flash = take(s.many('ball', 40, 'white', { r: 0.1, cast: false, opacity: 0.8 }));
  const pepsin = take(s.many(new s.THREE.TorusGeometry(0.13, 0.055, 8, 18, 4.6), 14, 'violet', { cast: false }));
  const E = Array.from({ length: 14 }, () => ({ x: rand.range(-W / 2, W / 2), z: rand.range(-D / 2, D / 2), y: rand.range(2, TOP), a: rand() * 6 })), quat = new s.THREE.Quaternion(), eul = new s.THREE.Euler();
  let thick = THICK, ph = 7, clock = 0, spare = 0;
  const pink = s.tone('pink'), dead = s.tone('brown'), mix = new s.THREE.Color();
  const put = (q, y) => { q.x = rand.range(-W / 2, W / 2); q.z = rand.range(-D / 2, D / 2); q.y = y; q.on = true; return q; };
  function start() {
    thick = 0.02 + (THICK * p.mucus) / 100; hurt.fill(0); ph = 7;
    for (let i = 0; i < N; i++) { A[i] = put(A[i] || {}, rand.range(thick, TOP)); B[i] = put(B[i] || {}, rand.range(0, thick * 0.55)); B[i].on = i < 90; }
  }
  start();
  const step = (q, k) => { q.x += rand.gauss() * k; q.y += rand.gauss() * k; q.z += rand.gauss() * k; if (Math.abs(q.x) > W / 2) q.x = Math.sign(q.x) * W - q.x; if (Math.abs(q.z) > D / 2) q.z = Math.sign(q.z) * D - q.z; };
  s.anchor('gel', () => root.visible && [-1.5, Math.max(0.1, thick * 0.6), D / 2]); s.anchor('cells', () => root.visible && [0.4, -0.05, D / 2]); s.anchor('acid', () => root.visible && [0.7, 2.6, 1]);
  s.label('stomach acid', () => root.visible && [-W / 2, 2.8, D / 2], { side: 'left', tone: 'hot', plain: true }); s.label('mucus', () => root.visible && p.mucus > 12 && [-W / 2, thick * 0.55, D / 2], { side: 'left', plain: true }); s.label('cells', () => root.visible && [-W / 2, -0.2, D / 2], { side: 'left', plain: true });
  return {
    root, start,
    update(dt, t) {
      thick += (0.02 + (THICK * p.mucus) / 100 - thick) * Math.min(1, dt * 2);
      gel.scale.y = thick; gel.position.y = 0.05 + thick / 2; gel.visible = thick > 0.06;
      const slow = Math.sqrt(dt) * 0.3, fast = Math.sqrt(dt) * 1.7; // still gel against stirred juice
      spare += dt * 34; let hits = 0;
      for (let i = 0; i < N; i++) {
        const a = A[i], b = B[i];
        step(a, a.y < thick ? slow : fast);
        if (a.y > TOP) a.y = 2 * TOP - a.y;
        if (a.y < 0.08) { hits += 1; let best = 0, near = 9; spots.forEach(([x, z], j) => { const d = (x - a.x) ** 2 + (z - a.z) ** 2; if (d < near) { near = d; best = j; } }); hurt[best] = Math.min(1, hurt[best] + 0.16); put(a, rand.range(2.6, TOP)); }
        if (!b.on && spare > 1) { spare -= 1; put(b, 0.05); }
        if (b.on) { step(b, b.y < thick ? slow : fast); if (b.y < 0.03) b.y = 0.06 - b.y; if (b.y > thick + 0.5) b.on = false; } // swept away by the stirring
      }
      spare = Math.min(spare, 3);
      // Acid and bicarbonate that meet cancel out: water and carbon dioxide are left.
      for (const a of A) { if (a.y > thick + 0.4) continue; for (const b of B) { if (!b.on) continue; const dx = a.x - b.x; if (dx > 0.24 || dx < -0.24) continue; const dy = a.y - b.y, dz = a.z - b.z; if (dx * dx + dy * dy + dz * dz < 0.058) { if (sparks.length < 40) sparks.push([(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 1]); b.on = false; put(a, rand.range(2.6, TOP)); break; } } }
      A.forEach((q, i) => acid.at(i, q.x, q.y + 0.03, q.z)); B.forEach((q, i) => (q.on ? base.at(i, q.x, q.y + 0.03, q.z) : base.hide(i))); acid.done(); base.done();
      for (let i = 0; i < 40; i++) { const f = sparks[i]; if (f) { f[3] -= dt * 2; flash.at(i, f[0], f[1], f[2], Math.max(0, f[3])); } else flash.hide(i); } while (sparks.length && sparks[0][3] <= 0) sparks.shift(); flash.done();
      E.forEach((q, i) => { step(q, fast * 0.4); q.y = clamp(q.y, thick + 0.2, TOP); q.a += dt; quat.setFromEuler(eul.set(q.a, i, q.a * 0.6)); pepsin.turn(i, q.x, q.y, q.z, 1, quat); }); pepsin.done();
      let bad = 0;
      spots.forEach(([x, z], j) => { hurt[j] = Math.max(0, hurt[j] - dt * 0.055); if (hurt[j] > 0.5) bad += 1; const k = 1 - 0.32 * hurt[j]; cells.turn(j, x, -0.25 - 0.1 * hurt[j], z, [k, k, k], quat.identity()); cells.tint(j, mix.lerpColors(pink, dead, hurt[j])); core.at(j, x, -0.12 - 0.1 * hurt[j], z + 0.24, 1); });
      cells.done(); core.done();
      ph += (clamp(7 - 0.6 * (dt > 0 ? hits / dt : 0), -4, 7) - ph) * Math.min(1, dt * 0.7);
      if ((clock += dt) < 0.25) return; clock = 0;
      s.read('a', 'Stomach juice: about pH 2'); s.read('b', `At the cells: about pH ${fmt(clamp(ph, 2, 7), 0)}`); s.read('c', `${bad} of ${cellCount} cells damaged`); s.read('d', ph < 4.5 ? 'Acid is burning the cells' : bad > 2 ? 'New cells are healing the wall' : 'The wall is safe');
    },
  };
}
