// Where rain, clouds and dew come from. Three scenes: damp sea air pushed over a mountain (real
// cooling rates and dew point), a cube of cloud with its droplets, and a lawn on a clear night.
import { fmt, clamp } from '../kit.js';
import { water, sun, tree, house, cloud, table, thermometer, moon } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const DRY = 9.8, MOIST = 5.5; // °C per km: rising clear air, rising cloudy air (condensing gives heat back)
const vapour = (T) => 6.112 * Math.exp((17.625 * T) / (243.04 + T)); // most water vapour air can hold, hPa
const dewPoint = (T, rh) => { const g = Math.log(rh / 100) + (17.625 * T) / (243.04 + T); return (243.04 * g) / (17.625 - g); };
const press = (km) => 1013 * Math.exp(-km / 8);

/** Air crossing a mountain: 1 unit = 1 km. */
export function crossing(T0, rh, H) {
  const base = 0.125 * (T0 - dewPoint(T0, rh)); // km: air cools to its dew point here
  const at = (y) => (y < base ? T0 - DRY * y : T0 - DRY * base - MOIST * (y - base));
  const top = at(H), wet = H > base;
  const q0 = vapour(dewPoint(T0, rh)) / 1013, q1 = wet ? vapour(top) / press(H) : q0;
  return { base, at, top, wet, lee: (y) => (wet ? top + DRY * (H - y) : T0 - DRY * y), rained: wet ? clamp(1 - q1 / q0, 0, 1) : 0 };
}

/** Speed of a drop falling in still air (m/s), diameter in mm: weight = drag, with drag from the Reynolds number. */
export function fallSpeed(mm) {
  const d = mm / 1000, nu = 1.5e-5; let v = 0.01;
  for (let i = 0; i < 60; i++) { const Re = Math.max(1e-6, (v * d) / nu), cd = (24 / Re) * (1 + 0.15 * Re ** 0.687); v = 0.5 * (v + Math.sqrt((4 * 9.81 * d * 1000) / (3 * cd * 1.2))); }
  return Math.min(9.2, v); // large drops flatten and never fall faster
}

