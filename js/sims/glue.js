// Why things stick. A drop on four surfaces next to a cut through the hills and valleys that the glue has to fill, small
// molecules between two plates that link up into chains once water starts them, and a sticky note that is peeled off its balls.
import { fmt, clamp, lerp, plot, label } from '../kit.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
/** A mesh whose corners are moved every frame. */
const live = (s, count, faces, colour, look) => { const g = new s.THREE.BufferGeometry(); g.setAttribute('position', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('normal', new s.THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setIndex(faces); const m = s.mesh(g, colour, { side: 'double', ...look }); m.frustumCulled = false; m.done = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.at = (i, x, y, z) => g.attributes.position.setXYZ(i, x, y, z); return m; };

export default {
  id: 'glue',
  label: 'A drop of glue on a tile, and beside it a cut through the rough surface, enlarged: the glue creeps down into the valleys',
  shadow: 6,
  views: {
    home: { from: [0.4, 3.2, 8.9], at: [0.15, 1.55, 0] },
    wet: { from: [0.4, 3.2, 8.9], at: [0.15, 1.55, 0] },
    drop: { from: [-2.6, 2.3, 4.6], at: [-2.75, 1.0, 0] },
    valley: { from: [1.5, 2.7, 6.9], at: [1.45, 1.6, 0] },
    set: { from: [0.4, 2.7, 8.0], at: [0, 1.35, 0] },
    chain: { from: [-0.6, 2.1, 5.0], at: [-0.7, 1.35, 0] },
    note: { from: [1.0, 2.3, 8.6], at: [0.0, 1.55, 0] },
    front: { from: [1.9, 1.5, 6.0], at: [-0.6, 1.15, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'wet', options: [{ value: 'wet', label: 'Glue on a surface' }, { value: 'set', label: 'Superglue sets' }, { value: 'note', label: 'A sticky note' }] },
    base: { label: 'The glue lies on', value: 'glass', options: [{ value: 'glass', label: 'Clean glass' }, { value: 'acrylic', label: 'Acrylic glass' }, { value: 'bag', label: 'A plastic bag' }, { value: 'teflon', label: 'A non-stick pan' }], when: (p) => p.mode === 'wet' },
    grease: { label: 'A trace of grease on it', value: false, when: (p) => p.mode === 'wet' },
    wait: { label: 'Time to creep in', min: 0, max: 60, step: 1, value: 40, unit: 's', digits: 0, when: (p) => p.mode === 'wet' },
    water: { label: 'Specks of water on the plates', min: 0, max: 30, step: 1, value: 14, digits: 0, when: (p) => p.mode === 'set' },
    thick: { label: 'Thickness of the layer', min: 1, max: 5, step: 0.5, value: 2, format: (v) => (v <= 1 ? 'a thin film' : `${v} times as thick`), when: (p) => p.mode === 'set' },
    kind: { label: 'Under the paper', value: 'balls', options: [{ value: 'balls', label: 'Small balls' }, { value: 'film', label: 'A smooth film' }], when: (p) => p.mode === 'note' },
    angle: { label: 'Pulled at an angle of', min: 20, max: 170, step: 5, value: 90, unit: '°', digits: 0, when: (p) => p.mode === 'note' },
    uses: { label: 'Times it was stuck on before', min: 0, max: 40, step: 1, value: 0, digits: 0, when: (p) => p.mode === 'note' },
  },
  actions: { pull: { label: 'Pull the plate off', primary: true }, press: 'Press on superglue', peel: 'Peel the note off', again: 'Start again' },
  readouts: {
    a: { wet: 'The edge of the drop rises at', set: 'Molecules in chains', note: 'Paper that touches' },
    b: { wet: 'Glue touches', set: 'Average chain', note: 'Pull needed' },
    c: { wet: 'To part one square metre', set: 'Time since the start', note: 'State' },
    d: { wet: 'Compared with clean glass', set: 'The glue is', note: 'It leaves behind' },
  },
  notes: {
    drop: { title: 'A drop on the surface', text: 'The flatter it lies, the more the surface attracts it. A tall drop holds on to itself instead.' },
    valley: { title: 'A valley', text: 'Even polished surfaces are full of them. Where air stays in, nothing holds.' },
    plate: { title: 'The plate on top', text: 'It is pulled up until the bond gives way.' },
    speck: { title: 'A speck of water', text: 'Nearly every surface carries a thin film of water from the air. It is enough to start a chain.' },
    molecule: { title: 'A glue molecule', text: 'Alone it can move freely: the glue is liquid. It has one place where others can hook on.' },
    ball: { title: 'A ball of soft plastic', text: 'About as wide as a hair. Between the balls the paper touches nothing.' },
    edge: { title: 'The edge', text: 'Only this narrow line has to be torn at any moment. That is why peeling is so easy.' },
  },
  anchors: ['pocket', 'middle', 'paper', 'gap'],
  chart: { height: 146, label: 'How much of the surface the glue touches over time, how many molecules are in chains, or the pull at each angle' },

  build(s) {
    const { p } = s, scenes = { wet: spread(s), set: chains(s), note: sticky(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        pull() { go('wet'); scenes.wet.pull(); }, press() { go('set'); scenes.set.start(); }, peel() { go('note'); scenes.note.peel(); },
        again() { for (const [k, v] of Object.entries({ base: 'glass', grease: false, wait: 40, water: 14, thick: 2, kind: 'balls', angle: 90, uses: 0 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a drop and a rough surface ----------

// Surface energies in thousandths of a joule per square metre. The glue is a typical epoxy resin; clean glass is so high that
// the glue spreads completely, whatever the exact number.
const GLUE = 44.5, SOLID = { glass: 1000, acrylic: 37.5, bag: 31.6, teflon: 19.4 }, GREASE = 24.8, NAME = { glass: '#b8d3d8', acrylic: '#d8dee6', bag: '#e9e4d6', teflon: '#4a4d52' };
/** Edge of the drop (degrees) and the energy to part glue and surface, from the energies of both (rule of Girifalco and Good). */
export function meet(p) { const solid = p.grease ? Math.min(GREASE, SOLID[p.base]) : SOLID[p.base], cos = Math.min(1, 2 * Math.sqrt(solid / GLUE) - 1); return { cos, deg: Math.acos(cos) / RAD, work: GLUE * (1 + cos) }; }
/** Share of the surface that the glue touches after `t` seconds: it is drawn into the valleys the faster, the flatter it wets. */
export const touch = (p, t = p.wait) => { const { cos } = meet(p); return 0.18 + 0.82 * cos * (1 - Math.exp((-t * cos ** 1.5) / 11)); };
const hold = (p) => meet(p).work * touch(p), BEST = 2 * GLUE * (0.18 + 0.82 * (1 - Math.exp(-40 / 11)));

function spread(s) {
  const { p, THREE } = s, { root, take, on } = own(s), DX = -2.75, SX = 1.45, D = 1.5, L = 4.6, N = 184; root.add(s.ground(0));
  take(s.box(2.5, 0.14, 2.3, 'wood', { at: [DX, 0.55, 0], r: 0.03 })); for (const [x, z] of [[-1, -0.9], [1, -0.9], [1, 0.9], [-1, 0.9]]) take(s.cyl(0.07, 0.5, 'wood'), DX + x, 0.25, z); const tile = take(s.box(1.9, 0.12, 1.8, '#ffffff', { at: [DX, 0.68, 0], r: 0.03, rough: 0.25 })); tile.material = tile.material.clone();
  const K = 28, SEG = 40, faces = []; for (let i = 0; i < K; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + ((j + 1) % SEG); faces.push(a, a + SEG, b, b, a + SEG, b + SEG); } const drop = take(live(s, (K + 1) * SEG, faces, '#e0a63a', { rough: 0.12, opacity: 0.88 })); drop.position.set(DX, 0.742, 0);
  // Cut through the surface: hills and valleys, the glue above them and a plate on top.
  const rand = s.rng(11), hills = Array.from({ length: N + 1 }, (_, i) => { const x = (i / N) * L; return 0.62 + 0.2 * Math.sin(x * 4.6 + 0.4) + 0.13 * Math.sin(x * 7.9 + 2.1) + 0.07 * Math.sin(x * 13.7) + 0.02 * (rand() - 0.5); }), top0 = Math.max(...hills);
  const strip = (colour, look) => { const f = []; for (let i = 0; i < N; i++) { f.push(i, i + 1, N + 1 + i, i + 1, N + 2 + i, N + 1 + i); const a = 2 * (N + 1) + i, b = 3 * (N + 1) + i; f.push(a, b, a + 1, a + 1, b, b + 1); } return take(live(s, 4 * (N + 1), f, colour, look)); }; // front face, then the skin that runs back
  const solid = strip('#ffffff', { rough: 0.35 }); solid.material = solid.material.clone(); solid.position.set(SX - L / 2, 0.5, 0); const glue = strip('#e0a63a', { rough: 0.15, opacity: 0.9 }); glue.position.copy(solid.position); const air = strip('#eef6fa', { rough: 0.9, cast: false }); air.position.copy(solid.position); take(s.box(L + 0.5, 0.36, D + 0.4, 'wood', { at: [SX, 0.31, 0], r: 0.03 })); take(s.box(L + 0.2, 0.14, D + 0.2, 'darkwood', { at: [SX, 0.07, 0] }));
  const plate = take(s.group(s.box(L, 0.26, D, 'steel', { r: 0.02 }), s.ring(0.17, 0.045, 'iron', { at: [0, 0.3, 0] })), SX, 1.85, 0), up = s.arrow('hot', { r: 0.06 }); take(up); const BASE = 1.55; for (let i = 0; i <= N; i++) { const x = (i / N) * L; solid.at(i, x, 0, D / 2); solid.at(N + 1 + i, x, hills[i], D / 2); solid.at(2 * (N + 1) + i, x, hills[i], D / 2); solid.at(3 * (N + 1) + i, x, hills[i], -D / 2); } solid.done();
  const rest = take(s.box(L, 0.28, D - 0.02, '#e0a63a', { rough: 0.3, opacity: 0.9, r: 0 }), SX, 2, 0); rest.visible = false;
  s.label('a drop', on(() => [DX, 0.2, 1.1]), { side: 'bottom' }); s.label('the surface, much enlarged', on(() => [SX, 0.05, 1.0]), { side: 'bottom' });
  // Valleys: the stretch between two hilltops.
  const peaks = [0]; for (let i = 2; i < N - 1; i++) if (hills[i] > hills[i - 1] && hills[i] >= hills[i + 1] && i - peaks.at(-1) > 6) peaks.push(i); peaks.push(N); let low = hills.slice(), pocket = [SX, 1.2, 0.8], deepest = [SX, 1.0, 0.8];
  const front = (share) => { low = hills.slice(); let worst = 0; for (let k = 0; k < peaks.length - 1; k++) { const a = peaks[k], b = peaks[k + 1], bed = Math.min(...hills.slice(a, b + 1)), rim = Math.min(hills[a], hills[b]), y = lerp(rim, bed - 0.02, clamp((share - 0.1) / 0.88, 0, 1) ** 0.8); let l = -1, r = -1; for (let i = a; i <= b; i++) if (hills[i] < y) { if (l < 0) l = i; r = i; } if (l < 0) continue; const half = (r - l + 1) / 2, sag = 0.12 * Math.min(1, half / 10) * (1 - meet(p).cos); for (let i = l; i <= r; i++) { const u = (i - (l + r) / 2) / (half + 0.01); low[i] = Math.max(hills[i], y - sag * (1 - u * u)); } const size = (r - l) * (y - bed); if (size > worst) { worst = size; const m = hills.indexOf(bed); pocket = [SX - L / 2 + (m / N) * L, 0.5 + (bed + y) / 2, D / 2]; } } };
  s.anchor('drop', on(() => [DX + 0.35, 1.0, 0.45])); s.anchor('valley', on(() => { const m = hills.indexOf(Math.min(...hills.slice(20, N - 20))); deepest = [SX - L / 2 + (m / N) * L, 0.5 + hills[m] + 0.05, D / 2]; return deepest; })); s.anchor('pocket', on(() => pocket)); s.anchor('plate', on(() => [SX + 0.9, plate.position.y + 0.15, 0.5])); s.keepClear(on(() => [SX - L / 2, 1.7, 0.8]), on(() => [SX + L / 2, 0.6, 0.8]));
  let deg = 0, share = 0.2, lift = 0, state = 'held', force = 0, clock = 0, off = 0, key = '';
  const shape = (angle, spreadOut) => { // a cap of fixed volume that meets the tile at this angle
    const a = Math.max(angle, 6) * RAD, V = 0.62, h1 = 1 - Math.cos(a), R = Math.cbrt(V / ((Math.PI * h1 * h1 * (2 + Math.cos(a))) / 3)), RR = Math.min(R, 0.86 / Math.sin(Math.min(a, Math.PI / 2))) * spreadOut; for (let i = 0; i <= K; i++) { const q = (i / K) * a; for (let j = 0; j < SEG; j++) { const f = (j / SEG) * TAU; drop.at(i * SEG + j, Math.sin(q) * RR * Math.cos(f), (Math.cos(q) - Math.cos(a)) * RR, Math.sin(q) * RR * Math.sin(f)); } } drop.done(); };
  return {
    root, start() { state = 'held'; lift = force = off = 0; }, pull() { state = 'pull'; force = lift = off = 0; share = touch(p); },
    update(dt) {
      const k = `${p.base}|${p.grease}|${p.wait}`; if (k !== key) { key = k; state = 'held'; lift = force = off = 0; } const m = meet(p), want = touch(p); deg += (m.deg - deg) * Math.min(1, dt * 2.5); share += (want - share) * Math.min(1, dt * 1.6); tile.material.color.set(NAME[p.base]); solid.material.color.set(NAME[p.base]); if (p.grease) { const g = s.tone('#b59a4a'); tile.material.color.lerp(g, 0.3); solid.material.color.lerp(g, 0.3); } shape(deg, 1); front(share);
      // The plate is pulled ever harder until the bond gives; then it goes up, with the glue or without it.
      const limit = hold(p); if (state === 'pull') { force += dt * 32; if (force >= limit) state = 'off'; } if (state === 'off') { off += dt; lift = Math.min(0.8, off * 1.4); } const torn = m.work > 80 && share > 0.75; // a surface that attracts strongly keeps its share: the glue itself tears
      plate.position.y = 0.5 + BASE + 0.13 + lift; for (let i = 0; i <= N; i++) { const x = (i / N) * L, mid = 0.5 * (top0 + BASE) + 0.05 * Math.sin(i * 0.9) + 0.03 * Math.sin(i * 2.3), split = lift > 0 && torn; const bot = low[i] + (lift > 0 && !torn ? lift : 0), up2 = split ? mid : BASE + (lift > 0 ? lift : 0); glue.at(i, x, bot, D / 2 - 0.004); glue.at(N + 1 + i, x, up2, D / 2 - 0.004); glue.at(2 * (N + 1) + i, x, split ? mid : bot, D / 2 - 0.004); glue.at(3 * (N + 1) + i, x, split ? mid : bot, -D / 2);   air.at(i, x, hills[i], D / 2 - 0.002); air.at(N + 1 + i, x, low[i], D / 2 - 0.002); air.at(2 * (N + 1) + i, x, hills[i], D / 2 - 0.002); air.at(3 * (N + 1) + i, x, hills[i], D / 2 - 0.002); } glue.done(); air.done(); air.visible = lift === 0; rest.visible = lift > 0 && torn; rest.position.y = 0.5 + BASE + lift - 0.14;
      up.dir([SX, plate.position.y + 0.5, 0], [0, 1, 0], state === 'pull' ? force * 0.014 : 0);
      if ((clock -= dt) < 0) { clock = 0.12; const part = hold(p); s.read('a', deg < 6 ? 'zero, it spreads out' : `${fmt(deg)}°`); s.read('b', `${fmt(100 * share)} % of the surface`); s.read('c', state === 'pull' ? `pulled with ${fmt(force)} so far` : `about ${fmt(part)} thousandths of a joule`); s.read('d', `${fmt((100 * part) / BEST)} %${state === 'off' ? (torn ? ', and the glue itself tore' : ', and it came off clean') : ''}`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, ts = Array.from({ length: 61 }, (_, i) => i), rows = Object.keys(SOLID).map((k) => [k, { ...p, base: k, grease: p.grease && k === p.base }]), m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: 112, series: rows.map(([k, q]) => ({ data: ts.map((t) => [t, 100 * touch(q, t)]), color: k === p.base ? c.accent : c.faint, width: k === p.base ? 3 : 1.6 })) });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.wait), m.my(100 * touch(p)), 5, 0, TAU); ctx.fill(); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 20, 40]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '60 s' : '60 seconds', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); const names = { glass: 'glass', acrylic: 'acrylic', bag: 'bag', teflon: 'pan' }; rows.forEach(([k, q]) => label(ctx, names[k], w - 26, m.my(100 * touch(q, 58)) - 5, { color: k === p.base ? c.accent : c.muted, size: 11, align: 'right' })); label(ctx, 'touching', X + 8, 24, { color: c.muted, size: 11 });
    },
  };
}

// ---------- superglue ----------

const MANY = 420, WIDE = 5.6, DEEP = 1.5, REACH = 0.36;
/** Molecules between two plates. Water specks on the plates start chains; the open end of each chain takes in the nearest free one. */
export function layer(rand, height) {
  const at = Array.from({ length: MANY }, () => [rand.range(-WIDE / 2, WIDE / 2), rand.range(0.06, height - 0.06), rand.range(-DEEP / 2, DEEP / 2)]), chain = new Int16Array(MANY).fill(-1), ends = [], links = [], b = { at, chain, ends, links, linked: 0, time: 0 };
  b.seed = (specks) => { for (const sp of specks) ends.push({ at: sp, n: 0, last: -1, id: ends.length, wait: 0, stuck: 0 }); };
  // Always in steps of a twentieth of a second, so that a fast screen and a slow one give the same times.
  let left = 0; b.step = (dt) => { for (left = Math.min(left + dt, 1); left > 0.0499; left -= 0.05) once(0.05); };
  const once = (dt, rate = 9) => { b.time += dt; const jig = Math.sqrt(dt) * 0.42; for (let i = 0; i < MANY; i++) { if (chain[i] >= 0) continue; const q = at[i]; for (let k = 0; k < 3; k++) q[k] += (rand() - 0.5) * 2 * jig; q[0] = clamp(q[0], -WIDE / 2, WIDE / 2); q[1] = clamp(q[1], 0.06, height - 0.06); q[2] = clamp(q[2], -DEEP / 2, DEEP / 2); }
    for (const e of ends) { e.wait -= dt * rate; if (e.wait > 0) continue; let best = -1, d2 = REACH * REACH; for (let i = 0; i < MANY; i++) if (chain[i] < 0) { const dx = at[i][0] - e.at[0], dy = at[i][1] - e.at[1], dz = at[i][2] - e.at[2], q = dx * dx + dy * dy + dz * dz; if (q < d2) { d2 = q; best = i; } } if (best < 0) { e.wait = 0.4; continue; } chain[best] = e.id; links.push([e.last, best, e.id]); e.at = at[best]; e.last = best; e.n += 1; b.linked += 1; e.wait = 1; } };
  return b;
}
const heightOf = (thick) => 0.32 + 0.42 * thick;

function chains(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Y0 = 0.62; root.add(s.ground(0)); take(s.box(WIDE + 0.7, 0.4, DEEP + 0.6, '#8fb0b8', { at: [0, Y0 - 0.24, 0], r: 0.03, rough: 0.25 })); take(s.box(WIDE + 1.1, 0.16, DEEP + 1.0, 'darkwood', { at: [0, 0.08, 0] })); const lid = take(s.box(WIDE + 0.7, 0.22, DEEP + 0.6, '#a9cbd2', { r: 0.03, opacity: 0.4, rough: 0.15 }));
  const film = take(s.box(1, 1, 1, '#e9d28a', { opacity: 0.16, rough: 0.2, r: 0, cast: false })), balls = take(s.many('ball', MANY, 'white', { r: 0.075 })), rods = take(s.many(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), MANY, 'white', { cast: false })), wet = take(s.many('ball', 30, 'cold', { r: 0.11, cast: false })), tips = take(s.many('ball', 30, 'hot', { r: 0.115, cast: false }));
  const free = s.tone('#c9c3b4'), tint = Array.from({ length: 30 }, (_, i) => new THREE.Color().setHSL((i * 0.381966 + 0.05) % 1, 0.5, s.c.dark ? 0.62 : 0.45)), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), q = new THREE.Quaternion();
  let b = null, seen = [], key = '', specks = [], hist = [], clock = 0, sound = 0, done = -1; const load = () => { const rand = s.rng(17), H = heightOf(p.thick); b = layer(rand, H); specks = Array.from({ length: Math.round(p.water) }, (_, i) => [rand.range(-WIDE / 2 + 0.2, WIDE / 2 - 0.2), i % 2 ? H - 0.02 : 0.02, rand.range(-DEEP / 2 + 0.1, DEEP / 2 - 0.1)]); b.seed(specks); seen = b.at.map((v) => v.slice()); hist = []; done = -1; for (let i = 0; i < 30; i++) { if (i < specks.length) wet.at(i, specks[i][0], Y0 + specks[i][1] * 0.98, specks[i][2]); else wet.hide(i); } wet.done(); lid.position.set(0, Y0 + H + 0.11, 0); film.scale.set(WIDE + 0.2, H, DEEP + 0.2); film.position.set(0, Y0 + H / 2 - 0.02, 0); };
  const near = () => { let m = 0; for (const e of b.ends) if (e.n > (b.ends[m]?.n ?? 0) && e.at[2] > -0.2) m = e.id; return b.ends[m]; };
  s.keepClear(on(() => [-WIDE / 2 + 0.6, Y0 + heightOf(p.thick) - 0.1, 0.7]), on(() => [WIDE / 2 - 0.6, Y0, 0.7]));
  s.anchor('speck', on(() => { const i = specks.findIndex((v) => v[2] > 0.2); return i >= 0 && [specks[i][0], Y0 + specks[i][1], specks[i][2]]; })); s.anchor('molecule', on(() => { const i = b?.at.findIndex((v, k) => v[2] > 0.45 && b.chain[k] < 0 && Math.abs(v[0] - 1.2) < 1.2) ?? -1; return i >= 0 ? [b.at[i][0], Y0 + b.at[i][1], b.at[i][2]] : [1.2, Y0 + 0.4, DEEP / 2]; })); s.anchor('middle', on(() => [0.4, Y0 + heightOf(p.thick) / 2, DEEP / 2])); s.anchor('gap', on(() => { const e = b?.ends.length && near(); return e ? [e.at[0], Y0 + e.at[1], e.at[2]] : [0, Y0 + 0.4, 0.7]; }));
  return {
    root, start() { load(); },
    update(dt) {
      const k = `${Math.round(p.water)}|${p.thick}`; if (k !== key) { key = k; load(); } b.step(dt); const part = b.linked / MANY; if (done < 0 && part >= 0.9) done = b.time; void sound; const soft = Math.min(1, dt * 18); seen.forEach((v, i) => { for (let k = 0; k < 3; k++) v[k] += (b.at[i][k] - v[k]) * soft; });
      for (let i = 0; i < MANY; i++) { const [x, y, z] = seen[i]; balls.at(i, x, Y0 + y, z).tint(i, b.chain[i] < 0 ? free : tint[b.chain[i] % 30]); } balls.done(); b.links.forEach(([from, to, id], i) => { const A = from < 0 ? specks[id] : seen[from], B = seen[to]; d.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const len = d.length() || 1e-6; q.setFromUnitVectors(up, d.divideScalar(len)); rods.turn(i, (A[0] + B[0]) / 2, Y0 + (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, [1, len, 1], q).tint(i, tint[id % 30]); }); rods.show(b.links.length).done(); for (let i = 0; i < 30; i++) { const e = b.ends[i]; if (e && part < 0.985) { const v = e.last < 0 ? e.at : seen[e.last]; tips.at(i, v[0], Y0 + v[1], v[2]); } else tips.hide(i); } tips.done();
      if ((clock -= dt) < 0) { clock = 0.12; if (!hist.length || b.time - hist.at(-1)[0] > 0.1) hist.push([b.time, 100 * part]); const n = b.ends.filter((e) => e.n > 0).length; s.read('a', `${fmt(100 * part)} %`); s.read('b', n ? `${fmt(b.linked / n)} molecules` : 'there are none'); s.read('c', `${fmt(Math.min(b.time, 999), b.time < 10 ? 1 : 0)} s${done > 0 ? `, hard after ${fmt(done, 1)} s` : ''}`); s.read('d', part < 0.02 ? 'liquid' : part < 0.55 ? 'getting thicker' : part < 0.9 ? 'like toffee' : 'hard'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 0, xmax: 20, ymin: 0, ymax: 100, series: [{ data: [[0, 90], [20, 90]], color: c.muted, width: 1.2, dash: [4, 4] }, { data: hist.filter((v) => v[0] <= 20), color: c.accent, width: 3 }] }); for (const v of [0, 50, 100]) label(ctx, `${v} %`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 5, 10, 15]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '20 s' : '20 seconds', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'hard', w - 26, m.my(90) - 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'in chains', X + 8, 40, { color: c.accent, size: 12 });
    },
  };
}

// ---------- the sticky note ----------

const LONG = 5.2, BAND = 3.4, PAPER = 1.7, ROW = 11, COL = 5;
/** Share of the paper that touches, and the pull along the edge compared with a smooth film peeled at a right angle. */
export const contact = (p) => (p.kind === 'film' ? 0.9 * 0.985 ** p.uses : 0.16 * 0.955 ** p.uses);
export const pullOf = (p) => contact(p) / 0.9 / (1 - Math.cos(p.angle * RAD));

function sticky(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Y = 0.62, X0 = -2.9; root.add(s.ground(0)); take(s.box(6.6, 0.3, 2.5, 'white', { at: [0, Y - 0.15, 0], r: 0.03, rough: 0.9 })); take(s.box(6.9, 0.32, 2.8, 'wood', { at: [0, 0.16, 0], r: 0.03 }));
  // The paper: a strip that lies flat up to the edge, bends there and goes off at the angle of the pull. The glue band is under its left part.
  const N = 90, f = []; for (let i = 0; i < N; i++) for (const o of [0, 2 * (N + 1)]) f.push(o + i, o + i + 1, o + N + 1 + i, o + i + 1, o + N + 2 + i, o + N + 1 + i); const sheet = take(live(s, 4 * (N + 1), f, '#f3dc6b', { rough: 0.85 })), rand = s.rng(5); sheet.material = sheet.material.clone();
  const R = 0.105, balls = take(s.many('ball', ROW * COL, '#e58f3a', { r: R, rough: 0.35 })), dust = take(s.many(new THREE.BoxGeometry(0.05, 0.02, 0.035), 200, 'grey', { cast: false })), seat = Array.from({ length: ROW * COL }, (_, i) => [X0 + 0.15 + ((i % ROW) + 0.5) * (BAND / ROW) + rand.range(-0.07, 0.07), (Math.floor(i / ROW) - (COL - 1) / 2) * (PAPER / COL) + rand.range(-0.05, 0.05), rand.range(0.88, 1.12)]), specks = Array.from({ length: 200 }, () => [Math.floor(rand() * ROW * COL), rand() * TAU, rand.range(0.2, 0.95), rand() * 3, rand.range(0, BAND), rand.range(-0.5, 0.5) * PAPER]);
  const GAP = 0.15, filmN = 60, ff = []; for (let i = 0; i < filmN; i++) for (const o of [0, 2 * (filmN + 1)]) ff.push(o + i, o + i + 1, o + filmN + 1 + i, o + i + 1, o + filmN + 2 + i, o + filmN + 1 + i); const film = take(live(s, 4 * (filmN + 1), ff, '#e58f3a', { rough: 0.3, opacity: 0.92 })), strings = take(s.many(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), 36, '#e58f3a', { cast: false })), pull = s.arrow('hot', { r: 0.06 }); take(pull);
  const E = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), AX = new THREE.Vector3(0, 0, 1);
  /** Where a point of the paper is, at the length `u` from its fixed end, with the edge at the length `e`: [x, y, slope]. */
  const curve = (u, e, lift) => { const a = p.angle * RAD * lift, y0 = Y + GAP; if (u <= e || a < 0.01) return [X0 + u, y0, 0]; const rho = 0.42, bend = rho * a, v = u - e; if (v < bend) { const q = v / rho; return [X0 + e + rho * Math.sin(q), y0 + rho * (1 - Math.cos(q)), q]; } const w = v - bend; return [X0 + e + rho * Math.sin(a) + w * Math.cos(a), y0 + rho * (1 - Math.cos(a)) + w * Math.sin(a), a]; };
  let edge = 2.6, run = -1, lift = 1, clock = 0, state = 'being pulled'; s.keepClear(on(() => [X0 + edge - 0.8, 1.2, 1]), on(() => [X0 + edge + 0.8, 0.5, 1]));
  s.anchor('ball', on(() => { const e = edge; const c = seat.filter((v, i) => Math.floor(i / ROW) === COL - 1 && v[0] - X0 < e - 0.15).at(-1) || seat[ROW * (COL - 1)]; return [c[0], Y + 0.08, c[1] + 0.05]; })); s.anchor('edge', on(() => [X0 + edge, Y + 0.12, PAPER / 2])); s.anchor('paper', on(() => { const [x, y] = curve(LONG - 1.1, edge, lift); return [x, y, 0.4]; }));
  return {
    root, start() { run = -1; edge = 2.6; lift = 1; }, peel() { run = 0; edge = BAND + 0.3; lift = 0; },
    update(dt, t) {
      if (run >= 0) { run += dt; lift = clamp(run / 1.2, 0, 1); edge = BAND + 0.3 - Math.max(0, run - 1.2) * 0.28; state = run < 1.2 ? 'pressed on' : edge > 0.12 ? 'being pulled' : 'off'; if (edge <= 0.1) { edge = 0.1; if (run > 20) { run = -1; edge = 2.6; } } } else { edge += (2.6 - edge) * Math.min(1, dt * 2); lift += (1 - lift) * Math.min(1, dt * 2); state = 'being pulled'; }
      for (let i = 0; i <= N; i++) { const u = (i / N) * LONG, [x, y, a] = curve(u, edge, lift), nx = -Math.sin(a) * 0.03, ny = Math.cos(a) * 0.03; sheet.at(i, x, y, PAPER / 2); sheet.at(N + 1 + i, x, y, -PAPER / 2); sheet.at(2 * (N + 1) + i, x + nx, y + ny, PAPER / 2); sheet.at(3 * (N + 1) + i, x + nx, y + ny, -PAPER / 2); } sheet.done();
      const small = p.kind === 'balls'; sheet.material.color.set(small ? '#f3dc6b' : '#c79a62'); const gone = Math.round(clamp(p.uses / 40, 0, 1) * 200); film.visible = strings.mesh.visible = !small; balls.mesh.visible = small;
      if (small) seat.forEach(([x, z, k], i) => { const u = x - X0, near = clamp((edge - u) / 0.3, 0, 1), [px, py, a] = curve(u, edge, lift), flat = lerp(1, 0.66, near), r = R * k * flat; Q.setFromAxisAngle(AX, a); balls.turn(i, px + Math.sin(a) * r, near > 0 ? Y + r : py - Math.cos(a) * r, z, [k * lerp(1, 1.16, near), k * flat, k * lerp(1, 1.16, near)], Q); }); balls.done();
      if (!small) { for (let i = 0; i <= filmN; i++) { const u = 0.1 + (i / filmN) * BAND, [x, y, a] = curve(u, edge, lift), on2 = u <= edge, th = on2 ? GAP : 0.07; film.at(i, x + Math.sin(a) * th, on2 ? Y + 0.004 : y - Math.cos(a) * th, PAPER / 2 - 0.02); film.at(filmN + 1 + i, x, y - 0.004, PAPER / 2 - 0.02); film.at(2 * (filmN + 1) + i, x + Math.sin(a) * th, on2 ? Y + 0.004 : y - Math.cos(a) * th, PAPER / 2 - 0.02); film.at(3 * (filmN + 1) + i, x + Math.sin(a) * th, on2 ? Y + 0.004 : y - Math.cos(a) * th, -PAPER / 2 + 0.02); } film.done(); for (let i = 0; i < 36; i++) { const u = edge + 0.04 + 0.13 * (i % 4), z = ((Math.floor(i / 4) + 0.5) / 9 - 0.5) * (PAPER - 0.1); if (edge > BAND || edge < 0.15 || lift < 0.9) { strings.hide(i); continue; } const [x, y, a] = curve(u, edge, lift), top = y - Math.cos(a) * 0.06, x1 = X0 + edge + 0.05 * (i % 4); E.set(x + Math.sin(a) * 0.06 - x1, top - Y, 0); const len = E.length(); Q.setFromUnitVectors(UP, E.divideScalar(len)); strings.turn(i, x1 + (E.x * len) / 2, Y + (E.y * len) / 2, z, [1 - 0.15 * (i % 4), len, 1 - 0.15 * (i % 4)], Q); } strings.done(); }
      specks.forEach(([k, a0, q, b, u, z], i) => { if (i >= gone) { dust.hide(i); return; } if (small) { const [x, z0] = seat[k], v = x - X0, [px, py, a] = curve(v, edge, lift), r = R * 1.12, off = v < edge ? -0.02 : 0; Q.setFromAxisAngle(AX, a + b); const s1 = Math.cos(a0) * q * r * 0.8, z1 = Math.sin(a0) * q * r * 0.8, h2 = r + Math.sqrt(Math.max(0, r * r - s1 * s1 - z1 * z1)); dust.turn(i, px + Math.cos(a) * s1 + Math.sin(a) * (h2 + off), py + Math.sin(a) * s1 - Math.cos(a) * (h2 + off), z0 + z1, 1, Q); } else { const [px, py, a] = curve(u, edge, lift); Q.setFromAxisAngle(AX, a); dust.turn(i, px + Math.sin(a) * 0.08, py - Math.cos(a) * 0.08, z, 1, Q); } }); dust.done();
      const end = curve(LONG, edge, lift), F = pullOf(p); pull.dir([end[0], end[1], 0], [Math.cos(p.angle * RAD), Math.sin(p.angle * RAD), 0], state === 'being pulled' ? clamp(0.35 + Math.sqrt(F) * 0.75, 0.35, 1.7) : 0); void t;
      if ((clock -= dt) < 0) { clock = 0.12; const n = 100 * contact(p), v = 100 * F; s.read('a', `${fmt(n, n < 10 ? 1 : 0)} %`); s.read('b', `${fmt(v, v < 10 ? 1 : 0)} % of a smooth film at 90°`); s.read('c', state); s.read('d', small ? (p.uses > 12 ? 'nothing, but it is dusty' : 'nothing you can see') : 'glue, or it tears the paper'); }
    },
    chart(ctx, w, h, c) {
      const X = 62, as = Array.from({ length: 76 }, (_, i) => 20 + 2 * i), top = p.kind === 'film' ? 800 : 160, m = plot(ctx, { x: X, y: 12, w: w - X - 20, h: h - 40, c, grid: 2, xmin: 20, xmax: 170, ymin: 0, ymax: top, series: [{ data: as.map((a) => [a, Math.min(top, 100 * pullOf({ ...p, kind: p.kind === 'film' ? 'balls' : 'film', uses: 0, angle: a }))]), color: c.faint, width: 1.8 }, { data: as.map((a) => [a, Math.min(top, 100 * pullOf({ ...p, angle: a }))]), color: c.accent, width: 3 }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.angle), m.my(Math.min(top, 100 * pullOf(p))), 5, 0, TAU); ctx.fill(); label(ctx, `${top} %`, X - 8, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'pull', X - 8, m.my(top / 2) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X - 8, m.my(0) + 3, { color: c.muted, size: 11, align: 'right' }); for (const v of [45, 90, 135]) label(ctx, `${v}°`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'angle' : 'angle of the pull', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, p.kind === 'film' ? 'smooth film; grey: small balls' : 'small balls; grey: smooth film', w - 24, 26, { color: c.accent, size: 12, align: 'right' });
    },
  };
}
