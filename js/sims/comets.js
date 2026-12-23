// Leftovers of the Solar System, four scenes: Halley's Comet on its real path with tails made of real grains, its icy
// nucleus, a grain that burns up in the real air, and the Chicxulub impact at true scale, from seconds to years.
import { fmt, clamp } from '../kit.js';
import { bird, globe, person, plane, starfield, sun, tree } from '../sim/props.js';
import { fieldOf } from '../sim/sculpt.js';
import { wobble } from '../sim/shapes.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, AU = 149.598, GS = 0.0002959122, KMS = 1731.457; // million km; AU³/day²; km/s in one AU/day
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/** Water ice in full sunlight at a distance of r AU: it warms until light in = heat out + energy that vapour takes along. */
const ice = (r) => {
  const light = (1361 * 0.96) / (r * r); let lo = 30, hi = 320, T = 0, gas = 0;
  for (let i = 0; i < 40; i++) { T = (lo + hi) / 2; gas = 3.56e12 * Math.exp(-6141.667 / T) * Math.sqrt(2.99e-26 / (TAU * 1.38e-23 * T)); if (0.9 * 5.67e-8 * T ** 4 + 2.8e6 * gas > light) hi = T; else lo = T; }
  return { T, gas: gas * 86400 }; // kelvin, kg per square metre and day
};
const GAS1 = ice(1).gas;

// Air: height in km → density in kg/m³ (US Standard Atmosphere), between the rows it changes by a constant factor.
const AIR = [1.225, 0.4135, 0.0889, 0.0184, 0.004, 1.03e-3, 3.1e-4, 8.3e-5, 1.85e-5, 3.4e-6, 5.6e-7, 9.7e-8, 2.2e-8, 8e-9];
const air = (h) => { const i = clamp(Math.floor(h / 10), 0, 12), f = clamp(h / 10 - i, 0, 1); return AIR[i] * (AIR[i + 1] / AIR[i]) ** f; };

const SEC = { minute: 60, hour: 3600, day: 86400, year: 3.156e7 };
const since = (u) => { // slider → words
  if (u < 0) return `${fmt(-u * 12, 0)} s before`;
  const t = 10 ** u; for (const [name, k] of [['year', SEC.year], ['day', SEC.day], ['hour', SEC.hour], ['minute', 60]]) if (t >= k * 0.95) { const n = t / k; return `${fmt(n, n < 3 ? 1 : 0)} ${name}s later`.replace(/^1\.0 (\w+)s/, '1 $1'); }
  return `${fmt(t, 0)} s later`;
};
// Light that reaches the ground (almost none within a week: Senel et al. 2023) and change of temperature on land (published climate models: 10 to more than 30 °C colder; 15 is shown).
const lightAt = (u) => (u < 3.2 ? 1 : 1 - 0.99 * smooth(3.4, 5.8, u) + 0.9 * smooth(7.55, 8.6, u));
const coldAt = (u) => -15 * smooth(4.7, 7.4, u) + 11 * smooth(8, 9, u);

export default {
  id: 'comets',
  label: 'Halley’s Comet with its two tails, a shooting star over a night landscape, and the impact that ended the age of the dinosaurs',
  mood: 'night',
  shadow: 7,
  shade: 0,
  camera: { under: true, zoom: [0.35, 2.2] },
  views: {
    home: { from: [0.7, 7.6, 8], at: [0.7, 0, 0.05] },
    side: { from: [1.9, 6.2, 6.4], at: [1.1, 0, -0.75] },
    stream: { from: [1.6, 6.4, 7.6], at: [0.8, 0, 0.1] },
    nucleus: { from: [0.6, 1.4, 8.6], at: [0.1, 0.1, 0] },
    meteor: { from: [0, 2.4, 13.4], at: [0, 3.05, 0], tall: true },
    grain: { from: [0.9, 4.1, 11.6], at: [-0.4, 3.05, 0] },
    ground: { from: [1.2, 4.3, 10.6], at: [0, 0.55, -0.8] },
    crater: { from: [0.6, 3.3, 7.4], at: [0, -0.15, -0.6] },
    globe: { from: [0, 0.8, 8.6], at: [0, 0, 0] },
    land: { from: [0.3, 1.5, 8.4], at: [0, 1.25, 0] },
    burrow: { from: [1.7, 0.75, 4.6], at: [1.55, 0.42, 1.2] },
  },
  params: {
    mode: { label: 'Show', value: 'comet', options: [{ value: 'comet', label: 'A comet', view: 'home' }, { value: 'nucleus', label: 'Its nucleus' }, { value: 'meteor', label: 'A shooting star' }, { value: 'impact', label: 'The great impact', view: 'ground' }] },
    day: { label: 'Days from the closest point', min: -125, max: 125, step: 1, value: -40, format: (v) => `${v < 0 ? '−' : '+'}${Math.abs(v)}`, when: (p) => p.mode === 'comet' },
    light: { label: 'Sunlight pushes on dust', value: true, when: (p) => p.mode === 'comet' },
    wind: { label: 'Solar wind blows', value: true, when: (p) => p.mode === 'comet' },
    stream: { label: 'Show old dust and the Earth', value: false, when: (p) => p.mode === 'comet' },
    dist: { label: 'Distance from the Sun', min: 0.6, max: 6, step: 0.05, value: 1, format: (v) => `${fmt(v, 1)} × Sun–Earth`, when: (p) => p.mode === 'nucleus' },
    cut: { label: 'Cut it open', value: false, when: (p) => p.mode === 'nucleus' },
    size: { label: 'Size of the piece', min: -0.3, max: 3, step: 0.01, value: 0.48, format: (v) => { const mm = 10 ** v; return mm < 9.95 ? `${fmt(mm, 1)} mm` : mm < 995 ? `${fmt(mm / 10, 0)} cm` : `${fmt(mm / 1000, 1)} m`; }, when: (p) => p.mode === 'meteor' && !p.close },
    fast: { label: 'Speed of arrival', min: 11, max: 72, step: 1, value: 66, unit: 'km/s', when: (p) => p.mode === 'meteor' && !p.close },
    close: { label: 'Look at the grain itself', value: false, when: (p) => p.mode === 'meteor' },
    look: { label: 'Look at', value: 'ground', options: [{ value: 'ground', label: 'The crater' }, { value: 'globe', label: 'The Earth' }, { value: 'land', label: 'A place far away' }], when: (p) => p.mode === 'impact' },
    after: { label: 'Time', min: -1, max: 9, step: 0.01, value: -0.8, format: since, when: (p) => p.mode === 'impact' },
  },
  actions: { pass: 'Let the comet come', fall: { label: 'Shooting star', primary: true }, hit: 'Impact', reset: 'Reset' },
  readouts: { a: { comet: 'Time', nucleus: 'The comet is', meteor: 'What happens', impact: 'Time' }, b: { comet: 'Speed', nucleus: 'Ice in the Sun', meteor: 'Speed', impact: 'What happens' }, c: { comet: 'From the Sun', nucleus: 'From the Sun', meteor: 'Brightest', impact: 'Size' }, d: { comet: 'Sunlit ice loses', nucleus: 'Sunlit ice loses', meteor: 'Mass and energy', impact: 'For the Earth' } },
  notes: {
    head: { title: 'The head', text: 'A cloud of gas and dust around a lump of ice of only a few kilometres. Drawn far too big.' },
    ions: { title: 'Gas tail', text: 'Charged gas, blown straight away from the Sun by the solar wind at about 400 kilometres per second.' },
    jets: { title: 'Jets', text: 'Sunlit ice turns straight into gas and carries dust along. The night side stays quiet.' },
    crust: { title: 'Darker than coal', text: 'A crust of dust covers the ice. It reflects only about four percent of the light.' },
    streak: { title: 'The streak', text: 'Not a star: glowing air and vapour behind a grain, some 90 to 110 kilometres up.' },
    front: { title: 'Hit by air', text: 'At 66 kilometres per second every molecule of air knocks atoms out of the grain and makes them glow.' },
    rock: { title: 'The asteroid', text: 'About 12 kilometres wide and 20 kilometres per second fast. Block, asteroid and crater have the same scale.' },
    veil: { title: 'Dust, soot and sulphur', text: 'Fine material goes round the whole Earth and keeps the sunlight out for many months.' },
    trike: { title: 'Triceratops', text: 'A plant eater of several tonnes. It needs masses of fresh leaves every day.' },
  },
  anchors: ['dust', 'sunside', 'earthHere', 'inside', 'watcher', 'jet10', 'atoms', 'bowl', 'peak', 'site', 'far', 'rex', 'plants', 'small', 'ferns', 'curtain'],
  chart: { height: 120, label: 'Gas from the comet, brightness of the shooting star, or sunlight and cold after the impact' },

  build(s) {
    const { p } = s;
    const stars = starfield(s, { n: s.low ? 350 : 800, r: 90, size: 0.17, band: true }); s.scene.add(stars);
    const scenes = { comet: comet(s), nucleus: nucleus(s), meteor: meteor(s), impact: impact(s) };
    const now = () => scenes[p.mode], tell = () => { now().tell(); s.lab.redraw(); };
    let clock = 0;
    const show = () => {
      for (const [k, m] of Object.entries(scenes)) m.root.visible = k === p.mode;
      s.key.color.set('#fff6e8'); s.hemi.color.set('#ffffff'); s.key.castShadow = p.mode === 'impact' && p.look === 'land'; stars.visible = true;
      now().show(); tell();
    };
    return {
      on: {
        mode: show, look: show, day: (v) => scenes.comet.jump(v), light: () => scenes.comet.seed(), wind() {}, stream: () => scenes.comet.show(), dist() { tell(); }, cut: () => scenes.nucleus.show(),
        size: () => scenes.meteor.plan(), fast: () => scenes.meteor.plan(), close() { if (p.mode === 'meteor') show(); }, after() { if (p.mode === 'impact') { scenes.impact.draw(); tell(); } },
      },
      act: {
        pass() { s.set('mode', 'comet'); scenes.comet.start(); }, fall() { s.set('mode', 'meteor'); s.set('close', false); scenes.meteor.go(); },
        hit() { s.set('mode', 'impact'); s.set('after', -1); scenes.impact.run(true); },
        reset() { for (const [k, v] of Object.entries({ day: -40, light: true, wind: true, stream: false, dist: 1, cut: false, size: 0.48, fast: 66, close: false, after: -0.8, look: 'ground' })) s.set(k, v); scenes.impact.run(false); scenes.comet.start(); scenes.meteor.go(); show(); },
      },
      update(dt, t) { now().update(dt, t); if ((clock += dt) < 0.1) return; clock = 0; tell(); },
      chart(ctx, w, h, c) { ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; ctx.lineWidth = 1; now().chart(ctx, w, h, c); },
    };
  },
};