export default {
  id: 'water-cycle',
  label: 'Damp sea air blowing over a mountain, turning into a cloud and raining on the way up',
  shadow: 7,
  views: {
    home: { from: [1.4, 4.6, 12.6], at: [0, 1.4, 0] },
    sea: { from: [-1.6, 2.2, 8.4], at: [-2.9, 1.1, 0] },
    slope: { from: [-1.6, 3.4, 8], at: [0.2, 1.9, 0] },
    lee: { from: [5.6, 3.4, 9], at: [2, 1.2, 0] },
    sky: { from: [0.2, 3, 12], at: [0.1, 2.1, 0] },
    kilo: { from: [-0.6, 2.7, 8.4], at: [-1.6, 2, 0] },
    cube: { from: [3.6, 2.8, 8], at: [2.2, 2, 0] },
    lawn: { from: [2.4, 3.6, 10.6], at: [0, 1.7, 0] },
    table: { from: [3.4, 1.5, 6.6], at: [1.5, 0.85, 0] },
    blades: { from: [-0.3, 1.25, 4], at: [-0.9, 0.55, 0.9] },
  },
  params: {
    mode: { label: 'Show', value: 'mountain', options: [{ value: 'mountain', label: 'Sea to mountain', view: 'home' }, { value: 'cloud', label: 'Inside a cloud', view: 'sky' }, { value: 'lawn', label: 'Lawn at night', view: 'lawn' }] },
    humidity: { label: 'Relative humidity', min: 20, max: 95, step: 1, value: 65, unit: '%', digits: 0, when: (p) => p.mode === 'mountain' },
    warmth: { label: 'Air temperature at the sea', min: 5, max: 35, step: 1, value: 22, unit: '°C', digits: 0, when: (p) => p.mode === 'mountain' },
    peak: { label: 'Mountain height', min: 0.5, max: 3, step: 0.1, value: 2.5, unit: 'km', digits: 1, when: (p) => p.mode === 'mountain' },
    size: { label: 'Drop width', min: -2, max: 0.6, step: 0.02, value: -1.7, format: (v) => `${fmt(10 ** v, v < -1 ? 3 : v < 0 ? 2 : 1)} mm`, when: (p) => p.mode === 'cloud' && !p.collide },
    updraft: { label: 'Rising air', min: 0, max: 5, step: 0.1, value: 0.5, unit: 'm/s', digits: 1, when: (p) => p.mode === 'cloud' },
    collide: { label: 'Let drops join', value: false, when: (p) => p.mode === 'cloud' },
    hours: { label: 'Hours after sunset', min: 0, max: 10, step: 0.1, value: 4, digits: 1, when: (p) => p.mode === 'lawn' },
    damp: { label: 'Humidity in the evening', min: 30, max: 95, step: 1, value: 75, unit: '%', digits: 0, when: (p) => p.mode === 'lawn' },
    cloudy: { label: 'Cloudy night', value: false, when: (p) => p.mode === 'lawn' },
  },
  actions: { reset: 'Reset' },
  readouts: { a: 'Cloud base', b: 'On the peak', c: 'Far side', d: 'Vapour rained out' },
  notes: {
    base: { title: 'The flat underside', text: 'Below this height the water is an invisible gas. Above it the air is too cold to hold it all, and droplets appear.' },
    parcel: { title: 'One balloonful of air', text: 'Follow it: it swells and cools on the way up, and is squeezed and warmed on the way down.' },
    all: { title: 'All the water of the cloud', text: 'The box on the left is one kilometre wide. All its water would fit into this one drop, ten metres across.' },
    lift: { title: 'Rising air', text: 'Droplets sink through the air, but the air itself is going up. What counts is which of the two is faster.' },
    dry: { title: 'Under the table', text: 'The table top is as warm as the air and shines its own infrared light down. The grass below stays warmer and collects much less dew.' },
    grass: { title: 'Grass under the open sky', text: 'It gives its heat away as infrared light and becomes colder than the air. Then water from the air settles on it.' },
  },
  anchors: ['sea', 'rain', 'river', 'far', 'cloud', 'drop', 'big', 'fall', 'dew', 'sky', 'heat'],

  build(s) {
    const { p } = s;
    s.ground(-0.72);
    const scenes = { mountain: mountain(s), cloud: inside(s), lawn: lawn(s) };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); },
        peak: () => scenes.mountain.shape(), humidity: () => scenes.mountain.shape(), warmth: () => scenes.mountain.shape(), collide: () => scenes.cloud.start(),
      },
      act: { reset() { s.set('humidity', 65); s.set('warmth', 22); s.set('peak', 2.5); s.set('size', -1.7); s.set('updraft', 0.5); s.set('collide', false); s.set('hours', 4); s.set('damp', 75); s.set('cloudy', false); scenes[p.mode].start?.(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- damp air crosses a mountain ----------

function mountain(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4);
  const X = 5, Z = 2, PX = 1.1;
  const ridge = (x, z = 0) => Math.exp(-(((x - PX) / (x < PX ? 1.35 : 1.05)) ** 2)) * (1 + (Math.abs(z) > 0.01 ? 0.09 * wobble(x * 1.4, z * 1.5, 1) : 0));
  const land = (x, z) => { const shore = clamp((x + 2.4) / 0.9, -0.6, 0.12); return shore + p.peak * ridge(x, z) * clamp((x + 2.4) / 0.9, 0, 1) + (x > -1.7 ? 0.04 * wobble(x * 2.2, z * 2.2, 3) : 0); };
  const ground = block(s, { w: X * 2, d: Z * 2, nx: s.low ? 60 : 100, nz: s.low ? 24 : 40, base: -0.7 }); root.add(ground);
  const sea = water(s, { w: 3.5, d: Z * 2 - 0.03, h: 0.62, nx: 24, nz: 12, opacity: 0.6 }); sea.position.set(-3.25, 0, 0); root.add(sea);
  const star = sun(s, { r: 0.42 }); star.position.set(-4.3, 4, -1.2); root.add(star);
  const things = [[house(s, { w: 0.4, h: 0.26, d: 0.3 }), -1.25, 1.35], ...[[-0.9, 1.55], [-0.75, 1.1], [-1, -0.4], [-0.55, -1.1], [-0.7, 0.2], [-0.45, 1.4]].map(([x, z], i) => [tree(s, { h: 0.36, kind: i % 2 ? 'pine' : 'round', seed: i }), x, z])];
  for (const [o] of things) root.add(o);
  const river = s.rope(26, 'water', { r: 0.045, cast: false }); root.add(river.bodies.mesh, river.joints.mesh);
  // The path of the air: it is lifted by the slope, less so the higher it already is.
  const path = (x, h) => Math.max(0, land(x, 0)) * (1 - 0.18 * h) + h;
  const N = 150, dots = s.many('ball', N, 'water', { r: 0.045, cast: false }), V = Array.from({ length: N }, () => ({ x: rand.range(-X, X), h: rand.range(0.12, 0.95), z: rand.range(-1.8, 1.8), k: rand() }));
  const P = 130, puffs = s.many('ball', P, 'white', { r: 0.3, rough: 1, seg: 2 }), W = Array.from({ length: P }, (_, i) => ({ x: -1.6 + (4 * i) / P, h: rand.range(0.45, 1.25), z: rand.range(-1.55, 1.55), k: rand.range(0.7, 1.3) }));
  const R = 170, rain = s.many(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 5), R, 'physics', { cast: false }), D = Array.from({ length: R }, () => ({ x: rand(), z: rand.range(-1.7, 1.7), u: rand() }));
  root.add(dots.mesh, puffs.mesh, rain.mesh);
  const parcel = s.ball(0.2, 'orange', { opacity: 0.55, cast: false }); root.add(parcel);
  const rays = [0, 1, 2].map(() => { const a = s.arrow('sun', { r: 0.035 }); root.add(a); return a; });
  let m = crossing(22, 65, 2.5), px = -4, clock = 0;
  const on = (f) => () => root.visible && f();
  const tag = s.label('', on(() => [parcel.position.x, parcel.position.y + 0.22, 0]), { side: 'top', tone: 'warn', priority: 3 });
  s.label('invisible vapour', on(() => [-2.6, 1.3, 0.5]), { side: 'top', plain: true });
  const far = s.label('', on(() => [3.9, 0.3, 1.2]), { side: 'bottom', tone: 'hot' }), near = s.label('', on(() => [-3.4, 0.05, 1.9]), { side: 'bottom', tone: 'cold' });
  s.anchor('base', on(() => m.wet && [-0.35, Math.max(m.base + 0.1, land(-0.35, 1.3) + 0.5), 1.3])); s.anchor('parcel', on(() => parcel.position.toArray()));
  s.anchor('sea', on(() => [-3.3, 0.05, 1])); s.anchor('rain', on(() => [0, land(0, 1) + 0.4, 1.2])); s.anchor('river', on(() => [-1.75, land(-1.75, 1.12) + 0.05, 1.12])); s.anchor('far', on(() => [3, land(3, 1) + 0.05, 1.2])); s.anchor('cloud', on(() => m.wet && [0.6, path(0.6, 0.8) + 0.15, 0.6]));
  const grass = s.tone('grass'), sand = s.tone('sand'), rock = s.tone('rock'), white = s.tone('white'), mix = new THREE.Color();
  return {
    root,
    start() { px = -4; },
    shape() {
      m = crossing(p.warmth, p.humidity, p.peak);
      const dryness = clamp(m.rained * 4, 0, 1);
      ground.set(land, (x, z, y) => {
        if (y < 0.05) return sand;
        mix.copy(grass).lerp(sand, Math.max(clamp(0.6 - m.rained * 6, 0, 0.6), x > PX ? dryness * clamp((x - PX) * 1.5, 0, 0.9) : 0));
        if (y > 1.3) mix.lerp(rock, clamp((y - 1.3) * 1.6, 0, 1));
        return y > 0.4 && m.at(y) < 0.5 ? mix.lerp(white, 0.9) : mix;
      });
      for (const [o, x, z] of things) o.position.set(x, land(x, z) - 0.02, z);
      river.set(Array.from({ length: 26 }, (_, i) => { const u = i / 25, x = 0.55 - 2.6 * u, z = 0.9 + 0.22 * Math.sin(u * 9); return [x, land(x, z) + 0.015, z]; }), 0.02 + 0.09 * clamp(m.rained * 1.5, 0, 0.5));
      river.show(m.rained > 0.01);
      near.set(`${p.warmth} °C`); far.set(`${fmt(m.lee(0), 0)} °C`);
      s.read('a', m.wet ? `${fmt(m.base * 1000, 0)} m up` : 'No cloud: the peak is too low or the air too dry'); s.read('b', `${fmt(m.top, 1)} °C`); s.read('c', `${fmt(m.lee(0), 1)} °C`); s.read('d', `${fmt(m.rained * 100, 0)} %`);
    },
    update(dt, t) {
      sea.set((x, z) => 0.02 * Math.sin(x * 3 + t * 1.6) + 0.015 * Math.sin(z * 4 - t));
      const wind = 0.75;
      for (let i = 0; i < N; i++) {
        const q = V[i]; q.x += wind * dt; if (q.x > X) { q.x -= 2 * X; q.h = rand.range(0.12, 0.95); }
        // Over the sea it has only just left the water.
        const born = clamp((q.x + X - q.k * 2.4) * 0.9, 0, 1), y = path(q.x, q.h) * born;
        const passed = q.x > PX || y > m.base, gone = m.wet && passed && q.k * 0.999 < (q.x > PX ? m.rained : m.rained * clamp((y - m.base) / Math.max(0.1, p.peak - m.base), 0, 1));
        if (gone || born <= 0) dots.hide(i); else dots.at(i, q.x, y, q.z);
      }
      dots.done();
      for (let i = 0; i < P; i++) {
        const q = W[i]; q.x += wind * 0.5 * dt; if (q.x > 2.4) q.x -= 4;
        const y = path(q.x, q.h), c = m.wet ? (q.x < PX ? clamp((y - m.base) / 0.45, 0, 1) : clamp((y - p.peak * 0.9) / 0.45, 0, 1) * clamp((2.3 - q.x) * 1.4, 0, 1)) : 0;
        if (c > 0.02) puffs.at(i, q.x, y + 0.05, q.z, q.k * c); else puffs.hide(i);
      }
      puffs.done();
      const from = PX - 1.35 * Math.sqrt(Math.max(0, Math.log(p.peak / clamp(m.base - 0.35, 0.1, p.peak)))), wetness = Math.round(R * clamp(m.rained * 2.2, 0, 1));
      for (let i = 0; i < R; i++) {
        const q = D[i]; q.u += dt * 1.1; if (q.u > 1) q.u -= 1;
        const x = clamp(from, -1.6, PX) + 0.25 + q.x * (PX - from - 0.1), lo = land(x, q.z), hi = Math.max(m.base, lo + 0.25) + 0.2;
        if (m.wet && i < wetness && hi - lo > 0.1) rain.at(i, x, hi - q.u * (hi - lo), q.z); else rain.hide(i);
      }
      rain.done();
      px += wind * dt * 0.8; if (px > 4.4) px = -4.2;
      const y = path(px, 0.45), T = px < PX ? m.at(Math.max(0, y - 0.45)) : m.lee(Math.max(0, y - 0.45));
      parcel.position.set(px, y, 0.3); parcel.scale.setScalar((1013 / press(y)) ** (1 / 1.4)); // swells as the pressure drops, drawn a little too much
      rays.forEach((a, i) => { const u = (t * 0.35 + i / 3) % 1; a.set([-4 + i * 0.5 + u * 0.35, 3.4 - u * 1.5, -0.8 + i * 0.3], [-3.85 + i * 0.5 + u * 0.35, 2.75 - u * 1.5, -0.7 + i * 0.3]); });
      if ((clock += dt) > 0.12) { clock = 0; tag.set(`${fmt(T, 0)} °C`); }
    },
  };
}

// ---------- a cube of cloud ----------

function inside(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(9);
  // Left: a small cloud, one kilometre wide, and the single drop its water would make.
  const km = s.group(); km.position.set(-2.7, 2.5, 0); root.add(km);
  km.add(cloud(s, { size: 2.7, seed: 3 }));
  const frame = s.add(edges(s, 2.9, 2.2, 2.2, 'muted'), 0, 0.05, 0, km); frame.visible = true;
  root.add(s.ball(0.0145, 'physics', { at: [-1.1, 0.55, 1.2] }), s.ring(0.1, 0.008, 'physics', { at: [-1.1, 0.55, 1.2], cast: false }));
  // Right: one cubic metre from inside it. 3.2 units = 1 m; the drops are drawn far too big.
  const L = 3.2, cx = 2.2, cy = 2.1;
  root.add(s.add(edges(s, L, L, 2.4, 'faint'), cx, cy, 0), s.box(L, L, 2.4, 'sky', { opacity: 0.12, cast: false, at: [cx, cy, 0] }));
  const lines = [[-1.25, 1.1], [-1.25, -1.1]].map(([y, z]) => { const r = s.rope(1, 'faint', { r: 0.012, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); r.set([[-2.25, 2.5 + (y + 1.25) * 0.1, 0.9], [cx - L / 2, cy + (z > 0 ? L / 2 : -L / 2), 1.2]]); return r; });
  const N = 170, drops = s.many('ball', N, 'water', { r: 1, rough: 0.25, seg: 3 }), A = 34, wisps = s.many('ball', A, 'faint', { r: 0.022, cast: false }); root.add(drops.mesh, wisps.mesh);
  const Q = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, r: 0.05 })), F = Array.from({ length: A }, () => [rand.range(-1.5, 1.5), rand.range(0, L), rand.range(-1.1, 1.1)]);
  const up = s.arrow('sky', { r: 0.09 }), down = s.arrow('hot', { r: 0.05 }); root.add(up, down);
  const on = (f) => () => root.visible && f();
  s.label('1 km', on(() => [-2.7, 1.42, 1.1]), { side: 'bottom', plain: true }); s.label('all its water in one drop', on(() => [-1.1, 0.46, 1.2]), { side: 'bottom', tone: 'physics' });
  s.label('1 m', on(() => [cx, cy - L / 2, 1.2]), { side: 'bottom', plain: true });
  const lUp = s.label('', on(() => up.visible && up.tip), { side: 'top', tone: 'cold' }), lDown = s.label('', on(() => down.visible && down.tip), { side: 'bottom', tone: 'hot' });
  const grown = s.tone('physics'), mist = s.tone('water');
  let big = Q[0], show = Q[4], clock = 0;
  s.anchor('all', on(() => [-1.1, 0.55, 1.25])); s.anchor('cloud', () => (p.mode === 'mountain' ? [0.6, 3, 0.6] : p.mode === 'cloud' && [-2.3, 2.9, 0.75]));
  s.anchor('drop', on(() => [cx + show.x, cy + show.y, show.z + show.r])); s.anchor('big', on(() => [cx + big.x, cy + big.y, big.z])); s.anchor('lift', on(() => [cx - 1.25, cy - 0.9, 1.25])); s.anchor('fall', on(() => down.visible && down.position));
  const put = (q, r, y) => { q.x = rand.range(-1.5, 1.5); q.y = y ?? rand.range(-L / 2, L / 2); q.z = rand.range(-1.1, 1.1); q.r = r; q.on = true; };
  // Above half a metre per second the picture is slowed down, or the eye could not follow.
  const pace = (v) => Math.sign(v) * L * (Math.abs(v) < 0.5 ? Math.abs(v) : 0.5 + 0.16 * Math.log(1 + (Math.abs(v) - 0.5) * 3));
  return {
    root,
    start() { Q.forEach((q, i) => put(q, p.collide ? (i < 5 ? 0.09 : rand.range(0.045, 0.062)) : 0.05)); show = Q[4]; Q[4].x = 0.4; Q[4].y = 0.4; Q[4].z = 0.9; },
    update(dt, t) {
      const mm = 10 ** p.size, vt = fallSpeed(mm), w = p.updraft, half = L / 2;
      if (!p.collide) {
        const n = Math.round(clamp(N * (0.03 / mm) ** 0.62, 7, N)), r = 0.045 + 0.26 * ((p.size + 2) / 2.6) ** 2, v = pace(w - vt);
        Q.forEach((q, i) => {
          q.y += v * dt; q.x += Math.sin(t * 1.3 + i) * dt * 0.05 * (mm < 0.1 ? 1 : 0);
          if (q.y > half) { q.y -= L; q.x = rand.range(-1.5, 1.5); } else if (q.y < -half) { q.y += L; q.x = rand.range(-1.5, 1.5); }
          if (i < n) drops.at(i, cx + q.x, cy + q.y, q.z, r).tint(i, mist); else drops.hide(i);
          q.r = r;
        });
      } else {
        // Bigger drops sink through the smaller ones and swallow those they touch; no water is lost.
        big = Q[0];
        for (const q of Q) {
          q.y += (pace(w) * 0.12 - 40 * Math.min(0.045, q.r * q.r)) * dt; q.x = clamp(q.x + rand.gauss() * 0.35 * dt, -1.5, 1.5);
          if (q.y < -half - 0.1) { if (q.r > 0.3) put(q, 0.08, half); else { q.y += L + 0.1; if (q.r < 0.07) q.x = rand.range(-1.5, 1.5); } } else if (q.y > half) q.y -= L;
          if (q.r > big.r && q.y < 1.1 && q.y > -1.3) big = q;
        }
        for (const a of Q) if (a.r > 0.075) for (const b of Q) if (b !== a && b.r < a.r) {
          const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
          if (d < (a.r + b.r) ** 2 * 4) { a.r = Math.min(0.42, Math.cbrt(a.r ** 3 + b.r ** 3)); put(b, rand.range(0.045, 0.062)); }
        }
        Q.forEach((q, i) => drops.at(i, cx + q.x, cy + q.y, q.z, q.r).tint(i, q.r > 0.075 ? grown : mist));
        show = Q[9];
      }
      drops.done();
      F.forEach((f, i) => { f[1] += pace(w) * dt; if (f[1] > L) f[1] -= L; wisps.at(i, cx + f[0], cy - half + f[1], f[2]); }); wisps.done();
      up.set([cx - 1.25, cy - 1.1, 1.25], [cx - 1.25, cy - 1.1 + (w > 0 ? 0.35 + pace(w) * 0.55 : 0), 1.25]);
      const lone = !p.collide; down.set([cx + 1.25, cy + 1.1, 1.25], [cx + 1.25, cy + 1.1 - (lone ? 0.22 + pace(vt) * 0.55 : 0), 1.25]);
      if ((clock += dt) < 0.12) return; clock = 0;
      const speed = (v) => (v < 0.1 ? `${fmt(v * 100, 1)} cm/s` : `${fmt(v, 1)} m/s`);
      lUp.set(`air rises ${speed(w)}`); lDown.set(`drop falls ${speed(vt)}`);
      s.read('a', p.collide ? 'Drops of many sizes' : `Falls ${speed(vt)} in still air`); s.read('b', lone ? (w > vt ? `Carried up at ${speed(w - vt)}` : `Sinks at ${speed(vt - w)}`) : 'Big drops catch small ones'); s.read('c', 'Water in 1 m³: about 0.5 g'); s.read('d', 'Air in 1 m³: about 1,000 g');
    },
  };
}

