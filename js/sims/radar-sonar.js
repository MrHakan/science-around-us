// Seeing with echoes. Four scenes: a radar picture that is worked out line by line from a model of the coast in fog, the
// radar horizon on a round Earth, an echo sounder and a fan of beams over the sea floor, and three signals sent into the sea.
import { fmt, clamp, plot, label } from '../kit.js';
import { ship, submarine, table, sailboat, tree } from '../sim/props.js';

const C = 299792458, NM = 1852, TAU = Math.PI * 2, DEG = Math.PI / 180, R43 = 6371000 * 4 / 3; // radar beams bend a little: as if the Earth were a third larger
/** Speed of sound in the sea (m/s) for temperature (°C), salt (g/kg) and depth (m): Mackenzie 1981. */
export const soundSpeed = (T, S, D) => 1448.96 + 4.591 * T - 0.05304 * T * T + 2.374e-4 * T ** 3 + 1.34 * (S - 35) + 0.0163 * D + 1.675e-7 * D * D - 0.01025 * T * (S - 35) - 7.139e-13 * T * D ** 3;
const meanSpeed = (T, S, D) => { let a = 0; for (let i = 0; i < 8; i++) a += 1 / soundSpeed(T, S, (D * (i + 0.5)) / 8); return 8 / a; };

export default {
  id: 'radar-sonar',
  label: 'A model of a foggy coast with a ship in the middle, and beside it the radar screen that shows the same coast as echoes',
  shadow: 8,
  camera: { under: true },
  views: {
    home: { from: [0.5, 6.5, 12.6], at: [0.05, 0.55, 0] },
    fog: { from: [-1.2, 3.6, 6.8], at: [-2.35, 0.15, 0.1] },
    screen: { from: [3.0, 3.2, 7.2], at: [3.55, 1.72, 0] },
    pair: { from: [-0.9, 1.9, 3.4], at: [-1.15, 0.05, -0.75] },
    horizon: { from: [0.9, 1.8, 12.4], at: [0, -0.25, 0] },
    sounder: { from: [3.4, 4.4, 11.4], at: [0, -1.3, 0] },
    below: { from: [2.6, 1.2, 9.4], at: [0, -1.5, 0] },
    under: { from: [1.6, 1.7, 13.2], at: [0.1, -1.95, 0] },
    skin: { from: [0.3, 3.0, 6.0], at: [-1.2, 1.55, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'radar', options: [{ value: 'radar', label: 'Radar in fog', view: 'home' }, { value: 'horizon', label: 'Radar horizon' }, { value: 'sounder', label: 'Depth of the sea' }, { value: 'under', label: 'Under water' }] },
    fog: { label: 'Fog', value: true, when: (p) => p.mode === 'radar' },
    pulse: { label: 'Length of the pulse', min: 0.05, max: 1.2, step: 0.05, value: 0.1, unit: 'µs', digits: 2, when: (p) => p.mode === 'radar' },
    rain: { label: 'Rain shower', value: false, when: (p) => p.mode === 'radar' },
    height: { label: 'Height of the antenna', min: 3, max: 50, step: 1, value: 25, unit: 'm', digits: 0, when: (p) => p.mode === 'horizon' },
    target: { label: 'Height of the target', min: 2, max: 100, step: 1, value: 10, unit: 'm', digits: 0, when: (p) => p.mode === 'horizon' },
    far: { label: 'Distance of the target', min: 2, max: 30, step: 0.5, value: 12, unit: 'nautical miles', digits: 1, when: (p) => p.mode === 'horizon' },
    fan: { label: 'Fan of many beams', value: false, when: (p) => p.mode === 'sounder' },
    deep: { label: 'Depth of the sea', min: 20, max: 500, step: 10, value: 100, unit: 'm', digits: 0, when: (p) => p.mode === 'sounder' },
    temp: { label: 'Temperature of the water', min: 0, max: 30, step: 1, value: 13, unit: '°C', digits: 0, when: (p) => p.mode === 'sounder' },
    salt: { label: 'Salt in one kilogram', min: 0, max: 40, step: 1, value: 35, unit: 'g', digits: 0, when: (p) => p.mode === 'sounder' },
    signal: { label: 'Send down', value: 'sound', options: [{ value: 'radio', label: 'Radar' }, { value: 'light', label: 'Light' }, { value: 'sound', label: 'Sound' }], when: (p) => p.mode === 'under' },
  },
  actions: { ping: { label: 'Send one pulse', primary: true }, survey: 'Survey the floor again' },
  readouts: { a: 'Signal', b: 'Travel time', c: { radar: 'Screen', horizon: 'Radar horizon', sounder: 'Depth', under: 'Distance' }, d: { radar: 'Can tell apart', horizon: 'This target', sounder: 'Measured', under: 'Reach' }, e: 'What happens' },
  notes: {
    antenna: { title: 'The antenna', text: 'It sends a pulse, listens for the echo, and turns on a little. One full turn takes about 2.5 seconds.' },
    dot: { title: 'An echo', text: 'The later it comes back, the further out it is drawn. The direction is where the antenna points.' },
    graze: { title: 'Radar horizon', text: 'Here the beam just touches the sea. What lies lower behind it stays hidden.' },
    keel: { title: 'Under the keel', text: 'A plate shakes for a moment and sends a click down. Then it listens for the echo.' },
    floor: { title: 'The sea floor', text: 'Coloured where it has been measured: red is shallow, blue is deep.' },
    target: { title: 'Submarine', text: 'It lies 300 metres down. No light and no radar beam gets there.' },
  },
  anchors: ['pair', 'shadow', 'shower', 'hidden', 'mast', 'boat', 'swath', 'surface', 'fade', 'echo', 'foggy', 'coast'],
  chart: { height: 130, label: 'Strength of the echoes against distance, depth measured along the track, or how far each signal gets in water' },

  build(s) {
    const { p } = s, scenes = { radar: radar(s), horizon: horizon(s), sounder: sounder(s), under: under(s) }; s.ground(-3.62);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, deep: () => scenes.sounder.start(), signal: () => scenes.under.ping(), fan: () => scenes.sounder.start() },
      act: { ping() { if (p.mode === 'radar') s.set('mode', 'horizon'); scenes[p.mode].ping(); }, survey() { s.set('mode', 'sounder'); scenes.sounder.start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); }, chart: (ctx, w, h, c) => scenes[p.mode].chart(ctx, w, h, c),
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
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false }), a = T.instancedDynamicBufferAttribute(b), th = T.instancedDynamicBufferAttribute(k).toVarying(), d = T.length(T.uv().sub(0.5)), tone = s.tone(s.c.dark ? '#c9d1d4' : '#f1f4f4'); m.positionNode = a.xyz; m.scaleNode = a.w; m.colorNode = T.vec3(tone.r, tone.g, tone.b); m.opacityNode = T.smoothstep(0.5, 0.05, d).mul(th);
  const mesh = new THREE.Sprite(m); mesh.count = n; mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, at(i, x, y, z, w, o) { b.array.set([x, y, z, w], i * 4); k.array[i] = o; }, done() { b.needsUpdate = k.needsUpdate = true; } };
}

