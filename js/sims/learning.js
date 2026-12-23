// Learning at three sizes: a small network that really learns to press the right key by trial and error,
// one connection between two nerve cells, and thirty new words over five weeks with different review plans.
import { fmt, clamp, plot, label } from '../kit.js';
import { organ, cup } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';

export default {
  id: 'learning',
  label: 'A small web of nerve cells between four coloured lamps and four piano keys; connections thicken with practice',
  shadow: 6,
  views: {
    home: { from: [1.6, 4.4, 12.4], at: [0.1, 2.1, 0] },
    web: { from: [0.6, 3.4, 7.4], at: [0.5, 2.3, 0] },
    keys: { from: [6.6, 3.6, 5.8], at: [3.4, 1.7, 0] },
    synapse: { from: [1, 3.3, 8.2], at: [0, 2, 0] },
    gap: { from: [0.7, 2.6, 4.6], at: [0, 1.75, 0] },
    forget: { from: [1.6, 6.6, 10.6], at: [0, 1.1, 0.1] },
    cards: { from: [-1.6, 3.6, 7], at: [-0.7, 0.9, 0.5] },
  },
  params: {
    mode: { label: 'Show', value: 'practice', options: [{ value: 'practice', label: 'Practice', view: 'home' }, { value: 'synapse', label: 'One connection', view: 'synapse' }, { value: 'forget', label: 'Forgetting', view: 'forget' }] },
    ear: { label: 'You notice mistakes', value: true, when: (p) => p.mode === 'practice' },
    both: { label: 'Both cells fire together', value: true, when: (p) => p.mode === 'synapse' },
    plan: { label: 'Review plan', value: 'once', options: [{ value: 'once', label: 'Learn once' }, { value: 'cram', label: 'Five times in one evening' }, { value: 'spread', label: 'Five times, spread out' }], when: (p) => p.mode === 'forget' },
    how: { label: 'How you review', value: 'test', options: [{ value: 'read', label: 'Read again' }, { value: 'test', label: 'Test yourself' }], when: (p) => p.mode === 'forget' && p.plan !== 'once' },
    day: { label: 'Days since learning', min: 0, max: 35, step: 0.5, value: 0, when: (p) => p.mode === 'forget' },
  },
  actions: { once: 'Try once', more: { label: 'Practise 50 times', primary: true }, sleep: 'Sleep on it', use: 'Use the connection', weeks: 'Play five weeks', reset: 'Start again' },
  readouts: { a: 'Now', b: 'Result', c: { practice: 'Connections', synapse: 'Connection', forget: 'Practice' }, d: 'What it means' },
  chart: { height: 135, label: 'Progress over tries or days' },
  notes: {
    cell: { title: 'Nerve cell', text: 'It adds up what arrives. If it is enough, it sends a pulse on. In a real brain many have thousands of partners.' },
    link: { title: 'Connection', text: 'A thick one passes signals on strongly, a thin one weakly. Practice changes how thick they are.' },
    dock: { title: 'Landing sites', text: 'They catch the messenger from the other cell. Use a connection often, and more of them are built in.' },
    word: { title: 'One new word', text: 'It stands while you can recall it and falls when it slips away. Different words last for different times.' },
  },
  anchors: ['lamp', 'key', 'bulb', 'spine', 'fallen', 'review'],

  build(s) {
    s.ground(0);
    const scenes = { practice: practice(s), synapse: synapse(s), forget: forget(s) }, { p } = s, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, plan: () => scenes.forget.plan(), how: () => scenes.forget.plan(), day: (v) => scenes.forget.jump(v) },
      act: { once() { go('practice'); scenes.practice.run(1); }, more() { go('practice'); scenes.practice.run(50); }, sleep() { go('practice'); scenes.practice.sleep(); }, use() { go('synapse'); scenes.synapse.use(); }, weeks() { go('forget'); scenes.forget.play(); }, reset() { scenes[p.mode].reset(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Turns a skin into tinted glass: clear where you look straight through it, denser towards its edges. */
const clear = (m, rim, opacity) => { m.material = m.material.clone(); Object.assign(m.material, { side: 0, transparent: true, depthWrite: false, opacity }); rimmed(m.material, rim); m.castShadow = m.receiveShadow = false; return m; };
/** Joins meshes (with their positions and turns) into one shape. */
function joined(s, list) {
  const P = [], N = [], I = [];
  for (const m of list) { m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix), base = P.length / 3, n = g.attributes.position.count; for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (let i = 0, c = g.index ? g.index.count : n; i < c; i++) I.push(base + (g.index ? g.index.getX(i) : i)); }
  const q = new s.THREE.BufferGeometry(); q.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new s.THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
  return q;
}
const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

/** A fixed turn for every cell, so that no two look alike. */
const all0 = (T, n) => Array.from({ length: n }, (_, i) => new T.Quaternion().setFromEuler(new T.Euler(i * 1.3, i * 2.1, i * 0.7)));

// ---------- 1. a network that learns ----------

function practice(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NI = 4, NH = 14, tones = ['orange', 'good', 'physics', 'violet'], col = new T.Color(), v = new T.Vector3(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  const I = [0, 1, 2, 3].map((i) => new T.Vector3(-3.6, 0.95 + i * 0.95, 0)), O = [0, 1, 2, 3].map((i) => new T.Vector3(2.6, 2.75 + (1.5 - i) * -0.42, (i - 1.5) * -0.92)), H = Array.from({ length: NH }, (_, i) => { const a = i * 2.4, r = 0.45 + 0.95 * Math.sqrt((i + 0.5) / NH); return new T.Vector3(-0.5 + 0.5 * Math.sin(i * 3.1), 2.4 + Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.35); });
  take(s.box(12.4, 0.08, 6.2, 'planks', { at: [0.15, -0.04, 0] }));
  // The outline of a brain round the web, looking at the lamps on the left.
  const around = take(organ(s, 'brain', { size: 5.5, parts: Object.fromEntries(['limbic', 'insula', 'whiteMatter', 'corpusCallosum', 'thalamus', 'hypothalamus', 'basalGanglia', 'hippocampus', 'amygdala', 'ventricles', 'opticNerves', 'olfactory'].map((k) => [k, false])) })); around.rotation.y = -Math.PI / 2; around.position.set(-0.45, 2.55, 0); for (const m of new Set(Object.values(around.parts))) clear(m, 0.22, 0.04);
  // Signal lamps: four housings on a post, each with a steel ring and a coloured lens.
  const PX = I[0].x - 0.75; take(s.cyl(0.06, 4.3, 'steel', { at: [PX, 2.15, -0.22] })); take(s.lathe([[0, 0], [0.62, 0], [0.64, 0.05], [0.5, 0.1], [0.14, 0.16], [0.09, 0.26], [0, 0.26]], 'iron', { at: [PX, 0, -0.22] }));
  const lamps = I.map((c, i) => { take(s.box(0.74, 0.74, 0.42, 'black', { r: 0.1, at: [c.x - 0.75, c.y, 0] })); take(s.lathe([[0.25, 0.2], [0.31, 0.2], [0.33, 0.24], [0.31, 0.29], [0.27, 0.28], [0.25, 0.24]], 'steel', { rot: [Math.PI / 2, 0, 0], at: [c.x - 0.75, c.y, 0] })); const m = take(s.lathe([[0.27, 0], [0.24, 0.07], [0.18, 0.12], [0.09, 0.15], [0, 0.16]], tones[i], { rot: [Math.PI / 2, 0, 0], rough: 0.18, at: [c.x - 0.75, c.y, 0.22] })); m.material = m.material.clone(); return m; });
  // A piece of a piano: the four keys to learn, the black keys between them and the lacquered case.
  const keys = O.map((c, i) => { const g = take(s.group(s.box(1.7, 0.24, 0.885, 'white', { r: 0.035, rough: 0.25, at: [0.85, 0, 0] }), s.box(0.5, 0.03, 0.8, tones[i], { r: 0.012, rough: 0.4, at: [1.4, 0.125, 0] }))); g.position.set(2.95, 1.35, c.z); return g; }); for (const z of [-0.92, 0, 0.92]) take(s.box(0.98, 0.2, 0.36, 'black', { r: 0.05, rough: 0.2, at: [3.4, 1.55, z] }));
  take(s.box(2.1, 0.95, 4.4, 'black', { r: 0.04, rough: 0.2, at: [3.9, 0.7, 0] })); for (const z of [-2.03, 2.03]) take(s.box(2.2, 0.62, 0.34, 'black', { r: 0.06, rough: 0.2, at: [3.88, 1.32, z] })); take(s.box(0.3, 0.75, 4.4, 'black', { r: 0.05, rough: 0.2, at: [2.78, 1.45, 0] })); take(s.box(2.2, 0.24, 4.5, 'black', { r: 0.05, rough: 0.2, at: [3.9, 0.12, 0] })); take(s.box(0.02, 0.03, 3.7, 'red', { r: 0, tex: 'fabric', at: [2.95, 1.49, 0] }));
  // Fingers with joints and nails; a nerve runs from the last cells of the web to each of them.
  const digit = s.sculpt([{ limb: [[-0.5, 0.52, 0], [-0.08, 0.52, 0]], r: [0.15, 0.135] }, { limb: [[-0.08, 0.52, 0], [0.13, 0.12, 0]], r: [0.13, 0.115] }, { limb: [[0.13, 0.12, 0], [0.15, -0.26, 0]], r: [0.115, 0.1] }, { ball: [-0.07, 0.54, 0], r: 0.14, melt: 0.06 }, { ball: [0.236, -0.2, 0], r: [0.022, 0.1, 0.072], melt: 0.004, name: '#f3cdbb' }], 'skin', { cell: 0.028, melt: 0.05 });
  const fing = O.map((c) => { const f = take(s.group(digit.clone())); f.position.set(3.75, 1.86, c.z); take(s.tube([c.toArray(), [c.x + 0.35, c.y + 0.12, c.z], [3.12, 2.42, c.z]], 0.035, 'nerve', { cast: false })); return f; }), light = take(s.ball(0.17, 'grey', { at: [4.5, 2.43, -2.03], rough: 0.2 })); light.material = light.material.clone(); take(s.cyl(0.035, 0.7, 'steel', { at: [4.5, 1.95, -2.03] })); take(s.lathe([[0, 2.2], [0.09, 2.2], [0.13, 2.26], [0.13, 2.36], [0.1, 2.37], [0.1, 2.28]], 'steel', { at: [4.5, 0, -2.03] }));
  const star = s.sculpt([{ ball: [0, 0, 0], r: 0.165 }, ...[[1, 0.3, 0.2], [-0.8, 0.7, 0.3], [-0.6, -0.8, 0.2], [0.5, -0.9, -0.3], [0.2, 0.8, -0.7], [-0.4, 0.1, 0.95], [0.3, -0.3, -0.95], [0.5, 0.6, 0.75]].map((d) => { const l = Math.hypot(...d); return { limb: [d.map((x) => (x / l) * 0.1), d.map((x) => (x / l) * 0.32)], r: [0.065, 0.012] }; })], 'nerve', { cell: 0.022, melt: 0.05 }).geometry, cells = take(s.many(star, NI + NH + NI, 'nerve', { rough: 0.45 })), spin = all0(T, NI + NH + NI), links = take(s.many(new T.CylinderGeometry(1, 1, 1, 10), NI * NH + NH * NI, 'nerve', { cast: false })), dots = take(s.many('ball', 24, 'yellow', { r: 0.11, glow: 0.7, cast: false }));
  s.label('what you see', () => root.visible && [-4.35, 4.45, 0], { side: 'top', plain: true }); s.label('nerve cells', () => root.visible && [-0.5, 4.75, 0], { side: 'top', plain: true }); s.label('what your fingers do', () => root.visible && [3.9, 2.75, -1.6], { side: 'top', plain: true });
  // Weights: lamps to middle cells are fixed, middle cells to keys change with success and failure.
  let rand, W1, W2, used, tries, hits, base, focus, hist, left, u, now, act, night, clock, naps, choice, ok, prob, slept; const all = [...I, ...H, ...O];
  function reset() { rand = s.rng(29); W1 = I.map(() => H.map(() => (rand() < 0.5 ? 0.5 + rand() * 0.7 : 0))); W2 = H.map(() => O.map(() => rand.range(-0.15, 0.15))); used = I.map(() => H.map(() => 0)); tries = 0; hits = []; base = 0.25; focus = 1; hist = [[0, 0.25]]; left = 0; u = -1; now = 0; act = new Float32Array(all.length); night = 0; clock = 0; naps = 0; choice = 0; ok = false; prob = [0.25, 0.25, 0.25, 0.25]; slept = 0; } reset();
  const odds = (i) => { const z = O.map((_, k) => focus * H.reduce((a, _2, j) => a + W1[i][j] * W2[j][k], 0)), m = Math.max(...z), e = z.map((x) => Math.exp(x - m)), S = e.reduce((a, b) => a + b, 0); return e.map((x) => x / S); };
  function decide() { now = Math.floor(rand() * 4); prob = odds(now); let r = rand(); choice = 3; for (let k = 0; k < 4; k++) { r -= prob[k]; if (r <= 0) { choice = k; break; } } ok = choice === now; }
  function learn() { const r = p.ear ? (ok ? 1 : 0) - base : 0.12; if (p.ear) base += ((ok ? 1 : 0) - base) * 0.06; for (let j = 0; j < NH; j++) if (W1[now][j]) { used[now][j] = Math.min(1, used[now][j] + 0.02); for (let k = 0; k < 4; k++) W2[j][k] = clamp(W2[j][k] + 0.2 * r * W1[now][j] * ((k === choice ? 1 : 0) - prob[k]), -1.6, 1.6); } tries += 1; hits.push(ok ? 1 : 0); if (hits.length > 20) hits.shift(); const skill = [0, 1, 2, 3].reduce((a, i) => a + odds(i)[i], 0) / 4; hist.push([tries, skill]); slept = Math.max(0, slept - 1); }
  const at = new T.Vector3(), best = () => { let b = -9, w = [0, 0]; for (let j = 0; j < NH; j++) for (let k = 0; k < 4; k++) if (W2[j][k] > b && H[j].z > 0) { b = W2[j][k]; w = [j, k]; } return w; }; let hot = [0, 0];
  s.anchor('cell', () => root.visible && [H[1].x, H[1].y + 0.1, H[1].z + 0.2]); s.anchor('link', () => root.visible && at.lerpVectors(H[hot[0]], O[hot[1]], 0.45)); s.anchor('lamp', () => root.visible && [lamps[now].position.x, lamps[now].position.y, 0.35]); s.anchor('key', () => root.visible && [4.1, 1.5, O[choice].z]);
  const line = (n, a, b, r, c) => { v.subVectors(b, a); const L = v.length(); q.setFromUnitVectors(up, v.divideScalar(L)); at.addVectors(a, b).multiplyScalar(0.5); links.turn(n, at.x, at.y, at.z, [r, L, r], q); links.tint(n, c); }, thin = s.tone('nerve'), grey = s.tone('grey'), glow = s.tone('hot'), redC = s.tone('bad'), good = s.tone('good');
  return {
    root, reset, run(n) { left += n; night = 0; if (u < 0) { u = 0; decide(); } }, sleep() { while (left > 0) { decide(); learn(); left -= 1; } night = 9; u = -1; if (slept < 1 && tries > 10) { focus = Math.min(1.9, focus * 1.18); naps += 1; slept = 25; hist.push([tries, [0, 1, 2, 3].reduce((a, i) => a + odds(i)[i], 0) / 4]); } },
    update(dt, t) {
      const slow = left <= 3; let d = 0; for (let i = 0; i < act.length; i++) act[i] *= Math.exp(-dt * 5);
      if (left > 0) { u += dt / (slow ? 2.2 : 0.11); while (u >= 1 && left > 0) { learn(); left -= 1; u -= 1; if (left > 0) decide(); else u = -1; if (left <= 3) break; } }
      if (night > 0) { night -= dt; const j = Math.floor(t * 7) % NH; act[NI + j] = 1; }
      const on = left > 0 && u >= 0, show = (path, a) => { const w = clamp((u - a) / 0.28, 0, 1); if (on && slow && u > a && w < 1 && d < 24) dots.at(d++, path[0].x + (path[1].x - path[0].x) * w, path[0].y + (path[1].y - path[0].y) * w, path[0].z + (path[1].z - path[0].z) * w); };
      if (on) { act[now] = Math.max(act[now], u < 0.5 || !slow ? 1 : 0); for (let j = 0; j < NH; j++) if (W1[now][j] > 0) { show([I[now], H[j]], 0.05); if (u > 0.33 && u < 0.6) act[NI + j] = 1; if (W2[j][choice] > 0.02) show([H[j], O[choice]], 0.38); } if (u > 0.66 || !slow) act[NI + NH + choice] = 1; }
      for (let i = d; i < 24; i++) dots.hide(i); dots.done();
      let n = 0; for (let i = 0; i < NI; i++) for (let j = 0; j < NH; j++) { const w = W1[i][j]; if (w) line(n++, I[i], H[j], 0.012 + 0.014 * w + 0.012 * used[i][j], col.copy(grey).lerp(thin, 0.35 + 0.5 * used[i][j]).lerp(glow, on && i === now ? 0.5 : 0)); else links.hide(n++); }
      for (let j = 0; j < NH; j++) for (let k = 0; k < 4; k++) { const w = W2[j][k]; if (w > -0.1) line(n++, H[j], O[k], 0.007 + 0.085 * clamp(w, 0, 1.4), col.copy(grey).lerp(good, clamp(w * 1.6, 0, 1)).lerp(glow, on && k === choice && act[NI + j] > 0.3 ? 0.5 : 0)); else links.hide(n++); } links.done(); hot = best();
      all.forEach((c, i) => { cells.turn(i, c.x, c.y, c.z, (i < NI || i >= NI + NH ? 1.1 : 1) * (1 + 0.25 * act[i]), spin[i]); cells.tint(i, col.copy(thin).lerp(glow, act[i] * 0.85)); }); cells.done();
      lamps.forEach((m, i) => { const k = on && i === now && (u < 0.9 || !slow) ? 1 : 0; m.material.emissive.copy(s.tone(tones[i])).multiplyScalar(k * 0.8); m.scale.setScalar(1 + k * 0.15); }); keys.forEach((k, i) => { const w = on && i === choice && (u > 0.66 || !slow) ? 1 : 0; k.rotation.z += (-0.1 * w - k.rotation.z) * Math.min(1, dt * 18); fing[i].position.y += (1.86 - 0.2 * w - fing[i].position.y) * Math.min(1, dt * 18); });
      const judge = p.ear && on && (u > 0.7 || !slow); light.material.color.copy(judge ? (ok ? good : redC) : grey); light.material.emissive.copy(light.material.color).multiplyScalar(judge ? 0.6 : 0);
      if ((clock += dt) < 0.12) return; clock = 0; const sk = hist[hist.length - 1][1], strong = W2.flat().filter((w) => w > 0.35).length;
      s.read('a', night > 0 ? 'Asleep: the day’s paths light up again' : tries ? `${tries} ${tries === 1 ? 'try' : 'tries'} so far` : 'Before the first try'); s.read('b', `Right key ${fmt(sk * 100)} % of the time`); s.read('c', `${strong} strong connections to the fingers`); s.read('d', sk < 0.4 ? 'Mostly guessing' : sk < 0.7 ? 'Getting there' : sk < 0.92 ? 'Good, with slips' : 'It runs by itself');
    },
    chart(ctx, w, h, c) { const x = 46, W = w - 62, hi = Math.max(150, tries); plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: hi, ymin: 0, ymax: 1.08, c, grid: 2, series: [{ data: [[0, 0.25], [hi, 0.25]], color: c.muted, width: 1, dash: [4, 4] }, { data: hist, color: c.hot, width: 2.2 }] }); label(ctx, 'right keys', x + 6, 24, { color: c.hot, size: 12 }); label(ctx, 'guessing', x + W - 4, 10 + (h - 34) * (1 - 0.25 / 1.08) - 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, '100 %', x - 5, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, `${hi} tries`, x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); },
  };
}

// ---------- 2. one connection ----------

function synapse(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(41);
  // Above: the ending of the sending cell. Below: a small bump on the receiving cell. Between them the gap.
  const wall = (m, k) => { if (!s.low) { const X = s.TSL; m.material = m.material.clone(); m.material.colorNode = X.materialColor.mul(X.float(1.1).sub(X.mx_worley_noise_float(X.positionGeometry.mul(k)).mul(0.26))); } return m; };
  clear(take(s.loft([[-4.6, 4.6, -0.3, 0.25], [-3.6, 4.48, -0.2, 0.25], [-2.6, 4.3, -0.1, 0.25], [-1.7, 4.12, -0.05, 0.26], [-0.8, 3.86, 0, 0.29], [-0.22, 3.55, 0, 0.36], [0, 3.26, 0, 0.5]].map(([x, y, z, q]) => ({ at: [x, y, z], r: q })), 'nerve', { cast: false, seg: 48 })), 0.7, 0.42);
  for (let i = 0; i < 3; i++) take(s.tube([[-4.6, 4.6 + 0.08 * Math.cos(i * 2.1), -0.3 + 0.08 * Math.sin(i * 2.1)], [-2.6, 4.3 + 0.08 * Math.cos(i * 2.1), -0.1 + 0.08 * Math.sin(i * 2.1)], [-0.9, 3.86 + 0.07 * Math.cos(i * 2.1), 0.07 * Math.sin(i * 2.1)], [-0.12 + i * 0.1, 3.3, 0.1 * Math.sin(i * 2.1)]], 0.018, 'bone', { cast: false })); // rails inside the fibre
  const bulb = clear(take(s.lathe([[0, -0.62], [0.6, -0.615], [0.72, -0.58], [0.82, -0.46], [0.93, -0.2], [0.97, 0.08], [0.92, 0.34], [0.78, 0.56], [0.6, 0.7], [0.5, 0.76]], 'nerve', { cast: false, seg: 72, at: [0, 2.75, 0] })), 0.75, 0.3); bulb.renderOrder = 2;
  for (const [x, y, z, a] of [[-0.42, 3.14, 0.12, 0.5], [0.4, 3.12, -0.1, -0.7]]) { const m = take(s.capsule(0.1, 0.26, '#a8543f', { at: [x, y, z], rot: [0.3, 0, a], cast: false })); m.renderOrder = 1; } // power stations
  const bump = take(s.group(wall(s.lathe([[0.3, -1.25], [0.25, -1.0], [0.24, -0.75], [0.32, -0.55], [0.55, -0.36], [0.8, -0.18], [0.9, -0.02], [0.86, 0.08], [0.72, 0.125], [0.5, 0.13], [0, 0.12]], 'accent', { seg: 72, rough: 0.5 }), 9), s.lathe([[0, 0.121], [0.74, 0.127], [0.76, 0.105]], '#1f5a3a', { seg: 60, cast: false }))); bump.position.set(0, 1.62, 0);
  take(wall(s.sculpt([{ limb: [[-4.7, 0.55, 0.2], [-1.8, 0.45, 0]], r: [0.4, 0.43] }, { limb: [[-1.8, 0.45, 0], [1.4, 0.45, 0]], r: [0.43, 0.43] }, { limb: [[1.4, 0.45, 0], [4.7, 0.62, -0.2]], r: [0.43, 0.4] }, { limb: [[0, 0.5, 0], [0, 0.92, 0]], r: [0.42, 0.26], melt: 0.25 }, ...[[-3.1, 0.35, 0.55], [-1.75, -0.5, 0.45], [3.75, 0.4, 0.55]].flatMap(([x, z, h]) => [{ limb: [[x, 0.6, z * 0.4], [x + 0.05, 0.75 + h * 0.6, z]], r: [0.16, 0.1], melt: 0.15 }, { ball: [x + 0.05, 0.85 + h * 0.7, z * 1.1], r: [0.26, 0.17, 0.26], melt: 0.08 }])], 'accent', { cell: s.low ? 0.08 : 0.06, melt: 0.12, rough: 0.5 }), 6)); s.label('sending cell', () => root.visible && [-2.6, 4.6, 0], { side: 'top', plain: true }); s.label('receiving cell', () => root.visible && [2.2, 0.92, 0.3], { side: 'top', plain: true });
  const NR = 34, rec = take(s.many(joined(s, [0, 1, 2, 3].map((i) => s.capsule(0.03, 0.15, 'violet', { seg: 10, at: [Math.cos(i * 1.571) * 0.038, 0, Math.sin(i * 1.571) * 0.038], rot: [Math.sin(i * 1.571) * 0.14, 0, -Math.cos(i * 1.571) * 0.14] }))), NR, 'violet', { cast: false, rough: 0.45 })), RP = Array.from({ length: NR }, (_, i) => { const a = i * 2.4, r = 0.72 * Math.sqrt((i + 0.4) / NR); return [Math.cos(a) * r, Math.sin(a) * r]; }), store = take(s.many('ball', 26, 'orange', { r: 0.115, cast: false })), SP = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 0.62 * Math.sqrt((i + 0.4) / 26); return [Math.cos(a) * r, 2.45 + (i % 5) * 0.13, Math.sin(a) * r]; });
  const NM = 90, mess = take(s.many('ball', NM, 'orange', { r: 0.045, cast: false })), M = Array.from({ length: NM }, () => ({ u: -1 })), pulse = take(s.many('ball', 2, 'yellow', { r: 0.2, glow: 0.8, cast: false })), ions = take(s.many('ball', 40, 'yellow', { r: 0.05, cast: false })), IO = Array.from({ length: 40 }, () => ({ u: -1 }));
  let S = 0.25, n = 0, wait = 0.6, u = -1, fire = false, clock = 0, hist = [[0, 0.25]], bigness = 0, burst = 0;
  const path = new T.CatmullRomCurve3([[-4.6, 4.6, -0.3], [-2.6, 4.3, -0.1], [-0.9, 3.9, 0], [0, 3, 0]].map((a) => new T.Vector3(...a)));
  s.anchor('dock', () => root.visible && [RP[5][0], 1.62 + 0.2, RP[5][1] + 0.05]); s.anchor('bulb', () => root.visible && [0.2, 2.6, 0.75]); s.anchor('spine', () => root.visible && [0.55, 1.45, 0.55]);
  return {
    root, use() { burst += 12; }, reset() { S = 0.25; n = 0; hist = [[0, 0.25]]; burst = 0; u = -1; },
    update(dt, t) {
      if (u < 0 && burst > 0) { u = 0; burst -= 1; fire = p.both; } if (u >= 0) { const o = u; u += dt / 0.95; if (o < 0.45 && u >= 0.45) for (let i = 0, k = 0; i < NM && k < 26; i++) if (M[i].u < 0) { const a = rand() * 6.28, r = rand() * 0.6; M[i] = { u: 0, x: Math.cos(a) * r, z: Math.sin(a) * r, d: rand.range(-0.2, 0.2), e: rand.range(-0.2, 0.2) }; k += 1; } if (o < 0.68 && u >= 0.68) { const k = Math.round(6 + S * 26); for (let i = 0, c = 0; i < 40 && c < k; i++) if (IO[i].u < 0) { const r = RP[i % Math.max(4, Math.round(S * NR))]; IO[i] = { u: 0, x: r[0], z: r[1] }; c += 1; } } if (u >= 1) { u = -1; n += 1; S = clamp(S + (fire ? 0.055 * (1 - S) * 1.25 : -0.03 * (S - 0.08) * 1.6), 0.08, 0.97); hist.push([n, S]); } }
      bigness += (S - bigness) * Math.min(1, dt * 3); const k = 0.78 + 0.42 * bigness; bump.scale.set(k, 0.92 + 0.1 * bigness, k); const top = 1.62 + 0.12 * (0.92 + 0.1 * bigness), many = bigness * NR; RP.forEach((r, i) => { const g = clamp(many - i, 0, 1); if (g > 0) rec.at(i, r[0] * k, top + 0.04, r[1] * k, g); else rec.hide(i); }); rec.done();
      SP.forEach((q, i) => store.at(i, q[0], q[1] + 0.02 * Math.sin(t * 2 + i) - (u > 0.4 && u < 0.6 && i % 3 === 0 ? 0.16 : 0), q[2])); store.done();
      M.forEach((m, i) => { if (m.u < 0) { mess.hide(i); return; } m.u += dt / 0.55; const y = 2.12 - Math.min(1, m.u) * 0.28, f = m.u > 1 ? 1 - (m.u - 1) : 1; if (m.u > 2) m.u = -1; mess.at(i, m.x + m.d * Math.min(2, m.u), y, m.z + m.e * Math.min(2, m.u), Math.max(0, f)); }); mess.done(); IO.forEach((m, i) => { if (m.u < 0) { ions.hide(i); return; } m.u += dt / 0.7; ions.at(i, m.x * (1 - m.u * 0.5), top - m.u * 1.1, m.z * (1 - m.u * 0.5), 1); if (m.u > 1) m.u = -1; }); ions.done();
      if (u >= 0 && u < 0.45) { const a = path.getPoint(u / 0.45); pulse.at(0, a.x, a.y, a.z); } else pulse.hide(0); const go = u > 0.8 && (fire || S > 0.6), w = clamp((u - 0.8) / 0.2, 0, 1); if (go) pulse.at(1, 0.4 + w * 4, 0.52, 0.42 - w * 0.4, 1.1); else pulse.hide(1); pulse.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', burst > 0 || u >= 0 ? (fire || S > 0.6 ? 'In use together' : 'A signal, but the lower cell stays quiet') : n ? 'Quiet' : 'A weak connection'); s.read('b', `Used ${n} times`); s.read('c', `${Math.round(S * NR)} landing sites`); s.read('d', S > 0.75 ? 'Strong: one signal is enough' : S > 0.45 ? 'Growing stronger' : S < 0.2 ? 'Fading' : 'Weak: the message often gets lost');
    },
    chart(ctx, w, h, c) { const x = 20, W = w - 36, hi = Math.max(60, n); plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: hi, ymin: 0, ymax: 1.1, c, grid: 2, series: [{ data: hist, color: c.hot, width: 2.2 }] }); label(ctx, 'strength of the connection', x + 6, 24, { color: c.hot, size: 12 }); label(ctx, `${hi} uses`, x + W, h - 5, { color: c.muted, size: 11, align: 'right' }); },
  };
}

