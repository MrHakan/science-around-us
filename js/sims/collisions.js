// Collisions: two carts that swap momentum, a car with a crumple zone hitting a wall, and Newton's cradle.
// Carts use the exact collision law, the crash uses stopping distances, the cradle integrates the contact forces.
import { fmt, clamp, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

const G = 9.81, BODY = 75, SLACK = 0.25, GAP = 0.38, DASH = 0.08; // kg; metres of belt stretch, of free space to the dashboard, of dent in it
const ZONE = 1.25, SLOW = 12;

export default {
  id: 'collisions',
  label: 'Two carts that collide, a car with a crash dummy driving into a wall, and a Newton’s cradle with five balls',
  shadow: 7,
  views: {
    home: { from: [1.1, 2.7, 8.6], at: [0, 1.25, 0] },
    crash: { from: [1.3, 2.3, 7.4], at: [0.35, 0.95, 0] },
    dummy: { from: [1.5, 1.9, 4.6], at: [0.6, 0.95, 0] },
    cradle: { from: [2.1, 2.3, 8.9], at: [0.95, 1.62, 0] },
    hit: { from: [0.8, 1.4, 5], at: [0, 0.95, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'carts', options: [{ value: 'carts', label: 'Two carts', view: 'home' }, { value: 'crash', label: 'Car crash', view: 'crash' }, { value: 'cradle', label: 'Newton’s cradle', view: 'cradle' }] },
    ma: { label: 'Mass of the blue cart', min: 1, max: 6, step: 1, value: 2, unit: 'kg', digits: 0, when: (p) => p.mode === 'carts' },
    mb: { label: 'Mass of the red cart', min: 1, max: 6, step: 1, value: 2, unit: 'kg', digits: 0, when: (p) => p.mode === 'carts' },
    vb: { label: 'Speed of the red cart', min: -2, max: 0, step: 0.5, value: 0, unit: 'm/s', digits: 1, when: (p) => p.mode === 'carts' },
    spring: { label: 'Bounce', min: 0, max: 1, step: 0.1, value: 1, digits: 1, hint: '0 sticks, 1 perfect', when: (p) => p.mode === 'carts' },
    kmh: { label: 'Speed', min: 10, max: 70, step: 5, value: 50, unit: 'km/h', digits: 0, when: (p) => p.mode === 'crash' },
    crumple: { label: 'Crumple zone', min: 10, max: 100, step: 5, value: 60, unit: 'cm', digits: 0, when: (p) => p.mode === 'crash' },
    belt: { label: 'Seat belt', value: true, when: (p) => p.mode === 'crash' },
    lift: { label: 'Balls you let go', min: 1, max: 4, step: 1, value: 1, digits: 0, when: (p) => p.mode === 'cradle' },
    slow: { label: 'Slow down the hit', value: false, when: (p) => p.mode === 'cradle' },
    cheat: { label: 'Impossible: only one ball flies out', value: false, when: (p) => p.mode === 'cradle' },
  },
  actions: { push: { label: 'Push the blue cart', primary: true }, crash: 'Crash the car', swing: 'Let go of the balls' },
  readouts: { a: 'Before', b: 'After', c: 'What happens' },
  notes: {
    total: { title: 'Total momentum', text: 'The two arrows laid end to end. The black mark never moves, whatever the carts do.' },
    zone: { title: 'Made to fold', text: 'The front gives way like a paper lantern. The space for the people stays stiff.' },
    middle: { title: 'The middle balls', text: 'They hardly move. The push runs through them like a very short, strong wave.' },
  },
  anchors: ['blue', 'red', 'wall', 'person', 'cabin', 'firstball', 'lastball', 'energy', 'momentum'],
  chart: { height: 130, label: 'Speeds of the carts, force on the dummy, or speeds of the outer balls, against time' },

  build(s) {
    const { p } = s, scenes = { carts: carts(s), crash: crash(s), cradle: cradle(s) }; s.ground(0);
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; },
        ma: () => scenes.carts.again(), mb: () => scenes.carts.again(), vb: () => scenes.carts.again(), spring: () => scenes.carts.again(),
        kmh: () => scenes.crash.again(), crumple: () => scenes.crash.again(), belt: () => scenes.crash.again(), lift: () => scenes.cradle.again(), cheat: () => scenes.cradle.again(),
      },
      act: { push() { s.set('mode', 'carts'); scenes.carts.again(); }, crash() { s.set('mode', 'crash'); scenes.crash.again(); }, swing() { s.set('mode', 'cradle'); scenes.cradle.again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); }, chart: (ctx, w, h, c) => scenes[p.mode].chart(ctx, w, h, c),
    };
  },
};

