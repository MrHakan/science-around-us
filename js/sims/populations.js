// How populations grow, in three scenes: one bacterium that doubles for two days, drawn beside things of the same size;
// reindeer on an island that eat their pasture bare; and the people of the Earth on a stand, every row ten years older.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { bacterium, globe, house, person, planet, vessel } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- 1. doubling ----------

const FLASK = 2e12; // bacteria that one litre of good broth can feed
/** Number of bacteria after some hours, as a power of ten. tau: minutes per doubling · flask: food for one litre only. */
export function tens(hours, tau, flask) { const n = (hours * 60) / tau; if (!flask) return n * Math.log10(2); const k = Math.log10(FLASK), free = n * Math.log10(2); return free < k - 3 ? free : Math.log10(1 / (10 ** -Math.min(free, 60) + 10 ** -k)); }
// A cell is about 1 cubic micrometre; in a heap, two thirds of the room are cells.
const across = (lg) => ((6 / Math.PI) * 1.5e-18) ** (1 / 3) * 10 ** (lg / 3);

// ---------- 2. reindeer on St Matthew Island ----------

const COUNTS = [[1944, 29], [1957, 1350], [1963, 6000], [1966, 42]];
/** Year by year: births, what the herd eats, and what is left. slow: lichen needs decades to grow back. */
export function herd({ slow, hard }) {
  const out = []; let n = 29, L = 1, broken = false;
  for (let y = 1944; y <= 1972; y++) {
    out.push([y, n, L]);
    const need = slow ? 3.75e-5 : 3.4e-4, grow = slow ? 0.03 : 0, reach = hard && y === 1963 ? 0.17 : 0.62, eaten = Math.min(L * 0.95, n * need), fed = clamp((L * reach) / (n * need), 0, 1);
    if (slow) { L = clamp(L - eaten + grow * L * (1 - L), 0.02, 1); if (broken) n *= 0.99; else { const peak = n; n = n * (1 + 0.355 * (1 - 0.42 * (1 - L)) * ramp(fed, 0.4, 1)) * fed ** 2.6; broken = n < peak * 0.05; /* too few and too weak to have young */ } } else { L = clamp(1 - n * need, 0.05, 1); n += 0.345 * n * (1 - n / 2000); } // grass is back every summer: it feeds about 2,000
    n = Math.max(12, n);
  }
  return out;
}

// ---------- 3. people ----------

// United Nations, World Population Prospects 2024: men and women in five-year age groups, in millions, 1950, 1975, 2000, 2025.
const UN = {
  1950: [[175.2, 136.3, 131.7, 120.4, 111.1, 95.8, 80.8, 78.2, 70.9, 61.4, 50.6, 40.6, 32.9, 23.8, 16.0, 9.4, 4.3, 1.5, 0.3, 0, 0], [168.1, 130.6, 125.9, 116.5, 108.9, 97.5, 82.1, 80.4, 72.6, 63.3, 53.4, 44.2, 37.3, 28.4, 20.0, 12.6, 6.5, 2.6, 0.7, 0.1, 0]],
  1975: [[280.4, 257.6, 233.2, 204.0, 183.7, 150.4, 123.0, 117.2, 105.3, 94.9, 78.6, 61.2, 53.7, 41.1, 27.6, 15.4, 7.0, 2.5, 0.6, 0.1, 0], [268.1, 246.5, 223.1, 196.0, 178.2, 145.8, 119.2, 114.1, 103.4, 95.3, 83.7, 66.8, 62.2, 50.9, 37.4, 23.6, 12.3, 5.1, 1.4, 0.2, 0]],
  2000: [[323.6, 320.0, 322.9, 295.6, 264.7, 256.6, 241.2, 217.4, 188.6, 166.8, 132.0, 102.3, 89.5, 71.0, 52.6, 32.6, 15.9, 6.8, 1.8, 0.3, 0], [302.9, 300.4, 305.1, 281.6, 254.6, 248.9, 235.1, 212.9, 186.0, 166.6, 133.0, 105.2, 96.2, 80.7, 65.5, 47.0, 26.6, 14.6, 5.1, 1.1, 0.1]],
  2025: [[329.7, 348.1, 354.7, 340.1, 321.4, 310.0, 307.8, 306.6, 276.0, 243.3, 231.5, 210.0, 177.6, 139.1, 107.7, 69.6, 38.0, 19.0, 6.3, 1.2, 0.1], [313.8, 328.9, 333.0, 319.0, 302.7, 292.3, 291.6, 293.4, 267.9, 239.5, 232.1, 215.5, 188.2, 155.2, 128.4, 88.6, 53.8, 32.2, 13.6, 3.6, 0.5]],
};
const PAST = [[1950, 2.49], [1960, 3.01], [1970, 3.69], [1980, 4.45], [1990, 5.33], [2000, 6.17], [2010, 7.02], [2020, 7.89], [2025, 8.23]], VARIANT = { high: [[2025, 8.23], [2050, 10.4], [2100, 14.4]], medium: [[2025, 8.23], [2050, 9.66], [2075, 10.25], [2084, 10.29], [2100, 10.18]], low: [[2025, 8.23], [2050, 8.94], [2100, 6.99]] };
const MOTHERS = [0.09, 0.235, 0.27, 0.21, 0.125, 0.055, 0.015]; // which part of all births falls to women of 15–19, 20–24 … 45–49
/** Five years older: the share that survives, from a death rate that doubles every eight to nine years of age and falls slowly over time. */
const survive = (g, year, woman) => { const a = woman ? 3.33e-5 : 9.54e-5, b = woman ? 0.0894 : 0.0803, x = g * 5 + 2.5; return Math.exp(-Math.exp(-(woman ? 0.0058 : 0.0074) * (year - 2037)) * ((a / b) * (Math.exp(b * (x + 5)) - Math.exp(b * x)) + (g < 3 ? 0.004 : 0.0015))); };
/** World population from 2025 in steps of five years (cohort method). kids: children per woman from 2050 on. */
export function future(kids) {
  let [M, F] = UN[2025]; const out = [{ year: 2025, M, F, births: 132, deaths: 62 }];
  for (let y = 2025; y < 2100; y += 5) {
    const T = y + 2.5 < 2050 ? lerp(2.25, kids, (y + 2.5 - 2025) / 25) : kids, m = Array(21).fill(0), f = Array(21).fill(0); for (let g = 0; g < 21; g++) { m[Math.min(20, g + 1)] += M[g] * survive(g, y, false); f[Math.min(20, g + 1)] += F[g] * survive(g, y, true); }
    let born = 0; MOTHERS.forEach((q, i) => { born += (T * q * (F[3 + i] + f[3 + i])) / 2; }); const infants = 1 - 0.042 * Math.exp(-0.02 * (y - 2025)); m[0] = born * 0.514 * infants; f[0] = born * 0.486 * infants;
    const all = (X) => X.reduce((a, b) => a + b, 0), before = all(M) + all(F), after = all(m) + all(f); M = m; F = f; out.push({ year: y + 5, M, F, births: born / 5, deaths: (before + born - after) / 5 });
  }
  return out;
}

