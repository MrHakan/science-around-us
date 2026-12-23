// Copying DNA in four scenes: the fork where the ladder is unzipped and copied, a library of a thousand books that shows
// how rare a mistake is, the machine that doubles DNA by heating and cooling it, and the gel that compares two samples.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const TONE = { A: 'green', T: 'red', G: 'yellow', C: 'blue' }, PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }, BIG = { A: 1, G: 1, C: 0, T: 0 };
// Wrong letters per letter copied: by the copying enzyme alone, with proofreading, and after the repair crew.
const RATE = { none: 1e-5, proof: 1e-7, both: 3e-10 }, LETTERS = 3.1e9;
// Places in the DNA that police laboratories compare: how likely two unrelated people agree there (typical values), and the shortest copy in letters.
const PLACES = [[0.075, 112, 6], [0.08, 176, 5], [0.063, 124, 9], [0.036, 216, 9], [0.03, 290, 7], [0.04, 187, 8], [0.067, 139, 6], [0.085, 206, 6], [0.158, 134, 5], [0.065, 258, 6], [0.089, 272, 6], [0.112, 320, 6], [0.195, 222, 4]];

export default {
  id: 'dna-copying',
  label: 'A DNA ladder that is unzipped at a fork while two enzymes build a new half onto each side',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.6, 10.9], at: [-0.3, 2.35, 0] },
    fork: { from: [0.8, 3.4, 6.9], at: [-0.75, 2.85, 0] },
    pieces: { from: [-2.4, 1.9, 7.6], at: [-2.95, 1.45, 0] },
    library: { from: [1.6, 3.2, 11.6], at: [0, 1.75, 0] },
    shelf: { from: [-0.9, 2.3, 4.6], at: [-1.3, 1.95, -0.6] },
    pcr: { from: [0.7, 3.9, 11.4], at: [0.2, 2.3, 0] },
    hair: { from: [-3.1, 2.4, 4.4], at: [-3.35, 1.0, 0.7] },
    gel: { from: [0.7, 3.2, 10.8], at: [0.35, 2.15, 0] },
    bands: { from: [-0.9, 2.7, 6.2], at: [-1.15, 2.35, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'fork', options: [{ value: 'fork', label: 'The copying fork', view: 'home' }, { value: 'library', label: 'Count the mistakes' }, { value: 'pcr', label: 'Double it' }, { value: 'gel', label: 'Compare two samples' }] },
    checks: { label: 'Checks', value: 'proof', options: [{ value: 'none', label: 'None' }, { value: 'proof', label: 'Proofreading' }, { value: 'both', label: 'Proofreading and repair' }], when: (p) => p.mode === 'fork' || p.mode === 'library' },
    speed: { label: 'Speed of the model', min: 0, max: 3, step: 0.1, value: 1, digits: 1, when: (p) => p.mode === 'fork' },
    cycles: { label: 'Rounds of heating and cooling', min: 0, max: 35, step: 0.05, value: 0, digits: 1, when: (p) => p.mode === 'pcr' },
    minutes: { label: 'Minutes in the gel', min: 0, max: 60, step: 1, value: 50, unit: 'min', when: (p) => p.mode === 'gel' },
    places: { label: 'Places compared', min: 1, max: 13, step: 1, value: 5, when: (p) => p.mode === 'gel' },
  },
  actions: { play: { label: 'Play', primary: true }, slip: 'Make a mistake', start: 'Start again' },
  readouts: { a: 'Now', b: 'Counted', c: 'Result' },
  notes: {
    unzip: { title: 'The unzipper', text: 'A ring of six parts, called helicase. It pulls one strand through its hole and so forces the ladder open.' },
    stray: { title: 'A bookmark is a mistake', text: 'The 3.1 billion letters of your DNA would fill about 1,000 thick books. Each red strip marks one wrong letter.' },
    block: { title: 'The heating block', text: 'It goes from 95 °C to 60 °C to 72 °C and back, again and again. One round takes a minute or two.' },
    lanes: { title: 'One lane for each sample', text: 'Electricity pulls the DNA down through a jelly. Short pieces slip through faster than long ones.' },
  },
  anchors: ['lead', 'lag', 'glue', 'error', 'crew', 'book', 'root', 'primer', 'crowd', 'match', 'other', 'suspect'],
  chart: { height: 140, label: 'Mistakes in one copy with and without checks, number of copies against rounds, or the chance that a stranger matches' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { fork: fork(s), library: library(s), pcr: machine(s), gel: gel(s) }, KEY = { pcr: ['cycles', 35], gel: ['minutes', 60] };
    let auto = false, mine = false, real = 0; const put = (v) => { mine = true; s.set(KEY[p.mode][0], v); mine = false; }, stop = () => { if (!mine) auto = false; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; auto = false; }, cycles: stop, minutes: stop, checks() { scenes.library.renew(); }, places() { scenes.gel.renew(); } },
      act: {
        play() { const k = KEY[p.mode]; if (!k) { if (p.mode === 'fork' && p.speed < 0.1) s.set('speed', 1); return; } if (p[k[0]] >= k[1]) put(0); real = p[k[0]]; auto = true; },
        slip() { s.set('mode', 'fork'); if (p.speed < 0.1) s.set('speed', 1); scenes.fork.slip(); },
        start() { auto = false; if (KEY[p.mode]) put(0); scenes[p.mode].again?.(); },
      },
      update(dt, t) {
        // The first rounds are shown slowly, the later ones only add noughts.
        if (auto) { const [, max] = KEY[p.mode]; real = Math.min(max, real + dt * (p.mode === 'gel' ? 6 : real < 3 ? 0.24 : real < 6 ? 0.8 : 4)); put(real); if (real >= max) auto = false; }
        scenes[p.mode].update(dt, t);
      },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const show = (root, m) => { root.add(m.mesh || m); return m; };

/** A letter of DNA as a flat plate from the backbone (y = 1) to the middle (y = 0): two joined rings or one. */
function plates(s) {
  const { THREE: T } = s, ringed = (n, r, y, turn = 0) => { const g = new T.ExtrudeGeometry(new T.Shape(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + Math.PI / 2 + turn; return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); })), { depth: 0.1, bevelEnabled: !s.low, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); return g.translate(0, y, -0.05); };
  const join = (list) => { const P = [], N = []; for (let g of list) { g = g.index ? g.toNonIndexed() : g; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; }, stalk = (a, b) => new T.CylinderGeometry(0.05, 0.05, b - a, 8).translate(0, (a + b) / 2, 0);
  return [join([ringed(6, 0.24, 0.42), stalk(0.6, 1)]), join([ringed(5, 0.19, 0.6, Math.PI), ringed(6, 0.24, 0.26), stalk(0.74, 1)])];
}

