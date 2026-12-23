// Changing state takes energy. Five scenes: ice heated until it boils away (real heat bookkeeping),
// sweat evaporating from skin, a pot next to a pressure cooker, drops on a hot pan, a popcorn kernel.
import { fmt, clamp, plot, label } from '../kit.js';
import { flame, table, thermometer, vessel } from '../sim/props.js';

// Vapour pressure of water in kPa at T °C (Antoine equation) and its inverse, the boiling point.
const ANT = (T) => (T < 100 ? [8.07131, 1730.63, 233.426] : [8.14019, 1810.94, 244.485]);
const vapour = (T) => { const [A, B, C] = ANT(T); return 0.133322 * 10 ** (A - B / (C + T)); };
const boilAt = (P) => { const [A, B, C] = ANT(P < 101.4 ? 50 : 150); return B / (A - Math.log10(P / 0.133322)) - C; };

export default {
  id: 'phase-changes',
  label: 'A beaker of ice on a burner, with a magnifier that shows its molecules melting and boiling away',
  shadow: 7,
  views: {
    melt: { from: [3.4, 4.6, 12.6], at: [0.35, 2.5, 0] },
    home: { from: [3.4, 4.6, 12.6], at: [0.35, 2.5, 0] },
    lens: { from: [3.4, 3.6, 7.6], at: [2.4, 2.85, 0] },
    sweat: { from: [2.4, 5, 10.4], at: [0, 1.75, 0] },
    film: { from: [1.2, 3.6, 6.4], at: [0, 2.3, 0.3] },
    cooker: { from: [1.6, 5.2, 13], at: [0, 2, 0] },
    bubble: { from: [2.9, 2.4, 6.6], at: [2.4, 1.6, 0] },
    pan: { from: [2.6, 4.8, 9.6], at: [0, 0.9, 0] },
    cushion: { from: [1.2, 1.35, 4.2], at: [0, 0.95, 0] },
    corn: { from: [3.4, 4.2, 11.6], at: [0, 2.2, 0] },
    kernel: { from: [2, 3.1, 7.2], at: [0, 1.75, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'melt', options: [{ value: 'melt', label: 'Ice to steam' }, { value: 'sweat', label: 'Sweat' }, { value: 'cooker', label: 'Pressure cooker' }, { value: 'pan', label: 'Hot pan' }, { value: 'corn', label: 'Popcorn' }] },
    power: { label: 'Burner', min: 0, max: 1000, step: 50, value: 500, unit: 'W', when: (p) => p.mode === 'melt' },
    humid: { label: 'Humidity of the air', min: 0, max: 100, step: 1, value: 30, unit: '%', when: (p) => p.mode === 'sweat' },
    extra: { label: 'Extra pressure in the cooker', min: 0, max: 100, step: 1, value: 100, unit: 'kPa', when: (p) => p.mode === 'cooker' },
    height: { label: 'Height above the sea', min: 0, max: 8800, step: 100, value: 0, unit: 'm', when: (p) => p.mode === 'cooker' },
    pan: { label: 'Pan temperature', min: 60, max: 350, step: 1, value: 250, unit: '°C', when: (p) => p.mode === 'pan' },
    temp: { label: 'Temperature of the kernel', min: 20, max: 200, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'corn' },
    crack: { label: 'Crack in the hull', value: false, when: (p) => p.mode === 'corn' },
  },
  actions: { again: 'Start again', drip: 'Drip fresh drops', pop: 'Heat a kernel' },
  readouts: { a: 'Temperature', b: { melt: 'What happens', sweat: 'What happens', cooker: 'Cooking', pan: 'What happens', corn: 'What happens' }, c: { melt: 'Energy', sweat: 'Cooling', cooker: 'Pressure', pan: 'Under the drop', corn: 'Pressure' }, d: { melt: 'Time', sweat: 'Molecules', cooker: 'Time', pan: 'How long', corn: 'Good to know' } },
  notes: {
    beaker: { title: '200 grams of ice', text: 'It starts at −20 °C. While there is still ice in the water, the mix stays at 0 °C.' },
    lens: { title: 'Under the magnifier', text: 'Molecules in ice sit in rows, in water they slide past each other, in steam they fly free.' },
    film: { title: 'A film of sweat', text: 'Red molecules are fast, blue ones slow. Only the fastest can break away from the others.' },
    pot: { title: 'Open pot', text: 'Water cannot get hotter than its boiling point. More heat only makes more steam.' },
    lidded: { title: 'Pressure cooker', text: 'The steam cannot get out until it lifts the valve, so the pressure goes up.' },
    drop: { title: 'One drop on a wire', text: 'A thin wire keeps this drop in place so that you can look underneath it.' },
    hull: { title: 'The hull', text: 'Hard and almost airtight. It works like a tiny pressure cooker.' },
  },
  anchors: ['gland', 'heatUp', 'escape', 'vapour', 'bubble', 'valve', 'potato', 'rawPotato', 'gap', 'skater', 'starch', 'water', 'flake', 'crack'],
  chart: { height: 130, label: 'Chart for the scene: temperature, cooking, lifetime or pressure' },

  build(s) {
    const { p } = s;
    s.ground(-0.17);
    const scenes = { melt: melt(s), sweat: sweat(s), cooker: cooker(s), pan: hotPan(s), corn: corn(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); } },
      act: { again() { scenes[p.mode].start(); }, drip() { go('pan'); scenes.pan.start(); }, pop() { go('corn'); scenes.corn.start(); scenes.corn.auto(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart?.(ctx, w, h, c); },
    };
  },
};

/** Joins all parts of a group that never move against each other into one mesh per material. */
function weld({ THREE }, g) {
  const sets = new Map(), own = new THREE.Matrix4(); g.updateMatrixWorld(true); own.copy(g.matrixWorld).invert();
  g.traverse((m) => {
    if (!m.isMesh) return;
    const key = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(), at = own.clone().multiply(m.matrixWorld), q = m.geometry.clone().applyMatrix4(at); q.deleteAttribute('uv');
    if (!q.index) q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i));
    if (at.determinant() < 0) { const a = q.index.array; for (let k = 0; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]]; }
    if (!sets.has(key)) sets.set(key, [m, []]); sets.get(key)[1].push(q);
  });
  g.clear(); for (const [m, list] of sets.values()) { const one = new THREE.Mesh(list.length > 1 ? THREE.mergeGeometries(list) : list[0], m.material); one.castShadow = m.castShadow; one.receiveShadow = m.receiveShadow; one.renderOrder = m.renderOrder; g.add(one); }
  return g;
}

/** A smooth line through a few points [x, y]; closed: back to the first one. */
const smooth = ({ THREE }, pts, n = 6, closed = false) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, 'centripetal').getPoints((pts.length - (closed ? 0 : 1)) * n).slice(0, closed ? -1 : undefined).map((v) => [Math.max(0, v.x), v.y]);
/** Turned vessel with a slice cut out of its front; the two cut faces get a lighter tone. */
function sliced(s, profile, name, { from, arc, face = '#d5dadc', ...o }) {
  const { THREE } = s, g = s.group(s.lathe(profile, name, { from, arc, ...o })), flat = new THREE.ShapeGeometry(new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(x, y))));
  for (const a of [from, from + arc]) g.add(s.mesh(flat, face, { side: 'double', rough: 0.4, rot: [0, a - Math.PI / 2, 0], cast: false })); return g;
}
/** Turned wooden foot that carries a thermometer. */
const foot = (s, h, at) => s.lathe(smooth(s, [[0.36, 0], [0.37, 0.05], [0.3, 0.1], [0.12, 0.17], [0.085, 0.3], [0.09, h * 0.75], [0.15, h - 0.05], [0.19, h - 0.02], [0.18, h], [0, h]]), 'wood', { tex: 'wood', at, seg: 40 });
/** Gas ring of a cooker with its iron grate; .flicker(t, k) moves the small blue flames. r: radius of the flames, top: height of the grate. */
function hob(s, { r = 0.62, top = 0.68, reach = 1.42, n = 6, size = 0.42, y = 0, grate = true } = {}) {
  const g = s.group(), fix = s.group(s.lathe([[0, 0], [r * 0.95, 0], [r * 0.98, 0.05], [r * 0.9, 0.09], [r * 0.9, 0.15], [r * 0.7, 0.2], [0, 0.21]], 'iron', { rough: 0.55 }), s.lathe([[r * 1.5, 0], [r * 1.42, 0.035], [r * 1.05, 0.02]], 'steel', { rough: 0.3 }));
  if (grate) for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, c = Math.cos(a), q = Math.sin(a); fix.add(s.loft([{ at: [c * reach, 0.02, q * reach], r: 0.05 }, { at: [c * reach, top - 0.09, q * reach], r: 0.05 }, { at: [c * (reach - 0.06), top - 0.045, q * (reach - 0.06)], r: 0.05 }, { at: [c * reach * 0.3, top - 0.045, q * reach * 0.3], r: 0.045 }], 'black', { steps: 6, seg: 10, rough: 0.6 })); }
  if (grate) fix.add(s.ring(reach * 0.98, 0.035, 'black', { at: [0, 0.045, 0], rot: [Math.PI / 2, 0, 0], rough: 0.6 })); g.add(weld(s, fix));
  const jets = Array.from({ length: n }, (_, i) => { const f = flame(s, { size, inner: '#d6f0ff', outer: '#3f8fe0' }), a = (i / n) * Math.PI * 2 + 0.25; f.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r); g.add(f); return f; });
  g.position.y = y; g.flicker = (t, k) => jets.forEach((f, i) => f.flicker(t + i * 1.3, k)); return g;
}
/** Little clouds of steam that rise and fade. */
function puffs(s, root, n, r = 0.15) {
  const m = s.many('ball', n, 'foam', { r, opacity: 0.45, cast: false }); root.add(m.mesh);
  const list = Array.from({ length: n }, () => ({ t: 9, life: 1 })); let next = 0;
  return {
    emit(x, y, z, v = [0, 1, 0], life = 1.6, k = 1) { Object.assign(list[next], { x, y, z, v, life, k, t: 0 }); next = (next + 1) % n; },
    clear() { list.forEach((o) => { o.t = 9; }); },
    update(dt) { list.forEach((o, i) => { o.t += dt; if (o.t > o.life) return m.hide(i); o.x += o.v[0] * dt; o.y += o.v[1] * dt; o.z += o.v[2] * dt; return m.at(i, o.x, o.y, o.z, o.k * (0.5 + o.t / o.life) * Math.sin(Math.PI * Math.min(1, (o.t / o.life) * 0.9 + 0.1))); }); m.done(); },
  };
}