// Two lines against time, used by the carts and the cradle.
const lines = (ctx, w, h, c, data, span, unit, names, top) => {
  const end = Math.max(span, data.length ? data[data.length - 1][0] : 0), box = { x: 46, y: 10, w: w - 140, h: h - 32 };
  const { my } = plot(ctx, { ...box, c, grid: 2, xmin: end - span, xmax: end, ymin: -top, ymax: top, series: names.map(([, col], i) => ({ data: data.map((d) => [d[0], d[i + 1]]), color: c[col], width: 2.6 })) });
  label(ctx, `${fmt(top, 1)}`, 40, 16, { color: c.muted, size: 11, align: 'right' }); label(ctx, unit, 40, 30, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'time →', w - 94, h - 6, { color: c.muted, size: 11, align: 'right' });
  const last = data[data.length - 1]; if (last) { const y = names.map((_, i) => my(last[i + 1]) + 4); if (Math.abs(y[0] - y[1]) < 14) { const k = y[0] <= y[1] ? -1 : 1, m = (y[0] + y[1]) / 2; y[0] = m + 7 * k; y[1] = m - 7 * k; } names.forEach(([n, col], i) => label(ctx, n, w - 88, clamp(y[i], 12, h - 20), { color: c[col], size: 12 })); }
};

// ---------- two carts on an air track, one unit = one metre ----------

