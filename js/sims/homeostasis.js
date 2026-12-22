// Two feedback loops that run on real balances: body temperature (core and skin as two stores of heat,
// with vessels, shivering and sweat as the pushes) and blood sugar (gut, blood, insulin, cells, liver).
import { fmt, clamp, plot, label } from '../kit.js';
import { person, thermometer } from '../sim/props.js';

export default {
  id: 'homeostasis',
  label: 'A see-through person giving off heat in cold air, with a thermostat in the brain and shivering muscles',
  shadow: 6,
  views: {
    home: { from: [2.2, 3.4, 11.2], at: [0.2, 2.3, 0], tall: true },
    skin: { from: [2.6, 2.6, 6.4], at: [0.55, 2.1, 0], tall: true },
    brain: { from: [1.3, 4.6, 6.8], at: [0, 3.7, 0], tall: true },
    sugar: { from: [1.4, 4.2, 12.4], at: [0, 1.95, 0] },
    doors: { from: [1.1, 2.7, 6.6], at: [0.1, 1.15, 0.3] },
    pancreas: { from: [0.6, 3.6, 8], at: [0, 2.9, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'warm', options: [{ value: 'warm', label: 'Body heat', view: 'home' }, { value: 'sugar', label: 'Blood sugar', view: 'sugar' }] },
    air: { label: 'Air temperature', min: -10, max: 40, step: 1, value: 22, unit: '°C', when: (p) => p.mode === 'warm' },
    vessels: { label: 'Skin vessels may close', value: true, when: (p) => p.mode === 'warm' },
    shiver: { label: 'Muscles may shiver', value: true, when: (p) => p.mode === 'warm' },
    coat: { label: 'Winter coat', value: false, when: (p) => p.mode === 'warm' },
    body: { label: 'Body', value: 'healthy', options: [{ value: 'healthy', label: 'Healthy' }, { value: 'type1', label: 'Type 1 diabetes' }, { value: 'type2', label: 'Type 2 diabetes' }], when: (p) => p.mode === 'sugar' },
  },
  actions: { cold: 'Step into the cold', meal: { label: 'Eat a meal', primary: true }, dose: 'Inject insulin', walk: 'Go for a walk', reset: 'Start again' },
  readouts: { a: 'Now', b: 'Going in', c: 'Going out', d: 'The body’s answer' },
  chart: { height: 140, label: 'The controlled value over the last hours, with its safe band' },
  notes: {
    thermostat: { title: 'The thermostat', text: 'A pea-sized patch deep in the brain compares the temperature of blood and skin with about 37 °C.' },
    limb: { title: 'Muscle', text: 'Muscles make heat whenever they work. Shivering is work without movement.' },
    door: { title: 'A door for sugar', text: 'Muscle and fat cells open many more of these doors when insulin docks beside them.' },
    pancreas: { title: 'The pancreas', text: 'It measures the sugar in the blood that flows through it, and answers with insulin within minutes.' },
  },
  anchors: ['heat', 'core', 'hand', 'blood', 'key', 'cell', 'liver', 'gut'],

  build(s) {
    const { p } = s;
    s.ground(0);
    const scenes = { warm: warmth(s), sugar: sugar(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, body: () => scenes.sugar.start(), coat: () => scenes.warm.dress() },
      act: {
        cold() { s.set('mode', 'warm'); s.set('air', 0); }, meal() { s.set('mode', 'sugar'); scenes.sugar.eat(); }, dose() { s.set('mode', 'sugar'); scenes.sugar.dose(); }, walk() { s.set('mode', 'sugar'); scenes.sugar.walk(); },
        reset() { if (p.mode === 'warm') { s.set('air', 22); s.set('vessels', true); s.set('shiver', true); s.set('coat', false); } scenes[p.mode].start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

/** Strip chart: green band of safe values, one line, optional dashed second line. */
function strip(ctx, w, h, c, { data, extra, hours, lo, hi, band, name, unit }) {
  const x = 46, y = 12, W = w - 62, H = h - 36, Y = (v) => y + H - ((v - lo) / (hi - lo)) * H;
  ctx.globalAlpha = 0.16; ctx.fillStyle = c.good; ctx.fillRect(x, Y(band[1]), W, Y(band[0]) - Y(band[1])); ctx.globalAlpha = 1;
  plot(ctx, { x, y, w: W, h: H, xmin: 0, xmax: hours, ymin: lo, ymax: hi, c, grid: 2, series: [...(extra ? [{ data: extra, color: c.accent, width: 1.5, dash: [5, 4] }] : []), { data, color: c.hot, width: 2.4 }] });
  label(ctx, name, x + 6, y + 12, { color: c.hot, size: 12 }); if (extra) label(ctx, 'insulin', x + 6, y + 27, { color: c.accent, size: 12 });
  for (const b of band) label(ctx, `${b}${unit}`, x - 5, Y(b) + 4, { color: c.muted, size: 11, align: 'right' });
  label(ctx, `the last ${hours} hours`, x + W, h - 6, { color: c.muted, size: 11, align: 'right' });
}

// ---------- 1. keeping warm ----------

function warmth(s) {
  const { p, THREE: T } = s, { root, take } = own(s), H = 4.7;
  const flesh = s.mat('skin', { opacity: 0.45, rough: 0.7 }).clone(), who = take(person(s, { h: H, shirt: flesh, trousers: flesh, skin: flesh, hair: 'brown' }));
  const J = who.joints, k = H / 1.7;
  who.traverse((o) => { if (o.isMesh && o.material === flesh) o.castShadow = true; });
  // Warm core, limb muscles and the vessels just under the skin (in the person's own units).
  const core = s.capsule(0.085, 0.26, 'hot', { glow: 0.35, at: [0, 0.26, 0], cast: false }); core.material = core.material.clone(); J.body.add(core);
  const muscles = []; for (const [j, y, r, h] of [['lArm', -0.13, 0.028, 0.16], ['rArm', -0.13, 0.028, 0.16], ['lFore', -0.1, 0.022, 0.13], ['rFore', -0.1, 0.022, 0.13], ['lLeg', -0.2, 0.042, 0.22], ['rLeg', -0.2, 0.042, 0.22], ['lShin', -0.17, 0.032, 0.18], ['rShin', -0.17, 0.032, 0.18]]) { const m = s.capsule(r, h, 'muscle', { at: [0, y, 0], cast: false }); J[j].add(m); muscles.push(m); }
  const red = s.mat('blood', {}), lines = []; for (const [j, x, y, h] of [['lFore', 0.036, -0.12, 0.24], ['lFore', -0.036, -0.12, 0.24], ['rFore', 0.036, -0.12, 0.24], ['rFore', -0.036, -0.12, 0.24], ['lArm', 0.042, -0.13, 0.24], ['rArm', -0.042, -0.13, 0.24], ['lShin', 0.05, -0.18, 0.32], ['rShin', -0.05, -0.18, 0.32], ['lLeg', 0.062, -0.2, 0.34], ['rLeg', -0.062, -0.2, 0.34], ['body', 0.13, 0.26, 0.4], ['body', -0.13, 0.26, 0.4], ['body', 0.05, 0.26, 0.4], ['body', -0.05, 0.26, 0.4]]) { const m = s.cyl(0.0085, h, red, { at: [x, y, j === 'body' ? 0.12 : 0.02], seg: 8, cast: false }); J[j].add(m); lines.push(m); }
  const brain = s.ball(0.034, 'nerve', { at: [0, 0.13, 0.02], glow: 0.5, cast: false }); J.head.add(brain);
  const coat = take(s.group(s.lathe([[0.95, 1.55], [0.72, 2.6], [0.68, 3.6], [0.58, 3.98], [0.24, 4.12]], 'accent', { opacity: 0.42, cast: false, rough: 0.95 }))); coat.scale.z = 0.85;
  for (const [a, x] of [['lArm', 1], ['rArm', -1]]) { const m = s.capsule(0.082, 0.24, 'accent', { opacity: 0.42, at: [0, -0.13, 0], cast: false }); J[a].add(m); coat[a] = m; const f = s.capsule(0.074, 0.2, 'accent', { opacity: 0.42, at: [x * 0, -0.08, 0], cast: false }); J[a === 'lArm' ? 'lFore' : 'rFore'].add(f); coat[`${a}2`] = f; }
  const spots = [[0.75, 3.2, 1], [-0.75, 3.2, -1], [1, 2.15, 1], [-1, 2.15, -1], [0.55, 1, 1], [-0.55, 1, -1], [0.45, 4.35, 1], [-0.45, 4.35, -1]], arrows = spots.map(() => { const a = s.arrow('hot', { r: 0.055 }); root.add(a); return a; });
  const therm = take(thermometer(s, { h: 3.4 })); therm.position.set(3.1, 0, 0.2); const air = take(thermometer(s, { h: 2.2, name: 'cold' })); air.position.set(-3.2, 0, 0.2);
  s.label('body core', () => root.visible && [3.1, 3.5, 0.2], { side: 'top', plain: true }); s.label('air', () => root.visible && [-3.2, 2.3, 0.2], { side: 'top', plain: true });
  const spark = take(s.many('ball', 12, 'nerve', { r: 0.06, glow: 0.6, cast: false })), flakes = take(s.many('ball', 70, 'white', { r: 0.045, cast: false })), rand = s.rng(3), F = Array.from({ length: 70 }, () => [rand.range(-4.4, 4.4), rand.range(0, 5.4), rand.range(-2.5, 1.8), rand.range(0.5, 1)]);
  const at = new T.Vector3(); const spot = (obj) => obj.getWorldPosition(at);
  s.anchor('thermostat', () => root.visible && spot(brain)); s.anchor('limb', () => root.visible && spot(muscles[4])); s.anchor('hand', () => root.visible && spot(muscles[2])); s.anchor('core', () => root.visible && spot(core)); s.anchor('heat', () => root.visible && arrows[2].visible && arrows[2].tip);
  // Two stores of heat for an adult of 70 kg, 1.8 m² of skin. Temperatures in °C, heat in watts.
  let Tc = 37, Ts = 33.5, clock = 0, hour = 0, out = {}; const A = 1.8, hist = [];
  const flows = () => {
    const cold = Math.max(0, 33 - Ts), warm = Math.max(0, Tc - 36.95) * 1.2 + Math.max(0, Ts - 34.2) * 0.12;
    const blood = p.vessels ? clamp(6.3 / (1 + 0.5 * cold) + warm * 110, 0.5, 90) : 6.3 + warm * 110; // litres an hour per m² of skin
    const shake = p.shiver ? clamp((155.5 * Math.max(0, 36.9 - Tc) + 47 * cold - 1.57 * cold * cold) / 4.5, 0, 260) : 0; // Tikuisis & Giesbrecht 1999
    const h = 1 / ((p.coat ? 0.34 : 0.09) + 0.125), sweat = clamp(200 * Math.max(0, Tc - 36.95) + 22 * Math.max(0, Ts - 34.4), 0, 320);
    return { blood, shake: shake * A, made: 105 + shake * A, moved: (5.3 + 1.163 * blood) * (Tc - Ts) * A, lost: h * (Ts - p.air) * A, sweat: sweat * A };
  };
  function start() { Tc = 37; Ts = 33.5; hist.length = 0; hour = 0; for (let i = 0; i < 240; i++) advance(60, false); Tc = 37; }
  function advance(sec, keep = true) { const n = Math.ceil(sec / 20), d = sec / n; for (let i = 0; i < n; i++) { const f = flows(); out = f; Tc += ((f.made - f.moved) * d) / 215000; Ts += ((f.moved - f.lost - f.sweat) * d) / 24000; } if (keep) hour += sec / 3600; }
  start();
  const pale = s.tone('#b9b7c9'), rosy = s.tone('skin'), flush = s.tone('red'), mix = new T.Color(), hot = s.tone('hot'), chill = s.tone('cold');
  return {
    root, start, dress() { for (const m of [coat, coat.lArm, coat.rArm, coat.lArm2, coat.rArm2]) m.visible = p.coat; },
    update(dt, t) {
      advance(dt * 200); if (!hist.length || hour - hist[hist.length - 1][0] > 0.02) hist.push([hour, Tc]); while (hist.length && hour - hist[0][0] > 3) hist.shift();
      const f = out, sh = clamp(f.shake / 300, 0, 1);
      flesh.color.copy(Ts < 33 ? mix.lerpColors(rosy, pale, clamp((33 - Ts) / 11, 0, 1)) : mix.lerpColors(rosy, flush, clamp((Ts - 34.5) / 5, 0, 0.55)));
      const wide = clamp(0.25 + Math.sqrt(f.blood) * 0.3, 0.3, 2.4); lines.forEach((m) => { m.scale.x = m.scale.z = wide; });
      core.material.color.copy(mix.lerpColors(chill, hot, clamp((Tc - 33.5) / 3.3, 0, 1))); core.material.emissive.copy(core.material.color); brain.scale.setScalar(1 + (sh > 0.02 || f.sweat > 20 ? 0.25 * Math.sin(t * 5) : 0));
      // Shivering: about ten small twitches a second, with no useful movement.
      const j = s.calm ? 0 : sh * 0.055; who.pose({ lArm: [0.03 * Math.sin(t * 61) * j * 20, 0, 0.16 - 0.1 * sh + Math.sin(t * 57) * j], rArm: [0, 0, -0.16 + 0.1 * sh + Math.sin(t * 63 + 1) * j], lFore: [-0.15 - 1.1 * sh + Math.sin(t * 66) * j * 2, 0, -0.45 * sh], rFore: [-0.15 - 1.1 * sh + Math.sin(t * 59 + 2) * j * 2, 0, 0.45 * sh], lLeg: [Math.sin(t * 55) * j * 0.5, 0, 0.02], rLeg: [Math.sin(t * 60) * j * 0.5, 0, -0.02], head: [0.1 * sh, Math.sin(t * 64) * j * 0.7, 0] });
      muscles.forEach((m, i) => { const b = 1 + sh * (0.25 + 0.18 * Math.sin(t * 60 + i)); m.scale.set(b, 1, b); });
      const L = clamp((f.lost + f.sweat) / 105, 0, 4.5); arrows.forEach((a, i) => { const [x, y, d] = spots[i], w = 0.06 * Math.sin(t * 3 + i); a.set([x, y, 0.15], [x + d * (L * 0.36 + w * Math.min(1, L)), y + 0.1, 0.15]); });
      for (let i = 0; i < 12; i++) { const u = (t * 0.6 + i / 12) % 1; if (sh > 0.03) { J.head.getWorldPosition(at); const leg = i % 2 ? muscles[4] : muscles[5], y0 = 0.35 * k * 0.4; const top = [0, at.y + y0, 0.1]; spot(leg); spark.at(i, top[0] + (at.x - top[0]) * u, top[1] + (at.y - top[1]) * u, 0.12); } else spark.hide(i); } spark.done();
      const snow = clamp((3 - p.air) / 5, 0, 1); F.forEach((q, i) => { q[1] -= dt * q[3]; if (q[1] < 0) q[1] = 5.4; if (i / 70 < snow) flakes.at(i, q[0] + Math.sin(t + i) * 0.15, q[1], q[2]); else flakes.hide(i); }); flakes.done();
      therm.set((Tc - 33) / 6); air.set((p.air + 10) / 50);
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `Core ${fmt(Tc, 1)} °C, skin ${fmt(Ts, 0)} °C`); s.read('b', `${fmt(f.made)} watts of heat made`); s.read('c', `${fmt(f.lost + f.sweat)} watts of heat lost`);
      s.read('d', Tc < 35 ? 'Dangerously cold: call for help' : f.shake > 25 ? `Shivering: ${fmt(f.made / 105, 1)} × the heat of rest` : f.sweat > 25 ? 'Sweating, skin vessels wide open' : Ts < 31 && p.vessels ? 'Skin vessels closed' : 'Nothing to do');
    },
    chart(ctx, w, h, c) { const t0 = Math.max(0, hour - 3); strip(ctx, w, h, c, { data: hist.map(([a, b]) => [a - t0, b]), hours: 3, lo: 33, hi: 39, band: [36.5, 37.5], name: 'core temperature', unit: '°' }); },
  };
}

// ---------- 2. blood sugar ----------

function sugar(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(17), VY = 2.15, VR = 0.72, V = 8;
  take(s.cyl(VR, V, 'blood', { open: true, opacity: 0.16, side: 'double', rot: [0, 0, Math.PI / 2], at: [0, VY, 0], cast: false }));
  const X = [-2.5, 0, 2.5]; X.forEach((x) => take(s.box(2, 1.05, 1.4, 'muscle', { r: 0.18, opacity: 0.5, at: [x, 0.55, 0], cast: false })));
  const pan = take(s.group(...[-0.75, -0.45, -0.15, 0.15, 0.45, 0.72].map((x, i) => s.blob(0.26 - Math.abs(x) * 0.08, 'sand', { bump: 0.18, seed: i, at: [x, 3.62 + 0.08 * Math.sin(i * 2), 0] })))), islets = [-0.55, -0.1, 0.35].map((x) => { const m = take(s.ball(0.12, 'violet', { at: [x, 3.6, 0.24] })); m.material = m.material.clone(); return m; });
  take(s.tube([[-4.4, 4.3, 0], [-3.3, 4.35, 0], [-3.2, 3.95, 0], [-4.1, 3.85, 0], [-4.1, 3.45, 0], [-3.1, 3.4, 0], [-2.9, 3, 0]], 0.17, 'orange', { opacity: 0.75 }));
  const liver = take(s.blob(0.75, 'brick', { bump: 0.1, seed: 2, squash: [1.25, 0.62, 0.7], at: [3.2, 3.75, 0] }));
  s.label('gut', () => root.visible && [-3.6, 4.5, 0], { side: 'top', plain: true }); s.label('pancreas', () => root.visible && [0, 3.95, 0], { side: 'top', plain: true }); s.label('liver', () => root.visible && [3.2, 4.25, 0], { side: 'top', plain: true }); s.label('blood', () => root.visible && [-4, VY, 0.4], { side: 'left', plain: true }); s.label('muscle cells', () => root.visible && [-3.5, 0.5, 0.6], { side: 'left', plain: true });
  // Doors on top of every cell: two flaps, and beside them the lock where insulin docks.
  const doors = []; for (const x of X) for (const d of [-0.5, 0.5]) { const g = take(s.group(s.ring(0.17, 0.035, 'bone', { rot: [Math.PI / 2, 0, 0] }))); g.position.set(x + d, 1.1, 0.25); const flaps = [-1, 1].map((k) => { const h = s.group(s.box(0.15, 0.03, 0.26, 'bone', { at: [-k * 0.075, 0, 0] })); h.position.x = k * 0.155; g.add(h); return h; }), lock = s.cyl(0.075, 0.12, 'accent', { top: 0.1, at: [0.3, 0.03, 0.02] }); lock.material = lock.material.clone(); g.add(lock); doors.push({ x: x + d, flaps, lock, open: 0 }); }
  const N = 330, dots = take(s.many('ball', N, 'white', { r: 0.062, cast: false })), M = 90, keys = take(s.many(new T.CapsuleGeometry(0.05, 0.12, 4, 10), M, 'violet', { cast: false }));
  const D = Array.from({ length: N }, () => ({ on: 0, u: 0 })), K = Array.from({ length: M }, () => ({ on: 0, u: 0 })), white = s.tone('white'), gold = s.tone('yellow');
  const inVessel = (d) => { d.on = 1; const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.58; d.x = rand.range(-V / 2, V / 2); d.oy = Math.sin(a) * r; d.oz = Math.cos(a) * r; };
  let G = 5, I = 1, S = 1, gut = 0, soon = 0, depot = 0, walkLeft = 0, hour = 0, clock = 0, debt = 0, hist = [], f = {}, keySpot = [0, 1.3, 0.3];
  function start() {
    gut = soon = depot = walkLeft = 0; hist = []; hour = 0; I = p.body === 'type1' ? 0 : 1; G = { healthy: 5, type1: 11, type2: 8 }[p.body]; S = I; for (let i = 0; i < 600; i++) advance(1, false);
    D.forEach((d) => { d.on = 0; }); K.forEach((q) => { q.on = 0; }); for (let i = 0; i < Math.round(G * 9); i++) inVessel(D[i]); for (let i = 0; i < Math.round(Math.min(I, 9) * 6); i++) inVessel(K[i]);
  }
  // One minute of a simple glucose and insulin balance (mmol per litre of blood; insulin relative to fasting).
  function advance(min, keep = true) {
    const T2 = p.body === 'type2', T1 = p.body === 'type1';
    const flow = 0.03 * soon; soon -= flow * min; gut += flow * min; const Ra = 0.02 * gut; gut -= Ra * min;
    const want = T1 ? 0 : clamp(G > 5 ? 1 + (T2 ? 1.0 : 2.6) * (G - 5) : ((G - 3) / 2) ** 2, 0, T2 ? 5 : 12), inject = depot * 0.013; depot -= inject * min;
    I += ((want - I) / (T2 ? 18 : T1 ? 10 : 7)) * min + inject * min; if (T1) I = Math.max(0, I);
    S += (((T2 ? 0.32 : 1) * I - S) / 22) * min;
    const low = 0.07 * Math.max(0, 4.7 - G), P = 0.1235 / (1 + 0.9 * S) + low, walk = walkLeft > 0 ? 0.02 : 0; walkLeft -= min;
    const U = (0.0065 + 0.0065 * S + walk) * G, R = 0.012 * Math.max(0, G - 10); f = { Ra, P, U, R }; G = Math.max(2, G + (Ra + P - U - R) * min); if (keep) hour += min / 60;
  }
  start();
  s.anchor('pancreas', () => root.visible && [-0.1, 3.55, 0.35]); s.anchor('door', () => root.visible && [doors[3].x, 1.15, 0.35]); s.anchor('key', () => root.visible && keySpot); s.anchor('cell', () => root.visible && [2.5, 0.5, 0.7]); s.anchor('blood', () => root.visible && [1.3, VY + 0.1, 0.6]); s.anchor('liver', () => root.visible && [3.1, 3.7, 0.5]); s.anchor('gut', () => root.visible && [-3.1, 3.4, 0.2]);
  const Q0 = new T.Quaternion(), e = new T.Euler();
  return {
    root, start, eat() { soon += 26; }, dose() { depot += 55; }, walk() { walkLeft = 60; },
    update(dt, t) {
      let m = dt * 6; while (m > 0) { advance(Math.min(1, m)); m -= 1; }
      if (!hist.length || hour - hist[hist.length - 1][0] > 0.03) hist.push([hour, G, I]); while (hist.length && hour - hist[0][0] > 6) hist.shift();
      const open = clamp(S / (S + 2.2) + (walkLeft > 0 ? 0.35 : 0), 0, 1);
      doors.forEach((d, i) => { d.open += (open - d.open) * Math.min(1, dt * 3); d.flaps[0].rotation.z = d.open * 1.5; d.flaps[1].rotation.z = -d.open * 1.5; d.lock.material.color.copy(s.tone(p.body === 'type2' ? 'brown' : 'accent')); d.i = i; });
      islets.forEach((m2) => { m2.material.color.copy(s.tone(p.body === 'type1' ? 'grey' : 'violet')); });
      // The number of sugar balls in the vessel follows the blood sugar; each one enters and leaves where it really would.
      const want = Math.round(G * 9); let have = 0; for (const d of D) if (d.on === 1 || d.on === 2) have += 1;
      debt += (f.U * dt * 6 * 9); // steady turnover even when the level does not change
      let bring = Math.max(0, want - have), send = Math.max(0, have - want); while (debt > 1) { debt -= 1; send += 1; bring += 1; }
      for (const d of D) {
        if (send > 0 && d.on === 1 && Math.abs(d.x) < 3.2) { send -= 1; const dirty = rand() < f.R / (f.U + f.R + 1e-6); let g = doors[0]; for (const q of doors) if (Math.abs(q.x - d.x) < Math.abs(g.x - d.x)) g = q; d.on = dirty ? 4 : 3; d.u = 0; d.g = g; d.from = [d.x, VY + d.oy, d.oz]; } else if (bring > 0 && d.on === 0) { bring -= 1; d.on = 2; d.u = 0; d.src = rand() < f.Ra / (f.Ra + f.P) ? [-2.95, 3.2, 0] : [2.7, 3.4, 0.2]; const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.55; d.x = d.src[0] + rand.range(-0.4, 0.4); d.oy = Math.sin(a) * r; d.oz = Math.cos(a) * r; }
      }
      D.forEach((d, i) => {
        if (!d.on) { dots.hide(i); return; }
        let x, y, z, k = 1;
        if (d.on === 1) { d.x += dt * 0.55; if (d.x > V / 2) d.x -= V; x = d.x; y = VY + d.oy + 0.03 * Math.sin(t * 3 + i); z = d.oz; } else if (d.on === 2) { d.u += dt * 0.9; x = d.src[0] + (d.x - d.src[0]) * d.u; y = d.src[1] + (VY + d.oy - d.src[1]) * d.u; z = d.src[2] + (d.oz - d.src[2]) * d.u; if (d.u >= 1) d.on = 1; } else if (d.on === 3) { d.u += dt * 0.7; const u = d.u, a = Math.min(1, u * 2.2), b = clamp((u - 0.45) / 0.55, 0, 1); x = d.from[0] + (d.g.x - d.from[0]) * a; y = d.from[1] + (1.25 - d.from[1]) * a - b * 0.75; z = d.from[2] + (0.25 - d.from[2]) * a; k = u > 1.6 ? Math.max(0, 1 - (u - 1.6)) : 1; if (u > 1) { x += Math.sin(i) * 0.3 * (u - 1); z += Math.cos(i) * 0.3 * (u - 1); } if (u > 2.6) d.on = 0; } else { d.u += dt * 0.6; x = d.from[0] + d.u * 0.5; y = d.from[1]; z = d.from[2] - d.u * 2; k = 1 - d.u; if (d.u > 1) d.on = 0; }
        dots.at(i, x, y, z, k); dots.tint(i, d.on === 3 && d.u > 0.9 ? gold : white);
      });
      dots.done();
      const kWant = Math.round(Math.min(I, 10) * 7); let kHave = 0; for (const q of K) if (q.on) kHave += 1; let add = kWant - kHave;
      keySpot = false;
      K.forEach((q, i) => {
        if (i < doors.length) { q.on = 0; if (S > 0.35 + i * 0.05) { const d = doors[i]; keys.turn(i, d.x + 0.3, 1.27, 0.27, 1, Q0.identity()); if (i === 3) keySpot = [d.x + 0.3, 1.27, 0.27]; } else keys.hide(i); return; }
        if (!q.on) { if (add > 0) { add -= 1; inVessel(q); q.on = 2; q.u = 0; q.x = rand.range(-0.8, 0.8); q.src = depot > 0.2 && p.body === 'type1' ? [-0.2, 3.1, 0.7] : [rand.range(-0.5, 0.4), 3.55, 0.25]; } else { keys.hide(i); return; } } else if (add < -1 && q.on === 1) { add += 1; q.on = 0; keys.hide(i); return; }
        let x, y, z; if (q.on === 2) { q.u += dt * 0.8; x = q.src[0] + (q.x - q.src[0]) * q.u; y = q.src[1] + (VY + q.oy - q.src[1]) * q.u; z = q.src[2] + (q.oz - q.src[2]) * q.u; if (q.u >= 1) q.on = 1; } else { q.x += dt * 0.55; if (q.x > V / 2) q.x -= V; x = q.x; y = VY + q.oy; z = q.oz; }
        keys.turn(i, x, y, z, 1, Q0.setFromEuler(e.set(i + t, 0, i * 2)));
      });
      keys.done(); if (!keySpot) keySpot = [doors[3].x + 0.3, 1.2, 0.27];
      pan.scale.setScalar(1 + 0.02 * Math.sin(t * 3)); liver.rotation.y = 0.03 * Math.sin(t);
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', `${fmt(G, 1)} mmol of sugar in a litre of blood`); s.read('b', f.Ra > 0.02 ? 'Sugar from the meal, some from the liver' : 'A little sugar from the liver'); s.read('c', walkLeft > 0 ? 'Working muscles take in more' : open > 0.45 ? 'Cells take in a lot' : 'Cells take in a little');
      s.read('d', p.body === 'type1' ? (I > 0.4 ? 'Injected insulin opens the doors' : 'No insulin: the doors stay almost shut') : `Insulin ${fmt(I, 1)} × the fasting level`);
    },
    chart(ctx, w, h, c) { const t0 = Math.max(0, hour - 6); strip(ctx, w, h, c, { data: hist.map(([a, b]) => [a - t0, b]), extra: hist.map(([a, , b]) => [a - t0, Math.min(24, b * 1.2)]), hours: 6, lo: 0, hi: 24, band: [4, 7], name: 'blood sugar', unit: '' }); },
  };
}