// ---------- 1. the fork ----------

function fork(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(3), low = s.low, Y = 2.4, RISE = 0.29, TW = 0.6, R = 0.44, FAR = 19, PAR = 16, NF = 8, GAP = 3, QUICK = 1.6, LEAD = 4; // letters: length of a piece, room for its start, and how far the leading copier runs behind
  const [one, two] = plates(s), MAX = 90, small = show(root, s.many(one, MAX, 'white', { rough: 0.45 })), large = show(root, s.many(two, MAX, 'white', { rough: 0.45 })), white = s.tone('white'), col = new T.Color();
  const seq = []; const letter = (n) => { const k = ((n % 512) + 512) % 512; if (!seq[k]) for (let i = 0; i < 512; i++) seq[i] = rand.pick(['A', 'T', 'G', 'C']); return seq[k]; };
  let o = 40.2; const wrong = new Map(); let nextSlip = o + 9, thrown = [], fixed = 0, made = 0, crew = null;
  // Middle line of the two arms behind the fork; d: distance from it.
  const arm = (d, k) => { const u = Math.min(1, d / 2.0), bend = u * u * (3 - 2 * u); return [-0.9 * d - 0.05 * bend, Y + k * (0.1 + 1.32 * bend), 0]; };
  // Where the backbone of a strand runs at letter n. half: +1 for the strand that goes up at the fork, −1 for the other; fresh: the new partner.
  const out = [0, 0, 0], mid = [0, 0, 0];
  const place = (n, k, fresh) => {
    const x = (n - o) * RISE; if (x > 0) { const a = Math.PI / 2 + (n - o) * TW + (k > 0 ? 0 : Math.PI); mid[0] = x; mid[1] = Y; mid[2] = 0; out[0] = x; out[1] = Y + Math.sin(a) * R; out[2] = Math.cos(a) * R; return; }
    const d = -x, c = arm(d, k), turn = Math.max(0, (o - n - LEAD) * TW) * ramp(d, 0.4, 1.8), a = (k > 0 ? Math.PI / 2 : -Math.PI / 2) + turn + (fresh ? Math.PI : 0); for (let i = 0; i < 3; i++) mid[i] = c[i]; out[0] = c[0]; out[1] = c[1] + Math.sin(a) * R; out[2] = c[2] + Math.cos(a) * R;
  };
  const up = new T.Vector3(), side = new T.Vector3(), ahead = new T.Vector3(1, 0, 0), M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(); let nS = 0, nL = 0;
  const plate = (ch, n, k, fresh, tone, off = 0) => { place(n, k, fresh); up.set(out[0] - mid[0], out[1] - mid[1], out[2] - mid[2]).normalize(); side.crossVectors(ahead, up).normalize(); V.crossVectors(up, side); M4.makeBasis(side, up, V); Q.setFromRotationMatrix(M4); const big = BIG[ch], m = big ? large : small, i = big ? nL++ : nS++; if (i >= MAX) return; m.turn(i, mid[0] + off * up.x, mid[1] + off * up.y, mid[2] + off * up.z, [R * 0.95, R, R * 0.95], Q).tint(i, tone); };
  const spine = (max, name) => { const r = s.rope(max, name, { r: 0.066, rough: 0.45 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }, strandA = spine(120, 'accent'), strandB = spine(120, 'steel'), newA = spine(70, 'orange'), frags = [0, 1, 2, 3].map(() => spine(40, 'orange')), beads = show(root, s.many('ball', 170, 'white', { r: 0.093, rough: 0.45 }));
  // The machines. Copiers are open in front so that the ladder stays in sight.
  const ringed = s.group(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ringed.add(s.sculpt([{ ball: [0, 0, 0], r: [0.2, 0.26, 0.21] }, { ball: [0.2, -0.05, 0], r: [0.16, 0.15, 0.15] }], i % 2 ? 'violet' : s.tone('violet').lerp(white, 0.25), { cell: low ? 0.07 : 0.04, melt: 0.08, at: [0, Math.sin(a) * 0.62, Math.cos(a) * 0.62], rot: [Math.PI / 2 - a, 0, 0], rough: 0.5 })); } ringed.position.set(0.42, Y, 0); root.add(ringed);
  const copier = () => { const g = s.group(s.sculpt([{ ball: [-0.05, 0, -0.42], r: [0.62, 0.62, 0.3] }, { ball: [-0.2, 0.55, -0.18], r: [0.42, 0.24, 0.36] }, { ball: [-0.15, -0.56, -0.18], r: [0.44, 0.22, 0.34] }, { ball: [0.34, 0.42, -0.1], r: [0.2, 0.24, 0.26] }], 'teal', { cell: low ? 0.09 : 0.055, melt: 0.16, rough: 0.5 }), s.ring(0.6, 0.12, 'gold', { at: [-0.75, 0, 0], rot: [0, Math.PI / 2, 0], rough: 0.5, seg: 48 })); root.add(g); return g; }, polA = copier(), polB = copier(); polB.scale.x = -1; polB.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.side = T.DoubleSide; } });
  const glue = s.ring(0.6, 0.11, 'pink', { rot: [0, Math.PI / 2, 0], rough: 0.5 }), mender = s.group(s.ring(0.62, 0.13, 'blue', { rot: [0, Math.PI / 2, 0], rough: 0.5 }), s.ball(0.22, 'blue', { at: [0, 0.75, 0] })), halo = s.ring(0.34, 0.03, 'bad', { plain: true, cast: false }), halo2 = s.ring(0.34, 0.03, 'bad', { plain: true, cast: false }); root.add(glue, mender, halo, halo2);
  const loose = show(root, s.many(one, 26, 'white', { rough: 0.5, cast: false })), LO = Array.from({ length: 26 }, (_, i) => ({ x: rand.range(-5, 4.6), y: i % 2 ? rand.range(4.0, 4.7) : rand.range(0.15, 0.7), z: rand.range(-1.3, 0.4), w: rand() * 6 })); LO.forEach((_, i) => loose.tint(i, TONE['ATGC'[i % 4]]));
  const isNewA = (n) => n < o - LEAD, startOf = (k) => (k + 1) * NF + GAP, isNewB = (n) => { const k = Math.floor(n / NF), j = (k + 1) * NF - 1 - n; return o >= startOf(k) + j / QUICK; };
  const E = new T.Euler(), q2 = new T.Quaternion(); let clock = 1, bad = null, back = 0;
  s.label('old ladder', () => root.visible && [3.4, Y + 0.6, 0], { side: 'top', plain: true }); s.label('copied in one go', () => root.visible && [-3.6, Y + 2.05, 0], { side: 'top', plain: true }); s.label('copied in pieces', () => root.visible && [-3.6, Y - 2.0, 0], { side: 'bottom', plain: true });
  s.anchor('unzip', () => root.visible && [0.42, Y + 0.62, 0.35]); s.anchor('lead', () => root.visible && polA.position.clone().add(new T.Vector3(-0.1, 0.5, 0.2))); s.anchor('lag', () => root.visible && polB.position.clone().add(new T.Vector3(0.1, -0.5, 0.2))); s.anchor('glue', () => root.visible && glue.position.clone().add(new T.Vector3(0, -0.6, 0.1))); s.anchor('error', () => root.visible && (halo.visible ? halo.position : thrown[0]?.at || polA.position)); s.anchor('crew', () => root.visible && (mender.visible ? mender.position : halo2.visible ? halo2.position : polA.position));
  return {
    root, slip() { nextSlip = o + 0.5; }, again() { wrong.clear(); thrown = []; made = fixed = 0; nextSlip = o + 6; },
    update(dt, t) {
      const v = 1.5 * p.speed; if (back > 0) back -= dt; else o += dt * v; // it stops for a moment while a wrong letter is taken out
      if (o > 1e5) o -= 512 * NF;
      if (o > nextSlip && v > 0) { const n = Math.floor(o - LEAD); made++; if (p.checks === 'none') wrong.set(n, { t: 0 }); else if (made % (p.checks === 'both' ? 2 : 6) === 0) wrong.set(n, { t: 0, missed: true }); else { thrown.push({ n, u: 0, ch: 'T', at: [0, 0, 0] }); back = 2.2; } nextSlip = o + (p.checks === 'none' ? 6 : 11); }
      nS = nL = 0; const n0 = Math.ceil(o - FAR), n1 = Math.floor(o + PAR), A = [], B = [], C = []; let nb = 0; const bead = (tone) => { if (nb < 170) beads.at(nb, out[0], out[1], out[2]).tint(nb++, tone); }, F = {};
      const tA = s.tone('accent'), tB = s.tone('steel'), tN = s.tone('orange');
      for (let n = n0; n <= n1; n++) {
        const ch = letter(n), co = PAIR[ch]; plate(ch, n, 1, false, col.copy(s.tone(TONE[ch]))); bead(tA); plate(co, n, -1, false, col.copy(s.tone(TONE[co]))); bead(tB);
        if (n < o && isNewA(n)) { const w = wrong.get(n), c2 = w && !w.fixed ? (co === 'T' ? 'G' : 'T') : co; plate(c2, n, 1, true, col.copy(s.tone(TONE[c2]))); bead(tN); }
        if (n < o && isNewB(n)) { const j = (Math.floor(n / NF) + 1) * NF - 1 - n; plate(ch, n, -1, true, col.copy(s.tone(TONE[ch]))); bead(j < 2 && o - n < NF * 1.6 ? s.tone('violet') : tN); (F[Math.floor(n / NF)] ??= []).push(n); }
      }
      small.show(Math.min(MAX, nS)).done(); large.show(Math.min(MAX, nL)).done(); beads.show(nb).done();
      const run = (a, b, k, fresh, list) => { for (let x = a; x < b; x += 1 / 3) { place(x, k, fresh); list.push([...out]); } place(b, k, fresh); list.push([...out]); return list; };
      strandA.set(run(o - FAR, o + PAR, 1, false, A)); strandB.set(run(o - FAR, o + PAR, -1, false, B)); newA.set(run(o - FAR, o - LEAD - 0.4, 1, true, C));
      const keys = Object.keys(F).map(Number).sort((a, b) => b - a); frags.forEach((r, i) => { const f = i < 3 ? F[keys[i]] : null, rest = i === 3 ? keys.slice(3).flatMap((k) => F[k]) : null, list = f || rest; r.show(Boolean(list?.length)); if (list?.length) r.set(run(Math.min(...list) + (i < 1 ? 0 : i === 1 ? 0.0 : -0.5), Math.max(...list) + (i > 1 ? 0.5 : 0), -1, true, [])); });
      // Put the machines where the work is.
      const seat = (g, n, k) => { place(n, k, false); g.position.set(mid[0], mid[1], 0); }; seat(polA, o - LEAD + 0.6, 1); polA.rotation.z = -0.35; const k = Math.floor((o - GAP) / NF) - 1, j = clamp((o - startOf(k)) * QUICK, 0, NF), nPol = (k + 1) * NF - 1 - j; seat(polB, nPol - 0.2, -1); polB.rotation.z = lerp(0.42, 0.05, ramp(o - nPol, 3, 9)); polB.rotation.y = 0;
      seat(glue, k * NF - 0.5 + (j >= NF - 0.5 ? 0 : -NF), -1); glue.rotation.z = 0; ringed.rotation.x -= dt * v * TW;
      // Mistakes: thrown out at once, or found later by the crew that patrols the new ladder.
      bad = null; for (const [n, w] of wrong) { w.t += dt; if (o - n > FAR) { wrong.delete(n); continue; } if (!w.fixed) bad ??= n; }
      halo.visible = bad !== null; if (bad !== null) { place(bad, 1, true); halo.position.set(lerp(mid[0], out[0], 0.5), lerp(mid[1], out[1], 0.5), lerp(mid[2], out[2], 0.5) + 0.12); halo.scale.setScalar(1 + 0.12 * Math.sin(t * 5)); }
      halo2.visible = false; mender.visible = p.checks === 'both'; if (mender.visible) { const goal = bad !== null && o - bad > 6 ? bad : o - 15; crew = crew === null ? goal : crew + clamp(goal - crew, -dt * 9, dt * 9 + dt * v); if (bad !== null && Math.abs(crew - bad) < 0.3) { const w = wrong.get(bad); w.hold = (w.hold || 0) + dt; crew = bad; if (w.hold > 1.2) { w.fixed = true; fixed++; } } seat(mender, crew, 1); } else crew = null;
      for (let i = thrown.length - 1; i >= 0; i--) { const q = thrown[i]; q.u += dt * 0.3; if (q.u > 1) { thrown.splice(i, 1); fixed++; continue; } place(q.n, 1, true); const f = ramp(q.u, 0.35, 1), g = nS < MAX ? nS++ : 0; q.at = [mid[0] + 0.7 * f, mid[1] - 0.25 + 0.62 * f, 0.55 + 0.35 * f]; E.set(0.4, 0, f * 4); q2.setFromEuler(E); small.show(Math.min(MAX, nS)); small.turn(g, q.at[0], q.at[1], q.at[2], R, q2).tint(g, s.tone('red')); small.done(); halo2.visible = true; halo2.position.set(q.at[0] - 0.2 * Math.sin(f * 4), q.at[1] + 0.2 * Math.cos(f * 4), q.at[2] + 0.12); }
      LO.forEach((q, i) => { E.set(t * 0.3 + q.w, t * 0.4 + i, q.w); q2.setFromEuler(E); loose.turn(i, q.x + 0.3 * Math.sin(t * 0.4 + q.w), q.y + 0.12 * Math.sin(t * 0.7 + i), q.z, 0.4, q2); }); loose.done();
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', v === 0 ? 'Standing still' : back > 0 ? 'Wrong letter: one step back, out with it' : 'Unzip, match, go on'); s.read('b', `${made} slips drawn, ${fixed} mended`); s.read('c', `In a real copy: ${tell(p.checks)}`);
    },
    chart: (ctx, w, h, c) => bars(ctx, w, h, c, p),
  };
}

