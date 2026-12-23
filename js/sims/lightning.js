// Thunder and lightning. Three scenes: a thundercloud cut open where ice collides and charge separates until the air
// breaks down, a flash at a chosen distance whose sound spreads at its true speed, and a car (metal or plastic) with
// the electric field round it solved on a grid.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, tree, house, tower, car, cow } from '../sim/props.js';
import { dress, dressLand } from '../sim/surfaces.js';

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
  readouts: { a: { cloud: 'Minus below', far: 'Since the flash', car: 'Push outside' }, b: { cloud: 'The air', far: 'Thunder', car: 'Push inside' }, c: { cloud: 'Charged crystals', far: 'Speed of sound', car: 'The current' } },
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
  const field = countryside(s, 8.4, 4, 0.38, 5), ground = field.at; root.add(field);
  const mast = tower(s, { w: 0.2, h: 0.5, d: 0.2, floors: 4 }); mast.position.set(0.75, 0.38, 0.35); const spire = s.cone(0.16, 0.32, 'brick', { at: [0.75, 1.03, 0.35] }); root.add(mast, spire); const TIP = [0.75, 1.2, 0.35];
  for (const [x, z] of [[0.15, 0.7], [1.35, 0.1], [-2.5, 0.9]]) { const o = house(s, { w: 0.4, h: 0.26, d: 0.32, lit: true }); o.position.set(x, ground(x, z) - 0.01, z); root.add(o); } for (const [x, z, h] of [[-1.3, 0.8, 0.6], [-1.7, 0.2, 0.7], [2.3, 0.8, 0.65], [2.9, -0.4, 0.8], [-3.3, -0.5, 0.75], [3.4, 1, 0.5], [-3.7, -1.3, 0.6], [-2.6, -1.6, 0.55], [-1.2, -1.5, 0.6], [0.3, -1.7, 0.5], [1.7, -1.4, 0.6], [2.4, -1.7, 0.7], [3.7, -1.5, 0.6], [-3.8, 1.5, 0.45], [2.7, 1.6, 0.4]]) { const o = tree(s, { h, seed: x * 3, kind: x > 0 ? 'pine' : 'round' }); o.position.set(x, ground(x, z) - 0.02, z); root.add(o); }
  // The back half of the cloud; the front is taken away.
  const wide = (y) => (y < 5 ? 1.75 + 0.3 * Math.sin(y * 2.2) : 1.75 + (y - 5) * 1.7), NP = s.low ? 700 : 1300, puffs = mist(s, NP, '#c9ced8', '#39404d'), pale2 = (y) => clamp((y - 2) / 4.2, 0, 1), mix = new THREE.Color(); root.add(puffs.mesh);
  Array.from({ length: NP }, () => { const y = 2.05 + 4.4 * rand() ** 0.92, w = wide(y), a = rand.range(Math.PI * 0.95, Math.PI * 2.05), r = w * (rand() < 0.75 ? rand.range(0.84, 1.06) : rand.range(0.3, 0.84)); return [r * Math.cos(a), y, -0.4 + r * 0.62 * Math.sin(a), rand.range(1, 1.75)]; }).sort((a, b) => a[2] - b[2]).forEach(([x, y, z, k], i) => puffs.at(i, x, y, z, k, 0.18 + 0.5 * pale2(y) + 0.12 * rand(), 0.85)); puffs.done();
  // Ice: light crystals and soft hail. Rising air carries both; hail falls back at about 9 m/s.
  const NC = 150, NH = 58, ice = s.many(new THREE.OctahedronGeometry(0.055), NC, 'ice', { flat: true }), hail = s.many(new THREE.IcosahedronGeometry(0.1, 1), NH, 'stone', { flat: true, rough: 0.9 }), drops = s.many('ball', 60, 'water', { r: 0.022, cast: false }); root.add(ice.mesh, hail.mesh, drops.mesh);
  const lift = (x, y) => p.wind * Math.exp(-((x / 0.85) ** 2)) * clamp((y - 1.2) / 1.4, 0.25, 1) * clamp((6.3 - y) / 1.6, 0, 1), pale = s.tone('ice'), plus = s.tone('orange'), grey = s.tone('stone'), minus = s.tone('#3f86e0');
  const C = Array.from({ length: NC }, () => ({ x: rand.gauss() * 0.7, y: rand.range(2.1, 6), z: rand.range(-0.5, 0.75), q: 0, s: rand() * 6.3 })), H = Array.from({ length: NH }, () => ({ x: rand.gauss() * 0.8, y: rand.range(2.3, 4.4), z: rand.range(-0.45, 0.75), q: 0, s: rand() * 6.3 }));
  const D = Array.from({ length: 60 }, () => [rand.range(-1.5, 1.5), rand.range(0.4, 1.9), rand.range(-0.6, 0.9)]);
  const NG = 70, soil = s.many('ball', NG, 'orange', { r: 0.045, cast: false }), GP = Array.from({ length: NG }, (_, i) => { if (i < 12) return [TIP[0] + rand.range(-0.14, 0.14), 0.7 + i * 0.075, 0.35 + 0.15]; const x = clamp(rand.gauss() * 1.5, -4, 4), z = rand.range(-0.6, 1.7); return [x, ground(x, z) + 0.04, z]; }); root.add(soil.mesh);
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
        halo.material.opacity = 0.34 * b; puffs.flash.value = 0.55 * b; if (flash > 2.6 && flash - dt <= 2.6) { wipe(0.25); marks.push(T); s.announce('Lightning'); } if (flash > 4.4) { flash = -1; trace = 0.6; }
      } else { trace = Math.max(0, trace - dt * 0.035); bang.draw(paths, 1, 0, trace); up.draw(joined, 1, 0, trace); halo.material.opacity = puffs.flash.value = 0; }
      if ((clock += dt) < 0.12) return; clock = 0; hist.push([T, Q]); while (hist.length && hist[0][0] < T - 40) hist.shift(); while (marks.length && marks[0] < T - 40) marks.shift();
      lp.show(C.filter((c) => c.q && c.y > 4.6).length > 14); lm.show(Q > 5);
      s.read('a', `${fmt(Q)} coulombs`); s.read('b', flash >= 0 ? 'Breaks down' : p.wind < 10 ? 'Rises too slowly: the hail falls out' : `${fmt(clamp((Q / LIMIT) * 100, 0, 100))} % of the way to a flash`); s.read('c', `${C.filter((c) => c.q).length}`);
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
  const field = countryside(s, 9.4, 3.4, 0.34, 11), ground = field.at; root.add(field); const you = person(s, { h: 0.95, shirt: 'orange' }); you.position.set(X0, 0.34, 0.2); you.rotation.y = 1.1; root.add(you);
  for (let i = 0; i < 17; i++) { const x = rand.range(-3.1, 4.4), z = rand() < 0.5 ? rand.range(-1.5, -0.7) : rand.range(0.8, 1.5), o = i % 4 ? tree(s, { h: rand.range(0.3, 0.5), seed: i, kind: i % 2 ? 'pine' : 'round' }) : house(s, { w: 0.34, h: 0.22, d: 0.28, lit: true }); o.position.set(x, ground(x, z) - 0.015, z); root.add(o); } for (const [x, z, a] of [[-2.5, 0.6, 0.4], [-2.2, 0.75, 2], [1.7, 0.55, -0.6]]) { const o = cow(s, { h: 0.13 }); o.position.set(x, ground(x, z), z); o.rotation.y = a; root.add(o); }
  for (let i = 1; i < 9; i++) root.add(s.box(0.02, 0.012, 0.5, 'bone', { at: [X0 + i, 0.352, 1.35], cast: false, plain: true })); for (const k of [2, 4, 6]) s.label(`${k} km`, () => root.visible && [X0 + k, 0.35, 1.65], { side: 'bottom', plain: true });
  const storm = s.group(), NP = s.low ? 260 : 520, puffs = mist(s, NP, '#bcc3ce', '#313846'), mix = new THREE.Color(); storm.add(puffs.mesh); root.add(storm); Array.from({ length: NP }, () => { const y = rand() ** 1.2, a = rand() * 6.283, r = (1.5 - 0.55 * y) * (0.45 + 0.55 * Math.sqrt(rand())); return [r * Math.cos(a), 2.2 + y * 1.95, r * 0.6 * Math.sin(a), rand.range(0.75, 1.3), y]; }).sort((a, b) => a[2] - b[2]).forEach(([x, y, z, k, u], i) => puffs.at(i, x, y, z, k, 0.15 + 0.55 * u + 0.12 * rand(), 0.85)); puffs.done();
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
      t0 += dt; storm.position.x = bx(); const b = swell(s, t0 - 0.15); bang.draw(paths, 1, b, clamp(1.1 - t0 * 0.035, 0.3, 1)); glow.material.opacity = 0.32 * b; puffs.flash.value = 0.6 * b;
      const R = t0 * c(); let i = 0;
      for (const q of src) for (let k = 0; k < ND; k++, i++) { const a = (k / ND) * 6.2832, x = bx() + q[0] + R * Math.cos(a), y = q[1] + R * Math.sin(a); if (R < 0.12 || y < 0.36 || y > 5.4 || x < -4.65 || x > 4.65 || src.some((o) => o !== q && Math.hypot(x - bx() - o[0], y - o[1]) < R - 0.03)) dots.hide(i); else dots.at(i, x, y, q[2], 1).tint(i, mix.lerpColors(pale, fade, clamp(R / 11, 0, 0.7))); }
      for (let k = 0; k < NG; k++, i++) { const a = (k / NG) * 6.2832, x = bx() + R * Math.cos(a), z = 0.35 + R * Math.sin(a); if (R < 0.3 || Math.abs(x) > 4.65 || Math.abs(z) > 1.65) dots.hide(i); else dots.at(i, x, 0.38, z, 1).tint(i, pale); } dots.done();
      const f = first(); if (!came && R >= f) { came = true; last = t0; s.announce(`Thunder after ${fmt(t0, 1)} seconds`); } { const k = came ? clamp((t0 - last) * 3, 0, 1) * clamp((last + 4 - t0) * 2, 0, 1) : 0; you.pose({ lArm: [-1.7 * k, 0, 0.12 + 0.4 * k], rArm: [-1.7 * k, 0, -0.12 - 0.4 * k], lFore: [-2.3 * k, 0, 0], rFore: [-2.3 * k, 0, 0] }); } if (R > f + 7) { rest += dt; if (rest > 2) go(); }
      s.read('a', `${fmt(t0, 1)} s`); s.read('b', came ? `After ${fmt(f / c(), 1)} s: ${fmt(f / c() / 3, 1)} km by the rule` : 'You hear nothing yet'); s.read('c', `${fmt(c() * 1000)} m/s`); lt.set(came ? `thunder: ${fmt(f / c(), 1)} s` : `${Math.floor(t0)} s …`);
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
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(33);
  // A country road in the rain, with its lines and grass on both sides.
  root.add(s.box(9.6, 0.1, 5.2, '#4d535e', { at: [0, 0.03, 0], rough: 0.42, tex: 'concrete', texSize: 1.4 }), s.box(9.6, 0.1, 1.1, 'grass', { at: [0, 0.05, -3.1] })); for (const x of [-4, -2.4, -0.8, 0.8, 2.4, 4]) root.add(s.box(0.9, 0.012, 0.11, '#e9e5da', { at: [x, 0.084, 2.2], rough: 0.8, cast: false })); root.add(s.box(9.6, 0.012, 0.1, '#e9e5da', { at: [0, 0.084, -2.35], rough: 0.8, cast: false }));
  // The same car twice, cut open on the near side: once in steel, once in plastic.
  const shells = { metal: openCar(s, 'teal'), plastic: openCar(s, 'yellow', 0.6) }; root.add(shells.metal, shells.plastic); for (const c of Object.values(shells)) for (const w of c.windows) w.mesh.visible = w.side < 0;
  root.add(s.box(4, 0.08, 1.9, '#3a3d42', { at: [-0.25, 0.66, 0], tex: 'fabric', texSize: 0.6 })); for (const x of [-0.05, -1.42]) { const o = seat(s, 1.7, '#5d6470'); o.position.set(x, 0.7, 0); root.add(o); }
  root.add(s.extrude([[0.99, 1.22], [0.95, 1.46], [1.02, 1.58], [1.3, 1.62], [1.44, 1.48], [1.4, 0.8], [1.2, 0.75]], 1.9, '#33363b', { bevel: 0.04, rough: 0.75 }), s.ring(0.25, 0.032, 'black', { at: [0.84, 1.52, 0.45], rot: [0, Math.PI / 2, 0.38] }), s.cyl(0.075, 0.05, 'black', { at: [0.86, 1.52, 0.45], rot: [0, 0, Math.PI / 2 + 0.38] }), s.cyl(0.03, 0.4, 'iron', { at: [1.03, 1.45, 0.45], rot: [0, 0, Math.PI / 2 + 0.38] })); for (const a of [0.5, 2.64, 4.71]) root.add(s.box(0.022, 0.23, 0.045, 'black', { at: [0.84 - Math.sin(a) * 0.045, 1.52 + Math.sin(a) * 0.125, 0.45 + Math.cos(a) * 0.125], rot: [Math.PI / 2 - a, 0, 0.38] }));
  const guest = person(s, { h: 1.6, shirt: 'orange' }); guest.rotation.y = Math.PI / 2; guest.position.set(0.02, 0.24, 0.45); guest.pose({ lLeg: [-1.4, 0, 0], rLeg: [-1.4, 0, 0], lShin: [1.1, 0, 0], rShin: [1.1, 0, 0], lArm: [-0.5, 0, 0.08], rArm: [-0.5, 0, -0.08], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0] }); root.add(guest);
  const NP = s.low ? 160 : 300, puffs = mist(s, NP, '#8f97a4', '#2c333f'), mix = new THREE.Color(); Array.from({ length: NP }, () => [rand.range(-4.1, 4.1), 5.75 + rand() * 0.9, rand.range(-1.6, 0.9), rand.range(1, 1.8)]).sort((a, b) => a[2] - b[2]).forEach(([x, y, z, k], i) => puffs.at(i, x, y, z, k, 0.15 + 0.5 * (y - 5.75) + 0.1 * rand(), 0.85)); puffs.done(); root.add(puffs.mesh);
  const HIT = [-0.35, 2.52, 0.2], bang = bolt(s, 220, 0.026), leaps = bolt(s, 60, 0.014), glow = s.glow('#aab4ff', 3, { opacity: 0 }); glow.position.set(...HIT); root.add(bang, leaps, glow);
  // Ways of the current: over the skin of a metal car, or through the driver of a plastic one.
  const skin = [1, -1].flatMap((z) => [[HIT, [0.35, 2.42, z * 0.8], [0.6, 2.28, z * 0.93], [1.35, 1.8, z * 1.04], [2.2, 1.62, z * 1.1], [2.1, 1.25, z * 1.26], [1.85, 1.0, z * 1.28], [1.8, 0.1, z * 1.28], [2.6, 0.1, z * 1.9]], [HIT, [-1.4, 2.5, z * 0.82], [-2.15, 2.36, z * 0.88], [-2.6, 1.78, z * 1.02], [-2.3, 1.45, z * 1.24], [-1.85, 1.0, z * 1.28], [-1.8, 0.1, z * 1.28], [-2.7, 0.1, z * 1.9]], [HIT, [-0.28, 2.42, z * 0.9], [-0.28, 1.7, z * 1.14], [-0.28, 1.1, z * 1.27], [-0.28, 0.58, z * 1.24], [0.9, 0.55, z * 1.24], [1.7, 0.6, z * 1.28], [1.95, 0.1, z * 1.28], [1.4, 0.1, z * 1.9]]]);
  const flesh = [[HIT, [-0.1, 2.3, 0.35], [-0.05, 1.9, 0.4], [-0.05, 1.3, 0.4], [-0.05, 0.85, 0.4], [-0.2, 0.5, 0.4], [-0.6, 0.1, 0.5], [-1.6, 0.1, 1.6]], [HIT, [-0.1, 2.3, 0.35], [-0.05, 1.9, 0.4], [-0.05, 1.3, 0.4], [0.5, 1, 0.45], [0.75, 0.55, 0.45], [0.9, 0.1, 0.6], [1.2, 0.1, 1.8]]];
  const rail = (pts) => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k]))); return { pts, l, L: l[l.length - 1] }; }, along = (r, d) => { let i = 1; while (i < r.l.length - 1 && d > r.l[i]) i++; const f = clamp((d - r.l[i - 1]) / (r.l[i] - r.l[i - 1]), 0, 1); return r.pts[i - 1].map((v, k) => v + (r.pts[i][k] - v) * f); }, ways = { metal: skin.map(rail), plastic: flesh.map(rail) };
  const NQ = 150, sparks = s.many('ball', NQ, 'yellow', { r: 0.045, cast: false, plain: true }), SP = Array.from({ length: NQ }, (_, i) => ({ d: rand(), o: rand.range(-0.05, 0.05), i })); root.add(sparks.mesh);
  // The electric push in the middle plane of the car, from the voltage on a grid (cloud above, ground below).
  const NX = 112, NY = 68, H = 0.08, XL = -NX * H * 0.5, V = {}, inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const OUT = [[-2.95, 0.55], [2.9, 0.55], [2.95, 1.25], [2.2, 1.62], [1.4, 1.76], [0.5, 2.32], [0, 2.5], [-1.3, 2.48], [-2.1, 2.38], [-2.7, 1.62], [-2.95, 1.4]], BODY = [[-0.2, 0.85], [0.8, 0.85], [0.75, 1.12], [0.15, 1.17], [0.17, 2.02], [-0.15, 2.02], [-0.2, 1.1]];
  const solve = (kind) => { const u = new Float32Array(NX * NY), fix = new Uint8Array(NX * NY), P = kind === 'metal' ? OUT : BODY, mean = 0.24; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; u[k] = j / (NY - 1); if (inPoly(P, XL + i * H, j * H)) { u[k] = mean; fix[k] = 1; } } for (let n = 0; n < 420; n++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (!fix[k]) u[k] += 1.75 * ((u[k - 1] + u[k + 1] + u[k - NX] + u[k + NX]) / 4 - u[k]); } return u; };
  const push = (x, y) => { const u = (V[p.body] ||= solve(p.body)), i = clamp(Math.round((x - XL) / H), 1, NX - 2), j = clamp(Math.round(y / H), 1, NY - 2), k = j * NX + i, e = (NY - 1) * 0.5; return [(u[k + 1] - u[k - 1]) * e, (u[k + NX] - u[k - NX]) * e]; }; // 1 = the push far away from the car
  const tip = new THREE.ConeGeometry(0.055, 0.3, 8), AX = 25, AY = 14, arrows = s.many(tip, AX * AY, 'cold', { cast: false, plain: true }), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), cool = s.tone('physics'), warm = s.tone('hot'); root.add(arrows.mesh);
  let flash = -1, paths = null, jump = null, after = 0, clock = 1; const on = (f) => () => root.visible && f(), isMetal = () => p.body === 'metal';
  const spot = on(() => [0.02, 2.14, 0.45]), ok = s.label('safe', spot, { side: 'top', tone: 'good', priority: 3 }), bad = s.label('in danger', spot, { side: 'top', tone: 'hot', priority: 3 });
  s.anchor('shell', on(() => [1.05, 1.9, 1])); s.anchor('driver', on(() => [0.08, 1.6, 0.66])); s.anchor('roof', on(() => HIT)); s.anchor('rim', on(() => [1.8, 0.59, 1.24])); s.anchor('within', on(() => [0.55, 1.75, 0.8])); s.anchor('seat', on(() => [0.02, 1.3, 0.66]));
  return {
    root,
    start() { flash = -1; after = 0; paths = null; },
    pick() {
      shells.metal.visible = isMetal(); shells.plastic.visible = !isMetal(); arrows.mesh.visible = Boolean(p.field); if (!p.field) return;
      for (let a = 0; a < AX; a++) for (let b = 0; b < AY; b++) { const i = a * AY + b, x = -4.3 + (a * 8.6) / (AX - 1), y = 0.28 + (b * 4.75) / (AY - 1), [ex, ey] = push(x, y), E = Math.hypot(ex, ey); if (E < 0.05) { arrows.at(i, x, y, 0.95, 0.12).tint(i, cool); continue; } arrows.turn(i, x, y, 0.95, clamp(0.42 + 0.45 * E, 0, 1.5), q.setFromUnitVectors(UP, v.set(ex, ey, 0).normalize())).tint(i, mix.lerpColors(cool, warm, clamp((E - 0.8) / 2.2, 0, 1))); } arrows.done();
    },
    strike() { if (flash >= 0 && flash < 2.6) return; paths = crooked(rand, [0.5, 5.6, 0], HIT, { rough: 0.12, twigs: 6 }); jump = isMetal() ? [1.8, -1.8].map((x) => ({ pts: crooked(rand, [x, 0.34, 1.26], [x + 0.12, 0.08, 1.4], { twigs: 0, steps: 2, rough: 0.2 })[0].pts, from: 0 })) : null; flash = 0; after = 14; },
    update(dt) {
      if (flash >= 0) { flash += dt; const b = swell(s, flash - 0.6); if (flash < 0.6) bang.draw(paths, flash / 0.55, 0.25); else bang.draw(paths, 1, b, 0.9); leaps.draw(jump, 1, b, 0.9); glow.material.opacity = 0.4 * b; puffs.flash.value = 0.5 * b; if (flash > 3) flash = -1; } else { bang.draw(paths, 1, 0, clamp(after / 14, 0, 1) * 0.8); leaps.draw(jump, 1, 0, clamp(after / 4, 0, 1)); glow.material.opacity = puffs.flash.value = 0; }
      if (after > 0 && (flash < 0 || flash > 0.6)) after = Math.max(0, after - dt); const W = ways[p.body];
      SP.forEach((k, i) => { if (after <= 0 || (flash >= 0 && flash < 0.6)) { sparks.hide(i); return; } const r = W[i % W.length]; k.d = (k.d + (dt * 2.4) / r.L) % 1; const a = along(r, k.d * r.L); sparks.at(i, a[0] + k.o, a[1] + k.o * 0.5, a[2] + k.o, (k.d > 0.85 ? (1 - k.d) / 0.15 : 1) * Math.min(1, after / 2)); }); sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; const [ix, iy] = push(0.6, 1.9); ok.show(isMetal()); bad.show(!isMetal());
      s.read('a', '10 kilovolts per metre'); s.read('b', `${isMetal() ? '0' : fmt(10 * Math.hypot(ix, iy))} kilovolts per metre`); s.read('c', isMetal() ? 'Stays in the metal skin' : 'Can go through the driver');
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 105 }, (_, i) => { const x = -4.2 + i * 0.0808, [a, b] = push(x, 1.9); return [x, Math.hypot(a, b) * 10]; }), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 170, h: h - 36, xmin: -4.2, xmax: 4.2, ymax: 32, c, xlabel: 'from the rear to the front, at the height of the head', series: [{ data, color: c.cold }] });
      ctx.fillStyle = c.warn; ctx.globalAlpha = 0.14; ctx.fillRect(mx(-2.5), my(32), mx(1.18) - mx(-2.5), my(0) - my(32)); ctx.globalAlpha = 1; label(ctx, 'inside the car', mx(-0.66), my(27) + 4, { color: c.warn, size: 11, align: 'center' });
      for (const k of [0, 10, 20, 30]) label(ctx, `${k} kV/m`, 52, my(k) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'electric push', mx(4.2) + 6, my(data[104][1]) + 4, { color: c.cold, size: 11 });
    },
  };
}

