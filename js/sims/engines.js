// Heat and work. Three scenes: a four-stroke petrol engine cut open (its pressure is integrated over
// the cycle), a fridge with its refrigerant loop, and two houses heated with the same electricity.
import { fmt, clamp, TAU, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

export default {
  id: 'engines',
  label: 'A petrol engine cut open, with a piston, a spinning crank, two valves and gas particles in the cylinder',
  shadow: 7,
  views: {
    home: { from: [3.6, 6.2, 14.2], at: [0.1, 3.6, 0], tall: true },
    engine: { from: [3.6, 6.2, 14.2], at: [0.1, 3.6, 0], tall: true },
    chamber: { from: [2, 6.9, 7.8], at: [0, 5.1, 0] },
    crank: { from: [3.4, 3.1, 9], at: [0, 2, 0] },
    fridge: { from: [1.7, 4.4, 12], at: [0.75, 2.4, 0] },
    inside: { from: [-0.6, 3.9, 7.2], at: [-1.4, 2.9, 0] },
    outside: { from: [3.8, 3.1, 8.4], at: [2.3, 2.2, 0] },
    valve: { from: [0.9, 4.3, 5.4], at: [0.25, 3.7, 0] },
    pump: { from: [1.7, 4.6, 14], at: [0.6, 1.75, 0] },
    unit: { from: [6.8, 3, 7.8], at: [4.7, 1.3, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'engine', options: [{ value: 'engine', label: 'Engine' }, { value: 'fridge', label: 'Fridge' }, { value: 'pump', label: 'Heat pump' }] },
    speed: { label: 'Turns per second (slow motion)', min: 0, max: 1.2, step: 0.01, value: 0.35, digits: 2, when: (p) => p.mode === 'engine' },
    ratio: { label: 'Squeeze (compression ratio)', min: 4, max: 14, step: 1, value: 10, when: (p) => p.mode === 'engine' },
    spark: { label: 'Spark plug', value: true, when: (p) => p.mode === 'engine' },
    comp: { label: 'Compressor switched on', value: true, when: (p) => p.mode === 'fridge' },
    door: { label: 'Door open', value: false, when: (p) => p.mode === 'fridge' },
    out: { label: 'Outdoor temperature', min: -20, max: 15, step: 1, value: 5, unit: '°C', when: (p) => p.mode === 'pump' },
    flow: { label: 'Water in the radiators', min: 30, max: 65, step: 1, value: 45, unit: '°C', when: (p) => p.mode === 'pump' },
  },
  actions: { suck: 'Suck in', squeeze: 'Squeeze', bang: 'Push', blow: 'Blow out', warm: 'Put warm food in the fridge', again: 'Start again' },
  readouts: { a: 'Now', b: 'Energy in', c: 'Energy out', d: 'In short' },
  notes: {
    piston: { title: 'Piston', text: 'The hot gas pushes it down. That push is where the motion comes from.' },
    crank: { title: 'Crankshaft', text: 'It turns up-and-down into round and round, like your leg on a bicycle pedal.' },
    coldCoil: { title: 'Cold coil', text: 'Inside this pipe a liquid boils at about −20 °C and takes the heat for that from the fridge.' },
    hotCoil: { title: 'Warm grid', text: 'It normally sits at the back of the fridge. Here it is moved to the side so that you can see it.' },
    heater: { title: 'Electric heater', text: 'It turns every bit of electricity into heat. More than one for one is impossible for it.' },
    unit: { title: 'Outdoor unit', text: 'A fan pulls outdoor air past a cold pipe. The air leaves a few degrees colder.' },
  },
  anchors: ['intake', 'exhaust', 'plug', 'gas', 'wheel', 'food', 'compressor', 'narrow', 'kitchen', 'door', 'pile', 'onePile', 'air', 'wire'],
  chart: { height: 140, label: 'Chart for the scene: pressure in the cylinder, temperatures, or heat for each unit of electricity' },

  build(s) {
    const { p } = s;
    s.ground(-0.01);
    const scenes = { engine: engine(s), fridge: fridge(s), pump: houses(s) };
    const stroke = (deg) => { if (p.mode !== 'engine') s.set('mode', 'engine'); scenes.engine.start(deg); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, ratio() { scenes.engine.solve(); }, spark() { scenes.engine.solve(); } },
      act: { warm() { if (p.mode !== 'fridge') s.set('mode', 'fridge'); scenes.fridge.start(); }, suck: () => stroke(20), squeeze: () => stroke(215), bang: () => stroke(342), blow: () => stroke(550), again() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- 1. four-stroke engine ----------

function engine(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5);
  const YC = 1.35, RC = 0.95, L = 2.5, BORE = 1.35, G = 1.33, N = 84, TOP = YC + RC + L + 0.35;
  const pin = (a) => YC + RC * Math.cos(a) + Math.sqrt(L * L - (RC * Math.sin(a)) ** 2); // crank angle a, 0 = top
  // Pressure (bar), volume (1 = largest) and temperature (K) for 720 degrees of crank angle.
  let P = [], V = [], T = [], eff = 0;
  const solve = () => {
    const r = p.ratio, vol = (d) => { const x = (pin((d * TAU) / 360) - pin(Math.PI)) / (2 * RC); return 1 - x * (1 - 1 / r); };
    const heat = p.spark ? 2150 : 0, burn = (d) => { const u = clamp((d - 345) / 50, 0, 1); return 1 - Math.exp(-5 * u ** 3); }; // Wiebe curve: the flame needs 50° of crank angle
    let t = 320, work = 0, prev = 1; P = []; V = []; T = [];
    for (let d = 0; d < 720; d++) {
      const v = vol(d); V[d] = v;
      if (d <= 180) { t = 320; P[d] = 1 - 0.12 * Math.sin((d * Math.PI) / 180); } else if (d <= 540) {
        const v0 = V[d - 1]; t *= (v0 / v) ** (G - 1); t += heat * (burn(d) - burn(d - 1)); if (d > 350) t -= (t - 450) * 0.0045; // some heat leaks into the cylinder wall
        P[d] = (t / 320) / v; work += ((P[d] + prev) / 2) * (v - v0);
      } else { t += (Math.min(t, 900) - t) * 0.03; P[d] = 1 + (P[540] - 1) * Math.exp(-(d - 540) / 12) + 0.12 * Math.sin(((d - 540) * Math.PI) / 180); }
      prev = P[d]; T[d] = t;
    }
    eff = heat ? work / ((heat / 320) / (G - 1)) : 0; // work ÷ heat released, both in units of bar × volume
  };
  solve();
  // Crank side
  const shaft = s.group(); shaft.position.y = YC; root.add(shaft);
  const wheel = s.cyl(1.3, 0.26, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -1.75], seg: 60 }); shaft.add(wheel, s.cyl(0.22, 0.3, 'warn', { rot: [Math.PI / 2, 0, 0], at: [0, 1, -1.72] }), s.cyl(0.24, 3.9, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.5] }));
  for (const z of [-0.38, 0.38]) { const web = s.extrude([[-0.34, 1.2], [0.34, 1.2], [0.5, 0.1], [0.85, -0.5], [0.45, -0.95], [-0.45, -0.95], [-0.85, -0.5], [-0.5, 0.1]], 0.2, 'steel', { bevel: 0.03 }); web.position.z = z - 0.1; shaft.add(web); }
  shaft.add(s.cyl(0.2, 0.9, 'copper', { rot: [Math.PI / 2, 0, 0], at: [0, RC, 0] }));
  root.add(s.box(3.6, 0.22, 3.4, 'iron', { r: 0.05, at: [0, 0.02, -0.6] }), s.box(0.5, 1.3, 0.3, 'iron', { at: [0, 0.7, -1.2] }), s.box(0.5, 1.3, 0.3, 'iron', { at: [0, 0.7, 1.15] }));
  const rod = s.group(s.box(0.3, L, 0.24, 'copper', { r: 0.05, at: [0, L / 2, 0] }), s.cyl(0.33, 0.3, 'copper', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.24, 0.3, 'copper', { rot: [Math.PI / 2, 0, 0], at: [0, L, 0] })); root.add(rod);
  const piston = s.group(s.cyl(BORE - 0.03, 0.62, 'sun', { at: [0, 0.04, 0], metal: 0.3, rough: 0.4 }), s.cyl(BORE - 0.01, 0.05, 'iron', { at: [0, 0.2, 0] }), s.cyl(BORE - 0.01, 0.05, 'iron', { at: [0, 0.06, 0] })); root.add(piston); piston.children[0].material = s.mat('steel', { rough: 0.45 });
  // Cylinder wall and head: the front half is cut away.
  const half = { from: Math.PI * 0.5, arc: Math.PI };
  root.add(s.lathe([[BORE + 0.02, 2.75], [BORE + 0.34, 2.75], [BORE + 0.34, TOP + 0.62], [BORE + 0.02, TOP + 0.62], [BORE + 0.02, 2.75]], 'stone', half));
  for (let i = 0; i < 6; i++) root.add(s.lathe([[BORE + 0.33, 3.2 + i * 0.38], [BORE + 0.62, 3.2 + i * 0.38], [BORE + 0.62, 3.28 + i * 0.38], [BORE + 0.33, 3.28 + i * 0.38]], 'stone', half));
  const head = s.group(); root.add(head);
  head.add(s.lathe([[0, 0.02], [BORE, 0.02], [BORE, 0.4], [0, 0.4], [0, 0.02]], 'steel', half));
  const pipe = (k, name) => s.tube([[k * 0.62, 0.35, -0.05], [k * 0.72, 0.85, -0.1], [k * 1.4, 1.2, -0.2], [k * 2.6, 1.25, -0.25]], 0.33, name, { opacity: 0.45, seg: 40, cast: false }); head.add(pipe(-1, 'sky'), pipe(1, 'orange'));
  const curve = (k) => new THREE.CatmullRomCurve3([[k * 0.62, -0.15, 0], [k * 0.62, 0.35, -0.05], [k * 0.72, 0.85, -0.1], [k * 1.4, 1.2, -0.2], [k * 2.75, 1.25, -0.25]].map((q) => new THREE.Vector3(...q))), ways = [curve(-1), curve(1)];
  const valves = [-1, 1].map((k) => { const v = s.group(s.cyl(0.06, 1.5, 'white', { at: [0, 0.75, 0] }), s.cyl(0.06, 0.16, 'white', { top: 0.06, at: [0, 0.12, 0] }), s.cyl(0.42, 0.08, 'white', { top: 0.34, at: [0, 0.02, 0] })); v.position.set(k * 0.62, 0, 0); head.add(v); const cam = s.extrude(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * TAU, r = 0.24 + 0.2 * Math.max(0, Math.cos(a)) ** 4; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.22, 'gold', { bevel: 0.01 }); cam.position.set(k * 0.62, 1.78, -0.11); head.add(cam); return { v, cam, k }; });
  head.add(s.cyl(0.13, 0.75, 'white', { at: [0, 0.72, 0.12] }), s.cyl(0.1, 0.2, 'steel', { at: [0, 0.3, 0.12] }), s.cyl(0.03, 0.18, 'copper', { at: [0, 0.02, 0.12] }));
  const flash = s.glow('yellow', 1.5, { opacity: 0.9 }); flash.position.set(0, -0.12, 0.25); head.add(flash);
  const gas = s.many('ball', N, 'sky', { r: 0.085, cast: false }); root.add(gas.mesh);
  const Q = Array.from({ length: N }, (_, i) => ({ x: 0, z: 0, u: 0.5, vx: rand.gauss(), vz: rand.gauss(), vu: rand.gauss(), k: (i + 0.5) / N, w: rand.range(0, 0.5), fuel: i % 6 === 0 }));
  const put = (q) => { const r = Math.sqrt(rand()) * 1.2, a = rand() * TAU; q.x = Math.cos(a) * r; q.z = Math.sin(a) * r * 0.95; q.u = rand(); }; Q.forEach(put);
  const push = [-0.55, 0.55].map((x) => { const a = s.arrow('hot', { r: 0.07 }); root.add(a); return [a, x]; });
  const names = ['1. Suck in', '2. Squeeze', '3. Bang: push', '4. Blow out'], tag = s.label('', () => root.visible && [2.05, 4.3, 0.6], { side: 'right', tone: 'hot' });
  s.label('air and fuel', () => root.visible && [-2.6, head.position.y + 1.65, 0], { side: 'top', plain: true }); s.label('exhaust gas', () => root.visible && [2.6, head.position.y + 1.65, 0], { side: 'top', plain: true });
  let deg = 0, clock = 0, crown = 4;
  const at = (x, y, z) => () => root.visible && [x, typeof y === 'function' ? y() : y, z];
  s.anchor('piston', at(-0.75, () => crown - 0.25, 1.15)); s.anchor('crank', at(0.35, 1.2, 0.5)); s.anchor('wheel', at(1.02, 1.95, -1.6)); s.anchor('gas', at(0.3, () => (crown + head.position.y) / 2, 0.6)); s.anchor('intake', at(-1.9, () => head.position.y + 1.3, 0.1)); s.anchor('exhaust', at(1.9, () => head.position.y + 1.3, 0.1)); s.anchor('plug', at(0, () => head.position.y + 0.85, 0.25));
  const cool = s.tone('sky'), green = s.tone('green'), hot = s.tone('orange'), red = s.tone('hot'), grey = s.tone('grey'), mix = new THREE.Color(), pos = new THREE.Vector3();
  return {
    root, solve,
    start(from = 0) { deg = from; solve(); clock = 1; },
    update(dt) {
      deg = (deg + p.speed * 360 * dt) % 720; const i = Math.floor(deg), a = (deg * TAU) / 360, st = Math.floor(deg / 180), y = pin(a);
      shaft.rotation.z = -a; const cx = RC * Math.sin(a), cy = YC + RC * Math.cos(a); rod.position.set(cx, cy, 0); rod.rotation.z = Math.atan2(cx, y - cy); piston.position.y = y; crown = y + 0.35;
      head.position.y = TOP + (2 * RC) / (p.ratio - 1);
      const lift = [st === 0 ? Math.sin(a) : 0, st === 3 ? Math.sin(((deg - 540) * TAU) / 360) : 0]; valves.forEach((o, k) => { o.v.position.y = -0.34 * Math.max(0, lift[k]); o.cam.rotation.z = -((deg - (k ? 630 : 90)) / 2) * (TAU / 360) + Math.PI; });
      const spark = p.spark && deg > 345 && deg < 372; flash.visible = spark && !s.calm; flash.material.opacity = 0.9;
      const Tn = T[i], v = 0.5 * Math.sqrt(Tn / 320), room = head.position.y - 0.12 - crown - 0.09, full = (crown - pin(Math.PI) - 0.35) / (2 * RC); // full: 1 at the top, 0 at the bottom
      Q.forEach((q, n) => {
        const inn = st === 0 ? clamp((1 - full) * 1.25 - q.k * 0.95, 0, 0.3) / 0.3 : 1, gone = st === 3 ? clamp(full * 1.25 - q.k * 0.95, 0, 0.3) / 0.3 : 0;
        const slow = p.speed ? clamp(p.speed * 3, 0.3, 1) : 0; q.x += q.vx * v * dt * slow; q.z += q.vz * v * dt * slow; q.u += (q.vu * v * dt * slow) / Math.max(0.35, room);
        const r = Math.hypot(q.x, q.z); if (r > 1.24) { const nx = q.x / r, nz = q.z / r, d = q.vx * nx + q.vz * nz; if (d > 0) { q.vx -= 2 * d * nx; q.vz -= 2 * d * nz; } q.x = nx * 1.24; q.z = nz * 1.24; } if (q.u < 0) { q.u = 0; q.vu = Math.abs(q.vu); } if (q.u > 1) { q.u = 1; q.vu = -Math.abs(q.vu); }
        let x = q.x, z = q.z, yy = crown + 0.09 + q.u * Math.max(0, room), k = 1;
        if (inn < 1) { if (inn <= 0) return gas.hide(n); ways[0].getPoint(1 - Math.min(1, inn * 1.4), pos); const e = clamp((inn - 0.71) / 0.29, 0, 1); x += (pos.x - x) * (1 - e); z += (pos.z - z) * (1 - e); yy += (pos.y + head.position.y - yy) * (1 - e); k = Math.min(1, inn * 4); }
        if (gone > 0) { if (gone >= 1) return gas.hide(n); ways[1].getPoint(clamp((gone - 0.3) / 0.7, 0, 1), pos); const e = clamp(gone / 0.3, 0, 1); x += (pos.x - x) * e; z += (pos.z - z) * e; yy += (pos.y + head.position.y - yy) * e; k = Math.min(1, (1 - gone) * 4); }
        const burnt = p.spark && deg > 347 && Math.hypot(q.x, q.z) < ((deg - 345) / 45) * 1.35; // the flame spreads out from the plug
        if (burnt) mix.lerpColors(red, hot, clamp((Tn - 900) / 1500, 0, 1)); else mix.copy(q.fuel ? green : cool); if (st === 3 && p.spark) mix.lerpColors(red, grey, clamp((deg - 540) / 130, 0, 1)); gas.tint(n, mix);
        return gas.at(n, x, yy, z, k);
      }); gas.done();
      const F = st === 2 ? clamp(P[i] / 60, 0, 1) : 0; push.forEach(([q, x]) => { q.set([x, crown + 0.95 * F + 0.18, 0.95], [x, crown + 0.02, 0.95]); q.visible = F > 0.03; });
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.set(names[st]); s.read('a', `${names[st].slice(3)}: ${fmt(P[i], P[i] < 10 ? 1 : 0)} × air pressure`); s.read('b', p.spark ? '100 % from burning fuel' : 'None: the fuel does not burn'); s.read('c', `${fmt(eff * 100)} % pushes the piston, the rest leaves as heat`); s.read('d', p.spark ? `Peak ${fmt(Math.max(...P))} × air pressure` : 'A starter motor has to turn it');
    },
    chart(ctx, w, h, c) {
      const top = 90, d = V.map((v, i) => [v, P[i]]), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 0, xmax: 1.02, ymax: top, c, xlabel: 'room above the piston', series: [{ data: d.slice(180, 361), color: c.cold, width: 2.5 }, { data: d.slice(360, 541), color: c.hot, width: 2.5 }, { data: [...d.slice(541), ...d.slice(0, 180)], color: c.muted, width: 1.5 }] });
      for (const v of [0, 40, 80]) label(ctx, `${v} ×`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'pressure in the cylinder', mx(0.4), my(top) + 12, { color: c.muted, size: 11 }); label(ctx, 'push', mx(0.5), my(P[430] || 0) - 8, { color: c.hot, size: 12 });
      const i = Math.floor(deg); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(V[i]), my(P[i]), 5.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 2. fridge ----------

function fridge(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), Z = -0.35;
  // Cabinet: thick insulated walls, a see-through door. The coil on the back wall is the cold end of the loop.
  const X0 = -3.05, X1 = -0.05, H = 4.5;
  root.add(s.box(X1 - X0, H, 0.22, 'white', { at: [(X0 + X1) / 2, H / 2 + 0.1, -0.95] }), s.box(0.2, H, 1.9, 'white', { at: [X0, H / 2 + 0.1, -0.1] }), s.box(0.2, H, 1.9, 'white', { at: [X1, H / 2 + 0.1, -0.1] }), s.box(X1 - X0 + 0.2, 0.2, 1.9, 'white', { at: [(X0 + X1) / 2, H + 0.1, -0.1] }), s.box(X1 - X0 + 0.2, 0.2, 1.9, 'white', { at: [(X0 + X1) / 2, 0.1, -0.1] }));
  for (const y of [1.05, 2.05]) root.add(s.box(X1 - X0 - 0.25, 0.05, 1.5, 'glass', { at: [(X0 + X1) / 2, y, -0.05], opacity: 0.55 }));
  const door = s.group(s.box(X1 - X0 + 0.1, H, 0.07, 'glass', { at: [(X1 - X0) / 2, H / 2 + 0.1, 0], opacity: 0.16, cast: false }), ...[[(X1 - X0) / 2, 0.16, X1 - X0 + 0.15, 0.12], [(X1 - X0) / 2, H + 0.04, X1 - X0 + 0.15, 0.12]].map(([x, y, w, h]) => s.box(w, h, 0.12, 'white', { at: [x, y, 0] })), s.box(0.12, H, 0.12, 'white', { at: [0, H / 2 + 0.1, 0] }), s.box(0.12, H, 0.12, 'white', { at: [X1 - X0, H / 2 + 0.1, 0] }), s.box(0.09, 0.9, 0.14, 'steel', { at: [X1 - X0 - 0.12, 2.3, 0.12] })); door.position.set(X0, 0, 0.92); root.add(door);
  // Food
  const milk = s.group(s.box(0.42, 0.62, 0.42, 'white', { at: [0, 0.31, 0] }), s.box(0.43, 0.22, 0.43, 'accent', { at: [0, 0.3, 0] }), s.extrude([[-0.21, 0], [0.21, 0], [0, 0.22]], 0.4, 'white', { at: [0, 0.62, 0] })); milk.position.set(-2.55, 1.08, 0.1);
  const apple = (x, y, z, c) => s.group(s.blob(0.2, c, { bump: 0.05, seed: 2, at: [0, 0.19, 0] }), s.cyl(0.02, 0.14, 'darkwood', { at: [0.02, 0.42, 0] })).translateX(x).translateY(y).translateZ(z);
  root.add(milk, apple(-1.85, 1.08, 0.2, 'red'), apple(-1.45, 1.08, 0, 'red'), apple(-1.35, 1.08, 0.45, 'green'), s.extrude([[0, 0], [0.8, 0], [0, 0.42]], 0.4, 'yellow', { at: [-0.95, 1.08, -0.1] }), s.blob(0.36, 'leaf', { bump: 0.25, seed: 4, seg: 3, at: [-2.4, 0.52, 0.15] }), s.blob(0.3, 'orange', { bump: 0.06, seed: 6, squash: [1, 0.85, 1], at: [-1.55, 0.45, 0.2] }), s.cyl(0.24, 0.42, 'glass', { at: [-0.7, 0.42, 0.15], opacity: 0.7 }), s.cyl(0.25, 0.08, 'red', { at: [-0.7, 0.66, 0.15] }));
  // The refrigerant loop. [point, …] with the property zones: how dense and how warm the fluid is.
  const pts = [], zone = []; const add = (z, ...q) => q.forEach((v) => { pts.push(new THREE.Vector3(v[0], v[1], v[2] ?? Z)); zone.push(z); });
  const rows = [4.05, 3.7, 3.35, 3, 2.65]; rows.forEach((y, i) => { const l = -2.65, r = -0.5; add(0, ...(i % 2 ? [[l, y, -0.68], [r, y, -0.68]] : [[r, y, -0.68], [l, y, -0.68]])); }); // 0 evaporator (ends at the left)
  add(1, [-2.65, 2.35, -0.68], [-0.4, 2.35, -0.68], [0.4, 2.35, -0.5], [0.4, 0.6, -0.1], [1.3, 0.6, 0]); // 1 cold gas to the compressor
  add(2, [2.3, 0.6, 0], [4.15, 0.6, 0], [4.15, 3.95, 0]); // 2 hot gas
  [3.95, 3.55, 3.15, 2.75, 2.35, 1.95].forEach((y, i) => add(3, ...(i % 2 ? [[1.45, y, 0], [3.75, y, 0]] : [[3.75, y, 0], [1.45, y, 0]]))); // 3 condenser
  add(4, [3.75, 1.5, 0], [0.95, 1.5, 0], [0.95, 4.05, 0], [0.7, 4.05, -0.1]); // 4 warm liquid
  add(5, [-0.2, 4.05, -0.6]); // 5 through the narrow tube, back into the cold coil
  const seg = [0]; for (let i = 1; i <= pts.length; i++) seg.push(seg[i - 1] + pts[i % pts.length].distanceTo(pts[i - 1])); const LEN = seg[pts.length];
  const spot = (d, out) => { let i = 0; while (i < pts.length - 1 && seg[i + 1] < d) i++; const f = (d - seg[i]) / Math.max(1e-6, seg[i + 1] - seg[i]); out.lerpVectors(pts[i], pts[(i + 1) % pts.length], f); return zone[i]; };
  const range = zone.reduce((o, z, i) => { o[z] = [Math.min(o[z]?.[0] ?? 1e9, seg[i]), Math.max(o[z]?.[1] ?? 0, seg[i + 1])]; return o; }, []);
  const [e0, e1] = range[0], [c0, c1] = range[3]; const dens = (d, z) => (z === 0 ? 1 - 0.78 * ((d - e0) / (e1 - e0)) : z === 1 ? 0.22 : z === 2 ? 0.42 : z === 3 ? 0.42 + 0.58 * ((d - c0) / (c1 - c0)) : 1), warm = (d, z) => [-20, -8, 62, 62 - 24 * Math.min(1, ((d - c0) / (c1 - c0)) * 4), 36, 36][z];
  // The same mass passes every point each second, so thin gas has to move faster than dense liquid.
  const M = 900, cum = [0], tmp = new THREE.Vector3(); for (let i = 1; i <= M; i++) { const d = ((i - 0.5) / M) * LEN; cum.push(cum[i - 1] + dens(d, spot(d, tmp))); }
  const inv = (m) => { const q = m * cum[M]; let a = 0, b = M; while (b - a > 1) { const c = (a + b) >> 1; if (cum[c] > q) b = c; else a = c; } return ((a + (q - cum[a]) / (cum[b] - cum[a])) / M) * LEN; };
  const tubes = [[0, 'cold', 0.115], [1, 'cold', 0.115], [2, 'hot', 0.115], [3, 'orange', 0.115], [4, 'orange', 0.115], [5, 'copper', 0.05]]; tubes.forEach(([z, c, r]) => { const path = pts.filter((_, i) => zone[i] === z), first = pts[(zone.lastIndexOf(z) + 1) % pts.length]; for (let i = 0; i < path.length; i++) { const a = path[i], b = path[i + 1] || first, l = a.distanceTo(b); if (l < 0.01) continue; const m = s.cyl(r, l, c, { opacity: z === 5 ? 1 : 0.3, seg: 14, cast: false }); m.position.lerpVectors(a, b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); root.add(m); if (z !== 5) { const j = s.ball(r, c, { opacity: 0.3, cast: false }); j.position.copy(a); root.add(j); } } });
  for (let i = 0; i < 12; i++) root.add(s.cyl(0.022, 2.35, 'iron', { at: [1.6 + i * 0.18, 2.95, -0.13], cast: false })); // cooling wires
  const N = 210, ref = s.many('ball', N, 'cold', { r: 0.062, cast: false }); root.add(ref.mesh);
  const pump = s.group(s.lathe([[0, 0], [0.62, 0.02], [0.68, 0.2], [0.68, 0.62], [0.5, 0.95], [0, 1.02]], 'black', { rough: 0.5 }), ...[-0.4, 0.4].map((x) => s.box(0.2, 0.12, 0.5, 'iron', { at: [x, -0.03, 0] }))); pump.position.set(1.8, 0.1, 0); root.add(pump);
  root.add(s.tube([[2.2, 0.35, 0.5], [2.9, 0.12, 1], [3.7, 0.08, 1.2], [4.8, 0.08, 1.2]], 0.05, 'ink'), s.box(0.4, 0.3, 0.3, 'white', { r: 0.05, at: [4.9, 0.15, 1.2] }));
  const inward = [[-2.3, 1.75], [-1.55, 1.75], [-0.85, 1.75]].map(([x, y]) => { const a = s.arrow('hot', { r: 0.06 }); root.add(a); return [a, x, y]; }), outward = [[1.9, 3.75], [2.6, 3.95], [3.3, 3.75], [2.25, 2.35], [2.95, 2.35]].map(([x, y]) => { const a = s.arrow('hot', { r: 0.07 }); root.add(a); return [a, x, y]; }), volt = s.arrow('warn', { r: 0.08 }); root.add(volt);
  const tin = s.label('', () => root.visible && [-1.55, 4.85, 0.6], { side: 'top', tone: 'cold' }), tk = s.label('', () => root.visible && [4.6, 4.35, 0], { side: 'top', tone: 'hot' }); s.label('compressor', () => root.visible && [1.8, 0.35, 0.7], { side: 'bottom', plain: true });
  const at = (x, y, z) => () => root.visible && [x, y, z];
  s.anchor('coldCoil', at(-2.1, 3.35, -0.5)); s.anchor('hotCoil', at(2.6, 2.95, 0.1)); s.anchor('compressor', at(1.6, 0.85, 0.55)); s.anchor('narrow', at(0.3, 4.05, -0.3)); s.anchor('food', at(-1.75, 1.35, 0.35)); s.anchor('kitchen', at(3.3, 3.3, 0.3)); s.anchor('door', () => root.visible && [X0 + Math.cos(turn) * 2.6, 3, 0.92 + Math.sin(turn) * 2.6]);
  let Tin = 20, Tk = 20, flow = 0, on = true, time = 0, clock = 0, hist = [], turn = 0; const cold = s.tone('cold'), hot = s.tone('hot'), mid = s.tone('orange'), mix = new THREE.Color();
  const W = 80, COP = 1.6; // W of electricity; heat lifted per unit of electricity
  return {
    root,
    start() { Tin = 20; Tk = 20; time = 0; hist = []; on = true; clock = 1; },
    update(dt, t) {
      const h = dt * 300; time += h; // one second here is five minutes
      turn += ((p.door ? 1.25 : 0) - turn) * Math.min(1, dt * 4); door.rotation.y = -turn;
      if (Tin < 3.5) on = false; if (Tin > 5.5) on = true; const run = p.comp && on;
      const leak = (1.5 + (p.door ? 24 : 0)) * (Tk - Tin), Qc = run ? W * COP : 0, Qh = run ? W * (COP + 1) : 0;
      Tin += ((leak - Qc) * h) / 8.5e4; Tk += ((Qh - leak - 10 * (Tk - 20)) * h) / 3e5;
      flow += ((run ? 1 : 0) - flow) * Math.min(1, dt * 3); phase = (phase + flow * dt * 0.05) % 1;
      for (let i = 0; i < N; i++) { const d = inv((i / N + phase) % 1), z = spot(d, tmp), T = Tin + (warm(d, z) - Tin) * Math.max(flow, z ? 0.25 : 0.1), j = z === 5 ? 0 : 0.045; ref.at(i, tmp.x + Math.sin(i * 7.1) * j, tmp.y + Math.cos(i * 5.3) * j, tmp.z + Math.sin(i * 3.7) * j, z === 5 ? 0.6 : 1); ref.tint(i, T < 20 ? mix.lerpColors(cold, mid, clamp((T + 20) / 45, 0, 1)) : mix.lerpColors(mid, hot, clamp((T - 30) / 25, 0, 1))); } ref.done();
      const b = 0.06 * Math.sin(t * 5), k = flow * clamp((Tin + 12) / 20, 0.5, 1.2); inward.forEach(([a, x, y]) => { a.set([x, y + b, 0], [x, y + b + 0.7 * k, -0.4]); a.visible = flow > 0.1; }); outward.forEach(([a, x, y]) => { a.set([x, y + b, 0.35], [x, y + b + 0.95 * flow, 0.35]); a.visible = flow > 0.1; }); volt.set([3.4 + b, 0.95, 0.9], [2.55 + b, 0.72, 0.5]); volt.visible = flow > 0.1;
      pump.position.x = 1.8 + (run && !s.calm ? 0.008 * Math.sin(t * 60) : 0);
      if ((clock += dt) < 0.1) return; clock = 0;
      hist.push([time / 3600, Tin, Tk]); if (hist.length > 900) hist.shift();
      tin.set(`inside ${fmt(Tin)} °C`); tk.set(`kitchen ${fmt(Tk, 1)} °C`); s.read('a', `Inside ${fmt(Tin, 1)} °C, kitchen ${fmt(Tk, 1)} °C, after ${fmt(time / 3600, 1)} h`); s.read('b', run ? `${W} W electricity + ${fmt(Qc)} W heat out of the fridge` : p.comp ? 'Cold enough: compressor rests' : 'Compressor off'); s.read('c', run ? `${fmt(Qh)} W heat into the kitchen` : 'No heat pumped'); s.read('d', p.door ? 'An open fridge warms the kitchen' : run ? 'Heat is carried out of the fridge' : 'Heat leaks slowly back in');
    },
    chart(ctx, w, h, c) {
      const end = hist.length ? hist[hist.length - 1][0] : 1, a = Math.max(0, end - 9), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 120, h: h - 36, xmin: a, xmax: Math.max(3, end), ymin: 0, ymax: 28, c, xlabel: 'hours', series: [{ data: hist.map((q) => [q[0], q[2]]).filter((q) => q[0] >= a), color: c.hot }, { data: hist.map((q) => [q[0], q[1]]).filter((q) => q[0] >= a), color: c.cold }] });
      for (const v of [0, 10, 20]) label(ctx, `${v} °C`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); const x = mx(Math.max(3, end)) + 6, ya = my(Tk), yb = my(Tin); label(ctx, 'kitchen', x, ya + 4, { color: c.hot }); label(ctx, 'inside', x, Math.max(yb, ya + 14) + 4, { color: c.cold });
    },
  };
}
let phase = 0;

