// Droplets too small to see. Light in a tank: Mie's exact solution for spheres gives how strongly droplets of any size scatter
// red, green and blue. Mayonnaise: oil droplets that merge, or stay apart in a coat of egg yolk and get crowded. Fog: how far you can see.
import { fmt, clamp, lerp, label, plot } from '../kit.js';
import { car, house, lamp, person, road, table, tree, vessel } from '../sim/props.js';

const TAU = Math.PI * 2, sm = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
const SHOW = [{ value: 'light', label: 'Light in milk', view: 'home' }, { value: 'mayo', label: 'Mayonnaise' }, { value: 'fog', label: 'Fog' }];
const WAVES = [0.65, 0.55, 0.45]; // red, green, blue in micrometres

/** Mie scattering by a sphere: x = circumference / wavelength, m = ratio of the refractive indices → [strength, average forwardness]. */
export function mie(x, m) {
  const N = Math.ceil(x + 4 * Math.cbrt(x) + 2), mx = m * x, top = Math.max(N, Math.ceil(mx)) + 15, D = new Float64Array(top + 1);
  for (let n = top; n > 0; n--) D[n - 1] = n / mx - 1 / (D[n] + n / mx);
  let p0 = Math.cos(x), p1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x), Q = 0, G = 0, a = [0, 0], b = [0, 0];
  for (let n = 1; n <= N; n++) {
    const p = ((2 * n - 1) / x) * p1 - p0, c = ((2 * n - 1) / x) * c1 - c0, frac = (k) => { const t = k * p - p1, u = k * c - c1, d = t * t + u * u; return [(t * t) / d, (t * u) / d]; }; // t / (t − i u)
    const an = frac(D[n] / m + n / x), bn = frac(m * D[n] + n / x);
    Q += (2 * n + 1) * (an[0] ** 2 + an[1] ** 2 + bn[0] ** 2 + bn[1] ** 2); G += ((2 * n + 1) / (n * (n + 1))) * (an[0] * bn[0] + an[1] * bn[1]);
    if (n > 1) G += (((n - 1) * (n + 1)) / n) * (a[0] * an[0] + a[1] * an[1] + b[0] * bn[0] + b[1] * bn[1]);
    a = an; b = bn; p0 = p1; p1 = p; c0 = c1; c1 = c;
  }
  Q *= 2 / (x * x); return [Q, (4 * G) / (x * x) / Q];
}
/** Droplets of diameter d (µm) that fill the share `part` of the liquid → scattering per centimetre for red, green, blue: [plain, counting only real turns]. */
export function haze(d, part, m, index = 1.333) {
  const all = WAVES.map((w) => { const [q, g] = mie((Math.PI * d * index) / w, m), mu = (1.5 * part * q * 1e4) / d; return [mu, mu * (1 - g)]; });
  return [all.map((v) => v[0]), all.map((v) => v[1])];
}
// What swims in the tank: size in µm, share of the volume when undiluted, refractive index against water.
const FILL = { sugar: { d: 0.001, part: 0.1, m: 1.12 }, skim: { d: 0.15, part: 0.09, m: 1.043 }, milk: { d: 2.5, part: 0.036, m: 1.095 } };
export const share = (v) => 10 ** (v - 2); // slider 0 … 4 → 0.01 % … 100 %

// Mayonnaise: stiffness of crowded droplets (Mason, Bibette and Weitz): 1.6 · tension / radius · share · (share − 0.64).
export const stiffness = (oil, size) => (oil > 0.64 ? 1.6 * (0.005 / (size * 0.5e-6)) * oil * (oil - 0.64) : 0);
/** Fog: how far you can see (metres) with `water` grams of droplets in a cubic metre and a droplet size in µm (Koschmieder). */
export const sight = (water, size) => 3.912 / ((1.5 * water * 1e-3) / (1000 * size * 0.5e-6));

