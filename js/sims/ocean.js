// Moving and salty seas. Three scenes: the globe with currents worked out from the winds and the coastlines
// (and 28,800 bath toys adrift on them), a river and a sea that keeps the salt, and a tank with two waters.
import { fmt, clamp } from '../kit.js';
import LAND from '../vendor/land.js';
import { globe, cloud, tree, table, sun, drawLand } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';
import { dress, dressLand } from '../sim/surfaces.js';

const DEG = Math.PI / 180, EARTH = 6.371e6;

// ---------- winds and currents of the whole Earth ----------

/** Coastlines [lon, lat, …] in tenths of a degree, with the outlines that cross 180° or go round the South Pole put right. */
const coast = () => LAND.flatMap((r) => {
  const out = []; let off = 0, lo = 0, hi = 0;
  for (let i = 0; i < r.length; i += 2) { const jump = i ? r[i] - r[i - 2] : 0; if (jump > 1800) off -= 3600; else if (jump < -1800) off += 3600; const x = r[i] + off; out.push(x, r[i + 1]); lo = Math.min(lo, x); hi = Math.max(hi, x); }
  if (Math.abs(out.at(-2) - out[0]) > 1800) out.push(out.at(-2), -900, out[0], -900);
  return [out, ...(hi > 1800 ? [out.map((v, i) => (i % 2 ? v : v - 3600))] : []), ...(lo < -1800 ? [out.map((v, i) => (i % 2 ? v : v + 3600))] : [])];
});
/** Land or sea in squares of `step` degrees; rows from the South Pole, columns from 180° W. */
function landMask(step) {
  const nx = 360 / step, ny = 180 / step, m = new Uint8Array(nx * ny), rings = coast();
  for (let j = 0; j < ny; j++) {
    const lat = (-90 + (j + 0.5) * step) * 10, cut = [];
    for (const r of rings) for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) { const a = r[k + 1], b = r[i + 1]; if ((a > lat) !== (b > lat)) cut.push(r[k] + ((lat - a) / (b - a)) * (r[i] - r[k])); }
    cut.sort((a, b) => a - b);
    for (let i = 0, n = 0; i < nx; i++) { const lon = (-180 + (i + 0.5) * step) * 10; while (n < cut.length && cut[n] < lon) n++; m[j * nx + i] = n % 2; }
  }
  return m;
}
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
// Yearly mean wind (m/s): trade winds, westerlies and polar winds, plus the big lows and highs over the oceans [lat, lon, speed, width].
const CELLS = [[48, -178, 5, 14], [61, -33, 5, 12], [35, -140, -3, 13], [34, -35, -3, 13], [-30, -92, -3, 13], [-30, -8, -3, 12], [-31, 78, -3, 14]];
export function wind(lat, lon, o = [0, 0]) {
  o[0] = lat > 0 ? -6 * bell(lat, 14, 11) + 5.5 * bell(lat, 44, 9) - 2 * bell(lat, 70, 8) : -6 * bell(lat, -14, 11) + 9 * bell(lat, -49, 11) - 2 * bell(lat, -70, 6);
  o[1] = 0;
  for (const [a, b, v, w] of CELLS) {
    let dx = lon - b; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; dx *= Math.cos(lat * DEG);
    const dy = lat - a, q = (dx * dx + dy * dy) / w / w; if (q > 6) continue;
    const k = ((v * 2.33 * Math.exp(-q)) / w) * Math.sign(a); o[0] -= k * dy; o[1] += k * dx;
  }
  return o;
}

let sea = null;
/** Stommel's ocean: the twist of the wind is balanced by the change of Earth's spin with latitude and by drag. */
export function ocean() {
  if (sea) return sea;
  const step = 2, nx = 180, ny = 90, m = landMask(2), fine = landMask(1), id = new Int16Array(nx * ny).fill(-1), sizes = [], W = [0, 0];
  for (let s = 0; s < nx * ny; s++) if (m[s] && id[s] < 0) {
    const k = sizes.length, todo = [s]; id[s] = k; let n = 0;
    while (todo.length) { const c = todo.pop(), j = (c / nx) | 0, i = c % nx; n++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (j + b) * nx + ((i + a + nx) % nx); if (j + b >= 0 && j + b < ny && m[q] && id[q] < 0) { id[q] = k; todo.push(q); } } }
    sizes.push(n);
  }
  const at = (lat, lon) => id[Math.floor((lat + 90) / 2) * nx + Math.floor((lon + 180) / 2)];
  // Stream function on the continents: differences between them are the flow round Antarctica and through the Bering Strait.
  const shore = new Map([[at(50, 60), 0], [at(45, -100), 2.4e4], [at(-80, 60), 2.4e5], [at(-25, 135), 0]]);
  const psi = new Float64Array(nx * ny), held = new Uint8Array(nx * ny), F = new Float64Array(nx * ny), dy = step * DEG * EARTH, delta = 2.2e5;
  const tau = (lat, lon, k) => { wind(lat, lon, W); return W[k] * Math.hypot(W[0], W[1]); };
  for (let c = 0; c < nx * ny; c++) {
    const lat = -89 + ((c / nx) | 0) * 2, lon = -179 + (c % nx) * 2, cs = Math.cos(lat * DEG), beta = (2 * 7.292e-5 * cs) / EARTH;
    if (id[c] >= 0 && sizes[id[c]] > 40) { held[c] = 1; psi[c] = shore.get(id[c]) ?? 0; } else if (lat < -78) { held[c] = 1; psi[c] = 2.4e5; } else if (lat > 82) held[c] = 1;
    F[c] = (((tau(lat, lon + 1, 1) - tau(lat, lon - 1, 1)) / (dy * cs) - (tau(lat + 1, lon, 0) - tau(lat - 1, lon, 0)) / dy) * 1.2 * 0.0013) / 1025 / 170 / (beta * delta);
  }
  for (let k = 0; k < 260; k++) for (let j = 1; j < ny - 1; j++) {
    const lat = -89 + j * 2, cs = Math.cos(lat * DEG), dx = dy * cs, up = Math.cos((lat + 1) * DEG) / cs, dn = Math.cos((lat - 1) * DEG) / cs, ax = 1 / dx / dx, ay = 1 / dy / dy, bx = 1 / (2 * dx * delta), D = 2 * ax + ay * (up + dn);
    for (let i = 0; i < nx; i++) { const c = j * nx + i; if (held[c]) continue; psi[c] += 1.3 * (((ax + bx) * psi[j * nx + ((i + 1) % nx)] + (ax - bx) * psi[j * nx + ((i + nx - 1) % nx)] + ay * (up * psi[c + nx] + dn * psi[c - nx]) - F[c]) / D - psi[c]); }
  }
  const P = (i, j) => psi[clamp(j, 0, ny - 1) * nx + (((i % nx) + nx) % nx)];
  const land = (lat, lon) => fine[clamp(Math.floor(lat + 90), 0, 179) * 360 + (((Math.floor(lon + 180) % 360) + 360) % 360)];
  /** Speed (m/s, east and north) of the water, or of something light that floats in it and feels the wind too. */
  const flow = (lat, lon, o, drift = 0.012) => {
    const x = (lon + 180) / step - 0.5, y = (lat + 90) / step - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, cs = Math.max(0.1, Math.cos(lat * DEG));
    const p00 = P(i, j), p10 = P(i + 1, j), p01 = P(i, j + 1), p11 = P(i + 1, j + 1);
    wind(lat, lon, W); const t = 0.3 * clamp(lat / 8, -1, 1), k = drift * (lat > 68 ? 0.2 : 1), C = Math.cos(t), S = Math.sin(t);
    o[0] = -((p01 - p00) * (1 - a) + (p11 - p10) * a) / dy + k * (W[0] * C + W[1] * S);
    o[1] = ((p10 - p00) * (1 - b) + (p11 - p01) * b) / (dy * cs) + k * (W[1] * C - W[0] * S);
    if (lat > 69) { const l = lon * DEG; o[0] -= 0.028 * Math.sin(l); o[1] += 0.028 * (0.17 * Math.cos(lat * DEG) - 0.985 * Math.sin(lat * DEG) * Math.cos(l)); } // the ice drifts across the pole
    return o;
  };
  return (sea = { land, flow });
}