// ---------- 3. two houses, the same electricity ----------

// Coefficient of performance: 42 % of the best value nature allows (Carnot) between the outdoor air and
// the water in the radiators. That is typical of measured air-to-water heat pumps.
const cop = (out, flow) => (0.42 * (flow + 273.15)) / Math.max(5, flow - out);

function houses(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), W = 3, D = 2.4, HH = 2.2;
  const lawn = s.cyl(7.6, 0.08, 'grass', { at: [0.4, -0.05, 0], seg: 70, receive: true }); lawn.material = lawn.material.clone(); lawn.scale.z = 0.52; root.add(lawn);
  const build = (x) => { const g = s.group(s.box(W, 0.12, D, 'wood', { at: [0, 0.06, 0] }), s.box(W, HH, 0.14, 'fat', { at: [0, HH / 2, -D / 2] }), s.box(0.14, HH, D, 'white', { at: [-W / 2, HH / 2, 0] }), s.box(0.14, HH, D, 'white', { at: [W / 2, HH / 2, 0] }), s.extrude([[-W * 0.6, 0], [W * 0.6, 0], [0, 1.25]], D * 1.06, 'brick', { at: [0, HH, 0] }), s.box(0.6, 0.6, 0.05, 'sky', { at: [-0.85, 1.4, -D / 2 + 0.1] })); g.position.x = x; root.add(g); return g; };
  const A = build(-3.3), B = build(1.7);
  const p1 = person(s, { h: 1.15, shirt: 'accent' }), p2 = person(s, { h: 1.15, shirt: 'green', hair: 'black' }); p1.position.set(-4.35, 0.12, 0.35); p2.position.set(0.7, 0.12, 0.35); root.add(p1, p2);
  // Electric heater on the left, radiator on the right
  const coils = [0.35, 0.5, 0.65].map((y) => s.cyl(0.035, 0.75, 'lava', { rot: [0, 0, Math.PI / 2], at: [-3.1, y, -0.75], glow: 0.7 })); root.add(s.box(0.95, 0.65, 0.14, 'iron', { r: 0.04, at: [-3.1, 0.5, -0.86] }), ...coils); for (let i = 0; i < 6; i++) root.add(s.box(0.12, 0.65, 0.12, 'white', { r: 0.04, at: [1.6 + i * 0.16, 0.52, -0.95] }));
  // Outdoor unit with a fan
  const unit = s.group(s.box(1.25, 1.15, 0.6, 'bone', { r: 0.05, at: [0, 0.68, 0] }), s.cyl(0.46, 0.04, 'iron', { rot: [Math.PI / 2, 0, 0], at: [-0.12, 0.68, 0.3] }), s.ring(0.47, 0.035, 'steel', { at: [-0.12, 0.68, 0.33] }), s.box(1.35, 0.1, 0.4, 'stone', { at: [0, 0.05, 0] })); unit.position.set(4.7, 0, 0.35); root.add(unit);
  const fan = s.group(...[0, 1, 2].map((i) => s.box(0.36, 0.15, 0.03, 'white', { r: 0.02, at: [Math.cos(i * 2.094) * 0.2, Math.sin(i * 2.094) * 0.2, 0], rot: [0.35, 0, i * 2.094] }))); fan.position.set(-0.12, 0.68, 0.34); unit.add(fan); root.add(s.tube([[4.05, 0.45, 0.2], [3.6, 0.45, 0.1], [3.15, 0.45, 0], [2.6, 0.4, -0.8]], 0.07, 'copper'));
  // Power line
  root.add(s.cyl(0.07, 3.6, 'darkwood', { at: [-0.8, 1.8, -1.6] }), s.box(0.9, 0.09, 0.09, 'darkwood', { at: [-0.8, 3.4, -1.6] })); const wires = [[[-1.2, 3.45, -1.6], [-1.6, 2.3, -1.45], [-1.9, 1.75, -1.2], [-2.6, 0.6, -0.8]], [[-0.4, 3.45, -1.6], [0, 2.45, -1.45], [0.3, 1.9, -1.35], [1.9, 1.75, -1.35], [3.4, 1.4, -0.5], [4.3, 1.1, 0.1]]]; wires.forEach((w) => root.add(s.tube(w, 0.025, 'ink', { seg: 50 })));
  const path = (q) => new THREE.CatmullRomCurve3(q.map((v) => new THREE.Vector3(...v))), way = wires.map(path), into = path([[4.5, 0.75, 0.35], [3.7, 0.7, 0.3], [2.9, 0.75, 0.1], [2.2, 0.8, -0.4]]), airways = Array.from({ length: 7 }, (_, i) => path([[7.4, 0.5 + (i % 4) * 0.7, -1.2 + ((i * 0.61) % 1) * 2.6], [6.2, 0.7 + (i % 4) * 0.35, -0.3 + ((i * 0.61) % 1) * 1.2], [4.9, 0.7, 0.35]]));
  // One cube is one kilowatt-hour. The piles show one hour of heating.
  const box = new THREE.BoxGeometry(0.42, 0.42, 0.42), cubes = s.many(box, 24, 'warn', { r: 1 }), run = s.many(box, 40, 'warn', { r: 1, cast: false }); root.add(cubes.mesh, run.mesh); const elec = s.tone('yellow'), heat = s.tone('orange');
  const snow = s.many('ball', 90, 'white', { r: 0.045, cast: false }); root.add(snow.mesh); const flakes = Array.from({ length: 90 }, () => [rand.range(-6.5, 7.5), rand() * 5, rand.range(-2.8, 2.8)]);
  const la = s.label('', () => root.visible && [-2.35, 1.2, 0.6], { side: 'top', tone: 'hot' }), lb = s.label('', () => root.visible && [2.65, tall + 0.35, 0.6], { side: 'top', tone: 'hot' }), lt = s.label('', () => root.visible && [5.9, 3.1, 0], { side: 'top', tone: 'cold' });
  const at = (x, y, z) => () => root.visible && [x, y, z]; let tall = 1, t0 = 0, clock = 0, cp = 3;
  s.anchor('heater', at(-3.1, 0.7, -0.7)); s.anchor('unit', at(4.95, 1.15, 0.7)); s.anchor('onePile', at(-2.35, 0.4, 0.75)); s.anchor('pile', () => root.visible && [2.65, Math.max(0.75, tall * 0.62), 0.8]); s.anchor('air', at(6.1, 1.3, 0.4)); s.anchor('wire', at(-0.4, 3.45, -1.55));
  const green = s.tone('grass'), white = s.tone('white');
  return {
    root, start() { t0 = 0; clock = 1; },
    update(dt, t) {
      t0 += dt; cp += (cop(p.out, p.flow) - cp) * Math.min(1, dt * 3); fan.rotation.z = -t * 7;
      lawn.material.color.lerpColors(green, white, clamp((1 - p.out) / 4, 0, 1)); coils.forEach((c) => { c.scale.y = 1; });
      p1.pose?.({ lArm: [0, 0, 0.15 + 0.03 * Math.sin(t * 1.5)] }); p2.pose?.({ lArm: [0, 0, 0.15 + 0.03 * Math.sin(t * 1.3)] });
      const grow = clamp(t0 / 1.5, 0, 1), pile = (x, n, from) => { for (let i = 0; i < 12; i++) { const f = clamp(n * grow - i, 0, 1); if (f <= 0.01) { cubes.hide(from + i); continue; } cubes.turn(from + i, x, 0.12 + i * 0.45 + f * 0.21, 0.6, [1, f, 1], still); cubes.tint(from + i, i ? heat : elec); } }; const still = quiet ??= new THREE.Quaternion(); pile(-2.35, 1, 0); pile(2.65, cp, 12); cubes.done(); tall = 0.12 + cp * 0.45;
      // Moving cubes: electricity along the wires, heat from the air through the unit into the house.
      let k = 0; const go = (c, u, col, z) => { if (k >= 40) return; c.getPoint(clamp(u, 0, 1), spot); run.at(k, spot.x, spot.y, spot.z, z); run.tint(k, col); k += 1; };
      const v = 0.2; for (let i = 0; i < 4; i++) { const u = (t * v + i / 4) % 1; go(way[0], u, elec, 0.36); go(way[1], u, elec, 0.36); }
      const n = Math.round((cp - 1) * 6); for (let i = 0; i < n; i++) { const u = (t * v + i / n) % 1; go(airways[i % 7], u, heat, 0.55 * clamp(u * 5, 0, 1)); }
      const m = Math.round(cp * 2); for (let i = 0; i < m; i++) { const u = (t * v * 2 + i / m) % 1; go(into, u, i % Math.max(1, Math.round(cp)) ? heat : elec, 0.36); } for (; k < 40; k++) run.hide(k); run.done();
      flakes.forEach((f, i) => { if (p.out > 0) return snow.hide(i); f[1] -= dt * 0.7; if (f[1] < 0) f[1] = 5; const inside = f[1] < 3.3 && ((f[0] > -5.1 && f[0] < -1.5) || (f[0] > -0.1 && f[0] < 3.5)) && Math.abs(f[2]) < 1.4; return inside ? snow.hide(i) : snow.at(i, f[0] + Math.sin(t + i) * 0.1, f[1], f[2], 1); }); snow.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      la.set('1 kWh of heat'); lb.set(`${fmt(cp, 1)} kWh of heat`); lt.set(`outside ${fmt(p.out).replace('-', '−')} °C`); s.read('a', `Outside ${fmt(p.out).replace('-', '−')} °C, radiators ${fmt(p.flow)} °C`); s.read('b', `Heat pump: 1 kWh electricity + ${fmt(cp - 1, 1)} kWh from the outdoor air`); s.read('c', `${fmt(cp, 1)} kWh of heat (electric heater: 1 kWh)`); s.read('d', `${fmt(cp, 1)} times as much heat as the electric heater`);
    },
    chart(ctx, w, h, c) {
      const d = []; for (let q = -20; q <= 15; q++) d.push([q, cop(q, p.flow)]); const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: -20, xmax: 15, ymax: 8, c, xlabel: 'outdoor temperature (°C)', series: [{ data: d, color: c.hot, width: 3 }, { data: [[-20, 1], [15, 1]], color: c.warn, dash: [6, 5], width: 2 }] });
      for (const v of [1, 4, 8]) label(ctx, `${v}`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'heat for each unit of electricity', mx(-20) + 6, my(8) + 12, { color: c.muted, size: 11 }); label(ctx, 'electric heater', mx(15) - 4, my(1) - 6, { color: c.warn, size: 12, align: 'right' });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.out), my(cop(p.out, p.flow)), 6, 0, 7); ctx.fill(); label(ctx, fmt(cop(p.out, p.flow), 1), mx(p.out), my(cop(p.out, p.flow)) - 11, { color: c.hot, align: 'center' });
    },
  };
}
let quiet = null; const spot = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };
