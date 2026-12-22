// Fire, heat and gas: flames, burner, thermometer, cup, pot, gas bottle, balloon.
import * as THREE from '../../vendor/three.js';
import { PI, TAU, bench, clamp01, pack, packed, patch, turned } from './lab-kit.js';

// ---------- fire ----------

const fires = new WeakMap(); // materials of each scene: many flames share one
let lit = 0; // no two flames move alike

/** What a flame looks like from any side: rising, swaying gas, painted on a card that always faces the reader. */
function fireMaterial(s, inner, outer, { root = '#5b86d8', wild = 1 } = {}) {
  const own = fires.get(s) || fires.set(s, new Map()).get(s), key = `${inner}|${outer}|${root}|${wild}`;
  if (own.has(key)) return own.get(key);
  const T = THREE.TSL, m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false });
  const of = (k, d) => T.uniform(d).onObjectUpdate(({ object }) => object.userData[k] ?? d), t = of('t', 0), seed = of('seed', 0), strength = of('strength', 1);
  const uv = T.uv(), x = uv.x.sub(0.5).mul(2), y = uv.y;
  const slow = T.mx_noise_float(T.vec3(x.mul(0.7).add(seed), y.mul(1.6).sub(t.mul(1.5)), seed)), quick = T.mx_noise_float(T.vec3(x.mul(2.2).add(seed), y.mul(3.4).sub(t.mul(2.9)), seed.add(7)));
  const free = T.smoothstep(0.08, 0.95, y).mul(wild), px = x.add(slow.mul(0.62).add(quick.mul(0.2)).mul(free)).toVar();
  // Half the width of a drop of fire at this height; the tip licks up and down.
  const h = T.clamp(y.div(T.float(0.9).add(quick.mul(0.12 * wild)).add(slow.mul(0.1 * wild))), 0, 1).toVar();
  const wide = T.pow(h.add(0.008), 0.56).mul(T.pow(T.float(1).sub(h), 0.9)).mul(1.5), d = T.abs(px).div(wide.add(0.001)).toVar();
  const skin = T.smoothstep(1, 0.5, d).toVar(), body = T.smoothstep(0.95, 0.35, d.add(h.mul(0.42))).toVar(), core = T.smoothstep(0.8, 0.12, d.add(T.abs(h.sub(0.24)).mul(1.9))).toVar();
  const cIn = T.color(s.tone(inner)), cOut = T.color(s.tone(outer)), hot = T.mix(cIn, T.vec3(1, 0.98, 0.9), 0.72), blue = T.smoothstep(0.17, 0, h).mul(0.75);
  m.colorNode = T.mix(T.mix(T.mix(cOut, cIn, body), hot, core), T.color(s.tone(root)), blue);
  m.opacityNode = skin.mul(T.mix(0.62, 0.98, body)).mul(T.smoothstep(0, 0.03, y)).mul(T.smoothstep(1, 0.96, h)).mul(T.mix(1, 0.72, blue)).mul(strength);
  own.set(key, m);
  return m;
}

/** One tongue of fire, `h` high, foot at its origin. */
function tongue(s, h, w, inner, outer, opts) {
  const f = new THREE.Sprite(fireMaterial(s, inner, outer, opts));
  f.center.set(0.5, 0); f.scale.set(w, h, 1); f.renderOrder = 3;
  return f;
}

/** Flame at the origin: call .flicker(t, size) in update(). */
export function flame(s, { size = 1, inner = 'yellow', outer = 'orange' } = {}) {
  const g = new THREE.Group(), seed = (lit = (lit + 1) % 40) * 1.37;
  const back = tongue(s, 0.96, 0.54, outer, outer, { wild: 1.2 }), front = tongue(s, 0.88, 0.46, inner, outer);
  back.userData.strength = 0.42; back.userData.seed = seed + 20; front.userData.seed = seed;
  const halo = s.glow(outer, 1.7, { opacity: s.c.dark ? 0.26 : 0.2 }); halo.position.y = 0.36;
  g.add(halo, back, front);
  g.flicker = (t, k = 1) => {
    front.userData.t = t; back.userData.t = t * 0.8 + 3;
    halo.material.opacity = (s.c.dark ? 0.26 : 0.2) + Math.sin(t * 9 + seed) * 0.02 + Math.sin(t * 5.3) * 0.02;
    g.scale.setScalar(Math.max(0.0001, size * k)); g.visible = k > 0.01;
    return g;
  };
  g.flicker(0);
  return g;
}

/**
 * Bunsen burner, foot at the origin, gas comes in on the left. .light(0–1) sets the size of the flame, .air(0–1) opens
 * the collar: 0 a lazy yellow flame, 1 a hot blue one. Call .flicker(t) in update(). .top is the height of the mouth.
 */