// ---------- radar in fog: the model is 6 by 6 nautical miles, 1 unit = 1 nautical mile ----------

const RANGE = 3 * NM, BINS = 230, STEP = RANGE / BINS, ANT = 20, BEAM = 2; // antenna 20 m high, beam 2° wide

function radar(s) {
  const { p, THREE } = s, root = s.add(s.group()), wild = noise(s.rng(21)), rand = s.rng(5), CX = -2.4, HI = 5; // heights five times too large
  // Height of the land in metres: hills in the north-east, an island in the west, a low sandbank in the south.
  const land = (x, y) => { const d = (0.8 * x + 0.62 * y - 3300) / 1000 + 1.5 * (wild(x / 1500 + 4, y / 1500 + 2, 3) - 0.5), main = d > 0 ? Math.min(1, d) * (30 + 260 * wild(x / 1300 + 9, y / 1300, 4)) : d * 60, r = Math.hypot((x + 3350) / 1050, (y - 900) / 750), isle = (1 - r) * 170 * (0.55 + 0.9 * wild(x / 420, y / 420 + 5, 3)), bank = 5 - 16 * Math.abs(Math.hypot((x + 1500) / 1500, (y + 3600) / 330) - 0) ** 2 * 0.5; return Math.max(main, isle, bank, -30); };
  root.add(table(s, { w: 12.6, d: 7.4, h: 0.16, y: -0.2 }), s.box(6.34, 0.16, 6.34, 'darkwood', { at: [CX, -0.12, 0], r: 0.02 }));
  for (const [w, d, x, z] of [[6.34, 0.09, 0, 3.12], [6.34, 0.09, 0, -3.12], [0.09, 6.34, 3.12, 0], [0.09, 6.34, -3.12, 0]]) root.add(s.box(w, 0.2, d, 'darkwood', { at: [CX + x, 0, z], r: 0.02 }));
  const seaTop = ripple(s, s.plane(6.15, 6.15, '#3b8fb0', { at: [CX, 0, 0], rough: 0.15 }), 2.2, 0.12); root.add(seaTop);
  const N = s.low ? 90 : 170, hill = s.surface(N, N, 6.15, 6.15, 'grass', { paint: true, rough: 0.95 }); hill.position.x = CX; root.add(hill); const cs = s.tone('#e3cd9a'), cg = s.tone('#7f9a55'), cr = s.tone('#9a907f'), mix = new THREE.Color(); hill.set((x, z) => { const h = land(x * NM, -z * NM); return h > 0 ? 0.008 + (h * HI) / NM : -0.03; }, (x, z, y) => { const m = ((y - 0.008) * NM) / HI; return m < 9 ? mix.copy(cs) : mix.copy(cg).lerp(cr, clamp((m - 120) / 90, 0, 1)); });
  for (let i = 0, k = 0; i < 400 && k < (s.low ? 12 : 30); i++) { const x = rand.range(-2.9, 2.9), z = rand.range(-2.9, 2.9), h = land(x * NM, -z * NM); if (h > 25 && h < 150) { const t = tree(s, { h: 0.11 + 0.05 * rand(), seed: k % 4 }); t.position.set(CX + x, 0.004 + (h * HI) / NM, z); root.add(t); k++; } }
  // Things that send echoes back: position in metres east and north of our ship, heading, length, strength.
  const own = ship(s, { l: 0.42, hull: 'accent' }); own.rotation.y = Math.PI / 2; own.position.set(CX, 0.012, 0); root.add(own);
  const vessels = [{ x: 2350, y: 1230, a: 118, l: 150, v: 0, k: 1, c: 'red' }, { x: 2496, y: 1307, a: 118, l: 140, v: 0, k: 1, c: 'orange' }, { x: -1500, y: 3300, a: 165, l: 200, v: 6, k: 1.2, c: 'teal' }, { x: 900, y: -2700, a: -70, l: 90, v: 5, k: 0.8, c: 'red' }].map((q) => { const m = ship(s, { l: 0.27, hull: q.c, seed: q.l }); root.add(m); return { ...q, m, x0: q.x, y0: q.y }; }), yacht = sailboat(s, { l: 0.1 }); root.add(yacht); vessels.push({ x: -900, y: -1300, a: 30, l: 10, v: 2.5, k: 0.35, m: yacht, x0: -900, y0: -1300 });
  const buoys = [[420, 900, 'red'], [-300, 900, 'green'], [560, 2100, 'red'], [-160, 2150, 'green'], [820, 3300, 'red'], [100, 3400, 'green'], [-1000, -2500, 'yellow']].map(([x, y, c]) => { const m = s.group(s.lathe([[0.03, -0.01], [0.034, 0.012], [0.03, 0.02], [0.01, 0.026], [0.006, 0.1], [0, 0.1]], c, { seg: 16, rough: 0.5 }), s.ball(0.012, 'black', { at: [0, 0.105, 0], seg: 10 })); m.position.set(CX + x / NM, 0.005, -y / NM); root.add(m); return { x, y }; });
  // The screen: a round picture in a console with knobs.
  const SZ = 420, data = new Uint8Array(SZ * SZ * 4), tex = new THREE.DataTexture(data, SZ, SZ, THREE.RGBAFormat); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = tex.magFilter = THREE.LinearFilter; const list = Array.from({ length: 360 }, () => []);
  for (let j = 0; j < SZ; j++) for (let i = 0; i < SZ; i++) { const x = ((i + 0.5) / SZ) * 2 - 1, y = ((j + 0.5) / SZ) * 2 - 1, r = Math.hypot(x, y), o = (j * SZ + i) * 4; data.set([6, 22, 24, 255], o); if (r < 0.985) list[Math.floor((((Math.atan2(x, y) / DEG) % 360) + 360) % 360)].push(o, Math.min(BINS - 1, Math.floor((r / 0.985) * BINS))); }
  const con = s.group(), SR = 1.42; con.position.set(3.55, 1.84, -0.25); con.scale.setScalar(1.18); con.rotation.x = -0.24; root.add(con); const face = s.textured(new THREE.CircleGeometry(SR, 72), tex, { plain: true, cast: false }); face.position.z = 0.012; con.add(face);
  con.add(s.box(3.3, 3.36, 0.42, '#d5d2c8', { at: [0, -0.02, -0.23], r: 0.09, rough: 0.6 }), s.ring(SR + 0.05, 0.06, '#33383c', { at: [0, 0, 0.0], rough: 0.5 }), s.box(3.0, 0.3, 0.05, '#4a5055', { at: [0, -1.62, 0], r: 0.02 })); for (let i = 0; i < 5; i++) con.add(s.cyl(0.085, 0.09, '#22272a', { at: [-1.2 + i * 0.6, -1.62, 0.06], rot: [Math.PI / 2, 0, 0], rough: 0.4 }), s.box(0.014, 0.07, 0.01, 'white', { at: [-1.2 + i * 0.6, -1.59, 0.107], r: 0 })); con.add(s.box(3.4, 0.5, 1.5, '#c4c0b4', { at: [0, -1.86, -0.6], r: 0.05, rough: 0.7 }));
  for (const q of [1, 2, 3]) con.add(s.ring((SR * 0.985 * q) / 3, 0.0035, '#4f8f86', { at: [0, 0, 0.016], plain: true, seg: 90, cast: false })); for (let i = 0; i < 36; i++) { const a = i * 10 * DEG; con.add(s.box(0.008, i % 9 ? 0.05 : 0.1, 0.004, '#9fd6cc', { at: [Math.sin(a) * (SR - 0.03), Math.cos(a) * (SR - 0.03), 0.017], rot: [0, 0, -a], r: 0, plain: true, cast: false })); } con.add(s.box(0.006, SR, 0.003, '#5fa79c', { at: [0, SR / 2, 0.015], r: 0, plain: true, cast: false }));
  const hand = s.box(0.012, SR * 0.985, 0.004, '#d9fff2', { r: 0, plain: true, cast: false, opacity: 0.7 }); hand.geometry.translate(0, (SR * 0.985) / 2, 0); hand.position.z = 0.019; con.add(hand);
  // Beam over the model, fog and rain.
  const wedge = s.mesh(new THREE.CircleGeometry(3.02, 6, Math.PI / 2 - 2.2 * DEG, 4.4 * DEG).rotateX(-Math.PI / 2), 'accent', { opacity: 0.38, plain: true, side: 'double', cast: false }), beam = s.group(wedge); beam.position.set(CX, 0.2, 0); wedge.renderOrder = 7; root.add(beam);
  const FOG = s.low ? 120 : 260, veil = mist(s, FOG), puffs = Array.from({ length: FOG }, (_, i) => ({ x: -3.0 + 6.0 * ((i * 0.618) % 1), z: -3.0 + 6.0 * ((i * 0.377 + 0.13) % 1), y: rand.range(0.06, 0.3), w: rand.range(0.8, 1.35), f: rand() * 6 })); root.add(veil.mesh);
  const RX = 1700, RY = -1500, RR = 750, drops = s.many(new THREE.BoxGeometry(0.006, 0.09, 0.006), 160, '#8fb9d4', { cast: false }), wetC = Array.from({ length: 160 }, () => { const a = rand() * TAU, r = RR * Math.sqrt(rand()); return [CX + (RX + Math.cos(a) * r) / NM, rand(), -(RY + Math.sin(a) * r) / NM]; }), cloudy = s.group(...[0, 1, 2, 3, 4].map((i) => s.blob(0.24, '#8b98a3', { bump: 0.35, seed: i + 3, seg: 4, squash: [1.2, 0.5, 1], at: [CX + RX / NM + Math.cos(i * 1.3) * 0.22, 0.95 + 0.04 * (i % 2), -RY / NM + Math.sin(i * 1.3) * 0.2] }))); root.add(drops.mesh, cloudy); const q0 = new THREE.Quaternion();
  const on = (f) => () => root.visible && f(); const at3 = (x, y, h = 0.05) => [CX + x / NM, h, -y / NM], onScreen = (x, y) => con.localToWorld(new THREE.Vector3((x / RANGE) * SR * 0.985, (y / RANGE) * SR * 0.985, 0.03));
  s.anchor('antenna', on(() => [CX, 0.22, 0.05])); s.anchor('dot', on(() => onScreen(vessels[2].x, vessels[2].y))); s.anchor('pair', on(() => onScreen(vessels[0].x, vessels[0].y))); s.anchor('shadow', on(() => onScreen(3300, 3300))); s.anchor('shower', on(() => onScreen(RX, RY))); s.anchor('foggy', on(() => at3(300, 700, 0.3))); s.anchor('coast', on(() => at3(3000, 2900, 0.7)));
  s.label('our ship', on(() => [CX, 0.1, 0.24]), { side: 'bottom', plain: true }); s.label('ring: 1 nautical mile', on(() => con.localToWorld(new THREE.Vector3(0.02, -(SR * 0.985) / 3, 0.02))), { side: 'bottom' });
  // Land along every line, worked out once: the slope that faces us shines back; what a hill hides stays dark.
  const ground = Array.from({ length: 360 }, (_, a) => { const out = new Float32Array(BINS), S = Math.sin((a + 0.5) * DEG), K = Math.cos((a + 0.5) * DEG); let steepest = -1, was = 0; for (let i = 1; i < BINS; i++) { const r = (i + 0.5) * STEP, h = Math.max(0, land(S * r, K * r)), look = (h - (r * r) / (2 * R43) - ANT) / r; if (h > 0.5 && look > steepest) out[i] = clamp(0.35 + (h - was) / 14, 0.3, 1.3); steepest = Math.max(steepest, h > 0.5 ? look : -1); was = h; } return out; });
  const line = new Float32Array(BINS), raw = new Float32Array(BINS), spots = []; let turn = 0, tick = 1, veilK = p.fog ? 1 : 0, rainK = 0, seed = 1; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const scatter = () => { spots.length = 0; for (const v of vessels) { const a = v.a * DEG, n = Math.max(1, Math.round(v.l / 28)); for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n - 0.5) * v.l, x = v.x + Math.sin(a) * d, y = v.y + Math.cos(a) * d; spots.push([Math.hypot(x, y), Math.atan2(x, y) / DEG, v.k * (0.55 + 0.45 * Math.sin(i * 2.1 + 1) ** 2)]); } } for (const b of buoys) spots.push([Math.hypot(b.x, b.y), Math.atan2(b.x, b.y) / DEG, 0.6]); };
  /** One line of the picture: every echo is as long as half the pulse and as wide as the beam. */
  const trace = (az, out) => {
    const cell = (C * p.pulse * 1e-6) / 2, len = Math.max(1, cell / STEP); raw.fill(0); const g = ground[((Math.floor(az) % 360) + 360) % 360]; for (let i = 0; i < BINS; i++) raw[i] = g[i]; out.fill(0);
    let sum = 0; const w = Math.max(1, Math.round(len)); for (let i = 0; i < BINS; i++) { sum += raw[i]; if (i >= w) sum -= raw[i - w]; out[i] = Math.min(1.1, (sum / w) * 1.05); }
    for (const [r, a, k] of spots) { let d = ((az - a + 540) % 360) - 180; const wide = Math.max(BEAM, (1.5 * RANGE) / r); if (Math.abs(d) > wide * 1.8) continue; const side = Math.exp(-2.77 * (d / wide) ** 2) ** 2 * k * (2.1 - 0.7 * (r / RANGE)), b0 = r / STEP - 1.2, b1 = b0 + 2.9 + Math.max(0, len - 1); /* small echoes are drawn a little larger, as on real screens */ for (let i = Math.max(0, Math.floor(b0)); i <= Math.min(BINS - 1, Math.floor(b1)); i++) out[i] += side * clamp(Math.min(i + 1, b1) - Math.max(i, b0), 0, 1); }
    const S = Math.sin(az * DEG), K = Math.cos(az * DEG); for (let i = 0; i < BINS; i++) { const r = (i + 0.5) * STEP; if (r < 700) out[i] += 0.55 * Math.exp(-r / 230) * dice(); if (rainK > 0.1) { const d = Math.hypot(S * r - RX, K * r - RY) / RR; if (d < 1.1) out[i] += rainK * clamp(1.15 - d, 0, 1) * (0.2 + 0.65 * dice()) * Math.min(1.4, 0.75 + len * 0.12); } out[i] += 0.035 * dice(); } return out;
  };
  const paint = (a) => { trace(a + 0.5, line); const px = list[a]; for (let i = 0; i < px.length; i += 2) { const o = px[i], v = clamp(line[px[i + 1]], 0, 1.15), e = v < 0.12 ? v * 0.5 : v; data[o] = 6 + 249 * clamp(e * 0.92, 0, 1); data[o + 1] = 22 + 205 * clamp(e * 1.05, 0, 1); data[o + 2] = 24 + 60 * clamp(e, 0, 1); } };
  scatter(); for (let a = 0; a < 360; a++) paint(a); tex.needsUpdate = true; const curve = new Float32Array(121);
  return {
    root, ping() {},
    update(dt, t) {
      for (const v of vessels) { v.x += Math.sin(v.a * DEG) * v.v * dt * 4; v.y += Math.cos(v.a * DEG) * v.v * dt * 4; if (Math.hypot(v.x, v.y) > RANGE * 0.98 || land(v.x, v.y) > -8) { v.x = v.x0; v.y = v.y0; } v.m.position.set(CX + v.x / NM, 0.01, -v.y / NM); v.m.rotation.y = Math.PI / 2 - v.a * DEG; }
      rainK += ((p.rain ? 1 : 0) - rainK) * Math.min(1, dt * 3); const was = Math.floor(turn); turn += (dt * 360) / 2.5; scatter(); for (let a = was + 1; a <= Math.floor(turn); a++) paint(((a % 360) + 360) % 360); if (turn > 3600) turn -= 3600; tex.needsUpdate = true;
      beam.rotation.y = -turn * DEG; hand.rotation.z = -turn * DEG; veilK += ((p.fog ? 1 : 0) - veilK) * Math.min(1, dt * 2.2); veil.mesh.visible = veilK > 0.02;
      puffs.forEach((q, i) => { const x = q.x + 0.12 * Math.sin(t * 0.12 + q.f), z = q.z + 0.12 * Math.cos(t * 0.1 + q.f), d = Math.hypot(x, z); veil.at(i, CX + x, q.y, z, q.w, 0.62 * veilK * clamp((d - q.w * 0.42) * 6, 0, 1) * clamp((3.3 - Math.max(Math.abs(x), Math.abs(z))) * 3, 0, 1)); }); veil.done();
      const wet = rainK > 0.05; drops.mesh.visible = cloudy.visible = wet; if (wet) { wetC.forEach(([x, u, z], i) => drops.turn(i, x, 0.9 * (1 - ((u + t * 1.1) % 1)), z, 1, q0)); drops.done(); }
      if ((tick += dt) < 0.12) return; tick = 0; const cell = (C * p.pulse * 1e-6) / 2; s.read('a', 'Radio pulse, waves 3 cm long'); s.read('b', `1 nautical mile and back: ${fmt((2 * NM * 1e6) / C, 1)} µs`); s.read('c', '3 nautical miles all round'); s.read('d', `Things over ${fmt(cell)} m apart`); s.read('e', p.rain ? 'Rain sends echoes too and hides what is in it' : p.fog ? 'The eye sees only fog, the echoes draw the coast' : 'Compare the model with the screen');
    },
    chart(ctx, w, h, c) {
      // The same echoes at full sharpness along the line to the two ships that lie close together.
      const [A, B] = vessels, r0 = Math.hypot(A.x, A.y), cell = (C * p.pulse * 1e-6) / 2, r1 = Math.hypot(B.x, B.y), from = r0 - 150; for (let i = 0; i <= 120; i++) { const r = from + i * 5; let v = 0; for (const q of [r0, r1]) v += Math.min(1, 1 / (1 + Math.exp(-(r - q) / 5))) * (1 / (1 + Math.exp((r - q - cell) / 5))); curve[i] = v; }
      const { my } = plot(ctx, { x: 46, y: 12, w: w - 60, h: h - 34, c, grid: 1, xmin: 0, xmax: 600, ymin: 0, ymax: 3, series: [{ data: Array.from(curve, (v, i) => [i * 5, v]), color: c.accent, width: 3 }] }); void my; label(ctx, 'echo', 40, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, `echoes of the two ships to the right, ${fmt(r1 - r0)} m behind each other`, 56, 24, { color: c.ink, size: 12 }); label(ctx, 'distance, a piece of 600 m →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, cell > r1 - r0 ? 'one long echo' : 'two echoes', w - 20, 44, { color: cell > r1 - r0 ? c.bad : c.good, size: 13, align: 'right' });
    },
  };
}