export default {
  id: 'populations',
  label: 'A heap of bacteria that keeps doubling, drawn next to an object of about the same size',
  shadow: 8,
  views: {
    home: { from: [0.6, 3.1, 10.4], at: [0, 1.85, 0] },
    double: { from: [0.6, 3.1, 10.4], at: [0, 1.85, 0] },
    island: { from: [0.7, 5.1, 9.4], at: [0, 0.5, 0.2] },
    herd: { from: [-0.4, 2.0, 4.6], at: [-0.9, 0.75, 0.2] },
    people: { from: [0.3, 4.2, 11.6], at: [0, 2.05, -0.6] },
    old: { from: [0.3, 5.2, 7.4], at: [0, 3.1, -1.6] },
  },
  params: {
    mode: { label: 'Show', value: 'double', options: [{ value: 'double', label: 'One bacterium' }, { value: 'island', label: 'Reindeer island' }, { value: 'people', label: 'All of us' }] },
    hours: { label: 'Hours', min: 0, max: 48, step: 0.05, value: 0, digits: 1, when: (p) => p.mode === 'double' },
    tau: { label: 'Doubles every', min: 15, max: 60, step: 1, value: 20, unit: 'min', when: (p) => p.mode === 'double' },
    flask: { label: 'Food for one litre only', value: false, when: (p) => p.mode === 'double' },
    year: { label: 'Year', min: 1944, max: 1970, step: 0.1, value: 1957, digits: 0, when: (p) => p.mode === 'island' },
    food: { label: 'Pasture', value: 'lichen', options: [{ value: 'lichen', label: 'Lichen, grows back in decades' }, { value: 'grass', label: 'Grass, back every summer' }], when: (p) => p.mode === 'island' },
    hard: { label: 'Hard winter of 1963', value: true, when: (p) => p.mode === 'island' },
    time: { label: 'Year', min: 1950, max: 2100, step: 1, value: 2025, digits: 0, when: (p) => p.mode === 'people' },
    kids: { label: 'Children per woman from 2050 on', min: 1, max: 3, step: 0.05, value: 2, digits: 2, when: (p) => p.mode === 'people' },
  },
  actions: { play: { label: 'Play', primary: true }, middle: 'UN middle path', start: 'Start again' },
  readouts: { a: 'Now', b: 'Counted', c: 'Result' },
  notes: {
    heap: { title: 'The heap', text: 'All the bacteria packed together. The picture zooms out as it grows, so the heap always looks about the same.' },
    lichen: { title: 'Lichen', text: 'Pale and slow. Reindeer scrape it out from under the snow in winter. Once eaten, it needs decades to come back.' },
    row: { title: 'One row, ten years', text: 'Children stand in front, people over ninety at the back. One figure stands for 50 million people.' },
  },
  anchors: ['twin', 'deer', 'bones', 'babies', 'elders', 'parents'],
  chart: { height: 150, label: 'Number of bacteria by hour, reindeer by year, or people on Earth by year' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { double: heap(s), island: island(s), people: people(s) }, KEY = { double: ['hours', 48, 0, 2.6], island: ['year', 1970, 1944, 2.2], people: ['time', 2100, 1950, 9] };
    let auto = false, mine = false, real = 0, first = true; const put = (v) => { mine = true; s.set(KEY[p.mode][0], v); mine = false; }, stop = () => { if (!mine) auto = false; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; auto = false; }, hours: stop, year: stop, time: stop, food() { scenes.island.renew(); }, hard() { scenes.island.renew(); }, kids() { scenes.people.renew(); } },
      act: { play() { const [k, max, min] = KEY[p.mode]; if (p[k] >= max) put(min); real = p[k]; auto = true; }, middle() { s.set('mode', 'people'); s.set('kids', 2.05); }, start() { auto = false; put(KEY[p.mode][2]); } },
      update(dt, t) { if (first) { first = false; auto = p.mode === 'double' && p.hours === 0; } if (auto) { const [, max, , v] = KEY[p.mode]; real = Math.min(max, real + dt * v * (p.mode === 'double' && real < 4 ? 0.3 : 1)); put(real); if (real >= max) auto = false; } scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const show = (root, m) => { root.add(m.mesh || m); return m; };

function heap(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(6), low = s.low, R = 1.35, Q = new T.Quaternion(), E = new T.Euler();
  // Up to 4,096 cells are drawn one by one; after that the heap becomes a ball with a coat of them.
  const rod = new T.CapsuleGeometry(0.5, 1.0, low ? 3 : 5, low ? 8 : 14), MAX = 700, cells = show(root, s.many(rod, MAX, 'teal', { rough: 0.4 })), SPOT = Array.from({ length: MAX }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / MAX, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r, rand() * TAU, rand() * TAU]; }), inner = Array.from({ length: MAX }, (_, i) => { const y = 1 - 2 * rand(), a = rand() * TAU, r = Math.sqrt(1 - y * y), d = Math.cbrt((i + 0.35) / 1); return [Math.cos(a) * r * d, y * d, Math.sin(a) * r * d]; });
  // Push the first cells apart so that they touch without overlapping.
  for (let k = 0; k < 60; k++) for (let i = 0; i < 256; i++) for (let j = 0; j < i; j++) { const a = inner[i], b = inner[j], dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01; if (d < 1.25) { const f = ((1.25 - d) / d) * 0.25; a[0] += dx * f; a[1] += dy * f; a[2] += dz * f; b[0] -= dx * f; b[1] -= dy * f; b[2] -= dz * f; } } inner[0] = [0, 0, 0];
  const tone = s.tone('teal'), col = new T.Color(); for (let i = 0; i < MAX; i++) cells.tint(i, col.copy(tone).offsetHSL(rand.range(-0.02, 0.02), 0, rand.range(-0.06, 0.06)));
  const ball = s.blob(R, 'teal', { bump: 0.035, seed: 4, seg: low ? 5 : 24, rough: 0.6 }); ball.position.set(0, R, 0); root.add(ball); const single = bacterium(s, { l: 2.4 }); single.position.set(0, R + 0.1, 0); root.add(single);
  // Things to compare with: [name, true height in metres, its model scaled to height 1 with its foot at y = 0].
  const cube = (n, name, opt) => s.group(s.box(1, 1, 1, name, { at: [0, 0.5, 0], ...opt })), things = [
    ['a grain of salt', 4e-4, cube(1, 'white', { rough: 0.3, opacity: 0.9, r: 0.04 }), 1], ['a sugar cube', 0.016, cube(1, 'white', { r: 0.06, rough: 0.8 }), 1], ['a football', 0.22, football(s), 1], ['a person', 1.75, person(s, { h: 1 }), 0.4], ['a house', 8, house(s, { w: 1.1, h: 0.62, d: 0.9 }), 1.3], ['the Eiffel Tower', 330, eiffel(s), 0.42], ['Mount Everest', 8849, mountain(s), 2.2], ['the Moon', 3.474e6, s.group(planet(s, 'moon', { r: 0.5 })), 1], ['the Earth', 1.2742e7, s.group(globe(s, { r: 0.5, real: true })), 1], ['Jupiter', 1.398e8, s.group(planet(s, 'jupiter', { r: 0.5 })), 1],
  ];
  things.forEach((q) => { if (q[1] > 1e6) q[2].children[0].position.y = 0.5; root.add(q[2]); }); const flask = vessel(s, { kind: 'flask', r: 0.75, h: 1.7, liquid: 'gold', level: 0.6 }); flask.position.set(-3.6, 0, 0.7); root.add(flask); let near = things[0], relN = 1, clock = 1, X = 0.35;
  const tag = s.label('', () => root.visible && near[2].visible && [near[2].position.x, Math.min(4.3, relN) + 0.1, 0], { side: 'top' }), size = s.label('', () => root.visible && [X, 2 * R + 0.15, 0], { side: 'top' });
  s.label('all the food there is', () => root.visible && p.flask && [-3.6, 1.95, 0.7], { side: 'top', plain: true });
  s.anchor('heap', () => root.visible && [X + 0.55, R + 0.55, 1.0]); s.anchor('twin', () => root.visible && [near[2].position.x, Math.min(3, relN * 0.6), 0.3]);
  return {
    root,
    update(dt, t) {
      const lg = tens(p.hours, p.tau, p.flask), n = 10 ** Math.min(lg, 9), D = across(lg), px = (2 * R) / D; // px: scene units per metre
      X = lerp(0.35, 1.55, ramp(lg, 6, 7.1)); ball.position.x = single.position.x = X; const few = n < 256, unit = few ? Math.min(0.62, (R * 0.92) / Math.cbrt(n + 1) / 0.72) : 0.2, k = few ? 1 : clamp((11 - lg) / 6, 0.45, 1), N = Math.round(n); single.visible = N <= 1; if (single.visible) { single.swim(t); single.rotation.set(0.1 * Math.sin(t * 0.7), 0.3 * Math.sin(t * 0.4), 0.06 * Math.sin(t)); } cells.mesh.visible = N > 1; ball.visible = !few;
      if (cells.mesh.visible) { for (let i = 0; i < MAX; i++) { const [x, y, z, a, b] = SPOT[i]; if (few) { const [u, v, w] = inner[i]; E.set(a, b, 0); Q.setFromEuler(E); if (i < N) cells.turn(i, X + u * unit, R + v * unit, w * unit, unit * 0.8, Q); else cells.hide(i); } else { E.set(a, b, a); Q.setFromEuler(E); cells.turn(i, X + x * (R - 0.02), R + y * (R - 0.02), z * (R - 0.02), unit * k * 0.9, Q); } } cells.done(); }
      // The object whose size fits best stands beside the heap.
      near = things[0]; let best = 1e9; for (const q of things) { const f = Math.abs(Math.log(q[1] / D) - 0.1); if (f < best) { best = f; near = q; } } for (const q of things) { const on = q === near && lg > 7; q[2].visible = on; if (!on) continue; relN = q[1] * px; const g = Math.min(relN, 4.4) * ramp(Math.log10(relN), -1.9, -1.2); q[2].scale.setScalar(Math.max(0.001, g)); q[2].position.set(X - R - 0.45 - (q[3] * g) / 2, 0, 0); } if (near[1] > 1e6) near[2].children[0].rotation.y = t * 0.1;
      flask.visible = p.flask; if ((clock += dt) < 0.1) return; clock = 0; const doubled = (lg / Math.log10(2)); tag.set(near[2].visible ? near[0] : ''); size.set(long(D));
      s.read('a', `Doubled ${fmt(Math.floor(doubled + 0.01), 0)} times`); s.read('b', big(lg)); s.read('c', p.flask && lg > 12 ? 'Food used up: no more doubling' : `Together ${weight(lg - 15)}`);
    },
    chart(ctx, w, h, c) {
      const D = Array.from({ length: 97 }, (_, i) => i / 2), { mx, my } = plot(ctx, { x: 112, y: 12, w: w - 262, h: h - 38, xmin: 0, xmax: 48, ymin: 0, ymax: 45, grid: 3, c, xlabel: w < 520 ? 'hours, 0 to 48' : 'hours, 0 to 48. Each line stands for a million billion times more', series: [{ data: D.map((x) => [x, Math.min(45, tens(x, p.tau, false))]), color: p.flask ? c.muted : c.accent, width: p.flask ? 1.5 : 2.6, dash: p.flask ? [4, 4] : [] }, { data: D.map((x) => [x, tens(x, p.tau, true)]), color: p.flask ? c.accent : c.muted, width: p.flask ? 2.6 : 1.5, dash: p.flask ? [] : [4, 4] }] }); [[0, '1'], [15, '1 and 15 noughts'], [30, '1 and 30 noughts'], [45, '1 and 45 noughts']].forEach(([v, t]) => label(ctx, t, 106, my(v) + 4, { color: c.muted, size: 10, align: 'right' }));
      const top = Math.min(45, tens(48, p.tau, false)); label(ctx, 'endless food', mx(48) + 6, my(top) + 4, { color: p.flask ? c.muted : c.accent, size: 11 }); label(ctx, 'one litre of food', mx(48) + 6, my(12.3) + 4, { color: p.flask ? c.accent : c.muted, size: 11 }); const v = tens(p.hours, p.tau, p.flask); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.hours), my(Math.min(45, v)), 5, 0, TAU); ctx.fill(); if (v > 5 && w >= 520) label(ctx, big(v), mx(p.hours) - 9, my(Math.min(45, v)) - 5, { color: c.ink, size: 11, align: 'right' });
    },
  };
}

