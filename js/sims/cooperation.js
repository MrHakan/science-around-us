// Animals that help each other. A squirrel's nest with a balance for Hamilton's rule, two birds playing a repeated game round by round,
// a flock in which the better players have more young, and a cleaning station on a reef.
import { fmt, clamp, lerp, plot, label, rng } from '../kit.js';
import { bird, fish } from '../sim/props.js';

const TAU = Math.PI * 2;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const PLAYERS = [['help', 'Always helps'], ['cheat', 'Always cheats'], ['tit', 'Tit for tat'], ['kind', 'Forgiving']], opts = PLAYERS.map(([value, label]) => ({ value, label }));

export default {
  id: 'cooperation',
  label: 'A red squirrel beside a nest with her young and a darker orphan, and a balance that weighs what the orphan gains against what her own young lose',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.5, 8.8], at: [0.1, 1.55, 0] },
    kin: { from: [0.6, 3.5, 8.8], at: [0.1, 1.55, 0] },
    nest: { from: [-1.5, 3.3, 5.0], at: [-1.75, 1.45, 0] },
    pair: { from: [0.3, 2.9, 8.4], at: [0, 1.4, 0] },
    beads: { from: [0.2, 2.8, 8.0], at: [0, 1.3, 0.2] },
    flock: { from: [0.5, 6.2, 10.2], at: [0, 0.35, 0.2] },
    reef: { from: [0.7, 2.9, 8.8], at: [0, 1.55, 0] },
    clean: { from: [-0.4, 2.3, 5.2], at: [-0.75, 1.75, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'kin', options: [{ value: 'kin', label: 'Helping relatives' }, { value: 'pair', label: 'Two that meet again' }, { value: 'flock', label: 'A whole flock' }, { value: 'reef', label: 'The cleaner fish' }] },
    rel: { label: 'The orphan is', value: 'niece', options: [{ value: 'own', label: 'Her own child' }, { value: 'niece', label: 'A sister’s child' }, { value: 'cousin', label: 'A cousin' }, { value: 'none', label: 'A stranger’s child' }], when: (p) => p.mode === 'kin' },
    pups: { label: 'Her own young in the nest', min: 1, max: 6, step: 1, value: 2, digits: 0, when: (p) => p.mode === 'kin' },
    left: { label: 'Left bird', value: 'tit', options: opts, when: (p) => p.mode === 'pair' },
    right: { label: 'Right bird', value: 'cheat', options: opts, when: (p) => p.mode === 'pair' },
    slip: { label: 'Mistakes', min: 0, max: 10, step: 1, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'pair' || p.mode === 'flock' },
    nr: { label: 'Flock number', min: 1, max: 10, step: 1, value: 3, digits: 0, when: (p) => p.mode === 'flock' },
    bite: { label: 'Bites of slime among all bites', min: 0, max: 60, step: 5, value: 0, unit: '%', digits: 0, when: (p) => p.mode === 'reef' },
    watch: { label: 'Other fish are watching', value: true, when: (p) => p.mode === 'reef' },
  },
  actions: { adopt: { label: 'Take the orphan in', primary: true }, play: 'Play 40 rounds', breed: 'Let generations pass', open: 'Start the day again' },
  readouts: {
    a: { kin: 'Cost: her own young lost', pair: 'Rounds played', flock: 'Generation', reef: 'Time gone by' },
    b: { kin: 'Benefit: chance for the orphan', pair: 'Points of the left bird', flock: 'Cheats in the flock', reef: 'Fish cleaned' },
    c: { kin: 'Relatedness times benefit', pair: 'Points of the right bird', flock: 'Most common now', reef: 'Fish that were bitten' },
    d: { kin: 'By Hamilton’s rule it', pair: 'Rounds in which both helped', flock: 'Points per round, of 3 for helping', reef: 'Food for the cleaner per minute' },
  },
  notes: {
    mother: { title: 'The mother', text: 'Red squirrels live alone, each in its own area. Taking in an orphan is rare.' },
    orphan: { title: 'The orphan', text: 'Its mother is gone. Alone it has no chance at this age.' },
    scale: { title: 'The balance', text: 'Red: what her own young lose. Green: what the orphan gains, times how related it is.' },
    rack: { title: 'The rack', text: 'One pair of beads for each round. Green: helped. Red: cheated.' },
    bars: { title: 'Who is how common', text: 'Each column shows how many birds of the flock play this way.' },
    cleaner: { title: 'The cleaner', text: 'A small wrasse. It eats parasites, but it likes the slime on the skin better.' },
    client: { title: 'The client', text: 'It holds still and lets itself be searched, even in the mouth and gills.' },
    queue: { title: 'Those who wait', text: 'They see how the cleaner treats the others.' },
  },
  anchors: ['pan', 'bead', 'crowd', 'station'],
  chart: { height: 146, label: 'Cost and benefit against the number of young, the points round by round, the shares of the four players over the generations, or the food of the cleaner against its share of bites' },

  build(s) {
    const { p } = s, scenes = { kin: nests(s), pair: pairs(s), flock: flocks(s), reef: reefs(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { adopt() { go('kin'); scenes.kin.adopt(); }, play() { go('pair'); scenes.pair.play(); }, breed() { go('flock'); scenes.flock.breed(); }, open() { go('reef'); scenes.reef.open(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- relatives ----------

export const KIN = { own: 0.5, niece: 0.25, cousin: 0.125, none: 0 };
/** Chance to survive for each of n young in one nest. Every further mouth costs the others a little. */
export const chance = (n) => 0.5 * 0.93 ** (n - 1);
/** Cost and benefit of taking in one orphan when there are n young already. */
export const adoption = (n, r) => { const b = chance(n + 1), c = n * (chance(n) - b); return { b, c, rb: r * b, pays: r * b > c }; };

function squirrel(s, k = 1) {
  const both = (f) => [-1, 1].flatMap(f), g = s.group(s.sculpt([{ limb: [[-0.08, 0.2, 0], [0.02, 0.42, 0], [0.09, 0.6, 0]], r: [0.19, 0.17, 0.11] }, { ball: [0.17, 0.72, 0], r: [0.135, 0.115, 0.105] }, { limb: [[0.24, 0.7, 0], [0.31, 0.675, 0]], r: [0.06, 0.032] }, ...both((z) => ({ limb: [[0.1, 0.8, z * 0.065], [0.075, 0.93, z * 0.085]], r: [0.036, 0.012], melt: 0.02 })), ...both((z) => ({ ball: [-0.02, 0.15, z * 0.14], r: [0.16, 0.13, 0.075] })), ...both((z) => ({ limb: [[-0.02, 0.05, z * 0.15], [0.16, 0.03, z * 0.15]], r: [0.045, 0.03] })), ...both((z) => ({ limb: [[0.11, 0.52, z * 0.09], [0.2, 0.42, z * 0.12], [0.27, 0.47, z * 0.06]], r: [0.05, 0.036, 0.024] }))], '#b4552a', { cell: 0.02, melt: 0.045, rough: 0.9 }), s.sculpt([{ limb: [[-0.2, 0.08, 0], [-0.42, 0.22, 0], [-0.47, 0.52, 0], [-0.36, 0.8, 0], [-0.45, 0.98, 0]], r: [0.07, 0.12, 0.145, 0.13, 0.05] }], '#c4652f', { cell: 0.024, rough: 1 }), s.sculpt([{ limb: [[0.1, 0.24, 0], [0.155, 0.44, 0]], r: [0.1, 0.075] }], '#f1e4d0', { cell: 0.02, rough: 1 }), s.ball(0.02, 'black', { at: [0.215, 0.755, 0.088] }), s.ball(0.02, 'black', { at: [0.215, 0.755, -0.088] }), s.ball(0.014, 'black', { at: [0.342, 0.682, 0] }));
  g.scale.setScalar(k); return g;
}

function nests(s) {
  const { p, THREE } = s, { root, take, on } = own(s), r = rng(4); take(s.box(7.8, 0.14, 2.8, 'wood', { at: [0, -0.07, 0], r: 0.03 })); take(s.sculpt([{ limb: [[-3.4, 0, -0.35], [-3.35, 1.4, -0.35], [-3.42, 3.1, -0.4]], r: [0.34, 0.27, 0.23] }, { limb: [[-3.3, 0.85, -0.3], [-2.2, 1.0, -0.1], [-0.7, 1.02, 0], [0.1, 1.16, 0.05]], r: [0.2, 0.16, 0.13, 0.07] }], '#7d5f43', { cell: 0.05, melt: 0.1, rough: 0.95 }));
  const twigs = take(s.many(new THREE.CylinderGeometry(0.018, 0.013, 1, 5), 230, '#8a6a45', { rough: 1 })), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(); for (let i = 0; i < 230; i++) { const a = r() * TAU, f = r(), R = 0.42 + 0.34 * Math.sqrt(f), y = 1.16 + 0.36 * f; v.set(-Math.sin(a) + r.range(-0.5, 0.5), r.range(-0.25, 0.35), Math.cos(a) + r.range(-0.5, 0.5)).normalize(); twigs.turn(i, -1.25 + R * Math.cos(a) + r.range(-0.04, 0.04), y, 0.08 + R * Math.sin(a) * 0.85, [1, r.range(0.35, 0.6), 1], q.setFromUnitVectors(up, v)); } twigs.done(); take(s.blob(0.5, '#a88457', { seg: 3, bump: 0.1, seed: 3, squash: [1.05, 0.35, 0.9] }), -1.25, 1.16, 0.08);
  const mum = take(squirrel(s, 0.98), -2.2, 1.12, 0.02), pup = (col) => { const g = s.group(s.sculpt([{ limb: [[-0.1, 0.07, 0], [0.02, 0.09, 0], [0.1, 0.08, 0]], r: [0.065, 0.082, 0.06] }, { ball: [0.165, 0.105, 0], r: [0.062, 0.055, 0.054] }, ...[-1, 1].map((k) => ({ ball: [0.13, 0.16, k * 0.035], r: [0.014, 0.024, 0.016] })), { limb: [[-0.15, 0.06, 0], [-0.24, 0.05, 0.05], [-0.25, 0.06, 0.13]], r: [0.032, 0.03, 0.018] }], col, { cell: 0.014, melt: 0.025, rough: 0.9 })); return g; }, young = Array.from({ length: 6 }, () => take(pup('#cf8353'))), lost = take(pup('#8a5637')), seats = [[-1.45, 0.22, 0.3], [-1.1, 0.25, -0.5], [-1.28, -0.06, 0.1], [-1.55, -0.08, 0.8], [-0.95, -0.02, -0.7], [-1.28, 0.42, 0], [-1.0, 0.44, 0.2]];
  // The balance: a post, a beam that tips, two pans.
  take(s.cyl(0.42, 0.08, 'steel', { at: [2.15, 0.04, 0] })); take(s.cyl(0.045, 2.35, 'steel', { at: [2.15, 1.2, 0] })); take(s.ball(0.085, '#c9a24a', { at: [2.15, 2.4, 0.02] })); const beam = take(s.group(s.box(2.1, 0.07, 0.07, '#c9a24a', { r: 0.02 })), 2.15, 2.38, 0.06), pans = [-1, 1].map((k) => { const g = take(s.group(s.cyl(0.5, 0.045, 'steel', { at: [0, -1.18, 0] }), ...[0, 2.1, 4.2].map((a) => s.tube([[0, 0, 0], [0.45 * Math.cos(a), -1.17, 0.45 * Math.sin(a)]], 0.008, 'steel', { seg: 2, cast: false })))); g.k = k; return g; }), red = s.ball(1, 'hot'), green = s.ball(1, 'good'); pans[0].add(red); pans[1].add(green); s.label('lost', on(() => [pans[0].position.x, pans[0].position.y - 1.24, 0.3]), { side: 'bottom', plain: true }); s.label('won', on(() => [pans[1].position.x, pans[1].position.y - 1.24, 0.3]), { side: 'bottom', plain: true });
  s.anchor('mother', on(() => [-2.02, 2.0, 0.1])); s.anchor('orphan', on(() => [lost.position.x + 0.05, lost.position.y + 0.24, lost.position.z])); s.anchor('scale', on(() => [2.15, 2.52, 0.05])); s.anchor('pan', on(() => [pans[1].position.x, pans[1].position.y - 0.85, 0.3])); let inside = false, who = '', u = 0, tilt = 0, clock = 0, vC = 0, vB = 0; const F = () => adoption(p.pups, KIN[p.rel]);
  return {
    root, now: false, adopt() { this.now = `${p.rel}|${p.pups}` !== who; inside = this.now || !inside; }, update(dt, t) {
      const f = F(), up2 = Math.min(1, dt * 4), id = `${p.rel}|${p.pups}`; if (id !== who) { if (who && !this.now) inside = false; who = id; } this.now = false; u = clamp(u + (inside ? 1 : -1) * dt / 1.6, 0, 1); const e = u * u * (3 - 2 * u); young.forEach((g, i) => { g.visible = i < p.pups; const [x, z, a] = seats[i]; g.position.set(x, 1.33 + (i > 4 ? 0.03 : 0) + 0.008 * Math.sin(t * 2.2 + i * 1.7), z); g.rotation.y = a; }); lost.position.set(lerp(-0.22, seats[6][0], e), lerp(1.17, 1.34, e) + 0.55 * Math.sin(Math.PI * e), lerp(0.05, seats[6][1], e)); lost.rotation.y = lerp(Math.PI, seats[6][2], e); mum.rotation.z = -0.05 * Math.sin(t * 1.1) - 0.04; vC += (f.c - vC) * up2; vB += (f.rb - vB) * up2; tilt += (clamp((vC - vB) * 2.2, -0.24, 0.24) - tilt) * up2; beam.rotation.z = tilt; pans.forEach((g) => g.position.set(2.15 + g.k * Math.cos(tilt), 2.38 + g.k * Math.sin(tilt), 0.06)); const size = (x) => 0.62 * Math.cbrt(Math.max(x, 1e-5) / 0.25) * 0.62; red.scale.setScalar(size(vC)); red.position.y = -1.155 + size(vC); green.scale.setScalar(size(vB)); green.position.y = -1.155 + size(vB); green.visible = vB > 0.002;
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', `${fmt(f.c, 2)} of a life`); s.read('b', `${fmt(100 * f.b)} of 100`); s.read('c', `${{ own: '1/2', niece: '1/4', cousin: '1/8', none: '0' }[p.rel]} × ${fmt(f.b, 2)} = ${fmt(f.rb, 2)}`); s.read('d', f.pays ? 'pays to take it in' : 'does not pay'); }
    },
    chart(ctx, w, h, c) {
      const X0 = 52, k = KIN[p.rel], N = [1, 2, 3, 4, 5, 6], m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 1, xmax: 6, ymin: 0, ymax: 0.25, series: [{ data: N.map((n) => [n, adoption(n, k).c]), color: c.hot, width: 3 }, { data: N.map((n) => [n, adoption(n, k).rb]), color: c.good, width: 3 }] }); const f = F(); for (const [y, col] of [[f.c, c.hot], [f.rb, c.good]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m.mx(p.pups), m.my(y), 5.5, 0, TAU); ctx.fill(); } for (const z of [0, 0.1, 0.2]) label(ctx, fmt(z, 1), X0 - 8, m.my(z) + 4, { color: c.muted, size: 11, align: 'right' }); for (const n of N) label(ctx, n === 6 && w > 520 ? '6 young' : `${n}`, n === 6 ? w - 20 : m.mx(n), h - 9, { color: c.muted, size: 11, align: n === 6 ? 'right' : n === 1 ? 'left' : 'center' }); label(ctx, w < 520 ? 'cost' : 'cost c, more with every mouth', X0 + 8, 26, { color: c.hot, size: 12 }); label(ctx, w < 520 ? 'r times b' : 'relatedness times benefit', w - 24, 26, { color: c.good, size: 12, align: 'right' });
    },
  };
}

// ---------- two that meet again ----------

const PAY = { both: 3, tempt: 5, none: 1, fool: 0 }, MOVE = { help: () => 1, cheat: () => 0, tit: (o) => o, kind: (o, r) => (o ? 1 : r() < 1 / 3 ? 1 : 0) }, ROUNDS = 40;
/** One game of n rounds. Returns the moves (1 helps, 0 cheats) and the points of both. A slip turns a move into its opposite. */
export function game(a, b, n, slip, r) { let la = 1, lb = 1; const log = []; let A = 0, B = 0; for (let i = 0; i < n; i++) { let x = MOVE[a](lb, r), y = MOVE[b](la, r); if (r() < slip) x = 1 - x; if (r() < slip) y = 1 - y; A += x ? (y ? PAY.both : PAY.fool) : y ? PAY.tempt : PAY.none; B += y ? (x ? PAY.both : PAY.fool) : x ? PAY.tempt : PAY.none; log.push([x, y, A, B]); la = x; lb = y; } return log; }

function pairs(s) {
  const { p, THREE } = s, { root, take, on } = own(s); take(s.box(6.8, 0.14, 2.6, 'wood', { at: [0, -0.07, 0], r: 0.03 })); take(s.sculpt([{ limb: [[-2.6, 1.7, -0.3], [-1, 1.78, -0.25], [0.8, 1.76, -0.25], [2.6, 1.86, -0.35]], r: [0.13, 0.11, 0.1, 0.06] }, { limb: [[1.6, 1.8, -0.3], [2.1, 2.2, -0.5]], r: [0.05, 0.025] }], '#7d5f43', { cell: 0.04, rough: 0.95 })); for (const x of [-2.5, 2.45]) take(s.cyl(0.035, 1.75, 'steel', { at: [x, 0.87, -0.32] }));
  const birds = [-1, 1].map((k) => { const b = bird(s, { size: 1.75, name: k < 0 ? '#4d7fa8' : '#a8794d' }).fold(true); take(b, k * 0.8, 2.2, -0.25); b.rotation.y = k < 0 ? 0 : Math.PI; b.k = k; return b; }), rack = take(s.box(6.2, 0.06, 0.62, 'darkwood', { at: [0, 0.62, 0.75], r: 0.02 })); rack.rotation.x = 0.5; const beads = take(s.many('ball', ROUNDS * 2, 'white', { r: 0.064, rough: 0.35 })), G = s.tone('good').clone(), R = s.tone('hot').clone(), X = (i) => -2.93 + i * 0.1503, tall = [-1, 1].map((k) => { const m = take(s.box(0.42, 1, 0.42, k < 0 ? '#4d7fa8' : '#a8794d', { r: 0.02 })); m.position.set(k * 2.95, 0, -0.55); return m; }); s.label('left', on(() => [-3.15, 0.86, 0.6]), { side: 'left', plain: true }); s.label('right', on(() => [-3.15, 0.55, 0.9]), { side: 'left', plain: true });
  let log = [], n = 0, left = 0, key = '', last = '', run = 0, clock = 0; const deal = () => { log = game(p.left, p.right, ROUNDS, p.slip / 100, rng(21 + run)); }; s.anchor('rack', on(() => [1.4, 0.8, 0.8])); s.anchor('bead', on(() => [X(clamp(n, 6, 34) - 3), 0.8, 0.75]));
  return {
    root, play() { const k = `${p.left}|${p.right}|${p.slip}`; run = k === last ? run + 1 : 1; last = k; key = ''; n = 0; left = 0; this.go = true; }, go: false,
    update(dt, t) {
      const k = `${p.left}|${p.right}|${p.slip}`; if (k !== key) { if (key) { n = 0; left = 0; } key = k; deal(); } if (this.go && n < ROUNDS) for (left = Math.min(left + dt * 3.2, 4); left >= 1 && n < ROUNDS; left -= 1) n += 1; if (n >= ROUNDS) this.go = false; const now = n ? log[n - 1] : [1, 1, 0, 0], e = this.go ? Math.sin(Math.PI * clamp(left, 0, 1)) : 0;
      birds.forEach((b, i) => { const helps = now[i], bend = this.go ? (helps ? 0.3 : -0.26) * e : 0; b.position.x = b.k * (0.8 - (helps ? 0.13 : -0.06) * e); b.rotation.z = -b.k * -bend * 1 * (b.k < 0 ? 1 : -1); b.position.y = 2.2 + 0.01 * Math.sin(t * 2 + i); }); for (let i = 0; i < ROUNDS; i++) for (const j of [0, 1]) { const id = i * 2 + j; if (i >= n) { beads.hide(id); continue; } beads.at(id, X(i), j ? 0.6 : 0.77, j ? 0.98 : 0.64, 1).tint(id, log[i][j] ? G : R); } beads.done(); tall.forEach((m, i) => { const h = Math.max(0.01, now[2 + i] / 100); m.scale.y += (h - m.scale.y) * Math.min(1, dt * 8); m.position.y = m.scale.y / 2; });
      if ((clock -= dt) < 0) { clock = 0.1; const both = log.slice(0, n).filter((v) => v[0] && v[1]).length; s.read('a', `${n} of ${ROUNDS}`); s.read('b', `${now[2]}`); s.read('c', `${now[3]}`); s.read('d', `${both} of ${n}`); }
    },
    chart(ctx, w, h, c) {
      const X0 = 52, top = Math.max(120, ...(n ? [log[n - 1][2], log[n - 1][3]] : [0])), m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: ROUNDS, ymin: 0, ymax: top, series: [{ data: [[0, 0], [ROUNDS, PAY.both * ROUNDS]], color: c.muted, width: 1.4, dash: [5, 4] }, { data: [[0, 0], ...log.slice(0, n).map((v, i) => [i + 1, v[2]])], color: '#4d8fc4', width: 3 }, { data: [[0, 0], ...log.slice(0, n).map((v, i) => [i + 1, v[3]])], color: '#c08a55', width: 3 }] }); for (const v of [0, 60, 120]) label(ctx, `${v}`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 20]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '40' : 'round 40', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'points' : 'points; dashed: if both always helped', X0 + 8, 26, { color: c.muted, size: 12 });
    },
  };
}

// ---------- a whole flock ----------

export const FLOCK = 120, COL = ['#4d9a5b', '#cf4b3a', '#4a84b8', '#d9a03a'];
/** Average points per round of every player against every other, from 300 games of 30 rounds. */
export function table(slip) { const r = rng(5), M = PLAYERS.map(() => [0, 0, 0, 0]); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { let q = 0; for (let i = 0; i < 300; i++) q += game(PLAYERS[a][0], PLAYERS[b][0], 30, slip, r)[29][2] / 30; M[a][b] = q / 300; } return M; }
/** A flock in which every bird plays with all others; the more points, the more young. One young in a hundred plays at random. */
export function flock(slip, seed) { const M = table(slip), r = rng(seed), f = { gen: 0, who: Array.from({ length: FLOCK }, (_, i) => i % 4), log: [] }; f.count = () => { const n = [0, 0, 0, 0]; f.who.forEach((k) => { n[k] += 1; }); return n; }; const points = (n, k) => n.reduce((q, v, j) => q + (v - (j === k ? 1 : 0)) * M[k][j], 0) / (FLOCK - 1); f.mean = () => { const n = f.count(); return n.reduce((q, v, k) => q + v * (v ? points(n, k) : 0), 0) / FLOCK; }; f.log.push(f.count()); f.step = () => { f.gen += 1; const n = f.count(), w = n.map((v, k) => (v ? v * points(n, k) ** 2.5 : 0)), all = w.reduce((a, b) => a + b, 0); f.who = f.who.map(() => { if (r() < 0.01) return Math.floor(r() * 4); let u = r() * all, k = 0; while (k < 3 && (u -= w[k]) > 0) k += 1; return k; }); f.log.push(f.count()); }; return f; }

function flocks(s) {
  const { p, THREE } = s, { root, take, on } = own(s), r = rng(9); take(s.box(8, 0.2, 4.6, 'grass', { at: [0, -0.1, -0.5], r: 0.05 })); take(s.box(8, 0.16, 1.1, 'wood', { at: [0, -0.09, 2.4], r: 0.03 })); const shape = s.sculpt([{ ball: [0, 0.16, 0], r: [0.17, 0.115, 0.11] }, { ball: [0.14, 0.27, 0], r: [0.078, 0.075, 0.07] }, { limb: [[0.2, 0.27, 0], [0.27, 0.255, 0]], r: [0.024, 0.006] }, { limb: [[-0.14, 0.17, 0], [-0.32, 0.2, 0]], r: [0.05, 0.03], flat: [1, 0.5, 1] }, ...[-1, 1].map((k) => ({ limb: [[0.01, 0.08, k * 0.045], [0.03, 0.0, k * 0.05]], r: [0.014, 0.01] }))], '#ffffff', { cell: 0.02, melt: 0.03 }), herd = take(s.many(shape.geometry, FLOCK, 'white', { rough: 0.7 })), tone = COL.map((v) => s.tone(v)), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = Array.from({ length: FLOCK }, (_, i) => [-3.6 + (i % 15) * 0.514 + r.range(-0.13, 0.13), -2.45 + Math.floor(i / 15) * 0.52 + r.range(-0.12, 0.12), r() * TAU, r()]).sort((a, b) => a[3] - b[3]), mix = tone.map((v) => v.clone()), bars = PLAYERS.map((v, k) => { const m = take(s.box(1.1, 1, 0.34, COL[k], { r: 0.02 })); m.position.set(-2.85 + k * 1.9, 0, 2.4); return m; }); PLAYERS.forEach(([, name], k) => s.label(name.toLowerCase(), on(() => [-2.85 + k * 1.9, 0.0, 2.98]), { side: 'bottom', plain: true }));
  let f = null, key = '', left = 0, run = false, clock = 0; const shown = [30, 30, 30, 30], fresh = () => { f = flock(p.slip / 100, p.nr); left = 0; }; fresh(); s.anchor('bars', on(() => [-0.95 + 0.3, Math.max(0.1, shown[1] / 75) + 0.03, 2.5])); s.anchor('crowd', on(() => [0.9, 0.35, 0.6])); void mix;
  return {
    root, breed() { key = `${p.slip}|${p.nr}`; fresh(); run = true; }, update(dt, t) {
      const k = `${p.slip}|${p.nr}`; if (k !== key) { if (key) { fresh(); run = false; } key = k; } if (run) { for (left = Math.min(left + dt * 5, 5); left >= 1 && f.gen < 200; left -= 1) f.step(); if (f.gen >= 200) run = false; } const n = f.count(); f.who.forEach((w, i) => { const [x, z, a, u] = at[i]; herd.turn(i, x, 0.05 * Math.max(0, Math.sin(t * 2.4 + u * 30)) ** 6, z, 0.92, q.setFromAxisAngle(up, a + 0.4 * Math.sin(t * 0.5 + u * 9))).tint(i, tone[w]); }); herd.done(); bars.forEach((m, i) => { shown[i] += (n[i] - shown[i]) * Math.min(1, dt * 6); const h = Math.max(0.006, shown[i] / 75); m.scale.y = h; m.position.y = h / 2; });
      if ((clock -= dt) < 0) { clock = 0.12; const top = Math.max(...n), who = n.filter((v) => v === top).length > 1 ? 'all alike' : PLAYERS[n.indexOf(top)][1].toLowerCase(); s.read('a', `${f.gen}`); s.read('b', `${n[1]} of ${FLOCK}`); s.read('c', who); s.read('d', fmt(f.mean(), 1)); }
    },
    chart(ctx, w, h, c) {
      const X0 = 52, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 200, ymin: 0, ymax: FLOCK, series: COL.map((col, k) => ({ data: f.log.map((v, i) => [i, v[k]]), color: col, width: 2.4 })) }); for (const v of [0, 60, 120]) label(ctx, `${v}`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 50, 100, 150]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '200' : 'generation 200', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); if (f.gen < 60) label(ctx, w < 520 ? 'birds of each kind' : 'birds of each kind, in the colours of the columns', w - 24, 26, { color: c.muted, size: 12, align: 'right' });
    },
  };
}