// ---------- a lawn on a clear night ----------

/** Grass temperature and dew after some hours: infrared out − infrared in = heat from the air + heat set free by dew. */
export function night(hours, rh, cloudy, covered = false) {
  const T0 = 15, sigma = 5.67e-8, h = 14; let dew = 0, Ta = T0, Tg = T0, Td = dewPoint(T0, rh);
  const e0 = vapour(Td);
  const steps = Math.max(1, Math.round(hours * 10));
  for (let i = 0; i <= steps; i++) {
    const t = (hours * i) / steps; Ta = T0 - (cloudy ? 3 : 7) * (1 - Math.exp(-t / 5)); Td = Math.min(Ta, dewPoint(T0, rh));
    const sky = covered || cloudy ? 0.97 : 0.741 + 0.0062 * Td, on = clamp(t / 0.7, 0, 1);
    const inn = sky * sigma * (Ta + 273) ** 4;
    Tg = Ta;
    for (let k = 0; k < 14; k++) {
      const wet = Math.max(0, (0.622 * (Math.min(e0, vapour(Ta)) - vapour(Tg))) / 1013), gain = (h / 1005) * wet; // kg/m² each second
      Tg += (on * (inn - sigma * (Tg + 273) ** 4) + h * (Ta - Tg) + gain * 2.47e6) / 45;
      if (k === 13) dew += gain * ((hours * 3600) / steps);
    }
  }
  return { Ta, Tg, Td, dew };
}

