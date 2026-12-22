// Enzymes in three scenes: three enzymes splitting molecules, a cut apple turning brown (with its cells
// enlarged beside it), and the proteins of a body that gets hotter and hotter.
import { fmt, clamp, lerp, plot } from '../kit.js';
import { person } from '../sim/props.js';

const ease = (x) => x * x * (3 - 2 * x), ramp = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const KINDS = { amylase: { name: 'Amylase', ph: 7, wide: 1.35, colour: 'teal' }, pepsin: { name: 'Pepsin', ph: 2, wide: 1.1, colour: 'orange' }, trypsin: { name: 'Trypsin', ph: 8, wide: 1.25, colour: 'violet' } };
// Warmth makes molecules meet more often (1.85 times per 10 °C) until the protein loses its fold, half of them at 47 °C.
const FOLDED = (T) => 1 / (1 + Math.exp(0.35 * (T - 47))), WARM = (T) => (1.85 ** ((T - 37) / 10) * FOLDED(T)) / 1.163, ACID = (pH, k) => Math.exp(-0.5 * ((pH - k.ph) / k.wide) ** 2);
// Share of a body's most delicate proteins that are shaken open at a body temperature T.
const OPEN = (T) => 1 / (1 + Math.exp(-(T - 43) / 0.9));

/** A protein as a string of balls: a tidy folded place and a loose, unravelled place for each ball. */
function chain(s, rand, R, gap, pocket) {
  const fold = [], n = Math.ceil(R / gap);
  for (let j = -n; j <= n; j++) for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const k = (j + n) % 2 ? -a : a, x = ((k + n) % 2 ? -b : b) * gap, y = j * gap, z = k * gap, r = Math.hypot(x, y * 1.05, z); if (r > R || (pocket && y > 0.12 * R && Math.hypot(x, (y - R) * 0.55, z * 0.55) < 0.44 * R)) continue; fold.push([x + rand.range(-0.17, 0.17) * gap, y + rand.range(-0.17, 0.17) * gap, z + rand.range(-0.17, 0.17) * gap]); }
  const loose = []; let q = [0, 0, 0], d = [1, 0, 0]; for (let i = 0; i < fold.length; i++) { loose.push([...q]); d = d.map((v, k) => v * 0.75 + rand.gauss() * 0.42 - q[k] * 0.11 / R); const l = Math.hypot(...d); q = q.map((v, k) => v + (d[k] / l) * gap * 1.02); }
  const c = [0, 1, 2].map((k) => loose.reduce((m, v) => m + v[k], 0) / loose.length); return { fold, loose: loose.map((v) => v.map((x, k) => x - c[k])) };
}

