// Corals. A polyp cut open beside a colony that grows for a hundred years, a patch of coral that loses its algae in a hot summer, and
// an island in the sea that becomes a ring, once by sinking and once by the rise and fall of the sea.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';
import { fish } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'corals',
  label: 'A coral animal cut open, with tentacles, a mouth and brown specks in its skin, sitting in a cup of lime, beside a colony of thousands of them',
  mood: 'sea',
  shadow: 8,
  views: {
    home: { from: [0.4, 3.4, 9.8], at: [0.15, 1.75, 0] },
    build: { from: [0.4, 3.4, 9.8], at: [0.15, 1.75, 0] },
    polyp: { from: [-1.4, 3.0, 5.6], at: [-1.75, 1.75, 0] },
    colony: { from: [2.4, 3.2, 7.4], at: [1.95, 1.6, 0] },
    heat: { from: [0, 4.6, 7.4], at: [0, 1.0, 0] },
    skin: { from: [0.2, 2.5, 3.9], at: [0.1, 1.1, 0.2] },
    isle: { from: [5.0, 7.6, 11.6], at: [0, 1.75, 0] },
    above: { from: [1.6, 12.6, 7.6], at: [0, 1.7, 0] },
    cut: { from: [6.4, 4.8, 9.0], at: [0.3, 1.35, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'build', options: [{ value: 'build', label: 'Tiny builders' }, { value: 'heat', label: 'A hot summer' }, { value: 'isle', label: 'A ring in the sea' }] },
    kind: { label: 'Colony', value: 'dome', options: [{ value: 'dome', label: 'A dome' }, { value: 'branch', label: 'Branches' }], when: (p) => p.mode === 'build' },
    years: { label: 'Age of the colony', min: 1, max: 100, step: 1, value: 60, unit: 'years', digits: 0, when: (p) => p.mode === 'build' },
    depth: { label: 'Depth of the water', min: 1, max: 60, step: 1, value: 5, unit: 'm', digits: 0, when: (p) => p.mode === 'build' },
    warm: { label: 'Warmer than the usual summer by', min: 0, max: 3, step: 0.1, value: 1.5, unit: '°C', digits: 1, when: (p) => p.mode === 'heat' },
    lasts: { label: 'The heat lasts', min: 0, max: 16, step: 1, value: 5, unit: 'weeks', digits: 0, when: (p) => p.mode === 'heat' },
    how: { label: 'What changes', value: 'sink', options: [{ value: 'sink', label: 'The island sinks' }, { value: 'sea', label: 'The sea rises and falls' }], when: (p) => p.mode === 'isle' },
    time: { label: 'Time gone by', min: 0, max: 100, step: 1, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'isle' },
    swing: { label: 'The sea falls by up to', min: 0, max: 130, step: 5, value: 120, unit: 'm', digits: 0, when: (p) => p.mode === 'isle' && p.how === 'sea' },
    sink: { label: 'It sinks in a million years by', min: 0, max: 200, step: 10, value: 150, unit: 'm', digits: 0, when: (p) => p.mode === 'isle' && p.how === 'sink' },
  },
  actions: { age: { label: 'Let the years pass', primary: true }, summer: 'Let the summer pass', form: 'Let the island change' },
  readouts: {
    a: { build: 'The colony is', heat: 'Algae in the coral', isle: 'Since the start' },
    b: { build: 'It grows in a year by', heat: 'Heat so far', isle: 'The sea stands' },
    c: { build: 'Animals living on it', heat: 'Week', isle: 'Middle of the island' },
    d: { build: 'One animal is', heat: 'The coral', isle: 'It is' },
  },
  notes: {
    tentacle: { title: 'Tentacles', text: 'With stinging cells. At night they catch tiny animals.' },
    mouth: { title: 'The mouth', text: 'The only opening: food goes in here, and waste comes out.' },
    algae: { title: 'Lodgers', text: 'Single-celled algae in the skin. They make sugar from light and give most of it to the coral.' },
    cup: { title: 'A cup of lime', text: 'The animal lays down lime under itself and so lifts itself up, layer by layer.' },
    bands: { title: 'Yearly bands', text: 'Growth leaves bands in the lime, like rings in a tree.' },
    skin: { title: 'Clear skin', text: 'Without algae you see the white skeleton through it.' },
    ring: { title: 'The rim', text: 'Out here the waves bring food and clear water. Corals grow best.' },
    lagoon: { title: 'The lagoon', text: 'Calm, shallow water inside the ring.' },
    basalt: { title: 'Volcanic rock', text: 'The old volcano. It has not disappeared, it lies deep below.' },
    lime: { title: 'Limestone', text: 'All of it was made by corals and other living things.' },
  },
  anchors: ['patch', 'peak', 'sea', 'top'],
  chart: { height: 146, label: 'The size of a colony over a hundred years, the algae in the coral week by week, or a cut through the island with the sea level' },

  build(s) {
    const { p } = s, scenes = { build: building(s), heat: heating(s), isle: island(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, years() { scenes.build.stop(); }, time() { scenes.isle.stop(); } },
      act: { age() { go('build'); scenes.build.run(); }, summer() { go('heat'); scenes.heat.start(); }, form() { go('isle'); scenes.isle.run(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A wreath of tentacles as one mesh: n fingers round a mouth of radius r, each of length l. */
function wreath(s, n, r, l, col, look = {}) { const parts = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, c = Math.cos(a), q = Math.sin(a), k = i % 2 ? 0.86 : 1; parts.push({ limb: [[c * r, 0, q * r], [c * (r + l * 0.34 * k), l * 0.42 * k, q * (r + l * 0.34 * k)], [c * (r + l * 0.78 * k), l * 0.62 * k, q * (r + l * 0.78 * k)]], r: [l * 0.105, l * 0.075] }, { ball: [c * (r + l * 0.8 * k), l * 0.63 * k, q * (r + l * 0.8 * k)], r: l * 0.085 }); } return s.sculpt(parts, col, { cell: l * 0.045, melt: l * 0.04, rough: 0.35, ...look }); }

// ---------- builders ----------

/** Growth in cm a year: a dome 1 cm, branches 8 cm in bright water, less where light is short. */
export const speed = (kind, depth) => (kind === 'dome' ? 1 : 8) * Math.tanh((Math.exp(-0.05 * depth) * 1.25) / 0.45);

function building(s) {
  const { p, THREE } = s, { root, take, on } = own(s), X = -1.85, r = rng(5), cut = { from: Math.PI * 0.12, arc: TAU * 0.74 }; take(s.box(7.6, 0.25, 3.2, 'sand', { at: [0, -0.13, 0], tex: 'sand', r: 0.05 }));
  // The polyp, a quarter cut away: cup with ribs, body wall, gullet, tentacles, algae in the skin.
  take(s.lathe([[0, 0.02], [0.95, 0.02], [1.0, 0.5], [0.98, 1.1], [0.88, 1.12], [0.84, 0.72], [0, 0.62]], '#f1ead9', { rough: 0.8, seg: 60 })); root.children[root.children.length - 1].position.x = X; const ribs = take(s.many(new THREE.BoxGeometry(1, 1, 1), 12, '#f7f2e6')), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ribs.turn(i, X + Math.cos(a) * 0.6, 0.84, Math.sin(a) * 0.6, [0.5, i % 2 ? 0.3 : 0.46, 0.035], q.setFromAxisAngle(up, -a)); } ribs.done(); const skinCol = '#d88f6a', body = take(s.lathe([[0.93, 1.1], [0.9, 1.35], [0.8, 1.75], [0.72, 2.1], [0.6, 2.22], [0.3, 2.2], [0.17, 2.12], [0.14, 1.85], [0.16, 1.6]], skinCol, { seg: 60, from: cut.from, arc: cut.arc, rough: 0.4, opacity: 0.86 })); body.position.x = X; const floor = take(s.lathe([[0.92, 1.12], [0.7, 1.16], [0, 1.14]], '#c97b58', { seg: 60, rough: 0.5 })); floor.position.x = X; const arms = take(wreath(s, 18, 0.62, 1.15, '#dfa07c')); arms.position.set(X, 2.12, 0); const algae = take(s.many('ball', 220, '#7a5a1e', { r: 0.032, cast: false })), at = []; while (at.length < 220) { const a = cut.from + r() * cut.arc, u = r(), y = lerp(1.15, 2.1, u), R = lerp(0.93, 0.74, u ** 1.2) + 0.015; if (at.length < 130) at.push([Math.sin(a) * R, y, Math.cos(a) * R]); else { const k = Math.floor(r() * 18), b = (k / 18) * TAU, v = r(), d = 0.62 + 1.15 * (0.1 + 0.66 * v) * (k % 2 ? 0.86 : 1), h = 1.15 * (v < 0.45 ? 0.95 * v : 0.42 + 0.35 * (v - 0.45)) * (k % 2 ? 0.86 : 1); at.push([Math.cos(b) * d, 2.12 + h + 0.07, Math.sin(b) * d]); } } at.forEach(([x, y, z], i) => algae.at(i, X + x, y, z, 1)); algae.done();
  // The colony on the right. One unit is 40 cm for the dome, 1.6 m for the branches.
  const CX = 2.0, dome = take(s.group()), shell = s.lathe(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * (Math.PI / 2); return [Math.cos(a) * (1 + 0.02 * Math.sin(i * 5)), Math.sin(a)]; }), '#c98a5c', { seg: 72, from: Math.PI * 0.02, arc: TAU * 0.75, rough: 0.75 }); dome.add(shell); const bumps = s.many('ball', 620, 'white', { r: 0.03, cast: false }); dome.add(bumps.mesh); const bt = [s.tone('#b9764a'), s.tone('#dca074')]; let bi = 0; for (let i = 0; i < 900 && bi < 620; i++) { const y = (i + 0.5) / 900, a = i * 2.39996, R = Math.sqrt(1 - y * y), an = ((a % TAU) + TAU) % TAU; if (an > Math.PI * 1.52 || an < Math.PI * 0.02) continue; bumps.at(bi, Math.sin(an) * R * 1.01, y * 1.01, Math.cos(an) * R * 1.01, r.range(0.7, 1.1)).tint(bi, bt[i % 2]); bi += 1; } bumps.show(bi); bumps.done();
  const faces = [0, 1].map((k) => { const g = new THREE.CircleGeometry(0.985, 48, 0, Math.PI / 2), m = s.mesh(g, '#efe6d2', { side: 'double', rough: 0.85 }); m.rotation.y = k ? -Math.PI * 0.02 - Math.PI * 1.5 - Math.PI / 2 + TAU : -Math.PI / 2 - Math.PI * 0.0; m.userData.k = k; return m; }); faces.forEach((m) => dome.add(m)); faces[0].rotation.y = Math.PI * 0.02 - Math.PI / 2; faces[1].rotation.y = Math.PI * 0.02 + Math.PI * 1.5 - Math.PI / 2; const bands = [0, 1].map((k) => { const set = s.group(); for (let i = 1; i <= 20; i++) { const m = s.mesh(new THREE.RingGeometry(i / 20 - 0.012, i / 20 - 0.002, 40, 1, 0, Math.PI / 2), '#b9a888', { side: 'double', cast: false }); m.position.z = k ? -0.004 : 0.004; m.userData.i = i; set.add(m); } set.rotation.y = faces[k].rotation.y; dome.add(set); return set; }); dome.position.set(CX, 0, 0);
  const bush = take(s.group()), limbs = []; const sprout = (from, dir, len, rad, n) => { const to = from.map((v, i) => v + dir[i] * len); limbs.push({ limb: [from, to], r: [rad, rad * 0.8] }); if (n > 0) for (let i = 0; i < (n > 2 ? 3 : 2); i++) { const a = r() * TAU, w = 0.55; const d = [dir[0] + Math.cos(a) * w, dir[1] + 0.25, dir[2] + Math.sin(a) * w], L = Math.hypot(...d); sprout(to, d.map((v) => v / L), len * 0.8, rad * 0.8, n - 1); } }; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, d = [Math.cos(a) * 0.75, 0.75, Math.sin(a) * 0.75], L = Math.hypot(...d); sprout([Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08], d.map((v) => v / L), 0.42, 0.06, 2); } bush.add(s.sculpt(limbs, '#d9a066', { cell: 0.028, melt: 0.03, rough: 0.7 })); bush.position.set(CX, 0, 0); const ruler = take(s.box(0.05, 2.6, 0.05, 'steel', { at: [CX + 1.95, 1.3, -0.4] })); void ruler; for (let i = 0; i <= 5; i++) take(s.box(0.18, 0.025, 0.05, 'steel', { at: [CX + 1.95, i * 0.5, -0.38] })); s.label('ruler', on(() => [CX + 1.95, 2.62, -0.4]), { side: 'top', plain: true }); const guest = take(fish(s, { l: 0.42 }));
  s.anchor('tentacle', on(() => [X + 1.05, 2.92, 0.35])); s.anchor('mouth', on(() => [X, 2.24, 0.1])); s.anchor('algae', on(() => [X - 0.72, 1.7, 0.5])); s.anchor('cup', on(() => [X + 0.35, 0.95, 0.75])); s.anchor('bands', on(() => p.kind === 'dome' && p.years > 12 && [CX + 0.34 * size(), 0.35 * size(), 0.4 * size()])); s.anchor('top', on(() => [CX, Math.max(0.15, size()) + 0.05, 0.1]));
  const grown = () => speed(p.kind, p.depth) * p.years, size = () => (p.kind === 'dome' ? grown() / 50 : Math.min(2.2, grown() / 200)); let running = false, mine = false, left = 0, clock = 0;
  return {
    root, stop() { if (!mine) running = false; }, run() { mine = true; s.set('years', 1); mine = false; running = true; left = 0; },
    update(dt, t) {
      if (running) { left += dt * 9; if (left >= 1) { const n = Math.floor(left); left -= n; mine = true; s.set('years', Math.min(100, p.years + n)); mine = false; if (p.years >= 100) running = false; } } const k = Math.max(0.02, size()); dome.visible = p.kind === 'dome'; bush.visible = !dome.visible; dome.scale.setScalar(k); bush.scale.setScalar(k * 0.85); if (dome.visible) for (const b of bands) for (const m of b.children) m.visible = m.userData.i % Math.max(1, Math.round(20 / Math.max(1, p.years))) === 0; arms.rotation.y = 0.06 * Math.sin(t * 0.8); arms.scale.y = 1 + 0.06 * Math.sin(t * 1.1); guest.position.set(CX - 0.2 + 1.7 * Math.sin(t * 0.25), 2.7 + 0.1 * Math.sin(t), -0.9); guest.rotation.y = Math.cos(t * 0.25) > 0 ? 0 : Math.PI;
      if ((clock -= dt) < 0) { clock = 0.12; const R = grown(), dm = p.kind === 'dome', area = dm ? TAU * R * R : 5 * R * R; s.read('a', dm ? `${R < 10 ? fmt(R, 1) : fmt(R)} cm high` : R < 200 ? `${fmt(R)} cm high` : `about ${fmt(R / 100, 1)} m across`); s.read('b', `${fmt(speed(p.kind, p.depth), dm ? 2 : 1)} cm`); const n = area / 0.09; s.read('c', n < 1e6 ? `about ${fmt(Number(n.toPrecision(1)))}` : `about ${fmt(n / 1e6, n < 1e7 ? 1 : 0)} million`); s.read('d', '3 mm across here'); }
    },
    chart(ctx, w, h, c) {
      const X0 = 62, dm = p.kind === 'dome', top = dm ? 100 : 800, v = speed(p.kind, p.depth), m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 100, ymin: 0, ymax: top, series: [{ data: [[0, 0], [100, speed(p.kind, 1) * 100]], color: c.muted, width: 1.4, dash: [5, 4] }, { data: [[0, 0], [100, v * 100]], color: c.accent, width: 3 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.years), m.my(v * p.years), 5.5, 0, TAU); ctx.fill(); for (const q2 of [0, 0.5, 1]) label(ctx, dm ? `${q2 * 100} cm` : `${q2 * 8} m`, X0 - 8, m.my(q2 * top) + 4, { color: c.muted, size: 11, align: 'right' }); for (const y of [0, 25, 50, 75]) label(ctx, `${y}`, m.mx(y), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '100 years', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'grown' : 'grown so far; dashed: in shallow water', X0 + 8, 26, { color: c.accent, size: 12 });
    },
  };
}

// ---------- heat ----------

/** A summer of 40 weeks: 4 usual ones, then the heat, then normal again. Heat counts only from 1 °C above the usual summer. Weekly values. */
export function summer(warm, lasts) { const log = [{ week: 0, algae: 1, heat: 0, store: 1, dead: false }]; let algae = 1, heat = 0, store = 1, dead = false; const day = 1 / 7; for (let i = 1; i <= 280; i++) { const w = i * day, hot = w > 4 && w <= 4 + lasts ? warm : 0; if (hot >= 1) heat += hot * day; if (!dead) { const flee = hot >= 1 ? 0.03 * hot * Math.max(0, heat - 1) : 0; algae = clamp(algae - flee * algae * 7 * day + (hot < 1 ? 0.35 * algae * (1 - algae) * day : 0), 0.03, 1); store = clamp(store + (algae - 0.35) * 0.34 * day, 0, 1); if (store <= 0) dead = true; } if (i % 7 === 0) log.push({ week: i / 7, algae: dead ? 0 : algae, heat, store, dead }); } return log; }

function heating(s) {
  const { p } = s, { root, take, on } = own(s), r = rng(17), base = take(s.sculpt([{ ball: [0, -0.4, 0], r: [2.9, 1.15, 1.7] }, { ball: [-1.3, -0.2, 0.2], r: [1.2, 0.9, 1.0] }, { ball: [1.4, -0.15, -0.1], r: [1.3, 0.95, 1.0] }], '#f4eee0', { cell: 0.08, melt: 0.3, rough: 0.8 })); base.material = base.material.clone(); take(s.box(7.6, 0.25, 4.4, 'sand', { at: [0, -0.42, 0], tex: 'sand', r: 0.05 })); void base; const surf = (x, z) => { const e = (cx, cy, cz, a, b, c) => { const q = 1 - ((x - cx) / a) ** 2 - ((z - cz) / c) ** 2; return q > 0 ? cy + b * Math.sqrt(q) : -9; }; return Math.max(e(0, -0.4, 0, 2.9, 1.15, 1.7), e(-1.3, -0.2, 0.2, 1.2, 0.9, 1.0), e(1.4, -0.15, -0.1, 1.3, 0.95, 1.0)); }; const spots = []; for (let j = -3; j <= 3; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * 0.52 + r.range(-0.05, 0.05), z = j * 0.44 + r.range(-0.05, 0.05), y = surf(x, z); if (y > 0.05) spots.push([x, y, z, r.range(0.85, 1.1), r() * TAU]); }
  const one = wreath(s, 12, 0.1, 0.27, '#ffffff', {}), polyps = take(s.many(one.geometry, spots.length, 'white', { rough: 0.35, opacity: 0.92 })), rims = take(s.many(new s.THREE.TorusGeometry(0.17, 0.035, 8, 22).rotateX(Math.PI / 2), spots.length, '#f7f2e6')), film = take(s.many(new s.THREE.CylinderGeometry(0.16, 0.19, 0.09, 20), spots.length, 'white', { rough: 0.4 })), N = 9, algae = take(s.many('ball', spots.length * N, '#6b4d16', { r: 0.03, cast: false })), drift = take(s.many('ball', 90, '#6b4d16', { r: 0.03, cast: false })), full = s.tone('#b8743f').clone(), clear = s.tone('#fbf7ee').clone(), green = s.tone('#7d8a58').clone(), mix = full.clone(), q = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0), fly = Array.from({ length: 90 }, () => [r.range(-2.4, 2.4), r.range(-1.2, 1.2), r(), r() * TAU]), guest = take(fish(s, { l: 0.5 }));
  let log = summer(p.warm, p.lasts), key = '', week = 0, clock = 0; s.anchor('skin', on(() => [spots[30][0], spots[30][1] + 0.12, spots[30][2] + 0.1])); s.anchor('patch', on(() => [0.4, 1.0, 0.5]));
  const nowAt = () => { const i = Math.min(39, Math.floor(week)), f = week - i, a = log[i], b = log[i + 1]; return { algae: lerp(a.algae, b.algae, f), heat: lerp(a.heat, b.heat, f), store: lerp(a.store, b.store, f), dead: a.dead }; };
  return {
    root, start() { week = 0; },
    update(dt, t) {
      const k = `${p.warm}|${p.lasts}`; if (k !== key) { key = k; log = summer(p.warm, p.lasts); week = 0; } week = Math.min(40, week + dt * 2.2); const f = nowAt(), hot = week > 4 && week <= 4 + p.lasts && p.warm > 0; mix.copy(clear).lerp(full, clamp(f.algae, 0, 1) ** 0.7); const fade = f.dead ? 1 : 0; if (fade) mix.copy(green); base.material.color.copy(clear).lerp(full, f.dead ? 0 : 0.75 * clamp(f.algae, 0, 1) ** 0.7); if (f.dead) base.material.color.lerp(green, 0.45);
      spots.forEach(([x, y, z, m, a], i) => { rims.at(i, x, y + 0.02, z, m); if (f.dead) { polyps.hide(i); film.turn(i, x, y - 0.02, z, m, q.identity()).tint(i, mix); } else { polyps.turn(i, x, y + 0.05, z, [m, m * (1 + 0.1 * Math.sin(t * 1.2 + i)) * lerp(0.55, 1, clamp(f.store * 1.5, 0, 1)), m], q.setFromAxisAngle(up, a + 0.1 * Math.sin(t * 0.7 + i))).tint(i, mix); film.turn(i, x, y + 0.02, z, m, q.identity()).tint(i, mix); } for (let j = 0; j < N; j++) { const v = j / N, b = j * 2.39996 + i, R = 0.05 + 0.13 * Math.sqrt(v); if (!f.dead && ((i * 0.37 + j * 0.618) % 1) < f.algae) algae.at(i * N + j, x + Math.cos(b) * R, y + 0.085, z + Math.sin(b) * R, 1); else algae.hide(i * N + j); } }); rims.done(); polyps.done(); film.done(); algae.done(); const leaving = hot && f.heat > 1.5 && f.algae > 0.06 && week < 40; fly.forEach(([x, z, u, a], i) => { const v = (u + t * 0.16) % 1; if (!leaving) return drift.hide(i); return drift.at(i, x + 0.3 * v * Math.cos(a), surf(x, z) + 0.15 + v * 1.6, z + 0.3 * v * Math.sin(a), 1 - 0.5 * v); }); drift.done(); guest.position.set(2.3 * Math.sin(t * 0.3), 2.2, -1.2); guest.rotation.y = Math.cos(t * 0.3) > 0 ? 0 : Math.PI;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', f.dead ? 'none left' : `${fmt(100 * f.algae)} %`); s.read('b', `${fmt(f.heat, 1)} °C-weeks`); s.read('c', `${fmt(Math.floor(week + 1e-6))} of 40${hot ? ', too hot' : ''}`); s.read('d', f.dead ? 'has starved' : f.algae < 0.4 ? 'is white, but alive' : f.algae < 0.8 ? 'is pale' : 'is well'); }
    },
    chart(ctx, w, h, c) {
      const X0 = 56, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 40, ymin: 0, ymax: 100, series: [{ data: log.map((v) => [v.week, 100 * v.algae]), color: c.muted, width: 1.4 }, { data: log.filter((v) => v.week <= week).map((v) => [v.week, 100 * v.algae]).concat([[week, 100 * nowAt().algae]]), color: c.accent, width: 3 }] }); if (p.lasts > 0 && p.warm > 0) { ctx.fillStyle = c.hot; ctx.globalAlpha = 0.14; ctx.fillRect(m.mx(4), 14, m.mx(4 + p.lasts) - m.mx(4), m.my(0) - 14); ctx.globalAlpha = 1; label(ctx, 'heat', m.mx(4) + 5, m.my(0) - 8, { color: c.hot, size: 11 }); } ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(week), m.my(100 * nowAt().algae), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 10, 20, 30]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '40 weeks', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'algae' : 'algae in the coral', w - 24, m.my(14), { color: c.accent, size: 12, align: 'right' });
    },
  };
}

