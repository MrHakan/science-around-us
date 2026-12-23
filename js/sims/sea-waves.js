// Waves at sea. Three scenes: an open sea built from real wave statistics, a beach where waves slow
// down and break, and an ocean basin where a jump of the seabed starts a tsunami.
import { fmt, clamp } from '../kit.js';
import { water, ship, sailboat, tower, person, house, tree } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

const G = 9.81, TAU = Math.PI * 2;
// [from m/s, name] of the Beaufort scale
const FORCE = [[0, 'calm'], [0.3, 'light air'], [1.6, 'light breeze'], [3.4, 'gentle breeze'], [5.5, 'moderate breeze'], [8, 'fresh breeze'], [10.8, 'strong breeze'], [13.9, 'near gale'], [17.2, 'gale'], [20.8, 'strong gale'], [24.5, 'storm'], [28.5, 'violent storm'], [32.7, 'hurricane force']];
export const beaufort = (u) => FORCE.findLastIndex(([v]) => u >= v);

/** Height and period of the waves for a wind (m/s), a stretch of open water (km) and a time (h). */
export function seaState(U, km, hours) {
  // Fetch-limited growth (JONSWAP) up to the fully developed sea (Pierson–Moskowitz); time limit from the Coastal Engineering Manual.
  const byTime = ((hours * 3600 * U ** 0.34 * G ** 0.33) / 77.23) ** (1 / 0.67), F = Math.min(km * 1000, byTime);
  const full = (0.21 * (1.026 * U) ** 2) / G, Tfull = (TAU * 1.026 * U) / (0.877 * G), x = (G * F) / (U * U);
  const H = Math.min(full, (0.0016 * Math.sqrt(x) * U * U) / G), T = Math.min(Tfull, (0.286 * Math.cbrt(x) * U) / G);
  return { H, T, L: (G * T * T) / TAU, full: H > full * 0.99, timeLimited: byTime < km * 1000 };
}
/** Wave number for a period (s) in water of depth h (m): waves feel the bottom when it is shallow. */
export function waveNumber(T, h) { const w2 = (TAU / T) ** 2; let k = w2 / G / Math.sqrt(Math.tanh((w2 * h) / G)); for (let i = 0; i < 6; i++) { const th = Math.tanh(k * h), f = G * k * th - w2; k -= f / (G * th + G * k * h * (1 - th * th)); } return k; }