const wrongs = (k) => RATE[k] * LETTERS, tell = (k) => ({ none: 'about 31,000 mistakes', proof: 'about 300 mistakes', both: 'about 1 mistake' })[k];

/** Mistakes in one copy of 3.1 billion letters, each step of the scale ten times the one before. */
function bars(ctx, w, h, c, p) {
  const thin = w < 520, x = thin ? 132 : 178, W = w - x - (thin ? 62 : 120), top = 5; label(ctx, thin ? 'mistakes in one copy' : 'mistakes in one copy of 3.1 billion letters', x, 18, { color: c.muted, size: 11 });
  for (let i = 0; i <= top; i++) { const X = x + (i / top) * W; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X, 26); ctx.lineTo(X, h - 20); ctx.stroke(); if (!thin || i % 2 === 0) label(ctx, (10 ** i).toLocaleString('en'), X, h - 6, { color: c.muted, size: 10, align: 'center' }); }
  [['none', thin ? 'enzyme alone' : 'copying enzyme alone'], ['proof', 'with proofreading'], ['both', thin ? 'and with repair' : 'and with the repair crew']].forEach(([k, t], i) => { const on = p.checks === k, y = 32 + i * 28, v = Math.max(0.06, Math.log10(wrongs(k))) / top; label(ctx, t, x - 10, y + 13, { color: on ? c.ink : c.muted, size: 11.5, align: 'right', weight: on ? 700 : 500 }); ctx.globalAlpha = on ? 1 : 0.35; ctx.fillStyle = c.accent; ctx.fillRect(x, y, v * W, 18); ctx.globalAlpha = 1; label(ctx, ({ none: '31,000', proof: '310', both: '1' })[k], x + v * W + 7, y + 13, { color: on ? c.ink : c.muted, size: 11.5 }); });
}

