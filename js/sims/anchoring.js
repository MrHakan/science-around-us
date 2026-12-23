// A tanker rides at anchor: the chain is a real catenary, part of it lies on the sea floor, and the anchor lets go when the
// pull gets too strong or too steep. The same moment is shown close up in the sand. Third scene: a rope around a bollard.
import { fmt, clamp, plot, label } from '../kit.js';
import { tanker, person, ship } from '../sim/props.js';

const G = 9.81, TAU = Math.PI * 2, DEG = Math.PI / 180, FAST = 40;
// A loaded product tanker of 183 m. Anchor and chain from IACS UR A1, table 1, for its size; holding factors for a stockless anchor in sand and for chain: Japan P&I Club, 2018.
const SHIP = { mass: 5.2e7, front: 600, side: 1640, hawse: 6 }, ANCHOR = 8700, LINK = 0.073, CHAIN = 0.0219 * 73 * 73, WET = 0.87, W = CHAIN * WET * G, DUG = 3.5, FLAT = 1.5, RUB = 0.75, EA = 0.854e11 * LINK * LINK;
const HAND = 300; // newtons that we let the sailor hold

/** Push of the wind (N) on the ship when it blows from `turn` (rad) off the bow: the coefficients for tankers in the P&I guide. */
const windPush = (v, turn) => { const c = Math.cos, C = 1.2 - 0.083 * c(2 * turn) - 0.25 * c(4 * turn) - 0.117 * c(6 * turn); return 0.5 * 1.225 * v * v * C * (SHIP.front * c(turn) ** 2 + SHIP.side * Math.sin(turn) ** 2); };
const currentPush = (v) => 30000 * v * v; // chosen: 30 kN at 1 m/s

/** The chain between anchor and ship: H horizontal pull (N), y height of the hawse pipe above the sea floor, L length paid out. */
export function hang(H, y, L) {
  const a = Math.max(H, 20) / W, need = Math.sqrt(y * y + 2 * a * y);
  if (L >= need) return { a, lie: L - need, u0: 0, angle: 0, span: L - need + a * Math.acosh(1 + y / a) + (H * L) / EA };
  const wide = 2 * Math.asinh(Math.sqrt(Math.max(0, L * L - y * y)) / (2 * a)), u0 = Math.atanh(Math.min(0.999999, y / L)) - wide / 2;
  return { a, lie: 0, u0, angle: Math.atan(Math.sinh(u0)), span: a * wide + (H * L) / EA };
}
const along = (c, q) => { if (q <= c.lie) return [q, 0]; const u = Math.asinh(Math.sinh(c.u0) + (q - c.lie) / c.a); return [c.lie + c.a * (u - c.u0), c.a * (Math.cosh(u) - Math.cosh(c.u0))]; };
/** Pull that belongs to a distance between ship and anchor. */
function pullAt(span, y, L) { let lo = 2, hi = 17; for (let i = 0; i < 36; i++) { const m = (lo + hi) / 2; if (hang(Math.exp(m), y, L).span < span) lo = m; else hi = m; } const H = Math.exp((lo + hi) / 2); return H < 60 ? 0 : H; }

export default {
  id: 'anchoring',
  label: 'A tanker at anchor, the sea cut open: a long chain hangs from the bow to the sea floor and lies there up to the anchor',
  mood: 'sky',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [1.3, 1.85, 11.4], at: [0.05, 0.2, 0] },
    long: { from: [1.5, 2.3, 14.2], at: [0.05, 0.25, 0] },
    floor: { from: [-1.4, 0.5, 6.4], at: [-1.75, -0.2, 0] },
    bow: { from: [-0.9, 0.9, 6.6], at: [0.1, -0.05, 0] },
    anchor: { from: [2.2, 1.7, 10.6], at: [0.8, -0.55, 0] },
    flukes: { from: [0.6, 0.5, 7.4], at: [0, -0.85, 0] },
    rope: { from: [-3.6, 2.35, 6.4], at: [0.35, 1.25, 0] },
    turns: { from: [-1.1, 1.75, 3.7], at: [0.12, 0.72, 0] },
    hand: { from: [-2.5, 1.95, 5.0], at: [-0.8, 0.95, 0.4] },
  },
  params: {
    mode: { label: 'Show', value: 'ship', options: [{ value: 'ship', label: 'Ship at anchor', view: 'home' }, { value: 'anchor', label: 'In the sand', view: 'anchor' }, { value: 'rope', label: 'Rope and bollard', view: 'rope' }] },
    chain: { label: 'Chain paid out', min: 10, max: 300, step: 5, value: 180, unit: 'm', digits: 0, when: (p) => p.mode !== 'rope' },
    depth: { label: 'Depth of the sea', min: 12, max: 60, step: 1, value: 30, unit: 'm', digits: 0, when: (p) => p.mode !== 'rope' },
    wind: { label: 'Wind', min: 0, max: 28, step: 1, value: 10, unit: 'm/s', digits: 0, when: (p) => p.mode !== 'rope' },
    current: { label: 'Current', min: 0, max: 2, step: 0.1, value: 0.5, unit: 'm/s', digits: 1, when: (p) => p.mode !== 'rope' },
    pull: { label: 'Pull of the ship', min: 10, max: 300, step: 10, value: 50, unit: 'kN', digits: 0, when: (p) => p.mode === 'rope' },
    turns: { label: 'Turns around the bollard', min: 0, max: 8, step: 0.5, value: 6, digits: 1, when: (p) => p.mode === 'rope' },
    grip: { label: 'Friction number, rope on steel', min: 0.05, max: 0.3, step: 0.01, value: 0.15, digits: 2, when: (p) => p.mode === 'rope' },
    drum: { label: 'Let the drum turn', value: false, when: (p) => p.mode === 'rope' },
  },
  actions: { gale: { label: 'Let a gale blow', primary: true }, up: 'Heave the anchor up', drop: 'Drop it again', again: 'Start again' },
  readouts: { a: 'Pull of the ship', b: { ship: 'Taken by the chain', anchor: 'Taken by the chain', rope: 'Taken by the iron' }, c: { ship: 'Left for the anchor', anchor: 'Left for the anchor', rope: 'Left for the hand' }, d: { ship: 'The anchor can hold', anchor: 'The anchor can hold', rope: 'The hand can hold' }, e: 'What happens' },
  notes: {
    lying: { title: 'Chain on the floor', text: 'This part rubs on the sand and keeps the pull on the anchor level.' },
    hanging: { title: 'Hanging chain', text: 'It curves under its own weight. When the ship pulls harder, more of it is lifted.' },
    flukes: { title: 'Flukes', text: 'The two points of the anchor. A level pull drives them into the sand, a steep pull tears them out.' },
    wedge: { title: 'Sand in the way', text: 'To move, the flukes must push all this sand aside. The deeper they sit, the more sand.' },
    wraps: { title: 'Every bit holds a little', text: 'Stretched rope presses on the steel. Friction takes a small part of the pull along every centimetre.' },
    hands: { title: 'The free end', text: 'Only what the turns have left over arrives here.' },
  },
  anchors: ['anchor', 'bow', 'lift', 'ring', 'load', 'ship2', 'drum'],
  chart: { height: 140, label: 'Pull on the anchor against what it can hold, or pull in the rope after every turn' },

  build(s) {
    const { p } = s, sea = riding(s), scenes = { ship: wide(s, sea), anchor: close(s, sea), rope: quay(s) };
    const toSea = () => { if (p.mode === 'rope') s.set('mode', 'ship'); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, turns: () => scenes.rope.wind(), drum: () => scenes.rope.wind() },
      act: {
        gale() { toSea(); s.set('wind', 18); },
        up() { toSea(); s.set('chain', 10); },
        drop() { toSea(); if (p.chain < p.depth + 30) s.set('chain', 180); sea.drop(); },
        again() { if (p.mode === 'rope') scenes.rope.start(); else { if (p.chain < p.depth + 30) s.set('chain', 180); sea.start(); } },
      },
      update(dt, t) { if (p.mode !== 'rope') sea.update(dt); scenes[p.mode].update(dt, t); },
      chart: (ctx, w, h, c) => (p.mode === 'rope' ? scenes.rope : sea).chart(ctx, w, h, c),
    };
  },
};

