// Evolution in three scenes: peppered moths on a sooty tree, bacteria meeting an antibiotic,
// and the giant plate on which bacteria climb from no medicine to three thousand times the deadly dose.
import { clamp, lerp, plot } from '../kit.js';
import { bird, tree, cloud } from '../sim/props.js';

const FIRST = 1800, LAST = 2010, YEARS = LAST - FIRST;
/** Soot on the bark (0–1): it built up in the first half of the 19th century and washed off after the clean-air laws of 1956. */
const SOOT = { real: (y) => (y < 1958 ? clamp((y - 1812) / 40, 0, 1) : clamp(1 - (y - 1958) / 24, 0, 1)), never: () => 0, always: (y) => clamp((y - 1812) / 40, 0, 1) };

/**
 * Share of dark moths for every year. One gene with two forms: dark (dominant) and pale. Each year birds take more of the moths that
 * stand out; 1.2 % of the parents fly in from pale country woods. The small wood draws its 60 moths by lot, so chance plays along.
 */
export function moths(air, hunt, wood, rng) {
  const r = rng(55), small = wood === 'small', out = [], eye = hunt / 70; let p = wood === 'pale' ? 0 : small ? 1 - Math.sqrt(0.5) : 0;
  for (let y = FIRST; y <= LAST; y++) {
    if (wood === 'big' && y === 1848) p = 0.005; const dark = 1 - (1 - p) ** 2; out.push(dark); const b = SOOT[air](y), wP = 1 - Math.min(0.9, 0.33 * eye * b), wD = 1 - Math.min(0.9, 0.2 * eye * (1 - b)), next = (p * wD) / (dark * wD + (1 - dark) * wP);
    if (small) { let n = 0; for (let i = 0; i < 120; i++) if (r() < next) n++; p = n / 120; } else p = next * 0.988;
  }
  return out;
}

/** Bacteria hour by hour: they share a limited space; the medicine kills all but the resistant ones. */
export function colony(rare, med, swap, K = 220) {
  let S = 38, R = rare; const out = [[S, R]], dt = 0.05;
  for (let h = 0; h < 72; h += 0.5) { for (let k = 0; k < 10; k++) { const free = 1 - (S + R) / K, x = swap ? (0.09 * S * R) / K : 0; S += dt * (S * 0.17 * free - x - (med && h >= 24 ? 0.34 * S : 0)); R += dt * (R * 0.16 * free + x); } if (S < 0.5) S = 0; out.push([S, R]); }
  return out;
}

const STEPS = { stairs: [0, 1, 2, 3, 4, 3, 2, 1, 0], jump: [0, 0, 0, 4, 4, 4, 0, 0, 0] }, DOSE = ['no medicine', '3×', '30×', '300×', '3000×'];
/** Arrival time (in days) of bacteria at each point of the plate: they swim outwards and wait at each border for a lucky mutant. */
export function plate(kind, rng, NX = 150, NZ = 64) {
  const r = rng(5), N = NX * NZ, when = new Float32Array(N).fill(1e9), line = new Int16Array(N).fill(-1), level = (i) => STEPS[kind][Math.min(8, Math.floor(((i + 0.5) / NX) * 9))], heap = [], lines = [];
  const push = (e) => { let i = heap.push(e) - 1; while (i > 0) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } }, pop = () => { const a = heap[0], b = heap.pop(); if (heap.length) { heap[0] = b; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return a; };
  const born = (lv, i, j, t, from) => { lines.push({ lv, i, j, t, from }); return lines.length - 1; }, west = born(0, 0, 32, 0, -1), east = born(0, NX - 1, 32, 0, -1); for (let j = 0; j < NZ; j++) { push([r() * 0.1, 0, j, west]); push([r() * 0.1, NX - 1, j, east]); }
  while (heap.length) { const [t, i, j, l] = pop(), k = j * NX + i; if (when[k] <= t) continue; when[k] = t; line[k] = l; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = i + a, z = j + b; if ((!a && !b) || x < 0 || z < 0 || x >= NX || z >= NZ || when[z * NX + x] <= t) continue; const need = level(x), have = lines[l].lv, d = Math.hypot(a, b) * 0.088 * (0.75 + 0.5 * r()); if (need <= have) push([t + d, x, z, l]); else if (need === have + 1 && r() < 0.03) { const w = t + d + 0.3 - Math.log(r() + 1e-9) * 1.5; push([w, x, z, born(need, x, z, w, l)]); } } }
  return { NX, NZ, when, line, lines, level };
}

