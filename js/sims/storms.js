// Spinning storms. Three scenes: a hurricane cut open over warm sea (growth towards the strongest wind that a sea
// temperature allows, angular momentum of the inflowing air), a globe where air runs towards two lows with and
// without the turning of the Earth, and a draining basin that compares left-over swirl with the Earth's turning.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, tree, house, latLon, drawLand } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

const OMEGA = 7.292e-5; // turning of the Earth in rad/s
const rad = Math.PI / 180, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Coriolis factor f (1/s) at a latitude. */
export const spinOf = (lat) => 2 * OMEGA * Math.sin(lat * rad);
/** Wind (m/s) a storm settles at: 70 % of the most that the sea temperature allows (DeMaria & Kaplan 1994), nothing below 26 °C or near the equator. */
export const strongest = (sea, lat, land) => (land ? 13.7 : 8 + (0.7 * (28.2 + 55.8 * Math.exp(0.1813 * (sea - 30))) - 8) * smooth(25.2, 26.8, sea) * smooth(3, 9, Math.abs(lat)));
/** Wind (m/s) of air that starts at rest r0 km from the centre and comes in to r km without friction. */
export const inward = (r0, r, lat) => { const f = Math.abs(spinOf(lat)); return (0.5 * f * ((r0 * 1e3) ** 2 - (r * 1e3) ** 2)) / (r * 1e3); };
const pressure = (v) => 1010 - (Math.max(0, v) / 0.5144 / 6.7) ** (1 / 0.644); // hPa in the eye (Atkinson & Holliday 1977)
const LEVEL = [[33, 'tropical storm'], [43, 'hurricane, category 1'], [50, 'hurricane, category 2'], [58, 'hurricane, category 3'], [70, 'hurricane, category 4'], [999, 'hurricane, category 5']];
const kind = (v) => (v < 17.5 ? 'only a cluster of clouds' : LEVEL.find(([m]) => v < m)[1]);

const PLACES = { boston: [42.4, 'Boston'], quito: [-0.2, 'Quito'], sydney: [-33.9, 'Sydney'] };
export const swirlLeft = (hours) => 0.052 * Math.exp((-hours * 3600) / 9100); // rad/s: one turn in 2 minutes after filling, calmed by friction in 15 cm of water