// ---------- helpers ----------

/**
 * The shared car, 6.2 long, without the doors on the near side (+z) and with clear glass, so that one can look inside.
 * .windows: panes of the doors [{ mesh, side }], .open(0–1) lets them down.
 */
function openCar(s, paint, opacity = 1) {
  const { THREE } = s, g = car(s, { l: 6.2, name: paint }), body = [...g.body.children], dark = s.tone('glass').lerp(s.tone('night'), 0.85), coat = s.tone(paint), panes = new Set(), key = (x, y, z) => `${Math.round(x * 150)},${Math.round(y * 150)},${Math.round(z * 150)}`;
  const parts = body.map((m) => { const q = m.geometry.toNonIndexed(), P = q.attributes.position.array, C = q.attributes.color?.array, own = m.material.color; return { m, q, P, n: P.length / 9, is: (i, c) => { const j = i * 9; return C ? Math.abs(C[j] - c.r) + Math.abs(C[j + 1] - c.g) + Math.abs(C[j + 2] - c.b) < 0.02 : own.equals(c); }, mid: (i) => [0, 1, 2].map((k) => (P[i * 9 + k] + P[i * 9 + 3 + k] + P[i * 9 + 6 + k]) / 3) }; });
  const upright = (P, i) => { const j = i * 9, a = [0, 1, 2].map((k) => P[j + 3 + k] - P[j + k]), b = [0, 1, 2].map((k) => P[j + 6 + k] - P[j + k]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.abs(n[2]) > 0.6 * Math.hypot(...n); };
  const pick = (q, list) => { const out = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(q.attributes)) { const n = a.itemSize * 3, b = new Float32Array(list.length * n); list.forEach((v, j) => { for (let k = 0; k < n; k++) b[j * n + k] = a.array[v * n + k]; }); out.setAttribute(name, new THREE.BufferAttribute(b, a.itemSize)); } return out; };
  for (const k of parts) for (let i = 0; i < k.n; i++) if (k.is(i, dark)) { const c = k.mid(i); for (const a of [-0.0033, 0.0033]) for (const b of [-0.0033, 0.0033]) for (const d of [-0.0033, 0.0033]) panes.add(key(c[0] + a, c[1] + b, c[2] + d)); }
  // Paint lies under every pane: take it away there, as well as the doors between the sill, the wheels and the middle post.
  const door = (c) => c[2] > 0.26 && c[2] < 0.43 && c[1] > 0.185 && c[1] < 0.73 && ((c[0] > -0.6 && c[0] < -0.13) || (c[0] > -0.05 && c[0] < 0.362));
  g.windows = [];
  for (const { m, q, P, n, is, mid } of parts) {
    const keep = [], glass = { 1: [], '-1': [], 0: [] }; let painted = false;
    for (let i = 0; i < n; i++) { const c = mid(i); painted ||= is(i, coat); if (is(i, dark)) glass[upright(P, i) ? Math.sign(c[2]) : 0].push(i); else if (!panes.has(key(...c)) && !(door(c) && (c[1] < 0.6 || upright(P, i)))) keep.push(i); }
    for (const side of [1, -1, 0]) if (glass[side].length) { const mesh = s.mesh(pick(q, glass[side]), 'glass', { opacity: 0.2, side: 'double', cast: false }); g.body.add(mesh); if (side) g.windows.push({ mesh, side, all: mesh.geometry.attributes.position.array.slice() }); }
    m.geometry = pick(q, keep); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; if (painted && opacity < 1) { m.material.transparent = true; m.material.opacity = opacity; m.castShadow = false; }
  }
  g.open = (u) => g.windows.forEach(({ mesh, all }) => { const a = mesh.geometry.attributes.position, foot = 0.545; for (let i = 0; i < a.count; i++) { const y = all[i * 3 + 1]; a.setY(i, y > foot ? foot + (y - foot) * (1 - 0.92 * u) : y); } a.needsUpdate = true; });
  return g;
}

