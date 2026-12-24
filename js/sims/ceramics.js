// Stone made by people. A bowl in the kiln beside a magnified bit of its clay, a ribbon of glass that floats on liquid tin with its
// atoms in order or in disorder, and a block of concrete whose cement grows hairs of new crystals, under water as well.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export default {
  id: 'ceramics',
  label: 'A kiln cut open with a clay bowl inside, and beside it a much enlarged piece of the clay: tiny plates with water between them',
  shadow: 7,
  views: {
    home: { from: [0.7, 3.1, 9.0], at: [0.05, 1.7, 0] },
    fire: { from: [0.7, 3.1, 9.0], at: [0.05, 1.7, 0] },
    kiln: { from: [-1.5, 2.9, 5.8], at: [-1.85, 1.45, 0] },
    clay: { from: [2.2, 2.6, 5.6], at: [1.95, 1.7, 0] },
    glass: { from: [0.4, 4.2, 9.2], at: [0, 1.75, 0] },
    net: { from: [0, 3.2, 5.4], at: [0, 2.95, -0.6] },
    bath: { from: [1.6, 2.4, 5.6], at: [0.3, 0.75, 0.3] },
    cement: { from: [0.6, 3.0, 9.0], at: [0.1, 1.7, 0] },
    grains: { from: [2.0, 2.3, 5.6], at: [1.8, 1.7, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'fire', options: [{ value: 'fire', label: 'Clay in the fire' }, { value: 'glass', label: 'Sand becomes glass' }, { value: 'cement', label: 'Concrete' }] },
    temp: { label: 'Fired up to', min: 20, max: 1300, step: 10, value: 20, unit: '°C', digits: 0, when: (p) => p.mode === 'fire' },
    soda: { label: 'Soda in the sand', min: 0, max: 20, step: 1, value: 14, unit: '%', digits: 0, when: (p) => p.mode === 'glass' },
    heat: { label: 'Furnace', min: 1000, max: 1800, step: 20, value: 1500, unit: '°C', digits: 0, when: (p) => p.mode === 'glass' },
    time: { label: 'Time gone by', min: 0, max: 100, step: 1, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'cement' },
    place: { label: 'The block stands', value: 'water', options: [{ value: 'water', label: 'Under water' }, { value: 'dry', label: 'In dry, hot air' }], when: (p) => p.mode === 'cement' },
    ratio: { label: 'Water for 1 kg of cement', min: 0.35, max: 0.8, step: 0.05, value: 0.5, unit: 'kg', digits: 2, when: (p) => p.mode === 'cement' },
  },
  actions: { fire: { label: 'Heat the kiln', primary: true }, pour: 'Melt and pour', wait: 'Let time pass' },
  readouts: {
    a: { fire: 'The bowl', glass: 'The sand', cement: 'After' },
    b: { fire: 'Size, compared with wet clay', glass: 'It needs a furnace of', cement: 'The cement has reacted' },
    c: { fire: 'Empty pores', glass: 'Its building blocks', cement: 'A square centimetre carries' },
    d: { fire: 'Put into water it', glass: 'On the tin', cement: 'The concrete' },
  },
  notes: {
    bowl: { title: 'The bowl', text: 'It shrinks twice: when it dries, and again in great heat.' },
    plates: { title: 'Clay plates', text: 'Flat crystals, thousands of times smaller than drawn. Water lets them slide.' },
    quartz: { title: 'Grains of quartz', text: 'Fine sand in the clay. It keeps the piece in shape.' },
    ribbon: { title: 'A ribbon of glass', text: 'It floats on the tin as oil floats on water.' },
    tin: { title: 'Liquid tin', text: 'A metal that is still liquid when the glass is already stiff.' },
    ring: { title: 'Rings of silicon and oxygen', text: 'Each silicon atom holds on to its neighbours through oxygen atoms.' },
    block: { title: 'The block', text: 'Cement paste with sand and gravel. The paste is the glue.' },
    grain: { title: 'A grain of cement', text: 'Finely ground, burnt from limestone and clay.' },
    hairs: { title: 'New crystals', text: 'Made of cement and water. They grow into each other like felt.' },
  },
  anchors: ['pores', 'roll', 'sodium', 'felt'],
  chart: { height: 146, label: 'Size and pores of the clay against the temperature, the temperature of the glass along the bath, or the strength of concrete over time' },

  build(s) {
    const { p } = s, scenes = { fire: firing(s), glass: glassing(s), cement: setting(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, temp() { scenes.fire.stop(); }, time() { scenes.cement.stop(); } },
      act: { fire() { go('fire'); scenes.fire.run(); }, pour() { go('glass'); scenes.glass.start(); }, wait() { go('cement'); scenes.cement.run(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Colour of glowing things: dark below 500 °C, then red, orange, yellow, nearly white. */
const glow = (THREE, T, out) => { const u = clamp((T - 500) / 900, 0, 1); return out.setRGB(clamp(u * 2.4, 0, 1), clamp((u - 0.18) * 1.15, 0, 0.86), clamp((u - 0.62) * 1.5, 0, 0.55)); };

// ---------- the kiln ----------

/** What heat has done to the clay, by the highest temperature: water between the plates, bound water, how far it has grown together, melt, size, pores. */
export function baked(T) { const wet = 1 - smooth(25, 105, T), bound = 1 - smooth(420, 600, T), weld = smooth(780, 1000, T), melt = smooth(1000, 1280, T); return { wet, bound, weld, melt, size: 1 - 0.06 * (1 - wet) - 0.07 * smooth(900, 1270, T), pores: wet > 0.5 ? 0 : lerp(lerp(26, 38, 1 - bound), 1, smooth(930, 1280, T)) * smooth(0.5, 0, wet) }; }

function firing(s) {
  const { p, THREE } = s, { root, take, on } = own(s), r = rng(6), X = -1.95, brick = '#c9956b'; take(s.box(3.4, 0.28, 2.0, brick, { at: [X, 0.14, -0.3], tex: 'bricks', r: 0.02 })); take(s.box(3.4, 0.28, 2.0, brick, { at: [X, 3.0, -0.3], tex: 'bricks', r: 0.02 })); for (const k of [-1, 1]) take(s.box(0.28, 2.6, 2.0, brick, { at: [X + k * 1.56, 1.57, -0.3], tex: 'bricks', r: 0.02 })); const wall = take(s.box(2.85, 2.6, 0.2, '#b98a66', { at: [X, 1.57, -1.2], r: 0.01 })); wall.material = wall.material.clone(); const coils = [0, 1, 2, 3].map((i) => { const m = take(s.tube(Array.from({ length: 40 }, (_, k) => [X - 1.25 + (k / 39) * 2.5, 0.75 + i * 0.55 + 0.05 * Math.sin(k * 1.9), -1.06 + 0.05 * Math.cos(k * 1.9)]), 0.022, '#7a6a5e', { seg: 160 })); m.material = m.material.clone(); return m; }); take(s.box(1.9, 0.1, 1.1, '#e9dcc3', { at: [X, 0.62, -0.15], r: 0.02 })); for (const k of [-1, 1]) take(s.cyl(0.07, 0.3, '#e9dcc3', { at: [X + k * 0.75, 0.43, 0.2] })); const bowl = take(s.lathe([[0, 0.05], [0.34, 0.05], [0.36, 0], [0.42, 0], [0.45, 0.07], [0.72, 0.42], [0.84, 0.86], [0.8, 0.88], [0.74, 0.8], [0.64, 0.46], [0.4, 0.16], [0, 0.13]], '#8d8273', { seg: 64, rough: 0.8 })); bowl.position.set(X, 0.68, -0.1); bowl.material = bowl.material.clone(); const steam = take(s.many('ball', 40, 'white', { r: 0.05, opacity: 0.5, cast: false })), puffs = Array.from({ length: 40 }, () => [r.range(-0.7, 0.7), r(), r.range(-0.4, 0.4)]);
  // The magnified piece, 2.6 wide.
  const CX = 2.05, CY = 1.75, NP = 95, NW = 130, NB = 190; take(s.box(3.0, 0.1, 1.8, 'wood', { at: [CX, 0.2, 0], r: 0.02 })); const hexa = new THREE.CylinderGeometry(0.36, 0.36, 0.055, 6), plates = take(s.many(hexa, NP, 'white', { rough: 0.75 })), at = Array.from({ length: NP }, (_, i) => { const ly = i % 11, k = Math.floor(i / 11); return [(((k * 0.618 + ly * 0.37) % 1) - 0.5) * 2.5, (ly / 10 - 0.5) * 2.45 + r.range(-0.05, 0.05), r.range(-0.62, 0.62), r.range(-0.38, 0.38), r() * TAU, r.range(-0.38, 0.38), r()]; }), sand = Array.from({ length: 7 }, (_, i) => { const m = take(s.blob(r.range(0.17, 0.27), '#d9cdb8', { seed: i + 2, bump: 0.2, rough: 0.5 })); m.userData.at = [r.range(-1.05, 1.05), r.range(-1.05, 1.05), r.range(0.0, 0.55)]; return m; }), water = take(s.many('ball', NW, '#4b9fd0', { r: 0.062, cast: false, rough: 0.15 })), wAt = Array.from({ length: NW }, () => [r.range(-1.3, 1.3), r.range(-1.25, 1.25), r.range(-0.6, 0.75), r()]), tied = take(s.many('ball', NB, '#9fd0ea', { r: 0.03, cast: false })), needles = take(s.many(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), 90, '#fff6e6', { cast: false })), nAt = Array.from({ length: 90 }, () => [r.range(-1.2, 1.2), r.range(-1.15, 1.15), r.range(0.1, 0.74), r() * TAU, r() * TAU]), melt = take(s.box(2.55, 2.5, 1.35, '#c98b52', { r: 0.08, opacity: 0.35, cast: false })); melt.material = melt.material.clone(); melt.material.transparent = true;
  const raw = s.tone('#93887a').clone(), red = s.tone('#c4703f').clone(), stone = s.tone('#9c7a62').clone(), mix = raw.clone(), hot = raw.clone(), e = new THREE.Euler(), q = new THREE.Quaternion(); let running = false, mine = false, left = 0, clock = 0; const tint = (f) => mix.copy(raw).lerp(red, 1 - f.bound).lerp(stone, f.melt * 0.75);
  s.anchor('bowl', on(() => [X + 0.6 * baked(p.temp).size, 1.35, 0.35])); s.anchor('plates', on(() => [CX - 0.7, CY + 0.75, 0.8])); s.anchor('quartz', on(() => { const [x, y, z] = sand[1].userData.at; return [CX + x, CY + y, z + 0.25]; })); s.anchor('pores', on(() => [CX + 0.35, CY + 0.1, 0.8]));
  return {
    root, stop() { if (!mine) running = false; }, run() { mine = true; s.set('temp', 20); mine = false; running = true; left = 0; },
    update(dt, t) {
      if (running) { left += dt * 85; if (left >= 10) { const n = Math.floor(left / 10) * 10; left -= n; mine = true; s.set('temp', Math.min(1300, p.temp + n)); mine = false; if (p.temp >= 1300) running = false; } } const f = baked(p.temp), T = p.temp, g = f.size; tint(f); glow(THREE, T, hot); bowl.material.color.copy(mix); bowl.scale.setScalar(g); for (const m of [bowl, wall, ...coils]) { m.material.emissive?.copy(hot); m.material.emissiveIntensity = m === bowl ? 0.55 : m === wall ? 0.45 : 1.1; }
      const near = g ** 2.2; at.forEach(([x, y, z, a, b, c, n], i) => { const k = 1 - 0.1 * f.melt * n; plates.turn(i, CX + x * near, CY + y * near, z * near, [k, 1 + 0.9 * f.weld, k], q.setFromEuler(e.set(a * (1 - 0.35 * (1 - f.wet)), b, c * (1 - 0.35 * (1 - f.wet))))).tint(i, mix); }); plates.done(); for (const m of sand) { const [x, y, z] = m.userData.at; m.position.set(CX + x * near, CY + y * near, z * near); m.scale.setScalar(1 - 0.35 * f.melt); }
      const rise = smooth(45, 100, T) * (1 - smooth(100, 135, T)); wAt.forEach(([x, y, z, u], i) => { if (u > f.wet) { if (rise > 0 && u < f.wet + 0.3) water.at(i, CX + x, CY + y + ((t * 0.8 + u * 5) % 1.4), z, 0.7); else water.hide(i); } else water.at(i, CX + x * near + 0.02 * Math.sin(t * 2 + i), CY + y * near + 0.02 * Math.cos(t * 1.7 + i), z * near, 1); }); water.done(); for (let i = 0; i < NB; i++) { const [x, y, z, a, b] = at[i % NP], k = i / NB, d = 0.26, w = b + (i % 3) * 2.1; if (k > f.bound) { if (T < 640 && k < f.bound + 0.18) tied.at(i, CX + x, CY + y + 0.3 + ((t * 0.7 + k * 7) % 1.3), z + 0.2, 1); else tied.hide(i); } else tied.at(i, CX + x * near + d * Math.cos(w), CY + y * near + 0.05 - a * 0.1, z * near + d * Math.sin(w), 1); } tied.done(); const nd = smooth(1050, 1250, T); nAt.forEach(([x, y, z, a, b], i) => { if (i / 90 > nd) return needles.hide(i); needles.turn(i, CX + x * near, CY + y * near, z * near, 1, q.setFromEuler(e.set(a, 0, b))); return 0; }); needles.done(); melt.visible = f.melt > 0.01; melt.position.set(CX, CY, 0); melt.scale.setScalar(near); melt.material.opacity = 0.62 * f.melt;
      const st = T > 60 && T < 640 ? (T < 140 ? 1 : T > 440 ? 0.7 : 0) : 0; puffs.forEach(([x, u, z], i) => { const v = (u + t * 0.35) % 1; if (i / 40 > st || !running) return steam.hide(i); steam.at(i, X + x, 1.5 + v * 1.2, -0.1 + z, 0.6 + v); return 0; }); steam.done();
      if ((clock -= dt) < 0) { clock = 0.1; s.read('a', T < 60 ? 'is wet and soft' : T < 110 ? 'is drying' : T < 560 ? 'is dry and crumbly' : T < 850 ? 'has turned to pottery, still weak' : T < 1080 ? 'is hard: earthenware' : T < 1200 ? 'is growing dense' : 'is dense: stoneware'); s.read('b', `${fmt(100 * f.size)} %`); s.read('c', T < 60 ? 'full of water' : `${fmt(f.pores)} %`); s.read('d', T < 560 ? 'falls apart to mud' : f.pores > 8 ? 'stays whole and soaks it up' : 'stays whole and lets none in'); }
    },
    chart(ctx, w, h, c) {
      const X0 = 56, xs = Array.from({ length: 129 }, (_, i) => 20 + i * 10), m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 20, xmax: 1300, ymin: 0, ymax: 100, series: [{ data: xs.map((T) => [T, 100 * baked(T).size]), color: c.accent, width: 3 }, { data: xs.filter((T) => T >= 70).map((T) => [T, baked(T).pores]), color: c.warn, width: 2.4 }] }); ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(m.mx(560), 14); ctx.lineTo(m.mx(560), m.my(0)); ctx.stroke(); ctx.setLineDash([]); label(ctx, w < 520 ? 'no way back' : 'from here no way back to mud', m.mx(560) + 6, m.my(66), { color: c.muted, size: 11 }); const f = baked(p.temp); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.temp), m.my(100 * f.size), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [300, 600, 900]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, '1300 °C', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'size', m.mx(1290), m.my(74), { color: c.accent, size: 12, align: 'right' }); label(ctx, 'pores', m.mx(300), m.my(38), { color: c.warn, size: 12 });
    },
  };
}

// ---------- glass ----------

/** Temperature a furnace needs to melt the mixture, for a share of soda in percent. */
export const needed = (soda) => 1700 - 15 * soda;
/** Points of a net: middles of all triangles of neighbouring seeds, joined where two triangles share a side. Ordered seeds give a honeycomb. */
function net(seeds) {
  const tri = [], n = seeds.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (Math.hypot(seeds[i][0] - seeds[j][0], seeds[i][1] - seeds[j][1]) > 1.15) continue; for (let k = j + 1; k < n; k++) { const [ax, ay] = seeds[i], [bx, by] = seeds[j], [cx, cy] = seeds[k], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)); if (Math.abs(d) < 1e-6) continue; const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d, uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d, R = Math.hypot(ax - ux, ay - uy); if (R > 0.75 || seeds.some((s, m) => m !== i && m !== j && m !== k && Math.hypot(s[0] - ux, s[1] - uy) < R - 1e-9)) continue; tri.push({ v: [i, j, k], p: [(ax + bx + cx) / 3, (ay + by + cy) / 3] }); } } const links = []; for (let i = 0; i < tri.length; i++) for (let j = i + 1; j < tri.length; j++) if (tri[i].v.filter((q) => tri[j].v.includes(q)).length === 2) links.push([i, j]); return { nodes: tri.map((q) => q.p), links };
}