// ---------- 2. a library of letters ----------

function library(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(42), N = 1000, PER = 50, Q0 = new T.Quaternion(), E = new T.Euler();
  root.add(s.box(11.4, 0.1, 5.2, 'planks', { at: [0, -0.05, 0.6] }), s.box(11.4, 4.6, 0.1, 'plaster', { at: [0, 2.3, -1.32] }));
  // Four cases of five shelves with fifty books each.
  const CW = 2.5, SH = 0.6, X = (c) => (c - 1.5) * (CW + 0.1), Yb = (r) => 0.26 + r * SH; for (let c = 0; c < 4; c++) { for (const k of [-1, 1]) root.add(s.box(0.08, 3.4, 0.62, 'darkwood', { at: [X(c) + (k * (CW + 0.02)) / 2, 1.7, -0.95] })); for (let r = 0; r <= 5; r++) root.add(s.box(CW, 0.06, 0.6, 'darkwood', { at: [X(c), Yb(r) - 0.03, -0.95] })); root.add(s.box(CW, 3.3, 0.03, 'darkwood', { at: [X(c), 1.7, -1.24] }), s.box(CW + 0.16, 0.1, 0.68, 'darkwood', { at: [X(c), 3.42, -0.94] })); }
  const cover = s.box(1, 1, 1, 'white', { r: 0.08 }).geometry, books = show(root, s.many(cover, N, 'white', { rough: 0.75, tex: 'fabric' })), pages = show(root, s.many(new T.BoxGeometry(1, 1, 1), N, 'bone', { cast: false })), marks = show(root, s.many(new T.BoxGeometry(0.03, 0.24, 0.012), 3 * N, 'red', { plain: true, cast: false })), BK = [], tones = ['#6b5a48', '#35506b', '#4c6b4a', '#8a7a52', '#56607a', '#94846a', '#3f6a6c', '#5a6358'].map((c) => new T.Color(c));
  for (let c = 0; c < 4; c++) for (let r = 0; r < 5; r++) { let x = X(c) - CW / 2 + 0.05; for (let i = 0; i < PER; i++) { const w = 0.0465, h = 0.42 + 0.07 * rand(), d = 0.36 + 0.05 * rand(); const n = BK.length; BK.push({ x: x + w / 2, y: Yb(r) + h / 2, z: -0.9 + d * 0.1, h, d }); books.turn(n, x + w / 2, Yb(r) + h / 2, -0.88, [w * 0.94, h, d], Q0).tint(n, tones[(c * 5 + r * 3 + Math.floor(i / rand.int(4, 9))) % 8].clone().offsetHSL(0, 0, rand.range(-0.04, 0.04))); pages.turn(n, x + w / 2, Yb(r) + h / 2 + 0.006, -0.885, [w * 0.6, h, d * 0.94], Q0); x += w + 0.0015; } } books.done(); pages.done();
  // A reader with one volume on the table: four colours for the four letters.
  const reader = person(s, { h: 2.0, shirt: 'accent', hairstyle: 'bun', hair: 'darkwood', skirt: true }); reader.position.set(3.55, 0, 0.55); reader.rotation.y = -0.9; root.add(reader);
  const T0 = [1.0, 0.98, 1.0], top = s.group(s.box(2.1, 0.08, 1.1, 'wood', { at: [0, 0, 0] })); for (const [x, z] of [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]]) top.add(s.box(0.07, 0.94, 0.07, 'wood', { at: [x, -0.5, z] })); top.position.set(...T0); root.add(top);
  const page = s.paint(512, 340, (ctx, w, h) => { ctx.fillStyle = '#f7f1e2'; ctx.fillRect(0, 0, w, h); const cs = ['A', 'T', 'G', 'C'].map((k) => `#${s.tone(TONE[k]).getHexString()}`), r = s.rng(8); for (const x0 of [26, 276]) for (let y = 26; y < h - 24; y += 11) for (let x = 0; x < 210; x += 7) { ctx.fillStyle = cs[r.int(0, 3)]; ctx.fillRect(x0 + x, y, 5, 7); } }), open = s.surface(24, 1, 0.98, 0.64, 'white'); open.set((x) => 0.05 * Math.sqrt(Math.abs(x) * 2.2) * (1.1 - Math.abs(x))); const leafy = s.textured(open.geometry, page, { rough: 0.85, side: 'double' }); open.removeFromParent(); leafy.position.set(T0[0], T0[1] + 0.055, T0[2]); leafy.rotation.y = 0.12; root.add(leafy, s.box(1.02, 0.02, 0.68, 'brick', { at: [T0[0], T0[1] + 0.05, T0[2]], rot: [0, 0.12, 0] }));
  let clock = 1, found = [], first = 0; const count = () => (p.checks === 'none' ? 31 * N : p.checks === 'proof' ? 310 : 1);
  function renew() {
    const r = s.rng(p.checks.length * 7 + 5), want = p.checks === 'none' ? 3 * N : count(); found = []; let k = 0; // with 31 mistakes per book only three strips are drawn
    for (let i = 0; i < want; i++) { const b = p.checks === 'none' ? i % N : p.checks === 'both' ? 1 * 50 * 5 + 3 * 50 + 22 : r.int(0, N - 1), q = BK[b]; E.set(0, 0, r.range(-0.12, 0.12)); Q0.setFromEuler(E); marks.turn(k++, q.x, q.y + q.h / 2 - 0.09 - (p.checks === 'none' ? Math.floor(i / N) * 0.13 : 0.06 * r()), -0.872 + q.d / 2, p.checks === 'both' ? 1.5 : 1, Q0); found.push(b); } marks.show(k).done(); first = found[p.checks === 'none' ? 330 : p.checks === 'proof' ? found.findIndex((b) => b > 420 && b < 480) : 0] ?? found[0];
  }
  renew(); s.anchor('stray', () => root.visible && [BK[first].x, BK[first].y + BK[first].h / 2 - 0.05, -0.66]); s.anchor('book', () => root.visible && [T0[0] - 0.15, T0[1] + 0.12, T0[2] + 0.12]);
  return {
    root, renew,
    update(dt, t) { reader.joints.head.rotation.x = 0.12 + 0.05 * Math.sin(t * 0.7); if ((clock += dt) < 0.2) return; clock = 0; s.read('a', '3.1 billion letters in 1,000 books'); s.read('b', tell(p.checks)); s.read('c', p.checks === 'none' ? 'About 31 in every book' : p.checks === 'proof' ? 'One in every third book' : 'One in the whole library'); },
    chart: (ctx, w, h, c) => bars(ctx, w, h, c, p),
  };
}

