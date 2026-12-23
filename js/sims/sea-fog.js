// Fog, horizon and mirages at sea. Warm, damp air drifts over cold water and cools below its dew point. Then the view over
// the sea: rays from the eye are traced through the air above the round Earth, and the picture shows what each of them hits.
import { fmt, clamp, plot, label } from '../kit.js';
import { ship, person, tree, house, bird } from '../sim/props.js';

const R = 6371000, NM = 1852, TAU = Math.PI * 2, OPT = 79e-6; // refraction of light in air: n − 1 = 79·10⁻⁶ P/T (hPa, K)
/** Vapour pressure at which air is full (hPa), temperature in °C: Magnus formula with the numbers of Alduchov and Eskridge 1996. */
export const full = (T) => 6.1094 * Math.exp((17.625 * T) / (T + 243.04));
export const dewPoint = (T, rh) => { const g = Math.log((full(T) * rh) / 100 / 6.1094); return (243.04 * g) / (17.625 - g); };
const grams = (e, T) => (216.7 * e) / (T + 273.15); // hPa → grams of vapour in a cubic metre
const HANG = 0.01, LAPSE = -0.0098; // share of the surplus that stays in the air as droplets (chosen: gives the 0.01 to 0.05 g measured by Wang et al. 2021); well mixed air gets 0.98 °C colder per 100 m
/** Warm layer: temperature against the height z in metres, and how it bends light. */
const airT = (q, z) => 10 + LAPSE * z + q.warm / (1 + Math.exp(-(z - q.layer) / 2.6));
const bend = (q, z) => { const f = 1 / (1 + Math.exp(-(z - q.layer) / 2.6)), T = 283.15 + LAPSE * z + q.warm * f, dT = LAPSE + (q.warm * f * (1 - f)) / 2.6; return OPT * (-0.12 / T - ((1013 - 0.12 * z) / (T * T)) * dT); }; // dn/dz

export default {
  id: 'sea-fog',
  label: 'Warm air from the coast drifts over cold sea water and turns to fog around a ship and a lighthouse',
  mood: 'sky',
  shadow: 8,
  camera: { under: true },
  views: {
    home: { from: [1.0, 2.9, 12.4], at: [0.05, 0.6, 0] },
    edge: { from: [-1.0, 1.5, 8.2], at: [-0.6, 0.55, 0] },
    light: { from: [0.2, 1.5, 7.4], at: [2.9, 0.95, -0.2] },
    look: { from: [0.35, 1.3, 14.6], at: [0.15, 1.05, 0] },
    picture: { from: [0.75, 2.9, 9.4], at: [0.55, 2.6, 0] },
    rays: { from: [0.3, 0.5, 11.6], at: [0.1, 0.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'fog', options: [{ value: 'fog', label: 'Sea fog', view: 'home' }, { value: 'horizon', label: 'Horizon', view: 'look' }, { value: 'mirage', label: 'Mirage', view: 'look' }] },
    air: { label: 'Warm air', min: 5, max: 30, step: 1, value: 20, unit: '°C', digits: 0, when: (p) => p.mode === 'fog' },
    damp: { label: 'Humidity of the air', min: 40, max: 100, step: 1, value: 88, unit: '%', digits: 0, when: (p) => p.mode === 'fog' },
    sea: { label: 'Cold sea', min: 0, max: 28, step: 1, value: 10, unit: '°C', digits: 0, when: (p) => p.mode === 'fog' },
    drop: { label: 'Width of the droplets', min: 6, max: 40, step: 1, value: 18, unit: 'µm', digits: 0, when: (p) => p.mode === 'fog' },
    eye: { label: 'Height of your eyes', min: 1.7, max: 40, step: 0.1, value: 9, unit: 'm', digits: 1, when: (p) => p.mode !== 'fog' },
    dist: { label: 'Distance', min: 2, max: 30, step: 0.5, value: 20, unit: 'km', digits: 1, when: (p) => p.mode !== 'fog' },
    thing: { label: 'Look at', value: 'ship', options: [{ value: 'ship', label: 'Ship' }, { value: 'tower', label: 'Lighthouse' }], when: (p) => p.mode === 'horizon' },
    bent: { label: 'Air bends the light', value: true, when: (p) => p.mode === 'horizon' },
    warm: { label: 'How much warmer the air above is', min: 0, max: 14, step: 0.5, value: 9, unit: '°C', digits: 1, when: (p) => p.mode === 'mirage' },
    layer: { label: 'Height of the warm layer', min: 4, max: 50, step: 1, value: 20, unit: 'm', digits: 0, when: (p) => p.mode === 'mirage' },
  },
  actions: { away: { label: 'Let the ship sail away', primary: true }, again: 'Start again' },
  readouts: { a: 'The air', b: 'The sea', c: { fog: 'Droplets', horizon: 'Hidden', mirage: 'The light' }, d: { fog: 'How far you see', horizon: 'Horizon', mirage: 'Horizon' }, e: 'What happens' },
  notes: {
    warmair: { title: 'Warm, damp air', text: 'It carries a lot of water as a gas. You cannot see it: the air is clear.' },
    fogbank: { title: 'Fog', text: 'Here the air has cooled below its dew point. The surplus water hangs in it as tiny droplets.' },
    cold: { title: 'Cold water', text: 'It cools the lowest air first. So the fog begins at the surface and grows upwards.' },
    picture: { title: 'Through binoculars', text: 'For every line of this picture a ray is traced from the eye until it hits ship, sea or sky.' },
    line: { title: 'Horizon', text: 'Here the line of sight just touches the sea. What lies lower behind it is hidden.' },
    eyes: { title: 'The eye', text: 'It takes light for straight, and sees things in the direction from which the light arrives.' },
  },
  anchors: ['ship', 'tower', 'hidden', 'target', 'layer', 'upper', 'lower', 'front', 'floating'],
  chart: { height: 145, label: 'How much vapour air can hold against temperature, distance of the horizon, or temperature of the air against height' },

  build(s) {
    const { p } = s, scenes = { fog: fog(s), look: look(s) }, of = (m) => (m === 'fog' ? 'fog' : 'look');
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === of(v); } },
      act: { away() { if (p.mode === 'fog') s.set('mode', 'horizon'); scenes.look.away(); }, again() { scenes.look.stop(); } },
      update(dt, t) { scenes[of(p.mode)].update(dt, t); }, chart: (ctx, w, h, c) => scenes[of(p.mode)].chart(ctx, w, h, c),
    };
  },
};