function carts(s) {
  const { p } = s, root = s.add(s.group()), VA = 2, Y = 0.34; root.add(s.box(8.6, 0.16, 0.5, 'steel', { r: 0.03, at: [0, 0.18, 0] })); for (const x of [-3.6, 3.6]) root.add(s.box(0.2, 0.2, 0.9, 'iron', { at: [x, 0.1, 0], r: 0.02 })); for (const x of [-4.3, 4.3]) root.add(s.box(0.08, 0.5, 0.5, 'iron', { at: [x, 0.35, 0] }));
  const make = (c, k) => { const g = s.group(s.box(0.9, 0.16, 0.56, c, { r: 0.04, at: [0, 0.08, 0] }), s.cyl(0.05, 0.12, 'steel', { rot: [0, 0, Math.PI / 2], at: [k * 0.5, 0.1, 0] })); g.loads = Array.from({ length: 6 }, (_, i) => { const b = s.box(0.26, 0.2, 0.36, c, { r: 0.02, at: [((i % 3) - 1) * 0.28, 0.28 + Math.floor(i / 3) * 0.22, 0] }); g.add(b); return b; }); root.add(g); return g; };
  const A = make('accent', 1), B = make('red', -1), pa = s.arrow('accent', { r: 0.05 }), pb = s.arrow('red', { r: 0.05 }), va = s.arrow('accent', { r: 0.03 }), vb = s.arrow('red', { r: 0.03 }); root.add(pa, pb, va, vb);
  // The momentum rail at the back: both arrows end to end, and a mark at their sum.
  const BY = 2.15, Q = 0.26; root.add(s.box(6.4, 0.03, 0.03, 'muted', { at: [0, BY - 0.24, -0.7], cast: false }), s.box(0.03, 0.62, 0.03, 'muted', { at: [0, BY + 0.05, -0.7], cast: false })); const mark = s.box(0.05, 0.75, 0.05, 'ink', { cast: false }); root.add(mark);
  s.label('total momentum', () => root.visible && [mark.position.x, BY + 0.42, -0.7], { side: 'top' }); s.label('0', () => root.visible && [0, BY - 0.28, -0.7], { side: 'bottom', plain: true });
  const la = s.label('', () => root.visible && [xa, 1.02 + (p.ma > 3 ? 0.2 : 0), 0], { side: 'top', tone: 'accent' }), lb = s.label('', () => root.visible && [xb, 1.02 + (p.mb > 3 ? 0.2 : 0), 0], { side: 'top', tone: 'hot' });
  let xa = -3, xb = 1, a = VA, b = 0, hit = false, T = 0, clock = 1, stuck = false; const data = [], again = () => { hit = false; stuck = false; a = VA; b = p.vb; xa = -3.4; xb = p.vb < 0 ? 2.6 : 0.4; T = 0; data.length = 0; };
  s.anchor('blue', () => root.visible && [xa, 0.6, 0.29]); s.anchor('red', () => root.visible && [xb, 0.6, 0.29]); s.anchor('total', () => root.visible && [mark.position.x, BY + 0.2, -0.66]); again();
  return {
    root, again,
    chart: (ctx, w, h, c) => lines(ctx, w, h, c, data, 7, 'm/s', [['blue cart', 'accent'], ['red cart', 'hot']], 4),
    update(dt) {
      T += dt; if (T > 0.5) { xa += a * dt; xb += b * dt; }
      if (!hit && xb - xa <= 1.1) { hit = true; // momentum is kept; the bounce says how much of the closing speed returns
        const M = p.ma + p.mb, cm = (p.ma * a + p.mb * b) / M, rel = (a - b) * p.spring; a = cm - (p.mb / M) * rel; b = cm + (p.ma / M) * rel; stuck = p.spring === 0; xb = xa + 1.1; }
      if (Math.abs(xa) > 5.6 && Math.abs(xb) > 4 || T > 11 || xb > 6.5 || xa < -6.5) again(); if (!data.length || T - data[data.length - 1][0] > 0.04) data.push([T, a, b]);
      A.position.set(xa, Y - 0.06, 0); B.position.set(xb, Y - 0.06, 0); A.visible = Math.abs(xa) < 4.4; B.visible = Math.abs(xb) < 4.4; A.loads.forEach((q, i) => { q.visible = i < p.ma; }); B.loads.forEach((q, i) => { q.visible = i < p.mb; });
      const PA = p.ma * a * Q, PB = p.mb * b * Q, x0 = 0, set = (q, u, v, y, z) => { q.visible = Math.abs(v - u) > 0.03; if (q.visible) q.set([u, y, z], [v, y, z]); }; set(pa, x0, x0 + PA, BY + 0.12, -0.7); set(pb, x0 + PA, x0 + PA + PB, BY - 0.08, -0.7); mark.position.set(x0 + PA + PB, BY + 0.04, -0.7);
      set(va, xa - 0.2, xa - 0.2 + a * 0.35, 0.86 + (p.ma > 3 ? 0.2 : 0), 0); set(vb, xb - 0.2, xb - 0.2 + b * 0.35, 0.86 + (p.mb > 3 ? 0.2 : 0), 0); va.visible &&= A.visible; vb.visible &&= B.visible;
      if ((clock += dt) < 0.1) return; clock = 0; const sg = (v) => `${v < -0.005 ? '−' : ''}${fmt(Math.abs(v), 1)}`; la.set(A.visible ? `${sg(a)} m/s` : ''); lb.set(B.visible ? `${sg(b)} m/s` : '');
      s.read('a', `${fmt(p.ma)} × ${sg(VA)} + ${fmt(p.mb)} × ${sg(p.vb)} = ${sg(p.ma * VA + p.mb * p.vb)} kg·m/s`); s.read('b', hit ? `${fmt(p.ma)} × ${sg(a)} + ${fmt(p.mb)} × ${sg(b)} = ${sg(p.ma * a + p.mb * b)} kg·m/s` : '—');
      const e0 = p.ma * VA ** 2 + p.mb * p.vb ** 2, e1 = p.ma * a * a + p.mb * b * b; s.read('c', !hit ? 'On their way' : stuck ? `They stick together. ${fmt(100 - (100 * e1) / e0)} % of the motion energy became heat` : p.spring === 1 ? 'A perfect bounce: no motion energy is lost' : `${fmt(100 - (100 * e1) / e0)} % of the motion energy became heat`);
    },
  };
}

