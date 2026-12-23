// How solids give way. Pull test: measured curves of steel, copper, glass and rubber drive a bar and an
// enlarged piece of its atoms (sliding layers, a cracking network, straightening chains). Paper clip:
// bends until breaking after Coffin and Manson. Concrete beam: bending theory with and without steel bars.
import { fmt, clamp, plot, label } from '../kit.js';
import { hand, table, ATOM } from '../sim/props.js';

// E, stresses in MPa; stretches as shares of the starting length (typical values for soft steel, soft copper, window glass, rubber)
const MATERIALS = {
  steel: { E: 200000, yieldS: 250, plateau: 0.015, uts: 450, eUts: 0.15, eBreak: 0.2, sBreak: 400, colour: 'steel' },
  copper: { E: 120000, yieldS: 70, plateau: 0, uts: 220, eUts: 0.34, eBreak: 0.4, sBreak: 200, colour: 'copper' },
  glass: { E: 70000, sBreak: 50, eBreak: 50 / 70000, colour: 'ice' },
  fresh: { E: 70000, sBreak: 3500, eBreak: 0.05, colour: 'ice' },
  rubber: { E: 1.5, sBreak: 20, eBreak: 6, colour: 'brown' },
};
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
function stress(m, e) {
  if (e <= 0) return 0; if (m.E < 10) { const l = 1 + e; return (m.E / 3) * (l - 1 / (l * l)) + (20 - 0.5 * (7 - 1 / 49)) * (e / m.eBreak) ** 8; }
  if (!m.yieldS || e <= m.yieldS / m.E) return m.E * e; const p0 = Math.max(m.yieldS / m.E, m.plateau); if (e <= p0) return m.yieldS;
  if (e <= m.eUts) return m.yieldS + (m.uts - m.yieldS) * (1 - (1 - (e - p0) / (m.eUts - p0)) ** 2.2); const s = Math.min(1, (e - m.eUts) / (m.eBreak - m.eUts)); return m.uts - (m.uts - m.sBreak) * s * s;
}
/** Bends (there and back) a 1 mm steel wire survives when bent by this angle over 3 mm: Coffin–Manson. */
const life = (deg) => { const amp = ((0.5 * (deg * Math.PI)) / 180 / 3) / 2; return Math.max(1, 0.5 * (1 / amp) ** (1 / 0.6)); };
// The beam: 2.4 m between supports, 20 cm wide, 30 cm high. Loads in tonnes (10 kN).
const PLAIN = 1.5, strong = (years) => 9 * (1 - 0.006 * Math.max(0, years - 15)), sag = (t, bars) => { const F = t * 1e4, L3 = 2.4 ** 3; const stiff = (F * L3) / (48 * 13.5e6); if (!bars || t < PLAIN) return stiff * 1000; const soft = (F * L3) / (48 * 3.95e6), k = clamp((t - PLAIN) / 1.5, 0, 1); return (stiff + (soft - stiff) * k) * 1000; };

export default {
  id: 'materials',
  label: 'A steel bar in a pulling machine, and below it a small piece of the metal with its layers of atoms',
  shadow: 7,
  views: {
    home: { from: [0.5, 3.5, 12.6], at: [0, 2, 0] },
    atoms: { from: [0.4, 2.4, 8], at: [0, 1.35, 0] },
    tip: { from: [0.3, 3, 4.6], at: [0, 1.95, 0] },
    clip: { from: [0.4, 3.2, 12], at: [0, 1.85, 0] },
    wire: { from: [-2.7, 2.6, 7.4], at: [-2.8, 1.9, 0], tall: true },
    grains: { from: [2.8, 2.4, 7], at: [2.5, 1.85, 0] },
    beam: { from: [0.8, 3.4, 12.4], at: [0, 1.65, 0] },
    middle: { from: [0.7, 1.7, 6.2], at: [0, 1.3, 0] },
    bars: { from: [-1.6, 1.5, 5.2], at: [-1.3, 1.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'pull', options: [{ value: 'pull', label: 'Pull test', view: 'home' }, { value: 'clip', label: 'Paper clip', view: 'clip' }, { value: 'beam', label: 'Concrete beam', view: 'beam' }] },
    kind: { label: 'Material', value: 'steel', options: [{ value: 'steel', label: 'Steel' }, { value: 'copper', label: 'Copper' }, { value: 'glass', label: 'Glass' }, { value: 'rubber', label: 'Rubber' }], when: (p) => p.mode === 'pull' },
    pull: { label: 'Pull', min: 0, max: 100, step: 1, value: 40, unit: '%', hint: '100 % is as far as this material goes', when: (p) => p.mode === 'pull' },
    flaw: { label: 'Tiny scratch in the glass', value: true, when: (p) => p.mode === 'pull' && p.kind === 'glass' },
    angle: { label: 'Bend by', min: 30, max: 180, step: 5, value: 90, unit: '°', when: (p) => p.mode === 'clip' },
    used: { label: 'Bends used up', min: 0, max: 100, step: 1, value: 0, unit: '%', hint: '100 % is the bend that snaps it', when: (p) => p.mode === 'clip' },
    bend: { label: 'Keep bending', value: true, when: (p) => p.mode === 'clip' },
    load: { label: 'Weight on the beam', min: 0, max: 10, step: 0.1, value: 1, digits: 1, unit: 't', when: (p) => p.mode === 'beam' },
    bars: { label: 'Steel bars inside', value: false, when: (p) => p.mode === 'beam' },
    years: { label: 'Years of rain and road salt', min: 0, max: 60, step: 1, value: 0, when: (p) => p.mode === 'beam' && p.bars },
  },
  actions: { end: { label: 'Pull to the end', primary: true }, again: 'Take a new piece' },
  readouts: { a: 'State', b: { pull: 'Length', clip: 'Bends', beam: 'Sag' }, c: { pull: 'Pull', clip: 'Heat', beam: 'Weight on it' }, d: { pull: 'Breaks at', clip: 'It lasts', beam: 'Limit' } },
  notes: {
    bar: { title: 'The bar', text: 'It is 100 mm long before the pull and drawn to scale, so the tiny stretch of glass stays invisible.' },
    piece: { title: 'Deep inside', text: 'A few hundred atoms from the middle of the bar.' },
    hinge: { title: 'The bend', text: 'The outer side is stretched, the inner side is squeezed. Next time it is the other way round.' },
    grain: { title: 'Crystal grains', text: 'Metal is a patchwork of small crystals. Dark lines show where layers have slipped.' },
    under: { title: 'The lower side', text: 'It gets longer when the beam sags, so here the concrete is pulled apart.' },
  },
  anchors: ['slip', 'locked', 'scratch', 'crack', 'gap', 'chain', 'surface', 'inside', 'broken', 'upper', 'split', 'steel', 'rust', 'weight'],
  chart: { height: 140, label: 'Stress against stretch, number of bends against angle, or sag of the beam against weight' },

  build(s) {
    const { p } = s; s.ground(-0.05);
    const scenes = { pull: pull(s), clip: clip(s), beam: beam(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, kind: () => scenes.pull.start(), flaw: () => scenes.pull.start(), angle: () => scenes.clip.start(), used: (v) => scenes.clip.wear(v), bars: () => scenes.beam.start() },
      act: { end() { if (p.mode === 'pull') { scenes.pull.start(true); s.set('pull', 100); } else if (p.mode === 'clip') { scenes.clip.start(); s.set('bend', true); s.set('used', 85); } else s.set('load', 10); }, again() { scenes[p.mode].start(true); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, { x: 46, y: 12, w: w - 66, h: h - 40, c, grid: 2 }, c); },
    };
  },
};
const dot = (ctx, { mx, my }, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx(x), my(y), 5, 0, 7); ctx.fill(); };