const ease = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
function noise(rand) {
  const T = Array.from({ length: 1024 }, () => rand()), g = (a, b) => T[((a & 31) << 5) + (b & 31)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  return (x, y, rough = 1) => { let h = 0, k = 0.5, all = 0; for (let i = 0; i < rough; i++) { h += k * one(x + i * 7.3, y - i * 3.1); all += k; k *= 0.5; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; } return h / all; };
}
function ripple(s, mesh, k = 1, bright = 0.1) {
  if (s.low) return mesh; const T = s.TSL, m = mesh.material = mesh.material.clone(), at = T.positionWorld, t = s.calm ? T.float(0) : T.time; let lean = T.vec2(0, 0);
  for (const [dx, dz, f, v, a] of [[0.9, 0.42, 3, 0.9, 0.5], [-0.5, 0.86, 5.4, 1.3, 0.35], [0.3, -0.95, 9.7, 1.8, 0.24], [-0.97, -0.22, 17, 2.4, 0.15]]) lean = lean.add(T.vec2(dx, dz).mul(T.cos(at.x.mul(dx).add(at.z.mul(dz)).mul(f * k).add(t.mul(v)).add(at.x.mul(0.8).add(at.z).sin())).mul(a)));
  const n = T.normalize(T.normalGeometry.add(T.vec3(lean.x, 0, lean.y).mul(bright))); m.normalNode = T.transformNormalToView(n).mul(T.faceDirection); m.colorNode = T.materialColor.mul(T.float(1).add(lean.x.add(lean.y).mul(bright))); return mesh;
}
/** Soft puffs of fog that face the reader. .at(i, x, y, z, size, thickness), then .done(). */
function mist(s, n) {
  const { THREE } = s, T = THREE.TSL, b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), k = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); b.setUsage(THREE.DynamicDrawUsage); k.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false }), a = T.instancedDynamicBufferAttribute(b), th = T.instancedDynamicBufferAttribute(k).toVarying(), d = T.length(T.uv().sub(0.5)), tone = s.tone(s.c.dark ? '#b9c4ca' : '#f4f6f5'); m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = T.vec3(tone.r, tone.g, tone.b); m.opacityNode = T.smoothstep(0.5, 0.05, d).mul(th);
  const mesh = new THREE.Sprite(m); mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, at(i, x, y, z, w, o) { b.array.set([x, y, z, w], i * 4); k.array[i] = o; }, done() { b.needsUpdate = k.needsUpdate = true; } };
}
/** Lighthouse on its rock, h high from the water to the lamp. .turn(angle) moves the beams. */
function lighthouse(s, h) {
  const g = s.group(), r = h * 0.1; g.add(s.blob(h * 0.33, 'rock', { bump: 0.32, seed: 5, seg: 5, squash: [1.25, 0.42, 1], at: [0, 0, 0] })); const y0 = h * 0.1;
  const wall = (a, b, name) => { const f = (y) => r * (1 - 0.42 * ((y - y0) / (h * 0.78))); g.add(s.cyl(f(a), b - a, name, { top: f(b), at: [0, (a + b) / 2, 0], r: 0, rough: 0.6 })); }; for (let i = 0; i < 5; i++) wall(y0 + (i * h * 0.78) / 5, y0 + ((i + 1) * h * 0.78) / 5, i % 2 ? 'red' : 'white');
  const top = y0 + h * 0.78; g.add(s.cyl(r * 0.95, h * 0.02, '#3c4247', { at: [0, top, 0] }), s.cyl(r * 0.5, h * 0.085, 'glass', { at: [0, top + h * 0.052, 0], opacity: 0.45 }), s.cone(r * 0.68, h * 0.06, 'red', { at: [0, top + h * 0.125, 0] }), s.ball(r * 0.13, 'red', { at: [0, top + h * 0.158, 0], seg: 12 }), s.ball(r * 0.22, 'sun', { at: [0, top + h * 0.05, 0], glow: 1 })); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.add(s.cyl(0.004 * h, h * 0.035, 'white', { at: [Math.cos(a) * r * 0.88, top + h * 0.025, Math.sin(a) * r * 0.88], seg: 6 })); } g.add(s.ring(r * 0.88, 0.0035 * h, 'white', { at: [0, top + h * 0.042, 0], rot: [Math.PI / 2, 0, 0] })); for (const [y, a] of [[0.2, 0.3], [0.42, 0.1], [0.62, 0.35]]) g.add(s.box(r * 0.22, h * 0.035, 0.02, '#26323c', { at: [Math.sin(a) * r * (1.0 - y * 0.5), h * y, Math.cos(a) * r * (1.0 - y * 0.5)], rot: [0, a, 0], r: 0 })); g.add(s.box(r * 0.5, h * 0.07, r * 0.3, 'darkwood', { at: [0, y0 + h * 0.035, r * 0.9], r: 0.004 }));
  const T = s.THREE, beams = s.group(); for (const k of [0, Math.PI]) { const m = s.mesh(new T.ConeGeometry(h * 0.16, h * 1.5, 24, 1, true).rotateZ(Math.PI / 2).translate(h * 0.75, 0, 0), 'sun', { opacity: 0.2, plain: true, side: 'double', cast: false }); m.rotation.y = k; beams.add(m); } beams.position.y = top + h * 0.05; beams.renderOrder = 7; g.add(beams); g.beams = beams; g.lampAt = top + h * 0.05; g.turn = (a) => { beams.rotation.y = a; return g; }; return g;
}

// ---------- fog over cold water ----------