export default {
  id: 'colloids',
  label: 'A glass tank in a black box: a beam of light crosses the liquid and lights up where droplets float in it',
  shadow: 8,
  views: {
    home: { from: [1, 4.6, 13], at: [0.2, 2.55, 0] },
    beam: { from: [-0.4, 3, 8], at: [-0.4, 1.95, 0] },
    drop: { from: [3.7, 4.85, 8.2], at: [3.65, 4.35, 1.4] },
    spot: { from: [1.6, 2.7, 6.6], at: [1.9, 1.6, 0] },
    mayo: { from: [0.4, 5.2, 13.2], at: [-0.15, 2.35, 0] },
    bowl: { from: [-2.6, 4.6, 6.4], at: [-2.9, 1, 0.2] },
    oil: { from: [2.5, 3.8, 8.4], at: [2.4, 3.25, 0.2] },
    fog: { from: [-1.2, 1.9, 8.4], at: [0.35, 1.2, -4], fov: 40 },
  },
  params: {
    mode: { label: 'Show', value: 'light', options: SHOW },
    fill: { label: 'In the water', value: 'milk', options: [{ value: 'sugar', label: 'Sugar' }, { value: 'skim', label: 'Skimmed milk' }, { value: 'milk', label: 'Whole milk' }, { value: 'own', label: 'Fat droplets, size as you like' }], when: (p) => p.mode === 'light' },
    amount: { label: 'How much of it', min: 0, max: 4, step: 0.05, value: 0.6, format: (v) => { const x = share(v); return `${x < 0.1 ? x.toFixed(2) : x < 10 ? x.toFixed(1) : Math.round(x)} %`; }, hint: 'The rest is water.', when: (p) => p.mode === 'light' },
    size: { label: 'Size of the droplets', min: -1.7, max: 1, step: 0.05, value: 0.4, format: (v) => `${(10 ** v).toFixed(v < 0 ? 2 : 1)} µm`, hint: '1 µm is a thousandth of a millimetre.', when: (p) => p.mode === 'light' && p.fill === 'own' },
    oil: { label: 'Oil in the mix', min: 20, max: 85, step: 1, value: 75, unit: '%', when: (p) => p.mode === 'mayo' },
    yolk: { label: 'With egg yolk', value: true, when: (p) => p.mode === 'mayo' },
    drop: { label: 'Droplet size', min: 2, max: 20, step: 1, value: 6, unit: 'µm', when: (p) => p.mode === 'mayo' },
    wet: { label: 'Water in the air', min: 0, max: 0.5, step: 0.01, value: 0.08, unit: 'g/m³', digits: 2, when: (p) => p.mode === 'fog' },
    mist: { label: 'Size of the fog droplets', min: 4, max: 60, step: 1, value: 14, unit: 'µm', when: (p) => p.mode === 'fog' },
  },
  actions: { whisk: { label: 'Whisk again', primary: true } },
  readouts: { a: 'You see', b: { light: 'Gets through', mayo: 'Stiffness', fog: 'Sight' }, c: { light: 'Colours', mayo: 'Colour', fog: 'Colours' }, d: 'Droplets' },
  notes: {
    beamAt: { title: 'The beam', text: 'You see a beam from the side only if something in it sends light to your eye.' },
    dropAt: { title: 'One droplet and the light', text: 'Red, green and blue light come from the left. The coloured arrows show how much of each is thrown aside.' },
    cardAt: { title: 'What gets through', text: 'A white card at the end of the box catches the light that was not scattered.' },
    coat: { title: 'Oil droplets, enlarged', text: 'Yellow is oil, pale blue is water with vinegar. The small pins are lecithin from the egg yolk.' },
    bowlAt: { title: 'The bowl', text: 'Oil, a little vinegar and one egg yolk. Shape and shine follow from the numbers on the right.' },
    lampAt: { title: 'Street lamps', text: 'One every 25 metres. Count how many you can still make out.' },
    roadAt: { title: 'White, but not milk', text: 'Fog is droplets of water in air. Each one scatters all colours alike, so the grey is colourless.' },
  },
  anchors: ['waveAt', 'glassAt', 'coatNear', 'crowdAt', 'whiskAt', 'headlight', 'far'],
  chart: { height: 136, label: 'Scattering of red, green and blue by droplet size, stiffness against the share of oil, or how far you see in fog' },

  build(s) {
    const { p } = s, scenes = { light: lightTank(s), mayo: mayonnaise(s), fog: fogRoad(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes.fog.veil(); }, fill() { scenes.light.mix(); }, amount() { scenes.light.mix(); }, size() { scenes.light.mix(); }, oil() { scenes.mayo.fill(); }, drop() { scenes.mayo.fill(); }, yolk(v) { if (v) scenes.mayo.whisk(); }, wet() { scenes.fog.veil(); }, mist() { scenes.fog.veil(); } },
      act: { whisk() { s.set('mode', 'mayo'); scenes.mayo.whisk(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
      dispose() { s.scene.fogNode = null; },
    };
  },
};

/** Magnifying glass over a point of the scene: draw inside the returned group. */
function lens(s, root, at, r, from, back) {
  const g = s.group(); g.position.set(...at); root.add(g);
  g.add(s.disc(r, back || (s.c.dark ? '#2d4149' : '#e2ecec'), { rot: [0, 0, 0], at: [0, 0, -0.42], plain: true }), s.ring(r + 0.03, 0.06, 'gold', { cast: false }));
  const d = [from[0] - at[0], from[1] - at[1]], len = Math.hypot(...d), a = Math.atan2(d[1], d[0]), b = Math.acos(clamp(r / len, 0, 1));
  for (const k of [-1, 1]) g.add(s.tube([[Math.cos(a + k * b) * r, Math.sin(a + k * b) * r, 0], [d[0], d[1], from[2] - at[2]]], 0.012, 'gold', { cast: false, seg: 2 }));
  g.r = r; g.fade = (x, y) => sm((r - 0.1 - Math.hypot(x, y)) / 0.16);
  return g;
}

// ---------- 1. a beam of light through sugar water and milk ----------

function lightTank(s) {
  const { p, THREE } = s, root = s.add(s.group()); root.add(table(s, { w: 12.6, d: 5, h: 0.18, y: 0, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root);
  // A box of black card keeps the room light out; its front is open.
  const BL = '#17181a', X0 = -3.1, X1 = 3.0, H = 3.2, D = 1.5; root.add(s.box(X1 - X0, 0.06, D * 2, BL, { at: [(X0 + X1) / 2, 0.03, -0.2], rough: 1 }), s.box(X1 - X0, H, 0.06, BL, { at: [(X0 + X1) / 2, H / 2, -0.2 - D], rough: 1 }), s.box(0.06, H, D * 2, BL, { at: [X1, H / 2, -0.2], rough: 1 }), s.box(X1 - X0, 0.06, D * 1.1, BL, { at: [(X0 + X1) / 2, H, -0.2 - D * 0.45], rough: 1 }));
  const hole = new THREE.Shape(); hole.moveTo(-D, 0); hole.lineTo(D, 0); hole.lineTo(D, H); hole.lineTo(-D, H); hole.lineTo(-D, 0); const path = new THREE.Path(); path.absarc(0.2, 1.45, 0.24, 0, TAU, true); hole.holes.push(path); const front = s.mesh(new THREE.ExtrudeGeometry(hole, { depth: 0.06, bevelEnabled: false }), BL, { rot: [0, Math.PI / 2, 0], at: [X0 - 0.03, 0, 0], rough: 1 }); root.add(front);
  // Lamp on a foot, with a lens.
  const torch = s.group(s.lathe([[0.001, -1.5], [0.2, -1.5], [0.22, -1.46], [0.22, -0.4], [0.34, -0.12], [0.36, 0.1], [0.32, 0.12], [0.31, 0.02]], 'steel', { rough: 0.35 }), s.disc(0.31, '#fff6da', { rot: [-Math.PI / 2, 0, 0], at: [0, 0.03, 0], plain: true })); for (const y of [-1.2, -1.1, -1, -0.9, -0.8]) torch.add(s.ring(0.222, 0.018, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, y, 0] })); torch.rotation.z = -Math.PI / 2; torch.position.set(-3.62, 1.45, -0.2); root.add(torch, s.cyl(0.05, 1.1, 'iron', { at: [-4.3, 0.6, -0.2] }), s.cyl(0.42, 0.1, 'iron', { at: [-4.3, 0.05, -0.2] }), s.ring(0.25, 0.04, 'iron', { rot: [0, Math.PI / 2, 0], at: [-4.3, 1.45, -0.2] }));
  // The tank: 10 cm long and 5 cm deep; one unit is 2.5 cm.
  const TX = -0.65, TL = 4, TH = 2.1, TD = 1.5, LV = 1.8, g = { opacity: 0.16, cast: false, r: 0.02 }; root.add(s.box(TL, 0.07, TD, 'glass', { ...g, opacity: 0.35, at: [TX, 0.1, -0.2] }), s.box(TL, TH, 0.05, 'glass', { ...g, at: [TX, TH / 2 + 0.1, -0.2 + TD / 2] }), s.box(TL, TH, 0.05, 'glass', { ...g, at: [TX, TH / 2 + 0.1, -0.2 - TD / 2] }), s.box(0.05, TH, TD, 'glass', { ...g, at: [TX - TL / 2, TH / 2 + 0.1, -0.2] }), s.box(0.05, TH, TD, 'glass', { ...g, at: [TX + TL / 2, TH / 2 + 0.1, -0.2] }));
  for (const z of [-1, 1]) root.add(s.tube([[TX - TL / 2, TH + 0.1, -0.2 + (z * TD) / 2], [TX + TL / 2, TH + 0.1, -0.2 + (z * TD) / 2]], 0.03, 'glass', { opacity: 0.6, cast: false, seg: 2 }));
  const bath = s.box(TL - 0.06, LV, TD - 0.06, 'white', { opacity: 0.2, r: 0, cast: false, rough: 0.2, at: [TX, LV / 2 + 0.14, -0.2] }); bath.material = bath.material.clone(); bath.renderOrder = 3; const lid = s.box(TL - 0.06, 0.02, TD - 0.06, 'water', { opacity: 0.35, r: 0, cast: false, at: [TX, LV + 0.14, -0.2] }); root.add(bath, lid);
  // The beam in slices: before, in and behind the liquid.
  const NS = 36, slices = Array.from({ length: NS }, (_, i) => { const x0 = TX - TL / 2, w = TL / NS, m = s.mesh(new THREE.CylinderGeometry(0.235, 0.235, w, 28, 1, true), 'white', { plain: true, opacity: 0.5, cast: false, rot: [0, 0, Math.PI / 2], at: [x0 + (i + 0.5) * w, 1.45, -0.2] }); m.material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); m.renderOrder = 4; root.add(m); return m; });
  const halo = Array.from({ length: 9 }, (_, i) => { const q = s.glow('white', 1.7, { opacity: 0.2 }); q.material.blending = THREE.AdditiveBlending; q.position.set(TX - TL / 2 + (i + 0.5) * (TL / 9), 1.45, 0.1); q.renderOrder = 5; root.add(q); return q; });
  // White card that catches what comes through.
  const card = s.group(s.box(1.5, 1.9, 0.05, '#a9a7a0', { r: 0.02 })), spot = s.disc(0.34, 'white', { rot: [0, 0, 0], at: [0, 0.1, 0.03], plain: true }), blur = s.glow('white', 1.5, { opacity: 0.4, add: false }); spot.material = spot.material.clone(); spot.material.transparent = true; blur.position.set(0, 0.1, 0.06); card.add(spot, blur, s.box(0.3, 0.05, 0.5, '#e9e6de', { at: [0, -0.94, 0.1] })); card.position.set(2.35, 1.35, -0.35); card.rotation.y = -0.95; root.add(card);
  // Milk bottle and a glass of milk in front, for comparison.
  const bottle = vessel(s, { kind: 'bottle', r: 0.42, h: 1.7, level: 0.62, liquid: 'white' }); bottle.position.set(4.6, 0, 1.0); bottle.liquid.material = bottle.liquid.material.clone(); bottle.liquid.material.opacity = 0.97; const mug = vessel(s, { kind: 'glass', r: 0.36, h: 0.95, level: 0.75, liquid: 'white' }); mug.position.set(3.75, 0, 1.6); mug.liquid.material = mug.liquid.material.clone(); mug.liquid.material.opacity = 0.5; root.add(bottle, mug);
  // Enlarged: a droplet in the wave, and the light it throws aside.
  const C = lens(s, root, [3.75, 4.45, 1.4], 1.45, [TX + 0.9, 1.5, 0.5]), RGB = ['#e2553f', '#4fae5b', '#3f78e0'], drop = s.ball(1, 'fat', { rough: 0.25 }); drop.material = drop.material.clone(); C.add(drop);
  const waves = RGB.map((c) => { const r = s.rope(46, c, { r: 0.02, cast: false }); C.add(r.bodies.mesh, r.joints.mesh); return r; }), DIR = 8, out = RGB.map((c) => Array.from({ length: DIR }, () => { const a = s.arrow(c, { r: 0.026 }); C.add(a); return a; }));
  let now = null, clock = 1; const col = new THREE.Color();
  s.anchor('beamAt', () => root.visible && [TX - 0.4, 1.6, 0.05]); s.anchor('dropAt', () => root.visible && [3.75, 4.55, 1.9]); s.anchor('cardAt', () => root.visible && [2.45, 1.45, -0.15]); s.anchor('waveAt', () => root.visible && [2.75, 4.45, 1.6]); s.anchor('glassAt', () => root.visible && [3.75, 0.6, 2]);
  function mix() {
    const f = p.fill === 'own' ? { d: 10 ** p.size, part: 0.036, m: 1.095 } : FILL[p.fill], k = share(p.amount) / 100, [mu, turn] = haze(f.d, f.part * k, f.m);
    // Whole milk also holds the small protein lumps of skimmed milk.
    if (p.fill === 'milk') { const [mu2, turn2] = haze(FILL.skim.d, FILL.skim.part * k, FILL.skim.m); mu.forEach((_, i) => { mu[i] += mu2[i]; turn[i] += turn2[i]; }); }
    const back = turn.map((v) => (v * 4) / (1 + v * 4)), through = mu.map((v) => Math.exp(-v * 10)), top = Math.max(...back), Q = WAVES.map((w) => mie((Math.PI * f.d * 1.333) / w, f.m)[0]); now = { f, mu, turn, back, through, Q };
    // The liquid as a whole: how much light comes back out of five centimetres of it.
    col.setRGB(...back.map((v) => v / Math.max(top, 1e-9))); bath.material.color.copy(col); if (top < 0.03) bath.material.color.copy(s.tone('water')); bath.material.opacity = 0.06 + 0.93 * top ** 0.8;
    // The eye adapts: brightness is squeezed, colours stay as they are.
    slices.forEach((m, i) => { const x = ((i + 0.5) / NS) * 10, side = mu.map((v) => v * Math.exp(-v * x)), peak = Math.max(...side, 1e-12), glow = 1.05 * Math.min(1.2, peak / 0.4) ** 0.45; m.material.color.setRGB(...side.map((v) => (v / peak) * (glow < 0.05 ? 0 : glow))); });
    halo.forEach((q, i) => { const x = ((i + 0.5) / 9) * 10, side = mu.map((v, k2) => turn[k2] * Math.exp(-v * x * 0.5)), m = Math.max(...side, 1e-9); q.material.color.setRGB(...side.map((v) => v / m)); q.material.opacity = clamp(m * 0.9, 0, 0.55) * (1 - top * 0.8); });
    // The card: a sharp spot of what was never touched, and a blur of what was only nudged.
    const T = Math.max(...through), soft = turn.map((v) => Math.exp(-v * 10)), S = Math.max(...soft); spot.material.color.setRGB(...through.map((v) => v / Math.max(T, 1e-9))); spot.material.opacity = Math.min(1, T * 1.6) ** 0.6; blur.material.color.setRGB(...soft.map((v) => v / Math.max(S, 1e-9))); blur.material.opacity = 0.75 * S;
    bottle.liquid.material.color.set(p.fill === 'skim' ? '#e9eff2' : '#fbf8ef'); mug.liquid.material.color.setRGB(...back.map((v) => v / Math.max(top, 1e-9))); mug.liquid.material.opacity = clamp(0.12 + top * 0.86, 0, 0.98);
    drop.scale.setScalar(clamp((f.d * scaleOf(f.d)) / 2, 0.03, 0.62)); drop.material.color.copy(s.tone(p.fill === 'sugar' ? 'white' : p.fill === 'skim' ? '#e8dcc0' : 'fat'));
  }
  const scaleOf = (d) => Math.min(2.25, 1.24 / d); // units per micrometre, so that wave and droplet are in proportion
  return {
    root, mix,
    update(dt, t) {
      const { f, Q } = now, k = scaleOf(f.d), rd = drop.scale.x, top = Math.max(...Q);
      // Scattered shares fall off steeply for tiny things; the arrows show them against the strongest colour.
      const strong = clamp(0.45 + 0.2 * Math.log10(top * 1e3 + 1), 0.1, 1) * (f.d < 0.01 ? 0 : 1);
      waves.forEach((r, i) => { const L = Math.max(0.085, (WAVES[i] / 1.333) * k), pts = []; for (let q = 0; q <= 46; q++) { const x = -1.42 + (q / 46) * (f.d < 0.01 ? 2.84 : 1.42 - rd - 0.03); pts.push([x, (1 - i) * 0.3 + Math.sin((x / L - t * 1.1) * TAU) * 0.055, 0.12]); } r.set(pts); });
      out.forEach((list, i) => list.forEach((a, n) => { const an = (n / DIR) * TAU + (i - 1) * 0.2 + 0.2, len = 0.62 * strong * (Q[i] / top), r0 = rd + 0.05 + 0.04 * Math.sin(t * 3 + n); if (len < 0.03 || Math.abs(an - Math.PI) < 0.5) { a.visible = false; return; } const c = Math.cos(an), e = Math.sin(an), end = Math.min(r0 + len, 1.42); a.set([c * r0, e * r0, 0.15], [c * end, e * end, 0.15]); }));
      if ((clock += dt) < 0.15) return; clock = 0; const { mu, through, back } = now, free = 10 / mu[1], r = now.turn[2] / now.turn[0];
      s.read('a', back[1] > 0.93 ? 'White all through' : back[1] > 0.45 ? 'Cloudy' : mu[1] > 0.02 ? (r > 2.2 ? 'A bluish beam in clear water' : 'A bright beam in clear water') : 'Clear water, no beam'); s.read('b', `${fmt(through[1] * 100, through[1] > 0.1 ? 0 : 2)} % of the light, through 10 cm`);  s.read('c', `Blue is thrown aside ${fmt(r, 1)} times as strongly as red`); s.read('d', free > 1000 ? 'None: light hardly meets anything' : `Light meets one every ${free > 10 ? `${fmt(free / 10, 0)} cm` : `${fmt(free, free < 1 ? 2 : 1)} mm`}`);
    },
    chart(ctx, w, h, c) {
      // Strength of scattering for the same amount of fat, in droplets of different size.
      curve ??= RGB.map((_, i) => Array.from({ length: 64 }, (_, k) => { const d = 10 ** (-1.7 + (k / 63) * 2.7), [q, g] = mie((Math.PI * d * 1.333) / WAVES[i], 1.095); return [-1.7 + (k / 63) * 2.7, (q * (1 - g)) / d]; })); const { mx, my } = plot(ctx, { x: 24, y: 12, w: w - 48, h: h - 40, xmin: -1.7, xmax: 1, ymin: 0, ymax: 0.1, grid: 3, c, series: curve.map((data, i) => ({ data, color: RGB[i], width: 2.3 })) });
      label(ctx, w < 460 ? 'scattering' : 'scattering by the same amount of fat', mx(1), 24, { color: c.muted, size: 11, align: 'right' }); for (const [v, t2] of [[-1.7, '0.02'], [-1, '0.1'], [0, '1'], [1, '10 µm']]) label(ctx, t2, mx(v), h - 12, { color: c.muted, size: 11, align: v > 0.9 ? 'right' : v < -1.6 ? 'left' : 'center' });
      const v = Math.log10(now.f.d); if (v >= -1.7) { ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(mx(v), my(0.1)); ctx.lineTo(mx(v), my(0)); ctx.stroke(); ctx.setLineDash([]); label(ctx, p.fill === 'skim' ? 'protein lumps' : 'these droplets', mx(v) + (v < 0 ? -6 : 6), my(v < 0 ? 0.088 : 0.066), { color: c.ink, size: 11.5, align: v < 0 ? 'right' : 'left' }); } else label(ctx, w < 460 ? '← sugar' : '← sugar: far smaller', mx(-1.7) + 6, my(0.055), { color: c.ink, size: 11.5 });
    },
  };
}
let curve = null;

// ---------- 2. mayonnaise ----------

function mayonnaise(s) {
  const { p, THREE, TSL } = s, root = s.add(s.group()), rand = s.rng(17), BX = -2.9, BZ = 0.3; root.add(table(s, { w: 12.6, d: 5, h: 0.18, y: 0, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root);
  // Bowl, whisk, eggs, oil and vinegar.
  const bowl = s.lathe([[0.001, 0.0], [0.72, 0.0], [0.74, 0.1], [0.9, 0.14], [1.42, 0.62], [1.64, 1.22], [1.68, 1.24], [1.7, 1.2], [1.7, 1.26], [1.62, 1.3], [1.56, 1.2], [1.34, 0.68], [0.86, 0.24], [0.001, 0.2]], '#e9e2d3', { rough: 0.3, seg: 72 }); bowl.position.set(BX, 0, BZ); root.add(bowl, s.ring(1.68, 0.03, 'deep', { rot: [Math.PI / 2, 0, 0], at: [BX, 1.17, BZ] }));
  const NR = 26, NA = 72, geo = new THREE.BufferGeometry(), I = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NR + 1) * (NA + 1) * 3), 3)); for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++) { const q = r * (NA + 1) + a, w = q + NA + 1; I.push(q, q + 1, w, q + 1, w + 1, w); } geo.setIndex(I); const top = s.mesh(geo, '#f6e7b4', { rough: 0.35, side: 'double', cast: false }); top.material = top.material.clone(); top.position.set(BX, 0, BZ); root.add(top); const oilTop = s.cyl(1.38, 0.05, '#dcae2c', { opacity: 0.78, rough: 0.06, cast: false, at: [BX, 0.86, BZ] }); root.add(oilTop);
  const whisk = s.group(s.lathe([[0.001, 0.95], [0.1, 0.95], [0.12, 1.1], [0.12, 2.0], [0.09, 2.15], [0.001, 2.17]], 'steel', { side: undefined, rough: 0.3 })); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, P = []; for (let k = 0; k <= 16; k++) { const u = (k / 16) * 2 - 1, w = 0.4 * Math.sin((k / 16) * TAU) * (0.55 + 0.45 * Math.abs(Math.cos((k / 16) * Math.PI))); P.push([Math.cos(a) * w, Math.abs(u) ** 2.6, Math.sin(a) * w]); } whisk.add(s.tube(P, 0.014, 'steel', { seg: 60 })); } root.add(whisk);
  const bottle = vessel(s, { kind: 'bottle', r: 0.42, h: 1.75, level: 0.58, liquid: '#d6b02e' }); bottle.position.set(-5.3, 0, -0.9); const jug = vessel(s, { kind: 'bottle', r: 0.32, h: 1.2, level: 0.55, liquid: '#dfe6dd' }); jug.position.set(-0.6, 0, -1.2); root.add(bottle, s.cyl(0.15, 0.2, 'sand', { at: [-5.3, 1.8, -0.9] }), jug, s.cyl(0.115, 0.16, 'black', { at: [-0.6, 1.24, -1.2] }));
  const eggOut = Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 + (i / 14) * Math.PI; return [Math.max(0.001, Math.cos(a) * 0.3), Math.sin(a) * (a > 0 ? 0.42 : 0.34) + 0.34]; }); const egg = s.lathe(eggOut, '#e3b48e', { side: undefined, rough: 0.6, seg: 40 }); egg.rotation.set(0, 0.4, 1.35); egg.position.set(-5.0, 0.3, 1.5); const half = s.group(s.lathe(eggOut.slice(0, 8), '#e3b48e', { rough: 0.6, seg: 40 }), s.lathe(eggOut.slice(0, 8).map(([x, y]) => [x * 0.93, y * 0.93 + 0.024]), 'white', { rough: 0.5, seg: 40 }), s.ball(0.17, '#f0a521', { at: [0, 0.27, 0], rough: 0.15 })); half.position.set(-4.35, 0.02, 1.95); half.rotation.x = 0.35; root.add(egg, half);
  // A spoonful on a plate shows how stiff the mix is.
  const plate = s.lathe([[0.001, 0.02], [0.5, 0.0], [0.86, 0.1], [0.88, 0.13], [0.5, 0.05], [0.001, 0.05]], 'white', { rough: 0.25, seg: 60 }); plate.position.set(-0.75, 0.0, 1.4); const blob = s.sculpt([{ ball: [0, 0.1, 0], r: [0.46, 0.16, 0.44] }, { ball: [0.04, 0.26, 0.02], r: [0.33, 0.16, 0.31] }, { ball: [0.0, 0.42, 0], r: [0.2, 0.14, 0.2] }, { limb: [[0, 0.5, 0], [0.1, 0.68, 0.03]], r: [0.1, 0.02] }], '#f6e7b4', { cell: 0.032, melt: 0.09, rough: 0.35 }); blob.material = top.material; blob.position.set(-0.75, 0.05, 1.4); root.add(plate, blob);
  // Enlarged: droplets with real crowding. They push each other away and, without a coat, run together.
  const R = 2.35, C = lens(s, root, [2.65, 3.25, 0.3], R, [BX + 1.0, 0.95, 0.9], s.c.dark ? '#33545f' : '#cfe3e8'), MAX = 80, oil = s.many('ball', MAX, '#ecc04a', { r: 1, seg: 5, rough: 0.2, cast: false }), heads = s.many('ball', 1500, '#3f78c9', { r: 0.035, seg: 1, cast: false }), stick = new THREE.CylinderGeometry(0.009, 0.009, 0.1, 5), tails = s.many(stick, 1500, '#8a5a2c', { cast: false }); C.add(oil.mesh, heads.mesh, tails.mesh);
  // Whatever reaches beyond the rim of the lens is not drawn.
  const eye = TSL.cameraPosition, ray = TSL.positionWorld.sub(eye), seen = eye.add(ray.mul(TSL.float(0.3).sub(eye.z).div(ray.z))).xy; for (const m of [oil, heads, tails]) { m.mesh.material = m.mesh.material.clone(); m.mesh.material.maskNode = TSL.length(seen.sub(TSL.vec2(2.65, 3.25))).lessThan(R - 0.01); }
  const pin = (m, i, x, y, z, c, n) => { const a = m.mesh.instanceMatrix.array, j = i * 16; a[j] = c; a[j + 1] = n; a[j + 4] = -n; a[j + 5] = c; a[j + 10] = 1; a[j + 12] = x; a[j + 13] = y; a[j + 14] = z; };
  const box = 2.75, drops = [];
  let whisking = 0, broken = 0, clock = 1, stiff = 0;
  const count = () => Math.round(clamp(230 / p.drop, 14, 70)), packed = () => clamp((p.oil / 100) * 1.31, 0.1, 1.12); // seen in a plane, crowding begins at 84 % instead of 64 %
  function fill() { // the same share of the plane for every number of droplets
    const n = count(); while (drops.length > n) drops.pop(); while (drops.length < n) drops.push({ x: rand.range(-box, box), y: rand.range(-box, box), a: rand() * TAU, k: rand.range(0.78, 1.25), hit: 0 }); size();
  }
  function size() { const sum = drops.reduce((u, o) => u + o.k * o.k, 0), f = Math.sqrt((packed() * 4 * box * box) / (Math.PI * sum)); for (const o of drops) o.r = o.k * f; }
  const api = {
    root, fill() { if (!p.yolk && drops.length) { size(); return; } fill(); },
    whisk() { drops.length = 0; fill(); for (const o of drops) o.r *= 0.4; whisking = 2.2; broken = 0; },
    update(dt, t) {
      whisking = Math.max(0, whisking - dt); const n = drops.length, wall = 2 * box, shake = whisking > 0 ? 2.4 : 0;
      for (let step = 0; step < 2; step++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = drops[i], b = drops[j]; if (!a.r || !b.r) continue; let dx = b.x - a.x, dy = b.y - a.y; dx -= wall * Math.round(dx / wall); dy -= wall * Math.round(dy / wall); const d = Math.hypot(dx, dy) || 1e-3, over = a.r + b.r + (p.yolk ? 0.05 : 0) - d; if (over <= 0) continue;
        const f = Math.min(0.12, over * 0.24) / d; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f;
        // Bare droplets that touch flow together after a moment.
        if (!p.yolk && whisking <= 0 && step === 0 && over > 0.02) { a.hit += dt; if (a.hit > 0.5 + 0.5 * a.k) { const big = a.r > b.r ? a : b, small = big === a ? b : a; const area = big.r ** 2 + small.r ** 2; big.x += (big === a ? dx : -dx) * 0.3; big.y += (big === a ? dy : -dy) * 0.3; big.goal = Math.sqrt(area); big.hit = -0.4; small.r = 0; } }
      }
      for (let i = drops.length - 1; i >= 0; i--) if (!drops[i].r) drops.splice(i, 1);
      for (const o of drops) { if (o.goal) { o.r += (o.goal - o.r) * Math.min(1, dt * 5); if (o.goal - o.r < 0.003) { o.r = o.goal; o.goal = 0; } } o.x += (Math.sin(t * 0.7 + o.a * 5) * 0.05 + Math.sin(t * 9 + o.a * 9) * shake) * dt; o.y += (Math.cos(t * 0.6 + o.a * 7) * 0.05 + Math.cos(t * 8 + o.a * 11) * shake) * dt; for (const k of ['x', 'y']) { if (o[k] > box) o[k] -= wall; if (o[k] < -box) o[k] += wall; } }
      if (whisking > 0) { const n0 = drops.reduce((u, o) => u + o.k * o.k, 0), f = Math.sqrt((packed() * 4 * box * box) / (Math.PI * n0)); for (const o of drops) o.r += (o.k * f - o.r) * Math.min(1, dt * 1.6); }
      let k = 0, h = 0; for (const o of drops) {
        if (Math.hypot(o.x, o.y) > R + o.r) continue; if (k < MAX) oil.at(k++, o.x, o.y, 0, o.r); if (!p.yolk) continue;
        const m = Math.max(8, Math.round((o.r * TAU) / 0.14)); for (let i = 0; i < m && h < 1500; i++) { const a = (i / m) * TAU + o.a + Math.sin(t * 0.4 + o.a) * 0.05, c = Math.cos(a), n1 = Math.sin(a), x = o.x + c * (o.r + 0.028), y = o.y + n1 * (o.r + 0.028); if (x * x + y * y > R * R) continue; pin(heads, h, x, y, 0.07, 1, 0); pin(tails, h++, o.x + c * (o.r - 0.045), o.y + n1 * (o.r - 0.045), 0.32 * o.r + 0.06, n1, -c); }
      }
      oil.show(k); oil.done(); heads.show(h); tails.show(h); heads.done(); tails.done();
      broken += ((!p.yolk && drops.length < count() * 0.45 && whisking <= 0 ? 1 : 0) - broken) * Math.min(1, dt * 0.9);
      const G = p.yolk ? stiffness(p.oil / 100, p.drop) : 0; stiff += (clamp(G / 420, 0, 1) - stiff) * Math.min(1, dt * 3);
      // Surface in the bowl: ridges stay only if the mix can carry them; the thickness it can carry is its strength over its weight.
      const P = geo.attributes.position, hi = 0.86, amp = 0.16 * sm(stiff * 1.6) * (1 - broken); for (let r = 0; r <= NR; r++) for (let a = 0; a <= NA; a++) { const u = r / NR, an = (a / NA) * TAU, rr = u * lerp(1.42, 1.38, amp * 4), swirl = Math.sin(an * 2 + u * 13) * (1 - u ** 3) * Math.min(1, u * 5), wave = whisking > 0 ? 0.03 * Math.sin(an * 3 - t * 16 + u * 9) : 0; P.setXYZ(r * (NA + 1) + a, Math.cos(an) * rr, hi - broken * 0.05 + amp * swirl + amp * 1.3 * (1 - u) ** 2 + wave * u, Math.sin(an) * rr); } P.needsUpdate = true; geo.computeVertexNormals();
      oilTop.visible = broken > 0.05; oilTop.material.opacity = 0.8; oilTop.scale.set(1, 0.2 + broken, 1); oilTop.position.y = hi - 0.02; top.material.color.copy(s.tone('#fbf4dc')).lerp(s.tone('#f0d88c'), clamp((p.drop - 2) / 12, 0, 1)).lerp(s.tone('#e2c878'), broken);
      const tall = 0.16 + 0.84 * sm(stiff * 1.35); blob.scale.set(1 / Math.sqrt(tall) * 0.82, tall, 1 / Math.sqrt(tall) * 0.82); const wa = t * 7, on = whisking > 0 ? 1 : 0; whisk.position.set(BX + (on ? Math.cos(wa) * 0.55 : 0.75), 0.42 + (on ? 0 : 0.28), BZ + (on ? Math.sin(wa) * 0.45 : -0.1)); whisk.rotation.set(on ? Math.sin(wa) * 0.12 : 0, 0, on ? -0.25 + Math.cos(wa) * 0.1 : -0.85);
      if ((clock += dt) < 0.12) return; clock = 0; const f = p.oil; s.read('a', !p.yolk ? (broken > 0.5 ? 'Oil on top, vinegar below' : 'Droplets run together') : G > 200 ? 'Stiff mayonnaise that keeps its shape' : G > 0 ? 'Creamy, holds soft peaks' : 'Runny, like salad cream'); s.read('b', p.yolk && G >= 0.5 ? `${fmt(G)} Pa` : 'None: it runs'); s.read('c', !p.yolk ? 'Yellow: the oil comes back' : p.drop < 6 ? 'Nearly white: many small droplets' : 'Pale yellow'); s.read('d', !p.yolk && broken > 0.5 ? 'None left: they have joined' : `About ${fmt((15 * f) / 100 / ((Math.PI / 6) * p.drop ** 3 * 1e-12) / 1e9, p.drop < 12 ? 0 : 1)} billion in a tablespoon`);
    },
    chart(ctx, w, h, c) {
      const data = Array.from({ length: 66 }, (_, i) => [20 + i, stiffness((20 + i) / 100, p.drop)]), ymax = Math.max(500, stiffness(0.85, p.drop) * 1.1), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 82, h: h - 38, xmin: 20, xmax: 85, ymin: 0, ymax, grid: 4, c, xlabel: '85 % oil', series: [{ data, color: p.yolk ? c.accent : c.rule, width: 2.8 }, { data: [[64, 0], [64, ymax]], color: c.muted, width: 1.2, dash: [3, 4] }] });
      label(ctx, 'stiffness', mx(20) + 6, 24, { color: c.muted, size: 11 }); label(ctx, '20 %', mx(20), h - 12, { color: c.muted, size: 11 }); label(ctx, 'droplets touch', mx(64) - 6, my(ymax) + 14, { color: c.muted, size: 11.5, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.oil), my(p.yolk ? stiffness(p.oil / 100, p.drop) : 0), 6, 0, 7); ctx.fill();
    },
  };
  s.anchor('coat', () => root.visible && [2.3, 3.0, 0.9]); s.anchor('coatNear', () => { const o = drops.reduce((a, b) => (b.r && Math.hypot(b.x, b.y) < Math.hypot(a.x, a.y) ? b : a), { x: 9, y: 9 }); return root.visible && o.r && [2.65 + o.x + o.r * 0.7, 3.25 + o.y + o.r * 0.7, 0.45]; }); s.anchor('crowdAt', () => root.visible && [3.2, 3.6, 0.7]); s.anchor('bowlAt', () => root.visible && [BX - 0.5, 0.95, BZ + 0.6]); s.anchor('whiskAt', () => root.visible && [-0.75, 0.05 + 0.4 * blob.scale.y, 1.75]);
  fill(); return api;
}