export function burner(s, { h = 1.5, name = 'steel', foot = 'deep', light = 0, air = 1 } = {}) {
  const { n, turn, knob } = bench(s), g = new THREE.Group(), r = h * 0.062, y0 = h * 0.2;
  const hole = [0, 1, 2, 3].map((i) => s.mesh(patch(r * 1.385, r * 0.5, i * PI / 2 + 0.5, h * 0.335), 'black', { rough: 0.95, cast: false }));
  g.add(...pack(
    turn([[0, 0], [h * 0.25, 0, h * 0.012], [h * 0.25, h * 0.03, h * 0.02], [h * 0.12, h * 0.075, h * 0.06], [r * 1.7, y0 * 0.72, h * 0.02], [r * 1.5, y0, h * 0.01], [0, y0]], foot, { rough: 0.32, seg: 64 }),
    turn([[0, y0], [r * 1.25, y0], [r * 1.25, y0 + h * 0.05, r * 0.15], [r * 0.95, y0 + h * 0.06], [r * 0.95, h * 0.95], [r * 1.12, h * 0.955, r * 0.1], [r * 1.12, h, r * 0.12], [r * 0.82, h, r * 0.1], [r * 0.82, h * 0.9], [0, h * 0.9]], name, { rough: 0.24, seg: 40 }),
    s.cyl(r * 0.8, 0.002, 'black', { seg: n(24), r: 0, at: [0, h * 0.94, 0], cast: false }),
    // Gas pipe with a ribbed nozzle for the hose, and its tap.
    s.cyl(r * 0.42, h * 0.16, 'gold', { seg: n(24), at: [-r * 1.4 - h * 0.05, y0 * 0.8, 0], rot: [0, 0, PI / 2] }),
    ...[0, 1, 2].map((i) => turn([[r * 0.3, 0], [r * 0.56, 0], [r * 0.4, h * 0.022], [r * 0.3, h * 0.022]], 'gold', { seg: 24, at: [-r * 1.4 - h * 0.1 - i * h * 0.024, y0 * 0.8, 0], rot: [0, 0, PI / 2] })),
    knob(r * 0.55, r * 0.5, 'black', { teeth: 14, at: [-r * 1.4 - h * 0.03, y0 * 0.8, r * 0.75], rot: [PI / 2, 0, 0] }), s.cyl(r * 0.2, r * 0.8, 'gold', { seg: 12, at: [-r * 1.4 - h * 0.03, y0 * 0.8, r * 0.45], rot: [PI / 2, 0, 0] })));
  const collar = packed(knob(r * 1.34, h * 0.11, name, { teeth: 30, at: [0, h * 0.28, 0] }), hole);
  const hot = tongue(s, h * 0.95, h * 0.27, '#a9d8f7', 'blue', { wild: 0.45 }), cone = tongue(s, h * 0.42, h * 0.15, '#c9f1ff', '#5fb6ee', { wild: 0.2, root: '#8fd0f5' }), lazy = tongue(s, h * 1.05, h * 0.42, 'yellow', 'orange'), fire = new THREE.Group();
  for (const f of [hot, cone, lazy]) { f.position.y = h * 0.985; fire.add(f); } cone.renderOrder = 4;
  g.add(collar, fire); g.top = h; g.fire = fire;
  let gas = light, open = air;
  const show = () => {
    fire.visible = gas > 0.01; const k = 0.35 + 0.65 * gas;
    hot.scale.set(h * 0.27, h * 0.95 * k, 1); cone.scale.set(h * 0.15, h * 0.42 * k, 1); lazy.scale.set(h * 0.4, h * 1.05 * k, 1);
    hot.userData.strength = 0.8 * open; cone.userData.strength = open; lazy.userData.strength = 1 - open; lazy.visible = open < 0.99; hot.visible = cone.visible = open > 0.01;
    collar.rotation.y = (1 - open) * 0.8; return g;
  };
  g.light = (v) => { gas = clamp01(v); return show(); };
  g.air = (v) => { open = clamp01(v); return show(); };
  g.flicker = (t) => { hot.userData.t = t * 1.5; cone.userData.t = t * 1.5 + 4; lazy.userData.t = t; return g; };
  g.flicker(0); return show();
}

// ---------- warm and cold ----------