// ---------- 3. forgetting and reviewing ----------

const PLAN = { once: [0], cram: [0, 0.02, 0.04, 0.06, 0.08], spread: [0, 1, 4, 10, 20] };
/** Chance to recall after t days when 90 % is reached after S days (a power curve, as fitted to large review logs). */
const recall = (t, S) => (1 + 0.2346 * (Math.max(0, t) / S)) ** -0.5;
export function memory(plan, how) { // list of [day, stability] after each session
  let S = 0.13; const out = [[0, S]]; for (let i = 1; i < PLAN[plan].length; i++) { const gap = PLAN[plan][i] - PLAN[plan][i - 1], R = recall(gap, S); S *= 1 + (how === 'test' ? 9.5 : 4.2) * (1 - R) * S ** -0.12 + 0.12; out.push([PLAN[plan][i], S]); } return out;
}

/** Outline of a card with round corners. */
const corner = (w, h, r) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([x, y, k]) => Array.from({ length: 6 }, (_, i) => { const a = (k + i / 5) * Math.PI / 2; return [x * (w / 2 - r) + Math.cos(a) * r, y * (h / 2 - r) + Math.sin(a) * r]; }));
/** A handwritten word: loops along a line, no real letters. */
const scrawl = (s, w, h, n) => s.tube(Array.from({ length: n * 8 + 1 }, (_, i) => { const u = i / (n * 8), a = u * n * 6.2832; return [(u - 0.5) * w + Math.sin(a) * w * 0.07, Math.cos(a) * h * (0.36 + 0.24 * Math.sin(u * n * 2.1)), 0]; }), h * 0.085, 'black', { seg: s.low ? n * 8 : n * 16 }).geometry;

