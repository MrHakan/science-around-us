// Heat out, heat in. Four scenes: a camp fire with a heat balance (heat, oxygen, fuel), a pan of
// burning oil in cross-section, a hand warmer that rusts iron powder, and the energy hill.
import { fmt, clamp } from '../kit.js';
import { ATOM, flame, cup, table, thermometer } from '../sim/props.js';

export default {
  id: 'reaction-energy',
  label: 'A small camp fire of logs, with a triangle of three bars beside it: heat, oxygen and fuel',
  shadow: 7,
  views: {
    home: { from: [1.2, 3, 8.9], at: [-0.15, 1.35, 0] },
    wood: { from: [2.8, 2.2, 5], at: [1.3, 0.95, 0] },
    pan: { from: [0.6, 4.2, 10.5], at: [0, 1.9, 0], tall: true },
    oil: { from: [0.4, 1.9, 5.4], at: [0, 1.05, 0] },
    packet: { from: [1, 4.6, 8.6], at: [0, 1, 0] },
    grains: { from: [0.4, 2.6, 4.2], at: [-0.2, 0.75, 0.3] },
    hill: { from: [1, 3, 10.5], at: [0, 1.7, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'fire', options: [{ value: 'fire', label: 'Wood fire', view: 'home' }, { value: 'oil', label: 'Burning oil', view: 'pan' }, { value: 'warmer', label: 'Hand warmer', view: 'packet' }, { value: 'hill', label: 'Energy hill', view: 'hill' }] },
    oxygen: { label: 'Oxygen in the air', min: 0, max: 30, step: 1, value: 21, unit: '%', hint: 'Ordinary air holds 21 % oxygen.', when: (p) => p.mode === 'fire' },
    flow: { label: 'Show the heat loop', value: false, when: (p) => p.mode === 'fire' },
    pan: { label: 'Oil temperature', min: 20, max: 420, step: 5, value: 410, unit: '°C', hint: 'Corn oil catches fire by itself at about 390 °C.', when: (p) => p.mode === 'oil' },
    kind: { label: 'Type', value: 'iron', options: [{ value: 'iron', label: 'Iron powder' }, { value: 'gel', label: 'Click pack' }], when: (p) => p.mode === 'warmer' },
    air: { label: 'Let the air in', value: true, when: (p) => p.mode === 'warmer' && p.kind === 'iron' },
    way: { label: 'Reaction', value: 'out', options: [{ value: 'out', label: 'Gives out heat' }, { value: 'in', label: 'Takes in heat' }], when: (p) => p.mode === 'hill' },
    push: { label: 'Starting push', min: 0, max: 100, step: 1, value: 70, unit: '%', when: (p) => p.mode === 'hill' },
  },
  actions: { light: { label: 'Light it', primary: true }, water: 'Pour water', lid: 'Put a lid on', click: 'Click the pack', shove: 'Push', reset: 'Start again' },
  readouts: { a: { fire: 'The fire', oil: 'The pan', warmer: 'The packet', hill: 'Now' }, b: { fire: 'The wood', oil: 'The oil', warmer: 'Temperature', hill: 'Around it' }, c: { fire: 'Heat', oil: 'The hob', warmer: 'Heat', hill: 'Energy' }, d: { fire: 'Water', oil: 'Water', warmer: 'Time', hill: 'The hill' } },
  notes: {
    flame: { title: 'Flames', text: 'Hot wood gives off gases. Those gases burn, and that is the flame you see.' },
    triangle: { title: 'Three things at once', text: 'A bar falls out when its part is missing. With any bar gone, the fire dies.' },
    oil: { title: 'Hot oil', text: 'Lighter than water and far hotter than boiling water. Both facts matter here.' },
    packet: { title: 'Inside the packet', text: 'Iron powder, a little salt and water, and charcoal. The cover lets air in slowly.' },
    ball: { title: 'The atoms', text: 'The height of the ball stands for the energy held by the bonds between the atoms.' },
    top: { title: 'Activation energy', text: 'The push needed to loosen the first bonds. A match gives it to one small spot.' },
  },
  anchors: ['wood', 'loopUp', 'loopDown', 'steam', 'drop', 'burst', 'pan', 'grain', 'air', 'thermo', 'crystals', 'gain', 'cup'],

  build(s) {
    const { p } = s;
    const scenes = { fire: woodFire(s), oil: oilPan(s), warmer: warmer(s), hill: hill(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); return scenes[m]; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, kind: () => scenes.warmer.start(), air: (v) => { if (!v) scenes.warmer.start(); }, way: () => scenes.hill.start(), pan: (v) => scenes.oil.heat(v), push: () => scenes.hill.start() },
      act: {
        light() { if (p.mode === 'oil') { s.set('pan', 410); scenes.oil.start(); } else go('fire').light(); },
        water() { (p.mode === 'oil' ? scenes.oil : go('fire')).water(); },
        lid() { go('oil').lid(); }, click() { s.set('kind', 'gel'); go('warmer').click(); }, shove() { go('hill').shove(); }, reset() { scenes[p.mode].reset(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const floor = (s, root, y = -0.01) => s.add(s.ground(y), undefined, undefined, undefined, root);

// Puffs of steam or smoke: a small pool of pale balls that rise, grow and vanish; their rims fade, so they look soft.
function puffs(s, root, n, name) {
  const m = s.many('ball', n, name, { r: 0.2, opacity: 0.42, cast: false }), P = Array.from({ length: n }, () => ({ on: 0 })), T = s.TSL; root.add(m.mesh);
  m.mesh.material = m.mesh.material.clone(); m.mesh.material.depthWrite = false; m.mesh.material.opacityNode = T.pow(T.abs(T.normalView.z), 1.8).mul(0.62);
  let next = 0;
  return {
    emit(x, y, z, vx, vy, vz, k = 1, life = 1.6) { Object.assign(P[next = (next + 1) % n], { on: life, life, x, y, z, vx, vy, vz, k }); },
    clear() { for (const q of P) q.on = 0; },
    update(dt) { P.forEach((q, i) => { if (q.on > 0) { q.on -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 1 - dt * 0.7; const u = 1 - q.on / q.life; m.at(i, q.x, q.y, q.z, q.k * (0.5 + u * 1.6) * Math.min(1, (1 - u) * 3)); } else m.hide(i); }); m.done(); },
  };
}

// ---------- 1. a wood fire ----------

function woodFire(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(8), X = 1.3;
  floor(s, root); fireplace(s, root, X);
  const wood = timber(s), { heat, bark, ends } = wood;
  for (const [y, z, r, n] of [[0.28, 0.5, 0, 0], [0.28, -0.5, 0, 1], [0.72, 0, 1, 2], [0.72, 0, 2, 5], [1.11, 0.36, 0, 3], [1.11, -0.36, 0, 4]]) { const L = wood.log(n * 1.7); L.position.set(X + (r === 1 ? 0.55 : r ? -0.6 : 0), y, z); L.rotation.y = r ? 1.7 - r * 0.2 : 0.12 * (n - 2); root.add(L); }
  // Embers under the logs: they glow by the heat of the wood.
  const coals = s.many(new s.THREE.DodecahedronGeometry(1, 0), 150, 'white', { flat: true, rough: 0.95 }), CL = Array.from({ length: 150 }, (_, i) => { const a = rand() * 6.283, q = Math.sqrt(rand()), k = rand.range(0.05, 0.12); coals.at(i, X + Math.cos(a) * q * 1.2, 0.04 + (1 - q) * 0.12, Math.sin(a) * q * 0.85, k); return [rand(), rand() * 6]; }), tint = new s.THREE.Color(); coals.done(); root.add(coals.mesh);
  const flames = Array.from({ length: 9 }, (_, i) => { const f = flame(s, { size: 1.3 + (i % 3) * 0.35 }); f.position.set(X - 0.8 + (i % 5) * 0.4, 0.8 + (i % 2) * 0.35, ((i % 3) - 1) * 0.42); root.add(f); return f; });
  // The fire triangle: three loose bars that drop when their part is missing.
  const C = [[-3.6, 0.35], [-1.3, 0.35], [-2.45, 2.35]], bars = [['oxygen', 0, 1, 'cold'], ['fuel', 1, 2, 'wood'], ['heat', 2, 0, 'hot']].map(([name, i, j, col]) => {
    const [x0, y0] = C[i], [x1, y1] = C[j], g = s.group(s.capsule(0.11, Math.hypot(x1 - x0, y1 - y0) - 0.5, col)); g.children[0].material = g.children[0].material.clone();
    g.home = [(x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2]; g.fall = 0; g.name = name; root.add(g);
    g.tag = s.label(name, () => root.visible && [g.position.x + (name === 'heat' ? -0.12 : 0.12), g.position.y + 0.1, 0.1], { side: name === 'heat' ? 'left' : name === 'fuel' ? 'right' : 'bottom', tone: name === 'heat' ? 'hot' : name === 'oxygen' ? 'cold' : 'ink' });
    return g;
  });
  const steam = puffs(s, root, 90, 'foam'), drops = s.many('ball', 110, 'water', { r: 0.055 }); root.add(drops.mesh);
  const D = Array.from({ length: 110 }, () => ({ x: rand.range(-1, 1), z: rand.range(-0.6, 0.6), d: rand() * 1.5 }));
  const pail = s.group(s.lathe([[0, 0.03], [0.31, 0.03], [0.33, 0], [0.35, 0.02], [0.36, 0.1], [0.4, 0.34], [0.415, 0.36], [0.41, 0.38], [0.45, 0.6], [0.475, 0.62], [0.455, 0.64], [0.43, 0.6], [0.33, 0.05], [0, 0.05]], 'zinc'), s.ring(0.46, 0.014, 'iron', { arc: Math.PI, at: [0, 0.6, 0], rot: [0.5, 0, 0] }), s.cyl(0.035, 0.2, 'wood', { at: [0, 1.0, 0.22], rot: [0, 0, Math.PI / 2] })); root.add(pail);
  const up = s.arrow('orange', { r: 0.06 }), down = s.arrow('hot', { r: 0.06 }); root.add(up, down);
  // Surface temperature T of the wood (°C), fuel F, water on the wood W (litres). One second here is ten real ones.
  let T = 640, F = 1, W = 0, pour = -1, made = 0, clock = 1, burning = 1;
  s.anchor('flame', () => root.visible && [X + 0.3, 1.7, 0.4]); s.anchor('triangle', () => root.visible && [-2.45, 0.42, 0.1]); s.anchor('wood', () => root.visible && [X + 0.75, 1.18, 0.57]);
  s.anchor('loopUp', () => root.visible && [X + 0.55, 1.75, 0.75]); s.anchor('loopDown', () => root.visible && [X - 0.5, 1.6, 0.75]);
  s.label('burnable gas', () => root.visible && up.visible && up.tip, { side: 'right', tone: 'warn' }); s.label('heat', () => root.visible && down.visible && [X - 0.45, 1.95, 0.8], { side: 'left', tone: 'hot' });
  s.anchor('steam', () => root.visible && [X + 0.3, 2.3, 0.4]);
  const start = () => { T = 640; F = 1; W = 0; pour = -1; made = 0; steam.clear(); };
  return {
    root, start, light() { if (F < 0.1) F = 1; W = 0; pour = -1; made = 0; T = Math.max(T, 640); }, water() { pour = 0; made = 0; }, reset() { s.set('oxygen', 21); s.set('flow', false); start(); },
    update(dt, t) {
      if (pour >= 0) { pour += dt; if (pour > 0.5 && pour < 2.1) W += dt * 1.0; if (pour > 3) pour = -1; }
      // Steam pushes some of the air away, so the flame gets less oxygen as well.
      const boil = T > 101 ? Math.min(W / Math.max(dt, 1e-3), 0.55 * Math.min(1, W * 3)) : 0; W -= boil * dt; made += boil * dt;
      const o2 = clamp((p.oxygen * (1 - 0.5 * clamp(boil * 2, 0, 1)) - 10) / 11, 0, 1.7), gas = clamp((T - 270) / 150, 0, 1), r = gas * o2 * clamp(F * 6, 0, 1);
      // Heat from the flames − heat lost to the air − 2.6 MJ for every litre warmed and boiled away (3 kJ per °C of hot wood).
      T = clamp(T + (150 * r - 0.2 * (T - 20) - boil * 870) * dt, 20, 860); F = Math.max(0.02, F - r * dt * 0.006);
      burning += (r - burning) * Math.min(1, dt * 5);
      const lit = burning > 0.06;
      flames.forEach((f, i) => f.flicker(t + i * 1.3, lit ? clamp(burning, 0, 1.4) * 0.85 : 0));
      const hot = clamp((T - 250) / 450, 0, 1); heat.value = hot; bark.color.copy(s.tone('bark')).lerp(s.tone('black'), 0.35 + 0.5 * hot); ends.color.setScalar(0.62 - 0.34 * hot); ends.emissiveIntensity = hot * (0.4 + 0.08 * Math.sin(t * 2.3));
      CL.forEach(([d, a], i) => { const g = clamp(hot * 1.5 - d * 0.7, 0, 1) * (0.8 + 0.2 * Math.sin(t * 1.7 + a)); coals.tint(i, tint.setRGB(0.035 + 1.5 * g, 0.03 + 0.42 * g * g, 0.028 + 0.06 * g * g)); });
      const have = { heat: T > 270, oxygen: p.oxygen >= 16, fuel: F > 0.05 };
      for (const b of bars) { b.fall += ((have[b.name] ? 0 : 1) - b.fall) * Math.min(1, dt * 4); const [x, y, a] = b.home; b.position.set(x + (b.name === 'heat' ? -0.35 : b.name === 'fuel' ? 0.35 : 0) * b.fall, y + (0.12 - y) * b.fall, 0.55 * b.fall); b.rotation.z = a + (Math.PI / 2 * Math.sign(a || 1) - a) * b.fall * (b.name === 'oxygen' ? 0 : 1); b.children[0].material.color.copy(s.tone(b.name === 'oxygen' ? 'cold' : b.name === 'heat' ? 'hot' : 'wood')).lerp(s.tone('faint'), b.fall * 0.7); }
      pail.visible = pour >= 0; pail.position.set(X + 1.5, 3.1, 0); pail.rotation.z = clamp(pour * 3, 0, 1.9);
      D.forEach((d, i) => { const u = pour - 0.45 - d.d, y = 3.1 - 2.6 * u * u * 2; if (pour >= 0 && u > 0 && y > 0.9) drops.at(i, X + 0.95 + (d.x * 0.9 - 0.95) * Math.min(1, u * 1.6), y, d.z * Math.min(1, u * 2)); else drops.hide(i); }); drops.done();
      if (boil > 0.05) for (let k = 0; k < 2; k++) if (rand() < dt * 32) steam.emit(X + rand.range(-1, 1), rand.range(0.9, 1.4), rand.range(-0.6, 0.6), rand.range(-0.5, 0.5), rand.range(1, 2.1), rand.range(-0.2, 0.3), rand.range(0.8, 1.7), 2.2);
      steam.update(dt);
      const show = p.flow && lit, beat = 0.12 * Math.sin(t * 3); up.visible = down.visible = false;
      if (show) { up.set([X + 0.5, 1.15, 0.72], [X + 0.6, 2.05 + beat, 0.75]); down.set([X - 0.5, 2.25 - beat, 0.75], [X - 0.45, 1.35, 0.72]); }
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', lit ? 'Burning' : !have.oxygen ? 'Out: too little oxygen' : !have.fuel ? 'Out: no fuel' : 'Out: too cool to give off gas'); s.read('b', `${fmt(T, 0)} °C at the surface`); s.read('c', lit ? `About ${fmt(45 * burning, 0)} kW` : 'None'); s.read('d', made > 0.05 ? `${fmt(made, 1)} litres became ${fmt(made * 1700, 0)} litres of steam` : W > 0.05 ? 'The wood is wet' : 'None: the wood is dry');
    },
  };
}

/** Trampled earth in the grass, with a ring of field stones. */
function fireplace(s, root, X) {
  const { THREE } = s, r = s.rng(4), g = s.group(); g.position.x = X; g.scale.z = 0.84; root.add(g);
  g.add(s.lathe([[2.72, -0.01], [2.4, 0.02], [1.9, 0.03], [0.001, 0.03]], 'grass', { seg: 64, side: undefined }), s.lathe([[1.85, 0.034], [1.5, 0.045], [0.001, 0.05]], 'soil', { seg: 48, side: undefined }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + r.range(-0.08, 0.08), k = r.range(0.21, 0.29), m = s.blob(k, 'stone', { seg: 4, seed: i * 3 + 1, bump: 0.24, squash: [1.15, 0.8, 1.15], tex: 'stone', texSize: 1.2 }); m.position.set(Math.cos(a) * 1.72, k * 0.55, Math.sin(a) * 1.68); m.rotation.y = r() * 6; g.add(m); }
  const blades = s.many(new THREE.ConeGeometry(0.016, 1, 4).translate(0, 0.5, 0), 420, 'leaf', { side: 'double', cast: false }), q = new THREE.Quaternion(), e = new THREE.Euler(), c = s.tone('leaf'), hay = s.tone('grass'); g.add(blades.mesh);
  for (let i = 0; i < 420; i++) { const n = Math.floor(i / 7), a = n * 2.4, d = 2.08 + ((n * 7) % 10) * 0.055, h = r.range(0.1, 0.24); blades.turn(i, Math.cos(a) * d + r.range(-0.05, 0.05), 0.01, Math.sin(a) * d + r.range(-0.05, 0.05), [1, h, 1], q.setFromEuler(e.set(r.range(-0.5, 0.5), 0, r.range(-0.5, 0.5)))).tint(i, c.clone().lerp(hay, r())); } blades.done();
}
/** Logs along x, 0.46 thick and 2.3 long, with furrowed bark and year rings. All share two materials; heat.value lets the cracks glow. */
function timber(s) {
  const { THREE } = s, T = s.TSL, N = 60, L = 22, heat = T.uniform(0), bark = s.mat('bark', {}, 'x').clone();
  { const n = T.abs(T.mx_noise_float(T.positionLocal.mul(T.vec3(3.6, 12, 12)))), wave = T.mx_noise_float(T.positionLocal.mul(1.9).add(T.time.mul(0.35))).mul(0.9).add(0.55); bark.emissiveNode = T.color('#ff5a12').mul(T.smoothstep(0.08, 0.0, n)).mul(T.smoothstep(0.3, 1.0, wave)).mul(heat).mul(1.2); }
  const rings = s.paint(160, 160, (ctx) => { ctx.fillStyle = '#d6ae7c'; ctx.fillRect(0, 0, 160, 160); ctx.strokeStyle = 'rgba(116,74,38,.65)'; for (let r = 4; r < 80; r += 5 + 2 * Math.sin(r)) { ctx.beginPath(); for (let k = 0; k <= 60; k++) { const a = (k / 60) * 6.2832, q = r * (1 + 0.04 * Math.sin(a * 3 + 1)); ctx.lineTo(80 + Math.cos(a) * q, 80 + Math.sin(a) * q); } ctx.lineWidth = 1.5; ctx.stroke(); } ctx.lineWidth = 2; for (const a of [0.5, 2.4, 4.3]) { ctx.beginPath(); ctx.moveTo(80, 80); ctx.lineTo(80 + Math.cos(a) * 66, 80 + Math.sin(a) * 66); ctx.stroke(); } });
  const face = new THREE.CircleGeometry(0.222, 32), first = s.textured(face, rings, { rough: 0.85 }), ends = first.material; ends.emissive = new THREE.Color('#ff5a14'); ends.emissiveMap = rings; ends.emissiveIntensity = 0;
  return { heat, bark, ends, log(seed) {
    const P = [], I = []; for (let i = 0; i <= L; i++) for (let j = 0; j < N; j++) { const x = (i / L - 0.5) * 2.3, a = (j / N) * 6.2832, r = 0.222 + 0.012 * Math.sin(a * 3 + x + seed) + 0.009 * Math.sin(a * 11 + Math.sin(x * 4 + seed) * 1.5) + 0.004 * Math.sin(a * 23 + x * 8) - Math.max(0, Math.abs(x) - 1.12) * 0.4; P.push(x, Math.sin(a) * r, Math.cos(a) * r); if (i < L) { const k = i * N + j, n = i * N + (j + 1) % N; I.push(k, k + N, n, n, k + N, n + N); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, bark); m.castShadow = m.receiveShadow = true;
    return s.group(m, ...[-1, 1].map((k) => { const f = new THREE.Mesh(face, ends); f.position.x = k * 1.146; f.rotation.set(0, k * Math.PI / 2, 0); f.receiveShadow = true; return f; }));
  } };
}
/** Turned body with a piece cut out: closes both cut faces. Angles run from +z towards +x. */
function carved(s, profile, name, from, arc, opts) {
  const body = s.lathe(profile, name, { from, arc, seg: 72, ...opts });
  return s.group(body, ...[from, from + arc].map((a) => s.extrude(profile, 0.004, name, { ...opts, rot: [0, a - Math.PI / 2, 0] })));
}

// ---------- 2. burning oil ----------

function oilPan(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(21), R = 1.7, OIL = 0.72, Y = 0.5;
  // Seen cut open: the front third of the pan is left away.
  floor(s, root, -2.2); kitchenUnit(s, root);
  const coil = s.ring(0.95, 0.05, 'hot', { rot: [Math.PI / 2, 0, 0], at: [0, 0.35, 0], glow: 0.7 }); coil.material = coil.material.clone(); root.add(coil);
  for (const r of [0.38, 0.57, 0.76]) { const m = s.ring(r, 0.05, 'hot', { rot: [Math.PI / 2, 0, 0], at: [0, 0.35, 0] }); m.material = coil.material; root.add(m); }
  root.add(s.ring(1.08, 0.045, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.31, 0] }), s.disc(1.06, '#2a2a2c', { at: [0, 0.295, 0] }));
  root.add(carved(s, [[0.001, Y - 0.08], [R - 0.1, Y - 0.08], [R - 0.01, Y - 0.05], [R + 0.04, Y + 0.05], [R + 0.17, Y + 1.08], [R + 0.24, Y + 1.15], [R + 0.22, Y + 1.19], [R + 0.13, Y + 1.17], [R + 0.07, Y + 1.07], [R - 0.05, Y + 0.12], [R - 0.13, Y + 0.02], [0.001, Y]].map(([x, y]) => [x, y]), 'iron', Math.PI * 0.28, Math.PI * 1.44));
  // Handle: an iron strap on two rivets, then a turned wooden grip with a ring to hang it up.
  root.add(s.loft([{ at: [-R - 0.1, Y + 0.72, -0.2], r: [0.2, 0.05] }, { at: [-R - 0.26, Y + 0.88, -0.2], r: [0.13, 0.05] }, { at: [-R - 0.62, Y + 0.98, -0.2], r: [0.075, 0.06] }], 'iron'), s.loft([{ at: [-R - 0.56, Y + 0.97, -0.2], r: 0.085 }, { at: [-R - 0.72, Y + 1.0, -0.2], r: 0.115 }, { at: [-R - 1.2, Y + 1.05, -0.2], r: 0.1 }, { at: [-R - 1.75, Y + 1.1, -0.2], r: 0.13 }, { at: [-R - 1.95, Y + 1.12, -0.2], r: 0.1 }], 'darkwood'), s.ring(0.085, 0.02, 'iron', { at: [-R - 2.03, Y + 1.13, -0.2], rot: [Math.PI / 2, 0, 0] }));
  const oil = s.lathe([[0.001, Y + 0.005], [R - 0.14, Y + 0.02], [R - 0.06, Y + 0.12], [R + 0.02, Y + OIL + 0.02], [R - 0.05, Y + OIL], [0.001, Y + OIL]], 'yellow', { opacity: 0.36, rough: 0.12, cast: false, side: undefined, seg: 72 }); oil.renderOrder = 3; root.add(oil);
  const flames = Array.from({ length: 13 }, (_, i) => { const f = flame(s, { size: 1.5 + (i % 3) * 0.4 }), a = i * 2.4, r = 0.36 * Math.sqrt(i); f.position.set(Math.cos(a) * r, Y + OIL - 0.05, Math.sin(a) * r); root.add(f); return f; });
  const N = 170, drops = s.many('ball', N, 'yellow', { r: 0.06, cast: false }), big = Array.from({ length: 16 }, (_, i) => { const f = flame(s, { size: 2.6 }); root.add(f); return f; }), fire = s.tone('orange'), gold = s.tone('yellow'); root.add(drops.mesh);
  const D = Array.from({ length: N }, () => ({ on: false })), water = s.many('ball', 40, '#1f74d6', { r: 0.1, rough: 0.2 }), Q = Array.from({ length: 40 }, () => [rand.gauss() * 0.16, rand() * 0.45, rand.gauss() * 0.16]); root.add(water.mesh);
  const bubble = s.blob(1, 'foam', { opacity: 0.55, bump: 0.12, cast: false }); bubble.renderOrder = 2; root.add(bubble);
  const mug = cup(s, { r: 0.34, h: 0.55, name: 'white', drink: 'water' }); root.add(mug);
  const lid = s.group(s.lathe([[R + 0.2, -0.06], [R + 0.27, 0], [R + 0.27, 0.05], [R + 0.18, 0.07], [1.2, 0.24], [0.6, 0.33], [0.001, 0.36]], 'steel', { rough: 0.3, seg: 72 }), s.lathe([[0.07, 0.34], [0.07, 0.44], [0.19, 0.5], [0.2, 0.58], [0.001, 0.61]], 'black', { rough: 0.4 })); root.add(lid);
  const steam = puffs(s, root, 60, 'foam');
  s.anchor('oil', () => root.visible && [1.05, Y + OIL * 0.55, 1.1]); s.anchor('pan', () => root.visible && [0.7, Y + OIL + 0.1, 0.9]); s.anchor('cup', () => root.visible && [0.55, 3.45, 0.1]);
  s.anchor('drop', () => root.visible && (tw >= 0 ? [0.1, Math.max(Y + 0.15, wy), 0.1] : [0, Y + 0.12, 0.3])); s.anchor('burst', () => root.visible && [0.6, 2.6, 0.4]);
  let T = 410, lit = 1, tw = -1, cover = 0, lidOn = false, boom = 0, flash = 0, wy = 3.3, clock = 1, still = false;
  const start = () => { T = p.pan; lit = T >= 390 ? 1 : 0; tw = -1; lidOn = false; cover = 0; boom = 0; flash = 0; still = false; for (const d of D) d.on = false; steam.clear(); };
  return {
    root, start, heat(v) { T = v; if (tw < 0 && !lidOn) lit = v >= 390 ? 1 : lit; }, lid() { lidOn = true; tw = -1; flash = 0; for (const d of D) d.on = false; }, reset() { s.set('pan', 410); start(); },
    water() { if (lidOn) start(); tw = 0; flash = 0; still = false; for (const d of D) d.on = false; },
    update(dt, t) {
      const Tw = lidOn && cover > 0.95 ? (T = Math.max(20, T - dt * 14)) : p.pan; if (!lidOn) T = Tw;
      if (!lidOn && T >= 390) lit = Math.min(1, lit + dt); if (T < 300) lit = Math.max(0, lit - dt);
      cover += ((lidOn ? 1 : 0) - cover) * Math.min(1, dt * 2.2); if (cover > 0.93) lit = Math.max(0, lit - dt * 1.4);
      lid.visible = cover > 0.01; lid.position.set((1 - cover) * 3.4, Y + 1.2 + (1 - cover) * 1.6, 0); lid.rotation.z = (1 - cover) * -0.5;
      // Water: falls (heavier than oil), sinks to the bottom, and there boils in a flash if the pan is above 100 °C.
      let sink = 0;
      if (tw >= 0) {
        tw += dt; const fall = 3.3 - Math.max(0, tw - 0.5) ** 2 * 7, surface = Y + OIL; wy = fall > surface ? fall : Math.max(Y + 0.1, surface - (tw - 0.5 - Math.sqrt((3.3 - surface) / 7)) * 0.75);
        sink = fall > surface ? 0 : 1; if (wy <= Y + 0.12 && !flash) { if (T > 104) flash = 0.0001; else still = true; }
      }
      const wet = tw >= 0.35 && (!flash || flash < 0.16);
      for (let i = 0; i < 40; i++) { if (wet) { const [x, y, z] = Q[i], k = still ? 3 : 1 + sink * 0.8; water.at(i, x * k, still ? Y + 0.07 + y * 0.12 : wy + y * (1 - sink * 0.6), z * k); } else water.hide(i); } water.done();
      mug.visible = tw >= 0 && tw < 1.6; mug.position.set(0.5, 3.15, 0); mug.rotation.z = clamp(tw * 4, 0, 1.9);
      const power = clamp((T - 100) / 300, 0.15, 1);
      if (flash) {
        const was = flash; flash += dt;
        if (was < 0.28 && flash >= 0.28) D.forEach((d) => { const a = rand() * 6.283, v = rand.range(0.4, 2.1) * power; Object.assign(d, { on: true, x: Math.cos(a) * rand() * 0.9, y: Y + OIL, z: Math.sin(a) * rand() * 0.9, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand.range(2.2, 6.6) * power }); });
        if (flash > 0.25 && flash < 1.5 && rand() < dt * 45) steam.emit(rand.range(-0.6, 0.6), Y + OIL + 0.2, rand.range(-0.5, 0.5), rand.range(-0.9, 0.9), rand.range(2, 4) * power, rand.range(-0.5, 0.5), 1.6, 1.8);
      }
      steam.update(dt);
      const grow = flash ? clamp(flash / 0.3, 0, 1) : 0, burst = flash ? clamp((flash - 0.26) * 5, 0, 1) : 0;
      bubble.visible = flash > 0 && burst < 1; bubble.scale.set(0.08 + grow * 1.3, 0.06 + grow * 0.75, 0.08 + grow * 1.3); bubble.position.y = Y + 0.05 + grow * 0.6;
      let aloft = 0;
      D.forEach((d, i) => { if (!d.on) { drops.hide(i); return; } d.vy -= 5.2 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const land = Math.abs(d.x) < 2.6 && d.z < 1.95 ? 0.32 : 0.14; if (d.y < land) { d.y = land; d.vx = d.vz = d.vy = 0; } else aloft += 1; drops.at(i, d.x, d.y, d.z, 1); drops.tint(i, lit > 0.3 && d.y > 0.9 ? fire : gold); }); drops.done();
      boom += ((lit > 0.3 && aloft > 20 ? 1 : 0) - boom) * Math.min(1, dt * (aloft > 20 ? 6 : 1.6));
      big.forEach((f, i) => { const d = D[i * 10]; if (d.on) f.position.set(d.x * 0.8, Math.max(Y + OIL, d.y - 0.6), d.z * 0.8); f.flicker(t + i * 0.9, d.on ? boom * 0.95 : 0); });
      flames.forEach((f, i) => f.flicker(t * 1.1 + i * 1.9, lit * (1 - 0.3 * cover)));
      coil.material.emissiveIntensity = lidOn ? 0 : 0.7; coil.material.color.copy(s.tone(lidOn ? 'iron' : 'hot'));
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', lidOn ? (lit > 0.05 ? 'The lid shuts out the air' : T > 300 ? 'Out, but it would flare up again' : 'Out and cooling') : flash && boom > 0.2 ? 'Fireball' : still ? 'The water lies under the oil' : lit > 0.5 ? 'Burning' : T > 230 ? 'Smoking: turn the heat off' : 'Not burning'); s.read('b', `${fmt(T, 0)} °C`); s.read('c', lidOn ? 'Off' : 'On'); s.read('d', flash ? '100 ml became about 170 litres of steam' : 'Boils at 100 °C');
    },
  };
}

/** Kitchen unit under the pan: worktop, cupboard doors, ceramic hob with two knobs. */
function kitchenUnit(s, root) {
  root.add(s.box(8.4, 0.24, 5, 'wood', { r: 0.05, at: [0, 0.02, 0] }), s.box(8.1, 2.1, 4.7, '#d9d3c4', { at: [0, -1.15, 0], r: 0.03 }), s.box(5.3, 0.1, 4.1, 'steel', { r: 0.04, at: [0, 0.18, 0] }), s.box(5.18, 0.1, 3.98, 'black', { r: 0.04, rough: 0.12, at: [0, 0.235, 0] }));
  for (const x of [-2.7, 0, 2.7]) root.add(s.box(2.56, 1.75, 0.08, '#e9e4d7', { r: 0.03, at: [x, -1.12, 2.38] }), s.box(2.1, 1.3, 0.02, '#ded8c9', { r: 0.01, at: [x, -1.12, 2.43] }), s.tube([[x - 0.35, -0.38, 2.42], [x - 0.33, -0.38, 2.52], [x + 0.33, -0.38, 2.52], [x + 0.35, -0.38, 2.42]], 0.025, 'steel', { seg: 24, tension: 0.1 }));
  for (const x of [1.7, 2.2]) root.add(s.cyl(0.17, 0.09, 'steel', { at: [x, 0.32, 1.65] }), s.box(0.05, 0.09, 0.3, 'iron', { at: [x, 0.39, 1.65], rot: [0, x, 0] }));
}

// ---------- 3. hand warmers ----------

/** Half a cushion, w × d, `up` high (negative: the lower half), from z0 to z1 (−1 … 1 across its depth). rise(x, z): its height. */
function cushion(s, w, d, up, z0 = -1, z1 = 1) {
  const { THREE } = s, nx = s.low ? 24 : 64, nz = s.low ? 12 : 36, rise = (x, z) => { const u = clamp((2 * x) / w, -1, 1), v = clamp((2 * z) / d, -1, 1), e = Math.sqrt((1 - u ** 6) * (1 - v ** 4)); return up * e * (1 + 0.05 * (1 - e) * (Math.sin(u * 21) + Math.sin(v * 17 + u * 3))); };
  const P = [], I = []; for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) { const c = (t) => -Math.cos(t * Math.PI), x = (c(j / nx) * w) / 2, z = ((z0 + (z1 - z0) * (z1 === 1 ? (c(i / nz) + 1) / 2 : 1 - Math.cos((i / nz) * Math.PI / 2))) * d) / 2; P.push(x, rise(x, z), z); if (i < nz && j < nx) { const k = i * (nx + 1) + j, n = k + nx + 1; if (up > 0) I.push(k, n, k + 1, k + 1, n, n + 1); else I.push(k, k + 1, n, k + 1, n + 1, n); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.rise = rise; return g;
}

function warmer(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17), W = 4.4, D = 2.7;
  // Iron: 13 g of powder. Rusting one gram frees 7.4 kJ. Air passing the cover limits it to about 2.7 W.
  floor(s, root, -1.5); root.add(table(s, { w: 8.4, d: 5, h: 0.16, name: 'planks', legs: 1.35 }), s.box(W + 0.9, 0.09, D + 0.8, 'cold', { r: 0.04, at: [0, 0.045, 0], tex: 'fabric' }));
  const iron = s.group(), gel = s.group(); root.add(iron, gel);
  // The pouch: a cloth cushion with a welded rim. The front half of its upper side is cut away.
  const SEAM = 0.2, CUT = -0.1, upper = cushion(s, W, D, 0.98, -1, CUT), cloth = { tex: 'fabric', side: 'double' };
  iron.add(s.mesh(upper, 'white', { ...cloth, at: [0, SEAM, 0] }), s.mesh(cushion(s, W, D, -0.11), 'white', { ...cloth, at: [0, SEAM, 0] }), s.tube(Array.from({ length: 41 }, (_, i) => { const x = Math.cos((1 - i / 40) * Math.PI) * W * 0.5, z = (CUT * D) / 2; return [x, SEAM + upper.rise(x, z), z]; }), 0.022, 'white', { seg: 90 }));
  for (const k of [-1, 1]) iron.add(s.box(W + 0.36, 0.035, 0.2, 'white', { ...cloth, r: 0.015, at: [0, SEAM, k * (D / 2 + 0.06)] }), s.box(0.2, 0.035, D + 0.3, 'white', { ...cloth, r: 0.015, at: [k * (W / 2 + 0.06), SEAM, 0] }));
  { const weld = s.many(new THREE.BoxGeometry(0.02, 0.012, 0.13), 150, 'grey', { cast: false }), quarter = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2); iron.add(weld.mesh); for (let i = 0; i < 150; i++) { const k = i % 2 ? 1 : -1, j = i >> 1; if (j < 47) weld.at(i, -W / 2 + (j / 46) * W, SEAM + 0.02, k * (D / 2 + 0.07)); else weld.turn(i, k * (W / 2 + 0.07), SEAM + 0.02, -D / 2 + ((j - 47) / 27) * D, 1, quarter); } weld.done(); }
  const holes = s.many(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12), 40, 'black', { cast: false }), hq = new THREE.Quaternion(), hn = new THREE.Vector3(); iron.add(holes.mesh); for (let i = 0; i < 40; i++) { const x = -1.85 + (i % 10) * 0.411, z = -1.02 + Math.floor(i / 10) * 0.25, e = 0.02, f = upper.rise; hn.set(f(x - e, z) - f(x + e, z), 2 * e, f(x, z - e) - f(x, z + e)).normalize(); holes.turn(i, x, SEAM + f(x, z) - 0.012, z, 1, hq.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hn)); } holes.done();
  const film = { opacity: 0.4, rough: 0.12, cast: false }, seal = s.group(s.mesh(cushion(s, W + 0.7, D + 0.5, 1.12), 'teal', { ...film, at: [0, SEAM, 0] }), s.box(0.22, 0.03, D + 0.62, 'teal', { opacity: 0.6, at: [W / 2 + 0.42, SEAM, 0] }), s.box(0.22, 0.03, D + 0.62, 'teal', { opacity: 0.6, at: [-W / 2 - 0.42, SEAM, 0] })); iron.add(seal); seal.children[0].renderOrder = 4;
  // Grains: two thirds iron, the rest charcoal and salt. Each one is dropped and comes to rest on those below it.
  const G = [], TRIES = s.low ? 300 : 640;
  for (let i = 0; i < TRIES; i++) {
    const kind = i % 6 < 4 ? 0 : i % 6 === 4 ? 1 : 2, k = rand.range(0.7, 1.35), r = 0.115 * k * (kind === 2 ? 0.55 : 1); let best = null;
    for (let tries = 0; tries < 6; tries++) { const x = rand.range(-W / 2 + 0.2, W / 2 - 0.2), z = rand.range(-D / 2 + 0.2, D / 2 - 0.2); let y = SEAM - 0.11 * Math.sqrt((1 - ((2 * x) / W) ** 6) * (1 - ((2 * z) / D) ** 4)) + r; for (const g of G) { const d2 = (g.x - x) ** 2 + (g.z - z) ** 2, m = (g.r + r) * 0.94; if (d2 < m * m) y = Math.max(y, g.y + Math.sqrt(m * m - d2)); } const room = SEAM + 0.86 * upper.rise(x, z) * (z > 0 ? 1 - 0.22 * z : 1) - r - y; if (!best || room > best.room) best = { x, y, z, room }; if (room > 0.25) break; }
    if (best.room < 0) continue;
    G.push({ ...best, k, r, kind, d: rand(), pulse: 0, open: true });
  }
  const N = G.length;
  // Only grains with nothing above them can be reached by the air.
  for (const g of G) g.open = !G.some((o) => o.y > g.y + 0.06 && (o.x - g.x) ** 2 + (o.z - g.z) ** 2 < (o.r * 0.9) ** 2);
  const TOP = G.filter((g) => g.open && !g.kind), SHOWN = TOP.reduce((a, g) => (Math.abs(g.x - 0.35) + Math.abs(g.z - 0.55) < Math.abs(a.x - 0.35) + Math.abs(a.z - 0.55) ? g : a));
  const grains = s.many(new THREE.IcosahedronGeometry(0.115, 1), N, 'iron', { rough: 0.5, flat: true }); iron.add(grains.mesh); G.forEach((g, i) => grains.at(i, g.x, g.y, g.z, g.k * (g.kind === 2 ? 0.55 : 1))); grains.done();
  const o2 = s.many('ball', 90, ATOM.O[0], { r: 0.062, rough: 0.5 }); iron.add(o2.mesh);
  const O = Array.from({ length: 45 }, () => ({ a: rand() * 6.283, d: rand() * 3 })), send = (o) => { o.to = TOP[rand.int(0, TOP.length - 1)]; o.from = [o.to.x + rand.range(-0.9, 0.9), rand.range(2.1, 3), o.to.z + rand.range(-0.3, 0.9)]; o.u = 0; }; O.forEach((o) => { send(o); o.u = rand(); });
  // Click pack: sodium acetate dissolved in its own crystal water, still liquid far below its melting point of 58 °C.
  const skin = { opacity: 0.3, rough: 0.1, cast: false }; gel.add(s.mesh(cushion(s, 4.7, 2.95, 0.54), 'violet', { ...skin, at: [0, 0.62, 0] }), s.mesh(cushion(s, 4.7, 2.95, -0.5), 'violet', { ...skin, cast: true, at: [0, 0.62, 0] }));
  for (const k of [-1, 1]) gel.add(s.box(4.9, 0.03, 0.14, 'violet', { opacity: 0.6, at: [0, 0.62, k * 1.52] }), s.box(0.14, 0.03, 3.18, 'violet', { opacity: 0.6, at: [k * 2.4, 0.62, 0] }));
  const disc = s.lathe([[0.001, 0.05], [0.05, 0.045], [0.08, 0.02], [0.11, 0.045], [0.15, 0.02], [0.18, 0.042], [0.25, 0.02], [0.25, 0], [0.001, 0.01]], 'steel', { at: [-1.3, 0.62, 0.2], rot: [0.3, 0, 0.2], rough: 0.2 }); gel.add(disc);
  const M = 420, needles = s.many(new THREE.ConeGeometry(0.035, 0.5, 5), M, 'white', { cast: false }); gel.add(needles.mesh);
  const K = Array.from({ length: M }, () => { const u = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(Math.cbrt(rand()) * 0.93), at = [u.x * 2.3, 0.62 + u.y * 0.42, u.z * 1.4], d = new THREE.Vector3(at[0] + 1.3, (at[1] - 0.62) * 1.5, at[2] - 0.2), r = d.length(); return { at, r, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize().add(new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.18)).normalize()), k: rand.range(0.6, 1.3) }; });
  const th = thermometer(s, { h: 2.5 }); th.position.set(3.15, 0, 0.3); root.add(th);
  s.anchor('packet', () => root.visible && iron.visible && [1.2, 0.8, 0.9]); s.anchor('grain', () => root.visible && [SHOWN.x, SHOWN.y + 0.1, SHOWN.z + 0.04]); s.anchor('air', () => { const o = O.find((q) => q.u > 0.15 && q.u < 0.6 && q.from[2] > -0.4) || O[0]; return root.visible && iron.visible && p.air && (held && held.u < 0.75 && held.u > 0.1 ? held : (held = o)).now; });
  s.anchor('thermo', () => root.visible && [3.15, 1.3, 0.4]); s.anchor('crystals', () => root.visible && gel.visible && [front > 0.5 ? Math.min(0.6, front - 1.6) : -1.3, 0.85, 0.5]);
  let held = null, T = 20, time = 0, rust = 0, front = 0, on = false, latent = 1, clock = 1;
  const start = () => { T = 20; time = 0; rust = 0; front = 0; on = false; latent = 1; iron.visible = p.kind === 'iron'; gel.visible = p.kind === 'gel'; };
  const grey = s.tone('iron'), red = s.tone('#a8512a'), coal = s.tone('black'), salt = s.tone('white'), glow = s.tone('orange'), mix = new THREE.Color();
  return {
    root, start, click() { start(); on = true; }, reset() { s.set('air', true); start(); },
    update(dt, t) {
      if (p.kind === 'iron') {
        seal.visible = !p.air;
        const h = dt * 900, power = p.air ? 2.7 * clamp((1 - rust) * 7, 0, 1) : 0; // one second here is a quarter of an hour
        for (let i = 0; i < 6; i++) T += ((power - 0.08 * (T - 20)) / 40) * (h / 6);
        rust = Math.min(1, rust + (power * h) / 96000); time += p.air ? h / 3600 : 0;
        O.forEach((o, i) => { if (p.air && power > 0.05) o.u += dt * 0.55; if (o.u >= 1) { o.to.pulse = 1; send(o); } const e = o.u, x = o.from[0] + (o.to.x - o.from[0]) * e + Math.sin(t * 3 + o.a) * 0.08 * (1 - e), y = o.from[1] + (o.to.y - o.from[1]) * e, z = o.from[2] + (o.to.z - o.from[2]) * e; o.now = [x, y, z]; if (p.air && power > 0.05) { const c = Math.cos(o.a + t) * 0.065, q = Math.sin(o.a + t) * 0.065; o2.at(i * 2, x + c, y, z + q).at(i * 2 + 1, x - c, y, z - q); } else o2.hide(i * 2).hide(i * 2 + 1); }); o2.done();
        G.forEach((g, i) => { g.pulse = Math.max(0, g.pulse - dt * 1.5); if (g.kind) mix.copy(g.kind === 1 ? coal : salt); else mix.copy(grey).lerp(red, clamp((rust * 1.25 - g.d) * 4 + 0.5 * (rust > 0.02), 0, 1) * clamp(rust * 6, 0, 1)); grains.tint(i, mix.lerp(glow, g.pulse * 0.8)); }); 
      } else {
        const h = dt * 90; // one second here is a minute and a half
        if (on) { front = Math.min(4.6, front + dt * 0.75); time += h / 60; }
        const share = on ? clamp(front / 3.6, 0, 1) : 0, goal = 54;
        if (on && latent > 0) { T += (goal * share + 20 * (1 - share) - T) * Math.min(1, dt * 1.6); latent -= (dt * 90 * 0.5 * (T - 20)) / 26000; } else T += ((-0.5 * (T - 20)) / 300) * h;
        K.forEach((k, i) => { const u = clamp((front - k.r) * 3, 0, 1); if (u > 0) needles.turn(i, ...k.at, [k.k * u, k.k * u, k.k * u], k.q); else needles.hide(i); }); needles.done();
      }
      th.set((T - 10) / 60);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('b', `${fmt(T, 0)} °C`);
      if (p.kind === 'iron') { s.read('a', !p.air ? 'Sealed: no oxygen, no heat' : rust > 0.97 ? 'All the iron has rusted' : 'The iron is rusting'); s.read('c', `${fmt(p.air ? 2.7 * clamp((1 - rust) * 7, 0, 1) : 0, 1)} watts`); s.read('d', `${fmt(time, 1)} hours, ${fmt(rust * 100, 0)} % rusted`); } else { s.read('a', !on ? 'Liquid, ready to click' : front < 3.6 ? 'Crystals are spreading' : latent > 0 ? 'Solid and warm' : 'Solid, cooling down'); s.read('c', on ? 'From crystals forming, not from burning' : 'Stored in the liquid'); s.read('d', `${fmt(time, 0)} minutes`); }
    },
  };
}

// ---------- 4. the energy hill ----------

function hill(s) {
  const { p } = s, root = s.add(s.group());
  const top = 3, level = () => (p.way === 'out' ? 0.7 : 2.35), left = 1.7, sm = (u) => u * u * (3 - 2 * u);
  const y = (x) => (x < 0 ? left + (top - left) * sm(clamp((x + 1.7) / 1.7, 0, 1)) : level() + (top - level()) * sm(clamp((1.7 - x) / 1.7, 0, 1)));
  const n = 70, path = () => Array.from({ length: n + 1 }, (_, i) => { const x = -4 + (i / n) * 8; return [x, y(x)]; });
  floor(s, root); let ground = null, ball = s.group(), pos = -2.9, v = 0, go = false, clock = 1, done = false;
  for (const [x, yy, z, c] of [[-0.14, 0, 0, 'C'], [0.14, 0.05, 0.05, 'O'], [0, 0.2, -0.05, 'O'], [0, 0.02, 0.2, 'H']]) ball.add(s.ball(ATOM[c][1] * 0.62, ATOM[c][0], { at: [x, yy, z], rough: 0.5 })); root.add(ball);
  const gain = s.arrow('hot', { r: 0.07 }), need = s.arrow('accent', { r: 0.05 }); root.add(gain, need);
  s.label('before', () => root.visible && [-3.3, left - 0.7, 1.05], { side: 'center' }); s.label('after', () => root.visible && [3.1, level() - 0.42, 1.05], { side: 'center' });
  const tag = s.label('', () => root.visible && gain.visible && [2.55, Math.max(left, level()) + 0.3, 1], { side: 'center', tone: 'hot' }); s.label('starting push', () => root.visible && [-1.3, 2.75, 1], { side: 'left', tone: 'accent' });
  s.anchor('ball', () => root.visible && [ball.position.x, ball.position.y + 0.25, 0.25]); s.anchor('top', () => root.visible && [0, top, 0.6]); s.anchor('gain', () => root.visible && [2.6, (left + level()) / 2, 1]);
  const start = () => { if (ground) { ground.traverse((m) => m.geometry?.dispose()); root.remove(ground); } const P = path(); // A slice of land: turf, earth and rock.
    const low = (d) => P.map(([x, h]) => [x, Math.max(0, h - d - 0.05 * Math.sin(x * 2.3 + d * 9))]), slice = (a, b, z, name) => s.extrude([...a, ...[...b].reverse()], z, name, { bevel: 0 });
    ground = s.group(slice(P, low(0.14), 2.06, 'grass'), slice(low(0.13), low(0.62), 2, 'soil'), slice(low(0.6), P.map(([x]) => [x, 0]), 2.03, 'rock')); root.add(ground);
    const r = s.rng(6), turf = s.many(new s.THREE.ConeGeometry(0.014, 1, 4).translate(0, 0.5, 0), 360, 'leaf', { side: 'double', cast: false }), q = new s.THREE.Quaternion(), e = new s.THREE.Euler(); ground.add(turf.mesh);
    for (let i = 0; i < 360; i++) { const x = r.range(-3.95, 3.95), z = (i % 2 ? 1 : -1) * (0.98 - 0.42 * r() ** 2); turf.turn(i, x, y(x) - 0.01, z, [1, r.range(0.07, 0.17), 1], q.setFromEuler(e.set(r.range(-0.4, 0.4), 0, r.range(-0.4, 0.4)))); } turf.done(); pos = -2.9; v = 0; go = false; done = false; if (p.mode === 'hill') wait = 0.8; };
  let wait = 0;
  return {
    root, start, shove() { pos = -2.9; done = false; go = true; v = Math.sqrt(2 * 3 * (p.push / 100) * 2); wait = 0; }, reset() { s.set('way', 'out'); s.set('push', 70); start(); },
    update(dt, t) {
      if (wait > 0 && (wait -= dt) <= 0) this.shove();
      if (go) for (let i = 0; i < 6; i++) { const h = dt / 6, sl = (y(pos + 0.01) - y(pos - 0.01)) / 0.02; v += ((-3 * sl) / Math.sqrt(1 + sl * sl)) * h; if (Math.abs(sl) < 0.02) v -= v * h * (pos > 1.6 ? 1.6 : pos < -2 && v < 0 ? 1.6 : 0); pos += (v / Math.sqrt(1 + sl * sl)) * h; if (pos > 3.4) { pos = 3.4; v = 0; } if (pos < -3.4) { pos = -3.4; v = 0; } if (pos > 1.7) done = true; }
      ball.position.set(pos, y(pos) + 0.24, 0); ball.rotation.z = -pos * 2.2; ball.rotation.y = Math.sin(t * 2) * 0.2;
      const lv = level(); need.set([-1.15, left, 1.12], [-1.15, left + (p.push / 100) * 2, 1.12]); gain.set([2.55, left, 1.12], [2.55, lv + (p.way === 'out' ? 0.02 : 0), 1.12]);
      tag.set(p.way === 'out' ? 'heat given out' : 'heat taken in');
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', done ? 'Over the hill: new bonds formed' : go && pos < 0 && v < 0 ? 'Rolled back: nothing happened' : go && Math.abs(v) < 0.02 && pos < 0 ? 'Nothing happened' : 'Old bonds still hold'); s.read('b', done ? (p.way === 'out' ? 'The surroundings warm up' : 'The surroundings cool down') : 'No change'); s.read('c', p.way === 'out' ? 'More comes out than went in' : 'More goes in than comes out'); s.read('d', `Needs a push of ${fmt(((top - left) / 2) * 100, 0)} %`);
    },
  };
}