/** A seat for w wide that faces +x: cushion, leaning back and headrests; .cloth are its cushions. */
function seat(s, w, name) {
  const cloth = { bevel: 0.05, tex: 'fabric', texSize: 0.4, rough: 0.95 }, heads = w > 1.2 ? [-w / 4, w / 4] : [0];
  const soft = [s.extrude([[-0.42, 0.08], [0.34, 0.1], [0.4, 0.2], [0.34, 0.28], [0, 0.24], [-0.36, 0.2]], w - 0.1, name, cloth), s.extrude([[-0.5, 0.16], [-0.34, 0.16], [-0.38, 0.5], [-0.46, 0.96], [-0.58, 0.94], [-0.6, 0.6]], w - 0.1, name, cloth), ...heads.map((z) => s.box(0.12, 0.2, 0.36, name, { r: 0.05, tex: 'fabric', texSize: 0.4, at: [-0.54, 1.16, z], rot: [0, 0, 0.12] }))];
  const g = s.group(...soft, ...heads.flatMap((z) => [-0.07, 0.07].map((d) => s.cyl(0.012, 0.14, 'steel', { at: [-0.53, 1.03, z + d] }))), s.box(0.5, 0.1, w * 0.8, 'iron', { at: [-0.05, 0.02, 0] })); g.cloth = soft; return g;
}