function glassing(s) {
  const { p, THREE } = s, { root, take, on } = own(s), r = rng(14), clay = '#b08a6a'; take(s.box(1.5, 1.5, 1.9, clay, { at: [-3.45, 0.85, -0.05], tex: 'bricks', r: 0.03 })); const pool = take(s.box(1.2, 0.1, 1.3, 'white', { at: [-3.4, 1.62, 0], r: 0.02 })); pool.material = pool.material.clone(); const lip = take(s.box(0.55, 0.12, 1.25, 'white', { at: [-2.6, 1.28, 0], rot: [0, 0, -0.75], r: 0.03 })); lip.material = lip.material.clone(); take(s.box(4.6, 0.2, 1.75, '#7b7f86', { at: [-0.15, 0.42, 0], r: 0.02 })); for (const k of [-1, 1]) take(s.box(4.6, 0.55, 0.12, '#7b7f86', { at: [-0.15, 0.66, k * 0.86], r: 0.02, opacity: k > 0 ? 0.25 : 1, cast: k < 0 })); for (const x of [-2.4, 2.1]) take(s.box(0.12, 0.46, 1.75, '#7b7f86', { at: [x, 0.62, 0], r: 0.02 })); take(s.box(4.4, 0.24, 1.6, '#d7dde2', { at: [-0.15, 0.62, 0], r: 0, metal: 0.9, rough: 0.12 })); for (let i = 0; i < 6; i++) take(s.cyl(0.12, 1.6, 'steel', { at: [2.45 + i * 0.32, 0.68, 0], rot: [Math.PI / 2, 0, 0] }));
  const M = 60, x0 = -2.4, x1 = 4.2, slabs = take(s.many(new THREE.BoxGeometry((x1 - x0) / M, 1, 1.36), M, 'white', { rough: 0.08 })), sandM = take(s.many('ball', 420, 'white', { r: 0.04, cast: false })), heap = Array.from({ length: 420 }, () => { const a = r() * TAU, d = Math.sqrt(r()) * 0.62, h = r() * (0.42 - d * 0.6); return [-3.4 + Math.cos(a) * d, 1.7 + Math.max(0, h), Math.sin(a) * d * 0.95, r()]; }), tones = [s.tone('#e8d6a8'), s.tone('#f4ead0'), s.tone('#cdb27c'), s.tone('#ffffff')];
  // The net of atoms on a board behind.
  const BX = 0.1, BY = 3.1, BZ = -1.5; take(s.box(3.7, 2.35, 0.08, s.c.dark ? '#26313c' : '#e6ecf0', { at: [BX, BY, BZ - 0.12], r: 0.05, cast: false })); const seeds = [[], []]; for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * 0.56, y = j * 0.485; if (Math.abs(x) > 2.4 || Math.abs(y) > 1.9) continue; const j1 = 1e-4; seeds[0].push([x + r.range(-j1, j1), y + r.range(-j1, j1)]); seeds[1].push([x + r.range(-0.2, 0.2), y + r.range(-0.2, 0.2)]); } const nets = seeds.map(net), inside = ([x, y]) => Math.abs(x) < 1.72 && Math.abs(y) < 1.04, si = take(s.many('ball', 190, '#3d6fa8', { r: 0.055, cast: false })), ox = take(s.many('ball', 280, '#d8573f', { r: 0.042, cast: false })), rods = take(s.many(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), 280, '#8d99a5', { cast: false })), na = take(s.many('ball', 40, '#8a5cc7', { r: 0.075, cast: false })), Q = new THREE.Quaternion(), Zv = new THREE.Vector3(0, 0, 1);
  let run = 20, clock = 0, key = ''; const col = new THREE.Color(), clear = s.tone('#a9d6cf').clone(), ok = () => p.heat >= needed(p.soda), tempAt = (x) => (x < 2.1 ? lerp(1100, 600, clamp((x - x0) / (2.1 - x0), 0, 1)) : lerp(600, 200, (x - 2.1) / (x1 - 2.1))), draw = (k) => { const n = nets[k], c = p.soda / 100; let a = 0, b = 0; const lost = n.nodes.map(inside), rr = rng(3); n.nodes.forEach((v, i) => { if (lost[i] && a < 190) si.at(a++, BX + v[0], BY + v[1], BZ, 1); }); n.links.forEach(([i, j]) => { if (!lost[i] || !lost[j] || b >= 280) return; const [ax, ay] = n.nodes[i], [bx, by] = n.nodes[j], broken = k === 1 && rr() < c * 1.5, mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay); ox.at(b, BX + mx + (broken ? 0.05 : 0), BY + my + (broken ? 0.05 : 0), BZ, 1); if (broken) rods.hide(b); else rods.turn(b, BX + mx, BY + my, BZ, [1, L, 1], Q.setFromAxisAngle(Zv, Math.atan2(by - ay, bx - ax) - Math.PI / 2)); b += 1; }); si.show(a); ox.show(b); rods.show(b); let m = 0; if (k === 1) seeds[1].forEach((v) => { if (inside(v) && m < 40 && rr() < c * 3) na.at(m++, BX + v[0], BY + v[1], BZ, 1); }); na.show(m); for (const o of [si, ox, rods, na]) o.done(); };
  s.anchor('ribbon', on(() => run > 4 && ok() && [0.7, 0.86, 0.66])); s.anchor('tin', on(() => [-1.0, 0.62, 0.95])); s.anchor('ring', on(() => [BX - 0.85, BY + 0.42, BZ + 0.1])); s.anchor('roll', on(() => run > 7 && ok() && [3.2, 0.95, 0.4])); s.anchor('sodium', on(() => [BX + 0.75, BY - 0.3, BZ + 0.1]));
  return {
    root, start() { run = 0; }, update(dt, t) {
      run = Math.min(30, run + dt); const good = ok(), molten = good ? smooth(0, 3.2, run) : 0.08, k = `${good && run > 2.5}|${p.soda}`; if (k !== key) { key = k; draw(good && run > 2.5 ? 1 : 0); } heap.forEach(([x, y, z, u], i) => { if (u < molten) sandM.hide(i); else sandM.at(i, x, y, z, 1).tint(i, i % 7 < p.soda / 4 ? tones[3] : tones[i % 3]); }); sandM.done(); glow(THREE, p.heat, col); pool.material.color.copy(col).multiplyScalar(0.7); pool.material.emissive?.copy(col); pool.material.emissiveIntensity = 0.8; pool.visible = true; lip.visible = good && run > 3; lip.material.color.copy(glow(THREE, 1150, col)); lip.material.emissive?.copy(col); lip.material.emissiveIntensity = 0.7;
      const front = good ? x0 + Math.max(0, run - 3.4) * 1.1 : -99; for (let i = 0; i < M; i++) { const x = lerp(x0, x1, (i + 0.5) / M); if (x > front) { slabs.hide(i); continue; } const T = tempAt(x), h = 0.07 + 0.16 * Math.exp(-(x - x0) * 1.7) + 0.01 * Math.sin(x * 5 - t * 3) * Math.exp(-(x - x0) * 1.2), y = x < 2.1 ? 0.745 : lerp(0.745, 0.81, clamp((x - 2.1) * 4, 0, 1)); glow(THREE, T + 150, col); const w = smooth(620, 900, T); slabs.turn(i, x, y + h / 2, 0, [1, h, 1], Q.identity()).tint(i, col.lerp(clear, 1 - w)); } slabs.done();
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', !good ? 'only bakes together' : run < 3 ? 'is melting' : 'has melted'); s.read('b', `about ${fmt(needed(p.soda))} °C`); s.read('c', good && run > 2.5 ? 'stand in disorder, a glass' : 'stand in order, crystals'); s.read('d', !good || run < 4 ? 'there is nothing yet' : run < 8.4 ? 'it spreads out flat' : 'it leaves as a cold pane'); }
    },
    chart(ctx, w, h, c) {
      const X0 = 66, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 20, ymin: 900, ymax: 1800, series: [{ data: Array.from({ length: 21 }, (_, i) => [i, needed(i)]), color: c.accent, width: 3 }, { data: [[0, p.heat], [20, p.heat]], color: c.hot, width: 1.6, dash: [5, 4] }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.soda), m.my(p.heat), 5.5, 0, TAU); ctx.fill(); for (const v of [900, 1350, 1800]) label(ctx, `${v} °C`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 5, 10, 15]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '20 % soda' : '20 % soda in the mixture', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'needed' : 'furnace needed to melt it', X0 + 8, m.my(1040), { color: c.accent, size: 12 });
    },
  };
}

