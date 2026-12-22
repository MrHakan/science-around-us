// Immunity in three scenes: an outbreak in a town of 196 people, a feverish body with its thermostat,
// and the many cold viruses that old antibodies do not recognise.
import { fmt, clamp, lerp, plot } from '../kit.js';
import { person, house, tree } from '../sim/props.js';

const ramp = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

export default {
  id: 'immunity',
  label: 'A small town with many figures: a few sick ones pass germs on, and vaccinated people stop them',
  shadow: 8,
  views: {
    home: { from: [0.5, 5, 7.2], at: [0, 0.35, 0.1] },
    street: { from: [0.4, 2.2, 4], at: [0.1, 0.25, 0.3] },
    fever: { from: [0.1, 2.7, 7.6], at: [-0.12, 1.7, 0] },
    head: { from: [-0.5, 2.8, 4.4], at: [-0.75, 2.3, 0] },
    blood: { from: [2, 2.3, 4.6], at: [1.9, 1.65, 0] },
    cold: { from: [-0.05, 2.5, 8.1], at: [-0.15, 1.65, 0] },
    wall: { from: [-1.6, 2, 5], at: [-1.75, 1.75, 0] },
    dock: { from: [1.9, 2.2, 5], at: [1.75, 1.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'town', options: [{ value: 'town', label: 'A town', view: 'home' }, { value: 'fever', label: 'Fever', view: 'fever' }, { value: 'cold', label: 'Colds', view: 'cold' }] },
    vacc: { label: 'Vaccinated', min: 0, max: 95, step: 1, value: 0, unit: '%', when: (p) => p.mode === 'town' },
    r0: { label: 'One sick person infects up to', min: 1, max: 16, step: 0.5, value: 3, digits: 1, when: (p) => p.mode === 'town' },
    day: { label: 'Days since the first case', min: 0, max: 60, step: 0.1, value: 0, digits: 0, when: (p) => p.mode === 'town' },
    hour: { label: 'Hours since the infection woke up', min: 0, max: 24, step: 0.05, value: 0, digits: 0, when: (p) => p.mode === 'fever' },
    pill: { label: 'Fever medicine at hour 10', value: false, when: (p) => p.mode === 'fever' },
    age: { label: 'Age of the person', min: 0, max: 80, step: 1, value: 5, digits: 0, when: (p) => p.mode === 'cold' },
    type: { label: 'The virus that arrives', value: 'new', options: [{ value: 'new', label: 'A new type' }, { value: 'old', label: 'The type from last time' }], when: (p) => p.mode === 'cold' },
  },
  actions: { play: { label: 'Play', primary: true }, enough: 'Vaccinate just enough', measles: 'As catching as measles', start: 'Start again' },
  readouts: { a: 'Now', b: 'Detail', c: 'Result' },
  chart: { height: 120, label: 'Sick people per day, body temperature per hour, or types of cold virus met per year of life' },
  notes: {
    zero: { title: 'The first case', text: 'Red figures are sick for about five days. Each germ you see flying is a contact close enough to infect.' },
    small: { title: 'Too young for the vaccine', text: 'The small figures can never be vaccinated here. Only the others around them can keep the germ away.' },
    stat: { title: 'The thermostat', text: 'A tiny region deep in the brain. It compares the warmth of the blood with a target.' },
    types: { title: 'Each ball is another type', text: 'More than 160 types of rhinovirus are known, and they cause only about half of all colds.' },
    ypsi: { title: 'Antibodies', text: 'Proteins shaped like a Y. Their two tips fit only the shape they were made for.' },
  },
  anchors: ['blocked', 'spared', 'wave', 'shiver', 'mercury', 'target', 'white', 'germ', 'sweat', 'known', 'virus', 'cell'],

  build(s) {
    const { p } = s; s.ground(-0.02); const scenes = { town: town(s), fever: fever(s), cold: cold(s) }, RUN = { town: ['day', 60, 3.4], fever: ['hour', 24, 2], cold: ['age', 80, 9] }; let tick = 1, playing = false, mine = false; const moved = () => { if (!mine) playing = false; }, again = () => { if (!mine) scenes.town.solve(); };
    const play = () => { const [k, end] = RUN[p.mode]; if (p[k] >= end - 0.01) s.set(k, 0); playing = true; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; playing = false; tick = 1; }, vacc: again, r0: again, day: moved, hour: moved, age: moved },
      act: { play, enough() { if (p.mode !== 'town') s.set('mode', 'town'); s.set('vacc', Math.min(95, Math.ceil((1 - 1 / p.r0) * 100) + 5)); s.set('day', 0); play(); }, measles() { if (p.mode !== 'town') s.set('mode', 'town'); s.set('r0', 15); s.set('day', 0); play(); }, start() { s.set(RUN[p.mode][0], 0); playing = false; } },
      update(dt, t) { if (playing) { const [k, end, v] = RUN[p.mode], x = Math.min(end, p[k] + dt * v); mine = true; s.set(k, x); mine = false; if (x >= end) playing = false; } const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); } },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. an outbreak in a town ----------

