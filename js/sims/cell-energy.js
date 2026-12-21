// Photosynthesis and respiration in four scenes: pondweed bubbling under a lamp, single rays of light
// wandering through a leaf, a person sealed in a room with pot plants, and the oxygen of the whole Earth.
import { fmt, clamp, plot, wavelengthToRGB } from '../kit.js';
import { person, vessel, globe, leaf as leafModel } from '../sim/props.js';

// Oxygen a sprig makes per minute: the scarcest of light and carbon dioxide sets the pace; heat ruins the enzymes.
const HEAT = (T) => (T <= 25 ? Math.exp(-(((T - 25) / 14) ** 2)) : Math.exp(-(((T - 25) / 16) ** 2))) / (1 + Math.exp((T - 41) / 1.6));
const GROSS = (light, co2, T) => { const a = 62 * light / (light + 22), b = 56 * co2 / (co2 + 300), m = (a + b - Math.sqrt((a + b) ** 2 - 3.8 * a * b)) / 1.9; return Math.max(0, m) * HEAT(T); };
const BREATHE = 5;
// How strongly the pigments of a leaf swallow light of each wavelength (per leaf thickness), and how often its cell walls bounce it.
const bell = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
const CHLORO = (l) => 5.4 * bell(l, 435, 28) + 3.6 * bell(l, 470, 24) + 3.9 * bell(l, 672, 20) + 2.4 * bell(l, 640, 30) + 1.15 * bell(l, 590, 55) + 0.7;
const YELLOW = (l) => 1.9 * bell(l, 445, 26) + 1.6 * bell(l, 480, 24), BOUNCE = 2.2;
const LAMPS = { white: [410, 690], blue: [440, 465], green: [530, 555], red: [655, 678] };

export default {
  id: 'cell-energy',
  label: 'Pondweed in a glass of water giving off bubbles of oxygen under a lamp',
  shadow: 7,
  views: {
    home: { from: [1.8, 3, 9.2], at: [0, 1.75, 0] },
    slab: { from: [2.4, 3.5, 9.4], at: [0.55, 1.95, 0] },
    inside: { from: [1, 2.2, 5], at: [-0.5, 1.6, 0] },
    whole: { from: [3.4, 3.6, 5], at: [3, 1.6, 0.2] },
    room: { from: [2.6, 4.2, 10.4], at: [0, 1.35, 0] },
    breath: { from: [2.6, 2.1, 5.6], at: [0.5, 1.2, 0.4] },
    planet: { from: [0.8, 2.6, 9.6], at: [0.35, 1.75, 0] },
    year: { from: [2.9, 1.5, 4.4], at: [2.5, 0.65, 0.3] },
  },
  params: {
    mode: { label: 'Show', value: 'pond', options: [{ value: 'pond', label: 'Pondweed', view: 'home' }, { value: 'leaf', label: 'Light in a leaf', view: 'slab' }, { value: 'room', label: 'Sealed room', view: 'room' }, { value: 'planet', label: 'All of Earth', view: 'planet' }] },
    light: { label: 'Light', min: 0, max: 100, step: 1, value: 70, unit: '%', when: (p) => p.mode === 'pond' },
    co2: { label: 'Carbon dioxide', min: 0, max: 1500, step: 10, value: 420, unit: 'ppm', when: (p) => p.mode === 'pond' },
    temp: { label: 'Temperature', min: 0, max: 50, step: 1, value: 25, unit: '°C', when: (p) => p.mode === 'pond' },
    lamp: { label: 'Colour of the light', value: 'white', options: [{ value: 'white', label: 'White' }, { value: 'blue', label: 'Blue' }, { value: 'green', label: 'Green' }, { value: 'red', label: 'Red' }], when: (p) => p.mode === 'leaf' },
    chloro: { label: 'Chlorophyll in the leaf', min: 0, max: 100, step: 1, value: 100, unit: '%', when: (p) => p.mode === 'leaf' },
    plants: { label: 'Pot plants', min: 0, max: 450, step: 10, value: 0, digits: 0, when: (p) => p.mode === 'room' },
    lit: { label: 'Bright lamps on', value: true, when: (p) => p.mode === 'room' },
    hours: { label: 'Hours since the door was sealed', min: 0, max: 72, step: 1, value: 0, unit: 'h', when: (p) => p.mode === 'room' },
    age: { label: 'Billion years ago', min: 0, max: 4, step: 0.05, value: 0, digits: 1, when: (p) => p.mode === 'planet' },
  },
  actions: { night: 'Night', even: 'Just break even', day: { label: 'Sunny day', primary: true } },
  readouts: { a: 'Made by plants', b: 'Used up', c: 'Result' },
  chart: { height: 140, label: 'Oxygen made against light, light swallowed by colour, or the air over time' },
  notes: {
    weed: { title: 'Pondweed', text: 'It makes sugar from light, water and carbon dioxide. The bubbles are oxygen, the waste it does not need.' },
    lampSpot: { title: 'The lamp', text: 'Light brings the energy. With no light the leaves make no sugar, however much carbon dioxide there is.' },
    green: { title: 'Chloroplasts', text: 'These green grains hold chlorophyll. Each one is a small sugar factory driven by light.' },
    who: { title: 'One person', text: 'An adult uses about 550 litres of oxygen a day, and breathes out nearly as much carbon dioxide.' },
    stock: { title: 'All the oxygen in the air', text: 'Collected into one ball. The two specks at its side are what living things make and use in one year.' },
  },
  anchors: ['bounced', 'yellow', 'through', 'air', 'shelf', 'ceiling', 'speck', 'globe', 'eye'],

  build(s) {
    const { p } = s;
    s.ground(-0.02);
    const scenes = { pond: pond(s), leaf: leafScene(s), room: room(s), planet: planet(s) };
    const light = (v) => () => { s.set('mode', 'pond'); s.set('co2', 420); s.set('temp', 25); s.set('light', v); };
    const refresh = (k) => () => scenes[k].change?.();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, lamp: refresh('leaf'), chloro: refresh('leaf'), plants: refresh('room'), lit: refresh('room') },
      act: { night: light(0), day: light(70), even: light(2) },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, { x: 46, y: 12, w: w - 64, h: h - 40 }, c); },
    };
  },
};
const dot = (ctx, { mx, my }, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx(x), my(y), 5, 0, 7); ctx.fill(); };