// ---------- 1. ice, water, steam ----------

function melt(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(3), M = 0.2;
  // Energy needed (kJ) up to: ice at 0 °C, all melted, water at 100 °C, all boiled away.
  const E = [M * 2.1 * 20]; E.push(E[0] + M * 334, 0, 0); E[2] = E[1] + M * 418; E[3] = E[2] + M * 2257;
  const glass = vessel(s, { kind: 'beaker', r: 1.35, h: 2.7, level: 0 }); glass.position.set(-1.5, 1.35, 0); root.add(glass);
  // Laboratory bench, tripod with a wire gauze, gas burner.
  const legs = s.group(s.ring(1.3, 0.055, 'iron', { at: [0, 1.26, 0], rot: [Math.PI / 2, 0, 0] }), s.cyl(1.34, 0.025, 'grey', { at: [0, 1.325, 0], rough: 0.8 }), s.cyl(0.85, 0.03, 'white', { at: [0, 1.328, 0], rough: 0.95 })); for (let i = 0; i < 3; i++) { const x = Math.sin(i * 2.094 + 1.42), z = Math.cos(i * 2.094 + 1.42); legs.add(s.tube([[x * 1.3, 1.26, z * 1.3], [x * 1.36, 0.8, z * 1.36], [x * 1.47, 0.03, z * 1.47]], 0.045, 'iron', { seg: 20 }), s.cyl(0.07, 0.05, 'black', { at: [x * 1.47, 0.025, z * 1.47], seg: 16 })); } weld(s, legs); legs.position.x = -1.5;
  const fire = hob(s, { r: 0.6, n: 7, size: 0.95, grate: false }); fire.position.x = -1.5; root.add(table(s, { w: 10.4, d: 4.6, h: 0.16 }), legs, fire);
  const cubes = Array.from({ length: 9 }, (_, i) => { const c = s.box(0.72, 0.72, 0.72, 'ice', { r: 0.1, opacity: 0.85 }); c.rotation.set(rand(), rand() * 3, rand()); c.userData = { x: Math.cos(i * 2.1) * 0.72 * (i % 3 ? 1 : 0.15), z: Math.sin(i * 2.1) * 0.72 * (i % 3 ? 1 : 0.15), y: 0.42 + Math.floor(i / 3) * 0.7 }; c.castShadow = true; glass.add(c); return c; });
  const th = thermometer(s, { h: 3.6 }); th.position.set(-3.75, 1.1, 0.2); root.add(th, foot(s, 1.1, [-3.75, 0, 0.2]));
  const tag = s.label('', () => root.visible && [-3.75, 4.85, 0.2], { side: 'top', tone: 'hot' });
  // Magnifier with 85 molecules: a lattice that loosens, then flies apart.
  const L = s.group(); L.position.set(2.55, 2.9, 0); root.add(L);
  L.add(s.disc(1.5, 'paper', { rot: [0, 0, 0], at: [0, 0, -0.25] }), weld(s, s.group(s.lathe([[1.47, -0.17], [1.62, -0.17], [1.66, -0.1], [1.66, 0.1], [1.62, 0.17], [1.47, 0.17], [1.47, -0.17]], 'gold', { rot: [Math.PI / 2, 0, 0], seg: 96, rough: 0.3 }), s.lathe(smooth(s, [[0, 0], [0.09, 0.01], [0.14, 0.1], [0.15, 0.3], [0.115, 0.75], [0.13, 1.1], [0.1, 1.22], [0, 1.22]]), 'darkwood', { tex: 'darkwood', at: [1.3, -2.72, 0], rot: [0, 0, 0.45], seg: 32 }), s.cyl(0.105, 0.24, 'gold', { at: [0.76, -1.58, 0], rot: [0, 0, 0.45], rough: 0.3 }))));
  const mol = s.many('ball', 85, 'water', { r: 0.115 }); L.add(mol.mesh);
  const Q = []; for (let r = -5; r <= 5; r++) for (let c = -5; c <= 5; c++) { const x = (c + (r % 2 ? 0.5 : 0)) * 0.27, y = r * 0.235; if (Math.hypot(x, y) < 1.33 && Q.length < 85) Q.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, d: Math.hypot(x, y) }); }
  const order = Q.map((_, i) => i).sort((a, b) => Q[b].d - Q[a].d), rank = []; order.forEach((q, i) => { rank[q] = i / Q.length; });
  s.label('molecules', () => root.visible && [2.55, 4.55, 0], { side: 'top', plain: true });
  const steam = puffs(s, root, 60, 0.2), bub = s.many('ball', 40, 'foam', { r: 0.08, opacity: 0.8, cast: false }); glass.add(bub.mesh);
  const B = Array.from({ length: 40 }, () => ({ x: rand.gauss() * 0.45, z: rand.gauss() * 0.45, y: rand() * 2 }));
  s.anchor('beaker', () => root.visible && [-0.6, 2, 1]); s.anchor('lens', () => root.visible && [3.2, 3.5, 0.1]);
  let e = 0, clock = 0, hist = [], time = 0, lvl = -1;
  const state = () => { if (e < E[0]) return { T: -20 + (e / E[0]) * 20, f: 0, g: 0, n: 'Ice warms up' }; if (e < E[1]) return { T: 0, f: (e - E[0]) / (E[1] - E[0]), g: 0, n: 'Ice melts, temperature stands still' }; if (e < E[2]) return { T: ((e - E[1]) / (E[2] - E[1])) * 100, f: 1, g: 0, n: 'Water warms up' }; return { T: 100, f: 1, g: Math.min(1, (e - E[2]) / (E[3] - E[2])), n: e < E[3] ? 'Water boils, temperature stands still' : 'All of it is steam' }; };
  const draw = (ctx, w, h, c) => {
    const top = E[3] * 1.02, { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmax: top, ymin: -30, ymax: 115, c, xlabel: 'energy added (kJ)', series: [{ data: [[0, -20], [E[0], 0], [E[1], 0], [E[2], 100], [E[3], 100]], color: c.rule, width: 5 }, { data: hist, color: c.hot, width: 3 }] });
    for (const v of [0, 100]) label(ctx, `${v} °C`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' });
    label(ctx, 'melting', mx((E[0] + E[1]) / 2), my(0) + 16, { color: c.cold, size: 12, align: 'center' }); label(ctx, 'boiling away: five times as much energy as heating the water', mx((E[2] + E[3]) / 2), my(100) + 18, { color: c.hot, size: 12, align: 'center' });
  };
  return {
    root, chart: draw,
    start() { e = 0; time = 0; hist = []; Q.forEach((q) => { q.x = q.hx; q.y = q.hy; q.vx = q.vy = 0; }); steam.clear(); clock = 1; },
    update(dt, t) {
      if (e < E[3]) { const add = (p.power * dt * 20) / 1000; e = Math.min(E[3], e + add); if (add) time += dt * 20; } // 20 times faster than real
      const { T, f, g, n } = state(), level = 0.62 * f * (1 - g) + 0.0001;
      if (Math.abs(level - lvl) > 0.004) { glass.level(level); lvl = level; }
      fire.flicker(t, p.power ? 0.35 + p.power / 1500 : 0);
      cubes.forEach((c, i) => { const k = clamp(1 - f, 0, 1) ** 0.36; c.visible = f < 0.995; c.scale.setScalar(Math.max(0.01, k)); const u = c.userData, afloat = Math.max(0.36 * k, level * 2.7 - 0.2 * k + (i > 5 ? 0.25 : i > 2 ? 0.05 : -0.2) * k); c.position.set(u.x, u.y * (1 - f) + afloat * f, u.z); });
      const boil = f === 1 && T >= 100 && g < 1 && p.power > 0, small = f === 1 && T > 70 && g < 1;
      B.forEach((b, i) => { if (!small || i > (boil ? 40 : 14)) return bub.hide(i); b.y += dt * 1.6; if (b.y > level * 2.7 - 0.06) { b.y = 0.05; b.x = rand.gauss() * 0.45; b.z = rand.gauss() * 0.45; } return bub.at(i, clamp(b.x, -1.1, 1.1), b.y, clamp(b.z, -0.9, 0.9), 0.7 + b.y); }); bub.done();
      if (boil && rand() < dt * (8 + p.power / 40)) steam.emit(-1.5 + rand.gauss() * 0.5, 1.5 + level * 2.7, rand.gauss() * 0.4, [rand.gauss() * 0.15, 1.5, 0], 2);
      steam.update(dt);
      const hotness = clamp((T + 60) / 160, 0.3, 1);
      Q.forEach((q, i) => {
        const free = rank[i] < f, away = rank[i] < g * 1.02;
        q.vx += rand.gauss() * 14 * hotness * dt ** 0.5 * 0.35; q.vy += rand.gauss() * 14 * hotness * dt ** 0.5 * 0.35;
        if (!free) { q.vx += (q.hx - q.x) * 160 * dt; q.vy += (q.hy - q.y) * 160 * dt; q.vx *= 1 - 5 * dt; q.vy *= 1 - 5 * dt; } else if (!away) { q.vy -= 1.6 * dt; q.vx *= 1 - 3 * dt; q.vy *= 1 - 3 * dt; }
        const vmax = away ? 3.2 : 1.6, v = Math.hypot(q.vx, q.vy); if (v > vmax) { q.vx *= vmax / v; q.vy *= vmax / v; } if (away && v < 2) { q.vx *= 1.1; q.vy *= 1.1; }
        q.x += q.vx * dt; q.y += q.vy * dt;
        const r = Math.hypot(q.x, q.y); if (r > 1.34) { const nx = q.x / r, ny = q.y / r, d = q.vx * nx + q.vy * ny; if (d > 0) { q.vx -= 2 * d * nx; q.vy -= 2 * d * ny; } q.x = nx * 1.34; q.y = ny * 1.34; }
      });
      for (let i = 0; i < Q.length; i++) { const a = Q[i]; if (rank[i] >= f) continue; for (let j = 0; j < Q.length; j++) { if (i === j) continue; const b = Q[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy; if (d2 < 0.054 && d2 > 1e-6) { const d = Math.sqrt(d2), k = ((0.232 - d) / d) * 0.5; a.x += dx * k; a.y += dy * k; } } }
      Q.forEach((q, i) => { const gone = rank[i] < g * 1.02 && i % 3 > 0; if (gone) mol.hide(i); else mol.at(i, q.x, q.y, 0); }); mol.done();
      th.set((T + 25) / 135);
      if ((clock += dt) < 0.1) return; clock = 0;
      const last = hist[hist.length - 1]; if (!last || e - last[0] > 1) hist.push([e, T]);
      tag.set(`${fmt(T)} °C`); s.read('a', `${fmt(T)} °C`); s.read('b', p.power || e >= E[3] ? n : 'Burner is off'); s.read('c', `${fmt(e)} kJ added so far`); s.read('d', `${fmt(time / 60, 1)} minutes (20 × faster than real)`);
    },
  };
}