// ---------- 3. fog ----------

function fogRoad(s) {
  const { p, THREE, TSL } = s, root = s.add(s.group()), rand = s.rng(23), beta = TSL.uniform(0), hue = TSL.uniform(new THREE.Color(s.c.panel)), U = 2; // one unit is two metres
  root.add(s.box(60, 0.3, 124, 'grass', { at: [0, -0.2, -52], r: 0, cast: false })); const street = road(s, { l: 122, w: 3.6 }); street.rotation.y = Math.PI / 2; street.position.set(0, 0.02, -52); root.add(street);
  const lamps = []; for (let i = 0; i < 9; i++) { const g = lamp(s, { kind: 'street', h: 3.6, on: true }); g.position.set(-2.4, 0, -i * 12.5 + 1.2); root.add(g); const q = s.glow('#ffd98a', 1.5, { opacity: 0.9 }); q.position.set(-2.4 + 0.95, 3.45, -i * 12.5 + 1.2); root.add(q); lamps.push([q, i * 25]); }
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = 2 - i * 4 - rand() * 2, g = tree(s, { h: rand.range(3, 5.2), kind: i % 3 ? 'round' : 'pine', seed: 1 + (i % 4) }); g.position.set(side * rand.range(4.2, 8.5), -0.05, z); root.add(g); }
  for (const [x, z, r] of [[6.6, -18, -0.5], [-7.5, -34, 0.4], [7.2, -52, -0.3], [-8, -80, 0.3]]) { const h = house(s, { w: 4.4, h: 2.6, d: 3.4, lit: true }); h.position.set(x, 0, z); h.rotation.y = r; root.add(h); }
  const auto = car(s, { l: 2.2, name: 'red' }); auto.rotation.y = Math.PI / 2; auto.position.set(0.9, 0.02, -2.2); const back = car(s, { l: 2.2, name: 'blue' }); back.rotation.y = -Math.PI / 2; back.position.set(-0.9, 0.02, -26); root.add(auto, back); const who = person(s, { h: 0.86, shirt: 'orange' }); who.position.set(2.45, 0.02, 1.4); who.rotation.y = Math.PI * 0.85; root.add(who);
  const cones = [-0.32, 0.32].map((x) => { const m = s.mesh(new THREE.ConeGeometry(1.15, 7, 30, 1, true), '#fff2c8', { plain: true, opacity: 0.1, cast: false, side: 'double' }); m.material = m.material.clone(); m.material.fog = false; m.rotation.x = Math.PI / 2; m.position.set(0.9 + x, 0.45, -6.9); root.add(m); return m; });
  const N = 150, near = s.many('ball', N, 'white', { r: 0.012, seg: 1, cast: false, opacity: 0.8 }), Q = Array.from({ length: N }, () => [rand.range(-2.6, 2.6), rand.range(0.2, 3.2), rand.range(2.4, 6.4), rand() * 6]); root.add(near.mesh);
  s.anchor('lampAt', () => root.visible && [-1.5, 3.42, -11.3]); s.anchor('roadAt', () => root.visible && [1.2, 1.4, -24]); s.anchor('headlight', () => root.visible && [0.9, 0.55, -5.6]); s.anchor('far', () => root.visible && [-0.4, 0.9, -30]);
  let clock = 1, seen = 1e5; const beta0 = () => (p.wet > 0 ? 3.912 / sight(p.wet, p.mist) : 3.912 / 40000);
  return {
    root,
    veil() { // light from an object is scattered away along the way to you, and scattered daylight takes its place
      const on = p.mode === 'fog'; beta.value = on ? beta0() * U : 0; s.scene.fogNode = on ? TSL.fog(hue, TSL.float(1).sub(TSL.exp(TSL.positionView.length().mul(beta).negate()))) : null; seen = 3.912 / beta0();
    },
    update(dt, t) {
      for (const c of cones) c.material.opacity = clamp(beta.value * 1.1, 0, 0.2); for (const [q, d] of lamps) { const T = Math.exp(-beta0() * d); q.material.opacity = 0.95 * Math.max(0.03, Math.sqrt(T)); q.scale.setScalar(1.2 + clamp(beta0() * 28, 0, 1.6)); q.material.fog = false; q.visible = T > 0.0004; }
      auto.position.z = -2.2 + Math.sin(t * 0.3) * 0.25; for (const c of cones) c.position.z = auto.position.z - 4.7; const show = clamp(p.wet * 500, 0, N) | 0; Q.forEach(([x, y, z, a], i) => { if (i < show) near.at(i, x + Math.sin(t * 0.2 + a) * 0.3, 0.2 + ((y + t * 0.03 * (1 + (i % 3))) % 3), z, 0.6 + (p.mist / 60) * 0.9); else near.hide(i); }); near.done();
      if ((clock += dt) < 0.15) return; clock = 0; const n = (p.wet * 1e-3) / 1000 / ((Math.PI / 6) * (p.mist * 1e-6) ** 3) / 1e6; s.read('a', seen > 5000 ? 'Clear air' : seen > 1000 ? 'Haze' : seen > 200 ? 'Fog' : 'Dense fog'); s.read('b', seen > 5000 ? 'Many kilometres' : `About ${fmt(seen, 0)} metres`); s.read('c', 'All colours are scattered alike: grey and white'); s.read('d', p.wet ? `${fmt(n, n < 10 ? 1 : 0)} in every cubic centimetre` : 'None');
    },
    chart(ctx, w, h, c) {
      const top = 600, { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 82, h: h - 38, xmin: 0, xmax: 0.5, ymin: 0, ymax: top, grid: 3, c, xlabel: '0.5 grams of water in a cubic metre of air', series: [{ data: Array.from({ length: 100 }, (_, i) => [0.004 + i * 0.005, Math.min(top, sight(0.004 + i * 0.005, p.mist))]), color: c.accent, width: 2.8 }] });
      label(ctx, '600 m', 52, my(top) + 5, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'how far you see', w - 30, 24, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.wet), my(Math.min(top, seen)), 6, 0, 7); ctx.fill();
    },
  };
}
