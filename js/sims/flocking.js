// Order without a leader, in three scenes: a flock of starlings, cars on a ring road (after the experiment
// of Sugiyama and others, 2008) and fireflies that pull each other into step.
import { clamp, lerp, plot } from '../kit.js';
import { tree, bird } from '../sim/props.js';

export default {
  id: 'flocking',
  label: 'A flock of hundreds of starlings turning over a field; also a ring road with cars and a bush full of fireflies',
  shadow: 6,
  views: {
    home: { from: [0, 1.7, 10.3], at: [0, 2.7, 0] },
    flock: { from: [0.3, 2.5, 7], at: [0, 3, 0] },
    cars: { from: [0, 7.6, 7.9], at: [0, 0, 0.3] },
    road: { from: [2.6, 2.7, 6], at: [0.6, 0, 1.4] },
    flies: { from: [0, 1.9, 8.2], at: [0, 1.75, 0] },
    fly: { from: [0.5, 1.5, 4.8], at: [0.2, 1.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'birds', options: [{ value: 'birds', label: 'Starlings', view: 'home' }, { value: 'cars', label: 'Ring road', view: 'cars' }, { value: 'flies', label: 'Fireflies', view: 'flies' }] },
    near: { label: 'Neighbours each bird watches', min: 0, max: 12, step: 1, value: 7, digits: 0, when: (p) => p.mode === 'birds' },
    rule: { label: 'Rules', value: 'all', options: [{ value: 'all', label: 'All three' }, { value: 'noalign', label: 'Without same direction' }, { value: 'noclose', label: 'Without staying together' }], when: (p) => p.mode === 'birds' },
    show: { label: 'Colour', value: 'none', options: [{ value: 'none', label: 'All alike' }, { value: 'mark', label: 'One bird and its neighbours' }, { value: 'turn', label: 'Who turns first' }], when: (p) => p.mode === 'birds' },
    falcon: { label: 'A falcon attacks', value: false, when: (p) => p.mode === 'birds' },
    cars: { label: 'Cars on the ring', min: 6, max: 26, step: 1, value: 22, digits: 0, when: (p) => p.mode === 'cars' },
    brisk: { label: 'How briskly drivers react', min: 0.5, max: 2.5, step: 0.1, value: 0.6, unit: 'm/s²', digits: 1, when: (p) => p.mode === 'cars' },
    calm: { label: 'One calm driver', value: false, when: (p) => p.mode === 'cars' },
    link: { label: 'How strongly they follow each other', min: 0, max: 100, step: 5, value: 70, unit: '%', when: (p) => p.mode === 'flies' },
    differ: { label: 'Differences between their clocks', min: 0, max: 20, step: 1, value: 3, unit: '%', when: (p) => p.mode === 'flies' },
  },
  actions: { go: { label: 'Turn the flock', primary: true }, brake: 'One driver brakes', mix: 'Mix up the fireflies', start: 'Start again' },
  readouts: { a: 'Together', b: 'Now', c: 'Result' },
  chart: { height: 120, label: 'How well the birds agree on a direction, where each car is over time, or when each firefly flashes' },
  notes: {
    marked: { title: 'No leader', text: 'Every bird follows the same simple rules and only looks at a few birds next to it.' },
    slow: { title: 'The slowest car', text: 'Red cars stand still or crawl. In a jam the red patch moves against the traffic.' },
    glow: { title: 'A cold light', text: 'A chemical reaction in the abdomen makes this light, with almost no heat.' },
  },
  anchors: ['flock', 'first', 'falcon', 'helper', 'front', 'crowd', 'female', 'edge'],

  build(s) {
    const { p } = s; s.ground(-0.02); const scenes = { birds: birds(s), cars: ring(s), flies: fireflies(s) }; let tick = 1;
    const need = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; tick = 1; }, cars() { scenes.cars.start(); }, show() { scenes.birds.paint(); }, near() { scenes.birds.paint(); } },
      act: { go() { need('birds'); scenes.birds.turn(); }, brake() { need('cars'); scenes.cars.brake(); }, mix() { need('flies'); scenes.flies.mix(); }, start() { scenes[p.mode].start(); } },
      update(dt, t) { const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.2) { tick = 0; m.read(); } },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. starlings ----------