export default {
  id: 'enzymes',
  label: 'Three folded enzymes with pockets, splitting small molecules that dock into them',
  shadow: 7,
  views: {
    home: { from: [1, 3.3, 8.4], at: [0, 1.6, 0] },
    pocket: { from: [0.8, 3.7, 4.2], at: [0, 1.9, 0] },
    apple: { from: [0.6, 2.8, 8.4], at: [0.35, 1.5, 0] },
    slice: { from: [-1.6, 2.2, 5.4], at: [-1.75, 1.35, 0] },
    juice: { from: [2.1, 2.4, 5.6], at: [1.95, 1.6, 0] },
    fever: { from: [0.7, 2.8, 8.6], at: [0.45, 1.5, 0] },
    clump: { from: [1.9, 2.6, 6.4], at: [1.45, 1.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'work', options: [{ value: 'work', label: 'Enzymes at work', view: 'home' }, { value: 'apple', label: 'Cut apple', view: 'apple' }, { value: 'fever', label: 'Hot body', view: 'fever' }] },
    kind: { label: 'Enzyme', value: 'amylase', options: [{ value: 'amylase', label: 'Amylase (saliva)' }, { value: 'pepsin', label: 'Pepsin (stomach)' }, { value: 'trypsin', label: 'Trypsin (gut)' }], when: (p) => p.mode === 'work' },
    temp: { label: 'Temperature', min: 0, max: 80, step: 1, value: 37, unit: '°C', when: (p) => p.mode === 'work' },
    ph: { label: 'Acidity (pH, low is sour)', min: 1, max: 12, step: 0.5, value: 7, digits: 1, when: (p) => p.mode === 'work' },
    block: { label: 'Add a blocker', value: false, when: (p) => p.mode === 'work' },
    mins: { label: 'Minutes since the cut', min: 0, max: 60, step: 1, value: 0, unit: 'min', when: (p) => p.mode === 'apple' },
    care: { label: 'Treatment', value: 'none', options: [{ value: 'none', label: 'Nothing' }, { value: 'lemon', label: 'Lemon juice' }, { value: 'water', label: 'Under water' }, { value: 'boiled', label: 'Boiled first' }], when: (p) => p.mode === 'apple' },
    body: { label: 'Body temperature', min: 36, max: 44, step: 0.1, value: 37, unit: '°C', digits: 1, when: (p) => p.mode === 'fever' },
    help: { label: 'Repair helpers', value: true, when: (p) => p.mode === 'fever' },
  },
  actions: { best: { label: 'Best settings', primary: true }, boil: 'Boil (75 °C)', acid: 'Stomach acid (pH 2)' },
  readouts: { a: 'Working speed', b: 'Shape', c: 'Result' },
  chart: { height: 130, label: 'Speed of the reaction against temperature, or browning over time' },
  notes: {
    pocketAt: { title: 'The pocket', text: 'Only a molecule of the right shape fits in here. The enzyme squeezes it, it splits, and the pieces leave.' },
    brownAt: { title: 'The cut face', text: 'Only here did the knife break cells open. The rest of the apple stays pale.' },
    whole: { title: 'A whole cell', text: 'Enzyme and its target live in the same cell, but in separate rooms. So nothing happens.' },
    crowd: { title: 'Delicate proteins', text: 'A few of the thousands of kinds in every cell. These are the ones that give way first.' },
    glassAt: { title: 'Body temperature', text: 'Up to about 41 °C your brain usually keeps a fever in check.' },
  },
  anchors: ['split', 'mixed', 'air', 'opened', 'helper', 'person', 'enzyme'],

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { work: work(s), apple: apple(s), fever: fever(s) }; let tick = 1;
    const go = (o) => () => { s.set('mode', 'work'); for (const [k, v] of Object.entries(o)) s.set(k, v); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; tick = 1; } },
      act: { best() { go({ temp: 37, block: false })(); s.set('ph', KINDS[p.kind].ph); }, boil: go({ temp: 75 }), acid: go({ ph: 2 }) },
      update(dt, t) { const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, { x: 40, y: 12, w: w - 58, h: h - 40 }, c); },
    };
  },
};
const dot = (ctx, { mx, my }, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx(x), my(y), 5, 0, 7); ctx.fill(); };

// ---------- 1. enzymes at work ----------