// ---------- small tools ----------

/** Soft round puffs of light or smoke, moved by the processor: .put(i, x, y, z, size, r, g, b, alpha), then .done(). */
function puffs(s, root, n, { add = true } = {}) {
  const { THREE, TSL: T } = s, at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), col = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  at.setUsage(THREE.DynamicDrawUsage); col.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), a = T.instancedDynamicBufferAttribute(at), c = T.instancedDynamicBufferAttribute(col);
  m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = c.rgb; const d = T.smoothstep(0.5, 0, T.length(T.uv().sub(0.5))); m.opacityNode = d.mul(d).mul(c.a);
  const mesh = new THREE.Sprite(m); mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 3; root.add(mesh);
  const A = at.array, C = col.array;
  return { mesh, n, put(i, x, y, z, k, r, g, b, o) { const j = i * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = k; C[j] = r; C[j + 1] = g; C[j + 2] = b; C[j + 3] = o; }, hide(i) { A[i * 4 + 3] = 0; C[i * 4 + 3] = 0; }, done() { at.needsUpdate = true; col.needsUpdate = true; } };
}
const frame = (ctx, w, h, c, L = 48) => { ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, 18); ctx.lineTo(L, h - 18); ctx.lineTo(w - 12, h - 18); ctx.stroke(); return { L, R: w - 12, T: 18, B: h - 18 }; };
const curve = (ctx, n, fx, fy, colour) => { ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx[i ? 'lineTo' : 'moveTo'](fx(i / n), fy(i / n)); ctx.stroke(); };
const dot = (ctx, x, y, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); };

// ---------- 1. Halley's Comet ----------

function comet(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), U = 2.35, SX = 1.5; // U: scene units per AU; SX: place of the Sun
  // Path of 1P/Halley: seen in its own plane, closest point to the right. P, Q, W: that plane in the frame of the Earth's path.
  const E = 0.967, Ap = 17.83, N = 58.42 * RAD, I = 162.26 * RAD, O = 111.33 * RAD, sn = Math.sin, cs = Math.cos;
  const P = [cs(N) * cs(O) - sn(N) * sn(O) * cs(I), sn(N) * cs(O) + cs(N) * sn(O) * cs(I), sn(O) * sn(I)], Q = [-cs(N) * sn(O) - sn(N) * cs(O) * cs(I), -sn(N) * sn(O) + cs(N) * cs(O) * cs(I), cs(O) * sn(I)], W = [sn(N) * sn(I), -cs(N) * sn(I), cs(I)];
  const scene = (x, y, z, out = V()) => out.set(SX + x * U, z * U, -y * U), planet = (l, out) => scene(cs(l) * P[0] + sn(l) * P[1], cs(l) * Q[0] + sn(l) * Q[1], cs(l) * W[0] + sn(l) * W[1], out);
  const state = (day) => { // days from the closest point → place and speed in the plane (AU, AU per day)
    const n = Math.sqrt(GS / Ap ** 3), m = n * day; let e = Math.sign(m || 1) * Math.min(Math.PI, Math.cbrt(6 * Math.abs(m)) * 0.8 + 0.02); for (let i = 0; i < 30; i++) e -= clamp((e - E * sn(e) - m) / (1 - E * cs(e)), -0.5, 0.5);
    const r = Ap * (1 - E * cs(e)), b = Math.sqrt(1 - E * E), k = (n * Ap * Ap) / r; return { x: Ap * (cs(e) - E), y: Ap * b * sn(e), u: -k * sn(e), v: k * b * cs(e), r };
  };
  const star = sun(s, { r: 0.27 }); star.position.x = SX; const lamp = new THREE.PointLight('#fff4e0', 3.4, 0, 0); star.add(lamp); root.add(star);
  const tubeOf = (pts, r, c, o, closed) => { const m = s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), 260, r, 6, closed), c, { plain: true, opacity: o }); root.add(m); return m; };
  tubeOf(Array.from({ length: 120 }, (_, i) => { const q = state(-190 + (i / 119) * 380); return scene(q.x, q.y, 0); }), 0.006, '#9fb4d8', 0.5);
  const home = s.group(); root.add(home); const ring = tubeOf(Array.from({ length: 90 }, (_, i) => planet((i / 90) * TAU)), 0.006, '#6fa3dd', 0.7, true), earth = globe(s, { r: 0.13, real: true, light: star }); home.add(ring, earth);
  const rand = s.rng(4), old = puffs(s, home, s.low ? 500 : 900);
  for (let i = 0; i < old.n; i++) { const day = rand.gauss() * 210, q = state(day), w = 0.05 * (1 + q.r * 0.3), v = scene(q.x + rand.gauss() * w, q.y + rand.gauss() * w, rand.gauss() * w * 0.8); old.put(i, v.x, v.y, v.z, 0.05 + rand() * 0.04, 0.95, 0.78, 0.55, 0.42); } old.done();
  const head = s.group(s.ball(0.035, 'white', { plain: true })), coma = s.glow('#d6f0ff', 0.62, { opacity: 0.6 }); head.add(coma); root.add(head);
  const ray = s.rope(1, '#fff0c0', { r: 0.004, plain: true, opacity: 0.35 }); root.add(ray.bodies.mesh, ray.joints.mesh);
  const dust = puffs(s, root, s.low ? 700 : 1500), ions = puffs(s, root, s.low ? 200 : 560), G = Array.from({ length: dust.n }, () => ({ on: false })), J = Array.from({ length: ions.n }, () => [rand(), rand.gauss(), rand.gauss(), rand()]);
  let day = p.day, next = 0, owed = 0, now = state(day);
  /** One step of the grains. Light pushes them outwards, so for them the Sun seems to pull less: by the part b. */
  const step = (dt) => {
    day += dt; now = state(day); owed += dt * 17 * Math.min(1.25, ice(now.r).gas / GAS1);
    while (owed > 1) { owed--; const g = G[next = (next + 1) % G.length], back = rand() * dt; Object.assign(g, { on: true, age: back, x: now.x - now.u * back, y: now.y - now.v * back, z: 0, u: now.u + rand.gauss() * 0.00055, v: now.v + rand.gauss() * 0.00055, w: rand.gauss() * 0.00055, b: p.light ? 0.04 + 0.62 * rand() ** 1.7 : 0 }); }
    for (const g of G) if (g.on) { const r2 = g.x * g.x + g.y * g.y + g.z * g.z, f = (-GS * (1 - g.b) * dt) / (r2 * Math.sqrt(r2)); g.u += f * g.x; g.v += f * g.y; g.w += f * g.z; g.x += g.u * dt; g.y += g.v * dt; g.z += g.w * dt; if ((g.age += dt) > 78) g.on = false; }
  };
  const seed = () => { const to = day; for (const g of G) g.on = false; day = to - 78; for (let i = 0; i < 78; i++) step(1); };
  const tip = V(), mid = V(), c = V(), out = V();
  const draw = () => {
    scene(now.x, now.y, 0, c); head.position.copy(c); const q = Math.min(1.25, ice(now.r).gas / GAS1), k = 0.25 + 0.75 * Math.sqrt(q); coma.scale.setScalar(0.62 * k); out.set(now.x / now.r, 0, -now.y / now.r);
    G.forEach((g, i) => { if (!g.on) return dust.hide(i); const f = 1 - g.age / 78; dust.put(i, SX + g.x * U, g.z * U, -g.y * U, 0.075 + g.age * 0.0046, 1, 0.8, 0.5, 0.25 * Math.sqrt(f) * Math.min(1, 0.12 + g.age * 0.06)); }); dust.done();
    // Gas: each packet has been blown for up to five days, faster and faster; the comet has moved on meanwhile.
    J.forEach(([a0, b, d, e], i) => { const age = a0 * 5, far = p.wind ? 0.035 * age + 0.024 * age * age : 0.02 * a0, w = (p.wind ? 0.012 + 0.012 * age : 0.05 * a0 + 0.02), lag = p.wind ? age * 0.25 : 0; ions.put(i, c.x + (out.x * far - now.u * lag) * U + b * w * U, d * w * U, c.z + (out.z * far + now.v * lag) * U + b * w * out.x * U, 0.09 + 0.045 * age, 0.35, 0.62, 1, clamp(q, 0, 1) * 0.62 * (1 - a0 * a0) * (0.5 + 0.5 * e)); }); ions.done();
    tip.copy(c).addScaledVector(out, p.wind ? 1.15 : 0.12); ray.set([star.position, V().copy(c).addScaledVector(out, 0.1)]); ray.show(true);
    let n = 0; mid.set(0, 0, 0); for (const g of G) if (g.on && g.age > 20 && g.age < 42 && g.b > (p.light ? 0.15 : -1)) { mid.x += SX + g.x * U; mid.y += g.z * U; mid.z -= g.y * U; n++; } if (n) mid.divideScalar(n); else mid.copy(c);
    planet((140.5 + 0.98565 * day) * RAD, earth.position); // as in 1986, when it was here last
  };
  const on = (f) => () => root.visible && f(), busy = () => ice(now.r).gas / GAS1 > 0.06;
  s.anchor('head', on(() => c)); s.anchor('ions', on(() => busy() && V().lerpVectors(c, tip, 0.5))); s.anchor('dust', on(() => busy() && mid)); s.anchor('sunside', on(() => [SX, 0.1, 0]));
  s.anchor('earthHere', on(() => p.stream && earth.position));
  s.label('gas tail', on(() => busy() && p.wind && !p.stream && tip), { side: 'top', tone: 'cold' }); s.label('dust tail', on(() => busy() && !p.stream && mid.distanceTo(c) > 0.25 && mid), { side: 'bottom', tone: 'warn' }); s.label('Earth', on(() => p.stream && earth.position), { side: 'top', plain: true });
  return {
    root, seed, start() { s.set('day', -124); day = -124; seed(); draw(); }, jump(v) { if (Math.abs(v - day) < 1.6) return; day = v; seed(); if (root.visible) draw(); },
    show() { s.key.intensity = 0; s.hemi.intensity = 0.25; home.visible = p.stream; if (!G.some((g) => g.on)) seed(); draw(); },
    update(dt) { let left = dt * 13; while (left > 1e-6) { const d = Math.min(0.5, left); step(d); left -= d; } if (day > 125) { day = -125; seed(); } s.set('day', Math.round(day)); draw(); }, // 13 days a second
    tell() { const v = Math.hypot(now.u, now.v) * KMS, D = Math.round(Math.abs(day)); s.read('a', D ? `${D} days ${day < 0 ? 'before' : 'after'} the closest point` : 'Closest to the Sun'); s.read('b', `${fmt(v, 0)} km/s`); s.read('c', `${fmt(now.r * AU, 0)} million km`); s.read('d', `${fmt(ice(now.r).gas, 0)} kg per m² and day`); },
    chart(ctx, w, h, k) {
      const { L, R, T, B } = frame(ctx, w, h, k), X = (d) => L + ((d + 125) / 250) * (R - L), top = ice(0.587).gas * 1.08, Y = (g) => B - (g / top) * (B - T);
      ctx.fillStyle = k.muted; ctx.fillText('gas from one square metre of sunlit ice (kg per day)', L, 12); ctx.textAlign = 'right'; ctx.fillText('100', L - 5, Y(100) + 4); ctx.fillText('0', L - 5, B + 3); ctx.textAlign = 'center'; for (const d of [-100, 0, 100]) ctx.fillText(d ? `${d > 0 ? '+' : '−'}100 days` : 'closest', X(d), h - 4);
      curve(ctx, 90, (f) => X(-125 + f * 250), (f) => Y(ice(state(-125 + f * 250).r).gas), k.accent); dot(ctx, X(clamp(day, -125, 125)), Y(ice(now.r).gas), k.hot);
    },
  };
}