// ---------- the ring ----------

const NODES = 90, WIDE = 6000; // metres from the middle to the edge of the model
/** Sea level in metres against today, `age` in thousand years: five slow falls and quick rises of a hundred thousand years each. */
export const seaAt = (age, swing) => { const u = ((age % 100) + 100) % 100; return -swing * (u < 82 ? (u / 82) ** 0.8 : 1 - ((u - 82) / 10 > 1 ? 1 : (u - 82) / 10)); };
/** The island as a row of heights from the middle outwards, kept at 101 moments. `rock` is the volcano, `top` the surface with its lime. */
export function grow(how, sink, swing) {
  const long = how === 'sink' ? 3000 : 500, sinkRate = how === 'sink' ? sink / 1000 : 0.02, rock = new Float64Array(NODES), top = new Float64Array(NODES), out = []; for (let i = 0; i < NODES; i++) { const x = (i / (NODES - 1)) * WIDE; rock[i] = how === 'sink' ? 380 * Math.exp(-((x / 1750) ** 1.5)) - 45 - 0.075 * Math.max(0, x - 2400) - 0.16 * Math.max(0, x - 3900) : -260 - 0.02 * x; top[i] = how === 'sink' ? rock[i] : x < 4100 ? -3 : -3 - (x - 4100) * 0.22; }
  for (let k = 0; k <= 100; k++) { const steps = k ? long / 100 : 0; for (let q = 0; q < steps; q++) { const age = (k - 1) * steps + q + 1, sea = how === 'sea' ? seaAt(age, swing) : 0; let edge = 0; for (let i = 0; i < NODES; i++) if (top[i] > sea - 25) edge = i; for (let i = 0; i < NODES; i++) { rock[i] -= sinkRate; top[i] -= sinkRate; const d = sea - top[i], open = Math.exp(-(edge - i) / 5); if (d > 0 && d < 35) top[i] = Math.max(top[i], Math.min(sea - 0.5 - (1 - open) * 1.5, top[i] + (i <= edge ? lerp(how === 'sink' ? 0.055 : 0.25, 6, open) : 1.2) * (1 - d / 35))); else if (d >= 35 && i < edge) top[i] += 0.11; else if (d < -1 && top[i] > rock[i] + 1) top[i] = Math.max(rock[i], top[i] - lerp(0.17, 0.02, Math.exp(-(edge - i) / 6))); } } out.push({ age: k * (long / 100), sea: how === 'sea' ? seaAt(k * (long / 100), swing) : 0, rock: Float32Array.from(rock), top: Float32Array.from(top) }); } return out;
}