function lawn(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21);
  root.add(s.box(8, 0.7, 4, 'soil', { at: [0, -0.36, 0] }), s.box(8, 0.05, 4, 'grass', { at: [0, 0, 0] }));
  const blade = new THREE.ConeGeometry(0.05, 1, 5); blade.translate(0, 0.5, 0); blade.scale(1, 1, 0.45);
  const N = s.low ? 420 : 760, B = [], q = new THREE.Quaternion(), e = new THREE.Euler();
  const grass = s.many(blade, N, 'leaf', { side: 'double' }); root.add(grass.mesh);
  const tones = ['leaf', 'grass', 'green'].map(s.tone);
  for (let i = 0; i < N; i++) {
    const x = rand.range(-3.9, 3.9), z = rand.range(-1.9, 1.9), h = rand.range(0.4, 0.8), a = rand.range(-0.35, 0.35), b = rand.range(-0.35, 0.35);
    q.setFromEuler(e.set(a, rand() * 3, b)); B.push({ x, z, h, dir: new THREE.Vector3(0, 1, 0).applyQuaternion(q) });
    grass.turn(i, x, 0, z, [1, h, 1], q).tint(i, tones[i % 3].clone().multiplyScalar(rand.range(0.85, 1.1)));
  }
  grass.done();
  // A big, clear group of blades near the front carries the drops we look at.
  const beads = s.many('ball', 640, 'sky', { r: 0.034, rough: 0.1, seg: 2 }); root.add(beads.mesh);
  const spots = Array.from({ length: 640 }, (_, i) => { const b = B[(i * 11) % N], u = rand.range(0.45, 1); return { x: b.x + b.dir.x * b.h * u, y: b.dir.y * b.h * u, z: b.z + b.dir.z * b.h * u + 0.03, k: rand.range(0.5, 1.2), c: b.x > 1.35 && b.x < 3.75 && Math.abs(b.z) < 1.2 }; });
  const board = table(s, { w: 2.5, d: 2.4, y: 1.55, name: 'wood', legs: 1.45 }); board.position.x = 2.55; root.add(board);
  const lamp = moon(s, { r: 0.42 }); lamp.position.set(-1.6, 3.9, -1.4); root.add(lamp);
  const deck = s.group(cloud(s, { size: 3.4, name: 'grey', seed: 5 }), cloud(s, { size: 3, name: 'grey', seed: 8 })); deck.children[0].position.set(-1.7, 3.6, -0.6); deck.children[1].position.set(1.4, 3.8, -0.8); root.add(deck);
  const out = Array.from({ length: 5 }, () => { const a = s.arrow('hot', { r: 0.045 }); root.add(a); return a; }), back = Array.from({ length: 4 }, () => { const a = s.arrow('warn', { r: 0.04 }); root.add(a); return a; });
  const airT = thermometer(s, { h: 1.7 }), leafT = thermometer(s, { h: 1.7, name: 'cold' }); airT.position.set(-3.2, 1.05, 1.5); leafT.position.set(-2.6, 0.3, 1.7); root.add(airT, leafT, s.cyl(0.03, 1.1, 'darkwood', { at: [-3.2, 0.55, 1.5] }));
  const on = (f) => () => root.visible && f();
  const la = s.label('', on(() => [-3.2, 2.8, 1.5]), { side: 'top', tone: 'hot' }), lg = s.label('', on(() => [-2.6, 2.05, 1.7]), { side: 'right', tone: 'cold' });
  const near = B.map((b, i) => [Math.hypot(b.x + 0.7, b.z - 1.4), i]).sort((a, b) => a[0] - b[0])[0][1];
  s.anchor('grass', on(() => [B[near].x + B[near].dir.x * 0.4, 0.4, B[near].z + 0.05])); s.anchor('dew', on(() => { const q2 = spots.find((k) => !k.c && k.z > 0.9 && k.x > -1.4 && k.x < -0.4 && k.y > 0.35 && k.k > 0.9); return [q2.x, q2.y, q2.z]; }));
  s.anchor('dry', on(() => [2.7, 0.35, 1.1])); s.anchor('sky', on(() => (p.cloudy ? [-1.2, 3.2, 0.3] : [-0.4, 3.3, 0]))); s.anchor('heat', on(() => [-0.4, 1.9, 0.3]));
  let clock = 1;
  return {
    root,
    start() { clock = 1; },
    update(dt, t) {
      const open = night(p.hours, p.damp, p.cloudy), roof = night(p.hours, p.damp, p.cloudy, true);
      deck.visible = p.cloudy; lamp.visible = !p.cloudy;
      const size = (d) => clamp(Math.sqrt(d / 0.35), 0, 1.35);
      spots.forEach((k, i) => { const d = size(k.c ? roof.dew : open.dew) * k.k; if (d > 0.12) beads.at(i, k.x, k.y, k.z, d); else beads.hide(i); }); beads.done();
      const going = clamp(p.hours / 0.7, 0, 1);
      out.forEach((a, i) => { const u = (t * 0.4 + i / 5) % 1, x = -2.4 + i * 0.75, y = 0.9 + u * 1.9; a.set([x, y, 0.3], [x, y + 0.55 * going * Math.sin(Math.PI * u), 0.3]); });
      back.forEach((a, i) => { const u = (t * 0.4 + i / 4) % 1, x = -2 + i * 0.75, y = 3 - u * 1.9; a.set([x, y, 0.5], [x, y - (p.cloudy ? 0.55 : 0) * going * Math.sin(Math.PI * u), 0.5]); });
      airT.set((open.Ta + 2) / 22); leafT.set((open.Tg + 2) / 22);
      if ((clock += dt) < 0.12) return; clock = 0;
      la.set(`air ${fmt(open.Ta, 0)} °C`); lg.set(`grass ${fmt(open.Tg, 0)} °C`);
      s.read('a', `Dew point: ${fmt(dewPoint(15, p.damp), 1)} °C`); s.read('b', `Grass: ${fmt(open.Tg, 1)} °C`); s.read('c', open.dew > 0.003 ? `Dew so far: ${fmt(open.dew, 2)} mm` : 'No dew'); s.read('d', roof.dew > 0.003 ? `Under the table: ${fmt(roof.dew, 2)} mm` : 'Under the table: dry');
    },
  };
}