const CELL = 0.75, GX = 24, GY = 12, GZ = 16, HOME = [0, 3.1, 0], V0 = 2.3;
/** The flock itself, without any drawing: positions, speeds, and for each bird the list of its nearest neighbours. */
export function makeFlock(N, r) {
  const f = { N, x: new Float32Array(N * 3), v: new Float32Array(N * 3), a: new Float32Array(N * 3), w: new Float32Array(N * 3), nb: new Int16Array(N * 12).fill(-1), cnt: new Uint8Array(N), since: new Float32Array(N).fill(-1), turning: false, clock: 0, dir: [1, 0, 0], first: 0, order: 1 }, head = new Int32Array(GX * GY * GZ), next = new Int32Array(N), cell = new Int32Array(N * 3), best = new Float32Array(12); let phase = 0;
  f.reset = () => { for (let i = 0; i < N; i++) { const q = 2.35 * Math.cbrt(r()), u = r() * 2 - 1, b = r() * 6.283, w = Math.sqrt(1 - u * u); f.x.set([HOME[0] - 0.6 + q * w * Math.cos(b) * 1.4, HOME[1] + q * u * 0.62, HOME[2] + q * w * Math.sin(b)], i * 3); f.v.set([V0 + r() * 0.3, (r() - 0.5) * 0.4, (r() - 0.5) * 0.5], i * 3); } f.since.fill(-1); f.turning = false; phase = 0; };
  const look = (i, n) => { const I = i * 3, X = f.x[I], Y = f.x[I + 1], Z = f.x[I + 2]; let c = 0; for (let reach = 1; reach < 3 && c < n; reach++) { c = 0; for (let gx = Math.max(0, cell[I] - reach); gx <= Math.min(GX - 1, cell[I] + reach); gx++) for (let gy = Math.max(0, cell[I + 1] - reach); gy <= Math.min(GY - 1, cell[I + 1] + reach); gy++) for (let gz = Math.max(0, cell[I + 2] - reach); gz <= Math.min(GZ - 1, cell[I + 2] + reach); gz++) for (let j = head[(gx * GY + gy) * GZ + gz]; j >= 0; j = next[j]) { if (j === i) continue; const J = j * 3, dx = f.x[J] - X, dy = f.x[J + 1] - Y, dz = f.x[J + 2] - Z, d = dx * dx + dy * dy + dz * dz; if (c === n && d >= best[c - 1]) continue; let k = c < n ? c++ : n - 1; while (k > 0 && best[k - 1] > d) { best[k] = best[k - 1]; f.nb[i * 12 + k] = f.nb[i * 12 + k - 1]; k--; } best[k] = d; f.nb[i * 12 + k] = j; } } f.cnt[i] = c; };
  /** A turn: one bird at the edge begins; every other bird begins as soon as it sees neighbours turn. */
  f.turn = () => { let mx = 0, my = 0, mz = 0, far = -1; for (let i = 0; i < N; i++) { mx += f.x[i * 3]; my += f.x[i * 3 + 1]; mz += f.x[i * 3 + 2]; } mx /= N; my /= N; mz /= N; let vx = 0, vz = 0; for (let i = 0; i < N; i++) { vx += f.v[i * 3]; vz += f.v[i * 3 + 2]; } const L = Math.hypot(vx, vz) || 1; vx /= L; vz /= L; for (let i = 0; i < N; i++) { const d = (f.x[i * 3] - mx) * vz - (f.x[i * 3 + 2] - mz) * vx + ((f.x[i * 3] - mx) * vx + (f.x[i * 3 + 2] - mz) * vz) * 0.4; if (d > far) { far = d; f.first = i; } } const side = vx * mz - vz * mx > 0 ? -1 : 1, A = 1.75 * side, tx = vx * Math.cos(A) - vz * Math.sin(A), tz = vx * Math.sin(A) + vz * Math.cos(A); f.dir = [tx, 0, tz]; f.since.fill(-1); f.since[f.first] = 0; f.turning = true; f.clock = 0; };
  f.step = (dt, o, hunter) => {
    const { x, v, a, w, nb, cnt, since } = f; head.fill(-1); for (let i = 0; i < N; i++) { const I = i * 3, gx = cell[I] = clamp(Math.floor(x[I] / CELL + GX / 2), 0, GX - 1), gy = cell[I + 1] = clamp(Math.floor(x[I + 1] / CELL), 0, GY - 1), gz = cell[I + 2] = clamp(Math.floor(x[I + 2] / CELL + GZ / 2), 0, GZ - 1), h = (gx * GY + gy) * GZ + gz; next[i] = head[h]; head[h] = i; }
    phase = (phase + 1) % 3; for (let i = 0; i < N; i++) if (i % 3 === phase || cnt[i] > o.n || !cnt[i]) look(i, o.n); f.clock += dt; let sx = 0, sy = 0, sz = 0; const hx = HOME[0] + 1.1 * Math.sin(o.t * 0.23), hy = HOME[1] + 0.35 * Math.sin(o.t * 0.31), hz = 0.5 * Math.sin(o.t * 0.17);
    for (let i = 0; i < N; i++) {
      const I = i * 3, X = x[I], Y = x[I + 1], Z = x[I + 2], c = cnt[i]; let ax = 0, ay = 0, az = 0, mx = 0, my = 0, mz = 0, wx = 0, wy = 0, wz = 0, seen = 0;
      for (let k = 0; k < c; k++) { const j = nb[i * 12 + k], J = j * 3, dx = x[J] - X, dy = x[J + 1] - Y, dz = x[J + 2] - Z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4; mx += dx; my += dy; mz += dz; wx += v[J] - v[I]; wy += v[J + 1] - v[I + 1]; wz += v[J + 2] - v[I + 2]; if (d < 0.46) { const q = (9 * (1 - d / 0.46)) / d; ax -= dx * q; ay -= dy * q; az -= dz * q; } if (since[j] > 0.09) seen++; }
      if (c) { if (o.close) { ax += (mx / c) * 2.4; ay += (my / c) * 2.4; az += (mz / c) * 2.4; } if (o.align) { ax += (wx / c) * 3.4; ay += (wy / c) * 3.4; az += (wz / c) * 3.4; } }
      const ox = hx - X, oy = hy - Y, oz = (hz - Z) * 1.7, far = Math.hypot(ox, oz), rim = o.close ? 1.6 : 3.6, pull = far > rim ? (o.close ? 0.55 : 1.4) * (1 - rim / far) * (far > 4.4 ? 2.5 : 1) : 0; ax += ox * pull; az += oz * pull; ay += oy * (o.close ? 1 : 0.35);
      if (since[i] >= 0) { since[i] += dt; if (since[i] < 1.1) { ax += (f.dir[0] * V0 - v[I]) * 4; az += (f.dir[2] * V0 - v[I + 2]) * 4; } } else if (f.turning && seen >= 1) since[i] = 0;
      if (hunter) { const dx = X - hunter.x, dy = Y - hunter.y, dz = Z - hunter.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-3; if (d < 1.7) { const q = (26 * (1 - d / 1.7)) / d; ax += dx * q; ay += dy * q; az += dz * q; } }
      const fade = 1 - dt / 0.8, kick = Math.sqrt(dt) * 9; w[I] = w[I] * fade + (r() - 0.5) * kick; w[I + 1] = w[I + 1] * fade + (r() - 0.5) * kick * 0.6; w[I + 2] = w[I + 2] * fade + (r() - 0.5) * kick; ax += w[I]; ay += w[I + 1]; az += w[I + 2]; const sp = Math.sqrt(v[I] ** 2 + v[I + 1] ** 2 + v[I + 2] ** 2) + 1e-4, tow = (2.5 * (V0 - sp)) / sp; ax += v[I] * tow; ay += v[I + 1] * tow - v[I + 1] * 0.8; az += v[I + 2] * tow; const al = Math.sqrt(ax * ax + ay * ay + az * az), lim = al > 13 ? 13 / al : 1; a[I] = ax * lim; a[I + 1] = ay * lim; a[I + 2] = az * lim; sx += v[I] / sp; sy += v[I + 1] / sp; sz += v[I + 2] / sp;
    }
    for (let k = 0; k < N * 3; k++) { v[k] += a[k] * dt; x[k] += v[k] * dt; } for (let i = 1; i < N * 3; i += 3) if (x[i] < 0.9) { x[i] = 0.9; v[i] = Math.abs(v[i]); } f.order = Math.hypot(sx, sy, sz) / N; if (f.turning && f.clock > 4.5) f.turning = false;
  };
  f.reset(); return f;
}

