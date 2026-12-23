// Where rain, clouds and dew come from. Three scenes: damp sea air pushed over a mountain (real
// cooling rates and dew point), a cube of cloud with its droplets, and a lawn on a clear night.
import { fmt, clamp } from '../kit.js';
import { water, sun, tree, house, cloud, table, thermometer, moon } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';
import { dress, dressLand } from '../sim/surfaces.js';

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
  readouts: { a: { mountain: 'Cloud base', cloud: 'Falling speed', lawn: 'Dew point' }, b: { mountain: 'On the peak', cloud: 'In this air', lawn: 'Grass' }, c: { mountain: 'Far side', cloud: 'Water in 1 m³', lawn: 'Dew so far' }, d: { mountain: 'Vapour rained out', cloud: 'Air in 1 m³', lawn: 'Under the table' } },
  notes: {
    base: { title: 'The flat underside', text: 'Below this height the water is an invisible gas. Above it the air is too cold to hold it all, and droplets appear.' },
    parcel: { title: 'One balloonful of air', text: 'Follow it: it swells and cools on the way up, and is squeezed and warmed on the way down.' },
    all: { title: 'All the water of the cloud', text: 'The box on the left is one kilometre wide. All its water would fit into this one drop, ten metres across.' },
    lift: { title: 'Rising air', text: 'Droplets sink through the air, but the air itself is going up. What counts is which of the two is faster.' },
    dry: { title: 'Under the table', text: 'The table is much warmer than the clear sky. Its underside shines infrared light down, so the grass below stays warmer and collects much less dew.' },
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
  // The real ground: crests and gullies on the slopes, a valley for the river, and folded layers of rock in the cut face.
  const hill = hills(s.rng(14)), way = (x) => 0.9 + 0.22 * Math.sin(((0.55 - x) / 2.6) * 9), groove = (x, z) => (x > -2.3 && x < 0.75 ? 0.09 * Math.exp(-(((z - way(x)) / 0.15) ** 2)) : 0);
  const relief = (x, z) => { const f = Math.min(1, ridge(x)), side = 4 * f * (1 - f), y = land(x, z); return y + p.peak * 0.2 * side * (hill(x * 1.5 + 3, z * 1.5, 5, true) - 0.64) + (x > -1.9 ? 0.07 * (hill(x * 2.4, z * 2.4 + 6, 3) - 0.4) * clamp((x + 1.9) * 2, 0, 1) : 0.05 * (hill(x * 2, z * 2, 3) - 0.5)) + 0.16 * f * p.peak * (hill(z * 0.9 + 2, 5, 2) - 0.5) - groove(x, z); };
  const fold = (k) => (x, z) => relief(x, z) - (-0.75 + k * 0.42 + 0.62 * p.peak * Math.exp(-(((x - PX - 0.25) / 1.7) ** 2)) + 0.12 * Math.sin(x * 1.1 + z * 0.4 + 1));
  const ground = landscape(s, { w: X * 2, d: Z * 2, nx: s.low ? 90 : 200, nz: s.low ? 36 : 80, base: -0.7, tex: 'rock', size: 1.5, grounds: [['grass', 0.8, 0.9, 'grass'], ['rock', 1.4, 1.3, 'rock'], ['snow', 1.1, 0.5, 'white'], ['sand', 1.1, 0.6, 'sand']], layers: [[0.05, '#5a4330'], [0.13, '#8a6b4c'], ...[7, 6, 5, 4, 3, 2, 1].map((k) => [(x, z) => Math.max(0.13, fold(k)(x, z)), ['#a08a70', '#857a6c', '#b19c7e', '#8d8172'][k % 4]]), [9, '#6f6962']] }); root.add(ground);
  const sea = water(s, { w: 3.5, d: Z * 2 - 0.03, h: 0.62, nx: 24, nz: 12, opacity: 0.6 }); sea.position.set(-3.25, 0, 0); root.add(sea);
  const star = sun(s, { r: 0.42 }); star.position.set(-4.3, 4, -1.2); root.add(star);
  const things = [[house(s, { w: 0.4, h: 0.26, d: 0.3 }), -1.25, 1.35], ...[[-0.9, 1.55], [-0.75, 1.1], [-1, -0.4], [-0.55, -1.1], [-0.7, 0.2], [-0.45, 1.4], [-1.3, -1.3], [-1.45, -0.8], [-0.35, -0.5], [-0.25, 0.35], [-0.2, -1.5], [-1.15, 0.3], [-1.5, 0.2], [-0.15, 1.7]].map(([x, z], i) => [tree(s, { h: 0.36, kind: i % 2 ? 'pine' : 'round', seed: i }), x, z])];
  for (const [o] of things) root.add(o);
  const river = s.rope(26, 'water', { r: 0.045, cast: false }); root.add(river.bodies.mesh, river.joints.mesh);
  // The path of the air: it is lifted by the slope, less so the higher it already is.
  const path = (x, h) => Math.max(0, land(x, 0)) * (1 - 0.18 * h) + h;
  const N = 150, dots = s.many('ball', N, 'water', { r: 0.045, cast: false }), V = Array.from({ length: N }, () => ({ x: rand.range(-X, X), h: rand.range(0.12, 0.95), z: rand.range(-1.8, 1.8), k: rand() }));
  const P = s.low ? 300 : 560, puffs = mist(s, P), W = Array.from({ length: P }, (_, i) => ({ x: -1.6 + (4 * i) / P, h: rand.range(0.45, 1.25), z: rand.range(-1.55, 1.55), k: rand.range(0.7, 1.25) }));
  const R = 170, rain = s.many(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 5), R, 'physics', { cast: false }), D = Array.from({ length: R }, () => ({ x: rand(), z: rand.range(-1.7, 1.7), u: rand() }));
  root.add(dots.mesh, puffs.mesh, rain.mesh); W.sort((a, b) => a.z - b.z); // the nearest puffs are drawn last
  const parcel = s.ball(0.2, 'orange', { opacity: 0.55, cast: false }); parcel.renderOrder = 3; root.add(parcel); // stays visible inside the cloud
  const rays = [0, 1, 2].map(() => { const a = s.arrow('sun', { r: 0.035 }); root.add(a); return a; });
  let m = crossing(22, 65, 2.5), px = -4, clock = 0;
  const on = (f) => () => root.visible && f();
  const tag = s.label('', on(() => [parcel.position.x, parcel.position.y + 0.22, 0]), { side: 'top', tone: 'warn', priority: 3 });
  s.label('invisible vapour', on(() => [-2.6, 1.3, 0.5]), { side: 'top', plain: true });
  const far = s.label('', on(() => [3.9, 0.3, 1.2]), { side: 'bottom', tone: 'hot' }), near = s.label('', on(() => [-3.4, 0.05, 1.9]), { side: 'bottom', tone: 'cold' });
  s.anchor('base', on(() => m.wet && [-0.35, Math.max(m.base + 0.1, land(-0.35, 1.3) + 0.5), 1.3])); s.anchor('parcel', on(() => parcel.position.toArray()));
  s.anchor('sea', on(() => [-3.3, 0.05, 1])); s.anchor('rain', on(() => [0, land(0, 1) + 0.4, 1.2])); s.anchor('river', on(() => [-1.6, relief(-1.6, way(-1.6)) + 0.05, way(-1.6)])); s.anchor('far', on(() => [3, relief(3, 1.2) + 0.03, 1.2]));
  let built = 0, stale = false;
  const build = () => {
    built = performance.now(); stale = false;
    const dryness = clamp(m.rained * 4, 0, 1);
    ground.set(relief, (x, z, y, up) => {
      // Weights of grass, rock, snow and sand. Without rain the grass gives way to bare, sandy ground.
      const n = hill(x * 3, z * 3, 3) - 0.5, beach = clamp((0.07 - y + 0.03 * n) * 30, 0, 1), dry = Math.max(clamp(0.6 - m.rained * 6, 0, 0.6), x > PX ? dryness * clamp((x - PX) * 1.5 + n, 0, 0.92) : 0);
      const stone = clamp((y - 1.15 - 0.7 * n) * 1.7 + (0.66 - up) * 1.8, 0, 1), cold = y > 0.4 ? clamp((0.5 - m.at(y) + 2.4 * n) * 0.7, 0, 1) * clamp((up - 0.25) * 5, 0.2, 1) : 0, rest = (1 - beach) * (1 - cold) * (1 - stone);
      return [rest * (1 - dry), (1 - beach) * (1 - cold) * stone, (1 - beach) * cold, beach + rest * dry];
    });
    for (const [o, x, z] of things) o.position.set(x, relief(x, z) - 0.02, z);
    river.set(Array.from({ length: 26 }, (_, i) => { const u = i / 25, x = 0.55 - 2.6 * u, z = way(x); return [x, relief(x, z) + 0.02, z]; }), 0.02 + 0.09 * clamp(m.rained * 1.5, 0, 0.5));
    river.show(m.rained > 0.01);
  };
  return {
    root,
    start() { px = -4; },
    // While a slider glides the ground is shaped at most every 70 ms: it takes longer than one picture may.
    shape() {
      m = crossing(p.warmth, p.humidity, p.peak); if (s.lab.paused || performance.now() - built > 70) build(); else stale = true;
      near.set(`${p.warmth} °C`); far.set(`${fmt(m.lee(0), 0)} °C`);
      s.read('a', m.wet ? `${fmt(m.base * 1000, 0)} m up` : 'No cloud: the peak is too low or the air too dry'); s.read('b', `${fmt(m.top, 1)} °C`); s.read('c', `${fmt(m.lee(0), 1)} °C`); s.read('d', `${fmt(m.rained * 100, 0)} %`);
    },
    update(dt, t) {
      if (stale && performance.now() - built > 70) build();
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
        if (c > 0.02) puffs.at(i, q.x, y + 0.05, q.z, q.k * (0.45 + 0.4 * c), 0.42 + 0.4 * (q.h - 0.45), 0.9 * c); else puffs.hide(i);
      }
      puffs.done();
      const from = PX - 1.35 * Math.sqrt(Math.max(0, Math.log(p.peak / clamp(m.base - 0.35, 0.1, p.peak)))), wetness = Math.round(R * clamp(m.rained * 2.2, 0, 1));
      for (let i = 0; i < R; i++) {
        const q = D[i]; q.u += dt * 1.1; if (q.u > 1) q.u -= 1;
        const x = clamp(from, -1.6, PX) + 0.25 + q.x * (PX - from - 0.1), lo = relief(x, q.z), hi = Math.max(m.base, lo + 0.25) + 0.2;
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
  { // The country below it, at the same scale: fields, woods, a road and a village with houses three hundredths of a unit wide.
    const hill = hills(s.rng(3)), at = (x, z) => -0.42 + 0.12 * hill(x * 1.1, z * 1.1, 3), tile = landscape(s, { w: 3.6, d: 2.7, nx: s.low ? 60 : 130, nz: s.low ? 44 : 96, base: -0.7, grounds: [['grass', 0.5, 0.5, 'grass'], ['soil', 0.5, 0.6, '#8a6c4d'], ['grass', 0.35, 0.5, '#b7a955'], ['grass', 0.3, 1.2, '#41682f']], layers: [[0.04, '#5a4330'], [9, '#8a6b4c']] });
    const wood = (x, z) => clamp((hill(x * 1.6 + 8, z * 1.6, 3) - 0.6) * 14, 0, 1); tile.set(at, (x, z) => { const a = Math.floor((x + z * 0.2 + 5) / 0.42), b = Math.floor((z - x * 0.15 + 5) / 0.34), k = Math.abs(Math.sin(a * 12.9 + b * 78.2) * 43758.5) % 1, w = wood(x, z), f = 1 - w; return [f * (k < 0.6 ? 1 : 0), f * (k >= 0.6 && k < 0.78 ? 1 : 0), f * (k >= 0.78 ? 1 : 0), w]; }); tile.position.set(-2.7, 0, 0); root.add(tile);
    const firs = s.many(new THREE.ConeGeometry(0.022, 0.075, 6), 420, '#3f6a37', { rough: 0.9 }), cots = s.many(new THREE.BoxGeometry(0.036, 0.024, 0.028), 26, 'white'), tops = s.many(new THREE.ConeGeometry(0.029, 0.02, 4, 1).rotateY(Math.PI / 4), 26, 'brick', { flat: true }), flat = new THREE.Quaternion(); root.add(firs.mesh, cots.mesh, tops.mesh);
    let n = 0; for (let i = 0; i < 6000 && n < 420; i++) { const x = rand.range(-1.75, 1.75), z = rand.range(-1.3, 1.3); if (wood(x, z) > 0.5) firs.at(n++, x - 2.7, at(x, z) + 0.03, z, rand.range(0.7, 1.3)); } firs.show(n); firs.done();
    for (let i = 0; i < 26; i++) { const x = 0.75 + rand.gauss() * 0.22, z = 0.55 + rand.gauss() * 0.16, y = at(x, z); cots.at(i, x - 2.7, y + 0.01, z, 1); tops.turn(i, x - 2.7, y + 0.032, z, [1.25, 1, 0.95], flat); } cots.done(); tops.done();
    root.add(s.tube(Array.from({ length: 9 }, (_, i) => { const x = -1.79 + i * 0.4475, z = 0.62 - 0.35 * Math.sin(i * 0.8 + 1) * 0.6; return [x - 2.7, at(x, z) + 0.002, z]; }), 0.012, '#d8d0bd', { cast: false }));
  }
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
      s.read('a', p.collide ? 'Drops of many sizes' : `${speed(vt)} in still air`); s.read('b', lone ? (w > vt ? `Carried up at ${speed(w - vt)}` : `Sinks at ${speed(vt - w)}`) : 'Big drops catch small ones'); s.read('c', 'About 0.5 g'); s.read('d', 'About 1,000 g');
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
  const bumps = hills(s.rng(6)), sod = landscape(s, { w: 8, d: 4, nx: s.low ? 50 : 100, nz: s.low ? 26 : 50, base: -0.7, tex: 'soil', size: 1.5, grounds: [['grass', 0.9, 1, '#6d8f49'], ['soil', 0.8, 1, '#5d4936']], layers: [[0.12, '#4b3627'], [(x, z) => 0.34 + 0.08 * bumps(x, z, 2), '#6d5039'], [9, '#a2805c']] }); root.add(sod);
  sod.set((x, z) => 0.05 * (bumps(x * 1.3, z * 1.3, 2) - 0.6), (x, z) => { const k = clamp((bumps(x * 3, z * 3, 3) - 0.55) * 6, 0, 0.8); return [1 - k, k]; });
  // One blade: a folded, pointed ribbon that bends over; 1 high, tip BEND to the side.
  const BEND = 0.3, blade = new THREE.PlaneGeometry(0.1, 1, 2, 6); { const q = blade.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) + 0.5, wide = Math.min(1, 1.25 * (1 - y) ** 0.7); q.setXYZ(i, BEND * y * y, y, q.getX(i) * wide); if (Math.abs(q.getZ(i)) < 1e-6) q.setX(i, q.getX(i) - 0.018 * wide); } blade.computeVertexNormals(); }
  const N = s.low ? 520 : 1250, B = [], q = new THREE.Quaternion(), e = new THREE.Euler();
  const grass = s.many(blade, N, 'leaf', { side: 'double' }); root.add(grass.mesh);
  const tones = ['leaf', 'grass', 'green'].map(s.tone);
  for (let i = 0; i < N; i++) {
    const x = rand.range(-3.9, 3.9), z = rand.range(-1.9, 1.9), h = rand.range(0.4, 0.8), a = rand.range(-0.35, 0.35), b = rand.range(-0.35, 0.35);
    q.setFromEuler(e.set(a * 0.7, rand() * 6.3, b * 0.7)); B.push({ x, z, h, on: ((turn) => (u) => new THREE.Vector3(BEND * u * u, u * h, 0).applyQuaternion(turn))(q.clone()) });
    grass.turn(i, x, 0, z, [1, h, 1], q).tint(i, tones[i % 3].clone().multiplyScalar(rand.range(0.85, 1.1)));
  }
  grass.done();
  // A big, clear group of blades near the front carries the drops we look at.
  const beads = s.many('ball', 640, 'sky', { r: 0.034, rough: 0.1, seg: 2 }); root.add(beads.mesh);
  const spots = Array.from({ length: 640 }, (_, i) => { const b = B[(i * 11) % N], u = rand.range(0.45, 1), v = b.on(u); return { x: b.x + v.x, y: v.y, z: b.z + v.z + 0.02, k: rand.range(0.5, 1.2), c: b.x > 1.35 && b.x < 3.75 && Math.abs(b.z) < 1.2 }; });
  const board = table(s, { w: 2.5, d: 2.4, y: 1.55, name: 'wood', legs: 1.45 }); board.position.x = 2.55; root.add(board);
  const lamp = moon(s, { r: 0.42 }); lamp.position.set(-1.6, 3.9, -1.4); root.add(lamp);
  const deck = s.group(cloud(s, { size: 3.4, name: 'grey', seed: 5 }), cloud(s, { size: 3, name: 'grey', seed: 8 })); deck.children[0].position.set(-1.7, 3.6, -0.6); deck.children[1].position.set(1.4, 3.8, -0.8); root.add(deck);
  const out = Array.from({ length: 5 }, () => { const a = s.arrow('hot', { r: 0.045 }); root.add(a); return a; }), back = Array.from({ length: 4 }, () => { const a = s.arrow('warn', { r: 0.04 }); root.add(a); return a; });
  const airT = thermometer(s, { h: 1.7 }), leafT = thermometer(s, { h: 1.7, name: 'cold' }); airT.position.set(-3.2, 1.05, 1.5); leafT.position.set(-2.6, 0.3, 1.7); root.add(airT, leafT, s.cyl(0.03, 1.1, 'darkwood', { at: [-3.2, 0.55, 1.5] }));
  const on = (f) => () => root.visible && f();
  const la = s.label('', on(() => [-3.2, 2.8, 1.5]), { side: 'top', tone: 'hot' }), lg = s.label('', on(() => [-2.6, 2.05, 1.7]), { side: 'right', tone: 'cold' });
  const near = B.map((b, i) => [Math.hypot(b.x + 0.7, b.z - 1.4), i]).sort((a, b) => a[0] - b[0])[0][1];
  s.anchor('grass', on(() => { const v = B[near].on(0.75); return [B[near].x + v.x, v.y, B[near].z + v.z + 0.02]; })); s.anchor('dew', on(() => { const q2 = spots.find((k) => !k.c && k.z > 0.9 && k.x > -1.4 && k.x < -0.4 && k.y > 0.35 && k.k > 0.9); return [q2.x, q2.y, q2.z]; }));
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
      s.read('a', `${fmt(dewPoint(15, p.damp), 1)} °C`); s.read('b', `${fmt(open.Tg, 1)} °C`); s.read('c', open.dew >= 0.005 ? `${fmt(open.dew, 2)} mm` : 'None'); s.read('d', roof.dew >= 0.005 ? `${fmt(roof.dew, 2)} mm` : 'Dry');
    },
  };
}

// ---------- helpers ----------

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones, sharp turns the hollows into crests. */
function hills(rand) {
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

/** The twelve edges of a box, centred. */
function edges(s, w, h, d, name) {
  const g = s.group(), o = { seg: 6, cast: false };
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(s.cyl(0.014, h, name, { at: [(a * w) / 2, 0, (b * d) / 2], ...o }), s.cyl(0.014, w, name, { at: [0, (a * h) / 2, (b * d) / 2], rot: [0, 0, Math.PI / 2], ...o }), s.cyl(0.014, d, name, { at: [(a * w) / 2, (b * h) / 2, 0], rot: [Math.PI / 2, 0, 0], ...o }));
  return g;
}