// ---------- 2. sweat ----------

// The film is a crowd of molecules that share energy in random collisions. A fast one near the
// surface escapes and takes more than its fair share along, so the average of the rest drops.
function sweat(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(9), N = 190, V = 70, A = 2.5, H = 0.95, C = 1.35, Y = 1.62;
  // A block of skin, much enlarged: horny layer, living layer with its wavy lower edge, tissue full of fibres, fat.
  const F = 1.53, fix = s.group(), xs = Array.from({ length: 141 }, (_, i) => -3.5 + i * 0.05), low = xs.map((x) => [x, Y - 0.36 + 0.07 * Math.sin(x * 5.2) + 0.03 * Math.sin(x * 11 + 1)]), deep = xs.map((x) => [x, 0.4 + 0.045 * Math.sin(x * 6.5) + 0.03 * Math.sin(x * 3.1)]);
  const layer = (pts, name, o) => { const { THREE } = s, q = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 3, bevelEnabled: false }); q.translate(0, 0, -1.5); fix.add(s.mesh(q, name, o)); }, line = (y) => [[3.5, y], [-3.5, y]];
  layer([[-3.5, Y - 0.07], [3.5, Y - 0.07], ...line(Y)], 'skin', { texSize: 1.6, rough: 0.6 }); layer([...low, ...line(Y - 0.065)], '#d68e6c', { tex: 'skin', texSize: 0.9 }); layer([...deep, ...[...low].reverse()], '#e3a19b', { tex: 'skin', texSize: 1.4, rough: 0.6 }); layer([[-3.5, 0], [3.5, 0], ...[...deep].reverse()], '#ecc774', { tex: 'skin', texSize: 0.8 });
  for (let i = 0; i < 15; i++) { const y = 0.52 + rand() * 0.55, x = rand.range(-3.4, 2.2), l = rand.range(0.7, 1.4), a = rand.range(-0.12, 0.12); fix.add(s.tube([0, 0.25, 0.5, 0.75, 1].map((u) => [Math.min(3.45, x + l * u), y + a * u + 0.03 * Math.sin(u * 9 + i), 1.5]), 0.012, '#f3c9bf', { cast: false })); }
  const lobes = s.many('ball', 74, 'fat', { r: 0.16, cast: false, rough: 0.45 }), still = new s.THREE.Quaternion(); root.add(lobes.mesh); for (let i = 0; i < 74; i++) { const k = rand.range(0.7, 1.15); lobes.turn(i, -3.36 + (i % 37) * 0.187, (i < 37 ? 0.1 : 0.27) + rand() * 0.04, 1.46, [k, k * 0.85, 0.5], still); } lobes.done();
  root.add(s.tube([[-3.4, 0.45, F], [-2.2, 0.85, F], [-1.2, 0.5, F], [0, 0.9, F], [1.2, 0.5, F], [2.3, 0.85, F], [3.4, 0.45, F]], 0.1, 'blood', { seg: 90 }));
  for (const [x, y] of [[-2.55, 0.74], [-0.72, 0.62], [0.42, 0.8], [1.95, 0.76]]) fix.add(s.tube([[x, y, F], [x - 0.04, y + 0.25, F], [x - 0.02, 1.2, F], [x + 0.08, 1.27, F], [x + 0.17, 1.18, F], [x + 0.16, y + 0.28, F], [x + 0.26, y - 0.02, F]], 0.026, 'blood', { seg: 50, cast: false }));
  // Hairs: one is cut through down to its root.
  const sheath = [[2.78, 0.62, 1.5], [2.82, 0.8, 1.5], [2.95, 1.2, 1.5], [3.08, Y, 1.5]]; fix.add(s.loft(sheath.map((at, i) => ({ at, r: [0.17, 0.13, 0.09, 0.075][i] })), '#c4776a', { steps: 8, rough: 0.5 })); for (const [x, z] of [[3.08, 1.55], [-3.1, -0.9], [-2.9, 0.6], [3.15, -0.5]]) fix.add(s.loft([...(z > 1.5 ? [{ at: [2.79, 0.66, 1.62], r: 0.075 }, { at: [2.95, 1.2, 1.6], r: 0.045 }] : []), { at: [x, Y - 0.02, z], r: 0.042 }, { at: [x + 0.2, Y + 0.55, z + 0.05], r: 0.034 }, { at: [x + 0.55, Y + 1.0, z + 0.1], r: 0.02 }, { at: [x + 0.95, Y + 1.25, z + 0.12], r: 0.003 }], '#5a3c26', { seg: 10, steps: 6, rough: 0.4 }));
  root.add(weld(s, fix));
  const coil = []; for (let i = 0; i <= 26; i++) coil.push([Math.sin(i * 0.9) * 0.2, 0.42 + i * 0.012 + Math.cos(i * 1.7) * 0.09, F + 0.03]); coil.push([0.05, 0.95, F], [-0.05, 1.25, F], [0.02, Y, F]);
  const gland = s.tube(coil, 0.05, 'sky', { seg: 200 }); gland.position.x = -1.75; root.add(gland);
  const film = s.mesh(new s.THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), 'water', { opacity: 0.3, rough: 0.15, cast: false }); film.scale.set(A + 0.08, H + 0.08, C + 0.08); film.position.y = Y; film.renderOrder = 4; root.add(film);
  const balls = s.many('ball', N, 'water', { r: 0.095 }), wet = s.many('ball', V, 'sky', { r: 0.075, cast: false }); root.add(balls.mesh, wet.mesh);
  const place = (o) => { do { o.x = rand.range(-1, 1); o.y = rand(); o.z = rand.range(-1, 1); } while (o.x * o.x + o.y * o.y + o.z * o.z > 0.9); };
  const P = Array.from({ length: N }, () => { const o = { e: -Math.log(1 - rand()), a: rand() * 6.3, b: rand() * 6.3 }; place(o); return o; }), fly = Array.from({ length: V }, () => ({ on: false }));
  const heat = [-1.1, 0, 1.1].map((x) => { const a = s.arrow('hot', { r: 0.06 }); root.add(a); return [a, x]; });
  s.label('blood vessel', () => root.visible && [2.3, 0.85, F + 0.1], { side: 'bottom', plain: true }); s.label('sweat gland', () => root.visible && [-1.75, 0.5, F + 0.1], { side: 'left', plain: true });
  s.anchor('film', () => root.visible && [1.5, Y + 0.45, 0.8]); s.anchor('gland', () => root.visible && [-1.75, 1.1, F]); s.anchor('heatUp', () => root.visible && [1.1, 1.3, F + 0.08]);
  let last = [0, 3, 0], lastV = [2, 3.4, 0];
  s.anchor('escape', () => root.visible && last); s.anchor('vapour', () => root.visible && lastV);
  const hot = s.tone('hot'), cold = s.tone('cold'), mid = s.tone('sky'), mix = new s.THREE.Color();
  let mean = 1, clock = 0, out = 0, back = 0, rate = 2.5, hist = [], time = 0, damp = p.humid;
  const flux = () => 464 * (1 - p.humid / 100); // W per m² of wet skin at 35 °C in air of 35 °C that drifts past at about 0.3 m/s (heat transfer 5 W/m²K; still air: 3.4)
  return {
    root,
    start() { P.forEach((o) => { o.e = -Math.log(1 - rand()); }); fly.forEach((f) => { f.on = false; }); hist = []; out = back = time = 0; clock = 1; },
    update(dt, t) {
      time += dt;
      for (let k = 0; k < 6; k++) { const a = P[rand.int(0, N - 1)], b = P[rand.int(0, N - 1)], sum = a.e + b.e, q = rand(); a.e = sum * q; b.e = sum * (1 - q); }
      const near = (Math.max(0, 1 - mean) * 0.9 + 0.02) * dt; for (const o of P) o.e += near; // the warm skin tops it up
      let sum = 0, gone = 0;
      P.forEach((o, i) => {
        const v = 0.5 * Math.sqrt(o.e); o.a += rand.gauss() * dt * 5; o.b += rand.gauss() * dt * 5;
        o.x += (Math.cos(o.a) * v * dt) / A; o.z += (Math.sin(o.a) * v * dt) / C; o.y += (Math.sin(o.b) * v * dt) / H;
        const r = Math.hypot(o.x, o.y, o.z); if (o.y < 0.05) { o.y = 0.05; o.b = Math.abs(o.b % 3.1); }
        if (r > 0.95) {
          if (o.e > 3 && rand() < dt * 9) { // out it goes
            const f = fly.find((q) => !q.on); if (f) { Object.assign(f, { on: true, t: 0, back: false, x: o.x * A, y: Y + o.y * H, z: o.z * C, v: [o.x * 0.5 + rand.gauss() * 0.3, 1.5 + rand() * 0.8, o.z * 0.4], e: o.e }); }
            out += 1; gone += 1; o.e = 1; place(o); o.y *= 0.2; } else { o.x *= 0.95 / r; o.y *= 0.95 / r; o.z *= 0.95 / r; o.a += 2; o.b += 2; }
        }
        sum += o.e; balls.at(i, o.x * A, Y + o.y * H, o.z * C, 0.85 + Math.min(0.5, o.e * 0.12)); balls.tint(i, o.e > 1.9 ? mix.lerpColors(mid, hot, clamp((o.e - 1.9) / 1.3, 0, 1)) : mix.lerpColors(cold, mid, o.e / 1.9));
      });
      mean = sum / N; balls.done();
      // In damp air molecules come back almost as often as they leave, and hand their energy back.
      if (p.humid !== damp) { damp = p.humid; out = back = 0; }
      rate += (gone - rate * dt) * 0.25;
      if (rand() < rate * (p.humid / 100) * dt) { const f = fly.find((q) => !q.on); if (f) { const x = rand.range(-1.8, 1.8); Object.assign(f, { on: true, t: 0, back: true, x, y: 4.6, z: rand.gauss() * 0.4, v: [rand.gauss() * 0.15, -1.3, 0], e: 3.4, damp }); } }
      fly.forEach((f, i) => {
        if (!f.on) return wet.hide(i); f.t += dt; f.x += f.v[0] * dt; f.y += f.v[1] * dt; f.z += f.v[2] * dt;
        if (f.back) { lastV = [f.x, f.y, f.z]; const top = Y + H * Math.sqrt(Math.max(0, 1 - (f.x / A) ** 2 - (f.z / C) ** 2)); if (f.y < top) { f.on = false; if (f.damp === damp) back += 1; const o = P[rand.int(0, N - 1)]; o.e += f.e - 1; } } else { if (f.t > 0.3 && f.t < 1.6) last = [f.x, f.y, f.z]; if (f.y > 4.7) f.on = false; }
        wet.at(i, f.x, f.y, f.z, clamp((4.75 - f.y) * 3, 0, 1) * 1.25); wet.tint(i, f.back ? cold : hot); return null;
      }); wet.done();
      const q = flux() / 464; heat.forEach(([a, x], i) => { const y = 0.95 + 0.05 * Math.sin(t * 4 + i); a.set([x, y, F], [x, y + 0.62 * q, F]); });
      if ((clock += dt) < 0.1) return; clock = 0;
      hist.push([time, 35 - 12 * (1 - mean)]); if (hist.length > 600) hist.shift();
      s.read('a', 'Skin 35 °C, air 35 °C'); s.read('b', p.humid > 92 ? 'As many molecules return as leave' : p.humid > 60 ? 'Slow drying: sweat drips instead' : 'The fastest molecules fly off'); s.read('c', `Takes ${fmt(flux())} W from each m² of wet skin`); s.read('d', `${out} left, ${back} came back`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmax: 100, ymax: 500, c, xlabel: 'humidity of the air (%)', series: [{ data: [[0, 464], [100, 0]], color: c.hot, width: 3 }] });
      label(ctx, 'cooling by sweat (W per m²)', mx(100), my(500) + 12, { color: c.muted, size: 11, align: 'right' }); for (const v of [250, 500]) label(ctx, String(v), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); const x = mx(p.humid), y = my(flux()); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); label(ctx, `${fmt(flux())} W`, x + (p.humid > 80 ? -10 : 10), y - 8, { color: c.hot, align: p.humid > 80 ? 'right' : 'left' });
    },
  };
}