// ---------- radar horizon: 1 unit = 2.7 nautical miles across, 60 m upwards ----------

function horizon(s) {
  const { p, THREE } = s, root = s.add(s.group()), X0 = -4.9, KX = 5000, KY = 60, Y0 = 0.75, sea = (x) => Y0 - ((x - X0) * KX) ** 2 / (2 * R43) / KY, D = 2.6, END = 5.9;
  const prof = []; for (let i = 0; i <= 60; i++) { const x = X0 - 0.75 + (i / 60) * (END - X0 + 0.75); prof.push([x, sea(x)]); } const body = s.extrude([...prof, [END, -3.4], [X0 - 0.75, -3.4]], D, '#3d8fae', { rough: 0.25, opacity: 0.96 }); root.add(body); const lip = s.tube(prof.filter((_, i) => i % 4 === 0).map(([x, y]) => [x, y + 0.005, D / 2]), 0.012, '#cfeaf2', { plain: true, cast: false, seg: 80 }); root.add(lip);
  const own = ship(s, { l: 1.15, hull: 'accent' }); own.position.set(X0 + 0.12, Y0, 0); root.add(own); const mast = s.cyl(0.02, 1, 'white', {}), dish = s.group(s.box(0.04, 0.035, 0.34, 'white', { r: 0.008 }), s.cyl(0.03, 0.04, 'grey', { at: [0, -0.035, 0] })); root.add(mast, dish);
  const goal = ship(s, { l: 0.85, hull: 'red' }), pole = s.cyl(0.018, 1, 'orange', {}), cap = s.ball(0.05, 'orange'); root.add(goal, pole, cap);
  const poly = (name, o) => { const g = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(new Float32Array(64 * 9), 3); g.setAttribute('position', a); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(64 * 9).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); const m = s.mesh(g, name, { plain: true, side: 'double', cast: false, ...o }); m.frustumCulled = false; root.add(m); return (tris) => { let n = 0; for (const T of tris) for (const q of T) a.array.set(q, n++ * 3); g.setDrawRange(0, n); a.needsUpdate = true; }; };
  const lit = poly('warn', { opacity: 0.28 }), dark = poly('#33506b', { opacity: 0.42 }), ray = s.rope(1, 'warn', { r: 0.014, cast: false, plain: true }); root.add(ray.bodies.mesh, ray.joints.mesh);
  const pulse = Array.from({ length: 2 }, (_, k) => { const g = Array.from({ length: 4 }, (_, i) => { const m = s.ring(0.14 + i * 0.05, 0.012, k ? 'hot' : 'accent', { arc: 1.4, plain: true, cast: false }); m.geometry.rotateZ(-0.7); root.add(m); return m; }); return g; });
  const on = (f) => () => root.visible && f(); let u = 0, tick = 1, seen = true, hx = 0, hy = 0, tx = 0, ty = 0, hid = 0, T = [0, 0], E = [0, 0], sent = 0;
  const hidden = s.label('', on(() => hid > 0.5 && p.far * NM > 4122 * Math.sqrt(p.height) && [T[0] + 0.12, ty + hid / KY / 2, 0.4]), { side: 'right', tone: 'cold' }); s.label('antenna', on(() => [X0, hy, 0]), { side: 'top' });
  s.anchor('graze', on(() => [E[0], E[1] + 0.02, D / 2])); s.anchor('mast', on(() => [X0, hy, 0.15])); s.anchor('boat', on(() => [T[0], T[1], 0.05])); s.anchor('hidden', on(() => [Math.min(END - 0.3, Math.max(E[0] + 0.8, tx - 0.5)), sea(Math.min(END - 0.3, Math.max(E[0] + 0.8, tx - 0.5))) + 0.05, D / 2]));
  return {
    root, ping() { u = 0; sent = 1; },
    update(dt, t) {
      hy = Y0 + p.height / KY; const d1 = Math.sqrt(2 * R43 * p.height), far = p.far * NM; hx = X0; E = [X0 + d1 / KX, sea(X0 + d1 / KX)]; tx = X0 + far / KX; ty = sea(tx); T = [tx, ty + p.target / KY]; hid = far > d1 ? (far - d1) ** 2 / (2 * R43) : 0; seen = p.target > hid;
      mast.scale.y = p.height / KY; mast.position.set(X0, Y0 + p.height / KY / 2, 0); dish.position.set(X0, hy + 0.02, 0); dish.rotation.y = t * 2.5; own.position.y = Y0 + 0.004 * Math.sin(t); goal.position.set(tx, ty, 0); goal.rotation.z = -Math.atan(2 * (tx - X0) * KX * KX / (2 * R43) / KY) * 0.9; pole.scale.y = p.target / KY; pole.position.set(tx, ty + p.target / KY / 2, 0); cap.position.set(...T, 0);
      // The straight line that just touches the sea; below it the beam does not reach.
      const m = (E[1] - hy) / (E[0] - X0), yEnd = hy + m * (END - X0), A = [X0, hy, 0.02]; ray.set([A, [END, yEnd, 0.02]]); lit([[A, [END, yEnd, 0.02], [END, hy + 0.9, 0.02]]]); const tris = []; for (let i = 0; i < 24; i++) { const a = E[0] + ((END - E[0]) * i) / 24, b = E[0] + ((END - E[0]) * (i + 1)) / 24; if (a >= END) break; const La = hy + m * (a - X0), Lb = hy + m * (b - X0); tris.push([[a, La, 0.02], [a, sea(a), 0.02], [b, sea(b), 0.02]], [[a, La, 0.02], [b, sea(b), 0.02], [b, Lb, 0.02]]); } dark(tris);
      u += dt * 0.4; if (u > 1.3) { u = 0; sent = 0; } const end = seen ? T : [END + 0.6, hy + m * (END + 0.6 - X0) + 0.1], go = clamp(u / 0.5, 0, 1), back = clamp((u - 0.55) / 0.5, 0, 1), ang = Math.atan2(end[1] - hy, end[0] - X0); pulse[0].forEach((q, i) => { q.visible = u < 0.52; q.position.set(X0 + (end[0] - X0) * go, hy + (end[1] - hy) * go, 0.06); q.rotation.z = ang; }); pulse[1].forEach((q) => { q.visible = seen && u > 0.55 && u < 1.06; q.position.set(end[0] + (X0 - end[0]) * back, end[1] + (hy - end[1]) * back, 0.06); q.rotation.z = ang + Math.PI; });
      if ((tick += dt) < 0.1) return; tick = 0; hidden.set(`${fmt(hid)} m hidden`); const reach = (Math.sqrt(2 * R43 * p.height) + Math.sqrt(2 * R43 * p.target)) / NM; s.read('a', 'Radio pulse, speed of light'); s.read('b', `${fmt((2 * far * 1e6) / C)} µs there and back`); s.read('c', `${fmt(d1 / NM, 1)} nautical miles for this antenna`); s.read('d', `Shows up to ${fmt(reach, 1)} nautical miles`); s.read('e', seen ? 'The target sticks out of the shadow: an echo comes back' : 'The target lies in the shadow of the Earth: no echo');
    },
    chart(ctx, w, h, c) {
      const line = (H) => Array.from({ length: 48 }, (_, i) => [3 + i, (Math.sqrt(2 * R43 * (3 + i)) + Math.sqrt(2 * R43 * H)) / NM]), reach = (Math.sqrt(2 * R43 * p.height) + Math.sqrt(2 * R43 * p.target)) / NM, { mx, my } = plot(ctx, { x: 54, y: 10, w: w - 68, h: h - 32, c, grid: 2, xmin: 3, xmax: 50, ymin: 0, ymax: 40, series: [{ data: line(p.target), color: c.accent, width: 3 }, { data: [[3, p.far], [50, p.far]], color: c.warn, width: 2, dash: [6, 4] }] }); label(ctx, '40', 48, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 48, my(0) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'how far away this target can be seen, in nautical miles', 64, 22, { color: c.accent, size: 12 }); label(ctx, 'where it is now', w - 20, clamp(my(p.far) - 6, 34, h - 40), { color: c.warn, size: 12, align: 'right' }); label(ctx, 'height of the antenna, 3 to 50 m →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.height), my(Math.min(40, reach)), 5, 0, TAU); ctx.fill();
    },
  };
}