/** Fields and meadows as a block of land, w × d, its top at about y; .at(x, z) is the height of the ground. */
function countryside(s, w, d, y, seed) {
  const hill = hills(s.rng(seed)), at = (x, z) => y + 0.05 * (hill(x * 0.8, z * 0.8, 3) - 0.5) + 0.35 * clamp(-0.55 - z / d * 1.9, 0, 1) * hill(x * 0.7 + 4, z * 0.7, 3);
  const g = land(s, { w, d, nx: s.low ? 70 : 150, nz: s.low ? 32 : 64, grounds: [['grass', 0.8, 0.9, 'grass'], ['soil', 0.8, 0.9, '#7b6146'], ['grass', 0.5, 0.7, '#a3a04f']], layers: [[0.05, '#54402e'], [(x, z) => 0.13 + 0.05 * hill(x, z), '#8a6b4c'], [9, '#8f887d']] });
  // Fields: patches with straight edges, some ploughed, some with ripe corn.
  g.set(at, (x, z) => { const a = Math.floor((x + z * 0.25 + 9) / 1.15), b = Math.floor((z - x * 0.12 + 9) / 0.85), k = Math.abs(Math.sin(a * 12.9 + b * 78.2 + seed) * 43758.5) % 1, soil = k < 0.16 ? 0.85 + 0.15 * Math.sin(z * 60) : 0, corn = k > 0.8 ? 1 : 0; return [1 - soil - corn, soil, corn]; });
  g.at = at; return g;
}