function island(s) {
  const { p, THREE } = s, { root, take, on } = own(s), A = 64, FROM = Math.PI * 0.5, ARC = TAU * 0.75, U = 4.2 / WIDE, V = 1 / 130, DEEP = -430, YB = 2.4, y = (h) => YB + clamp(h, DEEP, 999) * V, g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(NODES * (A + 1) * 3), 3), C = new THREE.BufferAttribute(new Float32Array(NODES * (A + 1) * 3), 3), idx = []; for (let i = 0; i < NODES - 1; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j; idx.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); } g.setAttribute('position', P); g.setAttribute('color', C); g.setIndex(idx); const land = take(s.mesh(g, '#ffffff', { side: 'double', rough: 0.85, vertexColors: true })); land.frustumCulled = false;
  const slice = (col) => [0, 1].map(() => { const q = new THREE.BufferGeometry(), B = new THREE.BufferAttribute(new Float32Array(NODES * 2 * 3), 3), id = []; for (let i = 0; i < NODES - 1; i++) id.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); q.setAttribute('position', B); q.setIndex(id); const m = take(s.mesh(q, col, { side: 'double', rough: 0.9, cast: false })); m.frustumCulled = false; m.B = B; return m; }), rockCut = slice('#5a4a44'), limeCut = slice('#efe3c4'); const water = take(s.mesh(new THREE.CylinderGeometry(4.2, 4.2, 1, 72, 1, false, FROM, ARC), '#2f8fae', { opacity: 0.34, side: 'double', cast: false, rough: 0.12 })); take(s.cyl(4.25, 0.12, '#3a4a55', { at: [0, y(DEEP) - 0.2, 0] })); const palms = take(s.many(new THREE.ConeGeometry(0.05, 0.13, 6), 120, '#4f8a4a')), pr = rng(3), trees = Array.from({ length: 120 }, () => [pr(), FROM + pr() * ARC]); const tone = { green: s.tone('#5f8f4a').clone(), sand: s.tone('#ead9ab').clone(), coral: s.tone('#d97b62').clone(), pale: s.tone('#9fc4b8').clone(), white: s.tone('#f1ead6').clone(), dark: s.tone('#5a4a44').clone() };
  let film = grow('sink', 150, 120), key = '', shown = '', running = false, mine = false, left = 0, clock = 0; const now = () => film[Math.round(p.time)] || film[0], rim = (f) => { let b = 0; for (let i = 1; i < NODES; i++) if (p.how === 'sink' ? f.top[i] > f.sea - 6 : f.top[i] >= f.top[b]) b = i; return b; }, spot = (i) => (i / (NODES - 1)) * 4.2;
  const state = (f) => { const mid = f.top[0] - f.sea, r = rim(f), low = Math.min(...f.top.slice(0, r + 1)) - f.sea; if (f.top[r] - f.sea < -30) return 'a drowned bank'; if (how0() === 'sink') { if (mid > 5) return low < -6 ? 'an island with a reef around a lagoon' : 'an island with a reef at its shore'; return low < -6 ? 'a ring: an atoll' : 'a flat reef'; } if (f.top[r] - f.sea > 4) return mid < 0 ? 'a ring above the water, flooded inside' : 'a dry table of limestone, hollow in the middle'; return low < -8 ? 'a ring: an atoll' : 'a flat bank'; }, how0 = () => p.how;
  s.anchor('ring', on(() => { const f = now(), r = rim(f); return [-spot(r) * 0.7, y(f.top[r]) + 0.05, spot(r) * 0.0 - spot(r) * 0.7]; })); s.anchor('lagoon', on(() => { const f = now(), r = rim(f), i = p.how === 'sink' ? Math.round(r * (f.top[0] > 0 ? 0.8 : 0.4)) : Math.round(r * 0.35); return f.top[i] < f.sea - 6 && f.sea > -20 && [-spot(i) * 0.5, y(f.sea) + 0.02, -spot(i) * 0.86]; })); s.anchor('basalt', on(() => (p.how === 'sink' ? [0.7, y(now().rock[10]) - 0.45, 0.02] : null))); s.anchor('lime', on(() => { const f = now(), i = p.how === 'sink' ? rim(f) - 4 : 30; return f.top[i] - f.rock[i] > 60 && [spot(i), y((f.top[i] + f.rock[i]) / 2), 0.03]; })); s.anchor('peak', on(() => [0, y(now().top[0]) + 0.05, -0.05])); s.anchor('sea', on(() => [-3.4, y(now().sea), 1.6 * 0]));
  const paint = () => {
    const f = now(), col = tone.green; void col; for (let i = 0; i < NODES; i++) { const h = f.top[i], d = h - f.sea, lime = h - f.rock[i] > 1.5, c = d > 1 ? (lime ? tone.white : tone.green) : d > -14 ? (lime ? (i >= rim(f) - 6 ? tone.coral : tone.sand) : tone.sand) : lime ? tone.pale : tone.dark, R = spot(i); for (let j = 0; j <= A; j++) { const a = FROM + (j / A) * ARC, o = i * (A + 1) + j, w = 1 + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9 + 1); P.setXYZ(o, Math.sin(a) * R * (i > 6 ? w : 1), y(h) + (d > 8 && !lime ? 0.05 * Math.sin(a * 7 + i) : 0), Math.cos(a) * R * (i > 6 ? w : 1)); C.setXYZ(o, c.r, c.g, c.b); } } P.needsUpdate = C.needsUpdate = true; g.computeVertexNormals();
    [0, 1].forEach((k) => { const a = k ? FROM + ARC : FROM, sx = Math.sin(a), cz = Math.cos(a), w = 1 + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9 + 1); for (let i = 0; i < NODES; i++) { const R = spot(i) * (i > 6 ? w : 1); rockCut[k].B.setXYZ(2 * i, sx * R, y(f.rock[i]), cz * R); rockCut[k].B.setXYZ(2 * i + 1, sx * R, y(DEEP), cz * R); limeCut[k].B.setXYZ(2 * i, sx * R, y(f.top[i]), cz * R); limeCut[k].B.setXYZ(2 * i + 1, sx * R, y(f.rock[i]), cz * R); } for (const m of [rockCut[k], limeCut[k]]) { m.B.needsUpdate = true; m.geometry.computeVertexNormals(); } }); const H = y(f.sea) - y(DEEP); water.scale.y = H; water.position.y = y(DEEP) + 0.03 + H / 2; trees.forEach(([u, a], i) => { const n = Math.floor(u ** 0.6 * 40), h = f.top[n]; if (h - f.sea > 14 && h - f.rock[n] < 1.5) palms.at(i, Math.sin(a) * spot(n), y(h) + 0.06, Math.cos(a) * spot(n), 1); else palms.hide(i); }); palms.done();
  };
  return {
    root, stop() { if (!mine) running = false; }, run() { mine = true; s.set('time', 0); mine = false; running = true; left = 0; },
    update(dt) {
      const k = `${p.how}|${p.sink}|${p.swing}`; if (k !== key) { key = k; film = grow(p.how, p.sink, p.swing); shown = ''; } if (running) { left += dt * 9; if (left >= 1) { const n = Math.floor(left); left -= n; mine = true; s.set('time', Math.min(100, p.time + n)); mine = false; if (p.time >= 100) running = false; } } const z = `${key}|${Math.round(p.time)}`; if (z !== shown) { shown = z; paint(); }
      if ((clock -= dt) < 0) { clock = 0.12; const f = now(), mid = f.top[0] - f.sea; s.read('a', f.age >= 1000 ? `${fmt(f.age / 1000, 1)} million years` : `${fmt(f.age * 1000)} years`); s.read('b', Math.abs(f.sea) < 0.5 ? 'as high as today' : `${fmt(-f.sea)} m lower than today`); s.read('c', mid > 0.5 ? `${fmt(mid)} m above the water` : `${fmt(-mid)} m below the water`); s.read('d', state(f)); }
    },
    chart(ctx, w, h, c) {
      if (!film.length) film = grow(p.how, p.sink, p.swing); const f = now(), X0 = 56, lo = -400, hi = 380, both = (q) => Array.from({ length: NODES * 2 - 1 }, (_, i) => { const n = i - (NODES - 1); return [(n / (NODES - 1)) * 6, clamp(q[Math.abs(n)], lo, hi)]; }), m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: -6, xmax: 6, ymin: lo, ymax: hi, series: [{ data: [[-6, f.sea], [6, f.sea]], color: c.cold || c.muted, width: 2 }, { data: both(f.rock), color: c.muted, width: 1.6 }, { data: both(f.top), color: c.accent, width: 3 }] }); for (const v of [-300, 0, 300]) label(ctx, `${v} m`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [-4, -2, 0, 2, 4]) label(ctx, `${Math.abs(v)}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '6 km', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'surface' : 'surface with reef; thin: volcanic rock; blue: sea', X0 + 8, 26, { color: c.accent, size: 12 });
    },
  };
}