// ---------- the cleaner ----------

/** A cleaning station: one peck a second, slime is worth three parasites, a bitten client leaves; with onlookers fewer come to a cleaner that bites. */
export function station(bite, watch, seed = 2) { const r = rng(seed), q = { t: 0, queue: 3, at: 0, pecks: 0, food: 0, done: 0, hurt: 0, name: 1, wait: 1, gap: 0, last: '' }; q.step = () => { const h = 0.1; q.t += h; const rate = 0.4 * (watch ? Math.max(0.06, q.name) : 1); if (r() < rate * h && q.queue < 4) q.queue += 1; q.last = ''; if (!q.at) { if ((q.wait -= h) <= 0 && q.queue > 0) { q.queue -= 1; q.at = 1; q.pecks = 0; q.gap = 1; } return; } if ((q.gap -= h) > 0) return; q.gap += 1; q.pecks += 1; const bad = r() < bite; q.food += bad ? 3 : 1; q.last = bad ? 'bite' : 'peck'; if (bad || q.pecks >= 12) { q.done += 1; if (bad) q.hurt += 1; q.name += ((bad ? 0 : 1) - q.name) * 0.2; q.at = 0; q.wait = 2; q.last = bad ? 'bite' : 'end'; if (bad && watch) q.queue = Math.max(0, q.queue - (r() < 0.6 ? 1 : 0)); } }; return q; }
/** Food per minute after an hour, for a share of bites. */
export const yieldOf = (bite, watch) => { const q = station(bite, watch, 7); for (let i = 0; i < 36000; i++) q.step(); return q.food / 60; };