/** Thermometer standing at the origin; .set(0–1). */
export function thermometer(s, { h = 1.6, name = 'hot' } = {}) {
  const { n, turn, clear } = bench(s), g = new THREE.Group(), r = h * 0.045, y0 = r * 1.7, line = s.c.dark ? '#c5d6da' : '#4c5a60';
  const wall = [[0, r * 0.05], [r * 1.5, r * 0.05, r * 1.45], [r * 1.5, r * 3.1, r * 1.4], [r, r * 4, r * 1.5], [r, h * 0.975, r * 0.9], [0, h * 0.975]];
  // The coloured line stands in front of a strip of white enamel, with the marks on the glass.
  const marks = []; for (let i = 0; i <= 40; i += s.low ? 5 : 1) { const long = i % 10 === 0, half = i % 5 === 0, y = h * (0.16 + i * 0.019); marks.push(s.mesh(turned([[r * 1.015, y - h * 0.0016], [r * 1.015, y + h * 0.0016]], { seg: 6, arc: long ? 1 : half ? 0.7 : 0.42, from: 0.32, caps: false }), line, { rough: 0.8, cast: false })); }
  g.add(...pack(marks, turn([[r * 0.8, h * 0.1], [r * 0.8, h * 0.93]], 'white', { seg: 16, arc: 2.2, from: PI - 1.1, caps: false, cast: false, side: 'double', rough: 0.5 }), s.ring(r * 0.55, r * 0.16, 'steel', { seg: n(28), at: [0, h * 0.975 + r * 0.5, 0] })));
  const drop = turn([[0, r * 0.35], [r * 1.24, r * 0.35, r * 1.2], [r * 1.24, r * 2.95, r * 1.2], [0, r * 3.1]], name, { seg: 32, steps: 5, rough: 0.28 }), col = turn([[r * 0.46, -0.5], [r * 0.46, 0.5], [0, 0.5]], name, { seg: 20, rough: 0.28, cast: false });
  const glass = clear(turned(wall, { seg: n(36), steps: s.low ? 3 : 6 }), 'front'); glass.castShadow = !s.low;
  g.add(drop, col, glass);
  g.set = (v) => { const L = h * 0.08 + clamp01(v) * h * 0.78; col.scale.y = L; col.position.y = y0 + L / 2; return g; };
  g.set(0.4);
  return g;
}

/** Steel bottle for gas under pressure, with a valve. name: its colour, band: the colour of the shoulder. gauge: with a pressure reducer. */
export function gasBottle(s, { h = 2.6, r = 0.36, name = 'grey', band = 'white', gauge = false } = {}) {
  const { n, turn, puck, knob, pipe } = bench(s), y = h * 0.74, parts = [
    turn([[0, r * 0.1], [r * 0.8, r * 0.1], [r * 0.9, 0, r * 0.06], [r, 0, r * 0.1], [r, y - r * 0.12]], name, { rough: 0.42 }),
    turn([[r, y - r * 0.12], [r, y, r * 0.3], [r * 0.8, y + r * 0.55, r * 0.6], [r * 0.3, y + r * 0.86, r * 0.2], [r * 0.3, y + r * 0.95]], band, { rough: 0.42 }),
    turn([[r * 0.34, y + r * 0.88], [r * 0.34, y + r * 1.06, r * 0.04], [0, y + r * 1.06]], 'steel', { seg: 32 }),
    turn([[r * 0.13, y + r], [r * 0.2, y + r * 1.1, r * 0.04], [r * 0.2, y + r * 1.42, r * 0.05], [r * 0.09, y + r * 1.5], [r * 0.09, y + r * 1.72], [0, y + r * 1.72]], 'gold', { seg: 28, rough: 0.35 }),
    s.cyl(r * 0.1, r * 0.42, 'gold', { seg: n(20), at: [r * 0.26, y + r * 1.26, 0], rot: [0, 0, PI / 2] }), s.cyl(r * 0.15, r * 0.12, 'gold', { seg: 6, r: 0, at: [r * 0.42, y + r * 1.26, 0], rot: [0, 0, PI / 2] }),
    s.ring(r * 0.3, r * 0.055, 'black', { seg: n(36), at: [0, y + r * 1.72, 0], rot: [PI / 2, 0, 0] }), ...[0, 1, 2].map((i) => s.box(r * 0.56, r * 0.05, r * 0.07, 'black', { r: 0, at: [0, y + r * 1.72, 0], rot: [0, i * PI / 3, 0] })),
  ];
  if (gauge) {
    const yy = y + r * 1.26;
    parts.push(puck(r * 0.2, r * 0.42, 'gold', { at: [r * 0.52, yy, 0], rot: [0, 0, -PI / 2] }), s.cyl(r * 0.05, r * 0.5, 'gold', { seg: 14, at: [r * 0.72, yy, 0] }), knob(r * 0.13, r * 0.26, 'black', { teeth: 16, at: [r * 0.94, yy, 0], rot: [0, 0, -PI / 2] }));
    for (const [x, dy] of [[0.6, 0.38], [0.98, 0.3]]) parts.push(s.cyl(r * 0.045, r * 0.3, 'gold', { seg: 12, at: [r * x, yy + r * dy * 0.5, 0] }), puck(r * 0.19, r * 0.11, 'steel', { at: [r * x, yy + r * dy + r * 0.1, -r * 0.05], rot: [PI / 2, 0, 0] }), s.disc(r * 0.16, 'white', { seg: 28, at: [r * x, yy + r * dy + r * 0.1, r * 0.066], rot: [0, 0, 0] }), s.box(r * 0.015, r * 0.13, r * 0.01, 'red', { r: 0, at: [r * x - r * 0.03, yy + r * dy + r * 0.14, r * 0.075], rot: [0, 0, 0.5], cast: false }));
    parts.push(pipe([[r * 0.72, yy - r * 0.2, 0], [r * 0.74, yy - r * 0.5, 0.0], [r * 0.95, yy - r * 0.75, 0]], r * 0.045, 'gold', { seg: 14 }));
  }
  const g = packed(parts); g.r = r; g.h = h; g.outlet = [r * (gauge ? 0.95 : 0.5), y + r * (gauge ? 0.5 : 1.26), 0];
  return g;
}