// ---------- 2. the nucleus ----------

function nucleus(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), body = s.group(); root.add(body);
  // Two lobes and a neck, with pits, like comet 67P that the Rosetta probe visited. One unit is about a kilometre.
  const clay = (k) => [{ ball: [-0.75, 0, 0], r: [1.25 * k, 0.95 * k, 0.85 * k], turn: [0.2, 0.1, 0.15] }, { ball: [-1.3, 0.35, 0.1], r: [0.6 * k, 0.55 * k, 0.7 * k] }, { limb: [[0, 0.15, 0], [0.7, 0.4, 0]], r: [0.5 * k, 0.42 * k], melt: 0.3 }, { ball: [1.05, 0.5, 0], r: [0.75 * k, 0.62 * k, 0.66 * k], turn: [0, 0.3, 0.4] }, { ball: [1.4, 0.75, 0.15], r: [0.42 * k, 0.4 * k, 0.45 * k] }];
  const pits = [[-1.2, 0.55, 0.98, 0.42], [1.3, 0.35, 0.88, 0.4], [-0.3, 0.92, 0.5, 0.3], [-0.5, -0.65, 0.88, 0.32], [0.6, 1.12, 0.2, 0.25], [-1.95, -0.1, 0.5, 0.3], [1.75, 0.95, 0.4, 0.2], [-1.0, -0.2, 1.02, 0.2], [-1.6, 0.9, -0.3, 0.3], [0.9, 0.9, -0.6, 0.3], [-0.9, 0.4, -1.0, 0.4]].map(([x, y, z, r]) => ({ ball: [x, y, z], r, cut: true, melt: 0.07 }));
  const look = { cell: 0.046, melt: 0.2, tex: 'rock', texSize: 1.3 }, dark = '#5d554d', whole = s.sculpt([...clay(1), ...pits], dark, look); body.add(whole);
  const slice = (z) => ({ ball: [0, 0, 40 + z], r: 40, cut: true, melt: 0.01 }), shell = s.sculpt([...clay(1), ...pits.filter((q) => q.ball[2] < 0), slice(0)], dark, look), core = s.sculpt([...clay(0.93), slice(0.015)], '#8b9499', { ...look, tex: 'stone', texSize: 0.9 }), open = s.group(shell, core); body.add(open);
  // The cut face: lumps of ice, dust and stones, frozen together.
  const rand = s.rng(8), bits = s.many('ball', 420, 'white', { r: 0.05 }), solid = fieldOf([...clay(0.93), slice(0.015)], 0.2); open.add(bits.mesh);
  for (let i = 0, n = 0; i < 9000 && n < 420; i++) { const x = rand.range(-2.2, 2.2), y = rand.range(-1.1, 1.5), k = 0.25 + 1.5 * rand() ** 4; if (solid(x, y, -0.03) < -0.03 - 0.03 * k) bits.at(n, x, y, 0.004, k).tint(n++, ['#dff0f5', '#54493f', '#a8c6d2', '#6f6051', '#8d7f70'][i % 5]); } bits.done();
  // Boulders and vents sit on corners of the skin.
  const pos = whole.geometry.attributes.position, nor = whole.geometry.attributes.normal, pick = (n) => Array.from({ length: n }, () => { const i = Math.floor(rand() * pos.count); return [V().fromBufferAttribute(pos, i), V().fromBufferAttribute(nor, i)]; });
  const stones = s.many(s.blob(0.05, dark, { flat: true, seg: 1, bump: 0.5, seed: 3 }).geometry, 90, '#6d645a'); body.add(stones.mesh); stones.mesh.visible = true; pick(90).forEach(([v], i) => stones.at(i, v.x, v.y, v.z, 0.35 + rand() ** 3 * 1.6)); stones.done();
  const vents = pick(26), gas = puffs(s, root, s.low ? 450 : 1500), J = Array.from({ length: gas.n }, () => ({ on: false, v: V(), q: V(), age: 0, life: 1 })), away = V(1, -0.18, 0.05).normalize(), sunDir = away.clone().negate(), m = new THREE.Matrix4(), w = V(), n = V();
  const shine = s.arrow('sun', { r: 0.035, plain: true }), rays = [0.75, -0.05].map((y) => { const a = s.arrow('sun', { r: 0.035, plain: true }); root.add(a); return a.set([-4, y + 0.55, 0], [-2.95, y + 0.36, 0]); }); root.add(shine); shine.set([-4, 0.15, 0], [-2.95, -0.04, 0]);
  let turn = 0, owed = 0, best = V(-2.1, 0.4, 0);
  const on = (f) => () => root.visible && f();
  s.anchor('jets', on(() => best)); s.anchor('crust', on(() => [0.95, 0.85, p.cut ? 0 : 0.6])); s.anchor('inside', on(() => p.cut && [-0.55, 0.05, 0.05])); s.label('sunlight', on(() => [-4, 0.9, 0]), { side: 'top', tone: 'warn' }); s.label('about 4 km', on(() => [0, -1.15, 0]), { side: 'bottom', plain: true });
  return {
    root, show() { s.key.position.set(-8, 1.6, 2.6); s.key.intensity = 3.4 / Math.sqrt(p.dist); s.hemi.intensity = 0.55; whole.visible = stones.mesh.visible = !p.cut; open.visible = p.cut; if (p.cut) turn = 0; },
    update(dt) {
      if (!p.cut) turn += dt * 0.16; body.rotation.y = p.cut ? 0 : turn; body.updateMatrixWorld(); s.key.intensity = 3.4 / Math.sqrt(p.dist); m.copy(body.matrixWorld); const q = ice(p.dist).gas / GAS1;
      owed += dt * (s.low ? 160 : 560) * Math.min(1.7, q); let i = 0, top = 0;
      for (let tries = 0; owed > 1 && tries < 120; tries++) {
        const [v0, n0] = vents[Math.floor(rand() * vents.length)]; n.copy(n0).transformDirection(m); const sunny = n.dot(sunDir); if (sunny < 0.12 || (p.cut && v0.z > 0)) continue; owed -= 1; if (rand() > sunny + 0.2) continue;
        while (i < J.length && J[i].on) i++; if (i === J.length) { owed = 0; break; } const g = J[i]; g.on = true; g.age = 0; g.life = 1.5 + rand() * 1.6; g.q.copy(v0).applyMatrix4(m); if (sunny > top) { top = sunny; best.lerp(w.copy(g.q).addScaledVector(n, 0.25), 0.03); } g.v.copy(n).multiplyScalar(0.75 + rand() * 0.5).add(w.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.3));
      }
      J.forEach((g, k) => { if (!g.on) return gas.hide(k); g.age += dt; if (g.age > g.life) { g.on = false; return gas.hide(k); } g.v.addScaledVector(away, dt * 0.42); g.q.addScaledVector(g.v, dt); const f = g.age / g.life; gas.put(k, g.q.x, g.q.y, g.q.z, 0.06 + 0.42 * f, 0.8, 0.9, 1, 0.2 * (1 - f) * Math.min(1, g.age * 6)); }); gas.done();
    },
    tell() { const i = ice(p.dist); s.read('a', p.dist > 3.2 ? 'Frozen and quiet' : p.dist > 2.2 ? 'Waking up' : 'Active'); s.read('b', `${fmt(i.T - 273.15, 0).replace('-', '−')} °C`); s.read('c', `${fmt(p.dist * AU, 0)} million km`); s.read('d', i.gas < 0.5 ? `${fmt(i.gas * 1000, 0)} g per m² and day` : `${fmt(i.gas, 0)} kg per m² and day`); },
    chart(ctx, W, h, k) {
      const { L, R, T, B } = frame(ctx, W, h, k), X = (d) => L + ((d - 0.6) / 5.4) * (R - L), top = ice(0.6).gas * 1.05, Y = (g) => B - (g / top) * (B - T);
      ctx.fillStyle = k.muted; ctx.fillText('gas from one square metre of sunlit ice (kg per day)', L, 12); ctx.textAlign = 'right'; ctx.fillText('100', L - 5, Y(100) + 4); ctx.textAlign = 'center'; for (const [d, t] of [[1, 'Earth'], [1.52, 'Mars'], [5.2, 'Jupiter']]) ctx.fillText(t, X(d), h - 4);
      curve(ctx, 80, (f) => X(0.6 + f * 5.4), (f) => Y(ice(0.6 + f * 5.4).gas), k.accent); dot(ctx, X(p.dist), Y(ice(p.dist).gas), k.hot);
    },
  };
}