function birds(s) {
  const { p, THREE } = s, root = s.add(s.group()), N = s.low ? 300 : 480, f = makeFlock(N, s.rng(4)), pos = [], idx = [], P = (x, y, z) => pos.push(x, y, z) / 3 - 1;
  // a bird: slim body and two raised wings; the wings beat when the height is stretched and squeezed
  const nose = P(0.1, 0, 0), l = P(0, 0, 0.022), rr = P(0, 0, -0.022), tail = P(-0.1, 0, 0), back = P(-0.01, 0.02, 0), belly = P(-0.01, -0.02, 0); idx.push(nose, back, l, nose, rr, back, nose, l, belly, nose, belly, rr, tail, l, back, tail, back, rr, tail, belly, l, tail, rr, belly); for (const k of [1, -1]) { const a = P(0.045, 0.01, 0.015 * k), b = P(-0.045, 0.01, 0.015 * k), c = P(-0.03, 0.075, 0.15 * k); idx.push(a, b, c, a, c, b); } const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); shape.setIndex(idx); shape.computeVertexNormals();
  const many = s.many(shape, N, 'ink', { side: 'double', rough: 0.9 }); root.add(many.mesh); const links = s.many(s.cyl(0.011, 1, 'orange', { seg: 6 }).geometry, 12, 'orange', { cast: false }); root.add(links.mesh); for (const [x, z, h, k] of [[-4.3, -2.4, 1.5, 1], [-3.4, -3, 1.2, 4], [3.6, -2.6, 1.6, 7], [4.6, -2, 1.1, 2], [0.8, -4.6, 1.1, 9], [-8.2, -3.4, 1.5, 5], [-6.4, -4.5, 1.2, 3], [7.6, -4, 1.4, 6], [9, -3, 1.2, 8]]) { const m = tree(s, { h, seed: k }); m.position.set(x, 0, z); root.add(m); } root.add(s.disc(17, 'grass', { at: [0, -0.012, -6], receive: true }));
  const hawk = bird(s, { size: 1, name: 'brown' }); root.add(hawk); const hp = new THREE.Vector3(6, 4.5, 0), hv = new THREE.Vector3(-3, 0, 0), aim = new THREE.Vector3(); let away = 1, clock = 0, auto = 0, dirty = true, log = [], beat = 0; const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), scale = [1, 1, 1], up = new THREE.Vector3(0, 1, 0), mark = 40, tones = [s.tone('ink'), s.tone('red'), s.tone('orange'), s.tone('yellow'), s.tone('blue')], mix = new THREE.Color();
  const mid = () => { let a = 0, b = 0, c = 0; for (let i = 0; i < N; i++) { a += f.x[i * 3]; b += f.x[i * 3 + 1]; c += f.x[i * 3 + 2]; } return [a / N, b / N, c / N]; }, at = (i) => [f.x[i * 3] + root.position.x, f.x[i * 3 + 1] + 0.03, f.x[i * 3 + 2] + root.position.z], pan = ([a, b, c]) => [a + root.position.x, b, c + root.position.z]; let star = mark; const choose = () => { const c = mid(); let bestD = 1e9; for (let i = 0; i < N; i++) { const d = Math.hypot(f.x[i * 3] - c[0], f.x[i * 3 + 1] - c[1], f.x[i * 3 + 2] - c[2] - 0.8); if (d < bestD) { bestD = d; star = i; } } };
  s.anchor('marked', () => root.visible && at(star)); s.anchor('flock', () => root.visible && pan(mid())); s.anchor('first', () => root.visible && p.show === 'turn' && at(f.first)); s.anchor('falcon', () => root.visible && p.falcon && pan([hp.x, hp.y + 0.1, hp.z])); s.anchor('edge', () => { if (!root.visible) return false; let b = 0; for (let i = 1; i < N; i++) if (f.x[i * 3] < f.x[b * 3]) b = i; return at(b); });
  return { root, paint() { dirty = true; if (p.show === 'turn') auto = 0.4; choose(); }, turn() { f.turn(); auto = 5; }, start() { f.reset(); log = []; choose(); hp.set(6, 4.5, 0); },
    read() { s.read('a', `${Math.round(f.order * 100)} % fly the same way`); s.read('b', p.falcon ? 'the flock parts and closes again' : f.turning ? 'a turn runs through the flock' : `${N} birds, no leader`); s.read('c', p.near === 0 ? 'each bird flies for itself' : f.order > 0.85 ? 'they move as one' : f.order > 0.5 ? 'loosely together' : 'a disorderly swarm'); },
    chart(ctx, w, h, c) { plot(ctx, { x: 30, y: 8, w: w - 40, h: h - 28, series: [{ data: log.map((v, i) => [i - log.length, v]), color: c.accent }], xmin: -200, xmax: 0, ymin: 0, ymax: 104, xlabel: 'the last 20 seconds', ylabel: '% same way', c }); },
    update(dt, t) {
      clock += dt; if (p.show === 'turn' && (auto -= dt) < 0) { f.turn(); auto = 5; }
      if (p.falcon) { const c = mid(); if (away > 0) { away -= dt; aim.set(c[0] + 5.5 * Math.cos(clock * 0.7), 4.6, c[2] + 3 * Math.sin(clock * 0.7)); } else { aim.set(c[0], c[1], c[2]); if (hp.distanceTo(aim) < 0.5) { away = 2.4; } } aim.sub(hp); aim.setLength(away > 0 ? 3.4 : 5); hv.lerp(aim, Math.min(1, dt * (away > 1.6 ? 0.4 : 3.2))); hp.addScaledVector(hv, dt); hp.y = Math.max(0.8, hp.y); hawk.position.copy(hp); hawk.rotation.set(0, Math.atan2(-hv.z, hv.x), 0); hawk.flap(away > 0 ? 0.5 * Math.sin(t * 9) : 0.75); } hawk.visible = p.falcon;
      f.step(Math.min(dt, 0.05), { n: p.near, align: p.rule !== 'noalign', close: p.rule !== 'noclose', t: clock }, p.falcon ? hp : null); if ((beat += dt) > 0.1) { beat = 0; log.push(f.order * 100); if (log.length > 200) log.shift(); }
      { const c = mid(), k = Math.min(1, dt * 1.6); root.position.x += (-0.9 * c[0] - root.position.x) * k; root.position.z += (-0.8 * c[2] - root.position.z) * k; } // the view travels along with the flock
      for (let i = 0; i < N; i++) { const I = i * 3; X.set(f.v[I], f.v[I + 1], f.v[I + 2]).normalize(); Y.set(f.a[I] * 0.055, 1 + f.a[I + 1] * 0.03, f.a[I + 2] * 0.055); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); m4.makeBasis(X, Y, Z); q.setFromRotationMatrix(m4); const big = p.show === 'mark' && i === star ? 1.7 : 1; scale[0] = scale[2] = big; scale[1] = big * (0.35 + 0.95 * Math.sin(t * 17 + i * 2.4)); many.turn(i, f.x[I], f.x[I + 1], f.x[I + 2], scale, q); } many.done();
      if (p.show === 'turn') { for (let i = 0; i < N; i++) { const on = f.since[i] >= 0 && f.clock < 4.6, began = f.clock - f.since[i], k = clamp(began / 1.1, 0, 1) * 3; many.tint(i, on ? mix.copy(tones[1 + Math.min(2, Math.floor(k))]).lerp(tones[2 + Math.min(2, Math.floor(k))], k - Math.min(2, Math.floor(k))) : tones[0]); } } else if (dirty || p.show === 'mark') { for (let i = 0; i < N; i++) many.tint(i, tones[0]); if (p.show === 'mark') { const c = mid(); if (Math.hypot(f.x[star * 3] - c[0], f.x[star * 3 + 1] - c[1], f.x[star * 3 + 2] - c[2]) > 2) choose(); many.tint(star, tones[1]); for (let k = 0; k < f.cnt[star]; k++) many.tint(f.nb[star * 12 + k], tones[2]); } } dirty = false;
      for (let k = 0; k < 12; k++) { if (p.show !== 'mark' || k >= f.cnt[star]) { links.hide(k); continue; } const j = f.nb[star * 12 + k] * 3, S = star * 3; X.set(f.x[j] - f.x[S], f.x[j + 1] - f.x[S + 1], f.x[j + 2] - f.x[S + 2]); const L = X.length(); q2.setFromUnitVectors(up, X.divideScalar(L || 1)); links.turn(k, (f.x[j] + f.x[S]) / 2, (f.x[j + 1] + f.x[S + 1]) / 2, (f.x[j + 2] + f.x[S + 2]) / 2, [1, L, 1], q2); } links.done();
    } };
}