const NAMES = [[15, 'million billion'], [12, 'thousand billion'], [9, 'billion'], [6, 'million']];
const big = (lg) => { if (lg < 3.7) return `${Math.round(10 ** lg).toLocaleString('en')} ${lg < 0.17 ? 'bacterium' : 'bacteria'}`; if (lg > 18) return `1 with ${Math.round(lg)} noughts`; for (const [e, t] of NAMES) if (lg >= e) return `${fmt(10 ** (lg - e), lg - e < 1 ? 1 : 0)} ${t} bacteria`; return `${(Math.round(10 ** lg / 100) * 100).toLocaleString('en')} bacteria`; };
const long = (m) => (m < 1e-3 ? `${fmt(m * 1e6, m < 1e-5 ? 1 : 0)} thousandths of a mm` : m < 0.01 ? `${fmt(m * 1000, 1)} mm` : m < 1 ? `${fmt(m * 100, 0)} cm` : m < 1000 ? `${fmt(m, m < 10 ? 1 : 0)} m` : m < 1e6 ? `${fmt(m / 1000, m < 1e4 ? 1 : 0)} km` : `${(Math.round(m / 1e5) * 100).toLocaleString('en')} km`);
const weight = (kg) => { const v = 10 ** kg; return kg < -10 ? 'less than a grain of dust' : kg < -7 ? `${fmt(v * 1e9, v < 1e-8 ? 1 : 0)} millionths of a gram` : kg < -4 ? `${fmt(v * 1e6, v * 1e6 < 10 ? 1 : 0)} thousandths of a gram` : kg < 0 ? `${fmt(v * 1000, v < 0.01 ? 1 : 0)} g` : kg < 3 ? `${fmt(v, 0)} kg` : kg < 4 ? `${fmt(v / 1000, 1)} tonnes` : kg < 11 ? `${Math.round(v / 1000).toLocaleString('en')} tonnes` : kg < 20 ? `${(v / 1e12 < 10 ? Number(fmt(v / 1e12, 1)) : Math.round(v / 1e12)).toLocaleString('en')} billion tonnes` : v < 5.97e24 ? `${fmt((v / 5.97e24) * 100, v < 5e23 ? 2 : 0)} % of the mass of the Earth` : `${v < 5.97e25 ? fmt(v / 5.97e24, 1) : Math.round(v / 5.97e24).toLocaleString('en')} times the mass of the Earth`; };