// ---------- 3. an open pot and a pressure cooker ----------

// Water boils when its vapour can push as hard as the pressure above it. Softening of the potatoes
// speeds up with temperature (Arrhenius law, 85 kJ/mol: about four times as fast at 120 °C as at 100 °C).
function cooker(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(12), arc = Math.PI * 1.42, from = Math.PI * 0.35, R = 1.45, H = 2.2;
  const air = () => 101.3 * (1 - 2.25577e-5 * p.height) ** 5.2559, speed = (T) => Math.exp((85000 / 8.314) * (1 / 373.15 - 1 / (T + 273.15)));
  const make = (x, lid) => {
    const g = s.group(); g.position.set(x, 0.75, 0); root.add(g); const name = lid ? 'iron' : 'steel', side = lid ? 1 : -1, cut = { from, arc, rough: lid ? 0.36 : 0.24, seg: 80 }, fix = s.group();
    fix.add(sliced(s, [[0, 0], [R - 0.1, 0], [R - 0.02, 0.04], [R, 0.12], [R, H - 0.05], [R + 0.05, H - 0.01], [R + 0.05, H + 0.02], [R - 0.05, H + 0.02], [R - 0.09, H - 0.04], [R - 0.09, 0.17], [R - 0.16, 0.09], [0, 0.09]], name, cut), sliced(s, [[0, -0.07], [R - 0.14, -0.07], [R - 0.1, -0.05], [R - 0.1, 0], [0, 0]], 'copper', { ...cut, face: 'copper' }));
    // Handles of black plastic, riveted to the wall.
    fix.add(s.loft([{ at: [side * (R - 0.02), 1.72, -0.42], r: [0.09, 0.15] }, { at: [side * (R + 0.2), 1.8, -0.45], r: [0.075, 0.1] }, { at: [side * (R + 0.75), 1.86, -0.52], r: [0.09, 0.13] }, { at: [side * (R + 1.25), 1.82, -0.58], r: [0.07, 0.11] }], 'black', { steps: 8, rough: 0.35 }), ...[1.66, 1.78].map((y) => s.ball(0.035, 'steel', { at: [side * (R + 0.01), y, -0.26], seg: 12 })), s.loft([{ at: [-side * (R - 0.02), 1.72, -0.5], r: [0.06, 0.09] }, { at: [-side * (R + 0.2), 1.78, -0.5], r: [0.055, 0.08] }, { at: [-side * (R + 0.26), 1.78, -0.25], r: [0.055, 0.07] }, { at: [-side * (R + 0.18), 1.78, 0], r: [0.055, 0.08] }, { at: [-side * (R - 0.02), 1.72, 0], r: [0.06, 0.09] }], 'black', { steps: 8, rough: 0.35 }));
    const wet = s.cyl(R - 0.1, 1.35, 'water', { at: [0, 0.77, 0], opacity: 0.42, rough: 0.15, cast: false }); wet.renderOrder = 4; g.add(wet);
    let weight = null;
    if (lid) {
      // The lid with its red rubber seal, the locking handle and the valve: a weight that the steam has to lift.
      fix.add(sliced(s, [[R + 0.07, H - 0.12], [R + 0.11, H - 0.1], [R + 0.11, H + 0.08], [R + 0.02, H + 0.16], [1.1, H + 0.29], [0.5, H + 0.39], [0.13, H + 0.42], [0.13, H + 0.34], [0.5, H + 0.31], [1.08, H + 0.21], [R - 0.02, H + 0.09], [R + 0.07, H + 0.05]], name, cut), s.lathe([[R - 0.08, H + 0.02], [R + 0.05, H + 0.02], [R + 0.05, H + 0.07], [R - 0.08, H + 0.09], [R - 0.08, H + 0.02]], 'red', { from, arc, rough: 0.8, seg: 80 }));
      fix.add(s.loft([{ at: [1.0, H + 0.33, -0.36], r: [0.08, 0.14] }, { at: [1.5, H + 0.22, -0.42], r: [0.08, 0.13] }, { at: [2.05, H + 0.02, -0.5], r: [0.085, 0.14] }, { at: [2.68, H - 0.12, -0.58], r: [0.065, 0.11] }], 'black', { steps: 8, rough: 0.35 }), s.box(0.2, 0.05, 0.1, 'red', { r: 0.02, at: [1.75, H + 0.22, -0.46], rot: [0, 0, -0.35] }), s.lathe([[0.12, 0.36], [0.17, 0.36], [0.17, 0.44], [0.1, 0.47], [0.1, 0.62], [0.045, 0.63], [0.045, 0.36]], 'steel', { at: [0, H, 0], rough: 0.25 }), s.lathe([[0.1, 0], [0.1, 0.07], [0.06, 0.1], [0, 0.1]], 'steel', { at: [0.55, H + 0.38, -0.45], rough: 0.25 }));
      weight = s.lathe(smooth(s, [[0.06, -0.1], [0.2, -0.1], [0.215, -0.05], [0.2, 0], [0.215, 0.05], [0.2, 0.1], [0.17, 0.15], [0.08, 0.18], [0, 0.18]], 5), 'red', { at: [0, H + 0.72, 0], rough: 0.35 }); g.add(weight);
    }
    g.add(weld(s, fix));
    const spuds = [[-0.55, 0.42, 0.3], [0.45, 0.4, 0.5], [0.05, 0.4, -0.5], [0.72, 0.42, -0.3], [-0.75, 0.42, -0.35], [0, 0.95, 0.15]].map(([a, b, c], i) => { const m = s.blob(0.34, 'fat', { bump: 0.13, seed: i * 3 + 1, seg: s.low ? 4 : 6, squash: [1.2, 0.85, 0.98], tex: 'skin', texSize: 0.9, rough: 0.6, at: [a, b, c], rot: [0, i * 1.3, 0] }); m.material = spuds0(m, i ? null : 1); g.add(m); return m; });
    const f = hob(s); f.position.x = x; root.add(f);
    const bubbles = s.many('ball', 46, 'foam', { r: 0.075, opacity: 0.85, cast: false }); g.add(bubbles.mesh); const B = Array.from({ length: 46 }, () => ({ x: rand.range(-1, 1), z: rand.range(-0.8, 0.9), y: rand() * 1.3 }));
    const th = thermometer(s, { h: 2.7 }); th.position.set(x + (lid ? 2.35 : -2.35), 0.4, 0.3); root.add(th, foot(s, 0.4, [x + (lid ? 2.35 : -2.35), 0, 0.3]));
    const tag = s.label('', () => root.visible && [x + (lid ? 2.35 : -2.35), 3.2, 0.3], { side: 'top', tone: 'hot' }), state = s.label('', () => root.visible && [x, 0.5, 1.6], { side: 'bottom' });
    return { g, x, spuds, f, bubbles, B, th, tag, state, weight, T: 90, cooked: 0, hist: [] };
  };
  const mats = []; const spuds0 = (m, fresh) => { if (fresh) mats.push(m.material.clone()); return mats[mats.length - 1]; };
  root.add(s.box(10.6, 0.16, 4.4, '#e6e2d9', { r: 0.05, rough: 0.2, at: [0, -0.08, 0] }), ...[-2.35, 2.35].map((x) => s.box(3.7, 0.02, 3.6, '#34363a', { r: 0.01, rough: 0.2, at: [x, 0.004, 0] })));
  const open = make(-2.35, false), shut = make(2.35, true), both = [open, shut], steam = puffs(s, root, 70, 0.17);
  // One enlarged bubble at the bottom of the cooker: vapour pushes out, the pressure of water and gas pushes in.
  const big = s.ball(1, 'foam', { opacity: 0.75, cast: false, rough: 0.2 }); big.renderOrder = 5; root.add(big);
  const arrows = Array.from({ length: 6 }, (_, i) => { const a = s.arrow('physics', { r: 0.035 }), b = s.arrow('hot', { r: 0.035 }); root.add(a, b); return [a, b, (i / 6) * Math.PI * 2 + 0.5]; });
  const raw = s.tone('fat'), done = s.tone('#dfb04a'), BX = 2.35, BY = 1.75, BZ = 1.02;
  s.anchor('pot', () => root.visible && [-2.35, 2.2, 1.1]); s.anchor('lidded', () => root.visible && [2.6, 3.05, 0.6]); s.anchor('valve', () => root.visible && [2.35, 3.55, 0.1]); s.anchor('potato', () => root.visible && [2.8, 1.2, 0.75]); s.anchor('rawPotato', () => root.visible && [-1.9, 1.2, 0.75]); s.anchor('bubble', () => root.visible && [BX + 0.2, BY + 0.15, BZ + 0.3]);
  let time = 0, clock = 0, near = 0;
  return {
    root,
    start() { time = 0; clock = 1; steam.clear(); for (const o of both) { o.T = Math.min(90, boilAt(air()) - 3); o.cooked = 0; o.hist = []; } },
    update(dt, t) {
      time += dt; // one second here is one minute
      s.camera.getWorldPosition(tmp3(s)); near += ((tmp3(s).distanceTo(big.position) < 7.5 ? 1 : 0) - near) * Math.min(1, dt * 4);
      both.forEach((o) => {
        const P = air() + (o === shut ? p.extra : 0), Tb = boilAt(P);
        o.P = P; o.Tb = Tb; o.T += clamp(Tb - o.T, -25 * dt, 11 * dt); const boil = o.T > Tb - 0.4;
        o.cooked = Math.min(1.6, o.cooked + (speed(o.T) * dt) / 20); // done after 20 minutes at 100 °C
        const k = clamp(o.cooked, 0, 1); o.spuds[0].material.color.lerpColors(raw, done, k); o.spuds.forEach((m) => { m.scale.set(1 + 0.12 * k, 1 - 0.2 * k, 1 + 0.12 * k); });
        o.f.flicker(t + o.x, 1);
        o.B.forEach((b, i) => { if (!boil) { if (i > 8 || o.T < 60) return o.bubbles.hide(i); } b.y += dt * (boil ? 1.5 : 0.3); if (b.y > (boil ? 1.42 : 0.35)) { b.y = 0.12; b.x = rand.range(-1.1, 1.1); b.z = rand.range(-0.8, 0.95); } return o.bubbles.at(i, b.x, b.y, b.z, (boil ? 0.6 + b.y * 0.7 : 0.5)); }); o.bubbles.done();
        o.th.set((o.T - 40) / 100);
        if (boil) { if (o === open && rand() < dt * 16) steam.emit(o.x + rand.gauss() * 0.6, 2.4, rand.gauss() * 0.4, [rand.gauss() * 0.15, 1.4, 0], 1.8); if (o === shut && rand() < dt * 12) steam.emit(o.x, 3.65, 0, [(rand() < 0.5 ? -1 : 1) * rand.range(0.8, 1.6), 0.8, rand.gauss() * 0.3], 0.9, 0.7); }
        if (o.weight) { o.weight.position.y = H + 0.72 + (boil && p.extra > 3 ? 0.05 + 0.03 * Math.sin(t * 23) : 0); o.weight.visible = p.extra > 3; }
      });
      steam.update(dt);
      const push = vapour(shut.T) / shut.P, r = 0.17 + 0.16 * clamp((push - 0.75) * 4, 0, 1) + 0.015 * Math.sin(t * 6); big.position.set(BX, BY, BZ); big.scale.setScalar(r); big.visible = near > 0.3;
      arrows.forEach(([a, b, q]) => { const c = Math.cos(q), n = Math.sin(q), L = 0.34, O = r + 0.03; a.set([BX + c * (O + L), BY + n * (O + L), BZ + 0.2], [BX + c * O, BY + n * O, BZ + 0.2]); const l = L * Math.min(1.1, push) * 0.62; b.set([BX + c * (r - l), BY + n * (r - l), BZ + 0.36], [BX + c * r, BY + n * r, BZ + 0.36]); a.visible = b.visible = near > 0.3; });
      if ((clock += dt) < 0.1) return; clock = 0;
      const word = (k) => (k < 0.35 ? 'raw' : k < 0.8 ? 'half done' : k < 1 ? 'nearly done' : 'done');
      both.forEach((o) => { if (time < 30) o.hist.push([time, Math.min(1, o.cooked) * 100]); o.tag.set(`${fmt(o.T)} °C`); o.state.set(`potatoes: ${word(o.cooked)}`); });
      s.read('a', `Open pot ${fmt(open.T)} °C, cooker ${fmt(shut.T)} °C`); s.read('b', `At ${fmt(shut.T)} °C potatoes cook ${fmt(speed(shut.T) / speed(open.T), 1)} × as fast as in the open pot`); s.read('c', `${fmt(open.P)} kPa above the pot, ${fmt(shut.P)} kPa in the cooker`); s.read('d', `${fmt(time)} minutes`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 150, h: h - 36, xmax: 30, ymax: 110, c, xlabel: 'minutes', series: [{ data: [[0, 100], [30, 100]], color: c.muted, dash: [4, 5], width: 1 }, { data: open.hist, color: c.accent }, { data: shut.hist, color: c.hot }] });
      label(ctx, 'done', 42, my(100) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'raw', 42, my(0) + 4, { color: c.muted, size: 11, align: 'right' });
      const a = my(Math.min(1, open.cooked) * 100), b = my(Math.min(1, shut.cooked) * 100); label(ctx, 'pressure cooker', mx(30) + 6, b + 4, { color: c.hot }); label(ctx, 'open pot', mx(30) + 6, a - b < 13 ? b + 19 : a + 4, { color: c.accent });
    },
  };
}
let camAt = null; const tmp3 = (s) => (camAt ??= new s.THREE.Vector3());

