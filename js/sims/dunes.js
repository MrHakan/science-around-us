// Sand and wind. A crescent dune that walks because it is eaten at the back and fed at the front, a bed of sand on which slanting
// grains build ripples, and an avalanche whose grains fall into step and hum.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';
import { person, tree, house } from '../sim/props.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
/** A mesh whose corners are moved every frame. */
const live = (s, count, faces, colour, look) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('normal', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setIndex(faces); const m = s.mesh(g, colour, { side: 'double', ...look }); m.frustumCulled = false; m.done = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.at = (i, x, y, z) => g.attributes.position.setXYZ(i, x, y, z); return m; };
const sheet = (n, k) => { const f = []; for (let j = 0; j < k - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; f.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } return f; };

export default {
  id: 'dunes',
  label: 'A crescent-shaped sand dune in the desert that moves slowly past a tree and a hut, with a smaller dune beside it that is faster',
  shadow: 8,
  views: {
    home: { from: [0.9, 4.3, 10.4], at: [0.25, 0.45, 0.3] },
    walk: { from: [0.9, 4.3, 10.4], at: [0.25, 0.45, 0.3] },
    slope: { from: [0.2, 1.9, 5.6], at: [-1.6, 0.4, -0.5] },
    ripple: { from: [0.8, 4.9, 8.8], at: [0, 0.85, 0] },
    bed: { from: [1.0, 2.1, 5.0], at: [0, 0.75, 0.4] },
    song: { from: [0.6, 2.8, 9.6], at: [0.15, 1.9, 0] },
    grains: { from: [2.3, 2.3, 6.2], at: [2.15, 2.0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'walk', options: [{ value: 'walk', label: 'A dune on the move' }, { value: 'ripple', label: 'Ripples in the sand' }, { value: 'song', label: 'The humming slope' }] },
    tall: { label: 'Height of the large dune', min: 3, max: 15, step: 1, value: 10, unit: 'm', digits: 0, when: (p) => p.mode === 'walk' },
    flux: { label: 'Sand that the wind carries', min: 0, max: 400, step: 5, value: 85, unit: 'm² a year', digits: 0, when: (p) => p.mode === 'walk' },
    saw: { label: 'Saw the dune open', value: false, when: (p) => p.mode === 'walk' },
    wind: { label: 'Wind', min: 5, max: 14, step: 0.5, value: 9, unit: 'm/s', digits: 1, when: (p) => p.mode === 'ripple' },
    angle: { label: 'Grains come in at an angle of', min: 10, max: 80, step: 2, value: 12, unit: '°', digits: 0, when: (p) => p.mode === 'ripple' },
    grain: { label: 'Size of the grains', min: 0.12, max: 0.4, step: 0.01, value: 0.18, unit: 'mm', digits: 2, when: (p) => p.mode === 'song' },
    mix: { label: 'How mixed the sizes are', min: 0, max: 100, step: 5, value: 15, unit: '%', digits: 0, when: (p) => p.mode === 'song' },
    damp: { label: 'The sand is damp', value: false, when: (p) => p.mode === 'song' },
  },
  actions: { again: { label: 'Start again', primary: true }, smooth: 'Smooth the sand', blow: 'Let it blow for ten minutes', slide: 'Set off an avalanche', hear: 'Hear it' },
  readouts: {
    a: { walk: 'The large dune moves', ripple: 'From crest to crest', song: 'Grains in step' },
    b: { walk: 'The small dune, 3 m high, moves', ripple: 'Height of the ripples', song: 'The sand gives off' },
    c: { walk: 'Time gone by', ripple: 'The wind has blown for', song: 'Beats a second of a mean grain' },
    d: { walk: 'The large dune has come', ripple: 'Hits on the windward sides', song: 'The avalanche' },
  },
  notes: {
    back: { title: 'The windward side', text: 'A gentle slope. Here the wind picks sand up and drives it on in small hops.' },
    face: { title: 'The slip face', text: 'In the shelter behind the crest. Sand piles up until the slope is about 34 degrees steep, then it slides.' },
    small: { title: 'The small dune', text: 'Only 3 metres high. The same wind has much less sand to shift here.' },
    crest: { title: 'A crest', text: 'Its windward side is hit most. From there, small grains are knocked forward and collect at the crest.' },
    rain: { title: 'Grains in flight', text: 'They hop in long, flat arcs and strike the sand at a low angle.' },
    lens: { title: 'Under the magnifier', text: 'The upper layers slide. Each grain has to climb over the ones below, again and again.' },
    top: { title: 'The surface', text: 'If all grains rise together, the surface rises too. It pushes the air like the cone of a loudspeaker.' },
  },
  anchors: ['hut', 'layers', 'horn', 'trough', 'person', 'marked'],
  chart: { height: 146, label: 'Speed of dunes of different height, a cut through the ripples, or how many grains are in step over time' },

  build(s) {
    const { p } = s, scenes = { walk: walking(s), ripple: rippling(s), song: humming(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        again() { scenes[p.mode].start(); }, smooth() { go('ripple'); scenes.ripple.start(); }, blow() { go('ripple'); scenes.ripple.blow(); }, slide() { go('song'); scenes.song.slide(); }, hear() { go('song'); scenes.song.hear(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
      dispose() { scenes.song.close(); },
    };
  },
};

// ---------- the dune that walks: 1 unit = 20 m ----------

const M = 20, H0 = 1.8, STEEP = Math.tan(34 * RAD);
/** Metres a year. The wind carries `flux` m² of sand a year (m³ through each metre of width); a dune of height H moves by flux / (H + 1.8 m), as measured in Peru. */
export const pace = (H, flux = 85) => flux / (H + H0);
/** Length and width of a barchan of height H, straight lines through measurements in Peru, and how far the horns reach ahead. */
export const barchan = (H) => ({ long: 10.8 + 5.5 * H, wide: 8.8 + 8.6 * H, horns: 9.1 * H });
/** One slice of the dune at v = −1 … 1 across the wind, all in metres; x = 0 is the foot of the slip face in the middle. */
function slice(H, v) { const { long, horns } = barchan(H), h = H * (1 - v * v), foot = (horns * 0.8) * v * v, brink = foot - h / STEEP, back = -(long * (1 - 0.55 * v * v)) + foot * 0.9; return { h, foot, brink, back: Math.min(back, brink - 0.5) }; }
const rise = (q, x) => (x <= q.back || x >= q.foot ? 0 : x <= q.brink ? q.h * Math.sin(((x - q.back) / (q.brink - q.back)) * Math.PI / 2) ** 2 : (q.foot - x) * STEEP);

function walking(s) {
  const { p, THREE } = s, { root, take, on } = own(s), X0 = -3.3, END = 6.2, ZB = -0.75, ZS = 2.95, SMALL = 3, NU = 34, NV = 41; root.add(s.ground(-0.02, { name: s.c.dark ? '#4d4439' : '#a8977f', r: 9 }));
  const dune = () => { const m = take(live(s, NU * NV, sheet(NU, NV), '#e9c987', { rough: 0.95 })), lee = live(s, 2 * NV, sheet(2, NV), '#b98d4b', { rough: 1 }); m.add(lee); m.build = (H, half) => { for (let j = 0; j < NV; j++) { const v = half ? -1 + j / (NV - 1) : -1 + (2 * j) / (NV - 1), q = slice(H, v), W = barchan(H).wide; for (let i = 0; i < NU; i++) { const x = i <= 24 ? lerp(q.back, q.brink, i / 24) : lerp(q.brink, q.foot, (i - 24) / 9); m.at(j * NU + i, x / M, rise(q, x) / M, (v * W) / 2 / M); } lee.at(j * 2, q.brink / M + 0.004, rise(q, q.brink) / M + 0.004, (v * W) / 2 / M); lee.at(j * 2 + 1, q.foot / M + 0.012, 0.004, (v * W) / 2 / M); } m.done(); lee.done(); }; return m; }, big = dune(), small = dune(); small.build(SMALL); small.position.z = ZS;
  // The cut face: the profile of the middle slice, and the old slip faces inside, which stay where they are while the dune passes over them.
  const cut = take(live(s, NU * 2, sheet(NU, 2), '#cfae74', { rough: 1 })), layers = take(s.many(new THREE.BoxGeometry(1, 0.012, 0.012), 90, '#8a6a3c', { cast: false, plain: true })), reds = take(s.many('ball', 14, 'hot', { r: 0.05, cast: false })), tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -34 * RAD), flat = new THREE.Quaternion();
  const hops = take(s.many('ball', 150, s.c.dark ? '#ffe2ad' : '#a9792f', { r: 0.024, cast: false })), slides = take(s.many('ball', 60, s.c.dark ? '#ffd591' : '#8f6424', { r: 0.024, cast: false })), hut = take(house(s, { h: 0.2 }), 3.5, 0, -0.9); hut.scale.setScalar(0.35); hut.rotation.y = -0.4; take(tree(s, { h: 0.42 }), 2.2, 0, 0.75); const who = take(person(s, { h: 0.09 }), -0.2, 0, 2.1); who.rotation.y = 0.4; for (let k = 0; k <= 4; k++) { const x = X0 + (k * 40) / M; take(s.cyl(0.018, 0.3, k ? 'white' : 'red', { at: [x, 0.15, 1.85] })); s.label(k ? `${k * 40} m` : 'start', on(() => p.mode === 'walk' && [x, 0.3, 1.85]), { side: 'top' }); }
  const blow = s.arrow('cold', { r: 0.04 }); root.add(blow); blow.set([-4.9, 1.45, -0.6], [-3.4, 1.45, -0.6]); s.label('wind', on(() => [-4.15, 1.57, -0.6]), { side: 'top' });
  const rand = rng(8), hop = Array.from({ length: 150 }, () => ({ u: rand(), v: rand.range(-0.85, 0.85), sp: rand.range(0.16, 0.3), ph: rand() })), fall = Array.from({ length: 60 }, () => ({ u: rand(), v: rand.range(-0.8, 0.8), sp: rand.range(0.5, 0.9) })); let red = [], years = 0, far = 0, farS = 0, key = '', left = 0, clock = 0, over = false;
  const room = () => (END - X0) * M, setRed = () => { const q = slice(p.tall, 0); red = Array.from({ length: 14 }, (_, i) => { const y = q.h * (0.08 + 0.8 * ((i * 0.618) % 1)); return { y, x: lerp(q.back + (q.brink - q.back) * (2 / Math.PI) * Math.asin(Math.sqrt(y / q.h)), q.foot - y / STEEP, 0.1 + 0.8 * ((i * 0.381966 + 0.2) % 1)), go: 0 }; }); };
  const step = (dy) => { if (over) return; const d = pace(p.tall, p.flux) * dy; far += d; farS += pace(SMALL, p.flux) * dy; years += dy; if (far >= room()) { over = true; far = room(); }
    const q = slice(p.tall, 0); for (const g of red) { const x = g.x - far; if (rise(q, x) < g.y && x < q.brink) { const y = q.h * (0.06 + 0.88 * ((g.y * 7.31 + g.x * 0.137) % 1 + 1) % 1); g.from = [g.x, g.y]; g.y = clamp(Math.abs(y), 0.06 * q.h, 0.94 * q.h); g.x = far + q.foot - g.y / STEEP; g.go = 1; g.trips = (g.trips || 0) + 1; } } };
  const at = (v, u) => { const q = slice(p.tall, v), x = lerp(q.back, q.brink, u); return [X0 + (far + x) / M, rise(q, x) / M, ZB + (v * barchan(p.tall).wide) / 2 / M]; };
  s.anchor('back', on(() => at(p.saw ? -0.12 : 0.15, 0.5))); s.anchor('face', on(() => { const q = slice(p.tall, 0); return [X0 + (far + q.brink * 0.5) / M, q.h / 2 / M, ZB]; })); s.anchor('small', on(() => farS < room() + 20 && [X0 + (farS - 8) / M, 0.12, ZS])); s.anchor('hut', on(() => [3.5, 0.2, -0.9])); s.anchor('horn', on(() => { const q = slice(p.tall, 0.86); return !p.saw && [X0 + (far + q.foot) / M, 0.05, ZB + (0.86 * barchan(p.tall).wide) / 2 / M]; })); s.anchor('layers', on(() => { const q = slice(p.tall, 0); return p.saw && [X0 + (far + lerp(q.back, q.brink, 0.75)) / M, (q.h * 0.4) / M, ZB]; })); s.anchor('marked', on(() => { if (!p.saw) return false; const q = slice(p.tall, 0), g = red.find((v) => v.go <= 0 && v.x - far > lerp(q.back, q.brink, 0.6)); return g && [X0 + g.x / M, g.y / M, ZB]; }));
  s.label('large dune', on(() => { const q = slice(p.tall, 0); return [X0 + (far + q.brink) / M, q.h / M, ZB]; }), { side: 'top' }); s.label('3 m high', on(() => farS < room() + 5 && [X0 + (farS - 6) / M, 0.16, ZS]), { side: 'top', plain: true });
  return {
    root, start() { years = far = farS = left = 0; over = false; key = ''; setRed(); },
    update(dt, t) {
      const k = `${p.tall}|${p.saw}`; if (k !== key) { if (!key.startsWith(`${p.tall}|`)) setRed(), red.forEach((g) => { g.x += far; }); key = k; big.build(p.tall, p.saw); const q = slice(p.tall, 0); for (let i = 0; i < NU; i++) { const x = i <= 24 ? lerp(q.back, q.brink, i / 24) : lerp(q.brink, q.foot, (i - 24) / 9); cut.at(i, x / M, rise(q, x) / M, 0); cut.at(NU + i, x / M, 0, 0); } cut.done(); }
      for (left = Math.min(left + dt * 0.6, 1); left >= 0.02; left -= 0.02) step(0.02); // 0.6 years a second, in steps of a week
      big.position.set(X0 + far / M, 0, ZB); cut.position.copy(big.position); cut.visible = layers.mesh.visible = reds.mesh.visible = Boolean(p.saw); small.position.x = X0 + farS / M; small.visible = farS < room() + 25;
      if (p.saw) { const q = slice(p.tall, 0), gap = 4; let n = 0; for (let x0 = Math.ceil((far + q.back - 2) / gap) * gap; x0 < far + q.foot && n < 90; x0 += gap) { let y = 0; for (let y1 = 0.1; y1 < q.h; y1 += 0.1) { if (rise(q, x0 - y1 / STEEP - far) < y1) break; y = y1; } if (y < 0.4) continue; const len = y / Math.sin(34 * RAD); layers.turn(n, X0 + (x0 - y / STEEP / 2) / M, y / 2 / M, ZB + 0.012, [len / M, 1, 1], tilt); n += 1; } layers.show(n).done();
        red.forEach((g, i) => { if (g.go > 0) { g.go = Math.max(0, g.go - dt * 1.1); const u = 1 - g.go, q2 = slice(p.tall, 0), xb = far + q2.brink, mid = u < 0.6; const x = mid ? lerp(g.from[0], xb, u / 0.6) : lerp(xb, g.x, (u - 0.6) / 0.4), y = mid ? rise(q2, x - far) + 1.2 * Math.abs(Math.sin(u * 16)) : lerp(q2.h, g.y, (u - 0.6) / 0.4); reds.turn(i, X0 + x / M, y / M + 0.02, ZB + 0.03, 1, flat); } else reds.turn(i, X0 + g.x / M, g.y / M, ZB + 0.03, 1, flat); }); reds.done(); }
      const run = p.flux > 0 && !over; hop.forEach((g, i) => { if (run) { g.u += g.sp * dt * (0.35 + 0.65 * Math.min(1, p.flux / 120)); g.ph += dt * 2.4; if (g.u > 1) { g.u = 0; g.v = rand.range(p.saw ? -0.85 : -0.85, p.saw ? -0.03 : 0.85); } } if (p.saw && g.v > 0) g.v = -g.v; const [x, y, z] = at(g.v, g.u); if (run && i < 30 + p.flux * 0.8) hops.at(i, x, y + 0.02 + 0.1 * Math.abs(Math.sin(g.ph * Math.PI)), z); else hops.hide(i); }); hops.done();
      const gust = Math.max(0, Math.sin(t * 1.5)); fall.forEach((g, i) => { if (run) { g.u += g.sp * dt * gust; if (g.u > 1) { g.u = 0; g.v = rand.range(-0.8, p.saw ? -0.03 : 0.8); } } if (p.saw && g.v > 0) g.v = -g.v; const q = slice(p.tall, g.v), x = lerp(q.brink, q.foot, g.u); if (run && gust > 0.05) slides.at(i, X0 + (far + x) / M, rise(q, x) / M + 0.012, ZB + (g.v * barchan(p.tall).wide) / 2 / M); else slides.hide(i); }); slides.done();
      if ((clock -= dt) < 0) { clock = 0.12; const v = pace(p.tall, p.flux), b = pace(SMALL, p.flux), say = (q) => (p.flux ? `${fmt(q, q < 10 ? 1 : 0)} m a year` : 'does not move'); s.read('a', say(v)); s.read('b', p.tall === SMALL ? `the same: ${say(b)}` : say(b)); s.read('c', `${fmt(years, years < 10 ? 1 : 0)} years`); s.read('d', `${fmt(far)} m${over ? ', the end of this strip' : ''}`); }
    },
    chart(ctx, w, h, c) {
      const X = 66, top = Math.max(60, Math.ceil(pace(2, p.flux) / 20) * 20), hs = Array.from({ length: 57 }, (_, i) => 1.5 + i * 0.25), m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 3, xmin: 0, xmax: 16, ymin: 0, ymax: top, series: [{ data: hs.map((v) => [v, pace(v, p.flux)]), color: c.accent, width: 2.8 }] }); ctx.strokeStyle = c.muted; ctx.lineWidth = 7; ctx.globalAlpha = 0.45; for (const [x, lo, hi] of [[3, 15, 60], [15, 4, 15]]) { ctx.beginPath(); ctx.moveTo(m.mx(x), m.my(lo)); ctx.lineTo(m.mx(x), m.my(Math.min(hi, top))); ctx.stroke(); } ctx.globalAlpha = 1; for (const [x, col] of [[SMALL, c.good], [p.tall, c.hot]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m.mx(x), m.my(pace(x, p.flux)), 5.5, 0, TAU); ctx.fill(); } for (const v of [0, top / 2, top]) label(ctx, `${fmt(v)} m`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 3, 5, 10]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '15 m high' : 'height 15 m', m.mx(15) + 14, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'metres a year' : 'metres a year; grey: range measured in deserts', w - 24, 26, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- ripples: 1 unit = 10 cm, heights drawn three times too large ----------

const NX = 128, NZ = 20, DX = 0.625, DZ = 1.5, CALM = 6.6, TICK = 0.02, MINUTE = 15;
/** How far knocked-out grains hop on average, in cm, and how many come down, both against a wind of 9 m/s. Below 6.6 m/s nothing moves. */
export const splash = (wind) => { const r = wind / CALM; return r <= 1 ? { hop: 0.6, rate: 0 } : { hop: 0.55 + 0.9 * (r - 1), rate: (r * r - 1) / 0.86 }; };
/** A bed of 80 × 30 cm whose ends are joined. A third of the splash follows the slope that faces the grains, the rest falls evenly; loose sand also rolls downhill. */
export function sandbed(seed = 3) {
  const r = rng(seed), n = NX * NZ, h = new Float32Array(n), hit = new Float32Array(n), F = new Float32Array(n), G = new Float32Array(n), W = new Float32Array(n), roll = (v) => 0.6 * v * (1 + Math.min(7, (v / 0.085) ** 2)), b = { h, hit, minutes: 0 }; for (let i = 0; i < n; i++) h[i] = 0.02 * (r() - 0.5);
  b.step = (wind, angle) => {
    const { hop, rate } = splash(wind); b.minutes += TICK / MINUTE; if (!rate) return; const tb = Math.tan(angle * RAD), keep = Math.exp(-DX / hop), go = TICK * Math.min(rate, 3) / 2;
    for (let sub = 0; sub < 2; sub++) {
      for (let j = 0; j < NZ; j++) { const o = j * NX; let ray = -1e9, f = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < NX; i++) { const y = h[o + i]; ray -= tb * DX; if (y >= ray) { hit[o + i] = Math.max(0, 1 + (y - h[o + (i + NX - 1) % NX]) / DX / tb); ray = y; } else hit[o + i] = 0; } for (let k = 0; k < 2; k++) for (let i = 0; i < NX; i++) { f = f * keep + (0.65 + 0.35 * hit[o + i]) * DX; F[o + i] = f; } }
      for (let j = 0; j < NZ; j++) { const o = j * NX, d = ((j + 1) % NZ) * NX; for (let i = 0; i < NX; i++) { G[o + i] = roll((h[o + i] - h[o + (i + 1) % NX]) / DX); W[o + i] = 2.2 * roll((h[o + i] - h[d + i]) / DZ); } }
      for (let j = 0; j < NZ; j++) { const o = j * NX, u = ((j + NZ - 1) % NZ) * NX; for (let i = 0; i < NX; i++) { const im = (i + NX - 1) % NX; h[o + i] -= go * ((F[o + i] - F[o + im] + G[o + i] - G[o + im]) / DX + (W[o + i] - W[u + i]) / DZ); } }
    }
  };
  /** Distance between crests and height in cm, and how many more hits a rising place gets than a falling one. */
  b.measure = () => { let sum = 0, top = 0, up = 0, nu = 0, down = 0, nd = 0; for (let j = 0; j < NZ; j++) { const o = j * NX; let m = 0, v = 0; for (let i = 0; i < NX; i++) m += h[o + i] / NX; for (let i = 0; i < NX; i++) { v += (h[o + i] - m) ** 2 / NX; if (h[o + i] > h[o + (i + NX - 1) % NX]) { up += hit[o + i]; nu += 1; } else { down += hit[o + i]; nd += 1; } } top += Math.sqrt(v) / NZ; for (let k = 1; k < 24; k++) { let a = 0, q = 0; for (let i = 0; i < NX; i++) { a += h[o + i] * Math.cos((TAU * k * i) / NX); q += h[o + i] * Math.sin((TAU * k * i) / NX); } const P = a * a + q * q; sum += P * k; b.power = (b.power || 0) + P; } } const long = (NX * DX * b.power) / Math.max(1e-9, sum); b.power = 0; return { long, high: 2 * Math.SQRT2 * top, bias: (up / Math.max(1, nu)) / Math.max(0.05, down / Math.max(1, nd)) }; };
  return b;
}

function rippling(s) {
  const { p } = s, { root, take, on } = own(s), Y = 0.72, UP = 3, W = 8, D = 3; root.add(s.ground(0)); take(s.box(W + 0.5, 0.5, D + 0.5, 'wood', { at: [0, 0.27, 0], r: 0.03 })); for (const z of [-1, 1]) take(s.box(W + 0.5, 0.34, 0.1, 'darkwood', { at: [0, z < 0 ? 0.68 : 0.5, z * (D / 2 + 0.2)] }));
  const top = take(live(s, NX * NZ, sheet(NX, NZ), 'sand', { rough: 0.95 })), front = take(live(s, NX * 2, sheet(NX, 2), '#c9a769', { rough: 1 })), many = 46, sand = take(s.many('ball', many, s.c.dark ? '#ffe2ad' : '#7d5417', { r: 0.045, cast: false })), bits = take(s.many('ball', many * 3, s.c.dark ? '#ffd591' : '#a9792f', { r: 0.026, cast: false })), blow = s.arrow('cold', { r: 0.05 }); root.add(blow); s.label('wind', on(() => [-3.3, 2.45, -1.2]), { side: 'top' });
  const X = (i) => -W / 2 + ((i + 0.5) * W) / NX, Z = (j) => -D / 2 + (j * D) / (NZ - 1), rand = rng(5), fly = Array.from({ length: many }, () => ({ x: rand.range(-W / 2, W / 2), z: rand.range(-D / 2, D / 2), u: rand(), sp: rand.range(0.5, 0.8), out: [] })); let bed = sandbed(), left = 0, fast = 0, clock = 0, info = bed.measure(), best = [0, 0], line = [];
  const height = (x, z) => { const i = clamp(Math.round(((x + W / 2) / W) * NX - 0.5), 0, NX - 1), j = clamp(Math.round(((z + D / 2) / D) * (NZ - 1)), 0, NZ - 1); return Y + (bed.h[j * NX + i] / 10) * UP; }, find = () => { const o = (NZ - 4) * NX; let hi = 40, lo = 40; for (let i = 45; i < 95; i++) if (bed.h[o + i] > bed.h[o + hi] || hi < 45) hi = i; for (let i = hi; i < Math.min(NX, hi + 24); i++) if (bed.h[o + i] < bed.h[o + lo] || lo < 45) lo = i; best = [hi, lo]; };
  s.anchor('crest', on(() => [X(best[0]), height(X(best[0]), Z(NZ - 4)), Z(NZ - 4)])); s.anchor('trough', on(() => [X(best[1]), height(X(best[1]), Z(NZ - 4)), Z(NZ - 4)])); s.anchor('rain', on(() => [-1.6, 1.75, 0.2]));
  return {
    root, start() { bed = sandbed(); left = fast = 0; }, blow() { fast = 10 * MINUTE; },
    update(dt) {
      // One second is a quarter of a minute of wind; "ten minutes" are run in a few seconds.
      let quick = 0; for (left = Math.min(left + dt * MINUTE * 0.25, 1.2); left >= TICK; left -= TICK) bed.step(p.wind, p.angle); while (fast > 0 && quick++ < 45) { bed.step(p.wind, p.angle); fast -= TICK; }
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) top.at(j * NX + i, X(i), Y + (bed.h[j * NX + i] / 10) * UP, Z(j)); top.done(); for (let i = 0; i < NX; i++) { front.at(i, X(i), Y + (bed.h[(NZ - 1) * NX + i] / 10) * UP, D / 2); front.at(NX + i, X(i), 0.5, D / 2); } front.done();
      const r = splash(p.wind), move = r.rate > 0, tb = Math.tan(p.angle * RAD), long = clamp(3.4 * (0.6 + 0.4 * Math.min(2, r.rate)) * Math.min(1, 0.6 / tb) ** 0.5, 0.5, 5); blow.set([-3.9, 2.35, -1.2], [-3.9 + 0.12 * p.wind, 2.35, -1.2]); let n = 0;
      fly.forEach((g, i) => {
        if (move) g.u += dt * g.sp; if (g.u >= 1 && move) { const y = height(g.x, g.z); g.out.push(...[0, 1, 2].map(() => ({ x: g.x, y, z: g.z, t: 0, far: (r.hop / 10) * rand.range(0.5, 1.9), dz: rand.range(-0.06, 0.06) }))); if (g.out.length > 3) g.out.splice(0, g.out.length - 3); g.u = 0; g.x = rand.range(-W / 2 + 0.1, W / 2 - 0.1); g.z = rand.range(-D / 2 + 0.1, D / 2 - 0.1); }
        const q = 1 - g.u, x = g.x - long * q, y = height(g.x, g.z) + tb * long * q * (1 - 0.72 * q); if (!move || x < -W / 2 - 0.6 || y > 2.6) sand.hide(i); else sand.at(i, x, y + 0.03, g.z);
        for (const o of g.out) { o.t = Math.min(1, o.t + dt * 2.2); const x2 = Math.min(W / 2, o.x + o.far * o.t); if (o.t < 1 && move) bits.at(n++, x2, height(x2, o.z) + 0.7 * o.far * 4 * o.t * (1 - o.t) * 0.6 + 0.02, o.z + o.dz * o.t); }
      }); sand.done(); bits.show(n).done();
      if ((clock -= dt) < 0) { clock = 0.2; info = bed.measure(); find(); const o = (NZ - 4) * NX; line = Array.from({ length: NX }, (_, i) => [(i + 0.5) * DX, bed.h[o + i] * 10]); const flat = info.high < 0.04; s.read('a', flat ? 'no ripples yet' : `${fmt(info.long)} cm`); s.read('b', flat ? 'flat' : info.high < 0.1 ? 'less than 1 mm' : `${fmt(info.high * 10)} mm`); s.read('c', !move ? 'too weak to move sand' : bed.minutes < 1 ? `${fmt(bed.minutes * 60)} seconds` : `${fmt(bed.minutes, bed.minutes < 10 ? 1 : 0)} minutes`); s.read('d', flat || !move ? 'the same everywhere' : `${fmt(info.bias, 1)} times those behind`); }
    },
    chart(ctx, w, h, c) {
      const X1 = 58, m = plot(ctx, { x: X1, y: 14, w: w - X1 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 80, ymin: -10, ymax: 10, series: [{ data: line, color: c.accent, width: 2.6 }] }); for (const v of [-10, 0, 10]) label(ctx, `${v ? fmt(v).replace('-', '−') : 0} mm`, X1 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 20, 40, 60]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '80 cm', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'cut through the sand' : 'a cut through the sand, height much exaggerated', w - 24, 26, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the humming slope ----------

const CREW = 60, BEAT = 40, HOLD = 0.36;
/** Beats a second of a grain of d millimetres in an avalanche: 0.4 √(g/d), measured on dunes and in the laboratory. */
export const beat = (d) => 0.4 * Math.sqrt(9.81 / (d / 1000));
/** Sixty grains that each climb over the ones below at a rate set by their size, and that push each other towards the common beat. Time runs in beats of the mean grain. */
export function choir(d, mix, seed = 21) {
  const r = rng(seed), f0 = beat(d), size = Array.from({ length: CREW }, () => Math.exp((mix / 100) * clamp(r.gauss(), -2.2, 2.2))), own2 = size.map((q) => beat(d * q) / f0), th = Array.from({ length: CREW }, () => r() * TAU), b = { th, f0, size, beats: 0, order: 0, smooth: 0 };
  b.step = () => { let x = 0, y = 0; for (const v of th) { x += Math.cos(v); y += Math.sin(v); } x /= CREW; y /= CREW; const R = Math.hypot(x, y), psi = Math.atan2(y, x), dt = TAU / BEAT; for (let i = 0; i < CREW; i++) th[i] += dt * (own2[i] + HOLD * R * Math.sin(psi - th[i])); b.order = R; b.smooth += (R - b.smooth) / (3 * BEAT); b.beats += 1 / BEAT; };
  return b;
}

function humming(s) {
  const { p, THREE } = s, { root, take, on } = own(s), A = 34 * RAD, cs = Math.cos(A), sn = Math.sin(A), LAST = 26; root.add(s.ground(0));
  // Left: the slip face of a tall dune, 34° steep, with somebody sliding down it. Right: the magnifier.
  const LX = -4.6, TX = -3.6, TY = 3.35, FX = TX + TY / Math.tan(A) * 1, hill = take(s.extrude([[LX - 0.6, 0], [LX - 0.6, 2.75], [TX, TY], [FX, 0]], 2.6, 'sand', { bevel: 0.02, at: [0, 0, -1.9], tex: 'sand', rough: 0.95 })); void hill; const at = (u, z = 0, up = 0) => [lerp(TX, FX, u) + up * sn, lerp(TY, 0, u) + up * cs, z]; const who = take(person(s, { h: 0.62, shirt: 'blue' })), flow = take(s.many('ball', 260, s.c.dark ? '#ffd591' : '#b98a45', { r: 0.045, cast: false })), rand = rng(9), bits = Array.from({ length: 260 }, () => [rand(), rand.range(-1.7, 0.5), rand.range(0.7, 1.2)]);
  who.pose({ lLeg: [-1.0, 0, 0.16], rLeg: [-1.0, 0, -0.16], lShin: [0.12, 0, 0], rShin: [0.12, 0, 0], lArm: [0.5, 0, 0.25], rArm: [0.5, 0, -0.25], lFore: [-0.2, 0, 0], rFore: [-0.2, 0, 0] });
  const CX = 2.75, CY = 2.05, R = 1.6, S = 0.36, back = take(s.disc(R, s.c.dark ? '#2f2a22' : '#f3ead6', { at: [CX, CY, -0.35], plain: true })); back.rotation.set(0, 0, 0); take(s.ring(R, 0.07, 'steel', { at: [CX, CY, 0.12] })); const handle = take(s.cyl(0.1, 1.1, 'darkwood', { at: [CX + (R + 0.55) * 0.8, CY - (R + 0.55) * 0.75, 0.1] })); handle.rotation.z = 0.82; const ROWS = 9, COLS = 12, still = 4, balls = take(s.many('ball', ROWS * COLS, 'white', { r: S * 0.5 })), skinC = s.tone('#c99a4f'), deep = s.tone(s.c.dark ? '#7d6a4a' : '#a89268'), hot = s.tone('hot');
  const beam = [-1, 1].map((q) => { const m = s.rope(2, 'muted', { r: 0.012 }); root.add(m.bodies.mesh, m.joints.mesh); const e = at(0.46, 0.5, 0.1); m.set([e, [CX - R * 0.62, CY + q * R * 0.8, 0.12]]); return m; }); void beam; const waves = Array.from({ length: 6 }, () => { const m = take(s.ring(1, 0.012, 'accent', { arc: Math.PI * 0.8, plain: true, cast: false, opacity: 0.6 })); m.material = m.material.clone(); return m; });
  let crew = null, key = '', left = 0, time = 0, drift = 0, hist = [], clock = 0, sound = null, wave = 0; const load = () => { crew = choir(p.grain, p.mix); left = 0; hist = []; time = 0; }, going = () => !p.damp && time < LAST;
  s.keepClear(on(() => [CX - R, CY + R, 0.2]), on(() => [CX + R, CY - R, 0.2])); s.anchor('lens', on(() => [CX - R * 0.72, CY - R * 0.68, 0.12])); s.anchor('top', on(() => [CX - 0.1, CY + 0.55, 0.2])); s.anchor('person', on(() => at(clamp(0.12 + time * 0.045, 0.12, 0.8), 0, 0.5))); s.label('magnified', on(() => [CX, CY + R + 0.05, 0]), { side: 'top' });
  return {
    root, start() { load(); }, slide() { if (p.damp) s.set('damp', false); load(); },
    update(dt, t) {
      const k = `${p.grain}|${p.mix}|${p.damp}`; if (k !== key || !crew) { key = k; load(); } const run = going(); time += dt; if (time > LAST + 6 && !p.damp) load();
      if (run) { for (left = Math.min(left + dt * BEAT * 0.9, 60); left >= 1; left -= 1) { crew.step(); if (Math.round(crew.beats * BEAT) % BEAT === 0) hist.push([crew.beats, 100 * crew.smooth]); } drift += dt * 0.9; }
      const u = clamp(0.12 + time * 0.045, 0.12, 0.8), [x, y, z] = at(p.damp ? 0.12 : u, 0, 0.02); who.position.set(x, y - 0.26, z); who.rotation.y = Math.PI / 2;
      bits.forEach((g, i) => { if (run) g[0] = (g[0] + dt * 0.12 * g[2]) % 1; const reach = clamp(0.2 + time * 0.12, 0.2, 1); if (p.damp || g[0] > reach) flow.hide(i); else { const q = at(g[0], g[1], 0.02); flow.at(i, q[0], q[1], q[2]); } }); flow.done();
      const lift = (i) => 0.06 * (1 - Math.cos(crew.th[i % CREW])); let up = 0; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const n = j * COLS + i, move = j - still, go = Math.max(0, move + 1); const along = (((i + (j % 2) * 0.5 + (go > 0 ? go * drift * 0.45 : 0)) % COLS) + COLS) % COLS - COLS / 2, mine = go > 0 && !p.damp ? lift(i * 5 + j) : 0; const a = along * S, b = (j - 4.3) * S * 0.87 + go * mine * 0.55; if (j === ROWS - 1) up += mine; const px = CX + a * cs + b * sn, py = CY - a * sn + b * cs; if (Math.hypot(px - CX, py - CY) > R - S * 0.42) balls.hide(n); else balls.at(n, px, py, 0, Math.min(1.12, 0.98 * crew.size[(i * 5 + j) % CREW] ** 0.6)).tint(n, go > 0 && !p.damp ? (j === ROWS - 1 ? hot : skinC) : deep); } balls.done(); void up;
      const loud = run ? crew.smooth : 0; wave = (wave + dt * 0.5) % 1; waves.forEach((m, i) => { const q = (i / 6 + wave) % 1, o = loud > 0.3 ? loud * (1 - q) * 0.75 : 0; m.visible = o > 0.03; const e = at(0.45, -0.4, 0.1); m.position.set(e[0], e[1], e[2]); m.scale.setScalar(0.4 + 2.0 * q); m.rotation.set(0, 0, -A + Math.PI * 0.1); m.material.opacity = o; m.material.transparent = true; });
      if ((clock -= dt) < 0) { clock = 0.12; const q = 100 * crew.smooth; s.read('a', p.damp ? 'none are moving' : run ? `${fmt(q)} %` : 'at rest'); s.read('b', p.damp || !run ? 'no sound' : crew.beats < 4 ? 'only a hiss so far' : q > 70 ? `a hum of ${fmt(crew.f0)} hertz` : q > 35 ? 'a rough growl' : 'only a hiss'); s.read('c', `${fmt(crew.f0)}`); s.read('d', p.damp ? 'does not start, the grains stick' : run ? `has run for ${fmt(time)} s` : 'has come to rest'); }
    },
    hear() {
      if (p.damp) s.set('damp', false); const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound) return; sound ??= new Sound(); sound.resume?.(); const rate = 22050, len = 4, f0 = beat(p.grain), n = Math.round(len * f0 * BEAT), c = choir(p.grain, p.mix), line = new Float32Array(n + 2); for (let i = 0; i < n + 2; i++) { c.step(); let v = 0; for (const a of c.th) v += Math.sin(a) + 0.5 * Math.sin(2 * a) + 0.3 * Math.sin(3 * a); line[i] = v / CREW; } const buf = sound.createBuffer(1, rate * len, rate), d = buf.getChannelData(0); let hiss = 1; for (let i = 0; i < d.length; i++) { const x = (i / rate) * f0 * BEAT, k = Math.floor(x); hiss = (hiss * 16807) % 2147483647; d[i] = 0.42 * lerp(line[k], line[k + 1], x - k) + 0.025 * (hiss / 1073741824 - 1); d[i] *= Math.min(1, i / 2000, (d.length - i) / 4000); } const src = sound.createBufferSource(); src.buffer = buf; src.connect(sound.destination); src.start();
    },
    close() { sound?.close?.(); sound = null; },
    chart(ctx, w, h, c) {
      const X = 58, m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 24, ymin: 0, ymax: 100, series: [{ data: hist.length > 1 ? hist : [[0, 0], [0, 0]], color: c.accent, width: 3 }] }); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 5, 10, 15]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '24 beats' : 'beats since the start, up to 24', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'grains in step', w - 24, 26, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
