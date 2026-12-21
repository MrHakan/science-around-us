// Heat out, heat in. Four scenes: a camp fire with a heat balance (heat, oxygen, fuel), a pan of
// burning oil in cross-section, a hand warmer that rusts iron powder, and the energy hill.
import { fmt, clamp } from '../kit.js';
import { ATOM, flame, cup, thermometer } from '../sim/props.js';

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
  readouts: { a: 'Now', b: 'Temperature', c: 'Heat', d: 'Also' },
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
    s.ground(-0.01);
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

// Puffs of steam or smoke: a small pool of pale balls that rise, grow and vanish.
function puffs(s, root, n, name) {
  const m = s.many('ball', n, name, { r: 0.2, opacity: 0.42, cast: false }), P = Array.from({ length: n }, () => ({ on: 0 })); root.add(m.mesh);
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
  for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; root.add(s.blob(0.24, 'stone', { flat: true, seg: 2, seed: i, bump: 0.25, at: [X + Math.cos(a) * 1.75, 0.13, Math.sin(a) * 1.4] })); }
  root.add(s.disc(1.55, 'soil', { at: [X, 0.005, 0] }));
  const logs = [];
  for (const [y, z, r, n] of [[0.28, 0.5, 0, 0], [0.28, -0.5, 0, 1], [0.72, 0, 1, 2], [1.02, 0.36, 0, 3], [1.02, -0.36, 0, 4]]) {
    const L = s.group(s.cyl(0.23, 2.3, 'darkwood', { rot: [0, 0, Math.PI / 2] }), s.cyl(0.19, 2.33, 'wood', { rot: [0, 0, Math.PI / 2] }));
    for (const m of L.children) m.material = m.material.clone();
    L.position.set(X + (r ? 0 : 0), y, z); L.rotation.y = r ? 1.2 : 0.12 * (n - 2); logs.push(L); root.add(L);
  }
  const flames = Array.from({ length: 9 }, (_, i) => { const f = flame(s, { size: 1.3 + (i % 3) * 0.35 }); f.position.set(X - 0.8 + (i % 5) * 0.4, 0.75 + (i % 2) * 0.3, ((i % 3) - 1) * 0.42); root.add(f); return f; });
  // The fire triangle: three loose bars that drop when their part is missing.
  const C = [[-3.6, 0.35], [-1.3, 0.35], [-2.45, 2.35]], bars = [['oxygen', 0, 1, 'cold'], ['fuel', 1, 2, 'wood'], ['heat', 2, 0, 'hot']].map(([name, i, j, col]) => {
    const [x0, y0] = C[i], [x1, y1] = C[j], g = s.group(s.capsule(0.11, Math.hypot(x1 - x0, y1 - y0) - 0.5, col)); g.children[0].material = g.children[0].material.clone();
    g.home = [(x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2]; g.fall = 0; g.name = name; root.add(g);
    g.tag = s.label(name, () => root.visible && [g.position.x + (name === 'heat' ? -0.12 : 0.12), g.position.y + 0.1, 0.1], { side: name === 'heat' ? 'left' : name === 'fuel' ? 'right' : 'bottom', tone: name === 'heat' ? 'hot' : name === 'oxygen' ? 'cold' : 'ink' });
    return g;
  });
  const steam = puffs(s, root, 90, 'foam'), drops = s.many('ball', 110, 'water', { r: 0.055 }); root.add(drops.mesh);
  const D = Array.from({ length: 110 }, () => ({ x: rand.range(-1, 1), z: rand.range(-0.6, 0.6), d: rand() * 1.5 }));
  const pail = s.group(s.lathe([[0, 0], [0.34, 0], [0.45, 0.62], [0.41, 0.62], [0.31, 0.05], [0, 0.05]], 'zinc')); root.add(pail);
  const up = s.arrow('orange', { r: 0.06 }), down = s.arrow('hot', { r: 0.06 }); root.add(up, down);
  // Surface temperature T of the wood (°C), fuel F, water on the wood W (litres). One second here is ten real ones.
  let T = 640, F = 1, W = 0, pour = -1, made = 0, clock = 1, burning = 1;
  s.anchor('flame', () => root.visible && [X + 0.3, 1.7, 0.4]); s.anchor('triangle', () => root.visible && [-2.45, 0.42, 0.1]); s.anchor('wood', () => root.visible && [X + 0.75, 1.1, 0.55]);
  s.anchor('loopUp', () => root.visible && [X + 0.55, 1.75, 0.75]); s.anchor('loopDown', () => root.visible && [X - 0.5, 1.6, 0.75]);
  s.label('burnable gas', () => root.visible && up.visible && up.tip, { side: 'right', tone: 'warn' }); s.label('heat', () => root.visible && down.visible && [X - 0.45, 1.95, 0.8], { side: 'left', tone: 'hot' });
  const start = () => { T = 640; F = 1; W = 0; pour = -1; made = 0; steam.clear(); };
  return {
    root, start, light() { if (F < 0.1) F = 1; T = Math.max(T, 480); }, water() { pour = 0; made = 0; }, reset() { s.set('oxygen', 21); s.set('flow', false); start(); },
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
      logs.forEach((L, i) => { const hot = clamp((T - 250) / 450, 0, 1); const [bark, core] = L.children; bark.material.color.copy(s.tone('darkwood')).lerp(s.tone('black'), 0.35 + 0.6 * hot); bark.material.emissive.set('#c2340c'); bark.material.emissiveIntensity = hot * 0.16 * (0.8 + 0.2 * Math.sin(t * 2 + i)); core.material.color.copy(s.tone('wood')).lerp(s.tone('black'), 0.5); core.material.emissive.set('#ff5a14'); core.material.emissiveIntensity = hot * 0.55; });
      const have = { heat: T > 270, oxygen: p.oxygen >= 16, fuel: F > 0.05 };
      for (const b of bars) { b.fall += ((have[b.name] ? 0 : 1) - b.fall) * Math.min(1, dt * 4); const [x, y, a] = b.home; b.position.set(x + (b.name === 'heat' ? -0.35 : b.name === 'fuel' ? 0.35 : 0) * b.fall, y + (0.12 - y) * b.fall, 0.55 * b.fall); b.rotation.z = a + (Math.PI / 2 * Math.sign(a || 1) - a) * b.fall * (b.name === 'oxygen' ? 0 : 1); b.children[0].material.color.copy(s.tone(b.name === 'oxygen' ? 'cold' : b.name === 'heat' ? 'hot' : 'wood')).lerp(s.tone('faint'), b.fall * 0.7); }
      pail.visible = pour >= 0; pail.position.set(X + 1.5, 3.1, 0); pail.rotation.z = clamp(pour * 3, 0, 1.9);
      D.forEach((d, i) => { const u = pour - 0.45 - d.d, y = 3.1 - 2.6 * u * u * 2; if (pour >= 0 && u > 0 && y > 0.9) drops.at(i, X + 0.95 + (d.x * 0.9 - 0.95) * Math.min(1, u * 1.6), y, d.z * Math.min(1, u * 2)); else drops.hide(i); }); drops.done();
      if (boil > 0.05) for (let k = 0; k < 2; k++) if (rand() < dt * 32) steam.emit(X + rand.range(-1, 1), rand.range(0.9, 1.4), rand.range(-0.6, 0.6), rand.range(-0.5, 0.5), rand.range(1, 2.1), rand.range(-0.2, 0.3), rand.range(0.8, 1.7), 2.2);
      steam.update(dt);
      const show = p.flow && lit, beat = 0.12 * Math.sin(t * 3); up.visible = down.visible = false;
      if (show) { up.set([X + 0.5, 1.15, 0.72], [X + 0.6, 2.05 + beat, 0.75]); down.set([X - 0.5, 2.25 - beat, 0.75], [X - 0.45, 1.35, 0.72]); }
      s.anchor('steam', () => root.visible && [X + 0.3, 2.3, 0.4]);
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', lit ? 'Burning' : !have.oxygen ? 'Out: too little oxygen' : !have.fuel ? 'Out: no fuel' : 'Out: too cool to give off gas'); s.read('b', `${fmt(T, 0)} °C at the surface of the wood`); s.read('c', lit ? `about ${fmt(45 * burning, 0)} kW` : 'none'); s.read('d', made > 0.05 ? `${fmt(made, 1)} litres of water became ${fmt(made * 1700, 0)} litres of steam` : W > 0.05 ? 'The wood is wet' : 'The wood is dry');
    },
  };
}