function forget(s) {
  const { p, THREE: T } = s, { root, take } = own(s), NC = 30, rand = s.rng(6), order = Array.from({ length: NC }, (_, i) => (i + 0.5) / NC).sort(() => rand() - 0.5);
  // A study table with the books, a pencil and a cup beside the cards; every card stands in a slotted foot.
  take(s.box(11.8, 0.2, 5.6, 'wood', { r: 0.05, at: [0.75, 0.1, 0] })); let high = 0.2; for (const [w, d, h, c, a] of [[1.35, 1.9, 0.26, 'physics', 0.12], [1.25, 1.75, 0.2, '#9c4a3c', -0.1], [1.05, 1.5, 0.16, 'good', 0.25]]) { const book = take(s.group(s.box(w, 0.025, d, c, { tex: 'fabric', at: [0, h - 0.0125, 0] }), s.box(w, 0.025, d, c, { tex: 'fabric', at: [0, 0.0125, 0] }), s.box(w - 0.08, h - 0.05, d - 0.08, 'white', { r: 0.004, at: [0.03, h / 2, 0] }), s.box(0.035, h, d, c, { tex: 'fabric', at: [-w / 2 + 0.01, h / 2, 0] }))); book.position.set(5.45, high, -1.2); book.rotation.y = a; high += h; }
  take(s.cyl(0.05, 1.3, 'yellow', { seg: 6, at: [5.4, 0.25, 0.75], rot: [Math.PI / 2, 0, 0.5] })); take(s.cone(0.05, 0.16, 'sand', { seg: 6, at: [5.4 - Math.sin(0.5) * 0.73, 0.25, 0.75 + Math.cos(0.5) * 0.73], rot: [Math.PI / 2, 0, 0.5] })); const mugG = take(cup(s, { r: 0.28, h: 0.5, name: 'white', drink: 'brown' })); mugG.position.set(5.5, 0.2, 1.85);
  const feet = take(s.many(s.box(0.62, 0.11, 0.3, 'darkwood', { r: 0.03 }).geometry, 30, 'darkwood', { tex: 'darkwood' })); const cards = take(s.many(s.extrude(corner(1.05, 0.95, 0.09), 0.035, 'white', { bevel: 0.006 }).geometry.translate(0, 0.52, 0), NC, 'white', { rough: 0.8 })), marks = take(s.many(scrawl(s, 0.72, 0.17, 5).translate(0, 0.68, 0.027), NC, 'black', { cast: false })), marks2 = take(s.many(scrawl(s, 0.5, 0.1, 6).translate(0, 0.38, 0.027), NC, 'grey', { cast: false })), P = Array.from({ length: NC }, (_, i) => [(i % 6 - 2.5) * 1.42, (Math.floor(i / 6) - 2) * 0.98]), tilt = new Float32Array(NC), tones = ['orange', 'good', 'physics', 'violet', 'teal', 'yellow'].map((n) => s.tone(n)); P.forEach((c, i) => feet.at(i, c[0], 0.255, c[1])); feet.done();
  const lampG = take(s.group(s.box(0.25, 0.9, 6, 'yellow', { opacity: 0.25, glow: 0.5, cast: false }))); s.label('30 new words', () => root.visible && [-2.6, 0.1, 2.75], { side: 'bottom' });
  let day = 0, run = false, L = memory(p.plan, p.how), clock = 0, sweep = 9, last = 0; const others = () => ['once', 'cram', 'spread'].filter((k) => k !== p.plan).map((k) => memory(k, p.how));
  const R = (d, list = L) => { let e = list[0]; for (const q of list) if (q[0] <= d) e = q; return recall(d - e[0], e[1]); }, seen = () => L.filter((q) => q[0] <= day + 1e-6).length;
  const q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0), col = new T.Color(), pale = s.tone('stone'), white = s.tone('white'); let down = 0;
  s.anchor('word', () => root.visible && [P[26][0], 0.75, P[26][1] + 0.1]); s.anchor('fallen', () => root.visible && [P[down][0], 0.3, P[down][1] - 0.4]); s.anchor('review', () => root.visible && [P[14][0], 0.95, P[14][1] + 0.05]);
  return {
    root, plan() { L = memory(p.plan, p.how); last = seen(); }, play() { day = 0; run = true; last = 1; sweep = 0; }, jump(v2) { if (Math.abs(v2 - day) > 0.8) { day = v2; run = false; last = seen(); } }, reset() { day = 0; run = false; s.set('day', 0); s.set('plan', 'once'); },
    update(dt) {
      if (run) { day += dt * (day < 1 ? 0.5 : day < 6 ? 1.6 : 3.4); if (day >= 35) { day = 35; run = false; } } if (Math.abs(p.day - day) >= 0.5 || (!run && p.day !== day)) s.set('day', day); const k = seen(); if (k !== last) { if (k > last) sweep = 0; last = k; } sweep += dt * 1.6;
      const r = R(day); let up = 0, low = 2; P.forEach((c, i) => { const know = order[i] < r || (sweep < 1.3 && sweep > 0 && c[0] < -4.6 + sweep * 7.4 && seen() > 1); if (know) up += 1; else if (order[i] < low && c[1] > -0.2) { low = order[i]; down = i; } tilt[i] += ((know ? 0 : 1) - tilt[i]) * Math.min(1, dt * 6); q.setFromAxisAngle(ax, -tilt[i] * 1.5); const y = 0.21, f = tilt[i]; for (const m of [cards, marks, marks2]) m.turn(i, c[0], y, c[1], 1, q); cards.tint(i, col.copy(tones[i % 6]).lerp(white, 0.35).lerp(pale, f * 0.92)); }); cards.done(); marks.done(); marks2.done();
      lampG.visible = sweep < 1.3 && seen() > 1; lampG.position.set(-4.6 + sweep * 7.4, 0.7, 0);
      if ((clock += dt) < 0.12) return; clock = 0; const next = L.find((e) => e[0] > day); s.read('a', day < 0.05 ? 'Just learned' : `${fmt(day, day < 10 ? 1 : 0)} days later`); s.read('b', `About ${Math.round(r * NC)} of ${NC} words still there`); s.read('c', p.plan === 'once' ? 'Learned once, never used' : p.plan === 'cram' ? 'Five rounds in one evening' : `${seen()} of 5 rounds done${next ? `, next on day ${next[0]}` : ''}`); s.read('d', r > 0.8 ? 'Nearly all of it' : r > 0.5 ? 'More than half' : r > 0.3 ? 'Much of it has gone' : 'Most of it has gone');
    },
    chart(ctx, w, h, c) {
      const x = 46, W = w - 62, pts = (l) => { const a = []; for (let i = 0; i <= 350; i++) { const d = i / 10; const jump = l.find((e) => e[0] > 0.5 && Math.abs(e[0] - d) < 0.05); if (jump) a.push([d - 0.01, R(d - 0.06, l)]); a.push([d, R(d, l)]); } return a; }; const o = others();
      plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: 35, ymin: 0, ymax: 1.4, c, grid: 2, series: [...o.map((l) => ({ data: pts(l), color: c.muted, width: 1.2, dash: [4, 4] })), { data: pts(L), color: c.hot, width: 2.4 }] }); const X = x + (day / 35) * W; ctx.fillStyle = c.ink; ctx.fillRect(X, 10, 1.5, h - 34); label(ctx, 'share you still know', x + 6, 21, { color: c.hot, size: 12 }); label(ctx, 'dashed: the other plans', x + W, 21, { color: c.muted, size: 11, align: 'right' }); label(ctx, '100 %', x - 5, 14 + (h - 34) * (0.4 / 1.4), { color: c.muted, size: 11, align: 'right' }); for (const d of [0, 7, 14, 21, 28, 35]) label(ctx, d ? `day ${d}` : '0', x + (d / 35) * W, h - 5, { color: c.muted, size: 11, align: d === 35 ? 'right' : 'center' });
    },
  };
}