/** Delaunay triangles of a few dozen points, straight from the definition. */
function triangles(pts, reach) {
  const T = []; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) > reach) continue; for (let k = j + 1; k < pts.length; k++) {
    const [a, b, c] = [pts[i], pts[j], pts[k]]; if (Math.hypot(a[0] - c[0], a[1] - c[1]) > reach || Math.hypot(b[0] - c[0], b[1] - c[1]) > reach) continue; const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-6) continue; const A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, D = c[0] ** 2 + c[1] ** 2, x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + D * (a[1] - b[1])) / d, y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + D * (b[0] - a[0])) / d, r = Math.hypot(a[0] - x, a[1] - y);
    if (pts.every((q, n) => n === i || n === j || n === k || Math.hypot(q[0] - x, q[1] - y) > r - 1e-9)) T.push({ x, y, of: [i, j, k] });
  } } return T;
}

// ---------- the pull test ----------

function pull(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(14), Y = 3.8, quat = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0);
  // Machine: a fixed grip on the left, a moving one on a rail.
  // Each grip: a head that rides on the bed, two toothed jaws around the bar, a clamping screw on top.
  const grip = (dir) => { const jaw = (e) => s.group(s.extrude([[-0.2, 0], [0.24, 0], [0.24, 0.12], [0.1, 0.24], [-0.2, 0.24]], 0.5, 'steel', { bevel: 0.012 }), ...(s.low ? [] : [0, 1, 2, 3].map((i) => s.box(0.02, 0.03, 0.5, 'black', { r: 0, at: [-0.12 + i * 0.09, 0.005, 0], cast: false })))), up = jaw(), low = jaw(); up.position.y = 0.2; low.position.y = -0.2; low.scale.y = -1; up.scale.x = low.scale.x = -dir;
    const g = s.group(s.extrude([[-0.3, -0.42], [0.3, -0.42], [0.3, 0.44], [0.2, 0.54], [-0.2, 0.54], [-0.3, 0.44]], 0.62, 'teal', { bevel: 0.025, rough: 0.4, at: [dir * 0.16, 0, -0.06] }), up, low, s.box(0.9, 0.16, 0.86, 'iron', { at: [dir * 0.2, -0.48, -0.16], r: 0.03 }), s.cyl(0.13, 0.12, 'steel', { seg: 6, r: 0, at: [dir * 0.16, 0.62, -0.06] }), s.cyl(0.11, dir > 0 ? 1.3 : 0.6, 'steel', { rot: [0, 0, Math.PI / 2], at: [dir * (dir > 0 ? 1 : 0.7), 0, -0.06] }), ...(s.low ? [] : [-0.3, 0.32].flatMap((y) => [-0.12, 0.44].map((x) => s.cyl(0.035, 0.04, 'steel', { rot: [Math.PI / 2, 0, 0], at: [dir * x, y, 0.27], seg: 6, r: 0 }))))); root.add(g); return g; }, left = grip(-1), right = grip(1); let X0 = -2.4, L0 = 3.6;
  // The bed: two rails on a beam, held up by two legs behind the enlarged atoms.
  root.add(s.box(10.4, 0.12, 0.2, 'steel', { at: [0.1, Y - 0.62, 0.16] }), s.box(10.4, 0.12, 0.2, 'steel', { at: [0.1, Y - 0.62, -0.5] }), s.extrude([[-0.42, 0], [0.42, 0], [0.42, -0.07], [0.12, -0.12], [0.12, -0.3], [0.36, -0.35], [0.36, -0.42], [-0.36, -0.42], [-0.36, -0.35], [-0.12, -0.3], [-0.12, -0.12], [-0.42, -0.07]], 10.4, 'iron', { rot: [0, Math.PI / 2, 0], at: [0.1, Y - 0.68, -0.17] }), ...[-4.4, 4.6].flatMap((x) => [s.box(0.34, Y - 1.1, 0.34, 'iron', { at: [x, (Y - 1.1) / 2, -0.4], r: 0.03 }), s.box(0.9, 0.12, 1.3, 'iron', { at: [x, 0.02, -0.4] })]), s.box(12, 0.12, 4.6, 'concrete', { at: [0, -0.1, -0.2], r: 0.02 })); const arrow = s.arrow('hot', { r: 0.06 }); root.add(arrow);
  const parts = Array.from({ length: 24 }, () => { const m = s.cyl(0.5, 1, 'steel', { metal: 0.2, seg: 24, cast: true }); m.material = m.material.clone(); m.rotation.z = Math.PI / 2; root.add(m); return m; });
  const lineA = s.rope(2, 'faint', { r: 0.01 }), lineB = s.rope(2, 'faint', { r: 0.01 }); root.add(lineA.bodies.mesh, lineA.joints.mesh, lineB.bodies.mesh, lineB.joints.mesh);
  // 1. Metal: 13 × 7 × 3 atoms in close-packed rows; the slip planes lean by 60°.
  const a = 0.42, NX = 13, NY = 7, NZ = 3, metal = s.group(), balls = s.many('ball', NX * NY * NZ, ATOM.Fe[0], { r: 0.2, seg: 3, rough: 0.4, metal: 0.2 }), carbon = s.many('ball', 9, 'black', { r: 0.075, seg: 1 }); metal.add(balls.mesh, carbon.mesh); root.add(metal);
  const M = []; for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let m = 0; m < NX; m++) { const i = m - Math.floor(j / 2); M.push({ i, j, x: (i + j / 2 - 6) * a, y: (j - 3) * a * 0.866, z: (k - 1) * a * 0.82 + (j % 2) * 0.05 }); }
  const C = [[2, 3], [5, 1], [8, 4], [4, 5], [7, 2], [1, 2], [10, 1], [6, 4], [3, 0]], planes = [5, 2, 7, 4, 1, 6, 3, 8]; const long = (n) => Math.hypot(12 + n / 2, 0.866 * n) / 12 - 1, slips = (e) => { let lo = 0, hi = 8; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (long(m) < e) lo = m; else hi = m; } return lo; };
  // 2. Glass: silicon atoms joined through oxygen, each with three partners in the sheet, but no order.
  const glass = s.group(); root.add(glass); const sheets = [0, 1].map((n) => {
    const P = []; for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) P.push([(i - 6.5) * 0.52 + (j % 2) * 0.26 - 0.13 + rand.gauss() * 0.075, (j - 4) * 0.45 + rand.gauss() * 0.075]);
    const T = triangles(P, 1.15).filter((q) => Math.abs(q.x) < 2.75 && Math.abs(q.y) < 1.28), E = []; T.forEach((q, i) => T.forEach((r, j) => { if (j > i && q.of.filter((v) => r.of.includes(v)).length === 2) E.push([i, j]); }));
    const si = s.many('ball', T.length, ATOM.Si[0], { r: 0.095, seg: 2 }), ox = s.many('ball', E.length, ATOM.O[0], { r: 0.075, seg: 2 }), st = s.many(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), E.length * 2, 'grey', {}); glass.add(si.mesh, ox.mesh, st.mesh); return { T, E, si, ox, st, z: n ? -0.45 : 0.1, bow: E.map(() => rand.gauss() * 0.06) };
  });
  const way = (y) => Math.sin(y * 4.2) * 0.1 + Math.sin(y * 9.7) * 0.05; // the path a crack takes
  // 3. Rubber: chains tied together at a few points.
  const rubber = s.group(); root.add(rubber); const chains = Array.from({ length: 7 }, (_, k) => { const r = s.rope(46, ['brown', 'orange', 'wood', 'darkwood', 'sand', 'rock', 'brick'][k], { r: 0.055 }); rubber.add(r.bodies.mesh, r.joints.mesh); const q = [0, 0, 0], v = [0, 0, 0], pts = []; for (let i = 0; i < 46; i++) { for (let c = 0; c < 3; c++) { v[c] = v[c] * 0.62 + rand.gauss() * 0.13 - q[c] * [0.02, 0.05, 0.09][c]; q[c] += v[c]; } pts.push([...q]); } const mid = pts.reduce((m, v) => m + v[0], 0) / 46; pts.forEach((v) => { v[0] -= mid; v[1] += (k - 3) * 0.3; }); return { r, pts }; }), knots = s.many('ball', 24, 'accent', { r: 0.1, seg: 2 }); rubber.add(knots.mesh); const K = Array.from({ length: 24 }, () => [rand.int(0, 6), rand.int(3, 42)]);
  let e = 0, top = 0, broken = 0, clock = 0; const mat = () => MATERIALS[p.kind === 'glass' && !p.flaw ? 'fresh' : p.kind], perm = () => { const m = mat(); return m.yieldS ? Math.max(0, top - stress(m, top) / m.E) : 0; }, now = () => { const m = mat(); if (broken) return 0; return m.yieldS && e < top ? Math.max(0, m.E * (e - perm())) : stress(m, e); };
  const G = [0, 1.35, 0]; let tipY = 1; s.anchor('bar', () => root.visible && [X0 + L0 * 0.3, Y + 0.15, 0.25]); s.anchor('piece', () => root.visible && [1.75, 2.25, 0.4]);
  s.anchor('slip', () => root.visible && (p.kind === 'steel' || p.kind === 'copper') && [slipAt[0], G[1] + slipAt[1], 0.5]); s.anchor('locked', () => root.visible && p.kind === 'glass' && [-1.5, 1.45, 0.2]); s.anchor('scratch', () => root.visible && p.kind === 'glass' && [0.05, 2.5, 0.2]); s.anchor('crack', () => root.visible && p.kind === 'glass' && [way(tipY), G[1] + Math.max(-1.1, tipY), 0.2]); s.anchor('chain', () => root.visible && p.kind === 'rubber' && [0.6, 1.4, 0.4]); let slipAt = [0, 0];
  return {
    root, start(full) { e = 0; top = 0; broken = 0; const m = mat(); L0 = p.kind === 'rubber' ? 1.05 : 3.6; X0 = p.kind === 'rubber' ? -3.7 : -2.1; left.position.set(X0 - 0.2, Y, 0); lineA.set([[X0 + L0 / 2 - 0.1, Y - 0.2, 0.2], [-2.7, 2.7, 0.5]]); lineB.set([[X0 + L0 / 2 + 0.1, Y - 0.2, 0.2], [2.7, 2.7, 0.5]]); parts.forEach((q) => { q.material.color.copy(s.tone(m.colour)); q.material.opacity = m.colour === 'ice' ? 0.6 : 1; q.material.transparent = m.colour === 'ice'; }); for (let i = 0; i < NX * NY * NZ; i++) balls.tint(i, p.kind === 'copper' ? ATOM.Cu[0] : '#a7adb3'); if (!full) e = goal() * 0.98; top = e; metal.visible = !!m.yieldS; glass.visible = p.kind === 'glass'; rubber.visible = p.kind === 'rubber'; },
    update(dt, t) {
      const m = mat(), to = goal(); if (!broken) e += clamp(to - e, -dt * m.eBreak * 0.4, dt * m.eBreak * 0.22); else if (p.pull === 0) this.start(true); top = Math.max(top, e); if (!broken && e >= m.eBreak * 0.995) { broken = 0.001; s.announce('The bar has broken'); } if (broken) broken = Math.min(1, broken + dt * (p.kind === 'glass' ? 0.45 : 0.9));
      const S = now(), eff = Math.max(e, perm()), len = L0 * (1 + (broken && p.kind === 'rubber' ? 6 - 5.9 * smooth(broken * 2) : eff)), jaw = X0 + L0 * (1 + eff) + (broken ? 0.35 * smooth(broken) : 0); right.position.set(jaw + 0.2, Y, 0); arrow.set([jaw + 0.62, Y + 0.02, 0.42], [jaw + 0.95 + 0.7 * Math.min(1, S / m.sBreak), Y + 0.02, 0.42]); arrow.visible = S > 0.01 * m.sBreak;
      const thin = m.yieldS ? clamp((top - m.eUts) / (m.eBreak - m.eUts), 0, 1) : 0, R = 0.23; parts.forEach((q, i) => {
        const u = (i + 0.5) / 24, w = len / 24, half = u < 0.5 ? 0 : 1; let r = R / Math.sqrt(1 + (m.yieldS || p.kind === 'rubber' ? eff : 0)); if (thin) r *= 1 - thin * 0.55 * Math.exp(-(((u - 0.5) / 0.09) ** 2)); if (p.kind === 'rubber' && broken) r = R; q.scale.set(r * 2, w * 1.002, r * 2); let x = X0 + u * len, y = Y; q.rotation.set(0, 0, Math.PI / 2);
        if (broken && p.kind === 'glass') { const k = smooth(broken * 1.5), c = Math.floor(i / 4) - 2.5, end = i < 7 || i > 16; if (!end) { y -= k * (0.16 + Math.abs((i * 7) % 5) * 0.05); q.rotation.z += k * c * 0.35; } if (half) x += 0.35 * smooth(broken); } else if (broken && half) x = jaw - (1 - u) * len; q.position.set(x, y, 0);
      });
      // Metal: whole steps are finished slips, the fraction is a slip on its way through the crystal.
      if (metal.visible) {
        const n = slips(Math.min(top, m.eBreak)), done = Math.floor(n), f = n - done, spring = 1 + (S / m.E) * 25, W = 0.35, xs = (at, u) => { let k = 0; for (let q = 0; q < done; q++) if (at.i > planes[q]) k++; if (at.i > planes[done] && f > 0.02) { const v = W + 0.7 * (at.i - planes[done] - 1); k += smooth((f * (1 + v) - at.j / NY) / v); } return [at.x * spring + k * a * 0.5 + (broken && at.i > planes[0] ? smooth(broken) * 0.9 : 0), at.y + k * a * 0.866 + (broken && at.i > planes[0] ? smooth(broken) * 0.25 : 0), k]; };
        metal.position.set(...G); metal.rotation.z = -Math.atan2(0.866 * n, 12 + n / 2); const mx = (n * a) / 4, my = (n * a * 0.866) / 2; let hit = null;
        M.forEach((q, i) => { const [x, y, k] = xs(q); balls.at(i, x - mx, y - my + Math.sin(t * 11 + i) * 0.006, q.z); const part = f > 0.02 && !broken && q.i === planes[done] + 1 && Math.abs(k % 1 - 0.5) < 0.45; balls.tint(i, part ? 'hot' : p.kind === 'copper' ? ATOM.Cu[0] : '#a7adb3'); if (part && q.z > 0) hit = [x - mx, y - my]; }); balls.done();
        C.forEach(([i, j], k) => { const at = { i, j, x: (i + j / 2 - 6 + 0.5) * a, y: (j - 3 + 0.33) * a * 0.866 }, [x, y] = xs(at); if (p.kind === 'steel') carbon.at(k, x - mx, y - my, a * 0.82 + 0.16); else carbon.hide(k); }); carbon.done();
        const g = hit || [((planes[Math.max(0, done - 1)] + 3.5 / 2 - 6 + 0.5) * a + (done * a) / 2) * 0.5 - mx * 0.5, 0], c = Math.cos(metal.rotation.z), d = Math.sin(metal.rotation.z); slipAt = [g[0] * c - g[1] * d, g[0] * d + g[1] * c];
      }
      if (glass.visible) {
        const rel = S / 50, start = p.flaw ? 0.72 : 1.3; tipY = broken ? start - smooth(broken) * 2.7 : start; glass.position.set(...G); const open = broken ? 0.5 * smooth(broken) : p.flaw ? 0.05 * Math.min(1, rel) : 0;
        for (const { T, E, si, ox, st, z, bow } of sheets) {
          const side = (x, y) => (x > way(y) ? 1 : -1), move = (x, y) => { const above = clamp((y - tipY) / 2.4, 0, 1); return side(x, y) * open * (broken ? above ** 0.7 + 0.25 * smooth(broken * 2 - 1) : above * 1.4); }, Q = T.map((q, i) => [q.x + move(q.x, q.y), q.y + Math.sin(t * 9 + i) * 0.006, z]); const load = T.map(() => 0), sand = new THREE.Color(ATOM.Si[0]), notch = (x, y) => p.flaw && y > start - 0.05 && Math.abs(x - way(y)) < 0.05 + (y - start) * 0.42, off = T.map((q) => notch(q.x, q.y)); Q.forEach((q, i) => (off[i] ? si.hide(i) : si.at(i, ...q))); si.done();
          E.forEach(([i, j], k) => {
            if (off[i] || off[j]) { ox.hide(k);  st.hide(k * 2); st.hide(k * 2 + 1); return; } const A = Q[i], B = Q[j], x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2, ym = (T[i].y + T[j].y) / 2, cut = side(T[i].x, T[i].y) !== side(T[j].x, T[j].y) && ym > tipY && (p.flaw || broken), r = Math.hypot(T[i].x / 2 + T[j].x / 2 - way(ym), ym - tipY), tense = p.flaw || broken ? clamp((Math.min(1, rel) * 0.42) / Math.sqrt(r + 0.03) - 0.3, 0, 1) * (ym < tipY + 0.25 ? 1 : 0.2) * (broken > 0.9 ? 0 : 1) : clamp(S / 3500, 0, 1) * 0.6;
            const O = cut ? [A[0] + (T[j].x - T[i].x) / 2, A[1] + (T[j].y - T[i].y) / 2, z] : [x, y + bow[k], z]; ox.at(k, ...O); [A, B].forEach((e2, h) => { if (cut && h) { st.hide(k * 2 + 1); return; } const dx = O[0] - e2[0], dy = O[1] - e2[1], l = Math.hypot(dx, dy); st.turn(k * 2 + h, e2[0] + dx / 2, e2[1] + dy / 2, z, [1 + tense * 1.6, l, 1 + tense * 1.6], quat.setFromAxisAngle(Z, Math.atan2(dy, dx) - Math.PI / 2)); st.tint(k * 2 + h, s.tone('grey').clone().lerp(s.tone('violet'), tense)); }); load[i] = Math.max(load[i], tense); load[j] = Math.max(load[j], tense);
          }); ox.done(); st.done(); T.forEach((q, i) => si.tint(i, sand.clone().lerp(s.tone('violet'), load[i]))); si.done();
        }
      }
      if (rubber.visible) { const l = 1 + (broken ? 0.4 * (1 - broken) : e), sx = 0.75 + 1.75 * (1 - Math.exp(-(l - 1) / 3)), sy = 1 / Math.sqrt(1 + (l - 1) * 0.55); rubber.position.set(...G); const at = chains.map(({ pts }, k) => pts.map((q, i) => [q[0] * sx * 1.25, q[1] * sy + Math.sin(t * 3 + i * 0.9 + k) * 0.05 * sy, q[2] * sy + Math.cos(t * 2.6 + i * 1.1 + k) * 0.05 * sy])); K.forEach(([k, i], n) => { const o = (k + 1) % 7, near = at[o].reduce((b, q, j) => (Math.hypot(q[0] - at[k][i][0], q[1] - at[k][i][1]) < Math.hypot(at[o][b][0] - at[k][i][0], at[o][b][1] - at[k][i][1]) ? j : b), 0); const d = Math.hypot(...at[o][near].map((v, c) => v - at[k][i][c])); if (d > 0.45) { knots.hide(n); return; } knots.at(n, ...at[k][i].map((v, c) => (v + at[o][near][c]) / 2)); }); knots.done(); chains.forEach(({ r }, k) => r.set(at[k])); }
      if ((clock += dt) < 0.1) return; clock = 0; const dg = p.kind === 'glass' && p.flaw ? 2 : p.kind === 'rubber' ? 0 : 1, left100 = 100 * (1 + (broken ? (m.yieldS ? perm() : 0) : eff));
      s.read('a', broken ? 'Broken' : S < 0.001 * m.sBreak ? (perm() > 0.002 ? 'Let go, but it stays longer' : 'No pull') : m.yieldS ? (top > m.yieldS / m.E ? 'Layers of atoms have slipped' : 'Springy: it would go back') : 'Springy: it would go back'); s.read('b', broken ? 'Two pieces or more' : `100 mm is now ${fmt(left100, dg)} mm`); s.read('c', `${fmt(S, S < 10 ? 1 : 0)} MPa (newtons on each mm²)`); s.read('d', `${fmt(m.eBreak * 100, dg)} % stretch and ${fmt(m.sBreak)} MPa`);
    },
    chart(ctx, box, c) { const m = mat(), X = m.eBreak * 1.15, Y1 = Math.max(m.uts || 0, m.sBreak) * 1.25, data = Array.from({ length: 121 }, (_, i) => [(m.eBreak * i) / 120, stress(m, (m.eBreak * i) / 120)]); if (m.yieldS) data.splice(1, 0, [m.yieldS / m.E, m.yieldS]); const series = [{ data: data.map(([x, y]) => [x * 100, y]), color: c.accent }]; if (m.yieldS && e < top) series.push({ data: [[perm() * 100, 0], [top * 100, stress(m, top)]], color: c.muted, dash: [5, 4] }); const f = plot(ctx, { ...box, xmin: 0, xmax: X * 100, ymin: 0, ymax: Y1, xlabel: 'stretch (%)', ylabel: `pull on each mm² (up to ${fmt(m.uts || m.sBreak)} N)`, series }); if (!broken) dot(ctx, f, Math.max(e, perm()) * 100, now(), c.hot || c.accent); },
  };
  function goal() { const m = mat(), k = p.pull / 100; return m.eBreak * (m.yieldS ? k ** 1.6 : k); }
}