// ---------- 2. burning oil ----------

function oilPan(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(21), R = 1.7, OIL = 0.72, Y = 0.5;
  // Seen cut open: the front third of the pan is left away.
  root.add(s.box(5, 0.16, 3.8, 'black', { r: 0.05, at: [0, 0.2, 0] }), s.ring(1.05, 0.05, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, 0.32, 0] }));
  const coil = s.ring(0.9, 0.07, 'hot', { rot: [Math.PI / 2, 0, 0], at: [0, 0.36, 0], glow: 0.7 }); coil.material = coil.material.clone(); root.add(coil);
  const cut = { from: Math.PI * 0.28, arc: Math.PI * 1.44 };
  root.add(s.lathe([[0, Y - 0.08], [R, Y - 0.08], [R + 0.16, Y + 1.15], [R + 0.08, Y + 1.15], [R - 0.06, Y], [0, Y]], 'iron', cut), s.capsule(0.11, 1.7, 'darkwood', { rot: [0, 0, Math.PI / 2], at: [-R - 1.15, Y + 0.95, -0.2] }));
  const oil = s.cyl(R - 0.08, OIL, 'yellow', { opacity: 0.34, rough: 0.2, cast: false, at: [0, Y + OIL / 2, 0] }); oil.renderOrder = 3; root.add(oil);
  const flames = Array.from({ length: 13 }, (_, i) => { const f = flame(s, { size: 1.5 + (i % 3) * 0.4 }), a = i * 2.4, r = 0.36 * Math.sqrt(i); f.position.set(Math.cos(a) * r, Y + OIL - 0.05, Math.sin(a) * r); root.add(f); return f; });
  const N = 170, drops = s.many('ball', N, 'yellow', { r: 0.06, cast: false }), big = Array.from({ length: 16 }, (_, i) => { const f = flame(s, { size: 2.6 }); root.add(f); return f; }), fire = s.tone('orange'), gold = s.tone('yellow'); root.add(drops.mesh);
  const D = Array.from({ length: N }, () => ({ on: false })), water = s.many('ball', 40, '#1f74d6', { r: 0.1, rough: 0.2 }), Q = Array.from({ length: 40 }, () => [rand.gauss() * 0.16, rand() * 0.45, rand.gauss() * 0.16]); root.add(water.mesh);
  const bubble = s.blob(1, 'foam', { opacity: 0.55, bump: 0.12, cast: false }); bubble.renderOrder = 2; root.add(bubble);
  const mug = cup(s, { r: 0.34, h: 0.55, name: 'white', drink: 'water' }); root.add(mug);
  const lid = s.group(s.cyl(R + 0.24, 0.1, 'steel', { rough: 0.45 }), s.ball(0.13, 'black', { at: [0, 0.16, 0] })); root.add(lid);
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
      D.forEach((d, i) => { if (!d.on) { drops.hide(i); return; } d.vy -= 5.2 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < 0.3) { d.y = 0.3; d.vx = d.vz = d.vy = 0; } else aloft += 1; drops.at(i, d.x, d.y, d.z, 1); drops.tint(i, lit > 0.3 && d.y > 0.9 ? fire : gold); }); drops.done();
      boom += ((lit > 0.3 && aloft > 20 ? 1 : 0) - boom) * Math.min(1, dt * (aloft > 20 ? 6 : 1.6));
      big.forEach((f, i) => { const d = D[i * 10]; if (d.on) f.position.set(d.x * 0.8, Math.max(Y + OIL, d.y - 0.6), d.z * 0.8); f.flicker(t + i * 0.9, d.on ? boom * 0.95 : 0); });
      flames.forEach((f, i) => f.flicker(t * 1.1 + i * 1.9, lit * (1 - 0.3 * cover)));
      coil.material.emissiveIntensity = lidOn ? 0 : 0.7; coil.material.color.copy(s.tone(lidOn ? 'iron' : 'hot'));
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', lidOn ? (lit > 0.05 ? 'The lid shuts out the air' : T > 300 ? 'Out, but it would flare up again' : 'Out and cooling') : flash && boom > 0.2 ? 'Fireball' : still ? 'The water lies under the oil' : lit > 0.5 ? 'Burning' : T > 230 ? 'Smoking: turn the heat off' : 'Not burning'); s.read('b', `${fmt(T, 0)} °C`); s.read('c', lidOn ? 'Hob off' : 'Hob on'); s.read('d', flash ? '100 ml of water became about 170 litres of steam' : 'Water boils at 100 °C');
    },
  };
}