// ---------- echo sounder and fan ----------

function seaBlock(s, root, { w, d, h }) { // a block of water: clear walls, a lively top
  const top = ripple(s, s.plane(w, d, '#3d9abb', { opacity: 0.62, rough: 0.12, receive: false }), 1.6, 0.12); top.renderOrder = 5; root.add(top); for (const [W, x, z, r] of [[w, 0, d / 2, 0], [d, w / 2, 0, Math.PI / 2], [w, 0, -d / 2, Math.PI], [d, -w / 2, 0, -Math.PI / 2]]) { const m = s.mesh(new s.THREE.PlaneGeometry(W, h), '#2f86a8', { at: [x, -h / 2, z], rot: [0, r, 0], opacity: 0.2, plain: true, cast: false }); m.renderOrder = 6; root.add(m); }
  const o = { r: 0, plain: true, cast: false }; root.add(s.box(w, 0.014, 0.014, '#cdebf3', { at: [0, 0, d / 2], ...o }), s.box(0.014, 0.014, d, '#cdebf3', { at: [w / 2, 0, 0], ...o }));
}

function sounder(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 10, D = 5.6, H = 3.3, wild = noise(s.rng(14)), MEAN = 1.9; // MEAN units = the chosen depth
  const depthAt = (x, z) => MEAN - 0.62 * Math.exp(-(((x + 1.9) / 0.85) ** 2) - ((z + 0.5) / 1.0) ** 2) + 0.72 * Math.exp(-(((x - 1.5 - 0.35 * Math.sin(z * 1.1)) / 0.5) ** 2)) * ease((2.9 - Math.abs(z)) * 2) - 0.34 * ease((x - 2.9) / 1.4) + 0.24 * (wild(x * 1.1, z * 1.1, 4) - 0.5);
  seaBlock(s, root, { w: W, d: D, h: H }); const nx = s.low ? 100 : 190, nz = s.low ? 50 : 96, bed = s.surface(nx, nz, W, D, 'sand', { paint: true, rough: 0.95 }), pos = bed.geometry.attributes.position, col = bed.geometry.attributes.color, dull = s.tone('#6d6a63'), dull2 = s.tone('#87827a'), mix = new THREE.Color(); root.add(bed);
  bed.set((x, z) => -depthAt(x, z), (x, z) => mix.copy(dull).lerp(dull2, wild(x * 3, z * 3, 2))); const skirt = (pts, name) => { const g = new THREE.BufferGeometry(), P = [], I = []; pts.forEach(([x, y, z], i) => { P.push(x, y, z, x, -H, z); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); root.add(s.mesh(g, name, { side: 'double', tex: 'rock', texSize: 1.5, rough: 0.95 })); }; skirt(Array.from({ length: 121 }, (_, i) => { const x = -W / 2 + (i / 120) * W; return [x, -depthAt(x, D / 2), D / 2]; }), '#8c7c65'); skirt(Array.from({ length: 61 }, (_, i) => { const z = D / 2 - (i / 60) * D; return [W / 2, -depthAt(W / 2, z), z]; }), '#80715b'); skirt(Array.from({ length: 61 }, (_, i) => { const z = D / 2 - (i / 60) * D; return [-W / 2, -depthAt(-W / 2, z), z]; }), '#80715b');
  // A wreck that a single beam misses.
  const wreck = s.group(s.loft([{ at: [-0.5, 0.06, 0], r: [0.09, 0.09] }, { at: [-0.35, 0.05, 0], r: [0.12, 0.14] }, { at: [0.2, 0.05, 0], r: [0.12, 0.14] }, { at: [0.45, 0.09, 0], r: [0.1, 0.07] }, { at: [0.58, 0.13, 0], r: [0.04, 0.02] }], '#7a5a48', { power: 3.5, steps: 5, tex: 'rock', texSize: 0.6 }), s.box(0.2, 0.16, 0.18, '#6f5a4c', { at: [-0.22, 0.22, 0], r: 0.01 }), s.cyl(0.018, 0.42, '#5f5148', { at: [0.18, 0.3, 0.04], rot: [0.25, 0, 0.3] })); wreck.position.set(3.75, -depthAt(3.75, 1.45) - 0.02, 1.45); wreck.rotation.set(0.32, 0.7, 0.1); root.add(wreck);
  const boat = ship(s, { l: 1.35, hull: 'accent', cargo: false }); root.add(boat); const beams = 25, fanG = new THREE.BufferGeometry(), FP = new THREE.BufferAttribute(new Float32Array(beams * 9 + 9), 3); fanG.setAttribute('position', FP); fanG.setIndex(Array.from({ length: beams - 1 }, (_, i) => [0, i + 1, i + 2]).flat()); const fan = s.mesh(fanG, 'warn', { opacity: 0.24, plain: true, side: 'double', cast: false }); fan.frustumCulled = false; fan.renderOrder = 4; root.add(fan);
  const rays = s.many(new THREE.CylinderGeometry(1, 1, 1, 6), beams, 'warn', { plain: true, cast: false, opacity: 0.7 }), hits = s.many('ball', beams, 'hot', { r: 0.035, cast: false }); root.add(rays.mesh, hits.mesh); const down = Array.from({ length: 3 }, (_, i) => { const m = s.ring(0.13 + i * 0.07, 0.014, 'accent', { arc: 1.6, plain: true, cast: false }); m.geometry.rotateZ(-Math.PI / 2 - 0.8); root.add(m); return m; }), up = Array.from({ length: 3 }, (_, i) => { const m = s.ring(0.13 + i * 0.07, 0.014, 'hot', { arc: 1.6, plain: true, cast: false }); m.geometry.rotateZ(Math.PI / 2 - 0.8); root.add(m); return m; });
  const on = (f) => () => root.visible && f(); let x = -4.3, u = 0, tick = 1, stop = 0; const log = [], done = new Uint8Array(pos.count), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), rainbow = [['#c0392b', 0], ['#e39a35', 0.3], ['#e8d25a', 0.48], ['#5aa469', 0.62], ['#3a86b8', 0.8], ['#2c3f8f', 1]].map(([c, v]) => [s.tone(c), v]);
  const shade = (v) => { let i = 0; while (i < 4 && v > rainbow[i + 1][1]) i++; const [A, x0] = rainbow[i], [B, x1] = rainbow[i + 1]; return mix.copy(A).lerp(B, clamp((v - x0) / (x1 - x0), 0, 1)); };
  const start = () => { x = -4.3; u = 0; log.length = 0; done.fill(0); stop = 0; for (let i = 0; i < pos.count; i++) mix.copy(dull).lerp(dull2, wild(pos.getX(i) * 3, pos.getZ(i) * 3, 2)).toArray(col.array, i * 3); col.needsUpdate = true; };
  s.label('single beam', on(() => !p.fan && [x + 0.1, -0.9, 0]), { side: 'right', plain: true }); s.anchor('keel', on(() => [x, -0.13, 0.05])); s.anchor('floor', on(() => { const X = clamp(x - 1.2, -4.6, 3), Z = p.fan ? 1.2 : 0; return [X, -depthAt(X, Z) + 0.02, Z]; })); s.anchor('swath', on(() => p.fan && [x, -depthAt(x, 1.9) + 0.03, 1.9])); s.anchor('echo', on(() => [x + 0.05, -depthAt(x, 0) * 0.5, 0.05]));
  return {
    root, start, ping() { u = 0; stop = 2.2; },
    update(dt, t) {
      const c = meanSpeed(p.temp, p.salt, p.deep); stop = Math.max(0, stop - dt); if (!stop && x < 4.4) x += dt * 0.42; boat.position.set(x, 0.006 * Math.sin(t * 1.4), 0); boat.spin(t * 9);
      const O = [x, -0.12, 0], half = p.fan ? 62 * DEG : 0, n = p.fan ? beams : 1; let far = 0; FP.setXYZ(0, ...O);
      for (let i = 0; i < beams; i++) { const an = n > 1 ? -half + (i / (beams - 1)) * 2 * half : 0, sx = Math.sin(an), cy = Math.cos(an); let r = 0.4; for (let k = 0; k < 90; k++) { const z = sx * r, y = O[1] - cy * r; if (Math.abs(z) > D / 2 - 0.02 || y <= -depthAt(x, z)) break; r += 0.04; } const P = [x, O[1] - cy * r, sx * r]; far = Math.max(far, Math.abs(P[2])); FP.setXYZ(i + 1, ...P); if (i < n) { a.set(...O); b.set(...P); d.subVectors(b, a); const l = d.length(); q.setFromUnitVectors(UP, d.divideScalar(l)); rays.turn(i, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, [p.fan ? 0.005 : 0.014, l, p.fan ? 0.005 : 0.014], q); hits.at(i, ...P, 1); } else { rays.hide(i); hits.hide(i); } } FP.needsUpdate = true; rays.done(); hits.done(); fan.visible = p.fan;
      // Colour what the beams have touched so far.
      const reach = p.fan ? far : 0.05, i0 = clamp(Math.floor(((x - 0.12 + W / 2) / W) * nx), 0, nx), i1 = clamp(Math.ceil(((x + 0.02 + W / 2) / W) * nx), 0, nx); let new1 = false; for (let j = 0; j <= nz; j++) { const z = -D / 2 + (j / nz) * D; if (Math.abs(z) > reach + 0.02) continue; for (let i = i0; i <= i1; i++) { const k = j * (nx + 1) + i; if (done[k]) continue; done[k] = 1; new1 = true; shade((-pos.getY(k) - 1.15) / 1.55).toArray(col.array, k * 3); } } if (new1) col.needsUpdate = true;
      const bot = -depthAt(x, 0); u = (u + dt * 0.5) % 1.15; const go = clamp(u / 0.48, 0, 1), back = clamp((u - 0.52) / 0.48, 0, 1); down.forEach((m) => { m.visible = u < 0.5; m.position.set(x, O[1] + (bot + 0.15 - O[1]) * go, 0.03); }); up.forEach((m) => { m.visible = u > 0.52 && u < 1.02; m.position.set(x, bot + (O[1] - bot) * back, 0.03); });
      if ((tick += dt) < 0.1) return; tick = 0; const real = (depthAt(x, 0) / MEAN) * p.deep, time = (2 * real) / c, shown = (time * 1500) / 2; if (!log.length || x - log.at(-1)[0] > 0.05) log.push([x, real, shown]);
      s.read('a', `Sound, ${fmt(c)} m/s here`); s.read('b', `${fmt(time * 1000)} ms there and back`); s.read('c', `${fmt(real, 1)} m; reckoned with 1500 m/s: ${fmt(shown, 1)} m`); s.read('d', p.fan ? `A strip ${fmt((2 * far * p.deep) / MEAN)} m wide` : 'One line under the keel'); s.read('e', x >= 4.4 ? 'The end of the track is reached' : Math.abs(shown - real) > 0.01 * real ? 'Wrong speed of sound, wrong depth' : 'The ship measures as it sails');
    },
    chart(ctx, w, h, c) {
      const top = p.deep * 1.55, { my } = plot(ctx, { x: 54, y: 10, w: w - 68, h: h - 32, c, grid: 2, xmin: -4.3, xmax: 4.4, ymin: -top, ymax: 0, series: [{ data: log.map((d2) => [d2[0], -d2[1]]), color: c.muted, width: 2, dash: [5, 4] }, { data: log.map((d2) => [d2[0], -d2[2]]), color: c.accent, width: 3 }] }); label(ctx, '0', 48, my(0) + 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, `${fmt(top)} m`, 48, my(-top) + 3, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'depth on the display, reckoned with 1500 m/s; dashed: the true depth', 64, 22, { color: c.ink, size: 12 }); label(ctx, 'along the track →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- three signals into the sea: 1 unit = 100 m, everything to scale ----------

const REACH = { radio: { v: C / 9, name: 'Radar waves', e: 0.0016 }, light: { v: C / 1.34, name: 'Blue light', e: 40 }, sound: { v: 1500, name: 'Sound', e: 3200 } }; // e: metres after which 1/e of the power is left (radar: half of that for the power)

function under(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 10.6, D = 4.2, H = 5, wild = noise(s.rng(3)); root.position.y = 1.45;
  seaBlock(s, root, { w: W, d: D, h: H }); const floor = (x, z) => -4.62 + 0.42 * wild(x * 0.7, z * 0.8, 4) - 0.12, bed = s.surface(s.low ? 70 : 130, s.low ? 24 : 44, W, D, '#b8a684', { tex: 'rock', texSize: 1.6, rough: 0.95 }); bed.set(floor); root.add(bed); { const g = new THREE.BufferGeometry(), P = [], I = []; for (let i = 0; i <= 130; i++) { const x = -W / 2 + (i / 130) * W; P.push(x, floor(x, D / 2), D / 2, x, -H, D / 2); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); root.add(s.mesh(g, '#94846a', { side: 'double', tex: 'rock', texSize: 1.5, rough: 0.95 })); }
  // Daylight fades with depth: darker and darker veils at the back.
  const back = s.mesh(new THREE.PlaneGeometry(W, H), 'white', { plain: true, cast: false }); back.material = new THREE.MeshBasicNodeMaterial({}); { const T = THREE.TSL, y = T.uv().y, hi = s.tone('#6fc3d8'), lo = s.tone('#0c2638'); back.material.colorNode = T.mix(T.vec3(lo.r, lo.g, lo.b), T.vec3(hi.r, hi.g, hi.b), T.exp(T.float(1).sub(y).mul(-6))); } back.position.set(0, -H / 2, -D / 2 + 0.01); root.add(back);
  const boat = ship(s, { l: 1.4, hull: 'red', cargo: true }); boat.position.set(-2.4, 0, 0); root.add(boat); const sub = submarine(s, { l: 1.1 }); sub.position.set(2.3, -3, 0.2); sub.rotation.y = Math.PI + 0.25; root.add(sub);
  for (let i = 0; i <= 4; i++) root.add(s.box(0.16, 0.014, 0.014, 'white', { at: [-W / 2 + 0.1, -i, D / 2 + 0.01], r: 0, plain: true, cast: false }));
  const cone = s.mesh(new THREE.CylinderGeometry(0.05, 1.15, 4.4, 40, 24, true).translate(0, -2.2, 0), '#eaf8d8', { side: 'double', plain: true, cast: false }); { const T = THREE.TSL, m = cone.material = cone.material.clone(); m.transparent = true; m.depthWrite = false; m.opacityNode = T.exp(T.positionGeometry.y.div(0.4)).mul(0.8); } cone.renderOrder = 7; cone.position.set(-2.4, -0.1, 0); root.add(cone);
  const shells = Array.from({ length: 3 }, () => { const m = s.mesh(new THREE.SphereGeometry(1, 48, 20, 0, TAU, Math.PI / 2, Math.PI / 2), 'accent', { opacity: 0.16, side: 'double', cast: false, rough: 0.3 }); m.renderOrder = 5; root.add(m); return m; }), cap = (name) => { const g = new THREE.SphereGeometry(1, 40, 12, 0, TAU, 0, 0.42), m = s.mesh(g, name, { opacity: 0.4, side: 'double', cast: false, rough: 0.3 }); m.renderOrder = 7; root.add(m); return m; }, aim = new THREE.Vector3(4.7, -2.83, 0.2).normalize(), upY = new THREE.Vector3(0, 1, 0), backS = Array.from({ length: 3 }, () => { const m = cap('hot'); m.quaternion.setFromUnitVectors(upY, aim.clone().negate()); return m; }), ahead = Array.from({ length: 3 }, () => { const m = cap('accent'); m.quaternion.setFromUnitVectors(upY, aim); return m; }), arcs = Array.from({ length: 3 }, () => { const m = s.ring(1, 0.008, 'accent', { arc: Math.PI, plain: true, cast: false, seg: 60 }); m.geometry.rotateZ(Math.PI); root.add(m); return m; });
  const dash = s.many('ball', 26, 'warn', { r: 0.045, cast: false, plain: true }), splash = Array.from({ length: 3 }, (_, i) => { const m = s.ring(0.16 + i * 0.11, 0.014, 'warn', { rot: [Math.PI / 2, 0, 0], plain: true, cast: false }); m.position.set(-1.35, 0.012, 0.5); root.add(m); return m; }); root.add(dash.mesh);
  const on = (f) => () => root.visible && f(), up = (q) => [q[0], q[1] + 1.45, q[2]]; let time = 0, tick = 1; const X = -2.4, dist = Math.hypot(2.3 + 2.4, 3) * 100, src = [X, -0.12, 0];
  for (let i = 1; i <= 4; i++) s.label(`${i * 100} m`, on(() => up([-W / 2 + 0.2, -i, D / 2])), { side: 'right', plain: true }); s.anchor('target', on(() => up([2.3, -2.9, 0.35]))); s.anchor('surface', on(() => up([-1.35, 0.02, 0.5]))); s.anchor('fade', on(() => up([-2.2, -1.5, 0.3])));
  const ping = () => { time = 0; };
  return {
    root, ping,
    update(dt, t) {
      const q = p.signal, S = REACH[q]; boat.position.y = 0.006 * Math.sin(t * 1.3); sub.position.y = -3 + 0.03 * Math.sin(t * 0.5); sub.spin?.(t * 3); time += dt * 0.2; if (time > 0.92) time = 0; const snd = q === 'sound';
      const r = time * 15, back2 = (time - dist / 1500) * 15; shells.forEach((m, i) => { const R = r - i * 0.22; m.visible = snd && R > 0.05 && R < 2.8; m.position.set(...src); m.scale.setScalar(Math.max(0.01, R)); arcs[i].visible = m.visible; arcs[i].position.set(X, -0.12, D / 2 * 0); arcs[i].scale.setScalar(Math.max(0.01, R)); ahead[i].visible = snd && R >= 2.6 && R < 5.6; ahead[i].position.set(...src); ahead[i].scale.setScalar(Math.max(0.01, R)); }); backS.forEach((m, i) => { const R = back2 - i * 0.22; m.visible = snd && R > 0.05 && R < 5.7; m.position.set(2.3, -2.95, 0.2); m.scale.setScalar(Math.max(0.01, R)); });
      cone.visible = q === 'light'; const radio = q === 'radio'; for (let i = 0; i < 26; i++) { if (!radio) { dash.hide(i); continue; } const u = (i / 26 + t * 0.5) % 1, a = [X + 0.18, 0.62, 0.05], b = [-1.35, 0.03, 0.5], c = [0.1, 1.25, 0.9]; const [A, B, k] = u < 0.5 ? [a, b, u * 2] : [b, c, u * 2 - 1]; dash.at(i, A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, u < 0.5 ? 1 : 0.75); } dash.done(); splash.forEach((m, i) => { m.visible = radio; const k = 0.5 + ((t * 0.7 + i / 3) % 1); m.scale.setScalar(k); });
      if ((tick += dt) < 0.1) return; tick = 0; const lose = q === 'radio' ? 0.011 : q === 'light' ? 280 : 22000; s.read('a', S.name + (snd ? ', 1500 m/s' : q === 'light' ? ', 225,000 km/s in water' : ', 3 cm long in air')); s.read('b', snd ? `Submarine and back: ${fmt((2 * dist) / 1500, 2)} s` : 'No echo'); s.read('c', snd ? `Submarine at ${fmt(dist)} m` : 'Not found this way'); s.read('d', `A thousandth is left after ${lose < 1 ? '1 cm' : lose < 1000 ? `${fmt(lose)} m` : `${fmt(lose / 1000)} km`}`); s.read('e', snd ? (time < dist / 1500 ? 'The sound spreads through the water' : time < (2 * dist) / 1500 ? 'The echo is on its way back' : 'The echo has arrived') : q === 'light' ? 'The water swallows the light' : 'The beam bounces off the surface');
    },
    chart(ctx, w, h, c) {
      const rows = [['radio', 'radar', 0.011, c.warn], ['light', 'light', 280, c.good], ['sound', 'sound', 22000, c.accent]], X2 = 64, W2 = w - 160, k = (m) => X2 + ((Math.log10(m) + 3) / 8) * W2; for (let e = -2; e <= 5; e++) { ctx.strokeStyle = c.rule; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(k(10 ** e), 14); ctx.lineTo(k(10 ** e), h - 26); ctx.stroke(); ctx.globalAlpha = 1; if (e % 2 === 0 || e === 5 || e === 3) label(ctx, ['1 cm', '', '1 m', '', '100 m', '1 km', '10 km', '100 km'][e + 2], k(10 ** e), h - 12, { color: c.muted, size: 11, align: 'center' }); }
      rows.forEach(([id, name, m, col], i) => { const y = 24 + i * ((h - 52) / 3), on2 = p.signal === id; ctx.globalAlpha = on2 ? 1 : 0.4; ctx.fillStyle = col; ctx.fillRect(X2, y, k(m) - X2, 15); ctx.globalAlpha = 1; label(ctx, name, X2 - 8, y + 12, { color: c.ink, size: 12, align: 'right' }); label(ctx, m < 1 ? '1 cm' : m < 1000 ? `${m} m` : `${m / 1000} km`, k(m) + 6, y + 12, { color: c.ink, size: 12 }); }); label(ctx, 'how far it gets in sea water until a thousandth is left', w - 14, 10, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