// ---------- the ship on its chain ----------

/** Surge of the ship against chain, wind and current, 40 times faster than life. Lengths in metres, forces in newtons. */
function riding(s) {
  const { p } = s, log = [];
  const q = { x: 0, v: 0, ax: 0, L: p.chain, dug: 1, yaw: 0, H: 0, c: hang(1000, 36, 180), left: 0, hold: 1, slip: 0, drag: 0, aweigh: false, lift: 0, F: 0, time: 0 };
  let phase = 0, clock = 1;
  const height = () => p.depth + SHIP.hawse;
  const settle = () => { q.L = p.chain; q.F = windPush(p.wind, 0) + currentPush(p.current); q.x = q.ax + hang(q.F, height(), q.L).span; q.v = 0; };
  const step = (dt) => {
    const y = height(), sway = 35 * DEG * clamp((p.wind - 4) / 8, 0, 1); // the ship swings from side to side in the wind; the angle is chosen
    phase += (dt * TAU) / 480; q.yaw += (sway * (0.5 - 0.5 * Math.cos(phase)) - q.yaw) * Math.min(1, dt / 40);
    q.L += clamp(p.chain - q.L, -dt * 0.75, dt * 0.75);
    q.F = windPush(p.wind, q.yaw) + currentPush(p.current);
    q.aweigh = q.L < y + 0.5;
    if (q.aweigh) { q.H = 0; q.lift = y - q.L; q.c = { a: 1, lie: 0, u0: 0, angle: Math.PI / 2, span: 0 }; q.ax += (q.x - q.ax) * Math.min(1, dt / 20); q.dug = Math.max(0, q.dug - dt / 30); } else {
      q.lift = Math.max(0, q.lift - dt * 0.4);
      q.H = pullAt(q.x - q.ax, y, q.L); q.c = hang(q.H, y, q.L);
    }
    q.v += ((q.F - q.H - 6e5 * q.v) / (SHIP.mass * 1.08)) * dt; q.x += q.v * dt;
    q.rub = Math.min(q.H, RUB * W * q.c.lie); q.left = q.H - q.rub;
    // Holding: a level pull on dug-in flukes; less when the chain lifts the shank (friction law with the weight that is left).
    const k = FLAT + (DUG - FLAT) * q.dug, w = ANCHOR * WET * G; q.hold = q.aweigh ? 0 : (k * w) / (1 + k * Math.tan(q.c.angle));
    q.slip = 0;
    if (!q.aweigh && q.left > q.hold) { q.slip = Math.min(0.6, (q.left - q.hold) / 1.5e5) * dt; q.ax += q.slip; q.dug = clamp(q.dug + (q.c.angle < 4 * DEG ? (1 - q.dug) / 5 : -q.dug / 6) * q.slip, 0, 1); }
    q.drag += q.slip; q.time += dt;
  };
  settle();
  return {
    q, height,
    start() { q.ax = q.x = q.drag = q.lift = 0; q.dug = 1; log.length = 0; q.time = 0; settle(); },
    drop() { q.dug = 0.05; q.drag = 0; q.x = q.ax + hang(4000, height(), p.chain).span; q.v = 0; q.L = p.chain; log.length = 0; q.time = 0; },
    update(dt) {
      let left = dt * FAST; while (left > 0) { step(Math.min(0.5, left)); left -= 0.5; }
      if ((clock += dt) < 0.1) return; clock = 0;
      log.push([q.time / 60, q.left / 1000, q.hold / 1000]); if (log.length > 900) log.shift();
      s.read('a', `${fmt(q.F / 1000)} kN, like ${fmt(q.F / 9810, 1)} tonnes`); s.read('b', q.aweigh ? 'No chain on the floor' : `${fmt(q.rub / 1000)} kN, by ${fmt(q.c.lie)} m on the floor`);
      s.read('c', q.aweigh ? 'Nothing' : `${fmt(q.left / 1000)} kN, ${q.c.angle < 0.5 * DEG ? 'pulled level' : `pulled up at ${fmt(q.c.angle / DEG)}°`}`); s.read('d', q.aweigh ? 'Nothing' : `${fmt(q.hold / 1000)} kN`);
      s.read('e', q.aweigh ? (q.lift > 0.5 ? 'The anchor is up: the ship drifts' : 'The anchor breaks out') : q.slip > 0 ? (q.c.angle > 4 * DEG ? 'The anchor drags: the chain lifts it' : q.dug < 0.985 ? 'The anchor slides and digs itself in' : 'The anchor drags: too much pull') : q.left < 1000 ? 'The chain alone holds the ship' : 'Chain and anchor hold the ship');
    },
    chart(ctx, w, h, c) {
      const X1 = Math.max(20, q.time / 60), X0 = X1 - 20, view = log.filter((d) => d[0] >= X0), top = 350;
      const { my } = plot(ctx, { x: 58, y: 10, w: w - 72, h: h - 32, c, grid: 2, xmin: X0, xmax: X1, ymin: 0, ymax: top, series: [{ data: view.map((d) => [d[0], Math.min(top, d[2])]), color: c.good, width: 2.6 }, { data: view.map((d) => [d[0], Math.min(top, d[1])]), color: c.hot, width: 2.6 }] });
      label(ctx, `${top} kN`, 52, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      const last = view.at(-1) || [0, 0, 260]; label(ctx, 'what the anchor can hold', 66, clamp(my(Math.min(top, view[0]?.[2] ?? last[2])) - 7, 20, h - 40), { color: c.good, size: 12 }); label(ctx, 'pull that reaches it', 66, h - 28, { color: c.hot, size: 12 });
      label(ctx, 'last 20 minutes of ship time →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- whole picture: 1 unit = 40 m ----------

const U = 40, BIG = 5; // chain and anchor are drawn five times too thick, or nobody would see them

function wide(s, sea) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), { q } = sea, wild = noise(s.rng(8));
  const FRONT = 0.75, D = 46, WIDE = 70;
  const top = ocean(s, { w: WIDE, d: D, z: FRONT - D / 2, amp: 0.012 }); root.add(top.mesh);
  const wall = s.mesh(new THREE.PlaneGeometry(WIDE, 1).translate(0, -0.5, 0), '#138fbe', { at: [0, 0, FRONT], opacity: 0.46, plain: true, cast: false }); wall.renderOrder = 5; root.add(wall);
  const edge = s.box(WIDE, 0.012, 0.012, '#bfe4ee', { at: [0, 0, FRONT], r: 0, plain: true, opacity: 0.8, cast: false }); edge.renderOrder = 6; root.add(edge);
  const deepSea = s.mesh(new THREE.PlaneGeometry(WIDE, 4).translate(0, -2, 0), '#17587a', { at: [0, 0, -6], plain: true, cast: false }); root.add(deepSea);
  const bed = s.group(); root.add(bed);
  const sand = s.surface(s.low ? 80 : 150, s.low ? 14 : 26, 26, 6.8, '#cdb586', { tex: 'sand', texSize: 1.2, rough: 0.95 }); sand.position.z = FRONT - 3.4; sand.set((x, z) => 0.05 * (wild(x * 0.9, z * 0.9, 3) - 0.5) * clamp((3.4 - z - FRONT * 0.2) * 1.2, 0, 1) - 0.004); bed.add(sand);
  bed.add(s.box(26, 0.14, 0.03, '#d2ba8a', { at: [0, -0.075, FRONT - 0.01], tex: 'sand', texSize: 1, r: 0 }), s.box(26, 0.26, 0.03, '#b59669', { at: [0, -0.27, FRONT - 0.011], tex: 'sand', texSize: 1.4, r: 0 }), s.box(26, 7, 0.03, '#8f7a5c', { at: [0, -3.9, FRONT - 0.012], tex: 'rock', texSize: 1.6, r: 0 }));
  const stones = Array.from({ length: 16 }, (_, i) => { const m = s.blob(rand.range(0.03, 0.09), i % 3 ? 'rock' : '#a08f74', { bump: 0.35, seed: i + 2, seg: 3, squash: [1.3, 0.6, 1] }); m.userData.x = rand.range(-9, 9); m.position.set(0, 0.01, rand.range(-2.4, -0.35)); bed.add(m); return m; });
  const furrow = s.box(1, 0.012, 0.16, '#8d7449', { r: 0, cast: false, tex: 'sand', texSize: 0.7 }); bed.add(furrow);

  const boat = s.group(), hull = tanker(s, { l: 183 / U }); hull.rotation.y = Math.PI; hull.position.x = 1.8 * (183 / U / 4); boat.add(hull); root.add(boat);
  const hook = anchorModel(s); hook.root.scale.setScalar(BIG / U); bed.add(hook.root);
  const N = 130, links = s.many(linkShape(THREE, s.low), N, 'iron', { rough: 0.55, metal: 0.4 }); root.add(links.mesh);
  const push = s.arrow('hot', { r: 0.05 }), keep = s.arrow('good', { r: 0.05 }), rubs = Array.from({ length: 6 }, () => { const a = s.arrow('good', { r: 0.02 }); root.add(a); return a; }), gusts = [0, 1, 2, 3, 4].map(() => { const a = s.arrow('white', { r: 0.028 }); root.add(a); return a; }); root.add(push, keep);
  const on = (f) => () => root.visible && f();
  let shift = null, X = (m) => m / U; const floorY = () => -p.depth / U, hawse = () => [X(q.x - q.ax) + shift, SHIP.hawse / U, 0.12];
  s.label('wind and current', on(() => push.visible && [push.tip.x - 0.25, push.tip.y + 0.06, 0]), { side: 'top', tone: 'hot' }); s.label('anchor and chain hold', on(() => keep.visible && [keep.tip.x + 0.1, keep.tip.y + 0.05, 0.1]), { side: 'top', tone: 'good' });
  const lies = s.label('', on(() => q.c.lie > 14 && [shift + X(q.c.lie * 0.55), floorY() - 0.02, FRONT]), { side: 'bottom', plain: true });
  s.anchor('lying', on(() => q.c.lie > 8 && [shift + X(q.c.lie * 0.6), floorY() + 0.05, 0.05])); s.anchor('hanging', on(() => { const [x, y] = q.aweigh ? [0, q.lift + q.L / 2] : along(q.c, q.c.lie + (q.L - q.c.lie) * 0.6); return [shift + X(x), floorY() + X(y), 0.08]; }));
  s.anchor('anchor', on(() => [shift, floorY() + X(q.lift) + 0.1, 0.05])); s.anchor('bow', on(() => [hawse()[0] + 0.3, 0.32, 0.15])); s.anchor('lift', on(() => [shift + X(q.c.lie), floorY() + 0.04, 0.05]));
  const flat = new THREE.Color(), dark = s.tone('#4a5056'), warm = s.tone('#d9892f');
  return {
    root,
    update(dt, t) {
      const span = X(q.x - q.ax), goal = -(span + 4.3) / 2; shift = shift === null || Math.abs(goal - shift) > 3 ? goal : shift + (goal - shift) * Math.min(1, dt * 1.2);
      const fy = floorY(); bed.position.y = fy; wall.scale.y = -fy; deepSea.position.y = 0; top.move(t);
      boat.position.set(shift + span, 0.006 * Math.sin(t * 1.3), 0); boat.rotation.set(0.012 * Math.sin(t * 0.9), q.yaw, 0.004 * Math.sin(t * 1.1));
      // Anchor: sits in the sand, or hangs on the chain.
      hook.root.position.set(shift, X(q.lift) + 0.07 - 0.04 * q.dug, 0.02); hook.pose(q.aweigh ? clamp(q.lift / 3, 0, 1) * 85 * DEG : 6 * DEG * q.dug + q.c.angle * (1 - q.dug), (0.15 + 0.85 * Math.max(q.dug, 0.3)) * 45 * DEG);
      const [rx, ry] = hook.ringAt(), pitch = LINK * 4 * BIG * 1.75, n = Math.min(N, Math.floor(q.L / pitch)), pt = (d) => { const [x, y] = q.aweigh ? [0, q.lift + d] : along(q.c, d); return [shift + X(x), fy + X(y) + 0.02, 0.02 + 0.1 * clamp(d / q.L, 0, 1) ** 4]; };
      const from = Math.min(q.L * 0.5, Math.max(rx, ry) * (BIG / 1)); // the links begin at the ring of the enlarged anchor
      let k = 0; for (let i = 0; i < n; i++) { const d = from + ((q.L - from) * (i + 0.5)) / n, A = pt(d - pitch / 2), B = pt(d + pitch / 2); layLink(links, k, A, B, i % 2, LINK * BIG * 1.75 / U); links.tint(k++, d < q.c.lie ? warm : flat.copy(dark)); } links.show(k); links.done();
      const drag = X(q.drag), shown = Math.min(5, drag); furrow.visible = shown > 0.02; furrow.scale.x = shown; furrow.position.set(shift - shown / 2, 0.002, 0.02);
      for (const m of stones) m.position.x = ((((m.userData.x - drag - 9) % 18) + 18) % 18) - 9;
      const [hx, hy] = hawse(), size = (N2) => 0.14 + Math.min(1.9, N2 / 1.6e5); push.set([hx + 0.9, 0.62, 0.1], [hx + 0.9 + size(q.F), 0.62, 0.1]); if (q.F < 2000) push.visible = false;
      const back = Math.min(q.left, q.hold); keep.set([shift - 0.12, fy + 0.12, 0.1], [shift - 0.12 - size(back + q.rub), fy + 0.12, 0.1]); if (q.aweigh || q.H < 2000) keep.visible = false;
      rubs.forEach((a, i) => { const x = q.c.lie * ((i + 0.7) / 6.4); a.set([shift + X(x), fy + 0.075, 0.09], [shift + X(x) - 0.2, fy + 0.075, 0.09]); if (q.c.lie < 25 || q.rub < 3000) a.visible = false; });
      gusts.forEach((a, i) => { const u = (t * (0.05 + p.wind * 0.012) + i * 0.21) % 1, x = -5.6 + u * 11, w = (0.12 + p.wind * 0.035) * Math.sin(Math.PI * u); a.set([x, 1.35 + (i % 3) * 0.22, -1 + i * 0.3], [x + w, 1.35 + (i % 3) * 0.22, -1 + i * 0.3]); if (p.wind < 0.5) a.visible = false; });
      lies.set(`${fmt(q.c.lie)} m of ${fmt(q.L)} m lie on the floor`);
    },
  };
}

// ---------- in the sand: 1 unit = 1.1 m ----------

function close(s, sea) {
  const { p, THREE } = s, root = s.add(s.group()), { q } = sea, wild = noise(s.rng(5)), rand = s.rng(12), M = 1 / 1.1;
  const F = 1.25, B = -1.35, low = -3.3;
  // Water behind, sand in front: solid at the back, like clear resin around the anchor.
  const back = s.textured(new THREE.PlaneGeometry(60, 18), s.paint(8, 128, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, s.c.dark ? '#2a6f88' : '#8fd0de'); g.addColorStop(0.6, s.c.dark ? '#174b63' : '#3f98b3'); g.addColorStop(1, s.c.dark ? '#103a4f' : '#2a7896'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }), { plain: true }); back.position.set(0, 4, -13); root.add(back);
  const field = s.surface(s.low ? 70 : 130, s.low ? 22 : 40, 30, 12, '#d8c08e', { tex: 'sand', texSize: 1.6, rough: 0.95 }); field.position.z = B - 6; root.add(field);
  root.add(s.mesh(new THREE.PlaneGeometry(30, -low).translate(0, low / 2, 0), '#c9ae7a', { at: [0, 0, B], tex: 'sand', texSize: 1.8, rough: 0.95, cast: false }));
  const lid = s.surface(s.low ? 90 : 170, 14, 30, F - B, '#dcc592', { opacity: 0.5, rough: 0.9, cast: false }); lid.position.z = (F + B) / 2; lid.renderOrder = 3; root.add(lid);
  const face = s.mesh(new THREE.PlaneGeometry(30, -low).translate(0, low / 2, 0), '#d6bd8a', { at: [0, 0, F], opacity: 0.24, plain: true, cast: false }); face.renderOrder = 4; root.add(face);
  root.add(s.box(30, 2.2, F - B, '#9c8562', { at: [0, low - 1.1, (F + B) / 2], tex: 'rock', texSize: 1.8, r: 0 }));
  const line = s.rope(60, '#f2e3bd', { r: 0.014, plain: true, cast: false }); root.add(line.bodies.mesh, line.joints.mesh);
  const bits = Array.from({ length: 20 }, (_, i) => { const m = i === 4 ? star(s) : i % 5 === 2 ? shell(s) : s.blob(rand.range(0.06, 0.2), ['rock', '#a7977d', '#c3b299'][i % 3], { bump: 0.3, seed: i + 1, seg: 3, squash: [1.25, 0.65, 1] }); m.userData = { x: rand.range(-9, 9), z: i === 4 ? -2.2 : rand.range(-6, -1.7) }; root.add(m); return m; });
  // Grains in the clear sand: they scroll past when the anchor drags.
  const GR = s.low ? 160 : 420, grains = s.many('ball', GR, '#a98a54', { r: 0.022, cast: false, seg: 1 }), seeds = Array.from({ length: GR }, () => [rand.range(-9, 9), rand.range(low + 0.1, -0.08), rand.range(B + 0.1, F - 0.05)]); root.add(grains.mesh);

  const hook = anchorModel(s); hook.root.scale.setScalar(M); root.add(hook.root);
  const links = s.many(linkShape(THREE, s.low), 46, 'iron', { rough: 0.5, metal: 0.55 }); root.add(links.mesh);
  const wedge = s.mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [2.4, 1], [-0.55, 1]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.9, bevelEnabled: false }).translate(0, 0, -0.95), 'orange', { opacity: 0.4, plain: true, cast: false }); wedge.renderOrder = 2; root.add(wedge);
  const pull = s.arrow('hot', { r: 0.075 }), sandPush = Array.from({ length: 5 }, () => { const a = s.arrow('good', { r: 0.045 }); root.add(a); return a; }); root.add(pull);
  const on = (f) => () => root.visible && f(); let ring = [0, 0, 0], tip = [0, 0, 0], flukeMid = [0, 0, 0], tilt = 0, sunk = 0, X0 = -1.6, scroll = 0;
  s.label('pull of the chain', on(() => pull.visible && pull.tip), { side: 'top', tone: 'hot' }); s.label('sand pushes back', on(() => sandPush[1].visible && [flukeMid[0] + 0.9, flukeMid[1] - 0.75, F]), { side: 'bottom', tone: 'good' });
  s.anchor('flukes', on(() => tip)); s.anchor('wedge', on(() => wedge.visible && [flukeMid[0] + 1.25, -0.25, F - 0.2])); s.anchor('ring', on(() => ring));
  const mound = (x, z) => 0.05 * (wild((x + scroll) * 0.8, z * 0.8, 3) - 0.5) + sunk * 0.26 * Math.exp(-(((x - X0 - 1.5) / 1.1) ** 2) - (z / 0.95) ** 2) - (x < X0 + 0.4 ? 1 : 0) * Math.min(1, q.drag / 4) * 0.2 * Math.exp(-((z / 0.75) ** 2)) * clamp((X0 + 0.4 - x) * 2, 0, 1);
  let was = '';
  return {
    root,
    update(dt) {
      const e = q.dug, up = q.aweigh ? clamp(q.lift / 2.5, 0, 1) : 0, want = e * e * (3 - 2 * e); sunk += (want - sunk) * Math.min(1, dt * 4); scroll = q.drag * M;
      tilt += ((q.aweigh ? 80 * DEG * Math.max(0.3, up) : 15 * DEG * sunk + q.c.angle * (0.9 - 0.5 * sunk)) - tilt) * Math.min(1, dt * 4);
      const crown = 0.34 - 1.95 * sunk + q.lift * M; hook.root.position.set(X0, crown, 0); hook.pose(tilt, (0.12 + 0.88 * Math.max(sunk, 0.25)) * 45 * DEG); hook.root.updateMatrixWorld(true);
      ring = hook.spot('ring'); tip = hook.spot('tip'); flukeMid = hook.spot('mid');
      // Chain: from the ring up to the surface of the sand, along it, then away towards the ship.
      const link = LINK * M * 1.3, pitch = link * 4, pts = [ring], add = (x, y) => pts.push([x, y, 0]);
      if (q.aweigh) add(ring[0] + 0.02, ring[1] + 14); else if (q.c.angle > 1 * DEG) add(ring[0] + 14 * Math.cos(q.c.angle), ring[1] + 14 * Math.sin(q.c.angle)); else {
        const y0 = link * 1.6, run = Math.max(0.3, (y0 - ring[1]) * 2.6), end = ring[0] + Math.max(run + 0.4, q.c.lie * M); if (ring[1] < y0) for (const u of [0.25, 0.5, 0.75, 1]) add(ring[0] + run * u, ring[1] + (y0 - ring[1]) * (1 - (1 - u) ** 2)); else add(ring[0] + 0.4, y0); add(end, y0); for (let i = 1; i < 7; i++) { const d = i * 2; add(end + d, y0 + ((d / M) ** 2 / (2 * q.c.a)) * M); }
      }
      let k = 0, seg = 0, done = 0, A = pts[0]; for (let i = 0; i < 46; i++) { let need = pitch, a = A; while (need > 0 && seg < pts.length - 1) { const b = pts[seg + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), rest = l; if (rest > need) { a = [a[0] + ((b[0] - a[0]) * need) / l, a[1] + ((b[1] - a[1]) * need) / l, 0]; need = 0; } else { need -= rest; a = b; seg++; } } if (need > 0) break; layLink(links, k++, A, a, i % 2, link); A = a; done += pitch; } links.show(k); links.done();
      const key = `${sunk.toFixed(3)}|${scroll.toFixed(2)}|${Math.min(4, q.drag).toFixed(1)}`; if (key !== was) { was = key; field.set((x, z) => mound(x, z + B - 6)); lid.set((x, z) => mound(x, z + (F + B) / 2)); line.set(Array.from({ length: 61 }, (_, i) => [-9 + i * 0.3, mound(-9 + i * 0.3, F) + 0.004, F + 0.004])); }
      const wrap = (x) => ((((x - scroll + 9) % 18) + 18) % 18) - 9; for (const m of bits) { const x = wrap(m.userData.x); m.position.set(x, mound(x, m.userData.z) + 0.02, m.userData.z); } seeds.forEach(([x, y, z], i) => grains.at(i, wrap(x), y, z, 1)); grains.done();
      wedge.visible = sunk > 0.12 && !q.aweigh; if (wedge.visible) { const h = Math.max(0.05, -tip[1]); wedge.position.set(tip[0], tip[1], 0); wedge.scale.set(h * 0.85, h, 1); }
      const f = (N2) => 0.25 + Math.min(2.4, N2 / 1.1e5), a = q.aweigh ? Math.PI / 2 : q.c.angle, P = [ring[0] + 0.55 * Math.cos(a), Math.max(ring[1], q.c.angle > 0.02 || q.aweigh ? ring[1] : 0.1) + 0.42, 0.25]; pull.set(P, [P[0] + f(q.left) * Math.cos(a), P[1] + f(q.left) * Math.sin(a), 0.25]); if (q.left < 1500 || q.aweigh) pull.visible = false;
      const each = Math.min(q.left, q.hold) / 5, base = hook.spot('root'); sandPush.forEach((g, i) => { const u = (i + 0.6) / 5, x = base[0] + (tip[0] - base[0]) * u, y = base[1] + (tip[1] - base[1]) * u, len = 0.12 + each / 5.5e4; g.set([x + 0.16 + len, y + 0.05 - 0.1, F - 0.3], [x + 0.14, y - 0.03, F - 0.3]); if (q.left < 6000 || sunk < 0.1 || q.aweigh || y > -0.1) g.visible = false; });
    },
  };
}

