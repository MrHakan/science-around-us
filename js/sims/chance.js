// Chance in three scenes: a Galton board where many balls make a bell, a class where two people share a birthday,
// and a thousand people tested for a rare illness.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, table, chair } from '../sim/props.js';

const TAU = Math.PI * 2, smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

const YEAR = 365; // the lab leaves out leap days and the fact that births are not spread evenly
/** The chance that at least two people in a group of n share a birthday. */
const shared = (n) => { let miss = 1; for (let i = 0; i < n; i++) miss *= (YEAR - i) / YEAR; return 1 - Math.max(0, miss); };
/** Of those who test positive, the share who really are ill. */
const truly = (prev, sens, spec) => (sens * prev) / (sens * prev + (1 - spec) * (1 - prev) || 1e-9);
const choose = (n, k) => { let v = 1; for (let i = 0; i < k; i++) v = (v * (n - i)) / (i + 1); return v; };

export default {
  id: 'chance',
  label: 'A Galton board: balls fall through rows of pegs and pile up in bins, forming a bell-shaped heap',
  shadow: 7,
  views: {
    home: { from: [0.3, 3.1, 8.4], at: [0.2, 2.1, 0], tall: true },
    pegs: { from: [-0.2, 3.4, 4.2], at: [-0.1, 2.9, 0.2] },
    bins: { from: [0.3, 2.0, 4.6], at: [0.2, 1.1, 0.2] },
    class: { from: [0.2, 3.9, 6.8], at: [0.1, 1.2, -1.0] },
    pair: { from: [-1.0, 2.3, 4.0], at: [-1.2, 1.3, 0.1] },
    board: { from: [0.2, 3.2, 7.6], at: [0.2, 2.3, 0] },
    ill: { from: [-1.4, 2.6, 4.0], at: [-1.6, 2.3, 0.2] },
    rings: { from: [1.4, 2.6, 4.0], at: [1.5, 2.3, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'board', options: [{ value: 'board', label: 'Many throws', view: 'home' }, { value: 'class', label: 'Two with one birthday', view: 'class' }, { value: 'test', label: 'A test for a rare illness', view: 'board' }] },
    rows: { label: 'Rows of pegs', min: 4, max: 14, step: 1, value: 10, digits: 0, when: (p) => p.mode === 'board' },
    rate: { label: 'Balls a second', min: 1, max: 40, step: 1, value: 12, digits: 0, when: (p) => p.mode === 'board' },
    size: { label: 'People in the class', min: 2, max: 50, step: 1, value: 23, digits: 0, when: (p) => p.mode === 'class' },
    prev: { label: 'How common the illness is', min: 1, max: 1000, step: 1, value: 10, format: (v) => `1 in ${fmt(Math.round(1010 - v))}`, when: (p) => p.mode === 'test' },
    sens: { label: 'The test finds the ill', min: 80, max: 100, step: 1, value: 99, unit: '%', digits: 0, when: (p) => p.mode === 'test' },
    spec: { label: 'The test clears the healthy', min: 80, max: 100, step: 0.5, value: 95, unit: '%', digits: 1, when: (p) => p.mode === 'test' },
  },
  actions: { drop: { label: 'Drop a handful', primary: true }, newClass: 'A new class', match: 'New classes until two match', again: 'Start again' },
  readouts: {
    a: { board: 'Balls fallen', class: 'People in the class', test: 'People tested' },
    b: { board: 'In the middle bin', class: 'Pairs to compare', test: 'Ill among them' },
    c: { board: 'Share in the three middle bins', class: 'Two with the same birthday', test: 'The test says yes to' },
    d: { board: 'What the heap looks like', class: 'In the long run', test: 'Of those, really ill' },
  },
  notes: {
    peg: { title: 'A peg', text: 'Left or right, with the same chance. One ball is luck; ten thousand balls are a shape.' },
    heap: { title: 'The heap', text: 'Most balls land in the middle, because there are many ways to reach it and only one way to the edge.' },
    pupil: { title: 'One pupil', text: 'The disc above the head is the birthday: one of 365 colours.' },
    pairs: { title: 'Every pair counts', text: 'With 23 people there are 253 pairs. That is why a match is so likely.' },
    sick: { title: 'The ill', text: 'Red dots. In a rare illness there are very few of them among a thousand people.' },
    wrong: { title: 'Wrongly positive', text: 'Healthy people with a positive test. A few per cent of a large number is a large number.' },
  },
  anchors: ['funnel', 'middle', 'edge', 'match', 'class', 'grid', 'sure'],
  chart: { height: 146, label: 'The heap against the ideal curve, the chance of a shared birthday, or who the test says yes to' },

  build(s) {
    const { p } = s, scenes = { board: galton(s), class: room(s), test: screen(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, rows() { scenes.board.start(); }, size() { scenes.class.start(); } },
      act: {
        drop() { if (p.mode !== 'board') s.set('mode', 'board'); scenes.board.handful(); },
        newClass() { if (p.mode !== 'class') s.set('mode', 'class'); scenes.class.deal(); },
        match() { if (p.mode !== 'class') s.set('mode', 'class'); for (let i = 0; i < 60 && !scenes.class.deal(); i++); },
        again() { for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the Galton board ----------

const GAP = 0.34, TOP = 3.5, BOT = 1.3;
function galton(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(13);
  take(s.box(5.6, 0.2, 1.2, 'darkwood', { at: [0, 0.55, 0], r: 0.03 })); for (const x of [-2.5, 2.5]) take(s.cyl(0.08, 2.9, 'darkwood'), x, 2.45, -0.35);
  const back = take(s.box(5.2, 2.9, 0.08, '#efe6d2', { at: [0, 2.45, -0.3], r: 0 }));
  const front = take(s.box(5.2, 2.9, 0.03, 'glass', { at: [0, 2.45, 0.28], opacity: 0.18, r: 0 }));
  const MAXP = 14 * 15 / 2, pegs = take(s.many('ball', MAXP, 'steel', { r: 0.045 }));
  const NB = 15, binW = GAP, bins = []; for (let i = 0; i < NB; i++) { const x = (i - (NB - 1) / 2) * binW; const wall = s.box(0.02, 0.62, 0.42, 'darkwood', { at: [x - binW / 2, BOT - 0.33, 0.04], r: 0 }); take(wall); bins.push({ x, n: 0, wall }); }
  take(s.box(0.02, 0.62, 0.42, 'darkwood', { at: [(NB - (NB - 1) / 2 - 1) * binW + binW / 2, BOT - 0.33, 0.04], r: 0 }));
  const MAXB = 900, heap = take(s.many('ball', MAXB, 'accent', { r: 0.055 })), live = [];
  const funnel = take(s.lathe([[0.3, 0.3], [0.08, 0.02], [0.08, 0]], 'steel', { rough: 0.4 }), 0, TOP + 0.35, 0);
  s.label('in', on(() => [0, TOP + 0.75, 0]), { side: 'top', plain: true });
  s.anchor('peg', on(() => [GAP * 1.5, TOP - 2.5 * GAP, 0.1])); s.anchor('heap', on(() => [0, BOT - 0.2 + Math.min(0.8, (bins[7]?.n || 0) * 0.012), 0.2])); s.anchor('funnel', on(() => [0, TOP + 0.5, 0])); s.anchor('middle', on(() => [0, BOT - 0.35, 0.3])); s.anchor('edge', on(() => [bins[1].x, BOT - 0.35, 0.3]));
  let count = 0, due = 0, clock = 0;
  const layout = () => { let k = 0; for (let r = 0; r < p.rows; r++) for (let i = 0; i <= r; i++) { const x = (i - r / 2) * GAP, y = TOP - 0.3 - r * ((TOP - BOT - 0.2) / Math.max(1, p.rows)); pegs.at(k++, x, y, 0, 1); } pegs.show(k).done(); };
  const place = () => { let k = 0; for (const b of bins) for (let i = 0; i < Math.min(b.n, 40) && k < MAXB; i++) { const col = i % 5, row = Math.floor(i / 5); heap.at(k++, b.x + (col - 2) * 0.062, BOT - 0.62 + 0.075 * row + 0.03, (col % 2) * 0.05 - 0.02, 1); } heap.show(k).done(); };
  const start = () => { count = 0; for (const b of bins) b.n = 0; live.length = 0; layout(); place(); };
  start();
  return {
    root, start, handful() { for (let i = 0; i < 25; i++) live.push({ y: TOP + 0.2 + i * 0.12, x: 0, r: 0, path: null }); },
    update(dt, t) {
      if (pegs.mesh.count !== (p.rows * (p.rows + 1)) / 2) layout();
      due += dt * p.rate; while (due >= 1) { due -= 1; if (live.length < 60) live.push({ y: TOP + 0.2, x: 0, r: 0 }); }
      const dy = (TOP - BOT - 0.2) / Math.max(1, p.rows);
      for (let i = live.length - 1; i >= 0; i--) { const b = live[i]; b.y -= dt * 2.6;
        const row = Math.floor((TOP - 0.3 - b.y) / dy + 0.5);
        while (b.r < Math.min(p.rows, row)) { b.x += (rand() < 0.5 ? -0.5 : 0.5) * GAP; b.r += 1; }
        if (b.y <= BOT - 0.56) { const idx = clamp(Math.round(b.x / GAP + (NB - 1) / 2), 0, NB - 1); bins[idx].n += 1; count += 1; live.splice(i, 1); place(); }
      }
      let k = 0; for (const b of live) { heap.at(MAXB - 1 - k, 0, 0, 0, 0); k++; }
      // The falling balls ride on the same instanced mesh, after the heap.
      let j = Math.min(MAXB - live.length, heap.mesh.count); for (const b of live) heap.at(j++, b.x, b.y, 0.12, 1); heap.show(Math.max(heap.mesh.count, j)).done();
      void front; void back; void funnel; void t;
      if ((clock -= dt) < 0) { clock = 0.15; const mid = bins[Math.round((NB - 1) / 2)].n, three = bins.slice(6, 9).reduce((q, b) => q + b.n, 0), ideal = [-1, 0, 1].reduce((q, d) => q + choose(p.rows, Math.round(p.rows / 2) + d) / 2 ** p.rows, 0);
        s.read('a', `${fmt(count)}`); s.read('b', `${fmt(mid)}`); s.read('c', count ? `${fmt((100 * three) / count)} in 100, ideal ${fmt(100 * ideal)}` : `no ball yet, ideal ${fmt(100 * ideal)} in 100`); s.read('d', count < 30 ? 'still ragged' : count < 300 ? 'a heap is forming' : 'the same bell as the ideal curve'); }
    },
    chart(ctx, w, h, c) {
      const total = bins.reduce((q, b) => q + b.n, 0) || 1, X = 54, W = w - X - 18, H = h - 36, bw = (W / NB) * 0.72;
      const ideal = bins.map((b, i) => { const k = i - (NB - 1) / 2 + p.rows / 2; return k >= 0 && k <= p.rows ? choose(p.rows, Math.round(k)) / 2 ** p.rows : 0; }), top = Math.max(0.1, ...ideal, ...bins.map((b) => b.n / total));
      bins.forEach((b, i) => { const x = X + (W * (i + 0.5)) / NB, hh = ((b.n / total) / top) * H; ctx.fillStyle = c.accent; ctx.fillRect(x - bw / 2, 10 + H - hh, bw, hh); });
      ctx.strokeStyle = c.hot; ctx.lineWidth = 2.4; ctx.beginPath(); ideal.forEach((v, i) => { const x = X + (W * (i + 0.5)) / NB, y = 10 + H - (v / top) * H; ctx[i ? 'lineTo' : 'moveTo'](x, y); }); ctx.stroke();
      label(ctx, 'the heap', X + 6, 24, { color: c.accent, size: 12 }); label(ctx, 'the ideal curve', X + 6, 40, { color: c.hot, size: 12 });
      label(ctx, `${fmt(total)} balls`, w - 18, 24, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'bins', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- a class and its birthdays ----------

function room(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(29);
  take(s.disc(9, '#d8cfbd', { rough: 1, tex: 'planks', texSize: 3 }), 0, 0, -1);
  const MAX = 50, cols = 10, people = [], discs = take(s.many('ball', MAX, 'white', { r: 0.062 }));
  for (let i = 0; i < MAX; i++) { const col = i % cols, row = Math.floor(i / cols); const g = person(s, { h: 1.0, child: true, shirt: ['#5b7fb4', '#c56a4a', '#5ba06a', '#b4a04a', '#8a6fb0'][i % 5], hairstyle: i % 3 ? 'short' : 'long' });
    const x = (col - (cols - 1) / 2) * 0.62, z = 0.9 - row * 0.85; take(g, x, 0, z); g.rotation.y = 0.08 * Math.sin(i); people.push({ g, x, z, day: 0, match: false }); }
  const link = s.rope(2, 'hot', { r: 0.03, plain: true, cast: false }); root.add(link.bodies.mesh, link.joints.mesh);
  s.anchor('pupil', on(() => [people[2].x, 1.24, people[2].z])); s.anchor('match', on(() => { const m = people.filter((q) => q.match); return m.length ? [(m[0].x + m[1].x) / 2, 1.42, (m[0].z + m[1].z) / 2] : [0, 1.35, 0.9]; })); s.anchor('pairs', on(() => [0, 1.6, 1.4])); s.anchor('class', on(() => [0, 1.1, 1.6]));
  const tally = []; let clock = 0, lit = 0;
  const colour = new THREE.Color(), tone = (day) => colour.setHSL((day % YEAR) / YEAR, 0.65, 0.55);
  const deal = () => { let hit = null; const seen = new Map();
    for (let i = 0; i < MAX; i++) { const q = people[i]; q.day = rand.int(0, YEAR - 1); q.match = false; }
    for (let i = 0; i < p.size; i++) { const q = people[i]; if (seen.has(q.day) && !hit) hit = [seen.get(q.day), q]; else if (!seen.has(q.day)) seen.set(q.day, q); }
    if (hit) { hit[0].match = hit[1].match = true; }
    tally.push(hit ? 1 : 0); if (tally.length > 400) tally.shift(); lit = 1; return !!hit;
  };
  deal();
  return {
    root, start() { tally.length = 0; deal(); }, deal,
    update(dt, t) {
      lit = Math.max(0, lit - dt * 0.5);
      let k = 0; people.forEach((q, i) => { const on2 = i < p.size; q.g.visible = on2; if (!on2) return; const up = q.match ? 1.26 + 0.05 * Math.sin(t * 4) : 1.18;
        discs.at(k, q.x, up, q.z, q.match ? 1.5 : 1).tint(k, tone(q.day)); k++; q.g.rotation.y = 0.08 * Math.sin(i + t * 0.3); });
      discs.show(k).done();
      const m = people.filter((q) => q.match && people.indexOf(q) < p.size);
      link.show(m.length === 2); if (m.length === 2) link.set([[m[0].x, 1.3, m[0].z], [m[1].x, 1.3, m[1].z]]);
      if ((clock -= dt) < 0) { clock = 0.15; const pairs = (p.size * (p.size - 1)) / 2, hits = tally.reduce((q, v) => q + v, 0);
        s.read('a', `${fmt(p.size)}`); s.read('b', `${fmt(pairs)}`); s.read('c', m.length === 2 ? `yes: day ${m[0].day + 1} of the year` : 'not in this class'); s.read('d', `${fmt(100 * shared(p.size))} in 100 classes; here ${fmt(hits)} of ${fmt(tally.length)}`); }
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 49 }, (_, i) => [i + 2, 100 * shared(i + 2)]), { mx, my } = plot(ctx, { x: 58, y: 10, w: w - 74, h: h - 34, c, grid: 2, xmin: 2, xmax: 50, ymin: 0, ymax: 100, series: [{ data, color: c.accent, width: 2.8 }] });
      ctx.setLineDash([5, 4]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx(2), my(50)); ctx.lineTo(mx(50), my(50)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.size), my(100 * shared(p.size)), 5, 0, TAU); ctx.fill();
      label(ctx, 'half', 52, my(50) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'all', 52, 20, { color: c.muted, size: 11, align: 'right' });
      for (const n of [10, 23, 30, 40, 50]) label(ctx, `${n}`, mx(n), h - 9, { color: n === 23 ? c.hot : c.muted, size: 11, align: 'center' });
      label(ctx, 'class size', w - 18, h - 24, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- a thousand people and a test ----------

function screen(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(31);
  const W = 4.6, H = 2.0, O = [0, 2.3, 0];
  take(s.box(W + 0.3, H + 0.3, 0.1, 'darkwood', { at: [O[0], O[1], O[2] - 0.1], r: 0.03 })); take(s.box(W, H, 0.02, '#f2ece0', { at: [O[0], O[1], O[2] - 0.04], r: 0 }));
  for (const x of [-1, 1]) take(s.cyl(0.07, O[1] - H / 2, 'darkwood'), x * (W / 2 - 0.3), (O[1] - H / 2) / 2, O[2] - 0.1);
  const N = 1000, COLS = 50, dots = take(s.many('ball', N, 'faint', { r: 0.028, cast: false })), rings = take(s.many(new THREE.TorusGeometry(0.055, 0.016, 8, 18), N, 'good', { cast: false }));
  const spot = (i) => { const col = i % COLS, row = Math.floor(i / COLS); return [O[0] - W / 2 + 0.12 + col * ((W - 0.24) / (COLS - 1)), O[1] + H / 2 - 0.12 - row * ((H - 0.24) / (N / COLS - 1)), O[2] + 0.02]; };
  const order = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = rand.int(0, i); [order[i], order[j]] = [order[j], order[i]]; }
  s.label('a thousand people', on(() => [O[0], O[1] + H / 2 + 0.25, O[2]]), { side: 'top', plain: true });
  s.anchor('sick', on(() => spot(order.indexOf(0)))); s.anchor('wrong', on(() => spot(order.indexOf(rung)))); s.anchor('grid', on(() => [O[0] - 1.2, O[1], O[2] + 0.2])); s.anchor('sure', on(() => [O[0] + 1.3, O[1], O[2] + 0.2]));
  const ill = s.tone('red'), well = s.tone(s.c.dark ? '#4a5058' : '#a39a8a'), hit = s.tone('good'), miss = s.tone('warn');
  let clock = 0, shown = 0, rung = 20;
  return {
    root, start() { shown = 0; },
    update(dt) {
      shown = Math.min(1, shown + dt * 0.8);
      const prev = 1 / Math.round(1010 - p.prev), sens = p.sens / 100, spec = p.spec / 100;
      const nIll = Math.max(1, Math.round(N * prev)), nTP = Math.round(nIll * sens), nFP = Math.round((N - nIll) * (1 - spec));
      // The marker for a wrong positive sits on a ring near the middle of the left half.
      rung = nIll; for (let q = nIll, best = 9; q < nIll + nFP; q++) { const [x, y] = spot(order.indexOf(q)), d = Math.hypot(x + 1.4, y - 2.2); if (d < best) { best = d; rung = q; } }
      let k = 0, r = 0;
      for (let i = 0; i < N; i++) { const q = order[i], sick = q < nIll, pos = sick ? q < nTP : q - nIll < nFP, [x, y, z] = spot(i);
        dots.at(k, x, y, z, sick ? 2.3 : 1).tint(k, sick ? ill : well); k++;
        if (pos && shown > 0.3 && r < N) { rings.at(r, x, y, z + 0.03, 1).tint(r, sick ? hit : miss); r++; }
      }
      dots.show(k).done(); rings.show(r).done();
      if ((clock -= dt) < 0) { clock = 0.15; const pos = nTP + nFP, ppv = truly(prev, sens, spec);
        s.read('a', `${fmt(N)}`); s.read('b', `${fmt(nIll)}, that is 1 in ${fmt(Math.round(1 / prev))}`); s.read('c', `${fmt(pos)} people: ${fmt(nTP)} ill and ${fmt(nFP)} healthy`); s.read('d', `${fmt(100 * ppv)} in 100${ppv < 0.5 ? ': most positives are wrong' : ''}`); }
    },
    chart(ctx, w, h, c) {
      const prev = 1 / Math.round(1010 - p.prev), sens = p.sens / 100, spec = p.spec / 100, nIll = Math.max(1, Math.round(1000 * prev)), nTP = Math.round(nIll * sens), nFP = Math.round((1000 - nIll) * (1 - spec)), pos = Math.max(1, nTP + nFP);
      const X = 92, W2 = w - X - 24, H = 26;
      const bar = (y, parts, name) => { let x = X; label(ctx, name, X - 10, y + 19, { color: c.ink, size: 12, align: 'right' }); for (const [v, col] of parts) { const ww = (v / pos) * W2; ctx.fillStyle = col; ctx.fillRect(x, y, Math.max(1, ww), H); x += ww; } };
      bar(16, [[nTP, c.good], [nFP, c.warn]], 'test says yes');
      label(ctx, `${fmt(nTP)} really ill`, X + 8, 16 + 44, { color: c.good, size: 12 }); label(ctx, `${fmt(nFP)} healthy${w < 520 ? '' : ', wrongly positive'}`, w - 24, 16 + 44, { color: c.warn, size: 12, align: 'right' });
      const line = Array.from({ length: 60 }, (_, i) => { const q = 1 / (2 + i * 16.6); return [1 / q, 100 * truly(q, sens, spec)]; });
      const { mx, my } = plot(ctx, { x: X, y: 78, w: W2, h: h - 100, c, grid: 1, xmin: 2, xmax: 1000, ymin: 0, ymax: 100, series: [{ data: line, color: c.accent, width: 2.4 }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(clamp(1 / prev, 2, 1000)), my(100 * truly(prev, sens, spec)), 4.5, 0, TAU); ctx.fill();
      label(ctx, 'of them ill', X - 10, 92, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'one in 1,000', w - 24, h - 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'one in 2', X, h - 6, { color: c.muted, size: 11 });
    },
  };
}