// ---------- 4. drops on a hot pan ----------

// Lifetime of a drop about 2 mm in radius. Touching the metal it boils away in seconds; on a cushion of
// its own steam it lasts about a minute. The switch-over near 180 °C differs from pan to pan.
const wetting = (T) => 1 / (1 + Math.exp((T - 180) / 6));
const lifetime = (T) => { const touch = T < 100 ? 25 + 260 * ((100 - T) / 40) ** 1.2 : Math.max(0.8, 25 * Math.exp(-(T - 100) / 14)), float = 95 * (100 / Math.max(20, T - 100)) ** 0.75, w = wetting(T); return 1 / (w / touch + (1 - w) / float); };

function hotPan(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(15), RP = 3.6, Y = 0.5;
  const metal = s.lathe([...smooth(s, [[0, Y - 0.13], [RP - 0.3, Y - 0.13], [RP - 0.05, Y - 0.08], [RP + 0.12, Y + 0.16], [RP + 0.27, Y + 0.52], [RP + 0.33, Y + 0.57], [RP + 0.31, Y + 0.61], [RP + 0.22, Y + 0.56], [RP + 0.06, Y + 0.2], [RP - 0.12, Y + 0.03], [RP - 0.4, Y]]), [0, Y]], 'steel', { rough: 0.32, seg: 110 }); metal.material = metal.material.clone(); root.add(metal);
  // Handle with its rivets, held by a steel bracket; the hob underneath.
  root.add(weld(s, s.group(s.loft([{ at: [-RP - 0.15, Y + 0.36, 0], r: [0.05, 0.3] }, { at: [-RP - 0.5, Y + 0.55, 0], r: [0.05, 0.17] }, { at: [-RP - 0.85, Y + 0.66, 0], r: [0.06, 0.13] }], 'steel', { steps: 8, rough: 0.3 }), s.loft([{ at: [-RP - 0.72, Y + 0.62, 0], r: [0.1, 0.17] }, { at: [-RP - 1.2, Y + 0.75, 0], r: [0.12, 0.2] }, { at: [-RP - 2.2, Y + 0.95, 0], r: [0.13, 0.24] }, { at: [-RP - 3.0, Y + 1.02, 0], r: [0.09, 0.19] }], 'black', { steps: 10, rough: 0.45 }), ...[-0.17, 0.17].map((z) => s.ball(0.05, 'steel', { at: [-RP - 0.06, Y + 0.4, z], seg: 12 })), s.box(9.6, 0.1, 8.4, '#34363a', { r: 0.05, rough: 0.22, at: [0, -0.12, 0] }))));
  const fire = hob(s, { r: 2.1, top: Y - 0.11, reach: 3.5, n: 10, size: 0.42, y: -0.07 }); root.add(fire);
  const mat = s.mat('water', { opacity: 0.62, rough: 0.1 }), skin = () => { const m = new s.THREE.Mesh(new s.THREE.SphereGeometry(1, 36, 24), mat); m.castShadow = true; m.renderOrder = 4; root.add(m); return m; };
  const hero = { m: skin(), r0: 0.72, x: 0, z: 0 }, shine = s.ball(0.07, 'white', { cast: false }); root.add(shine, s.cyl(0.022, 3, 'steel', { at: [0, Y + 2.1, 0], cast: false }), s.lathe([[0.03, 0], [0.1, 0.05], [0.16, 0.3], [0.16, 0.6], [0.2, 0.62], [0.2, 0.7], [0, 0.7]], '#4b7fb0', { at: [0, Y + 2.9, 0], rough: 0.35 }));
  const small = Array.from({ length: 6 }, () => ({ m: skin(), r0: 0.24 }));
  const J = 90, jet = s.many('ball', J, 'foam', { r: 0.045, cast: false }); root.add(jet.mesh); const jets = Array.from({ length: J }, () => ({ a: rand() * 6.283, u: rand() }));
  const steam = puffs(s, root, 60, 0.12);
  const tag = s.label('', () => root.visible && [-2.9, Y + 0.05, 1.9], { side: 'left', tone: 'hot' });
  let gap = 0, age = 0, clock = 0;
  s.anchor('drop', () => root.visible && [0.3, hero.top * 0.8 + 0.2, 0.45]); s.anchor('gap', () => root.visible && [0.35, Y + 0.05 + gap * 0.4, 0.42]); s.anchor('skater', () => root.visible && [small[1].x, Y + 0.35, small[1].z]);
  const drip = (d, i) => { const a = (i / 6) * 6.283 + rand() * 0.5, r = 2.1 + rand() * 0.6; Object.assign(d, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 1.6 + i * 0.25, vy: 0, vx: -Math.sin(a) * rand.range(0.7, 1.6), vz: Math.cos(a) * rand.range(0.7, 1.6), left: rand.range(0.8, 1), wait: 0 }); };
  hero.top = 1;
  return {
    root,
    start() { small.forEach(drip); hero.left = 1; age = 0; steam.clear(); clock = 1; },
    update(dt, t) {
      const T = p.pan, w = wetting(T), life = lifetime(T), fast = 1; age += dt * fast;
      const cooked = T >= 100 ? w : 0; // boiling in contact
      metal.material.color.copy(s.tone('steel')).lerp(s.tone('orange'), clamp((T - 160) / 600, 0, 0.3));
      fire.flicker(t, clamp((T - 40) / 260, 0.15, 1.1));
      gap += ((1 - w) * 0.17 - gap) * Math.min(1, dt * 5);
      // The held drop is refilled through the wire, so it keeps its size.
      const wob = 1 + (w < 0.5 ? 0.04 * Math.sin(t * 7) : 0) + cooked * 0.05 * Math.sin(t * 31), flat = 0.74 - 0.3 * w, R = hero.r0 * (1 + 0.3 * w);
      hero.m.scale.set(R * 1.08 * wob, R * flat * (2 - wob), R * 1.08 * wob); hero.top = Y + gap + R * flat * (1.92 - 0.6 * w); hero.m.position.set(0, hero.top - R * flat, 0); shine.position.set(0.2, hero.top - 0.12, R * 0.45); 
      small.forEach((d, i) => {
        if (d.wait > 0) { d.wait -= dt; d.m.visible = false; if (d.wait <= 0) drip(d, i); return; }
        d.left -= dt / Math.max(0.8, life); if (d.left <= 0) { d.wait = 1.4 + rand(); return; }
        const r = d.r0 * Math.cbrt(d.left), floor = Y + (1 - w) * 0.05, pull = 0.55;
        d.vy -= 9 * dt; d.y += d.vy * dt; const fl = 0.8 - 0.35 * w, low = floor + r * fl; if (d.y < low) { d.y = low; d.vy = d.vy < -0.6 ? -d.vy * 0.45 * (1 - w) : 0; }
        const grip = d.y <= low + 0.02 ? w * 9 : 0; d.vx += (-d.x * pull * (1 - w) + rand.gauss() * (cooked * 3 + (1 - w) * 0.5)) * dt; d.vz += (-d.z * pull * (1 - w) + rand.gauss() * (cooked * 3 + (1 - w) * 0.5)) * dt; d.vx *= 1 - Math.min(0.9, grip * dt); d.vz *= 1 - Math.min(0.9, grip * dt);
        d.x += d.vx * dt; d.z += d.vz * dt; const q = Math.hypot(d.x, d.z), lim = RP - 0.25, core = 1.15; if (q > lim || q < core) { const k = q > lim ? lim : core, nx = d.x / q, nz = d.z / q, v = d.vx * nx + d.vz * nz; if ((q > lim) === (v > 0)) { d.vx -= 1.9 * v * nx; d.vz -= 1.9 * v * nz; } d.x = nx * k; d.z = nz * k; }
        const k = 1 + 0.07 * Math.sin(t * 13 + i * 2); d.m.visible = true; d.m.position.set(d.x, d.y, d.z); d.m.scale.set(r * (1 + 0.35 * w) * k, r * fl * (2 - k), r * (1 + 0.35 * w) * k);
        if (T >= 100 && rand() < dt * (cooked * 26 + 0.8)) steam.emit(d.x + rand.gauss() * 0.1, d.y + 0.15, d.z, [rand.gauss() * 0.4 * (cooked + 0.2), 1.3 + cooked, rand.gauss() * 0.3], 0.9, 0.5 + cooked * 0.6);
      });
      if (cooked > 0.3 && rand() < dt * 30) steam.emit(rand.gauss() * 0.4, Y + 0.5, 0.2 + rand.gauss() * 0.3, [rand.gauss() * 0.5, 2, rand.gauss() * 0.4], 1, 0.9);
      steam.update(dt);
      // Steam streaming out from under the drop.
      jets.forEach((j, i) => { j.u += dt * 1.1; if (j.u > 1) { j.u = 0; j.a = rand() * 6.283; } if (w > 0.6) return jet.hide(i); const r = 0.1 + j.u * 1.05; return jet.at(i, Math.cos(j.a) * r, Y + 0.035 + gap * 0.35 + (j.u > 0.62 ? (j.u - 0.62) * 0.5 : 0), Math.sin(j.a) * r, Math.sin(Math.PI * clamp(j.u, 0.04, 1)) * (1 - w)); }); jet.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.set(`pan ${fmt(T)} °C`); s.read('a', `Pan ${fmt(T)} °C, drops at most 100 °C`); s.read('b', T < 100 ? 'The drops sit still and dry slowly' : w > 0.5 ? 'The drops touch the metal and hiss' : 'The drops float on their own steam'); s.read('c', w > 0.5 ? 'No cushion of steam' : 'Steam cushion about 0.1 mm thick'); s.read('d', `A drop lasts about ${life < 10 ? fmt(life, 1) : fmt(Math.round(life / 5) * 5)} s`);
    },
    chart(ctx, w, h, c) {
      const pts = []; for (let T = 100; T <= 350; T += 2) pts.push([T, Math.min(120, lifetime(T))]);
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 100, xmax: 350, ymax: 120, c, xlabel: 'pan temperature (°C)', series: [{ data: pts, color: c.accent, width: 3 }] });
      label(ctx, 'how long a drop lasts', mx(100) + 60, my(120) + 12, { color: c.muted, size: 11 }); label(ctx, '60 s', 42, my(60) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'hisses away', mx(140), my(4) - 8, { color: c.hot, size: 12, align: 'center' }); label(ctx, 'floats on steam', mx(270), my(40), { color: c.accent, size: 12, align: 'center' });
      if (p.pan >= 100) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.pan), my(Math.min(120, lifetime(p.pan))), 6, 0, 7); ctx.fill(); }
    },
  };
}