// ---------- cement ----------

const HOURS = 8760;
/** Hours gone by for a position of the time slider: 0 is one hour, 100 is one year, in equal steps of a power. */
export const hoursAt = (t) => HOURS ** (t / 100);
/** Share of the cement that has reacted after some hours; in dry air it stops after about a day and a half. */
export const reacted = (hours, dry) => { const d = (dry ? 36 * (1 - Math.exp(-hours / 36)) : hours) / 24; return hours <= 3 ? 0.01 * (hours / 3) : 0.92 * (1 - Math.exp(-0.36 * Math.max(0, d - 0.12) ** 0.55)); };
/** Strength in newtons for a square millimetre: the denser the new crystals fill the space, the stronger. */
export const strength = (a, ratio) => { const x = (0.68 * a) / (0.32 * a + ratio); return 110 * x ** 3; };

function setting(s) {
  const { p, THREE } = s, { root, take, on } = own(s), r = rng(31), X = -1.95; take(s.box(3.2, 0.12, 2.2, 'wood', { at: [X, 0.06, 0], r: 0.02 })); const tank = take(s.group(s.box(2.8, 1.9, 1.8, 'glass', { at: [0, 0.95, 0], opacity: 0.13, cast: false, r: 0.02 }), s.box(2.72, 1.6, 1.72, '#4b9fd0', { at: [0, 0.82, 0], opacity: 0.32, cast: false, r: 0 }))); tank.position.set(X, 0.12, 0); const block = take(s.box(1.25, 1.25, 1.25, '#8f8f8a', { at: [X, 0.78, 0], r: 0.03, tex: 'concrete' })); block.material = block.material.clone(); const gravel = take(s.many('ball', 26, '#6f6a62', { r: 0.1 })); for (let i = 0; i < 26; i++) gravel.at(i, X + r.range(-0.52, 0.52), 0.78 + r.range(-0.52, 0.52), 0.58 + r.range(-0.02, 0.02), r.range(0.45, 1.05)); gravel.done(); const sunny = take(s.group(s.ball(0.3, 'sun', { at: [X + 1.2, 3.15, -0.6], glow: 0.9 }))); const push = s.arrow('hot', { r: 0.07 }); root.add(push);
  const CX = 1.95, CY = 1.75; take(s.box(3.1, 2.9, 0.1, s.c.dark ? '#1d4256' : '#bfe0ec', { at: [CX, CY, -0.75], r: 0.05, cast: false })); const spots = [], tries = 900; for (let i = 0; i < tries && spots.length < 15; i++) { const q = r.range(0.2, 0.42), a = [r.range(-1.28, 1.28), r.range(-1.2, 1.2), r.range(-0.35, 0.2), q]; if (spots.every((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > a[3] + b[3] + 0.12)) spots.push(a); } const cores = spots.map(([x, y, z, q], i) => take(s.blob(q, '#7d7f83', { seed: i + 4, bump: 0.22, rough: 0.85, at: [CX + x, CY + y, z] }))), NH = 1500, hair = take(s.many(new THREE.ConeGeometry(0.017, 1, 5).translate(0, 0.5, 0), NH, 'white', { cast: false, rough: 0.6 })), hAt = Array.from({ length: NH }, (_, i) => { const k = i % spots.length, a = r() * TAU, b = Math.acos(r.range(-0.55, 1)); return [k, Math.cos(a) * Math.sin(b), Math.sin(a) * Math.sin(b), Math.cos(b) * 0.7, r.range(0.55, 1.25), r()]; }), limes = take(s.many(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 6), 18, '#f7f3e4', { cast: false })), lAt = Array.from({ length: 18 }, () => [r.range(-1.3, 1.3), r.range(-1.2, 1.2), r.range(0, 0.35), r() * TAU, r() * TAU]), drops = take(s.many('ball', 120, '#4b9fd0', { r: 0.045, cast: false, opacity: 0.8 })), dAt = Array.from({ length: 120 }, () => [r.range(-1.4, 1.4), r.range(-1.3, 1.3), r.range(0.05, 0.45), r()]);
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Euler(), wetC = s.tone('#6f716f').clone(), dryC = s.tone('#b9b6ae').clone(), h1 = s.tone('#e9e2cf').clone(), h2 = s.tone('#cfd6c4').clone(); let running = false, mine = false, left = 0, clock = 0, key = '', shown = 0; const now = () => reacted(hoursAt(p.time), p.place === 'dry');
  s.anchor('block', on(() => [X + 0.2, 1.42, 0.62])); s.anchor('grain', on(() => [CX + spots[2][0], CY + spots[2][1], spots[2][2] + spots[2][3]])); s.anchor('hairs', on(() => now() > 0.12 && [CX + spots[4][0] + spots[4][3], CY + spots[4][1] + spots[4][3] * 0.8, 0.3])); s.anchor('felt', on(() => [CX + 0.05, CY + 0.05, 0.45])); const span = (h) => (h < 1.5 ? '1 hour' : h < 48 ? `${fmt(h)} hours` : h < 24 * 60 ? `${fmt(h / 24)} days` : h < 8700 ? `${fmt(h / 730)} months` : '1 year');
  return {
    root, stop() { if (!mine) running = false; }, run() { mine = true; s.set('time', 0); mine = false; running = true; left = 0; },
    update(dt, t) {
      if (running) { left += dt * 9; if (left >= 1) { const n = Math.floor(left); left -= n; mine = true; s.set('time', Math.min(100, p.time + n)); mine = false; if (p.time >= 100) running = false; } } const a = now(), hrs = hoursAt(p.time), dry = p.place === 'dry', f = strength(a, p.ratio); tank.visible = !dry; sunny.visible = dry; block.material.color.copy(wetC).lerp(dryC, dry ? smooth(5, 60, hrs) : 0.35 * smooth(5, 100, hrs)); const L = clamp(f / 60, 0, 1) * 1.05; push.visible = f > 0.8 && !!dry; if (push.visible) push.set([X, 1.5 + 0.25 + L, 0], [X, 1.46, 0]); if (!dry) { push.visible = f > 0.8; if (push.visible) push.set([X, 2.35 + L * 0.9, 0], [X, 1.46, 0]); }
      if (`${p.time}|${p.place}|${p.ratio}` !== key) { key = `${p.time}|${p.place}|${p.ratio}`; const len = 0.62 * a ** 0.75; hAt.forEach(([k, x, y, z, m, u], i) => { if (u > 0.15 + a * 1.25) { hair.hide(i); return; } const [cx, cy, cz, R] = spots[k], q0 = R * (1 - 0.16 * a) * 0.92, w = clamp(len * m, 0.001, 0.62); v.set(x, y, z).normalize(); q.setFromUnitVectors(up, v); hair.turn(i, CX + cx + v.x * q0, CY + cy + v.y * q0, cz + v.z * q0, [1 + a, w, 1 + a], q).tint(i, i % 3 ? h1 : h2); }); hair.done(); cores.forEach((m) => m.scale.setScalar(1 - 0.2 * a)); lAt.forEach(([x, y, z, b, d], i) => { if (i / 18 > a * 1.1 - 0.12) limes.hide(i); else limes.turn(i, CX + x, CY + y, z, 1, q.setFromEuler(e.set(b, 0, d))); }); limes.done(); shown = clamp((p.ratio - 0.3 - 0.28 * a) / 0.5, 0, 1) * (dry ? 1 - smooth(10, 70, hrs) : 1); } dAt.forEach(([x, y, z, u], i) => { if (u > 0.12 + shown) drops.hide(i); else drops.at(i, CX + x + 0.03 * Math.sin(t + i), CY + y + 0.03 * Math.cos(t * 1.2 + i), z, 1); }); drops.done();
      if ((clock -= dt) < 0) { clock = 0.12; const kg = f * 10.2; s.read('a', span(hrs)); s.read('b', `${fmt(100 * a)} %`); s.read('c', kg < 2 ? 'nothing yet' : `about ${fmt(kg < 20 ? kg : Math.round(kg / 5) * 5)} kg`); s.read('d', hrs < 3.2 ? 'is a stiff mud' : f < 1 ? 'is setting' : dry && hrs > 72 ? 'has dried out and gains no more' : f < 25 ? (hrs > 2000 ? 'is hard, but weak' : 'is hardening') : 'is hard'); }
    },
    chart(ctx, w, h, c) {
      const X0 = 60, line = (dry) => Array.from({ length: 101 }, (_, i) => [i, strength(reacted(hoursAt(i), dry), p.ratio) * 10.2]), m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 100, ymin: 0, ymax: 1050, series: [{ data: line(p.place !== 'dry'), color: c.muted, width: 1.6, dash: [5, 4] }, { data: line(p.place === 'dry'), color: c.accent, width: 3 }] }), y = strength(now(), p.ratio) * 10.2; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.time), m.my(Math.min(1050, y)), 5.5, 0, TAU); ctx.fill(); for (const v2 of [0, 500, 1000]) label(ctx, `${v2} kg`, X0 - 8, m.my(v2) + 4, { color: c.muted, size: 11, align: 'right' }); const tick = (hrs, z) => label(ctx, z, m.mx((100 * Math.log(hrs)) / Math.log(HOURS)), h - 9, { color: c.muted, size: 11, align: 'center' }); tick(24, '1 day'); tick(168, w < 520 ? '' : '1 week'); tick(672, '28 days'); label(ctx, '1 year', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'strength' : `strength ${p.place === 'dry' ? 'in dry air; dashed: under water' : 'under water; dashed: in dry air'}`, X0 + 8, 26, { color: c.accent, size: 12 });
    },
  };
}