function fog(s) {
  const { p, THREE } = s, root = s.add(s.group()), wild = noise(s.rng(4)), rand = s.rng(8), W = 11.4, D = 5, SHORE = -3.7, mix = new THREE.Color();
  const LW = 4.4, land = s.surface(s.low ? 40 : 90, s.low ? 24 : 44, LW, D, 'sand', { paint: true, rough: 0.95 }); land.position.x = -W / 2 + LW / 2; const hill = (x, z) => { const d = SHORE + 0.18 * Math.sin(z * 1.4) - x; return d < 0 ? Math.max(-3.2, d * 0.55 - Math.max(0, -d - 1.2) * 1.6) : Math.min(0.12, d * 0.4) + ease((d - 0.4) / 1.2) * (0.24 + 0.5 * wild(x * 0.9, z * 0.7, 3)); }, sand = s.tone('#e3cd9a'), green = s.tone('#86a35c'); land.set((x, z) => hill(x - W / 2 + LW / 2, z), (x, z, y) => mix.copy(sand).lerp(green, clamp((y - 0.13) * 8, 0, 1))); root.add(land);
  const skirt = (pts, name) => { const g = new THREE.BufferGeometry(), P = [], I = []; pts.forEach(([x, y, z], i) => { P.push(x, y, z, x, -6, z); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); root.add(s.mesh(g, name, { side: 'double', tex: 'soil', texSize: 1.3, rough: 0.95 })); }; skirt(Array.from({ length: 41 }, (_, i) => { const x = -W / 2 + (i / 40) * LW; return [x, hill(x, D / 2), D / 2 + 0.012]; }), '#a98c62'); skirt(Array.from({ length: 21 }, (_, i) => [-W / 2, hill(-W / 2, -D / 2 + (i / 20) * D), -D / 2 + (i / 20) * D]), '#a98c62');
  const home = house(s, { w: 0.5, h: 0.32, d: 0.36, wall: 'white' }); home.position.set(-4.9, hill(-4.9, -0.6) - 0.02, -0.6); home.rotation.y = 0.5; root.add(home); for (const [x, z, h] of [[-5.35, 0.7, 0.62], [-4.75, 1.45, 0.5], [-5.2, -1.6, 0.7], [-4.45, -1.7, 0.48]]) { const t = tree(s, { h, seed: Math.round(z * 3 + 9) }); t.position.set(x, hill(x, z) - 0.03, z); root.add(t); } const man = person(s, { h: 0.2, shirt: 'yellow', child: false }); man.position.set(-4.1, hill(-4.1, 0.9), 0.9); man.rotation.y = 1.4; root.add(man);
  // The sea: warm and green near the coast, cold and dark outside. Its cut front shows the same.
  const top = s.surface(60, 12, W - 1.2, D, 'white', { paint: true, rough: 0.14, cast: false }), coldC = s.tone('#1f5f8f'), warmC = s.tone('#3fa7a3'); top.position.set(0.6, 0, 0); ripple(s, top, 1.8, 0.12); root.add(top); const front = s.surface(60, 4, W - 1.2, 6, 'white', { paint: true, rough: 0.4, cast: false }); front.rotation.x = Math.PI / 2; front.position.set(0.6, -3, D / 2); root.add(front); const side = s.mesh(new THREE.PlaneGeometry(D, 6), '#174c74', { at: [W / 2, -3, 0], rot: [0, Math.PI / 2, 0], cast: false }); root.add(side); root.add(s.box(W - 1.6, 0.014, 0.014, '#cdebf3', { at: [0.75, 0, D / 2], r: 0, plain: true, cast: false }));
  const far = (x) => ease((x - SHORE) / 4.2); // 0 at the coast, 1 over the cold water
  const vessel = ship(s, { l: 1.7, hull: 'red' }); vessel.position.set(0.9, 0, 0.5); vessel.rotation.y = Math.PI - 0.2; root.add(vessel); const tower = lighthouse(s, 1.65); tower.position.set(4.35, 0, -0.9); root.add(tower); const gulls = [0, 1].map((i) => { const b = bird(s, { size: 0.32, name: 'white' }); root.add(b); return b; });
  const N = s.low ? 130 : 330, veil = mist(s, N), puffs = Array.from({ length: N }, (_, i) => ({ u: (i * 0.618) % 1, y: ((i * 0.377) % 1) ** 1.2, z: ((i * 0.733) % 1) - 0.5, w: rand.range(0.8, 1.5), f: rand() * 6 })); root.add(veil.mesh);
  const M = 170, bits = s.many('ball', M, 'white', { r: 0.028, cast: false, seg: 1 }), seeds = Array.from({ length: M }, () => [rand(), rand(), rand.range(-0.4, 0.46)]); root.add(bits.mesh); const winds = [0, 1, 2].map((i) => { const a = s.arrow('orange', { r: 0.05 }); root.add(a); return a; });
  const on = (f) => () => root.visible && f(); let tick = 1, st = {}; const state = () => { const Td = dewPoint(p.air, p.damp), cool = Math.min(p.air, p.sea), have = grams((full(p.air) * p.damp) / 100, p.air), can = grams(full(cool), cool), over = Math.max(0, have - can), drops = HANG * over, beta = (1.5 * drops) / (p.drop / 2), sight = beta > 1e-7 ? Math.min(40000, 3.912 / beta) : 40000; return { Td, cool, over, drops, beta, sight, foggy: Td > p.sea && p.air > p.sea }; };
  // Temperature of the air at a place: the cold works its way up from the surface as the air drifts out.
  const temp = (x, y) => { const f = far(x); return p.air - (p.air - Math.min(p.air, p.sea)) * f * Math.exp(-y / (0.25 + 1.15 * f)); }, ceiling = (x) => { let y = 0; while (y < 2.6 && temp(x, y) < st.Td) y += 0.05; return y; };
  const tagA = s.label('', on(() => [-4.6, 1.55, 0.6]), { side: 'top', tone: 'hot' }), tagS = s.label('', on(() => [3.1, -0.5, D / 2]), { side: 'bottom', tone: 'cold' }); s.anchor('warmair', on(() => [-3.3, 1.05, 0.8])); s.anchor('fogbank', on(() => (st.foggy ? [2.0, Math.min(1.2, ceiling(2.0) * 0.75), 1.5] : [2.0, 0.9, 1.5]))); s.anchor('cold', on(() => [3.3, -0.12, D / 2])); s.anchor('ship', on(() => [0.7, 0.35, 0.8])); s.anchor('tower', on(() => [4.35, 1.5, -0.8])); s.anchor('front', on(() => { let x = SHORE; while (x < 5 && temp(x, 0.05) > st.Td) x += 0.1; return [x, 0.12, 1.6]; }));
  st = state();
  return {
    root,
    update(dt, t) {
      st = state(); const k = clamp((p.sea - 0) / 28, 0, 1), show = clamp(st.drops / 0.006, 0, 1); vessel.position.y = 0.012 * Math.sin(t * 1.1); vessel.rotation.x = 0.02 * Math.sin(t * 0.9); tower.turn(t * 0.9); tower.beams.visible = st.sight < 15000; gulls.forEach((b, i) => { const a = t * 0.35 + i * 2.6; b.position.set(-3.2 + Math.cos(a) * 1.1, 1.55 + 0.12 * Math.sin(t + i), -0.4 + Math.sin(a) * 0.9); b.rotation.y = -a - Math.PI / 2; b.flap(0.5 * Math.sin(t * 6 + i)); });
      puffs.forEach((q, i) => { const u = (q.u + t * 0.018) % 1, x = SHORE - 0.2 + u * (W / 2 - SHORE - 0.1), h = st.foggy ? ceiling(x) : 0, y = 0.12 + q.y * Math.max(0, h - 0.1) + 0.04 * Math.sin(t * 0.4 + q.f), z = q.z * (D - 0.6), dens = st.foggy ? clamp((h - 0.08) * 2.5, 0, 1) * clamp((W / 2 + 0.1 - x) * 1.2, 0, 1) * (0.06 + 0.66 * clamp(520 / st.sight, 0, 1) ** 0.7) : 0; veil.at(i, x, y, z, q.w * (0.6 + 0.4 * clamp(h, 0, 1)), dens * show); }); veil.done();
      seeds.forEach(([a, b, z], i) => { const u = (a + t * 0.03) % 1, x = -W / 2 + 0.3 + u * (W - 0.5), y = Math.max(0.1, hill(Math.min(x, SHORE + 0.3), z * D) + 0.08) + b * 1.7, wet = st.foggy && temp(x, y) < st.Td; bits.at(i, x, y, z * D, wet ? 1.25 : i / M < p.damp / 100 ? 0.62 : 0); bits.tint(i, wet ? 'white' : '#7fb7e0'); }); bits.done();
      winds.forEach((a, i) => { const u = (t * 0.1 + i / 3) % 1, x = -5.2 + u * 6; a.set([x, 1.35 + i * 0.16, 1.2 - i * 0.7], [x + 0.75 * Math.sin(Math.PI * u) + 0.01, 1.35 + i * 0.16, 1.2 - i * 0.7]); });
      if ((tick += dt) < 0.12) return; tick = 0; const paint = (x) => { const T = p.air > p.sea ? p.sea + (p.air - p.sea) * (1 - far(x + 0.6)) : p.sea; return mix.copy(coldC).lerp(warmC, clamp((T - 4) / 20, 0, 1)); }; top.set(() => 0, paint); front.set(() => 0, (x, z) => paint(x).multiplyScalar(0.62 - 0.36 * clamp((z + 1.4) / 3.2, -0.5, 0.5))); side.material.color?.copy?.(paint(5)).multiplyScalar(0.8); void k;
      tagA.set(`air ${fmt(p.air)} °C`); tagS.set(`sea ${fmt(p.sea)} °C`); s.read('a', `${fmt(p.air)} °C, dew point ${fmt(st.Td, 1)} °C`); s.read('b', `${fmt(p.sea)} °C, ${p.sea < st.Td ? 'colder than the dew point' : 'warmer than the dew point'}`); s.read('c', st.foggy ? `${fmt(st.drops, 3)} g in a cubic metre` : 'None'); s.read('d', st.sight < 1000 ? `${fmt(st.sight / 10) * 10} m` : st.sight < 20000 ? `${fmt(st.sight / 1000, 1)} km` : 'Many kilometres'); s.read('e', !st.foggy ? (p.air <= p.sea ? 'The sea warms the air: no fog of this kind' : 'The air stays above its dew point: clear') : st.sight < 1000 ? 'Fog: the air has cooled below its dew point' : 'Mist: only a little water has turned to droplets');
    },
    chart(ctx, w, h, c) {
      const line = []; for (let T = 0; T <= 30; T++) line.push([T, grams(full(T), T)]); const have = grams((full(p.air) * p.damp) / 100, p.air), stop = Math.max(st.cool, 0), bend1 = clamp(st.Td, stop, p.air), { mx, my } = plot(ctx, { x: 60, y: 10, w: w - 76, h: h - 34, c, grid: 3, xmin: 0, xmax: 30, ymin: 0, ymax: 31, series: [{ data: line, color: c.cold, width: 3 }] });
      ctx.lineWidth = 3; ctx.strokeStyle = c.hot; ctx.beginPath(); ctx.moveTo(mx(p.air), my(have)); ctx.lineTo(mx(bend1), my(have)); if (st.foggy) for (let T = bend1; T >= stop; T -= 0.25) ctx.lineTo(mx(T), my(grams(full(T), T))); ctx.stroke(); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.air), my(have), 5, 0, TAU); ctx.fill(); const y1 = st.foggy ? grams(full(stop), stop) : have; ctx.beginPath(); ctx.arc(mx(stop), my(y1), 5, 0, TAU); ctx.fill();
      if (st.foggy) { ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(stop), my(have)); ctx.lineTo(mx(stop), my(y1)); ctx.moveTo(mx(stop), my(have)); ctx.lineTo(mx(bend1), my(have)); ctx.stroke(); ctx.setLineDash([]); label(ctx, `surplus ${fmt(st.over, 1)} g`, mx(stop) - 8, my((have + y1) / 2) + 4, { color: c.hot, size: 12, align: 'right' }); }
      label(ctx, '31 g', 54, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 54, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'most vapour a cubic metre can hold', 72, 22, { color: c.cold, size: 12 }); label(ctx, 'temperature, 0 to 30 °C →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'the air cools', mx(p.air) + 8, my(have) + 16, { color: c.hot, size: 12 });
    },
  };
}