// ---------- 1. pondweed ----------

function pond(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(6), T = s.THREE;
  const jar = vessel(s, { kind: 'beaker', r: 1.25, h: 3.4, level: 0.88 }); jar.liquid.material.opacity = 0.3; root.add(jar);
  const pad = s.blob(0.16, 'leaf', { bump: 0.05, seg: 3 }).geometry; pad.scale(1.35, 0.16, 0.5); pad.translate(0.24, 0, 0);
  const pads = s.many(pad, 216, 'leaf'), q = new T.Quaternion(), e = new T.Euler(), tips = []; root.add(pads.mesh);
  let n = 0;
  for (const [x, z, top, lean] of [[0, 0.1, 2.45, 0.12], [-0.45, -0.2, 2, -0.18], [0.45, -0.1, 1.75, 0.22]]) {
    const at = (y) => [x + lean * (y / top) ** 2, y, z];
    root.add(s.tube([at(0.05), at(top * 0.35), at(top * 0.7), at(top)], 0.04, 'green'));
    for (let k = 0; k < 18; k++) for (let j = 0; j < 4; j++) { const y = 0.2 + (k / 17) * (top - 0.2), a = (j / 4) * Math.PI * 2 + k * 0.6, [px, , pz] = at(y), size = 1.15 - 0.4 * (k / 17); pads.turn(n++, px, y, pz, size, q.setFromEuler(e.set(0, a, 0.25 + 0.35 * (k / 17), 'YXZ'))); if (k % 2) tips.push([px + Math.cos(a) * 0.4 * size, y + 0.12, pz - Math.sin(a) * 0.4 * size]); }
  }
  pads.done();
  const shade = s.group(s.lathe([[0.62, 0], [0.3, 0.55], [0.12, 0.62], [0, 0.62]], 'iron'), s.ball(0.2, 'yellow', { at: [0, 0.2, 0], plain: true })); shade.position.set(-2.6, 3.1, 0.5); shade.rotation.z = 1.05; root.add(shade, s.tube([[-3.1, 3.4, 0.5], [-3.55, 2.6, 0.5], [-3.5, 1.2, 0.5], [-3.5, 0, 0.5]], 0.05, 'iron'), s.cyl(0.5, 0.08, 'iron', { at: [-3.5, 0.04, 0.5] }));
  const beam = s.mesh(new T.CylinderGeometry(0.45, 1.5, 2.7, 40, 1, true), 'yellow', { opacity: 0.2, plain: true, side: 'double', at: [-1.35, 2.35, 0.3], rot: [0, 0, 1.05] }); beam.material = beam.material.clone(); beam.renderOrder = 7; root.add(beam);
  const halo = s.glow('sun', 2.6, { opacity: 0.6 }); halo.position.set(-2.45, 3.0, 0.5); root.add(halo);
  const bubbles = s.many('ball', 130, 'white', { r: 0.062, seg: 2, cast: false, rough: 0.2 }), B = Array.from({ length: 130 }, () => ({ on: false })); root.add(bubbles.mesh);
  const out = s.arrow('good', { r: 0.06 }), tag = s.label('', () => root.visible && out.visible && [2.25, 2.55, 0], { side: 'right', tone: 'good' }); root.add(out);
  s.anchor('weed', () => root.visible && [0.35, 1.7, 0.35]); s.anchor('lampSpot', () => root.visible && [-2.75, 3.5, 0.6]);
  let due = 0, tick = 0;
  return {
    root,
    update(dt, t) {
      const made = GROSS(p.light, p.co2, p.temp), net = made - BREATHE, L = p.light / 100;
      beam.material.opacity = 0.32 * L; beam.visible = L > 0.01; halo.material.opacity = 0.75 * L; shade.children[1].visible = L > 0.01;
      due += Math.max(0, net) * dt * 0.75;
      B.forEach((b, i) => {
        if (!b.on && due > 1) { due -= 1; const [x, y, z] = rand.pick(tips); Object.assign(b, { on: true, x, y, z, k: rand.range(0.6, 1.4), f: rand() * 6 }); }
        if (b.on) { b.y += dt * (0.7 + 0.5 * b.k); b.x += Math.sin(t * 5 + b.f) * dt * 0.12; if (b.y > jar.top - 0.03) b.on = false; }
        if (b.on) bubbles.at(i, b.x, b.y, b.z, b.k * Math.min(1, 0.3 + (b.y % 9))); else bubbles.hide(i);
      });
      bubbles.done(); due = Math.min(due, 3);
      const len = clamp(Math.abs(net) / 40, 0, 1) * 1.7; if (net >= 0) out.set([2, 2.2 - len / 2 + 0.6, 0], [2, 2.2 + len / 2 + 0.6, 0]); else out.set([2, 3.1, 0], [2, 3.1 - Math.max(0.5, len), 0]);
      tag.set(Math.abs(net) < 0.4 ? '' : net > 0 ? 'oxygen out' : 'oxygen in');
      if ((tick += dt) < 0.12) return; tick = 0;
      const byLight = GROSS(p.light + 5, p.co2, p.temp) - made, byAir = GROSS(p.light, p.co2 + 90, p.temp) - made;
      s.read('a', `${fmt(made, 0)} units of oxygen`); s.read('b', `${BREATHE} units by its own breathing`); s.read('c', p.light === 0 ? 'Net −5: it only uses oxygen in the dark' : Math.abs(net) < 0.5 ? 'Net 0: it makes just what it uses' : `Net ${net > 0 ? '+' : ''}${fmt(net, 0)}. ${HEAT(p.temp) < 0.55 ? 'Held back by the temperature' : byLight > byAir ? 'Held back by the light' : 'Held back by carbon dioxide'}`);
    },
    chart(ctx, box, c) {
      const line = Array.from({ length: 51 }, (_, i) => [i * 2, GROSS(i * 2, p.co2, p.temp)]);
      const m = plot(ctx, { ...box, xmin: 0, xmax: 100, ymin: 0, ymax: 50, xlabel: 'light (%)', ylabel: 'oxygen made; dashed: used for breathing', c, grid: 3, series: [{ data: line, color: c.good }, { data: [[0, BREATHE], [100, BREATHE]], color: c.bad, dash: [5, 4] }] });
      dot(ctx, m, p.light, GROSS(p.light, p.co2, p.temp), c.good);
    },
  };
}