function star(s) { return s.sculpt([{ ball: [0, 0.03, 0], r: [0.1, 0.05, 0.1] }, ...[0, 1, 2, 3, 4].map((i) => ({ limb: [[0, 0.03, 0], [Math.cos(i * 1.2566) * 0.3, 0.01, Math.sin(i * 1.2566) * 0.3]], r: [0.075, 0.025], flat: [1, 0.6, 1] }))], '#d9713c', { cell: 0.02, melt: 0.05, tex: 'sand', texSize: 0.3 }); }
function shell(s) { const g = s.group(); for (let i = -4; i <= 4; i++) g.add(s.sculpt([{ limb: [[0, 0.02, 0], [0.17, 0.05, 0]], r: [0.012, 0.024] }], '#efe3cf', { cell: 0.012, melt: 0.01, rot: [0, i * 0.2, 0.15] })); return g; }

// ---------- anchor and chain ----------

/** Stockless ship's anchor in metres: the crown at the origin, the shank along +x. .pose(tilt, open): angle of the shank above the floor, angle of the flukes below the shank. */
function anchorModel(s) {
  const root = s.group(), body = s.group(), head = s.group(), paint = '#5a6067', look = { rough: 0.5, metal: 0.55 }; root.add(body); body.add(head);
  body.add(s.loft([{ at: [-0.12, 0, 0], r: [0.2, 0.17] }, { at: [0.5, 0, 0], r: [0.2, 0.17] }, { at: [2.6, 0, 0], r: [0.15, 0.12] }, { at: [2.95, 0, 0], r: [0.17, 0.11] }, { at: [3.08, 0, 0], r: [0.12, 0.09] }], paint, { power: 5, steps: 4, seg: 28, ...look }));
  // Crown and the two flukes: one piece of cast steel that turns on a pin.
  const fluke = (z) => [{ limb: [[-0.05, 0, z], [0.75, 0, z * 1.06], [1.45, 0, z], [2.02, 0, z * 0.86]], r: [0.3, 0.36, 0.26, 0.05], flat: [1, 0.4, 1], melt: 0.12 }, { limb: [[0.1, 0, z], [1.7, 0, z * 0.92]], r: [0.13, 0.05], melt: 0.08 }];
  head.add(s.sculpt([{ limb: [[-0.08, 0, -0.92], [-0.08, 0, 0.92]], r: [0.3, 0.3], flat: [0.85, 1.05, 1] }, { limb: [[-0.3, 0, -0.8], [-0.3, 0, 0.8]], r: [0.14, 0.14], flat: [0.7, 2.6, 1], melt: 0.16 }, ...fluke(0.66), ...fluke(-0.66), { limb: [[0, 0, 0], [1.3, 0, 0]], r: [0.24, 0.24], cut: true, melt: 0.03 }], paint, { cell: 0.05, melt: 0.1, ...look }));
  head.add(s.cyl(0.09, 0.7, '#7a8087', { rot: [Math.PI / 2, 0, 0], ...look }));
  body.add(s.tube([[2.92, 0, 0.17], [3.15, 0, 0.18], [3.36, 0, 0.12], [3.42, 0, 0], [3.36, 0, -0.12], [3.15, 0, -0.18], [2.92, 0, -0.17]], 0.055, paint, look), s.cyl(0.06, 0.46, '#7a8087', { at: [2.92, 0, 0], rot: [Math.PI / 2, 0, 0], ...look }));
  const put = (parent, at) => { const o = new s.THREE.Object3D(); o.position.set(...at); parent.add(o); return o; }, spots = { ring: put(body, [3.42, 0, 0]), tip: put(head, [2.0, 0, 0.58]), mid: put(head, [1.05, -0.1, 0.66]), root: put(head, [0.1, -0.1, 0.66]) }, v = new s.THREE.Vector3();
  let tilt = 0;
  return { root, pose(a, open) { tilt = a; body.rotation.z = a; head.rotation.z = -open; }, ringAt: () => [3.42 * Math.cos(tilt), 3.42 * Math.sin(tilt)], spot: (k) => spots[k].getWorldPosition(v).toArray() };
}