const MONTHS = 132, tracks = {};
/** Where 288 toys go in eleven years: currents, wind, and the random push of eddies. Three days per step, one point a month. */
export function drift(s, place, lat0, lon0) {
  if (tracks[place]) return tracks[place];
  const { land, flow } = ocean(), rand = s.rng(5), o = [0, 0], N = 288, out = new Float32Array(N * (MONTHS + 1) * 3), dt = 86400 * 3.04, kick = Math.sqrt(2 * 3500 * dt);
  for (let k = 0; k < N; k++) {
    let lat = lat0 + rand.gauss() * 0.4, lon = lon0 + rand.gauss() * 0.5, ashore = 0;
    for (let i = 0; i <= MONTHS * 10; i++) {
      if (i % 10 === 0) out.set([lat, lon, ashore], (k * (MONTHS + 1) + i / 10) * 3);
      if (ashore) continue;
      flow(lat, lon, o);
      const la = Math.min(88, lat + (o[1] * dt + rand.gauss() * kick) / EARTH / DEG); let lo = lon + (o[0] * dt + rand.gauss() * kick) / EARTH / DEG / Math.max(0.05, Math.cos(lat * DEG));
      if (lo > 180) lo -= 360; else if (lo < -180) lo += 360;
      if (land(la, lo)) { if (i > 80 && rand() < 0.006) ashore = 1; if (!land(la, lon)) lat = la; else if (!land(lat, lo)) lon = lo; } else { lat = la; lon = lo; }
    }
  }
  return (tracks[place] = { N, out });
}
const PLACES = { pacific: [44.7, 178.1], atlantic: [32, -73], indian: [-30, 55] };

export const density = (S, T) => 1027 * (1 - 0.00017 * (T - 10) + 0.00076 * (S - 35)); // kg/m³