// ---------- 5. popcorn ----------

function corn(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21);
  root.add(s.lathe([...smooth(s, [[4.0, -0.12], [4.35, -0.02], [4.66, 0.34], [4.74, 0.5], [4.68, 0.53], [4.56, 0.4], [4.25, 0.1], [3.9, 0.03]]), [0, 0.03]], 'iron', { rough: 0.42, seg: 110 }));
  const body = s.group(); body.position.y = 0.06; root.add(body);
  const from = 0.95, arc = Math.PI * 2 - 1.25, husk = '#dd9d30', shape = smooth(s, [[0.02, 0], [0.2, 0.03], [0.33, 0.16], [0.46, 0.36], [0.76, 0.78], [1.13, 1.35], [1.37, 1.95], [1.4, 2.45], [1.2, 2.86], [0.72, 3.09], [0.3, 3.06], [0, 3.02]], 6), inner = shape.map(([x, y]) => [x * 0.94, 0.08 + y * 0.945]);
  const hullMat = s.mat(husk, { rough: 0.26, side: 'double' }).clone(), shell = new THREE.Mesh(new THREE.LatheGeometry(shape.map(([x, y]) => new THREE.Vector2(x, y)), 80, from, arc), hullMat); shell.castShadow = true;
  // On the cut: glassy hard starch around a floury white middle, and the germ with the seedling in it; a brown cap at the tip.
  const flesh = s.lathe(inner, '#ecbf72', { from, arc, side: 'double', rough: 0.4 }); flesh.material = flesh.material.clone(); const white = s.mat('bone', { side: 'double', tex: 'bone', texSize: 0.8, rough: 0.95 }).clone();
  const cutOn = (pts, material, lift) => [from, from + arc].map((a, i) => { const f = s.mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))), material, { cast: false }), m = i ? -1 : 1; f.rotation.y = a - Math.PI / 2; f.position.set(-Math.cos(a) * lift * m, 0, Math.sin(a) * lift * m); return f; });
  const heart = [[0.0, 1.62], ...smooth(s, [[0.02, 1.62], [0.45, 1.6], [0.86, 1.95], [0.98, 2.35], [0.8, 2.66], [0.4, 2.8], [0.02, 2.82]])], sprout = smooth(s, [[0.01, 0.42], [0.22, 0.44], [0.5, 0.85], [0.55, 1.25], [0.34, 1.48], [0.01, 1.46]]), root0 = smooth(s, [[0.09, 0.62], [0.17, 0.6], [0.23, 0.9], [0.3, 1.2], [0.2, 1.3], [0.12, 1.0]]);
  const faces = [...cutOn(inner, flesh.material, 0), ...cutOn(heart, white, 0.012), ...cutOn(sprout, s.mat('#f3e2a0', { side: 'double', rough: 0.5 }), 0.014), ...cutOn(root0, s.mat('#cfa045', { side: 'double', rough: 0.5 }), 0.02)];
  const rims = [from, from + arc].map((a) => s.tube(shape.filter((_, i) => i % 2 === 0).map(([x, y]) => [x * Math.sin(a), y, x * Math.cos(a)]), 0.045, husk, { cast: false, rough: 0.26 }));
  const germ = s.lathe(shape.slice(0, 14).map(([x, y]) => [x + 0.02, y - 0.01]), '#8a5a30', { rough: 0.8, from, arc });
  const whole = s.group(shell, flesh, ...faces, ...rims, germ); body.add(whole);
  const crackAt = (y, a, out = 0) => { let i = 1; while (i < shape.length - 1 && shape[i][1] < y) i++; const [r0, y0] = shape[i - 1], [r1, y1] = shape[i], r = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0) + out; return [r * Math.sin(a), y, r * Math.cos(a)]; };
  const split = s.group(s.tube([[1.0, -0.72], [1.3, -0.8], [1.5, -0.7], [1.75, -0.84], [1.95, -0.74], [2.2, -0.86], [2.5, -0.78]].map(([y, a]) => crackAt(y, a, 0.002)), 0.026, '#3a2413', { cast: false, seg: 60, tension: 0.1 }), s.tube([[1.75, -0.84], [1.85, -0.97], [2.02, -1.0]].map(([y, a]) => crackAt(y, a, 0.002)), 0.018, '#3a2413', { cast: false, tension: 0.1 })); body.add(split);
  // Water between the starch grains, seen on the cut faces.
  const N = 90, water = s.many('ball', N, 'water', { r: 0.055, cast: false }); body.add(water.mesh);
  const W = []; while (W.length < N) { const x = rand.range(0.05, 1.3), y = rand.range(0.25, 3), k = W.length % 2, lim = [0, 0.3, 0.75, 1.15, 1.3, 1.2, 0.7, 0.2][Math.min(7, Math.floor(y / 0.45))]; if (x < lim) W.push({ x, y, a: k ? from + arc : from, k: k ? 1 : -1 }); }
  const push = [[0.55, 0.9], [0.95, 1.6], [1.08, 2.3], [0.7, 2.85]].flatMap(([r, y]) => [from, from + arc].map((a) => { const q = s.arrow('hot', { r: 0.045 }); body.add(q); return [q, r, y, a]; }));
  const flake = s.many(s.sculpt([{ ball: [0, 0, 0], r: 0.72 }, { ball: [0.52, 0.38, 0.1], r: 0.48 }, { ball: [-0.46, 0.45, 0.2], r: 0.46 }, { ball: [0.1, -0.3, 0.56], r: 0.47 }, { ball: [-0.2, 0.12, -0.6], r: 0.44 }, { ball: [0.45, -0.45, -0.3], r: 0.42 }, { ball: [-0.56, -0.38, -0.1], r: 0.44 }, { ball: [0.05, 0.75, -0.2], r: 0.34 }, { ball: [0.6, 0.0, 0.55], r: 0.3 }], 'white', { cell: 0.11, melt: 0.1 }).geometry, 30, 'white', { rough: 0.9 }); for (let i = 0; i < 30; i++) flake.tint(i, new THREE.Color('#fbf6e6').lerp(new THREE.Color('#f0d99c'), 0.5 * rand() ** 2)); const puffed = s.group(flake.mesh); puffed.position.y = 1.75; body.add(puffed);
  const F = Array.from({ length: 30 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 30, r = Math.sqrt(1 - y * y), a = i * 2.4, k = rand.range(0.95, 1.55); return { x: Math.cos(a) * r * k * 1.15, y: y * k * 0.85, z: Math.sin(a) * r * k * 0.95, r: rand.range(0.55, 0.95), late: rand() * 0.12, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 3, rand() * 3, rand() * 3)) }; });
  const bits = Array.from({ length: 7 }, (_, i) => { const m = s.mesh(new THREE.SphereGeometry(1.3, 10, 8, i, 0.7, 0.8 + (i % 3) * 0.4, 0.6), husk, { side: 'double', rough: 0.3 }); body.add(m); return m; });
  const steam = puffs(s, root, 60, 0.26), tag = s.label('', () => root.visible && [-1.75, 2.6, 0.4], { side: 'left', tone: 'hot' });
  let popped = 0, on = false, auto = false, clock = 0;
  s.anchor('hull', () => root.visible && !on && [1.42 * Math.sin(from), 2.16, 1.42 * Math.cos(from)]); s.anchor('starch', () => root.visible && !on && [0.62 * Math.sin(from), 2.2, 0.62 * Math.cos(from) + 0.05]); s.anchor('water', () => root.visible && !on && [0.8 * Math.sin(from), 1.7, 0.8 * Math.cos(from) + 0.05]); s.anchor('flake', () => root.visible && on && [0.7, body.position.y + 2.6, 1.1]); s.anchor('crack', () => root.visible && p.crack && !on && crackAt(1.78, -0.83, 0.08));
  const pressure = () => (p.crack ? 101 : Math.max(101, vapour(p.temp)));
  return {
    root,
    start() { on = false; auto = false; popped = 0; body.position.set(0, 0.06, 0); puffed.rotation.z = 0; steam.clear(); clock = 1; if (p.mode === 'corn' && p.temp >= 180 && !p.crack) s.set('temp', 20); },
    auto() { s.set('temp', 20); auto = true; },
    update(dt, t) {
      if (auto) { s.set('temp', Math.min(200, p.temp + dt * 16)); if (p.temp >= 200 || on) auto = false; }
      if (!on && !p.crack && p.temp >= 180) { on = true; popped = 0; for (let i = 0; i < 34; i++) steam.emit(rand.gauss() * 0.7, 1.8 + rand.gauss() * 0.6, rand.gauss() * 0.7, [rand.gauss() * 2.2, 1.2 + rand.gauss() * 1.4, rand.gauss() * 2.2], 1.1 + rand() * 0.6, 1.2); }
      if (on && p.temp < 150) { on = false; body.position.set(0, 0.06, 0); puffed.rotation.z = 0; }
      const P = pressure(), heat = clamp((p.temp - 20) / 160, 0, 1);
      whole.visible = !on; split.visible = !on && p.crack; hullMat.color.copy(s.tone(husk)).lerp(s.tone('brown'), p.crack ? clamp((p.temp - 150) / 60, 0, 0.8) : 0);
      // Above about 150 °C the wet starch turns into a soft, jelly-like mass.
      flesh.material.color.copy(s.tone('#ecbf72')).lerp(s.tone('fat'), clamp((p.temp - 100) / 60, 0, 1) * 0.7); white.color.copy(s.tone('bone')).lerp(s.tone('fat'), clamp((p.temp - 100) / 60, 0, 1) * 0.7);
      W.forEach((o, i) => { const j = 0.02 + 0.07 * heat, dry = p.crack ? clamp((p.temp - 100) / 70, 0, 1) : 0; if (on || i / N < dry) return water.hide(i); const x = o.x + Math.sin(t * (4 + heat * 14) + i) * j, y = o.y + Math.cos(t * (5 + heat * 13) + i * 2) * j; return water.at(i, x * Math.sin(o.a), y, x * Math.cos(o.a) + 0.05, 1 + heat * 0.5); }); water.done();
      push.forEach(([q, r, y, a]) => { const L = clamp((P - 101) / 900, 0, 1) * 0.62, dy = (y - 1.7) * 0.35; q.set([(r - 0.1) * Math.sin(a), y, (r - 0.1) * Math.cos(a) + 0.1], [(r - 0.1 + L) * Math.sin(a), y + dy * L, (r - 0.1 + L) * Math.cos(a) + 0.1]); if (on) q.visible = false; });
      if (p.crack && !on && p.temp > 100 && rand() < dt * 14) steam.emit(-1.02, rand.range(1.3, 2.4), 0.95, [-0.8 + rand.gauss() * 0.2, 0.6, 0.6], 1, 0.6);
      if (on) popped += dt;
      F.forEach((f, i) => { if (!on) return flake.hide(i); const k = clamp((popped - f.late) / 0.28, 0, 1), e = 1 - (1 - k) ** 3; return flake.turn(i, f.x * e, f.y * e, f.z * e, f.r * (0.25 + 0.75 * e), f.q); }); flake.done();
      bits.forEach((m, i) => { m.visible = on && popped < 1.6; const a = i * 0.95, d = popped * 3.4; m.position.set(Math.cos(a) * d, 1.7 + popped * 3 - 4.5 * popped * popped, Math.sin(a) * d); m.rotation.set(popped * 7 + i, popped * 5, i); });
      if (on) { const u = popped - 0.12, y = u > 0 ? Math.max(0, 3.4 * u - 3.9 * u * u) : 0; body.position.y = 0.45 + y; puffed.rotation.z = u > 0 ? -Math.min(1, u / 0.87) * 2.6 : 0; body.position.x = clamp(u / 0.87, 0, 1) * 0.7; }
      steam.update(dt);
      if ((clock += dt) < 0.1) return; clock = 0;
      tag.set(on ? 'pop!' : `${fmt(p.temp)} °C`); s.read('a', `${fmt(p.temp)} °C`); s.read('b', on ? 'Popped: the steam has blown the starch into foam' : p.crack ? (p.temp > 100 ? 'Steam leaks out, so nothing pops' : 'The hull is cracked') : p.temp > 100 ? 'The water is trapped and pushes on the hull' : 'Hard and quiet'); s.read('c', on ? 'Back to normal pressure' : `${fmt(P / 101.3, 1)} × normal air pressure inside`); s.read('d', on ? 'The burst takes about a tenth of a second' : p.crack ? 'A whole kernel pops at about 180 °C' : 'Pops at about 180 °C');
    },
    chart(ctx, w, h, c) {
      const pts = []; for (let T = 20; T <= 185; T += 3) pts.push([T, Math.max(1, vapour(T) / 101.3)]);
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 20, xmax: 200, ymax: 12, c, xlabel: 'temperature (°C)', series: [{ data: pts, color: c.rule, width: 5 }, { data: pts.filter((q) => q[0] <= p.temp), color: c.hot, width: 3 }, { data: [[20, 9.8], [200, 9.8]], color: c.bad, dash: [5, 5], width: 1.5 }] });
      label(ctx, 'the hull breaks', mx(24), my(9.8) - 5, { color: c.bad, size: 12 }); label(ctx, 'pressure inside', mx(24), my(1) - 8, { color: c.muted, size: 11 }); for (const v of [1, 10]) label(ctx, `${v} ×`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