/** Works out a whole outbreak at once: who meets whom, who gets infected and on which day. */
export function outbreak(rng, r0, share, NX = 14) {
  const N = NX * NX, r = rng(9), SMALL = 10, first = 6 * NX + 7, small = new Set(); while (small.size < SMALL) { const i = r.int(0, N - 1); if (i !== first) small.add(i); }
  const order = Array.from({ length: N }, (_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).filter((i) => !small.has(i) && i !== first), vacc = new Uint8Array(N); for (const i of order.slice(0, Math.min(order.length, Math.round((share / 100) * N)))) vacc[i] = 1;
  const meet = Array.from({ length: N }, (_, i) => { const x = i % NX, y = Math.floor(i / NX), g = 0.55 + 0.9 * r(), u = r(); return { n: i === first ? Math.max(1, Math.round(r0)) : Math.floor(r0 * g + u), list: Array.from({ length: 26 }, () => { let j = i; while (j === i) { if (r() < 0.4) { const a = x + r.int(-3, 3), b = y + r.int(-3, 3); if (a >= 0 && a < NX && b >= 0 && b < NX) j = b * NX + a; } else j = r.int(0, N - 1); } return [j, 1 + 4 * r()]; }) }; });
  const when = new Float32Array(N).fill(1e9), events = [], todo = [[0, first]]; when[first] = 0; while (todo.length) { let m = 0; for (let k = 1; k < todo.length; k++) if (todo[k][0] < todo[m][0]) m = k; const [t, i, from] = todo.splice(m, 1)[0]; if (from !== undefined) { const hit = when[i] > 1e8 && !vacc[i]; events.push({ t, from, to: i, hit, shield: Boolean(vacc[i]) }); if (!hit) continue; when[i] = t; } const { n, list } = meet[i]; for (const [j, d] of list.slice(0, n)) todo.push([t + d, j, i]); }
  return { N, NX, first, small, vacc, when, events };
}

function town(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, GAP = 0.42, SICK = 5; let o = null, curve = [], total = [], peak = 0, done = 0, spared = 0;
  root.add(s.box(6.5, 0.06, 6.5, s.tone('grass').lerp(s.tone('white'), 0.45), { r: 0.03, at: [0, 0.0, 0] })); for (const [x, z, k] of [[-3.75, -2.4, 0], [-3.75, -0.4, 1], [3.75, -2.2, 2], [3.75, -0.2, 3], [-1.7, -3.9, 4], [0.3, -3.9, 5], [2.2, -3.9, 6]]) { const h = house(s, { w: 1.05, h: 0.7, d: 0.8, roof: k % 2 ? 'brick' : 'brown' }); h.position.set(x, 0, z); if (Math.abs(x) > 3) h.rotation.y = -Math.sign(x) * 0.9; root.add(h); } for (const [x, z, k] of [[-3.7, 1.4, 1], [3.7, 1.5, 2], [-2.9, -3.7, 3], [3.4, -3.5, 4]]) { const g = tree(s, { h: 1.1, seed: k }); g.position.set(x, 0, z); root.add(g); }
  const N = 196, bodies = s.many(new T.CapsuleGeometry(0.075, 0.13, 5, 12), N, 'white'), heads = s.many('ball', N, 'white', { r: 0.066, seg: 2 }), M = 150, germs = s.many(new T.IcosahedronGeometry(0.036, 0), M, 'red', { cast: false }), domes = s.many(new T.TorusGeometry(0.115, 0.014, 8, 26), N, 'green', { cast: false }), flat = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0)), id = new T.Quaternion(); root.add(bodies.mesh, heads.mesh, germs.mesh, domes.mesh);
  const C = { risk: s.tone('sand').lerp(s.tone('white'), 0.35), sick: s.tone('red'), well: s.tone('blue'), vacc: s.tone('green') }, skin = s.tone('skin'), place = (i) => [((i % 14) - 6.5) * GAP + 0.07 * Math.sin(i * 7.3), (Math.floor(i / 14) - 6.5) * GAP + 0.07 * Math.cos(i * 5.1)], at = { zero: [0, 0.5, 0], small: [0, 0.4, 0], blocked: [0, 0.4, 0], spared: [0, 0.4, 0], wave: [0, 0.4, 0] };
  const solve = () => { o = outbreak(s.rng, p.r0, p.vacc); curve = []; total = []; peak = 0; for (let d = 0; d <= 60; d += 0.5) { let a = 0, b = 0; for (let i = 0; i < N; i++) { if (o.when[i] <= d) { b++; if (o.when[i] > d - SICK) a++; } } curve.push([d, a]); total.push(b); peak = Math.max(peak, a); } done = total.at(-1); spared = 0; let near = 1e9, a = 1e9, b = 1e9; for (let i = 0; i < N; i++) { const [x, z] = place(i); if (!o.vacc[i] && o.when[i] > 1e8) { spared++; const d = Math.hypot(x - 0.6, z - 1.2); if (d < near) { near = d; at.spared = [x, 0.42, z]; } } if (o.small.has(i)) { const d = Math.hypot(x - 0.1, z - 0.35) + (o.when[i] < 1e8 ? 9 : 0); if (d < a) { a = d; at.small = [x, 0.3, z]; } } if (o.vacc[i]) { const d = Math.hypot(x - 0.3, z - 0.3); if (d < b) { b = d; at.blocked = [x, 0.42, z]; } } } const [x, z] = place(o.first); at.zero = [x, 0.44, z]; }; solve();
  s.anchor('zero', () => root.visible && at.zero); s.anchor('small', () => root.visible && at.small); s.anchor('blocked', () => root.visible && p.vacc > 0 && at.blocked); s.anchor('spared', () => root.visible && spared > 0 && at.spared); s.anchor('wave', () => root.visible && at.wave);
  return {
    root, solve,
    update(dt, t) {
      const d = p.day; let near = 1e9; for (let i = 0; i < N; i++) { const [x, z] = place(i), k = o.small.has(i) ? 0.66 : 1, w = o.when[i], sick = w <= d && w > d - SICK, state = o.vacc[i] ? 'vacc' : w > d ? 'risk' : sick ? 'sick' : 'well', sway = sick ? 0.012 * Math.sin(t * 6 + i) : 0; bodies.turn(i, x + sway, 0.03 + 0.14 * k, z, k, id).tint(i, C[state]); heads.at(i, x + sway * 2, 0.03 + 0.335 * k, z, k).tint(i, sick ? C.sick : skin); if (o.vacc[i]) domes.turn(i, x, 0.05, z, 1, flat); else domes.hide(i); if (sick && z > -0.5) { const q = Math.hypot(x - 0.4, z - 1); if (q < near) { near = q; at.wave = [x, 0.42, z]; } } } bodies.done(); heads.done(); domes.done();
      let n = 0; for (const e of o.events) { const k = (d - e.t) / 0.9 + 1; if (k <= 0 || k >= (e.shield ? 1.35 : 1) || n >= M) continue; const [x0, z0] = place(e.from), [x1, z1] = place(e.to), q = Math.min(k, 1), far = Math.hypot(x1 - x0, z1 - z0), up = k > 1 ? 0.6 * (k - 1) : 0; germs.at(n, lerp(x0, x1, q) - (k > 1 ? (x1 - x0) * 0.3 * (k - 1) : 0), 0.3 + (0.35 + far * 0.22) * Math.sin(Math.PI * q) + up, lerp(z0, z1, q) - (k > 1 ? (z1 - z0) * 0.3 * (k - 1) : 0), k > 1 ? 1 - (k - 1) * 2.6 : 1).tint(n++, s.tone(k > 1 ? 'grey' : 'red')); } for (let i = n; i < M; i++) germs.hide(i); germs.done();
    },
    read() { const i = Math.min(curve.length - 1, Math.round(p.day * 2)); s.read('a', `Day ${fmt(p.day, 0)}: ${curve[i][1]} sick, ${total[i]} infected so far`); s.read('b', `Each case infects ${fmt(p.r0 * (1 - p.vacc / 100), 1)} others at the start`); s.read('c', p.day < 45 ? `${Math.round(p.vacc * 1.96)} of 196 people are vaccinated` : `${done} infected, ${spared} spared without a vaccine`); },
    chart(ctx, w, h, c) { plot(ctx, { x: 44, y: 10, w: w - 60, h: h - 42, series: [{ data: curve, color: c.muted, dash: [3, 4] }, { data: curve.filter(([d]) => d <= p.day), color: c.bad || c.hot }], xmin: 0, xmax: 60, ymin: 0, ymax: Math.max(20, Math.ceil(peak / 20) * 20), xlabel: 'days', ylabel: 'sick', c }); },
  };
}

