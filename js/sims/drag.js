// Air pushes back. Three scenes: one raindrop on its way down (we fall along with it), a skydiver with a round
// parachute, and three cyclists in a line with the air that streams past them.
import { fmt, clamp, plot, label } from '../kit.js';
import { bicycle, cloud, person, road, tree } from '../sim/props.js';

const G = 9.81, TAU = Math.PI * 2, KMH = 3.6;
/** Final speed of a raindrop (m/s) for its diameter in mm: a fit to the measurements of Gunn and Kinzer (1949). */
const dropSpeed = (d) => (d < 0.6 ? 3.95 * d ** 1.08 : 9.65 - 10.3 * Math.exp(-0.6 * d));

export default {
  id: 'drag',
  label: 'A falling raindrop seen from close by, with air streaming past it and arrows for its weight and the push of the air',
  mood: 'sky',
  shadow: 8,
  views: {
    home: { from: [2.4, 2.6, 9.6], at: [0.2, 2.35, 0] },
    drop: { from: [1.4, 2.1, 6], at: [0.1, 2.3, 0] },
    finger: { from: [3.4, 3.2, 9.6], at: [0.3, 1.45, 0] },
    chute: { from: [1.6, 3.1, 15], at: [0, 3.5, 0], tall: true },
    landing: { from: [2.6, 2.3, 9.4], at: [0.9, 1.75, 0] },
    diver: { from: [2.2, 1.3, 6.4], at: [0, 0.85, 0] },
    bikes: { from: [2.4, 2.3, 9.8], at: [0.1, 0.95, 0] },
    second: { from: [2.2, 1.7, 5.6], at: [-0.1, 1, 0] },
    above: { from: [0.3, 9.6, 3.6], at: [-0.1, 0.4, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'rain', options: [{ value: 'rain', label: 'Raindrop', view: 'home' }, { value: 'chute', label: 'Parachute' }, { value: 'bikes', label: 'Cyclists' }] },
    size: { label: 'Size of the drop', min: 0.3, max: 6, step: 0.1, value: 2, unit: 'mm', digits: 1, when: (p) => p.mode === 'rain' },
    air: { label: 'Air', value: true, when: (p) => p.mode === 'rain' },
    pose: { label: 'Falling', value: 'flat', options: [{ value: 'flat', label: 'Lying flat' }, { value: 'dive', label: 'Head first' }], when: (p) => p.mode === 'chute' },
    canopy: { label: 'Width of the parachute', min: 2, max: 11, step: 0.5, value: 8.5, unit: 'm', digits: 1, when: (p) => p.mode === 'chute' },
    kilos: { label: 'Mass with all the gear', min: 50, max: 130, step: 1, value: 90, unit: 'kg', when: (p) => p.mode === 'chute' },
    speed: { label: 'Speed', min: 10, max: 60, step: 1, value: 40, unit: 'km/h', when: (p) => p.mode === 'bikes' },
    gap: { label: 'Gap between the wheels', min: 0.1, max: 2.5, step: 0.1, value: 0.3, unit: 'm', digits: 1, when: (p) => p.mode === 'bikes' },
  },
  actions: { go: { label: 'Let it fall', primary: true }, land: 'Skip to the landing', open: 'Open the parachute', change: 'Change the leader' },
  readouts: { a: 'Speed', b: 'Push of the air', c: { rain: 'Weight', chute: 'Weight', bikes: 'Power' }, d: 'In short' },
  notes: {
    drop: { title: 'Not a teardrop', text: 'Small drops are round like balls. Big ones are pressed flat from below, like the top half of a bun.' },
    jumper: { title: 'The jumper', text: 'Arms and legs spread out catch a lot of air. Head first, the fall gets half as fast again.' },
    lead: { title: 'The leader', text: 'This rider has to push all the air aside. That takes most of the strength.' },
  },
  anchors: ['under', 'splash', 'canopy', 'lines', 'wake', 'second', 'third', 'fingertip'],
  chart: { height: 150, label: 'Speed against time, and final speed against size; or power for each rider against speed' },

  build(s) {
    const { p } = s;
    const scenes = { rain: rain(s), chute: chute(s), bikes: bikes(s) };
    const floor = s.ground(-0.4);
    const again = (k) => () => { if (p.mode === k) scenes[k].start(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, size: again('rain'), air: again('rain') },
      act: {
        go() { scenes[p.mode].start(); }, land() { if (p.mode === 'bikes') s.set('mode', 'rain'); scenes[p.mode].land(); },
        open() { s.set('mode', 'chute'); scenes.chute.open(); }, change() { s.set('mode', 'bikes'); scenes.bikes.change(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); floor.visible = p.mode === 'bikes'; }, // up in the clouds nothing catches a shadow
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, colour, r = 5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const head = (ctx, text, x, c, colour) => label(ctx, text, x, 12, { color: colour || c.ink, size: 11.5, weight: 600 });
const ticksX = (ctx, mx, y, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, mx(v), y, { color: c.muted, size: 10.5, align: 'center' }); };
const ticksY = (ctx, my, x, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, x, my(v) + 4, { color: c.muted, size: 10.5, align: 'right' }); };

// ---------- 1. raindrop ----------

// 1 unit = 4 mm: drop and fingertip have the same scale. The view falls along with the drop; the air streams up.
function rain(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 0.25, Y = 2.35, FROM = 2000, NA = 130, NS = 70;
  // Ground: a fingertip that waits for the drop, on a wooden sill.
  const floor = s.group(); root.add(floor);
  const tip = s.sculpt([{ limb: [[-3.4, 0.3, 0], [-1.35, 0.42, 0]], r: [0.98, 0.96] }, { limb: [[-1.35, 0.42, 0], [0.7, 0.4, 0]], r: [0.96, 0.82] }, { ball: [0.85, 0.36, 0], r: [0.86, 0.76, 0.84] }, { ball: [0.35, 0.05, 0], r: [1, 0.66, 0.84] }, ...[-1.55, -1.32, -1.1].map((x) => ({ limb: [[x, 1.45, -0.5], [x, 1.45, 0.5]], r: 0.1, cut: true, melt: 0.12 }))], 'skin', { cell: 0.075, melt: 0.3, texSize: 1.6 });
  const nail = s.sculpt([{ ball: [0, 0, 0], r: [0.62, 0.17, 0.5] }, { ball: [0.42, -0.03, 0], r: [0.36, 0.14, 0.46] }, { ball: [0.72, -0.08, 0], r: [0.16, 0.07, 0.38], name: 'white' }], '#f0c9b6', { cell: 0.045, melt: 0.1, rough: 0.22 }); nail.position.set(0.9, 1.13, 0); nail.rotation.z = -0.24; tip.add(nail);
  floor.add(tip); tip.rotation.set(0.32, -0.3, 0); tip.scale.setScalar(1.75); tip.position.set(-0.75, 2.3, 0);
  // Height of the skin above the sill, so that drops lie on it.
  tip.updateMatrixWorld(); const skinY = new Map(), key = (x, z) => `${Math.round(x / 0.22)},${Math.round(z / 0.22)}`, tv = new THREE.Vector3(), tg = tip.geometry.attributes.position; let sole = 9; for (let i = 0; i < tg.count; i++) { tv.fromBufferAttribute(tg, i).applyMatrix4(tip.matrixWorld); const k = key(tv.x, tv.z); skinY.set(k, Math.max(skinY.get(k) ?? -9, tv.y)); sole = Math.min(sole, tv.y); } tip.position.y -= sole; const skinAt = (x, z) => (skinY.get(key(x, z)) ?? sole) - sole, TOP = skinAt(0, 0);
  floor.add(s.box(11, 0.36, 6.4, 'planks', { at: [0, -0.18, 0], r: 0.05, texSize: 5 }));
  const body = s.mesh(new THREE.SphereGeometry(1, 48, 32), 'water', { opacity: 0.78, rough: 0.08 }); root.add(body); const pos = body.geometry.attributes.position, base = pos.array.slice(); const shine = s.ball(0.12, 'white', { opacity: 0.8, cast: false, plain: true }); root.add(shine);
  const rand = s.rng(9), streaks = s.many(new THREE.CapsuleGeometry(0.016, 1, 3, 6), NA, 'white', { cast: false, opacity: 0.8 }), A = Array.from({ length: NA }, () => { const r = Math.sqrt(rand()) * 2.7, a = rand() * TAU; return { r, a, y: rand.range(-0.6, 5.6), x: Math.cos(a) * r, z: Math.sin(a) * r * 0.7, k: rand.range(0.7, 1.2) }; }); root.add(streaks.mesh);
  const puffs = [[-3.6, -2.4, 2.2, 1], [3.7, -2.8, 2.6, 2], [-2.6, -3.4, 1.8, 3], [2.4, -3, 1.6, 4]].map(([x, z, size, seed]) => { const o = cloud(s, { size, seed }); o.position.set(x, 0, z); root.add(o); return { o, y: rand.range(0, 9) }; });
  const bits = s.many('ball', NS, 'water', { r: 0.06 }); root.add(bits.mesh); const S = Array.from({ length: NS }, () => ({ on: 0 }));
  const weight = s.arrow('hot', { r: 0.055 }), push = s.arrow('good', { r: 0.055 }); root.add(weight, push);
  s.label('weight', () => root.visible && weight.visible && weight.tip, { side: 'left', tone: 'hot' }); s.label('push of the air', () => root.visible && push.visible && push.tip, { side: 'right', tone: 'good' }); const tag = s.label('', () => root.visible && body.visible && [R() + 0.35, Y + 0.05, 0], { side: 'right', plain: true });
  const q = new THREE.Quaternion(), R = () => Math.max(0.1, (p.size / 2) * U), end = () => dropSpeed(p.size);
  let alt = FROM, v = 0, time = 0, hist = [], hit = 0, clock = 0, rush = 0, dent = 0;
  s.anchor('drop', () => root.visible && body.visible && [R() * 0.55, Y + R() * 0.45, R() * 0.6]); s.anchor('under', () => root.visible && [0.05, Y - R() * 0.8, R() * 0.5]); s.anchor('fingertip', () => root.visible && [1.1, floor.position.y + TOP - 0.7, 1.35]); s.anchor('splash', () => root.visible && [0.1, floor.position.y + TOP + 0.05, 0.3]);
  return {
    root, start() { alt = FROM; v = 0; time = 0; hist = [[0, 0]]; hit = 0; clock = 1; rush = 0; S.forEach((o) => { o.on = 0; }); },
    land() { this.start(); v = p.air ? end() : Math.sqrt(2 * G * (FROM - 0.02)); alt = p.air ? 0.022 + v * 0.0012 : 0.022 + v * 0.0002; time = p.air ? 6 : v / G; hist = []; for (let i = 0; i <= 60; i++) { const t = (i / 60) * 6; hist.push([t, p.air ? end() * Math.tanh((G * t) / end()) : G * t]); } rush = 2; },
    update(dt) {
      // Real time at first; once nothing changes any more the clouds rush by; the last centimetres are slowed down.
      const vt = end(), near = alt < 0.08, h = near ? dt * (p.air ? 0.0011 * (6.5 / Math.max(2, vt)) : 0.00012) : Math.min(time < 5 ? dt : dt * Math.min(40, 1 + (time - 5) * 3), Math.max(1e-5, (alt - 0.05) / Math.max(1, v)));
      if (!hit) { const n = 8; for (let i = 0; i < n; i++) { v += (p.air ? G * (1 - (v / vt) ** 2) : G) * (h / n); alt -= v * (h / n); } time += h; if (time < 6.05 && hist.length < 900) hist.push([time, v]); }
      const ground = Y - R() - alt * 1000 * U - TOP; floor.position.y = Math.max(ground, -40); floor.visible = ground > -12;
      if (!hit && alt <= 0) { alt = 0; hit = 0.001; dent = 1; const e = p.air ? 1 : 2.6; S.forEach((o, i) => { const a = (i / NS) * TAU * 3.1, up = rand.range(0.5, 1); Object.assign(o, { on: 1, x: Math.cos(a) * R() * 0.6, y: Y - R() + 0.1, z: Math.sin(a) * R() * 0.6, u: Math.cos(a) * rand.range(0.5, 1.7) * e, v: up * 2.1 * e, w: Math.sin(a) * rand.range(0.5, 1.7) * e, k: rand.range(0.35, 1) * Math.cbrt(p.size / 2) * 1.2 }); }); }
      if (hit) { hit += dt; dent = Math.max(0, dent - dt * 0.8); if (hit > 12) this.start(); } tip.scale.y = 1.75 * (1 - 0.02 * dent * (p.air ? 1 : 2.4));
      S.forEach((o, i) => { if (!o.on || !hit) { bits.hide(i); return; } o.v -= 3.4 * dt; o.x += o.u * dt; o.y += o.v * dt; o.z += o.w * dt; const lie = floor.position.y + Math.max(0, skinAt(o.x, o.z)) + 0.03; if (o.y < lie && o.v < 0) { o.y = lie; o.v = 0; o.u *= 0.2; o.w *= 0.2; } bits.at(i, o.x, o.y, o.z, o.k); }); bits.done();
      // Shape: round when small, flattened from below when big and fast (axis ratio after Pruppacher and Beard).
      const f = p.air ? (v / vt) ** 2 : 0, flat = clamp(1.03 - 0.062 * p.size, 0.6, 1), k = 1 - (1 - flat) * f, r = R(), wob = hit ? 0 : 0.02 * f * Math.sin(time * 7) * Math.min(1, p.size / 4); body.visible = !hit; shine.visible = !hit; const wide = r / Math.cbrt(k);
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], b = y < 0 ? 1 - 0.55 * (1 - k) * 1.6 : 1 + 0.12 * (1 - k); pos.setXYZ(i, x * wide * (1 + wob), y * wide * k * b * (1 - wob), z * wide * (1 + wob)); } pos.needsUpdate = true; body.geometry.computeVertexNormals(); body.position.set(0, Y, 0); shine.position.set(-wide * 0.42, Y + wide * k * 0.52, wide * 0.7); shine.scale.setScalar(r * 0.9);
      // Air: straight streaks that bend round the drop and swirl behind it.
      const flow = hit ? 0 : near ? 0.5 : Math.min(9, v * 0.55); A.forEach((o, i) => { o.y += flow * o.k * dt; if (o.y > 5.6) o.y -= 6.2; const dy = o.y - Y, d = Math.hypot(o.x, o.z) || 0.01, near2 = Math.exp(-((d / (wide * 1.35)) ** 2)), side = near2 * wide * 1.25 * Math.exp(-((dy / (wide * 1.3)) ** 2)), wake = dy > 0 && dy < wide * 5 ? near2 * Math.sin(o.y * 5 + i) * 0.12 * f : 0, sx = o.x + (o.x / d) * side + wake, sz = o.z + (o.z / d) * side; if (!p.air || flow < 0.05 || o.y < floor.position.y + 0.1) streaks.hide(i); else streaks.turn(i, sx, o.y, sz, [1, clamp(flow * 0.055, 0.04, 0.5) * (dy > 0 && near2 > 0.3 ? 0.45 : 1), 1], q); }); streaks.done();
      rush = near || hit ? 0 : Math.min(14, v * 0.6 * (time > 5 ? 1.6 : 1)); puffs.forEach((o) => { o.y += rush * dt * 0.6; if (o.y > 10) o.y -= 13; o.o.position.y = o.y - 1; o.o.visible = !near && !hit && alt > 60 && o.y > -2.4 && o.y < 9.4; });
      const L = 1.05, z = wide + 0.12; weight.set([-0.1, Y, z], [-0.1, Y - L, z]); push.set([0.1, Y, z], [0.1, Y + Math.max(0.001, f * L), z]); if (hit) weight.visible = push.visible = false; tag.set(`${fmt(v, 1)} m/s`);
      if ((clock += dt) < 0.1) return; clock = 0; const m = (Math.PI / 6) * p.size ** 3, E = 0.5 * m * 1e-6 * v * v; // m in mg
      s.read('a', `${fmt(v, 1)} m/s = ${fmt(v * KMH)} km/h, ${alt > 1 ? `${fmt(alt)} m above the ground` : 'at the ground'}`); s.read('b', `${fmt(f * 100)} % of the weight`); s.read('c', `${m < 10 ? fmt(m, 1) : fmt(m)} thousandths of a gram`); s.read('d', !p.air ? (alt < 1 ? `Hits with ${fmt((v / vt) ** 2)} times the energy of real rain` : 'Nothing slows it down') : p.size > 5.2 ? 'So big that the air usually tears it apart' : f > 0.98 ? `Both forces are equal: the speed stays. It lands with ${fmt(E * 1000, 2)} mJ` : 'Weight wins: it still gets faster');
    },
    chart(ctx, w, h, c) {
      const half = w / 2, top = p.air ? 12 : 60, L = plot(ctx, { x: 40, y: 20, w: half - 56, h: h - 46, xmax: 6, ymax: top, c, series: [{ data: [0, 1, 2, 3, 4, 5, 6].map((t) => [t, G * t]).filter((o) => o[1] <= top), color: c.muted, width: 1.5, dash: [5, 4] }, { data: hist, color: c.accent, width: 3 }] }), d = []; for (let k = 0; k <= 60; k++) d.push([k / 10, dropSpeed(Math.max(0.01, k / 10))]);
      const R2 = plot(ctx, { x: half + 36, y: 20, w: half - 52, h: h - 46, xmax: 6, ymax: 12, c, series: [{ data: d, color: c.good, width: 3 }] }); head(ctx, 'speed (m/s)', 44, c); label(ctx, 'without air', L.mx(p.air ? 1.05 : 2.4), L.my(p.air ? 10.6 : 30), { color: c.muted, size: 10.5 }); head(ctx, w > 480 ? 'final speed (m/s) for each size' : 'final speed', half + 40, c);
      ticksY(ctx, L.my, 35, [0, top / 2, top], '', c); ticksY(ctx, R2.my, half + 31, [0, 6, 12], '', c); ticksX(ctx, L.mx, h - 12, [0, 2, 4, 6], ' s', c); ticksX(ctx, R2.mx, h - 12, [0, 2, 4, 6], ' mm', c); dot(ctx, L.mx(Math.min(6, time)), L.my(Math.min(top, hist.at(-1)?.[1] ?? 0)), c.accent); dot(ctx, R2.mx(p.size), R2.my(dropSpeed(p.size)), c.good);
    },
  };
}

// ---------- 2. parachute ----------

// 1 unit = 1.8 m, three times faster than real. The view falls along until the ground comes up.
function chute(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 1 / 1.8, FROM = 3000, RHO = 1.12, FAST = 3, NU = 72, NV = 14, GORES = 24, TOPY = 1.35;
  const land = s.group(s.cyl(6.4, 0.36, 'soil', { at: [0, -0.2, 0], seg: 90 }), s.cyl(6.42, 0.07, 'grass', { at: [0, -0.035, 0], seg: 90 })); root.add(land); for (const [x, z, h, kind] of [[-4.6, -2, 2, 'round'], [4.4, -2.6, 2.3, 'pine'], [-3.2, -4, 1.7, 'pine'], [5, 1, 1.4, 'round']]) { const o = tree(s, { h, kind, seed: Math.round(h * 9) }); o.position.set(x, 0, z); land.add(o); } for (const a of [0.78, -0.78]) land.add(s.box(2.2, 0.015, 0.34, 'orange', { at: [0, 0.008, 0], rot: [0, a, 0], r: 0, cast: false }));
  const you = person(s, { h: 1.8 * U, shirt: 'red', trousers: 'red', sleeves: 'long', shoes: 'black' }), body = s.group(you); root.add(body); const pack = s.group(s.box(0.2, 0.3, 0.12, 'black', { r: 0.04, at: [0, 0.68, -0.13] }), s.ball(0.105, 'white', { at: [0, 0.925, 0.005], rough: 0.2 }), s.box(0.15, 0.045, 0.02, 'black', { at: [0, 0.925, 0.095], r: 0.01, rough: 0.1 })); you.add(pack); pack.scale.setScalar(1 / you.scale.x); // drawn in scene units, so undo the scale of the figure
  // Canopy: a net of 24 gores that bulge between their seams.
  const geo = new THREE.PlaneGeometry(1, 1, NU, NV), pos = geo.attributes.position, col = new Float32Array(pos.count * 3), orange = s.tone('orange'), white = s.tone('white'); for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) (Math.floor((i / NU) * GORES + 1e-6) % 4 < 2 ? orange : white).toArray(col, (j * (NU + 1) + i) * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const silk = s.mesh(geo, '#ffffff', { vertexColors: true, side: 'double', rough: 0.7 }); silk.frustumCulled = false; const dome = s.group(silk); root.add(dome);
  const cords = s.many(new THREE.CylinderGeometry(0.0075, 0.0075, 1, 5), GORES, s.c.dark ? 'white' : 'black', { cast: false }); dome.add(cords.mesh); const va = new THREE.Vector3(), vb = new THREE.Vector3(), q = new THREE.Quaternion(), id = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const rand = s.rng(4), NA = 170, streaks = s.many(new THREE.CapsuleGeometry(0.016, 1, 3, 6), NA, 'white', { cast: false, opacity: 0.8 }); root.add(streaks.mesh); const A = Array.from({ length: NA }, () => { const r = Math.sqrt(rand()) * 4.4, a = rand() * TAU; return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.7, y: rand.range(-1.5, 8.4), k: rand.range(0.75, 1.2), swirl: rand() * TAU }; });
  const puffs = [[-4.8, -3.2, 2.6, 1], [4.9, -3.6, 3, 2], [-3.4, -4.6, 2, 3], [3.6, -4.4, 2.1, 5]].map(([x, z, size, seed]) => { const o = cloud(s, { size, seed }); o.position.set(x, 0, z); root.add(o); return { o, y: rand.range(0, 12) }; });
  const weight = s.arrow('hot', { r: 0.055 }), push = s.arrow('good', { r: 0.055 }); root.add(weight, push); s.label('weight', () => root.visible && weight.visible && weight.tip, { side: 'left', tone: 'hot' }); s.label('push of the air', () => root.visible && push.visible && push.tip, { side: 'right', tone: 'good' }); const tag = s.label('', () => root.visible && [0.55, 0.62 + lift, 0.2], { side: 'right', plain: true });
  let alt = FROM, v = 0, time = 0, fill = 0, pulled = false, down = 0, hist = [], clock = 0, lift = 0, drag = 0;
  const area = () => { const own = p.pose === 'flat' ? 0.5 : 0.24, big = 0.8 * Math.PI * (p.canopy / 2) ** 2; return own * (1 - fill * 0.4) + big * fill * fill; };
  /** Point of the canopy: u around, w from the top (0) to the skirt (1). */
  const at = (out, u, w, f) => { const R = Math.max(0.09, (p.canopy / 2) * U * f * 0.78), H = R * 0.86, a = u * TAU, r = R * Math.sin(w * 1.62) / Math.sin(1.62) * (1 + 0.045 * w * Math.abs(Math.sin((u * GORES * TAU) / 2))), hang = TOPY + (4.6 + 0.5 * (1 - f)) * U * 1.55; return out.set(Math.cos(a) * r, hang + (f < 0.12 ? (1 - w) * 1.7 : H * Math.cos(w * 1.45) + 0.05 * Math.sin(time * 3 + u * TAU * 2) * w * f), Math.sin(a) * r); };
  s.anchor('jumper', () => root.visible && [0.12, 0.75 + lift, 0.15]); s.anchor('canopy', () => { if (!root.visible || !dome.visible) return false; dome.updateMatrixWorld(); return dome.localToWorld(at(va, 0.13, 0.55, fill)).clone(); }); s.anchor('lines', () => root.visible && dome.visible && [0.42 * fill + 0.03, 2.6, 0.15]);
  return {
    root, start() { alt = FROM; v = 0; time = 0; fill = 0; pulled = false; down = 0; hist = [[0, 0, 0]]; clock = 1; },
    open() { if (down || alt < 60 || pulled) this.start(); { const vt = Math.sqrt((p.kilos * G) / (0.5 * RHO * area())); hist = []; for (let i = 0; i <= 80; i++) { const t = (i / 80) * 16; hist.push([t, vt * Math.tanh((G * t) / vt), Math.tanh((G * t) / vt) ** 2]); } time = 16; v = vt * 0.999; alt = 1200; } pulled = true; },
    land() { this.start(); fill = 1; pulled = true; v = Math.sqrt((p.kilos * G) / (0.5 * RHO * area())); alt = 12; time = 30; hist = [[29.9, v, 1]]; },
    update(dt) {
      const T = dt * (alt < 25 ? 1 : FAST), n = 20, h = T / n; if (!down) { for (let i = 0; i < n; i++) { if (pulled) fill = Math.min(1, fill + h / 2.6); drag = 0.5 * RHO * area() * v * v; v += (G - drag / p.kilos) * h; alt -= v * h; time += h; } if (!hist.length || time - hist.at(-1)[0] > 0.12) hist.push([time, v, drag / (p.kilos * G)]); if (alt <= 0) { alt = 0; down = 0.001; } } else { down += dt; if (down > 9) this.start(); }
      lift = 0; land.position.y = alt > 25 ? -40 : -alt * U; land.visible = alt < 22; const f = down ? Math.max(0.25, 1 - down * 0.28) : fill; dome.visible = pulled; dome.rotation.z = down ? -Math.min(1.35, down * 0.55) : 0.02 * Math.sin(time * 0.9) * fill; if (!down) body.rotation.z = dome.rotation.z;
      if (pulled) { for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { at(va, i / NU, j / NV, f); pos.setXYZ(j * (NU + 1) + i, va.x, va.y, va.z); } pos.needsUpdate = true; geo.computeVertexNormals(); for (let i = 0; i < GORES; i++) { at(va, i / GORES, 1, f); vb.set((i < GORES / 4 || i >= (3 * GORES) / 4 ? 1 : -1) * 0.1, 0.84, 0); const l = va.distanceTo(vb); q.setFromUnitVectors(UP, vb.clone().sub(va).divideScalar(l)); cords.turn(i, (va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2, [1, l, 1], q); } cords.done(); }
      const bent = down ? Math.min(1, down * 6) * clamp(3.4 - down, 0, 1) : 0, hangs = clamp(fill * 2, 0, 1), w = 0.12 * Math.sin(time * 5) * (1 - hangs); // free fall on the belly, head first, or upright under the canopy
      if (hangs > 0.5 || down) { you.rotation.set(0, 0, 0); you.position.set(0, 0, 0); you.pose({ body: [0.03, 0, 0], head: [0.1, 0, 0], lArm: down ? [-0.2, 0, 0.3] : [-0.2, 0, 2.7], rArm: down ? [-0.2, 0, -0.3] : [-0.2, 0, -2.7], lFore: [-0.3, 0, 0], rFore: [-0.3, 0, 0], lLeg: down ? [-1.05 * bent, 0, 0.06] : [-0.35, 0, 0.05], rLeg: down ? [-1.05 * bent, 0, -0.06] : [-0.3, 0, -0.05], lShin: [down ? 1.75 * bent : 0.35, 0, 0], rShin: [down ? 1.75 * bent : 0.35, 0, 0] }); if (down) you.position.y = -0.17 * bent; }
      else if (p.pose === 'flat') { you.rotation.set(Math.PI / 2 - 0.12, 0, 0); you.rotation.order = 'YXZ'; you.rotation.y = 1.05; you.position.set(-0.45, 0.75, -0.25); you.pose({ body: [-0.12, 0, 0], head: [-0.55, 0, 0], lArm: [0.35 + w, 0, 1.45], rArm: [0.35 - w, 0, -1.45], lFore: [0, 0, 1.1], rFore: [0, 0, -1.1], lLeg: [0.25, 0, 0.35], rLeg: [0.25, 0, -0.35], lShin: [0.95 + w, 0, 0], rShin: [0.95 - w, 0, 0] }); }
      else { you.rotation.set(Math.PI - 0.12, 0, 0); you.rotation.y = 0.6; you.position.set(0, 1.25, 0); you.pose({ body: [0, 0, 0], head: [-0.1, 0, 0], lArm: [0.25, 0, 0.12 + w * 0.3], rArm: [0.25, 0, -0.12 + w * 0.3], lFore: [0, 0, 0], rFore: [0, 0, 0], lLeg: [0, 0, 0.04], rLeg: [0, 0, -0.04], lShin: [0.15, 0, 0], rShin: [0.15, 0, 0] }); }
      const stream = down ? 0 : clamp(v * 0.17, 0, 9.5), R = (p.canopy / 2) * U * f * 0.78; A.forEach((o, i) => { o.y += stream * o.k * dt; if (o.y > 8.4) o.y -= 9.9; let { x, z } = o; const d = Math.hypot(x, z) || 0.01, skirt = 5.3, caught = fill > 0.3 && d < R && o.y > skirt - 1.2; if (caught) { const u = clamp((o.y - skirt + 1.2) / 2.4, 0, 1), out = d + (R * 1.25 - d) * u * u; x = (x / d) * out; z = (z / d) * out; } if (!stream || o.y < land.position.y + 0.1 || o.y < -1.4) streaks.hide(i); else streaks.turn(i, x, o.y, z, [1, clamp(stream * 0.055, 0.05, 0.5), 1], id); }); streaks.done();
      puffs.forEach((o) => { o.y += clamp(v * 0.09, 0, 6) * dt; if (o.y > 12) o.y -= 16; o.o.position.y = o.y - 2; o.o.visible = alt > 60 && o.y > -2 && o.y < 11.4; });
      const D = down ? 0 : drag / (p.kilos * G), z = 0.55, L = 0.95; weight.set([-0.14, 0.6, z], [-0.14, 0.6 - L, z]); push.set([0.14, 0.6, z], [0.14, 0.6 + Math.max(0.001, Math.min(3.4, D) * L), z]); if (down) weight.visible = push.visible = false; tag.set(down ? '' : `${fmt(v * KMH)} km/h`).show(!down);
      if ((clock += dt) < 0.1) return; clock = 0; const vt = Math.sqrt((p.kilos * G) / (0.5 * RHO * area()));
      s.read('a', down ? 'Landed' : `${fmt(v, 1)} m/s = ${fmt(v * KMH)} km/h, ${fmt(alt)} m up`); s.read('b', `${fmt(D * p.kilos * G)} N`); s.read('c', `${fmt(p.kilos * G)} N, always the same`); s.read('d', down ? (v > 7.5 ? 'Too fast: broken bones are likely' : 'Landed like a jump from a low wall') : D > 1.1 ? 'The air pushes harder than gravity pulls: slowing down' : D > 0.97 ? `Forces in balance: a steady ${fmt(vt * KMH)} km/h` : 'Gravity wins: getting faster');
    },
    chart(ctx, w, h, c) {
      const half = w / 2, e = Math.max(36, time), x0 = e - 36, win = hist.filter((o) => o[0] > x0), L = plot(ctx, { x: 44, y: 20, w: half - 60, h: h - 46, xmin: x0, xmax: e, ymax: 300, c, series: [{ data: win.map((o) => [o[0], o[1] * KMH]), color: c.accent, width: 3 }] }), R = plot(ctx, { x: half + 36, y: 20, w: half - 52, h: h - 46, xmin: x0, xmax: e, ymax: 4, c, series: [{ data: [[x0, 1], [e, 1]], color: c.hot, width: 1.5, dash: [5, 4] }, { data: win.map((o) => [o[0], Math.min(4, o[2])]), color: c.good, width: 3 }] });
      head(ctx, 'speed (km/h)', 48, c); head(ctx, w > 480 ? 'push of the air (1 = the weight)' : 'push of the air', half + 40, c); ticksY(ctx, L.my, 39, [0, 150, 300], '', c); ticksY(ctx, R.my, half + 31, [0, 1, 2, 4], '', c); const t = []; for (let k = Math.ceil(x0 / 10) * 10; k <= e; k += w > 480 ? 10 : 20) t.push(k); ticksX(ctx, L.mx, h - 12, t, ' s', c); ticksX(ctx, R.mx, h - 12, t, ' s', c); const o = win.at(-1); if (o) { dot(ctx, L.mx(o[0]), L.my(o[1] * KMH), c.accent); dot(ctx, R.mx(o[0]), R.my(Math.min(4, o[2])), c.good); }
    },
  };
}

// ---------- 3. cyclists ----------

// 1 unit = 1 m. How much air each rider is spared follows wind tunnel tests: up to 49 % right behind another rider,
// fading with the gap; the third in the line is spared a little more, the first about 3 %.
const spared = (place, gap) => (place === 0 ? 0.03 * Math.exp(-gap / 0.8) : (place === 1 ? 0.48 : 0.55) * Math.exp(-gap / 5));
const power = (kmh, less) => { const v = kmh / KMH; return 0.5 * 1.2 * 0.32 * (1 - less) * v ** 3 + 0.005 * 82 * G * v; };

function bikes(s) {
  const { p, THREE } = s, root = s.add(s.group()), way = road(s, { l: 13.5, w: 3, lanes: 1, kerb: true }); root.add(way); root.add(s.box(13.5, 0.3, 6.4, 'soil', { at: [0, -0.26, 0], r: 0.03 })); for (const z of [-1, 1]) root.add(s.box(13.52, 0.06, 1.62, 'grass', { at: [0, -0.06, z * 2.4], r: 0.02 }));
  const rand = s.rng(11), stuff = Array.from({ length: 7 }, (_, i) => { const o = tree(s, { h: rand.range(1.3, 2.2), kind: i % 3 === 1 ? 'pine' : 'round', seed: i + 3 }); o.position.z = -2.45 - (i % 2) * 0.4; root.add(o); return { o, x: i * 2.6 + rand.range(-0.5, 0.5), k: o.scale.x }; });
  const K = 1.8 / 1.7, T1 = 0.42 * K, T2 = 0.475 * K, A1 = 0.28 * K, A2 = 0.265 * K, LEAN = 0.92, HIP = [-0.27, 1.0];
  const rider = (i) => {
    const bike = bicycle(s, { name: ['red', 'accent', 'yellow'][i] }), man = person(s, { h: 1.8, shirt: ['red', 'accent', 'yellow'][i], trousers: 'black', shoes: 'white', hairstyle: 'short' }), g = s.group(bike, man); man.rotation.y = Math.PI / 2; man.position.set(HIP[0], HIP[1] - 0.9 * K, 0); root.add(g);
    man.joints.head.add(s.mesh(new THREE.SphereGeometry(0.125, 28, 14, 0, TAU, 0, 1.45), 'white', { at: [0, 0.125, -0.012], rot: [-0.12, 0, 0], rough: 0.3 })); for (const z of [-0.045, 0, 0.045]) man.joints.head.add(s.box(0.014, 0.012, 0.15, 'black', { at: [z, 0.245, -0.02], r: 0.004 }));
    return { g, bike, man, place: i, x: 0, z: 0, a: i * 1.9, push: (() => { const a = s.arrow('hot', { r: 0.04 }); root.add(a); return a; })() };
  };
  const team = [0, 1, 2].map(rider);
  /** Bends hip, knee, shoulder and elbow so that feet and hands stay where they belong (two-bone reach in the x-y plane). */
  const reach = (dx, dy, l1, l2, dir) => { const d = Math.min(l1 + l2 - 0.002, Math.hypot(dx, dy)), a = Math.atan2(dx, -dy), c1 = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), first = a + dir * c1, kx = Math.sin(first) * l1, ky = -Math.cos(first) * l1; return [first, Math.atan2(dx - kx, -(dy - ky))]; };
  const sit = (o) => { const { man, a } = o, J = {}; for (const [n, sg] of [['r', 0], ['l', Math.PI]]) { const fx = -0.06 + 0.165 * Math.cos(-a + sg), fy = 0.28 + 0.165 * Math.sin(-a + sg) + 0.035, [f, k] = reach(fx - HIP[0] - 0.02, fy - HIP[1], T1, T2, 1); J[`${n}Leg`] = [-f - LEAN, 0, 0]; J[`${n}Shin`] = [f - k, 0, 0]; } const sx = HIP[0] + 0.46 * K * Math.sin(LEAN), sy = HIP[1] + 0.46 * K * Math.cos(LEAN), [f, k] = reach(0.36 - sx, 0.985 - sy, A1, A2, -1); J.rArm = [-f - LEAN, 0, -0.16]; J.lArm = [-f - LEAN, 0, 0.16]; J.rFore = [f - k, 0, 0]; J.lFore = [f - k, 0, 0]; J.body = [LEAN, 0, 0]; J.head = [-LEAN * 0.72, 0, 0]; man.pose(J); };
  const NA = s.low ? 240 : 520, air = s.many(new THREE.CapsuleGeometry(0.012, 1, 3, 6).rotateZ(Math.PI / 2), NA, 'white', { cast: false }), Q = Array.from({ length: NA }, () => ({ x: rand.range(-6.4, 6.4), y: rand.range(0.12, 2.3), z: rand.gauss() * 0.42, k: rand.range(0.9, 1.1), s: rand() * TAU, w: rand() })), NW = Math.round(NA * 0.36); for (let i = 0; i < NW; i++) { Q[i].x = rand() * 1.4; Q[i].y = rand(); } root.add(air.mesh); const q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), fastC = s.tone('white').clone(), slowC = s.tone('orange').clone(), mix = new THREE.Color();
  const tags = team.map((o) => s.label('', () => root.visible && [o.g.position.x - 0.1, 1.88, o.z], { side: 'top', tone: 'hot' }));
  let clock = 0, turn = null, best = 0; const slot = (i) => (1 - i) * (1.75 + p.gap) - 0.05, at = (n) => team.find((o) => o.place === n);
  s.anchor('lead', () => root.visible && [at(0).g.position.x + 0.05, 1.35, 0.12 + at(0).z]); s.anchor('second', () => root.visible && [at(1).g.position.x + 0.05, 1.3, 0.15 + at(1).z]); s.anchor('third', () => root.visible && [at(2).g.position.x + 0.05, 1.3, 0.15 + at(2).z]); s.anchor('wake', () => root.visible && [at(0).g.position.x - 0.88 - p.gap / 2, 1.15, 0.1]);
  return {
    root, start() { turn = null; team.forEach((o, i) => { o.place = i; o.x = slot(i); o.z = 0; }); clock = 1; }, change() { if (!turn) turn = { t: 0, o: at(0) }; }, land() {},
    update(dt) {
      const v = p.speed / KMH, show = v * 0.42; // the ground passes by more slowly than real, so that the eye can follow
      if (turn) { turn.t += dt / 3.4; const u = turn.t, o = turn.o; o.z = -1.02 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.8; if (u > 0.3 && o.place === 0) { team.forEach((e) => { e.place = (e.place + 2) % 3; }); } if (u >= 1) { o.z = 0; turn = null; } }
      team.forEach((o) => { o.x += (slot(o.place) - o.x) * Math.min(1, dt * (turn?.o === o ? 1.9 : 1.5)); const fx = o.x; o.g.position.set(fx, 0, o.z); o.bike.roll(show * dt); o.a += (show * dt) / 0.34 / o.bike.gear; o.bike.pedal(o.a); sit(o); o.g.rotation.x = -0.02 * Math.sin(o.a); });
      way.drive?.(show * dt); stuff.forEach((o) => { o.x -= show * dt; if (o.x < -9) o.x += 18.2; const e = 6.3 - Math.abs(o.x); o.o.position.x = o.x; o.o.visible = e > 0; o.o.scale.setScalar(o.k * clamp(e * 1.5, 0.001, 1)); });
      const line = team.slice().sort((a, b) => b.x - a.x); // front to back
      Q.forEach((o, i) => {
        if (i < NW) { // air that is dragged along: it swirls slowly behind its rider and speeds up again as it mixes
          const n = i % 3, e = at(n), end = n < 2 ? 1.05 + p.gap : 3.6, old = Math.exp(-o.x / 2.6), u = show * (1 - 0.8 * old) * o.k; o.x += u * dt; if (o.x > end || o.x < 0) { o.x = rand() * 0.15; o.k = rand.range(0.8, 1.3); } o.s += dt * (2.2 + show * 0.5) * (i % 2 ? 1 : -1); const r = (0.13 + 0.1 * o.x) * (0.5 + 0.9 * o.y), x = e.x - 0.42 - o.x; air.turn(i, x, 0.62 + 0.75 * o.w + r * Math.sin(o.s), e.z + r * 1.1 * Math.cos(o.s), [clamp(u * 0.06, 0.06, 0.2), 1.5, 1.5], q.setFromAxisAngle(Z, Math.cos(o.s) * 0.7)); air.tint(i, mix.lerpColors(fastC, slowC, x < -6.4 ? 0 : old)); return;
        }
        let lack = 0, up = 0, side = 0; for (const e of line) { const dx = e.x + 0.35 - o.x, r = Math.hypot((o.y - 1.02) * 0.62, o.z - e.z); if (dx > 0) { const w = 0.34 + 0.07 * dx; lack = Math.max(lack, 0.78 * Math.exp(-((r / w) ** 2)) * Math.exp(-dx / 4.2)); } const near = Math.exp(-(((dx + 0.35) / 0.5) ** 2)) * Math.exp(-((r / 0.5) ** 2)); side += Math.sign(o.z - e.z || 1) * near * 1.1; up += (o.y > 1.02 ? 0.6 : -0.15) * near; }
        const u = show * (1 - lack) * o.k; o.x -= u * dt; const jit = lack * show * 0.34; o.z += (side * show * 0.42 + Math.sin(o.x * 7 + o.s) * jit) * dt; o.y += (up * show * 0.35 + Math.cos(o.x * 6 + o.s * 2) * jit * 0.8) * dt; if (o.x < -6.5 || Math.abs(o.z) > 1.7 || o.y > 2.7 || o.y < 0.06) { o.x = 6.5 - rand() * 0.6; o.y = rand.range(0.12, 2.3); o.z = rand.gauss() * 0.42; }
        air.turn(i, o.x, o.y, o.z, [clamp(u * 0.045, 0.04, 0.3), 1, 1], q.setFromAxisAngle(Z, (up - jit * 0.1 * Math.sin(o.s + o.x * 5)) * -0.25)); air.tint(i, mix.lerpColors(fastC, slowC, clamp(lack * 1.7, 0, 1)));
      }); air.done();
      team.forEach((o, i) => { const less = turn?.o === o ? 0 : spared(o.place, p.gap), F = 0.5 * 1.2 * 0.32 * (1 - less) * v * v, L = F * 0.043; o.push.set([o.g.position.x + 0.62 + L, 1.28, o.z], [o.g.position.x + 0.62, 1.28, o.z]); tags[i].set(`${fmt(power(p.speed, less))} W`); });
      if ((clock += dt) < 0.1) return; clock = 0; const P = [0, 1, 2].map((i) => power(p.speed, spared(i, p.gap))), F = [0, 1, 2].map((i) => 0.5 * 1.2 * 0.32 * (1 - spared(i, p.gap)) * v * v); best = P[0] - P[1];
      s.read('a', `${fmt(p.speed)} km/h`); s.read('b', `First ${fmt(F[0])} N, second ${fmt(F[1])} N, third ${fmt(F[2])} N`); s.read('c', `First ${fmt(P[0])} W, second ${fmt(P[1])} W, third ${fmt(P[2])} W`); s.read('d', `The second rider saves ${fmt((best / P[0]) * 100)} % of the power`);
    },
    chart(ctx, w, h, c) {
      const S = (less) => { const d = []; for (let k = 10; k <= 60; k++) d.push([k, power(k, less)]); return d; }, { mx, my } = plot(ctx, { x: 48, y: 20, w: w - 66, h: h - 46, xmin: 10, xmax: 60, ymax: 1000, c, series: [{ data: S(spared(2, p.gap)), color: c.warn, width: 2.5 }, { data: S(spared(1, p.gap)), color: c.good, width: 2.5 }, { data: S(spared(0, p.gap)), color: c.hot, width: 3 }] });
      head(ctx, w > 480 ? 'power the rider must deliver (watts) at each speed' : 'power (watts)', 52, c); ticksY(ctx, my, 43, [0, 250, 500, 750, 1000], '', c); ticksX(ctx, mx, h - 12, [10, 20, 30, 40, 50, 60], '', c); label(ctx, 'km/h', w - 18, my(0) - 5, { color: c.muted, size: 10.5, align: 'right' });
      label(ctx, 'first', mx(51), my(power(51, 0)) - 8, { color: c.hot, size: 11, weight: 600, align: 'right' }); label(ctx, 'behind', mx(54), my(power(54, 0.5)) + 16, { color: c.good, size: 11, weight: 600 }); [[0, c.hot], [1, c.good], [2, c.warn]].forEach(([i, col]) => dot(ctx, mx(p.speed), my(power(p.speed, spared(i, p.gap))), col));
    },
  };
}
