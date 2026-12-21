// Thunder and lightning. Three scenes: a thundercloud cut open where ice collides and charge separates until the air
// breaks down, a flash at a chosen distance whose sound spreads at its true speed, and a car (metal or plastic) with
// the electric field round it solved on a grid.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, tree, house, tower } from '../sim/props.js';

/** Speed of sound in air (m/s) at a temperature in °C. */
export const soundSpeed = (T) => 331.3 * Math.sqrt(1 + T / 273.15);
const LIMIT = 25; // coulombs low in the cloud at which this model lets the air break down

export default {
  id: 'lightning',
  label: 'A thundercloud cut open with colliding ice, a lightning flash whose thunder spreads over the land, and a car hit by lightning',
  mood: 'night',
  shadow: 7,
  views: {
    home: { from: [1.6, 3.6, 13.4], at: [0, 3.2, 0], tall: true },
    ice: { from: [0.8, 3.9, 6], at: [0, 3.7, 0] },
    strike: { from: [2.2, 1.9, 7.2], at: [0.2, 1.75, 0] },
    far: { from: [0.8, 3.6, 12], at: [0, 1.95, 0] },
    near: { from: [-1.6, 2.6, 8.4], at: [-1.7, 1.6, 0] },
    car: { from: [3.2, 3.5, 11.4], at: [0, 2.35, 0] },
    inside: { from: [1.4, 2.5, 6.6], at: [0, 1.55, 0] },
    tyre: { from: [3.6, 1.2, 4.6], at: [1.5, 0.75, 0.8] },
  },
  params: {
    mode: { label: 'Show', value: 'cloud', options: [{ value: 'cloud', label: 'In the cloud', view: 'home' }, { value: 'far', label: 'Flash and thunder', view: 'far' }, { value: 'car', label: 'Hit a car', view: 'car' }] },
    wind: { label: 'Rising air', min: 0, max: 40, step: 1, value: 22, unit: 'm/s', digits: 0, when: (p) => p.mode === 'cloud' },
    distance: { label: 'Distance of the lightning', min: 0.5, max: 7.5, step: 0.1, value: 3, unit: 'km', digits: 1, when: (p) => p.mode === 'far' },
    warmth: { label: 'Air temperature', min: -10, max: 40, step: 1, value: 20, unit: '°C', digits: 0, when: (p) => p.mode === 'far' },
    body: { label: 'The body is made of', value: 'metal', options: [{ value: 'metal', label: 'Metal' }, { value: 'plastic', label: 'Plastic' }], when: (p) => p.mode === 'car' },
    field: { label: 'Show the electric push', value: false, when: (p) => p.mode === 'car' },
  },
  actions: { strike: { label: 'Lightning!', primary: true }, reset: 'Reset' },
  readouts: { a: 'First', b: 'Second', c: 'Third' },
  notes: {
    crystal: { title: 'Ice crystal', text: 'Tiny and light, so the rising air carries it to the top of the cloud. Orange means that it has become positive.' },
    hail: { title: 'Soft hail', text: 'Lumps of ice as big as a pea. They are heavy and stay lower down. Blue means that they have become negative.' },
    tall: { title: 'The highest point', text: 'Positive charge gathers on tall things under the cloud. So lightning often ends on towers, single trees and mountain tops.' },
    wave: { title: 'The sound wave', text: 'It starts all along the bolt and spreads in every direction, about 340 metres each second.' },
    person: { title: 'You', text: 'You see the flash at once. The thunder reaches you when the first grey dots get here.' },
    shell: { title: 'Metal shell', text: 'The current stays in the metal skin, runs down to the wheels and jumps into the ground.' },
    driver: { title: 'The driver', text: 'In a closed metal car there is no electric push in here, so no current flows through the body.' },
  },
  anchors: ['updraft', 'hit', 'plus', 'minus', 'earth', 'leader', 'channel', 'high', 'roof', 'rim', 'within', 'seat'],
  chart: { height: 130, label: 'Charge in the cloud, the sound that reaches you, or the electric push across the car' },

  build(s) {
    s.ground(0);
    const { p } = s, scenes = { cloud: thundercloud(s), far: distant(s), car: caged(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); }, distance: () => scenes.far.moved(), body: () => scenes.car.pick(), field: () => scenes.car.pick() },
      act: { strike() { scenes[p.mode].strike(); }, reset() { for (const [k, v] of Object.entries({ wind: 22, distance: 3, warmth: 20, body: 'metal', field: false })) s.set(k, v); scenes[p.mode].start?.(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a bolt ----------

/** A crooked path from a to b with side branches: [{ pts, from (0–1 along the main path) }]. */
function crooked(rand, a, b, { rough = 0.16, twigs = 9, steps = 5 } = {}) {
  const split = (u, v, k, n) => { if (!n) return [u]; const m = u.map((x, i) => (x + v[i]) / 2 + rand.gauss() * k * (i === 1 ? 0.35 : 1)); return [...split(u, m, k * 0.55, n - 1), ...split(m, v, k * 0.55, n - 1)]; };
  const L = Math.hypot(...a.map((x, i) => x - b[i])), main = [...split(a, b, L * rough, steps), b], out = [{ pts: main, from: 0 }];
  for (let i = 0; i < twigs; i++) { const j = Math.floor(rand.range(0.08, 0.85) * (main.length - 2)), q = main[j], l = L * rand.range(0.1, 0.3), side = rand() < 0.5 ? -1 : 1, e = [q[0] + side * l * rand.range(0.5, 1), Math.max(0.5, q[1] - l * rand.range(0.4, 1)), q[2] + rand.gauss() * l * 0.3]; out.push({ pts: [...split(q, e, l * 0.2, 3), e], from: j / (main.length - 1) }); }
  return out;
}
/** Draws crooked paths as a bright core in a violet halo: .draw(paths, grown 0–1, brightness 0–1). */
function bolt(s, n = 260, r = 0.022, power = 22) {
  const { THREE } = s, g = s.group(), core = lines(s, n, 'white', r), halo = lines(s, n, 'violet', r * 3.4), lamp = new THREE.PointLight('#c9d2ff', 0, 0, 1.4); halo.material = halo.material.clone(); halo.material.transparent = true; halo.material.depthWrite = false; core.material = core.material.clone(); core.material.transparent = true; g.add(core, halo, lamp);
  g.draw = (paths, grown, bright, trace = 0) => {
    let i = 0; g.visible = Boolean(paths) && (bright > 0.004 || trace > 0.004); if (!paths) { lamp.intensity = 0; return; }
    paths.forEach((k, j) => { const m = k.pts.length - 1, u = j ? clamp((grown - k.from) * 3.2, 0, 1) : grown, end = u * m; for (let q = 0; q < m && i < n; q++) { if (q >= end) continue; const a = k.pts[q], b = k.pts[q + 1], f = Math.min(1, end - q), t = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; core.line(i, a, t, j ? 0.5 : 1); halo.line(i, a, t, j ? 0.5 : 1); i++; } });
    for (; i < n; i++) { core.line(i, [0, 0, 0], [0, 0, 0]); halo.line(i, [0, 0, 0], [0, 0, 0]); } core.done(); halo.done();
    core.material.opacity = Math.max(clamp(bright * 1.4, 0, 1), trace * 0.5); halo.material.opacity = Math.max(bright * 0.42, trace * 0.16); const mid = paths[0].pts[Math.floor(paths[0].pts.length * 0.6)]; lamp.position.set(mid[0], mid[1], mid[2] + 1.2); lamp.intensity = bright * (s.calm ? 4 : power);
  };
  return g;
}
// One smooth swell of light that fades in about a second: never a flicker.
const swell = (s, t) => (t < 0 ? 0 : (s.calm ? 0.45 : 1) * Math.min(1, t / 0.12) * Math.exp(-Math.max(0, t - 0.12) / 0.42));

// ---------- inside the cloud ----------
// 1 unit = 2 km. The cloud reaches from 2 to 12 km.

function thundercloud(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17);
  root.add(s.box(8.4, 0.36, 4, 'soil', { at: [0, 0.18, 0] }), s.box(8.4, 0.05, 4, 'grass', { at: [0, 0.36, 0] }));
  const mast = tower(s, { w: 0.2, h: 0.5, d: 0.2, floors: 4 }); mast.position.set(0.75, 0.38, 0.35); const spire = s.cone(0.16, 0.32, 'brick', { at: [0.75, 1.03, 0.35] }); root.add(mast, spire); const TIP = [0.75, 1.2, 0.35];
  for (const [x, z] of [[0.15, 0.7], [1.35, 0.1], [-2.5, 0.9]]) { const o = house(s, { w: 0.4, h: 0.26, d: 0.32, lit: true }); o.position.set(x, 0.38, z); root.add(o); } for (const [x, z, h] of [[-1.3, 0.8, 0.6], [-1.7, 0.2, 0.7], [2.3, 0.8, 0.65], [2.9, -0.4, 0.8], [-3.3, -0.5, 0.75], [3.4, 1, 0.5]]) { const o = tree(s, { h, seed: x * 3, kind: x > 0 ? 'pine' : 'round' }); o.position.set(x, 0.38, z); root.add(o); }
  // The back half of the cloud; the front is taken away.
  const wide = (y) => (y < 5 ? 1.75 + 0.3 * Math.sin(y * 2.2) : 1.75 + (y - 5) * 1.7), NP = 330, puffs = s.many(new THREE.SphereGeometry(0.42, 12, 8), NP, 'white', { rough: 1, cast: false }), low = s.tone('#59606e'), high = s.tone('#c3c9d3'), mix = new THREE.Color(); root.add(puffs.mesh);
  for (let i = 0; i < NP; i++) { const y = 2.02 + 4.45 * rand() ** 0.92, w = wide(y), a = rand.range(Math.PI * 0.93, Math.PI * 2.07), r = w * rand.range(0.86, 1.08); puffs.at(i, r * Math.cos(a), y, -0.35 + r * 0.62 * Math.sin(a), rand.range(0.75, 1.35)).tint(i, mix.lerpColors(low, high, clamp((y - 2) / 4, 0, 1) * 0.9 + rand() * 0.1)); } puffs.done();
  // Ice: light crystals and soft hail. Rising air carries both; hail falls back at about 9 m/s.
  const NC = 150, NH = 58, ice = s.many(new THREE.OctahedronGeometry(0.055), NC, 'ice', { flat: true }), hail = s.many(new THREE.IcosahedronGeometry(0.1, 1), NH, 'stone', { flat: true, rough: 0.9 }), drops = s.many('ball', 60, 'water', { r: 0.022, cast: false }); root.add(ice.mesh, hail.mesh, drops.mesh);
  const lift = (x, y) => p.wind * Math.exp(-((x / 0.85) ** 2)) * clamp((y - 1.2) / 1.4, 0.25, 1) * clamp((6.3 - y) / 1.6, 0, 1), pale = s.tone('ice'), plus = s.tone('orange'), grey = s.tone('stone'), minus = s.tone('#3f86e0');
  const C = Array.from({ length: NC }, () => ({ x: rand.gauss() * 0.7, y: rand.range(2.1, 6), z: rand.range(-0.5, 0.75), q: 0, s: rand() * 6.3 })), H = Array.from({ length: NH }, () => ({ x: rand.gauss() * 0.8, y: rand.range(2.3, 4.4), z: rand.range(-0.45, 0.75), q: 0, s: rand() * 6.3 }));
  const D = Array.from({ length: 60 }, () => [rand.range(-1.5, 1.5), rand.range(0.4, 1.9), rand.range(-0.6, 0.9)]);
  const NG = 70, soil = s.many('ball', NG, 'orange', { r: 0.045, cast: false }), GP = Array.from({ length: NG }, (_, i) => (i < 12 ? [TIP[0] + rand.range(-0.14, 0.14), 0.7 + i * 0.075, 0.35 + 0.15] : [rand.gauss() * 1.5, 0.42, rand.range(-0.6, 1.7)])); root.add(soil.mesh);
  const bang = bolt(s, 300, 0.024, 7), up = bolt(s, 60, 0.02, 0), halo = s.glow('#aab4ff', 5, { opacity: 0 }); halo.position.set(0, 3, 0.3); root.add(bang, up, halo);
  let flash = -1, paths = null, joined = null, T = 0, hist = [], marks = [], clock = 1, bumps = 0, spot = [0.2, 3.6, 0.5], gap = 9, trace = 0;
  const charge = () => H.reduce((a, k) => a + k.q, 0) * 0.16, on = (f) => () => root.visible && f(), pick = (L, f) => L.reduce((a, b) => (f(b) > f(a) ? b : a));
  const lp = s.label('+ positive', on(() => [1.9, 5.6, 0.6]), { side: 'center', tone: 'warn' }), lm = s.label('− negative', on(() => [-1.5, 2.75, 0.7]), { side: 'center', tone: 'cold' });
  s.anchor('crystal', on(() => { const k = pick(C, (c) => (c.q ? 1 : 0) + c.z * 0.4 - Math.abs(c.y - 4.6) * 0.5 - Math.abs(c.x) * 0.3); return [k.x, k.y, k.z]; })); s.anchor('hail', on(() => { const k = pick(H, (c) => Math.min(c.q, 4) * 0.2 + c.z * 0.5 - Math.abs(c.y - 2.9) * 0.6 - Math.abs(c.x + 0.4) * 0.3); return [k.x, k.y, k.z]; })); s.anchor('tall', on(() => TIP));
  s.anchor('updraft', on(() => [0, 3.3, 0.6])); s.anchor('hit', on(() => spot)); s.anchor('plus', on(() => [0.9, 5.7, 0.4])); s.anchor('minus', on(() => [-0.8, 2.7, 0.5])); s.anchor('earth', on(() => [-0.7, 0.42, 1.1])); s.anchor('leader', on(() => { if (!paths) return false; const m = paths[0].pts; return m[Math.floor(clamp(flash < 0 ? 0.62 : flash / 2.5, 0.2, 0.62) * (m.length - 1))]; }));
  const wipe = (k) => { H.forEach((h) => { h.q *= k; }); };
  return {
    root,
    start() { flash = -1; trace = 0; paths = null; T = 0; hist = []; marks = []; gap = 9; wipe(0); C.forEach((c) => { c.q = c.y > 3.6 && rand() < 0.7 ? 1 : 0; }); H.forEach((h) => { h.q = rand() * 3.2; }); },
    strike() { if (flash >= 0 && flash < 3.8) return; if (charge() < 8) H.forEach((h) => { h.q = Math.max(h.q, 1); }); const x = rand.range(-0.6, 0.3); paths = crooked(rand, [x, 2.9, 0.45], [TIP[0], TIP[1] + 0.28, TIP[2]], { rough: 0.12, twigs: 11 }); joined = crooked(rand, TIP, [TIP[0], TIP[1] + 0.28, TIP[2]], { rough: 0.1, twigs: 0, steps: 2 }); flash = 0; gap = 0; trace = 0; },
    update(dt, t) {
      T += dt; gap += dt;
      C.forEach((c, i) => {
        const v = lift(c.x, c.y) - 1.2; c.y += v * 0.045 * dt; c.x += (0.12 * Math.sin(t * 0.7 + c.s) + (c.y > 4.9 ? 0.55 * Math.sign(c.x || 1) * (0.4 + p.wind / 40) : -c.x * 0.25)) * dt; c.z = clamp(c.z + 0.1 * Math.sin(t * 0.6 + c.s * 2) * dt, -0.5, 0.8);
        if (Math.abs(c.x) > 2.9 || c.y > 6.25 || c.y < 1.95) { c.x = rand.gauss() * 0.55; c.y = rand.range(2.1, 2.7); c.q = 0; }
        ice.at(i, c.x, c.y, c.z, c.q ? 1.15 : 1).tint(i, c.q ? plus : pale);
      }); ice.done();
      H.forEach((h, i) => {
        const v = lift(h.x, h.y) - 9; h.y += v * 0.045 * dt; h.x += (0.1 * Math.sin(t * 0.5 + h.s) + (h.y > 3.9 ? 0.4 * Math.sign(h.x || 1) : h.y < 2.6 ? -0.5 * h.x : 0)) * dt; if (h.y > 4.5) h.y = 4.5; if (h.y < 2.05) { h.y = 2.05; h.x *= 0.7; if (p.wind < 10) { h.y = rand.range(2.8, 3.7); h.q = 0; } }
        hail.at(i, h.x, h.y, h.z, 1).tint(i, mix.lerpColors(grey, minus, clamp(h.q / 2.6, 0, 1)));
        // A crystal that touches soft hail takes plus along and leaves minus behind.
        if (h.y > 2.7 && p.wind > 9) for (const c of C) if (!c.q && Math.abs(c.y - h.y) < 0.16 && (c.x - h.x) ** 2 + (c.y - h.y) ** 2 + (c.z - h.z) ** 2 < 0.026) { c.q = 1; h.q += 1; bumps += 1; if (h.z > 0) spot = [h.x, h.y, h.z]; break; }
      }); hail.done();
      D.forEach((d, i) => { d[1] -= dt * 1.4; if (d[1] < 0.4) d[1] = rand.range(1.7, 2); drops.at(i, d[0], d[1], d[2]); }); drops.done();
      const Q = charge(); if (Q >= LIMIT && gap > 6 && flash < 0) this.strike();
      GP.forEach((g, i) => { if (i < 12 ? i < (Q / LIMIT) * 12 : i - 12 < (Q / LIMIT) * 58) soil.at(i, ...g); else soil.hide(i); }); soil.done();
      if (flash >= 0) {
        flash += dt; const b = swell(s, flash - 2.6); if (flash < 2.6) { bang.draw(paths, Math.floor((flash / 2.5) * 26) / 26, 0.26); up.draw(joined, clamp((flash - 2.1) / 0.5, 0, 1), flash > 2.1 ? 0.3 : 0); } else { bang.draw(paths, 1, b, Math.max(0.35, 1 - (flash - 2.6) * 0.3)); up.draw(joined, 1, b, 0.6); }
        halo.material.opacity = 0.34 * b; if (flash > 2.6 && flash - dt <= 2.6) { wipe(0.25); marks.push(T); s.announce('Lightning'); } if (flash > 4.4) { flash = -1; trace = 0.6; }
      } else { trace = Math.max(0, trace - dt * 0.035); bang.draw(paths, 1, 0, trace); up.draw(joined, 1, 0, trace); halo.material.opacity = 0; }
      if ((clock += dt) < 0.12) return; clock = 0; hist.push([T, Q]); while (hist.length && hist[0][0] < T - 40) hist.shift(); while (marks.length && marks[0] < T - 40) marks.shift();
      lp.show(C.filter((c) => c.q && c.y > 4.6).length > 14); lm.show(Q > 5);
      s.read('a', `Negative charge low in the cloud: ${fmt(Q)} coulombs`); s.read('b', flash >= 0 ? 'The air breaks down' : p.wind < 10 ? 'Air too weak: the hail falls out' : `${fmt(clamp((Q / LIMIT) * 100, 0, 100))} % of the way to a flash`); s.read('c', `Charged crystals: ${C.filter((c) => c.q).length}`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 172, h: h - 36, xmin: T - 40, xmax: T, ymax: 32, c, xlabel: 'time', series: [{ data: [[T - 40, LIMIT], [T, LIMIT]], color: c.muted, dash: [4, 4] }, { data: hist, color: c.cold }] });
      for (const m of marks) label(ctx, 'flash', mx(m), my(29) + 4, { color: c.warn, size: 11, align: 'center' }); for (const v of [0, 10, 20]) label(ctx, String(v), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'air breaks down', mx(T) + 6, my(LIMIT) + 4, { color: c.muted, size: 11 }); label(ctx, 'charge in coulombs', mx(T) + 6, my(Math.min(20, charge())) + 4, { color: c.cold, size: 11 });
    },
  };
}

// ---------- flash and thunder ----------
// 1 unit = 1 km, and one second in the model is one real second.

function distant(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(23), X0 = -3.9;
  root.add(s.box(9.4, 0.32, 3.4, 'soil', { at: [0, 0.16, 0] }), s.box(9.4, 0.05, 3.4, 'grass', { at: [0, 0.32, 0] })); const you = person(s, { h: 0.95, shirt: 'orange' }); you.position.set(X0, 0.34, 0.2); you.rotation.y = 1.1; root.add(you);
  for (let i = 0; i < 17; i++) { const x = rand.range(-3.1, 4.4), z = rand() < 0.5 ? rand.range(-1.5, -0.7) : rand.range(0.8, 1.5), o = i % 4 ? tree(s, { h: rand.range(0.3, 0.5), seed: i, kind: i % 2 ? 'pine' : 'round' }) : house(s, { w: 0.34, h: 0.22, d: 0.28, lit: true }); o.position.set(x, 0.34, z); root.add(o); }
  for (let i = 1; i < 9; i++) root.add(s.box(0.02, 0.012, 0.5, 'bone', { at: [X0 + i, 0.352, 1.35], cast: false, plain: true })); for (const k of [2, 4, 6]) s.label(`${k} km`, () => root.visible && [X0 + k, 0.35, 1.65], { side: 'bottom', plain: true });
  const storm = s.group(), puffs = s.many(new THREE.SphereGeometry(0.36, 12, 8), 130, 'white', { rough: 1, cast: false }), low = s.tone('#4a5160'), high = s.tone('#aeb6c2'), mix = new THREE.Color(); storm.add(puffs.mesh); root.add(storm); for (let i = 0; i < 130; i++) { const y = rand() ** 1.3, a = rand() * 6.283, r = (1.45 - 0.5 * y) * Math.sqrt(rand()); puffs.at(i, r * Math.cos(a), 2.15 + y * 1.9, r * 0.6 * Math.sin(a), rand.range(0.8, 1.4)).tint(i, mix.lerpColors(low, high, y)); } puffs.done();
  const bang = bolt(s, 220, 0.02); storm.add(bang); const glow = s.glow('#aab4ff', 3.6, { opacity: 0 }); glow.position.set(0, 2.5, 0.9); storm.add(glow);
  // Where the sound starts: the visible channel and its long, hidden part inside the cloud.
  let paths, src, all; const shape = () => { paths = crooked(rand, [rand.range(-0.25, 0.25), 2.2, 0.35], [0, 0.35, 0.35], { rough: 0.12, twigs: 6 }); const m = paths[0].pts, inner = []; for (let i = 1; i <= 24; i++) inner.push([m[0][0] + i * 0.05, 2.2 + 1.5 * Math.sin(i / 15), 0.35]); all = [...m, ...inner]; src = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => m[Math.round(u * (m.length - 1))]).concat([inner[8], inner[16], inner[23]]); }; shape();
  const ND = 60, NG = 90, dots = s.many('ball', src.length * ND + NG, 'bone', { r: 0.03, cast: false, plain: true, seg: 1 }); root.add(dots.mesh); const fade = s.tone('#2a3350'), pale = s.tone('bone');
  let t0 = 0, came = false, rest = 0, sound = [], last = 0; const c = () => soundSpeed(p.warmth) / 1000, bx = () => X0 + p.distance, first = () => Math.min(...all.map((q) => Math.hypot(p.distance + q[0], q[1] - 0.9, q[2])));
  const trace = () => { sound = new Array(320).fill(0); for (const q of all) { const r = Math.hypot(p.distance + q[0], q[1] - 0.9, q[2]), i = r / c() / 0.1; for (let k = 0; k < 9; k++) if (Math.floor(i) + k < 320) sound[Math.floor(i) + k] += ((1 / r) * Math.exp(-k / 2.2) * (0.75 + 0.5 * Math.sin(i * 7))); } };
  const on = (f) => () => root.visible && f(); const lt = s.label('', on(() => [X0, 1.42, 0.2]), { side: 'top', tone: 'warn', priority: 3 });
  s.anchor('wave', on(() => { const r = t0 * c(), x = bx() - r; return x > X0 + 0.25 && r > 0.25 ? [x, 0.55, 0.35] : [Math.min(4.3, bx() + r), 0.55, 0.35]; })); s.anchor('person', on(() => [X0, 1.1, 0.25])); s.anchor('channel', on(() => [bx() + paths[0].pts[16][0], paths[0].pts[16][1], 0.35])); s.anchor('high', on(() => [bx() + 0.9, 3.3, 0.5]));
  const go = () => { t0 = 0; came = false; rest = 0; shape(); trace(); };
  return {
    root, start: go, strike() { if (t0 > 1.5 || t0 === 0) go(); }, moved() { trace(); came = t0 * c() > first(); },
    update(dt, t) {
      t0 += dt; storm.position.x = bx(); const b = swell(s, t0 - 0.15); bang.draw(paths, 1, b, clamp(1.1 - t0 * 0.035, 0.3, 1)); glow.material.opacity = 0.32 * b;
      const R = t0 * c(); let i = 0;
      for (const q of src) for (let k = 0; k < ND; k++, i++) { const a = (k / ND) * 6.2832, x = bx() + q[0] + R * Math.cos(a), y = q[1] + R * Math.sin(a); if (R < 0.12 || y < 0.36 || y > 5.4 || x < -4.65 || x > 4.65 || src.some((o) => o !== q && Math.hypot(x - bx() - o[0], y - o[1]) < R - 0.03)) dots.hide(i); else dots.at(i, x, y, q[2], 1).tint(i, mix.lerpColors(pale, fade, clamp(R / 11, 0, 0.7))); }
      for (let k = 0; k < NG; k++, i++) { const a = (k / NG) * 6.2832, x = bx() + R * Math.cos(a), z = 0.35 + R * Math.sin(a); if (R < 0.3 || Math.abs(x) > 4.65 || Math.abs(z) > 1.65) dots.hide(i); else dots.at(i, x, 0.38, z, 1).tint(i, pale); } dots.done();
      const f = first(); if (!came && R >= f) { came = true; last = t0; s.announce(`Thunder after ${fmt(t0, 1)} seconds`); } { const k = came ? clamp((t0 - last) * 3, 0, 1) * clamp((last + 4 - t0) * 2, 0, 1) : 0; you.pose({ lArm: [-1.7 * k, 0, 0.12 + 0.4 * k], rArm: [-1.7 * k, 0, -0.12 - 0.4 * k], lFore: [-2.3 * k, 0, 0], rFore: [-2.3 * k, 0, 0] }); } if (R > f + 7) { rest += dt; if (rest > 2) go(); }
      s.read('a', `Time since the flash: ${fmt(t0, 1)} s`); s.read('b', came ? `Thunder after ${fmt(f / c(), 1)} s: ${fmt(f / c() / 3, 1)} km by the rule` : 'You hear nothing yet'); s.read('c', `Speed of sound: ${fmt(c() * 1000)} m/s`); lt.set(came ? `thunder: ${fmt(f / c(), 1)} s` : `${Math.floor(t0)} s …`);
    },
    chart(ctx, w, h, col) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 160, h: h - 36, xmax: 30, ymin: -1, ymax: 1, c: col, grid: 0, xlabel: 'seconds after the flash', series: [{ data: [[0, 0], [30, 0]], color: col.muted }] }), top = Math.max(3.2, ...sound);
      ctx.lineWidth = 2; sound.slice(0, 300).forEach((v, i) => { if (!v) return; const x = mx(i * 0.1), y = clamp(v / top, 0.02, 1); ctx.strokeStyle = i * 0.1 < t0 ? col.warn : col.faint; ctx.beginPath(); ctx.moveTo(x, my(-y)); ctx.lineTo(x, my(y)); ctx.stroke(); });
      ctx.strokeStyle = col.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx(Math.min(30, t0)), my(-1)); ctx.lineTo(mx(Math.min(30, t0)), my(1)); ctx.stroke();
      label(ctx, 'flash', mx(0) - 6, my(0) + 4, { color: col.warn, size: 11, align: 'right' }); for (const v of [5, 10, 15, 20]) label(ctx, String(v), mx(v), h - 10, { color: col.muted, size: 11, align: 'center' }); label(ctx, 'loudness at', mx(30) + 6, my(0.15) + 4, { color: col.warn, size: 11 }); label(ctx, 'your ear', mx(30) + 6, my(0.15) + 18, { color: col.warn, size: 11 });
    },
  };
}