// ---------- 3. a shooting star ----------

function meteor(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), KM = 1 / 20, X0 = -2.6; // 20 km are one unit
  const night = s.group(), near = s.group(); root.add(night, near);
  // Hills at night, trees and somebody who looks up. They are drawn much too big for this scale.
  const hill = (x, z) => 0.16 * wobble(x * 0.55, z * 0.7, 3) + 0.1 * wobble(x * 1.3, 2, z) + smooth(-1.5, -5, z) * 0.55 * (1 + wobble(x * 0.5, 1, 5)) - 0.12;
  const land = s.surface(90, 40, 22, 9, '#5d7850', { rough: 1, tex: 'grass', texSize: 1.2 }); land.set(hill); land.position.z = -1.2; night.add(land); const high = (x, z) => hill(x, z + 1.2);
  const spots = [[-5.2, -1.4, 1], [-4.5, -2.1, 1.25], [-3.7, -1.7, 0.85], [3.9, -1.9, 1.15], [4.8, -1.3, 0.95], [5.7, -2.2, 1.3], [2.9, -2.8, 0.9]]; for (const [x, z, h] of spots) { const t = tree(s, { h, kind: 'pine', seed: 1 + (Math.round(h * 20) % 2) }); t.position.set(x, high(x, z) - 0.03, z); night.add(t); }
  const who = person(s, { h: 0.78, shirt: 'orange', sleeves: 'long', hairstyle: 'long' }), kid = person(s, { h: 0.56, child: true, shirt: 'teal' }); who.position.set(1.15, high(1.15, 0.6), 0.6); kid.position.set(1.62, high(1.62, 0.7), 0.7); who.rotation.y = -2.5; kid.rotation.y = -2.7; who.pose({ rArm: [-2.35, 0, 0], head: [-0.45, 0, 0] }); kid.pose({ head: [-0.55, 0, 0], lArm: [-0.2, 0, 0] }); night.add(who, kid);
  for (const y of [50, 100]) { const r = s.rope(1, '#8fa6cc', { r: 0.005, plain: true, opacity: 0.4 }); night.add(r.bodies.mesh, r.joints.mesh); r.set([[-5.6, y * KM, -1], [5.6, y * KM, -1]]); s.label(`${y} km`, () => night.visible && root.visible && [4.6, y * KM, -1], { side: 'top', plain: true }); }
  const jet = plane(s, { l: 0.42 }); jet.position.set(3.1, 10 * KM + 0.32, 0.2); night.add(jet); s.label('airliner, 10 km', () => night.visible && root.visible && jet.position, { side: 'top', plain: true });
  const trail = puffs(s, night, 260), headA = s.glow('#fff2d0', 1, { opacity: 0.95 }), piece = s.ball(0.02, '#ffd9a0', { plain: true }); night.add(headA, piece);

  let run = [], t = 0, slow = 0.2, peak = 1, info = {};
  /** The flight, step by step: air brakes the piece, and its energy tears off material. Metres, kilograms, seconds. */
  const plan = () => {
    const d = 10 ** p.size / 1000, fluffy = d < 0.02, rho = fluffy ? 1000 : 3300, m0 = (rho * Math.PI * d ** 3) / 6, heat = fluffy ? 0.7 : 0.7 / (1 + (d / 0.03) ** 0.8), Q = fluffy ? 4e6 : 8e6; let m = m0, v = p.fast * 1000, h = 125, x = 0, time = 0; run = [];
    for (let i = 0; i < 60000 && h > 0; i++) {
      const dt = Math.min(0.004, 120 / v), a = 1.21 * (m / rho) ** (2 / 3), q = air(h) * v * v; const dv = (q * a) / m, loss = Math.min(m / dt, ((heat * a * q * v) / 2 / Q) * smooth(2500, 6000, v)), glow = 0.01 * (loss * v * v) / 2;
      v -= dv * dt; m -= loss * dt; time += dt; h -= (v * dt * Math.SQRT1_2) / 1000; x += (v * dt * Math.SQRT1_2) / 1000; if (i % 3 === 0) run.push({ t: time, h, x, v, m, glow }); if (m < m0 * 1e-4 || v < 2500) break;
    }
    peak = Math.max(...run.map((q) => q.glow)); info = { m0, E: (m0 * (p.fast * 1000) ** 2) / 2, left: run.at(-1).m / m0, end: run.at(-1), top: run.find((q) => q.glow === peak).h, lit: run.filter((q) => q.glow > peak * 0.05) }; info.time = info.lit.length ? info.lit.at(-1).t - info.lit[0].t : 0;
    slow = run.at(-1).t / 4.2; go();
  };
  const go = () => { t = 0; };
  const at = (q, out = V()) => out.set(X0 + q.x * KM, q.h * KM, 0), where = V(0, 5, 0);
  const draw = () => {
    const T = t * slow, end = run.at(-1), n = trail.n; let j = run.findIndex((q) => q.t > T); if (j < 0) j = run.length - 1; const q = run[j], bright = Math.sqrt(peak / 3000), vis = clamp(0.35 + bright * 0.3, 0.35, 1.5);
    for (let i = 0; i < n; i++) { const o = run[Math.floor((i / n) * run.length)], since2 = T - o.t; if (since2 < 0) { trail.hide(i); continue; } const g = (o.glow / peak) ** 0.6, fade = Math.exp(-since2 / (slow * 2.2)); at(o, where); trail.put(i, where.x, where.y, 0, (0.1 + 0.16 * g) * (0.8 + 0.4 * vis), 0.78 + 0.22 * g, 0.95, 0.78 - 0.12 * g, clamp(1.6 * g * fade, 0, 1)); } trail.done();
    at(q, where); const lit = T < end.t ? (q.glow / peak) ** 0.5 : 0; headA.position.copy(where); headA.scale.setScalar(0.1 + 1.1 * vis * lit); headA.visible = lit > 0.02; piece.position.copy(where); piece.visible = T < end.t;
    if (T >= end.t) { const b = run.find((o) => o.glow === peak); at(b, where); }
  };

  // The grain itself, in the stream of air. It stands still here and the air comes from the right.
  const grain = s.blob(0.95, '#6b5844', { bump: 0.32, seg: 6, seed: 5, squash: [1, 0.86, 0.9], tex: 'rock', texSize: 0.8 }), warm = s.blob(0.955, '#ff8a3c', { bump: 0.32, seg: 6, seed: 5, squash: [1, 0.86, 0.9], plain: true }); near.add(grain, warm);
  { const T = s.TSL, m = warm.material = warm.material.clone(); m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; m.opacityNode = T.smoothstep(0.1, 0.95, T.normalize(T.positionGeometry).x).pow(1.5).mul(0.62); }
  const rand = s.rng(6), AIRN = s.low ? 90 : 170, HOT = s.low ? 200 : 700, gasM = s.many(pair(s), AIRN, '#7fb4f0'), hot = puffs(s, near, HOT), chips = s.many('ball', 90, '#ffcf7a', { r: 0.045, plain: true }); near.add(gasM.mesh, chips.mesh);
  const M = Array.from({ length: AIRN }, () => ({ x: rand.range(-4, 5), y: rand.range(-1.9, 1.9), z: rand.range(-1.5, 1.5), u: -9, v: 0, w: 0, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * TAU, rand() * TAU, 0)) })), H = Array.from({ length: HOT }, () => ({ on: false })); let nextH = 0, sizeNow = 1;
  const spray = (dt) => {
    sizeNow -= dt * 0.03; if (sizeNow < 0.55) sizeNow = 1; const R = 0.93 * sizeNow; grain.scale.setScalar(sizeNow); warm.scale.setScalar(sizeNow); grain.rotation.z = warm.rotation.z = 0;
    M.forEach((g, i) => {
      g.x += g.u * dt; g.y += g.v * dt; g.z += g.w * dt; const r = Math.hypot(g.x, g.y, g.z);
      if (r < R && g.u < -5) { // a hit: it bounces off and knocks out atoms
        const nx = g.x / r, ny = g.y / r, nz = g.z / r; g.u = nx * 2.5 - 1; g.v = ny * 3; g.w = nz * 3; g.x = nx * R * 1.02; g.y = ny * R * 1.02; g.z = nz * R * 1.02;
        for (let k = 0; k < 6; k++) { const h = H[nextH = (nextH + 1) % HOT]; Object.assign(h, { on: true, age: 0, x: g.x, y: g.y, z: g.z, u: nx * 1.6 + rand.gauss() * 0.7, v: ny * 2.2 + rand.gauss() * 0.8, w: nz * 2 + rand.gauss() * 0.8, c: k % 3 }); }
      }
      if (g.x < -4.6 || Math.abs(g.y) > 3 || Math.abs(g.z) > 2.6) Object.assign(g, { x: 4.6 + rand() * 1.2, y: rand.range(-1.9, 1.9), z: rand.range(-1.5, 1.5), u: -9, v: 0, w: 0 }); gasM.turn(i, g.x, g.y, g.z, 1, g.q);
    }); gasM.done();
    H.forEach((g, i) => { if (!g.on) { hot.hide(i); if (i < 90) chips.hide(i); return; } g.age += dt; g.u -= 7 * dt; g.x += g.u * dt; g.y += g.v * dt; g.z += g.w * dt; if (g.age > 1.1) g.on = false; const f = 1 - g.age / 1.1; hot.put(i, g.x, g.y, g.z, 0.14 + 0.4 * g.age, 1, 0.55 + 0.25 * (g.c === 1), 0.2 + 0.15 * (g.c === 2), 0.42 * f); if (i < 90) chips.at(i, g.x, g.y, g.z, f); }); hot.done(); chips.done();
  };
  near.position.y = 3.05; near.scale.setScalar(1.45); const beside = (x, y, z) => near.localToWorld(V(x, y, z));
  const on = (f) => () => root.visible && !p.close && f(), inn = (f) => () => root.visible && p.close && f();
  s.anchor('streak', on(() => { const b = run.find((o) => o.glow >= peak * 0.999); return b && at(b); })); s.anchor('watcher', on(() => [1.15, high(1.15, 0.6) + 0.72, 0.65])); s.anchor('jet10', on(() => jet.position)); s.anchor('front', inn(() => beside(0.86 * sizeNow, 0.18, 0.3))); s.anchor('atoms', inn(() => beside(-1.5, 0.7, 0.2)));
  s.label('molecules of air', inn(() => beside(2.6, 1.0, 0)), { side: 'top', tone: 'cold' }); s.label('atoms of the grain', inn(() => beside(-2.2, -0.9, 0)), { side: 'bottom', tone: 'warn' });
  plan();
  return {
    root, plan, go, show() { night.visible = !p.close; near.visible = p.close; s.key.position.set(p.close ? 6 : -4, 5, 7); s.key.intensity = p.close ? 2.6 : 1.5; s.key.color.set(p.close ? '#fff6e8' : '#b9ccff'); s.hemi.intensity = 0.6; go(); draw(); },
    update(dt) { if (p.close) return spray(dt); t += dt; if (t > 6.2) t = 0; jet.position.x = 3.1 - ((t * 0.02) % 1); draw(); },
    tell() {
      const T = t * slow, q = run.find((o) => o.t > T) || info.end, kg = info.m0; s.read('a', p.close ? 'The grain shrinks atom by atom' : T >= info.end.t ? (info.left < 0.001 ? 'Burnt up completely' : `${fmt(info.left * 100, 0)} % is left and falls to the ground`) : 'On its way through the air'); s.read('b', `${fmt(q.v / 1000, 0)} km/s`); s.read('c', `${fmt(info.top, 0)} km up`);
      const E = info.E / 1000; s.read('d', `${kg < 0.001 ? `${fmt(kg * 1e6, kg * 1e6 < 10 ? 1 : 0)} mg` : kg < 1 ? `${fmt(kg * 1000, 0)} g` : `${fmt(kg, 0)} kg`}, ${E < 1000 ? `${fmt(E, E < 10 ? 1 : 0)} kJ` : E < 1e6 ? `${fmt(E / 1000, 0)} MJ` : `${fmt(E / 4.184e6, 1)} t of explosive`}`);
    },
    chart(ctx, w, h, k) {
      const { L, R, T, B } = frame(ctx, w, h, k), X = (a) => L + (1 - a / 125) * (R - L), t0 = t * slow; ctx.fillStyle = k.hot; ctx.fillText('brightness', L, 12); ctx.fillStyle = k.accent; ctx.fillText('speed', L + 70, 12); ctx.fillStyle = k.muted; ctx.textAlign = 'right'; ctx.fillText('height above the ground →', R, 12); ctx.textAlign = 'center'; for (const a of [120, 100, 80, 60, 40, 20]) ctx.fillText(`${a} km`, X(a), h - 4);
      const line = (f, c2) => { ctx.strokeStyle = c2; ctx.lineWidth = 2; ctx.beginPath(); run.forEach((q, i) => { if (i % 4 && i < run.length - 1) return; ctx[i ? 'lineTo' : 'moveTo'](X(q.h), B - f(q) * (B - T)); }); ctx.stroke(); }; line((q) => q.v / 1000 / p.fast, k.accent); line((q) => q.glow / peak, k.hot); const q = run.find((o) => o.t > t0); if (q) dot(ctx, X(q.h), B - (q.glow / peak) * (B - T), k.hot);
    },
  };
}
/** Two atoms side by side: a molecule of air. */
function pair(s) { const { THREE } = s, A = new THREE.SphereGeometry(0.075, 12, 8), P = [], N = [], I = []; for (const x of [-0.05, 0.05]) { const o = P.length / 3; for (let i = 0; i < A.attributes.position.count; i++) { P.push(A.attributes.position.getX(i) + x, A.attributes.position.getY(i), A.attributes.position.getZ(i)); N.push(A.attributes.normal.getX(i), A.attributes.normal.getY(i), A.attributes.normal.getZ(i)); } for (const i of A.index.array) I.push(i + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }

// ---------- 4. Chicxulub, 66 million years ago ----------

function impact(s) {
  const { p } = s, root = s.add(s.group()), looks = { ground: ground(s, root), globe: veil(s, root), land: land(s, root) };
  let going = false; const now = () => looks[p.look];
  return {
    root, run(v) { going = v; }, draw() { now().draw(p.after); },
    show() { for (const [k, m] of Object.entries(looks)) m.root.visible = k === p.look; now().show(); now().draw(p.after); },
    update(dt, t) { if (going) { const u = p.after; s.set('after', Math.min(3, u + dt * (u < 0 ? 0.22 : u < 1.2 ? 0.42 : 0.2))); if (p.after >= 3) going = false; } now().update(dt, t); },
    tell() {
      const u = p.after, t = 10 ** u, L = lightAt(u), C = coldAt(u); s.read('a', since(u)); s.read('b', u < 0 ? '20 km/s, 60 times as fast as sound' : u < 3 ? 'Rock flies up at several km/s' : `${C > -0.5 ? 'As warm as before' : `${fmt(-C, 0)} °C colder on land`}`);
      s.read('c', u < 0 ? 'Asteroid: about 12 km wide' : u < 3 ? t > 90 ? `Crater: ${fmt(looks.ground.wide(t) * 2, 0)} km wide, with a peak in the middle` : `Crater: ${fmt(looks.ground.wide(t) * 2, 0)} km wide, ${fmt(looks.ground.deep(t), 0)} km deep` : 'Crater: 180 km wide'); s.read('d', u < 0 ? 'A normal day for everyone' : u < 3.3 ? 'Energy of several billion Hiroshima bombs' : `${L < 0.02 ? 'About 1' : fmt(L * 100, 0)} % of the sunlight reaches the ground`);
    },
    chart(ctx, w, h, k) {
      const { L, R, T, B } = frame(ctx, w, h, k), X = (u) => L + ((u + 1) / 10) * (R - L), Y = (f) => B - f * (B - T) * 0.9; ctx.fillStyle = k.warn; ctx.fillText('sunlight at the ground', L, 12); ctx.fillStyle = k.cold; ctx.fillText('temperature on land', L + 140, 12);
      ctx.fillStyle = k.muted; ctx.textAlign = 'right'; ctx.fillText('100 %', L - 4, Y(1) + 4); ctx.fillText('0 %', L - 4, B + 3); ctx.textAlign = 'center'; for (const [n, v] of [['1 s', 1], ['1 min', 60], ['1 hour', 3600], ['1 day', 86400], ['1 month', 2.63e6], ['1 year', SEC.year], ['30 years', 9.4e8]]) if (w > 480 || (v !== 2.63e6 && v !== 9.4e8)) ctx.fillText(n, clamp(X(Math.log10(v)), L + 10, R - 22), h - 4);
      curve(ctx, 160, (f) => X(-1 + f * 10), (f) => Y(lightAt(-1 + f * 10)), k.warn); curve(ctx, 160, (f) => X(-1 + f * 10), (f) => Y(0.92 + coldAt(-1 + f * 10) / 18), k.cold); ctx.strokeStyle = k.hot; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(p.after), T); ctx.lineTo(X(p.after), B); ctx.stroke();
    },
  };
}

/** A block of the Earth's crust, 240 km wide, cut through the place of the impact. 24 km are one unit, in every direction. */
function ground(s, parent) {
  const { p, THREE } = s, root = s.group(), V = (...a) => new THREE.Vector3(...a), K = 1 / 24; parent.add(root);
  // Shape of the crater (km): the bowl of the first seconds, the peak that shoots up in the middle, the wide shallow crater at the end.
  const wide = (t) => (t < 30 ? 50 * (t / 30) ** 0.4 : mix(50, 90, smooth(60, 600, t))), W1 = (t) => 1 - smooth(45, 190, t), W3 = (t) => smooth(230, 620, t);
  const relief = (r, t) => {
    if (t <= 0) return 0; const R = 50 * Math.min(1, (t / 30) ** 0.4), a = r / R, bowl = a < 1 ? -30 * (R / 50) * (1 - a * a) + 3.5 * a ** 6 : 3.5 * Math.exp(-(a - 1) * 4.5);
    const peak = 13 * Math.exp(-((r / 17) ** 2)) - 5.5 * Math.exp(-(((r - 42) / 20) ** 2)) + 2.2 * Math.exp(-(((r - 74) / 12) ** 2)), end = (r < 88 ? -1.7 * (1 - smooth(52, 88, r) * 0.75) : 0) + 1.25 * Math.exp(-(((r - 41) / 6.5) ** 2)) + 0.7 * Math.exp(-(((r - 89) / 5) ** 2));
    const w1 = W1(t), w3 = W3(t); return bowl * w1 + (1 - w1) * mix(peak, end, w3);
  };
  const deep = (t) => (t <= 0 ? 0 : Math.max(1, -Math.min(...[0, 10, 20, 30, 42, 55].map((r) => relief(r, t)))));
  const NX = s.low ? 90 : 160, NZ = s.low ? 32 : 60, top = s.surface(NX, NZ, 10, 4.4, '#ffffff', { paint: true, rough: 0.95 }); top.position.z = -2.2; root.add(top);
  // The cut: sediment, crust, mantle, each a strip whose corners follow the relief.
  const names = [['#d9c7a0', 'stone'], ['#a08a7c', 'rock'], ['#7d4a38', 'rock']], strips = names.map(([c, tex]) => { const g = new THREE.PlaneGeometry(10, 1, NX, 1), m = s.mesh(g, c, { tex, texSize: 1.4, rough: 0.95, side: 'double' }); root.add(m); return m; });
  const sides = [-5, 5].map((x) => [[0, 0.125, '#d9c7a0'], [0.125, 1.375, '#a08a7c'], [1.375, 2, '#7d4a38']].map(([a, b, c]) => root.add(s.box(0.02, b - a, 4.4, c, { at: [x, -(a + b) / 2, -2.2], tex: 'rock', r: 0 }))));
  const melt = new THREE.Color('#ff7a24'), sea = s.tone('#3f86a6'), shore = s.tone('#d9c7a0'), green = s.tone('#5f7f45'), ash = s.tone('#6f665c'), foam = s.tone('white'), c1 = new THREE.Color();
  const stone = s.blob(0.25, '#8b7f73', { bump: 0.35, seed: 2, tex: 'rock', texSize: 0.35, squash: [1, 0.85, 0.9] }), hot = s.glow('#ffb25a', 1.5, { opacity: 0.9 }), flash = s.glow('#fff0cf', 1, { opacity: 0 }), fire = puffs(s, root, 60), dir = V(0.55, 0.835, -0.1).normalize(); root.add(stone, hot, flash);
  const jet = plane(s, { l: 0.22 }); jet.position.set(-3.6, 10.7 * K + 0.02, -0.4); root.add(jet); s.label('height of an airliner', () => seen() && jet.position, { side: 'top', plain: true });
  const rand = s.rng(11), bits = puffs(s, root, s.low ? 500 : 1300, { add: false }), B = Array.from({ length: bits.n }, () => { const f = 0.24 + 0.76 * Math.sqrt(rand()), a = rand() * TAU, v = 0.72 * f ** -1.8 * rand.range(0.85, 1.2), up = rand.range(40, 58) * RAD; return { r: 50 * f, a, t0: 30 * f ** 2.5, u: v * Math.cos(up), w: v * Math.sin(up), h: f < 0.5, k: rand() }; });
  let last = null; const seen = () => root.visible && parent.visible;
  const draw = (u) => {
    const t = u < 0 ? 0 : 10 ** u, R = wide(t);
    if (last !== u) {
      last = u; const cool = 1 - smooth(1.2, 5.2, u), wave = t > 60 ? 55 + 0.16 * (t - 60) : -99;
      top.set((x, z) => relief(Math.hypot(x, z - 2.2) / K, t) * K, (x, z, y) => {
        const X = x, Z = z - 2.2, r = Math.hypot(X, Z) / K, n = wobble(X * 1.7, Z * 1.7, 4) * 0.5 + wobble(X * 5, Z * 5, 1) * 0.2, coast = Z * 0.9 + X * 0.35 + 1.35 + n * 0.5; // sea in the north, a low coast in the south
        c1.copy(coast < 0 ? sea : coast < 0.14 ? shore : green); if (coast < 0 && t > 0 && Math.abs(r - wave) < 7) c1.lerp(foam, 0.75 * (1 - Math.abs(r - wave) / 7));
        if (t > 0) { c1.lerp(ash, smooth(R * 2.6, R * 1.05, r + n * 14) * smooth(0, 1.5, u)); const m = smooth(R * 0.98, R * 0.55, r + n * 10); c1.lerp(melt, m * (0.25 + 0.75 * cool) * (0.75 + 0.35 * n)); if (cool < 0.4) c1.lerp(ash, (0.4 - cool) * m * 1.6); } return c1;
      });
      strips.forEach((m, k) => {
        const g = m.geometry.attributes.position; for (let i = 0; i <= NX; i++) {
          const x = -5 + (i / NX) * 10, r = Math.abs(x) / K, y = relief(r, t), rim = smooth(R * 0.92, R * 1.35, r), sed = t > 0 ? 3 * rim : 3, lift = t > 0 ? (1 - W1(t)) * mix(9, 2.5, W3(t)) * Math.exp(-((r / 32) ** 2)) - W1(t) * smooth(0, 12, t) * 3.2 * Math.exp(-((r / 34) ** 2)) : 0;
          const edge = [y, Math.min(y, y - sed + 0.001), Math.min(y - sed - 0.5, -33 + lift), -48], a = edge[k], b = edge[k + 1]; g.setXYZ(i, x, a * K, 0); g.setXYZ(i + NX + 1, x, b * K, 0);
        } g.needsUpdate = true;
      });
    }
    const far = u < 0 ? -u * 240 : 0, low = u < 0; stone.visible = low; stone.position.copy(dir).multiplyScalar((far + 5) * K); stone.rotation.set(u * 3, u * 2, 0); hot.visible = low && far < 170; hot.position.copy(stone.position).addScaledVector(dir, 0.12); hot.material.opacity = 0.9 * smooth(170, 60, far);
    for (let i = 0; i < fire.n; i++) { const d = i * 0.055 + 0.1; if (!low || far > 150) { fire.hide(i); continue; } const k = smooth(150, 70, far + d * 12) * (1 - i / 60); fire.put(i, stone.position.x + dir.x * d, stone.position.y + dir.y * d, stone.position.z + dir.z * d, 0.55 - i * 0.005, 1, 0.62 - i * 0.004, 0.25, 0.42 * k); } fire.done();
    const grow = t > 0 ? Math.min(11, 1.5 + t * 0.32) : 0; flash.visible = t > 0 && t < 55; if (flash.visible) { flash.scale.setScalar(grow); flash.position.set(0, 0.3 + t * 0.01, 0); flash.material.opacity = (s.calm ? 0.5 : 0.95) * smooth(55, 2, t); }
    // Every piece flies its own real arc under gravity.
    B.forEach((b, i) => { const q = t - b.t0; if (t <= 0 || q < 0) return bits.hide(i); const y = b.w * q - (0.00981 * q * q) / 2; if (y < -0.5) return bits.hide(i); const r = (b.r + b.u * q) * K, x = Math.cos(b.a) * r, z = -Math.abs(Math.sin(b.a)) * r; if (Math.abs(x) > 5.4 || z < -4.6 || y * K > 7) return bits.hide(i); const w = b.h ? smooth(120, 0, q) : 0; bits.put(i, x, y * K + 0.02, z, 0.09 + 0.16 * smooth(0, 200, q) + b.k * 0.06, mix(0.5, 1, w), mix(0.44, 0.6, w), mix(0.38, 0.25, w), 0.75); }); bits.done();
  };
  const at = (r, z = 0.03) => () => seen() && p.after >= 0 && [r * K, relief(Math.abs(r), 10 ** p.after) * K, z];
  s.anchor('rock', () => seen() && p.after < 0 && stone.position); s.anchor('bowl', at(-14)); s.anchor('peak', at(3)); s.anchor('curtain', () => seen() && p.after > 0.6 && [2.6, 1.15, -0.6]);
  s.label('sea', () => seen() && p.after < 1.6 && [-2.6, 0, -3.2], { side: 'top', plain: true }); s.label('crust', () => seen() && [-4.2, -0.75, 0.02], { side: 'center', plain: true }); s.label('mantle', () => seen() && [-4.2, -1.7, 0.02], { side: 'center', plain: true }); s.label('240 km', () => seen() && [0, -2.02, 0], { side: 'bottom', plain: true });
  return { root, draw, wide, deep: (t) => deep(t), show() { last = null; s.key.position.set(3, 7, 6); s.key.intensity = 2.5; s.hemi.intensity = 0.65; }, update() { draw(p.after); } };
}

/** The whole Earth: material thrown up at the impact comes down all around and leaves a veil. */
function veil(s, parent) {
  const { p, THREE, TSL: T } = s, root = s.group(); parent.add(root);
  const earth = globe(s, { r: 2, real: true, clouds: false }), site = earth.at(21.3, -89.5).normalize(); root.add(earth); earth.rotation.set(0.25, -0.28, 0); // the Gulf of Mexico looks at the reader
  const reach = T.uniform(0), dense = T.uniform(0), heat = T.uniform(0), m = new THREE.MeshStandardNodeMaterial({ transparent: true, depthWrite: false, roughness: 1 }), shell = new THREE.Mesh(new THREE.SphereGeometry(2.06, 96, 60), m), q = T.normalize(T.positionGeometry), ang = T.acos(T.clamp(T.dot(q, T.vec3(site.x, site.y, site.z)), -1, 1));
  const cloud = T.mx_noise_float(q.mul(3.2)).mul(0.5).add(T.mx_noise_float(q.mul(9)).mul(0.28)).add(0.62), edge = ang.add(T.mx_noise_float(q.mul(4)).mul(0.22)), cover = T.smoothstep(reach, reach.sub(0.35), edge), rim = T.smoothstep(0.75, 0, T.abs(edge.sub(reach.sub(0.3))));
  m.colorNode = T.mix(T.vec3(0.07, 0.055, 0.05), T.vec3(0.3, 0.25, 0.21), cloud.pow(1.6)); m.opacityNode = T.clamp(cover.mul(dense).mul(cloud.mul(0.45).add(0.62)), 0, 0.97); m.emissiveNode = T.vec3(1, 0.36, 0.08).mul(heat).mul(rim.mul(0.9).add(cover.mul(0.3)).mul(cloud)); shell.renderOrder = 3; earth.add(shell);
  const spot = s.glow('#ffb04a', 0.8, { opacity: 0.9 }); spot.position.copy(site).multiplyScalar(2.05); earth.add(spot);
  const seen = () => root.visible && parent.visible; s.anchor('site', () => seen() && earth.localToWorld(site.clone().multiplyScalar(2.03))); s.anchor('veil', () => seen() && [1.0, -0.75, 1.62]); s.anchor('far', () => seen() && [-1.15, -0.4, 1.6]);
  s.label('Yucatán, Mexico', () => seen() && p.after < 3.6 && earth.localToWorld(site.clone().multiplyScalar(2.03)), { side: 'top', tone: 'warn' });
  return { root, draw(u) { const t = u < 0 ? 0 : 10 ** u; reach.value = t ? 3.7 * smooth(1.4, 4.2, u) : 0; dense.value = u < 1 ? 0 : 0.93 * smooth(1.4, 4.6, u) * (1 - 0.93 * smooth(7.55, 8.7, u)); heat.value = smooth(1.2, 2.6, u) * (1 - smooth(3.7, 4.6, u)); spot.visible = u >= 0 && u < 4.4; spot.scale.setScalar(0.35 + 0.9 * smooth(0, 1.6, u)); spot.material.opacity = 0.95 * (1 - smooth(3, 4.4, u)); },
    show() { s.key.position.set(5, 4, 7.5); s.key.intensity = 2.9; s.hemi.intensity = 0.3; }, update(dt) { earth.rotation.y += dt * 0.012; } };
}

/** A plain some thousands of kilometres away, with the animals of that time. */
function land(s, parent) {
  const { p, THREE, TSL: T } = s, root = s.group(), V = (...a) => new THREE.Vector3(...a); parent.add(root);
  const high = T.uniform(new THREE.Color()), low = T.uniform(new THREE.Color()), sky = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false }); sky.colorNode = T.mix(low, high, T.smoothstep(-0.02, 0.45, T.normalize(T.positionGeometry).y)); const dome = new THREE.Mesh(new THREE.SphereGeometry(42, 32, 20), sky); dome.renderOrder = -2; root.add(dome);
  const hill = (x, z) => 0.05 * wobble(x * 0.7, z * 0.8, 1) + smooth(-3.5, -11, z) * (0.75 + 0.75 * wobble(x * 0.32, 2, z * 0.2)) - 0.04, floor = s.surface(110, 80, 36, 32, '#ffffff', { rough: 1, tex: 'soil', texSize: 1.6 }); floor.position.z = 2.6; floor.set((x, z) => hill(x, z + 2.6)); root.add(floor);
  const put = (o, x, z, y = 0) => { o.position.set(x, hill(x, z) + y, z); root.add(o); return o; }, rand = s.rng(21), green = s.group(), bare = s.group(); root.add(green, bare);
  for (const [x, z, h, kind, seed] of [[-5.1, -2.6, 3, 'pine', 1], [-3.5, -4.2, 3.4, 'round', 2], [4.7, -3.0, 3.3, 'round', 3], [6.4, -4.6, 3.8, 'pine', 2], [1.4, -5.4, 3.0, 'round', 1], [-6.9, -5.2, 3.6, 'round', 3], [-1.2, -6.4, 3.2, 'pine', 1]]) { green.add(put(tree(s, { h, kind, seed }), x, z, -0.02)); bare.add(put(tree(s, { h: h * 0.92, kind: 'bare', seed }), x, z, -0.02)); }
  // Ferns: rosettes of arched fronds.
  const frond = s.loft([{ at: [0, 0, 0], r: [0.012, 0.006] }, { at: [0.16, 0.2, 0], r: [0.07, 0.007] }, { at: [0.38, 0.27, 0], r: [0.06, 0.006] }, { at: [0.6, 0.16, 0], r: [0.008, 0.004] }], 'leaf', { seg: 8, steps: 4 }).geometry, beds = [[-2.7, 1.5], [-1.3, 1.9], [3.5, 1.7], [3.4, 0.4], [-3.9, 0.4], [0.2, 1.9], [1.0, -1.7], [-0.9, -2.2], [-2.1, 0.9], [2.6, 0.75]], PER = 9, ferns = s.many(frond, beds.length * PER, '#5b9048', { side: 'double' }), q = new THREE.Quaternion(); root.add(ferns.mesh);
  const rex = tyrant(s), trike = horned(s); put(rex, 2.35, -0.7); rex.rotation.y = Math.PI - 0.25; rex.scale.setScalar(1.08); put(trike, -1.75, 0.15); trike.rotation.y = 0.25;
  const mouse = shrew(s), finch = bird(s, { size: 0.45, name: '#6a5a48' }), perch = s.blob(0.16, 'rock', { flat: true, seg: 2, bump: 0.3, seed: 4, squash: [1.3, 0.7, 1] }); put(mouse, 1.55, 1.85); mouse.rotation.y = -0.35; put(perch, 2.15, 1.7, 0.02); put(finch, 2.15, 1.7, 0.2); finch.fold(true); finch.rotation.y = Math.PI - 0.6; const hole = s.ball(0.17, 'black', { at: [1.1, hill(1.1, 1.6) + 0.02, 1.55] }); hole.scale.set(1, 0.5, 0.6); const mound = s.blob(0.26, 'soil', { bump: 0.3, squash: [1.3, 0.5, 0.8] }); put(mound, 1.05, 1.42, 0.02); root.add(hole);
  const flakes = s.many('ball', 320, 'white', { r: 0.022, plain: true, cast: false }), F = Array.from({ length: 320 }, () => [rand.range(-6.5, 6.5), rand() * 5, rand.range(-5, 4), rand.range(0.5, 1)]), meteors = puffs(s, root, 90), Me = Array.from({ length: 30 }, () => [rand.range(-14, 14), rand.range(3.5, 9), rand() * 3]); root.add(flakes.mesh);
  const star = s.glow('#fff1cf', 1.7, { opacity: 0.95 }); star.position.set(-9, 8.6, -30); root.add(star);
  const C = (h) => new THREE.Color(h), DAY = [C('#4f93c9'), C('#cfe4ea')], RED = [C('#7a2412'), C('#ff8436')], DARK = [C('#0b0a0b'), C('#1d1917')], LATE = [C('#7f97a8'), C('#cfd3cf')], a = C(0), b = C(0), sod = s.tone('#7f9350'), dirt = s.tone('#7d6a55'), snow = s.tone('#dfe5ea'), mixC = C(0); let done = null;
  const draw = (u) => {
    const L = lightAt(u), red = smooth(2.9, 3.4, u) * (1 - smooth(3.9, 4.7, u)), late = smooth(7.6, 8.4, u), frost = smooth(6.0, 7.0, u) * (1 - smooth(8.0, 8.6, u)), fern = smooth(7.9, 8.7, u), dead = smooth(5.6, 6.6, u);
    for (const [i, out] of [[0, a], [1, b]]) { out.copy(DAY[i]).lerp(DARK[i], smooth(4, 4.9, u) * 0.97).lerp(RED[i], red).lerp(LATE[i], late); } high.value.copy(a); low.value.copy(b);
    const bright = clamp(L + 0.55 * red, 0.05, 1); s.key.intensity = mix(0.75, 2.5, bright) * (red > 0.3 ? 0.8 : 1); s.key.color.set('#fff3e0').lerp(C('#ff7a3a'), red * 0.8).lerp(C('#9fb0cc'), (1 - L) * (1 - red) * 0.8); s.hemi.intensity = mix(0.4, 0.95, bright); star.material.opacity = 0.95 * smooth(0.3, 0.95, L);
    trike.rotation.x = -1.32 * smooth(5.95, 6.25, u); trike.position.y = hill(-1.75, 0.15) + 0.1 * smooth(5.95, 6.25, u); rex.rotation.x = 1.4 * smooth(6.55, 6.8, u); rex.position.y = hill(2.35, -0.7) + 0.08 * smooth(6.55, 6.8, u); trike.visible = rex.visible = u < 8.05;
    green.visible = u < 6.15; bare.visible = u >= 6.15 && u < 8.75; finch.visible = mouse.visible = u > 6.9; if (u >= 8.75) green.visible = true;
    const key = Math.round(u * 25); if (key !== done) { done = key; mixC.copy(sod).lerp(dirt, dead * (1 - 0.6 * fern)).lerp(snow, frost * 0.85); floor.material = floor.material.clone(); floor.material.color.copy(mixC);
      beds.forEach(([x, z], i) => { const k = u < 5.6 ? 0.85 + (i % 3) * 0.12 : u < 7.9 ? 0.85 * (1 - dead) : fern * (0.9 + (i % 3) * 0.12); for (let j = 0; j < PER; j++) { const w = (j / PER) * TAU + i; q.setFromEuler(new THREE.Euler(0, w, 0.12 * Math.sin(j * 5 + i))); if (k > 0.05) ferns.turn(i * PER + j, x, hill(x, z) - 0.01, z, k * (0.85 + 0.25 * ((j * 7) % 3) / 2), q); else ferns.hide(i * PER + j); } }); ferns.done(); }
    flakes.mesh.visible = frost > 0.1; meteors.mesh.visible = red > 0.05;
  };
  const seen = () => root.visible && parent.visible, on = (f) => () => seen() && f(); s.anchor('trike', on(() => trike.visible && trike.localToWorld(V(0.5, 1.1, 0.35)))); s.anchor('rex', on(() => rex.visible && rex.localToWorld(V(1.1, 1.9, 0.1)))); s.anchor('plants', on(() => [-3.3, 2.3, -4.1])); s.anchor('small', on(() => mouse.visible && [mouse.position.x, mouse.position.y + 0.14, mouse.position.z])); s.anchor('ferns', on(() => p.after > 8 && [0.4, 0.3, 1.95]));
  return { root, draw, show() { s.key.position.set(-6, 9, 7); }, update(dt, t) {
    draw(p.after); if (rex.visible && p.after < 6.5) rex.position.y += Math.sin(t * 1.3) * 0.006; if (mouse.visible) mouse.position.y = hill(1.55, 1.85) + Math.max(0, Math.sin(t * 5)) * 0.01;
    if (flakes.mesh.visible) { F.forEach((f, i) => { f[1] -= dt * f[3] * 0.55; f[0] += dt * 0.15; if (f[1] < 0) f[1] = 5; if (f[0] > 6.5) f[0] = -6.5; flakes.at(i, f[0], f[1], f[2], f[3]); }); flakes.done(); }
    if (meteors.mesh.visible) { const k = smooth(2.9, 3.4, p.after) * (1 - smooth(3.9, 4.7, p.after)); Me.forEach(([x, y, o], i) => { const f = ((t * 0.45 + o) % 3) / 3; for (let j = 0; j < 3; j++) meteors.put(i * 3 + j, x + (f * 5 - j * 0.32), y - f * 2.6 + j * 0.17, -16, 0.5 - j * 0.1, 1, 0.75, 0.4, 0.8 * k * Math.sin(f * Math.PI) * (1 - j * 0.28)); }); meteors.done(); }
  } };
}