// ---------- the view over the sea: 1 unit = 3 km across, 30 m upwards ----------

/** Picture of the thing we look at, one pixel for half a metre: a ship 140 m long, or a lighthouse. */
function sprite(kind) {
  const el = document.createElement('canvas'); el.width = 320; el.height = 120; const g = el.getContext('2d', { willReadFrequently: true }), box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect((x + 80) * 2, 120 - (y + h) * 2, w * 2, h * 2); }; // metres, from the middle of the ship and the waterline
  if (kind === 'ship') {
    g.fillStyle = '#b8352f'; g.beginPath(); g.moveTo(180 - 20 - 148 + 8, 120); g.lineTo(12, 120 - 24); g.lineTo(290, 120 - 24); g.lineTo(306, 120 - 32); g.lineTo(290, 120); g.closePath(); g.fill(); box(-73, 11, 144, 0.8, '#f3efe4'); const cs = ['#3a6ea8', '#d9a13b', '#4c8f63', '#e4ded0', '#c9563c', '#6f7f8c']; for (let i = 0; i < 7; i++) for (let j = 0; j < 3 + ((i * 3) % 4 === 0 ? 0 : 1); j++) box(-40 + i * 13.4, 12.4 + j * 2.9, 12.4, 2.6, cs[(i * 2 + j * 3) % 6]);
    box(-66, 12, 15, 21, '#f7f4ec'); box(-67, 33, 17, 3.4, '#f7f4ec'); box(-66, 34, 15, 1.4, '#2b3a44'); for (let j = 0; j < 6; j++) box(-65, 14 + j * 3.1, 13, 1.1, '#5b6a74'); box(-72, 12, 5, 19, '#27567f'); box(-72, 28, 5, 3, '#22272a'); box(-58, 36, 1, 8, '#3a4248'); box(64, 14, 0.9, 12, '#3a4248');
  } else { box(-16, 0, 32, 3, '#8c857b'); box(-11, 3, 22, 2.4, '#978f84'); for (let i = 0; i < 5; i++) { const w = 9 - i * 0.85; box(-w / 2, 5 + i * 6.4, w, 6.4, i % 2 ? '#c9402c' : '#fbfaf6'); } box(-4, 37, 8, 1, '#33383c'); box(-2, 38, 4, 4, '#ffd76a'); box(-2.6, 42, 5.2, 1.6, '#c9402c'); box(-0.4, 43.6, 0.8, 1.6, '#c9402c'); }
  return g.getImageData(0, 0, 320, 120).data;
}
const RGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