function football(s) { const g = s.group(), T = s.THREE, n = new T.IcosahedronGeometry(0.5, 0).attributes.position, seen = []; g.add(s.ball(0.5, 'white', { at: [0, 0.5, 0], rough: 0.4 })); for (let i = 0; i < n.count; i++) { const v = new T.Vector3().fromBufferAttribute(n, i); if (seen.some((q) => q.distanceTo(v) < 0.01)) continue; seen.push(v); const m = s.cyl(0.155, 0.012, 'black', { seg: 5, r: 0, rough: 0.4 }); m.position.copy(v).multiplyScalar(0.972).add(new T.Vector3(0, 0.5, 0)); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); g.add(m); } return g; }
/** Four curved legs, three platforms, a mast. Height 1. */
function eiffel(s) {
  const g = s.group(), w = (y) => 0.19 * Math.exp(-y * 3.6) + 0.006, bars = [], T = s.THREE, up = new T.Vector3(0, 1, 0); const add = (a, b, r) => bars.push([a, b, r]);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { let last = null; for (let i = 0; i <= 14; i++) { const y = (i / 14) * 0.92, q = [sx * w(y), y, sz * w(y)]; if (last) { add(last, q, 0.011 * (1 - y * 0.6)); } last = q; } }
  for (let i = 0; i < 14; i++) { const y = (i / 14) * 0.92, y2 = ((i + 1) / 14) * 0.92, a = w(y), b = w(y2); for (const [u, v] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) { if (y > 0.13) { add([u[0] * a, y, u[1] * a], [v[0] * b, y2, v[1] * b], 0.0045); add([v[0] * a, y, v[1] * a], [u[0] * b, y2, u[1] * b], 0.0045); } } }
  const m = s.many(new T.BoxGeometry(1, 1, 1), bars.length, s.tone('bark'), { rough: 0.6 }), Q = new T.Quaternion(), d = new T.Vector3(); bars.forEach(([a, b, r], i) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length(); Q.setFromUnitVectors(up, d.divideScalar(l)); m.turn(i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, [r * 2, l * 1.03, r * 2], Q).tint(i, 'bark'); }); m.done(); g.add(m.mesh);
  for (const [y, k] of [[0.18, 1.12], [0.36, 1.2], [0.86, 2.2]]) g.add(s.box(w(y) * 2 * k, 0.014, w(y) * 2 * k, 'bark', { at: [0, y, 0], tex: false })); g.add(s.cyl(0.005, 0.1, 'bark', { at: [0, 0.96, 0], tex: false })); return g;
}
function mountain(s) { const m = s.surface(60, 44, 2.2, 1.7, 'white', { paint: true, rough: 0.9 }), rock = s.tone('rock'), snow = s.tone('white'), noise = (x, z) => 0.5 * Math.abs(Math.sin(x * 5.1 + Math.sin(z * 4.3)) * Math.cos(z * 6.2 + x * 2)) + 0.25 * Math.abs(Math.sin(x * 13 + z * 9)); m.set((x, z) => { const r = Math.hypot(x / 1.08, z / 0.84); return Math.max(0, 1 - r) ** 1.15 * (1 + 0.0) + noise(x, z) * 0.22 * Math.max(0, 1 - r) * r * 3 * (r < 1 ? 1 : 0); }, (x, z, y) => rock.clone().lerp(snow, ramp(y + 0.25 * noise(x * 2, z * 2), 0.42, 0.62))); m.removeFromParent(); m.castShadow = true; return s.group(m); }