// ---------- 2. the ring road ----------

const LEN = 230, CAR = 4.5;
/** Cars on a ring of 230 m. Each driver looks only at the car ahead ("intelligent driver model"); car 0 can drive calmly. */
export function makeRoad(n, r, brisk = 0.6) {
  let ve = 0; for (let v = 0; v < 11; v += 0.05) if (1 - (v / 11) ** 4 - ((1.6 + v * 0.9) / (LEN / n - CAR)) ** 2 > 0) ve = v;
  const o = { n, x: Array.from({ length: n }, (_, i) => (i * LEN) / n), v: new Array(n).fill(ve), a: new Array(n).fill(0), ve, own: ve, wild: 2, brake: 0, calm: false, brisk };
  o.step = (dt) => {
    const { x, v, a } = o; for (let i = 0; i < n; i++) { const j = (i + 1) % n, g = ((((x[j] - x[i]) % LEN) + LEN) % LEN || LEN) - CAR, dv = v[i] - v[j], want = 1.6 + Math.max(0, v[i] * 0.9 + (v[i] * dv) / (2 * Math.sqrt(o.brisk * 2))); a[i] = o.brisk * (1 - (v[i] / 11) ** 4 - (want / Math.max(0.3, g)) ** 2) + 0.7 * (r() - 0.5);
      if (o.brake > 0 && i === 3) a[i] = -2.2; if (o.calm && i === 0) { const U = Math.min(0.8 * ve, 0.95 * o.own + 0.5 * Math.max(0, 1 - o.wild / 0.8)), lead = Math.min(v[j], U), k = dv > 0 ? (dv * dv) / 3 : 0, d1 = 3.5 + k, d2 = 6 + k, aimV = g < 2.5 ? 0 : g < d1 ? (lead * (g - 2.5)) / (d1 - 2.5) : g < d2 ? lead + ((U - lead) * (g - d1)) / (d2 - d1) : U; a[i] = clamp((aimV - v[i]) * 1.5, -3, 1.5); } a[i] = Math.max(-4, a[i]); }
    o.brake -= dt; for (let i = 0; i < n; i++) { v[i] = Math.max(0, v[i] + a[i] * dt); x[i] = (x[i] + v[i] * dt) % LEN; } o.own += ((v[0] - o.own) * dt) / 20; o.wild += ((Math.abs(v[0] - o.own) - o.wild) * dt) / 12;
  };
  return o;
}