// ---------- helpers ----------

/** Block of land seen as a cut-away: painted top, plain earth on the sides. */
function block(s, { w, d, nx, nz, base, side = 'soil' }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, side, { paint: true, rough: 0.95 });
  g.add(top);
  const walls = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([ax, az]) => {
    const n = ax ? nz : nx, geo = new THREE.BufferGeometry(), nrm = new Float32Array((n + 1) * 6), index = [];
    for (let i = 0; i <= n; i++) { nrm.set([ax, 0, az, ax, 0, az], i * 6); if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setIndex(index);
    const m = s.mesh(geo, side, { side: 'double' }); m.frustumCulled = false; g.add(m);
    return { m, ax, az, n };
  });
  g.set = (fn, color) => {
    top.set(fn, color);
    for (const { m, ax, az, n } of walls) {
      const q = m.geometry.attributes.position;
      for (let i = 0; i <= n; i++) { const u = i / n - 0.5, x = ax ? (ax * w) / 2 : u * w, z = az ? (az * d) / 2 : u * d; q.setXYZ(i * 2, x, fn(x, z), z); q.setXYZ(i * 2 + 1, x, base, z); }
      q.needsUpdate = true;
    }
    return g;
  };
  return g;
}

/** The twelve edges of a box, centred. */
function edges(s, w, h, d, name) {
  const g = s.group(), o = { seg: 6, cast: false };
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(s.cyl(0.014, h, name, { at: [(a * w) / 2, 0, (b * d) / 2], ...o }), s.cyl(0.014, w, name, { at: [0, (a * h) / 2, (b * d) / 2], rot: [0, 0, Math.PI / 2], ...o }), s.cyl(0.014, d, name, { at: [(a * w) / 2, (b * h) / 2, 0], rot: [Math.PI / 2, 0, 0], ...o }));
  return g;
}