export default {
  id: 'ocean',
  label: 'A globe with ocean currents carrying bath toys, a river filling a salty sea, and a tank with two kinds of water',
  shadow: 7,
  views: {
    home: { from: [2.4, 8.2, 9.2], at: [0, 2.95, 0] },
    pacific: { from: [1, 9.2, 5.6], at: [0.2, 4.1, 1.2] },
    sitka: { from: [2.6, 8.6, 3.6], at: [0.75, 4.8, 1.1] },
    arctic: { from: [2.6, 11.2, -2.6], at: [0.2, 4.4, -0.1] },
    atlantic: { from: [6.4, 10, -7.4], at: [0, 3, 0] },
    indian: { from: [-11.2, 2.2, -3.4], at: [0, 2.9, 0] },
    river: { from: [3.4, 5.6, 13.4], at: [0, 2.2, 0] },
    hill: { from: [-0.4, 5.9, 8], at: [-2.6, 3.9, 0] },
    sea: { from: [6.4, 3.9, 8], at: [2.5, 1.75, 0] },
    tank: { from: [1.9, 3.5, 9.6], at: [0, 1.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'drift', options: [{ value: 'drift', label: 'Currents', view: 'home' }, { value: 'salt', label: 'River to sea', view: 'river' }, { value: 'tank', label: 'Two waters', view: 'tank' }] },
    months: { label: 'Time adrift', min: 0, max: MONTHS, step: 1, value: 20, format: (v) => (v < 24 ? `${fmt(v, 0)} months` : `${fmt(v / 12, 1)} years`), when: (p) => p.mode === 'drift' },
    place: { label: 'Toys fall in the', value: 'pacific', options: [{ value: 'pacific', label: 'North Pacific', view: 'home' }, { value: 'atlantic', label: 'Gulf Stream', view: 'atlantic' }, { value: 'indian', label: 'Indian Ocean', view: 'indian' }], when: (p) => p.mode === 'drift' },
    winds: { label: 'Show the winds', value: false, when: (p) => p.mode === 'drift' },
    age: { label: 'Age of the sea', min: 0, max: 400, step: 5, value: 300, digits: 0, unit: 'million years', when: (p) => p.mode === 'salt' },
    load: { label: 'Minerals in the rivers', min: 0, max: 2, step: 0.1, value: 1, digits: 1, unit: '× today', when: (p) => p.mode === 'salt' },
    outlet: { label: 'Give the sea an outlet', value: false, when: (p) => p.mode === 'salt' },
    saltL: { label: 'Salt, left side', min: 0, max: 40, step: 1, value: 18, digits: 0, unit: 'g/kg', when: (p) => p.mode === 'tank' },
    tempL: { label: 'Temperature, left side', min: 0, max: 30, step: 1, value: 15, digits: 0, unit: '°C', when: (p) => p.mode === 'tank' },
    saltR: { label: 'Salt, right side', min: 0, max: 40, step: 1, value: 38, digits: 0, unit: 'g/kg', when: (p) => p.mode === 'tank' },
    tempR: { label: 'Temperature, right side', min: 0, max: 30, step: 1, value: 15, digits: 0, unit: '°C', when: (p) => p.mode === 'tank' },
  },
  actions: { drop: { label: 'Drop the toys', primary: true }, lift: 'Lift the divider', bosphorus: 'Bosphorus', fresh: 'Start with a fresh sea', reset: 'Reset' },
  readouts: { a: { drift: 'Toys', salt: 'River water', tank: 'Left' }, b: { drift: 'Big duck', salt: 'Sea water', tank: 'Right' }, c: { drift: 'Washed ashore', salt: 'Way out', tank: 'What happens' } },
  notes: {
    kuroshio: { title: 'A river in the sea', text: 'The currents are squeezed against the western side of each ocean, because the Earth is a spinning ball. Here off Japan it is the Kuroshio.' },
    patch: { title: 'The quiet middle', text: 'Winds on both sides push floating things in here, and little carries them out. This is where drifting plastic gathers.' },
    salty: { title: 'No way out', text: 'Rivers bring water and a trace of salt. The Sun takes the water back. The salt has to stay.' },
    lake: { title: 'A lake with an exit', text: 'The same salt comes in, but it leaves again with the water. So the lake stays fresh.' },
    bed: { title: 'Salt goes too, slowly', text: 'In shallow bays the sea dries out and leaves thick beds of salt. Mud and rock on the sea floor take up the rest.' },
    heavy: { title: 'The heavier side', text: 'It slides under the other water along the bottom, while the lighter water runs over the top.' },
  },
  anchors: ['duck', 'spill', 'westerly', 'coast', 'sitka', 'bering', 'ice', 'rain', 'river', 'sun', 'fall', 'drop', 'light'],

  build(s) {
    s.ground(0);
    const { p } = s, scenes = { drift: world(s), salt: basin(s), tank: tank(s) };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); },
        place: () => scenes.drift.place(), months: (v) => scenes.drift.moved(v), winds: (v) => scenes.drift.winds(v), load: () => scenes.salt.shape(), age: () => scenes.salt.shape(),
        saltL: () => scenes.tank.fill(), saltR: () => scenes.tank.fill(), tempL: () => scenes.tank.fill(), tempR: () => scenes.tank.fill(),
      },
      act: {
        drop() { s.set('mode', 'drift'); scenes.drift.drop(); },
        lift() { s.set('mode', 'tank'); scenes.tank.lift(); },
        bosphorus() { s.set('mode', 'tank'); s.set('saltL', 18); s.set('tempL', 15); s.set('saltR', 38); s.set('tempR', 15); scenes.tank.lift(); },
        fresh() { s.set('mode', 'salt'); s.set('outlet', false); s.set('age', 0); scenes.salt.fresh(); },
        reset() { for (const [k, v] of Object.entries({ months: 20, place: 'pacific', winds: false, age: 300, load: 1, outlet: false, saltL: 18, tempL: 15, saltR: 38, tempR: 15 })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- the globe ----------

function world(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(11), R = 2.6, { land, flow } = ocean(), V3 = THREE.Vector3;
  root.position.set(0, 3, 0);
  const earth = globe(s, { r: R, real: true, clouds: false, paint(ctx, w, h, rings) { brightSea(ctx, w, h, rings); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(0, 0, w, h * 0.055); } }); /* sea ice */ earth.rotation.y = Math.PI / 2; root.add(earth); // 180° faces the reader
  root.add(s.cyl(0.95, 0.24, 'wood', { top: 0.7, at: [0, -2.86, 0] }), s.ring(0.72, 0.07, 'darkwood', { at: [0, -2.52, 0], rot: [Math.PI / 2, 0, 0] }));
  const pos = (lat, lon, h, v) => { const a = lat * DEG, l = lon * DEG, r = R + h, c = Math.cos(a) * r; return v.set(-c * Math.sin(l), Math.sin(a) * r, -c * Math.cos(l)); };
  const spot = (lat, lon, h = 0.05) => pos(lat, lon, h, new V3()).add(root.position).toArray();
  const facing = (lat, lon) => { const n = pos(lat, lon, 0, new V3()); return n.clone().normalize().dot(s.camera.position.clone().sub(root.position)) > R * 1.1 && spot(lat, lon); }; // hidden on the far side
  const X = new V3(), E = new V3(), Nn = new V3(), U = new V3(), D = new V3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4();
  // Turn something so that its y axis points along (east, north) and its z axis away from the Earth.
  const aim = (lat, lon, e, n) => { const l = lon * DEG; pos(lat, lon, 0, U).normalize(); E.set(-Math.cos(l), 0, Math.sin(l)); Nn.crossVectors(U, E); D.copy(E).multiplyScalar(e).addScaledVector(Nn, n).normalize(); X.crossVectors(D, U); M.makeBasis(X, D, U); return Q.setFromRotationMatrix(M); };
  // Streaks of water, coloured by how warm they are; they keep their warmth for some months.
  const n = s.low ? 700 : 1300, streaks = s.many(new THREE.CapsuleGeometry(0.5, 1, 3, 6), n, 'white', { cast: false, receive: false, plain: true }); root.add(streaks.mesh);
  const cold = s.tone('ice'), warm = s.tone('orange'), mix = new THREE.Color(), o = [0, 0], mild = (lat) => clamp(1.12 * Math.cos(lat * DEG * 1.25), 0, 1), T = Array.from({ length: n }, () => ({ life: 0 }));
  const born = (q) => { do { q.lat = Math.asin(rand.range(-0.95, 0.985)) / DEG; q.lon = rand.range(-180, 180); } while (land(q.lat, q.lon)); q.life = rand.range(40, 420); q.age = 0; q.t = mild(q.lat); };
  T.forEach((q) => { born(q); q.age = rand() * q.life; });
  // The toys: one dot for every hundred.
  const kinds = ['yellow', 'red', 'green', 'blue'], toys = s.many('ball', 288, 'yellow', { r: 0.042, cast: false, seg: 2 }); root.add(toys.mesh);
  for (let i = 0; i < 288; i++) toys.tint(i, kinds[i % 4]);
  // A rubber duck, afloat: +y is forward, +z away from the Earth.
  const duck = s.group(s.sculpt([{ ball: [0, 0, 0], r: [0.135, 0.18, 0.095] }, { ball: [0, 0.07, 0.03], r: [0.105, 0.1, 0.09] }, { ball: [0, 0.105, 0.175], r: [0.09, 0.095, 0.088], melt: 0.05 }, { limb: [[0, -0.13, 0.02], [0, -0.23, 0.1]], r: [0.075, 0.018], melt: 0.06 }, { ball: [0.125, -0.02, 0.035], r: [0.035, 0.1, 0.055], turn: [0.25, 0, 0], melt: 0.02 }, { ball: [-0.125, -0.02, 0.035], r: [0.035, 0.1, 0.055], turn: [0.25, 0, 0], melt: 0.02 }, { ball: [0, 0.205, 0.168], r: [0.045, 0.055, 0.016], melt: 0.012, name: 'orange' }, { ball: [0, 0.2, 0.15], r: [0.036, 0.042, 0.012], melt: 0.01, name: 'orange' }], 'yellow', { cell: 0.011, melt: 0.05, rough: 0.3 }), ...[1, -1].flatMap((k) => [s.ball(0.019, 'white', { at: [k * 0.05, 0.172, 0.208], rough: 0.2 }), s.ball(0.013, 'black', { at: [k * 0.054, 0.184, 0.213], rough: 0.15 })])); duck.scale.setScalar(1.25); root.add(duck);
  const track = s.rope(MONTHS * 2, 'yellow', { r: 0.016, cast: false, plain: true }); root.add(track.bodies.mesh, track.joints.mesh);
  const blow = new THREE.ConeGeometry(0.5, 1, 10), gusts = s.many(blow, 300, 'white', { cast: false }); root.add(gusts.mesh);
  { let i = 0; for (let lat = -60; lat <= 72; lat += 9) for (let lon = -180; lon < 180; lon += 9 / Math.max(0.35, Math.cos(lat * DEG)) * 1.35) { if (i >= 300) break; wind(lat, lon, o); const v = Math.hypot(o[0], o[1]); if (v < 1.2) continue; pos(lat, lon, 0.2, D.clone()); const q = aim(lat, lon, o[0], o[1]), w = pos(lat, lon, 0.2, new V3()); gusts.turn(i++, w.x, w.y, w.z, [0.075, 0.05 * v, 0.03], q); } gusts.done(); }
  let run, hero = 0, playing = false, m = p.months, last = -1, clock = 1;
  const at = (k, mo, v) => { // [lat, lon, ashore] at any time between two monthly points
    const i = Math.min(MONTHS - 1, Math.floor(mo)), u = mo - i, a = (k * (MONTHS + 1) + i) * 3, f = run.out; let d = f[a + 4] - f[a + 1]; if (d > 180) d -= 360; if (d < -180) d += 360;
    v[0] = f[a] + (f[a + 3] - f[a]) * u; v[1] = f[a + 1] + d * u; v[2] = f[a + 2]; return v;
  };
  const q3 = [0, 0, 0], on = (f) => () => root.visible && f();
  const far = (a, b, c, d) => Math.acos(clamp(Math.sin(a * DEG) * Math.sin(c * DEG) + Math.cos(a * DEG) * Math.cos(c * DEG) * Math.cos((b - d) * DEG), -1, 1)) * 6371;
  s.anchor('duck', on(() => duck.position.clone().add(root.position).toArray())); s.anchor('spill', on(() => spot(...PLACES[p.place], 0.1))); s.anchor('sitka', on(() => spot(57, -135.5))); s.anchor('coast', on(() => spot(56, -160, 0.1)));
  s.anchor('kuroshio', on(() => facing(33, 141))); s.anchor('patch', on(() => facing(31, -145))); s.anchor('bering', on(() => spot(66, -169))); s.anchor('ice', on(() => spot(84, -10))); s.anchor('westerly', on(() => spot(43, -165, 0.22)));
  s.label('Sitka', on(() => p.place === 'pacific' && facing(57, -135.5)), { side: 'right' });
  const api = {
    root,
    place() {
      run = drift(s, p.place, ...PLACES[p.place]); hero = 0; let best = 1e9;
      // Follow a toy that is off Sitka after ten months, comes round again after three years and is never washed up.
      for (let k = 0; k < run.N; k++) { if (at(k, MONTHS - 0.01, q3)[2]) continue; at(k, 10, q3); let d = p.place === 'pacific' ? far(q3[0], q3[1], 57, -137) : 0; at(k, 40, q3); d += 0.5 * (p.place === 'pacific' ? far(q3[0], q3[1], 55, -145) : far(q3[0], q3[1], ...PLACES[p.place])); if (d < best) { best = d; hero = k; } }
      last = -1;
    },
    winds(v) { gusts.mesh.visible = v; },
    drop() { m = 0; playing = true; s.set('months', 0); },
    start() { playing = false; m = p.months; },
    moved(v) { if (Math.abs(v - m) > 1.01) { playing = false; m = v; } },
    update(dt, t) {
      const days = 45 * dt;
      for (let i = 0; i < n; i++) {
        const q = T[i]; if ((q.age += days) > q.life) born(q);
        flow(q.lat, q.lon, o, 0.006);
        const sp = Math.hypot(o[0], o[1]), k = (days * 86400) / EARTH / DEG, lat = q.lat + o[1] * k, lon = q.lon + (o[0] * k) / Math.max(0.08, Math.cos(q.lat * DEG));
        if (land(lat, lon) || Math.abs(lat) > 87) born(q); else { q.lat = lat; q.lon = lon > 180 ? lon - 360 : lon < -180 ? lon + 360 : lon; }
        q.t += (mild(q.lat) - q.t) * Math.min(1, days / 120);
        const w = pos(q.lat, q.lon, 0.012, D), px = w.x, py = w.y, pz = w.z, fade = Math.min(1, q.age / 25, (q.life - q.age) / 25), rot = aim(q.lat, q.lon, o[0], o[1]);
        streaks.turn(i, px, py, pz, [0.026 * fade, clamp(sp * 0.85, 0.035, 0.42) * fade, 0.012], rot);
        if (i % 6 === Math.floor(t * 60) % 6 || q.age === 0) streaks.tint(i, mix.lerpColors(cold, warm, clamp((q.t - 0.25) * 1.5, 0, 1)));
      }
      streaks.done();
      if (playing) { m = Math.min(MONTHS, m + dt * 1.4); if (m >= MONTHS) playing = false; s.set('months', m); }
      const mo = playing ? m : p.months;
      if (Math.abs(mo - last) > 0.004) {
        last = mo; let up = 0; const near = clamp(1 - mo / 2, 0, 1); // at first they are drawn apart, or one dot would hide the rest
        for (let k = 0; k < run.N; k++) { at(k, Math.min(mo, MONTHS - 0.001), q3); up += q3[2]; const u = 9 * Math.sqrt(k / run.N) * near, w = pos(q3[0] + u * Math.cos(k * 2.4), q3[1] + 1.4 * u * Math.sin(k * 2.4), 0.03, D); toys.at(k, w.x, w.y, w.z, 1); } toys.done();
        at(hero, Math.min(mo, MONTHS - 0.001), q3); pos(q3[0] + 11 * near, q3[1] - 12 * near, 0.09, duck.position); const la = q3[0], lo = q3[1], from = PLACES[p.place], gone = far(la, lo, ...from);
        at(hero, clamp(mo + 0.4, 0, MONTHS - 0.001), q3); duck.quaternion.copy(aim(la, lo, (((q3[1] - lo + 540) % 360) - 180) * Math.cos(la * DEG) || 1, q3[0] - la));
        const pts = []; for (let i = 0; i <= mo * 2; i++) { at(hero, i / 2, q3); pts.push(pos(q3[0], q3[1], 0.025, new V3())); } pts.push(pos(la, lo, 0.025, new V3())); track.set(pts);
        if ((clock += dt) > 0.1 || !playing) { clock = 0; s.read('a', mo < 0.5 ? 'Just overboard' : `Adrift for ${mo < 24 ? `${fmt(mo, 0)} months` : `${fmt(mo / 12, 1)} years`}`); s.read('b', `${fmt(Math.round(gone / 100) * 100, 0)} km from the start`); s.read('c', `${fmt(up * 100, 0)} of 28,800`); }
      }
    },
  };
  gusts.mesh.visible = p.winds; api.place();
  return api;
}

// ---------- a river, a lake and the sea ----------

function basin(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(3), W = 9.6, Dz = 3.4, TAU = 80; // million years a salt atom stays in the sea
  root.position.y = 1.9;
  const mid = (x) => 0.35 * Math.sin(x * 1.3 + 0.6);
  const hill = (x, z) => 2.5 * bell(x, -4.1, 1.35) * (1 + 0.14 * wobble(x * 1.5, z * 1.3, 2));
  const land = (x, z) => {
    let y = 1.05 - 0.95 * clamp((x + 0.4) / 1.5, 0, 1) - 1.5 * clamp((x - 1) / 1.6, 0, 1) ** 0.8 + (x < 1 ? hill(x, z) : 0) + 0.035 * wobble(x * 2.4, z * 2.4, 5);
    y -= 0.5 * Math.exp(-(((x + 1.45) / 0.62) ** 4) - ((z / 1.05) ** 4)); // the lake
    if (x > -3.3 && x < 1.2) y -= 0.13 * Math.exp(-(((z - mid(x)) / 0.17) ** 2)); // the river bed
    return y;
  };
  // The real ground: crests on the mountain, soil on folded rock in the cut face.
  const crag = hills(s.rng(12)), relief = (x, z) => { const f = Math.min(1, hill(x, z) / 2.5), free = clamp((-2.1 - x) * 1.6, 0, 1) * (1 - Math.exp(-(((z - mid(x)) / 0.4) ** 2))); return land(x, z) + free * (2.2 * f * (1 - f) + 0.25 * f) * (crag(x * 1.5, z * 1.5 + 2, 5, true) - 0.6) + 0.06 * (crag(x * 2.5, z * 2.5, 3) - 0.5) * clamp((0.6 - x) * 2, 0, 1); };
  const fold = (k) => (x, z) => Math.max(0.15, relief(x, z) - (-1.9 + k * 0.5 + 1.5 * bell(x, -4.4, 2.2) + 0.12 * Math.sin(x * 1.2 + k)));
  const ground = landscape(s, { w: W, d: Dz, nx: s.low ? 90 : 190, nz: s.low ? 34 : 68, base: -1.9, tex: 'rock', size: 1.6, grounds: [['grass', 0.8, 0.9, 'grass'], ['rock', 1.4, 1.3, 'rock'], ['snow', 1, 0.5, 'white'], ['sand', 1, 0.6, 'sand']], layers: [[0.05, '#5a4330'], [0.15, '#8a6b4c'], ...[6, 5, 4, 3, 2, 1].map((k) => [fold(k), ['#a08a70', '#857a6c', '#b19c7e'][k % 3]]), [9, '#6f6962']] }); root.add(ground);
  ground.set(relief, (x, z, y, up) => { const n = crag(x * 3, z * 3, 3) - 0.5, b = clamp((0.13 - y + 0.06 * n) * 20, 0, 1), w = clamp((y - 2.75 - 1.2 * n) * 2.5, 0, 1) * clamp((up - 0.25) * 5, 0.15, 1), r = (1 - b) * (1 - w) * clamp((y - 1.5 - 0.8 * n) * 1.6 + (0.66 - up) * 1.6 * clamp((-2 - x) * 2, 0, 1), 0, 1); return [(1 - b) * (1 - w) - r, r, w * (1 - b), b]; });
  const lake = s.disc(0.98, 'water', { opacity: 0.8, at: [-1.45, 0.93, 0] }); lake.scale.set(0.82, 1.32, 1); root.add(lake);
  const pool = waterBox(s, 1, 4.79, Dz - 0.02, -1.88); root.add(pool);
  const stream = s.rope(60, 'water', { r: 0.075, cast: false }); root.add(stream.bodies.mesh, stream.joints.mesh);
  const way = Array.from({ length: 60 }, (_, i) => { const x = -3.45 + (i / 59) * 4.65; return [x, Math.max(x > 1 ? 0 : -9, x > -2.2 && x < -0.7 ? 0.94 : land(x, mid(x)) + 0.05), mid(x)]; }); stream.set(way);
  for (const [x, z, h, kind] of [[-2.7, 1.2, 0.7, 'pine'], [-2.4, -1.1, 0.75, 'pine'], [-3, -1.3, 0.6, 'pine'], [-0.4, 1.25, 0.6, 'round'], [0.1, -1.1, 0.7, 'round'], [-0.3, -0.75, 0.5, 'round'], [0.35, 1.3, 0.5, 'round'], [-3.4, -1.1, 0.5, 'pine'], [-2.2, -1.45, 0.65, 'pine'], [-3.1, 1.45, 0.55, 'pine'], [-2.3, 1.5, 0.5, 'pine'], [0.5, -1.4, 0.55, 'round'], [-0.6, -1.4, 0.65, 'round']]) { const o = tree(s, { h, kind, seed: x * 5 }); o.position.set(x, relief(x, z) - 0.03, z); root.add(o); }
  const sky = s.group(cloud(s, { size: 1.9, seed: 2 }), cloud(s, { size: 1.5, seed: 7 })); sky.children[0].position.set(-3.9, 3.7, 0.2); sky.children[1].position.set(-2.7, 3.85, -0.6); root.add(sky);
  const star = sun(s, { r: 0.4 }); star.position.set(3.4, 3.6, -1); root.add(star);
  // Salt as orange cubes: in the river, in the lake (passing through) and in the sea.
  const cube = new THREE.BoxGeometry(0.075, 0.075, 0.075), S = 900, salt = s.many(cube, S, 'orange', { cast: false }), carried = s.many(cube, 46, 'orange', { cast: false }); root.add(salt.mesh, carried.mesh);
  const spots = Array.from({ length: S }, () => { let x, z, lo; do { x = rand.range(1.3, 4.7); z = rand.range(-1.6, 1.6); lo = land(x, z) + 0.14; } while (lo > -0.2 || rand() > (0.1 - lo) / 1.6); return { x, z, y: rand.range(lo, -0.08), a: rand() * 6.3 }; });
  const V = 70, damp = s.many('ball', V, 'sky', { r: 0.045, cast: false }), rise = Array.from({ length: V }, () => ({ u: rand(), x: rand.range(1.6, 4.5), z: rand.range(-1.4, 1.4) })), rain = s.many(new THREE.CylinderGeometry(0.014, 0.014, 0.17, 5), 90, 'physics', { cast: false }), wet = Array.from({ length: 90 }, () => [rand.range(-4.6, -2.2), rand.range(-1.3, 1.3), rand()]); root.add(damp.mesh, rain.mesh);
  const bed = block(s, { w: 2.5, d: Dz + 0.02, nx: 24, nz: 6, base: (x, z) => land(x + 3.5, z) - 0.02, side: 'white' }); bed.position.x = 3.5; root.add(bed);
  const F = 150, curve = [...Array(17)].map((_, i) => [4.78 + (i / 16) * 0.55, 0.02 - 1.8 * (i / 16) ** 2]), sheetOut = sheet(s, THREE, 16, [0.9, 0.4, 0], 'water', { opacity: 0.55 }), spill = s.many('ball', F, 'foam', { r: 0.045, cast: false }), falls = Array.from({ length: F }, () => [rand(), rand.range(-0.42, 0.42), rand.range(0.7, 1.3)]); root.add(spill.mesh, sheetOut);
  curve.forEach(([x, y], i) => { sheetOut.geometry.attributes.position.setXYZ(i * 2, x, y, -0.45); sheetOut.geometry.attributes.position.setXYZ(i * 2 + 1, x, y, 0.45); });
  let C = 0, goal = 35, clock = 1, grow = false, age = 0;
  const on = (f) => () => root.visible && f(), Y = root.position.y, w = (x, y, z) => [x, y + Y, z];
  const inRiver = s.label('', on(() => w(0.25, 0.75, mid(0.25))), { side: 'top', tone: 'cold' }), inSea = s.label('', on(() => w(3.1, 0.05, 0.6)), { side: 'top', tone: 'physics', priority: 3 });
  s.anchor('salty', on(() => w(2.7, -0.55, 1.7))); s.anchor('lake', on(() => w(-1.45, 0.96, 0.5))); s.anchor('bed', on(() => bed.visible && w(3.9, land(3.9, 1.7) + 0.03, 1.72)));
  s.anchor('rain', on(() => w(-3.4, 2.75, 0.9))); s.anchor('river', on(() => w(-0.35, land(-0.35, mid(-0.35)) + 0.1, mid(-0.35)))); s.anchor('sun', on(() => w(2.6, 1.3, 0.8))); s.anchor('fall', on(() => p.outlet && w(5.05, -0.35, 0.3)));
  const api = {
    root,
    shape() {
      goal = 0.1 * p.load + 35 * p.load * (1 - Math.exp(-p.age / TAU));
      const laid = 35 * p.load * (p.age - TAU * (1 - Math.exp(-p.age / TAU))); // what the sea has already given back
      bed.visible = laid > 60; bed.set((x, z) => land(x + 3.5, z) + 0.02 + Math.min(0.3, laid * 2.6e-5) * clamp((1.25 - Math.abs(x)) * 2.5, 0, 1));
    },
    fresh() { C = 0.1 * p.load; grow = true; age = 0; },
    start() { grow = false; api.shape(); C = p.outlet ? 0.1 * p.load : goal; clock = 1; },
    update(dt, t) {
      if (grow) { if (Math.abs(p.age - age) > 6) grow = false; else { age = Math.min(300, age + dt * 34); s.set('age', age); if (age >= 300) grow = false; } }
      const aim = p.outlet ? 0.1 * p.load : goal; C += (aim - C) * Math.min(1, dt * (p.outlet ? 0.6 : 2.5));
      const many = Math.min(S, Math.max(p.load > 0 ? 3 : 0, Math.round((C / 35) * 430)));
      pool.set((x, z) => 0.025 * Math.sin(x * 3 + t * 1.5) + 0.02 * Math.sin(z * 4 - t));
      for (let i = 0; i < S; i++) { const q = spots[i]; if (i < many) salt.at(i, q.x + 0.09 * Math.sin(t * 0.5 + q.a), q.y + 0.06 * Math.sin(t * 0.7 + q.a * 2), q.z + 0.07 * Math.cos(t * 0.4 + q.a)); else salt.hide(i); } salt.done();
      const load = Math.round(23 * p.load);
      for (let i = 0; i < 46; i++) { if (i >= load) { carried.hide(i); continue; } const u = (t * 0.055 + i / Math.max(1, load)) % 1, k = Math.min(58.99, u * 59), j = Math.floor(k), a = way[j], b = way[j + 1], f = k - j, wide = a[0] > -2.1 && a[0] < -0.8 ? Math.sin(((a[0] + 2.1) / 1.3) * Math.PI) * 0.6 * Math.sin(i * 2.4) : 0; carried.at(i, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 0.085, a[2] + wide + 0.05 * Math.sin(i * 5)); } carried.done();
      rise.forEach((q, i) => { q.u = (q.u + dt * 0.07) % 1; const a = clamp(q.u / 0.4, 0, 1), b = clamp((q.u - 0.4) / 0.6, 0, 1), x = q.x + (-3.4 - q.x) * b * b * (3 - 2 * b); damp.at(i, x, 0.05 + 3.3 * a * (2 - a) + 0.35 * b, q.z * (1 - 0.5 * b), Math.min(1, q.u * 12, (1 - q.u) * 12)); }); damp.done();
      wet.forEach((q, i) => { q[2] = (q[2] + dt * 0.8) % 1; const lo = land(q[0], q[1]); rain.at(i, q[0], 3.5 - q[2] * (3.5 - lo), q[1]); }); rain.done();
      sheetOut.visible = p.outlet;
      falls.forEach((q, i) => { q[0] += dt * 0.8 * q[2]; if (q[0] > 1) q[0] -= 1; if (p.outlet) spill.at(i, 4.78 + q[0] * 0.55, 0.02 - 1.8 * q[0] * q[0], q[1]); else spill.hide(i); }); spill.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      inRiver.set(`river ${fmt(0.1 * p.load, 1)} g`); inSea.set(`sea ${fmt(C, C < 1 ? 1 : 0)} g`);
      s.read('a', `${fmt(0.1 * p.load, 1)} g of salts per kg`); s.read('b', `${fmt(C, C < 1 ? 1 : 0)} g of salt per kg`); s.read('c', p.outlet ? 'It drains like a lake' : 'Water leaves only into the air');
    },
  };
  return api;
}

// ---------- two waters in one tank ----------

function tank(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), K = 3.4, L = 2 * K, H = 0.5 * K, D = 1.3; // 1 m = 3.4 units
  root.position.y = 1.25;
  const bench = table(s, { w: 8.4, d: 2.4, h: 0.14, y: 0, legs: 1.1 }); root.add(bench);
  const top = 0.06; root.add(s.box(L + 0.12, 0.06, D + 0.12, 'glass', { at: [0, top - 0.02, 0] }));
  for (const x of [-1, 1]) root.add(s.box(0.03, H + 0.4, D + 0.1, 'glass', { opacity: 0.22, at: [x * (L / 2 + 0.03), top + (H + 0.4) / 2, 0], cast: false }), s.box(0.045, 0.04, D + 0.16, '#3c434b', { at: [x * (L / 2 + 0.05), top + H + 0.41, 0] })); for (const z of [-1, 1]) root.add(s.box(L + 0.16, 0.04, 0.045, '#3c434b', { at: [0, top + H + 0.41, z * (D / 2 + 0.05)] }), s.box(L + 0.16, 0.05, 0.045, '#3c434b', { at: [0, top - 0.02, z * (D / 2 + 0.06)] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) root.add(s.cyl(0.03, H + 0.4, 'glass', { at: [(x * (L + 0.06)) / 2, top + (H + 0.4) / 2, (z * (D + 0.06)) / 2] }));
  root.add(s.box(L + 0.08, H + 0.4, 0.03, 'glass', { opacity: 0.22, at: [0, top + (H + 0.4) / 2, -D / 2 - 0.03], cast: false }));
  const low = layer(s, L, D, 'deep'), high = layer(s, L, D, 'sky'); root.add(low, high);
  const gate = s.box(0.07, H + 0.55, D + 0.1, 'steel'); root.add(gate);
  const N = 240, dots = [0, 1].map(() => { const m = s.many(new THREE.BoxGeometry(0.055, 0.055, 0.055), N, 'orange', { cast: false }); root.add(m.mesh); return m; }), seeds = [0, 1].map(() => Array.from({ length: N }, () => [rand(), rand(), rand.range(-0.47, 0.47)]));
  let t0 = 0, open = 0, heavy = 1, U = 0, clock = 1;
  const on = (f) => () => root.visible && f(), Y = root.position.y + top;
  const tags = [-1, 1].map((k) => s.label('', on(() => [k * L * 0.27, Y + H + 0.12, 0]), { side: 'top', tone: 'physics' }));
  s.label('2 m', on(() => [0, Y - 0.1, D / 2 + 0.2]), { side: 'bottom', plain: true });
  const reach = () => Math.min(L / 2, U * K * t0);
  s.anchor('heavy', on(() => U > 0 && [heavy * (open ? -Math.max(0, reach() - 0.35) : L * 0.3), Y + 0.22, D / 2])); s.anchor('light', on(() => U > 0 && [heavy * (open ? Math.max(0, reach() - 0.35) : -L * 0.3), Y + H - 0.2, D / 2])); s.anchor('drop', on(() => [0, Y + H + 0.3, 0]));
  const api = {
    root,
    fill() { // new water: divider back in
      const a = density(p.saltL, p.tempL), b = density(p.saltR, p.tempR); heavy = b >= a ? 1 : -1; const d = Math.abs(a - b);
      U = d < 0.05 ? 0 : 0.5 * Math.sqrt((9.81 * d * 0.5) / ((a + b) / 2)); open = 0; t0 = 0; clock = 1;
      tags[0].set(`${fmt(a, 1)} kg/m³`); tags[1].set(`${fmt(b, 1)} kg/m³`);
      s.read('a', `${fmt(a, 1)} kg/m³`); s.read('b', `${fmt(b, 1)} kg/m³`);
    },
    start() { api.fill(); api.auto = 1.5; },
    lift() { api.fill(); open = 0.0001; api.auto = 0; },
    update(dt) {
      if (api.auto > 0 && (api.auto -= dt) <= 0) open = 0.0001;
      if (open) open = Math.min(1, open + dt * 2);
      if (open >= 0.5) t0 += dt;
      gate.position.set(0, top + (H + 0.55) / 2 + open * (H + 0.5), 0); gate.visible = open < 1;
      const r = reach(), done = U > 0 ? t0 - 1 / U : -1, tilt = done > 0 ? 0.22 * H * Math.sin((Math.PI * U * done) / 2) * Math.exp(-done / 7) : 0;
      // Height of the heavy water; it starts on the side `heavy` and runs under the other half.
      const f = (x) => {
        const u = x * heavy; if (U === 0 || r < 0.02) return u > 0 ? H : 0;
        if (r >= L / 2) return H / 2 - tilt * Math.sin((Math.PI * u) / L);
        if (u <= -r) return 0; if (u >= r) return H;
        const nose = (v) => Math.sqrt(clamp(v / 0.55, 0, 1)); return clamp((H / 2) * (nose(u + r) + 1 - nose(r - u)), 0, H);
      };
      low.set(() => top, (x) => top + f(x)); high.set((x) => top + f(x), () => top + H);
      for (const k of [0, 1]) { // salt: k = 0 left, 1 right; every grain moves with its own water
        const side = k ? 1 : -1, dense = side === heavy, g = Math.round((k ? p.saltR : p.saltL) * 6);
        for (let i = 0; i < N; i++) {
          if (i >= g) { dots[k].hide(i); continue; }
          const [a, b, z] = seeds[k][i], x0 = a * (L / 2), go = U > 0 ? clamp((r - x0) / 0.4, 0, 1) : 0, x = side * (x0 - Math.max(0, r - x0));
          const y = dense ? b * (1 - 0.5 * go) : 1 - (1 - b) * (1 - 0.5 * go), h = f(clamp(x, -L / 2, L / 2)), yy = r >= L / 2 ? (dense ? b * h : h + b * (H - h)) : y * H;
          dots[k].at(i, clamp(x, -L / 2 + 0.05, L / 2 - 0.05), top + clamp(yy, 0.04, H - 0.04), z * D);
        }
        dots[k].done();
      }
      if ((clock += dt) > 0.12) { clock = 0; s.read('c', U === 0 ? 'Same weight: nothing flows' : t0 === 0 ? 'Divider closed' : r < L / 2 ? `Fronts move at ${fmt(U * 100, 0)} cm/s` : 'Heavy water below, light water above'); }
    },
  };
  api.fill();
  return api;
}

// ---------- helpers ----------

/** The photo of the deep sea is almost black: a blue haze over the water only, so that marks on it stay readable. */
function brightSea(ctx, w, h, rings, haze = '#205a82') { if (!rings) return; ctx.save(); drawLand(ctx, w, h, rings); ctx.rect(0, 0, w, h); ctx.clip('evenodd'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h); ctx.restore(); }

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

/** A bed of salt or sand: a top with plain sides down to base(x, z). */
function block(s, { w, d, nx, nz, base, side }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, side, { rough: 0.95, tex: 'snow', texSize: 0.9 }); g.add(top);
  const walls = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([ax, az]) => ({ m: g.add(sheet(s, THREE, ax ? nz : nx, [ax, 0, az], side)).children.at(-1), ax, az, n: ax ? nz : nx }));
  g.set = (fn) => {
    top.set(fn);
    for (const { m, ax, az, n } of walls) { const q = m.geometry.attributes.position; for (let i = 0; i <= n; i++) { const u = i / n - 0.5, x = ax ? (ax * w) / 2 : u * w, z = az ? (az * d) / 2 : u * d; q.setXYZ(i * 2, x, fn(x, z), z); q.setXYZ(i * 2 + 1, x, base(x, z), z); } q.needsUpdate = true; }
    return g;
  };
  return g;
}
/** Strip of n cells whose upper and lower edge can be moved. */
function sheet(s, THREE, n, normal, name, opts = {}) {
  const geo = new THREE.BufferGeometry(), nrm = new Float32Array((n + 1) * 6), index = [];
  for (let i = 0; i <= n; i++) { nrm.set([...normal, ...normal], i * 6); if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setIndex(index);
  const m = s.mesh(geo, name, { side: 'double', ...opts }); m.frustumCulled = false; return m;
}
/** See-through water from x0 to x1: moving top, front, back and right side down to a flat floor. */
function waterBox(s, x0, x1, d, floor) {
  const { THREE } = s, g = s.group(), w = x1 - x0, cx = (x0 + x1) / 2, top = s.surface(40, 14, w, d, 'water', { opacity: 0.55, rough: 0.25, cast: false, receive: false }), o = { opacity: 0.3, plain: true };
  top.position.x = cx; g.add(top);
  const walls = [[0, 1], [0, -1], [1, 0]].map(([ax, az]) => ({ m: g.add(sheet(s, THREE, 40, [ax, 0, az], 'water', o)).children.at(-1), ax, az }));
  g.traverse((m) => { m.renderOrder = 4; }); top.renderOrder = 5;
  g.set = (fn) => { top.set((x, z) => fn(x + cx, z)); for (const { m, ax, az } of walls) { const q = m.geometry.attributes.position; for (let i = 0; i <= 40; i++) { const u = i / 40 - 0.5, x = ax ? x1 : cx + u * w, z = ax ? u * d : (az * d) / 2; q.setXYZ(i * 2, x, fn(x, z), z); q.setXYZ(i * 2 + 1, x, floor, z); } q.needsUpdate = true; } };
  return g;
}
/** A body of water between two curves lo(x) and hi(x), w long and d deep. */
function layer(s, w, d, name) {
  const { THREE } = s, g = s.group(), n = 140, o = { opacity: 0.42, plain: true }, faces = [1, -1].map((z) => { const m = sheet(s, THREE, n, [0, 0, z], name, o); g.add(m); return [m, z]; }), lid = s.surface(n, 1, w, d, name, { opacity: 0.5, cast: false, receive: false }); g.add(lid);
  g.traverse((m) => { m.renderOrder = 4; });
  g.set = (lo, hi) => { lid.set((x) => hi(x) - 0.004); for (const [m, z] of faces) { const q = m.geometry.attributes.position; for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * w; q.setXYZ(i * 2, x, hi(x), (z * d) / 2); q.setXYZ(i * 2 + 1, x, lo(x), (z * d) / 2); } q.needsUpdate = true; } };
  return g;
}