export default {
  id: 'sea-waves',
  label: 'A block of open sea with wind-driven waves and a ship riding them',
  shadow: 8,
  camera: { under: true },
  views: {
    home: { from: [3.4, 3.6, 13], at: [-0.35, -0.75, 0] },
    low: { from: [2.6, 1.3, 8], at: [-0.6, 0.15, 0] },
    size: { from: [-1.2, 1.6, 8.2], at: [-2.9, 0.1, 0] },
    under: { from: [1, 0.3, 9], at: [-0.2, -0.95, 0] },
    beach: { from: [2.6, 3.6, 10.8], at: [0.1, -0.3, 0] },
    surf: { from: [3, 1.9, 6.8], at: [0.9, -0.1, 0] },
    outside: { from: [-0.6, 1.6, 8], at: [-2.3, -0.6, 0] },
    basin: { from: [1.2, 3, 11.8], at: [0, -0.7, 0] },
    fault: { from: [-1.4, 1.4, 8.4], at: [-2.4, -1.1, 0] },
    coast: { from: [2.4, 2.2, 7.4], at: [3, -0.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'open', options: [{ value: 'open', label: 'Open sea', view: 'home' }, { value: 'beach', label: 'Beach', view: 'beach' }, { value: 'tsunami', label: 'Tsunami', view: 'basin' }] },
    wind: { label: 'Wind speed', min: 2, max: 35, step: 0.5, value: 20, unit: 'm/s', digits: 1, when: (p) => p.mode === 'open' },
    fetch: { label: 'Open water under the wind', min: 10, max: 2000, step: 10, value: 1000, unit: 'km', digits: 0, when: (p) => p.mode === 'open' },
    hours: { label: 'Wind has blown for', min: 1, max: 72, step: 1, value: 24, unit: 'h', digits: 0, when: (p) => p.mode === 'open' },
    clean: { label: 'One tidy row of waves', value: false, when: (p) => p.mode === 'open' },
    swell: { label: 'Wave height out at sea', min: 0.3, max: 3, step: 0.1, value: 1.5, unit: 'm', digits: 1, when: (p) => p.mode === 'beach' },
    period: { label: 'Seconds between waves', min: 5, max: 14, step: 0.5, value: 8, unit: 's', digits: 1, when: (p) => p.mode === 'beach' },
    slope: { label: 'Slope of the beach', min: 2, max: 12, step: 0.5, value: 4, unit: '%', digits: 1, when: (p) => p.mode === 'beach' },
    uplift: { label: 'Jump of the seabed', min: 0.5, max: 6, step: 0.5, value: 3, unit: 'm', digits: 1, when: (p) => p.mode === 'tsunami' },
    depth: { label: 'Depth of the ocean', min: 1, max: 6, step: 0.5, value: 4, unit: 'km', digits: 1, when: (p) => p.mode === 'tsunami' },
  },
  actions: { rogue: 'Rogue wave', quake: 'Shake the seabed', reset: 'Reset' },
  readouts: { a: { open: 'Wind', beach: 'Breaking', tsunami: 'Time' }, b: 'Wave height', c: { open: 'Wave length', beach: 'Wave length', tsunami: 'Place' }, d: { open: 'Wave speed', beach: 'It breaks', tsunami: 'Wave speed' } },
  notes: {
    crest: { title: 'The crest moves on', text: 'Follow a crest and then the ship. The shape runs across the sea; the ship only goes up and down and a little to and fro.' },
    deep: { title: 'Calm below', text: 'The red dots are bits of water. Half a wavelength down they hardly move, even in a storm.' },
    foot: { title: 'The wave feels the bottom', text: 'Near the sand the circles are squashed flat and the wave slows down. The waves behind catch up, so they stand closer and higher.' },
    lip: { title: 'Here it breaks', text: 'The wave has grown to about four fifths of the depth of the water. The crest outruns the rest and falls over.' },
    fault: { title: 'A crack in the seabed', text: 'Two plates meet here. When they slip, the seabed jumps and lifts all the water above it.' },
    town: { title: 'The coast', text: 'Heights of the water are drawn about 250 times larger than the depth of the ocean, or you would not see the wave at all.' },
  },
  anchors: ['white', 'tower', 'wind', 'rogue', 'orbit', 'foam', 'far', 'wave', 'bottom'],

  build(s) {
    const { p } = s;
    s.ground(-3.35);
    const scenes = { open: open(s), beach: beach(s), tsunami: tsunami(s) };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); },
        wind: () => scenes.open.shape(), fetch: () => scenes.open.shape(), hours: () => scenes.open.shape(), clean: () => scenes.open.shape(),
        swell: () => scenes.beach.shape(), period: () => scenes.beach.shape(), slope: () => scenes.beach.shape(), depth: () => scenes.tsunami.shape(),
      },
      act: {
        rogue() { s.set('mode', 'open'); s.set('clean', false); scenes.open.rogue(); },
        quake() { s.set('mode', 'tsunami'); scenes.tsunami.quake(); },
        reset() { for (const [k, v] of Object.entries({ wind: 20, fetch: 1000, hours: 24, clean: false, swell: 1.5, period: 8, slope: 4, uplift: 3, depth: 4 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- open sea ----------

function open(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(6);
  const W = 9, D = 5, DEEP = 3.2, MAIN = s.low ? 16 : 24, N = MAIN + (s.low ? 6 : 10), SHIP = 80;
  const NX = s.low ? 64 : 96, NZ = s.low ? 18 : 28, sea = water(s, { w: W, d: D, h: DEEP, nx: NX, nz: NZ, opacity: 0.6 }); sea.position.x = 0.4; root.add(sea);
  // A pier at sea level carries things of known size. M is metres per scene unit; it follows the waves.
  root.add(s.box(1.42, DEEP - 0.12, D - 0.06, '#a39a8b', { at: [-4.88, -DEEP / 2 - 0.06, 0], tex: 'stone', texSize: 1.3, r: 0 }), s.box(1.5, 0.16, D, 'concrete', { at: [-4.87, -0.05, 0], r: 0.03, texSize: 1.6 }), s.box(1.44, 0.3, D - 0.03, '#6f7a5c', { at: [-4.87, -0.34, 0], tex: 'stone', texSize: 0.9, r: 0 })); // a quay of stone with weed along the waterline
  for (const z of [-2.05, -0.7, 0.3, 2.05]) root.add(s.lathe([[0.05, 0], [0.036, 0.03], [0.034, 0.08], [0.056, 0.1], [0.05, 0.125], [0, 0.13]], 'iron', { at: [-4.22, 0.03, z], seg: 20 })); for (let i = 0; i < 6; i++) root.add(s.box(1.5, 0.002, 0.012, '#8b867b', { at: [-4.87, 0.031, -2 + i * 0.8], cast: false }));
  const block = tower(s, { w: 0.5, h: 0.9, d: 0.5, name: 'stone', floors: 9 }), man = person(s, { h: 1, shirt: 'red' }); block.position.set(-4.8, 0.03, 0.9); man.position.set(-4.4, 0.03, 1.6); root.add(block, man);
  const boat = ship(s, { l: 1, hull: 'red' }), yacht = sailboat(s, { l: 1 }); root.add(boat, yacht);
  const dots = s.many('ball', 36, 'hot', { r: 0.055, cast: false }); root.add(dots.mesh);
  const rings = Array.from({ length: 24 }, () => { const m = s.ring(1, 0.02, 'ink', { cast: false, seg: 40 }); root.add(m); return m; });
  const gusts = [0, 1, 2, 3].map(() => { const a = s.arrow('sky', { r: 0.05 }); root.add(a); return a; });
  const flecks = s.many('ball', 190, 'foam', { r: 0.055, cast: false, seg: 1 }), spots = Array.from({ length: 190 }, () => [rand.range(-W / 2, W / 2), rand.range(-D / 2, D / 2), rand.range(0.6, 1.3)]); root.add(flecks.mesh);
  const comp = Array.from({ length: N }, () => ({ f0: rand() * TAU, to: null }));
  const on = (f) => () => root.visible && f();
  const flat = new s.THREE.Quaternion(); let horse = [0, 0, 1], high = 0.5, chief = 0;
  let st = seaState(20, 1000, 24), M = 24, time = 0, clock = 1, boost = 1, target = { x: 0.6, t: -99 }, pull = 0;
  const width = s.label('', on(() => [0.4, -DEEP - 0.02, D / 2]), { side: 'bottom', plain: true });
  s.label('28 m', on(() => block.visible && [-4.8, 0.03 + 28 / M, 0.9]), { side: 'top' }); s.label('wind', on(() => gusts[1].visible && [gusts[1].position.x, 1.55, -0.4]), { side: 'top', tone: 'cold' });
  // Sum of the wave trains at a point; also the shift of water at depth y (circles that shrink downwards).
  const eta = (x, z) => { let y = 0; for (const c of comp) { const f = c.k * (x + W / 2) + c.kz * z - c.w * time; y += c.A * Math.cos(f) + c.B * Math.sin(f); } y *= boost; return (y + (0.18 * y * Math.abs(y)) / (st.H * boost + 0.01) * (y > 0 ? 1 : 0.6)) / M; };
  // The same sum on the whole net of the surface: sines of x and of z are worked out once each and then combined, which is twenty times faster.
  const field = new Float32Array((NX + 1) * (NZ + 1)), CA = new Float32Array(N * (NX + 1)), SA = new Float32Array(N * (NX + 1)), sweep = () => {
    comp.forEach((c, n) => { for (let i = 0; i <= NX; i++) { const a = (c.k * W * i) / NX - c.w * time; CA[n * (NX + 1) + i] = Math.cos(a); SA[n * (NX + 1) + i] = Math.sin(a); } });
    for (let j = 0; j <= NZ; j++) {
      const row = j * (NX + 1); for (let i = 0; i <= NX; i++) field[row + i] = 0;
      comp.forEach((c, n) => { const b = c.kz * D * (j / NZ - 0.5), C = Math.cos(b), S = Math.sin(b), P = c.A * C + c.B * S, Q = c.B * C - c.A * S, o = n * (NX + 1); if (P || Q) for (let i = 0; i <= NX; i++) field[row + i] += CA[o + i] * P + SA[o + i] * Q; });
      for (let i = 0; i <= NX; i++) { const y = field[row + i] * boost; field[row + i] = (y + (0.18 * y * Math.abs(y)) / (st.H * boost + 0.01) * (y > 0 ? 1 : 0.6)) / M; }
    }
  };
  const move = (x, y, z) => { let dx = 0, dy = 0; for (const c of comp) { const f = c.k * (x + W / 2) + c.kz * z - c.w * time, e = Math.exp(c.k * y); dx -= (c.A * Math.sin(f) - c.B * Math.cos(f)) * e; dy += (c.A * Math.cos(f) + c.B * Math.sin(f)) * e; } return [(dx * boost) / M, (dy * boost) / M]; };
  s.anchor('crest', on(() => { let best = [-9, 0]; for (let i = 0; i < 20; i++) { const x = -1 + i * 0.12, y = eta(x, 1.6); if (y > best[0]) best = [y, x]; } return [best[1] + 0.4, best[0] + 0.02, 1.6]; }));
  s.anchor('white', on(() => horse)); s.anchor('deep', on(() => [2.6, -DEEP * 0.75, D / 2])); s.anchor('tower', on(() => (block.visible ? [-4.8, 0.03 + 20 / M, 1.15] : [-4.4, 0.3, 1.6]))); s.anchor('wind', on(() => [gusts[2].position.x, 1.5, 0.4]));
  s.anchor('rogue', on(() => [target.x + 0.4, eta(target.x, 0.2) + 0.03, 0.2])); s.anchor('orbit', on(() => { const y = -0.12, [dx, dy] = move(-0.2, y, D / 2); return [0.2 + dx, y + dy, D / 2 + 0.05]; }));
  return {
    root,
    shape() {
      st = seaState(p.wind, p.fetch, p.hours);
      M = p.clean ? st.L / 4.2 : clamp(st.L / 5, 2.5, 24); boost = p.clean ? (0.24 * M) / (st.H / 2) : 1;
      const wp = TAU / st.T, sigma = st.H / 4;
      comp.forEach((c, i) => {
        // Slices of the wave spectrum with equal energy each, spread around the peak.
        // The last few trains are the short, steep waves of the tail: little energy, but they make the sea look rough.
        const tail = i >= MAIN, u = (i + 0.5) / MAIN, w = p.clean ? wp : tail ? wp * (2.4 + (1.6 * (i - MAIN)) / (N - MAIN)) : wp * (1.25 / -Math.log(u)) ** 0.25, turn = p.clean ? 0 : 0.5 * Math.sin(i * 2.4), k = ((w * w) / G) * M;
        c.w = w; c.k = k * Math.cos(turn); c.kz = k * Math.sin(turn); c.amp = p.clean ? (i ? 0 : st.H / 2) : tail ? 0.24 * sigma * Math.sqrt(2 / (N - MAIN)) : sigma * Math.sqrt(2 / MAIN);
        c.A = c.a = c.amp * Math.cos(c.f0); c.B = c.b = c.amp * Math.sin(c.f0); c.to = null;
      });
      pull = 0; target.t = -99;
      const big = M > 16; boat.visible = !p.clean && big; yacht.visible = !p.clean && !big; boat.scale.setScalar(SHIP / M / 4); yacht.scale.setScalar(10 / M / 2); block.visible = M > 13; block.scale.setScalar(28 / M / 0.9); man.scale.setScalar(1.8 / M);
      width.set(`${fmt(W * M, 0)} m`); clock = 1;
    },
    rogue() {
      // Every wave train is steered so that most crests meet at one place a little later.
      target = { x: -1, t: time + 11 };
      const g = 5 / Math.sqrt(2 * MAIN);
      for (const c of comp) { const f = c.k * (target.x + W / 2) + c.kz * 0.2 - c.w * target.t; c.to = [g * c.amp * Math.cos(f) + 0.2 * c.a, g * c.amp * Math.sin(f) + 0.2 * c.b]; }
      pull = 1;
    },
    update(dt, t) {
      time += dt * (M > 16 ? 1.6 : 1); // large waves are shown a little faster than life
      if (pull > 0) { pull -= dt / 1.6; for (const c of comp) if (c.to) { const k = Math.min(1, dt * 2.2); c.A += (c.to[0] - c.A) * k; c.B += (c.to[1] - c.B) * k; } }
      else if (target.t > 0 && time > target.t + 14) for (const c of comp) { const k = Math.min(1, dt * 0.35); c.A += (c.a - c.A) * k; c.B += (c.b - c.B) * k; } // some time after the rogue wave the sea is as rough as before
      sweep(); sea.set((x, z) => field[Math.round((z / D + 0.5) * NZ) * (NX + 1) + Math.round((x / W + 0.5) * NX)]);
      const float = (o, x, z, half) => { const a = eta(x - half, z), b = eta(x + half, z), [dx] = move(x, 0, z); o.position.set(x + 0.4 + dx, (a + b + eta(x, z)) / 3, z); o.rotation.z = Math.atan2(b - a, 2 * half) * 0.9; o.rotation.x = Math.atan2(eta(x, z - 0.2) - eta(x, z + 0.2), 0.4) * 0.5; };
      float(boat, 2, 0.2, (SHIP / 2 / M) * 0.7); float(yacht, 0.7, 0.4, (5 / M) * 0.8);
      // White horses: crests that spill once the wind is a fresh breeze or more.
      const white = clamp((p.wind - 6) / 14, 0, 1) * (p.clean ? 0 : 1);
      let tall = 0.05, best = -1, top0 = -9, now = -9; const lim = Math.min(0.18, 0.55 * high), span = Math.min(0.167, 0.35 * high); // in a lull the highest crests there are still spill
      spots.forEach(([x, z, k], i) => {
        const y = eta(x, z), top = (y * M) / st.H, lead = i === chief || Math.hypot(x - spots[chief][0], (z - spots[chief][1]) * 0.6) < 0.3, q = k * Math.max(lead && top > 0 ? 0.6 : 0, clamp((top - lim) / span, 0, 1)); tall = Math.max(tall, top);
        if (white > 0 && (lead || i / 190 < white) && q > 0) flecks.turn(i, x + 0.4, y + 0.01, z, [q * 0.8, 0.35, q * 1.8], flat); else flecks.hide(i);
        if (i === chief) { now = top; horse = [x + 0.4, y + 0.02, z]; }
        if (z > 0.3 && Math.abs(x) < 3.2 && top > top0) { top0 = top; best = i; }
      });
      if (now < 0.05 || top0 > now + 0.15) chief = best; // the crest that the note points at
      flecks.done(); high = tall;
      const spot = (i) => [[-2.4, -0.2, 2][i % 3], -0.12 - Math.floor(i / 3) * 0.26];
      for (let i = 0; i < 36; i++) { const [x, y] = spot(i), [dx, dy] = move(x, y, D / 2); dots.at(i, x + 0.4 + dx, y + dy, D / 2 + 0.03); } dots.done();
      rings.forEach((r, i) => { const [x, y] = spot(i), R = (st.H / 2 / M) * boost * Math.exp(comp[0].k * y); r.visible = p.clean && R > 0.012; r.position.set(x + 0.4, y, D / 2 + 0.02); r.scale.set(R, R, 1); });
      gusts.forEach((a, i) => { const u = (t * (0.06 + p.wind * 0.014) + i * 0.27) % 1, x = -4 + u * 8; a.set([x, 1.5, -1.2 + i * 0.8], [x + (0.2 + p.wind * 0.035) * Math.sin(Math.PI * u), 1.5, -1.2 + i * 0.8]); });
      if ((clock += dt) < 0.15) return; clock = 0;
      const b = beaufort(p.wind); s.read('a', `Force ${b}, ${FORCE[b][1]}`); s.read('b', `${fmt(st.H, 1)} m (highest third)${st.full ? '' : st.timeLimited ? ', still growing' : ', too little open water'}`); s.read('c', `about ${fmt(st.L, 0)} m`); s.read('d', `${fmt((G * st.T) / TAU, 1)} m/s, one every ${fmt(st.T, 1)} s`);
    },
  };
}

// ---------- waves on a beach ----------

function beach(s) {
  const { p, THREE } = s, root = s.add(s.group());
  const V = 3, DEEP = 7, X0 = -5, SHORE = 2.7, NX = s.low ? 120 : 200, NZ = 12, D = 4.4; // V: metres per unit upwards
  const bed = (x) => (((x - SHORE) / (SHORE - X0)) * DEEP) / V; // sand height in units
  // Sea floor and beach: ripples under the water, a dune with grass behind the dry sand.
  const wild = noise(s.rng(7)), dune = (x, z) => bed(x) + 0.42 * clamp((x - 3.9) * 1.1, 0, 1) ** 1.6 * (0.55 + 0.9 * wild(z * 0.8, 3, 2)) + 0.035 * clamp((x - 2.9) * 2, 0, 1) * (wild(x * 3, z * 3, 3) - 0.5) + (x < SHORE - 0.4 ? 0.016 * Math.sin(x * 17 + 2 * wild(x, z * 0.8)) : 0);
  const shore = landscape(s, { w: 10, d: D, nx: s.low ? 120 : 240, nz: s.low ? 36 : 70, base: -2.75, tex: 'sand', size: 1.6, grounds: [['sand', 1.1, 0.7, 'sand'], ['sand', 1.1, 0.6, '#c2a877'], ['grass', 0.8, 0.9, '#94a35f']], layers: [[(x, z) => 0.16 + 0.05 * wild(x, z), '#dcc592'], [(x, z) => 0.5 + 0.12 * wild(x * 0.6, z), '#cbb07c'], [(x, z) => 0.85 + 0.2 * wild(x * 0.5 + 4, z), '#b5976a'], [9, '#a08a6c']] });
  shore.set(dune, (x, z) => { const wetness = clamp((SHORE + 0.35 - x) * 2.2, 0, 1), g = clamp((x - 4.05 + 0.9 * (wild(x * 2, z * 2, 3) - 0.5)) * 2.4, 0, 1); return [(1 - wetness) * (1 - g), wetness, g]; }); root.add(shore);
  { const blades = s.many(new THREE.ConeGeometry(0.012, 1, 4).translate(0, 0.5, 0), 190, '#8ea35c', { rough: 0.9 }), r2 = s.rng(3), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(); root.add(blades.mesh); for (let i = 0; i < 190; i++) { const c = i % 14, x = 4.2 + 0.75 * ((c * 0.618) % 1) + r2.gauss() * 0.05, z = clamp(-2 + 4 * ((c * 0.377) % 1) + r2.gauss() * 0.06, -2.15, 2.15); blades.turn(i, Math.min(4.96, x), dune(Math.min(4.96, x), z) - 0.02, z, [1, r2.range(0.16, 0.36), 1], q0.setFromEuler(e0.set(r2.gauss() * 0.28, 0, r2.gauss() * 0.28))); } blades.done(); }
  { const towel = s.group(s.box(0.62, 0.012, 0.3, 'physics', { tex: 'fabric', texSize: 0.2 }), s.box(0.1, 0.013, 0.301, 'white', { at: [0.2, 0.001, 0], tex: 'fabric', texSize: 0.2 }), s.box(0.1, 0.013, 0.301, 'white', { at: [-0.2, 0.001, 0], tex: 'fabric', texSize: 0.2 })), pole = s.group(s.cyl(0.013, 0.95, 'white', { at: [0, 0.45, 0] })), N8 = 8; towel.position.set(3.78, dune(3.78, -0.75) + 0.02, -0.75); towel.rotation.set(0, 0.25, 0.09); for (let i = 0; i < N8; i++) pole.add(s.mesh(new THREE.SphereGeometry(0.62, 6, 10, (i / N8) * 6.2832, 6.2832 / N8, 0, 0.92).scale(1, 0.75, 1), i % 2 ? 'white' : 'red', { side: 'double', rough: 0.9, at: [0, 0.46, 0] })); pole.position.set(3.95, dune(3.95, -0.95), -0.95); pole.rotation.z = 0.16; root.add(towel, pole); }
  for (const [x, z, h] of [[4.75, -1.75, 1.1], [4.6, 1.75, 0.9]]) root.add(s.add(tree(s, { h, seed: z, kind: 'pine' }), x, dune(x, z) - 0.03, z));
  const man = person(s, { h: 0.6, shirt: 'orange' }); man.position.set(4.1, bed(4.1), 0.9); man.rotation.y = -1.7; root.add(man);
  const top = s.surface(NX, NZ, 1, 1, 'water', { paint: true, opacity: 0.88, rough: 0.25, cast: false }); root.add(top);
  const wall = strip(s, NX, 'water', { plain: true, opacity: 0.5 }); root.add(wall.mesh);
  const FOAM = s.low ? 420 : 900, foam = mist(s, FOAM, '#ffffff', '#b9d3da'), dots = s.many('ball', 60, 'hot', { r: 0.045, cast: false }); root.add(foam.mesh, dots.mesh);
  const c1 = s.arrow('accent', { r: 0.045 }), c2 = s.arrow('accent', { r: 0.045 }); root.add(c1, c2);
  const on = (f) => () => root.visible && f();
  let xb = 1, scale = 40, time = 0, clock = 1, lean = 0, crestX = 1, kind = '';
  const l1 = s.label('', on(() => [-3.4, 1.05, 1]), { side: 'top' }), l2 = s.label('', on(() => [xb - 0.5, 1.35, 1]), { side: 'top' }), wide = s.label('', on(() => [-1.1, -2.75, D / 2]), { side: 'bottom', plain: true });
  const q = { k: [], F: [], H: [], broken: [] }, at = (arr, x) => { const u = clamp(((x - X0) / (SHORE - X0)) * NX, 0, NX - 0.001), i = Math.floor(u); return arr[i] + (arr[i + 1] - arr[i]) * (u - i); };
  // Crest shape: a smooth swell far out, a narrow crest over a long trough in shallow water.
  const wave = (x, z) => {
    if (x >= SHORE) { const f = q.F[NX] - time * (TAU / p.period) + z * 0.25; return { y: 0.05 + 0.13 * p.swell ** 0.5 * (0.5 + 0.5 * Math.cos(f)), dx: 0, s: 0 }; }
    const H = at(q.H, x), h = Math.max(0.15, -bed(x) * V), steep = clamp(H / h / 0.78, 0, 1), f0 = at(q.F, x) - (time * TAU) / p.period + z * 0.25, b = at(q.broken, x), f = f0 + 0.55 * steep * steep * Math.sin(f0);
    const n = 1 + 3.2 * steep ** 1.5, c = ((1 + Math.cos(f)) / 2) ** n, mean = 0.5 / n ** 0.55;
    const near = Math.exp(-(((x - xb - 0.12) / 0.55) ** 2)); // the crest topples where the wave breaks
    return { y: (H * (c - mean)) / V, dx: lean * near * (H / V) * c ** 3, s: c, b, drop: near * lean * c ** 8 * (H / V) * 0.35 };
  };
  s.anchor('foot', on(() => [xb - 1.4, bed(xb - 1.4) + 0.06, D / 2])); s.anchor('lip', on(() => { const w = wave(crestX, D / 2); return [crestX + w.dx, w.y, D / 2]; })); s.anchor('foam', on(() => [(xb + SHORE) / 2, 0.12, 1])); s.anchor('far', on(() => [-3.6, 0.1, D / 2]));
  const wet = s.tone('water'), white = s.tone('foam'), pale = s.tone('teal').lerp(s.tone('water'), 0.4), mix = new THREE.Color();
  return {
    root,
    shape() {
      const L = DEEP / (p.slope / 100); scale = L / (SHORE - X0); // metres per unit along the beach
      const k0 = waveNumber(p.period, 400), cg0 = (TAU / p.period / k0) / 2; let F = 0, hit = false, since = 0; xb = SHORE;
      for (let i = 0; i <= NX; i++) {
        const x = X0 + ((SHORE - X0) * i) / NX, h = Math.max(0.12, -bed(x) * V), k = waveNumber(p.period, h), kh = k * h, cg = (TAU / p.period / k) * (0.5 + kh / Math.sinh(Math.min(50, 2 * kh)));
        F += (k * (SHORE - X0) * scale) / NX; let H = p.swell * Math.sqrt(cg0 / cg);
        if (!hit && H > 0.78 * h) { hit = true; xb = x; }
        if (hit) { since += (SHORE - X0) / NX; H = h * (0.5 + 0.28 * Math.exp(-since * 1.6)); }
        q.k[i] = k; q.F[i] = F; q.H[i] = H; q.broken[i] = hit ? 1 : 0;
      }
      const iri = p.slope / 100 / Math.sqrt(p.swell / ((G * p.period ** 2) / TAU));
      kind = iri < 0.5 ? 'Spilling: foam slides down the front' : iri < 3.3 ? 'Plunging: the crest curls over' : 'Surging'; lean = clamp(iri * 1.9, 0.35, 1.7);
      wide.set(`${fmt(L, 0)} m, drawn steeper than it is`); clock = 1;
    },
    update(dt, t) {
      time += dt;
      const g = top.geometry.attributes.position, col = top.geometry.attributes.color, n = NX + 1; let best = -9;
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const x = X0 + (i / NX) * (4.3 - X0), z = -D / 2 + (j / NZ) * D, w = wave(x, z), X = Math.max(X0, x + w.dx), y = w.y - (w.drop || 0), m = j * n + i;
        g.setXYZ(m, X, y, z);
        const f = w.b ? clamp(w.s * 1.6 - 0.25, 0, 1) : clamp((w.dx || 0) * 1.4, 0, 0.7);
        (x > SHORE ? mix.copy(pale).lerp(white, 0.55) : mix.copy(wet).lerp(pale, clamp(1 + bed(x) / 1.6, 0, 0.8) * 0.6).lerp(white, f)).toArray(col.array, m * 3);
        if (j === NZ) { wall.set(i, X, Math.max(y, bed(X)), bed(x), z + 0.004, x); if (w.s && x > xb - 1.5 && x < xb + 1.5 && w.y > best) { best = w.y; crestX = x; } }
      }
      g.needsUpdate = col.needsUpdate = true; wall.done(); top.geometry.computeVertexNormals();
      for (let i = 0; i < FOAM; i++) {
        const x = xb + 0.1 + ((i * 0.618) % 1) * (SHORE - xb), z = -D / 2 + ((i * 0.377) % 1) * D, w = wave(x, z);
        if (w.s > 0.35) foam.at(i, x + w.dx + 0.08 * Math.sin(i), w.y + 0.015 + 0.03 * Math.sin(t * 5 + i), z, clamp((w.s - 0.35) * 2, 0, 1) * (0.15 + (i % 5) * 0.035), 0.82, 0.9); else foam.hide(i);
      }
      foam.done();
      for (let i = 0; i < 60; i++) {
        const x = -4.5 + (i % 10) * 0.62, r = Math.floor(i / 10) / 6, h = -bed(x) * V, y0 = -(0.06 + r * 0.92) * h, k = at(q.k, x), f = at(q.F, x) - (time * TAU) / p.period + (D / 2) * 0.25, a = at(q.H, x) / 2, sh = Math.sinh(k * h);
        if (x > xb - 0.25) { dots.hide(i); continue; }
        dots.at(i, x - (a * Math.cosh(k * (y0 + h)) / sh / scale) * Math.sin(f), (y0 + (a * Math.sinh(k * (y0 + h)) / sh) * Math.cos(f)) / V, D / 2 + 0.03);
      }
      dots.done();
      const speed = (x) => TAU / p.period / at(q.k, x), v1 = speed(-4.4), v2 = speed(xb - 0.3);
      c1.set([-3.9, 0.95, 1], [-3.9 + v1 * 0.13, 0.95, 1]); c2.set([xb - 0.9, 1.25, 1], [xb - 0.9 + v2 * 0.13, 1.25, 1]);
      if ((clock += dt) < 0.2) return; clock = 0;
      l1.set(`${fmt(v1, 1)} m/s`); l2.set(`${fmt(v2, 1)} m/s`);
      s.read('a', kind); s.read('b', `${fmt(p.swell, 1)} m at sea, ${fmt(at(q.H, xb - 0.05), 1)} m when it breaks`); s.read('c', `${fmt(TAU / at(q.k, -4.8), 0)} m, then ${fmt(TAU / at(q.k, xb - 0.05), 0)} m`); s.read('d', `Where the water is ${fmt(-bed(xb) * V, 1)} m deep`);
    },
  };
}

// ---------- a tsunami crosses an ocean ----------

function tsunami(s) {
  const { p, THREE } = s, root = s.add(s.group());
  const KM = 40, X0 = -5, N = 351, COAST = 3.78, D = 3.4, UP = 6, FX = -2.6; // 40 km per unit; waves are drawn 6 m per unit
  const eta = new Float64Array(N + 2), u = new Float64Array(N + 2), h = new Float64Array(N + 2), shift = new Float64Array(N + 2);
  const sea = water(s, { w: 9.98, d: D - 0.03, h: 2.72, nx: 200, nz: 4, opacity: 0.6 }); root.add(sea);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  // Seabed: deep floor, a fault, the long climb to a shelf, then the coast. Heights in units.
  const floor = (x) => -2.6 + 2.52 * ease((x - 1.5) / 1.9) ** 1.15 + (x > 3.65 ? (x - 3.65) * 0.62 : 0);
  let lift = 0;
  const jump = (x) => (x < FX ? 0 : Math.exp(-(((x - FX - 0.55) / 0.62) ** 2)));
  const bed = (x) => floor(x) + lift * 0.42 * jump(x) + (x < FX ? -0.12 * ease(1 - (FX - x) / 0.6) : 0);
  const wild = noise(s.rng(9)), land = s.surface(200, 40, 10, D, 'sand', { paint: true, rough: 0.95 }); root.add(land); if (!s.low) { land.material = land.material.clone(); dressLand(land.material, [{ tex: 'rock', size: 1.4, bump: 1, where: (y, up, T) => T.float(1).sub(T.smoothstep(-1.4, -0.7, y)) }, { tex: 'sand', size: 1, bump: 0.6, where: (y, up, T) => T.smoothstep(-1.4, -0.7, y).mul(T.float(1).sub(T.smoothstep(0.04, 0.16, y))) }, { tex: 'grass', size: 0.7, bump: 0.9, where: (y, up, T) => T.smoothstep(0.04, 0.16, y) }]); }
  const face = strip(s, 200, 'rock'); root.add(face.mesh, s.box(0.02, 4, D, 'rock', { at: [5, -1.3, 0] }));
  const crack = s.rope(6, 'lava', { r: 0.03, cast: false }); root.add(crack.bodies.mesh, crack.joints.mesh);
  const homes = [[4.45, 0.9, 'white'], [4.72, 0.1, 'sand'], [4.5, -0.9, 'white']].map(([x, z, wall]) => { const o = house(s, { w: 0.34, h: 0.24, d: 0.28, wall }); o.position.set(x, bed(x) - 0.02, z); o.rotation.y = -Math.PI / 2; root.add(o); return o; }); for (const [x, z, h] of [[4.8, 1.35, 0.4], [4.85, 0.6, 0.34], [4.88, -0.4, 0.42], [4.75, -1.4, 0.36], [4.35, 0.4, 0.26], [4.4, -0.35, 0.28]]) { const o = tree(s, { h, seed: x * 9 + z }); o.position.set(x, bed(x) - 0.02, z); root.add(o); }
  const vessel = ship(s, { l: 0.75, hull: 'red' }); root.add(vessel);
  const dots = s.many('ball', 90, 'hot', { r: 0.045, cast: false }); root.add(dots.mesh);
  const up = s.arrow('lava', { r: 0.07 }); root.add(up);
  const on = (f) => () => root.visible && f();
  let time = 0, since = 99, clock = 1, top = { x: FX, y: 0 };
  const speedAt = (x) => Math.sqrt(G * h[clamp(Math.round((x - X0) * KM), 1, N)]);
  const tag = s.label('', on(() => since < 90 && since > 1.5 && top.y > 0.1 && [top.x, top.y / UP + 0.12, 0]), { side: 'top', tone: 'physics', priority: 2 });
  s.label('ocean floor', on(() => [0.4, -2.55, D / 2]), { side: 'top', plain: true });
  s.anchor('fault', on(() => [FX + 0.5, bed(FX + 0.5) + 0.05, D / 2])); s.anchor('wave', on(() => [top.x, top.y / UP + 0.02, D / 2])); s.anchor('bottom', on(() => [clamp(top.x, -2.4, 1), -2.2, D / 2])); s.anchor('town', on(() => homes[0].position));
  const sand = s.tone('sand'), rock = s.tone('rock'), green = s.tone('grass'), mix = new THREE.Color();
  const paintBed = () => {
    land.set((x, z) => bed(x) + (x > COAST + 0.2 ? 0.07 * (wild(x * 2.5, z * 2, 2) - 0.5) * clamp((D / 2 - Math.abs(z)) * 5, 0, 1) : 0.06 * (wild(x * 1.6, z * 1.6, 3) - 0.5) * clamp((-1.2 - bed(x)) * 2, 0, 1) * clamp((D / 2 - Math.abs(z)) * 5, 0, 1)), (x, z, y) => (x > COAST + 0.25 + 0.1 * (wild(z * 2, 4) - 0.5) ? green : mix.copy(rock).lerp(sand, clamp((y + 2.4) / 2, 0.15, 1))));
    for (let i = 0; i <= 200; i++) { const x = X0 + i * 0.05; face.set(i, x, bed(x), -3.3, D / 2); } face.done();
    crack.set([[FX - 0.05, bed(FX) + 0.02, D / 2 + 0.02], [FX + 0.5, -2.85, D / 2 + 0.02], [FX + 1.2, -3.05, D / 2 + 0.02], [FX + 2.1, -3.2, D / 2 + 0.02]]);
  };
  const calmDown = () => { eta.fill(0); u.fill(0); shift.fill(0); time = 0; lift = 0; top = { x: FX, y: 0 }; paintBed(); };
  return {
    root,
    shape() { for (let i = 0; i <= N + 1; i++) h[i] = Math.max(40, (-floor(X0 + i / KM) / 2.6) * p.depth * 1000); },
    start() { calmDown(); since = -1.5; },
    quake() { calmDown(); since = 0; },
    update(dt, t) {
      since += dt;
      const was = lift; if (since < 90) lift = ease(since / 0.8);
      if (lift !== was) { for (let i = 1; i <= N; i++) eta[i] += (lift - was) * p.uplift * jump(X0 + i / KM); paintBed(); }
      // Shallow-water equations on a 1 km grid, a hundred times faster than life. The left end lets waves out.
      let left = dt * 100; const dx = 1000;
      while (left > 0 && since > 0 && since < 90) {
        const q = Math.min(2, left); left -= q; time += q;
        for (let i = 1; i < N; i++) u[i] -= ((q * G) / dx) * (eta[i + 1] - eta[i]);
        u[N] = 0; for (let i = 280; i < N; i++) u[i] /= 1 + (q * 0.003 * Math.abs(u[i])) / Math.max(5, h[i] + eta[i]); for (let i = 0; i < 40; i++) { const k = 1 - 0.0009 * (40 - i) * q; u[i] *= k; eta[i] *= k; }
        for (let i = 1; i <= N; i++) { eta[i] -= (q / dx) * (u[i] * 0.5 * (h[i] + h[i + 1]) - u[i - 1] * 0.5 * (h[i - 1] + h[i])); shift[i] += u[i] * q; }
      }
      top = { x: FX, y: 0.02 }; for (let i = 100; i <= N; i++) if (eta[i] > top.y) top = { x: X0 + i / KM, y: eta[i] };
      const level = (x) => eta[clamp(Math.round((x - X0) * KM), 1, N)] / UP;
      sea.set((x) => { const y = level(x), b = bed(x); return y < b ? b - 0.03 : y + (x < COAST ? 0.006 * Math.sin(x * 9 + t * 2) : 0); });
      // The water moves to and fro at every depth. Its real shift is some 15 metres in the open sea, drawn about 500 times larger.
      for (let i = 0; i < 90; i++) { const x = -4.6 + (i % 15) * 0.5, b = bed(x), y = b + 0.12 + ((Math.floor(i / 15) + 0.2) / 6) * (-b - 0.1), k = clamp(Math.round((x - X0) * KM), 1, N); if (x > 2.7) dots.hide(i); else dots.at(i, x + clamp(shift[k] * 0.012, -0.45, 0.45), y + (level(x) * (y - b)) / -b, D / 2 + 0.03); } dots.done();
      vessel.position.set(-0.4, level(-0.4) + 0.01, -0.3);
      up.set([FX + 0.55, -3.1, D / 2 + 0.1], [FX + 0.55, -3.1 + (since > -0.5 && since < 3.2 ? 0.55 : 0), D / 2 + 0.1]);
      if ((clock += dt) < 0.15) return; clock = 0;
      const v = speedAt(top.x), started = since > 0 && since < 90;
      tag.set(`${fmt(v * 3.6, 0)} km/h · ${fmt(top.y, 1)} m high`);
      s.read('a', started ? `${fmt(time / 60, 0)} minutes after the quake` : 'Press “Shake the seabed”'); s.read('b', started ? `${fmt(top.y, 1)} m` : '–'); s.read('c', started ? 'About 60 km out at sea' : '–'); s.read('d', `${fmt(v * 3.6, 0)} km/h`);
    },
  };
}

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones, sharp turns the hollows into crests. */
function noise(rand) {
  const G = Array.from({ length: 1024 }, () => rand()), q = (a, b) => G[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1, sharp = false) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { const v = one(x + i * 7.3, y - i * 3.1); h += k * (sharp ? 1 - Math.abs(2 * v - 1) : v); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}

/**
 * Land cut out as a block of w × d: a skin with several grounds over cut faces that show the layers below.
 * grounds: up to four [scan, size of a tile, relief, colour]; layers: [[lower edge below the skin, colour], …] from the top down.
 * .set((x, z) => height, (x, z, height, level) => [weight of each ground])
 */
function landscape(s, { w, d, nx, nz, base = 0, grounds, layers, tex = 'rock', size = 1.6 }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, 'white', { paint: true, rough: 0.96 }), { position: P, normal: N, color: C } = top.geometry.attributes, K = new THREE.BufferAttribute(new Float32Array(P.count * 4), 4), hue = grounds.map((q) => s.tone(q[3])), L = layers.length;
  top.geometry.setAttribute('kinds', K); top.material = top.material.clone(); top.material.side = THREE.FrontSide; g.add(top);
  const rock = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) { dressLand(top.material, grounds.map(([scan, tile, bump], i) => ({ tex: scan, size: tile, bump, where: (y, up, T) => T.attribute('kinds', 'vec4')['xyzw'[i]] }))); dress(rock, { tex, size, bump: 0.9, shade: 0.8 }); }
  const walls = [[nx, 0, 1], [nz, 1, 0], [nx, 0, -1], [nz, -1, 0]].map(([n, ax, az]) => {
    const m = n + 1, p = new Float32Array(m * L * 6), q = new Float32Array(m * L * 6), c = new Float32Array(m * L * 6), idx = [];
    layers.forEach(([, colour], k) => { const t = s.tone(colour); for (let i = 0; i < m; i++) for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3, u = i / n - 0.5; p[o] = ax ? (ax * w) / 2 : az * u * w; p[o + 2] = az ? (az * d) / 2 : -ax * u * d; q[o] = ax; q[o + 2] = az; t.toArray(c, o); if (!e && i < n) { const a = (k * m + i) * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.setIndex(idx);
    const o = new THREE.Mesh(b, rock); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return { m, p, b };
  });
  g.set = (height, kinds) => {
    top.set(height);
    for (let i = 0; i < P.count; i++) { const k = kinds(P.getX(i), P.getZ(i), P.getY(i), N.getY(i)); let r = 0, a = 0, b = 0, all = 1e-4; for (let j = 0; j < hue.length; j++) { const v = Math.max(0, k[j] || 0); K.array[i * 4 + j] = v; r += v * hue[j].r; a += v * hue[j].g; b += v * hue[j].b; all += v; } C.setXYZ(i, r / all, a / all, b / all); }
    K.needsUpdate = C.needsUpdate = true;
    for (const { m, p, b } of walls) { for (let i = 0; i < m; i++) { const x = p[i * 6], z = p[i * 6 + 2], h = height(x, z); let hi = h; layers.forEach(([deep], k) => { const lo = k === L - 1 ? base : Math.min(hi, Math.max(base, h - (typeof deep === 'function' ? deep(x, z) : deep))), o = (k * m + i) * 6; p[o + 1] = lo; p[o + 4] = hi; hi = lo; }); } b.attributes.position.needsUpdate = true; }
    return g;
  };
  return g;
}
let heads = null;
/** Picture of four puffs of cloud, each a heap of small balls: red = light that falls on it, alpha = how thick it is. */
function puffPicture(THREE) {
  if (heads) return heads;
  const S = 128, W = S * 2, data = new Uint8Array(W * W * 4); let n = 3; const dice = () => { n += 1; const q = Math.sin(n * 78.233) * 43758.5453; return q - Math.floor(q); };
  for (let v = 0; v < 4; v++) {
    const balls = [[0, 0, 0.44]]; for (let i = 0; i < 46; i++) { const a = dice() * 6.283, r = 0.6 * Math.sqrt(dice()), k = 0.12 + 0.17 * dice() * (1.1 - r); balls.push([Math.cos(a) * r, Math.sin(a) * r * 0.9, k]); }
    const H = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x / S) * 2 - 1, Y = (y / S) * 2 - 1; let h = 0; for (const [a, b, r] of balls) { const q = r * r - (X - a) ** 2 - (Y - b) ** 2; if (q > 0) h = Math.max(h, Math.sqrt(q) + 0.55 * Math.sqrt(Math.max(0, 0.75 - a * a - b * b)) - 0.2); } H[y * S + x] = h; }
    const at = (x, y) => H[clamp(y, 0, S - 1) * S + clamp(x, 0, S - 1)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const gx = (at(x - 3, y) - at(x + 3, y)) * 4.2, gy = (at(x, y - 3) - at(x, y + 3)) * 4.2, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), light = clamp(0.3 + 0.62 * (-0.42 * gx + 0.72 * gy + 0.55) * l, 0, 1);
      let a = 0; for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) a += at(x + i, y + j); a = clamp((a / 25) * 2.1, 0, 1); const r = Math.hypot((x / S) * 2 - 1, (y / S) * 2 - 1), o = (((v >> 1) * S + y) * W + (v & 1) * S + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = light * 255; data[o + 3] = 255 * a * clamp((0.98 - r) * 2.4, 0, 1);
    }
  }
  heads = new THREE.DataTexture(data, W, W, THREE.RGBAFormat); heads.minFilter = heads.magFilter = THREE.LinearFilter; heads.needsUpdate = true; return heads;
}
/** Soft cloud out of n puffs that face the reader; the first is drawn first. .at(i, x, y, z, size, light 0…1, thickness), then .done(). */
function mist(s, n, bright = 'white', dim = '#8fa3b5') {
  const { THREE } = s, T = THREE.TSL, make = (k) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); return b; }, at = make(4), look = make(4), a = T.instancedDynamicBufferAttribute(at), c = T.instancedDynamicBufferAttribute(look).toVarying();
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false }), q = T.texture(puffPicture(THREE), T.uv().mul(0.498).add(0.001).add(c.zw)), hi = s.tone(bright), lo = s.tone(dim);
  m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = T.mix(T.vec3(lo.r, lo.g, lo.b), T.vec3(hi.r, hi.g, hi.b), T.clamp(q.r.mul(0.75).add(c.x).sub(0.3), 0, 1)); m.opacityNode = q.a.mul(c.y);
  const mesh = new THREE.Sprite(m), A = at.array, L = look.array; mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 2;
  for (let i = 0; i < n; i++) { L[i * 4 + 2] = (i & 1) * 0.5; L[i * 4 + 3] = ((i >> 1) & 1) * 0.5; }
  return { mesh, at(i, x, y, z, k, light = 0.7, thick = 1) { const j = i * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = k; L[j] = light; L[j + 1] = thick; }, hide(i) { A[i * 4 + 3] = 0; L[i * 4 + 1] = 0; }, done() { at.needsUpdate = look.needsUpdate = true; } };
}

/** Upright wall of n cells facing +z whose upper and lower edge can move: .set(i, x, top, bottom, z, x at the bottom), .done(). */
function strip(s, n, name, opts = {}) {
  const { THREE } = s, geo = new THREE.BufferGeometry(), index = [], a = new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3);
  for (let i = 0; i < n; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  geo.setAttribute('position', a); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1) * 6).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); geo.setIndex(index);
  const mesh = s.mesh(geo, name, { side: 'double', ...opts }); mesh.frustumCulled = false;
  return { mesh, set(i, x, y1, y0, z, x0 = x) { a.setXYZ(i * 2, x, y1, z); a.setXYZ(i * 2 + 1, x0, y0, z); }, done() { a.needsUpdate = true; } };
}
