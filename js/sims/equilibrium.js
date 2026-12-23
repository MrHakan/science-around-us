// Balance that never stops. A brown gas whose molecules pair up and split again under a piston;
// a bottle of soda; and the loop in which nitrogen from the air becomes ammonia for fertiliser.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { ATOM, meter, table, vessel } from '../sim/props.js';

const R = 8.314;
// N2O4 ⇌ 2 NO2: share of pairs that are split, at C °C and crowding c (1 = one atmosphere of pairs at 25 °C).
const split = (C, c) => { const T = C + 273.15, K = Math.exp(-57200 / (R * T) + 175.8 / R), P = (c * T) / 298.15; return (-K + Math.sqrt(K * K + 16 * P * K)) / (8 * P); };
const henry = (C) => 1.492 * Math.exp(2400 * (1 / (C + 273.15) - 1 / 298.15)); // grams of CO2 per litre of water and atmosphere
// N2 + 3 H2 ⇌ 2 NH3: share of the nitrogen converted at balance, and after one trip through the reactor.
const balance = (C, P) => { const T = C + 273.15, a = 10 ** (2250.322 / T - 0.8534 - 1.51049 * Math.log10(T) - 2.58987e-4 * T + 1.48961e-7 * T * T) * P * 0.32476, y = (2 * a + 1 - Math.sqrt(4 * a + 1)) / (2 * a); return (2 * y) / (1 + y); };
const pace = (C) => 1 - Math.exp(-1.1 * Math.exp((-120000 / R) * (1 / (C + 273.15) - 1 / 723.15)));

