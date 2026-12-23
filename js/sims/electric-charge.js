// Electric charge: field lines around two charges, hair and a rubbed balloon, the contact that moves the
// electrons, a walk over a carpet, and the spark at the door handle.
// Coulomb: F = k q₁q₂ / r². Body: 120 pF. Spark gap in air: U[kV] = 24.22 d + 6.08 √d (d in cm).
import { fmt, clamp } from '../kit.js';
import { balloon as rubber, person, hand } from '../sim/props.js';

const K = 8.99e9, C_BODY = 120e-12, E0 = 1.602e-19;
/** Longest gap (mm) that a voltage in kV can jump in air. */
const reach = (kv) => { const x = (-6.08 + Math.sqrt(6.08 ** 2 + 4 * 24.22 * kv)) / (2 * 24.22); return x * x * 10; };

export default {
  id: 'electric-charge',
  label: 'A positive and a negative charge joined by curved field lines, and a test charge with an arrow for the force on it',
  shadow: 7,
  views: {
    home: { from: [1.6, 3.6, 9.6], at: [0, 2.1, 0] },
    balloon: { from: [1.2, 3.2, 9], at: [0, 2.5, 0] },
    hair: { from: [0.8, 3.6, 5.4], at: [0, 2.9, 0] },
    touch: { from: [1.4, 3.2, 8], at: [0, 1.75, 0] },
    walk: { from: [0.6, 3.2, 10], at: [0, 1.75, 0] },
    spark: { from: [0.3, 2.7, 6.4], at: [0, 1.85, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'field', options: [{ value: 'field', label: 'Two charges', view: 'home' }, { value: 'balloon', label: 'Hair and balloon' }, { value: 'touch', label: 'Where they touch' }, { value: 'walk', label: 'Over the carpet' }, { value: 'spark', label: 'At the door handle' }] },
    pair: { label: 'The two charges', value: 'opposite', options: [{ value: 'opposite', label: 'Opposite' }, { value: 'same', label: 'Both positive' }], when: (p) => p.mode === 'field' },
    gap: { label: 'Distance between them', min: 10, max: 50, step: 1, value: 32, unit: 'cm', when: (p) => p.mode === 'field' },
    test: { label: 'Test charge', min: -1, max: 1, step: 0.25, value: 1, digits: 2, unit: 'µC', when: (p) => p.mode === 'field' },
    rubs: { label: 'Rubs on the hair', min: 0, max: 20, step: 1, value: 12, when: (p) => p.mode === 'balloon' },
    away: { label: 'Balloon above the head', min: 2, max: 80, step: 1, value: 14, unit: 'cm', when: (p) => p.mode === 'balloon' },
    damp: { label: 'Moisture in the air', min: 20, max: 80, step: 5, value: 25, unit: '%', when: (p) => p.mode === 'balloon' || p.mode === 'walk' },
    kv: { label: 'Voltage of your body', min: 1, max: 15, step: 0.5, value: 8, digits: 1, unit: 'thousand volts', when: (p) => p.mode === 'spark' },
    near: { label: 'Finger to handle', min: 0.5, max: 10, step: 0.1, value: 8, digits: 1, unit: 'mm', when: (p) => p.mode === 'spark' },
    key: { label: 'Hold a key', value: false, when: (p) => p.mode === 'spark' },
  },
  actions: { release: 'Release the test charge', rub: 'Rub the balloon', reach: { label: 'Reach for the handle', primary: true } },
  readouts: { a: 'Now', b: { field: 'Force', balloon: 'Electrons', touch: 'How many', walk: 'Extra electrons', spark: 'Reach' }, c: 'Result' },
  notes: {
    plus: { title: 'Positive charge', text: 'Field lines start here. They show which way a positive charge would be pushed.' },
    balloonnote: { title: 'Rubber', text: 'It holds on to electrons better than hair does. Blue dots are extra electrons.' },
    skinnote: { title: 'Surface of a hair', text: 'Neutral at first: as many electrons as protons.' },
    soles: { title: 'Soles on the carpet', text: 'Touch and lift, touch and lift. Each time some charge changes sides.' },
    knob: { title: 'Metal handle', text: 'Its electrons can move freely. Those near your finger are pushed back.' },
  },
  anchors: ['tester', 'middle', 'tips', 'root', 'gapair', 'border', 'moved', 'body', 'finger', 'arc', 'face', 'keytip'],

  build(s) {
    const { p } = s, scenes = { field: field(s), balloon: balloon(s), touch: touch(s), walk: walk(s), spark: spark(s) }, ground = s.ground(0);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.position.y = { balloon: -8.7, walk: -0.1 }[v] ?? 0; scenes[v].refresh(true); }, pair: redo('field'), gap: redo('field'), test: redo('field'), rubs: redo('balloon'), away: redo('balloon'), damp() { if (p.mode === 'balloon' || p.mode === 'walk') scenes[p.mode].refresh(); }, kv: redo('spark'), near: redo('spark'), key: redo('spark') },
      act: { release() { s.set('mode', 'field'); scenes.field.release(); }, rub() { s.set('mode', 'balloon'); scenes.balloon.rub(); }, reach() { s.set('mode', 'spark'); scenes.spark.go(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- 1. two charges and a test charge (10 cm = 1 unit) ----------

function field(s) {
  const { p, THREE } = s, root = s.add(s.group()), Y = 2.1, NL = 34; root.position.y = Y;
  const A = s.ball(0.3, 'hot'), B = s.ball(0.3, 'accent'), Bp = s.ball(0.3, 'hot'), T = s.ball(0.17, 'gold'), ring = s.ring(0.26, 0.025, 'ink'), F = s.arrow('good', { r: 0.05 }), trail = s.rope(80, 'gold', { r: 0.018, cast: false }); root.add(A, B, Bp, T, ring, F, trail.bodies.mesh, trail.joints.mesh);
  const lines = Array.from({ length: NL }, () => { const r = s.rope(44, 'stone', { r: 0.017, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), tips = s.many(new THREE.ConeGeometry(0.06, 0.13, 10), NL, 'ink', { cast: false }); root.add(tips.mesh);
  const pos = new THREE.Vector3(-1.1, 0.95, 0.7), v = new THREE.Vector3(), e = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(); let free = false, path = [], H = 1.6; const home = new THREE.Vector3(-0.7, 1.15, 0.8);
  /** Field in µC per unit², softened very near a charge. */
  const E = (x, out) => { out.set(0, 0, 0); for (const [c, sg] of [[-H, 1], [H, p.pair === 'same' ? 1 : -1]]) { d.set(x.x - c, x.y, x.z); const r2 = d.lengthSq() + 0.01; out.addScaledVector(d, sg / (r2 * Math.sqrt(r2))); } return out; };
  const seeds = Array.from({ length: 17 }, (_, i) => { const z = 1 - (2 * (i + 0.5)) / 17, a = i * 2.39996, r = Math.sqrt(1 - z * z); return new THREE.Vector3(z, r * Math.cos(a), r * Math.sin(a)); });
  s.drag(T, { plane: 'view', onMove(w) { free = false; pos.copy(w); pos.y -= Y; pos.clampLength(0, 4); path = []; } });
  s.anchor('plus', () => root.visible && [-H, Y + 0.28, 0.1]); s.anchor('tester', () => root.visible && T); s.anchor('middle', () => root.visible && [0, Y, 0]);
  s.label('+', () => root.visible && [-H, Y, 0.31], { side: 'center', plain: true }); const sb = s.label('−', () => root.visible && [H, Y, 0.31], { side: 'center', plain: true }), st = s.label('+', () => root.visible && [pos.x, Y + pos.y, pos.z + 0.18], { side: 'center', plain: true });
  return {
    root, release() { pos.copy(home); v.set(0, 0, 0); path = []; free = true; if (p.test === 0) s.set('test', 1); },
    refresh(first) {
      H = p.gap / 20; if (first) { free = false; pos.copy(home); } A.position.set(-H, 0, 0); B.position.set(H, 0, 0); Bp.position.set(H, 0, 0); B.visible = p.pair === 'opposite'; Bp.visible = !B.visible; sb.set(B.visible ? '−' : '+'); st.set(p.test > 0 ? '+' : p.test < 0 ? '−' : '0'); if (!free) path = [];
      const x = new THREE.Vector3(); lines.forEach((r, i) => { const right = i >= 17; if (right && p.pair === 'opposite') { r.show(false); tips.hide(i); return; } r.show(true); const n = seeds[i % 17]; x.set((right ? H : -H) + n.x * (right ? -0.3 : 0.3), n.y * 0.3, n.z * 0.3); const pts = [x.toArray()]; let tip = null; for (let k = 0; k < 400 && x.length() < 4.4; k++) { E(x, e).normalize(); x.addScaledVector(e, 0.045); if (k % 9 === 8) pts.push(x.toArray()); if (k === 22) tip = [x.clone(), e.clone()]; if (p.pair === 'opposite' && Math.hypot(x.x - H, x.y, x.z) < 0.3) break; } pts.push(x.toArray()); r.set(pts.slice(0, 45)); if (tip) { q.setFromUnitVectors(up, tip[1]); tips.turn(i, tip[0].x, tip[0].y, tip[0].z, [1, 1, 1], q); } else tips.hide(i); }); tips.done();
    },
    update(dt, t) {
      E(pos, e); if (free) { const n = 6; for (let i = 0; i < n; i++) { E(pos, e); v.addScaledVector(e, (p.test * 7 * dt) / n).multiplyScalar(1 - (1.8 * dt) / n); pos.addScaledVector(v, dt / n); for (const c of [-H, H]) if (Math.hypot(pos.x - c, pos.y, pos.z) < 0.42) { free = false; v.set(0, 0, 0); } } if (pos.length() > 6) free = false; if (!path.length || pos.distanceTo(new THREE.Vector3(...path[path.length - 1])) > 0.08) { path.push(pos.toArray()); if (path.length > 80) path.shift(); } }
      trail.show(path.length > 1); if (path.length > 1) trail.set(path); T.position.copy(pos); ring.position.copy(pos); ring.quaternion.copy(s.camera.quaternion); const N = K * 1e-12 * Math.abs(p.test) * e.length() / 0.01, L = p.test === 0 ? 0 : 0.35 + 0.75 * Math.sqrt(Math.min(N, 6)); F.visible = L > 0; if (L) F.dir(pos.toArray(), e.clone().multiplyScalar(Math.sign(p.test)).normalize(), L);
      if (Math.floor(t * 8) !== Math.floor((t - dt) * 8)) { s.read('a', p.pair === 'opposite' ? 'One positive, one negative charge' : 'Two positive charges'); s.read('b', `${fmt(N, 2)} newtons on the test charge`); s.read('c', p.test === 0 ? 'No charge, no force' : p.test > 0 ? 'Pushed along the field lines' : 'Pushed against the field lines'); }
    },
  };
}

// ---------- 2. hair and a rubbed balloon ----------

function balloon(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), M = 8, SEG = 0.17, N = s.low ? 70 : 130, K = 6.6, HC = new THREE.Vector3(0, 2.2, 0), HR = [0.52, 0.61, 0.62]; root.visible = false; // the head of the shared figure, K units to the metre
  const who = person(s, { h: 1.7 * K, shirt: 'accent' }); who.position.set(0, HC.y - 1.651 * K, 0.014 * K); root.add(who);
  const bal = s.group(), skin = rubber(s, { r: 0.72, name: 'yellow', opacity: 0.86 }); skin.rotation.z = Math.PI; skin.position.y = 0.84; bal.add(skin); root.add(bal); const NB = 44, neg = s.many('ball', NB, 'accent', { r: 0.045, cast: false }), pos = s.many('ball', N, 'hot', { r: 0.04, cast: false }), LOCK = s.low ? 1 : 3, hair = s.many(new THREE.CylinderGeometry(0.0085, 0.0105, 1, 5), N * (M - 1) * LOCK, s.tone('brown').lerp(s.tone('darkwood'), 0.35), { cast: false }), apart = Array.from({ length: N * LOCK }, (_, i) => (i % LOCK ? [rand.range(-0.055, 0.055), rand.range(-0.04, 0.04), rand.range(-0.055, 0.055)] : [0, 0, 0])); root.add(hair.mesh, pos.mesh); bal.add(neg.mesh);
  const spots = Array.from({ length: NB }, (_, i) => { const y = -0.98 + (1.25 * (i + 0.5)) / NB, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [r * Math.cos(a) * 0.74, y * 0.83, r * Math.sin(a) * 0.74]; });
  const X = new Float32Array(N * M * 3), P = new Float32Array(N * M * 3), dir = []; for (let i = 0; i < N; i++) { const u = 1 - 0.8 * ((i + 0.5) / N), a = i * 2.39996, r = Math.sqrt(1 - u * u); let nx = r * Math.cos(a), nz = r * Math.sin(a); const n = new THREE.Vector3(nx, u, nz > 0.12 ? -nz : nz).normalize(); dir.push(n); for (let k = 0; k < M; k++) for (const [c, w] of [[0, 'x'], [1, 'y'], [2, 'z']]) X[(i * M + k) * 3 + c] = P[(i * M + k) * 3 + c] = HC[w] + n[w] * (HR[c] + k * SEG * 0.6); }
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), d = new THREE.Vector3(), tip = new THREE.Vector3(0, 3.4, 0.3), tone = new Float32Array(N * M * 3); let Q = 0, clock = 99, by = 4; const target = () => (1 - Math.exp(-p.rubs / 6)) * Math.exp(-(p.damp - 20) / 22);
  s.anchor('balloonnote', () => root.visible && [bal.position.x + 0.55, bal.position.y - 0.2, 0.45]); s.anchor('tips', () => root.visible && tip); s.anchor('root', () => root.visible && [0.35, 2.62, 0.35]); s.anchor('gapair', () => root.visible && [0.5, (HC.y + HR[1] + bal.position.y - 0.8) / 2, 0.3]);
  const step = (dt) => {
    const bx = bal.position.x, yb = bal.position.y, F = tone; F.fill(0); const q2 = Q * Q; // neighbours push: three charged beads on each hair
    if (Q > 0.02) for (const k of [3, 5, 7]) for (let i = 0; i < N; i++) { const a = (i * M + k) * 3; for (let j = i + 1; j < N; j++) { const b = (j * M + k) * 3, x = X[a] - X[b], y = X[a + 1] - X[b + 1], z = X[a + 2] - X[b + 2], r2 = x * x + y * y + z * z + 0.012; if (r2 > 1.6) continue; const f = (0.15 * q2) / (r2 * Math.sqrt(r2)); F[a] += f * x; F[a + 1] += f * y; F[a + 2] += f * z; F[b] -= f * x; F[b + 1] -= f * y; F[b + 2] -= f * z; } }
    for (let i = 0; i < N; i++) for (let k = 1; k < M; k++) {
      const a = (i * M + k) * 3, n = dir[i]; let fx = F[a], fy = F[a + 1] - 3.2, fz = F[a + 2]; const hx = X[a], hy = X[a + 1] - HC.y, hz = X[a + 2], hr = Math.hypot(hx, hy, hz); let f = ((2.2 + 2.6 * Math.max(0, n.y)) * q2) / (hr * hr); fx += (f * hx) / hr; fy += (f * hy) / hr; fz += (f * hz) / hr;
      const ex = bx - X[a], ey = yb - X[a + 1], ez = -X[a + 2], er = Math.hypot(ex, ey, ez); f = (k * 3.4 * q2) / Math.max(0.5, er * er); fx += (f * ex) / er; fy += (f * ey) / er; fz += (f * ez) / er; const root1 = k < 3 ? 26 / k : 0; if (root1) { fx += root1 * (HC.x + n.x * (HR[0] + k * SEG) - X[a]); fy += root1 * (HC.y + n.y * (HR[1] + k * SEG) - X[a + 1]); fz += root1 * (HC.z + n.z * (HR[2] + k * SEG) - X[a + 2]); }
      const l = Math.hypot(fx, fy, fz), m = l > 60 ? 60 / l : 1; for (const [c, g] of [[0, fx], [1, fy], [2, fz]]) { const now = X[a + c]; X[a + c] += (now - P[a + c]) * 0.93 + g * m * dt * dt; P[a + c] = now; }
    }
    for (let it = 0; it < 4; it++) for (let i = 0; i < N; i++) for (let k = 0; k < M - 1; k++) { const a = (i * M + k) * 3, b = a + 3, x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], l = Math.hypot(x, y, z) || 1e-6, e = (l - SEG) / l, w = k ? 0.5 : 0; X[a] += x * e * w; X[a + 1] += y * e * w; X[a + 2] += z * e * w; X[b] -= x * e * (1 - w); X[b + 1] -= y * e * (1 - w); X[b + 2] -= z * e * (1 - w); if (k > M - 3) continue; const g = b + 3, u = X[g] - X[a], v = X[g + 1] - X[a + 1], o = X[g + 2] - X[a + 2], L = Math.hypot(u, v, o) || 1e-6; if (L < SEG * 1.9) { const j = ((L - SEG * 1.9) / L) * 0.35; X[a] += u * j * w * 2; X[a + 1] += v * j * w * 2; X[a + 2] += o * j * w * 2; X[g] -= u * j; X[g + 1] -= v * j; X[g + 2] -= o * j; } }
    for (let i = 0; i < N; i++) for (let k = 1; k < M; k++) { const a = (i * M + k) * 3, x = X[a] / (HR[0] + 0.03), y = (X[a + 1] - HC.y) / (HR[1] + 0.03), z = X[a + 2] / (HR[2] + 0.03), r = Math.hypot(x, y, z); if (r < 1) { X[a] /= r; X[a + 1] = HC.y + (X[a + 1] - HC.y) / r; X[a + 2] /= r; } const u = X[a] - bx, v = (X[a + 1] - yb) / 1.12, w = X[a + 2], g = Math.hypot(u, v, w); if (g < 0.74) { X[a] = bx + (u * 0.74) / g; X[a + 1] = yb + (v * 0.74 * 1.12) / g; X[a + 2] = (w * 0.74) / g; } }
  };
  const read = () => { const n = 2.2 * Q; s.read('a', Q < 0.04 ? 'Hardly any charge' : 'Balloon negative, hair positive'); s.read('b', `About ${fmt(n, 1)} million million have moved`); s.read('c', Q < 0.12 ? 'The hair hangs down' : p.away < 40 ? 'The hair reaches for the balloon' : Q > 0.45 ? 'The hairs push each other apart' : 'The hair lifts a little'); };
  return {
    root, rub() { clock = 0; Q = 0; if (p.rubs < 12) s.set('rubs', 15); s.set('away', 14); }, refresh(first) { if (first) { clock = 99; Q = target(); by = HC.y + HR[1] + 0.82 + p.away / 40; for (let i = 0; i < 90; i++) { bal.position.set(0, by, 0); step(0.016); } } if (clock > 6) Q = target(); read(); },
    update(dt, t) {
      clock += dt; const rubbing = clock < 4.5; if (rubbing) Q = target() * (clock / 4.5); else if (clock < 6) { Q = target(); } const goal = HC.y + HR[1] + 0.82 + (rubbing ? 0.02 : p.away / 40); by += (goal - by) * Math.min(1, dt * 3); bal.position.set(rubbing ? 0.34 * Math.sin(clock * 7) : bal.position.x * (1 - Math.min(1, dt * 4)), by, 0); bal.rotation.z = -bal.position.x * 0.6; const h = Math.min(dt, 1 / 30) / 2; if (h > 0) { step(h); step(h); }
      let n = 0; for (let i = 0; i < N; i++) for (let k = 0; k < M - 1; k++) { const a = (i * M + k) * 3; d.set(X[a + 3] - X[a], X[a + 4] - X[a + 1], X[a + 5] - X[a + 2]); const l = d.length(); q.setFromUnitVectors(up, d.divideScalar(l)); for (let j = 0; j < LOCK; j++) { const o = apart[i * LOCK + j]; hair.turn(n++, (X[a] + X[a + 3]) / 2 + o[0], (X[a + 1] + X[a + 4]) / 2 + o[1], (X[a + 2] + X[a + 5]) / 2 + o[2], [1, l * 1.04, 1], q); } } hair.done(); // each computed hair stands for a small lock
      for (let i = 0; i < N; i++) { const a = (i * M + M - 1) * 3; if (i / N < Q) pos.at(i, X[a], X[a + 1], X[a + 2]); else pos.hide(i); } pos.done(); for (let i = 0; i < NB; i++) if (i / NB < Q) neg.at(i, ...spots[i]); else neg.hide(i); neg.done(); const a = (9 * M + M - 1) * 3; tip.set(X[a], X[a + 1], X[a + 2]); if (rubbing && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) read();
    },
  };
}

// ---------- 3. where hair and rubber touch ----------

function touch(s) {
  const { THREE, p } = s, root = s.add(s.group()), rand = s.rng(6), NX = 11, NZ = 4, D = 0.52; root.visible = false; void p;
  const low = s.many('ball', NX * NZ * 2, 'skin', { r: 0.25 }), high = s.group(), top = s.many('ball', NX * NZ * 2, 'yellow', { r: 0.25 }); root.add(low.mesh, high); high.add(top.mesh); let n = 0; for (let l = 0; l < 2; l++) for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const x = (i - (NX - 1) / 2) * D + (l ? D / 2 : 0), z = (k - (NZ - 1) / 2) * D; low.at(n, x, 0.95 - l * 0.43, z); top.at(n, x, l * 0.43, z); n++; } low.done(); top.done();
  const NE = 60, el = s.many('ball', NE, 'accent', { r: 0.065, cast: false }), holes = s.many('ball', 5, 'hot', { r: 0.1, cast: false }); root.add(el.mesh, holes.mesh); const E = Array.from({ length: NE }, (_, i) => ({ up: i % 2 === 1, x: (rand.int(0, NX - 1) - (NX - 1) / 2) * D, z: (rand.int(1, NZ - 1) - (NZ - 1) / 2) * D, f: rand() * 6 })), movers = [[-1.56, 1], [-0.52, 0], [0.52, 1], [1.56, 0], [2.08, 1]].map(([x, k]) => ({ x, z: 0.26 + k * 0.52 })), pull = [-0.8, 0.8].map(() => s.arrow('good', { r: 0.04 })); root.add(...pull); const mv = new THREE.Vector3(); let clock = 0, last = 0;
  s.anchor('skinnote', () => root.visible && [-2.4, 0.95, 1]); s.anchor('border', () => root.visible && [0.1, 1.25, 1.05]); s.anchor('moved', () => root.visible && mv);
  s.label('balloon', () => root.visible && [2.95, high.position.y + 0.25, 0.8], { side: 'right' }); s.label('hair', () => root.visible && [2.95, 0.75, 0.8], { side: 'right' });
  return {
    root, refresh(first) { if (first) clock = 0; last = -1; },
    update(dt, t) {
      clock = (clock + dt) % 12; const c = clock, ease = (a, b) => { const u = clamp((c - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, y = 2.75 - 1.36 * ease(0.8, 2.4) + 1.36 * ease(5, 7) - 0 * c, x = 0.35 * Math.sin(ease(2.4, 5) * Math.PI * 4), jump = (i) => ease(2.7 + i * 0.35, 3.1 + i * 0.35); high.position.set(x, y, 0);
      for (let i = 0; i < NE; i++) { const e = E[i], a = t * 2.2 + e.f; el.at(i, e.x + 0.27 * Math.cos(a) + (e.up ? x : 0), (e.up ? y : 0.95) + 0.12 * Math.sin(a * 1.3), e.z + 0.27 * Math.sin(a)); } movers.forEach((m, i) => { const u = c > 11 ? 1 - ease(11, 11.8) : jump(i), a = t * 2.2 + i, X = m.x + u * x + 0.1 * Math.cos(a), Y = 1.22 + u * (y - 0.3 - 1.22) + 0.02 * Math.sin(a), Z = m.z + 0.12; el.at(NE - 5 + i, X, Y, Z, 1.7); if (i === 1) mv.set(X, Y, Z); if (u > 0.6) holes.at(i, m.x, 1.2, m.z); else holes.hide(i); }); el.done(); holes.done();
      const w = c > 6.6 && c < 11.2; pull.forEach((a, i) => { a.visible = w; if (w) { const X = i ? 1.05 : -1.05; a.set([X, y - 0.32, 1.1], [X, y - 0.85, 1.1]); } }); const st = c < 2.4 ? 0 : c < 5 ? 1 : c < 7 ? 2 : c < 11 ? 3 : 0; if (st !== last) { last = st; s.read('a', ['Both surfaces are neutral', 'They touch: electrons change sides', 'Pulled apart', 'Balloon negative, hair positive'][st]); s.read('b', 'Fewer than 1 atom in 100,000 gains an electron'); s.read('c', st > 1 ? 'Now they attract each other' : 'No pull between them'); }
    },
  };
}

// ---------- 4. a walk over the carpet ----------

function walk(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(15); root.visible = false; const X0 = -3.4, X1 = 1.82;
  // The hall: boards, a woven carpet with borders and fringes, two walls, a picture, and the door in its frame.
  root.add(s.box(8.7, 0.1, 3.9, 'planks', { at: [-0.95, -0.05, 0] }), s.box(6.6, 0.06, 2.6, 'brick', { at: [-0.9, 0.035, 0], tex: 'fabric', texSize: 0.45 }), ...[-1, 1].flatMap((k) => [s.box(6.2, 0.012, 0.09, 'sand', { at: [-0.9, 0.066, k * 1.12], tex: 'fabric', r: 0 }), s.box(6.2, 0.012, 0.035, 'night', { at: [-0.9, 0.066, k * 1.0], tex: 'fabric', r: 0 }), s.box(0.09, 0.012, 2.3, 'sand', { at: [-0.9 + k * 3.1, 0.066, 0], tex: 'fabric', r: 0 })]));
  const fringe = s.many(new THREE.CapsuleGeometry(0.012, 0.13, 2, 5), 104, 'sand', { cast: false }), lie = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2); for (let i = 0; i < 104; i++) fringe.turn(i, -0.9 + (i % 2 ? 1 : -1) * 3.37, 0.018, -1.28 + (i >> 1) * 0.0502, 1, lie); fringe.done(); root.add(fringe.mesh);
  root.add(s.box(8.7, 4.4, 0.12, 'plaster', { at: [-0.95, 2.1, -2.0], tex: 'bone', texSize: 1.4 }), s.box(8.55, 0.2, 0.05, 'white', { at: [-0.95, 0.1, -1.92] }), s.box(0.14, 4.4, 0.9, 'plaster', { at: [3.33, 2.1, -1.55] }), s.box(1.5, 1.1, 0.06, 'darkwood', { at: [-2.3, 2.75, -1.92] }), s.box(1.32, 0.92, 0.02, 'sky', { at: [-2.3, 2.75, -1.88] }), s.extrude([[-0.66, -0.46], [0.66, -0.46], [0.66, -0.12], [0.3, 0.05], [-0.1, -0.2], [-0.4, -0.02], [-0.66, -0.15]], 0.01, 'leaf', { at: [-2.3, 2.75, -1.865] }), s.ball(0.09, 'sun', { at: [-1.95, 3.0, -1.88], cast: false }));
  root.add(s.box(0.14, 3.95, 1.96, 'wood', { at: [3.18, 1.99, 0] }), ...[-1, 1].map((k) => s.box(0.24, 4.15, 0.13, 'white', { at: [3.2, 2.07, k * 1.06] })), s.box(0.24, 0.14, 2.25, 'white', { at: [3.2, 4.08, 0] }), ...[-0.46, 0.46].flatMap((z) => [[0.92, 1.35], [2.95, 1.55]].flatMap(([y, h]) => [s.box(0.04, h, 0.72, 'darkwood', { at: [3.105, y, z], r: 0.015 }), s.box(0.04, h - 0.14, 0.58, 'wood', { at: [3.098, y, z], r: 0.015 })])));
  root.add(s.box(0.03, 0.62, 0.17, 'gold', { at: [3.09, 1.68, 0.8] }), s.lathe([[0, 0], [0.05, 0], [0.045, 0.1], [0.07, 0.12], [0.12, 0.18], [0.125, 0.24], [0.08, 0.3], [0, 0.31]], 'gold', { at: [3.08, 1.72, 0.8], rot: [0, 0, Math.PI / 2] }), s.cyl(0.02, 0.02, 'black', { at: [3.07, 1.5, 0.8], rot: [0, 0, Math.PI / 2] }));
  const who = person(s, { h: 3.1 }); who.rotation.y = Math.PI / 2; root.add(who); const NE = 70, el = s.many('ball', NE, 'accent', { r: 0.05, cast: false }), left = s.many('ball', 40, 'hot', { r: 0.045, cast: false }); root.add(el.mesh, left.mesh); const E = Array.from({ length: NE }, () => { const u = rand(), a = rand.range(0, 6.28); return u < 0.2 ? [0.27 * Math.cos(a), 2.95 + 0.27 * Math.sin(a), 0.1] : [0.31 * Math.cos(a), rand.range(1.6, 2.6), 0.33 * Math.sin(a)]; }), G = Array.from({ length: 40 }, (_, i) => [X0 + (i / 40) * (X1 - X0), rand.range(-0.35, 0.35)]);
  let d = 0, still = 0; const max = () => 20 * Math.exp(-p.damp / 28), kv = () => max() * (1 - Math.exp(-d / 3)); const body = new THREE.Vector3();
  s.anchor('soles', () => root.visible && [who.position.x + 0.1, 0.12, 0.25]); s.anchor('body', () => root.visible && body);
  return {
    root, refresh(first) { if (first) { d = 0; still = 0; } },
    update(dt, t) {
      const x = X0 + Math.min(d, X1 - X0); if (x < X1) { d += dt * 0.95; who.walk(d * 2.9, 0.55); } else { still += dt; who.pose({ lLeg: [0, 0, 0], rLeg: [0, 0, 0], lShin: [0, 0, 0], rShin: [0, 0, 0], lArm: [0, 0, 0.12], lFore: [0, 0, 0], rArm: [-Math.min(0.95, still), 0, -0.12], rFore: [-Math.min(0.3, still), 0, 0] }); if (still > 9) { d = 0; still = 0; } }
      who.position.set(x, 0.08, 0); const V = kv(), n = Math.min(NE, Math.round(V * 6)); E.forEach((q, i) => { if (i < n) el.at(i, x + q[0] + 0.02 * Math.sin(t * 5 + i), q[1], q[2] + 0.02 * Math.cos(t * 4 + i)); else el.hide(i); }); el.done(); G.forEach(([gx, gz], i) => { if (gx < x && i % Math.max(1, Math.round(9 / max())) === 0) left.at(i, gx, 0.11, gz); else left.hide(i); }); left.done(); body.set(x + 0.1, 2.3, 0.35);
      if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) { s.read('a', `${fmt(V * 1000, 0)} volts on the body`); s.read('b', `${fmt((V * 1000 * C_BODY) / E0 / 1e12, 1)} million million`); s.read('c', V > 3 ? `Enough for a spark of ${fmt(reach(V), 1)} mm` : 'Too little to feel'); }
    },
  };
}

// ---------- 5. the spark at the handle ----------

function spark(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(27), Y = 1.85; root.visible = false; const KX = 0.75, U = 0.17; // 1 mm = 0.17 units
  // A piece of the door with its panels; the brass knob on a turned neck and rose, a keyhole below.
  root.add(s.box(0.26, 3.9, 3.6, 'wood', { at: [2.37, 1.95, -0.2] }), ...[[-1.25, 1], [0.9, 1.7]].flatMap(([z, w]) => [[0.75, 1.1], [3.0, 1.3]].flatMap(([y, h]) => [s.box(0.06, h, w, 'darkwood', { at: [2.23, y, z - 0.15], r: 0.02 }), s.box(0.06, h - 0.2, w - 0.2, 'wood', { at: [2.21, y, z - 0.15], r: 0.02 })])), s.lathe([[0, 0], [0.62, 0], [0.64, 0.03], [0.6, 0.08], [0.5, 0.1], [0.46, 0.13], [0.3, 0.15], [0.24, 0.22], [0.2, 0.4], [0.24, 0.52], [0.34, 0.6], [0, 0.6]], 'gold', { at: [2.24, Y, 0], rot: [0, 0, Math.PI / 2], seg: 72 }), s.cyl(0.09, 0.04, 'black', { at: [2.22, Y - 1.0, 0], rot: [0, 0, Math.PI / 2] }), s.box(0.04, 0.24, 0.08, 'black', { at: [2.22, Y - 1.13, 0] })); const knob = s.ball(0.6, 'gold', { at: [KX + 0.6, Y, 0], rough: 0.24, seg: 72 }); root.add(knob, s.ring(0.52, 0.018, 'gold', { at: [KX + 0.9, Y, 0], rot: [0, Math.PI / 2, 0], rough: 0.4 }));
  const arm = s.group(), h = hand(s, { size: 2.6 }); h.curl(1); const point = h.children.filter((c) => c.isGroup)[3], middle = point.children[0], end = middle.children[0]; point.rotation.x = 0; middle.rotation.x = 0.06; h.rotation.set(0, Math.PI / 2, Math.PI / 2, 'ZYX');
  arm.add(h, s.loft([{ at: [0.05, 0, 0], r: [0.37, 0.4] }, { at: [-0.12, 0, 0], r: [0.41, 0.43] }, { at: [-0.7, -0.02, 0], r: [0.43, 0.46] }, { at: [-1.6, -0.08, 0], r: [0.5, 0.52] }, { at: [-3, -0.2, 0], r: [0.58, 0.6] }], 'accent', { tex: 'fabric', texSize: 0.7, closed: [false, true], side: 'double' }), s.ring(0.4, 0.05, 'accent', { at: [0.03, 0, 0], rot: [0, Math.PI / 2, 0], tex: 'fabric' })); root.add(arm);
  const key = s.group(s.cyl(0.05, 0.98, 'steel', { rot: [0, 0, Math.PI / 2], at: [0.01, 0, 0] }), s.cyl(0.075, 0.05, 'steel', { rot: [0, 0, Math.PI / 2], at: [-0.36, 0, 0] }), s.cyl(0.07, 0.03, 'steel', { rot: [0, 0, Math.PI / 2], at: [-0.28, 0, 0] }), s.extrude([[0.2, 0], [0.2, -0.24], [0.26, -0.24], [0.26, -0.16], [0.31, -0.16], [0.31, -0.24], [0.42, -0.24], [0.42, 0]], 0.05, 'steel', { bevel: 0.008 }), ...[-0.09, 0.09].map((y) => s.ring(0.12, 0.04, 'steel', { at: [-0.66, y, 0] })), s.ring(0.12, 0.04, 'steel', { at: [-0.53, 0, 0] })); arm.add(key);
  arm.updateMatrixWorld(true); const off = arm.worldToLocal(end.localToWorld(new THREE.Vector3(0, -0.092, 0))); key.position.set(off.x + 0.42, off.y, off.z); const tip = new THREE.Vector3(), front = new THREE.Vector3(KX, Y, 0);
  const NE = 34, el = s.many('ball', NE, 'accent', { r: 0.055, cast: false }), plus = s.many('ball', 14, 'hot', { r: 0.055, cast: false }), minus = s.many('ball', 14, 'accent', { r: 0.055, cast: false }), lines = Array.from({ length: 7 }, () => { const r = s.rope(12, 'stone', { r: 0.014, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), arc = [0, 1].map((i) => { const r = s.rope(16, i ? '#ffffff' : 'violet', { r: i ? 0.03 : 0.06, cast: false, plain: true }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), glow = s.glow('violet', 2, { opacity: 0.8 }); root.add(el.mesh, plus.mesh, minus.mesh, glow); const E = Array.from({ length: NE }, (_, i) => [-0.06 - 1.35 * rand() ** 1.6, rand.range(0, 6.28)]);
  let q = 1, near = 8, fire = 9, going = false, loop = false;
  s.anchor('knob', () => root.visible && [KX + 0.55, Y + 0.55, 0.2]); s.anchor('finger', () => root.visible && [tip.x - 0.3, tip.y + 0.06, tip.z + 0.1]); s.anchor('arc', () => root.visible && [(tip.x + KX) / 2, Y, 0]); s.anchor('face', () => root.visible && [KX + 0.12, Y - 0.3, 0.12]); s.anchor('keytip', () => root.visible && [tip.x - 0.1, tip.y, tip.z]);
  const read = () => { const jump = reach(p.kv); s.read('a', q > 0.5 ? `${fmt(p.kv * 1000, 0)} volts, ${fmt(near, 1)} mm to go` : 'Spark! The charge has jumped across'); s.read('b', `This voltage can jump ${fmt(jump, 1)} mm`); s.read('c', q > 0.5 ? `Field in the gap: ${fmt(p.kv / near, 1)} thousand volts per mm` : `Energy: ${fmt(0.5 * C_BODY * (p.kv * 1000) ** 2 * 1000, 1)} thousandths of a joule`); };
  return {
    root, go() { going = loop = true; q = 1; near = 10; fire = 9; read(); }, refresh() { going = loop = false; q = 1; near = p.near; fire = 9; key.visible = p.key; read(); },
    update(dt, t) {
      if (going && q > 0.5) { near = Math.max(0.5, near - dt * 1.7); if (Math.floor(t * 8) !== Math.floor((t - dt) * 8)) read(); } if (q === 1 && near <= reach(p.kv)) { q = 0; fire = 0; going = false; read(); } fire += dt; if (loop && q === 0 && fire > 3.4) { q = 1; fire = 9; near = reach(p.kv) + 3.5; going = true; read(); } const reachX = p.key ? 0.92 : 0; tip.set(KX - near * U, Y, 0); arm.position.set(tip.x - off.x - reachX, tip.y - off.y, tip.z - off.z); const k = q > 0.5 ? 1 : Math.max(0, 1 - fire * 6);
      E.forEach(([x, a], i) => { if (i < NE * k * clamp(0.25 + p.kv / 13, 0, 1)) { const r = 0.15; el.at(i, tip.x + x * (p.key ? 1.3 : 1) - (p.key ? 0.02 : 0), tip.y + (p.key && x > -0.7 ? 0.06 : r) * Math.sin(a + 0.1 * Math.sin(t * 4 + i)), tip.z + (p.key && x > -0.7 ? 0.06 : r) * Math.cos(a)); } else el.hide(i); }); el.done();
      const push = k * clamp((p.kv / near) * 0.7, 0.12, 1); for (let i = 0; i < 14; i++) { const u = Math.sqrt((i + 0.5) / 14), a = i * 2.4, r = 0.5 * u; if (i < 14 * push) { const x = Math.sqrt(0.36 - r * r); plus.at(i, KX + 0.6 - x - 0.02, Y + r * Math.sin(a), r * Math.cos(a)); minus.at(i, KX + 0.6 + x * 0.6 + 0.02, Y + r * Math.sin(a) * 1.25, r * Math.cos(a) * 1.25); } else { plus.hide(i); minus.hide(i); } } plus.done(); minus.done();
      lines.forEach((l, i) => { const v = k > 0.5; l.show(v); if (!v) return; const a = (i / 7) * 6.28, r = i === 6 ? 0 : 0.36, A = new THREE.Vector3(KX + 0.6 - Math.sqrt(0.36 - r * r), Y + r * Math.sin(a), r * Math.cos(a)), B = new THREE.Vector3(tip.x - (r ? 0.05 : 0), Y + r * 0.3 * Math.sin(a), r * 0.3 * Math.cos(a)); l.set(Array.from({ length: 9 }, (_, j) => { const w = j / 8; return [A.x + (B.x - A.x) * w, A.y + (B.y - A.y) * w + Math.sin(w * Math.PI) * r * 0.45 * Math.sin(a), A.z + (B.z - A.z) * w + Math.sin(w * Math.PI) * r * 0.45 * Math.cos(a)]; })); });
      const on = fire < 1.3; arc.forEach((r) => r.show(on)); glow.visible = on; if (on && fire < 0.1) { const pts = Array.from({ length: 13 }, (_, j) => { const w = j / 12, b = Math.sin(w * Math.PI) * 0.09; return [tip.x + (front.x - tip.x) * w, Y + b * rand.gauss(), b * rand.gauss()]; }); arc.forEach((r) => r.set(pts)); } glow.position.set((tip.x + KX) / 2, Y, 0.1); glow.material.opacity = 0.8 * Math.max(0, 1 - fire / 1.3);
    },
  };
}