function ring(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 3.35, r = s.rng(7), U = (2 * Math.PI * R) / LEN, MAX = 26; root.add(s.disc(4.6, 'grass', { at: [0, 0, 0], receive: true }), s.mesh(new THREE.RingGeometry(R - 0.34, R + 0.34, 96), 'grey', { at: [0, 0.012, 0], rot: [-Math.PI / 2, 0, 0], cast: false })); for (const q of [R - 0.3, R + 0.3]) root.add(s.mesh(new THREE.RingGeometry(q - 0.012, q + 0.012, 96), 'white', { at: [0, 0.018, 0], rot: [-Math.PI / 2, 0, 0], cast: false })); for (const [x, z, h, k] of [[-0.9, -0.6, 1, 1], [0.6, -1, 1.2, 4], [0.2, 0.3, 0.8, 7], [-1.5, 0.6, 0.7, 2], [1.5, 0.3, 0.7, 5]]) { const m = tree(s, { h, seed: k }); m.position.set(x, 0, z); root.add(m); }
  const W = 0.2, body = s.many(s.box(CAR * U, 0.11, W, 'white', { r: 0.035 }).geometry, MAX, 'white'), roof = s.many(s.extrude([[-0.13, 0], [0.1, 0], [0.05, 0.085], [-0.1, 0.085]], W * 0.84, 'glass').geometry, MAX, 'glass', { rough: 0.35 }), wheel = s.many(s.cyl(0.045, 0.03, 'black', { rot: [Math.PI / 2, 0, 0], seg: 14 }).geometry.clone().rotateX(Math.PI / 2), MAX * 4, 'black'), lamp = s.many(s.box(0.02, 0.035, 0.045, 'red').geometry, MAX * 2, 'red', { plain: true, cast: false }); root.add(body.mesh, roof.mesh, wheel.mesh, lamp.mesh); const flag = s.group(s.cyl(0.012, 0.4, 'steel', { at: [0, 0.35, 0], seg: 8 }), s.extrude([[0, 0], [0.2, 0.07], [0, 0.14]], 0.02, 'accent', { at: [0, 0.41, 0] })); root.add(flag);
  let road = makeRoad(22, r), log = [], pace = 5, clock = 0; const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tint = new THREE.Color(), cols = ['red', 'orange', 'yellow', 'teal', 'blue'].map((k) => s.tone(k)), shade = (v) => { const k = clamp(v / 7.5, 0, 0.999) * 4, i = Math.floor(k); return tint.copy(cols[i]).lerp(cols[i + 1], k - i); }, place = (i, dx = 0, dz = 0) => { const a = -(road.x[i] / LEN) * 2 * Math.PI, rad = R + dz; return [rad * Math.cos(a) - dx * Math.sin(a) * -1 * -1, rad * Math.sin(a) + dx * Math.cos(a) * -1, a]; };
  const slowest = () => { let b = 0; for (let i = 1; i < road.n; i++) if (road.v[i] < road.v[b]) b = i; return b; }, spot = (i) => { const [x, z] = place(i); return [x, 0.2, z]; }, start = () => { road = makeRoad(p.cars, r, p.brisk); road.calm = p.calm; log = []; };
  s.anchor('slow', () => root.visible && spot(slowest())); s.anchor('helper', () => root.visible && p.calm && [spot(0)[0], 0.62, spot(0)[2]]); s.anchor('front', () => { if (!root.visible) return false; let b = 0, m = -9; for (let i = 0; i < road.n; i++) { const j = (i + 1) % road.n, d = road.v[j] - road.v[i] + (road.v[i] < 2 ? 2 : 0); if (d > m) { m = d; b = i; } } return spot(b); });
  return { root, start, brake() { road.brake = 1.6; },
    read() { const lo = Math.min(...road.v) * 3.6, hi = Math.max(...road.v) * 3.6, mean = (road.v.reduce((a, b) => a + b) / road.n) * 3.6; s.read('a', `${Math.round(mean)} km/h on average`); s.read('b', `slowest ${Math.round(lo)}, fastest ${Math.round(hi)} km/h`); s.read('c', lo < 3 && hi > 10 ? 'stop and go' : hi - lo > 8 ? 'a wave is growing' : 'the traffic flows'); },
    chart(ctx, w, h, c) { const x0 = 30, W2 = w - 40, H2 = h - 28; ctx.strokeStyle = c.rule; ctx.strokeRect(x0, 8, W2, H2); const dx = W2 / 150; log.forEach((row, k) => { for (let i = 0; i < row.length; i += 2) { ctx.fillStyle = row[i + 1] < 1.5 ? c.bad : row[i + 1] < 3.5 ? c.warn : c.accent; ctx.fillRect(x0 + (150 - log.length + k) * dx, 8 + H2 * (1 - row[i] / LEN), dx + 0.4, 1.8); } }); ctx.fillStyle = c.muted; ctx.font = `11px ${c.sans}`; ctx.textAlign = 'right'; ctx.fillText('time: each line is a car, red means standing', x0 + W2, h - 6); ctx.textAlign = 'left'; ctx.save(); ctx.translate(12, 8 + H2); ctx.rotate(-Math.PI / 2); ctx.fillText('place', 0, 6); ctx.restore(); },
    update(dt) {
      road.brisk = p.brisk; if (road.calm !== p.calm) { road.calm = p.calm; road.own = road.v.reduce((a, b) => a + b) / road.n; road.wild = 2; } const T = dt * pace, n = Math.max(1, Math.ceil(T / 0.06)); for (let k = 0; k < n; k++) road.step(T / n); if ((clock += dt) > 0.15) { clock = 0; const row = []; for (let i = 0; i < road.n; i++) row.push(road.x[i], road.v[i]); log.push(row); if (log.length > 150) log.shift(); }
      for (let i = 0; i < MAX; i++) { if (i >= road.n) { body.hide(i); roof.hide(i); for (let k = 0; k < 4; k++) wheel.hide(i * 4 + k); lamp.hide(i * 2); lamp.hide(i * 2 + 1); continue; } const a = (road.x[i] / LEN) * 2 * Math.PI, cx = R * Math.cos(a), cz = -R * Math.sin(a), tx = -Math.sin(a), tz = -Math.cos(a), nx = Math.cos(a), nz = -Math.sin(a), put = (m, k, f, o, y) => m.turn(k, cx + tx * f + nx * o, y, cz + tz * f + nz * o, 1, q); q.setFromAxisAngle(up, a + Math.PI / 2); put(body, i, 0, 0, 0.105); put(roof, i, 0, 0, 0.158); for (let k = 0; k < 4; k++) put(wheel, i * 4 + k, k < 2 ? 0.125 : -0.125, k % 2 ? 0.095 : -0.095, 0.05); const stop = road.a[i] < -0.35 || road.v[i] < 0.4; for (const k of [0, 1]) if (stop) put(lamp, i * 2 + k, -CAR * U * 0.5 - 0.004, k ? 0.065 : -0.065, 0.12); else lamp.hide(i * 2 + k); body.tint(i, shade(road.v[i])); } body.done(); roof.done(); wheel.done(); lamp.done(); flag.visible = p.calm; if (p.calm) { const a = (road.x[0] / LEN) * 2 * Math.PI; flag.position.set(R * Math.cos(a), 0, -R * Math.sin(a)); }
    } };
}