function work(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(9), R = 0.92, C = [[-2.35, 1.45, -0.3], [0, 1.5, 0.35], [2.35, 1.45, -0.3]], LIMIT = [0.3, 0.55, 0.42];
  const E = C.map((at) => ({ at, ...chain(s, rand, R, 0.31, true), u: 0, shut: 0, guest: null, spin: rand() * 6 })), total = E.reduce((n, e) => n + e.fold.length, 0), beads = s.many('ball', total, 'white', { r: 0.205, seg: 2 }); root.add(beads.mesh);
  const N = 16, bits = s.many('ball', N * 2, 'white', { r: 0.17, seg: 2 }), M = Array.from({ length: N }, () => ({ x: [rand.range(-3.2, 3.2), rand.range(2.6, 3.7), rand.range(-1, 1)], v: [0, 0, 0], a: rand() * 6, gap: 0, state: 'free', t: rand() * 3 })); root.add(bits.mesh);
  const plugs = [0, 1, 2].map(() => { const m = s.ball(0.3, 'red', { seg: 6, flat: true }); root.add(m); return m; }), A = s.tone('yellow'), B = s.tone('gold').lerp(s.tone('brown'), 0.25);
  const speed = () => WARM(p.temp) * ACID(p.ph, KINDS[p.kind]) * (p.block ? 0.34 : 1), blocked = (i) => p.block && i !== 1, live = (i) => E[i].u < 0.2 && !blocked(i) && ACID(p.ph, KINDS[p.kind]) > 0.04; let seen = [0, 2.4, 0.4], loose = false;
  s.anchor('pocketAt', () => root.visible && [C[1][0] + 0.22, C[1][1] + 0.62, C[1][2] + 0.35]); s.anchor('enzyme', () => root.visible && [C[1][0] + 0.4, C[1][1] - 0.2, C[1][2] + 0.85]); s.anchor('split', () => root.visible && seen);
  const tag = s.label('', () => root.visible && [C[1][0], C[1][1] - (E[1].u > 0.5 ? 1.35 : 1.1), C[1][2] + 0.4], { side: 'bottom', plain: true }); s.label('blocker', () => root.visible && p.block && [C[2][0], C[2][1] + 1.1, C[2][2]], { side: 'top', tone: 'bad' });
  return {
    root,
    update(dt, t) {
      const act = speed(), k = KINDS[p.kind], base = s.tone(k.colour), jig = 0.012 + 0.05 * clamp(p.temp / 80, 0, 1), pace = clamp(act, 0.02, 1); let n = 0; tag.set(k.name); loose = E[1].u > 0.5;
      E.forEach((e, i) => {
        e.u += clamp((FOLDED(p.temp) < LIMIT[i] ? 1 : 0) - e.u, -0.7 * dt, 0.7 * dt); const dry = ease(e.u), squeeze = e.guest ? e.shut : 0, sw = 0.12 * Math.sin(t * 0.5 + e.spin);
        e.fold.forEach((f, j) => { const l = e.loose[j], a = j * 1.7 + i, w = clamp(dry * 1.6 - 0.6 * (j / e.fold.length), 0, 1), nip = f[1] > 0 ? 1 - 0.11 * squeeze * (f[1] / R) : 1, x = lerp(f[0] * nip, l[0] * 1.05, w), y = lerp(f[1], l[1] * 0.8, w), z = lerp(f[2] * nip, l[2], w); beads.at(n, e.at[0] + x * Math.cos(sw) + z * Math.sin(sw) + jig * Math.sin(t * 9 + a), e.at[1] + y + jig * Math.sin(t * 8 + a * 2.3), e.at[2] + z * Math.cos(sw) - x * Math.sin(sw) + jig * Math.cos(t * 10 + a), 1 - 0.18 * w).tint(n, base.clone().lerp(s.tone(j % 9 < 4 ? 'white' : k.colour), 0.32)); n++; });
        plugs[i].visible = blocked(i) && e.u < 0.6; plugs[i].position.set(e.at[0], e.at[1] + 0.48, e.at[2] + 0.08); plugs[i].rotation.set(0, t * 0.3, 0);
      });
      beads.done(); const v = 0.35 + 0.9 * clamp(p.temp / 60, 0, 1.2);
      M.forEach((m, i) => {
        m.t -= dt;
        if (m.state === 'free') {
          for (let q = 0; q < 3; q++) { if (rand() < dt * 1.5) m.v[q] = rand.gauss() * v * 0.7; m.x[q] += m.v[q] * dt; } m.a += dt * v; const box = [[-3.4, 3.4], [2.65, 3.75], [-1, 1.1]]; box.forEach(([lo, hi], q) => { if (m.x[q] < lo || m.x[q] > hi) { m.x[q] = clamp(m.x[q], lo, hi); m.v[q] = -m.v[q]; } });
          if (m.t < 0) { const e = E.findIndex((o, j) => !o.guest && live(j)); if (e >= 0 && rand() < pace * dt * 6) { m.state = 'in'; m.e = E[e]; m.e.guest = m; } }
        } else if (m.state === 'in') { const to = [m.e.at[0], m.e.at[1] + 0.52, m.e.at[2] + 0.1]; let far = 0; m.x = m.x.map((x, q) => { const d = to[q] - x; far += d * d; return x + d * Math.min(1, dt * 3.2 * (0.35 + pace)); }); m.a *= 1 - Math.min(1, dt * 4); if (far < 0.004) { m.state = 'dock'; m.t = 0.35 + 0.55 / (0.25 + pace); } } else if (m.state === 'dock') { m.e.shut = Math.min(1, m.e.shut + dt * 4); if (m.t < 0.3) m.gap = Math.min(0.12, m.gap + dt * 0.4); if (m.t < 0) { m.state = 'out'; m.t = 3.4; m.e.guest = null; m.e.shut = 0; } } else if (m.state === 'out') { m.gap += dt * 0.42; m.x[1] += dt * 0.55; m.a += dt * 0.5; if (i % 2 === 0 || m.gap < 0.5) seen = [m.x[0] + Math.cos(m.a) * (0.14 + m.gap), m.x[1], m.x[2]]; if (m.t < 0) { Object.assign(m, { state: 'free', t: rand.range(0.5, 2.5), gap: 0, x: [rand.range(-3.2, 3.2), 3.7, rand.range(-1, 1)] }); } }
        if (m.e && m.state !== 'free' && m.state !== 'out' && !live(E.indexOf(m.e))) { m.e.guest = null; m.e.shut = 0; m.state = 'free'; m.t = 2; m.gap = 0; }
        const h = 0.14 + m.gap, size = m.state === 'out' ? clamp(m.t / 0.8, 0.01, 1) : 1; for (const d of [-1, 1]) bits.at(2 * i + (d > 0 ? 1 : 0), m.x[0] + d * h * Math.cos(m.a), m.x[1] + d * h * Math.sin(m.a) * 0.6, m.x[2] + d * h * Math.sin(m.a) * 0.5, size).tint(2 * i + (d > 0 ? 1 : 0), d > 0 ? A : B);
      }); bits.done();
    },
    read() { const a = speed(), f = FOLDED(p.temp), h = ACID(p.ph, KINDS[p.kind]); s.read('a', `${fmt(a * 100, 0)} % of the best possible`); s.read('b', f < 0.3 ? 'Unravelled: the pockets are gone' : f < 0.75 ? 'Some have lost their fold' : 'Neatly folded'); s.read('c', f < 0.3 ? 'Nothing is split any more' : h < 0.2 ? 'Wrong acidity: molecules do not stick in the pocket' : p.block ? 'Blockers sit in most pockets' : p.temp < 15 ? 'Cold: everything moves slowly' : a > 0.75 ? 'Molecules are split at full speed' : 'Working, but below its best'); },
    chart(ctx, box, c) { const h = ACID(p.ph, KINDS[p.kind]) * (p.block ? 0.34 : 1), m = plot(ctx, { ...box, xmin: 0, xmax: 80, ymin: 0, ymax: 1.1, xlabel: 'temperature (°C)', ylabel: 'working speed', c, grid: 2, series: [{ data: Array.from({ length: 81 }, (_, T) => [T, WARM(T) * h]), color: c.good }] }); dot(ctx, m, p.temp, speed(), c.good); },
  };
}

