// Measuring acids and holding pH steady. Burette: pH from the charge balance of the real acids (strong, weak, three-step),
// with indicators that change colour at their true pH. Buffer: the same acid in water and in a phosphate buffer.
// Blood: bicarbonate and carbon dioxide (Henderson–Hasselbalch), lungs that answer by Winters' rule, slow kidneys.
import { fmt, clamp, plot, label } from '../kit.js';
import { burette, meter, organ, stand, table, vessel } from '../sim/props.js';

const KW = 1e-14, BASE = 0.1; // mol of sodium hydroxide per litre in the burette
// What is in the flask: pKa of each hydrogen (none: a strong acid), mmol of molecules, mmol that potassium has already
// neutralised in the fruit (salt), and how to talk about the result
const SAMPLE = {
  lemon: { name: 'Lemon juice, 5 mL', pk: [3.13, 4.76, 6.4], n: 1.5, mL: 5, M: 192.1, acid: 'citric acid', tint: '#f3eeb8' },
  orange: { name: 'Orange juice, 10 mL', pk: [3.13, 4.76, 6.4], n: 0.667, salt: 0.5, mL: 10, M: 192.1, acid: 'citric acid', tint: '#f3d9a0' },
  vinegar: { name: 'Vinegar, 3 mL', pk: [4.76], n: 2.5, mL: 3, M: 60.05, acid: 'acetic acid', tint: '#dfeaee' },
  hcl: { name: 'Hydrochloric acid, 25 mL', pk: [], n: 2.5, mL: 25, M: 36.46, acid: 'hydrogen chloride', tint: '#dfeaee' },
  unknown: { name: 'Unknown acid, 25 mL', pk: [], n: 3.2, mL: 25, M: 36.46, acid: 'acid', tint: '#dfeaee' },
};
const groups = (q) => q.n * Math.max(1, q.pk.length) - (q.salt || 0); // mmol of hydrogen it still has to give
/** Average number of hydrogens each molecule has given away at this pH. */
function given(pk, pH) {
  if (!pk.length) return 1;
  const h = 10 ** -pH; let term = 1, sum = 1, top = 0; pk.forEach((k, i) => { term *= 10 ** -k / h; sum += term; top += (i + 1) * term; });
  return top / sum;
}
/** pH at which all charges balance: V0 mL with n mmol of acid, plus `base` mmol of sodium hydroxide (minus: strong acid) in V mL. */
export function balance(pk, n, base, V) {
  let lo = -1, hi = 15; for (let i = 0; i < 46; i++) { const m = (lo + hi) / 2, h = 10 ** -m; if (h + base / V > KW / h + (n / V) * given(pk, m)) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// Indicators: the pH where they turn, colour before and after (null: colourless)
const DYE = { phph: { name: 'Phenolphthalein', a: 8.2, b: 9.8, from: null, to: '#e0458f' }, btb: { name: 'Bromothymol blue', a: 6, b: 7.6, from: '#e6c22e', to: '#2f6fc0' }, orange: { name: 'Methyl orange', a: 3.1, b: 4.4, from: '#d8412f', to: '#eebb36' } };
const PHOS = 7.2; // pKa of the buffer in “Water and buffer”

export default {
  id: 'titration',
  label: 'A burette on a stand drips base into a flask of lemon juice, beside a pH meter and an enlarged view of the acid',
  shadow: 7,
  views: {
    home: { from: [0.4, 3.7, 12.4], at: [0.2, 2.45, 0] },
    flask: { from: [-1.6, 2.4, 6.4], at: [-1.75, 1.55, 0] },
    tube: { from: [-1.3, 4.1, 6.6], at: [-1.7, 3.5, 0] },
    box: { from: [2.6, 3, 8], at: [2.4, 2.2, 0] },
    pair: { from: [0.2, 3.4, 11.4], at: [0.1, 1.85, 0] },
    blood: { from: [0.3, 3, 12], at: [0.2, 2.55, 0] },
    chest: { from: [-1.9, 3, 7.8], at: [-1.95, 2.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'drip', options: [{ value: 'drip', label: 'Burette', view: 'home' }, { value: 'pair', label: 'Water and buffer', view: 'pair' }, { value: 'blood', label: 'Your blood', view: 'blood' }] },
    sample: { label: 'In the flask', value: 'lemon', options: [{ value: 'lemon', label: 'Lemon juice' }, { value: 'orange', label: 'Orange juice' }, { value: 'vinegar', label: 'Vinegar' }, { value: 'hcl', label: 'Strong acid' }, { value: 'unknown', label: 'Unknown' }], when: (p) => p.mode === 'drip' },
    dye: { label: 'Indicator', value: 'phph', options: [{ value: 'phph', label: 'Phenolphthalein' }, { value: 'btb', label: 'Bromothymol blue' }, { value: 'orange', label: 'Methyl orange' }], when: (p) => p.mode === 'drip' },
    tap: { label: 'Tap', value: 'drops', options: [{ value: 'shut', label: 'Closed' }, { value: 'drops', label: 'Drops' }, { value: 'open', label: 'Open' }], when: (p) => p.mode === 'drip' },
    added: { label: 'Base added', min: 0, max: 50, step: 0.1, value: 0, unit: 'mL', digits: 1, when: (p) => p.mode === 'drip' },
    dose: { label: 'Acid added (minus: base)', min: -6, max: 6, step: 0.1, value: 0, unit: 'mL', digits: 1, when: (p) => p.mode === 'pair' },
    power: { label: 'Strength of the buffer', min: 10, max: 200, step: 10, value: 100, unit: 'mmol/L', when: (p) => p.mode === 'pair' },
    breath: { label: 'Breathing', value: 'auto', options: [{ value: 'auto', label: 'By itself' }, { value: 'held', label: 'Held' }, { value: 'fast', label: 'Far too fast' }], when: (p) => p.mode === 'blood' },
    lungsOn: { label: 'Lungs may answer', value: true, when: (p) => p.mode === 'blood' && p.breath === 'auto' },
  },
  actions: { fresh: { label: 'Fresh sample', primary: true }, one: 'Add 1 mL of acid', lemon: 'Eat a lemon', sprint: 'Run a sprint', wait: 'Wait a day', again: 'Start again' },
  readouts: { a: { drip: 'Sample', pair: 'Glasses', blood: 'You see' }, b: 'pH', c: { drip: 'Base added', pair: 'Acid added', blood: 'In each litre' }, d: { drip: 'Result', pair: 'The buffer', blood: 'The body' } },
  notes: {
    tapSpot: { title: 'The burette', text: 'A glass tube with a scale and a tap. It shows how much base has run out, to a tenth of a millilitre.' },
    juice: { title: 'The flask', text: 'The sample, water, and two drops of indicator. A small magnet stirs it.' },
    sponge: { title: 'The buffer', text: 'Half of its particles carry a hydrogen, half do not. It can catch hydrogen and let it go.' },
    plain: { title: 'Pure water', text: 'Nothing here can catch the acid.' },
    lungsNote: { title: 'Lungs', text: 'They breathe out carbon dioxide, the gas form of the acid. The answer comes within minutes.' },
    kidneysNote: { title: 'Kidneys', text: 'They put acid into the urine and fresh bicarbonate into the blood. That takes hours to days.' },
  },
  anchors: ['cloud', 'holder', 'loose', 'needle', 'needle2', 'catcher', 'bicarb', 'gasOut', 'level'],
  chart: { height: 156, label: 'pH against what was added, or against time' },

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    const cell = room(s), scenes = { drip: drip(s, cell), pair: pair(s, cell), blood: blood(s, cell) };
    const run = (k, f) => () => { s.set('mode', k); scenes[k][f](); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; cell.clear(); scenes[v].start(); },
        sample: () => scenes.drip.start(), dye: () => scenes.drip.paint(), power: () => scenes.pair.start(),
      },
      act: { fresh() { s.set('mode', 'drip'); s.set('added', 0); scenes.drip.start(true); }, one() { s.set('mode', 'pair'); s.set('dose', Math.min(6, p.dose + 1)); }, lemon: run('blood', 'lemon'), sprint: run('blood', 'sprint'), wait: run('blood', 'wait'), again: () => scenes[p.mode].start() },
      update(dt, t) { scenes[p.mode].update(dt, t); cell.update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Axes for a pH curve: pH on the left, a name for the other side. */
function axes(ctx, w, h, c, { xmin, xmax, ymin = 0, ymax = 14, x, series, ticks = [0, 7, 14] }) {
  const m = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin, xmax, ymin, ymax, series }); label(ctx, 'pH', 54, 24, { color: c.accent, size: 13 });
  for (const v of ticks) label(ctx, String(v), 40, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, x, w - 18, h - 8, { color: c.muted, size: 11, align: 'right' });
  return m;
}
const spot = (ctx, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); };

// ---------- the enlarged view: who holds the hydrogen ----------

function room(s) {
  const { THREE } = s, root = s.add(s.group()), rand = s.rng(15), C = [2.55, 2.35, 0], B = [1.8, 1.45, 0.8], N = 48;
  for (const x of [-1, 1]) for (const y of [-1, 1]) root.add(s.cyl(0.012, B[2] * 2, 'muted', { rot: [Math.PI / 2, 0, 0], at: [C[0] + x * B[0], C[1] + y * B[1], 0], cast: false, r: 0, seg: 8 }));
  for (const z of [-1, 1]) for (const k of [-1, 1]) root.add(s.cyl(0.012, B[0] * 2, 'muted', { rot: [0, 0, Math.PI / 2], at: [C[0], C[1] + k * B[1], z * B[2]], cast: false, r: 0, seg: 8 }), s.cyl(0.012, B[1] * 2, 'muted', { at: [C[0] + k * B[0], C[1], z * B[2]], cast: false, r: 0, seg: 8 }));
  const lines = [0, 1].map(() => { const r = s.rope(1, 'muted', { r: 0.01, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  const body = s.many('ball', N, 'white', { r: 0.17, seg: 3, rough: 0.5 }), H = s.many('ball', 64, 'red', { r: 0.095, seg: 3, rough: 0.4 }), other = s.many('ball', 40, 'blue', { r: 0.14, seg: 3, rough: 0.5 }), steam = s.many('ball', 48, 'sky', { r: 0.1, opacity: 0.55, cast: false }); root.add(body.mesh, H.mesh, other.mesh, steam.mesh);
  const any = () => new THREE.Vector3(C[0] + rand.range(-1, 1) * (B[0] - 0.25), C[1] + rand.range(-1, 1) * (B[1] - 0.25), rand.range(-1, 1) * (B[2] - 0.2)), vel = () => new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.32);
  // Holders keep a little distance from each other, so that they can be counted.
  const spots = []; for (let gap = 0.75; spots.length < N; gap *= 0.98) for (let k = 0; k < 40 && spots.length < N; k++) { const q = any(); if (spots.every((o) => o.distanceTo(q) > gap)) spots.push(q); }
  const P = spots.map((q) => ({ home: q, at: q.clone(), f: rand() * 6.3, k: 0, h: false })), Hs = Array.from({ length: 64 }, () => ({ at: any(), v: vel(), k: 0, host: -1 })), O = Array.from({ length: 40 }, () => ({ at: any(), v: vel(), k: 0 })), S = Array.from({ length: 48 }, () => ({ at: any(), k: 0 }));
  let want = { bodies: 0, held: 0, free: 0, other: 0 }, next = 0, tie = null; const v = new THREE.Vector3();
  const puff = (at) => { const o = S[next = (next + 1) % S.length]; o.at.copy(at); o.k = 1; };
  const drift = (o, dt, pace) => { o.at.addScaledVector(o.v, dt * pace); if (rand() < dt * 1.3) o.v.copy(vel()); [o.at.x, o.at.y, o.at.z].forEach((x, k) => { const d = x - C[k], l = B[k] - 0.12; if (Math.abs(d) > l) { o.at.setComponent(k, C[k] + Math.sign(d) * l); o.v.setComponent(k, -Math.sign(d) * Math.abs(o.v.getComponent(k))); } }); };
  s.anchor('holder', () => { const q = P.find((o, i) => i < want.bodies && o.h && o.at.z > 0 && o.at.x < C[0] + 0.6); return root.visible && q && q.at; }); s.anchor('loose', () => { const q = Hs.find((o) => o.host === -1 && o.k > 0.6 && o.at.z > -0.2); return root.visible && q && q.at; });
  s.anchor('catcher', () => { const q = P.find((o, i) => i < want.bodies && !o.h && o.at.z > 0); return root.visible && q && q.at; }); s.anchor('gasOut', () => { const q = O.find((o) => o.k > 0.5); return root.visible && q && q.at; });
  return {
    root,
    clear() { Hs.forEach((o) => { o.k = 0; o.host = -1; }); O.forEach((o) => { o.k = 0; }); P.forEach((o) => { o.h = false; o.k = 0; }); },
    /** bodies: particles that can hold a hydrogen · held: how many do · free: loose hydrogens · other: a second kind. */
    show(w, { from, tone = 'gold', second = 'blue', instant = false } = {}) {
      want = { bodies: Math.min(N, Math.round(w.bodies)), held: Math.min(N, Math.round(w.held)), free: Math.min(20, Math.round(w.free)), other: Math.min(40, Math.round(w.other || 0)) };
      const key = `${tone}|${second}|${from}`; if (key !== tie) { tie = key; for (let i = 0; i < N; i++) body.tint(i, tone); for (let i = 0; i < 40; i++) other.tint(i, second); lines[0].set([from, [C[0] - B[0], C[1] + B[1], B[2]]]); lines[1].set([from, [C[0] - B[0], C[1] - B[1], B[2]]]); }
      if (instant) { this.clear(); for (let i = 0; i < want.held; i++) { const o = Hs[i]; o.host = (i * 7) % Math.max(1, want.bodies); while (P[o.host].h) o.host = (o.host + 1) % N; P[o.host].h = true; o.at.copy(P[o.host].at); o.k = 1; } for (let i = 0; i < want.free; i++) Hs[want.held + i].k = 1; for (let i = 0; i < want.other; i++) O[i].k = 1; P.forEach((o, i) => { o.k = i < want.bodies ? 1 : 0; }); }
    },
    update(dt, t) {
      P.forEach((o, i) => { o.k += ((i < want.bodies ? 1 : 0) - o.k) * Math.min(1, dt * 4); o.at.set(o.home.x + Math.sin(t * 0.7 + o.f) * 0.06, o.home.y + Math.cos(t * 0.6 + o.f * 2) * 0.06, o.home.z + Math.sin(t * 0.5 + o.f * 3) * 0.05); if (o.k > 0.02) body.at(i, o.at.x, o.at.y, o.at.z, o.k); else body.hide(i); });
      const live = Hs.filter((o) => o.k > 0 || o.on), held = live.filter((o) => o.host >= 0), free = live.filter((o) => o.host < 0 && o.on !== false);
      // One change at a time: a hydrogen is caught, let go, taken away by base, or comes in with acid.
      for (let n = Math.min(4, 1 + Math.floor((Math.abs(held.length - want.held) + Math.abs(free.length - want.free)) / 8)); n > 0; n--) {
        if (held.length > want.held) { const o = held.pop(); P[o.host].h = false; if (free.length < want.free) { o.host = -1; o.v.copy(vel()); free.push(o); } else { puff(o.at); o.host = -1; o.k = 0; o.on = false; } } else if (held.length < want.held) {
          const o = free.pop() || Hs.find((x) => x.k <= 0 && x.host < 0); if (!o) break; if (o.k <= 0) { o.at.set(C[0] - B[0] + 0.15, C[1] + B[1] - 0.15, rand.range(-0.5, 0.5)); o.k = 1; o.on = true; }
          let best = -1, near = 1e9; for (let i = 0; i < want.bodies; i++) if (!P[i].h) { const d = P[i].at.distanceToSquared(o.at) + rand() * 0.5; if (d < near) { near = d; best = i; } } if (best < 0) break; o.host = best; P[best].h = true; held.push(o);
        } else if (free.length > want.free) { const o = free.pop(); puff(o.at); o.k = 0; o.on = false; } else if (free.length < want.free) { const o = Hs.find((x) => x.k <= 0 && x.host < 0); if (!o) break; o.at.copy(any()); o.at.y = C[1] + B[1] - 0.15; o.v.set(0, -0.8, 0); o.k = 1; o.on = true; free.push(o); }
      }
      Hs.forEach((o, i) => { if (o.k <= 0) { H.hide(i); return; } if (o.host >= 0) { v.copy(P[o.host].at); v.x += 0.13; v.y += 0.13; v.z += 0.09; o.at.lerp(v, Math.min(1, dt * 5)); } else drift(o, dt, 2.6); H.at(i, o.at.x, o.at.y, o.at.z, 1); });
      const has = O.filter((o) => o.on || o.k > 0.5).length; if (has < want.other) { const o = O.find((x) => x.k < 0.05); if (o) { o.at.copy(any()); o.on = true; } } else if (has > want.other) { const o = O.find((x) => x.on || x.k > 0.5); if (o) { o.on = false; o.out = true; } }
      O.forEach((o, i) => { const go = o.on || (o.k > 0.5 && !o.out); o.k += ((go ? 1 : 0) - o.k) * Math.min(1, dt * 3); if (go) o.on = true; if (o.k < 0.05) o.out = false; drift(o, dt, 1.6); if (o.out) o.at.y += dt * 1.2; if (o.k > 0.03) other.at(i, o.at.x, o.at.y, o.at.z, o.k); else other.hide(i); });
      S.forEach((o, i) => { o.k -= dt * 1.1; o.at.y += dt * 0.15; if (o.k > 0) steam.at(i, o.at.x, o.at.y, o.at.z, 0.7 + (1 - o.k) * 1.2 * o.k); else steam.hide(i); });
      body.done(); H.done(); other.done(); steam.done();
    },
  };
}

// ---------- 1. burette and flask ----------

function drip(s, cell) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(7), X = -1.95, Y = 0.5, TIP = 2.3, V0 = 50, BH = 2.9;
  root.add(table(s, { w: 9.8, d: 3.6, h: 0.14, y: 0, name: 'wood' }));
  // Magnetic stirrer: a flat case with a white plate and a knob.
  root.add(s.box(1.75, 0.4, 1.75, '#dfe1dd', { at: [X, 0.22, 0], r: 0.09, rough: 0.5 }), s.cyl(0.78, 0.05, 'white', { at: [X, 0.45, 0], seg: 60, rough: 0.35 }), s.cyl(0.11, 0.1, 'black', { at: [X + 0.5, 0.2, 0.9], rot: [Math.PI / 2, 0, 0] }), s.box(0.03, 0.09, 0.03, 'white', { at: [X + 0.5, 0.24, 0.96], r: 0 }), s.cyl(0.035, 0.03, 'good', { at: [X + 0.18, 0.2, 0.885], rot: [Math.PI / 2, 0, 0], glow: 0.7 }));
  const rig = stand(s, { h: 5.3, reach: 1.15, y: 4.1, grip: 0.1 }); rig.position.set(X - 1.15, 0, -0.25); root.add(rig);
  const tube = burette(s, { h: BH, liquid: 'water', level: 1 }); tube.position.set(X, TIP, -0.25); root.add(tube);
  const flask = vessel(s, { kind: 'flask', r: 0.72, h: 1.55, level: 0.3 }); flask.position.set(X, Y, -0.02); root.add(flask);
  const bar = s.capsule(0.05, 0.3, 'white', { rough: 0.3 }); bar.rotation.z = Math.PI / 2; const spin = s.group(bar); spin.position.set(X, Y + 0.1, 0); root.add(spin);
  // pH meter with its glass probe in the flask.
  const dial = meter(s, { r: 0.5, red: null }); dial.position.set(-0.35, 0, 0.75); dial.rotation.y = -0.12; root.add(dial);
  const probe = s.group(s.cyl(0.035, 1.5, 'glass', { opacity: 0.45, at: [0, 0.75, 0], cast: false }), s.cyl(0.05, 0.32, 'black', { at: [0, 1.6, 0] }), s.ball(0.05, 'silver', { at: [0, 0.02, 0] })); probe.position.set(X + 0.1, Y + 0.24, 0.02); probe.rotation.z = -0.13; root.add(probe, s.tube([[X + 0.34, Y + 1.98, 0.02], [X + 0.75, Y + 2.05, 0.2], [X + 1.05, 1.2, 0.5], [-0.75, 0.15, 0.5], [-0.42, 0.14, 0.6]], 0.022, 'black'));
  const tag = s.label('', () => root.visible && [-0.35, 1.24, 0.75], { side: 'top', priority: 3 }), read = s.label('', () => root.visible && [X + 0.12, TIP + 0.62 + 2.1 * (1 - p.added / 50), -0.2], { side: 'right' });
  const drops = s.many('ball', 14, 'ice', { r: 0.05, cast: false, opacity: 0.9 }), cloud = s.many('ball', 46, 'pink', { r: 0.12, opacity: 0.6, cast: false }); root.add(drops.mesh, cloud.mesh);
  const D = Array.from({ length: 14 }, () => ({ y: -9, v: 0 })), Q = Array.from({ length: 46 }, () => ({ k: 0, a: 0, r: 0, y: 0 }));
  let pH = 2.3, shownPH = 2.3, curve = [], unknown = 3.2, clock = 1, timer = 0, end = 0, touched = false;
  const now = () => (p.sample === 'unknown' ? { ...SAMPLE.unknown, n: unknown } : SAMPLE[p.sample]), at = (mL) => balance(now().pk, now().n, mL * BASE + (now().salt || 0), V0 + mL);
  const mixInto = (out, x) => { const d = DYE[p.dye], k = clamp((x - d.a) / (d.b - d.a), 0, 1), clear = now().tint; return out.set(d.from || clear).lerp(new THREE.Color(d.to), k * k * (3 - 2 * k)); };
  const col = new THREE.Color(), hue = new THREE.Color();
  s.anchor('tapSpot', () => root.visible && [X, TIP + 0.42, -0.1]); s.anchor('juice', () => root.visible && [X - 0.25, Y + 0.32, 0.55]); s.anchor('cloud', () => root.visible && [X + 0.02, Y + flask.top - 0.06, 0.3]); s.anchor('needle', () => root.visible && [-0.35, 0.75, 0.85]); s.anchor('level', () => root.visible && [X + 0.08, TIP + 0.62 + 2.1 * (1 - p.added / 50), -0.15]);
  const count = () => {
    const q = now(), G = groups(q), V = V0 + p.added, a = given(q.pk, pH), per = q.pk.length || 1, bound = q.pk.length ? q.n * (per - a) : 0, loose = (10 ** -pH) * V, extra = Math.max(0, p.added * BASE - G), u = 36 / G; // one particle stands for 1/36 of all the acid
    return { bodies: 36, held: bound * u, free: Math.max(q.pk.length && loose * u > 0.02 ? 1 : 0, loose * u), other: extra * u * 1.5 };
  };
  const from = [X + 0.45, Y + 0.3, 0.45];
  return {
    root,
    paint() { mixInto(col, pH); flask.liquid.material.color.copy(col); },
    start(again) { if (again && p.sample === 'unknown') unknown = Math.round(rand.range(1.2, 4.6) * 20) / 20; const q = now(); end = groups(q) / BASE; curve = Array.from({ length: 251 }, (_, i) => [i * 0.2, at(i * 0.2)]); pH = shownPH = at(p.added); touched = p.added > 0; this.paint(); cell.root.visible = true; cell.show(count(), { from, tone: '#e0b04a', second: '#4d80c9', instant: true }); },
    chart(ctx, w, h, c) {
      const d = DYE[p.dye], secret = p.sample === 'unknown', m = axes(ctx, w, h, c, { xmin: 0, xmax: 50, x: 'millilitres of base added, 0 to 50 →', series: [{ data: secret ? curve.filter((q) => q[0] <= p.added + 0.1) : curve, color: c.accent, width: 2.8 }] });
      ctx.globalAlpha = 0.22; ctx.fillStyle = d.to; ctx.fillRect(m.mx(0), m.my(d.b), m.mx(50) - m.mx(0), m.my(d.a) - m.my(d.b)); ctx.globalAlpha = 1; label(ctx, `${d.name} turns here`, m.mx(0) + 34, m.my(d.b) - 5, { color: c.muted, size: 11 });
      if (!secret && now().pk.length === 1) { ctx.strokeStyle = c.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(m.mx(end / 2), m.my(0)); ctx.lineTo(m.mx(end / 2), m.my(at(end / 2))); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'half-way: pH = pKa', m.mx(end / 2) + 6, m.my(0) - 6, { color: c.muted, size: 11 }); }
      spot(ctx, m.mx(p.added), m.my(shownPH), c.hot);
    },
    update(dt, t) {
      const rate = p.tap === 'drops' ? 0.9 : p.tap === 'open' ? 5 : 0; let flow = rate > 0 && p.added < 50;
      if (flow) { const past = pH > 11.6; if (past && !touched) { s.set('tap', 'shut'); flow = false; } else s.set('added', Math.min(50, p.added + rate * dt)); }
      pH = at(p.added); if (p.added < end) touched = false; shownPH += (pH - shownPH) * Math.min(1, dt * 6); dial.set(clamp(shownPH / 14, 0, 1)); tag.set(`pH ${fmt(shownPH, 1)}`); read.set(`${fmt(p.added, 1)} mL`);
      tube.level(1 - (p.added / 50) * 0.98); tube.tap(p.tap === 'open' ? 1 : p.tap === 'drops' ? 0.35 : 0); flask.level(0.22 + p.added * 0.0032); spin.rotation.y = t * 11; hue.copy(flask.liquid.material.color); mixInto(col, shownPH); hue.lerp(col, Math.min(1, dt * 4)); flask.liquid.material.color.copy(hue);
      // Falling drops; where one lands, the liquid is basic for a moment.
      timer -= dt; const land = Y + flask.top, top = TIP - 0.05; if (flow && timer <= 0) { timer = p.tap === 'open' ? 0.09 : 0.3; const o = D.find((x) => x.y < -5); if (o) { o.y = top; o.v = 0; } }
      const nearEnd = clamp(1 - (end - p.added) / 12, 0.15, 1);
      D.forEach((o, i) => { if (o.y < -5) { drops.hide(i); return; } o.v += 9 * dt; o.y -= o.v * dt; if (o.y < land) { o.y = -9; drops.hide(i); if (DYE[p.dye].b < 11) for (let k = 0; k < 6; k++) { const q = Q.find((x) => x.k <= 0); if (q) { q.k = 0.45 + nearEnd * 0.9; q.a = rand() * 6.3; q.r = rand() * 0.07; q.y = land - 0.04 - rand() * 0.06; } } return; } drops.at(i, X, o.y, -0.25, 1); });
      const flash = new THREE.Color(DYE[p.dye].to); Q.forEach((o, i) => { if (o.k <= 0 || shownPH > DYE[p.dye].b) { o.k = 0; cloud.hide(i); return; } o.k -= dt * 0.8; o.a += dt * 4; o.r = Math.min(0.42, o.r + dt * 0.22); o.y = Math.max(Y + 0.12, o.y - dt * 0.12); cloud.tint(i, flash); cloud.at(i, X + Math.cos(o.a) * o.r, o.y, Math.sin(o.a) * o.r, clamp(o.k * 1.4, 0, 1)); });
      drops.done(); cloud.done(); cell.show(count(), { from, tone: '#e0b04a', second: '#4d80c9' });
      if ((clock += dt) < 0.12) return; clock = 0; const q = now(), done = p.added >= end - 0.05, mmol = p.added * BASE;
      s.read('a', `${q.name}, with water to 50 mL`); s.read('b', fmt(shownPH, 2)); s.read('c', `${fmt(p.added, 1)} mL, about ${fmt(p.added * 20)} drops`); s.read('d', !done ? 'Not yet: acid is still left' : p.added > end + 1.2 ? `Too far. The colour turned at ${fmt(end, 1)} mL` : `${fmt(mmol, 2)} mmol of base used it up: ${fmt(((end * BASE) / Math.max(1, q.pk.length)) * (q.M / q.mL), 0)} g ${q.acid} per litre`);
    },
  };
}

// ---------- 2. water against buffer ----------

function pair(s, cell) {
  const { p, THREE } = s, root = s.add(s.group()), V = 100, X = [-3.55, -0.85];
  root.add(table(s, { w: 9.8, d: 3.6, h: 0.14, y: 0, name: 'wood' }));
  // Colour of a universal indicator.
  const TONE = [[1, '#c9302c'], [3, '#e2662d'], [4.5, '#ea9a35'], [6, '#e6cf43'], [7.2, '#62a854'], [8.5, '#2f8f8b'], [10, '#2f62b0'], [12, '#5a3f9c'], [13, '#4a2f86']], col = new THREE.Color(), c2 = new THREE.Color(), paint = (x) => { let i = 0; while (i < TONE.length - 2 && x > TONE[i + 1][0]) i++; const [a, A] = TONE[i], [b, B] = TONE[i + 1]; return col.set(A).lerp(c2.set(B), clamp((x - a) / (b - a), 0, 1)); };
  const cups = X.map((x, i) => {
    const jar = vessel(s, { r: 0.75, h: 1.6, level: 0.62 }); jar.position.set(x, 0, -0.2); root.add(jar); const dial = meter(s, { r: 0.42, red: null }); dial.position.set(x + 1.08, 0, 0.75); dial.rotation.y = -0.1; root.add(dial, s.tube([[x + 0.3, 0.5, -0.2], [x + 0.42, 1.75, -0.2], [x + 0.75, 1.95, 0], [x + 1.02, 1.2, 0.45], [x + 1.08, 0.3, 0.55]], 0.02, 'black'), s.cyl(0.04, 0.5, 'glass', { opacity: 0.5, at: [x + 0.31, 0.55, -0.2], rot: [0, 0, -0.08], cast: false }));
    s.label(i ? 'water with buffer' : 'pure water', () => root.visible && [x, 1.85, -0.2], { side: 'top' }); return { x, jar, dial, pH: 7, tag: s.label('', () => root.visible && [x + 1.08, 0.98, 0.75], { side: 'top', priority: 2 }) };
  });
  s.anchor('plain', () => root.visible && [X[0] - 0.2, 0.5, 0.5]); s.anchor('sponge', () => root.visible && [X[1] - 0.2, 0.5, 0.5]); s.anchor('needle2', () => root.visible && [X[0] + 1.08, 0.62, 0.8]);
  const total = () => (p.power * V) / 1000, water = (d) => balance([], 0, -d, V + Math.abs(d)), buffered = (d) => { const n = total(); return balance([PHOS], n, n / 2 - d, V + Math.abs(d)); };
  const count = () => { const n = total(), left = clamp((n / 2 - p.dose) / n, 0, 1), over = Math.max(0, p.dose - n / 2); return { bodies: clamp(p.power / 4, 4, 48), held: (1 - left) * clamp(p.power / 4, 4, 48), free: over * 8, other: Math.max(0, -p.dose - n / 2) * 8 }; };
  const drops = s.many('ball', 10, 'white', { r: 0.055, cast: false }); root.add(drops.mesh); let curve = [], clock = 1, was = 0, rain = 0; const from = [X[1] + 0.55, 0.6, 0.35];
  return {
    root,
    start() { curve = [[], []]; for (let d = -6; d <= 6.01; d += 0.1) { curve[0].push([d, water(d)]); curve[1].push([d, buffered(d)]); } cups[0].pH = water(p.dose); cups[1].pH = buffered(p.dose); was = p.dose; rain = 0; cell.root.visible = true; cell.show(count(), { from, tone: '#9a86c8', second: '#4d80c9', instant: true }); },
    chart(ctx, w, h, c) {
      const m = axes(ctx, w, h, c, { xmin: -6, xmax: 6, x: 'base ← millilitres → acid', series: [{ data: curve[0], color: c.muted, width: 2 }, { data: curve[1], color: c.accent, width: 2.8 }] });
      spot(ctx, m.mx(p.dose), m.my(cups[0].pH), c.muted); spot(ctx, m.mx(p.dose), m.my(cups[1].pH), c.hot); label(ctx, 'pure water', m.mx(3.4), m.my(water(3)) - 6, { color: c.muted, size: 11 }); label(ctx, 'with buffer', m.mx(0.3), m.my(7.6) - 6, { color: c.accent, size: 11 });
    },
    update(dt, t) {
      if (Math.abs(p.dose - was) > 0.02) rain = 0.7; was = p.dose; rain -= dt;
      for (let i = 0; i < 10; i++) { const x = X[i % 2], f = (t * 1.6 + i * 0.21) % 1; if (rain > 0) drops.at(i, x, 3.1 - f * 2, -0.2, 1); else drops.hide(i); } drops.done();
      cups.forEach((q, i) => { const goal = i ? buffered(p.dose) : water(p.dose); q.pH += (goal - q.pH) * Math.min(1, dt * 3); q.jar.liquid.material.color.copy(paint(q.pH)); q.dial.set(q.pH / 14); q.tag.set(`pH ${fmt(q.pH, 1)}`); });
      cell.show(count(), { from, tone: '#9a86c8', second: '#4d80c9' });
      if ((clock += dt) < 0.12) return; clock = 0; const n = total() / 2, d = p.dose;
      s.read('a', 'Water, and water with a buffer'); s.read('b', `Water ${fmt(cups[0].pH, 1)}, buffer ${fmt(cups[1].pH, 1)}`); s.read('c', d >= 0 ? `${fmt(d, 1)} mL, strong (1 mol/L)` : `None, but ${fmt(-d, 1)} mL of base`); s.read('d', Math.abs(d) >= n ? 'Is used up' : `Can still catch ${fmt(n - d, 1)} mmol of acid`);
    },
  };
}

// ---------- 3. blood, lungs and kidneys ----------

function blood(s, cell) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(33), X = -2.15, Y = 2.45;
  // A see-through trunk around real organs.
  const trunk = s.sculpt([{ ball: [0, 0.75, 0], r: [1.12, 0.95, 0.66] }, { ball: [0, -0.35, 0], r: [0.95, 0.95, 0.6] }, { ball: [0, -1.35, 0], r: [1.08, 0.72, 0.66] }, { limb: [[-1.05, 1.3, 0], [1.05, 1.3, 0]], r: 0.34 }, { limb: [[0, 1.4, -0.05], [0, 2.15, -0.02]], r: [0.42, 0.35] }, { limb: [[-1.28, 1.2, 0], [-1.5, 0.1, 0]], r: [0.33, 0.27] }, { limb: [[1.28, 1.2, 0], [1.5, 0.1, 0]], r: [0.33, 0.27] }], 'skin', { cell: 0.075, melt: 0.35, opacity: 0.16, cast: false, rough: 0.6 }); trunk.position.set(X, Y, 0); trunk.renderOrder = 5; root.add(trunk);
  const inside = organ(s, ['lungs', 'heart', 'urinary'], { size: 3.5 }), lungs = [inside]; inside.position.set(X, Y - 0.1, 0); root.add(inside);
  root.add(s.lathe([[0.001, 0], [0.75, 0], [0.8, 0.06], [0.5, 0.12], [0.42, 0.3], [0.001, 0.3]], 'darkwood', { at: [X, 0, 0] }));
  const puffs = s.many('ball', 34, 'black', { r: 0.055, cast: false }); root.add(puffs.mesh); const W = Array.from({ length: 34 }, () => ({ f: rand(), a: rand() * 6.3 }));
  s.label('CO₂ out', () => root.visible && [X + 0.45, Y + 2.75, 0], { side: 'right', plain: true });
  const pHtag = s.label('', () => root.visible && [2.55, 4.05, 0], { side: 'top', priority: 3 }), urine = s.arrow('gold', { r: 0.045 }); root.add(urine); s.label('acid out', () => root.visible && urine.visible && urine.tip, { side: 'right', plain: true });
  let A = 0, input = 0, fixed = 0, co2 = 40, vent = 1, min = 0, fast = 0, pH = 7.4, data = [], clock = 1, phase = 0;
  const HCO = () => 24 - A - fixed, ph = () => 6.1 + Math.log10(Math.max(1, HCO()) / (0.0307 * co2)), from = [X + 0.35, Y + 0.45, 0.4];
  s.anchor('lungsNote', () => root.visible && [X + 0.62, Y + 0.95, 0.5]); s.anchor('kidneysNote', () => root.visible && [X + 0.55, Y - 0.62, 0.15]); s.anchor('bicarb', () => root.visible && [2.2, 3.4, 0.4]);
  // Of the real ratio 20 : 1 between bicarbonate and dissolved carbon dioxide: 2 particles per mmol/L.
  const count = () => ({ bodies: HCO() * 1.9, held: 0, free: clamp((A + fixed) * 0.4 + (input > 0 ? 2 : 0), 0, 6) * (input > 0 ? 1 : 0), other: (0.0307 * co2) * 2 });
  function step(h) { // h in minutes
    if (input > 0) { const d = Math.min(input, h * rate); input -= d; A += d; }
    A -= A * (1 - Math.exp(-h / 28)); // muscles and liver burn lactic and citric acid to carbon dioxide and water
    fixed *= Math.exp(-h / 480); // acid that is no gas: the kidneys take most of it out within a day
    const goal = p.breath === 'held' ? co2 + 4 : p.breath === 'fast' ? 20 : p.lungsOn ? clamp(1.5 * HCO() + 8, 12, 60) - 4 : 40; // Winters' rule, shifted so that 24 gives 40
    co2 += (goal - co2) * (1 - Math.exp(-h / (p.breath === 'held' ? 1 : 2.2))); co2 = clamp(co2, 12, 75); vent += ((p.breath === 'held' ? 0 : p.breath === 'fast' ? 2 : 40 / co2) - vent) * Math.min(1, h * 1.5); min += h;
  }
  let rate = 1, wide = false; // wide: the chart shows a whole day
  return {
    root,
    start() { wide = false; A = input = fixed = min = fast = 0; co2 = 40; vent = 1; data = []; cell.root.visible = true; cell.show(count(), { from, tone: '#5d86c9', second: '#3a3a3c', instant: true }); },
    lemon() { input += 3; rate = 0.25; wide = false; }, sprint() { input += 11; rate = 6; wide = false; }, wait() { fixed += 6; fast = 1440; wide = true; data = []; },
    chart(ctx, w, h, c) {
      const span = wide ? 1500 : 90, t0 = Math.max(0, min - span), m = axes(ctx, w, h, c, { xmin: t0, xmax: t0 + span, ymin: 7.1, ymax: 7.7, ticks: [7.1, 7.4, 7.7], x: wide ? 'one day →' : `minutes, ${fmt(t0)} to ${fmt(t0 + span)} →`, series: [] });
      ctx.globalAlpha = 0.18; ctx.fillStyle = c.good; ctx.fillRect(m.mx(t0), m.my(7.45), m.mx(t0 + span) - m.mx(t0), m.my(7.35) - m.my(7.45)); ctx.globalAlpha = 1; label(ctx, 'healthy: 7.35 to 7.45', w - 20, m.my(7.45) - 5, { color: c.good, size: 11, align: 'right' });
      ctx.strokeStyle = c.hot; ctx.lineWidth = 2.6; ctx.beginPath(); data.filter((d) => d[0] >= t0).forEach((d, i) => ctx[i ? 'lineTo' : 'moveTo'](m.mx(d[0]), m.my(clamp(d[1], 7.1, 7.7)))); ctx.stroke(); spot(ctx, m.mx(min), m.my(clamp(pH, 7.1, 7.7)), c.hot);
      if (wide) { // the store of bicarbonate over the day, on a scale of its own
        const y = (b) => m.my(7.12 + ((b - 16) / 10) * 0.24); ctx.strokeStyle = c.cold; ctx.lineWidth = 2.4; ctx.beginPath(); data.filter((d) => d[0] >= t0).forEach((d, i) => ctx[i ? 'lineTo' : 'moveTo'](m.mx(d[0]), y(d[2]))); ctx.stroke(); spot(ctx, m.mx(min), y(HCO()), c.cold); label(ctx, `bicarbonate: ${fmt(HCO(), 0)} mmol per litre`, w - 20, m.my(7.12) - 2, { color: c.cold, size: 12, align: 'right' });
      }
    },
    update(dt, t) {
      const real = fast > 0 ? Math.min(fast, dt * 150) : dt * 3, n = 8; if (fast > 0) fast -= real; for (let i = 0; i < n; i++) step(real / n); pH = ph(); // three minutes per second
      if (!data.length || min - data[data.length - 1][0] > (fast > 0 ? 4 : 0.25)) { data.push([min, pH, HCO()]); if (data.length > 900) data.shift(); }
      phase += dt * (1.6 * clamp(vent, 0, 2.4)); const swell = p.breath === 'held' ? 0.03 : 0.028 * Math.sin(phase) * (0.7 + 0.5 * vent); for (const k of ['rightUpper', 'rightMiddle', 'rightLower', 'leftUpper', 'leftLower']) { const m = lungs[0].parts?.[k]; if (m) m.scale.setScalar(1 + swell); }
      W.forEach((o, i) => { o.f += dt * 0.5; if (o.f > 1) o.f -= 1; if (vent < 0.1 || i > 11 * vent * (co2 / 40)) { puffs.hide(i); return; } puffs.at(i, X + Math.cos(o.a) * (0.06 + o.f * 0.4), Y + 1.9 + o.f * 1.05, Math.sin(o.a) * (0.05 + o.f * 0.25), 0.6 + o.f * 0.5); }); puffs.done();
      urine.visible = true; const u = 0.35 + clamp((24 - HCO()) * 0.06, 0, 0.6); urine.set([X + 0.62, Y - 1.0, 0.3], [X + 0.62 + u, Y - 1.0 - u * 0.75, 0.45]);
      pHtag.set(`pH ${fmt(pH, 2)}`); cell.show(count(), { from, tone: '#5d86c9', second: '#3a3a3c' });
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', 'Bicarbonate (blue), carbon dioxide (black)'); s.read('b', `${fmt(pH, 2)} (healthy 7.35 to 7.45)`); s.read('c', `${fmt(HCO(), 1)} mmol of bicarbonate, ${fmt(co2 * 0.0307, 2)} of carbon dioxide`); s.read('d', pH < 7.35 ? 'A little too acidic: you breathe harder' : pH > 7.45 ? 'Too basic: you feel dizzy, fingers tingle' : `In balance, breathing at ${fmt(vent * 100)} %`);
    },
  };
}