function look(s) {
  const { p, THREE } = s, root = s.add(s.group()), KX = 3000, KY = 30, X0 = -4.95, Y0 = -0.12, X = (m) => X0 + m / KX, Y = (m, z) => Y0 + (z - (m * m) / (2 * R)) / KY, END = 31500, D = 1.6;
  const pics = { ship: sprite('ship'), tower: sprite('tower') }, tall = { ship: 44, tower: 40 };
  // Sea on a round Earth, cut open; the air above it is coloured by its temperature.
  const prof = Array.from({ length: 61 }, (_, i) => { const m = -900 + (i / 60) * (END + 900); return [X(m), Y(m, 0)]; }); root.add(s.extrude([...prof, [X(END), -3.35], [X(-900), -3.35]], D, '#2f86aa', { rough: 0.3 }), s.tube(prof.filter((_, i) => i % 4 === 0).map(([x, y]) => [x, y + 0.004, D / 2]), 0.012, '#d3eef4', { plain: true, cast: false, seg: 80 }));
  const NX = 60, NZ = 36, TOP = 78, skyG = new THREE.BufferGeometry(), SP = [], SI = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) { const m = -900 + (i / NX) * (END + 900); SP.push(X(m), Y(m, (j / NZ) * TOP), -0.35); if (i && j) { const a = i * (NZ + 1) + j; SI.push(a, a - 1, a - NZ - 1, a - 1, a - NZ - 2, a - NZ - 1); } } skyG.setAttribute('position', new THREE.Float32BufferAttribute(SP, 3)); skyG.setAttribute('normal', new THREE.Float32BufferAttribute(SP.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); const tint = new THREE.BufferAttribute(new Float32Array(SP.length).fill(1), 3); skyG.setAttribute('color', tint); skyG.setIndex(SI); const air = s.mesh(skyG, '#ffffff', { plain: true, vertexColors: true, side: 'double', cast: false, opacity: 0.72 }); air.renderOrder = -1; root.add(air);
  const cliff = s.sculpt([{ limb: [[0, -0.2, 0], [0, 1, 0]], r: [0.36, 0.3], flat: [1, 1, 1.2] }, { ball: [0.12, 0.15, 0.2], r: 0.25 }, { ball: [-0.15, 0.5, 0.12], r: 0.24 }], 'rock', { cell: 0.05, melt: 0.12 }), man = person(s, { h: 0.52, shirt: 'yellow', trousers: '#33415c' }); man.pose({ lArm: [-1.5, 0, -0.35], rArm: [-1.5, 0, 0.35], lFore: [-1.5, 0, 0.2], rFore: [-1.5, 0, -0.2] }); man.rotation.y = Math.PI / 2; root.add(cliff, man);
  const boat = ship(s, { l: 2.6, hull: 'red' }); boat.rotation.y = Math.PI / 2; const holder = s.group(boat); holder.scale.set(0.5, 1, 0.55); root.add(holder); const tower = lighthouse(s, 1.55); tower.beams.visible = false; root.add(tower); { const b = new THREE.Box3().setFromObject(boat); boat.userData.high = b.max.y; }
  // The picture through the binoculars, in a frame.
  const PW = 300, PH = 170, data = new Uint8Array(PW * PH * 4).fill(255), tex = new THREE.DataTexture(data, PW, PH, THREE.RGBAFormat); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = tex.magFilter = THREE.LinearFilter; const FW = 5.9, FH = (FW * PH) / PW, BY = 2.72, board = s.group(); board.position.set(0.55, BY, 0.1); root.add(board); const pane = s.textured(new THREE.PlaneGeometry(FW, FH), tex, { plain: true, cast: false }); pane.position.z = 0.04; board.add(pane, s.box(FW + 0.3, FH + 0.3, 0.07, 'darkwood', { at: [0, 0, 0], r: 0.02 })); for (const [w, h, x, y] of [[FW + 0.3, 0.13, 0, FH / 2 + 0.08], [FW + 0.3, 0.13, 0, -FH / 2 - 0.08], [0.13, FH + 0.3, FW / 2 + 0.08, 0], [0.13, FH + 0.3, -FW / 2 - 0.08, 0]]) board.add(s.box(w, h, 0.12, 'darkwood', { at: [x, y, 0.02], r: 0.02 })); const stalk = s.group(s.cyl(0.035, 1.0, 'iron', { at: [-FW / 2 + 0.3, -FH / 2 - 0.55, -0.05] }), s.cyl(0.035, 1.6, 'iron', { at: [FW / 2 - 0.3, -FH / 2 - 0.85, -0.05] })); void stalk;
  const NR = 9, ropes = Array.from({ length: NR }, () => { const r = s.rope(64, 'white', { r: 0.011, plain: true, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), star = Array.from({ length: 4 }, () => { const r = s.rope(64, 'hot', { r: 0.02, plain: true, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), dashes = s.many(new THREE.BoxGeometry(0.1, 0.014, 0.014), 160, 'hot', { plain: true, cast: false }), q0 = new THREE.Quaternion(), Zax = new THREE.Vector3(0, 0, 1), dot = s.ball(0.055, 'hot', { plain: true, cast: false }), dip = s.ball(0.05, 'good', { plain: true, cast: false }); root.add(dashes.mesh, dot, dip);
  const on = (f) => () => root.visible && f(); let key = '', tick = 1, sail = false, went = 0, info = { hid: 0, hor: 0, eps: [], ends: 0, vis: 1 }, seenAt = [0, 0, 0]; const DX = 150;
  const air2 = () => (p.mode === 'mirage' ? { warm: p.warm, layer: p.layer } : { warm: 0, layer: 20 }), flat = () => p.mode === 'horizon' && !p.bent;
  /** Follows one ray from the eye; slope e in rad. Returns its height at the target, or where it met the sea. */
  const trace = (q, e, far, keep) => { let z = p.eye, v = e, x = 0, at = null, k = 1 / R + (flat() ? 0 : bend(q, z)), dx = far / Math.ceil(far / DX); while (x < 90000) { if (keep && x <= 31000) keep.push([x, z]); v += (k * dx) / 2; z += v * dx; x += dx; k = 1 / R + (flat() ? 0 : bend(q, z)); v += (k * dx) / 2; if (at === null && x >= far - 1) at = z; if (z <= 0) return { at: x <= far ? null : at, hit: x }; if (z > 400) break; } return { at, hit: 0 }; };
  const sea1 = RGB('#2f7f9e'), sea2 = RGB('#8fbccb'), sky1 = RGB('#dfe9ea'), sky2 = RGB('#86b7da');
  const solve = () => {
    const q = air2(), far = p.dist * 1000; let field = 125 / far; const pic = pics[p.mode === 'mirage' ? 'ship' : p.thing], base = -Math.sqrt((2 * p.eye) / R) * 0.93; // angle of the horizon, roughly
    // Slope that just clears the sea, found by halving. The picture reaches from a little below it up to the highest image.
    let lo = base - 0.004, hi = base + 0.004, top = -1; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (trace(q, m, 60000).hit) lo = m; else hi = m; } if (p.mode === 'mirage') { hi = Math.min(hi, base * 0.9, -p.eye / far + 0.0002); let first = true; for (let i = 0; i < 110; i++) { const e = base - 0.0014 + i * 0.00008, r = trace(q, e, far); if (r.at !== null && r.at >= 0 && r.at < 44) { if (first) { hi = e; first = false; } top = e; } } } if (top > hi) field = clamp((top - hi) * 1.45, 140 / far, 330 / far); const e0 = hi - field * 0.24, zs = [];
    for (let j = 0; j < PH; j++) {
      const e = e0 + ((j + 0.5) / PH) * field, r = trace(q, e, far); zs.push(r.at); const o = j * PW * 4, up = clamp((e - e0) / field, 0, 1), haze = r.hit ? clamp(r.hit / 26000, 0, 1) : 0, bg = r.hit ? sea1.map((c, i) => c + (sea2[i] - c) * haze) : sky1.map((c, i) => c + (sky2[i] - c) * up);
      for (let i = 0; i < PW; i++) { let c = bg; if (r.at !== null && r.at >= 0 && r.at < 59.5) { const xm = ((i + 0.5) / PW - 0.5) * field * far * (PW / PH), a = Math.floor((xm + 80) * 2), b = 119 - Math.floor(r.at * 2); if (a >= 0 && a < 320) { const n = (b * 320 + a) * 4; if (pic[n + 3] > 128) { const f = clamp(far / 90000, 0, 0.35); c = [pic[n] + (sky1[0] - pic[n]) * f, pic[n + 1] + (sky1[1] - pic[n + 1]) * f, pic[n + 2] + (sky1[2] - pic[n + 2]) * f]; } } } data[o + i * 4] = c[0]; data[o + i * 4 + 1] = c[1]; data[o + i * 4 + 2] = c[2]; }
    } tex.needsUpdate = true;
    // Rays that arrive from one and the same point of the ship: every crossing of its height is one image of it.
    const cross = (c) => { let n = 0; for (let j = 1; j < PH; j++) { const a = zs[j - 1], b = zs[j]; if (a !== null && b !== null && (a - c) * (b - c) <= 0 && Math.abs(a - b) < 60) n++; } return n; }; let point = p.mode === 'mirage' ? 14 : tall[p.thing] * 0.9; if (p.mode === 'mirage') for (const c of [16, 12, 18, 10, 20, 8, 24, 6, 28, 4, 32, 36]) if (cross(c) > cross(point)) point = c; const eps = []; for (let j = 1; j < PH; j++) { const a = zs[j - 1], b = zs[j]; if (a === null || b === null) continue; if ((a - point) * (b - point) <= 0 && Math.abs(a - b) < 60) eps.push([e0 + ((j - 0.5 + (point - a) / (b - a || 1)) / PH) * field, b > a]); }
    const seen = zs.filter((z) => z !== null && z >= 0 && z < tall[p.mode === 'mirage' ? 'ship' : p.thing]), hid = seen.length ? Math.min(...seen) : 99, k0 = flat() ? 0 : -bend({ warm: 0, layer: 20 }, 5) * R, hor = Math.sqrt((2 * R * p.eye) / (1 - k0)), max = seen.length ? Math.max(...seen) : 0;
    const past = Math.max(0, far - hor), usual = (past * past * (1 - k0)) / (2 * R); info = { hid, hor, eps, e0, field, point, max, k0, zs, usual };
    for (let i = 0; i < NR; i++) { const e = e0 + ((i + 0.5) / NR) * field, keep = [], r = trace(q, e, far, keep), pts = []; for (let k = 0; k <= 62; k++) { const f = (k / 62) * (keep.length - 1), a = keep[Math.floor(f)], z = Math.max(0, a[1]); if (z > TOP) break; if (a[0] > far + 200 && r.at !== null && r.at < tall[p.mode === 'mirage' ? 'ship' : p.thing] && r.at >= 0) break; pts.push([X(a[0]), Y(a[0], z), 0.12]); } if (pts.length > 1) ropes[i].set(pts); ropes[i].show(pts.length > 1); }
    let n = 0; star.forEach((g, i) => { const E = eps[eps.length <= 4 ? i : Math.round((i / 3) * (eps.length - 1))]; if (!E || (eps.length <= 4 && i >= eps.length)) { g.show(false); return; } const keep = []; trace(q, E[0], far, keep); const pts = []; for (let k = 0; k <= 62; k++) { const a = keep[Math.min(keep.length - 1, Math.floor((k / 62) * (far / DX)))]; pts.push([X(a[0]), Y(a[0], Math.max(0, a[1])), 0.2]); } g.set(pts); g.show(true); if (p.mode === 'mirage') { const x1 = X(0), y1 = Y(0, p.eye), dxu = far / KX, dyu = (E[0] * far) / KY, l = Math.hypot(dxu, dyu), m = Math.min(38, Math.floor(l / 0.24)); q0.setFromAxisAngle(Zax, Math.atan2(dyu, dxu)); for (let k = 1; k <= m && n < 160; k++) dashes.turn(n++, x1 + (dxu * k * 0.24) / l, y1 + (dyu * k * 0.24) / l, 0.16, 1, q0); if (i === 0 || E[0] > seenAt[3]) seenAt = [x1 + dxu, y1 + dyu, 0.2, E[0]]; } }); dashes.show(n); dashes.done(); if (!eps.length) seenAt = [X(far), Y(far, 20), 0.2, 0]; else if (p.mode === 'mirage') { const E = eps.at(-1)[0]; seenAt = [X(0) + far / KX, Y(0, p.eye) + (E * far) / KY, 0.2, E]; }
    dot.position.set(X(far), Y(far, point), 0.24); dot.visible = eps.length > 0; const tangent = p.mode === 'horizon' && hor < 31000; dip.visible = tangent; dip.position.set(X(hor), Y(hor, 0), 0.2);
    // Colours of the air: blue is cold, orange is warm.
    const cold = s.tone('#8fc3df'), hot = s.tone('#f0b377'), mid2 = s.tone('#d7e6e6'), m = new THREE.Color(), T0 = 9.5; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) { const z = (j / NZ) * TOP, T = airT(q, z) - T0, f = p.mode === 'mirage' ? clamp(T / 14, 0, 1) : 0.35; (f < 0.5 ? m.copy(cold).lerp(mid2, f * 2) : m.copy(mid2).lerp(hot, f * 2 - 1)).toArray(tint.array, (i * (NZ + 1) + j) * 3); } tint.needsUpdate = true;
  };
  s.keepClear(on(() => [0.55 - FW / 2, BY - FH / 2, 0.2]), on(() => [0.55 + FW / 2, BY + FH / 2, 0.2])); // memos must not cover the picture
  s.label('what you see', on(() => [0.55, BY + FH / 2 + 0.16, 0.2]), { side: 'top', plain: true }); s.label('warm air', on(() => p.mode === 'mirage' && p.warm > 1 && [X(27500), Y(27500, Math.min(70, p.layer + 14)), 0]), { side: 'center', plain: true }); s.label('cold air', on(() => p.mode === 'mirage' && p.warm > 1 && p.layer > 12 && [X(27500), Y(27500, p.layer * 0.35), 0]), { side: 'center', plain: true }); const hl = s.label('', on(() => p.mode === 'horizon' && dip.visible && [X(info.hor), Y(info.hor, 0) - 0.05, D / 2]), { side: 'bottom', tone: 'good' });
  s.anchor('picture', on(() => [-1.9, BY - 1.35, 0.2])); s.anchor('line', on(() => p.mode === 'horizon' && dip.visible && [X(info.hor), Y(info.hor, 0), 0.25])); s.anchor('eyes', on(() => [X(0) + 0.06, Y(0, p.eye) + 0.03, 0.15])); s.anchor('hidden', on(() => [X(p.dist * 1000) - 0.05, Y(p.dist * 1000, Math.min(10, info.hid / 2)), 0.3])); s.anchor('target', on(() => [X(p.dist * 1000), Y(p.dist * 1000, 34), 0.25])); s.anchor('layer', on(() => [X(9000), Y(9000, p.layer), 0.0])); s.anchor('upper', on(() => { const E = info.eps.at(-1); return E ? [0.55, BY + (((E[0] - info.e0) / info.field) - 0.5) * FH, 0.2] : [0.55, BY, 0.2]; })); s.anchor('lower', on(() => { const E = info.eps[0]; return E ? [0.55, BY + (((E[0] - info.e0) / info.field) - 0.5) * FH, 0.2] : [0.55, BY - 0.5, 0.2]; })); s.anchor('floating', on(() => { const a = X(0), b = Y(0, p.eye); return [a + (seenAt[0] - a) * 0.42, b + (seenAt[1] - b) * 0.42, 0.2]; }));
  return {
    root, away() { sail = true; s.set('thing', 'ship'); s.set('dist', 4); went = 4; }, stop() { sail = false; s.set('dist', 20); },
    update(dt, t) {
      if (sail && Math.abs(p.dist - went) > 0.02) sail = false; // the reader has taken over
      if (sail) { went = Math.min(30, p.dist + dt * 1.7); if (went >= 30) sail = false; s.set('dist', went); }
      const k = [p.mode, p.eye.toFixed(1), p.dist.toFixed(1), p.thing, p.bent, p.warm.toFixed(2), p.layer.toFixed(1)].join('|'); if (k !== key) { key = k; solve(); }
      const far = p.dist * 1000, isShip = p.mode === 'mirage' || p.thing === 'ship', rock = Math.max(0.03, p.eye / KY - 0.5); man.position.set(X0 - 0.16, Y0 + p.eye / KY - 0.49, 0.1); man.visible = p.eye / KY > 0; cliff.position.set(X0 - 0.2, Y0, 0); cliff.scale.set(1, Math.max(0.04, rock), 1); cliff.visible = rock > 0.05; holder.visible = isShip; tower.visible = !isShip; holder.position.set(X(far) + 0.1, Y(far, 0) + 0.004 * Math.sin(t), -0.05); holder.scale.y = 44 / KY / boat.userData.high; air.visible = p.mode === 'mirage'; tower.position.set(X(far) + 0.05, Y(far, 0), -0.05); tower.scale.setScalar(40 / KY / tower.lampAt);
      if ((tick += dt) < 0.1) return; tick = 0; const H = tall[isShip ? 'ship' : 'tower'], drop = (far * far) / (2 * R), im = info.eps.length; hl.set(`horizon, ${fmt(info.hor / NM, 1)} nautical miles`);
      s.read('a', p.mode === 'mirage' ? (p.warm > 0.4 ? `${fmt(p.warm, 1)} °C warmer above ${fmt(p.layer)} m` : 'Ordinary, well mixed air') : flat() ? 'As if there were no air' : 'Ordinary air: light follows the Earth a little'); s.read('b', `Curves down by ${fmt(drop)} m over ${fmt(p.dist, 1)} km`); s.read('d', `${p.mode === 'mirage' ? 'On an ordinary day at' : 'At'} ${fmt(info.hor / 1000, 1)} km, ${fmt(info.hor / NM, 1)} nautical miles`);
      if (p.mode === 'horizon') { const hid = clamp(info.hid, 0, H); s.read('c', info.hid > H ? 'All of it' : hid < 0.5 ? 'Nothing' : `The lowest ${fmt(hid)} m`); s.read('e', info.hid > H ? 'It has sunk below the horizon' : hid < 1.5 ? 'You see all of it' : hid < 12 ? 'The lower part is behind the horizon' : 'Only the upper part looks over the horizon'); } else { s.read('c', im > 1 ? `${im} ways from one point to the eye` : im ? 'One way from each point to the eye' : 'No light arrives from the ship'); s.read('e', im > 1 ? `The ship is seen ${im === 2 ? 'twice' : `${im} times`}, upright and upside down` : !im ? 'The ship is hidden' : info.usual > 4 && info.hid < info.usual * 0.4 ? 'Lifted: you see more than on an ordinary day' : 'An ordinary view'); }
    },
    chart(ctx, w, h, c) {
      if (p.mode === 'horizon') { const line = (k) => Array.from({ length: 40 }, (_, i) => [1 + i, Math.sqrt((2 * R * (1 + i)) / (1 - k)) / NM]), { mx, my } = plot(ctx, { x: 54, y: 10, w: w - 68, h: h - 34, c, grid: 3, xmin: 0, xmax: 40, ymin: 0, ymax: 15, series: [{ data: [[0, 0], ...line(0)], color: c.muted, width: 2, dash: [5, 4] }, { data: [[0, 0], ...line(0.148)], color: c.accent, width: 3 }] }); label(ctx, '15', 48, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 48, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'distance of the horizon in nautical miles; dashed: without air', 64, 22, { color: c.ink, size: 12 }); label(ctx, 'height of the eyes, 0 to 40 m →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.eye), my(info.hor / NM), 5, 0, TAU); ctx.fill(); return; }
      const q = air2(), line = Array.from({ length: 81 }, (_, i) => [i, airT(q, i)]), { mx, my } = plot(ctx, { x: 60, y: 10, w: w - 74, h: h - 34, c, grid: 3, xmin: 0, xmax: 80, ymin: 6, ymax: 26, series: [{ data: line, color: c.hot, width: 3 }] }); label(ctx, '26 °C', 54, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '6 °C', 54, my(6) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'temperature of the air', 72, 22, { color: c.hot, size: 12 }); label(ctx, 'height above the sea, 0 to 80 m →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.eye), my(airT(q, p.eye)), 5, 0, TAU); ctx.fill(); label(ctx, 'your eyes', mx(p.eye) + 8, my(airT(q, p.eye)) + 14, { color: c.ink, size: 11 });
    },
  };
}