// ---------- 2. light in a leaf ----------

function leafScene(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(14), T = s.THREE;
  const X = 2.1, Z = 0.9, TOP = 2.55, BOT = 0.75, H = TOP - BOT, CX = -0.7;
  // Top skin, a palisade of upright cells, loose cells with air between them, bottom skin.
  const wall = { opacity: 0.2, cast: false, rough: 0.5 }, seeds = [];
  for (let i = 0; i < 7; i++) for (const y of [TOP - 0.07, BOT + 0.07]) root.add(s.box(0.58, 0.13, 1.8, 'glass', { r: 0.05, opacity: 0.55, cast: false, at: [CX - 1.8 + i * 0.6, y, 0] }));
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { const x = CX - 1.88 + i * 0.47, z = 0.6 - k * 0.6; root.add(s.capsule(0.2, 0.42, 'leaf', { ...wall, at: [x, 2.0, z] })); for (let j = 0; j < 9; j++) { const a = j * 2.4 + i; seeds.push([x + Math.cos(a) * 0.165, 1.68 + (j / 8) * 0.64, z + Math.sin(a) * 0.165]); } }
  for (let i = 0; i < 16; i++) { const x = CX - 1.8 + (i % 8) * 0.52 + (i > 7 ? 0.2 : 0), y = i > 7 ? 1.08 : 1.38, z = rand.range(-0.55, 0.6); root.add(s.blob(0.22, 'leaf', { ...wall, bump: 0.2, seed: i, seg: 3, at: [x, y, z] })); for (let j = 0; j < 6; j++) { const a = j * 1.05 + i; seeds.push([x + Math.cos(a) * 0.18, y + Math.sin(a) * 0.17, z + 0.06]); } }
  const grains = s.many('ball', seeds.length, 'green', { r: 0.062, seg: 1, cast: false }); root.add(grains.mesh); seeds.forEach((q, i) => grains.at(i, ...q)); grains.done();
  const N = s.low ? 90 : 130, rays = s.many('ball', N, 'white', { r: 0.055, seg: 1, plain: true }); root.add(rays.mesh);
  const P = Array.from({ length: N }, () => ({ state: 0, wait: rand() * 2.4 })), sparks = Array.from({ length: 10 }, () => { const g = s.glow('yellow', 0.5, { opacity: 0 }); root.add(g); g.life = 0; return g; });
  const lampBox = s.group(s.box(3, 0.12, 0.9, 'iron', { at: [CX, 4.35, 0] })), panel = s.box(2.9, 0.05, 0.8, 'white', { at: [CX, 4.27, 0], plain: true }); panel.material = panel.material.clone(); lampBox.add(panel); root.add(lampBox);
  // The whole leaf at the right gets the colour that the same calculation sends back.
  const whole = leafModel(s, { size: 1.9 }); whole.position.set(2.35, 1.25, 0.3); whole.rotation.set(0.55, 0.35, 0.18); root.add(whole); whole.children[0].material = whole.children[0].material.clone(); root.add(s.cyl(0.035, 1.2, 'darkwood', { at: [2.35, 0.62, 0.3] }), s.cyl(0.35, 0.06, 'darkwood', { at: [2.35, 0.03, 0.3] }));
  const eye = s.group(s.ball(0.27, 'white', { seg: 28 }), s.cyl(0.13, 0.03, 'brown', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.255] }), s.cyl(0.06, 0.04, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.265] })); eye.position.set(2.1, 3.75, 0.5); eye.scale.setScalar(1.25); eye.lookAt(-0.2, 1.9, 4); root.add(eye);
  s.label('leaf, cut open', () => root.visible && [CX, BOT - 0.12, 0.9], { side: 'bottom', plain: true }); s.label('the whole leaf', () => root.visible && [3.3, 0.85, 0.4], { side: 'bottom', plain: true }); s.label('eye', () => root.visible && [2.1, 4.02, 0.5], { side: 'top', plain: true });
  s.anchor('green', () => root.visible && [CX + 0.95, 1.85, 0.78]); s.anchor('yellow', () => root.visible && [2.95, 1.42, 0.6]); s.anchor('eye', () => root.visible && [1.95, 3.7, 0.75]);
  const seen = { up: new T.Vector3(CX + 0.6, 3.3, 0.5), down: new T.Vector3(CX + 0.4, 0.4, 0.5) }; s.anchor('bounced', () => root.visible && seen.up); s.anchor('through', () => root.visible && seen.down);
  const soak = (l) => CHLORO(l) * (p.chloro / 100) + YELLOW(l), rgb = (l) => new T.Color(wavelengthToRGB(l));
  let table = [], back = 0.1, tick = 0;
  // Follow many rays through a flat leaf to find what share of each colour is swallowed or sent back.
  function change() {
    const r = s.rng(3); table = [];
    for (let l = 400; l <= 700; l += 15) { const a = soak(l); let up = 0, down = 0; for (let i = 0; i < 700; i++) { let z = 0, mu = 1; for (;;) { z -= (mu * Math.log(1 - r())) / (a + BOUNCE); if (z < 0) { up++; break; } if (z > 1) { down++; break; } if (r() * (a + BOUNCE) < a) break; mu = 2 * r() - 1; } } table.push([l, 100 * (1 - (up + down) / 700), up / 700]); }
    const [lo, hi] = LAMPS[p.lamp], sum = new T.Color(0, 0, 0), white = new T.Color(0, 0, 0); let kept = 0, sent = 0, n = 0;
    for (const [l, a, R] of table) { const c = rgb(l); white.add(c); if (l < lo - 14 || l > hi + 14) continue; sum.add(c.multiplyScalar(R)); kept += a; sent += R; n += 1; }
    whole.children[0].material.color.setRGB(clamp(2.6 * sum.r / white.r, 0, 1), clamp(2.6 * sum.g / white.g, 0, 1), clamp(2.6 * sum.b / white.b, 0, 1));
    back = sent / n;
    const g = s.tone('yellow').lerp(s.tone('green'), Math.sqrt(p.chloro / 100)); seeds.forEach((_, i) => grains.tint(i, g)); grains.done();
    panel.material.color.copy(p.lamp === 'white' ? s.tone('white') : rgb((lo + hi) / 2));
    s.read('a', `${fmt(kept / n, 0)} % of this light is swallowed`); s.read('b', `${fmt(back * 100, 0)} % bounces back, ${fmt(100 - kept / n - back * 100, 0)} % goes through`);
    s.read('c', p.chloro < 15 ? 'Yellow: only the other pigments are left' : p.lamp === 'white' ? 'What comes back is mostly green' : p.lamp === 'green' ? 'Even green light mostly stays in the leaf' : 'Hardly any light comes back: the leaf looks dark');
  }
  return {
    root, change,
    update(dt) {
      const [lo, hi] = LAMPS[p.lamp];
      P.forEach((q, i) => {
        if (q.state === 0) { q.wait -= dt; if (q.wait > 0) { rays.hide(i); return; } Object.assign(q, { state: 1, x: CX + rand.range(-1.4, 1.4), y: 4.2, z: rand.range(-0.2, 0.75), l: rand.range(lo, hi), d: [0, -1, 0], ran: 0 }); q.free = -Math.log(1 - rand()) / (soak(q.l) + BOUNCE); rays.tint(i, rgb(q.l)); }
        const inside = q.state === 2, v = inside ? 1.5 : 3; q.x += q.d[0] * v * dt; q.y += q.d[1] * v * dt; q.z += q.d[2] * v * dt;
        if (q.state === 1 && q.y < TOP) q.state = 2;
        if (inside) {
          q.ran += (v * dt) / H;
          if (q.y > TOP || q.y < BOT) { q.state = 3; q.up = q.y > TOP; }
          else if (q.ran > q.free) {
            const a = soak(q.l);
            if (rand() * (a + BOUNCE) < a) { const g = sparks.find((k) => k.life <= 0); if (g) { g.position.set(q.x, q.y, q.z); g.life = 1; } q.state = 0; q.wait = rand() * 0.6; rays.hide(i); return; }
            const m = rand.range(-1, 1), f = rand() * 6.283, h = Math.sqrt(1 - m * m); q.d = [h * Math.cos(f), m, h * Math.sin(f)]; q.ran = 0; q.free = -Math.log(1 - rand()) / (a + BOUNCE);
          }
          if (Math.abs(q.x - CX) > X || Math.abs(q.z) > Z) q.state = 0;
        }
        if (q.state === 3) { if (q.y > TOP + 0.3 && q.y < 3.6 && q.up && Math.abs(q.x - CX) < 1.4) seen.up.set(q.x, q.y, q.z); if (!q.up && q.y > 0.25) seen.down.set(q.x, q.y, q.z); if (q.y > 4.6 || q.y < 0 || Math.abs(q.x) > 4) { q.state = 0; q.wait = rand() * 0.6; } }
        if (q.state) rays.at(i, q.x, q.y, q.z, q.state === 3 ? 1.35 : 1); else rays.hide(i);
      });
      rays.done();
      for (const g of sparks) { g.life = Math.max(0, g.life - dt * 2.2); g.material.opacity = 0.7 * g.life; }
      if ((tick += dt) > 1) { tick = 0; }
    },
    chart(ctx, box, c) {
      const m = plot(ctx, { ...box, xmin: 400, xmax: 700, ymin: 0, ymax: 100, xlabel: 'colour of the light', ylabel: '', c, grid: 2, series: [] }), step = box.w / (table.length - 1);
      table.forEach(([l, a], i) => { ctx.fillStyle = wavelengthToRGB(clamp(l, 405, 695)); const x0 = Math.max(box.x, m.mx(l) - step / 2), x1 = Math.min(box.x + box.w, m.mx(l) + step / 2 + 1); ctx.fillRect(x0, m.my(a), x1 - x0, m.my(0) - m.my(a)); });
      ctx.fillStyle = c.ink; ctx.font = '500 11px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('100 %', box.x - 6, box.y + 8); ctx.textAlign = 'left'; ctx.fillStyle = c.muted; ctx.fillText('share of each colour that the leaf swallows', box.x, box.y + box.h + 18);
    },
  };
}