// ---------- 3. hand warmers ----------

function warmer(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17), W = 4.4, D = 2.7;
  // Iron: 13 g of powder. Rusting one gram frees 7.4 kJ. Air passing the cover limits it to about 2.7 W.
  const base = s.box(W + 0.5, 0.1, D + 0.5, 'cold', { r: 0.05, at: [0, 0.05, 0] }); root.add(base);
  const iron = s.group(), gel = s.group(); root.add(iron, gel);
  iron.add(s.box(W, 0.1, D, 'white', { r: 0.05, at: [0, 0.16, 0] }), s.box(W, 0.9, 0.08, 'white', { at: [0, 0.6, -D / 2], r: 0.03 }), s.box(0.08, 0.9, D, 'white', { at: [-W / 2, 0.6, 0], r: 0.03 }), s.box(0.08, 0.9, D, 'white', { at: [W / 2, 0.6, 0], r: 0.03 }));
  const cover = s.box(W, 0.06, D * 0.42, 'white', { r: 0.03, at: [0, 1.08, -D * 0.29] }); iron.add(cover);
  const holes = s.many(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 10), 40, 'ink', { cast: false }); iron.add(holes.mesh); for (let i = 0; i < 40; i++) holes.at(i, -2 + (i % 10) * 0.445, 1.085, -1.15 + Math.floor(i / 10) * 0.28); holes.done();
  const seal = s.box(W + 0.2, 0.05, D + 0.2, 'teal', { opacity: 0.45, r: 0.02, at: [0, 1.2, 0] }); iron.add(seal);
  const G = [], N = 300; // grains: two thirds iron, the rest charcoal and salt
  for (let i = 0; i < N; i++) G.push({ x: rand.range(-W / 2 + 0.2, W / 2 - 0.2), y: 0.3 + rand() * 0.55, z: rand.range(-D / 2 + 0.2, D / 2 - 0.15), k: rand.range(0.7, 1.35), kind: i % 6 < 4 ? 0 : i % 6 === 4 ? 1 : 2, d: rand(), pulse: 0 });
  const grains = s.many(new THREE.IcosahedronGeometry(0.115, 1), N, 'iron', { rough: 0.5, flat: true }); iron.add(grains.mesh); G.forEach((g, i) => grains.at(i, g.x, g.y, g.z, g.k * (g.kind === 2 ? 0.55 : 1))); grains.done();
  const o2 = s.many('ball', 90, ATOM.O[0], { r: 0.062, rough: 0.5 }); iron.add(o2.mesh);
  const O = Array.from({ length: 45 }, () => ({ a: rand() * 6.283, d: rand() * 3 })), send = (o) => { const g = G[rand.int(0, N - 1)]; o.to = g.kind ? G[(G.indexOf(g) + 4) % N] : g; o.from = [o.to.x + rand.range(-0.9, 0.9), rand.range(2.1, 3), o.to.z + rand.range(-0.3, 0.9)]; o.u = 0; }; O.forEach((o) => { send(o); o.u = rand(); });
  // Click pack: sodium acetate dissolved in its own crystal water, still liquid far below its melting point of 58 °C.
  const bag = s.blob(1, 'violet', { bump: 0.03, squash: [2.3, 0.5, 1.4], opacity: 0.32, rough: 0.2, cast: false }); bag.position.y = 0.62; gel.add(bag);
  const disc = s.cyl(0.24, 0.04, 'steel', { at: [-1.3, 0.62, 0.2], rot: [0.3, 0, 0.2], metal: 0.3 }); gel.add(disc);
  const M = 420, needles = s.many(new THREE.ConeGeometry(0.035, 0.5, 5), M, 'white', { cast: false }); gel.add(needles.mesh);
  const K = Array.from({ length: M }, () => { const u = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(Math.cbrt(rand()) * 0.93), at = [u.x * 2.3, 0.62 + u.y * 0.42, u.z * 1.4], d = new THREE.Vector3(at[0] + 1.3, (at[1] - 0.62) * 1.5, at[2] - 0.2), r = d.length(); return { at, r, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize().add(new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.18)).normalize()), k: rand.range(0.6, 1.3) }; });
  const th = thermometer(s, { h: 2.5 }); th.position.set(3.15, 0, 0.3); root.add(th);
  s.anchor('packet', () => root.visible && iron.visible && [1.2, 0.8, 0.9]); s.anchor('grain', () => root.visible && [G[14].x, G[14].y + 0.12, G[14].z]); s.anchor('air', () => { const o = O.find((q) => q.u > 0.15 && q.u < 0.6 && q.from[2] > -0.4) || O[0]; return root.visible && iron.visible && p.air && (held && held.u < 0.75 && held.u > 0.1 ? held : (held = o)).now; });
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
  let ground = null, ball = s.group(), pos = -2.9, v = 0, go = false, clock = 1, done = false;
  for (const [x, yy, z, c] of [[-0.14, 0, 0, 'C'], [0.14, 0.05, 0.05, 'O'], [0, 0.2, -0.05, 'O'], [0, 0.02, 0.2, 'H']]) ball.add(s.ball(ATOM[c][1] * 0.62, ATOM[c][0], { at: [x, yy, z], rough: 0.5 })); root.add(ball);
  const gain = s.arrow('hot', { r: 0.07 }), need = s.arrow('accent', { r: 0.05 }); root.add(gain, need);
  s.label('before', () => root.visible && [-3.3, left - 0.55, 0.95], { side: 'center', plain: true }); s.label('after', () => root.visible && [3.1, level() - 0.4, 0.95], { side: 'center', plain: true });
  const tag = s.label('', () => root.visible && gain.visible && [2.55, Math.max(left, level()) + 0.3, 1], { side: 'center', tone: 'hot' }); s.label('starting push', () => root.visible && [-1.3, 2.75, 1], { side: 'left', tone: 'accent' });
  s.anchor('ball', () => root.visible && [ball.position.x, ball.position.y + 0.25, 0.25]); s.anchor('top', () => root.visible && [0, top, 0.6]); s.anchor('gain', () => root.visible && [2.6, (left + level()) / 2, 1]);
  const start = () => { if (ground) { ground.geometry.dispose(); root.remove(ground); } const P = path(); ground = s.extrude([[-4, 0], ...P, [4, 0]], 1.8, 'sand'); root.add(ground); pos = -2.9; v = 0; go = false; done = false; if (p.mode === 'hill') wait = 0.8; };
  let wait = 0;
  return {
    root, start, shove() { pos = -2.9; done = false; go = true; v = Math.sqrt(2 * 3 * (p.push / 100) * 2); wait = 0; }, reset() { s.set('way', 'out'); s.set('push', 70); start(); },
    update(dt, t) {
      if (wait > 0 && (wait -= dt) <= 0) this.shove();
      if (go) for (let i = 0; i < 6; i++) { const h = dt / 6, sl = (y(pos + 0.01) - y(pos - 0.01)) / 0.02; v += ((-3 * sl) / Math.sqrt(1 + sl * sl)) * h; if (Math.abs(sl) < 0.02) v -= v * h * (pos > 1.6 ? 1.6 : pos < -2 && v < 0 ? 1.6 : 0); pos += (v / Math.sqrt(1 + sl * sl)) * h; if (pos > 3.4) { pos = 3.4; v = 0; } if (pos < -3.4) { pos = -3.4; v = 0; } if (pos > 1.7) done = true; }
      ball.position.set(pos, y(pos) + 0.24, 0); ball.rotation.z = -pos * 2.2; ball.rotation.y = Math.sin(t * 2) * 0.2;
      const lv = level(); need.set([-1.15, left, 0.98], [-1.15, left + (p.push / 100) * 2, 0.98]); if (p.way === 'out') gain.set([2.55, left, 0.98], [2.55, lv + 0.02, 0.98]); else gain.set([2.55, left, 0.98], [2.55, lv, 0.98]);
      tag.set(p.way === 'out' ? 'heat given out' : 'heat taken in');
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', done ? 'Over the hill: new bonds formed' : go && pos < 0 && v < 0 ? 'Rolled back: nothing happened' : go && Math.abs(v) < 0.02 && pos < 0 ? 'Nothing happened' : 'Old bonds still hold'); s.read('b', done ? (p.way === 'out' ? 'The surroundings warm up' : 'The surroundings cool down') : 'No change'); s.read('c', p.way === 'out' ? 'More comes out than went in' : 'More goes in than comes out'); s.read('d', `The hill needs ${fmt(((top - left) / 2) * 100, 0)} % push`);
    },
  };
}