export default {
  id: 'storms',
  label: 'A hurricane cut open over warm sea, air running towards storms on a turning globe, and water draining from a basin',
  shadow: 7,
  views: {
    home: { from: [0.8, 10, 7.8], at: [0, 0.8, 0.2] },
    cut: { from: [0.4, 2.1, 6.7], at: [0, 1.12, 0] },
    eye: { from: [0.3, 3.7, 5], at: [0, 1.05, 0] },
    earth: { from: [0.4, 3.4, 11.6], at: [-0.1, 3, 0] },
    basin: { from: [1.8, 6.4, 8.2], at: [0, 1.5, 0] },
    drain: { from: [0.7, 5.6, 3.9], at: [0, 1.5, 0.05] },
  },
  params: {
    mode: { label: 'Show', value: 'storm', options: [{ value: 'storm', label: 'Hurricane', view: 'home' }, { value: 'earth', label: 'Turning Earth', view: 'earth' }, { value: 'basin', label: 'Draining basin', view: 'basin' }] },
    sea: { label: 'Sea temperature', min: 22, max: 32, step: 0.5, value: 29, unit: '°C', digits: 1, when: (p) => p.mode === 'storm' && !p.land },
    lat: { label: 'Latitude', min: -40, max: 40, step: 1, value: 18, format: (v) => (Math.round(v) === 0 ? 'equator' : `${Math.abs(Math.round(v))}° ${v > 0 ? 'north' : 'south'}`), when: (p) => p.mode !== 'basin' },
    open: { label: 'Cut it open', value: false, when: (p) => p.mode === 'storm' },
    land: { label: 'Move it over land', value: false, when: (p) => p.mode === 'storm' },
    turning: { label: 'The Earth turns', value: true, when: (p) => p.mode === 'earth' },
    basin: { label: 'Basin', value: 'sink', options: [{ value: 'sink', label: 'Washbasin, 40 cm' }, { value: 'tank', label: 'Tank, 180 cm' }], when: (p) => p.mode === 'basin' },
    place: { label: 'Place', value: 'boston', options: [{ value: 'boston', label: 'Boston, 42° north' }, { value: 'quito', label: 'Quito, equator' }, { value: 'sydney', label: 'Sydney, 34° south' }], when: (p) => p.mode === 'basin' },
    filled: { label: 'The tap sent the water', value: 'left', options: [{ value: 'left', label: 'To the left' }, { value: 'right', label: 'To the right' }], when: (p) => p.mode === 'basin' },
    wait: { label: 'Wait before you pull the plug', min: 0, max: 24, step: 1, value: 0, unit: 'h', digits: 0, when: (p) => p.mode === 'basin' },
  },
  actions: { start: 'Start a new storm', pull: { label: 'Pull the plug', primary: true }, reset: 'Reset' },
  readouts: { a: 'First', b: 'Second', c: 'Third' },
  notes: {
    fuel: { title: 'Warm sea', text: 'Water evaporates from the sea and takes heat with it. When the vapour turns into cloud, that heat is set free. This is the fuel of the storm.' },
    wall: { title: 'The eyewall', text: 'A ring of towering cloud round the calm eye. Here the air races upwards, and the wind is strongest.' },
    ground: { title: 'Speed of the ground', text: 'The whole Earth turns once a day. The equator is the longest way round, so the ground there moves fastest, always to the east.' },
    north: { title: 'A storm in the north', text: 'Air wants to run straight to the middle, where the pressure is low. It bends to the right and ends up circling anticlockwise.' },
    cross: { title: 'A floating cross', text: 'It shows how the water in the middle turns. In real experiments people use the same trick.' },
    hole: { title: 'The drain', text: 'Water that comes close to the hole turns faster and faster, like a skater who pulls in both arms.' },
  },
  anchors: ['eyeAnchor', 'inflow', 'outflow', 'band', 'south', 'centre', 'tap', 'rim'],
  chart: { height: 130, label: 'Strongest wind over the days, or the turning of the water while it drains' },

  build(s) {
    s.ground(0);
    const { p } = s, scenes = { storm: hurricane(s), earth: turning(s), basin: draining(s) };
    const fresh = () => scenes.basin.plug();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, land: () => scenes.storm.ground(), basin: () => scenes.basin.pick(), filled: fresh, wait: fresh, place: fresh, lat: () => scenes.earth.start(), turning: () => scenes.earth.start() },
      act: {
        start() { s.set('mode', 'storm'); s.set('land', false); scenes.storm.birth(); },
        pull() { s.set('mode', 'basin'); scenes.basin.pull(); },
        reset() { for (const [k, v] of Object.entries({ sea: 29, lat: 18, open: false, land: false, turning: true, basin: 'sink', place: 'boston', filled: 'left', wait: 0 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a hurricane ----------
// 1 unit = 100 km sideways; the height (16 km) is stretched about 10 times.

function hurricane(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(19), R = 4.5, Y = 0.42, TOP = 2;
  const sea = s.cyl(R, 0.4, 'water', { at: [0, 0.2, 0], seg: 72 }); sea.material = sea.material.clone(); if (!s.low) dress(sea.material, { tex: 'snow', size: 0.8, bump: 0.7, shade: 0.35 }); root.add(sea); const cold = s.tone('deep'), mid = s.tone('water'), warm = s.tone('teal'), hot = s.tone('orange'), white = s.tone('white'), blue = s.tone('sky'), mix = new THREE.Color();
  // Land with low hills, woods and a village, for the day the storm leaves the sea.
  const country = s.group(), relief = (x, z) => 0.4 + 0.11 * (Math.sin(x * 1.3 + Math.sin(z * 0.9)) * Math.cos(z * 1.1 - x * 0.3) + 0.5 * Math.sin(x * 2.9 + 1) * Math.sin(z * 2.6)) * clamp((R - Math.hypot(x, z)) * 1.2, 0, 1); { const n = s.low ? 50 : 90, hill = s.surface(n, n, R * 2, R * 2, 'grass', { rough: 0.96 }), q = hill.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), f = Math.max(Math.abs(x), Math.abs(z)) / (Math.hypot(x, z) || 1); q.setXYZ(i, x * f, 0, z * f); } hill.set(relief); if (!s.low) { hill.material = hill.material.clone(); dressLand(hill.material, [{ tex: 'grass', size: 0.8, bump: 0.9, where: (y, up, T) => T.float(1).sub(T.smoothstep(0.44, 0.52, y)) }, { tex: 'soil', size: 0.9, bump: 0.8, where: (y, up, T) => T.smoothstep(0.44, 0.52, y).mul(0.8) }]); } country.add(hill, s.cyl(R, 0.4, 'soil', { at: [0, 0.195, 0], seg: 72, open: true })); }
  for (let i = 0; i < 34; i++) { const a = rand() * 6.283, r = rand.range(1, 4.2), o = i % 6 ? tree(s, { h: rand.range(0.25, 0.42), seed: i, kind: i % 2 ? 'pine' : 'round' }) : house(s, { w: 0.3, h: 0.2, d: 0.24 }), x = r * Math.cos(a), z = r * Math.sin(a); o.position.set(x, relief(x, z) - 0.02, z); o.rotation.y = a; country.add(o); } root.add(country);
  // Cloud puffs: spiral bands, the ring round the eye and the thin roof. A weak storm leaves them scattered.
  const N = s.low ? 1500 : 2600, puffs = mist(s, N, 'white', '#7f95a9'); root.add(puffs.mesh);
  const C = Array.from({ length: N }, (_, i) => {
    const u = i / N, free = [rand.gauss() * 1.7, rand.range(0.8, 1.6), rand.gauss() * 1.7];
    if (u < 0.24) { const h = rand(), r = 0.74 + 0.26 * h ** 1.6 + Math.abs(rand.gauss()) * 0.08; return { free, r, a: rand() * 6.283, y: 0.7 + h * 1.18, k: rand.range(0.8, 1.2), w: 1.5 }; }
    if (u < 0.84) { const arm = i % 3, r = 1 + 3.1 * rand() ** 0.85, thick = 0.5 + 0.5 * Math.min(1, (4.3 - r) / 2.4); return { free, r, a: (arm * 6.283) / 3 - 2.5 * Math.log(r / 0.6) + rand.gauss() * 0.2, y: 0.8 + rand() ** 1.4 * (1.1 - r * 0.17) * thick, k: rand.range(0.7, 1.5) * (0.6 + 0.4 * thick), w: 0.55 }; }
    const r = 1.08 + 1.5 * Math.sqrt(rand()); return { free, r, a: rand() * 6.283, y: TOP - 0.1 + rand() * 0.1 - r * 0.03, k: rand.range(0.8, 1.4), w: 0.55, thin: 0.55 };
  }).map((c, i) => ({ ...c, late: i / N })).sort((a, b) => a.y - b.y); // low ones are drawn first, high ones over them
  // Air on its way: in at the bottom, up round the eye, out at the top.
  const dart = new THREE.CapsuleGeometry(0.034, 0.26, 4, 10, 6); { const q = dart.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.25 + 0.75 * smooth(-0.17, 0.12, q.getY(i)); q.setXYZ(i, q.getX(i) * k, q.getY(i), q.getZ(i) * k); } dart.computeVertexNormals(); } /* thick in front, thin behind: shows which way it goes */ const NA = 170, air = s.many(dart, NA, 'water', { cast: false }); root.add(air.mesh);
  const A = Array.from({ length: NA }, () => ({ q: rand() * 3, a: rand() * 6.283, h: rand(), o: rand.range(-0.06, 0.1) })), UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), v = new THREE.Vector3();
  const vap = s.many('ball', 70, 'sky', { r: 0.035, cast: false }), VA = Array.from({ length: 70 }, () => [rand.range(0.9, 4), rand() * 6.283, rand()]); root.add(vap.mesh);
  let V = 0, day = 0, hist = [], clock = 1, turn = 0;
  const on = (f) => () => root.visible && f(), side = () => (p.lat < 0 ? -1 : 1);
  const lv = s.label('', on(() => [0, TOP + 0.35, 0]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('fuel', on(() => !p.land && [1.9, Y + 0.05, 1.9])); s.anchor('wall', on(() => V > 25 && (p.open ? [1.05, 1.25, 0] : [0.75, 1.75, 0.6]))); s.anchor('eyeAnchor', on(() => (p.open ? [0, 1.2, 0] : [0, 0.6, 0]))); s.anchor('inflow', on(() => [1.9, 0.66, 0.9])); s.anchor('outflow', on(() => [-1.9, TOP + 0.02, 1])); s.anchor('band', on(() => [-2.4, 1.2, 0.4]));
  return {
    root,
    ground() { country.visible = p.land; sea.visible = !p.land; },
    birth() { V = 12; day = 0; hist = [[0, V]]; clock = 1; },
    start() { V = strongest(p.sea, p.lat, p.land); day = 0; hist = [[0, V]]; clock = 1; },
    update(dt, t) {
      // Growth takes days; over land the wind falls to a third within a day (Kaplan & DeMaria 1995).
      const goal = strongest(p.sea, p.lat, p.land), d = dt * 0.45; day += d; V += (goal - V) * (1 - Math.exp(-d / (p.land ? 0.44 : goal > V ? 1.5 : 1)));
      const shape = smooth(12, 38, V), sg = side(), eye = 1.2 - 0.25 * smooth(30, 70, V); turn += dt * sg * (0.25 + V / 45);
      sea.material.color.copy(cold).lerp(mid, clamp((p.sea - 21) / 5, 0, 1)); if (p.sea > 26) sea.material.color.lerp(warm, (p.sea - 26) / 7);
      C.forEach((c, i) => {
        if (c.late > 0.35 + 0.65 * smooth(8, 30, V)) { puffs.hide(i); return; }
        const a = -(c.a * sg + turn * c.w * (0.35 + 0.65 * shape)), r = c.r * (c.w > 1 ? eye : 1), lift = 1 - 0.35 * (1 - shape), x = c.free[0] + (r * Math.cos(a) - c.free[0]) * shape, z = c.free[2] + (r * Math.sin(a) - c.free[2]) * shape, y = c.free[1] + (c.y * lift - c.free[1]) * shape;
        if (p.open && z > 0.02) { puffs.hide(i); return; }
        const deep = p.open ? clamp((-0.25 - z) * 0.35, 0, 0.3) : 0; puffs.at(i, x, y, z, c.k * (0.52 + 0.3 * (1 - shape)), 0.32 + 0.38 * clamp((y - 0.8) / 1.1, 0, 1) - deep, (c.thin || 0.9) * clamp((R + 0.1 - r) * 3, 0.2, 1)); // farther back = darker, so that the cut face stands out
      }); puffs.done();
      A.forEach((k, i) => {
        const push = 0.1 + (V / 60) * 0.5, r1 = 0.8 * eye; let r, y, col, dr = 0, dy = 0, wind;
        k.q += dt * push * (k.q < 1 ? 0.5 : k.q < 2 ? 1 : 0.6); if (k.q >= 3) { k.q -= 3; k.a = rand() * 6.283; k.h = rand(); }
        if (k.q < 1) { r = 4.3 - (4.3 - r1) * k.q; y = 0.55 + k.h * 0.22; dr = -1; wind = (V / 50) * Math.sqrt(r1 / r); col = mix.lerpColors(blue, hot, p.land ? 0 : k.q * 0.75); } else if (k.q < 2) { const u = k.q - 1; r = r1 + 0.3 * u ** 1.6 + k.o; y = 0.65 + u * (TOP - 0.75); dy = 1; wind = (V / 50) * (1 - 0.45 * u); col = mix.lerpColors(hot, white, u * 0.5); } else { const u = k.q - 2; r = r1 + 0.3 + 3.5 * u; y = TOP + 0.06 + k.h * 0.1; dr = 1; wind = (V / 50) * (0.5 / (1 + 4 * u) - 0.22 * u); col = mix.lerpColors(white, blue, 0.6 + 0.4 * u); }
        const om = -(wind * 1.25 * sg) / Math.max(0.42, r); k.a += om * dt; const ca = Math.cos(k.a), sa = Math.sin(k.a); v.set(-sa * om * r + ca * dr * push * 2.2, dy * push * 2.2, ca * om * r + sa * dr * push * 2.2);
        if (V < 14 && k.q > 1) { air.hide(i); return; } air.turn(i, r * ca, y, r * sa, 1, q.setFromUnitVectors(UP, v.lengthSq() > 1e-6 ? v.normalize() : UP)).tint(i, col);
      }); air.done();
      const steam = p.land ? 0 : clamp((p.sea - 20) / 10, 0, 1); VA.forEach((k, i) => { k[2] += dt * 0.6; if (k[2] > 1) { k[2] = 0; k[0] = rand.range(0.9, 4); k[1] = rand() * 6.283; } if (i > steam * 70) vap.hide(i); else vap.at(i, k[0] * Math.cos(k[1]), Y + k[2] * 0.4, k[0] * Math.sin(k[1]), 1.2 - k[2] * 0.7); }); vap.done();
      if ((clock += dt) < 0.1) return; clock = 0; hist.push([day, V]); if (hist.length > 900) hist = hist.filter((_, i) => i % 2 === 0);
      lv.set(V < 17.5 ? 'no storm' : `${fmt(V * 3.6)} km/h`); s.read('a', `Strongest wind: ${fmt(V * 3.6)} km/h`); s.read('b', `This is ${kind(V)}`.replace('is hurricane', 'is a hurricane').replace('is tropical', 'is a tropical')); s.read('c', `Pressure in the middle: ${fmt(pressure(V))} hPa`);
    },
    chart(ctx, w, h, c) {
      const x1 = Math.max(8, day), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmax: x1, ymax: 300, c, xlabel: 'days', series: [{ data: [[0, 119], [x1, 119]], color: c.muted, dash: [4, 4] }, { data: hist.map(([a, b]) => [a, b * 3.6]), color: c.warn }] });
      for (const k of [0, 100, 200, 300]) label(ctx, String(k), 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'hurricane', mx(x1) + 6, my(119) + 4, { color: c.muted, size: 11 }); label(ctx, 'wind in km/h', mx(x1) + 6, my(V * 3.6) + (Math.abs(V * 3.6 - 119) < 30 ? -12 : 4), { color: c.warn });
    },
  };
}

// ---------- the turning Earth ----------
// Air is pulled towards two lows, one in each half of the world: dv/dt = pull − f × v − friction, integrated in real units.

function turning(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(6), R = 2.6, CY = 2.85, hub = s.group(); hub.position.set(0, CY, 0); hub.rotation.x = 0.1; root.add(hub);
  const ball = globe(s, { r: R, real: true, clouds: false, grid: true, paint: (...a) => brightSea(...a) }); hub.add(ball); root.add(s.cyl(0.9, 0.14, 'wood', { at: [0, 0.07, 0] }), s.cyl(0.07, 0.4, 'wood', { at: [0, 0.2, 0] })); hub.add(s.cyl(0.035, 0.8, 'steel', { at: [0, R + 0.3, 0] }));
  const LON = -42;
  // Turn the globe so that the Atlantic looks at the camera.
  const mid = latLon(0, LON, 1), yaw = -Math.atan2(mid.x, mid.z); ball.rotation.y = yaw; const Q = new THREE.Vector3(), AX = new THREE.Vector3(0, 1, 0);
  const at = (lat, lon, h = 1) => { const a = latLon(lat, lon, R * h); Q.copy(a).applyAxisAngle(AX, yaw); return [Q.x, Q.y, Q.z]; };
  // How fast the ground moves at three latitudes.
  const LATS = [0, 30, 60], speeds = LATS.map((la) => { const a = s.arrow('warn', { r: 0.04 }); hub.add(a); return a; });
  const N = 30, TR = 22, trails = [1, -1].map((k) => { const m = lines(s, N * TR, 'white', 0.014); hub.add(m); return m; }), heads = s.many('ball', N * 2, 'red', { r: 0.045, cast: false }); hub.add(heads.mesh); heads.mesh.material.depthTest = true;
  for (let i = 0; i < N * 2; i++) heads.tint(i, i < N ? 'red' : 'orange');
  const lows = [s.ring(0.12, 0.02, 'white', { cast: false }), s.ring(0.12, 0.02, 'white', { cast: false })]; hub.add(...lows);
  const bow = s.group(s.ring(0.55, 0.03, 'accent', { arc: 4.6 }), s.cone(0.09, 0.22, 'accent', { at: [0.55 * Math.cos(4.6), 0.55 * Math.sin(4.6), 0], rot: [0, 0, 4.6] })); bow.rotation.x = -Math.PI / 2; bow.position.y = R + 0.4; hub.add(bow);
  const P = Array.from({ length: N * 2 }, () => ({})), born = (k, first) => { const a = rand() * 6.283, r = 1300 + rand() * 1300; k.x = r * Math.cos(a); k.y = r * Math.sin(a); k.u = 0; k.v = 0; k.age = first ? -rand() * 3 : -rand() * 0.8; k.tr = []; };
  let clock = 1; const on = (f) => () => root.visible && f(), pos = new THREE.Vector3(), world = (a) => { pos.set(...a); return hub.localToWorld(pos); };
  LATS.forEach((la, i) => s.label(['1,670 km/h', '1,450 km/h', '835 km/h'][i], on(() => p.turning && world(at(la, LON - 60 + [0, 2, 8][i], 1.04))), { side: 'left', tone: 'warn' }));
  s.anchor('ground', on(() => p.turning && world(at(1, LON - 38, 1.03)))); s.anchor('north', on(() => Math.abs(p.lat) > 4 && world(at(Math.abs(p.lat) + 4, LON + 6, 1.01)))); s.anchor('south', on(() => world(at(-Math.max(6, Math.abs(p.lat)) - 4, LON + 6, 1.01)))); s.anchor('centre', on(() => world(at(Math.abs(p.lat), LON + 2, 1.02))));
  return {
    root,
    start() { P.forEach((k) => born(k, true)); },
    update(dt, t) {
      const la = Math.abs(p.lat), same = la < 4; // near the equator the two lows would merge: one is enough
      LATS.forEach((l, i) => { const L = 26 * Math.cos(l * rad), a = at(l, LON - 58 + [0, 2, 8][i], 1.03), b = at(l, LON - 58 + [0, 2, 8][i] + L * (1 / Math.max(0.5, Math.cos(l * rad))) * Math.cos(l * rad), 1.03); if (p.turning) speeds[i].set(a, b); else speeds[i].visible = false; });
      bow.visible = Boolean(p.turning); bow.rotation.z += p.turning ? dt * 0.9 : 0;
      for (const w of [0, 1]) {
        const lat0 = w ? -la : la, m = trails[w], c = at(lat0, LON, 1.012); lows[w].position.set(...c); lows[w].lookAt(hub.localToWorld(pos.set(c[0] * 2, c[1] * 2, c[2] * 2))); lows[w].visible = !(w && same);
        const f = p.turning ? spinOf(lat0) : 0, geo = (x, y) => at(lat0 + y / 111, LON + x / (111 * Math.cos((lat0 + y / 111) * rad)), 1.012);
        for (let i = 0; i < N; i++) {
          const j = w * N + i, k = P[j]; if (k.x === undefined) born(k, true);
          const steps = 4, h = (dt * 18000) / steps; // 5 hours pass every second
          if (w && same) { heads.hide(j); for (let q = 0; q < TR; q++) m.line(j % N * TR + q, [0, 0, 0], [0, 0, 0]); continue; }
          if (k.age < 0) k.age += dt; else for (let q = 0; q < steps; q++) { const r = Math.hypot(k.x, k.y), g = 1.35e-3 * Math.min(1, r / 300) * (900 / Math.max(500, r)) ** 0.7; k.u += (-g * k.x / r + f * k.v - 3.2e-5 * k.u) * h; k.v += (-g * k.y / r - f * k.u - 3.2e-5 * k.v) * h; k.x += (k.u * h) / 1000; k.y += (k.v * h) / 1000; }
          k.age += dt; const r = Math.hypot(k.x, k.y);
          if (r < 110 || k.age > 16) { k.fade = (k.fade || 0) + dt; if (k.fade > 0.8 || k.age > 16) { born(k); k.fade = 0; } }
          k.lag = (k.lag || 0) + dt; if (k.lag > 0.2) { k.lag = 0; k.tr.unshift(geo(k.x, k.y)); if (k.tr.length > TR) k.tr.pop(); }
          const here = geo(k.x, k.y); heads.at(j, ...here); let prev = here; for (let q = 0; q < TR; q++) { const n = k.tr[q]; if (n) { m.line(i * TR + q, prev, n); prev = n; } else m.line(i * TR + q, [0, 0, 0], [0, 0, 0]); }
        }
        m.done();
      }
      heads.done();
      if ((clock += dt) < 0.15) return; clock = 0; const f = p.turning ? Math.abs(spinOf(p.lat)) : 0, day = 23.93 / Math.max(1e-6, Math.sin(la * rad));
      s.read('a', p.turning ? 'The Earth turns to the east' : 'The Earth stands still'); s.read('b', f && !same ? `Under the storm the ground turns once in ${fmt(day)} hours` : 'The ground under the storm does not turn'); s.read('c', f < 1e-5 ? 'Air runs straight in and fills the low' : 'North: anticlockwise. South: clockwise');
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 81 }, (_, i) => [i - 40, (360 * Math.sin((i - 40) * rad)) / 23.93]), { mx, my } = plot(ctx, { x: 60, y: 12, w: w - 160, h: h - 36, xmin: -40, xmax: 40, ymin: -11, ymax: 11, c, xlabel: 'latitude', series: [{ data: [[-40, 0], [40, 0]], color: c.muted, dash: [4, 4] }, { data: p.turning ? data : data.map(([x]) => [x, 0]), color: c.accent }] });
      ctx.fillStyle = c.accent; for (const k of [p.lat, -p.lat]) { ctx.beginPath(); ctx.arc(mx(k), my(p.turning ? (360 * Math.sin(k * rad)) / 23.93 : 0), 5, 0, 7); ctx.fill(); }
      label(ctx, 'to the left', 54, my(8) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'none', 54, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'right', 54, my(-8) + 4, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'how fast the', mx(40) + 8, my(3) + 4, { color: c.accent, size: 11 }); label(ctx, 'ground turns', mx(40) + 8, my(3) + 18, { color: c.accent, size: 11 }); for (const k of [-20, 0, 20]) label(ctx, k ? `${Math.abs(k)}° ${k > 0 ? 'N' : 'S'}` : '0°', mx(k), h - 10, { color: c.muted, size: 11, align: 'center' });
    },
  };
}