// ---------- 3. doubling in a machine ----------

function machine(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(19), low = s.low;
  root.add(s.box(9.6, 0.14, 3.2, 'wood', { at: [0, 0.07, 0] }));
  // On the left the evidence: one hair with its root, on a white dish.
  root.add(s.lathe([[0, 0.02], [0.95, 0.02], [1.08, 0.1], [1.12, 0.1], [1.0, 0], [0, 0]], 'white', { at: [-3.35, 0.14, 0.75], rough: 0.2 })); const hairPts = [[-4.15, 0.24, 0.35], [-3.8, 0.3, 0.55], [-3.4, 0.26, 0.6], [-3.05, 0.3, 0.9], [-2.95, 0.25, 1.15]]; root.add(s.tube(hairPts, 0.016, 'darkwood', { seg: 60, tex: false }), s.loft([{ at: [-2.955, 0.25, 1.13], r: 0.018 }, { at: [-2.95, 0.24, 1.2], r: 0.05 }, { at: [-2.945, 0.235, 1.3], r: 0.065 }, { at: [-2.94, 0.23, 1.38], r: 0.02 }], 'bone', { seg: 16 }));
  // The machine: a metal block with small tubes, a hinged lid, a lamp for each temperature.
  const M = [-2.9, 0.14, -0.75]; root.add(s.box(2.6, 0.95, 1.5, 'white', { r: 0.12, at: [M[0], M[1] + 0.48, M[2]] }), s.box(1.7, 0.1, 1.0, 'steel', { at: [M[0] - 0.25, M[1] + 0.99, M[2]] }), s.box(2.0, 0.1, 1.25, 'grey', { r: 0.05, at: [M[0] - 0.25, M[1] + 1.55, M[2] - 0.72], rot: [-1.15, 0, 0] })); const tubes = show(root, s.many(new T.LatheGeometry([[0, -0.2], [0.03, -0.18], [0.06, 0.02], [0.065, 0.14], [0.08, 0.14], [0.08, 0.17], [0, 0.18]].map(([x, y]) => new T.Vector2(x, y)), 14), 24, 'ice', { rough: 0.15 })); for (let i = 0; i < 24; i++) tubes.at(i, M[0] - 0.95 + (i % 8) * 0.2, M[1] + 1.06, M[2] - 0.28 + Math.floor(i / 8) * 0.28); tubes.done();
  const lights = ['hot', 'cold', 'warn'].map((n, i) => { const m = s.ball(0.075, n, { at: [M[0] + 0.72 + i * 0.2, M[1] + 0.62, M[2] + 0.77], glow: 0.8 }); m.material = m.material.clone(); root.add(m); return m; });
  // One tube enlarged: double strands that part, pick up a primer and are completed.
  const L = [1.35, 2.75], R = 2.25; root.add(s.ring(R, 0.045, 'muted', { at: [L[0], L[1], -0.55] })); const disc = s.cyl(R, 0.05, 'ice', { at: [L[0], L[1], -0.85], rot: [Math.PI / 2, 0, 0], cast: false }); disc.material = disc.material.clone(); root.add(disc, s.tube([[M[0] + 0.45, M[1] + 1.1, M[2]], [L[0] - R + 0.05, L[1] - 0.4, -0.5]], 0.012, 'muted', { cast: false }));
  const LEN = 12, half = (() => { const P = [], N = [], C = [], add = (g, c) => { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b); }, r = s.rng(4); const line = new T.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const u = i / 24, a = u * 5.6; return new T.Vector3((u - 0.5) * 1.5, Math.cos(a) * 0.15, Math.sin(a) * 0.15); })); add(new T.TubeGeometry(line, low ? 30 : 60, 0.032, 7), new T.Color(1, 1, 1)); for (let i = 0; i < LEN; i++) { const u = (i + 0.5) / LEN, a = u * 5.6, g = new T.CylinderGeometry(0.026, 0.026, 0.15, 6); g.translate(0, 0.075, 0).rotateX(a).translate((u - 0.5) * 1.5, 0, 0); add(g, s.tone(TONE['ATGC'[r.int(0, 3)]])); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; })();
  const SHOWN = 5, MAX = 2 ** SHOWN, old = s.many(half, MAX * 2, 'white', { rough: 0.5, vertexColors: true }), fresh = s.many(half, MAX * 2, 'white', { rough: 0.5, vertexColors: true }), bits = s.many(new T.CapsuleGeometry(0.045, 0.22, 4, 8).rotateZ(Math.PI / 2), MAX * 2, 'orange', { cast: false }), dots = s.many('ball', 420, 'orange', { r: 0.03, cast: false, glow: 0.3 }); for (const m of [old, fresh, bits, dots]) root.add(m.mesh); const DOT = Array.from({ length: 420 }, () => { const a = rand() * TAU, r = Math.sqrt(rand()) * (R - 0.12); return [L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r, rand.range(-0.6, -0.3)]; });
  // Seats for 1, 2, 4 … 32 double strands in the round window.
  const seat = (level, i) => { const n = 2 ** level, cols = [1, 1, 2, 2, 4, 4][level], rows = n / cols, k = [2.1, 1.7, 1.05, 0.92, 0.62, 0.52][level]; return [L[0] + ((i % cols) - (cols - 1) / 2) * 1.62 * k, L[1] + (Math.floor(i / cols) - (rows - 1) / 2) * Math.min(1.5, 3.3 / Math.max(1, rows)) * -1, k]; };
  const Q = new T.Quaternion(), QF = new T.Quaternion().setFromEuler(new T.Euler(Math.PI, 0, 0)), E = new T.Euler(), q = new T.Quaternion(); let clock = 1;
  const heat = (f) => (f < 0.3 ? 95 : f < 0.55 ? 60 : 72), state = () => { const c = Math.min(35, p.cycles), n = Math.min(34, Math.floor(c + 1e-6)), f = c >= 35 ? 1 : c - n; return [n, f]; };
  s.label('hair with root', () => root.visible && [-3.35, 0.2, 1.75], { side: 'bottom', plain: true }); const temp = s.label('95 °C', () => root.visible && [M[0] - 0.25, M[1] + 1.95, M[2]], { side: 'top', tone: 'hot' }), times = s.label('', () => root.visible && p.cycles > SHOWN && [L[0], L[1] - R + 0.28, 0], { side: 'center' });
  s.anchor('block', () => root.visible && [M[0] - 0.25, M[1] + 1.08, M[2] + 0.3]); s.anchor('root', () => root.visible && [-2.945, 0.26, 1.3]); let tip = [L[0], L[1], 0]; s.anchor('primer', () => root.visible && tip); s.anchor('crowd', () => root.visible && [L[0] + 0.9, L[1] + 0.9, 0]);
  return {
    root,
    update(dt, t) {
      const [n, f] = state(), lvl = Math.min(SHOWN - 1, n), more = n >= SHOWN, g = more ? 1 : f, apart = ramp(g, 0.03, 0.28), stick = ramp(g, 0.32, 0.5), build = ramp(g, 0.57, 0.98), T0 = heat(f), k = 2 ** lvl;
      let a = 0; for (let i = 0; i < k; i++) { const from = seat(lvl, i); for (const j of [0, 1]) {
        const to = seat(lvl + 1, i * 2 + j), z = lerp(from[2], to[2], apart), x = lerp(from[0], to[0], apart), y = lerp(from[1], to[1], apart) + (j ? -1 : 1) * 0.0, w = 0.05 * Math.sin(t * 1.3 + i * 2 + j); E.set(w + (j ? Math.PI : 0) + t * 0.12, 0, 0.06 * Math.sin(t + i * 3 + j)); q.setFromEuler(E); old.turn(a, x, y, 0, z, q).tint(a, j ? 'steel' : 'accent');
        // The new half grows from its primer, along the old one.
        const bx = (j ? 1 : -1) * 0.62 * z; if (stick > 0.01) { bits.turn(a, x + bx, y + (1 - stick) * 0.5, 0.12, z * stick, Q); if (!a) tip = [x + bx, y, 0.15]; } else bits.hide(a);
        E.set(w + (j ? 0 : Math.PI) + t * 0.12, 0, 0.06 * Math.sin(t + i * 3 + j)); q.setFromEuler(E); if (build > 0.01) fresh.turn(a, x + (j ? 1 : -1) * 0.75 * z * (1 - build), y, 0, [z * build, z, z], q).tint(a, 'orange'); else fresh.hide(a); a++; } }
      for (; a < MAX * 2; a++) { old.hide(a); fresh.hide(a); bits.hide(a); } old.done(); fresh.done(); bits.done(); void QF;
      const extra = more ? Math.round(clamp((n + f - SHOWN) / 12, 0, 1) * 420) : 0; DOT.forEach(([x, y, z], i) => dots.at(i, x + 0.03 * Math.sin(t + i), y, z, i < extra ? 1 : 0)); dots.done(); times.set(more ? `and ${copies(n + f)} in all` : '');
      disc.material.color.copy(s.tone('ice')).lerp(s.tone('hot'), T0 === 95 ? 0.3 : T0 === 72 ? 0.12 : 0); lights.forEach((m, i) => { m.material.emissiveIntensity = [95, 60, 72][i] === T0 ? 1.4 : 0.05; }); temp.set(`${T0} °C`);
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', p.cycles === 0 ? 'One piece of DNA' : T0 === 95 ? '95 °C: the two halves part' : T0 === 60 ? '60 °C: starters find their place' : '72 °C: the missing half is built'); s.read('b', `Round ${Math.min(35, n + 1)}: ${n + (f > 0.95 ? 1 : 0) < 1 ? '1 copy' : `${copies(n + (f > 0.95 ? 1 : 0))} copies`}`); s.read('c', n < 10 ? 'Doubles in every round' : n < 28 ? 'Not enough to see yet' : 'Enough to read the pattern');
    },
    chart(ctx, w, h, c) {
      const W1 = Math.min(250, w * 0.36), [n, f] = state(), prof = [[0, 72], [0.03, 95], [0.27, 95], [0.33, 60], [0.52, 60], [0.57, 72], [0.97, 72], [1, 72]], A = plot(ctx, { x: 48, y: 12, w: W1, h: h - 38, xmin: 0, xmax: 1, ymin: 50, ymax: 100, grid: 2, c, xlabel: 'one round', series: [{ data: prof, color: c.hot, width: 2.4 }] }); for (const v of [60, 72, 95]) label(ctx, `${v} °C`, 42, A.my(v) + 4, { color: c.muted, size: 10, align: 'right' }); const i = Math.max(1, prof.findIndex((q2) => q2[0] >= f)), v = lerp(prof[i - 1][1], prof[i][1], (f - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1)); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(A.mx(f), A.my(v), 5, 0, TAU); ctx.fill();
      const x0 = 48 + W1 + 92, B = plot(ctx, { x: x0, y: 12, w: w - x0 - 30, h: h - 38, xmin: 0, xmax: 35, ymin: 0, ymax: 10.6, grid: 2, c, xlabel: 'rounds, 0 to 35', series: [{ data: [[0, 0], [35, 35 * Math.log10(2)]], color: c.accent, width: 2.4 }] }); [[0, '1'], [3, '1,000'], [6, 'a million'], [9, 'a billion']].forEach(([q2, tx]) => label(ctx, tx, x0 - 6, B.my(q2) + 4, { color: c.muted, size: 10, align: 'right' })); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(B.mx(n + f), B.my((n + f) * Math.log10(2)), 5, 0, TAU); ctx.fill(); label(ctx, 'copies', x0 + 6, 24, { color: c.accent, size: 11 });
    },
  };
}
const copies = (n) => { const v = 2 ** n; return v < 1000 ? `${Math.round(v)}` : v < 1e6 ? `${(Math.round(v / 100) * 100).toLocaleString('en')}` : v < 1e9 ? `${fmt(v / 1e6, 0)} million` : `${fmt(v / 1e9, 0)} billion`; };