/** Rubber balloon above its mouth at the origin; .size(v): 1 = as wide as 2 r, 0.2 limp. line: length of a string below. */
export function balloon(s, { r = 0.6, name = 'red', line = 0, size = 1, opacity = 0.92 } = {}) {
  const { turn, pipe } = bench(s), g = new THREE.Group(), q = r * 0.09;
  const P = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * PI, low = (1 + Math.cos(a)) / 2; P.push([Math.sin(a) * r * 1.03 * (1 - 0.34 * low * low), r * 1.18 * (1 - Math.cos(a))]); }
  P[0] = [q * 0.5, 0]; P[1][0] = Math.max(P[1][0] * 0.8, q * 0.7); P[28][0] = 0;
  const skin = turn(P, name, { opacity, rough: 0.16, seg: 56 }); skin.castShadow = true;
  const knot = packed(turn([[q * 0.9, -q * 1.5], [q * 1.15, -q * 1.35, q * 0.1], [q * 0.45, -q * 0.6, q * 0.3], [q * 0.8, -q * 0.05, q * 0.3], [q * 0.4, q * 0.5]], name, { seg: 24, rough: 0.35, side: 'double' }), line ? pipe([[0, -q, 0], [r * 0.03, -line * 0.35, 0], [-r * 0.03, -line * 0.7, 0], [0, -line, 0]], r * 0.012, 'muted', { seg: 24, cast: false }) : []);
  g.skin = skin; g.add(skin, knot); g.r = r;
  // Little air: a slack, longish bag. Much air: tight, round and thinner.
  g.size = (v) => { const k = Math.max(0.05, v), slack = clamp01((0.45 - k) / 0.4); skin.scale.set(k * (1 - 0.35 * slack), k * (1 + 0.25 * slack), k * (1 - 0.35 * slack)); knot.scale.setScalar(0.4 + 0.6 * Math.min(1, k)); g.radius = r * k; return g; };
  return g.size(size);
}

// ---------- in the kitchen ----------

export function cup(s, { r = 0.45, h = 0.7, name = 'white', drink = 'brown', level = 0.82 } = {}) {
  const { n, turn } = bench(s), g = new THREE.Group(), t = r * 0.075, y = h * level, side = (v) => r * (0.74 + 0.26 * Math.min(1, v * 1.02) ** 0.62);
  const out = [], inn = []; for (let i = 0; i <= 12; i++) { const v = i / 12; out.push([side(v), h * (0.06 + 0.94 * v)]); if (v > 0.03) inn.unshift([side(v) - t * (1.15 - 0.3 * v), h * (0.06 + 0.94 * v)]); }
  const mug = { rough: name === 'white' ? 0.22 : undefined }, grip = (a) => [side(a) - t * 0.6, h * (0.06 + 0.94 * a), 0], bar = [r * 0.06, r * 0.1];
  const wall = turn([[0, h * 0.045], [r * 0.52, h * 0.045, t * 0.4], [r * 0.56, 0, t * 0.3], [r * 0.66, 0, t * 0.6], ...out.slice(0, -1), [r, h, t * 0.45], [r - t * 0.9, h, t * 0.45], ...inn.slice(1), [r * 0.7 - t, h * 0.08, t], [0, h * 0.08]], name, { ...mug, seg: 64 });
  const ear = s.loft([{ at: grip(0.86), r: [r * 0.07, r * 0.13] }, { at: [r * 1.2, h * 0.86, 0], r: bar }, { at: [r * 1.45, h * 0.7, 0], r: bar }, { at: [r * 1.44, h * 0.42, 0], r: bar }, { at: [r * 1.2, h * 0.25, 0], r: bar }, { at: grip(0.14), r: [r * 0.07, r * 0.12] }], name, { ...mug, seg: n(20), steps: s.low ? 3 : 7 });
  g.add(...pack(wall, ear));
  const R = side(Math.max(0, (y / h - 0.06) / 0.94)) - t;
  g.drink = turn([[R, y + r * 0.03], [R - r * 0.03, y + r * 0.006], [R - r * 0.09, y], [0, y]], drink, { rough: 0.12, cast: false, seg: 48 });
  g.add(g.drink);
  return g;
}