/** One stud link for a bar one unit thick: 6 long, 3.6 wide, lying along x. */
function linkShape(T, low) {
  const pts = [], n = low ? 5 : 8; for (const k of [1, -1]) for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (Math.PI * i) / n; pts.push(new T.Vector3(k * (1.2 + 1.3 * Math.cos(a)), k * 1.3 * Math.sin(a), 0)); }
  const loop = new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'centripetal'), low ? 18 : 40, 0.5, low ? 5 : 8, true), stud = new T.CylinderGeometry(0.34, 0.34, 2.2, low ? 5 : 8);
  for (const g of [loop, stud]) g.deleteAttribute('uv'); return T.mergeGeometries([loop, stud]);
}
let kit = null;
/** Puts link i between two points; every second one is turned on its edge. bar: thickness of the steel in scene units. */
function layLink(many, i, A, B, odd, bar) {
  const T = many.mesh.position.constructor; kit ??= { x: new T(), y: new T(), z: new T(), m: many.mesh.matrix.clone(), q: many.mesh.quaternion.clone() };
  const { x, y, z, m, q } = kit; x.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(); z.set(0, 0, 1); y.crossVectors(z, x).normalize(); z.crossVectors(x, y);
  if (odd) m.makeBasis(x, z, y.negate()); else m.makeBasis(x, y, z); q.setFromRotationMatrix(m); many.turn(i, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, bar, q);
}