export default {
  id: 'equilibrium',
  label: 'A glass cylinder with a piston, full of brown gas molecules that keep pairing up and splitting again',
  shadow: 7,
  camera: { under: false },
  views: {
    home: { from: [1.4, 4.1, 11], at: [0, 2.35, 0] },
    close: { from: [0.8, 2.6, 6], at: [0, 1.9, 0] },
    bottle: { from: [0.8, 3.6, 9.2], at: [0.35, 2.1, 0] },
    neck: { from: [1.1, 4.1, 5.8], at: [0.62, 3.1, 0] },
    plant: { from: [0.4, 4.6, 11.4], at: [0.1, 1.95, 0] },
    reactor: { from: [-1.6, 3, 5.4], at: [-1.7, 2.05, 0] },
    field: { from: [3.4, 2.9, 6.4], at: [2.8, 1.05, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'pairs', options: [{ value: 'pairs', label: 'Both ways', view: 'home' }, { value: 'soda', label: 'Fizzy drink', view: 'bottle' }, { value: 'plant', label: 'Fertiliser from air', view: 'plant' }] },
    temp: { label: 'Temperature', min: 0, max: 100, step: 5, value: 25, unit: '°C', when: (p) => p.mode === 'pairs' },
    room: { label: 'Room for the gas', min: 25, max: 100, step: 5, value: 100, unit: '%', when: (p) => p.mode === 'pairs' },
    drink: { label: 'Drink temperature', min: 4, max: 30, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'soda' },
    cap: { label: 'Cap on', value: true, when: (p) => p.mode === 'soda' },
    heat: { label: 'Reactor temperature', min: 300, max: 600, step: 10, value: 450, unit: '°C', when: (p) => p.mode === 'plant' },
    press: { label: 'Pressure', min: 20, max: 400, step: 10, value: 200, unit: 'atm', hint: 'One atmosphere is the ordinary pressure of the air.', when: (p) => p.mode === 'plant' },
  },
  actions: { add: 'Add 20 pairs', take: 'Take singles out', mint: 'Drop in a mint', again: { label: 'Start again', primary: true } },
  readouts: { a: { pairs: 'Amounts', soda: 'In the drink', plant: 'In each round' }, b: { pairs: 'Both ways', soda: 'Both ways', plant: 'At most' }, c: { pairs: 'Balance', soda: 'The bottle', plant: 'Settings' }, d: { pairs: 'Brown colour', soda: 'The fizz', plant: 'In the tank' } },
  chart: { height: 132, label: 'Amounts against time, or the yield of ammonia against temperature' },
  notes: {
    single: { title: 'A single', text: 'One nitrogen and two oxygen atoms. Singles make the gas brown.' },
    pair: { title: 'A pair', text: 'Two singles holding on to each other. Pairs have no colour.' },
    dissolved: { title: 'Dissolved gas', text: 'Carbon dioxide between the water molecules. You cannot see it, only taste it.' },
    top: { title: 'Gas above the drink', text: 'With the cap on, this small space is packed with carbon dioxide at three to four times normal pressure.' },
    iron: { title: 'Iron grains', text: 'The catalyst. Nitrogen splits on its surface, which it hardly ever does elsewhere.' },
    cooler: { title: 'The cooler', text: 'Ammonia turns liquid here and drips out. Nitrogen and hydrogen stay gases and go round again.' },
  },
  anchors: ['piston', 'surface', 'bubble', 'start', 'air', 'ammonia', 'loop', 'plants'],

  build(s) {
    const { p } = s;
    const scenes = { pairs: pairs(s), soda: soda(s), plant: plant(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); return scenes[m]; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { add() { go('pairs').add(); }, take() { go('pairs').take(); }, mint() { go('soda').mint(); }, again() { scenes[p.mode].again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const floor = (s, root, y) => s.add(s.ground(y), undefined, undefined, undefined, root);
/** Smooth outline through [[radius, y], …] for a turned body. */
const flow = (s, list, n = 48) => new s.THREE.CatmullRomCurve3(list.map(([x, y]) => new s.THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((v) => [Math.max(0.001, v.x), v.y]);

// ---------- 1. pairing and splitting ----------

function pairs(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(19), RAD = 1.6, FULL = 3.5, Y0 = 0.22, MAX = 180;
  floor(s, root, -1.86); root.add(table(s, { w: 8.4, d: 5, h: 0.16, name: 'planks', legs: 1.7 }));
  root.add(s.lathe([[0.001, 0], [RAD + 0.42, 0], [RAD + 0.44, 0.03], [RAD + 0.4, 0.1], [RAD + 0.22, 0.15], [RAD + 0.2, 0.3], [RAD + 0.07, 0.3], [RAD + 0.05, Y0], [0.001, Y0]], 'deep', { rough: 0.4, seg: 80 }), s.disc(RAD + 0.05, 'zinc', { at: [0, Y0 + 0.004, 0] }));
  // Three tie rods hold a steel collar on the rim of the glass.
  for (const a of [0.12, 3.02, 4.71]) { const x = Math.cos(a) * (RAD + 0.2), z = -Math.abs(Math.sin(a)) * (RAD + 0.2); root.add(s.cyl(0.045, FULL + 0.62, 'steel', { at: [x, Y0 + (FULL + 0.62) / 2, z] }), s.cyl(0.085, 0.09, 'steel', { seg: 6, at: [x, Y0 + FULL + 0.6, z] })); }
  root.add(s.lathe([[RAD - 0.01, 0], [RAD + 0.28, 0], [RAD + 0.3, 0.03], [RAD + 0.28, 0.1], [RAD, 0.1], [RAD - 0.01, 0]], 'steel', { at: [0, Y0 + FULL + 0.47, 0], rough: 0.25, seg: 80 }));
  // Pressure gauge, joined to the gas by a hose. Its scale ends at ten atmospheres.
  const gauge = meter(s, { r: 0.55, red: null }); gauge.position.set(2.85, 0, 0.5); gauge.rotation.y = -0.12; root.add(gauge, s.tube([[RAD + 0.3, 0.13, 0.55], [2.25, 0.1, 0.5], [2.5, 0.2, 0.2], [2.8, 0.68, 0.32]], 0.05, 'black', { seg: 40 }), s.cyl(0.08, 0.2, 'gold', { at: [RAD + 0.36, 0.13, 0.52], rot: [0, 0, Math.PI / 2] }));
  const glass = s.cyl(RAD + 0.05, FULL + 0.5, 'glass', { opacity: 0.13, cast: false, open: true, at: [0, Y0 + (FULL + 0.5) / 2, 0] }); glass.renderOrder = 5; root.add(glass);
  const haze = s.cyl(RAD, 1, 'brown', { opacity: 0.2, cast: false }); haze.material = haze.material.clone(); haze.renderOrder = 4; root.add(haze);
  const piston = s.group(s.lathe([[0.001, 0], [RAD - 0.03, 0], [RAD - 0.01, 0.03], [RAD - 0.01, 0.2], [RAD - 0.08, 0.24], [0.5, 0.26], [0.3, 0.34], [0.12, 0.38], [0.001, 0.38]], 'steel', { rough: 0.3, seg: 80 }), ...[0.07, 0.15].map((y) => s.ring(RAD + 0.005, 0.022, 'black', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], rough: 0.7 })), s.cyl(0.085, 0.72, 'steel', { at: [0, 0.68, 0], rough: 0.2 }), s.lathe([[0.1, 0.98], [0.16, 1.02], [0.42, 1.04], [0.45, 1.09], [0.42, 1.15], [0.001, 1.17]], 'accent', { rough: 0.45 })); root.add(piston);
  const m = s.many('ball', MAX * 3, 'brown', { r: 1, seg: 2, rough: 0.5 }); root.add(m.mesh);
  const K = 0.155, rN = 0.085, rO = 0.08, brown = [s.tone('#a4531c'), s.tone('#c9702f')], pale = [s.tone('#8fa9bd'), s.tone('#bccfda')];
  const U = Array.from({ length: MAX }, () => ({ on: false, mate: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, q: new THREE.Quaternion(), w: new THREE.Vector3(), glow: 0 }));
  let total = 0, top = FULL, hist = [], time = 0, clock = 1, fwd = 0, back = 0, sumF = 0, sumB = 0, bank = [0, 0]; const v0 = 0.62;
  const kick = (o) => { o.vx = rand.gauss() * v0; o.vy = rand.gauss() * v0; o.vz = rand.gauss() * v0; o.w.set(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.8); };
  const put = (o) => { const a = rand() * 6.283, r = Math.sqrt(rand()) * (RAD - 0.25); Object.assign(o, { on: true, mate: -1, x: Math.cos(a) * r, z: Math.sin(a) * r, y: Y0 + 0.2 + rand() * (top - 0.4), glow: 0 }); o.q.set(rand.gauss(), rand.gauss(), rand.gauss(), rand.gauss()).normalize(); kick(o); };
  const bond = (a, b) => { a.mate = U.indexOf(b); b.mate = U.indexOf(a); for (const k of ['vx', 'vy', 'vz']) a[k] = b[k] = (a[k] + b[k]) / 2; b.lead = false; a.lead = true; };
  const count = () => { let one = 0, two = 0; for (const o of U) if (o.on) { if (o.mate < 0) one += 1; else two += 0.5; } return [one, two]; };
  function addPairs(n) { for (let i = 0; i < n; i++) { const f = U.filter((o) => !o.on).slice(0, 2); if (f.length < 2) return; put(f[0]); put(f[1]); Object.assign(f[1], { x: f[0].x, y: f[0].y, z: f[0].z }); bond(f[0], f[1]); total += 2; } }
  function again() { for (const o of U) o.on = false; total = 0; hist = []; time = 0; fwd = back = 0; bank = [0, 0]; addPairs(60); }
  const crowding = () => (total / 120) * (100 / p.room);
  const e = [0, 0, 0], find = (pair) => { const o = U.find((v) => v.on && (v.mate >= 0 && v.lead) === pair && (pair || v.mate < 0) && v.z > 0.3 && v.y < top - 0.5) || U.find((v) => v.on && (pair ? v.lead && v.mate >= 0 : v.mate < 0)); return o; };
  const hold = {}; const pin = (key, pair) => { let o = hold[key]; if (!o || !o.on || (o.mate >= 0) !== pair || (pair && !o.lead)) o = hold[key] = find(pair); return o && [o.x, o.y + 0.1, o.z]; };
  s.anchor('single', () => root.visible && pin('a', false)); s.anchor('pair', () => root.visible && pin('b', true)); s.anchor('piston', () => root.visible && [0.7, Y0 + top + 0.1, 1.1]);
  top = (FULL * p.room) / 100; again(); const v = new THREE.Vector3(), dq = new THREE.Quaternion();
  const ATOMS = [[0, 0.12, 0, rN], [-0.72, -0.28, 0, rO], [0.72, -0.28, 0, rO]];
  return {
    root, again, add() { addPairs(20); }, take() { let n = 0; for (const o of U) if (o.on && o.mate < 0 && n < 20) { o.on = false; n += 1; total -= 1; } if (total % 2) { const o = U.find((q) => q.on && q.mate < 0); if (o) { o.on = false; total -= 1; } } },
    update(dt, t) {
      top += (FULL * p.room / 100 - top) * Math.min(1, dt * 3); piston.position.y = Y0 + top;
      // Speeds both ways: pairs split at a rate set by temperature; singles meet as often as the balance demands.
      const [one, two] = count(), c = crowding(), aim = split(p.temp, c), s1 = Math.max(0.5, total * aim), s2 = Math.max(0.5, (total * (1 - aim)) / 2), kd = 0.11 * Math.exp(0.02 * (p.temp - 25)), ka = (kd * s2) / (s1 * s1); fwd = kd * two; back = ka * one * one;
      bank[0] += fwd * dt; bank[1] += back * dt;
      while (bank[0] >= 1) { bank[0] -= 1; const L = U.filter((o) => o.on && o.lead && o.mate >= 0); if (!L.length) break; const a = L[rand.int(0, L.length - 1)], b = U[a.mate]; a.mate = b.mate = -1; a.lead = b.lead = false; kick(a); b.vx = -a.vx; b.vy = -a.vy; b.vz = -a.vz; b.w.copy(a.w).negate(); a.glow = b.glow = 1; }
      while (bank[1] >= 1) { bank[1] -= 1; const L = U.filter((o) => o.on && o.mate < 0); if (L.length < 2) break; const a = L[rand.int(0, L.length - 1)]; let b = null, d = 9e9; for (const o of L) if (o !== a) { const q = (o.x - a.x) ** 2 + (o.y - a.y) ** 2 + (o.z - a.z) ** 2; if (q < d) { d = q; b = o; } } bond(a, b); }
      const f = Math.sqrt((p.temp + 273) / 298);
      U.forEach((o, i) => {
        const j = i * 3; if (!o.on) { m.hide(j).hide(j + 1).hide(j + 2); return; } o.glow = Math.max(0, o.glow - dt);
        if (o.mate >= 0 && !o.lead) { // the partner sits back to back with the leader and glides into place
          const a = U[o.mate]; v.set(0, K * 1.55, 0).applyQuaternion(a.q); const g = Math.min(1, dt * 7); o.x += (a.x + v.x - o.x) * g + a.vx * dt * f; o.y += (a.y + v.y - o.y) * g + a.vy * dt * f; o.z += (a.z + v.z - o.z) * g + a.vz * dt * f; dq.setFromAxisAngle(e.length ? new THREE.Vector3(0, 0, 1) : v, Math.PI); o.q.slerp(dq.premultiply(a.q), g);
        } else {
          o.x += o.vx * dt * f; o.y += o.vy * dt * f; o.z += o.vz * dt * f; const w = o.w.length(); if (w > 0) { dq.setFromAxisAngle(v.copy(o.w).divideScalar(w), w * dt); o.q.premultiply(dq).normalize(); }
          const r = Math.hypot(o.x, o.z), lim = RAD - 0.2; if (r > lim) { const nx = o.x / r, nz = o.z / r, vn = o.vx * nx + o.vz * nz; o.x = nx * lim; o.z = nz * lim; if (vn > 0) { o.vx -= 2 * vn * nx; o.vz -= 2 * vn * nz; } }
          if (o.y < Y0 + 0.16) { o.y = Y0 + 0.16; o.vy = Math.abs(o.vy); } else if (o.y > Y0 + top - 0.16) { o.y = Y0 + top - 0.16; o.vy = -Math.abs(o.vy); }
        }
        const col = o.mate >= 0 ? pale : brown; ATOMS.forEach(([x, y, z, rr], k) => { v.set(x, y, z).multiplyScalar(K).applyQuaternion(o.q); m.at(j + k, o.x + v.x, o.y + v.y, o.z + v.z, rr * (1 + 0.35 * o.glow)).tint(j + k, col[k ? 1 : 0]); });
      }); m.done();
      haze.scale.y = top; haze.position.y = Y0 + top / 2; haze.material.opacity = clamp((one / 120) * (100 / p.room) * 0.55, 0.01, 0.6);
      time += dt; if (!hist.length || time - hist[hist.length - 1][0] > 0.3) { hist.push([time, one, two]); while (hist.length && time - hist[0][0] > 60) hist.shift(); }
      if ((clock += dt) < 0.2) return; clock = 0; const lean = (fwd - back) / Math.max(0.5, fwd + back);
      gauge.set(((one + two) / 60) * ((p.temp + 273) / 298) * (100 / p.room) / 10); s.read('a', `${one} singles, ${two} pairs`); s.read('b', `${fmt(fwd, 1)} pairs split, ${fmt(back, 1)} form each second`); s.read('c', Math.abs(lean) < 0.16 ? 'Balanced, but never at rest' : lean > 0 ? 'More pairs split than form' : 'More pairs form than split'); s.read('d', one * (100 / p.room) < 22 ? 'Pale' : one * (100 / p.room) < 60 ? 'Medium' : 'Deep');
    },
    chart(ctx, w, h, c) {
      const t0 = Math.max(0, time - 60), hi = 100, { mx, my } = plot(ctx, { x: 40, y: 12, w: w - 120, h: h - 38, xmin: t0, xmax: t0 + 60, ymin: 0, ymax: hi, c, xlabel: 'the last minute', series: [{ data: hist.map((q) => [q[0], q[1]]), color: c.warn, width: 2.5 }, { data: hist.map((q) => [q[0], q[2]]), color: c.cold, width: 2.5 }] });
      label(ctx, '100', 34, my(100) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 34, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); const q = hist[hist.length - 1]; if (q) { const up = Math.abs(my(q[1]) - my(q[2])) < 13 ? (q[1] >= q[2] ? -7 : 7) : 0; label(ctx, 'singles', mx(q[0]) + 6, my(q[1]) + 4 + up, { color: c.warn }); label(ctx, 'pairs', mx(q[0]) + 6, my(q[2]) + 4 - up, { color: c.cold }); }
    },
  };
}

// ---------- 2. a bottle of soda ----------

function soda(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(52), LV = 2.95, RB = 1.12;
  const prof = [[0, 0.05], [0.95, 0.05], [RB, 0.22], [RB, 2.5], [0.95, 2.95], [0.52, 3.55], [0.4, 3.75], [0.4, 4.2]], wide = (y) => { for (let i = 2; i < prof.length; i++) if (y <= prof[i][1]) { const [a, b] = prof[i - 1], [c, d] = prof[i]; return a + ((c - a) * (y - b)) / (d - b || 1); } return 0.4; };
  floor(s, root, -1.96); root.add(table(s, { w: 8.6, d: 4.8, h: 0.16, name: 'planks', legs: 1.8 }));
  // A plastic bottle: five feet, a waist to hold it by, the thread and collar of the neck.
  const feet = (m) => { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); if (y < 0.62 && r > 0.25) { const u = (1 - y / 0.62) ** 1.4, a = (1 + Math.cos(Math.atan2(z, x) * 5 + 0.6)) / 2; P.setXYZ(i, x * (1 - 0.16 * u * a), y + 0.13 * u * a, z * (1 - 0.16 * u * a)); } } m.geometry.computeVertexNormals(); return m; };
  const outside = [[0.001, 0.2], [0.35, 0.16], [0.68, 0.03], [0.9, 0.02], [1.08, 0.16], [1.17, 0.5], [1.18, 0.9], [1.13, 1.12], [1.12, 1.35], [1.17, 1.58], [1.18, 2.3], [1.15, 2.6], [1.0, 2.96], [0.75, 3.3], [0.54, 3.58], [0.45, 3.8], [0.43, 3.92]];
  const liquid = feet(s.lathe([...flow(s, outside.filter(([, y]) => y < 2.7).map(([r, y]) => [Math.max(0.001, r - 0.045), y + 0.03]), 60), [0.965, LV - 0.02], [0.93, LV], [0.001, LV]], 'yellow', { opacity: 0.2, rough: 0.2, cast: false, seg: 80 })); liquid.renderOrder = 2; root.add(liquid);
  const glass = feet(s.lathe([...flow(s, outside, 90), [0.42, 4.25]], 'glass', { opacity: 0.22, rough: 0.08, cast: false, seg: 80 })); glass.renderOrder = 4; root.add(glass, s.lathe([[0.43, 3.84], [0.54, 3.86], [0.54, 3.92], [0.43, 3.94]], 'glass', { opacity: 0.75 }), s.lathe([[0.44, 3.96], [0.475, 3.97], [0.475, 4.03], [0.44, 4.04]], 'red', { rough: 0.45 }));
  // On the table: a poured glass and a roll of mints.
  const cup = vessel(s, { kind: 'glass', r: 0.56, h: 1.35, liquid: 'yellow', level: 0.66 }); cup.liquid.material.opacity = 0.32; cup.position.set(-2.75, 0.005, -0.25); root.add(cup); for (const [x, y, z, a] of [[-2.9, 0.86, -0.12, 0.4], [-2.55, 0.82, -0.3, 1.1], [-2.78, 0.78, -0.48, 0.2]]) root.add(s.box(0.27, 0.27, 0.27, 'ice', { r: 0.05, opacity: 0.55, at: [x, y, z], rot: [a, a * 2, 0.3], cast: false }));
  root.add(s.cyl(0.18, 0.95, '#eef2ee', { at: [-1.75, 0.185, 1.35], rot: [0, 0.5, Math.PI / 2] }), s.cyl(0.183, 0.5, 'leaf', { at: [-1.7, 0.185, 1.32], rot: [0, 0.5, Math.PI / 2], r: 0 })); for (const [x, z] of [[-1.02, 1.42], [-0.72, 1.12]]) { const m = s.ball(0.17, 'white', { at: [x, 0.105, z], rough: 0.5 }); m.scale.y = 0.6; root.add(m); }
  const film = s.disc(0.93, 'yellow', { opacity: 0.4, at: [0, LV, 0] }); film.renderOrder = 3; root.add(film);
  const cap = s.group(s.lathe([[0.45, -0.16], [0.475, -0.15], [0.475, 0.12], [0.44, 0.165], [0.001, 0.17]], 'red', { rough: 0.4 })); { const ribs = s.many(new s.THREE.CylinderGeometry(0.014, 0.014, 0.26, 6), 48, 'red', { rough: 0.4 }); cap.add(ribs.mesh); for (let i = 0; i < 48; i++) ribs.at(i, Math.cos(i * 0.1309) * 0.476, -0.02, Math.sin(i * 0.1309) * 0.476); ribs.done(); } root.add(cap);
  const N = 200, gas = s.many('ball', N * 3, 'grey', { r: 1, seg: 2, rough: 0.5 }), dark = s.tone(ATOM.C[0]), red = s.tone(ATOM.O[0]); root.add(gas.mesh); for (let i = 0; i < N; i++) gas.tint(i * 3, dark).tint(i * 3 + 1, red).tint(i * 3 + 2, red);
  // where: 1 in the drink, 2 in the neck, 3 on its way out, 0 not there
  const M = Array.from({ length: N }, () => ({ where: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: rand() * 6.3, b: rand() * 6.3 }));
  const place = (o, w) => { const y = w === 1 ? rand.range(0.25, LV - 0.12) : rand.range(LV + 0.1, 4.05), a = rand() * 6.283, r = Math.sqrt(rand()) * (wide(y) - 0.14); Object.assign(o, { where: w, x: Math.cos(a) * r, y, z: Math.sin(a) * r, vx: rand.gauss() * 0.2, vy: rand.gauss() * 0.2, vz: rand.gauss() * 0.2 }); };
  const B = Array.from({ length: 46 }, () => ({ on: false })), bub = s.many('ball', 46, 'foam', { r: 1, seg: 2, opacity: 0.55, cast: false }); root.add(bub.mesh);
  const spots = Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + 0.3, r = i % 2 ? RB - 0.09 : 0.55; return [Math.cos(a) * r, i % 2 ? 0.5 + i * 0.22 : 0.12, Math.sin(a) * r]; }); for (const q of spots) root.add(s.ball(0.03, 'grey', { at: q }));
  const mint = s.ball(0.17, 'white', { rough: 0.5 }); mint.scale.y = 0.6; root.add(mint);
  const up = s.arrow('hot', { r: 0.05 }), dn = s.arrow('cold', { r: 0.05 }); root.add(up, dn); s.label('leaves', () => root.visible && [1.55, LV - 0.34, 0.3], { side: 'bottom', tone: 'hot' }); s.label('returns', () => root.visible && [2.2, LV - 0.34, 0.3], { side: 'bottom', tone: 'cold' });
  const foam = s.many('ball', 70, 'foam', { r: 0.13, seg: 2 }), F = Array.from({ length: 70 }, () => ({ on: 0 })); root.add(foam.mesh);
  // C grams per litre in the drink, G atmospheres of CO2 above it. Sealed: 0.5 L of drink, 0.06 L of gas.
  let C = 6, G = 6 / henry(p.drink), time = 0, hist = [], clock = 1, rush = 0, drop = -1, lift = 0, last = null;
  const out = () => 0.35 * C, back = () => 0.35 * G * henry(p.drink);
  function again() { C = 6; G = 6 / henry(p.drink); time = 0; hist = []; rush = 0; drop = -1; for (const b of B) b.on = false; M.forEach((o) => { o.where = 0; }); fill(true); }
  function fill(quick) { const want = [0, Math.round(C * 25), Math.round(G * 4.6)]; for (const w of [1, 2]) { let n = M.filter((o) => o.where === w).length; while (n < want[w]) { const o = M.find((q) => q.where === 0); if (!o) break; place(o, w); n += 1; } if (n > want[w]) { const o = M.filter((q) => q.where === w); if (w === 2) o.sort((a, b) => b.y - a.y); const k = quick ? n - want[w] : Math.min(n - want[w], 2); for (let i = 0; i < k; i++) { o[i].where = p.cap || w === 1 ? 0 : 3; o[i].vy = 1.6; } } } }
  again();
  s.anchor('dissolved', () => { const o = M.find((q) => q.where === 1 && q.z > 0.45 && q.y > 1 && q.y < 2.2); last = last?.where === 1 && last.z > 0.2 && last.y > 0.8 && last.y < 2.5 ? last : o; return root.visible && last && [last.x, last.y, last.z]; });
  s.anchor('top', () => root.visible && [0.2, 3.65, 0.35]); s.anchor('surface', () => root.visible && [0.3, LV, 0.75]); s.anchor('bubble', () => { const b = B.filter((q) => q.on && q.y > 1.2 && q.y < 2.5)[0]; return root.visible && (b ? [b.x, b.y, b.z] : false); }); s.anchor('start', () => root.visible && spots[2]);
  return {
    root, again, mint() { if (p.cap) s.set('cap', false); drop = 0; rush = 0; },
    update(dt, t) {
      lift += ((p.cap ? 0 : 1) - lift) * Math.min(1, dt * 4); cap.position.set(lift * 1.5, 4.2 + Math.sin(lift * Math.PI) * 0.8 - lift * 4, lift * 0.6); cap.rotation.z = -lift * 0.3;
      // One second here is six minutes. Bubbles need the drink to be well over what it can hold at one atmosphere.
      const h = dt * 0.1, H = henry(p.drink), need = H * 1.15, bubbling = p.cap ? 0 : Math.max(0, C - need) * 0.8 * (1 + rush * 7), warm = 1 + 0.03 * (p.drink - 20);
      if (p.cap) { const J = (C - G * H) * Math.min(1, dt * 0.35); C -= J * 0.18; G += (J * 0.18 * 0.5 * 0.0821 * (p.drink + 273)) / (44 * 0.06); } else { C = Math.max(0.001, C - (bubbling + 0.06 * C) * warm * h); G += (0.0004 - G) * Math.min(1, dt * 2.5); }
      time += p.cap ? 0 : dt * 0.1; if (!hist.length || time - hist[hist.length - 1][0] > 0.04) hist.push([time, C]);
      if (drop >= 0) { drop += dt; const y = 4.6 - Math.max(0, drop) ** 2 * 3; mint.position.set(0, Math.max(0.2, y > LV ? y : LV - (drop - 0.74) * 1.6), 0); if (y < LV) rush = Math.max(0, Math.min(1, (drop - 0.7) * 3) * (1 - clamp((drop - 3.5) / 2, 0, 1))); if (drop > 14) drop = -1; } mint.visible = drop >= 0;
      if (rush > 0.1 && rand() < dt * 60 * rush && C > need * 1.05) { const f = F.find((q) => q.on <= 0); if (f) Object.assign(f, { on: 2.2, x: rand.range(-0.2, 0.2), y: 4.1, z: rand.range(-0.2, 0.2), vx: rand.gauss() * 0.35, vy: rand.range(2.4, 4.2), vz: rand.gauss() * 0.35 }); }
      F.forEach((q, i) => { if (q.on > 0) { q.on -= dt; q.vy -= 4.6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.1) q.on = 0; foam.at(i, q.x, q.y, q.z, 0.7 + (i % 5) * 0.12); } else foam.hide(i); }); foam.done();
      fill(false);
      M.forEach((o, i) => {
        if (!o.where) { gas.hide(i * 3).hide(i * 3 + 1).hide(i * 3 + 2); return; }
        const f = o.where === 1 ? 0.5 : 1.5; if (o.where === 3) { o.vy = 1.6; o.x *= 1 - dt * 2 * (o.y < 4.2 ? 1 : -0.4); o.z *= 1 - dt * 2 * (o.y < 4.2 ? 1 : -0.4); if (o.y > 5.2) o.where = 0; } o.x += o.vx * dt * f; o.y += o.vy * dt * (o.where === 3 ? 1 : f); o.z += o.vz * dt * f; o.a += dt * 0.7;
        if (o.where !== 3) { const lo = o.where === 1 ? 0.2 : LV + 0.08, hi = o.where === 1 ? LV - 0.08 : 4.05, r = Math.hypot(o.x, o.z), lim = wide(o.y) - 0.13; if (o.y < lo) { o.y = lo; o.vy = Math.abs(o.vy); } else if (o.y > hi) { o.y = hi; o.vy = -Math.abs(o.vy); } if (r > lim) { o.x *= lim / r; o.z *= lim / r; o.vx = -o.x * 0.3 + rand.gauss() * 0.1; o.vz = -o.z * 0.3 + rand.gauss() * 0.1; } }
        const ux = Math.cos(o.a) * Math.cos(o.b), uy = Math.sin(o.b), uz = Math.sin(o.a) * Math.cos(o.b), k = 0.075; gas.at(i * 3, o.x, o.y, o.z, 0.062).at(i * 3 + 1, o.x + ux * k, o.y + uy * k, o.z + uz * k, 0.055).at(i * 3 + 2, o.x - ux * k, o.y - uy * k, o.z - uz * k, 0.055);
      }); gas.done();
      if (rand() < dt * clamp(bubbling * 7, 0, 60)) { const b = B.find((q) => !q.on); if (b) { const q = rush > 0.1 && mint.visible ? [mint.position.x + rand.range(-0.15, 0.15), mint.position.y + 0.1, rand.range(-0.15, 0.15)] : spots[rand.int(0, 6)]; Object.assign(b, { on: true, x: q[0], y: q[1], z: q[2], r: 0.025, f: rand() * 6 }); } }
      B.forEach((b, i) => { if (!b.on) { bub.hide(i); return; } b.r += dt * 0.028; b.y += dt * (0.5 + b.r * 7); b.x += Math.sin(t * 5 + b.f) * dt * 0.1; const lim = wide(b.y) - 0.1, r = Math.hypot(b.x, b.z); if (r > lim) { b.x *= lim / r; b.z *= lim / r; } if (b.y > LV - 0.02) { b.on = false; bub.hide(i); return; } bub.at(i, b.x, b.y, b.z, b.r * 1.3); }); bub.done();
      const u = out(), d = back(), l = (v) => 0.18 + clamp(v / 2.1, 0, 1.2) * 0.75; up.set([1.55, LV - 0.3, 0.3], [1.55, LV - 0.3 + l(u), 0.3]); dn.set([2.2, LV - 0.3 + l(Math.max(d, 0.001)), 0.3], [2.2, LV - 0.3, 0.3]);
      if ((clock += dt) < 0.2) return; clock = 0;
      s.read('a', `${fmt(C, 1)} g of gas per litre`); s.read('b', p.cap ? (Math.abs(u - d) < 0.08 * u ? 'As much returns as leaves' : 'More leaves than returns, for now') : 'Much leaves, almost nothing returns'); s.read('c', p.cap ? `Sealed at ${fmt(G, 1)} times normal pressure` : time < 1 ? `Open for ${fmt(time * 60, 0)} minutes` : `Open for ${fmt(time, 1)} hours`); s.read('d', C > need ? (p.cap ? 'Ready to fizz' : 'Still fizzing') : C > 1 ? 'Tastes nearly flat' : 'Flat');
    },
    chart(ctx, w, h, c) {
      const X = Math.max(4, Math.ceil(time)), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 160, h: h - 38, xmax: X, ymin: 0, ymax: 6, grid: 3, c, xlabel: `hours since opening (0 to ${X})`, series: [{ data: [[0, henry(p.drink) * 1.15], [X, henry(p.drink) * 1.15]], color: c.muted, dash: [4, 4], width: 1 }, { data: hist, color: c.accent, width: 2.5 }] });
      label(ctx, '6 g/litre', 52, my(6) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'bubbles stop here', mx(X) + 6, my(henry(p.drink) * 1.15) + 4, { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(time), my(C), 4.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 3. fertiliser from air ----------

/** Maize, about 1.3 high: bent leaves with a fold along the middle, a cob in its husk and the tassel. Returns a maker; all plants share their shapes. */
function maize(s) {
  const { THREE } = s, P = [], I = [], n = 12; for (let i = 0; i <= n; i++) { const u = i / n, w = 0.055 * Math.sin(Math.PI * Math.min(1, u * 0.94 + 0.06) ** 0.7), x = 0.62 * u - 0.12 * u ** 3, y = 0.62 * u - 0.72 * u * u; P.push(x, y + w * 0.35, -w, x, y, 0, x, y + w * 0.35, w); if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); blade.setIndex(I); blade.computeVertexNormals();
  const spike = new THREE.CylinderGeometry(0.008, 0.012, 0.24, 5).translate(0, 0.12, 0), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), green = s.tone('leaf');
  return (seed) => {
    const r = s.rng(seed + 5), g = s.group(s.loft([{ at: [0, -0.04, 0], r: 0.036 }, { at: [0.01, 0.5, 0], r: 0.03 }, { at: [0, 1.12, 0], r: 0.014 }], 'leaf', { seg: 10 })), L = s.many(blade, 9, 'leaf', { side: 'double' }), T = s.many(spike, 7, 'grass', {});
    for (let k = 0; k < 9; k++) L.turn(k, 0, 0.14 + k * 0.1, 0, (1 - Math.abs(k - 4) * 0.09) * r.range(0.9, 1.1), q.setFromEuler(e.set(0, k * Math.PI + r.range(-0.5, 0.5), r.range(-0.05, 0.25)))).tint(k, green.clone().multiplyScalar(r.range(0.82, 1.2)));
    for (let k = 0; k < 7; k++) T.turn(k, 0, 1.08, 0, 1, q.setFromEuler(e.set(0, k * 0.9, k ? 0.55 : 0)));
    L.done(); T.done(); g.add(L.mesh, T.mesh); const cob = s.loft([{ at: [0.02, 0.5, 0], r: 0.03 }, { at: [0.07, 0.6, 0], r: 0.058 }, { at: [0.12, 0.72, 0], r: 0.05 }, { at: [0.15, 0.82, 0], r: 0.012 }], seed % 2 ? 'grass' : 'yellow', { seg: 12 }); cob.rotation.y = seed * 1.3; g.add(cob); return g;
  };
}

function plant(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(63), RX = -1.7, CX = 1.35;
  const steel = { rough: 0.35 }, from = Math.PI * 0.32, arc = Math.PI * 1.36;
  floor(s, root, -0.17); root.add(s.box(9.9, 0.16, 4, 'concrete', { at: [-0.05, -0.08, 0] }));
  // Pressure vessel with domed ends and a thick wall, a piece cut out towards the reader. Both cut faces are closed.
  const tower = (x, r, y0, y1, wall, hoops) => {
    const half = (q) => { const out = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; out.push([Math.max(0.12, Math.sin(a) * q), y0 + (r - q) + (1 - Math.cos(a)) * q * 0.62]); } for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 - (i / 10) * Math.PI / 2; out.push([Math.max(0.12, Math.sin(a) * q), y1 - (r - q) - (1 - Math.cos(a)) * q * 0.62]); } return out; };
    const loop = [...half(r), ...half(r - wall).reverse()], g = s.group(s.lathe([...loop, loop[0]], 'steel', { ...steel, from, arc, seg: 72 }), ...[from, from + arc].map((a) => s.extrude(loop, 0.006, 'zinc', { rot: [0, a - Math.PI / 2, 0] })));
    for (const y of hoops) g.add(s.lathe([[r, -0.05], [r + 0.07, -0.05], [r + 0.07, 0.05], [r, 0.05]], 'iron', { from, arc, at: [0, y, 0], seg: 72 }));
    for (const a of [0.6, 2.5, 4.1, 5.4]) { const c = Math.cos(a) * r * 0.88, d = Math.sin(a) * r * 0.88; g.add(s.cyl(0.055, y0 + 0.32, 'iron', { at: [c, (y0 + 0.32) / 2, d] }), s.box(0.24, 0.03, 0.24, 'iron', { at: [c, 0.015, d] })); }
    g.position.x = x; root.add(g); return g;
  };
  // Reactor (cut open) with its bed of iron grains.
  tower(RX, 0.92, 0.55, 3.68, 0.11, [1.02, 1.2, 2.78, 3.2]); root.add(s.cyl(0.81, 0.04, 'iron', { at: [RX, 1.17, 0] }));
  const bed = s.many(new THREE.IcosahedronGeometry(0.085, 1), 380, 'iron', { flat: true, rough: 0.7 }); bed.mesh.material = bed.mesh.material.clone(); root.add(bed.mesh); for (let i = 0; i < 380; i++) { const a = rand() * 6.283, r = Math.sqrt(rand()) * 0.72; bed.at(i, RX + Math.cos(a) * r, 1.26 + Math.floor(i / 38) * 0.15 + rand() * 0.06, Math.sin(a) * r * 0.9 - 0.12, rand.range(0.7, 1.2)); } bed.done();
  // Cooler (cut open) with a cold coil and a tank of liquid ammonia at its foot.
  tower(CX, 0.88, 0.3, 3.42, 0.06, [0.85, 3.0]);
  root.add(s.tube(Array.from({ length: 90 }, (_, i) => { const a = i * 0.42; return [CX + Math.cos(a) * 0.55, 1.4 + i * 0.0165, Math.sin(a) * 0.55 - 0.05]; }), 0.055, 'cold', { seg: 260 }));
  const tank = s.lathe([[0.001, 0.37], [0.4, 0.42], [0.68, 0.56], [0.79, 0.76], [0.8, 0.98], [0.001, 0.98]], 'teal', { opacity: 0.5, at: [CX, 0, 0], cast: false, side: undefined, rough: 0.12 }); tank.renderOrder = 2; root.add(tank);
  const pipe = (pts) => root.add(s.tube(pts, 0.13, 'steel', { ...steel, opacity: 0.38, tension: 0.05, seg: 90, cast: false }));
  const FEED = [[-4.6, 2.2, 0], [-3.4, 2.2, 0], [-3.1, 2.5, 0], [-3.1, 3.7, 0], [-2.8, 4.05, 0], [RX - 0.3, 4.05, 0], [RX, 3.75, 0]], MID = [[RX, 0.75, 0], [RX + 0.25, 0.3, 0], [RX + 1.2, 0.3, 0], [RX + 1.45, 0.55, 0], [RX + 1.45, 3.4, 0], [RX + 1.75, 3.75, 0], [CX - 0.3, 3.75, 0], [CX, 3.4, 0]], LOOP = [[CX + 0.82, 2.7, 0], [CX + 1.2, 2.95, 0], [CX + 1.25, 4.4, 0], [CX + 0.9, 4.75, 0], [-2.7, 4.75, 0], [-3.1, 4.4, 0], [-3.1, 3.75, 0]];
  pipe(FEED); pipe(MID); pipe(LOOP); // The pump: a round casing with its bolts, the ribbed motor behind it, on a steel frame that also carries the pipes.
  { const g = s.group(s.lathe([[0.001, 0.26], [0.1, 0.26], [0.12, 0.2], [0.3, 0.16], [0.36, 0.12], [0.37, -0.12], [0.001, -0.14]], 'accent', { rot: [Math.PI / 2, 0, 0], rough: 0.45 }), s.cyl(0.25, 0.62, 'deep', { at: [0, 0, -0.48], rot: [Math.PI / 2, 0, 0], rough: 0.45 }), s.lathe([[0.001, 0.3], [0.06, 0.3], [0.08, 0.26], [0.001, 0.25]], 'steel', { rot: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; g.add(s.box(0.05, 0.02, 0.56, 'deep', { at: [Math.cos(a) * 0.265, Math.sin(a) * 0.265, -0.48], rot: [0, 0, a], r: 0 })); if (i % 2) g.add(s.cyl(0.025, 0.05, 'steel', { seg: 6, at: [Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0.16], rot: [Math.PI / 2, 0, 0] })); } g.position.set(-0.4, 4.75, 0); root.add(g); }
  root.add(s.box(0.6, 0.06, 0.9, 'iron', { at: [-0.4, 4.4, -0.42] })); for (const [x, z] of [[-0.62, -0.75], [-0.18, -0.75]]) root.add(s.box(0.08, 4.4, 0.08, 'iron', { at: [x, 2.2, z] })); for (const y of [1.1, 2.2, 3.3]) root.add(s.box(0.44, 0.05, 0.05, 'iron', { at: [-0.4, y, -0.75] }));
  for (const [x, y, flat] of [[-4.2, 2.2, 1], [-3.1, 3.1, 0], [RX + 1.45, 1.3, 0], [RX + 1.45, 2.9, 0], [CX + 1.25, 3.7, 0], [-1.6, 4.75, 1], [0.8, 4.75, 1]]) for (const k of [-0.03, 0.03]) root.add(s.cyl(0.21, 0.045, 'steel', { at: [x + (flat ? k : 0), y + (flat ? 0 : k), 0], rot: flat ? [0, 0, Math.PI / 2] : [0, 0, 0], seg: 28, ...steel }));
  // A strip of field with maize, and the white grains that feed it.
  const F0 = 3.75; { const top = Array.from({ length: 41 }, (_, i) => { const x = (i / 40 - 0.5) * 1.8; return [x, 0.27 + 0.06 * Math.cos(x * 12.566)]; }); root.add(s.extrude([[-0.9, 0], ...top, [0.9, 0]], 2.3, 'soil', { bevel: 0.02, at: [F0, 0, 0] })); } const leaves = [], corn = maize(s);
  for (let i = 0; i < 6; i++) { const g = corn(i), x = F0 - 0.5 + (i % 3) * 0.5, z = -0.55 + Math.floor(i / 3) * 1.1; g.position.set(x, 0.3, z); g.rotation.y = i; root.add(g); leaves.push(g); }
  const grains = s.many('ball', 90, 'white', { r: 0.035, seg: 1 }); root.add(grains.mesh); for (let i = 0; i < 90; i++) { const x = rand.range(-0.8, 0.8); grains.at(i, F0 + x, 0.3 + 0.06 * Math.cos(x * 12.566), rand.range(-1, 1)); } grains.done();
  const flow = s.tube([[CX + 0.6, 0.6, 0.55], [CX + 1.1, 0.7, 0.75], [F0 - 0.6, 0.7, 0.75], [F0 - 0.4, 0.45, 0.7]], 0.05, 'teal', { cast: false }); root.add(flow);
  s.label('nitrogen from air<br>+ hydrogen', () => root.visible && [-4.2, 1.95, 0.1], { side: 'bottom' }); s.label('hot, over iron', () => root.visible && [RX, 0.3, 1], { side: 'bottom' }); s.label('cooled', () => root.visible && [CX, 0.2, 1], { side: 'bottom' }); s.label('fertiliser', () => root.visible && [F0, 0.02, 1.25], { side: 'bottom' });
  // Groups of one N2 and three H2, which come out as two NH3 or unchanged. Eight atoms before and after.
  const EL = ['N', 'N', 'H', 'H', 'H', 'H', 'H', 'H'], E = EL.map((e) => s.tone(ATOM[e][0])), k = 0.17, A = [[-0.05, 0, 0], [0.05, 0, 0], [-0.16, 0.12, 0], [-0.1, 0.13, 0], [0.12, 0.12, 0.04], [0.18, 0.13, 0.04], [-0.03, -0.14, 0.05], [0.04, -0.14, 0.05]], tri = [0, 2.094, 4.189].map((a) => [Math.cos(a) * 0.075, -0.045, Math.sin(a) * 0.075]);
  const Z = [[-0.12, 0.02, 0], [0.12, 0.02, 0], ...[0, 1, 2].flatMap((i) => [-0.12, 0.12].map((x) => [x + tri[i][0], tri[i][1], tri[i][2]]))].map((v) => v); const N = 42, m = s.many('ball', N * 8, 'white', { r: 1, seg: 2, rough: 0.5 }); root.add(m.mesh); for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) m.tint(i * 8 + j, E[j]);
  const curve = (P) => { const c = new THREE.CatmullRomCurve3(P.map((v) => new THREE.Vector3(...v)), false, 'catmullrom', 0.05); return { at: (u, o) => c.getPointAt(clamp(u, 0, 1), o), len: c.getLength() }; }, cf = curve(FEED), cm = curve(MID), cl = curve(LOOP);
  const G = Array.from({ length: N }, (_, i) => ({ leg: ['feed', 'bed', 'mid', 'cool', 'loop'][i % 5], u: rand(), done: 0, hit: 0, ox: rand.range(-0.5, 0.5), oz: rand.range(-0.1, 0.42), spin: rand() * 6 })), pos = new THREE.Vector3();
  let clock = 1, made = 0, passes = [], tank0 = 0; const once = () => balance(p.heat, p.press) * pace(p.heat); G.forEach((g) => { g.hit = g.leg === 'mid' || g.leg === 'cool' ? (rand() < 0.27 ? 1 : 0) : 0; g.done = g.hit; });
  const LEN = { feed: cf.len, bed: 6, mid: cm.len, cool: 2, drop: 2.6, loop: cl.len }, NEXT = { feed: 'bed', bed: 'mid', mid: 'cool' };
  s.anchor('iron', () => root.visible && [RX + 0.35, 2.1, 0.55]); s.anchor('cooler', () => root.visible && [CX + 0.35, 2.3, 0.5]); s.anchor('air', () => root.visible && [-3.9, 2.25, 0.1]); s.anchor('ammonia', () => root.visible && [CX - 0.2, 0.9, 0.65]); s.anchor('loop', () => root.visible && [-1.4, 4.8, 0.1]); s.anchor('plants', () => root.visible && [F0 + 0.1, 1.1, 0.6]);
  return {
    root, again() { made = 0; passes = []; s.set('heat', 450); s.set('press', 200); },
    update(dt, t) {
      const x = once(), hot = clamp((p.heat - 250) / 350, 0, 1); bed.mesh.material.emissive.set('#d8471a'); bed.mesh.material.emissiveIntensity = hot * 0.36;
      G.forEach((g, i) => {
        g.u += (dt * 1.15) / LEN[g.leg]; const c = [RX, 0, 0]; let near = 1;
        if (g.leg === 'bed' && g.u > 0.35 && !g.tried) { g.tried = true; g.hit = rand() < x ? 1 : 0; passes.push(g.hit); if (passes.length > 60) passes.shift(); } g.done += (g.hit - g.done) * Math.min(1, dt * 4);
        if (g.u >= 1) { g.u = 0; if (g.leg === 'cool') { g.leg = g.hit ? 'drop' : 'loop'; if (g.hit) made += 1; } else if (g.leg === 'loop') { g.leg = 'feed'; g.u = 0.42; g.tried = false; } else if (g.leg === 'drop') { g.leg = 'feed'; g.hit = 0; g.done = 0; g.tried = false; } else g.leg = NEXT[g.leg]; if (g.leg === 'bed') g.tried = false; }
        if (g.leg === 'feed') cf.at(g.u, pos); else if (g.leg === 'mid') cm.at(g.u, pos); else if (g.leg === 'loop') cl.at(g.u, pos); else if (g.leg === 'bed') { const w = Math.sin(Math.min(1, g.u * 5, (1 - g.u) * 5) * 1.57); pos.set(c[0] + g.ox * w, 3.7 - g.u * 2.95, 0.12 * w + g.oz * w + 0.2 * w); near = 1 + 0.35 * w; } else if (g.leg === 'cool') { pos.set(CX + g.u * 0.5 * (g.hit ? 0.4 : 1.6), 3.4 - g.u * (g.hit ? 1.5 : 0.7), 0.3 * Math.sin(g.u * 3.1)); near = 1.25; } else { pos.set(CX + 0.2 + g.ox * 0.4 * g.u, 1.9 - g.u * g.u * 1.1, 0.35 * g.u); near = 1.25 * clamp((1 - g.u) * 5, 0, 1); }
        if (g.leg === 'feed' && g.u < 0.05) near *= g.u * 20; const a = g.spin + t * 0.9, ca = Math.cos(a), sa = Math.sin(a), hold = g.leg === 'feed' || g.leg === 'mid' || g.leg === 'loop' ? 0.72 : 1;
        for (let j = 0; j < 8; j++) { const X = lerp(A[j][0], Z[j][0], g.done) * near * hold, Y = lerp(A[j][1], Z[j][1], g.done) * near * hold, W = lerp(A[j][2], Z[j][2], g.done) * near * hold; m.at(i * 8 + j, pos.x + X * ca + W * sa, pos.y + Y, pos.z - X * sa + W * ca, ATOM[EL[j]][1] * k * near); }
      }); m.done(); leaves.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.1 + i) * 0.03; });
      if ((clock += dt) < 0.2) return; clock = 0; const eq = balance(p.heat, p.press);
      s.read('a', `${fmt(x * 100, 0)} % of the nitrogen becomes ammonia`); s.read('b', `${fmt(eq * 100, 0)} %: more falls apart again`); s.read('c', pace(p.heat) < 0.35 ? 'Too cool: the reaction crawls' : eq < 0.24 ? (p.heat > 480 ? 'Too hot: ammonia falls apart again' : 'Good heat, but too little pressure') : 'A good compromise'); s.read('d', `${made * 2} molecules of ammonia`);
    },
    chart(ctx, w, h, c) {
      const L = Array.from({ length: 61 }, (_, i) => 300 + i * 5), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 190, h: h - 38, xmin: 300, xmax: 600, ymin: 0, ymax: 100, c, xlabel: 'reactor temperature (°C)', series: [{ data: L.map((T) => [T, balance(T, p.press) * 100]), color: c.muted, dash: [5, 4] }, { data: L.map((T) => [T, balance(T, p.press) * pace(T) * 100]), color: c.accent, width: 2.5 }] });
      label(ctx, '100 %', 42, my(100) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0 %', 42, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); const a = my(balance(600, p.press) * 100), b = my(balance(600, p.press) * pace(600) * 100), g = Math.abs(a - b) < 14 ? 8 : 0; label(ctx, 'with endless time', mx(600) + 6, a + 4 - g, { color: c.muted, size: 11 }); label(ctx, 'really made', mx(600) + 6, b + 4 + g, { color: c.accent }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.heat), my(once() * 100), 5, 0, 7); ctx.fill();
    },
  };
}