/** A small furry insect eater, facing +x, as mammals were then. */
function shrew(s) {
  const g = s.group(s.sculpt([{ ball: [0, 0.075, 0], r: [0.13, 0.07, 0.065] }, { ball: [-0.07, 0.08, 0], r: [0.08, 0.07, 0.065] }, { limb: [[0.08, 0.085, 0], [0.17, 0.095, 0]], r: [0.052, 0.042] }, { limb: [[0.17, 0.095, 0], [0.265, 0.075, 0]], r: [0.036, 0.009] }, { limb: [[-0.13, 0.06, 0], [-0.26, 0.02, 0.03]], r: [0.016, 0.008], melt: 0.02 }, { limb: [[-0.26, 0.02, 0.03], [-0.37, 0.02, 0.07]], r: [0.008, 0.004], melt: 0.01 },
    ...both([{ ball: [0.135, 0.135, 0.032], r: [0.014, 0.022, 0.018], melt: 0.01 }, { limb: [[0.08, 0.05, 0.04], [0.1, 0.008, 0.05]], r: [0.016, 0.01], melt: 0.015 }, { limb: [[-0.07, 0.045, 0.045], [-0.05, 0.008, 0.055]], r: [0.022, 0.011], melt: 0.015 }])], '#6e5844', { cell: 0.0085, melt: 0.035, tex: 'fabric', texSize: 0.12 }));
  for (const z of [1, -1]) g.add(s.ball(0.0075, 'black', { at: [0.192, 0.108, z * 0.03] })); g.add(s.ball(0.009, '#3a2a26', { at: [0.268, 0.076, 0] })); return g;
}
const both = (L) => L.flatMap((q) => [q, { ...q, ...(q.ball ? { ball: [q.ball[0], q.ball[1], -q.ball[2]] } : { limb: q.limb.map(([x, y, z]) => [x, y, -z]) }) }]);
/** Skin of an animal: darker on the back, with soft bands across. top: height of the back. */
function hide(s, mesh, top, bands) { if (s.low) return mesh; const T = s.TSL, m = mesh.material = mesh.material.clone(), q = T.positionGeometry, up = T.smoothstep(top * 0.45, top, q.y), n = T.mx_noise_float(q.mul(3)).mul(1.4); m.colorNode = m.colorNode.mul(T.mix(1.12, 0.62, up)).mul(T.mix(1, 0.72, T.smoothstep(0.35, 0.8, T.sin(q.x.mul(bands).add(n))).mul(up))); return mesh; }