/** Sea to the horizon with small waves that catch the light. */
function ocean(s, { w, d, z, amp }) {
  const mesh = s.surface(s.low ? 60 : 110, s.low ? 20 : 44, w, d, '#2b86a8', { opacity: 0.8, rough: 0.2, cast: false }), T = s.TSL; mesh.position.z = z; mesh.renderOrder = 3;
  if (!s.low) { const m = mesh.material = mesh.material.clone(), at = T.positionWorld, t = s.calm ? T.float(0) : T.time; let lean = T.vec2(0, 0); for (const [dx, dz, f, v, a] of [[0.9, 0.42, 5, 1.1, 0.5], [-0.5, 0.86, 9, 1.6, 0.35], [0.3, -0.95, 17, 2.2, 0.24], [-0.97, -0.22, 31, 2.9, 0.15]]) lean = lean.add(T.vec2(dx, dz).mul(T.cos(at.x.mul(dx).add(at.z.mul(dz)).mul(f).add(t.mul(v)).add(at.x.mul(0.8).add(at.z).sin())).mul(a))); const n = T.normalize(T.normalGeometry.add(T.vec3(lean.x, 0, lean.y).mul(0.1))); m.normalNode = T.transformNormalToView(n).mul(T.faceDirection); m.colorNode = T.materialColor.mul(T.float(1).add(lean.x.add(lean.y).mul(0.1))); }
  return { mesh, move(t) { mesh.set((x, y) => amp * (Math.sin(x * 2.1 + t * 1.4 + y) + 0.6 * Math.sin(y * 3.1 - x * 1.2 + t * 1.9))); } };
}

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones. */
function noise(rand) {
  const T = Array.from({ length: 1024 }, () => rand()), g = (a, b) => T[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { h += k * one(x + i * 7.3, y - i * 3.1); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}

// ---------- rope around a bollard: 1 unit = 1 m ----------

function quay(s) {
  const { p, THREE } = s, root = s.add(s.group());
  const top = ocean(s, { w: 360, d: 300, z: -152, amp: 0.05 }); top.mesh.position.y = -2.2; top.mesh.material.opacity = 1; root.add(top.mesh);
  // The quay: large stones at the edge, concrete behind, a rubber fender, a ring and a ladder.
  root.add(s.box(26, 0.7, 7, 'concrete', { at: [0, -0.35, 3.1], r: 0.03, texSize: 1.6 }), s.box(26, 4, 6.8, '#8b8478', { at: [0, -2.7, 3.1], tex: 'stone', texSize: 1.8, r: 0 }));
  for (let i = -6; i < 7; i++) root.add(s.box(1.96, 0.24, 0.72, '#b7afa1', { at: [i * 2 + 0.3, -0.115, -0.72], tex: 'stone', texSize: 1.3, r: 0.035 }));
  for (const x of [-5.2, 5.4]) { root.add(s.ring(0.42, 0.2, 'black', { at: [x, -1.0, -1.2], rot: [0, 0, 0], rough: 0.95 }), s.tube([[x, -0.6, -1.18], [x, -0.1, -1.12], [x, 0.05, -0.8]], 0.03, 'iron')); }
  // Bollard of cast iron and, in its place, the drum of a capstan that a motor turns.
  const iron = '#3c4146', post = s.group(s.lathe([[0.5, 0], [0.5, 0.05], [0.4, 0.09], [0.31, 0.16], [0.28, 0.24], [0.27, 0.95], [0.29, 1.05], [0.37, 1.13], [0.41, 1.19], [0.39, 1.26], [0.28, 1.3], [0, 1.32]], iron, { rough: 0.42, metal: 0.6, seg: 64 })); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; post.add(s.cyl(0.032, 0.05, '#777d83', { at: [Math.cos(a) * 0.44, 0.075, Math.sin(a) * 0.44], seg: 6, rough: 0.5, metal: 0.6 })); } root.add(post);
  const cap = s.group(), turning = s.group(s.lathe([[0.36, 0.14], [0.38, 0.17], [0.3, 0.24], [0.27, 0.34], [0.27, 0.92], [0.3, 1.02], [0.4, 1.1], [0.42, 1.16], [0.4, 1.2], [0, 1.22]], '#c9862c', { rough: 0.45, metal: 0.2, seg: 64 })); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; turning.add(s.box(0.24, 0.018, 0.05, '#e6d6b0', { at: [Math.cos(a) * 0.24, 1.215, Math.sin(a) * 0.24], rot: [0, -a, 0] })); } cap.add(turning, s.cyl(0.48, 0.14, '#4c5257', { at: [0, 0.07, 0], rough: 0.5 }), s.box(0.34, 0.2, 0.3, '#4c5257', { at: [0.55, 0.1, 0.34], r: 0.03 })); root.add(cap);

  const boat = ship(s, { l: 92, hull: 'red', seed: 5 }); boat.rotation.y = -2.2; root.add(boat);
  const man = person(s, { h: 1.76, shirt: 'orange', sleeves: 'long', trousers: '#33415c', hairstyle: 'short' }); man.position.set(-1.95, 0, 1.05); man.rotation.y = Math.PI / 2 + 0.5; root.add(man);
  const helmet = s.lathe([[0.15, 0], [0.145, 0.02], [0.118, 0.03], [0.115, 0.08], [0.08, 0.13], [0, 0.15]], 'yellow', { rough: 0.4 }); helmet.position.set(0, 0.155, 0.0); man.joints.head.add(helmet);
  man.pose({ lArm: [-1.02, 0, 0.1], rArm: [-1.0, 0, -0.1], lFore: [-0.62, 0, 0], rFore: [-0.55, 0, 0], body: [-0.08, 0, 0], lLeg: [-0.3, 0, 0], rLeg: [0.28, 0, 0], lShin: [0.12, 0, 0], rShin: [0.1, 0, 0] });

  root.updateMatrixWorld(true); const grab = ['lFore', 'rFore'].map((k) => man.joints[k].localToWorld(new THREE.Vector3(0, -0.29 * 1.76 / 1.7, 0.02)).toArray());
  const R = 0.27 + 0.034, PER = s.low ? 16 : 30, MAX = 8.5 * PER + 60, rope = s.rope(MAX, 'sand', { r: 0.034, rough: 0.9 }); root.add(rope.bodies.mesh, rope.joints.mesh);
  const coil = s.group(); for (let i = 0; i < 3; i++) coil.add(s.ring(0.42 - i * 0.03, 0.036, '#dcc79c', { at: [0, 0.04 + i * 0.065, 0], rot: [Math.PI / 2, 0, i], rough: 0.9 }), s.ring(0.33 - i * 0.02, 0.036, '#d4bd8f', { at: [0, 0.036, 0], rot: [Math.PI / 2, 0, i], rough: 0.9 })); coil.position.set(-2.75, 0, 1.6); root.add(coil);
  const load = s.arrow('hot', { r: 0.055 }), hand = s.arrow('good', { r: 0.045 }), rubs = Array.from({ length: 17 }, () => { const a = s.arrow('good', { r: 0.014 }); root.add(a); return a; }); root.add(load, hand);
  const on = (f) => () => root.visible && f(), hot = s.tone('red'), pale = s.tone('#e8d5a8'), mark = s.tone('blue'), mix = new THREE.Color();
  const tagL = s.label('', on(() => load.tip), { side: 'top', tone: 'hot' }), tagH = s.label('', on(() => hand.visible && hand.tip), { side: 'top', tone: 'good' });
  let path = [], first = 0, last = 0, out = 0, v = 0, clock = 1, run = 0, spun = 0, state = '';
  // Where the rope leaves the drum: towards the ship on one side, towards the hands on the other.
  const wind = () => {
    const n = p.turns * TAU, yL = 0.42, dir = -1.05, pitch = 0.074, hands = grab[0][0] > grab[1][0] ? grab[0] : grab[1], rear = hands === grab[0] ? grab[1] : grab[0]; path = []; const steps = Math.max(1, Math.ceil(p.turns * PER)), a0 = dir + Math.PI / 2; post.visible = !p.drum; cap.visible = p.drum;
    const P = (u) => { const a = a0 - u * n - 0; return [Math.cos(a) * R, yL + (u * n * pitch) / TAU, Math.sin(a) * R]; };
    const A = P(0), far = [9.6, 3.1, -28]; for (let i = 0; i <= 14; i++) { const u = (1 - i / 14) ** 2; path.push([A[0] + (far[0] - A[0]) * u, A[1] + (far[1] - A[1]) * u - 1.1 * u * (1 - u), A[2] + (far[2] - A[2]) * u]); } first = path.length - 1;
    if (p.turns > 0) for (let i = 1; i <= steps; i++) path.push(P(i / steps)); last = path.length - 1;
    const E = path[last], bulge = Math.hypot(E[0] - hands[0], E[2] - hands[2]) < 1.55 ? 0 : 0.35; for (let i = 1; i <= 14; i++) { const u = i / 14, m = Math.sin(Math.PI * u) * bulge, side = E[0] > 0 && E[2] < 0.1 ? -1 : 1; path.push([E[0] + (hands[0] - E[0]) * u, E[1] + (hands[1] - E[1]) * u - 0.05 * Math.sin(Math.PI * u), E[2] + (hands[2] - E[2]) * u + m * side]); }
    const tail = [rear, [rear[0] - 0.22, rear[1] - 0.35, rear[2] + 0.2], [-2.2, 0.2, 1.75], [-2.45, 0.05, 1.7]]; const c = new THREE.CatmullRomCurve3([hands, ...tail].map((q) => new THREE.Vector3(...q))); for (let i = 1; i <= 12; i++) path.push(c.getPoint(i / 12).toArray()); rope.set(path); clock = 1;
  };
  s.anchor('wraps', on(() => [0.02, 0.42 + p.turns * 0.037, R + 0.04])); s.anchor('hands', on(() => grab[0])); s.anchor('load', on(() => { const a = path[Math.max(0, first - 9)], b = path[Math.max(0, first - 10)]; return a.map((v, i) => (v + b[i]) / 2); })); s.anchor('ship2', on(() => [boat.position.x - 26, 2.2, boat.position.z + 34])); s.anchor('drum', on(() => [0.1, 1.22, 0.2]));
  return {
    root, wind, start() { out = v = 0; wind(); },
    update(dt, t) {
      const T1 = p.pull * 1000, k = Math.exp(p.grip * p.turns * TAU), need = T1 / k, slips = need > HAND, held = Math.min(need, HAND);
      // The ship has about 5000 tonnes; time runs ten times faster. A turning drum winds the rope in as long as it does not slip.
      const goal = slips ? 0 : p.drum ? -0.25 : 0; if (slips) v = Math.min(1.2, v + ((T1 - HAND * k) / 5e6) * dt * 10 + (v < 0 ? dt : 0)); else v += (goal - v) * Math.min(1, dt * 3);
      out = clamp(out + v * dt, -5, 14); if ((out <= -5 && v < 0) || (out >= 14 && v > 0)) v = 0; run += v * dt * 1.6; if (p.drum) { spun -= dt * 0.9; turning.rotation.y = spun; }
      top.move(t); boat.position.set(36 + out * 0.6, -2.2 + 0.08 * Math.sin(t * 0.7), -64 - out * 1.5); boat.rotation.x = 0.008 * Math.sin(t * 0.6);
      const n = path.length - 1; for (let i = 0; i <= n; i++) { const u = clamp((i - first) / Math.max(1, last - first), 0, 1), T = Math.exp(-p.grip * p.turns * TAU * u), stripe = (((i + run * 14) % 22) + 22) % 22 < 2; mix.copy(pale).lerp(hot, Math.min(1, 1.15 * Math.sqrt(T))); if (stripe) mix.lerp(mark, 0.75); if (i < n) rope.bodies.tint(i, mix); rope.joints.tint(i, mix); }
      const L0 = path[Math.max(0, first - 4)], L1 = path[Math.max(0, first - 7)], dx = L1[0] - L0[0], dy = L1[1] - L0[1], dz = L1[2] - L0[2], l = Math.hypot(dx, dy, dz) || 1, len = 0.5 + p.pull / 160; load.set([L0[0], L0[1] + 0.16, L0[2]], [L0[0] + (dx / l) * len, L0[1] + 0.16 + (dy / l) * len, L0[2] + (dz / l) * len]);
      const h = 0.12 + (held / HAND) * 0.55; hand.set([grab[0][0] + 0.12, grab[0][1] + 0.17, grab[0][2] - 0.08], [grab[0][0] + 0.12 - h * 0.86, grab[0][1] + 0.17, grab[0][2] - 0.08 + h * 0.5]); tagL.set(`${fmt(p.pull)} kN`); tagH.set(slips ? 'more than a hand can hold' : `${fmt(need)} N`);
      rubs.forEach((a, i) => { const u = (i + 0.5) / 17, q = path[first + Math.round(u * (last - first))], c = Math.exp(-p.grip * p.turns * TAU * u), r = Math.hypot(q[0], q[2]) || 1, w = 0.05 + 0.3 * Math.sqrt(c); a.set([(q[0] / r) * (r + 0.07 + w), q[1], (q[2] / r) * (r + 0.07 + w)], [(q[0] / r) * (r + 0.05), q[1], (q[2] / r) * (r + 0.05)]); if (p.turns < 0.5) a.visible = false; });
      state = slips ? (p.drum ? 'The rope slips on the drum' : 'The rope runs out: the ship drifts away') : p.drum ? (out <= -5 ? 'The ship is alongside' : 'The motor pulls the ship in') : 'One hand holds the ship';
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', `${fmt(p.pull)} kN, like ${fmt(p.pull / 9.81, 1)} tonnes`); s.read('b', `${fmt(100 * (1 - 1 / k), k > 30 ? 1 : 0)} %, by ${fmt(p.turns, 1)} turns`); s.read('c', need > 10000 ? `${fmt(need / 1000)} kN` : `${fmt(need)} N`); s.read('d', `${HAND} N, like 31 kg`); s.read('e', state);
    },
    chart(ctx, w, h, c) {
      const X = 58, W2 = w - 72, H = h - 34, n = 9, bw = Math.min(46, (W2 / n) * 0.62); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X, 10 + H + 0.5); ctx.lineTo(X + W2, 10 + H + 0.5); ctx.stroke(); label(ctx, `${fmt(p.pull)} kN`, X - 6, 22, { color: c.muted, size: 11, align: 'right' });
      for (let i = 0; i < n; i++) { const T = p.pull * Math.exp(-p.grip * i * TAU), hh = (T / p.pull) * (H - 14), x = X + (W2 * (i + 0.5)) / n, on2 = i <= p.turns, small = W2 / n < 40 ? 9 : 11; ctx.globalAlpha = on2 ? 1 : 0.28; ctx.fillStyle = T * 1000 <= HAND ? c.good : c.hot; ctx.fillRect(x - bw / 2, 10 + H - Math.max(1.5, hh), bw, Math.max(1.5, hh)); ctx.globalAlpha = on2 ? 1 : 0.5; label(ctx, T >= 1 ? `${fmt(T, T < 10 ? 1 : 0)} kN` : `${fmt(T * 1000)} N`, x, 10 + H - Math.max(1.5, hh) - 5, { color: c.ink, size: small, align: 'center' }); ctx.globalAlpha = 1; label(ctx, `${i}`, x, h - 10, { color: c.muted, size: 11, align: 'center' }); }
      label(ctx, 'pull left in the rope after this many turns', w - 14, 20, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