// ---------- a car hits a wall, one unit = one metre, twelve times slower than real ----------

function crash(s) {
  const { p } = s, root = s.add(s.group()), WALL = 2.45, FOLDS = 6, cell = s.group(); root.add(cell);
  root.add(s.box(0.7, 2.1, 2.6, 'concrete', { r: 0.02, at: [WALL + 0.35, 1.05, 0] })); for (let i = 0; i < 4; i++) root.add(s.box(0.02, 0.24, 2.4, i % 2 ? 'white' : 'red', { at: [WALL - 0.005, 0.3 + i * 0.26, 0], cast: false }));
  // Passenger cell, cut open on our side.
  cell.add(s.box(2.95, 0.1, 1.5, 'steel', { at: [-1.47, 0.4, 0] }), s.box(2.95, 0.5, 0.06, 'accent', { at: [-1.47, 0.68, -0.72], r: 0.02 }), s.box(2.95, 0.15, 0.06, 'accent', { at: [-1.47, 0.42, 0.72], r: 0.02 }), s.box(0.75, 0.46, 1.44, 'accent', { at: [-2.58, 0.7, 0], r: 0.08 }), s.box(1.35, 0.06, 0.75, 'accent', { at: [-1.2, 1.5, -0.37], r: 0.02 }), s.box(0.06, 0.66, 0.06, 'accent', { at: [-1.95, 1.2, -0.7], rot: [0, 0, -0.35] }), s.box(0.06, 0.74, 0.06, 'accent', { at: [-0.32, 1.2, -0.7], rot: [0, 0, 0.6] }), s.box(0.05, 0.6, 0.05, 'accent', { at: [-1.15, 1.2, -0.7] }), s.box(1.45, 0.5, 0.02, 'glass', { opacity: 0.25, at: [-1.15, 1.2, -0.71], cast: false }));
  cell.add(s.box(0.16, 0.44, 1.36, 'ink', { at: [-0.08, 0.82, 0], r: 0.04 }), s.box(0.5, 0.14, 0.52, 'grey', { at: [-1.1, 0.56, 0.1], r: 0.05 }), s.box(0.13, 0.75, 0.5, 'grey', { at: [-1.4, 0.92, 0.1], rot: [0, 0, 0.18], r: 0.05 })); const wheel = s.ring(0.17, 0.018, 'black', { at: [-0.36, 1.02, 0.1], rot: [0, 1.15, 0] }); cell.add(wheel);
  const tyre = () => s.group(s.cyl(0.31, 0.2, 'black', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.17, 0.22, 'steel', { rot: [Math.PI / 2, 0, 0], seg: 6 })), rear = [-0.66, 0.68].map((z) => { const w = tyre(); w.position.set(-2.25, 0.31, z); cell.add(w); return w; }), front = [-0.66, 0.68].map((z) => { const w = tyre(); root.add(w); w.position.z = z; return w; });
  // The front: plates that fold up like a paper lantern, and two rails under them.
  const plates = Array.from({ length: FOLDS }, () => { const b = s.box(1, 0.03, 1.4, 'accent'); root.add(b); return b; }), sides = Array.from({ length: FOLDS }, () => { const b = s.box(1, 0.36, 0.04, 'accent'); root.add(b); return b; }), rails = [-0.45, 0.45].map(() => { const r = s.rope(FOLDS * 2 + 1, 'warn', { r: 0.035 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), bumper = s.box(0.1, 0.42, 1.5, 'ink', { r: 0.04 }); root.add(bumper);
  const who = person(s, { h: 1.55, shirt: 'yellow', trousers: 'ink', skin: 'orange', hair: 'orange' }), seat = s.group(who); who.rotation.y = Math.PI / 2; who.pose({ lLeg: [-1.45, 0, 0.05], rLeg: [-1.45, 0, -0.05], lShin: [0.95, 0, 0], rShin: [0.95, 0, 0], lArm: [-1.0, 0, 0.1], rArm: [-1.0, 0, -0.1], lFore: [-0.3, 0, 0], rFore: [-0.3, 0, 0] }); seat.position.set(-1.12, 0.72 - 0.82, 0.1); cell.add(seat);
  const strap = s.rope(3, 'ink', { r: 0.022 }); cell.add(strap.bodies.mesh, strap.joints.mesh); const push = s.arrow('hot', { r: 0.05 }), tf = s.label('', () => root.visible && push.visible && [cx - 1.0 + rel, 1.72, 0.3], { side: 'top', tone: 'hot' }); root.add(push); s.label('twelve times slower than real', () => root.visible && [-0.4, 0.02, 1.1], { side: 'bottom', plain: true });
  let T = -1, cx = 0, vc = 0, xd = 0, vd = 0, rel = 0, F = 0, peak = 0, clock = 1, hold = 0, now = [], past = null, key = '', roll = 0; const V = () => p.kmh / 3.6, X0 = WALL - ZONE; // cx: position of the bulkhead between front and cabin
  function again() { if (now.length > 20 && peak) past = { pts: now, key }; key = p.belt ? `${fmt(p.crumple)} cm zone` : 'no belt'; now = []; vc = vd = V(); cx = X0 - Math.min(1.9, V() * 0.11); xd = cx; rel = 0; F = 0; peak = 0; T = 0; hold = 0; if (past && past.key === key) past = null; }
  s.anchor('wall', () => root.visible && [WALL, 1.5, 0.7]); s.anchor('zone', () => root.visible && [(cx + WALL) / 2 - (cx < X0 ? (X0 - cx) / 2 : 0), 0.82, 0.55]); s.anchor('person', () => root.visible && [cx - 0.98 + rel, 1.15, 0.28]); s.anchor('cabin', () => root.visible && [cx - 1.75, 0.9, -0.6]); again();
  return {
    root, again,
    chart(ctx, w, h, c) {
      const all = [...now, ...(past?.pts || [])], top = Math.max(20, ...all.map((d) => d[1])) * 1.1; const { mx, my } = plot(ctx, { x: 46, y: 10, w: w - 60, h: h - 32, c, grid: 2, xmin: 0, xmax: 250, ymax: top, series: [...(past ? [{ data: past.pts, color: c.muted, width: 2, dash: [5, 4] }] : []), { data: now, color: c.hot, width: 2.8 }] });
      label(ctx, fmt(top), 40, 16, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'kN', 40, 30, { color: c.muted, size: 11, align: 'right' }); label(ctx, '250 thousandths of a second →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'force on the dummy', w - 14, 22, { color: c.hot, size: 12, align: 'right' });
      if (past) { const m = past.pts.reduce((a, d) => (d[1] > a[1] ? d : a), [0, 0]); label(ctx, `before: ${past.key}`, clamp(mx(m[0]) + 10, 180, w - 150), clamp(my(m[1]) + 12, 24, h - 30), { color: c.muted, size: 11 }); }
    },
    update(dt) {
      const v = V(), D = p.crumple / 100, n = 24, h = dt / SLOW / n; if (hold > 6) again();
      for (let i = 0; i < n; i++) {
        const touch = cx >= X0 - 1e-9, ac = touch && vc > 0 ? (v * v) / (2 * D) : 0; vc = Math.max(0, vc - ac * h); cx += vc * h; const r = xd - cx; let ad = 0;
        if (touch && vd > 0) { if (p.belt) ad = (v * v) / (2 * (D + SLACK)); else if (r >= GAP) { if (!hold.dash) hold = { dash: vd - vc }; ad = hold.dash ** 2 / (2 * DASH) + ac; } }
        const ve = vd; vd = Math.max(p.belt ? 0 : (r >= GAP ? vc : 0), vd - ad * h); F = ad && ve > vd ? BODY * ad / 1000 : 0; xd += ((ve + vd) / 2) * h; if (touch) { T += h; if (F > peak) peak = F; if (T < 0.25 && (!now.length || T * 1000 - now[now.length - 1][0] > 1)) now.push([T * 1000, F]); }
      }
      if (T > 0.25) hold = (typeof hold === 'number' ? hold : 0) + dt; rel = clamp(xd - cx, 0, GAP + DASH + 0.02);
      const L = Math.max(0.16, Math.min(ZONE, WALL - cx)), step = L / FOLDS, full = ZONE / FOLDS, bend = Math.acos(clamp(step / full, 0, 1)); cell.position.x = cx; roll += vc * dt / SLOW; rear.forEach((q) => { q.rotation.z = -roll / 0.31; }); front.forEach((q) => { q.position.set(cx + L * 0.52, 0.31, q.position.z); q.rotation.z = -roll / 0.31; });
      plates.forEach((q, i) => { const k = i % 2 ? -1 : 1; q.scale.x = full; q.position.set(cx + step * (i + 0.5), 0.9 + (Math.sin(bend) * full) / 2, 0); q.rotation.z = k * bend; }); sides.forEach((q, i) => { const k = i % 2 ? -1 : 1; q.scale.x = full; q.position.set(cx + step * (i + 0.5), 0.68, -0.7 - (Math.sin(bend) * full) / 2); q.rotation.y = k * bend; }); rails.forEach((r, j) => r.set(Array.from({ length: FOLDS * 2 + 1 }, (_, i) => [cx + (L * i) / (FOLDS * 2), 0.5 + (i % 2 ? 0.45 * full * Math.sin(bend) : 0), (j ? 0.45 : -0.45)]))); bumper.position.set(cx + L - 0.02, 0.6, 0);
      seat.position.x = -1.12 + rel * 0.55; who.joints.body.rotation.x = -0.12 + rel * 1.25; who.joints.head.rotation.x = rel * 0.9; strap.show(p.belt); if (p.belt) strap.set([[-1.32, 1.28, 0.3], [-0.93 + rel * 0.95, 1.0, 0.22], [-1.0 + rel * 0.4, 0.68, -0.05]]);
      push.visible = F > 0.5; if (push.visible) push.set([cx - 0.62 + rel, 1.6, 0.3], [cx - 0.62 + rel - clamp(F * 0.035, 0.2, 2.2), 1.6, 0.3]);
      if ((clock += dt) < 0.1) return; clock = 0; const f = p.belt ? (BODY * v * v) / (2 * (D + SLACK)) / 1000 : peak, ms = p.belt ? (2 * (D + SLACK)) / v * 1000 : null; tf.set(`${fmt(F)} kN`); s.read('a', `${fmt(p.kmh)} km/h, dummy of ${BODY} kg`); s.read('b', T === 0 ? '—' : p.belt ? `Stopped in ${fmt(ms)} thousandths of a second` : peak ? 'Stopped by the dashboard in about 12 thousandths' : 'Still flying forward'); if (!p.belt && peak) s.read('b', `Stopped by the dashboard in ${fmt((2 * DASH / Math.max(1, v)) * 1000)} thousandths of a second`);
      s.read('c', T === 0 ? 'Driving' : p.belt || peak ? `Force ${fmt(f)} kN, ${fmt((f * 1000) / (BODY * G))} times the dummy’s weight` : 'The car slows down, the dummy does not');
    },
  };
}

// ---------- Newton's cradle ----------

function cradle(s) {
  const { p } = s, root = s.add(s.group()), N = 5, R = 0.3, L = 2.1, TOP = 3.05, W2 = 21, K = 4e6; const X = (i) => (i - 2) * 2 * R;
  for (const z of [-0.75, 0.75]) { root.add(s.cyl(0.045, 4.2, 'steel', { rot: [0, 0, Math.PI / 2], at: [0, TOP, z] })); for (const x of [-2.1, 2.1]) root.add(s.cyl(0.045, TOP - 0.08, 'steel', { at: [x, (TOP + 0.08) / 2, z] }), s.ball(0.045, 'steel', { at: [x, TOP, z] })); } root.add(s.box(4.7, 0.12, 2, 'darkwood', { r: 0.03, at: [0, 0.06, 0] }));
  const balls = s.many('ball', N, 'white', { r: R, metal: 0.2, rough: 0.35 }), strings = Array.from({ length: N }, () => { const r = s.rope(3, 'muted', { r: 0.012 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }); root.add(balls.mesh); const arrows = Array.from({ length: N }, () => { const a = s.arrow('accent', { r: 0.04 }); root.add(a); return a; });
  // Two glass columns: what went into the last hit, and what came out.
  const col = (x, name) => { const g = s.group(s.box(0.42, 2.4, 0.42, 'glass', { opacity: 0.2, at: [0, 1.2, 0], cast: false }), s.box(0.55, 0.06, 0.55, 'wood', { at: [0, 0.03, 0] })), ok = s.box(0.35, 1, 0.35, 'good'), over = s.box(0.35, 1, 0.35, 'bad'), line = s.box(0.5, 0.035, 0.5, 'ink', { cast: false }); g.add(ok, over, line); g.position.set(x, 0, 0); root.add(g); s.label(name, () => root.visible && [x, 2.44, 0], { side: 'top' }); return { ok, over, line, set(a, b) { const u = 0.55; line.position.y = 0.06 + a * u; ok.scale.y = Math.max(0.002, Math.min(a, b) * u); ok.position.y = 0.06 + ok.scale.y / 2; const e = Math.max(0, b - a) * u; over.visible = e > 0.02; over.scale.y = Math.max(0.001, e); over.position.y = 0.06 + Math.min(a, b) * u + e / 2; } }; }, cm = col(3.15, 'momentum'), ce = col(4.05, 'energy');
  let q = [], v = [], T = 0, clock = 1, hits = 0, touching = 0, Fc = [0, 0, 0, 0], inn = 0, sample = 0, data = [], glow = [0, 0, 0, 0, 0], drops = 0, out = 1, armed = true; const A0 = () => (p.cheat ? 0.3 : 0.52), slip = 0.012;
  function again() { q = Array.from({ length: N }, (_, i) => (i < p.lift ? -A0() * L : 0)); v = new Array(N).fill(0); T = -0.7; hits = 0; data = []; inn = 0; out = 1; armed = true; glow = glow.map(() => 0); }
  s.anchor('middle', () => root.visible && [X(2) + L * Math.sin(q[2] / L), TOP - L * Math.cos(q[2] / L) + 0.08, R]); s.anchor('firstball', () => root.visible && [X(0) + L * Math.sin(q[0] / L), TOP - L * Math.cos(q[0] / L), R]); s.anchor('lastball', () => root.visible && [X(4) + L * Math.sin(q[4] / L), TOP - L * Math.cos(q[4] / L), R]); s.anchor('energy', () => root.visible && [4.05, 0.06 + (p.cheat ? p.lift : 1) * 0.55 - 0.08, 0.22]); s.anchor('momentum', () => root.visible && [3.15, 0.53, 0.22]); again();
  const force = (i) => { const d = q[i] - q[i + 1]; if (d <= 0) return 0; return K * d ** 1.5 * (1 + slip * (v[i] - v[i + 1])); };
  return {
    root, again, chart: (ctx, w, h, c) => lines(ctx, w, h, c, data, 9, 'speed', [['left ball', 'accent'], ['right ball', 'hot']], p.cheat ? 1.1 * p.lift : 1.2),
    update(dt) {
      if (T < 0) { T += dt; if (T < 0) dt = 0; }
      let left = dt; const vmax = Math.sqrt(2 * W2 * L * L * (1 - Math.cos(A0())));
      while (left > 0) {
        const near = q.some((x, i) => i < N - 1 && x - q[i + 1] > -0.02 && (v[i] - v[i + 1] > 0.05 || x > q[i + 1])), busy = near && q.some((x, i) => i < N - 1 && force(i) > 60), rate = p.slow && busy && !p.cheat ? 1 / 260 : 1, h = Math.min(near ? 0.00012 : 0.002, left * rate);
        if (p.cheat && armed && q[p.lift - 1] >= 0 && v[0] > 0.3) { const V = v[0] * p.lift; q.fill(0); v.fill(0); v[4] = V; armed = false; hits += 1; inn = p.lift; out = p.lift; }
        else if (p.cheat && !armed && v[4] < 0 && q[4] <= 0) { again(); return; }
        const f = p.cheat && !armed ? [0, 0, 0, 0] : [0, 1, 2, 3].map(force); if (!touching && f.some((x) => x > 60)) { hits += 1; inn = p.lift; } touching = f.some((x) => x > 60);
        for (let i = 0; i < N; i++) { v[i] += (-W2 * L * Math.sin(q[i] / L) + (i ? f[i - 1] : 0) - (i < N - 1 ? f[i] : 0) - 0.02 * v[i]) * h; if (p.cheat && !armed && i < 4) v[i] = 0; glow[i] = Math.max(glow[i] * (1 - Math.min(1, (h / rate) * 9)), Math.min(1, Math.max(i ? f[i - 1] : 0, i < N - 1 ? f[i] : 0) / 1400)); } for (let i = 0; i < N; i++) q[i] += v[i] * h; T += h; left -= h / rate;
      }
      const cool = s.tone('steel'), hot = s.tone('orange'); for (let i = 0; i < N; i++) { const th = q[i] / L, x = X(i) + L * Math.sin(th), y = TOP - L * Math.cos(th); balls.at(i, x, y, 0); balls.tint(i, cool.clone().lerp(hot, clamp(glow[i], 0, 1))); strings[i].set([[X(i), TOP, -0.75], [x, y + R * 0.95, 0], [X(i), TOP, 0.75]]); const sp = v[i] / vmax, a = arrows[i]; a.visible = Math.abs(sp) > 0.12; if (a.visible) a.set([x, y - R - 0.16, 0], [x + sp * 0.75, y - R - 0.16, 0]); } balls.done();
      const now = hits > 0; cm.set(1, now ? 1 : 0); ce.set(1, now ? (p.cheat ? p.lift : 1) : 0); // shares of what the balls brought in
      if (T - (data.length ? data[data.length - 1][0] : -1) > (p.slow ? 0.002 : 0.03)) { data.push([T, v[0] / vmax, v[4] / vmax]); if (data.length > 900) data.shift(); }
      if ((clock += dt || 0.02) < 0.1) return; clock = 0; const name = (n) => `${n} ball${n > 1 ? 's' : ''}`; s.read('a', `${name(p.lift)} in at speed 1`); s.read('b', !now ? '—' : p.cheat ? `1 ball out at speed ${p.lift}` : `${name(p.lift)} out at speed 1`);
      s.read('c', !now ? 'On the way down' : p.cheat && p.lift > 1 ? `Momentum fits, but there is ${p.lift} times too much energy` : touching && p.slow ? 'The push runs from ball to ball' : 'Momentum fits and energy fits');
    },
  };
}