/** Cooking pot (cutaway: true shows the inside, lid: true or 'glass' adds a lid, .lid). .fill is the water. */
export function pot(s, { r = 0.8, h = 0.8, name = 'steel', level = 0.7, cutaway = false, liquid = 'water', lid = false } = {}) {
  const { n, turn, puck, pipe, clear, juice } = bench(s), g = new THREE.Group(), arc = cutaway ? PI * 1.5 : TAU, from = cutaway ? PI * 0.5 : 0, t = r * 0.045, metal = { rough: name === 'steel' ? 0.26 : undefined, seg: 72 };
  const parts = [turn([[0, 0], [r * 0.96, 0, r * 0.03], [r * 0.96, r * 0.07, r * 0.02], [r * 0.985, r * 0.085, r * 0.03], [r * 0.985, h - r * 0.05, r * 0.05], [r * 1.03, h - r * 0.01, r * 0.02], [r * 1.03, h + r * 0.015, r * 0.015], [r * 0.985 - t, h, r * 0.03], [r * 0.985 - t, 0.07, r * 0.09], [0, 0.07]], name, { ...metal, arc, from })];
  for (const x of [-1, 1]) if (!cutaway || x < 0) {
    parts.push(pipe([[x * r * 0.97, h * 0.8, -r * 0.2], [x * r * 1.1, h * 0.815, -r * 0.2], [x * r * 1.2, h * 0.825, -r * 0.13], [x * r * 1.2, h * 0.825, r * 0.13], [x * r * 1.1, h * 0.815, r * 0.2], [x * r * 0.97, h * 0.8, r * 0.2]], r * 0.036, name === 'steel' ? 'black' : 'steel', { seg: 48, rough: 0.45 }));
    for (const z of [-1, 1]) parts.push(puck(r * 0.055, r * 0.03, 'steel', { seg: 16, at: [x * r * 0.965, h * 0.8, z * r * 0.2], rot: [0, 0, -x * PI / 2] }));
  }
  g.add(...pack(parts));
  const R = r * 0.985 - t * 1.05, H = Math.max(0.01, h * level);
  g.fill = new THREE.Mesh(turned([[0, 0], [R, 0, r * 0.08], [R, H + r * 0.012], [R - r * 0.05, H], [0, H]], { seg: n(56), arc, from }), juice(liquid, 0.6));
  g.fill.position.y = 0.072; g.fill.renderOrder = 1; g.add(g.fill);
  if (lid) {
    const L = (g.lid = new THREE.Group()), dome = [[r * 0.98, h * 0.0 + r * 0.02], [r * 0.9, r * 0.1, r * 0.1], [r * 0.5, r * 0.2, r * 0.6], [0, r * 0.23]], knobs = [turn([[r * 0.05, r * 0.2], [r * 0.05, r * 0.28, r * 0.02], [r * 0.13, r * 0.31, r * 0.02], [r * 0.14, r * 0.37, r * 0.04], [0, r * 0.38]], 'black', { seg: 28, rough: 0.4 }), s.ring(r * 0.985, r * 0.022, 'steel', { seg: n(72), at: [0, r * 0.02, 0], rot: [PI / 2, 0, 0], rough: 0.26 })];
    if (lid === 'glass') L.add(clear(turned(dome, { seg: n(64) }), 'front')); else knobs.push(turn([...dome, [0, r * 0.2], [r * 0.5, r * 0.17, r * 0.6], [r * 0.9, r * 0.07, r * 0.1], [r * 0.95, r * 0.02]], name, metal));
    L.add(...pack(knobs)); L.position.y = h + r * 0.01; g.add(L);
  }
  return g;
}