// ---------- 2. a cut apple ----------

const BROWN = (care, t) => ({ none: 1, water: 0.28, lemon: 0.07, boiled: 0 })[care] * (1 - Math.exp(-t / 20));

function apple(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(33), T = s.THREE, fruit = s.group(); fruit.position.set(-1.8, 1.42, 0); fruit.rotation.set(-0.16, 0.14, 0); root.add(fruit);
  // Outline of an apple from the dent at the top to the dent below; the back half is turned, the front is the cut.
  const side = Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI, r = 1.38 * (1 - 0.1 * Math.cos(a) ** 8) * (1 + 0.05 * Math.cos(a)); return [Math.sin(a) ** 0.82 * r * 1.0, Math.cos(a) * r * 0.93 - 0.3 * Math.exp(-((Math.sin(a) / 0.28) ** 2)) * Math.sign(Math.cos(a))]; });
  const back = new T.LatheGeometry(side.map(([x, y]) => new T.Vector2(Math.max(0.001, x), y)).reverse(), 48, Math.PI / 2, Math.PI); fruit.add(s.mesh(back, 'red', { side: 'double', rough: 0.4 }));
  const loop = [...side.map(([x, y]) => [x, y]), ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])], K = loop.length, NR = 34, pos = [], col = new Float32Array((NR + 1) * K * 3), idx = [], mood = [];
  for (let j = 0; j <= NR; j++) for (let i = 0; i < K; i++) { const f = j / NR, x = loop[i][0] * f, y = loop[i][1] * f; pos.push(x, y, 0.002); mood.push([f, 0.5 + 0.5 * Math.sin(x * 5.1 + 2 * Math.sin(y * 3.7)) * Math.cos(y * 4.3 + x), Math.hypot(x / 0.36, y / 0.5), rand()]); if (j < NR) { const q = j * K + i, r = j * K + ((i + 1) % K); idx.push(q, q + K, r, r, q + K, r + K); } }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.setAttribute('color', new T.BufferAttribute(col, 3)); fg.setIndex(idx); fg.computeVertexNormals(); fruit.add(s.mesh(fg, '#ffffff', { vertexColors: true, side: 'double', rough: 0.8 }));
  for (const x of [-0.17, 0.17]) { const seed = s.ball(0.12, 'darkwood', { at: [x, -0.02, 0.02], rot: [0, 0, x * 1.4] }); seed.scale.set(0.6, 1.25, 0.5); fruit.add(seed); } fruit.add(s.tube([[0, 0.9, -0.03], [0.03, 1.25, -0.06], [0.12, 1.55, -0.06]], 0.045, 'darkwood'));
  const cream = s.tone('yellow').lerp(s.tone('white'), 0.75), core = s.tone('leaf').lerp(s.tone('white'), 0.72), tan = s.tone('brown').lerp(s.tone('yellow'), 0.3), rind = s.tone('red'), Q = new T.Color(); let was = -1;
  const paint = (b) => { if (Math.abs(b - was) < 0.004) return; was = b; mood.forEach(([f, m, c, r], i) => { Q.copy(cream).lerp(core, c < 1 ? 0.6 : 0).lerp(tan, clamp(b * (0.75 + 0.4 * m + 0.14 * r) * (c < 1 ? 1.15 : 1), 0, 0.95)); if (f > 0.985) Q.copy(rind); Q.toArray(col, i * 3); }); fg.attributes.color.needsUpdate = true; };
  const bowl = s.cyl(1.55, 2.75, 'water', { opacity: 0.18, cast: false, at: [-1.8, 1.38, 0] }); bowl.renderOrder = 6; root.add(bowl);
  // Two flesh cells, enlarged: a whole one below, and one that the knife has opened.
  const X0 = 0.35, X1 = 3.45, wall = s.tone('leaf').lerp(s.tone('white'), 0.35), sap = s.tone('violet').lerp(s.tone('white'), 0.78), body = s.tone('leaf').lerp(s.tone('white'), 0.82), cx = (X0 + X1) / 2;
  const room = (x0, y0, x1, y1, r) => [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].flatMap(([x, y, q]) => Array.from({ length: 9 }, (_, i) => { const a = (q + i / 8) * (Math.PI / 2); return [x + r * Math.cos(a), y + r * Math.sin(a)]; }));
  const low = room(X0, 0.06, X1, 1.38, 0.28), top = [...room(X0, 1.42, X1, 2.7, 0.28).slice(18), [X1, 2.35], [X1 - 0.06, 2.62], [X0 + 2.5, 2.5], [X0 + 1.9, 2.62], [X0 + 1.2, 2.5], [X0 + 0.5, 2.64], [X0 + 0.04, 2.56], [X0, 2.3]], plate = (pts, name, z) => s.extrude(pts, 0.06, name, { at: [0, 0, z], rough: 0.9 }); root.add(plate(low, body, -0.12), plate(room(cx - 1.25, 0.28, cx + 1.02, 1.17, 0.24), sap, -0.05), plate(top, body, -0.12));
  root.add(s.tube(low.map(([x, y]) => [x, y, 0]), 0.055, wall, { closed: true, seg: 200 }), s.tube([[X0 + 0.02, 2.58, 0], [X0, 2.2, 0], ...room(X0, 1.42, X1, 2.7, 0.28).slice(18).map(([x, y]) => [x, y, 0]), [X1, 2.2, 0], [X1 - 0.04, 2.6, 0]], 0.055, wall, { seg: 200 }));
  const NP = 34, NZ = 10, ph = s.many('ball', 2 * NP, 'violet', { r: 0.07, seg: 2 }), glob = s.many('ball', 2 * NZ * 9, 'teal', { r: 0.062, seg: 1 }), ox = s.many('ball', 44, 'red', { r: 0.05, seg: 1 }), sour = s.many('ball', 36, 'yellow', { r: 0.055, seg: 1 }); root.add(ph.mesh, glob.mesh, ox.mesh, sour.mesh);
  const walk = (o, dt, [x0, x1, y0, y1], v = 0.6) => { if (rand() < dt * 2) o.v = [rand.gauss() * v, rand.gauss() * v]; o.x += o.v[0] * dt; o.y += o.v[1] * dt; if (o.x < x0 || o.x > x1) { o.x = clamp(o.x, x0, x1); o.v[0] *= -1; } if (o.y < y0 || o.y > y1) { o.y = clamp(o.y, y0, y1); o.v[1] *= -1; } };
  const inRoom = [cx - 1.1, cx + 0.88, 0.38, 1.06], open = [X0 + 0.14, X1 - 0.14, 1.56, 2.5], make = (n, b) => Array.from({ length: n }, () => ({ x: rand.range(b[0], b[1]), y: rand.range(b[2], b[3]), v: [0, 0], z: rand.range(0.08, 0.2) }));
  const P = [...make(NP, inRoom), ...make(NP, open)], Zs = [...Array.from({ length: NZ }, (_, i) => ({ x: i < 5 ? X1 - 0.2 - (i % 2) * 0.2 : X0 + 0.28 + (i - 5) * 0.55, y: i < 5 ? 0.25 + i * 0.24 : i % 2 ? 0.17 : 1.25, z: 0.05, v: [0, 0] })), ...make(NZ, open)], O = make(22, [X0, X1, 2.75, 3.3]), Y = make(36, [X0 + 0.14, X1 - 0.14, 1.6, 2.6]);
  const ball = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, y = 1 - (i / 8) * 2, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r * 0.085, y * 0.085, Math.sin(a) * r * 0.085]; });
  s.label('air', () => root.visible && [X0 + 0.1, 3.15, 0], { side: 'center', plain: true }); s.label('cut open', () => root.visible && [X1 + 0.05, 2.05, 0], { side: 'right', plain: true }); s.label('still whole', () => root.visible && [X1 + 0.05, 0.72, 0], { side: 'right', plain: true });
  s.anchor('brownAt', () => root.visible && [-1.25, 1.0, 0.1]); s.anchor('whole', () => root.visible && [cx - 0.1, 0.72, 0.2]); s.anchor('mixed', () => root.visible && [P[NP].x, P[NP].y, 0.2]); s.anchor('air', () => root.visible && [O[1].x, O[1].y, 0.1]);
  const violet = s.tone('violet'), teal = s.tone('teal'), grey = s.tone('grey'); let b = BROWN(p.care, p.mins);
  return {
    root,
    update(dt, t) {
      const goal = BROWN(p.care, p.mins); b += clamp(goal - b, -0.6 * dt, 0.6 * dt); paint(b); bowl.visible = p.care === 'water';
      P.forEach((o, i) => { walk(o, dt, i < NP ? inRoom : open, i < NP ? 0.35 : 0.6); const done = i >= NP && i - NP < b * NP * 1.05; ph.at(i, o.x, o.y, o.z, done ? 1.25 : 1).tint(i, done ? tan : violet); }); ph.done();
      const off = p.care === 'lemon', boiled = p.care === 'boiled'; Zs.forEach((o, i) => { if (i >= NZ) walk(o, dt, open, 0.45); ball.forEach(([x, y, z], k) => { const w = boiled ? 1 : 0; glob.at(i * 9 + k, o.x + lerp(x, (k - 4) * 0.062, w), o.y + lerp(y, 0.05 * Math.sin(k * 1.3 + i), w), o.z + lerp(z, 0, w), w ? 0.8 : 1).tint(i * 9 + k, (off && i >= NZ) || boiled ? grey : teal); }); }); glob.done();
      O.forEach((o, i) => { const deep = p.care !== 'water' && i % 2; walk(o, dt, deep ? [X0 + 0.14, X1 - 0.14, 1.7, 3.3] : [X0, X1, p.care === 'water' ? 3.0 : 2.72, 3.35], 0.7); if (p.care === 'water' && i % 6) { ox.hide(2 * i); ox.hide(2 * i + 1); return; } const a = t + i; for (const d of [-1, 1]) ox.at(2 * i + (d > 0 ? 1 : 0), o.x + d * 0.04 * Math.cos(a), o.y + d * 0.04 * Math.sin(a), o.z); }); ox.done();
      Y.forEach((o, i) => { if (off) { walk(o, dt, [X0 + 0.14, X1 - 0.14, 1.55, 2.6], 0.6); sour.at(i, o.x, o.y, o.z + 0.04); } else sour.hide(i); }); sour.done();
    },
    read() { const b1 = BROWN(p.care, p.mins); s.read('a', { none: 'Working at full speed', lemon: 'Almost stopped: far too sour', water: 'Slow: hardly any oxygen gets in', boiled: 'None: heat has unravelled it' }[p.care]); s.read('b', p.care === 'boiled' ? 'The enzyme has lost its shape' : 'The enzyme is folded'); s.read('c', b1 < 0.04 ? 'The cut face is pale' : b1 < 0.3 ? 'A slight tan' : b1 < 0.7 ? 'Turning brown' : 'Brown all over'); },
    chart(ctx, box, c) { const m = plot(ctx, { ...box, xmin: 0, xmax: 60, ymin: 0, ymax: 1.05, xlabel: 'minutes', ylabel: 'how brown (solid: now, dashed: untreated)', c, grid: 2, series: [{ data: Array.from({ length: 61 }, (_, t) => [t, BROWN('none', t)]), color: c.muted, dash: [5, 4] }, { data: Array.from({ length: 61 }, (_, t) => [t, BROWN(p.care, t)]), color: c.bad }] }); dot(ctx, m, p.mins, BROWN(p.care, p.mins), c.bad); },
  };
}