// ---------- 2. fever ----------

const goalAt = (h, pill) => { const up = 2.4 * ramp(h, 2.5, 4.5) * (1 - ramp(h, 17, 18.5)); return 37 + up * (pill ? 1 - 0.8 * ramp(h, 10.3, 11.3) * (1 - ramp(h, 14.5, 16)) : 1); };
const course = (pill) => { const out = [[0, 37, 37, 5]]; let T = 37, g = 5; for (let i = 1; i <= 240; i++) { const h = i / 10, a = goalAt(h, pill); T += clamp((a - T) * 0.9, -0.75, 0.62) * 0.1; const warm = Math.max(0, T - 37); g *= Math.exp(0.1 * (0.3 * (1 - 0.3 * warm) * (1 - g / 90) - 0.55 * ramp(h, 9, 19) * (0.8 + 0.18 * warm))); out.push([h, a, T, Math.max(0, g)]); } return out; };

function fever(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, rand = s.rng(4), runs = [course(false), course(true)], now = () => { const c = runs[p.pill ? 1 : 0], x = clamp(p.hour, 0, 24) * 10, i = Math.min(239, Math.floor(x)), k = x - i; return c[i].map((v, j) => lerp(v, c[i + 1][j], k)); };
  root.add(s.box(2.3, 0.62, 1.5, 'wood', { r: 0.05, at: [-0.75, 0.31, -0.35] }), s.box(2.2, 0.26, 1.45, 'white', { r: 0.1, at: [-0.75, 0.74, -0.35] })); const me = person(s, { h: 3.05, shirt: 'teal', trousers: '#46506a' }), paint = me.looks.skin.clone(); me.traverse((m) => { if (m.isMesh && m.material === me.looks.skin) m.material = paint; }); me.pose({ lLeg: [-1.45, 0, 0.05], rLeg: [-1.45, 0, -0.05], lShin: [1.45, 0, 0], rShin: [1.45, 0, 0], lArm: [-0.35, 0, 0.12], rArm: [-0.35, 0, -0.12], lFore: [-0.95, 0, -0.45], rFore: [-0.95, 0, 0.45] }); me.position.set(-0.75, -0.62, -0.1); root.add(me); const HEAD = new T.Vector3(-0.75, 2.33, 0.0);
  const glow = s.glow('orange', 0.8, { opacity: 0.9 }), core = s.ball(0.06, 'orange', { plain: true }); core.position.copy(HEAD).add(new T.Vector3(0, 0.12, 0.24)); glow.position.copy(core.position); core.material.depthTest = false; core.renderOrder = 20; root.add(core, glow);
  // A tall thermometer: the red column is the body, the ring is the target the brain has set.
  const TX = -2.75, LOW = 0.55, UP = 3.15, Yt = (v) => lerp(LOW, UP, (v - 36) / 4.5), column = s.cyl(0.075, 1, 'red', { at: [TX, 1, 0.02] }), ring = s.ring(0.21, 0.035, 'orange', { rot: [Math.PI / 2, 0, 0] }); root.add(s.capsule(0.14, UP - LOW + 0.2, 'glass', { opacity: 0.28, cast: false, at: [TX, (LOW + UP) / 2, 0] }), s.ball(0.24, 'red', { at: [TX, 0.32, 0] }), column, ring); for (let i = 0; i <= 4; i++) { root.add(s.box(0.12, 0.012, 0.012, 'ink', { at: [TX - 0.22, Yt(36 + i), 0.08], cast: false })); s.label(`${36 + i} °C`, () => root.visible && [TX - 0.3, Yt(36 + i), 0.08], { side: 'left', plain: true }); }
  // A drop of blood, enlarged.
  const B = new T.Vector3(1.95, 1.7, 0), R = 1.12, drop = s.ball(R, 'pink', { opacity: 0.2, cast: false, seg: 48, at: B.toArray() }); drop.renderOrder = 7; root.add(drop, s.cyl(0.5, 0.42, 'stone', { top: 0.32, at: [B.x, 0.35, 0] })); const G = 64, germs = s.many(new T.CapsuleGeometry(0.035, 0.09, 4, 8), G, 'green', { cast: false }), inside = () => { let v; do v = new T.Vector3(rand.range(-1, 1), rand.range(-1, 1), rand.range(-0.8, 0.8)); while (v.length() > 0.85); return v.multiplyScalar(R); }, Q = Array.from({ length: G }, () => ({ v: inside(), w: rand() * 6, q: new T.Quaternion().setFromEuler(new T.Euler(rand() * 3, rand() * 3, rand() * 3)) })), eaters = Array.from({ length: 4 }, (_, i) => { const m = s.blob(0.2, 'white', { bump: 0.22, seed: i + 3, seg: 24 }); m.v = inside(); m.goal = i; root.add(m); return m; }); root.add(germs.mesh);
  const MN = 26, mail = s.many('ball', MN, 'violet', { r: 0.035, seg: 1, plain: true }), sweat = s.many('ball', 16, 'water', { r: 0.035, seg: 2, rough: 0.15 }), S = Array.from({ length: 16 }, (_, i) => ({ a: rand.range(-1.2, 1.2), y: rand(), v: rand.range(0.12, 0.3), k: i })); root.add(mail.mesh, sweat.mesh); const at = { germ: [2, 2, 1], white: [2, 1.5, 1], tip: [TX + 0.1, 1, 0.2], ring: [TX + 0.2, 1, 0.1] }; let v = now();
  s.label('target', () => root.visible && [TX + 0.26, Yt(v[1]), 0.05], { side: 'right', plain: true }); s.label('a drop of blood, enlarged', () => root.visible && [B.x, 0.5, 0.6], { side: 'bottom', plain: true });
  s.anchor('stat', () => root.visible && [core.position.x + 0.08, core.position.y, core.position.z + 0.05]); s.anchor('shiver', () => root.visible && [-0.4, 1.65, 0.25]); s.anchor('mercury', () => root.visible && at.tip); s.anchor('target', () => root.visible && at.ring); s.anchor('white', () => root.visible && at.white); s.anchor('germ', () => root.visible && at.germ); s.anchor('sweat', () => root.visible && [-0.64, 2.38, 0.24]);
  return {
    root,
    update(dt, t) {
      v = now(); const [h, goal, body, count] = v, cold = clamp((goal - body - 0.12) / 0.5, 0, 1), hot = clamp((body - goal - 0.12) / 0.5, 0, 1), warm = clamp((body - 37) / 2.4, 0, 1), top = Yt(body), base = 0.4; column.scale.y = top - base; column.position.y = (top + base) / 2; ring.position.set(TX, Yt(goal), 0); at.tip = [TX + 0.08, top - 0.03, 0.12]; at.ring = [TX + 0.22, Yt(goal), 0.06];
      me.position.x = -0.75 + 0.014 * cold * Math.sin(t * 47); me.position.z = -0.1 + 0.01 * cold * Math.sin(t * 53 + 1); me.joints.lArm.rotation.z = 0.12 - 0.25 * cold; me.joints.rArm.rotation.z = -0.12 + 0.25 * cold; me.joints.head.rotation.x = 0.1 + 0.16 * warm; paint.color.copy(s.tone('skin')).lerp(s.tone('white'), 0.35 * cold).lerp(s.tone('red'), 0.34 * warm * (1 - 0.7 * cold)); const beat = 0.5 + 0.5 * Math.sin(t * 3), push = ramp(h, 2, 4) * (1 - ramp(h, 16.5, 18)); glow.material.opacity = 0.25 + 0.6 * push * beat; glow.scale.setScalar(0.45 + 0.4 * push);
      const n = Math.round(Math.min(G, count)); Q.forEach((g, i) => { if (i >= n) { germs.hide(i); return; } g.v.x += 0.0025 * Math.sin(t * 0.9 + g.w); g.v.y += 0.0025 * Math.cos(t * 0.7 + g.w * 2); if (g.v.length() > R * 0.86) g.v.multiplyScalar(0.985); germs.turn(i, B.x + g.v.x, B.y + g.v.y, B.z + g.v.z, 1, g.q); if (i === 1) at.germ = [B.x + g.v.x, B.y + g.v.y, B.z + g.v.z + 0.06]; }); germs.done(); const speed = dt * (0.35 + 0.65 * warm) * ramp(h, 0.5, 3); eaters.forEach((m, i) => { const g = Q[m.goal % Math.max(1, n)], d = g.v.clone().sub(m.v), l = d.length(); if (l < 0.14) { m.goal = Math.floor(rand() * Math.max(1, n)); g.v.copy(inside()); } else m.v.addScaledVector(d, Math.min(1, speed / l)); m.position.copy(B).add(m.v); m.rotation.z += dt * 0.4; if (i === 0) at.white = [m.position.x, m.position.y, m.position.z + 0.2]; });
      const send = ramp(h, 1.4, 2.4) * (1 - ramp(h, 16, 17.5)); for (let i = 0; i < MN; i++) { const k = (t * 0.22 + i / MN) % 1; if (i / MN > send || send < 0.03) { mail.hide(i); continue; } const a = [B.x - 0.8, B.y + 0.6, 0.35], b = core.position; mail.at(i, lerp(a[0], b.x, k) + 0.04 * Math.sin(i * 5 + t * 3), lerp(a[1], b.y, k) + 0.55 * Math.sin(Math.PI * k) + 0.04 * Math.cos(i * 3 + t * 2), lerp(a[2], b.z, k), 1); } mail.done();
      S.forEach((q, i) => { q.y += dt * q.v; if (q.y > 1) { q.y = 0; q.a = rand.range(-1.2, 1.2); } if (i / 16 > hot * 1.2 || hot < 0.05) { sweat.hide(i); return; } const r = 0.225, y = HEAD.y + 0.17 - q.y * 0.36, k = Math.sqrt(Math.max(0.1, 1 - ((y - HEAD.y - 0.05) / 0.3) ** 2)); sweat.at(i, me.position.x + Math.sin(q.a) * r * k, y, me.position.z + 0.12 + Math.cos(q.a) * r * k, 0.5 + 0.6 * q.y); }); sweat.done();
    },
    read() { const [h, goal, body, count] = v, gap = goal - body; s.read('a', h < 1.5 ? 'Germs multiply, still unnoticed' : h < 2.6 ? 'White blood cells send messengers' : gap > 0.25 ? 'Target above body: you feel cold and shiver' : gap < -0.25 ? 'Target below body: you feel hot and sweat' : body > 38 ? 'Fever: the body holds the higher target' : 'Back to normal'); s.read('b', `Body ${fmt(body, 1)} °C, target ${fmt(goal, 1)} °C`); s.read('c', `${Math.round(count)} germs in this drop`); },
    chart(ctx, w, h, c) { const r = runs[p.pill ? 1 : 0], m = plot(ctx, { x: 44, y: 10, w: w - 60, h: h - 42, series: [{ data: r.map((q) => [q[0], q[1]]), color: c.warn, dash: [5, 4] }, { data: r.map((q) => [q[0], q[2]]), color: c.hot }], xmin: 0, xmax: 24, ymin: 36.5, ymax: 40, xlabel: 'hours: dashed target, solid body', ylabel: '°C', c }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(p.hour), m.my(v[2]), 5, 0, 7); ctx.fill(); },
  };
}