/** Tyrannosaurus, facing +x, about 2 high and 3.7 long. */
function tyrant(s) {
  const { THREE } = s, g = s.group(hide(s, s.sculpt([
    { ball: [0, 1.3, 0], r: [0.52, 0.35, 0.26] }, { ball: [0.42, 1.36, 0], r: [0.31, 0.33, 0.24] }, { ball: [-0.28, 1.33, 0], r: [0.36, 0.32, 0.25] }, { limb: [[-0.45, 1.36, 0], [-1.1, 1.42, 0]], r: [0.24, 0.14], melt: 0.15 }, { limb: [[-1.1, 1.42, 0], [-1.75, 1.45, 0]], r: [0.14, 0.07] }, { limb: [[-1.75, 1.45, 0], [-2.3, 1.36, 0]], r: [0.07, 0.02] },
    { limb: [[0.55, 1.5, 0], [0.86, 1.8, 0]], r: [0.23, 0.18], melt: 0.14 }, { limb: [[0.86, 1.8, 0], [1.0, 1.88, 0]], r: [0.19, 0.18] }, { ball: [1.1, 1.92, 0], r: [0.26, 0.2, 0.18] }, { limb: [[1.12, 1.9, 0], [1.6, 1.84, 0]], r: [0.165, 0.12], melt: 0.1 }, { limb: [[1.04, 2.02, 0], [1.54, 1.96, 0]], r: [0.06, 0.05], melt: 0.06 }, { limb: [[1.0, 1.72, 0], [1.52, 1.58, 0]], r: [0.115, 0.075], melt: 0.03 },
    ...both([{ ball: [1.22, 2.06, 0.095], r: [0.08, 0.035, 0.04], melt: 0.03 }, { limb: [[-0.12, 1.22, 0.17], [0.16, 0.78, 0.22]], r: [0.25, 0.14], melt: 0.09 }, { limb: [[0.16, 0.78, 0.22], [-0.16, 0.4, 0.22]], r: [0.135, 0.068], melt: 0.04 }, { limb: [[-0.16, 0.4, 0.22], [0, 0.08, 0.22]], r: [0.07, 0.064], melt: 0.03 }, { limb: [[0, 0.07, 0.22], [0.26, 0.035, 0.22]], r: [0.058, 0.034], melt: 0.03 }, { limb: [[0, 0.07, 0.24], [0.2, 0.035, 0.33]], r: [0.052, 0.032], melt: 0.03 }, { limb: [[0, 0.07, 0.2], [0.2, 0.035, 0.13]], r: [0.052, 0.032], melt: 0.03 }, { limb: [[0.62, 1.22, 0.18], [0.7, 1.07, 0.22]], r: [0.05, 0.034], melt: 0.04 }, { limb: [[0.7, 1.07, 0.22], [0.8, 1.06, 0.2]], r: [0.032, 0.02], melt: 0.02 }]),
  ], '#86704e', { cell: 0.032, melt: 0.1, tex: 'leather', texSize: 0.35 }), 1.7, 13));
  for (const z of [1, -1]) g.add(s.ball(0.03, '#e0b23c', { at: [1.25, 2.0, z * 0.14] }), s.ball(0.017, 'black', { at: [1.262, 2.002, z * 0.163] }), s.ball(0.014, 'black', { at: [1.68, 1.89, z * 0.06] }));
  const T = s.many(new THREE.ConeGeometry(0.014, 0.07, 6), 44, 'bone'), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)), q2 = new THREE.Quaternion(); g.add(T.mesh);
  for (let i = 0; i < 44; i++) { const side = i % 2 ? 1 : -1, up = i < 24, u = ((up ? i : i - 24) >> 1) / (up ? 11 : 9), x = up ? 1.18 + u * 0.46 : 1.14 + u * 0.38, w = (up ? 0.145 - 0.06 * u * u : 0.098 - 0.045 * u) * side; T.turn(i, x, up ? 1.765 - u * 0.02 : 1.755 - u * 0.105, w, up ? 0.9 + 0.5 * Math.sin(u * 3) : 0.75, up ? q : q2); } T.done(); return g;
}