export default {
  id: 'evolution',
  label: 'A tree trunk with pale and dark moths, a hunting bird and factory chimneys; also bacteria that survive a medicine',
  shadow: 6,
  views: {
    home: { from: [0.5, 3, 10.3], at: [-0.35, 2.2, 0] },
    bark: { from: [1.3, 2.7, 6], at: [1.05, 2.3, 0.6] },
    germs: { from: [0.3, 3.4, 8.6], at: [0, 1.75, 0] },
    near: { from: [0.3, 2.4, 5.2], at: [0, 1.8, 0] },
    plate: { from: [0, 6.6, 7.4], at: [0, 0.3, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'moths', options: [{ value: 'moths', label: 'Moths on bark', view: 'home' }, { value: 'germs', label: 'Bacteria', view: 'germs' }, { value: 'plate', label: 'The giant plate', view: 'plate' }] },
    air: { label: 'Soot from the factories', value: 'real', options: [{ value: 'real', label: 'As it was' }, { value: 'never', label: 'Never' }, { value: 'always', label: 'For ever' }], when: (p) => p.mode === 'moths' },
    wood: { label: 'The moths', value: 'big', options: [{ value: 'big', label: 'First dark ones in 1848' }, { value: 'pale', label: 'Never a dark one' }, { value: 'small', label: 'Only 60, half dark' }], when: (p) => p.mode === 'moths' },
    hunt: { label: 'How hard birds hunt', min: 0, max: 100, step: 5, value: 70, unit: '%', when: (p) => p.mode === 'moths' },
    year: { label: 'Year', min: FIRST, max: LAST, step: 0.25, value: FIRST, digits: 0, when: (p) => p.mode === 'moths' },
    rare: { label: 'Resistant ones at the start', min: 0, max: 8, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'germs' },
    med: { label: 'Medicine from hour 24 on', value: true, when: (p) => p.mode === 'germs' },
    swap: { label: 'Bacteria hand on genes', value: false, when: (p) => p.mode === 'germs' },
    hour: { label: 'Hours', min: 0, max: 72, step: 0.25, value: 8, digits: 0, when: (p) => p.mode === 'germs' },
    kind: { label: 'Medicine on the plate', value: 'stairs', options: [{ value: 'stairs', label: 'Step by step' }, { value: 'jump', label: 'All at once' }], when: (p) => p.mode === 'plate' },
    day: { label: 'Days', min: 0, max: 14, step: 0.05, value: 3, digits: 1, when: (p) => p.mode === 'plate' },
  },
  actions: { play: { label: 'Play', primary: true }, start: 'Start again' },
  readouts: { a: 'Time', b: 'Now', c: 'Result' },
  chart: { height: 120, label: 'Share of dark moths by year, number of bacteria by hour, or covered part of the plate by day' },
  notes: {
    moth: { title: 'Peppered moths', text: 'They rest by day and fly at night. A single gene decides whether a moth is pale or dark.' },
    bird: { title: 'Hunting by eye', text: 'Birds find the moths that stand out from the bark. Those leave no young.' },
    rare: { title: 'A lucky copying mistake', text: 'Orange bacteria carry a changed gene that protects them. They had it before the medicine came.' },
    border: { title: 'A border on the plate', text: 'Behind each line the medicine is about ten times stronger. Only a new mutant gets across.' },
  },
  anchors: ['pale', 'dark', 'factory', 'medicine', 'bridge', 'crowd', 'middle', 'swab', 'fan'],

  build(s) {
    const { p } = s; s.ground(-0.02); const scenes = { moths: wood(s), germs: germs(s), plate: giant(s) }, RUN = { moths: ['year', FIRST, LAST, 9], germs: ['hour', 0, 72, 5], plate: ['day', 0, 14, 0.9] }; let playing = false, mine = false, tick = 1;
    const moved = () => { if (!mine) playing = false; }, redo = () => { scenes[p.mode].solve(); tick = 1; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; playing = false; redo(); }, air: redo, wood: redo, hunt: redo, rare: redo, med: redo, swap: redo, kind: redo, year: moved, hour: moved, day: moved },
      act: { play() { const [k, a, b] = RUN[p.mode]; if (p[k] >= b - 0.01) s.set(k, a); playing = true; }, start() { s.set(RUN[p.mode][0], RUN[p.mode][1]); playing = false; } },
      update(dt, t) { if (playing) { const [k, , b, v] = RUN[p.mode], x = Math.min(b, p[k] + dt * v); mine = true; s.set(k, x); mine = false; if (x >= b) playing = false; } const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. moths on bark ----------

function wood(s) {
  const { p, THREE } = s, root = s.add(s.group()), r = s.rng(21), CX = 1.15, R = 1.95, H = 4.5, N = 46;
  const bark = (sooty) => s.paint(1024, 1024, (g, w, h) => { const q = s.rng(sooty ? 8 : 3); g.fillStyle = sooty ? '#322e2a' : '#b9b3a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = q() * w, y = q() * h, l = q.range(20, 120); g.strokeStyle = sooty ? q.pick(['#24211e', '#3d3833', '#2a2623']) : q.pick(['#a29a86', '#cbc5b5', '#8f8875', '#d8d3c4']); g.lineWidth = q.range(1.5, 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + q.range(-8, 8), y + l); g.stroke(); } if (!sooty) for (let i = 0; i < 420; i++) { const x = q() * w, y = q() * h, a = q.range(8, 30); g.fillStyle = q.pick(['#e4e0d3', '#dcd9cb', '#d3d6c6', '#eae6da']); for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + q.range(-a, a), y + q.range(-a, a), a * q.range(0.3, 0.7), a * q.range(0.25, 0.6), q() * 3, 0, 7); g.fill(); } } for (let i = 0; i < (sooty ? 500 : 2600); i++) { g.fillStyle = sooty ? '#1d1b19' : '#5f594c'; g.beginPath(); g.arc(q() * w, q() * h, q.range(1, 3), 0, 7); g.fill(); } });
  const side = (k) => new THREE.CylinderGeometry(R * 0.97 + k, R * 1.06 + k, H, 64, 1, true, -Math.PI / 2, Math.PI); const clean = s.textured(side(0), bark(false), { side: 'double' }), soot = s.textured(side(0.006), bark(true), { opacity: 0.5, cast: false }); for (const m of [clean, soot]) { m.position.set(CX, H / 2, 0); root.add(m); } root.add(s.disc(R * 0.97, 'wood', { at: [CX, H, 0] }), s.disc(R * 0.6, 'sand', { at: [CX, H + 0.004, 0] }), s.disc(R * 0.3, 'wood', { at: [CX, H + 0.008, 0] }));
  // one moth: two wing halves that rise towards the body
  const half = [[0, 0.18], [0.13, 0.16], [0.5, -0.05], [0.47, -0.19], [0.26, -0.26], [0.08, -0.27], [0, -0.22]], pos = [], uv = [], idx = []; for (const k of [1, -1]) { const base = pos.length / 3; pos.push(0, 0, 0.07); uv.push(0.5, 0.5); half.forEach(([x, y]) => { pos.push(x * k, y, x ? 0.012 : 0.05); uv.push(0.5 + x * k, 0.5 + y * 1.8); }); for (let i = 1; i < half.length; i++) idx.push(base, ...(k > 0 ? [base + i + 1, base + i] : [base + i, base + i + 1])); } const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); shape.setIndex(idx); shape.computeVertexNormals();
  const coat = (dark) => s.paint(256, 256, (g, w, h) => { const q = s.rng(4); g.fillStyle = dark ? '#262320' : '#dcd8ca'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { g.fillStyle = dark ? q.pick(['#1a1816', '#35312d']) : q.pick(['#3a362f', '#6b6557', '#8a8473', '#f0ede3']); g.beginPath(); g.arc(q() * w, q() * h, q.range(1, 4.2), 0, 7); g.fill(); } g.strokeStyle = dark ? '#3b3732' : '#57513f'; g.lineWidth = 3; for (const y of [70, 120, 165]) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.abs(x - 128) * 0.25 + 5 * Math.sin(x * 0.2)); g.stroke(); } g.fillStyle = dark ? '#141210' : '#a39c86'; g.beginPath(); g.ellipse(128, 118, 8, 50, 0, 0, 7); g.fill(); });
  const flock = [false, true].map((dark) => { const m = s.many(shape, N, dark ? 'soil' : 'bone'); m.mesh.material = s.textured(shape, coat(dark), { side: 'double' }).material; for (let i = 0; i < N; i++) m.tint(i, new THREE.Color('#ffffff')); root.add(m.mesh); return m; });
  const spots = [], order = []; for (let tries = 0; spots.length < N && tries < 4000; tries++) { const a = r.range(-1.12, 1.12), y = r.range(0.35, H - 0.35); if (spots.every((o) => Math.hypot((o.a - a) * R, o.y - y) > 0.5)) { const n = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), rad = lerp(R * 1.06, R * 0.97, y / H) + 0.02, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), r.range(-1.3, 1.3))); spots.push({ a, y, n, q, x: CX + n.x * rad, z: n.z * rad, k: 1, dark: false, away: 0 }); } } for (let i = 0; i < spots.length; i++) order.push((i * 0.618 + 0.31) % 1); order.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]).forEach(([, i], n) => { spots[i].u = (n + 0.5) / spots.length; });
  // the works in the distance
  const works = s.group(s.box(1.5, 0.75, 0.8, 'brick', { at: [0, 0.375, 0] }), s.extrude([[-0.75, 0], [-0.25, 0.32], [-0.25, 0], [0.25, 0.32], [0.25, 0], [0.75, 0.32], [0.75, 0]], 0.8, 'darkwood', { at: [0, 0.75, 0] }), ...[-0.45, 0.35].map((x) => s.cyl(0.13, 2, 'brick', { top: 0.09, at: [x, 1, -0.5] }))); works.position.set(-3, 0, -1.6); root.add(works, s.add(tree(s, { h: 1.3, seed: 3 }), -1.75, 0, -1.9, root), s.add(tree(s, { h: 1.1, seed: 8 }), -4.1, 0, -1, root)); const smoke = Array.from({ length: 8 }, (_, i) => { const m = s.blob(0.26, 'grey', { bump: 0.2, seed: i, seg: 3, cast: false }); root.add(m); return m; });
  const hunter = bird(s, { size: 1.5, name: 'blue' }); root.add(hunter); const at = new THREE.Vector3(-1.4, 3.6, 1.6), goal = new THREE.Vector3(), v = new THREE.Vector3(); let share = [], prey = -1, wait = 1.2, back = false; const D = () => { const x = clamp(p.year - FIRST, 0, YEARS), i = Math.floor(x); return lerp(share[i], share[Math.min(YEARS, i + 1)], x - i); };
  const one = (dark) => { let best = null; for (const m of spots) if (m.dark === dark && m.k > 0.6 && Math.abs(m.a) < 0.75 && (!best || Math.abs(m.y - 2.5) + Math.abs(m.a - 0.1) < Math.abs(best.y - 2.5) + Math.abs(best.a - 0.1))) best = m; return best; }, near = (m) => m && [m.x + m.n.x * 0.05, m.y, m.z + m.n.z * 0.05];
  s.anchor('pale', () => root.visible && near(one(false))); s.anchor('dark', () => root.visible && near(one(true))); s.anchor('moth', () => root.visible && near(one(D() > 0.5))); s.anchor('bird', () => root.visible && [at.x, at.y + 0.1, at.z]); s.anchor('factory', () => root.visible && [-3, 0.9, -1.1]);
  return { root, solve() { share = moths(p.air, p.hunt, p.wood, s.rng); }, read() { const b = SOOT[p.air](p.year), d = D(); s.read('a', `${Math.floor(p.year)}`); s.read('b', b > 0.85 ? 'the bark is black with soot' : b > 0.2 ? 'some soot on the bark' : 'clean bark with pale lichen'); s.read('c', d < 0.005 ? 'no dark moths' : `${Math.max(1, Math.round(d * 100))} in 100 moths are dark`); },
    chart(ctx, w, h, c) { const at2 = (f) => (n) => Array.from({ length: n + 1 }, (_, i) => [FIRST + i, f(i)]), i = Math.floor(p.year - FIRST), all = at2((k) => share[k] * 100); const { mx, my } = plot(ctx, { x: 30, y: 8, w: w - 40, h: h - 28, series: [{ data: at2((k) => SOOT[p.air](FIRST + k) * 100)(YEARS), color: c.muted, dash: [2, 3] }, { data: all(YEARS), color: c.warn, dash: [3, 3] }, { data: all(Math.max(1, i)), color: c.warn }], xmin: FIRST, xmax: LAST, ymin: 0, ymax: 106, xlabel: `${FIRST} to ${LAST}: dotted soot, orange dark moths`, ylabel: '%', c }); ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(mx(p.year), my(D() * 100), 3.5, 0, 7); ctx.fill(); },
    update(dt, t) {
      const b = SOOT[p.air](p.year), d = D(); soot.material.opacity = b * 0.97; soot.visible = b > 0.02;
      wait -= dt; const hungry = p.hunt > 0; if (prey < 0 && wait < 0 && hungry) { let best = -1, score = 0; spots.forEach((m, i) => { const seen = m.away > 0 || m.k < 0.9 || Math.abs(m.a) > 0.95 ? 0 : (0.06 + (m.dark ? 1 - b : b)) * r(); if (seen > score) { score = seen; best = i; } }); prey = best; back = false; }
      if (prey >= 0) { const m = spots[prey]; if (!back) { goal.set(m.x + m.n.x * 0.55, m.y + 0.12, m.z + m.n.z * 0.55); if (at.distanceTo(goal) < 0.16) { m.away = 2.4; back = true; } } else { goal.set(-1.6, 3.5, 1.7); if (at.distanceTo(goal) < 0.4) { prey = -1; wait = 2.2 - p.hunt * 0.018 + r() * 0.6; } } } else goal.set(-1.6 + 0.5 * Math.sin(t * 0.8), 3.5 + 0.18 * Math.sin(t * 1.7), 1.7 + 0.3 * Math.cos(t * 0.8));
      v.subVectors(goal, at); const L = v.length(), step = Math.min(L, dt * 3.4); if (L > 0.01) at.addScaledVector(v, step / L); hunter.position.copy(at); hunter.rotation.y += (Math.atan2(-v.z, v.x) - hunter.rotation.y) * Math.min(1, dt * 6); hunter.flap(0.55 * Math.sin(t * 15));
      for (let i = 0; i < spots.length; i++) { const m = spots[i], want = m.u < d; if (m.away > 0) m.away -= dt; const up = m.away <= 0 && m.dark === want; m.k = clamp(m.k + (up ? dt * 3 : -dt * 5), 0, 1); if (m.k === 0) m.dark = want; const k = m.k * 0.62, [pale, dark] = flock, [on, off] = m.dark ? [dark, pale] : [pale, dark]; off.hide(i); on.turn(i, m.x, m.y, m.z, k, m.q); } flock[0].done(); flock[1].done();
      const fire = p.air === 'never' ? 0 : clamp((p.year - 1806) / 20, 0, 1) * (p.air === 'real' ? clamp(1 - (p.year - 1956) / 14, 0, 1) : 1); smoke.forEach((m, i) => { const u = (t * 0.12 + i / 8) % 1, x = i % 2 ? -0.45 : 0.35; m.visible = fire > 0.03; m.position.set(-3 + x + u * 1.1, 2.05 + u * 1.35, -2.1); m.scale.setScalar(Math.max(0.01, (0.35 + u * 1.3) * fire * Math.min(1, (1 - u) * 3))); });
    } };
}