/** Smooth hills from a table of random numbers, 0…1; rough adds smaller and smaller ones, sharp turns the hollows into crests. */
function hills(rand) {
  const G = Array.from({ length: 1024 }, () => rand()), q = (a, b) => G[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1, sharp = false) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { const v = one(x + i * 7.3, y - i * 3.1); h += k * (sharp ? 1 - Math.abs(2 * v - 1) : v); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}

/**
 * Land cut out as a block of w × d: a skin with several grounds over cut faces that show the layers below.
 * grounds: up to four [scan, size of a tile, relief, colour]; layers: [[lower edge below the skin, colour], …] from the top down.
 * .set((x, z) => height, (x, z, height, level) => [weight of each ground])
 */
function land(s, { w, d, nx, nz, base = 0, grounds, layers, tex = 'rock', size = 1.6 }) {
  const { THREE } = s, g = s.group(), top = s.surface(nx, nz, w, d, 'white', { paint: true, rough: 0.96 }), { position: P, normal: N, color: C } = top.geometry.attributes, K = new THREE.BufferAttribute(new Float32Array(P.count * 4), 4), hue = grounds.map((q) => s.tone(q[3])), L = layers.length;
  top.geometry.setAttribute('kinds', K); top.material = top.material.clone(); top.material.side = THREE.FrontSide; g.add(top);
  const rock = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.96 });
  if (!s.low) { dressLand(top.material, grounds.map(([scan, tile, bump], i) => ({ tex: scan, size: tile, bump, where: (y, up, T) => T.attribute('kinds', 'vec4')['xyzw'[i]] }))); dress(rock, { tex, size, bump: 0.9, shade: 0.8 }); }
  const walls = [[nx, 0, 1], [nz, 1, 0], [nx, 0, -1], [nz, -1, 0]].map(([n, ax, az]) => {
    const m = n + 1, p = new Float32Array(m * L * 6), q = new Float32Array(m * L * 6), c = new Float32Array(m * L * 6), idx = [];
    layers.forEach(([, colour], k) => { const t = s.tone(colour); for (let i = 0; i < m; i++) for (const e of [0, 1]) { const o = ((k * m + i) * 2 + e) * 3, u = i / n - 0.5; p[o] = ax ? (ax * w) / 2 : az * u * w; p[o + 2] = az ? (az * d) / 2 : -ax * u * d; q[o] = ax; q[o + 2] = az; t.toArray(c, o); if (!e && i < n) { const a = (k * m + i) * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.setIndex(idx);
    const o = new THREE.Mesh(b, rock); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return { m, p, b };
  });
  g.set = (height, kinds) => {
    top.set(height);
    for (let i = 0; i < P.count; i++) { const k = kinds(P.getX(i), P.getZ(i), P.getY(i), N.getY(i)); let r = 0, a = 0, b = 0, all = 1e-4; for (let j = 0; j < hue.length; j++) { const v = Math.max(0, k[j] || 0); K.array[i * 4 + j] = v; r += v * hue[j].r; a += v * hue[j].g; b += v * hue[j].b; all += v; } C.setXYZ(i, r / all, a / all, b / all); }
    K.needsUpdate = C.needsUpdate = true;
    for (const { m, p, b } of walls) { for (let i = 0; i < m; i++) { const x = p[i * 6], z = p[i * 6 + 2], h = height(x, z); let hi = h; layers.forEach(([deep], k) => { const lo = k === L - 1 ? base : Math.min(hi, Math.max(base, h - (typeof deep === 'function' ? deep(x, z) : deep))), o = (k * m + i) * 6; p[o + 1] = lo; p[o + 4] = hi; hi = lo; }); } b.attributes.position.needsUpdate = true; }
    return g;
  };
  return g;
}

let heads = null;
/** Picture of four puffs of cloud, each a heap of small balls: red = light that falls on it, alpha = how thick it is. */
function puffPicture(THREE) {
  if (heads) return heads;
  const S = 128, W = S * 2, data = new Uint8Array(W * W * 4); let n = 3; const dice = () => { n += 1; const q = Math.sin(n * 78.233) * 43758.5453; return q - Math.floor(q); };
  for (let v = 0; v < 4; v++) {
    const balls = [[0, 0, 0.44]]; for (let i = 0; i < 46; i++) { const a = dice() * 6.283, r = 0.6 * Math.sqrt(dice()), k = 0.12 + 0.17 * dice() * (1.1 - r); balls.push([Math.cos(a) * r, Math.sin(a) * r * 0.9, k]); }
    const H = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x / S) * 2 - 1, Y = (y / S) * 2 - 1; let h = 0; for (const [a, b, r] of balls) { const q = r * r - (X - a) ** 2 - (Y - b) ** 2; if (q > 0) h = Math.max(h, Math.sqrt(q) + 0.55 * Math.sqrt(Math.max(0, 0.75 - a * a - b * b)) - 0.2); } H[y * S + x] = h; }
    const at = (x, y) => H[clamp(y, 0, S - 1) * S + clamp(x, 0, S - 1)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const gx = (at(x - 3, y) - at(x + 3, y)) * 4.2, gy = (at(x, y - 3) - at(x, y + 3)) * 4.2, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), light = clamp(0.3 + 0.62 * (-0.42 * gx + 0.72 * gy + 0.55) * l, 0, 1);
      let a = 0; for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) a += at(x + i, y + j); a = clamp((a / 25) * 2.1, 0, 1); const r = Math.hypot((x / S) * 2 - 1, (y / S) * 2 - 1), o = (((v >> 1) * S + y) * W + (v & 1) * S + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = light * 255; data[o + 3] = 255 * a * clamp((0.98 - r) * 2.4, 0, 1);
    }
  }
  heads = new THREE.DataTexture(data, W, W, THREE.RGBAFormat); heads.minFilter = heads.magFilter = THREE.LinearFilter; heads.needsUpdate = true; return heads;
}
/** Soft cloud out of n puffs that face the reader; the first is drawn first. .at(i, x, y, z, size, light 0…1, thickness), then .done(); .flash.value lights it up. */
function mist(s, n, bright = 'white', dim = '#8fa3b5') {
  const { THREE } = s, T = THREE.TSL, make = (k) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); return b; }, at = make(4), look = make(4), a = T.instancedDynamicBufferAttribute(at), c = T.instancedDynamicBufferAttribute(look).toVarying();
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false }), q = T.texture(puffPicture(THREE), T.uv().mul(0.498).add(0.001).add(c.zw)), hi = s.tone(bright), lo = s.tone(dim);
  const flash = T.uniform(0); m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = T.vec3(0.55, 0.6, 1).mul(flash.mul(q.r)).add(T.mix(T.vec3(lo.r, lo.g, lo.b), T.vec3(hi.r, hi.g, hi.b), T.clamp(q.r.mul(0.75).add(c.x).sub(0.3), 0, 1))); m.opacityNode = q.a.mul(c.y);
  const mesh = new THREE.Sprite(m), A = at.array, L = look.array; mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 2;
  for (let i = 0; i < n; i++) { L[i * 4 + 2] = (i & 1) * 0.5; L[i * 4 + 3] = ((i >> 1) & 1) * 0.5; }
  return { mesh, flash, at(i, x, y, z, k, light = 0.7, thick = 1) { const j = i * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = k; L[j] = light; L[j + 1] = thick; }, hide(i) { A[i * 4 + 3] = 0; L[i * 4 + 1] = 0; }, done() { at.needsUpdate = look.needsUpdate = true; } };
}

/** Many thin straight rods, set one by one with .line(i, from, to, thickness). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to, w = 1) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(w, l, w))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