function island(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(12), low = s.low, Q = new T.Quaternion(), E = new T.Euler();
  // St Matthew Island in the Bering Sea: about 50 km long, a few kilometres wide.
  const edge = (x, z) => { const u = x / 4.4, mid = 0.35 * Math.sin(x * 0.8) + 0.12 * Math.sin(x * 2.1), wide = 1.3 * Math.sqrt(Math.max(0, 1 - u * u)) * (0.78 + 0.22 * Math.sin(x * 1.5 + 1)) + 0.02; return 1 - Math.abs(z - mid) / wide; }, hill = (x, z) => 0.36 * (0.5 + 0.5 * Math.sin(x * 1.3 + 0.6) * Math.cos(z * 1.7)) + 0.09 * Math.sin(x * 4.1 + z * 3) , high = (x, z) => { const e = edge(x, z); return e <= 0 ? -0.12 : Math.min(1, e * 4) * 0.16 + Math.min(1, e * 1.6) * Math.max(0, hill(x, z)); };
  root.add(s.box(10.6, 0.5, 5.6, 'deep', { at: [0, -0.02, 0], opacity: 0.96, r: 0.05, rough: 0.12 })); const foam = s.surface(120, 60, 10.4, 5.4, 'water', { rough: 0.12, opacity: 0.7, cast: false }); root.add(foam);
  const land = s.surface(low ? 80 : 170, low ? 34 : 72, 9.2, 4.2, 'white', { paint: true, rough: 0.95 }); land.position.y = 0.28; root.add(land); const patch = (x, z) => 0.5 + 0.27 * Math.sin(x * 2.9 + 1.7 * Math.sin(z * 2.3)) + 0.23 * Math.sin(z * 4.7 + x * 1.9 + 2 * Math.sin(x * 1.1)), pale = s.tone('#a3a577'), green = s.tone('grass'), bare = s.tone('#54412f'), rock = s.tone('rock'), snow = s.tone('white'), col = new T.Color(); let drawn = '';
  const paint = (L, white) => { const key = `${L.toFixed(2)}|${white.toFixed(1)}|${p.food}`; if (key === drawn) return; drawn = key; land.set(high, (x, z, y) => { const left = ramp(L * 1.15 - patch(x, z), -0.1, 0.12); col.copy(bare).lerp(p.food === 'grass' ? green : pale, left); if (y < 0.06) col.copy(rock); return col.lerp(snow, white * (y < 0.05 ? 0.3 : 0.85)); }); };
  const deerShape = s.sculpt([{ ball: [0, 0.62, 0], r: [0.36, 0.18, 0.15], name: 'bark' }, { limb: [[0.28, 0.68, 0], [0.46, 0.86, 0]], r: [0.12, 0.085], name: 'sand' }, { limb: [[0.46, 0.9, 0], [0.68, 0.82, 0]], r: [0.085, 0.05], name: 'bark' }, ...[[0.22, 0.09], [0.22, -0.09], [-0.24, 0.09], [-0.24, -0.09]].map(([x, z]) => ({ limb: [[x, 0.55, z], [x + 0.02, 0.0, z]], r: [0.065, 0.032], melt: 0.04, name: 'bark' })), ...[1, -1].flatMap((k) => [{ limb: [[0.46, 0.96, 0.03 * k], [0.36, 1.22, 0.14 * k]], r: [0.026, 0.024], melt: 0.01, name: 'bone' }, { limb: [[0.36, 1.22, 0.14 * k], [0.5, 1.42, 0.17 * k]], r: [0.024, 0.02], melt: 0.01, name: 'bone' }, { limb: [[0.4, 1.12, 0.1 * k], [0.56, 1.18, 0.12 * k]], r: [0.022, 0.018], melt: 0.01, name: 'bone' }])], 'bark', { cell: low ? 0.1 : 0.055, melt: 0.07 }).geometry;
  const EACH = 15, MAX = 420, H = 0.2, deer = show(root, s.many(deerShape, MAX, 'white', { vertexColors: true, rough: 0.8 })), POS = []; while (POS.length < MAX) { const x = rand.range(-4.2, 4.2), z = rand.range(-1.7, 1.7); if (edge(x, z) > 0.14) POS.push({ x, z, a: rand() * TAU, w: rand() * TAU, k: rand.range(0.85, 1.1) }); }
  const ribs = show(root, s.many(new T.TorusGeometry(0.05, 0.007, 5, 10, 3.4), 260 * 2, 'white', { rough: 0.7, cast: false })), BO = POS.slice(100, 360); let data = [], clock = 1; const renew = () => { data = herd({ slow: p.food === 'lichen', hard: p.hard }); drawn = ''; }, now = () => { const u = clamp(p.year - 1944, 0, 27.99), i = Math.floor(u), f = u - i, A = data[i], B = data[i + 1]; return [A[1] * (B[1] / A[1]) ** (B[1] < A[1] * 0.5 ? ramp(f, 0, 0.55) : f), lerp(A[2], B[2], f), f]; }; renew(); let alive = 0;
  s.label('St Matthew Island', () => root.visible && [2.9, 1.15, -0.6], { side: 'top', plain: true }); s.anchor('lichen', () => root.visible && [-2.6, 0.28 + high(-2.6, 0.3), 0.3]); s.anchor('deer', () => { const q = POS[3]; return root.visible && alive > 3 && [q.x, 0.45 + high(q.x, q.z), q.z]; }); s.anchor('bones', () => root.visible && [BO[7].x, 0.33 + high(BO[7].x, BO[7].z), BO[7].z]);
  return {
    root, renew,
    update(dt, t) {
      const [n, L, f] = now(), winter = Math.max(0, Math.cos(f * TAU)) ** 1.5, hard = p.hard && p.year > 1963.4 && p.year < 1964.4 ? 1 : 0; paint(L, winter * (0.35 + 0.65 * hard)); foam.position.y = 0.262; foam.visible = true; alive = Math.max(n >= 1 ? 2 : 0, Math.round(n / EACH));
      for (let i = 0; i < MAX; i++) { const q = POS[i]; if (i >= alive) { deer.hide(i); continue; } const u = t * 0.12 + q.w, x = q.x + 0.14 * Math.cos(u), z = q.z + 0.1 * Math.sin(u * 1.3), y = 0.28 + Math.max(0, high(x, z)); E.set(0, -(u + Math.PI / 2) + 0.4 * Math.sin(u * 3), 0); Q.setFromEuler(E); deer.turn(i, x, y + 0.004 * Math.abs(Math.sin(t * 5 + i)), z, H * q.k, Q); } deer.done();
      const peak = Math.max(...data.filter((d) => d[0] <= p.year + 0.001).map((d) => d[1]), n), dead = p.year > 1945 ? clamp((peak - n) / EACH, 0, 260) : 0, gone = peak > n * 1.6 ? dead : 0; for (let i = 0; i < 260; i++) { const q = BO[i], on = i < gone ? 1 : 0; for (const k of [0, 1]) { E.set(0, q.a, 0.2); Q.setFromEuler(E); ribs.turn(i * 2 + k, q.x + k * 0.035 * Math.sin(q.a), 0.285 + high(q.x, q.z), q.z + k * 0.035 * Math.cos(q.a), on, Q); } } ribs.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', hard && p.food === 'lichen' ? 'Deep snow over eaten ground' : p.food === 'grass' ? (n > 1700 ? 'The herd has reached what the land can feed' : 'More every year, but ever slower') : L < 0.35 ? 'Little lichen is left' : 'Plenty of food, no wolves'); s.read('b', `${Math.round(n).toLocaleString('en')} reindeer`); s.read('c', p.food === 'grass' ? `Room for about 2,000` : `${fmt(L * 100, 0)} % of the lichen left`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 56, y: 12, w: w - 200, h: h - 38, xmin: 1944, xmax: 1970, ymin: 0, ymax: 7000, grid: 2, c, xlabel: '1944 to 1970', series: [{ data: Array.from({ length: 27 }, (_, i) => [1944 + i, Math.min(7000, 29 * 1.345 ** i)]).filter((q) => q[1] < 7000), color: c.muted, dash: [4, 4], width: 1.4 }, { data: data.filter((d) => d[0] <= 1970).map((d) => [d[0], d[1]]), color: c.accent, width: 2.5 }] }); for (const v of [0, 3500, 7000]) label(ctx, v.toLocaleString('en'), 50, my(v) + 4, { color: c.muted, size: 10, align: 'right' });
      ctx.fillStyle = c.hot; for (const [y, v] of COUNTS) { ctx.beginPath(); ctx.arc(mx(y), my(v), 3.6, 0, TAU); ctx.fill(); } label(ctx, w < 520 ? 'counted' : 'counted on the island', mx(1945), my(w < 520 ? 5000 : 6100), { color: c.hot, size: 11 }); label(ctx, 'if food never ran out', mx(1963.4) - 8, my(6500), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'model', mx(1970) + 6, my(data[26][1]) + 4, { color: c.accent, size: 11 }); const n = now()[0]; ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx(p.year), my(n), 5.5, 0, TAU); ctx.stroke();
    },
  };
}