// ---------- 3. a sealed room ----------

// 40 m³ of air. A person uses 24 litres of oxygen an hour and breathes out 20 of carbon dioxide. A pot plant
// (0.2 m² of leaves) in bright light trades 0.08 litres an hour, a little more when the air is rich in CO₂;
// in the dark it uses 0.012. These are middling values from plant and life-support studies.
const AIR = (n, lit) => { let o = 20.9, c = 0.04; const out = []; for (let h = 0; h <= 72; h++) { out.push([h, o, c]); for (let k = 0; k < 20; k++) { const g = n * (lit ? 0.08 * 1.5 * (c / (c + 0.02)) - 0.012 * (c < 0.005 ? 0 : 1) : -0.012), d = 0.05 / 400; o += (g - 24) * d; c = Math.max(0.001, c + (20 - g) * d); } } return out; };

function room(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(17), W = 6.6, D = 3.8, HT = 2.9;
  root.add(s.box(W + 0.2, 0.12, D + 0.2, 'wood', { at: [0, -0.06, 0] }), s.box(W + 0.2, HT, 0.1, 'white', { at: [0, HT / 2, -D / 2 - 0.05] }), s.box(0.1, HT, D, 'white', { at: [-W / 2 - 0.05, HT / 2, 0] }), s.box(0.06, HT, D, 'glass', { opacity: 0.2, at: [W / 2 + 0.03, HT / 2, 0] }));
  const lamp = s.box(3.4, 0.07, 0.5, 'yellow', { at: [-0.4, HT + 0.05, -0.8], plain: true }); lamp.material = lamp.material.clone(); root.add(lamp);
  const who = person(s, { h: 1.75, shirt: 'orange' }); who.position.set(0.9, 0, 0.75); who.rotation.y = 0.25; root.add(who);
  const spots = [];
  for (let k = 0; k < 90; k++) { const x = -W / 2 + 0.3 + (k % 18) * 0.355, z = -D / 2 + 0.62 + Math.floor(k / 18) * 0.52; if (Math.hypot(x - 0.9, z - 0.75) > 0.62) spots.push([x, 0, z]); }
  const shelf = (y) => { root.add(s.box(W, 0.035, 0.52, 'wood', { at: [0, y, -D / 2 + 0.26] }), s.box(0.52, 0.035, D - 0.55, 'wood', { at: [-W / 2 + 0.26, y, 0.25] })); for (let i = 0; i < 26; i++) for (const z of [0.38, 0.14]) spots.push([-W / 2 + 0.14 + i * 0.253, y + 0.02, -D / 2 + z]); for (let i = 0; i < 12; i++) for (const x of [0.38, 0.14]) spots.push([-W / 2 + x, y + 0.02, -D / 2 + 0.72 + i * 0.255]); };
  const boards = root.children.length; for (let y = 0.62; y < HT - 0.3; y += 0.4) shelf(y); const shelves = root.children.slice(boards);
  const pots = s.many(new s.THREE.CylinderGeometry(0.075, 0.055, 0.12, 12), 500, 'brick'), tufts = s.many(s.blob(0.135, 'leaf', { bump: 0.45, seg: 2, flat: true, seed: 4 }).geometry, 500, 'leaf'), q = new s.THREE.Quaternion(), up = new s.THREE.Vector3(0, 1, 0); root.add(pots.mesh, tufts.mesh);
  const size = spots.map(() => rand.range(0.85, 1.15)), green = ['leaf', 'grass', 'green'].map((x) => s.tone(x)); for (let i = 0; i < 500; i++) tufts.tint(i, green[i % 3]);
  const gas = s.many('ball', 150, 'red', { r: 0.042, seg: 1, cast: false }), G = Array.from({ length: 150 }, () => ({ x: [rand.range(-3.1, 3.1), rand.range(0.2, HT - 0.1), rand.range(-1.2, 1.8)], v: [rand.gauss(), rand.gauss(), rand.gauss()] })); root.add(gas.mesh);
  const red = s.tone('red'), dark = s.tone('ink'); let air = AIR(0, true), tick = 0;
  s.label('oxygen', () => root.visible && G[0].x, { side: 'top', plain: true }); s.label('carbon dioxide', () => root.visible && air[Math.round(p.hours)][2] > 0.5 && G[149].x, { side: 'top', plain: true });
  s.anchor('who', () => root.visible && [1, 1.35, 0.95]); s.anchor('air', () => root.visible && (air[Math.round(p.hours)][2] > 0.5 ? G[149].x : [2.2, 2, 0.8])); s.anchor('shelf', () => root.visible && (p.plants > 80 ? [-1.6, 1.25, -D / 2 + 0.45] : [-1.2, 0.3, -0.7])); s.anchor('ceiling', () => root.visible && [-0.2, HT + 0.02, -0.55]);
  return {
    root,
    change() { air = AIR(p.plants, p.lit); lamp.material.color.copy(s.tone(p.lit ? 'yellow' : 'iron')); shelves.forEach((b) => { b.visible = p.plants > 80; }); for (let i = 0; i < 500; i++) if (i < p.plants && spots[i]) { const [x, y, z] = spots[i], k = size[i]; pots.at(i, x, y + 0.06, z, 1); tufts.turn(i, x, y + 0.12 + 0.11 * k, z, k, q.setFromAxisAngle(up, i)); } else { pots.hide(i); tufts.hide(i); } pots.done(); tufts.done(); },
    update(dt, t) {
      const [, o, c] = air[Math.round(p.hours)], nO = Math.round(o / 0.2), nC = Math.round(c / 0.2);
      // Every dot is one part in five hundred of the air in the room; nitrogen is not drawn.
      G.forEach((g, i) => { if (rand() < dt * 1.5) g.v = [rand.gauss(), rand.gauss(), rand.gauss()]; const lim = [[-3.2, 3.2], [0.15, HT - 0.1], [-1.3, 1.85]]; for (let k = 0; k < 3; k++) { g.x[k] += g.v[k] * dt * 0.7; if (g.x[k] < lim[k][0]) { g.x[k] = lim[k][0]; g.v[k] *= -1; } if (g.x[k] > lim[k][1]) { g.x[k] = lim[k][1]; g.v[k] *= -1; } } const isO = i < nO, isC = i >= 150 - nC; if (isO || isC) gas.at(i, ...g.x, isC ? 1.25 : 1).tint(i, isC ? dark : red); else gas.hide(i); }); gas.done();
      const pace = 1.4 + Math.min(3, c) * 1.2; who.joints.body.scale.z = 1 + 0.06 * Math.sin(t * pace); who.joints.head.rotation.x = Math.min(0.35, c * 0.09);
      if ((tick += dt) < 0.12) return; tick = 0;
      const made = p.plants * (p.lit ? 0.12 * (c / (c + 0.02)) : 0);
      s.read('a', `${fmt(made, 0)} litres of oxygen an hour`); s.read('b', `24 litres an hour by the person${p.plants ? `, ${fmt(p.plants * 0.012, 0)} by the plants` : ''}`); s.read('c', `Oxygen ${fmt(o, 1)} %, carbon dioxide ${fmt(c, c < 0.1 ? 2 : 1)} %: ${c < 0.12 ? 'fresh air' : c < 1 ? 'stuffy' : c < 2.5 ? 'heavy air, drowsy' : 'headache, fast breathing: get out'}`);
    },
    chart(ctx, box, c) {
      const m = plot(ctx, { ...box, xmin: 0, xmax: 72, ymin: 0, ymax: 5, xlabel: 'hours', ylabel: '% of the air: carbon dioxide (dark), oxygen lost (red)', c, grid: 5, series: [{ data: air.map(([h, , x]) => [h, x]), color: c.ink }, { data: air.map(([h, o]) => [h, clamp(20.9 - o, 0, 5)]), color: c.bad }] });
      const [h, o, x] = air[Math.round(p.hours)]; dot(ctx, m, h, x, c.ink); dot(ctx, m, h, clamp(20.9 - o, 0, 5), c.bad);
    },
  };
}