function reefs(s) {
  const { p, THREE } = s, { root, take, on } = own(s), r = rng(12); take(s.box(7.6, 0.3, 3.2, '#e2cfa4', { at: [0, -0.15, 0], r: 0.06, rough: 1 })); for (const [x, z, k, q] of [[-0.8, -0.5, 0.62, 2], [-1.7, -0.7, 0.45, 5], [0.15, -0.75, 0.42, 7], [2.6, -0.8, 0.5, 9]]) take(s.blob(k, 'rock', { seg: 3, bump: 0.25, seed: q, squash: [1.3, 0.8, 0.9] }), x, k * 0.5, z);
  const grow = (x, y, z, a, b, R, n, out) => { const L = 0.2 + n * 0.075, q = [x + Math.sin(a) * L, y + L * 0.9, z + Math.sin(b) * L * 0.7]; out.push({ limb: [[x, y, z], q], r: [R, R * 0.86] }); if (n) { grow(...q, a + r.range(0.3, 0.8), b + r.range(-0.6, 0.6), R * 0.82, n - 1, out); grow(...q, a - r.range(0.3, 0.8), b + r.range(-0.6, 0.6), R * 0.82, n - 1, out); } }; for (const [x, y, z, col, n] of [[-1.55, 0.4, -0.65, '#d9788f', 3], [-0.5, 0.65, -0.65, '#e0a05a', 3], [0.35, 0.35, -0.75, '#a77bc4', 3], [2.75, 0.45, -0.8, '#e0a05a', 3], [-2.7, 0.02, -0.4, '#7fb08a', 2]]) { const parts = [{ ball: [x, y, z], r: [0.16, 0.08, 0.14] }]; grow(x, y, z, r.range(-0.15, 0.15), 0, 0.085, n, parts); take(s.sculpt(parts, col, { cell: 0.036, melt: 0.04, rough: 0.85 })); }
  const small = take(s.group(s.sculpt([{ limb: [[0.27, 0, 0], [0.1, 0.005, 0], [-0.14, 0, 0], [-0.25, 0, 0]], r: [0.022, 0.056, 0.046, 0.022], flat: [1, 1, 0.7] }, { limb: [[-0.24, 0, 0], [-0.35, 0, 0]], r: [0.02, 0.05], flat: [1, 1, 0.25] }], '#5aa9e6', { cell: 0.01, rough: 0.35 }), ...[-1, 1].map((k) => s.tube([[0.29, 0.004, k * 0.006], [0.1, 0.012, k * 0.041], [-0.12, 0.008, k * 0.036], [-0.33, 0, k * 0.012]], 0.013, '#101820', { seg: 24, cast: false })))); small.scale.setScalar(1.25); const names = ['#e7c84a', 'orange', '#7a8fd0', '#c76d8e', '#6fae9a'], pool = names.map((name, i) => { const f = take(fish(s, { size: 1.25 + 0.16 * ((i * 2) % 3), name })); f.home = [2.0 + 0.55 * i, 1.6 + 0.35 * (i % 3), 0.25 - 0.3 * (i % 2)]; f.job = 'away'; f.position.set(6, 1.6, 0); return f; }), ORDER = ['wait', 'at', 'go'];
  let q = station(0, true), left = 0, key = '', clock = 0, jolt = 0, curve = null, shake = 0; void ORDER; const spot = [-0.75, 1.75, 0.2], sync = () => { let need = q.queue; const at = pool.find((f) => f.job === 'at'); if (q.at && !at) { const w = pool.find((f) => f.job === 'wait') || pool.find((f) => f.job === 'away' || f.job === 'go'); w.job = 'at'; } if (!q.at && at) { at.job = 'go'; at.fast = q.last === 'bite'; at.t = 0; } for (const f of pool) if (f.job === 'wait') { if (need > 0) need -= 1; else { f.job = 'go'; f.fast = true; f.t = 0; } } for (const f of pool) if (need > 0 && f.job === 'away') { f.job = 'wait'; f.position.set(4.6, 1.2 + 0.5 * r(), -0.4); need -= 1; } }; s.anchor('cleaner', on(() => [small.position.x, small.position.y + 0.1, small.position.z + 0.05])); s.anchor('client', on(() => q.at && [spot[0] + 0.25, spot[1] + 0.42, spot[2]])); s.anchor('station', on(() => [spot[0] + 0.25, spot[1] + 0.42, spot[2]])); s.anchor('queue', on(() => { const f = pool.find((v) => v.job === 'wait'); return f && f.position.x < 3.4 && [f.position.x, f.position.y + 0.4, f.position.z]; }));
  const fresh = () => { q = station(p.bite / 100, p.watch, 2); left = 0; };
  return {
    root, open() { fresh(); }, update(dt, t) {
      const k = `${p.bite}|${p.watch}`; if (k !== key) { key = k; fresh(); } for (left = Math.min(left + dt, 0.3); left >= 0.1 - 1e-9; left -= 0.1) { q.step(); if (q.last === 'bite') jolt = 1; else if (q.last) shake = 0.25; sync(); } jolt = Math.max(0, jolt - dt * 1.6); shake = Math.max(0, shake - dt); let w = 0; for (const f of pool) { let to = null, sp = 2.4; if (f.job === 'at') to = spot; else if (f.job === 'wait') { to = [1.45 + 1.0 * w, 1.45 + 0.45 * (w % 2), 0.1 - 0.35 * (w % 2)]; w += 1; } else if (f.job === 'go') { f.t = (f.t || 0) + dt; to = [f.fast ? 6.5 : -6, 2.6, -0.9]; sp = f.fast ? 3 : 1.4; if (Math.abs(f.position.x) > 4.3 || f.t > 5) f.job = 'away'; } else { f.visible = false; f.position.set(6, 1.6, 0); continue; } f.visible = Math.abs(f.position.x) < 4.3; const dx = to[0] - f.position.x, a = Math.min(1, dt * sp * (f.job === 'go' ? 0.6 : 1)); f.position.x += dx * a; f.position.y += (to[1] - f.position.y) * a + (f.job === 'go' ? 0 : 0.0015 * Math.sin(t * 2 + f.home[0])); f.position.z += (to[2] - f.position.z) * a; const face = f.job === 'go' && f.fast ? 0 : Math.PI; f.rotation.y += (face - f.rotation.y) * Math.min(1, dt * 6); f.rotation.z = f.job === 'at' ? 0.12 * Math.sin(t * 0.8) : 0; if (f.job === 'go' && f.fast) f.rotation.z += 0.5 * jolt * Math.sin(t * 40); }
      const busy = q.at, a = q.pecks * 1.9 + 0.6, R = 0.62; const goal = busy ? [spot[0] + R * Math.cos(a) * 0.95, spot[1] + 0.3 * Math.sin(a * 1.3), spot[2] + 0.34] : [spot[0] + 0.1 + 0.3 * Math.sin(t * 1.3), 1.25 + 0.12 * Math.sin(t * 3.1), 0.35], e = Math.min(1, dt * 5); small.position.x += (goal[0] - small.position.x) * e; small.position.y += (goal[1] - small.position.y) * e; small.position.z += (goal[2] - small.position.z) * e; small.rotation.y = busy ? Math.PI / 2 * 0.6 * (Math.cos(a) > 0 ? 1.8 : 0.6) : 0.4 * Math.sin(t * 1.3); small.rotation.z = (busy ? 0.3 : 0.1) * Math.sin(t * 9) * 0.5 + shake;
      if ((clock -= dt) < 0) { clock = 0.15; s.read('a', `${Math.floor(q.t / 60)} min ${String(Math.floor(q.t % 60)).padStart(2, '0')} s`); s.read('b', `${q.done}`); s.read('c', `${q.hurt}`); if (!curve || curve.k !== key) curve = { ...(curve || {}), k: key, now: yieldOf(p.bite / 100, p.watch) }; s.read('d', `${fmt(curve.now)} parasites’ worth`); }
    },
    chart(ctx, w, h, c) {
      if (!curve || !curve.on) { const xs = Array.from({ length: 13 }, (_, i) => i * 5); curve = { ...(curve || {}), on: xs.map((x) => [x, yieldOf(x / 100, true)]), off: xs.map((x) => [x, yieldOf(x / 100, false)]) }; } const X0 = 52, m = plot(ctx, { x: X0, y: 14, w: w - X0 - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 60, ymin: 0, ymax: 75, series: [{ data: p.watch ? curve.off : curve.on, color: c.muted, width: 1.6, dash: [5, 4] }, { data: p.watch ? curve.on : curve.off, color: c.accent, width: 3 }] }); const y = (p.watch ? curve.on : curve.off)[Math.round(p.bite / 5)][1]; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.bite), m.my(y), 5.5, 0, TAU); ctx.fill(); for (const v of [0, 25, 50]) label(ctx, `${v}`, X0 - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const v of [0, 20, 40]) label(ctx, `${v}`, m.mx(v), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? '60 %' : '60 % bites of slime', w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'food per minute' : `food per minute, ${p.watch ? 'watched; dashed: nobody watches' : 'nobody watches; dashed: watched'}`, w - 24, m.my(12), { color: c.accent, size: 12, align: 'right' });
    },
  };
}