function people(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(20), low = s.low, ROWS = 10, EACH = 50, RISE = 0.34, BACK = 0.36, GAP = 0.3, WIDE = 9.8;
  // A choir stand: every step holds one age group, men on the left, women on the right.
  for (let r = 0; r < ROWS; r++) root.add(s.box(WIDE, RISE * (r + 1), BACK, r % 2 ? 'wood' : 'planks', { at: [0, (RISE * (r + 1)) / 2, 1.3 - r * BACK] }));
  const suit = s.sculpt([{ limb: [[-0.055, 0.42, 0], [-0.06, 0.02, 0]], r: [0.062, 0.05] }, { limb: [[0.055, 0.42, 0], [0.06, 0.02, 0]], r: [0.062, 0.05] }, { ball: [0, 0.6, 0], r: [0.125, 0.19, 0.085] }, { limb: [[-0.13, 0.72, 0], [-0.17, 0.42, 0.02]], r: [0.045, 0.035] }, { limb: [[0.13, 0.72, 0], [0.17, 0.42, 0.02]], r: [0.045, 0.035] }], 'white', { cell: low ? 0.06 : 0.032, melt: 0.05 }).geometry, dress = s.sculpt([{ limb: [[-0.045, 0.3, 0], [-0.05, 0.02, 0]], r: [0.05, 0.04] }, { limb: [[0.045, 0.3, 0], [0.05, 0.02, 0]], r: [0.05, 0.04] }, { limb: [[0, 0.7, 0], [0, 0.3, 0]], r: [0.085, 0.165], flat: [1, 1, 0.75] }, { limb: [[-0.115, 0.71, 0], [-0.17, 0.44, 0.02]], r: [0.04, 0.032] }, { limb: [[0.115, 0.71, 0], [0.17, 0.44, 0.02]], r: [0.04, 0.032] }], 'white', { cell: low ? 0.06 : 0.032, melt: 0.05 }).geometry;
  const MAX = 420, body = [show(root, s.many(suit, MAX / 2, 'teal', { rough: 0.8 })), show(root, s.many(dress, MAX / 2, 'orange', { rough: 0.8 }))], heads = show(root, s.many(new T.SphereGeometry(0.095, low ? 8 : 16, low ? 6 : 12).scale(0.9, 1.1, 0.95), MAX, 'skin', { rough: 0.6 })), hair = show(root, s.many(new T.SphereGeometry(0.104, low ? 8 : 16, 8, 0, TAU, 0, 1.75).rotateX(-0.45), MAX, 'brown', { rough: 0.9 })), SKIN = ['#f0c9a8', '#d9a37a', '#a8714a', '#7a4b30', '#e6b48c'].map((q) => new T.Color(q)), HAIR = ['#2b211c', '#4a3324', '#1f1a18', '#6b4a2e'].map((q) => new T.Color(q)), white = new T.Color('#e9e6df'), look = Array.from({ length: MAX }, () => [rand.int(0, 4), rand.int(0, 3), rand.range(-0.04, 0.04), rand.range(0.95, 1.05), rand() * TAU]), Q = new T.Quaternion(), E = new T.Euler(), col = new T.Color();
  let road = [], clock = 1, still = ''; const renew = () => { road = future(p.kids); still = ''; }; renew();
  const at = (y) => { if (y < 2025) { const ks = [1950, 1975, 2000, 2025], i = y < 1975 ? 0 : y < 2000 ? 1 : 2, f = (y - ks[i]) / 25, mix = (g) => UN[ks[i]][g].map((v, j) => lerp(v, UN[ks[i + 1]][g][j], f)); return { M: mix(0), F: mix(1) }; } const u = (y - 2025) / 5, i = Math.min(14, Math.floor(u)), f = u - i, a = road[i], b = road[i + 1]; return { M: a.M.map((v, j) => lerp(v, b.M[j], f)), F: a.F.map((v, j) => lerp(v, b.F[j], f)), births: lerp(a.births, b.births, f), deaths: lerp(a.deaths, b.deaths, f) }; }, tensOf = (X, r) => (r < 9 ? X[r * 2] + X[r * 2 + 1] : X[18] + X[19] + X[20]), sum = (X, from = 0) => X.slice(from).reduce((a, b) => a + b, 0);
  let now = at(p.time), ends = [];
  s.label('men', () => root.visible && [-2.6, 4.4, -2.0], { side: 'center', tone: 'cold' }); s.label('women', () => root.visible && [2.6, 4.4, -2.0], { side: 'center', tone: 'hot' }); for (const [r, t] of [[0, 'under 10'], [3, '30 to 39'], [6, '60 to 69'], [9, 'over 90']]) s.label(t, () => root.visible && [-WIDE / 2 + 0.05, RISE * (r + 1) + 0.16, 1.4 - r * BACK], { side: 'right', plain: true });
  s.anchor('row', () => root.visible && [ends[4]?.[1] ?? 2, RISE * 5 + 0.35, 1.35 - 4 * BACK]); s.anchor('babies', () => root.visible && [-(ends[0]?.[0] ?? 2) * 0.55, RISE + 0.2, 1.42]); s.anchor('elders', () => root.visible && [(ends[7]?.[1] ?? 1) * 0.6, RISE * 8 + 0.36, 1.35 - 7 * BACK]); s.anchor('parents', () => root.visible && [(ends[2]?.[1] ?? 2) * 0.6, RISE * 3 + 0.36, 1.35 - 2 * BACK]);
  return {
    root, renew,
    update(dt, t) {
      now = at(p.time); const key = `${p.time.toFixed(1)}|${p.kids}`; if (key !== still || (clock > 0.09 && dt > 0)) {
        still = key; let n = 0; const most = Math.max(...Array.from({ length: ROWS }, (_, r) => Math.max(tensOf(now.M, r), tensOf(now.F, r)))) / EACH, gap = Math.min(GAP, (WIDE / 2 - 0.75) / most), count = [0, 0]; ends = [];
        for (let r = 0; r < ROWS; r++) { const size = r === 0 ? 0.42 : r === 1 ? 0.6 : r > 6 ? 0.68 : 0.74, age = r * 10 + 5; ends[r] = [0, 0]; for (const g of [0, 1]) { const v = tensOf(g ? now.F : now.M, r) / EACH; ends[r][g] = 0.18 + v * gap; for (let i = 0; i < Math.ceil(v - 0.05) && n < MAX; i++) { const j = r * 40 + g * 20 + i, q = look[j % MAX], full = clamp(v - i, 0, 1), k = size * q[3] * (0.35 + 0.65 * full), x = (g ? 1 : -1) * (0.18 + (i + 0.5) * gap), y = RISE * (r + 1) + 0.012 * Math.abs(Math.sin(t * 1.3 + q[4])) * k, z = 1.32 - r * BACK + q[2]; E.set(0, 0.12 * Math.sin(t * 0.5 + q[4]), 0); Q.setFromEuler(E); const b = count[g]++; if (b < MAX / 2) body[g].turn(b, x, y, z, k, Q).tint(b, col.copy(s.tone(g ? 'orange' : 'teal')).offsetHSL(q[2] * 0.3, 0, q[2] * 1.4)); heads.turn(n, x, y + 0.9 * k, z, k, Q).tint(n, SKIN[q[0]]); hair.turn(n, x, y + 0.925 * k, z - 0.012 * k, k, Q).tint(n, col.copy(HAIR[q[1]]).lerp(white, ramp(age, 45, 72))); n++; } } }
        body.forEach((m, g) => m.show(Math.min(MAX / 2, count[g])).done()); heads.show(n).done(); hair.show(n).done();
      }
      if ((clock += dt) < 0.1) return; clock = 0; const all = sum(now.M) + sum(now.F), old = sum(now.M, 13) + sum(now.F, 13), young = sum(now.M.slice(0, 3)) + sum(now.F.slice(0, 3)); s.read('a', p.time > 2025 ? `${fmt(now.births, 0)} million born, ${fmt(now.deaths, 0)} million die per year` : `Year ${Math.round(p.time)}: counted, not guessed`); s.read('b', `${fmt(all / 1000, 1)} billion people`); s.read('c', `${fmt((young / all) * 100, 0)} % under 15, ${fmt((old / all) * 100, 0)} % over 65`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 60, y: 12, w: w - 210, h: h - 38, xmin: 1950, xmax: 2100, ymin: 0, ymax: 15, grid: 3, c, xlabel: '1950 to 2100', series: [...Object.values(VARIANT).map((data) => ({ data, color: c.muted, dash: [4, 4], width: 1.2 })), { data: PAST, color: c.ink, width: 2.4 }, { data: road.map((q) => [q.year, (sum(q.M) + sum(q.F)) / 1000]), color: c.accent, width: 2.7 }] }); for (const v of [0, 5, 10, 15]) label(ctx, `${v} billion`, 54, my(v) + 4, { color: c.muted, size: 10, align: 'right' });
      const end = (sum(road.at(-1).M) + sum(road.at(-1).F)) / 1000; for (const [t, v] of [['UN: half a child more', 14.4], ['UN: middle path', 10.18], ['UN: half a child less', 6.99]]) label(ctx, t, mx(2100) + 6, (Math.abs(v - end) < 1.4 ? my(Math.min(15, end)) + (end > v ? 18 : -10) : my(v) + 4), { color: c.muted, size: 11 }); label(ctx, 'your choice', mx(2100) + 6, my(Math.min(15, end)) + 4, { color: c.accent, size: 11, weight: 700 }); const v = (sum(now.M) + sum(now.F)) / 1000; ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.time), my(Math.min(15, v)), 5, 0, TAU); ctx.fill();
    },
  };
}