// ---------- 3. a hot body ----------

function fever(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(15), T = s.THREE, N = 22, gate = [0.3, 3.75, 0.25, 3.05];
  const who = person(s, { h: 2.75, shirt: 'white' }); who.position.set(-2.55, 0, 0); who.rotation.y = 0.2; root.add(who); const heat = s.glow('red', 3.6, { opacity: 0 }); heat.position.set(-2.55, 1.9, -0.4); root.add(heat);
  const tube = s.cyl(0.13, 2.4, 'glass', { at: [-1.2, 1.55, 0], opacity: 0.35, cast: false }), mercury = s.cyl(0.07, 1, 'red', { at: [-1.2, 1, 0], plain: true }); root.add(tube, s.ball(0.24, 'red', { at: [-1.2, 0.3, 0] }), mercury); const yOf = (d) => 0.5 + ((d - 36) / 8) * 2.1;
  for (const [d, n] of [[37, 'ink'], [39, 'ink'], [41, 'red'], [43, 'red']]) root.add(s.box(0.16, 0.025, 0.03, n, { at: [-1.03, yOf(d), 0.05] })); for (const d of [37, 39, 41, 43]) s.label(`${d}`, () => root.visible && [-0.95, yOf(d), 0.05], { side: 'right', plain: true });
  const cell = s.ball(1, 'pink', { opacity: 0.14, cast: false, seg: 48, at: [1.95, 1.65, -0.2] }); cell.scale.set(2.05, 1.62, 1.1); cell.renderOrder = 5; root.add(cell);
  const U = Array.from({ length: N }, (_, i) => { let x, y; do { x = rand.range(gate[0], gate[1]); y = rand.range(gate[2], gate[3]); } while (Math.hypot((x - 1.95) / 1.75, (y - 1.65) / 1.3) > 1); return { ...chain(s, rand, 0.27, 0.15, false), home: [x, y, rand.range(-0.5, 0.5)], x: 0, y: 0, u: 0, f: rand() * 6, i, tone: s.tone(['teal', 'blue', 'green', 'violet', 'orange'][i % 5]) }; });
  // Spread the homes a little so that the proteins do not sit inside each other.
  for (let r = 0; r < 60; r++) for (const a of U) for (const b of U) if (a !== b) { const d = Math.hypot(a.home[0] - b.home[0], a.home[1] - b.home[1]); if (d < 0.62 && d > 0) for (const k of [0, 1]) a.home[k] += ((a.home[k] - b.home[k]) / d) * 0.02; } U.forEach((u) => { const q = Math.hypot((u.home[0] - 1.95) / 1.75, (u.home[1] - 1.65) / 1.3); if (q > 1) { u.home[0] = 1.95 + (u.home[0] - 1.95) / q; u.home[1] = 1.65 + (u.home[1] - 1.65) / q; } u.pos = [...u.home]; });
  const total = U.reduce((n, u) => n + u.fold.length, 0), beads = s.many('ball', total, 'white', { r: 0.098, seg: 1 }); root.add(beads.mesh); const order = U.map((_, i) => (i * 7) % N);
  const drums = [[0.75, 0.75], [3.15, 0.8], [1.95, 2.85]].map(([x, y]) => { const g = s.group(s.cyl(0.36, 0.5, 'gold', { open: true, side: 'double' })); g.children[0].material.side = 2; for (const h of [-0.25, 0.25]) g.add(s.ring(0.36, 0.05, 'gold', { rot: [Math.PI / 2, 0, 0], at: [0, h, 0] })); g.position.set(x, y, 0.45); g.rotation.x = 0.55; root.add(g); return g; });
  s.label('helper', () => root.visible && p.help && [3.15, 0.5, 0.6], { side: 'bottom', plain: true }); s.label('inside a cell', () => root.visible && [1.95, 3.28, 0], { side: 'top', plain: true });
  const lead = () => U[order[p.help ? 3 : 0]], many = () => Math.round(OPEN(p.body) * N); s.anchor('crowd', () => root.visible && [U[order[N - 1]].pos[0], U[order[N - 1]].pos[1], 0.4]); s.anchor('opened', () => root.visible && [lead().pos[0], lead().pos[1], lead().pos[2] + 0.2]); s.anchor('helper', () => root.visible && [3.15, 0.95, 0.8]); s.anchor('person', () => root.visible && [-2.45, 2.2, 0.3]); s.anchor('glassAt', () => root.visible && [-1.2, yOf(p.body), 0.1]);
  return {
    root,
    update(dt, t) {
      const n = many(), hot = clamp((p.body - 37) / 6, 0, 1), sway = 0.02 + 0.07 * hot; mercury.scale.y = yOf(p.body) - 0.3; mercury.position.y = 0.3 + mercury.scale.y / 2; heat.material.opacity = 0.75 * hot; drums.forEach((d) => { d.visible = p.help; }); who.joints.head.rotation.x = 0.3 * ramp(p.body, 38, 41); who.joints.body.scale.z = 1 + 0.03 * (1 + hot) * Math.sin(t * (1.6 + 4 * hot));
      let k = 0; U.forEach((u) => {
        const rank = order.indexOf(u.i), bad = rank < n, held = bad && p.help && rank < 3, lost = bad && !held; u.u += clamp((lost ? 1 : held ? 0.35 : 0) - u.u, -0.8 * dt, 0.8 * dt);
        const to = held ? [drums[rank].position.x, drums[rank].position.y + 0.12, 0.45] : lost ? [1.95 + 0.3 * Math.cos(u.i * 2.4) * Math.sqrt(rank), 1.6 + 0.24 * Math.sin(u.i * 2.4) * Math.sqrt(rank), 0.25] : u.home; u.pos = u.pos.map((x, q) => x + (to[q] - x) * Math.min(1, dt * 1.4));
        const w = ease(u.u), dx = sway * 2 * Math.sin(t * (1 + 3 * hot) + u.f), dy = sway * 2 * Math.cos(t * (1.3 + 3 * hot) + u.f * 2); u.fold.forEach((f, j) => { const l = u.loose[j], a = j * 2.1 + u.f; beads.at(k, u.pos[0] + dx + lerp(f[0], l[0] * 1.15, w) + sway * 0.5 * Math.sin(t * 13 + a), u.pos[1] + dy + lerp(f[1], l[1] * 1.15, w) + sway * 0.5 * Math.cos(t * 12 + a), u.pos[2] + lerp(f[2], l[2] * 0.7, w)).tint(k, u.tone); k++; });
      }); beads.done();
    },
    read() { const n = many(), left = Math.max(0, n - (p.help ? 3 : 0)); s.read('a', p.body < 37.8 ? 'Normal' : p.body < 41 ? 'A little faster than usual' : 'Failing in places'); s.read('b', n === 0 ? 'All folded' : left === 0 ? `${n} opened, all caught by helpers` : `${n} of ${N} delicate ones shaken open`); s.read('c', p.body < 37.8 ? 'Healthy' : p.body < 40 ? 'An ordinary fever' : p.body < 41 ? 'A high fever' : 'An emergency: the body must be cooled'); },
    chart(ctx, box, c) { const m = plot(ctx, { ...box, xmin: 36, xmax: 44, ymin: 0, ymax: 0.8, xlabel: 'body temperature (°C)', ylabel: 'share of the most delicate proteins shaken open', c, grid: 2, series: [{ data: Array.from({ length: 81 }, (_, i) => [36 + i / 10, OPEN(36 + i / 10)]), color: c.bad }] }); dot(ctx, m, p.body, OPEN(p.body), c.bad); },
  };
}