// ---------- 3. fireflies ----------

function fireflies(s) {
  const { p, THREE } = s, root = s.add(s.group()), r = s.rng(31), N = 110, PERIOD = 1.6, B = 3; root.add(s.mesh(new THREE.SphereGeometry(27, 32, 16), new THREE.Color('#0d1424'), { plain: true, side: 'back', cast: false, receive: false }), s.mesh(new THREE.CircleGeometry(26, 48), new THREE.Color('#131d18'), { plain: true, at: [0, 0.004, 0], rot: [-Math.PI / 2, 0, 0], cast: false, receive: false }));
  const leafy = ['#1f3324', '#1a2c20', '#25392a'].map((k) => new THREE.Color(k)), balls = [[0, 2.55, 0, 1.05], [-0.95, 2.1, 0.15, 0.8], [0.95, 2.15, 0.1, 0.85], [-0.45, 3.15, -0.1, 0.7], [0.55, 3.1, -0.15, 0.7], [0.1, 1.85, 0.45, 0.65]]; balls.forEach(([x, y, z, R], i) => root.add(s.blob(R, leafy[i % 3], { bump: 0.12, seed: i + 2, seg: 4, plain: false, at: [x, y, z], cast: false, rough: 1 }))); root.add(s.cyl(0.16, 1.7, new THREE.Color('#2a211a'), { top: 0.11, at: [0, 0.85, 0], cast: false })); const grass = s.many(s.cone(0.02, 0.4, 'grass', { seg: 5 }).geometry, 260, 'grass', { cast: false }), sky = s.many('ball', 130, 'white', { r: 0.045, plain: true, cast: false }); root.add(grass.mesh, sky.mesh); for (let i = 0; i < 260; i++) { grass.at(i, r.range(-5, 5), 0.17, r.range(-2.5, 2.8), r.range(0.6, 1.4)).tint(i, new THREE.Color('#2c4632')); } grass.done(); for (let i = 0; i < 130; i++) { const a = r.range(-1.5, 1.5) - Math.PI / 2, e = r.range(0.06, 1.1); sky.at(i, 25 * Math.cos(e) * Math.cos(a), 25 * Math.sin(e), 25 * Math.cos(e) * Math.sin(a), r.range(0.4, 1.2)); } sky.done();
  const flies = Array.from({ length: N }, (_, i) => { if (i % 5 === 0) return { x: r.range(-3.4, 3.4), y: r.range(0.6, 3.6), z: r.range(0.7, 1.9), roam: 0.3 }; const [x, y, z, R] = r.pick(balls), u = r.range(-0.75, 0.85), a = r.range(0.15, Math.PI - 0.15), w = Math.sqrt(1 - u * u); return { x: x + R * 1.1 * w * Math.cos(a), y: y + R * 1.1 * u, z: z + R * 1.1 * w * Math.sin(a), roam: 0.05 }; }), first = r.range(0, 1); flies.forEach((f) => { f.gauss = clamp(r.gauss(), -2.2, 2.2); f.ph = r(); f.lit = 9; f.o = r() * 9; });
  const dot = s.many('ball', N + 1, 'yellow', { r: 0.034, plain: true, cast: false }), haze = s.many(new THREE.PlaneGeometry(0.9, 0.9), N + 1, 'yellow', { plain: true, opacity: 0.5, cast: false }); { const T = s.TSL, m = new THREE.MeshBasicNodeMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), fall = T.float(1).sub(T.smoothstep(0, 0.5, T.length(T.uv().sub(0.5)))); m.opacityNode = fall.mul(fall).mul(0.8); haze.mesh.material = m; } root.add(dot.mesh, haze.mesh); const warm = s.tone('yellow'), dim = new THREE.Color('#5d5b30'), glowC = new THREE.Color(), pals = []; let clock = 0, marks = [], beats = [], last = 0, share = 0, reply = 9, plan = -1; const lady = [1.75, 0.3, 1.75]; let show = 0;
  const cand = flies.map((f, i) => [Math.hypot(f.x - 0.7, f.y - 1.5, f.z - 1.6), i]).sort((a, b) => a[0] - b[0]); show = cand[0][1];
  s.anchor('glow', () => root.visible && [flies[show].px ?? 0, flies[show].py ?? 0, flies[show].pz ?? 0]); s.anchor('crowd', () => root.visible && [-0.35, 2.75, 1]); s.anchor('female', () => root.visible && lady);
  const mix = () => { flies.forEach((f) => { f.ph = r(); f.lit = 9; }); marks = []; beats = []; share = 0; last = clock; };
  return { root, start: mix, mix, read() { s.read('a', `${Math.round(share * 100)} % flash together`); s.read('b', p.link === 0 ? 'nobody looks at the others' : 'every flash pulls the others along'); s.read('c', share > 0.8 ? 'one common beat' : share > 0.35 ? 'groups are forming' : 'each to its own beat'); },
    chart(ctx, w, h, c) { const x0 = 30, W2 = w - 40, H2 = h - 28, span = 20; ctx.strokeStyle = c.rule; ctx.strokeRect(x0, 8, W2, H2); ctx.fillStyle = c.accent; for (const [t, i] of marks) { const x = x0 + W2 * (1 - (clock - t) / span); if (x > x0) ctx.fillRect(x, 8 + (H2 * i) / N, 2.4, 1.6); } ctx.fillStyle = c.muted; ctx.font = `11px ${c.sans}`; ctx.textAlign = 'right'; ctx.fillText('the last 20 seconds: each row is one firefly', x0 + W2, h - 6); ctx.textAlign = 'left'; },
    update(dt, t) {
      clock += dt; const eps = 0.0019 * (p.link / 100) ** 1.5, al = Math.exp(B * eps), be = (al - 1) / (Math.exp(B) - 1); let queue = 0, fired = 0; for (const f of flies) { f.ph += dt / (PERIOD * (1 + (p.differ / 100) * f.gauss * 0.6)); f.now = f.ph >= 1; if (f.now) queue++; }
      while (queue) { fired += queue; const A = al ** queue, C = be * queue; queue = 0; if (eps) for (const f of flies) if (!f.now && f.ph > 0.12) { f.ph = f.ph * A + C; if (f.ph >= 1) { f.now = true; queue++; } } }
      flies.forEach((f, i) => { if (f.now) { f.ph = 0; f.lit = 0; marks.push([clock, i]); } else f.lit += dt; }); while (marks.length && clock - marks[0][0] > 20) marks.shift(); if (fired) beats.push([clock, fired]); while (beats.length && clock - beats[0][0] > PERIOD * 1.15) beats.shift(); let top = 0; for (const [a] of beats) { let n = 0; for (const [b, k] of beats) if (b >= a && b - a < 0.17) n += k; top = Math.max(top, n); } share = clock - last < 1 ? 0 : Math.min(1, top / N); if (share > 0.7 && fired > N * 0.35 && plan < 0) plan = 0.55; if (plan > 0 && (plan -= dt) <= 0) { reply = 0; plan = -1; } reply += dt;
      const lamp = (i, x, y, z, lit) => { const g = lit < 0.06 ? lit / 0.06 : Math.exp(-(lit - 0.06) / 0.26); dot.at(i, x, y, z, 0.6 + 0.8 * g).tint(i, glowC.copy(dim).lerp(warm, g)); if (g > 0.03) haze.turn(i, x, y, z + 0.02, 0.3 + g * 0.8, s.camera.quaternion).tint(i, glowC.copy(warm).multiplyScalar(g)); else haze.hide(i); };
      flies.forEach((f, i) => { f.px = f.x + f.roam * Math.sin(t * 0.7 + f.o); f.py = f.y + f.roam * Math.sin(t * 0.9 + f.o * 2); f.pz = f.z + f.roam * Math.cos(t * 0.6 + f.o); lamp(i, f.px, f.py, f.pz, f.lit); }); lamp(N, ...lady, reply); dot.done(); haze.done();
    } };
}