// ---------- 3. colds ----------

function cold(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, rand = s.rng(23), NX = 15, NY = 11, N = NX * NY, X0 = -3.35, Y0 = 0.72, D = 0.215;
  const since = new Float32Array(N).fill(1e9), curve = [[0, 0]]; { let met = 0, owed = 0; const last = new Float32Array(N).fill(-99); for (let y = 0; y < 80; y++) { owed += y < 6 ? 3 : y < 18 ? 2 : 1.2; while (owed >= 1) { owed--; let k; do k = rand.int(0, N - 1); while (y - last[k] < 6); last[k] = y; if (since[k] > 1e8) { since[k] = y + rand(); met++; } } curve.push([y + 1, met]); } }
  root.add(s.box(NX * D + 0.14, NY * D + 0.14, 0.08, 'wood', { r: 0.03, at: [X0 + ((NX - 1) * D) / 2, Y0 + ((NY - 1) * D) / 2, -0.12] })); const balls = s.many(new T.IcosahedronGeometry(0.082, 1), N, 'white', { rough: 0.5, flat: true }), ticks = s.many(new T.TorusGeometry(0.092, 0.016, 8, 24), N, 'green', { cast: false }); root.add(balls.mesh, ticks.mesh); const HUES = ['violet', 'orange', 'red', 'yellow', 'pink', 'brown', 'blue', 'teal'].map((x) => s.tone(x)), hue = Array.from({ length: N }, () => HUES[rand.int(0, 7)].clone().lerp(s.tone('white'), 0.35 * rand())), grey = s.tone('white').lerp(s.tone('grey'), 0.25), spot = (i) => [X0 + (i % NX) * D, Y0 + Math.floor(i / NX) * D]; let known = 0; const pick = { old: [-2, 2, 0.1], fresh: [-2, 2, 0.1] };
  // The lining of the nose: three cells with small docks, a virus, and antibodies left over from an earlier cold.
  const CX = 1.95, FLOOR = 0.95, cells = [0, 1, 2].map((i) => { const m = s.box(0.9, 0.85, 0.95, 'pink', { r: 0.12, at: [CX + (i - 1) * 0.94, FLOOR - 0.42, 0] }); m.material = m.material.clone(); root.add(m, s.ball(0.2, 'violet', { at: [CX + (i - 1) * 0.94, FLOOR - 0.45, 0.36], seg: 20 })); return m; }), docks = Array.from({ length: 9 }, (_, i) => { const x = CX - 1.24 + i * 0.31, z = i % 2 ? 0.15 : -0.12; root.add(s.cyl(0.028, 0.2, 'gold', { at: [x, FLOOR + 0.09, z] }), s.ball(0.055, 'gold', { at: [x, FLOOR + 0.21, z], seg: 14 })); return [x, z]; });
  const germ = (r) => { const g = s.group(s.mesh(new T.IcosahedronGeometry(r, 1), 'white', { flat: true, rough: 0.5 })), v = new T.IcosahedronGeometry(1, 0).attributes.position, seen = new Set(), up = new T.Vector3(0, 1, 0); g.knobs = []; for (let i = 0; i < v.count; i++) { const d = new T.Vector3().fromBufferAttribute(v, i).normalize(), key = d.toArray().map((x) => x.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); const k = s.cyl(r * 0.3, r * 0.22, 'violet', { top: r * 0.2, seg: 5, at: d.clone().multiplyScalar(r * 0.98).toArray() }); k.quaternion.setFromUnitVectors(up, d); k.dir = d; g.add(k); g.knobs.push(k); } g.skin = g.children[0]; g.skin.material = g.skin.material.clone(); g.paint = (c) => { g.skin.material.color.copy(s.tone(c)).lerp(s.tone('white'), 0.55); for (const k of g.knobs) k.material = s.mat(c); }; root.add(g); return g; }, V = germ(0.42), brood = Array.from({ length: 6 }, () => germ(0.13));
  const Y = Array.from({ length: 9 }, (_, i) => { const g = s.group(s.cyl(0.032, 0.24, 'green', { at: [0, 0.12, 0] }), s.capsule(0.03, 0.17, 'green', { at: [-0.075, 0.31, 0], rot: [0, 0, 0.7] }), s.capsule(0.03, 0.17, 'green', { at: [0.075, 0.31, 0], rot: [0, 0, -0.7] }), s.ball(0.05, 'violet', { at: [-0.15, 0.4, 0], seg: 12 }), s.ball(0.05, 'violet', { at: [0.15, 0.4, 0], seg: 12 })); g.scale.setScalar(0.85); g.home = new T.Vector3(CX - 1.35 + (i % 5) * 0.68 + (i > 4 ? 0.3 : 0), i > 4 ? 2.95 : 2.05 + 0.2 * (i % 2), -0.15 + 0.3 * (i % 3 === 0)); g.w = i * 1.7; root.add(g); return g; }); let clock = 0, was = '', at = { virus: [2, 2, 0.4], ypsi: [2, 2, 0.3], cell: [CX, FLOOR - 0.2, 0.5] }; const up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), rest = new T.Quaternion();
  s.label('known types of cold virus', () => root.visible && [X0 + 1.5, Y0 + NY * D + 0.05, 0], { side: 'top', plain: true }); s.label('lining of the nose', () => root.visible && [CX - 0.75, 0.1, 0.5], { side: 'bottom', plain: true });
  s.anchor('types', () => root.visible && pick.fresh); s.anchor('known', () => root.visible && p.age > 0 && pick.old); s.anchor('virus', () => root.visible && at.virus); s.anchor('ypsi', () => root.visible && at.ypsi); s.anchor('cell', () => root.visible && at.cell);
  return {
    root,
    update(dt, t) {
      known = 0; let a = 1e9, b = 1e9; for (let i = 0; i < N; i++) { const [x, y] = spot(i), had = since[i] <= p.age; if (had) known++; balls.at(i, x, y, 0, had ? 0.86 : 1).tint(i, had ? grey : hue[i]); if (had) ticks.at(i, x, y, 0.04); else ticks.hide(i); const d = Math.hypot(x + 1.5, y - 2.0); if (had && d < a) { a = d; pick.old = [x, y, 0.1]; } if (!had && d < b) { b = d; pick.fresh = [x, y, 0.1]; } } balls.done(); ticks.done();
      if (was !== p.type) { was = p.type; clock = 0; V.paint(p.type === 'old' ? 'violet' : 'orange'); for (const g of brood) g.paint('orange'); } clock += dt; const same = p.type === 'old', c = clock % 13, fall = ramp(c, 0.2, 2.6), end = ramp(c, 12, 12.8);
      if (same) { const y = lerp(3.6, 2.1, fall) + 0.05 * Math.sin(t * 1.2) - 0; V.position.set(CX + 0.05 * Math.sin(t * 0.7), y + 1.9 * end, 0.1); V.scale.setScalar(1 - end * 0.9); V.visible = true; cells.forEach((m) => m.material.color.copy(s.tone('pink'))); brood.forEach((g) => (g.visible = false)); at.cell = [CX, FLOOR - 0.15, 0.5]; }
      else { const dock = ramp(c, 2.6, 4), into = ramp(c, 5, 6.4), ill = ramp(c, 6, 8), burst = ramp(c, 8.2, 11.8); V.position.set(lerp(CX + 0.5, CX, dock), lerp(lerp(3.6, 2.3, fall), FLOOR + 0.55, dock) - 0.75 * into, lerp(0.1, 0.05, dock)); V.scale.setScalar(1 - 0.75 * into); V.visible = into < 0.97; cells[1].material.color.copy(s.tone('pink')).lerp(s.tone('red'), 0.75 * ill * (1 - end)); brood.forEach((g, i) => { g.visible = burst > 0.02 && end < 0.9; const f = clamp(burst * 1.35 - i * 0.06, 0, 1), an = (i - 2.5) * 0.42; g.position.set(CX + Math.sin(an) * 1.9 * f, FLOOR - 0.1 + Math.cos(an) * 1.75 * f, 0.35); g.scale.setScalar((0.3 + 0.7 * Math.min(1, f * 3)) * (1 - end)); g.rotation.set(t * 0.4 + i, t * 0.3, 0); }); at.cell = [CX + 0.2, FLOOR - 0.15, 0.5]; }
      V.rotation.set(0.25 * Math.sin(t * 0.4), t * 0.12, 0.2); V.updateMatrixWorld(); at.virus = [V.position.x + 0.1, V.position.y + 0.12, V.position.z + 0.42];
      Y.forEach((g, i) => { const home = g.home.clone().add(new T.Vector3(0.09 * Math.sin(t * 0.8 + g.w), 0.08 * Math.cos(t * 0.7 + g.w), 0)); if (same) { const k = V.knobs[(i * 5) % V.knobs.length], d = k.dir.clone().applyQuaternion(V.quaternion), hold = V.position.clone().addScaledVector(d, 0.42 * V.scale.x + 0.42), on = ramp(c, 2.2 + i * 0.22, 3.4 + i * 0.22); g.position.copy(home).lerp(hold, on * (1 - 0 * end)); q.setFromUnitVectors(up, d.negate()); g.quaternion.copy(rest).slerp(q, on); g.visible = end < 0.85 || c < 1; g.scale.setScalar(0.85 * (1 - 0.9 * end)); } else { const near = V.visible && c < 5 ? Math.max(0, 1 - Math.abs(c - 2.4 - i * 0.12) / 0.9) : 0, d = V.position.clone().sub(home), l = d.length() || 1; g.position.copy(home).addScaledVector(d.divideScalar(l), near * Math.max(0, l - 0.95) * 0.55); q.setFromUnitVectors(up, d); g.quaternion.copy(rest).slerp(q, near); g.visible = true; g.scale.setScalar(0.85); } if (i === 1) at.ypsi = [g.position.x, g.position.y + 0.1, g.position.z + 0.1]; });
    },
    read() { s.read('a', p.type === 'old' ? 'The old antibodies fit: the virus is covered' : 'The old antibodies do not fit'); s.read('b', `${known} of ${N} types met by the age of ${p.age}`); s.read('c', p.type === 'old' ? 'It cannot get into a cell' : 'It gets in, and a new cold begins'); },
    chart(ctx, w, h, c) { plot(ctx, { x: 44, y: 10, w: w - 60, h: h - 42, series: [{ data: curve, color: c.muted, dash: [3, 4] }, { data: curve.filter(([y]) => y <= p.age), color: c.accent }], xmin: 0, xmax: 80, ymin: 0, ymax: 165, xlabel: 'age in years', ylabel: 'met', c }); },
  };
}