// ---------- a basin that drains ----------

function draining(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(41), R = 2.75, Y0 = 0.9, D = 0.95, HOLE = 0.16;
  // Washbasin: the front is cut away. Tank: a flat round vessel with glass wall.
  const sink = s.group(s.lathe([[HOLE, 0.72], [1.6, 0.78], [2.45, 1.05], [2.82, 1.6], [2.9, 2.05], [3.25, 2.1], [3.25, 1.9], [3.0, 1.85], [2.9, 1.4], [2.5, 0.85], [1.6, 0.58], [HOLE, 0.52]], 'white', { seg: 72, rough: 0.3 }), s.cyl(0.62, 0.55, 'white', { at: [0, 0.28, 0], open: true }));
  const pipe = s.group(s.cyl(0.13, 1.5, 'steel', { at: [0, 2.6, -3.15], metal: 0.4, rough: 0.3 }), s.tube([[0, 3.3, -3.15], [0, 3.6, -2.8], [0, 3.55, -2.2], [0, 3.2, -1.95]], 0.12, 'steel', { metal: 0.4, rough: 0.3 })); sink.add(pipe);
  // The washstand: a wooden top with a round opening, a cupboard below, and a mixer tap.
  { const top = new THREE.Shape([[-4.3, -3.7], [4.3, -3.7], [4.3, 3.9], [-4.3, 3.9]].map(([x, y]) => new THREE.Vector2(x, y))); top.holes.push(new THREE.Path(Array.from({ length: 72 }, (_, i) => new THREE.Vector2(3.1 * Math.cos((i / 72) * 6.2832), 3.1 * Math.sin((i / 72) * 6.2832))))); const slab = s.mesh(new THREE.ExtrudeGeometry(top, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), 'wood', { texSize: 3 }); slab.rotation.x = -Math.PI / 2; slab.position.y = 1.7; sink.add(slab);
    sink.add(s.box(8.2, 1.5, 0.08, '#dfe3dd', { at: [0, 0.92, 3.45], rough: 0.6 }), s.box(0.08, 1.5, 7, '#dfe3dd', { at: [4.06, 0.92, -0.05], rough: 0.6 }), s.box(0.08, 1.5, 7, '#dfe3dd', { at: [-4.06, 0.92, -0.05], rough: 0.6 }), s.box(7.9, 0.18, 6.8, '#4b4f52', { at: [0, 0.09, -0.05] })); for (const x of [-1, 1]) sink.add(s.box(3.9, 1.3, 0.07, '#e9ece6', { at: [x * 2.0, 0.92, 3.52], rough: 0.55 }), s.cyl(0.07, 0.12, 'steel', { at: [x * 0.3, 1.25, 3.6], rot: [Math.PI / 2, 0, 0] }));
    sink.add(s.cyl(0.24, 0.05, 'steel', { at: [0, 1.91, -3.15] }), s.cyl(0.18, 0.3, 'steel', { at: [0, 2.08, -3.15] }), s.capsule(0.045, 0.5, 'steel', { at: [0.42, 2.2, -3.15], rot: [0, 0, -1.25] }), s.cyl(0.14, 0.1, 'steel', { at: [0, 3.17, -1.94], rot: [0.2, 0, 0] })); }
  const tank = s.group(s.cyl(2.88, 0.02, 'white', { at: [0, 0.83, 0], seg: 72 }), s.cyl(3, 0.2, 'wood', { at: [0, 0.72, 0], seg: 72 }), s.ring(2.95, 0.07, 'wood', { at: [0, 2.05, 0], rot: [Math.PI / 2, 0, 0] }), s.cyl(2.95, 1.25, 'glass', { at: [0, 1.42, 0], open: true, opacity: 0.16, seg: 72, side: 'double' })); for (let i = 0; i < 4; i++) tank.add(s.box(0.25, 0.65, 0.25, 'wood', { at: [2.2 * Math.cos(i * 1.571 + 0.785), 0.32, 2.2 * Math.sin(i * 1.571 + 0.785)] })); const hose = s.group(s.tube([[-3.1, 0.75, -1.9], [-3.3, 1.8, -1.9], [-2.9, 2.5, -1.7], [-2.2, 2.45, -1.2], [-1.9, 1.9, -1]], 0.09, 'leaf')); tank.add(hose); root.add(sink, tank);
  // Water: a surface with a dip over the drain.
  const NR = 30, NT = 56, geo = new THREE.BufferGeometry(), pos = new Float32Array((NR + 1) * (NT + 1) * 3), idx = []; for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j; idx.push(a, a + 1, a + NT + 1, a + 1, a + NT + 2, a + NT + 1); } geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); const top = s.mesh(geo, 'water', { opacity: 0.62, rough: 0.6, side: 'double', cast: false, receive: false }); root.add(top); root.add(s.cyl(HOLE, 0.1, 'black', { at: [0, 0.79, 0] }));
  const plug = s.group(s.cyl(HOLE * 1.2, 0.14, 'red', { at: [0, 0.07, 0] }), s.ring(0.09, 0.02, 'steel', { at: [0, 0.2, 0] })); root.add(plug);
  const cross = s.group(s.box(0.95, 0.07, 0.13, 'wood'), s.box(0.13, 0.07, 0.95, 'wood'), s.box(0.24, 0.09, 0.14, 'red', { at: [0.4, 0.01, 0] })); root.add(cross);
  const N = 190, dots = s.many('ball', N, 'orange', { r: 0.042, cast: false }), DT = Array.from({ length: N }, () => ({ r: R * Math.sqrt(rand.range(0.02, 1)), a: rand() * 6.283 })); DT.forEach((k) => { k.r0 = k.r; }); for (let i = 0; i < N; i++) dots.tint(i, i % 3 ? 'orange' : 'red'); root.add(dots.mesh);
  let level = 1, open = false, noise = 0, clock = 1, T = 0, hist = [], ca = 0, wc = 0;
  const earth = () => OMEGA * Math.sin(PLACES[p.place][0] * rad), left = () => (p.filled === 'left' ? 1 : -1) * swirlLeft(p.wait), total = () => left() + earth() + noise; // rad/s, + = anticlockwise seen from above
  const surf = (r) => { const w = Math.min(6, Math.abs(wc)), dip = open ? Math.min(level * D * 0.9, (0.03 + 0.075 * w) * (0.3 / (0.12 + r)) ** 1.3) : 0; return Y0 + 0.02 + level * D - dip; };
  const edge = () => (p.basin === 'tank' ? 2.9 : 1.7 + 1.13 * Math.min(1, Math.max(0, level * D + 0.05) / 0.95) ** 0.6);
  const on = (f) => () => root.visible && f();
  const lt = s.label('', on(() => [0, 1.95, -2.2]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('cross', on(() => [0.35 * Math.cos(ca), cross.position.y + 0.05, -0.35 * Math.sin(ca)])); s.anchor('hole', on(() => open ? [0.12, surf(0.14), 0.12] : [0.05, 0.95, 0.12])); s.anchor('tap', on(() => (p.basin === 'sink' ? [0, 3.55, -2.3] : [-2.2, 2.45, -1.2]))); s.anchor('rim', on(() => [2.2, surf(2.4), 1.2]));
  const calm = () => { open = false; level = 1; T = 0; hist = []; wc = 0; DT.forEach((k) => { k.r = k.r0 = R * Math.sqrt(rand.range(0.02, 1)); }); };
  return {
    root, plug: calm, start: calm,
    pick() { sink.visible = p.basin === 'sink'; tank.visible = !sink.visible; calm(); },
    // In a washbasin pulling the plug, draughts and an uneven shape always leave some swirl, in a random direction.
    pull() { calm(); open = true; noise = p.basin === 'sink' ? (rand() < 0.5 ? -1 : 1) * rand.range(0.0008, 0.002) : 0; },
    update(dt) {
      // The model runs in real time in the washbasin (25 s) and 50 times faster in the tank (20 minutes). The cross always turns in real time.
      const real = (p.basin === 'tank' ? 50 : 1) * dt; if (!open) noise = 0; const w = total();
      if (open && level > 0.12) { T += real; level = Math.max(0.12, level - dt / 24); }
      const run = open && level > 0.121 ? 1 : 0, E = edge(), gain = p.basin === 'tank' ? (0.9 / 0.005) ** 2 : (0.2 / 0.02) ** 2; // water keeps its angular momentum from the rim to the edge of the hole
      const aim = open ? clamp(w * gain * (1 - level), -8, 8) : w; wc += (aim - wc) * Math.min(1, dt * 2); ca += clamp(wc, -5, 5) * dt;
      cross.rotation.y = ca; cross.position.set(0, surf(0.35) + 0.04, 0); if (open) plug.position.set(3.6, p.basin === 'sink' ? 1.9 : 0.02, 2.55); else plug.position.set(0, 0.84, 0);
      for (let i = 0; i <= NR; i++) { const r = E * (i / NR) ** 1.7; for (let j = 0; j <= NT; j++) { const a = (j / NT) * 6.2832, k = (i * (NT + 1) + j) * 3; pos[k] = r * Math.cos(a); pos[k + 1] = surf(r); pos[k + 2] = r * Math.sin(a); } } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      DT.forEach((k, i) => {
        if (run) { k.r -= ((0.42 * dt) / Math.max(0.12, k.r)) * (0.5 + 0.5 / level); if (k.r < 0.14) { k.r = k.r0 = E * rand.range(0.85, 0.98); k.a = rand() * 6.283; } }
        if (k.r > E * 0.99) k.r = E * 0.98;
        k.a += clamp((open ? w * (k.r0 / k.r) ** 2 : w) * real, -0.14, 0.14); dots.at(i, k.r * Math.cos(k.a), surf(k.r) + 0.02, -k.r * Math.sin(k.a));
      }); dots.done();
      if ((clock += dt) < 0.1) return; clock = 0; const turnT = (x) => { const S = 6.283 / Math.abs(x); return S > 5400 ? `${fmt(S / 3600)} hours` : S > 100 ? `${fmt(S / 60)} minutes` : `${fmt(S, S < 10 ? 1 : 0)} seconds`; };
      if (open && run) hist.push([T, (wc * 60) / 6.283]); if (hist.length > 600) hist = hist.filter((_, i) => i % 2 === 0);
      const slow = Math.abs(w) < 2e-7, dirn = w > 0 ? 'anticlockwise' : 'clockwise'; lt.set(!open ? (Math.abs(left()) > 5e-4 ? 'still swirling' : 'looks quite still') : slow ? 'no whirl' : dirn);
      s.read('a', Math.abs(left()) < 1e-6 ? 'Swirl from the tap: gone' : `Swirl from the tap: one turn in ${turnT(left())}`); s.read('b', p.place === 'quito' ? 'Turning of the Earth here: none' : `Turning of the Earth here: one turn in ${turnT(earth())}`); s.read('c', !open ? 'The plug is in' : slow ? 'At the hole: no turning' : Math.abs(wc) > 7.9 ? 'At the hole: more than one turn a second' : `At the hole: one turn in ${turnT(Math.abs(wc) < 1e-4 ? 1e-4 : wc)}`);
    },
    chart(ctx, w, h, c) {
      const min = p.basin === 'tank', x1 = min ? 20 : 25, data = hist.map(([a, b]) => [min ? a / 60 : a, b]), m = Math.max(5, ...data.map((k) => Math.abs(k[1]))) * 1.15, { mx, my } = plot(ctx, { x: 92, y: 12, w: w - 190, h: h - 36, xmax: x1, ymin: -m, ymax: m, c, xlabel: min ? 'minutes since the plug was pulled' : 'seconds since the plug was pulled', series: [{ data: [[0, 0], [x1, 0]], color: c.muted, dash: [4, 4] }, { data, color: c.warn }] });
      label(ctx, 'anticlockwise', 86, my(m * 0.7) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'clockwise', 86, my(-m * 0.7) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'turns', mx(x1) + 6, my(0) - 2, { color: c.warn, size: 11 }); label(ctx, 'per minute', mx(x1) + 6, my(0) + 12, { color: c.warn, size: 11 });
    },
  };
}

// ---------- helpers ----------

/** The photo of the deep sea is almost black: a blue haze over the water only, so that marks on it stay readable. */
function brightSea(ctx, w, h, rings, haze = '#205a82') { if (!rings) return; ctx.save(); drawLand(ctx, w, h, rings); ctx.rect(0, 0, w, h); ctx.clip('evenodd'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h); ctx.restore(); }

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

/** Many thin straight rods, set one by one with .line(i, from, to). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 5, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(1, l, 1))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