// ---------- the paper clip ----------

function clip(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(33), X = -2.9, Y0 = 1.25, ARC = 0.55, r = 0.15, C = [2.45, 1.85, 0], W = 2.6, H = 3.2, quat = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
  // A bench vise holds the wire: fixed and sliding jaw, toothed steel plates, a screw with its bar. A real paper clip lies in front.
  root.add(table(s, { w: 12.4, d: 4.8, h: 0.2, y: -0.03, legs: 0 })); const cast = { bevel: 0.035, rough: 0.42 };
  root.add(s.group(s.lathe([[0.001, -0.03], [0.86, -0.03], [0.88, 0], [0.86, 0.07], [0.62, 0.12], [0.6, 0.2]], 'deep', { side: undefined, rough: 0.42 }), s.extrude([[-1.02, 0.16], [-1.02, 0.42], [-0.76, 0.62], [-0.68, 1.02], [-0.27, 1.02], [-0.27, 0.46], [0.62, 0.46], [0.62, 0.16]], 0.92, 'deep', cast), s.extrude([[0.27, 1.02], [0.66, 1.02], [0.74, 0.66], [1.16, 0.52], [1.16, 0.2], [0.27, 0.2]], 0.74, 'deep', cast), ...[-1, 1].map((e) => s.box(0.09, 0.3, 0.98, 'steel', { at: [e * 0.2, 0.93, 0], r: 0.012 })), s.cyl(0.13, 0.34, 'steel', { rot: [0, 0, Math.PI / 2], at: [1.34, 0.36, 0] }), s.cyl(0.19, 0.2, 'steel', { rot: [0, 0, Math.PI / 2], at: [1.56, 0.36, 0] }), s.cyl(0.045, 1.15, 'steel', { rot: [0.5, 0, 0], at: [1.56, 0.4, 0.08] }), ...[-1, 1].map((e) => s.ball(0.085, 'steel', { at: [1.56, 0.4 + e * 0.5, 0.08 + e * 0.275] }))).translateX(X));
  root.add(s.tube([[0.52, 0, 0.13], [-0.5, 0, 0.13], [-0.66, 0, 0], [-0.5, 0, -0.14], [0.5, 0, -0.14], [0.62, 0, -0.03], [0.5, 0, 0.075], [-0.32, 0, 0.075], [-0.42, 0, 0], [-0.32, 0, -0.07], [0.3, 0, -0.07]].map(([x, y, z]) => [x * 0.9, y, z * 1.25]), 0.021, 'steel', { tension: 0.25, seg: 160, at: [-0.7, 0.0, 1.45], rot: [0, 0.35, 0] }));
  const low = s.rope(16, 'steel', { r }), up = s.rope(24, 'steel', { r }), glow = s.ball(0.19, 'hot', { opacity: 0.35, cast: false, plain: true }), fingers = hand(s, { size: 1.15 }); glow.material = glow.material.clone(); root.add(low.bodies.mesh, low.joints.mesh, up.bodies.mesh, up.joints.mesh, glow, fingers); fingers.curl?.(0.75);
  // Right: the wire at the bend, cut open. Its grains are the cells around scattered points.
  const seeds = []; for (let i = -1; i < 7; i++) for (let j = -1; j < 8; j++) seeds.push([(i - 2.5) * 0.52 + (j % 2) * 0.24 + rand.gauss() * 0.09, (j - 3) * 0.54 + rand.gauss() * 0.09]);
  const T = triangles(seeds, 1.6), clipTo = (poly, ax, lim, sg) => { const out = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], ia = sg * a[ax] <= lim, ib = sg * b[ax] <= lim; if (ia) out.push(a); if (ia !== ib) { const k = (sg * lim - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); return out; };
  const upper = s.group(), lower = s.group(); upper.position.set(...C); lower.position.set(...C); root.add(upper, lower); const lines = [], bandsU = s.many(new THREE.BoxGeometry(1, 0.022, 0.02), 260, 'black', { cast: false }), bandsL = s.many(new THREE.BoxGeometry(1, 0.022, 0.02), 260, 'black', { cast: false }); upper.add(bandsU.mesh); lower.add(bandsL.mesh); const greys = ['#a9b0b6', '#979fa6', '#b7bdc1', '#8b949b', '#a0a49f'];
  seeds.forEach((q, i) => {
    let poly = T.filter((v) => v.of.includes(i)).map((v) => [v.x, v.y]).sort((a, b) => Math.atan2(a[1] - q[1], a[0] - q[0]) - Math.atan2(b[1] - q[1], b[0] - q[0])); if (poly.length < 3) return; for (const [ax, lim] of [[0, W / 2], [1, H / 2]]) for (const sg of [1, -1]) poly = clipTo(poly, ax, lim, sg); if (poly.length < 3) return; const mid = poly.reduce((m, v) => [m[0] + v[0] / poly.length, m[1] + v[1] / poly.length], [0, 0]), high = q[1] > 0, g = high ? upper : lower, small = poly.map((v) => [mid[0] + (v[0] - mid[0]) * 0.975, mid[1] + (v[1] - mid[1]) * 0.975]);
    const cell = s.extrude(small, 0.3, greys[(i * 7) % 5], { bevel: 0.01 }); cell.position.z = -0.1; g.add(cell); const phi = rand.range(0.45, 1.1) * (rand() < 0.5 ? 1 : -1), nx = -Math.sin(phi), ny = Math.cos(phi);
    for (let d = -0.3; d < 0.31; d += 0.075) { const cut = []; small.forEach((a, k) => { const b = small[(k + 1) % small.length], da = (a[0] - mid[0]) * nx + (a[1] - mid[1]) * ny - d, db = (b[0] - mid[0]) * nx + (b[1] - mid[1]) * ny - d; if (da * db < 0) { const w = da / (da - db); cut.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]); } }); if (cut.length === 2) lines.push({ high, x: (cut[0][0] + cut[1][0]) / 2, y: (cut[0][1] + cut[1][1]) / 2, l: Math.hypot(cut[0][0] - cut[1][0], cut[0][1] - cut[1][1]) * 0.94, phi, need: 0.75 * (1 - Math.abs(mid[0]) / (W / 2)) + 0.25 * rand() + Math.abs(mid[1]) * 0.14 }); }
  });
  // The crack follows the border between upper and lower grains.
  const half = [], seen = {}; T.forEach((v, i) => { const h = v.of.filter((k) => seeds[k][1] > 0).length; if ((h === 1 || h === 2) && Math.abs(v.x) < W / 2 + 0.3) half.push([v.x, v.y]); seen[i] = h; }); half.sort((a, b) => a[0] - b[0]); const cracks = [0, 1].map(() => { const k = s.rope(24, 'black', { r: 0.035 }); root.add(k.bodies.mesh, k.joints.mesh); return k; });
  const at = (x) => { for (let i = 1; i < half.length; i++) if (half[i][0] >= x) { const [a, b] = [half[i - 1], half[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return half[half.length - 1][1]; };
  const box = { seg: 6, cast: false }; for (const e of [-1, 1]) { const l = s.rope(2, 'faint', { r: 0.01 }); l.set([[X + 0.12, Y0 + ARC / 2, 0.12], [C[0] - W / 2, C[1] + (e * H) / 2, 0.15]]); root.add(l.bodies.mesh, l.joints.mesh); }
  let phase = 0, n = 0, broken = 0, warm = 0, clock = 0, own = 0; const theta = () => ((p.angle * Math.PI) / 180) * (broken ? 0.5 : (1 - Math.cos(phase * Math.PI * 2)) / 2), damage = () => (broken ? 1 : Math.min(1, n / life(p.angle)));
  s.anchor('hinge', () => root.visible && [X + 0.1, Y0 + ARC / 2, 0.16]); s.anchor('grain', () => root.visible && [C[0] + 0.35, C[1] - 0.9, 0.3]); s.anchor('surface', () => root.visible && [C[0] - W / 2 + 0.14, C[1] + at(-W / 2 + 0.14) + 0.1, 0.3]); s.anchor('inside', () => root.visible && [C[0] - W / 2 + 0.05 + depth() * 0.92, C[1] + at(-W / 2 + depth() * 0.92), 0.3]); s.anchor('broken', () => root.visible && [X + 0.02, Y0 + ARC / 2, 0.16]); const depth = () => (W / 2) * clamp((damage() - 0.3) / 0.7, 0, 1) ** 2;
  return {
    root, start() { own = 0; s.set('used', 0); phase = 0; n = 0; broken = 0; warm = 0; },
    wear(v) { if (Math.abs(v - own) < 0.51) return; own = v; n = phase = (v / 100) * life(p.angle); broken = v >= 99.5 ? 0.001 : 0; },
    update(dt, t) {
      const N = life(p.angle), f = clamp(N / 18, 0.4, 2.4); if (p.bend && !broken) { const was = Math.floor(phase); phase += dt * f; n = phase; if (n >= N) { broken = 0.001; s.announce(`Snapped after ${fmt(n)} bends`); } } if (broken) broken = Math.min(1, broken + dt * 0.8);
      warm += ((p.bend && !broken ? f * 21 * (p.angle / 90) : 0) - warm / 0.9) * dt; const th = theta(), pts = [], S = 12, bend = (u) => { const a0 = th * u, R = th > 0.001 ? ARC / th : 1e6; return [X + (th > 0.001 ? R * (1 - Math.cos(a0)) : 0), Y0 + (th > 0.001 ? R * Math.sin(a0) : ARC * u), 0]; };
      low.set([[X, 0.9, 0], ...Array.from({ length: 7 }, (_, i) => bend((i / 6) * 0.5))]); for (let i = 0; i <= 6; i++) pts.push(bend(0.5 + (i / 6) * 0.5)); const end = bend(1); pts.push([end[0] + Math.sin(th) * 1.75, end[1] + Math.cos(th) * 1.75, 0]); const k = smooth(broken), go = [k * 0.7, k * 0.25, 0]; up.set(pts.map((q) => q.map((v, i) => v + go[i]))); const tip = pts[pts.length - 1];
      fingers.position.set(tip[0] + go[0] + Math.sin(th) * 0.55, tip[1] + go[1] + Math.cos(th) * 0.55, 0.05); fingers.rotation.set(0, 0, -th); glow.position.set(...bend(0.5)); glow.scale.set(1, 1.5, 1); glow.rotation.z = -th / 2; glow.material.opacity = clamp(warm / 28, 0, 0.75);
      const D = damage(), tilt = broken ? 0 : (th - (p.angle * Math.PI) / 360) * 0.05 * D, dep = depth(); upper.position.set(C[0] + k * 0.12, C[1] + k * 0.42, 0); upper.rotation.z = -tilt - k * 0.09; let a = 0, b = 0; lines.forEach((l) => { const on = l.need < D * 1.15; const m = l.high ? bandsU : bandsL, i = l.high ? a++ : b++; if (i >= 260) return; if (on) m.turn(i, l.x, l.y, 0.215, [l.l, 1, 1], quat.setFromAxisAngle(Z, l.phi)); else m.hide(i); }); for (; a < 260; a++) bandsU.hide(a); for (; b < 260; b++) bandsL.hide(b); bandsU.done(); bandsL.done();
      cracks.forEach((q, e) => { const sg = e ? 1 : -1, l = e ? dep * 0.8 : dep, on = l > 0.03 && !broken; q.bodies.mesh.visible = q.joints.mesh.visible = on; if (on) q.set(Array.from({ length: 24 }, (_, i) => { const x = sg * (W / 2 + 0.01 - l * (i / 23)); return [C[0] + x, C[1] + at(x), 0.215]; })); });
      if ((clock += dt) < 0.1) return; clock = 0; if (p.bend) { own = Math.round(D * 100); s.set('used', own); } s.read('a', broken ? 'Snapped' : D > 0.75 ? 'A crack runs inwards' : D > 0.3 ? 'Small cracks at the surface' : 'Layers slip back and forth'); s.read('b', `${fmt(Math.floor(n))}, by ${fmt(p.angle)}° each time`); s.read('c', warm < 0.5 ? 'No warmer than the rest' : `About ${fmt(warm)} °C warmer at the bend`); s.read('d', `About ${fmt(N)} bends at this angle`);
    },
    chart(ctx, box, c) { const f = plot(ctx, { ...box, xmin: 0, xmax: 190, ymin: 0, ymax: 115, xlabel: 'angle of each bend (°)', ylabel: 'bends until it snaps (bar: bends so far)', series: [{ data: Array.from({ length: 76 }, (_, i) => [30 + i * 2, life(30 + i * 2)]), color: c.accent }] }); const N = life(p.angle), x = f.mx(p.angle); ctx.fillStyle = c.muted; ctx.fillRect(x - 3, f.my(Math.min(n, N)), 6, f.my(0) - f.my(Math.min(n, N))); if (!broken) dot(ctx, f, p.angle, N, c.hot || c.accent); },
  };
}

// ---------- the concrete beam ---------- (1 m = 3.2 units, sag drawn 25 times larger)

function beam(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(3), u = 3.2, L = 2.4 * u, B = 1.12, H = 0.96, NX = 28, NY = 6, dx = (L + 0.7) / NX, dy = H / NY; for (const e of [-1, 1]) root.add(s.box(0.8, B - 0.28, 1.5, 'bricks', { texSize: 0.9, at: [(e * L) / 2, (B - 0.28) / 2, -0.15] }), s.box(0.92, 0.14, 1.62, 'concrete', { at: [(e * L) / 2, B - 0.21, -0.15] }), s.cyl(0.07, 1.25, 'steel', { rot: [Math.PI / 2, 0, 0], at: [(e * L) / 2, B - 0.07, -0.15] })); root.add(s.box(12, 0.12, 4.6, 'concrete', { at: [0, -0.08, -0.2], r: 0.02 }));
  const cells = s.many(new s.THREE.BoxGeometry(dx * 1.004, dy * 1.004, 1), NX * NY, 'concrete', { rough: 0.9 }), cracks = s.many(new s.THREE.BoxGeometry(1, 1, 0.02), 30, 'black', { cast: false }), bars = [0, 1].map(() => { const r = s.rope(30, 'white', { r: 0.06 }); for (const m of [r.bodies.mesh, r.joints.mesh]) { m.material = m.material.clone(); root.add(m); } return r; }), ties = s.many('ball', 1, 'steel', { r: 0.01 }); root.add(cells.mesh, cracks.mesh, ties.mesh);
  const discs = Array.from({ length: 10 }, (_, i) => { const m = s.group(s.lathe([[0.001, -0.06], [0.2, -0.06], [0.22, -0.045], [0.45, -0.045], [0.48, -0.085], [0.62, -0.085], [0.645, -0.06], [0.645, 0.06], [0.62, 0.085], [0.48, 0.085], [0.45, 0.045], [0.22, 0.045], [0.2, 0.07], [0.001, 0.07]], 'iron', { side: undefined, seg: 64 })); root.add(m); return m; }), plate = s.box(0.8, 0.12, 1, 'steel', { metal: 0.3 }); root.add(plate); const down = s.arrow('hot', { r: 0.07 }); root.add(down); const loose = Array.from({ length: 28 }, () => [rand(), rand.gauss()]), quat = new s.THREE.Quaternion(), Z = new s.THREE.Vector3(0, 0, 1);
  let w = 0, fall = 0, clock = 0, load = 0; const cap = () => (p.bars ? strong(p.years) : PLAIN), over = () => p.bars && load > cap(), sagNow = (q) => Math.min(15, sag(q, p.bars) * (1 + rustOf() * 0.3) * (p.bars ? 1 + Math.max(0, q - cap()) * 0.9 : 1));
  const shape = (x) => { const q = clamp((x + L / 2) / L, 0, 1), z = q > 0.5 ? 1 - q : q; return z * (3 - 4 * z * z); }; // sag of a beam loaded in the middle, 1 at the centre
  const depthAt = (x) => { const M = Math.max(0, 1 - Math.abs(x) / (L / 2)); return p.bars ? clamp((load * M - PLAIN) / 3, 0, 1) * 0.74 : 0; }, spots = Array.from({ length: 13 }, (_, i) => (i - 6) * 0.5 + 0.02);
  const rustOf = () => clamp((p.years - 15) / 45, 0, 1), under = (x) => B - (w * shape(x)) - fall * Math.max(0, 1 - Math.abs(x) / (L / 2)) * 0.98, front = 0.3;
  s.anchor('under', () => root.visible && [0.4, under(0.4) + 0.05, front + 0.1]); s.anchor('upper', () => root.visible && [-0.9, under(-0.9) + H - 0.1, front]); s.anchor('split', () => root.visible && [0, under(0) + (p.bars ? 0.35 : H * 0.6), front]); s.anchor('gap', () => root.visible && [0.3, under(0.05) + 0.06, front]); s.anchor('steel', () => root.visible && p.bars && [-1.4, under(-1.4) + 0.13, front + 0.12]); s.anchor('rust', () => root.visible && p.bars && [-1.25, under(-1.25) + 0.13, front + 0.12]); s.anchor('weight', () => root.visible && [0.3, under(0) + H + 0.3, 0.55]);
  return {
    root, start(full) { fall = 0; load = 0; w = 0; if (full && p.load > cap()) s.set('load', p.bars ? 5 : 1); },
    update(dt, t) {
      load += clamp(p.load - load, -dt * 9, dt * 3.2); if (!p.bars && load >= PLAIN && !fall) { fall = 0.001; s.announce('The beam has broken'); } if (fall) { fall = p.load < 0.05 ? 0 : Math.min(1, fall + dt * 1.6 * (0.15 + fall * 2)); }
      const mm = fall ? 0 : sagNow(load); w += ((mm / 1000) * u * 25 - w) * Math.min(1, dt * 6); const rust = rustOf(), a = fall ? Math.asin(clamp(fall * 0.98 / (L / 2), 0, 1)) : 0;
      let i = 0; for (let c = 0; c < NX; c++) for (let r = 0; r < NY; r++, i++) {
        const x = (c - NX / 2 + 0.5) * dx, y0 = (r + 0.5) * dy, M = Math.max(0, 1 - Math.abs(x) / (L / 2)); let X = x, Y = under(x) + y0; const slope = Math.sign(x) * fall * 0.98 / (L / 2) + (w * (shape(x + 0.05) - shape(x - 0.05))) / -0.1; const turn = Math.atan(slope), curve = fall ? 0 : (-w * (shape(x + 0.1) - 2 * shape(x) + shape(x - 0.1))) / 0.01; X += fall ? Math.sign(x) * (H - y0) * Math.sin(a) : (H / 2 - y0) * Math.sin(turn); Y = under(x) + y0 * Math.cos(turn);
        const spall = p.bars && r === 0 && loose[c][0] < (p.years - 34) / 24; if (spall) { cells.hide(i); continue; } cells.turn(i, X, Y, -0.2, [1.02 + Math.max(0, (H / 2 - y0) * curve) * 1.1, 1, 1], quat.setFromAxisAngle(Z, turn));
        // Bending stress: squeezed above, pulled below; cracked concrete no longer carries a pull.
        const h = y0 / H - 0.5, sig = fall ? 0 : load * M * 2 * h * (3 / PLAIN), broke = p.bars && y0 / H < depthAt(x) ? 0.15 : 1, k = sig > 0 ? clamp(sig / 9, 0, 0.75) : clamp((-sig / 3) * broke, 0, 0.75); cells.tint(i, s.tone('concrete').clone().lerp(s.tone(sig > 0 ? 'cold' : 'hot'), k));
      } cells.done();
      let n = 0; if (p.bars) for (const x of spots) { const d = depthAt(x) * H; if (d > 0.04) cracks.turn(n++, x + Math.sin(x * 9) * 0.04, under(x) + d / 2, front + 0.005, [0.014 + load * 0.0035 * (over() ? 2 : 1), d, 1], quat.setFromAxisAngle(Z, Math.sin(x * 7) * 0.12)); } if (p.bars && p.years > 22) for (let c = 0; c < 12 && n < 30; c++) { const x = (c - 5.5) * 0.62; cracks.turn(n++, x, under(x) + 0.29 + Math.sin(c * 5) * 0.02, front + 0.005, [0.6, 0.012 + rust * 0.035, 1], quat.setFromAxisAngle(Z, Math.sin(c * 3) * 0.05)); } while (n < 30) cracks.hide(n++); cracks.done();
      bars.forEach((r, q) => { for (const m of [r.bodies.mesh, r.joints.mesh]) { m.visible = p.bars; m.material.color.copy(s.tone('steel').clone().lerp(s.tone('#9c4a1e'), Math.min(1, rust * 2.2))); } if (p.bars) r.set(Array.from({ length: 30 }, (_, k) => { const x = (k / 29 - 0.5) * (L + 0.6); return [x, under(x) + 0.17, front + 0.03 + q * -0.9]; })); });
      const top = under(0) + H + (fall ? 0.02 : 0); plate.position.set(0, top + 0.06, -0.2); discs.forEach((d, q) => { const on = load > q + 0.02; d.visible = on; const part = clamp(load - q, 0.25, 1); d.scale.set(1, part, 1); d.position.set(0, top + 0.12 + q * 0.18 + 0.09 * part, -0.2); d.rotation.z = fall * 0.05 * (q + 1); }); down.visible = load > 0.05 && !fall; down.set([0, top + 0.8 + Math.ceil(load) * 0.18 + 0.15 + load * 0.04, -0.2], [0, top + 0.2 + Math.ceil(load) * 0.18, -0.2]);
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', fall ? 'Broken without warning' : over() ? 'The steel gives way: big sag, wide cracks' : p.bars && p.years > 34 ? 'Rust has burst the concrete' : p.bars && load > PLAIN ? 'Fine cracks, but it holds' : 'It holds'); s.read('b', fall ? 'Two halves' : `${fmt(mm, 1)} mm in the middle`); s.read('c', `${fmt(load, 1)} tonnes`); s.read('d', p.bars ? `About ${fmt(cap(), 1)} tonnes with steel` : `Plain concrete breaks at ${fmt(PLAIN, 1)} tonnes`);
    },
    chart(ctx, box, c) {
      const f = plot(ctx, { ...box, xmin: 0, xmax: 11, ymin: 0, ymax: 17.5, xlabel: 'weight (tonnes)', ylabel: 'sag (mm)', series: [{ data: p.bars ? Array.from({ length: 101 }, (_, i) => [i / 10, sagNow(i / 10)]) : [[0, 0], [PLAIN, sagNow(PLAIN)]], color: c.accent }, ...(p.bars ? [] : [{ data: [[PLAIN, 0], [PLAIN, 11]], color: c.muted, dash: [5, 4] }])] });
      label(ctx, p.bars ? 'with steel bars' : 'plain concrete breaks here', f.mx(p.bars ? 5.2 : PLAIN) + 6, f.my(p.bars ? 7.5 : 9), { color: c.muted, size: 11, align: p.bars ? 'right' : 'left' }); if (!fall) dot(ctx, f, load, sagNow(load), c.hot || c.accent);
    },
  };
}