// ---------- 4. comparing two samples ----------

function gel(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(61), X0 = -3.35, X1 = 0.95, TOP = 3.75, LOW = 0.62;
  root.add(s.box(9.6, 0.14, 3.0, 'wood', { at: [0, 0.07, 0] }));
  // An upright gel between two glass plates, in a trough of salt water, with a wire at the top and at the bottom.
  const W = X1 - X0 + 0.5, cx = (X0 + X1) / 2; root.add(s.box(W, 0.55, 1.1, 'glass', { opacity: 0.3, at: [cx, 0.42, 0], cast: false }), s.box(W - 0.1, 0.36, 1.0, 'water', { opacity: 0.4, at: [cx, 0.34, 0], cast: false }), s.box(W - 0.35, TOP - 0.35, 0.09, s.c.dark ? '#24304a' : '#c9d9ea', { at: [cx, (TOP + 0.75) / 2, -0.07], rough: 0.25, cast: true })); for (const x of [X0 - 0.16, X1 + 0.16]) root.add(s.box(0.14, TOP + 0.25, 0.36, 'black', { r: 0.04, at: [x, (TOP + 0.55) / 2, 0] }));
  root.add(s.box(W, 0.12, 0.5, 'grey', { at: [cx, TOP + 0.42, -0.02] }), s.tube([[X1 + 0.16, TOP + 0.45, 0], [X1 + 0.7, TOP + 0.5, 0.1], [X1 + 0.75, 1.6, 0.3], [X1 + 0.62, 0.16, 0.4]], 0.035, 'black'), s.tube([[X1 + 0.2, 0.55, 0.2], [X1 + 0.55, 0.6, 0.4], [X1 + 0.5, 0.18, 0.7]], 0.035, 'red')); const comb = s.group(); root.add(comb);
  const LANE = ['hair', 'A', 'B', 'C'], lx = (i) => X0 + 0.55 + i * 1.08, WL = 0.7; for (let i = 0; i < 4; i++) comb.add(s.box(WL + 0.06, 0.16, 0.05, 'white', { at: [lx(i), TOP + 0.12, 0.03], opacity: 0.7 }));
  // Every person has two copies of each place, with their own number of repeats. The hair came from C; B is a brother of C; A is a stranger.
  const G = PLACES.map(([, , n]) => { const r = () => rand.int(0, n), a = [r(), r()], mum = r(), dad = r(); const C = [mum, dad], B = [rand() < 0.5 ? mum : r(), rand() < 0.5 ? dad : r()]; return { hair: C, A: a, B, C }; }); G[0].A = [G[0].C[0], 5]; G[2].A = [G[2].C[1], (G[2].C[0] + 4) % 9];
  G.forEach((g, i) => { if (g.A.slice().sort().join() === g.C.slice().sort().join()) g.A[0] = (g.A[0] + 2) % (PLACES[i][2] + 1); }); // a stranger may share a band, but no whole place
  const len = (i, k) => PLACES[i][1] + k * 4, DYE = ['blue', 'green', 'gold', 'red'], sorted = (a) => [...a].sort((x, y) => x - y).join(), equal = (i, who) => sorted(G[i].hair) === sorted(G[i][who]);
  const bar = s.box(WL, 0.055, 0.05, 'white', { r: 0.02 }).geometry, bands = s.many(bar, 13 * 8, 'white', { rough: 0.35, cast: false }), glow = s.many(s.box(WL + 0.12, 0.13, 0.01, 'white', { r: 0.004 }).geometry, 13 * 8, 'white', { opacity: 0.35, cast: false, plain: true }); root.add(bands.mesh, glow.mesh); const guide = s.many(new T.BoxGeometry(1, 0.012, 0.012), 26, 'good', { cast: false, plain: true }); root.add(guide.mesh); const Q = new T.Quaternion();
  // Pieces run at a speed that falls with the logarithm of their length, all through the same field.
  const run = (L) => (3.7 / 60) * (1 - 0.74 * Math.log(L / 105) / Math.log(3.4)), yOf = (L, m) => Math.max(0.32, TOP - 0.02 - run(L) * m);
  const folk = [['A', { shirt: 'orange', hairstyle: 'short', hair: 'black' }], ['B', { shirt: 'grey', hairstyle: 'short', hair: 'brown' }], ['C', { shirt: 'violet', hairstyle: 'short', hair: 'brown' }]].map(([k, o], i) => { const g = person(s, { h: 2.15, ...o }); g.position.set(2.35 + i * 0.98, 0.14, -0.35 + (i % 2) * 0.25); g.rotation.y = -0.35; root.add(g); s.label(k, () => root.visible && [2.35 + i * 0.98, 2.62, 0], { side: 'top' }); return g; });
  LANE.forEach((k, i) => s.label(k, () => root.visible && [lx(i), TOP + 0.62, 0.1], { side: 'top', plain: true })); const mark = s.ring(0.42, 0.035, 'good', { rot: [Math.PI / 2, 0, 0], plain: true, cast: false }); root.add(mark);
  let clock = 1, shownAt = [], odds = 1; const renew = () => { odds = PLACES.slice(0, p.places).reduce((a, [q]) => a * q, 1); };
  renew(); const count = (who) => Array.from({ length: p.places }, (_, i) => equal(i, who)).filter(Boolean).length;
  s.anchor('lanes', () => root.visible && [lx(0), Math.max(0.95, yOf(330, p.minutes) - 0.45), 0.12]); s.anchor('match', () => root.visible && [lx(3), yOf(len(0, G[0].C[1]), p.minutes), 0.12]); s.anchor('other', () => { for (let i = 0; i < p.places; i++) for (const a of G[i].A) if (!G[i].hair.includes(a) && i) return root.visible && [lx(1), yOf(len(i, a), p.minutes), 0.12]; return root.visible && [lx(1), 2, 0.12]; }); s.anchor('suspect', () => root.visible && [folk[2].position.x, 1.75, 0]);
  return {
    root, renew,
    update(dt, t) {
      let n = 0, g = 0; shownAt = []; const m = p.minutes, fuzzy = 0.6 + 0.4 * ramp(m, 0, 25); for (let i = 0; i < 13; i++) for (let w = 0; w < 4; w++) for (const k of [0, 1]) { const at = G[i][LANE[w]][k], y = yOf(len(i, at), m), on = i < p.places ? 1 : 0, j = n++; bands.turn(j, lx(w), y, 0.02, [on, on, on], Q).tint(j, DYE[i % 4]); glow.turn(j, lx(w), y, -0.005, [on, on * fuzzy, on], Q).tint(j, DYE[i % 4]); } bands.done(); glow.done();
      // Lines join the bands of the hair with the lane that agrees everywhere.
      const full = m > 12; for (let i = 0; i < 13; i++) for (const k of [0, 1]) { const y = yOf(len(i, G[i].C[k]), m); guide.turn(g++, (lx(0) + lx(3)) / 2, y, -0.02, full && i < p.places ? [lx(3) - lx(0), 1, 1] : [0, 0, 0], Q); } guide.done(); const sure = p.places >= 8 && full; mark.visible = sure; mark.position.set(folk[2].position.x, 0.2, folk[2].position.z); mark.scale.setScalar(1 + 0.05 * Math.sin(t * 3)); folk.forEach((f, i) => { f.joints.head.rotation.y = 0.15 * Math.sin(t * 0.6 + i * 2); });
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', m < 1 ? 'Everything starts at the top' : m < 20 ? 'Short pieces pull ahead' : 'Bands are apart: compare them'); s.read('b', `Agree with the hair: A ${count('A')}, B ${count('B')}, C ${count('C')} of ${p.places}`); s.read('c', `Chance that a stranger agrees: 1 in ${words(1 / odds)}`);
    },
    chart(ctx, w, h, c) {
      let q = 0; const D = [[0, 0], ...PLACES.map(([a], i) => { q -= Math.log10(a); return [i + 1, q]; })], { mx, my } = plot(ctx, { x: 122, y: 12, w: w - 262, h: h - 38, xmin: 0, xmax: 13, ymin: 0, ymax: 16, grid: 4, c, xlabel: 'places compared, 0 to 13', series: [{ data: [[0, 9.9], [13, 9.9]], color: c.muted, dash: [4, 4], width: 1.3 }, { data: D, color: c.accent, width: 2.5 }] }); [[0, '1 in 1'], [4, '1 in 10,000'], [8, '1 in 100 million'], [12, '1 in a million million']].forEach(([v, t]) => label(ctx, t, 116, my(v) + 4, { color: c.muted, size: 10, align: 'right' }));
      label(ctx, 'people on Earth', mx(13) + 6, my(9.9) + 4, { color: c.muted, size: 11 }); label(ctx, 'a stranger agrees', mx(13) + 6, my(D[13][1]) + 6, { color: c.accent, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.places), my(D[p.places][1]), 5, 0, TAU); ctx.fill();
    },
  };
}
const words = (v) => { for (const [n, t] of [[1e15, 'million billion'], [1e12, 'thousand billion'], [1e9, 'billion'], [1e6, 'million']]) if (v >= n) return `${fmt(v / n, v / n < 10 ? 1 : 0)} ${t}`; return Math.round(v).toLocaleString('en'); };