/** Triceratops, facing +x, about 1.5 high and 3.3 long. */
function horned(s) {
  const g = s.group(hide(s, s.sculpt([
    { ball: [0, 0.92, 0], r: [0.78, 0.46, 0.42] }, { ball: [-0.45, 0.98, 0], r: [0.42, 0.42, 0.36] }, { ball: [0.5, 0.85, 0], r: [0.36, 0.38, 0.33] }, { limb: [[-0.75, 0.98, 0], [-1.3, 0.72, 0]], r: [0.24, 0.11], melt: 0.14 }, { limb: [[-1.3, 0.72, 0], [-1.75, 0.45, 0]], r: [0.11, 0.03] }, { limb: [[0.62, 0.9, 0], [0.95, 0.9, 0]], r: [0.27, 0.22], melt: 0.1 }, { ball: [1.12, 0.86, 0], r: [0.3, 0.2, 0.18], turn: [0, 0, -0.25] }, { limb: [[1.25, 0.8, 0], [1.5, 0.68, 0]], r: [0.13, 0.075], melt: 0.06 }, { limb: [[1.5, 0.7, 0], [1.6, 0.58, 0]], r: [0.05, 0.015], melt: 0.03 }, { ball: [0.86, 1.22, 0], r: [0.075, 0.46, 0.46], turn: [0, 0, 0.55], melt: 0.09 },
    ...both([{ limb: [[-0.5, 0.85, 0.26], [-0.42, 0.42, 0.3]], r: [0.21, 0.125], melt: 0.09 }, { limb: [[-0.42, 0.42, 0.3], [-0.5, 0.09, 0.3]], r: [0.12, 0.105], melt: 0.04 }, { ball: [-0.46, 0.06, 0.3], r: [0.15, 0.065, 0.12], melt: 0.03 }, { limb: [[0.5, 0.72, 0.26], [0.42, 0.36, 0.33]], r: [0.17, 0.1], melt: 0.09 }, { limb: [[0.42, 0.36, 0.33], [0.5, 0.08, 0.32]], r: [0.095, 0.085], melt: 0.04 }, { ball: [0.53, 0.055, 0.32], r: [0.125, 0.06, 0.1], melt: 0.03 }]),
  ], '#8f8560', { cell: 0.034, melt: 0.12, tex: 'leather', texSize: 0.4 }), 1.4, 9)), horn = (a, b, c, r) => g.add(s.loft([{ at: a, r }, { at: b, r: r * 0.62 }, { at: c, r: r * 0.08 }], 'bone', { seg: 14 }));
  for (const z of [1, -1]) { horn([1.06, 0.98, 0.12 * z], [1.3, 1.24, 0.19 * z], [1.62, 1.32, 0.23 * z], 0.06); g.add(s.ball(0.03, 'black', { at: [1.17, 0.94, 0.165 * z] })); } horn([1.36, 0.82, 0], [1.42, 0.94, 0], [1.47, 1.05, 0], 0.05);
  for (let i = 0; i < 15; i++) { const a = -0.3 + (i / 14) * (Math.PI + 0.6), y = Math.sin(a) * 0.47, z = Math.cos(a) * 0.47; g.add(s.cone(0.032, 0.085, 'bone', { at: [0.86 - Math.sin(0.55) * y, 1.22 + Math.cos(0.55) * y, z], rot: [Math.PI / 2 - a, 0, 0.55 * Math.sin(a)], seg: 8 })); } return g;
}