// ---------- 2. bacteria and a medicine ----------

function germs(s) {
  const { p, THREE } = s, root = s.add(s.group()), r = s.rng(9), K = 220, W = 5.4, HH = 2.9, DD = 2.3, Y0 = 0.32; root.add(s.box(W + 0.5, HH + 0.35, DD + 0.4, 'water', { at: [0, Y0 + HH / 2, 0], opacity: 0.13, cast: false, r: 0.2 }), s.box(W + 0.7, 0.16, DD + 0.6, 'steel', { at: [0, 0.08, 0], r: 0.05 }));
  const rod = s.many(s.capsule(0.075, 0.17, 'teal', { seg: 10 }).geometry, K, 'teal'), drug = s.many('ball', 70, 'violet', { r: 0.045, cast: false }); root.add(rod.mesh, drug.mesh); const slots = []; for (let tries = 0; slots.length < K && tries < 30000; tries++) { const o = { x: r.range(-W / 2, W / 2), y: Y0 + r.range(0.12, HH - 0.12), z: r.range(-DD / 2, DD / 2) }; if (slots.every((q) => Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) > 0.33)) slots.push(Object.assign(o, { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)), ph: r() * 9, k: 0, type: 0 })); }
  const mother = slots.map((o, i) => [Math.hypot(o.x - 0.6, o.y - 1.9, o.z - 0.95), i]).sort((a, b) => a[0] - b[0])[0][1], M = slots[mother], seeds = [M]; while (seeds.length < 8) { const o = r.pick(slots); if (seeds.every((q) => Math.hypot(q.x - o.x, q.y - o.y) > 0.9)) seeds.push(o); } slots.forEach((o) => { o.s = r(); }); let D = [], rank = 0; const dose = Array.from({ length: 70 }, () => [r.range(-W / 2, W / 2), Y0 + r.range(0.1, HH), r.range(-DD / 2, DD / 2), r() * 9]);
  const tube = s.cyl(0.035, 1, 'yellow', { seg: 10 }), loop = s.ring(0.1, 0.028, 'red'); root.add(tube, loop); const pair = () => { let b = null, L = 9; for (const o of slots) if (o !== M && o.k > 0.8 && o.x > M.x) { const d = Math.abs(Math.hypot(o.x - M.x, o.y - M.y, o.z - M.z) - 0.75) + Math.abs(o.z - M.z) * 0.8 + (o.type ? 0.3 : 0); if (d < L) { L = d; b = o; } } return b; }, up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), q0 = new THREE.Quaternion(), col = [s.tone('teal'), s.tone('orange'), s.tone('grey')];
  const now = () => { const x = clamp(p.hour * 2, 0, D.length - 1), i = Math.floor(x), j = Math.min(D.length - 1, i + 1); return [lerp(D[i][0], D[j][0], x - i), lerp(D[i][1], D[j][1], x - i)]; };
  s.anchor('rare', () => root.visible && p.rare > 0 && [M.x, M.y + 0.08, M.z + 0.1]); s.anchor('medicine', () => root.visible && p.med && p.hour >= 24 && [dose[0][0], dose[0][1], dose[0][2]]); s.anchor('bridge', () => { const b = root.visible && p.swap && p.rare > 0 && pair(); return b && [(M.x + b.x) / 2, (M.y + b.y) / 2, (M.z + b.z) / 2 + 0.05]; }); s.anchor('crowd', () => { const o = root.visible && slots.find((q) => q.k > 0.7 && q !== M && q.z > 0.6 && q.x < -0.6 && q.y > 1.4); return o && [o.x, o.y, o.z + 0.08]; });
  return { root, solve() { D = colony(p.rare, p.med, p.swap); const near = slots.map((o, i) => [o, Math.min(...seeds.slice(0, Math.max(1, p.rare)).map((m) => Math.hypot(o.x - m.x, o.y - m.y, o.z - m.z)))]).sort((a, b) => a[1] - b[1]); near.forEach(([o], i) => { o.r = i; }); [...slots].sort((a, b) => a.s - b.s).forEach((o, i) => { o.a = i; }); rank = -1; },
    read() { const [S, R] = now(); s.read('a', `hour ${Math.round(p.hour)}`); s.read('b', `${Math.round(S + R)} bacteria, ${Math.round(R)} resistant`); s.read('c', p.med && p.hour >= 24 ? (R < 1 ? (S < 1 ? 'all dead' : 'the medicine kills them') : S > R ? 'most are dying' : 'the medicine no longer works') : 'they divide and divide'); },
    chart(ctx, w, h, c) { const curve = (k, n) => D.slice(0, n).map((d, i) => [i / 2, d[k]]), n = Math.max(2, Math.floor(p.hour * 2) + 1), { mx } = plot(ctx, { x: 30, y: 8, w: w - 40, h: h - 28, series: [{ data: curve(0, D.length), color: c.accent, dash: [3, 3] }, { data: curve(1, D.length), color: c.warn, dash: [3, 3] }, { data: curve(0, n), color: c.accent }, { data: curve(1, n), color: c.warn }], xmin: 0, xmax: 72, ymin: 0, ymax: K, xlabel: 'hours: green ordinary, orange resistant', ylabel: 'number', c }); if (p.med) { ctx.fillStyle = c.muted; ctx.fillRect(mx(24), 8, 1, h - 36); } },
    update(dt, t) {
      const [S, R] = now(), nr = Math.round(R), ns = Math.round(S); if (rank !== nr * 1000 + ns) { rank = nr * 1000 + ns; const rest = slots.filter((o) => o.r >= nr).sort((a, b) => a.a - b.a); for (const o of slots) o.want = o.r < nr ? 1 : -1; rest.forEach((o, i) => { if (i < ns) o.want = 0; }); }
      slots.forEach((o, i) => { const on = o.want >= 0; if (on && o.k === 0) o.type = o.want; const ok = on && (o.type === o.want || o.want === 1); if (ok && o.type !== o.want) o.type = o.want; o.k = clamp(o.k + (ok ? dt * 2.2 : -dt * 0.9), 0, 1); const e = o.k * (2 - o.k); if (e <= 0) rod.hide(i); else rod.turn(i, o.x + 0.03 * Math.sin(t * 0.9 + o.ph), o.y + 0.03 * Math.sin(t * 1.1 + o.ph * 2), o.z, 0.3 + 0.7 * e, o.q); rod.tint(i, !ok && o.type === 0 ? col[2] : col[o.type]); }); rod.done();
      const on = p.med && p.hour >= 24; dose.forEach((d, i) => { d[1] += dt * 0.12 * Math.sin(t + d[3]); if (on) drug.at(i, d[0] + 0.12 * Math.sin(t * 0.7 + d[3]), clamp(d[1], Y0, Y0 + HH), d[2], Math.min(1, (p.hour - 24) * 1.2 + 0.3)); else drug.hide(i); }); drug.done();
      const b = p.swap && p.rare > 0 ? pair() : null; tube.visible = loop.visible = Boolean(b); if (b) { dir.set(b.x - M.x, b.y - M.y, b.z - M.z); const L = dir.length(); dir.normalize(); tube.quaternion.copy(q0.setFromUnitVectors(up, dir)); tube.scale.set(1, L, 1); tube.position.set((M.x + b.x) / 2, (M.y + b.y) / 2, (M.z + b.z) / 2); const u = (t * 0.35) % 1; loop.position.set(lerp(M.x, b.x, u), lerp(M.y, b.y, u), lerp(M.z, b.z, u) + 0.06); }
    } };
}