// ---------- 4. the oxygen of the whole Earth ----------

// Share of oxygen in the air over time, in per cent: a rough curve, the middle part is only known within a factor of ten.
const PAST = [[4, 0], [2.45, 0.0005], [2.3, 0.8], [2, 0.5], [0.85, 0.5], [0.6, 4], [0.42, 15], [0.3, 30], [0.2, 20], [0, 21]];
const oxygenAt = (a) => { for (let i = 1; i < PAST.length; i++) if (a >= PAST[i][0]) { const [a0, v0] = PAST[i - 1], [a1, v1] = PAST[i]; return v0 + ((v1 - v0) * (a0 - a)) / (a0 - a1); } return 21; };

function planet(s) {
  const { p } = s, root = s.add(s.group());
  const earth = globe(s, { r: 1.15 }); earth.position.set(-2.35, 1.6, 0); root.add(earth);
  // The air holds 1.2 million billion tonnes of oxygen; living things make and use about 1/4000 of it each year.
  const BIG = 1.45, stock = s.ball(1, 'red', { seg: 64, rough: 0.7 }); root.add(stock);
  const speck = BIG / Math.cbrt(4000), made = s.ball(speck, 'green', { at: [2.6, speck, 0.7] }), used = s.ball(speck, 'ink', { at: [2.95, speck, 0.7] }); root.add(made, used);
  s.label('all the oxygen in the air', () => root.visible && p.age < 2.4 && [0.95, stock.scale.x * 2 + 0.05, 0], { side: 'top' }); s.label('made in a year', () => root.visible && p.age < 0.1 && [2.6, speck * 2, 0.7], { side: 'top', plain: true }); s.label('used in a year', () => root.visible && p.age < 0.1 && [2.95, 0, 0.7], { side: 'bottom', plain: true });
  s.anchor('stock', () => root.visible && p.age < 2.4 && [0.95 + stock.scale.x * 0.55, stock.scale.x * 1.4, stock.scale.x * 0.6]); s.anchor('speck', () => root.visible && [2.6, speck, 0.78]); s.anchor('globe', () => root.visible && [-1.7, 2.1, 0.85]);
  let tick = 0;
  return {
    root,
    update(dt, t) {
      earth.rotation.y = t * 0.12; const o = oxygenAt(p.age), r = Math.max(0.0001, BIG * Math.cbrt(o / 21)); stock.scale.setScalar(r); stock.position.set(0.95, r, 0); stock.visible = o > 0.001;
      made.visible = used.visible = p.age < 0.1;
      if ((tick += dt) < 0.12) return; tick = 0;
      s.read('a', p.age < 0.1 ? 'About 300 billion tonnes of oxygen a year' : p.age > 3.2 ? 'None yet' : 'Oxygen from microbes, later also plants'); s.read('b', p.age < 0.1 ? 'Almost exactly the same amount' : p.age > 2.4 ? 'All of it: iron and volcanic gas grab it' : 'A little less than is made'); s.read('c', `${o < 0.01 ? 'Almost no' : `${fmt(o, o < 10 ? 1 : 0)} %`} oxygen in the air`);
    },
    chart(ctx, box, c) {
      const m = plot(ctx, { ...box, xmin: -4, xmax: 0, ymin: 0, ymax: 32, xlabel: 'today', ylabel: '% oxygen in the air over the last 4 billion years (rough)', c, grid: 2, series: [{ data: Array.from({ length: 161 }, (_, i) => [-4 + i / 40, oxygenAt(4 - i / 40)]), color: c.bad }] });
      dot(ctx, m, -p.age, oxygenAt(p.age), c.bad);
    },
  };
}