// ---------- a car ----------

function caged(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(33), metal = [], own = (m) => { m.material = m.material.clone(); metal.push(m); return m; }, paint = 'teal';
  root.add(s.box(9.2, 0.1, 4.8, '#4b525e', { at: [0, 0.03, 0], rough: 0.5 }));
  root.add(own(s.extrude([[1.5, 0.45], [2.85, 0.45], [2.98, 0.8], [2.85, 1.12], [1.45, 1.36]], 2.2, paint, { bevel: 0.06 })), own(s.extrude([[-2.9, 0.5], [-2, 0.45], [-1.95, 1.4], [-2.8, 1.36], [-2.98, 1.1]], 2.2, paint, { bevel: 0.06 })), own(s.box(3.5, 0.9, 0.09, paint, { at: [-0.25, 0.94, -1.1] })), own(s.box(3.5, 0.16, 0.09, paint, { at: [-0.25, 0.5, 1.1] })), own(s.box(2.25, 0.09, 2.05, paint, { r: 0.04, at: [-0.52, 2.4, 0] })), s.box(3.6, 0.12, 2.2, 'iron', { at: [-0.25, 0.48, 0] }));
  for (const z of [-1.05, 1.05]) for (const [a, b] of [[[1.5, 1.38], [0.55, 2.36]], [[-0.6, 1.38], [-0.6, 2.38]], [[-2, 1.4], [-1.6, 2.36]]]) root.add(own(s.tube([[...a, z], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z * 0.96], [...b, z * 0.92]], 0.05, paint)));
  for (const x of [1.95, -2.2]) for (const z of [-1.05, 1.05]) root.add(s.cyl(0.46, 0.3, 'black', { at: [x, 0.52, z], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.27, 0.32, 'steel', { at: [x, 0.52, z], rot: [Math.PI / 2, 0, 0], seg: 8 }));
  for (const x of [-0.05, -1.35]) root.add(s.box(0.75, 0.24, 1.7, 'iron', { r: 0.1, at: [x, 0.8, 0] }), s.box(0.2, 0.95, 1.7, 'iron', { r: 0.08, at: [x - 0.42, 1.28, 0], rot: [0, 0, 0.16] })); root.add(s.box(0.5, 0.3, 2, 'black', { r: 0.1, at: [1.28, 1.36, 0] }), s.ring(0.24, 0.035, 'black', { at: [0.88, 1.5, 0.4], rot: [0, Math.PI / 2 - 0.35, 0] }));
  const guest = person(s, { h: 1.6, shirt: 'orange' }); guest.rotation.y = Math.PI / 2; guest.position.set(-0.05, 0.1, 0.4); guest.pose({ lLeg: [-1.4, 0, 0], rLeg: [-1.4, 0, 0], lShin: [1.1, 0, 0], rShin: [1.1, 0, 0], lArm: [-0.5, 0, 0.08], rArm: [-0.5, 0, -0.08], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0] }); root.add(guest);
  const puffs = s.many(new THREE.SphereGeometry(0.5, 12, 8), 90, 'white', { rough: 1, cast: false }), low = s.tone('#4a5160'), high = s.tone('#7f8896'), mix = new THREE.Color(); for (let i = 0; i < 90; i++) { const y = rand(); puffs.at(i, rand.range(-3.9, 3.9), 5.7 + y * 0.8, rand.range(-1.4, 0.8), rand.range(0.7, 1.3)).tint(i, mix.lerpColors(low, high, y)); } puffs.done(); root.add(puffs.mesh);
  const HIT = [-0.35, 2.46, 0.2], bang = bolt(s, 220, 0.026), leaps = bolt(s, 60, 0.014), glow = s.glow('#aab4ff', 3, { opacity: 0 }); glow.position.set(...HIT); root.add(bang, leaps, glow);
  // Ways of the current: over the skin of a metal car, or through the driver of a plastic one.
  const skin = [1.02, -1.02].flatMap((z) => [[HIT, [0.4, 2.46, z * 0.8], [0.55, 2.4, z * 0.95], [1.5, 1.42, z * 1.03], [2.5, 1.2, z * 1.06], [2.35, 0.8, z * 1.12], [1.95, 0.75, z * 1.18], [1.95, 0.1, z * 1.25], [2.7, 0.1, z * 1.9]], [HIT, [-1.4, 2.46, z * 0.8], [-1.6, 2.4, z * 0.95], [-2, 1.44, z * 1.03], [-2.5, 1.4, z * 1.06], [-2.35, 0.9, z * 1.12], [-2.2, 0.75, z * 1.18], [-2.2, 0.1, z * 1.25], [-3, 0.1, z * 1.9]], [HIT, [-0.6, 2.46, z * 0.85], [-0.6, 2.38, z], [-0.6, 1.4, z * 1.08], [-0.6, 0.55, z * 1.12], [0.9, 0.45, z * 1.12], [1.8, 0.7, z * 1.18], [2.1, 0.1, z * 1.25], [1.6, 0.1, z * 1.9]]]);
  const flesh = [[HIT, [-0.1, 2.3, 0.35], [-0.05, 1.9, 0.4], [-0.05, 1.3, 0.4], [-0.05, 0.85, 0.4], [-0.2, 0.5, 0.4], [-0.6, 0.1, 0.5], [-1.6, 0.1, 1.6]], [HIT, [-0.1, 2.3, 0.35], [-0.05, 1.9, 0.4], [-0.05, 1.3, 0.4], [0.5, 1, 0.45], [0.75, 0.55, 0.45], [0.9, 0.1, 0.6], [1.2, 0.1, 1.8]]];
  const rail = (pts) => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k]))); return { pts, l, L: l[l.length - 1] }; }, along = (r, d) => { let i = 1; while (i < r.l.length - 1 && d > r.l[i]) i++; const f = clamp((d - r.l[i - 1]) / (r.l[i] - r.l[i - 1]), 0, 1); return r.pts[i - 1].map((v, k) => v + (r.pts[i][k] - v) * f); }, ways = { metal: skin.map(rail), plastic: flesh.map(rail) };
  const NQ = 150, sparks = s.many('ball', NQ, 'yellow', { r: 0.045, cast: false, plain: true }), SP = Array.from({ length: NQ }, (_, i) => ({ d: rand(), o: rand.range(-0.05, 0.05), i })); root.add(sparks.mesh);
  // The electric push in the middle plane of the car, from the voltage on a grid (cloud above, ground below).
  const NX = 112, NY = 68, H = 0.08, XL = -NX * H * 0.5, V = {}, inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const OUT = [[-2.98, 0.48], [2.9, 0.48], [2.98, 1.1], [1.5, 1.4], [0.55, 2.46], [-1.65, 2.46], [-2, 1.42], [-2.95, 1.36]], BODY = [[-0.25, 0.75], [0.75, 0.75], [0.7, 1], [0.1, 1.05], [0.12, 1.9], [-0.2, 1.9], [-0.25, 1]];
  const solve = (kind) => { const u = new Float32Array(NX * NY), fix = new Uint8Array(NX * NY), P = kind === 'metal' ? OUT : BODY, mean = 0.24; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; u[k] = j / (NY - 1); if (inPoly(P, XL + i * H, j * H)) { u[k] = mean; fix[k] = 1; } } for (let n = 0; n < 420; n++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (!fix[k]) u[k] += 1.75 * ((u[k - 1] + u[k + 1] + u[k - NX] + u[k + NX]) / 4 - u[k]); } return u; };
  const push = (x, y) => { const u = (V[p.body] ||= solve(p.body)), i = clamp(Math.round((x - XL) / H), 1, NX - 2), j = clamp(Math.round(y / H), 1, NY - 2), k = j * NX + i, e = (NY - 1) * 0.5; return [(u[k + 1] - u[k - 1]) * e, (u[k + NX] - u[k - NX]) * e]; }; // 1 = the push far away from the car
  const tip = new THREE.ConeGeometry(0.055, 0.3, 8), AX = 25, AY = 14, arrows = s.many(tip, AX * AY, 'cold', { cast: false, plain: true }), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), cool = s.tone('physics'), warm = s.tone('hot'); root.add(arrows.mesh);
  let flash = -1, paths = null, jump = null, after = 0, clock = 1; const on = (f) => () => root.visible && f(), isMetal = () => p.body === 'metal';
  const spot = on(() => [-0.05, 2.02, 0.4]), ok = s.label('safe', spot, { side: 'top', tone: 'good', priority: 3 }), bad = s.label('in danger', spot, { side: 'top', tone: 'hot', priority: 3 });
  s.anchor('shell', on(() => [1.05, 1.9, 1])); s.anchor('driver', on(() => [0.02, 1.5, 0.6])); s.anchor('roof', on(() => HIT)); s.anchor('rim', on(() => [1.95, 0.52, 1.22])); s.anchor('within', on(() => [0.55, 1.75, 0.8])); s.anchor('seat', on(() => [-0.05, 1.2, 0.6]));
  return {
    root,
    start() { flash = -1; after = 0; paths = null; },
    pick() {
      metal.forEach((m) => { m.material.color.copy(s.tone(isMetal() ? paint : 'yellow')); m.material.transparent = !isMetal(); m.material.opacity = isMetal() ? 1 : 0.62; m.material.metalness = isMetal() ? 0.25 : 0; m.material.needsUpdate = true; }); arrows.mesh.visible = Boolean(p.field); if (!p.field) return;
      for (let a = 0; a < AX; a++) for (let b = 0; b < AY; b++) { const i = a * AY + b, x = -4.3 + (a * 8.6) / (AX - 1), y = 0.28 + (b * 4.75) / (AY - 1), [ex, ey] = push(x, y), E = Math.hypot(ex, ey); if (E < 0.05) { arrows.at(i, x, y, 0.95, 0.12).tint(i, cool); continue; } arrows.turn(i, x, y, 0.95, clamp(0.42 + 0.45 * E, 0, 1.5), q.setFromUnitVectors(UP, v.set(ex, ey, 0).normalize())).tint(i, mix.lerpColors(cool, warm, clamp((E - 0.8) / 2.2, 0, 1))); } arrows.done();
    },
    strike() { if (flash >= 0 && flash < 2.6) return; paths = crooked(rand, [0.5, 5.6, 0], HIT, { rough: 0.12, twigs: 6 }); jump = isMetal() ? [1.95, -2.2].map((x) => ({ pts: crooked(rand, [x, 0.3, 1.24], [x + 0.12, 0.08, 1.36], { twigs: 0, steps: 2, rough: 0.2 })[0].pts, from: 0 })) : null; flash = 0; after = 14; },
    update(dt) {
      if (flash >= 0) { flash += dt; const b = swell(s, flash - 0.6); if (flash < 0.6) bang.draw(paths, flash / 0.55, 0.25); else bang.draw(paths, 1, b, 0.9); leaps.draw(jump, 1, b, 0.9); glow.material.opacity = 0.4 * b; if (flash > 3) flash = -1; } else { bang.draw(paths, 1, 0, clamp(after / 14, 0, 1) * 0.8); leaps.draw(jump, 1, 0, clamp(after / 4, 0, 1)); glow.material.opacity = 0; }
      if (after > 0 && (flash < 0 || flash > 0.6)) after = Math.max(0, after - dt); const W = ways[p.body];
      SP.forEach((k, i) => { if (after <= 0 || (flash >= 0 && flash < 0.6)) { sparks.hide(i); return; } const r = W[i % W.length]; k.d = (k.d + (dt * 2.4) / r.L) % 1; const a = along(r, k.d * r.L); sparks.at(i, a[0] + k.o, a[1] + k.o * 0.5, a[2] + k.o, (k.d > 0.85 ? (1 - k.d) / 0.15 : 1) * Math.min(1, after / 2)); }); sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; const [ix, iy] = push(0.6, 1.9); ok.show(isMetal()); bad.show(!isMetal());
      s.read('a', 'Push outside: 10 kilovolts per metre'); s.read('b', `Push inside: ${isMetal() ? '0' : fmt(10 * Math.hypot(ix, iy))} kilovolts per metre`); s.read('c', isMetal() ? 'The current stays in the metal skin' : 'The current can go through the driver');
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 105 }, (_, i) => { const x = -4.2 + i * 0.0808, [a, b] = push(x, 1.9); return [x, Math.hypot(a, b) * 10]; }), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 170, h: h - 36, xmin: -4.2, xmax: 4.2, ymax: 32, c, xlabel: 'from the rear to the front, at the height of the head', series: [{ data, color: c.cold }] });
      ctx.fillStyle = c.warn; ctx.globalAlpha = 0.14; ctx.fillRect(mx(-1.8), my(32), mx(1.05) - mx(-1.8), my(0) - my(32)); ctx.globalAlpha = 1; label(ctx, 'inside the car', mx(-0.38), my(27) + 4, { color: c.warn, size: 11, align: 'center' });
      for (const k of [0, 10, 20, 30]) label(ctx, `${k} kV/m`, 52, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'electric push', mx(4.2) + 6, my(data[104][1]) + 4, { color: c.cold, size: 11 });
    },
  };
}

// ---------- helpers ----------

/** Many thin straight rods, set one by one with .line(i, from, to, thickness). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to, w = 1) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(w, l, w))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