// ---------- 3. the giant plate ----------

function giant(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 8, DD = 4, Y = 0.3, sheet = s.surface(150, 64, W, DD, 'white', { paint: true, rough: 0.7, cast: false }); root.add(sheet); root.add(s.box(W + 0.3, 0.26, DD + 0.3, 'glass', { at: [0, 0.13, 0], opacity: 0.35, cast: false }), s.box(W + 0.02, 0.2, DD + 0.02, 'black', { at: [0, 0.14, 0] })); for (const [w, d, x, z] of [[W + 0.3, 0.1, 0, DD / 2 + 0.1], [W + 0.3, 0.1, 0, -DD / 2 - 0.1], [0.1, DD + 0.3, W / 2 + 0.1, 0], [0.1, DD + 0.3, -W / 2 - 0.1, 0]]) root.add(s.box(w, 0.42, d, 'glass', { at: [x, 0.22, z], opacity: 0.5 }));
  const cache = {}, tints = ['bone', 'yellow', 'orange', 'pink', 'red', 'violet', 'teal', 'blue', 'green'].map((n) => s.tone(n)), agar = [0, 1, 2, 3, 4].map((l) => new THREE.Color().lerpColors(new THREE.Color('#2e3336'), new THREE.Color('#0c0d10'), l / 4)), rims = Array.from({ length: 8 }, (_, i) => { const m = s.box(0.025, 0.05, DD, 'bone', { at: [-W / 2 + ((i + 1) * W) / 9, Y + 0.01, 0], cast: false }); root.add(m); return m; }); let P = null, shown = -1, cover = [];
  for (let i = 0; i < 9; i++) { const x = -W / 2 + ((i + 0.5) * W) / 9; for (const k of ['stairs', 'jump']) if (k === 'stairs' || [1, 4, 7].includes(i)) s.label(k === 'stairs' && (i === 0 || i === 8) ? 'none' : DOSE[STEPS[k][i]], () => root.visible && p.kind === k && [x, 0.1, DD / 2 + 0.25], { side: 'bottom', plain: true }); }
  const first = (lv) => P?.lines.filter((l) => l.lv === lv && l.t <= p.day).sort((a, b) => a.t - b.t)[0], spot = (i, j) => [((i + 0.5) / P.NX - 0.5) * W, Y + 0.1, ((j + 0.5) / P.NZ - 0.5) * DD], alive = (lv) => P?.lines.filter((l) => l.lv === lv).sort((a, b) => a.t - b.t);
  s.anchor('border', () => root.visible && [-W / 2 + ((p.kind === 'jump' ? 3 : 1) * W) / 9, Y + 0.05, 0.9]); s.anchor('swab', () => root.visible && [-W / 2 + 0.12, Y + 0.08, 0.4]); s.anchor('fan', () => { const l = root.visible && (first(1) ?? null); return l && spot(l.i + (l.i < P.NX / 2 ? 5 : -5), l.j); }); s.anchor('middle', () => { const l = root.visible && (first(4) ?? first(3)); return l && spot(l.i, l.j); });
  const day = () => (cover.length ? cover[Math.min(cover.length - 1, Math.round(p.day * 10))] : 0);
  return { root, solve() { P = cache[p.kind] ??= plate(p.kind, s.rng); shown = -1; const n = new Array(142).fill(0); for (const t of P.when) for (let i = Math.max(0, Math.ceil(t * 10)); i < 142; i++) n[i]++; cover = n.map((k) => (100 * k) / P.when.length); rims.forEach((m, i) => { m.visible = p.kind === 'stairs' || i === 2 || i === 5; }); },
    read() { const top = Math.max(0, ...P.lines.filter((l) => l.t <= p.day).map((l) => l.lv)); s.read('a', `day ${p.day.toFixed(1)}`); s.read('b', `${Math.round(day())} % of the plate covered`); s.read('c', top === 0 ? 'only where there is no medicine' : `some live with ${DOSE[top].replace('×', ' times')} the deadly dose`); },
    chart(ctx, w, h, c) { const data = cover.slice(0, 141).map((v, i) => [i / 10, v]); plot(ctx, { x: 30, y: 8, w: w - 40, h: h - 28, series: [{ data, color: c.accent, dash: [3, 3] }, { data: data.slice(0, Math.max(2, Math.round(p.day * 10) + 1)), color: c.accent }], xmin: 0, xmax: 14, ymin: 0, ymax: 100, xlabel: 'days', ylabel: '% covered', c }); },
    update() { if (Math.abs(shown - p.day) < 0.04) return; shown = p.day; const NX = P.NX, NZ = P.NZ, cell = (x, z) => clamp(Math.floor((z / DD + 0.5) * NZ), 0, NZ - 1) * NX + clamp(Math.floor((x / W + 0.5) * NX), 0, NX - 1), grown = (k) => clamp((p.day - P.when[k]) * 2.5, 0, 1); const mix = new THREE.Color();
      sheet.set((x, z) => { const g = grown(cell(x, z)); return Y + 0.075 * g; }, (x, z) => { const k = cell(x, z), g = grown(k), l = P.line[k], L = P.lines[l]; return mix.lerpColors(agar[P.level(k % NX)], tints[l < 0 ? 0 : L.lv === 0 ? 0 : 1 + (l % 8)], g * 0.92); }); } };
}
